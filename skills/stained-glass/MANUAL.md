# Mini manual

## 1. Make your first window

Copy the `assets` folder, and replace `scene.js` with this. It is also in `examples/coffee-window.js`:

```js
import { run, ease, ramp, pop, sway, mix } from './stage.js';
import { part, glass, lead, inside, at, stone, disc, rect, arch, rays, border, limb, rose, leaf, word } from './glass.js';

// 1. colours always go in pairs: the two tones of the veins of each glass
const NIGHT = [['#123a8a', '#2f8fd0'], ['#0f5a7a', '#58c8d0'], ['#2a2a90', '#6a7af0']], CREAM = ['#e8c890', '#fff6e0'], BROWN = [['#7a3410', '#d08040'], ['#5a2008', '#b06030']];
const FRAME = [['#c81830', '#ff7a70'], ['#e08a10', '#ffd870']], ROSES = [['#c00838', '#ff6a80'], ['#e02050', '#ff9ab0'], ['#ff5a70', '#ffd8d0']];

// 2. a cup, cut in few pieces. First the lead round it, and then its glass
const cup = (full) => part('cup', () => {
  const body = 'M-130 -90H130Q126 60 50 96H-50Q-126 60 -130 -90Z';
  lead('M124 -58Q206 -70 196 -6Q184 48 104 46', 44); limb([[128, -58], [176, -56], [192, -10], [168, 34], [106, 46]], 24, [CREAM]);
  lead(body, 14); inside(body, () => { glass('M-140 -90H-20L-46 100H-140Z', ...CREAM); glass('M-20 -90H64L40 100H-46Z', '#f0d8a8', '#ffffff'); glass('M64 -90H140V100H40Z', ...CREAM); });
  lead('M-130 -92A130 26 0 1 1 130 -92A130 26 0 1 1 -130 -92Z', 10); glass('M-124 -92A124 21 0 1 1 124 -92A124 21 0 1 1 -124 -92Z', ...BROWN[0], 0.4 + full);
  lead(rect(-170, 104, 340, 26, 13), 10); glass(rect(-170, 104, 170, 26, 12), ...CREAM); glass(rect(0, 104, 170, 26, 12), '#d8b070', '#fff0d0');
});
// 3. steam is a limb that grows, with a rose at its end
const steam = (x, k, t, late) => { const n = 7, p = Array.from({ length: n + 1 }, (_, i) => [x * (1 + 0.7 * i / n) + 18 * Math.sin(i * 0.9 + t * 1.6 + late) * (i / n + 0.3), -110 - i * 40 * k]); if (k > 0.05) part('steam' + x, () => limb(p, 18, [['#7ad8e8', '#f0ffff'], ['#a0b8f0', '#ffffff']], 1.2)); return p[n]; };

// 4. the story: the sun comes up, steam rises, roses open, and the sign lights up letter by letter
function draw(t) {
  part('sky', () => rays(360, 560, 150, NIGHT, t * 0.06)); part('disc', () => glass(disc(360, 560, 152), '#f0a010', '#ffe890', 1.2));
  at(345, 800, () => { [[-70, 0], [0, 0.4], [70, 0.8]].forEach(([x, late], i) => { const [X, Y] = steam(x, ease(ramp(t, 1.1 + late * 0.5, 1.1)), t, i * 2), k = pop(t, 2.3 + late * 0.5, 0.4); if (k > 0) { part('leaf' + i, () => { leaf(X, Y + 10, 0.4, 60 * k); leaf(X, Y + 10, Math.PI - 0.4, 60 * k); }); part('rose' + i, () => rose(X, Y, 46 * k, ROSES)); } }); cup(ramp(t, 0.8, 0.8)); });
  const sign = rect(100, 990, 520, 170, 30); part('sign', () => { lead(sign, 10); inside(sign, () => { for (let i = 0; i < 5; i++) glass(rect(100 + i * 104, 990, 104, 170), '#3a1408', '#6a2a10', 0.6); }); });
  part('words', () => word('OPEN DAILY', 360, 1106, 92, [['#f0a010', '#fff0a0']], { width: 460, lit: (i) => 0.25 + 1.4 * ramp(t, 3.4 + i * 0.08, 0.15) }));
  part('frame', () => { inside('M-10 -10H730V1290H-10Z' + arch(80, 78, 560, 1140), () => border(arch(60, 54, 600, 1240), 46, 66, FRAME)); lead(arch(80, 78, 560, 1140), 9); }); stone(arch(40, 30, 640, 1180));
}
const sun = (t) => { const k = ease(ramp(t, 0.1, 1.4)); return { x: 360, y: mix(900, 560, k), power: 0.04 + 0.96 * k, size: mix(0.5, 1, k) }; };
run({ draw, dur: 5, sun, sounds: [[0.1, 'pad', 0.6, 53], [0.1, 'pad', 0.5, 60], ...[65, 69, 72, 77, 72, 69, 74, 77, 81, 77].map((n, i) => [0.9 + i * 0.25, 'glass', 0.6, n]), ...Array.from({ length: 9 }, (_, i) => [3.4 + i * 0.08, 'tick', 0.4]), ...[53, 65, 69, 72, 77].map((n) => [4.2, 'glass', 0.5, n])] });
```

