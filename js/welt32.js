'use strict';
// Neue Weltgrafik: Boden, Wasser, Bäume, Häuser, Brunnen, Innenräume, Gegenstände.
// Der Boden entsteht stückweise (80 x 80) aus den Kacheln der Karte und wird gemerkt. Karten ohne Eintrag in NEU nutzen noch die alten Kacheln.
let KX = 0, KY = 0, K = null; // Ausschnitt und Karte, die gerade gemalt werden
let BRX = 0, BRY = -1e6;      // Mitte des Brunnenbeckens
const feld = (x, y) => x < 0 || y < 0 || x >= K.w || y >= K.h ? 't' : K.z[y * K.w + x];
// weiche Kante zwischen Kacheln: Anteil 0..1 plus etwas Rauschen
function kante(x, y, z, r = .3) { const u = x / T - .5, v = y / T - .5, X = Math.floor(u), Y = Math.floor(v), f = u - X, g = v - Y, k = (a, b) => z.includes(feld(a, b)) ? 1 : 0, n = k(X, Y) + k(X + 1, Y) + k(X, Y + 1) + k(X + 1, Y + 1); if (n === 0) return 0; if (n === 4) return 1; return (k(X, Y) * (1 - f) + k(X + 1, Y) * f) * (1 - g) + (k(X, Y + 1) * (1 - f) + k(X + 1, Y + 1) * f) * g + (rausch(x / 5, y / 5, 8) - .5) * r + (h2(x, y, 5) - .5) * .06; }
const GRAS = rampe('#2c4c28 #3c6430 #4c7c38 #609440 #7cac4c #a0c460'), STEIN = rampe('#50465a #746878 #948890 #b4a89c #d0c4ac #e8dec4'), ERDE = rampe('#3c2820 #583c2c #785840 #98785c');
const WASSER = rampe('#1c3870 #28508c #3470a8 #4c94c0 #84c4d8 #d8f4f4');
const istWasser = (x, y) => kante(x, y, '~', .22) > .5;
const imKreis = (x, y) => Math.hypot(x - BRX, (y - BRY - 5) / .8);
const istWeg = (x, y) => kante(x, y, '#') > .46 || imKreis(x, y) < 62 + rausch(x / 6, y / 6, 4) * 5;
// Pflaster: liefert Steinnummer und Abstand zum Rand in Pixeln (oben links / unten rechts)
function stein(x, y) {
  const r = imKreis(x, y);
  if (r < 60) { const D = 10, n = Math.floor(r / D), N = Math.max(6, Math.round((n + .5) * D * 6.283 / 15)), a = (Math.atan2((y - BRY - 5) / .8, x - BRX) / 6.283 + 1 + h2(n, 1) * .1) * N, m = Math.floor(a), l = (a - m) * (n + .5) * D * 6.283 / N, w = (n + .5) * D * 6.283 / N; return { id: n * 100 + m % N + 7000, k: Math.min(l, w - l, r - n * D, (n + 1) * D - r), licht: y < BRY + 5 ? (n + 1) * D - r < 2.4 : r - n * D < 2.4 }; }
  const Z = Math.floor(y / 9), j = y - Z * 9, v = Math.floor(h2(Z, 2) * 14); let i = Math.floor((x + v) / 14); const o = q => q * 14 + Math.floor(h2(q, Z, 3) * 6) - v; if (x < o(i)) i--; if (x >= o(i + 1)) i++; const l = x - o(i), w = o(i + 1) - o(i); return { id: Z * 300 + i, k: Math.min(l + .5, w - l - .5, j + .5, 9 - j - .5), licht: j < 2 || l < 2 };
}
function boden(b) {
  if (K.A) return bodenG(b);
  b.fuell(0, 0, b.w, b.h, (sx, sy) => {
    const x = sx + KX, y = sy + KY;
    if (istWasser(x, y)) return WASSER[2];
    if (istWeg(x, y)) { const s = stein(x, y), t = .5 + (h2(s.id, 9) - .5) * .28; if (s.k < 1) return h2(x >> 1, y >> 1, 6) < .12 ? GRAS[1] : STEIN[1]; if (!istWeg(x, y + 2) || !istWeg(x + 1, y)) return STEIN[1]; const fl = rausch(x / 3, y / 3, 12) > .82 ? -.14 : 0; return ton(STEIN, t + fl + (s.licht ? .2 : 0) - (s.k < 2 && !s.licht ? .13 : 0) + (rausch(x / 40, y / 40, 2) - .5) * .2, x, y, .3); }
    const wald = kante(x, y, 'tf', 0), nass = kante(x, y, '~', .1);
    if (istWeg(x, y - 1) || istWeg(x, y - 2)) return GRAS[1];
    if (nass > .36) return ton(GRAS, .22 + rausch(x / 2, y / 2) * .3, x, y);
    return ton(GRAS, .56 - wald * .36 + (rausch(x / 22, y / 16, 1) - .5) * .5, x, y, .75);
  });
  // Grasbüschel und Blumen
  for (let cy = Math.floor(KY / 7) - 1; cy < (KY + b.h) / 7; cy++) for (let cx = Math.floor(KX / 9) - 1; cx < (KX + b.w) / 9; cx++) {
    const x = cx * 9 + Math.floor(h2(cx, cy, 20) * 7), y = cy * 7 + Math.floor(h2(cx, cy, 21) * 5), z = h2(cx, cy, 22);
    if (z > .62 || istWeg(x, y) || istWeg(x + 3, y + 2) || istWeg(x, y - 3) || kante(x, y, '~', 0) > .2) continue;
    const X = x - KX, Y = y - KY; for (const [i, j, c] of [[0, 0, 4], [1, 1, 4], [2, 2, 1], [3, 1, 3], [4, 0, 5], [1, 2, 2], [3, 2, 1], [2, 1, 1]]) if (z < .4 || i < 3) b.set(X + i, Y + j, GRAS[c]);
  }
  for (let ty = Math.floor(KY / T) - 1; ty <= (KY + b.h) / T; ty++) for (let tx = Math.floor(KX / T) - 1; tx <= (KX + b.w) / T; tx++) if (feld(tx, ty) === ',' || (feld(tx, ty) === '.' && h2(tx, ty, 30) < .3)) for (let i = 0; i < 5; i++) {
    const x = tx * T + 1 + Math.floor(h2(tx, ty, 31 + i) * 13), y = ty * T + 2 + Math.floor(h2(tx, ty, 41 + i) * 11); if (istWeg(x, y) || istWeg(x, y + 3) || istWeg(x, y - 3)) continue;
    const f = [['#f8f4ec', '#c8c4d8'], ['#f0c040', '#b87c28'], ['#e07088', '#a04060'], ['#a088e0', '#6c54a8']][Math.floor(h2(tx, ty, 50) * 4)].map(hex), X = x - KX, Y = y - KY;
    b.set(X, Y + 1, GRAS[0]); b.set(X, Y + 2, GRAS[1]); b.set(X - 1, Y, f[0]); b.set(X + 1, Y, f[1]); b.set(X, Y - 1, f[0]); b.set(X, Y + 1, f[1]); b.set(X, Y, hex('#f8dc70'));
  }
}
// Teichpunkte eines Bodenstücks und deren Bild in Phase f (0-7)
function teich(b) { const l = []; for (let sy = 0; sy < b.h; sy++) for (let sx = 0; sx < b.w; sx++) { const x = sx + KX, y = sy + KY; if (!istWasser(x, y)) continue; let u = 0; while (u < 9 && istWasser(x, y - u - 1)) u++; l.push([x, y, u, !istWasser(x, y + 2) || !istWasser(x - 2, y) || !istWasser(x + 2, y)]); } return l; }
const WASSER0 = WASSER, ERDE0 = ERDE;
function welle(l, X, Y, w, h, f) {
  const b = new Bild(w, h), p = f / 8 * 6.2832, A = K.A || {}, WASSER = A.wasser || WASSER0, ERDE = A.ufer || ERDE0;
  for (const [x, y, u, rand] of l) {
    let c; if (A.leere) c = leere(x, y, u, f); else if (u < 5) c = ton(ERDE, .75 - u * .17 + (rausch(x / 3, y / 2, 7) - .5) * .5, x, y); else if (u === 5) c = WASSER[4];
    else if (rand) c = (x + y + f) % 8 < 4 ? WASSER[4] : WASSER[3];
    else { const w = Math.sin(x * .16 + Math.sin(y * .5 + p) * 1.6 + p) + Math.sin(y * .95 + x * .05 - p); c = w > 1.72 ? WASSER[5] : w > 1.35 ? WASSER[4] : ton(WASSER, .3 + (u < 9 ? -.12 : 0) + w * .07, x, y, .5); }
    b.set(x - X, y - Y, c);
  }
  return b.leinwand();
}
const BLATT = [rampe('#142820 #1c3c28 #2c5830 #447838 #689c40 #9cc454'), rampe('#1c2c18 #2c4420 #44602c #648034 #8ca440 #c0cc60')];
function baum(nr, R = BLATT[nr % 3 === 2 ? 1 : 0], S = rampe('#2c1c1c #483028 #6c4834 #94684c')) {
  const r = zufall(nr * 77 + 5), b = new Bild(40, 46), ku = [];
  b.fuell(15, 32, 10, 12, (x, y) => { const w = y > 41 ? 4.6 : 2.8; if (Math.abs(x - 19.5) > w) return; return ton(S, .75 - (x - 16) / 9 + (h2(x, y >> 2, nr) - .5) * .4, x, y); });
  for (let i = 0; i < 17; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 11; ku.push([20 + Math.cos(a) * d * 1.08, 19 + Math.sin(a) * d, 5 + r() * 2.6]); } ku.push([20, 9, 6], [11, 20, 6], [29, 20, 6], [20, 28, 6]); ku.sort((p, q) => p[1] - q[1]);
  for (const [cx, cy, q] of ku) b.fuell(Math.floor(cx - q - 1), Math.floor(cy - q - 1), 18, 18, (x, y) => {
    const u = (x + .5 - cx) / q, v = (y + .5 - cy) / q, e = Math.hypot(u, v) + (h2(x, y, nr) - .5) * .22; if (e > 1) return;
    const licht = .46 - u * .24 - v * .34 - (cx - 20) * .012 - (cy - 19) * .015 + (h2(x >> 1, y, nr + 3) - .5) * .34; return ton(R, e > .87 && v > -.2 ? licht - .24 : licht, x, y, .35); });
  return b.rand(hex('#101c1c'));
}
function busch(nr, R = BLATT[nr & 1], bl = nr < 2) {
  const b = new Bild(24, 20), r = zufall(nr + 900), ku = [[7, 12, 5], [16.5, 12, 5.2], [12, 8.5, 5.6], [12, 13.5, 5]];
  for (const [cx, cy, q] of ku) b.fuell(0, 0, 24, 20, (x, y) => { const u = (x + .5 - cx) / q, v = (y + .5 - cy) / q, e = Math.hypot(u, v) + (h2(x, y, nr + 40) - .5) * .25; if (e > 1) return; return ton(R, .46 - u * .22 - v * .34 + (h2(x >> 1, y, nr) - .5) * .36 - (e > .85 && v > 0 ? .2 : 0), x, y, .35); });
  if (bl) for (let i = 0; i < 7; i++) { const x = 4 + r() * 15 | 0, y = 5 + r() * 9 | 0, f = nr ? ['#fcd8e0', '#e07890'] : ['#f8f4ec', '#f0c040']; if (b.get(x, y) !== LEER) { b.set(x, y, hex(f[0])); b.set(x + 1, y, hex(f[1])); } }
  return b.rand(hex('#101c1c'));
}
// Fachwerkhaus mit Schindeldach: n Kacheln breit, 5 tief, Tür in Spalte t. zeichen(i, j) malt das Hängeschild
function haus(n, t, dachfarbe, zeichen) {
  const L = n * 16, BR = L + 12, TX = t * 16 - 1, b = new Bild(BR, 100), X = 6, wy = 64, D = rampe(dachfarbe), MX = BR / 2 - .5, P = rampe('#847064 #b0987c #d4bc94 #ecdcb4 #f8f0d4'), H = rampe('#2c1a1a #4c2e24 #704830 #94683f'), o = hex('#201418');
  b.fuell(X, wy - 4, L, 36, (x, y) => { // Wand
    const i = x - X, j = y - wy; if (j > 26) return ton(STEIN, .3 + h2(Math.floor((i + (j > 29 ? 4 : 0)) / 8), j > 29 ? 1 : 0, 4) * .3 + (j === 27 || j === 30 ? .2 : 0) - ((i + (j > 29 ? 4 : 0)) % 8 === 7 ? .35 : 0), x, y, .2);
    const balken = i < 4 || i > L - 5 || j > 23 || [28, TX - 3, TX + 18, TX + 34].some(q => i >= q && i < q + 3) || (i < 28 && i > 3 && Math.abs((j + 2) * .9 - (27 - i)) < 1.6 && j > 14) || (i > L - 28 && Math.abs((j + 2) * .9 - (i - L + 28)) < 1.6 && j > 14);
    if (balken) return ton(H, .55 - i / 400 + (h2(x >> 2, y, 2) - .5) * .5 + (j === 24 ? .3 : 0), x, y, .4);
    return ton(P, .84 - i / 380 - Math.max(0, 9 - j) * .085 + (rausch(x / 4, y / 4, 6) - .5) * .25, x, y, .5); });
  const fenster = (fx, fy) => { b.fuell(fx - 5, fy, 24, 14, (x, y) => { const i = x - fx, j = y - fy; if (i < -1 || i > 14) { if (i < -5 || i > 18) return; return ton(rampe('#1c3c34 #2c5c48 #44806c'), (j % 3 === 0 ? .1 : .7) - (i > 0 ? .2 : 0), x, y, .2); } if (i === -1 || i === 14 || j === 0 || j === 13 || i === 6 || i === 7 || j === 6) return H[i === -1 || j === 0 ? 2 : 1]; return ton(rampe('#b86830 #e8a040 #fcd070 #fff4b8'), .95 - j / 18 - Math.abs(i - 6.5) / 24, x, y, .6); });
    b.fuell(fx - 3, fy + 13, 20, 5, (x, y) => { const j = y - fy - 13; if (j > 2) return H[2 - (j > 3)]; const z = h2(x >> 1, j, 8); return z < .3 ? hex('#e85868') : z < .45 ? hex('#fcd8d0') : GRAS[1 + (z * 3 | 0)]; }); };
  fenster(X + 9, wy + 4); fenster(X + L - 22, wy + 4); if (TX > 60) fenster(X + 38, wy + 4);
  // Tür
  b.fuell(X + TX, wy + 3, 18, 29, (x, y) => { const i = x - X - TX, j = y - wy - 3, bo = Math.hypot(i - 8.5, Math.max(0, 8.5 - j)); if (j < 9 && bo > 9.2) return; if ((j < 9 && bo > 7) || i < 2 || i > 15) return ton(STEIN, .7 - i / 40 - (j % 6 === 5 ? .35 : 0), x, y, .3); if (i === 13 && j > 15 && j < 18) return hex('#fcd860'); if (j === 11 || j === 23) return hex('#48485c'); return ton(H, .72 - (i % 4 === 1 ? .5 : 0) - i / 50, x, y, .3); });
  // Dach
  const dach = (x, y) => { const j = y - 6, e = Math.max(0, 12 - j * .27); return j >= 0 && j < 60 && x >= e && x < BR - e; };
  b.fuell(0, 4, BR, 64, (x, y) => { if (!dach(x, y)) return; const j = y - 6, z = Math.floor(j / 7), k = j % 7, i = (x + (z & 1 ? 4 : 0)) % 8, id = Math.floor((x + (z & 1 ? 4 : 0)) / 8);
    if (j < 4) return ton(D, j === 0 ? 1 : j === 3 ? .15 : .75, x, y, .2); if (!dach(x - 3, y)) return D[4]; if (!dach(x + 3, y)) return D[1]; if (j > 57) return j === 59 ? o : H[2];
    if (i === 0 || (k === 6 && (i < 2 || i > 6))) return D[0]; const g = .66 - j / 190 - x / 420 + (h2(id, z, 3) - .5) * .22; return ton(D, k === 0 ? g - .34 : k === 6 ? g + .16 : k < 2 ? g - .12 : g, x, y, .35); });
  // Gaube
  b.fuell(Math.floor(MX) - 17, 20, 36, 36, (x, y) => { const i = Math.abs(x - MX), j = y - 20, d = i * .85; if (j < d || i > 17) return; if (j < d + 5) return ton(D, j < d + 1 ? 1 : .75 - (x > MX ? .3 : 0) - (j > d + 3.5 ? .4 : 0), x, y, .3); if (i > 12 || j > 33) return; if (i > 10.5 || j > 31) return H[x < MX ? 2 : 1]; if (i < 6.5 && j > 14 && j < 29) return i > 5 || j === 15 || j === 28 || i < 1 || j === 21 ? H[1] : ton(rampe('#b86830 #e8a040 #fcd070 #fff4b8'), 1 - j / 40, x, y, .6); return ton(P, .8 - (j < d + 8 ? .35 : 0) - (x > MX ? .1 : 0), x, y, .4); });
  // Kamin
  b.fuell(BR - 32, 0, 13, 22, (x, y) => { const i = x - BR + 32; if (y < 4) return ton(STEIN, .85 - i / 16, x, y, .2); if (i < 1 || i > 11) return; return ton(rampe('#50342c #7c5040 #a47058 #c8987c'), (y % 4 === 3 || (i + (y >> 2 & 1) * 3) % 6 === 0 ? .15 : .8) - i / 22, x, y, .2); });
  // Hängeschild mit Klick-Münze
  b.fuell(X + TX + 20, wy + 5, 13, 14, (x, y) => { const i = x - X - TX - 20, j = y - wy - 5; if (j < 3) return j === 0 ? hex('#38344a') : i === 2 || i === 10 ? hex('#38344a') : undefined; if (i === 0 || i === 12 || j === 3 || j === 13) return H[0]; return zeichen(i, j) ?? H[2 + (j < 6)]; });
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
    const links = Math.hypot(i - 19, (j - 48) * 2.1), rechts = Math.hypot(i - 46, (j - 48) * 2.1), w = Math.min(links, rechts), ring = Math.sin(w * .95 - t * .19635); if (w < 3.5) return (i + j + (t >> 2)) & 1 ? WASSER[5] : WASSER[4]; return ring > .82 ? WASSER[4] : ton(WASSER, .42 + ring * .08 - (j - 40) * .006, i, j, .6); });
  for (const [i, j, k] of [[24, 53, 0], [29, 54, 3], [37, 53, 5], [41, 52, 2], [33, 52, 7]]) { b.set(X + i, Y + j, hex((t >> 3) % 4 === k % 4 ? '#fffce0' : '#f0c040')); b.set(X + i + 1, Y + j, hex('#a87830')); }
  for (const s of [-1, 1]) for (let q = 0; q < 26; q++) { // Fall aus der Schale ins Becken
    const u = q / 25, x = cx - .5 + s * (13.5 + Math.sqrt(u) * 1.8), y = 24 + u * 24; for (let n = 0; n < 4; n++) { const z = (q - (t >> 1) + n * 5 + 400) % 8; b.set(X + x + s * (n - 2), Y + y + (n === 0 || n === 3 ? 1 : 0), z < 3 ? WASSER[5] : z < 6 ? WASSER[4] : WASSER[3]); } }
  for (const s of [-1, 1]) for (let q = 0; q < 9; q++) { const x = cx - .5 + s * (3 + q * .75), y = 16 + q * q * .1 ; b.set(X + x, Y + y, (q + (t >> 2)) % 4 ? WASSER[4] : WASSER[5]); }
  for (let n = 0; n < 6; n++) { const p = (t * 1.375 + n * 9) % 22, s = n & 1 ? 1 : -1; if (p < 14) b.set(X + 32 + s * (14 + (n % 3 - 1) * 2) + s * p * .28, Y + 47 - Math.sin(p / 14 * 3.14) * 5, WASSER[5]); }
}
function schild() { const b = new Bild(20, 22), H = rampe('#2c1a1a #54342a #805438 #a87c50 #d0a870'); b.fuell(8, 12, 4, 9, (x, y) => H[x < 9 ? 3 : x < 11 ? 2 : 1]); b.fuell(1, 2, 18, 12, (x, y) => (x === 1 || x === 18) && (y === 2 || y === 13) ? undefined : y === 2 || x === 1 ? H[4] : y === 13 || x === 18 ? H[1] : (y === 5 || y === 8 || y === 11) && x > 3 && x < 16 - (y === 8 ? 3 : 0) ? H[0] : ton(H, .66 + (h2(x >> 2, y, 1) - .5) * .3, x, y, .4)); return b.rand(hex('#1c1216')); }
// Speicherpunkt „Marke“: schwebendes Lesezeichen
function marke() { const b = new Bild(16, 22), R = rampe('#20388c #3460c8 #5c94f0 #a8d4fc #f0fcff'); b.fuell(2, 1, 12, 19, (x, y) => { const i = x - 2, j = y - 1; if (j > 13 + Math.abs(i - 5.5) * .85) return; return i === 0 || j === 0 ? R[4] : i === 11 ? R[0] : (j > 3 && j < 8 && Math.abs(i - 5.5) < 1) || (j > 4 && j < 7 && Math.abs(i - 5.5) < 3) ? R[4] : ton(R, .72 - i / 22 - j / 40, x, y, .5); }); return b.rand(hex('#101838')); }
// Turm der Suchfunktion: rund, 5 Kacheln breit, 7 tief, Tür in Spalte 2, oben ein Kegeldach mit Lupe
function turm() {
  const b = new Bild(92, 172), D = rampe('#1c2448 #2c3c74 #44609c #6488c0 #8cb4dc #c8e4f4'), S = STEIN, m = 45.5, uy = 166;
  const wand = (x0, w, y0, y1, bo) => b.fuell(0, 0, 92, 172, (x, y) => { const u = (x - m) / w, kr = Math.sqrt(Math.max(0, 1 - u * u)) * bo; if (Math.abs(u) > 1 || y < y0 || y > y1 + kr - bo) return; const a = Math.asin(u), z = Math.floor((y - kr) / 8), f = ((a * w / 13 + z * .5 + 40) % 1), k = ((y - kr) % 8 + 8) % 8; return ton(S, (k < 1 || f < .07 ? .16 : k < 2 ? .72 : .56) - a * .3 + (h2(Math.floor(a * w / 13 + z * .5 + 40), z, 7) - .5) * .2, x, y, .4); });
  wand(m, 40, 74, uy, 5); wand(m, 43, 154, uy, 5); wand(m, 43, 72, 80, 4);
  b.fuell(0, 6, 92, 72, (x, y) => { const j = y - 12, w = 2 + j * .72 + (j > 48 ? (j - 48) * .5 : 0), u = (x - m) / w; if (j < 0 || Math.abs(u) > 1 || y > 70 + Math.sqrt(1 - u * u) * 6) return; const kr = Math.sqrt(1 - u * u) * 5, z = Math.floor((y - kr) / 6), k = ((y - kr) % 6 + 6) % 6, f = ((Math.asin(u) * w / 7 + z * .5 + 40) % 1); return ton(D, (k < 1 || f < .1 ? .1 : .6) - u * .3 + (h2(Math.floor(Math.asin(u) * w / 7 + z * .5 + 40), z, 2) - .5) * .2 + (k > 4 ? .12 : 0), x, y, .35); });
  b.fuell(38, 0, 18, 18, (x, y) => { const r = Math.hypot(x - 45, y - 6); if (r < 5.6) return r > 4 ? hex('#f0c040') : hex(x + y < 50 ? '#e8fcfc' : '#84c4e4'); if (x - y > 38 && x - y < 42 && y > 8 && y < 15) return hex('#a87020'); });
  for (const [X, Y] of [[45, 92], [24, 112], [66, 112]]) b.fuell(X - 5, Y - 8, 11, 18, (x, y) => { const i = x - X, j = y - Y; if (j < -3 && Math.hypot(i, j + 3) > 5.2) return; if (Math.abs(i) > 3 || j > 7 || (j < -3 && Math.hypot(i, j + 3) > 3.8)) return S[i < 0 || j > 7 ? 5 : 1]; return i === 0 || j === 0 ? hex('#4c2e24') : ton(rampe('#b86830 #e8a040 #fcd070 #fff4b8'), .9 - j / 20, x, y, .6); });
  b.fuell(35, 136, 22, 32, (x, y) => { const i = x - 45.5, j = y - 146, r = Math.hypot(i, Math.min(0, j)); if (r > 10) return; if (r > 7.5) return ton(S, .8 - i / 30 - (j % 6 === 5 ? .3 : 0), x, y, .3); if (j === 0 || j === 12) return hex('#48485c'); return ton(rampe('#2c1a1a #4c2e24 #704830 #94683f'), .7 - (Math.floor(i + 20) % 4 === 1 ? .5 : 0) - i / 40, x, y, .3); });
  b.fuell(2, 120, 8, 46, (x, y) => rausch(x / 3, y / 5, 4) > .42 ? GRAS[1 + (h2(x, y, 2) * 3 | 0)] : undefined); return b.rand(hex('#201418'));
}
const DACH = { dach: '#481c24 #702c2c #9c4434 #c06444 #dc8c5c #f0b880', dachb: '#1c2448 #2c3c74 #44609c #6488c0 #8cb4dc #c8e4f4', dachg: '#14302c #204c3c #34704c #549464 #80b880 #b8dca4' };
const ZEICHEN = { // Hängeschilder: Formular, Klick-Münze, Maßkrug
  dachb: (i, j) => i > 2 && i < 10 && j > 4 && j < 12 ? hex((j === 6 || j === 8 || j === 10) && i > 3 && i < 9 ? '#5c6c98' : '#f8f4ec') : undefined,
  dach: (i, j) => { const r = Math.hypot(i - 6, j - 8); return r < 3.6 ? hex(r > 2.6 ? '#b07828' : i < 6 ? '#fff0a0' : '#f0c040') : undefined; },
  dachg: (i, j) => i > 2 && i < 8 && j > 4 && j < 12 ? hex(j < 7 ? '#fcfcfc' : i < 4 ? '#fce890' : '#e8a830') : (i === 9 && j > 6 && j < 10) || (i === 8 && (j === 6 || j === 10)) ? hex('#d8d4d8') : undefined };
