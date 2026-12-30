// =========================================================
// ADMIN PANEL LOGIC
// =========================================================

// =========================================================
// CLOUDINARY DIRECT UPLOAD
// =========================================================
async function uploadToCloudinary(file, onProgress) {
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('ছবির সাইজ 10MB-এর কম হতে হবে।');
  }
  const cloudName = CLOUDINARY_CONFIG.cloudName;
  const uploadPreset = CLOUDINARY_CONFIG.uploadPreset;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
    if (xhr.upload && typeof onProgress === 'function') {
      xhr.upload.onprogress = event => {
        if (event.lengthComputable) onProgress((event.loaded / event.total) * 100);
      }
    }
    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) resolve(data.secure_url);
        else reject(new Error('ছবি আপলোড ব্যর্থ: ' + (data.error?.message || xhr.statusText || 'Upload failed')));
      } catch (error) { reject(new Error('Cloudinary সার্ভার রেসপন্স বুঝতে সমস্যা হয়েছে।')); }
    };
    xhr.onerror = () => reject(new Error('নেটওয়ার্ক সমস্যার কারণে ছবি আপলোড হয়নি।'));
    xhr.send(formData);
  });
}

// Prokerala 2027 Ujjain Panchang tithi times, converted from IST to Bangladesh time (+30 minutes).
const PANCHANG_2027_SCHEDULE = [
  {
    id: 'panjika-2027-mahalaya',
    data: {
      day: 'মহালয়া',
      date: '২৯ সেপ্টেম্বর ২০২৭, বুধবার',
      title: 'মহালয়া — অমাবস্যা তিথি',
      items: [
        'সকাল ১১:২৫টা — অমাবস্যা তিথি শুরু (২৯ সেপ্টেম্বর)',
        'সকাল ৮:৩৬টা — অমাবস্যা তিথি শেষ (৩০ সেপ্টেম্বর)'
      ]
    }
  },
  {
    id: 'panjika-2027-shashthi',
    data: {
      day: 'মহাষষ্ঠী',
      date: '৫ অক্টোবর ২০২৭, মঙ্গলবার',
      title: 'ষষ্ঠী তিথি ও বোধন',
      items: [
        'ভোর ২:০৬টা — ষষ্ঠী তিথি শুরু (৫ অক্টোবর)',
        'ভোর ৩:০২টা — ষষ্ঠী তিথি শেষ (৬ অক্টোবর)'
      ]
    }
  },
  {
    id: 'panjika-2027-saptami',
    data: {
      day: 'মহাসপ্তমী',
      date: '৬ অক্টোবর ২০২৭, বুধবার',
      title: 'সপ্তমী তিথি',
      items: [
        'ভোর ৩:০২টা — সপ্তমী তিথি শুরু (৬ অক্টোবর)',
        'ভোর ৪:৪৩টা — সপ্তমী তিথি শেষ (৭ অক্টোবর)'
      ]
    }
  },
  {
    id: 'panjika-2027-ashtami',
    data: {
      day: 'মহাষ্টমী',
      date: '৭ অক্টোবর ২০২৭, বৃহস্পতিবার',
      title: 'অষ্টমী তিথি ও সন্ধিপূজা',
      items: [
        'ভোর ৪:৪৩টা — অষ্টমী তিথি শুরু (৭ অক্টোবর)',
        'সকাল ৬:৫৭টা — অষ্টমী তিথি শেষ (৮ অক্টোবর)',
        'সকাল ৬:৩৪–৭:২২টা — সন্ধিপূজা মুহূর্ত (৮ অক্টোবর)'
      ]
    }
  },
  {
    id: 'panjika-2027-navami',
    data: {
      day: 'মহানবমী',
      date: '৮ অক্টোবর ২০২৭, শুক্রবার',
      title: 'নবমী তিথি',
      items: [
        'সকাল ৬:৫৭টা — নবমী তিথি শুরু (৮ অক্টোবর)',
        'সকাল ৯:৩২টা — নবমী তিথি শেষ (৯ অক্টোবর)'
      ]
    }
  },
  {
    id: 'panjika-2027-dashami',
    data: {
      day: 'বিজয়া দশমী',
      date: '৯ অক্টোবর ২০২৭, শনিবার',
      title: 'দশমী তিথি',
      items: [
        'সকাল ৯:৩২টা — দশমী তিথি শুরু (৯ অক্টোবর)',
        'দুপুর ১২:১০টা — দশমী তিথি শেষ (১০ অক্টোবর)'
      ]
    }
  }
];

