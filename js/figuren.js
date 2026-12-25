'use strict';
// Figuren von Hand gerastert: 24 x 32 Pixel, stehen auf einer 16er-Kachel. Licht kommt von links oben.
const HAUT = { l: '#ffe6c8', s: '#f4c494', S: '#d8946a', t: '#a85c40' };
const FIGUR = {
  newbie: {
    pal: { ...HAUT, o: '#26181c', 1: '#3c2014', 2: '#683c20', 3: '#965c2c', 4: '#c88c48', a: '#24387c', b: '#3c60c0', c: '#80a4f0', e: '#20182c', i: '#3870a8', w: '#f8f4ec', m: '#b05848',
      g: '#d4d0cc', G: '#a4a0a8', H: '#706c80', x: '#80502c', X: '#54301c', y: '#f0cc60', p: '#646078', P: '#464258', q: '#2e2a3c', r: '#8c5c38', R: '#543420' },
    z: ['..........oo...oo.......',
      '........oo43oo432o......',
      '......oo4443344332oo....',
      '.....o34443344333332o...',
      '....o3444334433333322o..',
      '....o3343344333333222o..',
      '....occcbbbbbbbbbbaaao..',
      '....obbbbbbbbbbbaaaaao..',
      '....o33l3ss3sss3sS322o..',
      '....o3slssssssssssSS2o..',
      '....oSslseesssseesSSSo..',
      '....oSslswisssswisSSSo..',
      '....oSslsweslsSwesSSto..',
      '.....oslssssssSsssSSo...',
      '......osssssmmsssSSo....',
      '.......ooSsssssSSoo.....',
      '.......oggottttogGo.....',
      '......oggwgottoGGGHo....',
      '.....oggwwggooGGGGGHo...',
      '....ogggowwgggGGGoGGHo..',
      '....oggGowgggGGGGoGHHo..',
      '....oggGowgggGGGHoGHHo..',
      '....oslSoxxxyyxxXoSSto..',
      '....osSSoggGGGGHHoSSto..',
      '.....ooogGGGGHHHHoooo...',
      '.......oppppoPPPPqo.....',
      '.......opppPoPPPqqo.....',
      '.......opppPoPPPqqo.....',
      '.......orrrRooRRRRo.....',
      '......orrrrRooRRRRRo....',
      '......oRRRRRooRRRRRo....',
      '.......oooooooooooo.....'],
    zu: { 10: '....oSslssssssssssSSSo..', 11: '....oSslseesssseesSSSo..', 12: '....oSslsssslsSsssSSto..' }
  },
  slapshot: {
    pal: { ...HAUT, o: '#14101a', 1: '#1e1e2a', 2: '#303040', 3: '#48485e', 4: '#70708c', h: '#5c5048', H: '#8c8278', k: '#0c0c14', w: '#f8f8f8', e: '#4a2c1c', c: '#d8dce0', n: '#eca47c', m: '#a04c40', b: '#f8f4ee', B: '#d4d0d8', V: '#a09cb0',
      T: '#34343f', U: '#585868', D: '#22222c', y: '#ffe070', Y: '#c08c28', p: '#40404e', P: '#2e2e3a', q: '#4c60a4', Q: '#304070', W: '#dcdce0' },
    z: ['........................',
      '........oooooooo........',
      '......oo33433322oo......',
      '....o34433333222221o....',
      '...o3443333322222211o...',
      '...o3433333322222111o...',
      '...o3333322222221111o...',
      '...o3444444444333222o...',
      '...o4433333333322221o...',
      '...o1111111111111111o...',
      '...ohkkkkkkkkkkkkkkho...',
      '...ohskwewknnkwewkSho...',
      '...ohskcecklnkcecKSho...',
      '...oBskkkkklnkkkkkSVo...',
      '...oBbbssslnnnSSSbBVo...',
      '...oBbbbbbbbbbbbbBBVo...',
      '...oVbbbbbmmmmbbbBBVo...',
      '....oBbbbbbbbbbbBBVo....',
      '....ooVbbbbbbbbBBVoo....',
      '...oUTToVbbbbbbBVoTDo...',
      '..oUUTTTToVbbBVoTTTDDo..',
      '..oUTTTTTToBBVoTTTTTDo..',
      '..oUTToUTTTTTyyTDoTTDo..',
      '..oUTToUTTTTTyYTDoTTDo..',
      '..oUTToTTTTTTTTTDoTDDo..',
      '..oslSoTTTTTTTTTDoSSto..',
      '..osSSoTTTTTTTTDDoSSto..',
      '...oooopppPoPPPPDoooo...',
      '......oppPPoPPPPDo......',
      '.....oqqqWqooqWqQQo.....',
      '.....oWWWWWooWWWWVo.....',
      '......oooooooooooo......'].map(z => z.replace('K', 'k')),
    zu: { 11: '...ohskSSSknnkSSSkSho...', 12: '...ohskeeeklnkeeekSho...' }
  }
};
function figur(name, blinzelt) { const f = FIGUR[name]; return raster(f.z.map((z, i) => blinzelt && f.zu[i] || z), f.pal); }

