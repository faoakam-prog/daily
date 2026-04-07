'use client';

import { useMemo } from 'react';
import { type TabId } from '@/app/page';
import { useSalahStore, useQuranStore, useDhikrStore, useFastingStore, useCharityStore } from '@/store';
import { todayStr, toBengaliDigits, getMotivationalQuote, getLast30Days, getSalahCompletionPercent } from '@/lib/utils';
import { Flame, Star, TrendingUp } from 'lucide-react';

interface Props { setActiveTab: (tab: TabId) => void; }

export default function Dashboard({ setActiveTab }: Props) {
  const today = todayStr();
  const salahStore = useSalahStore();
  const quranStore = useQuranStore();
  const dhikrStore = useDhikrStore();
  const fastingStore = useFastingStore();
  const charityStore = useCharityStore();

  const todaySalah = salahStore.dailySalah[today];
  const salahPercent = getSalahCompletionPercent(todaySalah || null);
  const completedSalah = todaySalah
    ? [todaySalah.fajr, todaySalah.zuhr, todaySalah.asr, todaySalah.maghrib, todaySalah.isha].filter(Boolean).length
    : 0;

  const todayQuranPages = quranStore.getTodayPages();
  const dhikrTotal = dhikrStore.getTodayTotal();
  const todayFasting = fastingStore.getTodayEntry();
  const monthlyCharity = charityStore.getMonthlyTotal();

  const salahStreak = salahStore.getStreak();
  const quranStreak = quranStore.getStreak();

  const quote = useMemo(() => getMotivationalQuote(), []);

  // Heatmap data — last 30 days salah completion
  const last30Days = getLast30Days();
  const heatmapData = last30Days.map((date) => {
    const entry = salahStore.dailySalah[date];
    const pct = getSalahCompletionPercent(entry || null);
    return { date, pct };
  });

  const overallScore = Math.round(
    (salahPercent * 0.4) +
    (Math.min(todayQuranPages / (quranStore.goal.dailyPages || 5), 1) * 100 * 0.3) +
    (todayFasting?.completed ? 15 : 0) +
    (dhikrTotal > 0 ? 15 : 0)
  );

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Greeting card */}
      <div className="glass-card p-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-emerald-500/5 -translate-y-8 translate-x-8" />
        <p className="text-emerald-500 text-sm">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</p>
        <h2 className="text-2xl font-bold text-emerald-100 mt-1">আসসালামু আলাইকুম</h2>
        <p className="text-emerald-400 text-sm mt-1 italic">"{quote.text}"</p>
        <p className="text-emerald-600 text-xs mt-1">— {quote.source}</p>

        {/* Overall score ring */}
        <div className="absolute top-4 right-4">
          <svg width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(16,185,129,0.15)" strokeWidth="6" />
            <circle
              cx="32" cy="32" r="26"
              fill="none"
              stroke="#059669"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${(overallScore / 100) * 163} 163`}
              className="progress-ring-circle"
            />
            <text x="32" y="36" textAnchor="middle" fill="#6ee7b7" fontSize="14" fontFamily="Hind Siliguri" fontWeight="700">
              {toBengaliDigits(overallScore)}%
            </text>
          </svg>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          emoji="🕌"
          title="নামাজ"
          value={`${toBengaliDigits(completedSalah)}/৫`}
          subtitle={`${toBengaliDigits(salahPercent)}% সম্পন্ন`}
          color="emerald"
          onClick={() => setActiveTab('salah')}
          streak={salahStreak}
        />
        <StatCard
          emoji="📖"
          title="কুরআন"
          value={`${toBengaliDigits(todayQuranPages)} পৃষ্ঠা`}
          subtitle={`লক্ষ্য: ${toBengaliDigits(quranStore.goal.dailyPages)} পৃষ্ঠা`}
          color="gold"
          onClick={() => setActiveTab('quran')}
          streak={quranStreak}
        />
        <StatCard
          emoji="📿"
          title="যিকির"
          value={`${toBengaliDigits(dhikrTotal)}`}
          subtitle="আজকের মোট"
          color="teal"
          onClick={() => setActiveTab('dhikr')}
        />
        <StatCard
          emoji="🌙"
          title="রোজা"
          value={todayFasting?.completed ? '✅ রাখা হয়েছে' : todayFasting ? '⏳ চলছে' : '—'}
          subtitle={todayFasting?.type || 'আজ রোজা নেই'}
          color="blue"
          onClick={() => setActiveTab('fasting')}
        />
      </div>

      {/* Charity quick stat */}
      <button
        onClick={() => setActiveTab('charity')}
        className="glass-card p-4 w-full flex items-center justify-between hover:border-emerald-600/30 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <div className="text-left">
            <p className="text-sm font-semibold text-emerald-200">এই মাসে সাদাকা</p>
            <p className="text-xs text-emerald-500">লক্ষ্য: ৳{toBengaliDigits(charityStore.goal.monthlySadaqa)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-gold-400" style={{ color: '#f59e0b' }}>
            ৳{toBengaliDigits(monthlyCharity)}
          </p>
        </div>
      </button>

      {/* Streaks */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
          <Flame size={16} /> ধারাবাহিকতা (স্ট্রিক)
        </h3>
        <div className="grid grid-cols-3 gap-3">
          <StreakBadge label="নামাজ" days={salahStreak} />
          <StreakBadge label="কুরআন" days={quranStreak} />
          <StreakBadge label="রোজা" days={fastingStore.getStreak()} />
        </div>
      </div>

      {/* 30-day heatmap */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
          <TrendingUp size={16} /> ৩০ দিনের নামাজ ট্র্যাক
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {heatmapData.map(({ date, pct }) => (
            <div
              key={date}
              title={`${date}: ${pct}%`}
              className="heatmap-cell w-6 h-6"
              style={{
                backgroundColor:
                  pct === 0 ? 'rgba(16,185,129,0.08)' :
                  pct <= 40 ? 'rgba(16,185,129,0.25)' :
                  pct <= 60 ? 'rgba(16,185,129,0.45)' :
                  pct <= 80 ? 'rgba(16,185,129,0.70)' :
                  'rgba(16,185,129,0.95)',
              }}
            />
          ))}
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-xs text-emerald-600">কম</span>
          {[0.08, 0.25, 0.45, 0.70, 0.95].map((o) => (
            <div key={o} className="w-3 h-3 rounded-sm" style={{ backgroundColor: `rgba(16,185,129,${o})` }} />
          ))}
          <span className="text-xs text-emerald-600">বেশি</span>
        </div>
      </div>

      {/* Insights */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold text-emerald-400 mb-3 flex items-center gap-2">
          <Star size={16} /> আধ্যাত্মিক অন্তর্দৃষ্টি
        </h3>
        <div className="space-y-2">
          {salahStreak >= 7 && (
            <InsightItem emoji="🏆" text={`আপনি টানা ${toBengaliDigits(salahStreak)} দিন নামাজ পড়েছেন — মাশাআল্লাহ!`} />
          )}
          {todayQuranPages >= quranStore.goal.dailyPages && (
            <InsightItem emoji="📖" text="আজকের কুরআন তেলাওয়াতের লক্ষ্য পূরণ হয়েছে। আলহামদুলিল্লাহ!" />
          )}
          {completedSalah === 5 && (
            <InsightItem emoji="✨" text="আজকের সব ৫ ওয়াক্ত নামাজ আদায় হয়েছে। সুবহানাল্লাহ!" />
          )}
          {completedSalah === 0 && (
            <InsightItem emoji="🤲" text="আজকের নামাজ এখনো শুরু হয়নি। প্রতিটি নামাজ আল্লাহর কাছে যাওয়ার সুযোগ।" />
          )}
          {salahStreak === 0 && completedSalah === 0 && (
            <InsightItem emoji="💪" text="নতুন করে শুরু করুন। আল্লাহ তওবাকারীদের ভালোবাসেন।" />
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  emoji, title, value, subtitle, color, onClick, streak
}: {
  emoji: string; title: string; value: string; subtitle: string;
  color: string; onClick: () => void; streak?: number;
}) {
  return (
    <button
      onClick={onClick}
      className="glass-card p-4 text-left hover:border-emerald-500/30 transition-all active:scale-95"
    >
      <div className="flex items-start justify-between mb-2">
        <span className="text-2xl">{emoji}</span>
        {streak !== undefined && streak > 0 && (
          <span className="text-xs bg-emerald-900/80 text-emerald-400 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
            🔥{toBengaliDigits(streak)}
          </span>
        )}
      </div>
      <p className="text-emerald-500 text-xs">{title}</p>
      <p className="text-emerald-100 font-bold text-lg leading-tight">{value}</p>
      <p className="text-emerald-600 text-xs mt-0.5">{subtitle}</p>
    </button>
  );
}

function StreakBadge({ label, days }: { label: string; days: number }) {
  return (
    <div className="text-center p-3 rounded-xl bg-emerald-900/30">
      <div className="text-2xl font-bold text-emerald-300">{toBengaliDigits(days)}</div>
      <div className="text-xs text-emerald-600">{label}</div>
      <div className="text-xs text-emerald-700">দিন</div>
    </div>
  );
}

function InsightItem({ emoji, text }: { emoji: string; text: string }) {
  return (
    <div className="flex items-start gap-2 text-sm text-emerald-300 bg-emerald-900/20 p-3 rounded-xl">
      <span>{emoji}</span>
      <span>{text}</span>
    </div>
  );
}
