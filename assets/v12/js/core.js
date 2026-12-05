/* =========================================================================
   v12 core — shared runtime used by every module.
   gsap, ScrollTrigger and Lenis are UMD globals loaded with <script defer>.
   ========================================================================= */

export const gsap = window.gsap;
export const ScrollTrigger = window.ScrollTrigger;
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const isMobile = () => window.matchMedia('(max-width: 767px)').matches;
export const lowPower = isMobile() || (navigator.hardwareConcurrency || 8) <= 4;

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

/* ---------- Smooth scroll ---------- */
export let lenis = null;

export function initSmoothScroll() {
  if (reducedMotion || !window.Lenis || !finePointer) return null;
  lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
  lenis.on('scroll', () => ScrollTrigger && ScrollTrigger.update());
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

/** Scroll to an element or selector, respecting Lenis + fixed nav. */
export function scrollToTarget(target, offset = -80) {
  const el = typeof target === 'string' ? $(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset });
  else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: reducedMotion ? 'auto' : 'smooth' });
}

/** Same-page anchor links use scrollToTarget. */
export function initAnchors() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = document.getElementById(id.slice(1));
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el, id === '#top' ? 0 : -80);
    history.replaceState(null, '', id);
  });
}

/* ---------- Reveal on scroll ----------
   [data-reveal]            rise + fade
   [data-reveal="fade"]     fade only
   [data-reveal="mask"]     clip-path wipe up (images)
   data-delay="120"         extra delay in ms
   Siblings revealed in the same frame are staggered 80ms. */
export function initReveals(root = document) {
  const els = $$('[data-reveal]:not(.is-in)', root);
  if (reducedMotion || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.style.setProperty('--d', `${(Number(el.dataset.delay) || 0) + i++ * 80}ms`);
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  els.forEach((el) => io.observe(el));
}

/* ---------- Split headings ----------
   <h2 data-split>…</h2> → words wrapped in masks, risen on enter.
   Keeps child elements (e.g. <span class="grad-text">) intact as one word group. */
export function splitWords(el) {
  if (el.dataset.splitDone) return $$('.split-word', el);
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const mask = document.createElement('span'); mask.className = 'split-line'; mask.style.display = 'inline-block';
          const w = document.createElement('span'); w.className = 'split-word'; w.textContent = part;
          mask.append(w); frag.append(mask);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        if (child.children.length || child.classList.contains('grad-text')) {
          const mask = document.createElement('span'); mask.className = 'split-line'; mask.style.display = 'inline-block';
          child.classList.add('split-word'); child.replaceWith(mask); mask.append(child);
        } else walk(child);
      }
    });
  };
  walk(el);
  el.dataset.splitDone = '1';
  return $$('.split-word', el);
}

export function initSplitHeadings(root = document) {
  $$('[data-split]', root).forEach((el) => {
    if (reducedMotion || !gsap) return;
    const words = splitWords(el);
    gsap.set(words, { yPercent: 110 });
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.05 }),
    });
  });
}

/* ---------- Countdowns ----------
   <span data-countdown="2026-12-06T14:00:00+05:00" data-format="dhms|compact" data-done="Enrolment open">
     optional children [data-d] [data-h] [data-m] [data-s]; otherwise text is written. */
export function initCountdowns(root = document) {
  const els = $$('[data-countdown]', root);
  if (!els.length) return;
  const pad = (n) => String(n).padStart(2, '0');
  const tick = () => {
    const now = Date.now();
    els.forEach((el) => {
      const ms = new Date(el.dataset.countdown).getTime() - now;
      if (ms <= 0) { el.textContent = el.dataset.done || 'Enrolment open'; el.classList.add('is-done'); return; }
      const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
      const parts = { d, h, m, s };
      if (el.querySelector('[data-d]')) {
        Object.entries(parts).forEach(([k, v]) => { const n = el.querySelector(`[data-${k}]`); if (n) n.textContent = pad(v); });
      } else {
        el.textContent = el.dataset.format === 'compact' ? `${d}d ${pad(h)}h ${pad(m)}m` : `${d}d ${pad(h)}h ${pad(m)}m ${pad(s)}s`;
      }
    });
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- Count-up numbers ----------
   <b data-count="10000" data-suffix="+">10,000+</b> (HTML holds the final value for no-JS). */
export function initCounters(root = document) {
  const els = $$('[data-count]', root);
  if (reducedMotion || !('IntersectionObserver' in window)) return;
  const fmt = new Intl.NumberFormat('en-US');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target; io.unobserve(el);
      const end = Number(el.dataset.count), suffix = el.dataset.suffix || '';
      const t0 = performance.now(), dur = 1600;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt.format(Math.round(end * e)) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  els.forEach((el) => { el.textContent = '0' + (el.dataset.suffix || ''); io.observe(el); });
}

/** Run an init function without letting one failure break the page. */
export function safe(name, fn) {
  try { return fn(); } catch (err) { console.warn(`[sherdil] ${name} failed`, err); return null; }
}

/** WhatsApp deep link with prefilled text. */
export const waLink = (text) => `https://wa.me/923318367709?text=${encodeURIComponent(text)}`;
