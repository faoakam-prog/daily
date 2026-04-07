import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function todayStr(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatBengaliDate(dateStr: string): string {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  return date.toLocaleDateString('bn-BD', options);
}

export function formatBengaliTime(timeStr: string): string {
  const [h, m] = timeStr.split(':');
  const hour = parseInt(h);
  const ampm = hour < 12 ? 'সকাল' : hour < 17 ? 'বিকাল' : 'রাত';
  const hour12 = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${ampm} ${toBengaliDigits(hour12)}:${toBengaliDigits(parseInt(m))}`;
}

export function toBengaliDigits(n: number): string {
  return n.toString().replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[parseInt(d)]);
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function getLast30Days(): string[] {
  const days: string[] = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export function getWeekDay(dateStr: string): string {
  const days = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
  return days[new Date(dateStr).getDay()];
}

export function getBengaliMonth(month: number): string {
  const months = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];
  return months[month];
}

export function exportToCSV(data: Record<string, unknown>[], filename: string): void {
  if (!data.length) return;
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map((row) =>
      headers.map((h) => JSON.stringify(row[h] ?? '')).join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportToJSON(data: unknown, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function getSalahCompletionPercent(daily: {
  fajr: boolean; zuhr: boolean; asr: boolean; maghrib: boolean; isha: boolean;
} | null): number {
  if (!daily) return 0;
  const total = [daily.fajr, daily.zuhr, daily.asr, daily.maghrib, daily.isha];
  return Math.round((total.filter(Boolean).length / 5) * 100);
}

export function getMotivationalQuote(): { text: string; source: string } {
  const quotes = [
    { text: 'নিশ্চয়ই আল্লাহ ধৈর্যশীলদের সাথে আছেন।', source: 'সূরা বাকারা: ১৫৩' },
    { text: 'যে ব্যক্তি আল্লাহর উপর ভরসা করে, আল্লাহই তার জন্য যথেষ্ট।', source: 'সূরা তালাক: ৩' },
    { text: 'তোমরা আমাকে স্মরণ কর, আমিও তোমাদের স্মরণ করব।', source: 'সূরা বাকারা: ১৫২' },
    { text: 'কষ্টের সাথেই রয়েছে স্বস্তি।', source: 'সূরা ইনশিরাহ: ৫' },
    { text: 'তোমরা আল্লাহর কাছে সাহায্য চাও সবর ও নামাজের মাধ্যমে।', source: 'সূরা বাকারা: ৪৫' },
    { text: 'জ্ঞান অর্জন করা প্রতিটি মুসলিমের উপর ফরজ।', source: 'ইবনে মাজাহ' },
    { text: 'তোমাদের মধ্যে সর্বোত্তম সে, যে কুরআন শিখে এবং অন্যকে শেখায়।', source: 'বুখারী' },
  ];
  return quotes[new Date().getDate() % quotes.length];
}
