'use strict';
// Werkzeugkasten: Pixelpuffer, Farbrampen, Dithering, Rauschen. Alle Farben werden auf 15 Bit gerundet (wie SNES/PS1).
const LEER = -1;
const hex = s => { const n = parseInt(s.slice(1), 16); return q15(n >> 16, n >> 8 & 255, n & 255); };
const q15 = (r, g, b) => { const f = v => { v = Math.max(0, Math.min(31, Math.round(v / 255 * 31))); return v << 3 | v >> 2; }; return f(r) << 16 | f(g) << 8 | f(b); };
const rampe = s => s.split(' ').map(hex);
const mal = (c, r, g = r, b = r) => q15((c >> 16) * r, (c >> 8 & 255) * g, (c & 255) * b);
const misch = (a, b, t) => q15((a >> 16) * (1 - t) + (b >> 16) * t, (a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t, (a & 255) * (1 - t) + (b & 255) * t);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Helligkeit 0..1 -> Farbe aus der Rampe (dunkel nach hell)
const ton = (r, v, x, y, d = .5) => { const i = v * (r.length - 1) + ((BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16 - .5) * d; return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))]; };
const zufall = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const h2 = (x, y, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rausch = (x, y, s = 0) => { const X = Math.floor(x), Y = Math.floor(y), k = t => t * t * (3 - 2 * t), f = k(x - X), g = k(y - Y); return (h2(X, Y, s) * (1 - f) + h2(X + 1, Y, s) * f) * (1 - g) + (h2(X, Y + 1, s) * (1 - f) + h2(X + 1, Y + 1, s) * f) * g; };
class Bild {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Int32Array(w * h).fill(LEER); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : LEER; }
  // fn(x, y) liefert Farbe oder undefined (Pixel bleibt)
  fuell(x0, y0, w, h, fn) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { const c = fn(x, y); if (c !== undefined) this.set(x, y, c); } return this; }
  rand(c) { const o = this.d.slice(), g = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && o[y * this.w + x] !== LEER; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!g(x, y) && (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1))) this.set(x, y, c); return this; }
  setz(b, X, Y) { for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const c = b.d[y * b.w + x]; if (c !== LEER) this.set(X + x, Y + y, c); } return this; }
  schatten(cx, cy, rx, ry, t = .62) { return this.fuell(Math.floor(cx - rx), Math.floor(cy - ry), Math.ceil(rx * 2) + 1, Math.ceil(ry * 2) + 1, (x, y) => { const c = this.get(x, y); if (c !== LEER && ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) return mal(c, t * .94, t, t * 1.16); }); }
  leinwand() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const q = c.getContext('2d'), i = q.createImageData(this.w, this.h); this.d.forEach((v, k) => { if (v === LEER) return; i.data[k * 4] = v >> 16; i.data[k * 4 + 1] = v >> 8 & 255; i.data[k * 4 + 2] = v & 255; i.data[k * 4 + 3] = 255; }); q.putImageData(i, 0, 0); return c; }
}
// Sprite aus Textzeilen
function raster(zeilen, pal) { const b = new Bild(zeilen[0].length, zeilen.length); zeilen.forEach((z, y) => { if (z.length !== b.w) console.error('Zeile ' + y + ' ist ' + z.length + ' breit statt ' + b.w); [...z].forEach((c, x) => { if (c === '.') return; if (!pal[c]) console.error('Farbe fehlt: ' + c); else b.set(x, y, hex(pal[c])); }); }); return b; }
