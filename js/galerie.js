'use strict';
// Übersicht: Porträt (spricht auf Klick), daneben die Figur von vorn und einmal im Kreis laufend
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, alle = [], GR = rampe('#3c6430 #4c7c38 #609440 #7cac4c');
const wiese = new Bild(56, 38).fuell(0, 0, 56, 38, (x, y) => ton(GR, .45 + (rausch(x / 9, y / 6, 2) - .5) * .7, x, y, .8));
for (const n in LEUTE) {
  const s = LEUTE[n], k = document.createElement('div'); k.className = 'k';
  const p = document.createElement('button'), pc = document.createElement('canvas'), re = document.createElement('div'), f = document.createElement('canvas'), t = document.createElement('p'), na = document.createElement('b'), ro = document.createElement('small');
  p.setAttribute('aria-label', s.n + ' sprechen lassen'); pc.width = pc.height = 48; pc.style.cssText = 'width:144px;height:144px'; p.append(pc); f.className = 'f'; f.width = 56; f.height = 38; na.textContent = s.n; ro.textContent = s.rolle; t.className = 's'; t.textContent = s.spruch ? '„' + s.spruch + '“' : ''; if (!s.spruch) t.remove();
  re.append(na, ro, f); k.append(p, re); if (s.spruch) k.append(t);
  document.getElementById(n.startsWith('newbie') ? 'held' : s.mod ? 'mods' : 'begleiter').append(k);
  const e = { n, q: pc.getContext('2d'), f: f.getContext('2d'), p: [malPortraet(n, 0).leinwand(), malPortraet(n, 1).leinwand(), n === 'slapshot' ? null : malPortraet(n, 0, 1).leinwand()], rede: 0, v: alle.length * 37 }; p.onclick = () => { e.rede = t0 + 90; if (still) zeig(); }; alle.push(e);
}
let t0 = 0, z0 = 0; const leinen = new Map(), lw = b => leinen.get(b) || (leinen.set(b, b.leinwand()), leinen.get(b));
function zeig() { for (const e of alle) { const zu = (t0 + e.v) % 170 < 5; e.q.drawImage(e.p[e.rede > t0 && t0 >> 2 & 1 ? 1 : zu && e.p[2] ? 2 : 0], 0, 0); e.f.drawImage(lw(wiese), 0, 0); const r = ['vorn', 'rechts', 'hinten', 'links'][Math.floor(t0 / 48) % 4], sch = still ? 0 : [1, 0, 2, 0][t0 >> 2 & 3]; e.f.fillStyle = 'rgba(16,24,48,.4)'; e.f.fillRect(6, 34, 17, 3); e.f.fillRect(34, 34, 17, 3); e.f.drawImage(lw(gestalt(e.n, 'vorn', 0, zu)), 0, -1); e.f.drawImage(lw(gestalt(e.n, still ? 'rechts' : r, sch)), 28, sch ? -2 : -1); } }
zeig(); if (!still) requestAnimationFrame(function l(z) { requestAnimationFrame(l); if (z - z0 < 33) return; z0 = z; t0++; zeig(); });
