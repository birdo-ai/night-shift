// rig.js - turns "where are the hips, how does the head turn, where are the hands" into the numbers the shaders need,
// and works out beforehand how loose things (hat tips, hair, wool hem) swing behind the body.
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(...a), nor = (a) => mul(a, 1 / (len(a) || 1)), mix3 = (a, b, k) => [0, 1, 2].map((i) => lerp(a[i], b[i], k));
const S01 = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, ss = (t, a, b) => S01((t - a) / (b - a)), D2R = Math.PI / 180;
// turn: yaw (to the right), pitch (forward), roll (to the left). Returns the three axes of the turned thing.
const rot = (y, p, r) => { const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p), cr = Math.cos(r), sr = Math.sin(r);
  return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([x, u, z]) => { [x, u] = [cr * x - sr * u, sr * x + cr * u]; [u, z] = [cp * u - sp * z, sp * u + cp * z]; return [cy * x + sy * z, u, -sy * x + cy * z]; }); };
const turn = (R, l) => [0, 1, 2].map((i) => R[0][i] * l[0] + R[1][i] * l[1] + R[2][i] * l[2]), go = (o, R, l) => add(o, turn(R, l)), both = (R, Q) => Q.map((v) => turn(R, v));
// smooth curve through keys [[t, value], ...] without stops or overshoot; values are numbers or lists
const sp = (t, k) => {
  if (Array.isArray(k[0][1])) return k[0][1].map((_, i) => sp(t, k.map(([a, v]) => [a, v[i]])));
  const n = k.length; if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 1; while (t > k[i][0]) i++;
  const sl = (j) => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]), mm = (j) => { if (j <= 0 || j >= n - 1) return 0; const a = sl(j - 1), b = sl(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const g = k[i][0] - k[i - 1][0], u = (t - k[i - 1][0]) / g, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * k[i - 1][1] + (u3 - 2 * u2 + u) * g * mm(i - 1) + (3 * u2 - 2 * u3) * k[i][1] + (u3 - u2) * g * mm(i); };
// keys for lists, each key eased on its own (stops at every key): poses
const ks = (t, k) => Array.isArray(k[0][1]) ? k[0][1].map((_, i) => keys(t, k.map(([a, v, e]) => [a, v[i], e]))) : keys(t, k);
const elbow = (a, b, l1, l2, pole) => { const v = sub(b, a), D = len(v) || 1e-3, L = l1 + l2; if (D >= L * .999) return mix3(a, b, l1 / L); const e = mul(v, 1 / D), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), q = nor(sub(pole, mul(e, dot(pole, e)))); return add(add(a, mul(e, x)), mul(q, Math.sqrt(Math.max(0, l1 * l1 - x * x)))); };

// a person. Hands and feet are given from the hips (x to the right on screen when facing us, y up, z forward) or, as HL HR FL FR, in the world.
const PERSON = { p: [0, .5, 0], yaw: 0, pitch: 0, roll: 0, sq: 1, hy: 0, hp: 0, hr: 0, hs: 1, hd: [0, 0, 0], hl: [-.5, .22, .12], hr2: [.5, .22, .12], fl: [-.19, -.33, .03], fr: [.19, -.33, .03],
  el: [-1, -.6, -.5], er: [1, -.6, -.5], kl: [-.2, 0, 1], kr: [.2, 0, 1], eye: [1, 1], look: [0, 0], shut: 1, mouth: [.07, .05, 0, 0], brow: [0, 0, 0, 0], blush: .35, hat: 1 };
