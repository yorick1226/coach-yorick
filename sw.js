// Cachenummer ophogen bij ELKE release (zie ONDERHOUD.md).
const CACHE = 'coach-v152';
// v4.67/v4.68 (Herstel en mobiliteit, testversie): de code van de module zit in CORE, zodat hij offline werkt. Media (map media/) pas bij eerste gebruik.
// v4.68: de module draait binnen index.html (js/hm-host.js); hm.html en js/hm/plan-routines.js zijn vervallen, de routines komen uit plan.json.
const CORE = ['./', 'index.html', 'css/app.css', 'fonts/archivo.woff2', 'js/core.js', 'js/judge.js', 'js/views.js', 'js/v6.js', 'js/insight.js', 'js/coach.js', 'js/dash.js', 'js/checkin.js', 'js/app.js', 'js/veilig.js', 'js/veilig-ui.js', 'js/hm-host.js', 'plan.json', 'plan.sealed.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'img/logo-mark.png', 'img/alps.jpg',
  'css/hm.css', 'js/hm/rig.js', 'js/hm/render2d.js', 'js/hm/oefeningen.js', 'js/hm/bibliotheek.js', 'js/hm/render2c.js', 'js/hm/kaart2.js', 'js/hm/feiten.js', 'js/hm/video4.js', 'js/hm/video43.js', 'js/hm/routines42.js', 'js/hm/voorwaarden421.js', 'js/hm/voortgang421.js', 'js/hm/inhoud42.js', 'js/hm/fiches42.js', 'js/hm/progressie42.js', 'js/hm/beeld4.js', 'js/hm/speler3.js', 'js/hm/besluiten43.js', 'js/hm/data3.js', 'js/hm/hm-app.js'];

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
  if (new URL(r.url).pathname.includes('/media/')) { e.respondWith(media(r)); return; }
  const fresh = r.mode === 'navigate' ? new Request(r.url, {cache: 'no-cache', credentials: 'same-origin'}) : new Request(r, {cache: 'no-cache'});
  e.respondWith(
    fetch(fresh).then(res => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('index.html')))
  );
});

// v4.67: video's en foto's van Herstel & mobiliteit. Safari vraagt video in stukken (Range). De cache bewaart het hele bestand
// (eerste keer zonder Range opgehaald) en geeft daaruit het gevraagde stuk terug, ook offline. Lukt dat niet, dan gewoon het netwerk.
async function media(r) {
  const url = new URL(r.url); url.search = ''; const key = url.href;
  const c = await caches.open(CACHE);
  let full = await c.match(key);
  if (!full) {
    try { const res = await fetch(key, {cache: 'no-cache'}); if (res.ok && res.status === 200) { await c.put(key, res.clone()); full = res; } else return res; }
    catch (err) { return fetch(r); }
  }
  const range = r.headers.get('range');
  if (!range) return full;
  const buf = await full.clone().arrayBuffer(), n = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  let a = m && m[1] !== '' ? Number(m[1]) : 0, b = m && m[2] !== '' ? Number(m[2]) : n - 1;
  if (m && m[1] === '' && m[2] !== '') { a = Math.max(0, n - Number(m[2])); b = n - 1; }
  if (a >= n || a > b) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + n}});
  b = Math.min(b, n - 1);
  return new Response(buf.slice(a, b + 1), {status: 206, headers: {'Content-Type': full.headers.get('Content-Type') || 'video/mp4', 'Content-Range': 'bytes ' + a + '-' + b + '/' + n, 'Content-Length': String(b - a + 1), 'Accept-Ranges': 'bytes'}});
}
