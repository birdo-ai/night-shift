// motion.js - timing helpers. Everything is a function of t, so any frame can be drawn alone.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const E = {
  lin: (k) => k, in2: (k) => k * k, in3: (k) => k ** 3, out3: (k) => 1 - (1 - k) ** 3, out5: (k) => 1 - (1 - k) ** 5,
  io3: (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  back: (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2,           // small overshoot
};
// value going from a to b, starting at t0, taking d seconds
const tw = (t, t0, d, a, b, e = E.out3) => lerp(a, b, e(clamp((t - t0) / d)));
// a hit at t0 that rings and dies out: weight and follow-through
const hit = (t, t0, amp, freq = 2.8, decay = 7) => (t < t0 ? 0 : amp * Math.exp(-decay * (t - t0)) * Math.cos(2 * Math.PI * freq * (t - t0)));
const ring = (t, t0, amp, freq = 2.8, decay = 7) => (t < t0 ? 0 : amp * Math.exp(-decay * (t - t0)) * Math.sin(2 * Math.PI * freq * (t - t0)));
// keyframes [[time, value, ease into this key], ...]
function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1, e = E.io3] = ks[i];
    if (t < t1) { const [ta, va] = ks[i - 1]; return lerp(va, v1, e((t - ta) / (t1 - ta))); }
  }
  return ks.at(-1)[1];
}
// eyelids: 0 open, 1 closed
const blink = (t, times) => Math.max(0, ...times.map((b) => (t < b || t > b + 0.22 ? 0 : t < b + 0.07 ? (t - b) / 0.07 : t < b + 0.1 ? 1 : 1 - (t - b - 0.1) / 0.12)));
