(() => {
  const translations = {
    home: ['হোম', 'Home'],
    about: ['আমাদের সম্পর্কে', 'About us'],
    history: ['আমাদের ইতিহাস', 'Our history'],
    schedule: ['পূজার সময়সূচি', 'Puja schedule'],
    events: ['অনুষ্ঠান', 'Events'],
    gallery: ['গ্যালারি', 'Gallery'],
    committee: ['কমিটি <span class="caret">▾</span>', 'Committee <span class="caret">▾</span>'],
    notice: ['নোটিশ', 'Notices'],
    contact: ['যোগাযোগ', 'Contact'],
    affiliates: ['অঙ্গসংগঠন', 'Affiliates'],
    donate: ['অনুদান দিন <span aria-hidden="true">↗</span>', 'Donate <span aria-hidden="true">↗</span>'],
    heroKicker: ['বছরজুড়ে পূজা ও সংস্কৃতি · প্রতিষ্ঠা ১৯৭৪', 'Puja and culture all year round · Established 1974'],
    heroLineOne: ['ভক্তি, ঐতিহ্য ও', 'Devotion, heritage and'],
    heroLineTwo: ['সম্প্রীতির বন্ধনে', 'the spirit of togetherness'],
    heroDescription: ['বছরজুড়ে নানা পূজা ও সাংস্কৃতিক আয়োজনে—ভক্তি, ঐতিহ্য আর সম্প্রীতিতে একসাথে জননী সংসদ।', 'Together with Janani Sangsad, celebrating puja, culture and community all year round.'],
    heroCaption: ['শুভ শক্তির আরাধনা', 'Celebrating the triumph of good'],
    discover: ['আয়োজন ঘুরে দেখুন', 'Discover the celebration'],
    upcomingEyebrow: ['উৎসবের দিনলিপি', 'Festival calendar'],
    sectionAbout: ['আমাদের জননী সংসদ', 'About Janani Sangsad'],
    sectionSchedule: ['পূজার সময়সূচি', 'Puja schedule'],
    sectionEvents: ['অনুষ্ঠান', 'Festival programs'],
    sectionGallery: ['গ্যালারি', 'Photo gallery'],
    sectionCommittee: ['কার্যকরী সদস্যবৃন্দ', 'Executive committee'],
    sectionAdvisors: ['উপদেষ্টা', 'Advisory committee'],
    sectionGeneralMembers: ['সাধারণ সদস্যবৃন্দ', 'General members'],
    sectionAffiliates: ['অঙ্গসংগঠন', 'Affiliated organizations'],
    sectionDonation: ['পূজার কাজে সহযোগিতা করুন', 'Support the celebration'],
    sectionNotice: ['নোটিশ', 'Announcements'],
    sectionContact: ['যোগাযোগ', 'Location and contact'],
    sectionWishes: ['ভক্তদের শুভকামনা বোর্ড', 'Devotees’ wishes'],
    dark: ['ডার্ক', 'Dark'],
    light: ['লাইট', 'Light'],
  };

  const readPreference = (key, fallback) => {
    try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; }
  };
  let language = readPreference('janani-language', 'bn') === 'en' ? 'en' : 'bn';
  let theme = readPreference('janani-theme', 'light') === 'dark' ? 'dark' : 'light';

  function applyLanguage() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const entry = translations[node.dataset.i18n];
      const translation = entry && entry[language === 'en' ? 1 : 0];
      if (translation && node.innerHTML !== translation) node.innerHTML = translation;
    });
    const languageButton = document.getElementById('languageToggle');
    if (languageButton) {
      languageButton.textContent = language === 'bn' ? 'EN' : 'বাংলা';
      languageButton.setAttribute('aria-label', language === 'bn' ? 'Switch language to English' : 'ভাষা বাংলায় পরিবর্তন করুন');
    }
    const themeLabel = document.querySelector('.theme-toggle-label');
    const themeButton = document.getElementById('themeToggle');
    if (themeLabel) themeLabel.textContent = translations[theme === 'dark' ? 'light' : 'dark'][language === 'en' ? 1 : 0];
    if (themeButton) themeButton.setAttribute('aria-label', `${language === 'en' ? 'Switch to' : ''} ${theme === 'dark' ? translations.light[language === 'en' ? 1 : 0] : translations.dark[language === 'en' ? 1 : 0]}${language === 'bn' ? ' মোড চালু করুন' : ' mode'}`);
  }

  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    const themeButton = document.getElementById('themeToggle');
    if (themeButton) themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
    applyLanguage();
  }

  document.getElementById('languageToggle')?.addEventListener('click', () => {
    language = language === 'bn' ? 'en' : 'bn';
    try { localStorage.setItem('janani-language', language); } catch (_) {}
    applyLanguage();
  });
  document.getElementById('themeToggle')?.addEventListener('click', () => {
    theme = theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('janani-theme', theme); } catch (_) {}
    applyTheme();
  });

  applyTheme();
  window.addEventListener('siteSettingsLoaded', applyLanguage);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    document.body.classList.add('site-motion-ready');
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          reveal.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    const observeSections = root => {
      root.querySelectorAll?.('main > section, .subpage-main > section').forEach((section, index) => {
        if (!section.classList.contains('is-revealed')) {
          section.classList.add('motion-reveal');
          section.style.setProperty('--reveal-delay', `${Math.min(index % 3, 2) * 70}ms`);
          reveal.observe(section);
        }
      });
    };
    observeSections(document);
    new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) observeSections(node);
      }));
      applyLanguage();
    }).observe(document.getElementById('pageContent') || document.getElementById('mainContent'), { childList: true, subtree: true });
  }
})();