/* ---------- Gegenstände: { c, dx, dy } relativ zur Kachel ---------- */
const HOLZ = rampe('#2c1a1a #4c2e24 #704830 #98683c #c49458 #e4c088'), ding = {};
const merke = (n, f) => ding[n] || (ding[n] = f());
const kiste = auf => { const b = new Bild(20, 20), M = rampe('#7c5018 #b88028 #f0c848 #fcf0a0'); b.fuell(1, 2, 18, 17, (x, y) => { if (auf && y < 9) return y < 3 || x < 2 || x > 17 ? HOLZ[3] : y < 7 ? hex('#1c1218') : HOLZ[1]; if (!auf && y < 9) return (y === 2 && (x < 3 || x > 16)) ? undefined : x === 4 || x === 15 ? M[2] : ton(HOLZ, .8 - (y - 2) * .06 - x / 60, x, y, .4); if (y === 9) return HOLZ[0]; if (x === 4 || x === 15 || x === 1 || x === 18 || y === 18) return M[y === 18 ? 0 : x < 10 ? 2 : 1]; if (!auf && Math.abs(x - 9.5) < 2 && y < 14) return M[y < 11 ? 3 : 2]; return ton(HOLZ, .56 - x / 60 - (y % 4 === 1 ? .25 : 0), x, y, .3); }); return b.rand(hex('#1c1216')); };
const tor = (offen, f) => { const b = new Bild(34, 42), S = STEIN, B = rampe(offen ? '#143474 #2060ac #40a0dc #90e0fc #f0ffff' : '#40101c #7c1c28 #c03c38 #f08058 #fcd8a0'); b.fuell(1, 1, 32, 40, (x, y) => { const d = Math.hypot(x - 16.5, Math.min(0, y - 17)); if (d > 15.4) return; if (d > 10.4) { const a = y < 17 ? Math.atan2(y - 17, x - 16.5) * 4 : y / 6 + (x > 16 ? .5 : 0), k = ((a % 1) + 1) % 1; return ton(S, k < .12 ? .15 : .78 - x / 60 + (h2(Math.floor(a), x > 16 ? 1 : 0, 3) - .5) * .2 - (d < 11.4 ? .25 : 0), x, y, .3); } if (y > 38) return S[2]; const w = Math.atan2((y - 21) * .8, x - 16.5), r = Math.hypot(x - 16.5, (y - 21) * .8); return ton(B, .52 + Math.sin(w * 2 + r * .55 - f / 8 * 6.2832) * .32 + (r < 3 ? .3 : 0) - r / 40, x, y, .7); }); return b.rand(hex('#1c1826')); };
const zettel = () => { const b = new Bild(18, 26); b.fuell(8, 14, 3, 11, (x) => HOLZ[x < 9 ? 3 : 1]); b.fuell(1, 1, 16, 15, (x, y) => x === 1 || y === 1 ? HOLZ[4] : x === 16 || y === 15 ? HOLZ[1] : x > 3 && x < 14 && y > 2 && y < 14 ? hex([5, 7, 9, 11].includes(y) && x > 4 && x < 13 - (y === 9 ? 3 : 0) ? '#6478a0' : '#f8f4ec') : HOLZ[2]); b.set(8, 2, hex('#e04840')); b.set(9, 2, hex('#e04840')); return b.rand(hex('#1c1216')); };
const poster = () => { const b = new Bild(18, 30); b.fuell(8, 20, 3, 9, x => HOLZ[x < 9 ? 3 : 1]); b.fuell(1, 1, 16, 21, (x, y) => { if (x === 1 || x === 16 || y === 1 || y === 21) return hex('#c8bca8'); if (y < 5) return hex('#c83434'); const d = Math.hypot(x - 8.5, y - 10.5); if (y > 14) return y < 19 ? hex(Math.abs(x - 8.5) < 5 ? '#242434' : '#e8dcc8') : hex('#c83434'); return d < 3.6 ? hex(y < 9 ? '#5c3c2c' : '#ecb890') : hex('#e8dcc8'); }); return b.rand(hex('#1c1216')); };
const wolke = f => { const b = new Bild(48, 46), W = rampe('#282840 #404060 #646488 #9494b4 #c8c8dc'); for (const [X, Y, r] of [[12, 16, 9], [23, 11, 10], [35, 16, 9], [24, 19, 10], [17, 21, 7], [32, 21, 7]]) b.fuell(0, 0, 48, 32, (x, y) => { const u = (x - X) / r, v = (y - Y) / r; if (u * u + v * v > 1) return; return ton(W, .6 - u * .2 - v * .5, x, y, .5); }); if (f % 4 === 1) for (let i = 0; i < 16; i++) { const x = 25 - (i < 7 ? i * .6 : i < 9 ? 4 - (i - 6) * 2.4 : (i - 4) * .6 - 2); b.set(x, 27 + i, hex('#fff4a0')); b.set(x + 1, 27 + i, hex('#f8d040')); } return b.rand(hex('#141424')); };
const fernseher = f => { const b = new Bild(38, 32); b.fuell(1, 1, 36, 24, (x, y) => { if (x < 3 || x > 34 || y < 3 || y > 22) return hex(y === 1 || x === 1 ? '#585870' : '#20202c'); const d = Math.hypot((x - 19) * .9, y - 24), a = Math.atan2(24 - y, x - 19); if (d < 5) return hex('#2050b0'); if (d < 19 && a > .3 && a < 2.84) return Math.abs(((a * 5 + f * .12) % 1) - .5) < .22 && d > 10 && d < 16 ? hex(d > 12 && d < 14 ? '#2840a0' : '#f0d050') : hex((d | 0) % 3 ? '#28a478' : '#50d0a0'); return hex('#181c3c'); }); b.fuell(10, 25, 18, 5, (x, y) => hex(y > 27 ? '#38384a' : x > 15 && x < 22 ? '#484858' : '#181820')); return b.rand(hex('#0c0c14')); };
// Zeichnet e mit neuer Grafik; false = noch keine vorhanden
function ding32(e, x, y, m) {
  const f = (G.tick >> 3) & 7, z = (n, fn, dx, dy) => { cx.drawImage(merke(n, () => fn().leinwand()), x + dx, y + dy); return true; }, sch = () => { cx.globalAlpha = .34; cx.drawImage(schattenB(), x, y + 9); cx.globalAlpha = 1; };
  if (e.k === 'chest') { sch(); const a = !!S.f['t_' + m.id + e.id]; return z('kiste' + a, () => kiste(a), -2, -5); }
  if (e.k === 'save' || (e.art === 'marke' && e.act !== 'rast')) { cx.globalAlpha = .3; cx.drawImage(schattenB(), x + 2, y + 10, 14, 6); cx.globalAlpha = 1; const h = Math.round(Math.sin(G.tick / 22) * 2); for (let i = 0; i < 4; i++) { const p = (G.tick / 2 + i * 13) % 40; if (p < 26) rect(Math.round(x + 8 + Math.sin(i * 2.4 + p / 9) * 9), Math.round(y + 12 - p), 1, 1, i & 1 ? '#f0fcff' : '#84c4fc'); } return z('marke', marke, 0, h - 10); }
  if (e.act === 'rast') return z('bett', bett, -1, -18);
  if (e.k === 'sign') { sch(); return z('schild', schild, -2, -7); }
  if (e.k === 'link' && e.door) { if (m.d.room) return z('ausgang', ausgang, -4, -2); return !!NEU[m.id]; }
  if (e.k === 'link' && !e.art) { const o = linkOpen(e) === true; return z('tor' + o + f, () => tor(o, f), -9, -26); }
  if (e.k === 'poster' || e.art === 'poster') { sch(); return z('poster', poster, -1, -14); }
  if (e.art === 'thread') { sch(); return z('zettel', zettel, -1, -11); }
  if (e.art === 'wolke') { const h = Math.round(Math.sin(G.tick / 25) * 2); return z('wolke' + (f & 3), () => wolke(f & 3), -16, -28 + h); }
  if (e.id === 'tvobj') return z('tv' + f, () => fernseher(f), -11, -17);
  if (e.art === 'brunnen' && NEU[m.id]) { const n = (G.tick >> 1) & 15; return z('brunnen' + n, () => { const b = brunnen(); sprudel(b, 0, 0, n * 2); return b; }, BRUNNEN_DX, BRUNNEN_DY); }
  return false;
}
/* ---------- Karten in neuer Grafik ---------- */
const NEU = {}; for (const k of ['start', 'buero', 'laden', 'gasthaus', 'turm', 'dschungel', 'urwald', 'wueste', 'friedhof', 'sumpf', 'offtopic', 'kultur', 'bots', 'relaunch', 'faden', 'arena_slap', 'arena_flo', 'arena_levi', 'arena_rocco', 'arena_sui']) NEU[k] = 1; // noch alt: Politik-Forum (3D)
const STARTHIND = { baum: { n: 7, f: baum, h: 1, z: 1, s: [17, 7], dx: -14, dy: -31 }, farn: { n: 4, f: busch, s: [11, 4], dx: -4, dy: -3 } };
const BRUNNEN_DX = -25, BRUNNEN_DY = -53, STK = 80;                  // Brunnenbecken deckt die drei Kacheln der unteren Reihe
const Welt32 = {
  hat: m => !!NEU[m.id],
  plan(m) { // Kacheln in Zeichen übersetzen, einmal je Karte
    if (m.k32) return m.k32; const d = m.d, A = GEB[m.id], hind = A ? A.hind : STARTHIND, klein = A ? A.klein : 'farn', z = m.g.map((g, i) => { const o = m.o[i]; return o === 'wasser' ? '~' : o && hind[o] ? (hind[o].h ? 't' : 'f') : o && A && A.wand ? 'W' : o ? 'H' : g === d.path ? '#' : m.dc[i] ? ',' : '.'; });
    for (const h of d.houses || []) { const i = (h.y + h.h) * m.w + h.x + h.door; if (z[i] !== '~') z[i] = '#'; }
    // Bäume sind höher als eine Kachel. Wo sie Türen, Schilder oder Figuren verdecken würden, steht auf demselben gesperrten Feld etwas Niedriges.
    const p = m.o.map(o => hind[o] ? o : null); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (z[y * m.w + x] === 't' && (m.ents.some(e => Math.abs(e.x - x) < 2 && y > e.y && y - e.y < 3) || (d.houses || []).some(h => x >= h.x - 1 && x <= h.x + h.w && y >= h.y + h.h && y < h.y + h.h + 2))) p[y * m.w + x] = A && A.alias && A.alias[klein] || klein;
    const br = m.ents.find(e => e.art === 'brunnen'); return m.k32 = { z, p, A, hind, dc: m.dc, w: m.w, h: m.h, id: m.id, br: br && [br.x * T + 8, br.y * T - 7], st: {}, houses: d.houses || [] };
  },
  setze(k, x, y) { K = k; KX = x; KY = y; BRX = k.br ? k.br[0] : 0; BRY = k.br ? k.br[1] : -1e6; },
  stueck(k, a, b) {
    const key = a + ',' + b; if (k.st[key]) return k.st[key]; const X = a * STK, Y = b * STK, g = new Bild(STK, STK); this.setze(k, X, Y); boden(g);
    if (k.br) g.schatten(BRX - X + 5, BRY - Y + 11, 35, 15);
    for (const h of k.houses) g.fuell(h.x * T - X, (h.y + h.h) * T - Y, h.w * T + 10, 7, (x, y) => { const c = g.get(x, y); return c === LEER ? undefined : mal(c, .58, .62, .74); });
    for (let y = Math.floor(Y / T) - 2; y <= (Y + STK) / T + 1; y++) for (let x = Math.floor(X / T) - 2; x <= (X + STK) / T + 1; x++) { const o = k.hind[this.pfl(k, x, y)]; if (o) g.schatten(x * T - X + (o.h ? 12 : 10), y * T - Y + (o.h ? 13 : 14), ...o.s, o.h ? .68 : .62); }
    return k.st[key] = { c: g.leinwand(), X, Y, l: teich(g), w: [] };
  },
  pfl: (k, x, y) => x < 0 || y < 0 || x >= k.w || y >= k.h ? '' : k.p[y * k.w + x],
  zeichne(m, ox, oy, L, hx, hy) {
    if (m.d.room) return raumZeichne(m, ox, oy, L); const k = this.plan(m), f = (G.tick >> 3) & 7, blass = (x, y, w, h) => hx + 14 > x && hx + 2 < x + w && hy + 12 > y && hy - 18 < y + h;
    const a0 = Math.max(0, Math.floor(ox / STK)), a1 = Math.min(Math.ceil(m.w * T / STK) - 1, Math.floor((ox + W - 1) / STK)), b0 = Math.max(0, Math.floor(oy / STK)), b1 = Math.min(Math.ceil(m.h * T / STK) - 1, Math.floor((oy + H - 1) / STK));
    for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const s = this.stueck(k, a, b); cx.drawImage(s.c, s.X - ox, s.Y - oy); if (s.l.length) { if (!s.w[f]) { this.setze(k, s.X, s.Y); s.w[f] = welle(s.l, s.X, s.Y, STK, STK, f); } cx.drawImage(s.w[f], s.X - ox, s.Y - oy); } }
    if (G.tick % 3 === 0) aussen: for (let b = Math.max(0, b0 - 1); b <= Math.min(Math.ceil(m.h * T / STK) - 1, b1 + 1); b++) for (let a = Math.max(0, a0 - 1); a <= Math.min(Math.ceil(m.w * T / STK) - 1, a1 + 1); a++) { const s = k.st[a + ',' + b]; if (!s) { this.stueck(k, a, b); break aussen; } if (s.l.length) for (let i = 0; i < 8; i++) if (!s.w[i]) { this.setze(k, s.X, s.Y); s.w[i] = welle(s.l, s.X, s.Y, STK, STK, i); break aussen; } } // Nachbarn und Wellen vorab, höchstens ein Bild alle 3 Takte
    for (let y = Math.floor(oy / T) - 1; y <= (oy + H) / T + 2; y++) for (let x = Math.floor(ox / T) - 1; x <= (ox + W) / T + 1; x++) { const o = this.pfl(k, x, y), H1 = k.hind[o]; if (!H1) continue; const v = Math.floor(h2(x, y, 60) * H1.n), X = x * T, Y = y * T, B1 = merke('hind' + k.id + o + v, () => { const b = H1.f(v); return { c: b.leinwand(), w: b.w, h: b.h }; });
      const px = X + (H1.dx ?? 8 - (B1.w >> 1)) + (H1.z ? Math.floor(h2(x, y, 61) * 5) - (H1.dx ? 0 : 2) : 0), py = Y + (H1.dy ?? 17 - B1.h) + (H1.z ? Math.floor(h2(x, y, 62) * 4) - (H1.dy ? 0 : 3) : 0), durch = H1.h && Y > hy + 2 && blass(px + B1.w * .17, py + 4, B1.w * .66, B1.h - 18);
      L.push({ y: Y, d: () => { if (durch) cx.globalAlpha = .45; cx.drawImage(B1.c, px - ox, py - oy); cx.globalAlpha = 1; } }); }
    for (const h of k.houses) { const t = h.h === 7, X = h.x * T - 6 - ox, Y = (h.y + h.h) * T - (t ? 170 : 97) - oy, n = 'haus' + h.roof + h.w + h.h, durch = hy < (h.y + h.h - 1) * T && blass(X + ox + 8, Y + oy + 4, h.w * T - 6, 60);
      if (X > W || Y > H || X + h.w * T + 12 < 0 || Y + 175 < 0) continue;
      L.push({ y: (h.y + h.h - 1) * T, d: () => { if (durch) cx.globalAlpha = .5; cx.drawImage(merke(n, () => (t ? turm() : haus(h.w, h.door, DACH[h.roof], ZEICHEN[h.roof])).leinwand()), X, Y); cx.globalAlpha = 1; if (!t) for (let i = 0; i < 4; i++) { const p = (G.tick / 3 + i * 14) % 56, s = p >> 3; cx.drawImage(merke('rauch' + s, () => rauch(s).leinwand()), Math.round(X + h.w * T - 14 + p * .35 + Math.sin(p / 8 + i) * 2 - 8), Math.round(Y - 1 - p * .5 - 8)); } } }); }
  },
  licht(m, ox, oy) { cx.save(); if (m.d.room) { cx.beginPath(); cx.rect(-ox, -oy - WANDH, m.w * T, m.h * T + WANDH); cx.clip(); } const n = m.d.room ? 'lichtRaum' : 'licht' + m.id, F = GEB[m.id] ? GEB[m.id].licht : ['rgba(255,214,140,.20)', 'rgba(255,200,140,.05)', 'rgba(40,30,90,.24)']; cx.drawImage(merke(n, () => { const c = mk(W, H), q = c.getContext('2d'); let g; if (m.d.room) { g = q.createRadialGradient(150, 96, 40, 160, 120, 210); g.addColorStop(0, 'rgba(255,220,150,.16)'); g.addColorStop(.55, 'rgba(255,190,120,.03)'); g.addColorStop(1, 'rgba(16,8,40,.5)'); } else { g = q.createLinearGradient(0, 0, W, H); g.addColorStop(0, F[0]); g.addColorStop(.45, F[1]); g.addColorStop(1, F[2]); } q.fillStyle = g; q.fillRect(0, 0, W, H); return c; }), 0, 0); cx.restore(); }
};
const rauch = s => new Bild(16, 16).fuell(0, 0, 16, 16, (x, y) => { const R = 2 + s * .7; if (Math.hypot(x - 8, y - 8) > R || BAYER[(y & 3) * 4 + (x & 3)] / 16 < s / 7.5) return; return hex(x + y < 16 ? '#e8e4ec' : '#b8b4c8'); });
// Questzeichen: Sprechblase mit Ausrufezeichen, gelb für die Hauptquest, blau für Nebenquests
const zielblase = haupt => new Bild(12, 14).fuell(1, 1, 10, 9, (x, y) => (x === 1 || x === 10) && (y === 1 || y === 9) ? undefined : (x === 5 || x === 6) && y > 1 && y < 9 && y !== 6 ? hex('#282038') : y > 7 ? hex(haupt ? '#e0a830' : '#58a8d0') : hex(haupt ? '#ffe070' : '#98e0f8')).fuell(5, 10, 2, 2, () => hex(haupt ? '#e0a830' : '#58a8d0')).rand(hex('#181828'));
