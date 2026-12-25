'use strict';
// Kern: Takt, Eingabe, Pixelfont, Soundeffekte, Fenster und Menüs
const W = 320, H = 240, T = 16;
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
const G = { tick: 0, mode: 'title', busy: 0, waiters: [], layers: [], shake: 0, flash: 0, flashC: '#fff', norender: false, chars: 0, err: null,
  opt: { vol: 6, text: 2, crt: 0, speed: 1 } };
let S = null; // Spielstand

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const chance = p => Math.random() < p;

/* ---------- Takt ---------- */
const frame = () => new Promise(r => G.waiters.push(r));
async function wait(n) { while (n-- > 0) await frame(); }
function tick() {
  G.tick++;
  pollPad();
  if (G.shake) G.shake--;
  if (G.flash) G.flash--;
  if (G.mode === 'world' && !G.busy) World.update();
  const w = G.waiters; G.waiters = []; for (const r of w) r();
}
function run(fn) {
  G.busy++;
  return (async () => { try { return await fn(); } catch (e) { G.err = e; console.error(e); G.layers.length = 0; } finally { G.busy--; clearKeys(); } })();
}

/* ---------- Eingabe ---------- */
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Enter: 'ok', Space: 'ok', KeyZ: 'ok', KeyY: 'ok', KeyE: 'ok', NumpadEnter: 'ok', Escape: 'back', KeyX: 'back', Backspace: 'back', KeyM: 'map', KeyQ: 'log', ShiftLeft: 'run', ShiftRight: 'run' };
const GROB = matchMedia('(pointer:coarse)').matches; // Handy/Tablet: Fingerbedienung, siehe touch.js
const buf = {}, held = {};
let rawKey = null; // für Texteingabe
// Easter Egg: hoch hoch runter runter B A in der Spielwelt (B/A = zurück/bestätigen, am PC auch die Buchstabentasten)
const Code = { soll: 'up up down down back ok', log: [], frei: false, warte: 0,
  spur(k) { if (k === 'run') return; if (G.mode !== 'world' || G.busy) { this.log = []; return; } this.log.push([k, G.tick]); this.log = this.log.slice(-6); if (this.passt(6)) { this.frei = true; this.log = []; this.warte = 0; } },
  passt(n) { const l = this.log.slice(-n); return l.length === n && G.tick - l[0][1] < 300 && l.map(x => x[0]).join(' ') === this.soll.split(' ').slice(0, n).join(' '); },
  taste(c) { return c === 'KeyB' && this.passt(4) ? 'back' : c === 'KeyA' && this.passt(5) ? 'ok' : null; } };
function press(k) { if (!held[k]) { Code.spur(k); held[k] = G.tick + 1; buf[k] = G.tick + 1; } Snd.unlock(); }
function release(k) { held[k] = 0; }
function hit(k) { if (buf[k] && buf[k] > G.tick - 9) { buf[k] = 0; return true; } return false; }
function rep(k) { if (hit(k)) return true; const h = held[k]; return !!h && G.tick - h > 18 && (G.tick - h) % 5 === 0; }
function clearKeys() { for (const k in buf) buf[k] = 0; }
addEventListener('keydown', e => {
  if (e.altKey && e.code === 'Enter') { e.preventDefault(); if (!e.repeat) fullscreen(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/TEXTAREA|BUTTON/.test(e.target.tagName)) return;
  if (rawKey) { rawKey(e); e.preventDefault(); return; }
  if (e.code === 'KeyF') { e.preventDefault(); if (!e.repeat) fullscreen(); return; }
  const c = !e.repeat && Code.taste(e.code); if (c) { e.preventDefault(); press(c); release(c); return; }
  const k = KEYS[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) press(k);
});
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) release(k); });
addEventListener('blur', () => { for (const k in held) held[k] = 0; });
cv.addEventListener('pointerdown', () => { press('ok'); setTimeout(() => release('ok'), 60); });
const padWas = {};
function pollPad() {
  const g = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!g) return;
  const b = i => !!(g.buttons[i] && g.buttons[i].pressed), a = g.axes;
  const st = { up: b(12) || a[1] < -.5, down: b(13) || a[1] > .5, left: b(14) || a[0] < -.5, right: b(15) || a[0] > .5, ok: b(0), back: b(1), run: b(2), map: b(3) };
  for (const k in st) { if (st[k] && !padWas[k]) press(k); if (!st[k] && padWas[k]) release(k); padWas[k] = st[k]; }
}

