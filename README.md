# নেছারীর ধর্মীয় জীবন 🌙

ইসলামিক ইবাদত ট্র্যাকার + Personal Habit Tracker

## Netlify-তে Deploy করার নিয়ম

### পদ্ধতি ১ — GitHub দিয়ে (সহজ)
1. এই folder-টা GitHub-এ push করুন
2. [netlify.com](https://netlify.com) এ যান
3. "Add new site" → "Import from Git" → আপনার repo বেছে নিন
4. Build command: `npm run build`
5. Publish directory: `.next`
6. Deploy!

### পদ্ধতি ২ — Drag & Drop
1. Terminal খুলুন এই folder-এ
2. `npm install` চালান
3. `npm run build` চালান
4. `.next` folder-টা Netlify-তে drag করুন

## Local-এ চালানোর নিয়ম

```bash
npm install
npm run dev
```

তারপর browser-এ যান: http://localhost:3000

## কী কী আছে

| মডিউল | বিবরণ |
|---|---|
| 🏠 ড্যাশবোর্ড | আজকের সারাংশ, স্ট্রিক, হিটম্যাপ |
| 🕌 নামাজ ট্র্যাকার | ৫ ওয়াক্ত + মান + সাপ্তাহিক ভিউ |
| 📖 কুরআন ট্র্যাকার | পৃষ্ঠা লগ + খতম + লক্ষ্য |
| 📿 যিকির কাউন্টার | প্রিসেট + কাস্টম + tap counter |
| 🌙 রোজা ট্র্যাকার | রমজান + নফল + সেহরি/ইফতার |
| 💰 সাদাকা ট্র্যাকার | যাকাত/সাদাকা + লক্ষ্য |
| 🏆 Habit Tracker | ৩১টি pre-loaded habit — Renaissance Muslim |
| ⚙️ সেটিংস | PIN লক + ডেটা export |

## ডেটা কোথায় থাকে

সব ডেটা আপনার ব্রাউজারের localStorage-এ সেভ থাকে।
Settings → ডেটা export করে backup রাখতে পারবেন।

---

بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
