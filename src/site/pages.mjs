/*
 * Page definitions. Each page = { slug, nav, title, description, crumbs, schema(L), body(L) }.
 * slug '' is reserved for the homepage (index.html is hand-built and only patched by the build).
 * WordPress: each entry becomes a page template (page-<slug>.php) or, for courses, single-course.php.
 */
import { SITE, CONTACT, STATS, COURSES, COURSE_GROUPS, INSTRUCTORS, STORIES, CLIENTS, CLIENT_NAMES, PARTNERS, FAQS, CASES, CASE_CLIENTS, UPDATES, ALBUMS, PACKAGES, PROVIDER_TAG } from './data.mjs';
import { official, courseBody, courseSchemaExtras } from './course-page.mjs';
import { CLIENT_LIST, REGIONS, clientMap, logoWall, clientStrip } from './clients.mjs';
import { clientIntro, clientProcess, clientFaq, CLIENT_FAQS } from './clients-content.mjs';
import { FEEDBACK, feedbackHero, feedbackWall } from './feedback.mjs';
import { successHero, successFeatured, successWall, successLightbox } from './success.mjs';
import { POSTS, CATS, postPage, postSchema, postHead, blogList, blogListSchema, postsByCat, setKnownPaths } from './blog.mjs';
import { existsSync } from 'node:fs';
import { esc, ico, ico3d, pkr, fmtDate, wa, pageHero, head, section, btn, courseGrid, courseCard, filters, faqBlock, leadForm, statTiles, checklist, ctaBand, initials } from './lib.mjs';

const abs = (path) => `${SITE.url}/${path}`;
const COURSE_OPTIONS = COURSES.map((c) => c.title).concat(['Corporate / team training', 'Not sure yet, need advice']);
const upcoming = COURSES.filter((c) => c.group === 'upcoming');

/* shared side visual for page heroes: framed photo with a floating glass chip */
const heroPhoto = (L, img, alt, chip = '') => `
        <figure class="phero__photo mirror"><img src="${L.u(img)}" alt="${esc(alt)}" width="720" height="540" fetchpriority="high">${chip ? `<figcaption class="phero__chip">${chip}</figcaption>` : ''}</figure>`;

const COURSE_TABS = [['all', 'All Courses'], ['upcoming', 'Upcoming'], ['aws', 'AWS'], ['azure', 'Microsoft Azure'], ['gcp', 'Google Cloud'], ['alibaba', 'Alibaba Cloud'], ['multi', 'Multi-Cloud'], ['devops', 'DevOps'], ['special', 'Specialty']];

const itemList = (list) => ({
  '@type': 'ItemList',
  itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(`courses/${c.slug}/`), name: c.title })),
});

const pages = [];

/* ================================================================ COURSES (listing) */
pages.push({
  slug: 'courses', nav: 'courses',
  title: 'Cloud & DevOps Courses in Pakistan | AWS, Azure, GCP | Sherdil IT Academy',
  description: 'All Sherdil IT Academy courses: AWS 3-in-1, Azure 2-in-1, Google Cloud, Alibaba Cloud, Multi-Cloud Golden and DevOps. Live online and onsite in Karachi, with real fees and dates.',
  crumbs: [['Courses', 'courses/']],
  schema: () => [itemList(COURSES)],
  body: (L) => pageHero(L, {
    crumbs: [['Courses', 'courses/']], eyebrow: 'All courses', eyebrowIcon: 'i-cap',
    title: 'Cloud & DevOps Courses That <span class="hl">Get You Certified</span>',
    lead: 'Live, instructor-led AWS, Microsoft Azure, Google Cloud, Alibaba Cloud and DevOps programmes, online worldwide and onsite in Karachi. Real batches, real fees, cloud lab accounts included.',
    actions: btn(L.u('course-category/upcoming-global-trainings/'), 'Upcoming batches', { icon: 'i-cal' }) + btn(L.u('free-consultation/'), 'Free career consultation', { kind: 'glass' }),
    side: `<div class="phero__facts mirror">${[['16', 'Programmes', 'i-cap'], ['8', 'Batches open', 'i-cal'], ['700+', 'Certified alumni', 'i-award'], ['9+', 'Years teaching', 'i-star']].map(([n, l, i]) => `<div><span>${ico(i)}</span><b>${n}</b><small>${l}</small></div>`).join('')}</div>`,
  }) + section(`${head('Find your path', 'Choose a <span class="hl">Cloud Career Path</span>', 'Filter by cloud provider or show only batches with a confirmed start date.', { icon: 'i-cal' })}
      ${filters(COURSE_TABS)}
      ${courseGrid(L, COURSES)}
      <p class="grid-empty" hidden>No course in this category right now. <a href="${L.u('contact-us/')}">Ask an advisor</a>.</p>`, { id: 'all-courses' })
    + section(`<div class="split-form">
        <div class="split-form__copy reveal">
          ${head('Still deciding?', 'Not Sure Which Course <span class="hl">Fits You?</span>', 'Tell us your background and the course you are considering. A Sherdil advisor will reply on WhatsApp within one working day.', { icon: 'i-help', center: false })}
          ${checklist(['Live classes on Google Meet, every session recorded on the LMS', 'Your own cloud lab account during the course', 'Pay in monthly instalments', 'Exam preparation for official certifications'])}
        </div>
        ${leadForm(L, { subject: 'Course advice request', courseOptions: COURSE_OPTIONS, fields: ['name', 'email', 'phone', 'city', 'interest', 'message'], title: 'Get a course recommendation', button: 'Request a call back' })}
      </div>`, { soft: true }),
});

