'use strict';

const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { renderArticleLinks } = require('./saka-article-links.cjs');
const { escapeHtml, priceText } = require('./saka-product-editor.cjs');

const articleAuthorProfile = readFileSync(join(__dirname, 'saka-article-author.html'), 'utf8').trim();
const MAX_TEXT = 200000;
function validateText(value, field, required = false) {
  if (value === undefined && !required) return;
  if (typeof value !== 'string' || value.length > MAX_TEXT || (required && !value.trim())) throw new Error(`Field ${field} tidak valid.`);
}

function validateItem(slug, item, type) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !item || typeof item !== 'object' || Array.isArray(item)) throw new Error('Konten baru tidak valid.');
  const allowed = type === 'product' ? ['name', 'description', 'public_price', 'public_price_max', 'image'] : ['title', 'excerpt', 'content', 'image', 'meta_title', 'meta_description', 'internal_links'];
  for (const field of Object.keys(item)) if (!allowed.includes(field)) throw new Error(`Field ${field} tidak didukung.`);
  validateText(item[type === 'product' ? 'name' : 'title'], 'judul', true);
  for (const field of type === 'product' ? ['description'] : ['excerpt', 'content', 'meta_title', 'meta_description']) validateText(item[field], field, field === 'content');
  if (item.image !== undefined && (typeof item.image !== 'string' || !/^\/assets\/images\/saka\/[a-f0-9]{64}-[a-z0-9]{12}\.(?:jpg|jpeg|png|webp)$/.test(item.image))) throw new Error('Alamat foto tidak valid.');
  for (const field of ['public_price', 'public_price_max']) if (field in item && (typeof item[field] !== 'number' || !Number.isFinite(item[field]) || item[field] < 0 || item[field] > 9999999999999.99)) throw new Error('Harga tidak valid.');
  if ('public_price_max' in item && (!('public_price' in item) || item.public_price_max < item.public_price)) throw new Error('Rentang harga tidak valid.');
}

function productPrice(item) { return item.public_price === undefined ? 'Hubungi kami untuk informasi harga.' : priceText(item); }
function image(item, alt) { return item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(alt)}" loading="lazy" width="600" height="450">` : ''; }
function layout(title, description, body, metaTitle) {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(metaTitle || title)} | Souvenir Pernikahan</title>
  <meta name="description" content="${escapeHtml(description || title)}">
  <link rel="stylesheet" href="/assets/css/style.min.css?v=21">
  <style>
    body { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; }
    .saka-generated { width: 100%; max-width: 850px; margin: 3rem auto; padding: 0 1.25rem; }
    .saka-generated img { max-width: 100%; height: auto; }
    .saka-generated-content { white-space: pre-wrap; line-height: 1.8; }
    .saka-generated a:not(.gs-button):not(:where(.gs-article__author-box a)) { color: inherit; }
    .saka-generated nav { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem; font-size: 0.9rem; }
    .gs-footer { margin-top: auto; padding-top: 0; }
  </style>
</head>
<body>
  <main class="saka-generated">
    <nav aria-label="Navigasi utama">
      <a href="/">Beranda</a>
      <a href="/paket">Katalog</a>
      <a href="/blog">Blog</a>
      <a href="/kontak">Kontak</a>
    </nav>
    ${body}
  </main>
  <footer class="gs-footer">
    <div class="gs-container gs-footer__bottom">
      <span>SEKATA Souvenir Pernikahan</span>
      <a href="/kontak" class="gs-button gs-button--outline gs-button--sm">Kontak Kami</a>
    </div>
  </footer>
