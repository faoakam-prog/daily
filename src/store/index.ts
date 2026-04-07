'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  SalahEntry, DailySalah, SalahName, SalahQuality,
  QuranEntry, QuranGoal,
  DhikrEntry, DhikrPreset,
  FastingEntry,
  CharityEntry, CharityGoal,
  AppSettings, StreakData
} from '@/types';

// ==============================
// SALAH STORE
// ==============================
interface SalahStore {
  entries: SalahEntry[];
  dailySalah: Record<string, DailySalah>;
  addEntry: (entry: SalahEntry) => void;
  toggleSalah: (date: string, salah: SalahName, completed: boolean) => void;
  setQuality: (date: string, salah: SalahName, quality: SalahQuality) => void;
  getDateEntries: (date: string) => DailySalah | null;
  getStreak: () => number;
}

export const useSalahStore = create<SalahStore>()(
  persist(
    (set, get) => ({
      entries: [],
      dailySalah: {},

      addEntry: (entry) =>
        set((s) => ({ entries: [...s.entries, entry] })),

      toggleSalah: (date, salah, completed) =>
        set((s) => {
          const key = salahKeyMap[salah];
          const existing = s.dailySalah[date] || emptyDailySalah(date);
          return {
            dailySalah: {
              ...s.dailySalah,
              [date]: { ...existing, [key]: completed },
            },
          };
        }),

      setQuality: (date, salah, quality) =>
        set((s) => {
          const existing = s.dailySalah[date] || emptyDailySalah(date);
          return {
            dailySalah: {
              ...s.dailySalah,
              [date]: {
                ...existing,
                qualities: { ...existing.qualities, [salah]: quality },
              },
            },
          };
        }),

      getDateEntries: (date) => get().dailySalah[date] || null,

      getStreak: () => {
        const { dailySalah } = get();
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          const entry = dailySalah[key];
          if (entry && (entry.fajr || entry.zuhr || entry.asr || entry.maghrib || entry.isha)) {
            streak++;
          } else if (i > 0) {
            break;
          }
        }
        return streak;
      },
    }),
    { name: 'nesary-salah' }
  )
);

const salahKeyMap: Record<SalahName, string> = {
  ফজর: 'fajr', যোহর: 'zuhr', আসর: 'asr', মাগরিব: 'maghrib', এশা: 'isha',
};

function emptyDailySalah(date: string): DailySalah {
  return {
    date,
    fajr: false, zuhr: false, asr: false, maghrib: false, isha: false, tahajjud: false,
    qualities: { ফজর: null, যোহর: null, আসর: null, মাগরিব: null, এশা: null },
  };
}

// ==============================
// QURAN STORE
// ==============================
interface QuranStore {
  entries: QuranEntry[];
  goal: QuranGoal;
  addEntry: (entry: QuranEntry) => void;
  updateGoal: (goal: Partial<QuranGoal>) => void;
  getTodayPages: () => number;
  getTotalPages: () => number;
  getStreak: () => number;
}

export const useQuranStore = create<QuranStore>()(
  persist(
    (set, get) => ({
      entries: [],
      goal: { dailyPages: 5, targetKhatam: 1, currentKhatam: 0, currentPage: 1 },

      addEntry: (entry) =>
        set((s) => ({ entries: [...s.entries, entry] })),

      updateGoal: (g) =>
        set((s) => ({ goal: { ...s.goal, ...g } })),

      getTodayPages: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().entries
          .filter((e) => e.date === today)
          .reduce((sum, e) => sum + e.pages, 0);
      },

      getTotalPages: () =>
        get().entries.reduce((sum, e) => sum + e.pages, 0),

      getStreak: () => {
        const { entries } = get();
        const dates = new Set(entries.map((e) => e.date));
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          if (dates.has(key)) streak++;
          else if (i > 0) break;
        }
        return streak;
      },
    }),
    { name: 'nesary-quran' }
  )
);

