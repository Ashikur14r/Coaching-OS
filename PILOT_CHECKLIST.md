# CoachingOS — Pilot Launch & Deployment Checklist

## 1. Vercel Deployment (Frontend & Server Actions)
1. [vercel.com](https://vercel.com)-এ লগইন করে GitHub রিপোজিটরি `Ashikur14r/Coaching-OS` ইম্পোর্ট করুন।
2. **Environment Variables** সেট করুন:
   - `DATABASE_URL` = আপনার Neon Singapore PostgreSQL Connection String
   - `SESSION_SECRET` = কমপক্ষে ৩২ অক্ষরের র‍্যান্ডম সিক্রেট (`openssl rand -hex 32`)
   - `PLATFORM_ADMIN_KEY` = প্ল্যাটফর্ম মালিকের গোপন কী (কমপক্ষে ১২ অক্ষর — `/platform/invites` প্যানেল খোলার জন্য)
   - `NEXT_PUBLIC_APP_URL` = আপনার Vercel URL (যেমন: `https://coaching-os-pi.vercel.app`)
   - `NODE_ENV` = `production`
3. Deploy শেষ হলে `https://<your-domain>/api/health` ওপেন করে দেখুন `{"status":"ok","database":"connected"}` আসছে কিনা।

## 2. Automated Daily PostgreSQL Backup (GitHub Actions)
1. GitHub রিপোজিটরিতে যান: **Settings → Secrets and variables → Actions → New repository secret**
2. Name: `DATABASE_URL` এবং Value: আপনার Neon Connection String সেভ করুন।
3. **Actions → Daily PostgreSQL Backup → Run workflow** ক্লিক করে প্রথম ব্যাকআপ টেস্ট করুন। এরপর প্রতিদিন রাত ২টায় (বাংলাদেশ সময়) স্বয়ংক্রিয়ভাবে ব্যাকআপ হবে।

## 3. First Coaching Center Pilot Onboarding (১৫ মিনিটের সেটআপ)
1. `/signup` পাতায় গিয়ে কোচিং সেন্টারের পরিচালকের অ্যাকাউন্ট ও সেন্টার তৈরি করুন।
2. **ব্যবস্থাপনা (`/admin/settings`)** → শ্রেণি ও ব্যাচ তৈরি করুন (ক্লাস শুরু ও শেষের সময় অবশ্যই দিন)।
3. **শিক্ষক (`/admin/teachers`)** → শিক্ষকদের অ্যাকাউন্ট তৈরি করে **"লগইন তথ্য কপি করুন"** বাটন দিয়ে হোয়াটসঅ্যাপে পাঠান এবং ব্যাচ নির্ধারণ করুন।
4. **শিক্ষার্থী (`/admin/students`)** → শিক্ষার্থীদের নাম ও রোল নিবন্ধন করুন।
5. **অভিভাবক (`/admin/guardians`)** → অভিভাবক অ্যাকাউন্ট তৈরি করে সন্তানের সাথে যুক্ত করুন এবং **"লগইন তথ্য কপি করুন"** দিয়ে পাঠান।
6. সপ্তাহে অন্তত ১ বার **ব্যবস্থাপনা → ব্যাকআপ ডাউনলোড (JSON)** দিয়ে লোকাল কপি রাখুন।
