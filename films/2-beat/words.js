// words.js - everything that is flat: the writing on the tag, the phone's screen, the face on the balloon, and the captions.
const ART = document.createElement('canvas'); ART.width = ART.height = 2048; const ac = ART.getContext('2d', { willReadFrequently: false }); let sent = false;
const text = (c, s, x, y, font, fill, al = 'center') => { c.font = font; c.fillStyle = fill; c.textAlign = al; c.fillText(s, x, y); };
function drawArt() {
  const c = ac; c.clearRect(0, 0, 2048, 2048);
  // the tag: to me, from me
  c.save(); c.scale(512 / 470, 512 / 620); c.strokeStyle = 'rgba(150,40,50,.55)'; c.lineWidth = 5; c.beginPath(); c.roundRect(22, 22, 426, 576, 20); c.stroke();
  const ink = '#a3162f'; text(c, 'to:', 62, 178, 'bold 66px "Segoe Print"', '#5b3a34', 'left'); text(c, 'ME', 262, 292, '150px "Cooper Black"', ink); text(c, 'from:', 62, 396, 'bold 66px "Segoe Print"', '#5b3a34', 'left'); text(c, 'ME', 262, 520, '150px "Cooper Black"', ink); c.restore();
  // the face on the balloon: her, but perfect
  c.save(); c.translate(256, 768 + 18); const A = Math.PI * 2; c.fillStyle = 'rgba(255,225,190,.0)';
  c.strokeStyle = '#ffd97a'; c.lineWidth = 11; c.beginPath(); c.ellipse(0, -188, 84, 19, 0, 0, A); c.stroke();
  c.fillStyle = '#f7c35e'; c.beginPath(); c.arc(0, -10, 150, 0, A); c.fill(); c.beginPath(); c.ellipse(158, -58, 46, 78, .5, 0, A); c.fill(); c.fillStyle = '#ff4f7d'; c.beginPath(); c.ellipse(116, -106, 24, 17, .7, 0, A); c.fill();
  c.fillStyle = '#ffeccb'; c.beginPath(); c.ellipse(0, 18, 122, 116, 0, 0, A); c.fill(); c.fillStyle = '#f7c35e'; c.beginPath(); c.moveTo(-126, 0); c.quadraticCurveTo(-90, -112, 8, -104); c.quadraticCurveTo(-20, -62, -126, 0); c.moveTo(126, 0); c.quadraticCurveTo(96, -104, 0, -106); c.quadraticCurveTo(40, -58, 126, 0); c.fill();
  for (const s of [-1, 1]) { c.fillStyle = '#2a1420'; c.beginPath(); c.ellipse(s * 46, 12, 23, 33, 0, 0, A); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 46 + 7, 0, 10, 0, A); c.arc(s * 46 - 8, 24, 5, 0, A); c.fill(); c.strokeStyle = '#2a1420'; c.lineWidth = 7; c.lineCap = 'round'; for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(s * (62 + k * 2), -8 + k * 11); c.lineTo(s * (80 + k * 3), -22 + k * 14); c.stroke(); } c.fillStyle = 'rgba(255,90,110,.55)'; c.beginPath(); c.ellipse(s * 82, 56, 22, 14, 0, 0, A); c.fill(); }
  c.fillStyle = '#c22c4a'; c.beginPath(); c.moveTo(-34, 58); c.quadraticCurveTo(0, 112, 34, 58); c.quadraticCurveTo(0, 70, -34, 58); c.fill();
  c.fillStyle = '#fff3cf'; for (const [x, y, r] of [[-190, -110, 17], [196, 62, 14], [-186, 92, 12], [150, -188, 12]]) { c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, k = i % 2 ? r * .32 : r * 1.5; c.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k); } c.fill(); } c.restore(); }
const UI = '"Segoe UI"';
function phoneUI(t) {
  const c = ac, W_ = 1016, H_ = 2048; c.save(); c.translate(1024, 0); c.beginPath(); c.rect(0, 0, W_, H_); c.clip(); const call = t < 8.68, done = t >= 8.68;
  const g = c.createLinearGradient(0, 0, W_ * .4, H_); done ? [['#1d6f7c', 0], ['#1b3f86', .55], ['#20205e', 1]].forEach(([a, b]) => g.addColorStop(b, a)) : [['#5a2a93', 0], ['#33308f', .5], ['#141b52', 1]].forEach(([a, b]) => g.addColorStop(b, a)); c.fillStyle = g; c.fillRect(0, 0, W_, H_);
  c.fillStyle = 'rgba(255,255,255,.06)'; c.beginPath(); c.arc(850, 420, 420, 0, 7); c.arc(120, 1500, 520, 0, 7); c.fill();
  text(c, '9:41', 110, 96, `600 54px ${UI}`, '#fff', 'left'); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(830, 56, 74, 38); c.fillStyle = '#fff'; c.fillRect(838, 64, 46, 22); c.fillRect(907, 68, 8, 14);
  if (call) { const k = 1 + .04 * Math.sin(t * 16); c.save(); c.translate(W_ / 2 + 130, 400);   // right of him, so you can read it from above
    c.scale(k, k); text(c, 'The Ex', 0, 0, `700 190px ${UI}`, '#fff'); text(c, 'is calling' + '.'.repeat(1 + Math.floor(t * 5) % 3), 0, 110, `400 78px ${UI}`, 'rgba(255,255,255,.85)'); c.restore();
    for (let i = 0; i < 3; i++) { const q = ((t * 1.6 + i / 3) % 1); c.strokeStyle = `rgba(255,150,210,${(.9 * (1 - q)).toFixed(3)})`; c.lineWidth = 14; c.beginPath(); c.arc(540, 1056, 120 + q * 330, 0, 7); c.stroke(); }
    for (const [x, col, r] of [[270, '#ff3b4e', 2.36], [746, '#2fd36b', 0]]) { c.fillStyle = col; c.beginPath(); c.arc(x, 1700, 108, 0, 7); c.fill(); c.save(); c.translate(x, 1700); c.rotate(r); c.strokeStyle = '#fff'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.arc(28, -28, 72, Math.PI * .55, Math.PI * .95 + .4); c.stroke(); c.restore(); } }
  if (done) { const k = tw(t, 8.7, .34, 0, 1, E.wob); c.save(); c.translate(W_ / 2 + 94, 600); c.scale(k, k); c.fillStyle = '#37e08a'; c.beginPath(); c.arc(0, -150, 120, 0, 7); c.fill(); c.strokeStyle = '#0c3a3f'; c.lineWidth = 30; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-52, -148); c.lineTo(-12, -106); c.lineTo(58, -190); c.stroke(); text(c, 'Blocked', 0, 52, `700 62px ${UI}`, '#fff');   // small enough to fit between him and the bin
    c.restore(); }
  c.restore(); }
