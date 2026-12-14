/* Sherdil IT Academy, homepage interactions (vanilla JS) */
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
  $$('.marquee__track, .photo-marquee__track').forEach(function (t) {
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

  /* Lead forms: validate, then send by email.
     - data-endpoint set (Vercel /api/contact, or the WordPress form plugin later): POST the form, show success / error.
     - no endpoint yet (static site): open an email draft to the academy with the details filled in. */
  $$('form.lead').forEach(function (form) {
    var url = form.querySelector('[name="page_url"]');
    if (url) url.value = location.href;
    var err = $('.lead__error', form);
    var btn = $('.lead__submit', form) || $('[type="submit"]', form);
    function showError(text) { if (err) { err.textContent = text; err.hidden = false; } }
    function done(title, text) {
      var msg = document.createElement('div');
      msg.className = 'form-ok';
      msg.setAttribute('role', 'status');
      msg.innerHTML = '<span class="form-ok__ic" aria-hidden="true"></span><b></b><p></p>';
      msg.querySelector('b').textContent = title;
      msg.querySelector('p').textContent = text;
      form.replaceWith(msg);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (err) err.hidden = true;
      var hp = form.querySelector('[name="website"]');
      if (hp && hp.value) return; // bot filled the hidden field
      var ok = true, first = null;
      $$('[required]', form).forEach(function (f) {
        var bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.value.trim()));
        var box = f.closest('.field') || f.closest('.lead__consent'); if (box) box.classList.toggle('is-invalid', bad);
        if (bad && !first) first = f;
        if (bad) ok = false;
      });
      if (!ok) { showError('Please fill in the highlighted fields.'); if (first && first.focus) first.focus(); return; }
      var name = (form.elements.name ? form.elements.name.value.trim().split(' ')[0] : '');
      var endpoint = form.getAttribute('data-endpoint');
      if (endpoint) {
        btn.disabled = true; btn.classList.add('is-loading');
        fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r; })
          .then(function () { done('Thank you' + (name ? ', ' + name : '') + '!', 'Your message has been sent. A Sherdil advisor will reply by email or phone, usually the same working day.'); })
          .catch(function () { btn.disabled = false; btn.classList.remove('is-loading'); showError('Sorry, the message could not be sent. Please try again or email ' + form.getAttribute('data-mailto') + '.'); });
        return;
      }
      // no backend yet: prepare an email to the academy
      var lines = [];
      $$('input, select, textarea', form).forEach(function (f) {
        if (!f.name || f.type === 'hidden' || f.type === 'checkbox' || f.name === 'website' || !f.value.trim()) return;
        lines.push((f.getAttribute('data-label') || f.name) + ': ' + f.value.trim());
      });
      location.href = 'mailto:' + form.getAttribute('data-mailto') + '?subject=' + encodeURIComponent((form.getAttribute('data-subject') || 'Website enquiry') + (name ? ' from ' + name : '')) + '&body=' + encodeURIComponent(lines.join('\n'));
      done('Almost done' + (name ? ', ' + name : '') + '!', 'Your email app has opened with your details. Press send and a Sherdil advisor will reply, usually the same working day.');
    });
  });
})();

/* ==========================================================================
   design-v13 additions: theme toggle + pointer specular highlight on mirror cards
   ========================================================================== */
(function () {
  var root = document.documentElement;
  var btn = document.querySelector('[data-theme-toggle]');
  function apply(theme) {
    root.dataset.theme = theme;
    if (btn) {
      btn.setAttribute('aria-pressed', String(theme === 'dark'));
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    // 3D icon colour follows the theme: blue + black (duo) on light pages, all-blue on dark pages
    var set = theme === 'dark' ? 'blue' : 'duo';   // duo = Sherdil blue + black details
    Array.prototype.forEach.call(document.querySelectorAll('img.ico3d[data-icon]'), function (img) {
      // keep the page's own relative prefix (inner pages live in sub-folders)
      var src = img.getAttribute('src').replace(/icons3d\/[a-z]+\/web\/[a-z0-9-]+\.webp$/, 'icons3d/' + set + '/web/' + img.dataset.icon + '.webp');
      if (img.getAttribute('src') !== src) img.setAttribute('src', src);
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === 'dark' ? '#050f1f' : '#ffffff';
  }
  apply(root.dataset.theme || 'light');
  if (btn) btn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem('sherdil-theme', next); } catch (e) {}
  });

  // Specular highlight follows the pointer across mirror cards.
  if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest && e.target.closest('.tile, .course, .bento');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }
})();

