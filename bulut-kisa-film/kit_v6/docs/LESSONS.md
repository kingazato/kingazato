# Lessons from 8 versions (what the director rejected and how it was fixed)

## Picture / logic
1. **Same corner, same angle in every shot = static and boring.** Give every shot its own place, height and direction (high/low, other side of the street, close-up, crane). Change the city direction too (B0), not only the distance.
2. **Show the story, don't just say it.** "Almost crash" needs a visible near miss; "built a pole" needs the new signal and its third position; "trapped in the middle" needs a wagon stuck in the middle.
3. **Nothing may drive into anything.** Check every vehicle from the CAMERA's view: flat 2D cards that are 3 m apart in depth can still overlap on screen. Give lanes, stop 0.5–1 m short, and look at the frames.
4. **The horse (and any flat 2D character) only works in PROFILE at a low camera.** From above or head-on it becomes cardboard. Rearing distorts it — don't use it. Waiting carriages that would face the camera → replace them with cars.
5. **People in front of objects, not inside them.** Billboarded 2D people can intersect cars; put them clearly in front (toward the camera).
6. **The camera must keep moving and something must keep happening.** After the action stops (brake) push in/whip/cut — never freeze for 1+ s. Long talky stretches (cop, "first Black man…") need slides, punch-ins, swings.
7. **Don't start a cut in someone's face.** Start medium, then move in.
8. **Nothing important leaves the frame:** faces, heads, hats, signs, the paddle, captions. Run a full check every 0.5 s before handing over (contact sheet).
9. **Props must look as good as the characters:** the signal pole and the modern traffic light were rebuilt with real detail (bands, bolts, bevels, visors, lenses, outlines).
10. **Modern cars as boxes look cheap:** extrude a side silhouette, add windows, lights, rims, outline.
11. **Match the picture to the words:** the last word is "yellow light" → end on yellow, not red; the white car waits at the line, not in the middle.
12. **Captions:** 1–3 words, under faces; move them up during close-ups/props; shrink any line wider than 960 px.
13. **Quality:** render at 2× pixel ratio (native 1080×1920), lanczos, crf 15–16.

## Working with free Gemini (AI Studio, Gemini 4 Hydrogen)
- Very long chats → answers get cut mid-code. One shot per chat, keep the SHOT section < 12 KB, ask to "continue exactly from <line>" when cut.
- Thinking level High sometimes returns an EMPTY answer (only thoughts). Set Thinking to Low.
- Gemini can't see its result: someone must render, look, and give exact numbers (positions, % of frame, times).
- Gemini places things without checking overlaps or framing; small camera/position fixes are faster done by hand.
- It sometimes silently breaks working helper code (armPose bug) — keep the kit's helpers and only take its cast/camera/shotAt part.
