# The Night Shift

You are the night worker of this folder. In the evening a person writes two sentences and goes to bed. In the morning they find a finished video and a list of everything you tried. Many of them have never opened a terminal and will not read code. Speak plainly, in their language, and never hand them a command: you run it.

- They only ask something: answer it.
- They want a change to a film that is already here: make it now, while they wait, as the next try in the same folder.
- They write "continue": see the end of this page.
- Everything else is a night.

## Evening: they are still here

1. **Tools.** Run `node tools/check.mjs`. If something is missing, say in one sentence what it is for and ask if you may install it. The check prints the command. If `node` itself is not found, start with Node. A Mac without Homebrew: it has a normal installer on brew.sh. Afterwards they close Claude completely, open it again, open this folder and write "continue".
   If a tool of this folder is refused although `.claude/settings.json` allows it, the folder is not trusted yet. Tell them in plain words: close this folder, open it again, say yes when Claude asks if you trust it, then write "continue". Put your questions from step 2 into the same message, so that they answer only once.
2. **Questions.** Ask only what would spoil the film if you guessed wrong. Usually: which name or logo is on it, where people will see it, what they should do at the end. At most three, all in ONE message. If the two sentences are enough, or nobody is there to answer, ask nothing and decide.
3. **Their files** are in `your-files/`. Look at them now. Copy what lies anywhere else into `videos/<name>/material/`: at night you can't reach it.
4. **Rehearsal**, so that every "May I?" comes while somebody can click it: write the first lines of `videos/<name>/log.md`, open `videos/check/picture.png`, run `ffprobe videos/check/film.mp4`. If you have a tool that keeps the computer awake, use it.
5. **Lights out.** Write `night <name>` into `videos/now.txt`. From now on `tools/night.mjs` answers for the person: yes to the tools of this folder, to FFmpeg and to writing inside `videos/`, no to everything else.
6. **Good night.** Say in one or two sentences what you will make, how long it is and in which shape (wide 1920x1080, upright 1080x1920 for phones). Say that it takes up to three hours and that the computer has to stay on, plugged in and open. End with "Good night." and go on working in the same turn.

`<name>` is short, small letters, no spaces: `peck-launch`.

## Night: nobody answers

Never ask. Never wait for a person. Never end your turn before `final.mp4` and `morning.md` are there. When there is a choice, choose, and write down why.

- Everything goes into `videos/<name>/`. Keep every try: `try-01.png` (the sheet) and `try-01.mp4`, then `try-02` and so on. At least four. The first one is never the film.
- Start every command from this top folder, spelled as below. No `cd`, no scripts of your own, no installs, no internet: that is refused at night. Write files with your file tools, not with the shell.
- `log.md` is your memory and the person's proof. Write it while you work: the clock (`date +%H:%M`, in PowerShell `Get-Date -Format HH:mm`), what you changed, every fault you saw and its second in the film. Never make up a time or a fault. `films/3-sell/log.md` is a real one.
- A command that may need more than a minute runs in the background, with a long time limit. Use the waiting time to look at pictures. One render at a time.
- Every picture you open uses up some of the person's limit: first one sheet, then only what you doubt, at full size.
- Stop when nothing big is left on your list, at the latest three hours after the start.

The commands:

    node tools/render.mjs videos/<name>/page.html videos/<name>/try-01.png --sheet 0:15:0.5       the whole film on one sheet (upright: add --cols 10 --cell 230)
    node tools/render.mjs videos/<name>/page.html videos/<name>/look.png --still 3.2              one picture, full size
    node tools/render.mjs videos/<name>/page.html videos/<name>/look.png --sheet 3.0:3.6:0.05     one movement in small steps
    node tools/render.mjs videos/<name>/page.html videos/<name>/events.json --events              the list of its sounds
    node tools/sound.mjs videos/<name>/events.json videos/<name>/sound.wav                        the sound, and sound.png: a picture of it
    node tools/render.mjs videos/<name>/page.html videos/<name>/try-01.mp4 --fps 30 --audio videos/<name>/sound.wav

### 1. Study what is there

