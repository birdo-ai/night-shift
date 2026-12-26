// glyphs.js - the letters, drawn for this film. y up, baseline 0, capitals 2 high. Each: width + closed outlines.
const arc = (x, y, r, a, b) => Array.from({ length: Math.ceil(Math.abs(b - a)) + 1 }, (_, i, n = Math.ceil(Math.abs(b - a))) => {
  const k = (a + (b - a) * i / n) * Math.PI / 180; return [x + r * Math.cos(k), y + r * Math.sin(k)]; });
const GLYPHS = {
  U: [1.64, [[0, 2], ...arc(.82, .82, .82, 180, 360), [1.64, 2], [1.04, 2], ...arc(.82, .82, .22, 0, -180), [.6, 2]]],
  N: [1.72, [[0, 0], [.58, 0], [.58, 1.02], [1.14, 0], [1.72, 0], [1.72, 2], [1.14, 2], [1.14, .98], [.58, 2], [0, 2]]],
  P: [1.5, [[0, 0], [.6, 0], [.6, .6], ...arc(.8, 1.3, .7, -90, 90), [0, 2]], arc(.8, 1.3, .27, 0, 359)],
  A: [1.96, [[0, 0], [.56, 0], [.682, .36], [1.278, .36], [1.4, 0], [1.96, 0], [1.28, 2], [.68, 2]], [[.825, .78], [1.135, .78], [.98, 1.235]]],
  I: [.6, [[0, 0], [.6, 0], [.6, 2], [0, 2]]],
  D: [1.66, [[0, 0], ...arc(.66, 1, 1, -90, 90), [0, 2]], [[.6, .5], ...arc(.66, 1, .5, -90, 90), [.6, 1.5]]],
  e: [1.16, [...arc(.58, .58, .58, -6.9, 338.8), ...arc(.58, .58, .21, 270, 199.5)], arc(.58, .58, .21, 25, 155)],
  c: [1.1, [...arc(.58, .58, .58, 40, 320), ...arc(.58, .58, .21, 320, 40)]],
  k: [1.34, [[0, 0], [.46, 0], [.46, .34], [.58, .47], [.8, 0], [1.34, 0], [.95, .76], [1.3, 1.16], [.74, 1.16], [.46, .82], [.46, 2], [0, 2]]],
  // beak halves: x = 0 sits inside the head, the tip points right
  bu: [.9, [[0, -.02], [0, .3], [.2, .3], [.45, .2], [.88, -.04], [.86, -.06]]],
  bl: [.9, [[0, -.02], [.7, -.05], [.66, -.08], [.3, -.24], [.12, -.27], [0, -.27]]],
};
const GLYPH_ID = Object.fromEntries(Object.keys(GLYPHS).map((k, i) => [k, i]));
// line pieces of a glyph, x centred
const segments = (name) => GLYPHS[name].slice(1).flatMap((c) => c.map((p, i) => [p, c[(i + 1) % c.length]]))
  .flatMap(([a, b]) => [a[0] - GLYPHS[name][0] / 2, a[1], b[0] - GLYPHS[name][0] / 2, b[1]]);
// the same outline as a canvas path, for the app icon
const path2d = (name) => { const p = new Path2D(); for (const c of GLYPHS[name].slice(1)) { c.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.closePath(); } return p; };
