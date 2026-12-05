import { gsap, ScrollTrigger, reducedMotion } from '../core.js';

/** Reveal map pins in location order once the map enters the viewport. */
export function init() {
  const map = document.querySelector('.impact__map');
  const pins = [...document.querySelectorAll('.impact__place')];
  if (!map || !pins.length || reducedMotion) return;

  if (gsap && ScrollTrigger) {
    gsap.set(pins, { scale: 0, transformOrigin: 'center' });
    ScrollTrigger.create({
      trigger: map,
      start: 'top 78%',
      once: true,
      onEnter: () => gsap.to(pins, {
        scale: 1,
        duration: 0.5,
        ease: 'back.out(1.8)',
        stagger: 0.12,
      }),
    });
  }
}
