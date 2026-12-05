import { $, $$, reducedMotion } from '../core.js';
import { REELS, INSTAGRAM, TESTIMONIALS, ALUMNI, PROVIDERS } from '../data.js';

const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('');

/* ---------- Featured story: rotates through certified alumni every 6s ---------- */
function initSpotlight() {
  const card = $('[data-spot]');
  if (!card) return;
  const photo = $('[data-spot-photo]', card);
  const name = $('[data-spot-name]', card);
  const role = $('[data-spot-role]', card);
  const prov = $('[data-spot-provider]', card);
  const certImg = $('[data-spot-certimg]', card);
  const dots = $('[data-spot-dots]', card);
  const items = REELS; // same alumni as ALUMNI, with 9:16 posters
  let i = 0;
  let timer;

  dots.innerHTML = items.map((a, n) => `<button type="button" aria-label="Show ${a.name}" aria-current="${n === 0}"></button>`).join('');

  const show = (n) => {
    i = (n + items.length) % items.length;
    const a = items[i];
    card.classList.add('is-switching');
    window.setTimeout(() => {
      photo.src = a.poster;
      photo.alt = a.name;
      name.textContent = a.name;
      role.textContent = a.cert;
      prov.textContent = `${PROVIDERS[a.provider].label} certified`;
      certImg.src = a.certImg;
      $$('button', dots).forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
      card.classList.remove('is-switching');
    }, reducedMotion ? 0 : 280);
  };
  const restart = () => { clearInterval(timer); if (!reducedMotion) timer = setInterval(() => show(i + 1), 6000); };

  dots.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; show([...dots.children].indexOf(b)); restart(); });
  $$('[data-spot-cert]', card).forEach((b) => b.addEventListener('click', () => {
    const a = items[i];
    window.dispatchEvent(new CustomEvent('sherdil:lightbox', { detail: { src: a.certImg, alt: `${a.name}'s ${a.cert} certificate` } }));
  }));
  card.addEventListener('mouseenter', () => clearInterval(timer));
  card.addEventListener('mouseleave', restart);
  card.addEventListener('focusin', () => clearInterval(timer));
  card.addEventListener('focusout', restart);
  restart();
}

/* ---------- Feedback list: vertical marquee (duplicated track, pauses on hover) ---------- */
function initFeedback() {
  const track = $('[data-spot-track]');
  if (!track) return;
  const item = (t, hidden = false) => `<li class="spot__item"${hidden ? ' aria-hidden="true"' : ''}>
      <span class="avatar-initials">${initials(t.name)}</span>
      <div><b>${t.name}</b><span class="spot__course">${t.course}</span><p>“${t.quote}”</p></div>
    </li>`;
  track.innerHTML = TESTIMONIALS.map((t) => item(t)).join('') + (reducedMotion ? '' : TESTIMONIALS.map((t) => item(t, true)).join(''));
  if (reducedMotion) track.parentElement.classList.add('is-static');
}

export function init() {
  initSpotlight();
  initFeedback();
  initReels();
}

/* ---------- Success-story reels ----------
   Cards with a `video` autoplay muted while hovered (desktop) and open the full player on click.
   Cards without a video show the real photo; clicking opens the certificate lightbox. */
