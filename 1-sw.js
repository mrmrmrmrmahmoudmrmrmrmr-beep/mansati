/* sw.js — عامل خدمة يمسح نفسه.
   الهدف: أي نسخة قديمة متسجلة على أجهزة المستخدمين تخرج من الطريق وتفضّي الكاش،
   وبعدها الصفحة تروح للشبكة على طول. مفيش fetch handler خالص = passthrough.
   مش بيلمس localStorage ولا IndexedDB ولا أي بيانات — الكاش بس. */
self.addEventListener('install', function (e) {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (_) {}
    try { await self.registration.unregister(); } catch (_) {}
    try {
      var cs = await self.clients.matchAll({ type: 'window' });
      cs.forEach(function (c) {
        try {
          if (!/[?&]swreset=1/.test(c.url)) {
            var u = c.url.split('#')[0];
            c.navigate(u + (u.indexOf('?') < 0 ? '?' : '&') + 'swreset=1');
          }
        } catch (_) {}
      });
    } catch (_) {}
  })());
});
