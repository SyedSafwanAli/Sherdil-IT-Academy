/* Sherdil IT Academy, inner-page interactions (loaded after v13.js, deferred).
   Counters, list filters, gallery viewer, certificate viewer. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Count-up numbers ([data-count]) when they scroll into view */
  var nums = $$('[data-count]');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', t0 = null;
        if (!end) return;
        function frame(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1400), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
          el.textContent = v.toLocaleString('en-US') + suf;
          if (p < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* Filters for non-course lists (.fitem) + "nothing here" message for course grids */
  $$('.filters').forEach(function (bar) {
    var scope = bar.parentElement;
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]');
      if (!b) return;
      var f = b.getAttribute('data-filter');
      $$('button', bar).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); });
      $$('.fitem', scope).forEach(function (it) {
        var cats = (it.getAttribute('data-cat') || '').split(' ');
        it.classList.toggle('is-hidden', f !== 'all' && cats.indexOf(f) === -1);
      });
      var empty = scope.querySelector('.grid-empty');
      if (empty) setTimeout(function () { empty.hidden = !!scope.querySelector('.course:not(.is-hidden), .fitem:not(.is-hidden)'); }, 0);
    });
  });

  /* Gallery viewer */
  var glb = document.querySelector('[data-glb]');
  if (glb && glb.showModal) {
    var shots = $$('.album__ph'), cur = 0, img = glb.querySelector('[data-glb-img]'), cap = glb.querySelector('[data-glb-cap]');
    var visible = function () { return shots.filter(function (s) { return !s.closest('.is-hidden'); }); };
    var show = function (i) {
      var list = visible(); if (!list.length) return;
      cur = (i + list.length) % list.length;
      var s = list[cur];
      img.src = s.getAttribute('data-full');
      img.alt = s.querySelector('img').alt;
      cap.textContent = s.getAttribute('data-caption') + '  ·  ' + (cur + 1) + ' / ' + list.length;
    };
    shots.forEach(function (s) { s.addEventListener('click', function () { show(visible().indexOf(s)); glb.showModal(); }); });
    glb.querySelector('[data-glb-prev]').addEventListener('click', function () { show(cur - 1); });
    glb.querySelector('[data-glb-next]').addEventListener('click', function () { show(cur + 1); });
    glb.querySelector('[data-glb-close]').addEventListener('click', function () { glb.close(); });
    glb.addEventListener('click', function (e) { if (e.target === glb) glb.close(); });
    glb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  }

  /* Certificate viewer (success stories page; the homepage has its own) */
  var lb = document.querySelector('[data-cert-lightbox]');
  if (lb && lb.showModal && !document.querySelector('[data-feature]')) {
    $$('.cert-card[data-cert], .ss-card[data-cert], .cert-open[data-cert]').forEach(function (c) {
      c.addEventListener('click', function () {
        lb.querySelector('[data-cert-img]').src = c.getAttribute('data-cert');
        lb.querySelector('[data-cert-img]').alt = c.getAttribute('data-name') + ', ' + c.getAttribute('data-role') + ' certificate';
        lb.querySelector('[data-cert-name]').textContent = c.getAttribute('data-name');
        lb.querySelector('[data-cert-role]').textContent = c.getAttribute('data-role');
        lb.showModal();
        var fr = lb.querySelector('.cert-lightbox__frame'); fr.setAttribute('tabindex', '-1'); fr.focus();
      });
    });
    lb.querySelector('[data-cert-close]').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  }
})();

