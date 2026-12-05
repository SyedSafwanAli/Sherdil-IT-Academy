/* Sherdil IT Academy — homepage v11 interactions (vanilla JS) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav: border on scroll, mobile menu */
  var nav = $('.nav'), burger = $('.burger');
  addEventListener('scroll', function () { nav.classList.toggle('is-scrolled', scrollY > 8); }, { passive: true });
  burger.addEventListener('click', function () {
    var open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open); burger.setAttribute('aria-expanded', String(open));
  });
  $$('.nav__links a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }); });

  /* active nav link while scrolling */
  var links = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) spy.observe(t); });
  }

  /* hero eyes follow the cursor */
  var pupils = $$('.eyes b');
  if (pupils.length && !reduce) {
    addEventListener('pointermove', function (e) {
      pupils.forEach(function (p) {
        var r = p.parentNode.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var a = Math.atan2(e.clientY - cy, e.clientX - cx), d = Math.min(r.width * .22, Math.hypot(e.clientX - cx, e.clientY - cy) / 20);
        p.style.transform = 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px)';
      });
    }, { passive: true });
  }

  /* testimonial strip: duplicate for a seamless loop */
  $$('[data-strip] .strip__track').forEach(function (t) {
    [].slice.call(t.children).forEach(function (n) { var c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $$('img', c).forEach(function (i) { i.alt = ''; }); t.appendChild(c); });
  });

  /* reveal on scroll */
  var items = $$('[data-in]');
  items.forEach(function (el) {
    var sib = [].filter.call(el.parentNode.children, function (c) { return c.hasAttribute('data-in'); });
    el.style.transitionDelay = (sib.indexOf(el) % 4) * 90 + 'ms';
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { threshold: .12 });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('is-in'); }); }

  /* count-up */
  $$('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count');
    if (reduce || !('IntersectionObserver' in window)) return;
    var o = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = null;
      requestAnimationFrame(function step(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step); });
    }, { threshold: .6 });
    o.observe(el);
  });

  /* certificate lightbox */
  var lb = $('.lb'), stage = $('.lb__stage');
  $$('[data-img]').forEach(function (b) { b.addEventListener('click', function () { stage.innerHTML = '<img src="' + b.getAttribute('data-img') + '" alt="Certificate">'; lb.showModal(); }); });
  $('.lb__x').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  /* FAQ: one open at a time */
  var ds = $$('.acc details');
  ds.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* hero advice form (static; WordPress will handle submission) */
  var form = $('.wait');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var inp = $('input', form), ok = $('.wait__ok', form);
    var bad = inp.value.replace(/\D/g, '').length < 10;
    inp.classList.toggle('is-bad', bad);
    if (bad) { inp.focus(); return; }
    ok.hidden = false; ok.textContent = 'Thanks! An advisor will message you on WhatsApp shortly.';
  });

  /* countdowns */
  $$('.countdown[data-deadline]').forEach(function (cd) {
    var end = new Date(cd.getAttribute('data-deadline')).getTime(), pad = function (n) { return String(n).padStart(2, '0'); }, timer;
    var tick = function () {
      var t = Math.max(0, Math.floor((end - Date.now()) / 1000));
      $('[data-d]', cd).textContent = pad(Math.floor(t / 86400)); $('[data-h]', cd).textContent = pad(Math.floor(t % 86400 / 3600));
      $('[data-m]', cd).textContent = pad(Math.floor(t % 3600 / 60)); $('[data-s]', cd).textContent = pad(t % 60);
      if (!t) clearInterval(timer);
    };
    timer = setInterval(tick, 1000); tick();
  });

  /* hero collage: gentle parallax with the mouse */
  var col = $('.visual');
  if (col && !reduce && matchMedia('(hover: hover)').matches) {
    var layers = $$('.vc', col);
    col.parentNode.addEventListener('pointermove', function (e) {
      var r = col.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      layers.forEach(function (l, i) { var d = 6 + (i % 4) * 4; l.style.translate = (-x * d).toFixed(1) + 'px ' + (-y * d).toFixed(1) + 'px'; });
    });
  }
})();
