// film.js - Peck, 15 seconds. All times are in beats: 128 a minute, 32 beats = 15.0 s.
const B = 60 / 128, beat = (t) => t / B;
const lin = (hex) => [1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; });
const RED = lin('#f2361b'), WHITE = lin('#f3efe8'), SKY = lin('#8ab8e2'), INK = lin('#17130f'), EYE = [.004, .004, .005];
const FONT = '"TikTok Sans 36pt"';

// ---------- printed things: one big picture with the phone screen, the message cards and the words ----------
const FACT = [], AW = 4960, AH = 4096, UV = {}, CARDS = ['Hi Dana! Invoice 0042|is 31 days late.', 'Just a nudge about|invoice 0042.', 'Me again.', 'Still me.', 'Peck.', 'Peck. Peck.', 'Peck?', 'Dana.'];
function drawAtlas() {
  const c = Object.assign(document.createElement('canvas'), { width: AW, height: AH }), g = c.getContext('2d', { willReadFrequently: true });   // drawn by the processor, which leaves room on a busy graphics card
 
  const uv = (n, x, y, w, h) => { UV[n] = [x / AW, y / AH, (x + w) / AW, (y + h) / AH]; };
  const icon = (x, y, s) => { g.save(); g.fillStyle = '#f2361b'; g.beginPath(); g.roundRect(x, y, s, s, s * .24); g.fill(); g.translate(x + s * .2, y + s * .8); const k = s * .3; g.scale(k, -k);
    g.fillStyle = '#fff'; g.fill(path2d('P'), 'evenodd'); g.fillStyle = '#17130f'; g.beginPath(); g.arc(.8, 1.3, .27, 0, 7); g.fill(); g.translate(1.42, 1.33); g.scale(.86, .86); g.fill(path2d('bu')); g.fill(path2d('bl')); g.restore(); };
  [['phone1', 0, 0, 'Monday, January 11', '9:02'], ['phone2', 960, 0, 'Thursday, January 14', '9:00'], ['phone3', 0, 1980, 'Thursday, January 14', '9:04']].forEach(([n, x, y, day, time]) => {
    g.save(); g.translate(x, y); g.fillStyle = '#060607'; g.fillRect(0, 0, 950, 1964); const bg = g.createLinearGradient(0, 0, 700, 1964); bg.addColorStop(0, '#3a4166'); bg.addColorStop(.45, '#1b1e33'); bg.addColorStop(1, '#0c0d15');
    g.fillStyle = bg; g.beginPath(); g.roundRect(24, 24, 902, 1916, 112); g.fill(); g.fillStyle = '#060607'; g.beginPath(); g.arc(475, 88, 21, 0, 7); g.fill();
    g.fillStyle = '#f3efe8'; g.textAlign = 'center'; g.font = `500 42px ${FONT}`; g.fillText(day, 475, 222); g.font = `600 224px ${FONT}`; g.fillText(time, 475, 426); g.restore(); uv(n, x, y, 950, 1964); });
  CARDS.forEach((txt, i) => { const x = 1920, y = 10 + i * 440, w = 1360, h = 420, ls = txt.split('|'); g.fillStyle = '#fbf9f5'; g.fillRect(x, y, w, h); icon(x + 52, y + 84, 252);
    g.fillStyle = '#17130f'; g.font = `700 62px ${FONT}`; const y0 = y + (ls.length > 1 ? 118 : 150); g.textAlign = 'left'; g.fillText('Peck', x + 358, y0); g.fillStyle = '#9b948a'; g.font = `500 50px ${FONT}`; g.textAlign = 'right'; g.fillText('now', x + w - 62, y0); g.textAlign = 'left';
    g.fillStyle = '#17130f'; g.font = `500 ${ls.length > 1 ? 86 : 112}px ${FONT}`; ls.forEach((l, j) => g.fillText(l, x + 356, y0 + (ls.length > 1 ? 106 : 128) + j * 98)); uv('card' + i, x, y, w, h); });
  g.fillStyle = '#fff';   // words: only their shape counts, the ink comes from the shader
  const word = (n, y, h, size, weight, txt, align = 'center') => { g.font = `${weight} ${size}px ${FONT}`; const w = 1640, x = 3300; g.textAlign = align; txt.split('|').forEach((l, i, all) => g.fillText(l, align === 'left' ? x + 8 : x + w / 2, y + h / all.length * (i + .74))); uv(n, x, y, w, h); };
  g.font = `500 92px ${FONT}`; g.textAlign = 'left'; { const ls = ['Invoice 0042', '$4,800.00', '31 days late', '34 days late'], ws = ls.map((l) => Math.ceil(g.measureText(l).width) + 8), k = 1 / 180, from = -4.64, to = 4.37, gap = ((to - from) / k - ws[0] - ws[1] - ws[2]) / 2; let x = 3300, wx = from;   // as wide as the word
   
    ls.forEach((l, i) => { const y = i === 3 ? 2460 : 0; if (y) [x, wx] = [3300, FACT[2][0]]; g.fillText(l, x + 4, y + 118); uv('fact' + i, x, y, ws[i], 160); FACT[i] = [wx, wx + ws[i] * k]; x += ws[i] + 12; wx += (ws[i] + gap) * k; }); }
  word('paid', 170, 160, 92, 500, '$4,800.00. Thank you, Dana.');
  word('line', 340, 240, 190, 600, 'They pay. We stop.');
  word('sub', 590, 130, 74, 500, 'Invoice reminders that don’t give up.');
  word('day1', 740, 420, 340, 600, 'Day 1.', 'left'); word('day4', 1170, 420, 340, 600, 'Day 4.', 'left'); word('still', 1600, 840, 340, 600, 'Still|day 4.', 'left');
  return c;
}

