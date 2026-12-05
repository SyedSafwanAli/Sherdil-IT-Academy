import { $ } from '../core.js';

const FAQS = [
  ["I'm new to IT. Can I join?", 'Yes, you can. There is no eligibility requirement — basic computer and networking understanding is enough. If you are completely new, we recommend first covering Network & IT fundamentals, CCNA (training only) and server administration.'],
  ["What's the difference between an individual cloud course and a Multi-Cloud course?", 'Individual cloud training prepares you to work on one cloud vendor of your choice. Multi-Cloud training builds skills across Microsoft Azure, AWS, Google Cloud and Alibaba Cloud.'],
  ['Which course is the best fit for me: AWS, Google Cloud, Azure or Alibaba Cloud?', "AWS holds most of the public cloud market, while Microsoft and Google offer strong enterprise solutions and Alibaba Cloud is popular with start-ups. Since you can't be sure which cloud a company or client uses, we suggest becoming a market-ready Multi-Cloud professional."],
  ['How are online lectures delivered?', 'We provide live online training via Google Meet.'],
  ['Do you provide hands-on labs and cloud accounts?', 'Yes. Each student gets a cloud account user for hands-on practice, available throughout the class and for two additional days afterwards — at no extra charge.'],
  ['What course material will I receive?', 'Topic-related slides, videos, audios, practice questions, deployment scenarios and more.'],
  ['What are the payment terms?', 'You can pay lump sum or in multiple instalments — for example, AWS 3-in-1 is 3 × PKR 30,000.'],
  ['What if I need to pause the course?', 'We can hold your course and you can join again in our next batch (online only).'],
];

export function init() {
  const root = $('[data-faq]');
  if (!root) return;
  root.innerHTML = FAQS.map(([question, answer], index) => `<article class="faq__item"><button class="faq__button" type="button" aria-expanded="false" aria-controls="faq-answer-${index}" id="faq-question-${index}"><span>${question}</span><svg class="icon"><use href="#i-plus"/></svg></button><div class="faq__answer" id="faq-answer-${index}" role="region" aria-labelledby="faq-question-${index}"><div><p>${answer}</p></div></div></article>`).join('');
  root.addEventListener('click', (event) => { const button = event.target.closest('.faq__button'); if (!button) return; const open = button.getAttribute('aria-expanded') === 'true'; root.querySelectorAll('.faq__button').forEach((item) => item.setAttribute('aria-expanded', 'false')); button.setAttribute('aria-expanded', String(!open)); });
}
