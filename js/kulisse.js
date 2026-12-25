'use strict';
// Kulisse: Boden, Wasser, Bäume, Haus, Brunnen. Alles in Weltpixeln der Karte, Ausschnitt per Kamera.
const T = 16, BW = 320, BH = 240, KX = 18 * T, KY = 152; // Kamera: Kacheln 18-37 / 9,5-24,5
const BRX = 24.5 * T, BRY = 19.35 * T;                   // Mitte des Brunnenbeckens
const feld = (x, y) => (KARTE[y] || '')[x] || 't';
// Bäume sind höher als eine Kachel. Wo sie Türen oder Schilder verdecken würden, steht auf demselben (gesperrten) Feld ein Busch.
const FREI = [[31, 14], [32, 14], [33, 14], [34, 14], [35, 14], [36, 14], [37, 14], [36, 16]]; // Hausfront, Schild
const pflanze = (x, y) => { const z = feld(x, y); return z === 't' && FREI.some(([a, b]) => Math.abs(a - x) < 2 && y > b && y - b < 3) ? 'f' : z; };
// weiche Kante zwischen Kacheln: Anteil 0..1 plus etwas Rauschen
function kante(x, y, z, r = .3) { const u = x / T - .5, v = y / T - .5, X = Math.floor(u), Y = Math.floor(v), f = u - X, g = v - Y, k = (a, b) => z.includes(feld(a, b)) ? 1 : 0; return (k(X, Y) * (1 - f) + k(X + 1, Y) * f) * (1 - g) + (k(X, Y + 1) * (1 - f) + k(X + 1, Y + 1) * f) * g + (rausch(x / 5, y / 5, 8) - .5) * r + (h2(x, y, 5) - .5) * .06; }
const GRAS = rampe('#2c4c28 #3c6430 #4c7c38 #609440 #7cac4c #a0c460'), STEIN = rampe('#50465a #746878 #948890 #b4a89c #d0c4ac #e8dec4'), ERDE = rampe('#3c2820 #583c2c #785840 #98785c');
const WASSER = rampe('#1c3870 #28508c #3470a8 #4c94c0 #84c4d8 #d8f4f4');
const istWasser = (x, y) => kante(x, y, '~', .22) > .5;
const imKreis = (x, y) => Math.hypot(x - BRX, (y - BRY - 5) / .8);
const istWeg = (x, y) => (x > 34 * T - 1 && x < 35 * T + 2 && y > 15 * T - 2 && y < 17 * T) || kante(x, y, '#') > .46 || imKreis(x, y) < 62 + rausch(x / 6, y / 6, 4) * 5;
// Pflaster: liefert Steinnummer und Abstand zum Rand in Pixeln (oben links / unten rechts)
function stein(x, y) {
  const r = imKreis(x, y);
  if (r < 60) { const D = 10, n = Math.floor(r / D), N = Math.max(6, Math.round((n + .5) * D * 6.283 / 15)), a = (Math.atan2((y - BRY - 5) / .8, x - BRX) / 6.283 + 1 + h2(n, 1) * .1) * N, m = Math.floor(a), l = (a - m) * (n + .5) * D * 6.283 / N, w = (n + .5) * D * 6.283 / N; return { id: n * 100 + m % N + 7000, k: Math.min(l, w - l, r - n * D, (n + 1) * D - r), licht: y < BRY + 5 ? (n + 1) * D - r < 2.4 : r - n * D < 2.4 }; }
  const Z = Math.floor(y / 9), j = y - Z * 9, v = Math.floor(h2(Z, 2) * 14); let i = Math.floor((x + v) / 14); const o = q => q * 14 + Math.floor(h2(q, Z, 3) * 6) - v; if (x < o(i)) i--; if (x >= o(i + 1)) i++; const l = x - o(i), w = o(i + 1) - o(i); return { id: Z * 300 + i, k: Math.min(l + .5, w - l - .5, j + .5, 9 - j - .5), licht: j < 2 || l < 2 };
}
function boden(b) {
  b.fuell(0, 0, BW, BH, (sx, sy) => {
    const x = sx + KX, y = sy + KY;
    if (istWasser(x, y)) return WASSER[2];
    if (istWeg(x, y)) { const s = stein(x, y), t = .5 + (h2(s.id, 9) - .5) * .28; if (s.k < 1) return h2(x >> 1, y >> 1, 6) < .12 ? GRAS[1] : STEIN[1]; if (!istWeg(x, y + 2) || !istWeg(x + 1, y)) return STEIN[1]; const fl = rausch(x / 3, y / 3, 12) > .82 ? -.14 : 0; return ton(STEIN, t + fl + (s.licht ? .2 : 0) - (s.k < 2 && !s.licht ? .13 : 0) + (rausch(x / 40, y / 40, 2) - .5) * .2, x, y, .3); }
    const wald = kante(x, y, 'tf', 0), nass = kante(x, y, '~', .1);
    if (istWeg(x, y - 1) || istWeg(x, y - 2)) return GRAS[1];
    if (nass > .36) return ton(GRAS, .22 + rausch(x / 2, y / 2) * .3, x, y);
    return ton(GRAS, .56 - wald * .36 + (rausch(x / 22, y / 16, 1) - .5) * .5, x, y, .75);
  });
  // Grasbüschel und Blumen
  for (let cy = Math.floor(KY / 7); cy < (KY + BH) / 7; cy++) for (let cx = Math.floor(KX / 9); cx < (KX + BW) / 9; cx++) {
    const x = cx * 9 + Math.floor(h2(cx, cy, 20) * 7), y = cy * 7 + Math.floor(h2(cx, cy, 21) * 5), z = h2(cx, cy, 22);
    if (z > .62 || istWeg(x, y) || istWeg(x + 3, y + 2) || istWeg(x, y - 3) || kante(x, y, '~', 0) > .2) continue;
    const X = x - KX, Y = y - KY; for (const [i, j, c] of [[0, 0, 4], [1, 1, 4], [2, 2, 1], [3, 1, 3], [4, 0, 5], [1, 2, 2], [3, 2, 1], [2, 1, 1]]) if (z < .4 || i < 3) b.set(X + i, Y + j, GRAS[c]);
  }
  for (let ty = 9; ty < 26; ty++) for (let tx = 17; tx < 39; tx++) if (feld(tx, ty) === ',' || (feld(tx, ty) === '.' && h2(tx, ty, 30) < .3)) for (let i = 0; i < 5; i++) {
    const x = tx * T + 1 + Math.floor(h2(tx, ty, 31 + i) * 13), y = ty * T + 2 + Math.floor(h2(tx, ty, 41 + i) * 11); if (istWeg(x, y) || istWeg(x, y + 3) || istWeg(x, y - 3)) continue;
    const f = [['#f8f4ec', '#c8c4d8'], ['#f0c040', '#b87c28'], ['#e07088', '#a04060'], ['#a088e0', '#6c54a8']][Math.floor(h2(tx, ty, 50) * 4)].map(hex), X = x - KX, Y = y - KY;
    b.set(X, Y + 1, GRAS[0]); b.set(X, Y + 2, GRAS[1]); b.set(X - 1, Y, f[0]); b.set(X + 1, Y, f[1]); b.set(X, Y - 1, f[0]); b.set(X, Y + 1, f[1]); b.set(X, Y, hex('#f8dc70'));
  }
}
// bewegtes Wasser im Teich
let teich = null;
function wasser(b, t) {
  if (!teich) { teich = []; for (let sy = 0; sy < BH; sy++) for (let sx = 0; sx < BW; sx++) { const x = sx + KX, y = sy + KY; if (istWasser(x, y)) { let ufer = 0; while (ufer < 9 && istWasser(x, y - ufer - 1)) ufer++; teich.push([x, y, ufer, !istWasser(x, y + 2) || !istWasser(x - 2, y) || !istWasser(x + 2, y)]); } } }
  for (const [x, y, u, rand] of teich) {
    let c; if (u < 5) c = ton(ERDE, .75 - u * .17 + (rausch(x / 3, y / 2, 7) - .5) * .5, x, y); else if (u === 5) c = WASSER[4];
    else if (rand) c = (x + y + (t >> 1)) % 7 < 4 ? WASSER[4] : WASSER[3];
    else { const w = Math.sin(x * .16 + Math.sin(y * .5 + t * .11) * 1.6 + t * .06) + Math.sin(y * .95 + x * .05 - t * .09) ; c = w > 1.72 ? WASSER[5] : w > 1.35 ? WASSER[4] : ton(WASSER, .3 + (u < 9 ? -.12 : 0) + w * .07, x, y, .5); }
    b.set(x - KX, y - KY, c);
  }
}
const BLATT = [rampe('#142820 #1c3c28 #2c5830 #447838 #689c40 #9cc454'), rampe('#1c2c18 #2c4420 #44602c #648034 #8ca440 #c0cc60')];
function baum(nr) {
  const r = zufall(nr * 77 + 5), b = new Bild(40, 46), R = BLATT[nr % 3 === 2 ? 1 : 0], ku = [];
  b.fuell(15, 32, 10, 12, (x, y) => { const w = y > 41 ? 4.6 : 2.8; if (Math.abs(x - 19.5) > w) return; return ton(rampe('#2c1c1c #483028 #6c4834 #94684c'), .75 - (x - 16) / 9 + (h2(x, y >> 2, nr) - .5) * .4, x, y); });
  for (let i = 0; i < 17; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 11; ku.push([20 + Math.cos(a) * d * 1.08, 19 + Math.sin(a) * d, 5 + r() * 2.6]); } ku.push([20, 9, 6], [11, 20, 6], [29, 20, 6], [20, 28, 6]); ku.sort((p, q) => p[1] - q[1]);
  for (const [cx, cy, q] of ku) b.fuell(Math.floor(cx - q - 1), Math.floor(cy - q - 1), 18, 18, (x, y) => {
    const u = (x + .5 - cx) / q, v = (y + .5 - cy) / q, e = Math.hypot(u, v) + (h2(x, y, nr) - .5) * .22; if (e > 1) return;
    const licht = .46 - u * .24 - v * .34 - (cx - 20) * .012 - (cy - 19) * .015 + (h2(x >> 1, y, nr + 3) - .5) * .34; return ton(R, e > .87 && v > -.2 ? licht - .24 : licht, x, y, .35); });
  return b.rand(hex('#101c1c'));
}
function busch(nr) {
  const b = new Bild(24, 20), r = zufall(nr + 900), R = BLATT[nr & 1], ku = [[7, 12, 5], [16.5, 12, 5.2], [12, 8.5, 5.6], [12, 13.5, 5]];
  for (const [cx, cy, q] of ku) b.fuell(0, 0, 24, 20, (x, y) => { const u = (x + .5 - cx) / q, v = (y + .5 - cy) / q, e = Math.hypot(u, v) + (h2(x, y, nr + 40) - .5) * .25; if (e > 1) return; return ton(R, .46 - u * .22 - v * .34 + (h2(x >> 1, y, nr) - .5) * .36 - (e > .85 && v > 0 ? .2 : 0), x, y, .35); });
  if (nr < 2) for (let i = 0; i < 7; i++) { const x = 4 + r() * 15 | 0, y = 5 + r() * 9 | 0, f = nr ? ['#fcd8e0', '#e07890'] : ['#f8f4ec', '#f0c040']; if (b.get(x, y) !== LEER) { b.set(x, y, hex(f[0])); b.set(x + 1, y, hex(f[1])); } }
  return b.rand(hex('#101c1c'));
}
// Kims Laden: Fachwerk mit Schindeldach. Standfläche 7 x 5 Kacheln wie im Original, Tür in Spalte 3
function haus() {
  const b = new Bild(124, 100), X = 6, wy = 64, D = rampe('#481c24 #702c2c #9c4434 #c06444 #dc8c5c #f0b880'), P = rampe('#847064 #b0987c #d4bc94 #ecdcb4 #f8f0d4'), H = rampe('#2c1a1a #4c2e24 #704830 #94683f'), o = hex('#201418');
  b.fuell(X, wy - 4, 112, 36, (x, y) => { // Wand
    const i = x - X, j = y - wy; if (j > 26) return ton(STEIN, .3 + h2(Math.floor((i + (j > 29 ? 4 : 0)) / 8), j > 29 ? 1 : 0, 4) * .3 + (j === 27 || j === 30 ? .2 : 0) - ((i + (j > 29 ? 4 : 0)) % 8 === 7 ? .35 : 0), x, y, .2);
    const balken = i < 4 || i > 107 || j > 23 || [28, 44, 65, 81].some(q => i >= q && i < q + 3) || (i < 28 && i > 3 && Math.abs((j + 2) * .9 - (27 - i)) < 1.6 && j > 14) || (i > 84 && Math.abs((j + 2) * .9 - (i - 84)) < 1.6 && j > 14);
    if (balken) return ton(H, .55 - i / 400 + (h2(x >> 2, y, 2) - .5) * .5 + (j === 24 ? .3 : 0), x, y, .4);
    return ton(P, .84 - i / 380 - Math.max(0, 9 - j) * .085 + (rausch(x / 4, y / 4, 6) - .5) * .25, x, y, .5); });
  const fenster = (fx, fy) => { b.fuell(fx - 5, fy, 24, 14, (x, y) => { const i = x - fx, j = y - fy; if (i < -1 || i > 14) { if (i < -5 || i > 18) return; return ton(rampe('#1c3c34 #2c5c48 #44806c'), (j % 3 === 0 ? .1 : .7) - (i > 0 ? .2 : 0), x, y, .2); } if (i === -1 || i === 14 || j === 0 || j === 13 || i === 6 || i === 7 || j === 6) return H[i === -1 || j === 0 ? 2 : 1]; return ton(rampe('#b86830 #e8a040 #fcd070 #fff4b8'), .95 - j / 18 - Math.abs(i - 6.5) / 24, x, y, .6); });
    b.fuell(fx - 3, fy + 13, 20, 5, (x, y) => { const j = y - fy - 13; if (j > 2) return H[2 - (j > 3)]; const z = h2(x >> 1, j, 8); return z < .3 ? hex('#e85868') : z < .45 ? hex('#fcd8d0') : GRAS[1 + (z * 3 | 0)]; }); };
  fenster(X + 9, wy + 4); fenster(X + 90, wy + 4);
  // Tür
  b.fuell(X + 47, wy + 3, 18, 29, (x, y) => { const i = x - X - 47, j = y - wy - 3, bo = Math.hypot(i - 8.5, Math.max(0, 8.5 - j)); if (j < 9 && bo > 9.2) return; if ((j < 9 && bo > 7) || i < 2 || i > 15) return ton(STEIN, .7 - i / 40 - (j % 6 === 5 ? .35 : 0), x, y, .3); if (i === 13 && j > 15 && j < 18) return hex('#fcd860'); if (j === 11 || j === 23) return hex('#48485c'); return ton(H, .72 - (i % 4 === 1 ? .5 : 0) - i / 50, x, y, .3); });
  // Dach
  const dach = (x, y) => { const j = y - 6, e = Math.max(0, 12 - j * .27); return j >= 0 && j < 60 && x >= e && x < 124 - e; };
  b.fuell(0, 4, 124, 64, (x, y) => { if (!dach(x, y)) return; const j = y - 6, z = Math.floor(j / 7), k = j % 7, i = (x + (z & 1 ? 4 : 0)) % 8, id = Math.floor((x + (z & 1 ? 4 : 0)) / 8);
    if (j < 4) return ton(D, j === 0 ? 1 : j === 3 ? .15 : .75, x, y, .2); if (!dach(x - 3, y)) return D[4]; if (!dach(x + 3, y)) return D[1]; if (j > 57) return j === 59 ? o : H[2];
    if (i === 0 || (k === 6 && (i < 2 || i > 6))) return D[0]; const g = .66 - j / 190 - x / 420 + (h2(id, z, 3) - .5) * .22; return ton(D, k === 0 ? g - .34 : k === 6 ? g + .16 : k < 2 ? g - .12 : g, x, y, .35); });
  // Gaube
  b.fuell(44, 20, 36, 36, (x, y) => { const i = Math.abs(x - 61.5), j = y - 20, d = i * .85; if (j < d || i > 17) return; if (j < d + 5) return ton(D, j < d + 1 ? 1 : .75 - (x > 61 ? .3 : 0) - (j > d + 3.5 ? .4 : 0), x, y, .3); if (i > 12 || j > 33) return; if (i > 10.5 || j > 31) return H[x < 61 ? 2 : 1]; if (i < 6.5 && j > 14 && j < 29) return i > 5 || j === 15 || j === 28 || i < 1 || j === 21 ? H[1] : ton(rampe('#b86830 #e8a040 #fcd070 #fff4b8'), 1 - j / 40, x, y, .6); return ton(P, .8 - (j < d + 8 ? .35 : 0) - (x > 61 ? .1 : 0), x, y, .4); });
  // Kamin
  b.fuell(92, 0, 13, 22, (x, y) => { const i = x - 92; if (y < 4) return ton(STEIN, .85 - i / 16, x, y, .2); if (i < 1 || i > 11) return; return ton(rampe('#50342c #7c5040 #a47058 #c8987c'), (y % 4 === 3 || (i + (y >> 2 & 1) * 3) % 6 === 0 ? .15 : .8) - i / 22, x, y, .2); });
  // Hängeschild mit Klick-Münze
  b.fuell(X + 67, wy + 5, 13, 14, (x, y) => { const i = x - X - 67, j = y - wy - 5; if (j < 3) return j === 0 ? hex('#38344a') : i === 2 || i === 10 ? hex('#38344a') : undefined; if (i === 0 || i === 12 || j === 3 || j === 13) return H[0]; const r = Math.hypot(i - 6, j - 8); return r < 3.6 ? (r > 2.6 ? hex('#b07828') : i < 6 ? hex('#fff0a0') : hex('#f0c040')) : H[2 + (j < 6)]; });
  return b.rand(o);
}
// Brunnen: Becken, Säule, Schale, obenauf eine steinerne Sprechblase. Mitte bei (32, 44)
function brunnen() {
  const b = new Bild(66, 68), cx = 32.5, cy = 46, inn = (x, y, rx, ry, dy = 0) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy - dy) / ry) ** 2 <= 1, S = STEIN;
  b.fuell(0, 30, 66, 38, (x, y) => {
    if (inn(x, y, 30, 13)) { if (!inn(x, y, 25.5, 10)) { const a = Math.atan2((y - cy) * 2.3, x - cx), f = ((a / 6.283 * 18 + 18) % 1); return ton(S, f < .08 ? .3 : .9 - (x - 8) / 150 - (inn(x, y, 27, 11) ? .18 : 0), x, y, .3); } if (!inn(x, y, 25.5, 10, 4)) return ton(S, .28 - (x - 8) / 400, x, y, .5); return WASSER[2]; }
    if (inn(x, y, 30, 13, 11) || (Math.abs(x + .5 - cx) < 30 && y >= cy && y < cy + 11)) { const a = Math.asin(Math.max(-1, Math.min(1, (x + .5 - cx) / 30))), t = y - cy - Math.sqrt(Math.max(0, 1 - ((x + .5 - cx) / 30) ** 2)) * 13, z = t > 5.5 ? 1 : 0, f = ((a * 4.2 + z * .5 + 20) % 1); if (t > 9) return ton(S, .5 - a * .22, x, y, .3); return ton(S, t < 1 ? .12 : f < .08 || (t > 5 && t < 6) ? .16 : .6 - a * .26 + (h2(Math.floor(a * 4.2 + z * .5 + 20), z, 3) - .5) * .16, x, y, .4); } });
  const rund = (x0, w, y0, h, r = S) => b.fuell(x0, y0, w, h, (x, y) => { const u = (x + .5 - x0) / w; return ton(r, .86 - Math.abs(u - .3) * 1.05 - (y === y0 + h - 1 ? .25 : 0) + (y === y0 ? .15 : 0), x, y, .35); });
  rund(26, 13, 44, 6); rund(28, 9, 28, 17); rund(27, 11, 40, 3);
  b.fuell(16, 20, 33, 12, (x, y) => { const e = ((x + .5 - cx) / 15) ** 2, t = ((x + .5 - cx) / 15) ** 2 + ((y + .5 - 23) / 4) ** 2; if (t <= 1) return ((x + .5 - cx) / 12) ** 2 + ((y + .5 - 23.4) / 2.6) ** 2 <= 1 ? WASSER[3] : S[x < 34 ? 5 : 4]; if (y >= 23 && e + ((y + .5 - 23) / 8.5) ** 2 <= 1) return ton(S, .68 - (x - 18) / 46 - (y - 23) * .035, x, y, .4); });
  rund(30, 5, 14, 9);
  b.fuell(24, 1, 17, 15, (x, y) => { const i = x - 24, j = y - 1; if (j < 11 ? ((i === 0 || i === 16) && (j === 0 || j === 10)) : !(i > 5 && i < 11 - (j - 11) && j < 15)) return; if (j < 11 && (i === 0 || j === 0)) return S[5]; if (j < 11 && (i === 16 || j === 10)) return S[1]; const M = ['X...X', 'XX.XX', 'X.X.X', 'X...X', 'X...X'], q = (M[j - 3] || '')[i - 6]; if (q === 'X') return S[1]; if ((M[j - 4] || '')[i - 7] === 'X') return S[5]; return ton(S, .72 - i / 50 - j / 60, x, y, .3); });
  return b.rand(hex('#282030'));
}
// Wasser am Brunnen, X/Y = linke obere Ecke des Brunnens
function sprudel(b, X, Y, t) {
  const cx = 32.5, cy = 46;
  b.fuell(X, Y + 34, 66, 26, (x, y) => { const i = x - X, j = y - Y; if (((i + .5 - cx) / 25.5) ** 2 + ((j + .5 - cy) / 10) ** 2 > 1 || ((i + .5 - cx) / 25.5) ** 2 + ((j + .5 - cy - 4) / 10) ** 2 > 1 || (Math.abs(i - 32) < 7 && j < 50)) return;
    const links = Math.hypot(i - 19, (j - 48) * 2.1), rechts = Math.hypot(i - 46, (j - 48) * 2.1), w = Math.min(links, rechts), ring = Math.sin(w * .95 - t * .22); if (w < 3.5) return (i + j + (t >> 2)) & 1 ? WASSER[5] : WASSER[4]; return ring > .82 ? WASSER[4] : ton(WASSER, .42 + ring * .08 - (j - 40) * .006, i, j, .6); });
  for (const [i, j, k] of [[24, 53, 0], [29, 54, 3], [37, 53, 5], [41, 52, 2], [33, 52, 7]]) { b.set(X + i, Y + j, hex((t >> 3) % 11 === k ? '#fffce0' : '#f0c040')); b.set(X + i + 1, Y + j, hex('#a87830')); }
  for (const s of [-1, 1]) for (let q = 0; q < 26; q++) { // Fall aus der Schale ins Becken
    const u = q / 25, x = cx - .5 + s * (13.5 + Math.sqrt(u) * 1.8), y = 24 + u * 24; for (let n = 0; n < 4; n++) { const z = (q - (t >> 1) + n * 5 + 400) % 9; b.set(X + x + s * (n - 2), Y + y + (n === 0 || n === 3 ? 1 : 0), z < 3 ? WASSER[5] : z < 6 ? WASSER[4] : WASSER[3]); } }
  for (const s of [-1, 1]) for (let q = 0; q < 9; q++) { const x = cx - .5 + s * (3 + q * .75), y = 16 + q * q * .1 ; b.set(X + x, Y + y, (q + (t >> 2)) % 4 ? WASSER[4] : WASSER[5]); }
  for (let n = 0; n < 6; n++) { const p = (t * 1.3 + n * 9) % 22, s = n & 1 ? 1 : -1; if (p < 14) b.set(X + 32 + s * (14 + (n % 3 - 1) * 2) + s * p * .28, Y + 47 - Math.sin(p / 14 * 3.14) * 5, WASSER[5]); }
}
function schild() { const b = new Bild(20, 22), H = rampe('#2c1a1a #54342a #805438 #a87c50 #d0a870'); b.fuell(8, 12, 4, 9, (x, y) => H[x < 9 ? 3 : x < 11 ? 2 : 1]); b.fuell(1, 2, 18, 12, (x, y) => (x === 1 || x === 18) && (y === 2 || y === 13) ? undefined : y === 2 || x === 1 ? H[4] : y === 13 || x === 18 ? H[1] : (y === 5 || y === 8 || y === 11) && x > 3 && x < 16 - (y === 8 ? 3 : 0) ? H[0] : ton(H, .66 + (h2(x >> 2, y, 1) - .5) * .3, x, y, .4)); return b.rand(hex('#1c1216')); }
// Speicherpunkt „Marke“: schwebendes Lesezeichen
function marke() { const b = new Bild(16, 22), R = rampe('#20388c #3460c8 #5c94f0 #a8d4fc #f0fcff'); b.fuell(2, 1, 12, 19, (x, y) => { const i = x - 2, j = y - 1; if (j > 13 + Math.abs(i - 5.5) * .85) return; return i === 0 || j === 0 ? R[4] : i === 11 ? R[0] : (j > 3 && j < 8 && Math.abs(i - 5.5) < 1) || (j > 4 && j < 7 && Math.abs(i - 5.5) < 3) ? R[4] : ton(R, .72 - i / 22 - j / 40, x, y, .5); }); return b.rand(hex('#101838')); }
