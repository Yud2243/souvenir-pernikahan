'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { containsSlug, removeProductFromHtml, removeProductFromSitemap } = require('./saka-product-filter.cjs');
const { editProductHtml } = require('./saka-product-editor.cjs');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'saka-dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'saka-deleted-products.json'), 'utf8'));
if (manifest.version !== 1 || !Array.isArray(manifest.slugs) || manifest.slugs.some(slug => typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
  throw new Error('Daftar produk terhapus tidak valid.');
}
if (new Set(manifest.slugs).size !== manifest.slugs.length) throw new Error('Slug produk duplikat.');
const edits = JSON.parse(fs.readFileSync(path.join(root, 'saka-product-edits.json'), 'utf8'));
if (edits.version !== 1 || !edits.products || typeof edits.products !== 'object' || Array.isArray(edits.products)) throw new Error('Daftar edit produk tidak valid.');
for (const [slug, edit] of Object.entries(edits.products)) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !edit || typeof edit !== 'object' || Array.isArray(edit)) throw new Error('Edit produk tidak valid.');
  for (const key of Object.keys(edit)) if (!['name', 'description', 'public_price', 'public_price_max', 'image'].includes(key)) throw new Error(`Field tidak didukung: ${key}`);
  for (const field of ['name', 'description']) if (field in edit && (typeof edit[field] !== 'string' || edit[field].length > 10000)) throw new Error(`Field ${field} tidak valid.`);
  for (const field of ['public_price', 'public_price_max']) if (field in edit && (typeof edit[field] !== 'number' || !Number.isFinite(edit[field]) || edit[field] < 0 || edit[field] > 9999999999999.99)) throw new Error(`Field ${field} tidak valid.`);
  if ('public_price_max' in edit && (!('public_price' in edit) || edit.public_price_max < edit.public_price)) throw new Error('Rentang harga tidak valid.');
  if ('image' in edit && (typeof edit.image !== 'string' || !/^\/assets\/images\/saka\/[a-f0-9]{64}-[a-z0-9]{12}\.(?:jpg|jpeg|png|webp)$/.test(edit.image) || !fs.existsSync(path.join(root, edit.image.slice(1))))) throw new Error('Foto produk tidak valid atau tidak ditemukan.');
}
if (fs.existsSync(output)) throw new Error('Folder output sudah ada. Gunakan build yang bersih.');

const exclude = new Set(['.git', '.agents', '.vercel', 'node_modules', 'saka-dist', 'scripts', 'api']);
function copy(directory, target) {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (exclude.has(entry.name) || entry.name.startsWith('.env')) continue;
    const input = path.join(directory, entry.name);
    const destination = path.join(target, entry.name);
    const relative = path.relative(root, input).split(path.sep).join('/');
    if (entry.isSymbolicLink()) throw new Error(`Tautan simbolik tidak didukung: ${relative}`);
    if (entry.isDirectory()) { copy(input, destination); continue; }
    if (!entry.isFile()) continue;
    if (manifest.slugs.some(slug => relative === `produk/${slug}.html`)) continue;
    let contents = fs.readFileSync(input);
    if (/\.(html|xml|js|json|txt|md)$/i.test(relative) && !['saka-deleted-products.json', 'saka-product-edits.json'].includes(relative)) {
      let text = contents.toString('utf8');
      for (const slug of manifest.slugs) {
        if (!containsSlug(text, slug)) continue;
        if (/\.html$/i.test(relative)) text = removeProductFromHtml(text, slug, relative);
        else if (/sitemap[^/]*\.xml$/i.test(relative)) text = removeProductFromSitemap(text, slug, relative);
        else throw new Error(`Rujukan di luar halaman yang didukung: ${relative}`);
      }
      if (/\.html$/i.test(relative)) {
        for (const [slug, edit] of Object.entries(edits.products)) {
          if (manifest.slugs.includes(slug)) continue;
          const isDetail = relative === `produk/${slug}.html`;
          if (!isDetail && !containsSlug(text, slug)) continue;
          text = editProductHtml(text, slug, { ...edit, ...(edit.image ? { imageUrl: 'https://souvenirpernikahan.web.id' + edit.image } : {}) }, relative, isDetail);
        }
      }
      contents = Buffer.from(text, 'utf8');
    }
    fs.writeFileSync(destination, contents);
  }
}
copy(root, output);
console.log(`Website dibuat dengan ${manifest.slugs.length} produk disembunyikan.`);
