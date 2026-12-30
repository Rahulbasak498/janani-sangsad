// =========================================================
// PUBLIC SITE — FIREBASE DATA RENDER
// =========================================================

// ---------- HELPER: Bengali date format ----------
function formatDateBn(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' });
}


// ---------- NOTICES ----------
function renderNotices(docs) {
  const wrap = document.getElementById('noticeList');

  if (!wrap) return;

  wrap.innerHTML = '';

  if (docs.length === 0) {
    wrap.innerHTML = '<div class="empty-note">এখন কোনো নোটিশ নেই।</div>';
    return;
  }

  docs
    .slice()
    .sort((a, b) => Number(b.data().pinned === true || b.data().pinned === 'true') - Number(a.data().pinned === true || a.data().pinned === 'true'))
    .forEach(d => {
    const n = d.data();

    const item = document.createElement('div');
    item.className = `notice-item${n.pinned === true || n.pinned === 'true' ? ' is-pinned' : ''}`;

    const noticeId = `notice-${d.id}`;
    item.innerHTML = `
      <div class="n-icon">${escapeHtml(n.icon || '📌')}</div>
      <div class="notice-copy">
        <button class="notice-title" type="button" aria-expanded="false" aria-controls="${noticeId}">
          ${escapeHtml(n.title || 'নোটিশ')}
        </button>
        <div class="notice-details" id="${noticeId}" hidden>
          <p>${escapeHtml(n.desc || '')}</p>
        </div>
      </div>
      ${n.date ? '<div class="n-date">📅 ' + formatDateBn(n.date) + '</div>' : ''}
    `;
    const titleButton = item.querySelector('.notice-title');
    const details = item.querySelector('.notice-details');
    const setExpanded = expanded => {
      titleButton.setAttribute('aria-expanded', String(expanded));
      item.classList.toggle('is-expanded', expanded);
      details.hidden = !expanded;
    };
    titleButton.addEventListener('click', () => {
      const expanded = titleButton.getAttribute('aria-expanded') === 'true';
      setExpanded(!expanded);
    });
    wrap.appendChild(item);
  });
}


// ---------- TICKER ----------
function renderTicker(docs) {
  const wrap = document.getElementById('tickerTrack');
  const tickerWrap = document.querySelector('.ticker-wrap');

  if (!wrap) return;

  const items = docs
    .filter(d => d.data().active !== false && d.data().active !== 'false')
    .map(d => `<span>${escapeHtml(d.data().message || '')}</span>`)
    .join('');

  if (!items) {
    wrap.innerHTML = '';
    if (tickerWrap) tickerWrap.style.display = 'none';
    return;
  }

  if (tickerWrap) tickerWrap.style.display = '';

  // Repeat the messages so the existing marquee animation remains seamless.
  wrap.innerHTML = items + items;
}


// ---------- SITE SETTINGS ----------
// ---------- PLACEHOLDER GUARD ----------
// Values that were seeded as *samples* must never be shown to visitors as if
// they were real contact/payment details. Anything matching these patterns
// is treated as "not filled in yet" and its row/card stays hidden.
const PLACEHOLDER_PATTERNS = [
  /01710000000/,
  /0000-?0000-?0000/,
  /durgapujacommittee/i,
  /pujacommittee\.org/i
];

function isRealValue(value) {
  const text = String(value == null ? '' : value).trim();
  if (!text || text === '#') return false;
  const compact = text.replace(/\s+/g, '');
  return !PLACEHOLDER_PATTERNS.some(re => re.test(text) || re.test(compact));
}

function isSafeUrl(value, allowedProtocols = ['http:', 'https:']) {
  const text = String(value == null ? '' : value).trim();
  if (!text) return false;
  try {
    const url = new URL(text, document.baseURI);
    return allowedProtocols.includes(url.protocol);
  } catch (_) {
    return false;
  }
}

function setHidden(id, hidden) {
  const el = document.getElementById(id);
  if (el) el.hidden = !!hidden;
}

