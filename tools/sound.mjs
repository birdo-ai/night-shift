// sound.mjs - sounds made from numbers: no samples, no licences, no packages.
//
//   node tools/render.mjs page.html events.json --events     first take the list of sounds out of the page
//   node tools/sound.mjs events.json sound.wav               then make the sound, and sound.png: a picture of it (loudness on top, pitch below), because Claude can't hear
//
// events.json: { "dur": 6, "events": [[seconds, "name", loudness 0 to 1, { options }], ...] }
//   The loudness only compares the sounds with each other. The finished file is brought to -16 LUFS, about as loud as other films on YouTube.
//   chirp thud pop tick ding gasp rise   options d (seconds) and f (pitch in Hz): a low thud is a drum, a tick is a hi-hat, a row of dings is a melody
//   whoosh                               options d, lo, hi (Hz)          flutter   option d
//   musicbox                             option d: a small quiet tune of our own
//   clip                                 option file: plays a sound file, for example music that you may use. The path starts at the top folder
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SR = 48000, TAU = 2 * Math.PI, make = (d, f) => Float64Array.from({ length: Math.floor(d * SR) }, (_, i) => f(i / SR));
const env = (t, a, d) => Math.min(t / a, 1) * Math.exp(-Math.max(t - a, 0) / d);
const sweep = (d, f0, f1, k = 1) => { let phase = 0; const end = d - 1 / SR; return make(d, (t) => Math.sin((phase += (TAU * (f0 + (f1 - f0) * (t / end) ** k)) / SR))); };   // a tone that glides from f0 to f1
let seed = 7; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };   // always the same "chance"
const noise = (n) => Float64Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()));

function fft(re, im, back) {                                          // in place, length must be a power of two
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, a = ((back ? 1 : -1) * TAU) / len, cos = Float64Array.from({ length: h }, (_, k) => Math.cos(a * k)), sin = Float64Array.from({ length: h }, (_, k) => Math.sin(a * k));
    for (let i = 0; i < n; i += len) for (let k = 0, p = i, q = i + h; k < h; k++, p++, q++) { const x = re[q] * cos[k] - im[q] * sin[k], y = re[q] * sin[k] + im[q] * cos[k]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; }
  }
  if (back) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const spectrum = (x, n) => { const re = new Float64Array(n), im = new Float64Array(n); re.set(x); fft(re, im); return [re, im]; }, size = (n) => 2 ** Math.ceil(Math.log2(n));
function band(x, lo, hi) {                                            // keeps the frequencies between lo and hi, with soft edges
  const n = size(x.length), [re, im] = spectrum(x, n);
  for (let i = 0; i < n; i++) { const f = (Math.min(i, n - i) * SR) / n, g = 1 / (1 + (lo / Math.max(f, 1)) ** 6) / (1 + (f / hi) ** 6); re[i] *= g; im[i] *= g; }
  fft(re, im, true); return re.slice(0, x.length);
}
function room(x, tail) {                                              // echo of a room
  const n = size(x.length + tail.length), [a, b] = spectrum(x, n), [p, q] = spectrum(tail, n);
  for (let i = 0; i < n; i++) [a[i], b[i]] = [a[i] * p[i] - b[i] * q[i], a[i] * q[i] + b[i] * p[i]];
  fft(a, b, true); return a.slice(0, x.length);
}
const times = (x, f) => x.map((v, i) => v * f(i / SR));

