'use strict';
// Nur für Geräte mit Fingerbedienung: Tasten über dem Bild, frei platzierbar, dazu Installation als App.
// Lage: Tastenmitte in px, positiv ab links/oben, negativ ab rechts/unten (bleibt so bei jeder Bildschirmgröße am Rand)
const Touch = {
  std: { quer: { kreuz: [92, -92], ok: [-48, -112], back: [-116, -52], map: [-44, -192], menue: [-28, 28] }, hoch: { kreuz: [92, -130], ok: [-48, -150], back: [-116, -90], map: [-44, -232], menue: [32, -250] } },
  cfg: { groesse: 1, deckkraft: .6, quer: {}, hoch: {} }, edit: false, prompt: null,
  lage: () => innerWidth > innerHeight ? 'quer' : 'hoch',
  // Leiste nach unten, wenn oben eine Taste auf „Fertig“ liegt
  weiche() { const l = document.getElementById('leiste'); if (l.hidden) return; const n = unten => { l.style.top = unten ? 'auto' : '6px'; l.style.bottom = unten ? '6px' : 'auto'; const a = l.querySelector('[data-t=fertig]').getBoundingClientRect(); return [...document.querySelectorAll('#pad .tk')].filter(t => { const b = t.getBoundingClientRect(); return b.left < a.right && b.right > a.left && b.top < a.bottom && b.bottom > a.top; }).length; }; const o = n(false); if (o && n(true) >= o) n(false); },
  save() { store.set('pad', JSON.stringify(this.cfg)); },
  place() {
    const pad = document.getElementById('pad'), l = this.lage(); pad.style.setProperty('--s', this.cfg.groesse); pad.style.setProperty('--o', this.edit ? Math.max(.5, this.cfg.deckkraft) : this.cfg.deckkraft);
    pad.querySelectorAll('.tk').forEach(b => { const [x, y] = this.cfg[l][b.dataset.n] || this.std[l][b.dataset.n], hw = b.offsetWidth * this.cfg.groesse / 2, hh = b.offsetHeight * this.cfg.groesse / 2; b.style.left = clamp(x < 0 ? innerWidth + x : x, hw, Math.max(hw, innerWidth - hw)) + 'px'; b.style.top = clamp(y < 0 ? innerHeight + y : y, hh, Math.max(hh, innerHeight - hh)) + 'px'; });
  },
  show(teil) { // '' = zu, 'menue' = Auswahl, 'edit' = Tasten anordnen; das Spiel pausiert solange
    this.edit = teil === 'edit'; G.stop = !!teil; for (const k in held) held[k] = 0; clearKeys(); document.body.classList.toggle('edit', this.edit);
    document.getElementById('tafel').hidden = teil !== 'menue'; document.getElementById('leiste').hidden = !this.edit;
    const app = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches && !isFull(); document.querySelector('[data-t=voll]').hidden = app; document.querySelector('[data-t=voll]').textContent = isFull() ? 'Vollbild beenden' : 'Vollbild'; document.querySelector('[data-t=app]').hidden = app || !this.pwa; document.getElementById('apphilfe').hidden = true; this.place(); this.weiche();
  },
  async install() {
    if (this.prompt) { const p = this.prompt; this.prompt = null; this.show(''); p.prompt(); const r = await p.userChoice; if (r.outcome === 'accepted') toast('Installiert! Jetzt offiziell eine App.'); return; }
    const h = document.getElementById('apphilfe'); h.hidden = false; h.textContent = /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'In Safari: Teilen-Symbol, dann „Zum Home-Bildschirm“. Deinen Spielstand nimmst du per „Spielstand übertragen“ (Optionen) mit.' : 'Im Browsermenü (⋮) „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.';
  },
  init() {
    try { const c = JSON.parse(store.get('pad')); if (c) Object.assign(this.cfg, c); } catch { /* Standardlage */ }
    const taste = (b, k) => { b.addEventListener('pointerdown', e => { e.preventDefault(); if (this.edit) return; b.setPointerCapture(e.pointerId); press(k); b.classList.add('an'); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { release(k); b.classList.remove('an'); }); };
    document.querySelectorAll('#pad button.tk[data-k]').forEach(b => taste(b, b.dataset.k));
    // Steuerkreuz: der Daumen darf von Richtung zu Richtung rutschen, in der 3D-Ansicht gehen schräg zwei zugleich (Gehen und Drehen)
    const kr = document.getElementById('kreuz'); let akt = null, finger = null;
    const setze = k => { if (k === akt) return; const alt = (akt || '').split(' '), neu = (k || '').split(' '); for (const q of alt) if (q && !neu.includes(q)) release(q); for (const q of neu) if (q && !alt.includes(q)) press(q); akt = k; kr.querySelectorAll('span').forEach(s => s.classList.toggle('an', neu.includes(s.dataset.k))); };
    const zeig = e => { const r = kr.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5, ax = Math.abs(x), ay = Math.abs(y); if (Math.max(ax, ay) < .1) return; const wx = x < 0 ? 'left' : 'right', wy = y < 0 ? 'up' : 'down'; if (S && G.mode === 'world' && !G.busy && World.m && World.m.d.fp) { setze(ay < ax * .42 ? wx : ax < ay * .42 ? wy : wy + ' ' + wx); return; } if (akt && Math.max(ax, ay) < Math.min(ax, ay) * 1.25) return; setze(ax > ay ? wx : wy); };
    kr.addEventListener('pointerdown', e => { e.preventDefault(); if (this.edit || finger !== null) return; finger = e.pointerId; kr.setPointerCapture(finger); zeig(e); }); kr.addEventListener('pointermove', e => { if (e.pointerId === finger) zeig(e); });
    for (const n of ['pointerup', 'pointercancel']) kr.addEventListener(n, e => { if (e.pointerId === finger) { finger = null; setze(null); } });
    // Verschieben im Anordnen-Modus
    document.querySelectorAll('#pad .tk').forEach(b => { let d = null; b.addEventListener('pointerdown', e => { if (!this.edit) return; e.preventDefault(); b.setPointerCapture(e.pointerId); document.body.classList.add('zieht'); d = { id: e.pointerId, x: e.clientX - parseFloat(b.style.left), y: e.clientY - parseFloat(b.style.top) }; });
      b.addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const x = Math.max(1, Math.min(innerWidth - 1, e.clientX - d.x)), y = Math.max(1, Math.min(innerHeight - 1, e.clientY - d.y)); this.cfg[this.lage()][b.dataset.n] = [Math.round(x < innerWidth / 2 ? x : x - innerWidth) || 1, Math.round(y < innerHeight / 2 ? y : y - innerHeight) || 1]; this.place(); });
      for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { if (d) { d = null; document.body.classList.remove('zieht'); this.weiche(); this.save(); } }); });
    // Loslassen statt click: nach einem schnellen Wisch verschluckt Chrome den nächsten click. click ohne Zeiger = Tastatur
    const tipp = (b, fn) => { b.addEventListener('pointerup', e => { if (b.contains(document.elementFromPoint(e.clientX, e.clientY))) fn(); }); b.addEventListener('click', e => { if (e.detail === 0) fn(); }); };
    tipp(document.getElementById('zahn'), () => { if (!this.edit) this.show('menue'); });
    const tun = { voll: () => { this.show(''); fullscreen(); }, edit: () => this.show('edit'), app: () => this.install(), zu: () => this.show(''), fertig: () => { this.save(); this.show(''); }, reset: () => { Object.assign(this.cfg, { groesse: 1, deckkraft: .6, [this.lage()]: {} }); regler(); this.save(); this.place(); } };
    document.querySelectorAll('[data-t]').forEach(b => tipp(b, () => tun[b.dataset.t]()));
    const regler = () => document.querySelectorAll('[data-r]').forEach(i => { i.value = this.cfg[i.dataset.r]; }); regler(); document.querySelectorAll('[data-r]').forEach(i => i.addEventListener('input', () => { this.cfg[i.dataset.r] = +i.value; this.edit && this.place(); if (i.dataset.r === 'deckkraft') document.getElementById('pad').style.setProperty('--o', i.value); this.save(); }));
    addEventListener('contextmenu', e => { if (!/TEXTAREA|INPUT/.test(e.target.tagName)) e.preventDefault(); }); addEventListener('resize', () => this.place()); this.place();
  },
  // App-Installation: nur auf der eigenen Webseite, nicht als Datei oder eingebettet (dort geht es nicht)
  pwa: (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window.self && 'serviceWorker' in navigator && !/claude/.test(location.hostname),
  app() {
    if (!this.pwa) return; for (const [rel, href] of [['manifest', 'manifest.webmanifest'], ['apple-touch-icon', 'icons/icon-180.png']]) { const l = document.createElement('link'); l.rel = rel; l.href = href; document.head.append(l); }
    navigator.serviceWorker.register('sw.js').catch(() => {}); if (GROB) addEventListener('beforeinstallprompt', e => { e.preventDefault(); this.prompt = e; });
  }
};
Touch.app(); if (GROB) Touch.init();
