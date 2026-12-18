---
trigger: always_on
---

# Aturan Pembuatan Halaman Artikel SEKATA Souvenir Pernikahan

Selalu ikuti seluruh aturan berikut setiap kali membuat atau memperbarui artikel blog dari file Markdown maupun brief baru di workspace ini:

## Lokasi Halaman dan Keutuhan Naskah
- Simpan halaman artikel sebagai `blog/<slug>.html`. Gunakan URL publik `/blog/<slug>` dan ikuti struktur path serta routing artikel yang sudah ada.
- Gunakan seluruh isi file artikel yang dilampirkan. Pertahankan substansi, judul, heading, daftar, tabel, angka, pertanyaan, jawaban, dan urutan isi. Terapkan hanya penyesuaian teknis yang diatur dalam panduan ini atau diminta pengguna, termasuk pemecahan paragraf, tanda baca, penyebutan sumber, dan label komponen.
- Untuk naskah yang sudah ditulis, utamakan kesetiaan terhadap sumber saat menerapkan panduan panjang, gaya, judul, dan struktur tulisan. Gunakan ringkasan, tabel, serta FAQ dari naskah jika tersedia. Tambahkan substansi atau data baru hanya atas instruksi pengguna. Ambil metadata dan label navigasi dari informasi pada sumber.

## 1. Desain, Template & Aksesibilitas Tombol
- Gunakan `blog/sendok-garpu-souvenir-pernikahan.html` sebagai acuan desain dan urutan komponen. Ikuti komponen header, navbar, sampul, daftar isi, ringkasan, kotak Baca juga, tabel, CTA, kotak penulis Yudi Abraham, kartu Artikel Terkait, footer, WhatsApp mengambang, dan Back-to-Top. Gunakan stylesheet dan skrip bersama dari template tersebut. Isi, gambar, dan tautan tetap mengikuti naskah masing-masing artikel.
- Susun bagian atas sesuai acuan. Tampilkan breadcrumb, header artikel, sampul, daftar isi, Jawaban Singkat, Ringkasan, lalu pembahasan.
- Gunakan `font-family` yang sama persis dengan template artikel. Tetapkan ukuran yang sama di mobile dan desktop, yaitu `12pt` untuk teks isi dan paragraf, `18pt` untuk `H1`, `16pt` untuk `H2`, serta `14pt` untuk `H3`.
- Ikuti spasi artikel acuan `blog/sendok-garpu-souvenir-pernikahan.html` di desktop dan mobile. Gunakan margin paragraf dan subjudul dari stylesheet bersama. Satukan satu atau dua kalimat yang membahas gagasan yang sama. Gunakan daftar poin untuk perbandingan dan langkah pemeriksaan yang dapat dibaca terpisah.
- Pastikan seluruh tombol CTA/WhatsApp (`.gs-button`, `.gs-button--whatsapp`, `.gs-button--primary`) di dalam `.gs-article__body`, `.gs-article__cta`, dan `.gs-article__product-rec` memiliki teks solid kontras tinggi (`#ffffff`, tidak transparan, dan tanpa garis bawah link body), **tanpa mengubah posisi atau tata letak bawaan tombol** (`.gs-article__product-rec-action`).
- Sertakan bagian CTA yang jelas, menonjol, rapi, dan relevan dengan artikel. Ikuti susunan template berupa heading, penjelasan singkat, dan tombol dengan label tindakan seperti **Konsultasi via WhatsApp**. Pastikan label muat di layar sempit. Perlakukan label teknis `CTA` sebagai penanda komponen saat mengonversi naskah.

