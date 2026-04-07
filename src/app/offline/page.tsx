export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-emerald-950 text-emerald-50 p-6 text-center">
      <div className="text-6xl mb-6">🕌</div>
      <h1 className="text-2xl font-bold text-emerald-400 mb-3">অফলাইন মোড</h1>
      <p className="text-emerald-300 mb-6">
        ইন্টারনেট সংযোগ নেই। আপনার ডেটা লোকালি সেভ আছে।
        সংযোগ ফিরে এলে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।
      </p>
      <p className="text-emerald-500 text-sm arabic text-right">
        وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ
      </p>
      <p className="text-emerald-600 text-xs mt-1">আল্লাহর উপরেই আমার ভরসা</p>
    </div>
  );
}