function applySiteSettings(settings) {
  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element && value !== undefined) element.textContent = value;
  };

  const setUrlAttr = (id, attr, value, allowedProtocols = ['http:', 'https:']) => {
    const element = document.getElementById(id);
    if (!element) return false;
    if (!isSafeUrl(value, allowedProtocols)) {
      element.removeAttribute(attr);
      return false;
    }
    element.setAttribute(attr, String(value).trim());
    return true;
  };

  setText('heroTitleMain', settings.heroTitleMain);
  setText('heroTitleSub', settings.heroTitleSub);
  const committeeName = String(settings.committeeName || '')
    .replace(/শ্রী\s*শ্রী\s*/g, '')
    .trim();
  setText('committeeName', committeeName);
  setText('navBrandName', committeeName);
  setText('footerBrandName', committeeName);
  setText('footerCreditName', committeeName);
  setText('navTagline', settings.foundingTagline);
  setUrlAttr('heroDeity', 'src', settings.heroImageUrl);
  // ---- Donation (rows stay hidden until real values exist) ----
  const bkashOk = isRealValue(settings.bkashNagad);
  if (bkashOk) setText('bkashNagad', settings.bkashNagad);
  setText('bkashNagadNote', bkashOk ? (settings.bkashNagadNote || '') : '');
  setHidden('rowBkash', !bkashOk);

  const bankOk = isRealValue(settings.bankAccount);
  if (bankOk) {
    setText('bankName', settings.bankName);
    setText('bankAccount', settings.bankAccount);
  }
  setHidden('rowBank', !bankOk);

  setText('cashNote', settings.cashNote);

  // image/QR.jpg is the bundled DEMO placeholder — only show a QR when the
  // admin has pointed the setting at their own real image.
  const qrUrl = String(settings.donationQrUrl || '').trim();
  const qrOk = isSafeUrl(qrUrl) && !/(^|\/)QR\.jpg(\?.*)?$/i.test(qrUrl);
  if (qrOk) setUrlAttr('donationQr', 'src', qrUrl);
  else document.getElementById('donationQr')?.removeAttribute('src');
  setHidden('qrBox', !qrOk);

  const receiptOk = isRealValue(settings.receiptUrl)
    && isSafeUrl(settings.receiptUrl, ['http:', 'https:', 'mailto:']);
  if (!receiptOk) document.getElementById('receiptUrl')?.removeAttribute('href');
  if (receiptOk) {
    setUrlAttr('receiptUrl', 'href', settings.receiptUrl, ['http:', 'https:', 'mailto:']);
    const receiptLink = document.getElementById('receiptUrl');
    if (receiptLink && !String(settings.receiptUrl).trim().startsWith('mailto:')) {
      receiptLink.setAttribute('target', '_blank');
      receiptLink.setAttribute('rel', 'noopener noreferrer');
    }
  }
  setHidden('receiptUrl', !receiptOk);

  // ---- Location ----
  setText('locationTitle', settings.locationTitle);
  setText('locationAddress', settings.locationAddress);
  setText('locationHours', settings.locationHours);
  setText('locationDirection', settings.locationDirection);
  // The HTML includes a working map as a fallback. Keep it when these
  // optional settings are blank or invalid, and only replace it with HTTPS.
  if (isSafeUrl(settings.mapEmbedUrl, ['https:'])) {
    setUrlAttr('mapEmbed', 'src', settings.mapEmbedUrl, ['https:']);
  }
  if (isSafeUrl(settings.mapLink, ['https:'])) {
    setUrlAttr('mapLink', 'href', settings.mapLink, ['https:']);
  }

  // ---- Contact (cards stay hidden until real values exist) ----
  const phoneOk = isRealValue(settings.contactPhone);
  if (phoneOk) setText('contactPhone', settings.contactPhone);
  setHidden('cardPhone', !phoneOk);
  const phoneLink = document.getElementById('footerPhoneLink');
  if (phoneLink) {
    if (phoneOk) phoneLink.setAttribute('href', 'tel:' + String(settings.contactPhone).replace(/\s+/g, ''));
    phoneLink.hidden = !phoneOk;
  }

  const fbOk = isRealValue(settings.facebookUrl) && isSafeUrl(settings.facebookUrl);
  if (!fbOk) document.getElementById('facebookLink')?.removeAttribute('href');
  if (fbOk) {
    setUrlAttr('facebookLink', 'href', settings.facebookUrl);
    const facebookLink = document.getElementById('facebookLink');
    facebookLink?.setAttribute('target', '_blank');
    facebookLink?.setAttribute('rel', 'noopener noreferrer');
    setText('facebookLabel', isRealValue(settings.facebookLabel)
      ? settings.facebookLabel
      : String(settings.facebookUrl).replace(/^https?:\/\/(www\.)?/, ''));
  }
  setHidden('cardFacebook', !fbOk);

  [['footerFacebookLink', settings.facebookUrl],
   ['footerInstagramLink', settings.instagramUrl],
   ['footerYoutubeLink', settings.youtubeUrl]].forEach(([id, url]) => {
    const ok = isRealValue(url) && isSafeUrl(url);
    if (ok) setUrlAttr(id, 'href', url);
    else document.getElementById(id)?.removeAttribute('href');
    setHidden(id, !ok);
  });

  const emailOk = isRealValue(settings.contactEmail);
  if (emailOk) setText('contactEmail', settings.contactEmail);
  setHidden('cardEmail', !emailOk);
  setHidden('contactFormCard', !emailOk);


  // ---- page title / meta (SEO) ----
  if (settings.siteTitle) document.title = settings.siteTitle;

  const setMeta = (selector, attr, value) => {
    if (value === undefined) return;
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, value);
  };
  setMeta('meta[name="description"]', 'content', settings.metaDescription);
  setMeta('meta[property="og:title"]', 'content', settings.siteTitle);
  setMeta('meta[property="og:description"]', 'content', settings.metaDescription);

  const footerYear = document.getElementById('footerYear');
  if (footerYear) footerYear.textContent = new Date().getFullYear();

  window.dispatchEvent(new CustomEvent('siteSettingsLoaded', { detail: settings }));
}

