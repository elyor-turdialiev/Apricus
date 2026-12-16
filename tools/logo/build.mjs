// Builds the Apricus logo kit in brand/logo/ from the polished shapes (tools/logo/shapes.json)
// and the website's heading typeface (Funnel Display 700, from node_modules/@fontsource).
// Usage (from the project root): node tools/logo/build.mjs
//
// Main logo  = ring, sun rays, mountains, laurel, "Apricus" between the mountains and the laurel.
// Symbol     = the same without the word, for small places: the laurel moves up, the mountains reach
//              lower into the laurel and the ring and rays get heavier so they stay clear.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { create } from 'fontkitten';
import { optimize } from 'svgo';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const OUT = path.join(ROOT, 'brand/logo');
const S = JSON.parse(fs.readFileSync(path.join(HERE, 'shapes.json'), 'utf8'));
const FONT = create(fs.readFileSync(path.join(ROOT, 'node_modules/@fontsource/funnel-display/files/funnel-display-latin-700-normal.woff2')));

export const COL = { ink: '#161412', gold: '#EEB02C', maroon: '#611B37', navy: '#1A3D5B' };
const LIGHT = '#F4EFE7', CREAM = '#F7F2EA';
const f2 = v => +v.toFixed(2);
const mapPts = (d, fn) => d.replace(/(-?\d*\.?\d+(?:e-?\d+)?)[\s,]+(-?\d*\.?\d+(?:e-?\d+)?)/g, (_, x, y) => { const [a, b] = fn(+x, +y); return `${f2(a)} ${f2(b)}`; });

// ---------- wordmark: "Apricus" in Funnel Display 700, as outlines ----------
const WORD = { text: 'Apricus', track: 0.005, kern: { Ap: -0.05, ri: 0.015 } };
function setWord(size, x, base) {   // x = left edge of the ink, base = baseline
  const em = FONT.unitsPerEm, s = size / em, t = WORD.text, gl = [...t].map(c => FONT.glyphForCodePoint(c.codePointAt(0)));
  const pos = []; let cx = 0;
  gl.forEach((g, i) => { pos.push(cx); cx += g.advanceWidth + (i < gl.length - 1 ? (WORD.track + (WORD.kern[t[i] + t[i + 1]] || 0)) * em : 0); });
  const ox = x - gl[0].bbox.minX * s, inkW = (pos[gl.length - 1] + gl[gl.length - 1].bbox.maxX - gl[0].bbox.minX) * s;
  const glyphs = gl.map((g, i) => mapPts(g.path.toSVG(), (a, b) => [ox + (pos[i] + a) * s, base - b * s]));
  return { d: glyphs.join(''), glyphs, width: inkW, cap: FONT.capHeight * s, desc: -Math.min(...gl.map(g => g.bbox.minY)) * s };
}
// in the main logo the word sits centred on the logo's axis, cap height 88, its capitals centred at y 779
// (10% larger than first approved, at Elio's request; 24 px clear of the laurel and the mountains)
const W_CAP = 88, W_MID = 779, AXIS = 640;
function crestWord() {
  const size = W_CAP / FONT.capHeight * FONT.unitsPerEm, probe = setWord(size, 0, 0);
  return setWord(size, AXIS - probe.width / 2, W_MID + W_CAP / 2);
}