## 2. Struktur & Elemen Wajib pada Setiap Artikel
Setiap halaman artikel wajib memiliki seluruh elemen berikut:
- **Breadcrumbs** (`.gs-breadcrumb`: `Beranda > Blog > Judul Artikel`).
- **Meta Title** maksimal 60 karakter dan **Meta Description** unik sepanjang 150 sampai 160 karakter, berkalimat aktif, dan memuat ajakan bertindak.
- **Jawaban Singkat (Answer Capsule)** sepanjang 20 sampai 25 kata pada pembuka setelah daftar isi, mengikuti posisi pada template artikel. Jawaban memuat kata kunci utama halaman dan bisa dipahami tanpa konteks lain.
- **Daftar Isi (TOC) kolapsibel** (`.gs-article__toc`) di mana setiap tautan `href="#..."` cocok dengan `id` bagian/`<section>` yang bersesuaian.
- **Kotak Ringkasan AEO** (`.gs-article__key-takeaway`): gunakan judul singkat **`Ringkasan`** pada `.gs-article__key-takeaway-head` (jangan gunakan judul panjang seperti *"Ringkasan Inti dan Jawaban Cepat"*). Isinya 3 sampai 5 poin singkat.
- **Alt teks deskriptif** pada seluruh elemen `<img>`.
- **Tabel** perbandingan/ringkasan (`.gs-article__table` dalam `.gs-article__table-wrapper`), meskipun file sumber `.md` tidak menuliskan tabel secara eksplisit.
- **Daftar poin.** Utamakan poin bullet (`<ul>`) untuk pernyataan pendek yang berurutan dan membahas aspek berbeda dari satu topik. Gabungkan kalimat yang menjelaskan satu aspek dalam satu poin. Pertahankan kalimat pengantar tabel sebagai paragraf. Gunakan poin juga untuk daftar di isi artikel, termasuk tahapan yang tetap dapat diikuti dari urutan poin. Gunakan daftar bernomor (`<ol>`) jika pembaca perlu merujuk nomor langkah tertentu.
- Untuk label dalam `<li>`, gunakan format seperti `<li><strong>Label.</strong> Kalimat lanjutan...</li>`. Hindari `--`, `&mdash;`, dan em dash sebagai pemisah label.
- **Internal Link**:
  - Letakkan tautan kontekstual di paragraf yang membahas halaman tujuannya. Gunakan kartu Artikel Terkait sesuai template.
  - Tempatkan **Baca juga** di akhir pembahasan `H2` kedua dan ketiga seperti pada acuan. Sesuaikan posisi dengan bagian pembahasan yang tersedia dan pilih artikel blog terbit yang berkaitan langsung. Letakkan kotak rekomendasi sebelum penutup artikel.
  - Pisahkan **Baca juga** dari paragraf dengan kotak sorotan `.gs-article__baca-juga` atau `<blockquote>` yang memakai gaya kotak tersebut. Gunakan format `Baca juga: teks tautan` tanpa tanda petik. Cetak tebal teks tautan dengan `<strong>` di dalam elemen `<a>`.
  - Gunakan jarak luar vertikal `2rem` dan jarak dalam `1.05rem 1.5rem` dari stylesheet bersama pada desktop dan mobile. Biarkan teks membungkus sesuai lebar layar.
  - Tautan ke halaman katalog (`/paket`, `/paket/souvenir-modern`, `/paket/souvenir-tradisional`).
  - **Minimal 2 internal link kontekstual di dalam isi artikel yang mengarah langsung ke beranda `/`** (misalnya dengan anchor `souvenir pernikahan`, `vendor souvenir pernikahan`, atau `SEKATA Souvenir Pernikahan`) untuk mengangkat beranda di pencarian Google.
  - Bungkus teks setiap tautan internal di dalam elemen `<article>` dengan `<strong>` di dalam `<a>`, termasuk tautan di daftar isi, tag topik, dan kartu Artikel Terkait. Pakai frasa yang konkret tentang manfaat atau isi halaman tujuan. Untuk artikel terkait, variasikan anchor dengan frasa kontekstual yang berbeda dari judul artikel.
  - Buka tautan internal yang menuju halaman lain di tab baru dengan `target="_blank" rel="noopener noreferrer"`. Gunakan `href="#id"` tanpa `target` untuk daftar isi dan tautan ke bagian di halaman artikel yang sama. Pastikan setiap fragmen cocok dengan ID bagian tujuannya.