// ---------- scene list ----------
function newScene() {
  const o = new Float32Array(MAXO * 32), decals = new Float32Array(36); let n = 0, d = 0;
  return { objects: o, decals, get n() { return n; }, wave: [0, 0, 0, -99], ink: [...INK, 0, ...WHITE, 0],
    add(m, { g, box, hz, r = .05, corner = .05, bend = 0, A = WHITE, B: b = A, rough = .42, uv = [0, 0, 0, 0], glow = 0 }) {
      const k = n++ * 32, i = M.inv(m), bb = g ? [GLYPHS[g][0] / 2, Math.min(0, ...GLYPHS[g][1].map((p) => p[1])), Math.max(...GLYPHS[g][1].map((p) => p[1]))] : box;
      o.set(i, k); o.set([g ? GLYPH_ID[g] : -corner, hz, r, bend], k + 12); o.set([...bb, 0], k + 16); o.set([...A, rough], k + 20); o.set([...b, glow], k + 24); o.set(uv, k + 28); },
    ball(m, R, mat, hz = R) { this.add(m, { box: [R, -R, R], corner: R, r: R, hz, ...mat }); },
    print(rect, uv, slide = 0, a = 1) { decals.set([...rect, ...uv, slide, a, 0, 0], d++ * 12); } };
}
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((x, i) => x - b[i]);
const lamp = (at, to, w, h, power, tint = [1, 1, 1]) => { const f = norm(sub(to, at)), u = norm(cross(f, [0, 1, 0])), v = cross(u, f); return [...at, 0, ...u.map((x) => x * w / 2), 0, ...v.map((x) => x * h / 2), 0, ...tint.map((x) => x * power), 0]; };
const camera = (from, to, fov, { lens = 0, focus = to, roll = 0 } = {}) => (aspect) => { const f = norm(sub(to, from)); let r = norm(cross(f, [0, 1, 0])), u = cross(r, f); const c = Math.cos(roll), s = Math.sin(roll); [r, u] = [r.map((x, i) => x * c + u[i] * s), u.map((x, i) => x * c - r[i] * s)];
  const d = sub(focus, from), z = d[0] * f[0] + d[1] * f[1] + d[2] * f[2]; return new Float32Array([...from, Math.tan(fov * Math.PI / 360), ...r, aspect, ...u, lens, ...f, z]); };

