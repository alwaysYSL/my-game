// Shared helpers for the target-scene mock: paths, seeded RNG, text, plates and icons.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
export const ART = resolve(here, '../../../art');
export const OUT = join(ART, 'out');
export const SRC = join(ART, 'src');
const fontDir = join(ART, 'fonts', 'static');
export const FONT_FILES = readdirSync(fontDir).filter((f) => f.endsWith('.ttf')).map((f) => join(fontDir, f));

// Target resolution: Realme Narzo 20 in landscape.
export const W = 1600;
export const H = 720;

export function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const uri = (buf) => `data:image/png;base64,${buf.toString('base64')}`;
export const pngFile = (name) => readFileSync(join(OUT, `${name}.png`));
// Sprites are pre-downscaled (Lanczos) so resvg never has to shrink a 768px bitmap by 4x.
const cache = new Map();
export async function prepare(names, height) {
  for (const n of names) {
    cache.set(`${n}@${height}`, uri(await sharp(pngFile(n)).resize({ height, kernel: 'lanczos3' }).png().toBuffer()));
  }
}
export async function prepareBuffer(key, buf, height) {
  cache.set(`${key}@${height}`, uri(await sharp(buf).resize({ height, kernel: 'lanczos3' }).png().toBuffer()));
}
export const pngUri = (name, height) => (height ? cache.get(`${name}@${height}`) : uri(pngFile(name)));
export const f1 = (n) => Number(n).toFixed(1);

export function renderSvg(svg) {
  const r = new Resvg(svg, {
    font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: 'EB Garamond' },
    fitTo: { mode: 'original' },
  });
  return r.render().asPng();
}

export function text(x, y, str, o = {}) {
  const { font = 'Cinzel', weight = 700, size = 16, fill = '#dccda6', anchor = 'start', ls = 0, stroke, sw = 0, opacity = 1 } = o;
  const st = stroke ? ` stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"` : '';
  return `<text x="${f1(x)}" y="${f1(y)}" font-family="${font}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" text-anchor="${anchor}" fill="${fill}" opacity="${opacity}"${st}>${esc(str)}</text>`;
}

// Shared gradients and filters. Everything here is prefixed g- / f-.
export const COMMON_DEFS = `
  <linearGradient id="g-bronze" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#6a4c24"/><stop offset=".5" stop-color="#e0b765"/><stop offset="1" stop-color="#6a4c24"/>
  </linearGradient>
  <linearGradient id="g-bronze-v" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#d9b46c"/><stop offset=".5" stop-color="#8a6334"/><stop offset="1" stop-color="#4a3018"/>
  </linearGradient>
  <linearGradient id="g-plate" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#352e2f"/><stop offset=".5" stop-color="#1f1a1b"/><stop offset="1" stop-color="#0e0b0c"/>
  </linearGradient>
  <linearGradient id="g-plate-dark" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1c1718"/><stop offset="1" stop-color="#0a0809"/>
  </linearGradient>
  <linearGradient id="g-silver" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4efe4"/><stop offset=".55" stop-color="#b3adb6"/><stop offset="1" stop-color="#6c6774"/>
  </linearGradient>
  <linearGradient id="g-flame" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#d8301a"/><stop offset="1" stop-color="#ff9030"/>
  </linearGradient>
  <linearGradient id="g-red" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6e1218"/><stop offset="1" stop-color="#c8402e"/>
  </linearGradient>
  <filter id="f-blur2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2"/></filter>
  <filter id="f-blur4" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="f-blur8" x="-50%" y="-60%" width="200%" height="220%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="f-blur16" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="16"/></filter>
  <!-- hand-inked wobble: displaces edges by a low-frequency noise field -->
  <filter id="f-rough" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="f-rough-s" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="2" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.5" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <!-- stone mottling: dark and light patches, drawn over a shape with clip or mask -->
  <filter id="f-stone-d" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".03 .05" numOctaves="4" seed="17" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .02  0 0 0 0 .015  0 0 0 0 .02  0 0 0 2.6 -1.05"/>
  </filter>
  <filter id="f-stone-l" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".05 .08" numOctaves="4" seed="41" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .62  0 0 0 0 .56  0 0 0 0 .54  0 0 0 2.4 -1.25"/>
  </filter>
  <filter id="f-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="5" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 .95  0 0 0 0 .85  0 0 0 0 .75  0 0 0 1.3 -.56"/>
  </filter>
`;

