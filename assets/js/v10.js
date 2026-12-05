/* Sherdil IT Academy — homepage v10 interactions (vanilla JS) */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header shadow + menu */
  var top = $('.top'), burger = $('.burger'), menu = $('#menu');
  window.addEventListener('scroll', function () { top.classList.toggle('is-scrolled', scrollY > 10); }, { passive: true });
  function setMenu(open) { menu.hidden = !open; burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* typing effect on the hero kicker */
  var k = $('[data-type]');
  if (k && !reduce) {
    var phrases; try { phrases = JSON.parse(k.getAttribute('data-type')); } catch (e) { phrases = [k.textContent]; }
    var pi = 0, ci = 0, del = false;
    k.textContent = '';
    (function type() {                                     // type, pause, delete, next phrase
      var full = phrases[pi];
      ci += del ? -1 : 1;
      k.textContent = full.slice(0, ci);
      var wait = del ? 22 : 48;
      if (!del && ci === full.length) { del = phrases.length > 1; wait = 2200; }
      else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; wait = 350; }
      setTimeout(type, wait);
    })();
  }

  /* course filter */
  var chips = $$('.chip');
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var f = c.getAttribute('data-f');
      chips.forEach(function (x) { var on = x === c; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); });
      $$('.tile').forEach(function (t) { var cat = t.getAttribute('data-cat'); t.classList.toggle('is-hidden', f !== 'all' && cat !== f && cat !== 'all'); });
    });
  });

  /* reveal on scroll (staggered) */
  var groups = ['.tile', '.why li', '.mentors figure', '.cert', '.quotes figure', '.numbers__row > div', '.acc details'];
  groups.forEach(function (sel) { $$(sel).forEach(function (el, n) { el.setAttribute('data-in', ''); el.style.transitionDelay = (n % 4) * 80 + 'ms'; }); });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { threshold: .15 });
    $$('[data-in]').forEach(function (el) { io.observe(el); });
  } else { $$('[data-in]').forEach(function (el) { el.classList.add('is-in'); }); }

  /* count-up numbers */
  $$('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count');
    var run = function () {
      if (reduce) return;
      var t0 = null;
      requestAnimationFrame(function step(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 1300); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(step); });
    };
    if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); o.disconnect(); } }, { threshold: .6 }); o.observe(el); }
  });

  /* countdown */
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

  /* lightbox: video + certificates */
  var lb = $('.lb'), stage = $('.lb__stage');
  function open(html) { stage.innerHTML = html; lb.showModal ? lb.showModal() : lb.setAttribute('open', ''); }
  lb.addEventListener('close', function () { stage.innerHTML = ''; });
  $('.lb__x').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  $$('[data-video]').forEach(function (b) { b.addEventListener('click', function () { var s = b.getAttribute('data-video'); open('<video controls autoplay playsinline poster="' + s + '-poster.jpg"><source src="' + s + '.webm" type="video/webm"><source src="' + s + '.mp4" type="video/mp4"></video>'); }); });
  $$('[data-img]').forEach(function (b) { b.addEventListener('click', function () { open('<img src="' + b.getAttribute('data-img') + '" alt="Certificate">'); }); });

  /* FAQ: one open at a time */
  var ds = $$('.acc details');
  ds.forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) ds.forEach(function (o) { if (o !== d) o.open = false; }); }); });

  /* form (static; WordPress will handle submission) */
  var form = $('.form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    $$('[required]', form).forEach(function (f) { var b = !f.value.trim(); f.classList.toggle('is-bad', b); if (b && !bad) bad = f; });
    if (bad) { bad.focus(); return; }
    var m = $('.form__msg', form); m.hidden = false;
    m.textContent = '// thanks ' + form.elements.name.value.trim().split(' ')[0] + '! an advisor will message you on whatsapp.';
  });

  /* ---------- animated buttons: ripple on click + slight magnetic pull ---------- */
  $$('.btn, .slider__btn').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      if (reduce) return;
      var r = b.getBoundingClientRect(), d = document.createElement('span');
      d.className = 'ripple'; d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(d); setTimeout(function () { d.remove(); }, 650);
    });
  });
  if (!reduce && matchMedia('(hover: hover)').matches) {
    $$('.btn--coral').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * .12).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .2).toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* ---------- client logo ticker: duplicate once for a seamless loop ---------- */
  $$('[data-ticker] .ticker__track').forEach(function (t) {
    [].slice.call(t.children).forEach(function (n) { var c = n.cloneNode(true); c.alt = ''; c.setAttribute('aria-hidden', 'true'); t.appendChild(c); });
  });

  /* ---------- sliders: native scroll-snap + arrows, dots, autoplay with progress bar, mouse drag ---------- */
  $$('[data-slider]').forEach(function (sl) {
    var track = $('.slider__track', sl), dotsBox = $('.slider__dots', sl);
    var prev = $('[data-prev]', sl), next = $('[data-next]', sl);
    var slides = $$('.slide', track), auto = +sl.getAttribute('data-auto') || 0, timer = null, hover = false;
    sl.style.setProperty('--auto', auto + 'ms');
    function step() { var a = slides[0], b = slides[1]; return b ? b.offsetLeft - a.offsetLeft : track.clientWidth; }
    function perView() { return Math.max(1, Math.round(track.clientWidth / step())); }
    function pages() { return Math.max(1, slides.length - perView() + 1); }
    function index() { return Math.round(track.scrollLeft / step()); }
    function go(i) { var n = pages(); i = (i + n) % n; track.scrollTo({ left: i * step(), behavior: reduce ? 'auto' : 'smooth' }); }
    function buildDots() {
      dotsBox.innerHTML = '';
      for (var i = 0; i < pages(); i++) {
        var d = document.createElement('button'); d.type = 'button'; d.setAttribute('role', 'tab'); d.setAttribute('aria-label', 'Slide ' + (i + 1));
        (function (i) { d.addEventListener('click', function () { go(i); restart(); }); })(i);
        dotsBox.appendChild(d);
      }
      sync();
    }
    function sync() {
      var i = index();
      $$('button', dotsBox).forEach(function (d, n) { d.setAttribute('aria-selected', String(n === i)); });
    }
    function restart() {
      clearTimeout(timer); sl.classList.remove('is-playing');
      if (!auto || reduce || hover || document.hidden) return;
      void sl.offsetWidth; sl.classList.add('is-playing');                    // restart progress bar
      timer = setTimeout(function () { go(index() + 1); restart(); }, auto);
    }
    prev && prev.addEventListener('click', function () { go(index() - 1); restart(); });
    next && next.addEventListener('click', function () { go(index() + 1); restart(); });
    var st; track.addEventListener('scroll', function () { clearTimeout(st); st = setTimeout(sync, 60); }, { passive: true });
    sl.addEventListener('pointerenter', function () { hover = true; restart(); });
    sl.addEventListener('pointerleave', function () { hover = false; restart(); });
    sl.addEventListener('focusin', function () { hover = true; restart(); });
    sl.addEventListener('focusout', function () { hover = false; restart(); });
    document.addEventListener('visibilitychange', restart);
    // mouse drag (touch already scrolls natively)
    var down = false, sx = 0, sl0 = 0, moved = false;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl0 = track.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-drag'); }
      if (moved) track.scrollLeft = sl0 - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      if (moved) { track.classList.remove('is-drag'); go(Math.round(track.scrollLeft / step())); restart(); }
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildDots, 150); });
    // start autoplay only once the slider is on screen
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { hover = !es[0].isIntersecting ? true : hover && sl.matches(':hover'); restart(); }, { threshold: .3 }).observe(sl);
    }
    buildDots(); restart();
  });

  /* ---------- header: highlight the section you are reading ---------- */
  var links = $$('.mainnav a');
  if ('IntersectionObserver' in window && links.length) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) spy.observe(t); });
  }
})();
