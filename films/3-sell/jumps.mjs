// jumps.mjs - the film's own test: lists every moment where something moves much further in 1/600 s than right before and right after.   node jumps.mjs
import vm from 'node:vm'; import fs from 'node:fs';
const HERE = import.meta.dirname, any = () => new Proxy(function () {}, { get: (t, k) => (k === 'width' ? 400 : k === Symbol.toPrimitive ? () => 1 : any()), set: () => true, apply: () => any(), construct: () => any() });
Object.assign(globalThis, { window: globalThis, innerWidth: 1920, innerHeight: 1080, Path2D: function () { return any(); }, document: { getElementById: () => ({}), createElement: () => ({ getContext: () => any(), width: 1, height: 1 }) } });
const load = (f, more = '') => vm.runInThisContext(fs.readFileSync(f, 'utf8') + more, { filename: f });
load(HERE + '/../../tools/motion.js'); load(HERE + '/glyphs.js'); load(HERE + '/tracer.js', '\nmakeTracer = () => ({ setAtlas() {}, frame() {} });'); load(HERE + '/film.js', '\nglobalThis.X_CUTS = CUTS; globalThis.X_B = B; globalThis.X_M = M;');
const pts = [[-.8, 0, .4], [.8, 0, .4], [.8, 2, .4], [-.8, 2, -.4]], M = globalThis.X_M, step = 1 / 600; let bad = 0;
for (const [a, b, make] of globalThis.X_CUTS) {
  const T = []; for (let t = a * X_B; t < b * X_B - 1e-4; t += step) { const s = make(Math.min(t / X_B, b - 1e-4)), o = []; for (let k = 0; k < s.n; k++) { const m = M.inv([...s.objects.subarray(k * 32, k * 32 + 12)]); o.push(pts.map(([x, y, z]) => [0, 4, 8].map((r) => m[r] * x + m[r + 1] * y + m[r + 2] * z + m[r + 3]))); } T.push({ t, o, cam: [...s.camera(16 / 9)] }); }
  const move = (p, q, k) => (p.o.length === q.o.length ? Math.max(...p.o[k].map((v, i) => Math.hypot(...v.map((x, j) => x - q.o[k][i][j])))) : 0);
  for (let i = 2; i < T.length - 1; i++) {
    for (let k = 2; k < T[i].o.length; k++) { const d = move(T[i - 1], T[i], k); if (d < .012 || T[i - 2].o.length !== T[i].o.length || T[i + 1].o.length !== T[i].o.length) continue; const n = Math.max(move(T[i - 2], T[i - 1], k), move(T[i], T[i + 1], k)); if (d > 3 * n + .004) { bad++; console.log(`t=${T[i].t.toFixed(3)} beat ${(T[i].t / X_B).toFixed(3)} object ${k}/${T[i].o.length}: ${d.toFixed(3)} (around it ${n.toFixed(3)})`); } }
    const c = (p, q) => Math.max(...T[p].cam.slice(0, 3).map((x, j) => Math.abs(x - T[q].cam[j]))), d = c(i - 1, i), n = Math.max(c(i - 2, i - 1), c(i, i + 1)); if (d > .01 && d > 4 * n) { bad++; console.log(`t=${T[i].t.toFixed(3)} camera ${d.toFixed(3)} (around it ${n.toFixed(3)})`); }
  }
}
console.log(bad, 'jumps');
