/*
 * Student Success Stories page (WordPress: page-students-success-stories.php, CPT "success_story").
 * Data: STORIES in data.mjs (official certification table). Portraits: assets/v13/alumni (featured)
 * and assets/img/people-hd (small avatars) where we have them.
 */
import fs from 'node:fs';
import { STORIES } from './data.mjs';
import { esc, ico, ico3d, initials } from './lib.mjs';

const ROOT = new URL('../../', import.meta.url);
const exists = (p) => fs.existsSync(new URL(p, ROOT));
const prov = (cert) => /Kubernetes/.test(cert) ? 'k8s' : /Azure/.test(cert) ? 'azure' : /Google/.test(cert) ? 'gcp' : /Alibaba/.test(cert) ? 'alibaba' : 'aws';
const PROV = { aws: ['AWS', 'cloud', '#ff9900'], azure: ['Microsoft Azure', 'shield', '#0078d4'], gcp: ['Google Cloud', 'globe', '#34a853'], alibaba: ['Alibaba Cloud', 'layers', '#ff6a00'], k8s: ['Kubernetes (CKA)', 'monitor', '#326ce5'] };
const shortCert = (c) => c.replace(/^AWS Certified\s*/, 'AWS ').replace(/^Microsoft Certified:\s*/, '').replace(/\s*-\s*Associate$/, ' Associate').replace(/Certified Kubernetes Administrator \(CKA\)/, 'Kubernetes Administrator (CKA)');

const rows = STORIES.map(([no, name, cert, date, img]) => ({
  no, name, cert, date, img, p: prov(cert),
  avatar: img && exists(`assets/img/people-hd/${img}.webp`) ? `assets/img/people-hd/${img}.webp` : null,
  portrait: img && exists(`assets/v13/alumni/${img}.webp`) ? `assets/v13/alumni/${img}.webp` : null,
  certImg: img && exists(`assets/v13/certs/${img}.webp`) ? `assets/v13/certs/${img}.webp` : null,
}));
// featured: alumni with an outpainted portrait (Azhar first, as on the homepage)
const FEATURED = rows.filter((r) => r.portrait).sort((a, b) => (a.img === 'azhar-niaz' ? -1 : b.img === 'azhar-niaz' ? 1 : 0));
const COUNTS = Object.keys(PROV).map((k) => [k, rows.filter((r) => r.p === k).length]).filter(([, n]) => n);

export function successHero(L) {
  const fan = rows.filter((r) => r.certImg).slice(0, 3);
  return `
  <section class="fb-hero ss-hero">
    <div class="fb-hero__bg" aria-hidden="true"></div>
    <div class="shell fb-hero__in">
      <div class="fb-hero__copy">
        <nav class="cx-crumbs" aria-label="Breadcrumb"><ol><li><a href="${L.u('')}">Home</a></li><li aria-current="page">Success Stories</li></ol></nav>
        <span class="cx-tag">${ico('i-award')}Wall of fame</span>
        <h1>Learners Who Became <span class="hl">Certified Engineers</span></h1>
        <p class="cx-lead">We measure our success by our graduates' achievements. Every certificate on this page was earned by a Sherdil student, from AWS and Microsoft Azure to Google Cloud, Alibaba Cloud and Kubernetes.</p>
        <ul class="fb-stats">
          <li><b data-count="700" data-suffix="+">700+</b><small>Certified alumni</small></li>
          <li><b data-count="140" data-suffix="+">140+</b><small>Success stories</small></li>
          <li><b>${COUNTS.length}</b><small>Certification tracks</small></li>
        </ul>
        <div class="fb-hero__cta">
          <a class="btn btn--primary btn--lg" href="#wall">${ico('i-award')}See the certificates</a>
          <a class="btn btn--soft btn--lg" href="${L.u('course-category/upcoming-global-trainings/')}">${ico('i-rocket')}Start your story</a>
        </div>
      </div>
      <div class="ss-fan" aria-hidden="true">
        ${fan.map((r, i) => `<figure class="ss-fan__card ss-fan__card--${i + 1}"><img src="${L.u(r.certImg)}" alt="" width="520" height="400" loading="${i ? 'lazy' : 'eager'}"></figure>`).join('')}
        <div class="ss-fan__badge"><span class="icon-box has-3d">${ico3d(L.u, 'medal')}</span><div><b>Verified certificates</b><small>Issued by AWS, Microsoft, Google, Alibaba & CNCF</small></div></div>
        ${FEATURED[0] ? `<div class="ss-fan__person"><img src="${L.u(FEATURED[0].portrait)}" alt="" width="120" height="150"><div><b>${esc(FEATURED[0].name)}</b><small>${esc(shortCert(FEATURED[0].cert))}</small></div></div>` : ''}
      </div>
    </div>
  </section>`;
}

