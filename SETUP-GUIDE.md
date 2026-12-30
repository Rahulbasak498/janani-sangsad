# Admin Panel সেটআপ গাইড (জননী সংসদ ওয়েবসাইট)

এই গাইড অনুসরণ করলে আপনার সাইটে backend সার্ভার কোড ছাড়াই একটা পূর্ণাঙ্গ
admin panel চালু হয়ে যাবে, যেখান থেকে নোটিশ, সময়সূচি, সদস্য ও গ্যালারি —
সব CRUD (Add/Edit/Delete) করা যাবে। ডেটা থাকবে **Firebase Firestore**-এ (ফ্রি)।

মোট সময় লাগবে: **~15-20 মিনিট**।

---

## ধাপ ১ — Firebase প্রজেক্ট তৈরি

1. যান: https://console.firebase.google.com
2. Google অ্যাকাউন্ট দিয়ে লগইন করুন
3. **"Add project"** ক্লিক করুন → নাম দিন (যেমন: `jononi-songsad`) → Continue
4. Google Analytics অপশন **off** করে দিতে পারেন (দরকার নেই) → **Create project**

---

## ধাপ ২ — Firestore ডেটাবেস চালু করা

1. বাম পাশের মেনু থেকে **Build → Firestore Database** এ যান
2. **Create database** ক্লিক করুন
3. Location হিসেবে যেকোনো কাছের region বেছে নিন (যেমন `asia-south1`)
4. **Start in production mode** সিলেক্ট করে Create করুন

Apply the complete `firestore.rules` file in **Firestore Rules**, then Publish it.
Visitor wishes appear on the public board as soon as they are submitted.
Only the Firebase Authentication account with the configured admin email in `firestore.rules` can edit site content. Admin image uploads continue to use the configured Cloudinary unsigned preset; Firebase Storage setup is not needed for uploads.

---

## ধাপ ৩ — Authentication চালু করা (আপনার লগইন)

1. বাম মেনু থেকে **Build → Authentication** এ যান → **Get started**
2. **Sign-in method** ট্যাবে **Email/Password** সিলেক্ট করে **Enable** করুন → Save
3. **Users** ট্যাবে যান → **Add user**
4. আপনার ইমেইল ও একটা শক্তিশালী পাসওয়ার্ড দিন → Add user

এই ইমেইল/পাসওয়ার্ড দিয়েই `admin.html`-এ লগইন করবেন।
(নিরাপত্তার জন্য admin.html-এ কোনো Sign-up/Register অপশন রাখা হয়নি —
নতুন admin দরকার হলে এখান থেকেই Add user করবেন।)

লগইন পেজে **Remember Me** নির্বাচন করলে এই ব্রাউজারে আপনার admin session মনে রাখা হবে; লগ-আউট করলে session মুছে যাবে। Google বা Microsoft দিয়ে লগইন ঐচ্ছিক: Firebase **Authentication → Sign-in method** থেকে সংশ্লিষ্ট provider চালু করুন। Microsoft-এর জন্য Microsoft OAuth app-এর Client ID/Secret ও Firebase-এর redirect URI-ও সেট করতে হবে। যে Google/Microsoft অ্যাকাউন্ট ব্যবহার করবেন, সেটির ইমেইলটি Firestore Rules-এ অনুমোদিত admin ইমেইলের সঙ্গে মিলতে হবে। Provider চালু না থাকলেও Email/Password লগইন চালু থাকবে।

---

## ধাপ ৪ — Web App রেজিস্টার করে Config কপি করা

1. Project Overview পেজে যান (⚙️ আইকনের পাশে বা হোমে) → **</> (Web)** আইকনে ক্লিক করুন
2. একটা নিকনেম দিন (যেমন `jononi-web`) → **Register app**
3. যে `firebaseConfig = { ... }` অবজেক্টটা দেখাবে, সেটা পুরো কপি করুন
4. আপনার ফোল্ডারের **`firebase-config.js`** ফাইল খুলে, ওখানে থাকা
   placeholder মান (`YOUR_API_KEY` ইত্যাদি) বদলে আসল মানগুলো বসান

---

