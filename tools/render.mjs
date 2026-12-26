// render.mjs - turns a web page that can draw any moment into a video. No packages: Node, Chrome and FFmpeg only.
//
//   node tools/render.mjs page.html sheet.png --sheet 0:10:0.5 [--cols 6] [--cell 400]    many small pictures on one sheet (from:to:step in seconds)
//   node tools/render.mjs page.html frame.png --still 1.5                                 one picture (--still end: the last one)
//   node tools/render.mjs page.html film.mp4 [--fps 60] [--from 0] [--to 10] [--audio sound.wav]   the film
//   node tools/render.mjs page.html events.json --events                                  the page's sounds (window.EVENTS), for sound.mjs
//   node tools/render.mjs page.html answer.json --eval "myTest()"                         runs your own test inside the page and saves what it returns
//
// The page defines window.DUR (seconds), window.render(t) and window.READY = true once fonts and pictures are loaded.
//   --size 1080x1920   size of the film; without it: the size of the page's canvas, or 1920x1080
//   --workers 3        browsers at the same time (more is not faster)
//   --wait 30          seconds a single picture may take before it counts as stuck
//   --flags "..."      start-up flags for Chrome. "--force_high_performance_gpu" picks the fast graphics card, "--use-angle=vulkan" helps heavy 3D on Windows, "--disable-gpu" works without a card
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [page, out, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i < 0 ? d : rest[i + 1]; };
let [W, H] = opt('size', '1920x1080').split('x').map(Number);
const fps = +opt('fps', 60), workers = +opt('workers', 3), sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Every browser gets a fresh folder (about 10 MB) and it must go again: a night has hundreds of renders. A closing Chrome holds its files for a moment, so we try until it lets go.
const browsers = [], TMP = 'nightshift-chrome-', remove = (dir) => { try { rmSync(dir, { recursive: true, force: true }); } catch {} return !existsSync(dir); };
const stop = async (code) => {
  browsers.forEach((b) => b.chrome.kill());
  for (let i = 0, left = browsers.map((b) => b.profile); left.length && i < 40; i++) { await sleep(250); left = left.filter((dir) => !remove(dir)); }
  process.exit(code);
};
process.on('exit', () => browsers.forEach((b) => b.chrome.kill()));
for (const d of readdirSync(tmpdir())) if (d.startsWith(TMP)) try { const dir = path.join(tmpdir(), d); if (Date.now() - statSync(dir).mtimeMs > 864e5) remove(dir); } catch {}   // from renders that were cut off a day ago
const failed = (e) => { console.error('render failed:', e?.message || e); stop(1); };
process.on('uncaughtException', failed); process.on('unhandledRejection', failed);

