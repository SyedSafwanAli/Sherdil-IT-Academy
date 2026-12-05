# Brief v12 (LIGHT) — Sherdil IT Academy homepage, built from scratch

Claude is project lead; Codex workers implement. Do NOT reuse markup/CSS/JS from old versions (index.html, assets/css, assets/js, design-v*.html, _archive/, docs/brief-v12-dark-rejected.md). They are content references only.

## Design language — "Clean Light" (the client REJECTED dark/neon/3D as "AI-looking")

The client looked at a dark, neon, 3D-cloud draft and said it looks AI-generated. They want a **light theme** that feels like a real, established international training company (think KnowledgeHut, Coursera for Business, Simplilearn, Stripe docs) — confident, clean, photo-led, trustworthy.

**Hard rules — anything that reads as "AI template" is banned:**
- NO dark sections except the footer (navy `--navy`) and at most ONE navy feature panel inside a light section (corporate training card). Everything else white `--paper` or `--mist`, alternating.
- NO glows, neon, glassmorphism, blur cards, gradient text, gradient borders, conic spinning borders, particle fields, 3D clouds/servers, "cyber" grids, monospace "terminal" labels, sparkle icons, orbs or blobs.
- NO emoji, no stock "futuristic" imagery, no AI-generated people. Use the REAL Sherdil photos (classes, events, campus, awards) and REAL alumni/instructor portraits that are in the project.
- Flat solid colours. A gradient is allowed only as a very subtle photo overlay for text legibility.
- Restrained motion: gentle fade/rise reveals, smooth hover lifts, count-up numbers, smooth accordion/carousel/menus. No tilt-3D cards, no magnetic buttons, no spinning things.
- Copy must sound like a real academy, not marketing fluff. Short, specific, factual.

