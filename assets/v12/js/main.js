/* =========================================================================
   v12 entry. Each section module exports `init()`; failures are isolated.
   ========================================================================= */
import { safe, initSmoothScroll, initAnchors, initReveals, initSplitHeadings, initCountdowns, initCounters, ScrollTrigger } from './core.js';

const modules = [
  ['nav', () => import('./modules/nav.js')],
  ['hero', () => import('./modules/hero.js')],
  ['courses', () => import('./modules/courses.js')],
  ['batches', () => import('./modules/batches.js')],
  ['why', () => import('./modules/why.js')],
  ['solutions', () => import('./modules/solutions.js')],
  ['impact', () => import('./modules/impact.js')],
  ['stories', () => import('./modules/stories.js')],
  ['journey', () => import('./modules/journey.js')],
  ['faq', () => import('./modules/faq.js')],
  ['contact', () => import('./modules/contact.js')],
  ['chrome', () => import('./modules/chrome.js')],
];

async function boot() {
  document.documentElement.classList.add('js');
  safe('smooth-scroll', initSmoothScroll);
  safe('anchors', initAnchors);

  // Modules render dynamic markup first, then the shared reveal/split/counter systems run over it.
  await Promise.all(modules.map(async ([name, load]) => {
    try {
      const mod = await load();
      if (mod && typeof mod.init === 'function') await mod.init();
    } catch (err) {
      console.warn(`[sherdil] module "${name}" failed`, err);
    }
  }));

  // Motion layer needs the rendered markup of every section, so it runs last.
  try {
    const motion = await import('./modules/motion.js');
    motion.init();
  } catch (err) {
    console.warn('[sherdil] module "motion" failed', err);
  }

  safe('reveals', () => initReveals());
  safe('split', () => initSplitHeadings());
  safe('countdowns', () => initCountdowns());
  safe('counters', () => initCounters());
  if (ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
