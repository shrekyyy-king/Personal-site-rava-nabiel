// ============================================================================
// WILAYAH CLAUDE #3. Halaman Portofolio Akademik: R.renderPortfolio(root, d, pv).
// Semua teks lewat R.esc, gambar lewat R.img, tautan lewat R.url / R.L.
// Bagian yang datanya kosong TIDAK dirender. pv=true: pratinjau dashboard (tanpa fx.js).
// ============================================================================
(function (w) {
  var R = w.R, esc = R.esc, V = R.V, nn = R.nn;

  function s(x) { return String(x == null ? '' : x).trim(); }
  function arr(a) { return (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x === 'object' && V(x); }); }
  function good(u) { u = s(u); if (!u) return ''; var r = R.url(u); return r && r !== '#' ? r : ''; }
  function isPdf(u) { return /\.pdf([?#].*)?$/i.test(u); }

  // Angka sederhana (mis. 3+, 40, 3,9) dihitung naik oleh fx.js; sama seperti blok statistik beranda.
  function statAttrs(v) {
    var m = /^([^\d]*)(\d+(?:[.,]\d{1,2})?)([^\d]*)$/.exec(v);
    if (!m || /^(19|20)\d\d$/.test(v)) return '';
    var dec = (m[2].split(/[.,]/)[1] || '').length;
    return ' data-to="' + parseFloat(m[2].replace(',', '.')) + '" data-p="' + esc(m[1]) + '" data-s="' + esc(m[3]) + '" data-d="' + dec + '" data-c="' + (/,/.test(m[2]) ? ',' : '.') + '" data-f="' + esc(v) + '"';
  }

  // Kata raksasa: SVG dengan textLength supaya selalu selebar kolom, apa pun fontnya (Anton, atau cadangan bila gagal dimuat).
  function bigWord(t) {
    t = (s(t) || 'PORTFOLIO').toUpperCase().slice(0, 14); var n = Math.max(t.length, 1);
    return '<svg class="pf-wordsvg" viewBox="0 0 ' + (n * 100) + ' 190" style="width:min(100%,' + (n * 11.12).toFixed(1) + '%)" aria-hidden="true" focusable="false"><text x="0" y="178" font-size="210" textLength="' + (n * 100) + '" lengthAdjust="spacingAndGlyphs">' + esc(t) + '</text></svg>';
  }

  // Warna teks di atas aksen: pilih yang kontrasnya terbaik, dihitung terpisah untuk mode terang & gelap
  // (tombol tema pengunjung hanya mengganti data-mode, jadi dua nilai disiapkan dan dipilih lewat CSS).
  function ratio(a, b) { var x = R.lum(a), y = R.lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function onPair(raw) {
    raw = /^#[0-9a-f]{6}$/i.test(raw) ? raw : '#1d4ed8';
    function best(h) { return ratio(h, '#111111') >= ratio(h, '#ffffff') ? '#111' : '#fff'; }
    return '--pf-onl:' + best(R.accent(raw, false)) + ';--pf-ond:' + best(R.accent(raw, true));
  }

  function heading(id, title) {
    return '<div class="pf-sh rv"><h2 class="pf-h">' + esc(title) + '</h2><span class="pf-rule" aria-hidden="true"></span></div>';
  }

  function renderPortfolio(root, d, pv) {
    d = d || {};
    var p = d.portfolio || {}, pr = d.profile || {}, c = d.contact || {}, dark = R.theme(root, d.appearance, pv);
    var nav = [], name = s(pr.name);

    // ---------- HERO ----------
    var photo = R.img(pr.avatar) || R.img(pr.cover);
    var ini = (name || '?').split(/\s+/).map(function (x) { return x[0]; }).slice(0, 2).join('').toUpperCase();
    var intro = s(p.intro) || s(pr.bio);
    var cv = good(p.cvUrl), pdf = good(p.pdfUrl);
    var btns = (cv ? R.L(cv, 'pf-btn', '<span>Unduh CV</span><span aria-hidden="true">↓</span>') : '') +
      (pdf ? R.L(pdf, 'pf-btn alt', '<span>Unduh portofolio (PDF)</span><span aria-hidden="true">↓</span>') : '');
    var hero = '<header id="pf-top" class="pf-hero"><div class="pf-in">' +
      '<div class="pf-top"><span class="pf-lab">' + esc(s(p.title) || 'Portofolio') + '</span>' + (s(pr.status) ? '<span class="pf-lab"><i aria-hidden="true">✦</i> ' + esc(pr.status) + '</span>' : '') + '</div>' +
      bigWord(p.heroWord) +
      '<div class="pf-hg"><div class="pf-hi">' +
      (name ? '<span class="pf-hello">Hello, I’m</span><h1 class="pf-name">' + esc(name) + '</h1>' : '') +
      (s(pr.title) ? '<p class="pf-role">' + esc(pr.title) + '</p>' : '') +
      (intro ? '<div class="pf-intro">' + R.paras(intro) + '</div>' : '') +
      (btns ? '<div class="pf-btns">' + btns + '</div>' : '') +
      (s(pr.location) ? '<p class="pf-lab pf-loc"><i aria-hidden="true">⌂</i> ' + esc(pr.location) + '</p>' : '') +
      '</div><figure class="pf-ph">' + (photo ? '<img src="' + esc(photo) + '" alt="' + esc(name) + '">' : '<div class="pf-ini" aria-hidden="true">' + esc(ini) + '</div>') + '</figure></div></div></header>';

    // ---------- STATISTIK ----------
    var st = arr(p.stats).filter(function (i) { return s(i.value) || s(i.label); });
    var stats = st.length ? '<section class="pf-band pf-dark pf-stats" aria-label="Statistik"><div class="pf-in"><div class="pf-sg">' + st.map(function (i) {
      var v = s(i.value);
      return '<div>' + (v ? '<strong class="sv pf-sv"' + statAttrs(v) + '>' + esc(v) + '</strong>' : '') + (s(i.label) ? '<span class="pf-lab">' + esc(i.label) + '</span>' : '') + '</div>';
    }).join('') + '</div></div></section>' : '';

    // ---------- SELECTED PROJECTS ----------
    var it = arr(p.items).filter(function (i) { return s(i.title) || s(i.desc) || R.img(i.thumb) || good(i.url); });
    var proj = '';
    if (it.length) {
      nav.push(['Proyek', '#pf-projects']);
      proj = '<section id="pf-projects" class="pf-band pf-light"><div class="pf-in">' + heading('pf-projects', 'Selected Projects') + '<ul class="pf-grid">' + it.map(function (i, k) {
        var th = R.img(i.thumb), u = good(i.url), meta = [s(i.category), s(i.year)].filter(Boolean).join(' · '), pd = u && isPdf(u);
        var inner = '<div class="pf-th' + (th ? '' : ' no') + '">' + (th ? '<img src="' + esc(th) + '" alt="" loading="lazy">' : '') + '</div>' +
          '<div class="pf-cm"><span class="pf-n">' + nn(k + 1) + '</span><div class="pf-ct">' + (s(i.title) ? '<b>' + esc(i.title) + '</b>' : '') + (meta || pd ? '<span class="pf-lab">' + esc(meta) + (pd ? (meta ? ' · ' : '') + 'PDF' : '') + '</span>' : '') + '</div>' + (u ? '<span class="pf-ar" aria-hidden="true">→</span>' : '') + '</div>' +
          (s(i.desc) ? '<p class="pf-desc">' + esc(i.desc) + '</p>' : '');
        return '<li class="rv" style="--i:' + Math.min(k, 6) + '">' + (u ? R.L(u, 'pf-card', inner) : '<div class="pf-card">' + inner + '</div>') + '</li>';
      }).join('') + '</ul></div></section>';
    }

    // ---------- EDUCATION & SKILLS ----------
    var ed = arr(p.education).filter(function (i) { return s(i.title) || s(i.org) || s(i.period); });
    var sk = arr(p.skills).map(function (i) { return s(i.title); }).filter(Boolean);
    var edu = '';
    if (ed.length || sk.length) {
      nav.push([ed.length ? 'Pendidikan' : 'Keahlian', '#pf-edu']);
      var both = ed.length && sk.length;
      edu = '<section id="pf-edu" class="pf-band pf-dark"><div class="pf-in">' + heading('pf-edu', both ? 'Education & Skills' : (ed.length ? 'Education' : 'Skills')) +
        '<div class="pf-two rv' + (both ? ' both' : '') + '">' +
        (ed.length ? '<div><h3 class="pf-lab pf-sub">Education</h3><ul class="pf-edl">' + ed.map(function (i) {
          return '<li><div>' + (s(i.title) ? '<b>' + esc(i.title) + '</b>' : '') + (s(i.org) ? '<span class="pf-o">' + esc(i.org) + '</span>' : '') + (s(i.desc) ? '<span class="pf-o">' + esc(i.desc) + '</span>' : '') + '</div>' + (s(i.period) ? '<span class="pf-per">' + esc(i.period) + '</span>' : '') + '</li>';
        }).join('') + '</ul></div>' : '') +
        (sk.length ? '<div><h3 class="pf-lab pf-sub">Skills</h3><ul class="pf-chips">' + sk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '') +
        '</div></div></section>';
    }

    // ---------- WORK PROCESS + KUTIPAN ----------
    var pc = arr(p.process).filter(function (i) { return s(i.title) || s(i.desc); });
    var qt = s(p.quote);
    var pq = '';
    if (pc.length || qt) {
      if (pc.length) nav.push(['Proses', '#pf-process']);
      pq = '<section id="pf-process" class="pf-band pf-light"><div class="pf-in"><div class="pf-pq' + (pc.length && qt ? ' both' : '') + '">' +
        (pc.length ? '<div>' + heading('pf-process', 'Work Process') + '<ol class="pf-steps">' + pc.map(function (i, k) {
          return '<li class="pf-stp rv" style="--i:' + Math.min(k, 6) + '"><span class="pf-sn" aria-hidden="true">' + nn(k + 1) + '</span><div>' + (s(i.title) ? '<b>' + esc(i.title) + '</b>' : '') + (s(i.desc) ? '<div class="pf-pd">' + R.paras(i.desc) + '</div>' : '') + '</div></li>';
        }).join('') + '</ol></div>' : '') +
        (qt ? '<blockquote class="pf-qp rv"><span class="pf-qm" aria-hidden="true">“</span><p>' + esc(qt) + '</p>' + (s(p.quoteBy) ? '<cite>— ' + esc(p.quoteBy) + '</cite>' : '') + '</blockquote>' : '') +
        '</div></div></section>';
    }

    // ---------- LET'S WORK TOGETHER (kontak dari d.contact) ----------
    var rows = [];
    if (V(c)) {
      if (s(c.email)) rows.push(['✉', 'Email', s(c.email), 'mailto:' + s(c.email)]);
      var wa = String(c.whatsapp || '').replace(/\D/g, '');
      if (wa) rows.push(['☎', 'WhatsApp', s(c.whatsapp), 'https://wa.me/' + wa]);
      if (s(c.linkedin)) rows.push(['↗', 'LinkedIn', s(c.linkedin).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''), c.linkedin]);
    }
    var cta = '';
    if (rows.length) {
      nav.push(['Kontak', '#pf-contact']);
      cta = '<section id="pf-contact" class="pf-band pf-dark"><div class="pf-in"><div class="pf-cta rv"><div><h2 class="pf-h pf-ctah">' + esc(s(p.ctaTitle) || 'Let’s work together') + '</h2>' + (s(p.ctaText) ? '<p class="pf-ctat">' + esc(p.ctaText) + '</p>' : '') + '</div><div class="pf-crs">' +
        rows.map(function (r) { return R.L(r[3], 'pf-cr', '<span class="pf-ci" aria-hidden="true">' + r[0] + '</span><span class="pf-ctx"><small>' + esc(r[1]) + '</small><span>' + esc(r[2]) + '</span></span>'); }).join('') +
        (s(pr.location) ? '<div class="pf-cr"><span class="pf-ci" aria-hidden="true">⌂</span><span class="pf-ctx"><small>Lokasi</small><span>' + esc(pr.location) + '</span></span></div>' : '') +
        '</div></div></div></section>';
    }

    var note = pv && p.visible !== true ? '<p class="pf-pvnote">Pratinjau: halaman belum diaktifkan. Centang “Tampilkan halaman portofolio” agar tayang di situs.</p>' : '';
    var foot = s(d.footer) ? '<footer class="pf-foot">' + esc(d.footer) + '</footer>' : '';
    root.innerHTML = R.nav(d, nav, pv, dark) + '<div class="pf" style="' + onPair(root.dataset.acc) + '">' + note + hero + stats + proj + edu + pq + cta + foot + '</div>';
  }
  R.renderPortfolio = renderPortfolio;
})(window);
