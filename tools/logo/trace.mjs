// Traces Elio's original Apricus logo (JPG) into clean vector shapes, in the original's own coordinates,
// so every part stays exactly where it is. Writes layers.json: ring (fitted arc), rays, mountain, laurel paths.
// Usage (from the project root): node tools/logo/trace.mjs public/images/logo/source/apricus-logo-original.jpg tools/logo
// Then run polish.mjs and build.mjs. Only needed again if the shapes are re-traced from the original.
import fs from 'fs';
import sharp from 'sharp';

const [, , SRC, OUT, SHARP = '8'] = process.argv;
const TIP_EXT = +SHARP;                       // how far a rounded mountain tip may grow into a point (px at 1280 wide)
const { data, info } = await sharp(SRC).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;

const WHITE = [255, 255, 255], GOLD = [238, 176, 44], MAROON = [97, 27, 55], NAVY = [26, 61, 91];

// ---------- 1. coverage fields: how much of each colour every pixel holds (handles anti-aliased edges) ----------
const sub = (a, b) => a.map((v, i) => v - b[i]);
const g = sub(GOLD, WHITE), m = sub(MAROON, WHITE), n = sub(NAVY, WHITE);
// invert the 3x3 matrix [g m n] (columns)
const M3 = [[g[0], m[0], n[0]], [g[1], m[1], n[1]], [g[2], m[2], n[2]]];
function inv3(a) {
  const [[a0, a1, a2], [b0, b1, b2], [c0, c1, c2]] = a;
  const d = a0 * (b1 * c2 - b2 * c1) - a1 * (b0 * c2 - b2 * c0) + a2 * (b0 * c1 - b1 * c0);
  return [[(b1 * c2 - b2 * c1) / d, (a2 * c1 - a1 * c2) / d, (a1 * b2 - a2 * b1) / d],
    [(b2 * c0 - b0 * c2) / d, (a0 * c2 - a2 * c0) / d, (a2 * b0 - a0 * b2) / d],
    [(b0 * c1 - b1 * c0) / d, (a1 * c0 - a0 * c1) / d, (a0 * b1 - a1 * b0) / d]];
}
const Mi = inv3(M3);
const fG = new Float32Array(N), fM = new Float32Array(N), fN = new Float32Array(N), fK = new Float32Array(N);
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
// rough ring circle, refined later; text box (replaced by the new wordmark)
const RC = { x: 641, y: 606, r: 436 };
const inRingZone = (x, y) => y < 702 && Math.abs(Math.hypot(x - RC.x, y - RC.y) - RC.r) < 24;
const inTextBox = (x, y) => x >= 372 && x <= 918 && y >= 710 && y <= 816;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, r = data[i * 3], gg = data[i * 3 + 1], b = data[i * 3 + 2];
  const d = [r - 255, gg - 255, b - 255];
  if (inRingZone(x, y)) { fK[i] = clamp(1 - (0.299 * r + 0.587 * gg + 0.114 * b) / 255); continue; }
  if (inTextBox(x, y)) continue;
  fG[i] = clamp(Mi[0][0] * d[0] + Mi[0][1] * d[1] + Mi[0][2] * d[2]);
  fM[i] = clamp(Mi[1][0] * d[0] + Mi[1][1] * d[1] + Mi[1][2] * d[2]);
  fN[i] = clamp(Mi[2][0] * d[0] + Mi[2][1] * d[1] + Mi[2][2] * d[2]);
}
// light blur takes out JPEG blocking before tracing
function blur(f, s = 0.8) {
  const R = Math.ceil(s * 3), k = []; let sum = 0;
  for (let i = -R; i <= R; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); k.push(v); sum += v; }
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const t = new Float32Array(N), o = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let j = -R; j <= R; j++) { const xx = Math.min(W - 1, Math.max(0, x + j)); a += f[y * W + xx] * k[j + R]; } t[y * W + x] = a; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let j = -R; j <= R; j++) { const yy = Math.min(H - 1, Math.max(0, y + j)); a += t[yy * W + x] * k[j + R]; } o[y * W + x] = a; }
  return o;
}

