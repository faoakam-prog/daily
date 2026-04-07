'use client';

import { useState } from 'react';
import { useAppStore } from '@/store';
import { Delete } from 'lucide-react';

export default function PinLock() {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const { unlock } = useAppStore();

  const handleDigit = (d: string) => {
    if (pin.length >= 4) return;
    const newPin = pin + d;
    setPin(newPin);
    setError(false);
    if (newPin.length === 4) {
      setTimeout(() => {
        const ok = unlock(newPin);
        if (!ok) {
          setError(true);
          setPin('');
        }
      }, 200);
    }
  };

  const handleDelete = () => {
    setPin((p) => p.slice(0, -1));
    setError(false);
  };

  const digits = ['১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '', '০', 'del'];

  return (
    <div className="min-h-screen bg-emerald-950 flex flex-col items-center justify-center p-6">
      <div className="text-5xl mb-6">🔐</div>
      <h2 className="text-xl font-bold text-emerald-300 mb-2">পিন দিন</h2>
      <p className="text-emerald-600 text-sm mb-8">আপনার ব্যক্তিগত ডেটা সুরক্ষিত</p>

      {/* PIN dots */}
      <div className="flex gap-4 mb-8">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-all duration-200 ${
              i < pin.length
                ? error ? 'bg-red-500' : 'bg-emerald-400 scale-125'
                : 'bg-emerald-800'
            }`}
          />
        ))}
      </div>

      {error && (
        <p className="text-red-400 text-sm mb-4 animate-fade-in">❌ ভুল পিন। আবার চেষ্টা করুন।</p>
      )}

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-4 w-72">
        {digits.map((d, i) => {
          if (!d) return <div key={i} />;
          return (
            <button
              key={i}
              onClick={() => d === 'del' ? handleDelete() : handleDigit(String(i < 9 ? i + 1 : 0))}
              className="h-16 rounded-2xl bg-emerald-900/50 border border-emerald-800/50 text-emerald-200 text-2xl font-bold transition-all active:scale-95 active:bg-emerald-800 flex items-center justify-center"
            >
              {d === 'del' ? <Delete size={20} /> : d}
            </button>
          );
        })}
      </div>
    </div>
  );
}
