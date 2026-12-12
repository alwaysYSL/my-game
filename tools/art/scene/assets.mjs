// Generated-art slots. Drop an image named after a slot into art/gen/ (png, webp or jpg) and
// the scene uses it in place of the code-drawn placeholder. Nothing else has to change.
// Slot names, sizes and prompts are listed in art/gen/README.md.
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ART, uri } from './util.mjs';

export const GEN = join(ART, 'gen');
const EXT = ['png', 'webp', 'jpg', 'jpeg'];

export function genPath(slot) {
  for (const e of EXT) {
    const p = join(GEN, `${slot}.${e}`);
    if (existsSync(p)) return p;
  }
  return null;
}

const dist = (d, i, c) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);

/**
 * Raw RGBA of an image with its background removed. Images that already carry transparency
 * are returned as they are. Opaque images are keyed on the colour of their four corners when
 * that is a flat saturated colour or white, so generate sprites on one flat colour that the
 * figure does not use (pure green or magenta).
 */
async function cutout(path) {
  const { data, info } = await sharp(path).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let minA = 255;
  for (let i = 3; i < data.length; i += 4) if (data[i] < minA) minA = data[i];
  if (minA < 250) return { data, w, h };

  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((p) => [data[p * 4], data[p * 4 + 1], data[p * 4 + 2]]);
  const bg = [0, 1, 2].map((c) => corners.map((k) => k[c]).sort((a, b) => a - b)[1]);
  if (corners.some((c) => Math.hypot(c[0] - bg[0], c[1] - bg[1], c[2] - bg[2]) > 48)) {
    console.warn(`  ${path}: background is not one flat colour, used without cutting it out`);
    return { data, w, h };
  }
  // Only a saturated key colour or white is safe to remove; a dark or grey background shares
  // its colour with the figure's own shadows.
  const chroma = Math.max(...bg) - Math.min(...bg);
  if (chroma < 90 && Math.min(...bg) < 236) {
    console.warn(`  ${path}: background is neither transparent nor a flat key colour (green, magenta, white), used without cutting it out`);
    return { data, w, h };
  }
  const hi = [0, 1, 2].filter((c) => bg[c] > 128);
  const lo = [0, 1, 2].filter((c) => bg[c] <= 128);
  if (lo.length === 0) {
    // white: plain colour distance
    for (let i = 0; i < data.length; i += 4) data[i + 3] = Math.round(Math.min(1, Math.max(0, (dist(data, i, bg) - 24) / 60)) * 255);
    return { data, w, h };
  }
  // Chroma key: how far a pixel leans towards the key colour ("spill") sets its transparency,
  // and the lean is then removed, so soft edges and cast shadows end up neutral, not tinted.
  const spillOf = (px) => Math.min(...hi.map((c) => px[c])) - Math.max(...lo.map((c) => px[c]));
  const full = spillOf(bg) * 0.8;
  for (let i = 0; i < data.length; i += 4) {
    const px = [data[i], data[i + 1], data[i + 2]];
    const spill = spillOf(px);
    if (spill <= 0) continue;
    data[i + 3] = Math.round(Math.max(0, 1 - spill / full) * 255);
    for (const c of hi) data[i + c] = Math.max(0, px[c] - spill);
  }
  return { data, w, h };
}

/** Cut-out image trimmed to the box of its visible pixels. */
export async function trimmed(path) {
  const { data, w, h } = await cutout(path);
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) throw new Error(`${path} is empty after removing its background`);
  const img = sharp(data, { raw: { width: w, height: h, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 });
  return { img, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

// Board sprites live on a 256x384 canvas with the feet at y = 356, like the placeholders.
const CW = 256, CH = 384, FOOT = 356, MAXW = 250, MAXH = 336, K = 3;

/**
 * A generated board sprite, fitted onto the sprite canvas. Returns null when the slot is empty.
 * meta matches scene.mjs: figure centre x, head top y, figure height as a share of the canvas.
 */
export async function genSprite(slot) {
  const path = genPath(slot);
  if (!path) return null;
  const t = await trimmed(path);
  const s = Math.min(MAXW / t.w, MAXH / t.h);
  const fw = Math.round(t.w * s * K), fh = Math.round(t.h * s * K);
  const fig = await t.img.resize(fw, fh, { kernel: 'lanczos3' }).png().toBuffer();
  const png = await sharp({ create: { width: CW * K, height: CH * K, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: fig, left: Math.round((CW * K - fw) / 2), top: FOOT * K - fh }]).png().toBuffer();
  return { png, meta: { cx: CW / 2, top: FOOT - fh / K, frac: fh / K / CH } };
}

/** A generated image scaled to cover w x h design units (card art, backdrop). Data URI or null. */
export async function genCover(slot, w, h, k = 4) {
  const path = genPath(slot);
  if (!path) return null;
  return uri(await sharp(path).resize(Math.round(w * k), Math.round(h * k), { fit: 'cover', position: 'attention' }).png().toBuffer());
}

/** A generated cut-out (portrait, bell). Returns { href, aspect } or null. */
export async function genCutout(slot, maxPx = 900) {
  const path = genPath(slot);
  if (!path) return null;
  const t = await trimmed(path);
  const buf = await t.img.resize({ width: maxPx, height: maxPx, fit: 'inside', withoutEnlargement: true }).png().toBuffer();
  return { href: uri(buf), aspect: t.w / t.h };
}