export const SOUNDS = {
  chirp({ d = 0.16, f = 2100, up = 1.35 }) { const a = sweep(d, f, f * up, 0.6), b = sweep(d, 2 * f, 2 * f * up, 0.6); return a.map((v, i) => { const t = i / SR; return Math.sin((Math.PI * t) / d) ** 0.7 * (v * 0.8 + 0.25 * b[i]) * (1 + 0.25 * Math.sin(TAU * 38 * t)); }); },
  thud({ d = 0.28, f = 120 }) { const a = sweep(d, f, f * 0.42, 0.5), b = band(noise(a.length), 200, 1600); return a.map((v, i) => v * env(i / SR, 0.002, 0.07) + 0.25 * b[i] * env(i / SR, 0.001, 0.02)); },
  pop: ({ d = 0.11, f = 420 }) => times(sweep(d, f, f * 2.4, 0.5), (t) => env(t, 0.002, 0.03)),
  tick: ({ d = 0.04, f = 2600 }) => make(d, (t) => Math.sin(TAU * f * t) * env(t, 0.0008, 0.006)),
  whoosh: ({ d = 0.45, lo = 300, hi = 5200 }) => times(band(noise(Math.floor(d * SR)), lo, hi), (t) => Math.sin(Math.PI * (t / d) ** 0.7) ** 2.2 * 0.7),
  gasp: ({ d = 0.3, f = 900 }) => times(sweep(d, f, f * 29 / 9, 0.5), (t) => Math.sin((Math.PI * t) / d) * 0.7),
  flutter: ({ d = 1.3 }) => times(band(noise(Math.floor(d * SR)), 500, 3500), (t) => (0.5 + 0.5 * Math.sin(TAU * 8.3 * t)) ** 3 * Math.sin((Math.PI * t) / d) * 0.6),
  rise: ({ d = 0.6, f = 220 }) => times(sweep(d, f, f * 4, 1.6), (t) => (t / d) ** 2 * 0.5),
  ding: ({ d = 0.9, f = 1318 }) => make(d, (t) => [[1, 0.6, 0.28], [2.01, 0.25, 0.16], [3.02, 0.12, 0.09]].reduce((s, [k, a, q]) => s + a * Math.sin(TAU * f * k * t) * Math.exp(-t / q), 0)),
  musicbox({ d = 13 }) {                                              // three beats in a bar, G major, a tune written for this channel
    const beat = 0.6, bar = 3 * beat, hz = (n) => 440 * 2 ** ((n - 69) / 12), x = new Float64Array(Math.floor((d + 3) * SR));
    const bell = (f, v) => make(2.6, (t) => v * (1 - Math.exp(-t / 0.002)) * [[1, 0.7, 0.75], [2, 0.2, 0.35], [3.01, 0.09, 0.16], [5.43, 0.05, 0.05]].reduce((s, [k, a, q]) => s + a * Math.sin(TAU * f * k * t) * Math.exp(-t / q), 0));
    const chords = [[55, 59, 62], [52, 55, 59], [48, 55, 64], [50, 57, 66], [55, 62, 71], [48, 55, 64], [50, 57, 66], [55, 59, 67]];
    const tune = [[[0, 74], [1, 79], [2, 83]], [[0, 79], [1, 76], [2, 79]], [[0, 84], [1.5, 83], [2, 81]], [[0, 81], [1, 78], [2, 74]], [[0, 83], [1, 86], [2, 91]], [[0, 88], [1, 86], [2, 84]], [[0, 81], [1.5, 83], [2, 78]], [[0, 79]]];
    for (let b = 0; b <= Math.floor(d / bar); b++) {
      const at = b * bar, ch = chords[b % 8], len = bar + 0.5;
      put(x, at, make(len, (t) => Math.min(t / 0.5, 1) * Math.min((len - t) / 0.5, 1) * 0.022 * ch.reduce((s, n) => s + Math.sin(TAU * hz(n) * t) + Math.sin(TAU * hz(n) * 1.004 * t), 0)));
      ch.forEach((n, i) => put(x, at + i * beat + 0.012, bell(hz(n + 12), 0.16)));
      tune[b % 8].forEach(([i, n]) => put(x, at + i * beat + rnd() * 0.012, bell(hz(n), i ? 0.42 : 0.52)));
    }
    const wet = room(x, noise(Math.floor(1.4 * SR)).map((v, i) => (i ? v * Math.exp(-i / SR / 0.32) : 0)));
    return x.slice(0, Math.floor(d * SR)).map((v, i) => (v + 0.012 * wet[i]) * Math.min(1, (d - i / SR) / 1.4) * Math.min(1, i / SR / 0.05));
  },
  clip({ file }) {                                                    // any sound file FFmpeg can read
    const p = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '1', '-ar', String(SR), '-'], { maxBuffer: 2 ** 30 });
    if (p.status !== 0) throw new Error(`can't play "${file}": ${p.error ? 'FFmpeg is missing' : p.stderr}`);
    return Float64Array.from({ length: p.stdout.length >> 2 }, (_, i) => p.stdout.readFloatLE(i * 4));
  },
};
function put(buf, at, x, gain = 1) { const i0 = Math.max(0, Math.floor(at * SR)), n = Math.min(x.length, buf.length - i0); for (let i = 0; i < n; i++) buf[i0 + i] += x[i] * gain; }