/* ==========================================================================
   design-v13: student feedback reels + story popup (video left, feedback right)
   Videos are placeholders (academy clips) until real student reels are supplied:
   set data-video on each .vreel in design-v13.html.
   ========================================================================== */
(function () {
  var wrap = document.querySelector('[data-vreels]');
  if (!wrap) return;
  var track = wrap.querySelector('[data-vreels-track]');
  var cards = Array.prototype.slice.call(track.querySelectorAll('[data-vreel]'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Card videos play muted while visible, pause when off-screen.
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target.querySelector('video');
        if (!v) return;
        if (en.isIntersecting && !reduce) { v.play().catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: 0.25 });
    cards.forEach(function (c) { io.observe(c); });
  }

  // (arrow controls removed on request, the strip is swiped / dragged)

  // Drag to scroll with the mouse.
  var down = false, moved = false, sx = 0, sl = 0;
  track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (Math.abs(dx) > 5) { moved = true; track.classList.add('is-dragging'); }
    track.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', function () { down = false; track.classList.toggle('is-dragging', false); });

  // Popup
  var modal = document.querySelector('[data-vmodal]');
  if (!modal || !modal.showModal) return;
  var mv = modal.querySelector('[data-vmodal-video]');
  var body = modal.querySelector('.vmodal__body');
  var current = 0, opener = null;
  function fill(i) {
    current = (i + cards.length) % cards.length;
    var d = cards[current].dataset;
    body.classList.add('is-swapping');
    setTimeout(function () {
      modal.querySelector('[data-vmodal-name]').textContent = d.name;
      modal.querySelector('[data-vmodal-course]').textContent = d.course;
      modal.querySelector('[data-vmodal-initials]').textContent = d.initials;
      modal.querySelector('[data-vmodal-quote]').textContent = '“' + d.quote + '”';
      modal.querySelector('[data-vmodal-count]').textContent = (current + 1) + ' / ' + cards.length;
      body.classList.toggle('is-swapping', false);
    }, reduce ? 0 : 200);
    mv.src = d.video;
    mv.muted = false;
    mv.play().catch(function () {});
  }
  function open(i, from) {
    opener = from;
    cards.forEach(function (c) { var v = c.querySelector('video'); if (v) v.pause(); });
    modal.showModal();
    fill(i);
  }
  function close() {
    mv.pause();
    mv.removeAttribute('src');
    mv.load();
    if (modal.open) modal.close();
    if (opener) opener.focus();
  }
  track.addEventListener('click', function (e) {
    if (moved) { moved = false; return; }
    var btn = e.target.closest('.vreel__open');
    if (!btn) return;
    open(cards.indexOf(btn.closest('[data-vreel]')), btn);
  });
  modal.querySelector('[data-vmodal-close]').addEventListener('click', close);
  modal.querySelector('[data-vmodal-prev]').addEventListener('click', function () { fill(current - 1); });
  modal.querySelector('[data-vmodal-next]').addEventListener('click', function () { fill(current + 1); });
  modal.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') fill(current + 1);
    if (e.key === 'ArrowLeft') fill(current - 1);
  });
})();

/* ==========================================================================
   design-v13: instructors orbit, trainers travel round the circle (desktop),
   pause on hover, start when the section scrolls into view
   ========================================================================== */
