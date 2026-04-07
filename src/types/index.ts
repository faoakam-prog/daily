// ===== SALAH TYPES =====
export type SalahName = 'ফজর' | 'যোহর' | 'আসর' | 'মাগরিব' | 'এশা';
export type SalahQuality = 'খুশু' | 'ভালো' | 'সাধারণ' | 'তাড়াহুড়ো';
export type SalahType = 'ফরজ' | 'সুন্নাত' | 'নফল' | 'তাহাজ্জুদ' | 'বিতর';

export interface SalahEntry {
  id: string;
  date: string;
  salahName: SalahName;
  salahType: SalahType;
  completed: boolean;
  quality?: SalahQuality;
  time?: string;
  isQaza?: boolean;
  notes?: string;
}

export interface DailySalah {
  date: string;
  fajr: boolean;
  zuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
  tahajjud: boolean;
  qualities: Record<SalahName, SalahQuality | null>;
}

// ===== QURAN TYPES =====
export interface QuranEntry {
  id: string;
  date: string;
  pages: number;
  ayahs: number;
  juz: number;
  surahName?: string;
  surahFrom?: number;
  surahTo?: number;
  ayahFrom?: number;
  ayahTo?: number;
  khatamCount: number;
  notes?: string;
  durationMinutes?: number;
}

export interface QuranGoal {
  dailyPages: number;
  targetKhatam: number;
  currentKhatam: number;
  currentPage: number;
}

// ===== DHIKR TYPES =====
export interface DhikrPreset {
  id: string;
  name: string;
  arabic?: string;
  target: number;
  category: 'সকাল' | 'বিকাল' | 'নামাজ পরবর্তী' | 'কাস্টম';
}

export interface DhikrEntry {
  id: string;
  date: string;
  dhikrId: string;
  dhikrName: string;
  count: number;
  target: number;
  completed: boolean;
  durationSeconds?: number;
}

// ===== FASTING TYPES =====
export type FastingType = 'রমজান' | 'নফল' | 'সোমবার' | 'বৃহস্পতিবার' | 'আশুরা' | 'আরাফা';

export interface FastingEntry {
  id: string;
  date: string;
  type: FastingType;
  completed: boolean;
  sehriTime?: string;
  iftarTime?: string;
  sehriEaten: boolean;
  notes?: string;
  missedReason?: string;
}

// ===== CHARITY TYPES =====
export type CharityType = 'যাকাত' | 'সাদাকা' | 'ফিতরা' | 'কাফফারা' | 'নজর';

export interface CharityEntry {
  id: string;
  date: string;
  type: CharityType;
  amount: number;
  currency: string;
  recipient?: string;
  notes?: string;
  isAnonymous: boolean;
}

export interface CharityGoal {
  yearlyZakat: number;
  monthlySadaqa: number;
  totalGiven: number;
}

// ===== APP STATE =====
export interface AppSettings {
  darkMode: boolean;
  pinEnabled: boolean;
  pin?: string;
  notifications: boolean;
  language: 'bn';
  hijriOffset: number;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
}
