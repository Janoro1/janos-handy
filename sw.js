/* Jan OS Handy: Offline Speicher, v4 (18.12.2026).
   Hülle (Lader, Icons, Manifest): sofort aus dem Speicher, im Hintergrund auffrischen. So startet die App ohne Warten aufs Netz.
   app.enc holt und speichert der Lader selbst (index.html), der Service Worker fasst die Datei beim Abruf nicht an. */
var V = 'jos-v4';
var KERN = ['./', './index.html', './manifest.webmanifest', './jos-180.png', './jos-192.png', './jos-512.png', './app.enc'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(KERN); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  if (/\/app\.enc$/.test(u.pathname)) return;
  var netz = fetch(r, { cache: 'no-cache' }).then(function (n) {
    if (n && n.ok) { var k = n.clone(); return caches.open(V).then(function (c) { return c.put(r, k); }).then(function () { return n; }); }
    return n;
  });
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (m) {
    if (m) { e.waitUntil(netz.catch(function () {})); return m; }
    return netz.catch(function () { return Response.error(); });
  }));
});
