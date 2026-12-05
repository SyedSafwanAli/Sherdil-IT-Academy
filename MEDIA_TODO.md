# Media and content the client needs to supply

Everything below currently uses a clearly marked placeholder. Swapping one in needs no design change.

## Video (highest impact on trust)
| Needed | Used in | Spec | Current placeholder |
|---|---|---|---|
| **Real classroom footage**, 6–10 s, no talking needed | Hero video card | Landscape, ideally 1920×1080 or 1080×864 (5:4). Steady shots of a live class or lab. Will be cut into a muted seamless loop under 3 MB | `assets/video/hero-loop.*`: pan/zoom over 5 real lab photos |
| **Campus tour / class highlights**, 60–120 s | "Inside the academy" | Upload to YouTube and send the video ID. It plays via a privacy-friendly YouTube embed (`data-lb="youtube" data-yt="ID"`) | `assets/video/academy-highlights.*`: pan/zoom over 6 real event photos |
| **Student video testimonials**, 30–60 s each, vertical 9:16 | Success-stories reel (8 cards) + Azhar Niaz featured card | Phone video is fine: face to camera, good light, name and cert said on camera. Upload to YouTube (Shorts OK) and send IDs | Each card opens the student's **certificate** instead |

## Photos
| Needed | Used in | Notes |
|---|---|---|
| Portraits of **Muhammad Bin Mehmood, Nida Shehbaz, Areeba Farhan, Gul Fatima, Kamil Mansoor, Muhammad Uzair, Muhammad Farhan Khan** | Instructors grid ("Also teaching" text today) and course cards | Any clear head-and-shoulders photo; we will enhance them to match the other 6 |
| Recent campus photos (2025–26): classroom, lab, reception | About collage, campus card, co-learning tile | Current photos are from 2017–2024 |
| Reviewer photos (optional) | Reviews masonry | Only with each student's permission; initials are used today |

## Content and links to confirm
| Item | Where | Status |
|---|---|---|
| **Google Business Profile link + rating** | Reviews header, hero trust row | Not shown. The brief suggested "4.9 rating" and a Google badge, but we have no verified source, so we left them out. Send the profile URL and we'll add the real rating |
| "**70% certified**" stat from the brief | Stats strip | Not used; our verified figure is **700+ certified**. Confirm a pass-rate figure if you want one shown |
| Instructor **LinkedIn URLs** and certifications | Instructor cards | Not shown until supplied |
| Students' **current employers** | Success-story cards | The brief asks for "company"; we have certification names only |
| Student Portal URL | Navbar | Links to `#` |
| Facebook / Instagram / LinkedIn URLs | Footer | Only YouTube and WhatsApp are linked (verified) |
| Azhar Niaz's full story text | Featured story | Short verified line used |
| "Pakistan's **first** multi-cloud academy" claim | H1, footer | Used as on the current live site; confirm wording |
| Official provider logos (AWS, Azure, GCP, Alibaba) | Hero trust row | Shown as plain-text wordmarks; replace with official partner-badge artwork if your partnership terms allow |

## Optional: 3D hero loop
`tools/blender/hero_multicloud.py` renders an abstract multi-cloud loop (glass clouds + orbiting nodes, 7 s, 1080p).
- **Blender:** it needs Blender 4.x, which is not installed on this machine.
- **Status:** the script has **not been run or tested**.
- **When to use it:** only if no real footage is available. We recommend real footage instead.
