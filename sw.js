// Cachenummer ophogen bij ELKE release (zie ONDERHOUD.md).
const CACHE = 'coach-v133';
const CORE = ['./', 'index.html', 'css/app.css', 'fonts/archivo.woff2', 'js/core.js', 'js/judge.js', 'js/views.js', 'js/v6.js', 'js/insight.js', 'js/coach.js', 'js/dash.js', 'js/checkin.js', 'js/app.js', 'plan.json', 'plan.sealed.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'img/logo-mark.png', 'img/alps.jpg'];

self.addEventListener('install', e => {
  // cache: 'reload' → nooit uit de browsercache (GitHub Pages: max-age 10 min), anders kan een nieuwe versie oude bestanden opslaan
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Netwerk eerst (altijd bij de server nagevraagd: cache 'no-cache', goedkope 304 als er niets veranderd is), cache als terugval.
// Alleen eigen origin + GET.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const fresh = r.mode === 'navigate' ? new Request(r.url, {cache: 'no-cache', credentials: 'same-origin'}) : new Request(r, {cache: 'no-cache'});
  e.respondWith(
    fetch(fresh).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('index.html')))
  );
});
