---
name: apricus-motion
description: The Apricus motion system — scroll-driven storytelling (sunrise, mountain pin, logo drawn as you scroll, night-sky journey), the damped-follower pattern, canvas and SVG-mask techniques, performance and reduced-motion rules, and the bugs already hit. Use whenever you add or change any animation, transition or scroll effect on the site or platform.
---

# Motion at Apricus

Motion tells the brand story (sunrise = improvement, mountains = hardships, stars = goals reached, circle = family). It must feel calm and premium, never block reading, and hold 60 fps on a mid-range phone. One memorable moment per section; no generic fade-up on everything.

## What exists (in `js/site.js` and `css/site.css`)

| Section | Effect | Technique |
|---|---|---|
| Why Apricus | A real sunrise photo rises as you scroll; six reasons, one per screen; equal progress lines | Pinned sticky stage; `<canvas>` drawn at devicePixelRatio from photo layers (`sunrise`, `sunrise-dawn`, `sunrise-front`, `sunlight` texture); oval fade so no rectangle shows on white |
| Programmes | A mountain chain slides so a pin sits on one summit per programme | Scroll progress → eased interpolation between summit coordinates, pin and chain moved by one damped follower |
| About | Elio's logo drawn piece by piece: rays → mountain → laurel → circle → wordmark | Inline SVG with the logo's raster layers; reveals with a growing circle mask, a horizon clip, and wide stroked mask paths drawn with `stroke-dashoffset` |
| How it works | Seven steps under a sky that goes from sunrise to stars | Pinned stage, CSS layers driven by scroll |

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
