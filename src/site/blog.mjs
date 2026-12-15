/*
 * Sherdil Updates (blog): post detail pages, blog index and category pages.
 * WordPress: single.php, home.php and category.php. Content comes from
 * src/site/posts-official.json (tools/site/import_posts.py), so titles, meta
 * descriptions, slugs (same URLs) and dates match the ranking pages exactly.
 */
import fs from 'node:fs';
import { SITE, CONTACT, COURSES } from './data.mjs';
import { esc, ico, ico3d, fmtDate, wa, btn } from './lib.mjs';

export const POSTS = JSON.parse(fs.readFileSync(new URL('./posts-official.json', import.meta.url), 'utf8'));
export const CATS = [
  ['cloud-careers-salaries', 'Cloud Careers & Salaries', 'Cloud and DevOps salaries, career paths and job markets in Pakistan.'],
  ['certifications', 'Certifications & Exam Guides', 'Exam costs, syllabuses and preparation guides for AWS, Azure, Google Cloud, Kubernetes and more.'],
  ['it-courses-training', 'IT Courses & Training', 'How to choose IT, cloud and cyber security courses in Karachi, Lahore and online.'],
  ['devops-kubernetes', 'DevOps & Kubernetes', 'DevOps practices, CI/CD, containers, Kubernetes and infrastructure as code.'],
  ['cloud-industry-pakistan', 'Cloud Industry in Pakistan', 'How cloud computing is changing Pakistani industries, government and startups.'],
];
const catOf = (p) => CATS.find((c) => c[1] === p.section) || CATS[4];
const day = (iso) => (iso || '').slice(0, 10);
const author = 'Sherdil IT Academy Team';
const REVIEWER = { name: 'Muhammad Usman Khan', url: 'https://usman.sherdil.org/', img: 'assets/v13/people/usman-circle.webp' };

