'use strict';
// ink.js: a small brush. Curves are typed as text ("x,y x,y! ...", ! = sharp corner), everything is drawn on one canvas.
const W = 1080, H = 1920, LINE = '#1d1d1d', SKIN = '#f2e6b5', GREY = '#9a998e', RED = '#b73561', DRED = '#9b254c';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * (3 - 2 * k), ease3 = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const out3 = (k) => 1 - (1 - k) ** 3, in3 = (k) => k ** 3, lin = (k) => k;
// keys(f, [[frame, value, ease into it], ...])
function keys(f, ks) {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [b, v, e = lin] = ks[i];
    if (f < b) { const [a, u] = ks[i - 1]; return lerp(u, v, e((f - a) / (b - a))); }
  }
  return ks[ks.length - 1][1];
}
const rnd = (i, s) => { let h = Math.imul(i ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(s + 1, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const noise = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return (rnd(i, s) * (1 - u) + rnd(i + 1, s) * u) * 2 - 1; };
const grain = (d, s) => noise(d / 26, s) * 0.45 + noise(d / 9, s + 7) * 0.35 + noise(d / 3.6, s + 13) * 0.3;
// dry: the characters' outlines, rougher than the lines of the hills (picked when r > 0.6)
const dry = (d, s) => noise(d / 26, s) * 0.4 + noise(d / 9, s + 7) * 0.3 + noise(d / 3.4, s + 13) * 0.75;
// jag: dry brush, mostly small teeth
const jag = (d, s) => noise(d / 15, s) * 0.45 + noise(d / 4.5, s + 7) * 0.5 + noise(d / 2, s + 13) * 0.35;
// saw: the torn edge of the big brush: slow climb, sudden drop
const saw = (d, s) => { const L = 7 + 5 * rnd(Math.floor(d / 60), s), x = d / L, i = Math.floor(x), f = x - i; return (rnd(i, s + 3) * 1.5 - 0.35) * (f < 0.8 ? f / 0.8 : (1 - f) / 0.2) + 0.45 * noise(d / 30, s) + 0.25 * noise(d / 3, s + 5); };

const cache = new Map(), memo = (k, f) => { let v = cache.get(k); if (v === undefined) cache.set(k, v = f()); return v; };
const parse = (str) => str.trim().split(/\s+/).map((p) => { const c = p.endsWith('!'), [x, y] = (c ? p.slice(0, -1) : p).split(',').map(Number); return { x, y, c: c || x < 0 || x > W || y > H }; }); // off the canvas = corner
// smooth curve through the typed points, sampled every ~2 px
const curve = (str, closed = false, step = 2) => memo(`c|${closed}|${step}|${str}`, () => {
  const P = parse(str), n = P.length, out = [], at = (i) => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
  const segs = closed ? n : n - 1, D = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) || 1e-6;
  for (let i = 0; i < segs; i++) {
    const a = at(i), b = at(i + 1), p = at(i - 1), q = at(i + 2), d = D(a, b);
    const tan = (l, m, r, axis) => { const u = D(l, m), v = D(m, r); return ((m[axis] - l[axis]) / u * v + (r[axis] - m[axis]) / v * u) / (u + v) * d; };
    const endA = a.c || (!closed && i === 0), endB = b.c || (!closed && i === segs - 1);
    const m = {}; for (const ax of ['x', 'y']) {
      const mb = endB ? null : tan(a, b, q, ax), ma = endA ? null : tan(p, a, b, ax), s = b[ax] - a[ax];
      m[ax] = [ma ?? (mb === null ? s : (3 * s - mb) / 2), mb ?? (ma === null ? s : (3 * s - ma) / 2)];
    }
    const k = Math.max(1, Math.round(d / step));
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2];
      out.push([h[0] * a.x + h[1] * m.x[0] + h[2] * b.x + h[3] * m.x[1], h[0] * a.y + h[1] * m.y[0] + h[2] * b.y + h[3] * m.y[1]]);
    }
  }
  if (!closed) out.push([P[n - 1].x, P[n - 1].y]);
  return out;
});
const normals = (L, closed) => L.map((p, i) => {
  const n = L.length, a = closed ? L[(i - 1 + n) % n] : L[Math.max(0, i - 1)], b = closed ? L[(i + 1) % n] : L[Math.min(n - 1, i + 1)];
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [dy / d, -dx / d];
});
// closed shape, r = roughness of its edge in px, g = kind of edge
const shape = (str, { r = 0, seed = 1, g = r > 0.6 ? dry : grain, closed = true, step = 2 } = {}) => memo(`s|${r}|${seed}|${g.name}|${step}|${str}`, () => {
  const L = curve(str, closed, step), N = r ? normals(L, closed) : null, p = new Path2D(); let d = 0;
  L.forEach(([x, y], i) => { if (i) d += Math.hypot(x - L[i - 1][0], y - L[i - 1][1]); const k = r ? r * g(d, seed) : 0; p.lineTo(x + (N ? N[i][0] * k : 0), y + (N ? N[i][1] * k : 0)); });
  p.closePath(); return p;
});
// brush stroke. w width, r roughness, t [start, end] taper length in px, rl/rr roughness per side, v how much the width breathes,
// off = drawn this far to the left of the typed points (typed outer edges need half a line)
const stroke = (str, w, { r = 0.5, rl = r, rr = r, t = [0, 0], closed = false, seed = 1, g = r > 0.6 ? dry : grain, v = 0.1, step = 2, off = 0 } = {}) => memo(`i|${off}|${w}|${rl}|${rr}|${t}|${closed}|${seed}|${g.name}|${v}|${step}|${str}`, () => {
  let L = curve(str, closed, step); const N = normals(L, closed); if (off) L = L.map(([x, y], i) => [x + N[i][0] * off, y + N[i][1] * off]);
  const n = L.length, p = new Path2D(), A = [], B = []; let d = 0, len = 0;
  for (let i = 1; i < n; i++) len += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
  const wAt = (d) => { let k = 1; if (t[0]) k = Math.min(k, Math.sqrt(clamp(d / t[0], 0.02))); if (t[1]) k = Math.min(k, Math.sqrt(clamp((len - d) / t[1], 0.02))); return w / 2 * k * (1 + v * noise(d / 47, seed + 21)); };
  L.forEach(([x, y], i) => {
    if (i) d += Math.hypot(x - L[i - 1][0], y - L[i - 1][1]);
    const h = wAt(d), k = Math.min(1, h / (w / 2) * 1.2), a = h + k * rl * g(d, seed), b = h + k * rr * g(d + 900, seed + 40);
    A.push([x + N[i][0] * a, y + N[i][1] * a]); B.push([x - N[i][0] * b, y - N[i][1] * b]);
  });
  const quad = (i, j) => {
    const q = [A[i], A[j], B[j], B[i]]; let s = 0; q.forEach((c, k) => { const e = q[(k + 1) % 4]; s += c[0] * e[1] - e[0] * c[1]; });
    if (s < 0) q.reverse(); p.moveTo(...q[0]); p.lineTo(...q[1]); p.lineTo(...q[2]); p.lineTo(...q[3]); p.closePath();
  };
  const dot = (i, h) => { p.moveTo(L[i][0] + h, L[i][1]); p.arc(L[i][0], L[i][1], h, 0, 7); p.closePath(); };
  for (let i = 1; i < n; i++) quad(i - 1, i);
  if (closed) quad(n - 1, 0);
  // joints: a dot wherever the line turns hard, and round ends
  for (let i = 0; i < n; i++) {
    const a = N[(i - 1 + n) % n], b = N[(i + 1) % n], inner = closed || (i > 0 && i < n - 1);
    if (inner && a[0] * b[0] + a[1] * b[1] < 0.8) dot(i, w / 2 * 0.98);
  }
  if (!closed) { if (!t[0]) dot(0, w / 2); if (!t[1]) dot(n - 1, w / 2); }
  return p;
});
let X; // the canvas everything is drawn on
const on = (ctx, f) => { const o = X; X = ctx; f(); X = o; };
const fill = (str, color, o) => { X.fillStyle = color; X.fill(shape(str, o)); };
const ink = (str, w, color = LINE, o) => { X.fillStyle = color; X.fill(stroke(str, w, o)); };
// fill and outline in one go
const both = (str, color, w, line = LINE, o = {}) => { fill(str, color); ink(str, w, line, { closed: true, ...o }); };
const dot = (x, y, r, color) => { X.fillStyle = color; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };
const oval = (x, y, rx, ry, color, rot = 0) => { X.fillStyle = color; X.beginPath(); X.ellipse(x, y, rx, ry, rot, 0, 7); X.fill(); };
const ovalStr = (x, y, rx, ry, rot = 0, n = 10) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, c = Math.cos(a) * rx, s = Math.sin(a) * ry; return `${(x + c * Math.cos(rot) - s * Math.sin(rot)).toFixed(1)},${(y + c * Math.sin(rot) + s * Math.cos(rot)).toFixed(1)}`; }).join(' ');
const ramp = (x0, y0, x1, y1, stops) => { const g = X.createLinearGradient(x0, y0, x1, y1); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; };
const down = (...ys) => { const a = ys[0][0], b = ys[ys.length - 1][0]; return ramp(0, a, 0, b, ys.map(([y, c]) => [(y - a) / (b - a), c])); };
// fill with a colour wash that bends: colours top to bottom, and at a few x positions the height of each colour
const wash = (str, colors, cols) => clip(str, () => {
  for (let x = 0; x < W; x += 2) {
    let i = 1; while (i < cols.length - 1 && x > cols[i][0]) i++; const [a, b] = [cols[i - 1], cols[i]], k = clamp((x - a[0]) / (b[0] - a[0]));
    X.fillStyle = down(...colors.map((c, j) => [lerp(a[j + 1], b[j + 1], k), c])); X.fillRect(x, 0, 2, H);
  }
});
// move, turn and scale around a point, then draw
const put = ({ x = 0, y = 0, r = 0, sx = 1, sy = sx, at = [0, 0], k = 0 }, f) => { X.save(); X.translate(at[0] + x, at[1] + y); X.rotate(r * Math.PI / 180); if (k) X.transform(1, 0, k, 1, 0, 0); X.scale(sx, sy); X.translate(-at[0], -at[1]); f(); X.restore(); };
const clip = (str, f) => { X.save(); X.clip(typeof str === 'string' ? shape(str) : str); f(); X.restore(); };
// a layer that never moves is drawn once
const layer = (name, f) => memo('L|' + name, () => { const c = new OffscreenCanvas(W, H); on(c.getContext('2d'), f); return c; });
const still = (name, f) => X.drawImage(layer(name, f), 0, 0);
// ---- in-betweens: two typed curves, points spread evenly along each, and the drawing in the middle ----
const spread = (str, n = 18) => memo(`e|${n}|${str}`, () => {
  const L = curve(str, false, 1.5), D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  let j = 0; return Array.from({ length: n }, (_, i) => { const d = i / (n - 1) * D[D.length - 1]; while (j < D.length - 2 && D[j + 1] < d) j++; const k = clamp((d - D[j]) / (D[j + 1] - D[j] || 1)); return [lerp(L[j][0], L[j + 1][0], k), lerp(L[j][1], L[j + 1][1], k)]; });
});
const morph = (a, b, k) => { const A = spread(a), B = spread(b); return A.map((p, i) => `${lerp(p[0], B[i][0], k).toFixed(2)},${lerp(p[1], B[i][1], k).toFixed(2)}`).join(' '); };
// poses(frame, [[frame, curve, ease], ...]): the drawing at that frame
function poses(f, ks) {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (f < ks[i][0]) { const [a, u] = ks[i - 1], [b, v, e = lin] = ks[i]; return u === v ? u : morph(u, v, e((f - a) / (b - a))); }
  return ks[ks.length - 1][1];
}
const hold = (f, ks) => { let v = ks[0][1]; for (const [a, b] of ks) { if (f < a) break; v = b; } return v; }; // last key at or before f
