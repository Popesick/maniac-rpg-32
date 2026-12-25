'use strict';
// Probe-Bildschirm: Startseite mit Brunnen, Newbie und Slapshot
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
let t = 0, dialog = null, alt = false;
const FIG = [{ n: 'newbie', x: 22, y: 20, bl: 0 }, { n: 'slapshot', x: 26, y: 20, bl: 97 }];
// Ablauf: Standbild unten (Boden), dann alles nach Tiefe sortiert. Nur Wasser, Figuren und Marke ändern sich.
const grund = new Bild(BW, BH); boden(grund);
const dinge = [], neu = (y, d) => dinge.push({ y, d });
const BX = Math.round(BRX - 32.5) - KX, BY = Math.round(BRY - 46) - KY, brunnenB = brunnen(), hausB = haus(), baeume = [...Array(7).keys()].map(baum), buesche = [0, 1, 2, 3].map(busch), schildB = schild(), markeB = marke();
const HX = 31 * T - 7 - KX, HY = 15 * T - 97 - KY;
grund.schatten(BRX - KX + 5, BRY - KY + 11, 35, 15); // Schlagschatten nach rechts unten
grund.fuell(HX + 6, HY + 97, 124, 7, (x, y) => { const c = grund.get(x, y); return c === LEER ? undefined : mal(c, .58, .62, .74); });
neu(15 * T - 2, b => b.setz(hausB, HX, HY)); neu(20 * T - 5, b => { b.setz(brunnenB, BX, BY); });
for (let y = 8; y < 28; y++) for (let x = 16; x < 40; x++) { const z = pflanze(x, y), v = Math.floor(h2(x, y, 60) * 7), X = x * T - KX, Y = y * T - KY, dx = Math.floor(h2(x, y, 61) * 5) - 2, dy = Math.floor(h2(x, y, 62) * 4) - 2; if (z === 't') { grund.schatten(X + 12, Y + 13, 17, 7, .68); neu((y + 1) * T + dy, b => b.setz(baeume[v], X - 12 + dx, Y - 29 + dy)); } if (z === 'f') { grund.schatten(X + 10, Y + 14, 11, 4); neu((y + 1) * T, b => b.setz(buesche[v & 3], X - 4, Y - 3)); } }
grund.schatten(36 * T - KX + 11, 17 * T - KY - 2, 9, 3); neu(17 * T, b => b.setz(schildB, 36 * T - KX - 2, 16 * T - KY - 7));
grund.schatten(24.5 * T - KX, 24 * T - KY - 3, 7, 3);
for (const f of FIG) grund.schatten((f.x + .5) * T - KX + 2, (f.y + 1) * T - KY - 3, 10, 4, .55);
dinge.sort((a, b) => a.y - b.y);
const steh = new Bild(BW, BH), deck = new Bild(BW, BH); // hinter / vor den Figuren
{ const fy = 21 * T; for (const d of dinge) d.d(d.y <= fy ? steh : deck); }
const figB = Object.fromEntries(FIG.map(f => [f.n, [figur(f.n), figur(f.n, true)]])), gesicht = [portraet(0), portraet(1)].map(b => b.leinwand());
// Licht: warm von links oben, kühl nach rechts unten
const licht = document.createElement('canvas'); licht.width = BW; licht.height = BH; { const q = licht.getContext('2d'), g = q.createLinearGradient(0, 0, BW, BH); g.addColorStop(0, 'rgba(255,214,140,.20)'); g.addColorStop(.45, 'rgba(255,200,140,.05)'); g.addColorStop(1, 'rgba(40,30,90,.24)'); q.fillStyle = g; q.fillRect(0, 0, BW, BH); }

