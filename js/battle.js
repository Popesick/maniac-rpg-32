'use strict';
// Rundenkampf auf einem 10x4-Raster: Gegner links (Spalten 0-3), Gruppe rechts (7-9)
let B = null; const CS = 32, FY = 32, RH = 34, PY = 168, PH = 72; // Felder 32 x 34, darüber ein Streifen Landschaft, darunter die Fenster
const NEBEN = [[3.4, 0], [4.7, 3], [4.7, 1], [3.4, 2]]; // Plätze neben einem Großgegner
const live = a => a.filter(u => u.hp > 0);
const all = () => B.party.concat(B.foes);
const eff = (u, k) => { let v = u[k]; const s = u.s; if (k === 'st' || k === 'in') { if (s.up) v *= 1.35; if (s.down) v *= .7; } if (k === 'df') { if (s.hard) v *= 1.5; if (s.soft) v *= .6; } if (k === 'tp') { if (s.fast) v *= 1.5; if (s.slow) v *= .5; } return v; };
function mkFoe(k, lv) { const e = EN[k], m = e.m, [hh, hs] = k !== 'golem' && ENC[S.map] && ENC[S.map].hart || [1, 1]; return { k, n: e.n, lv, art: e.art, hp: Math.round((14 + 11 * lv) * m[0] * (e.big ? 1 + (hh - 1) * .4 : hh)), st: (6 + 2.5 * lv) * m[1] * hs, in: (6 + 2.5 * lv) * m[2] * hs, df: (5 + 1.6 * lv) * m[3], tp: (8 + .7 * lv) * m[4], weak: e.weak, res: e.res, sk: e.sk, say: e.say, tag: e.tag, big: e.big, s: {}, sh: 0, side: 1 }; }
function mkHero(k, i) { const q = stats(k), m = S.mem[k], e = m.eq, front = ['hero', 'snatcher', 'edge', 'derrick', 'bomber'].includes(k); return { k, look: lookOf(k), n: nameOf(k), hp: Math.min(m.hp, q.hp), mhp: q.hp, mp: Math.min(m.mp, q.mp), mmp: q.mp, st: q.st, in: q.in, df: q.df, tp: q.tp, s: {}, sh: 0, side: 0, x: front ? 7 : 8, y: i, imm: 'waz'.split('').map(s => e[s] && EQ[e[s]].imm).filter(Boolean) }; }
const lanes = u => u.big ? [1, 2] : [u.y];
const ux = u => u.x * CS + (u.big ? 24 : 16) + (u.ax || 0), uy = u => FY + u.y * RH + (u.big ? 34 : 15);

/* ---------- Anzeige ---------- */
function drawBattle() {
  const g = B.bg; const sx = G.shake ? rnd(5) - 2 : 0;
  rect(0, 0, W, H, C.k); cx.save(); cx.translate(sx, sx);
  const platz = kampfplatz(g, B.path); if (platz) cx.drawImage(platz, 0, 24); else for (let y = 0; y < 5; y++) for (let x = 0; x < 10; x++) { cx.drawImage(ground(x > 3 && x < 7 ? B.path : g, (x * 7 + y * 3) % 8), x * CS, 24 + y * CS, CS, CS); }
  cx.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 0; x <= 10; x++) cx.fillRect(x * CS, FY, 1, RH * 4); for (let y = 0; y <= 4; y++) cx.fillRect(0, FY + y * RH, W, 1);
  cx.fillStyle = 'rgba(0,0,60,.18)'; cx.fillRect(7 * CS, FY, 3 * CS, RH * 4);
  for (const f of B.foes) if (f.charge && f.hp > 0) for (const [a, b] of f.charge.cells) { cx.fillStyle = G.tick >> 3 & 1 ? 'rgba(255,40,40,.6)' : 'rgba(170,0,0,.35)'; cx.fillRect(a * CS + 1, FY + b * RH + 1, CS - 1, RH - 1); }
  if (B.cur) { cx.fillStyle = 'rgba(255,255,85,.35)'; cx.fillRect(B.cur.x * CS + 1, FY + B.cur.y * RH + 1, CS - 1, RH - 1); }
  for (const u of all().sort((a, b) => a.y - b.y)) {
    if (u.gone) continue; const dead = u.hp <= 0; if (dead && u.side) continue;
    const mod = u.look && u.big && bild32('mod_' + u.boss); let im, s = u.big ? 72 : 32; if (mod) im = mod; else if (u.look) im = figBild(u.look, u.side ? 'right' : 'left', u.side === 0 && B.cur === u && G.tick >> 3 & 1 ? 1 : 0); else im = bild32(u.art) || art(u.art); const nativ = mod || !u.look && !!bild32(u.art);
    if (u.big && im.width === 16) s = 64; let x = u.x * CS + (u.ax || 0) + (u.big ? (80 - s) / 2 - 8 : 0), y = FY + u.y * RH + (u.big ? RH * 2 - s : -1) + (u.side && !dead && !u.s.stun ? Math.round(Math.sin(G.tick / 18 + u.y * 2)) : 0);
    if (u.fl && u.fl > G.tick) { im = G.tick & 2 ? whiteOf(im) : im; x += G.tick & 2 ? 2 : -2; }
    cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fillRect(x + s * .15, y + s * .92, s * .7, 3);
    if (dead) { cx.save(); cx.translate(x + 16, y + 18); cx.rotate(1.57); cx.globalAlpha = .6; cx.drawImage(im, -im.width / 2, -im.height / 2); cx.restore(); } else if (nativ) cx.drawImage(im, Math.round(x + s / 2 - im.width / 2), Math.round(y + s - im.height + 1)); else if (im.width === FB) { const z = u.big ? 2 : 1; cx.drawImage(im, x + s / 2 - FB / 2 * z, y + s - FH * z + 1, FB * z, FH * z); } else cx.drawImage(im, x, y, s, s);
    if (u.sh > 0) { cx.strokeStyle = G.tick >> 2 & 1 ? C.C : C.B; cx.strokeRect(x - 1.5, y - 1.5, s + 3, s + 3); }
    const st = Object.keys(u.s); st.slice(0, 4).forEach((k, i) => { rect(x + i * 7, y - 4, 6, 4, C[STT[k][1]]); });
    if (u.side && !dead) bar(x + 2, y + s, s - 4, u.hp, u.mhp, u.boss ? C.R : C.N, 2);
  }
  for (const f of B.fx) f.draw(); B.fx = B.fx.filter(f => f.t > G.tick);
  cx.restore();
  nesBox(0, 0, W, 24); if (B.msg) B.msg.slice(0, 2).forEach((l, i) => text(l, 8, B.msg.length > 1 ? 4 + i * 9 : 8, C.w)); else if (B.rule) text('§ VERBOTEN: ' + B.rule.k + '!', 8, 8, C.R);
  // Statusfeld
  dosBox(98, PY, 222, PH);
  B.party.forEach((u, i) => { if (i > 4) return; const eng = B.party.length > 4, y = PY + (eng ? 6 : 8) + i * (eng ? 12 : 15), on = B.cur === u; if (on) rect(104, y - 2, 210, eng ? 12 : 15, C.c); text(u.n.slice(0, 15), 107, y, u.hp <= 0 ? C.d : u.hp < u.mhp * .3 ? C.R : C.w);
    text(Math.max(0, u.hp) + '/' + u.mhp, 201, y, C.w); bar(201, y + 9, 46, u.hp, u.mhp, u.hp < u.mhp * .3 ? C.R : C.N); if (u.mmp) { text(u.mp + ' BB', 256, y, C.C); bar(256, y + 9, 52, u.mp, u.mmp, C.B); }
    Object.keys(u.s).slice(0, 8).forEach((k, j) => rect(108 + j * 7, y + 9, 5, 3, C[STT[k][1]])); });
  dosBox(0, PY, 96, PH); live(B.foes).flatMap(f => wrap(f.n, 14)).slice(0, 6).forEach((l, i) => text(l, 7, PY + 7 + i * 10, C.g));
  if (G.flash) { cx.globalAlpha = G.flash / 14; rect(0, 0, W, H, G.flashC); cx.globalAlpha = 1; }
}
const spd = n => Math.max(1, Math.round(n / G.opt.speed));
async function msg(t, extra = 0) { const l = wrap(t, 51); G.chars += t.length; for (let i = 0; i < l.length; i += 2) { B.msg = l.slice(i, i + 2); let n = spd(34 + tlen(B.msg.join('')) * 1.15 + extra); while (n-- > 0) { await frame(); if (n > 4 && hit('ok')) n = 4; } } B.msg = null; }
const quip = (u, t) => msg('~' + u.n + ':~ ' + t);
function pop(u, t, c) { const t0 = G.tick, x = ux(u) - tlen(t) * 3 + rnd(9) - 4, y = uy(u) - 12; B.fx.push({ t: t0 + 44, draw() { const q = G.tick - t0; const yy = y - Math.min(q, 14); text(t, x + 1, yy + 1, C.k, C.k); text(t, x, yy, c, c); } }); }
function burst(u, col) { const t0 = G.tick, X = ux(u), Y = uy(u), ps = Array.from({ length: 12 }, () => [Math.random() * 6.3, .6 + Math.random() * 1.6]); B.fx.push({ t: t0 + 22, draw() { const q = G.tick - t0; for (const [a, v] of ps) rect(Math.round(X + Math.cos(a) * v * q), Math.round(Y + Math.sin(a) * v * q), 3, 3, C[col]); } }); }
async function stamp(t, col = C.r) { sfx('lock'); G.shake = 12; const L = push({ draw() { const w = tlen(t) * 12 + 24; dosBox((W - w) >> 1, 66, w, 40, 'MODERATION', col); ctext(t, 79, C.w, 2); } }); await wait(spd(75)); drop(L); }

