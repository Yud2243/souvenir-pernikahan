---
trigger: always_on
---

# Aturan Pembuatan Halaman Artikel SEKATA Souvenir Pernikahan

Selalu ikuti seluruh aturan berikut setiap kali membuat atau memperbarui artikel blog dari file Markdown maupun brief baru di workspace ini:

## 1. Desain, Template & Aksesibilitas Tombol
- Samakan desain HTML, header/navbar, footer (`SEKATA` / `Saka Souvenir`), author box (`Yudi Abraham`), WhatsApp float, dan tombol Back-to-Top dengan artikel terbaru di folder `blog/` (`assets/css/style.min.css?v=18`, `assets/js/main.min.js`).
- Pastikan seluruh tombol CTA/WhatsApp (`.gs-button`, `.gs-button--whatsapp`, `.gs-button--primary`) di dalam `.gs-article__body`, `.gs-article__cta`, dan `.gs-article__product-rec` memiliki teks solid kontras tinggi (`#ffffff`, tidak transparan, dan tanpa garis bawah link body), **tanpa mengubah posisi atau tata letak bawaan tombol** (`.gs-article__product-rec-action`).

## 2. Struktur & Elemen Wajib pada Setiap Artikel
Setiap halaman artikel wajib memiliki seluruh elemen berikut:
- **Breadcrumbs** (`.gs-breadcrumb`: `Beranda > Blog > Judul Artikel`).
- **Meta Description** unik (minimal ~120–160 karakter).
- **Daftar Isi (TOC) kolapsibel** (`.gs-article__toc`) di mana setiap tautan `href="#..."` cocok dengan `id` bagian/`<section>` yang bersesuaian.
- **Kotak Ringkasan AEO** (`.gs-article__key-takeaway`): gunakan judul singkat **`Ringkasan`** pada `.gs-article__key-takeaway-head` (jangan gunakan judul panjang seperti *"Ringkasan Inti dan Jawaban Cepat"*).
- **Alt teks deskriptif** pada seluruh elemen `<img>`.
- **Tabel** perbandingan/ringkasan (`.gs-article__table` dalam `.gs-article__table-wrapper`), meskipun file sumber `.md` tidak menuliskan tabel secara eksplisit.
- **Daftar poin** (`<ul>` / `<ol>`): **DILARANG menggunakan garis `--`, `&mdash;`, atau `—`** sebagai pemisah label di dalam poin list (`<li>`). Gunakan format bersih seperti `<li><strong>Label.</strong> Kalimat lanjutan...</li>`.
- **Internal Link**:
  - Tautan silang antar artikel Pilar dan Cluster terkait (`Baca Juga` + kartu terkait).
  - Tautan ke halaman katalog (`/paket`, `/paket/souvenir-modern`, `/paket/souvenir-tradisional`).
  - **Minimal 2 internal link kontekstual di dalam isi artikel yang mengarah langsung ke beranda `/`** (misalnya dengan anchor `souvenir pernikahan`, `vendor souvenir pernikahan`, atau `SEKATA Souvenir Pernikahan`) untuk mengangkat beranda di pencarian Google.
- **Bagian FAQ** (`.gs-article__faq-wrap` akordeon) yang selaras 1-banding-1 dengan `FAQPage` di Schema JSON-LD.

## 3. Aturan Gambar Header & Gambar Isi
- **Foto Header / Cover (`1200x630` `.webp` dan thumbnail `400x250` `-400.webp`):**
  - Gunakan **foto generate AI baru** untuk masing-masing artikel (dari Pilar hingga Cluster terakhir).
  - **Relevansi Visual Wajib:** Prompt gambar AI untuk foto header wajib disusun agar subjek, latar, dan objek di foto **relevan langsung dengan judul artikel (`<h1>`), kata kunci utama halaman, dan `alt` teksnya**, lalu periksa hasil gambar secara visual agar cocok dengan `alt` teks sebelum dikonversi ke `.webp`.
  - **Dilarang keras menggunakan foto header yang sama** antara satu artikel dengan artikel lainnya di seluruh folder `blog/*.html`. *(Jika generator gambar terkena batas kuota sementara `HTTP 429`, gunakan sementara foto non-cover yang belum pernah dipakai sebagai header di artikel mana pun dan laporkan estimasi waktu resetnya dengan jujur untuk di-generate ulang setelah kuota pulih).*