/* Course detail: section tabs (scroll-spy), expand-all, YouTube preview */
(function () {
  'use strict';
  var bar = document.querySelector('.ch-tabs');
  if (bar) {
    var links = Array.prototype.slice.call(bar.querySelectorAll('a[href^="#"]'));
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    var spy = function () {
      var y = window.scrollY + 170, cur = secs[0];
      secs.forEach(function (s) { if (s.offsetTop <= y) cur = s; });
      links.forEach(function (a) { a.classList.toggle('is-on', cur && a.getAttribute('href') === '#' + cur.id); });
      bar.classList.toggle('is-stuck', bar.getBoundingClientRect().top <= 80 && window.scrollY > 300);
    };
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }
  var ex = document.querySelector('[data-expand]');
  if (ex) ex.addEventListener('click', function () {
    var all = Array.prototype.slice.call(document.querySelectorAll('.modules--v2 details'));
    var open = all.some(function (d) { return !d.open; });
    all.forEach(function (d) { d.open = open; });
    ex.querySelector('span').textContent = open ? 'Collapse all' : 'Expand all';
  });
  var box = document.querySelector('[data-ytbox]');
  if (box && box.showModal) {
    var frame = box.querySelector('[data-ytbox-frame]');
    Array.prototype.forEach.call(document.querySelectorAll('[data-yt]'), function (b) {
      b.addEventListener('click', function () {
        frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.getAttribute('data-yt') + '?autoplay=1&rel=0" title="Course preview video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
        box.showModal();
      });
    });
    var close = function () { box.close(); };
    box.querySelector('[data-ytbox-close]').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.addEventListener('close', function () { frame.innerHTML = ''; });
  }
})();

/* Our Clients: one section. Pins, counters and the map filter the logo grid below it */
(function () {
  'use strict';
  var map = document.querySelector('.cmap');
  if (!map) return;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var pins = $$('.cmap__pin', map), counts = $$('.cmap__counts button', map), routes = $$('[data-route]', map);
  var tiles = $$('.cmap__grid .ctile', map), status = map.querySelector('[data-cmap-status]');
  var names = {}; counts.forEach(function (b) { names[b.dataset.region] = b.querySelector('small').textContent; });
  var current = 'all';
  function show(key) {
    if (key === current) key = 'all';            // tapping the active region again shows everyone
    current = key;
    pins.forEach(function (p) { var on = p.dataset.region === key; p.classList.toggle('is-on', on); p.setAttribute('aria-pressed', String(on)); });
    counts.forEach(function (b) { b.classList.toggle('is-on', b.dataset.region === key); });
    routes.forEach(function (r) { r.classList.toggle('is-on', r.dataset.route === key); });
    map.classList.toggle('is-filtered', key !== 'all');
    var n = 0;
    tiles.forEach(function (t) {
      var on = key === 'all' || t.dataset.cat === key;
      t.hidden = !on;
      if (on) { t.classList.toggle('is-new', false); t.style.animationDelay = Math.min(n, 24) * 22 + 'ms'; void t.offsetWidth; t.classList.add('is-new'); n++; }
    });
    if (status) status.textContent = key === 'all' ? 'Showing all ' + n + ' companies' : 'Showing ' + n + ' companies in ' + names[key];
  }
  pins.concat(counts).forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.region); }); });
})();

/* Course syllabus: "Show all modules" + expand-all also reveals hidden modules */
(function () {
  var wrap = document.querySelector('[data-accwrap]');
  if (!wrap) return;
  var b = wrap.querySelector('[data-showall]');
  if (b) b.addEventListener('click', function () { wrap.classList.add('is-all'); });
  var ex = document.querySelector('[data-expand]');
  if (ex) ex.addEventListener('click', function () { wrap.classList.add('is-all'); });
})();

/* Course requirements: read more / less */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-reqmore]'), function (b) {
    b.addEventListener('click', function () {
      var li = b.closest('li'); var open = li.classList.toggle('is-open');
      b.textContent = open ? 'Show less' : 'Read more';
    });
  });
})();

