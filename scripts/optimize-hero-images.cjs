/**
 * Hero image optimisation (idempotent). Run from the repo root with the backend's sharp:
 *   node scripts/optimize-hero-images.cjs            (report only)
 *   node scripts/optimize-hero-images.cjs --write    (generate variants + patch components)
 *
 * For every desktop hero <img src="/….webp"> in src/components/*HeroVisual*.tsx, Hero.tsx and
 * ProfileVisual.tsx that is ≥ 1000 px wide:
 *  - writes a 768 px "-768.webp" variant next to it (quality 78),
 *  - re-encodes the original at quality 74 when that saves ≥ 20 % (decorative "blob" layers),
 *  - adds srcSet="/x-768.webp 768w, /x.webp 1024w" + sizes to the <img>, so 1× desktop screens
 *    download the smaller file. Mobile keeps its dedicated "-m.webp" <source>.
 */
const fs = require('fs');
const path = require('path');
const sharp = require(path.join(__dirname, '..', 'backend', 'node_modules', 'sharp'));
sharp.cache(false); // Windows: libvips keeps source files open otherwise (EBUSY/UNKNOWN on rewrite)

const ROOT = path.join(__dirname, '..');
const WRITE = process.argv.includes('--write');
const SIZES = '(min-width: 1280px) 560px, (min-width: 641px) 45vw, 100vw';

const componentFiles = fs
  .readdirSync(path.join(ROOT, 'src/components'))
  .filter((f) => /HeroVisual\.tsx$|^Hero\.tsx$|^ProfileVisual\.tsx$|^LaptopVisual\.tsx$/.test(f))
  .map((f) => path.join(ROOT, 'src/components', f));

(async () => {
  const done = new Map();
  for (const file of componentFiles) {
    let src = fs.readFileSync(file, 'utf8');
    let changed = false;
    // <img (whitespace) src="/x.webp" … not already carrying a srcSet
    const re = /<img(\s+)src="(\/[^"]+?)(\.webp)"(?![^>]*srcSet)/g;
    // Desktop <source> without a media query (LaptopVisual): <source srcSet="/x.webp" type=…>
    const reSource = /<source(\s+)srcSet="(\/[^" ,]+?)(\.webp)"(\s+)type="image\/webp"/g;
    for (const m of [...src.matchAll(reSource)]) {
      const url = m[2] + m[3];
      if (/-m\.webp$|-768\.webp$/.test(url)) continue;
      const abs = path.join(ROOT, 'public', url);
      if (!fs.existsSync(abs)) continue;
      const meta = await sharp(fs.readFileSync(abs)).metadata();
      if (!meta.width || meta.width < 1000) continue;
      const variantUrl = `${m[2]}-768.webp`;
      if (WRITE && !fs.existsSync(path.join(ROOT, 'public', variantUrl))) {
        await sharp(fs.readFileSync(abs)).resize({ width: 768 }).webp({ quality: 78, effort: 6 }).toFile(path.join(ROOT, 'public', variantUrl));
      }
      done.set(url, variantUrl);
      src = src.replace(m[0], `<source${m[1]}srcSet="${variantUrl} 768w, ${url} ${meta.width}w"${m[1]}sizes="${SIZES}"${m[4]}type="image/webp"`);
      changed = true;
      console.log(`${url} (desktop <source>) -> 768w`);
    }
    const matches = [...src.matchAll(re)];
    for (const m of matches) {
      const url = m[2] + m[3];
      if (/-m\.webp$|-768\.webp$/.test(url)) continue;
      const abs = path.join(ROOT, 'public', url);
      if (!fs.existsSync(abs)) continue;
      const meta = await sharp(fs.readFileSync(abs)).metadata();
      if (!meta.width || meta.width < 1000) continue;
      const variantUrl = `${m[2]}-768.webp`;
      const variantAbs = path.join(ROOT, 'public', variantUrl);
      if (!done.has(url)) {
        const before = fs.statSync(abs).size;
        let note = '';
        if (WRITE) {
          if (!fs.existsSync(variantAbs)) {
            await sharp(fs.readFileSync(abs)).resize({ width: 768 }).webp({ quality: 78, effort: 6 }).toFile(variantAbs);
          }
          const recompressed = await sharp(fs.readFileSync(abs)).webp({ quality: 74, effort: 6 }).toBuffer();
          if (recompressed.length < before * 0.8) {
            fs.writeFileSync(abs, recompressed);
            note = ` recompressed ${Math.round(before / 1024)}→${Math.round(recompressed.length / 1024)} KB`;
          }
        }
        const vSize = fs.existsSync(variantAbs) ? Math.round(fs.statSync(variantAbs).size / 1024) : '?';
        console.log(`${url} ${meta.width}x${meta.height} ${Math.round(before / 1024)} KB -> 768w ${vSize} KB${note}`);
        done.set(url, variantUrl);
      }
      const replacement = `<img${m[1]}src="${url}"${m[1]}srcSet="${variantUrl} 768w, ${url} ${meta.width}w"${m[1]}sizes="${SIZES}"`;
      src = src.replace(m[0], replacement);
      changed = true;
    }
    if (changed && WRITE) fs.writeFileSync(file, src);
    if (changed) console.log(`  patched ${path.relative(ROOT, file)}`);
  }
  // Machine-readable map for the build-time preload generator (scripts/seoPlugin.ts).
  if (WRITE) {
    const out = Object.fromEntries([...done].map(([u, v]) => [u, v]));
    fs.writeFileSync(path.join(ROOT, 'scripts', 'hero-image-variants.json'), JSON.stringify(out, null, 2) + '\n');
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
