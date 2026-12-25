'use strict';
// Kampfeffekte: springende Trefferzahlen, Hiebe und je Schadensart ein eigenes Bild, Heilung, Auflösen besiegter Gegner
const ZAHL = { 0: '.####.##..####..####..####..####..####..##.####.', 1: '..##...###..####....##....##....##....##..######', 2: '.####.##..##....##...##...##...##...##....######', 3: '.####.##..##....##..###.....##....####..##.####.', 4: '...##...###..####.##.##.######...##....##....##.', 5: '########....#####.....##....##....####..##.####.', 6: '.####.##....##....#####.##..####..####..##.####.', 7: '######....##...##....##...##....##....##....##..', 8: '.####.##..####..##.####.##..####..####..##.####.', 9: '.####.##..####..##.#####....##....##...##.###...', '+': '............##....##..############..##....##....' };
const ZTON = { w: '#8c94b8 #c4cce4 #ffffff', O: '#c03810 #f88020 #fff0a0', y: '#b87810 #f8d040 #ffffd0', g: '#4c5468 #8890a0 #c0c4d0', N: '#188030 #50d058 #d8ffc8' };
const ziffer = (z, f) => merke('ziff' + z + f, () => { const R = rampe(ZTON[f]), b = new Bild(8, 10); [...ZAHL[z]].forEach((p, i) => { if (p === '#') b.set(1 + i % 6, 1 + (i / 6 | 0), R[2 - Math.min(2, (i / 6 | 0) / 3 | 0)]); }); return b.rand(hex('#100818')).leinwand(); });
const fx = (dauer, draw) => { const t0 = G.tick; B.fx.push({ t: t0 + dauer, draw: () => { const q = G.tick - t0; if (q >= 0) draw(q, q / dauer); } }); };
// Zahlen hüpfen Ziffer für Ziffer, Wörter steigen auf
function pop(u, t, c) {
  const f = Object.keys(ZTON).find(k => C[k] === c) || 'w', zahl = /^\+?\d+$/.test(t), x = clamp(Math.round(ux(u) - (zahl ? t.length * 7 : tlen(t) * 6) / 2 + rnd(7) - 3), 1, W - tlen(t) * 7 - 2), y = Math.max(26, uy(u) - 14);
  if (zahl) fx(48, q => [...t].forEach((z, i) => { const p = q - i * 2; if (p < 0) return; const h = p < 16 ? Math.sin(p / 16 * Math.PI) * 14 : p < 24 ? Math.sin((p - 16) / 8 * Math.PI) * 4 : 0; cx.drawImage(ziffer(z, f), x + i * 7, Math.round(y + 6 - h)); }));
  else fx(44, q => { const Y = y - Math.min(q >> 1, 12); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) text(t, x + a, Y + b, '#101024', '#101024'); text(t, x, Y, c, c); });
}
// Funken mit Schwerkraft; große Körper bekommen mehr
function burst(u, col) {
  const X = ux(u), Y = uy(u), n = u.big ? 26 : 14, R = { w: ['#ffffff', '#f8e890', '#f09838'], y: ['#ffffff', '#f8dc40', '#f07818'], R: ['#fcb0a0', '#e04838', '#701828'], n: ['#c8f0a0', '#50a040', '#184828'] }[col] || ['#ffffff', C[col] || '#c0c0c0', '#404058'];
  const ps = Array.from({ length: n }, () => { const a = Math.random() * 6.28, v = .8 + Math.random() * 2; return [Math.cos(a) * v, Math.sin(a) * v - 1, 14 + rnd(12), Math.random() < .3 ? 2 : 1]; });
  fx(26, q => { for (const [a, b, l, s] of ps) if (q < l) rect(Math.round(X + a * q), Math.round(Y + b * q + q * q * .07), s, s, R[Math.min(2, q / l * 3 | 0)]); });
}
const stern = (x, y, r, c) => { rect(x - r, y, r * 2 + 1, 1, c); rect(x, y - r, 1, r * 2 + 1, c); if (r > 2) rect(x - 1, y - 1, 3, 3, '#ffffff'); };
const zeichen = (n, z, pal) => merke('fxz' + n, () => raster(z, pal).rand(hex('#100818')).leinwand());
const WIRKUNG = {
  hieb(X, Y, g) { fx(14, q => { const L = 13 * g; for (let i = 0; i < 24 * g; i++) { const p = i / (24 * g), a = q * .16 - p; if (a < 0 || a > .75) continue; const x = Math.round(X + L - p * L * 2), y = Math.round(Y - L + p * L * 2 + Math.sin(p * 3.14) * -5); rect(x, y, 3, 3, '#f0a040'); rect(x + 1, y, 2, 2, '#ffffff'); } }); },
  // Fakt: Lichtsäule mit Paragrafen
  fakt(X, Y, g) { fx(26, (q, p) => { const w = Math.round(Math.sin(p * Math.PI) * 13 * g); cx.globalAlpha = .4; rect(X - w, 24, w * 2, Y + 14 - 24, '#58a8f8'); cx.globalAlpha = .7; rect(X - (w >> 1), 24, w, Y + 14 - 24, '#d0f0ff'); cx.globalAlpha = 1; for (let i = 0; i < 5; i++) { const y = Y + 12 - (q * 2 + i * 13) % 44; if (y > 26) text('§', X - 3 + Math.round(Math.sin(i * 2.3 + q / 6) * 12 * g), y, i & 1 ? '#ffffff' : '#f8dc70'); } }); },
  // Meme: Konfetti und Lachen
  meme(X, Y, g) { const F = ['#f858a8', '#58e0f8', '#f8dc40', '#68e060', '#a878f8'], ps = Array.from({ length: 22 * g }, (_, i) => [(Math.random() - .5) * 3.4 * g, -1.4 - Math.random() * 2, F[i % 5]]); fx(30, q => { for (const [a, b, c] of ps) rect(Math.round(X + a * q), Math.round(Y + b * q + q * q * .09), q + (b * 9 | 0) & 4 ? 2 : 1, 2, c); if (q < 24) text(q >> 2 & 1 ? 'HA' : 'HAHA', X - (q >> 2 & 1 ? 6 : 12), Y - 14 - (q >> 1), '#f8dc40'); }); },
  // Gefühl: Herzen, die zerspringen
  gef(X, Y, g) { const h = zeichen('herz', ['.pp.pp.', 'pwpRRRr', 'pRRRRRr', '.RRRRr.', '..RRr..', '...r...'], { p: '#fcb0c8', w: '#ffffff', R: '#f04878', r: '#981848' }); fx(28, (q, p) => { for (let i = 0; i < 6; i++) { const a = i * 1.047 + q * .09, r = (1 - p) * 24 * g + 3; cx.drawImage(h, Math.round(X + Math.cos(a) * r) - 4, Math.round(Y + Math.sin(a) * r * .7) - 4); } if (q > 20) stern(X, Y, (q - 19) * 2, '#fcb0c8'); }); },
  // Technik: Blitz von oben
  tech(X, Y, g) { fx(20, q => { if (q % 5 > 3) return; const s = q / 5 | 0; for (let k = 0; k < g; k++) { const m = X + k * 14, z = n => m + (h2(n, s, k) - .5) * 22 * Math.max(0, 1 - (n * 9) / (Y - 14)), l = []; for (let y = 25; y < Y + 12; y++) { const n = (y - 25) / 9, a = Math.floor(n); l.push([Math.round(z(a) + (z(a + 1) - z(a)) * (n - a)), y]); } for (const [x, y] of l) rect(x - 2, y, 5, 2, '#4878f0'); for (const [x, y] of l) rect(x - 1, y, 2, 1, '#f0fcff'); } for (let i = 0; i < 6; i++) stern(Math.round(X + (h2(i, s) - .5) * 34 * g), Math.round(Y + (h2(i, s, 5) - .5) * 24), 1 + (i & 1), '#a8e8ff'); }); },
  // Caps Lock: Schallwellen
  caps(X, Y, g) { fx(26, q => { for (let k = 0; k < 3; k++) { const r = (q - k * 6) * 1.7 * g; if (r < 2 || r > 34 * g) continue; for (let i = 0; i < 40; i++) { const a = i * .157; rect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * .75), 2, 2, ['#ffffff', '#f8a048', '#e03828'][k]); } } for (let i = 0; i < 3; i++) text('!', X - 9 + i * 7, Y - 5 + (q + i * 3 >> 1 & 1) * 2, '#ffffff'); }); },
  heilung(X, Y, g) { fx(34, q => { for (let i = 0; i < 9 * g; i++) { const p = (q + i * 5) % 26; if (q + i > 32) continue; stern(Math.round(X + Math.sin(i * 2.4) * 13 * g), Math.round(Y + 14 - p * 1.3), p > 18 ? 0 : 1 + (i & 1), i % 3 ? '#80f088' : '#ffffff'); } }); },
  segen(X, Y, g) { fx(26, (q, p) => { const y = Y + 15 - p * 32, r = 14 * g; for (let i = 0; i < 28; i++) { const a = i * .2244 + q * .1; rect(Math.round(X + Math.cos(a) * r), Math.round(y + Math.sin(a) * 4), 2, 1, i & 1 ? '#f8dc70' : '#a8d8ff'); } }); }
};
const wirkung = (u, art) => { if (!G.norender && WIRKUNG[art]) WIRKUNG[art](Math.round(ux(u)), Math.round(uy(u)), u.big ? 2 : 1); };
// Besiegte Gegner zerfallen von oben nach unten in Bildpunkte
function zerfall(u) {
  if (G.norender || !u.side) return; const im = u.look ? u.big && bild32('mod_' + u.boss) || figBild(u.look, 'right', 0) : bild32(u.art); if (!im) return;
  const w = im.width, h = im.height, x0 = Math.round(ux(u) - w / 2), y0 = Math.max(u.big ? 0 : 25, Math.round(FY + u.y * RH + (u.big ? RH * 2 : 32) - h)), q0 = im.getContext('2d').getImageData(0, 0, w, h).data, l = [], sch = u.big ? 3 : 2;
  for (let y = 0; y < h; y += sch) for (let x = 0; x < w; x += sch) { const i = (y * w + x) * 4; if (q0[i + 3] > 100) l.push([x, y, `rgb(${q0[i]},${q0[i + 1]},${q0[i + 2]})`, h2(x, y)]); }
  fx(46, q => { for (const [x, y, c, r] of l) { const p = q - y / h * 20 - r * 6; if (p > 20) continue; const e = Math.max(0, p); rect(Math.round(x0 + x + Math.sin(r * 40) * e * .5), Math.round(y0 + y - e * (.4 + r * 1.3)), p > 12 ? 1 : sch, p > 12 ? 1 : sch, c); } });
}