function setDataStatus(message, visible) {
  const status = document.getElementById('dataStatus');
  if (!status) return;
  status.textContent = message;
  status.classList.toggle('visible', visible);
}


// ---------- SCHEDULE ----------
function renderSchedule(docs) {
  const wrap = document.getElementById('timeline');

  if (!wrap) return;

  wrap.innerHTML = '';

  // The admin dashboard and public schedule use the same Firestore collection.
  const dayOrder = ['মহালয়া', 'মহাপঞ্চমী', 'ষষ্ঠী', 'সপ্তমী', 'অষ্টমী', 'নবমী', 'দশমী'];
  const entries = docs.map((doc, index) => ({ ...doc.data(), __sourceIndex: index })).sort((a, b) => {
    const orderA = Number(a.order) || 0;
    const orderB = Number(b.order) || 0;
    if (orderA > 0 && orderB > 0 && orderA !== orderB) return orderA - orderB;
    const dayA = dayOrder.findIndex(day => String(a.day || '').includes(day));
    const dayB = dayOrder.findIndex(day => String(b.day || '').includes(day));
    if (dayA >= 0 && dayB >= 0 && dayA !== dayB) return dayA - dayB;
    if ((dayA >= 0) !== (dayB >= 0)) return dayA >= 0 ? -1 : 1;
    if (orderA !== orderB) return orderA - orderB;
    return a.__sourceIndex - b.__sourceIndex;
  });

  if (entries.length === 0) {
    wrap.innerHTML = '<div class="empty-note">২০২৭ সালের পূজা ও অনুষ্ঠানের সময়সূচি এখনো অ্যাডমিন প্যানেলে যোগ করা হয়নি।</div>';
    return;
  }

  entries.forEach(s => {

    const items = (s.items || []).map(item => {
      const separator = item.indexOf(' — ');
      const timeLabel = separator > -1 ? item.slice(0, separator) : '';
      const isTimedEvent = /^(ভোর|সকাল|দুপুর|বিকেল|সন্ধ্যা|রাত)/.test(timeLabel);
      if (!isTimedEvent) return `<li class="tl-note-item">${escapeHtml(item)}</li>`;
      const eventClass = timeLabel.includes('১১:৪৬টা') ? ' tl-event-item-wide' : '';
      return `<li class="tl-event-item${eventClass}"><span class="tl-event-time">${escapeHtml(timeLabel)}</span><span>${escapeHtml(item.slice(separator + 3))}</span></li>`;
    }).join('');

    const card = document.createElement('div');

    card.className = 'tl-card';

    card.innerHTML = `
      <div class="tl-day">
        ${escapeHtml(s.day || '')}
      </div>

      <div class="tl-date" title="${escapeHtml(s.date || '')}">
        ${escapeHtml(s.date || '')}
      </div>

      <h3 title="${escapeHtml(s.title || '')}">
        ${escapeHtml(s.title || '')}
      </h3>

      <ul>
        ${items}
      </ul>
    `;

    wrap.appendChild(card);
  });
}


