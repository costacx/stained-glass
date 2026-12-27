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
