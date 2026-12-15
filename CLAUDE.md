# apricusonline.com: rules for every session

Apricus Online School (Riga): one-to-one online tutoring. One product with two faces: a marketing site that sells (a measurable funnel) and, behind a login, a study platform for students, parents, teachers and the admin (Elio, the founder). The full brief is `docs/brief.md`; read it before a new phase.

## Skills: read the matching one before you work

| Task | Skill (`.claude/skills/`) |
|---|---|
| Any copy, page, screen, email or visual | `apricus-brand` (facts, prices, logo, voice, funnel order, "never free") |
| Any user-facing text | `apricus-i18n` (EN/RU/LV workflow, glossary, natural Russian) |
| Any animation or scroll effect | `apricus-motion` |
| Anything behind the login | `apricus-platform` (roles, data model, privacy, Notion import) |
| Before every preview or deploy | `apricus-qa` |
| Netlify features | the matching `netlify-*` skill; `.claude/skills/netlify-skills-router.md` says which |
| UI design, tokens, a11y, copy | `frontend-design`, `design-system`, `accessibility-review`, `ux-copy` |
| Generative motion and art (sunrise, stars, the climb) | `algorithmic-art` |
| Static graphics: share images, posters, social posts (PNG/PDF) | `canvas-design` |
| Automated browser checks and screenshots of the local site | `webapp-testing` (needs Playwright + Chromium; ask Elio before installing) |

The last three come from github.com/anthropics/skills (Apache 2.0; source commit in each `SOURCE.md`). Their templates load p5.js and Google Fonts from CDNs: fine for local sketches, never on apricusonline.com (self-host everything; port finished generative pieces to plain canvas). The five design skills also ship in Anthropic's Design and frontend-design plugins; when both exist, the plugin copy loads.

The project lives in `Apricus 01/` (moved there on 15 Dec 2026); its parent folder `Apricus Claude/` holds nothing else.

## Hard rules (never break)

