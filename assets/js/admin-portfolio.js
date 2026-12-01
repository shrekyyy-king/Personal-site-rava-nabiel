// ============================================================================
// WILAYAH CLAUDE #3. Tab dashboard "Portofolio".
// Data: portfolio { visible, title, navLabel, heroWord, intro, cvUrl, pdfUrl, quote, quoteBy, ctaTitle, ctaText,
//   stats[{value,label}], items[{title,category,year,desc,thumb,url,visible}], education[{title(program),org,period,desc}],
//   skills[{title}], process[{title,desc}] }. Semua opsional.
// ============================================================================
(window.AdminExt = window.AdminExt || []).push(function (kit) {
  var F = kit.F, uid = kit.uid, ARR = ['stats', 'items', 'education', 'skills', 'process'];
  kit.TABS.splice(kit.TABS.findIndex(function (t) { return t[0] === 'story'; }) + 1, 0, ['portfolio', 'Portofolio']);

  kit.HOOK.norm.push(function (d) {
    var p = d.portfolio = Object.assign({ visible: false, navLabel: 'Portofolio', title: 'Portofolio Akademik' }, d.portfolio);
    ARR.forEach(function (k) { p[k] = Array.isArray(p[k]) ? p[k].filter(function (x) { return x && typeof x === 'object'; }) : []; p[k].forEach(function (x) { x.id = x.id || uid(); }); });
  });

  kit.NEW.pfstat = function () { return { id: uid(), value: '', label: '' }; };
  kit.NEW.pfitem = function () { return { id: uid(), title: 'Proyek baru', category: '', year: '', desc: '', thumb: '', url: '', visible: true }; };
  kit.NEW.pfedu = function () { return { id: uid(), title: '', org: '', period: '', desc: '' }; };
  kit.NEW.pfskill = function () { return { id: uid(), title: '' }; };
  kit.NEW.pfproc = function () { return { id: uid(), title: '', desc: '' }; };

  // Gambar thumbnail (data:) diunggah ke repo saat Publish.
  kit.HOOK.slots.push(function (d) { return (d.portfolio.items || []).map(function (i) { return [i, 'thumb']; }); });

  function okUrl(u) { try { return /^(https?|mailto|tel):$/.test(new URL(u, location.href).protocol); } catch (e) { return false; } }
  kit.HOOK.valid.push(function (d) {
    var p = d.portfolio, e = [], fixed = false;
    function chk(o, k, label) {
      var v = o[k]; if (!v) return;
      var f = R.fixUrl(v);
      // "kampus.ac.id/berkas.pdf" (domain + path tanpa skema) bukan path repo: beri https://
      if (f === v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && /^[\w-]+(\.[\w-]+)+\/\S*$/.test(v)) f = 'https://' + v;
      if (f !== v) { o[k] = f; v = f; fixed = true; }
      if (!okUrl(v)) e.push('URL tidak valid (Portofolio, ' + label + ').');
    }
    chk(p, 'cvUrl', 'tombol Unduh CV'); chk(p, 'pdfUrl', 'tombol Unduh portofolio');
    (p.items || []).forEach(function (i) { if (i.visible !== false) chk(i, 'url', 'proyek "' + (i.title || 'tanpa judul') + '"'); });
    if (fixed) { kit.main(); kit.pv(); }
    return e;
  });

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-pf="bulk"]'); if (!b) return;
    ev.preventDefault();
    var ta = document.getElementById('pf-bulk'), sk = kit.S.d.portfolio.skills;
    var have = {}; sk.forEach(function (x) { have[String(x.title || '').toLowerCase()] = 1; });
    var add = String(ta ? ta.value : '').split(/[,\n;]/).map(function (x) { return x.trim().slice(0, 60); }).filter(function (x) { if (!x || have[x.toLowerCase()]) return false; have[x.toLowerCase()] = 1; return true; });
    if (!add.length) return kit.say('Tidak ada keahlian baru untuk ditambahkan.', 'err');
    add.forEach(function (x) { var n = kit.NEW.pfskill(); n.title = x; sk.push(n); });
    kit.changed(true); kit.say(add.length + ' keahlian ditambahkan.', 'ok');
  });

  kit.T.portfolio = function () {
    var ph = function (t) { return { x: 'placeholder="' + t + '"' }; };
    return '<h2>Portofolio akademik</h2><p class="note">Setelah diaktifkan, tautan muncul di navigasi beranda. Halamannya: portfolio.html. Bagian yang dibiarkan kosong tidak ditampilkan. Nama, jabatan, foto, lokasi, dan status diambil dari tab Profile; kontak dari tab Links.</p>' +
      F('Tampilkan halaman portofolio', 'portfolio.visible', { t: 'chk' }) + F('Judul halaman', 'portfolio.title') + F('Label di navigasi beranda', 'portfolio.navLabel') +
      F('Kata raksasa di belakang foto (maks 14 huruf; kosong = PORTFOLIO)', 'portfolio.heroWord', ph('PORTFOLIO')) +
      F('Pengantar (kosong = memakai Biografi dari tab Profile). Paragraf dipisah baris kosong.', 'portfolio.intro', { t: 'ta', r: 4 }) +
      '<h3>Tombol unduh (opsional)</h3>' + F('Link CV (URL)', 'portfolio.cvUrl', { up: 'pdf', x: 'placeholder="https://..."' }) + F('Link portofolio lengkap (URL)', 'portfolio.pdfUrl', { up: 'pdf', x: 'placeholder="https://..."' }) +
      '<h3>Statistik (angka + keterangan)</h3><p class="note">Isi sesuai data Anda sendiri. Angka sederhana (mis. 3+, 12) menghitung naik saat terlihat.</p>' +
      kit.list('portfolio.stats', 'pfstat', 'Tambah statistik', function (x, p) { return F('Angka', p + '.value', ph('mis. 3+')) + F('Keterangan', p + '.label', ph('mis. Tahun pengalaman')); }) +
      '<h3>Selected Projects</h3>' +
      kit.list('portfolio.items', 'pfitem', 'Tambah proyek / karya', function (x, p) {
        return F('Judul', p + '.title') + F('Kategori', p + '.category', ph('mis. Penelitian')) + F('Tahun', p + '.year', ph('mis. 2025')) + F('Deskripsi singkat', p + '.desc', { t: 'ta', r: 3 }) +
          F('Thumbnail', p + '.thumb', { t: 'img', max: 900 }) + F('URL tujuan (atau unggah PDF di bawahnya)', p + '.url', { up: 'pdf', x: 'placeholder="https://..."' }) + F('Tampilkan', p + '.visible', { t: 'chk' });
      }) +
      '<h3>Pendidikan</h3>' +
      kit.list('portfolio.education', 'pfedu', 'Tambah pendidikan', function (x, p) {
        return F('Program / gelar', p + '.title') + F('Instansi', p + '.org') + F('Periode', p + '.period', ph('mis. 2022 – 2026')) + F('Catatan (opsional)', p + '.desc');
      }) +
      '<h3>Keahlian (chip)</h3>' +
      '<label>Tambah banyak sekaligus (pisahkan dengan koma atau baris baru)<textarea id="pf-bulk" rows="2"></textarea></label><button type="button" data-pf="bulk">+ Tambahkan keahlian di atas</button>' +
      kit.list('portfolio.skills', 'pfskill', 'Tambah satu keahlian', function (x, p) { return F('Nama keahlian', p + '.title'); }) +
      '<h3>Work Process (langkah bernomor)</h3>' +
      kit.list('portfolio.process', 'pfproc', 'Tambah langkah', function (x, p) { return F('Judul langkah', p + '.title') + F('Penjelasan', p + '.desc', { t: 'ta', r: 3 }); }) +
      '<h3>Kutipan (opsional)</h3>' + F('Kutipan', 'portfolio.quote', { t: 'ta', r: 3 }) + F('Oleh (opsional)', 'portfolio.quoteBy') +
      '<h3>Ajakan kontak</h3><p class="note">Bagian ini hanya tampil bila ada Email/WhatsApp/LinkedIn di tab Links &gt; Kontak (dan Kontak ditampilkan).</p>' +
      F('Judul (kosong = Let’s work together)', 'portfolio.ctaTitle') + F('Teks pendek (opsional)', 'portfolio.ctaText', { t: 'ta', r: 2 });
  };
});