// ---------- 2. marching squares: field -> closed contours at the 50% edge ----------
function contours(f, th = 0.5) {
  const v = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : f[y * W + x];
  const segs = []; const pts = new Map();
  const hKey = (x, y) => ((y + 1) * (W + 2) + (x + 1)) * 2, vKey = (x, y) => ((y + 1) * (W + 2) + (x + 1)) * 2 + 1;
  const hPt = (x, y) => { const a = v(x, y), b = v(x + 1, y); return [x + (th - a) / (b - a), y]; };
  const vPt = (x, y) => { const a = v(x, y), b = v(x, y + 1); return [x, y + (th - a) / (b - a)]; };
  const E = { T: (x, y) => [hKey(x, y), () => hPt(x, y)], B: (x, y) => [hKey(x, y + 1), () => hPt(x, y + 1)],
    L: (x, y) => [vKey(x, y), () => vPt(x, y)], R: (x, y) => [vKey(x + 1, y), () => vPt(x + 1, y)] };
  const add = (x, y, e1, e2) => { const [k1, p1] = E[e1](x, y), [k2, p2] = E[e2](x, y);
    if (!pts.has(k1)) pts.set(k1, p1()); if (!pts.has(k2)) pts.set(k2, p2()); segs.push([k1, k2]); };
  for (let y = -1; y < H; y++) for (let x = -1; x < W; x++) {
    const tl = v(x, y) >= th, tr = v(x + 1, y) >= th, br = v(x + 1, y + 1) >= th, bl = v(x, y + 1) >= th;
    const c = (tl ? 1 : 0) | (tr ? 2 : 0) | (br ? 4 : 0) | (bl ? 8 : 0);
    if (c === 0 || c === 15) continue;
    const mid = (v(x, y) + v(x + 1, y) + v(x + 1, y + 1) + v(x, y + 1)) / 4 >= th;
    switch (c) {
      case 1: add(x, y, 'L', 'T'); break; case 2: add(x, y, 'T', 'R'); break; case 3: add(x, y, 'L', 'R'); break;
      case 4: add(x, y, 'R', 'B'); break; case 6: add(x, y, 'T', 'B'); break; case 7: add(x, y, 'L', 'B'); break;
      case 8: add(x, y, 'B', 'L'); break; case 9: add(x, y, 'T', 'B'); break; case 11: add(x, y, 'R', 'B'); break;
      case 12: add(x, y, 'L', 'R'); break; case 13: add(x, y, 'T', 'R'); break; case 14: add(x, y, 'L', 'T'); break;
      case 5: if (mid) { add(x, y, 'T', 'R'); add(x, y, 'B', 'L'); } else { add(x, y, 'L', 'T'); add(x, y, 'R', 'B'); } break;
      case 10: if (mid) { add(x, y, 'L', 'T'); add(x, y, 'R', 'B'); } else { add(x, y, 'T', 'R'); add(x, y, 'B', 'L'); } break;
    }
  }
  const byKey = new Map();
  segs.forEach((s, i) => { for (const k of s) { if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(i); } });
  const used = new Uint8Array(segs.length), loops = [];
  for (let s0 = 0; s0 < segs.length; s0++) {
    if (used[s0]) continue;
    const loop = []; let s = s0, k = segs[s0][0];
    while (!used[s]) {
      used[s] = 1; loop.push(pts.get(k));
      k = segs[s][0] === k ? segs[s][1] : segs[s][0];
      const nx = byKey.get(k).find(j => !used[j]); if (nx === undefined) break; s = nx;
    }
    if (loop.length > 2) loops.push(loop);
  }
  return loops;
}
const area = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };

// ---------- 3. contour clean-up: even spacing, light smoothing, corners kept sharp ----------
const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function resample(p, step = 0.5) {
  const out = []; const n = p.length; let carry = 0;
  for (let i = 0; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], L = D(a, b); let t = carry;
    while (t < L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
    carry = t - L;
  }
  return out;
}
function smoothClosed(p, s) {
  const n = p.length, R = Math.ceil(s * 3), k = []; let sum = 0;
  for (let i = -R; i <= R; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); k.push(v); sum += v; }
  return p.map((_, i) => { let x = 0, y = 0; for (let j = -R; j <= R; j++) { const q = p[(i + j + n) % n]; x += q[0] * k[j + R]; y += q[1] * k[j + R]; } return [x / sum, y / sum]; });
}
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
function turning(p, k) { const n = p.length; return p.map((q, i) => wrap(ang(q, p[(i + k) % n]) - ang(p[(i - k + n) % n], q))); }
// corners: local maxima of |turn| over a window, above a threshold
function findCorners(p, k, thDeg) {
  const n = p.length, t = turning(p, k).map(Math.abs), th = thDeg * Math.PI / 180, out = [];
  for (let i = 0; i < n; i++) {
    if (t[i] < th) continue; let best = true;
    for (let j = -k; j <= k && best; j++) if (j && t[(i + j + n) % n] > t[i]) best = false;
    if (best && (!out.length || i - out[out.length - 1] > k)) out.push(i);
  }
  if (out.length > 1 && out[0] + n - out[out.length - 1] <= k) out.pop();
  return out;
}
// sharpen: every rounded tip or notch keeps its two sides but its rounding shrinks to FACTOR of its radius
// (streak ends become points, the peaks get crisper). Returns points + corner flags.
const FACTOR = +(process.env.FACTOR || 0.3);
let skyRef = null;
function sharpenTips(p, maxExt, o = {}) {
  const { k = 12, seedTh = 0.9, warmTh = 0.35, minTurn = 75, factor = FACTOR, keep = null, inFlags = null } = o;
  const n = p.length, sm = smoothClosed(p, 3), t = turning(sm, k);
  // seeds turn > ~52 deg within +-6 px; each tip then grows while the curve still bends (> ~20 deg)
  const seed = t.map(v => Math.abs(v) > seedTh), warm = t.map(v => Math.abs(v) > warmTh);
  const hot = seed.slice();
  for (let i = 0; i < n; i++) if (seed[i]) {
    for (let j = 1; j < n && warm[(i + j) % n] && Math.sign(t[(i + j) % n]) === Math.sign(t[i]); j++) hot[(i + j) % n] = true;
    for (let j = 1; j < n && warm[(i - j + n) % n] && Math.sign(t[(i - j + n) % n]) === Math.sign(t[i]); j++) hot[(i - j + n) % n] = true;
  }
  const start = hot.findIndex(h => !h);
  if (start < 0) return { p, flags: inFlags || p.map(() => false) };
  const runs = []; let i = 0;
  while (i < n) { if (hot[(start + i) % n]) { let j = i; while (j < n && hot[(start + j) % n]) j++; runs.push([start + i, start + j - 1]); i = j; } else i++; }
  const at = q => sm[((q % n) + n) % n];
  const repl = new Map(); let count = 0; const why = {};
  for (const [a, b] of runs) {
    if (b - a < 3) { why.short = (why.short || 0) + 1; continue; }
    const Ls = 16, pa0 = at(a - Ls), pa1 = at(a), pb0 = at(b), pb1 = at(b + Ls);
    const d1 = vnorm(vsub(pa1, pa0)), d2 = vnorm(vsub(pb1, pb0));
    const turn = Math.abs(wrap(Math.atan2(d2[1], d2[0]) - Math.atan2(d1[1], d1[0])));
    if (turn < minTurn * Math.PI / 180) { why.gentle = (why.gentle || 0) + 1; continue; }
    const den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-3) { why.parallel = (why.parallel || 0) + 1; continue; }
    const sA = ((pb0[0] - pa1[0]) * d2[1] - (pb0[1] - pa1[1]) * d2[0]) / den;
    let X = [pa1[0] + d1[0] * sA, pa1[1] + d1[1] * sA];
    if (sA < 0 || vdot(vsub(X, pb0), d2) > 0) { why.behind = (why.behind || 0) + 1; continue; }
    let apex = a, far = -1;
    for (let q = a; q <= b; q++) { const pp = at(q); const dd = Math.abs((pb0[0] - pa1[0]) * (pa1[1] - pp[1]) - (pa1[0] - pp[0]) * (pb0[1] - pa1[1])); if (dd > far) { far = dd; apex = q; } }
    const A = at(apex), ext = D(X, A);
    if (keep && !keep(A)) continue;
    let skipFlag = false; if (inFlags) for (let q = a; q <= b; q++) if (inFlags[((q % n) + n) % n]) skipFlag = true; if (skipFlag) continue;
    let r2 = factor * ((b - a) * 0.5 / turn);
    if (ext > maxExt) { X = vadd(A, vmul(vsub(X, A), maxExt / ext)); r2 = 0; }
    const T = r2 * Math.tan(turn / 2);
    const T1 = vsub(X, vmul(d1, Math.min(T, D(X, pa1)))), T2 = vadd(X, vmul(d2, Math.min(T, D(X, pb0))));
    repl.set(a, { b, X, T1, T2, pa1, pb0, corner: r2 < 0.8 }); count++;
  }
  const pts = [], flags = [];
  const seg = (P, Q) => { const L = D(P, Q), m = Math.max(1, Math.round(L / 0.5)); for (let s = 0; s < m; s++) { pts.push([P[0] + (Q[0] - P[0]) * s / m, P[1] + (Q[1] - P[1]) * s / m]); flags.push(false); } };
  for (let q = start; q < start + n; q++) {
    const r = repl.get(q);
    if (r) {
      if (r.corner) { seg(r.pa1, r.X); pts.push(r.X); flags.push(true); seg(r.X, r.pb0); pts.splice(pts.length - Math.max(1, Math.round(D(r.X, r.pb0) / 0.5)), 1); flags.splice(flags.length - Math.max(1, Math.round(D(r.X, r.pb0) / 0.5)), 1); }
      else {
        seg(r.pa1, r.T1);
        const m = Math.max(4, Math.round((D(r.T1, r.X) + D(r.X, r.T2)) / 0.5));
        for (let s = 0; s <= m; s++) { const u = s / m, w = 1 - u; pts.push([w * w * r.T1[0] + 2 * w * u * r.X[0] + u * u * r.T2[0], w * w * r.T1[1] + 2 * w * u * r.X[1] + u * u * r.T2[1]]); flags.push(false); }
        seg(r.T2, r.pb0);
      }
      q = r.b; continue;
    }
    pts.push(p[q % n]); flags.push(inFlags ? inFlags[q % n] : false);
  }
  if (process.env.VERBOSE) console.log('tips sharpened', count, 'runs', runs.length, JSON.stringify(why));
  return { p: pts, flags };
}
// smoothing that never moves or crosses a corner
function smoothKeepCorners(p, flags, s) {
  const n = p.length, R = Math.ceil(s * 3), k = []; for (let i = -R; i <= R; i++) k.push(Math.exp(-(i * i) / (2 * s * s)));
  return p.map((q, i) => {
    if (flags[i]) return q;
    let x = q[0] * k[R], y = q[1] * k[R], w = k[R];
    for (const dir of [-1, 1]) for (let j = 1; j <= R; j++) { const ii = (i + dir * j + n) % n; x += p[ii][0] * k[R + j]; y += p[ii][1] * k[R + j]; w += k[R + j]; if (flags[ii]) break; }
    return [x / w, y / w];
  });
}