/* ---------- Farben: Buchstaben wie im alten Spiel, aber gedämpfter ---------- */
const C = { k: '#0c0a14', b: '#203480', n: '#2c8448', c: '#2888a0', r: '#a82c34', m: '#94388c', o: '#a05c24', g: '#b4b4c8',
  d: '#5c5c74', B: '#6488e0', N: '#78d47c', C: '#84dcf0', R: '#f07868', M: '#ec80c8', y: '#ffe070', w: '#f8f8f8',
  s: '#f4c494', S: '#c07c50', O: '#f09c40', e: '#54301c', D: '#2a2a3c', l: '#1c4c2c', t: '#d0a870', p: '#fcb8d8', v: '#5c348c' };
// Zeigehand für Menüs
const hand = (() => { let c; return () => c || (c = raster(['..oooo......', '.owwwwooooo.', 'owwwwwwwwwwo', 'owwwwwwooooo', 'oWwwwwWo....', 'oWWwwwWo....', '.oWWWWo.....', '..oooo......'], { o: '#181828', w: '#fcf8f0', W: '#b8b4cc' }).leinwand()); })();

/* ---------- Pixelfont 5x7 ---------- */
const FONT = {};
(() => {
  const hex = '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649562050 0008070300 001C224100 0041221C00 2A1C7F1C2A 08083E0808 0080703000 0808080808 0000606000 2010080402 3E5149453E 00427F4000 7249494946 2141494D33 1814127F10 2745454539 3C4A494931 4121110907 3649494936 464949291E 0000140000 0040340000 0008142241 1414141414 0041221408 0201590906 3E415D594E 7C1211127C 7F49494936 3E41414122 7F4141413E 7F49494941 7F09090901 3E41415173 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F021C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 2649494932 03017F0103 3F4040403F 1F2040201F 3F4038403F 6314081463 0304780403 6159494D43 007F414141 0204081020 004141417F 0402010204 4040404040 0003070800 2054547840 7F28444438 3844444428 384444287F 3854545418 00087E0902 18A4A49C78 7F08040478 00447D4000 2040403D00 7F10284400 00417F4000 7C04780478 7C08040478 3844444438 FC18242418 18242418FC 7C08040408 4854545424 04043F4424 3C4040207C 1C2040201C 3C4030403C 4428102844 4C9090907C 4464544C44 0008364100 0000770000 0041360800 0201020402'.split(' ');
  const put = (c, h) => FONT[c] = h.match(/../g).map(x => parseInt(x, 16));
  hex.forEach((h, i) => put(String.fromCharCode(32 + i), h));
  const x = { 'ä': '2155547940', 'ö': '3845444538', 'ü': '3C4140217C', 'Ä': '7914121479', 'Ö': '3D4242423D', 'Ü': '3D4040403D', 'ß': '7E01495620', 'é': '3854565519', '–': '0808080808', '„': '0007000700', '“': '0007000700', '”': '0007000700', '’': '0008070300',
    '→': '08082A1C08', '←': '081C2A0808', '♥': '0E1F3E1F0E', '►': '7F3E1C0800', '▼': '0C1C3C1C0C', '×': '4428102844', '§': '004A554529', '█': '7F7F7F7F7F', '°': '0006090600', 'µ': 'FC2020103C', '™': '0701070207', '·': '0000180000', '€': '143E555541', '✓': '1020100804' };
  for (const k in x) put(k, x[k]);
})();
const sheets = {};
function glyphs(col) {
  if (sheets[col]) return sheets[col];
  const ks = Object.keys(FONT), c = document.createElement('canvas'); c.width = ks.length * 7; c.height = 9;
  const q = c.getContext('2d'); q.fillStyle = col; const ix = {};
  const n = parseInt(col.slice(1), 16), hell = (n >> 16) + (n >> 8 & 255) * 2 + (n & 255) > 400; // helle Schrift wirft einen Schatten
  for (const [f, d] of hell ? [['#101024', 1], [col, 0]] : [[col, 0]]) { q.fillStyle = f; ks.forEach((k, i) => { ix[k] = i * 7; FONT[k].forEach((v, x) => { for (let y = 0; y < 8; y++) if (v >> y & 1) q.fillRect(i * 7 + x + d, y + d, 1, 1); }); }); }
  return sheets[col] = { c, ix };
}
// ~ schaltet Hervorhebung um
function text(s, x, y, col = C.w, hi = C.y, max = 1e9, sc = 1) {
  let sh = glyphs(col), on = false, n = 0; s = String(s);
  for (const ch of s) {
    if (ch === '~') { on = !on; sh = glyphs(on ? hi : col); continue; }
    if (n++ >= max) break;
    const i = sh.ix[ch] ?? sh.ix['?'];
    if (ch !== ' ') cx.drawImage(sh.c, i, 0, 7, 9, x, y, 7 * sc, 9 * sc);
    x += 6 * sc;
  }
  return x;
}
const tlen = s => { let n = 0; for (const c of String(s)) if (c !== '~') n++; return n; };
const ctext = (s, y, col, sc = 1) => text(s, Math.round((W - tlen(s) * 6 * sc) / 2), y, col, C.y, 1e9, sc);
// überlange Wörter: möglichst am Bindestrich trennen, sonst hart
function chop(w, n) { const o = []; while (tlen(w) > n) { let i = w.lastIndexOf('-', n - 1) + 1; if (i < 2) i = n; o.push(w.slice(0, i)); w = w.slice(i); } if (w) o.push(w); return o; }
function wrap(s, n) {
  const out = [];
  for (const para of fill(s).split('\n')) {
    let l = '';
    for (const w of para.split(' ').flatMap(w => tlen(w) > n ? chop(w, n) : w)) { if (l && tlen(l) + 1 + tlen(w) > n) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; }
    out.push(l);
  }
  let open = false;
  return out.map(l => { const p = open ? '~' + l : l; if ((l.match(/~/g) || []).length % 2) open = !open; return p; });
}
// {name} und {er/sie/es}
function fill(s) {
  s = String(s).replace(/…/g, '...');
  if (!S) return s;
  return s.replace(/\{name\}/g, S.name).replace(/\{nr\}/g, acct()).replace(/\{([^{}/]*)\/([^{}/]*)\/([^{}/]*)\}/g, (_, a, b, c) => [a, b, c][S.sex]);
}

