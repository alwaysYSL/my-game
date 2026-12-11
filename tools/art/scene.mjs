// Builds the full target-scene mock (1600x720, the Narzo 20 in landscape):
// layered background, perspective arena, sprites, FX, shroud fog and UI.
//   npm run scene   ->  art/out/target_scene_v2.png
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { W, H, OUT, SRC, COMMON_DEFS, f1, rng, text, icons, renderSvg, prepare, prepareBuffer, uri, pngUri } from './scene/util.mjs';
import { buildBoard, warpBoard, project, colWidth, tileQuad } from './scene/arena.mjs';
import { background, foreground } from './scene/background.mjs';
import * as ui from './scene/ui.mjs';

const UNIT_SPRITES = ['unit_cinder_acolyte', 'unit_penitent_thrall', 'unit_plague_arbalester', 'unit_iron_inquisitor', 'unit_hollow_bellringer'];
const ENEMY_SPRITES = ['enemy_ash_hound', 'enemy_crypt_brute', 'enemy_blood_herald'];
const SPRITE_H = 384;

// Per-sprite metadata in sprite units (256x384 canvas): where the head is and where the figure's centre is.
const META = {
  commander: { cx: 118, top: 26 },
  unit_cinder_acolyte: { cx: 118, top: 26 },
  unit_penitent_thrall: { cx: 122, top: 112 },
  unit_plague_arbalester: { cx: 126, top: 30 },
  unit_iron_inquisitor: { cx: 130, top: 8 },
  unit_hollow_bellringer: { cx: 124, top: 30 },
  enemy_ash_hound: { cx: 128, top: 216 },
  enemy_crypt_brute: { cx: 146, top: 28 },
  enemy_blood_herald: { cx: 136, top: 6 },
};

