'use client';

import { useState } from 'react';
import { useSalahStore } from '@/store';
import { todayStr, toBengaliDigits, getLast7Days, getWeekDay, getSalahCompletionPercent } from '@/lib/utils';
import { type SalahName, type SalahQuality } from '@/types';
import { CheckCircle2, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const SALAH_LIST: { name: SalahName; arabic: string; color: string; emoji: string }[] = [
  { name: 'ফজর', arabic: 'الفجر', color: 'from-indigo-900/40 to-blue-900/30', emoji: '🌅' },
  { name: 'যোহর', arabic: 'الظهر', color: 'from-yellow-900/30 to-amber-900/20', emoji: '☀️' },
  { name: 'আসর', arabic: 'العصر', color: 'from-orange-900/30 to-amber-900/20', emoji: '🌤️' },
  { name: 'মাগরিব', arabic: 'المغرب', color: 'from-rose-900/30 to-pink-900/20', emoji: '🌇' },
  { name: 'এশা', arabic: 'العشاء', color: 'from-purple-900/40 to-indigo-900/30', emoji: '🌙' },
];

const QUALITIES: { value: SalahQuality; label: string; emoji: string }[] = [
  { value: 'খুশু', label: 'খুশু', emoji: '😌' },
  { value: 'ভালো', label: 'ভালো', emoji: '🙂' },
  { value: 'সাধারণ', label: 'সাধারণ', emoji: '😐' },
  { value: 'তাড়াহুড়ো', label: 'তাড়াহুড়ো', emoji: '😅' },
];

export default function SalahTracker() {
  const today = todayStr();
  const { dailySalah, toggleSalah, setQuality } = useSalahStore();
  const [expandedSalah, setExpandedSalah] = useState<SalahName | null>(null);
  const [showWeekly, setShowWeekly] = useState(false);

  const todayData = dailySalah[today] || {
    date: today, fajr: false, zuhr: false, asr: false, maghrib: false, isha: false, tahajjud: false,
    qualities: { ফজর: null, যোহর: null, আসর: null, মাগরিব: null, এশা: null }
  };

  const keyMap: Record<SalahName, keyof typeof todayData> = {
    ফজর: 'fajr', যোহর: 'zuhr', আসর: 'asr', মাগরিব: 'maghrib', এশা: 'isha'
  };

  const completedCount = [todayData.fajr, todayData.zuhr, todayData.asr, todayData.maghrib, todayData.isha].filter(Boolean).length;
  const last7 = getLast7Days();

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-xl font-bold text-emerald-200">🕌 নামাজ ট্র্যাকার</h2>
            <p className="text-emerald-500 text-sm">আজকের ৫ ওয়াক্ত নামাজ</p>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-emerald-400">{toBengaliDigits(completedCount)}<span className="text-xl text-emerald-700">/৫</span></div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-emerald-900/50 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / 5) * 100}%` }}
          />
        </div>
        {completedCount === 5 && (
          <p className="text-center text-emerald-400 text-sm mt-2 animate-fade-in">
            মাশাআল্লাহ! সব নামাজ আদায় হয়েছে ✨
          </p>
        )}
      </div>

      {/* Salah List */}
      <div className="space-y-2">
        {SALAH_LIST.map((salah) => {
          const isCompleted = Boolean(todayData[keyMap[salah.name]]);
          const quality = todayData.qualities[salah.name];
          const isExpanded = expandedSalah === salah.name;

          return (
            <div key={salah.name} className={cn('rounded-2xl overflow-hidden transition-all duration-300 border', 
              isCompleted ? 'border-emerald-600/30' : 'border-emerald-800/30',
              `bg-gradient-to-r ${salah.color}`)}>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{salah.emoji}</span>
                    <div>
                      <p className="font-semibold text-emerald-100">{salah.name}</p>
                      <p className="text-xs text-emerald-600 arabic">{salah.arabic}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {quality && (
                      <span className="text-xs bg-emerald-900/50 text-emerald-400 px-2 py-0.5 rounded-full">
                        {QUALITIES.find(q => q.value === quality)?.emoji} {quality}
                      </span>
                    )}
                    <button
                      onClick={() => setExpandedSalah(isExpanded ? null : salah.name)}
                      className="p-1 text-emerald-600 hover:text-emerald-400"
                    >
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <button
                      onClick={() => toggleSalah(today, salah.name, !isCompleted)}
                      className="transition-all duration-200 active:scale-90"
                    >
                      {isCompleted
                        ? <CheckCircle2 size={32} className="text-emerald-400" />
                        : <Circle size={32} className="text-emerald-800" />
                      }
                    </button>
                  </div>
                </div>

                {/* Expanded quality picker */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-emerald-800/30 animate-fade-in">
                    <p className="text-xs text-emerald-500 mb-2">নামাজের মান কেমন ছিল?</p>
                    <div className="flex gap-2">
                      {QUALITIES.map((q) => (
                        <button
                          key={q.value}
                          onClick={() => setQuality(today, salah.name, q.value)}
                          className={cn(
                            'flex-1 py-2 rounded-xl text-xs font-medium transition-all',
                            quality === q.value
                              ? 'bg-emerald-600 text-white'
                              : 'bg-emerald-900/40 text-emerald-500 hover:bg-emerald-900/60'
                          )}
                        >
                          {q.emoji}<br />{q.label}
                        </button>
                      ))}
                    </div>

                    {/* Qaza toggle */}
                    <div className="flex items-center gap-2 mt-3">
                      <input type="checkbox" id={`qaza-${salah.name}`} className="accent-emerald-500 w-4 h-4" />
                      <label htmlFor={`qaza-${salah.name}`} className="text-xs text-emerald-500">কাযা নামাজ</label>
                      <input type="checkbox" id={`sunnah-${salah.name}`} className="accent-emerald-500 w-4 h-4 ml-3" />
                      <label htmlFor={`sunnah-${salah.name}`} className="text-xs text-emerald-500">সুন্নাত আদায়</label>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tahajjud */}
      <div className="glass-card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⭐</span>
          <div>
            <p className="font-semibold text-emerald-200">তাহাজ্জুদ</p>
            <p className="text-xs text-emerald-600">নফল রাতের নামাজ</p>
          </div>
        </div>
        <button
          onClick={() => toggleSalah(today, 'ফজর', !todayData.tahajjud)}
          className="transition-all active:scale-90"
        >
          {todayData.tahajjud
            ? <CheckCircle2 size={32} className="text-gold-400" style={{ color: '#f59e0b' }} />
            : <Circle size={32} className="text-emerald-800" />
          }
        </button>
      </div>

      {/* Weekly view toggle */}
      <button
        onClick={() => setShowWeekly(!showWeekly)}
        className="w-full glass-card p-3 text-center text-sm text-emerald-400 hover:text-emerald-300 transition-colors"
      >
        {showWeekly ? '▲ সাপ্তাহিক ভিউ লুকান' : '▼ গত ৭ দিনের ভিউ দেখুন'}
      </button>

      {showWeekly && (
        <div className="glass-card p-4 animate-fade-in">
          <h3 className="text-sm font-semibold text-emerald-400 mb-3">গত ৭ দিন</h3>
          <div className="space-y-2">
            {last7.map((date) => {
              const entry = dailySalah[date];
              const pct = getSalahCompletionPercent(entry || null);
              const completed = entry ? [entry.fajr, entry.zuhr, entry.asr, entry.maghrib, entry.isha].filter(Boolean).length : 0;
              return (
                <div key={date} className="flex items-center gap-3">
                  <span className="text-xs text-emerald-600 w-12">{getWeekDay(date)}</span>
                  <div className="flex-1 h-2 bg-emerald-900/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-xs text-emerald-500 w-8 text-right">{toBengaliDigits(completed)}/৫</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