- **Never call anything "free"**, in any language (бесплатно, bezmaksas). The first lesson is not free. That includes "free" meaning available: write "available".
- **Logo:** Elio's own. All five elements stay, with their meaning: circle = family, sun rays = improvement (*apricus*, sunlit), mountains = hardships, laurel = learning that never stops, APRICUS wordmark under the wreath. Shapes and lettering may be refined (Elio approved this on 15 Dec 2026, original colours: gold, maroon, navy). Never invent another mark.
- **Three languages everywhere** (EN, RU, LV), platform included. No English on a RU or LV screen. Russian must read naturally, not as a literal translation.
- **Student testimonials** stay exactly as written and are never translated.
- **GitHub + Netlify only.** Netlify Identity (`@netlify/identity`, not the old widget), Netlify Database, Blobs, Functions, Edge Functions, AI Gateway. Ask Elio before any paid service or third-party tool: cost, tradeoffs, native alternative.
- **Privacy (EU, children's data):** collect only what's needed; parent consent for under-18s; privacy notice in all three languages; no tracking without consent; fonts self-hosted; analytics are our own and cookie-free (decided 15 Dec 2026).
- **Workflow:** Elio approves a deploy preview before anything reaches production. Work in phases; after each: preview link, short summary, what you need from him. When he must act, one step at a time (he uses a Mac). Keep messages short and direct.

## Stack and commands

Astro 7 (static-first) with `@astrojs/netlify`, plain CSS, one shared classic script. Node is installed per-user in `~/.local/node` (run `export PATH="$HOME/.local/node/bin:$PATH"` first).

```
npm run dev          # local dev server
npm run build        # builds dist/ (fails if any RU/LV text is missing)
npm run check:i18n   # after a build: lists English left on RU/LV pages
python3 .claude/skills/apricus-qa/scripts/shots.py <url> <out>   # screenshots (needs Playwright)
```

Netlify builds with `npm run build` and publishes `dist/` (see `netlify.toml`). Branch `main` = production; every other branch and pull request gets a deploy preview.

## File structure

```
src/pages/[lang]/index.astro   home page in en/ru/lv (section order = sales funnel)
src/pages/[lang]/privacy/      privacy notice in en/ru/lv (text: i18n "privacy"; update "privacy.updated" on any change)
src/layouts/Base.astro         <head>, fonts, header, footer, site.js
src/components/                one component per section: Hero, Why, Programmes, Stories, About, Team, Faq, Journey, Apply
                               (+ Header, Footer, Facts, about-logo.svg)
src/i18n/{en,ru,lv}.json       all text, one catalogue per language, same keys
src/i18n/index.ts              useT(lang) → t('key'), tv('key'); build fails on a missing key or shape mismatch
src/data/                      language-neutral data: programmes + prices + summit coordinates, teachers,
                               testimonials (original text), contacts and facts, sunrise geometry
src/styles/site.css            all styles and design tokens
public/js/site.js              all behaviour (scroll scenes, pop-ups, booking flow, FAQ), plain script
public/images/                 photos, textures, logo layers (images/logo/), original logo (images/logo/source/)
tools/                         one-off scripts (catalogue migration, logo layer tools)
docs/brief.md                  Elio's brief
```

The old Python static build (`Apricus/website/`) is kept on disk for reference only, outside git; the Astro output was verified identical to it, element by element, in all three languages (15 Dec 2026).

## i18n

- Add every new string to **all three** catalogues under the same key. Never hard-code user-facing text in a component (names, codes, prices, phone numbers and the Latin motto are the exceptions; they live in `src/data/`).
- Use the glossary in `apricus-i18n` for product terms. Address the reader as «вы» / "jūs".
- Templates use `{name}` placeholders: `t('journey.step_of', { n: 1, total: 7 })`.
- Inline markup splits a sentence into keys (e.g. `apply.consent_a` + link `apply.consent_link`); keep word order natural in each language.
- Funnel Display has no Cyrillic; Russian headings fall back to Onest. Check RU wrapping on a phone.

## Design tokens (in `src/styles/site.css` `:root`)

- Colour: ink `#161412`, apricot `#F0782F` (ink text on it), apricot-deep `#B8460F` (links), white page `#FFFFFF`, cream `#F7F2EA`, muted `#5E574E`, on-dark `#F4EFE7` / `#CFC7BB`, lines `rgba(22,20,18,.12)`. Every text pair at 4.5:1 or better.
- Type: Funnel Display 600 (headings), Host Grotesk 400/600 (text), Onest 400/600 (fallback, Cyrillic). Self-hosted via Fontsource, imported in `Base.astro`.
- Shape: radius `--r: 20px`; content width `--max: 1200px`; every big dark box shares `--box`.
- Refine the existing look; don't replace it. Avoid template tells: tracked all-caps eyebrows, one accented word in every headline, 01/02/03 markers on non-sequences, the same rounded card and grey shadow on everything.

## Components and patterns

- Component classes are prefixed per section (`rd-` Why, `ab-` About, `j-` Journey, `pd-` dialogs, `tc-` team cards). Class clashes broke features twice (`rows`, `.steps`, `.usp`, `.chips`).
- Pop-ups: a `<template class="det">` inside the trigger is copied into the section's `<dialog class="pdlg">`. Esc closes; focus returns to the trigger.
- Primary action everywhere is "Apply now" → `#book`. Keep an action's name the same through the flow ("Apply now" → "Send application" → "Application received.").
- Programme/plan links carry `?programme=<slug>&plan=<key>#book`; the booking flow pre-fills from them.

## Motion

Follow `apricus-motion`. In short: animate only transform, opacity, clip-path/mask and canvas; every scroll effect uses the damped follower; pause work off screen; cap canvas DPR at 2.5; `prefers-reduced-motion: reduce` shows the finished state with no pinning; content is complete without JS; 60 fps on a mid-range phone. Show Elio two or three directions as previews before building a big new motion piece.

## Assets

- Images: WebP or AVIF, at most about twice their displayed size; give every `<img>` width and height (no layout shift) and alt text, or `alt=""` if decorative. Licences are listed in `README.md`; credit CC BY images in the footer.
- Teacher photos: drop `public/images/teachers/<code>.webp` (e.g. `et.webp`) and the card shows it. Hero photo: `public/images/hero.webp` (until then the hero shows `hero-sunrise.webp`).
- Big images ship in several widths (`mountain-chain-1600/3200.webp`, `night-sky-1600/2400.webp`) with `srcset`; make new sizes with `sharp` (already installed with Astro).
- Logo: layers in `public/images/logo/`; header mark `public/images/apricus-logo-160.jpg` (to be replaced by the vector logo).

## Security (platform phases)

Role checks on the server (Functions), never only in the browser. Validate every input. Secrets only in Netlify environment variables, never with a client prefix. Deploy previews get a database branch copied from production (real children's data): keep previews password-protected. Back up the database.

## Keep docs current

Update `README.md` and this file whenever structure, commands or rules change, so the next session or Elio's programmer can continue.
