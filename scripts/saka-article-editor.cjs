'use strict';
const { containsSlug } = require('./saka-product-filter.cjs');
const { escapeHtml } = require('./saka-product-editor.cjs');

function replaceBalancedElement(html, tag, className, replace, required = false) {
  const opening = new RegExp(`<${tag}\\b(?=[^>]*class=["'][^"']*\\b${className}\\b[^"']*["'])[^>]*>`, 'i');
  const found = opening.exec(html);
  if (!found) {
    if (required) throw new Error(`Elemen ${className} tidak ditemukan.`);
    return html;
  }
  const tokens = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  tokens.lastIndex = found.index + found[0].length;
  let depth = 1;
  let token;
  while ((token = tokens.exec(html))) {
    if (/^<\//.test(token[0])) depth--; else if (!/\/\s*>$/.test(token[0])) depth++;
    if (depth === 0) return html.slice(0, found.index) + replace(found[0], token[0]) + html.slice(tokens.lastIndex);
  }
  throw new Error(`Elemen ${className} tidak memiliki penutup.`);
}

function attr(tag, name, value) {
  const pattern = new RegExp(`(\\s${name}\\s*=\\s*)(["'])[\\s\\S]*?\\2`, 'i');
  return tag.replace(pattern, (_, prefix) => `${prefix}"${escapeHtml(value)}"`);
}

function updateJson(value, slug, edit, ownPage) {
  if (Array.isArray(value)) return value.filter(item => !(ownPage && edit.content !== undefined && item && typeof item === 'object' && [].concat(item['@type'] || []).includes('FAQPage'))).map(item => updateJson(item, slug, edit, ownPage));
  if (!value || typeof value !== 'object') return value;
  const types = [].concat(value['@type'] || []);
  const ownId = [value['@id'], value.url, typeof value.mainEntityOfPage === 'string' ? value.mainEntityOfPage : ''].filter(v => typeof v === 'string').some(v => containsSlug(v, slug));
  if ((types.includes('BlogPosting') || types.includes('Article')) && ownId) {
    if (edit.title !== undefined) value.headline = edit.title;
    if (edit.excerpt !== undefined) value.description = edit.excerpt;
    if (edit.image !== undefined) value.image = Array.isArray(value.image) ? [edit.imageUrl, ...value.image.slice(1)] : edit.imageUrl;
    if (edit.content !== undefined && 'articleBody' in value) value.articleBody = edit.content;
  }
  for (const key of Object.keys(value)) value[key] = updateJson(value[key], slug, edit, ownPage);
  return value;
}

function editArticleHtml(html, slug, edit, file, isDetail) {
  let result = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script\s*>/gi, script => {
    if (!isDetail && !containsSlug(script, slug)) return script;
    const match = script.match(/^(<script\b[^>]*>)([\s\S]*)(<\/script\s*>)$/i);
    if (!match) throw new Error(`JSON-LD tidak valid: ${file}`);
    let json; try { json = JSON.parse(match[2]); } catch { throw new Error(`JSON-LD tidak valid: ${file}`); }
    return match[1] + '\n' + JSON.stringify(updateJson(json, slug, edit, isDetail), null, 2).replace(/<\/script/gi, '<\\/script') + '\n' + match[3];
  });
  if (isDetail) {
    if (edit.title !== undefined) {
      result = replaceBalancedElement(result, 'h1', 'gs-article__title', (open, close) => open + escapeHtml(edit.title) + close, true);
      result = result.replace(/<title>[\s\S]*?<\/title>/i, () => '<title>' + escapeHtml(edit.meta_title || edit.title) + '</title>');
    } else if (edit.meta_title !== undefined) result = result.replace(/<title>[\s\S]*?<\/title>/i, () => '<title>' + escapeHtml(edit.meta_title) + '</title>');
    if (edit.content !== undefined) {
      result = replaceBalancedElement(result, 'div', 'gs-article__body', (open, close) => open + '<div style="white-space:pre-wrap">' + escapeHtml(edit.content) + '</div>' + close, true);
      result = replaceBalancedElement(result, 'nav', 'gs-article__toc', () => '');
    }
    if (edit.image !== undefined) result = result.replace(/(<div\b[^>]*class=["'][^"']*\bgs-article__cover\b[^"']*["'][^>]*>[\s\S]*?)(<img\b[^>]*>)/i, (_, a, image) => a + attr(attr(image, 'src', edit.image), 'alt', edit.title || 'Foto artikel'));
    result = result.replace(/<meta\b[^>]*>/gi, tag => {
      if ((edit.title !== undefined || edit.meta_title !== undefined) && /(?:property|name)=["'](?:og:title|twitter:title)["']/i.test(tag)) return attr(tag, 'content', edit.meta_title || edit.title);
      if ((edit.excerpt !== undefined || edit.meta_description !== undefined) && /(?:property|name)=["'](?:description|og:description|twitter:description)["']/i.test(tag)) return attr(tag, 'content', edit.meta_description ?? edit.excerpt);
      if (edit.image !== undefined && /(?:property|name)=["'](?:og:image|og:image:secure_url|twitter:image)["']/i.test(tag)) return attr(tag, 'content', edit.imageUrl);
      return tag;
    });
  }
  result = result.replace(/<article\b(?=[^>]*class=["'][^"']*\bgs-blog-card\b[^"']*["'])[^>]*>[\s\S]*?<\/article\s*>/gi, card => {
    if (!containsSlug(card, slug)) return card;
    if (edit.title !== undefined) card = card.replace(/(<h3\b[^>]*class=["'][^"']*\bgs-blog-card__title\b[^"']*["'][^>]*>\s*<a\b[^>]*>)[\s\S]*?(<\/a>\s*<\/h3>)/i, (_, a, b) => a + escapeHtml(edit.title) + b);
    if (edit.excerpt !== undefined) card = card.replace(/(<p\b[^>]*class=["'][^"']*\bgs-blog-card__excerpt\b[^"']*["'][^>]*>)[\s\S]*?(<\/p>)/i, (_, a, b) => a + escapeHtml(edit.excerpt) + b);
    if (edit.image !== undefined) card = card.replace(/<img\b[^>]*>/i, tag => attr(attr(tag, 'src', edit.image), 'alt', edit.title || 'Foto artikel'));
    return card;
  });
  return result;
}

module.exports = { editArticleHtml, replaceBalancedElement };
