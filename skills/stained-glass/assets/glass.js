// glass.js: a window. You lay pieces of glass, the lead between them comes by itself, and a sun behind lights it all. Units: a 720 x 1280 picture.
const { sin, cos, PI, max, min, floor, exp, hypot, abs, atan2 } = Math; let G = null, S = 1, g = null, sheet = null, P = [], F = null, sun = {}, wall = null, sd = 9, turn = [0, 0, 0, 1], piece = 0, name = 7, small = null;
export const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, rnd = (a, b) => a + (b - a) * R(), pick = (list) => list[(R() * list.length) | 0];
/** Chance gives the same numbers after seed(n) */
export const seed = (n) => { sd = 1 + (n * 7919) % 99991; R(); R(); };
const canvas = (w, h, o) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return [c, c.getContext('2d', o)]; }, hex = (c) => [1, 3, 5].map((i) => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2), noise = Float32Array.from({ length: 65536 }, R);
const vn = (x, y) => { const X = floor(x), Y = floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = X & 255, q = (Y & 255) << 8, p1 = (X + 1) & 255, q1 = ((Y + 1) & 255) << 8; return (noise[p + q] * (1 - a) + noise[p1 + q] * a) * (1 - b) + (noise[p + q1] * (1 - a) + noise[p1 + q1] * a) * b; }, fb = (x, y) => vn(x, y) * 0.62 + vn(x * 2.1, y * 2.1) * 0.38;
const curve = Uint8Array.from({ length: 4097 }, (_, i) => { const c = i / 4096 * 4; return 255 * min(1, (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14)) ** (1 / 2.2); });
export const prepare = (target, scale) => { G = target; S = scale; const w = G.canvas.width, h = G.canvas.height; [sheet, g] = canvas(w, h, { willReadFrequently: true }); small = canvas(w / 6, h / 6); F = { I: G.createImageData(w, h), id: new Int32Array(w * h), D: new Float32Array(w * h) }; };
/** A new picture. sun: {x, y, power, size, color}. power: 0 night to 1 noon. size: how wide its light is */
export const clean = (light = {}) => { sun = { x: 360, y: 450, power: 1, size: 1, color: '#ffffff', ...light }; P = [null]; wall = null; turn = [0, 0, 0, 1]; g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = '#000'; g.fillRect(-10, -10, 740, 1300); g.lineCap = g.lineJoin = 'round'; };

// ---- glass and lead. Shapes are SVG paths ----
/** Everything drawn inside belongs to one thing: its glass keeps the same veins in every picture */
export const part = (id, fn) => { const a = [piece, name, sd]; piece = 0; name = [...String(id)].reduce((n, k) => (n * 31 + k.charCodeAt(0)) % 99991, 7); seed(name); fn(); [piece, name, sd] = a; };
/** One piece. a, b: the two colours of its veins. k: how much light goes through, 1 normal, 2 a lamp */
export const glass = (d, a, b = a, k = 1) => { const q = name * 131 + piece++ * 977, z = (n) => noise[(q * n + n * 5231) & 65535], n = P.push({ a: hex(a), b: hex(b), k: k * (0.74 + 0.46 * z(1)), r: z(2) * PI - turn[2], s: z(3) * 900, t: [...turn] }) - 1; g.fillStyle = `rgb(${(n * 5) & 255},${(n * 5) >> 8},0)`; if (typeof d === 'function') d(); else g.fill(new Path2D(d)); };
/** A line of lead */
export const lead = (d, width = 7) => { g.strokeStyle = '#000'; g.lineWidth = width; g.stroke(new Path2D(d)); };
/** Only inside the shape */
export const inside = (d, fn) => { g.save(); g.clip(new Path2D(d), 'evenodd'); fn(); g.restore(); };
/** Everything inside fn goes around (x, y), turned (r) and sized. sx: -1 turns it round */
export const at = (x, y, fn, { r = 0, s = 1, sx = 1 } = {}) => { if (!s) return; const t = turn, c = cos(t[2]) * t[3], q = sin(t[2]) * t[3]; turn = [t[0] + x * c - y * q, t[1] + x * q + y * c, t[2] + r, t[3] * s]; g.save(); g.translate(x, y); g.rotate(r); g.scale(s * sx, s); fn(); g.restore(); turn = t; };
/** What is out of the shape is a stone wall */
export const stone = (d) => { g.fillStyle = 'rgb(255,255,255)'; g.fill(new Path2D('M-20 -20H740V1300H-20Z' + d), 'evenodd'); };

