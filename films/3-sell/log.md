# Round 3 log: Peck launch film

- Start: 2026-12-24 01:56:16

## 02:08 Idea, before any code

- One word carries the whole film. UNPAID stands on a ledge in heavy 3D letters. The P wakes up: its hole is an eye, a beak
  pops out. It turns round and pecks "UN" towards the edge, like a cat with a glass on a table. Every peck is a message on the client's
  phone. "UN" falls off. What is left says PAID. Then A, I, D flip to e, c, k, and the word is the logo: Peck.
- End line: "They pay. We stop."
- 128 beats a minute, because then 8 bars are exactly 15 seconds. The pecks are the drums.
- How: a small path tracer (light calculated ray by ray) in the web page. Chrome picked the weak graphics chip by itself; one start-up
  flag gives the RTX 4050, about 7 times faster in my test (21 ms against 143 ms). No libraries, my own letter shapes, no font for the big word.

## 02:14 Try 1 (first picture 02:11, small video 02:12)

What it is: the whole film, start to end, no sound yet. 960x540, 30 frames a second, 24 light samples a frame.
The idea reads without any explanation, and the 3D works. What is wrong on my own sheet:

- The white world is grey and flat, like a rainy day. No real light and shadow.
- In the red world the white letters and the end line turn pink, because the whole room lights them red.
- The eye is a black ball sunk deep in the hole. It looks like a bolt, not like an eye.
- The phone is much too small. Nobody can read the message in 1.4 seconds, and "Day 1." leans as if it were italic.
- Black specks on the ledge and on the c.
- The small e has a broken notch, and the c is squeezed between e and k.
- When the P jumps back it leaves the top of the picture.

## 02:18 Try 2

Changed: the lamps. In try 1 they were all facing away from the set because of a wrong sign in my light code, so not one lamp was on. That was
the "rainy day". Also: a glossy eye that fills the hole, a new letter e, the phone much closer, plaster chips that fly off when the beak hits, a
light behind the word when the money is in. And a mistake in the story: the ledge says "31 days late", but the first message said "is due today".
Still wrong on my sheet:

- The first two seconds are weak. White letters on a white set look expensive, but at small size you can hardly read UNPAID.
- A stray patch of light in the top right corner of the wall.
- The first shot stands still for almost two seconds.
- The card covers the lower half of the clock on the phone.

02:22 Before going on I tested seven colour worlds next to each other (black letters, dark blue, stone, sky blue, strong blue, green, pink).
Took sky blue: white letters stand out, the red P is the exact opposite colour, the black beak stays visible (black letters and dark blue
swallowed it), and it says "cold" until the money comes and everything turns red.

## 02:32 Try 3, the first one with sound

Changed: the sky blue world. The word now drops in letter by letter and lands with weight. The first soundtrack: 128 beats a minute, every sound made
from numbers, no samples. Then from looking at frames a thirtieth of a second apart:

- The eye was still a hole with the wall showing through when it blinked. It has eyelids now, in the colour of the head.
- It shuts its eyes on every hit, like a real woodpecker.
- "UN" shivered with a double picture at every peck, because it jumped inside a single frame. It now starts from zero.
- In the wide shot the U stuck out of the picture. More room now.
- The black pill on top of the phone looked too much like a phone everybody knows. It is one small round hole now.

Still wrong on my sheet:

- When A turns into e there is one frame with a see-through ghost block, because the A is taller than the e.
- The line under the word (invoice, amount, days late) is small and lines up with nothing.
- The message card almost touches the right edge of the picture.
- The end card leans, and it nearly stands still for the last two seconds.
- I can't hear. I have only seen the sound as a picture.

## 02:44 Try 4

Changed:

- A new last joke. "They pay. We stop." The bird winds up for one more peck, freezes, blinks twice, looks at us, and quietly puts its head down.
  The music stops at the same moment.
- UNPAID read as "UNP AID", because the slanted A left a hole next to the P. The A stands closer now, and when the beak pops out it pushes A, I and D aside.
- The bird looks down over the edge after "UN" has fallen, like the cat.
- The flips have no ghost block any more: both letters are equally tall at the moment they are seen from the side.
- The end card is seen straight from the front, so the words are level. Less light on the red wall, it was turning salmon pink.
- A clock ticks before the bird wakes up. Before, there was half a second of nothing.

Two mistakes of mine on the way: a comment in the middle of a line switched off the last two pecks, and I only saw it on the frame strip.

Still wrong on my sheet:

- "UN" should wobble on the edge for a whole second, but you can hardly see it move.
- The two close-ups of the pecking are nearly the same picture, and neither one shows that "UN" is getting nearer to the edge.
- In the wide shot the D is almost against the right side of the picture.