// ---------- the word ----------
const GAPS = { UN: 0, NP: .17, PA: -.13, AI: .15, ID: .17 }, X = {};
{ let x = 0; const w = 'UNPAID'; [...w].forEach((c, i) => { X[c] = x + GLYPHS[c][0] / 2; x += GLYPHS[c][0] + (GAPS[w.slice(i, i + 2)] ?? 0); }); for (const c of w) X[c] -= x / 2; }
const EDGE = X.U - GLYPHS.U[0] / 2 - .22, UNX = (X.U + X.N) / 2 - .04, SHOVE = .46, NUDGE = .26;   // the beak makes room for itself: AID moves by NUDGE when it pops out, by SHOVE when the P lands
X.e = X.A + NUDGE + SHOVE - GLYPHS.A[0] / 2 + GLYPHS.e[0] / 2 + .05; X.c = X.e + GLYPHS.e[0] / 2 + .11 + GLYPHS.c[0] / 2; X.k = X.c + GLYPHS.c[0] / 2 + .13 + GLYPHS.k[0] / 2;
const DEEP = .45;
// every peck: [beat, how far UN moves, how hard]
const NEED = UNX - EDGE - .03, HITS = [[8, .12, 1], [12, .17, 1], [12.5, .17, 1], [16, .18, .8], [16.25, .18, .8], [16.5, .18, .8], [16.75, .18, .8]];
for (let i = 0; i < 10; i++) HITS.push([19.25 + i / 8, 0, .5]);
{ const used = HITS.reduce((s, h) => s + h[1], 0); for (const h of HITS) if (h[2] === .5) h[1] = (NEED - used) / 10; }
HITS.push([22, .05, .35]);
const pushed = (b) => HITS.reduce((s, [at, d]) => s + d * E.out3(clamp((b - at) / .28)), 0);
const LEAN = [[0, 0]], BEND = [[0, 0]];
HITS.forEach(([at, , f], i) => { const gap = Math.min(1, at - (HITS[i - 1]?.[0] ?? 0)), d = at === 22 ? .95 : gap * .72, free = Math.min(1, (HITS[i + 1]?.[0] ?? 99) - at) * .27;   // free: until the next wind-up
  LEAN.push([at - d, 0, E.io3], [at - d * .34, .30 * f, E.out3], [at, -.05, E.in2], [at + Math.min(.2, free * .8), .03 * f, E.out3]); BEND.push([at - d, 0], [at - d * .28, -.05 * f, E.out3], [at, .035 * f, E.in3], [at + free, -.01 * f, E.out3]); });

