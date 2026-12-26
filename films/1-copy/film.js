// film.js: the edit. 895 frames at 30 a second; every shot repeats each fifth frame, like the original file does.
// captions: first frame, words, left and right edge of every word
const CAPS = [[6, 'for this Christmas', '382.2 433.5 444.6 507.8 520.3 697.7'],
  [41, 'you should give yourself a gift', '266.3 331.9 346.1 463.4 477.2 552.1 564.3 710.7 722.3 740.8 754.5 813.8'],
  [86, 'the gift of not', '415.8 473.3 486.2 544.9 557.5 593.5 606.4 664.1'],
  [123, 'allowing someone else', '330.3 477.3 491.4 656.3 669.0 739.3'],
  [151, 'to disturb your peace', '344.7 381.0 394.2 519.2 531.4 613.8 627.4 734.7'],
  [192, 'the gift of keep doing', '344.5 401.5 415.5 472.5 486.5 521.5 535.5 620.5 634.5 733.5'],
  [230, 'no contact', '445.5 487.5 501.5 635.5'],
  [255, 'with those who hurt you', '320.5 393.5 408.5 506.5 520.5 595.5 610.5 680.5 692.5 758.5'],
  [296, 'the gift of not getting together', '255.6 313.0 326.2 384.7 397.4 433.5 446.4 503.8 516.4 643.4 656.8 813.7'],
  [348, 'with someone', '413.4 487.6 501.6 666.5'],
  [369, 'who doesn\'t add to your life', '279.9 355.6 368.5 501.5 514.2 580.6 594.4 630.5 642.8 725.3 738.4 789.1'],
  [414, 'in a positive way', '390.2 417.7 431.5 450.2 465.3 604.6 617.2 690.5'],
  [444],
  [448, 'the gift of', '446.2 503.5 516.4 575.4 587.5 623.7'],
  [475, 'stopping idealizing someone', '281.6 438.6 453.4 619.6 633.7 798.5'],
  [526, 'thinking they will be', '353.7 495.5 509.0 588.4 601.2 656.7 671.7 714.9'],
  [554, 'the source of your happiness', '276.5 333.7 346.8 466.7 479.5 515.6 527.3 609.5 622.5 802.9'],
  [601, 'and the gift of choosing yourself', '240.4 305.7 319.3 376.7 389.3 448.7 460.5 496.8 508.4 669.8 683.3 829.7'],
  [647, 'before someone else', '351.3 468.8 481.7 646.7 659.3 729.8'],
  [687, 'be authentic to yourself', '326.2 369.5 382.2 549.0 561.2 597.7 610.1 756.5'],
  [732, 'choose you', '430.3 559.7 571.9 637.7'],
  [751, 'Poncho and Mr. Bird', '358.3 491.8 504.5 569.7 585.3 637.7 653.0 721.7'],
  [794, 'wishes you Merry Christmas', '286.3 407.5 419.3 485.7 500.5 603.6 616.2 793.6'],
  [847]];
// The original's y has a hooked tail that no font on this machine has, so I drew one. Its corner is the top left.
const Y = '0,0! 4.1,0! 10.2,15! 16.2,0! 20,0! 11.4,20.5 9.2,24.4 6.8,26 4.5,26.3 1.5,25.4! 2.4,22.5! 5,23 7,22.2 8.4,19.8!';
function caption(n) {
  const [, s, at] = CAPS.findLast(([f]) => f <= n) || []; if (!s) return;
  const e = at.split(' ').map(Number); X.font = '430 37.4px Cap, Poppins'; X.textAlign = 'left'; X.lineJoin = 'round'; X.strokeStyle = '#000'; X.lineWidth = 6;
  const words = s.split(' ').map((word, i) => {
    let x = 0; const bits = word.split(/(y)/).filter(Boolean).map((p) => { const m = X.measureText(p), l = p === 'y' ? 0 : -m.actualBoundingBoxLeft, r = p === 'y' ? 20 : m.actualBoundingBoxRight, b = { p, x, l: x + l, r: x + r }; x += p === 'y' ? 21 : m.width; return b; });
    const l = bits[0].l, k = (e[2 * i + 1] - e[2 * i]) / (bits.at(-1).r - l); return { bits, l, k, x: e[2 * i] };
  });
  for (const how of ['strokeText', 'fillText']) for (const { bits, l, k, x } of words) {
    X.save(); X.translate(x - l * k, 1404.8); X.scale(k, 1); X.fillStyle = '#fff';
    for (const b of bits) if (b.p !== 'y') X[how](b.p, b.x, 0); else { X.save(); X.translate(b.x, -19.8); X[how.slice(0, -4)](shape(Y)); X.restore(); }
    X.restore();
  }
}
// pictures drawn since the cut, repeats not counted: rep = which frames (mod 5) are repeats
const pics = (n, cut, rep) => { let c = 0; for (let i = cut + 1; i <= n; i++) if (i % 5 !== rep) c++; return c; };
const living = (n) => {
  still('room', () => { room(); clip(PANE1, outside); clip(PANE2, outside); });
  const first = n < 100 ? 0 : 601, t = pics(n, first, first ? 4 : 1); // 4.32 px down and a hair to the left, every picture
  const flakes = () => FLAKES[first].split(';').forEach((s) => { const [x, y, a, b] = s.trim().split(' ').map(Number), Y = y + 4.321 * t; if (Y > 100 && Y < 670) oval(x - 0.061 * t, Y, a, b, '#fff'); });
  clip(PANE1, flakes); clip(PANE2, flakes);
  still('front', () => { roomFront(); floorAndCouch(); tree(); });
  bird(n); ponchoRoom(n); still('couch', couch);
};
X = document.getElementById('c').getContext('2d');
window.DUR = 895 / 30;
window.render = (t) => {
  const n = Math.round(t * 30); X.fillStyle = '#000'; X.fillRect(0, 0, W, H); if (n >= 867) return;
  if (n < 83 || n >= 601) living(n); else if (n < 190) meditate(n); else if (n < 289) phoneShot(n); else if (n < 444) tug(n); else letGo(n);
  caption(n);
  // on the way to MP4 every colour loses about 3 of 255: add them here
  X.globalCompositeOperation = 'lighter'; X.fillStyle = '#040304'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
};
document.fonts.load('400 40px Cap').then(() => (window.READY = true));