/* ---------- Soundeffekte (keine Musik!) ---------- */
const Snd = {
  ac: null, noise: null,
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A || G.norender) return;
    try { this.ac = new A(); const n = this.ac.sampleRate, b = this.ac.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.noise = b; } catch { this.ac = null; }
  },
  tone(f, len, o = {}) {
    const a = this.ac; if (!a || !G.opt.vol) return;
    const t = a.currentTime + (o.at || 0), os = a.createOscillator(), g = a.createGain();
    os.type = o.w || 'square'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + len);
    g.gain.setValueAtTime((o.v || .1) * G.opt.vol / 10, t); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    os.connect(g).connect(a.destination); os.start(t); os.stop(t + len + .02);
  },
  hiss(len, f, o = {}) {
    const a = this.ac; if (!a || !G.opt.vol) return;
    const t = a.currentTime + (o.at || 0), s = a.createBufferSource(), q = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; s.loop = true; q.type = o.q || 'lowpass'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + len);
    g.gain.setValueAtTime((o.v || .2) * G.opt.vol / 10, t); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    s.connect(q).connect(g).connect(a.destination); s.start(t, Math.random() * .5); s.stop(t + len + .02);
  },
  arp(fs, d, o = {}) { fs.forEach((f, i) => this.tone(f, d * 1.6, { ...o, at: (o.at || 0) + i * d })); },
  babble(p) { this.tone(p * (.8 + Math.random() * .5), .045, { v: .07, w: p < 170 ? 'sawtooth' : p > 420 ? 'triangle' : 'square', to: p * (.75 + Math.random() * .4) }); }
};
const SFX = {
  move: () => Snd.tone(620, .03, { v: .05 }), ok: () => Snd.arp([660, 990], .04, { v: .07 }), back: () => Snd.tone(330, .07, { to: 180, v: .07 }), no: () => Snd.arp([170, 130], .08, { v: .1, w: 'sawtooth' }),
  step: t => ({ sand: () => Snd.hiss(.06, 1600, { v: .08, q: 'bandpass' }), mud: () => { Snd.hiss(.09, 420, { v: .22 }); Snd.tone(110, .06, { v: .04, to: 60, w: 'sine' }); }, metal: () => { Snd.tone(900 + rnd(80), .03, { v: .025 }); Snd.hiss(.03, 3000, { v: .05 }); }, wood: () => Snd.tone(150 + rnd(20), .04, { v: .07, w: 'triangle', to: 90 }), stone: () => Snd.hiss(.035, 1100, { v: .14 }) }[t] || (() => Snd.hiss(.05, 750, { v: .13 })))(),
  bump: () => Snd.tone(95, .06, { v: .09, w: 'triangle' }), hit: () => { Snd.hiss(.13, 2200, { v: .4, to: 250 }); Snd.tone(190, .1, { to: 55, v: .13 }); }, crit: () => { Snd.hiss(.25, 5000, { v: .5, to: 200 }); Snd.tone(420, .22, { to: 45, v: .18, w: 'sawtooth' }); },
  miss: () => Snd.hiss(.12, 900, { v: .12, to: 3000, q: 'bandpass' }), swing: () => Snd.hiss(.08, 1500, { v: .13, to: 4000, q: 'bandpass' }), hurt: () => { Snd.tone(240, .14, { to: 70, v: .14, w: 'sawtooth' }); Snd.hiss(.08, 900, { v: .25 }); },
  heal: () => Snd.arp([523, 659, 784, 1046], .055, { v: .07, w: 'triangle' }), buff: () => Snd.arp([330, 440, 587], .05, { v: .07 }), debuff: () => Snd.arp([440, 330, 220], .06, { v: .08, w: 'sawtooth' }), spell: () => { Snd.tone(280, .3, { to: 1500, v: .09 }); Snd.hiss(.25, 700, { v: .12, to: 5000, q: 'bandpass' }); },
  die: () => { Snd.tone(300, .35, { to: 35, v: .13, w: 'sawtooth' }); Snd.hiss(.3, 1200, { v: .2, to: 90 }); }, chest: () => Snd.arp([392, 494, 587, 784], .07, { v: .09 }), item: () => Snd.arp([784, 1046], .06, { v: .08 }), door: () => { Snd.tone(130, .15, { to: 60, v: .12 }); Snd.hiss(.12, 500, { v: .2 }); },
  meet: () => { Snd.arp([200, 400, 200, 400, 200, 600], .045, { v: .12, w: 'sawtooth' }); Snd.hiss(.35, 400, { v: .2, to: 5000 }); }, level: () => Snd.arp([523, 523, 659, 784, 1046], .08, { v: .1 }), quest: () => Snd.arp([587, 740, 880], .08, { v: .09 }), save: () => Snd.arp([880, 660, 880], .07, { v: .07, w: 'triangle' }),
  lock: () => { Snd.tone(90, .25, { v: .22 }); Snd.hiss(.06, 4000, { v: .3 }); Snd.hiss(.1, 1500, { v: .3, at: .09 }); }, form: () => { Snd.tone(60, 1.1, { to: 900, v: .16, w: 'sawtooth' }); Snd.hiss(1.1, 200, { v: .25, to: 6000 }); }, laser: () => { Snd.tone(1800, .4, { to: 90, v: .14, w: 'sawtooth' }); }, quizok: () => Snd.arp([784, 988, 1175], .07, { v: .1 }), quizno: () => Snd.tone(110, .5, { v: .16, w: 'sawtooth' }),
  scream: () => { Snd.tone(500, .5, { to: 900, v: .13, w: 'sawtooth' }); Snd.hiss(.5, 1800, { v: .25, q: 'bandpass' }); }, anvil: () => { Snd.tone(1250, .5, { v: .1, w: 'triangle' }); Snd.tone(1870, .35, { v: .06, w: 'triangle' }); Snd.hiss(.05, 3000, { v: .3 }); }
};
const sfx = (n, a) => { if (!G.norender) SFX[n](a); };

