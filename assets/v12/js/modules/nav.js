/* Navigation state: desktop dropdowns, category tabs, mobile drawer, and section awareness. */
import { $, $$, lenis } from '../core.js';

export function init() {
  const nav = $('[data-nav]');
  if (!nav) return;

  const triggers = $$('[data-menu-trigger]', nav);
  const menus = $$('[data-menu]', nav);
  const overlay = $('[data-nav-overlay]', nav);
  const drawer = $('#mobile-nav', nav);
  const toggle = $('.site-nav__toggle', nav);
  const closeButton = $('[data-nav-close]', nav);
  let activeMenu = null;
  let hoverTimer = null;
  let lastFocus = null;
  let lastY = window.scrollY;

  const closeMenus = (restoreFocus = false) => {
    triggers.forEach((trigger) => trigger.setAttribute('aria-expanded', 'false'));
    menus.forEach((menu) => { menu.hidden = true; });
    activeMenu = null;
    if (restoreFocus && lastFocus) lastFocus.focus();
  };

  const showMenu = (name, trigger) => {
    closeMenus();
    const panel = $(`[data-menu="${name}"]`, nav);
    if (!panel) return;
    lastFocus = trigger;
    trigger.setAttribute('aria-expanded', 'true');
    panel.hidden = false;
    activeMenu = name;
  };

  triggers.forEach((trigger) => {
    const name = trigger.dataset.menuTrigger;
    trigger.addEventListener('click', () => {
      if (activeMenu === name) closeMenus();
      else showMenu(name, trigger);
    });
    trigger.addEventListener('pointerenter', () => {
      if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(() => showMenu(name, trigger), 120);
    });
  });

  nav.addEventListener('pointerleave', () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    clearTimeout(hoverTimer);
    hoverTimer = window.setTimeout(() => closeMenus(), 120);
  });
  nav.addEventListener('pointerenter', () => clearTimeout(hoverTimer));
  document.addEventListener('click', (event) => {
    if (!nav.contains(event.target)) closeMenus();
  });

  // Course category rail: hover for mouse users, buttons remain keyboard accessible.
  const selectCategory = (id) => {
    $$('[data-course-tab]', nav).forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.courseTab === id)));
    $$('[data-course-panel]', nav).forEach((panel) => { panel.hidden = panel.dataset.coursePanel !== id; });
  };
  $$('[data-course-tab]', nav).forEach((tab) => {
    tab.addEventListener('click', () => selectCategory(tab.dataset.courseTab));
    tab.addEventListener('pointerenter', () => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) selectCategory(tab.dataset.courseTab);
    });
    tab.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
      event.preventDefault();
      const tabs = $$('[data-course-tab]', nav);
      const current = tabs.indexOf(tab);
      const next = tabs[(current + (event.key === 'ArrowDown' ? 1 : -1) + tabs.length) % tabs.length];
      next.focus();
      selectCategory(next.dataset.courseTab);
    });
  });

  const openDrawer = () => {
    closeMenus();
    lastFocus = toggle;
    drawer.hidden = false;
    overlay.hidden = false;
    drawer.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('nav-open');
    lenis?.stop();
    $('[data-nav-close]', drawer)?.focus();
  };
  const closeDrawer = (restoreFocus = true) => {
    if (drawer.hidden) return;
    drawer.hidden = true;
    overlay.hidden = true;
    drawer.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('nav-open');
    lenis?.start();
    if (restoreFocus) toggle.focus();
  };
  toggle?.addEventListener('click', () => (drawer.hidden ? openDrawer() : closeDrawer()));
  closeButton?.addEventListener('click', () => closeDrawer());
  overlay?.addEventListener('click', () => closeDrawer());
  $$('a', drawer).forEach((link) => link.addEventListener('click', () => closeDrawer(false)));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { closeMenus(true); closeDrawer(); }
    if (event.key !== 'Tab' || drawer.hidden) return;
    const focusable = $$('a[href], button:not([disabled]), summary', drawer);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  // Condensed chrome on scroll and hide only after the introductory content has passed.
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 10);
    nav.classList.toggle('is-hidden', y > 600 && y > lastY + 4 && drawer.hidden);
    if (y < lastY - 4) nav.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });

  // Keep the primary anchor matching the section nearest the viewport top.
  const links = $$('[data-nav-link]', nav);
  const sections = links.map((link) => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!current) return;
      links.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === `#${current.target.id}`));
    }, { rootMargin: '-25% 0px -65% 0px', threshold: [0, .1, .4] });
    sections.forEach((section) => observer.observe(section));
  }
}