const buch = {};
function zeichen(col) { if (buch[col]) return buch[col]; const o = {}; for (const k in FONT) { let a = FONT[k].findIndex(v => v), e = FONT[k].findLastIndex(v => v); if (a < 0) { o[k] = { w: 3 }; continue; } const c = document.createElement('canvas'); c.width = 7; c.height = 9; const q = c.getContext('2d'); for (const [f, d] of [['#101024', 1], [col, 0]]) { q.fillStyle = f; for (let x = a; x <= e; x++) for (let y = 0; y < 8; y++) if (FONT[k][x] >> y & 1) q.fillRect(x - a + d, y + d, 1, 1); } o[k] = { c, w: e - a + 1 }; } return buch[col] = o; }
function text(s, x, y, col = '#f8f8f8', max = 1e9) { const z = zeichen(col); for (const c of s) { if (max-- <= 0) break; const g = z[c] || z['?']; if (g.c) cx.drawImage(g.c, x, y); x += g.w + 1; } return x; }
const breite = s => [...s].reduce((a, c) => a + (zeichen('#f8f8f8')[c] || { w: 5 }).w + 1, 0);
function umbruch(s, w) { const o = []; let l = ''; for (const q of s.split(' ')) { if (l && breite(l + ' ' + q) > w) { o.push(l); l = q; } else l = l ? l + ' ' + q : q; } o.push(l); return o; }
function fenster(x, y, w, h) {
  const F = rampe('#101848 #182464 #203480 #2c4898 #3c60b0'), b = new Bild(w, h); b.fuell(0, 0, w, h, (i, j) => { const e = Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j); if (e < 2) return; const r = Math.min(i, j, w - 1 - i, h - 1 - j); if (r === 0 || e === 2) return hex('#181828'); if (r === 1) return i === 1 || j === 1 ? hex('#f8f8f8') : hex('#a8a8c0'); if (r === 2) return i === 2 || j === 2 ? hex('#c8c8d8') : hex('#787890'); if (r === 3) return hex('#181838'); return ton(F, 1 - j / h, i, j, .9); }); return b.leinwand();
}
const fen = fenster(0, 0, 312, 56), TXT = umbruch('Willkommen beim Pubquiz! Ich bin Slapshot, Mod, Quizmaster und Zombiefilm-Kenner.', 232);
const puffer = new Bild(BW, BH), zwischen = cx.createImageData(BW, BH);
function bild() {
  puffer.d.set(grund.d); wasser(puffer, t); puffer.setz(steh, 0, 0); sprudel(puffer, BX, BY, t);
  for (const f of FIG) { const zu = (t + f.bl) % 190 < 7, at = Math.floor((t + f.bl) / 34) % 2; const b = figB[f.n][zu ? 1 : 0], X = f.x * T - KX - 4, Y = (f.y + 1) * T - KY - 34; // Atmen: Oberkörper einen Pixel tiefer, Beine bleiben
    for (let y = 0; y < 32; y++) for (let x = 0; x < 24; x++) { const c = b.d[y * 24 + x]; if (c !== LEER) puffer.set(X + x, Y + y + (at && y < 24 ? 1 : 0), c); } }
  const mY = Math.round(Math.sin(t / 22) * 2); puffer.setz(markeB, 24 * T - KX, 23 * T - KY - 9 + mY);
  for (let i = 0; i < 5; i++) { const p = (t / 2 + i * 13) % 40; if (p < 26) puffer.set(24.5 * T - KX + Math.sin(i * 2.4 + p / 9) * 9, 24 * T - KY - 2 - p, hex(i & 1 ? '#f0fcff' : '#84c4fc')); }
  puffer.setz(deck, 0, 0);
  for (let i = 0; i < 4; i++) { const p = (t / 3 + i * 14) % 56, R = 2 + p / 11, X = HX + 99 + p * .35 + Math.sin(p / 8 + i) * 2, Y = HY - 1 - p * .5; puffer.fuell(Math.floor(X - R), Math.floor(Y - R), Math.ceil(R * 2 + 1), Math.ceil(R * 2 + 1), (x, y) => { if (Math.hypot(x - X, y - Y) > R || (BAYER[(y & 3) * 4 + (x & 3)] / 16) < p / 56) return; return hex(x + y < X + Y ? '#e8e4ec' : '#b8b4c8'); }); }
  const d = zwischen.data; puffer.d.forEach((v, k) => { d[k * 4] = v >> 16; d[k * 4 + 1] = v >> 8 & 255; d[k * 4 + 2] = v & 255; d[k * 4 + 3] = 255; }); cx.putImageData(zwischen, 0, 0);
  cx.drawImage(licht, 0, 0);
  if (dialog) { const n = Math.floor((t - dialog.t0) * .8), ganz = TXT.join('').length; cx.drawImage(fen, 4, 181); cx.fillStyle = '#181828'; cx.fillRect(10, 185, 50, 50); cx.fillStyle = '#c8c8d8'; cx.fillRect(10, 185, 50, 1); cx.fillRect(10, 185, 1, 50); cx.drawImage(gesicht[n < ganz && (t >> 2) & 1 ? 1 : 0], 11, 186); text('Slapshot', 68, 189, '#ffe070'); let r = n; TXT.forEach((l, i) => { if (r > 0) text(l, 68, 203 + i * 12, '#f8f8f8', r); r -= l.length; }); if (n >= ganz && t % 40 < 26) text('▼', 300, 222); }
}
const altB = new Image(); altB.src = 'vergleich/alt.png';
function zeichne() { if (alt && altB.complete) cx.drawImage(altB, 0, 0); else bild(); }
function groesse() { const d = devicePixelRatio || 1, v = document.getElementById('wrap'), s = Math.min(v.clientWidth * d / BW, v.clientHeight * d / BH), k = s >= 2 ? Math.floor(s) : s; cv.style.width = BW * k / d + 'px'; cv.style.height = BH * k / d + 'px'; }
const reden = () => { if (alt) umschalten(); dialog = dialog ? null : { t0: ruhig ? t - 999 : t }; zeichne(); };
const umschalten = () => { alt = !alt; document.getElementById('va').textContent = alt ? 'Neu zeigen' : 'Alt zeigen'; zeichne(); };
document.getElementById('di').onclick = reden; document.getElementById('va').onclick = umschalten; cv.onclick = reden;
addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); reden(); } if (e.key === 'v') umschalten(); });
addEventListener('resize', groesse); altB.onload = zeichne; groesse(); zeichne();
let letzte = 0; function lauf(z) { requestAnimationFrame(lauf); if (z - letzte < 32) return; letzte = z; t += 2; zeichne(); } if (!ruhig) requestAnimationFrame(lauf);