// squash and stretch of the P: pop, crouch, jump, landing, and the same again for the jump home
const jump = (up, down) => [[up - .55, 1], [up - .2, .8, E.io3], [up - .03, .8], [up + .14, 1.16, E.out3], [up + .45, 1.02], [down - .05, 1.06], [down, 1.04], [down + .11, .79, E.out3], [down + .33, 1.05], [down + .56, .985], [down + .8, 1]];
const SQUASH = [[5, 1], [5.08, 1.12, E.out3], [5.3, .97], [5.45, 1], ...jump(6.15, 7), [24, 1], [24.08, .8, E.out3], ...jump(24.1, 25).slice(3)];
// how the P stands at beat b
function bird(b) {
  const wake = 4, turn = 6.15, land = 7, back0 = 24.1, back1 = 25;
  const p = { x: X.P, y: 0, z: 0, yaw: 0, lean: 0, bend: 0, sx: 1, sy: 1, eye: 0, lid: 0, beak: 0, open: 0, hot: 0 };
  p.eye = b < wake ? 0 : Math.min(tw(b, wake, .35, 0, 1, E.back), 1.15) * (1 - .92 * blink(b * .5, [2.35, 10.42, 13.0, 14.95, 15.11]));
  if (b < 5.4) p.yaw = keys(b, [[4.1, 0], [4.36, -.34, E.out3], [4.56, -.34], [4.8, .3, E.io3], [4.95, .3], [5.15, 0, E.out3]]);
  for (const [at, , f] of [...HITS, [27, 0, 1]]) { const d = Math.abs(b - at - .02), w = f < .6 ? .055 : .15; if (b > 7.5 && d < w) p.eye *= .3 + .7 * d / w; }
  p.lid = tw(b, 3.86, .16, 0, 1); p.hot = tw(b, 4.95, .16, 0, 1); p.beak = tw(b, 5, .3, 0, 1, E.back);
  p.sy = keys(b, SQUASH);
  const k = clamp((b - turn) / (land - turn)); p.y = 1.25 * 4 * k * (1 - k); p.z = .75 * Math.sin(Math.PI * k); if (b >= 5.4) p.yaw = Math.PI * E.io3(k); p.x += SHOVE * E.io3(k);
  if (b > land) { p.x -= pushed(b - .12); p.lean = keys(b, LEAN); p.bend = keys(b, BEND); p.open = Math.max(0, ...HITS.map(([at, , f]) => (Math.abs(b - at + .16) < .16 ? .16 * f * (1 - Math.abs(b - at + .16) / .16) : 0))); }
  if (b > 20.5 && b < 24) { const down = keys(b, [[22.75, 0], [23.1, .4, E.out3], [23.25, .4], [23.6, 1, E.out3]]); p.bend += .07 * down; p.lean -= .2 * down; }
  if (b >= 24) {
    const j = clamp((b - back0) / (back1 - back0)), x0 = X.P + SHOVE - pushed(24); p.x = lerp(x0, X.P + SHOVE, E.io3(j)); p.y = .95 * 4 * j * (1 - j); p.z = .8 * Math.sin(Math.PI * j); p.yaw = Math.PI * (1 - E.io3(clamp(j * 1.05)));
    p.bend = tw(b, 24, .15, .07, 0); p.lean = tw(b, 24, .15, -.2, 0); if (b < back1 + .3) p.eye = lerp(1.1, p.eye, clamp((b - back1) / .3));
    // the last peck it does not finish: they paid, so it stops
    const nod = [[26.45, 0], [26.8, .26, E.out3], [27, -.14, E.in2], [27.3, 0, E.out3], [29.1, 0], [29.5, .27, E.out3], [30.7, .27], [31.05, 0, E.io3]]; p.lean += keys(b, nod); p.bend -= keys(b - .04, nod) * .12;
    p.yaw -= keys(b, [[30.15, 0], [30.35, .5, E.out3], [30.65, .5], [31, 0, E.io3]]); p.open = keys(b, [[29.2, 0], [29.5, .13, E.out3], [30.05, .13], [30.2, 0, E.out3]]);
  }
  p.sx = 1 / Math.sqrt(p.sy); return p;
}
function addBird(s, p, first) {
  const foot = -.45, body = M.all(M.at(p.x, p.y + .3 * Math.abs(Math.sin(p.lean)), p.z), first, M.ry(p.yaw), M.at(foot, 0, 0), M.rz(p.lean), M.size(p.sx, p.sy, p.sx), M.at(-foot, 0, 0));
  const A = WHITE.map((w, i) => lerp(w, RED[i], p.hot));
  s.add(body, { g: 'P', hz: DEEP, r: .06, bend: p.bend, A, B: WHITE, rough: .36 });
  const head = M.all(body, M.at(.05 + p.bend * 1.69, 1.3, 0), M.rz(-Math.atan(2 * p.bend * 1.3)));
  if (p.lid > .02) for (const side of [1, -1]) {   // a shallow glass dome on both sides of the head, a lid in the colour of the head under it
    const at = M.all(head, M.at(0, 0, side * (DEEP - .035))); s.ball(M.all(at, M.size(p.lid, p.lid, .5 * p.lid)), .268, { A, B: WHITE, rough: .36 });
    if (p.eye > .02) s.ball(M.all(at, M.size(1, Math.max(.07, p.eye), .62)), .266, { A: EYE, rough: .05 });
  }
  if (p.beak > .02) for (const [g, a] of [['bu', p.open], ['bl', -p.open]]) s.add(M.all(head, M.at(.56, .03, 0), M.rz(a), M.size(.92 * p.beak, .3 + .7 * p.beak, 1), M.at(.45, 0, 0)), { g, hz: g === 'bu' ? .27 : .22, r: .05, A: INK, rough: .3 });
}
// U and N: one block that slides, balances on the edge and goes over
const TEETER = [[20.5, 0], [20.98, .1, E.out3], [21.22, 0, E.in2], [21.3, .014, E.out3], [21.38, 0, E.in2], [21.66, .042, E.out3], [21.84, 0, E.in2]];   // it nearly goes, comes back, nearly goes
function unPose(b) {
  const t = (b - 22) * B, slide = pushed(b);
  if (b < 22) { const wob = b > 20.5 ? keys(b, TEETER) : HITS.reduce((s, [at, , f]) => s + Math.abs(ring(b * B, at * B, .034 * f, 5.5, 15)), 0); return edgePose(Math.max(0, wob), slide); }
  const tip = (u) => [.02 * clamp(u / .03) + 2.6 * u * u + 2.4 * u ** 3, slide + 1.5 * u * u], T = .42; if (t < T) return edgePose(...tip(t));
  const [a0, s0] = tip(T), [a1, s1] = tip(T - .004), p0 = edgePose(a0, s0), p1 = edgePose(a1, s1), v = [3, 7].map((i) => (p0[i] - p1[i]) / .004), w = (a0 - a1) / .004, u = t - T;
  return M.all(M.at(p0[3] + v[0] * u, p0[7] + v[1] * u - 13 * u * u, 0), M.rz(a0 + w * u));
}
function edgePose(a, slide) { const c = UNX - slide, over = c < EDGE + .4, px = over ? EDGE : UNX - slide - 1.68; return M.all(M.at(px, 0, 0), M.rz(a), M.at(c - px, 0, 0)); }

