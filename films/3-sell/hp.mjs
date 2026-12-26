// hp.mjs - runs the studio renderer on the fast graphics card and lets other programs go first: every frame waits until the card's memory has room.
//   node hp.mjs index.html out.mp4 [the same options as tools/render.mjs]
import cp from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
const { spawn, execFile } = cp, later = globalThis.setTimeout, tell = WebSocket.prototype.send;
cp.spawn = (cmd, args, o) => spawn(cmd, /chrome|msedge/i.test(cmd) ? ['--force_high_performance_gpu', '--disable-gpu-watchdog', ...args] : args, o);
syncBuiltinESMExports();
let used = 0;   // MB in use on the card; without nvidia-smi it never waits
const look = () => new Promise((ok) => execFile('nvidia-smi', ['--query-gpu=memory.used', '--format=csv,noheader,nounits'], (e, out) => { used = e ? 0 : +out; later(look, 2000).unref(); ok(); }));
const room = async () => { while (used > 3000) await new Promise((ok) => later(ok, 500)); };
WebSocket.prototype.send = function (m) { if (String(m).includes('window.render(')) room().then(() => tell.call(this, m)); else tell.call(this, m); };
globalThis.setTimeout = (f, ms, ...a) => later(f, ms === 30000 ? 3600000 : ms, ...a);   // the renderer gives up on a frame after 30 s; waiting is fine here
await look(); await room();
await import('../../tools/render.mjs');
