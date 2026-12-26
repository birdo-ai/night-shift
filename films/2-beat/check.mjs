// check.mjs - node check.mjs: goes through all 1800 frames by numbers, without drawing. Fails when something jumps where you could see it,
// when the camera gets inside something, or when the last picture no longer runs into the first one.
import vm from 'node:vm'; import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url), src = ['../../tools/motion.js', 'rig.js', 'acting.js'].map((f) => readFileSync(new URL(f, here), 'utf8')).join('\n;\n');
const ctx = { console, document: {}, fail: [] }; ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(src + `;
const jump = { 'camera': [(t) => eye_(cam(t)).pos, .5], 'where it looks': [(t) => cam(t).T, .5], 'hips': [(t) => poncho(t).p, .6], 'head': [(t) => headOf(poncho(t)).hc, .6], 'Mr. Bird': [(t) => mrbird(t).p, .8], 'lid': [(t) => lidAt(t).p, .8], 'balloon': [(t) => sp(t, BAL), .5] };
// allowed: 19.8 everything moves back to the living room behind the gold flash; the others are Mr. Bird changing places while he is out of the picture
const planned = (n, t) => Math.abs(t - 19.8) < .04 || (n === 'Mr. Bird' && [8.21, 9.9, 13.91, 15.64, 17.29].some((x) => Math.abs(t - x) < .03));
for (const n in jump) { const [f, max] = jump[n]; for (let i = 1; i < 1799; i++) { const [a, b, c] = [i - 1, i, i + 1].map((k) => f(k / 60)), d = len(a.map((v, j) => v - 2 * b[j] + c[j])); if (d > max && !planned(n, i / 60)) fail.push(n + ' jumps at ' + (i / 60).toFixed(2) + ' s'); } }
for (let i = 0; i < 1800; i++) { const t = i / 60, c = eye_(cam(t)).pos, h = headOf(poncho(t)), near = (n, p, r) => { if (len(sub(p, c)) < r) fail.push('camera inside ' + n + ' at ' + t.toFixed(2) + ' s'); };
  near('his head', h.hc, .62); near('Mr. Bird', add(mrbird(t).p, [0, .6, 0]), .5); if (t > 14 && t < 19.5) near('the balloon', sp(t, BAL), 1.3); if (t < 2.7 || t > 19.8) near('the lid', lidAt(t).p, 1); if (t > 9.6 && t < 13.4) near('her head', headOf(girl(t)).hc, .7); }
if (len(sub(eye_(cam(0)).pos, eye_(cam(29.999)).pos)) > .05 || len(sub(mrbird(0).p, mrbird(29.999).p)) > .05) fail.push('the end does not meet the start');`, ctx);
console.log(ctx.fail.length ? 'FAILED\n' + ctx.fail.join('\n') : 'ok: 1800 frames, only the planned jumps, the end meets the start'); process.exit(ctx.fail.length ? 1 : 0);
