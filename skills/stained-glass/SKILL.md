---
name: stained-glass
description: >-
  Builds stained glass animations, videos and lettering in code: pieces of coloured glass with veins and bubbles, lead
  lines that appear between them, arched windows in a stone wall, and a sun that moves behind, exported as MP4
  (vertical 9:16 or any size). Use when something should look like stained glass, a church or art deco window, or a
  Tiffany-style lamp, or when the user asks for vidriera, vitral or vidrieras animadas. Not for mosaics of stone,
  kaleidoscope filters on photos, or copies of real windows.
license: MIT
metadata:
  author: Ricardo Xalma (CostaCX)
  version: "1.0.0"
---

# Stained Glass

A window is not painted, it is **lit**. What you design is not lines: it is pieces of glass that somebody could cut. `assets/glass.js` has the glass, the lead and the sun, `assets/stage.js` the clock, and `assets/scene.js` a finished example.

Answer, and write the lettering, in the user's language.

## The seven rules

1. **Everything is a piece.** There is no loose line, no gradient and no empty place. If two colours touch, there is lead.
2. **Pieces that can be cut.** No long needles, no thin necks, no letters inside letters. Small pieces only where we look.
3. **Lead helps the drawing.** Thick round the figures (10 to 14), thin inside. The lines of the background point at the hero.
4. **Deep colours for the ground,** blue, violet and green. Warm and white glass only for what matters.
5. **Two tones for each glass,** a dark one and a light one of the same family.
6. **The brightest glass is the smallest:** eyes, hearts, stars and letters, with `k` from 1.4 to 2.
7. **The light is the actor.** Something must change when the sun moves.

## Steps

1. **Choose one symbol and one light:** what is in the window, and when the sun arrives.
2. **Copy** `assets/` to a working folder. Rewrite `scene.js` for the user's subject: it is a CostaCX example, so change the figures, the words and the signature.
3. **Lay from back to front:** rays, large shapes, figures, flowers, sign, frame, and `stone` at the end. What you lay covers what is below.
4. **For each figure:** first `lead` round the whole shape, then its glass inside.
5. **Put each thing in a `part` with a name.** If not, the veins jump from one picture to the next.
6. **Contact sheet:** `python3 scripts/capture.py FOLDER sheet 1 3 5`. Look at one frame at full size too: `sheet 3 --size 1080x1920 --stills`.
7. **Video:** `python3 scripts/capture.py FOLDER video` writes `video.mp4` with sound. Watch it before delivering it.

`MANUAL.md` has every tool, a worked example and ready-made prompts. `examples/coffee-window.js` is that example, ready to copy over `assets/scene.js`.

## How it moves

- **Whole pieces turn and slide.** Glass does not bend: use joints.
- **Rings turn very slowly,** each one to its side.
- **Things arrive by growing** from their centre, or by lighting up.
- **Dawn is the best beginning:** power from 0.03 to 1, from below, and orange to white.
- **Letters light up one by one,** 0.09 seconds apart.
- **To change the window,** turn the rays fast and put the new one in that moment.

## Before rendering

- [ ] Far away, the figure is clear only by its colours.
- [ ] There are no black areas where many lines of lead meet.
- [ ] Letters are taller than 60 units, on dark glass.
- [ ] The veins of each piece stay still when the piece is still.
- [ ] For vertical social video: nothing important against the right edge or in the bottom fifth, except the signature.

## Do not

- Copy real windows, or the work of known glass artists.
- Use figures of saints or sacred symbols as decoration. If the user asks for them, ask which ones and for which place.
- Put a photo behind the lead and call it glass.
- Leave "COSTACX", its robot or its website in someone else's video.

## Requirements

`pip install -r scripts/requirements.txt`, Chrome or Chromium, and ffmpeg. The font is included, so it works offline. It has the letters of the western European languages.
