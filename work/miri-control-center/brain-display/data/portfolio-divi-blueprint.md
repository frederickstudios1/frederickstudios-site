# Portfolio "Projects" Layout — Divi 5 Blueprint
Date: 2026-09-27. Brad's lock: portfolio pages on frederickstudios.com are
WordPress + Divi 5 — no hand-coded pages. Adrian's Divi-first philosophy.
Standing law: never hand-edit Divi 5 post_content — everything through the
Visual Builder or the official import UIs.

## Why a blueprint, not a hand-made import file
Divi 5 block markup must not be hand-written: wrong attribute paths are
silently ignored, and a page only renders as Divi with the `_et_pb_use_builder`
post-meta the builder itself sets (confirmed against live Divi 5 references,
Sept 2026; our own Divi 5 deep dive says the same — "the only legitimate
writers are the Visual Builder, the official import UIs, or a validated
serializer"). So this layout is authored ONCE in the Visual Builder and saved
to the Divi Library as the single reusable source of truth. Every project page
applies it; per-project content is filled in the builder. Nothing here is a
fabricated import file.

## The reusable layout: "FS Project Showcase"
Type: Divi Library → Layout. Built once, applied to every project page.

### Section 1 — Hero
- Row, 1 column.
- Text module (eyebrow): company name, e.g. "PETAL PUSHERS". Style: small,
  letter-spaced, accent color (bind to the FS design system's accent variable
  once the starter pack is imported).
- Heading module (H1): project title, e.g. "Petal Pushers — Brand Identity
  & Website". Bind heading typography to the FS heading preset.

### Section 2 — Description
- Row, 1 column (max-width ~800px, centered).
- Text module: the project description (2–3 sentences, Adrian's voice).

### Section 2b — The business (Brad, 2026-09-28)
- Row, 1 column (max-width ~800px, centered), directly under Section 2.
- Text module: the business description — what the client's business is
  (e.g. "Petal Pushers is a flower delivery business offering cheerful
  subscriptions in three clear pricing tiers."). Omitted when a project
  has no business description yet.

### Section 3 — Gallery
- Row, 1 column.
- Gallery module (Divi 5 native Gallery): project images, grid layout.
  Per project: Gallery module → Images → replace with the project's images.
  Keep aspect ratios consistent; WebP where possible.

### Section 4 — Site link (CONDITIONAL: include only when the project has a live siteUrl)
- Row, 1 column, centered.
- Button module: "Visit the live site →". Link = project siteUrl, opens in
  new tab. Bind to the FS button preset.

### Section 5 — Client feedback (CONDITIONAL: include only when feedback exists)
- Row, 1 column.
- One Testimonial module per quote (quote + author), or a Slider module with
  one Slide per quote when there are 3+. Never invent quotes — only feedback
  the client actually gave.

### Section 6 — CTA
- Row, 2 columns.
- Button 1: "See all work" → /work/
- Button 2: "Start your project" → /contact/
- Bind both to FS button presets.

## Per-project page procedure (Adrian, in the Visual Builder)
1. Pages → Add New → "Use Divi Builder" → "Choose a Premade Layout" →
   Your Saved Layouts → **FS Project Showcase** → Use This Layout.
2. Fill per-project content: hero eyebrow (company), H1 (project title),
   description text, business description (Section 2b), gallery images,
   site-link button URL, testimonial quotes.
3. Delete Section 4 when there is no live site. Delete Section 5 when there
   is no feedback yet.
4. Page settings: title = project title; slug = `work/<slug>/` (child of the
   Work page); featured image = project thumbnail.
5. **Save as DRAFT.** Brad previews the draft, approves, and only then does
   it publish. Production is never touched without his explicit approval.

## Data contract (Brad, 2026-09-28) — one source of truth
`data/website-builds.json` is the single source of truth for both the
Control Center gallery AND the future frederickstudios.com project pages.
Every build carries:

| JSON field          | Website page use                                      |
|---------------------|-------------------------------------------------------|
| `thumbnail`         | Featured image + card art                             |
| `title`             | H1 (Section 1)                                        |
| `company`           | Eyebrow (Section 1)                                   |
| `description`       | Project description (Section 2)                       |
| `businessDescription` | "The business" text module (Section 2b)             |
| `images[]` (src + label) | Gallery module (Section 3)                      |
| `siteUrl`           | "Visit the live site" button (Section 4, conditional) |
| `feedback[]` (quote + by) | Testimonial modules (Section 5, conditional)    |
| `slug`              | Page URL `work/<slug>/`                               |

The Control Center's SHARE TO WEBSITE staging queue carries all of these
fields per staged project — on Brad's go, Adrian fills the FS Project
Showcase layout from the staged copy. Nothing is re-typed.

## Homepage "Work we're proud of" section
Also Divi — part of the same approval gate:
1. Edit the homepage in the Visual Builder (staging first per standing law;
   the homepage edit ships to production only on Brad's go).
2. Add a Section titled "WORK WE'RE PROUD OF": Heading module + a row of
   Blurb modules — one per shared project. Each blurb: image = project
   thumbnail (regenerate at the card size the design calls for), title =
   project title, content = company name, link = the portfolio page URL.
3. Clicking a blurb highlights it and goes to the portfolio page (Divi link
   settings on the blurb).
4. The Control Center's share flow generates the teaser content
   (thumbnail, title, company, URL) per project so this step is fill-in,
   not design work.

## The /work/ index
frederickstudios.com/work/ lists every portfolio entry. When a new project
publishes, its teaser blurb is added to /work/ in the same VB session
(same blurb pattern as the homepage section).

## Future upgrade path (not now)
Theme Builder template assigned to a "project" custom post type, with custom
fields feeding the layout via Dynamic Content. Requires CPT registration
(code on production) — bigger approval surface. The Library-layout workflow
above is the Divi-native path with zero code; revisit only if project volume
justifies it.
