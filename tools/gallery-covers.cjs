// Run from the project root with Node.js and sharp after changing a cover.
const fs = require('node:fs/promises');
const sharp = require('sharp');
global.window = {};
require('../media.js');
require('../content.js');

async function build() {
  const output = 'assets/gallery';
  await fs.mkdir(output, { recursive: true });
  const previews = {};
  for (const { id, poster } of window.PORTFOLIO) {
    const photo = sharp(poster).rotate();
    const jpg = (width, quality) => photo.clone().resize({ width, withoutEnlargement: true })
      .jpeg({ quality, mozjpeg: true }).toBuffer();
    const thumbnail = await jpg(896, 82);
    const preview = await jpg(384, 70);
    const file = output + '/' + id + '.jpg';
    await fs.writeFile(file, thumbnail);
    previews[poster] = { file, preview: 'data:image/jpeg;base64,' + preview.toString('base64') };
    console.log(id, thumbnail.length, preview.length);
  }
  const html = await fs.readFile('index.html', 'utf8');
  const tag = /(<script id="gallery-covers" type="application\/json">)[\s\S]*?(<\/script>)/;
  if (!tag.test(html)) throw Error('Missing gallery-covers block in index.html');
  await fs.writeFile('index.html', html.replace(tag, (_, start, end) =>
    start + '\n' + JSON.stringify(previews, null, 2) + '\n' + end));
}
build().catch(err => { console.error(err); process.exitCode = 1; });
