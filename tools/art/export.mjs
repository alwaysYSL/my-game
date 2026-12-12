// Exports the generated art in art/gen as web-sized files for the game: board sprites trimmed
// to the figure and scaled to 512 px high (the bell to 256), the backdrop at 1920x1080.
//   npm run export  ->  anim-lab/assets/*.webp
import sharp from 'sharp';
import { mkdirSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GEN, genPath, trimmed } from './scene/assets.mjs';

const DEST = resolve(dirname(fileURLToPath(import.meta.url)), '../../anim-lab/assets');
mkdirSync(DEST, { recursive: true });

const slots = [...new Set(readdirSync(GEN).filter((f) => /\.(png|webp|jpe?g)$/i.test(f)).map((f) => f.replace(/\.\w+$/, '')))];
for (const slot of slots) {
  const out = join(DEST, `${slot}.webp`);
  if (slot === 'bg_backdrop') {
    await sharp(genPath(slot)).resize(1920, 1080, { fit: 'cover' }).webp({ quality: 82 }).toFile(out);
  } else if (/^(unit|enemy|bell)_/.test(slot)) {
    const t = await trimmed(genPath(slot));
    const h = slot.startsWith('bell') ? 256 : 512;
    const info = await t.img.resize({ height: h, kernel: 'lanczos3' }).webp({ quality: 90, alphaQuality: 95 }).toFile(out);
    console.log(`${slot}.webp ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)} kB`);
  }
}