/* ================================================================ COURSE CATEGORIES */
for (const [key, g] of Object.entries(COURSE_GROUPS)) {
  const list = key === 'upcoming' ? upcoming.slice().sort((a, b) => (a.start || '9') < (b.start || '9') ? -1 : 1) : COURSES.filter((c) => c.group === key || (key === 'cloud' && c.group === 'upcoming' && !c.cat.includes('devops')));
  pages.push({
    slug: g.slug, nav: 'courses',
    title: `${g.name} | Sherdil IT Academy`,
    description: g.lead,
    crumbs: [['Courses', 'courses/'], [g.name, g.slug + '/']],
    schema: () => [itemList(list)],
    body: (L) => pageHero(L, {
      crumbs: [['Courses', 'courses/'], [g.name, g.slug + '/']], eyebrow: key === 'upcoming' ? 'Batch schedule' : 'Course category', eyebrowIcon: key === 'upcoming' ? 'i-cal' : 'i-layers',
      title: esc(g.name), lead: esc(g.lead),
      actions: btn(L.u('courses/'), 'All courses', { icon: 'i-cap' }) + btn(wa(`I want to know about ${g.name}`), 'Ask on WhatsApp', { kind: 'glass', icon: 'i-wa', ext: true }),
    }) + (key === 'upcoming' ? section(`${head('Next start dates', 'Upcoming <span class="hl">Batch Schedule</span>', 'Dates and fees from the official academy schedule. Year-end offers are valid until 30 Dec 2026.', { icon: 'i-cal' })}
      <div class="batch-table reveal" role="table" aria-label="Upcoming batches">
        <div class="batch-table__row batch-table__row--head" role="row"><span role="columnheader">Course</span><span role="columnheader">Starts</span><span role="columnheader">Schedule</span><span role="columnheader">Mode</span><span role="columnheader">Fee</span><span role="columnheader"><span class="sr">Action</span></span></div>
        ${list.map((c) => `<div class="batch-table__row" role="row"><span role="cell"><a href="${L.u(`courses/${c.slug}/`)}"><b>${esc(c.title)}</b></a><small>${esc(PROVIDER_TAG[c.cat[0]])}</small></span><span role="cell">${c.start ? `<time datetime="${c.start}">${fmtDate(c.start)}</time>` : 'Starting soon'}</span><span role="cell">${esc(c.schedule || 'To be announced')}</span><span role="cell">${esc(c.mode || '')}</span><span role="cell"><b>${c.price ? pkr(c.price) : 'On request'}</b></span><span role="cell"><a class="c2__btn c2__btn--ghost" href="${L.u(`courses/${c.slug}/`)}">Details</a></span></div>`).join('')}
      </div>`) : '') + section(`${key === 'upcoming' ? head('Reserve your seat', 'Batches <span class="hl">Starting Soon</span>', '', { icon: 'i-rocket' }) : ''}${courseGrid(L, list)}`, { soft: key === 'upcoming' }),
  });
}

/* ================================================================ COURSE DETAIL (full official content, see course-page.mjs) */
for (const c of COURSES) {
  const url = `courses/${c.slug}/`;
  const o = official(c.slug);
  const related = COURSES.filter((x) => x !== c && x.cat.some((k) => c.cat.includes(k)));
  const rel = related.concat(COURSES.filter((x) => x !== c && !related.includes(x) && x.group === 'upcoming')).slice(0, 8);
  const desc = (o.meta && !/call \+92/i.test(o.meta) ? o.meta.replace(/\s*Introduction to Cloud Computing.*$/, '').replace(/\s*Starts [^.]*\./, '') : `${c.lead} ${c.price ? `Fee ${pkr(c.price)}.` : ''} ${c.start ? `Starts ${fmtDate(c.start, true)}.` : ''}`).replace(/\s+/g, ' ').trim().slice(0, 300);
  pages.push({
    slug: url.slice(0, -1), nav: 'courses',
    title: `${c.title} | ${c.provider} Training in Pakistan | Sherdil`,
    description: desc,
    ogImage: `assets/v13/courses/${c.banner}.webp`,
    crumbs: [['Courses', 'courses/'], [c.short, url]],
    schema: () => [{
      '@type': 'Course', name: c.title, description: desc, url: abs(url), image: abs(`assets/v13/courses/${c.banner}.webp`),
      provider: { '@type': 'EducationalOrganization', name: SITE.name, sameAs: SITE.url },
      ...(c.certs ? { educationalCredentialAwarded: c.certs.join(', ') } : {}),
      ...(c.price ? { offers: { '@type': 'Offer', category: 'Paid', price: c.lump || c.price, priceCurrency: 'PKR', availability: 'https://schema.org/InStock', url: abs(url) } } : {}),
      hasCourseInstance: {
        '@type': 'CourseInstance',
        courseMode: /onsite/i.test(c.mode || '') ? ['Online', 'Onsite'] : 'Online',
        ...(c.start ? { startDate: c.start } : {}),
        ...(c.duration ? { courseWorkload: c.duration } : {}),
        location: { '@type': 'Place', name: 'Sherdil IT Academy', address: CONTACT.address },
      },
      ...courseSchemaExtras(c),
    }],
    body: (L, ctx) => courseBody(c, L, rel, ctx.quotes),
  });
}

