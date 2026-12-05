/** Dispatch course filters from the solution tiles without coupling to courses.js. */
export function init() {
  document.querySelectorAll('[data-course-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      window.dispatchEvent(new CustomEvent('sherdil:filter', {
        detail: button.dataset.courseFilter,
      }));
    });
  });
}
