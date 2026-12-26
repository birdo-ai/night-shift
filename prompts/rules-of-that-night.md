> This is the page of rules the three agents got with their prompt, word for word. Only the names of folders on that computer are taken out. The sounds came from a small Python program then, `tools/sfx.py`. In this folder it is `tools/sound.mjs`: the same sounds, and you don't need Python. You don't have to send this page to Claude. What was good about it is in `AGENTS.md`.

# Rules of the night (the same for every round)

**The original (read only, never change or copy the file):**
(the hand-drawn film: not included)
(2160x3836, 30 frames a second, 29.8 s)

**Your folder:** `round-N/`. Write only there. Read anything in `tools/`.

**How to make a video from code:** a web page that sets `window.DUR` (seconds), `window.render(t)` (draws the moment t) and
`window.READY = true`. Then:

    node tools/render.mjs page.html out.png --sheet 0:30:1 --cols 8 --cell 240 --size 1080x1920    contact sheet
    node tools/render.mjs page.html out.png --still 4.2 --size 1080x1920                            one frame
    node tools/render.mjs page.html out.mp4 --size 1080x1920 --fps 30 --workers 2 [--audio a.wav]   the video

Easing and spring helpers: `tools/motion.js`. Sound from numbers: `tools/sfx.py` (round 3 only).
ffmpeg, Node 24 and Python 3.12 with numpy and Pillow are installed. Use absolute paths.

**What counts as fair:**
- Every pixel is drawn by your code. No frame, crop or trace image of the original inside your result, no downloaded pictures,
  fonts or libraries, no image or video generator, no internet, no installs, nothing that costs money. Installed fonts are fine.
- Rounds 1 and 2: picture only. Don't use the original's sound: the voice and music in it belong to other people.
- No real company's logo. Where the original shows one, draw a plain app icon with the same colours.
- Don't use BirdoAI's own bird (`flock.js`, `birdo.js`). It is the narrator of the video.
- Nobody will answer questions. Decide yourself.

**What to keep (it becomes footage, so this matters as much as the result):**
- Every try: `try-01.png` (contact sheet) and `try-01.mp4` (small is fine), then `try-02`, and so on. At least four tries.
- `log.md`, written while you work, one entry per try: the clock (`date +%H:%M`), what you changed, what you saw on your own
  sheet that was still wrong. True and short, plain English. Never make up a time or a problem.
- `final.mp4`, `final.png` (contact sheet) and the page itself.

**Practical:** keep each command under two minutes, run longer renders in the background, at most 2 render workers (two
other rounds render at the same time). Look at your sheets with the Read tool. Compare frame by frame, also between two frames a
tenth of a second apart, because movement is half of the look. Start your own background programs only, and stop only those.

**End with a report under 200 words:** start and end time, number of tries, lines of code, what is still worse than the
original (or, in round 3, still weak), and the one thing that surprised you.
