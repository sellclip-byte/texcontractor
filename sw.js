// ProsRing: minimal service worker so phones can add the site to the home screen (no caching).
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
// 12-09: no fetch handler (an empty one only slows every page load; not needed to install)