const SCHEMAS = {
  notices: {
    label: 'নোটিশ',
    fields: [
      { key: 'icon',  label: 'আইকন (ইমোজি)', type: 'text', placeholder: '📌' },
      { key: 'title', label: 'শিরোনাম', type: 'text', required: true },
      { key: 'desc',  label: 'বিবরণ', type: 'textarea' },
      { key: 'date',  label: 'তারিখ', type: 'date' },
      { key: 'pinned', label: 'গুরুত্বপূর্ণ notice হিসেবে ওপরে দেখাবেন?', type: 'select', options: [['false', 'না'], ['true', 'হ্যাঁ']], default: 'false' },
      { key: 'order', label: 'ক্রম (ছোট সংখ্যা আগে দেখাবে)', type: 'number', default: 0 }
    ],
    card: n => ({ thumb: n.icon || '📌', title: n.title, sub: n.desc })
  },
  schedule: {
    label: 'সময়সূচি',
    fields: [
      { key: 'day',   label: 'দিনের নাম (যেমন: মহাষষ্ঠী)', type: 'text', required: true },
      { key: 'date',  label: 'তারিখ (যেমন: ৫ অক্টোবর ২০২৭)', type: 'text', placeholder: '৫ অক্টোবর ২০২৭' },
      { key: 'title', label: 'শিরোনাম', type: 'text' },
      { key: 'items', label: 'সময়সূচি (প্রতি লাইনে একটি বিষয়)', type: 'textarea', isList: true,
        placeholder: 'যাচাই করা সময় — অনুষ্ঠানের নাম\nপ্রতি লাইনে একটি পূজা বা অনুষ্ঠান' },
      { key: 'order', label: 'ক্রম', type: 'number', default: 0 }
    ],
    card: s => ({ thumb: '🗓️', title: `${s.day || ''} — ${s.title || ''}`, sub: s.date })
  },
  committee: {
    label: 'কার্যকরী সদস্যবৃন্দ',
    collection: 'members',
    filter: { field: 'group', value: 'committee' },
    fields: [
      { key: 'name', label: 'নাম', type: 'text', required: true },
      { key: 'role', label: 'পদবি', type: 'text' },
      { key: 'photoUrl', label: 'ছবির URL (ঐচ্ছিক, নিচে ফাইল আপলোড করলে স্বয়ংক্রিয়ভাবে বসবে)', type: 'text' },
      { key: 'photoFile', label: 'সরাসরি ছবি upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'photoUrl' },
      { key: 'order', label: 'ক্রম', type: 'number', default: 0 }
    ],
    card: m => ({ thumb: m.photoUrl ? { img: m.photoUrl } : '👤', title: m.name, sub: m.role })
  },
  advisors: {
    label: 'উপদেষ্টা',
    collection: 'members',
    filter: { field: 'group', value: 'advisor' },
    fields: [
      { key: 'name', label: 'নাম', type: 'text', required: true },
      { key: 'role', label: 'পদবি', type: 'text' },
      { key: 'photoUrl', label: 'ছবির URL (ঐচ্ছিক, নিচে ফাইল আপলোড করলে স্বয়ংক্রিয়ভাবে বসবে)', type: 'text' },
      { key: 'photoFile', label: 'সরাসরি ছবি upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'photoUrl' },
      { key: 'order', label: 'ক্রম', type: 'number', default: 0 }
    ],
    card: m => ({ thumb: m.photoUrl ? { img: m.photoUrl } : '👤', title: m.name, sub: m.role })
  },
  generalMembers: {
    label: 'সাধারণ সদস্যবৃন্দ',
    collection: 'members',
    filter: { field: 'group', value: 'general' },
    fields: [
      { key: 'name', label: 'নাম', type: 'text', required: true },
      { key: 'role', label: 'পদবি', type: 'text' },
      { key: 'photoUrl', label: 'ছবির URL (ঐচ্ছিক, নিচে ফাইল আপলোড করলে স্বয়ংক্রিয়ভাবে বসবে)', type: 'text' },
      { key: 'photoFile', label: 'সরাসরি ছবি upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'photoUrl' },
      { key: 'order', label: 'ক্রম', type: 'number', default: 0 }
    ],
    card: m => ({ thumb: m.photoUrl ? { img: m.photoUrl } : '👤', title: m.name, sub: m.role })
  },
  gallery: {
    label: 'গ্যালারি',
    fields: [
      { key: 'caption', label: 'ক্যাপশন', type: 'text' },
      { key: 'year', label: 'সাল', type: 'number', placeholder: '2026', required: true },
      { key: 'mediaType', label: 'মাধ্যম', type: 'select', options: [['image', 'ছবি'], ['video', 'ভিডিও']], default: 'image' },
      { key: 'occasion', label: 'অনুষ্ঠান', type: 'select', required: true, options: [
        ['মহালয়া', 'মহালয়া'], ['মহাষষ্ঠী', 'মহাষষ্ঠী'], ['মহাসপ্তমী', 'মহাসপ্তমী'],
        ['মহাষ্টমী', 'মহাষ্টমী'], ['মহানবমী', 'মহানবমী'], ['বিজয়া দশমী', 'বিজয়া দশমী'],
        ['অন্যান্য', 'অন্যান্য']
      ] },
      { key: 'imageUrl', label: 'ছবির URL (upload না করলে)', type: 'text' },
      { key: 'imageFile', label: 'সরাসরি ছবি upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'imageUrl' },
      { key: 'videoUrl', label: 'ভিডিও URL (MP4 বা WebM)', type: 'text', placeholder: 'https://…/puja-video.mp4' },
      { key: 'order', label: 'ক্রম', type: 'number', default: 0 }
    ],
    card: g => ({ thumb: g.mediaType === 'video' ? '▶️' : (g.imageUrl ? { img: g.imageUrl } : '🖼️'), title: g.caption, sub: g.mediaType === 'video' ? (g.videoUrl || 'ভিডিও') : g.imageUrl })
  },
  affiliates: {
    label: 'অঙ্গসংগঠন',
    fields: [
      { key: 'icon',    label: 'আইকন (ইমোজি, লোগো URL না দিলে এটা দেখাবে)', type: 'text', placeholder: '🏛️' },
      { key: 'name',    label: 'সংগঠনের নাম', type: 'text', required: true },
      { key: 'desc',    label: 'সংক্ষিপ্ত বিবরণ', type: 'textarea' },
      { key: 'logoUrl', label: 'লোগো/ছবির URL (ঐচ্ছিক, নিচে ফাইল আপলোড করলে স্বয়ংক্রিয়ভাবে বসবে)', type: 'text' },
      { key: 'logoFile', label: 'সরাসরি লোগো upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'logoUrl' },
      { key: 'link',    label: 'ওয়েবসাইট/ফেসবুক লিংক (ঐচ্ছিক)', type: 'text' },
      { key: 'order',   label: 'ক্রম', type: 'number', default: 0 }
    ],
    card: a => ({ thumb: a.logoUrl ? { img: a.logoUrl } : (a.icon || '🏛️'), title: a.name, sub: a.desc })
  },
  ticker: {
    label: 'টিকার বার্তা',
    fields: [
      { key: 'message', label: 'টিকার বার্তা', type: 'textarea', required: true,
        placeholder: '🔔 নতুন টিকার বার্তা লিখুন' },
      { key: 'active', label: 'ওয়েবসাইটে দেখাবেন?', type: 'select', options: [['true', 'হ্যাঁ'], ['false', 'না']], default: 'true' },
      { key: 'order', label: 'ক্রম (ছোট সংখ্যা আগে দেখাবে)', type: 'number', default: 0 }
    ],
    card: t => ({ thumb: '📣', title: t.message, sub: `ক্রম: ${t.order ?? 0}` })
  },
  wishes: {
    label: 'শুভেচ্ছা বার্তা',
    fields: [
      { key: 'name', label: 'নাম', type: 'text', required: true },
      { key: 'loc',  label: 'এলাকা বা শহর', type: 'text' },
      { key: 'msg',  label: 'বার্তা', type: 'textarea', required: true },
      { key: 'approved', label: 'প্রকাশের অবস্থা', type: 'select', options: [['false', 'অনুমোদনের অপেক্ষায়'], ['true', 'অনুমোদিত ও প্রকাশিত']], default: 'false' },
    ],
    card: w => ({
      thumb: '💬',
      title: (w.name || '') + (w.loc ? ' — ' + w.loc : ''),
      sub: `${w.approved === true ? '✓ প্রকাশিত · ' : '◷ অনুমোদনের অপেক্ষায় · '}${w.msg || ''}`
    })
  },
  settings: {
    label: 'সাইট সেটিংস',
    collection: 'siteSettings',
    singleton: true,
    fields: [
      { key: 'siteTitle', label: 'সাইটের টাইটেল (ব্রাউজার ট্যাবে দেখায়)', type: 'text', default: 'জননী সংসদ' },
      { key: 'metaDescription', label: 'সাইটের বিবরণ (SEO/শেয়ার করলে দেখাবে)', type: 'textarea',
        default: 'জননী সংসদ-এর পূজা, সময়সূচি, অনুষ্ঠান, নোটিশ ও যোগাযোগের তথ্য।' },
      { key: 'heroTitleMain', label: 'Hero প্রধান শিরোনাম', type: 'text', default: 'মা আসছেন' },
      { key: 'heroTitleSub', label: 'Hero দ্বিতীয় লাইন', type: 'text', default: 'ঘরে ঘরে' },
      { key: 'committeeName', label: 'কমিটির নাম', type: 'text', default: 'জননী সংসদ' },
      { key: 'foundingTagline', label: 'প্রতিষ্ঠার লেবেল (নেভিগেশনে ছোট করে দেখাবে)', type: 'text', default: 'প্রতিষ্ঠা ১৯৭৪' },
      { key: 'heroImageUrl', label: 'Hero image URL', type: 'text', default: 'image/Puja Logo.png' },
      { key: 'heroImageFile', label: 'সরাসরি Hero ছবি upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'heroImageUrl' },
      { key: 'donationQrUrl', label: 'অনুদানের আসল QR ছবির URL (নিজের QR ছবি upload করে তার URL দিন)', type: 'text', default: '' },
      { key: 'donationQrFile', label: 'সরাসরি QR কোড ছবি upload (ঐচ্ছিক)', type: 'file', accept: 'image/*', targetKey: 'donationQrUrl' },
      { key: 'bkashNagad', label: 'বিকাশ / নগদ নম্বর (ফাঁকা থাকলে ওয়েবসাইটে এই লাইন দেখাবে না)', type: 'text', default: '', placeholder: '01XXXXXXXXX' },
      { key: 'bkashNagadNote', label: 'নম্বরের ধরন (ঐচ্ছিক, যেমন: Personal / Merchant / Agent)', type: 'text', default: '' },
      { key: 'bankName', label: 'ব্যাংক অ্যাকাউন্টের নাম', type: 'text', default: 'জননী সংসদ' },
      { key: 'bankAccount', label: 'ব্যাংক অ্যাকাউন্ট নম্বর (ফাঁকা থাকলে দেখাবে না)', type: 'text', default: '' },
      { key: 'cashNote', label: 'নগদ অনুদানের বিবরণ', type: 'textarea', default: 'কমিটি অফিসে সরাসরি জমা দিতে পারেন' },
      { key: 'receiptUrl', label: 'রসিদ download URL (ঐচ্ছিক)', type: 'text' },
      { key: 'locationTitle', label: 'লোকেশন শিরোনাম', type: 'text', default: 'পূজা মণ্ডপের ঠিকানা' },
      { key: 'locationAddress', label: 'ঠিকানা', type: 'text', default: 'গঙ্গানগর, লস্করপুর, শায়েস্তাগঞ্জ, হবিগঞ্জ' },
      { key: 'locationHours', label: 'খোলার সময়', type: 'text', default: 'প্রতিদিন সকাল ৬টা থেকে রাত ১১টা পর্যন্ত খোলা' },
      { key: 'locationDirection', label: 'দিকনির্দেশের বিবরণ', type: 'text', default: 'নিকটস্থ বাস স্ট্যান্ড থেকে ৫ মিনিটের হাঁটা পথ' },
      { key: 'mapEmbedUrl', label: 'Google Map embed URL', type: 'text' },
      { key: 'mapLink', label: 'Google Map direction URL', type: 'text' },
      { key: 'contactPhone', label: 'ফোন নম্বর (ফাঁকা থাকলে দেখাবে না)', type: 'text', default: '' },
      { key: 'facebookUrl', label: 'Facebook URL (contact ও footer আইকন দুটোতেই ব্যবহার হবে)', type: 'text' },
      { key: 'facebookLabel', label: 'Facebook display text (ঐচ্ছিক)', type: 'text', default: '' },
      { key: 'instagramUrl', label: 'Instagram URL (footer আইকন)', type: 'text' },
      { key: 'youtubeUrl', label: 'YouTube URL (footer আইকন)', type: 'text' },
      { key: 'contactEmail', label: 'ইমেইল (ফাঁকা থাকলে দেখাবে না)', type: 'text', default: '' }
    ],
    card: s => ({ thumb: '⚙️', title: s.committeeName || 'সাইট সেটিংস', sub: 'Hero, donation, location ও contact' })
  },
  events: {
    label: 'অনুষ্ঠান',
    fields: [
      { key: 'icon',  label: 'আইকন (ইমোজি)', type: 'text', placeholder: '🎉' },
      { key: 'title', label: 'শিরোনাম', type: 'text', required: true },
      { key: 'desc',  label: 'বিবরণ', type: 'textarea' },
      { key: 'order', label: 'ক্রম (ছোট সংখ্যা আগে দেখাবে)', type: 'number', default: 0 }
    ],
    card: e => ({ thumb: e.icon || '🎉', title: e.title, sub: e.desc })
  },
  about: {
    label: 'আমাদের সম্পর্কে',
    collection: 'about',
    singleton: true,
    fields: [
      { key: 'heading', label: 'উপ-শিরোনাম', type: 'text', default: 'প্রতিষ্ঠা ১৯৭৪ সাল থেকে ভক্তি ও ঐক্যের প্রতীক' },
      { key: 'paragraphs', label: 'বিবরণ (প্রতি লাইনে একটি অনুচ্ছেদ)', type: 'textarea', isList: true,
        placeholder: '১৯৭৪ সালে কয়েকজনের উদ্যোগে পথচলা শুরু হয়...' },
      { key: 'stat1Num', label: 'পরিসংখ্যান ১ — সংখ্যা', type: 'text', default: '৫০+' },
      { key: 'stat1Label', label: 'পরিসংখ্যান ১ — লেবেল', type: 'text', default: 'বছরের ঐতিহ্য' },
      { key: 'stat2Num', label: 'পরিসংখ্যান ২ — সংখ্যা', type: 'text', default: '১৫০+' },
      { key: 'stat2Label', label: 'পরিসংখ্যান ২ — লেবেল', type: 'text', default: 'পরিবারের অংশগ্রহণ' },
      { key: 'stat3Num', label: 'পরিসংখ্যান ৩ — সংখ্যা', type: 'text', default: '৩৬+' },
      { key: 'stat3Label', label: 'পরিসংখ্যান ৩ — লেবেল', type: 'text', default: 'সক্রিয় সদস্য' }
    ],
    card: a => ({ thumb: '📖', title: a.heading || 'আমাদের সম্পর্কে', sub: 'গল্প ও পরিসংখ্যান' })
  },
  pageHeadings: {
    label: 'পেজের শিরোনাম',
    collection: 'pageHeadings',
    singleton: true,
    fields: [
      { key: 'eyebrow_about', label: 'আমাদের সম্পর্কে — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_about', label: 'আমাদের সম্পর্কে — শিরোনাম', type: 'text' },
      { key: 'sub_about', label: 'আমাদের সম্পর্কে — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_schedule', label: 'সময়সূচি — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_schedule', label: 'সময়সূচি — শিরোনাম', type: 'text' },
      { key: 'sub_schedule', label: 'সময়সূচি — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_events', label: 'অনুষ্ঠান — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_events', label: 'অনুষ্ঠান — শিরোনাম', type: 'text' },
      { key: 'sub_events', label: 'অনুষ্ঠান — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_gallery', label: 'গ্যালারি — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_gallery', label: 'গ্যালারি — শিরোনাম', type: 'text' },
      { key: 'sub_gallery', label: 'গ্যালারি — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_committee', label: 'কার্যকরী সদস্যবৃন্দ — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_committee', label: 'কার্যকরী সদস্যবৃন্দ — শিরোনাম', type: 'text' },
      { key: 'sub_committee', label: 'কার্যকরী সদস্যবৃন্দ — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_advisors', label: 'উপদেষ্টা — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_advisors', label: 'উপদেষ্টা — শিরোনাম', type: 'text' },
      { key: 'sub_advisors', label: 'উপদেষ্টা — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_generalMembers', label: 'সাধারণ সদস্যবৃন্দ — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_generalMembers', label: 'সাধারণ সদস্যবৃন্দ — শিরোনাম', type: 'text' },
      { key: 'sub_generalMembers', label: 'সাধারণ সদস্যবৃন্দ — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_affiliates', label: 'অঙ্গসংগঠন — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_affiliates', label: 'অঙ্গসংগঠন — শিরোনাম', type: 'text' },
      { key: 'sub_affiliates', label: 'অঙ্গসংগঠন — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_donation', label: 'অনুদান — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_donation', label: 'অনুদান — শিরোনাম', type: 'text' },
      { key: 'sub_donation', label: 'অনুদান — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_notice', label: 'নোটিশ — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_notice', label: 'নোটিশ — শিরোনাম', type: 'text' },
      { key: 'sub_notice', label: 'নোটিশ — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_location', label: 'লোকেশন — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_location', label: 'লোকেশন — শিরোনাম', type: 'text' },
      { key: 'sub_location', label: 'লোকেশন — সাবটাইটেল', type: 'textarea' },
      { key: 'eyebrow_contact', label: 'যোগাযোগ — উপরের ছোট লেবেল (eyebrow)', type: 'text' },
      { key: 'title_contact', label: 'যোগাযোগ — শিরোনাম', type: 'text' },
      { key: 'sub_contact', label: 'যোগাযোগ — সাবটাইটেল', type: 'textarea' },
    ],
    card: () => ({ thumb: '🏷️', title: 'পেজের সব শিরোনাম/সাবটাইটেল', sub: 'প্রতিটি সেকশনের eyebrow, title, subtitle' })
  }
};

const DEFAULT_SETTINGS = {
  siteTitle: 'জননী সংসদ',
  metaDescription: 'জননী সংসদ-এর পূজা, সময়সূচি, অনুষ্ঠান, নোটিশ ও যোগাযোগের তথ্য।',
  heroTitleMain: 'মা আসছেন',
  heroTitleSub: 'ঘরে ঘরে',
  committeeName: 'জননী সংসদ',
  foundingTagline: 'প্রতিষ্ঠা ১৯৭৪',
  heroImageUrl: 'image/Puja Logo.png',
  donationQrUrl: '',
  bkashNagad: '',
  bkashNagadNote: '',
  bankName: 'জননী সংসদ',
  bankAccount: '',
  cashNote: 'কমিটি অফিসে সরাসরি জমা দিতে পারেন',
  locationTitle: 'পূজা মণ্ডপের ঠিকানা',
  locationAddress: 'গঙ্গানগর, লস্করপুর, শায়েস্তাগঞ্জ, হবিগঞ্জ',
  locationHours: 'প্রতিদিন সকাল ৬টা থেকে রাত ১১টা পর্যন্ত খোলা',
  locationDirection: 'নিকটস্থ বাস স্ট্যান্ড থেকে ৫ মিনিটের হাঁটা পথ',
  contactPhone: '',
  facebookLabel: '',
  contactEmail: ''
};

const DEFAULT_ABOUT = {
  heading: 'প্রতিষ্ঠা ১৯৭৪ সাল থেকে ভক্তি ও ঐক্যের প্রতীক',
  paragraphs: [
    '১৯৭৪ সালে কয়েকজনের উদ্যোগে ‘সমাজ কল্যাণ যুব সংঘ’-এর পথচলা শুরু হয়। উদ্দেশ্য ছিল একটাই—এলাকার সবাইকে সঙ্গে নিয়ে ধর্মীয় ও সাংস্কৃতিক চেতনায় উৎসব উদ্‌যাপন করা।',
    'সেই ভাবনা থেকেই ১৯৭৪ সাল থেকে আজ পর্যন্ত নিয়মিতভাবে সরস্বতী পূজার আয়োজন হয়ে আসছে।',
    'দীর্ঘ পাঁচ দশকের এই পথচলায় পূজা আজ শুধু একটি ধর্মীয় আয়োজন নয়; এটি আমাদের ঐতিহ্য, সংস্কৃতি, সম্প্রীতি ও মিলনের প্রতীক।',
    'প্রজন্মের পর প্রজন্ম ধরে সকলের অংশগ্রহণে এই আয়োজন আমাদের শিকড়ের সঙ্গে সম্পর্ক আরও গভীর করে চলেছে।'
  ],
  stat1Num: '৫০+', stat1Label: 'বছরের ঐতিহ্য',
  stat2Num: '১৫০+', stat2Label: 'পরিবারের অংশগ্রহণ',
  stat3Num: '৩৬+', stat3Label: 'সক্রিয় সদস্য'
};

const DEFAULT_PAGE_HEADINGS = {
  eyebrow_about: 'আমাদের কথা', title_about: 'আমাদের জননী সংসদ',
  sub_about: 'পাঁচ দশক ধরে ভক্তি, ঐতিহ্য আর প্রতিবেশীর সম্মিলনের এক উৎসব-যাত্রা।',
  eyebrow_schedule: 'পঞ্জিকা অনুযায়ী', title_schedule: 'পূজার সময়সূচি',
  sub_schedule: 'ষষ্ঠী থেকে দশমী — প্রতিদিনের পূজা, আরতি ও অনুষ্ঠানের বিস্তারিত সময়সূচি।',
  eyebrow_events: 'উৎসবের আয়োজন', title_events: 'অনুষ্ঠান',
  sub_events: 'পূজার পাঁচ দিনে যা যা থাকছে আপনার জন্য।',
  eyebrow_gallery: 'স্মৃতির পাতা', title_gallery: 'গ্যালারি',
  sub_gallery: 'গত বছরগুলোর পূজার কিছু বিশেষ মুহূর্ত।',
  eyebrow_committee: 'যাঁরা এই পূজার পেছনে', title_committee: 'কার্যকরী সদস্যবৃন্দ',
  sub_committee: 'যাঁদের নিরলস পরিশ্রমে প্রতি বছর এই উৎসব সার্থক হয়ে ওঠে।',
  eyebrow_advisors: 'অভিজ্ঞদের পরামর্শ ও দিকনির্দেশনা', title_advisors: 'উপদেষ্টা',
  sub_advisors: 'যাঁদের অভিজ্ঞতা, পরামর্শ ও দিকনির্দেশনায় জননী সংসদ দুর্গোৎসবের সকল কার্যক্রম আরও সুন্দরভাবে পরিচালিত হয়।',
  eyebrow_generalMembers: 'আমাদের পরিবারের সদস্য', title_generalMembers: 'সাধারণ সদস্যবৃন্দ',
  sub_generalMembers: 'জননী সংসদের সকল সাধারণ সদস্য, যাঁদের অংশগ্রহণে আমাদের এই আয়োজন আরও সুন্দর ও প্রাণবন্ত হয়ে ওঠে।',
  eyebrow_affiliates: 'আমাদের সহযোগী সংগঠন', title_affiliates: 'অঙ্গসংগঠন',
  sub_affiliates: 'জননী সংসদের সঙ্গে যুক্ত ও সহযোগী বিভিন্ন সংগঠন।',
  eyebrow_donation: 'সহযোগিতার আহ্বান', title_donation: 'পূজার কাজে সহযোগিতা করুন',
  sub_donation: 'আপনার সামান্য অনুদানই এই উৎসবকে করে তোলে আরও প্রাণবন্ত ও সুন্দর।',
  eyebrow_notice: 'গুরুত্বপূর্ণ তথ্য', title_notice: 'নোটিশ',
  sub_notice: 'সর্বশেষ ঘোষণা ও আপডেট।',
  eyebrow_location: 'আমাদের খুঁজে নিন', title_location: 'লোকেশন',
  sub_location: 'মণ্ডপের ঠিকানা ও দিকনির্দেশ।',
  eyebrow_contact: 'যোগাযোগ করুন', title_contact: 'যোগাযোগ',
  sub_contact: 'যেকোনো প্রশ্ন বা সহযোগিতার জন্য আমাদের সঙ্গে যোগাযোগ করুন।',
};

let currentEdit = null; // { type, id } or null for "new"
let draggedGalleryId = null;
const dashboardCounts = {};
const heldListSnapshots = new Map();
const pendingListRevealEffects = new Map();

// ---------------- AUTH ----------------
let dashboardLoginAuthorized = false;
const ADMIN_EMAIL = 'rahulbasak498@gmail.com';
const REMEMBER_ADMIN_KEY = 'janani-admin-remember';
const rememberMeCheckbox = document.getElementById('rememberMe');
let loginAttemptInProgress = false;
let activeDashboardUid = null;

function readRememberAdminPreference() {
  try {
    return localStorage.getItem(REMEMBER_ADMIN_KEY) === 'true';
  } catch (error) {
    console.warn('Could not read admin remember-me preference:', error);
    return false;
  }
}

function saveRememberAdminPreference(remember) {
  try {
    if (remember) localStorage.setItem(REMEMBER_ADMIN_KEY, 'true');
    else localStorage.removeItem(REMEMBER_ADMIN_KEY);
  } catch (error) {
    if (!remember) {
      console.warn('Could not clear admin remember-me preference:', error);
      return;
    }
    console.error('Could not save admin remember-me preference:', error);
    const storageError = new Error('এই ব্রাউজারে Remember Me সংরক্ষণ করা যাচ্ছে না। ব্রাউজার স্টোরেজ চালু করে আবার চেষ্টা করুন।');
    storageError.code = 'auth/remember-unavailable';
    throw storageError;
  }
}

function clearRememberAdminPreference() {
  try {
    localStorage.removeItem(REMEMBER_ADMIN_KEY);
  } catch (error) {
    console.error('Could not clear admin remember-me preference:', error);
  }
}

function isAuthorizedAdmin(user) {
  return Boolean(user && (user.email || '').trim().toLowerCase() === ADMIN_EMAIL.toLowerCase());
}

const rememberedAdminAtStartup = readRememberAdminPreference();
rememberMeCheckbox.checked = rememberedAdminAtStartup;
const authPersistenceReady = auth.setPersistence(
  rememberedAdminAtStartup
    ? firebase.auth.Auth.Persistence.LOCAL
    : firebase.auth.Auth.Persistence.NONE
);

function showAdminDashboard(user) {
  if (!user || activeDashboardUid === user.uid) return;
  activeDashboardUid = user.uid;
  document.getElementById('loginWrap').style.display = 'none';
  document.getElementById('app').style.display = 'flex';
  loadAdminProfile(user);
  Object.keys(SCHEMAS).forEach(attachListListener);
  seedDefaultSettings();
  seedDefaultAbout();
  seedDefaultPageHeadings();
}

function setLoginAttemptState(isBusy, activeButton) {
  loginAttemptInProgress = isBusy;
  if (isBusy) document.getElementById('loginForm').dataset.submitting = 'true';
  else delete document.getElementById('loginForm').dataset.submitting;

  [document.getElementById('loginSubmit'), document.getElementById('googleLoginBtn'), document.getElementById('microsoftLoginBtn')]
    .forEach(button => {
      button.disabled = isBusy;
      if (button === activeButton) button.setAttribute('aria-busy', 'true');
      else button.removeAttribute('aria-busy');
    });
}

function getLoginErrorMessage(error) {
  const messages = {
    'auth/admin-only': 'শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করা যাবে।',
    'auth/remember-unavailable': error.message,
    'auth/invalid-email': 'ইমেইল ঠিকানার ফরম্যাটটি সঠিক নয়।',
    'auth/invalid-credential': 'ইমেইল বা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।',
    'auth/wrong-password': 'পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।',
    'auth/user-not-found': 'এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।',
    'auth/user-disabled': 'এই অ্যাকাউন্টটি বন্ধ আছে। Admin-এর সঙ্গে যোগাযোগ করুন।',
    'auth/too-many-requests': 'অনেকবার ভুল চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
    'auth/network-request-failed': 'ইন্টারনেট সংযোগে সমস্যা হয়েছে। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।',
    'auth/operation-not-allowed': 'Firebase Authentication-এ এই sign-in পদ্ধতিটি চালু নেই।',
    'auth/weak-password': 'পাসওয়ার্ডটি খুব দুর্বল।',
    'auth/popup-blocked': 'লগইন popup খুলতে পারেনি। ব্রাউজারে popup অনুমতি দিয়ে আবার চেষ্টা করুন।',
    'auth/popup-closed-by-user': 'লগইন উইন্ডো বন্ধ করা হয়েছে। আবার চেষ্টা করুন।',
    'auth/cancelled-popup-request': 'লগইন বাতিল করা হয়েছে।',
    'auth/unauthorized-domain': 'এই ওয়েবসাইটের ডোমেইন Firebase Authentication-এ অনুমোদিত নয়।',
    'auth/account-exists-with-different-credential': 'এই ইমেইলের জন্য আগে ব্যবহৃত sign-in পদ্ধতিটি ব্যবহার করুন।'
  };
  return messages[error.code] || error.message || 'লগইন করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।';
}

function showLoginError(error) {
  const errBox = document.getElementById('loginError');
  errBox.textContent = getLoginErrorMessage(error);
  errBox.style.display = 'block';
}

function updateAdminDisplayName(name) {
  const displayName = name || 'অ্যাডমিন';
  document.getElementById('dashboardAdminName').textContent = displayName;
  document.getElementById('profileMenuName').textContent = displayName;
  document.getElementById('profilePopoverName').textContent = displayName;
}

async function loadAdminProfile(user) {
  const nameInput = document.getElementById('adminProfileName');
  const mobileInput = document.getElementById('adminProfileMobile');
  const email = user.email || '';
  document.getElementById('adminProfileEmail').value = email;
  document.getElementById('profilePopoverEmail').textContent = email;
  document.getElementById('adminProfileStatus').textContent = '';
  updateAdminDisplayName(user.displayName || 'অ্যাডমিন');
  nameInput.value = user.displayName || '';
  mobileInput.value = '';

  try {
    const snapshot = await db.collection('adminProfiles').doc(user.uid).get();
    if (!snapshot.exists) return;
    const profile = snapshot.data() || {};
    nameInput.value = profile.name || user.displayName || '';
    mobileInput.value = profile.mobile || '';
    updateAdminDisplayName(nameInput.value);
  } catch (error) {
    console.warn('Could not load admin profile:', error);
    document.getElementById('adminProfileStatus').textContent = 'প্রোফাইল তথ্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।';
  }
}

document.getElementById('adminProfileForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const user = auth.currentUser;
  const name = document.getElementById('adminProfileName').value.trim();
  const mobile = document.getElementById('adminProfileMobile').value.trim();
  const status = document.getElementById('adminProfileStatus');
  const saveButton = document.getElementById('saveAdminProfile');
  if (!user) {
    status.textContent = 'সেভ করার আগে আবার লগইন করুন।';
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = 'সংরক্ষণ হচ্ছে…';
  status.textContent = '';
  try {
    await db.collection('adminProfiles').doc(user.uid).set({
      name,
      mobile,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    updateAdminDisplayName(name);
    status.textContent = 'প্রোফাইল সফলভাবে আপডেট হয়েছে।';
  } catch (error) {
    console.error('Could not save admin profile:', error);
    status.textContent = 'প্রোফাইল সেভ হয়নি। আবার চেষ্টা করুন।';
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = 'পরিবর্তন সংরক্ষণ করুন';
  }
});

function showForgotPasswordView(show) {
  const loginElements = [
    document.getElementById('loginKicker'),
    document.getElementById('loginTitle'),
    document.getElementById('loginSubtitle'),
    document.getElementById('loginError'),
    document.getElementById('loginMethods')
  ];
  loginElements.forEach(element => { element.hidden = show; });
  document.getElementById('forgotPasswordView').hidden = !show;
  document.getElementById('loginResetStatus').textContent = '';
  if (show) document.getElementById('resetEmail').focus();
  else document.getElementById('loginEmail').focus();
}

document.getElementById('forgotPasswordBtn').addEventListener('click', () => showForgotPasswordView(true));
document.getElementById('backToLoginBtn').addEventListener('click', () => showForgotPasswordView(false));
document.getElementById('loginThemeToggle').addEventListener('click', event => {
  const button = event.currentTarget;
  const lightTheme = document.getElementById('loginWrap').classList.toggle('is-light');
  button.setAttribute('aria-pressed', String(lightTheme));
  button.setAttribute('aria-label', lightTheme ? 'ডার্ক থিম চালু করুন' : 'হালকা থিম চালু করুন');
  button.querySelector('span').textContent = lightTheme ? 'ডার্ক মোড' : 'লাইট মোড';
  button.querySelector('svg path').setAttribute('d', lightTheme
    ? 'M12 3v2m0 14v2m9-9h-2M5 12H3m15.36-6.36-1.42 1.42M7.06 16.94l-1.42 1.42m12.72 0-1.42-1.42M7.06 7.06 5.64 5.64M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z'
    : 'M20.4 15.2A8.4 8.4 0 0 1 8.8 3.6 8.5 8.5 0 1 0 20.4 15.2Z');
});

document.getElementById('resetPasswordForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const email = document.getElementById('resetEmail').value.trim().toLowerCase();
  const status = document.getElementById('loginResetStatus');
  const button = document.getElementById('sendResetEmailBtn');
  status.textContent = '';
  if (email !== ADMIN_EMAIL.toLowerCase()) {
    status.textContent = 'এই ইমেইলটি আমাদের Admin সিস্টেমে নেই।';
    status.classList.add('login-reset-status-error');
    return;
  }
  status.classList.remove('login-reset-status-error');
  button.disabled = true;
  button.textContent = 'পাঠানো হচ্ছে…';
  try {
    await authPersistenceReady;
    auth.languageCode = 'en';
    // This site has one explicitly authorized admin account. Never send
    // recovery links for other Firebase users.
    await auth.sendPasswordResetEmail(email);
    status.textContent = 'Reset link এই ইমেইলে পাঠানো হয়েছে। Inbox বা Spam ফোল্ডার দেখুন।';
    status.classList.remove('login-reset-status-error');
  } catch (error) {
    console.error('Could not send admin password reset email:', error);
    status.classList.add('login-reset-status-error');
    const messages = {
      'auth/user-not-found': 'এই ইমেইলে আমাদের Firebase Admin account নেই।',
      'auth/too-many-requests': 'অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।',
      'auth/network-request-failed': 'ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।'
    };
    status.textContent = messages[error.code] || 'Reset email পাঠানো যায়নি। Firebase Authentication-এর email সেটিংস পরীক্ষা করে আবার চেষ্টা করুন।';
  } finally {
    button.disabled = false;
    button.textContent = 'Reset link পাঠান';
  }
});

document.getElementById('adminPasswordForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const user = auth.currentUser;
  const current = document.getElementById('currentAdminPassword').value;
  const next = document.getElementById('newAdminPassword').value;
  const confirm = document.getElementById('confirmAdminPassword').value;
  const status = document.getElementById('adminPasswordStatus');
  const button = document.getElementById('saveAdminPassword');
  status.textContent = '';
  if (!user || (user.email || '').toLowerCase() !== ADMIN_EMAIL) {
    status.textContent = 'পাসওয়ার্ড বদলানোর আগে admin হিসেবে আবার লগইন করুন।';
    return;
  }
  if (next !== confirm) {
    status.textContent = 'নতুন পাসওয়ার্ড দুটি মিলছে না।';
    return;
  }
  if (current === next) {
    status.textContent = 'নতুন পাসওয়ার্ডটি বর্তমান পাসওয়ার্ড থেকে আলাদা দিন।';
    return;
  }
  button.disabled = true;
  button.textContent = 'আপডেট হচ্ছে…';
  try {
    const credential = firebase.auth.EmailAuthProvider.credential(user.email, current);
    await user.reauthenticateWithCredential(credential);
    await user.updatePassword(next);
    form.reset();
    status.textContent = 'পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে।';
  } catch (error) {
    console.error('Could not change admin password:', error);
    const messages = {
      'auth/wrong-password': 'বর্তমান পাসওয়ার্ডটি সঠিক নয়।',
      'auth/invalid-credential': 'বর্তমান পাসওয়ার্ডটি সঠিক নয়।',
      'auth/weak-password': 'নতুন পাসওয়ার্ডটি আরও শক্তিশালী দিন (কমপক্ষে ৬ অক্ষর)।',
      'auth/requires-recent-login': 'নিরাপত্তার জন্য আবার লগইন করে চেষ্টা করুন।'
    };
    status.textContent = messages[error.code] || 'পাসওয়ার্ড পরিবর্তন করা যায়নি। আবার চেষ্টা করুন।';
  } finally {
    button.disabled = false;
    button.textContent = 'পাসওয়ার্ড পরিবর্তন করুন';
  }
});

authPersistenceReady
  .then(() => auth.onAuthStateChanged(user => {
    if (user && isAuthorizedAdmin(user) &&
      (dashboardLoginAuthorized || (rememberedAdminAtStartup && !loginAttemptInProgress))) {
      dashboardLoginAuthorized = true;
      showAdminDashboard(user);
    } else {
      dashboardLoginAuthorized = false;
      activeDashboardUid = null;
      document.getElementById('loginWrap').style.display = 'flex';
      document.getElementById('app').style.display = 'none';
      updateAdminDisplayName('অ্যাডমিন');
      if (user && !loginAttemptInProgress) {
        clearRememberAdminPreference();
        auth.signOut().catch(error => console.error('Could not reject unauthorized admin session:', error));
        showLoginError({ code: 'auth/admin-only' });
      }
    }
  }))
  .catch(error => {
    console.error('Could not initialize admin authentication:', error);
    document.getElementById('loginWrap').style.display = 'flex';
    document.getElementById('app').style.display = 'none';
    showLoginError({ message: 'Secure login could not start. Please try again.' });
  });

document.getElementById('loginForm').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (form.dataset.submitting === 'true') return;
  if (!form.reportValidity()) return;
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPassword').value;
  const errBox = document.getElementById('loginError');
  const submitBtn = document.getElementById('loginSubmit');
  const submitLabel = submitBtn.querySelector('.login-submit-label');
  errBox.style.display = 'none';
  if (!email || !pass.trim()) {
    errBox.textContent = 'ইমেইল ও পাসওয়ার্ড—দুটিই লিখুন।';
    errBox.style.display = 'block';
    return;
  }
  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    errBox.textContent = 'ইমেইল সঠিক নয়। আবার চেষ্টা করুন।';
    errBox.style.display = 'block';
    return;
  }

  if (loginAttemptInProgress) return;
  setLoginAttemptState(true, submitBtn);
  submitBtn.setAttribute('aria-busy', 'true');
  submitLabel.textContent = 'যাচাই করা হচ্ছে…';

  (async () => {
    try {
      const remember = rememberMeCheckbox.checked;
      saveRememberAdminPreference(remember);
      await authPersistenceReady;
      await auth.setPersistence(remember
        ? firebase.auth.Auth.Persistence.LOCAL
        : firebase.auth.Auth.Persistence.NONE);
      const credential = await auth.signInWithEmailAndPassword(email, pass);
      if (!isAuthorizedAdmin(credential.user)) {
        dashboardLoginAuthorized = false;
        await auth.signOut();
        const error = new Error('Only the configured admin account can access this dashboard.');
        error.code = 'auth/admin-only';
        throw error;
      }
      dashboardLoginAuthorized = true;
      showAdminDashboard(credential.user);
    } catch (err) {
      dashboardLoginAuthorized = false;
      console.error('FIREBASE LOGIN ERROR:', err);
      showLoginError(err);
    } finally {
      setLoginAttemptState(false);
      submitBtn.removeAttribute('aria-busy');
      submitLabel.textContent = 'লগইন করুন';
    }
  })();
});

async function signInWithSocialProvider(providerName) {
  if (loginAttemptInProgress) return;
  const button = document.getElementById(providerName + 'LoginBtn');
  document.getElementById('loginError').style.display = 'none';
  setLoginAttemptState(true, button);

  try {
    const remember = rememberMeCheckbox.checked;
    saveRememberAdminPreference(remember);
    await authPersistenceReady;
    await auth.setPersistence(remember
      ? firebase.auth.Auth.Persistence.LOCAL
      : firebase.auth.Auth.Persistence.NONE);

    const provider = providerName === 'google'
      ? new firebase.auth.GoogleAuthProvider()
      : new firebase.auth.OAuthProvider('microsoft.com');
    if (providerName === 'microsoft') provider.setCustomParameters({ prompt: 'select_account' });

    const credential = await auth.signInWithPopup(provider);
    if (!isAuthorizedAdmin(credential.user)) {
      dashboardLoginAuthorized = false;
      await auth.signOut();
      clearRememberAdminPreference();
      const error = new Error('Only the configured admin account can access this dashboard.');
      error.code = 'auth/admin-only';
      throw error;
    }

    dashboardLoginAuthorized = true;
    showAdminDashboard(credential.user);
  } catch (error) {
    dashboardLoginAuthorized = false;
    if (error.code === 'auth/admin-only') console.warn('Rejected social sign-in for a non-admin account.');
    else console.error('Could not complete admin social sign-in:', error);
    showLoginError(error);
  } finally {
    setLoginAttemptState(false);
  }
}

document.getElementById('googleLoginBtn').addEventListener('click', () => signInWithSocialProvider('google'));
document.getElementById('microsoftLoginBtn').addEventListener('click', () => signInWithSocialProvider('microsoft'));

document.getElementById('passwordToggle').addEventListener('click', event => {
  const password = document.getElementById('loginPassword');
  const showPassword = password.type === 'password';
  password.type = showPassword ? 'text' : 'password';
  event.currentTarget.textContent = showPassword ? 'লুকান' : 'দেখুন';
  event.currentTarget.setAttribute('aria-label', showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখান');
});
document.getElementById('logoutBtn').addEventListener('click', () => {
  dashboardLoginAuthorized = false;
  closeProfileMenu();
  clearRememberAdminPreference();
  auth.signOut().catch(error => console.error('Could not sign out of admin dashboard:', error));
});
document.getElementById('add2027PanchangSchedule').addEventListener('click', async event => {
  const button = event.currentTarget;
  const status = document.getElementById('scheduleImportStatus');
  const user = auth.currentUser;
  if (!dashboardLoginAuthorized || !user || (user.email || '').toLowerCase() !== ADMIN_EMAIL) {
    status.textContent = 'পঞ্জিকা সূচি যোগ করতে অ্যাডমিন হিসেবে লগইন করুন।';
    return;
  }

  button.disabled = true;
  status.textContent = '২০২৭ পঞ্জিকা সূচি যোগ হচ্ছে…';
  try {
    const snapshot = await collRef('schedule').get();
    const has2027Schedule = snapshot.docs.some(doc =>
      /2027|২০২৭/.test(String(doc.data().date || '')) || doc.id.startsWith('panjika-2027-')
    );
    if (has2027Schedule) {
      status.textContent = '২০২৭ সালের সময়সূচি আগে থেকেই আছে; কোনো তথ্য বদলানো হয়নি।';
      return;
    }

    const nextOrder = snapshot.docs.reduce(
      (max, doc) => Math.max(max, Number(doc.data().order) || 0),
      0
    ) + 1;
    const batch = db.batch();
    PANCHANG_2027_SCHEDULE.forEach((entry, index) => {
      batch.set(db.collection('schedule').doc(entry.id), {
        ...entry.data,
        order: nextOrder + index
      });
    });
    await batch.commit();
    status.textContent = '২০২৭ পঞ্জিকার ৬টি দিন Admin-এ সংরক্ষিত হয়েছে এবং ওয়েবসাইটে দেখানো হচ্ছে।';
  } catch (error) {
    console.error('Could not import 2027 Panchang schedule:', error);
    status.textContent = 'পঞ্জিকা সূচি যোগ করা যায়নি। সংযোগ ও Firestore Rules পরীক্ষা করে আবার চেষ্টা করুন।';
  } finally {
    button.disabled = false;
  }
});
// NOTE: ticker and gallery used to auto-reseed their sample content
// whenever the collection was empty. That meant deleting everything
// from the admin panel didn't actually stay deleted — the defaults
// would silently reappear on the next login. Both single-document
// collections below (settings/about) are config, not a list the
// admin deletes items from, so seeding them once is safe.

async function seedDefaultSettings() {
  try {
    const snap = await db.collection('siteSettings').limit(1).get();
    if (!snap.empty) return;
    await db.collection('siteSettings').add(DEFAULT_SETTINGS);
  } catch (err) {
    console.warn('Default site settings seed skipped:', err);
  }
}

async function seedDefaultAbout() {
  try {
    const snap = await db.collection('about').limit(1).get();
    if (!snap.empty) return;
    await db.collection('about').add(DEFAULT_ABOUT);
  } catch (err) {
    console.warn('Default about seed skipped:', err);
  }
}

async function seedDefaultPageHeadings() {
  try {
    const snap = await db.collection('pageHeadings').limit(1).get();
    if (!snap.empty) return;
    await db.collection('pageHeadings').add(DEFAULT_PAGE_HEADINGS);
  } catch (err) {
    console.warn('Default page headings seed skipped:', err);
  }
}



// ---------------- TABS ----------------
function activateAdminTab(tabName) {
  const button = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  const panel = document.getElementById('panel-' + tabName);
  if (!panel) return;
  document.querySelectorAll('.tab-btn').forEach(item => item.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(item => item.classList.remove('active'));
  button?.classList.add('active');
  panel.classList.add('active');
  const main = document.querySelector('.main');
  main.dataset.activeTab = tabName;
  if (window.matchMedia('(max-width: 600px)').matches) main.scrollTop = 0;
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => activateAdminTab(btn.dataset.tab));
});

const profileMenuToggle = document.getElementById('profileMenuToggle');
const profilePopover = document.getElementById('profilePopover');
// Mount the floating card at the document root so sidebar overflow/transforms
// cannot clip it on small screens.
document.body.appendChild(profilePopover);
function positionProfilePopover() {
  if (profilePopover.hidden) return;
  const trigger = profileMenuToggle.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportLeft = viewport?.offsetLeft || 0;
  const viewportTop = viewport?.offsetTop || 0;
  const viewportWidth = viewport?.width || window.innerWidth;
  const viewportHeight = viewport?.height || window.innerHeight;
  const margin = 12;
  const gap = 8;
  profilePopover.style.maxHeight = `${Math.max(120, viewportHeight - margin * 2)}px`;
  const popoverWidth = profilePopover.offsetWidth;
  const popoverHeight = profilePopover.offsetHeight;
  const left = Math.max(viewportLeft + margin, Math.min(trigger.right - popoverWidth, viewportLeft + viewportWidth - popoverWidth - margin));
  let top = trigger.bottom + gap;
  if (top + popoverHeight > viewportTop + viewportHeight - margin) top = trigger.top - popoverHeight - gap;
  top = Math.max(viewportTop + margin, Math.min(top, viewportTop + viewportHeight - popoverHeight - margin));
  profilePopover.style.left = `${left}px`;
  profilePopover.style.top = `${top}px`;
}
function closeProfileMenu() {
  profilePopover.hidden = true;
  profileMenuToggle.setAttribute('aria-expanded', 'false');
}
profileMenuToggle.addEventListener('click', () => {
  profilePopover.hidden = !profilePopover.hidden;
  profileMenuToggle.setAttribute('aria-expanded', String(!profilePopover.hidden));
  if (!profilePopover.hidden) requestAnimationFrame(positionProfilePopover);
});
window.addEventListener('resize', positionProfilePopover);
window.addEventListener('scroll', positionProfilePopover, true);
window.visualViewport?.addEventListener('resize', positionProfilePopover);
window.visualViewport?.addEventListener('scroll', positionProfilePopover);
document.getElementById('openAdminProfile').addEventListener('click', () => {
  activateAdminTab('adminProfile');
  closeProfileMenu();
});
document.addEventListener('pointerdown', event => {
  if (!profileMenuToggle.contains(event.target) && !profilePopover.contains(event.target)) closeProfileMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !profilePopover.hidden) {
    closeProfileMenu();
    profileMenuToggle.focus();
  }
});

document.querySelectorAll('[data-stat-tab]').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelector(`.tab-btn[data-tab="${card.dataset.statTab}"]`)?.click();
  });
});

