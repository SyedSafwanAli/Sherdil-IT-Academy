/* =========================================================================
   Hero interactions: accessible course search, course filters, and restrained
   entrance/parallax motion. Course content always comes from data.js.
   ========================================================================= */
import { COURSES, PROVIDERS, formatDate } from '../data.js';
import { $, $$, finePointer, gsap, reducedMotion, scrollToTarget } from '../core.js';

const resultLimit = 7;

function courseMatches(course, term) {
  const searchable = [course.title, course.blurb, course.provider, ...(course.tags || []), ...(course.certs || [])].join(' ').toLowerCase();
  return searchable.includes(term.toLowerCase());
}

function renderResults(list, courses, activeIndex) {
  if (!courses.length) {
    list.innerHTML = '<li class="hero-search__empty" role="option" aria-disabled="true">No courses match that search. Try AWS, Azure, Multi-Cloud or DevOps.</li>';
    return;
  }

  list.innerHTML = courses.map((course, index) => {
    const provider = PROVIDERS[course.provider];
    const start = course.start ? `Starts ${formatDate(course.start, { day: 'numeric', month: 'short' })}` : 'Next batch: ask us';
    return `<li id="hero-course-option-${course.id}" class="hero-search__option" role="option" aria-selected="${index === activeIndex}" data-course-index="${index}" data-course-url="${course.url}" tabindex="-1">
      <span class="hero-search__provider" style="background:${provider.color}">${provider.short}</span>
      <span class="hero-search__course"><b>${course.title}</b><small>${start}</small></span>
      <span class="hero-search__price">${course.priceLabel}</span>
    </li>`;
  }).join('');
}

function initSearch() {
  const form = $('[data-hero-search]');
  if (!form) return;
  const input = $('.hero-search__input', form);
  const list = $('.hero-search__results', form);
  let matches = [];
  let activeIndex = -1;

  const close = () => {
    list.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    activeIndex = -1;
  };
  const update = () => {
    const term = input.value.trim();
    matches = term ? COURSES.filter((course) => courseMatches(course, term)).slice(0, resultLimit) : COURSES.slice(0, resultLimit);
    activeIndex = -1;
    renderResults(list, matches, activeIndex);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };
  const setActive = (next) => {
    if (!matches.length) return;
    activeIndex = (next + matches.length) % matches.length;
    renderResults(list, matches, activeIndex);
    const option = $(`[data-course-index="${activeIndex}"]`, list);
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  };
  const openCourse = (index) => {
    const course = matches[index];
    if (course) window.location.assign(course.url);
  };

  // Escape on a type=search field clears it and fires 'input'; don't reopen the list on an empty value.
  input.addEventListener('input', () => (input.value.trim() ? update() : close()));
  input.addEventListener('focus', update);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); if (list.hidden) update(); setActive(activeIndex + 1); }
    if (event.key === 'ArrowUp') { event.preventDefault(); if (list.hidden) update(); setActive(activeIndex - 1); }
    if (event.key === 'Escape') { close(); input.focus(); }
    if (event.key === 'Enter' && !list.hidden) { event.preventDefault(); openCourse(activeIndex >= 0 ? activeIndex : 0); }
  });
  form.addEventListener('submit', (event) => { event.preventDefault(); if (list.hidden) update(); openCourse(activeIndex >= 0 ? activeIndex : 0); });
  list.addEventListener('click', (event) => { const option = event.target.closest('[data-course-index]'); if (option) openCourse(Number(option.dataset.courseIndex)); });
  document.addEventListener('click', (event) => { if (!form.contains(event.target)) close(); });
}

function initFilters() {
  $$('[data-hero-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('sherdil:filter', { detail: button.dataset.heroFilter }));
      scrollToTarget('#courses');
    });
  });
}

function initMotion() {
  const hero = $('.hero');
  const visual = $('[data-hero-visual]');
  if (!hero || !visual || reducedMotion) return;
  const intros = $$('[data-hero-intro]', hero);
  const photoItems = $$('[data-hero-parallax]', visual);
  if (gsap) {
    gsap.set([...intros, ...photoItems], { autoAlpha: 0, y: 20 });
    // Play the intro as the page loader lifts (or straight away if it has already gone).
    const playIntro = () => gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.35 })
      .to(intros, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.09 })
      .to(photoItems, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.11 }, '-=0.45');
    if (document.documentElement.classList.contains('is-loading')) window.addEventListener('sherdil:loaded', playIntro, { once: true });
    else playIntro();
    gsap.to('.hero__next-card', { y: -4, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }
  if (!finePointer) return;
  visual.addEventListener('pointermove', (event) => {
    const rect = visual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    photoItems.forEach((item, index) => {
      const strength = [8, 6, 4, 3][index] || 3;
      if (gsap) gsap.to(item, { x: x * strength, y: y * strength, duration: 0.55, overwrite: 'auto', ease: 'power2.out' });
    });
  });
  visual.addEventListener('pointerleave', () => photoItems.forEach((item) => gsap && gsap.to(item, { x: 0, y: 0, duration: 0.7, overwrite: 'auto', ease: 'power2.out' })));
}

export function init() {
  initSearch();
  initFilters();
  initMotion();
}
