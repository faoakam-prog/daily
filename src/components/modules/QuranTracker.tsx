'use client';

import { useState } from 'react';
import { useQuranStore } from '@/store';
import { todayStr, toBengaliDigits, generateId } from '@/lib/utils';
import { type QuranEntry } from '@/types';
import { Plus, BookOpen, Target, TrendingUp } from 'lucide-react';

const SURAHS = [
  'আল-ফাতিহা', 'আল-বাকারা', 'আল-ইমরান', 'আন-নিসা', 'আল-মায়িদা',
  'আল-আনআম', 'আল-আরাফ', 'আল-আনফাল', 'আত-তাওবাহ', 'ইউনুস',
  'হুদ', 'ইউসুফ', 'আর-রাদ', 'ইব্রাহীম', 'আল-হিজর',
  'আন-নাহল', 'আল-ইসরা', 'আল-কাহফ', 'মারইয়াম', 'ত্বা-হা',
  'আল-আম্বিয়া', 'আল-হাজ্জ', 'আল-মুমিনূন', 'আন-নূর', 'আল-ফুরকান',
  'আশ-শুআরা', 'আন-নামল', 'আল-কাসাস', 'আল-আনকাবূত', 'আর-রূম',
  'লোকমান', 'আস-সাজদাহ', 'আল-আহযাব', 'সাবা', 'ফাতির',
  'ইয়াসীন', 'আস-সাফফাত', 'সাদ', 'আয-যুমার', 'গাফির',
  'ফুসসিলাত', 'আশ-শূরা', 'আয-যুখরুফ', 'আদ-দুখান', 'আল-জাসিয়া',
  'আল-আহকাফ', 'মুহাম্মাদ', 'আল-ফাতহ', 'আল-হুজুরাত', 'কাফ',
  'আয-যারিয়াত', 'আত-তূর', 'আন-নাজম', 'আল-কামার', 'আর-রাহমান',
  'আল-ওয়াকিআ', 'আল-হাদীদ', 'আল-মুজাদিলা', 'আল-হাশর', 'আল-মুমতাহিনা',
  'আস-সাফ', 'আল-জুমুআ', 'আল-মুনাফিকূন', 'আত-তাগাবুন', 'আত-তালাক',
  'আত-তাহরীম', 'আল-মুলক', 'আল-কালাম', 'আল-হাক্কা', 'আল-মাআরিজ',
  'নূহ', 'আল-জিন', 'আল-মুযাম্মিল', 'আল-মুদ্দাস্সির', 'আল-কিয়ামা',
  'আল-ইনসান', 'আল-মুরসালাত', 'আন-নাবা', 'আন-নাযিআত', 'আবাসা',
  'আত-তাকবীর', 'আল-ইনফিতার', 'আল-মুতাফফিফীন', 'আল-ইনশিকাক', 'আল-বুরূজ',
  'আত-তারিক', 'আল-আলা', 'আল-গাশিয়া', 'আল-ফাজর', 'আল-বালাদ',
  'আশ-শামস', 'আল-লায়ল', 'আদ-দুহা', 'আশ-শারহ', 'আত-তীন',
  'আল-আলাক', 'আল-কদর', 'আল-বাইয়িনা', 'আয-যালযালা', 'আল-আদিয়াত',
  'আল-কারিআ', 'আত-তাকাসুর', 'আল-আসর', 'আল-হুমাযা', 'আল-ফীল',
  'কুরাইশ', 'আল-মাউন', 'আল-কাওসার', 'আল-কাফিরূন', 'আন-নাসর',
  'আল-মাসাদ', 'আল-ইখলাস', 'আল-ফালাক', 'আন-নাস',
];

