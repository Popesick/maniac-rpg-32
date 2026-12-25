'use strict';
// Alle Grafiken entstehen im Code: 16x16-Sprites aus Textzeilen, Kacheln per Zufallsmuster
const mk = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hash = s => { let h = 7; for (const c of s) h = Math.imul(h, 31) + c.charCodeAt(0) | 0; return h; };
function paint(rows, map = {}, mirror = false) {
  const n = rows[0].length, c = mk(mirror ? n * 2 : n, rows.length), q = c.getContext('2d');
  rows.forEach((r, y) => { for (let x = 0; x < n; x++) { const ch = r[x]; if (!ch || ch === '.') continue; const v = map[ch] || ch; q.fillStyle = C[v] || (v[0] === '#' ? v : C.M); q.fillRect(x, y, 1, 1); if (mirror) q.fillRect(2 * n - 1 - x, y, 1, 1); } });
  return c;
}
/* ---------- Figuren ---------- */
const BODY = {
  down: ['................', '.....kkkkkk.....', '....k111111k....', '...k11111111k...', '...k11111111k...', '...k12222221k...', '...k26222262k...', '...k22222222k...', '....k227722k....', '...kk333333kk...', '..k3333333333k..', '..k2333333332k..', '..k2k333333k2k..', '...kk444444kk...', '....k44kk44k....', '....k55kk55k....'],
  up: ['................', '.....kkkkkk.....', '....k111111k....', '...k11111111k...', '...k11111111k...', '...k11111111k...', '...k11111111k...', '...k21111112k...', '....k222222k....', '...kk333333kk...', '..k3333333333k..', '..k2333333332k..', '..k2k333333k2k..', '...kk444444kk...', '....k44kk44k....', '....k55kk55k....'],
  right: ['................', '.....kkkkkk.....', '....k111111k....', '...k11111111k...', '...k11111122k...', '...k11122222k...', '...k11222262k...', '...k112222222k..', '....k2222277k...', '....k333333k....', '...k33333333k...', '...k33322333k...', '...k33322333k...', '....k444444k....', '....k444444k....', '....k555555k....']
};
const WALK = { v1: ['....k44kk55k....', '....k55k.kk.....'], v2: ['....k55kk44k....', '.....kk.k55k....'], r1: ['...k444kk44k....', '...k55k..k55k...'], r2: ['....k4444k......', '.....k555k......'] };
// Von Hand gezeichnete Figuren (statt Baukasten): spr: { eigen: 'name' }. v/h/s = Schritte vorn, hinten, seitlich
const EIGEN = {
  slapshot: { pal: { l: '#ffe8d4', h: '#5c5048', H: '#8c8278', T: '#2e2e3a', U: '#4a4a5a', P: '#20202a', q: '#3c4a80', W: '#c8c8c8', C: '#24242e', n: '#eca47c', m: '#a04c40', b: '#ececec', B: '#b4b4bc' },
    down: ['................', '.....kkkkkk.....', '....kUUCCCCk....', '...kCCCCCCCCk...', '...kUUUUUUUUk...', '...khsssssshk...', '...kwkwkkwkwk...', '...kBbsnnsbBk...', '....kbbmmbbk....', '...kkTbbbbTkk...', '..kTTTTBBTyyTk..', '..kUTTTTTTyyUk..', '..kskTTTTTTksk..', '...kkPPPPPPkk...', '....kPPkkPPk....', '....kqWkkWqk....'],
    up: ['................', '.....kkkkkk.....', '....kUUCCCCk....', '...kUCCCCCCCk...', '...kCCCCCCCCk...', '...kCCCssCCCk...', '...khhhhhhhhk...', '...kshHhhHhsk...', '....kssssssk....', '...kkTTTTTTkk...', '..kTTTTTTTTTTk..', '..kUTTTTTTTTUk..', '..kskTTTTTTksk..', '...kkPPPPPPkk...', '....kPPkkPPk....', '....kqqkkqqk....'],
    right: ['................', '.....kkkkkk.....', '....kUUCCCCk....', '...kUCCCCCCCk...', '...kCCCUUUUUUUk.', '...khhhsssssk...', '...khhkkkwkwk...', '...kshBbbsnnnk..', '....ksBbbbmbk...', '....kTTbbbbk....', '...kTTTTTBTTk...', '...kTTTUUTTTk...', '...kTTTssTTTk...', '....kPPPPPPk....', '....kPPPPPPk....', '....kqqWWqqk....'],
    v: [['....kPPkkqWk....', '....kqWk.kk.....'], ['....kWqkkPPk....', '.....kk.kWqk....']], h: [['....kPPkkqqk....', '....kqqk.kk.....'], ['....kqqkkPPk....', '.....kk.kqqk....']], s: [['...kPPPkkPPk....', '...kqWk..kqWk...'], ['....kPPPPk......', '.....kqWqk......']] }
};
function eigen(n, dir, f) { const e = EIGEN[n], side = dir === 'left' || dir === 'right', rows = e[side ? 'right' : dir].slice(); if (f === 1 || f === 2) [rows[14], rows[15]] = e[side ? 's' : dir === 'up' ? 'h' : 'v'][f - 1]; return paint(rows, e.pal); }
const chars = {};
function charFrame(spec, dir, f) {
  if (typeof spec === 'string') return art(spec);
  const key = JSON.stringify(spec) + dir + f; if (chars[key]) return chars[key];
  const side = dir === 'left' || dir === 'right', rows = BODY[side ? 'right' : dir].slice();
  if (f === 1) [rows[14], rows[15]] = side ? WALK.r1 : WALK.v1; if (f === 2) [rows[14], rows[15]] = side ? WALK.r2 : WALK.v2;
  const c = spec.eigen ? eigen(spec.eigen, dir, f) : paint(rows, { 1: spec.h || 'e', 2: spec.s || 's', 3: spec.t || 'b', 4: spec.l || 'D', 5: spec.b || 'e', 6: 'k', 7: f === 3 ? 'r' : (spec.s === 'S' ? 'e' : 'S') });
  const q = c.getContext('2d'), p = (x, y, w, h, col) => { q.fillStyle = C[col]; q.fillRect(x, y, w, h); };
  const V = side ? 1 : dir === 'up' ? 2 : 0;
  if (f === 3 && !V) p(7, 8, 2, 1, 'r');
  for (const x of spec.f || []) {
    const [n, col = 'k'] = x.split(':');
    if (n === 'bald') { p(5, 2, 6, 1, spec.s || 's'); p(4, 3, V === 1 ? 7 : 8, 2, spec.s || 's'); p(6, 2, 2, 1, 'w'); }
    if (n === 'long') { if (V === 0) { p(3, 5, 2, 6, spec.h || 'e'); p(11, 5, 2, 6, spec.h || 'e'); } else if (V === 1) p(3, 5, 4, 7, spec.h || 'e'); else p(3, 5, 10, 6, spec.h || 'e'); }
    if (n === 'glasses' && V < 2) { const g = col === 'k' ? 'w' : col; if (V === 0) { p(4, 5, 8, 1, 'k'); p(4, 6, 3, 2, g); p(9, 6, 3, 2, g); p(7, 6, 2, 1, 'k'); p(5, 6, 1, 1, 'k'); p(10, 6, 1, 1, 'k'); } else { p(6, 5, 6, 1, 'k'); p(9, 6, 3, 2, g); p(10, 6, 1, 1, 'k'); } }
    if (n === 'beard' && V < 2) { if (V === 0) { p(4, 7, 8, 1, col); p(5, 8, 6, 2, col); p(7, 8, 2, 1, f === 3 ? 'r' : 'S'); } else { p(8, 7, 4, 1, col); p(7, 8, 5, 2, col); } }
    if (n === 'stache' && V < 2) p(V ? 9 : 5, 7, V ? 4 : 6, 1, col);
    if (n === 'hat') { p(5, 0, 6, 3, col); p(5, 3, 6, 1, 'k'); p(2, 4, 12, 1, col); p(2, 5, 12, 1, 'k'); }
    if (n === 'cap') { p(4, 1, 8, 3, col); p(4, 4, 8, 1, 'k'); if (V === 0) p(3, 4, 10, 1, col); if (V === 1) p(9, 4, 6, 1, col); }
    if (n === 'tie' && V === 0) { p(7, 9, 2, 1, 'w'); p(7, 10, 2, 3, col); }
    if (n === 'shirt' && V === 0) { p(7, 9, 2, 4, col); }
    if (n === 'logo' && V === 0) { p(6, 10, 4, 2, col); }
    if (n === 'cross' && V === 0) { for (let i = 0; i < 3; i++) { p(6 + i, 10 + i, 1, 1, col); p(9 - i, 10 + i, 1, 1, col); } }
    if (n === 'apron' && V === 0) p(5, 10, 6, 4, col);
    if (n === 'phones') { p(4, 1, 8, 1, col); p(2, 5, 2, 3, col); p(12, 5, 2, 3, col); }
    if (n === 'spikes') for (let i = 4; i < 12; i += 2) { p(i, 0, 1, 2, spec.h); p(i, 2, 2, 1, spec.h); }
    if (n === 'antenna') { p(8, 0, 1, 2, 'g'); p(7, 0, 2, 1, col); }
    if (n === 'band') { p(4, 4, 8, 1, col); if (V === 1) p(2, 4, 2, 2, col); }
    if (n === 'horns') { p(3, 1, 2, 2, col); p(11, 1, 2, 2, col); }
    if (n === 'badge' && V === 0) { p(9, 10, 2, 2, 'y'); }
    if (n === 'pony' && V) p(V === 1 ? 2 : 7, 5, 2, 5, spec.h || 'e');
    if (n === 'eyes' && V < 2) { p(V ? 10 : 5, 6, 1, 1, col); if (!V) p(10, 6, 1, 1, col); }
    if (n === 'foil') { p(5, 0, 6, 1, 'w'); p(4, 1, 8, 3, 'g'); p(6, 1, 1, 2, 'w'); p(9, 2, 1, 2, 'd'); p(3, 4, 10, 1, 'g'); }
  }
  let out = c;
  if (dir === 'left') { out = mk(16); const z = out.getContext('2d'); z.translate(16, 0); z.scale(-1, 1); z.drawImage(c, 0, 0); }
  return chars[key] = out;
}
const heroLook = () => ({ h: ['e', 'o', 'd'][S ? S.sex : 0], t: 'g', l: 'd', b: 'k', f: [['band:B'], ['pony', 'band:B'], ['band:B', 'spikes']][S ? S.sex : 0] });