// ---------- MEMBERS ----------
function renderMembers(containerId, docs) {
  const wrap = document.getElementById(containerId);

  if (!wrap) return;

  wrap.innerHTML = '';

  if (docs.length === 0) {
    wrap.innerHTML = '<div class="empty-note">এখনো কেউ যোগ করা হয়নি।</div>';
    return;
  }

  docs.forEach(d => {
    const m = d.data();

    const photo = m.photoUrl
      ? `
        <img
          src="${escapeAttr(m.photoUrl)}"
          alt="${escapeAttr(m.name || '')}"
          loading="lazy"
          decoding="async"
          style="width:100%;height:100%;object-fit:cover;"
          onerror="this.style.display='none';"
        >
      `
      : '👤';

    const card = document.createElement('div');

    card.className = 'mem-card';

    card.innerHTML = `
      <div class="mem-photo">
        ${photo}
      </div>

      <h4>
        ${escapeHtml(m.name || '')}
      </h4>

      <div class="role">
        ${escapeHtml(m.role || '')}
      </div>
    `;

    wrap.appendChild(card);
  });
}


// =========================================================
// GALLERY — সম্পূর্ণ Admin/Firestore নির্ভর।
// Firestore-এ ছবি না থাকলে গ্যালারি খালি দেখাবে;
// admin থেকে ছবি মুছে ফেললে সাথে সাথে ওয়েবসাইট থেকেও মুছে যাবে।
// =========================================================

let selectedGalleryYear = 'all';
let selectedGalleryOccasion = 'all';

function renderGallery(docs) {

  const wrap = document.getElementById('masonryGrid');

  if (!wrap) return;

  const filterBar = document.getElementById('galleryFilters');
  if (filterBar) {
    const years = [...new Set(docs.map(doc => String(doc.data().year || '')).filter(Boolean))]
      .sort((a, b) => Number(b) - Number(a));
    const occasions = [...new Set(docs.map(doc => String(doc.data().occasion || '')).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'bn'));
    if (selectedGalleryYear !== 'all' && !years.includes(selectedGalleryYear)) selectedGalleryYear = 'all';
    if (selectedGalleryOccasion !== 'all' && !occasions.includes(selectedGalleryOccasion)) selectedGalleryOccasion = 'all';
    filterBar.replaceChildren();

    const addFilter = (labelText, options, selected, onChange) => {
      const label = document.createElement('label');
      label.className = 'gallery-filter';
      const labelTextEl = document.createElement('span');
      labelTextEl.textContent = labelText;
      const select = document.createElement('select');
      options.forEach(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        select.appendChild(option);
      });
      select.value = selected;
      select.addEventListener('change', () => onChange(select.value));
      label.append(labelTextEl, select);
      filterBar.appendChild(label);
    };

    addFilter('সাল', [['all', 'সব সাল'], ...years.map(year => [year, year])], selectedGalleryYear, value => {
      selectedGalleryYear = value;
      renderGallery(docs);
    });
    addFilter('অনুষ্ঠান', [['all', 'সব অনুষ্ঠান'], ...occasions.map(occasion => [occasion, occasion])], selectedGalleryOccasion, value => {
      selectedGalleryOccasion = value;
      renderGallery(docs);
    });
  }

  const visibleDocs = docs.filter(doc => {
    const data = doc.data();
    return (selectedGalleryYear === 'all' || String(data.year || '') === selectedGalleryYear)
      && (selectedGalleryOccasion === 'all' || String(data.occasion || '') === selectedGalleryOccasion);
  });

  wrap.innerHTML = '';

  if (docs.length && !visibleDocs.length) {
    wrap.innerHTML = '<div class="empty-note">এই ফিল্টারে কোনো ছবি নেই।</div>';
    return;
  }

  if (docs.length === 0) {
    wrap.innerHTML = '<div class="empty-note">গ্যালারিতে এখনো কোনো ছবি যোগ করা হয়নি।</div>';
    return;
  }


  visibleDocs.forEach((d, index) => {

    const g = d.data();

    const item = document.createElement('div');

    item.className = `m-item m${(index % 7) + 2}`;


    const videoUrl = String(g.videoUrl || '').trim();
    const isVideo = g.mediaType === 'video' && isSafeUrl(videoUrl);

    if (isVideo) {

      const poster = isSafeUrl(g.imageUrl) ? ` poster="${escapeAttr(g.imageUrl)}"` : '';
      item.classList.add('m-item-video');
      item.innerHTML = `
        <video controls playsinline preload="none"${poster} aria-label="${escapeAttr(g.caption || 'Puja video')}">
          <source src="${escapeAttr(videoUrl)}">
          Your browser does not support embedded video.
        </video>
        ${g.caption ? `<span class="gallery-video-caption">${escapeHtml(g.caption)}</span>` : ''}
      `;

    } else if (g.imageUrl) {

      item.innerHTML = `
        <img
          src="${escapeAttr(g.imageUrl)}"
          alt="${escapeAttr(g.caption || 'Gallery Image')}"
          tabindex="0"
          role="button"
          aria-haspopup="dialog"
          loading="lazy"
          decoding="async"
          style="
            width:100%;
            height:100%;
            object-fit:cover;
            display:block;
            border-radius:inherit;
          "
          onerror="this.parentElement.innerHTML='<div class=ph>ছবি লোড হয়নি</div>';"
        >
      `;

    } else {

      // imageUrl না থাকলে placeholder
      item.innerHTML = `
        <div class="ph">
          ${escapeHtml(g.caption || 'ছবি নেই')}
        </div>
      `;
    }


    wrap.appendChild(item);

  });
}


