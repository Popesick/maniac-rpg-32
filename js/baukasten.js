'use strict';
// Baukasten für Spielfiguren: Körper aus Textzeilen, Kopf aus Formen. Rahmen 28 x 38, Füße unten, Kopfmitte bei x = 14.
// Ansichten: v (vorn), h (hinten), r (rechts; links = gespiegelt). Schritt: 0 steht, 1 und 2 laufen.
const FB = 28, FH = 38, OX = 2, OY = 6;
const KOERPER_V = FIGUR.newbie.z.slice(16).map(z => z.slice(1) + '.');
const KOERPER_H = KOERPER_V.map((z, i) => i === 0 ? '.......ogggggGGGo.......' : i === 1 ? '......oggggggGGGHo......' : i === 2 ? '.....ogggggggGGGGHo.....' : z.replace(/w/g, 'g').replace(/y/g, 'x'));
const KOERPER_R = ['.........ottttoo........', '........oggggGGo........', '.......ogggooooGGo......', '.......oggogGGoGHo......', '.......oggogGGoGHo......', '.......ogGogGHoGHo......', '.......oxxoslSoxXo......', '.......ogGosSSoGHo......', '.......ogGGoooGHHo......',
  '........opppPPPqo.......', '........opppPPqqo.......', '........opppPPqqo.......', '........orrrRRRRo.......', '........orrrrRRRRo......', '........oRRRRRRRRo......', '.........oooooooo.......'];
