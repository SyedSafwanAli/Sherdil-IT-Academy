/*
 * Students Feedback page (WordPress: page-students-feedback.php, CPT "testimonial").
 * Written reviews imported from academy.sherdil.org/students-feedback/ (src/site/feedback-official.json);
 * video reels are copied from the homepage at build time.
 */
import fs from 'node:fs';
import { esc, ico, initials } from './lib.mjs';

export const FEEDBACK = JSON.parse(fs.readFileSync(new URL('./feedback-official.json', import.meta.url), 'utf8'));
const TAGS = ['AWS', 'Cloud Computing', 'Google Cloud', 'Azure'];
const tagKey = (t) => (TAGS.includes(t) ? t.toLowerCase().replace(/\s+/g, '-') : 'more');
const FACES = ['azhar-niaz-lg', 'fawad-aslam', 'kashif-mehmood', 'm-zuber-khatib', 'hassan-ali-jauhar', 'amin-lodhi'];

export function feedbackHero(L) {
  const feat = FEEDBACK.find((f) => /exceeded my expectations/i.test(f.quote)) || FEEDBACK[0];
  const minis = FEEDBACK.filter((f) => f !== feat && f.quote.length < 120).slice(0, 2);
  return `
  <section class="fb-hero">
    <div class="fb-hero__bg" aria-hidden="true"></div>
    <div class="shell fb-hero__in">
      <div class="fb-hero__copy">
        <nav class="cx-crumbs" aria-label="Breadcrumb"><ol><li><a href="${L.u('')}">Home</a></li><li aria-current="page">Students Feedback</li></ol></nav>
        <span class="cx-tag">${ico('i-chat')}Student voice</span>
        <h1>What Our Students <span class="hl">Say</span></h1>
        <p class="cx-lead">The student voice is the true measure of our work. Watch the video stories or read ${FEEDBACK.length} unedited reviews from Sherdil learners in AWS, Azure, Google Cloud and DevOps.</p>
        <ul class="fb-stats">
          <li><b data-count="${FEEDBACK.length}">${FEEDBACK.length}</b><small>Written reviews</small></li>
          <li><b data-count="10000" data-suffix="+">10,000+</b><small>Students trained</small></li>
          <li><b data-count="700" data-suffix="+">700+</b><small>Certified alumni</small></li>
        </ul>
        <div class="fb-hero__cta">
          <a class="btn btn--primary btn--lg" href="#video-stories">${ico('i-play')}Watch video stories</a>
          <a class="btn btn--soft btn--lg" href="#reviews">${ico('i-chat')}Read reviews</a>
        </div>
        <div class="cx-cta__proof fb-hero__proof"><span class="cx-cta__faces">${FACES.map((f) => `<img src="${L.u(`assets/img/people-hd/${f}.webp`)}" alt="" width="40" height="40" loading="lazy">`).join('')}</span><p><b>Join 700+ certified alumni</b><small>AWS · Azure · Google Cloud · Alibaba · Kubernetes</small></p></div>
      </div>
      <div class="fb-hero__visual" aria-hidden="false">
        <figure class="fb-feat">
          <span class="fb-feat__mark" aria-hidden="true">&ldquo;</span>
          <blockquote>${esc(feat.quote)}</blockquote>
          <figcaption><span class="quote__ini">${initials(feat.name)}</span><div><b>${esc(feat.name)}</b><small>${esc(feat.tag === 'General' ? 'Sherdil student' : feat.tag + ' student')}</small></div></figcaption>
        </figure>
        ${minis.map((m, i) => `<figure class="fb-mini fb-mini--${i + 1}"><blockquote>${esc(m.quote)}</blockquote><figcaption>${esc(m.name)}</figcaption></figure>`).join('')}
      </div>
    </div>
  </section>`;
}

export function feedbackWall(L) {
  const groups = [['all', 'All reviews', FEEDBACK.length], ...TAGS.map((t) => [tagKey(t), t, FEEDBACK.filter((f) => f.tag === t).length]), ['more', 'DevOps, Linux & more', FEEDBACK.filter((f) => !TAGS.includes(f.tag)).length]].filter((g) => g[2]);
  return `
  <section class="section section--soft fb-wall" id="reviews" data-fbwall>
    <div class="shell">
      <div class="cx-slider__head reveal"><div><span class="eyebrow">${ico('i-chat')}In their words</span><h2>Written <span class="hl">Reviews</span></h2><p>Unedited feedback from Sherdil students, exactly as they wrote it.</p></div></div>
      <div class="fb-tabs" role="tablist" aria-label="Filter reviews">${groups.map(([k, t, n], i) => `<button type="button" role="tab" data-fb="${k}" aria-selected="${i === 0}"${i === 0 ? ' class="is-on"' : ''}>${esc(t)}<span>${n}</span></button>`).join('')}</div>
      <div class="fb-grid">${FEEDBACK.map((f, i) => `
        <figure class="fb-card" data-cat="${tagKey(f.tag)}"${i >= 12 ? ' data-more' : ''}>
          <header><span class="fb-card__ini" style="--h:${(i * 47) % 360}">${initials(f.name)}</span><div><b>${esc(f.name)}</b><small>${f.tag === 'General' ? 'Sherdil student' : esc(f.tag)}</small></div><span class="fb-card__q" aria-hidden="true">&ldquo;</span></header>
          <blockquote${f.quote.length > 200 ? ' class="is-long"' : ''}>${esc(f.quote)}</blockquote>
          ${f.quote.length > 200 ? '<button class="fb-card__more" type="button" data-fbmore>Read more</button>' : ''}
        </figure>`).join('')}
      </div>
      <p class="fb-loadwrap"><button class="cx-showall fb-load" type="button" data-fbload>${ico('i-layers')}Show all ${FEEDBACK.length} reviews</button></p>
    </div>
  </section>`;
}
