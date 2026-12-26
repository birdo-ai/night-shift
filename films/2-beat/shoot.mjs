// shoot.mjs - like studio/render.mjs, but Chrome runs on the NVIDIA card (Vulkan) and stays open between calls, so the
// shaders compile once. Same options: --still t | --sheet a:b:step --cols --cell | --fps --from --to --workers
// Extra: --spp n (light samples per pixel) · --scale 0.5 (render smaller) · "stop" as the only argument closes Chrome.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url)), [out, ...rest] = process.argv.slice(2);
const opt = (k, d) => { const i = rest.indexOf('--' + k); return i < 0 ? d : rest[i + 1]; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const profile = path.join(tmpdir(), 'round2-chrome'), portFile = path.join(profile, 'DevToolsActivePort'), pidFile = path.join(profile, 'r2.pid');
const base = () => `http://127.0.0.1:${readFileSync(portFile, 'utf8').split('\n')[0].trim()}`;
const alive = async () => { try { return (await fetch(base() + '/json/version')).ok; } catch { return false; } };

if (out === 'stop') { try { process.kill(+readFileSync(pidFile, 'utf8')); } catch {} process.exit(0); }
if (!(await alive())) {
  mkdirSync(profile, { recursive: true }); rmSync(portFile, { force: true });
  const c = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-angle=vulkan', '--remote-debugging-port=0',
    `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--mute-audio', '--allow-file-access-from-files', '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--force-color-profile=srgb', '--disable-gpu-watchdog', '--disable-gpu-process-crash-limit', '--disable-domain-blocking-for-3d-apis', '--window-size=1080,1920', 'about:blank'],
  { stdio: 'ignore', detached: true });
  c.unref(); writeFileSync(pidFile, String(c.pid));
  for (let i = 0; !(await alive()); i++) { if (i > 150) throw new Error('Chrome did not start'); await sleep(100); }
}

const tabs = [];
async function openTab() {
  const { webSocketDebuggerUrl: wsUrl, id: target } = await (await fetch(base() + '/json/new?about:blank', { method: 'PUT' })).json();
  const ws = new WebSocket(wsUrl), waiting = new Map(); let id = 0;
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = ({ data }) => { const m = JSON.parse(data), w = waiting.get(m.id); if (!w) return; waiting.delete(m.id); clearTimeout(w[2]); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); };
  const send = (method, params = {}) => new Promise((ok, no) => { const n = ++id; waiting.set(n, [ok, no, setTimeout(() => no(new Error('no answer to ' + method)), 30000)]); ws.send(JSON.stringify({ id: n, method, params })); });
  const run = async (expression) => { const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  tabs.push(() => fetch(base() + '/json/close/' + target).catch(() => {}));
  await send('Emulation.setDeviceMetricsOverride', { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.Q=${JSON.stringify({ spp: +opt('spp', 0) || undefined, scale: +opt('scale', 0) || undefined })}` });
  await send('Page.navigate', { url: pathToFileURL(path.join(here, opt('page', 'page.html'))).href });
  for (let i = 0; !(await run('window.READY === true').catch(() => false)); i++) { const e = await run('window.FAIL||""').catch(() => ''); if (e) throw new Error(e); if (i > 900) throw new Error('page never got ready'); await sleep(100); }
  const png = !!opt('png');
  return { run, shot: async (t) => { if (await run(`Promise.resolve(window.render(${t})).then(() => gl.isContextLost())`)) throw new Error('the graphics card dropped this tab');   // otherwise the frame would be white
    return Buffer.from((await send('Page.captureScreenshot', { format: png || opt('still') ? 'png' : 'jpeg', ...(!(png || opt('still')) && { quality: 95 }), optimizeForSpeed: true })).data, 'base64'); } };
}
async function film(times, args, workers) {
  const ws = await Promise.all(Array.from({ length: Math.min(workers, times.length) }, openTab));
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', opt('png') ? 'png' : 'mjpeg', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, no) => p.on('close', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok()))), ready = new Map(); let next = 0, write = 0;
  await Promise.all(ws.map(async (tab) => { while (next < times.length) { const i = next++; while (i - write > 24) await sleep(3); ready.set(i, await tab.shot(times[i]).catch(async (e) => { console.log('frame ' + i + ': ' + e.message + ', once more in a new tab'); tab = await openTab(); return tab.shot(times[i]); }));
    while (ready.has(write)) { const f = ready.get(write); ready.delete(write++); if (!p.stdin.write(f)) await new Promise((r) => p.stdin.once('drain', r)); if (write % 200 === 0) console.log(write + '/' + times.length, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); } } }));
  p.stdin.end(); await done;
}
const t0 = Date.now(); let code = 0;
try {
  if (opt('still')) writeFileSync(out, await (await openTab()).shot(+opt('still')));
  else if (opt('sheet')) {
    const [a, b, s] = opt('sheet').split(':').map(Number), cols = +opt('cols', 8), cell = +opt('cell', 240), times = [];
    for (let t = a; t < b - 1e-6; t += s) times.push(+t.toFixed(4));
    await film(times, ['-framerate', '1', '-i', '-', '-vf', `scale=${cell}:-2,tile=${cols}x${Math.ceil(times.length / cols)}`, '-frames:v', '1', out], 1);
  } else {
    const fps = +opt('fps', 60), from = +opt('from', 0), to = +opt('to', 30), n = Math.round((to - from) * fps);
    await film(Array.from({ length: n }, (_, i) => +(from + i / fps).toFixed(5)), ['-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', opt('preset', 'medium'), '-crf', opt('crf', '16'), '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-vf', `${opt('w') ? `scale=${opt('w')}:-2,` : ''}scale=in_range=full:out_range=tv:out_color_matrix=bt709`, '-movflags', '+faststart', out], +opt('workers', 2));
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
} catch (e) { console.error('FAILED', e.message); code = 1; }
await Promise.all(tabs.map((f) => f()));
process.exit(code);
