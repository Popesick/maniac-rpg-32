'use strict';
// 3D-Dungeon: Labyrinth-Generator (fester Seed), Ich-Ansicht mit frei gleitender Bewegung wie in Wolfenstein 3D, Automap mit Nebel
// Texturen und Figuren dafür stehen in forum3d.js
// Eine Dungeon-Karte ist eine normale Karte mit fp:true. Einträge haben statt Koordinaten tief (0 = Eingang, 1 = tiefster Punkt).
const FDIR = ['up', 'right', 'down', 'left'], VH = 176, HOR = 86;
const FWINKEL = { up: -Math.PI / 2, right: 0, down: Math.PI / 2, left: Math.PI }, HALB = .28; // Blickwinkel, halbe Breite der Heldin
function buildFp(id) {
  const d = MAPS[id], w = d.w, h = d.h, N = w * h, r = mulberry(d.seed), at = (x, y) => y * w + x;
  const m = { id, d, w, h, g: Array(N).fill(d.gr), o: Array(N).fill(d.wand), dc: Array(N).fill(null), v: new Uint8Array(N).map(() => r() * 8 | 0) };
  const inn = (x, y) => x > 2 && y > 2 && x < w - 3 && y < h - 3, open = (x, y) => inn(x, y) && !m.o[at(x, y)], D4 = Object.values(DIR), nb = (x, y) => D4.filter(([a, b]) => open(x + a, y + b)).length;
  const X0 = 3, Y0 = h - 4, // ringsum bleibt Mauer für Nischen frei
    st = [[X0, Y0]]; m.o[at(X0, Y0)] = null;
  while (st.length) { const [x, y] = st[st.length - 1], c = D4.filter(([a, b]) => inn(x + 2 * a, y + 2 * b) && m.o[at(x + 2 * a, y + 2 * b)]); if (!c.length) { st.pop(); continue; } const [a, b] = c[r() * c.length | 0]; m.o[at(x + a, y + b)] = null; m.o[at(x + 2 * a, y + 2 * b)] = null; st.push([x + 2 * a, y + 2 * b]); }
  const dist = () => { const s = new Int32Array(N).fill(-1), q = [at(X0, Y0)]; s[q[0]] = 0; for (let i = 0; i < q.length; i++) { const x = q[i] % w, y = q[i] / w | 0; for (const [a, b] of D4) { const n = at(x + a, y + b); if (open(x + a, y + b) && s[n] < 0) { s[n] = s[q[i]] + 1; q.push(n); } } } return s; };
  const dead = () => { const l = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (open(x, y) && nb(x, y) === 1 && (x !== X0 || y !== Y0)) l.push([x, y]); return l; };
  // Ende: tiefste Sackgasse vor dem Auflockern, bleibt unberührt
  let s = dist(); const end = dead().sort((p, q) => s[at(...q)] - s[at(...p)])[0], fern = (x, y, n) => Math.abs(x - end[0]) + Math.abs(y - end[1]) > n;
  for (const [x, y] of dead()) if (fern(x, y, 0) && r() < .45) { const c = D4.filter(([a, b]) => inn(x + 2 * a, y + 2 * b) && m.o[at(x + a, y + b)] && fern(x + 2 * a, y + 2 * b, 0)); if (c.length) { const [a, b] = c[r() * c.length | 0]; m.o[at(x + a, y + b)] = null; } }
  for (let k = 0, t = 0; k < 3 && t < 80; t++) { const x = 3 + 2 * (r() * ((w - 7) / 2) | 0), y = 3 + 2 * (r() * ((h - 7) / 2) | 0); if (!fern(x + 1, y + 1, 5) || (x < 7 && y > h - 10)) continue; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) m.o[at(x + i, y + j)] = null; k++; }
  s = dist(); const max = s[at(...end)], used = new Set([at(X0, Y0), at(...end)]); m.ents = [];
  const [ea, eb] = D4.find(([a, b]) => open(end[0] + a, end[1] + b)), vor = [end[0] + ea, end[1] + eb]; used.add(at(...vor));
  for (const e of d.ents) {
    let p; if (e.tief === 'ende') p = end; else if (e.tief === 'vor') p = vor; else {
      const c = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = at(x, y); if (used.has(i)) continue; const free = D4.filter(([a, b]) => open(x + a, y + b));
        if (e.gang ? open(x, y) && nb(x, y) === 2 : (!m.o[i] ? nb(x, y) === 1 : free.length === 1 && !D4.some(([a, b]) => used.has(at(x + a, y + b)))) && free.length) { const q = s[at(x + free[0][0], y + free[0][1])]; c.push([Math.abs(q / max - e.tief) + (m.o[i] ? .03 : 0), x, y]); } }
      if (!c.length) throw Error('Kein Platz für ' + id + '/' + e.id); c.sort((a, b) => a[0] - b[0]); p = [c[0][1], c[0][2]]; m.o[at(...p)] = null; }
    used.add(at(...p)); m.ents.push({ ...e, x: p[0], y: p[1], dir: 'down' });
  }
  return m;
}
/* ---------- Texturen: je Helligkeitsstufe und Größe (64, 32, 16) ein fertiges Farbfeld ---------- */
const STUFEN = 18, stufe = t => t < .7 ? 0 : Math.min(STUFEN - 1, (t - .7) * 2.6 | 0), FTEX = {}, dunkelB = new Map();
// Bild -> f(Stufe, Größe) = Uint32Array; Leuchtfarben (glut) werden kaum dunkler
function textur(b, nebel, glut) {
  const gross = [b.d]; for (let k = 0, n = b.w; k < 2; k++, n >>= 1) { const v = gross[k], o = new Int32Array(n * n / 4); for (let y = 0; y < n / 2; y++) for (let x = 0; x < n / 2; x++) { let r = 0, g = 0, l = 0; for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = v[(y * 2 + j) * n + x * 2 + i]; r += c >> 16; g += c >> 8 & 255; l += c & 255; } o[y * n / 2 + x] = r >> 2 << 16 | g >> 2 << 8 | l >> 2; } gross.push(o); }
  const N = hex(nebel), aus = [];
  return (s, k) => { const i = s * 3 + k; if (aus[i]) return aus[i]; const v = gross[k], o = new Uint32Array(v.length), t = Math.min(.94, s / (STUFEN - 1) * .97); for (let j = 0; j < o.length; j++) { const c = v[j], q = misch(c, N, glut.has(b.d === v ? c : -1) ? t * .3 : t); o[j] = 0xff000000 | (q & 255) << 16 | (q >> 8 & 255) << 8 | q >> 16; } return aus[i] = o; };
}
function fpTex(stil) { if (FTEX[stil]) return FTEX[stil]; const t = FORUM[stil](), glut = new Set((t.glut || []).map(hex)), f = b => textur(b, t.nebel, glut); return FTEX[stil] = { nebel: t.nebel, wand: t.wand.map(f), boden: t.boden.map(f), decke: t.decke.map(f) }; }
function dunkler(im, s, nebel) { if (!s) return im; let a = dunkelB.get(im); if (!a) dunkelB.set(im, a = []); if (a[s]) return a[s]; const c = mk(im.width, im.height), q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = Math.min(.94, s / (STUFEN - 1) * .97); q.fillStyle = nebel; q.fillRect(0, 0, im.width, im.height); return a[s] = c; }