// ---- shapes ----
const pt = (x, y, r, a) => `${(x + cos(a) * r).toFixed(1)} ${(y + sin(a) * r).toFixed(1)}`;
export const disc = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
export const sector = (x, y, r0, r1, a0, a1) => `M${pt(x, y, r0, a0)}L${pt(x, y, r1, a0)}A${r1} ${r1} 0 0 1 ${pt(x, y, r1, a1)}L${pt(x, y, r0, a1)}A${r0} ${r0} 0 0 0 ${pt(x, y, r0, a0)}Z`;
export const rect = (x, y, w, h, q = 0) => `M${x + q} ${y}H${x + w - q}Q${x + w} ${y} ${x + w} ${y + q}V${y + h - q}Q${x + w} ${y + h} ${x + w - q} ${y + h}H${x + q}Q${x} ${y + h} ${x} ${y + h - q}V${y + q}Q${x} ${y} ${x + q} ${y}Z`;
export const petal = (x, y, r0, r1, a, w) => `M${pt(x, y, r0, a - w * 0.7)}Q${pt(x, y, (r0 + r1) / 2, a - w)} ${pt(x, y, r1, a)}Q${pt(x, y, (r0 + r1) / 2, a + w)} ${pt(x, y, r0, a + w * 0.7)}Z`;
/** The door of a church: an arch from (x, y), w wide and h tall */
export const arch = (x, y, w, h) => `M${x} ${y + h}V${y + w * 0.52}Q${x} ${y + w * 0.05} ${x + w / 2} ${y}Q${x + w} ${y + w * 0.05} ${x + w} ${y + w * 0.52}V${y + h}Z`;
export const wave = (y, high, long, late, low = 1300) => { let d = `M-10 ${low}`; for (let x = -10; x <= 740; x += 10) d += `L${x} ${(y + high * sin(x / long + late)).toFixed(1)}`; return d + `L740 ${low}Z`; };

