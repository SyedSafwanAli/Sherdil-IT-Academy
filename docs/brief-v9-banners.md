# Brief v9: course banners (Sherdil IT Academy)

You are ONLY producing images with your image generation tool. Do NOT edit HTML/CSS/JS.
Save PNGs to `assets/courses/banners/<slug>.png`, landscape **16:9 (e.g. 1536x864)**.

These are the thumbnail banners shown on each course card, like a professional training institute uses
(think AWS/Microsoft training partner course banners). They must look clean, modern, professional, and be
readable at small size (cards are ~390 px wide).

## ONE template for all 7 (they sit side by side, must look like a set)
- **Flat design. NO gradients anywhere**, no glow, no bloom, no 3D clay, no photos of people.
- Background: solid navy **#07294D**. Subtle flat decoration allowed: a few thin light-blue (#167DC0 at low opacity) line
  shapes / dotted grid in one corner — flat, solid colours only.
- Left half: the course title in a heavy geometric sans-serif (like Plus Jakarta Sans ExtraBold / Montserrat ExtraBold):
  line 1 in the course ACCENT colour, line 2 in white. Below it, one short subtitle line in light grey (#C9D6E6).
- Right half: 2–4 flat **hexagon certification badges** (solid accent fill or white fill with accent border) arranged
  in a neat honeycomb, each with short white/navy text as given below. Generic badges only — NOT the official vendor badge artwork, no vendor logos.
- Bottom-left: a small solid accent bar (thin rectangle) under the subtitle.
- Leave the top-left corner (about 260x90 px) EMPTY (the website overlays a category chip there) and the top-right
  corner (about 260x90 px) EMPTY (price chip goes there).
- Text must be spelled EXACTLY as written below. No other text at all.

## The 7 banners
| slug | Title line 1 (accent) | Title line 2 (white) | Subtitle | Accent | Hexagon badges (text) |
|---|---|---|---|---|---|
| `aws-3in1` | AWS | 3-in-1 | Three Associate Certifications | #FF9900 | "Solutions Architect" / "SysOps Administrator" / "Developer" — each with small "ASSOCIATE" under it |
| `azure-2in1` | Azure | 2-in-1 | AZ-104 + AZ-500 | #0078D4 | "AZ-104 Administrator" / "AZ-500 Security Engineer" |
| `gcp-2in1` | Google Cloud | 2-in-1 | Associate + Professional | #34A853 | "Associate Cloud Engineer" / "Professional" |
| `multicloud-golden` | Multi-Cloud | Golden | AWS · Azure · Google Cloud · Alibaba | #4FB3F0 | "AWS" / "Azure" / "Google Cloud" / "Alibaba Cloud" (each hexagon filled in a different flat colour: #FF9900, #0078D4, #34A853, #FF6A00) |
| `multicloud-premium` | Multi-Cloud | Premium | With 1-on-1 Mentorship | #F5B324 | "AWS" / "Azure" / "Google Cloud" / "Alibaba Cloud" (same colours as above) |
| `devops-engineer` | DevOps | Engineer | Linux · Docker · Kubernetes · CI/CD | #8B5CF6 | "Docker" / "Kubernetes" / "CI/CD" |
| `teens-bootcamp` | Cloud | Bootcamp | For Teens · AWS Labs | #14B8A6 | "AWS Labs" / "Welcome Kit" / "Exam Account" |

At the end list every file written and anything skipped. If a title or badge text comes out misspelled, regenerate that image.
