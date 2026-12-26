# Round 1 log

- **Start:** 2026-12-24 01:56:16 (local time)

- 01:56 to 02:05: studied the original before drawing anything. 895 frames, six shots, cuts at frames 83, 190, 289, 444, 601, then
  black from 867. Every fifth frame is a repeat (24 pictures a second inside a 30 fps file), and the phone shot is slowed down to
  about 19 pictures a second. The bird's beak has about seven drawn mouths that follow the voice. Static drawings, moving parts,
  no line boil.
- How I copy it: I zoom into a frame with a ruler grid on it, read the points off with my eyes and type them as curves. No
  automatic tracing. Colours are measured. Movement is measured frame by frame and typed as keys.

**Try 1, 02:48** (`try-01.png`, `try-01.mp4`). 02:05 to 02:48 went into drawing the six shots one by one, each checked against the
original on one or two frames only. This is the first time the whole cartoon runs. Wrong on my own sheet and in the close-ups:
- Captions look bolder than the original's.
- Shot 2: the second arrow sits about 12 px too high, the hills are a little too bright on the right.
- Phone shot: the sweater covers the edge of the face at the neck, a piece of grey under the head is missing, the mint rim of
  the thought bubble is too weak.
- Rope shot: a second cloud should come in from the right and doesn't. The two small pines next to the lake are blobs, the
  original has thin separate branches.
- Christmas room: the outlines of star, tree and candy canes are too clean, the original's brush is much rougher. The bird's hat
  sits about 3 px too far left. Snowy hills about 2 px too low.
- I have not looked at the movement yet, only at still frames.


**Try 2, 03:37** (`try-02.png`, `try-02.mp4`, half size). 02:48 to 03:29: hills now have the bending colour washes measured in
the original, the rope shot got its second cloud, real pines, a girl who walks in nine measured pictures and a Poncho whose body leans
with the pull, the balloon shot got the turned head that keeps rising, the phone shot its grey piece, neck and mint rim, captions are thinner.
On the small contact sheet I can hardly tell the two apart. So I now compare every frame of the whole video with numbers. Still wrong:
- One dumb mistake on the way: I gave the balloon face a number where a movement curve belongs, and seven test frames crashed.
- My test script opened three browsers at once until 03:28. The rule says two. It uses one now.
- Phone shot: the repeated frames follow a slightly different rhythm (252, 258, 274 and 277 move in the original, not in mine).
- Meditation: the last breath, from frame 183 on, was missing. The second arrow sits 4 px too high at the feathers.
- Christmas room: star, garlands and canes 3 to 5 px off, table leg too short, bird's hat still 3 px left, snowflakes that enter
  later are in the wrong places, brush still too clean.

**Try 3, 03:56** (`try-03.png`, `try-03.mp4`, half size). Since try 2:
- Christmas room: star, tree outline, garlands, canes, small pines, table leg, trunk, Poncho's head and sweater typed again from
  five times bigger zooms. Bird's hat is in place. The brush on star, tree and balls has small teeth now.
- Snow: a small script of mine found the 142 flakes (place and size). That is the one thing I did not read off by eye.
  They fall 4.3 px per picture and hardly drift.
- The bird: I compared its movement frame by frame and saw that the original holds every wing and tail drawing for two pictures.
  Mine slid along on every picture, which looked like computer animation. Now it holds them too.
- Phone shot: the repeated frames are a typed list now. Meditation: third breath added, the wobble of the three arrows measured again.

Still wrong:
- Christmas room is still the shot furthest from the original (average difference 5.5 of 255, the others 3.6 to 4.5): the
  third candy cane is off, the green sticks out past the tree's outline in two places.
- Meditation: at the top of a breath my sweater hem is 2 px too low and the legs stand still. In the original they stretch along.
- Phone shot: frames 217 and 258 stand still, the original moves a little there.


**Try 4, 04:24** (`try-04.png`, `try-04.mp4`, half size). Since try 3 I made a map of where I differ most, and worked down that list:
- Captions: the biggest error left, up to 6 px off, and I had not seen it in three tries. The original doesn't centre them. Every word now
  sits where a small script of mine measured it. The original's font isn't on this computer: I use TikTok Sans and drew the y myself.
- Rope shot: my bug, Poncho's front hand did not lean along with the body. The pulling rope is read off again in nine pictures, its
  height at the girl's waist and the place of its dark bands are measured by script. The far leg has a second drawing.
- Balloon: the girl on it wiggles her hands between two drawings. I missed that until 04:18. Balloon outline, heart and ground colours redone.
- Christmas room: canes drawn piece by piece, the green follows the outline, notches in the tree end in points.
- Meditation: hem and legs stretch along with the breath.

Average difference per shot, try 3 to try 4 (of 255): room 5.5 to 5.3, hills 3.6 to 3.4, phone 3.9 to 3.8, rope 3.7 to 3.3, balloon 4.5 to 3.8.

Still wrong on my own sheet and in the frame by frame numbers:
- The white fur on both Christmas hats has round tufts, the original's end in points (fixed after this try, at 04:23).
- Phone shot: the thought cloud changes its edge at frame 258 and the app icon hops at 217. Mine does not, or too little.
- Rope shot: the girl's arms are 2 to 3 px off, the dark pine at the left edge a few px.


**Final, 04:55** (`final.mp4`, `final.png`, `page.html` with its eight scripts, 932 lines in total).
- 04:29: started the final render, and while it ran I saw that every colour in my videos was 3 to 4 of 255 too dark. The
  quick colour conversion on the way into the MP4 takes a little off, and my colour samples were a bit dark too. All four tries have
  this. Stopped the render. The page now adds that bit back at the end of every frame.
- 04:32: started again, stopped again after a minute: there was a gap in the snow line next to the bird's hat, and thin slivers
  of skin and sweater outside their lines. Went over all shots for those.
- Phone shot: cloud edge at frame 258 fixed, the pressing thumb read off again, the bin's lid was too short. The app icon at 217 was a
  false alarm: that number comes from the logo, which I leave out on purpose.
- Meditation: the breath is typed picture by picture now, the second breath out came one picture early.
- Rope shot: the girl's walk was wrong and I only saw it at 04:41, while a final was rendering. Both legs hung from two fixed points, so her steps were too narrow. Now each
  of the nine pictures has its own hips and feet. Her hem had a dent and her far sleeve was tilted 7 degrees too much.
- Rougher brush on the characters' outlines, not on the hills (I tried that, they went bumpy).
- Four complete finals: 04:41, 04:48, 04:50 and 04:54. I kept finding things while they rendered. The last one is `final.mp4`.
- I wrote it with my own capture script: same page, same video settings as the shared renderer, 84 seconds. By my estimate the shared one
  needs about 13 minutes. Checked: 895 frames, 1080x1920, 30 fps, no sound.

Average difference per shot, try 4 to final (of 255): room 5.3 to 2.3, hills 3.4 to 1.7, phone 3.8 to 1.0, rope 3.3 to 2.7,
balloon 3.8 to 1.6, last room 5.3 to 2.3. Most of that is the colour fix, not better drawing.

Still worse than the original:
- The phone shows a plain app icon instead of the logo. That is on purpose, and it is the one thing that gives it away at phone size.
- Zoomed in, my lines are cleaner. The original's brush has more teeth, most of all on faces and sweaters.
- Captions: right place, but another font.
- Star outline a little too thin. At frame 312 the girl gets a jerk from the rope, mine moves less.
- I only ever looked at single frames, side by side and one after the other. I can't watch it play.

- **End:** 2026-12-24 04:55:44 (local time)
