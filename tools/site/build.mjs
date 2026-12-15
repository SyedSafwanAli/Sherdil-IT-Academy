/*
 * Static site build for the inner pages (approved design-v13 theme).
 *
 *   node tools/site/build.mjs
 *
 * - index.html (the approved homepage) is the single source of the shared chrome:
 *   icon sprite, top bar, header/nav, footer. The build copies it into every page,
 *   so a nav change in index.html reaches the whole site (= header.php / footer.php in WP).
 * - The homepage course grid and SEO head block are regenerated from src/site/data.mjs.
 * - Every page is written as <slug>/index.html (same permalinks as the WordPress site),
 *   plus sitemap.xml and robots.txt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, CONTACT, COURSES } from '../../src/site/data.mjs';
import { linker, esc, courseCard } from '../../src/site/lib.mjs';
import pages from '../../src/site/pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const CSS_V = 32;
const TODAY = new Date().toISOString().slice(0, 10);

const HOME_RAW = read('index.html');
const CRLF = HOME_RAW.includes('\r\n');
let home = HOME_RAW.replace(/\r\n/g, '\n');
const cut = (s, a, b, incl = true) => { const i = s.indexOf(a); const j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('marker missing: ' + a); return s.slice(i, j + (incl ? b.length : 0)); };

/* ---------------------------------------------------------------- 1. homepage: course grid + SEO head */
const HOME_COURSES = ['aws-3in1-course-outline', 'aws-gcp-alibaba-weekday', 'aws-gcp-alibaba', 'cloud-computing-bootcamp-for-teens', 'aws-3in1-weekdays', 'multicloud-premium-course', 'azure-2-in-1-course-outline', 'devops-engineer', 'google-cloud-masterclass'];
const H = linker('');
home = home.replace(/<!-- build:home-courses -->[\s\S]*?<!-- \/build:home-courses -->/,
  '<!-- build:home-courses -->' + HOME_COURSES.map((s) => courseCard(H, COURSES.find((c) => c.slug === s))).join('') + '\n<!-- /build:home-courses -->');

const ORG = {
  '@type': 'EducationalOrganization', '@id': SITE.url + '/#org', name: SITE.name, url: SITE.url + '/',
  logo: SITE.url + '/' + SITE.logo, image: SITE.url + '/' + SITE.ogImage, email: CONTACT.email, telephone: '+92-331-8367709', foundingDate: '2017',
  address: { '@type': 'PostalAddress', streetAddress: 'A-570, Block J, North Nazimabad Town', addressLocality: 'Karachi', postalCode: '74700', addressCountry: 'PK' },
  sameAs: Object.values(CONTACT.social),
};

