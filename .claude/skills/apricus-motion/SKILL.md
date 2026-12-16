---
name: apricus-motion
description: The Apricus motion system — scroll-driven storytelling (sunrise, mountain pin, logo drawn as you scroll, night-sky journey), the damped-follower pattern, canvas and SVG-mask techniques, performance and reduced-motion rules, and the bugs already hit. Use whenever you add or change any animation, transition or scroll effect on the site or platform.
---

# Motion at Apricus

Motion tells the brand story (sunrise = improvement, mountains = hardships, stars = goals reached, circle = family). It must feel calm and premium, never block reading, and hold 60 fps on a mid-range phone. One memorable moment per section; no generic fade-up on everything.

## What exists (in `js/site.js` and `css/site.css`)

| Section | Effect | Technique |
|---|---|---|
| Header | A thin 1px line glides under the section you are reading (no filled capsules: Elio, 16 Dec 2026); pointing at a link grows the same thin line under it, with no colour change, exactly as in the footer; the current language carries the same line (one link style everywhere: Elio, 16 Dec 2026) | One `.nav-line` moved with `transform` only (translateX + scaleX), faded out above the first linked section |
| Why Apricus | A real sunrise photo rises as you scroll; six reasons, about half a screen of scrolling each; equal progress lines with no names under them (Elio, 16 Dec 2026) | Pinned sticky stage; `<canvas>` drawn at devicePixelRatio from photo layers (`sunrise`, `sunrise-dawn`, `sunrise-front`, `sunlight` texture); oval fade so no rectangle shows on white |
| Programmes | A mountain chain slides so a pin sits on one summit per programme | Scroll progress → eased interpolation between summit coordinates, pin and chain moved by one damped follower |
| About | The story and the logo in the same order (Elio, 15 Dec 2026): the name first (letters gather into place) → mountains rise from the horizon (hardships) → the sun climbs from behind them, glow swelling and rays fanning out (effort going up) → laurel grows up both branches and the circle's halves meet over the sun (one chapter: endless learning, and the family) → the motto on the finished logo. Every part fades in as it moves; steps overlap; each part arrives while its chapter sits in the middle of the reading area (f measured from chapter middles; on phones, the space under the sticky logo) | Vector SVG built by `tools/logo/build.mjs` (each part tagged; rays and mountains share a horizon clip; the glow is a motion-only layer at opacity 0); SVG `transform`/`opacity` attributes, a five-step feathered fan mask for the laurel, `stroke-dashoffset` for the ring; follower 340 ms. Whole logo without JS or with reduced motion |
| Team | A row of teachers divided by fine lines; one stands open (wider, on cream) with their own words centred between the name and the facts, every teacher in the same large style: one short line of their own words (`card_quote` when the full statement is long; the full statement stays in the profile: Elio, 16 Dec 2026); closed cards show the name and the languages (one per line), names sharing one height so the languages line up; pointing at another opens theirs and its words rise into place; a click opens the full profile (Elio, 16 Dec 2026). Below 1000 px: a plain grid, a tap opens the profile | `flex-grow` on five cards (the one layout animation on the site: hover only, never scroll-linked); the open text has a fixed width so it never reflows, and the row is as tall as the tallest statement so it never jumps; 90 ms pause before opening so sweeping across the row doesn't flicker |
| How it works | Seven steps under a sky that goes from sunrise to stars; equal progress lines with no names under them, like Why (Elio, 16 Dec 2026) | Pinned stage, CSS layers driven by scroll |
| Footer | Quiet on purpose: links underline as you point at them (the same thin line as the header, legal row included); a small green dot pulses while the school is open (Elio rejected the animated night-sky footer with the rising name, 16 Dec 2026) | `background-size` underline; the status is plain text updated each minute from Riga time; no scroll effects |

**Scroll length** (Elio asked for less scrolling, 16 Dec 2026): Why about 55vh per reason, How it works 42vh per step, About chapters 64vh (54vh on phones). The home page is about 18 screens on a laptop. Keep new pinned scenes as short.

## Patterns to reuse

**Damped follower** (use for every scroll-linked effect; it makes fast or jerky scrolling look smooth):
```js
let f = target, raf = 0, last = 0;
const tick = now => {
  const dt = last ? Math.min(64, now - last) : 16; last = now;
  f += (target - f) * (1 - Math.exp(-dt / 220));   // 140–520 ms: shorter = snappier
  apply(f);
  if (Math.abs(target - f) > 0.001) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
};
addEventListener('scroll', () => { target = measure(); if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
```

**Scroll progress by chapters**: `f = (readingLine - firstChapterTop) / averageChapterStep`, so f = k when chapter k's top reaches the reading line (50% of the viewport on desktop, about 72% on phones). Give each animated part a range in f and map it with `seg(f, a, b)` plus an ease-out cubic.

**Eased travel between stops**: smoothstep `t*t*(3-2t)` so a pointer rests on each stop and then travels.

**Drawing lines**: measure with `path.getTotalLength()`, set `stroke-dasharray: L L`, animate `stroke-dashoffset` from L to 0, and set `visibility:hidden` while progress is 0 (a round cap shows a dot otherwise). Don't rely on `pathLength="1"`; inside masks the dashes came out as 1 px dots.

## Rules

- Animate only `transform`, `opacity`, `clip-path`/mask and canvas drawing. No layout properties in a scroll loop.
- Pause work off screen (only run when the section is visible); cap canvas DPR at 2.5.
- `prefers-reduced-motion: reduce` → show the finished state, no pinning. Without JS the content must be complete and readable.
- Test by stepping the scroll and taking screenshots at several points (see `apricus-qa`). Check the phone layout every time.
- Show Elio two or three directions as previews before building a big new motion piece.

## Bugs already hit (don't repeat)

- Canvas `destination-in` clears everything the fill doesn't cover: a fade gradient must fill the whole canvas, not just the band it fades.
- Hidden sections (other language pages, `display:none`) have zero size; guard drawing with `if (!W || !H) return` or gradients throw on NaN.
- The one-file preview renames ids per language (`id--home`, `id--ru`); SVG `url(#id)` references must be renamed with them.
- Class-name clashes broke features twice (`rows`, `.steps`, `.usp`, `.chips`); prefix component classes.
- Sizing tabs by their label width made the progress lines unequal; keep segments equal and show only the active label.