// ---------- 4. Bezier fitting (Schneider), splitting at corners ----------
const vadd = (a, b) => [a[0] + b[0], a[1] + b[1]], vsub = (a, b) => [a[0] - b[0], a[1] - b[1]], vmul = (a, s) => [a[0] * s, a[1] * s];
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1], vnorm = a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const bez = (b, t) => { const s = 1 - t; return [0, 1].map(k => s * s * s * b[0][k] + 3 * s * s * t * b[1][k] + 3 * s * t * t * b[2][k] + t * t * t * b[3][k]); };
function fitCubic(d, error) {
  const out = [], n = d.length;
  const t1 = vnorm(vsub(d[Math.min(3, n - 1)], d[0])), t2 = vnorm(vsub(d[Math.max(n - 4, 0)], d[n - 1]));
  rec(0, n - 1, t1, t2);
  return out;
  function param(first, last) { const u = [0]; for (let i = first + 1; i <= last; i++) u.push(u[u.length - 1] + D(d[i], d[i - 1])); const L = u[u.length - 1]; return u.map(x => x / L); }
  function gen(first, last, u, tA, tB) {
    const p0 = d[first], p3 = d[last]; let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    u.forEach((t, i) => {
      const s = 1 - t, b0 = s * s * s, b1 = 3 * s * s * t, b2 = 3 * s * t * t, b3 = t * t * t;
      const A1 = vmul(tA, b1), A2 = vmul(tB, b2);
      c00 += vdot(A1, A1); c01 += vdot(A1, A2); c11 += vdot(A2, A2);
      const tmp = vsub(d[first + i], vadd(vmul(p0, b0 + b1), vmul(p3, b2 + b3)));
      x0 += vdot(A1, tmp); x1 += vdot(A2, tmp);
    });
    const det = c00 * c11 - c01 * c01; let al = det ? (x0 * c11 - x1 * c01) / det : 0, ar = det ? (c00 * x1 - c01 * x0) / det : 0;
    const L = D(p0, p3); if (al < 1e-6 * L || ar < 1e-6 * L) al = ar = L / 3;
    return [p0, vadd(p0, vmul(tA, al)), vadd(p3, vmul(tB, ar)), p3];
  }
  function maxErr(first, last, b, u) { let mx = 0, sp = Math.floor((first + last) / 2); for (let i = first + 1; i < last; i++) { const e = D(bez(b, u[i - first]), d[i]); if (e > mx) { mx = e; sp = i; } } return [mx, sp]; }
  function reparam(first, last, u, b) {
    return u.map((t, i) => {
      const P = d[first + i], Q = bez(b, t);
      const q1 = [0, 1].map(k => 3 * ((1 - t) ** 2 * (b[1][k] - b[0][k]) + 2 * (1 - t) * t * (b[2][k] - b[1][k]) + t * t * (b[3][k] - b[2][k])));
      const q2 = [0, 1].map(k => 6 * ((1 - t) * (b[2][k] - 2 * b[1][k] + b[0][k]) + t * (b[3][k] - 2 * b[2][k] + b[1][k])));
      const num = vdot(vsub(Q, P), q1), den = vdot(q1, q1) + vdot(vsub(Q, P), q2);
      return den ? Math.min(1, Math.max(0, t - num / den)) : t;
    });
  }
  function rec(first, last, tA, tB) {
    if (last - first < 2) { const L = D(d[first], d[last]) / 3; out.push([d[first], vadd(d[first], vmul(tA, L)), vadd(d[last], vmul(tB, L)), d[last]]); return; }
    let u = param(first, last), b = gen(first, last, u, tA, tB), [e, sp] = maxErr(first, last, b, u);
    if (e < error) { out.push(b); return; }
    if (e < error * 4) for (let it = 0; it < 20; it++) { u = reparam(first, last, u, b); b = gen(first, last, u, tA, tB); [e, sp] = maxErr(first, last, b, u); if (e < error) { out.push(b); return; } }
    if (sp <= first) sp = first + 1; if (sp >= last) sp = last - 1;
    const tc = vnorm(vsub(d[sp - 1], d[sp + 1]));
    rec(first, sp, tA, tc); rec(sp, last, vmul(tc, -1), tB);
  }
}
const f2 = v => +v.toFixed(2);
function toPath(loop, corners, error) {
  // rotate so the loop starts at a corner (or anywhere when it has none), split into spans, fit each
  const n = loop.length; let parts = [];
  if (!corners.length) {
    const d = [...loop, loop[0]];
    const t = vnorm(vsub(loop[1], loop[n - 1]));
    const segs = fitCubicClosed(d, error, t);
    parts = segs;
  } else {
    const cs = [...corners].sort((a, b) => a - b);
    for (let c = 0; c < cs.length; c++) {
      const a = cs[c], b = c + 1 < cs.length ? cs[c + 1] : cs[0] + n;
      const span = []; for (let i = a; i <= b; i++) span.push(loop[i % n]);
      const A = span[0], B = span[span.length - 1];
      const AB = D(A, B);
      const dev = AB < 1 ? 1e9 : Math.max(...span.map(q => Math.abs((B[0] - A[0]) * (A[1] - q[1]) - (A[0] - q[0]) * (B[1] - A[1])) / AB));
      if (dev < 0.45 || span.length < 4) parts.push([A, null, null, B]);
      else parts.push(...fitCubic(span, error));
    }
  }
  let s = `M${f2(parts[0][0][0])} ${f2(parts[0][0][1])}`;
  for (const b of parts) s += b[1] ? `C${f2(b[1][0])} ${f2(b[1][1])} ${f2(b[2][0])} ${f2(b[2][1])} ${f2(b[3][0])} ${f2(b[3][1])}` : `L${f2(b[3][0])} ${f2(b[3][1])}`;
  return s + 'Z';
}
function fitCubicClosed(d, error, t) {
  const segs = fitCubic(d, error);
  return segs;
}