**Look & feel:**
- White page, generous whitespace, clear grid, strong but friendly headings (Manrope 800, dark ink `--ink`), body Inter in `--body`.
- Brand blue `--brand` (#167DC0) for primary buttons, links and key highlights (one highlighted word per heading at most, plain coloured text, never gradient). Sherdil red `--red` (#D3261D) as a small accent: rounded-square icon tiles (`.icon-tile`, like the client's reference screenshot), live dots, "Starts soon" badges.
- Eyebrows: plain small uppercase grey (`.eyebrow`), centred above centred headings — exactly like the reference ("EXPAND YOUR PROFESSIONAL NETWORK" over "Join Our Thriving Global Learning Community"). Use on at most 6 sections.
- Cards: white, 1px `--line` border, `--r-lg` radius, soft `--shadow-sm`, lift on hover (`.card--hover`). Floating info cards over photos: `.float-card` (white, big soft shadow) — like the reference's "30,161 Learners" pills.
- Buttons: `.btn--primary` (solid blue, 8px radius), `.btn--secondary` (white with border). WhatsApp actions use `.btn--wa` or a WhatsApp icon.
- Provider colours are used only as small accents on course cards (top colour bar, dot, logo-letter badge), never as big neon fields.
- Photos: rounded `--r-xl`, `object-fit: cover`, real captions where useful.

Tokens are in `assets/v12/css/tokens.css` and shared components in `assets/v12/css/base.css` — read them and use them.

## Architecture

The first attempt was rejected for being minified and thin. This time:
**readable, well-formatted, commented code (2-space indent, one declaration per line), no minification, full fidelity to every bullet of the brief.** Rich, detailed, premium — this is a flagship site, not a prototype. Size is not a concern.

The page is assembled by `node tools/v12/build.mjs` from partials. Several Codex workers run IN PARALLEL, each owning disjoint files. **Only create/edit the files your pass owns.** Never edit: `index.html` / `index-v12.html` (generated), `assets/v12/css/{tokens,base,site}.css`, `assets/v12/js/{core,main,data}.js`, `src/v12/shell.html`, `tools/v12/build.mjs`, other passes' files, anything in `_archive/`.

Shared foundation (read these first, use them, do not duplicate them):
- `assets/v12/css/tokens.css` — all colours/type/space/radii/motion variables.
- `assets/v12/css/base.css` — reset, `.container`, `.section` + `--light/--mist/--navy`, `.display .h2 .h3 .lead .eyebrow .text-brand .tabular`, `.section-head(--center)`, `.icon(--sm/--lg)`, `.icon-tile(--soft/--sm)`, `.btn` + `--primary/--secondary/--red/--white/--ghost-white/--wa/--sm/--lg`, `.link-arrow`, `.chip(--brand/--red)`, `.dot`, `.live-dot`, `.card(--hover)`, `.float-card`, `.avatar`, `.avatar-initials`, `.field .input .select .field__error`, `[data-reveal]` system, `.split-line/.split-word`, `.fab-wa`, `.to-top`, `.lightbox`, `.sr-only`.
- `assets/v12/js/core.js` — `gsap`, `ScrollTrigger`, `reducedMotion`, `finePointer`, `isMobile()`, `lowPower`, `$`, `$$`, `lenis`, `scrollToTarget(el, offset)`, `splitWords(el)`, `safe(name, fn)`, `waLink(text)`. main.js automatically runs, AFTER all modules' `init()`: `[data-reveal]` reveals, `[data-split]` heading word-rise, `[data-countdown]` countdowns, `[data-count]` counters. So just put those attributes in your markup (and in markup your JS renders before init resolves).
- `assets/v12/js/data.js` — COURSES, FILTERS, PROVIDERS, ELEARNING, TESTIMONIALS, ALUMNI, upcoming(), formatDate(). Content source of truth — import it, never hard-code course data in JS.
- `src/v12/sections/00-sprite.html` — icon ids: i-arrow i-arrow-up-right i-arrow-left i-arrow-up i-chevron i-plus i-close i-menu i-check i-calendar i-clock i-monitor i-building i-users i-user i-cloud i-server i-terminal i-flask i-award i-badge i-target i-compass i-briefcase i-layers i-git i-sparkles i-book i-play i-globe i-map-pin i-phone i-mail i-chat i-wallet i-quote i-linkedin i-facebook i-instagram i-youtube i-whatsapp. Use `<svg class="icon" aria-hidden="true"><use href="#i-name"/></svg>`. Need another icon? Inline an SVG in your partial.
- Partials are concatenated in filename order inside `<body>`: 00-sprite, 01-nav, 02-main-open (`<main id="main">`), 03-hero, 04-trust, 05-courses, 06-why, 07-solutions, 08-impact, 09-batches, 10-stories, 11-instructors, 12-partners, 13-journey, 14-faq, 15-cta, 16-main-close, 17-footer, 18-floating. Partials are plain HTML fragments (no <html>/<head>), indented 2 spaces.
- CSS per partial: `assets/v12/css/sections/NN-name.css` (same NN). Scope every selector under the section's root class. Mobile-first or desktop-first is fine, but cover 1440/1240/1024/768/480/360.
- JS per feature: `assets/v12/js/modules/<name>.js`, ES module exporting `export function init()` (may be async). main.js imports: nav, hero, courses, batches, why, solutions, impact, stories, journey, faq, contact, chrome. A module whose section has no JS must still exist and export a no-op init.
- Cross-module events (window CustomEvents):
  - `sherdil:filter` detail = filter id (e.g. 'devops', 'mentorship'): courses.js applies the filter and scrolls to #courses. Dispatched by solutions tiles, mega menu "view all X" links etc.
  - `sherdil:lightbox` detail = `{ src, alt }`: chrome.js opens `<dialog class="lightbox" id="lightbox">` (owned by 18-floating) with focus management.
- Root ids (anchors used across passes): #top (hero), #trust, #courses, #why, #solutions, #impact, #batches, #stories, #instructors, #partners, #about (inside journey section start), #journey, #faq, #contact (final CTA), footer has #footer.
- Images: always width/height attributes, alt text, `loading="lazy" decoding="async"` below the fold.
- After writing, run `node tools/v12/build.mjs` and `node --check` on your JS. Do not run a dev server.


## Content rules (very important)

Every fact below is verified from academy.sherdil.org. Use ONLY these. Never invent numbers, ratings,
star scores, testimonials, people, dates or prices. No star ratings anywhere.

Verified stats: **9+ years** (since 2017) · **10,000+ students trained** · **700+ certified professionals** · **5,000+ lab hours** · **24 countries** · **100+ students in current batches** · **140+ documented success stories** · **23 e-learning courses**.
Partners: Authorised **AWS and Alibaba Cloud** training partner; **CompTIA Authorized Partner**; Pakistan's exclusive provider of Alibaba Cloud and Google Cloud training. Logos: ALIBABA-CLOUD-ACADEMY, comptia-authorize, pasha, garranto-malaysia-logo-150x150-1, Sharjah-1.
Clients named on site: Systems Limited, Arbisoft, HBL, Telenor (text only — no logos available). Client logos available: codecreator, codup, corvit, datbeavers, epay, gurus, jared-james, logiunlimited, speedy, vaporvm, viftech, vital-soft, wallsoft, xynd-tech, cms, core-technologies, smiles.
Tagline: "Pakistan's First Multi-Cloud Academy." / "Transforming IT careers since 2017."
Contact: WhatsApp/phone +92 331 8367709 (`https://wa.me/923318367709`), call +92 332 2278144, `training@sherdil.org`, A-570, Block J, North Nazimabad, Karachi 74700 (Landmark: Sherdil House), map `https://maps.google.com/?q=Sherdil+House+North+Nazimabad+Karachi`.
Social: Facebook `https://www.facebook.com/SherdilITAcademy`, Instagram `https://www.instagram.com/sherdilitacademy`, LinkedIn `https://www.linkedin.com/company/sherdilitacademy`, YouTube `https://youtube.sherdil.org/`, WhatsApp community `https://chat.whatsapp.com/I3FPjr1GlpZH5oFUqtPbWq`.
Official site base: `https://academy.sherdil.org` — all "Explore course" links go to the official course URLs below (open same tab).

### Courses (data.js) — `{id, title, category, provider, url, price, priceNote, start, mode, schedule, duration, batch, trainer, certs:[codes], blurb}`

Upcoming batches (have dates):
1. AWS 3-in-1 – Batch #63 (Weekends) · /courses/aws-3in1-course-outline/ · PKR 90,000 (3 × PKR 30,000; year-end lump sum PKR 72,500) · starts 6 Dec 2026 · Online · Sat–Sun 2–4 PM PKT · ~4 months · trainer Nausherwan Khan Adil · certs SAA, SOA, DVA · "Solutions Architect, SysOps Administrator and Developer Associate in one weekend batch."
2. Multi-Cloud Golden – Batch #19 (Weekdays) · /courses/aws-gcp-alibaba-weekday/ · PKR 175,000 · 7 Dec 2026 · Online / Onsite · trainer Muhammad Bin Mehmood · AWS, Azure, GCP, Alibaba · "AWS, Azure, Google Cloud and Alibaba Cloud in one structured multi-cloud programme."
3. AWS Fundamentals: One-Day Training · /courses/aws-fundamentals/ · PKR 5,000 · 18 Dec 2026 · Online / Onsite · 1 day · "A one-day introduction to core AWS services."
4. Multi-Cloud Golden – Batch #20 (Weekends) · /courses/aws-gcp-alibaba/ · PKR 175,000 · 19 Dec 2026 · Online / Onsite · Muhammad Bin Mehmood · "The Golden multi-cloud track for working professionals, on weekends."
5. Cloud Computing Bootcamp for Teens · /courses/cloud-computing-bootcamp-for-teens/ · PKR 30,000 · 21 Dec 2026 · Online / Onsite · trainer Areeba Farhan · "Welcome kit, AWS LMS access, exam account access and AWS lab practice for young learners."
6. AWS 3-in-1 – Batch #64 (Weekdays) · /courses/aws-3in1-weekdays/ · PKR 42,000 · 5 Jan 2027 · Online / Onsite · trainer Nida Shehbaz · "The same AWS 3-in-1 curriculum in a weekday batch."
7. Multicloud Premium – Batch #3 · /courses/multicloud-premium-course/ · PKR 300,000 · 8 Jan 2027 · Online · Muhammad Bin Mehmood · "Premium multi-cloud programme with 1-on-1 mentorship for serious career switchers."
8. Azure 2-in-1 – Batch #25 · /courses/azure-2-in-1-course-outline/ · PKR 90,000 · 16 Jan 2027 · Online · Sat–Sun · ~4 months · trainer Muhammad Usman Khan · AZ-104 + AZ-500.

Catalogue (no date yet → show "Next batch: ask us" linking WhatsApp):
9. Alibaba Cloud 2-in-1 · /courses/alibaba-2-in-1-course-outline/ · PKR 125,000
10. Google Cloud Masterclass · /courses/google-cloud-masterclass/ · PKR 90,000
11. Sherdil Certified DevOps Engineer · /courses/devops-engineer/ · PKR 90,000 · trainer Muhammad Saqib · Linux, Docker, Kubernetes, CI/CD
12. Professional Diploma in Multi-Cloud Engineering · /courses/professional-diploma-in-multicloud/ · PKR 245,000
13. Sherdil Multicloud Mentorship Program · /courses/sherdil-multicloud-mentorship-program/ · "Contact for fee"
14. DevOps Engineer 1-Day BootCamp · /courses/devops-bootcamp/ · "Contact for fee"
15. Multi-Cloud Golden (FREE AZ-104 training) · /courses/aws-gcp-alibaba-azure-weekday/ · PKR 120,000
16. Professional Freelancing Launchpad – Upwork & Fiverr · /courses/professional-freelancing/ · PKR 20,000

Category filters: All · AWS · Azure · Google Cloud · Alibaba Cloud · Multi-Cloud · DevOps · Mentorship · E-Learning.
E-Learning is not a course entry — the E-Learning filter shows a single wide promo card: "Sherdil E-Learning · 23 self-paced courses · learn 24/7" → `https://academy.sherdil.org/sherdil-elearning/`.

### Testimonials (verbatim, real; first name + course only, initials avatar — no photos for these)
- Atta Abbas · Multi-Cloud: "Sir Usman is a great instructor, organized, responsive, patient and able to clearly explain complex topics and nuances."
- Muhammad Muneeb · Google Cloud Masterclass: "The Google Master Class with Sir Usman was an outstanding experience, combining theory, hands-on labs, and insightful discussions. His clear explanations and practical approach made complex concepts easy to understand."
- Sudais Khan · Cloud Computing: "The Cloud Computing course taught by Miss Gul Fatima was very informative and well-organized. She explained every topic clearly and made complex concepts easy to understand."
- Umaima Tanveer · AWS: "Excellent course and experience! Learned a lot about cloud computing with hands-on experience in AWS. Miss Areeba was always available to answer questions and provide guidance, both in and out of class."
- Salman Gul Muhammad · Google Cloud: "I thoroughly enjoyed the GCP classes. They were detailed, clear, and always conducted on time. The teacher was consistently available and ready to assist whenever needed."
- Syed Fahim · DevOps: "Sherdil IT Academy exceeded my expectations with its comprehensive DevOps training program. I highly recommend it to anyone seeking to acquire in-demand skills in cloud computing."
- Waqas Subhani · Cloud Training: "The training provided a good balance between theory and hands-on practice. The trainer explained concepts clearly and was open to questions. I appreciated the live demos and the opportunity to try things myself."

### Certified alumni (photo + certificate exist)
Azhar Niaz — AWS Solutions Architect Associate (people-hd/azhar-niaz-lg.webp, certs/azhar-niaz.webp) · Fawad Aslam — AWS Solutions Architect Associate (fawad-aslam) · Kashif Mehmood — Azure Security Engineer Associate (kashif-mehmood) · Mohamed Zuber Khatib — Google Associate Cloud Engineer (m-zuber-khatib) · SM Qamar Shamim — Alibaba Cloud Associate (sm-qamar-shamim) · Muhammad Immaduddin — Kubernetes Administrator CKA (m-immaduddin) · Muhammad Saad Khan — Azure Administrator Associate (m-saad-azure, cert certs/m-saad-azure.webp) · Hassan Ali Jauhar — AWS Solutions Architect Associate (hassan-ali-jauhar).

### Instructors (team-hd/*.webp)
Muhammad Usman Khan — Managing Director · Multi-Cloud Trainer (M.Usman-New.webp, LinkedIn `https://www.linkedin.com/in/muhammad-usman-khan-9350681b`) · Nausherwan Khan Adil — AWS Instructor (Nausherwan-Khan-Adil.webp, LinkedIn `https://www.linkedin.com/in/nausherwan-khan-adil-18382a20a/`) · Shahab Sadiq — Office 365 & Azure (Shahab.webp) · Muhammad Saqib — DevOps Instructor (Muhammad-Saqib-DP.webp) · Rafay Awan — Multicloud Instructor (Rafay-Awan.webp) · Hassan Ahmed — Multicloud Instructor (Hassan-Ahmed.webp). Also teaching (text line): Muhammad Bin Mehmood, Kamil Mansoor, Gul Fatima, Muhammad Uzair, Nida Shehbaz, Areeba Farhan, Muhammad Farhan Khan. Do not invent years of experience or cert lists for instructors.

### FAQ (official)
Use these 8: I'm new to IT, can I join? (Yes — basic computer and networking understanding is enough; if completely new, start with Network & IT fundamentals, CCNA (training only) and server administration.) · Individual cloud vs Multi-Cloud? (Individual = one vendor of your choice; Multi-Cloud = Azure, AWS, Google Cloud and Alibaba Cloud.) · Which cloud should I pick? (AWS holds most of the public cloud market, Microsoft and Google offer strong enterprise solutions, Alibaba Cloud is popular with start-ups; since you can't know which cloud an employer uses, become market-ready multi-cloud.) · How are online lectures delivered? (Live via Google Meet.) · Hands-on labs? (Each student gets a cloud account user during class and for two additional days, at no extra charge.) · Course material? (Slides, videos, audios, practice questions, deployment scenarios and more.) · Payment terms? (Lump sum or instalments, e.g. AWS 3-in-1 = 3 × PKR 30,000.) · Pause the course? (We hold your course; rejoin in the next batch, online only.)