// ---------------- LIST (live) ----------------

// Some tabs (e.g. committee/advisors/generalMembers) share one Firestore
// collection ('members') but each only shows/edits docs matching a filter
// (e.g. group == 'committee'). This resolves the right collection ref.
function collRef(type) {
  const schema = SCHEMAS[type];
  return db.collection((schema && schema.collection) || type);
}

function holdCollectionLists(type) {
  const collectionName = (SCHEMAS[type] && SCHEMAS[type].collection) || type;
  const heldTypes = Object.keys(SCHEMAS).filter(listType =>
    ((SCHEMAS[listType] && SCHEMAS[listType].collection) || listType) === collectionName
  );
  heldTypes.forEach(listType => heldListSnapshots.set(listType, heldListSnapshots.get(listType) || null));
  return heldTypes;
}

function releaseCollectionLists(heldTypes) {
  heldTypes.forEach(type => {
    if (!heldListSnapshots.has(type)) return;
    const docs = heldListSnapshots.get(type);
    heldListSnapshots.delete(type);
    if (docs) renderList(type, docs, pendingListRevealEffects.get(type));
    pendingListRevealEffects.delete(type);
  });
}

function attachListListener(type) {
  const schema = SCHEMAS[type];
  const wrap = document.getElementById('list-' + type);
  if (wrap) wrap.innerHTML = '<div class="loading-note">ডেটা লোড হচ্ছে...</div>';
  // NOTE: intentionally NOT using .orderBy('order') here.
  // Firestore's orderBy() silently EXCLUDES any document that is missing
  // the field being sorted on. If older/manually-added documents don't
  // have an 'order' field, they'd vanish from this list even though they
  // exist in the database. Instead we fetch everything and sort client-side.
  collRef(type).onSnapshot(snap => {
    let docs = snap.docs;
    if (schema.filter) {
      docs = docs.filter(d => d.data()[schema.filter.field] === schema.filter.value);
    }
    const sorted = docs.slice().sort((a, b) => {
      const oa = Number(a.data().order);
      const ob = Number(b.data().order);
      return (isNaN(oa) ? 0 : oa) - (isNaN(ob) ? 0 : ob);
    });
    if (type === 'wishes') {
      const ms = d => { const t = d.data().createdAt; return t && t.toMillis ? t.toMillis() : 0; };
      sorted.sort((a, b) => ms(b) - ms(a));
      const tabBtn = document.querySelector('.tab-btn[data-tab="wishes"]');
      if (tabBtn) {
        tabBtn.innerHTML = '<span class="tab-icon">💬</span>শুভেচ্ছা বার্তা';
      }
    }
    if (heldListSnapshots.has(type)) heldListSnapshots.set(type, sorted);
    else renderList(type, sorted);
  }, err => {
    console.warn(type, 'listener error', err);
    showListError(type, err);
  });
}