const LIGHTS = [...lamp([-16, 13, 20], [0, .8, 0], 6.6, 6.6, 54, [1, .955, .885]), ...lamp([8.5, 5.5, -3.5], [0, 1, 0], 2.6, 5, 17, [1, .97, .93]), ...lamp([5.5, 7, 13], [0, .8, 0], 5, 5, 3, [.9, .95, 1])];
const BG = [...SKY.map((c) => c * .8), 0, ...RED.map((c) => c * .7), 0, .30, .33, .38, 0, .42, .47, .55, 0];
const facts = (s, b, out) => [0, 1, b < 13 ? 2 : 3].forEach((i, n, all, y = -1.27) => s.print([FACT[i][0], y, FACT[i][1], y + .889], UV['fact' + i], out === undefined ? tw(b, 1.5 + n * .5, .45, 1, 0) : -tw(b, out, .4, 0, 1, E.in2)));
const shake = (t, at, amp) => (t < at ? [0, 0] : [Math.sin((t - at) * 71), Math.sin((t - at) * 83)].map((v) => v * amp * Math.exp(-(t - at) * 9)));

function stage(b, cam) {
  const s = newScene(), t = b * B, W = Math.max(0, b - 24) * B; s.lights = b < 24 ? LIGHTS : [...LIGHTS, ...lamp([X.P + 2.8, -1.6, -3.4], [X.P + 2.8, 1.4, -7], 7, 1.6, 13 * tw(b, 24.3, 1.4, 0, 1), [1, .93, .88])]; s.bg = BG; s.wave = [EDGE - 1, -7, 1, b < 24 ? -99 : 4 + W * 62];
  s.add(M.at((EDGE + 40) / 2, 0, 0), { box: [(40 - EDGE) / 2, -14, 0], hz: 1.2, corner: .06, r: .06, A: SKY, B: RED, rough: .5 });
  s.add(M.at(0, 0, -7.5), { box: [60, -40, 40], hz: .5, A: SKY, B: RED, rough: .7 });
  const land = (i) => { const k = b - .3 - i * .075, u = k * B; return k < 0 ? M.at(0, 27 * k * k, 0) : M.all(M.at(0, .09 * Math.exp(-u * 11) * Math.abs(Math.sin(u * 26)), 0), M.size(1 + .07 * Math.exp(-u * 15) * Math.sin(u * 42), 1 - .16 * Math.exp(-u * 15) * Math.sin(u * 42), 1)); };   // the word falls in, letter after letter
  const jolt = (at, amp) => (b < at ? 0 : Math.abs(hit(t, at * B, amp, 4, 8)) * clamp((b - at) / .06));
  const inn = (i, m) => (b < 3 ? M.mul(m, land(i)) : m);
  if (b < 24.4) for (const [i, c] of ['U', 'N'].entries()) s.add(inn(i, M.all(unPose(b), M.at(X[c] - UNX, 0, 0))), { g: c, hz: DEEP, r: .06, A: WHITE });
  addBird(s, bird(b), inn(2, M.at(0, 0, 0)));
  HITS.forEach(([at, , f], h) => { const u = (b - at) * B; if (u < 0 || u > .62 || b >= 24) return;
    for (let i = 0; i < (f < .6 ? 2 : 4); i++) { const r = (n) => { const x = Math.sin(h * 91.7 + i * 47.3 + n * 12.9) * 43758.5; return x - Math.floor(x); }, z = .012 + .03 * r(1) * r(2);
      const y = 1.24 + (1.2 + 2.6 * r(3)) * u - 9 * u * u, fl = Math.max(z, y); s.add(M.all(M.at(X.N + .86 - pushed(at) + (.5 + 2.4 * r(4)) * u, fl, .1 + (r(5) * 3 - .7) * u), M.rz(r(6) * 6 + u * 14 * (r(7) - .5)), M.rx(r(8) * 6 + u * 17)), { box: [z * 1.5, -z, z], corner: z * .3, r: z * .3, hz: z, A: WHITE, rough: .8 }); } });
  'AID'.split('').forEach((c, i) => {
    const to = 'eck'[i], at = 27 + i * .28, k = tw(b, at, .95, 0, 1, (x) => 1 - (1 - x) ** 3 * Math.cos(x * 7)), a = Math.PI * k, sw = a > Math.PI / 2;
    const push = NUDGE * tw(b, 5.03 + i * .05, .3, 0, 1, E.back) + SHOVE * tw(b, 6.93 + i * .05, .45, 0, 1, E.back), y = jolt(24, .11 - i * .02) + jolt(25, .06) + .36 * Math.max(0, Math.sin(Math.PI * clamp((b - at) / .7)));
    const tall = to === 'k' ? 1 : .79, sy = sw ? lerp(tall * 2 / (to === 'k' ? 2 : 1.16), 1, E.out3(clamp(k * 2 - 1))) : lerp(1, tall, clamp(k * 2) ** 2);   // equally tall while edge-on, so the swap does not show
    s.add(inn(3 + i, M.all(M.at(lerp(X[c] + push, X[to], clamp(k)), y, 0), M.ry(sw ? a - Math.PI : a), M.size(1, sy, 1))), { g: sw ? to : c, hz: DEEP, r: .06, A: WHITE });
  });
  if (b < 25) facts(s, b, b < 23 ? undefined : 24);
  if (b > 24 && b < 25.8) for (let i = 0; i < 20; i++) {   // what is left of UN bursts up from below
    const r = (n) => { const x = Math.sin(i * 71.3 + n * 19.7) * 43758.5; return x - Math.floor(x); }, z = .05 + .15 * r(4) ** 2;
    s.add(M.all(M.at(EDGE - .9 + (r(1) * 11 - 5) * W, -4 + (9 + 15 * r(2)) * W - 15 * W * W, 1.7 + 3 * r(3) * W), M.rz(r(5) * 6 + W * 18 * (r(6) - .5)), M.rx(r(7) * 6 + W * 11)), { box: [z * 1.4, -z, z], corner: z * .25, r: z * .25, hz: z * .9, A: WHITE, rough: .7 });
  }
  s.camera = cam; return s;
}

