'use strict';

// Edits only known product components. Unknown structures abort the build.
const { containsSlug } = require('./saka-product-filter.cjs');
const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function replaceClassText(html, tag, className, value) {
  const pattern = new RegExp(`(<${tag}\\b[^>]*class=["'][^"']*\\b${className}\\b[^"']*["'][^>]*>)[\\s\\S]*?(</${tag}\\s*>)`, 'gi');
  return html.replace(pattern, (_, open, close) => open + escapeHtml(value) + close);
}

function setAttribute(tag, attribute, value) {
  const pattern = new RegExp(`(\\s${attribute}\\s*=\\s*)(["'])[\\s\\S]*?\\2`, 'i');
  return tag.replace(pattern, (_, prefix) => `${prefix}"${escapeHtml(value)}"`);
}

function setImage(html, image, name) {
  return html.replace(/<img\b[^>]*>/i, tag => {
    let result = setAttribute(tag, 'src', image);
    if (name) result = setAttribute(result, 'alt', name);
    return result;
  });
}

function updateWhatsApp(html, name) {
  const message = 'Halo, saya tertarik dengan ' + name + '.';
  return html.replace(/<a\b[^>]*>/gi, tag => {
    const match = tag.match(/href=["']https:\/\/wa\.me\/(\d+)(?:\?[^"']*)?["']/i);
    return match ? setAttribute(tag, 'href', `https://wa.me/${match[1]}?text=${encodeURIComponent(message)}`) : tag;
  });
}

function updateJson(value, slug, edit) {
  if (Array.isArray(value)) return value.map(item => updateJson(item, slug, edit));
  if (!value || typeof value !== 'object') return value;
  const types = [].concat(value['@type'] || []);
  const ownId = [value['@id'], value.url].filter(v => typeof v === 'string').some(v => containsSlug(v, slug));
  if (types.includes('Product') && ownId) {
    if (edit.name !== undefined) value.name = edit.name;
    if (edit.description !== undefined) value.description = edit.description;
    if (edit.image !== undefined) value.image = Array.isArray(value.image) ? [edit.imageUrl, ...value.image.slice(1)] : edit.imageUrl;
    if (edit.public_price !== undefined && value.offers && typeof value.offers === 'object') {
      if (value.offers['@type'] === 'AggregateOffer') {
        value.offers.lowPrice = String(edit.public_price);
        value.offers.highPrice = String(edit.public_price_max ?? edit.public_price);
      } else {
        value.offers.price = String(edit.public_price);
      }
    }
  }
  if (types.includes('BreadcrumbList') && ownId && edit.name !== undefined && Array.isArray(value.itemListElement)) {
    for (const item of value.itemListElement) {
      if (typeof item.item === 'string' && containsSlug(item.item, slug)) item.name = edit.name;
    }
  }
  if (types.includes('FAQPage') && ownId && edit.oldPrice && edit.public_price !== undefined) {
    const replaceAnswer = item => {
      if (!item || typeof item !== 'object') return;
      if (typeof item.text === 'string') item.text = item.text.split(edit.oldPrice).join(priceText(edit));
      for (const val of Object.values(item)) if (typeof val === 'object') replaceAnswer(val);
    };
    replaceAnswer(value);
  }
  for (const key of Object.keys(value)) value[key] = updateJson(value[key], slug, edit);
  return value;
}

function priceText(edit) {
  const fmt = n => 'Rp ' + Number(n).toLocaleString('id-ID', { maximumFractionDigits: 2 });
  return fmt(edit.public_price) + (edit.public_price_max != null && edit.public_price_max !== edit.public_price ? ' - ' + fmt(edit.public_price_max) : '');
}

