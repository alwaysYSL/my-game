// Builds the target-scene mock in the reference's own 1024x576 design space, rendered at 2x
// (2048x1152). Layout, camera and UI follow the Vigil of Ash reference; characters and
// backdrops are code-drawn placeholders.
//   npm run scene   ->  art/out/target_scene_v3.png  (+ art/out/target_scene_v3_1024.png)
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, SRC, COMMON_DEFS, f1, rng, renderSvg, prepare, prepareBuffer, uri, pngUri } from './scene/util.mjs';
import { buildBoard, warpBoard, project, rowHeight, tileQuad } from './scene/arena.mjs';
import { sky, leftTower, brazier, backParapet, platformFront, DW, DH } from './scene/background.mjs';
import * as ui from './scene/ui.mjs';
import { finish } from './post.mjs';

const OUTS = 2;
const UNIT_SPRITES = ['unit_cinder_acolyte', 'unit_penitent_thrall', 'unit_plague_arbalester', 'unit_iron_inquisitor', 'unit_hollow_bellringer'];
const ENEMY_SPRITES = ['enemy_ash_hound', 'enemy_crypt_brute', 'enemy_blood_herald'];
const SPRITE_H = 384;

// cx: figure centre, top: head top, frac: figure height as a share of the 384-unit canvas.
const META = {
  commander: { cx: 118, top: 20, frac: 0.89 },
  unit_cinder_acolyte: { cx: 118, top: 20, frac: 0.89 },
  unit_penitent_thrall: { cx: 122, top: 112, frac: 0.62 },
  unit_plague_arbalester: { cx: 126, top: 30, frac: 0.855 },
  unit_iron_inquisitor: { cx: 130, top: 8, frac: 0.92 },
  unit_hollow_bellringer: { cx: 124, top: 30, frac: 0.85 },
  enemy_ash_hound: { cx: 128, top: 216, frac: 0.375 },
  enemy_crypt_brute: { cx: 146, top: 28, frac: 0.86 },
  enemy_blood_herald: { cx: 136, top: 6, frac: 0.92 },
};

