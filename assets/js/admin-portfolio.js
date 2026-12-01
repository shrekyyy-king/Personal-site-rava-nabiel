// ============================================================================
// WILAYAH CLAUDE #3. Hanya edit file yang tertulis di BRIEF; jangan menyentuh file lain.
// ============================================================================
// Tab dashboard "Portofolio". Pola ini boleh dikembangkan: tambah field di kit.T.portfolio, default di HOOK.norm,
// validasi di HOOK.valid (kembalikan array pesan error), dan gambar yang harus diunggah saat Publish di HOOK.slots
// (kembalikan array [objek, 'namaKunci'] yang nilainya data:image/... ).
(window.AdminExt = window.AdminExt || []).push(function (kit) {
  var F = kit.F;
  kit.TABS.splice(kit.TABS.findIndex(function (t) { return t[0] === 'story'; }) + 1, 0, ['portfolio', 'Portofolio']);
  kit.HOOK.norm.push(function (d) { d.portfolio = Object.assign({ visible: false, navLabel: 'Portofolio', title: 'Portofolio Akademik' }, d.portfolio); });
  kit.T.portfolio = function () {
    return '<h2>Portofolio akademik</h2><p class="note">Setelah diaktifkan, tautan "Portofolio" muncul di navigasi beranda. Halamannya: portfolio.html</p>' +
      F('Tampilkan halaman portofolio', 'portfolio.visible', { t: 'chk' }) + F('Judul halaman', 'portfolio.title') + F('Label di navigasi', 'portfolio.navLabel');
  };
});
