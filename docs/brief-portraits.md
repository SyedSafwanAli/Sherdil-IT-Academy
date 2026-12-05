# Brief: Enhance REAL student portraits (Sherdil IT Academy)

You are ONLY producing images. Do not edit HTML/CSS/JS.

`assets/img/people-src/` contains 27 low-resolution face crops of REAL Sherdil IT Academy alumni (cut out of
their success-story graphics). They look blurry, small and inconsistent on the website.

For EACH file, use your image generation / image editing tool with that file as the input/reference image and
create an enhanced professional headshot. Save to `assets/img/people-hd/<same-name>.png`.

## Hard rules (these are real people)
- PRESERVE IDENTITY EXACTLY: same face shape, eyes, nose, beard/moustache, hairline, glasses, skin tone, age.
  Do not beautify, slim, de-age, change expression or ethnicity. It must be clearly the same person.
- Keep their real clothing style (you may tidy it), do not invent suits for people in t-shirts.
- Remove the circular crop artefacts / white corners / partial text from the source.

## Output style (consistent across all 27)
- Square 800x800, head-and-shoulders, centred, eyes ~40% from top.
- Clean studio background: smooth gradient from #0B629C (bottom) to #167DC0 (top) with very soft vignette.
- Soft professional key light, natural skin texture (no plastic smoothing), sharp eyes, realistic.
- Upscaled, denoised, sharpened — looks like a real LinkedIn photo taken by a photographer.

## Special
- `azhar-niaz-lg.png` → ALSO produce `azhar-niaz-portrait.png` at 900x1125 (4:5), waist-up framing with a bit
  more headroom, same background — used as a large featured photo.

If a file's source is too degraded to keep identity reliably, still enhance it conservatively (upscale +
clean background only) rather than inventing features. At the end list every output file and anything skipped.
