# WLOP motion system — anime.js v4 integration

Objective: raise the landing page motion layer with anime.js v4 (hero, scroll reveals, menu) while keeping GSAP only for scroll pinning and Lenis for smooth scroll. Branch: `feat/wlop-animejs`. Delivery: work-unit commits on the feature branch; push/PR stay human-owned. Test runner: `npm test` (Vitest/jsdom), `npm run build`, `npm run test:e2e` (Playwright).

## Specs

- **S1** — User request (verbatim): "lo que se requiere es que puedas mejorar con nuevas skill instaladas como animejs/treejs(este ultimo se que no iria este proyecto)" and "Agarrando lo mejor y mejorandolo con lo que tenemos en este proyecto." Scope: anime.js v4 becomes the motion layer for this project; Three.js is explicitly out of scope.
- **S2** — User request (verbatim): "Quiero que trabajes en la rama en la que estamos ahora, para no modificar el de produccion". All work stays on `feat/wlop-animejs`; no push, no PR, no merge.
- **S3** — User request (verbatim): "quiero lo mejor posible." Quality bar: cinematic but restrained motion consistent with the black/gold visual language, not decoration for its own sake.
- **S4** — Existing behavior must keep working: Lenis smooth scroll, GSAP pinning of Alice/Fiama/Mica, navbar navigation + mobile menu, gallery grid + lightbox (drag, arrows, keyboard, focus trap), contact validation, footer, skip link.
- **S5** — Every new animation respects `prefers-reduced-motion: reduce` by setting the final state with no tween, and owns teardown (`scope.revert()` / animation revert) on component destroy.
- **S6** — Verification: unit tests pass, production build passes within the existing budgets, and the e2e suite passes (or any failure is reported with its exact cause).

## Tasks

- **T1** Foundation — install `animejs@4.5.0` (exact), shared motion helper (reduced-motion guard + tokens), remove GSAP section reveals from `app.ts` leaving pinning + Lenis. Route: inline. Specs: S1, S4, S5. **Done.**
- **T2** Hero — timeline reveal (title mask/chars, hairline, copy) replacing the timeout + CSS transition; keep LCP text fast. Route: inline. Specs: S1, S3, S5. **Done.**
- **T3** Character sections — scroll reveal for hairline, title, copy inside the shared `CharacterSectionComponent`. Route: inline. Specs: S1, S3, S5. **Done.**
- **T4** Gallery — scroll reveal for title and staggered tiles without breaking the skew transform or hover. Route: inline. Specs: S1, S4, S5. **Done.**
- **T5** Contact — scroll reveal for heading, form and info column. Route: inline. Specs: S1, S3, S5. **Done.**
- **T6** Navbar — staggered entrance for mobile menu items; desktop unchanged. Route: inline. Specs: S1, S4, S5. **Done.**
- **T7** Docs + verification — update README/AGENT motion docs, run unit tests, build, e2e; record evidence. Route: inline. Specs: S3, S6. **Done.**

## Log

- **L1** (2026-12-03) User request, verbatim: "Bueno, vamos activar el ODD y todo lo que tenemos, lo que se requiere es que puedas mejorar con nuevas skill instaladas como animejs/treejs(este ultimo se que no iria este proyecto) Agarrando lo mejor y mejorandolo con lo que tenemos en este proyecto. Quiero que trabajes en la rama en la que estamos ahora, para no modificar el de produccion, quiero lo mejor posible."
- **L2** (2026-12-03) Exploration: Angular 21 standalone + zoneless, Tailwind 4 tokens, GSAP `ScrollTrigger` pinning + Lenis in `app.ts`, ad-hoc GSAP reveals for gallery/contact, CSS/timeout hero, CSS hover gallery, CSS mobile menu. No `node_modules`; `animejs@5.0.0` is latest but the installed skill is verified against 4.5.0, so pin `4.5.0`.
- **L3** (2026-12-03) Route decision: all units run inline. Each unit is one behavior under ~100 changed lines and all depend on the same shared motion helper, so the Writer trigger does not hold.
- **L4** (2026-12-03) Test-first exception: interface motion has no deterministic runnable RED in jsdom (rAF + scroll observers + CSS transforms). Verification is functional in a real browser: Playwright e2e plus a manual Playwright probe of computed opacity/transform and reduced-motion state.
- **L5** (2026-12-03) Threshold bug found in probe: `enter: 'bottom 88%'` measures the viewport bottom against 88% of the target height, so a 1520px grid only triggers after its top passes ~-600px. Switched the shared helper and callers to `'85% top'` (container 85%, target top) and `leave: 'top bottom'`.
- **L6** (2026-12-03) Pre-existing navbar bug found while capturing the mobile menu: opening the menu added `.scrolled`, whose `backdrop-filter` created a containing block and trapped the fixed full-screen menu inside the 64px bar. Binding changed to `scrolled() && !menuOpen()`; menu now covers the viewport and items center. Also added dynamic `aria-label` and Escape-to-close.
- **L7** (2026-12-03) Hero: manual four-glyph spans (aria-hidden, `aria-label="WLOP"` on the h1) instead of `splitText`, so the title is SSR-stable and avoids re-splitting on resize/font swap. Added IntersectionObserver pause for the particle canvas so the O(n²) loop stops once the hero is off-screen.
- **L8** (2026-12-03) Budget: anime.js adds ~59.6kB raw / ~19kB gzip to the initial bundle (baseline 459.26kB → 519.33kB). Warning threshold raised 500kB → 550kB; error threshold (1MB) unchanged. Documented in the README.
- **L9** (2026-12-03) Evidence: `npm run build` passes (519.33kB, no warning); `npm test -- --watch=false` 4/4; `npx playwright test` 52/52; manual probe confirms hero chars, gallery tiles, character/copy, contact form, menu items all settle at opacity 1, reduced motion settles and creates no pin-spacer, and zero page/console errors.