// Porträt Slapshot, 48 x 48, gemalt aus schattierten Formen
function portraet(mund = 0) {
  const b = new Bild(48, 48), haut = rampe('#7c4438 #b06c50 #d8946a #f0b888 #fcd8b0'), bart = rampe('#78748c #a4a0b4 #ccc8d4 #ece8ec #ffffff'), stoff = rampe('#0c0a14 #181822 #262632 #3a3a4a #5c5c74');
  const ell = (cx, cy, rx, ry, r, fn = v => v, w = () => 1) => b.fuell(0, 0, 48, 48, (x, y) => { const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, q = u * u + v * v; if (q > 1 || !w(x, y)) return; const z = Math.sqrt(1 - q); return ton(r, fn(Math.max(0, .18 + .82 * (-u * .5 - v * .5 + z * .72)), x, y), x, y, .55); });
  b.fuell(0, 0, 48, 48, (x, y) => ton(rampe('#141c34 #1c2c4c #284468 #386084'), .85 - Math.hypot(x - 12, y - 10) / 48, x, y, .9));
  ell(24, 56, 25, 19, stoff);                                             // Schultern
  ell(8.5, 25, 3, 4.5, haut); ell(39.5, 25, 3, 4.5, haut, v => v * .7);   // Ohren
  ell(24, 24, 15, 17, haut);                                              // Gesicht
  b.fuell(8, 18, 4, 8, (x, y) => ton(rampe('#443a38 #6c6058 #968c80'), h2(x, y >> 1), x, y)); b.fuell(36, 18, 4, 8, (x, y) => ton(rampe('#342c2c #544a48 #786c68'), h2(x, y >> 1), x, y)); // Schläfen
  // Bart: unten Vollbart mit Strähnen, oben Schnurrbart
  const straehne = (v, x, y) => v * .8 + .16 + (rausch(x / 1.7 + Math.sin(y / 5) * 1.4, y / 6, 3) - .5) * .55;
  ell(24, 33, 15.5, 13.5, bart, straehne, (x, y) => y > 25 + Math.max(0, 7 - Math.abs(x - 23.5)) * .5 - Math.max(0, Math.abs(x - 23.5) - 11) * 1.4);
  ell(19, 32.5, 6.5, 3.4, bart, (v, x, y) => straehne(v, x, y) + .2); ell(29, 32.5, 6.5, 3.4, bart, (v, x, y) => straehne(v, x, y) + .08);
  b.fuell(20, 35, 9, 4, (x, y) => { const k = Math.abs(x - 24); if (y === 35 && k < 5) return hex('#8c4038'); if (mund && y < 38 && k < 4 - (y - 36)) return y === 37 ? hex('#c86858') : hex('#481c20'); if (!mund && y === 36 && k < 3) return hex('#d88470'); });
  ell(24, 28, 3.6, 3.8, haut, v => v * .95 + .12);                        // Nase
  b.fuell(21, 31, 7, 1, (x) => x === 22 || x === 26 ? haut[0] : haut[1]);
  // Brille
  for (const X of [11, 26]) { b.fuell(X, 19, 11, 8, (x, y) => { const i = x - X, j = y - 19, rn = i === 0 || i === 10 || j === 0 || j === 7; if ((i === 0 || i === 10) && (j === 0 || j === 7)) return; if (rn) return hex('#0c0c14'); if (j === 1) return haut[1]; if (j > 1 && j < 6 && i > 1 && i < 9) { const p = Math.hypot(i - 5, (j - 3.4) * 1.05); if (p < 1.1) return hex('#10141c'); if (p < 2.1) return hex(i < 5 ? '#94603a' : '#6c4024'); return j === 2 ? hex('#5c3830') : hex('#f4f0ec'); } return haut[3]; }); b.set(X + 3, 21, hex('#ffffff')); b.set(X + 2, 22, hex('#d8ecf8')); b.set(X + 4, 21, hex('#ffffff')); }
  b.fuell(22, 21, 4, 1, () => hex('#0c0c14')); b.fuell(8, 21, 3, 1, () => hex('#0c0c14')); b.fuell(37, 21, 3, 1, () => hex('#0c0c14'));
  // Baseballcap: eng anliegende Haube mit Nähten, Schirm als Sichel über der Stirn
  ell(24, 16, 16, 14.5, stoff, (v, x, y) => v * .95 - ([0, -8.5, 8.5].some(k => Math.abs(x - 23.5 - k * Math.sqrt(Math.max(0, (y - 1) / 14))) < .6) ? .2 : 0), (x, y) => y < 16);
  b.fuell(22, 1, 4, 2, (x, y) => stoff[y === 1 ? 4 : 2]);
  b.fuell(7, 10, 34, 10, (x, y) => { const u = (x - 23.5) / 16.5, o = 11 + u * u * 5, un = 16.6 + u * u * 2.2; if (Math.abs(u) > 1 || y < o || y > un) return; return y - o < 1 ? stoff[u < .45 ? 4 : 3] : un - y < 1 ? stoff[0] : ton(stoff, .62 - u * .22 - (y - o) * .05, x, y, .5); });
  b.fuell(9, 17, 30, 3, (x, y) => { const u = (x - 23.5) / 16.5; if (y > 16.6 + u * u * 2.2 && y < 18.4 + u * u * 1.4) return mal(b.get(x, y), .62, .56, .6); });
  // Mod-Abzeichen
  b.fuell(37, 42, 6, 6, (x, y) => { const i = x - 37, j = y - 42; if ((i === 0 || i === 5) && (j === 0 || j === 5)) return; return i + j < 4 ? hex('#ffe890') : i + j < 7 ? hex('#f0c040') : hex('#a87020'); });
  return b;
}
