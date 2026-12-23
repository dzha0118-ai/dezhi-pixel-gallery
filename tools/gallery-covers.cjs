// Run from the project root after changing the template, scripts, styles or artwork.
const fs = require('node:fs/promises');
const sharp = require('sharp');
const dataURL = (buffer, type = 'webp') => 'data:image/' + type + ';base64,' + buffer.toString('base64');
async function inlineScripts(paths) {
  const parts = await Promise.all(paths.map(path => fs.readFile(path, 'utf8')));
  return parts.join('\n;\n').replace(/<\/script/gi, '<\\/script');
}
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
  const scene = await sharp('assets/threshold.webp').resize(1024).webp({quality:67, effort:6}).toBuffer();
  const firstSky = await campus.clone().resize(288).webp({quality:58}).toBuffer();
  const skyline = await campus.clone().webp({quality:68, effort:6}).toBuffer();
  await sharp('assets/collection/seu-gold-green.webp').resize(112).webp({quality:90})
    .toFile('assets/fast/seu.webp');
  // Only export images in the published catalogue, never the source folders.
  const thumbs = new Set();
  const embedded = {};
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
    embedded[src] = dataURL(await sharp(src).rotate().resize(144,144,{fit:'inside'}).webp({quality:52,effort:6}).toBuffer());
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
  // The first response carries everything needed to enter and browse. Large
  // prints and video streams stay separate to avoid blocking the opening.
  const figure = dataURL(await sharp('assets/dezhi.webp').webp({quality:90}).toBuffer());
  // The display subset is also the homepage wordmark. Embed it in the first
  // response so both the local file and web versions use the same lettering.
  const arcPath = 'fonts/arc-pixel-display.woff2';
  const arc = await fs.readFile(arcPath);
  const styles = (await fs.readFile('style.css','utf8')).replace('./'+arcPath,
    'data:font/woff2;base64,'+arc.toString('base64'));
  const fields = {
    icon: dataURL(await sharp('assets/dezhi.webp').resize({height:64}).webp().toBuffer()),
    figure,
    steps: dataURL(await sharp('assets/steps.webp').webp({quality:84}).toBuffer()),
    seu: dataURL(await fs.readFile('assets/fast/seu.webp')),
    zust: dataURL(await fs.readFile('assets/collection/zust.webp')),
    opening: dataURL(scene),
    campus: dataURL(skyline),
    styles: styles + '\n' + (await fs.readFile('exhibition.css','utf8')) +
      '\n.sky,.panorama{--campus:url(' + dataURL(firstSky) + ')}.figure,.sprite{--portrait:url(' + figure + ')}',
    covers: JSON.stringify(previews),
    thumbs: JSON.stringify(embedded),
    hero: await inlineScripts(['tools/hero.js','opening.js']),
    app: await inlineScripts(['media.js','content.js','gallery.js','exhibits.js','dusk.js','voyage.js','main.js'])
  };
  const template = await fs.readFile('tools/page.html', 'utf8');
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!fields[key]) throw Error('Missing page field ' + key);
    return fields[key];
  }).replace(/[ \t]+$/gm,'');
  await fs.writeFile('index.html', html);
  console.log('Page bytes',Buffer.byteLength(html),'gzip',require('node:zlib').gzipSync(html).length);
}
build().catch(err => { console.error(err); process.exitCode = 1; });