/* Sliders (course pages: learner stories + related courses). Native scroll-snap, arrows, dots, optional autoplay */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Array.prototype.forEach.call(document.querySelectorAll('[data-slider]'), function (sl) {
    var track = sl.querySelector('[data-track]');
    var head = sl.previousElementSibling;
    var prev = head && head.querySelector('[data-prev]'), next = head && head.querySelector('[data-next]');
    var dotsBox = sl.querySelector('[data-dots]');
    var slides = Array.prototype.slice.call(track.children);
    if (!slides.length) return;
    function step() { return slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0); }
    function perView() { return Math.max(1, Math.round(track.clientWidth / step())); }
    function pages() { return Math.max(1, Math.ceil((slides.length - perView()) / perView()) + 1); }
    function page() { return Math.round(track.scrollLeft / (step() * perView())); }
    function go(i) {
      var n = pages(); i = (i + n) % n;
      track.scrollTo({ left: Math.min(i * step() * perView(), track.scrollWidth - track.clientWidth), behavior: reduce ? 'auto' : 'smooth' });
    }
    function drawDots() {
      if (!dotsBox) return;
      dotsBox.innerHTML = '';
      for (var i = 0; i < pages(); i++) {
        var d = document.createElement('button');
        d.type = 'button'; d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        (function (k) { d.addEventListener('click', function () { go(k); }); })(i);
        dotsBox.appendChild(d);
      }
      sync();
    }
    function sync() {
      var p = page(), atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      if (atEnd) p = pages() - 1;
      Array.prototype.forEach.call(dotsBox ? dotsBox.children : [], function (d, i) { d.classList.toggle('is-on', i === p); });
      var single = pages() < 2;
      if (prev) prev.disabled = single; if (next) next.disabled = single;
    }
    if (prev) prev.addEventListener('click', function () { go(page() - 1); });
    if (next) next.addEventListener('click', function () {
      var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      go(atEnd ? 0 : page() + 1);
    });
    var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sync, 80); }, { passive: true });
    window.addEventListener('resize', drawDots);
    drawDots();
    var ms = +sl.getAttribute('data-autoplay');
    if (ms && !reduce) {
      var timer = null, paused = false;
      var start = function () { stop(); timer = setInterval(function () { if (!paused && !document.hidden) next ? next.click() : go(page() + 1); }, ms); };
      var stop = function () { if (timer) clearInterval(timer); };
      sl.addEventListener('mouseenter', function () { paused = true; });
      sl.addEventListener('mouseleave', function () { paused = false; });
      sl.addEventListener('focusin', function () { paused = true; });
      sl.addEventListener('focusout', function () { paused = false; });
      start();
    }
  });
})();

/* Students Feedback: topic filter, show-all, read more */
(function () {
  'use strict';
  var wall = document.querySelector('[data-fbwall]');
  if (!wall) return;
  var cards = Array.prototype.slice.call(wall.querySelectorAll('.fb-card'));
  var tabs = Array.prototype.slice.call(wall.querySelectorAll('[data-fb]'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var k = t.getAttribute('data-fb');
      tabs.forEach(function (x) { var on = x === t; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); });
      wall.classList.toggle('is-filtered', k !== 'all');
      cards.forEach(function (c) { c.hidden = k !== 'all' && c.getAttribute('data-cat') !== k; });
    });
  });
  var load = wall.querySelector('[data-fbload]');
  if (load) load.addEventListener('click', function () { wall.classList.add('is-all'); });
  Array.prototype.forEach.call(wall.querySelectorAll('[data-fbmore]'), function (b) {
    b.addEventListener('click', function () {
      var c = b.closest('.fb-card'); var open = c.classList.toggle('is-open');
      b.textContent = open ? 'Show less' : 'Read more';
    });
  });
})();

/* Custom dropdown for form selects: grouped, searchable, keyboard friendly.
   The native <select> stays in the form (hidden) so validation and submit keep working. */