function showListError(type, err) {
  const wrap = document.getElementById('list-' + type);
  if (!wrap) return;

  if (type === 'gallery') {
    renderList('gallery', []);
    return;
  }

  wrap.innerHTML = `
    <div class="empty-note" style="color:var(--danger);">
      ডেটা লোড করতে সমস্যা হয়েছে: ${escapeHtml(err.message || err.code || 'অজানা এরর')}
      <br><span style="font-size:12px;">Firestore Rules publish করা আছে কিনা, বা ইন্টারনেট কানেকশন চেক করুন।</span>
    </div>`;
}

function renderList(type, docs, revealEffect = null) {
  const schema = SCHEMAS[type];
  const wrap = document.getElementById('list-' + type);

  updateDashboardCount(type, docs.length);
  if (type === 'schedule') {
    const importButton = document.getElementById('add2027PanchangSchedule');
    const has2027Schedule = docs.some(doc =>
      /2027|২০২৭/.test(String(doc.data().date || '')) || doc.id.startsWith('panjika-2027-')
    );
    if (importButton) importButton.hidden = has2027Schedule;
  }

  const visibleDocs = docs;
  wrap.innerHTML = '';

  if (visibleDocs.length === 0) {
    wrap.innerHTML = '<div class="empty-note">এখনও কিছু যোগ করা হয়নি — "+ নতুন" বাটনে ক্লিক করুন।</div>';
    return;
  }

  visibleDocs.forEach((doc, index) => {
    if (type === 'wishes' && !/^[A-Za-z0-9_-]{1,128}$/.test(doc.id)) {
      console.warn('Skipped wish with an unsupported document ID.');
      return;
    }
    const data = doc.data();
    const c = schema.card(data);
    let thumbHtml;
    if (type === 'gallery') {
      const storedImage = c.thumb && typeof c.thumb === 'object' ? c.thumb.img : '';
      const imageUrl = storedImage ? new URL(storedImage, document.baseURI).href : '';
      thumbHtml = imageUrl
        ? `<img src="${escapeAttr(imageUrl)}" alt="${escapeAttr(data.caption || '')}" loading="eager" style="display:block;width:100%;height:100%;object-fit:cover;" onerror="this.style.opacity='.25';">`
        : '🖼️';
    } else {
      thumbHtml = (c.thumb && typeof c.thumb === 'object' && c.thumb.img)
        ? `<img src="${escapeAttr(c.thumb.img)}" alt="" onerror="this.style.opacity='.25';">`
        : (c.thumb || '📄');
    }

    const el = document.createElement('div');
    el.className = 'item-card';
    el.dataset.docId = doc.id;
    if (revealEffect?.id === doc.id) el.classList.add(`card-${revealEffect.action}`);
    if (type === 'gallery') el.classList.add('gallery-item');
    const actionsHtml = `
        <button class="btn btn-outline btn-sm" onclick="openForm('${type}', '${doc.id}')">সম্পাদনা</button>
        <button class="btn btn-danger btn-sm" onclick="deleteItem('${type}', '${doc.id}')">মুছুন</button>
      `;
    if (type === 'gallery') {
      el.classList.add('sortable-item');
      el.draggable = true;
      el.dataset.docId = doc.id;
      el.addEventListener('dragstart', () => {
        draggedGalleryId = doc.id;
        el.classList.add('dragging');
      });
      el.addEventListener('dragend', () => {
        draggedGalleryId = null;
        el.classList.remove('dragging');
      });
      el.addEventListener('dragover', event => event.preventDefault());
      el.addEventListener('drop', async event => {
        event.preventDefault();
        if (!draggedGalleryId || draggedGalleryId === doc.id) return;

        const cards = [...wrap.querySelectorAll('.sortable-item')];
        const fromIndex = cards.findIndex(card => card.dataset.docId === draggedGalleryId);
        const toIndex = cards.findIndex(card => card.dataset.docId === doc.id);
        const reordered = cards.slice();
        const [moved] = reordered.splice(fromIndex, 1);
        reordered.splice(toIndex, 0, moved);

        const heldTypes = holdCollectionLists('gallery');
        const operation = startOperationProgress('Gallery order আপডেট হচ্ছে…');
        try {
          await Promise.all(
            reordered.map((card, index) =>
              db.collection('gallery').doc(card.dataset.docId).update({ order: index + 1 })
            )
          );
          await operation.complete('Gallery order আপডেট হয়েছে');
          releaseCollectionLists(heldTypes);
        } catch (error) {
          await operation.fail('Gallery order update ব্যর্থ: ' + (error.message || 'আবার চেষ্টা করুন'));
          releaseCollectionLists(heldTypes);
        }
      });
    }
    el.innerHTML = `
      <div class="thumb">${thumbHtml}</div>
      <div class="info">
        <h4>${escapeHtml(c.title || '(নাম নেই)')}</h4>
        <p>${escapeHtml(c.sub || '')}</p>
      </div>
      <div class="actions">
        ${actionsHtml}
      </div>
    `;
    wrap.appendChild(el);
  });
}