/** Closed or open polyline through `pts` with each point jittered by up to `amp` (seeded). */
export function jag(pts, r, amp = 1.5, close = true) {
  return pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${f1(x + (r() - 0.5) * 2 * amp)} ${f1(y + (r() - 0.5) * 2 * amp)}`).join(' ') + (close ? ' Z' : '');
}

export function cutPath(x, y, w, h, c) {
  return `M ${f1(x + c)} ${f1(y)} H ${f1(x + w - c)} L ${f1(x + w)} ${f1(y + c)} V ${f1(y + h - c)} L ${f1(x + w - c)} ${f1(y + h)} H ${f1(x + c)} L ${f1(x)} ${f1(y + h - c)} V ${f1(y + c)} Z`;
}

// Dark metal plate with bronze trim, as used by every HUD element.
export function plate(x, y, w, h, o = {}) {
  const { cut = 8, fill = 'url(#g-plate)', trim = 'url(#g-bronze)', tw = 1.1, shadow = true, rivets = false, opacity = 1 } = o;
  const d = cutPath(x, y, w, h, cut);
  const inner = cutPath(x + 4, y + 4, w - 8, h - 8, Math.max(cut - 3, 1));
  const r = (cx, cy) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="1.1" fill="url(#g-bronze)"/>`;
  return `<g opacity="${opacity}">
    ${shadow ? `<path d="${cutPath(x + 2, y + 6, w, h, cut)}" fill="#000" opacity=".6" filter="url(#f-blur4)"/>` : ''}
    <path d="${d}" fill="${fill}"/>
    <path d="${d}" fill="none" stroke="#050408" stroke-width="1.8"/>
    <path d="${d}" fill="none" stroke="${trim}" stroke-width="${tw}"/>
    <path d="${inner}" fill="none" stroke="#050408" stroke-width=".9" opacity=".8"/>
    <path d="M ${f1(x + cut + 2)} ${f1(y + 1.6)} H ${f1(x + w - cut - 2)}" stroke="#fff" stroke-opacity=".14" stroke-width="1"/>
    ${rivets ? r(x + cut + 1, y + 7) + r(x + w - cut - 1, y + 7) + r(x + cut + 1, y + h - 7) + r(x + w - cut - 1, y + h - 7) : ''}
  </g>`;
}

// ---- icons: all drawn in a 24x24 box, placed with (x, y, size) ----
const ico = (x, y, s, body) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${(s / 24).toFixed(3)})">${body}</g>`;

