// ============================================================================
// WILAYAH CLAUDE #2 (v8). Kolom dashboard TAMBAHAN untuk halaman Who am I (muncul di bawah form yang sudah ada).
// Semua field baru opsional: dikosongkan = bagiannya tidak tampil di situs.
//   story.greeting, story.stats[], story.education[], story.educationTitle, story.skills, story.skillsTitle,
//   story.process[], story.processTitle
// ============================================================================
(window.AdminExt = window.AdminExt || []).push(function (kit) {
  var F = kit.F, list = kit.list;
  kit.NEW.st_proc = function () { return { id: kit.uid(), title: '', desc: '' }; };

  kit.HOOK.norm.push(function (d) {
    var s = d.story;
    ['stats', 'education', 'process'].forEach(function (k) {
      s[k] = Array.isArray(s[k]) ? s[k] : [];
      s[k].forEach(function (x) { if (x && typeof x === 'object') x.id = x.id || kit.uid(); });
    });
    s.skills = Array.isArray(s.skills) ? s.skills.join(', ') : String(s.skills == null ? '' : s.skills);
    ['greeting', 'educationTitle', 'skillsTitle', 'processTitle'].forEach(function (k) { s[k] = typeof s[k] === 'string' ? s[k] : ''; });
  });

  var base = kit.T.story;
  kit.T.story = function () {
    return base() +
      '<h2>Tampilan halaman (opsional)</h2><p class="note">Semua isian di bawah boleh dikosongkan. Bagian yang kosong tidak muncul di situs, jadi tidak ada tulisan palsu yang tampil.</p>' +
      F('Sapaan di pembuka (kosong = "Hello, I\'m")', 'story.greeting') +
      '<h3>Baris angka (mis. 3+ / Tahun pengalaman)</h3>' +
      list('story.stats', 'stat', 'Tambah angka', function (x, p) { return F('Angka (mis. 3+)', p + '.value') + F('Label', p + '.label'); }) +
      '<h3>Pendidikan / organisasi (gaya "MY EDUCATION")</h3>' + F('Judul bagian (kosong = "Pendidikan")', 'story.educationTitle') +
      list('story.education', 'tl', 'Tambah baris pendidikan / organisasi', function (x, p) { return F('Nama institusi / organisasi', p + '.title') + F('Periode (mis. 2021 - 2024)', p + '.period') + F('Program / peran (opsional)', p + '.org') + F('Keterangan (opsional)', p + '.desc', { t: 'ta', r: 2 }); }) +
      '<h3>Keahlian</h3>' + F('Judul bagian (kosong = "Keahlian")', 'story.skillsTitle') + F('Daftar keahlian (pisahkan dengan koma)', 'story.skills') +
      '<h3>Proses / cara kerja bernomor</h3>' + F('Judul bagian (kosong = "Proses")', 'story.processTitle') +
      list('story.process', 'st_proc', 'Tambah langkah', function (x, p) { return F('Judul langkah', p + '.title') + F('Keterangan', p + '.desc', { t: 'ta', r: 2 }); });
  };
});
