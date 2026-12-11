// Feasibility map: the v3 scene with every region coloured by how it gets produced.
//   green  = built in code and already follows the reference
//   yellow = built in code, structure matches, detail/texture still below the reference
//   red    = needs generated art (Nano Banana 3); placeholder here
//   node map.mjs  ->  art/out/target_scene_v3_map.png
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, renderSvg, pngUri, text } from './scene/util.mjs';

const C = { g: '#35d07f', y: '#f0c030', r: '#ff4d4d' };
const boxes = [
  // green: code, matches the reference
  ['g', 147, 8, 225, 32, 'HUD'], ['g', 775, 6, 212, 60, 'Act / Wave'], ['g', 986, 10, 28, 28, ''],
  ['g', 888, 70, 127, 58, 'Objective', 888, 66], ['g', 900, 352, 115, 52, 'Legend', 900, 348], ['g', 8, 352, 176, 50, 'Modifier', 8, 348],
  ['g', 135, 505, 106, 54, 'HP / Shield', 135, 501], ['g', 835, 505, 175, 52, 'Tactical Pause', 835, 501],
  ['g', 255, 421, 568, 155, 'Kartu: bingkai, posisi, teks', 330, 417], ['g', 148, 163, 724, 238, 'Papan: perspektif, tile, status, kabut', 360, 397],
  // yellow: code, detail below the reference
  ['y', 16, 8, 128, 78, 'Logo'], ['y', 252, 0, 772, 150, 'Langit, bulan, katedral', 520, 146], ['y', 0, 0, 252, 350, 'Menara kiri', 6, 346],
  // red: needs generated art
  ['r', 170, 118, 296, 282, 'Unit', 174, 396], ['r', 600, 150, 210, 260, 'Musuh', 604, 406], ['r', 0, 428, 135, 148, 'Potret commander'],
  ...[0, 1, 2, 3, 4].map((i) => ['r', 261 + i * 115, 455, 96, 74, i === 0 ? 'Gambar kartu' : '']),
];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="656" viewBox="0 0 1024 656">
  <rect width="1024" height="656" fill="#120d0f"/>
  <image href="${pngUri('target_scene_v3_1024')}" x="0" y="0" width="1024" height="576"/>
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
writeFileSync(join(OUT, 'target_scene_v3_map.png'), renderSvg(svg));
console.log('target_scene_v3_map.png written');