/* ---------- Wirkung ---------- */
function addSt(u, k, n) {
  if (u.hp <= 0) return false; if (BAD.includes(k)) { if (u.s.imm || (u.imm && u.imm.includes(k))) { pop(u, 'egal', C.M); return false; } if (u.boss && k === 'stun') { u.sr = (u.sr || 0) + 1; if (Math.random() < u.sr * .25) { pop(u, 'immun', C.g); return false; } n = 1; } if (u.boss && k === 'nt' && chance(.5)) { pop(u, 'immun', C.g); return false; } }
  u.s[k] = Math.max(u.s[k] || 0, n + (u === B.cur || u === B.act ? 1 : 0)); pop(u, STT[k][0], C[STT[k][1]]); return true;
}
function damage(u, t, k, mul = 1) {
  const a = eff(u, k.ph ? 'st' : 'in'), d = eff(t, 'df'); let v = a * 1.9 * k.pow * a / (a + d * 1.25) * mul * (.9 + Math.random() * .2), c = '';
  if (k.ty && t.weak === k.ty) { v *= 1.6; c = 'schwach'; } if (k.ty && t.res === k.ty) { v *= .55; c = 'zäh'; }
  if (k.ph) { if (!t.side && t.x > 7) v *= t.x > 8 ? .7 : .85; if (!u.side && u.x > 7 && k === SK.hit) v *= u.x > 8 ? .8 : .9; if (chance(.07)) { v *= 1.7; c = 'krit'; } }
  if (t.s.guard) v *= .45; return [Math.max(1, Math.round(v)), c];
}
async function hurt(t, v, c, src) {
  if (t.sh > 0) { const s = Math.min(t.sh, v); t.sh -= s; v -= s; pop(t, 'Schild', C.C); if (t.sh <= 0) { t.sh = 0; sfx('crit'); await msg('Der Schild zerbricht!'); } if (v <= 0) return; }
  if (t.boss && t.phase < t.phases) { const lim = Math.ceil(t.mhp * (1 - t.phase / t.phases)); if (t.hp - v <= lim) { v = Math.max(0, t.hp - lim); t.next = true; } }
  t.hp = Math.max(0, t.hp - v); t.fl = G.tick + 16; if (src && !src.side && t.side) B.last = { t, v }; pop(t, String(v), c === 'krit' ? C.O : c === 'schwach' ? C.y : c === 'zäh' ? C.g : C.w); burst(t, c === 'schwach' ? 'y' : 'w'); sfx(t.side ? (c === 'krit' || c === 'schwach' ? 'crit' : 'hit') : 'hurt'); if (!t.side && v > t.mhp * .25) G.shake = 10;
  if (t.s.stun && !t.boss && !t.side && chance(.3)) delete t.s.stun;
}
function mend(t, v) { if (t.hp <= 0) return; v = Math.round(Math.min(v, t.mhp - t.hp)); t.hp += v; pop(t, '+' + v, C.N); }
async function deaths() { for (const u of all()) if (u.hp <= 0 && !u.dd) { u.dd = 1; u.s = {}; u.charge = null; sfx('die'); burst(u, 'R'); if (u.side) { S.kills[u.tag] = (S.kills[u.tag] || 0) + 1; await wait(spd(12)); } else await msg(u.k === 'golem' ? 'Der Konsens ist zerbrochen.' : `${u.n} hat keine Nerven mehr und geht offline.`); } else if (u.hp > 0) u.dd = 0; }
function targets(u, k, t) { const foes = live(u.side ? B.party : B.foes), own = live(u.side ? B.foes : B.party); return { one: [t], all: foes, lane: foes.filter(f => lanes(f).some(l => lanes(t).includes(l))), self: [u], ally: [t], party: own, dead: [t] }[k.tgt] || [t]; }

