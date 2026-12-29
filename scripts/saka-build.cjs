'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { containsSlug, removeProductFromHtml, removeProductFromSitemap } = require('./saka-product-filter.cjs');
const { editProductHtml } = require('./saka-product-editor.cjs');
const { validateItem, productPage, articlePage, insertProductsInCatalog, articleSection, injectBeforeClosing } = require('./saka-created-content.cjs');
const { categories, categoryOf } = require('./saka-catalog-product.cjs');
const { editArticleHtml } = require('./saka-article-editor.cjs');
const { removeArticleFromHtml } = require('./saka-article-filter.cjs');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'saka-dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'saka-deleted-products.json'), 'utf8'));
if (manifest.version !== 1 || !Array.isArray(manifest.slugs) || manifest.slugs.some(slug => typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
  throw new Error('Daftar produk terhapus tidak valid.');
}
if (new Set(manifest.slugs).size !== manifest.slugs.length) throw new Error('Slug produk duplikat.');
const edits = JSON.parse(fs.readFileSync(path.join(root, 'saka-product-edits.json'), 'utf8'));
if (edits.version !== 1 || !edits.products || typeof edits.products !== 'object' || Array.isArray(edits.products)) throw new Error('Daftar edit produk tidak valid.');
const created = JSON.parse(fs.readFileSync(path.join(root, 'saka-created-content.json'), 'utf8'));
for (const [slug, edit] of Object.entries(edits.products)) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !edit || typeof edit !== 'object' || Array.isArray(edit)) throw new Error('Edit produk tidak valid.');
  for (const key of Object.keys(edit)) if (!['name', 'description', 'public_price', 'public_price_max', 'image', ...(created.products[slug] ? ['details'] : [])].includes(key)) throw new Error(`Field tidak didukung: ${key}`);
  for (const field of ['name', 'description']) if (field in edit && (typeof edit[field] !== 'string' || edit[field].length > 10000)) throw new Error(`Field ${field} tidak valid.`);
  for (const field of ['public_price', 'public_price_max']) if (field in edit && (typeof edit[field] !== 'number' || !Number.isFinite(edit[field]) || edit[field] < 0 || edit[field] > 9999999999999.99)) throw new Error(`Field ${field} tidak valid.`);
  if ('public_price_max' in edit && (!('public_price' in edit) || edit.public_price_max < edit.public_price)) throw new Error('Rentang harga tidak valid.');
  if ('image' in edit && (typeof edit.image !== 'string' || !/^\/assets\/images\/saka\/[a-f0-9]{64}-[a-z0-9]{12}\.(?:jpg|jpeg|png|webp)$/.test(edit.image) || !fs.existsSync(path.join(root, edit.image.slice(1))))) throw new Error('Foto produk tidak valid atau tidak ditemukan.');
}
if (fs.existsSync(output)) throw new Error('Folder output sudah ada. Gunakan build yang bersih.');
const articleEdits = JSON.parse(fs.readFileSync(path.join(root, 'saka-article-edits.json'), 'utf8'));
const deletedArticles = JSON.parse(fs.readFileSync(path.join(root, 'saka-deleted-articles.json'), 'utf8'));
if (deletedArticles.version !== 1 || !Array.isArray(deletedArticles.slugs) || deletedArticles.slugs.some(slug => typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) || new Set(deletedArticles.slugs).size !== deletedArticles.slugs.length) throw new Error('Daftar artikel terhapus tidak valid.');
if (articleEdits.version !== 1 || !articleEdits.articles || typeof articleEdits.articles !== 'object' || Array.isArray(articleEdits.articles)) throw new Error('Daftar edit artikel tidak valid.');
for (const [slug, edit] of Object.entries(articleEdits.articles)) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !edit || typeof edit !== 'object' || Array.isArray(edit)) throw new Error('Edit artikel tidak valid.');
  for (const [key, value] of Object.entries(edit)) {
    if (key === 'internal_links' && Array.isArray(value)) continue;
    if (!['title', 'excerpt', 'content', 'meta_title', 'meta_description', 'image'].includes(key) || typeof value !== 'string' || value.length > 200000) throw new Error(`Field artikel ${key} tidak valid.`);
    if (key === 'image' && (!/^\/assets\/images\/saka\/[a-f0-9]{64}-[a-z0-9]{12}\.(?:jpg|jpeg|png|webp)$/.test(value) || !fs.existsSync(path.join(root, value.slice(1))))) throw new Error('Foto artikel tidak valid.');
  }
}
if (created.version !== 1 || !created.products || typeof created.products !== 'object' || Array.isArray(created.products) || !created.articles || typeof created.articles !== 'object' || Array.isArray(created.articles)) throw new Error('Daftar konten baru tidak valid.');
for (const [type, items] of [['product', created.products], ['article', created.articles]]) {
  for (const [slug, item] of Object.entries(items)) {
    validateItem(slug, item, type);
    if (item.image && !fs.existsSync(path.join(root, item.image.slice(1)))) throw new Error(`Foto tidak ditemukan: ${slug}`);
    const folder = type === 'product' ? 'produk' : 'blog';
    if (fs.existsSync(path.join(root, folder, slug + '.html'))) throw new Error(`Konten baru berbenturan dengan halaman lama: ${slug}`);
  }
}

