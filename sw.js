/* Jan OS Handy: Offline Speicher. Erst Netz (3 s), sonst oder bei Fehlern die gespeicherte Fassung. */
var V = 'jos-v2';
var KERN = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './app.enc'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(KERN); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(new Promise(function (res) {
    var fertig = false;
    function aus(x) { if (!fertig && x) { fertig = true; res(x); } }
    var t = setTimeout(function () { caches.match(r, { ignoreSearch: true }).then(aus); }, 3000);
    fetch(r, { cache: 'no-cache' }).then(function (n) {
      clearTimeout(t);
      if (n && n.ok) { var k = n.clone(); caches.open(V).then(function (c) { c.put(r, k); }); aus(n); return; }
      /* 404 oder Störung bei GitHub: lieber die gespeicherte Fassung */
      caches.match(r, { ignoreSearch: true }).then(function (m) { aus(m || n); });
    }).catch(function () {
      clearTimeout(t);
      caches.match(r, { ignoreSearch: true }).then(function (m) { aus(m || Response.error()); });
    });
  }));
});
