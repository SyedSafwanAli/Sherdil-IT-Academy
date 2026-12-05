/* =========================================================================
   v12 content — VERIFIED from academy.sherdil.org (fetched 2026-12-05).
   Never add numbers, dates, prices or people that are not on the official site.
   Used by: modules/courses.js, modules/batches.js, modules/stories.js and tools/v12/build.mjs
   ========================================================================= */

export const SITE = 'https://academy.sherdil.org';
export const WHATSAPP = '923318367709';

export const PROVIDERS = {
  aws:     { label: 'AWS',            short: 'AWS',  color: 'var(--p-aws)' },
  azure:   { label: 'Microsoft Azure', short: 'AZ',  color: 'var(--p-azure)' },
  gcp:     { label: 'Google Cloud',    short: 'GCP',  color: 'var(--p-gcp)' },
  alibaba: { label: 'Alibaba Cloud',   short: 'ALI',  color: 'var(--p-alibaba)' },
  multi:   { label: 'Multi-Cloud',     short: 'MULTI', color: 'var(--p-multi)' },
  devops:  { label: 'DevOps',          short: 'OPS',  color: 'var(--p-devops)' },
  career:  { label: 'Career',          short: 'PRO',  color: 'var(--p-career)' },
};

/** Filter tabs in display order. `match` = provider/category keys a course needs. */
export const FILTERS = [
  { id: 'all',        label: 'All' },
  { id: 'aws',        label: 'AWS' },
  { id: 'azure',      label: 'Azure' },
  { id: 'gcp',        label: 'Google Cloud' },
  { id: 'alibaba',    label: 'Alibaba Cloud' },
  { id: 'multi',      label: 'Multi-Cloud' },
  { id: 'devops',     label: 'DevOps' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'elearning',  label: 'E-Learning' },
];

/*
 * Course fields
 *  id, img (thumbnail-style banner made by tools/v12/make_banners.py — real trainer cut-outs / real photos only), title, provider (PROVIDERS key), tags (extra filter ids), url (official),
 *  price (number|null), priceLabel (display), was (verified strike price, optional), priceNote,
 *  start (ISO date|null), mode[], schedule, duration, batch, trainer {name, img|null}, certs (codes), blurb
 */
