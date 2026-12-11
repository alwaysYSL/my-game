// Composes the rendered assets into a mock board at the phone's landscape resolution (1600x720)
// so the art can be judged in context. Run `npm run render` first.
//
//   node preview.mjs   ->  art/out/preview_scene.png

import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(resolve(here, '../../art'), 'out');
const fontDir = join(resolve(here, '../../art'), 'fonts', 'static');
const fontFiles = readdirSync(fontDir).filter((f) => f.endsWith('.ttf')).map((f) => join(fontDir, f));

const png = (name) => `data:image/png;base64,${readFileSync(join(outDir, `${name}.png`)).toString('base64')}`;

function rng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const W = 1600, H = 720;
const COLS = 8, ROWS = 5, TW = 112, TH = 76, X0 = 330, Y0 = 108;
const boardBottom = Y0 + ROWS * TH;

// Display sizes (px) of each asset on the phone screen
const UNIT = { w: 106.7, h: 160, feetFrac: 356 / 384, cxFrac: 118 / 256, lanternX: 220 / 256, lanternY: 90 / 384 };
const BELL = { w: 108, h: 140 };
const CARD = { w: 140, h: 194 };

function skyline(seed, baseY, minH, maxH, fill, opacity) {
  const r = rng(seed);
  let x = -20;
  let d = '';
  while (x < W + 40) {
    const w = 26 + r() * 46;
    const h = minH + r() * (maxH - minH);
    const kind = r();
    if (kind < 0.5) {
      d += `M ${x} ${baseY} V ${baseY - h * 0.55} L ${x + w / 2} ${baseY - h} L ${x + w} ${baseY - h * 0.55} V ${baseY} Z `;
    } else if (kind < 0.8) {
      const t = baseY - h * 0.7;
      const b = baseY - h * 0.78;
      d += `M ${x} ${baseY} V ${t} H ${x + w * 0.2} V ${b} H ${x + w * 0.4} V ${t} H ${x + w * 0.6} V ${b} H ${x + w * 0.8} V ${t} H ${x + w} V ${baseY} Z `;
    } else {
      d += `M ${x + w * 0.35} ${baseY} V ${baseY - h * 0.6} L ${x + w * 0.5} ${baseY - h * 1.15} L ${x + w * 0.65} ${baseY - h * 0.6} V ${baseY} Z `;
    }
    x += w * (0.7 + r() * 0.5);
  }
  return `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
}

const rand = rng(11);
const parts = [];

// ---- tiles
const tiles = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const x = X0 + c * TW;
    const y = Y0 + r * TH;
    const shade = (rand() * 0.2).toFixed(3);
    tiles.push(`<use href="#tile" x="${x}" y="${y}"/>`);
    tiles.push(`<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#000" opacity="${shade}"/>`);
    if ((r + c) % 2 === 0) tiles.push(`<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#fff" opacity=".035"/>`);
  }
}

// ---- units (drawn row by row, back to front)
const placements = [ { r: 0, c: 2 }, { r: 2, c: 1 }, { r: 4, c: 3 } ];
const units = placements.map(({ r, c }) => {
  const cx = X0 + c * TW + TW / 2;
  const feetY = Y0 + r * TH + TH - 14;
  const left = cx - UNIT.w * UNIT.cxFrac;
  const top = feetY - UNIT.h * UNIT.feetFrac;
  const lx = left + UNIT.w * UNIT.lanternX;
  const ly = top + UNIT.h * UNIT.lanternY;
  return `
    <ellipse cx="${cx + 34}" cy="${feetY - 2}" rx="70" ry="15" fill="#ff8a30" opacity=".16" filter="url(#blur6)"/>
    <use href="#unit" x="${left}" y="${top}"/>
    <circle cx="${lx}" cy="${ly}" r="96" fill="url(#lanternGlow)"/>`;
}).join('\n');

// ---- bells
const bells = [0, 2, 4].map((r) => {
  const cy = Y0 + r * TH + TH / 2;
  return `<use href="#bell" x="${196}" y="${cy - BELL.h / 2}"/>`;
}).join('\n');

// ---- drifting embers
const embers = Array.from({ length: 34 }, () => {
  const x = 300 + rand() * 900;
  const y = 70 + rand() * 440;
  const r = 0.8 + rand() * 1.6;
  const o = (0.25 + rand() * 0.65).toFixed(2);
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#ffbb66" opacity="${o}"/>`;
}).join('');

