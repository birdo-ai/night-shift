# Three films from one night, and a bakery

Claude Opus 5.6 made the first three on 24 December 2026, from 1:56 to 4:55, while the human slept. The fourth came afterwards, [with this folder](#the-bakery). All of it is here: the code, a picture sheet of every try, the finished film, and `log.md` with every mistake and the time it was found. The logs are as Claude wrote them, mistakes included.

| | What it is | Time | Tries | Lines of code |
|---|---|---|---|---|
| `1-copy` | A hand-drawn cartoon, rebuilt in code, shot by shot | 2 h 59 min | 5 | 932 |
| `2-beat` | The same story in 3D, Claude's own way | 2 h 58 min | 9 | 905 |
| `3-sell` | A 15-second ad for an app that doesn't exist, with sound | 2 h 22 min | 6 | 533 |
| `4-bakery` | A 15-second ad for a bakery that doesn't exist, drawn flat, with sound | 29 min | 6 | 182 |

Open `final.mp4` in each folder first, then `try-01.jpg`, then `log.md`. That is the best way to see how a night works.

**So that you know:** films 1 and 3 started a first time at 1:40 and were stopped ten minutes later, because the computer had to be restarted. At 1:56 all three began from zero. Claude ran on its highest effort setting.

## The bakery

`4-bakery` was not made on our night but in the evening after it, with exactly this folder. A fresh Claude got the two sentences from the [README](../README.md) and nothing else:

> My bakery opens at six in the morning, and nobody knows it. Make a 15-second video that gets people out of bed.

We made up the bakery. Claude asked what it is called, where people will see the film, and if it is six every day. These were the answers:

> It's called Six Bells Bakery, on Mill Street. No logo.
>
> Wide, please: it runs on YouTube and on the screen in our window.
>
> Every day.

29 minutes later it said "Good morning", after 6 tries (try 5 only as a sheet) and without another question. `morning.md` is the page it left for the morning.

## Make them again

Ask Claude: "Make films/3-sell again." It knows what to do with these lines:

    node tools/render.mjs films/1-copy/page.html videos/copy.mp4 --fps 30
    node tools/render.mjs films/2-beat/page.html videos/beat.mp4 --fps 60 --workers 1 --wait 120 --flags "--use-angle=vulkan"
    node tools/render.mjs films/3-sell/index.html videos/sell.mp4 --fps 60 --workers 1 --wait 120 --flags "--force_high_performance_gpu" --audio films/3-sell/sound.wav
    node tools/sound.mjs films/4-bakery/events.json videos/bakery.wav
    node tools/render.mjs films/4-bakery/page.html videos/bakery.mp4 --fps 60 --audio videos/bakery.wav

Films 2 and 3 work out the light for every dot of the picture. They need a computer with a fast graphics card, and also there they take their time. On a Mac leave out `--flags` and what stands behind it (we have not tried that).

`shoot.mjs`, `hp.mjs`, `check.mjs`, `jumps.mjs` and `sound.py` are helpers that Claude wrote for itself that night, for that one computer. For your own films you don't need them.

## Changed for this folder

Only this: the paths inside the code, so that everything runs from here, and the sheets and films are packed smaller, so that the download is quick. The words in the films use letters that are installed on the computer. If yours doesn't have them, the words look a little different. The small videos of the tries are not in here. The original cartoon is not in here either, and films 1 and 2 have no sound: the voice and the music of the original belong to other people.

The sound of film 4 was much too quiet. We made it as loud as other films on YouTube, and `tools/sound.mjs` now does that by itself.

## Who owns what

The code is free, also at work (see `LICENSE`). The characters Poncho and Mr. Bird, the Christmas story and the two cartoons belong to their maker. Learn from them, but make your own characters.