// ---------- AFFILIATES ----------
function renderAffiliates(docs) {

  const wrap = document.getElementById('affiliatesGrid');

  if (!wrap) return;

  wrap.innerHTML = '';

  // On the homepage, don't show an empty section at all.
  const affiliatesSection = document.getElementById('affiliates');

  if (docs.length === 0) {
    if (affiliatesSection && !document.body.classList.contains('subpage')) affiliatesSection.hidden = true;
    wrap.innerHTML = '<div class="empty-note">এখনো কোনো অঙ্গসংগঠন যোগ করা হয়নি।</div>';
    return;
  }

  if (affiliatesSection) affiliatesSection.hidden = false;


  docs.forEach(d => {

    const a = d.data();
    const affiliateNameKey = String(a.name || '').replace(/[\s_-]/g, '');
    const isJananiNatyaGoshthi = affiliateNameKey === 'জননীনাট্যগোষ্ঠী';
    const affiliateLogoUrl = isJananiNatyaGoshthi
      ? 'image/জননী_নাট্যগোষ্ঠী.jpg'
      : a.logoUrl;


    const iconHtml = affiliateLogoUrl
      ? `
        <img
          class="aff-logo-img"
          src="${escapeAttr(affiliateLogoUrl)}"
          alt="${escapeAttr(a.name || '')}"
          style="${isJananiNatyaGoshthi ? 'width:100%;height:100%;object-fit:cover;' : 'max-width:100%;height:auto;'}"
        >
      `
      : escapeHtml(a.icon || '🏛️');


    const safeAffiliateLink = isSafeUrl(a.link, ['http:', 'https:']);
    const linkHtml = safeAffiliateLink
      ? `
        <a
          class="aff-link"
          href="${escapeAttr(String(a.link).trim())}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ওয়েবসাইট দেখুন →
        </a>
      `
      : '';


    const card = document.createElement('div');

    card.className = 'aff-card';


    card.innerHTML = `
      <div class="aff-icon${isJananiNatyaGoshthi ? ' aff-icon-org-logo' : ''}">
        ${iconHtml}
      </div>

      <h3>
        ${escapeHtml(a.name || '')}
      </h3>

      <p>
        ${escapeHtml(a.desc || '')}
      </p>

      ${linkHtml}
    `;


    wrap.appendChild(card);

  });
}


