---
target: el hero (components/HeroSection.tsx)
total_score: 15
max_score: 36
na_heuristics: 7
p0_count: 2
p1_count: 4
timestamp: 2026-08-14T00-17-54Z
slug: components-herosection-tsx
---
Method: dual-agent (A: design review · B: detector + browser evidence · C: technical audit dimensions)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | Scroll-progress bar is real status, but the whole hero ships `opacity:0` in SSR HTML with no skeleton and `loading: () => null` on the canvas |
| 2 | Match System / Real World | 2 | Hero copy is excellent plain business language; the nav literally reads "Placeholder One…Four" |
| 3 | User Control and Freedom | 1 | No language switcher on a bilingual site; mobile drawer has no scrim/Esc/outside-click/focus-trap/scroll-lock; 4 infinite animations with no pause (WCAG 2.2.2) |
| 4 | Consistency and Standards | 2 | Two identical white-pill primaries on one screen; nav `max-w-7xl` vs hero `max-w-5xl`; chat launcher off-palette and off-type-system |
| 5 | Error Prevention | 1 | 7 of 8 first-screen anchors resolve to nothing |
| 6 | Recognition Rather Than Recall | 2 | Nav labels carry zero information; no work, logo, number or face to recognise the company by |
| 7 | Flexibility and Efficiency | n/a | Persuade surface, single conversion path; no repeat-user accelerators to provide |
| 8 | Aesthetic and Minimalist Design | 3 | Strongest axis: plum void, restrained veils, verified contrast headroom. Held off 4 by three simultaneous infinite loops plus the foreign chat button |
| 9 | Error Recovery | 1 | Zero error states; dead anchors fail silently; no `<noscript>` |
| 10 | Help and Documentation | 1 | A help affordance is rendered (chat launcher) but hardcoded Spanish regardless of `<html lang>`, off-system, covers the secondary CTA on mobile |
| **Total** | | **15/36** | **Poor (42%)** |

## Design Specificity Verdict

**LLM assessment: category-interchangeable.** Strip the copy and the logo and nothing says "Latin America", "custom", "studio". The composition is the 2022–2025 default beat for beat: centred pill eyebrow with pulsing dot → four-line centred headline with the last two lines in a shimmering purple gradient → centred subhead at ~65% white → white pill primary beside a ghost-outline secondary → mouse-shaped scroll cue → dark violet gradient field. A very well-built instance of a template, not a design.

The one place with real authorship is the background — and what is authored there is the engineering, not the idea. "Dark plum void with drifting veils, a periodic sweep, grain and a vignette" is aurora-background, itself a genre with thousands of instances. What is uncommon is the discipline inside it: the central clearing term driven by measured contrast rather than taste, the two-octave cap to stop aliasing under the h1, the sweep multiplied by the veil density so it reveals the field instead of painting a line over it. The code comments contain more design thinking than the composition does. The craft went into the layer nobody can name; the layer everybody sees was assembled from defaults.

The visual world also contradicts the pitch. The headline says "Not Off-the-Shelf Compromises" and the thing behind it is a nebula — diffuse, cosmic, impersonal, the visual opposite of "engineered to fit your exact workflows." The product is systems: schemas, workflows, integrations. None of that vocabulary is on screen.

The tell is in the type scale. The single most differentiating fact — that this is a Latin American studio — appears exactly once, at `text-[10px]`, uppercase, tracked to 0.2em, at the bottom of the hierarchy, and wraps onto two lines inside a stadium pill on a 375px phone.

**Deterministic scan.** CLI detector: exit 0, zero findings — but this means far less than it appears. `.tsx` routes to the regex engine, which carries only 9 of ~60 rules; everything else is browser-engine only and structurally unreachable when scanning TSX. Verified by canary: a synthetic anti-pattern file did fire, so the detector works. The browser engine found 32 findings across 10 rules. In hero scope: `oversized-h1` (72px h1 at 37.9vh), `all-caps-body` (eyebrow), `gradient-text` ×3, `ai-color-palette` ×4, `dark-glow` (primary CTA). The machine independently reached the same verdict as the design review.

Two confirmed CLI false negatives: `gradient-text` requires `bg-gradient-to-` on the same line and the hero uses `bg-[linear-gradient(...)]`; `ai-color-palette` requires named purple scales and the hero uses hex arbitrary values.

## Priority Issues

**[P0] Every call to action on the first screen is a dead link.** Only `#vertientes` resolves. Dead: `#contact` (hero primary), `#services` (hero secondary), `#one`–`#four` and `#cta` (nav). A Persuade surface exists to convert intent into action; this one converts intent into a hash change, silently. Fix: point `#contact` at a real booking URL or mailto today, repoint the secondary to `#vertientes`, and render the navbar with only the logo and one working CTA until the site map exists.

**[P0] The logo collapses to zero width between 768px and ~925px.** Verified independently: at 768px the nav grid computes to `0px 552.5px 120.5px` and the logo `<img>` measures 0.0px wide with `naturalWidth: 256` and `complete: true`. At 900px it recovers to 87px but its correct aspect width is 116.4px, so it renders 25% horizontally squashed (`object-fit: fill`). The declared `width`/`height` of 180×52 (3.462) also lie about the real asset, 256×88 (2.909). Cause: `md:grid-cols-[1fr_auto_1fr]` with no floor on the logo track. Fix: `shrink-0` plus explicit width, correct the intrinsic attributes, and move the desktop nav to `lg:`.