const win = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean), mac = ['/Applications', homedir() + '/Applications'];
const CHROME = [process.env.CHROME,
  ...win.map((p) => p + '/Google/Chrome/Application/chrome.exe'), ...mac.map((p) => p + '/Google Chrome.app/Contents/MacOS/Google Chrome'), '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/opt/google/chrome/chrome',
  ...win.map((p) => p + '/Chromium/Application/chrome.exe'), ...mac.map((p) => p + '/Chromium.app/Contents/MacOS/Chromium'), '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  ...win.map((p) => p + '/Microsoft/Edge/Application/msedge.exe'), ...mac.map((p) => p + '/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'), '/usr/bin/microsoft-edge'].find((p) => p && existsSync(p));

// One Chrome per worker: tabs that share a window can stall while they are hidden. We talk to it through a pipe, so it closes by itself when this program ends, however it ends.
async function openTab() {
  if (!CHROME) throw new Error('Chrome is missing. Install Google Chrome from google.com/chrome (Edge or Chromium work too), or put its path into the environment variable CHROME.');
  if (!existsSync(page)) throw new Error(`there is no page "${page}". Start this from the top folder, with the path of the page.`);
  const profile = mkdtempSync(path.join(tmpdir(), TMP));
  const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run',
    '--hide-scrollbars', '--mute-audio', '--disable-extensions', '--disable-component-update', '--disable-default-apps',   // else every new profile downloads 100 MB
    // when a laptop's screen goes dark, Chrome takes its windows for hidden and gets ten times slower
    '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion,UseEcoQoSForBackgroundProcess', '--allow-file-access-from-files', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--force-color-profile=srgb', `--window-size=${W},${H}`, ...opt('flags', '').split(' ').filter(Boolean), 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  browsers.push({ chrome, profile });
  const [, , , to, from] = chrome.stdio, waiting = new Map(), errors = [], patience = +opt('wait', 30) * 1000; let id = 0, rest_ = [];
  const gone = () => waiting.forEach(([, no, timer]) => { clearTimeout(timer); no(new Error('Chrome closed by itself (no answer)')); });
  chrome.on('error', (e) => failed('Chrome did not start: ' + e.message)); chrome.on('exit', gone); to.on('error', () => {}); from.on('error', () => {});
  from.on('data', (chunk) => {   // messages end with a zero byte
    for (let i; (i = chunk.indexOf(0)) >= 0; chunk = chunk.subarray(i + 1)) {
      const m = JSON.parse(Buffer.concat([...rest_, chunk.subarray(0, i)]).toString()), w = waiting.get(m.id); rest_ = [];
      if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).split('\n').slice(0, 2).join(' '));
      if (w) { waiting.delete(m.id); clearTimeout(w[2]); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); }
    }
    if (chunk.length) rest_.push(chunk);
  });
  let sessionId;
  const send = (method, params = {}) => new Promise((ok, no) => {   // no answer = failed, never a silent hang
    const n = ++id; waiting.set(n, [ok, no, setTimeout(() => { waiting.delete(n); no(new Error(`Chrome gave no answer to ${method} in ${patience / 1000} s`)); }, patience)]); to.write(JSON.stringify({ id: n, method, params, sessionId }) + '\0');
  });
  const run = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const { targetInfos } = await send('Target.getTargets'), tab = targetInfos.find((x) => x.type === 'page');
  ({ sessionId } = await send('Target.attachToTarget', { targetId: tab.targetId, flatten: true }));
  const resize = () => send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await resize();
  await send('Runtime.enable'); await send('Page.enable');   // so a script error on the page can be named below
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.CONTEXTS = []; for (const C of [HTMLCanvasElement, OffscreenCanvas]) { const get = C.prototype.getContext; C.prototype.getContext = function (...a) { const g = get.apply(this, a); if (g?.isContextLost && !CONTEXTS.includes(g)) CONTEXTS.push(g); return g; }; }` });
  const load = async () => {
    await send('Page.navigate', { url: pathToFileURL(path.resolve(page)).href });
    for (let i = 0; !(await run('window.READY === true').catch(() => false)); i++) { if (i > 200) throw new Error('the page never set window.READY = true' + (errors.length ? ': ' + errors.join(' | ') : '')); await sleep(100); }
  };
  await load();
  if (!opt('size')) { const s = await run('(() => { const c = document.querySelector("canvas"); return c ? [c.width, c.height] : 0; })()'); if (s && (s[0] !== W || s[1] !== H)) { [W, H] = s; await resize(); } }
  // one full-size 2D canvas and nothing else on the page: read it directly, that is faster than a screenshot and gives the same picture
  const direct = await run(`(() => { const e = [...document.body.children].filter((x) => x.tagName !== 'SCRIPT'), c = e[0]; return e.length === 1 && c.tagName === 'CANVAS' && c.width === ${W} && c.height === ${H} && !!c.getContext('2d'); })()`);
  const picture = async (t, format) => {
    const s = await run(`Promise.resolve(window.render(${t})).then(() => { if (CONTEXTS.some((g) => g.isContextLost())) return 'lost'; ${direct ? `const s = document.querySelector('canvas').toDataURL('image/${format}', 0.96); return s.slice(s.indexOf(',') + 1);` : ''} })`);
    if (s === 'lost' || direct) return s !== 'lost' && Buffer.from(s, 'base64');
    return Buffer.from((await send('Page.captureScreenshot', { format, ...(format === 'jpeg' && { quality: 96 }), optimizeForSpeed: true })).data, 'base64');
  };
  // The graphics card sometimes drops a heavy 3D page, most of all at the first picture. Nobody says so: the picture is just white. So we ask, load the page again and draw it once more.
  const shot = async (t, format = 'jpeg') => {
    for (let n = 0; n < 3; n++) { const p = await picture(t, format); if (p) return p; await load(); }
    throw new Error('the graphics card dropped the page three times (no answer). Try --flags "--use-angle=vulkan" or make the page lighter');
  };
  return { run, shot, kill: () => chrome.kill() };
}
const ffmpeg = (args) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  p.on('error', () => failed('FFmpeg is missing. Install it (Windows: winget install Gyan.FFmpeg, Mac: brew install ffmpeg), then close and reopen Claude so that it finds it.'));
  p.stdin.on('error', () => {});   // FFmpeg says itself what went wrong
  p.done = new Promise((ok, no) => p.on('close', (c) => (c ? no(new Error('FFmpeg stopped with an error, see above')) : ok())));
  return p;
};
// Capture times[i] with several browsers, hand the pictures to FFmpeg in order.
async function film(times, args) {
  const tabs = await Promise.all(Array.from({ length: Math.min(workers, times.length) }, openTab));
  const ff = ffmpeg(args), ready = new Map(); let next = 0, write = 0;
  await Promise.all(tabs.map(async (tab) => {
    while (next < times.length) {
      const i = next++;
      while (i - write > workers * 8) await sleep(2);   // do not pile pictures up in memory
      for (let n = 0; ; n++) {   // Chrome hangs once in a while: a new browser takes over that picture, the film goes on
        try { ready.set(i, await tab.shot(times[i])); break; } catch (e) {
          if (n === 2 || !/no answer/.test(e.message)) throw e;
          console.error(`${times[i]} s: ${e.message}, a new browser tries again`); tab.kill(); tab = await openTab();
        }
      }
      while (ready.has(write)) { const f = ready.get(write); ready.delete(write++); if (!ff.stdin.write(f)) await new Promise((r) => ff.stdin.once('drain', r)); }
    }
  }));
  ff.stdin.end(); await ff.done;
}

if (!out) { console.log('node tools/render.mjs page.html out.mp4|out.png [options]: see the top of this file'); process.exit(1); }
mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const t0 = Date.now(), still = opt('still'), sheet = opt('sheet'), test = rest.includes('--events') ? '({ dur: window.DUR, events: window.EVENTS || [] })' : opt('eval');
if (test) writeFileSync(out, (await (await openTab()).run(`Promise.resolve(${test}).then((x) => JSON.stringify(x, null, 1))`)) ?? 'null');
else if (still) writeFileSync(out, await (await openTab()).shot(still === 'end' ? 'window.DUR - 1 / 60' : +still, /\.jpe?g$/i.test(out) ? 'jpeg' : 'png'));
else if (sheet) {
  const [a, b, step] = sheet.split(':').map(Number), times = [], cols = +opt('cols', 6), cell = +opt('cell', 400);
  for (let t = a; t < b - 1e-6; t += step) times.push(+t.toFixed(4));
  await film(times, ['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '1', '-i', '-', '-vf',
    `scale=${cell}:-2,tile=${cols}x${Math.ceil(times.length / cols)}`, '-frames:v', '1', out]);
  console.log(`${cols} pictures in a row, ${step} s apart. The rows start at ${times.filter((_, i) => i % cols === 0).join(', ')} s`);
} else {
  const from = +opt('from', 0), to = +opt('to', 0) || await (await openTab()).run('window.DUR'), audio = opt('audio');
  const times = Array.from({ length: Math.round((to - from) * fps) }, (_, i) => +(from + i / fps).toFixed(5));
  await film(times, ['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', ...(audio ? ['-i', audio] : []),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709', ...(audio ? ['-c:a', 'aac', '-b:a', '192k', '-shortest'] : []), '-movflags', '+faststart', out]);
  console.log(`${times.length} pictures in ${((Date.now() - t0) / 1000).toFixed(1)} s (${(times.length / ((Date.now() - t0) / 1000)).toFixed(0)} a second)`);
}
console.log(`${out} is ready`);
await stop(0);