// ---------- shapes ----------
const R = S.ring;
function ringArc(a0, a1) {
  const p = a => [f2(R.cx + R.r * Math.cos(a)), f2(R.cy + R.r * Math.sin(a))];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0} ${y0}A${f2(R.r)} ${f2(R.r)} 0 1 1 ${x1} ${y1}`;
}
const LAUREL_TOP = 713, LAUREL_BOTTOM = 1067;
// the symbol: laurel raised, ring ends just above the raised laurel tips
const SYM_UP = 56;
function symRingAngles() { const yEnd = LAUREL_TOP - SYM_UP - 14, a = Math.asin((yEnd - R.cy) / R.r); return [Math.PI - a, a]; }

// mountains reach lower into the laurel bowl: most in the middle, nothing at the sides; summit stays put
async function loweredMountains(f = 0.45) {
  const W = 1280, H = 1262;
  const A = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${S.laurel.join('')}" fill-rule="evenodd" transform="translate(0 ${-SYM_UP})"/></svg>`)).ensureAlpha().extractChannel(3).raw().toBuffer();
  const top = new Float32Array(W).fill(H);
  for (let x = 0; x < W; x++) for (let y = 600 - SYM_UP; y < H; y++) if (A[y * W + x] > 127) { top[x] = y; break; }
  const Rm = 40, mn = top.map((_, x) => { let m = H; for (let j = -Rm; j <= Rm; j++) m = Math.min(m, top[Math.min(W - 1, Math.max(0, x + j))]); return m; });
  const sg = 30, K = []; for (let j = -90; j <= 90; j++) K.push(Math.exp(-j * j / (2 * sg * sg)));
  const env = mn.map((_, x) => { let a = 0, w = 0; for (let j = -90; j <= 90; j++) { const xx = Math.min(W - 1, Math.max(0, x + j)); a += mn[xx] * K[j + 90]; w += K[j + 90]; } return a / w; });
  const base = 711, margin = 26, y0 = 470;
  const g = x => f * Math.max(0, env[Math.min(W - 1, Math.max(0, Math.round(x)))] - base - margin);
  const ramp = y => Math.min(1, Math.max(0, (y - y0) / (base - y0))) ** 1.6;
  return S.mountain.map(d => mapPts(d, (x, y) => [x, y + g(x) * ramp(y)]));
}

// ---------- SVG documents ----------
// the ring is an arc: only its two end points move with the box, never its radius values
function ringPart(a0, a1, color, w) {
  const d = ringArc(a0, a1), m = d.match(/^M([\d.]+) ([\d.]+)A([\d.]+) ([\d.]+) 0 1 1 ([\d.]+) ([\d.]+)$/);
  return { ring: true, color, w, raw: m.slice(1).map(Number) };
}
// every file is translated so its box starts at 0 0 (clean for design tools); colours are plain fills
function svgDoc(parts, box, opts) {
  const [x0, y0, w, h] = box;
  const body = parts.map(p => {
    if (p.circle) return `<circle cx="${f2(p.circle[0] - x0)}" cy="${f2(p.circle[1] - y0)}" r="${f2(p.circle[2])}" fill="${p.color}"/>`;
    if (p.ring) {
      const [ax, ay, rx, ry, bx, by] = p.raw;
      return `<path d="M${f2(ax - x0)} ${f2(ay - y0)}A${f2(rx)} ${f2(ry)} 0 1 1 ${f2(bx - x0)} ${f2(by - y0)}" fill="none" stroke="${p.color}" stroke-width="${p.w}"/>`;
    }
    const d = mapPts(p.d, (x, y) => [x - x0, y - y0]);
    return `<path fill="${p.color}"${p.evenodd ? ' fill-rule="evenodd"' : ''}${p.grow ? ` stroke="${p.color}" stroke-width="${p.grow}" stroke-linejoin="round"` : ''} d="${d}"/>`;
  }).join('');
  const title = opts?.title || 'Apricus';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f2(w)}" height="${f2(h)}" viewBox="0 0 ${f2(w)} ${f2(h)}" role="img" aria-label="${title}"><title>${title}</title>${opts?.style || ''}${body}</svg>`;
}
const palette = mono => mono ? { ink: mono, gold: mono, maroon: mono, navy: mono } : COL;

// main logo
const WORDMARK = crestWord();
function logoParts(mono) {
  const c = palette(mono);
  return [ringPart(R.aLeft, R.aRight, c.ink, 9), { d: S.rays.join(''), color: c.gold }, { d: S.mountain.join(''), color: c.maroon, evenodd: true },
    { d: S.laurel.join(''), color: c.navy, evenodd: true }, { d: WORDMARK.d, color: c.ink }];
}
const logoBox = (() => { const x0 = R.cx - R.r - 4.5, y0 = R.cy - R.r - 4.5; return [f2(x0), f2(y0), f2(2 * (R.r + 4.5)), f2(LAUREL_BOTTOM + 1 - y0)]; })();

