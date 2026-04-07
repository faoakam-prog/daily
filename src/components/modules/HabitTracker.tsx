'use client';

import { useState, useEffect } from 'react';
import { todayStr, toBengaliDigits, getLast30Days } from '@/lib/utils';
import { CheckCircle2, Circle, ChevronDown, ChevronUp, Flame, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Habit {
  id: string;
  name: string;
  why: string;
  category: string;
  level: 'must' | 'should' | 'elite';
  freq: 'daily' | 'weekly' | 'monthly';
  icon: string;
}

const ALL_HABITS: Habit[] = [
  // ভিত্তি
  { id: 'sleep', name: '৬–৭ ঘণ্টা ঘুম', why: 'ঘুম কম হলে IQ কমে, সিদ্ধান্ত খারাপ হয়', category: 'ভিত্তি', level: 'must', freq: 'daily', icon: '😴' },
  { id: 'water', name: 'সকালে খালি পেটে ২ গ্লাস পানি', why: 'brain rehydrate করে, দিন শুরু হয়', category: 'ভিত্তি', level: 'must', freq: 'daily', icon: '💧' },
  { id: 'walk', name: '৩০ মিনিট হাঁটা / ব্যায়াম', why: 'BDNF নিঃসরণ — brain sharper হয়', category: 'ভিত্তি', level: 'must', freq: 'daily', icon: '🚶' },
  { id: 'food', name: 'রাতের খাবার ঘুমের ২ ঘণ্টা আগে', why: 'ঘুমের গুণ বাড়ায়', category: 'ভিত্তি', level: 'should', freq: 'daily', icon: '🍽️' },
  { id: 'nosugar', name: 'প্রক্রিয়াজাত খাবার ও চিনি এড়ানো', why: 'brain fog কমায়, concentration বাড়ায়', category: 'ভিত্তি', level: 'should', freq: 'daily', icon: '🥗' },
  { id: 'fasting', name: 'সোম/বৃহস্পতি রোজা', why: 'Intermittent fasting — শরীর ও রুহ দুটোরই ডিটক্স', category: 'ভিত্তি', level: 'elite', freq: 'weekly', icon: '🌙' },
  // দ্বীনি
  { id: 'salah', name: '৫ ওয়াক্ত নামাজ জামাতে', why: 'তোর সবচেয়ে বড় পরিচয়', category: 'দ্বীনি', level: 'must', freq: 'daily', icon: '🕌' },
  { id: 'quran', name: 'ফজরের পর কুরআন তিলাওয়াত', why: 'ফজরের পর সময় সবচেয়ে দামি', category: 'দ্বীনি', level: 'must', freq: 'daily', icon: '📖' },
  { id: 'azkar', name: 'সকাল-বিকালের আযকার', why: 'মানসিক stability-র সবচেয়ে proven উপায়', category: 'দ্বীনি', level: 'must', freq: 'daily', icon: '📿' },
  { id: 'muhasaba', name: 'রাতে ৫ মিনিট মুহাসাবা', why: 'আজ কী ভালো করলাম, কোথায় ভুল', category: 'দ্বীনি', level: 'should', freq: 'daily', icon: '🤔' },
  { id: 'tahajjud', name: 'তাহাজ্জুদ', why: 'সব বড় আলেমের সবচেয়ে বড় রহস্য', category: 'দ্বীনি', level: 'elite', freq: 'weekly', icon: '⭐' },
  // জ্ঞান
  { id: 'read', name: '৩০ মিনিট বই পড়া', why: 'Warren Buffett ৮০% সময় পড়েন', category: 'জ্ঞান', level: 'must', freq: 'daily', icon: '📚' },
  { id: 'note', name: 'যা পড়লাম তা নোট করা', why: 'নোট না করলে ৭০% ভুলে যাবে', category: 'জ্ঞান', level: 'must', freq: 'daily', icon: '✍️' },
  { id: 'news', name: 'বিশ্ব সংবাদ ১৫ মিনিট', why: 'দেশ ও বিশ্ব সম্পর্কে informed থাকা', category: 'জ্ঞান', level: 'should', freq: 'daily', icon: '🌍' },
  { id: 'idea', name: 'Idea journal — নতুন ধারণা লেখা', why: 'ভালো idea হারিয়ে যাওয়ার আগে ধরে রাখা', category: 'জ্ঞান', level: 'should', freq: 'daily', icon: '💡' },
  { id: 'deepread', name: 'এক বিষয়ে ২ ঘণ্টা deep-dive', why: 'T-shaped knowledge তৈরির একমাত্র পথ', category: 'জ্ঞান', level: 'elite', freq: 'weekly', icon: '🔬' },
  // ভাষা
  { id: 'arabic', name: 'আরবি পড়া — মূল উৎস থেকে', why: 'fluency ধরে রাখতে daily practice লাগে', category: 'ভাষা', level: 'must', freq: 'daily', icon: '🌙' },
  { id: 'english', name: 'ইংরেজি — ১৫ মিনিট পড়া/শোনা', why: 'Passive exposure সবচেয়ে effective', category: 'ভাষা', level: 'should', freq: 'daily', icon: '🇬🇧' },
  { id: 'enlang', name: 'ইংরেজিতে কিছু লেখা বা বলা', why: 'আউটপুট ছাড়া ভাষা আসে না', category: 'ভাষা', level: 'should', freq: 'weekly', icon: '✏️' },
  { id: 'arabicspeak', name: 'আরবিতে ৫ মিনিট কথা বলার practice', why: 'নিজেকে রেকর্ড করো, শোনো, improve করো', category: 'ভাষা', level: 'elite', freq: 'daily', icon: '🎤' },
  // পেশা
  { id: 'mit', name: 'রাতে পরদিনের ৩টা গুরুত্বপূর্ণ কাজ লেখা', why: 'সকালে brain fresh থাকে, সিদ্ধান্ত নিতে হয় না', category: 'পেশা', level: 'must', freq: 'daily', icon: '📋' },
  { id: 'deepwork', name: 'Gyanangon deep work — ২ ঘণ্টা', why: 'Distracted কাজ আর focused কাজ আকাশ-পাতাল', category: 'পেশা', level: 'must', freq: 'daily', icon: '💼' },
  { id: 'classpre', name: 'ক্লাসের আগে ৫ মিনিট প্রস্তুতি', why: 'এই ৫ মিনিট পুরো ক্লাসের গুণ বদলে দেয়', category: 'পেশা', level: 'should', freq: 'daily', icon: '🎓' },
  { id: 'finance', name: 'সাপ্তাহিক আয়-ব্যয়ের হিসাব', why: '"না দেখলে বাড়ে না"', category: 'পেশা', level: 'should', freq: 'weekly', icon: '💰' },
  { id: 'review', name: 'মাসিক কাজের review', why: 'কোন কন্টেন্ট ভালো গেছে — data দেখে সিদ্ধান্ত', category: 'পেশা', level: 'elite', freq: 'monthly', icon: '📊' },
  // পরিবার
  { id: 'family', name: 'পরিবারের সাথে ৩০ মিনিট — ফোন ছাড়া', why: 'শুধু শরীরে থাকলে হয় না, মন থাকতে হবে', category: 'পরিবার', level: 'must', freq: 'daily', icon: '❤️' },
  { id: 'praise', name: 'সঙ্গীর একটা ভালো কাজের কথা বলা', why: '৫:১ ratio — সুখী পরিবারের রহস্য', category: 'পরিবার', level: 'should', freq: 'daily', icon: '💑' },
  { id: 'parents', name: 'মা-বাবার সাথে যোগাযোগ', why: 'রিযক ও বরকতের সাথে সরাসরি সম্পর্ক', category: 'পরিবার', level: 'should', freq: 'daily', icon: '🤲' },
  // মানসিক
  { id: 'nophone', name: 'সকালে প্রথম ৩০ মিনিট ফোন নয়', why: 'সকালের brain সবচেয়ে সৃষ্টিশীল — রক্ষা করো', category: 'মানসিক', level: 'must', freq: 'daily', icon: '🧠' },
  { id: 'think', name: '১৫ মিনিট একাকী চিন্তার সময়', why: 'গভীর idea আসে একাকীত্বে', category: 'মানসিক', level: 'should', freq: 'daily', icon: '🧘' },
  { id: 'social', name: 'Social media — দিনে ২ বার নির্দিষ্ট সময়ে', why: 'Attention সবচেয়ে দামি সম্পদ', category: 'মানসিক', level: 'should', freq: 'daily', icon: '📵' },
];

const CATEGORIES = ['সব', 'ভিত্তি', 'দ্বীনি', 'জ্ঞান', 'ভাষা', 'পেশা', 'পরিবার', 'মানসিক'];
const LEVEL_COLOR = { must: '#10b981', should: '#3b82f6', elite: '#8b5cf6' };
const LEVEL_LABEL = { must: 'মাস্ট', should: 'উচিত', elite: 'এলিট' };

type HabitLog = Record<string, Record<string, boolean>>;

function loadLogs(): HabitLog {
  if (typeof window === 'undefined') return {};
  try { return JSON.parse(localStorage.getItem('nesary-habitlog') || '{}'); } catch { return {}; }
}
function saveLogs(logs: HabitLog) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('nesary-habitlog', JSON.stringify(logs));
}

