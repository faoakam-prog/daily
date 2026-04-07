'use client';

import { useState } from 'react';
import { useCharityStore } from '@/store';
import { todayStr, toBengaliDigits, generateId } from '@/lib/utils';
import type { CharityType } from '@/types';
import { Plus, Target, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const CHARITY_TYPES: CharityType[] = ['যাকাত', 'সাদাকা', 'ফিতরা', 'কাফফারা', 'নজর'];

const TYPE_COLORS: Record<CharityType, string> = {
  যাকাত: '#f59e0b', সাদাকা: '#10b981', ফিতরা: '#8b5cf6', কাফফারা: '#ef4444', নজর: '#3b82f6',
};

export default function CharityTracker() {
  const today = todayStr();
  const { entries, goal, addEntry, updateGoal, getTotalByType, getMonthlyTotal } = useCharityStore();

  const [amount, setAmount] = useState('');
  const [type, setType] = useState<CharityType>('সাদাকা');
  const [recipient, setRecipient] = useState('');
  const [notes, setNotes] = useState('');
  const [isAnon, setIsAnon] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [newMonthlyGoal, setNewMonthlyGoal] = useState(String(goal.monthlySadaqa));

  const monthlyTotal = getMonthlyTotal();
  const monthlyProgress = Math.min(monthlyTotal / (goal.monthlySadaqa || 1), 1);
  const totalEver = entries.reduce((s, e) => s + e.amount, 0);

  const handleAdd = () => {
    if (!amount) return;
    addEntry({
      id: generateId(), date: today, type,
      amount: parseFloat(amount), currency: 'BDT',
      recipient: isAnon ? 'গোপন' : recipient,
      notes, isAnonymous: isAnon,
    });
    setAmount(''); setRecipient(''); setNotes('');
  };

  const recentEntries = [...entries].reverse().slice(0, 10);

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-emerald-200">💰 সাদাকা ট্র্যাকার</h2>
            <p className="text-emerald-500 text-sm">আল্লাহর পথে ব্যয়ের হিসাব</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold" style={{ color: '#f59e0b' }}>৳{toBengaliDigits(totalEver)}</div>
            <div className="text-xs text-emerald-600">মোট দান</div>
          </div>
        </div>

        {/* Monthly progress */}
        <div>
          <div className="flex justify-between text-xs text-emerald-600 mb-1">
            <span>এই মাসে: ৳{toBengaliDigits(monthlyTotal)}</span>
            <span>লক্ষ্য: ৳{toBengaliDigits(goal.monthlySadaqa)}</span>
          </div>
          <div className="h-2 bg-emerald-900/50 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500"
              style={{ width: `${monthlyProgress * 100}%`, background: '#f59e0b' }} />
          </div>
        </div>
      </div>

      {/* Type breakdown */}
      <div className="grid grid-cols-3 gap-2">
        {CHARITY_TYPES.slice(0, 3).map(t => (
          <div key={t} className="glass-card p-3 text-center">
            <div className="text-lg font-bold" style={{ color: TYPE_COLORS[t] }}>
              ৳{toBengaliDigits(getTotalByType(t))}
            </div>
            <div className="text-xs text-emerald-600">{t}</div>
          </div>
        ))}
      </div>

      {/* Add entry */}
      <div className="glass-card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
          <Plus size={16} /> নতুন দান যোগ করুন
        </h3>

        {/* Type selector */}
        <div className="flex gap-2 flex-wrap">
          {CHARITY_TYPES.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-all border',
                type === t
                  ? 'text-white border-transparent'
                  : 'bg-emerald-900/40 text-emerald-500 border-emerald-800/30'
              )}
              style={type === t ? { background: TYPE_COLORS[t] } : {}}>
              {t}
            </button>
          ))}
        </div>

        <div>
          <label className="text-xs text-emerald-600 block mb-1">পরিমাণ (টাকা)</label>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            placeholder="০" className="bengali-input text-xl font-bold text-center" />
        </div>

        <div>
          <label className="text-xs text-emerald-600 block mb-1">কাকে দিলেন</label>
          <input value={recipient} onChange={e => setRecipient(e.target.value)}
            placeholder="মসজিদ / মাদ্রাসা / গরিব ব্যক্তি..."
            disabled={isAnon} className="bengali-input" />
          <div className="flex items-center gap-2 mt-2">
            <input type="checkbox" id="anon" checked={isAnon} onChange={e => setIsAnon(e.target.checked)}
              className="accent-emerald-500 w-4 h-4" />
            <label htmlFor="anon" className="text-xs text-emerald-500">গোপনে দান (সাদাকায়ে জারিয়া)</label>
          </div>
        </div>

        <div>
          <label className="text-xs text-emerald-600 block mb-1">নোট</label>
          <input value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="কোনো বিশেষ উদ্দেশ্য বা দোয়া..." className="bengali-input" />
        </div>

        <button onClick={handleAdd} className="btn-primary w-full flex items-center justify-center gap-2">
          <Plus size={18} /> দান সেভ করুন
        </button>
      </div>

      {/* Goal setting */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
            <Target size={16} /> মাসিক লক্ষ্য
          </h3>
          <button onClick={() => setShowGoal(!showGoal)} className="text-xs text-emerald-500 underline">
            {showGoal ? 'বাতিল' : 'পরিবর্তন'}
          </button>
        </div>
        {showGoal ? (
          <div className="space-y-3">
            <input type="number" value={newMonthlyGoal} onChange={e => setNewMonthlyGoal(e.target.value)}
              placeholder="মাসিক সাদাকার লক্ষ্য" className="bengali-input" />
            <button onClick={() => {
              updateGoal({ monthlySadaqa: parseInt(newMonthlyGoal) || 500 });
              setShowGoal(false);
            }} className="btn-primary w-full text-sm">সেভ করুন</button>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <TrendingUp size={16} className="text-emerald-500" />
            <span className="text-emerald-300">
              মাসিক লক্ষ্য ৳{toBengaliDigits(goal.monthlySadaqa)} — এখন পর্যন্ত {toBengaliDigits(Math.round(monthlyProgress * 100))}% সম্পন্ন
            </span>
          </div>
        )}
      </div>

      {/* Recent entries */}
      {recentEntries.length > 0 && (
        <div className="glass-card p-4">
          <h3 className="text-sm font-semibold text-emerald-400 mb-3">সাম্প্রতিক দান</h3>
          <div className="space-y-2">
            {recentEntries.map(entry => (
              <div key={entry.id} className="flex items-center justify-between py-2 border-b border-emerald-900/30 last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full" style={{ background: TYPE_COLORS[entry.type] }} />
                  <div>
                    <p className="text-sm text-emerald-200">{entry.type} — {entry.isAnonymous ? 'গোপন' : (entry.recipient || 'অজানা')}</p>
                    <p className="text-xs text-emerald-600">{entry.date}</p>
                  </div>
                </div>
                <span className="text-sm font-bold" style={{ color: TYPE_COLORS[entry.type] }}>
                  ৳{toBengaliDigits(entry.amount)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
