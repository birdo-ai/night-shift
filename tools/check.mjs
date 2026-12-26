// check.mjs - is everything here for tonight? Makes one test picture and one short test film with sound, and says in plain words what is missing.   node tools/check.mjs
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), PAGE = 'tools/starter/page.html', OUT = 'videos/check/', missing = [];
const run = (cmd, ...args) => { const p = spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8' }); return { ok: p.status === 0, text: `${p.stdout || ''}${p.stderr || ''}`.trim() }; };
const tool = (name, ...args) => run(process.execPath, `tools/${name}.mjs`, ...args);
const say = (ok, good, bad) => { console.log(ok ? `OK       ${good}` : `MISSING  ${bad}`); if (!ok) missing.push(bad); return ok; };

say(+process.versions.node.split('.')[0] >= 18, `Node ${process.versions.node}`, `a newer Node: this is ${process.versions.node}, it has to be 18 or newer.\n         Windows: winget install --id OpenJS.NodeJS.LTS -e     Mac: brew install node     or the installer from nodejs.org`);
const ff = run('ffmpeg', '-version'), probe = run('ffprobe', '-version');
const video = say(ff.ok && probe.ok, `FFmpeg ${ff.text.split(' ')[2]}`, 'FFmpeg. It packs the pictures into a video. It is free.\n         Windows: winget install --id Gyan.FFmpeg -e     Mac: brew install ffmpeg     Linux: sudo apt install ffmpeg');
const pic = tool('render', PAGE, OUT + 'picture.png', '--still', '2.6');
const chrome = say(pic.ok, `Chrome draws: ${OUT}picture.png (look at it: a yellow moon and "Good night." on dark blue)`, `a picture. ${pic.text.replace('render failed: ', '')}`);
if (video && chrome) {
  const steps = [['render', PAGE, OUT + 'events.json', '--events'], ['sound', OUT + 'events.json', OUT + 'sound.wav'], ['render', PAGE, OUT + 'film.mp4', '--to', '2', '--fps', '30', '--audio', OUT + 'sound.wav']];
  const failed = steps.map((s) => [s, tool(...s)]).find(([, r]) => !r.ok);
  if (say(!failed, `a film with sound: ${OUT}film.mp4`, `a film. The step "${failed?.[0].slice(0, 3).join(' ')}" said: ${failed?.[1].text}`)) {
    const t0 = Date.now(); tool('render', PAGE, OUT + 'film.mp4', '--fps', '30', '--audio', OUT + 'sound.wav');
    console.log(`\nThis computer makes about ${Math.round(180 / ((Date.now() - t0) / 1000))} pictures a second. A 30-second film with 30 pictures a second has 900 of them. Pages with a lot of 3D are much slower.`);
  }
}
console.log(missing.length ? '\nNot ready yet. After installing something: close Claude completely, open it again, open this folder and write "continue".' : '\nEverything is here.');
process.exit(missing.length ? 1 : 0);
