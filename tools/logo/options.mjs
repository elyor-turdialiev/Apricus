// Run: node tools/logo/options.mjs <out-dir with fonts/ and original.jpg>. Writes index.html + close-up pages there.
// Draws three refined Apricus logo versions as SVG and writes a comparison page.
// All five parts stay: circle (family), sun rays (improvement), mountains (hardships),
// laurel (learning that never stops), APRICUS wordmark under the wreath.
import fs from 'node:fs';
const OUT = (process.argv[2] || new URL('./', import.meta.url).pathname).replace(/\/?$/, '/');

const COL = { gold: '#EDB02E', maroon: '#611B37', navy: '#1A3D5B', ink: '#161412' };
const r1 = n => Math.round(n * 10) / 10;
const pt = p => `${r1(p[0])} ${r1(p[1])}`;
const rad = d => (d * Math.PI) / 180;
const polar = (c, r, d) => [c[0] + r * Math.cos(rad(d)), c[1] + r * Math.sin(rad(d))];
const dirv = d => [Math.cos(rad(d)), Math.sin(rad(d))];
const A = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const poly = ps => 'M' + ps.map(pt).join('L') + 'Z';
const mirrorX = ps => ps.map(([x, y]) => [1000 - x, y]);

// ---- parts ---------------------------------------------------------------
function leaf(base, deg, L, W, a = 0.18, b = 0.64) {
  const u = dirv(deg), n = [-u[1], u[0]], w = W * 0.72;
  const tip = A(base, u, L);
  const c1 = A(A(base, u, L * a), n, w), c2 = A(A(base, u, L * b), n, w * 0.78);
  const c3 = A(A(base, u, L * b), n, -w * 0.78), c4 = A(A(base, u, L * a), n, -w);
  return `M${pt(base)}C${pt(c1)} ${pt(c2)} ${pt(tip)}C${pt(c3)} ${pt(c4)} ${pt(base)}Z`;
}

// one laurel branch on the left; the right one is its mirror image
function branch(o) {
  const { c, r, a0, a1, n, L0, L1, W0, W1, spread, inner = 0.9, innerSpread = spread, stub = 0, stubTurn = 30, endLeaf = true, off = 0.35 } = o;
  const leaves = [];
  for (let i = 0; i < n; i++) {
    const t = (i + off) / n, th = a0 + (a1 - a0) * t;
    const L = L0 + (L1 - L0) * t, W = W0 + (W1 - W0) * t;
    leaves.push(leaf(polar(c, r, th), th + 90 - spread, L, W));
    if (inner) {
      const t2 = Math.min(1, (i + off + 0.5) / n), th2 = a0 + (a1 - a0) * t2;
      leaves.push(leaf(polar(c, r, th2), th2 + 90 + innerSpread, L * inner, W * inner));
    }
  }
  if (endLeaf) leaves.push(leaf(polar(c, r, a1 - 1), a1 + 90 - 6, L1 * 1.1, W1 * 0.95));
  const s0 = polar(c, r, a0), s1 = polar(c, r, a1);
  let stem = `M${pt(s0)}A${r} ${r} 0 0 1 ${pt(s1)}`;
  if (stub) stem += `M${pt(s0)}L${pt(A(s0, dirv(a0 - 90 + stubTurn), stub))}`;
  return { leaves: leaves.join(''), stem };
}

function rays(c, n, a0, a1, rIn, rL, rS) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const th = a0 + ((a1 - a0) * i) / (n - 1);
    d += `M${pt(polar(c, rIn, th))}L${pt(polar(c, i % 2 ? rS : rL, th))}`;
  }
  return d;
}

const arc = (c, r, a0, a1) => {
  const large = (a1 - a0) % 360 > 180 ? 1 : 0;
  return `M${pt(polar(c, r, a0))}A${r} ${r} 0 ${large} 1 ${pt(polar(c, r, a1))}`;
};

