// ============================================================================
// WILAYAH CLAUDE #2 (v8): halaman "Who am I" gaya editorial.
// Mendefinisikan ulang window.R.renderStory. Dimuat SETELAH render.js.
// Data lama tetap dibaca: story.chapters[].photos[] dan foto tunggal lama `photo`.
// Field baru (semua opsional; bagian yang kosong TIDAK dirender):
//   story.greeting, story.stats[{value,label}], story.education[{period,title,org,desc}],
//   story.educationTitle, story.skills ("a, b, c" atau array), story.skillsTitle,
//   story.process[{title,desc}], story.processTitle
// Semua teks lewat R.esc / R.paras, gambar lewat R.img, video lewat R.video.
// ============================================================================
(function (w) {
  var R = w.R; if (!R || !R.theme) return;
  var esc = R.esc, img = R.img, V = R.V, nn = R.nn;
  function arr(a) { return Array.isArray(a) ? a : []; }
  function tx(x) { return String(x == null ? '' : x).trim(); }

  // Foto bab: daftar `photos` (baru) atau satu `photo` (format lama).
  function chapPhotos(c) {
    var a = arr(c.photos).map(function (x) { return { s: img(x && x.src), c: tx(x && x.caption) }; }).filter(function (x) { return x.s; });
    if (!a.length && img(c.photo)) a = [{ s: img(c.photo), c: '' }];
    return a;
  }
  // Markup sengaja memakai kelas yang sama dengan v6 (.pics .trk .sl .ctl .pr .nx .cnt) agar carousel,
  // penghitung "1 / n", panah keyboard, dan lightbox di fx.js tetap bekerja tanpa mengubah fx.js.
  function pics(c, pv) {
    var a = chapPhotos(c); if (!a.length) return '';
    function fig(x, cls) { return '<figure class="' + cls + '"><img src="' + esc(x.s) + '" alt="' + esc(x.c) + '" loading="lazy">' + (x.c ? '<figcaption>' + esc(x.c) + '</figcaption>' : '') + '</figure>'; }
    var inner;
    if (a.length === 1) inner = '<div class="pics st-pics">' + fig(a[0], 'pic') + '</div>';
    else inner = '<div class="pics multi st-pics" role="group" aria-roledescription="carousel" aria-label="Foto bab: ' + esc(c.title || '') + '"><div class="trk" tabindex="0">' + a.map(function (x) { return fig(x, 'sl'); }).join('') + '</div>' +
      (pv ? '' : '<div class="ctl"><button type="button" class="pr" aria-label="Foto sebelumnya" disabled>‹</button><span class="cnt" aria-live="polite">1 / ' + a.length + '</span><button type="button" class="nx" aria-label="Foto berikutnya">›</button></div>') + '</div>';
    return '<div class="st-pc"><i class="st-circ" aria-hidden="true"></i>' + inner + '</div>';
  }

  // Judul raksasa: ukuran huruf dihitung dari panjang teks agar muat satu baris (<=12 huruf) atau dua baris.
  function giantLen(t) { var n = Array.from(tx(t)).length; return n <= 12 ? Math.max(n, 4) : Math.max(8, Math.ceil(n / 2)); }
  function giantCls(t) { return Array.from(tx(t)).length <= 12 ? ' st-one' : ''; }

  function statsHtml(st, pv) {
    var it = arr(st.stats).filter(function (i) { return i && (tx(i.value) || tx(i.label)); });
    if (!it.length) return '';
    return it.map(function (i) {
      var v = tx(i.value), m = /^([^\d]*)(\d+(?:[.,]\d{1,2})?)([^\d]*)$/.exec(v), at = '';
      if (!pv && m && !/^(19|20)\d\d$/.test(v)) { var dec = (m[2].split(/[.,]/)[1] || '').length; at = ' data-to="' + parseFloat(m[2].replace(',', '.')) + '" data-p="' + esc(m[1]) + '" data-s="' + esc(m[3]) + '" data-d="' + dec + '" data-c="' + (/,/.test(m[2]) ? ',' : '.') + '" data-f="' + esc(v) + '"'; }
      return '<div class="st-stat"><strong class="sv"' + at + '>' + esc(v) + '</strong>' + (tx(i.label) ? '<span>' + esc(i.label) + '</span>' : '') + '</div>';
    }).join('');
  }

  function renderStory(root, d, pv) {
    var st = d.story || {}, p = d.profile || {}, dark = R.theme(root, d.appearance, pv);
    var chs = arr(st.chapters).filter(V);
    var heading = tx(st.heading) || 'Siapa saya', name = tx(p.name);
    var k = 1; // penghitung pita: hero = gelap (1), lalu terang, gelap, terang...
    function tone() { k++; return k % 2 ? 'st-d' : 'st-l'; }
    var navItems = [];

    // ---- Pembuka
    var cover = img(p.cover) || img(p.avatar);
    var ini = name.split(/\s+/).map(function (x) { return x[0] || ''; }).slice(0, 2).join('').toUpperCase();
    var ph = '<div class="st-phw"><div class="st-ph"><i class="st-circ" aria-hidden="true"></i>' + (cover ? '<img class="st-hp" src="' + esc(cover) + '" alt="' + esc(name) + '">' : (ini ? '<span class="st-ini" aria-hidden="true">' + esc(ini) + '</span>' : '')) + '</div></div>';
    var meta = [tx(p.location), tx(p.status)].filter(Boolean);
    var hello = name ? '<div class="st-hi"><p class="st-hello">' + esc(tx(st.greeting) || "Hello, I'm") + '</p><p class="st-name">' + esc(name) + '</p>' + (tx(p.title) ? '<p class="st-role">' + esc(p.title) + '</p>' : '') + (tx(st.intro) ? '<div class="st-intro">' + R.paras(st.intro) + '</div>' : '') + '</div>'
      : (tx(st.intro) ? '<div class="st-hi"><div class="st-intro">' + R.paras(st.intro) + '</div></div>' : '');
    var hero = '<header id="top" class="st-band st-d st-hero"><div class="st-hero-in" style="--len:' + giantLen(heading) + '">' +
      '<div class="st-meta">' + (meta[0] ? '<span class="st-lab">' + esc(meta[0]) + '</span>' : '') + '<span class="st-star" aria-hidden="true">✦</span>' + (meta[1] ? '<span class="st-lab">' + esc(meta[1]) + '</span>' : '') + '</div>' +
      '<h1 class="st-giant' + giantCls(heading) + '">' + esc(heading) + '</h1>' +
      '<div class="st-hg' + (hello ? '' : ' st-solo') + '">' + hello + ph + '</div></div></header>';

    // ---- Pita berjalan (hiasan; semua teksnya dari data yang sudah ada)
    var mqSrc = [name, tx(p.title), tx(p.location)].concat(arr(Array.isArray(st.skills) ? st.skills : String(st.skills || '').split(/[,\n]/)).map(tx).slice(0, 6)).filter(Boolean), seen = {}, mqIt = [];
    mqSrc.forEach(function (x) { var q = x.toLowerCase(); if (!seen[q]) { seen[q] = 1; mqIt.push(x); } });
    var mqGrp = '';
    if (mqIt.length) { var reps = Math.max(1, Math.ceil(14 / mqIt.length)); for (var r = 0; r < reps; r++) mqIt.forEach(function (x) { mqGrp += '<span>' + esc(x) + '</span><i>✦</i>'; }); }
    var mq = mqGrp ? '<div class="st-mq' + (pv ? ' st-mq-s' : '') + '" aria-hidden="true"><div class="st-mq-t"><div>' + mqGrp + '</div>' + (pv ? '' : '<div>' + mqGrp + '</div>') + '</div></div>' : '';

    // ---- Pita angka
    var sh = statsHtml(st, pv), ribbon = sh ? '<section class="st-band ' + tone() + ' st-stats" aria-label="Angka"><div class="st-statg">' + sh + '</div></section>' : '';

    // ---- Bab
    var body = chs.map(function (c, i) {
      var pc = pics(c, pv), vd = R.video(c.video), id = 'bab-' + (i + 1), title = tx(c.title);
      navItems.push([title || 'Bab ' + (i + 1), '#' + id]);
      return '<section id="' + id + '" class="st-band ' + tone() + ' st-ch' + (pc ? ' st-hasph' : '') + '"><div class="st-top"><span class="st-lab">' + (name ? esc(name) : 'Bab') + '</span><i class="st-rule"></i><span class="st-lab">' + nn(i + 1) + ' / ' + nn(chs.length) + '</span></div><div class="st-in">' + pc +
        '<div class="st-ci' + (pv ? '' : ' rv') + '"><span class="st-no" aria-hidden="true">' + nn(i + 1) + '</span>' + (title ? '<h2 class="st-t">' + esc(title) + '</h2>' : '') +
        '<div class="st-bd">' + R.paras(c.body) + '</div>' + (vd ? '<div class="cv st-vid">' + vd + '</div>' : '') +
        (tx(c.quote) ? '<blockquote class="st-q"><span class="st-qm" aria-hidden="true">“</span><p>' + esc(c.quote) + '</p></blockquote>' : '') + '</div></div></section>';
    }).join('');

    // ---- Pendidikan + keahlian (hanya bila datanya ada)
    var ed = arr(st.education).filter(function (x) { return x && (tx(x.title) || tx(x.org) || tx(x.period) || tx(x.desc)); });
    var skArr = Array.isArray(st.skills) ? st.skills : String(st.skills || '').split(/[,\n]/);
    var sk = skArr.map(tx).filter(Boolean).slice(0, 40);
    var extra = '';
    if (ed.length || sk.length) {
      var et = ed.length ? (tx(st.educationTitle) || 'Pendidikan') : (tx(st.skillsTitle) || 'Keahlian');
      navItems.push([et, '#st-edu']);
      extra += '<section id="st-edu" class="st-band ' + tone() + ' st-split"><div class="st-in"><div class="st-sl' + (pv ? '' : ' rv') + '"><span class="st-lab">' + esc(name) + '</span><h2 class="st-t st-big">' + esc(et) + '</h2></div><div class="st-sr' + (pv ? '' : ' rv') + '">' +
        ed.map(function (x) {
          return '<div class="st-rw"><div class="st-rh"><b>' + esc(x.title) + '</b>' + (tx(x.period) ? '<span class="st-per">' + esc(x.period) + '</span>' : '') + '</div>' + (tx(x.org) ? '<p class="st-org">' + esc(x.org) + '</p>' : '') + (tx(x.desc) ? '<div class="st-bd">' + R.paras(x.desc) + '</div>' : '') + '</div>';
        }).join('') +
        (sk.length ? (ed.length ? '<p class="st-lab st-sk-l">' + esc(tx(st.skillsTitle) || 'Keahlian') + '</p>' : '') + '<ul class="st-chips">' + sk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div></div></section>';
    }

    // ---- Proses kerja bernomor
    var pr = arr(st.process).filter(function (x) { return x && (tx(x.title) || tx(x.desc)); });
    if (pr.length) {
      var pt = tx(st.processTitle) || 'Proses';
      navItems.push([pt, '#st-proc']);
      extra += '<section id="st-proc" class="st-band ' + tone() + ' st-split"><div class="st-in"><div class="st-sl' + (pv ? '' : ' rv') + '"><span class="st-lab">' + esc(name) + '</span><h2 class="st-t st-big">' + esc(pt) + '</h2></div><ol class="st-sr st-steps' + (pv ? '' : ' rv') + '">' +
        pr.map(function (x, i) { return '<li><span class="st-sn" aria-hidden="true">' + nn(i + 1) + '</span><div>' + (tx(x.title) ? '<b>' + esc(x.title) + '</b>' : '') + (tx(x.desc) ? '<div class="st-bd">' + R.paras(x.desc) + '</div>' : '') + '</div></li>'; }).join('') + '</ol></div></section>';
    }

    // ---- Penutup: wordmark nama raksasa, tombol CV, kontak (hanya yang terisi)
    var c = d.contact || {}, ct = [];
    if (V(c)) {
      if (tx(c.email)) ct.push(['Email', 'mailto:' + tx(c.email)]);
      if (tx(c.whatsapp) && String(c.whatsapp).replace(/\D/g, '')) ct.push(['WhatsApp', 'https://wa.me/' + String(c.whatsapp).replace(/\D/g, '')]);
      if (tx(c.linkedin)) ct.push(['LinkedIn', c.linkedin]);
    }
    var cv = tx(st.cvUrl) ? R.L(st.cvUrl, 'st-btn', 'Lihat CV <span aria-hidden="true">↗</span>') : '';
    var empty = !chs.length && !tx(st.intro) && !ed.length && !sk.length && !pr.length && !sh;
    var close = '<section class="st-band st-a st-end"><div class="st-in">' +
      (empty ? '<p class="st-bd">Cerita belum ditulis.</p>' : '') +
      (name ? '<div class="st-endw" style="--len:' + giantLen(name) + '"><p class="st-word' + giantCls(name) + '" aria-hidden="true">' + esc(name) + '</p></div>' : '') +
      '<div class="st-act">' + cv + ct.map(function (x) { return R.L(x[1], 'st-lk', esc(x[0]) + ' <span aria-hidden="true">↗</span>'); }).join('') + (pv ? '' : '<a class="st-lk" href="./">← Beranda</a>') + '</div>' +
      (tx(d.footer) ? '<p class="st-foot">' + esc(d.footer) + '</p>' : '') + '</div></section>';

    root.innerHTML = R.nav(d, navItems, pv, dark) + '<div class="st">' + hero + mq + ribbon + body + extra + close + '</div>';
  }
  // Penyesuaian otomatis: judul/wordmark satu baris yang masih lebih lebar dari kotaknya (mis. banyak huruf W/M, atau font
  // cadangan yang lebih lebar) dikecilkan lewat --fit. Rasio lebar/ukuran huruf konstan, jadi tetap benar saat layar diubah ukurannya.
  function fit(root) {
    [].forEach.call(root.querySelectorAll('.st-one'), function (el) {
      var box = el.parentElement; el.style.setProperty('--fit', '1');
      var avail = el.classList.contains('st-word') ? box.clientWidth : el.clientWidth, need = el.scrollWidth;
      if (avail > 0 && need > avail) el.style.setProperty('--fit', String(Math.floor((avail / need) * 980) / 1000));
    });
  }
  var _rs = renderStory;
  renderStory = function (root, d, pv) {
    _rs(root, d, pv); fit(root);
    try { if (w.document && w.document.fonts && w.document.fonts.ready) w.document.fonts.ready.then(function () { fit(root); }); } catch (e) {}
  };
  R.renderStory = renderStory;
})(window);
