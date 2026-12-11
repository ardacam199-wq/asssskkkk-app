var C = 'gorev-v7';
var CORE = ['./', './index.html', './manifest.webmanifest', './photos.js', './icon-192.png', './icon-512.png'];
var PICS = ['./1.jpg', './2.jpg', './3.jpg', './4.jpg', './5.jpg', './6.jpg', './photos/1.jpg', './photos/2.jpg', './photos/3.jpg', './photos/4.jpg', './photos/5.jpg', './photos/6.jpg'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(C).then(function (c) {
      // Fotoğraflar tek tek eklenir; biri bulunamazsa kurulum bozulmaz.
      return Promise.all([c.addAll(CORE)].concat(PICS.map(function (u) { return c.add(u).catch(function () {}); })));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// Önce ağ (güncellemeler hemen gelsin), internet yoksa önbellek.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      var copy = r.clone();
      caches.open(C).then(function (c) { c.put(e.request, copy); });
      return r;
    }).catch(function () {
      return caches.match(e.request).then(function (m) { return m || caches.match('./index.html'); });
    })
  );
});
