# Design Brief — WLOP Portfolio Landing

> Critique + remediation pass on an existing page (not a greenfield brand).
> Answers below are inferred from the repository and the live render, and stated here so the
> decisions are traceable.

## 1. The product in one breath

| Field | Answer |
|---|---|
| What it is | A demo landing page for the digital illustrator WLOP. |
| Who it is for | Visitors arriving from social/ArtStation to see the artwork and a way to get in touch. |
| The job they hire it for | When I land on this page, I want to browse the illustrations and reach the artist, so I can judge and contact. |
| Business goal for this piece of work | Present the artwork without visual noise; make the contact form feel finished. |
| Market & audience locale | International / Chinese artist, Spanish copy (`es`), desktop-first with a mobile pass. |
| Primary language | `es` |
| Platform(s) | Web marketing / portfolio. |
| Expression register | R3 Expressive — full-bleed illustrations, gold-on-black, cinematic scroll. |
| Interaction depth | I2 — signature interaction: gallery lightbox (drag, arrows, keyboard, focus trap). |
| Design language | dark, low-chroma, serif display (Cinzel) + grotesk body (Inter), airy, soft radius, illustrated full-bleed, offset plates, scene motion, solid controls. |
| Mode | Standard. |
| Surface type | Landing / portfolio. |
| Scope of this engagement | Audit + targeted remediation of the existing page. |

## 2. The memorable thing

The artwork itself. The page's job is to get out of the way of WLOP's illustrations, not to add a second headline on top of them.

## 3. Constraints

- **Existing design system:** black canvas + gold (`#d4af37`) tokens in `src/styles.css`; Cinzel + Inter. Adopted, not replaced.
- **Visual assets:** licensed/source WebP illustrations supplied with the project, several carrying baked-in signatures and watermarks.
- **Tech stack:** Angular 21, Tailwind 4, anime.js 4, GSAP ScrollTrigger (pinning), Lenis.
- **Accessibility target:** WCAG 2.2 AA.
- **Localization:** Spanish only.