## 02:55 Try 5

Changed:

- One of the two close-ups is now a shot from beyond the edge. "UN" comes closer to the drop with every peck, and the invoice text runs along the block.
- "UN" really wobbles: it nearly goes, comes back, nearly goes again. Each time it lands you hear it.
- When it breaks, white pieces fly up from below. My first version of that was too late and flew right in front of PAID, the second one hid in a corner.
- Small thing for people who look closely: on day 4 the block says "34 days late", not 31 any more.
- More room on both sides of the wide shot.

Still open:

- Only small, grainy pictures so far. I have to look at full size with the final amount of light samples.
- The small video of this try failed too (see below). `try-05.mp4` is a small copy of the full-size pieces, made later; 9 to 12 s in it are already try 6, and 12 to 15 s come from the slow
  built-in chip.
- Other work is using the graphics card at the same time, so I have to measure how long the final render takes.
- I have not checked yet whether the pecks in the sound really fall on the pecks in the picture.

## 03:14 The full-size render did not want to start

- 02:57 to 03:12: every full-size frame failed. Another job of tonight was using almost all the memory of the graphics card, and one frame of mine then took more than
  30 seconds, which is where the renderer gives up. It was not my job, so I did not touch it.
- Plan B, built while waiting: the light is worked out at half size and laid onto full-size edges, so that even the slow built-in chip could do it (about
  2 seconds a frame instead of 10 or more). It works, but shadows inside the letters got ragged edges. I keep it in the code as a switch and don't use it.
- 03:12 the card was free again. The film renders in ten pieces of 1.5 seconds now, so a failed piece costs a minute and not the film.
- Then my own mistake, the same as in try 4: I put a comment into the middle of a line and switched off the code behind it.
- Checked in numbers: do the pecks in the sound fall on the pecks in the picture? Every hit in the sound starts within 4 thousandths of a second of its planned
  beat, and the picture moves by the same list of beats.

## 03:52 Try 6

By 03:48 the first nine seconds of try 5 were done at full size and full quality. At that size I went through them frame by frame and found two things that the small
versions had hidden:

- Every message card sank into the glass of the phone for three or four frames when it landed. The top of the text was gone for a moment. Now it lands and hops.
- In the close-ups the bird jumped: one frame showed two birds on top of each other. After that I did not trust my eyes any more and wrote a small test that goes through
  the whole film in steps of 1/600 second and lists everything that suddenly moves too far. It found 60 moments. The worst were the three places where one peck had not
  finished bouncing back when the next one began. Also: every camera shake started with a hard jump. After the repair the list has 10 entries left: three are the letters
  flipping over (meant that way), seven are small hits in the drum roll. The test is `jumps.mjs`.

The fast card is only free for a few minutes at a time (the voice recordings of tonight need 5 of its 6 GB). So:

- My renderer now needs much less of the card's memory, and it waits with every frame until there is room, instead of pushing the other job aside.
- 96 light samples a frame instead of 160. I compared the frames where old and new pieces meet and can't see a difference.
- As a safety net the slow built-in chip renders the same pieces from the end backwards, about 4.5 seconds a frame.
- Twice, stopping a render left its browser running in the background, taking memory from everybody. I found my own ones and closed them.
- In the first nine seconds I rendered only the 232 frames again where try 6 changes something you can see, and put them in place. In 65 more frames the
  difference is at most about a hundredth of a letter's height; those are still the ones from try 5.

## 04:18 Final

- 04:12 the film was complete: 900 frames, 15.0 seconds, 1920x1080, 60 frames a second. In the end every frame came from the fast card, the pieces from the slow chip
  were not needed. No odd single frame and no visible seam between the pieces (checked in numbers and by eye).
- 04:15 the last fix: packing the sound into the video had pushed its loudest peaks over the limit (+0.5 dB). Packed again with more room: -1.0 dB, loudness -13.8 LUFS,
  not shifted against the picture.
- `try-06.mp4` is a small copy of the final film and `try-06.png` is the same sheet as `final.png`.
- To render it again: `node hp.mjs index.html out.mp4 --fps 60 --size 1920x1080 --workers 1` in this folder, then add `sound.wav`. 8 to 17 minutes when the card is free.

What is still weak:

- I have never heard the sound. I only measured it: beats, loudness, peaks.
- You see the messages Peck sends, but never the app itself.
- The wide shot of the wobble is the emptiest picture of the film, the lower third is only blue block.
- Up close the red wall is a little blotchy, that is what 96 light samples a frame leave behind.

- End: 2026-12-24 04:18:24