/* ---------- Rahmen ---------- */
function rect(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(x, y, w, h); }
// Fenster im Stil der 16-Bit-Zeit: Verlauf, heller Rahmen mit runden Ecken
const FENSTER = {};
function fenster32(x, y, w, h, farbe = '#101848 #182464 #203480 #2c4898 #3c60b0') {
  w = Math.round(w); h = Math.round(h); const key = w + 'x' + h + farbe;
  if (!FENSTER[key]) { const F = rampe(farbe); FENSTER[key] = new Bild(w, h).fuell(0, 0, w, h, (i, j) => { const e = Math.min(i, w - 1 - i) + Math.min(j, h - 1 - j), r = Math.min(i, j, w - 1 - i, h - 1 - j); if (e < 2) return; if (r === 0 || e === 2) return hex('#181828'); if (r === 1) return i === 1 || j === 1 ? hex('#f8f8f8') : hex('#a8a8c0'); if (r === 2) return i === 2 || j === 2 ? hex('#c8c8d8') : hex('#787890'); if (r === 3) return hex('#181838'); return ton(F, 1 - j / h, i, j, .9); }).leinwand(); }
  cx.drawImage(FENSTER[key], Math.round(x), Math.round(y));
}
function nesBox(x, y, w, h) { fenster32(x, y, w, h); }
function dosBox(x, y, w, h, title, col = C.b) {
  cx.fillStyle = 'rgba(8,8,24,.45)'; cx.fillRect(x + 3, y + 3, w, h); fenster32(x, y, w, h, col === C.b ? undefined : '#380c18 #581424 #7c2030 #a03840 #c05850');
  if (title) { const tw = tlen(title) * 6 + 12, tx = x + Math.round((w - tw) / 2); const o = Math.max(0, y - 5); rect(tx, o, tw, 12, '#181828'); rect(tx + 1, o + 1, tw - 2, 10, '#c8c8d8'); rect(tx + 2, o + 2, tw - 4, 8, '#182464'); text(title, tx + 6, o + 2, C.y); }
}
function bar(x, y, w, v, m, col, h = 3) { rect(x, y, w, h, C.D); rect(x, y, Math.ceil(w * clamp(v / m, 0, 1)), h, col); }
const push = l => (G.layers.push(l), l);
const drop = l => { const i = G.layers.indexOf(l); if (i >= 0) G.layers.splice(i, 1); };

