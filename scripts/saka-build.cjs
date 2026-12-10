'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { containsSlug, removeProductFromHtml, removeProductFromSitemap } = require('./saka-product-filter.cjs');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'saka-dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'saka-deleted-products.json'), 'utf8'));
if (manifest.version !== 1 || !Array.isArray(manifest.slugs) || manifest.slugs.some(slug => typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))) {
  throw new Error('Daftar produk terhapus tidak valid.');
}
if (new Set(manifest.slugs).size !== manifest.slugs.length) throw new Error('Slug produk duplikat.');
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
    if (/\.(html|xml|js|json|txt|md)$/i.test(relative) && relative !== 'saka-deleted-products.json') {
      let text = contents.toString('utf8');
      for (const slug of manifest.slugs) {
        if (!containsSlug(text, slug)) continue;
        if (/\.html$/i.test(relative)) text = removeProductFromHtml(text, slug, relative);
        else if (/sitemap[^/]*\.xml$/i.test(relative)) text = removeProductFromSitemap(text, slug, relative);
        else throw new Error(`Rujukan di luar halaman yang didukung: ${relative}`);
      }
      contents = Buffer.from(text, 'utf8');
    }
    fs.writeFileSync(destination, contents);
  }
}
copy(root, output);
console.log(`Website dibuat dengan ${manifest.slugs.length} produk disembunyikan.`);
