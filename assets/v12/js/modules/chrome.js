/* Global floating controls and the reusable photo lightbox. */
import { $, scrollToTarget } from '../core.js';

export function init() {
  const whatsapp = $('.fab-wa');
  const toTop = $('.to-top');
  const hero = $('#top');
  const dialog = $('#lightbox');
  if (!whatsapp || !toTop || !dialog) return;

  const close = $('.lightbox__close', dialog);
  const image = $('img', dialog);
  let opener = null;

  const updateFloating = () => {
    const y = window.scrollY;
    whatsapp.hidden = y < Math.max(180, hero?.offsetHeight || 0);
    toTop.hidden = y < 1200;
  };
  updateFloating();
  window.addEventListener('scroll', updateFloating, { passive: true });
  toTop.addEventListener('click', () => scrollToTarget('#top', 0));

  const closeLightbox = () => {
    if (dialog.open) dialog.close();
    image.src = '';
    image.alt = '';
    opener?.focus();
  };
  close.addEventListener('click', closeLightbox);
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeLightbox();
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeLightbox();
  });
  window.addEventListener('sherdil:lightbox', (event) => {
    const { src, alt = 'Enlarged photograph' } = event.detail || {};
    if (!src) return;
    opener = document.activeElement;
    image.src = src;
    image.alt = alt;
    dialog.showModal();
    close.focus();
  });
}