(function () {
  var orbit = document.querySelector('.orbit');
  if (!orbit) return;
  var people = Array.prototype.slice.call(orbit.querySelectorAll('.orbit__p'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var desktop = window.matchMedia('(min-width: 1025px)');
  var angle = -90;            // degrees; first trainer starts at the top
  var speed = 6;              // degrees per second
  var paused = false, running = false, last = 0;

  function place() {
    if (!desktop.matches) { people.forEach(function (p) { p.style.left = ''; p.style.top = ''; }); return; }
    var w = orbit.clientWidth, h = orbit.clientHeight;
    var r = Math.min(260, w / 2 - 90, h / 2 - 95);
    people.forEach(function (p, i) {
      var a = (angle + i * (360 / people.length)) * Math.PI / 180;
      p.style.left = (w / 2 + r * Math.cos(a)) + 'px';
      p.style.top = (h / 2 + r * Math.sin(a)) + 'px';
    });
  }
  function frame(t) {
    if (!last) last = t;
    var dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (!paused && !reduce) angle = (angle + speed * dt) % 360;
    place();
    requestAnimationFrame(frame);
  }
  function start() {
    orbit.classList.add('is-live');
    if (running) return;
    running = true;
    place();
    requestAnimationFrame(frame);
  }
  people.forEach(function (p) {
    p.addEventListener('mouseenter', function () { paused = true; });
    p.addEventListener('mouseleave', function () { paused = false; });
  });
  orbit.addEventListener('focusin', function () { paused = true; });
  orbit.addEventListener('focusout', function () { paused = false; });
  window.addEventListener('resize', place);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { start(); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(orbit);
  } else { start(); }
})();

/* ==========================================================================
   design-v13: success stories, clicking a story (or auto-rotation every 6s)
   swaps it into the featured card; certificate opens in a lightbox
   ========================================================================== */
(function () {
  var card = document.querySelector('[data-feature]');
  var listBox = document.querySelector('.story-list');
  var list = document.querySelector('[data-story-list]');
  if (!card || !list) return;
  var rows = Array.prototype.slice.call(list.querySelectorAll('.story-row'));
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MS = 6000, i = 0, timer = null, paused = false;
  var $ = function (sel) { return card.querySelector(sel); };
  var dots = $('[data-f-dots]');
  listBox.style.setProperty('--story-ms', MS + 'ms');
  dots.innerHTML = rows.map(function (r, n) { return '<button type="button" aria-label="Show ' + r.dataset.name + '" aria-current="' + (n === 0) + '"></button>'; }).join('');

  function show(n, scrollList) {
    i = (n + rows.length) % rows.length;
    var d = rows[i].dataset;
    card.classList.add('is-switching');
    rows.forEach(function (r, k) { r.classList.toggle('is-active', k === i); });
    Array.prototype.forEach.call(dots.children, function (b, k) { b.setAttribute('aria-current', String(k === i)); });
    if (scrollList) list.scrollTo({ top: rows[i].offsetTop - list.offsetTop - 10, behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(function () {
      $('[data-f-photo]').src = d.photo; $('[data-f-photo]').alt = d.name;
      $('[data-f-name]').textContent = d.name;
      $('[data-f-role]').textContent = d.role;
      $('[data-f-path]').textContent = d.path;
      $('[data-f-cert]').src = d.cert;
      $('[data-f-certrole]').textContent = d.role;
      $('[data-f-text]').textContent = d.name.split(' ')[0] + ' trained with Sherdil IT Academy and earned a globally recognised cloud certification.';
      card.classList.remove('is-switching');
    }, reduce ? 0 : 320);
  }
  function restart() {
    clearInterval(timer);
    if (reduce) return;
    timer = setInterval(function () { if (!paused) show(i + 1, true); }, MS);
  }
  rows.forEach(function (r, n) { r.addEventListener('click', function () { show(n, false); restart(); }); });
  dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; show(Array.prototype.indexOf.call(dots.children, b), true); restart(); });
  [card, listBox].forEach(function (el) {
    el.addEventListener('mouseenter', function () { paused = true; listBox.classList.add('is-paused'); });
    el.addEventListener('mouseleave', function () { paused = false; listBox.classList.remove('is-paused'); });
  });

  // Certificate lightbox
  var lb = document.querySelector('[data-cert-lightbox]');
  function openCert() {
    if (!lb || !lb.showModal) return;
    lb.querySelector('[data-cert-img]').src = rows[i].dataset.cert;
    lb.querySelector('[data-cert-img]').alt = rows[i].dataset.name + ', ' + rows[i].dataset.role + ' certificate';
    lb.querySelector('[data-cert-name]').textContent = rows[i].dataset.name;
    lb.querySelector('[data-cert-role]').textContent = rows[i].dataset.role;
    lb.showModal();
    lb.querySelector('.cert-lightbox__frame').setAttribute('tabindex', '-1');
    lb.querySelector('.cert-lightbox__frame').focus();   // don't land focus (and its ring) on the close button
  }
  $('[data-f-open]').addEventListener('click', openCert);
  $('.feature-story__cert').addEventListener('click', openCert);
  if (lb) {
    lb.querySelector('[data-cert-close]').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }

  // start rotating once the section is on screen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { restart(); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(card);
  } else { restart(); }
})();

/* ==========================================================================
   design-v13: ecosystem, SVG links from the hub to every card + travelling packets
   ========================================================================== */
(function () {
  var eco = document.querySelector('.eco');
  var map = eco && eco.querySelector('.eco__map');
  var hub = map && map.querySelector('.eco__hub');
  if (!map || !hub) return;
  var nodes = Array.prototype.slice.call(map.querySelectorAll('.eco__node'));
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'eco__links');
  svg.setAttribute('aria-hidden', 'true');
  map.insertBefore(svg, map.firstChild);
  var desktop = window.matchMedia('(min-width: 1025px)');

  // layout boxes (offset*), so entrance transforms never skew the link ends
  function centre(el) {
    var x = 0, y = 0, e = el;
    while (e && e !== map) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight };
  }
  function draw() {
    svg.innerHTML = '';
    if (!desktop.matches) return;
    svg.setAttribute('viewBox', '0 0 ' + map.offsetWidth + ' ' + map.offsetHeight);
    var h = centre(hub);
    nodes.forEach(function (n, i) {
      var c = centre(n);
      // end on the card edge that faces the hub
      var ex = c.x, ey = c.y;
      if (Math.abs(c.x - h.x) > Math.abs(c.y - h.y)) ex = c.x + (c.x < h.x ? c.w / 2 : -c.w / 2);
      else ey = c.y + (c.y < h.y ? c.h / 2 : -c.h / 2);
      var sx = h.x, sy = h.y;
      var mx = (sx + ex) / 2, my = (sy + ey) / 2 + (Math.abs(ey - sy) < 40 ? 0 : 0);
      var d = 'M' + sx + ',' + sy + ' Q' + mx + ',' + (sy + (ey - sy) * 0.15) + ' ' + ex + ',' + ey;
      var delay = (0.35 + i * 0.12) + 's';
      var base = document.createElementNS(NS, 'path');
      base.setAttribute('d', d);
      base.setAttribute('class', 'eco__link');
      svg.appendChild(base);
      var len = Math.ceil(base.getTotalLength());
      base.style.setProperty('--len', len);
      base.style.setProperty('--d', delay);
      var flow = document.createElementNS(NS, 'path');
      flow.setAttribute('d', d);
      flow.setAttribute('class', 'eco__flow');
      flow.style.setProperty('--d', delay);
      svg.appendChild(flow);
      var dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('r', '4.5');
      dot.setAttribute('class', 'eco__packet');
      dot.style.setProperty('--d', delay);
      var mo = document.createElementNS(NS, 'animateMotion');
      mo.setAttribute('dur', (2.2 + i * 0.25) + 's');
      mo.setAttribute('repeatCount', 'indefinite');
      mo.setAttribute('path', d);
      dot.appendChild(mo);
      svg.appendChild(dot);
      n.dataset.link = i;
      n.onmouseenter = function () { base.classList.add('is-hot'); flow.classList.add('is-hot'); };
      n.onmouseleave = function () { base.classList.remove('is-hot'); flow.classList.remove('is-hot'); };
    });
    // hub sits under the cards; the svg is behind both
  }
  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(draw, 150); });
  function start() { draw(); eco.classList.add('is-live'); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { start(); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(map);
  } else { start(); }
  // redraw once fonts/images settle so link ends match card edges
  window.addEventListener('load', draw);
})();
