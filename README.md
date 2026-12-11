# PERFEKT Solutions — Website

A single-page website for PERFEKT Solutions, an independent technology studio.
Plain HTML, CSS and JavaScript — no frameworks, no build step. The only
dependency is **GSAP 3.15.1 + ScrollTrigger, self-hosted in `/vendor`**
(used for the motion system only; the page is fully functional and visible
without it).

---

## Files

```
.
├── index.html                      # the page
├── styles.css                      # all styling (design tokens at the top)
├── script.js                       # nav, contact config, GSAP motion system
├── robots.txt                      # crawler rules + sitemap pointer
├── sitemap.xml                     # single-URL sitemap
├── site.webmanifest                # PWA/manifest metadata
├── 404.html                        # custom not-found page (absolute paths)
├── vendor/
│   ├── gsap.min.js                 # GSAP 3.15.1 (self-hosted)
│   └── ScrollTrigger.min.js        # ScrollTrigger 3.15.1 (self-hosted)
├── assets/
│   ├── perfekt-logo(.png|.webp)    # header logo, tight-cropped, 640px
│   ├── perfekt-logo-light(.png|.webp)  # light copy for dark surfaces
│   ├── lisan-mark.png              # the supplied Lisan mark, unmodified
│   ├── og-image(.png|.webp)        # 1200×630 social/Twitter card
│   ├── icon-512.png                # app icon + manifest icon + JSON-LD logo
│   ├── apple-touch-icon.png        # 180×180
│   └── favicon.ico                 # 16/32/48
├── preview/                        # reference screenshots
└── Perfect Solutions Modern Logo.png  # original 1448×1086 asset (reference copy)
```

Open `index.html` in a browser. That is all — no server required.

---

## The logo

The supplied logo (1448 × 1086 PNG, ≈598 KB) contains a faint semi-transparent
halo across the whole canvas, so the artwork's true bounding box is much smaller
than the file. The artwork was **tight-cropped once at the source** (Pillow,
alpha ≥ 16 with a 6px margin) and re-encoded:

- header: `perfekt-logo.png/.webp` — 640 × 524, 154 KB / 72 KB
- dark surfaces: `perfekt-logo-light.png/.webp` — 640 × 526, 136 KB / 73 KB

Both are served via `<picture>` (WebP first, PNG fallback). The original
1448 × 1086 file is preserved unmodified as
`Perfect Solutions Modern Logo.png` in the project root.

Because the crop is now baked into the asset, the old CSS compensation
(absolutely positioned, zoomed/offset image) is gone: `.brand__frame` is a
simple fixed-ratio box and the image fills it with `object-fit: contain`.

The mark is black, so on the dark sections (hero, approach, footer) it would
disappear; there it uses `perfekt-logo-light.png`: the same artwork, recoloured
once — dark ink becomes warm ivory, the red-orange accent keeps its exact
colour. Nothing is redrawn, reproportioned or filtered at runtime.

The **Lisan mark** (`lisan-mark.png`, 320 × 288, transparent) is used exactly
as supplied, placed to the left of the word *Lisan* in the project card.

---

## Design system

| Token | Value | Use |
|---|---|---|
| Warm Ivory | `#F4F2EC` | page and light section backgrounds |
| Near Black | `#17191A` | body text, philosophy section |
| Deep Forest | `#19332F` | hero, approach, footer |
| Vermilion | `#E3482F` | accent marks, index rules, focus rings, scroll bar |
| Muted Stone | `#A9B0AA` | labels and secondary text on dark |
| White | `#FFFFFF` | logo plates, project surface |

- **Typeface:** Manrope (400–800) + Noto Sans Arabic for the word *لِسان*.
- **Type scale:** fluid `clamp()` values only.
- **Layout:** 1280px container, one **12-column grid** (`--gutter` between
  tracks) shared by every section, hairline rules at 14% ink. Headings and
  numbers sit on column 1, supporting text on column 7 — two vertical axes,
  every section splits on the same 50% line.
- **Corners:** square. No glassmorphism, no gradient overlays, no stock imagery.