(function () {
  'use strict';
  var uid = 0;
  function build(sel) {
    if (sel.dataset.cs) return;
    sel.dataset.cs = '1';
    var id = 'cs' + (++uid);
    var opts = Array.prototype.slice.call(sel.options);
    var wrap = document.createElement('div');
    wrap.className = 'cs';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'cs__btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
    var panel = document.createElement('div');
    panel.className = 'cs__panel'; panel.hidden = true;
    var search = null;
    if (opts.length > 8) {
      search = document.createElement('input');
      search.type = 'search'; search.className = 'cs__search'; search.placeholder = 'Search courses...'; search.setAttribute('aria-label', 'Search options');
      panel.appendChild(search);
    }
    var list = document.createElement('ul');
    list.className = 'cs__list'; list.id = id; list.setAttribute('role', 'listbox');
    panel.appendChild(list);
    var items = [];
    Array.prototype.forEach.call(sel.children, function (node) {
      var group = node.tagName === 'OPTGROUP' ? node : null;
      if (group) { var h = document.createElement('li'); h.className = 'cs__group'; h.setAttribute('role', 'presentation'); h.textContent = group.label; list.appendChild(h); }
      Array.prototype.forEach.call(group ? group.children : [node], function (o) {
        if (!o.value && !o.textContent.trim()) return;
        if (!o.value) return; // placeholder
        var li = document.createElement('li');
        li.className = 'cs__opt'; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false'); li.tabIndex = -1;
        li.dataset.value = o.value;
        li.innerHTML = '<span class="cs__t"></span>' + (o.dataset.sub ? '<span class="cs__s"></span>' : '') + '<i class="cs__tick" aria-hidden="true"></i>';
        li.querySelector('.cs__t').textContent = o.textContent;
        if (o.dataset.sub) li.querySelector('.cs__s').textContent = o.dataset.sub;
        li._group = h || null;
        list.appendChild(li); items.push(li);
      });
    });
    var empty = document.createElement('li'); empty.className = 'cs__empty'; empty.textContent = 'No match. Choose "Not sure yet".'; empty.hidden = true; list.appendChild(empty);
    var placeholder = (sel.options[0] && !sel.options[0].value) ? sel.options[0].textContent : 'Choose';
    function label() {
      var o = sel.options[sel.selectedIndex];
      var has = o && o.value;
      btn.innerHTML = '<span class="cs__val' + (has ? '' : ' is-ph') + '"></span><span class="cs__chev" aria-hidden="true"></span>';
      btn.querySelector('.cs__val').textContent = has ? o.textContent : placeholder;
      items.forEach(function (li) { var on = has && li.dataset.value === o.value; li.classList.toggle('is-sel', on); li.setAttribute('aria-selected', String(on)); });
    }
    var active = -1;
    function visible() { return items.filter(function (li) { return !li.hidden; }); }
    function setActive(i) {
      var v = visible(); if (!v.length) return;
      active = (i + v.length) % v.length;
      items.forEach(function (li) { li.classList.remove('is-act'); });
      v[active].classList.add('is-act'); v[active].scrollIntoView({ block: 'nearest' });
    }
    function open() {
      document.querySelectorAll('.cs.is-open').forEach(function (o) { if (o !== wrap) o.closeMe(); });
      wrap.classList.add('is-open'); panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
      document.body.appendChild(panel); place();
      window.addEventListener('scroll', place, true); window.addEventListener('resize', place);
      var cur = items.findIndex(function (li) { return li.classList.contains('is-sel'); });
      setActive(cur < 0 ? 0 : cur);
      if (search) { search.value = ''; filter(''); search.focus(); }
    }
    function close(focusBtn) {
      if (!wrap.classList.contains('is-open')) return;
      wrap.classList.remove('is-open'); panel.hidden = true; btn.setAttribute('aria-expanded', 'false');
      window.removeEventListener('scroll', place, true); window.removeEventListener('resize', place);
      wrap.appendChild(panel);
      if (focusBtn) btn.focus();
    }
    /* the panel floats on <body> (position: fixed) so no section can clip it; opens upward when there is no room below */
    function place() {
      var box = (sel.closest('.field') || wrap).getBoundingClientRect();
      var vh = window.innerHeight, gap = 8, want = Math.min(panel.scrollHeight || 380, 380);
      var below = vh - box.bottom - gap - 12, above = box.top - gap - 12;
      var up = below < Math.min(want, 280) && above > below;
      panel.style.left = Math.max(8, box.left) + 'px';
      panel.style.width = Math.min(box.width, window.innerWidth - 16) + 'px';
      panel.style.maxHeight = Math.max(180, up ? above : below) + 'px';
      if (up) { panel.style.top = 'auto'; panel.style.bottom = (vh - box.top + gap) + 'px'; }
      else { panel.style.bottom = 'auto'; panel.style.top = (box.bottom + gap) + 'px'; }
      panel.classList.toggle('is-up', up);
      if (box.bottom < 0 || box.top > vh) close(false);
    }
    wrap.closeMe = function () { close(false); };
    function pick(li) {
      sel.value = li.dataset.value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      var f = sel.closest('.field'); if (f) f.classList.remove('is-invalid');
      label(); close(true);
    }
    function filter(q) {
      q = q.toLowerCase().trim();
      var groupsSeen = {};
      items.forEach(function (li) { var on = !q || li.textContent.toLowerCase().indexOf(q) > -1; li.hidden = !on; if (on && li._group) groupsSeen[li._group.textContent] = 1; });
      Array.prototype.forEach.call(list.querySelectorAll('.cs__group'), function (g) { g.hidden = !groupsSeen[g.textContent] && !!q; });
      empty.hidden = visible().length > 0;
      setActive(0);
    }
    btn.addEventListener('click', function (e) { e.preventDefault(); wrap.classList.contains('is-open') ? close(true) : open(); });
    list.addEventListener('click', function (e) { var li = e.target.closest('.cs__opt'); if (li) pick(li); });
    list.addEventListener('mousemove', function (e) { var li = e.target.closest('.cs__opt'); if (li) { var v = visible(); setActive(v.indexOf(li)); } });
    if (search) search.addEventListener('input', function () { filter(search.value); });
    function keys(e) {
      if (!wrap.classList.contains('is-open')) { if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') { e.preventDefault(); var v = visible(); if (v[active]) pick(v[active]); }
      else if (e.key === 'Escape' || e.key === 'Tab') { close(e.key === 'Escape'); }
    }
    btn.addEventListener('keydown', keys);
    if (search) search.addEventListener('keydown', keys);
    document.addEventListener('click', function (e) { if (!wrap.contains(e.target) && !panel.contains(e.target)) close(false); });
    sel.addEventListener('change', label);
    sel.classList.add('cs-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    wrap.appendChild(btn); wrap.appendChild(panel);
    sel.parentNode.insertBefore(wrap, sel.nextSibling);
    var fld = sel.closest('.field'); if (fld) fld.classList.add('field--cs');
    label();
  }
  Array.prototype.forEach.call(document.querySelectorAll('form.lead select, .lead select'), build);
})();

/* Success stories: certificate wall filter (tabs + track cards) */
(function () {
  var wall = document.querySelector('.ss-wall');
  if (!wall) return;
  var cards = Array.prototype.slice.call(wall.querySelectorAll('.ss-card'));
  var ctrls = Array.prototype.slice.call(wall.querySelectorAll('[data-ss]'));
  function show(k) {
    ctrls.forEach(function (b) { var on = b.getAttribute('data-ss') === k; b.classList.toggle('is-on', on); if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', String(on)); });
    var n = 0;
    cards.forEach(function (c) { var on = k === 'all' || c.getAttribute('data-cat') === k; c.hidden = !on; if (on) { c.style.animationDelay = Math.min(n++, 20) * 25 + 'ms'; c.classList.remove('is-new'); void c.offsetWidth; c.classList.add('is-new'); } });
  }
  ctrls.forEach(function (b) { b.addEventListener('click', function () { var k = b.getAttribute('data-ss'); show(b.classList.contains('is-on') && k !== 'all' ? 'all' : k); }); });
})();

/* Blog: copy link, table-of-contents highlight, "show all articles" */
(function () {
  'use strict';
  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (b) {
    b.addEventListener('click', function () {
      var url = b.getAttribute('data-copy');
      var ok = function () { b.classList.add('is-done'); b.setAttribute('aria-label', 'Link copied'); setTimeout(function () { b.classList.remove('is-done'); b.setAttribute('aria-label', 'Copy link'); }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function () {}); else ok();
    });
  });
  var toc = document.querySelector('.post-toc');
  if (toc && 'IntersectionObserver' in window) {
    var links = {};
    Array.prototype.forEach.call(toc.querySelectorAll('a'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-on', k === en.target.id); });
      });
    }, { rootMargin: '-15% 0px -70% 0px' });
    Object.keys(links).forEach(function (id) { var h = document.getElementById(id); if (h) io.observe(h); });
  }
  var wall = document.querySelector('[data-blogwall]');
  var more = wall && wall.querySelector('[data-blogmore]');
  if (more) more.addEventListener('click', function () { wall.classList.add('is-all'); });
})();

/* Case studies: pointer tilt + illustration parallax (own code, no third-party library) */
(function () {
  var cards = document.querySelectorAll('[data-tilt]');
  if (!cards.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover)').matches) return;
  cards.forEach(function (card) {
    var img = card.querySelector('.case__art img'), raf = 0;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        card.classList.add('is-tilting');
        card.style.transform = 'rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) translateY(-6px)';
        if (img) { img.style.setProperty('--px', (x * 14).toFixed(1) + 'px'); img.style.setProperty('--py', (y * 10).toFixed(1) + 'px'); }
      });
    });
    card.addEventListener('pointerleave', function () {
      cancelAnimationFrame(raf);
      card.classList.remove('is-tilting');
      card.style.transform = '';
      if (img) { img.style.removeProperty('--px'); img.style.removeProperty('--py'); }
    });
  });
})();