/* ---------- Dialog ---------- */
async function say(who, txt, o = {}) {
  const p = who && (typeof who === 'string' ? NPC[who] || (who === 'hero' ? { n: S.name, v: [230, 330, 280][S.sex], spr: heroLook() } : { n: who, v: 260 }) : who);
  const pic = p && (p.spr || p.art), cols = pic ? 41 : 49, all = wrap(txt, cols), pages = [];
  for (let i = 0; i < all.length; i += 4) pages.push(all.slice(i, i + 4));
  const top = o.top;
  for (let i = 0; i < pages.length; i++) {
    const pg = pages[i], total = pg.reduce((a, l) => a + tlen(l), 0), y0 = top ? 6 : H - 64; G.chars += total;
    const L = push({ n: 0, done: false, draw() {
      nesBox(4, y0, 312, 60);
      if (pic) { rect(9, y0 + 5, 50, 50, '#181828'); rect(9, y0 + 5, 50, 1, '#c8c8d8'); rect(9, y0 + 5, 1, 50, '#c8c8d8'); if (p.spr) cx.drawImage(kopfBild(p.spr, L.n % 6 < 3 && !L.done, G.tick % 170 < 5), 10, y0 + 6); else cx.drawImage(kopf32(p.art), 10, y0 + 6, 48, 48); }
      if (p) { const w = tlen(p.n) * 6 + 10, ny = top ? y0 + 56 : y0 - 7; rect(11, ny - 1, w + 2, 13, '#181828'); rect(12, ny, w, 11, '#c8c8d8'); rect(13, ny + 1, w - 2, 9, '#182464'); text(p.n, 17, ny + 2, C.y); }
      let left = L.n; pg.forEach((l, j) => { if (left > 0) text(l, pic ? 63 : 13, y0 + 10 + j * 11, C.w, C.y, left); left -= tlen(l); });
      if (L.done && !L.hold && G.tick % 40 < 26) text('▼', 302, y0 + 48, C.w);
    } });
    const sp = [.5, 1, 2][G.opt.text - 1] || 1; let a = 0;
    while (L.n < total) { await frame(); a += sp; if (hit('ok') || hit('back')) { L.n = total; break; } const b = Math.floor(a); if (b > L.n) { L.n = b; if (b % 3 === 0 && !G.norender) Snd.babble(p ? p.v || 260 : 520); } }
    L.done = true;
    if (o.hold && i === pages.length - 1) { L.hold = true; return L; }
    for (;;) { await frame(); if (hit('ok') || hit('back')) break; }
    drop(L);
  }
}
async function ask(who, txt, opts, o = {}) {
  const L = await say(who, txt, { ...o, hold: true });
  const w = Math.max(...opts.map(x => tlen(fill(x)))) * 6 + 30, h = opts.length * 12 + 14;
  const r = await menu(opts.map(fill), { x: W - w - 6, y: o.top ? 84 : H - 74 - h, w, nes: true, cancel: false });
  drop(L); return r;
}
const yes = async (who, txt, a = 'Ja', b = 'Nein') => (await ask(who, txt, [a, b])) === 0;
async function note(txt, snd = 'item') { sfx(snd); await say(null, txt); }
// kurze Einblendung oben
function toast(txt, col = C.y) { G.toast = { txt, col, t: G.tick + 150 }; }

