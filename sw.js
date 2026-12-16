// Service worker sederhana: agar Panel HR bisa dipasang sebagai aplikasi.
// Tidak menyimpan cache data — semua data selalu diambil langsung dari server.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function () {});
