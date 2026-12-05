/* Sherdil IT Academy — homepage interactions (vanilla JS) */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Sticky header shadow */
  var header = $('.header');
  var onScroll = function () { header && header.classList.toggle('is-scrolled', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var burger = $('.burger'), nav = $('#nav');
  function setMenu(open) {
    if (!burger) return;
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  }
  burger && burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('#nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('click', function (e) {
    if (document.body.classList.contains('nav-open') && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    if (!e.target.closest('.drop')) closeDrops();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { setMenu(false); closeDrops(); } });

  /* Dropdowns (click / keyboard; hover handled in CSS on desktop) */
  var drops = $$('.drop');
  function closeDrops(except) {
    drops.forEach(function (d) { if (d !== except) { d.classList.remove('is-open'); $('button', d).setAttribute('aria-expanded', 'false'); } });
  }
  drops.forEach(function (d) {
    var b = $('button', d);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !d.classList.contains('is-open');
      closeDrops(d);
      d.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', String(open));
    });
  });

  /* Scroll reveal */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) {
      var i = Array.prototype.indexOf.call(el.parentElement.children, el);
      el.style.transitionDelay = Math.min(i, 4) * 70 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Countdown */
  var cd = $('.countdown[data-deadline]');
  if (cd) {
    var end = new Date(cd.getAttribute('data-deadline')).getTime();
    var el = { d: $('[data-d]', cd), h: $('[data-h]', cd), m: $('[data-m]', cd), s: $('[data-s]', cd) };
    var pad = function (n) { return String(n).padStart(2, '0'); };
    var tick = function () {
      var t = Math.max(0, Math.floor((end - Date.now()) / 1000));
      el.d.textContent = pad(Math.floor(t / 86400));
      el.h.textContent = pad(Math.floor(t % 86400 / 3600));
      el.m.textContent = pad(Math.floor(t % 3600 / 60));
      el.s.textContent = pad(t % 60);
      if (!t) clearInterval(timer);
    };
    var timer = setInterval(tick, 1000); tick();
  }

  /* Course filters + carousel */
  var track = $('.carousel__track');
  $$('.filters button').forEach(function (btn, _, all) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      all.forEach(function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', String(on)); });
      $$('.course').forEach(function (c) { c.classList.toggle('is-hidden', f !== 'all' && c.getAttribute('data-cat').split(' ').indexOf(f) === -1); });
      if (track) track.scrollTo({ left: 0 });
    });
  });
  function step(dir) {
    if (!track) return;
    var card = $('.course:not(.is-hidden)', track);
    var w = card ? card.getBoundingClientRect().width + 26 : track.clientWidth;
    track.scrollBy({ left: dir * w, behavior: reduce ? 'auto' : 'smooth' });
  }
  var prev = $('.carousel__btn--prev'), next = $('.carousel__btn--next');
  prev && prev.addEventListener('click', function () { step(-1); });
  next && next.addEventListener('click', function () { step(1); });

  /* Seamless marquees: duplicate content */
  $$('.marquee__track, .photo-marquee__track, .tmarquee__track').forEach(function (t) {
    $$(':scope > *', t).forEach(function (n) {
      var c = n.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $$('img', c).forEach(function (i) { i.alt = ''; });
      if (c.tagName === 'IMG') c.alt = '';
      t.appendChild(c);
    });
  });

  /* FAQ: only one open at a time */
  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  /* Lead form (static demo — WordPress will handle submission) */
  var form = $('form.lead');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      $$('[required]', form).forEach(function (f) {
        var bad = !f.value.trim();
        f.closest('.field').classList.toggle('is-invalid', bad);
        if (bad) ok = false;
      });
      if (!ok) return;
      var name = form.elements.name.value.trim().split(' ')[0];
      var msg = document.createElement('div');
      msg.className = 'form-ok';
      msg.setAttribute('role', 'status');
      msg.textContent = 'Thanks ' + name + '! A Sherdil advisor will contact you on WhatsApp shortly.';
      form.replaceWith(msg);
    });
  }
})();