export const COURSES = [
  {
    id: 'aws-63', img: 'assets/v12/img/courses/aws-3in1-800.webp', title: 'AWS 3-in-1 — Batch #63 (Weekends)', provider: 'aws', tags: ['aws'],
    url: `${SITE}/courses/aws-3in1-course-outline/`,
    price: 72500, priceLabel: 'PKR 72,500', was: 'PKR 90,000', priceNote: 'Year-end lump-sum offer · or 3 × PKR 30,000',
    start: '2026-12-06T14:00:00+05:00', mode: ['Online'], schedule: 'Sat–Sun · 2–4 PM PKT', duration: '~4 months', batch: '#63',
    trainer: { name: 'Nausherwan Khan Adil', img: 'assets/img/team-hd/Nausherwan-Khan-Adil.webp' },
    certs: ['SAA', 'SOA', 'DVA'],
    blurb: 'Solutions Architect, SysOps Administrator and Developer Associate in one weekend batch, with hands-on AWS labs.',
  },
  {
    id: 'golden-19', img: 'assets/v12/img/courses/multicloud-golden-800.webp', title: 'Multi-Cloud Golden — Batch #19 (Weekdays)', provider: 'multi', tags: ['multi', 'aws', 'azure', 'gcp', 'alibaba'],
    url: `${SITE}/courses/aws-gcp-alibaba-weekday/`,
    price: 175000, priceLabel: 'PKR 175,000',
    start: '2026-12-07', mode: ['Online', 'Onsite'], schedule: 'Weekdays', duration: null, batch: '#19',
    trainer: { name: 'Muhammad Bin Mehmood', img: null },
    certs: ['AWS', 'AZ', 'GCP', 'ALI'],
    blurb: 'AWS, Azure, Google Cloud and Alibaba Cloud in one structured multi-cloud programme.',
  },
  {
    id: 'aws-fundamentals', img: 'assets/v12/img/courses/aws-fundamentals-800.webp', title: 'AWS Fundamentals: One-Day Training', provider: 'aws', tags: ['aws'],
    url: `${SITE}/courses/aws-fundamentals/`,
    price: 5000, priceLabel: 'PKR 5,000',
    start: '2026-12-18', mode: ['Online', 'Onsite'], schedule: 'One day', duration: '1 day', batch: null,
    trainer: null, certs: ['CORE AWS'],
    blurb: 'A one-day introduction to core AWS services — the fastest way to see if cloud is for you.',
  },
  {
    id: 'golden-20', img: 'assets/v12/img/courses/multicloud-golden-800.webp', title: 'Multi-Cloud Golden — Batch #20 (Weekends)', provider: 'multi', tags: ['multi', 'aws', 'azure', 'gcp', 'alibaba'],
    url: `${SITE}/courses/aws-gcp-alibaba/`,
    price: 175000, priceLabel: 'PKR 175,000',
    start: '2026-12-19', mode: ['Online', 'Onsite'], schedule: 'Weekends', duration: null, batch: '#20',
    trainer: { name: 'Muhammad Bin Mehmood', img: null },
    certs: ['AWS', 'AZ', 'GCP', 'ALI'],
    blurb: 'The Golden multi-cloud track for working professionals, on weekends.',
  },
  {
    id: 'teens', img: 'assets/v12/img/courses/teens-800.webp', title: 'Cloud Computing Bootcamp for Teens', provider: 'aws', tags: ['aws'],
    url: `${SITE}/courses/cloud-computing-bootcamp-for-teens/`,
    price: 30000, priceLabel: 'PKR 30,000',
    start: '2026-12-21', mode: ['Online', 'Onsite'], schedule: 'Bootcamp', duration: null, batch: null,
    trainer: { name: 'Areeba Farhan', img: null }, certs: ['TEENS'],
    blurb: 'Welcome kit, AWS LMS access, exam account access and AWS lab practice for young learners.',
  },
  {
    id: 'aws-64', img: 'assets/v12/img/courses/aws-3in1-weekdays-800.webp', title: 'AWS 3-in-1 — Batch #64 (Weekdays)', provider: 'aws', tags: ['aws'],
    url: `${SITE}/courses/aws-3in1-weekdays/`,
    price: 42000, priceLabel: 'PKR 42,000',
    start: '2027-01-05', mode: ['Online', 'Onsite'], schedule: 'Weekdays', duration: null, batch: '#64',
    trainer: { name: 'Nida Shehbaz', img: null }, certs: ['SAA', 'SOA', 'DVA'],
    blurb: 'The same AWS 3-in-1 curriculum in a weekday batch.',
  },
  {
    id: 'premium-3', img: 'assets/v12/img/courses/multicloud-premium-800.webp', title: 'Multicloud Premium — Batch #3', provider: 'multi', tags: ['multi', 'mentorship'],
    url: `${SITE}/courses/multicloud-premium-course/`,
    price: 300000, priceLabel: 'PKR 300,000',
    start: '2027-01-08', mode: ['Online'], schedule: null, duration: null, batch: '#3',
    trainer: { name: 'Muhammad Bin Mehmood', img: null }, certs: ['1:1', 'MULTI'],
    blurb: 'Premium multi-cloud programme with 1-on-1 mentorship for serious career switchers.',
  },
  {
    id: 'azure-25', img: 'assets/v12/img/courses/azure-2in1-800.webp', title: 'Azure 2-in-1 — Batch #25', provider: 'azure', tags: ['azure'],
    url: `${SITE}/courses/azure-2-in-1-course-outline/`,
    price: 90000, priceLabel: 'PKR 90,000',
    start: '2027-01-16', mode: ['Online'], schedule: 'Sat–Sun', duration: '~4 months', batch: '#25',
    trainer: { name: 'Muhammad Usman Khan', img: 'assets/img/team-hd/M.Usman-New.webp' }, certs: ['AZ-104', 'AZ-500'],
    blurb: 'Azure Administrator (AZ-104) and Azure Security Engineer (AZ-500) in one batch.',
  },
  /* ---- Catalogue: no batch date published ---- */
  {
    id: 'alibaba-2in1', img: 'assets/v12/img/courses/alibaba-2in1-800.webp', title: 'Alibaba Cloud 2-in-1', provider: 'alibaba', tags: ['alibaba'],
    url: `${SITE}/courses/alibaba-2-in-1-course-outline/`,
    price: 125000, priceLabel: 'PKR 125,000', start: null, mode: ['Online', 'Onsite'], schedule: null, duration: null, batch: null,
    trainer: null, certs: ['2-IN-1'],
    blurb: 'Two Alibaba Cloud certifications from Pakistan\'s authorised Alibaba Cloud training partner.',
  },
  {
    id: 'gcp-masterclass', img: 'assets/v12/img/courses/gcp-masterclass-800.webp', title: 'Google Cloud Masterclass', provider: 'gcp', tags: ['gcp'],
    url: `${SITE}/courses/google-cloud-masterclass/`,
    price: 90000, priceLabel: 'PKR 90,000', start: null, mode: ['Online'], schedule: null, duration: null, batch: null,
    trainer: { name: 'Muhammad Usman Khan', img: 'assets/img/team-hd/M.Usman-New.webp' }, certs: ['MASTERCLASS'],
    blurb: 'Theory, hands-on labs and discussion across Google Cloud — from Pakistan\'s exclusive GCP training provider.',
  },
  {
    id: 'devops-engineer', img: 'assets/v12/img/courses/devops-engineer-800.webp', title: 'Sherdil Certified DevOps Engineer', provider: 'devops', tags: ['devops'],
    url: `${SITE}/courses/devops-engineer/`,
    price: 90000, priceLabel: 'PKR 90,000', start: null, mode: ['Online'], schedule: null, duration: '~4 months', batch: null,
    trainer: { name: 'Muhammad Saqib', img: 'assets/img/team-hd/Muhammad-Saqib-DP.webp' }, certs: ['LINUX', 'K8S', 'CI/CD'],
    blurb: 'Linux, Docker, Kubernetes and CI/CD pipelines — the full DevOps toolchain, hands-on.',
  },
  {
    id: 'diploma', img: 'assets/v12/img/courses/diploma-800.webp', title: 'Professional Diploma in Multi-Cloud Engineering', provider: 'multi', tags: ['multi'],
    url: `${SITE}/courses/professional-diploma-in-multicloud/`,
    price: 245000, priceLabel: 'PKR 245,000', start: null, mode: ['Online', 'Onsite'], schedule: null, duration: null, batch: null,
    trainer: null, certs: ['DIPLOMA'],
    blurb: 'Sherdil\'s professional diploma track across the major public clouds.',
  },
  {
    id: 'mentorship', img: 'assets/v12/img/courses/mentorship-800.webp', title: 'Sherdil Multicloud Mentorship Program', provider: 'career', tags: ['mentorship', 'multi'],
    url: `${SITE}/courses/sherdil-multicloud-mentorship-program/`,
    price: null, priceLabel: 'Contact for fee', start: null, mode: ['Online'], schedule: null, duration: null, batch: null,
    trainer: null, certs: ['MENTOR'],
    blurb: 'Guided, mentor-led progression through multi-cloud skills and certifications.',
  },
  {
    id: 'devops-bootcamp', img: 'assets/v12/img/courses/devops-bootcamp-800.webp', title: 'DevOps Engineer 1-Day BootCamp', provider: 'devops', tags: ['devops'],
    url: `${SITE}/courses/devops-bootcamp/`,
    price: null, priceLabel: 'Contact for fee', start: null, mode: ['Online', 'Onsite'], schedule: 'One day', duration: '1 day', batch: null,
    trainer: null, certs: ['1-DAY'],
    blurb: 'A one-day, hands-on introduction to the DevOps engineer toolchain.',
  },
  {
    id: 'golden-az104', img: 'assets/v12/img/courses/multicloud-golden-az104-800.webp', title: 'Multi-Cloud Golden (with FREE AZ-104 training)', provider: 'multi', tags: ['multi', 'azure'],
    url: `${SITE}/courses/aws-gcp-alibaba-azure-weekday/`,
    price: 120000, priceLabel: 'PKR 120,000', start: null, mode: ['Online', 'Onsite'], schedule: 'Weekdays', duration: null, batch: null,
    trainer: null, certs: ['AWS', 'GCP', 'ALI', 'AZ-104'],
    blurb: 'The Golden multi-cloud programme with Azure AZ-104 training included free.',
  },
  {
    id: 'freelancing', img: 'assets/v12/img/courses/freelancing-800.webp', title: 'Professional Freelancing Launchpad — Upwork & Fiverr', provider: 'career', tags: ['mentorship'],
    url: `${SITE}/courses/professional-freelancing/`,
    price: 20000, priceLabel: 'PKR 20,000', start: null, mode: ['Online'], schedule: null, duration: null, batch: null,
    trainer: null, certs: ['UPWORK', 'FIVERR'],
    blurb: 'Practical training to launch and grow a freelancing career on Upwork and Fiverr.',
  },
];