// ---- parapet along the back of the board
let crenels = '';
for (let x = X0 - 6; x < X0 + COLS * TW + 6; x += 28) {
  crenels += `<rect x="${x}" y="${Y0 - 30}" width="16" height="14" fill="#0f0b13"/>`;
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a1218"/>
      <stop offset=".45" stop-color="#150d16"/>
      <stop offset="1" stop-color="#08060a"/>
    </linearGradient>
    <radialGradient id="moon" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#c4382e"/>
      <stop offset=".75" stop-color="#9a2326"/>
      <stop offset="1" stop-color="#9a2326" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#c0342c" stop-opacity=".5"/>
      <stop offset="1" stop-color="#c0342c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lanternGlow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffb050" stop-opacity=".5"/>
      <stop offset=".4" stop-color="#ff8a30" stop-opacity=".16"/>
      <stop offset="1" stop-color="#ff7a20" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shroud" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#050307" stop-opacity="0"/>
      <stop offset=".12" stop-color="#050307" stop-opacity=".35"/>
      <stop offset="1" stop-color="#050307" stop-opacity=".7"/>
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0c090f"/>
      <stop offset="1" stop-color="#1c1620"/>
    </linearGradient>
    <linearGradient id="tray" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#17121b"/>
      <stop offset="1" stop-color="#07050a"/>
    </linearGradient>
    <linearGradient id="trim" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#5c4122" stop-opacity="0"/>
      <stop offset=".5" stop-color="#c9a05a"/>
      <stop offset="1" stop-color="#5c4122" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".45"/>
      <stop offset=".6" stop-color="#000" stop-opacity=".08"/>
      <stop offset="1" stop-color="#000" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vignette" cx=".5" cy=".5" r=".75">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".6"/>
    </radialGradient>
    <linearGradient id="fadeX" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".25" stop-color="#fff"/>
      <stop offset=".85" stop-color="#fff"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <mask id="fogMask"><rect x="${X0 + 3 * TW}" y="${Y0 - 40}" width="${5 * TW + 120}" height="${ROWS * TH + 80}" fill="url(#fadeX)"/></mask>
    <filter id="blur6" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
    <filter id="blur3" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="fog" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".005 .014" numOctaves="4" seed="9" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .6  0 0 0 0 .54  0 0 0 0 .64  0 0 0 1.5 -.55"/>
    </filter>
    <image id="tile" width="${TW}" height="${TH}" href="${png('tile_crypt_stone')}"/>
    <image id="unit" width="${UNIT.w}" height="${UNIT.h}" href="${png('unit_cinder_acolyte')}"/>
    <image id="bell" width="${BELL.w}" height="${BELL.h}" href="${png('bell_last_bell')}"/>
    <image id="card" width="${CARD.w}" height="${CARD.h}" href="${png('card_cinder_acolyte')}"/>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#bg)"/>

  <!-- sky: blood moon and skyline -->
  <circle cx="1210" cy="118" r="190" fill="url(#moonGlow)"/>
  <circle cx="1210" cy="118" r="58" fill="url(#moon)"/>
  ${skyline(5, 300, 70, 190, '#1d1221', 0.85)}
  ${skyline(9, 330, 50, 150, '#0e0911', 0.95)}

  <!-- wall on the home side, parapet behind the board -->
  <rect x="150" y="${Y0 - 18}" width="184" height="${ROWS * TH + 36}" fill="url(#wall)"/>
  <g stroke="#05040a" stroke-width="1.4" opacity=".6">
    ${Array.from({ length: 7 }, (_, i) => `<path d="M 150 ${Y0 + i * 58} H 334"/>`).join('')}
  </g>
  <rect x="332" y="${Y0 - 18}" width="3" height="${ROWS * TH + 36}" fill="#05040a"/>
  ${crenels}
  <rect x="${X0 - 6}" y="${Y0 - 16}" width="${COLS * TW + 12}" height="16" fill="#0f0b13"/>

  <!-- board -->
  ${tiles.join('\n  ')}
  <rect x="${X0}" y="${Y0}" width="${COLS * TW}" height="${ROWS * TH}" fill="url(#floorShade)"/>
  <rect x="${X0}" y="${Y0 + 2 * TH}" width="${COLS * TW}" height="${TH}" fill="#ff7a20" opacity=".05"/>

  ${bells}
  ${units}

  <!-- Shroud of Darkness: columns 5-8 -->
  <rect x="${X0 + 4 * TW}" y="${Y0}" width="${4 * TW}" height="${ROWS * TH}" fill="url(#shroud)"/>
  <rect x="${X0 + 3 * TW}" y="${Y0 - 40}" width="${5 * TW + 120}" height="${ROWS * TH + 80}" filter="url(#fog)" opacity=".55" mask="url(#fogMask)"/>

  ${embers}

  <!-- hand tray with the card -->
  <rect x="0" y="${boardBottom + 22}" width="${W}" height="${H - boardBottom - 22}" fill="url(#tray)"/>
  <rect x="0" y="${boardBottom + 22}" width="${W}" height="2" fill="url(#trim)"/>
  <ellipse cx="${60 + CARD.w / 2}" cy="${H - 6}" rx="${CARD.w / 2 + 10}" ry="10" fill="#000" opacity=".6" filter="url(#blur3)"/>
  ${[1, 2, 3, 4].map((i) => {
    const x = 60 + i * (CARD.w + 16);
    const y = boardBottom + 34;
    return `<g opacity=".7">
      <rect x="${x}" y="${y}" width="${CARD.w}" height="${CARD.h}" rx="9" fill="#14101a" stroke="#06050a" stroke-width="1.5"/>
      <rect x="${x + 4}" y="${y + 4}" width="${CARD.w - 8}" height="${CARD.h - 8}" rx="6.5" fill="none" stroke="#c9a05a" stroke-width="1" opacity=".35"/>
      <path d="M ${x + CARD.w / 2} ${y + CARD.h / 2 + 22} C ${x + CARD.w / 2 - 17} ${y + CARD.h / 2 + 8}, ${x + CARD.w / 2 - 16} ${y + CARD.h / 2 - 12}, ${x + CARD.w / 2} ${y + CARD.h / 2 - 34} C ${x + CARD.w / 2 + 11} ${y + CARD.h / 2 - 14}, ${x + CARD.w / 2 + 22} ${y + CARD.h / 2 - 6}, ${x + CARD.w / 2 + 18} ${y + CARD.h / 2 + 8} C ${x + CARD.w / 2 + 15} ${y + CARD.h / 2 + 18}, ${x + CARD.w / 2 + 8} ${y + CARD.h / 2 + 22}, ${x + CARD.w / 2} ${y + CARD.h / 2 + 22} Z" fill="#c9a05a" opacity=".16"/>
    </g>`;
  }).join('\n  ')}
  <use href="#card" x="60" y="${boardBottom + 34}"/>

  <rect width="${W}" height="${H}" fill="url(#vignette)"/>
</svg>`;

const resvg = new Resvg(svg, {
  font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'EB Garamond' },
  fitTo: { mode: 'original' },
});
const out = join(outDir, 'preview_scene.png');
writeFileSync(out, resvg.render().asPng());
console.log(`preview_scene.png written (${W}x${H})`);

// ---------------------------------------------------------------------------
// Close-up sheet: the four sample assets at 2x on a neutral dark backdrop,
// so the detail can be judged without the scene around it.
//   -> art/out/sheet_closeup.png
// ---------------------------------------------------------------------------
{
  const SW = 1480, SH = 1060;
  const label = (x, y, text) =>
    `<text x="${x}" y="${y}" font-family="EB Garamond" font-weight="500" font-size="26" fill="#c9bb98">${text}</text>`;
  const patch = [0, 1].flatMap((r) => [0, 1].map((c) => `<use href="#t" x="${600 + c * 264}" y="${660 + r * 184}"/>`)).join('');
  const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
    <defs>
      <linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2b2431"/>
        <stop offset="1" stop-color="#17121c"/>
      </linearGradient>
      <image id="t" width="264" height="184" href="${png('tile_crypt_stone')}"/>
    </defs>
    <rect width="${SW}" height="${SH}" fill="url(#sbg)"/>
    <image x="40" y="60" width="512" height="768" href="${png('unit_cinder_acolyte')}"/>
    <image x="600" y="60" width="360" height="500" href="${png('card_cinder_acolyte')}"/>
    <image x="1020" y="60" width="400" height="520" href="${png('bell_last_bell')}"/>
    ${patch}
    ${label(40, 880, 'Unit: Cinder Acolyte')}
    ${label(600, 598, 'Kartu')}
    ${label(1020, 618, 'Bell (Last Bell)')}
    ${label(1150, 760, 'Tile, ditata 2×2')}
    ${label(1150, 794, 'untuk melihat sambungannya')}
  </svg>`;
  const r = new Resvg(sheet, {
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'EB Garamond' },
    fitTo: { mode: 'original' },
  });
  writeFileSync(join(outDir, 'sheet_closeup.png'), r.render().asPng());
  console.log(`sheet_closeup.png written (${SW}x${SH})`);
}