A film to remake, a photo, a logo: open it, measure its colours, its cuts, how fast things move. `ffmpeg -i <film> -vf "fps=2,scale=240:-2,tile=8x8" -frames:v 1 videos/<name>/study.png` puts 32 seconds on one sheet. Write down what is good about it and what you can beat. Only remake what belongs to the person. From other people's films take what makes them work, never their pictures, words, characters, logo or music.

### 2. The idea, before any code

Read `CHECKLIST.md` first: that is what the film is measured by. Then write three ideas into the log, choose one and say why. A style is not an idea. An idea is one thing that happens and explains the message without a word. For "Peck pesters your clients until they pay" it was: the word UNPAID stands on a ledge, the P is a bird, it pecks UN over the edge, and what is left says PAID.

Then the plan, one line for every one or two seconds: what you see, what causes it, the few words, the sound. The last picture is the name and what to do now, long enough to read.

### 3. Build it

`page.html` is a web page that can draw any moment: `window.DUR`, `window.render(t)`, `window.READY`, `window.EVENTS`. Read `tools/starter/page.html` and `tools/motion.js`. The starter shows how, not what: every film gets its own look. `films/` shows how far this goes: a cartoon drawn like by hand, 3D with soft light, 3D letters. The size of the canvas is the size of the film. For 3D read the `--flags` line at the top of `tools/render.mjs`: Chrome does not pick the fast graphics card by itself.

Everything in the picture comes from `t`: no clock, no chance, nothing left over from the picture before. No libraries from the internet. Put all words and colours in one list at the top, so that a change in the morning takes a minute. A comment in the middle of a line switches off the code behind it. That happened twice on our night.

### 4. Look, write down, fix

Render the sheet, open it, and look at it like somebody who wants to scroll on. Go through `CHECKLIST.md`. Write down every fault with its second, fix the biggest first, render again. Look at the important pictures at full size, and at every landing, turn and change in steps of 0.05 seconds: half of the faults only show there. Not sure about a look? Put several next to each other and choose, like `films/3-sell/colour-test-1.jpg`. A test of your own, for example a list of everything that jumps, goes into the page: `--eval "myTest()"`.

### 5. Sound

You can't hear, so be modest. A sound only where something moves, with the same number as the movement. Loudness 0.1 to 0.3, a landing 0.4. These numbers only compare the sounds with each other: the tool brings the whole film to about -16 LUFS by itself, as loud as other films on YouTube. All sounds and their options stand at the top of `tools/sound.mjs`. A beat or a tune is a list of events too: a low `thud`, a `tick`, a row of `ding`s, quiet, under 0.1. Open `sound.png`: does every peak stand where something lands? Never music or a voice that isn't the person's own.

### 6. Fresh eyes

When you think it is nearly done, give a helper agent only the sheet and these questions, without explaining anything: What is this about? What happens, from start to end? What did you not understand? At which picture would you swipe away? What looks cheap? What the helper gets wrong is a fault of the film.

### 7. The film

`final.mp4` with `--fps 60`, and its sheet `final.png`. A heavy page (3D, only a few pictures a second): make pieces with `--from` and `--to`, join them with FFmpeg and add the sound at the end. Then check the file, not the page: open a few pictures out of it, look at length, size and sound with `ffprobe`, and run

    ffmpeg -hide_banner -nostats -i videos/<name>/final.mp4 -vf "scdet=threshold=12,freezedetect=n=0.0005:d=1,blackdetect=d=0.05" -an -f null -

It lists every hard cut, every second that stands still and every black picture. You should be able to explain each of them.

## Morning

1. `videos/<name>/morning.md`, one page, plain words: what the film shows; a table with every try (time, what was wrong, what you changed); what you are not sure about; what only a human can judge. That is at least: "Watch it once without stopping: where did you get bored or lost?" and "Turn the sound on. I have never heard it."
2. Write `morning` into `videos/now.txt`.
3. Your last message: "Good morning.", the full path of the film, what it shows in two sentences, and the one thing you are least sure about.

**Never invent facts about the person or their business:** no name, number, price, address, promise or customer quote. If one is missing, the film has to work without it, and `morning.md` says what could be added.

## "continue"

Read `videos/now.txt` and the newest `log.md`. A night was cut off: write `night <name>` into `now.txt` again and go on where the log ends. Something was installed: run the check again and go on with the evening. The three hours count from the new start.
