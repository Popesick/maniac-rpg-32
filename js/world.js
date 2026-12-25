'use strict';
// Oberwelt: Kartengenerator (fester Seed je Karte), Bewegung, Zeichnen
const MAPS = {}; const built = {};
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
function buildMap(id) {
  if (built[id]) return built[id];
  if (MAPS[id].fp) return built[id] = buildFp(id);
  const d = MAPS[id], w = d.w, h = d.h, r = mulberry(d.seed || hash(id)), N = w * h, m = { id, d, w, h, g: new Array(N).fill(d.gr), o: new Array(N).fill(null), dc: new Array(N).fill(null), v: new Uint8Array(N) };
  for (let i = 0; i < N; i++) m.v[i] = r() * 8 | 0;
  const at = (x, y) => y * w + x, inn = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1;
  if (d.room) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!inn(x, y)) m.o[at(x, y)] = d.wall;
    for (const [o, x, y, k = 1] of d.furn || []) for (let i = 0; i < k; i++) m.o[at(x + i, y)] = o;
  } else {
    const open = new Uint8Array(N); // 1 Lichtung, 2 Weg
    const no = []; for (let i = 0; i < 400; i++) no.push(r());
    const noise = (x, y) => { x /= 5; y /= 5; const X = x | 0, Y = y | 0, f = x - X, g = y - Y, q = (a, b) => no[(b * 19 + a) % 400]; return (q(X, Y) * (1 - f) + q(X + 1, Y) * f) * (1 - g) + (q(X, Y + 1) * (1 - f) + q(X + 1, Y + 1) * f) * g; };
    const dig = (x, y, v) => { if (inn(x, y) && open[at(x, y)] < v) open[at(x, y)] = v; };
    for (const k in d.P) { const [px, py, R = 3] = d.P[k]; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const q = Math.hypot(x, y); if (d.eck || q <= R - r() * .9) dig(px + x, py + y, 1); } }
    const walk = (x, y, X, Y, v, wig) => { let n = 0; while ((x !== X || y !== Y) && n++ < 900) { const dx = X - x, dy = Y - y; if (wig && r() < wig) { if (r() < .5) x += r() < .5 ? 1 : -1; else y += r() < .5 ? 1 : -1; } else if (d.eck ? dx !== 0 : r() < Math.abs(dx) / (Math.abs(dx) + Math.abs(dy))) x += Math.sign(dx); else y += Math.sign(dy); x = clamp(x, 1, w - 3); y = clamp(y, 1, h - 3); if (x >= w - 3 && X >= w - 3) x = X; if (y >= h - 3 && Y >= h - 3) y = Y; dig(x, y, v); dig(x + 1, y, v); dig(x, y + 1, v); dig(x + 1, y + 1, v); } };
    for (const [a, b] of d.E) walk(d.P[a][0], d.P[a][1], d.P[b][0], d.P[b][1], 2, d.eck ? 0 : .28);
    // Sackgassen mit Beute
    m.dead = [];
    const ways = []; for (let i = 0; i < N; i++) if (open[i] === 2) ways.push(i);
    const pts = Object.values(d.P);
    for (let k = 0, t = 0; k < (d.dead || 0) && t < 600; t++) {
      const s = ways[r() * ways.length | 0], x = s % w, y = s / w | 0, a = r() * 6.28, L = 7 + r() * 7, X = Math.round(x + Math.cos(a) * L), Y = Math.round(y + Math.sin(a) * L);
      if (!inn(X, Y) || !inn(X + 2, Y + 2) || !inn(X - 1, Y - 1) || open[at(X, Y)] || pts.some(p => Math.hypot(p[0] - X, p[1] - Y) < 5) || m.dead.some(p => Math.hypot(p[0] - X, p[1] - Y) < 8)) continue;
      let near = 0; for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) near += !!open[at(X + i, Y + j)]; if (near) continue;
      walk(x, y, X, Y, 1, d.eck ? 0 : .15); m.dead.push([X, Y]); k++;
    }
    const tot = d.solid.reduce((a, s) => a + s[1], 0), some = () => { let q = r() * tot; for (const s of d.solid) if ((q -= s[1]) < 0) return s[0]; return d.solid[0][0]; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = at(x, y); if (open[i] === 2) m.g[i] = d.path; else if (!open[i]) { if (d.water && noise(x, y) > (d.wl || .62)) { m.g[i] = d.water; m.o[i] = 'wasser'; } else m.o[i] = some(); } }
    // Deko und einzelne Hindernisse (nur wenn ringsum frei, das trennt nie einen Weg)
    for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = at(x, y); if (m.o[i]) continue; if (d.deco && r() < .14) m.dc[i] = d.deco[r() * d.deco.length | 0];
      if (open[i] === 1 && r() < .07 && !pts.some(p => Math.max(Math.abs(p[0] - x), Math.abs(p[1] - y)) < 3)) { let f = 1; for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) if (m.o[at(x + k, y + j)]) f = 0; if (f) m.o[i] = some(); } }
    for (const b of d.houses || []) for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = at(b.x + x, b.y + y); m.o[i] = y < b.h - 2 ? b.roof : b.wall || 'holzwand'; if (y === b.h - 1 && x === b.door) m.o[i] = null; m.dc[i] = null; }
    for (const [o, x, y, k = 1] of d.furn || []) for (let i = 0; i < k; i++) m.o[at(x + i, y)] = o;
  }
  // Einträge auflösen: at = Punktname oder [Punkt, dx, dy] oder [x, y]
  const pos = a => typeof a === 'string' ? d.P[a] : typeof a[0] === 'string' ? [d.P[a[0]][0] + a[1], d.P[a[0]][1] + a[2]] : a;
  m.ents = d.ents.map((e, i) => { const [x, y] = pos(e.at); return { ...e, id: e.id || e.k + i, x, y, dir: 'down' }; });
  (m.dead || []).forEach(([x, y], i) => { const l = d.loot[i % d.loot.length]; m.ents.push({ k: 'chest', id: 'beute' + i, x, y, loot: l }); });
  for (const e of m.ents) { const i = at(e.x, e.y); m.o[i] = null; if (e.k !== 'link' || !d.houses) m.dc[i] = null; }
  return built[id] = m;
}
const ABSTAND = 25;
const World = {
  m: null, x: 0, y: 0, dir: 'down', px: 0, t: 0, len: 8, trail: [], steps: 0, banner: null, ents: [],
  load(id, pt) {
    const m = this.m = buildMap(id); S.map = id;
    if (pt) { const e = typeof pt === 'string' ? m.ents.find(e => e.id === pt) || { x: m.d.P[pt][0], y: m.d.P[pt][1] } : { x: pt[0], y: pt[1] }; this.x = e.x; this.y = e.y; }
    if (!pt) for (const e of m.ents) if (e.fl && e.fl.some(([a, b]) => e.x + a === this.x && e.y + b === this.y)) this.y = e.y + 1; // Stand aus dem alten Spiel: nicht im Brunnen stehen
    S.x = this.x; S.y = this.y; this.t = 0; this.trail = Array(8).fill([this.x, this.y, this.dir]); this.refresh(); if (m.d.fp) FP.enter(!!pt);
    if (!S.enc || S.enc < 6) S.enc = 12;
    this.banner = { t: G.tick + 130, n: m.d.n };
  },
  refresh() { this.ents = this.m.ents.filter(e => !e.if || e.if()); },
  // fl: weitere Felder, die ein großer Gegenstand belegt (Brunnen)
  entAt(x, y) { return this.ents.find(e => e.x === x && e.y === y) || this.ents.find(e => e.fl && e.fl.some(([a, b]) => e.x + a === x && e.y + b === y)); },
  solid(e) { return e.k !== 'link' && !e.touch; },
  free(x, y, ignoreEnts) { const m = this.m; if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.o[y * m.w + x]) return false; if (ignoreEnts) return true; const e = this.entAt(x, y); return !e || !this.solid(e); },
  update() {
    if (!this.m) return;
    if (Code.frei && !G.busy) { Code.frei = false; clearKeys(); run(cheatMenu); return; }
    if (this.t > 0) { this.t--; if (this.t === 0) this.arrive(); if (this.t > 0 || G.busy) return; }
    // Nach hoch hoch runter runter B kurz auf das A warten, sonst normales Menü
    if (Code.warte && G.tick >= Code.warte) { Code.warte = 0; run(() => mainMenu()); return; }
    if (hit('back')) { if (Code.passt(5)) { Code.warte = G.tick + 50; return; } run(() => mainMenu()); return; }
    if (hit('map')) { run(() => mapScreen()); return; }
    if (hit('log')) { run(() => questScreen()); return; }
    if (hit('ok')) { const [dx, dy] = DIR[this.dir], e = this.m.d.fp ? FP.ziel() : this.entAt(this.x + dx, this.y + dy); if (e) { this.use(e); return; } }
    if (this.m.d.fp) { FP.input(); return; }
    let best = null; for (const k in DIR) if (held[k] && (!best || held[k] > held[best])) best = k; for (const k in DIR) if (hit(k)) best = best || k;
    if (best) this.step(best);
  },
  step(k) {
    this.dir = k; const [dx, dy] = DIR[k], x = this.x + dx, y = this.y + dy;
    if (this.m.d.fp) { if (!this.free(x, y)) return false; FP.walk(x, y, 1); return true; }
    if (!this.free(x, y)) { if (!this.bt || G.tick - this.bt > 22) { this.bt = G.tick; sfx('bump'); } return false; }
    this.trail.unshift([this.x, this.y, k]); this.trail.length = 8; this.x = x; this.y = y;
    this.len = (held.run ? 5 : 8) + (S.inv.amboss > 2 ? 1 : 0); this.t = this.len; this.steps++;
    if (this.steps % 2) sfx('step', this.m.d.step); return true;
  },
  arrive() {
    S.x = this.x; S.y = this.y; S.steps++;
    const e = this.entAt(this.x, this.y); if (e && !this.solid(e)) { this.use(e); return; }
    const c = ENC[this.m.id]; if (!c) return;
    if (--S.enc <= 0) { S.enc = 20 + rnd(24); let g = pick(c.g);
      if (S.f.talon) { const k = c.g.filter(q => !q.some(n => EN[n].tag === 'troll')); g = pick(k); }
      run(async () => { await fight(g, { lv: Math.min(Math.ceil(kraft()) + 1, c.lv[0] + rnd(c.lv[1] - c.lv[0] + 1)) }); }); }
  },
  use(e) { run(async () => { if (e.k === 'npc') { e.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[this.dir]; } await interact(e); if (this.m) this.refresh(); }); },
  // Weg zu einer anderen Karte: nächster Ausgang
  route(target) {
    if (target === this.m.id) return null; const seen = new Set([this.m.id]), q = this.m.ents.filter(e => e.k === 'link').map(e => [e.to[0], e]);
    while (q.length) { const [id, first] = q.shift(); if (id === target) return first; if (seen.has(id)) continue; seen.add(id); for (const e of buildMap(id).ents) if (e.k === 'link' && !seen.has(e.to[0])) q.push([e.to[0], first]); }
    return null;
  },
  marks() { // Ziele aktiver Quests auf dieser Karte, Hauptquest zuerst
    const out = []; for (const o of objectives()) { if (!o.at) continue; const e = o.at[0] === this.m.id ? this.ents.find(e => e.id === o.at[1]) : this.route(o.at[0]); if (e && !out.some(q => q.e === e)) out.push({ e, main: o.main }); } return out;
  },
  draw() {
    if (this.m.d.fp) return FP.draw();
    const m = this.m, f = this.t / this.len, [dx, dy] = DIR[this.dir], hx = this.x * T - dx * f * T, hy = this.y * T - dy * f * T;
    let ox = Math.round(hx - W / 2 + 8), oy = Math.round(hy - H / 2 + 8);
    ox = m.w * T <= W ? -((W - m.w * T) >> 1) : clamp(ox, 0, m.w * T - W); oy = m.h * T <= H ? -((H - m.h * T) >> 1) : clamp(oy, 0, m.h * T - H);
    if (G.shake) { ox += rnd(5) - 2; oy += rnd(5) - 2; }
    rect(0, 0, W, H, C.k); const an = G.tick >> 5 & 1, L = [], neu = Welt32.hat(m);
    if (neu) Welt32.zeichne(m, ox, oy, L, hx, hy); else for (let y = Math.max(0, Math.floor(oy / T)); y <= Math.min(m.h - 1, Math.floor((oy + H) / T)); y++) for (let x = Math.max(0, Math.floor(ox / T)); x <= Math.min(m.w - 1, Math.floor((ox + W) / T)); x++) {
      const i = y * m.w + x, o = m.o[i], g = m.g[i], sx = x * T - ox, sy = y * T - oy;
      if (o && GROUND[o] && o !== 'wasser') { cx.drawImage(ground(o, m.v[i]), sx, sy); if (y + 1 < m.h && !m.o[i + m.w]) rect(sx, sy + 14, 16, 2, 'rgba(0,0,0,.45)'); continue; }
      cx.drawImage(ground(g, m.v[i], WATER.has(g) ? an : 0), sx, sy);
      if (o && o !== 'wasser') cx.drawImage(art(o), sx, sy); else if (m.dc[i]) cx.drawImage(deco(m.dc[i], m.v[i]), sx, sy);
    }
    for (const e of this.ents) L.push({ y: e.y * T, d: () => this.drawEnt(e, e.x * T - ox, e.y * T - oy) });
    const wf = this.t > this.len / 2 ? 1 + (this.steps & 1) : 0;
    // Begleiter folgen auf dem gelaufenen Weg, je ABSTAND Pixel hinter dem Vordermann
    const pfad = [[hx, hy, this.dir], ...this.trail.map(([a, b, q]) => [a * T, b * T, q])];
    S.party.slice(1).forEach((k, i) => { let rest = (i + 1) * ABSTAND, [x, y, q] = pfad[0]; for (let j = 1; j < pfad.length && rest > 0; j++) { const [X, Y, Q] = pfad[j], l = Math.abs(X - x) + Math.abs(Y - y) * .8; // übereinander braucht es mehr Luft als nebeneinander
        if (!l) { if (j === 1) q = Q; continue; } q = X < x ? 'right' : X > x ? 'left' : Y < y ? 'down' : 'up'; const g = Math.min(1, rest / l); x += (X - x) * g; y += (Y - y) * g; rest -= l; }
      if (rest > ABSTAND * .6 || Math.abs(x - hx) + Math.abs(y - hy) < 8) return; L.push({ y, d: () => figAuf(lookOf(k), q, wf, Math.round(x - ox), Math.round(y - oy)) }); });
    L.push({ y: hy + 1, d: () => figAuf(heroLook(), this.dir, wf, Math.round(hx - ox), Math.round(hy - oy)) });
    L.sort((a, b) => a.y - b.y).forEach(l => l.d()); if (neu) Welt32.licht(m, ox, oy);
    if (m.d.dunkel) { const g = cx.createRadialGradient(hx - ox + 8, hy - oy + 8, 40, hx - ox + 8, hy - oy + 8, 150); g.addColorStop(0, 'rgba(0,0,20,0)'); g.addColorStop(1, 'rgba(0,0,20,.62)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); }
    if (!G.busy) { for (const k of this.marks()) { const e = k.e, x = e.x * T - ox + 2, y = e.y * T - oy - (e.k === 'npc' || e.spr ? 37 : e.k === 'link' && !e.door ? 40 : 24) - (G.tick >> 4 & 1); if (x > -12 && x < W && y > -16 && y < H) cx.drawImage(merke('ziel' + !!k.main, () => zielblase(k.main).leinwand()), x, y); }
      const s = '#' + acct(); rect(W - tlen(s) * 6 - 9, 3, tlen(s) * 6 + 6, 11, C.k); text(s, W - tlen(s) * 6 - 6, 5, C.C); }
    if (this.banner && this.banner.t > G.tick && !G.layers.length) { const n = this.banner.n, w = tlen(n) * 6 + 24; dosBox((W - w) >> 1, 20, w, 22); ctext(n, 27, C.w); }
  },
  drawEnt(e, x, y) {
    if (e.k === 'npc' && NPC[e.who || e.id].spr) return figAuf(NPC[e.who || e.id].spr, e.dir, 0, x, y); if (e.spr) return figAuf(e.spr, e.dir, 0, x, y); if (ding32(e, x, y, this.m)) return;
    if (e.k !== 'link' || e.art) { const n = e.k === 'npc' ? NPC[e.who || e.id].art : typeof e.art === 'function' ? e.art() : e.art, b = n && bild32(n); if (b) { const h = e.k === 'foe' ? Math.round(Math.sin(G.tick / 18)) : 0, w = Math.min(b.width, 60); cx.globalAlpha = .36; cx.drawImage(schattenB(), x + 8 - (w >> 1), y + 9, w, w > 34 ? 11 : 8); cx.globalAlpha = 1; cx.drawImage(b, x + 8 - (b.width >> 1), y + 16 - b.height + h); return; } }
    let im; if (e.k === 'npc') im = art(NPC[e.who || e.id].art); else if (e.k === 'chest') im = art(S.f['t_' + this.m.id + e.id] ? 'truheauf' : 'truhe'); else if (e.k === 'save') im = art('marke'); else if (e.k === 'sign') im = art('schild'); else if (e.k === 'link') { if (e.art) im = art(e.art); else if (e.door) { rect(x + 2, y, 12, 16, C.e); rect(x + 3, y + 1, 10, 15, C.k); rect(x + 10, y + 8, 2, 2, C.y); return; } else im = art(linkOpen(e) === true ? 'link' : 'link|B=r,C=R,b=d'); }
    else im = e.spr ? charFrame(e.spr, e.dir, 0) : art(typeof e.art === 'function' ? e.art() : e.art);
    if (im.width > 16) cx.drawImage(im, x - 8, y - 16, 32, 32); else if (e.big) cx.drawImage(im, x - 8, y - 16, 32, 32); else cx.drawImage(im, x, y - (e.k === 'npc' ? 2 : 0));
  }
};
function entImg(e) { const n = e.k === 'npc' ? NPC[e.who || e.id].spr || NPC[e.who || e.id].art : e.k === 'chest' ? 'kiste' + (F('t_' + S.map + e.id) ? 1 : 0) : e.k === 'save' ? 'marke' : e.k === 'sign' ? 'schild' : e.act === 'rast' ? 'bett' : e.act === 'ober' ? 'mod_ober' : e.spr || (typeof e.art === 'function' ? e.art() : e.art); return typeof n === 'string' ? bild32(n) || art(n) : figBild(n, 'down'); }
const linkOpen = e => e.need ? e.need() : true;
async function go(map, pt, snd = 'door') { sfx(snd); await fade(1); World.load(map, pt); if (S.f['v_' + map] === undefined) { S.f['v_' + map] = 1; } autosave(); await fade(0); }
async function fade(out) { const L = push({ a: 0, draw() { const n = Math.round(this.a * 8); for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) rect(x + 8 - n, y + 8 - n, n * 2, n * 2, C.k); } }); for (let i = 0; i <= 8; i++) { L.a = out ? i / 8 : 1 - i / 8; await wait(2); } if (out) { G.fadeL && drop(G.fadeL); G.fadeL = L; } else { drop(L); if (G.fadeL) { drop(G.fadeL); G.fadeL = null; } } }
