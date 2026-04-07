'use client';

import { type TabId } from '@/app/page';
import { LayoutDashboard, BookOpen, HandHeart, Moon, Coins, Settings as SettingsIcon, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
}

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'হোম', icon: <LayoutDashboard size={20} /> },
  { id: 'salah', label: 'নামাজ', icon: <span style={{fontSize:'18px'}}>🕌</span> },
  { id: 'quran', label: 'কুরআন', icon: <BookOpen size={20} /> },
  { id: 'dhikr', label: 'যিকির', icon: <HandHeart size={20} /> },
  { id: 'fasting', label: 'রোজা', icon: <Moon size={20} /> },
  { id: 'charity', label: 'সাদাকা', icon: <Coins size={20} /> },
  { id: 'habits', label: 'Habit', icon: <Trophy size={20} /> },
  { id: 'settings', label: 'সেটিং', icon: <SettingsIcon size={20} /> },
];

export default function AppShell({ children, activeTab, setActiveTab }: AppShellProps) {
  return (
    <div className="flex flex-col min-h-screen bg-emerald-950">
      <header className="sticky top-0 z-40 px-4 py-3 flex items-center justify-between"
        style={{ background: 'rgba(2,44,34,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(16,185,129,0.15)' }}>
        <div>
          <h1 className="text-lg font-bold text-emerald-300 leading-tight">নেছারীর ধর্মীয় জীবন</h1>
          <p className="text-xs text-emerald-600">{new Date().toLocaleDateString('bn-BD', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <div style={{fontSize:'22px'}}>☪️</div>
      </header>

      <main className="flex-1 overflow-y-auto pb-20">{children}</main>

      <nav className="bottom-nav fixed bottom-0 left-0 right-0 z-40">
        <div className="flex items-center justify-around px-0.5 py-1.5 overflow-x-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'flex flex-col items-center gap-0.5 px-1.5 py-1 rounded-xl transition-all duration-200 min-w-0 flex-shrink-0',
                activeTab === item.id ? 'text-emerald-400 bg-emerald-900/60' : 'text-emerald-700 hover:text-emerald-500'
              )}
            >
              <span className={cn('transition-transform duration-200', activeTab === item.id && 'scale-110')}>
                {item.icon}
              </span>
              <span className="text-[9px] font-medium leading-none truncate">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