// symbol (two weights: regular for 48 px and up, small for browser tabs and anything under 48 px)
let MTN_LOW;
const SMALL_RING = 36, DISC_R = R.r + SMALL_RING / 2;
function symbolParts(mono, small = false, disc = false) {
  const c = palette(mono), [a0, a1] = symRingAngles();
  // disc: a cream circle behind the small symbol, so browser tabs show it clearly on light and dark tab bars
  return [...(disc ? [{ circle: [R.cx, R.cy, DISC_R], color: CREAM }] : []),
    ringPart(a0, a1, c.ink, small ? SMALL_RING : 20), { d: S.rays.join(''), color: c.gold, grow: small ? 18 : 4 },
    { d: MTN_LOW.join(''), color: c.maroon, evenodd: true }, { d: mapPts(S.laurel.join(''), (x, y) => [x, y - SYM_UP]), color: c.navy, evenodd: true }];
}
const discBox = [f2(R.cx - DISC_R), f2(R.cy - DISC_R), f2(2 * DISC_R), f2(2 * DISC_R)];
const symBox = small => { const w = small ? 18 : 10, x0 = R.cx - R.r - w, y0 = R.cy - R.r - w; return [f2(x0), f2(y0), f2(2 * (R.r + w)), f2(LAUREL_BOTTOM - SYM_UP + 1 - y0)]; };

// lockup: symbol, then the word to its right (website header, documents, email signature)
function lockupParts(mono) {
  const c = palette(mono), box = symBox(false), h = box[3];
  const cap = h * 0.28, size = cap / FONT.capHeight * FONT.unitsPerEm, gap = h * 0.16;
  const mid = box[1] + h * 0.5;                       // capitals centred on the symbol's middle
  const w = setWord(size, box[0] + box[2] + gap, mid + cap / 2);
  return { parts: [...symbolParts(mono), { d: w.d, color: c.ink }], box: [box[0], box[1], f2(box[2] + gap + w.width + 2), box[3]] };
}
function wordmarkDoc(color) {
  const size = 100 / FONT.capHeight * FONT.unitsPerEm, w = setWord(size, 0, 100);
  return svgDoc([{ d: w.d, color }], [0, 0, f2(w.width), f2(100 + w.desc)]);
}

// ---------- write ----------
const clean = svg => optimize(svg, { multipass: true, plugins: [{ name: 'preset-default', params: { overrides: { cleanupIds: false, convertShapeToPath: false, mergePaths: false } } }] }).data;
const files = {};
const put = (name, svg) => { fs.mkdirSync(path.dirname(path.join(OUT, name)), { recursive: true }); const s = clean(svg); fs.writeFileSync(path.join(OUT, name), s); files[name] = s; return s; };
async function png(svg, width, name, { bg = null, box = null } = {}) {
  const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), vw = +m[1];
  let img = sharp(Buffer.from(svg), { density: 72 * width / vw }).resize({ width });
  if (bg) img = img.flatten({ background: bg });
  const out = path.join(OUT, name); fs.mkdirSync(path.dirname(out), { recursive: true }); await img.png().toFile(out);
}
// place a logo centred on a square background (icons, profile pictures)
async function square(svg, side, name, { bg = CREAM, fill = 0.8, centreY = null } = {}) {
  const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), vw = +m[1], vh = +m[2], k = side * fill / Math.max(vw, vh);
  const w = Math.round(vw * k), h = Math.round(vh * k);
  const img = await sharp(Buffer.from(svg), { density: 72 * k }).resize(w, h).png().toBuffer();
  const top = centreY === null ? Math.round((side - h) / 2) : Math.round(side / 2 - centreY * k);
  const base = bg ? { r: parseInt(bg.slice(1, 3), 16), g: parseInt(bg.slice(3, 5), 16), b: parseInt(bg.slice(5, 7), 16), alpha: 1 } : { r: 0, g: 0, b: 0, alpha: 0 };
  const buf = await sharp({ create: { width: side, height: side, channels: 4, background: base } }).composite([{ input: img, left: Math.round((side - w) / 2), top }]).png().toBuffer();
  if (name) { const out = path.join(OUT, name); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, buf); }
  return buf;
}
// .ico with PNG images inside (all current browsers read this)
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let off = head.length;
  pngs.forEach(([size, buf], i) => { const o = 6 + 16 * i; head.writeUInt8(size >= 256 ? 0 : size, o); head.writeUInt8(size >= 256 ? 0 : size, o + 1); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(buf.length, o + 8); head.writeUInt32LE(off, o + 12); off += buf.length; });
  return Buffer.concat([head, ...pngs.map(p => p[1])]);
}

