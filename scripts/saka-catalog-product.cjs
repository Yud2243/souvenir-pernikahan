'use strict';

const { escapeHtml, priceText } = require('./saka-product-editor.cjs');

const origin = 'https://souvenirpernikahan.web.id';
const categories = {
  tradisional: { name: 'Souvenir Tradisional', path: '/paket/souvenir-tradisional', grid: 'gs-tradisional-grid' },
  modern: { name: 'Souvenir Modern', path: '/paket/souvenir-modern', grid: 'gs-modern-grid' },
};
const labels = { material: 'Bahan', size: 'Ukuran', minimum_order: 'Minimum Order', packaging: 'Kemasan', design: 'Model', color: 'Warna', customization: 'Custom' };
const eye = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/></svg>';
const bubble = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';

function categoryOf(item) {
  const value = (item.details?.category || '').toLowerCase();
  if (['tradisional', 'essential', 'souvenir tradisional'].includes(value)) return 'tradisional';
  if (['modern', 'signature', 'souvenir modern'].includes(value)) return 'modern';
  return '';
}

function whatsapp(item) {
  return 'https://wa.me/6282131087971?text=' + encodeURIComponent('Halo Sekata Souvenir, saya tertarik memesan ' + item.name + '. Mohon informasi penawaran harga dan konsultasi desain.');
}

function photo(url, alt, eager = false) {
  return '<img src="' + escapeHtml(url) + '" alt="' + escapeHtml(alt) + '" width="600" height="450" loading="' + (eager ? 'eager' : 'lazy') + '" decoding="async">';
}

function productCard(slug, item, latest) {
  const url = '/produk/' + slug;
  const title = escapeHtml(item.name);
  const details = item.details || {};
  const category = categoryOf(item);
  const cover = item.image ? '<a href="' + url + '">' + photo(item.image, details.image_alt || item.name) + '</a>' : '';
  const badgeText = details.badge || categories[category]?.name || details.category;
  const badge = badgeText ? '<span class="gs-card__badge">' + escapeHtml(badgeText) + '</span>' : '';
  const summary = details.summary || item.description;
  const excerpt = summary ? '<p class="gs-card__desc" style="display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden">' + escapeHtml(summary) + '</p>' : '';
  const price = item.public_price === undefined ? '' : '<strong style="color:var(--gs-terracotta-800,#762b16);font-size:.95rem">' + escapeHtml(priceText(item)) + '</strong>';
  const note = [price, details.customization ? escapeHtml(details.customization) : ''].filter(Boolean).join(' &bull; ');

  return '<article class="gs-card" data-category="' + category + '">'
    + '<div class="gs-card__image">' + cover + (latest ? '<span class="gs-blog-card__badge-new">Produk Terbaru</span>' : '') + '</div>'
    + '<div class="gs-card__body">' + badge + '<h3 class="gs-card__title"><a style="color:inherit;text-decoration:none" href="' + url + '">' + title + '</a></h3>'
    + excerpt + (note ? '<p class="gs-card__price-note">' + note + '</p>' : '')
    + '<div class="gs-card__actions"><a class="gs-card__btn-detail" href="' + url + '" aria-label="Lihat detail ' + title + '">' + eye + ' Lihat Detail</a>'
    + (slug.startsWith('uji-saka-') ? '' : '<a class="gs-button gs-button--whatsapp gs-button--sm" href="' + whatsapp(item) + '" target="_blank" rel="noopener noreferrer">Minta Penawaran</a>') + '</div></div></article>';
}