// ==============================
// DHIKR STORE
// ==============================
const DEFAULT_PRESETS: DhikrPreset[] = [
  { id: '1', name: 'সুবহানাল্লাহ', arabic: 'سُبْحَانَ اللَّهِ', target: 33, category: 'নামাজ পরবর্তী' },
  { id: '2', name: 'আলহামদুলিল্লাহ', arabic: 'الْحَمْدُ لِلَّهِ', target: 33, category: 'নামাজ পরবর্তী' },
  { id: '3', name: 'আল্লাহু আকবার', arabic: 'اللَّهُ أَكْبَرُ', target: 34, category: 'নামাজ পরবর্তী' },
  { id: '4', name: 'আস্তাগফিরুল্লাহ', arabic: 'أَسْتَغْفِرُ اللَّهَ', target: 100, category: 'সকাল' },
  { id: '5', name: 'দুরূদ শরীফ', arabic: 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ', target: 100, category: 'সকাল' },
  { id: '6', name: 'লা ইলাহা ইল্লাল্লাহ', arabic: 'لَا إِلَهَ إِلَّا اللَّهُ', target: 100, category: 'বিকাল' },
  { id: '7', name: 'সুবহানাল্লাহি ওয়া বিহামদিহি', arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', target: 100, category: 'সকাল' },
  { id: '8', name: 'হাসবুনাল্লাহ', arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', target: 70, category: 'বিকাল' },
];

interface DhikrStore {
  presets: DhikrPreset[];
  entries: DhikrEntry[];
  todayCounts: Record<string, number>;
  addPreset: (preset: DhikrPreset) => void;
  removePreset: (id: string) => void;
  incrementCount: (dhikrId: string) => void;
  resetCount: (dhikrId: string) => void;
  logSession: (entry: DhikrEntry) => void;
  getTodayTotal: () => number;
}

export const useDhikrStore = create<DhikrStore>()(
  persist(
    (set, get) => ({
      presets: DEFAULT_PRESETS,
      entries: [],
      todayCounts: {},

      addPreset: (preset) =>
        set((s) => ({ presets: [...s.presets, preset] })),

      removePreset: (id) =>
        set((s) => ({ presets: s.presets.filter((p) => p.id !== id) })),

      incrementCount: (dhikrId) =>
        set((s) => ({
          todayCounts: {
            ...s.todayCounts,
            [dhikrId]: (s.todayCounts[dhikrId] || 0) + 1,
          },
        })),

      resetCount: (dhikrId) =>
        set((s) => ({
          todayCounts: { ...s.todayCounts, [dhikrId]: 0 },
        })),

      logSession: (entry) =>
        set((s) => ({ entries: [...s.entries, entry] })),

      getTodayTotal: () =>
        Object.values(get().todayCounts).reduce((sum, c) => sum + c, 0),
    }),
    { name: 'nesary-dhikr' }
  )
);

// ==============================
// FASTING STORE
// ==============================
interface FastingStore {
  entries: FastingEntry[];
  addEntry: (entry: FastingEntry) => void;
  updateEntry: (id: string, updates: Partial<FastingEntry>) => void;
  getTodayEntry: () => FastingEntry | null;
  getMonthlyCount: (year: number, month: number) => number;
  getStreak: () => number;
}

export const useFastingStore = create<FastingStore>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (entry) =>
        set((s) => ({ entries: [...s.entries, entry] })),

      updateEntry: (id, updates) =>
        set((s) => ({
          entries: s.entries.map((e) => (e.id === id ? { ...e, ...updates } : e)),
        })),

      getTodayEntry: () => {
        const today = new Date().toISOString().split('T')[0];
        return get().entries.find((e) => e.date === today) || null;
      },

      getMonthlyCount: (year, month) => {
        const prefix = `${year}-${String(month).padStart(2, '0')}`;
        return get().entries.filter(
          (e) => e.date.startsWith(prefix) && e.completed
        ).length;
      },

      getStreak: () => {
        const { entries } = get();
        const completedDates = new Set(
          entries.filter((e) => e.completed).map((e) => e.date)
        );
        let streak = 0;
        const today = new Date();
        for (let i = 0; i < 365; i++) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().split('T')[0];
          if (completedDates.has(key)) streak++;
          else if (i > 0) break;
        }
        return streak;
      },
    }),
    { name: 'nesary-fasting' }
  )
);

// ==============================
// CHARITY STORE
// ==============================
interface CharityStore {
  entries: CharityEntry[];
  goal: CharityGoal;
  addEntry: (entry: CharityEntry) => void;
  updateGoal: (goal: Partial<CharityGoal>) => void;
  getTotalByType: (type: string) => number;
  getMonthlyTotal: () => number;
}

export const useCharityStore = create<CharityStore>()(
  persist(
    (set, get) => ({
      entries: [],
      goal: { yearlyZakat: 0, monthlySadaqa: 500, totalGiven: 0 },

      addEntry: (entry) =>
        set((s) => ({
          entries: [...s.entries, entry],
          goal: { ...s.goal, totalGiven: s.goal.totalGiven + entry.amount },
        })),

      updateGoal: (g) =>
        set((s) => ({ goal: { ...s.goal, ...g } })),

      getTotalByType: (type) =>
        get().entries
          .filter((e) => e.type === type)
          .reduce((sum, e) => sum + e.amount, 0),

      getMonthlyTotal: () => {
        const now = new Date();
        const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        return get().entries
          .filter((e) => e.date.startsWith(prefix))
          .reduce((sum, e) => sum + e.amount, 0);
      },
    }),
    { name: 'nesary-charity' }
  )
);

// ==============================
// APP SETTINGS STORE
// ==============================
interface AppStore {
  settings: AppSettings;
  isLocked: boolean;
  updateSettings: (s: Partial<AppSettings>) => void;
  lock: () => void;
  unlock: (pin: string) => boolean;
  setPin: (pin: string) => void;
  toggleDarkMode: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      settings: {
        darkMode: true,
        pinEnabled: false,
        notifications: true,
        language: 'bn',
        hijriOffset: 0,
      },
      isLocked: false,

      updateSettings: (s) =>
        set((st) => ({ settings: { ...st.settings, ...s } })),

      lock: () => set({ isLocked: true }),

      unlock: (pin) => {
        const { settings } = get();
        if (settings.pin === pin) {
          set({ isLocked: false });
          return true;
        }
        return false;
      },

      setPin: (pin) =>
        set((s) => ({
          settings: { ...s.settings, pin, pinEnabled: true },
        })),

      toggleDarkMode: () =>
        set((s) => ({
          settings: { ...s.settings, darkMode: !s.settings.darkMode },
        })),
    }),
    { name: 'nesary-app' }
  )
);