// ---------- the phone on the table ----------
function phone(b, screen, cards, day, k) {
  const s = newScene(); s.lights = [...lamp([-7, 8.5, 11], [.6, 0, 0], 3.2, 3.2, 74, [1, .955, .885]), ...lamp([5.6, 6.6, 13], [1.6, -.4, 0], 2.2, 9, 1.9, [.95, .97, 1])]; s.bg = BG;
  s.add(M.at(0, 0, -1), { box: [40, -40, 40], hz: 1, A: SKY, rough: .5 });
  const buzz = cards.reduce((m, c) => Math.max(m, b < c.at ? 0 : Math.exp(-(b - c.at) * 4)), 0), j = buzz * Math.sin(b * B * 210), P = M.all(M.at(1.52 + j * .02, -1.4 + j * .008, .17), M.rz(-.055 + j * .006));
  s.add(P, { box: [1.5, -3.1, 3.1], corner: .4, hz: .17, r: .07, A: INK, rough: .07, uv: UV[screen], glow: .9 });
  cards.forEach((c, i) => { if (b < c.at) return; const u = (b - c.at) * B, z = .25 + (c.z ?? 0) + .3 * Math.exp(-u * 13) + 1.5 * Math.exp(-u * 14) * Math.abs(Math.cos(u * 15)), q = 1 - Math.exp(-u * 17) * Math.cos(u * 19);
    s.add(M.all(P, M.at((c.x ?? 0) * q, 1.06 + (c.y ?? 0) - .5 * (1 - q), z), M.rz((c.r ?? 0) * q), M.rx(-.6 * Math.exp(-u * 13)), M.size(.6 + .4 * q)), { box: [1.6, -.494, .494], corner: .22, hz: .055, r: .04, A: lin('#fbf9f5'), uv: UV['card' + c.id], rough: .45 }); });
  s.print(day.rect, UV[day.id], tw(b, day.at, .55, 1, 0), 1);
  s.camera = camera([lerp(-.12, .06, k), lerp(-2.5, -2.25, k), lerp(11, 10.6, k)], [.03, .02, 0], 20.9, { lens: .06, focus: [1.45, 0, .3] }); return s;
}
const FLOOD = [[3, 0, 0, .03], [4, .2, -.8, -.08], [5, -.12, -1.55, .10], [4, .25, .55, -.13], [6, -.16, -.4, .17], [4, .05, -2.1, -.06], [7, -.1, .85, .08], [4, .3, -1.15, -.2], [5, -.2, .15, .12], [4, .15, -1.75, .2], [4, .1, .5, -.05], [4, 0, -.55, .03]]
  .map(([id, x, y, r], i) => ({ id, x, y, r, at: 17.05 + (i < 4 ? i / 4 : 1 + (i - 4) / 8), z: i * .115 }));
