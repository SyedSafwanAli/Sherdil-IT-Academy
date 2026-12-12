/*
 * SEO copy for the Our Clients page (white intro section, process, FAQs).
 * Facts only: services from the official case studies, client names + regions from the official client list.
 */
import { esc, ico, ico3d, btn, checklist, faqBlock } from './lib.mjs';
import { CLIENT_LIST, REGIONS } from './clients.mjs';

const has = (n) => CLIENT_LIST.some((c) => c.name === n);
/* well-known clients grouped by sector (only companies on the official list) */
export const SECTORS = [
  ['Energy & utilities', 'cloud', ['KE']],
  ['Healthcare & pharma', 'shield', ['King Saud Medical City', 'Hilton Pharma', 'Sanofi']],
  ['Payments & fintech', 'layers', ['Safepay', 'Qi Card', 'Money Flex', 'epay']],
  ['Aviation & travel', 'globe', ['Bahrain Airport Service', 'Sasta Ticket']],
  ['Education & non-profit', 'cap', ['The Citizens Foundation', 'Garranto Academy', 'Zadel Property Education']],
  ['Software & cloud', 'monitor', ['Codup', 'Astera', 'Vapor VM', 'Emplifi', 'Code Creators']],
].map(([t, i, names]) => [t, i, names.filter(has)]);

export const CLIENT_FAQS = [
  ['', 'Which companies has Sherdil IT Academy trained?', `Sherdil has delivered training for ${CLIENT_LIST.length} companies, including KE, Safepay, King Saud Medical City, Bahrain Airport Service, Sanofi, The Citizens Foundation and Sasta Ticket. The full client list is shown on this page.`],
  ['', 'Do you offer corporate training outside Pakistan?', `Yes. Our clients are in South Asia (${REGIONS[0].clients.length}), the Middle East & North Africa (${REGIONS[1].clients.length}), Europe (${REGIONS[2].clients.length}) and North America (${REGIONS[3].clients.length}). Training runs live online, and onsite where possible.`],
  ['', 'Can the training be delivered at our office?', 'Yes. Corporate training can be delivered onsite at your office or live online for distributed teams.'],
  ['', 'What topics can we train our team on?', 'Cloud security, DevOps and automation, Multi-Cloud certification training on AWS, Microsoft Azure and Google Cloud, and big data and analytics. Alibaba Cloud and Kubernetes training are also available.'],
  ['', 'Do employees get hands-on labs?', 'Yes. Training uses hands-on labs on real cloud accounts, so your team practises on the same services they use at work.'],
  ['', 'How quickly will you respond to a training request?', 'Share your team size and the skills you need, and the Sherdil team will contact you within one working day with a plan and a quote.'],
];

export function clientIntro(L) {
  return `
  <section class="section cintro" aria-labelledby="cintro-title">
    <div class="shell">
      <div class="cintro__grid">
        <div class="cintro__copy reveal">
          <span class="eyebrow">${ico('i-brief')}Corporate cloud & DevOps training</span>
          <h2 id="cintro-title">Corporate Training Trusted by <span class="hl">${CLIENT_LIST.length} Companies</span> in Pakistan and Worldwide</h2>
          <p>Since 2017, Sherdil IT Academy has trained engineering, IT and operations teams on <b>AWS</b>, <b>Microsoft Azure</b>, <b>Google Cloud</b>, <b>Alibaba Cloud</b> and <b>DevOps</b>. Our clients range from national utilities and hospitals to fintech start-ups and software houses, across South Asia, the Middle East, Europe and North America.</p>
          <p>Every programme is tailored to your team: we look at the skills you need, then deliver live, instructor-led sessions with hands-on labs, onsite at your office or online. Many teams use it to prepare for official cloud certifications.</p>
          ${checklist(['Cloud security, DevOps & automation', 'Multi-Cloud certification training: AWS, Azure, Google Cloud', 'Big data & analytics', 'Onsite at your office or live online', 'Hands-on labs on real cloud accounts', 'Reply within one working day'], 'checks--grid')}
          <div class="cintro__links">${btn('#team-training', 'Plan team training', { icon: 'i-users' })}${btn(L.u('case-studies/'), 'Read case studies', { kind: 'soft', icon: 'i-file' })}</div>
        </div>
        <div class="cintro__side reveal">
          <h3>${ico('i-building')}Industries we train</h3>
          <ul class="sectors">${SECTORS.map(([t, i, names]) => `<li class="sector mirror"><span class="icon-box has-3d">${ico3d(L.u, i)}</span><div><b>${esc(t)}</b><small>${names.map(esc).join(', ')}</small></div></li>`).join('')}</ul>
        </div>
      </div>
      <ul class="cintro__stats reveal">
        <li><b data-count="${CLIENT_LIST.length}">${CLIENT_LIST.length}</b><small>Corporate clients</small></li>
        <li><b>4</b><small>Regions served</small></li>
        <li><b data-count="10000" data-suffix="+">10,000+</b><small>Professionals trained</small></li>
        <li><b data-count="9" data-suffix="+">9+</b><small>Years of training</small></li>
      </ul>
    </div>
  </section>`;
}

export function clientProcess() {
  const steps = [
    ['Share your needs', 'Tell us your team size, current skills and the cloud or DevOps topics you want to cover.'],
    ['Get a tailored plan', 'Within one working day we reply with a training plan, schedule and quote for your team.'],
    ['Train with real labs', 'Live, instructor-led sessions onsite or online, with hands-on labs on real cloud accounts.'],
    ['Certify & grow', 'Optional preparation for official AWS, Azure and Google Cloud certifications.'],
  ];
  return `
      <div class="head head--center reveal"><span class="eyebrow">${ico('i-rocket')}How it works</span><h2>Corporate Training in <span class="hl">4 Simple Steps</span></h2></div>
      <ol class="steps">${steps.map(([t, p], i) => `<li class="step mirror reveal"><span class="step__n">${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`).join('')}</ol>`;
}

export const clientFaq = () => faqBlock(CLIENT_FAQS, { title: 'Corporate Training <span class="hl">FAQs</span>', lead: 'What companies usually ask before training their teams with Sherdil.' });