// ---------------- FORM ----------------
let formCloseTimer;
function openForm(type, id) {
  clearTimeout(formCloseTimer);
  const modalBg = document.getElementById('modalBg');
  modalBg.classList.remove('is-closing');
  modalBg.dataset.mode = id ? 'edit' : 'add';
  currentEdit = { type, id: id || null };
  const schema = SCHEMAS[type];
  document.getElementById('modalTitle').textContent =
    (id ? 'সম্পাদনা করুন — ' : 'নতুন যোগ করুন — ') + schema.label;
  document.getElementById('formError').style.display = 'none';

  const formEl = document.getElementById('itemForm');
  formEl.innerHTML = '';
  formEl.classList.remove('is-ready', 'is-loading');
  const loadingRecord = Boolean(id || schema.singleton);
  if (loadingRecord) {
    formEl.classList.add('is-loading');
    formEl.innerHTML = '<div class="form-loading" role="status"><img src="image/Puja%20Logo.png" alt=""><i></i><i></i><i></i><small>তথ্য লোড হচ্ছে…</small></div>';
  }

  const buildFields = (data) => {
    formEl.classList.remove('is-loading');
    formEl.classList.add('is-ready');
    formEl.innerHTML = '';
    schema.fields.forEach(f => {
      const fieldWrap = document.createElement('div');
      fieldWrap.className = 'field';

      const label = document.createElement('label');
      label.textContent = f.label + (f.required ? ' *' : '');
      fieldWrap.appendChild(label);

      let input;
      const existingVal = data ? data[f.key] : undefined;

      if (f.type === 'textarea') {
        input = document.createElement('textarea');
        input.placeholder = f.placeholder || '';
        if (f.isList && Array.isArray(existingVal)) {
          input.value = existingVal.join('\n');
        } else if (existingVal !== undefined) {
          input.value = existingVal;
        }
      } else if (f.type === 'select') {
        input = document.createElement('select');
        f.options.forEach(([val, lbl]) => {
          const opt = document.createElement('option');
          opt.value = val; opt.textContent = lbl;
          input.appendChild(opt);
        });
        input.value = existingVal !== undefined ? existingVal : (f.default || f.options[0][0]);
      } else {
        input = document.createElement('input');
        input.type = f.type;
        input.placeholder = f.placeholder || '';
        if (f.type !== 'file') {
          input.value = existingVal !== undefined ? existingVal
            : (f.default !== undefined ? f.default : '');
        }
        if (f.accept) input.accept = f.accept;
      }

      input.dataset.key = f.key;
      input.dataset.type = f.type;
      input.dataset.isList = f.isList ? '1' : '';
      if (f.targetKey) input.dataset.targetKey = f.targetKey;
      if (f.required) input.required = true;

      fieldWrap.appendChild(input);

      if (f.type === 'file') {
        const previewEl = document.createElement('div');
        previewEl.className = 'file-preview-wrap';
        previewEl.style.cssText = 'margin-top: 6px; display: none; align-items: center; gap: 8px; font-size: 0.85rem; color: #f3de8e;';
        input.addEventListener('change', () => {
          const file = input.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (ev) => {
              previewEl.innerHTML = '<img src="' + ev.target.result + '" style="width:44px;height:44px;object-fit:cover;border-radius:6px;border:1px solid rgba(255,255,255,0.25);"> <span>' + escapeHtml(file.name) + ' (' + (file.size / 1024).toFixed(0) + ' KB)</span>';
              previewEl.style.display = 'flex';
            };
            reader.readAsDataURL(file);
          } else {
            previewEl.style.display = 'none';
          }
        });
        fieldWrap.appendChild(previewEl);
      }
      formEl.appendChild(fieldWrap);
    });

    const actions = document.createElement('div');
    actions.className = 'form-actions';
    actions.innerHTML = `
      <button type="submit" class="btn btn-primary">সংরক্ষণ করুন</button>
      <button type="button" class="btn btn-outline" onclick="closeForm()">বাতিল</button>
    `;
    formEl.appendChild(actions);
  };

  if (schema.singleton && !id) {
    collRef(type).limit(1).get().then(snapshot => {
      if (snapshot.empty) {
        buildFields(null);
        return;
      }

      const settingsDoc = snapshot.docs[0];
      currentEdit.id = settingsDoc.id;
      modalBg.dataset.mode = 'edit';
      document.getElementById('modalTitle').textContent = 'সম্পাদনা করুন — ' + schema.label;
      buildFields(settingsDoc.data());
    }).catch(error => {
      formEl.classList.remove('is-loading');
      const formError = document.getElementById('formError');
      formError.textContent = 'সাইট সেটিংস লোড করা যায়নি: ' + (error.message || 'অজানা এরর');
      formError.style.display = 'block';
    });
  } else if (id) {
    collRef(type).doc(id).get()
      .then(doc => buildFields(doc.data()))
      .catch(error => {
        formEl.classList.remove('is-loading');
        const formError = document.getElementById('formError');
        formError.textContent = 'ডেটা লোড করা যায়নি: ' + (error.message || 'অজানা এরর');
        formError.style.display = 'block';
      });
  } else {
    buildFields(null);
  }

  modalBg.classList.add('open');
}

