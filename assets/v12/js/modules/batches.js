/* =========================================================================
   Upcoming batches: schedule rows are rendered from the shared course data.
   ========================================================================= */
import { formatDate, upcoming } from '../data.js';
import { waLink } from '../core.js';

const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[char]));
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;

function monthLabel(iso) { return formatDate(iso, { month: 'long', year: 'numeric' }); }
function dateParts(iso) { return { day: formatDate(iso, { day: '2-digit' }), month: formatDate(iso, { month: 'short' }) }; }

function row(course, isNext) {
  const date = dateParts(course.start);
  const trainer = course.trainer ? `Trainer · ${course.trainer.name}` : '';
  const schedule = course.schedule || course.duration || '';
  const countdown = isNext ? `<span class="chip chip--red" data-countdown="${escapeHtml(course.start)}" data-format="compact">Starts soon</span>` : '';
  return `<article class="batch-row${isNext ? ' batch-row--next' : ''}">
    <time class="batch-row__date" datetime="${escapeHtml(course.start.slice(0, 10))}"><b>${date.day}</b><span>${date.month}</span></time>
    <div class="batch-row__course"><h3 class="h3">${escapeHtml(course.title)}</h3><p>${escapeHtml(trainer)}</p>${countdown}</div>
    <div class="batch-row__details"><span class="chip chip--brand">${escapeHtml(course.mode.join(' / '))}</span><span>${escapeHtml(schedule)}</span></div>
    <strong class="batch-row__price">${escapeHtml(course.priceLabel)}</strong>
    <div class="batch-row__actions"><a class="btn btn--primary btn--sm" href="${escapeHtml(course.url)}">Enroll</a><a class="batch-row__wa" href="${waLink(`I want to know about ${course.title}`)}" aria-label="Ask about ${escapeHtml(course.title)} on WhatsApp">${icon('whatsapp')}</a></div>
  </article>`;
}

export function init() {
  const table = document.getElementById('batches-table');
  if (!table) return;
  let lastMonth = '';
  table.innerHTML = upcoming().map((course, index) => {
    const month = monthLabel(course.start);
    const heading = month === lastMonth ? '' : `<div class="batches__month">${escapeHtml(month)}</div>`;
    lastMonth = month;
    return heading + row(course, index === 0);
  }).join('');
}