export function mix({ dur, events }) {
  const buf = new Float64Array(Math.floor(dur * SR));
  for (const [at, name, gain = 0.2, o = {}] of events) { if (!SOUNDS[name]) throw new Error(`there is no sound "${name}". There are: ${Object.keys(SOUNDS).join(' ')}`); put(buf, at, SOUNDS[name](o), gain); }
  const peak = buf.reduce((m, v) => Math.max(m, Math.abs(v)), 0); if (!peak) throw new Error('the sound is silent: no events');
  return { buf: buf.map((v) => v * Math.min(1, 0.89 / peak)), peak };   // the file would cut off everything above 1
}
export function wav(buf) {
  const b = Buffer.alloc(44 + buf.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + buf.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(buf.length * 2, 40);
  buf.forEach((v, i) => b.writeInt16LE(Math.trunc(v * 32767), 44 + i * 2)); return b;
}
function loud(data, out) {                                            // one steady gain for the whole film, and a limiter for the loudest points: 0.8, because packing the sound into the video lifts them a little
  let gain = 0, lufs = -16;
  for (let i = 0; i < 5; i++) {                                       // the limiter takes some loudness away again, so: measure, correct, measure
    gain = Math.min(20, gain - 16 - lufs);                            // never more than 20 dB: what is nearly silent stays quiet
    const p = spawnSync('ffmpeg', ['-hide_banner', '-y', '-i', '-', '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.8:level=false,ebur128=framelog=verbose`, out], { input: data, encoding: 'utf8' });
    if (p.status !== 0) { writeFileSync(out, data); return `not made louder: ${p.status === null ? 'FFmpeg is missing' : p.stderr}`; }
    lufs = +p.stderr.match(/I:\s+(-?[\d.]+) LUFS/)[1];
  }
  return `lifted by ${gain.toFixed(1)} dB to ${lufs} LUFS`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [spec, out] = process.argv.slice(2);
  if (!out) { console.log('node tools/sound.mjs events.json sound.wav: see the top of this file'); process.exit(1); }
  try {
    const s = JSON.parse(readFileSync(spec, 'utf8')), { buf, peak } = mix(s), level = loud(wav(buf), out), png = out.replace(/\.wav$/i, '') + '.png';
    const p = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', out, '-lavfi', 'asplit[a][b];[a]showwavespic=s=1600x300:colors=0x2B6CB0:scale=sqrt[w];[b]showspectrumpic=s=1600x400:legend=0:stop=12000[s];[w][s]vstack', '-frames:v', '1', png], { encoding: 'utf8' });
    console.log(`${out}: ${s.dur} s, ${s.events.length} sounds, loudest point ${peak.toFixed(2)}${peak > 0.89 ? ' (turned down to 0.89: too many loud sounds at once)' : ''}, ${level}`);
    console.log(p.status === 0 ? `${png}: look at it. Left to right is 0 to ${s.dur} s` : `no picture of the sound: ${p.error ? 'FFmpeg is missing' : p.stderr}`);
  } catch (e) { console.error('sound failed:', e.message); process.exit(1); }
}
