(function () {
  var app = document.getElementById('app');
  fetch('data/content.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var p = (d && d.portfolio) || {};
      if (p.visible !== true) { app.textContent = 'Halaman ini belum tersedia.'; return; }
      R.renderPortfolio(app, d);
      document.title = (p.title || 'Portofolio') + ' · ' + ((d.profile || {}).name || '');
      if (window.Music) Music.init(d);
    })
    .catch(function () { app.textContent = 'Konten tidak dapat dimuat.'; });
})();
