// Assemble v12: src/v12/shell.html + src/v12/sections/*.html -> index.html
//               assets/v12/css/{tokens,base}.css + css/sections/*.css -> css/site.css
// Usage: node tools/v12/build.mjs   (run from the project root or anywhere)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const p = (...s) => join(root, ...s);
const sorted = (dir, ext) => readdirSync(dir).filter((f) => f.endsWith(ext)).sort();

const { COURSES, upcoming, SITE } = await import(pathToFileURL(p('assets/v12/js/data.js')).href);

// ---- CSS ----
const cssFiles = ['tokens.css', 'base.css'].map((f) => p('assets/v12/css', f))
  .concat(sorted(p('assets/v12/css/sections'), '.css').map((f) => p('assets/v12/css/sections', f)));
const css = cssFiles.map((f) => `/* ==== ${f.split(/[\\/]/).slice(-2).join('/')} ==== */\n${readFileSync(f, 'utf8')}`).join('\n');
writeFileSync(p('assets/v12/css/site.css'), css);

// ---- JSON-LD ----
const jsonld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EducationalOrganization',
      '@id': `${SITE}/#org`,
      name: 'Sherdil IT Academy',
      url: `${SITE}/`,
      logo: `${SITE}/assets/img/live/academylogo-small.webp`,
      foundingDate: '2017',
      slogan: "Pakistan's First Multi-Cloud Academy",
      email: 'training@sherdil.org',
      telephone: '+92-331-8367709',
      address: { '@type': 'PostalAddress', streetAddress: 'A-570, Block J, North Nazimabad', addressLocality: 'Karachi', postalCode: '74700', addressCountry: 'PK' },
      sameAs: [
        'https://www.facebook.com/SherdilITAcademy',
        'https://www.instagram.com/sherdilitacademy',
        'https://www.linkedin.com/company/sherdilitacademy',
        'https://youtube.sherdil.org/',
      ],
    },
    {
      '@type': 'ItemList',
      name: 'Upcoming batches',
      itemListElement: upcoming().map((c, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: {
          '@type': 'Course', name: c.title, url: c.url, description: c.blurb,
          provider: { '@id': `${SITE}/#org` },
          ...(c.price ? { offers: { '@type': 'Offer', price: c.price, priceCurrency: 'PKR', category: 'Paid' } } : {}),
          hasCourseInstance: { '@type': 'CourseInstance', startDate: c.start.slice(0, 10), courseMode: c.mode.join(', ') },
        },
      })),
    },
  ],
};

// ---- HTML ----
const sections = sorted(p('src/v12/sections'), '.html').map((f) => readFileSync(p('src/v12/sections', f), 'utf8').trimEnd()).join('\n\n');
const build = Date.now().toString(36);
const html = readFileSync(p('src/v12/shell.html'), 'utf8')
  .replaceAll('@@BUILD@@', build)
  .replace('@@JSONLD@@', JSON.stringify(jsonld).replace(/</g, '\\u003c'))
  .replace('@@SECTIONS@@', sections)
  .replace('<head>', '<head>\n  <base href="../">');
const out = '_backup/index-v12.html';   // v12 is archived; the live site is index.html (design-v13)
writeFileSync(p(out), html);

console.log(`built ${out} (${(html.length / 1024).toFixed(1)} KB, ${COURSES.length} courses) + site.css (${(css.length / 1024).toFixed(1)} KB, ${cssFiles.length} files) [${build}]`);