Look at it: `python3 scripts/capture.py FOLDER sheet 0.3 1.2 2.4 3.2 4.6`. Render it: `python3 scripts/capture.py FOLDER video`.

The picture is always 720 wide and 1280 tall, with (0, 0) at the top left. Shapes are SVG paths, such as `'M10 10H200V90Z'`. Angles are in radians.

## 2. The tools

**Glass and lead**

| Tool | What it does |
|---|---|
| `glass(d, a, b, k)` | one piece, with its two colours. `k`: how much light, 1 normal, 2 a lamp |
| `lead(d, width)` | a line of lead. Before the glass, it makes a contour |
| `part(name, () => { … })` | a thing with a name. Its glass keeps the same veins |
| `inside(d, () => { … })` | cuts everything to a shape: big pieces outside, clean edge |
| `at(x, y, () => { … }, {r, s, sx})` | everything inside goes around (x, y), turned and sized |
| `stone(d)` | a wall, with a hole of that shape |

**Made of many pieces.** `colors` is a list of pairs: `[['#0a3fd0', '#2fb4f0'], …]`

| Tool | What it does |
|---|---|
| `rays(x, y, r0, colors, turned)` | broken rays, for skies |
| `ring(x, y, r0, r1, n, colors, turned, k)` | a ring of `n` pieces |
| `border(d, width, n, colors)` | pieces that follow a path |
| `limb(points, width, colors)` | arms, stems, steam: one piece for each stretch |
| `rose(x, y, r, colors)` · `leaf(x, y, angle, long)` | flowers |
| `word(text, x, y, size, colors, {lit, width})` | letters. `lit(i)`: the light of letter `i` |

**Shapes** (they give you a path): `disc(x, y, r)` · `sector(x, y, r0, r1, a0, a1)` · `rect(x, y, w, h, corner)` · `petal(x, y, r0, r1, angle, wide)` · `arch(x, y, w, h)` · `wave(y, high, long, late)`

**The sun:** `run({ draw, dur, sun: (t) => ({ x, y, power, size, color }), glow, thick })`. `power`: 0.03 night, 1 noon. `size`: how wide its light is. `glow`: how much light spills. `thick`: the lead.

**Chance:** `rnd(a, b)` and `pick(list)` are the same in every picture inside a `part`.

**Time:** `sway(t, seconds, late)` swings from -1 to 1 · `ramp(t, start, dur)` and `ease(x)` go from 0 to 1 · `pop(t, start, dur)` goes a little too far · `mix(a, b, k)` goes from one value to another

## 3. From a drawing to a window

1. Take a figure with few shapes. Draw it as if you had scissors.
2. Close every shape. A nose is not a line: it is the lead between two cheeks.
3. Cut the large pieces in two or three, from a corner to another corner of the drawing.
4. Prolong those cuts in the background. The figure and the window are one thing.

## 4. A lamp behind the window

`sun: (t) => ({ x: 360 + 300 * Math.sin(t), y: 500, power: 0.8, size: 0.4 })` makes a small light that walks behind the glass. For a room at night, `power: 0.15` and one piece with `k: 2`.

## 5. Choose the window

| Window | Colours | Frame |
|---|---|---|
| Old and solemn | blue, red, a little gold | `arch`, small border |
| Art deco | cream, green, black, amber | straight, long pieces, `rect` |
| Garden | greens, pinks, milk white | leaves that go out of the border |
| Children | the clean colours of toys | wide lead, few pieces |

## 6. The sounds

Each sound is `[second, type, volume, note]`: `glass` a struck cup, `pad` a soft organ, `pluck` a string, `chime`, `whoosh`, `drum`, `tick`. Note 62 is a D. For light that grows: 62, 66, 69, 74, 78, with a `pad` of 50 below.

## Prompts to copy

**A coffee shop**
> Use the stained-glass skill. Vertical 5-second video: the sun rises behind a window with a cup of coffee, the steam grows and three roses open at its end. The sign "OPEN DAILY" lights up letter by letter.

**A wedding**
> Use the stained-glass skill. A window with two swans whose necks make a heart, and a border of white roses. The names "Eva & Tom" light up when the sun arrives. 8 seconds, 1080x1920.

**A winery**
> Use the stained-glass skill. A vine grows over an old window, its grapes fill with purple light one by one, and a glass is filled. End with our name in gold.

**A music school**
> Use the stained-glass skill. Four tall windows: a violin, a trumpet, a piano and a singer. Each one lights up when its instrument plays, and at the end all four.

**A still**
> Use the stained-glass skill. One vertical poster for a night of legends: a red dragon round a white tower, under a moon with rays of blue glass.

To correct a result, name the piece and the change: "thicker lead round the bird", "the sky darker", "the letters larger", "a slower dawn".

## If it does not look right

| You see | Do this |
|---|---|
| It looks like a cartoon with black lines|More pieces in the background, and deeper colours |
| Veins jump all the time|Put it in a `part`, and lay always the same number of pieces inside |
| A black stain|Many pieces are too small. Make them larger, or use thinner lead |
| The figure is lost|White or warm glass for it, blue and violet behind |
| The words cannot be read|`k` over 1.3 for the letters and 0.5 for what is behind them |
| A piece is not there|Another one is on top. The order is from back to front |
