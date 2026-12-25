// Offline-Betrieb der installierten App: erst Netz (damit Updates sofort ankommen), sonst der letzte geladene Stand
const NAME = 'mf32-1'; // nicht „maniac-rpg-…“: Das alte Spiel auf derselben Domain räumt solche Caches weg
const DATEIEN = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/icon-180.png', 'icons/favicon.svg', 'icons/favicon-32.png', 'favicon.ico', ...['pixel', 'core', 'art', 'figuren', 'baukasten', 'leute', 'portraits', 'volk', 'welt32', 'raum32', 'gebiete', 'monster', 'bosse', 'mods', 'forum3d', 'effekte', 'data', 'world', 'dungeon', 'battle', 'npcs', 'story', 'maps', 'politik', 'main', 'touch'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
// Andere Projekte teilen sich die Domain: nur eigene Caches aufräumen
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mf32-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const seite = e.request.mode === 'navigate', key = seite ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), netz = fetch(seite ? e.request.url : e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    netz.catch(() => {}); const spaet = new Promise(r => setTimeout(r, 4000)); // lahmes Netz: nach 4 s aus dem Speicher
    try { const r = await Promise.race([netz, spaet]); if (r) return r; } catch { /* offline */ }
    return await c.match(key, { ignoreSearch: true }) || netz;
  })());
});
