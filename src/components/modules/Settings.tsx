'use client';

import { useState } from 'react';
import { useAppStore, useSalahStore, useQuranStore, useDhikrStore, useFastingStore, useCharityStore } from '@/store';
import { exportToCSV, exportToJSON } from '@/lib/utils';
import { Moon, Sun, Lock, Bell, Download, Trash2, Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Settings() {
  const { settings, updateSettings, setPin, lock, toggleDarkMode } = useAppStore();
  const salahStore = useSalahStore();
  const quranStore = useQuranStore();
  const fastingStore = useFastingStore();
  const charityStore = useCharityStore();

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinSuccess, setPinSuccess] = useState('');
  const [showPinForm, setShowPinForm] = useState(false);

  const handleSetPin = () => {
    if (newPin.length !== 4) { setPinError('পিন ৪ সংখ্যার হতে হবে'); return; }
    if (newPin !== confirmPin) { setPinError('পিন মিলছে না'); return; }
    setPin(newPin);
    setPinSuccess('পিন সেট হয়েছে!');
    setPinError('');
    setNewPin(''); setConfirmPin('');
    setTimeout(() => { setPinSuccess(''); setShowPinForm(false); }, 2000);
  };

  const handleExportAll = () => {
    const allData = {
      salah: Object.values(salahStore.dailySalah),
      quran: quranStore.entries,
      fasting: fastingStore.entries,
      charity: charityStore.entries,
      exportedAt: new Date().toISOString(),
    };
    exportToJSON(allData, 'nesary-all-data.json');
  };

  const handleExportSalahCSV = () => {
    const rows = Object.values(salahStore.dailySalah).map(d => ({
      তারিখ: d.date, ফজর: d.fajr ? 'হ্যাঁ' : 'না', যোহর: d.zuhr ? 'হ্যাঁ' : 'না',
      আসর: d.asr ? 'হ্যাঁ' : 'না', মাগরিব: d.maghrib ? 'হ্যাঁ' : 'না', এশা: d.isha ? 'হ্যাঁ' : 'না',
    }));
    exportToCSV(rows as Record<string, unknown>[], 'nesary-salah.csv');
  };

  return (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="glass-card p-5">
        <h2 className="text-xl font-bold text-emerald-200">⚙️ সেটিংস</h2>
        <p className="text-emerald-500 text-sm">অ্যাপ কাস্টমাইজ করুন</p>
      </div>

      {/* Appearance */}
      <div className="glass-card p-4 space-y-4">
        <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
          <Sun size={16} /> চেহারা
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-200">ডার্ক মোড</p>
            <p className="text-xs text-emerald-600">চোখের আরামের জন্য অন্ধকার থিম</p>
          </div>
          <button
            onClick={toggleDarkMode}
            className={cn('w-12 h-6 rounded-full transition-all relative', settings.darkMode ? 'bg-emerald-600' : 'bg-emerald-900')}
          >
            <div className={cn('w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all', settings.darkMode ? 'left-6' : 'left-0.5')} />
          </button>
        </div>
      </div>

      {/* Security */}
      <div className="glass-card p-4 space-y-4">
        <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
          <Shield size={16} /> নিরাপত্তা
        </h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-200">PIN লক</p>
            <p className="text-xs text-emerald-600">{settings.pinEnabled ? 'PIN সক্রিয় আছে' : 'PIN নিষ্ক্রিয়'}</p>
          </div>
          <button
            onClick={() => setShowPinForm(!showPinForm)}
            className="text-xs text-emerald-400 underline"
          >
            {settings.pinEnabled ? 'পরিবর্তন করুন' : 'সেট করুন'}
          </button>
        </div>

        {showPinForm && (
          <div className="space-y-3 pt-3 border-t border-emerald-900/30 animate-fade-in">
            <div>
              <label className="text-xs text-emerald-600 block mb-1">নতুন PIN (৪ সংখ্যা)</label>
              <input
                type="password" maxLength={4} value={newPin}
                onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••" className="bengali-input text-center text-2xl tracking-widest"
              />
            </div>
            <div>
              <label className="text-xs text-emerald-600 block mb-1">PIN নিশ্চিত করুন</label>
              <input
                type="password" maxLength={4} value={confirmPin}
                onChange={e => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••" className="bengali-input text-center text-2xl tracking-widest"
              />
            </div>
            {pinError && <p className="text-red-400 text-xs">{pinError}</p>}
            {pinSuccess && <p className="text-emerald-400 text-xs">{pinSuccess}</p>}
            <button onClick={handleSetPin} className="btn-primary w-full text-sm">PIN সেট করুন</button>
          </div>
        )}

        {settings.pinEnabled && (
          <button
            onClick={() => lock()}
            className="w-full btn-secondary flex items-center justify-center gap-2 text-sm"
          >
            <Lock size={15} /> এখনই লক করুন
          </button>
        )}
      </div>

      {/* Notifications */}
      <div className="glass-card p-4">
        <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2 mb-3">
          <Bell size={16} /> নোটিফিকেশন
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-200">নামাজের রিমাইন্ডার</p>
            <p className="text-xs text-emerald-600">প্রতি ওয়াক্তে নোটিফিকেশন</p>
          </div>
          <button
            onClick={() => updateSettings({ notifications: !settings.notifications })}
            className={cn('w-12 h-6 rounded-full transition-all relative', settings.notifications ? 'bg-emerald-600' : 'bg-emerald-900')}
          >
            <div className={cn('w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all', settings.notifications ? 'left-6' : 'left-0.5')} />
          </button>
        </div>
      </div>

      {/* Data export */}
      <div className="glass-card p-4 space-y-3">
        <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
          <Download size={16} /> ডেটা এক্সপোর্ট
        </h3>
        <p className="text-xs text-emerald-600">আপনার সব ডেটা ডাউনলোড করুন</p>
        <div className="space-y-2">
          <button onClick={handleExportAll}
            className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
            <Download size={15} /> সব ডেটা (JSON)
          </button>
          <button onClick={handleExportSalahCSV}
            className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
            <Download size={15} /> নামাজের ডেটা (CSV)
          </button>
          <button onClick={() => exportToCSV(
            fastingStore.entries.map(e => ({ তারিখ: e.date, ধরন: e.type, সম্পন্ন: e.completed ? 'হ্যাঁ' : 'না' })),
            'nesary-fasting.csv'
          )}
            className="w-full btn-secondary flex items-center justify-center gap-2 text-sm">
            <Download size={15} /> রোজার ডেটা (CSV)
          </button>
        </div>
      </div>

      {/* App info */}
      <div className="glass-card p-4 text-center">
        <div className="text-3xl mb-2">☪️</div>
        <h3 className="font-bold text-emerald-300">নেছারীর ধর্মীয় জীবন</h3>
        <p className="text-xs text-emerald-600 mt-1">ভার্সন ১.০.০</p>
        <p className="text-xs text-emerald-700 mt-3 arabic">
          وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ
        </p>
        <p className="text-xs text-emerald-800 mt-1">আমার তওফীক কেবল আল্লাহর পক্ষ থেকে</p>
      </div>
    </div>
  );
}
