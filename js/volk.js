'use strict';
// Übersetzt die alten Figurenbeschreibungen { h, s, t, l, b, f } in den Baukasten. Handgemachte Figuren stehen in leute.js.
const STOFF = { k: '#101018 #20202c #38384a #54546c', b: '#1c2c50 #304c80 #4c70ac #7898cc', n: '#1c3c24 #2c6034 #48884c #7cb46c', c: '#0c4450 #147080 #28a4ac #74dcd8', r: '#5c1018 #941c24 #c83434 #ec7060', m: '#481440 #782468 #a84494 #d47cc0', o: '#5c3018 #94541c #c88030 #ecb060', g: '#5c6070 #848898 #b4b8c4 #dce0e8', d: '#30303c #484858 #686878 #8c8c9c',
  B: '#2c3c84 #4460b8 #6c8ce0 #a0bcf8', N: '#2c6c34 #48a04c #78cc6c #b4f098', C: '#1c6c84 #34a4bc #74dcec #c4f8fc', R: '#8c2c2c #c84c44 #ec7c68 #fcb49c', M: '#8c2c74 #c84ca0 #f07cc8 #fcb4e4', y: '#946018 #d49c28 #f8d040 #fcf0a0', w: '#8c8494 #c0b8c0 #ece8e4 #ffffff', O: '#94421c #cc6c24 #f09c40 #fccc7c', e: '#2c1a14 #543424 #80583c #a87c54', D: '#1a1a24 #2a2a36 #3a3a48 #585868', l: '#10281c #1c4028 #2c5c38 #508454', t: '#7c5c34 #a88450 #d0b07c #ecd8ac', v: '#2c1450 #482478 #6c3ca4 #a074d0', s: '#a85c40 #d8946a #f4c494 #ffe6c8', S: '#5c3024 #8c5038 #b87450 #dca078', p: '#a05c78 #d08ca4 #fcb8d8 #fce0ec' };
const HAARE = { k: 'schwarz', e: 'dunkelbraun', o: 'braun', O: 'rot', y: 'blond', d: '#383644 #5c5a6c #8c8a9c #b4b0c0', g: 'grau', w: '#8c8898 #bcb8c4 #e8e4e8 #ffffff', n: 'n', R: 'R' };
const HUTFORM = { bomber: 'breit', droog: 'melone', gnom: 'spitz', mcdee: 'schlapp', haendler: 'schlapp' };
const hut = (r, form) => k => { const R = rampe(r), li = (d, y) => .72 - d * .06 - (y + 2) * .02, rand = (w, y0) => k.maske((d, y) => (y === y0 && Math.abs(d) < w - .8) || (y === y0 + 1 && Math.abs(d) < w) || (y === y0 + 2 && Math.abs(d) < w - 2.6), R, (d, y) => (y === y0 ? .95 : y === y0 + 1 ? .5 : .05) - d * .025);
  if (form === 'spitz') { k.maske((d, y) => y < 7 && y > -6 && Math.abs(d - Math.max(0, 1 - y) * .25) < 1.2 + (y + 6) * .66, R, li); k.reck(4, 6, 16, 2, R[1]); k.reck(4, 6, 9, 1, R[3]); return; }
  if (form === 'melone') k.maske((d, y) => (d / 7.4) ** 2 + ((y - 4) / 7.4) ** 2 <= 1 && y < 5, R, li); else k.maske((d, y) => Math.abs(d) < 5.4 + (y + 3) * .24 - (form === 'schlapp' && y < -2 && Math.abs(d) < 1.6 ? 9 : 0) && y > -4 && y < 5, R, li);
  k.reck(5, 3, 14, 2, R[0]); rand(form === 'schlapp' ? 11.4 : 9.6, 5); };
