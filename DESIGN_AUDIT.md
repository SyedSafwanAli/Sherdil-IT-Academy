# Sherdil IT Academy homepage: design audit (v6 → v7)

Before/after screenshots are in `docs/screenshots/before/` and `docs/screenshots/after/` (1440 px and 390 px, full page plus one image per section).
The previous build is archived in `_archive/` as `index-v6.html`, `main-v6.css` and `main-v6.js`.

## 1. What was wrong (audit of v6)

### Site-wide "AI template" tells
| # | Issue | Where |
|---|---|---|
| 1 | A pill eyebrow label (icon + uppercase text on a tinted pill) above almost every heading | 11 of 13 sections |
| 2 | A gradient or coloured "highlight word" in nearly every H2 | 10 headings |
| 3 | Glows, radial gradients, glass blur, floating and orbiting animations everywhere | Hero, orbit, ecosystem, cards |
| 4 | The same rhythm repeated: centred heading, sub-paragraph, then a card grid | 7 sections |
| 5 | Too many micro-elements: stat chips, coloured icon circles, tag pills, "Upgrade your skills" kickers, a trust bar of 5 chips | Hero, courses, program, strip |
| 6 | Dark and light sections switched at random (dark hero, light, dark band, light, dark testimonials, light, dark footer) | Whole page |
| 7 | Body text 15.5 px, with small text down to 11–12 px; spacing values not on a grid | Whole page |
| 8 | Three typefaces' worth of weights in one family (Plus Jakarta 400–800), with no display/body contrast | Typography |