// ---------- the website's About logo: src/components/about-logo.svg ----------
// The main logo split into its parts, so public/js/site.js "About logo" can assemble it as you scroll:
// the name as one path per letter, the mountains and the sun's rays under a horizon clip (so the sun can rise
// from behind the mountains), each ray carrying its angle, the laurel under a mask the script opens from the
// bottom up, and the circle as two halves that meet at the top.
// A soft dawn glow behind the sun is part of the motion only: it starts hidden (opacity 0), so the logo
// itself is unchanged. Without the script (or with reduced motion) it shows the whole logo.
const MTN_BASE = 711, RAY_IN = 120.6, PIVOT = [640, 1050];
function aboutSvg() {
  const [x0, y0, w, h] = logoBox, mv = d => mapPts(d, (x, y) => [x - x0, y - y0]);
  const rays = S.rays.map(d => {
    const n = d.match(/-?\d*\.?\d+/g).map(Number); let sx = 0, sy = 0, m = 0;
    for (let i = 0; i + 1 < n.length; i += 2) { sx += n[i]; sy += n[i + 1]; m++; }
    let a = Math.atan2(sy / m - S.sun.cy, sx / m - S.sun.cx) * 180 / Math.PI; if (a > 90) a -= 360;   // -90 = straight up
    return `<path class="ae-ray" data-a="${a.toFixed(2)}" d="${mv(d)}"/>`;
  }).join('');
  const pt = a => `${f2(R.cx + R.r * Math.cos(a) - x0)} ${f2(R.cy + R.r * Math.sin(a) - y0)}`, r = f2(R.r), ov = 0.012;   // halves overlap a hair at the top: no seam
  const ring = `<path class="ae-ring" d="M${pt(R.aLeft)}A${r} ${r} 0 0 1 ${pt(1.5 * Math.PI + ov)}"/><path class="ae-ring" d="M${pt(R.aRight)}A${r} ${r} 0 0 0 ${pt(-0.5 * Math.PI - ov)}"/>`;
  const full = `M0 0H${w}V${h}H0Z`;
  const data = [`data-sun="${f2(S.sun.cx - x0)} ${f2(S.sun.cy - y0)} ${RAY_IN}"`, `data-ring="${f2(R.cx - x0)} ${f2(R.cy - y0)}"`,
    `data-pivot="${f2(PIVOT[0] - x0)} ${f2(PIVOT[1] - y0)}"`, `data-rise="${f2(MTN_BASE - 467 + 12)}"`].join(' ');
  return `<svg class="ae" viewBox="0 0 ${w} ${h}" ${data} role="img" aria-labelledby="ae-t"><title id="ae-t">The Apricus logo</title>`
    + `<defs><radialGradient id="ae-gl"><stop offset="0" stop-color="#F7C65A" stop-opacity=".62"/><stop offset=".42" stop-color="${COL.gold}" stop-opacity=".22"/><stop offset="1" stop-color="#F0782F" stop-opacity="0"/></radialGradient><clipPath id="ae-hz"><rect width="${w}" height="${f2(MTN_BASE + 0.5 - y0)}"/></clipPath>`
    + `<mask id="ae-lm" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">${['.08', '.2', '.38', '.62', '1'].map(o => `<path class="ae-wf" fill="#fff" fill-opacity="${o}" d="${full}"/>`).join('')}</mask></defs>`
    + `<circle class="ae-glow" cx="${f2(S.sun.cx - x0)}" cy="${f2(S.sun.cy - y0)}" r="330" fill="url(#ae-gl)" opacity="0"/>`
    + `<g clip-path="url(#ae-hz)"><g class="ae-rays" fill="${COL.gold}">${rays}</g></g>`
    + `<g clip-path="url(#ae-hz)"><path class="ae-mtn" fill="${COL.maroon}" fill-rule="evenodd" d="${mv(S.mountain.join(''))}"/></g>`
    + `<g mask="url(#ae-lm)"><path class="ae-laurel" fill="${COL.navy}" fill-rule="evenodd" d="${mv(S.laurel.join(''))}"/></g>`
    + `<g class="ae-rings" fill="none" stroke="${COL.ink}" stroke-width="9">${ring}</g>`
    + `<g class="ae-word" fill="${COL.ink}">${WORDMARK.glyphs.map(d => `<path class="ae-ch" d="${mv(d)}"/>`).join('')}</g></svg>\n`;
}
fs.writeFileSync(path.join(ROOT, 'src/components/about-logo.svg'), aboutSvg());