export function successFeatured(L) {
  return `
  <section class="section ss-feat">
    <div class="shell">
      <div class="cx-slider__head reveal"><div><span class="eyebrow">${ico('i-star')}Featured stories</span><h2>Meet Our <span class="hl">Certified Alumni</span></h2><p>From student to certified cloud engineer, with hands-on labs along the way.</p></div>
        <div class="cx-slider__ctrl"><button class="cx-slider__btn" type="button" data-prev aria-label="Previous story">${ico('i-left')}</button><button class="cx-slider__btn" type="button" data-next aria-label="Next story">${ico('i-right')}</button></div></div>
      <div class="cx-slider" data-slider data-autoplay="7000"><div class="cx-slider__track ss-feat__track" data-track>${FEATURED.map((r) => `
        <article class="ss-person cx-slide">
          <div class="ss-person__photo"><img src="${L.u(r.portrait)}" alt="${esc(r.name)}" width="400" height="500" loading="lazy"><span class="ss-person__prov" style="--c:${PROV[r.p][2]}">${esc(PROV[r.p][0])}</span></div>
          <div class="ss-person__body">
            ${r.no ? `<em>Story ${esc(r.no)}</em>` : '<em>Certified alumni</em>'}
            <h3>${esc(r.name)}</h3>
            <p class="ss-person__cert">${esc(r.cert)}</p>
            <ol class="ss-path"><li>Student</li><li>Hands-on labs</li><li>Certified</li></ol>
            ${r.certImg ? `<button class="ss-person__btn cert-open" type="button" data-cert="${L.u(r.certImg)}" data-name="${esc(r.name)}" data-role="${esc(r.cert)}"><img src="${L.u(r.certImg)}" alt="" width="80" height="60" loading="lazy"><span>View certificate ${ico('i-arrow')}</span></button>` : ''}
          </div>
        </article>`).join('')}
      </div><div class="cx-slider__dots" data-dots></div></div>
    </div>
  </section>`;
}

export function successWall(L) {
  const tabs = [['all', 'All', rows.length], ...COUNTS.map(([k, n]) => [k, PROV[k][0], n])];
  return `
  <section class="section section--soft ss-wall" id="wall">
    <div class="shell">
      <div class="cx-slider__head reveal"><div><span class="eyebrow">${ico('i-award')}Certificates</span><h2>The <span class="hl">Certificate Wall</span></h2><p>The official certification table from our success stories, with the certificate image wherever we have it. Click a card to view it.</p></div></div>
      <ul class="ss-tracks reveal">${COUNTS.map(([k, n]) => `<li><button type="button" data-ss="${k}" style="--c:${PROV[k][2]}"><span class="icon-box has-3d">${ico3d(L.u, PROV[k][1])}</span><b>${n}</b><small>${esc(PROV[k][0])}</small></button></li>`).join('')}</ul>
      <div class="fb-tabs ss-tabs" role="tablist" aria-label="Filter certificates">${tabs.map(([k, t, n], i) => `<button type="button" role="tab" data-ss="${k}" aria-selected="${i === 0}"${i === 0 ? ' class="is-on"' : ''}>${esc(t)}<span>${n}</span></button>`).join('')}</div>
      <div class="ss-grid">${rows.map((r) => `
        <button class="ss-card${r.certImg ? '' : ' ss-card--noimg'}" type="button" data-cat="${r.p}"${r.certImg ? ` data-cert="${L.u(r.certImg)}"` : ' disabled'} data-name="${esc(r.name)}" data-role="${esc(r.cert)}" style="--c:${PROV[r.p][2]}">
          <span class="ss-card__img">${r.certImg ? `<img src="${L.u(r.certImg)}" alt="${esc(r.name)}, ${esc(r.cert)} certificate" width="520" height="400" loading="lazy"><span class="ss-card__zoom">${ico('i-award')}View</span>` : `<span class="ss-card__ph">${ico('i-award')}<small>Certificate on file</small></span>`}</span>
          <span class="ss-card__body">
            <span class="ss-card__who">${r.avatar ? `<img src="${L.u(r.avatar)}" alt="" width="40" height="40" loading="lazy">` : `<i>${initials(r.name)}</i>`}<span><b>${esc(r.name)}</b>${r.no ? `<em>Story ${esc(r.no)}</em>` : ''}</span></span>
            <small class="ss-card__cert">${esc(r.cert)}</small>
            ${r.date ? `<span class="ss-card__date">${ico('i-cal')}${esc(r.date)}</span>` : ''}
          </span>
        </button>`).join('')}
      </div>
    </div>
  </section>`;
}

export const successLightbox = () => `
  <dialog class="cert-lightbox" data-cert-lightbox aria-label="Certificate">
    <div class="cert-lightbox__frame"><img src="" alt="" data-cert-img></div>
    <div class="cert-lightbox__bar"><div><b data-cert-name></b><small data-cert-role></small></div><span class="cert-lightbox__badge">${ico('i-check')}Verified certificate</span><button class="cert-lightbox__close" type="button" data-cert-close aria-label="Close">&times;</button></div>
  </dialog>`;