## ধাপ ৫ — সাইট আপলোড করা (হোস্টিং)

আপনার এই ফোল্ডারের সব ফাইল (`index.html`, `style.css`, `script.js`,
`admin.html`, `admin.css`, `admin.js`, `firebase-config.js`, `render.js`)
যেকোনো static hosting-এ আপলোড করলেই চলবে — Firebase-এর সাথে সরাসরি
সম্পর্ক নেই, তাই আগে যেভাবে হোস্ট করছিলেন (GitHub Pages / cPanel /
Netlify / Firebase Hosting) সেভাবেই রাখতে পারেন।

---

## ধাপ ৬ — ব্যবহার শুরু

1. ব্রাউজারে যান: `আপনারডোমেইন.com/admin.html`
2. ধাপ ৩-এ বানানো ইমেইল/পাসওয়ার্ড দিয়ে লগইন করুন
3. যেকোনো ট্যাব (নোটিশ / সময়সূচি / সদস্য / গ্যালারি) থেকে
  **"+ নতুন"** বাটনে ক্লিক করে ডেটা যোগ করুন।
4. সেভ করার সাথে সাথেই মূল ওয়েবসাইটে (`index.html`) সেটা দেখা যাবে
   (পেজ রিফ্রেশ করলে)

**"ক্রম" (order)** ফিল্ড দিয়ে বোঝাবেন কোনটা আগে দেখাবে — ছোট সংখ্যা
আগে দেখায় (০, ১, ২ ... এভাবে)।

অনুদানের QR দেখাতে সাইট সেটিংসে নিজের আসল QR ছবির URL দিন। কোনো demo QR
ছবি সাইটে bundled নেই।


## ছবি আপলোড কীভাবে করবেন?

Gallery-এর জন্য Admin Panel থেকে সরাসরি ছবি upload করা যায়। এর জন্য
Firebase Console-এর **Build → Storage → Get started** চালু করে Storage Rules-এ
authenticated admin upload/read অনুমতি দিন। চাইলে আগের মতো direct image URL-ও
ব্যবহার করা যাবে।

সদস্যের ছবি দিতে হলে —

- ছবিটা প্রথমে কোথাও আপলোড করুন (যেমন: [imgbb.com](https://imgbb.com) —
  ফ্রি, লগইন ছাড়াই আপলোড করা যায়) এবং সেখান থেকে "Direct link" কপি করুন
- সেই লিংকটা admin panel-এর "ছবির URL" ফিল্ডে বসিয়ে দিন

(ছবির URL ফাঁকা রাখলে ডিফল্ট 👤 বা 🖼️ আইকন দেখাবে — সমস্যা নেই)

---

## অঙ্গসংগঠন

Admin panel-এ নতুন একটা ট্যাব যোগ হয়েছে — **"অঙ্গসংগঠন"**। এটা অন্য
ট্যাবগুলোর (নোটিশ/সদস্য/গ্যালারি) মতোই কাজ করে — আলাদা কোনো Firebase
সেটআপ লাগবে না। Admin panel-এ লগইন করে ঐ ট্যাব থেকে "+ নতুন সংগঠন"
ক্লিক করে নাম, বিবরণ, লোগো/আইকন ও (ঐচ্ছিক) ওয়েবসাইট লিংক যোগ করলেই
মূল ওয়েবসাইটের "অঙ্গসংগঠন" সেকশনে (মেনুতেও আছে) সেটা দেখা যাবে।

---

## নোটিশ টিকার (উপরের চলমান লেখা)

`admin.html`-এর **টিকার বার্তা** tab থেকে চলমান বার্তা add, edit, delete,
ক্রম পরিবর্তন এবং active/inactive করা যায়। Firestore-এর `ticker` collection
খালি থাকলে বর্তমান default বার্তাগুলো একবার তৈরি হয় এবং static fallback-ও থাকে।

---

## খরচ

Firebase Spark (ফ্রি) প্ল্যানে দৈনিক ৫০,০০০ read + ২০,০০০ write পর্যন্ত
ফ্রি — এই সাইজের কমিটির সাইটের জন্য এটা যথেষ্টের চেয়েও বেশি।
