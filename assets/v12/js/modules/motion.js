/* =========================================================================
   v12 motion layer (iSkills-style liveliness, kept subtle).
   Runs AFTER every section module has rendered its markup (see main.js).
   - staggered fade-up for card groups that have no [data-reveal] of their own
   - photo parallax on scroll
   - eyebrow underline draw
   - animated route lines on the world map (Karachi → other locations)
   - trainer orbit (pause on hover/focus)
   Everything is skipped for prefers-reduced-motion.
   ========================================================================= */
import { gsap, ScrollTrigger, reducedMotion, $, $$ } from '../core.js';

/** Card groups that get a staggered rise when they scroll into view. */
const STAGGER_GROUPS = [
  '.solutions__tile',
  '.why__stats li',
  '.impact__primary-stats > div',
  '.impact__secondary-stats li',
  '.batch-row',
  '.faq__item',
  '.why__tile',
  '.why__facts li',
  '.solutions__trust li',
  '.footer__col',
];

function staggerGroups() {
  STAGGER_GROUPS.forEach((selector) => {
    // Skip anything already handled by the [data-reveal] system to avoid double animation.
    const items = $$(selector).filter((el) => !el.closest('[data-reveal]'));
    if (!items.length) return;
    gsap.set(items, { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch(items, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity,visibility',
      }),
    });
  });
}

/** Gentle vertical parallax on large photos (image moves inside its rounded frame). */
function parallaxPhotos() {
  const photos = $$('.why__photo-frame img, .solutions__corporate-media img, .ccard--promo img');
  photos.forEach((img) => {
    const frame = img.parentElement;
    if (getComputedStyle(frame).overflow !== 'hidden') frame.style.overflow = 'hidden';
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
      yPercent: 6,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

/** Small brand bar under centred eyebrows draws in when the heading appears. */
function eyebrowBars() {
  $$('.section-head--center .eyebrow').forEach((eyebrow) => {
    eyebrow.classList.add('eyebrow--bar');
    ScrollTrigger.create({ trigger: eyebrow, start: 'top 88%', once: true, onEnter: () => eyebrow.classList.add('is-drawn') });
  });
}

/** Dashed route arcs from the Karachi campus to the other verified locations on the map. */
function mapRoutes() {
  const map = $('.impact__map');
  const places = {
    karachi: $('.impact__place--karachi'),
    mena: $('.impact__place--mena'),
    europe: $('.impact__place--europe'),
    malaysia: $('.impact__place--malaysia'),
    na: $('.impact__place--na'),
  };
  if (!map || !places.karachi) return;

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'impact__routes');
  svg.setAttribute('aria-hidden', 'true');
  map.insertBefore(svg, map.children[1] || null);

  const draw = () => {
    const box = map.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    svg.innerHTML = '';
    const center = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
    };
    const from = center(places.karachi);
    ['mena', 'europe', 'malaysia', 'na'].forEach((key, i) => {
      if (!places[key]) return;
      const to = center(places[key]);
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const lift = Math.min(160, dist * 0.35) + 12;
      const cx = (from.x + to.x) / 2;
      const cy = Math.min(from.y, to.y) - lift;
      const path = document.createElementNS(svgNS, 'path');
      path.setAttribute('d', `M${from.x},${from.y} Q${cx},${cy} ${to.x},${to.y}`);
      path.setAttribute('class', 'impact__route');
      path.style.setProperty('--route-delay', `${0.25 + i * 0.25}s`);
      svg.appendChild(path);
    });
  };

  draw();
  let t;
  window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 150); });
  ScrollTrigger.create({ trigger: map, start: 'top 75%', once: true, onEnter: () => map.classList.add('is-routed') });
}

/** Trainer orbit: CSS rotates the ring; pause while the visitor hovers or tabs into it. */
function orbit() {
  const ring = $('.orbit');
  if (!ring) return;
  const pause = (on) => ring.classList.toggle('is-paused', on);
  ring.addEventListener('mouseenter', () => pause(true));
  ring.addEventListener('mouseleave', () => pause(false));
  ring.addEventListener('focusin', () => pause(true));
  ring.addEventListener('focusout', () => pause(false));
  ScrollTrigger.create({ trigger: ring, start: 'top 80%', once: true, onEnter: () => ring.classList.add('is-in') });
}

export function init() {
  if (reducedMotion || !gsap || !ScrollTrigger) {
    $$('.orbit').forEach((ring) => ring.classList.add('is-in', 'is-paused'));
    return;
  }
  // Safety net: clip-path "mask" reveals sometimes miss the IntersectionObserver on fast scrolls.
  $$('[data-reveal="mask"]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: () => el.classList.add('is-in') }));
  staggerGroups();
  parallaxPhotos();
  eyebrowBars();
  mapRoutes();
  orbit();
  ScrollTrigger.refresh();
}
