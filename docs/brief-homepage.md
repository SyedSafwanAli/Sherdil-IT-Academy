# Brief: Sherdil IT Academy — Homepage Frontend (static HTML/CSS/JS)

You are the frontend developer. Build a **static, production-quality homepage** for Sherdil IT Academy
(Karachi, Pakistan — "Pakistan's First Multi-Cloud Academy": AWS, Azure, GCP, Alibaba Cloud, DevOps).
It will later be converted into a custom WordPress theme by another developer, so write clean,
component-based, semantic markup with BEM-ish class names and no frameworks/builders.

## Deliverables (in project root `c:\xampp\htdocs\Sherdil-IT-Academy`)
- `index.html`
- `assets/css/main.css` (CSS custom properties for all tokens; mobile-first; no Tailwind/Bootstrap)
- `assets/js/main.js` (vanilla JS only)
- Any new images you create go in `assets/img/` (NOT in `assets/img/live/`).
- Do not modify or delete anything in `assets/img/live/` or `docs/`.

## Design direction
Client loves the structure/feel of https://iskills.com (outcome-led, conversion-focused, social proof
everywhere, WhatsApp everywhere, urgency on next batch). Copy the *patterns*, not the content or look 1:1.
Make it look premium, modern, tech/cloud — think 2026 SaaS-quality landing page.

### Brand tokens (keep the existing blues, use them more attractively)
- `--blue-600: #167DC0` (primary), `--blue-700: #1171B1`, `--blue-800: #0B629C`
- `--navy-900: #07294D` (dark sections, hero base), derive a deeper `#041a33` for gradients
- light tint backgrounds e.g. `#EEF6FC`, `#F5F9FD`; sky accent for glows `#4FB3F0`
- `--accent-red: #D3261D` ONLY for urgency (countdown, "seats limited", live dot)
- WhatsApp green `#25D366` only on WhatsApp buttons
- Font: **Outfit** (Google Fonts) for everything; weights 400/500/600/700/800
- Radius 14–20px on cards, pill buttons, soft layered blue-tinted shadows, subtle glassmorphism
  (white/frosted), soft gradient glows / dotted grid / cloud-network line patterns (CSS or inline SVG).

### LIGHT THEME (client decision — mandatory)
The whole website is a **light theme**. Page background white `#FFFFFF` and very light blue tints
(`#F5F9FD`, `#EEF6FC`) to separate sections. Text: headings navy `#07294D`, body slate `#4A5B70`.
Blue `#167DC0` is the hero colour of the brand — used for buttons, highlights, icons, gradient text,
borders, glows and accents — NOT as big dark page backgrounds.
- Hero: LIGHT (white → pale blue gradient with soft blue glow blobs and a faint grid), navy headline
  with blue gradient highlight words.