## Page sections (all light unless stated)

**01 Navigation (01-nav)** — sticky white bar. At top: white background, no border. After 10px scroll: subtle bottom border + `--shadow-xs`. Hides on scroll-down after 600px, shows on scroll-up. Height 76px (64px when scrolled). Left: logo image (`assets/img/live/academylogo-small.webp`, 44px) + "Sherdil" (Manrope 800, ink) / "IT Academy" small muted under it. Center links (ink, 15px, 500): Home · Courses ▾ · Programs ▾ · Upcoming Batches (#batches) · About (#about) · Success Stories (#stories) · Resources ▾ · Contact (#contact). Right: text link with WhatsApp icon "+92 331 8367709" (hidden <1280px) + `.btn--primary .btn--sm` "Enroll Now" (→ #batches).
- **Courses mega menu** — full-width white panel under the bar with border-top and big soft shadow. Left rail of categories (Cloud Computing, Multi-Cloud & Career, DevOps) — hovering a category switches the right panel (KnowledgeHut style). Right panel: list of that category's courses, each row = small provider-coloured letter badge + title + muted one-line descriptor + price (from data.js values, hard-coded in HTML is fine but must match). Far-right column: "Next batch" white card with real photo (`assets/img/photos/training-10pearls-a.webp`), AWS 3-in-1 #63, date, countdown (`data-countdown="2026-12-06T14:00:00+05:00"`), button. Bottom bar: links "All courses" `/courses/`, "Upcoming batches" `/course-category/upcoming-global-trainings/`, "Cloud specialty courses" `/course-category/cloud-speciality-courses/`.
  Cloud Computing: AWS 3-in-1 (Weekends #63, PKR 90,000), AWS 3-in-1 Weekdays #64 (PKR 42,000), AWS Fundamentals one-day (PKR 5,000), Azure 2-in-1 (PKR 90,000), Google Cloud Masterclass (PKR 90,000), Alibaba Cloud 2-in-1 (PKR 125,000), Cloud Bootcamp for Teens (PKR 30,000). Multi-Cloud & Career: Multi-Cloud Golden weekdays #19 & weekends #20 (PKR 175,000), Golden with free AZ-104 (PKR 120,000), Multicloud Premium #3 (PKR 300,000), Professional Diploma (PKR 245,000), Mentorship Program (contact for fee), Freelancing Launchpad (PKR 20,000). DevOps: Certified DevOps Engineer (PKR 90,000), DevOps 1-Day BootCamp (contact for fee). URLs from data.js.
- **Programs** dropdown (compact white card, icon + title + one line): Co-Learning Space `/co-learning-space/`, Sherdil E-Learning `/sherdil-elearning/`, Sponsorship Program `/sponsorship/`, Free Career Consultation `/free-consultation/`.
- **Resources** dropdown: Students' Success Stories `/students-success-stories/`, Students Feedback `/students-feedback/`, Gallery `/gallery/`, FAQs `/faqs/`, Case Studies `/case-studies/`, Our Clients `/our-clients/`, Sherdil Updates `/sherdil-updates/`. (All absolute `https://academy.sherdil.org…`.)
- Menus: hover intent 120ms + click/Enter/Space toggle, `aria-expanded`, Esc closes and returns focus, outside click closes, panels fade + 6px slide (200ms).
- Mobile (<1100px): burger → right-side white drawer (full width on phones) with accordions for sub-menus, CTA buttons pinned at the bottom, overlay behind, body scroll locked (`lenis?.stop()`), focus trapped, Esc closes.

**02 Hero (03-hero, `#top`)** — white with a very light `--mist` panel behind the right column. Two columns (55/45), vertically centred, `min-height: calc(100svh - 76px)` capped at 820px.
- Left: small red-dot badge chip "Batch #63 · AWS 3-in-1 · starts 6 Dec" (→ course). H1 `.display`: "Build your future in the **cloud**." ("cloud" in `--brand`). Lead: "Pakistan's first multi-cloud academy. Master AWS, Microsoft Azure, Google Cloud, Alibaba Cloud and DevOps with live instructor-led classes, hands-on cloud labs and expert mentorship — online worldwide or on campus in Karachi."
- **Course search** (KnowledgeHut-style, functional): a large white input with search icon "What do you want to learn? e.g. AWS, Kubernetes" + blue "Search" button. Typing shows a dropdown of matching COURSES (title, provider badge, price, start date) — keyboard navigable (combobox pattern: role="combobox", aria-expanded, aria-activedescendant, listbox options), Enter opens the course URL. Below: "Popular:" quick chips AWS 3-in-1 · Azure 2-in-1 · Multi-Cloud Golden · DevOps (chips dispatch `sherdil:filter` + scroll to #courses).
- CTAs row under search: `.btn--primary` "Explore programs" (#courses) + `.btn--secondary` "Free career consultation" (`/free-consultation/`).
- Proof row: 4 overlapping real alumni avatars + "**700+** certified professionals" · divider · "**10,000+** students trained since 2017".
- Right: a photo composition of REAL photos — large rounded photo `assets/img/photos/training-10pearls-b.webp` (4:5), a smaller overlapping photo `assets/img/photos/anniv7-award.webp` bottom-left, and 2 white `.float-card`s: (a) "Next batch starts in" + countdown (d h m) + "AWS 3-in-1 · Batch #63"; (b) "Hands-on cloud labs" with icon tile + "Cloud account included". Gentle float animation (4px, 6s) and very subtle mouse parallax (max 8px). Real provider marks as a row of small labelled chips under the photo: AWS · Azure · Google Cloud · Alibaba Cloud (text chips with provider-coloured dots — no fake logos).
- Intro: headline lines rise with gsap (stagger), photo cards fade in. No canvas, no 3D.
- hero.js owns the search combobox + intro + parallax.

**03 Trust strip (04-trust, `#trust`)** — white, border-top/bottom `--line`. Left label "Authorised & trusted by". Partner logos (ALIBABA-CLOUD-ACADEMY, comptia-authorize, pasha, garranto-malaysia-logo-150x150-1, Sharjah-1 from assets/img/logos/) at 44px height, grayscale(1) opacity .75 → colour on hover, plus two text badges with check icons: "Authorised AWS & Alibaba Cloud training partner" and "Pakistan's exclusive Alibaba Cloud & Google Cloud training provider".

**04 Explore courses (05-courses, `#courses`, `--mist`)** — centrepiece, KnowledgeHut-quality course discovery.
- Head: eyebrow "Explore programs", h2 "Find the right course for your **career**", right: "Showing N programs" (aria-live).
- Layout: left sidebar filter (desktop ≥1024): vertical category list with counts (FILTERS from data.js; active item = blue text + blue left bar + `--brand-50` bg), then a "Starts soon only" checkbox switch, then a small help card "Not sure? Talk to an advisor" (WhatsApp). On <1024 the filters become a horizontal scrollable pill row with the active pill solid blue.
- Grid: 3 columns (2 on tablet, 1 on mobile) of equal-height course cards. Card anatomy (white `.card .card--hover`, overflow hidden):
  - Top: a 4px provider colour bar; then a header block (`--mist`-tinted, 120px) containing a provider letter badge (rounded square, provider colour bg, white bold letters e.g. "AWS", "AZ", "GCP", "ALI", "OPS", "MULTI", "PRO"), cert/topic chips (from `certs`), and top-right a status badge: red-dot "Starts 6 Dec" if dated (within 14 days → red-50 badge "Starts in N days"), else grey "Enquire for next batch".
  - Body: category label (provider label, muted, uppercase small) · title (h3, 2-line clamp) · blurb (2-line clamp) · meta list with icons: calendar (formatted date or "Next batch: ask us"), monitor (mode joined " / "), clock (schedule or duration if present).
  - Trainer row if trainer: avatar (img or initials) + "Trainer · Name".
  - Footer (border-top): price (`priceLabel`, Manrope 800 ink; if `was` show it struck-through muted before, and `priceNote` as tiny muted line) and `.link-arrow` "View course" → `url`. Whole card clickable via stretched link on the title; the WhatsApp icon button in the footer ("Ask on WhatsApp", `waLink('I want to know about ' + title)`) sits above the stretched link (z-index).
- The E-Learning filter shows one wide promo card (ELEARNING) with a real photo (`assets/img/photos/class-whiteboard-2017.webp`), "23 self-paced courses", button.
- Filter change: cards fade/scale out then matching ones fade in staggered (gsap if available; plain CSS otherwise). Listen to `sherdil:filter` (apply + scroll to #courses).
- Below grid: centred `.btn--secondary` "View all courses on academy.sherdil.org" (`/courses/`).
- The partial contains static no-JS cards for the 8 upcoming courses; courses.js re-renders from data.js.

**05 Why Sherdil (06-why, `#why`, white)** — eyebrow "Why Sherdil", h2 "Learn the way the industry **works**". Layout: left column large real photo `assets/img/photos/lab-2017-a.webp` with a floating `.float-card` "Since 2017 · from one lab in North Nazimabad to learners in 24 countries"; right column a 2×4 grid of feature items (icon-tile--soft + title + one sentence): Expert practitioner instructors · Hands-on cloud labs (cloud account during class + 2 extra days, free) · Practical, scenario-based learning (deployment scenarios) · Certification preparation (practice questions; 700+ certified) · Industry-focused curriculum · Mentorship (1-on-1 in Multicloud Premium; Mentorship Program) · Career-oriented (free career consultation, freelancing launchpad) · Flexible learning (online via Google Meet or onsite; weekend/weekday batches; instalments). why.js: simple stagger reveal only (can be a no-op; reveals are global).

**06 Training solutions (07-solutions, `#solutions`, `--mist`)** — eyebrow "Training solutions", h2 "Training for individuals and **teams**". Left: the one allowed navy panel (`--navy`, `--r-xl`) "Corporate training" with real photo `assets/img/photos/training-10pearls-c.webp` (photo top or right half), copy: "Upskill your team on AWS, Azure, Google Cloud, Alibaba Cloud and DevOps — online or onsite, built around your stack. Teams from Systems Limited, Arbisoft, HBL and Telenor have trained with Sherdil." + `.btn--white` "Plan team training" → `waLink('Corporate training enquiry')`. Right: 2×4 white tiles (icon-tile--soft sm + title + one line + arrow): Individual training · Group training · Online training (Google Meet) · Onsite training (Karachi campus) · Customised training · Cloud training · DevOps training · Mentorship. Links: Cloud/DevOps/Mentorship tiles dispatch `sherdil:filter` ('multi' for Cloud? no — use 'all' for Cloud, 'devops', 'mentorship'); Online/Onsite/Individual/Group → #batches; Customised → waLink. Hover: lift + border brand.

**07 Global community + stats (08-impact, `#impact`, white)** — model this closely on the client's reference screenshot (KnowledgeHut-style):
- Centred eyebrow "Transforming IT careers since 2017", centred h2 "Join our growing global learning **community**" (max 2 lines).
- Three stat columns centred: each = red `.icon-tile` (icons: i-award, i-globe/i-users, i-badge) centred above a big number (Manrope 800, ~3.25rem, ink, `data-count` + `data-suffix="+"`) and a muted label: **10,000+** Students trained · **700+** Certified professionals · **24** Countries reached. Under it a slim row of 4 secondary stats in a bordered white bar: 9+ Years · 5,000+ Lab hours · 100+ Students in current batches · 140+ Success stories.
- Below: the dotted world map `assets/v12/img/world-dots.svg` (light grey dots), full container width, aspect-ratio 139/70, with pins at these % positions (left, top): Karachi 70.1%, 44.5% · Lahore 71.9%, 40.8% · UAE 66.5%, 44.5% · Malaysia 80.6%, 58.1%. Each pin = red dot 14px with a soft red halo ring that pulses. Each callout = white `.float-card` pill above the pin with a small pointer triangle: round photo thumb (36px) + bold title + muted subtitle: Karachi "Karachi campus" / "Since 2017" (campus-2017.webp) · Lahore "ITCN Asia 2024" / "Lahore" (itcn-2024-a.webp) · UAE "GITEX Dubai 2022" / "Sharjah partner" (gitex-2022-a.webp) · Malaysia "Garranto Malaysia" / "Training partner" (logo). Position callouts so they never overlap (Lahore callout above-left, Karachi below-right with pointer up, UAE left, Malaysia right). Also a callout over the Americas: icon + "Live online" / "Learners in 24 countries". No learner counts on pins.
- Pins pop in sequentially on view (scale 0→1 with stagger). <768px: hide callouts on the map, show only pins with numbers 1–5 and render a list of the callouts underneath.

**08 Upcoming batches (09-batches, `#batches`, `--mist`)** — eyebrow "Upcoming batches", h2 "Reserve your seat in the next **batch**". A clean white table-card (`.card`): month group headers ("December 2026", "January 2027") then rows: date block (day big + month small, `--brand-50` square) · course title + batch + trainer · mode chips · schedule · price · actions (`.btn--primary .btn--sm` "Enroll" → url, icon button WhatsApp → waLink). The next batch row has a red "Starts in 0d 18h" countdown chip and a left red bar. Rows from upcoming(); static HTML fallback in the partial. <768: rows become stacked cards. Hover row: `--mist` background.

**09 Success stories (10-stories, `#stories`, white)** — eyebrow "Success stories", h2 "Real students. Real **certifications**." Two parts:
- Testimonial carousel: 2 cards visible on desktop (1 on mobile), white `.card` with quote icon in brand, quote text (1.05rem), initials avatar + name + course. Prev/next round buttons + dots; autoplay 7s paused on hover/focus/reduced motion; swipe; arrow keys; `aria-roledescription="carousel"`, slides labelled "n of 7". Smooth slide (transform, 600ms ease-out).
- Certified alumni row: horizontally scrollable (scroll-snap, drag on desktop) cards of ALUMNI: portrait photo (square, rounded), name, certification, provider dot, "View certificate" button dispatching `sherdil:lightbox` with certImg. CTA `.link-arrow` "See all 140+ success stories" → `/students-success-stories/`.

**10 Instructors (11-instructors, `#instructors`, `--mist`)** — eyebrow "Our trainers", h2 "Learn from certified **practitioners**". 3×2 grid of white cards: portrait (4:5, object-fit cover, top-rounded), name, role, LinkedIn icon button only for Usman and Nausherwan. Hover: card lift + portrait slight zoom. Below: muted line "Also teaching: Muhammad Bin Mehmood, Kamil Mansoor, Gul Fatima, Muhammad Uzair, Nida Shehbaz, Areeba Farhan and Muhammad Farhan Khan."

**11 Partners & clients (12-partners, `#partners`, white)** — centred h2 "Trusted by teams across Pakistan and **beyond**" + muted line naming Systems Limited, Arbisoft, HBL, Telenor. Two infinite marquee rows (opposite directions, slow 40s, pause on hover, mask-faded edges, duplicated track aria-hidden) of logos in white bordered tiles 160×80, logos `object-fit: contain` max-height 44px, grayscale → colour on hover. Row 1 partners + first half of clients, row 2 the rest.

**12 About + journey (13-journey, `#journey`, `--mist`)** — starts with `#about` block: two columns — left text (eyebrow "About Sherdil", h2 "Pakistan's first multi-cloud **academy**", paragraph: "Established in 2017 in a small lab in North Nazimabad, Karachi, Sherdil IT Academy trains professionals in AWS, Microsoft Azure, Google Cloud, Alibaba Cloud, DevOps and multi-cloud — online for learners worldwide and on campus. We are an authorised AWS and Alibaba Cloud training partner and Pakistan's exclusive provider of Alibaba Cloud and Google Cloud training." + `.link-arrow` "More about us" → `/about-us/`); right: 2-photo collage (campus-2017.webp, anniv7-group.webp) with `data-reveal="mask"`.
Then "Your learning journey": 6 steps as a horizontal stepper on desktop (numbered circles connected by a line that fills on scroll via ScrollTrigger scrub; each step: icon, title, one line) and vertical timeline on mobile. Steps: 1 Choose your path (free career consultation) · 2 Join live expert-led classes (Google Meet or campus) · 3 Practise in real cloud labs (account included) · 4 Build practical skills (deployment scenarios) · 5 Prepare & get certified (practice questions) · 6 Grow with the community (annual students meetup & awards). No pinning.

**13 FAQ (14-faq, `#faq`, white)** — two columns: left eyebrow "FAQ", h2 "Questions before you **enrol**?", short line, and a `--mist` contact card with three rows (WhatsApp +92 331 8367709, Call +92 332 2278144, Email training@sherdil.org) as links. Right: accordion of the 8 official FAQs, each item a bordered white row; `<button aria-expanded aria-controls>`; answer region animates with grid-template-rows 0fr→1fr; plus icon rotates to ×; single-open.

**14 Final CTA + form (15-cta, `#contact`, white)** — a big `--brand` blue rounded panel (`--r-xl`, flat blue, NOT gradient) with a subtle pattern of the dotted map at 10% opacity on the right. Left: h2 white "Your future in technology starts here." + line "Join 10,000+ students who started their cloud careers with Sherdil." + `.btn--white` "Explore our programs" (#courses) + `.btn--ghost-white` WhatsApp. Right: white form card "Get a free course recommendation": Name, WhatsApp number, Interested in (select: AWS, Microsoft Azure, Google Cloud, Alibaba Cloud, Multi-Cloud, DevOps, Not sure yet), Experience (select: New to IT, IT background – new to cloud, Already working with cloud), submit `.btn--red` "Get my recommendation". Validation: required, phone `^\+?[0-9\s-]{10,15}$`, inline `.field__error`, `aria-invalid`, `aria-describedby`, focus first invalid. On valid submit open `waLink(composed message)` in a new tab and swap the form for a success message with a "Send again" button. contact.js owns this.

**15 Footer (17-footer, `#footer`, navy `--navy`)** — top row: logo (on a white rounded tile) + "Sherdil IT Academy" + intro "Pakistan's first multi-cloud academy. Live AWS, Azure, Google Cloud, Alibaba Cloud and DevOps training, onsite and online, since 2017." + social icon buttons (Facebook, Instagram, LinkedIn, YouTube, WhatsApp community) with aria-labels. Columns: Courses (AWS 3-in-1, Azure 2-in-1, Google Cloud Masterclass, Alibaba Cloud 2-in-1, Multi-Cloud Golden, DevOps Engineer) · Programs (Co-Learning Space, E-Learning, Sponsorship, Free consultation, Mentorship Program) · Company (About, Our Clients, Case Studies, Gallery, Sherdil Updates, FAQs, Contact Us) · Contact (address + "Get directions" map link, both phones, email). Bottom bar: "© 2026 Sherdil IT Academy. All rights reserved." + "Authorised AWS & Alibaba Cloud training partner · CompTIA Authorized Partner". Link colour #c9d6e6 → white on hover. No privacy/terms links.

**Floating (18-floating)**: WhatsApp FAB (`.fab-wa`, appears after the hero), back-to-top (`.to-top`, after 1200px), `<dialog class="lightbox" id="lightbox">` with close button; chrome.js handles show/hide + `sherdil:lightbox` (focus return, Esc, backdrop click).

## Animation (shared)
core.js already provides: Lenis (desktop only), `[data-reveal]` (rise/fade/mask), `[data-split]` heading word rise, `[data-count]`, `[data-countdown]`. Use them generously but tastefully (stagger cards with `data-delay`). Respect reduced motion (core does). Keep every interaction smooth and subtle.

## Responsive
Breakpoints 1440 / 1240 / 1100 (nav collapses) / 1024 / 768 / 480 / 360. Design each intentionally. No horizontal overflow at 360px. Touch targets ≥44px. Hero stacks (photo composition below copy, simplified: one photo + one float card). Fonts scale with clamp.

## Quality
Readable, commented, unminified code. Valid semantic HTML, `aria-labelledby` on sections, alt text, width/height on images, lazy-load below the fold. No dead links (`href="#"` forbidden). Every button works.
