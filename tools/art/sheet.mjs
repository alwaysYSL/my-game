// Review sheets: the sample assets at 2x, and every character sprite side by side.
//   node sheet.mjs  ->  art/out/sheet_closeup.png, art/out/sheet_sprites.png
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, renderSvg, pngUri, esc } from './scene/util.mjs';

const label = (x, y, str, o = {}) =>
  `<text x="${x}" y="${y}" font-family="EB Garamond" font-weight="500" font-size="${o.size ?? 26}" fill="${o.fill ?? '#c9bb98'}" text-anchor="${o.anchor ?? 'start'}">${esc(str)}</text>`;
const bg = (w, h) => `<defs><linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2431"/><stop offset="1" stop-color="#17121c"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#sbg)"/>`;

// ---- close-up of the four sample assets
{
  const SW = 1480, SH = 1060;
  const patch = [0, 1].flatMap((r) => [0, 1].map((c) => `<use href="#t" x="${600 + c * 264}" y="${660 + r * 184}"/>`)).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
    ${bg(SW, SH)}
    <defs><image id="t" width="264" height="184" href="${pngUri('tile_crypt_stone')}"/></defs>
    <image x="40" y="60" width="512" height="768" href="${pngUri('unit_cinder_acolyte')}"/>
    <image x="600" y="60" width="360" height="500" href="${pngUri('card_cinder_acolyte')}"/>
    <image x="1020" y="60" width="400" height="520" href="${pngUri('bell_last_bell')}"/>
    ${patch}
    ${label(40, 880, 'Unit: Cinder Acolyte')}
    ${label(600, 598, 'Kartu')}
    ${label(1020, 618, 'Bell (Last Bell)')}
    ${label(1150, 760, 'Tile, ditata 2×2')}
    ${label(1150, 794, 'untuk melihat sambungannya')}
  </svg>`;
  writeFileSync(join(OUT, 'sheet_closeup.png'), renderSvg(svg));
  console.log('sheet_closeup.png written');
}

// ---- every character sprite (units face right, enemies face left)
{
  const cells = [
    ['unit_cinder_acolyte', 'Cinder Acolyte'], ['unit_penitent_thrall', 'Penitent Thrall'],
    ['unit_plague_arbalester', 'Plague Arbalester'], ['unit_iron_inquisitor', 'Iron Inquisitor'],
    ['unit_hollow_bellringer', 'Hollow Bellringer'], ['enemy_ash_hound', 'Ash Hound (musuh)'],
    ['enemy_crypt_brute', 'Crypt Brute (musuh)'], ['enemy_blood_herald', 'Blood Herald (musuh elite)'],
  ];
  const CW = 370, CH = 540, SW = CW * 4, SH = CH * 2;
  const body = cells.map(([n, title], i) => {
    const x = (i % 4) * CW, y = Math.floor(i / 4) * CH;
    return `<image x="${x + 35}" y="${y + 10}" width="300" height="450" href="${pngUri(n)}"/>${label(x + CW / 2, y + 500, title, { anchor: 'middle', size: 24 })}`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${bg(SW, SH)}${body}</svg>`;
  writeFileSync(join(OUT, 'sheet_sprites.png'), renderSvg(svg));
  console.log('sheet_sprites.png written');
}
