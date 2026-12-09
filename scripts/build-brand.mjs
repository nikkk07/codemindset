/**
 * Builds every brand asset from the two master images in docs/brand/source/:
 *   codemindset-mark.png       the glossy code-bracket mark
 *   codemindset-logo-full.png  mark + "CodeMindset" + "Think in Algorithm"
 * Outputs (committed, so builds don't run this):
 *   public/brand/codemindset-mark.png|webp   header and footer mark
 *   public/brand/codemindset-logo-full.png|webp  full logo
 *   public/brand/codemindset-logo-512.png    square logo for structured data (Google ≥112 px)
 *   app/icon.png, app/apple-icon.png, app/favicon.ico   browser and home-screen icons
 *   public/og/default.png                    1200×630 social sharing image
 * Re-run only when the logo changes:  npm run brand
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = (...p) => path.join(root, ...p);
const src = (f) => out('docs', 'brand', 'source', f);

/** The masters carry faint near-invisible specks (alpha 1–11) across the background: remove them, then trim. */
async function clean(file) {
  const { data, info } = await sharp(src(file))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  for (let i = 3; i < data.length; i += 4) if (data[i] < 12) data[i] = 0;
  return sharp(data, { raw: info }).png().trim({ threshold: 1 }).toBuffer();
}

const mark = await clean('codemindset-mark.png');
const full = await clean('codemindset-logo-full.png');

/** The mark centred on a square canvas, with padding as a share of the side. */
async function square(size, { pad = 0.12, bg = { r: 0, g: 0, b: 0, alpha: 0 } } = {}) {
  const inner = Math.round(size * (1 - pad * 2));
  const m = await sharp(mark).resize(inner, inner, { fit: 'inside' }).toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: m, gravity: 'center' }])
    .png();
}
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

const brand = out('public', 'brand');
await sharp(mark)
  .resize({ height: 160 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(brand, 'codemindset-mark.png'));
await sharp(mark)
  .resize({ height: 160 })
  .webp({ quality: 90 })
  .toFile(path.join(brand, 'codemindset-mark.webp'));
await sharp(full)
  .resize({ width: 1200 })
  .png({ compressionLevel: 9 })
  .toFile(path.join(brand, 'codemindset-logo-full.png'));
await sharp(full)
  .resize({ width: 1200 })
  .webp({ quality: 90 })
  .toFile(path.join(brand, 'codemindset-logo-full.webp'));
await (
  await square(512, { pad: 0.1, bg: WHITE })
).toFile(path.join(brand, 'codemindset-logo-512.png'));

await (
  await square(192, { pad: 0.04 })
)
  .png({ compressionLevel: 9, palette: false })
  .toFile(out('app', 'icon.png'));
await (await square(180, { pad: 0.16, bg: WHITE })).toFile(out('app', 'apple-icon.png'));

// favicon.ico with 16, 32 and 48 px PNGs (tighter padding: small sizes need every pixel).
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map(async (s) => (await square(s, { pad: 0.02 })).toBuffer()));
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = 6 + 16 * sizes.length;
const dir = Buffer.concat(
  pngs.map((png, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(sizes[i] % 256, 0);
    e.writeUInt8(sizes[i] % 256, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += png.length;
    return e;
  }),
);
await fs.writeFile(out('app', 'favicon.ico'), Buffer.concat([header, dir, ...pngs]));

// Social sharing image: the full logo, centred, with a brand band (no fonts needed).
const logo = await sharp(full).resize({ width: 960 }).toBuffer();
const band = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#4c1d95"/></linearGradient></defs><rect width="1200" height="630" fill="#ffffff"/><rect y="590" width="1200" height="40" fill="url(#g)"/></svg>',
);
await sharp(band)
  .composite([
    { input: logo, top: Math.round((590 - (await sharp(logo).metadata()).height) / 2), left: 120 },
  ])
  .png({ compressionLevel: 9 })
  .toFile(out('public', 'og', 'default.png'));

console.log('Brand assets written from docs/brand/source/.');
