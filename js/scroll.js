/* ─── I2C_ESPirits — Scroll Engine ──────────────────────────────── */

'use strict';

/* ─── 1. IMAGE LOAD: show photo, hide placeholder ──────────────── */
document.querySelectorAll('.scene-img').forEach(img => {
  const load = () => img.classList.add('loaded');
  if (img.complete && img.naturalWidth) load();
  else img.addEventListener('load', load);
  img.addEventListener('error', () => img.style.display = 'none');
});

/* ─── 2. STICKY SCROLL ENGINE ───────────────────────────────────── */
/*
  Both the Problem section and Hardware section use this pattern:
  - Outer wrapper is tall (slides * 120vh)
  - Inner wrapper is sticky (height: 100vh)
  - Scroll progress through the outer drives which slide is active
*/

function initStickySection(outerId, innerId, slideSelector, dotsId) {
  const outer  = document.getElementById(outerId);
  const slides = document.querySelectorAll(`#${innerId} ${slideSelector}`);
  const dots   = document.querySelectorAll(`#${dotsId} .dot`);
  if (!outer || !slides.length) return;

  const n = slides.length;
  outer.style.height = (n * 120 + 40) + 'vh';  // extra buffer

  // Show first slide immediately
  slides[0].classList.add('active');

  let activeIndex = 0;

  function setSlide(i) {
    if (i === activeIndex) return;
    slides[activeIndex].classList.remove('active');
    dots[activeIndex]?.classList.remove('dot--active');
    activeIndex = i;
    slides[activeIndex].classList.add('active');
    dots[activeIndex]?.classList.add('dot--active');
  }

  function update() {
    const rect     = outer.getBoundingClientRect();
    const scrolled = -rect.top;                           // px scrolled into section
    const total    = outer.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, scrolled / total));
    const raw      = progress * n;
    const idx      = Math.min(n - 1, Math.floor(raw));
    setSlide(idx);
  }

  // Passive scroll listener
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ─── 3. INIT BOTH STICKY SECTIONS ─────────────────────────────── */
initStickySection('problem-outer', 'problem-outer', '.prob-slide', 'prob-dots');
initStickySection('hw-outer',      'hw-outer',      '.hw-slide',   'hw-dots');

/* ─── 4. REVEAL ON SCROLL (IntersectionObserver) ───────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
);

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = (i % 4) * 0.1 + 's';
  revealObserver.observe(el);
});

/* ─── 5. STAT COUNTER ───────────────────────────────────────────── */
function animateCount(el, target, duration = 1200) {
  const start = performance.now();
  const update = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const ease = 1 - Math.pow(1 - t, 3);          // ease-out cubic
    el.textContent = Math.round(ease * target);
    if (t < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      animateCount(el, target);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll('.stat-n[data-target]').forEach(el => {
  counterObserver.observe(el);
});

/* ─── 6. SCROLL-CUE FADE ────────────────────────────────────────── */
const cue = document.querySelector('.scroll-cue');
if (cue) {
  window.addEventListener('scroll', () => {
    cue.style.opacity = window.scrollY > 80 ? '0' : '1';
  }, { passive: true });
}

/* ─── 7. STAGGERED TEAM + HOW-STEP REVEALS ─────────────────────── */
document.querySelectorAll('.team-grid .member').forEach((el, i) => {
  el.style.transitionDelay = i * 0.12 + 's';
});
document.querySelectorAll('.how-step').forEach((el, i) => {
  el.style.transitionDelay = i * 0.1 + 's';
});
