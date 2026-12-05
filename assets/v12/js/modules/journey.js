/* =========================================================================
   12 About + milestones + learning journey
   - About photos/badges drift in from different directions
   - Milestone line fills as the timeline scrolls into view (and as it is
     scrolled sideways on small screens); dots light up in sequence
   - Steps rise in a stagger
   ========================================================================= */
import { gsap, ScrollTrigger, reducedMotion, $, $$ } from '../core.js';

function aboutIntro() {
  const items = $$('[data-about-photo]');
  if (!items.length) return;
  const from = [{ x: -40 }, { x: 40, rotate: 8 }, { y: 40 }, { scale: 0.6 }];
  items.forEach((el, i) => {
    gsap.from(el, {
      ...from[i % from.length],
      autoAlpha: 0,
      duration: 1.1,
      ease: 'power3.out',
      delay: i * 0.12,
      scrollTrigger: { trigger: '.about', start: 'top 75%', once: true },
    });
  });
  // subtle float on the round photo and badge after they land
  gsap.to('.about__photo--circle', { y: -10, duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.4 });
  gsap.to('.about__badge', { y: -6, duration: 3.2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.8 });
}

function milestones() {
  const rail = $('[data-milestones]');
  if (!rail) return;
  const line = $('.milestones__line', rail);
  const track = $('.milestones__track', rail);
  const items = $$('.milestone', rail);

  const light = (progress) => {
    line.style.setProperty('--p', progress.toFixed(3));
    items.forEach((item, i) => item.classList.toggle('is-active', progress >= i / Math.max(1, items.length - 1) - 0.001));
  };

  if (reducedMotion) { light(1); return; }

  gsap.from(items, {
    autoAlpha: 0, y: 40, duration: 0.8, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: rail, start: 'top 80%', once: true },
  });

  // Vertical scroll fills the line while the rail crosses the viewport…
  ScrollTrigger.create({
    trigger: rail, start: 'top 75%', end: 'bottom 45%', scrub: true,
    onUpdate: (self) => { if (track.scrollWidth <= track.clientWidth + 4) light(self.progress); },
  });
  // …and when the rail scrolls sideways (narrow screens) the fill follows that instead.
  track.addEventListener('scroll', () => {
    const max = track.scrollWidth - track.clientWidth;
    if (max > 4) light(Math.min(1, (track.scrollLeft + track.clientWidth * 0.5) / track.scrollWidth));
  }, { passive: true });
}

function steps() {
  const items = $$('[data-steps] .step');
  if (!items.length || reducedMotion) return;
  gsap.from(items, {
    autoAlpha: 0, y: 50, duration: 0.85, ease: 'power3.out', stagger: 0.09,
    scrollTrigger: { trigger: '[data-steps]', start: 'top 82%', once: true },
  });
}

export function init() {
  if (!gsap || !ScrollTrigger) return;
  if (!reducedMotion) aboutIntro();
  milestones();
  steps();
}