// ---- things made of many pieces. colors: list of [a, b] ----
/** A ring of n pieces between two circles */
export const ring = (x, y, r0, r1, n, colors, turned = 0, k = 1) => { for (let i = 0; i < n; i++) glass(sector(x, y, r0, r1, turned + i / n * PI * 2, turned + (i + 1) / n * PI * 2), ...colors[i % colors.length], k); };
/** Broken rays round a point, from r0 to 1000 */
export const rays = (x, y, r0, colors, turned = 0, k = 1) => { let a0 = r0; for (const [m, n] of [[1.26, 26], [1.6, 22], [2.02, 24], [2.5, 26], [3.2, 24], [4.2, 20]]) { const a1 = r0 * m, end = PI * 2, da = end / n; let a = 0; while (a < end - 0.01) { const b = min(end, a + da * rnd(0.6, 1.5)), q = end - b < da * 0.4 ? end : b, c = pick(colors), e = pick(colors), h = a0 + (a1 - a0) * rnd(0.3, 0.7); if (R() < 0.45 && m > 1.3) { glass(sector(x, y, a0, h, a + turned, q + turned), ...c, k); glass(sector(x, y, h, a1, a + turned, q + turned), ...e, k); } else glass(sector(x, y, a0, a1, a + turned, q + turned), ...c, k); a = q; } a0 = a1; } };
/** Pieces that follow a path, as a border. n: how many */
export const border = (d, width, n, colors, k = 0.95) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength(); for (let i = 0; i < n; i++) { const a = p.getPointAtLength(L * i / n), b = p.getPointAtLength(L * (i + 1) / n), t = atan2(b.y - a.y, b.x - a.x), x = -sin(t) * width / 2, y = cos(t) * width / 2; glass(`M${a.x - x} ${a.y - y}L${b.x - x} ${b.y - y}L${b.x + x} ${b.y + y}L${a.x + x} ${a.y + y}Z`, ...colors[i % colors.length], k); } };
/** An arm, a stem, a road: one piece for each stretch */
export const limb = (points, width, colors, k = 1.05) => { lead('M' + points.map((p) => p.join(' ')).join('L'), width + 11); for (let i = 0; i < points.length - 1; i++) { const [x, y] = points[i], [X, Y] = points[i + 1], l = hypot(X - x, Y - y) || 1, a = -(Y - y) / l * width / 2, b = (X - x) / l * width / 2; glass(`M${x + a} ${y + b}L${X + a} ${Y + b}L${X - a} ${Y - b}L${x - a} ${y - b}Z`, ...colors[i % colors.length], k); } };
/** A rose. colors: three pairs, from outside to inside */
export const rose = (x, y, r, colors, k = 1.15) => at(x, y, () => { lead(disc(0, 0, r), 10); ring(0, 0, r * 0.66, r, 7, colors, 0.3, k); ring(0, 0, r * 0.32, r * 0.66, 5, [colors[1], colors[2], colors[0]], 0.8, k); glass(disc(0, 0, r * 0.32), ...colors[2], k * 1.15); });
export const leaf = (x, y, a, l, c1 = ['#0a7a3a', '#6ae070'], c2 = ['#1a9a4a', '#b0f080']) => at(x, y, () => { const A = `M0 0Q${l / 2} ${l * 0.36} ${l} 0`, B = `Q${l / 2} ${-l * 0.36} 0 0Z`; lead(A + B, 8); glass(A + 'Z', ...c1); glass(`M0 0L${l} 0` + B, ...c2); }, { r: a });
/** Words in glass, one piece for each letter. lit(i): how much light has letter i. width: they get smaller if they do not fit */
export const word = (text, x, y, size, colors, { lit = () => 1, width = 600, line = 5 } = {}) => { g.save(); g.textAlign = 'center'; g.font = `${size}px Window`; const all = g.measureText(text).width; if (all > width) { size *= width / all; g.font = `${size}px Window`; } const W = [...text].map((c) => g.measureText(c).width); let X = x - W.reduce((a, b) => a + b, 0) / 2; [...text].forEach((c, i) => { const cx = X + W[i] / 2; X += W[i]; if (c === ' ') return; g.strokeStyle = '#000'; g.lineWidth = line * 2; g.strokeText(c, cx, y); glass(() => g.fillText(c, cx, y), ...colors[i % colors.length], lit(i)); }); g.restore(); };

