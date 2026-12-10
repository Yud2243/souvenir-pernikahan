'use strict';

// This module only transforms strings. A build must fail rather than publish a
// partially removed product when a page uses a structure it does not recognize.
function containsSlug(value, slug) {
  return new RegExp(`(^|[^a-z0-9-])${slug}(?=$|[^a-z0-9-])`, 'i').test(value);
}

function pruneJson(value, slug) {
  if (Array.isArray(value)) {
    return value.filter(item => !targetsProduct(item, slug)).map(item => pruneJson(item, slug));
  }
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) value[key] = pruneJson(value[key], slug);
  }
  return value;
}

function targetsProduct(value, slug) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const type = [].concat(value['@type'] || []);
  const candidate = type.includes('ListItem') && value.item ? value.item : value;
  const candidateTypes = [].concat(candidate['@type'] || []);
  if (!candidateTypes.includes('Product')) return false;
  return ['@id', 'url'].some(key => typeof candidate[key] === 'string' && containsSlug(candidate[key], slug));
}

function removeProductFromHtml(html, slug, path) {
  let result = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script\s*>/gi, script => {
    if (!containsSlug(script, slug)) return script;
    const match = script.match(/^(<script\b[^>]*>)([\s\S]*)(<\/script\s*>)$/i);
    if (!match) throw new Error(`Script terstruktur tidak dapat diproses: ${path}`);
    let data;
    try { data = JSON.parse(match[2]); } catch { throw new Error(`JSON terstruktur tidak valid: ${path}`); }
    const transformed = pruneJson(data, slug);
    return match[1] + '\n' + JSON.stringify(transformed, null, 2).replace(/<\/script/gi, '<\\/script') + '\n' + match[3];
  });

  result = result.replace(/<article\b[^>]*>[\s\S]*?<\/article\s*>/gi, article => {
    if (!containsSlug(article, slug)) return article;
    if (!/class=["'][^"']*\b(?:gs-card|gs-detail-item)\b/i.test(article) || /<article\b/i.test(article.slice(8))) {
      throw new Error(`Blok produk tidak dikenali: ${path}`);
    }
    return '';
  });

  result = result.replace(/<a\b[^>]*>[\s\S]*?<\/a\s*>/gi, anchor => {
    if (!containsSlug(anchor, slug)) return anchor;
    if (!/class=["'][^"']*\b(?:related-card|gs-jump-pill)\b/i.test(anchor)) {
      throw new Error(`Tautan produk tidak dikenali: ${path}`);
    }
    return '';
  });

  if (containsSlug(result, slug)) throw new Error(`Masih ada rujukan produk yang belum dikenali: ${path}`);
  return result;
}

function removeProductFromSitemap(xml, slug, path) {
  const result = xml.replace(/<url\b[^>]*>[\s\S]*?<\/url\s*>/gi, item => containsSlug(item, slug) ? '' : item);
  if (containsSlug(result, slug)) throw new Error(`Rujukan sitemap tidak dikenali: ${path}`);
  return result;
}

module.exports = { containsSlug, removeProductFromHtml, removeProductFromSitemap };
