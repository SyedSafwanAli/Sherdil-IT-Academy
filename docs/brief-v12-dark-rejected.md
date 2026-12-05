# Brief v12 — Sherdil IT Academy homepage, built from scratch

You are implementing a brand-new homepage. Claude is the project lead and has made every design
decision below. Implement exactly this; where something is unspecified, use your judgement in the
same design language. Do NOT reuse any markup/CSS/JS from the old versions (index.html v11,
assets/css/*.css, assets/js/*.js, design-v*.html, _archive/). Those files are content references only.
Do not edit or delete them.

## ARCHITECTURE v2 (supersedes the old "Files you create" list)

The first attempt was rejected for being minified and thin. This time:
**readable, well-formatted, commented code (2-space indent, one declaration per line), no minification, full fidelity to every bullet of the brief.** Rich, detailed, premium — this is a flagship site, not a prototype. Size is not a concern.

The page is assembled by `node tools/v12/build.mjs` from partials. Several Codex workers run IN PARALLEL, each owning disjoint files. **Only create/edit the files your pass owns.** Never edit: `index.html` (generated), `assets/v12/css/{tokens,base,site}.css`, `assets/v12/js/{core,main,data}.js`, `src/v12/shell.html`, `tools/v12/build.mjs`, other passes' files, anything in `_archive/`.

Shared foundation (read these first, use them, do not duplicate them):
- `assets/v12/css/tokens.css` — all colours/type/space/radii/motion variables.
- `assets/v12/css/base.css` — reset, `.container`, `.section` + `--dark/--dark-2/--light/--mist/--seam`, `.display .h2 .h3 .lead .eyebrow .grad-text .mono .tabular`, `.section-head(--center)`, `.icon(--sm/--lg)`, `.btn` + `--primary/--glass/--dark/--outline/--wa/--sm/--lg`, `.link-arrow`, `.chip`, `.dot`, `.live-dot`, `.card`, `.card--dark`, `.glass`, `.avatar`, `.avatar-initials`, `[data-reveal]` system, `.split-line/.split-word`, `.fab-wa`, `.to-top`, `.lightbox`, `.sr-only`.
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

## Design language ("Midnight Cloud")

Premium, cinematic, calm. Think Apple product page × Vercel × an enterprise-learning platform.
Dark midnight sections alternate with crisp light sections so the page breathes.

Tokens (tokens.css):
- `--ink-950 #040814` (page dark), `--ink-900 #070E1F`, `--ink-800 #0C1830`, `--ink-700 #13233F`, `--line-dark rgba(148,178,255,.12)`
- Sherdil brand: `--brand #167DC0`, `--brand-600 #1171B1`, `--brand-navy #07294D`
- Accents: `--electric #2F7BFF`, `--cyan #22D3EE`, `--violet #7C5CFF` (violet used sparingly, ≤3 places)
- Light: `--paper #FFFFFF`, `--mist #F4F7FB`, `--fog #E6ECF4`, `--slate-500 #5B6B82`, `--slate-900 #0B1324`
- Provider colours for course visuals only: AWS `#FF9900`, Azure `#0078D4`, GCP `#34A853`, Alibaba `#FF6A00`, DevOps `#7C5CFF`, Multi-cloud `#22D3EE`
- Gradients: allowed but restrained — one signature gradient `--grad: linear-gradient(120deg,#2F7BFF,#22D3EE)` used for: hero highlighted word (background-clip text), primary button hover sheen, animated card borders, stat numbers. Everything else flat.
- Radii: 10 / 16 / 24 / 999. Shadows: soft layered on light (`0 1px 2px rgba(11,19,36,.06), 0 12px 32px -12px rgba(11,19,36,.18)`), glow-free on dark (use 1px borders `--line-dark` + inner highlight `inset 0 1px 0 rgba(255,255,255,.06)`).
- Type scale (clamp): display `clamp(2.75rem, 6.2vw, 6rem)` Manrope 800, letter-spacing -0.035em, line-height .98; h2 `clamp(2rem,3.6vw,3.25rem)` 700 -0.03em; h3 1.25rem 700; body 1rem/1.65 Inter; small mono labels 12px uppercase letter-spacing .12em.
- Spacing: 8px base; sections `padding-block: clamp(80px,11vw,160px)`; container `min(1240px, 100% - 40px)`.
- Motion tokens: `--ease-out: cubic-bezier(.16,1,.3,1)`, durations 200/450/900ms.
- Eyebrows (mono label above h2) on at most 5 sections, not every one.
- Icons: inline SVG `<symbol>` sprite, Lucide-style 1.5px strokes. No emoji.
- Focus: visible 2px `--cyan` outline offset 3px everywhere. Contrast AA.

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

## Page structure (index.html, in order)

Semantic: `<header>`, `<main>` with `<section id aria-labelledby>`, `<footer>`. Skip link first.
Head: title "Sherdil IT Academy | Build Your Future in the Cloud — AWS, Azure, Google Cloud & DevOps Training", meta description (use verified stats), canonical `https://academy.sherdil.org/`, Open Graph + Twitter card with the OG image, theme-color #040814, JSON-LD `EducationalOrganization` (name, url, logo, address, telephone, email, sameAs socials, foundingDate 2017) and an `ItemList` of the 8 upcoming `Course` entries (name, url, provider Sherdil). Preload Manrope. `<link rel="modulepreload" href="assets/v12/js/main.js">`.

**01 Navigation** — fixed. Transparent over hero (white text), after 40px scroll becomes glass: `background: rgba(4,8,20,.72); backdrop-filter: blur(16px) saturate(140%)`, 1px bottom line. Hides on scroll-down, shows on scroll-up (after 600px). Left: logo img + "Sherdil" wordmark (Manrope 800) + mono "IT ACADEMY". Links: Home · Courses ▾ · Programs ▾ · Upcoming Batches (#batches) · About (#about) · Success Stories (#stories) · Resources ▾ · Contact (#contact). Right: ghost "WhatsApp" + primary "Enroll Now" (→ #batches).
- **Courses mega menu** (full-width panel, 3 columns + a featured card): Cloud Computing (AWS 3-in-1, Azure 2-in-1, Google Cloud Masterclass, Alibaba Cloud 2-in-1, AWS Fundamentals) · Multi-Cloud & Career (Multi-Cloud Golden, Multicloud Premium, Professional Diploma, Mentorship Program, Freelancing Launchpad) · DevOps (Certified DevOps Engineer, DevOps 1-Day BootCamp) + bottom row links: All courses `/courses/`, Upcoming batches `/course-category/upcoming-global-trainings/`, Cloud Specialty `/course-category/cloud-speciality-courses/`. Featured card on the right: next batch (AWS 3-in-1 #63, 6 Dec, live countdown) → official URL. Each link: title + one-line muted descriptor + price.
- **Programs** dropdown: Co-Learning Space `/co-learning-space/`, Sherdil E-Learning `/sherdil-elearning/`, Sponsorship Program `/sponsorship/`, Free Career Consultation `/free-consultation/`.
- **Resources** dropdown: Students' Success Stories `/students-success-stories/`, Students Feedback `/students-feedback/`, Gallery `/gallery/`, FAQs `/faqs/`, Case Studies `/case-studies/`, Our Clients `/our-clients/`, Sherdil Updates `/sherdil-updates/`.
(All of these are absolute `https://academy.sherdil.org...` URLs.)
- Menus open on hover (with 120ms intent delay) AND on click/Enter/Space; `aria-expanded`, Esc closes and returns focus, arrow-key friendly, closes on outside click. Panel animates: opacity + translateY(-8px→0) + clip-path reveal, 280ms.
- Mobile (<1024px): burger → full-screen dark sheet, links stagger in, sub-menus as accordions, CTA buttons at bottom, body scroll locked, focus trapped, Esc closes.

**02 Hero** (`#top`, dark, 100svh, min 720px) — a full-bleed `<canvas>` (hero3d.js) behind content.
- Left-aligned copy over the scene's left third (scene composition weighted right):
  - mono chip with pulsing cyan dot: "BATCH #63 · AWS 3-IN-1 · STARTS 6 DEC" (links to course).
  - H1 (3 lines): "Build your future" / "in the **Cloud.**" — "Cloud." gets `--grad` text. Each line wrapped in an overflow-hidden mask; words rise from 110% with 60ms stagger after the scene fades in.
  - Lead: "Pakistan's first multi-cloud academy. Master AWS, Microsoft Azure, Google Cloud, Alibaba Cloud and DevOps with live instructor-led training, hands-on cloud labs and expert mentorship — online worldwide or on campus in Karachi."
  - CTAs: primary "Explore programs" (→ #courses, magnetic hover: translates ≤6px toward cursor, sheen sweep) + secondary glass "Free career consultation" (→ `https://academy.sherdil.org/free-consultation/`).
  - Proof row: 4 overlapping alumni avatars (people-hd) + "**700+** certified professionals · **24** countries".
- Right side floating glass HUD cards anchored over the 3D scene (parallax with mouse at different depths): (a) "Next batch" card with live countdown to 2026-12-06T14:00:00+05:00 (when passed show "Enrolment open — next: Multi-Cloud Golden #19"), (b) small card "Hands-on lab · cloud account included", (c) small chip row of provider codes "AWS · AZURE · GCP · ALIBABA" in provider colours.
- Bottom: scroll indicator (mono "SCROLL" + 1px line with a travelling dot) and a thin trust line.
- On scroll: hero content translates up and fades (scrub), canvas camera dollies forward (scrub, via a progress value exported to hero3d).

**hero3d.js — procedural "Cloud City" (Blender is not available, so this is all procedural Three.js — say so in a code comment, never claim Blender assets).**
Export `initHero(canvas, {reducedMotion, lowPower})` returning `{setScroll(p), dispose()}`.
- Renderer: antialias (off when lowPower), `setPixelRatio(min(devicePixelRatio, lowPower?1.25:1.75))`, ACESFilmic tone mapping, sRGB output, alpha false, clear #040814, fog `FogExp2(#040814, .045)`.
- Composition (camera fov 35, slightly above, looking at the right-centre):
  1. **Server district**: a grid of 18–28 slim server-rack towers (BoxGeometry, InstancedMesh) of varied heights on a dark reflective-looking floor plane; dark metal material (MeshStandardMaterial #0C1830, metalness .6, roughness .35); each rack has thin emissive LED strips (second InstancedMesh, emissive electric/cyan, intensity flicker via per-instance colour updated at ~10fps).
  2. **Glass clouds**: 3 floating cloud forms, each built from 5–7 merged spheres (mergeGeometries not available in core — just group spheres) with `MeshPhysicalMaterial` (transmission .9, thickness 1.2, roughness .15, ior 1.35, iridescence .3, color #CFE6FF) floating above the district, slow bob + yaw. On lowPower replace with MeshStandardMaterial transparent opacity .35.
  3. **Network**: ~40 nodes (small icosahedrons, emissive cyan) on the cloud undersides and rack tops, connected by curved lines (QuadraticBezierCurve3 → Line with LineBasicMaterial, additive, opacity .35). **Data packets**: 60–120 tiny glowing points travelling along those curves (Points with additive blending, size attenuation), speeds varied.
  4. **Certification rings**: 4 thin torus rings (one per provider colour, emissive, low opacity) orbiting slowly at different tilts around the largest cloud — the "certification" motif.
  5. **Particles**: 1500 (600 lowPower) dust points in a large volume, slow drift.
  6. Grid floor: subtle line grid (GridHelper-like custom lines, opacity .08) fading with fog.
- Lights: hemisphere (#9cc8ff/#040814, .5), key directional from top-right (cool white), two point lights (electric blue, cyan) near the clouds for rim, low-intensity violet point back-left.
- Interaction: mouse/touch → camera target offset (lerp .05), clouds tilt slightly toward pointer; raycast hover on clouds → slight scale up 1.04 and ring speed up (desktop only).
- Intro: camera starts farther/higher and eases in over 2.2s (use gsap if available on window, else manual easing); scene opacity fades from black.
- `setScroll(p)` (0..1 over hero height): camera dolly z forward 30%, slight downward tilt, packets speed up.
- Performance: pause the RAF loop when canvas is not intersecting (IntersectionObserver) or tab hidden; cap delta; dispose on teardown; resize via ResizeObserver. Target 60fps on laptop iGPU.
- reducedMotion: render a single static frame (no loop), no intro. If WebGL fails: add class `no-webgl` to hero and show the CSS fallback (layered radial gradients in electric/cyan/violet over ink + faint grid).
- main.js loads it with `import('./hero3d.js')` after first paint (`requestIdleCallback` fallback setTimeout 200). lowPower = `matchMedia('(max-width: 767px)').matches || navigator.hardwareConcurrency <= 4`.

**03 Trust strip** (dark continued, directly under hero): left mono label "AUTHORISED & TRUSTED", then partner logos on white rounded tiles (Alibaba Cloud Academy, CompTIA, PASHA, Garranto Malaysia, Sharjah) + text badges "Authorised AWS training partner" and "Exclusive Alibaba Cloud & Google Cloud training in Pakistan". Below: an infinite marquee (CSS animation, duplicated track, pauses on hover, `aria-hidden` duplicate, mask fade edges) of client logos (grayscale→colour on hover, on white pill tiles) with a lead-in text "Teams from Systems Limited, Arbisoft, HBL, Telenor and more have trained with us".

**04 Explore our courses** (`#courses`, LIGHT `--mist`) — the centrepiece.
- Header row: eyebrow "EXPLORE PROGRAMS", h2 "Find the cloud path that fits your career.", right side: count text "Showing 16 programs" (live-updated, `aria-live=polite`).
- Filter bar: pill tabs (role=tablist semantics or buttons with aria-pressed) with sliding active indicator (absolutely positioned pill that animates width/x). Filters animate cards with GSAP Flip-like approach: fade/scale out non-matching (display none after), stagger matching in. Also a "Upcoming only" toggle switch.
- Grid: 12-col asymmetric bento on desktop: the first card in the current filter is **featured** (spans 7 cols × 2 rows, larger visual, shows full details + countdown if dated); others span 5/4/4/4… pattern (use `grid-auto-flow: dense`, classes `--wide`, `--tall` assigned by index pattern). Tablet 2 cols, mobile 1 col (horizontal scroll-snap carousel on <600px is NOT wanted — just stack).
- **Card anatomy** (`<article class="course">` whose whole surface is a link via a stretched `<a>` on the title):
  - Visual area (no stock images): a generated composition per provider — solid deep provider-tinted field (`color-mix(in oklab, var(--p) 22%, #07122A)`), a CSS 3D isometric "stack" of 3 translucent tiles (transform: rotateX(55deg) rotateZ(-45deg), stacked with translateZ, provider colour borders, the top tile shows the provider short-name in mono), large cert codes in the corner (e.g. "SAA · SOA · DVA", "AZ-104 + AZ-500"), and a faint dotted grid. Featured card visual is taller and the stack animates (tiles separate on hover).
  - Body: category chip (provider dot) · title (Manrope 700) · blurb (2 lines clamp) · meta row with icons: start date or "Next batch: ask us", mode, duration/schedule if known · trainer avatar+name if known · footer: price (PKR, `font-variant-numeric: tabular-nums`; show strikethrough only for AWS #63 where 90,000 → 72,500 year-end lump sum is verified) + "Explore course →" CTA that slides its arrow on hover.
  - Interactions (desktop pointer: fine only): 3D tilt ≤6deg following pointer with `perspective(900px)`, specular light spot following pointer (radial gradient via CSS vars `--mx --my`), animated conic gradient border appears on hover (`@property --angle` rotation), visual stack lifts, shadow deepens. Reveal: staggered rise on scroll.
- Below grid: "Not sure where to start?" bar with WhatsApp CTA and link "View all courses on the official site" → `/courses/`.

**05 Why Sherdil** (`#why`, DARK) — h2 "Not an ordinary training institute." Sticky-scroll layout on desktop: left column sticky with h2 + short paragraph + a large animated number that changes per active feature; right column 8 feature panels scrolling past, each activates (opacity/scale, line indicator fills) via ScrollTrigger. Features (copy based on real offering): Expert practitioner instructors · Hands-on cloud labs (account included, +2 days) · Practical, project-style learning (deployment scenarios) · Certification preparation (practice questions; 700+ certified) · Industry-focused curriculum (AWS, Azure, GCP, Alibaba, DevOps) · Mentorship (Multicloud Premium 1-on-1, Mentorship Program) · Career-oriented (free career consultation, freelancing launchpad) · Flexible learning (online via Google Meet, onsite Karachi, weekend/weekday batches, instalments). Each panel has a small inline SVG line illustration/icon composition. Mobile: simple stacked cards.

**06 Training solutions** (LIGHT `--paper`) — h2 "Training built around how you learn." Enterprise layout: a large left card "Corporate training" (teams from Systems Limited, Arbisoft, HBL, Telenor; customised curricula, onsite or online; CTA "Plan team training" → WhatsApp prefilled "Corporate training enquiry") + a 2×4 grid of compact solution tiles: Individual · Group · Online (Google Meet) · Onsite (Karachi campus) · Customised · Cloud training · DevOps training · Mentorship. Each tile: icon, title, one line, arrow → relevant official URL or #courses filter (clicking "DevOps training" scrolls to #courses and activates the DevOps filter; same for Mentorship). Hover: tile lifts, icon draws (stroke-dashoffset).

**07 Global community + animated stats** (`#impact`, LIGHT white — inspired by the reference: centred eyebrow + h2, three big stats over a dotted world map with pins).
- Eyebrow "TRANSFORMING IT CAREERS SINCE 2017", h2 "Join a growing global learning community".
- Stats row 1 (big, with rounded-square electric icon tiles above each): **10,000+** Students trained · **700+** Certified professionals · **24** Countries reached. Row 2 (smaller, inline): **9+** Years · **5,000+** Lab hours · **100+** Students in current batches · **140+** Success stories. Numbers count up when in view (ease-out, 1.6s, respect reduced motion → show final), numbers use `--grad` text.
- Map: `world-dots.svg` full width beneath/behind (opacity 1, dots #C9D3E0). Pins (red-pulse replaced with brand: electric dot + expanding ring animation) at verified Sherdil locations, each with a white rounded callout card (shadow, small photo thumbnail from assets/img/photos, bold title + muted subtitle):
  - Karachi — left 70.1%, top 44.5% — "Karachi campus" / "Since 2017 · North Nazimabad" — photo campus-2017.webp (this is the main pin, larger)
  - Lahore — left 71.9%, top 40.8% — "ITCN Asia 2024" / "Lahore expo" — itcn-2024-a.webp
  - UAE — left 66.5%, top 44.5% — "GITEX Dubai 2022" / "+ Sharjah partner" — gitex-2022-a.webp
  - Malaysia — left 80.6%, top 58.1% — "Garranto Malaysia" / "Training partner" — logo garranto as thumb
  Callouts should not overlap: Karachi callout below-right, Lahore above, UAE left, Malaysia below. Plus a floating card at the left (over the Americas/Atlantic) "Online worldwide · live on Google Meet · learners from 24 countries". Do NOT put learner counts on pins. Pins pop in sequentially when map enters view; map has slight parallax. On mobile the map scales down and callouts become a list under the map with numbered pins.

**08 Upcoming batches** (`#batches`, LIGHT `--mist`) — h2 "Upcoming batches". A clean timeline-table: each row = date block (big day number + month, mono), course title + batch, mode chips, schedule, price, trainer, and "Enroll" button (→ official course URL) + small "Ask on WhatsApp" icon link (prefilled with course name). The next starting batch row is highlighted with a live countdown. Rows rendered from data.js (only dated items, sorted by date). Month dividers ("December 2026", "January 2027"). Mobile: rows become cards. Hover: row highlight + left accent bar grows.

**09 Success stories** (`#stories`, DARK) — h2 "Real students. Real certifications." Two parts:
- Testimonial carousel: large quote card (Manrope 1.5rem quote, initials avatar with gradient ring, name, course), auto-advance 7s (pauses on hover/focus, stops for reduced motion), prev/next buttons, dots, swipe on touch, keyboard arrows, `aria-roledescription="carousel"`, slide transition = crossfade + 24px slide + quote words fade-in.
- Certified alumni wall: horizontally draggable strip (scroll-snap) of portrait cards (people-hd photo, name, certification, "View certificate" opening the certificate image in a `<dialog>` lightbox with focus management). CTA "See all 140+ success stories" → `/students-success-stories/`.

**10 Instructors** (`#instructors`, LIGHT white) — h2 "Learn from practitioners." 6 profile cards in a 3×2 grid (mobile 1-col): portrait with subtle duotone→colour on hover (CSS filter), name, role, LinkedIn icon button where URL known (Usman, Nausherwan) — otherwise no button. Card hover: portrait scale 1.04, info panel slides up revealing role. Below: the "Also teaching" line.

**11 Partners & clients** — merge into a compact dark band before CTA? No: keep it here as LIGHT `--mist` band: two opposite-direction infinite marquees (partners row + clients row), logos at consistent 40px height inside white tiles, never distorted (`object-fit: contain`), hover lifts the tile. (The trust strip in 03 shows partners only statically; this section is the full logo wall.)

**12 Learning journey** (`#journey`, DARK) — h2 "Your path from first class to certified." Horizontal scroll-pinned timeline on desktop (ScrollTrigger pin, scrub; panels move left while a progress line fills and step numbers light up); vertical on mobile. 6 steps: 1 Choose your path (free career consultation) · 2 Join live expert-led classes (Google Meet / campus) · 3 Practise in real cloud labs (account included) · 4 Build practical skills (deployment scenarios, projects) · 5 Prepare & get certified (practice questions; 700+ have) · 6 Grow with the community (annual students meetup & awards, alumni in 24 countries). Each panel uses one real photo (class-whiteboard-2017, training-10pearls-a, lab-2017-a, training-10pearls-c, anniv7-award, anniv7-group) revealed with clip-path mask as it enters.

**About** — put an `#about` anchor on a short block at the start of 12: two lines "Established in 2017 in a small lab in North Nazimabad, Sherdil IT Academy is Pakistan's first multi-cloud academy…" + link to `/about-us/`.

**13 FAQ** (`#faq`, LIGHT white) — two columns: left h2 "Questions before you enrol?" + contact card (WhatsApp, call, email); right accordion of the 8 FAQs. Use `<button aria-expanded aria-controls>` + region; height animates (grid-template-rows 0fr→1fr trick), plus/minus icon morphs; only one open at a time.

**14 Final CTA** (`#contact`, DARK) — full-width panel with a subtle animated background (slow-moving CSS radial blobs electric/cyan/violet at low opacity + dotted grid + a few drifting particles; no WebGL here). h2 "Your future in technology starts here." Sub copy with stats. Buttons "Explore our programs" (→ #courses) and "Chat on WhatsApp". Right side: a compact **lead form** (Name, WhatsApp number, Interested in [select: AWS, Azure, Google Cloud, Alibaba Cloud, Multi-Cloud, DevOps, Not sure], Experience level [select]) with client-side validation (required, phone pattern `^\+?[0-9\s-]{10,15}$`, inline error messages, `aria-invalid`, `aria-describedby`). On valid submit: build a WhatsApp message from the fields and open `https://wa.me/923318367709?text=...` in a new tab, show success state. (No backend exists — this is honest and functional.)

**15 Footer** (DARK `--ink-950`) — top: logo + intro ("Pakistan's first multi-cloud academy. Live AWS, Azure, Google Cloud, Alibaba Cloud and DevOps training, onsite and online, since 2017.") + social icon buttons (FB, IG, LinkedIn, YouTube, WhatsApp community). Columns: Courses (6 key official links) · Programs (Co-Learning, E-Learning, Sponsorship, Free consultation, Mentorship) · Company (About, Our Clients, Case Studies, Gallery, Sherdil Updates, FAQs) · Contact (address w/ map link, two phones, email). Bottom bar: "© 2026 Sherdil IT Academy. All rights reserved." · "Authorised AWS & Alibaba Cloud training partner · CompTIA Authorized Partner" · Contact Us link `/contact-us/`. No dead links — no Privacy/Terms links (none exist on the official site).

Floating WhatsApp button bottom-right (appears after hero), plus a back-to-top button.

## Global animation system (main.js)

- Lenis smooth scroll (duration 1.1, disabled for reduced motion and on touch devices `smoothTouch:false`), synced with ScrollTrigger (`lenis.on('scroll', ScrollTrigger.update)`; `gsap.ticker.add(t=>lenis.raf(t*1000))`). Anchor links scroll via `lenis.scrollTo(target, {offset:-80})`.
- `data-reveal` utility: elements rise 32px + fade, 0.9s `--ease-out`, batched with `ScrollTrigger.batch` and 0.08s stagger. `data-reveal="mask"` for clip-path image reveals. `data-split` for headings: split into words (wrap in spans with overflow mask) and rise.
- Section transitions: dark→light boundaries get a 1px gradient hairline; dark sections' background slightly parallaxes.
- All animation code in small named functions (`initNav`, `initMegaMenu`, `initHero`, `initCourses`, `initFilters`, `initTilt`, `initWhy`, `initStats`, `initMap`, `initBatches`, `initCarousel`, `initLightbox`, `initJourney`, `initFaq`, `initForm`, `initMarquee`, `initCountdowns`). Each guarded so one failure doesn't break the rest (try/catch + console.warn).
- `prefers-reduced-motion: reduce` → no Lenis, no scrub/pin (journey becomes vertical list), no autoplay, counters show final values, reveals disabled (content visible), hero 3D static frame. Also CSS `@media (prefers-reduced-motion: reduce)` kills marquees/blob animations.
- Without JS (`html:not(.js)`) all content must be visible and the courses section must show a static server-rendered set: render the 8 upcoming course cards directly in HTML as well (main.js replaces the grid with data-driven render). Batches table likewise in HTML.

## Responsive

Breakpoints: 1440 / 1240 / 1024 / 768 / 480 / 360. Design each: hero copy centred on mobile with the canvas behind at lower opacity and HUD cards reduced to one compact countdown card under the CTAs; mega menu → mobile sheet; course bento → 2 col → 1 col; why → stacked; journey → vertical; map callouts → list; batches → cards; footer → accordion-free stacked columns. No horizontal overflow at 360px (check `overflow-x: clip` on body only as last resort — fix root causes). Touch targets ≥44px.

## Quality bar

- Valid HTML, no console errors, all images with width/height + alt (decorative `alt=""`), `loading="lazy"` + `decoding="async"` below the fold, hero assets eager.
- No dead `href="#"`. Every button does something.
- Keep CSS organised with section comment headers; no `!important` except reduced-motion overrides.
- When done, print a short summary of files and any limitations.
