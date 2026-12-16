// Vector tools shared by the Apricus logo scripts: raster coverage field -> clean Bezier outlines.
// Marching squares at the 50% edge, even resampling, corner-preserving smoothing, Schneider curve fitting.
let W = 0, H = 0, N = 0;
export function setDims(w, h) { W = w; H = h; N = w * h; }
function blur(f, s = 0.8) {
  const R = Math.ceil(s * 3), k = []; let sum = 0;
  for (let i = -R; i <= R; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); k.push(v); sum += v; }
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const t = new Float32Array(N), o = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let j = -R; j <= R; j++) { const xx = Math.min(W - 1, Math.max(0, x + j)); a += f[y * W + xx] * k[j + R]; } t[y * W + x] = a; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (let j = -R; j <= R; j++) { const yy = Math.min(H - 1, Math.max(0, y + j)); a += t[yy * W + x] * k[j + R]; } o[y * W + x] = a; }
  return o;
}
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

// trace a coverage field (values 0..1, size set with setDims). Points are mapped to logo space with
// (x, y) -> (ox + x / scale, oy + y / scale) before smoothing, so the settings below are in logo pixels.
export function traceField(field, { scale = 1, ox = 0, oy = 0, minArea = 6, smooth = 1.4, cornerDeg = 55, cornerK = 8, error = 0.25, pre = 0.6 } = {}) {
  const loops = contours(pre ? blur(field, pre * scale) : field).map(l => l.map(([x, y]) => [ox + x / scale, oy + y / scale])).filter(l => Math.abs(area(l)) >= minArea);
  return loops.map(l0 => {
    let l = resample(l0, 0.5), flags = l.map(() => false);
    const det = smoothClosed(l, 2 * smooth);
    for (const c of findCorners(det, cornerK, cornerDeg)) flags[c] = true;
    l = smoothKeepCorners(l, flags, 2 * smooth);
    return toPath(l, flags.map((f, i) => f ? i : -1).filter(i => i >= 0), error);
  });
}
export { contours, area, resample, smoothClosed, findCorners, smoothKeepCorners, toPath, blur };