MTN_LOW = await loweredMountains();
for (const dir of ['svg', 'png', 'icons', 'social']) fs.rmSync(path.join(OUT, dir), { recursive: true, force: true });   // README.md stays

// vector files
const logo = put('svg/apricus-logo.svg', svgDoc(logoParts(), logoBox));
put('svg/apricus-logo-ink.svg', svgDoc(logoParts(COL.ink), logoBox));
const logoLight = put('svg/apricus-logo-light.svg', svgDoc(logoParts(LIGHT), logoBox));
const sym = put('svg/apricus-symbol.svg', svgDoc(symbolParts(), symBox(false)));
put('svg/apricus-symbol-ink.svg', svgDoc(symbolParts(COL.ink), symBox(false)));
put('svg/apricus-symbol-light.svg', svgDoc(symbolParts(LIGHT), symBox(false)));
const symSmall = put('svg/apricus-symbol-small.svg', svgDoc(symbolParts(null, true), symBox(true)));
const lk = lockupParts(), lkL = lockupParts(LIGHT), lkI = lockupParts(COL.ink);
const lockup = put('svg/apricus-lockup.svg', svgDoc(lk.parts, lk.box));
put('svg/apricus-lockup-ink.svg', svgDoc(lkI.parts, lkI.box));
const lockupLight = put('svg/apricus-lockup-light.svg', svgDoc(lkL.parts, lkL.box));
put('svg/apricus-wordmark.svg', wordmarkDoc(COL.ink));
put('svg/apricus-wordmark-light.svg', wordmarkDoc(LIGHT));

// pictures (transparent background)
for (const w of [512, 1024, 2048]) await png(logo, w, `png/apricus-logo-${w}.png`);
await png(logoLight, 1024, 'png/apricus-logo-light-1024.png');
for (const w of [256, 512]) await png(sym, w, `png/apricus-symbol-${w}.png`);
await png(lockup, 1200, 'png/apricus-lockup-1200.png');
await png(lockupLight, 1200, 'png/apricus-lockup-light-1200.png');

// website icons: the small symbol on a cream disc (clear on light and dark browser tabs)
const favicon = put('icons/favicon.svg', svgDoc(symbolParts(null, true, true), discBox));
const fav = await Promise.all([16, 32, 48].map(async s => [s, await square(favicon, s, null, { bg: null, fill: 1 })]));
fs.writeFileSync(path.join(OUT, 'icons/favicon.ico'), ico(fav));
fs.writeFileSync(path.join(OUT, 'icons/favicon-32.png'), fav[1][1]);
await square(sym, 180, 'icons/apple-touch-icon.png', { fill: 0.78 });
await square(sym, 192, 'icons/icon-192.png', { fill: 0.8 });
await square(sym, 512, 'icons/icon-512.png', { fill: 0.8 });
await square(sym, 512, 'icons/icon-maskable-512.png', { fill: 0.62 });   // stays inside Android's round crop

// profile picture: the ring's circle sits in the middle of the round crop
const ringCentreY = R.cy - logoBox[1];
await square(logo, 1080, 'social/apricus-profile-1080.png', { fill: 0.82, centreY: ringCentreY });

const list = Object.keys(files).length + ' SVG files; ' + fs.readdirSync(path.join(OUT, 'png')).length + ' pictures; ' + fs.readdirSync(path.join(OUT, 'icons')).length + ' icons';
console.log('brand/logo:', list);
for (const [n, s] of Object.entries(files)) console.log(n.padEnd(34), (s.length / 1024).toFixed(1) + ' KB');