function traceLayer(field, { minArea = 6, smooth = 3, cornerDeg = 60, cornerK = 12, error = 0.3, tips = 0 } = {}) {
  const loops = contours(blur(field, 0.9)).filter(l => Math.abs(area(l)) >= minArea);
  let skyline = null; skyRef = null;
  if (tips) { skyline = new Float32Array(W).fill(1e9); for (const l of loops) for (const [x, y] of smoothClosed(resample(l, 0.5), 4)) { const xi = Math.round(x); if (xi >= 0 && xi < W) skyline[xi] = Math.min(skyline[xi], y); } skyRef = skyline; }
  const paths = [];
  for (const l0 of loops) {
    let l = resample(l0, 0.5), flags = l.map(() => false);
    if (tips) {
      ({ p: l, flags } = sharpenTips(smoothClosed(l, 4), tips));
      // the skyline (peaks and the saddles between them) gets crisper too, but stays slightly rounded
      if (skyline) ({ p: l, flags } = sharpenTips(l, 40, { k: 24, seedTh: +(process.env.PSEED || 0.4), warmTh: 0.2, minTurn: 45, factor: +(process.env.PEAK || 0.45), inFlags: flags, keep: A => A[1] <= skyline[Math.round(A[0])] + 2.5 }));
    }
    const det = smoothClosed(l, 2 * smooth);
    for (const c of findCorners(det, cornerK, cornerDeg)) { let near = false; for (let j = -cornerK; j <= cornerK; j++) if (flags[(c + j + l.length) % l.length]) near = true; if (!near) flags[c] = true; }
    l = smoothKeepCorners(l, flags, 2 * smooth);
    const corners = flags.map((f, i) => f ? i : -1).filter(i => i >= 0);
    paths.push(toPath(l, corners, error));
  }
  return paths;
}
// a sun ray is a straight wedge: fit its axis, its two long sides and two square ends exactly
function traceRays(field) {
  const loops = contours(blur(field, 0.9)).filter(l => Math.abs(area(l)) >= 20);
  return loops.map(l0 => {
    const l = resample(l0, 0.5), n = l.length;
    const mx = l.reduce((a, q) => a + q[0], 0) / n, my = l.reduce((a, q) => a + q[1], 0) / n;
    let sxx = 0, syy = 0, sxy = 0; for (const [x, y] of l) { sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ax = [Math.cos(th), Math.sin(th)], nm = [-ax[1], ax[0]];
    const uv = l.map(([x, y]) => [(x - mx) * ax[0] + (y - my) * ax[1], (x - mx) * nm[0] + (y - my) * nm[1]]);
    const us = uv.map(q => q[0]).sort((a, b) => a - b), u0 = us[0], u1 = us[us.length - 1];
    const len = u1 - u0, inner = q => q[0] > u0 + 0.15 * len && q[0] < u1 - 0.15 * len;
    const fit = side => { const P = uv.filter(q => inner(q) && Math.sign(q[1]) === side); let su = 0, sv = 0, suu = 0, suv = 0; for (const [u, v] of P) { su += u; sv += v; suu += u * u; suv += u * v; } const k = P.length, b = (k * suv - su * sv) / (k * suu - su * su), a = (sv - b * su) / k; return u => a + b * u; };
    const top = fit(1), bot = fit(-1);
    const P = (u, v) => [f2(mx + u * ax[0] + v * nm[0]), f2(my + u * ax[1] + v * nm[1])];
    const c = [P(u0, top(u0)), P(u1, top(u1)), P(u1, bot(u1)), P(u0, bot(u0))];
    return `M${c[0].join(' ')}L${c[1].join(' ')}L${c[2].join(' ')}L${c[3].join(' ')}Z`;
  });
}

// ---------- 5. ring: fit one circle to the black arc, measure its width and end angles ----------
function fitRing() {
  const P = []; let wsum = 0;
  for (let y = 0; y < 702; y++) for (let x = 0; x < W; x++) { const v = fK[y * W + x]; if (v > 0.5) P.push([x + 0.5, y + 0.5]); }
  // algebraic circle fit (Kasa)
  let sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, sxz = 0, syz = 0, sz = 0; const n = P.length;
  for (const [x, y] of P) { const z = x * x + y * y; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y; sxz += x * z; syz += y * z; sz += z; }
  const A = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]], B = [sxz, syz, sz], Ai = inv3(A);
  const a = Ai[0][0] * B[0] + Ai[0][1] * B[1] + Ai[0][2] * B[2], b = Ai[1][0] * B[0] + Ai[1][1] * B[1] + Ai[1][2] * B[2], c = Ai[2][0] * B[0] + Ai[2][1] * B[1] + Ai[2][2] * B[2];
  const cx = a / 2, cy = b / 2, r = Math.sqrt(c + cx * cx + cy * cy);
  // width: coverage summed across the stroke along many radii
  let widths = [];
  for (let k = 0; k < 180; k++) {
    const th = -Math.PI + 0.15 + k * (Math.PI - 0.3) / 180; let s = 0;
    for (let d = -20; d <= 20; d += 0.25) { const x = cx + (r + d) * Math.cos(th), y = cy + (r + d) * Math.sin(th); const xi = Math.round(x), yi = Math.round(y); if (yi < 702 && xi >= 0 && xi < W) s += fK[yi * W + xi] * 0.25; }
    widths.push(s);
  }
  widths.sort((p, q) => p - q); const width = widths[widths.length >> 1];
  // end angles: furthest arc points on each side
  let aL = 99, aR = -99;
  for (const [x, y] of P) { const t = Math.atan2(y - cy, x - cx); if (x < cx) aL = Math.min(aL, t < 0 ? t + 2 * Math.PI : t); else aR = Math.max(aR, t); }
  return { cx, cy, r, width, aLeft: aL, aRight: aR, n };
}

const ring = fitRing();
const rays = traceRays(fG);
const mountain = traceLayer(fM, { minArea: 8, tips: TIP_EXT });
const mountainSoft = traceLayer(fM, { minArea: 8 });
const laurel = traceLayer(fN, { minArea: 8, smooth: 1.4, cornerK: 8, cornerDeg: 55 });
fs.writeFileSync(OUT + '/layers.json', JSON.stringify({ W, H, ring, rays, mountain, mountainSoft, laurel }));
console.log('ring', ring, 'rays', rays.length, 'mountain', mountain.length, 'laurel', laurel.length);
