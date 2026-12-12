/*
 * Course detail page (WordPress: single-course.php).
 * Content = the full official page imported by tools/site/import_courses.py
 * (src/site/courses-official.json), arranged into the v13 design.
 */
import fs from 'node:fs';
import { CONTACT, PROVIDER_TAG, FAQS } from './data.mjs';
import { esc, ico, ico3d, pkr, fmtDate, wa, btn, courseGrid, courseCard, checklist, faqBlock } from './lib.mjs';

const OFFICIAL = JSON.parse(fs.readFileSync(new URL('./courses-official.json', import.meta.url), 'utf8'));
export const official = (slug) => OFFICIAL.find((o) => o.slug === slug) || { sections: [], includes: [], downloads: [], video: null, meta: '' };

const tidyHead = (h) => h.replace(/:\s*$/, '').replace(/^SESSION (\d+) - /i, 'Session $1: ');
const isCaps = (h) => h.length > 4 && h === h.toUpperCase();
const nice = (h) => (isCaps(h) ? h.toLowerCase().replace(/(^|[\s(&-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Aws|Az|Iam|Vpc|Ec2|S3|Rds|Sns|Sqs|Cicd|Fsx|Ecr|Gcp)\b/g, (w) => w.toUpperCase()) : h);
const GROUP_ICON = { aws: 'cloud', gcp: 'globe', alibaba: 'layers', azure: 'shield', devops: 'monitor', other: 'cap' };
const groupKey = (h) => /google/i.test(h) ? 'gcp' : /alibaba/i.test(h) ? 'alibaba' : /azure/i.test(h) ? 'azure' : /docker|terraform|devops/i.test(h) ? 'devops' : /aws|amazon/i.test(h) ? 'aws' : 'other';

/* Turn the official page's flat section list into structured blocks */
export function structure(c) {
  const o = official(c.slug);
  const out = { intro: [], certs: [], prereq: [], notes: [], terms: [], features: [], groups: [], taglines: [] };
  let group = null, mode = null;
  const ensureGroup = (name) => { group = { name, key: groupKey(name + ' ' + c.cat[0]), modules: [] }; out.groups.push(group); };
  const GROUP_RE = /^(google cloud( platform)?|alibaba cloud|amazon web services|microsoft azure.*|docker\s*&\s*terraform.*|aws 3in1 course outline)$/i;
  for (const s of o.sections) {
    const h = (s.h || '').trim();
    const empty = !s.items.length && !s.paras.length;
    if (/^course outline$/i.test(h)) continue;
    if (empty && h.length > 90) { out.intro.push(h); continue; }
    if (/overview:?$/i.test(h) && !s.items.length && s.paras.length) { out.intro.push(...s.paras); continue; }
    if (/prerequisite/i.test(h)) { mode = 'prereq'; out.prereq.push(...s.items, ...s.paras); continue; }
    if (mode === 'prereq' && !s.items.length && /:$/.test(h)) { out.prereq.push(`<b>${esc(tidyHead(h))}.</b> ${esc(s.paras.join(' '))}`); continue; }
    mode = null;
    if (/^modules of|modules:?$/i.test(h)) {
      out.certs.push({ name: h.replace(/^modules of\s*/i, '').replace(/\s*modules:?$/i, '').replace(/:$/, ''), modules: s.items.map((x) => x.replace(/^MODULE\s*\d+\s*[·:-]?\s*/i, '')) });
      continue;
    }
    if (/^please note/i.test(h)) { out.notes.push(...s.items, ...s.paras); continue; }
    if (/terms\s*&\s*conditions/i.test(h)) { out.terms.push(...s.items, ...s.paras); continue; }
    if (/benefit|included|after completion|outcome|master the tools/i.test(h)) {
      let items = s.items.slice();
      const labels = s.paras.filter((x) => /:$/.test(x));
      if (items.length && items[0].length > 90 && labels.length === 1) { out.intro.push(items.shift()); out.features.push({ title: labels[0].replace(/:$/, ''), items: items.map(esc) }); continue; }
      const paired = labels.length >= items.length && items.length > 1;
      out.features.push({ title: nice(tidyHead(h)), items: paired ? items.map((x, i) => `<b>${esc(labels[i].replace(/:$/, ''))}.</b> ${esc(x)}`) : items.map(esc), note: paired ? [] : s.paras.filter((x) => !/:$/.test(x)) });
      continue;
    }
    if (GROUP_RE.test(h)) {
      ensureGroup(/course outline/i.test(h) ? 'Amazon Web Services' : nice(h));
      s.items.forEach((x) => group.modules.push({ title: x, topics: [], desc: [] }));
      continue;
    }
    if (/^az-104/i.test(h) && (!group || group.key !== 'azure')) ensureGroup('Microsoft Azure (AZ-104)');
    if (empty && !group) { out.taglines.push(h); continue; }
    if (!group) ensureGroup(c.cat[0] === 'devops' ? 'DevOps' : ['special', 'teens'].includes(c.cat[0]) || c.cat.includes('teens') ? 'Course outline' : PROVIDER_TAG[c.cat[0]] === 'Multi-Cloud' ? 'Amazon Web Services' : PROVIDER_TAG[c.cat[0]]);
    group.modules.push({ title: nice(tidyHead(h)) || 'Overview', topics: s.items, desc: s.paras });
  }
  out.groups = out.groups.filter((g) => g.modules.length);
  return { o, ...out };
}

const labelIcon = (l) => /date|coming|starting/i.test(l) ? 'i-cal' : /day/i.test(l) ? 'i-cal' : /timing/i.test(l) ? 'i-clock' : /duration|month|learning/i.test(l) ? 'i-trend' : /mode/i.test(l) ? 'i-video'
  : /exam/i.test(l) ? 'i-shield' : /age/i.test(l) ? 'i-users' : /email|book/i.test(l) ? 'i-mail' : /install|plan/i.test(l) ? 'i-card' : /discount|off|offer|benefit/i.test(l) ? 'i-star' : 'i-check';

/* ---------- course page v3 (reference layout: light hero + floating enrol card,
   overview columns, syllabus + side card, learner stories, related, FAQ, CTA) */
export function courseBody(c, L, related, quotes = []) {
  const S = structure(c);
  const o = S.o;
  const nModules = S.groups.reduce((a, g) => a + g.modules.length, 0);
  const nTopics = S.groups.reduce((a, g) => a + g.modules.reduce((b, m) => b + m.topics.length, 0), 0);
  const pdf = o.downloads[0];
  const enrollHref = c.bookByEmail ? `mailto:${CONTACT.email}?subject=${encodeURIComponent('Booking: ' + c.title)}` : CONTACT.enrollForm;
  const enrollLabel = c.bookByEmail ? 'Book by email' : 'Enroll now';
  const startLabel = c.start ? fmtDate(c.start, true) : (c.bookByEmail ? 'On request' : 'Next batch soon');

  /* price: year-end offer price (from the official offer line) shown against the full fee */
  const offerPrice = c.offer && (c.offer.match(/PKR\s*([\d,]+)/) || [])[1];
  const offerUntil = c.offer && (c.offer.match(/until ([^)]+)\)/) || [])[1];
  const big = offerPrice ? `PKR ${offerPrice}` : c.price ? pkr(c.lump && !c.plans.length ? c.lump : c.price) : 'On request';
  const strike = offerPrice && c.price ? pkr(c.price) : (!offerPrice && c.lump && c.plans.length && c.lump !== c.price ? '' : '');
  const priceNote = offerPrice ? 'Lump sum, year-end offer' : c.plans[0] || (c.lump && c.lump !== c.price ? `Lump sum ${pkr(c.lump)}` : c.price ? 'Course fee' : 'Contact us for the fee');

  const feeRows = o.includes.filter(([l, v]) => v && !/^(start date|date|days|timings|duration|mode|coming soon)$/i.test(l));
  const gets = [
    S.certs.length && ['i-award', `Preparation for ${S.certs.length} certification${S.certs.length > 1 ? 's' : ''}`],
    nModules && ['i-layers', `${nModules} modules · ${nTopics} topics`],
    ['i-video', `${c.mode || 'Online'} live classes`],
    c.schedule && ['i-clock', c.schedule],
    ['i-monitor', 'Hands-on cloud lab access'],
    pdf && ['i-download', 'Downloadable course outline (PDF)'],
    ...(c.includes || []).slice(0, 3).map((t) => ['i-check', t]),
  ].filter(Boolean).slice(0, 7);

  const learn = S.certs.length ? S.certs.flatMap((ct) => ct.modules).slice(0, 8)
    : S.features.length ? S.features[S.features.length - 1].items.map((x) => x.replace(/<[^>]+>/g, '')).slice(0, 8)
    : S.groups.flatMap((g) => g.modules.map((m) => m.title)).slice(0, 8);
  const forWho = (c.audience && c.audience.length ? c.audience : ['Beginners and IT professionals moving into the cloud', 'Network and system administrators', 'Developers who want cloud and DevOps skills', 'Anyone with basic computer and networking knowledge']);
  const needs = S.prereq.length ? S.prereq : c.prereq || [];

  const card = `
        <aside class="cx-card">
          <div class="cx-card__media">
            <img src="${L.u(`assets/v13/courses/${c.banner}.webp`)}" alt="${esc(c.title)} course banner" width="800" height="450" fetchpriority="high">
            ${o.video ? `<button class="cx-card__play" type="button" data-yt="${o.video}" aria-label="Play the course preview video"><span>${ico('i-play')}</span>Preview</button>` : ''}
          </div>
          <div class="cx-card__body">
            <p class="cx-price"><b>${big}</b>${strike ? `<s>${strike}</s>` : ''}</p>
            <p class="cx-price__note">${esc(priceNote)}</p>
            ${offerUntil ? `<span class="cx-promo">${ico('i-clock')}Offer ends ${esc(offerUntil)}</span>` : c.group === 'upcoming' ? `<span class="cx-promo cx-promo--live"><i></i>Enrolment open</span>` : ''}
            <div class="cx-card__btns">
              <a class="btn btn--primary btn--lg" href="${enrollHref}" target="_blank" rel="noopener">${ico(c.bookByEmail ? 'i-mail' : 'i-send')}${enrollLabel}</a>
              <a class="btn btn--lg" href="${wa('I have a question about ' + c.title)}" target="_blank" rel="noopener">${ico('i-wa')}WhatsApp</a>
            </div>
            <h3>What you'll get</h3>
            <ul class="cx-gets">${gets.map(([i, t]) => `<li>${ico(i)}<span>${esc(t)}</span></li>`).join('')}</ul>
            ${feeRows.length ? `<h3>Fees</h3><ul class="cx-fees">${feeRows.map(([l, v]) => `<li><span>${esc(l)}</span><b>${esc(v)}</b></li>`).join('')}</ul>` : ''}
          </div>
        </aside>`;

  const hero = `
  <section class="cx-hero">
    <div class="shell">
      <nav class="cx-crumbs" aria-label="Breadcrumb"><ol><li><a href="${L.u('')}">Home</a></li><li><a href="${L.u('courses/')}">Courses</a></li><li><a href="${L.u(`course-category/${c.group === 'upcoming' ? 'upcoming-global-trainings' : c.group === 'devops' ? 'devops-courses' : c.group === 'specialty' ? 'cloud-speciality-courses' : 'cloud-computing'}/`)}">${esc(PROVIDER_TAG[c.cat[0]])}</a></li><li aria-current="page">${esc(c.short)}</li></ol></nav>
    </div>
  </section>
  <div class="shell cx-top">
    <div class="cx-main">
      <div class="cx-intro">
        <span class="cx-tag">${ico('i-cap')}${esc(PROVIDER_TAG[c.cat[0]])}${S.taglines.length ? ` · ${esc(S.taglines[0])}` : ''}</span>
        <h1>${esc(c.title)}</h1>
        <p class="cx-lead">${esc(o.meta && !/call \+92/i.test(o.meta) ? o.meta.replace(/\s*Introduction to Cloud Computing.*$/, '').replace(/\s*Starts [^.]*\./, '') : c.lead)}</p>
        <p class="cx-proof">${ico('i-award')}<b>700+</b> certified alumni <span class="cx-sep"></span>${ico('i-users')}<b>10,000+</b> students trained</p>
        <ul class="cx-feats">
          <li>${ico('i-cal')}${esc(startLabel)}</li>
          <li>${ico('i-clock')}${esc(c.duration || 'Flexible duration')}</li>
          <li>${ico('i-video')}${esc(c.mode || 'Online')}</li>
          ${S.certs.length ? `<li>${ico('i-award')}${S.certs.length} certification${S.certs.length > 1 ? 's' : ''}</li>` : ''}
        </ul>
        <div class="cx-intro__btns">${btn('#syllabus', 'View syllabus', { kind: 'soft', icon: 'i-file', lg: false })}${pdf ? `<a class="btn btn--soft" href="${pdf.url}" target="_blank" rel="noopener">${ico('i-download')}Course outline</a>` : ''}</div>
      </div>

      <section class="cx-sec" id="overview">
        <h2>Course overview</h2>
        ${(S.intro.length ? S.intro : []).map((p) => `<p class="cx-p">${esc(p)}</p>`).join('')}
        <div class="cx-cols">
          <div class="cx-box"><h3><span class="cx-box__ic">${ico3d(L.u, 'cap')}</span>What you'll learn</h3>${checklist(learn.map(esc), 'cx-list')}</div>
          <div class="cx-box"><h3><span class="cx-box__ic">${ico3d(L.u, 'users')}</span>Who this course is for</h3>${checklist(forWho.map(esc), 'cx-list')}</div>
        </div>
        ${needs.length ? `<h3 class="cx-h3b">Requirements</h3>
        <ol class="cx-reqs">${needs.map((p, i) => {
          if (/<b>/.test(p)) return `<li><span class="cx-reqs__n">${i + 1}</span><p>${p}</p></li>`;
          const cut = p.search(/\s(because|especially|is important|will|as)\s|[.;:]\s/);
          const head = cut > 25 && cut < 90 ? p.slice(0, cut).replace(/[,;:]$/, '') : p;
          const rest = head === p ? '' : p.slice(cut).replace(/^[.;:]\s*/, '').trim();
          return `<li><span class="cx-reqs__n">${i + 1}</span><p><b>${esc(head.charAt(0).toUpperCase() + head.slice(1))}</b>${rest ? `<small>${esc(rest.charAt(0).toUpperCase() + rest.slice(1))}</small>${rest.length > 150 ? '<button class="cx-reqs__more" type="button" data-reqmore>Read more</button>' : ''}` : ''}</p></li>`;
        }).join('')}</ol>` : ''}
        ${S.features.filter((f) => !learn.length || S.certs.length || f !== S.features[S.features.length - 1]).map((f) => `<h3 class="cx-h3b">${esc(f.title)}</h3>${checklist(f.items, 'cx-list checks--grid')}`).join('')}
        ${S.certs.length ? `
        <h3 class="cx-h3b">Certifications covered</h3>
        <div class="cx-certs">${S.certs.map((ct, i) => `<div class="cx-cert"><span class="icon-box has-3d">${ico3d(L.u, ['medal', 'shield', 'layers'][i % 3])}</span><div><b>${esc(ct.name)}</b><small>${ct.modules.length} exam module${ct.modules.length > 1 ? 's' : ''}</small></div></div>`).join('')}</div>` : ''}
      </section>
    </div>
    ${card}
  </div>`;

  let idx = 0;
  const idxStart = (gi) => S.groups.slice(0, gi).reduce((a, g) => a + g.modules.length, 0);
  const syllabus = nModules ? `
  <section class="cx-band" id="syllabus">
    <div class="shell cx-syl">
      <div>
        <div class="cx-syl__head">
          <div><h2>Course syllabus</h2>
            <p class="cx-meta"><span>${ico('i-layers')}<b>${nModules}</b> modules</span><span>${ico('i-file')}<b>${nTopics}</b> topics</span><span>${ico('i-clock')}${esc(c.duration || 'Flexible')}</span></p></div>
          <button class="ch-expand" type="button" data-expand>${ico('i-layers')}<span>Expand all</span></button>
        </div>
        <div class="cx-accwrap" data-accwrap>
        ${S.groups.map((g, gi) => `
        ${S.groups.length > 1 ? `<h3 class="cx-part"${g.modules.length && idxStart(gi) >= 8 ? ' data-more' : ''}>Part ${gi + 1} · ${esc(g.name)} <small>${g.modules.length} modules</small></h3>` : ''}
        <div class="modules modules--v2 cx-acc">${g.modules.map((m, i) => {
          const sub = m.topics.length ? `${m.topics.length} topic${m.topics.length > 1 ? 's' : ''}` : '';
          const k = idx++; const more = k >= 8 ? ' data-more' : '';
          const label = `${S.groups.length === 1 ? `Module ${i + 1}: ` : ''}${esc(m.title)}`;
          if (!m.topics.length && !m.desc.length) return `<div class="cx-acc__item cx-acc__item--plain"${more}><div><b>${label}</b></div></div>`;
          return `<details class="cx-acc__item"${more}${gi === 0 && i === 0 ? ' open' : ''}><summary><div><b>${label}</b><small>${sub}</small></div><span class="mtl__chev" aria-hidden="true">${ico('i-chev')}</span></summary>
            <div class="modules__body">${m.desc.map((d) => `<p>${esc(d)}</p>`).join('')}${m.topics.length ? `<ul>${m.topics.map((t) => `<li>${ico('i-play')}<span>${esc(t)}</span></li>`).join('')}</ul>` : ''}</div></details>`;
        }).join('')}</div>`).join('')}
        ${nModules > 8 ? `<button class="cx-showall" type="button" data-showall>${ico('i-layers')}Show all ${nModules} modules</button>` : ''}
        </div>
        ${S.notes.length ? `<div class="ch-notice">${ico('i-info')}<p><b>Please note:</b> ${S.notes.map(esc).join(' ')}</p></div>` : ''}
      </div>
      <aside class="cx-side">
        <div class="cx-lead-card">
          <div class="cx-lead-card__top"><span class="cx-lead-card__tag">${ico('i-star')}Programme lead</span></div>
          <div class="cx-lead-card__body">
            <span class="cx-lead-card__photo"><img src="${L.u('assets/v13/people/usman-circle.webp')}" alt="Muhammad Usman Khan" width="96" height="96" loading="lazy"><i title="Verified trainer">${ico('i-check')}</i></span>
            <b class="cx-lead-card__name">Muhammad Usman Khan</b>
            <small class="cx-lead-card__role">Managing Director · Multi-Cloud Trainer</small>
            <ul class="cx-lead-card__chips"><li>${ico('i-clock')}10+ years in cloud</li><li>${ico('i-award')}AWS · Azure · GCP · Alibaba certified</li></ul>
            <div class="cx-lead-card__btns"><a class="btn btn--primary" href="${L.u('about-us/')}">${ico('i-users')}All instructors</a><a class="btn btn--soft" href="https://www.linkedin.com/in/muhammad-usman-khan-9350681b" target="_blank" rel="noopener" aria-label="Muhammad Usman Khan on LinkedIn">${ico('i-in')}LinkedIn</a></div>
          </div>
        </div>
        ${pdf ? `<a class="ch-pdf mirror" href="${pdf.url}" target="_blank" rel="noopener"><span class="ch-pdf__ic">PDF</span><div><b>${esc(pdf.name)}</b><small>${esc(pdf.size)} · full outline</small></div>${ico('i-download')}</a>` : ''}
        ${S.terms.length ? `<div class="ch-notice">${ico('i-file')}<p><b>Terms:</b> ${S.terms.map(esc).join(' ')}</p></div>` : ''}
      </aside>
    </div>
  </section>` : '';

  const prov = { aws: /aws/i, azure: /azure/i, gcp: /google|gcp/i, devops: /devops/i, multi: /multi/i }[c.cat[0]];
  const qs = [...quotes.filter((q) => prov && prov.test(q.course)), ...quotes.filter((q) => !(prov && prov.test(q.course)))];
  const stories = qs.length ? `
  <section class="section">
    <div class="shell">
      <div class="cx-slider__head reveal"><div><span class="eyebrow">${ico('i-chat')}Student feedback</span><h2>Stories from <span class="hl">Sherdil Learners</span></h2><p>Unedited feedback from Sherdil students. <a href="${L.u('students-feedback/')}">Read all feedback</a></p></div><div class="cx-slider__ctrl"><button class="cx-slider__btn" type="button" data-prev aria-label="Previous story">${ico('i-left')}</button><button class="cx-slider__btn" type="button" data-next aria-label="Next story">${ico('i-right')}</button></div></div>
      <div class="cx-slider" data-slider data-autoplay="6000"><div class="cx-slider__track" data-track>${qs.map((q) => `<figure class="cx-quote cx-slide"><span class="cx-quote__mark" aria-hidden="true">&ldquo;</span><blockquote>${esc(q.quote)}</blockquote><figcaption><span class="quote__ini">${esc(q.initials)}</span><div><b>${esc(q.name)}</b><small>${esc(q.course)}</small></div></figcaption></figure>`).join('')}</div><div class="cx-slider__dots" data-dots></div></div>
    </div>
  </section>` : '';

  const faq = FAQS.filter((f) => /fee|exam|lab|miss|instal|payment|hold|job/i.test(f[1])).slice(0, 6);
  return hero + syllabus + stories + `
  <section class="section section--soft"><div class="shell">
      <div class="cx-slider__head reveal"><div><h2>Keep the <span class="hl">momentum going</span></h2><p>More programmes that build on the same skills. <a href="${L.u('courses/')}">See all courses</a></p></div><div class="cx-slider__ctrl"><button class="cx-slider__btn" type="button" data-prev aria-label="Previous course">${ico('i-left')}</button><button class="cx-slider__btn" type="button" data-next aria-label="Next course">${ico('i-right')}</button></div></div><div class="cx-slider" data-slider><div class="cx-slider__track cx-slider__track--courses" data-track>${related.map((r) => courseCard(L, r).replace('class="course c2"', 'class="course c2 cx-slide"')).join('')}</div><div class="cx-slider__dots" data-dots></div></div>
  </div></section>
  <section class="section cx-faq" id="faq"><div class="shell cx-faq__grid">
      <div class="cx-faq__side reveal">
        <span class="eyebrow">${ico('i-help')}FAQ</span>
        <h2>Frequently Asked <span class="hl">Questions</span></h2>
        <p>Everything you need to know about labs, fees, exams and policies before you enroll in ${esc(c.short)}.</p>
        <div class="cx-faq__help">
          <span class="icon-box has-3d">${ico3d(L.u, 'chat')}</span>
          <b>Still have a question?</b>
          <small>Our advisors reply on WhatsApp, usually the same working day.</small>
          <div class="cx-faq__btns"><a class="btn" href="${wa('I have a question about ' + c.title)}" target="_blank" rel="noopener">${ico('i-wa')}Ask on WhatsApp</a><a class="btn btn--soft" href="tel:+${CONTACT.wa}">${ico('i-phone')}Call us</a></div>
          <a class="cx-faq__all" href="${L.u('faqs/')}">See all FAQs ${ico('i-arrow')}</a>
        </div>
      </div>
      <div class="cx-faq__list">${faq.map(([, q, a], i) => `<details class="cx-faq__item reveal"${i === 0 ? ' open' : ''}><summary><span class="cx-faq__n">${String(i + 1).padStart(2, '0')}</span><span class="cx-faq__q">${esc(q)}</span><span class="cx-faq__pm" aria-hidden="true"></span></summary><div class="cx-faq__a"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </div></section>
  <section class="section section--tight"><div class="shell">
    <div class="cx-cta">
      <div class="cx-cta__bg" aria-hidden="true"><span class="cx-cta__orb cx-cta__orb--a"></span><span class="cx-cta__orb cx-cta__orb--b"></span><span class="cx-cta__grid"></span></div>
      <div class="cx-cta__copy">
        <span class="cx-cta__live"><i></i>${c.start ? `Next batch · ${fmtDate(c.start, true)}` : c.bookByEmail ? 'Book your slot' : 'Enrolment open'}</span>
        <h2>Ready to start <span>${esc(c.short)}</span>?</h2>
        <p>Join 10,000+ professionals trained by Sherdil IT Academy since 2017. Live classes, real cloud labs and expert trainers.</p>
        <ul class="cx-cta__ticks"><li>${ico('i-check')}Live classes</li><li>${ico('i-check')}Hands-on labs</li>${c.plans.length ? `<li>${ico('i-check')}Instalments</li>` : `<li>${ico('i-check')}Exam preparation</li>`}</ul>
        <div class="cx-cta__btns"><a class="btn btn--white btn--lg" href="${enrollHref}" target="_blank" rel="noopener">${ico(c.bookByEmail ? 'i-mail' : 'i-send')}${enrollLabel}</a><a class="btn btn--lg" href="${wa('I have a question about ' + c.title)}" target="_blank" rel="noopener">${ico('i-wa')}Ask on WhatsApp</a></div>
        <div class="cx-cta__proof"><span class="cx-cta__faces">${['azhar-niaz-lg', 'fawad-aslam', 'kashif-mehmood', 'm-zuber-khatib', 'hassan-ali-jauhar'].map((f) => `<img src="${L.u(`assets/img/people-hd/${f}.webp`)}" alt="" width="40" height="40" loading="lazy">`).join('')}</span><p><b>700+ certified alumni</b><small>AWS, Azure, Google Cloud, Alibaba & Kubernetes</small></p></div>
      </div>
      <div class="cx-cta__visual">
        <span class="cx-cta__ring" aria-hidden="true"></span>
        <figure class="cx-cta__frame"><img src="${L.u(`assets/v13/courses/${c.banner}.webp`)}" alt="${esc(c.title)}" width="800" height="450" loading="lazy"></figure>
        <div class="cx-cta__chip cx-cta__chip--price"><small>${offerPrice ? 'Year-end offer' : 'Course fee'}</small><b>${big}</b>${strike ? `<s>${strike}</s>` : ''}</div>
        <div class="cx-cta__chip cx-cta__chip--info">${ico(S.certs.length ? 'i-award' : 'i-clock')}<span><b>${S.certs.length ? `${S.certs.length} certification${S.certs.length > 1 ? 's' : ''}` : esc(c.duration || 'Flexible')}</b><small>${S.certs.length ? 'in one batch' : 'duration'}</small></span></div>
      </div>
    </div>
  </div></section>
  <dialog class="ytbox" data-ytbox aria-label="Course preview video"><div class="ytbox__frame" data-ytbox-frame></div><button class="glb__close" type="button" data-ytbox-close aria-label="Close video">&times;</button></dialog>`;
}

export const courseSchemaExtras = (c) => {
  const S = structure(c);
  return {
    syllabusSections: S.groups.flatMap((g) => g.modules.map((m) => ({ '@type': 'Syllabus', name: m.title, ...(m.topics.length ? { description: m.topics.join(', ') } : {}) }))).slice(0, 60),
    ...(S.prereq.length ? { coursePrerequisites: S.prereq.map((p) => p.replace(/<[^>]+>/g, '')) } : {}),
    ...(official(c.slug).video ? { video: { '@type': 'VideoObject', name: `${c.title} preview`, embedUrl: `https://www.youtube.com/embed/${official(c.slug).video}`, thumbnailUrl: `https://i.ytimg.com/vi/${official(c.slug).video}/hqdefault.jpg` } } : {}),
  };
};