// ---- from pieces to light. stage.js calls it ----
export function shine({ glow = 1, thick = 2.5 } = {}) {
  const { I, id, D } = F, w = I.width, h = I.height, o = I.data, N = w * h, A = g.getImageData(0, 0, w, h).data, q = 1.4142, L = hex(sun.color);
  for (let i = 0, j = 0; i < N; i++, j += 4) { const v = A[j] | A[j + 1] << 8; id[i] = A[j + 2] > 250 ? -1 : A[j + 2] === 0 && v % 5 === 0 && P[v / 5] ? v / 5 : 0; D[i] = 1e4; }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (id[i] === 0 || (x < w - 1 && id[i] !== id[i + 1]) || (y < h - 1 && id[i] !== id[i + w])) D[i] = 0;
  for (let y = 1; y < h; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) { const a = min(D[i - 1], D[i - w]) + 1, b = min(D[i - w - 1], D[i - w + 1]) + q, m = a < b ? a : b; if (m < D[i]) D[i] = m; } for (let y = h - 2; y >= 0; y--) for (let x = w - 2, i = y * w + x; x > 0; x--, i--) { const a = min(D[i + 1], D[i + w]) + 1, b = min(D[i + w + 1], D[i + w - 1]) + q, m = a < b ? a : b; if (m < D[i]) D[i] = m; }
  const Z = 1 / S, LW = thick * S, put = (j, r, g, b) => { o[j] = curve[min(4096, r * 1024) | 0]; o[j + 1] = curve[min(4096, g * 1024) | 0]; o[j + 2] = curve[min(4096, b * 1024) | 0]; o[j + 3] = 255; }, T = P.map((p) => p && [cos(p.r) / p.t[3], sin(p.r) / p.t[3]]), fall = 1 / (150000 * sun.size ** 2);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = x * Z, v = y * Z, n = id[i], d = D[i], j = i * 4;
    if (n < 0) { const s = fb(u / 34, v / 34) * 0.6 + fb(u / 5, v / 5) * 0.4, row = floor((v + 20) / 96), e = min(abs(((v + 20) % 96) - 48), abs(((u + (row & 1) * 60) % 120) - 60)), k = (0.012 + 0.026 * s) * (e < 1.6 ? 0.45 : 1) * (0.7 + 1.6 * sun.power * exp(-d * Z / 30)); put(j, k * 1.05, k * 0.95, k * 1.3); continue; }
    let r = 0, gg = 0, b = 0, k = 0; if (n) { const p = P[n], [c, s] = T[n], X = u - p.t[0], Y = v - p.t[1], a = X * c + Y * s + p.s, m = -X * s + Y * c + p.s, wx = fb(a / 40, m / 40) * 60, f = fb((a + wx) / 70, (m + wx * 0.7) / 13), f2 = fb((a - wx) / 24, (m + wx) / 24), t = min(1, max(0, (f - 0.3) * 2.3)), l = 0.36 + 0.95 * exp(-((u - sun.x) ** 2 + ((v - sun.y) * 0.8) ** 2) * fall); k = (sun.power * l + 0.012 + (p.k > 1.55 ? 0.35 : 0)) * p.k * (0.5 + 0.9 * f2) * (0.4 + 0.6 * min(1, (d - LW) * Z / 13)) * 1.35; r = (p.a[0] * (1 - t) + p.b[0] * t) * k * L[0]; gg = (p.a[1] * (1 - t) + p.b[1] * t) * k * L[1]; b = (p.a[2] * (1 - t) + p.b[2] * t) * k * L[2]; }
    if (d < LW + 1 || !n) { const X = x < 1 ? 1 : x > w - 2 ? w - 2 : x, Y = y < 1 ? 1 : y > h - 2 ? h - 2 : y, e = Y * w + X, gy = D[e + w] + D[min(N - 1, e + w + 1)] - D[e - w] - D[e - w - 1], gx = D[e + 1] - D[e - 1], z = min(1, d / LW), m = 0.008 + 0.012 * fb(u / 3, v / 3) + (n ? (0.012 + 0.04 * min(1, sun.power)) * max(0, -(gx * 0.5 + gy * 0.45)) * z * (1 - z) * 3 : 0), t = n ? min(1, max(0, d - LW)) : 0; r = r * t + m * (1 - t); gg = gg * t + m * 0.95 * (1 - t); b = b * t + m * (1 - t); } put(j, r, gg, b); }
  G.setTransform(1, 0, 0, 1, 0, 0); G.putImageData(I, 0, 0); if (!glow) return; const [c, e] = small; e.filter = `contrast(1.25) blur(${2.4 * S}px)`; e.drawImage(G.canvas, 0, 0, c.width, c.height); e.filter = 'none'; G.save(); G.globalCompositeOperation = 'screen'; G.globalAlpha = 0.22 * glow; G.drawImage(c, 0, 0, w, h); const x = sun.x * S, y = sun.y * S; G.globalAlpha = 0.05 * glow * sun.power; for (let i = 1; i < 9; i++) { const z = 1 + i * 0.05; G.setTransform(z, 0, 0, z, x * (1 - z), y * (1 - z)); G.drawImage(c, 0, 0, w, h); } G.restore();
}
