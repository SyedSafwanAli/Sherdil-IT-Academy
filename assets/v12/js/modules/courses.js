/* =========================================================================
   04 Explore courses — category tabs, search, "upcoming only" toggle,
   KnowledgeHut-style cards rendered from data.js. Static HTML is the no-JS
   fallback. Listens to window `sherdil:filter` (detail = filter id).
   ========================================================================= */
import { COURSES, ELEARNING, FILTERS, PROVIDERS, formatDate } from '../data.js';
import { gsap, reducedMotion, scrollToTarget, waLink } from '../core.js';

const PAGE = 9; // cards shown before "Show all"

const esc = (value = '') => String(value).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;

/** Days until a course starts (null when no date is published). */
const daysUntil = (course) => (course.start ? Math.ceil((new Date(course.start).getTime() - Date.now()) / 864e5) : null);

function badge(course) {
  const days = daysUntil(course);
  if (days === null) return '';
  if (days > 0 && days <= 14) {
    return `<span class="ccard__badge ccard__badge--soon"><i class="live-dot"></i>Starts in ${days} day${days === 1 ? '' : 's'}</span>`;
  }
  return `<span class="ccard__badge">${icon('calendar')}Starts ${esc(formatDate(course.start, { day: 'numeric', month: 'short' }))}</span>`;
}

function courseCard(course) {
  const provider = PROVIDERS[course.provider];
  const hasFee = course.price !== null;
  const meta = [
    `<li>${icon('calendar')}${course.start ? `Starts ${esc(formatDate(course.start))}` : 'Next batch: ask us'}</li>`,
    `<li>${icon('monitor')}${esc(course.mode.join(' / '))}</li>`,
    course.duration ? `<li>${icon('clock')}${esc(course.duration)}</li>` : '',
  ].join('');
  const price = hasFee
    ? `<small>Start from</small>${course.was ? `<del>${esc(course.was)}</del>` : ''}<b>${esc(course.priceLabel)}</b>`
    : `<small>Fee</small><b class="is-text">${esc(course.priceLabel)}</b>`;
  const enrollText = hasFee ? `I want to enroll in ${course.title}` : `Please share the fee and next batch for ${course.title}`;

  return `<article class="ccard">
    <div class="ccard__media">
      <img src="${esc(course.img)}" width="800" height="450" alt="${esc(course.title)}" loading="lazy" decoding="async">
      ${badge(course)}
      <span class="ccard__provider" style="--pc:${provider.color}">${esc(provider.short)}</span>
    </div>
    <h3 class="ccard__title"><a href="${esc(course.url)}">${esc(course.title)}</a></h3>
    <div class="ccard__info">
      <ul class="ccard__meta" role="list">${meta}</ul>
      <p class="ccard__price">${price}</p>
    </div>
    <div class="ccard__actions">
      <a class="ccard__btn ccard__btn--outline" href="${esc(course.url)}">View Course</a>
      <a class="ccard__btn ccard__btn--dark" href="${waLink(enrollText)}" target="_blank" rel="noopener">${icon('whatsapp')}${hasFee ? 'Enroll Now' : 'Contact Advisor'}</a>
    </div>
  </article>`;
}

function elearningCard() {
  return `<article class="ccard ccard--promo">
    <div class="ccard__media"><img src="assets/img/photos/class-whiteboard-2017.webp" width="800" height="450" alt="Sherdil learners in a classroom" loading="lazy" decoding="async"></div>
    <div>
      <span class="eyebrow">Learn at your own pace</span>
      <h3>${esc(ELEARNING.title)}</h3>
      <p>${esc(ELEARNING.blurb)}</p>
      <a class="btn btn--primary" href="${esc(ELEARNING.url)}">Explore E-Learning ${icon('arrow-up-right')}</a>
    </div>
  </article>`;
}