- NO full dark/navy sections anywhere except: (a) the thin top announcement bar may be blue/navy,
  (b) the final CTA band may be a vibrant blue gradient (#167DC0 → #0B629C) card with rounded corners
  inside a light section, (c) footer may be light (#F5F9FD) or deep navy — choose light-tinted footer.
- "Why Sherdil" section: light background, white cards with blue icon tiles, not navy glass.
- Generous whitespace, clean, airy, premium — like a top SaaS/edtech site in light mode.

### Motion
Scroll-reveal (IntersectionObserver, respect `prefers-reduced-motion`), animated stat counters,
infinite logo marquee (pause on hover), live countdown timer, tab filtering for courses,
testimonial slider (simple, vanilla), FAQ accordion, sticky header that compacts + gets a shadow on scroll,
mobile hamburger menu with slide-in panel.

## Available real assets (`assets/img/live/`) — USE THEM
- Logo: `academylogo-small.webp` (also `logo.webp`)
- Instructors: `M-Usman-Khan.webp`, `Nausherwan-Khan-Adil.webp`
- Course thumbs: `AWS-3in1-300x169.webp`, `Azure-2in1-300x169.webp`, `DevOps-Engineer-300x169.webp`
- Category images: `cloud-computing-1.webp`, `cloud-specialty-1.webp`, `devops-1.webp`, `Mentorship-program-1.webp`, `lms-1.webp`
- Campus/brand photos: `sherdil.webp`, `sherdil1.webp`, `sherdilit.webp`, `hero-bg.webp`, `sherdil-og-1200x630-1.jpg`
- Partner logos: `pasha.webp`, `comptia-authorize.webp`, `ALIBABA-CLOUD-ACADEMY.webp`, `garranto-malaysia-logo-150x150-1.webp`, `Sharjah-1.jpeg`
- Client logos: `cms, codecreator, codup, core-technologies, corvit, datbeavers, epay, gurus, jared-james, logiunlimited, smiles, speedy, vaporvm, viftech, vital-soft, wallsoft, xynd-tech` (.webp)
Look at these images before designing so the composition fits them.

## Images to generate
If you have an image-generation tool, generate and save to `assets/img/`:
1. `hero-visual.webp` — a premium 3D-style illustration: glowing blue cloud infrastructure / server
   nodes / network lines on a PURE WHITE background (no fake checkerboard transparency, no dark vignette) so it blends into a light hero, brand blues, no text, no logos of AWS etc.
2. `cta-bg.webp` — abstract blue gradient mesh with subtle network lines, wide 1920x600.
3. `avatar-1..6.webp` — placeholder professional headshots of young Pakistani IT professionals (mixed
   gender), neutral backgrounds, for alumni success-story cards (clearly placeholders, client will replace).
If you cannot generate images, build the hero visual with inline SVG/CSS (floating glass cards, orbiting
cloud-provider badges drawn as simple text pills, network lines) and use initials-avatars for alumni.
Never use real company logos of AWS/Azure/GCP as images — use text pills like "AWS", "Azure", "GCP", "Alibaba Cloud".

## Page sections (in order)
1. **Top announcement bar** (navy, small): red pulsing "LIVE" dot · "AWS 3-in-1 Batch #63 starts 05 Dec — limited seats" · link "Reserve seat →" · right side phone +92 331 8367709 and email training@sherdil.org.
2. **Header**: logo; nav — Home, Courses (dropdown: All Courses, Upcoming Batches, Cloud Computing, DevOps, Cloud Specialty), Programs (dropdown: Co-Learning Space, Sherdil E-Learning, Free Career Consultation), Sponsorship, Success Stories, About, Contact; right: "Student Portal" ghost link + primary "Enroll Now" pill button.
3. **Hero** (LIGHT: white→pale-blue gradient, soft blue glow blobs + faint grid): eyebrow pill "🇵🇰 Pakistan's First Multi-Cloud Academy · Since 2017"; H1 "From Zero to **Cloud Engineer**" style headline (gradient highlight on key words) — subline: "Master AWS, Azure, GCP & DevOps with hands-on labs, certified instructors and career support — online & on-campus in Karachi."; CTAs "Explore Courses" (primary) + "Free Career Consultation" (glass/secondary) + small WhatsApp link; mini trust row: stacked avatars + "10,000+ professionals trained" + ★ 4.9 rating. Right side: hero visual with floating glass cards ("Next batch: AWS 3-in-1 · 05 Dec", "700+ certified", provider pills AWS/Azure/GCP/Alibaba orbiting).
4. **Partner marquee** — "Authorized & trusted partners": P@SHA, CompTIA, Alibaba Cloud Academy, Garranto Malaysia, Sharjah SRTIP (logos grayscale → color on hover).
5. **Stats band** (animated counters): 9+ Years · 10,000+ Students Trained · 700+ Certified Professionals · 5,000+ Lab Hours · 63+ Batches · 24 Countries.
6. **Next batch spotlight** (iSkills "signature program" pattern): left — badge "Signature Program", title "AWS 3-in-1 (Cloud Practitioner + Solutions Architect + SysOps) — Batch #63", feature chips (Live Online · Weekends · Hands-on Labs · Certification Prep · Recordings · Career Support), price "PKR 90,000", CTAs "Enroll Now" + "Download Syllabus" + "Ask on WhatsApp"; right — big live **countdown** to 2026-12-05 09:00 PKT (days/hrs/mins/secs) and "Only X seats left" bar in red accent.
7. **Career paths / courses** — heading "Choose Your Cloud Career Path"; filter tabs: All · Cloud Computing · DevOps · Cloud Specialty · E-Learning; course cards (image, category tag, price pill, title, instructor avatar + name, meta chips: duration, mode, start date, level; buttons "View Course →" + WhatsApp icon button). Include ~6 cards: AWS 3-in-1 (Batch #63, 05 Dec 2026, Online, PKR 90,000), Azure 2-in-1 (Batch #25, 16 Jan 2027, Online, PKR 90,000), Sherdil Certified DevOps Engineer (Coming soon), GCP Associate Cloud Engineer, Alibaba Cloud Certified Associate, Kubernetes (CKA) — last three use category images & "Upcoming" labels. "View all courses" button.
8. **Learning journey** — 4-step horizontal timeline with connecting line: Learn (live classes) → Practice (5,000+ hrs labs) → Certify (exam prep) → Get Hired (career support & hiring partners).
9. **Alumni success stories** — heading "Our Alumni Now Work At"; marquee of employer names (Systems Limited, Arbisoft, HBL, Telenor, + more as text); grid/slider of story cards: photo/avatar, name, "Role @ Company", course taken, short quote, "Read story". Use placeholder names marked in an HTML comment as placeholders.
10. **Why Sherdil** (light section, white cards) — 6 glass feature cards with inline SVG icons: Multi-cloud expertise (only Alibaba Cloud authorized partner in PK), Hands-on labs, Certified instructors, Career & placement support, Online + on-campus, Corporate training. Plus a photo collage using `sherdil.webp`/`sherdil1.webp`/`sherdilit.webp`.
11. **Training solutions** — For individuals / For corporates / 1:1 mentorship — 3 cards with CTA.
12. **Testimonials slider** — Zeenat Kamran, Adeel Khan, Syed Fahim (praise for hands-on teaching, AWS & DevOps); star ratings, quote marks, course tag.
13. **Instructors** — M. Usman Khan (Managing Director / Multi-Cloud Trainer), Nausherwan Khan Adil (AWS Instructor) with LinkedIn buttons; room for more.
14. **Clients marquee** — "Companies that trust our corporate training" — the 17 client logos.
15. **FAQ accordion** (left) + **Lead form** (right): "Not sure which cloud path fits you?" — Name, WhatsApp number, Experience level (Beginner/Intermediate/Advanced), Interested in (AWS/Azure/GCP/DevOps/Not sure) → "Get My Free Career Plan". FAQs: Do I need prior IT experience? Are classes online or on-campus? Will I get a certificate? Do you help with jobs? What are the payment options? Are sessions recorded?
16. **Final CTA band** (cta gradient bg): "Your cloud career starts this week." + "Enroll Now" + "Talk to an Advisor".
17. **Footer** (light tinted #F5F9FD, navy text): logo + blurb + socials (Facebook, YouTube, Instagram, LinkedIn, WhatsApp — inline SVG icons); columns Courses / Quick Links (About, Clients, Case Studies, Updates, Contact) / Support (FAQs, Privacy Policy, Student Terms) / Contact (A-570, Block J, North Nazimabad, Karachi 74700 · +92 331 8367709 · +92 332 2278144 · training@sherdil.org); bottom bar "© 2026 Sherdil IT Academy".
18. **Floating WhatsApp button** (bottom-right, pulse) linking `https://wa.me/923318367709`.

## Quality bar
- Fully responsive (360px, 768px, 1024px, 1440px). No horizontal scroll on mobile.
- Accessible: semantic landmarks, alt text, focus states, aria on tabs/accordion/menu, contrast AA.
- Lightweight: no external JS libs; only Google Fonts as external dependency. Lazy-load images.
- Use `<!-- SECTION: name -->` comments around each section (helps WP conversion later).
- Open the result mentally at each breakpoint and polish spacing/alignment. It must look genuinely premium.

When done, print a short summary: files created, images generated (or fallbacks used), and anything unfinished.
