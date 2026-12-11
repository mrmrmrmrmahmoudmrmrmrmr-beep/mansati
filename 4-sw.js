/* sw.js — شبكة أولًا للصفحات، بدون أي تخزين للـHTML.
   الغرض: أي تعديل ينشر يظهر على طول، ومفيش نسخة قديمة تتحبس في الكاش.
   مش بيلمس localStorage ولا IndexedDB ولا أي بيانات — الكاش بس. */
var SWV = 'v12-' + '20261211';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try { var ks = await caches.keys(); await Promise.all(ks.map(function (k) { return caches.delete(k); })); } catch (_) {}
    try { await self.clients.claim(); } catch (_) {}
  })());
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0) {
    e.respondWith(fetch(req, { cache: 'reload' }).catch(function () { return fetch(req); }));
  }
});