const BEINE_R = [null, ['.......oppppPPPqo.......', '......opppPooPPqqo......', '.....oPPPqo..oppPo......', '.....oRRRo....orrRo.....', '.....oRRRRo...orrrRo....', '......oooo....oRRRRo....', '...............oooo.....'], ['........opppPPPqo.......', '........oppppPqqo.......', '.......oRRopppPoo.......', '.......oRRorrrRo........', '........ooorrrrRo.......', '.........oRRRRRRo.......', '..........oooooo........']];
const FARBE = {
  hell: '#a85c40 #d8946a #f4c494 #ffe6c8', gebraeunt: '#8c4c34 #c08058 #e4ac7c #f8d0a4', dunkel: '#5c3024 #8c5038 #b87450 #dca078',
  braun: '#2c1812 #54301c #84542c #b88048', dunkelbraun: '#20120e #402418 #64402a #90643c', schwarz: '#0c0a14 #20202e #3a3a4e #62627c', rot: '#6c2414 #a84420 #dc7430 #f8ac5c', grau: '#44424c #74727c #a8a4ac #dcd8dc', blond: '#7c5420 #b88830 #e8c050 #fcec98'
};
const R4 = s => rampe(FARBE[s] || s);
function fig(s, a, schritt = 0) {
  const b = new Bild(FB, FH), haut = R4(s.haut || 'hell'), haar = R4(s.haar), hemd = R4(s.hemd), hose = R4(s.hose), schuh = R4(s.schuh || 'braun'), o = hex('#1c141e');
  const set = (x, y, c) => b.set(x + OX, y + OY, typeof c === 'string' ? hex(c) : c), get = (x, y) => b.get(x + OX, y + OY);
  const maske = (fn, r, li, d = 0) => { for (let y = -OY; y < 32; y++) for (let x = -OX; x < 26; x++) if (fn(x + .5 - 12, y, x)) set(x, y, ton(r, li(x + .5 - 12, y, x), x + 20, y + 20, d)); };
  const reck = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const vorn = a === 'v', hint = a === 'h', seit = a === 'r', dreh = n => (h2(n | 0, 5, s.saat || 1) - .5);
  // Körper
  const pal = { o, l: haut[3], s: haut[2], S: haut[1], t: haut[0], w: hemd[3], g: hemd[2], G: hemd[1], H: hemd[0], x: hose[1], X: hose[0], y: hose[1], p: hose[2], P: hose[1], q: hose[0], r: schuh[2], R: schuh[1] };
  if (s.guertel) { const g = rampe(s.guertel); pal.x = g[1]; pal.X = g[0]; pal.y = g[2]; }
  let z = (vorn ? KOERPER_V : hint ? KOERPER_H : KOERPER_R).slice(); if (seit && schritt) z.splice(9, 7, ...BEINE_R[schritt]);
  z.forEach((q, y) => [...q].forEach((c, x) => { if (c !== '.') set(x, y + 16, pal[c]); }));
  if (s.kurzarm) for (const [x, y] of vorn || hint ? [[4, 20], [5, 20], [4, 21], [5, 21], [6, 21], [17, 21], [18, 21], [19, 21], [17, 20], [18, 20]] : [[11, 20], [12, 20], [13, 20], [11, 21], [12, 21], [13, 21]]) if (get(x, y) !== o) set(x, y, x > 12 && !seit ? haut[1] : x === 13 ? haut[1] : haut[2]);
  if (s.kleid) s.kleid({ a, set, get, reck, o, haut, hemd, hose, vorn, hint, seit });
  if (!seit && schritt) { const li = schritt === 1, x0 = li ? 0 : 12, x1 = li ? 12 : 24, k = []; for (let y = 26; y < 32; y++) for (let x = x0; x < x1; x++) k.push(get(x, y)); let i = 0; for (let y = 26; y < 32; y++) for (let x = x0; x < x1; x++) { const c = k[i++]; if (y - 2 >= 25 && c !== LEER) set(x, y - 2, c); } for (let y = 30; y < 32; y++) for (let x = x0; x < x1; x++) set(x, y, LEER); }
  // Schädel
  const kopf = (d, y) => Math.abs(d / 8) ** 2.5 + Math.abs((y + .5 - 9.4) / 7.4) ** 2.5 <= 1;
  maske(kopf, haut, (d, y) => .72 - Math.max(0, d - 2.6) * .075 - Math.max(0, y - 13) * .16 + (d < -3 && y < 13 && !hint ? .16 : 0));
  const licht = (d, y, x) => .6 - d * .035 - (y - 6) * .042 + dreh(x * 3 + (y >> 2)) * .34;
  const vol = (d, y, e = 0) => (d / (8.9 + e)) ** 2 + ((y + .5 - 9.3) / (8.7 + e)) ** 2 <= 1;
  // Gesicht
  const auge = (x, y) => { const c = hex(s.auge || '#5c3820'); if (s.zu) { set(x, y + 1, haut[0]); set(x + 1, y + 1, haut[0]); return; } set(x, y, o); set(x + 1, y, o); set(x, y + 1, '#f8f4ec'); set(x + 1, y + 1, c); set(x, y + 2, seit ? '#f8f4ec' : '#e0dce0'); set(x + 1, y + 2, o); };
  if (vorn) { auge(8, 10); auge(14, 10); set(11, 12, haut[3]); set(11, 13, haut[1]); set(12, 13, haut[1]); if (s.braue) { const c = haar[s.braue === 2 ? 0 : 1]; reck(7, 8, 3, 1, c); reck(14, 8, 3, 1, c); if (s.braue === 2) { set(9, 8, haut[2]); set(9, 9, c); set(14, 8, haut[2]); set(14, 9, c); set(10, 9, c); set(13, 9, c); } } }
  if (seit) { auge(16, 10); set(20, 11, haut[2]); set(20, 12, haut[2]); set(19, 12, haut[3]); set(20, 13, haut[1]); set(18, 15, '#b05848'); set(17, 15, '#b05848'); if (s.braue) reck(16, 8, 3, 1, haar[1]); }
  // Haare
  const H = s.frisur || 'kurz', fr = x => dreh(x + 40) * 2.6, lang = H === 'lang', kahl = H === 'glatze';
  const oben = (d, y, x) => kahl ? false : H === 'scheitel' ? y < 7 - Math.abs(d + 4) * .28 : y < 5.6 + fr(x);
  const spitzen = (d, y, x) => H === 'stachel' && Math.abs(d) < 5.4 && y < 4 && y > -4.5 + Math.abs(d) * .5 + [0, 2.6, 0, 3.4][x + 40 & 3] * (y < 1 ? 1 : 0);
  const struppig = (d, y, x) => H === 'struppig' && Math.abs(d) < 7 && y > [-.6, .6, -1, .8, 1.4][x + 40 >> 1 && (x + 40 >> 1) % 5] + Math.abs(d) * .3 && y < 4;
  if (vorn) maske((d, y, x) => spitzen(d, y, x) || struppig(d, y, x) || (vol(d, y) && (oben(d, y, x) || (Math.abs(d) > 7.2 && y > (kahl ? 6 : 0) && y < 11.5))) || (lang && y > 6 && y < 20.5 + fr(x) && Math.abs(d) > 6.7 && Math.abs(d) < 9.2 + (y > 14 ? .6 : 0)), haar, licht);
  if (hint) { maske((d, y, x) => spitzen(d, y, x) || struppig(d, y, x) || (vol(d, y) && y < 14.6 + fr(x) * .6 && (!kahl || y > 7.5)) || (lang && y > 6 && y < 21.5 + fr(x) && Math.abs(d) < 9.2), haar, licht); }
  if (seit) { maske((d, y, x) => spitzen(d, y, x) || struppig(d, y, x) || (vol(d, y) && ((oben(d, y, x) && d < 7.5) || (d < -1.4 && y < 14 && (!kahl || y > 7)))) || (lang && y > 6 && y < 21.5 + fr(x) && d > -9.4 && d < -1.2), haar, licht); if (!lang) { reck(10, 10, 2, 3, haut[2]); set(11, 11, haut[0]); set(10, 12, haut[1]); } }
  if (s.zopf && hint) maske((d, y) => Math.abs(d) < 2.6 - Math.abs(y - 14) * .16 && y > 7 && y < 22, haar, (d, y, x) => .66 - d * .12 + dreh(x + y) * .2);
  if (s.zopf && seit) maske((d, y) => Math.abs(d + 9.4 + (y - 8) * .08) < 2.3 - Math.abs(y - 13) * .16 && y > 6 && y < 20, haar, (d, y, x) => .66 - (d + 9) * .1 + dreh(x + y) * .2);
  if (s.kopf) s.kopf({ a, set, get, reck, maske, vol, o, vorn, hint, seit, haar, haut, licht, dreh, unten: 0 });
  // Bart
  const br = s.bartfarbe ? R4(s.bartfarbe) : haar, bl = (d, y, x) => .66 - d * .035 - (y - 12) * .05 + dreh(x * 5 + (y >> 1)) * .4;
  const bart = { voll: (d, y) => y > 11.5 - (Math.abs(d) > 6 ? 1.5 : 0) && y < 18.5 && (d / 8.3) ** 2 + ((y - 11.2) / 7.6) ** 2 <= 1 && !(y < 14 && Math.abs(d) < 5.6 && y < 13), kurz: (d, y) => y > 12.6 - (Math.abs(d) > 6.4 ? 2 : 0) && (d / 8) ** 2 + ((y - 9.8) / 7.4) ** 2 <= 1 && !(y < 14 && Math.abs(d) < 6.2 && Math.abs(d) > 3.4), wild: (d, y, x) => y > 11.5 && y < 21 + dreh(x) * 3 && Math.abs(d) < 8 - Math.max(0, y - 14) * .75 && !(y < 13 && Math.abs(d) < 5.6), ziege: (d, y) => (Math.abs(d) < 3.6 && y === 14) || (Math.abs(d) < 2.8 - Math.max(0, y - 16) * .6 && y > 14 && y < 19) }[s.bart];
  if (bart && vorn) { maske(bart, br, bl); reck(11, 15, 2, 1, '#a04c40'); reck(10, 14, 4, 1, br[2]); }
  if (bart && seit) { maske((d, y, x) => d > (s.bart === 'ziege' ? 4 : -1.4) && d < 8.6 && bart(s.bart === 'ziege' ? d - 6 : d * .92, y, x) || (d > 3.6 && d < 8 && y === 14), br, bl); reck(17, 15, 2, 1, '#a04c40'); }
  if (!bart && vorn) { reck(11, 15, 2, 1, '#b05848'); if (s.laechelt) { set(10, 14, haut[0]); set(13, 14, haut[0]); reck(10, 15, 4, 1, '#f8f4ec'); reck(11, 16, 2, 1, haut[0]); } }
  if (s.schnauz) { if (vorn) { reck(9, 14, 6, 1, haar[1]); set(8, 15, haar[1]); set(15, 15, haar[0]); } if (seit) { reck(16, 14, 4, 1, haar[1]); set(16, 15, haar[0]); } }
  // Brille
  if (s.brille) { const [ra, gl, art] = s.brille, R = hex(ra); if (vorn) { if (art === 'visier') { reck(6, 10, 12, 3, gl); reck(6, 9, 12, 1, R); reck(7, 10, 3, 1, '#f8fcfc'); reck(13, 12, 5, 1, R); } else { for (const x of [7, 13]) { reck(x, 9, 4, 1, R); reck(x, 13, 4, 1, R); if (gl) reck(x, 10, 1, 3, gl); set(x, 10, R); set(x + 3, 10, R); set(x, 11, R); set(x + 3, 11, R); set(x, 12, R); set(x + 3, 12, R); if (gl) { set(x + 1, 10, gl); set(x + 2, 12, gl); } } reck(11, 10, 2, 1, R); set(5, 10, R); set(18, 10, R); } }
    if (seit) { if (art === 'visier') { reck(14, 10, 6, 3, gl); reck(9, 9, 11, 1, R); set(18, 10, '#f8fcfc'); } else { reck(15, 9, 4, 1, R); reck(15, 13, 4, 1, R); reck(15, 10, 1, 3, R); reck(18, 10, 1, 3, R); reck(10, 10, 5, 1, R); if (gl) set(16, 10, gl); } } }
  if (s.drauf) s.drauf({ a, set, get, reck, maske, vol, o, vorn, hint, seit, haar, haut, dreh });
  if (!hint) for (let x = 6; x < 18; x++) if (get(x, 17) !== LEER && get(x, 17) !== o && kopf(x + .5 - 12, 15.5) && !bart && !lang) set(x, 17, mal(get(x, 17), .78, .74, .82));
  b.rand(o); return b;
}
const spiegel = b => { const c = new Bild(b.w, b.h); for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) c.d[y * b.w + b.w - 1 - x] = b.d[y * b.w + x]; return c; };
// Handgezeichnete Vorderansichten (Newbie, Slapshot) in denselben Rahmen setzen
function vonHand(n, schritt, zu, dx = 0) { const b = new Bild(FB, FH).setz(figur(n, zu), OX + dx, OY); if (schritt) { const m = 14, k = b.d.slice(), x0 = schritt === 1 ? 0 : m, x1 = schritt === 1 ? m : FB; for (let y = 31; y < FH; y++) for (let x = x0; x < x1; x++) b.set(x, y, y + 2 < FH ? k[(y + 2) * FB + x] : LEER); } return b; }
const bilder = {};
function gestalt(n, blick, schritt = 0, zu = false) {
  const key = [n, blick, schritt, zu].join(); if (bilder[key]) return bilder[key]; const s = LEUTE[n];
  if (blick === 'links') return bilder[key] = spiegel(gestalt(n, 'rechts', schritt, zu));
  if (blick === 'vorn' && s.hand) return bilder[key] = vonHand(s.hand, schritt, zu, s.hand === 'newbie' ? -1 : 0);
  return bilder[key] = fig({ ...s, zu }, { vorn: 'v', hinten: 'h', rechts: 'r' }[blick], schritt);
}