</body>
</html>`;
}
function productPage(slug, item) {
  const title = escapeHtml(item.name);
  const body = `<article><h1>${title}</h1>${image(item, item.name)}<p><strong>${escapeHtml(productPrice(item))}</strong></p><div class="saka-generated-content">${escapeHtml(item.description || '')}</div><p><a href="https://wa.me/6282131087971?text=${encodeURIComponent('Halo, saya tertarik dengan '+item.name+'.')}" target="_blank" rel="noopener noreferrer">Tanya via WhatsApp</a></p></article>`;
  return layout(item.name, item.description, body);
}
function articlePage(slug, item) {
  const { body, related } = renderArticleLinks(item.content, item.internal_links, 'souvenirpernikahan.web.id', escapeHtml);
  return layout(item.title, item.meta_description || item.excerpt, `
    <article>
      <h1>${escapeHtml(item.title)}</h1>
      ${image(item, item.title)}
      <div class="saka-generated-content">${body}</div>
      ${articleAuthorProfile}
      ${related}
    </article>`, item.meta_title);
}
function productSection(products) {
  if (!products.length) return '';
  return `<section class="gs-section" aria-labelledby="saka-created-products-title"><div class="gs-container"><h2 id="saka-created-products-title">Produk Terbaru</h2><div class="gs-grid-3">${products.map(([slug, item]) => `<article class="gs-card gs-card--product"><a href="/produk/${slug}">${image(item, item.name)}</a><div class="gs-card__body"><h3 class="gs-card__title"><a href="/produk/${slug}">${escapeHtml(item.name)}</a></h3><p class="gs-card__desc">${escapeHtml(item.description || '')}</p><p class="gs-card__price-note">${escapeHtml(productPrice(item))}</p><a href="/produk/${slug}">Lihat produk</a></div></article>`).join('')}</div></div></section>`;
}
function insertProductsInCatalog(html, products) {
  if (!products.length) return html;

  const opening = /<div\b[^>]*\sid=(["'])gs-paket-grid\1[^>]*>/i;
  if (!opening.test(html)) throw new Error('Grid katalog gs-paket-grid tidak ditemukan di paket.html.');

  const cards = products.slice().reverse().map(([slug, item], index) => {
    const url = '/produk/' + slug;
    const title = escapeHtml(item.name);
    const label = index === 0 ? '<span class="gs-blog-card__badge-new">Produk Terbaru</span>' : '';
    const cover = item.image ? `<a href="${url}">${image(item, item.name)}</a>` : '';
    const inquiry = encodeURIComponent('Halo, saya tertarik konsultasi ' + item.name + '.');

    return `<article class="gs-card" data-category="saka">
      <div class="gs-card__image">${cover}${label}</div>
      <div class="gs-card__body">
        <h3 class="gs-card__title"><a href="${url}">${title}</a></h3>
        <p class="gs-card__desc">${escapeHtml(item.description || '')}</p>
        <p class="gs-card__price-note"><strong>${escapeHtml(productPrice(item))}</strong></p>
        <div class="gs-card__actions">
          <a class="gs-card__btn-detail" href="${url}">Lihat Detail</a>
          <a class="gs-button gs-button--whatsapp gs-button--sm" href="https://wa.me/6282131087971?text=${inquiry}" target="_blank" rel="noopener noreferrer">Minta Penawaran</a>
        </div>
      </div>
    </article>`;
  }).join('\n');

  return html.replace(opening, tag => tag + '\n' + cards);
}
function articleSection(articles) {
  if (!articles.length) return '';
  return `<section class="gs-section" aria-labelledby="saka-created-articles-title"><div class="gs-container"><h2 id="saka-created-articles-title">Artikel Terbaru</h2><div class="gs-grid-3">${articles.map(([slug, item]) => `<article class="gs-blog-card"><a href="/blog/${slug}">${image(item, item.title)}</a><div class="gs-blog-card__body"><h3 class="gs-blog-card__title"><a href="/blog/${slug}">${escapeHtml(item.title)}</a></h3><p class="gs-blog-card__excerpt">${escapeHtml(item.excerpt || '')}</p><a href="/blog/${slug}">Baca artikel</a></div></article>`).join('')}</div></div></section>`;
}
function injectBeforeClosing(html, marker, content, file) {
  if (!content) return html;
  if (!html.includes(marker)) throw new Error(`Penanda ${marker} tidak ditemukan: ${file}`);
  return html.replace(marker, content + '\n' + marker);
}

module.exports = { validateItem, productPage, articlePage, productSection, insertProductsInCatalog, articleSection, injectBeforeClosing };
