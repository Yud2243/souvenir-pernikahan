'use strict';
const { containsSlug } = require('./saka-product-filter.cjs');

function targetsArticle(value, slug) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const type = [].concat(value['@type'] || []);
  const candidate = type.includes('ListItem') && value.item ? value.item : value;
  if (!candidate || typeof candidate !== 'object') return false;
  const types = [].concat(candidate['@type'] || []);
  if (!types.includes('BlogPosting') && !types.includes('Article')) return false;
  return ['@id', 'url'].some(key => typeof candidate[key] === 'string' && containsSlug(candidate[key], slug));
}
function prune(value, slug) {
  if (Array.isArray(value)) return value.filter(item => !targetsArticle(item, slug)).map(item => prune(item, slug));
  if (value && typeof value === 'object') for (const key of Object.keys(value)) value[key] = prune(value[key], slug);
  return value;
}
function removeArticleFromHtml(html, slug, file) {
  let result = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script\s*>/gi, script => {
    if (!containsSlug(script, slug)) return script;
    const match = script.match(/^(<script\b[^>]*>)([\s\S]*)(<\/script\s*>)$/i);
    if (!match) throw new Error(`JSON-LD tidak dapat dibaca: ${file}`);
    let json; try { json = JSON.parse(match[2]); } catch { throw new Error(`JSON-LD tidak valid: ${file}`); }
    return match[1] + '\n' + JSON.stringify(prune(json, slug), null, 2).replace(/<\/script/gi, '<\\/script') + '\n' + match[3];
  });
  result = result.replace(/<article\b(?=[^>]*class=["'][^"']*\bgs-blog-card\b[^"']*["'])[^>]*>[\s\S]*?<\/article\s*>/gi, card => containsSlug(card, slug) ? '' : card);
  result = result.replace(/<a\b[^>]*>[\s\S]*?<\/a\s*>/gi, anchor => {
    if (!containsSlug(anchor, slug)) return anchor;
    const match = anchor.match(/^<a\b[^>]*>([\s\S]*?)<\/a\s*>$/i);
    if (!match || !/href=["'][^"']*\/blog\//i.test(anchor)) throw new Error(`Tautan artikel tidak dikenali: ${file}`);
    return match[1];
  });
  if (containsSlug(result, slug)) throw new Error(`Rujukan artikel belum dikenali: ${file}`);
  return result;
}
module.exports = { removeArticleFromHtml };