// ---- mountains ---------------------------------------------------------------
// A peak is two ridges from the apex (left, right), each a polyline running down to the base.
const peak = (left, right) => [...left.slice().reverse(), ...right.slice(1)];
function sampleRidge(r, ts) {
  const seg = []; let tot = 0;
  for (let i = 0; i < r.length - 1; i++) {
    const a = r[i], b = r[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    seg.push({ a, b, len, s: tot }); tot += len;
  }
  return ts.map(t => {
    const d = t * tot, s = seg.find(q => d <= q.s + q.len) || seg[seg.length - 1], k = (d - s.s) / s.len;
    return { p: [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k], u: [(s.b[0] - s.a[0]) / s.len, (s.b[1] - s.a[1]) / s.len] };
  });
}
// the sunlit face: a band just inside a ridge, its inner edge broken into fingers of snow
function litFace(ridge, { gap = 11, deep = 64, shallow = 24, n = 11, t0 = 0.04, t1 = 0.86, side = 1, power = 0.7 } = {}) {
  const ts = Array.from({ length: n }, (_, i) => t0 + ((t1 - t0) * i) / (n - 1));
  const S = sampleRidge(ridge, ts);
  const nrm = u => (side > 0 ? [-u[1], u[0]] : [u[1], -u[0]]);
  const inset = S.map(s => A(s.p, nrm(s.u), gap));
  // fingers slant down the slope, with slightly uneven depths so they read as snow, not stairs
  const vary = [1, 0.82, 1.12, 0.9, 1.04, 0.86, 1.1, 0.94, 1, 0.88, 1.06];
  const slant = (t1 - t0) / (n - 1) * 0.9;
  const J = sampleRidge(ridge, ts.map((t, i) => (i % 2 && i < n - 1 ? t + slant : t)));
  const jag = J.map((s, i) => {
    const env = Math.sin(Math.PI * (i / (n - 1))) ** power;
    const d = i === 0 || i === n - 1 ? 0 : (i % 2 ? deep * vary[i % vary.length] : shallow) * env;
    return A(s.p, nrm(s.u), gap + 3 + d);
  });
  return [...inset, ...jag.reverse()];
}
// offset a convex polygon inward by d (for outlined snow caps)
function inset(poly, d) {
  const n = poly.length, lines = [];
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len; // inward for clockwise polygons in screen space
    lines.push([[a[0] + nx * d, a[1] + ny * d], [b[0] + nx * d, b[1] + ny * d]]);
  }
  return lines.map((l, i) => {
    const m = lines[(i + n - 1) % n];
    const [p1, p2] = m, [p3, p4] = l;
    const den = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
    const t = ((p1[0] - p3[0]) * (p3[1] - p4[1]) - (p1[1] - p3[1]) * (p3[0] - p4[0])) / den;
    return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
  });
}
const maskOf = (id, cut, extra = '') => `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1100"><rect width="1000" height="1100" fill="#fff"/>${cut.map(s => `<path d="${poly(s)}" fill="#000"/>`).join('')}${extra}</mask>`;
const laurelSvg = (lau, col, sw) => `<g fill="${col}"><path d="${lau.leaves}"/><path d="${lau.stem}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>
    <g transform="matrix(-1 0 0 1 1000 0)"><path d="${lau.leaves}"/><path d="${lau.stem}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/></g></g>`;

// ---- the three versions ------------------------------------------------------
// Each returns { body(id, pal), view:[x,y,w,h], wordY } in a 1000-wide space.

// 1. Classic crest: closest to the original. Open circle on top, laurel closing it below,
//    alternating rays, three peaks with snow on their sunlit sides.
function classic(small = false) {
  const C = [500, 500], ringR = 372;
  const lau = branch({ c: C, r: 352, a0: 97, a1: 158, n: small ? 3 : 5, L0: small ? 120 : 96, L1: small ? 92 : 70, W0: small ? 56 : 44, W1: small ? 44 : 34, spread: 42, inner: small ? 0.8 : 0.78, innerSpread: 34, stub: small ? 0 : 112, stubTurn: 36 });
  const ry = small ? rays([500, 470], 11, 190, 350, 150, 276, 226) : rays([500, 470], 21, 188, 352, 136, 262, 214);
  const mainL = [[486, 388], [458, 434], [436, 466], [408, 516], [380, 548], [340, 584], [296, 628], [258, 700]];
  const mainR = [[486, 388], [516, 426], [544, 466], [570, 498], [596, 552], [626, 620], [654, 700]];
  const rightL = [[642, 448], [616, 468], [590, 500], [564, 546], [540, 620], [520, 700]];
  const rightR = [[642, 448], [668, 472], [698, 516], [722, 566], [744, 630], [760, 700]];
  const leftL = [[364, 536], [338, 566], [306, 606], [272, 652], [244, 700]];
  const leftR = [[364, 536], [390, 562], [416, 600], [440, 700]];
  const lit = small
    ? [litFace(mainR, { n: 7, deep: 70, shallow: 30, gap: 14 })]
    : [litFace(mainR, { n: 11, deep: 66, shallow: 24 }), litFace(rightR, { n: 9, deep: 46, shallow: 18, t1: 0.8 }), litFace(leftL, { n: 7, deep: 30, shallow: 12, side: -1, t1: 0.7 })];
  const body = (id, pal) => `
    <defs>${maskOf(id + 'b', lit.slice(1))}${maskOf(id + 'f', lit.slice(0, 1))}</defs>
    <path d="${arc(C, ringR, 160, 380)}" fill="none" stroke="${pal.ring}" stroke-width="${small ? 28 : 15}" stroke-linecap="round"/>
    <path d="${ry}" stroke="${pal.rays}" stroke-width="${small ? 26 : 13}" stroke-linecap="round" fill="none"/>
    <g fill="${pal.mountain}"><g mask="url(#${id}b)"><path d="${poly(peak(rightL, rightR))}"/><path d="${poly(peak(leftL, leftR))}"/></g>
    <path d="${poly(peak(mainL, mainR))}" mask="url(#${id}f)"/></g>
    ${laurelSvg(lau, pal.laurel, small ? 14 : 8)}`;
  return { body, view: [100, 100, 800, 830], wordY: 1036 };
}