const exclude = new Set(['.git', '.agents', '.vercel', 'node_modules', 'saka-dist', 'scripts', 'api', 'scratch', 'perbaikan', 'konten', 'seo']);
function copy(directory, target) {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (exclude.has(entry.name) || entry.name.startsWith('.env') || entry.name.endsWith('.md')) continue;
    const input = path.join(directory, entry.name);
    const destination = path.join(target, entry.name);
    const relative = path.relative(root, input).split(path.sep).join('/');
    if (['saka-deleted-products.json', 'saka-product-edits.json', 'saka-created-content.json', 'saka-article-edits.json', 'saka-deleted-articles.json'].includes(relative)) continue;
    if (entry.isSymbolicLink()) throw new Error(`Tautan simbolik tidak didukung: ${relative}`);
    if (entry.isDirectory()) { copy(input, destination); continue; }
    if (!entry.isFile()) continue;
    if (manifest.slugs.some(slug => relative === `produk/${slug}.html`)) continue;
    if (deletedArticles.slugs.some(slug => relative === `blog/${slug}.html`)) continue;
    let contents = fs.readFileSync(input);
    if (/\.(html|xml|js|json|txt|md)$/i.test(relative)) {
      let text = contents.toString('utf8');
      for (const slug of manifest.slugs) {
        if (!containsSlug(text, slug)) continue;
        if (/\.html$/i.test(relative)) text = removeProductFromHtml(text, slug, relative);
        else if (/sitemap[^/]*\.xml$/i.test(relative)) text = removeProductFromSitemap(text, slug, relative);
        else throw new Error(`Rujukan di luar halaman yang didukung: ${relative}`);
      }
      for (const slug of deletedArticles.slugs) {
        if (!containsSlug(text, slug)) continue;
        if (/\.html$/i.test(relative)) text = removeArticleFromHtml(text, slug, relative);
        else if (/sitemap[^/]*\.xml$/i.test(relative)) text = removeProductFromSitemap(text, slug, relative);
        else if (relative === 'llms.txt') text = text.split(/(?<=\n)/).filter(line => !new RegExp(`/blog/${slug}(?=$|[^a-z0-9-])`, 'i').test(line)).join('');
        else throw new Error(`Rujukan artikel di luar halaman yang didukung: ${relative}`);
      }
      if (/\.html$/i.test(relative)) {
        for (const [slug, edit] of Object.entries(edits.products)) {
          if (manifest.slugs.includes(slug)) continue;
          const isDetail = relative === `produk/${slug}.html`;
          if (!isDetail && !containsSlug(text, slug)) continue;
          text = editProductHtml(text, slug, { ...edit, ...(edit.image ? { imageUrl: 'https://souvenirpernikahan.web.id' + edit.image } : {}) }, relative, isDetail);
        }
        for (const [slug, edit] of Object.entries(articleEdits.articles)) {
          if (deletedArticles.slugs.includes(slug)) continue;
          const isDetail = relative === `blog/${slug}.html`;
          if (!isDetail && !containsSlug(text, slug)) continue;
          text = editArticleHtml(text, slug, { ...edit, ...(edit.image ? { imageUrl: 'https://souvenirpernikahan.web.id' + edit.image } : {}) }, relative, isDetail);
        }
      }
      contents = Buffer.from(text, 'utf8');
    }
    fs.writeFileSync(destination, contents);
  }
}
copy(root, output);
const products = Object.entries(created.products).filter(([slug]) => !manifest.slugs.includes(slug)).map(([slug, item]) => {
  const overrides = edits.products[slug] || {};
  const effective = { ...item, ...overrides, ...(overrides.details ? { details: { ...item.details, ...overrides.details } } : {}) };
  if ('public_price' in overrides && !('public_price_max' in overrides)) delete effective.public_price_max;
  validateItem(slug, effective, 'product');
  return [slug, effective];
}).reverse().sort((a, b) => (Date.parse(b[1].published_at) || 0) - (Date.parse(a[1].published_at) || 0));
const articles = Object.entries(created.articles).filter(([slug]) => !deletedArticles.slugs.includes(slug)).map(([slug, item]) => {
  const effective = { ...item, ...(articleEdits.articles[slug] || {}) };
  validateItem(slug, effective, 'article');
  return [slug, effective];
});
const reference = fs.readFileSync(path.join(root, 'produk/kipas-lipat-batik-tulis-kayu-jati.html'), 'utf8');
for (const [slug, item] of products) {
  for (const image of item.details?.gallery || []) {
    if (!fs.existsSync(path.join(root, image.slice(1)))) throw new Error('Foto galeri tidak ditemukan: ' + slug);
  }
  fs.writeFileSync(path.join(output, 'produk', slug + '.html'), productPage(slug, item, reference));
}
for (const [slug, item] of articles) fs.writeFileSync(path.join(output, 'blog', slug + '.html'), articlePage(slug, item));
function addSections(file, sections) {
  const target = path.join(output, file);
  const html = fs.readFileSync(target, 'utf8');
  fs.writeFileSync(target, injectBeforeClosing(html, '</main>', sections, file));
}
addSections('index.html', articleSection(articles));
const catalogPath = path.join(output, 'paket.html');
const catalog = fs.readFileSync(catalogPath, 'utf8');
fs.writeFileSync(catalogPath, insertProductsInCatalog(catalog, products));
for (const [category, { path: listing, grid }] of Object.entries(categories)) {
  const selected = products.filter(([, item]) => categoryOf(item) === category);
  if (!selected.length) continue;
  const categoryPath = path.join(output, listing.slice(1) + '.html');
  const html = fs.readFileSync(categoryPath, 'utf8');
  fs.writeFileSync(categoryPath, insertProductsInCatalog(html, selected, grid, products[0][0]));
}
addSections('blog.html', articleSection(articles));
const sitemapPath = path.join(output, 'sitemap.xml');
const additions = products.filter(([slug]) => !slug.startsWith("uji-saka-")).map(([slug]) => `<url><loc>https://souvenirpernikahan.web.id/produk/${slug}</loc></url>`)
  .concat(articles.map(([slug]) => `<url><loc>https://souvenirpernikahan.web.id/blog/${slug}</loc></url>`)).join('\n');
if (additions) fs.writeFileSync(sitemapPath, injectBeforeClosing(fs.readFileSync(sitemapPath, 'utf8'), '</urlset>', additions, 'sitemap.xml'));
console.log(`Website dibuat dengan ${manifest.slugs.length} produk disembunyikan.`);
