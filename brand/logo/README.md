# Apricus logo kit

Final logo, approved by Elio on 15 Dec 2026. Every file here is built by `tools/logo/build.mjs`, so
don't edit them by hand: change the script and run `node tools/logo/build.mjs` from the project root.

## The logo and what it means

| Part | Meaning |
|---|---|
| Circle | family: teachers, students and parents on the same side |
| Sun rays | improvement (*apricus*: sunlit) |
| Mountains | hardships |
| Laurel | learning that never stops |
| Apricus | the name, set in Funnel Display Bold, the typeface of the website's headings |

The word sits between the mountains and the laurel. Its letters are drawn as shapes, so the files
need no font.

## Which file to use

| Where | File |
|---|---|
| Large spaces: About page, documents, print, certificates | `svg/apricus-logo.svg` |
| Website header, email signature, letterhead | `svg/apricus-lockup.svg` (symbol with the name beside it) |
| Small square or round spaces, 48 px and up | `svg/apricus-symbol.svg` |
| Under 48 px | `svg/apricus-symbol-small.svg` (heavier ring and rays) |
| Dark backgrounds, video | `svg/apricus-logo-light.svg`, `apricus-lockup-light.svg`, `apricus-symbol-light.svg` |
| One colour: stamps, embroidery, engraving | `svg/apricus-logo-ink.svg`, `apricus-symbol-ink.svg`, `apricus-lockup-ink.svg` |
| The name on its own | `svg/apricus-wordmark.svg` (`-light` for dark backgrounds) |
| Instagram, WhatsApp, Facebook profile picture | `social/apricus-profile-1080.png` |
| Apps that can't take SVG (Word, Canva, slides) | `png/` (transparent background) |
| Website icons | `icons/`: see below |

The symbol leaves out the word because it can't be read at small sizes. Without the word, the laurel
moves up and the mountains reach a little lower, so the circle stays full.

### Website icons

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

For a web app manifest: `icon-192.png`, `icon-512.png` and `icon-maskable-512.png` (purpose "maskable").
The browser-tab icon sits on a cream disc, so it stays clear on light and dark tab bars.

## Colours

| | HEX | RGB |
|---|---|---|
| Ring and name (ink) | `#161412` | 22 20 18 |
| Sun (gold) | `#EEB02C` | 238 176 44 |
| Mountains (maroon) | `#611B37` | 97 27 55 |
| Laurel (navy) | `#1A3D5B` | 26 61 91 |
| Light version on dark | `#F4EFE7` | 244 239 231 |
| Icon background (cream) | `#F7F2EA` | 247 242 234 |

For print, give the printer the HEX values and ask them to match them; don't guess CMYK values.

## Size and space

- Main logo: at least 120 px wide on screens, 30 mm in print. Smaller than that, use the lockup or the symbol.
- Lockup: at least 32 px tall. Symbol: at least 48 px (smaller: `apricus-symbol-small.svg`).
- Free space around the logo: at least one tenth of its width on every side.

## Please don't

- Stretch, squash, rotate or crop it.
- Change the colours, other than the light and one-colour versions here.
- Add shadows, outlines, gradients or effects.
- Move or resize the parts, or retype the name in another font.
- Put the full-colour logo on a dark or busy background (use the light version).

## How it was made

1. `tools/logo/trace.mjs` traced Elio's original logo (`public/images/logo/source/apricus-logo-original.jpg`)
   into vector shapes in their original places, with sharper mountain peaks (`tools/logo/layers.json`).
2. `tools/logo/polish.mjs` refined them (`tools/logo/shapes.json`):
   - the laurel made exactly symmetric;
   - the sun rays evenly spaced from one centre, in line with the summit.
3. `tools/logo/build.mjs` draws the thinner ring, adds the name, makes the symbol and writes this kit.
