// Records the animation lab (anim-lab/) to an animated WebP by driving the game clock by hand,
// so the recording is frame-exact whatever the machine's speed.
//   npm run capture  ->  art/out/anim_preview.webp
// Needs a browser once:  npx playwright-core install chromium-headless-shell
import sharp from 'sharp';
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const LAB = resolve(here, '../../anim-lab');
const OUT = resolve(here, '../../art/out');
const PORT = 8765;
const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? Number(process.argv[i + 1]) : def; };
const SECONDS = arg('seconds', 14), FPS = arg('fps', 20), WIDTH = arg('width', 768), SKIP = arg('skip', 1.5);
const STILLS = process.argv.includes('--stills'); // also write a few PNG frames for inspection

const server = spawn(process.execPath, [join(LAB, 'serve.mjs')], { env: { ...process.env, PORT: String(PORT) }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok) => server.stdout.once('data', ok));
const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: { width: 1536, height: 864 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://localhost:${PORT}/index.html`);
  await page.waitForFunction(() => window.__lab?.scene?.scenes[0]?.units, null, { timeout: 30000 });
  await page.evaluate(() => { const g = window.__lab; g.loop.stop(); g.loop.smoothStep = false; window.__t = g.loop.lastTime; });

  // advance the clock in 60 Hz steps, then read the canvas back in the same task
  const advance = (ms, grab) => page.evaluate(([ms, grab]) => {
    const g = window.__lab;
    for (let left = ms; left > 0.01; left -= 1000 / 60) { window.__t += Math.min(left, 1000 / 60); g.loop.step(window.__t); }
    return grab ? g.canvas.toDataURL('image/png') : null;
  }, [ms, grab]);

  await advance(SKIP * 1000, false);
  const frames = [];
  const total = Math.round(SECONDS * FPS);
  for (let i = 0; i < total; i++) {
    const url = await advance(1000 / FPS, true);
    const png = Buffer.from(url.split(',')[1], 'base64');
    if (STILLS && i % Math.round(total / 6) === 0) { mkdirSync(join(OUT, 'anim_stills'), { recursive: true }); writeFileSync(join(OUT, 'anim_stills', `f${String(i).padStart(3, '0')}.png`), png); }
    frames.push(await sharp(png).resize({ width: WIDTH }).png().toBuffer());
  }
  if (errors.length) console.warn('page errors:\n  ' + [...new Set(errors)].slice(0, 8).join('\n  '));
  const file = join(OUT, 'anim_preview.webp');
  const info = await sharp(frames, { join: { animated: true } }).webp({ quality: 62, effort: 4, loop: 0, delay: Math.round(1000 / FPS) }).toFile(file);
  console.log(`anim_preview.webp written: ${total} frames, ${info.width}x${info.pageHeight ?? info.height}, ${(info.size / 1e6).toFixed(1)} MB`);
} finally {
  await browser.close();
  server.kill();
}