All tokens live at the top of `styles.css` in `:root`.

---

## Sections

1. **Header** — sticky, compacts on scroll, active-section highlighting, mobile panel.
2. **Hero** — editorial headline with masked line reveal, CTA pair, the mark.
3. **Studio** — positioning copy plus a three-column fact row.
4. **Approach** — the three principles as indexed, ruled rows.
5. **Projects** — Lisan, the first independent product, linking to lisanapp.com.
6. **Philosophy** — the manifesto statement.
7. **Contact** — contact details from `CONFIG` in `script.js`.
8. **Footer** — logo, positioning statement, navigation, product link, copyright.

---

## Motion system

GSAP + ScrollTrigger (self-hosted) drive a restrained, cinematic layer:

- **Hero entrance** (once, on load): the two headline lines rise out of a
  clipping window (`.line-mask`), then meta → copy → mark → footer stagger in.
- **Section entrances** (once, on scroll): every `.reveal` element fades and
  rises 28px; the three principles stagger by 0.14s; the Lisan card settles
  in with a faint scale.
- **Scrubbed effects** (continuous): the vermilion scroll-progress hairline at
  the very top; each section rule draws in as its section enters; the Lisan
  mark and the hero mark drift a few dozen px with scroll (parallax).

Robustness contract — the page must never hide content:

- hidden start-states are CSS-gated behind `html.has-motion`, a class
  **`script.js` adds only when GSAP is present and motion is allowed**;
- no JS, a failed `/vendor` download, or `prefers-reduced-motion: reduce`
  → fully visible, static page (verified at 1440px and 390px);
- a runtime change of the reduced-motion preference tears down or rebuilds
  the tweens live;
- the hero entrance plays immediately; scroll choreography starts after
  `document.fonts.ready` (capped at 1.2 s) so mask positions measure true.

---

## Adding contact details

Contact details live in `CONFIG` at the top of `script.js`:

```js
var CONFIG = {
  contact: {
    email: 'hello@perfekt.solutions',  // shows the address + a mailto button
    url: ''                            // or a scheduling/contact-page link
  }
};
```

- `email` → the status line becomes the address and a `mailto:` button appears.
- `url` → same, but the button opens that link in a new tab.
- neither → the section shows “Contact details coming soon.” and no button.

No markup changes needed.

---

## Accessibility & technical notes

- Semantic landmarks, one `h1`, ordered headings.
- Skip link, visible `:focus-visible` rings, full keyboard support.
- Mobile menu: `aria-expanded`, `aria-controls`, Esc to close, focus returned
  to the toggle, focus contained while open, scroll lock, closes on resize.
- Active nav link uses `aria-current="location"`.
- `prefers-reduced-motion: reduce` disables smooth scrolling and the entire
  GSAP layer (content visible, zero transforms).
- Colour contrast checked against WCAG AA for every text style.
- No horizontal overflow at 320–1920px; stress-tested at 16 and 24px root
  font size across 13 viewports.
- Explicit `width`/`height` on every image; lazy loading for the footer logo.
- Page weight ≈ 350 KB without images (CSS + JS incl. GSAP), ≈ 500 KB total
  with WebP assets (≈ 1.6 MB before optimisation, when the 598 KB logo was
  served unmodified twice).

---

## SEO & live checks

- `canonical`, `og:url`, absolute `og:image` / `twitter:image` (1200 × 630).
- JSON-LD `Organization` block in `<head>`.
- `robots.txt` with sitemap pointer, `sitemap.xml`, custom `404.html`.
- `site.webmanifest` + 512px icon + 180px apple-touch-icon + multi-size ICO.
- Footer year rendered by JS from the current date.

### Before going live

- The domain is `https://perfekt.solutions` (GitHub Pages, custom domain,
  HTTPS enforced).
- Self-hosting Manrope (two `woff2` files) would remove the only third-party
  request (Google Fonts) — optional hardening, not a blocker.
- Consider a 404 page link in the footer and a lightweight analytics setup
  (privacy-preserving) once the site is stable.
