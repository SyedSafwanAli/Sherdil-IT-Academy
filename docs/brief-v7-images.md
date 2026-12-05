# Brief v7: course featured images + instructor portraits (Sherdil IT Academy)

You are ONLY producing images with your image generation / editing tool. Do NOT edit HTML/CSS/JS.
Save PNGs exactly at the paths below. Work through the list in order; at the end list every file written and anything skipped.

## A) Course featured images — 7 images, ONE consistent art direction
Output: `assets/courses/src/<slug>.png`, landscape 16:9 (1600x900 or the closest your tool supports, will be resized later).

Shared style (identical across all 7 — they sit side by side in a grid):
- Clean 3D isometric clay render (matte clay / soft plastic material, slightly rounded bevels), like a premium product illustration.
- Background: smooth soft gradient, very light: #F4F8FC (top-left) to #DCEAF7 (bottom-right). No patterns, no texture, no vignette.
- Soft global illumination, one soft key light from top-left, gentle contact shadows on the ground. No glow, no neon, no lens flare, no bloom, no holograms.
- Palette: navy #0A1628, Sherdil blue #167DC0, light blue #4FB3F0, white, plus ONE accent per course (below).
- Subject centered-left, occupying ~45% of the frame width; generous empty space on the right third.
- Camera: same isometric angle (~30°) and same scale for every image.
- ABSOLUTELY NO text, letters, numbers, logos or brand marks anywhere in the image.

Per course:
1. `aws` — a stack of 3 rounded server blocks with a soft clay cloud resting on top; accent: orange #FF9900 on the cloud edge and small status lights.
2. `azure` — a network of 5 connected clay cubes on a platform, linked by thin rounded rods; accent: azure blue #0078D4.
3. `gcp` — a mesh of rounded nodes (spheres) connected by rods forming a small triangular network; nodes colored muted red #EA4335, yellow #FBBC04, green #34A853, blue #4285F4 (desaturated clay versions).
4. `alibaba` — a clay cloud with a gateway arch / portal beneath it and a small path of tiles leading in; accent: orange #FF6A00.
5. `devops` — a clay infinity loop (∞ shape, thick rounded tube) with small gear and box shapes travelling along it like a pipeline; accent: purple #7C5CFF.
6. `multicloud` — three clay clouds of different sizes floating at different heights, connected by thin curved lines to a central rounded hub block; accents: orange, blue and green tiny lights on each cloud.
7. `foundations` — (beginners / teens bootcamp) a laptop in clay with a small cloud and three stacked learning blocks beside it; accent: teal #14B8A6.

## B) Instructor portraits — 6 REAL people, preserve identity exactly
Sources (520x520, real photos): `assets/img/team/`
- `Hassan-Ahmed.webp`, `M.Usman-New.webp`, `Muhammad-Saqib-DP.webp`, `Nausherwan-Khan-Adil.webp`, `Rafay-Awan.webp`, `Shahab.webp`

For EACH, use the file as the input/reference image and create `assets/img/team-hd/<same-basename>.png`:
- Portrait 4:5 (e.g. 1024x1280), head-and-upper-torso framing (chest up), eyes ~35% from top, centered, a little headroom.
- PRESERVE IDENTITY EXACTLY: same face, beard, hair, glasses, skin tone, age, expression, same clothing. Do not beautify or slim. Clearly the same person.
- Background: clean seamless light studio grey-blue, flat #E9EEF4 with a very soft lighter area behind the head. No gradient blobs, no vignette.
- Soft natural studio lighting, sharp eyes, natural skin texture (no plastic smoothing), realistic photo — like a professional team page photo.
- If you must extend the body below the crop, keep clothing identical in color and style to the source.
- If a source is too small/degraded to keep identity, do a conservative version (upscale + background swap only).