const DAY = [-3.2, -.5, .9, .55], DAY2 = [-3.2, -1.05, .9, 1.05];

// ---------- the cut ----------
const CUTS = [
  [0, 8.5, (b) => { const k = E.io3(clamp(b / 8.5)), h = [0, 1, 2, 3, 4, 5].reduce((a, i) => shake(b * B, (.3 + i * .075) * B, .035 + .012 * i).map((v, j) => v + a[j]), [0, 0]); const s = stage(b, camera([lerp(-3.4, -2.2, k) + h[0], 1.5 + h[1], lerp(17.8, 16.3, k)], [lerp(0, .05, k) + h[0] * .6, lerp(.35, .5, k) + h[1] * .6, 0], 24, { lens: .05 })); return s; }],
  [8.5, 11.5, (b) => phone(b, 'phone1', [{ id: 0, at: 8.75 }], { id: 'day1', at: 8.5, rect: DAY }, (b - 8.5) / 3)],
  [11.5, 13, (b) => { const h = shake(b * B, 12 * B, .02); return stage(b, camera([-3.2 + h[0], 2.0 + h[1], 8.2], [-1.45, 1.15, 0], 26, { lens: .09, focus: [-1.5, 1.2, .3] })); }],
  [13, 15.5, (b) => phone(b, 'phone2', [{ id: 1, at: 13.1, r: .012 }, { id: 2, at: 14.25, x: .1, y: -.92, z: .06, r: -.05 }], { id: 'day4', at: 13, rect: DAY }, (b - 13) / 2.5)],
  [15.5, 17, (b) => { const h = [16, 16.25, 16.5, 16.75].map((at) => shake(b * B, at * B, .012)).reduce((a, c) => [a[0] + c[0], a[1] + c[1]]); return stage(b, camera([-7.7 + (b - 15.5) * .1 + h[0], 2.5 + h[1], 6.2 - (b - 15.5) * .15], [-3.25, .62, 0], 28.5, { lens: .09, focus: [-3.8, 1.1, .45] })); }],   // from beyond the edge: UN comes closer to the drop
  [17, 19, (b) => phone(b, 'phone3', FLOOD, { id: 'still', at: 17, rect: DAY2 }, (b - 17) / 2)],
  [19, 20.5, (b) => { const n = (b - 19) * 9; return stage(b, camera([-4.5 + .03 * Math.sin(n * 7), 1.0 + .03 * Math.cos(n * 9), 5.0 - (b - 19) * .35], [-2.32, 1.32, 0], 26, { lens: .12, focus: [-2.3, 1.3, .3] })); }],
  [20.5, 32, (b) => { const h = shake(b * B, 24 * B, .16), k = E.io3(clamp((b - 23.6) / 2)), e = E.io3(clamp((b - 26.6) / 1.6)), c = X.P + SHOVE - .75, x = lerp(lerp(-.95, c + 3.05, k), c + 2.68, e);
    const s = stage(b, camera([x + lerp(lerp(-2.4, -1.4, k), 0, e) + h[0], lerp(1.5, 1.35, k) + h[1], lerp(19 - .5 * clamp((b - 20.5) / 3), lerp(13.2, 12.4 - .06 * Math.max(0, b - 28), e), k)], [x, lerp(.45, lerp(.42, -.02, e), k), 0], 24, { lens: .05 }));
    if (b >= 25 && b < 27.4) s.print([c - 1, -1.27, c + 7.2, -.47], UV.paid, b < 26.6 ? tw(b, 25, .5, 1, 0) : -tw(b, 27, .4, 0, 1, E.in2));
    else if (b > 27) { s.print([c + 2.68 - 3.3, -1.42, c + 2.68 + 3.3, -.46], UV.line, tw(b, 28, .7, 1, 0)); s.print([c + 2.68 - 3.3, -1.95, c + 2.68 + 3.3, -1.43], UV.sub, tw(b, 28.6, .7, 1, 0)); }
    return s; }],
];

window.DUR = 15;
{
  const small = innerWidth < 1920, cv = document.getElementById('c'); cv.width = innerWidth; cv.height = innerHeight;
  const T = makeTracer(cv, !!window.HALF); T.setAtlas(drawAtlas());   // window.HALF = true: for a slow or busy graphics card, see tracer.js
  const SPP = window.SPP ?? (small ? 24 : 96), EDGES = window.EDGES ?? 48, SHUTTER = .6 / 60;
  window.render = (t) => { const b0 = beat(t), cut = CUTS.find((c) => b0 >= c[0] - 1e-6 && b0 < c[1] - 1e-6) ?? CUTS.at(-1);
    T.frame((k) => cut[2](clamp(beat(t + k * SHUTTER), cut[0], cut[1] - 1e-4)), { spp: SPP, edges: EDGES, clean: small ? 4 : 5, seed: Math.round(t * 60), exposure: 1 }); };
  window.READY = true;
}
