// Polish pass on the traced Apricus shapes: reads layers.json (from trace.mjs), writes shapes.json (used by build.mjs).
// - laurel: made exactly symmetric (left branch mirrored) and re-traced at 4x for smooth, even curves
// - rays: rebuilt as a regular sunburst: one centre on the logo's axis, even spacing, two lengths, one taper
// - mountains: summit moved onto the axis (0.9 px); shapes otherwise as traced and sharpened
// - ring: exact arc, unchanged
import fs from 'fs';
import * as V from './vec.mjs';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
const HERE = fileURLToPath(new URL('./', import.meta.url));
const L = JSON.parse(fs.readFileSync(HERE + 'layers.json', 'utf8'));
const f2 = v => +v.toFixed(2);
const AXIS = 640;

// ---------- laurel ----------
const S = 4, X0 = 196, Y0 = 700, WW = (1084 - X0) * S, HH = (1080 - Y0) * S;
const d = L.laurel.join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WW}" height="${HH}" viewBox="${X0} ${Y0} ${WW / S} ${HH / S}">
<defs><clipPath id="c"><rect x="0" y="0" width="${AXIS}" height="1300"/></clipPath></defs>
<g clip-path="url(#c)"><path fill="#000" fill-rule="evenodd" d="${d}"/></g>
<g transform="translate(${2 * AXIS} 0) scale(-1 1)"><g clip-path="url(#c)"><path fill="#000" fill-rule="evenodd" d="${d}"/></g></g></svg>`;
const alpha = await sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
const field = new Float32Array(WW * HH); for (let i = 0; i < field.length; i++) field[i] = alpha[i] / 255;
V.setDims(WW, HH);
const laurel = V.traceField(field, { scale: S, ox: X0, oy: Y0, smooth: 1.8, cornerDeg: 50, cornerK: 8, error: 0.2, pre: 0.5, minArea: 20 });

// ---------- rays ----------
const C = [AXIS, 477.9], R_IN = 120.6, R_LONG = 226, R_SHORT = 165.5, W_IN = 7.1, W_LONG = 12.4, W_SHORT = 9.2, STEP = 11.45;
const rays = [];
for (let k = -9; k <= 9; k++) {
  const long = Math.abs(k) % 2 === 1, a = (-90 + k * STEP) * Math.PI / 180;
  const ro = long ? R_LONG : R_SHORT, wo = long ? W_LONG : W_SHORT;
  const u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]];
  const P = (r, w) => [C[0] + u[0] * r + n[0] * w / 2, C[1] + u[1] * r + n[1] * w / 2];
  const pts = [P(R_IN, W_IN), P(ro, wo), P(ro, -wo), P(R_IN, -W_IN)];
  rays.push('M' + pts.map(p => `${f2(p[0])} ${f2(p[1])}`).join('L') + 'Z');
}

// ---------- mountains: summit onto the axis ----------
const shift = AXIS - 640.89;
const mountain = L.mountain.map(p => p.replace(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (_, x, y) => `${f2(+x + shift)} ${y}`));

fs.writeFileSync(HERE + 'shapes.json', JSON.stringify({ W: L.W, H: L.H, ring: L.ring, rays, mountain, laurel, sun: { cx: C[0], cy: C[1] } }));
console.log('laurel paths', laurel.length, 'chars', laurel.join('').length, '| rays', rays.length, '| mountain shift', shift.toFixed(2));