export const ELEARNING = {
  title: 'Sherdil E-Learning',
  blurb: '23 self-paced courses — Multi-Cloud, DevOps, Linux and more. Learn 24/7 at your own pace.',
  url: `${SITE}/sherdil-elearning/`,
};

export const TESTIMONIALS = [
  { name: 'Atta Abbas', course: 'Multi-Cloud', quote: 'Sir Usman is a great instructor, organized, responsive, patient and able to clearly explain complex topics and nuances.' },
  { name: 'Muhammad Muneeb', course: 'Google Cloud Masterclass', quote: 'The Google Master Class with Sir Usman was an outstanding experience, combining theory, hands-on labs, and insightful discussions. His clear explanations and practical approach made complex concepts easy to understand.' },
  { name: 'Sudais Khan', course: 'Cloud Computing', quote: 'The Cloud Computing course taught by Miss Gul Fatima was very informative and well-organized. She explained every topic clearly and made complex concepts easy to understand.' },
  { name: 'Umaima Tanveer', course: 'AWS', quote: 'Excellent course and experience! Learned a lot about cloud computing with hands-on experience in AWS. Miss Areeba was always available to answer questions and provide guidance, both in and out of class.' },
  { name: 'Salman Gul Muhammad', course: 'Google Cloud', quote: 'I thoroughly enjoyed the GCP classes. They were detailed, clear, and always conducted on time. The teacher was consistently available and ready to assist whenever needed.' },
  { name: 'Syed Fahim', course: 'DevOps', quote: 'Sherdil IT Academy exceeded my expectations with its comprehensive DevOps training program. I highly recommend it to anyone seeking to acquire in-demand skills in cloud computing.' },
  { name: 'Waqas Subhani', course: 'Cloud Training', quote: 'The training provided a good balance between theory and hands-on practice. The trainer explained concepts clearly and was open to questions. I appreciated the live demos and the opportunity to try things myself.' },
];