function art(t) { const ph = t > 6.2 && t < 9.95; if (ph) phoneUI(t); if (ph || !sent) { sent = true; return ART; } return null; }

// captions: [from, to, lines]. *word* is the one that matters. Third number per line = size.
const CAP = [[.25, 1.2, [['for this', 78], ['*Christmas*', 132]]], [1.25, 2.72, [['you should give', 78], ['*yourself* a gift', 118]]],
  [2.85, 3.95, [['the gift of', 84], ['*not* allowing', 122]]], [4.0, 4.95, [['anyone else', 122]]], [5.0, 6.36, [['to disturb', 84], ['your *peace*', 138]]],
  [6.62, 7.7, [['the gift of', 84], ['keeping', 122]]], [7.75, 8.5, [['*no contact*', 146]]], [8.55, 9.62, [['with those', 84], ['who *hurt* you', 122]]],
  [9.9, 11.4, [['the gift of *not*', 96], ['getting back together', 84]]], [11.5, 12.25, [['with someone', 112]]], [12.3, 13.66, [["who doesn't *add*", 104], ['to your life', 92]]], [13.75, 14.66, [['in a *positive* way', 104]]],
  [14.85, 15.68, [['the gift of', 96]]], [15.78, 17.42, [['not *idealizing*', 116], ['someone', 92]]], [17.5, 18.42, [["thinking they'll be", 92]]], [18.74, 19.72, [['the source of', 84], ['your *happiness*', 118]]],
  [20.3, 21.45, [['and the gift of', 80], ['choosing *yourself*', 102]]], [21.55, 22.42, [['before someone else', 92]]], [22.5, 23.92, [['be *authentic*', 122], ['to yourself', 92]]], [24.0, 24.95, [['choose *you*', 142]]],
  [25.05, 25.98, [['Poncho & Mr. Bird', 98]]], [26.05, 28.4, [['wish you a', 80], ['*Merry Christmas*', 106]]]];
const uc = document.getElementById('ui').getContext('2d'), CY_ = 1500;
function words(t) {
  const c = uc; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
  for (const [a, b, lines] of CAP) { if (t < a || t > b + .02) continue; const H_ = lines.reduce((s, l) => s + l[1] * 1.04, 0); let y = CY_ - H_ / 2, n = 0; const total = lines.reduce((s, l) => s + l[0].split(' ').length, 0), step = Math.min(.12, (b - a) * .5 / total), out = ss(t, b - .1, b);
    for (const [str, size] of lines) { c.font = `${size}px "Cooper Black"`; c.textAlign = 'center'; c.textBaseline = 'middle'; const ws = str.split(' ').map((w) => ({ hot: w.includes('*'), s: w.replace(/\*/g, '') })), sp_ = size * .27, wd = ws.map((w) => c.measureText(w.s).width), tot = wd.reduce((s, v) => s + v, 0) + sp_ * (ws.length - 1); let x = 540 - tot / 2; const yc = y + size * .52; let hot = false;
      str.split(' ').forEach((raw, i) => { if (raw.startsWith('*')) hot = true; const isHot = hot; if (raw.endsWith('*')) hot = false; const q = t - a - n++ * step, k = q < 0 ? 0 : 1 - Math.exp(-q * 23) * Math.cos(q * 24), cx = x + wd[i] / 2; x += wd[i] + sp_; if (k <= 0) return;
        c.save(); c.translate(cx, yc + (1 - Math.min(1, k)) * 46 - out * 26); c.rotate((1 - Math.min(1, k)) * -.16 + (isHot ? -.012 : 0)); const z = Math.max(.01, k * (1 - .35 * out)); c.scale(z, z); c.globalAlpha = Math.min(1, q / .06) * (1 - out);
        c.shadowColor = 'rgba(28,4,24,.75)'; c.shadowBlur = 34; c.shadowOffsetY = 7; c.fillStyle = 'rgba(48,10,36,.9)'; c.fillText(ws[i].s, 0, 5); c.fillText(ws[i].s, 0, 5); c.shadowColor = 'transparent';
        const g = c.createLinearGradient(0, -size * .4, 0, size * .4); if (isHot) { g.addColorStop(0, '#ffe08a'); g.addColorStop(1, '#ffab3d'); } else { g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffe6c8'); } c.fillStyle = g; c.fillText(ws[i].s, 0, 0); c.restore(); });
      y += size * 1.04; } } }