// 2. Sunrise seal: a closed circle (family, unbroken) holding the sun rising behind the
//    mountains; the laurel wraps the circle from outside. Strongest at small sizes.
function seal(small = false) {
  const C = [500, 470], R = 300;
  const lau = branch({ c: C, r: 356, a0: 97, a1: 204, n: small ? 4 : 7, L0: small ? 112 : 88, L1: small ? 78 : 56, W0: small ? 54 : 42, W1: small ? 40 : 28, spread: 42, inner: small ? 0 : 0.6, innerSpread: 54, stub: small ? 0 : 104, stubTurn: 40 });
  const sunC = [500, 528];
  const ry = small ? rays(sunC, 9, 200, 340, 152, 222, 200) : rays(sunC, 17, 196, 344, 144, 218, 186);
  const mainL = [[474, 404], [448, 444], [424, 478], [396, 512], [356, 548], [304, 584], [240, 624], [150, 680], [150, 900]];
  const mainR = [[474, 404], [502, 440], [530, 478], [556, 508], [584, 560], [612, 640], [640, 900]];
  const rightL = [[650, 456], [624, 476], [596, 506], [570, 560], [560, 900]];
  const rightR = [[650, 456], [676, 480], [708, 522], [748, 562], [800, 600], [860, 640], [860, 900]];
  const lit = small
    ? [litFace(mainR, { n: 7, deep: 70, shallow: 30, gap: 14, t1: 0.6 })]
    : [litFace(mainR, { n: 11, deep: 62, shallow: 22, t1: 0.62 }), litFace(rightR, { n: 9, deep: 44, shallow: 16, t1: 0.6 })];
  const body = (id, pal) => `
    <defs><clipPath id="${id}c"><circle cx="${C[0]}" cy="${C[1]}" r="${R - 1}"/></clipPath>${maskOf(id + 's', [peak(mainL, mainR), peak(rightL, rightR)])}${maskOf(id + 'b', lit.slice(1))}${maskOf(id + 'f', lit.slice(0, 1))}</defs>
    <g clip-path="url(#${id}c)">
      <g mask="url(#${id}s)"><circle cx="${sunC[0]}" cy="${sunC[1]}" r="${small ? 112 : 106}" fill="${pal.rays}"/>
      <path d="${ry}" stroke="${pal.rays}" stroke-width="${small ? 24 : 12}" stroke-linecap="round" fill="none"/></g>
      <g fill="${pal.mountain}"><path d="${poly(peak(rightL, rightR))}" mask="url(#${id}b)"/><path d="${poly(peak(mainL, mainR))}" mask="url(#${id}f)"/></g>
    </g>
    <circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="${pal.ring}" stroke-width="${small ? 32 : 18}"/>
    ${laurelSvg(lau, pal.laurel, small ? 14 : 8)}`;
  return { body, view: [70, 70, 860, 860], wordY: 1016 };
}

