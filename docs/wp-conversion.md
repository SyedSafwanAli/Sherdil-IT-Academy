# Sherdil IT Academy: static site to WordPress (custom theme) map

The static site is built so each piece maps to one WordPress template. No page builder.

## Build (static, today)

```
node tools/site/build.mjs                       # all inner pages, sitemap.xml, robots.txt, homepage course grid + SEO
python tools/v12/make_banners_simple.py <id>    # course banner images (assets/v13/courses/<id>.webp)
python tools/site/import_courses.py             # re-import full course details from academy.sherdil.org
                                                # (curriculum, prerequisites, fee table, PDF outline, preview video)
```

* Content: `src/site/data.mjs` (single source, all facts from academy.sherdil.org).
* Page bodies: `src/site/pages.mjs`. Components: `src/site/lib.mjs`.
* Chrome (top bar, header, footer, icon sprite) is copied from `index.html`, so a nav change there reaches every page.
* Styles: `assets/css/designs/v13.css` (approved design) + `v13-pages.css` (inner pages).
  Scripts: `v13.js` + `v13-pages.js`. Both are framework-free.

## URLs

Every page is `/<slug>/`, which is the same permalink the current WordPress site uses
(`/about-us/`, `/courses/aws-3in1-course-outline/`, `/course-category/devops-courses/`...).
Moving to WordPress keeps every URL, so no redirects and no lost rankings.

## Template map

| Static source | WordPress |
|---|---|
| top bar + header in `index.html` | `header.php` (menus via `wp_nav_menu`, locations `primary`, `topbar`) |
| footer + WhatsApp button | `footer.php` (menu location `footer`) |
| icon sprite `<svg>` | `parts/sprite.php`, included in `header.php` |
| `pageHero()` | `parts/page-hero.php` (title, lead, breadcrumbs) |
| `courseCard()` | `parts/course-card.php` |
| `faqBlock()` | `parts/faq.php` |
| `leadForm()` | Contact Form 7 / Fluent Forms with the same markup (`form.lead`) |
| homepage | `front-page.php` |
| `courses/` | `archive-course.php` |
| `course-category/*` | `taxonomy-course_category.php` |
| `courses/<slug>/` | `single-course.php` |
| other pages | `page-<slug>.php` |
| `sherdil-updates/` | `home.php` + `single.php` (normal posts) |
| `404.html` | `404.php` |

## Content types (ACF)

* **course** (CPT, taxonomy `course_category`: upcoming, cloud, devops, specialty):
  title, short title, provider, banner, price, lump sum, instalment plans (repeater), offer,
  start date, schedule, duration, mode, certifications (repeater), prerequisites, audience,
  includes, notes, curriculum (repeater: module + topics), "book by email" flag.
* **instructor**: photo, role, LinkedIn.
* **success_story**: story number, name, certification, month, certificate image.
* **testimonial**: name, course, quote, video (reel).
* **client**: logo, region. **case_study**: icon, challenge, solution. **album**: year + gallery.
* **faq**: question, answer, group.

## SEO already in place (keep it in WordPress)

* One `<h1>` per page, unique `<title>` and meta description, canonical URL.
* Open Graph + Twitter cards (course pages use their banner as the share image).
* JSON-LD: `EducationalOrganization` (every page), `WebSite`, `WebPage`, `BreadcrumbList`,
  `Course` + `CourseInstance` + `Offer` (course pages), `ItemList` (listings), `FAQPage`, `Blog`.
* `sitemap.xml` + `robots.txt`, breadcrumbs on every inner page, descriptive `alt` text,
  lazy-loaded images with width/height (no layout shift).
* In WordPress: Rank Math or Yoast for titles/meta/sitemaps, and set the canonical base
  (`SITE.url` in `data.mjs`) to the real domain at go-live.

## Before go-live

* `SITE.url` in `src/site/data.mjs` is the Vercel preview domain; change it to the final domain.
* Forms currently open WhatsApp with the filled details; WordPress should post to a real form handler.
* Blog posts link to the articles on academy.sherdil.org until they are migrated.

## Forms (SMTP)

Every form is `form.lead` with `method="post"`, `data-endpoint` (empty today) and these field names:
`name`, `email`, `phone`, `city`, `team`, `subject`, `interest`, `level`, `goal`, `message`, `consent`,
plus hidden `form_subject`, `page_url` and the honeypot `website` (must stay empty).

* WordPress: build the same fields in Contact Form 7 or Fluent Forms (keep the markup/classes), send with
  **WP Mail SMTP** (Gmail app password or a transactional mail service), and point `data-endpoint` at the plugin.
* Until a backend exists, `SITE.formEndpoint` is empty and submitting opens an email draft to training@sherdil.org.
* UI states already built: required/invalid fields, consent checkbox, error banner, loading spinner, success card.
