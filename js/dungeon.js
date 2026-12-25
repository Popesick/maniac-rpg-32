'use strict';
// 3D-Dungeon: Labyrinth-Generator (fester Seed), schrittweise Ich-Ansicht, Automap mit Nebel
// Eine Dungeon-Karte ist eine normale Karte mit fp:true. Einträge haben statt Koordinaten tief (0 = Eingang, 1 = tiefster Punkt).
const FDIR = ['up', 'right', 'down', 'left'], TX = 32, VH = 176, HOR = 86;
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
/* ---------- Wandtexturen 32x32 ---------- */
const FTEX = {};
function fpTex(style) {
  if (FTEX[style]) return FTEX[style];
  const P = { amt: ['#8a9a78', '#6c7c5c', '#5a3a1c', '#b0a888', '#585858'], studio: ['#583080', '#40206a', '#c0c0c0', '#303050', '#181828'], brand: ['#702018', '#4a1010', '#201010', '#3a2020', '#181010'] }[style];
  const tex = fn => { const c = mk(TX), q = c.getContext('2d'), p = (x, y, w, h, col) => { q.fillStyle = C[col] || col; q.fillRect(x, y, w, h); }; fn(p); return shades(c); };
  const base = (p, v) => { const r = mulberry(v * 91 + 5); p(0, 0, 32, 32, P[0]);
    if (style === 'amt') { for (let x = 0; x < 32; x += 8) p(x, 0, 1, 20, P[1]); p(0, 20, 32, 12, P[2]); p(0, 20, 32, 1, '#c89858'); for (let x = 3; x < 32; x += 8) p(x, 23, 1, 8, '#3a2410'); }
    if (style === 'studio') { for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x += 8) { p(x, y, 8, 1, P[1]); p(x, y, 1, 8, P[1]); p(x + 3, y + 3, 2, 2, '#7848a8'); } p(0, 30, 32, 2, P[2]); }
    if (style === 'brand') { for (let y = 0; y < 32; y += 6) { p(0, y, 32, 1, P[1]); for (let x = (y / 6 % 2) * 5; x < 32; x += 10) p(x, y, 1, 6, P[1]); } for (let i = 0; i < 9; i++) p(r() * 30 | 0, r() * 30 | 0, 3, 1, '#a03828'); }
    for (let i = 0; i < 14; i++) p(r() * 32 | 0, r() * 28 | 0, 1, 1, P[1]); };
  const sign = [ // Bilder an der Wand
    p => { p(8, 5, 16, 13, 'k'); p(9, 6, 14, 11, 'w'); p(9, 6, 14, 2, 'b'); for (let y = 10; y < 16; y += 2) p(10, y, 6 + y % 5, 1, 'd'); },
    style === 'amt' ? p => { p(7, 4, 18, 14, 'k'); p(8, 5, 16, 12, 'D'); p(10, 8, 12, 5, 'r'); p(11, 9, 3, 3, 'R'); p(16, 9, 2, 3, 'R'); p(20, 9, 1, 3, 'R'); } : style === 'studio' ? p => { p(6, 4, 20, 15, 'k'); p(8, 6, 16, 11, 'C'); p(10, 8, 4, 4, 's'); p(18, 8, 4, 4, 's'); p(9, 13, 6, 4, 'r'); p(17, 13, 6, 4, 'b'); } : p => { for (let i = 0; i < 12; i++) p(8 + i + i % 3, 3 + i * 2, 2, 3, i % 2 ? 'O' : 'y'); },
    style === 'brand' ? p => { p(7, 7, 18, 9, 'k'); p(9, 9, 14, 1, 'R'); p(9, 12, 14, 1, 'R'); for (let i = 0; i < 9; i++) { p(11 + i, 7 + i, 2, 1, 'w'); p(20 - i, 7 + i, 2, 1, 'w'); } } : p => { p(12, 3, 8, 8, 'k'); p(13, 4, 6, 6, 'w'); p(16, 5, 1, 3, 'k'); p(16, 7, 2, 1, 'r'); }];
  const w = [0, 1].map(v => tex(p => base(p, v))), t = { wand: [w[0], w[1], w[0], w[1], w[0], ...sign.map((f, i) => tex(p => { base(p, i); f(p); }))] };
  t.boden = tex(p => { p(0, 0, 32, 32, P[3]); for (let i = 0; i < 32; i += 16) { p(0, i, 32, 1, P[4]); p(i, 0, 1, 32, P[4]); } const r = mulberry(8); for (let i = 0; i < 30; i++) p(r() * 32 | 0, r() * 32 | 0, 2, 1, P[4]); });
  t.decke = tex(p => { p(0, 0, 32, 32, P[4]); p(0, 0, 32, 1, 'k'); p(0, 0, 1, 32, 'k'); if (style !== 'brand') p(10, 13, 12, 6, '#e8e8c0'); else p(5, 14, 20, 2, '#c04010'); });
  return FTEX[style] = t;
}
const SHN = 7;
function shades(c) { const a = c.getContext('2d').getImageData(0, 0, TX, TX).data, out = []; for (let l = 0; l < SHN; l++) { const f = 1 - l * .14, o = new Uint32Array(TX * TX); for (let i = 0; i < o.length; i++) o[i] = 0xff000000 | (a[i * 4 + 2] * f & 255) << 16 | (a[i * 4 + 1] * f & 255) << 8 | (a[i * 4] * f & 255); out.push(o); } return out; }
const darks = new Map();
function darkOf(img, l) { if (!l) return img; let a = darks.get(img); if (!a) darks.set(img, a = []); if (a[l]) return a[l]; const c = mk(img.width, img.height), q = c.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(0,0,0,${l * .13})`; q.fillRect(0, 0, 99, 99); return a[l] = c; }

const FP = {
  cv: null, key: '', z: new Float32Array(W), turn: 0, tdir: 0, mv: 0,
  // Automap: je Karte ein String aus 0 (unbekannt) und 1 (gesehen)
  fog(id = S.map) { const M = buildMap(id); S.fog = S.fog || {}; if (!S.fog[id] || S.fog[id].length !== M.w * M.h) S.fog[id] = '0'.repeat(M.w * M.h); return S.fog[id]; },
  see() { const M = World.m, f = this.fog().split(''), see = (x, y) => { if (x >= 0 && y >= 0 && x < M.w && y < M.h) f[y * M.w + x] = '1'; }, [dx, dy] = DIR[World.dir]; let x = World.x, y = World.y; for (let n = 0; n < 3; n++) { for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (n === 0 || (dx ? i === 0 : j === 0)) see(x + i, y + j); x += dx; y += dy; see(x, y); if (!World.free(x, y, true)) break; } S.fog[S.map] = f.join(''); S.fd = World.dir; },
  enter(fresh) { if (fresh) { const k = FDIR.find(k => World.free(World.x + DIR[k][0], World.y + DIR[k][1])); if (k) World.dir = k; } else if (S.fd) World.dir = S.fd; this.turn = 0; this.see(); },
  input() { // Rückgabe wird nicht gebraucht; Drehen und Schritt laufen als kurze Animation
    if (this.turn > 0) { this.turn--; return; }
    const i = FDIR.indexOf(World.dir), want = k => { const h = hit(k); return h ? 2 : held[k] ? 1 : 0; };
    for (const [k, s] of [['left', -1], ['right', 1]]) if (want(k)) { World.dir = FDIR[(i + s + 4) % 4]; this.tdir = s; this.turn = held.run ? 6 : 9; sfx('move'); this.see(); return; }
    for (const [k, s] of [['up', 1], ['down', -1]]) { const w = want(k); if (!w) continue; const [dx, dy] = DIR[World.dir], x = World.x + dx * s, y = World.y + dy * s, e = World.entAt(x, y); if (s > 0 && w === 2 && e && World.solid(e)) { World.use(e); return; } this.walk(x, y, s); return; }
  },
  walk(x, y, s) { if (!World.free(x, y)) { if (!World.bt || G.tick - World.bt > 22) { World.bt = G.tick; sfx('bump'); } return; } this.mv = s; World.x = x; World.y = y; World.len = World.t = held.run ? 7 : 11; World.steps++; sfx('step', World.m.d.step); this.see(); },
  render() {
    const M = World.m, tex = fpTex(M.d.stil), d = DIR[World.dir], base = { up: -Math.PI / 2, right: 0, down: Math.PI / 2, left: Math.PI }[World.dir], a = base - this.tdir * (this.turn / (held.run ? 6 : 9)) * Math.PI / 2 * (this.turn ? 1 : 0), f = World.t / World.len * this.mv, dx = Math.cos(a), dy = Math.sin(a);
    const px = World.x + .5 - d[0] * f - dx * .45, py = World.y + .5 - d[1] * f - dy * .45, T2 = .85, F = W / 2 / T2, WH = .8, key = [px, py, a, M.id].join();
    if (!this.cv) { this.cv = mk(W, VH); this.q = this.cv.getContext('2d'); this.im = this.q.createImageData(W, VH); this.b = new Uint32Array(this.im.data.buffer); }
    this.cam = { px, py, dx, dy, F, T2, WH }; if (key === this.key) return; this.key = key;
    const b = this.b, z = this.z, sh = t => Math.min(SHN - 1, Math.max(0, (t - .8) * 1.1 | 0));
    for (let x = 0; x < W; x++) {
      const c = (x + .5) / W * 2 - 1, rx = dx - dy * T2 * c, ry = dy + dx * T2 * c; let mx = Math.floor(px), my = Math.floor(py), side = 0, n = 0; const ix = Math.abs(1 / rx), iy = Math.abs(1 / ry), sx = rx < 0 ? -1 : 1, sy = ry < 0 ? -1 : 1; let ax = (rx < 0 ? px - mx : mx + 1 - px) * ix, ay = (ry < 0 ? py - my : my + 1 - py) * iy;
      do { if (ax < ay) { ax += ix; mx += sx; side = 0; } else { ay += iy; my += sy; side = 1; } } while (n++ < 40 && mx >= 0 && my >= 0 && mx < M.w && my < M.h && !M.o[my * M.w + mx]);
      const t = Math.max(.05, side ? ay - iy : ax - ix); z[x] = t; const u0 = side ? px + t * rx : py + t * ry; let u = (u0 - Math.floor(u0)) * TX | 0; if (side ? ry > 0 : rx < 0) u = TX - 1 - u; if (side ? ry < 0 : rx > 0) u = u & 31;
      const hh = WH * F / t, y0 = HOR - hh / 2, y1 = HOR + hh / 2, va = M.v[clamp(my, 0, M.h - 1) * M.w + clamp(mx, 0, M.w - 1)], tx = tex.wand[(va + (side ? 1 : 0)) % 8][Math.min(SHN - 1, sh(t) + side)];
      for (let y = 0; y < VH; y++) { const i = y * W + x; if (y >= y0 && y < y1) b[i] = tx[Math.min(31, (y - y0) / hh * TX | 0) * TX + (u & 31)]; else { const q = WH / 2 * F / Math.abs(y + .5 - HOR), wx = px + rx * q, wy = py + ry * q; b[i] = (y < HOR ? tex.decke : tex.boden)[sh(q)][((wy - Math.floor(wy)) * TX | 0) * TX + ((wx - Math.floor(wx)) * TX | 0)]; } }
    }
    this.q.putImageData(this.im, 0, 0);
  },
  draw() {
    this.render(); const jx = G.shake ? rnd(5) - 2 : 0; rect(0, 0, W, H, C.k); cx.drawImage(this.cv, jx, jx); const { px, py, dx, dy, F, T2, WH } = this.cam, marks = World.marks();
    const L = World.ents.map(e => { const a = e.x + .5 - px, b = e.y + .5 - py; return { e, t: a * dx + b * dy, s: -a * dy + b * dx }; }).filter(o => o.t > .6 && o.t < 7).sort((a, b) => b.t - a.t);
    cx.save(); cx.beginPath(); cx.rect(0, 0, W, VH); cx.clip();
    for (const o of L) { const e = o.e, im0 = entImg(e), l = Math.min(6, Math.max(0, (o.t - .8) * 1.1 | 0)), im = darkOf(im0, l), sz = (e.flach ? .4 : e.big ? .74 : .56) * F / o.t, X = W / 2 + o.s / o.t * F, foot = HOR + WH / 2 * F / o.t, bob = e.k === 'foe' || e.big ? Math.sin(G.tick / 16) * 2 / o.t : 0, hy = e.flach ? sz * .3 : sz, x0 = Math.round(X - sz / 2), wi = Math.round(sz); let vis = false;
      for (let x = Math.max(0, x0); x < Math.min(W, x0 + wi); x++) if (o.t < this.z[x] + .01) { vis = true; cx.drawImage(im, Math.min(im.width - 1, (x - x0) / wi * im.width | 0), 0, 1, im.height, x, Math.round(foot - hy + bob), 1, Math.round(hy)); }
      const k = marks.find(k => k.e === e); if (k && vis && !G.busy && this.z[clamp(X | 0, 0, W - 1)] > o.t) { const y = Math.max(4, foot - hy - 14 - (G.tick >> 4 & 1) * 2) | 0; rect(X - 4 | 0, y - 1, 8, 9, C.k); text('!', (X | 0) - 3, y, k.main ? C.y : C.C); } }
    cx.restore();
    const [ax, ay] = DIR[World.dir], e = World.entAt(World.x + ax, World.y + ay); if (e && !G.busy && !World.t && !this.turn && World.solid(e)) { const s = 'Enter: ' + ({ npc: 'reden', chest: 'öffnen', sign: 'lesen', save: 'Lesezeichen', foe: 'kämpfen' }[e.k] || 'ansehen'); rect((W - tlen(s) * 6 - 10) >> 1, 162, tlen(s) * 6 + 10, 11, C.k); ctext(s, 164, C.y); }
    dosBox(0, VH, 254, 64); S.party.forEach((k, i) => { const x = 9 + (i & 1) * 121, y = VH + 9 + (i >> 1) * 25, q = stats(k), v = S.mem[k]; text(nameOf(k).slice(0, 18), x, y, v.hp <= 0 ? C.d : v.hp < q.hp * .3 ? C.R : C.w); bar(x, y + 10, 112, v.hp, q.hp, v.hp < q.hp * .3 ? C.R : C.N); bar(x, y + 15, 112, v.mp, q.mp, C.B); });
    dosBox(254, VH, 66, 64); this.map(260, VH + 5, 6, World.x - 4, World.y - 4, 9, 9); const w = 'NOSW'[FDIR.indexOf(World.dir)]; dosBox(148, 1, 24, 20); text(w, 157, 7, C.y);
    if (this.banner_()) { const n = World.banner.n, bw = tlen(n) * 6 + 24; dosBox((W - bw) >> 1, 24, bw, 22); ctext(n, 31, C.w); }
  },
  banner_: () => World.banner && World.banner.t > G.tick && !G.layers.length,
  map(X, Y, s, x0, y0, nx, ny, big) { const M = World.m, f = this.fog(), marks = big ? World.marks() : []; rect(X, Y, nx * s, ny * s, C.k);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i, y = y0 + j; if (x < 0 || y < 0 || x >= M.w || y >= M.h || f[y * M.w + x] !== '1') continue; rect(X + i * s, Y + j * s, s, s, M.o[y * M.w + x] ? C.B : C.D); if (M.o[y * M.w + x]) rect(X + i * s, Y + j * s, s - 1, s - 1, C.b); }
    for (const e of World.ents) { const i = e.x - x0, j = e.y - y0; if (i < 0 || j < 0 || i >= nx || j >= ny || f[e.y * M.w + e.x] !== '1') continue; const col = marks.some(k => k.e === e) && G.tick >> 4 & 1 ? C.y : { link: C.C, save: C.N, npc: C.w, chest: F('t_' + M.id + e.id) ? C.d : C.O, sign: C.t }[e.k] || (e.flach ? C.m : C.R); rect(X + i * s + 1, Y + j * s + 1, s - 2, s - 2, col); }
    const i = World.x - x0, j = World.y - y0, [dx, dy] = DIR[World.dir]; rect(X + i * s + 1, Y + j * s + 1, s - 2, s - 2, C.M); rect(X + i * s + (s >> 1) - 1 + dx * (s >> 1), Y + j * s + (s >> 1) - 1 + dy * (s >> 1), 2, 2, C.w); },
  async automap() { const M = World.m, s = Math.min(8, Math.floor(188 / M.h)), X = (W - M.w * s) >> 1; const L = push({ draw: () => { dosBox(4, 4, 312, 232, M.d.n); this.map(X, 18, s, 0, 0, M.w, M.h, true); [['Du', C.M], ['Weg', C.C], ['Figur', C.w], ['Truhe', C.O], ['Speichern', C.N], ['Sonst', C.R]].reduce((x, [t, c]) => { rect(x, 224, 5, 5, c); return text(t, x + 7, 223, C.w) + 5; }, 14); const f = this.fog(), n = M.o.filter(o => !o).length, k = M.o.filter((o, i) => !o && f[i] === '1').length; ctext(`Erkundet: ${Math.floor(k / n * 100)}%`, 211, C.C); } }); await pause('map'); drop(L); }
};