function closeForm() {
  const modalBg = document.getElementById('modalBg');
  modalBg.classList.add('is-closing');
  clearTimeout(formCloseTimer);
  formCloseTimer = setTimeout(() => modalBg.classList.remove('open', 'is-closing'), 210);
  currentEdit = null;
}

document.getElementById('itemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  if (form.dataset.submitting === 'true') return;
  const { type, id } = currentEdit;
  const schema = SCHEMAS[type];
  const errBox = document.getElementById('formError');
  errBox.style.display = 'none';

  const fileInputs = Array.from(form.querySelectorAll('input[type="file"]'));
  const filesToUpload = fileInputs
    .map(inp => ({ input: inp, file: inp.files?.[0] || null, targetKey: inp.dataset.targetKey || 'imageUrl' }))
    .filter(item => item.file !== null);

  const hasFilesToUpload = filesToUpload.length > 0;
  setFormBusy(form, true);
  const operation = startOperationProgress(
    hasFilesToUpload ? 'ছবি নিরাপদে upload হচ্ছে…' : 'তথ্য সংরক্ষণ হচ্ছে…',
    !hasFilesToUpload
  );

  const payload = {};
  const inputs = e.target.querySelectorAll('[data-key]');
  inputs.forEach(input => {
    const key = input.dataset.key;
    if (input.dataset.type === 'file') return;
    let val = input.value;

    if (input.dataset.type === 'number') {
      val = Number(val) || 0;
    } else if (key === 'approved') {
      val = val === true || val === 'true';
    } else if (input.dataset.isList === '1') {
      val = val.split('\n').map(s => s.trim()).filter(Boolean);
    }
    payload[key] = val;
  });

  let heldTypes = [];
  try {
    for (let i = 0; i < filesToUpload.length; i++) {
      const { file, targetKey } = filesToUpload[i];
      const uploadedUrl = await uploadToCloudinary(file, (percent) => {
        const slice = 85 / filesToUpload.length;
        const currentProgress = (i * slice) + ((percent / 100) * slice);
        operation.set(currentProgress);
      });
      payload[targetKey] = uploadedUrl;
      const matchingTextInput = form.querySelector('[data-key="' + targetKey + '"]');
      if (matchingTextInput) matchingTextInput.value = uploadedUrl;
    }

    if (hasFilesToUpload) {
      operation.estimateFrom(86);
    }

    const hasGalleryMedia = type !== 'gallery'
      || (payload.mediaType === 'video' ? /^https?:\/\//i.test(String(payload.videoUrl || '').trim()) : Boolean(payload.imageUrl));
    if (type === 'gallery' && !hasGalleryMedia) {
      errBox.textContent = payload.mediaType === 'video' ? 'একটি বৈধ ভিডিও URL দিন।' : 'একটি ছবির URL অথবা upload করা ছবি দিন।';
      errBox.style.display = 'block';
      await operation.fail(errBox.textContent);
      setFormBusy(form, false);
      return;
    }

  // Tabs backed by a shared collection (e.g. committee/advisors/generalMembers
  // all live in 'members') carry a fixed field value that isn't shown as a
  // form input — set it here so saved docs land in the right group.
  if (schema.filter) {
    payload[schema.filter.field] = schema.filter.value;
  }
  if (type === 'wishes' && !id) {
    payload.createdAt = firebase.firestore.FieldValue.serverTimestamp();
  }
  if (type === 'schedule' && (!id || payload.order <= 0)) {
    const current = await collRef(type).get();
    const nextOrder = current.docs.reduce((max, doc) => Math.max(max, Number(doc.data().order) || 0), 0) + 1;
    if (!id || payload.order <= 0) payload.order = nextOrder;
  }

    // Hold live Firestore updates until the success popup has been shown.
    heldTypes = holdCollectionLists(type);
    let changedId = id;
    if (id) {
      await collRef(type).doc(id).update(payload);
    } else {
      const created = await collRef(type).add(payload);
      changedId = created.id;
    }
    pendingListRevealEffects.set(type, { id: changedId, action: id ? 'edited' : 'added' });
    await operation.complete(id ? 'আপডেট সফল হয়েছে' : 'নতুন তথ্য যোগ হয়েছে');
    releaseCollectionLists(heldTypes);
    setFormBusy(form, false);
    closeForm();
  } catch (err) {
    await operation.fail('সংরক্ষণ ব্যর্থ: ' + (err.message || 'আবার চেষ্টা করুন'));
    releaseCollectionLists(heldTypes);
    errBox.textContent = 'সংরক্ষণ ব্যর্থ: ' + err.message;
    errBox.style.display = 'block';
    setFormBusy(form, false);
  }
});