const FP = {
  cv: null, key: '', z: new Float32Array(W), fx: 0, fy: 0, a: 0, v: 0, w: 0, tipp: {}, weg: 0, zuletzt: 0, st: '', sa: 0,
  // Automap: je Karte ein String aus 0 (unbekannt) und 1 (gesehen)
  fog(id = S.map) { const M = buildMap(id); S.fog = S.fog || {}; if (!S.fog[id] || S.fog[id].length !== M.w * M.h) S.fog[id] = '0'.repeat(M.w * M.h); return S.fog[id]; },
  // Hat jemand Feld oder Blickrichtung von außen gesetzt (Laden, Falle, Drehtür), springt die Kamera dorthin
  sync() { const ort = World.m.id + World.x + ',' + World.y; if (ort !== this.st) { this.st = ort; this.fx = World.x + .5; this.fy = World.y + .5; this.v = this.w = 0; this.a = FWINKEL[World.dir]; } else if (World.dir !== this.richtung()) this.a = FWINKEL[World.dir]; },
  richtung() { return FDIR[(Math.round(this.a / (Math.PI / 2)) + 1 & 3)]; },
  see() { this.sync(); const M = World.m, f = this.fog().split(''), see = (x, y) => { if (x >= 0 && y >= 0 && x < M.w && y < M.h) f[y * M.w + x] = '1'; };
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) see(World.x + i, World.y + j);
    for (let n = -10; n <= 10; n++) { const w = this.a + n * .068, dx = Math.cos(w) * .1, dy = Math.sin(w) * .1; let x = this.fx, y = this.fy; for (let i = 0; i < 38; i++) { x += dx; y += dy; const X = x | 0, Y = y | 0; see(X, Y); if (!World.free(X, Y, true)) break; } }
    S.fog[S.map] = f.join(''); S.fd = World.dir; this.sa = this.a; },
  enter(fresh) { if (fresh) { const k = FDIR.find(k => World.free(World.x + DIR[k][0], World.y + DIR[k][1])); if (k) World.dir = k; } else if (S.fd) World.dir = S.fd; this.st = ''; this.see(); },
  // Gehen und Drehen gleichzeitig, weich an- und auslaufend. Ein kurzer Tipp wirkt ein paar Bilder nach, damit er nie verloren geht.
  input() {
    this.sync(); if (G.tick - this.zuletzt > 3) { this.v = this.w = 0; this.tipp = {}; } this.zuletzt = G.tick;
    const an = k => { if (hit(k)) this.tipp[k] = 5; const t = this.tipp[k] > 0; if (t) this.tipp[k]--; return held[k] || t ? 1 : 0; }, vor = an('up'), rueck = an('down'), links = an('left'), rechts = an('right'), lauf = held.run;
    this.w += ((rechts - links) * (lauf ? .058 : .044) - this.w) * .3; this.v += ((vor - rueck * .75) * (lauf ? .125 : .082) - this.v) * .22; if (Math.abs(this.w) < .001) this.w = 0; if (Math.abs(this.v) < .002) this.v = 0;
    if (this.w) { this.a = Math.atan2(Math.sin(this.a + this.w), Math.cos(this.a + this.w)); World.dir = this.richtung(); if (Math.abs(this.a - this.sa) > .25) this.see(); }
    if (this.v) this.gleite(Math.cos(this.a) * this.v, Math.sin(this.a) * this.v);
  },
  // Bewegung mit Abprall: Mauern und Figuren schieben zurück, schräg gleitet man daran entlang
  gleite(dx, dy) {
    const X = this.fx, Y = this.fy, X0 = World.x, Y0 = World.y; let x = X + dx, y = Y + dy;
    for (let n = 0; n < 2; n++) for (const [i, j] of [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) { const a = X0 + i, b = Y0 + j; if (World.free(a, b)) continue; const px = clamp(x, a, a + 1), py = clamp(y, b, b + 1), ex = x - px, ey = y - py, l = Math.hypot(ex, ey); if (l >= HALB) continue; if (l) { x = px + ex / l * HALB; y = py + ey / l * HALB; } else { x = X; y = Y; } }
    const s = Math.hypot(x - X, y - Y); if (s < Math.abs(this.v) * .3) { if (Math.abs(this.v) > .03 && G.tick - (World.bt || -99) > 40) { World.bt = G.tick; sfx('bump'); } this.v *= .6; }
    if (!World.free(x | 0, y | 0) && ((x | 0) !== X0 || (y | 0) !== Y0)) return;
    this.fx = x; this.fy = y; this.weg += s; if (this.weg > .8) { this.weg = 0; sfx('step', World.m.d.step); }
    if ((x | 0) !== X0 || (y | 0) !== Y0) { World.x = x | 0; World.y = y | 0; this.st = World.m.id + World.x + ',' + World.y; World.steps++; this.see(); World.arrive(); }
  },
  // Ein ganzes Feld auf einmal (für das automatische Durchspielen)
  walk(x, y) { World.x = x; World.y = y; World.len = World.t = 1; World.steps++; this.see(); },
  // Wen oder was hat man direkt vor sich?
  ziel() { this.sync(); let best = null, wert = 9; const c = Math.cos(this.a), s = Math.sin(this.a); for (const e of World.ents) { if (!World.solid(e)) continue; const x = e.x + .5 - this.fx, y = e.y + .5 - this.fy, l = Math.hypot(x, y); if (l > 1.45) continue; const q = (x * c + y * s) / l; if (q < .78 || (e.x !== World.x && e.y !== World.y && !World.free(e.x, World.y, true) && !World.free(World.x, e.y, true))) continue; const w = l * (2 - q); if (w < wert) { wert = w; best = e; } } return best; },
  render() {
    this.sync(); const M = World.m, tex = fpTex(M.d.stil), dx = Math.cos(this.a), dy = Math.sin(this.a), px = this.fx - dx * .14, py = this.fy - dy * .14, T2 = .85, F = W / 2 / T2, WH = .8, key = [px, py, this.a, M.id].join();
    if (!this.cv) { this.cv = mk(W, VH); this.q = this.cv.getContext('2d'); this.im = this.q.createImageData(W, VH); this.b = new Uint32Array(this.im.data.buffer); }
    this.cam = { px, py, dx, dy, F, WH, nebel: tex.nebel }; if (key === this.key) return; this.key = key;
    const b = this.b, z = this.z, w = M.w, o = M.o, lx = dx + dy * T2, ly = dy - dx * T2, sx = -2 * dy * T2 / W, sy = 2 * dx * T2 / W;
    // Boden und Decke zeilenweise
    for (let y = 0; y < VH; y++) { const q = WH / 2 * F / Math.abs(y + .5 - HOR); if (q > 14) { b.fill(0xff000000 | (n => (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16)(hex(tex.nebel)), y * W, y * W + W); continue; }
      const k = q > 4.5 ? 2 : q > 2 ? 1 : 0, n = 64 >> k, s = stufe(q), t = y < HOR ? tex.decke : tex.boden, A = t[0](s, k), B = t[1](s, k); let u = px + (lx + sx / 2) * q, v = py + (ly + sy / 2) * q; const du = sx * q, dv = sy * q;
      for (let i = y * W, e = i + W; i < e; i++) { const U = Math.floor(u), V = Math.floor(v); b[i] = (U + V & 1 ? B : A)[((v - V) * n | 0) * n + ((u - U) * n | 0)]; u += du; v += dv; } }
    // Mauern spaltenweise
    for (let x = 0; x < W; x++) {
      const rx = lx + sx * (x + .5), ry = ly + sy * (x + .5), ix = Math.abs(1 / rx), iy = Math.abs(1 / ry), gx = rx < 0 ? -1 : 1, gy = ry < 0 ? -1 : 1; let mx = Math.floor(px), my = Math.floor(py), side = 0, n = 0, ax = (rx < 0 ? px - mx : mx + 1 - px) * ix, ay = (ry < 0 ? py - my : my + 1 - py) * iy;
      do { if (ax < ay) { ax += ix; mx += gx; side = 0; } else { ay += iy; my += gy; side = 1; } } while (n++ < 60 && mx >= 0 && my >= 0 && mx < w && my < M.h && !o[my * w + mx]);
      const t = Math.max(.05, side ? ay - iy : ax - ix); z[x] = t; let u = side ? px + t * rx : py + t * ry; u -= Math.floor(u); if (side ? ry > 0 : rx < 0) u = 1 - u;
      const hh = WH * F / t, y0 = HOR - hh / 2, k = hh > 44 ? 0 : hh > 22 ? 1 : 2, g = 64 >> k, va = M.v[clamp(my, 0, M.h - 1) * w + clamp(mx, 0, w - 1)], tx = tex.wand[(va + side) % 8](Math.min(STUFEN - 1, stufe(t) + side * 2), k), U = Math.min(g - 1, u * g | 0), dv = g / hh, a = Math.max(0, Math.ceil(y0 - .5)), e = Math.min(VH, Math.ceil(y0 + hh - .5)); let v = (a + .5 - y0) * dv;
      for (let i = a * W + x, j = a; j < e; j++, i += W) { b[i] = tx[(v | 0) * g + U]; v += dv; }
    }
    this.q.putImageData(this.im, 0, 0);
  },
  draw() {
    this.render(); const jx = G.shake ? rnd(5) - 2 : 0; rect(0, 0, W, H, C.k); cx.drawImage(this.cv, jx, jx); const { px, py, dx, dy, F, WH, nebel } = this.cam, marks = World.marks(), z = this.z;
    const L = World.ents.map(e => { const a = e.x + .5 - px, b = e.y + .5 - py; return { e, t: a * dx + b * dy, s: -a * dy + b * dx }; }).filter(o => o.t > .3 && o.t < 9).sort((a, b) => b.t - a.t);
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, VH); cx.clip();
    for (const o of L) { const e = o.e, im0 = entImg(e), im = dunkler(im0, stufe(o.t), nebel), m = F / o.t, X = W / 2 + o.s * m, foot = HOR + WH / 2 * m, g = e.flach ? .72 / im.width : Math.min(e.k === 'link' ? .8 : .76, im.height * .0148) / im.height, wi = im.width * g * m, hy = (e.flach ? .24 : im.height * g) * m, bob = e.flach || e.k === 'link' ? 0 : e.k === 'save' ? (Math.sin(G.tick / 22) * .02 - .06) * m : 0, x0 = X - wi / 2, von = Math.max(0, Math.ceil(x0 - .5)), bis = Math.min(W, Math.ceil(x0 + wi - .5));
      // sichtbare Spalten am Stück zeichnen
      let vis = false; for (let x = von; x < bis; x++) { if (z[x] < o.t) continue; let x2 = x + 1; while (x2 < bis && z[x2] >= o.t) x2++; vis = true; cx.save(); cx.beginPath(); cx.rect(x, 0, x2 - x, VH); cx.clip(); if (!e.flach && e.k !== 'link') { cx.globalAlpha = .4; cx.drawImage(schattenB(), X - wi * .5, foot - .035 * m, wi, .07 * m); cx.globalAlpha = 1; } cx.drawImage(im, Math.round(x0), Math.round(e.flach ? foot - hy * .5 : foot - hy + bob), Math.round(wi), Math.round(hy)); cx.restore(); x = x2; }
      const k = marks.find(k => k.e === e); if (k && vis && !G.busy && z[clamp(X | 0, 0, W - 1)] > o.t) cx.drawImage(merke('ziel' + !!k.main, () => zielblase(k.main).leinwand()), (X | 0) - 6, Math.max(26, foot - hy - 17 - (G.tick >> 4 & 1) * 2) | 0); }
    cx.restore();
    const e = !G.busy && this.ziel(); if (e) { const s = 'Enter: ' + ({ npc: 'reden', chest: 'öffnen', sign: 'lesen', save: 'Lesezeichen', foe: 'kämpfen' }[e.k] || 'ansehen'); rect((W - tlen(s) * 6 - 10) >> 1, 162, tlen(s) * 6 + 10, 11, C.k); ctext(s, 164, C.y); }
    dosBox(0, VH, 254, 64); S.party.forEach((k, i) => { const x = 9 + (i & 1) * 121, y = VH + 9 + (i >> 1) * 25, q = stats(k), v = S.mem[k]; text(nameOf(k).slice(0, 18), x, y, v.hp <= 0 ? C.d : v.hp < q.hp * .3 ? C.R : C.w); bar(x, y + 10, 112, v.hp, q.hp, v.hp < q.hp * .3 ? C.R : C.N); bar(x, y + 15, 112, v.mp, q.mp, C.B); });
    dosBox(254, VH, 66, 64); this.map(260, VH + 5, 6, this.fx - 4.5, this.fy - 4.5, 9, 9);
    // Kompassband
    dosBox(120, 1, 80, 20); cx.save(); cx.beginPath(); cx.rect(125, 4, 70, 14); cx.clip(); for (let i = 0; i < 16; i++) { let d = i * Math.PI / 8 - Math.PI / 2 - this.a; d = Math.atan2(Math.sin(d), Math.cos(d)); const x = Math.round(160 + d * 34); if (Math.abs(d) > 1.2) continue; if (i % 4) rect(x, i % 2 ? 11 : 9, 1, i % 2 ? 2 : 5, C.g); else text('NOSW'[i >> 2], x - 3, 7, i ? C.w : C.y); } cx.restore(); rect(159, 17, 3, 1, C.y);
    if (this.banner_()) { const n = World.banner.n, bw = tlen(n) * 6 + 24; dosBox((W - bw) >> 1, 24, bw, 22); ctext(n, 31, C.w); }
  },
  banner_: () => World.banner && World.banner.t > G.tick && !G.layers.length,
  // x0, y0 dürfen krumm sein: die kleine Karte gleitet mit
  map(X, Y, s, x0, y0, nx, ny, big) { const M = World.m, f = this.fog(), marks = big ? World.marks() : [], P = (x, y) => [Math.round(X + (x - x0) * s), Math.round(Y + (y - y0) * s)]; rect(X, Y, nx * s, ny * s, C.k); cx.save(); cx.beginPath(); cx.rect(X, Y, nx * s, ny * s); cx.clip();
    for (let y = Math.floor(y0); y < y0 + ny; y++) for (let x = Math.floor(x0); x < x0 + nx; x++) { if (x < 0 || y < 0 || x >= M.w || y >= M.h || f[y * M.w + x] !== '1') continue; const [a, b] = P(x, y), w = M.o[y * M.w + x]; rect(a, b, s, s, w ? C.B : C.D); if (w) rect(a, b, s - 1, s - 1, C.b); }
    for (const e of World.ents) { if (f[e.y * M.w + e.x] !== '1') continue; const [a, b] = P(e.x, e.y), col = marks.some(k => k.e === e) && G.tick >> 4 & 1 ? C.y : { link: C.C, save: C.N, npc: C.w, chest: F('t_' + M.id + e.id) ? C.d : C.O, sign: C.t }[e.k] || (e.flach ? C.m : C.R); rect(a + 1, b + 1, s - 2, s - 2, col); }
    const [a, b] = P(this.fx, this.fy); for (let i = 2; i < 6; i++) rect(Math.round(a + Math.cos(this.a) * i) - (i < 4 ? 1 : 0), Math.round(b + Math.sin(this.a) * i) - (i < 4 ? 1 : 0), i < 4 ? 2 : 1, i < 4 ? 2 : 1, C.w); rect(a - 2, b - 2, 4, 4, C.M); cx.restore(); },
  async automap() { const M = World.m, s = Math.min(8, Math.floor(188 / M.h)), X = (W - M.w * s) >> 1; const L = push({ draw: () => { dosBox(4, 4, 312, 232, M.d.n); this.map(X, 18, s, 0, 0, M.w, M.h, true); [['Du', C.M], ['Weg', C.C], ['Figur', C.w], ['Truhe', C.O], ['Speichern', C.N], ['Sonst', C.R]].reduce((x, [t, c]) => { rect(x, 224, 5, 5, c); return text(t, x + 7, 223, C.w) + 5; }, 14); const f = this.fog(), n = M.o.filter(o => !o).length, k = M.o.filter((o, i) => !o && f[i] === '1').length; ctext(`Erkundet: ${Math.floor(k / n * 100)}%`, 211, C.C); } }); await pause('map'); drop(L); }
};