// 3. Modern line: one even line weight, fewer and bolder parts. Equal rays, two clean
//    peaks whose snow caps are outlined, four leaf pairs a side.
function modern(small = false) {
  const C = [500, 500], R = 360, sw = small ? 34 : 18;
  const lau = branch({ c: C, r: R, a0: 100, a1: 164, n: small ? 3 : 4, L0: small ? 120 : 98, L1: small ? 98 : 78, W0: small ? 60 : 44, W1: small ? 50 : 38, spread: 44, inner: small ? 0 : 0.84, innerSpread: 44, endLeaf: !small, off: 0.15 });
  const ry = rays([500, 560], small ? 7 : 9, 200, 340, small ? 190 : 184, 266, 266);
  const main = [[470, 372], [700, 700], [240, 700]];
  const second = [[652, 488], [790, 700], [540, 700]];
  const cap = (tri, frac, teeth) => {
    const [a, r, l] = inset(tri, sw * 0.9), y = a[1] + (l[1] - a[1]) * frac;
    const xl = a[0] + (l[0] - a[0]) * ((y - a[1]) / (l[1] - a[1])), xr = a[0] + (r[0] - a[0]) * ((y - a[1]) / (r[1] - a[1]));
    const pts = [a, [xr, y]];
    for (let i = 1; i < teeth * 2; i++) pts.push([xr - ((xr - xl) * i) / (teeth * 2), y + (i % 2 ? 22 : 0) * (small ? 1.6 : 1)]);
    pts.push([xl, y]);
    return pts;
  };
  const capMain = cap(main, 0.36, 3), capSecond = cap(second, 0.42, 2);
  const body = (id, pal) => `
    <defs>${maskOf(id + 'b', small ? [] : [capSecond], `<path d="${poly(main)}" fill="#000" stroke="#000" stroke-width="${sw * 1.6}" stroke-linejoin="round"/>`)}${maskOf(id + 'f', [capMain])}</defs>
    <path d="${arc(C, R, 172, 368)}" fill="none" stroke="${pal.ring}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="${ry}" stroke="${pal.rays}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>
    <g fill="${pal.mountain}" stroke="${pal.mountain}" stroke-width="${sw * 0.5}" stroke-linejoin="round"><path d="${poly(second)}" mask="url(#${id}b)"/><path d="${poly(main)}" mask="url(#${id}f)"/></g>
    ${laurelSvg(lau, pal.laurel, small ? 16 : 10)}`;
  return { body, view: [110, 110, 780, 780], wordY: 1006 };
}

const VERSIONS = [
  { key: 'classic', name: 'Classic crest', make: classic, word: { family: 'Libre Baskerville', size: 100, track: 0.22, weight: 400 },
    note: 'Closest to your logo. Same open circle, alternating rays and three-peak mountain, drawn cleanly. Laurel closes the circle; APRICUS in classic Roman capitals under the wreath.' },
  { key: 'seal', name: 'Sunrise seal', make: seal, word: { family: 'Funnel Display', size: 112, track: 0.16, weight: 600 },
    note: 'The circle closes fully, the sun rises behind the mountains, and the laurel wraps the circle from outside. APRICUS in the site’s own heading font. Reads best at small sizes.' },
  { key: 'modern', name: 'Modern line', make: modern, word: { family: 'Bricolage Grotesque', size: 112, track: 0.1, weight: 700 },
    note: 'One even line weight and fewer, bolder parts: nine rays, two clean peaks with outlined snow, four leaf pairs a side. APRICUS in a bold, friendly sans close to the weight of your original.' },
];

const FULL = { ring: COL.ink, rays: COL.gold, mountain: COL.maroon, laurel: COL.navy, word: COL.ink };
const LIGHT = { ring: '#F4EFE7', rays: COL.gold, mountain: '#F4EFE7', laurel: '#F4EFE7', word: '#F4EFE7' };

let uid = 0;
function emblem(v, small, pal, cls) {
  const g = v.make(small), id = `${v.key}${uid++}`;
  const [x, y, w, h] = g.view;
  return `<svg class="${cls}" viewBox="${x} ${y} ${w} ${h}" role="img" aria-label="Apricus">${g.body(id, pal)}</svg>`;
}
function lockup(v, pal) {
  const g = v.make(false), id = `${v.key}${uid++}`;
  const [x, y, w] = g.view, wd = v.word;
  return `<svg class="lock" viewBox="${x} ${y} ${w} ${g.wordY + 60 - y}" role="img" aria-label="Apricus">${g.body(id, pal)}
    <text x="${500 + wd.track * wd.size / 2}" y="${g.wordY}" text-anchor="middle" font-family="${wd.family}" font-weight="${wd.weight}" font-size="${wd.size}" letter-spacing="${wd.track}em" fill="${pal.word}" style="padding-left:${wd.track}em">APRICUS</text></svg>`;
}

const cards = VERSIONS.map((v, i) => `
  <article class="card">
    <h2>${i + 1}. ${v.name}</h2>
    <div class="big">${lockup(v, FULL)}</div>
    <p>${v.note}</p>
    <div class="uses">
      <div class="hdr"><span class="mk">${emblem(v, true, FULL, 'e40')}</span><b>Apricus</b><span class="nav">Programmes&nbsp;&nbsp;About&nbsp;&nbsp;Team</span></div>
      <div class="fav"><span>${emblem(v, true, FULL, 'e32')}</span><span>${emblem(v, true, FULL, 'e16')}</span><small>Browser tab</small></div>
      <div class="dark">${lockup(v, LIGHT)}</div>
    </div>
  </article>`).join('');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Apricus logo: three refined versions</title>
