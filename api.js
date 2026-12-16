/* Penghubung ke server Apps Script.
 * Meniru google.script.run sehingga kode halaman sama persis dengan versi Apps Script. */
(function () {
  var cfg = window.APP_CONFIG || {};
  function kirim(fn, args) {
    if (!cfg.apiUrl || !/^https:\/\/script\.google(usercontent)?\.com\//.test(cfg.apiUrl)) {
      return Promise.reject(new Error('Alamat server belum diatur. Isi apiUrl di file config.js dengan URL aplikasi web Apps Script (berakhiran /exec).'));
    }
    return fetch(cfg.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args }),
      redirect: 'follow'
    }).then(function (r) {
      return r.text().then(function (t) {
        var j;
        try { j = JSON.parse(t); } catch (e) {
          throw new Error('Server tidak merespons dengan benar. Pastikan Code.gs terbaru sudah di-deploy (versi baru) dengan akses "Siapa saja".');
        }
        if (!j.ok) throw new Error(j.error || 'Terjadi kesalahan di server.');
        return j.data;
      });
    }, function () {
      throw new Error('Tidak bisa terhubung ke server. Periksa koneksi internet lalu coba lagi.');
    });
  }
  function runner(ok, fail) {
    return new Proxy({}, {
      get: function (_, name) {
        if (name === 'withSuccessHandler') return function (f) { return runner(f, fail); };
        if (name === 'withFailureHandler') return function (f) { return runner(ok, f); };
        return function () {
          var args = Array.prototype.slice.call(arguments);
          kirim(name, args).then(function (r) { if (ok) ok(r); }, function (e) { if (fail) fail(e); });
        };
      }
    });
  }
  window.google = { script: { run: runner(null, null) } };
})();