// ---------------- DELETE ----------------
let deleteConfirmationResolver = null;
function askDeleteConfirmation() {
  const overlay = document.getElementById('deleteConfirmOverlay');
  overlay.setAttribute('aria-hidden', 'false');
  overlay.classList.add('is-visible');
  document.getElementById('confirmDeleteButton').focus();
  return new Promise(resolve => { deleteConfirmationResolver = resolve; });
}

function finishDeleteConfirmation(confirmed) {
  const overlay = document.getElementById('deleteConfirmOverlay');
  overlay.classList.remove('is-visible');
  setTimeout(() => overlay.setAttribute('aria-hidden', 'true'), 220);
  if (deleteConfirmationResolver) {
    const resolve = deleteConfirmationResolver;
    deleteConfirmationResolver = null;
    resolve(confirmed);
  }
}

document.getElementById('cancelDeleteButton').addEventListener('click', () => finishDeleteConfirmation(false));
document.getElementById('confirmDeleteButton').addEventListener('click', () => finishDeleteConfirmation(true));
document.getElementById('deleteConfirmOverlay').addEventListener('click', event => {
  if (event.target === event.currentTarget) finishDeleteConfirmation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && deleteConfirmationResolver) finishDeleteConfirmation(false);
});

async function deleteItem(type, id) {
  if (!(await askDeleteConfirmation())) return;
  const heldTypes = holdCollectionLists(type);
  const list = document.getElementById('list-' + type);
  const card = list && [...list.querySelectorAll('.item-card')].find(item => item.dataset.docId === id);
  const operation = startOperationProgress('তথ্য মুছে ফেলা হচ্ছে…');
  try {
    if (card) {
      card.classList.add('card-deleting');
      await new Promise(resolve => setTimeout(resolve, 380));
    }
    await collRef(type).doc(id).delete();
    await operation.complete('তথ্য মুছে ফেলা হয়েছে');
    releaseCollectionLists(heldTypes);
  } catch (err) {
    if (card) card.classList.remove('card-deleting');
    await operation.fail('তথ্য মুছতে ব্যর্থ: ' + (err.message || 'আবার চেষ্টা করুন'));
    releaseCollectionLists(heldTypes);
  }
}