const esc = (v = '') => String(v).replace(/[&<>'"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c]));

function reelCard(r, index) {
  const media = r.video
    ? `<video class="reel__poster" src="${esc(r.video)}" poster="${esc(r.poster)}" muted loop playsinline preload="none" aria-hidden="true"></video>`
    : `<img class="reel__poster" src="${esc(r.poster)}" width="540" height="960" alt="${esc(r.name)}, Sherdil alumnus" loading="lazy" decoding="async">`;
  const open = r.video
    ? `<button class="reel__open" type="button" data-reel-video="${esc(r.video)}" data-reel-caption="${esc(r.name)} · ${esc(r.cert)}" aria-label="Play ${esc(r.name)}'s story with sound"></button>`
    : `<button class="reel__open" type="button" data-certificate-src="${esc(r.certImg)}" data-certificate-alt="${esc(r.name)}'s ${esc(r.cert)} certificate" aria-label="View ${esc(r.name)}'s certificate"></button>`;
  return `<article class="reel${r.video ? ' reel--video' : ''}" data-reel data-index="${index}">
    <div class="reel__screen">
      ${media}${open}
      <a class="reel__insta" href="${esc(r.instagram || INSTAGRAM)}" target="_blank" rel="noopener" aria-label="Sherdil IT Academy on Instagram"><svg class="icon" aria-hidden="true"><use href="#i-instagram"/></svg></a>
      <div class="reel__caption"><strong>${esc(r.name)}</strong><span>${esc(r.cert)}</span></div>
      <button class="reel__cert" type="button" data-certificate-src="${esc(r.certImg)}" data-certificate-alt="${esc(r.name)}'s ${esc(r.cert)} certificate" aria-label="View ${esc(r.name)}'s certificate"><img src="${esc(r.certImg)}" width="64" height="64" alt="" loading="lazy" decoding="async"></button>
    </div>
    <span class="reel__device" aria-hidden="true"><i class="reel__island"></i><i class="reel__btn reel__btn--power"></i><i class="reel__btn reel__btn--vol1"></i><i class="reel__btn reel__btn--vol2"></i></span>
  </article>`;
}

/* ---------- Reels: centred carousel, active card sits inside a phone frame, videos loop silently ---------- */
function initReels() {
  const row = $('[data-reels]');
  if (!row) return;
  // Infinite loop: render the set three times (clone | real | clone) and, once scrolling settles,
  // silently re-centre from a clone onto its twin in the middle copy.
  const n = REELS.length;
  row.innerHTML = [...REELS, ...REELS, ...REELS].map((r, i) => reelCard(r, i)).join('');
  const cards = $$('.reel', row);
  cards.forEach((c, i) => { if (i < n || i >= 2 * n) c.setAttribute('aria-hidden', 'true'); });
  let active = n;

  // Centre a card in the strip.
  const centre = (i, smooth = true) => {
    const card = cards[Math.max(0, Math.min(cards.length - 1, i))];
    const left = card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
    row.scrollTo({ left, behavior: smooth && !reducedMotion ? 'smooth' : 'auto' });
  };

  const setActive = (best) => {
    cards.forEach((c, i) => c.classList.toggle('is-active', i === best));
    active = best;
  };
  // The card nearest the middle of the strip is the active one.
  const pickActive = () => {
    const mid = row.scrollLeft + row.clientWidth / 2;
    let best = 0; let dist = Infinity;
    cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
    if (best !== active || !cards[best].classList.contains('is-active')) setActive(best);
  };
  const wrap = () => {
    if (active >= n && active < 2 * n) return;
    const twin = active < n ? active + n : active - n;
    row.classList.add('no-anim');
    setActive(twin);
    centre(twin, false);
    requestAnimationFrame(() => requestAnimationFrame(() => row.classList.toggle('no-anim', false)));
  };
  let raf;
  let settle;
  row.addEventListener('scroll', () => {
    cancelAnimationFrame(raf); raf = requestAnimationFrame(pickActive);
    clearTimeout(settle); settle = setTimeout(wrap, 160);
  }, { passive: true });

  $('[data-reels-prev]')?.addEventListener('click', () => { centre(active - 1); restart(); });
  $('[data-reels-next]')?.addEventListener('click', () => { centre(active + 1); restart(); });
  row.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); centre(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); centre(active - 1); }
  });

  // Auto-advance like a story feed; pauses while the visitor interacts.
  let timer;
  const restart = () => { clearInterval(timer); if (!reducedMotion) timer = setInterval(() => centre(active + 1), 5000); };
  row.addEventListener('mouseenter', () => clearInterval(timer));
  row.addEventListener('mouseleave', restart);
  row.addEventListener('touchstart', () => clearInterval(timer), { passive: true });
  row.addEventListener('focusin', () => clearInterval(timer));

  // Videos play continuously (muted) while the strip is on screen; paused off-screen to save data/CPU.
  const videos = $$('video', row);
  if (videos.length && 'IntersectionObserver' in window) {
    // Each video plays only while its own card is on screen (24 elements, ~7 decoding at once).
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting && !reducedMotion) en.target.play().catch(() => {}); else en.target.pause(); });
    }, { threshold: 0.1 });
    videos.forEach((v) => io.observe(v));
  }

  // Click: side card -> make it active; active card -> full player (or certificate).
  const player = $('#reel-player');
  const pv = player ? player.querySelector('video') : null;
  let returnFocus = null;
  row.addEventListener('click', (e) => {
    const card = e.target.closest('.reel');
    if (!card) return;
    const cert = e.target.closest('.reel__cert');
    if (!cert && !card.classList.contains('is-active')) { e.preventDefault(); centre(Number(card.dataset.index)); restart(); return; }
    const certBtn = e.target.closest('[data-certificate-src]');
    if (certBtn) {
      window.dispatchEvent(new CustomEvent('sherdil:lightbox', { detail: { src: certBtn.dataset.certificateSrc, alt: certBtn.dataset.certificateAlt } }));
      return;
    }
    const vid = e.target.closest('[data-reel-video]');
    if (vid && player && pv) {
      pv.src = vid.dataset.reelVideo;
      pv.muted = false;
      player.querySelector('.reel-player__caption').textContent = vid.dataset.reelCaption;
      player.showModal();
      pv.play().catch(() => {});
      returnFocus = vid;
    }
  });
  if (player && pv) {
    const closePlayer = () => { pv.pause(); pv.src = ''; if (player.open) player.close(); if (returnFocus) returnFocus.focus(); };
    player.querySelector('.reel-player__close').addEventListener('click', closePlayer);
    player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });
    player.addEventListener('cancel', (e) => { e.preventDefault(); closePlayer(); });
  }

  // Mouse drag to scroll (touch scrolls natively).
  let down = false; let startX = 0; let startLeft = 0; let moved = false;
  row.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = false; startX = e.clientX; startLeft = row.scrollLeft; });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) { moved = true; row.classList.add('is-dragging'); }
    row.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false; row.classList.remove('is-dragging');
    if (moved) { pickActive(); centre(active); }
  });
  row.addEventListener('click', (e) => { if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; } }, true);

  // Start inside the middle copy so there are cards on both sides.
  requestAnimationFrame(() => { centre(n, false); pickActive(); restart(); });
  window.addEventListener('resize', () => centre(active, false));
}
