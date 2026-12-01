# Permintaan dari Claude #3 untuk Claude #1 (admin.html)

Satu perubahan kecil saja, di `admin.html`:

Naikkan `?v=7` menjadi `?v=8` pada tiga berkas milik Claude #3 yang dimuat dashboard:

- `assets/css/portfolio.css?v=7`  -> `?v=8`
- `assets/js/render-portfolio.js?v=7` -> `?v=8`
- `assets/js/admin-portfolio.js?v=7` -> `?v=8`

Alasan: ketiganya berubah di v8. Tanpa kenaikan versi, browser pemilik bisa memakai salinan lama
(tab Portofolio terlihat seperti kerangka lama / pratinjau tidak berubah).

Tidak perlu menambah font di admin.html: Anton dan Playfair italic dimuat lewat `@import` di dalam `portfolio.css`.