const headOf = (f) => { const R = rot(f.yaw, f.pitch, f.roll), s = f.sq, k = 1 / Math.sqrt(s), Hd = both(R, rot(f.hy, f.hp, f.hr)); const neck = go(f.p, R, [0, .93 * s, 0]); return { R, k, s, Hd, hc: add(add(neck, mul(Hd[1], .5 * f.hs)), turn(R, f.hd)) }; };
const CHAIN = { hat: [[.06, .74, -.12], [.33, .93, -.2], [.66, .7, -.24]], flat: [[.3, .4, -.1], [.62, .3, -.08], [.84, .02, -.02]], tail: [[-.12, .6, -.36], [-.1, .52, -.78], [-.1, .02, -.86]] };
const LEN = (c, b) => c.map((v, i) => len(sub(v, i ? c[i - 1] : b)));
// a loose chain of three bits. Bit i may not lean further down than low[i] (measured along the head's up), or a hat would whip through the forehead
const chainAt = (base, pts, ls, up, low) => { let q = base; return pts.map((p, i) => { let v = nor(sub(p, q)); const h = dot(v, up); if (h < low[i]) v = nor(add(mul(nor(sub(v, mul(up, h))), Math.sqrt(1 - low[i] ** 2)), mul(up, low[i]))); return q = add(q, mul(v, ls[i])); }); };
function person(A, o, f, t, name, girl) {
  const { R, k, s, Hd, hc } = headOf(f), L = (l) => go(f.p, R, [l[0] * k, l[1] * s, l[2] * k]), set = (i, v, w4 = 0) => { A[(o + i) * 4] = v[0]; A[(o + i) * 4 + 1] = v[1]; A[(o + i) * 4 + 2] = v[2]; A[(o + i) * 4 + 3] = v[3] ?? w4; };
  set(0, f.p, s); R.forEach((v, i) => set(1 + i, v)); set(4, hc, f.hs); Hd.forEach((v, i) => set(5 + i, v));
  const sl = L([-.2, .74, 0]), sr = L([.2, .74, 0]), hl = f.HL || L(f.hl), hr = f.HR || L(f.hr2), hpl = L([-.17, .04, 0]), hpr = L([.17, .04, 0]), fl = f.FL || L(f.fl), fr = f.FR || L(f.fr);
  const eL = elbow(sl, hl, .36, .36, turn(R, f.el)), eR = elbow(sr, hr, .36, .36, turn(R, f.er)), kL = elbow(hpl, fl, .22, .22, turn(R, f.kl)), kR = elbow(hpr, fr, .22, .22, turn(R, f.kr));
  [sl, eL, hl, sr, eR, hr, hpl, kL, fl, hpr, kR, fr].forEach((v, i) => set(8 + i, v));
  const C0 = girl ? CHAIN.tail : f.hat < .9 ? CHAIN.flat : CHAIN.hat, b0 = girl ? [0, .5, -.3] : [0, .33, 0], base = go(hc, Hd, b0);
  const ch = chainAt(base, C0.map((_, i) => SPR[name + i](t)), LEN(C0, b0), Hd[1], girl ? [-1, -1, -1] : f.hat < .9 ? [-.1, -.6, -1] : [.62, .0, -.85]); if (girl) ch[0] = go(hc, Hd, C0[0]); ch.forEach((v, i) => set(20 + i, v, f.hat));
  const sw = SPR[name + 'hem'](t), hem = go(f.p, R, [0, 0, 0]), dl = sub(sw, hem), lim = Math.min(1, .3 / (len(dl) || 1)), dd = mul(dl, lim);
  set(23, [f.eye[0], f.eye[1], f.look[0], f.look[1]]); set(24, f.mouth); set(25, f.brow); set(26, [f.shut, dot(dd, R[0]), dot(dd, R[2]), f.blush]);
  const all = [hc, hl, hr, fl, fr, ...ch, f.p], lo = [0, 1, 2].map((i) => Math.min(...all.map((v) => v[i]))), hi = [0, 1, 2].map((i) => Math.max(...all.map((v) => v[i]))), c = mix3(lo, hi, .5);
  set(27, c, Math.max(len(sub(hc, c)) + .75, len(sub(f.p, c)) + .75, ...[hl, hr, fl, fr, ...ch].map((v) => len(sub(v, c)) + .25)));
  return { hc, Hd, hl, hr, R };
}
// Mr. Bird. Wing tips are given from his feet.
const BIRD = { p: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, sq: 1, bend: [0, 0], wl: [-.4, .34, .08], wr: [.4, .34, .08], eye: [1, 1], look: [0, 0], beak: 0, leg: 0, kick: 0 };
const BHAT = [[-.03, 1.17, -.06], [-.2, 1.27, -.1], [-.38, 1.12, -.1]], bq = (f, l) => { const R = rot(f.yaw, f.pitch, f.roll), s = f.sq, k = 1 / Math.sqrt(s), b = [l[0] + f.bend[0] * l[1] * l[1], l[1], l[2] + f.bend[1] * l[1] * l[1]]; return go(f.p, R, [b[0] * k, b[1] * s, b[2] * k]); };
function birdy(A, f, t) {
  const R = rot(f.yaw, f.pitch, f.roll), set = (i, v, w4 = 0) => { for (let j = 0; j < 3; j++) A[i * 4 + j] = v[j] ?? 0; A[i * 4 + 3] = v[3] ?? w4; };
  set(0, f.p, f.sq); R.forEach((v, i) => set(1 + i, v)); set(4, [f.bend[0], f.bend[1], 0]); set(5, f.wl); set(6, f.wr); const b0 = [0, .98, -.02], h0 = bq(f, b0); set(7, h0);
  chainAt(h0, BHAT.map((_, i) => SPR['bird' + i](t)), LEN(BHAT, b0), R[1], [.5, -.2, -.9]).forEach((v, i) => set(8 + i, v)); set(11, [f.eye[0], f.eye[1], f.look[0], f.look[1]]); set(12, [f.beak, f.leg, f.kick]); set(15, bq(f, [0, .62, 0]), 1.15); }

// springs: a loose point chases its place on the body. Worked out once, 240 steps a second, so any frame can be drawn alone.
const SPR = {}, HZ = 240;
function bake(name, rest, k, z) {
  const n = Math.ceil(30.2 * HZ), out = new Float32Array(n * 3); let x = rest(0), v = [0, 0, 0], last = x;
  for (let i = 0; i < n; i++) { const r = rest(i / HZ); if (len(sub(r, last)) > 1.5) { x = r; v = [0, 0, 0]; } last = r;
    for (let j = 0; j < 3; j++) { v[j] += (k * (r[j] - x[j]) - 2 * z * Math.sqrt(k) * v[j]) / HZ; x[j] += v[j] / HZ; } out.set(x, i * 3); }
  SPR[name] = (t) => { const u = clamp(t, 0, 30) * HZ, i = Math.min(n - 2, u | 0), q = u - i; return [0, 1, 2].map((j) => lerp(out[i * 3 + j], out[i * 3 + 3 + j], q)); };
}
