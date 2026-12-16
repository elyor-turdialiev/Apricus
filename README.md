# apricusonline.com

The website and (from Phase 3) the study platform of Apricus Online School, Riga. Three languages: English, Russian, Latvian. Built with Astro, hosted on Netlify from this GitHub repository.

Rules for anyone working on it (people or Claude): [`CLAUDE.md`](CLAUDE.md). The owner's brief: [`docs/brief.md`](docs/brief.md).

## Run it on a Mac

Needs Node 22.23 or newer (Node 26 LTS is installed per-user in `~/.local/node`).

```bash
export PATH="$HOME/.local/node/bin:$PATH"
npm install
npm run dev        # http://localhost:4321/en/
npm run build      # writes dist/; fails if a Russian or Latvian text is missing
npm run check:i18n # after a build: lists any English left on the RU and LV pages
```

## Change text

All text lives in `src/i18n/en.json`, `ru.json` and `lv.json`, with the same keys in each. Change a sentence in all three files. Prices, phone numbers, teacher names and student testimonials live in `src/data/`. Testimonials stay exactly as the students wrote them and are never translated.

## Add photos

- Hero: `public/images/hero.webp` (square, about 1280 px).
- Teachers: `public/images/teachers/et.webp`, `jg.webp`, `ka.webp`, `tf.webp`, `sa.webp`.

The page shows them as soon as the file exists; until then the hero shows a sunrise (`hero-sunrise.webp`) and each teacher card shows initials.

## The home page, top to bottom (the sales funnel)

1. **Hero**: the promise, Apply now, 13 years · 600+ students · 8+ teachers.
2. **Why Apricus**: a real sunrise drawn as you scroll, six reasons.
3. **Programmes**: nine programmes on a mountain chain; each opens its ways to take it, prices and an Apply button.
4. **Stories**: student testimonials, unedited.
5. **About**: the story of the name and the logo, chapter by chapter (the name, the mountains, the sun, the laurel and circle, the motto), while the logo assembles beside it in the same order. The only place the site shows the logo.
6. **Team**: a row of teachers (name and languages); pointing at one opens their statement and qualifications, a click opens the full profile.
7. **FAQ**: most asked first.
8. **How it works**: seven steps from sunrise to the night sky.
9. **Apply**: three short questions, plus WhatsApp.
10. **Footer**: who we are, contact, hours with a live "open now" (and the hours in the visitor's own time when abroad), careers, then privacy, languages and the photo credit, all on one grid.

## Deploys

- `main` is the live site. Every other branch and every pull request gets its own Netlify deploy preview.
- Nothing goes to `main` until Elio has approved the preview.
- Build settings are in `netlify.toml`.

## Images and licences

| File | What | Licence |
|---|---|---|
| `sunrise.webp`, `sunrise-dawn.webp`, `sunrise-front.webp` | sunrise over clouds (Why Apricus), split into layers | Unsplash photo mTdEujMLlb4, Unsplash License |
| `sunlight.webp` | sunlight texture over the sunrise | made for this site |
| `mountain-chain.webp` | snowy mountain chain (Programmes, How it works) | WordPress Photo Directory, CC0 |
| `night-sky.webp` | the Milky Way (How it works) | ESO/S. Brunier, CC BY 4.0 (credited in the footer, as the licence requires) |
| `src/data/icons.ts` | WhatsApp, Instagram, Facebook and TikTok symbols (footer) | Simple Icons 16.41.0, CC0; the brands' own guidelines apply: link only to our accounts, never alter the shapes |
| `images/logo/*`, `apricus-logo-160.jpg` | Apricus's own logo | Apricus |
| Fonts: Funnel Display, Host Grotesk, Onest | self-hosted via Fontsource | SIL Open Font License |

## Status

**Phase 0 (foundation), December 2026:**
- Moved from the Python static build to Astro. The output was checked identical to the old pages, element by element, in all three languages.
- Translations are now one catalogue per language.
- Fonts are self-hosted.
- Header logo added.
- Preview-only code removed.

**Bug sweep, 15 December 2026** (laptop and phone, EN/RU/LV):
- The hero no longer shows a "photo goes here" placeholder; it shows a sunrise until the real photo arrives.
- Privacy notice page added in three languages (`/en/privacy/`, `/ru/privacy/`, `/lv/privacy/`); the form and footer linked to a missing page before. Draft: Elio confirms the legal name and the 12-month deletion period.
- Apricot text on white (2.8:1) now uses the deeper apricot (5.4:1).
- Phone tap areas: language switch, reason bars, footer links.
- Form fields have proper labels for screen readers; errors are announced.
- The form keeps only the name of the site a visitor came from, not the full address.
- RU and LV prices use a decimal comma everywhere (€209,99).
- Smaller mountain and night-sky images for phones and laptops (srcset).
- The Why section sits centred on phones instead of leaving the lower half empty.

**Logo:** final kit in `brand/logo/` (Elio's logo, refined, with "Apricus" in Funnel Display; built by `node tools/logo/build.mjs`). On the site it appears only in About; header and footer show the name as text. Open: browser-tab icon (needs Elio's choice), share images.

**Waiting:** Netlify site and GitHub connection (Elio's steps).

**Next, Phase 1:**
- real form handling into our own database, with an email alert
- fixed Apply bar on phones
- SEO: meta tags, share cards, structured data, favicon, sitemap, language redirect
- WCAG 2.1 AA, image sizes and speed
- cookie-free funnel events

**Still needed from Elio:**
1. (Done 16 Dec 2026: the hero is the classroom photo, see item 8.)
2. Photos of the other teachers (Elio's is in), and the four teachers' qualifications.
3. Confirmation of prices and payment terms.
4. Where apricusonline.com is registered, and access to the Vercel project that serves it today.
5. Approval of the drafted privacy notice: the school's legal name (and registration number, if any) and how long to keep applications (draft says 12 months).
6. Whether to add French.
7. The TikTok profile link (put it in `CONTACT.tiktok` in `src/data/site.ts`; the footer icon appears once it is set).
8. Confirmation that the students in the hero photo (the classroom, `public/images/hero.webp`) agreed to appear on the site. Until then the file stays on Elio's Mac only, out of git, because this repository is public; without it the hero shows the sunrise picture.