- **Foto Isi Artikel (`.gs-article__figure`):** Boleh memakai foto bebas yang relevan dari aset lokal (`assets/images/artikel/`).

## 4. Aturan SEO, AEO, GEO, Schema JSON-LD & Open Graph 2026
- Sertakan `<script type="application/ld+json">` berformat `@graph` yang valid berisi:
  - `["Organization", "LocalBusiness"]` (`PostalAddress`, `GeoCoordinates`, `areaServed`, `parentOrganization` Saka Souvenir).
  - `WebSite` (`SearchAction`), `WebPage` (`SpeakableSpecification`), `BlogPosting`, `BreadcrumbList`, `ItemList`, `FAQPage`, serta `HowTo` bila artikel memuat langkah-langkah.
- Sertakan Open Graph 2026 (`og:title`, `og:description`, `og:image`, `article:published_time`, `article:modified_time`), Twitter Cards, serta meta tag GEO (`geo.region`, `geo.placename`, `geo.position`, `ICBM`).

## 5. Aturan Judul, Tanda Titik Dua (`:`), Tanggal & Bahasa
- **DILARANG ada tanda titik dua (`:`)** pada `<title>`, `<h1>`, `og:title`, `twitter:title`, `headline` JSON-LD, item `BreadcrumbList`, maupun judul kartu artikel.
- **Tanggal Pembuatan & Pembaruan:** Selalu gunakan tanggal hari ketika artikel dibuat (`YYYY-MM-DD` / format Indonesia `D Bulan YYYY` dan `D Bln YYYY`).
- **Kata Terlarang:** Hindari kata `murah`, `ekonomis`, dan `low budget`; ganti dengan padanan yang lebih elegan (`terjangkau`, `ramah anggaran`, `berbiaya rendah`) dengan kapitalisasi yang tetap rapi.

## 6. Anti-Bentrok / Anti-Kanibalisasi SEO & Strategi Keyword
- Sebelum membuat artikel baru, wajib audit seluruh artikel yang sudah ada di `blog/*.html` untuk mencegah bentrok SEO.
- Jika ada kemiripan/bentrok dengan artikel yang sudah ada pada **slug, `<title>`, judul artikel (`<h1>`), kata kunci utama halaman, maupun meta deskripsi**, bedakan semuanya agar tiap halaman memiliki sudut pandang dan intent pencarian yang unik.
- **Kata kunci halaman vs website:** Bedakan **kata kunci utama spesifik untuk halaman artikel itu**, namun secara keseluruhan website tetap menopang target keyword utama **`souvenir pernikahan`** menuju beranda `/` (termasuk pada `BlogPosting.about[0]` yang mengarah ke `"Souvenir Pernikahan"` di `https://souvenirpernikahan.web.id/`).
- Pastikan isi artikel (terutama kalimat pembuka/Lead, `H2` pertama, dan kesimpulan) benar-benar selaras dan relevan dengan kata kunci utama halaman yang dipilih.

## 7. Integrasi Hub & Verifikasi Sebelum Push ke GitHub
- Daftarkan artikel baru ke `blog.html` (kartu + JSON-LD `blogPost` + angka total artikel), `penulis.html` (kartu + statistik jumlah artikel), `sitemap.xml` (URL baru + update `lastmod` `/`, `/blog`, `/penulis` ke tanggal hari ini), dan `llms.txt`.
- Sebelum `git push`, selalu jalankan verifikasi akhir otomatis: cek validitas JSON-LD & XML sitemap, pastikan seluruh `<img src>` eksis dan unik untuk cover, tautan TOC `#id` valid, nol titik dua pada title/judul, nol `--`/`&mdash;` pada daftar poin, nol kata terlarang, serta hapus file skrip sementara di `scratch/` (jangan hapus `scratch/server.js`).