/* internal links: point to our page when we have it, otherwise keep the official URL */
let KNOWN = new Set();
export const setKnownPaths = (paths) => { KNOWN = new Set(paths.map((x) => x.replace(/^\/|\/$/g, ''))); };
const resolve = (htmlStr, L) => htmlStr.replace(/\{\{u:([^}]*)\}\}/g, (m, path) => {
  const clean = path.replace(/^\/|\/$/g, '');
  return KNOWN.has(clean) || clean === '' ? L.u(clean ? clean + '/' : '') : `https://academy.sherdil.org/${path}`;
});
const slugify = (t) => t.toLowerCase().replace(/&[a-z#0-9]+;/g, '').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

/* add ids to h2s (for the table of contents) and wrap tables so they scroll on phones */
function prepare(p, L) {
  const toc = [];
  const seen = {};
  let body = resolve(p.html, L).replace(/<h2>([\s\S]*?)<\/h2>/g, (m, inner) => {
    let id = slugify(inner) || 'section';
    if (seen[id]) id += '-' + (++seen[id]); else seen[id] = 1;
    toc.push([id, inner.replace(/<[^>]+>/g, '').replace(/&#8217;/g, '’').replace(/&amp;/g, '&')]);
    return `<h2 id="${id}">${inner}</h2>`;
  });
  body = body.replace(/<table>/g, '<div class="pb-table"><table>').replace(/<\/table>/g, '</table></div>');
  body = body.replace(/<a href="(https?:\/\/(?!academy\.sherdil\.org)[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
  return { body, toc };
}

export function postCard(L, p, big = false) {
  const c = catOf(p);
  return `
    <article class="bcard${big ? ' bcard--big' : ''}" data-cat="${c[0]}">
      <a class="bcard__media" href="${L.u(p.slug + '/')}" tabindex="-1" aria-hidden="true"><img src="${L.u(p.image)}" alt="" width="${p.imageW}" height="${p.imageH}" loading="lazy" decoding="async"></a>
      <div class="bcard__body">
        <p class="bcard__meta"><a href="${L.u('category/' + c[0] + '/')}">${esc(c[1])}</a><span>${p.minutes} min read</span></p>
        <h3><a href="${L.u(p.slug + '/')}">${esc(p.title)}</a></h3>
        ${big ? `<p class="bcard__ex">${esc(p.description)}</p>` : ''}
        <p class="bcard__date">${ico('i-cal')}<time datetime="${day(p.published)}">${fmtDate(day(p.published), true)}</time></p>
      </div>
    </article>`;
}

/* ---------------------------------------------------------------- post detail */
export function postPage(p, L) {
  const c = catOf(p);
  const { body, toc } = prepare(p, L);
  const url = `${SITE.url}/${p.slug}/`;
  const related = POSTS.filter((x) => x !== p && x.section === p.section).slice(0, 3);
  const more = related.length < 3 ? related.concat(POSTS.filter((x) => x !== p && !related.includes(x)).slice(0, 3 - related.length)) : related;
  const i = POSTS.indexOf(p);
  const newer = POSTS[i - 1], older = POSTS[i + 1];
  const share = [
    ['Facebook', 'i-fb', `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`],
    ['LinkedIn', 'i-in', `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`],
    ['WhatsApp', 'i-wa', `https://wa.me/?text=${encodeURIComponent(p.title + ' ' + url)}`],
    ['X', 'i-arrow', `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(p.title)}`],
  ];
  const rev = p.reviewer || {};
  return `
  <article class="post" itemscope itemtype="https://schema.org/BlogPosting">
    <header class="post-hero">
      <img class="post-hero__img" src="${L.u(p.image)}" alt="${esc(p.imageAlt)}" width="${p.imageW}" height="${p.imageH}" fetchpriority="high" itemprop="image">
      <div class="post-hero__shade" aria-hidden="true"></div>
      <div class="shell post-hero__in">
        <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="${L.u('')}">Home</a></li><li><a href="${L.u('sherdil-updates/')}">Sherdil Updates</a></li><li><a href="${L.u('category/' + c[0] + '/')}">${esc(c[1])}</a></li></ol></nav>
        <p class="post-hero__meta"><a href="${L.u('category/' + c[0] + '/')}">${esc(c[1])}</a><span>${p.minutes} min read</span></p>
        <h1 itemprop="headline">${esc(p.title)}</h1>
        <div class="post-hero__by">
          <span class="post-hero__av"><img src="${L.u(SITE.logo)}" alt="" width="44" height="44"></span>
          <div><small>Written by</small><b itemprop="author">${author}</b></div>
          <span class="post-hero__sep" aria-hidden="true"></span>
          <span class="post-hero__av"><img src="${L.u(REVIEWER.img)}" alt="" width="44" height="44"></span>
          <div><small>Reviewed by</small><b>${REVIEWER.name}</b></div>
        </div>
      </div>
    </header>

    <div class="shell post-grid">
      <aside class="post-side">
        <dl class="post-facts">
          <div><dt>Published</dt><dd><time datetime="${p.published}" itemprop="datePublished">${fmtDate(day(p.published), true)}</time></dd></div>
          ${day(p.modified) !== day(p.published) ? `<div><dt>Updated</dt><dd><time datetime="${p.modified}" itemprop="dateModified">${fmtDate(day(p.modified), true)}</time></dd></div>` : ''}
          <div><dt>Category</dt><dd><a href="${L.u('category/' + c[0] + '/')}">${esc(c[1])}</a></dd></div>
          <div><dt>Reading time</dt><dd>${p.minutes} minutes</dd></div>
        </dl>
        <div class="post-share"><span>Share</span>${share.map(([n, i2, h]) => `<a href="${h}" target="_blank" rel="noopener" aria-label="Share on ${n}">${n === 'X' ? '<b>X</b>' : ico(i2)}</a>`).join('')}<button type="button" data-copy="${url}" aria-label="Copy link">${ico('i-file')}</button></div>
        ${toc.length > 2 ? `<nav class="post-toc" aria-label="On this page"><span>On this page</span><ol>${toc.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol></nav>` : ''}
        <a class="post-side__cta" href="${L.u('free-consultation/')}"><span class="icon-box has-3d">${ico3d(L.u, 'chat')}</span><b>Not sure which course fits you?</b><small>Book a free career consultation</small></a>
      </aside>

      <div class="post-main">
        <p class="post-lead" itemprop="description">${esc(p.description)}</p>
        <div class="post-body" itemprop="articleBody">${body}</div>

        ${rev.name ? `
        <aside class="post-reviewer" aria-label="About the reviewer">
          <img src="${L.u(REVIEWER.img)}" alt="${REVIEWER.name}" width="96" height="96" loading="lazy">
          <div><small>${esc(rev.name)}</small><b>${REVIEWER.name}</b><em>${esc(rev.role)}</em>${(rev.bio || []).map((b) => `<p>${esc(b)}</p>`).join('')}
            <a href="${REVIEWER.url}" target="_blank" rel="noopener">More about Muhammad Usman Khan ${ico('i-arrow')}</a></div>
        </aside>` : ''}

        <div class="post-cta">
          <div><span class="cx-cta__live"><i></i>Enrolment open</span><h2>Ready to start your cloud career?</h2><p>Live AWS, Azure, Google Cloud and DevOps training with real cloud labs, online and in Karachi.</p></div>
          <div class="post-cta__btns"><a class="btn btn--white btn--lg" href="${L.u('course-category/upcoming-global-trainings/')}">${ico('i-cal')}Upcoming batches</a><a class="btn btn--lg" href="${wa('Hi Sherdil IT Academy, I read: ' + p.title)}" target="_blank" rel="noopener">${ico('i-wa')}Ask on WhatsApp</a></div>
        </div>

        <nav class="post-nav" aria-label="More articles">
          ${older ? `<a href="${L.u(older.slug + '/')}"><small>${ico('i-left')}Previous article</small><b>${esc(older.title)}</b></a>` : '<span></span>'}
          ${newer ? `<a class="post-nav__next" href="${L.u(newer.slug + '/')}"><small>Next article${ico('i-right')}</small><b>${esc(newer.title)}</b></a>` : '<span></span>'}
        </nav>
      </div>
    </div>
  </article>

  <section class="section section--soft">
    <div class="shell">
      <div class="cx-slider__head reveal"><div><span class="eyebrow">${ico('i-trend')}Keep reading</span><h2>Related <span class="hl">Articles</span></h2></div>${btn(L.u('sherdil-updates/'), 'All articles', { kind: 'soft', icon: 'i-arrow', lg: false })}</div>
      <div class="bgrid">${more.map((x) => postCard(L, x)).join('')}</div>
    </div>
  </section>`;
}

export function postSchema(p) {
  const url = `${SITE.url}/${p.slug}/`;
  const c = catOf(p);
  return [{
    '@type': 'BlogPosting', '@id': url + '#blogposting', headline: p.title, name: p.seoTitle, description: p.description,
    image: { '@type': 'ImageObject', url: `${SITE.url}/${p.image}`, width: p.imageW, height: p.imageH },
    datePublished: p.published, dateModified: p.modified || p.published, inLanguage: 'en',
    author: { '@type': 'Organization', name: author, url: SITE.url + '/' },
    reviewedBy: { '@type': 'Person', name: REVIEWER.name, url: REVIEWER.url, jobTitle: (p.reviewer && p.reviewer.role) || undefined },
    publisher: { '@id': SITE.url + '/#org' },
    mainEntityOfPage: { '@id': url + '#webpage' }, articleSection: c[1], wordCount: p.words,
  }, ...(p.faq && p.faq.length ? [{ '@type': 'FAQPage', mainEntity: p.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [])];
}

export const postHead = (p) => [
  `<meta property="article:published_time" content="${p.published}">`,
  p.modified ? `<meta property="article:modified_time" content="${p.modified}">` : '',
  `<meta property="article:section" content="${esc(catOf(p)[1])}">`,
  `<meta property="article:publisher" content="${CONTACT.social.facebook}">`,
].filter(Boolean).join('\n  ');

/* ---------------------------------------------------------------- blog index + categories */
export function blogList(L, { cat = null } = {}) {
  const list = cat ? POSTS.filter((p) => catOf(p)[0] === cat[0]) : POSTS;
  const [feat, ...rest] = list;
  return `
  <section class="fb-hero blog-hero">
    <div class="fb-hero__bg" aria-hidden="true"></div>
    <div class="shell">
      <nav class="cx-crumbs" aria-label="Breadcrumb"><ol><li><a href="${L.u('')}">Home</a></li>${cat ? `<li><a href="${L.u('sherdil-updates/')}">Sherdil Updates</a></li><li aria-current="page">${esc(cat[1])}</li>` : '<li aria-current="page">Sherdil Updates</li>'}</ol></nav>
      <div class="blog-hero__head">
        <div><span class="cx-tag">${ico('i-trend')}${cat ? 'Category' : 'Blog & guides'}</span>
          <h1>${cat ? esc(cat[1]) : 'Sherdil <span class="hl">Updates</span>'}</h1>
          <p class="cx-lead">${esc(cat ? cat[2] : 'Guides on cloud careers and salaries, certifications, DevOps and the cloud industry in Pakistan, reviewed by Muhammad Usman Khan.')}</p></div>
        <p class="blog-hero__count"><b>${list.length}</b><small>articles</small></p>
      </div>
      <nav class="blog-cats" aria-label="Blog categories"><a href="${L.u('sherdil-updates/')}"${cat ? '' : ' class="is-on" aria-current="page"'}>All articles<span>${POSTS.length}</span></a>${CATS.map((c) => `<a href="${L.u('category/' + c[0] + '/')}"${cat && cat[0] === c[0] ? ' class="is-on" aria-current="page"' : ''}>${esc(c[1])}<span>${POSTS.filter((p) => catOf(p)[0] === c[0]).length}</span></a>`).join('')}</nav>
      ${feat ? `<div class="blog-feat">${postCard(L, feat, true)}</div>` : ''}
    </div>
  </section>
  <section class="section section--soft blog-wall" data-blogwall>
    <div class="shell">
      <div class="bgrid">${rest.map((p, i) => postCard(L, p).replace('<article class="bcard"', `<article class="bcard"${i >= 12 ? ' data-more' : ''}`)).join('')}</div>
      ${rest.length > 12 ? `<p class="fb-loadwrap"><button class="cx-showall" type="button" data-blogmore>${ico('i-layers')}Show all ${list.length} articles</button></p>` : ''}
    </div>
  </section>`;
}

export const blogListSchema = (list) => ({
  '@type': 'Blog', name: 'Sherdil Updates', url: `${SITE.url}/sherdil-updates/`, publisher: { '@id': SITE.url + '/#org' },
  blogPost: list.slice(0, 30).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE.url}/${p.slug}/`, datePublished: p.published, image: `${SITE.url}/${p.image}` })),
});
export const postsByCat = (c) => POSTS.filter((p) => catOf(p)[0] === c[0]);