// ---------- EVENTS ----------
function renderEvents(docs) {

  const wrap = document.getElementById('eventsGrid');

  if (!wrap) return;

  wrap.innerHTML = '';

  if (docs.length === 0) {
    wrap.innerHTML = '<div class="empty-note">এখনো কোনো অনুষ্ঠান যোগ করা হয়নি।</div>';
    return;
  }

  docs.forEach(d => {

    const ev = d.data();

    const card = document.createElement('div');
    card.className = 'ev-card';

    card.innerHTML = `
      <div class="ev-icon">${escapeHtml(ev.icon || '🎉')}</div>
      <h3>${escapeHtml(ev.title || '')}</h3>
      <p>${escapeHtml(ev.desc || '')}</p>
    `;

    wrap.appendChild(card);
  });
}


// ---------- ABOUT ----------
function renderAbout(about) {

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element && value !== undefined) element.textContent = value;
  };

  setText('aboutHeading', about.heading);
  setText('aboutStat1Num', about.stat1Num);
  setText('aboutStat1Label', about.stat1Label);
  setText('aboutStat2Num', about.stat2Num);
  setText('aboutStat2Label', about.stat2Label);
  setText('aboutStat3Num', about.stat3Num);
  setText('aboutStat3Label', about.stat3Label);

  const wrap = document.getElementById('aboutText');
  if (!wrap) return;

  const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs : [];

  if (paragraphs.length === 0) {
    wrap.innerHTML = '<p class="empty-note">এখনো বিবরণ যোগ করা হয়নি।</p>';
    return;
  }

  wrap.innerHTML = paragraphs
    .map(p => `<p>${escapeHtml(p)}</p>`)
    .join('');
}


// ---------- PAGE HEADINGS ----------
function renderPageHeadings(data) {
  const keys = ['about', 'schedule', 'events', 'gallery', 'committee', 'advisors',
    'generalMembers', 'affiliates', 'donation', 'notice', 'location', 'contact'];

  const setText = (id, value) => {
    const element = document.getElementById(id);
    if (element && value !== undefined) element.textContent = value;
  };

  keys.forEach(key => {
    setText('ph-eyebrow-' + key, data['eyebrow_' + key]);
    setText('ph-title-' + key, data['title_' + key]);
    setText('ph-sub-' + key, data['sub_' + key]);
  });
}


// =========================================================
// HELPERS
// =========================================================

(function setFooterYearImmediately() {
  const el = document.getElementById('footerYear');
  if (el) el.textContent = new Date().getFullYear();
})();

function escapeHtml(str) {

  const d = document.createElement('div');

  d.textContent = str ?? '';

  return d.innerHTML;
}