/* ---------- Ecosystem animation: wires from hub to each card + flowing data packets ---------- */
(function () {
  'use strict';
  var map = document.querySelector('.eco__map');
  if (!map) return;
  var svg = map.querySelector('.eco__wires'), hub = map.querySelector('.eco__hub > div');
  var nodes = [].slice.call(map.querySelectorAll('.eco__node'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg', DUR = 2.6, live = false, timers = [];

  function colorOf(node) { var b = node.querySelector('b'); return b ? getComputedStyle(b).color : '#167dc0'; }

  function build() {
    svg.innerHTML = '';
    if (getComputedStyle(svg).display === 'none') return;
    // layout positions (offset*), NOT getBoundingClientRect: ignores the entrance transforms,
    // so every wire is built once at its final length and never jumps.
    var hubBox = hub.parentNode;
    var hx = hubBox.offsetLeft + hubBox.offsetWidth / 2, hy = hubBox.offsetTop + hubBox.offsetHeight / 2, hr = hub.offsetWidth / 2 + 6;
    var defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs);
    nodes.forEach(function (n, i) {
      var r = { left: n.offsetLeft, top: n.offsetTop, right: n.offsetLeft + n.offsetWidth, width: n.offsetWidth, height: n.offsetHeight }, x, y, sx, sy, c1x, c1y, c2x, c2y;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (Math.abs(cx - hx) < 40) { x = cx; y = r.top; }                               // card below the hub
      else { x = cx < hx ? r.right : r.left; y = cy; }                                 // card left / right
      var ang = Math.atan2(y - hy, x - hx);
      sx = hx + Math.cos(ang) * hr; sy = hy + Math.sin(ang) * hr;
      if (Math.abs(cx - hx) < 40) { c1x = sx; c1y = sy + 40; c2x = x; c2y = y - 40; }
      else { c1x = sx + (x - sx) * .5; c1y = sy; c2x = sx + (x - sx) * .5; c2y = y; }
      var d = 'M' + sx + ',' + sy + ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + x + ',' + y;
      var col = colorOf(n);
      var bg = document.createElementNS(NS, 'path'); bg.setAttribute('d', d); bg.setAttribute('class', 'wire-bg');
      bg.setAttribute('mask', 'url(#eco-mask-' + i + ')'); svg.appendChild(bg);
      var len = bg.getTotalLength();
      // smooth draw-in: a mask path whose dash offset eases from full length to 0 (logo -> card)
      var mask = document.createElementNS(NS, 'mask'); mask.setAttribute('id', 'eco-mask-' + i);
      mask.setAttribute('maskUnits', 'userSpaceOnUse');
      var mpath = document.createElementNS(NS, 'path'); mpath.setAttribute('d', d);
      mpath.setAttribute('fill', 'none'); mpath.setAttribute('stroke', '#fff'); mpath.setAttribute('stroke-width', '8'); mpath.setAttribute('stroke-linecap', 'round');
      mpath.style.strokeDasharray = len + 1; mpath.style.strokeDashoffset = (live || reduce) ? 0 : len + 1;
      mpath.setAttribute('class', 'wire-mask'); mpath.dataset.i = i;
      mask.appendChild(mpath); defs.appendChild(mask);
      var w = document.createElementNS(NS, 'path'); w.setAttribute('d', d); w.setAttribute('class', 'wire'); w.setAttribute('id', 'eco-wire-' + i);
      w.style.stroke = col; w.setAttribute('mask', 'url(#eco-mask-' + i + ')');
      svg.appendChild(w);
      n.style.setProperty('--hit', col);
      if (reduce) return;
      for (var k = 0; k < 2; k++) {                                                    // two packets per wire
        var dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('r', k ? 3 : 5); dot.setAttribute('class', 'packet'); dot.setAttribute('fill', col); dot.style.color = col;
        dot.setAttribute('opacity', '0');
        var mo = document.createElementNS(NS, 'animateMotion');
        mo.setAttribute('dur', DUR + 's'); mo.setAttribute('repeatCount', 'indefinite'); mo.setAttribute('begin', 'indefinite');
        mo.setAttribute('keyPoints', '0;1'); mo.setAttribute('keyTimes', '0;1'); mo.setAttribute('calcMode', 'spline'); mo.setAttribute('keySplines', '.4 0 .2 1');
        var mp = document.createElementNS(NS, 'mpath'); mp.setAttributeNS('http://www.w3.org/1999/xlink', 'href', '#eco-wire-' + i); mp.setAttribute('href', '#eco-wire-' + i);
        mo.appendChild(mp); dot.appendChild(mo);
        var fade = document.createElementNS(NS, 'animate');
        fade.setAttribute('attributeName', 'opacity'); fade.setAttribute('values', '0;1;1;0'); fade.setAttribute('keyTimes', '0;.1;.85;1');
        fade.setAttribute('dur', DUR + 's'); fade.setAttribute('repeatCount', 'indefinite'); fade.setAttribute('begin', 'indefinite');
        dot.appendChild(fade);
        dot.dataset.delay = (i * .45 + k * DUR / 2).toFixed(2);
        svg.appendChild(dot);
      }
    });
    if (live) start();
  }

  function start() {
    timers.forEach(clearTimeout); timers = [];
    [].forEach.call(svg.querySelectorAll('.wire-mask'), function (mp) {
      if (+mp.style.strokeDashoffset === 0) return;
      mp.getBoundingClientRect();                                                       // commit start state
      mp.style.transition = 'stroke-dashoffset 1.1s cubic-bezier(.45,0,.2,1) ' + (0.35 + mp.dataset.i * .15) + 's';
      mp.style.strokeDashoffset = 0;
    });
    [].forEach.call(svg.querySelectorAll('.packet'), function (dot) {
      var delay = +dot.dataset.delay * 1000 + 1400;
      timers.push(setTimeout(function () {
        [].forEach.call(dot.children, function (a) { if (a.beginElement) a.beginElement(); });
      }, delay));
    });
    if (reduce) return;
    nodes.forEach(function (n, i) {                                                    // glow when the big packet lands
      timers.push(setTimeout(function hit() {
        n.classList.add('is-hit');
        setTimeout(function () { n.classList.remove('is-hit'); }, 450);
        timers.push(setTimeout(hit, DUR * 1000));
      }, i * 450 + 1400 + DUR * 1000 * .95));
    });
  }

  function go() { if (live) return; live = true; map.classList.add('is-live'); start(); }

  build();
  // re-measure once fonts/images settle so wires end exactly at each card
  window.addEventListener('load', build);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 200); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { go(); io.disconnect(); } }, { threshold: .35 });
    io.observe(map);
  } else { go(); }
  // node entrance moves cards; rebuild wires after it settles so they end exactly at the cards
})();
