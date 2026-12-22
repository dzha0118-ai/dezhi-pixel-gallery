// Run from the project root with Node.js and sharp after changing the artwork.
const fs = require('node:fs/promises');
const sharp = require('sharp');
global.window = {};
require('../media.js');
require('../content.js');

async function build() {
  const output = 'assets/gallery';
  await fs.mkdir(output, { recursive: true });
  await fs.mkdir('assets/fast', { recursive: true });
  const campus = sharp('assets/southeast.webp');
  await campus.clone().webp({ quality: 82, effort: 6 }).toFile('assets/fast/campus.webp');
  await sharp('assets/threshold.webp').webp({ quality: 78, effort: 6 }).toFile('assets/fast/opening.webp');
  const skyline = await campus.clone().resize(288).jpeg({ quality: 62, mozjpeg: true }).toBuffer();
  await sharp('assets/collection/seu-gold-green.webp').resize(112).webp({quality:90})
    .toFile('assets/fast/seu.webp');
  // Only export images in the published catalogue, never the source folders.
  const thumbs = new Set();
  for (const item of window.PORTFOLIO) {
    for (const piece of item.collection || []) thumbs.add(piece.src || 'assets/collection/' + piece.id + '.webp');
    for (const photo of [...(item.honors || []), ...(item.photos || [])]) thumbs.add(photo.src);
  }
  for (const src of thumbs) {
    if (!/^(\.\/)?assets\/(collection|practice|honors)\/(.+)\.webp$/.test(src)) continue;
    const file = src.replace(/^(\.\/)?assets\//, 'assets/fast/').replace(/\.webp$/, '.jpg');
    await fs.mkdir(require('node:path').dirname(file), {recursive: true});
    const size = file.includes('/honors/') ? 512 : 640;
    await sharp(src).rotate().resize(size, size, {fit:'inside', withoutEnlargement:true})
      .jpeg({quality: 72, mozjpeg: true}).toFile(file);
  }
  const previews = {};
  for (const { id, poster } of window.PORTFOLIO) {
    const photo = sharp(poster).rotate();
    const jpg = (width, quality) => photo.clone().resize({ width, withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true }).toBuffer();
    const thumbnail = await jpg(640, 74);
    const preview = await jpg(288, 62);
    const file = output + '/' + id + '.jpg';
    await fs.writeFile(file, thumbnail);
    previews[poster] = { file: file + '?v=2', preview: 'data:image/jpeg;base64,' + preview.toString('base64') };
    console.log(id, thumbnail.length, preview.length);
  }
  const html = (await fs.readFile('index.html', 'utf8')).replace(
    /<style id="sky-preview">[\s\S]*?<\/style>/,
    '<style id="sky-preview">:root{--sky-preview:url(data:image/jpeg;base64,' + skyline.toString('base64') + ')}</style>');
  const tag = /(<script id="gallery-covers" type="application\/json">)[\s\S]*?(<\/script>)/;
  if (!tag.test(html)) throw Error('Missing gallery-covers block in index.html');
  await fs.writeFile('index.html', html.replace(tag, (_, start, end) =>
    start + '\n' + JSON.stringify(previews, null, 2) + '\n' + end));
}
build().catch(err => { console.error(err); process.exitCode = 1; });