export default function QuranTracker() {
  const today = todayStr();
  const { entries, goal, addEntry, updateGoal, getTodayPages, getTotalPages, getStreak } = useQuranStore();

  const [pages, setPages] = useState('');
  const [ayahs, setAyahs] = useState('');
  const [juz, setJuz] = useState('');
  const [surah, setSurah] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [showGoalEdit, setShowGoalEdit] = useState(false);
  const [newDailyGoal, setNewDailyGoal] = useState(String(goal.dailyPages));

  const todayPages = getTodayPages();
  const totalPages = getTotalPages();
  const streak = getStreak();
  const progress = Math.min((todayPages / goal.dailyPages) * 100, 100);

  const handleLog = () => {
    if (!pages && !ayahs) return;
    const entry: QuranEntry = {
      id: generateId(),
      date: today,
      pages: parseInt(pages) || 0,
      ayahs: parseInt(ayahs) || 0,
      juz: parseInt(juz) || 0,
      surahName: surah,
      khatamCount: goal.currentKhatam,
      notes,
      durationMinutes: parseInt(duration) || undefined,
    };
    addEntry(entry);
    setPages(''); setAyahs(''); setJuz(''); setSurah(''); setDuration(''); setNotes('');
  };

  const recentEntries = [...entries].reverse().slice(0, 7);

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-emerald-200">📖 কুরআন ট্র্যাকার</h2>
            <p className="text-emerald-500 text-sm">আজকের তেলাওয়াত লগ করুন</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-emerald-400">{toBengaliDigits(todayPages)}</div>
            <div className="text-xs text-emerald-600">পৃষ্ঠা আজ</div>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-emerald-600">
            <span>আজকের লক্ষ্য: {toBengaliDigits(goal.dailyPages)} পৃষ্ঠা</span>
            <span>{toBengaliDigits(Math.round(progress))}%</span>
          </div>
          <div className="h-3 bg-emerald-900/50 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #f59e0b, #fbbf24)'
              }}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-3 text-center">
          <TrendingUp size={18} className="text-emerald-500 mx-auto mb-1" />
          <div className="text-xl font-bold text-emerald-300">{toBengaliDigits(streak)}</div>
          <div className="text-xs text-emerald-600">দিন স্ট্রিক</div>
        </div>
        <div className="glass-card p-3 text-center">
          <BookOpen size={18} className="text-gold-400 mx-auto mb-1" style={{ color: '#f59e0b' }} />
          <div className="text-xl font-bold text-emerald-300">{toBengaliDigits(totalPages)}</div>
          <div className="text-xs text-emerald-600">মোট পৃষ্ঠা</div>
        </div>
        <div className="glass-card p-3 text-center">
          <Target size={18} className="text-emerald-500 mx-auto mb-1" />
          <div className="text-xl font-bold text-emerald-300">{toBengaliDigits(goal.currentKhatam)}</div>
          <div className="text-xs text-emerald-600">খতম</div>
        </div>
      </div>

      {/* Log form */}
      <div className="glass-card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-emerald-400">📝 তেলাওয়াত লগ করুন</h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-emerald-600 block mb-1">পৃষ্ঠা সংখ্যা</label>
            <input
              type="number" value={pages} onChange={e => setPages(e.target.value)}
              placeholder="০" min="0" max="604"
              className="bengali-input text-center text-lg font-bold"
            />
          </div>
          <div>
            <label className="text-xs text-emerald-600 block mb-1">আয়াত সংখ্যা</label>
            <input
              type="number" value={ayahs} onChange={e => setAyahs(e.target.value)}
              placeholder="০" min="0"
              className="bengali-input text-center text-lg"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-emerald-600 block mb-1">জুজ নম্বর</label>
            <input
              type="number" value={juz} onChange={e => setJuz(e.target.value)}
              placeholder="১-৩০" min="1" max="30"
              className="bengali-input"
            />
          </div>
          <div>
            <label className="text-xs text-emerald-600 block mb-1">সময় (মিনিট)</label>
            <input
              type="number" value={duration} onChange={e => setDuration(e.target.value)}
              placeholder="৩০"
              className="bengali-input"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-emerald-600 block mb-1">সূরার নাম</label>
          <select value={surah} onChange={e => setSurah(e.target.value)}
            className="bengali-input">
            <option value="">সূরা বেছে নিন</option>
            {SURAHS.map((s, i) => (
              <option key={s} value={s}>{toBengaliDigits(i + 1)}. {s}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs text-emerald-600 block mb-1">নোট (ঐচ্ছিক)</label>
          <textarea
            value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="আজকের তেলাওয়াত সম্পর্কে কিছু লিখুন..."
            rows={2} className="bengali-input resize-none"
          />
        </div>

        <button onClick={handleLog} className="btn-primary w-full flex items-center justify-center gap-2">
          <Plus size={18} /> তেলাওয়াত সেভ করুন
        </button>
      </div>

      {/* Goal settings */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <Target size={16} /> লক্ষ্যমাত্রা
          </h3>
          <button
            onClick={() => setShowGoalEdit(!showGoalEdit)}
            className="text-xs text-emerald-500 underline"
          >
            {showGoalEdit ? 'বাতিল' : 'পরিবর্তন করুন'}
          </button>
        </div>

        {showGoalEdit ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs text-emerald-600 block mb-1">দৈনিক পৃষ্ঠার লক্ষ্য</label>
              <input type="number" value={newDailyGoal} onChange={e => setNewDailyGoal(e.target.value)}
                className="bengali-input" placeholder="৫" />
            </div>
            <button
              onClick={() => { updateGoal({ dailyPages: parseInt(newDailyGoal) || 5 }); setShowGoalEdit(false); }}
              className="btn-primary w-full"
            >
              সেভ করুন
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-4 text-sm">
            <div className="text-center">
              <div className="text-xl font-bold text-emerald-300">{toBengaliDigits(goal.dailyPages)}</div>
              <div className="text-xs text-emerald-600">পৃষ্ঠা/দিন</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-emerald-300">{toBengaliDigits(Math.round(totalPages / 604 * 100))}%</div>
              <div className="text-xs text-emerald-600">কুরআন শেষ</div>
            </div>
          </div>
        )}
      </div>

      {/* Khatam tracker */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold text-emerald-400 mb-3">📚 খতমের অগ্রগতি</h3>
        <div className="flex items-center gap-3">
          <div className="flex-1">
            <div className="flex justify-between text-xs text-emerald-600 mb-1">
              <span>বর্তমান পৃষ্ঠা: {toBengaliDigits(goal.currentPage)}/৬০৪</span>
              <span>{toBengaliDigits(Math.round(goal.currentPage / 604 * 100))}%</span>
            </div>
            <div className="h-3 bg-emerald-900/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full transition-all"
                style={{ width: `${(goal.currentPage / 604) * 100}%` }}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => updateGoal({ currentPage: Math.max(1, goal.currentPage - 1) })}
              className="w-8 h-8 rounded-lg bg-emerald-900/50 text-emerald-400 font-bold"
            >-</button>
            <button
              onClick={() => updateGoal({ currentPage: Math.min(604, goal.currentPage + 1) })}
              className="w-8 h-8 rounded-lg bg-emerald-700/50 text-emerald-200 font-bold"
            >+</button>
          </div>
        </div>
        {goal.currentPage >= 604 && (
          <button
            onClick={() => updateGoal({ currentPage: 1, currentKhatam: goal.currentKhatam + 1 })}
            className="btn-primary w-full mt-3 text-sm"
          >
            🎉 খতম সম্পন্ন! নতুন খতম শুরু করুন
          </button>
        )}
      </div>

      {/* Recent logs */}
      {recentEntries.length > 0 && (
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-emerald-400 mb-3">🕐 সাম্প্রতিক লগ</h3>
          <div className="space-y-2">
            {recentEntries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between py-2 border-b border-emerald-900/30 last:border-0">
                <div>
                  <p className="text-sm text-emerald-200">
                    {entry.surahName || `জুজ ${toBengaliDigits(entry.juz)}`}
                  </p>
                  <p className="text-xs text-emerald-600">{entry.date}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-emerald-400">{toBengaliDigits(entry.pages)} পৃষ্ঠা</span>
                  {entry.durationMinutes && (
                    <p className="text-xs text-emerald-600">{toBengaliDigits(entry.durationMinutes)} মিনিট</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