/* ---------- Monster & Objekte: linke Hälfte, wird gespiegelt ---------- */
const HALF = {
  bot: ['.......y', '.......g', '..kkkkkk', '.kgggggg', '.kgkkkkk', '.kgkRRkk', '.kgkRRkk', '.kgkkkkk', '.kggkwkw', '..kkkkkk', 'k.kddddd', 'gkkdBBBd', 'gkkdBBBd', 'k.kddddd', '..kgk...', '.kkkk...'],
  troll: ['.....nnn', 'l...nNNN', 'nl.nNNNN', '.nnnNNNN', '..nNwwNN', '..nNwrNN', '..nNNNNl', '..nNNNNN', '.nNkwkwk', '.nNNkkkk', 'nNNnNNNN', 'nNn.nNNN', 'NNn.nooo', 'nn..oooo', '...nNNn.', '..nnnnn.'],
  amboss: ['........', '........', '........', 'kkkkkkkk', 'kgwwwwww', 'kdgggggg', '.kdddddd', '..kkkddw', '....kddr', '....kddd', '...kkddd', '..kddddk', '.kgggggg', '.kdddddd', '.kkkkkkk', '........'],
  khadd: ['..k.....', '..kk....', '..kvk.kk', '...kvkvv', '...kvvvv', '..kvyyvv', '..kvyrvv', '..kvvvvv', '.kvvkwkw', 'kvvkkkkk', 'kvvvrrrr', 'kvkvvvvv', 'vk.kvvvv', 'k..kvvvv', '..kvvkkk', '..kkkk..'],
  fake: ['........', '...kkkkk', '..kwwwww', '.kwwwwww', '.kwkkkww', '.kwwkkww', '.kwwwwww', '.kwwwwwR', '.kwrwwww', '..kwrrrr', '...kwwww', '..kmkkkk', '.kmmmmmm', 'kmmmmmmm', 'kmmkmmmm', '.kk.kkkk'],
  popul: ['.....kkk', '....keee', '...keeee', '...kesss', '...kskss', '...kssss', 'yy..ksrr', 'yyy.kkrr', 'oyykrrrw', 'oykrrrrw', '.ksrrrrb', '..krrrrb', '...kkrrr', '...kdddd', '...kddk.', '...kkkk.'],
  unruh: ['...R....', '..RR...R', '..ROR.RR', '.RROORRO', '.ROOOOOO', '.ROyyOOy', 'RROkkyyy', 'ROykkyyy', 'ROyyyyyy', 'ROykyyyy', 'ROyykkkk', 'RROyyyyy', '.RROOyyy', '..RRROOO', '..k.RRRR', '.kk..kk.'],
  zombie: ['....gggg', '...gdddd', '..gddddd', '..gdNdNd', '..gddddd', '..gdkkdd', '..gdkkdd', '..gddddd', '.NgdkdkN', 'NNgddddd', 'N.gddddd', '..gdkkkk', '..gddddd', '..gddddd', '.eeeeeee', 'eeoeeoee'],
  popup: ['kkkkkkkk', 'kbbbbbbb', 'kbwbbbbb', 'kwwwwwww', 'kwwwwwww', 'kwwkkwww', 'kwwkkwww', 'kwwwwwww', 'kwwwwwww', 'kwwrwwww', 'kwwwrrrr', 'kwwwwwww', 'kwgggwww', 'kkkkkkkk', '...k....', '..kk....'],
  affe: ['....kkkk', '...keeee', '..keeeee', '..keoooo', '..eookoo', '..eooooo', '...eokko', '.kkeoorr', 'keeeeooo', 'eeeeeeee', 'eekeeooo', 'eekeeooo', 'ookeeeoo', 'ook.eeee', '...keeek', '..kookk.'],
  pilz: ['........', '....kkkk', '..kkRRRR', '.kRRwwRR', 'kRwRwwRR', 'kRRRRRRw', 'kRRwRRRR', '.kkkkkkk', '...kssks', '...ksskk', '...kssss', '...kskrr', '...kssss', '..kkssss', '..k.kkkk', '........'],
  wurm: ['........', '....tttt', '..ttkkkk', '.tkkwkwk', '.tkrrrrr', '.tkkwkwk', '..ttkkkk', '...ttttt', '...toooo', '...ttttt', '...toooo', '..tttttt', '..tooooo', '.ttttttt', 'tyttytty', 'yytyyyty'],
  geist: ['........', '....CCCC', '..CCwwww', '.Cwwwwww', '.Cwkkwww', 'Cwwkkwww', 'Cwwwwwww', 'Cwwwwwkk', 'Cwwwwwkk', 'Cwwwwwww', 'Cwwwwwww', '.Cwwwwww', '.CwwCwww', '..CC.Cww', '......CC', '........'],
  golem: ['....yyyy', '...yOOOO', '...yOwkO', '...yOOOO', '.yyyyOkk', 'yOOyyyyy', 'yOyOOOwO', 'yOyOOwwO', 'yOyOOOwO', 'yOyOOOwO', '.yyOOwww', '..yyyyyy', '..yOOy..', '..yOOy..', '.yyOOy..', '.yyyyy..'],
  schnapp: ['........', '....yyyy', '...yoooo', '..yokkoo', '..yoooow', '..kkkkkk', '.kttttrr', 'kttttrrr', 'ktotttrr', 'ktottttt', 'ksotttww', '.kkttttw', '..kttttw', '..kttttt', '..kddkdd', '..kkkkkk'],
  nerd: ['....kkkk', '...koooo', '..koooRo', '..kossss', '..kkkkkk', '..kkCkks', '...kssss', '...kswws', '....ksss', '..kccccc', '.kccccwc', '.kcccwww', '.kskcccc', '...kdddd', '...kddk.', '...kkkk.'],
  seaman: ['cccccccc', 'cBBBBBBB', 'cBBBBBBB', 'cBBBBBOO', 'cBBBOOss', 'cBBOssss', 'cBBOskks', 'cBBOssss', 'cBOOsssS', 'cBBOsssk', 'cBBBOsss', 'cBNBBOOO', 'cBNBBBOB', 'cttttttt', 'kkkkkkkk', '.kk.....'],
  // Objekte
  truhe: ['........', '........', '........', '..kkkkkk', '.koooooo', 'kooeeeee', 'kooooooo', 'kkkkkkky', 'kyoooykk', 'kyoooyky', 'kyoooyyy', 'kyoooooo', 'kyeeeeee', 'kkkkkkkk', '........', '........'],
  truheauf: ['..kkkkkk', '.keeeeee', 'keeeeeee', 'keDDDDDD', 'keDDDDDD', 'kkkkkkkk', 'kDDDDDDD', 'kkkkkkky', 'kyoooykk', 'kyoooooo', 'kyoooooo', 'kyoooooo', 'kyeeeeee', 'kkkkkkkk', '........', '........'],
  schild: ['........', '........', '.kkkkkkk', '.kottttt', '.ktkkktk', '.kottttt', '.ktkkkkt', '.kottttt', '.kkkkkkk', '......ko', '......ko', '......ko', '......ko', '.....kko', '........', '........'],
  marke: ['...kkkkk', '..kBBBBB', '..kBBBBB', '..kBwwBB', '..kBBwwB', '..kBBBww', '..kBBBBw', '..kBBBBB', '..kbbbbb', '..kbbbbk', '..kbbbk.', '..kbbk..', '..kbk...', '..kk....', '.dddd...', '........'],
  link: ['..BBBBBB', '.BCCCCCC', 'BCbbbbbb', 'BCbkkkkk', 'BCbkkkkk', 'BCbkkkkB', 'BCbkkkBC', 'BCbkkBCC', 'BCbkkkkB', 'BCbkkkkB', 'BCbkkkkB', 'BCbkkkkk', 'BCbkkkkk', 'BCbkkkkk', 'gggggggg', 'dddddddd'],
  baum: ['......ll', '....llnn', '...lnnnn', '..lnnNnn', '..lnNNnn', '.lnnnnnn', '.lnnnnnN', '.lnNnnnn', '.llnnnnn', '..lnnnnl', '..llnnll', '...lllll', '......ee', '......eo', '.....eeo', '.....eee'],
  palme: ['..nn..nn', '.nNNnnNN', 'nNnnNNnn', 'nn..nNNn', 'n..nNnnN', '..nNn.eo', '..nn..eo', '..n...oe', '......eo', '......oe', '......eo', '......eo', '......oe', '.....eeo', '.....eoo', '....eeee'],
  farn: ['........', '........', '........', '.n......', '..n...nN', 'n..n.nN.', '.nn.nN.n', '...nNn.N', '.nnnNNnN', 'nn..nNNN', 'n.nnnnNN', '.nn..nnN', '.n...nnn', '......nn', '........', '........'],
  kaktus: ['......nn', '.....nNN', '.....nNn', '.nn..nNN', 'nNN..nNN', 'nNn..nNn', 'nNNnnnNN', '.nNNNNNN', '..nnnnNn', '.....nNN', '.....nNN', '.....nNn', '.....nNN', '.....nNN', '....tttt', '........'],
  fels: ['........', '........', '........', '.....ddd', '...ddggg', '..dggggg', '.dggwggg', '.dgwgggg', 'dggggggd', 'dgggggdd', 'dggggggg', 'dggdgggg', 'dddddggg', '.ddddddd', '..kkkkkk', '........'],
  grab: ['........', '....dddd', '...dgggg', '..dggggg', '..dggkkk', '..dggggg', '..dgkkkk', '..dggggg', '..dggkkk', '..dggggg', '..dggggg', '..dggggg', '..dggggd', '.eeeeeee', 'eeleelee', '........'],
  tot: ['.e.....e', '.ee.e..e', '..ee.eee', 'e..eeeee', 'ee..eeeo', '.eeeeeoe', '...eeeeo', '.....eeo', '......eo', '......eo', '......oe', '......eo', '......eo', '.....eeo', '....eeoo', '...ee.ee'],
  server: ['kkkkkkkk', 'kddddddd', 'kdkkkkkk', 'kdkNkkRk', 'kddddddd', 'kdkkkkkk', 'kdkykNkk', 'kddddddd', 'kdkkkkkk', 'kdkNkNkk', 'kddddddd', 'kdkkkkkk', 'kdkRkkkk', 'kddddddd', 'kkkkkkkk', 'kk......'],
  regal: ['eeeeeeee', 'eooooooo', 'eoRrBbnN', 'eoRrBbnN', 'eoRrBbnN', 'eeeeeeee', 'eoyomMbB', 'eoyomMbB', 'eoyomMbB', 'eeeeeeee', 'eoNnRrwg', 'eoNnRrwg', 'eoNnRrwg', 'eeeeeeee', 'eooooooo', 'eeeeeeee'],
  saeule: ['.kkkkkkk', '.kwwwwww', '.kgggggg', '..kkkkkk', '...kwggw', '...kwggw', '...kwggw', '...kwggw', '...kwggw', '...kwggw', '...kwggw', '...kwggw', '..kkkkkk', '.kwwwwww', '.kgggggg', '.kkkkkkk'],
  kiste: ['........', '........', 'kkkkkkkk', 'ktoooooo', 'ktkkkkkk', 'ktoooooo', 'ktooooow', 'ktkkkkww', 'ktoooooo', 'ktooooow', 'ktkkkkkk', 'ktoooooo', 'kttttttt', 'kkkkkkkk', '........', '........'],
  tisch: ['........', '........', '........', 'kkkkkkkk', 'kttttttt', 'koooowww', 'koooowww', 'kooooooo', 'kkkkkkkk', '.keek...', '.keek...', '.keek...', '.keek...', '.kkkk...', '........', '........'],
  fass: ['........', '...kkkkk', '..kttttt', '..kooooo', '.kdddddd', '.koooooo', 'kooetooe', 'kooetooe', 'kooetooe', 'kooetooe', '.koooooo', '.kdddddd', '..kooooo', '..kooooo', '...kkkkk', '........'],
  vier: ['kkkkkkkk', 'kwwwwwww', 'kwrwrwrr', 'kwrwrwrw', 'kwrrrwrw', 'kwwwrwrw', 'kwwwrwrr', 'kwwwwwww', 'kwgggggg', 'kwwwwwww', 'kwgggggg', 'kwwwwwww', 'kwwwwwww', 'kkkkkkkk', 'dddddddd', '........'],
  schalter: ['........', '......RR', '.....RRR', '.....RRw', '......RR', '......gg', '......gd', '......gd', '......gd', '..kkkkkk', '.kdddddd', '.kdggggg', '.kdddddd', '.kkkkkkk', '........', '........'],
  obelisk: ['.......k', '......ky', '.....kyO', '....kyOO', '....kyOt', '....kykk', '....kyOt', '....kykk', '....kyOt', '....kykO', '....kyOk', '....kyOO', '...kkyOO', '..ktyyyy', '..kttttt', '..kkkkkk'],
  tesla: ['........', '........', '....kkkk', '...kwwww', '..kwBBBB', '..kwBBBB', '.kkwwwww', 'kwwwwwww', 'kwyywwww', 'kwyywwwr', 'kwwwwwwr', 'kwwwwwww', 'kkkkkkkk', '.kdk....', '.kkk....', '........'],
  poster: ['.kkkkkkk', '.kwwwwww', '.kwrrrrr', '.kwwwwww', '.kwwkkkk', '.kwwksss', '.kwwskss', '.kwwssss', '.kwwwsrr', '.kwwkkkk', '.kwkkkkk', '.kwwwwww', '.kwrrrrr', '.kkkkkkk', '......ee', '......ee'],
  brunnen: ['........', '.....BBB', '...BB.CC', '..B..BCC', '....B.CC', '..ggggCC', '.gBBBBCC', 'gBBCCBCC', 'gBCCBBBB', 'gBBBBCCB', 'gBBCCBBB', '.gBBBBBB', 'dggggggg', 'dggddggd', '.ddddddd', '........'],
  zelt: ['.......y', '......kR', '.....kRw', '....kRww', '...kRRwR', '..kRRwwR', '.kRRwwRR', 'kRRRwwRR', 'kkkkkkkk', '.kRRwRkk', '.kRRwRkk', '.kRRwkkk', '.kRRwkkk', '.kRRwkkk', '.kkkkkkk', '........'],
  thread: ['bbbbbbbb', 'bCCCCCCC', 'bCwwwwww', 'bCwkkkkk', 'bCwwwwww', 'bCwBBBBB', 'bCwwwwww', 'bCwBBBBw', 'bCwwwwww', 'bCwBBBBB', 'bCwwwwww', 'bCwBBwww', 'bCwwwwww', 'bCCCCCCC', 'bbbbbbbb', '........']
};
// Mod-Formen: 24x24 (linke Hälfte 12 breit)
const BIG = {
  rocco: ['..........RR', '.........RRw', '.k......RRwC', '.kR....kRRCC', '.kRR..kRRRRR', '..kRRkRRyyRR', '..kRRRRykyRR', '...kRRRyyyRR', '....kRRRRRRR', '.kkkkkRRkwkw', 'kRRRRkkRRkkk', 'kRwwRRRkRRRR', 'kRwRRRRRkkkk', 'kRRRkRRRRwCC', '.kkRkkRRRwCC', 'kwwkk.kRRwCC', 'kwyk..kRRRww', 'kwwk..kRRRRR', '.kk...kRkkkk', '.....kRRk...', '.....kRRk...', '....kkRRkk..', '...kddkddk..', '...kkkkkkk..'],
  slapshot: ['......yy..yy', '......yyyyyy', '.....kDDDDDD', '....kDdDDDDD', '....kddddddd', '....kskkkkks', '....kkwRRwkk', '....kskkkkks', '.k..kgwwwsSS', 'ksk.kwwwkwkw', 'kssk.kwwkkkk', '.kDDkkwwwwww', '.kDDkDDwwwww', '..kDkDDDwwww', '..kkDDDDDgww', '...kDDDDDDDg', '...kDDDDDyRR', '...kDDDDDyyy', '....kDDDDDDD', '....kkkkkkkk', '....kdDkkdDk', '....kDDk....', '....kBBk....', '...kgggk....'],
  florian: ['.........yyy', '.......yyywy', '......kwwwww', '.....kwwgwww', '.....kwsssss', '....kwwskyss', '....kwwsssss', '....kwwwssss', 'y...kwwwwsrr', 'y..k.kwwwwww', 'yyyyyykkkkkk', 'y..kkkvvvvvw', 'y.kvvvvvvvvw', '.kvvvvvvvvww', 'kwkvvvvvvvvy', 'kkkvvyvvvvyy', '..kvvvyvvvvy', '..kvvvvyvvvv', '..kvvvvvvvvv', '.kvvvvvvvvvv', '.kvvvvvvvvvv', '.kyyyyyyyyyy', '..kkkkkkkkkk', '............'],
  suicique: ['kkkkkkkkkkkk', 'kwwwwwwwwwww', 'kwkkkwwkwkkk', 'kwwwwwwwwwww', '.kwkkkkkkkkk', '..kwwwwwwwww', '..kwkkkwwwkk', '..kwkRkwwwkR', '..kwkkkwwwkk', '..kwwwwwwwww', 'kk.kwwkkkkkk', 'kgkkwkwkwkwk', 'kgkkwwkkkkkk', '.kgkwwwwwwww', '.kggkkkkkkkk', '..kgkBwBwBwB', '...kkwBwBwBw', '....kBwBwBwB', '....kwBwBwBw', '...kBwBwBwBw', '...kwBwBwBwB', '...kkkkkkkkk', '....kddkkddk', '....kkkkkkkk'],
  leviathan: ['.........cck', '.......cckCC', '...k..kCCCCC', '...kckCCyyCC', '...kcCCykyCC', '....kCCCyyCC', '....kCCCCCCC', '....kCCwkwkw', '.kk..kCkkkkk', 'kCCk.kCCwkwk', 'kCcCk.kCCCCC', '.kCcCkkbbbbb', '..kCcCCbNbNb', '..kkCcCbbbbb', '.kCkkCCbNbNb', 'kCcCkkCbbbbb', 'kCcCCkCCCCCC', '.kCcCCCCccCC', '..kkCCCccCCC', '....kkCCCCCc', '..kkkkkCCCcc', '.kCCCCCCCCCC', '..kccccccccc', '...kkkkkkkkk'],
  kern: ['...R....R...', '....R..R....', '..kkkkkkkkkk', '.kdddddddddd', '.kdkkkkkkkkk', '.kdkbbbbbbbb', '.kdkbRRbbbbb', '.kdkbRyRbbbb', '.kdkbbRRbbbb', '.kdkbbbbbbbb', '.kdkbbwbwbwb', '.kdkbwbwbwbw', '.kdkkkkkkkkk', '.kdddddddddd', '..kkkkkkkkkk', 'R..kdkdkdkdk', '.R.kdkdkdkdk', '..RkdNdkdRdk', '.RRkdkdkdkdk', 'R..kdkdkdkdk', '..kkkkkkkkkk', '.R.k.R..k.R.', 'R..R..R.R..R', '............'],
  kampf: ['..y.y.y.....', '..yyyyy..RR.', '.kRRRRRk.RRR', '.kRwwRRk..RR', '.kRwkRRk...R', '.kRRRRRk..RR', '.kRkkkRkkRRR', '..kRRRkRRRRR', '...kRRRRRRRR', '...kRRRRRwww', '..kRRRRRRwkk', '..kRRkRRRwww', '.kRRk.kRRwkk', '.kRk..kRRwww', 'kRRk..kRRRRR', 'kyyk..kRRRRR', '.kk...kRRkkk', '......kRRk..', '......kRRk..', '......kRRk..', '.....kRRRk..', '.....kkkkk..', '............', '............'],
  vapor: ['.....w..ww..', '...ww.wwwwww', '..wwwwwwCCCC', '.wwCCCwCCCCC', '.wCCCCCCkkCC', 'wwCCCCCkRRkC', 'wCCCCCCkRykC', '.wCCCCCCkkCC', '.wwCCCCCCCCC', 'w.wCCCCkkkkk', 'ww.CCCkwkwkw', '.wwwCCkkkkkk', '..wCCCkwkwkw', '.wwCCCCkkkkk', 'wwCCCCCCCCCC', 'wCCCcCCCCCCC', 'wCCccwCCCCww', '.wCCcwwCCwww', '..wCCcwCCCwC', 'w..wwCCCCCCC', 'ww...wwCCCwC', '.www..wwwCCC', '...w....wwww', '.......w..ww']
};
const arts = {};
// art('troll'), art('troll|N=R,n=r') = Palettentausch
function art(n) {
  if (arts[n]) return arts[n];
  const [b, m] = n.split('|'), map = {}; if (m) for (const p of m.split(',')) { const [a, z] = p.split('='); map[a] = z; }
  return arts[n] = paint(HALF[b] || BIG[b], map, true);
}
const whites = new Map();
function whiteOf(img) { if (whites.has(img)) return whites.get(img); const c = mk(img.width, img.height), q = c.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, 99, 99); whites.set(img, c); return c; }