// ---------------- HELPERS ----------------
function setFormBusy(form, busy) {
  if (busy) {
    form.dataset.submitting = 'true';
    form.setAttribute('aria-busy', 'true');
  } else {
    delete form.dataset.submitting;
    form.removeAttribute('aria-busy');
  }

  const submitButton = form.querySelector('button[type="submit"]');
  form.querySelectorAll('button').forEach(button => { button.disabled = busy; });
  if (!submitButton) return;
  if (busy) {
    submitButton.dataset.idleLabel = submitButton.textContent;
    submitButton.textContent = 'সংরক্ষণ হচ্ছে…';
  } else if (submitButton.dataset.idleLabel) {
    submitButton.textContent = submitButton.dataset.idleLabel;
    delete submitButton.dataset.idleLabel;
  }
}

let operationOverlayHideTimer;
function startOperationProgress(message, estimate = true) {
  const overlay = document.getElementById('operationOverlay');
  const popup = document.getElementById('operationPopup');
  const title = document.getElementById('operationTitle');
  const detail = document.getElementById('operationDetail');
  const percentLabel = document.getElementById('operationPercent');
  const bar = document.getElementById('operationProgressBar');
  let value = 0;
  let timer;

  clearTimeout(operationOverlayHideTimer);
  popup.dataset.state = 'loading';
  title.textContent = message;
  detail.textContent = 'কাজটি শেষ না হওয়া পর্যন্ত অপেক্ষা করুন';
  overlay.setAttribute('aria-hidden', 'false');
  overlay.classList.add('is-visible');

  const paint = next => {
    value = Math.max(value, Math.min(100, Math.round(next)));
    percentLabel.textContent = `${value}%`;
    bar.style.width = `${value}%`;
  };
  const startEstimate = start => {
    clearInterval(timer);
    paint(start);
    timer = setInterval(() => {
      if (value >= 94) return;
      paint(value + Math.max(1, (94 - value) * .045));
    }, 180);
  };
  paint(0);
  if (estimate) startEstimate(0);

  const hide = () => {
    overlay.classList.remove('is-visible');
    clearTimeout(operationOverlayHideTimer);
    operationOverlayHideTimer = setTimeout(() => overlay.setAttribute('aria-hidden', 'true'), 240);
  };
  return {
    set: paint,
    estimateFrom(start = value) {
      detail.textContent = 'ছবি upload সম্পন্ন, তথ্য সংরক্ষণ হচ্ছে…';
      startEstimate(start);
    },
    async complete(successMessage) {
      clearInterval(timer);
      paint(100);
      popup.dataset.state = 'success';
      title.textContent = successMessage;
      detail.textContent = 'সফলভাবে সম্পন্ন হয়েছে';
      await new Promise(resolve => setTimeout(resolve, 900));
      hide();
    },
    async fail(errorMessage) {
      clearInterval(timer);
      popup.dataset.state = 'error';
      title.textContent = errorMessage;
      detail.textContent = 'আবার চেষ্টা করুন';
      await new Promise(resolve => setTimeout(resolve, 1100));
      hide();
    }
  };
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str == null ? '' : str;
  return d.innerHTML;
}

function escapeAttr(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  if (!t) return;
  clearTimeout(toastTimer);
  t.classList.remove('toast-success', 'toast-error', 'is-visible');
  t.classList.add(type === 'error' ? 'toast-error' : 'toast-success');
  t.textContent = msg;
  t.style.display = 'flex';
  requestAnimationFrame(() => t.classList.add('is-visible'));
  toastTimer = setTimeout(() => {
    t.classList.remove('is-visible');
    setTimeout(() => { if (!t.classList.contains('is-visible')) t.style.display = 'none'; }, 220);
  }, 3200);
}

function updateDashboardCount(type, count) {
  dashboardCounts[type] = count;

  const memberCount = ['committee', 'advisors', 'generalMembers']
    .reduce((total, memberType) => total + (dashboardCounts[memberType] || 0), 0);

  const countMap = {
    notices: dashboardCounts.notices,
    schedule: dashboardCounts.schedule,
    members: memberCount,
    gallery: dashboardCounts.gallery,
    events: dashboardCounts.events
  };

  Object.entries(countMap).forEach(([key, value]) => {
    const element = document.getElementById('stat-' + key);
    if (element) element.textContent = value ?? 0;
  });

  const analyticsTypes = ['notices', 'schedule', 'events', 'members', 'gallery'];
  const analyticsCounts = analyticsTypes.map(key => ({
    key,
    count: countMap[key] || 0
  }));
  const maxCount = Math.max(0, ...analyticsCounts.map(item => item.count));
  const totalCount = analyticsCounts.reduce((total, item) => total + item.count, 0);
  const categoryLabels = {
    notices: 'নোটিশ',
    schedule: 'সময়সূচি',
    events: 'অনুষ্ঠান',
    members: 'সদস্য',
    gallery: 'গ্যালারি'
  };

  analyticsCounts.forEach(({ key, count }) => {
    const value = document.getElementById('analytics-value-' + key);
    const row = document.querySelector(`.analytics-row[data-analytics-type="${key}"]`);
    const bar = row?.querySelector('.analytics-bar-fill');
    if (value) value.textContent = count.toLocaleString('bn-BD');
    if (bar) bar.style.transform = `scaleX(${maxCount ? count / maxCount : 0})`;
  });

  const total = document.getElementById('analytics-total');
  const topCategory = document.getElementById('analytics-top-category');
  if (total) total.textContent = totalCount.toLocaleString('bn-BD');
  if (topCategory) {
    const top = analyticsCounts.find(item => item.count === maxCount && item.count > 0);
    topCategory.textContent = top ? categoryLabels[top.key] : 'এখনও ডেটা নেই';
  }
}
