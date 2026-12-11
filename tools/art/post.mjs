// Finishing pass for the target-scene mock: ink edges, bloom and film grain.
// In the game the same three effects are done per asset at build time (edge pass on sprites and
// tiles) and at runtime (bloom, grain, vignette), so this shows what the engine can reach.
import sharp from 'sharp';

export async function finish(png, { ink = 0.55, grain = 0.1, bloom = 0.5 } = {}) {
  const base = sharp(png).removeAlpha();
  const { data, info } = await base.clone().raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;
  const blurred = await base.clone().greyscale().blur(1.5).raw().toBuffer();

  // Sobel on the blurred luminance, so film grain and fine texture do not become outlines.
  const out = Buffer.from(data);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = -blurred[i - w - 1] - 2 * blurred[i - 1] - blurred[i + w - 1] + blurred[i - w + 1] + 2 * blurred[i + 1] + blurred[i + w + 1];
      const gy = -blurred[i - w - 1] - 2 * blurred[i - w] - blurred[i - w + 1] + blurred[i + w - 1] + 2 * blurred[i + w] + blurred[i + w + 1];
      const mag = Math.sqrt(gx * gx + gy * gy);
      const e = Math.min(1, Math.max(0, (mag - 36) / 150));
      if (e > 0) {
        const f = 1 - e * ink;
        const o = i * 3;
        out[o] = data[o] * f;
        out[o + 1] = data[o + 1] * f;
        out[o + 2] = data[o + 2] * f;
      }
    }
  }
  let img = await sharp(out, { raw: { width: w, height: h, channels: 3 } }).png().toBuffer();

  // Bloom: keep the bright parts, blur them wide, add them back.
  const glow = await sharp(img).linear(1.7, -185).blur(9).ensureAlpha(bloom).png().toBuffer();
  img = await sharp(img).composite([{ input: glow, blend: 'screen' }]).png().toBuffer();

  // Film grain.
  const noise = await sharp({ create: { width: w, height: h, channels: 3, noise: { type: 'gaussian', mean: 128, sigma: 38 } } })
    .ensureAlpha(grain).png().toBuffer();
  img = await sharp(img).composite([{ input: noise, blend: 'soft-light' }]).png().toBuffer();
  return img;
}
