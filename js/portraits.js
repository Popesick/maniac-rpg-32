'use strict';
// Porträts 48 x 48 aus schattierten Formen, gleiche Bauart wie Slapshot in figuren.js. Mund 0 zu, 1 offen.
const P5 = { hell: '#7c4438 #b06c50 #d8946a #f0b888 #fcd8b0', gebraeunt: '#643428 #98583c #c48058 #e0a878 #f4cca0', dunkel: '#3c2020 #683c2c #945840 #b87c58 #dca480', blass: '#80504c #b47c6c #dca48c #f4c8ac #fce4d0',
  braun: '#20120e #482a18 #744824 #a06c38 #d0a060', dunkelbraun: '#180e0c #30201a #503424 #785034 #a87c50', schwarz: '#08080e #181822 #2a2a3a #444458 #6c6c88', rot: '#501a10 #8c381c #c45c28 #ec8c44 #fcc080', grau: '#3c3a44 #64626c #908c98 #c0bcc4 #ece8ec', silber: '#343240 #545264 #7c7a90 #aca8bc #dcd8e4' };
const R5 = s => rampe(P5[s] || s);
const GEMALT = {
  newbie: { bg: '#1c3428 #2c5038 #44744c #6c9c60', haar: 'braun', frisur: 'struppig', auge: '#4c8cc8', mund: 'laecheln', kleid: '#605c70 #8c8894 #b8b4b8 #dcd8d4 #f8f4ec', band: 1, jung: 1, saat: 4 },
  newbie_sie: { bg: '#1c3428 #2c5038 #44744c #6c9c60', haar: 'rot', frisur: 'scheitel', zopf: 1, auge: '#50a070', mund: 'laecheln', kleid: '#605c70 #8c8894 #b8b4b8 #dcd8d4 #f8f4ec', band: 1, jung: 1, wimpern: 1, saat: 6 },
  newbie_neutral: { bg: '#1c3428 #2c5038 #44744c #6c9c60', haar: 'silber', frisur: 'stachel', auge: '#8c70c0', mund: 'schief', kleid: '#605c70 #8c8894 #b8b4b8 #dcd8d4 #f8f4ec', band: 1, jung: 1, saat: 9 },
  bomber: { bg: '#2c2440 #44406c #6478a0 #a0b4c8', haut: 'hell', breit: 1.5, haar: 'dunkelbraun', frisur: 'kurz', auge: '#5c84ac', mund: 'grinsen', bart: 'voll', wangen: 1, nase: 1.2, kleid: '#8c8494 #b4acb8 #d8d4d8 #f0ecec #ffffff', saat: 3, extra: 'hut' },
  derrick: { bg: '#4c2418 #7c3c20 #a8602c #d09048', haar: 'braun', frisur: 'scheitel', auge: '#6c9458', mund: 'schief', bart: 'kurz', braue: 'hoch', kleid: '#7c3418 #b45820 #e08430 #f8b05c #fcd898', saat: 11, extra: 'burger' },
  pfombo: { bg: '#3c1850 #682c74 #9c4c94 #d080b0', haut: 'dunkel', haar: 'schwarz', frisur: 'kurz', auge: '#5c3420', mund: 'lachen', nase: 1.15, kleid: '#742460 #a83c88 #dc64b0 #f494d0 #fcc8e8', saat: 8, extra: 'kopfhoerer' },
  snatcher: { bg: '#142c20 #20482c #387038 #6c9c4c', haut: 'gebraeunt', haar: 'dunkelbraun', frisur: 'lang', auge: '#8c602c', mund: 'ernst', bart: 'wild', braue: 'streng', nase: 1.1, kleid: '#20140e #402618 #644028 #8c6040 #b48860', fell: 1, saat: 13 },
  edge: { bg: '#241c24 #443438 #6c5454 #9c8078', haut: 'blass', haar: 'schwarz', frisur: 'stachel', auge: '#5894ac', mund: 'ernst', braue: 'streng', schmal: 1, kleid: '#08080e #181820 #2a2a38 #404052 #606078', extra: 'kreuz', saat: 21 },
  side: { bg: '#1c2c3c #2c485c #446c80 #7ca4a8', haar: 'rot', frisur: 'kurz', auge: '#64783c', mund: 'grinsen', kleid: '#4c2814 #7c4418 #b06c28 #dc9c48 #f4c880', brille: ['#a86c14', '#fcec90', .28], extra: 'cap', saat: 17 },
  fs: { bg: '#142c50 #20487c #386ca4 #74a4c8', haar: 'braun', frisur: 'scheitel', auge: '#4c78a8', mund: 'schief', braue: 'hoch', schmal: 1, kleid: '#4c5060 #707484 #989cac #c0c4d0 #e4e8ec', brille: ['#141420', '#e0f0fc', .12], krawatte: '#146878 #28a0b0 #7ce0e4', saat: 24 },
  pez: { bg: '#2c1018 #541c28 #84303c #b45850', haar: 'dunkelbraun', frisur: 'kurz', auge: '#74583c', mund: 'laecheln', bart: 'ziege', kleid: '#08080e #181820 #2a2a38 #404052 #606078', extra: 'blitz', saat: 30 },
  florian: { bg: '#38241c #5c3c28 #846040 #b49464', haar: 'dunkelbraun', frisur: 'scheitel', auge: '#64789c', mund: 'schief', braue: 'hoch', kleid: '#0c0c16 #1a1a28 #2e2e40 #484860 #686884', brille: ['#80683c', '#e8f4fc', .12], krawatte: '#6c1420 #b42434 #e86060', hemd: 1, abz: 1, saat: 33 },
  leviathan: { bg: '#08242c #0c404c #186c78 #38a4a4', haut: 'blass', haar: 'schwarz', frisur: 'scheitel', auge: '#30b8c4', mund: 'ernst', braue: 'streng', schmal: 1, kleid: '#083440 #0c5460 #1c8088 #44b4b4 #8ce4dc', extra: 'headset', abz: 1, saat: 37 },
  rocco: { bg: '#3c1014 #6c1c20 #a43c2c #dc7c44', haut: 'gebraeunt', haar: 'schwarz', frisur: 'tolle', auge: '#5c3420', mund: 'grinsen', bart: 'schnauz', kleid: '#500c14 #841820 #bc2c2c #e85448 #fc9c84', visier: 1, extra: 'streifen', abz: 1, saat: 41 },
  suicique: { bg: '#20242c #3c444c #646c70 #98a098', haut: 'blass', haar: 'grau', frisur: 'glatze', auge: '#6c7884', mund: 'ernst', braue: 'streng', nase: 1.1, falten: 1, schmal: 1, kleid: '#6874a0 #949cc0 #c4cce0 #e8ecf4 #ffffff', brille: ['#282834', '#ecf4fc', .12], krawatte: '#1c2c74 #3450b4 #7898e8', karo: 1, abz: 1, saat: 45 }
};
function malPortraet(n, mund = 0, zu = 0) {
  if (n === 'slapshot') return portraet(mund);
  const s = GEMALT[n], b = new Bild(48, 48), haut = R5(s.haut || 'hell'), haar = R5(s.haar), stoff = R5(s.kleid), W = '#f4f0ec', o = hex('#140e16');
  const cx = 24, fy = 24, frx = 13.6 + (s.breit || 0) - (s.schmal ? 1 : 0), fry = 16.5 - (s.jung ? .8 : 0);
  const flaeche = (fn, r, li, d = .5) => b.fuell(0, 0, 48, 48, (x, y) => fn(x + .5 - cx, y + .5, x, y) ? ton(r, li(x + .5 - cx, y + .5, x, y), x, y, d) : undefined);
  const ell = (X, Y, rx, ry, r, fn = v => v, w = () => 1, d = .5) => b.fuell(0, 0, 48, 48, (x, y) => { const u = (x + .5 - X) / rx, v = (y + .5 - Y) / ry, q = u * u + v * v; if (q > 1 || !w(x + .5 - cx, y + .5, x)) return; return ton(r, fn(Math.max(0, .18 + .82 * (-u * .5 - v * .42 + Math.sqrt(1 - q) * .72)), x, y), x, y, d); });
  const reck = (x, y, w, h, c) => b.fuell(x, y, w, h, () => typeof c === 'string' ? hex(c) : c);
  const str = (x, y, k = 0) => (rausch((x + k * (y - 8)) / 1.5, y / 7, s.saat) - .5) * .62; // Haarsträhnen
  const hl = (d, y, x) => .62 - d * .013 - (y - 9) * .016 + str(x, y, d < 0 ? .25 : -.25) + Math.max(0, .24 - Math.abs(y - 8 - d * d * .02) * .09);
  b.fuell(0, 0, 48, 48, (x, y) => ton(rampe(s.bg), .92 - Math.hypot(x - 10, y - 8) / 46, x, y, .9));
  const lang = s.frisur === 'lang', kahl = s.frisur === 'glatze', kopf = (d, y, e = 0) => (d / (frx + 2.4 + e)) ** 2 + ((y - 20.5) / (17.5 + e)) ** 2 <= 1;
  // Haare hinten
  if (lang) flaeche((d, y, x) => Math.abs(d) < 18.6 - Math.max(0, 14 - y) * .9 + str(x, y) * 1.6 && y > 6 && y < 45 + str(x, 0) * 6, haar, (d, y, x) => .32 - d * .01 + str(x, y) * .9);
  if (s.zopf) flaeche((d, y) => Math.abs(d - 17 - Math.sin((y - 14) / 9) * 2) < 4.2 - Math.abs(y - 27) * .16 && y > 11 && y < 44, haar, (d, y, x) => .6 - (d - 17) * .07 + str(x, y));
  // Hals und Schultern
  reck(17, 33, 14, 9, haut[1]); ell(24, 34, 9, 5, haut, v => v * .35);
  ell(24, 57, 23 + (s.breit || 0) * 2 - (s.schmal ? 2 : 0), 18.5, stoff, (v, x, y) => s.fell ? v * .7 + (rausch(x / 1.4, y / 3, 5) - .4) * .8 : s.karo ? v * (x % 5 === 0 || y % 5 === 0 ? .55 : 1.05) : v);
  if (s.hemd || s.krawatte) flaeche((d, y) => y > 39 && Math.abs(d) < 8.5 - (y - 39) * (s.hemd ? .55 : .9), rampe('#8c88a0 #c4c0cc #ece8ec #ffffff'), (d, y) => .95 - Math.abs(d + 1) * .05);
  if (s.krawatte) { const K = rampe(s.krawatte); flaeche((d, y) => y > 40 && Math.abs(d) < (y < 43 ? 2.6 - (y - 40) * .3 : 1.6 + (y - 43) * .35), K, d => .7 - d * .2); b.set(23, 43, K[0]); b.set(24, 43, K[0]); }
  if (!s.krawatte && !s.fell) flaeche((d, y) => y > 37 && (d / 8.5) ** 2 + ((y - 37) / 4.6) ** 2 <= 1, haut, (d, y) => .42 - d * .02);
  // Kopf
  for (const k of [-1, 1]) { ell(cx + k * (frx + .7), 25, 2.8, 4.4, haut, v => v * (k < 0 ? 1 : .66)); }
  const kinn = (d, y) => (d / (frx - Math.max(0, y - 27) * (s.breit ? .1 : s.schmal ? .3 : .2))) ** 2 + ((y - fy) / fry) ** 2 <= 1;
  b.fuell(0, 0, 48, 48, (x, y) => { const d = x + .5 - cx, Y = y + .5; if (!kinn(d, Y)) return; const u = d / frx, v = (Y - fy) / fry; return ton(haut, .78 - u * .24 - Math.max(0, Math.abs(u + .12) - .55) * .75 - Math.max(0, v - .45) * .5 + (u < -.1 && v > 0 && v < .4 ? .06 : 0), x, y, .5); });
  if (s.wangen || s.jung) for (const X of [15, 33]) b.fuell(X - 3, 28, 6, 4, (x, y) => (x + y) & 1 && Math.hypot(x - X + .5, y - 29.5) < 3 ? misch(b.get(x, y), hex('#e06850'), .35) : undefined);
  if (s.falten) { for (const [x, y, w] of [[18, 11, 12], [17, 14, 14]]) reck(x, y, w, 1, haut[2]); }
  // Augen und Brauen
  const Y0 = 22; for (const X of [14, 27]) {
    const li = X < 24, C = hex(s.auge), D = mal(C, .6);
    b.fuell(X, Y0 - 1, 7, 7, (x, y) => { const i = x - X - 3, j = y - Y0 - 2; if (zu) return j === 1 && Math.abs(i) < 4 ? haut[0] : undefined; const w = 3.4 - Math.abs(j) * (j < 0 ? .7 : .8); if (j === -2) return Math.abs(i) < 3 ? o : undefined; if (j === -1 && Math.abs(i) === 3) return o; if (j > 2 || Math.abs(i) > w) return; if (j === 2) return Math.abs(i) < 3 ? haut[1] : undefined; const q = Math.hypot(i, j - .1); if (q < .8) return hex('#0c0a10'); if (q < 2.05) return j < 0 || i > 0 ? D : C; return hex(li ? W : '#dcd8e0'); });
    if (!zu) { b.set(X + 2, Y0 + 1, hex('#ffffff')); if (s.wimpern) { b.set(X + (li ? -1 : 7), Y0, o); b.set(X + (li ? 0 : 6), Y0 - 1, o); } }
    const st = { streng: 1, hoch: li ? 0 : -1 }[s.braue] || 0, br = kahl ? haar[1] : haar[Math.min(2, haar.length - 1) - 1];
    for (let i = -1; i < 8; i++) { const inn = li ? i / 7 : 1 - i / 7, y = Y0 - 4 + (st === 1 ? Math.round(inn * 2.6) - 1 : -Math.round(Math.sin(Math.max(0, Math.min(1, inn + .1)) * 3) * 1.1) + 1) - (st === -1 ? 2 : 0); b.set(X + i, y, br); if (i > 0 && i < 7 && !s.jung) b.set(X + i, y + 1, br); }
  }
  // Nase
  const N = s.nase || 1; ell(24, 28.4, 2.9 * N, 3.1 * N, haut, v => v * .85 + .2); reck(23, 23, 1, 4, haut[4]); reck(25, 24, 1, 4, haut[2]); reck(22, 31, 1, 1, haut[1]); reck(25, 31, 2, 1, haut[1]); reck(23, 31, 2, 1, haut[2]);
  // Bart
  const B = haar, bl = (d, y, x) => .56 - d * .014 - (y - 32) * .012 + (rausch(x / 1.6 + Math.sin(y / 4), y / 5, s.saat + 3) - .5) * .75;
  if (s.bart === 'voll') flaeche((d, y) => y > 27 - Math.max(0, Math.abs(d) - 9) * 2 + Math.max(0, 6 - Math.abs(d)) * .75 && (d / (frx + 1)) ** 2 + ((y - 30) / 14) ** 2 <= 1, B, bl);
  if (s.bart === 'wild') flaeche((d, y, x) => y > 27.5 - Math.max(0, Math.abs(d) - 9) * 2 + Math.max(0, 6 - Math.abs(d)) * .7 && Math.abs(d) < frx + .6 - Math.max(0, y - 34) * .62 && y < 47.5 + str(x, 1) * 5, B, bl);
  if (s.bart === 'kurz') flaeche((d, y) => kinn(d, y) && y > 26 + Math.max(0, 11 - Math.abs(d)) * .95 && !(y < 34.4 && Math.abs(d) < 4), B, (d, y, x) => bl(d, y, x) + .04, .8);
  if (s.bart === 'kurz' || s.bart === 'ziege') flaeche((d, y) => Math.abs(d) < 6.6 && y > 31.6 + Math.abs(d) * .16 && y < 33.8 + Math.abs(d) * .3, B, bl);
  if (s.bart === 'ziege') flaeche((d, y) => (Math.abs(d) < 5.4 - Math.max(0, y - 39) * .8 && y > 36 && y < 45) || (Math.abs(Math.abs(d) - 5.6) < 1 && y > 32 && y < 38), B, bl);
  if (s.bart === 'schnauz') flaeche((d, y) => Math.abs(d) < 8.2 && y > 31 + Math.abs(d) * .2 && y < 34.6 + Math.abs(d) * .12 - Math.max(0, Math.abs(d) - 6) * .8, B, (d, y, x) => bl(d, y, x) + .1);
  // Mund
  { const M = s.mund, y = 35, L = hex('#8c3c38'), Z = hex('#f8f4f0'), T0 = hex('#481820'); const lp = (x0, x1, f, c) => { for (let x = x0; x <= x1; x++) b.set(x, f(x), c); };
    const kurve = M === 'laecheln' ? x => y - (Math.abs(x - 23.5) > 3.6 ? 1 : 0) : M === 'schief' ? x => y - (x > 26 ? 1 : 0) - (x > 28 ? 1 : 0) : x => y;
    if (M === 'lachen' || (M === 'grinsen' && !mund)) { const g = M === 'lachen' ? 7 : 5; b.fuell(24 - g, y - 1, g * 2, 6, (x, yy) => { const u = Math.abs(x - 23.5) / g, j = yy - y + 1; if (j > (M === 'lachen' ? 4.6 + mund : 2.4) * (1 - u * u) + .4) return; return j === 0 ? L : j < 3 ? Z : j < 4 ? T0 : hex('#c85858'); }); }
    else if (mund) b.fuell(19, y - 1, 10, 5, (x, yy) => { const u = Math.abs(x - 23.5) / 4.6, j = yy - y + 1; if (u > 1 || j > 4 * (1 - u * u) + .5) return; return j === 0 ? L : j === 1 ? Z : j < 3 ? T0 : hex('#c05858'); });
    else { lp(19, 28, kurve, L); lp(21, 26, x => kurve(x) + 1, mal(haut[1], 1.08, .9, .9)); lp(22, 25, x => kurve(x) + 2, s.bart ? b.get(22, y + 2) : haut[1]); } }
  // Haare vorn
  if (!kahl) { const F = s.frisur, ecke = d => Math.max(0, Math.abs(d) - 8.5) * 1.5, ans = (d, x) => F === 'scheitel' ? 14 - Math.abs(d + 6) * .2 + ecke(d) : F === 'tolle' ? 12.5 + ecke(d) * .8 : F === 'lang' ? 9.5 + Math.abs(d) * .42 : F === 'stachel' ? 11 + ecke(d) : 12 + (h2(x >> 1, 3, s.saat) - .5) * 2.4 + ecke(d);
    flaeche((d, y, x) => (kopf(d, y) && (y < ans(d, x) || (Math.abs(d) > frx - 1 && y < (lang ? 40 : 23)))) || (F === 'stachel' && Math.abs(d) < 12 && y < 8 && y > -2 + Math.abs(d) * .32 + Math.abs(((x + 2) % 6) - 3) * 1.9) || (F === 'struppig' && Math.abs(d) < 15 && y < 9 && y > -.5 + Math.abs(d) * .28 + Math.abs(((x + 1) % 7) - 3) * 1.1) || (F === 'tolle' && ((d + 1) / 13) ** 2 + ((y - 8) / 7) ** 2 <= 1) || (lang && Math.abs(d) > frx - 1.6 && Math.abs(d) < frx + 4 && y > 14 && y < 42), haar, hl);
    b.fuell(8, 8, 32, 12, (x, y) => { const d = x + .5 - cx, y0 = Math.ceil(ans(d, x) - .5); if (y === y0 && kinn(d, y + .5) && Math.abs(d) < frx - 1) return haut[1]; }); }
  else flaeche((d, y) => kopf(d, y, -.6) && Math.abs(d) > frx - 1.6 && y > 14 && y < 27, haar, hl), b.fuell(16, 9, 6, 3, (x, y) => Math.hypot((x - 18.5) / 3, (y - 10) / 1.4) < 1 ? hex('#fff4e8') : undefined);
  if (s.band) flaeche((d, y) => kopf(d, y, .3) && y > 12.2 + d * d * .008 && y < 16.6 + d * d * .008, rampe('#1c2c64 #2c4894 #3c68c8 #6c98ec #a8c8fc'), (d, y) => .62 - d * .022 - (y - 14) * .12);
  // Brille
  if (s.brille) { const [f, g, m] = s.brille; for (const X of [12, 26]) b.fuell(X, 20, 10, 9, (x, y) => { const i = x - X, j = y - 20, e = (i === 0 || i === 9) + (j === 0 || j === 8); if (e === 2) return; if (e) return hex(f); const c = misch(b.get(x, y), hex(g), m); return i + j === 5 || i + j === 6 && i < 4 ? misch(c, hex('#ffffff'), .55) : c; }); reck(22, 23, 4, 1, f); reck(9, 23, 3, 1, f); reck(36, 23, 3, 1, f); }
  if (s.visier) b.fuell(9, 20, 30, 9, (x, y) => { const d = Math.abs(x - 23.5), j = y - 20; if (j > 8 - Math.max(0, 5 - d) * .9 || (d > 13.6 && (j < 1 || j > 5))) return; if (j === 0) return hex('#0c3444'); const t = x - j; return t > 13 && t < 17 || t === 19 ? hex('#d8fcfc') : ton(rampe('#0c4c64 #1c84a0 #38b8d0 #7ce4ec'), .85 - j * .09 - (x - 9) / 60, x, y, .5); });
  // Beigaben
  const E = s.extra;
  if (E === 'hut') { const G = rampe('#14281a #234228 #38603a #54804c #84ac6c'); flaeche((d, y) => Math.abs(d) < 11.5 + y * .35 && y > .5 && y < 11, G, (d, y) => .74 - d * .028 - (Math.abs(d + 1) < 1.4 && y < 8 ? .22 : 0) + (rausch(d, y / 2) - .5) * .12); flaeche((d, y) => Math.abs(d) < 15 && y > 8 && y < 11.5, rampe('#54340c #8c5c1c #c89038 #f0c868'), (d, y) => .7 - d * .02 - (y > 10.6 ? .3 : 0)); flaeche((d, y) => Math.abs(d) < 22 && y > 10.5 + d * d * .004 && y < 15.6 - d * d * .003, G, (d, y) => .82 - (y - 11) * .13 - d * .012); b.fuell(8, 15, 32, 2, (x, y) => { const c = b.get(x, y); return haut.includes(c) || haar.includes(c) ? mal(c, .62, .58, .66) : undefined; }); for (let i = 0; i < 13; i++) { const y = 10 - i, x = 34 + i * .35; for (let k = 0; k < 4; k++) if (y >= 0) b.set(x + k, y + (k > 1 ? 1 : 0), hex(i > 8 ? '#c84830' : k === 1 ? '#847c90' : k < 1 ? '#ffffff' : '#d4ccd4')); } }
  if (E === 'cap') { const G = rampe('#74480c #b07c1c #e4b430 #fcdc5c #fcf4b0'); ell(24, 16.5, 16.4, 15, G, (v, x) => v * .95 - (Math.abs(x - 23.5) < 1 ? .15 : 0), (d, y) => y < 15.5); flaeche((d, y) => Math.abs(d) < 16.5 && y > 12.5 + d * d * .016 && y < 17.4 + d * d * .008, G, (d, y) => .92 - (y - 13) * .1 - d * .02); b.fuell(9, 18, 30, 2, (x, y) => haut.includes(b.get(x, y)) ? mal(b.get(x, y), .62, .56, .6) : undefined); b.fuell(20, 5, 8, 7, (x, y) => (Math.abs(x - 23.5) + Math.abs(y - 8) < 4 ? hex(Math.hypot(x - 23.5, y - 8) < 1.6 ? '#fcdc5c' : '#5c4820') : undefined)); }
  if (E === 'kopfhoerer' || E === 'headset') { const K = E === 'headset' ? rampe('#0c0c16 #20202e #38384a #58586e') : rampe('#7c4c10 #c08c20 #f4c838 #fcf0a0'); flaeche((d, y) => kopf(d, y, 1.6) && !kopf(d, y, -1.6) && y < 19, K, (d, y) => .8 - d * .02 - y * .01); for (const k of [-1, 1]) { ell(cx + k * (frx + 2.2), 25, 4, 7.4, K, v => v * (k < 0 ? 1.15 : .85) + .06); ell(cx + k * (frx + 3), 25, 1.8, 4.4, rampe(E === 'headset' ? '#0c7c8c #30c8d0 #a4fcf4' : '#5c380c #946418 #c08c20'), v => v); } if (E === 'headset') { for (let i = 0; i < 9; i++) { const x = 9 + i, y = 32 + Math.sqrt(i) * 2; b.set(x, y, K[1]); b.set(x, y + 1, K[0]); } reck(17, 37, 4, 3, K[1]); reck(18, 38, 2, 1, '#30c8d0'); } }
  if (E === 'burger') { b.fuell(17, 41, 14, 7, (x, y) => { const d = Math.abs(x - 23.5), j = y - 41; if (j === 0 && d > 4 || j === 1 && d > 6) return; return j < 3 ? hex(j === 0 ? '#fce0a0' : (x + j) % 4 ? '#e8b05c' : '#fcf0cc') : j === 3 ? hex(x & 1 ? '#74b04c' : '#4c8c3c') : j === 4 ? hex('#fcd050') : j === 5 ? hex('#6c3420') : hex('#d09c4c'); }); }
  if (E === 'kreuz') for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) { b.set(18 + i + k, 41 + i, hex(k > 1 ? '#c4c4d4' : '#fcfcfc')); b.set(29 - i - k + 1, 41 + i, hex(k > 1 ? '#fcfcfc' : '#dcdce8')); }
  if (E === 'blitz') b.fuell(13, 42, 22, 6, (x, y) => { const d = Math.abs(x - 23.5), j = y - 42; return Math.abs(j - 1 - d * .3 + (d % 4)) < 1.4 ? hex(j < 2 ? '#fc7c64' : '#d03434') : undefined; });
  if (E === 'streifen') { reck(23, 42, 2, 6, '#fcf0f0'); for (let i = 0; i < 6; i++) { b.set(9 - i / 2, 42 + i, hex('#fcf0f0')); b.set(10 - i / 2, 42 + i, hex('#fcf0f0')); } }
  if (s.abz) b.fuell(35, 42, 6, 6, (x, y) => { const i = x - 35, j = y - 42; if ((i === 0 || i === 5) && (j === 0 || j === 5)) return; return i + j < 4 ? hex('#ffe890') : i + j < 7 ? hex('#f0c040') : hex('#a87020'); });
  return b;
}
