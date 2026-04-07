'use client';

import { useState, useEffect } from 'react';
import AppShell from '@/components/AppShell';
import Dashboard from '@/components/modules/Dashboard';
import SalahTracker from '@/components/modules/SalahTracker';
import QuranTracker from '@/components/modules/QuranTracker';
import DhikrCounter from '@/components/modules/DhikrCounter';
import FastingTracker from '@/components/modules/FastingTracker';
import CharityTracker from '@/components/modules/CharityTracker';
import HabitTracker from '@/components/modules/HabitTracker';
import Settings from '@/components/modules/Settings';
import PinLock from '@/components/PinLock';
import { useAppStore } from '@/store';

export type TabId = 'dashboard' | 'salah' | 'quran' | 'dhikr' | 'fasting' | 'charity' | 'habits' | 'settings';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const { settings, isLocked } = useAppStore();

  useEffect(() => {
    if (settings.darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.darkMode]);

  if (settings.pinEnabled && isLocked) return <PinLock />;

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard setActiveTab={setActiveTab} />;
      case 'salah': return <SalahTracker />;
      case 'quran': return <QuranTracker />;
      case 'dhikr': return <DhikrCounter />;
      case 'fasting': return <FastingTracker />;
      case 'charity': return <CharityTracker />;
      case 'habits': return <HabitTracker />;
      case 'settings': return <Settings />;
      default: return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <AppShell activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderTab()}
    </AppShell>
  );
}
