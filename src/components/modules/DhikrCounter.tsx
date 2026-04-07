'use client';

import { useState, useEffect, useRef } from 'react';
import { useDhikrStore } from '@/store';
import { toBengaliDigits, generateId, todayStr } from '@/lib/utils';
import { Plus, RotateCcw, Trash2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DhikrPreset } from '@/types';

export default function DhikrCounter() {
  const { presets, todayCounts, incrementCount, resetCount, addPreset, removePreset, logSession } = useDhikrStore();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newArabic, setNewArabic] = useState('');
  const [newTarget, setNewTarget] = useState('100');
  const [newCategory, setNewCategory] = useState<DhikrPreset['category']>('কাস্টম');
  const [startTime, setStartTime] = useState<number | null>(null);
  const vibrate = (ms: number) => { if (navigator.vibrate) navigator.vibrate(ms); };

  const handleTap = (id: string) => {
    const preset = presets.find(p => p.id === id);
    if (!preset) return;
    if (!startTime) setStartTime(Date.now());
    incrementCount(id);
    vibrate(10);
    const current = (todayCounts[id] || 0) + 1;
    if (current === preset.target) {
      vibrate([50, 30, 50]);
    }
  };

  const handleReset = (id: string) => {
    if (startTime) {
      const preset = presets.find(p => p.id === id);
      if (preset) {
        logSession({
          id: generateId(), date: todayStr(),
          dhikrId: id, dhikrName: preset.name,
          count: todayCounts[id] || 0, target: preset.target,
          completed: (todayCounts[id] || 0) >= preset.target,
          durationSeconds: Math.round((Date.now() - startTime) / 1000),
        });
      }
    }
    resetCount(id);
    setStartTime(null);
  };

  const handleAddPreset = () => {
    if (!newName) return;
    addPreset({
      id: generateId(), name: newName, arabic: newArabic,
      target: parseInt(newTarget) || 100, category: newCategory,
    });
    setNewName(''); setNewArabic(''); setNewTarget('100'); setShowAdd(false);
  };

  const categories: DhikrPreset['category'][] = ['সকাল', 'বিকাল', 'নামাজ পরবর্তী', 'কাস্টম'];
  const [filterCat, setFilterCat] = useState<string>('সব');

  const filtered = filterCat === 'সব' ? presets : presets.filter(p => p.category === filterCat);
  const activePreset = presets.find(p => p.id === activeId);
  const activeCount = activeId ? (todayCounts[activeId] || 0) : 0;
  const activeTarget = activePreset?.target || 100;
  const activeProgress = Math.min(activeCount / activeTarget, 1);

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="glass-card p-5">
        <h2 className="text-xl font-bold text-emerald-200 mb-1">📿 যিকির কাউন্টার</h2>
        <p className="text-emerald-500 text-sm">আল্লাহর স্মরণে থাকুন প্রতিটি মুহূর্ত</p>
      </div>

      {/* Active counter - big tap area */}
      {activeId && activePreset ? (
        <div className="glass-card p-6 text-center">
          <p className="text-emerald-500 text-sm mb-1">{activePreset.category}</p>
          <h3 className="text-lg font-bold text-emerald-200 mb-1">{activePreset.name}</h3>
          {activePreset.arabic && (
            <p className="text-2xl arabic text-gold-400 mb-4" style={{ color: '#f59e0b', fontSize: '1.6rem' }}>
              {activePreset.arabic}
            </p>
          )}

          {/* Progress ring */}
          <div className="relative inline-flex items-center justify-center mb-6">
            <svg width="160" height="160" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(16,185,129,0.1)" strokeWidth="8" />
              <circle
                cx="80" cy="80" r="70" fill="none" stroke="#059669" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${activeProgress * 440} 440`}
                className="progress-ring-circle"
              />
            </svg>
            <div className="absolute text-center">
              <div className="text-5xl font-bold text-emerald-300 animate-count-up">
                {toBengaliDigits(activeCount)}
              </div>
              <div className="text-sm text-emerald-600">/ {toBengaliDigits(activeTarget)}</div>
            </div>
          </div>

          {activeCount >= activeTarget && (
            <div className="mb-4 py-2 px-4 bg-emerald-900/50 rounded-full text-emerald-400 text-sm inline-flex items-center gap-2">
              <Check size={16} /> সম্পন্ন! আলহামদুলিল্লাহ
            </div>
          )}

          {/* Tap button */}
          <button
            onClick={() => handleTap(activeId)}
            className="dhikr-btn w-full py-8 rounded-2xl text-xl font-bold text-emerald-100 mb-4"
            style={{
              background: activeCount >= activeTarget
                ? 'linear-gradient(135deg, #047857, #065f46)'
                : 'linear-gradient(135deg, #059669, #047857)',
              boxShadow: '0 8px 32px rgba(5,150,105,0.3)'
            }}
          >
            ট্যাপ করুন
            <div className="text-sm font-normal text-emerald-300 mt-1">
              বাকি: {toBengaliDigits(Math.max(0, activeTarget - activeCount))}
            </div>
          </button>

          <div className="flex gap-3">
            <button onClick={() => handleReset(activeId)}
              className="flex-1 btn-secondary flex items-center justify-center gap-2 text-sm">
              <RotateCcw size={15} /> রিসেট
            </button>
            <button onClick={() => setActiveId(null)}
              className="flex-1 btn-secondary text-sm">
              ফিরে যান
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Category filter */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {['সব', ...categories].map(cat => (
              <button key={cat} onClick={() => setFilterCat(cat)}
                className={cn('px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all',
                  filterCat === cat
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-900/40 text-emerald-500 hover:bg-emerald-900/60'
                )}>
                {cat}
              </button>
            ))}
          </div>

          {/* Dhikr grid */}
          <div className="grid grid-cols-1 gap-3">
            {filtered.map(preset => {
              const count = todayCounts[preset.id] || 0;
              const pct = Math.min(count / preset.target, 1);
              const done = count >= preset.target;
              return (
                <div key={preset.id}
                  className={cn('glass-card p-4 transition-all', done && 'border-emerald-600/40')}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-emerald-200 text-sm">{preset.name}</p>
                        {done && <span className="text-xs bg-emerald-900/60 text-emerald-400 px-2 py-0.5 rounded-full">✓ সম্পন্ন</span>}
                      </div>
                      {preset.arabic && (
                        <p className="text-sm arabic text-emerald-500 mt-0.5" style={{ direction: 'rtl', fontSize: '1rem' }}>
                          {preset.arabic}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 ml-3">
                      <div className="text-right">
                        <div className="text-lg font-bold text-emerald-300">
                          {toBengaliDigits(count)}<span className="text-sm text-emerald-700">/{toBengaliDigits(preset.target)}</span>
                        </div>
                      </div>
                      <button onClick={() => setActiveId(preset.id)}
                        className="w-10 h-10 rounded-xl bg-emerald-700/50 text-emerald-200 text-lg font-bold hover:bg-emerald-700 transition-all active:scale-90">
                        +
                      </button>
                    </div>
                  </div>
                  <div className="h-1.5 bg-emerald-900/50 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${pct * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add custom */}
          {showAdd ? (
            <div className="glass-card p-4 space-y-3 animate-fade-in">
              <h3 className="text-sm font-semibold text-emerald-400">নতুন যিকির যোগ করুন</h3>
              <input value={newName} onChange={e => setNewName(e.target.value)}
                placeholder="যিকিরের নাম" className="bengali-input" />
              <input value={newArabic} onChange={e => setNewArabic(e.target.value)}
                placeholder="আরবি (ঐচ্ছিক)" className="bengali-input" dir="rtl" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={newTarget} onChange={e => setNewTarget(e.target.value)}
                  placeholder="লক্ষ্য সংখ্যা" className="bengali-input" />
                <select value={newCategory} onChange={e => setNewCategory(e.target.value as DhikrPreset['category'])}
                  className="bengali-input">
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex gap-3">
                <button onClick={handleAddPreset} className="btn-primary flex-1 text-sm">যোগ করুন</button>
                <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1 text-sm">বাতিল</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowAdd(true)}
              className="w-full glass-card p-3 text-center text-sm text-emerald-400 hover:text-emerald-300 flex items-center justify-center gap-2">
              <Plus size={16} /> নতুন যিকির যোগ করুন
            </button>
          )}
        </>
      )}
    </div>
  );
}