export const icons = {
  flame: (x, y, s) => ico(x, y, s, `
    <path d="M12 .8 C13 6, 18.4 8.2, 19.4 14 C20.2 19.2, 16.6 23.4, 12 23.4 C7.4 23.4, 3.8 19.6, 4.8 14.6 C5.3 12, 7 10.4, 7.4 8.2 C9 9.8, 9.6 11.4, 9.6 13 C11.2 10, 12.6 5.8, 12 .8 Z" fill="url(#g-flame)" stroke="#3a0a06" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M12 22.2 C9 22.2, 7.4 19.6, 8.4 17 C9.2 15, 11 14, 11.5 11.6 C13.6 13.6, 16 16, 15.6 19 C15.3 21, 13.8 22.2, 12 22.2 Z" fill="#ffd468"/>`),
  bell: (x, y, s, c = '#cdbf9d') => ico(x, y, s, `
    <path d="M12 2.5 C12.9 2.5, 13.6 3.2, 13.6 4.1 C17.4 5, 19 8, 19 12 C19 15.2, 20.2 16.6, 21.6 18.4 H2.4 C3.8 16.6, 5 15.2, 5 12 C5 8, 6.6 5, 10.4 4.1 C10.4 3.2, 11.1 2.5, 12 2.5 Z" fill="${c}"/>
    <path d="M9.6 19.6 H14.4 C14.4 21, 13.3 22.2, 12 22.2 C10.7 22.2, 9.6 21, 9.6 19.6 Z" fill="${c}"/>`),
  hood: (x, y, s, c = '#cdbf9d') => ico(x, y, s, `
    <path d="M12 2 C17.4 2, 20.4 6.6, 19.2 12.4 C18.8 14.8, 17.6 16.8, 16.2 18 L17.4 22.4 H6.6 L7.8 18 C6.4 16.8, 5.2 14.8, 4.8 12.4 C3.6 6.6, 6.6 2, 12 2 Z" fill="${c}"/>
    <ellipse cx="13.4" cy="10.2" rx="3.4" ry="4.8" fill="#0b090e"/>`),
  skull: (x, y, s, c = '#cdbf9d') => ico(x, y, s, `
    <path d="M12 2.6 C7 2.6, 4.4 6.2, 4.4 10.4 C4.4 13, 5.8 14.8, 7.4 15.8 V19.4 H10 V17.6 H11.2 V19.4 H12.8 V17.6 H14 V19.4 H16.6 V15.8 C18.2 14.8, 19.6 13, 19.6 10.4 C19.6 6.2, 17 2.6, 12 2.6 Z" fill="${c}"/>
    <circle cx="8.9" cy="10.6" r="2.3" fill="#0b090e"/><circle cx="15.1" cy="10.6" r="2.3" fill="#0b090e"/>
    <path d="M12 12.6 L10.8 15 H13.2 Z" fill="#0b090e"/>`),
  heart: (x, y, s, c = '#c0392b') => ico(x, y, s, `
    <path d="M12 21.5 C4 15.5, 2 11.5, 2 8.4 C2 5.4, 4.4 3.4, 7 3.4 C9 3.4, 11 4.6, 12 6.4 C13 4.6, 15 3.4, 17 3.4 C19.6 3.4, 22 5.4, 22 8.4 C22 11.5, 20 15.5, 12 21.5 Z" fill="${c}"/>
    <path d="M6.5 6 C5 6.4, 4.2 7.6, 4.4 9" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none" stroke-linecap="round"/>`),
  shield: (x, y, s, c = '#aab2c0') => ico(x, y, s, `
    <path d="M12 2 L20 5 V11 C20 16.4, 16.6 20.4, 12 22 C7.4 20.4, 4 16.4, 4 11 V5 Z" fill="${c}"/>
    <path d="M12 2 L20 5 V11 C20 16.4, 16.6 20.4, 12 22 Z" fill="#000" opacity=".22"/>`),
  gear: (x, y, s, c = '#cdbf9d') => ico(x, y, s, `
    ${Array.from({ length: 8 }, (_, i) => `<rect x="10.2" y="1.6" width="3.6" height="5" rx=".8" fill="${c}" transform="rotate(${i * 45} 12 12)"/>`).join('')}
    <circle cx="12" cy="12" r="7.6" fill="${c}"/><circle cx="12" cy="12" r="3.4" fill="#15111b"/>`),
  pause: (x, y, s, c = '#dccda6') => ico(x, y, s, `<rect x="5" y="3.5" width="5" height="17" rx="1.2" fill="${c}"/><rect x="14" y="3.5" width="5" height="17" rx="1.2" fill="${c}"/>`),
  diamond: (x, y, s, c = '#cfa65e') => ico(x, y, s, `<path d="M12 2 L22 12 L12 22 L2 12 Z" fill="${c}"/>`),
};
