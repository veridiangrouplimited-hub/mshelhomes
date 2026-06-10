/* ================================================================
   MSHEL HOMES — script.js  v2.0
   Scroll reveal · Parallax · Counter · Testimonials · FAQ · Forms
================================================================ */
'use strict';

/* ── 1. PROGRESS BAR ── */
const pgbar = document.getElementById('pgbar');
window.addEventListener('scroll', () => {
  if (!pgbar) return;
  const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
  pgbar.style.width = Math.min(pct, 100) + '%';
}, { passive: true });

/* ── 2. NAVBAR ── */
const navbar = document.getElementById('navbar');
function updateNav() {
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.classList.remove('transparent');
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.add('transparent');
    navbar.classList.remove('scrolled');
  }
}
window.addEventListener('scroll', updateNav, { passive: true });
updateNav();

/* ── 3. SCROLL SPY ── */
const sections  = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-link');
const spyObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      navLinks.forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id);
      });
    }
  });
}, { rootMargin: '-40% 0px -50% 0px' });
sections.forEach(s => spyObs.observe(s));

/* ── 4. SCROLL REVEAL ── */
const reveals = document.querySelectorAll('[data-reveal]');
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      revObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
reveals.forEach(el => revObs.observe(el));

/* ── 5. PARALLAX HERO ── */
const heroBg = document.getElementById('heroBg');
window.addEventListener('scroll', () => {
  if (!heroBg) return;
  heroBg.style.transform = `translateY(${window.scrollY * 0.35}px)`;
}, { passive: true });

/* ── 6. COUNTER ANIMATION ── */
function animateCount(el) {
  const target  = parseInt(el.dataset.count, 10);
  const suf     = el.dataset.suf  || '';
  const pre     = el.dataset.pre  || '';
  const dur     = 2000;
  const step    = 16;
  const inc     = target / (dur / step);
  let cur       = 0;
  const t = setInterval(() => {
    cur += inc;
    if (cur >= target) { cur = target; clearInterval(t); }
    el.textContent = pre + Math.floor(cur).toLocaleString() + suf;
  }, step);
}

const countEls = document.querySelectorAll('[data-count]');
const countObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCount(e.target);
      countObs.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
countEls.forEach(el => countObs.observe(el));

/* ── 7. MOBILE NAV ── */
const hamburger  = document.getElementById('hamburger');
const mobNav     = document.getElementById('mobNav');
const mobOverlay = document.getElementById('mobOverlay');
const mobClose   = document.getElementById('mobClose');

function openMob() {
  mobNav.classList.add('open');
  mobOverlay.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}
function closeMob() {
  mobNav.classList.remove('open');
  mobOverlay.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}
function toggleSub(id) {
  const sub  = document.getElementById(id);
  const item = sub.closest('.mob-item');
  const isOpen = item.classList.contains('open');
  document.querySelectorAll('.mob-item.open').forEach(i => i.classList.remove('open'));
  if (!isOpen) item.classList.add('open');
}

if (hamburger)  hamburger.addEventListener('click', openMob);
if (mobClose)   mobClose.addEventListener('click', closeMob);
if (mobOverlay) mobOverlay.addEventListener('click', closeMob);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMob(); });

/* ── 8. FAQ ACCORDION — height-based, no max-height tricks ── */
document.querySelectorAll('.faq-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const item   = trigger.closest('.faq-item');
    const body   = item.querySelector('.faq-body');
    const inner  = item.querySelector('.faq-inner');
    const isOpen = item.classList.contains('open');

    // Close all open items
    document.querySelectorAll('.faq-item.open').forEach(openItem => {
      openItem.classList.remove('open');
      openItem.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
      openItem.querySelector('.faq-body').style.height = '0px';
    });

    // Open clicked if it was closed
    if (!isOpen) {
      item.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      // Set explicit pixel height for smooth animation
      body.style.height = inner.offsetHeight + 'px';
    }
  });

  // Keyboard support
  trigger.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger.click(); }
  });
});