export default function HabitTracker() {
  const today = todayStr();
  const [logs, setLogs] = useState<HabitLog>({});
  const [filterCat, setFilterCat] = useState('সব');
  const [filterLevel, setFilterLevel] = useState<'all' | 'must' | 'should' | 'elite'>('must');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showStreak, setShowStreak] = useState(false);

  useEffect(() => { setLogs(loadLogs()); }, []);

  const toggle = (habitId: string) => {
    const updated = {
      ...logs,
      [today]: { ...(logs[today] || {}), [habitId]: !(logs[today]?.[habitId]) }
    };
    setLogs(updated);
    saveLogs(updated);
  };

  const todayLog = logs[today] || {};
  const filtered = ALL_HABITS.filter(h => {
    const catOk = filterCat === 'সব' || h.category === filterCat;
    const lvlOk = filterLevel === 'all' || h.level === filterLevel;
    return catOk && lvlOk;
  });

  const mustHabits = ALL_HABITS.filter(h => h.level === 'must' && h.freq === 'daily');
  const completedMust = mustHabits.filter(h => todayLog[h.id]).length;
  const totalToday = ALL_HABITS.filter(h => h.freq === 'daily').filter(h => todayLog[h.id]).length;
  const totalDaily = ALL_HABITS.filter(h => h.freq === 'daily').length;

  const getStreak = (habitId: string) => {
    let streak = 0;
    for (let i = 0; i < 90; i++) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      if (logs[key]?.[habitId]) streak++;
      else if (i > 0) break;
    }
    return streak;
  };

  const last30 = getLast30Days();

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xl font-bold text-emerald-200">🏆 Habit Tracker</h2>
            <p className="text-emerald-500 text-sm">Renaissance Muslim — সেরা সংস্করণ</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-emerald-400">
              {toBengaliDigits(completedMust)}<span className="text-lg text-emerald-700">/{toBengaliDigits(mustHabits.length)}</span>
            </div>
            <div className="text-xs text-emerald-600">আজ সম্পন্ন</div>
          </div>
        </div>
        <div className="h-2 bg-emerald-900/50 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${mustHabits.length ? (completedMust / mustHabits.length) * 100 : 0}%` }} />
        </div>
        {completedMust === mustHabits.length && mustHabits.length > 0 && (
          <p className="text-center text-emerald-400 text-sm mt-2 animate-fade-in">
            মাশাআল্লাহ! আজকের সব মাস্ট হ্যাভ সম্পন্ন! 🎉
          </p>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-3 text-center">
          <div className="text-xl font-bold text-emerald-300">{toBengaliDigits(totalToday)}/{toBengaliDigits(totalDaily)}</div>
          <div className="text-xs text-emerald-600">আজ</div>
        </div>
        <div className="glass-card p-3 text-center">
          <div className="text-xl font-bold" style={{ color: '#10b981' }}>{toBengaliDigits(completedMust)}</div>
          <div className="text-xs text-emerald-600">মাস্ট হ্যাভ</div>
        </div>
        <div className="glass-card p-3 text-center">
          <div className="text-xl font-bold" style={{ color: '#8b5cf6' }}>
            {toBengaliDigits(ALL_HABITS.filter(h => h.freq === 'daily' && todayLog[h.id] && h.level === 'elite').length)}
          </div>
          <div className="text-xs text-emerald-600">এলিট</div>
        </div>
      </div>

      {/* Level filter */}
      <div className="flex gap-2">
        {([['all', 'সব', '#888'], ['must', 'মাস্ট', '#10b981'], ['should', 'উচিত', '#3b82f6'], ['elite', 'এলিট', '#8b5cf6']] as const).map(([val, label, color]) => (
          <button key={val} onClick={() => setFilterLevel(val)}
            className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-all flex-1',
              filterLevel === val ? 'text-white' : 'bg-emerald-900/40 text-emerald-500'
            )}
            style={filterLevel === val ? { background: color } : {}}>
            {label}
          </button>
        ))}
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setFilterCat(cat)}
            className={cn('px-3 py-1 rounded-full text-xs whitespace-nowrap transition-all',
              filterCat === cat ? 'bg-emerald-700 text-white' : 'bg-emerald-900/30 text-emerald-600'
            )}>
            {cat}
          </button>
        ))}
      </div>

      {/* Habit list */}
      <div className="space-y-2">
        {filtered.map(habit => {
          const done = !!todayLog[habit.id];
          const streak = getStreak(habit.id);
          const isExpanded = expandedId === habit.id;
          return (
            <div key={habit.id}
              className={cn('rounded-2xl border transition-all duration-200',
                done ? 'border-emerald-600/30 bg-emerald-900/20' : 'border-emerald-800/30 bg-emerald-950/40'
              )}>
              <div className="p-3 flex items-center gap-3">
                <button onClick={() => toggle(habit.id)} className="transition-all active:scale-90 flex-shrink-0">
                  {done
                    ? <CheckCircle2 size={28} style={{ color: LEVEL_COLOR[habit.level] }} />
                    : <Circle size={28} className="text-emerald-800" />
                  }
                </button>
                <div className="flex-1 min-w-0" onClick={() => setExpandedId(isExpanded ? null : habit.id)}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm">{habit.icon}</span>
                    <p className={cn('text-sm font-medium', done ? 'text-emerald-400 line-through' : 'text-emerald-200')}>
                      {habit.name}
                    </p>
                    <span className="text-xs px-1.5 py-0.5 rounded-full"
                      style={{ background: `${LEVEL_COLOR[habit.level]}20`, color: LEVEL_COLOR[habit.level] }}>
                      {LEVEL_LABEL[habit.level]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-emerald-600">{habit.category}</span>
                    {streak > 0 && (
                      <span className="text-xs text-orange-400 flex items-center gap-0.5">
                        🔥{toBengaliDigits(streak)} দিন
                      </span>
                    )}
                  </div>
                </div>
                <button onClick={() => setExpandedId(isExpanded ? null : habit.id)}
                  className="text-emerald-700 p-1">
                  {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </button>
              </div>
              {isExpanded && (
                <div className="px-4 pb-3 pt-0 border-t border-emerald-900/30 animate-fade-in">
                  <p className="text-xs text-emerald-500 mt-2">💡 {habit.why}</p>
                  <p className="text-xs text-emerald-700 mt-1">
                    {habit.freq === 'daily' ? 'প্রতিদিন' : habit.freq === 'weekly' ? 'সাপ্তাহিক' : 'মাসিক'}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 30-day heatmap */}
      <button onClick={() => setShowStreak(!showStreak)}
        className="w-full glass-card p-3 text-center text-sm text-emerald-400">
        {showStreak ? '▲ হিটম্যাপ লুকান' : '▼ ৩০ দিনের হিটম্যাপ দেখুন'}
      </button>

      {showStreak && (
        <div className="glass-card p-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
            <TrendingUp size={16} /> মাসিক অগ্রগতি
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {last30.map(date => {
              const dayLog = logs[date] || {};
              const dayMust = mustHabits.filter(h => dayLog[h.id]).length;
              const pct = mustHabits.length ? dayMust / mustHabits.length : 0;
              return (
                <div key={date} title={`${date}: ${Math.round(pct * 100)}%`}
                  className="heatmap-cell w-6 h-6 rounded-sm"
                  style={{
                    backgroundColor: pct === 0 ? 'rgba(16,185,129,0.06)' :
                      pct < 0.4 ? 'rgba(16,185,129,0.2)' :
                      pct < 0.7 ? 'rgba(16,185,129,0.45)' :
                      pct < 1 ? 'rgba(16,185,129,0.7)' : 'rgba(16,185,129,0.95)'
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
