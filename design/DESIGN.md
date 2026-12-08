# WLOP Portfolio — design record (critique pass)

Mode: Standard. Register: R3 Expressive. Interaction: I2.
Design language: dark;low;serif-display;airy;soft;illustrated;offset;scene;solid
Primary language: es
Anchor type: photograph (the supplied full-bleed illustrations are the page's subject).

## What was reviewed

Live render at 1280 px and 375 px, reduced-motion and default, plus `shoot.py`,
`slop_lint.py`, and a pixel-level contrast read of the character plates.
No competitor market profile was re-run: this is a remediation pass on an existing page,
not a new market entry.

## Findings and decisions

1. **Hero title collided with the artwork's own baked-in typography.** The hero image already
   carries a large "CLOUD INSECT" title and a WLOP wordmark; the page stacked a centered
   `WLOP` + paragraph directly on top of them. Decision: recompose the hero as a quiet
   editorial plate anchored bottom-left over bottom/left scrims, so the artwork stays the
   subject and the page wordmark no longer fights it. Eyebrow added for a reading entry point.

2. **Gallery clipped its last column.** `skewX(-15deg)` displaced each 3:4 tile ~96 px
   sideways, past the centered grid's 64 px margin, so the fourth column was cut by the
   viewport. Decision: gentle `-6deg` skew with wider horizontal padding on desktop; no skew
   at all under 768 px where cells are too small to absorb it. Hover scale reduced to match.

3. **Character titles were abstract filler** ("Colores", "Único", "Personalidad") on sections
   that are, in fact, the Alice / Fiama / Mica pieces. Decision: name the pieces. This also
   removes the "PERSONALIDAD" heading that ran to the viewport edge.

4. **Text alignment on Alice/Mica was accidental.** The static `align="right"` attribute on
   `<app-character-section>` triggered the legacy HTML presentational hint, right-aligning
   every descendant (title and body). Decision: the input is renamed to `side` and the block
   is explicitly `text-left` for readability; the block still sits on its intended side.

5. **Copy contrast failed on the pale Alice artwork.** White body text at 80% sat over a
   light painting. Decision: strengthen the content-side gradient (`from-black/92
   via-black/35` over the existing flat 35% tint). Measured after the change: body copy
   5.54:1 worst case, gold title 3.56:1 worst case (large text) — both pass AA.

6. **Contact form validated silently.** A valid submit cleared the fields with a
   `console.log`, giving no feedback. Decision: a `role="status"` confirmation that names the
   sender and states plainly that the demo sends nothing, then the form resets.

## Earned warnings (not defects)

- `no-imagery` / `neon-on-black`: the whole page is the artist's illustrations on the brand's
  black canvas with its gold accent — this is the chosen language, not AI dark-mode slop.
- `glassmorphism`: navbar and form panel blur sit over real full-bleed artwork; earned.
- `lcp-lazy` / `img-no-dimensions`: the LCP is the CSS hero background (preloaded); gallery
  thumbnails are below the fold and their cells carry a fixed 3:4 aspect ratio.
- `no-signature-interaction`: the gallery lightbox is the signature interaction and is now
  marked `data-nsd-interaction`.

## Review

- `npm test` — 4/4 pass.
- `npx playwright test` — full suite (contact success state covered by the existing form spec
  plus manual verification).
- `npm run build` — passes within budget (523.74 kB initial).
- Measured: no horizontal overflow at 1280 or 375; gallery last column no longer clipped.
