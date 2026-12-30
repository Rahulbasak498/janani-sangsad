const navigationMarkup = `
  <nav class="nav scrolled" id="nav">
    <div class="container">
      <a class="brand" href="index.html" aria-label="জননী সংসদ হোম পেজ">
        <div class="brand-mark"><img src="image/Puja%20Logo.png" alt=""></div>
        <div class="brand-name"><span id="navBrandName">জননী সংসদ</span><small><span id="navTagline">প্রতিষ্ঠা ১৯৭৪</span></small></div>
      </a>
      <button class="nav-burger" id="navBurger" aria-label="মেনু খুলুন" aria-controls="navLinks" aria-expanded="false" type="button"><span></span><span></span><span></span></button>
      <div class="nav-links" id="navLinks">
        <a href="index.html" data-i18n="home">হোম</a>
        <a href="about.html" data-i18n="about">আমাদের সম্পর্কে</a>
        <a href="schedule.html" data-i18n="schedule">পূজার সময়সূচি</a>
        <a href="events.html" data-i18n="events">অনুষ্ঠান</a>
        <a href="gallery.html" data-i18n="gallery">গ্যালারি</a>
        <div class="nav-dropdown">
          <button class="nav-dropdown-btn" type="button" aria-expanded="false" data-i18n="committee">কমিটি <span class="caret">▾</span></button>
          <div class="nav-dropdown-menu">
            <a href="members.html">কার্যকরী সদস্যবৃন্দ</a>
            <a href="advisors.html">উপদেষ্টা</a>
            <a href="general-members.html">সাধারণ সদস্যবৃন্দ</a>
            <a href="affiliates.html" data-i18n="affiliates">অঙ্গসংগঠন</a>
          </div>
        </div>
        <a href="notice.html" data-i18n="notice">নোটিশ</a>
        <a class="nav-login-link" href="admin.html">লগইন</a>
      </div>
    </div>
  </nav>`;

document.getElementById('pageNav').innerHTML = navigationMarkup;
if (!window.__pageTransitionLoaded && !document.querySelector('script[src="page-transition.js"]')) {
  const transitionScript = document.createElement('script');
  transitionScript.src = 'page-transition.js';
  document.body.appendChild(transitionScript);
}
const pageSection = document.body.dataset.section;

async function loadSectionPage() {
  const target = document.getElementById('pageContent');
  try {
    const response = await fetch('index.html');
    if (!response.ok) throw new Error('Source page unavailable');
    const sourceDocument = new DOMParser().parseFromString(await response.text(), 'text/html');
    const sections = pageSection
      .split(',')
      .map(sectionId => sourceDocument.getElementById(sectionId.trim()))
      .filter(Boolean);
    if (!sections.length) throw new Error('Section unavailable');
    target.replaceChildren(...sections.map(section => document.importNode(section, true)));
    if (window.location.hash) {
      let anchorId = '';
      try { anchorId = decodeURIComponent(window.location.hash.slice(1)); } catch (_) { anchorId = window.location.hash.slice(1); }
      requestAnimationFrame(() => document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
    const pageHeading = target.querySelector('.section-title');
    if (pageHeading && pageHeading.tagName !== 'H1') {
      const heading = document.createElement('h1');
      for (const attribute of pageHeading.attributes) heading.setAttribute(attribute.name, attribute.value);
      heading.innerHTML = pageHeading.innerHTML;
      pageHeading.replaceWith(heading);
    }
    // Sections that the homepage hides while empty (e.g. অঙ্গসংগঠন) still get their own page.
    target.querySelectorAll('section[hidden]').forEach(section => { section.hidden = false; });

    if (pageSection.split(',').map(sectionId => sectionId.trim()).includes('gallery')) {
      const lightbox = document.createElement('div');
      lightbox.className = 'gallery-lightbox';
      lightbox.id = 'galleryLightbox';
      lightbox.setAttribute('aria-hidden', 'true');
      lightbox.innerHTML = `
        <button type="button" class="lightbox-nav lightbox-prev" id="lightboxPrev" aria-label="আগের ছবি">‹</button>
        <button type="button" class="lightbox-close" id="lightboxClose" aria-label="ছবি বন্ধ করুন">×</button>
        <img id="lightboxImage" alt="">
        <button type="button" class="lightbox-nav lightbox-next" id="lightboxNext" aria-label="পরের ছবি">›</button>
      `;
      document.body.appendChild(lightbox);
    }

    const scrollTop = document.createElement('button');
    scrollTop.type = 'button';
    scrollTop.className = 'scroll-top-btn';
    scrollTop.id = 'scrollTopBtn';
    scrollTop.setAttribute('aria-label', 'উপরে যান');
    scrollTop.textContent = '↑';
    document.body.appendChild(scrollTop);
    window.dispatchEvent(new Event('sectionPageLoaded'));
  } catch (error) {
    target.innerHTML = '<section><div class="container"><h2 class="section-title">এই পেজটি লোড করা যায়নি</h2><p class="section-sub">অনুগ্রহ করে আবার চেষ্টা করুন।</p></div></section>';
    console.error('Section page failed to load:', error);
    return;
  }

  try {
    await loadScript('script.js');
    await loadScript('render.js?v=5');
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
    await loadScript('firebase-config.js');
  } catch (error) {
    console.error('Live section data failed to load:', error);
    const message = 'লাইভ ডেটা লোড হয়নি, static content দেখানো হচ্ছে।';
    if (typeof setDataStatus === 'function') {
      setDataStatus(message, true);
    } else {
      const status = document.getElementById('dataStatus');
      if (status) {
        status.textContent = message;
        status.classList.add('visible');
      }
    }
  }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

loadSectionPage();