### Section by section
| Section | Problems found |
|---|---|
| Top bar | A second navigation layer (social icons, phone, portal, a live-update ticker) competing with the header |
| Navbar | Icon before every link, active pill, two CTAs |
| Hero | Mesh-gradient grid background, 4 bento cards, a floating avatar stack, 5 coloured cloud chips; a stock-looking AI image as the main visual |
| Stat strip | 5 icon + text chips with no hierarchy, duplicating the hero stats |
| Success stories | Small round avatars in a list, a wall of 18 tiny faces, certificate thumbnail; the featured card was crowded |
| AWS program | 4 coloured icon tiles, an instructor card, a gradient enrol band and a countdown all in one section, so the price and CTA were lost |
| Courses | A carousel with arrows hid most batches; card images were dark, low-resolution AI renders that were inconsistently cropped and duplicated (DevOps image reused for Golden #20); 5 coloured "fact" tiles per card |
| Instructors | 6 tiny circular avatars scattered on an orbit diagram (decorative, not readable) |
| Testimonials | A dark auto-scrolling marquee: hard to read, no pause on mobile, motion that never stops |
| About / Journey | Two separate sections with blob-shaped photo masks, a dotted pattern, badge circles, and a timeline tucked inside a card |
| Ecosystem | A hub-and-spoke circle diagram with connector lines that broke on tablet |
| FAQ | A gradient header card plus a "still have questions" gradient band |
| Contact | 5 fields plus a textarea, a dark office card and 3 coloured channel cards |
| Footer | A gradient CTA image band plus a 4-column footer, with no clear single action |
| Media | No video at all; real academy photos were only used in small decorative crops |

## 2. Design system (v7)
All tokens are in `:root` at the top of `assets/css/main.css`.

- **Colour:** one navy `#0A1628`, used for exactly **3 bands**: hero, "Inside the academy", and CTA + footer. Everything else is white or off-white `#F7F8FA`.
  - **Blue:** brand blue `#167DC0` is used for decoration only. `#1268A3` is used for CTAs and links (5.6:1 with white).
  - **Amber:** `#F5A524` is used only for urgency: the "Enrolment open" badge and the hero notice dot.
  - **Gradients:** none.
- **Type:**
  - **Fonts:** General Sans (display, Fontshare) for headings; Inter for body.
  - **Sizes:** body 17 px with line-height 1.6. H1 is 72 px on desktop (clamped down to 44 px) with tight tracking.
  - **Highlight:** exactly **one** highlighted word on the whole page ("multi-cloud" in the H1).
- **Spacing:** 8 px grid tokens (`--s1`…`--s10`). Sections use 120 px padding on desktop and 72 px on mobile, with a 1200 px max width.
- **Shape:** 12 px card radius (16 px for large media). Only buttons, tabs and badges are pills. One single-layer shadow token, used on hover and dropdowns only.
- **Eyebrows:** 3 total (Success stories, Upcoming batches, Since 2017), in plain small caps with no pill.
- **Icons:** one set (Lucide, inline sprite) at a 1.5 px stroke, with no coloured circles behind them.
- **Motion:**
  - **Fade-up:** 16 px over 400 ms, once per element.
  - **Hover:** a 4 px lift on course cards.
  - **Counters:** the stats count up once, when they scroll into view.
  - **Removed:** all `prefers-reduced-motion` users get no motion. There are no floating, glowing or orbiting animations and no marquees.

## 3. What changed, section by section
| # | Section | v7 solution | Layout rhythm |
|---|---|---|---|
| 1 | Navbar | White, sticky, blurs on scroll; text links, 2 dropdowns, one "Enroll Now" CTA; top bar removed | — |
| 2 | Hero (navy) | Left: notice link, H1, subtext, 2 CTAs, trust line plus grayscale platform wordmarks. Right: rounded 5:4 **video card** looping real Sherdil lab photos (`hero-loop`) | Split 1 : 1 |
| 3 | Stats | One calm row of 4 numbers and labels with hairline dividers and no chips; numbers count up | Full-width row |
| 4 | Success stories | Large featured story left (Azhar Niaz), horizontal **9:16 reel** right (8 alumni); each opens a lightbox (certificate now, video when supplied) | Left-heading split, then 1 : 2 |
| 5 | Featured batch | One clean split card: instructor portrait, amber "Enrolment open", 3 cert badges, 4 facts, countdown, one CTA plus an outline link | Single card |
| 6 | Courses | 3-column grid with **all 9 batches visible**, filter tabs right-aligned. Each card: 16:9 image, provider tag, title, 3 meta, trainer, price, "View program". Equal heights, hover lift; becomes a swipe row on mobile | Grid 3 |
| 7 | Instructors | 4:5 portrait cards; the lead instructor gets a 2×2 card with a bio; "Also teaching" tile fills the grid | Asymmetric grid 5 |
| 8 | Inside the academy (navy, new) | Copy and 3 facts left, large 16:9 video with a play button right; opens a highlights reel in the lightbox | Split 1 : 1.6 |
| 9 | Student reviews | Light masonry of 9 real reviews with stars and initials (no dark carousel); swipe row on mobile | Masonry |
| 10 | About + Journey | Merged. Real 3-photo collage left; story, partners (grayscale) right; horizontal milestone line 2017 → 2024 below | Split, then full-width timeline |
| 11 | Ecosystem | Bento: Live training (wide, tinted), E-Learning, Sponsorship, Career support, Community, and a full-width Co-learning photo tile | Bento |
| 12 | FAQ | Two columns: sticky heading, WhatsApp CTA and phone left; accordion right (one open at a time) | Split 1 : 1.5 |
| 13 | Contact | 4 fields (name, WhatsApp, interest, level) with inline validation; campus card with photo, address, directions and contacts | Split 1.2 : 1 |
| 14 | CTA + footer (navy) | One bold CTA band, then a clean 4-column footer | — |

"Centred heading + 3 cards" now appears **zero** times. Every section has its own layout.

## 4. Media produced
- `assets/courses/*.webp`: 7 course images (aws, azure, gcp, alibaba, devops, multicloud, foundations).
  - **Style:** one art direction (clay isometric on a light brand gradient, no text or logos).
  - **Files:** 1600×900 plus an 800×450 `srcset` variant, all 15–32 KB.
  - **Made with:** Codex image generation; brief in `docs/brief-v7-images.md`.
- `assets/img/team-hd/*.webp`: 6 instructor portraits at 4:5 (800×1000).
  - Enhanced from the real 520 px photos with identity preserved, on a consistent light studio background.
- `assets/video/hero-loop.{webm,mp4}` and `academy-highlights.{webm,mp4}`, plus JPG posters.
  - **Source:** built from **real Sherdil photos** with slow pan/zoom and crossfades by `tools/make_loops.py`.
  - **Size and encoding:** 1.3–1.9 MB each, H.264 + VP9, seamless loops.
  - **Why real photos:** we chose this over an abstract 3D loop because "real footage" is the trust goal.
- `tools/blender/hero_multicloud.py` + `encode_frames.py`: the optional abstract 3D fallback (glass clouds + orbiting nodes, 7 s seamless, 1080p) plus its encoder. **Not run: Blender is not installed on this machine.** See MEDIA_TODO.md.

## 5. QA results (Playwright + headless Chrome)
- **Horizontal scroll:** none at 390, 768 and 1440 (`scrollWidth == viewport`).
- **Console:** 0 errors and 0 failed requests.
- **Headings:** one `<h1>`, then H2s in order; every image has `alt` (decorative ones are empty).
- **Functional checks, all passing:**
  - Filter tabs: Azure shows 1 card, Multi-Cloud shows 4; arrow keys work.
  - Lightbox: opens and closes, and Escape returns focus.
  - Videos:
    - The hero video lazy-loads, plays only while on screen, and shows only the poster under reduced motion or Save-Data.
    - The highlights video plays in the lightbox.
    - The MP4 and WebM files both decode.
  - Countdown ticks.
  - Form validation focuses the first invalid field; a valid form shows the success message.
  - Mobile menu opens and closes.
- **Contrast:** an automated WCAG check over all visible text found 1 failure (the WhatsApp button, 4.31:1), which is now fixed (#0F7A40, 5.4:1). 0 failures remain.
- **Page length:** desktop 12,975 px; mobile went from 20,098 px to 17,236 px despite adding 2 sections.
- **Lighthouse: not run.** The CLI isn't installed and needs a package download. Run it from Chrome DevTools → Lighthouse (mobile) at `http://localhost/Sherdil-IT-Academy/`.
  - **Expected risks for Performance ≥ 90:** two third-party font CSS files (Fontshare + Google) and the hero video.
  - **Mitigations already in place:** the poster is preloaded, video sources only attach when visible, images are lazy-loaded with explicit sizes, and there is no JS framework.

---

## 6. v8: dark premium revision (client feedback: "v7 is too simple")
The client picked a **dark premium look** (Vercel/Linear style), a **bold hero**, **more detail on cards** and **more motion**. The v7 files are archived as `_archive/index-v7.html`, `main-v7.css` and `main-v7.js`. Layout and content are unchanged from v7. What changed:

- **Tokens:** the dark palette lives in `:root`: page `#050B16`, cards `#0B1628`, hairline borders, headings in a white→grey gradient. The primary CTA is Sherdil light blue `#4FB3F0` with navy text (8.9:1).
- **Hero:** full-screen **video background** (`hero-wide.*`, real lab photos, 1.2–1.5 MB) under a navy overlay and a faint grid. Two glass cards sit on the right:
  - **Batch card:** live countdown for Batch #63.
  - **Alumni card:** real alumni faces plus a "Recently certified" ticker.
- **Client logos:** 15 client logos scroll in a marquee across the bottom of the hero. White versions were made by `tools/mono_logos.py`.
- **Cards:**
  - **Courses:** each card has a provider-coloured top line and dot (AWS orange, Azure blue, GCP green, DevOps violet…) and an "included" row (lab account, recordings, certificate). The image zooms on hover and the card lifts.
  - **Success stories:** a vendor badge on each story card.
  - **Stats:** an icon in each stat tile.
- **Motion:**
  - **Spotlight:** a glow follows the cursor on cards.
  - **Animated borders:** a gradient border rotates around the featured batch and the CTA band.
  - **Reveals:** sections fade up out of a light blur.
  - **Timeline:** the milestone line draws itself on scroll.
  - **Play button:** a pulsing ring around it.
  - All of it is switched off under `prefers-reduced-motion`.
- **Course art:** re-rendered by Codex on a dark navy background, in the same style (`assets/courses/src-dark/`, 21–40 KB WebP).
- **QA:** 0 console errors, no horizontal scroll at 390/768/1440 and 0 WCAG contrast failures. The contrast check now composites translucent layers. All functional checks pass again.