**[P1] The hero is invisible in server HTML until framer-motion hydrates.** Every headline word ships at `translateY(115%)` inside `overflow-hidden`; the sub and CTA row ship at `opacity:0`. The h1 is the LCP element and cannot paint before the JS bundle executes. With JS disabled the hero is permanently empty; there is no `<noscript>`. Fix: render at final state by default and animate from an offset after mount.

**[P1] The hero does not fit short viewports.** At 1440×650 the section is 793.9px and the primary CTA is sliced 28.9px past the fold; at 1280×600 both CTAs are entirely below the fold; at 200% zoom the same. Even at 1280×720 the scroll indicator sits 52.1px below the fold — the affordance that says "scroll" is itself unreachable without scrolling. The `clamp()` guards `vw` but never `vh`, and 232px of fixed padding never responds to viewport height.

**[P1] The reduced-motion override is in the wrong cascade layer and does nothing.** Reproduced in the live page: a rule inside `@layer base` loses to an unlayered rule, so `.text-shimmer { animation: shimmer 6s infinite }` (unlayered, end of globals.css) beats the `animation: none` override nested inside `@layer base`. The shimmer keeps running for users who asked it to stop, and `animate-ping` is not in the override list at all.

**[P1] There are no authored focus styles anywhere on this surface.** All 10 focusable elements in nav + hero have zero `focus:`/`focus-visible:` utilities. Keyboard users get only the UA default ring over a dark plum field.

## Persona Red Flags

**Jordan (confused first-timer)**: presses the only thing the hero asks him to press; the URL gains `#contact` and nothing moves. Looks up for orientation and reads "Placeholder One / Two / Three / Four", which retroactively discredits the headline he just believed. Finds no client name, no project, no number, no face.

**Riley (stress tester)**: tabs the whole screen and gets no authored focus ring on any of 10 elements. Enables reduced motion; the WebGL field correctly freezes but the shimmer and the ping keep going. Wants the other language and finds no switcher anywhere. Copies the headline and gets `SoftwareBuiltAroundYourBusiness.NotOff-the-ShelfCompromises.` — the aria-label fixes screen readers but not the clipboard, find-in-page, or crawlers.

**Casey (mobile, 375×812)**: headline breaks to five lines with "Software" orphaned alone. The eyebrow pill wraps to two lines inside a stadium. The chat launcher physically covers the secondary CTA (`elementFromPoint` returns the launcher). No scroll indicator at all (`hidden md:flex`), so the hero reads as terminal. The hamburger is 24×24px.

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 2 | All text passes AA/AAA, but zero focus styles, 24×24 mobile menu button, three non-text borders below 3:1, reduced-motion override broken |
| 2 | Performance | 2 | Full-screen shader never stops — no IntersectionObserver, no visibilitychange; burns a GPU pass for the 80% of the page where it is not visible |
| 3 | Responsive Design | 2 | Logo collapses to 0px at 768px; CTAs below the fold on short viewports; hero body copy ignores user font-size entirely |
| 4 | Theming | 1 | `tailwind.config.ts` is dead in Tailwind v4 (no `@config`); `.dark` never applied; `#AD74C3` written 11 times across 5 files in 3 syntaxes |
| 5 | Implementation Integrity | 2 | Colour drift across CSS/Tailwind/GLSL; browser detector corroborates category-interchangeable palette |
| **Total** | | **9/20** | **Poor** |

Verified independently: `bg-primary` paints `lab(7.78% ...)` — the shadcn neutral near-black — not `#522566`. The brand ramp in `tailwind.config.ts` generates nothing.

## Minor Observations

- Nav container is `max-w-7xl` while the hero column is `max-w-5xl` — two grids, no shared vertical.
- The shimmer is applied per word, not per line: three elements of 111/390/372px each with `background-size: 200%` on the same 6s loop, so apparent sweep speed differs ~3.5× and the gradient resets at every word gap. The two accent lines never read as one highlight.
- `text-balance` on the h1 is inert at desktop — each line is a hard-coded `span.block` with pre-broken content.
- `#vertientes` is the sole Spanish id in a codebase where every other anchor is English; that is likely how the secondary CTA ended up pointing at the wrong target.
- `trust.stats` (50+ projects, 8+ industries, 98% satisfaction) and `cta.fine` ("30 minutes · Free · No commitment") already exist, translated, in `lib/translations.ts` and appear nowhere on the page.
- The page renders `<html lang="en">` with English hero copy but Spanish H2/H3 section headings.
- Navbar runs `getBoundingClientRect()` on every scroll event for two sections — 2 forced layout reads per scroll frame.
- `setHidden` lacks the bailout guard that `setDarkTheme` correctly has three lines below it.

## Questions to Consider

1. If the WebGL canvas were deleted and replaced with a flat `#2A0E3F`, what could a visitor name that they had lost? If the answer is "it would feel less premium", the background is carrying mood, not identity.
2. The headline promises software that is not a generic compromise; the image behind it is a nebula that could sit behind a crypto wallet or a meditation app. What does it mean that the composition contradicts the copy on the first screen?
3. "Based in Latin America" is the one claim no US agency can copy. Why is it 10px, uppercase, at the bottom of the type scale, wrapping onto two lines on a phone?
4. Ten tappable things on the first screen; seven go nowhere. What is this hero currently for?