function escapeAttr(str) {

  return String(str ?? '')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


// =========================================================
// SORT
// =========================================================

function sortByOrder(docs) {

  return docs.slice().sort((a, b) => {

    const oa = Number(a.data().order);
    const ob = Number(b.data().order);

    return (
      (isNaN(oa) ? 0 : oa) -
      (isNaN(ob) ? 0 : ob)
    );

  });
}


// ---------- LOAD-ERROR FALLBACK ----------
// If a listener fails (offline, blocked, bad Firestore rules) the
// "লোড হচ্ছে..." placeholder used to stay forever. Replace only that
// placeholder — never real content — with a friendly retry note.
const LOADING_CONTAINERS = [
  'timeline', 'eventsGrid', 'masonryGrid', 'membersGrid',
  'advisorsGrid', 'generalMembersGrid', 'noticeList'
];

function showLoadError(containerId) {
  const el = document.getElementById(containerId);
  if (!el || el.children.length !== 1) return;
  const note = el.querySelector('.empty-note');
  if (!note || !/লোড হচ্ছে/.test(note.textContent)) return;
  note.classList.add('is-error');
  note.innerHTML = 'তথ্য এই মুহূর্তে লোড করা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে ' +
    '<button type="button" class="retry-link" onclick="location.reload()">আবার চেষ্টা করুন</button>';
}

// Safety net, independent of Firebase: if nothing arrived after 12s
// (SDK blocked, very slow network) turn the placeholders into a retry note.
setTimeout(() => {
  if (typeof db === 'undefined') {
    setDataStatus('লাইভ ডেটা লোড হয়নি, static content দেখানো হচ্ছে।', true);
  }
  LOADING_CONTAINERS.forEach(showLoadError);
}, 12000);

// =========================================================
// LOAD FIREBASE DATA
// =========================================================

async function loadPublicData() {
  if (typeof db === 'undefined') {
    window.addEventListener('firebaseReady', loadPublicData, { once: true });
    return;
  }

  const hasTarget = id => document.getElementById(id) !== null;

  // ---------- SITE SETTINGS ----------
  db.collection('siteSettings').limit(1).onSnapshot(
    snap => {
      if (!snap.empty) applySiteSettings(snap.docs[0].data());
      setDataStatus('', false);
    },
    e => {
      console.warn('Site settings listener failed. Static content kept:', e);
      setDataStatus('লাইভ ডেটা লোড হয়নি, static content দেখানো হচ্ছে।', true);
    }
  );


  // ---------- NOTICES ----------
  if (hasTarget('noticeList')) try {
    db.collection('notices').onSnapshot(
      snap => renderNotices(sortByOrder(snap.docs)),
      e => { console.warn('Notices listener failed:', e); showLoadError('noticeList'); }
    );
  } catch (e) {
    console.warn('Notices listener setup failed:', e);
  }


  // ---------- SCHEDULE ----------
  if (hasTarget('timeline')) db.collection('schedule').onSnapshot(
    snap => renderSchedule(sortByOrder(snap.docs)),
    e => { console.warn('Schedule listener failed:', e); showLoadError('timeline'); }
  );


  // ---------- COMMITTEE MEMBERS ----------
  if (hasTarget('membersGrid')) db.collection('members').where('group', '==', 'committee').onSnapshot(
    snap => renderMembers('membersGrid', sortByOrder(snap.docs)),
    e => { console.warn('Committee members listener failed:', e); showLoadError('membersGrid'); }
  );


  // ---------- ADVISORS ----------
  if (hasTarget('advisorsGrid')) db.collection('members').where('group', '==', 'advisor').onSnapshot(
    snap => renderMembers('advisorsGrid', sortByOrder(snap.docs)),
    e => { console.warn('Advisor listener failed:', e); showLoadError('advisorsGrid'); }
  );


  // ---------- TICKER ----------
  if (hasTarget('tickerTrack')) db.collection('ticker').onSnapshot(
    snap => renderTicker(sortByOrder(snap.docs)),
    e => console.warn('Ticker listener failed. Static ticker kept:', e)
  );


  // ---------- GENERAL MEMBERS ----------
  if (hasTarget('generalMembersGrid')) db.collection('members').where('group', '==', 'general').onSnapshot(
    snap => renderMembers('generalMembersGrid', sortByOrder(snap.docs)),
    e => { console.warn('General members listener failed:', e); showLoadError('generalMembersGrid'); }
  );


  // =======================================================
  // GALLERY
  // =======================================================
  //
  // IMPORTANT:
  // Gallery Firebase থেকে load হবে।
  // কিন্তু Firestore gallery EMPTY হলে
  // index.html-এর static images থাকবে।
  //
  // =======================================================

  if (hasTarget('masonryGrid')) db.collection('gallery').onSnapshot(
    snap => renderGallery(sortByOrder(snap.docs)),
    e => { console.warn('Gallery listener failed:', e); showLoadError('masonryGrid'); }
  );


  // ---------- AFFILIATES ----------
  if (hasTarget('affiliatesGrid')) db.collection('affiliates').onSnapshot(
    snap => renderAffiliates(sortByOrder(snap.docs)),
    e => console.warn('Affiliates listener failed:', e)
  );


  // ---------- EVENTS ----------
  if (hasTarget('eventsGrid')) db.collection('events').onSnapshot(
    snap => renderEvents(sortByOrder(snap.docs)),
    e => { console.warn('Events listener failed:', e); showLoadError('eventsGrid'); }
  );


  // ---------- ABOUT ----------
  if (hasTarget('aboutText')) db.collection('about').limit(1).onSnapshot(
    snap => renderAbout(snap.empty ? {} : snap.docs[0].data()),
    e => console.warn('About listener failed:', e)
  );


  // ---------- PAGE HEADINGS ----------
  db.collection('pageHeadings').limit(1).onSnapshot(
    snap => renderPageHeadings(snap.empty ? {} : snap.docs[0].data()),
    e => console.warn('Page headings listener failed:', e)
  );

}


// =========================================================
// START
// =========================================================

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadPublicData, { once: true });
} else {
  loadPublicData();
}