/* Animated 3D icons: staggered idle float, pop-in on scroll, bounce when their card is hovered */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var icons = Array.prototype.slice.call(document.querySelectorAll('img.ico3d'));
  if (!icons.length) return;
  icons.forEach(function (img, i) { img.style.setProperty('--i3d', (-(i * 0.7) % 5).toFixed(2) + 's'); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var img = en.target;
        img.style.setProperty('--i3e', (n++ * 0.08).toFixed(2) + 's');
        img.classList.remove('i3-wait'); img.classList.add('i3-in');
        img.addEventListener('animationend', function done() { img.classList.remove('i3-in'); img.removeEventListener('animationend', done); });
        io.unobserve(img);
      });
    }, { threshold: 0.2 });
    icons.forEach(function (img) {
      var r = img.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) return; // already on screen: no entrance
      img.classList.add('i3-wait'); io.observe(img);
    });
  }

})();

/* Blender-animated 3D icons: swap each static icon for its looping animated WebP once it is on screen.
   Static icon stays as the fallback (no JS, reduced motion, data saver). Path: icons3d/anim<set>/web/<name>.webp */
(function () {
  var NAMES = 'building calendar cap chat check clock cloud globe layers mail medal monitor phone pin play rocket shield trophy users'.split(' ');
  var SETS = { duo: true, blue: false };          // which colour sets have animated renders
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var root = document.documentElement;
  function set() { return root.dataset.theme === 'dark' ? 'blue' : 'duo'; }
  function live(img) {
    var s = set();
    if (!SETS[s] || NAMES.indexOf(img.dataset.icon) < 0) return;
    var src = img.getAttribute('src');
    var next = src.replace(/icons3d\/[a-z]+\/web\/([a-z0-9-]+)\.webp$/, 'icons3d/anim' + s + '/web/$1.webp');
    if (next === src) return;
    var pre = new Image();
    pre.onload = function () { img.setAttribute('src', next); img.classList.add('i3-live'); };
    pre.src = next;
  }
  var icons = Array.prototype.slice.call(document.querySelectorAll('img.ico3d[data-icon]'));
  if (!icons.length || !('IntersectionObserver' in window)) return;
  var seen = [];
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { seen.push(en.target); live(en.target); io.unobserve(en.target); } });
  }, { rootMargin: '120px 0px' });
  icons.forEach(function (img) { io.observe(img); });
  // the theme toggle resets icons to the static set of the new theme; re-apply the animated set afterwards
  var btn = document.querySelector('[data-theme-toggle]');
  if (btn) btn.addEventListener('click', function () {
    setTimeout(function () { seen.forEach(function (img) { img.classList.remove('i3-live'); live(img); }); }, 0);
  });
})();