<style>
@font-face{font-family:'Libre Baskerville';src:url(fonts/LibreBaskerville-Regular.ttf)}
@font-face{font-family:'Bricolage Grotesque';font-weight:700;src:url(fonts/BricolageGrotesque-Bold.ttf)}
@font-face{font-family:'Funnel Display';font-weight:600;src:url(fonts/funnel-display-latin-600-normal.woff2)}
@font-face{font-family:'Host Grotesk';font-weight:400;src:url(fonts/host-grotesk-latin-400-normal.woff2)}
@font-face{font-family:'Host Grotesk';font-weight:600;src:url(fonts/host-grotesk-latin-600-normal.woff2)}
*{box-sizing:border-box}body{margin:0;background:#F7F2EA;color:#161412;font:16px/1.5 'Host Grotesk',sans-serif}
main{max-width:1240px;margin:0 auto;padding:40px 24px 64px}
h1{font:600 clamp(28px,3vw,40px)/1.1 'Funnel Display',sans-serif;margin:0 0 8px}
.lead{color:#5E574E;margin:0 0 28px;max-width:70ch}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
@media(max-width:900px){.grid{grid-template-columns:1fr}}
.card{background:#fff;border-radius:20px;padding:24px;display:flex;flex-direction:column}
h2{font:600 22px/1.2 'Funnel Display',sans-serif;margin:0 0 12px}
.big{display:grid;place-items:center;padding:8px 0 4px;height:340px}.big .lock{max-height:330px}.lock{width:100%;max-width:330px;height:auto}
.card p{color:#5E574E;font-size:15px;margin:12px 0 18px;min-height:6.2em}
.uses{display:grid;gap:12px;margin-top:auto}
.hdr{display:flex;align-items:center;gap:10px;border:1px solid rgba(22,20,18,.12);border-radius:14px;padding:10px 14px;font-size:14px}
.hdr b{font:600 19px 'Funnel Display',sans-serif}.hdr .nav{margin-left:auto;color:#5E574E;font-size:12px;white-space:nowrap}
.e40{width:40px;height:40px}.e32{width:32px;height:32px}.e16{width:16px;height:16px}
.fav{display:flex;align-items:center;gap:14px;border:1px solid rgba(22,20,18,.12);border-radius:14px;padding:10px 14px}.fav small{color:#5E574E;margin-left:auto}
.dark{background:#161412;border-radius:14px;display:grid;place-items:center;padding:18px}.dark .lock{max-width:150px}
</style></head><body><main>
<h1>Apricus logo: three refined versions</h1>
<p class="lead">All five parts stay with their meaning: the circle (family), sun rays (improvement), mountains (hardships), laurel (learning that never stops) and APRICUS under the wreath. Original colours: gold, maroon, navy. Each card also shows the logo in the site header, as a browser-tab icon, and on a dark background.</p>
<div class="grid">${cards}</div>
<p class="lead" style="margin-top:24px">Your original, for comparison:</p>
<img src="original.jpg" width="220" height="217" alt="The original Apricus logo" style="border-radius:20px">
</main></body></html>`;

fs.writeFileSync(OUT + 'index.html', html);
console.log('wrote', OUT + 'index.html', html.length);

// close-up pages for checking detail: one-<key>.html (full lockup) and small-<key>.html (header mark at 4 sizes)
const head = html.slice(0, html.indexOf('</style>')) + 'body{background:#fff}.solo{display:flex;gap:24px;align-items:center;justify-content:center;height:100vh}.solo .lock{height:96vh;width:auto;max-width:none}</style></head><body>';
for (const v of VERSIONS) {
  fs.writeFileSync(`${OUT}one-${v.key}.html`, `${head}<div class="solo">${lockup(v, FULL)}</div></body></html>`);
  fs.writeFileSync(`${OUT}small-${v.key}.html`, `${head}<div class="solo">${[256, 96, 40, 32, 16].map(s => emblem(v, true, FULL, '').replace('<svg ', `<svg width="${s}" height="${s}" `)).join('')}<div style="background:#161412;padding:20px;border-radius:14px">${lockup(v, LIGHT).replace('class="lock"', 'width="200"')}</div></div></body></html>`);
}