/* ---------- Menü ---------- */
async function menu(items, o = {}) {
  const it = items.map(i => typeof i === 'string' ? { t: i } : i), rows = Math.min(o.rows || 12, it.length), rh = o.rh || 12, oben = o.rh ? 7 : 9;
  const w = o.w || Math.max(...it.map(i => tlen(i.t) + (i.r !== undefined ? tlen(i.r) + 2 : 0)), tlen(o.title || '') + 4) * 6 + 28;
  const h = rows * rh + (o.rh ? 12 : 14) + (o.pad || 0), x = o.x ?? Math.round((W - w) / 2), y = o.y ?? Math.round((H - h) / 2);
  let cur = clamp(o.start || 0, 0, it.length - 1), off = clamp(cur - rows + 1, 0, 999);
  const L = push({ draw() {
    if (o.under) o.under(cur);
    if (o.nes) nesBox(x, y, w, h); else dosBox(x, y, w, h, o.title, o.col);
    for (let r = 0; r < rows; r++) { const i = r + off, e = it[i], yy = y + oben + r * rh; if (!e) break;
      if (i === cur && !o.nes) rect(x + 6, yy - 2, w - 12, 11, 'rgba(120,160,240,.35)');
      if (i === cur) cx.drawImage(hand(), x + 4 + (G.tick >> 3 & 1), yy - 1);
      text(e.t, x + 18, yy, e.dis ? C.d : e.c || C.w); if (e.r !== undefined) text(e.r, x + w - 9 - tlen(e.r) * 6, yy, e.dis ? C.d : C.y); }
    if (off > 0) text('▼', x + w - 10, y + 1, C.y); if (off + rows < it.length && G.tick % 30 < 20) text('▼', x + w - 10, y + h - 9, C.y);
    if (o.draw) o.draw(cur, it[cur]);
  } });
  try {
    for (;;) {
      await frame(); const was = cur;
      if (rep('up')) cur = (cur + it.length - 1) % it.length; if (rep('down')) cur = (cur + 1) % it.length;
      if (rows < it.length) { if (rep('left')) cur = clamp(cur - rows, 0, it.length - 1); if (rep('right')) cur = clamp(cur + rows, 0, it.length - 1); }
      if (cur !== was) { sfx('move'); if (cur < off) off = cur; if (cur >= off + rows) off = cur - rows + 1; if (o.onmove) o.onmove(cur); }
      if (hit('ok')) { if (it[cur].dis) { sfx('no'); if (typeof it[cur].dis === 'string') toast(it[cur].dis); continue; } sfx('ok'); return cur; }
      if ((hit('back') || (o.close && hit(o.close))) && o.cancel !== false) { sfx('back'); return -1; }
    }
  } finally { drop(L); }
}
async function pause(key) { for (;;) { await frame(); if (hit('ok') || hit('back') || (key && hit(key))) return; } }