/* ================================================================ ABOUT */
pages.push({
  slug: 'about-us', nav: 'about',
  title: 'About Sherdil IT Academy | Multi-Cloud & DevOps Trainers in Pakistan',
  description: 'Sherdil IT Academy, established in 2017 in Karachi, is an authorised AWS and Alibaba Cloud training partner teaching AWS, Azure, Google Cloud, Alibaba Cloud and DevOps worldwide.',
  crumbs: [['About Us', 'about-us/']],
  schema: () => [{ '@type': 'AboutPage', name: 'About Sherdil IT Academy', url: abs('about-us/') }],
  body: (L) => pageHero(L, {
    crumbs: [['About Us', 'about-us/']], eyebrow: 'Since 2017', eyebrowIcon: 'i-info',
    title: 'Pakistan\'s First <span class="hl">Multi-Cloud</span> Academy',
    lead: 'Sherdil IT Academy was established in 2017 to give professionals and students worldwide practical Multi-Cloud and DevOps skills, onsite in Karachi and online.',
    actions: btn(L.u('courses/'), 'Explore courses', { icon: 'i-cap' }) + btn(L.u('contact-us/'), 'Contact us', { kind: 'glass', icon: 'i-phone' }),
    side: heroPhoto(L, 'assets/img/photos/anniv7-group.webp', 'Sherdil students and trainers at the 7th anniversary meetup, 2024', `${ico('i-award')}<span><b>10,000+</b> professionals trained</span>`),
  }) + section(`<div class="about-split">
        <div class="about-split__media reveal">
          <img class="about-split__a" src="${L.u('assets/img/photos/lab-2017-a.webp')}" alt="Sherdil IT Academy lab in 2017" loading="lazy" width="640" height="480">
          <img class="about-split__b" src="${L.u('assets/img/photos/anniv7-award.webp')}" alt="Award ceremony at the 7th anniversary, 2024" loading="lazy" width="420" height="420">
          <span class="about-split__badge mirror">${ico('i-cal')}<b>Est. 2017</b><small>Karachi, Pakistan</small></span>
        </div>
        <div class="about-split__copy reveal">
          ${head('Welcome to Sherdil IT Academy', 'Your Gateway to <span class="hl">Multi-Cloud & DevOps</span>', '', { icon: 'i-star', center: false })}
          <p>We are an authorised <b>AWS</b> and <b>Alibaba Cloud</b> training partner, covering AWS, Google Cloud, Microsoft Azure, Alibaba Cloud, DevOps and Multi-Cloud advanced networking. Our mission is to prepare professionals and enthusiasts around the world for Multi-Cloud and DevOps careers.</p>
          <p>Training is industry-aligned and delivered by working cloud engineers, live on Google Meet and onsite at Sherdil House in Karachi.</p>
          <div class="partner-strip">${PARTNERS.slice(0, 3).map(([n, f]) => `<img src="${L.u(`assets/img/logos/${f}.webp`)}" alt="${esc(n)}" loading="lazy" width="150" height="60">`).join('')}</div>
        </div>
      </div>`)
    + section(`${head('Sherdil believes in', 'Think. Learn. <span class="hl">Earn.</span>', 'Three ideas behind every course we teach.', { icon: 'i-target' })}
      <div class="vcards">${[
        ['target', 'Think with clarity', 'Look at real facts and figures, and at current and future demand, before taking an opportunity.'],
        ['cap', 'Learn with purpose', 'Build confidence and push yourself to learn harder for a better career.'],
        ['trophy', 'Earn with potential', 'The more you learn, the more you can earn.'],
      ].map(([i, t, p], n) => `<article class="value mirror reveal"><span class="value__n">0${n + 1}</span><span class="icon-box has-3d">${ico3d(L.u, i === 'target' ? 'shield' : i)}</span><h3>${t}</h3><p>${p}</p></article>`).join('')}</div>`, { soft: true })
    + section(`${head('Our stats', 'Numbers That <span class="hl">Speak</span>', '', { icon: 'i-trend' })}${statTiles(STATS)}`)
    + section(`${head('Learn from practitioners', 'Meet Our <span class="hl">Instructors</span>', 'Certified cloud professionals who teach what they use at work every day.', { icon: 'i-users' })}
      <div class="people">${INSTRUCTORS.map((p) => `<article class="person mirror reveal">${p.img ? `<img src="${L.u(p.img)}" alt="${esc(p.name)}" loading="lazy" width="240" height="240">` : `<span class="person__ini" aria-hidden="true">${initials(p.name)}</span>`}<h3>${esc(p.name)}</h3><p>${esc(p.role)}</p><a class="person__li" href="${p.li}" target="_blank" rel="noopener" aria-label="${esc(p.name)} on LinkedIn">${ico('i-in')}Visit profile</a></article>`).join('')}</div>`, { soft: true })
    + section(`${head('Trusted by teams', 'Our <span class="hl">Clients</span>', `Corporate training for ${CLIENT_LIST.length} companies across South Asia, the Middle East, Europe and North America.`, { icon: 'i-building' })}
      ${clientStrip(L, 18)}
      <p class="center-cta">${btn(L.u('our-clients/'), 'See all clients', { kind: 'soft', icon: 'i-arrow', lg: false })}</p>`),
});

/* ================================================================ CONTACT */
pages.push({
  slug: 'contact-us', nav: 'contact',
  title: 'Contact Sherdil IT Academy | Enroll or Ask a Question',
  description: 'Contact Sherdil IT Academy in Karachi: WhatsApp +92 331 8367709, call +92 336 3440762 or email training@sherdil.org. Offices in Pakistan, UAE and USA.',
  crumbs: [['Contact Us', 'contact-us/']],
  schema: () => [{ '@type': 'ContactPage', name: 'Contact Sherdil IT Academy', url: abs('contact-us/') }],
  body: (L) => pageHero(L, {
    crumbs: [['Contact Us', 'contact-us/']], eyebrow: 'Get in touch', eyebrowIcon: 'i-phone',
    title: 'Let\'s Talk About Your <span class="hl">Cloud Career</span>',
    lead: 'Questions about courses, batches or corporate training? Message us on WhatsApp, call, email or visit Sherdil House in Karachi. Office hours: ' + CONTACT.hours + '.',
    actions: btn(wa('Hello Sherdil IT Academy, I have a question'), 'Chat on WhatsApp', { icon: 'i-wa', ext: true }) + btn(`tel:+${CONTACT.wa}`, 'Call +92 331 8367709', { kind: 'glass', icon: 'i-phone' }),
  }) + section(`
      <div class="channels channels--4 reveal">
        ${[[wa('Hello Sherdil IT Academy'), 'ch--wa', 'i-wa', 'WhatsApp', CONTACT.waText, true], [`tel:+${CONTACT.wa}`, '', 'i-phone', 'Call & WhatsApp', CONTACT.waText], [`tel:${CONTACT.phone2Tel}`, '', 'i-phone', 'Call', CONTACT.phone2], [`mailto:${CONTACT.email}`, '', 'i-mail', 'Email', CONTACT.email]]
          .map(([h, c, i, b, s, ext]) => `<a class="mirror" href="${h}"${ext ? ' target="_blank" rel="noopener"' : ''}><span class="ch ${c}">${ico(i)}</span><div><b>${b}</b><small>${esc(s)}</small></div>${ico('i-right', 'ico chev')}</a>`).join('')}
      </div>
      <div class="contact-split">
        ${leadForm(L, { title: 'Send us a message', sub: 'We reply by email or phone, usually the same working day.', subject: 'Contact form', courseOptions: COURSE_OPTIONS, fields: ['name', 'phone', 'email', 'subject', 'interest', 'message'], button: 'Send message' })}
        <div class="offices">${CONTACT.offices.map((o, i) => `<article class="office-card mirror reveal"><span class="office-card__flag">${o.flag}</span><div><h3>${esc(o.name)}</h3>${o.lines.map((l) => `<p>${esc(l)}</p>`).join('')}${o.phones.map((p) => `<p class="office-card__ph">${ico('i-phone')}${esc(p)}</p>`).join('')}${i === 0 ? `<p class="office-card__ph">${ico('i-clock')}${esc(CONTACT.hours)}</p><a class="chip chip--blue" href="${CONTACT.maps}" target="_blank" rel="noopener">Get directions ${ico('i-pin')}</a>` : ''}</div></article>`).join('')}</div>
      </div>
      <div class="map-frame mirror reveal"><iframe title="Map: Sherdil House, North Nazimabad, Karachi" src="https://maps.google.com/maps?q=Sherdil%20House%20North%20Nazimabad%20Karachi&z=15&output=embed" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`),
});