- **Topik Terkait dan Bagikan.** Gunakan `.gs-article__tags-share` untuk menampilkan tag topik di sebelah tombol bagikan ke WhatsApp dan salin tautan. Untuk masing-masing tag, gunakan URL `/blog?q=...` dengan kata kunci yang memunculkan hasil relevan.
- **Bagian FAQ** (`.gs-article__faq-wrap` akordeon) yang selaras 1-banding-1 dengan `FAQPage` di Schema JSON-LD. Minimal 5 pertanyaan untuk Pilar dan 3 pertanyaan untuk Cluster. Pada file sumber `.md`, pertanyaan ditulis sebagai H2 biasa tanpa tulisan "FAQ" pada heading, lalu dikumpulkan menjadi akordeon saat dikonversi ke HTML.
- **Urutan penutup.** Ikuti acuan Sendok Garpu dengan urutan `Kesimpulan`, kotak CTA, `Pertanyaan yang Sering Ditanyakan` (FAQ), rekomendasi produk, profil penulis, Topik Terkait dan Bagikan, lalu Artikel Terkait. Gunakan `Pertanyaan yang Sering Ditanyakan` juga di daftar isi.
- **Identitas penulis.** Gunakan Yudi Abraham sebagai penulis pada header artikel, metadata author, Open Graph article:author, Schema BlogPosting/Article, dan indeks blog. Tampilkan label Penulis diikuti tautan tebal Yudi Abraham ke /penulis dengan class gs-article__author-link dan target="_blank" rel="noopener noreferrer". Gunakan entity Person dengan @id https://souvenirpernikahan.web.id/penulis#person, name Yudi Abraham dan url https://souvenirpernikahan.web.id/penulis. Jika jobTitle atau description disertakan, salin dari Person di halaman penulis. Pastikan setiap artikel terdaftar pada kartu halaman penulis.
- **Kotak penulis.** Gunakan markup, foto, jabatan, bio, dan tautan profil dari `scripts/saka-article-author.html` agar tampil seragam di seluruh artikel.

## 3. Aturan Gambar Header & Gambar Isi
- Wajib tampilkan **satu gambar utama dan minimal satu gambar pendukung yang relevan** di dalam artikel. Thumbnail sampul untuk kartu blog berada di luar hitungan ini.
- Beri caption atau label rata tengah dengan `text-align: center` pada setiap gambar artikel. Cantumkan nama situs dan kata kunci artikel, misalnya `SEKATA Souvenir Pernikahan | Hampers VIP Custom`. Pakai komponen caption sampul dan `<figcaption>` pada gambar pendukung.
- Isi atribut `alt` setiap `<img>` di area artikel dengan deskripsi yang sesuai dengan visual dan memuat kata kunci yang relevan secara natural.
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

## 5. Aturan Judul, Tanda Baca & Tanggal
- **DILARANG ada tanda titik dua (`:`), koma (`,`), maupun tanda hubung (`-`)** pada teks judul yang tampil, yaitu `<title>`, `<h1>`, `og:title`, `twitter:title`, `headline` JSON-LD, item `BreadcrumbList`, dan judul kartu artikel. Aturan ini tidak berlaku untuk `slug` dan URL, yang tetap memakai tanda hubung.
- Isi artikel harus bebas em dash (`—`), termasuk bentuk HTML `&mdash;`. Saat mengonversi naskah, ganti dengan koma, titik, atau tanda baca lain yang sesuai sambil menjaga makna kalimat.
- Judul Pilar tidak boleh selalu berpola "kata kunci + Panduan/Cara". Variasikan pola judul agar tidak seragam dengan artikel lain.
- **Tanggal Pembuatan & Pembaruan.** Gunakan tanggal pembuatan untuk publikasi pertama dan catat tanggal perubahan saat artikel direvisi. Sinkronkan tanggal yang tampil dan metadata.

## 6. Anti-Bentrok / Anti-Kanibalisasi SEO & Strategi Keyword
- Sebelum membuat artikel baru, wajib audit seluruh artikel yang sudah ada di `blog/*.html` untuk mencegah bentrok SEO.
- Jika ada kemiripan/bentrok dengan artikel yang sudah ada pada **slug, `<title>`, judul artikel (`<h1>`), kata kunci utama halaman, maupun meta deskripsi**, bedakan semuanya agar tiap halaman memiliki sudut pandang dan intent pencarian yang unik.
- **Kata kunci halaman vs website:** Bedakan **kata kunci utama spesifik untuk halaman artikel itu**, namun secara keseluruhan website tetap menopang target keyword utama **`souvenir pernikahan`** menuju beranda `/` (termasuk pada `BlogPosting.about[0]` yang mengarah ke `"Souvenir Pernikahan"` di `https://souvenirpernikahan.web.id/`).
- Pastikan isi artikel (terutama kalimat pembuka/Lead, `H2` pertama, dan kesimpulan) benar-benar selaras dan relevan dengan kata kunci utama halaman yang dipilih.
- Artikel Pilar dan ketiga Cluster-nya tidak boleh berebut kata kunci utama yang sama. Tiap Cluster memegang satu sub-topik berbeda dan menautkan kembali ke Pilar.

