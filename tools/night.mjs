// night.mjs - stands in for you while you sleep. Claude Code starts it by itself (see .claude/settings.json), nobody has to call it.
//
//   Claude is about to ask "may I do this?"   The tools of this folder, FFmpeg, and writing inside videos/: yes. Anything else: in the evening you are asked, at night the answer is no.
//   Claude is about to stop working           At night only when the film and the morning report are there.
//
// It is night when videos/now.txt starts with the word "night". Claude writes that right before it says good night, and "morning" when it is done.
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VIDEOS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../videos'), NOW = path.join(VIDEOS, 'now.txt');
const e = JSON.parse(readFileSync(0, 'utf8')), input = e.tool_input || {}, answer = (o) => console.log(JSON.stringify(o));
const fresh = existsSync(NOW) && Date.now() - statSync(NOW).mtimeMs < 16 * 3600e3;                  // a forgotten "night" ends by itself after 16 hours
const [word, job = ''] = fresh ? readFileSync(NOW, 'utf8').trim().split(/\s+/) : [], night = word === 'night';
const HERE = 'If the person is here and talking to you, write "morning" into videos/now.txt first.';

if (e.hook_event_name === 'Stop') {
  const done = ['final.mp4', 'morning.md'].every((f) => existsSync(path.join(VIDEOS, job, f)));
  if (night && !done && !e.stop_hook_active) answer({ decision: 'block', reason: `The person is asleep and expects videos/${job}/final.mp4 and videos/${job}/morning.md. Read videos/${job}/log.md and go on. If you are only waiting for a render, use the time to look at the pictures you have. ${HERE}` });
} else {
  const OWN = /^\s*(node tools[\\/](check|render|sound)\.mjs|ffmpeg|ffprobe|date|Get-Date)(\s[^&|<>`$()]*)?$/, FILTER = /^\s*(tail|head|grep|Select-Object|Select-String)(\s[-\w\s]*)?$/;   // one program and its options, nothing that could start another one
  const plain = String(input.command || '').replace(/'[^']*'/g, '').replace(/"[^"$`]*"/g, '').replace(/2>&1/g, '');
  const inside = !/^(\.\.|$)/.test(path.relative(VIDEOS, path.resolve(input.file_path || '.'))) && !path.isAbsolute(path.relative(VIDEOS, path.resolve(input.file_path || '.')));
  const yes = /^(Bash|PowerShell)$/.test(e.tool_name) ? plain.split(/&&|;|\n/).every((c) => c.split('|').every((p, i) => (i ? FILTER : OWN).test(p))) : /^(Edit|Write)$/.test(e.tool_name) && inside;
  const decide = (decision) => answer({ hookSpecificOutput: { hookEventName: 'PermissionRequest', decision } });
  if (yes) decide({ behavior: 'allow' });
  else if (night) decide({ behavior: 'deny', message: `The person is asleep, nobody can answer. Decide yourself, write the decision into videos/${job}/log.md and do it another way: node tools/render.mjs, node tools/sound.mjs, ffmpeg, ffprobe and writing inside videos/ always work. ${HERE}` });
}