/* ---------- Bodenkacheln ---------- */
const GROUND = {
  gras: ['#00a000', ['#00c020', 14], ['#008000', 12]], wiese: ['#20a820', ['#55ff55', 6], ['#108010', 12], ['#ffff55', 1]], pfad: ['#c08848', ['#a87030', 14], ['#d8a860', 10]],
  platz: ['#a8a8a8', 'brick', '#888888'], dschungel: ['#007830', ['#00a040', 14], ['#005820', 16]], laub: ['#4c6810', ['#6c8c18', 12], ['#384c08', 14], ['#aa5500', 5]], sand: ['#f0d080', ['#d8b060', 12], ['#fff0b0', 8]], sandpfad: ['#d8a860', ['#c08848', 14], ['#f0d080', 6]],
  rot: ['#a85030', ['#c06840', 12], ['#803820', 14]], arena: ['#d8b070', ['#b89050', 16], ['#aa0000', 1]], teppich: ['#780038', 'check', '#8c1048'], parkett: ['#b06820', 'plank', '#804810'], fliese: ['#3858a8', 'brick', '#284080'], grau: ['#586858', ['#445044', 14], ['#708070', 10]], kies: ['#787878', ['#606060', 18], ['#989898', 12]],
  matsch: ['#485020', ['#383c10', 16], ['#606c30', 10]], steg: ['#805020', 'plank', '#583000'], metall: ['#485068', 'plate', '#687090'], kabel: ['#303848', 'plate', '#00aa00'], leer: ['#d0d0d0', ['#b8b8b8', 10], ['#ffffff', 10]], beta: ['#b8b8c8', 'brick', '#9898b0'],
  post: ['#f0f0ff', 'line', '#c8c8f0'], post2: ['#d8d8f8', 'line', '#aaaae0'], wasser: ['#0040c0', 'wave', '#4080ff'], sumpfw: ['#285838', 'wave', '#488858'], lava: ['#a82000', 'wave', '#ff9020'], nichts: ['#181828', ['#282848', 5], ['#5555ff', 1]],
  wand: ['#787878', 'wall', '#484848'], holzwand: ['#905828', 'wall', '#603810'], mwand: ['#282c40', 'plate', '#485068'], kwand: ['#582868', 'wall', '#381048'], pwand: ['#3048a0', 'line', '#203080'], dach: ['#b02820', 'tiles', '#781010'], dachb: ['#2850b0', 'tiles', '#183070'], dachg: ['#208030', 'tiles', '#105018']
};
const tiles = {};
function ground(n, v = 0, f = 0) {
  const key = n + v + '_' + f; if (tiles[key]) return tiles[key];
  const [base, ...sp] = GROUND[n], c = mk(16), q = c.getContext('2d'), r = mulberry(hash(n) + v * 77), p = (x, y, w, h, col) => { q.fillStyle = col; q.fillRect(x, y, w, h); };
  p(0, 0, 16, 16, base);
  if (Array.isArray(sp[0])) for (const [col, k] of sp) for (let i = 0; i < k; i++) p(r() * 16 | 0, r() * 16 | 0, r() < .3 ? 2 : 1, 1, col);
  else { const [st, col] = sp, d = (x, y, w, h) => p(x, y, w, h, col);
    if (st === 'brick') { d(0, 7, 16, 1); d(0, 15, 16, 1); d(7, 0, 1, 7); d(15, 8, 1, 7); if (v % 3 === 0) d(3, 3, 2, 1); }
    if (st === 'wall') { for (let y = 3; y < 16; y += 4) d(0, y, 16, 1); for (let y = 0; y < 4; y++) for (let x = y % 2 * 4 + 3; x < 16; x += 8) d(x, y * 4, 1, 3); p(0, 0, 16, 1, '#ffffff44'); }
    if (st === 'check') { d(0, 0, 8, 8); d(8, 8, 8, 8); } if (st === 'plank') { for (let y = 3; y < 16; y += 4) d(0, y, 16, 1); d(v * 5 % 14, 0, 1, 3); d((v * 5 + 7) % 14, 8, 1, 3); }
    if (st === 'plate') { d(0, 0, 16, 1); d(0, 0, 1, 16); d(3, 3, 1, 1); d(12, 3, 1, 1); d(3, 12, 1, 1); d(12, 12, 1, 1); if (v % 4 === 1) d(5, 7, 6, 2); }
    if (st === 'line') { d(0, 15, 16, 1); if (v % 4) { d(2, 4, 9, 1); d(2, 8, v % 2 ? 12 : 6, 1); } } if (st === 'tiles') for (let y = 0; y < 4; y++) { d(0, y * 4 + 3, 16, 1); for (let x = y % 2 * 2 + 1; x < 16; x += 4) d(x, y * 4, 1, 3); }
    if (st === 'wave') for (let i = 0; i < 5; i++) d((r() * 13 + f * 2 | 0) % 14, i * 3 + 1, 3 + (r() * 2 | 0), 1); }
  return tiles[key] = c;
}
const WATER = new Set(['wasser', 'sumpfw', 'lava']);
// passierbare Deko
const decos = {};
function deco(n, v) {
  const k = n + v; if (decos[k]) return decos[k]; const c = mk(16), q = c.getContext('2d'), r = mulberry(hash(k)), p = (x, y, w, h, col) => { q.fillStyle = C[col]; q.fillRect(x, y, w, h); };
  for (let i = 0; i < 4; i++) { const x = 1 + r() * 12 | 0, y = 3 + r() * 10 | 0;
    if (n === 'blume') { p(x, y, 3, 1, 'RyMw'[v % 4]); p(x + 1, y - 1, 1, 3, 'RyMw'[v % 4]); p(x + 1, y, 1, 1, 'y'); } if (n === 'halm') { p(x, y, 1, 3, 'N'); p(x + 2, y - 1, 1, 4, 'n'); p(x + 1, y + 1, 1, 2, 'l'); }
    if (n === 'stein') { p(x, y, 3, 2, 'd'); p(x, y, 2, 1, 'g'); } if (n === 'knochen') { p(x, y, 4, 1, 'w'); p(x, y - 1, 1, 3, 'w'); p(x + 3, y - 1, 1, 3, 'w'); i++; } if (n === 'pixel') { p(x, y, 2, 2, 'BCMN'[(v + i) % 4]); } if (n === 'zettel') { p(x, y, 4, 3, 'w'); p(x + 1, y + 1, 2, 1, 'd'); i++; } }
  return decos[k] = c;
}