export const ALUMNI = [
  { name: 'Azhar Niaz', cert: 'AWS Solutions Architect – Associate', provider: 'aws', img: 'assets/img/people-hd/azhar-niaz-lg.webp', certImg: 'assets/img/certs/azhar-niaz.webp' },
  { name: 'Kashif Mehmood', cert: 'Azure Security Engineer Associate', provider: 'azure', img: 'assets/img/people-hd/kashif-mehmood.webp', certImg: 'assets/img/certs/kashif-mehmood.webp' },
  { name: 'Mohamed Zuber Khatib', cert: 'Google Associate Cloud Engineer', provider: 'gcp', img: 'assets/img/people-hd/m-zuber-khatib.webp', certImg: 'assets/img/certs/m-zuber-khatib.webp' },
  { name: 'SM Qamar Shamim', cert: 'Alibaba Cloud Associate', provider: 'alibaba', img: 'assets/img/people-hd/sm-qamar-shamim.webp', certImg: 'assets/img/certs/sm-qamar-shamim.webp' },
  { name: 'Muhammad Immaduddin', cert: 'Kubernetes Administrator (CKA)', provider: 'devops', img: 'assets/img/people-hd/m-immaduddin.webp', certImg: 'assets/img/certs/m-immaduddin.webp' },
  { name: 'Fawad Aslam', cert: 'AWS Solutions Architect – Associate', provider: 'aws', img: 'assets/img/people-hd/fawad-aslam.webp', certImg: 'assets/img/certs/fawad-aslam.webp' },
  { name: 'Muhammad Saad Khan', cert: 'Azure Administrator Associate', provider: 'azure', img: 'assets/img/people-hd/m-saad-azure.webp', certImg: 'assets/img/certs/m-saad-azure.webp' },
  { name: 'Hassan Ali Jauhar', cert: 'AWS Solutions Architect – Associate', provider: 'aws', img: 'assets/img/people-hd/hassan-ali-jauhar.webp', certImg: 'assets/img/certs/hassan-ali-jauhar.webp' },
];

/** Upcoming (dated) courses sorted by start date. */
export const upcoming = () => COURSES.filter((c) => c.start).sort((a, b) => new Date(a.start) - new Date(b.start));

export const formatDate = (iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'Asia/Karachi' }).format(new Date(iso));

/*
 * Success-story reels (9:16). Rendered by modules/stories.js.
 * TO ADD A STUDENT VIDEO: put the vertical MP4 (H.264, ~720x1280, muted-friendly) in
 * assets/video/reels/<slug>.mp4 and set `video` to that path. Optionally set `instagram`
 * to the reel's own URL. Until a video is set, the card shows the student's real photo and
 * opens their certificate instead of a player — so nothing on the page is a dead button.
 */
const REEL_VIDEOS = {
  // PLACEHOLDERS until real student videos arrive: Sherdil's own academy loops, cropped to 9:16.
  // Replace each with 'assets/video/reels/<slug>.mp4' when the student's video is ready.
  'azhar-niaz': 'assets/video/academy-highlights.mp4',
  'kashif-mehmood': 'assets/video/hero-loop.mp4',
  'm-zuber-khatib': 'assets/video/hero-wide.mp4',
  'sm-qamar-shamim': 'assets/video/academy-highlights.mp4',
  'm-immaduddin': 'assets/video/hero-loop.mp4',
  'fawad-aslam': 'assets/video/hero-wide.mp4',
  'm-saad-azure': 'assets/video/academy-highlights.mp4',
  'hassan-ali-jauhar': 'assets/video/hero-loop.mp4',
};
export const INSTAGRAM = 'https://www.instagram.com/sherdilitacademy';
export const REELS = ALUMNI.map((a) => {
  const slug = a.certImg.split('/').pop().replace('.webp', '');
  return { ...a, slug, poster: `assets/v12/img/reels/${slug}.webp`, video: REEL_VIDEOS[slug] || null, instagram: null };
});