function seoHead({ title, description, url, image, type = 'website', noindex = false, graph = [] }) {
  const ld = { '@context': 'https://schema.org', '@graph': [ORG, ...graph] };
  return `<!-- build:seo -->
  <link rel="canonical" href="${url}">
  <meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
  <meta property="og:site_name" content="${SITE.name}">
  <meta property="og:locale" content="${SITE.locale}">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${image}">
  <meta name="theme-color" content="#ffffff">
  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
  <!-- /build:seo -->`;
}
const homeSeo = seoHead({
  title: home.match(/<title>([^<]*)<\/title>/)[1], description: home.match(/<meta name="description"\s+content="([^"]*)"/)[1],
  url: SITE.url + '/', image: SITE.url + '/' + SITE.ogImage,
  graph: [{ '@type': 'WebSite', '@id': SITE.url + '/#website', url: SITE.url + '/', name: SITE.name, publisher: { '@id': SITE.url + '/#org' } }],
});
if (home.includes('<!-- build:seo -->')) home = home.replace(/<!-- build:seo -->[\s\S]*?<!-- \/build:seo -->/, homeSeo);
else home = home.replace('  <link rel="preconnect" href="https://fonts.googleapis.com">', '  ' + homeSeo + '\n  <link rel="preconnect" href="https://fonts.googleapis.com">');
if (!home.includes('rel="icon"')) home = home.replace('<meta name="color-scheme"', `<link rel="icon" href="${SITE.logo}" type="image/webp">\n  <meta name="color-scheme"`);
if (!home.includes('v13-pages.css')) home = home.replace(/(<link rel="stylesheet" href="assets\/css\/designs\/v13\.css[^"]*">)/, `$1\n  <link rel="stylesheet" href="assets/css/designs/v13-pages.css?v=${CSS_V}">`);
home = home.replace(/v13-pages\.css\?v=\d+/, `v13-pages.css?v=${CSS_V}`);
home = home.replace(/v13-pages\.js\?v=\d+/, `v13-pages.js?v=${CSS_V}`);
if (!home.includes('v13-pages.js')) home = home.replace(/(<script src="assets\/js\/designs\/v13\.js[^"]*"><\/script>)/, `$1\n  <script src="assets/js/designs/v13-pages.js?v=${CSS_V}" defer></script>`);
write('index.html', home);

/* ---------------------------------------------------------------- 2. shared chrome from the homepage */
const SPRITE = cut(home, '<svg width="0" height="0"', '</svg>\n\n  <!-- SECTION: topbar -->', false) + '</svg>';
const TOP = cut(home, '  <!-- SECTION: topbar -->', '  </header>');
const FOOT = cut(home, '  <!-- SECTION: final cta + footer -->', '  </footer>') + '\n' + cut(home, '  <a class="wa-float"', '</a>');
const FEEDBACK = cut(home, '<section class="section testimonials" id="feedback">', '</section>');
const vmodal = home.includes('data-vmodal') ? cut(home.slice(home.lastIndexOf('<dialog', home.indexOf('data-vmodal'))), '<dialog', '</dialog>') : '';
const quotes = [...FEEDBACK.matchAll(/<article class="vreel"[^>]*data-name="([^"]*)" data-course="([^"]*)" data-initials="([^"]*)" data-quote="([^"]*)"/g)]
  .map((m) => ({ name: m[1].replace(/&amp;/g, '&'), course: m[2].replace(/&amp;/g, '&'), initials: m[3], quote: m[4].replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&') }));

/* prefix every relative href/src with ../ for the page depth; mark the active nav item */
function chrome(html, L, navKey) {
  let out = html.replace(/(href|src|data-video|data-poster|poster)="(?!https?:|mailto:|tel:|#|\/|data:)([^"]*)"/g, (m, a, v) => `${a}="${v === './' ? L.u('') : L.u(v)}"`);
  out = out.replace(' class="is-active" href=', ' href=').replace(' data-nav="home" aria-current="page"', ' data-nav="home"');
  if (navKey) {
    out = out.replace(new RegExp(`<a href="([^"]*)" data-nav="${navKey}">`), '<a class="is-active" aria-current="page" href="$1" data-nav="' + navKey + '">');
    out = out.replace(`<div class="drop" data-nav="${navKey}">`, `<div class="drop is-active" data-nav="${navKey}">`);
  }
  return out;
}

/* ---------------------------------------------------------------- 3. pages */
const sitemap = [{ loc: SITE.url + '/', pri: '1.0' }];
for (const p of pages) {
  const L = p.flat ? { rel: '/', u: (x = '') => (/^(https?:|mailto:|tel:|#)/.test(x) ? x : '/' + x), depth: 0 } : linker(p.slug);
  const url = p.flat ? SITE.url + '/404' : `${SITE.url}/${p.slug}/`;
  const crumbs = [['Home', ''], ...p.crumbs];
  const graph = [
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: p.title, description: p.description, isPartOf: { '@id': SITE.url + '/#website' }, about: { '@id': SITE.url + '/#org' }, inLanguage: 'en' },
    ...(p.crumbs.length ? [{ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, path], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: `${SITE.url}/${path}` })) }] : []),
    ...p.schema(L),
  ];
  const body = p.body(L, { feedbackSection: chrome(FEEDBACK + (vmodal && !FEEDBACK.includes('data-vmodal') ? '\n' + vmodal : ''), L, ''), quotes });
  const html = `<!doctype html>
<html lang="en">

<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(p.title)}</title>
  <meta name="description" content="${esc(p.description)}">
  ${seoHead({ title: p.title, description: p.description, url, image: SITE.url + '/' + (p.ogImage || SITE.ogImage), type: p.ogType || (p.slug.startsWith('courses/') ? 'article' : 'website'), noindex: p.noindex, graph })}${p.extraHead ? '\n  ' + p.extraHead : ''}
  <link rel="icon" href="${L.u(SITE.logo)}" type="image/webp">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${L.u('assets/css/designs/v13.css?v=9')}">
  <link rel="stylesheet" href="${L.u(`assets/css/designs/v13-pages.css?v=${CSS_V}`)}">
  <script>document.documentElement.classList.add("js");(function(){try{var t=localStorage.getItem("sherdil-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})()</script>
  <meta name="color-scheme" content="light dark">
</head>

<body class="inner page-${p.slug.split('/')[0] || 'home'}">
  <a class="skip-link" href="#main">Skip to content</a>
  ${SPRITE}

${chrome(TOP, L, p.nav)}

  <main id="main">
${body}
  </main>

${chrome(FOOT, L, '')}
  <script src="${L.u('assets/js/designs/v13.js?v=10')}"></script>
  <script src="${L.u(`assets/js/designs/v13-pages.js?v=${CSS_V}`)}" defer></script>
</body>

</html>
`;
  write(p.flat ? `${p.slug}.html` : `${p.slug}/index.html`, html);
  if (!p.noindex) sitemap.push({ loc: url, pri: p.priority || (p.slug.startsWith('courses/') ? '0.8' : p.slug.includes('/') ? '0.6' : '0.7'), lastmod: p.lastmod });
}

/* ---------------------------------------------------------------- 4. sitemap + robots */
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map((s) => `  <url><loc>${s.loc}</loc><lastmod>${s.lastmod || TODAY}</lastmod><priority>${s.pri}</priority></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *
Allow: /
Disallow: /_backup/
Disallow: /tools/
Disallow: /src/
Disallow: /concepts/

Sitemap: ${SITE.url}/sitemap.xml
`);

console.log(`built ${pages.length} pages + homepage, sitemap (${sitemap.length} urls)`);