async function useSkill(u, key, t) {
  const k = SK[key]; if (k.mp && !u.side) u.mp -= k.mp; B.act = u;
  if (key !== 'hit') { sfx(k.heal || k.fx && !k.pow ? 'buff' : 'spell'); await msg(`~${u.n}:~ ${k.n}!${k.l && (chance(.65) || u.boss) ? ' „' + pick(k.l) + '“' : ''}`); }
  const dir = u.side ? 1 : -1; for (let i = 0; i < 5; i++) { u.ax = (u.ax || 0) + dir * 4; await frame(); } if (key === 'hit') sfx('swing');
  let list = targets(u, k, t); let mul = u.esc || 1;
  if (k.sp && SPECIAL[k.sp]) { const r = await SPECIAL[k.sp](u, k, t, list); if (r === 'stop') { u.ax = 0; B.act = null; return; } if (r) { mul *= r.mul || 1; if (r.list) list = r.list; } }
  if (!u.side && B.boss && B.boss.phase === 2 && B.boss.hp > 0 && key !== 'hit' && k.pow && chance(.4) && BOSS[B.boss.boss].mis) { const o = await misread(key); if (o) mul *= o; }
  for (const q of list) { if (!q || q.hp <= 0) continue;
    if (k.pow) { if (k.ph && chance(u.side ? .06 : .03)) { pop(q, 'daneben', C.g); sfx('miss'); } else { const [v, c] = damage(u, q, k, mul); await hurt(q, v, c, u); if (c === 'schwach' && !u.side && !S.seen[q.k]) S.seen[q.k] = 1; } }
    if (k.heal) { const v = k.heal * (u.side ? eff(u, 'in') * 1.4 : eff(u, 'in') * 1.15 + 8); mend(q, u.boss ? Math.min(v, u.mhp * .06) : v); sfx('heal'); } if (k.sh) { q.sh = Math.round(k.sh * (u.boss ? u.mhp * .03 : eff(u, 'in'))); pop(q, 'Schild', C.C); }
    if (k.clear) for (const b of BAD) delete q.s[b];
    for (const [s, n, p] of k.fx || []) if (q.hp > 0 && chance(p)) addSt(q, s, n);
    if (list.length > 1) await wait(spd(5)); }
  for (let i = 0; i < 5; i++) { u.ax -= dir * 4; await frame(); } u.ax = 0; await wait(spd(16)); B.act = null;
  const q = list[0]; if (k.pow && q && q.side && q.hp > 0 && !q.boss && q.say && chance(.16)) await quip(q, pick(q.say));
}
const SPECIAL = {
  async report(u, k, t) { if (t.boss) { if (t.boss === 'vapor') return; if (t.boss === 'ober') { await msg('Du meldest den Obertroll. Status der Meldung: „Wird geprüft“. Seit 2013.'); return { mul: .6 }; } await msg('Du meldest den Mod beim Mod. Der Mod prüft den Mod. Der Mod findet den Mod super.'); mend(t, t.mhp * .02); return { mul: .4 }; } if (!t.big && t.tag !== 'boss' && chance(.45)) { await stamp('GEMELDET'); t.hp = 0; await msg(`${t.n} wurde entfernt. Grund: „Ja.“`); return 'stop'; } },
  async necro(u) { const d = B.party.find(p => p.hp <= 0 && p.k !== 'golem'); if (d) { d.hp = Math.round(d.mhp * .5); d.dd = 0; sfx('heal'); pop(d, 'WIEDER DA', C.N); await msg(`${d.n} wird aus dem Archiv geholt!`); return 'stop'; } await msg(pick(['Der Thread „PS2 oder Dreamcast?“ (2001) erhebt sich!', '„Hilfe, mein Modem piept“ (1999) kriecht aus dem Archiv!', '„Wird das Spiel gut?“ (2006) ist zurück. Es wurde nicht gut.'])); },
  async orakel(u, k, t, l) { for (const f of l) S.seen[f.k] = 1; await msg(l.filter((f, i) => l.findIndex(q => q.k === f.k) === i).map(f => f.n.slice(0, 16) + ': ' + (f.weak ? TYP[f.weak][0] : 'keine')).join(', ')); },
  async ki(u) { if (chance(.18)) { await msg('Die KI halluziniert! Quelle: ein Gedicht über Toaster.'); return { mul: .35 }; } },
  async minions(u, k) { const f = NEBEN.filter(([x, y]) => !live(B.foes).some(q => q.x === x && q.y === y)).slice(0, 2); for (const [x, y] of f) { const z = mkFoe(k.add || 'minion', u.lv); z.mhp = z.hp; z.x = x; z.y = y; B.foes = B.foes.filter(q => q.hp > 0); B.foes.push(z); burst(z, 'n'); } sfx('scream'); await wait(20); return 'stop'; },
  async quiz(u) { let q; do q = rnd(QUIZ.length); while (B.qd.includes(q) && B.qd.length < QUIZ.length); B.qd.push(q); const [f, ...a] = QUIZ[q], o = a.map((t, i) => [t, i]).sort(() => Math.random() - .5); const r = o[await ask(u.sayer, 'PUBQUIZ! ' + f, o.map(x => x[0]), { quiz: 1 })][1];
    if (r === 0) { sfx('quizok'); await quip(u, pick(['Richtig. Leider.', 'Das... stimmt. Wer hat euch das verraten?', 'Korrekt! Ihr habt gegoogelt, oder?'])); addSt(u, 'soft', 3); await hurt(u, Math.round(u.mhp * .03), '', B.party[0]); } else { sfx('quizno'); await quip(u, `FALSCH! „${a[0]}“ wäre richtig gewesen!`); for (const p of live(B.party)) { addSt(p, 'down', 3); addSt(p, 'soft', 3); } } await wait(20); return 'stop'; },
  async law(u, k, t) { const s = live(B.party).sort((a, b) => BAD.filter(x => b.s[x]).length - BAD.filter(x => a.s[x]).length || b.st - a.st)[0], n = BAD.filter(x => s.s[x]).length; if (n) await msg(`Vorstrafen von ${s.n}: ${n}. Strafmaß steigt!`); return { list: [s], mul: 1 + n * .25 }; },
  async regel(u) { const r = pick(['Angriff', 'Skill', 'Item', 'Bewegen']); B.rule = { k: r, t: 2 }; await stamp('§ ' + (rnd(90) + 1) + ': KEIN ' + r.toUpperCase()); await msg(`Bis zum Ende der nächsten Runde ist „${r}“ verboten! Verstöße tun weh.`); return 'stop'; },
  async zu(u) { const r = pick(['Skill', 'Item', 'Angriff'].filter(x => !B.lock[x])) || 'Skill'; for (const x in B.lock) delete B.lock[x]; B.lock[r] = 2; await stamp('THREAD GESCHLOSSEN'); await msg(`Der Menüpunkt „${r}“ wurde geschlossen. Grund: „Führt zu nichts.“`); return 'stop'; },
  async verwarnt(u, k, t) { await stamp('USER VERWARNT', '#8a6a00'); if (t.s.imm) { await msg(`${t.n} nimmt die Verwarnung ironisch. Sie verpufft!`); return 'stop'; } if (t.s.warn) { delete t.s.warn; addSt(t, 'stun', 1); await msg(`Zweite Verwarnung! ${t.n} ist eine Runde gesperrt.`); } else { addSt(t, 'warn', 4); addSt(t, 'down', 2); await msg(`${t.n} kassiert eine Verwarnung. Noch eine, und es gibt Urlaub.`); } return 'stop'; },
  async geloescht(u) { await stamp('BEITRAG GELÖSCHT'); if (B.last && B.last.t === u && B.last.v) { const v = Math.min(Math.round(B.last.v * .6), Math.round(u.mhp * .06)); mend(u, v); await msg(`Euer letzter Treffer wurde gelöscht. Er ist nie passiert. (+${v})`); B.last = null; } else { for (const p of live(B.party)) for (const b of ['up', 'fast', 'hard', 'regen']) delete p.s[b]; await msg('Eure Buffs wurden als Spam entfernt.'); } return 'stop'; },
  async verschoben(u) { await stamp('VERSCHOBEN AUF Q4', '#303060'); for (const p of live(B.party)) { for (const b of ['up', 'fast', 'hard']) delete p.s[b]; addSt(p, 'slow', 2); } await msg(pick(['„Wir wollen euch das bestmögliche Erlebnis bieten.“ Alle werden langsamer.', '„Das Team braucht noch etwas Zeit.“ Eure Buffs sind verfallen.'])); return 'stop'; }
};
async function misread(key) {
  const b = BOSS[B.boss.boss], u = B.boss; await quip(u, b.mis[key] || pick(b.misg)); const r = Math.random();
  if (r < .4) { await msg('Missverständnis! ' + u.n + ' applaudiert und vergisst zu blocken. Volltreffer!'); return 1.6; } if (r < .7) { await msg('Missverständnis! ' + u.n + ' fühlt sich bestätigt und erholt sich etwas.'); mend(u, u.mhp * .03); return .8; }
  await msg('Missverständnis! ' + u.n + ' schreibt erst mal eine Antwort und setzt aus.'); u.s.stun = 1; return 1;
}
/* ---------- Gegnerzug ---------- */
function markCells(kind) { const ps = live(B.party), t = pick(ps), c = [], X = [7, 8, 9], Y = [0, 1, 2, 3]; if (kind === 'lane') X.forEach(x => c.push([x, t.y])); if (kind === 'lane2') X.forEach(x => Y.filter(y => y % 2 === t.y % 2).forEach(y => c.push([x, y]))); if (kind === 'col') Y.forEach(y => c.push([t.x, y])); if (kind === 'cross') X.forEach(x => Y.forEach(y => { if (x === t.x || y === t.y) c.push([x, y]); })); if (kind === 'check') X.forEach(x => Y.forEach(y => { if ((x + y) % 2 === (t.x + t.y) % 2) c.push([x, y]); })); return c; }
async function foeTurn(u) {
  if (u.charge) { const { key, cells } = u.charge; u.charge = null; const k = SK[key]; const h = live(B.party).filter(p => cells.some(([a, b]) => a === p.x && b === p.y)); sfx('laser'); G.flash = 8; G.flashC = C.R; G.shake = 14; await msg(`~${u.n}:~ ${k.n}! „${pick(k.l)}“`); if (!h.length) { await msg(pick(['Alle ausgewichen! Der Boden ist jetzt verwarnt.', 'Daneben! Das Raster hat euch gerettet.'])); return; } B.act = u; for (const t of h) { const [v, c] = damage(u, t, k, 1.35); await hurt(t, v, c, u); for (const [s, n, p] of k.fx || []) if (chance(p)) addSt(t, s, n); await wait(6); } B.act = null; return; }
  let key; if (u.boss) key = await bossPick(u); else { let l = u.sk; if (u.s.nt) l = l.filter(s => s[0] === 'hit' || SK[s[0]].ph); if (!l.length) l = [['hit', 1]]; l = l.filter(([k]) => !(SK[k].heal && u.hp > u.mhp * .7) && !(k === 'gbuff' && u.s.up)); if (!l.length) l = [['hit', 1]]; let q = Math.random() * l.reduce((a, s) => a + s[1], 0); key = l[0][0]; for (const s of l) if ((q -= s[1]) < 0) { key = s[0]; break; } }
  if (!key) return; const k = SK[key];
  if (u.s.nt && !k.ph && key !== 'hit') { await msg(`${u.n} will „${k.n}“ posten, aber: NT. Kein Text.`); return; }
  if (k.mark) { u.charge = { key, cells: markCells(k.mark) }; sfx('debuff'); await msg(`${u.n} bereitet „${k.n}“ vor! Runter von den roten Feldern!`); return; }
  const ps = live(B.party); if (!ps.length) return; let t; const fr = Math.min(...ps.map(p => p.x)); t = chance(.6) ? pick(ps.filter(p => p.x === fr)) : pick(ps); await useSkill(u, key, t);
}
async function bossPick(u) {
  const b = BOSS[u.boss], ph = u.phase; u.n1 = (u.n1 || 0) + 1;
  if (ph === 1 && b.passiv) { if (u.n1 <= b.passiv.length) { await quip(u, b.passiv[u.n1 - 1]); return null; } u.esc = Math.min(1.1, .5 + .12 * u.n1); } else u.esc = 1;
  if (ph === 4 && b.meta) { u.mt = (u.mt || 0) + 1; if (u.mt % 3 === 1) return ['zu', 'verwarnt', 'geloescht'][(u.mt / 3 | 0) % 3]; }
  let l = b.sk[ph - 1]; const ex = k => (k === 'charger' && u.sh > 0) || (k === 'regelwerk' && B.rule) || (k === 'zombies' && live(B.foes).length > 2) || (SK[k].tgt === 'self' && k === u.lk) || (k === 'boost' && u.s.up); l = l.filter(k => !ex(k)); u.lk = pick(l); return u.lk;
}
async function phaseUp(u) {
  u.next = false; u.phase++; u.charge = null; const b = BOSS[u.boss]; const L = b.lines[u.phase - 1];
  if (u.phase === b.formAt) { for (const x of BAD) delete u.s[x]; for (const t of L.pre || []) await say(u.sayer, t); G.flash = 14; G.flashC = '#fff'; sfx('form'); G.shake = 50; const old = u.look; for (let i = 0; i < 40; i++) { if (i % 8 < 4) { u.look = null; u.art = b.art; } else u.look = old; await frame(); } u.look = null; u.art = b.art; u.n = b.form; u.st *= 1.1; u.in *= 1.1; u.acts = 2; G.flash = 14; u.sayer = { n: b.form, art: b.art, v: 110 }; for (const t of L.post || L) await say(u.sayer, t); } else for (const t of L) await say(u.sayer, t);
}
/* ---------- Spielerzug ---------- */
async function pickTarget(list, u) { let i = 0; const L = push({ draw() { const t = list[i], x = ux(t), y = uy(t) - (t.big ? 44 : 26) + (G.tick >> 3 & 1); text('▼', x - 3, y, C.y); dosBox(0, PY, 96, PH); wrap(t.n, 14).slice(0, 2).forEach((l, j) => text(l, 7, PY + 7 + j * 9, C.w)); if (t.side) { text('St. ' + t.lv, 7, 194, C.g); if (S.seen[t.k]) { text('Schw:', 7, 206, C.g); text(t.weak ? TYP[t.weak][0] : '-', 40, 206, C.y); text('Zäh:', 7, 217, C.g); text(t.res ? TYP[t.res][0] : '-', 40, 217, C.R); } else text('Schwäche: ?', 7, 206, C.g); bar(7, 231, 80, t.hp, t.mhp, C.R, 2); } else { text(t.hp + '/' + t.mhp, 7, 194, C.N); } } });
  try { for (;;) { await frame(); if (rep('up') || rep('left')) { i = (i + list.length - 1) % list.length; sfx('move'); } if (rep('down') || rep('right')) { i = (i + 1) % list.length; sfx('move'); } if (hit('ok')) { sfx('ok'); return list[i]; } if (hit('back')) { sfx('back'); return null; } } } finally { drop(L); } }