/* ── 9. TESTIMONIALS SLIDER ── */
(function initSlider() {
  const track    = document.getElementById('testTrack');
  const viewport = document.getElementById('testViewport');
  const dotsWrap = document.getElementById('testDots');
  const prevBtn  = document.getElementById('testPrev');
  const nextBtn  = document.getElementById('testNext');
  if (!track) return;

  const cards    = Array.from(track.querySelectorAll('.test-card'));
  let current    = 0;
  let perView    = calcPer();
  let total      = Math.ceil(cards.length / perView);
  let autoTimer  = null;

  function calcPer() {
    return window.innerWidth < 680 ? 1 : window.innerWidth < 992 ? 2 : 3;
  }

  function getCardWidth() {
    if (!cards[0]) return 0;
    return cards[0].getBoundingClientRect().width + 24; // 24 = gap
  }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const d = document.createElement('span');
      d.className = 'test-dot' + (i === current ? ' on' : '');
      d.setAttribute('aria-label', 'Slide ' + (i + 1));
      d.addEventListener('click', () => { stop(); go(i); start(); });
      dotsWrap.appendChild(d);
    }
  }

  function updateDots() {
    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.test-dot').forEach((d, i) => d.classList.toggle('on', i === current));
  }

  function go(idx) {
    current = Math.max(0, Math.min(idx, total - 1));
    const offset = current * perView * getCardWidth();
    track.style.transform = `translateX(-${offset}px)`;
    updateDots();
  }

  function start() {
    stop();
    autoTimer = setInterval(() => go((current + 1) % total), 5200);
  }
  function stop() { clearInterval(autoTimer); }

  if (prevBtn) prevBtn.addEventListener('click', () => { stop(); go(current - 1 < 0 ? total - 1 : current - 1); start(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { stop(); go((current + 1) % total); start(); });

  // Rebuild on resize
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newPer = calcPer();
      if (newPer !== perView) {
        perView = newPer;
        total   = Math.ceil(cards.length / perView);
        current = 0;
        buildDots();
        go(0);
      }
    }, 200);
  });

  // Touch swipe
  let touchStartX = 0;
  viewport.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; stop(); }, { passive: true });
  viewport.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 48) go(diff > 0 ? (current + 1) % total : (current - 1 < 0 ? total - 1 : current - 1));
    start();
  });

  buildDots();
  start();

  track.addEventListener('mouseenter', stop);
  track.addEventListener('mouseleave', start);
})();

/* ── 10. SCROLL TO TOP ── */
const scrollTopBtn = document.getElementById('scroll-top');
window.addEventListener('scroll', () => {
  scrollTopBtn?.classList.toggle('show', window.scrollY > 500);
}, { passive: true });
if (scrollTopBtn) scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ── 11. SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 76;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── 12. SEARCH ── */
function doSearch() {
  const type    = document.getElementById('s-type')?.value;
  const loc     = document.getElementById('s-loc')?.value;
  const budget  = document.getElementById('s-budget')?.value;
  const kw      = document.getElementById('s-kw')?.value?.trim();
  const parts   = [type, loc, budget, kw].filter(Boolean);
  if (!parts.length) { alert('Please enter at least one search criterion.'); return; }

  const propSec = document.getElementById('properties');
  if (propSec) {
    const navH = 76;
    window.scrollTo({ top: propSec.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
  }

  // Remove old feedback
  document.getElementById('search-msg')?.remove();
  const msg = document.createElement('p');
  msg.id = 'search-msg';
  msg.style.cssText = 'text-align:center;color:var(--navy);font-weight:600;margin-top:14px;font-size:.9rem';
  msg.textContent = `Showing results for: "${parts.join(' · ')}"`;
  document.querySelector('.search-card')?.after(msg);
  setTimeout(() => msg.remove(), 5000);
}

/* ── 13. INSPECTION FORM ── */
function submitForm(e) {
  e.preventDefault();
  const fname = document.getElementById('fname')?.value.trim();
  const lname = document.getElementById('lname')?.value.trim();
  const email = document.getElementById('email')?.value.trim();
  const phone = document.getElementById('phone')?.value.trim();
  const fb    = document.getElementById('form-feedback');

  if (!fname)                              return showFb(fb, 'First name is required.', false);
  if (!lname)                              return showFb(fb, 'Last name is required.', false);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showFb(fb, 'A valid email address is required.', false);
  if (!phone)                              return showFb(fb, 'Phone number is required.', false);

  const btn = e.target;
  btn.disabled = true;
  btn.textContent = 'Submitting…';

  setTimeout(() => {
    btn.disabled = false;
    btn.textContent = 'Submit Inspection Request →';
    showFb(fb, '✅ Thank you! A Mshel Homes consultant will contact you within 24 hours.', true);
    ['fname','lname','email','phone','msg'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    const pint = document.getElementById('pint');
    if (pint) pint.value = '';
  }, 1400);
}

function showFb(el, text, ok) {
  if (!el) return;
  el.style.display     = 'block';
  el.style.color       = ok ? '#166534' : '#991b1b';
  el.style.background  = ok ? '#dcfce7' : '#fee2e2';
  el.textContent       = text;
  setTimeout(() => { el.style.display = 'none'; }, 8000);
}

/* ── 14. FOOTER YEAR ── */
const yr = document.getElementById('yr');
if (yr) yr.textContent = new Date().getFullYear();

/* ── 15. LAZY IMG FALLBACK ── */
document.querySelectorAll('img[loading="lazy"]').forEach(img => {
  img.addEventListener('error', function() {
    this.src = 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800';
    this.alt = 'Mshel Homes property';
  });
});
