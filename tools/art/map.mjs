// Feasibility map: the v4 scene with every region coloured by how it gets produced.
//   green  = built in code and already follows the reference
//   yellow = built in code, structure matches, detail/texture still below the reference
//   red    = needs generated art (Nano Banana 3); placeholder here
//   node map.mjs  ->  art/out/target_scene_v4_map.png
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, renderSvg, pngUri, text } from './scene/util.mjs';

const C = { g: '#35d07f', y: '#f0c030', r: '#ff4d4d' };
const boxes = [
  // green: code, matches the reference
  ['g', 144, 9, 202, 34, 'HUD', 148, 54], ['g', 818, 9, 159, 50, 'Act / Wave', 822, 70], ['g', 987, 8, 30, 30, ''],
  ['g', 889, 72, 127, 56, 'Objective', 889, 139], ['g', 900, 354, 116, 102, 'Legend', 900, 350], ['g', 7, 354, 174, 73, 'Modifier', 7, 350],
  ['g', 144, 508, 92, 52, 'HP / Shield', 144, 504], ['g', 842, 505, 162, 52, 'Tactical Pause', 842, 488],
  ['g', 253, 418, 524, 158, 'Kartu: bingkai, posisi, teks', 330, 414], ['g', 176, 162, 624, 214, 'Papan: perspektif, tile, status, kabut', 420, 388],
  // yellow: code, detail below the reference
  ['y', 34, 10, 104, 96, 'Logo', 38, 116], ['y', 252, 0, 560, 158, 'Langit, bulan, katedral', 560, 154], ['y', 0, 120, 250, 230, 'Menara kiri', 6, 132],
  // red: needs generated art
  ['r', 180, 118, 210, 258, 'Unit', 184, 130], ['r', 590, 150, 340, 226, 'Musuh', 596, 162], ['r', 0, 432, 141, 144, 'Potret commander'],
  ...[306, 412, 513, 615, 722].map((cx, i) => ['r', cx - 45.5, 462, 91, 57, i === 0 ? 'Gambar kartu' : '']),
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="656" viewBox="0 0 1024 656">
  <rect width="1024" height="656" fill="#120d0f"/>
  <image href="${pngUri('target_scene_v4_1024')}" x="0" y="0" width="1024" height="576"/>
  <rect x="0" y="0" width="1024" height="576" fill="#000" opacity=".25"/>
  ${boxes.map(([k, x, y, w, h, label, lx, ly]) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C[k]}" fill-opacity=".12" stroke="${C[k]}" stroke-width="1.8"/>
    ${label ? text(lx ?? x + 4, ly ?? y + 11, label, { font: 'EB Garamond', weight: 700, size: 9.5, fill: C[k], stroke: '#050304', sw: 2.4 }) : ''}`).join('')}
  <g font-family="EB Garamond" font-weight="700" font-size="14">
    <rect x="24" y="590" width="14" height="14" fill="${C.g}"/>${text(46, 602, 'Kode, sudah mengikuti referensi', { font: 'EB Garamond', weight: 700, size: 14, fill: '#e8dfc8' })}
    <rect x="300" y="590" width="14" height="14" fill="${C.y}"/>${text(322, 602, 'Kode, struktur sama, detail belum setara', { font: 'EB Garamond', weight: 700, size: 14, fill: '#e8dfc8' })}
    <rect x="640" y="590" width="14" height="14" fill="${C.r}"/>${text(662, 602, 'Butuh gambar AI (di sini placeholder)', { font: 'EB Garamond', weight: 700, size: 14, fill: '#e8dfc8' })}
  </g>
  ${text(24, 634, 'Kanvas desain 1024×576, sama dengan referensi. Di HP 20:9 kanvas diperlebar 128 unit di tiap sisi.', { font: 'EB Garamond', weight: 500, size: 13, fill: '#a99b80' })}
</svg>`;
writeFileSync(join(OUT, 'target_scene_v4_map.png'), renderSvg(svg));
console.log('target_scene_v4_map.png written');