async function movePick(u) { const L = push({ draw() { dosBox(0, PY, 96, PH); text('Wohin?', 7, 174, C.y); text('Pfeiltasten:', 7, 186, C.w); text('1 Feld weit', 7, 195, C.w); text('Vorn: mehr', 7, 207, C.g); text('Schaden. Hin', 7, 216, C.g); text('und zurück.', 7, 225, C.g); } }); try { for (;;) { await frame(); if (hit('back') || hit('ok')) return false; for (const k in DIR) if (hit(k)) { if (doMove(u, ...DIR[k])) return true; sfx('no'); } } } finally { drop(L); } }
function doMove(u, dx, dy) { const x = u.x + dx, y = u.y + dy; if (x < 7 || x > 9 || y < 0 || y > 3) return false; const o = B.party.find(p => p !== u && p.x === x && p.y === y); if (o) { o.x = u.x; o.y = u.y; } u.x = x; u.y = y; sfx('step', 'stone'); return true; }
const lockd = k => B.lock[k] ? 'Geschlossen durch Moderation' : false;
async function broke(u, k) { if (B.rule && B.rule.k === k && B.boss && B.boss.hp > 0) { const v = Math.round(u.mhp * .16); sfx('debuff'); await msg(`REGELVERSTOSS! ${u.n} hat „${k}“ benutzt.`); await hurt(u, Math.min(v, u.hp - 1), '', B.boss); if (chance(.5)) addSt(u, 'warn', 3); } }
async function useItem(u, id, t) {
  const it = IT[id]; if (!it.key) { S.inv[id]--; if (!S.inv[id]) delete S.inv[id]; } sfx('item'); await msg(`${u.n} benutzt „${it.n}“!`);
  if (it.heal) { mend(t, t.mhp * it.heal); sfx('heal'); } if (it.mp) { t.mp = Math.min(t.mmp, t.mp + Math.round(t.mmp * it.mp)); pop(t, 'BB+', C.C); } if (it.rev && t.hp <= 0) { t.hp = Math.round(t.mhp * it.rev); t.dd = 0; pop(t, 'F5!', C.N); }
  for (const q of it.tgt === 'all' ? live(B.foes) : [t]) for (const [s, n, p] of it.fx || []) if (chance(p)) { if (id === 'nt' && q.boss) { q.s.nt = 2; pop(q, 'NT', C.M); } else addSt(q, s, n); }
  if (it.sp === 'burger') { addSt(t, 'up', 5); t.in = Math.round(t.in * .75); t.st = Math.round(t.st * 1.15); mend(t, t.mhp * .25); await msg(`${t.n}: Stärke rauf, Intellekt runter. „Burger gut.“`); }
  if (it.sp === 'sticker') { for (const p of live(B.party)) for (const b of BAD) delete p.s[b]; sfx('heal'); await msg('Alle negativen Buffs sind weg. Das Auto war schon vorher da. Verstanden?'); }
  if (it.sp === 'screenshot') { if (t.boss && BOSS[t.boss].meta) { t.scr = (t.scr || 0) + 1; if (t.scr > 3) await msg('Der Mod kennt den Screenshot inzwischen auswendig.'); else { t.s.stun = 1; t.charge = null; await msg(pick(['„Das... das sind ja MEINE Regeln.“ Der Mod ist gesperrt!', 'Der Mod liest §4 nach. Und §4a. Und erstarrt.'])); } } else await msg('Der Gegner hat die Regeln noch nie gelesen. Kein Effekt.'); }
  if (it.sp === 'scherbe') { sfx('anvil'); const v = Math.round((60 + kraft() * 22) * (t.boss ? 1 : 1.3)); await hurt(t, v, 'krit', u); await msg('Endlich: Der Amboss hat Relevanz.'); }
  if (it.sp === 'konsole') { let n = 0; for (const f of live(B.foes)) if (f.tag === 'fake' || f.fake) { n++; f.n = 'Enttarnter Fake'; addSt(f, 'stun', 1); addSt(f, 'soft', 5); f.weak && (S.seen[f.k] = 1); } await msg(n ? 'Die Konsole der Wahrheit piept. Die Masken fallen!' : 'Die Konsole piept: Alle hier sind bedauerlicherweise echt.'); }
  if (it.sp === 'golem') { if (B.party.some(p => p.k === 'golem' && p.hp > 0)) await msg('Es herrscht bereits Konsens.'); else { const g = mkFoe('golem', kraft()); g.side = 0; g.mhp = g.hp; g.mp = 0; g.imm = []; B.party = B.party.filter(p => p.k !== 'golem'); for (const x of [7, 8, 9]) for (const y of [0, 1, 2, 3]) if (g.x === undefined && !B.party.some(p => p.x === x && p.y === y)) { g.x = x; g.y = y; } B.party.push(g); burst(g, 'y'); sfx('form'); await msg('Der GOLEM DES KONSENSES erscheint! „SEHE ICH AUCH SO.“'); } }
  if (it.sp === 'flee') { if (B.noflee) await msg('Hier kann man nichts mehr editieren.'); else { B.end = 'flee'; await msg('Der Kampf wurde editiert. Er hat nie stattgefunden.'); } }
  await wait(spd(12));
}
async function playerTurn(u) {
  B.cur = u; let moved = false; B.rowc = B.rowc || {};
  try { if (u.k === 'golem') { const t = pick(live(B.foes)); if (chance(.3)) await quip(u, pick(u.say)); await useSkill(u, 'hit', t); return; }
    if (B.auto) { await autoTurn(u); return; }
    for (;;) {
      const items = [{ t: 'Angriff', dis: lockd('Angriff') }, { t: 'Skill', dis: lockd('Skill') || (u.s.nt ? 'NT: Kein Text!' : false) }, { t: 'Item', dis: lockd('Item') }, { t: 'Bewegen', dis: moved && 'Schon bewegt' }, { t: 'Abwehr' }, { t: B.noflee ? 'Auto' : 'Auto/Flucht' }];
      const c = await menu(items, { x: 0, y: PY, w: 96, rh: 10, start: B.rowc[u.k] || 0, cancel: false }); B.rowc[u.k] = c;
      if (c === 0) { const t = await pickTarget(live(B.foes), u); if (t) { B.cur = null; await useSkill(u, 'hit', t); await broke(u, 'Angriff'); return; } }
      if (c === 1) { const sk = skillsOf(u.k), i = await menu(sk.map(s => ({ t: SK[s].n, r: SK[s].mp + '', dis: u.mp < SK[s].mp && 'Zu wenig Bandbreite' })), { x: 0, y: 64, w: 210, title: 'Skills', draw: i => { dosBox(98, PY, 222, PH, 'Info'); wrap(SK[sk[i]].d, 34).forEach((l, j) => text(l, 107, 177 + j * 10)); const y = SK[sk[i]].ty; if (y) text('Art: ' + TYP[y][0], 107, 224, C[TYP[y][1]]); text(u.mp + ' BB übrig', 230, 224, C.C); } });
        if (i >= 0) { const k = SK[sk[i]]; let t = u; if (k.tgt === 'one' || k.tgt === 'lane') t = await pickTarget(live(B.foes), u); if (k.tgt === 'ally') t = await pickTarget(live(B.party), u); if (t) { B.cur = null; await useSkill(u, sk[i], t); await broke(u, 'Skill'); return; } } }
      if (c === 2) { const ids = Object.keys(S.inv).filter(i => IT[i].tgt); if (!ids.length) { toast('Dein Inventar ist so leer wie der Relaunch.'); continue; }
        const i = await menu(ids.map(i => ({ t: IT[i].n, r: IT[i].key ? '' : '×' + S.inv[i] })), { x: 0, y: 40, w: 210, rows: 8, title: 'Items', draw: i => { dosBox(98, PY, 222, PH, 'Info'); wrap(IT[ids[i]].d, 34).forEach((l, j) => text(l, 107, 177 + j * 10)); } });
        if (i >= 0) { const it = IT[ids[i]]; let t = u; if (it.tgt === 'one') t = await pickTarget(live(B.foes), u); if (it.tgt === 'ally') t = await pickTarget(live(B.party), u); if (it.tgt === 'dead') { const d = B.party.filter(p => p.hp <= 0 && p.k !== 'golem'); if (!d.length) { toast('Alle sind noch online.'); continue; } t = await pickTarget(d, u); } if (t) { B.cur = null; await useItem(u, ids[i], t); await broke(u, 'Item'); return; } } }
      if (c === 3) { if (await movePick(u)) { moved = true; B.rowc[u.k] = 0; await broke(u, 'Bewegen'); if (u.hp <= 0) return; } }
      if (c === 4) { u.s.guard = 2; pop(u, 'Abwehr', C.g); u.mp = Math.min(u.mmp, u.mp + Math.ceil(u.mmp * .06)); await wait(20); return; }
      if (c === 5) { const o = B.noflee ? ['Auto-Kampf', 'Zurück'] : ['Auto-Kampf', 'Flucht', 'Zurück'], i = await menu(o, { x: 98, y: 196 }); if (i === 0) { B.auto = true; toast('Auto-Kampf an. B hält ihn an.'); await autoTurn(u); return; } if (i === 1 && !B.noflee) { if (chance(.65)) { B.end = 'flee'; sfx('step'); await msg(pick(['Ihr schließt einfach den Tab.', '„Muss weg, Essen ist fertig.“ Flucht gelungen!'])); } else await msg('Flucht gescheitert! Ihr müsst das letzte Wort haben.'); return; } }
    } } finally { B.cur = null; }
}
async function autoTurn(u) {
  await wait(spd(8)); const mk = B.foes.flatMap(f => f.charge && f.hp > 0 ? f.charge.cells : []), bad = (x, y) => mk.some(([a, b]) => a === x && b === y), no = k => B.lock[k] || (B.rule && B.rule.k === k);
  if (bad(u.x, u.y) && !no('Bewegen')) for (const [dx, dy] of Object.values(DIR)) { const x = u.x + dx, y = u.y + dy; if (x >= 7 && x <= 9 && y >= 0 && y < 4 && !bad(x, y) && !B.party.some(p => p.x === x && p.y === y)) { doMove(u, dx, dy); await wait(10); break; } }
  const ps = live(B.party).filter(p => p.k !== 'golem'), dead = B.party.find(p => p.hp <= 0 && p.k !== 'golem'), hard = B.noflee || live(B.foes).length > 2, sk = no('Skill') || u.s.nt ? [] : skillsOf(u.k).filter(s => SK[s].mp <= u.mp), item = !no('Item');
  if (dead && sk.includes('necro')) return useSkill(u, 'necro', u); if (dead && item && S.inv.f5) return useItem(u, 'f5', dead);
  const low = ps.slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0], r = low.hp / low.mhp, avg = ps.reduce((a, p) => a + p.hp / p.mhp, 0) / ps.length;
  if (avg < .65) { const h = sk.find(s => SK[s].heal && SK[s].tgt === 'party'); if (h) return useSkill(u, h, u); } if (r < .45) { const h = sk.find(s => SK[s].heal && SK[s].tgt === 'ally'); if (h) return useSkill(u, h, low); const id = item && (S.inv.pnx && B.noflee ? 'pnx' : S.inv.pn ? 'pn' : null); if (id && r < .4) return useItem(u, id, low); }
  if (item && B.noflee && u.mp < u.mmp * .15 && S.inv.kaffee) return useItem(u, 'kaffee', u); if (item && B.boss && S.inv.scherbe) return useItem(u, 'scherbe', B.boss);
  const fs = live(B.foes); let best = ['hit', fs.slice().sort((a, b) => a.hp - b.hp)[0]], bs = no('Angriff') ? 0 : 1; if (hard || u.mp > u.mmp * .5) for (const s of sk) { const k = SK[s]; if (!k.pow || (s === 'report' && B.boss)) continue; for (const f of fs) { const l = targets(u, k, f), q = l.reduce((a, t) => a + (t.weak === k.ty ? 1.6 : t.res === k.ty ? .55 : 1), 0) * k.pow * (k.ph ? u.st : u.in) / u.st; if (q > bs * 1.1) { bs = q; best = [s, f]; } } }
  if (best[0] === 'hit' && no('Angriff')) { u.s.guard = 2; pop(u, 'Abwehr', C.g); await wait(20); return; } return useSkill(u, best[0], best[1]);
}
/* ---------- Ablauf ---------- */
async function fight(keys, o = {}) {
  const d = MAPS[S.map]; sfx('meet'); for (let i = 0; i < 3; i++) { G.flash = 8; G.flashC = '#fff'; const L = push({ draw() { cx.globalAlpha = i % 2 ? .2 : .7; rect(0, 0, W, H, C.w); cx.globalAlpha = 1; } }); await wait(4); drop(L); await wait(4); }
  B = { party: S.party.map(mkHero), foes: [], bg: o.bg || d.gr, path: d.path || d.gr, fx: [], msg: null, lock: {}, rule: null, qd: [], round: 0, noflee: !!(o.boss || o.noflee), auto: !!G.auto };
  if (B.party.every(p => p.hp <= 0)) B.party[0].hp = 1;
  const slots = [[3, 1], [1.6, 2], [1.7, 0], [2.9, 3], [.3, 1], [.2, 2]]; // versetzt, damit sich Nachbarreihen nicht verdecken; x zählt bei Gegnern nur fürs Bild
  if (o.boss) { const b = BOSS[o.boss], bl = Math.max(b.lv, kraft()), u = { k: 'boss_' + o.boss, boss: o.boss, n: b.n, lv: bl, look: b.look && NPC_BOSS[o.boss], art: b.art, hp: Math.round((14 + 11 * bl) * b.hp * 1.9), st: (6 + 2.5 * bl) * b.st * 1.12, in: (6 + 2.5 * bl) * b.st * 1.12, df: (5 + 1.6 * bl) * 1.05, tp: (8 + .7 * bl) * 1.05, weak: b.weak, res: b.res, s: {}, sh: 0, side: 1, big: 1, x: 1, y: 1, phase: 1, phases: b.lines.length, acts: b.acts || 1, tag: 'boss' }; u.sayer = b.look ? { n: b.n, spr: NPC_BOSS[o.boss], v: b.v } : { n: b.n, art: b.art, v: b.v }; u.mhp = u.hp; B.foes = [u]; B.boss = u; }
  else { const c = {}; keys.forEach((k, i) => { const f = mkFoe(k, o.lv || kraft()); f.mhp = f.hp; if (f.big) { f.x = 1; f.y = 1; } else [f.x, f.y] = keys.length === 1 ? [2, 1] : keys.some(q => EN[q].big) ? NEBEN[i - 1] : slots[i]; c[k] = (c[k] || 0) + 1; if (keys.filter(q => q === k).length > 1) f.n += ' ' + 'ABCDEF'[c[k] - 1]; B.foes.push(f); }); }
  const old = G.mode; G.mode = 'battle'; let res = null; B.foes.forEach(f => f.xp0 = f);
  const total = () => B.foes;
  try {
    if (B.boss) for (const t of BOSS[o.boss].lines[0]) await say(B.boss.sayer, t); else { await msg(o.intro || pick(['Random Encounter! Wie 1987!', 'Etwas antwortet auf deinen Beitrag!', 'Ein Kampf wurde eröffnet.', 'Unsichtbare Gegner! Sehr zeitgemäß.']) + ' ' + [...new Set(keys)].map(k => EN[k].n).join(', ') + '!'); if (chance(.55)) { const f = pick(B.foes); await quip(f, pick(f.say)); } }
    while (!res) {
      B.round++; if (o.helpers && B.round > 1) await o.helpers(B); await deaths();
      const order = all().filter(u => u.hp > 0).flatMap(u => Array(u.acts || 1).fill(0).map((_, i) => [u, eff(u, 'tp') * (.85 + Math.random() * .3) * (i ? .6 : 1)])).sort((a, b) => b[1] - a[1]).map(q => q[0]), did = new Set();
      for (const u of order) {
        if (u.hp <= 0) continue; if (hit('back') && B.auto && !G.auto) { B.auto = false; toast('Auto-Kampf aus.'); }
        if (u.s.guard && !did.has(u)) { u.s.guard--; if (!u.s.guard) delete u.s.guard; }
        if (u.s.stun) { await msg(u.boss ? `${u.n} ist kurz aus dem Konzept.` : `${u.n} ist gesperrt und schaut zu.`); u.s.stun = 1; } else if (u.side) await foeTurn(u); else await playerTurn(u);
        await deaths(); if (B.boss && B.boss.next && B.boss.hp > 0) await phaseUp(B.boss);
        if (!did.has(u)) { did.add(u); if (u.s.burn && u.hp > 0) { const v = Math.round(u.mhp * (u.boss ? .012 : .06)); u.hp = Math.max(u.boss ? 1 : 0, u.hp - v); pop(u, String(v), C.O); } if (u.s.regen && u.hp > 0) mend(u, u.mhp * (u.boss ? .012 : .08)); for (const k in u.s) if (k !== 'guard' && --u.s[k] <= 0) delete u.s[k]; await deaths(); }
        if (B.end) { res = B.end; break; } if (!live(B.foes).length || (B.boss && B.boss.hp <= 0)) { res = 'win'; break; } if (!B.party.some(p => p.hp > 0 && p.k !== 'golem')) { res = 'lose'; break; }
      }
      for (const k in B.lock) if (--B.lock[k] <= 0) delete B.lock[k]; if (B.rule && --B.rule.t <= 0) B.rule = null;
    }
    for (const u of B.party) if (u.k !== 'golem') { S.mem[u.k].hp = res === 'win' ? Math.max(1, u.hp) : u.hp; S.mem[u.k].mp = u.mp; }
    S.stat[res] = (S.stat[res] || 0) + 1;
    if (res === 'win') await spoils(keys, o); if (res === 'lose') { sfx('die'); await say(null, pick(['Alle Nerven verloren. Du wurdest für 24 Stunden gesperrt. Gefühlt.', 'NIEDERLAGE. Dein Account ruht. Irgendwo tippt jemand „Popcorn“.'])); }
  } finally { G.mode = old; B = null; }
  if (res === 'lose') { const l = Math.round(S.gold * .08); S.gold -= l; for (const k in S.mem) refill(k); World.load(...S.bm); G.mode = 'world'; await say(null, `Du wachst am letzten Lesezeichen auf. ${l ? l + ' Klicks sind für „Bearbeitungsgebühren“ weg.' : ''} Die Gruppe tut so, als wäre nichts gewesen.`); autosave(); }
  return res === 'win';
}
function refill(k) { const q = stats(k); S.mem[k].hp = q.hp; S.mem[k].mp = q.mp; }
async function spoils(keys, o) {
  let xp = 0, gold = 0; const got = []; if (o.boss) { const b = BOSS[o.boss]; xp = Math.round(xpAlt(b.lv) * .9); gold = 150 + b.lv * 45; } else for (const k of keys) { const L = o.lv || kraft(), e = EN[k], m = Math.max(.7, e.m[0] * (e.big ? .8 : 1)); xp += Math.round((3 + 1.7 * Math.pow(L, 1.75)) * m); gold += Math.round((6 + 3.4 * L) * m * (e.gold || 1)); if (e.tag === 'amboss' && chance(.5)) got.push('amboss'); else if (chance(.13)) got.push(pick(['pn', 'pn', 'pn', 'kaffee', 'nt', 'popcorn', 'edit', 'f5'])); }
  const z = kraft() - (o.lv || kraft()); if (z > 2 && !o.boss) xp = Math.round(xp * Math.max(.25, 1 - z * .12)); S.gold += gold; sfx('quest'); for (const i of got) give(i, 1, true);
  const before = acct(); let ups = 0; S.xp += xp; while (S.lv < MAXLV && S.xp >= xpFor(S.lv)) { S.xp -= xpFor(S.lv); S.lv++; ups++; }
  await msg(`${pick(['Gewonnen!', 'Diskussion gewonnen!', 'Der Gegner hat den Thread verlassen!'])} ${xp} Erfahrung, ${gold} Klicks.${got.length ? ' Beute: ' + got.map(i => IT[i].n).join(', ') + '.' : ''}`, 20);
  const fein = S.lv - ups >= FLV; if (ups) { for (const k in S.mem) { if (!fein) refill(k); else { const q = stats(k), v = S.mem[k]; v.hp = Math.min(q.hp, Math.round(v.hp + q.hp * .15)); v.mp = Math.min(q.mp, Math.round(v.mp + q.mp * .15)); } } sfx('level'); const nw = S.party.flatMap(k => MEM[k].sk.filter(s => s[1] > S.lv - ups && s[1] <= S.lv).map(s => nameOf(k) + ': ' + SK[s[0]].n)); const L = push({ draw() { const h = 64 + nw.length * 11; dosBox(40, 50, 240, h, 'STUFE ' + S.lv); ctext(acct() === 1 ? 'DIE EINS! Mehr geht nicht!' : 'Accountnummer sinkt!', 66, C.w); ctext('#' + before + ' → #' + acct(), 80, C.C); ctext(fein ? 'Kurz durchgeatmet: +15% NV und BB' : 'Nerven und Bandbreite aufgefüllt', 94, C.N); nw.forEach((s, i) => ctext('NEU ' + s, 106 + i * 11, C.y)); } }); await wait(20); await pause(); drop(L); }
}
/* ---------- Bosse: je Phase Text und Fähigkeiten ---------- */
const NPC_BOSS = {
  slapshot: { eigen: 'slapshot' }, florian: { h: 'e', t: 'k', l: 'k', f: ['tie:r', 'glasses', 'badge'] }, leviathan: { h: 'k', t: 'c', l: 'D', f: ['phones:C', 'badge'] },
  rocco: { h: 'k', t: 'r', l: 'D', f: ['glasses:C', 'badge', 'stache:k'] }, suicique: { h: 'd', t: 'w', l: 'd', f: ['glasses', 'tie:b', 'badge', 'bald'] }
};
const MISG = ['Moment, war das ironisch gemeint? Ohne Smiley?', 'Ich habe nur die Überschrift gelesen und stimme zu!', 'Das verstehe ich jetzt als Kompliment.'];
const BOSS = {
  slapshot: { n: 'Slapshot', form: 'QUIZMASTER OMEGA', art: 'slapshot', look: 1, lv: 4, hp: 7.5, st: 1, v: 200, weak: 'fakt', res: 'meme', formAt: 3, meta: 1, misg: MISG, passiv: ['Ich moderiere hier nur. Macht ruhig weiter.', '*notiert etwas auf einem Bierdeckel*'],
    mis: { offtopic: 'Off-Topic? Das ist Kategorie 4! Das gibt PUNKTE!', kong: 'Nicht Kong? Das war aber die Lösung von Frage 7!', vibes: 'Good Vibes? Ist das der Name eures Teams?', report: 'Eine Meldung? Bitte auf den Antwortbogen schreiben!' },
    lines: [['Willkommen beim Pubquiz! Ich bin Slapshot, Mod, Quizmaster und Zombiefilm-Kenner.', 'Ihr wollt meine Seite vom Designdokument? Dann beantwortet meine Fragen. Oder haut mich. Meistens hauen mich die Leute.'], ['Runde zwei! Jetzt mit Fragen, die ich selbst nicht verstehe!'], { pre: ['Genug gespielt. Die Tresenlampe flackert. Der Zapfhahn singt.', 'Das hier ist nicht einmal meine letzte Form! Es ist meine LETZTE RUNDE!'], post: ['ICH BIN DER ANFANG, DAS ENDE UND DIE SCHÄTZFRAGE!'] }, ['Ihr habt noch genau eine Chance! Oder zwei! Ich mache zu! Thread, Kneipe, alles!']],
    sk: [['hit', 'punkt'], ['quizfrage', 'punkt', 'hit', 'zombies'], ['quizfrage', 'zombies', 'bierkrug', 'hit'], ['quizfrage', 'bierkrug', 'hit']] },
  florian: { n: 'Florian M', form: 'JUSTITIAR PRIMUS', art: 'florian', look: 1, lv: 9, hp: 10.5, st: 1, v: 240, weak: 'gef', res: 'fakt', formAt: 3, meta: 1, misg: MISG, passiv: ['Ich nehme das vorerst nur zu Protokoll.', 'Rein rechtlich betrachtet: interessant.'],
    mis: { quelle: 'Wikipedia ist als Beweismittel zugelassen? Seit WANN?', kreuz: 'Ein Kreuzzug? Haben Sie dafür eine Genehmigung?', report: 'Eine Anzeige! Endlich macht das mal jemand richtig!', offtopic: 'Einspruch! Relevanz! Oh, Moment, ICH bin ja der Richter.' },
    lines: [['Florian M, Moderation und Rechtsabteilung. Dieser Marktplatz unterliegt dem Privatverkaufsrecht.', 'Keine Garantie, keine Rücknahme, keine Gnade. Ihr könnt vom Kampf nicht zurücktreten.'], ['Wie ich in Indien gelernt habe: Alles fließt. Vor allem der Verkehr. Darf ich Fotos zeigen?'], { pre: ['Ich plädiere auf... mich.', 'Die Waage der Gerechtigkeit braucht dringend eine Kalibrierung!'], post: ['KNIET NIEDER VOR MEINER LIMIT-VERORDNUNG! MIT ANLAGE A BIS F!'] }, ['Das Urteil ist gefallen! Die Begründung umfasst 80 Seiten und einen Beitrag, der eurer war!']],
    sk: [['hit', 'punkt'], ['law', 'indien', 'klage', 'hit'], ['law', 'klage', 'indien', 'hit', 'zitat'], ['law', 'klage', 'hit', 'indien']] },
  leviathan: { n: 'Leviathan', form: 'LEVIATHAN ULTRA-SETTINGS', art: 'leviathan', look: 1, lv: 12, hp: 11.5, st: 1, v: 150, weak: 'meme', res: 'tech', formAt: 3, meta: 1, misg: MISG, passiv: ['Moment, ich messe nur kurz eure Frametimes.', 'Mhm. Mhm. Uneben. Ganz uneben.'],
    mis: { regal: '43 Konsolen? Und keine davon schafft stabile 60?', ki: 'Upscaling per KI? DAS nenne ich mal sinnvoll!', loet: 'Ein Hardware-Upgrade? Für MICH?', giga: 'Nostalgie? In welcher Auflösung?' },
    lines: [['Leviathan. Mod für Technik. Du ruckelst.', 'Die dritte Seite? Die liegt auf meiner NVMe. Lesen dauert 0,2 Millisekunden. Dich zu besiegen auch.'], ['Ihr nennt das einen Angriff? Das hat ja sichtbares Pop-in!'], { pre: ['Zeit, die Einstellungen von „Mittel“ auf „Unvernünftig“ zu stellen.', 'Netzteil: 1600 Watt. Stadtwerke: informiert.'], post: ['ICH BIN DAS SEEUNGEHEUER AUS ALLEN TEILEN, ABER MIT RAYTRACING!'] }, ['Treiber abgestürzt? Egal! Dann moderiere ich eben im abgesicherten Modus!']],
    sk: [['hit', 'punkt'], ['fps', 'boost', 'hit', 'frame'], ['fps', 'frame', 'boost', 'hit', 'lag'], ['frame', 'fps', 'hit', 'boost']] },
  rocco: { n: 'Rocco', form: 'ROCCO PLAID-DRACHE', art: 'rocco', look: 1, lv: 17, hp: 13, st: 1.02, v: 180, weak: 'fakt', res: 'tech', formAt: 3, meta: 1, misg: MISG, passiv: ['Moment, ich parke noch. Also: Er parkt. Ich gucke zu.', 'Einparken: abgeschlossen. Fast. Bordstein.'],
    mis: { bash: 'Ein Burger? Gibt es am Supercharger auch!', wertung: '58%? Das reicht doch bis Rosenheim!', wall: 'Ist das die Bedienungsanleitung? Die ist im Touchscreen!', shred: 'Schöner Sound! Ich habe das Premium-Audio!' },
    lines: [['Willkommen in der ARENA! Ich bin Rocco, Mod und lautlos beschleunigt!', 'Seite vier gehört mir. Ihr dürft sie Probe lesen. Lieferzeit: unklar.'], ['Du hast „Reichweitenangst“? Ich hab dich trotzdem erreicht! Haha! Versteht ihr? REICHWEITE!'], { pre: ['Rekuperation... abgeschlossen.', 'Der Akku ist voll. Und ich auch. Voller ZORN!'], post: ['ICH BIN DER ROTE DRACHE AUS DEM INTRO, AN DAS IHR EUCH NICHT ERINNERT!'] }, ['Over-the-Air-Update installiert! Neue Funktion: EUCH LÖSCHEN!']],
    sk: [['hit', 'autopilot'], ['laser', 'charger', 'autopilot', 'hit'], ['laser', 'autopilot', 'charger', 'hit'], ['laser', 'autopilot', 'hit', 'charger']] },
  suicique: { n: 'suicique', form: 'DAS GROSSKARIERTE', art: 'suicique', look: 1, lv: 22, hp: 14, st: 1.02, v: 300, weak: 'caps', res: 'fakt', formAt: 3, meta: 1, misg: MISG, passiv: ['Sie stehen auf dem falschen Feld. Es sind KAROS. Man steht in der MITTE.', 'Ihr Beitrag hat 2 Leerzeichen nach dem Punkt. Ich warte.'],
    mis: { argument: 'Ein vernünftiges Argument? Dafür gibt es kein Formular!', aktuell: 'Genau genommen? GENAU genommen?! Endlich versteht mich jemand!', kong: 'Bitte definieren Sie „Kong“ gemäß Anlage 3.', offtopic: 'Off-Topic ist in §12 geregelt. Und das war... regelkonform?!' },
    lines: [['Halt. Ausweis, Accountnummer, Verwendungszweck. suicique, Hüter des Regelwerks.', 'Diese Einöde wurde ordnungsgemäß relauncht. Dass nichts funktioniert, steht in §1.'], ['§44: Humor ist anzumelden. Ihrer wurde abgelehnt.'], { pre: ['Kleinkariert? KLEINKARIERT nennt ihr mich?', 'Dann seht, was passiert, wenn man die Karos... HOCHSKALIERT!'], post: ['ICH BIN DAS REGELWERK! ICH BIN DIE FUSSNOTE! ICH BIN § UNENDLICH!'] }, ['Letzte Instanz! Ab hier gilt nur noch die Hausordnung, und das HAUS bin ICH!']],
    sk: [['hit', 'punkt'], ['regelwerk', 'hagel', 'hit', 'zitat'], ['regelwerk', 'hagel', 'hit', 'law'], ['regelwerk', 'hagel', 'hit']] },
  vapor: { n: 'VAPORWARE', form: 'VAPORWARE GOLD EDITION', art: 'vapor', lv: 25, hp: 17, st: 1.02, v: 90, acts: 2, weak: 'gef', res: 'meme', formAt: 99, misg: MISG,
    lines: [['...Newbie... Du suchst das Maniac Forums RPG?', 'ICH BIN DAS MANIAC FORUMS RPG. Ich bin jede Ankündigung. Jedes „Ich hätte da eine Idee“. Jedes „Wer macht mit?“', 'Ich wurde siebzehnmal begonnen und nie fertig. Und solange niemand mich beendet, bin ich PERFEKT!'], ['Du hast fünf Seiten Designdokument? Ich habe TAUSENDE! Mit Fraktionen! Und Crafting!'], ['HÖR AUF, FORTSCHRITT ZU MACHEN! Weißt du nicht, was passiert, wenn etwas ERSCHEINT? Dann gibt es REVIEWS!'], ['Bitte... nicht den Release... die Leute werden sagen: „Früher war mehr Alpha“...']],
    sk: [['teaser', 'bald', 'hit', 'hype'], ['verschoben', 'teaser', 'hype', 'bald'], ['beta', 'verschoben', 'hype', 'bald', 'teaser'], ['bald', 'hype', 'teaser', 'verschoben', 'hit']] }
};
const QUIZ = [['Wie heißt der Zeichner und Erfinder des ersten Donkey Kong?', 'Shigeru Miyamoto', 'Hideo Kojima', 'Lord British'], ['In welchem Jahr erschien das Famicom in Japan?', '1983', '1979', '1990'], ['Unter welchem Namen kennt man den Ultima-Schöpfer Richard Garriott?', 'Lord British', 'Lord Helmchen', 'Sir Bug-a-lot'], ['Wie viele Farben zeigt EGA gleichzeitig (Standard)?', '16', '4', '256'], ['Welche Firma baute die Dreamcast?', 'Sega', 'Nintendo', 'Atari'], ['Was war am Bild des Vectrex besonders?', 'Es bestand aus Vektorlinien', 'Es war 3D', 'Es roch'], ['Wer erfand Tetris?', 'Alexei Paschitnow', 'Gunpei Yokoi', 'Ein Umzugsunternehmen'], ['Mit wie viel Hertz lief klassisches PAL-Fernsehen?', '50', '60', '88'], ['Welche Farbe hatte das Bild des Virtual Boy?', 'Rot', 'Grün', 'Übelkeit'], ['Wer war vor Sonic Segas Maskottchen?', 'Alex Kidd', 'Crash Bandicoot', 'Der Amboss'], ['Wie heißt der Held der Zelda-Reihe?', 'Link', 'Zelda', 'Hyperlink'], ['Womit schlägt Gordon Freeman zuerst zu?', 'Brechstange', 'Physikbuch', 'Banhammer'], ['Wie viele Pixel ist 8K-UHD breit?', '7680', '3840', '8000'], ['Welche Firma erfand Final Fantasy?', 'Square', 'Enix', 'Capcom'], ['Wie beginnt der Konami-Code?', 'Hoch, hoch', 'Links, rechts', 'Bitte, danke'], ['In welchem Jahr kam der Game Boy in Japan heraus?', '1989', '1985', '1994'], ['Welche Firma machte den Atari-2600-Hit „Pitfall!“?', 'Activision', 'Nintendo', 'Bitmap Brothers'], ['Wie heißt die Prinzessin im ersten Super Mario Bros. im Westen?', 'Toadstool', 'Zelda', 'Daisy']];