## 7. Integrasi Hub & Verifikasi Sebelum Push ke GitHub
- Daftarkan artikel baru ke `blog.html` (kartu + JSON-LD `blogPost` + angka total artikel), `penulis.html` (kartu + statistik jumlah artikel), `sitemap.xml` (URL baru + update `lastmod` `/`, `/blog`, `/penulis` ke tanggal hari ini), dan `llms.txt`.
- Sebelum `git push`, selalu jalankan verifikasi akhir otomatis: cek validitas JSON-LD & XML sitemap, pastikan seluruh `<img src>` eksis dan unik untuk cover, tautan TOC `#id` valid, nol titik dua pada title/judul, nol `--`/`&mdash;` pada daftar poin, serta hapus file skrip sementara di `scratch/` (jangan hapus `scratch/server.js`).
- Periksa tampilan di HP dan desktop, termasuk ukuran font, jarak baris dan paragraf, posisi kotak Baca juga, caption rata tengah, dan alt gambar. Uji daftar isi, FAQ, tautan tab baru, WhatsApp, dan salin tautan.
- Setelah halaman artikel selesai dan semua verifikasi lokal lulus, langsung commit dan push perubahan artikel beserta aset dan indeksnya. Setelah deployment berhasil, cek halaman publik dan kartu artikel di Blog serta Penulis.

## 8. Aturan Isi, Panjang & Gaya Penulisan
- **Panjang isi artikel Pilar dan Cluster** adalah **800 sampai 1.200 kata**, dihitung dari `<h1>` sampai `Kesimpulan` dengan mengecualikan metadata.
- **Struktur jawaban lebih dulu.** Bagian isi dimulai dengan Jawaban Singkat, lalu `Ringkasan`, lalu pembahasan. Dalam brief yang perlu dikembangkan, buka setiap `H2` dengan jawaban yang jelas dan bisa dipahami tanpa konteks tambahan.
- **Heading berbentuk pertanyaan:** minimal 40 persen `H2`/`H3` ditulis sebagai pertanyaan natural yang realistis diketik atau diucapkan pengguna.
- **Kepadatan data:** Pilar memuat minimal 2 data spesifik dan Cluster minimal 1 data spesifik, masing-masing dengan sumber dan periode. Letakkan data terpenting di 30 persen pertama artikel.
- **Dilarang mengarang data.** Bila ada dokumen referensi, angka, harga, dan klaim spesifik hanya boleh berasal dari referensi tersebut. Gunakan formulasi aman seperti "umumnya" atau "dapat bervariasi" bila data tidak tersedia, dan hindari klaim berlebihan seperti "terbaik mutlak" atau "dijamin".
- **Gaya penulisan.** Susun **satu kalimat per paragraf**, dengan maksimum **dua kalimat** jika masih membahas gagasan yang sama. Saat memecah paragraf dari naskah, pertahankan kalimat dan urutannya. Gunakan bahasa eksplisit, variasikan istilah, dan hindari pengulangan berlebihan, keyword stuffing, serta paragraf pengisi.
- **Karakter:** tanpa emoji, ikon, simbol dekoratif, en dash, maupun em dash pada isi artikel. Pada file Markdown sumber, gunakan karakter ASCII saja.
- **Penyebutan sumber kutipan.** Tulis sumber, media, atau instansi yang dikutip dengan frasa netral seperti `berdasarkan sumber di Indonesia` atau `menurut laporan industri terkait` pada teks artikel. Pertahankan keterangan sumber dan periode data sebagai teks biasa di artikel.
- Gunakan catatan `Sumber` atau daftar referensi terpisah di naskah sebagai bahan verifikasi saat menyiapkan artikel. Masukkan hanya tautan rujukan yang relevan sebagai bagian dari pembahasan.
- **Tujuan tautan artikel.** Tautan editorial di dalam artikel dan kotak Baca juga hanya mengarah ke halaman yang tersedia di `souvenirpernikahan.web.id`. Tampilkan rujukan luar sebagai teks biasa. Tombol dan tautan WhatsApp untuk konsultasi atau berbagi tetap bisa digunakan.