function updateCard(block, edit) {
  let result = block;
  if (edit.name !== undefined) {
    result = result.replace(/<article\b[^>]*>/i, tag => setAttribute(tag, 'data-product-title', edit.name));
    result = result.replace(/<article\b[^>]*>/i, tag => setAttribute(tag, 'data-product-wa', 'Halo, saya tertarik dengan ' + edit.name + '.'));
    result = result.replace(/(<h3\b[^>]*class=["'][^"']*\bgs-card__title\b[^"']*["'][^>]*>\s*<a\b[^>]*>)[\s\S]*?(<\/a>\s*<\/h3>)/i, (_, a, b) => a + escapeHtml(edit.name) + b);
    result = replaceClassText(result, 'h2', 'gs-detail-title', edit.name);
    result = replaceClassText(result, 'div', 'rel-title', edit.name);
    result = updateWhatsApp(result, edit.name);
  }
  if (edit.description !== undefined) {
    result = result.replace(/<article\b[^>]*>/i, tag => setAttribute(tag, 'data-product-desc', edit.description));
    result = replaceClassText(result, 'p', 'gs-card__desc', edit.description);
    result = replaceClassText(result, 'p', 'gs-detail-lead', edit.description);
  }
  if (edit.image !== undefined) {
    result = result.replace(/<article\b[^>]*>/i, tag => setAttribute(tag, 'data-product-image', edit.image));
    result = setImage(result, edit.image, edit.name);
  }
  if (edit.public_price !== undefined) {
    const price = escapeHtml(priceText(edit));
    result = result.replace(/(<p\b[^>]*class=["'][^"']*\bgs-card__price-note\b[^"']*["'][^>]*>\s*<strong\b[^>]*>)[\s\S]*?(<\/strong>)/i, (_, a, b) => a + price + b);
    result = replaceClassText(result, 'span', 'rel-price', priceText(edit));
    result = result.replace(/(<span\b[^>]*title=["']Estimasi Kisaran Harga["'][^>]*>[\s\S]*?<strong>Estimasi:<\/strong>)[\s\S]*?(<\/span>)/i, (_, a, b) => a + ' ' + price + b);
  }
  return result;
}

function editProductHtml(html, slug, edit, path, isDetail) {
  if (isDetail && edit.public_price !== undefined) {
    const old = html.match(/<span\b[^>]*class=["'][^"']*\bspec-price\b[^"']*["'][^>]*>\s*([^<]+?)\s*<\/span>/i);
    if (!old) throw new Error(`Harga awal tidak ditemukan: ${path}`);
    edit = { ...edit, oldPrice: old[1].trim() };
  }
  let result = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script\s*>/gi, script => {
    if (!containsSlug(script, slug)) return script;
    const match = script.match(/^(<script\b[^>]*>)([\s\S]*)(<\/script\s*>)$/i);
    if (!match) throw new Error(`JSON-LD tidak dapat dibaca: ${path}`);
    let json; try { json = JSON.parse(match[2]); } catch { throw new Error(`JSON-LD tidak valid: ${path}`); }
    return match[1] + '\n' + JSON.stringify(updateJson(json, slug, edit), null, 2).replace(/<\/script/gi, '<\\/script') + '\n' + match[3];
  });
  if (isDetail) {
    if (edit.name !== undefined) {
      result = replaceClassText(result, 'h1', 'product-main-title', edit.name);
      result = result.replace(/<title>[\s\S]*?<\/title>/i, () => '<title>' + escapeHtml(edit.name) + ' | Souvenir Pernikahan</title>');
      result = result.replace(/(<nav\b[^>]*class=["'][^"']*\bpdp-breadcrumb-nav\b[^"']*["'][^>]*>[\s\S]*?<span\b[^>]*class=["']current["'][^>]*>)[\s\S]*?(<\/span>)/i, (_, a, b) => a + escapeHtml(edit.name) + b);
      result = result.replace(/<a\b[^>]*class=["'][^"']*\bbtn-wa-detail\b[^"']*["'][^>]*>/gi, tag => updateWhatsApp(tag, edit.name));
    }
    if (edit.description !== undefined) result = result.replace(/(<div\b[^>]*class=["'][^"']*\bdetail-simple-desc\b[^"']*["'][^>]*>)[\s\S]*?(<\/div>)/i, (_, a, b) => a + '<p>' + escapeHtml(edit.description).replace(/\n/g, '<br>') + '</p>' + b);
    if (edit.public_price !== undefined) {
      result = replaceClassText(result, 'span', 'spec-price', priceText(edit));
      result = result.replace(/<p\b[^>]*class=["'][^"']*\bpdp-faq-a\b[^"']*["'][^>]*>[\s\S]*?<\/p>/gi, block => block.split(edit.oldPrice).join(escapeHtml(priceText(edit))));
    }
    if (edit.image !== undefined) result = result.replace(/<img\b[^>]*id=["']pdp-main-img["'][^>]*>/i, tag => setImage(tag, edit.image, edit.name));
    result = result.replace(/<meta\b[^>]*>/gi, tag => {
      if (edit.name !== undefined && /(?:property|name)=["'](?:og:title|twitter:title|og:image:alt)["']/i.test(tag)) return setAttribute(tag, 'content', edit.name);
      if (edit.description !== undefined && /(?:property|name)=["'](?:description|og:description|twitter:description)["']/i.test(tag)) return setAttribute(tag, 'content', edit.description);
      if (edit.image !== undefined && /(?:property|name)=["'](?:og:image|twitter:image)["']/i.test(tag)) return setAttribute(tag, 'content', edit.imageUrl);
      return tag;
    });
  }
  result = result.replace(/<article\b[^>]*>[\s\S]*?<\/article\s*>/gi, article => containsSlug(article, slug) && /<article\b[^>]*class=["'][^"']*\b(?:gs-card|gs-detail-item)\b/i.test(article) ? updateCard(article, edit) : article);
  result = result.replace(/<a\b[^>]*class=["'][^"']*\brelated-card\b[^"']*["'][^>]*>[\s\S]*?<\/a\s*>/gi, anchor => containsSlug(anchor, slug) ? updateCard(anchor, edit) : anchor);
  if (edit.name !== undefined) result = result.replace(/<a\b[^>]*class=["'][^"']*\bgs-jump-pill\b[^"']*["'][^>]*>[\s\S]*?<\/a\s*>/gi, anchor => containsSlug(anchor, slug) ? anchor.replace(/^(<a\b[^>]*>)[\s\S]*?(<\/a\s*>)$/i, (_, a, b) => a + escapeHtml(edit.name) + b) : anchor);
  return result;
}

module.exports = { editProductHtml, escapeHtml, priceText };
