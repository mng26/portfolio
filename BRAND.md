# Brand: Golden Hour Campus, in rose

Marita's portfolio is a small campus at golden hour - AUB's arches and red
tile roofs in warm, low sun, seen like a model on a desk. The page around it
is softened to rose: blush paper, rose clay, rose gold. By night it becomes
a plum campus lit by its lamps. Everything below serves that one picture.

**Source of truth:** colours live as CSS tokens in `src/styles/base.css`
(light at the top, dark at the bottom). The emblem lives in
`src/ui/monogram.js`. Use the tokens, never raw hex, in new CSS.

## Emblem

![MG emblem](public/icon-512.png)

A Didone MG inside a fine rose-gold double ring, with a sparkle at the top.

- **M and G:** high-contrast Didone letters, like a fashion masthead: thick
  stems, hairline joins and flat hairline serifs. They are filled shapes, not
  a font, so the mark is the same everywhere.
- **Ring:** two concentric circles in rose gold. The outer one opens at the
  top for the sparkle; the inner one is thinner and lighter.
- **Sparkle:** a small four-point star, the only ornament.
- Letters take the text colour; ring and sparkle use `--mg-accent`.

| Use | How |
|---|---|
| Default | Ink letters, rose-gold ring, on paper |
| On dark | Cream letters (`--ink` in dark theme), lighter rose gold |
| Under 48 px | `monogramSVG` adds a thin outline so hairlines survive (automatic) |
| Placeholder | `monogramSVG({ ring: false })`: letters only |
| App icon / favicon | On its blush plate: `public/favicon.svg`, `public/icon-*.png` |

Don't recolour the letters rose, add a second accent, or put the mark on a
busy photo. Keep clear space of at least the sparkle's height all round.

Regenerate the PNG icons and `og-image.png` after any change to the mark:
`python scripts/make_icons.py public` (needs Pillow; it reads the letter
shapes from `monogram.js`). `favicon.svg` is the output of `monogramFavicon()`.

Geometry (100-unit square):

```
outer ring  M57.64 6.67 A44 44 0 1 1 42.36 6.67    (r 44, open 10 deg each side of top)
inner ring  circle (50, 50) r 40, 55% opacity
sparkle     M50 1 Q50.8 5.7 55.5 6.5 Q50.8 7.3 50 12 Q49.2 7.3 44.5 6.5 Q49.2 5.7 50 1Z
letters     cap height y 34-66; M x 18.4-49.4, G x 50.6-82.6 (polygons in monogram.js)
```

## Colour

Light, "golden hour in rose" (default):

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#F8EEE8` | Page background, blush |
| `--paper-2` / `--paper-3` | `#F2E2D9` / `#EAD4C8` | Wells, icon discs, placeholders |
| `--card` | `#FFFAF7` | Cards, panels, buttons |
| `--ink` | `#3A2A2E` | Text, emblem letters, solid buttons |
| `--ink-soft` / `--ink-faint` | `#6D565A` / `#76606A` | Body copy / meta (both pass 4.5:1 on paper, paper-2 and card) |
| `--terracotta` / `--terracotta-deep` | `#C4776C` / `#A1554F` | Primary accent, rose clay. Links, hovers, section labels, the header button |
| `--gold` | `#DEA283` | Highlight, rose gold. Focus rings, active chips, word highlights. Sparingly |
| `--mg-accent` | `#C98F7E` | The emblem's ring and sparkle, the current-section dot |
| `--blush` | `#F3D6CD` | Hover washes in the header |
| `--olive` | `#7E8C5B` | Secondary: campus greenery. Success states |
| `--plum` | `#8D5F6B` | Rare tertiary |
| `--sand` / `--sun` | `#ECCCB9` / `#FFDCCB` | Hover washes, background glows |

Dark, "night campus":

| Token | Hex |
|---|---|
| `--paper` / `--paper-2` / `--paper-3` | `#1E1820` / `#271F29` / `#332834` |
| `--card` | `#2B2230` |
| `--ink` / `--ink-soft` / `--ink-faint` | `#F3E9DA` / `#CDBFB1` / `#9D9097` |
| `--terracotta` / `--terracotta-deep` | `#E79F95` / `#EFB3AA` |
| `--gold` | `#E9B596` |
| `--mg-accent` | `#E7B9A6` |
| `--blush` / `--sun` | `#4A3440` / `#5A3A46` |
| `--olive` | `#A6B37C` |

Small text (labels, dates, meta) uses `--terracotta-deep` or `--ink-faint`,
never `--terracotta` or `--gold`, which are below 4.5:1 on paper.

Proportions: about 80% paper, 15% ink, 5% accents, with rose clay ahead of
rose gold. The 3D world keeps its own golden-hour palette (`src/world/palette.js`).

## Header

A floating glass pill, not a full-width bar: emblem and name on the left,
section links in the middle (the one in view gets a rose-gold dot), theme,
language and the rose "Enter the world" button on the right. It gains a soft
shadow once the page scrolls. Below 1040 px the section links fold away.

## Type

- **Fraunces** (soft axis loaded): headings at 600, her name at 500 with
  `SOFT` 100 for rounded letterforms, the header name in italic. One display face only.
- **Work Sans** (400 and 500): everything else.
- Sentence case everywhere in the interface. Small all-caps labels are kept
  only where they mark metadata (dates, organisations).

## Motion

One orchestrated moment per view, then quiet:

- **Splash:** the rings draw themselves, the letters surface from a soft blur,
  and the sparkle lands last with a small twist.
- **Classic hero:** her name arrives letter by letter while circuit traces draw in.
- **World:** the camera glides down onto the desk. Day and night blend over 1.5 s.

Easing is `--ease` (`cubic-bezier(0.22, 0.68, 0.24, 1)`). With
`prefers-reduced-motion`, all of it is skipped.

## Voice

Warm, plain, first person from Marita, with a little humour from Lumi in the
3D world. Specific beats clever: name the project, the result, the number.
