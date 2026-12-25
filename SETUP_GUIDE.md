# Infinite — ফ্রি সিকিউরিটি ও ক্লাউড সেটআপ গাইড

এই গাইডটি অনুসরণ করলে **১০০% ফ্রিতে (কোনো ক্রেডিট কার্ড বা পিসি চালু রাখা ছাড়াই)** তোমার অ্যাপকে আরও নিরাপদ ও প্রো-লেভেলের বানাতে পারবে।

---

## ১. যা ইতিমধ্যেই অ্যাপে স্বয়ংক্রিয়ভাবে চালু করা হয়েছে (সার্ভার ছাড়াই)
- **PBKDF2-SHA256 হ্যাশিং (১,০০,০০০ ইটারেশন + র‍্যান্ডম সল্ট):** পাসওয়ার্ড/পিন আগের সাধারণ SHA-256 থেকে শক্তিশালী ইন্ডাস্ট্রি-স্ট্যান্ডার্ড ফরম্যাটে আপগ্রেড করা হয়েছে। (পুরোনো অ্যাকাউন্ট লগইন করলেই স্বয়ংক্রিয়ভাবে আপগ্রেড হবে।)
- **শক্তিশালী পাসওয়ার্ড সাপোর্ট:** এখন ৪ সংখ্যার পিনের বদলে **৬–৬৪ অক্ষরের শক্তিশালী পাসওয়ার্ড** ব্যবহার করা যাবে।
- **AES-256-GCM এনক্রিপ্টেড `botToken`:** লগইন করা অবস্থায় Telegram `botToken` ব্রাউজারের `localStorage`-এ প্লেইনটেক্সটে থাকে না—পাসওয়ার্ড/পিন দিয়ে এনক্রিপ্ট হয়ে (`enc:...`) সেভ থাকে। পেজ রিফ্রেশ করলে Settings থেকে পাসওয়ার্ড/পিন দিয়ে আনলক করা যাবে।
- **SRI (`integrity`) সুরক্ষা:** Lucide CDN স্ক্রিপ্টে `sha384` `integrity` হ্যাশ ও `crossorigin="anonymous"` যোগ করা হয়েছে। *(Tailwind Play CDN CORS হেডার দেয় না বলে শুধু `referrerpolicy="no-referrer"` রাখা হয়েছে।)*

---

## ২. ফ্রি Cloudflare Worker প্রক্সি (যাতে `botToken` ব্রাউজারে রাখতেই না হয়)
ফ্রি টিয়ারে **দিনে ১,০০,০০০ রিকোয়েস্ট ফ্রি**, ক্রেডিট কার্ড লাগে না।

### ধাপসমূহ:
1. [dash.cloudflare.com](https://dash.cloudflare.com)-এ একটি ফ্রি অ্যাকাউন্ট খোলো।
2. বাঁ পাশের মেনু থেকে **Workers & Pages → Create → Create Worker** সিলেক্ট করো।
3. নাম দাও `infinite-tg-proxy` এবং **Deploy** চাপো।
4. **Edit code** চাপো, ডিফল্ট কোড মুছে দিয়ে এই রিপোর [`cloudflare-worker/worker.js`](cloudflare-worker/worker.js) ফাইলের পুরো কোড পেস্ট করে **Deploy** দাও।
5. এরপর **Settings → Variables and Secrets → Add** থেকে ২টি **Secret** যোগ করো:
   - `TELEGRAM_BOT_TOKEN` = `@BotFather` থেকে পাওয়া তোমার টোকেন
   - `ALLOWED_ORIGIN` = `https://aputhegreat.github.io`
6. Worker-এর URL-টি কপি করো (যেমন `https://infinite-tg-proxy.yourname.workers.dev`)।
7. এবার **Infinite অ্যাপ → Settings → Telegram Direct Cloud Sync → অ্যাডভান্সড: ফ্রি Cloudflare Worker প্রক্সি** খুলে ওই URL পেস্ট করে **Save Proxy URL** চাপো।

ব্যস! এখন থেকে `/getMe` ও `/sendDocument` রিকোয়েস্টগুলো তোমার ফ্রি Cloudflare Worker দিয়ে যাবে এবং `botToken` কখনো ব্রাউজারে আসবে না।

---

## ৩. ফ্রি Supabase Auth (আসল Email OTP, Forgot Password ও সব ডিভাইসে সিঙ্ক)
পাবলিক অ্যাপ হিসেবে সবাইকে যেকোনো ফোন/পিসি থেকে একই অ্যাকাউন্টে লগইন করাতে চাইলে:

1. [supabase.com](https://supabase.com)-এ একটি ফ্রি অ্যাকাউন্ট ও নতুন প্রোজেক্ট তৈরি করো (ফ্রি টিয়ারে **৫০,০০০ মাসিক ইউজার** ফ্রি)।
2. **Authentication → Providers → Email** চালু করো (Magic Link / Email OTP ও Forgot Password বিল্ট-ইনভাবে পাওয়া যাবে)।
3. **Authentication → URL Configuration**-এ Site URL হিসেবে দাও:
   `https://aputhegreat.github.io/Infinite/`
4. **Project Settings → API** থেকে **Project URL** এবং **`anon` public key** সংগ্রহ করো (কখনো `service_role` key ব্রাউজারে দেবে না!)।
5. এই ২টি মান (`Project URL` ও `anon key`) দিলে আমরা পরের ধাপে `index.html`-এ সরাসরি আসল **Email OTP লগইন, Password Reset ও ক্লাউড ডেটাবেস সিঙ্ক** যুক্ত করে দিতে পারব।
