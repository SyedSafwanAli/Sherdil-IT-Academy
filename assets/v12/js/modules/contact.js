import { $, waLink } from '../core.js';

export function init() {
  const form = $('[data-contact-form]');
  if (!form) return;
  const fields = ['name', 'phone', 'interest', 'experience'];
  const validate = (field) => {
    const input = form.elements[field]; const error = $(`#contact-${field}-error`);
    let message = input.value.trim() ? '' : 'This field is required.';
    if (field === 'phone' && input.value.trim() && !/^\+?[0-9\s-]{10,15}$/.test(input.value.trim())) message = 'Enter a valid WhatsApp number.';
    input.setAttribute('aria-invalid', String(Boolean(message))); error.textContent = message; return !message;
  };
  fields.forEach((field) => form.elements[field].addEventListener('blur', () => validate(field)));
  form.addEventListener('submit', (event) => { event.preventDefault(); const valid = fields.map(validate); if (valid.includes(false)) { form.elements[fields[valid.indexOf(false)]].focus(); return; } const data = Object.fromEntries(new FormData(form)); const message = `Hello Sherdil IT Academy, I am ${data.name}. I would like a course recommendation.\nInterested in: ${data.interest}\nExperience: ${data.experience}\nWhatsApp: ${data.phone}`; window.open(waLink(message), '_blank', 'noopener'); form.innerHTML = `<div class="contact__success"><svg class="icon icon--lg" aria-hidden="true"><use href="#i-check"/></svg><h3 class="h3">Your recommendation request is ready.</h3><p>We have opened WhatsApp with your details.</p><button class="btn btn--primary" type="button" data-contact-again>Send again</button></div>`; $('[data-contact-again]', form).addEventListener('click', () => window.location.reload()); });
}
