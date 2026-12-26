# The Night Shift

**You write two sentences. You go to bed. In the morning there is a finished video, and a list of everything Claude tried.**

![One real night: a short message in the evening, six tries in the night, a finished ad in the morning.](tools/one-night.jpg)

## Three steps

1. **Get the folder.** Click the green **Code** button on this page, then **Download ZIP**. Unzip it (Windows: right-click on it, **Extract All**).
2. **Open it in Claude.** Open the Claude app on your computer and click the **Code** tab. Under the message box choose **Local**, then **Open folder**, and pick the folder that has this README in it. If Claude asks whether you trust this folder, say yes. It asks because the folder brings its own list of what Claude may do. You can read what is on that list [further down](#what-claude-may-do-while-you-sleep).
3. **Write two sentences.** What video do you want, and what should it do? For example:

   > My bakery opens at six in the morning, and nobody knows it. Make a 15-second video that gets people out of bed.

   We made up a bakery, wrote exactly these two sentences and answered three short questions. 29 minutes later [this film](films/4-bakery/final.mp4) was there:

   ![Four pictures from the film: a man sleeps on the hand of a giant clock, the hand tips up, he falls onto the bakery, he comes out with a loaf of bread. "Open at six. Every day."](tools/bakery.jpg)

Claude checks if your computer has everything, asks three questions at most, and tells you what it will make. When it says **"Good night"**, go to bed. That's all.

In the morning, look into the folder `videos`. There is your film, `final.mp4`. Next to it is `morning.md`: what Claude made, every try and what was wrong with it, and what only you can judge. Something isn't right? Tell Claude in one sentence. It changes it while you wait.

No idea what to write? There are six messages with blanks in [`prompts/evening-messages.md`](prompts/evening-messages.md). A logo or photos? Put them into `your-files` first.

## What you need

- A Claude subscription and the Claude app for Windows or Mac. In the menu next to the message box pick the strongest model you have. We used Claude Opus 5.6.
- Three free programs: **Node**, **Google Chrome** and **FFmpeg**. Don't worry about them. Claude checks if they are there. If one is missing, it asks you and installs it. After that you close the app once, open it again and write "continue".

You don't have to write or read any code.

## What a night uses

A night uses a part of your Claude subscription. This is what our films used on Claude Max (5x), worked out from the meter in the app, good to about a tenth:

| | of one 5-hour limit | of the week |
|---|---|---|
| Copy a 30-second cartoon | 24% | 4% |
| The same story in 3D | 20% | 3% |
| A 15-second ad with sound | 15% | 3% |
| A 15-second ad, drawn flat, made with this folder (the bakery) | about 3% | under 1% |

On Claude Pro, each of our three big jobs would take 73 to 121% of one 5-hour limit, and a simple film like the bakery about 13%. So plan one video a night, and about five big ones a week. If you reach the limit, Claude stops. In the morning write "continue", and it goes on where it stopped.

There is no extra bill, with one exception. If you have switched on **usage credits** (in the Claude app: **Settings**, **Usage**), Claude goes on after your limit, and that costs extra. Switch them off for the night if you don't want that.

## Before you go to bed

- Plug the laptop in, and don't close the lid.
- Switch off sleep. In the Claude app: **Settings**, **Desktop app**, **Keep computer awake**.
- Leave the Claude app open, and wait for "Good night". If Claude asks "May I?" before that, answer it. After that, the folder answers for you.

## What Claude may do while you sleep

It may change files inside this folder, use the tools in it, and run FFmpeg, the program that makes the video. Everything else, like installing something or going on the internet, needs your yes, and at night the answer is always no.

That is written in `.claude/settings.json`. The one who says no for you is a small program, `tools/night.mjs`.

## What it can't do

- **It can't hear.** It makes sounds from numbers and checks them as a picture. Listen before you post.
- **It can't feel boredom.** It sees single pictures, not a film. You are the one who notices where it gets slow.
- **It doesn't film and it doesn't speak.** Everything is drawn by code. No real people, no voice.
- **The first morning is not always the last.** Say what is wrong, and give it another night.

## What is in here

| | |
|---|---|
| `AGENTS.md` | The Night Shift itself: what Claude does in the evening, at night and in the morning. Claude reads it by itself |
| `CHECKLIST.md` | What Claude checks in its pictures, and what you check in the morning |
| `prompts/` | Our three real prompts, word for word, and six to fill in |
| `films/` | The three films from our night and the bakery film, with all their code, every try and every mistake |
| `tools/` | Turns code into a video, makes the sounds, checks your computer, and a small film to start from |
| `your-files/` | For your logo and your photos |
| `videos/` | Here Claude puts your films |

Do you like the terminal better? Open this folder in it and type `claude`. It should also work in Codex, which reads the same `AGENTS.md`. We have not tested that.

## Free, also at work

The code belongs to everybody (MIT, see `LICENSE`). Only the characters Poncho and Mr. Bird, the Christmas story and the two cartoons in `films/` belong to their maker. They are in here as an example.

Made with Claude Opus 5.6 by BirdoAI. The video about this night: https://www.youtube.com/watch?v=j3jY8DO7XMo