function productPage(slug, item, reference) {
  const details = item.details || {};
  const category = categories[categoryOf(item)];
  const categoryName = category?.name || details.category;
  const title = escapeHtml(item.name);
  const url = origin + '/produk/' + slug;
  const description = details.meta_description || (item.description || details.summary || item.name).replace(/\s+/g, ' ').slice(0, 160);
  const metaTitle = escapeHtml(details.meta_title || item.name + ' | Souvenir Pernikahan');
  const metaDescription = escapeHtml(description);
  const pictures = [item.image, ...(details.gallery || [])].filter(Boolean);
  const product = { '@type': 'Product', name: item.name, url, description };
  if (pictures.length) product.image = pictures.map(image => origin + image);
  if (categoryName) product.category = categoryName;
  if (details.material) product.material = details.material;
  if (details.color) product.color = details.color;
  product.brand = { '@type': 'Brand', name: 'SEKATA' };
  if (item.public_price !== undefined) {
    product.offers = item.public_price_max > item.public_price
      ? { '@type': 'AggregateOffer', lowPrice: item.public_price, highPrice: item.public_price_max, priceCurrency: 'IDR' }
      : { '@type': 'Offer', price: item.public_price, priceCurrency: 'IDR', url };
  }
  const trail = [['Beranda', '/'], ['Katalog Souvenir', '/paket']];
  if (categoryName) trail.push([categoryName, category?.path]);
  trail.push([item.name, '/produk/' + slug]);
  const breadcrumb = { '@type': 'BreadcrumbList', itemListElement: trail.filter(([, path]) => path).map(([name, path], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: origin + path,
  })) };
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': [product, breadcrumb] }).replace(/</g, '\\u003c');
  const head = '<title>' + metaTitle + '</title>\n'
    + '<meta name="description" content="' + metaDescription + '">\n<link rel="canonical" href="' + url + '">\n'
    + '<meta property="og:type" content="product"><meta property="og:url" content="' + url + '"><meta property="og:title" content="' + metaTitle + '"><meta property="og:description" content="' + metaDescription + '">\n'
    + (pictures.length ? '<meta property="og:image" content="' + origin + pictures[0] + '"><meta property="og:image:alt" content="' + escapeHtml(details.image_alt || item.name) + '">\n' : '')
    + '<script type="application/ld+json">' + schema + '</script>';

  const navigation = trail.slice(0, -1).map(([name, path]) => path ? '<a href="' + path + '">' + escapeHtml(name) + '</a>' : '<span>' + escapeHtml(name) + '</span>');
  navigation.push('<span class="current" aria-current="page">' + title + '</span>');
  const specifications = Object.entries(labels).filter(([key]) => details[key]?.trim()).map(([key, label]) =>
    '<li><span class="spec-label">' + label + '</span><span class="spec-val">' + escapeHtml(details[key]) + '</span></li>');
  if (item.public_price !== undefined) specifications.push('<li><span class="spec-label">Harga</span><span class="spec-val spec-price">' + escapeHtml(priceText(item)) + '</span></li>');
  const paragraphs = (item.description || '').split(/\r?\n\s*\r?\n/).filter(text => text.trim()).map(text => '<p>' + escapeHtml(text).replace(/\r?\n/g, '<br>') + '</p>').join('');
  const gallery = pictures.length ? '<div class="pdp-gallery-col"><div class="detail-gallery-card"><div class="detail-gallery-img-wrap">'
    + photo(pictures[0], details.image_alt || item.name, true) + '</div>'
    + (pictures.length > 1 ? '<ul class="gs-grid-3" aria-label="Galeri produk">' + pictures.slice(1).map((image, index) =>
      '<li><a href="' + image + '">' + photo(image, item.name + ' – foto ' + (index + 2)) + '</a></li>').join('') + '</ul>' : '')
    + '</div></div>' : '';

  const main = '<main id="main-content"><section class="product-detail-hero" style="padding-top:clamp(.75rem,1.5vw,1.25rem)" aria-label="Detail ' + title + '"><div class="gs-container">'
    + '<nav class="pdp-breadcrumb-nav" aria-label="Breadcrumb">' + navigation.join('<span class="sep">/</span>') + '</nav>'
    + '<div class="pdp-back-wrap"><a class="pdp-back-link" href="' + (category?.path || '/paket') + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg> Kembali ke Katalog Produk</a></div>'
    + (gallery ? '<div class="pdp-hero-grid">' + gallery : '<div>')
    + '<div class="pdp-content-col"><div class="detail-content-clean"><h1 class="product-main-title">' + title + '</h1>'
    + (specifications.length ? '<ul class="detail-specs-list">' + specifications.join('') + '</ul>' : '')
    + (paragraphs ? '<div class="detail-simple-desc">' + paragraphs + '</div>' : '')
    + (slug.startsWith('uji-saka-') ? '' : '<div class="detail-cta-action"><a class="btn-wa-detail" href="' + whatsapp(item) + '" target="_blank" rel="noopener noreferrer">' + bubble + ' Pesan via WhatsApp</a></div>') + '</div></div></div></div></section></main>';

  const mainPattern = /<main\b[^>]*>[\s\S]*?<\/main>/i;
  if (!mainPattern.test(reference)) throw new Error('Struktur halaman detail acuan berubah.');
  if (slug.startsWith('uji-saka-')) {
    reference = reference.replace(/<meta\b[^>]*name="robots"[^>]*>/gi, '').replace('</head>', '<meta name="robots" content="noindex,follow"></head>');
  }
  return reference
    .replace(/<meta\b[^>]*(?:name="(?:description|keywords|twitter:[^"]+)"|property="og:(?:type|url|title|description|image[^"]*)")[^>]*>\s*/gi, '')
    .replace(/<link\b[^>]*(?:rel="(?:canonical|alternate)"|as="image")[^>]*>\s*/gi, '')
    .replace(/<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi, '')
    .replace(/<title>[\s\S]*?<\/title>/i, () => slug.startsWith('uji-saka-') ? head.split('<script type="application/ld+json">')[0] : head)
    .replace(mainPattern, () => main);
}

module.exports = { categories, categoryOf, productCard, productPage };
