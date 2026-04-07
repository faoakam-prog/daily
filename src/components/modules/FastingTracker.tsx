'use client';

import { useState } from 'react';
import { useFastingStore } from '@/store';
import { todayStr, toBengaliDigits, generateId, getLast30Days } from '@/lib/utils';
import type { FastingType } from '@/types';
import { Moon, Sun, Plus, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const FASTING_TYPES: FastingType[] = ['রমজান', 'নফল', 'সোমবার', 'বৃহস্পতিবার', 'আশুরা', 'আরাফা'];

export default function FastingTracker() {
  const today = todayStr();
  const { entries, addEntry, updateEntry, getTodayEntry, getMonthlyCount, getStreak } = useFastingStore();

  const todayEntry = getTodayEntry();
  const [type, setType] = useState<FastingType>('নফল');
  const [sehri, setSehri] = useState('');
  const [iftar, setIftar] = useState('');
  const [notes, setNotes] = useState('');

  const now = new Date();
  const monthlyCount = getMonthlyCount(now.getFullYear(), now.getMonth() + 1);
  const streak = getStreak();
  const totalCompleted = entries.filter(e => e.completed).length;

  const handleStart = () => {
    if (todayEntry) return;
    addEntry({
      id: generateId(), date: today, type,
      completed: false, sehriEaten: !!sehri,
      sehriTime: sehri || undefined,
      iftarTime: iftar || undefined,
      notes,
    });
  };

  const handleComplete = () => {
    if (!todayEntry) return;
    updateEntry(todayEntry.id, {
      completed: true,
      iftarTime: iftar || new Date().toTimeString().slice(0, 5),
    });
  };

  const last30 = getLast30Days();
  const fastDates = new Set(entries.filter(e => e.completed).map(e => e.date));

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-emerald-200">🌙 রোজা ট্র্যাকার</h2>
            <p className="text-emerald-500 text-sm">রোজার হিসাব রাখুন</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-emerald-400">{toBengaliDigits(totalCompleted)}</div>
            <div className="text-xs text-emerald-600">মোট রোজা</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="glass-card p-3 text-center">
          <div className="text-2xl font-bold text-emerald-300">{toBengaliDigits(streak)}</div>
          <div className="text-xs text-emerald-600">দিন স্ট্রিক</div>
        </div>
        <div className="glass-card p-3 text-center">
          <div className="text-2xl font-bold text-emerald-300">{toBengaliDigits(monthlyCount)}</div>
          <div className="text-xs text-emerald-600">এই মাসে</div>
        </div>
        <div className="glass-card p-3 text-center">
          <div className="text-2xl font-bold text-emerald-300">{toBengaliDigits(totalCompleted)}</div>
          <div className="text-xs text-emerald-600">মোট সম্পন্ন</div>
        </div>
      </div>

      {/* Today's fasting card */}
      {todayEntry ? (
        <div className={cn('glass-card p-5', todayEntry.completed && 'border-emerald-500/40')}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-emerald-500">আজকের রোজা</p>
              <p className="text-lg font-bold text-emerald-200">{todayEntry.type}</p>
            </div>
            {todayEntry.completed
              ? <CheckCircle2 size={36} className="text-emerald-400" />
              : <div className="text-2xl animate-pulse-soft">⏳</div>
            }
          </div>

          {todayEntry.sehriTime && (
            <div className="flex items-center gap-2 text-sm text-emerald-400 mb-2">
              <Sun size={14} /> সেহরি: {todayEntry.sehriTime}
            </div>
          )}
          {todayEntry.iftarTime && (
            <div className="flex items-center gap-2 text-sm text-emerald-400 mb-2">
              <Moon size={14} /> ইফতার: {todayEntry.iftarTime}
            </div>
          )}

          {!todayEntry.completed && (
            <div className="space-y-3 mt-4">
              <div>
                <label className="text-xs text-emerald-600 block mb-1">ইফতারের সময়</label>
                <input type="time" value={iftar} onChange={e => setIftar(e.target.value)}
                  className="bengali-input" />
              </div>
              <button onClick={handleComplete}
                className="btn-primary w-full flex items-center justify-center gap-2">
                <CheckCircle2 size={18} /> রোজা সম্পন্ন করুন
              </button>
            </div>
          )}

          {todayEntry.completed && (
            <div className="mt-3 text-center py-3 bg-emerald-900/30 rounded-xl">
              <p className="text-emerald-400 font-semibold">আলহামদুলিল্লাহ! রোজা সম্পন্ন হয়েছে ✨</p>
              <p className="text-emerald-600 text-xs mt-1 arabic">صَوْمٌ مَقْبُولٌ إِنْ شَاءَ اللَّهُ</p>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-emerald-400">আজকের রোজা শুরু করুন</h3>

          {/* Type selector */}
          <div>
            <label className="text-xs text-emerald-600 block mb-2">রোজার ধরন</label>
            <div className="grid grid-cols-3 gap-2">
              {FASTING_TYPES.map(t => (
                <button key={t} onClick={() => setType(t)}
                  className={cn('py-2 px-3 rounded-xl text-xs font-medium transition-all',
                    type === t
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-900/40 text-emerald-500 hover:bg-emerald-900/60'
                  )}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-emerald-600 block mb-1">সেহরির সময়</label>
              <input type="time" value={sehri} onChange={e => setSehri(e.target.value)}
                className="bengali-input" />
            </div>
            <div>
              <label className="text-xs text-emerald-600 block mb-1">ইফতারের সময়</label>
              <input type="time" value={iftar} onChange={e => setIftar(e.target.value)}
                className="bengali-input" />
            </div>
          </div>

          <div>
            <label className="text-xs text-emerald-600 block mb-1">নোট</label>
            <input value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="কোনো বিশেষ নিয়ত বা কারণ..." className="bengali-input" />
          </div>

          <button onClick={handleStart}
            className="btn-primary w-full flex items-center justify-center gap-2">
            <Plus size={18} /> রোজার নিয়ত করুন
          </button>
        </div>
      )}

      {/* 30-day heatmap */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold text-emerald-400 mb-3">৩০ দিনের রোজার চিত্র</h3>
        <div className="flex flex-wrap gap-1.5">
          {last30.map(date => {
            const isFast = fastDates.has(date);
            const entry = entries.find(e => e.date === date);
            return (
              <div key={date}
                title={date}
                className={cn('heatmap-cell w-6 h-6 rounded-sm transition-all', 
                  isFast ? 'bg-emerald-500' : entry ? 'bg-emerald-900/40' : 'bg-emerald-950/60'
                )}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-3 mt-2 text-xs text-emerald-600">
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-emerald-500" /> রোজা রাখা হয়েছে</div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 rounded-sm bg-emerald-950/60" /> রোজা নেই</div>
        </div>
      </div>

      {/* Recent entries */}
      {entries.length > 0 && (
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-emerald-400 mb-3">সাম্প্রতিক রোজা</h3>
          <div className="space-y-2">
            {[...entries].reverse().slice(0, 8).map(entry => (
              <div key={entry.id} className="flex items-center justify-between py-2 border-b border-emerald-900/30 last:border-0">
                <div className="flex items-center gap-3">
                  {entry.completed
                    ? <CheckCircle2 size={18} className="text-emerald-400" />
                    : <XCircle size={18} className="text-emerald-800" />
                  }
                  <div>
                    <p className="text-sm text-emerald-200">{entry.type}</p>
                    <p className="text-xs text-emerald-600">{entry.date}</p>
                  </div>
                </div>
                {entry.iftarTime && (
                  <span className="text-xs text-emerald-500">ইফতার {entry.iftarTime}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