async function commanderSprite() {
  // The player's commander: the acolyte silhouette recoloured to a crimson cloak.
  let svg = readFileSync(join(SRC, 'unit_cinder_acolyte.svg'), 'utf8');
  svg = svg.replace('#3d3446', '#6a2028').replace('#262030', '#40121a').replace('#0d0a12', '#14060a')
    .replace('#352c3c', '#4a1a22').replace(/#7d1a1f/g, '#3a3a44').replace('#b8402c', '#8a8a96');
  await prepareBuffer('commander', renderSvg(svg), SPRITE_H);
}

const sprites = [];
function place(name, u, v, { scale = 1, hp = 1, enemy = false, bar = true } = {}) {
  const [fx, fy] = project(u + 0.5, v + 0.84);
  const cw = colWidth(u + 0.5, v + 0.5);
  const dispH = 1.5 * cw * scale;
  const k = dispH / SPRITE_H;
  const m = META[name];
  const x = fx - m.cx * k;
  const y = fy - (356 / 384) * dispH;
  const barW = 46 * Math.min(scale, 1.2);
  const bx = fx - barW / 2 + (m.cx - 128) * k * 0.2;
  const by = y + m.top * k - 12;
  const barSvg = bar ? `
    <rect x="${f1(bx - 1.5)}" y="${f1(by - 1.5)}" width="${f1(barW + 3)}" height="7.5" rx="1.5" fill="#050307" opacity=".85"/>
    <rect x="${f1(bx)}" y="${f1(by)}" width="${f1(barW * hp)}" height="4.5" fill="${enemy ? '#c0392b' : '#a9bd3a'}"/>
    <rect x="${f1(bx)}" y="${f1(by)}" width="${f1(barW * hp)}" height="1.6" fill="#fff" opacity=".25"/>` : '';
  sprites.push({
    order: v * 100 + u,
    svg: `<use href="#spr-${name}" transform="translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(4)})"/>${barSvg}`,
    x, y, k, name,
  });
  return { x, y, k, fx, fy };
}

async function main() {
  const t0 = Date.now();
  await prepare([...UNIT_SPRITES, ...ENEMY_SPRITES], SPRITE_H);
  await prepare([...UNIT_SPRITES], 768);
  await prepare(['bell_last_bell'], 214);
  await commanderSprite();

  // ---- arena
  const top = await buildBoard();
  const warped = await warpBoard(top);

  // ---- who stands where
  const commander = place('commander', 0, 1, { scale: 1.04 });
  place('unit_cinder_acolyte', 1, 0, { hp: 0.9 });
  const arb = place('unit_plague_arbalester', 1, 1, { hp: 1 });
  place('unit_penitent_thrall', 1, 2, { hp: 0.6, scale: 1.0 });
  place('unit_iron_inquisitor', 2, 3, { hp: 0.8, scale: 1.04 });
  place('unit_hollow_bellringer', 1, 4, { hp: 1 });
  place('unit_cinder_acolyte', 0, 3, { hp: 1 });
  place('enemy_ash_hound', 5, 0, { enemy: true, hp: 0.7, scale: 1.12 });
  place('enemy_ash_hound', 6, 1, { enemy: true, hp: 0.9, scale: 1.12 });
  place('enemy_crypt_brute', 5, 2, { enemy: true, hp: 0.85, scale: 1.18 });
  const herald = place('enemy_blood_herald', 7, 3, { enemy: true, hp: 1, scale: 1.08 });
  place('enemy_ash_hound', 5, 4, { enemy: true, hp: 0.5, scale: 1.12 });
  sprites.sort((a, b) => a.order - b.order);

  const spriteDefs = [...UNIT_SPRITES, ...ENEMY_SPRITES, 'commander']
    .map((n) => `<image id="spr-${n}" width="256" height="384" href="${pngUri(n, SPRITE_H)}"/>`).join('');

  // ---- lantern glows on the acolytes
  const glows = sprites.filter((s) => s.name === 'unit_cinder_acolyte').map((s) => {
    const lx = s.x + 220 * s.k;
    const ly = s.y + 90 * s.k;
    return `<circle cx="${f1(lx)}" cy="${f1(ly)}" r="${f1(96 * s.k * 2.4)}" fill="url(#sc-lantern)"/>
            <ellipse cx="${f1(lx - 4)}" cy="${f1(s.y + 352 * s.k)}" rx="${f1(70 * s.k * 2)}" ry="${f1(14 * s.k * 2)}" fill="#ff8a30" opacity=".16" filter="url(#f-blur8)"/>`;
  }).join('');

  // ---- FX: the arbalester's bolt, selection marker on the commander's tile, "!" over the herald
  const bolt = (() => {
    const sx = arb.x + 212 * arb.k;
    const sy = arb.y + 139 * arb.k;
    const ex = sx + 250;
    return `
      <path d="M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(sy - 4)}" stroke="url(#sc-bolt)" stroke-width="7" stroke-linecap="round" filter="url(#f-blur4)" opacity=".9"/>
      <path d="M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(sy - 4)}" stroke="url(#sc-bolt)" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M ${f1(sx + 4)} ${f1(sy - 0.4)} L ${f1(sx + 20)} ${f1(sy - 1)}" stroke="#fff2c8" stroke-width="2" stroke-linecap="round"/>
      <circle cx="${f1(sx + 4)}" cy="${f1(sy)}" r="9" fill="url(#cd-glow)"/>`;
  })();

  const sel = (() => {
    const q = tileQuad(0, 1);
    const c = (p, dx, dy) => `M ${f1(p[0] + dx * 18)} ${f1(p[1])} L ${f1(p[0])} ${f1(p[1])} L ${f1(p[0] + (dx > 0 ? 3 : -3))} ${f1(p[1] + dy * 16)}`;
    const mid = (q[0][0] + q[1][0]) / 2;
    const arrowY = q[0][1] - 34 + 16;
    return `
      <g fill="none" stroke="#f4efe4" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" filter="url(#f-blur2)" opacity=".7">
        <path d="${c(q[0], 1, 1)} M ${f1(q[1][0] - 18)} ${f1(q[1][1])} L ${f1(q[1][0])} ${f1(q[1][1])} L ${f1(q[1][0] - 3)} ${f1(q[1][1] + 16)} M ${f1(q[2][0] - 18)} ${f1(q[2][1])} L ${f1(q[2][0])} ${f1(q[2][1])} L ${f1(q[2][0] - 3)} ${f1(q[2][1] - 16)} M ${f1(q[3][0] + 18)} ${f1(q[3][1])} L ${f1(q[3][0])} ${f1(q[3][1])} L ${f1(q[3][0] + 3)} ${f1(q[3][1] - 16)}"/>
      </g>
      <g fill="none" stroke="#f4efe4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="${c(q[0], 1, 1)} M ${f1(q[1][0] - 18)} ${f1(q[1][1])} L ${f1(q[1][0])} ${f1(q[1][1])} L ${f1(q[1][0] - 3)} ${f1(q[1][1] + 16)} M ${f1(q[2][0] - 18)} ${f1(q[2][1])} L ${f1(q[2][0])} ${f1(q[2][1])} L ${f1(q[2][0] - 3)} ${f1(q[2][1] - 16)} M ${f1(q[3][0] + 18)} ${f1(q[3][1])} L ${f1(q[3][0])} ${f1(q[3][1])} L ${f1(q[3][0] + 3)} ${f1(q[3][1] - 16)}"/>
      </g>
      <g transform="translate(${f1(mid)} ${f1(arrowY - 34)})">
        <path d="M -9 0 H 9 V 12 H 15 L 0 28 L -15 12 H -9 Z" fill="#f4efe4" stroke="#050408" stroke-width="2" stroke-linejoin="round"/>
      </g>`;
  })();

  const alert = (() => {
    const hx = herald.x + 136 * herald.k;
    const hy = herald.y - 22;
    return `
      <g transform="translate(${f1(hx)} ${f1(hy)})">
        <circle r="26" fill="url(#cd-moonglow)"/>
        <circle r="15" fill="#2a0508" stroke="#ff5a3a" stroke-width="2.4"/>
        ${text(0, 8.4, '!', { size: 24, fill: '#ff7a5a', anchor: 'middle' })}
      </g>`;
  })();

  // ---- the shroud (columns 5-9) as a screen-space polygon
  const s0 = project(4, 0), s1 = project(9, 0), s2 = project(9, 5), s3 = project(4, 5);
  const shroudPoly = `M ${f1(s0[0])} ${f1(s0[1] - 40)} L ${f1(s1[0] + 90)} ${f1(s1[1] - 40)} L ${f1(s2[0] + 90)} ${f1(s2[1] + 20)} L ${f1(s3[0])} ${f1(s3[1] + 20)} Z`;

  // ---- ash drifting through the whole scene
  const r = rng(404);
  const ash = Array.from({ length: 70 }, () => {
    const x = r() * W, y = r() * H, rad = 0.6 + r() * 1.4;
    const warm = r() < 0.4;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="${warm ? '#ffb55a' : '#b9aab4'}" opacity="${(0.15 + r() * 0.5).toFixed(2)}"/>`;
  }).join('');

  const hand = [
    { name: 'Cinder Acolyte', cost: 50, lines: ['Generates Ember and', 'lights a 3×3 area.'], sprite: 'unit_cinder_acolyte', crop: [26, 0, 212] },
    { name: 'Penitent Thrall', cost: 25, lines: ['Low HP, fast. On death:', 'grant Shield.'], sprite: 'unit_penitent_thrall', crop: [56, 98, 148] },
    { name: 'Iron Inquisitor', cost: 75, lines: ['Attacks 2 tiles ahead.', 'More damage on Scorched.'], sprite: 'unit_iron_inquisitor', crop: [48, 2, 196], badge: '+1', raised: true },
    { name: 'Plague Arbalester', cost: 100, lines: ['Pierces enemies', 'on Blight.'], sprite: 'unit_plague_arbalester', crop: [44, 20, 196] },
    { name: 'Hollow Bellringer', cost: 125, lines: ['Knockback all enemies', 'in lane.'], sprite: 'unit_hollow_bellringer', crop: [58, 26, 196], badge: '+2' },
  ].map((c, i) => ui.card({ ...c, x: 396 + i * 164, y: 512, width: 156 })).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    ${COMMON_DEFS}
    ${ui.UI_DEFS}
    ${spriteDefs}
    <radialGradient id="sc-lantern" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb050" stop-opacity=".5"/><stop offset=".4" stop-color="#ff8a30" stop-opacity=".15"/><stop offset="1" stop-color="#ff7a20" stop-opacity="0"/></radialGradient>
    <linearGradient id="sc-bolt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff0c0"/><stop offset=".4" stop-color="#ff9a3a"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></linearGradient>
    <linearGradient id="sc-shroud" gradientUnits="userSpaceOnUse" x1="${f1(s0[0])}" y1="0" x2="${f1(s1[0] + 90)}" y2="0">
      <stop offset="0" stop-color="#06040a" stop-opacity="0"/><stop offset=".25" stop-color="#06040a" stop-opacity=".38"/><stop offset="1" stop-color="#06040a" stop-opacity=".78"/>
    </linearGradient>
    <linearGradient id="sc-fadex" gradientUnits="userSpaceOnUse" x1="${f1(s0[0])}" y1="0" x2="${f1(s1[0] + 90)}" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <mask id="sc-fogmask"><path d="${shroudPoly}" fill="url(#sc-fadex)"/></mask>
    <filter id="sc-fog" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".0045 .013" numOctaves="4" seed="9" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .66  0 0 0 0 .54  0 0 0 0 .7  0 0 0 1.9 -.78"/>
    </filter>
    <radialGradient id="sc-vig" cx=".5" cy=".5" r=".78"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <linearGradient id="sc-hudshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050307" stop-opacity=".7"/><stop offset="1" stop-color="#050307" stop-opacity="0"/></linearGradient>
    <linearGradient id="sc-handshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050307" stop-opacity="0"/><stop offset=".25" stop-color="#050307" stop-opacity=".75"/><stop offset="1" stop-color="#050307" stop-opacity=".92"/></linearGradient>
  </defs>

  ${background()}
  <rect x="0" y="${H - 220}" width="${W}" height="220" fill="url(#sc-handshade)"/>

  <image href="${uri(warped.png)}" x="${warped.x}" y="${warped.y}" width="${warped.w}" height="${warped.h}"/>
  ${foreground()}
  ${glows}
  ${sprites.map((s) => s.svg).join('\n')}
  ${bolt}
  ${sel}
  ${alert}

  <!-- shroud: darkness and drifting fog over columns 5-9 -->
  <path d="${shroudPoly}" fill="url(#sc-shroud)"/>
  <rect x="${f1(s0[0])}" y="${f1(s0[1] - 60)}" width="${f1(s1[0] + 140 - s0[0])}" height="${f1(s2[1] - s0[1] + 120)}" filter="url(#sc-fog)" opacity=".62" mask="url(#sc-fogmask)"/>
  <rect x="${f1(s0[0] + 200)}" y="${f1(s0[1] + 60)}" width="900" height="300" filter="url(#sc-fog)" opacity=".3" mask="url(#sc-fogmask)" transform="translate(40 30)"/>

  ${ash}

  <!-- UI -->
  <rect x="0" y="0" width="${W}" height="110" fill="url(#sc-hudshade)"/>
  ${ui.logo(24, 6)}
  ${ui.hudBar(284, 16)}
  ${ui.actPanel(1124, 12)}
  ${ui.gear(1556, 40)}
  ${ui.objective(1350, 100)}
  ${ui.legend(1334, 424)}
  ${ui.modifierPanel(8, 474)}
  ${ui.portrait(8, 560)}
  ${ui.stats(184, 642)}
  ${hand}
  ${ui.pauseButton(1356, 628)}

  <rect width="${W}" height="${H}" fill="url(#sc-vig)"/>
  <rect width="${W}" height="${H}" filter="url(#f-grain)" opacity=".07"/>
</svg>`;

  const png = renderSvg(svg);
  writeFileSync(join(OUT, 'target_scene_v2.png'), png);
  console.log(`target_scene_v2.png written (${W}x${H}, ${(png.length / 1024).toFixed(0)} KB) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

main().catch((e) => { console.error(e); process.exit(1); });