export function init() {
  const root = document.getElementById('courses');
  const grid = document.getElementById('course-results');
  const tabs = document.getElementById('course-filters');
  const count = document.getElementById('courses-count');
  const upcomingOnly = document.getElementById('starts-soon');
  const more = document.getElementById('courses-more');
  const searchWrap = root?.querySelector('[data-course-search]');
  if (!root || !grid || !tabs || !count || !upcomingOnly || !more || !searchWrap) return;

  const searchToggle = searchWrap.querySelector('.courses__search-toggle');
  const searchInput = searchWrap.querySelector('.courses__search-input');

  const state = { filter: 'all', query: '', expanded: false };

  const matches = (course) => {
    if (state.filter !== 'all' && course.provider !== state.filter && !course.tags.includes(state.filter)) return false;
    if (upcomingOnly.checked && !course.start) return false;
    if (state.query) {
      const haystack = [course.title, course.blurb, PROVIDERS[course.provider].label, ...course.certs, ...course.tags].join(' ').toLowerCase();
      return state.query.split(/\s+/).every((word) => haystack.includes(word));
    }
    return true;
  };

  const draw = () => {
    if (state.filter === 'elearning' && !state.query) {
      grid.innerHTML = elearningCard();
      more.innerHTML = '';
      count.textContent = 'Sherdil E-Learning · 23 self-paced courses';
      return;
    }
    const items = COURSES.filter(matches);
    const visible = state.expanded || items.length <= PAGE ? items : items.slice(0, PAGE);
    grid.innerHTML = items.length
      ? visible.map(courseCard).join('')
      : `<p class="courses__empty">No course matches “${esc(state.query)}”. <a class="link-arrow" href="${waLink(`I'm looking for a course on ${state.query}`)}">Ask an advisor</a></p>`;
    more.innerHTML = visible.length < items.length
      ? `<button class="btn btn--secondary" type="button">Show all ${items.length} courses ${icon('chevron')}</button>`
      : '';
    count.textContent = `Showing ${visible.length} of ${items.length} course${items.length === 1 ? '' : 's'}`;
  };

  const render = (animate = true) => {
    if (!animate || reducedMotion) { draw(); return; }
    grid.classList.add('is-changing');
    window.setTimeout(() => {
      draw();
      grid.classList.remove('is-changing');
      if (gsap) gsap.fromTo([...grid.children], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', stagger: 0.05, clearProps: 'opacity,transform' });
    }, 160);
  };

  const select = (filterId, scroll = false) => {
    if (!FILTERS.some((f) => f.id === filterId)) return;
    state.filter = filterId;
    state.expanded = false;
    tabs.querySelectorAll('[data-filter]').forEach((tab) => {
      const on = tab.dataset.filter === filterId;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', String(on));
      if (on) tabs.scrollTo({ left: tab.offsetLeft - tabs.clientWidth / 2 + tab.offsetWidth / 2, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
    render();
    if (scroll) scrollToTarget(root, -80);
  };

  tabs.addEventListener('click', (e) => { const tab = e.target.closest('[data-filter]'); if (tab) select(tab.dataset.filter); });
  upcomingOnly.addEventListener('change', () => { state.expanded = false; render(); });
  more.addEventListener('click', (e) => { if (e.target.closest('button')) { state.expanded = true; render(); } });
  window.addEventListener('sherdil:filter', (e) => select(e.detail, true));

  // Search: the icon button opens an input; typing filters live (debounced).
  const openSearch = (open) => {
    searchInput.hidden = !open;
    searchWrap.classList.toggle('is-open', open);
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) searchInput.focus();
  };
  searchToggle.addEventListener('click', () => {
    const open = searchInput.hidden;
    openSearch(open);
    if (!open && state.query) { searchInput.value = ''; state.query = ''; render(); }
  });
  let timer;
  searchInput.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.query = searchInput.value.trim().toLowerCase(); state.expanded = false; render(); }, 180);
  });
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { searchInput.value = ''; state.query = ''; render(); openSearch(false); searchToggle.focus(); }
  });

  // No visible scrollbar on the tab row: let the mouse wheel scroll it sideways when it overflows.
  tabs.addEventListener('wheel', (e) => {
    if (tabs.scrollWidth <= tabs.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const atStart = tabs.scrollLeft <= 0 && e.deltaY < 0;
    const atEnd = tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 1 && e.deltaY > 0;
    if (atStart || atEnd) return;
    e.preventDefault();
    tabs.scrollLeft += e.deltaY;
  }, { passive: false });

  render(false);
}