function umwandeln(s, wer) {
  const o = { n: '', saat: Math.abs(hash(JSON.stringify(s))) % 97 + 1, haut: s.s === 'S' ? 'dunkel' : 'hell', haar: STOFF[HAARE[s.h || 'e']] || HAARE[s.h || 'e'] || 'braun', frisur: 'kurz', hemd: STOFF[s.t || 'b'], hose: STOFF[s.l || 'D'], schuh: STOFF[s.b || 'e'], auge: '#4c3c30', braue: 1 }, kl = [], dr = []; if (o.saat % 3 === 0) o.frisur = 'scheitel';
  for (const x of s.f || []) { const [n, c = 'k'] = x.split(':'), R = STOFF[c], r = rampe(R);
    if (n === 'glasses') o.brille = c === 'k' ? ['#181828', '#d8ecf8'] : [R.split(' ')[0], R.split(' ')[2]]; if (n === 'beard') { o.bart = 'voll'; o.bartfarbe = R; } if (n === 'long') o.frisur = 'lang'; if (n === 'spikes') o.frisur = 'stachel'; if (n === 'bald') o.frisur = 'glatze'; if (n === 'pony') o.zopf = 1; if (n === 'stache') o.schnauz = 1; if (n === 'eyes') o.auge = R.split(' ')[1];
    if (n === 'cap') o.kopf = cap(R); if (n === 'hat') dr.push(hut(R, HUTFORM[wer] || 'breit')); if (n === 'tie') kl.push(krawatte(R.split(' ').slice(0, 3))); if (n === 'badge') kl.push(abzeichen);
    if (n === 'logo') kl.push(k => { if (k.vorn) { k.reck(9, 19, 6, 3, r[2]); k.reck(9, 19, 6, 1, r[3]); k.reck(10, 20, 4, 1, r[1]); } }); if (n === 'shirt') kl.push(k => { if (k.vorn) k.reck(10, 17, 4, 5, r[2]); });
    if (n === 'cross') kl.push(k => { if (k.vorn) { k.reck(11, 18, 2, 6, r[3]); k.reck(9, 20, 6, 2, r[2]); } });
    if (n === 'apron') kl.push(k => { if (k.vorn) { k.reck(8, 19, 8, 9, r[2]); k.reck(8, 19, 1, 9, r[3]); k.reck(15, 19, 1, 9, r[1]); k.reck(10, 23, 4, 2, r[1]); } if (k.hint) k.reck(7, 22, 10, 1, r[2]); if (k.seit) k.reck(14, 19, 3, 8, r[2]); });
    if (n === 'phones') dr.push(LEUTE.pfombo.drauf);
    if (n === 'band') o.kopf = k => { for (let x = 2; x < 22; x++) for (const y of [6, 7]) if (k.vol(x + .5 - 12, y)) k.set(x, y, r[y === 6 && x < 8 ? 3 : x > 15 ? 1 : 2]); };
    if (n === 'horns') dr.push(k => { for (const [x, d] of k.seit ? [[11, 1]] : [[4, -1], [18, 1]]) for (let i = 0; i < 5; i++) k.reck(x + (i > 2 ? d : 0), 2 - i, i > 3 ? 1 : 2, 1, r[i > 2 ? 3 : 2]); });
    if (n === 'antenna') dr.push(k => { k.reck(12, -3, 1, 4, '#b4b8c4'); k.reck(11, -5, 3, 2, r[2]); });
    if (n === 'foil') dr.push(k => { const A = rampe('#54586c #8c94a8 #c4ccd8 #fcfcfc'); k.maske((d, y) => Math.abs(d) < 1 + (y + 5) * .72 && y > -6 && y < 7, A, (d, y, x) => .6 + (h2(x >> 1, y >> 1, 3) - .5) * .9 - d * .03); k.reck(4, 6, 16, 1, A[3]); k.reck(4, 7, 16, 1, A[1]); }); }
  if (kl.length) o.kleid = k => kl.forEach(f => f(k)); if (dr.length) o.drauf = k => dr.forEach(f => f(k)); return o;
}
const werIst = new Map();
function nameZu(spec) {
  const key = JSON.stringify(spec); if (werIst.has(key)) return werIst.get(key);
  let n = spec.eigen && LEUTE[spec.eigen] ? spec.eigen : null;
  if (!n && spec.t === 'g' && spec.l === 'd' && (spec.f || []).includes('band:B')) n = { e: 'newbie', o: 'newbie_sie', d: 'newbie_neutral' }[spec.h];
  if (!n) for (const k in NPC) if (NPC[k].spr && JSON.stringify(NPC[k].spr) === key) { n = k; break; } if (!n) for (const k in NPC_BOSS) if (JSON.stringify(NPC_BOSS[k]) === key) { n = k; break; }
  n = n || 'figur' + werIst.size; if (!LEUTE[n]) LEUTE[n] = umwandeln(spec, n); werIst.set(key, n); return n;
}
const flaechen = {};
const RICHTUNG = { up: 'hinten', down: 'vorn', left: 'links', right: 'rechts' };
// Figur als Leinwand, 28 x 38 (Zeichenketten sind alte Kachelbilder)
function figBild(spec, dir, f = 0, zu = false) { if (typeof spec === 'string') return art(spec); if (spec.wer) return art(spec.wer); const n = nameZu(spec), key = n + dir + f + zu; return flaechen[key] || (flaechen[key] = gestalt(n, RICHTUNG[dir], f === 3 ? 0 : f, zu).leinwand()); }
// Porträt 48 x 48: gemalt, sonst der doppelt große Kopf der Spielfigur
function kopfBild(spec, mund = false, zu = false) {
  if (typeof spec === 'string') return kopf32(spec); const n = nameZu(spec), key = 'kopf' + n + mund + zu; if (flaechen[key]) return flaechen[key];
  if (GEMALT[n] || n === 'slapshot') return flaechen[key] = malPortraet(n, mund ? 1 : 0, zu ? 1 : 0).leinwand();
  const b = new Bild(48, 48).fuell(0, 0, 48, 48, (x, y) => ton(rampe('#1c2440 #2c3c5c #48607c #7490a0'), .9 - Math.hypot(x - 10, y - 8) / 46, x, y, .9)), c = b.leinwand(), q = c.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(figBild(spec, 'down', 0, zu), 2, 2, 24, 24, 0, 0, 48, 48); if (mund) { q.fillStyle = '#481820'; q.fillRect(22, 40, 4, 3); } return flaechen[key] = c;
}
function figQuadrat(spec) { if (typeof spec === 'string') return art(spec); const n = nameZu(spec), key = 'q' + n; if (flaechen[key]) return flaechen[key]; const c = mk(38); c.getContext('2d').drawImage(figBild(spec, 'down'), 5, 0); return flaechen[key] = c; }
const schattenB = (() => { let c; return () => c || (c = new Bild(20, 8).fuell(0, 0, 20, 8, (x, y) => ((x - 9.5) / 10) ** 2 + ((y - 3.5) / 4) ** 2 <= 1 ? hex('#101830') : undefined).leinwand()); })();
// Figur auf eine Kachel stellen (x, y = linke obere Ecke der Kachel)
function figAuf(spec, dir, f, x, y) { const im = figBild(spec, dir, f, dir === 'down' && !f && (G.tick + (x + y) * 0 + hash(typeof spec === 'string' ? spec : nameZu(spec)) % 97) % 190 < 6); if (im.width === 16) { cx.drawImage(im, x, y - 2); return; } cx.globalAlpha *= .38; cx.drawImage(schattenB(), x, y + 9); cx.globalAlpha /= .38; cx.drawImage(im, x - 6, y - 24 - (f === 1 || f === 2 ? 1 : 0)); }
