/*
 * Layout + components for the static build. Each function maps 1:1 to a future
 * WordPress template part (get_template_part('parts/<name>')), see docs/wp-conversion.md.
 */
import { SITE, CONTACT, PROVIDER_TAG, COURSES } from './data.mjs';

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
export const pkr = (n) => 'PKR ' + Number(n).toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (iso, long = false) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const full = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${long ? full[m - 1] : MONTHS[m - 1]} ${y}`;
};
export const wa = (text) => `https://wa.me/${CONTACT.wa}?text=${encodeURIComponent(text)}`;

/* Relative-URL helper: every page is a folder (slug/index.html), so links work on
   XAMPP sub-folders, on Vercel and later as WordPress permalinks (/slug/). */
export function linker(slug) {
  const depth = slug ? slug.split('/').length : 0;
  const rel = '../'.repeat(depth);
  const u = (path = '') => (/^(https?:|mailto:|tel:|#)/.test(path) ? path : (rel + path) || './');
  return { rel, u, depth };
}

/* 3D icon (Blender set); theme JS swaps duo <-> blue */
export const ico3d = (u, name, size = 96) =>
  `<img class="ico3d" data-icon="${name}" src="${u(`assets/v13/icons3d/duo/web/${name}.webp`)}" width="${size}" height="${size}" alt="" loading="lazy" decoding="async">`;

/* ---------------------------------------------------------------- page hero */
export function pageHero(L, { crumbs = [], eyebrow, eyebrowIcon = 'i-star', title, lead, actions = '', side = '', variant = '' }) {
  const items = [['Home', ''], ...crumbs];
  const bc = items.map(([name, path], i) => i === items.length - 1
    ? `<li aria-current="page">${esc(name)}</li>`
    : `<li><a href="${L.u(path)}">${esc(name)}</a></li>`).join('');
  return `
  <section class="phero ${variant}">
    <div class="phero__bg" aria-hidden="true"><span class="phero__glow phero__glow--a"></span><span class="phero__glow phero__glow--b"></span><span class="phero__grid"></span></div>
    <div class="shell phero__in${side ? '' : ' phero__in--solo'}">
      <div class="phero__copy">
        <nav class="crumbs" aria-label="Breadcrumb"><ol>${bc}</ol></nav>
        ${eyebrow ? `<span class="eyebrow eyebrow--dark phero__eyebrow">${ico(eyebrowIcon)}${esc(eyebrow)}</span>` : ''}
        <h1>${title}</h1>
        ${lead ? `<p class="phero__lead">${lead}</p>` : ''}
        ${actions ? `<div class="phero__actions">${actions}</div>` : ''}
      </div>
      ${side ? `<div class="phero__side">${side}</div>` : ''}
    </div>
  </section>`;
}

export const head = (eyebrow, h2, p = '', { icon = 'i-star', center = true } = {}) => `
      <div class="head${center ? ' head--center' : ' head--left'} reveal">
        ${eyebrow ? `<span class="eyebrow">${ico(icon)}${esc(eyebrow)}</span>` : ''}
        <h2>${h2}</h2>
        ${p ? `<p>${p}</p>` : ''}
      </div>`;

export const section = (inner, { id = '', soft = false, tight = false, cls = '' } = {}) =>
  `\n  <section class="section${soft ? ' section--soft' : ''}${tight ? ' section--tight' : ''}${cls ? ' ' + cls : ''}"${id ? ` id="${id}"` : ''}>\n    <div class="shell">${inner}\n    </div>\n  </section>`;

export const btn = (href, label, { kind = 'primary', icon = '', lg = true, ext = false } = {}) =>
  `<a class="btn btn--${kind}${lg ? ' btn--lg' : ''}" href="${href}"${ext ? ' target="_blank" rel="noopener"' : ''}>${icon ? ico(icon) : ''}${label}</a>`;

/* ---------------------------------------------------------------- course card (same markup as the homepage .c2 card) */
export function courseCard(L, c) {
  const url = L.u(`courses/${c.slug}/`);
  const cats = [...c.cat, ...(c.group === 'upcoming' ? ['upcoming'] : [])].join(' ');
  const badge = c.start ? `Starts ${fmtDate(c.start)}` : (c.bookByEmail ? 'Book on request' : 'Enquire for next batch');
  const meta = [
    c.start ? `<li>${ico('i-cal')}${fmtDate(c.start)}</li>` : `<li>${ico('i-cal')}${c.bookByEmail ? 'On request' : 'Next batch soon'}</li>`,
    c.duration ? `<li>${ico('i-clock')}${esc(c.duration)}</li>` : '',
    c.mode ? `<li>${ico('i-video')}${esc(c.mode)}</li>` : '',
  ].join('');
  const price = c.price ? `<small>Course fee</small><b>${pkr(c.price)}</b>` : `<small>Course fee</small><b>On request</b>`;
  return `
          <article class="course c2" data-cat="${cats}">
            <a class="c2__media" href="${url}" tabindex="-1" aria-hidden="true"><img src="${L.u(`assets/v13/courses/${c.banner}.webp`)}" alt="" width="800" height="450" loading="lazy" decoding="async"><span class="c2__badge"><i></i>${badge}</span></a>
            <div class="c2__body">
              <span class="c2__tag">${esc(PROVIDER_TAG[c.cat[0]])}</span>
              <h3><a href="${url}">${esc(c.title)}</a></h3>
              <p class="c2__desc">${esc(c.lead)}</p>
              <ul class="c2__meta">${meta}</ul>
              <div class="c2__foot">
                <div class="c2__price">${price}</div>
                <div class="c2__actions"><a class="c2__btn c2__btn--ghost" href="${url}">View Programme</a><a class="c2__btn c2__btn--wa" href="${wa('I am interested in ' + c.title)}" target="_blank" rel="noopener" aria-label="Ask about ${esc(c.title)} on WhatsApp">${ico('i-wa')}</a></div>
              </div>
            </div>
          </article>`;
}

export const courseGrid = (L, list) => `
      <div class="carousel carousel--grid"><div class="carousel__track">${list.map((c) => courseCard(L, c)).join('')}
      </div></div>`;

export function filters(tabs) {
  return `
      <div class="filters" role="tablist" aria-label="Filter courses">${tabs.map(([k, label], i) =>
    `<button${i === 0 ? ' class="is-on"' : ''} data-filter="${k}" role="tab" aria-selected="${i === 0}">${esc(label)}</button>`).join('')}
      </div>`;
}

/* ---------------------------------------------------------------- FAQ accordion (reuses homepage .faq-card) */
export function faqBlock(items, { title = 'Questions Before You <span class="hl">Enroll?</span>', lead = 'Answers from the Sherdil team on courses, labs, fees and policies.', open = true } = {}) {
  const icons = ['i-help', 'i-layers', 'i-target', 'i-shield', 'i-card', 'i-clock', 'i-monitor', 'i-cap'];
  return `
      <div class="faq-card reveal">
        <div class="faq-card__head">
          <div><span class="tag">${ico('i-help')}FAQ</span>
            <h2>${title}</h2>
            <p>${lead}</p>
          </div>
          <span class="faq-card__q" aria-hidden="true">?</span>
        </div>
        <div class="faq">${items.map(([, q, a], i) => `<details${open && i === 0 ? ' open' : ''}><summary><i>${ico(icons[i % icons.length])}</i>${esc(q)}<span></span></summary><p>${esc(a)}</p></details>`).join('')}</div>
      </div>`;
}

/* course <select> options grouped like the course catalogue; data-sub feeds the custom dropdown */
const GROUP_LABEL = { upcoming: 'Upcoming batches', cloud: 'Cloud computing', devops: 'DevOps', specialty: 'Specialty' };
function courseOptionsHtml(opts) {
  const groups = {};
  opts.forEach((o) => {
    const c = COURSES.find((x) => x.title === o);
    const g = c ? GROUP_LABEL[c.group] : 'Other';
    const sub = c ? [c.start ? `Starts ${fmtDate(c.start)}` : '', c.price ? pkr(c.price) : ''].filter(Boolean).join(' · ') : '';
    (groups[g] = groups[g] || []).push(`<option${sub ? ` data-sub="${esc(sub)}"` : ''}>${esc(o)}</option>`);
  });
  const names = Object.keys(groups);
  return names.length === 1 ? groups[names[0]].join('') : names.map((g) => `<optgroup label="${g}">${groups[g].join('')}</optgroup>`).join('');
}

/* ---------------------------------------------------------------- lead form (submits to WhatsApp; WP form plugin later) */
export function leadForm(L, { title = 'Not sure which course fits you?', sub = 'Share a few details and a Sherdil advisor will reply by email or phone.', subject = 'Website enquiry', courseOptions = null, button = 'Send on WhatsApp', fields = ['name', 'phone', 'interest', 'message'] } = {}) {
  const opts = courseOptions || ['AWS', 'Microsoft Azure', 'Google Cloud', 'Alibaba Cloud', 'Multi-Cloud', 'DevOps / Kubernetes', 'Corporate / team training', 'Not sure yet'];
  const f = {
    name: `<label class="field">${ico('i-user')}<span>Name<input name="name" data-label="Name" placeholder="Enter your name" required autocomplete="name"></span></label>`,
    phone: `<label class="field">${ico('i-phone')}<span>Phone / WhatsApp<input name="phone" data-label="Phone" type="tel" placeholder="03XX XXXXXXX" required autocomplete="tel"></span></label>`,
    email: `<label class="field">${ico('i-mail')}<span>Email<input name="email" data-label="Email" type="email" placeholder="you@example.com" required autocomplete="email"></span></label>`,
    city: `<label class="field">${ico('i-pin')}<span>City<input name="city" data-label="City" placeholder="Karachi" autocomplete="address-level2"></span></label>`,
    interest: `<label class="field field--select">${ico('i-cloud')}<span>Course interest<select name="interest" data-label="Interested in" required><option value="">Choose a course</option>${courseOptionsHtml(opts)}</select></span></label>`,
    team: `<label class="field">${ico('i-users')}<span>Team size<input name="team" data-label="Team size" inputmode="numeric" placeholder="e.g. 10"></span></label>`,
    subject: `<label class="field">${ico('i-file')}<span>Subject<input name="subject" data-label="Subject" placeholder="What is it about?"></span></label>`,
    message: `<label class="field field--area">${ico('i-chat')}<span>Message<textarea name="message" data-label="Message" rows="3" placeholder="Tell us about your goal..."></textarea></span></label>`,
  };
  const rows = [];
  for (let i = 0; i < fields.length; i++) {
    const k = fields[i];
    if (k === 'message' || k === 'interest') { rows.push(f[k]); continue; }
    const n = fields[i + 1];
    if (n && n !== 'message' && n !== 'interest') { rows.push(`<div class="lead__row">${f[k]}${f[n]}</div>`); i++; } else rows.push(f[k]);
  }
  return `
          <form class="lead" method="post" action="${esc(SITE.formEndpoint)}" data-endpoint="${esc(SITE.formEndpoint)}" data-mailto="${esc(CONTACT.email)}" novalidate data-subject="${esc(subject)}">
            <input type="hidden" name="form_subject" value="${esc(subject)}">
            <input type="hidden" name="page_url" value="">
            <label class="hp" aria-hidden="true">Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label>
            <div class="lead__head"><span class="icon-box has-3d">${ico3d(L.u, 'mail')}</span>
              <div><b>${esc(title)}</b><small>${esc(sub)}</small></div>
            </div>
            ${rows.join('\n            ')}
            <label class="lead__consent"><input type="checkbox" name="consent" value="yes" required><span>I agree that Sherdil IT Academy may contact me about my enquiry.</span></label>
            <p class="lead__error" role="alert" hidden></p>
            <button class="btn btn--primary btn--block btn--lg lead__submit" type="submit">${ico('i-send')}<span>${esc(button)}</span></button>
            <p class="lead__note">${ico('i-shield')}Your details are only used to reply to you. Prefer WhatsApp? <a href="${wa('Hello Sherdil IT Academy')}" target="_blank" rel="noopener">Chat with us</a></p>
          </form>`;
}

/* ---------------------------------------------------------------- misc blocks */
export const statTiles = (stats, cls = '') => `
      <div class="pstats ${cls}">${stats.map(([n, l, i]) => {
  const num = parseInt(String(n).replace(/[^0-9]/g, ''), 10);
  return `<div class="pstat mirror reveal"><span class="pstat__ico">${ico(i)}</span><b data-count="${num}" data-suffix="${esc(String(n).replace(/[0-9,]/g, ''))}">${esc(n)}</b><small>${esc(l)}</small></div>`;
}).join('')}
      </div>`;

export const checklist = (items, cls = '') => `<ul class="checks ${cls}">${items.map((t) => `<li>${ico('i-check')}<span>${t}</span></li>`).join('')}</ul>`;

export const ctaBand = (L, { title, text, primary, secondary }) => `
      <div class="cta-band reveal">
        <div class="cta-band__bg" aria-hidden="true"></div>
        <div><h2>${title}</h2><p>${text}</p></div>
        <div class="cta-band__btns">${primary}${secondary || ''}</div>
      </div>`;

export const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
