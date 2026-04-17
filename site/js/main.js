/* ================================================================
   PRECISION WINDOW CLEANING — main.js
   Handles: Navigation, GSAP ScrollTrigger animations,
            stat counters, before/after slider, form UX
   ================================================================ */

'use strict';

// ----------------------------------------------------------------
// UTILITIES
// ----------------------------------------------------------------
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// Detect reduced motion preference
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----------------------------------------------------------------
// NAVIGATION: sticky + mobile toggle
// ----------------------------------------------------------------
function initNav() {
  const header     = qs('#nav');
  const toggle     = qs('.nav-toggle');
  const mobileMenu = qs('#mobile-menu');

  if (!header) return;

  // Sticky class on scroll
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 60);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // Run once on load

  // Mobile menu toggle
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', isOpen);
      mobileMenu.setAttribute('aria-hidden', !isOpen);
    });

    // Close on link click
    qsa('a', mobileMenu).forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
      });
    });
  }
}

// ----------------------------------------------------------------
// GSAP — HERO PARALLAX ONLY (opacity never touched)
// ----------------------------------------------------------------
function initAnimations() {
  if (prefersReducedMotion || typeof gsap === 'undefined') return;
  if (!qs('.hero-bg')) return;

  gsap.registerPlugin(ScrollTrigger);
  gsap.to('.hero-bg', {
    yPercent: 20,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
}

// ----------------------------------------------------------------
// GSAP — PROOF BAR COUNTERS (gsap.to is safe — animates TO target)
// ----------------------------------------------------------------
function initCounters() {
  if (prefersReducedMotion || typeof gsap === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  qsa('.proof-number').forEach(el => {
    const target = parseInt(el.dataset.count, 10);
    gsap.to(el, {
      textContent: target,
      duration: 1.5,
      ease: 'power1.out',
      snap: { textContent: 1 },
      scrollTrigger: {
        trigger: '.proof-bar',
        start: 'top 90%',
        toggleActions: 'play none none none',
      },
    });
  });
}

// ----------------------------------------------------------------
// INTERSECTION OBSERVER — all scroll-reveal animations
// Safe: elements are always visible by default. JS only adds the
// animation after confirming the observer is ready to fire.
// ----------------------------------------------------------------
function initScrollReveal() {
  if (prefersReducedMotion) return;

  // Groups: each group shares a trigger element and stagger delay
  const groups = [
    { selector: '.service-card',     stagger: 0.12 },
    { selector: '.why-card',         stagger: 0.12 },
    { selector: '.testimonial-card', stagger: 0.15 },
    { selector: '.areas-grid li',    stagger: 0.06 },
  ];

  // Single elements that fade in individually
  const singles = [
    '.ba-slider-wrapper',
    '.cta-text',
    '.quote-form',
  ];

  const observerOpts = { threshold: 0.1, rootMargin: '0px 0px -30px 0px' };

  const reveal = (el, delay = 0) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = `opacity 0.55s ${delay}s ease, transform 0.55s ${delay}s ease`;

    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        obs.disconnect();
      }
    }, observerOpts);
    obs.observe(el);
  };

  // Staggered groups
  groups.forEach(({ selector, stagger }) => {
    qsa(selector).forEach((el, i) => reveal(el, i * stagger));
  });

  // Singles
  singles.forEach(selector => {
    const el = qs(selector);
    if (el) reveal(el);
  });
}

// ----------------------------------------------------------------
// BEFORE / AFTER SLIDER
// ----------------------------------------------------------------
function initBeforeAfter() {
  const slider = qs('#ba-slider');
  if (!slider) return;

  const after = qs('.ba-after', slider);
  const handle = qs('.ba-handle', slider);
  let isDragging = false;

  const setPosition = (clientX) => {
    const rect = slider.getBoundingClientRect();
    let pct = ((clientX - rect.left) / rect.width) * 100;
    pct = Math.max(2, Math.min(98, pct));

    after.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
    handle.style.left = `${pct}%`;
    handle.setAttribute('aria-valuenow', Math.round(pct));
  };

  // Mouse events
  slider.addEventListener('mousedown', (e) => {
    isDragging = true;
    setPosition(e.clientX);
  });
  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    setPosition(e.clientX);
  });
  window.addEventListener('mouseup', () => { isDragging = false; });

  // Touch events
  slider.addEventListener('touchstart', (e) => {
    isDragging = true;
    setPosition(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    setPosition(e.touches[0].clientX);
  }, { passive: true });
  window.addEventListener('touchend', () => { isDragging = false; });

  // Keyboard accessibility
  handle.addEventListener('keydown', (e) => {
    const rect = slider.getBoundingClientRect();
    const current = parseFloat(handle.style.left || '50');
    const step = 5;
    if (e.key === 'ArrowLeft')  setPosition(rect.left + ((current - step) / 100) * rect.width);
    if (e.key === 'ArrowRight') setPosition(rect.left + ((current + step) / 100) * rect.width);
  });
}

// ----------------------------------------------------------------
// QUOTE FORM — basic client-side validation
// ----------------------------------------------------------------
function initForm() {
  const form = qs('#quote-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const required = qsa('[required]', form);
    let valid = true;

    required.forEach(field => {
      const val = field.value.trim();
      if (!val) {
        valid = false;
        field.style.borderColor = '#E53E3E';
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.style.borderColor = '';
        field.removeAttribute('aria-invalid');
      }
    });

    if (!valid) {
      // Focus first invalid field
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // TODO: Wire to form backend (Formspree, Netlify Forms, etc.)
    // Example: fetch('/api/contact', { method: 'POST', body: new FormData(form) })

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = 'Sending…';
    btn.disabled = true;

    // Simulate submission (remove this timeout when wired to real backend)
    setTimeout(() => {
      btn.textContent = '✓ Request Sent! We\'ll be in touch soon.';
      btn.style.background = '#2F855A';
      form.reset();
    }, 1000);
  });

  // Remove error state on input
  qsa('[required]', form).forEach(field => {
    field.addEventListener('input', () => {
      field.style.borderColor = '';
      field.removeAttribute('aria-invalid');
    });
  });
}

// ----------------------------------------------------------------
// FOOTER YEAR
// ----------------------------------------------------------------
function setYear() {
  const el = qs('#year');
  if (el) el.textContent = new Date().getFullYear();
}

// ----------------------------------------------------------------
// INIT
// ----------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initBeforeAfter();
  initForm();
  setYear();
  initScrollReveal(); // runs immediately — no GSAP dependency
});

// GSAP loads with defer — init after window load to ensure it's available
window.addEventListener('load', () => {
  initAnimations(); // hero parallax (GSAP only, opacity never touched)
  initCounters();   // proof bar counters (gsap.to only — safe)
});
