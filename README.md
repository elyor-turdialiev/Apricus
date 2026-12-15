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

The page shows them as soon as the file exists; until then it shows the placeholder or the teacher's initials.

## The home page, top to bottom (the sales funnel)

1. **Hero**: the promise, Apply now, 13 years · 600+ students · 8+ teachers.
2. **Why Apricus**: a real sunrise drawn as you scroll, six reasons.
3. **Programmes**: nine programmes on a mountain chain; each opens its ways to take it, prices and an Apply button.
4. **Stories**: student testimonials, unedited.
5. **About**: Elio's logo drawn piece by piece, with what each part means.
6. **Team**: teacher cards with statements and qualifications.
7. **FAQ**: most asked first.
8. **How it works**: seven steps from sunrise to the night sky.
9. **Apply**: three short questions, plus WhatsApp.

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
| `images/logo/*`, `apricus-logo-160.jpg` | Apricus's own logo | Apricus |
| Fonts: Funnel Display, Host Grotesk, Onest | self-hosted via Fontsource | SIL Open Font License |

## Status

**Phase 0 (foundation), December 2026:**
- Moved from the Python static build to Astro. The output was checked identical to the old pages, element by element, in all three languages.
- Translations are now one catalogue per language.
- Fonts are self-hosted.
- Header logo added.
- Preview-only code removed.

**Waiting:** Netlify site and GitHub connection (Elio's steps).

**Next, Phase 1:**
- real form handling into our own database, with an email alert
- privacy page in three languages
- fixed Apply bar on phones
- SEO: meta tags, share cards, structured data, favicon, sitemap, language redirect
- WCAG 2.1 AA, image sizes and speed
- cookie-free funnel events

**Still needed from Elio:**
1. A real lesson photo for the hero.
2. Teacher photos, and the four teachers' qualifications.
3. Confirmation of prices and payment terms.
4. Where apricusonline.com is registered, and access to the Vercel project that serves it today.
5. The privacy notice text, or approval of a draft.
6. Whether to add French.