async function commanderSprite() {
  let svg = readFileSync(join(SRC, 'unit_cinder_acolyte.svg'), 'utf8');
  svg = svg.replace('#3d3446', '#6a2028').replace('#262030', '#40121a').replace('#0d0a12', '#14060a')
    .replace('#352c3c', '#4a1a22').replace(/#7d1a1f/g, '#3a3a44').replace('#b8402c', '#8a8a96');
  await prepareBuffer('commander', renderSvg(svg), SPRITE_H);
}

const sprites = [];
function place(name, u, v, { rows, hp = 1, enemy = false }) {
  const [fx, fy] = project(u + 0.5, v + 0.82);
  const rowH = rowHeight(u + 0.5, v + 0.5);
  const m = META[name];
  const canvasH = (rows * rowH) / m.frac;
  const k = canvasH / SPRITE_H;
  const x = fx - m.cx * k;
  const y = fy - (356 / 384) * canvasH;
  const barW = 24 * Math.min(1.25, Math.max(0.9, rows / 1.7));
  const bx = fx - barW / 2;
  const by = y + m.top * k - 6;
  sprites.push({
    order: v * 100 + u, name, x, y, k, enemy,
    svg: `<use href="#spr-${name}" transform="translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(4)})"/>
      <rect x="${f1(bx - 0.8)}" y="${f1(by - 0.8)}" width="${f1(barW + 1.6)}" height="4.2" fill="#050307" opacity=".85"/>
      <rect x="${f1(bx)}" y="${f1(by)}" width="${f1(barW * hp)}" height="2.6" fill="${enemy ? '#c0392b' : '#a9bd3a'}"/>`,
  });
  return { x, y, k };
}

async function main() {
  const t0 = Date.now();
  await prepare([...UNIT_SPRITES, ...ENEMY_SPRITES], SPRITE_H);
  await prepare([...UNIT_SPRITES], 768);
  await prepare(['bell_last_bell'], 214);
  await commanderSprite();

  const top = await buildBoard();
  const warped = await warpBoard(top, OUTS);

  const commander = place('commander', 0, 2, { rows: 1.7 });
  place('unit_cinder_acolyte', 1, 0, { rows: 1.65, hp: 0.9 });
  const arb = place('unit_plague_arbalester', 2, 1, { rows: 1.55 });
  place('unit_iron_inquisitor', 2, 2, { rows: 1.65, hp: 0.8 });
  place('unit_penitent_thrall', 3, 3, { rows: 1.15, hp: 0.6 });
  place('unit_hollow_bellringer', 1, 4, { rows: 1.6 });
  place('enemy_ash_hound', 6, 0, { rows: 0.85, enemy: true, hp: 0.7 });
  place('enemy_ash_hound', 7, 1, { rows: 0.85, enemy: true, hp: 0.9 });
  place('enemy_crypt_brute', 6, 2, { rows: 2.0, enemy: true, hp: 0.85 });
  place('enemy_blood_herald', 7, 3, { rows: 1.95, enemy: true });
  place('enemy_ash_hound', 6, 4, { rows: 0.85, enemy: true, hp: 0.5 });
  sprites.sort((a, b) => a.order - b.order);

  const spriteDefs = [...UNIT_SPRITES, ...ENEMY_SPRITES, 'commander']
    .map((n) => `<image id="spr-${n}" width="256" height="384" href="${pngUri(n, SPRITE_H)}"/>`).join('');

  // lantern glow on the acolyte
  const acolyte = sprites.find((s) => s.name === 'unit_cinder_acolyte');
  const glow = `<circle cx="${f1(acolyte.x + 220 * acolyte.k)}" cy="${f1(acolyte.y + 90 * acolyte.k)}" r="${f1(70 * acolyte.k * 2)}" fill="url(#sc-lantern)"/>`;

  // the arbalester's bolt
  const bolt = (() => {
    const sx = arb.x + 212 * arb.k, sy = arb.y + 139 * arb.k, ex = sx + 62;
    return `
      <path d="M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(sy - 1)}" stroke="url(#sc-bolt)" stroke-width="4" stroke-linecap="round" filter="url(#f-blur2)" opacity=".9"/>
      <path d="M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(sy - 1)}" stroke="url(#sc-bolt)" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="${f1(sx + 2)}" cy="${f1(sy)}" r="5" fill="url(#cd-glow)"/>`;
  })();

  // selected lane: white brackets on the commander's tile and an arrow above it
  const sel = (() => {
    const q = tileQuad(0, 2);
    const L = 9;
    const br = (p, dx, dy) => `M ${f1(p[0] + dx * L)} ${f1(p[1])} L ${f1(p[0])} ${f1(p[1])} L ${f1(p[0] + dx * 1.4)} ${f1(p[1] + dy * (L - 1))}`;
    const d = `${br(q[0], 1, 1)} ${br(q[1], -1, 1)} ${br(q[2], -1, -1)} ${br(q[3], 1, -1)}`;
    // centred on the figure and above its health bar, so the arrow never covers the bar
    const mid = commander.x + META.commander.cx * commander.k;
    const barY = commander.y + META.commander.top * commander.k - 6;
    return `
      <path d="${d}" fill="none" stroke="#f4efe4" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" filter="url(#f-blur2)" opacity=".7"/>
      <path d="${d}" fill="none" stroke="#f4efe4" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(${f1(mid)} ${f1(barY - 20)})"><path d="M -3.4 0 H 3.4 V 7 H 7 L 0 15 L -7 7 H -3.4 Z" fill="#f4efe4" stroke="#050408" stroke-width="1" stroke-linejoin="round"/></g>`;
  })();

  // shroud: columns 5-9
  const s0 = project(4, 0), s1 = project(9, 0), s2 = project(9, 5), s3 = project(4, 5);
  const shroudPoly = `M ${f1(s0[0])} ${f1(s0[1] - 6)} L ${f1(s1[0])} ${f1(s1[1] - 6)} L ${f1(s2[0])} ${f1(s2[1] + 10)} L ${f1(s3[0])} ${f1(s3[1] + 10)} Z`;

  const backlights = sprites.filter((s) => s.enemy).map((s) => {
    const m = META[s.name];
    const cy = s.y + ((m.top + 356) / 2) * s.k;
    const rad = ((356 - m.top) * s.k) * 0.95;
    return `<ellipse cx="${f1(s.x + m.cx * s.k)}" cy="${f1(cy)}" rx="${f1(rad)}" ry="${f1(rad * 0.8)}" fill="url(#sc-backlight)"/>`;
  }).join('');

  const r = rng(404);
  const ash = Array.from({ length: 60 }, () => {
    const x = r() * DW, y = r() * DH, rad = 0.4 + r() * 0.9;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="${r() < 0.4 ? '#ffb55a' : '#b9aab4'}" opacity="${(0.15 + r() * 0.5).toFixed(2)}"/>`;
  }).join('');

  const hand = [
    { name: 'Cinder Acolyte', cost: 50, lines: ['Generates Ember and', 'lights a 3×3 area.'], sprite: 'unit_cinder_acolyte', crop: [30, 4, 200], selected: true },
    { name: 'Penitent Thrall', cost: 25, lines: ['Low HP, fast.', 'On death: grant Shield.'], sprite: 'unit_penitent_thrall', crop: [56, 96, 150] },
    { name: 'Iron Inquisitor', cost: 75, lines: ['Attacks 2 tiles ahead.', 'More damage on Scorched.'], sprite: 'unit_iron_inquisitor', crop: [46, 4, 200], badge: '+1' },
    { name: 'Plague Arbalester', cost: 100, lines: ['Pierces enemies', 'on Blight.'], sprite: 'unit_plague_arbalester', crop: [44, 20, 200] },
    { name: 'Hollow Bellringer', cost: 125, lines: ['Knockback all enemies', 'in lane.'], sprite: 'unit_hollow_bellringer', crop: [58, 26, 200], badge: '+2' },
  ].map((c, i) => ui.card({ ...c, x: 255 + i * 115, y: 421, width: 108 })).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${DW * OUTS}" height="${DH * OUTS}" viewBox="0 0 ${DW} ${DH}">
  <defs>
    ${COMMON_DEFS}
    ${ui.UI_DEFS}
    ${spriteDefs}
    <radialGradient id="sc-backlight" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b8362a" stop-opacity=".5"/><stop offset=".6" stop-color="#8a2020" stop-opacity=".18"/><stop offset="1" stop-color="#8a2020" stop-opacity="0"/></radialGradient>
    <linearGradient id="sc-boardfade-g" gradientUnits="userSpaceOnUse" x1="640" y1="0" x2="900" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient>
    <mask id="sc-boardfade"><rect x="0" y="0" width="${DW}" height="${DH}" fill="url(#sc-boardfade-g)"/></mask>
    <radialGradient id="sc-lantern" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb050" stop-opacity=".5"/><stop offset=".4" stop-color="#ff8a30" stop-opacity=".15"/><stop offset="1" stop-color="#ff7a20" stop-opacity="0"/></radialGradient>
    <linearGradient id="sc-bolt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff0c0"/><stop offset=".4" stop-color="#ff9a3a"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></linearGradient>
    <linearGradient id="sc-shroud" gradientUnits="userSpaceOnUse" x1="${f1(s0[0])}" y1="0" x2="${f1(s1[0])}" y2="0">
      <stop offset="0" stop-color="#070405" stop-opacity=".1"/><stop offset=".2" stop-color="#070405" stop-opacity=".5"/><stop offset="1" stop-color="#070405" stop-opacity=".82"/>
    </linearGradient>
    <linearGradient id="sc-fadex" gradientUnits="userSpaceOnUse" x1="${f1(s0[0])}" y1="0" x2="${f1(s1[0])}" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <mask id="sc-fogmask"><g filter="url(#f-blur16)"><path d="${shroudPoly}" fill="url(#sc-fadex)"/></g></mask>
    <mask id="sc-smokemask"><g filter="url(#f-blur16)"><ellipse cx="820" cy="470" rx="360" ry="130" fill="#fff"/><ellipse cx="930" cy="330" rx="170" ry="120" fill="#fff"/><ellipse cx="600" cy="540" rx="200" ry="60" fill="#fff" opacity=".7"/></g></mask>
    <filter id="sc-lift" x="-10%" y="-10%" width="120%" height="120%"><feComponentTransfer><feFuncR type="gamma" amplitude="1" exponent=".78" offset="0"/><feFuncG type="gamma" amplitude="1" exponent=".8" offset="0"/><feFuncB type="gamma" amplitude="1" exponent=".8" offset="0"/></feComponentTransfer></filter>
    <filter id="sc-fog" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".007 .02" numOctaves="4" seed="9" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .36  0 0 0 0 .28  0 0 0 0 .32  0 0 0 2 -.85"/>
    </filter>
    <filter id="sc-smoke" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".006 .014" numOctaves="5" seed="21" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .13  0 0 0 0 .1  0 0 0 0 .12  0 0 0 2.4 -.9"/>
    </filter>
    <radialGradient id="sc-vig" cx=".5" cy=".5" r=".78"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
    <linearGradient id="sc-hudshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050304" stop-opacity=".65"/><stop offset="1" stop-color="#050304" stop-opacity="0"/></linearGradient>
    <linearGradient id="sc-handshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050304" stop-opacity="0"/><stop offset=".3" stop-color="#050304" stop-opacity=".55"/><stop offset="1" stop-color="#050304" stop-opacity=".8"/></linearGradient>
    <linearGradient id="sc-redglow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7a1a1c" stop-opacity=".4"/><stop offset="1" stop-color="#7a1a1c" stop-opacity="0"/></linearGradient>
  </defs>

  ${sky()}
  ${leftTower()}
  ${backParapet()}
  <rect x="0" y="${DH - 190}" width="${DW}" height="190" fill="url(#sc-handshade)"/>

  <image href="${uri(warped.png)}" x="${warped.x}" y="${warped.y}" width="${warped.w}" height="${warped.h}" mask="url(#sc-boardfade)"/>
  ${platformFront()}
  <g transform="translate(0 -32)">${brazier()}</g>
  ${glow}
  ${sprites.filter((s) => !s.enemy).map((s) => s.svg).join('\n')}
  ${bolt}
  ${sel}

  <!-- shroud: darkness and drifting fog over columns 5-9 -->
  <path d="${shroudPoly}" fill="url(#sc-shroud)"/>
  ${backlights}
  ${sprites.filter((s) => s.enemy).map((s) => s.svg).join('\n')}
  <rect x="${f1(s0[0] - 20)}" y="${f1(s0[1] - 40)}" width="${f1(DW - s0[0] + 20)}" height="${f1(s2[1] - s0[1] + 90)}" filter="url(#sc-fog)" opacity=".55" mask="url(#sc-fogmask)"/>
  <!-- smoke banks: right edge and below the platform, with soft edges -->
  <rect x="360" y="140" width="700" height="500" filter="url(#sc-smoke)" opacity=".95" mask="url(#sc-smokemask)"/>
  <rect x="470" y="470" width="554" height="106" fill="url(#sc-redglow)" mask="url(#sc-smokemask)"/>

  ${ash}

  <!-- UI -->
  <rect x="0" y="0" width="${DW}" height="80" fill="url(#sc-hudshade)"/>
  ${ui.logo(16, 8)}
  ${ui.hudBar(147, 8)}
  ${ui.actPanel(775, 6)}
  ${ui.gear(1000, 24)}
  ${ui.objective(888, 70)}
  ${ui.legend(900, 352)}
  ${ui.modifierPanel(8, 352)}
  ${ui.portrait(0, 428)}
  ${ui.stats(135, 505)}
  ${hand}
  ${ui.pauseButton(835, 505)}

  <rect width="${DW}" height="${DH}" fill="url(#sc-vig)"/>
</svg>`;

  const base = renderSvg(svg);
  writeFileSync(join(OUT, 'target_scene_v3_base.png'), base);
  const out = await finish(base);
  writeFileSync(join(OUT, 'target_scene_v3.png'), out);
  const small = await sharp(out).resize(DW, DH, { kernel: 'lanczos3' }).png().toBuffer();
  writeFileSync(join(OUT, 'target_scene_v3_1024.png'), small);
  console.log(`target_scene_v3.png written (${DW * OUTS}x${DH * OUTS}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

main().catch((e) => { console.error(e); process.exit(1); });