/* ================================================================ FAQ */
pages.push({
  slug: 'faqs', nav: 'stories',
  title: 'FAQs: Courses, Fees & Enrolment | Sherdil IT Academy',
  description: 'Answers about Sherdil IT Academy courses, live classes, cloud lab accounts, instalments, exam fees, refunds and batch holds.',
  crumbs: [['FAQs', 'faqs/']],
  schema: () => [{ '@type': 'FAQPage', mainEntity: FAQS.map(([, q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }],
  body: (L) => {
    const groups = [...new Set(FAQS.map((f) => f[0]))];
    return pageHero(L, {
      crumbs: [['FAQs', 'faqs/']], eyebrow: 'Help centre', eyebrowIcon: 'i-help',
      title: 'Frequently Asked <span class="hl">Questions</span>',
      lead: 'Everything about our courses, live classes, labs, fees and policies. Can\'t find your answer? Our team is one message away.',
      actions: btn(wa('I have a question about Sherdil courses'), 'Ask on WhatsApp', { icon: 'i-wa', ext: true }),
      side: `<div class="faq-jump mirror">${groups.map((g) => `<a href="#${g.toLowerCase().replace(/[^a-z]+/g, '-')}">${ico('i-right')}${esc(g)}<small>${FAQS.filter((f) => f[0] === g).length} questions</small></a>`).join('')}</div>`,
    }) + groups.map((g, i) => section(faqBlock(FAQS.filter((f) => f[0] === g), { title: esc(g), lead: '', open: i === 0 }), { id: g.toLowerCase().replace(/[^a-z]+/g, '-'), soft: i % 2 === 1, tight: true })).join('')
      + section(ctaBand(L, { title: 'Still have questions?', text: 'Talk to a Sherdil advisor on WhatsApp or book a free career consultation.', primary: btn(L.u('contact-us/'), 'Contact now', { kind: 'white', icon: 'i-phone' }), secondary: btn(L.u('free-consultation/'), 'Free consultation', { kind: 'ghost-light' }) }), { tight: true });
  },
});

/* ================================================================ FREE CONSULTATION */
pages.push({
  slug: 'free-consultation', nav: 'programs',
  title: 'Free Career Consultation for Cloud & DevOps | Sherdil IT Academy',
  description: 'Book a free career consultation with Sherdil IT Academy. Tell us your background and get advice on AWS, Azure, Google Cloud and DevOps certification paths.',
  crumbs: [['Free Career Consultation', 'free-consultation/']],
  schema: () => [],
  body: (L) => pageHero(L, {
    crumbs: [['Free Career Consultation', 'free-consultation/']], eyebrow: 'Multi-Cloud & DevOps training academy', eyebrowIcon: 'i-headset',
    title: 'Transform Your IT Career with <span class="hl">Cloud & DevOps</span> Certifications',
    lead: 'Live, hands-on training from an authorised AWS and Alibaba Cloud training partner, preparing you for AWS, Azure, Google Cloud and DevOps certifications.',
    actions: btn(L.u('courses/'), 'Explore courses', { icon: 'i-cap' }) + btn(wa('I want a free career consultation'), 'WhatsApp us', { kind: 'glass', icon: 'i-wa', ext: true }),
    side: `<div class="phero__form">${leadForm(L, { title: 'Book your free career consultation', sub: 'A Sherdil advisor will contact you within one working day.', subject: 'Free career consultation', courseOptions: COURSE_OPTIONS, fields: ['name', 'email', 'phone', 'city', 'interest'], button: 'Request a call back' })}</div>`,
  }) + section(`${head('The challenge', 'Is This <span class="hl">You?</span>', '', { icon: 'i-target' })}
      <div class="pain">${[['brief', 'Stuck in a low-paying IT job'], ['monitor', 'Tried self-learning but it did not work'], ['cloud', 'Confused about which cloud to learn'], ['cap', 'Fresh graduate with no direction']].map(([i, t]) => `<article class="pain__item mirror reveal"><span class="icon-box has-3d">${ico3d(L.u, i === 'brief' ? 'building' : i)}</span><h3>${t}</h3></article>`).join('')}</div>`, { soft: true })
    + section(`${head('The solution', 'Why Sherdil Is <span class="hl">Different</span>', '', { icon: 'i-star' })}
      <div class="vcards">${[
        ['play', 'Hands-on, live training', 'Live classes on Google Meet with hands-on labs. Every session is recorded on the LMS.'],
        ['medal', 'Authorised training partner', 'Authorised for AWS and Alibaba Cloud, and we also train on Microsoft Azure and Google Cloud.'],
        ['users', 'Career-first approach', 'We prepare you for official exams. Jobs are not guaranteed, but with your consent we share graduate profiles with companies that approach us.'],
        ['cloud', 'Your own lab account', 'Every student gets an individual lab account, no shared resources.'],
      ].map(([i, t, p]) => `<article class="value mirror reveal"><span class="icon-box has-3d">${ico3d(L.u, i)}</span><h3>${t}</h3><p>${p}</p></article>`).join('')}</div>`)
    + section(`${head('How it works', 'Your Path to <span class="hl">Cloud Certification</span>', '', { icon: 'i-rocket' })}
      <ol class="steps">${[['Choose your path', 'Pick AWS, Azure, Google Cloud or DevOps with an advisor.'], ['Enroll & get access', 'Register, receive your lab credentials and join the LMS.'], ['Learn & practise', 'Live sessions, labs, projects and exam preparation.'], ['Get certified', 'Sit the official exam, with CV and interview preparation.']].map(([t, p], i) => `<li class="step mirror reveal"><span class="step__n">${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>`, { soft: true })
    + section(`${head('Our programmes', 'Career-Changing <span class="hl">Certifications</span>', '', { icon: 'i-cap' })}${courseGrid(L, COURSES.filter((c) => ['aws-3in1-weekdays', 'azure-2-in-1-course-outline', 'devops-engineer'].includes(c.slug)))}
      <p class="center-cta">${btn(L.u('courses/'), 'View all courses', { icon: 'i-arrow' })}</p>`)
    + section(faqBlock([
      ['', 'Do I need prior cloud experience?', 'No. The programmes are designed for beginners; basic IT knowledge helps.'],
      ['', 'What if I fail the certification exam?', 'Results are not guaranteed. The exam fee is not part of any course fee, and a retake is paid to the exam provider.'],
      ['', 'Can I pay in instalments?', 'Yes: 3 instalments for 4-month courses, 5 for 6-month programmes and 6 to 7 for 8-month programmes.'],
      ['', 'Are classes live or recorded?', 'Live and interactive on Google Meet, and every session is recorded on the LMS.'],
      ['', 'Do you help with job placement?', 'There is no job guarantee. We help with CV optimisation and interview preparation, and share graduate profiles with consent.'],
      ['', 'Which cloud should I learn first?', 'AWS has the most jobs, Azure leads in enterprise and government, and Google Cloud is strong in AI and ML. An advisor can help you choose.'],
    ], { title: 'Common <span class="hl">Questions</span>' }), { soft: true, tight: true }),
});

/* ================================================================ SPONSORSHIP */
const DONATE = 'https://academy.sherdil.org/donate/';
pages.push({
  slug: 'sponsorship', nav: 'programs',
  title: 'Sponsor a Student\'s Cloud Training ($299) | Sherdil IT Academy',
  description: 'Sponsor a motivated student\'s cloud training at Sherdil IT Academy for $299. Sponsored students get full LMS access, cloud labs, mock exams and a certificate.',
  crumbs: [['Sponsorship Program', 'sponsorship/']],
  schema: () => [],
  body: (L) => pageHero(L, {
    crumbs: [['Sponsorship Program', 'sponsorship/']], eyebrow: 'Students sponsorship program', eyebrowIcon: 'i-heart',
    title: 'One Sponsorship, <span class="hl">One Entire Career</span>',
    lead: 'Cover a motivated student\'s training fee for $299. Sponsored students get the same trainers, resources and support as every other Sherdil student.',
    actions: btn(DONATE, 'Sponsor a student, $299', { icon: 'i-heart', ext: true }) + btn('#terms', 'Program terms', { kind: 'glass', icon: 'i-file' }),
    side: heroPhoto(L, 'assets/img/photos/award-lunch-2024-a.webp', 'Sherdil students receiving awards, 2024', `${ico('i-heart')}<span><b>$299</b> per student</span>`),
  }) + section(`${head('How it works', 'How the <span class="hl">Sponsorship</span> Works', 'Any individual, professional or organisation can sponsor a student.', { icon: 'i-heart' })}
      <ol class="steps steps--3">${[['Sponsor a student', 'Pay the programme fee to fund one student\'s training.'], ['Student criteria', 'Passionate, committed and willing to learn, but unable to afford the training.'], ['Full enrolment', 'Once sponsored, the student is a regular student with full access.']].map(([t, p], i) => `<li class="step mirror reveal"><span class="step__n">${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>`, { soft: true })
    + section(`<div class="about-split">
        <div class="about-split__copy reveal">
          ${head('Why this program matters', 'Everything a <span class="hl">Sponsored Student</span> Gets', '', { icon: 'i-check', center: false })}
          ${checklist(['Lifetime LMS access', 'Cloud environment access for labs (twice a week, as the trainer schedules)', 'Mock exam account access', 'Sherdil IT Academy certificate on successful completion'])}
          <p class="note">Applies to single-cloud or DevOps batches. Multi-Cloud Golden, Premium and career growth programmes have their own fee structure.</p>
          <p>${btn(DONATE, 'Sponsor a student, $299', { icon: 'i-heart', ext: true })}</p>
        </div>
        <div class="about-split__media reveal">
          <img class="about-split__a" src="${L.u('assets/img/photos/class-whiteboard-2017.webp')}" alt="Sherdil class at the whiteboard" loading="lazy" width="640" height="480">
          <img class="about-split__b" src="${L.u('assets/img/photos/anniv6-award.webp')}" alt="Student receiving a certificate" loading="lazy" width="420" height="420">
        </div>
      </div>`)
    + section(`${head('Terms & conditions', 'Program Terms & <span class="hl">Policies</span>', 'Please read these before sponsoring.', { icon: 'i-file' })}
      <ol class="terms">${[['Student eligibility', 'Students need genuine interest and commitment. The academy approves eligibility.'], ['Equal treatment', 'No discrimination in access, training or support.'], ['Non-refundable', 'The sponsorship fee is non-refundable and non-transferable.'], ['Attendance & performance', 'Regular attendance and participation are mandatory; non-compliance may lead to removal.'], ['Resource usage', 'Cloud labs must be used responsibly; oversized or unnecessary instances may end access.'], ['Access duration', 'LMS access is for life; lab access is scheduled.'], ['Certification', 'Certificates are issued only after all requirements are met.'], ['Program rights', 'The academy may change the structure, schedule or policies.']].map(([t, p], i) => `<li class="mirror reveal"><span>${String(i + 1).padStart(2, '0')}</span><div><b>${t}</b><p>${p}</p></div></li>`).join('')}</ol>`, { id: 'terms', soft: true }),
});

/* ================================================================ CO-LEARNING */
pages.push({
  slug: 'co-learning-space', nav: 'programs',
  title: 'Co-Learning Space for Cloud Learners in Karachi | Sherdil IT Academy',
  description: 'Sherdil Co-Learning Space in Karachi: Bronze, Silver, Golden and Online packages from PKR 20,000/month with AWS and Google Cloud labs, mentorship and internship letters.',
  crumbs: [['Co-Learning Space', 'co-learning-space/']],
  schema: () => [],
  body: (L) => pageHero(L, {
    crumbs: [['Co-Learning Space', 'co-learning-space/']], eyebrow: 'Study & lab space, Karachi', eyebrowIcon: 'i-building',
    title: 'A Co-Learning Space Built for <span class="hl">Cloud Learners</span>',
    lead: 'A desk, AWS and Google Cloud lab accounts, the full e-learning platform and senior mentors, at Sherdil House in Karachi or online.',
    actions: btn('#packages', 'See packages', { icon: 'i-layers' }) + btn(wa('I want to join the Co-Learning Space'), 'Ask on WhatsApp', { kind: 'glass', icon: 'i-wa', ext: true }),
    side: heroPhoto(L, 'assets/img/photos/campus-2017.webp', 'Students working in the Sherdil lab, Karachi', `${ico('i-clock')}<span><b>3 slots</b> daily, 9:30 AM to 12 AM</span>`),
  }) + section(`${head('Packages', 'Choose Your <span class="hl">Track</span>', 'Monthly packages, paid 100% in advance each month.', { icon: 'i-layers' })}
      <div class="pricing">${PACKAGES.map((p) => `<article class="plan mirror reveal${p.featured ? ' plan--featured' : ''}">${p.featured ? '<span class="plan__ribbon">Recommended</span>' : ''}<h3>${p.name}</h3><small>${esc(p.track)}</small><p class="plan__price"><b>${pkr(p.price)}</b><span>/month</span></p>${p.min ? `<p class="plan__min">${ico('i-cal')}Minimum ${p.min}</p>` : '<p class="plan__min">' + ico('i-globe') + 'Online, labs only</p>'}${checklist(p.items.map(esc))}<a class="btn ${p.featured ? 'btn--primary' : 'btn--soft'} btn--block" href="${wa(`I want to sign up for the ${p.name} Co-Learning package`)}" target="_blank" rel="noopener">${ico('i-wa')}Sign up now</a></article>`).join('')}</div>
      <p class="note">* The certificate from Sherdil's registered Dubai company costs an extra PKR 20,000 and is not included in the package price.</p>`, { id: 'packages', soft: true })
    + section(`<div class="cols-2">
        <div class="reveal">${head('Time slots', 'Available <span class="hl">Time Slots</span>', '', { icon: 'i-clock', center: false })}
          <div class="slots">${[['A', 'Morning', '9:30 AM to 2:00 PM'], ['B', 'Afternoon', '2:00 PM to 7:00 PM'], ['C', 'Evening', '7:00 PM to 12:00 AM']].map(([k, n, t]) => `<div class="slot mirror"><span>${k}</span><div><b>${n} slot</b><small>${t}</small></div></div>`).join('')}</div>
          ${head('', 'Prerequisites', '', { center: false })}
          ${checklist(['Basic understanding of cloud and DevOps (AWS, Multi-Cloud or DevOps experience recommended)', 'Commitment to self-paced study, projects and peer collaboration', 'Your own laptop with the required software', 'Active participation in career guidance sessions'])}
        </div>
        <div class="reveal">${head('Policies', 'Co-Learning <span class="hl">Policies</span>', '', { icon: 'i-shield', center: false })}
          ${checklist(['Use only your assigned seat and time slot', 'Entry only with a valid Co-Learning ID card', 'Daily attendance and daily task updates', 'No sharing of e-learning credentials, laptops or academy resources', 'Fees are paid before services start or renew; overdue payments may suspend access', 'Repeated absence, incomplete tasks or misconduct may lead to suspension', 'Announcements are shared in the Co-Learning WhatsApp group', 'Keep a professional, respectful and collaborative environment'], 'checks--sm')}
        </div>
      </div>`),
});

/* ================================================================ E-LEARNING */
pages.push({
  slug: 'sherdil-elearning', nav: 'programs',
  title: 'Sherdil E-Learning | Online Cloud & DevOps Courses',
  description: 'Sherdil E-Learning (elearning.sherdil.org): self-paced Multi-Cloud, DevOps, Linux and data courses, available 24/7 on any device.',
  crumbs: [['Sherdil E-Learning', 'sherdil-elearning/']],
  schema: () => [],
  body: (L) => pageHero(L, {
    crumbs: [['Sherdil E-Learning', 'sherdil-elearning/']], eyebrow: 'Learn at your own pace', eyebrowIcon: 'i-monitor',
    title: 'Elevate Your Career with <span class="hl">Online Learning</span>',
    lead: 'Sherdil E-Learning brings Multi-Cloud, DevOps and more to your screen, 24/7, for beginners and working professionals.',
    actions: btn(CONTACT.elearning, 'Visit elearning.sherdil.org', { icon: 'i-arrow', ext: true }) + btn(L.u('courses/'), 'Live courses', { kind: 'glass', icon: 'i-cap' }),
    side: heroPhoto(L, 'assets/img/photos/training-10pearls-a.webp', 'Sherdil cloud training session', `${ico('i-clock')}<span><b>24/7</b> access</span>`),
  }) + section(`${head('Why Sherdil E-Learning', 'Five Reasons to <span class="hl">Learn With Us</span>', '', { icon: 'i-star' })}
      <div class="vcards vcards--5">${[
        ['users', 'Expert-led courses', 'Practical learning paths from experienced instructors, aligned with recognised certifications.'],
        ['clock', 'Flexible learning', 'Learn at your own pace; the platform is open 24/7 around your other commitments.'],
        ['layers', 'Broad catalogue', 'Multi-Cloud, DevOps, Data Science, Linux and more.'],
        ['play', 'Interactive content', 'Hands-on projects and real-world case studies, not just slides.'],
        ['globe', 'Affordable & accessible', 'Competitive pricing, payment options and mobile-friendly access worldwide.'],
      ].map(([i, t, p], n) => `<article class="value mirror reveal"><span class="value__n">0${n + 1}</span><span class="icon-box has-3d">${ico3d(L.u, i)}</span><h3>${t}</h3><p>${p}</p></article>`).join('')}</div>`, { soft: true })
    + section(ctaBand(L, { title: 'Start your learning journey today', text: 'Create your account on Sherdil E-Learning and start with the free previews.', primary: btn(CONTACT.elearning, 'Subscribe now', { kind: 'white', icon: 'i-arrow', ext: true }), secondary: btn(L.u('contact-us/'), 'Talk to us', { kind: 'ghost-light' }) }), { tight: true }),
});

/* ================================================================ SUCCESS STORIES */
const provOf = (cert) => /Kubernetes/.test(cert) ? 'k8s' : /Azure/.test(cert) ? 'azure' : /Google/.test(cert) ? 'gcp' : /Alibaba/.test(cert) ? 'alibaba' : 'aws';
pages.push({
  slug: 'students-success-stories', nav: 'stories',
  title: 'Student Success Stories | 700+ Certified Alumni | Sherdil IT Academy',
  description: 'Certified Sherdil IT Academy alumni: AWS Solutions Architect, Azure Administrator and Security Engineer, Google Cloud, Alibaba Cloud and Kubernetes (CKA) certifications earned by our students, with certificates.',
  crumbs: [['Success Stories', 'students-success-stories/']],
  schema: () => [],
  body: (L) => successHero(L) + successFeatured(L) + successWall(L) + successLightbox()
    + section(ctaBand(L, { title: 'Your certificate could be next', text: 'Join an upcoming batch and prepare for your first cloud certification with Sherdil.', primary: btn(L.u('course-category/upcoming-global-trainings/'), 'See upcoming batches', { kind: 'white', icon: 'i-cal' }), secondary: btn(L.u('free-consultation/'), 'Free consultation', { kind: 'ghost-light' }) }), { tight: true }),
});

/* ================================================================ GALLERY */
pages.push({
  slug: 'gallery', nav: 'stories',
  title: 'Gallery: Sherdil Training, Meetups & Events',
  description: 'Photos from Sherdil IT Academy classes, annual student meetups, award ceremonies, ITCN Asia, GITEX Dubai and AWS sessions since 2017.',
  crumbs: [['Gallery', 'gallery/']],
  schema: () => [],
  body: (L) => {
    const years = [...new Set(ALBUMS.map((a) => a[1]))];
    return pageHero(L, {
      crumbs: [['Gallery', 'gallery/']], eyebrow: 'Our gallery', eyebrowIcon: 'i-video',
      title: 'Moments from <span class="hl">Sherdil</span> Since 2017',
      lead: 'Classes, annual student meetups, award ceremonies and tech expos: a look at our learning community.',
    }) + section(`${filters([['all', 'All years'], ...years.map((y) => [String(y), String(y)])])}
      ${ALBUMS.map(([name, y, photos]) => `<div class="album fitem" data-cat="${y}">
        <div class="album__head reveal"><h2>${esc(name)}</h2><span class="tag">${ico('i-cal')}${y}</span></div>
        <div class="album__grid">${photos.map((p, i) => `<button class="album__ph mirror reveal" type="button" data-full="${L.u(`assets/img/photos/${p}.webp`)}" data-caption="${esc(name)}"><img src="${L.u(`assets/img/photos/${p}.webp`)}" alt="${esc(name)}, photo ${i + 1}" loading="lazy" width="600" height="450"></button>`).join('')}</div>
      </div>`).join('')}
      <dialog class="glb" data-glb aria-label="Photo viewer"><img src="" alt="" data-glb-img><p data-glb-cap></p><button class="glb__btn glb__btn--prev" type="button" data-glb-prev aria-label="Previous photo">${ico('i-left')}</button><button class="glb__btn glb__btn--next" type="button" data-glb-next aria-label="Next photo">${ico('i-right')}</button><button class="glb__close" type="button" data-glb-close aria-label="Close">&times;</button></dialog>`);
  },
});

/* ================================================================ CLIENTS (map + wall, see clients.mjs) */
pages.push({
  slug: 'our-clients', nav: 'about',
  title: 'Corporate Cloud & DevOps Training Clients | Sherdil IT Academy',
  description: `Corporate AWS, Azure, Google Cloud and DevOps training for ${CLIENT_LIST.length} companies in Pakistan, the Middle East, Europe and North America, including KE, Safepay, King Saud Medical City and Sanofi. Onsite or online.`,
  crumbs: [['Our Clients', 'our-clients/']],
  schema: () => [{ '@type': 'FAQPage', mainEntity: CLIENT_FAQS.map(([, q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }, { '@type': 'Service', name: 'Corporate cloud and DevOps training', serviceType: 'Corporate IT training', provider: { '@id': SITE.url + '/#org' }, areaServed: ['South Asia', 'Middle East', 'North Africa', 'Europe', 'North America'], url: abs('our-clients/') }, { '@type': 'ItemList', name: 'Sherdil IT Academy corporate training clients', numberOfItems: CLIENT_LIST.length, itemListElement: CLIENT_LIST.map((c, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Organization', name: c.name, logo: abs(c.file) } })) }],
  body: (L) => pageHero(L, {
    crumbs: [['Our Clients', 'our-clients/']], eyebrow: 'Corporate training', eyebrowIcon: 'i-brief',
    title: 'Our Clients: <span class="hl">Corporate Training</span> for Teams Worldwide',
    lead: `Tailored corporate training in cloud, DevOps and security, onsite or online, for ${CLIENT_LIST.length} companies in South Asia, the Middle East, Europe and North America.`,
    actions: btn('#client-map', 'Explore the client map', { icon: 'i-globe' }) + btn('#team-training', 'Train my team', { kind: 'glass', icon: 'i-users' }),
    side: `<div class="phero__facts mirror">${REGIONS.map((r) => `<div><span>${ico('i-pin')}</span><b>${r.clients.length}</b><small>${esc(r.short || r.name)}</small></div>`).join('')}</div>`,
  }) + clientIntro(L) + clientMap(L)
    + section(clientProcess(), { soft: true })
    + section(clientFaq(), { tight: true })
    + section(`<div class="split-form" id="team-training">
        <div class="split-form__copy reveal">
          ${head('Training for your team?', 'Tell Us the Skills <span class="hl">Your Team Needs</span>', 'We will contact you within one working day with a plan and quote.', { icon: 'i-users', center: false })}
          ${checklist(['Cloud security, DevOps & automation', 'Multi-Cloud AWS / Azure / Google Cloud certification training', 'Onsite at your office or live online', 'Hands-on labs on real cloud accounts'])}
          <p class="center-cta" style="justify-content:flex-start">${btn(L.u('case-studies/'), 'Read our case studies', { kind: 'soft', icon: 'i-file', lg: false })}</p>
        </div>
        ${leadForm(L, { title: 'Corporate training enquiry', sub: 'Share your team size and goals.', subject: 'Corporate training enquiry', courseOptions: COURSE_OPTIONS, fields: ['name', 'email', 'phone', 'team', 'interest', 'message'], button: 'Request a proposal' })}
      </div>`),
});

/* ================================================================ CASE STUDIES */
pages.push({
  slug: 'case-studies', nav: 'about',
  title: 'Cloud Migration & DevOps Case Studies | Sherdil IT Academy',
  description: 'Real cloud and DevOps projects by the Sherdil team: multi-cloud migration, security audits, cost optimisation, SSO, hybrid deployment, SAP on AWS and corporate training.',
  crumbs: [['Case Studies', 'case-studies/']],
  schema: () => [],
  body: (L) => pageHero(L, {
    crumbs: [['Case Studies', 'case-studies/']], eyebrow: 'Real projects', eyebrowIcon: 'i-file',
    title: 'Cloud & DevOps <span class="hl">Case Studies</span>',
    lead: 'Projects for clients in e-commerce, healthcare, financial services and software. Each shows the client\'s challenge and our solution.',
    actions: btn(L.u('contact-us/'), 'Discuss your project', { icon: 'i-chat' }),
  }) + section(`<div class="cases cases--art">${CASES.map(([i, t, ch, so], n) => { const art = CASE_ART[n]; const img = art && existsSync(new URL(`../../assets/v13/cases/${art}.webp`, import.meta.url)); return `<article class="case case--art reveal" data-tilt style="--d:${(n % 3) * 90}ms">
        <figure class="case__art${img ? '' : ' case__art--icon'}"><span class="case__glow" aria-hidden="true"></span>${img ? `<img src="${L.u(`assets/v13/cases/${art}.webp`)}" alt="${esc(t)} illustration" width="900" height="600" loading="lazy">` : `<span class="icon-box icon-box--lg">${ico(i)}</span>`}<span class="case__num">${String(n + 1).padStart(2, '0')}</span></figure>
        <div class="case__body"><h2>${esc(t)}</h2>
          <div class="case__row"><small><svg class="ico"><use href="#i-target"/></svg>Client challenge</small><p>${esc(ch)}</p></div>
          <div class="case__row case__row--sol"><small><svg class="ico"><use href="#i-check"/></svg>Our solution</small><p>${esc(so)}</p></div>
        </div></article>`; }).join('')}</div>`)
    + section(`${head('Client spotlights', 'Selected <span class="hl">Engagements</span>', '', { icon: 'i-building' })}
      <div class="spots">${CASE_CLIENTS.map(([n, d]) => `<article class="spot mirror reveal"><b>${esc(n)}</b><p>${esc(d)}</p></article>`).join('')}</div>`, { soft: true }),
});

const CASE_ART = ['consult', 'aiops', 'devops', 'migration', 'healthcare', 'security', 'cost', 'maintenance', 'sso', 'hybrid', 'sap', 'liftshift', 'training'];

/* ================================================================ UPDATES (blog index) */
pages.push({
  slug: 'sherdil-updates', nav: 'about',
  title: 'Sherdil Updates: Cloud Careers, Certifications & DevOps Guides',
  description: `${POSTS.length} guides from Sherdil IT Academy on cloud careers and salaries in Pakistan, AWS, Azure, Google Cloud and Kubernetes certifications, DevOps and IT courses in Karachi.`,
  crumbs: [['Sherdil Updates', 'sherdil-updates/']],
  schema: () => [blogListSchema(POSTS)],
  body: (L) => blogList(L),
});
for (const c of CATS) {
  pages.push({
    slug: `category/${c[0]}`, nav: 'about',
    title: `${c[1]} | Sherdil Updates | Sherdil IT Academy`,
    description: `${c[2]} ${postsByCat(c).length} articles from Sherdil IT Academy.`,
    crumbs: [['Sherdil Updates', 'sherdil-updates/'], [c[1], `category/${c[0]}/`]],
    schema: () => [blogListSchema(postsByCat(c))],
    body: (L) => blogList(L, { cat: c }),
  });
}
for (const p of POSTS) {
  const c = CATS.find((x) => x[1] === p.section) || CATS[4];
  pages.push({
    slug: p.slug, nav: 'about', ogType: 'article', priority: '0.7', lastmod: (p.modified || p.published || '').slice(0, 10),
    title: p.seoTitle, description: p.description, ogImage: p.image,
    crumbs: [['Sherdil Updates', 'sherdil-updates/'], [c[1], `category/${c[0]}/`], [p.title, p.slug + '/']],
    extraHead: postHead(p),
    schema: () => postSchema(p),
    body: (L) => postPage(p, L),
  });
}

/* ================================================================ STUDENT FEEDBACK (reels copied from the homepage at build time) */
pages.push({
  slug: 'students-feedback', nav: 'stories',
  title: 'Student Feedback & Reviews | Sherdil IT Academy',
  description: `Read ${FEEDBACK.length} unedited reviews and watch video stories from Sherdil IT Academy students on AWS, Azure, Google Cloud, DevOps and cloud computing training in Pakistan.`,
  crumbs: [['Students Feedback', 'students-feedback/']],
  schema: () => [],
  body: (L, ctx) => feedbackHero(L)
    + `<div id="video-stories" class="fb-videos">${ctx.feedbackSection.replace(/href="[^"]*students-feedback\/"/g, 'href="#reviews"').replace('Read all student feedback', 'Read the written reviews')}</div>`
    + feedbackWall(L)
    + section(ctaBand(L, { title: 'Ready to write your own success story?', text: 'Join an upcoming batch and learn with the trainers our students talk about.', primary: btn(L.u('course-category/upcoming-global-trainings/'), 'See upcoming batches', { kind: 'white', icon: 'i-cal' }), secondary: btn(L.u('students-success-stories/'), 'Success stories', { kind: 'ghost-light', icon: 'i-award' }) }), { tight: true }),
});

/* ================================================================ 404 */
pages.push({
  slug: '404', nav: '', noindex: true, flat: true,
  title: 'Page not found | Sherdil IT Academy',
  description: 'The page you are looking for does not exist.',
  crumbs: [],
  schema: () => [],
  body: (L) => pageHero(L, {
    crumbs: [['Page not found', '']], eyebrow: 'Error 404', eyebrowIcon: 'i-help',
    title: 'This Page Is <span class="hl">Off the Cloud</span>',
    lead: 'The page you are looking for has moved or does not exist. Try one of these instead.',
    actions: btn(L.u(''), 'Home', { icon: 'i-home' }) + btn(L.u('courses/'), 'All courses', { kind: 'glass', icon: 'i-cap' }) + btn(L.u('contact-us/'), 'Contact', { kind: 'glass', icon: 'i-phone' }),
  }),
});

setKnownPaths(pages.map((p) => p.slug));
export default pages;
export { courseCard };
