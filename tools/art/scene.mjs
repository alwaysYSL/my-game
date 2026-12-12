// Builds the target-scene mock in the reference's own 1024x576 design space, rendered at 2x
// (2048x1152). Layout, camera and UI follow target-referensi.png. Scenery and UI are drawn in
// code; characters, portrait and card art are placeholders until a generated image is dropped
// into art/gen/ (see art/gen/README.md).
//   npm run scene   ->  art/out/target_scene_v4.png  (+ art/out/target_scene_v4_1024.png)
//   npm run guide   ->  art/out/backdrop_guide.png  (layout reference for a generated backdrop)
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { OUT, SRC, COMMON_DEFS, f1, rng, renderSvg, prepare, prepareBuffer, uri, pngUri } from './scene/util.mjs';
import { buildBoard, warpBoard, project, rowHeight, tileQuad, COLS, ROWS, PAD } from './scene/arena.mjs';
import { sky, backdrop, leftTower, bells, BELLS_PAINTED, brazier, backParapet, cliff, ruins, DW, DH } from './scene/background.mjs';
import { genSprite, genCover, genCutout } from './scene/assets.mjs';
import * as ui from './scene/ui.mjs';
import { finish } from './post.mjs';

const OUTS = 2;
const UNIT_SPRITES = ['unit_cinder_acolyte', 'unit_penitent_thrall', 'unit_plague_arbalester', 'unit_iron_inquisitor', 'unit_hollow_bellringer'];
const ENEMY_SPRITES = ['enemy_ash_hound', 'enemy_crypt_brute', 'enemy_blood_herald'];
const SPRITE_H = 384;

// Placeholder sprites. cx: figure centre, top: head top, frac: figure height as a share of the
// 384-unit canvas. Generated sprites replace their entry (see genSprite).
const META = {
  unit_commander: { cx: 118, top: 20, frac: 0.89 },
  unit_cinder_acolyte: { cx: 118, top: 20, frac: 0.89 },
  unit_penitent_thrall: { cx: 122, top: 112, frac: 0.62 },
  unit_plague_arbalester: { cx: 126, top: 30, frac: 0.855 },
  unit_iron_inquisitor: { cx: 130, top: 8, frac: 0.92 },
  unit_hollow_bellringer: { cx: 124, top: 30, frac: 0.85 },
  enemy_ash_hound: { cx: 128, top: 216, frac: 0.375 },
  enemy_crypt_brute: { cx: 146, top: 28, frac: 0.86 },
  enemy_blood_herald: { cx: 136, top: 6, frac: 0.92 },
};
const generated = new Set();

/** Load every board sprite: the generated image when its slot is filled, else the placeholder. */
async function loadSprites() {
  for (const name of [...UNIT_SPRITES, ...ENEMY_SPRITES, 'unit_commander']) {
    const g = await genSprite(name);
    if (g) {
      META[name] = g.meta;
      generated.add(name);
      await prepareBuffer(name, g.png, SPRITE_H);
      await prepareBuffer(name, g.png, 768);
    } else if (name === 'unit_commander') {
      // placeholder commander: the acolyte recoloured
      let svg = readFileSync(join(SRC, 'unit_cinder_acolyte.svg'), 'utf8');
      svg = svg.replace('#3d3446', '#6a2028').replace('#262030', '#40121a').replace('#0d0a12', '#14060a')
        .replace('#352c3c', '#4a1a22').replace(/#7d1a1f/g, '#3a3a44').replace('#b8402c', '#8a8a96');
      await prepareBuffer(name, renderSvg(svg), SPRITE_H);
    } else {
      await prepare([name], SPRITE_H);
      await prepare([name], 768);
    }
  }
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
  const barW = 30 * Math.min(1.3, Math.max(0.8, rows / 1.7));
  const bx = fx - barW / 2;
  const by = y + m.top * k - 7;
  const s = {
    order: v * 100 + u, name, x, y, k, enemy, fx, fy, top: y + m.top * k,
    shadow: `<ellipse cx="${f1(fx)}" cy="${f1(fy + 1)}" rx="${f1(rows * rowH * 0.3)}" ry="${f1(rows * rowH * 0.07)}" fill="#000" opacity=".5" filter="url(#f-blur2)"/>`,
    svg: `<use href="#spr-${name}" transform="translate(${f1(x)} ${f1(y)}) scale(${k.toFixed(4)})"/>
      <rect x="${f1(bx - 1)}" y="${f1(by - 1)}" width="${f1(barW + 2)}" height="5" fill="#050307"/>
      <rect x="${f1(bx)}" y="${f1(by)}" width="${f1(barW)}" height="3" fill="#1c1517"/>
      <rect x="${f1(bx)}" y="${f1(by)}" width="${f1(barW * hp)}" height="3" fill="url(#${enemy ? 'sc-hp-e' : 'sc-hp-u'})"/>
      <rect x="${f1(bx)}" y="${f1(by)}" width="${f1(barW * hp)}" height="1" fill="#fff" opacity=".25"/>`,
  };
  sprites.push(s);
  return s;
}

const pathOf = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${f1(x)} ${f1(y)}`).join(' ') + ' Z';

async function main() {
  const t0 = Date.now();
  await loadSprites();
  const bell = await genCutout('bell_last_bell');
  if (!bell) await prepare(['bell_last_bell'], 214);
  const backdropHref = await genCover('bg_backdrop', DW, DH, OUTS);
  const portraitArt = await genCutout('portrait_commander');

  // A painted backdrop brings its own floor, parapet, cliff and brazier: only the status
  // overlays are drawn on it.
  const painted = !!backdropHref;
  const top = await buildBoard({ overlaysOnly: painted });
  const warped = await warpBoard(top, OUTS);

  const commander = place('unit_commander', -1, 2, { rows: 2.0 });
  place('unit_cinder_acolyte', 0, 0, { rows: 1.85, hp: 0.9 });
  const arb = place('unit_plague_arbalester', 2, 1, { rows: 1.7 });
  place('unit_iron_inquisitor', 2, 2, { rows: 1.9, hp: 0.8 });
  place('unit_hollow_bellringer', 1, 4, { rows: 2.1 });
  place('enemy_ash_hound', 6, 0, { rows: 0.85, enemy: true });
  place('enemy_ash_hound', 8, 1, { rows: 0.85, enemy: true, hp: 0.9 });
  place('enemy_crypt_brute', 6, 3, { rows: 2.5, enemy: true, hp: 0.85 });
  const herald = place('enemy_blood_herald', 8, 4, { rows: 2.7, enemy: true });
  place('enemy_ash_hound', 6, 4, { rows: 0.9, enemy: true, hp: 0.8 });
  sprites.sort((a, b) => a.order - b.order);

  const spriteDefs = [...UNIT_SPRITES, ...ENEMY_SPRITES, 'unit_commander']
    .map((n) => `<image id="spr-${n}" width="256" height="384" href="${pngUri(n, SPRITE_H)}"/>`).join('');

  // lantern glow on the acolyte and the arbalester's bolt belong to the placeholder drawings;
  // a generated sprite brings its own light, and the bolt then starts at chest height.
  const acolyte = sprites.find((s) => s.name === 'unit_cinder_acolyte');
  const glow = generated.has('unit_cinder_acolyte') ? '' :
    `<circle cx="${f1(acolyte.x + 220 * acolyte.k)}" cy="${f1(acolyte.y + 90 * acolyte.k)}" r="${f1(70 * acolyte.k * 2)}" fill="url(#sc-lantern)"/>`;
  const bolt = (() => {
    const g = generated.has('unit_plague_arbalester');
    const sx = g ? arb.fx + 16 : arb.x + 212 * arb.k;
    const sy = g ? arb.top + (arb.fy - arb.top) * 0.42 : arb.y + 139 * arb.k;
    const ex = sx + 70;
    return `
      <path d="M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(sy - 1)}" stroke="url(#sc-bolt)" stroke-width="5" stroke-linecap="round" filter="url(#f-blur2)" opacity=".9"/>
      <path d="M ${f1(sx)} ${f1(sy)} L ${f1(ex)} ${f1(sy - 1)}" stroke="url(#sc-bolt)" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M ${f1(ex + 5)} ${f1(sy - 1)} l -8 -3.2 l 2 3.2 l -2 3.2 Z" fill="#ffd9a0"/>`;
  })();

  // selected tile: white brackets under the commander and an arrow above
  const sel = (() => {
    const q = tileQuad(-1, 2);
    const L = 8;
    const br = (p, dx, dy) => `M ${f1(p[0] + dx * L)} ${f1(p[1])} L ${f1(p[0])} ${f1(p[1])} L ${f1(p[0] + dx * 1.4)} ${f1(p[1] + dy * (L - 1))}`;
    const d = `${br(q[0], 1, 1)} ${br(q[1], -1, 1)} ${br(q[2], -1, -1)} ${br(q[3], 1, -1)}`;
    return `
      <path d="${d}" fill="none" stroke="#f4efe4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#f-blur2)" opacity=".7"/>
      <path d="${d}" fill="none" stroke="#f4efe4" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(${f1(commander.fx)} ${f1(commander.top - 28)})"><path d="M -2.6 0 H 2.6 V 7 H 6.4 L 0 14 L -6.4 7 H -2.6 Z" fill="#f4efe4" stroke="#050408" stroke-width="1" stroke-linejoin="round"/></g>`;
  })();
  const alert = `<g transform="translate(${f1(herald.fx)} ${f1(herald.top - 22)})" fill="#e8302a" stroke="#1a0304" stroke-width=".8"><path d="M -2.2 0 H 2.2 L 1.2 8.4 H -1.2 Z"/><path d="M 0 9.6 l 2 2 l -2 2 l -2 -2 Z"/></g>`;

  // The board, landing included, is clipped to the right of the belfry's stepped foot.
  const b0 = project(-PAD, 0), b1 = project(COLS, 0), b2 = project(COLS, ROWS), b3 = project(-PAD, ROWS);
  const boardClip = `M 250 150 L 248 150 L 248 180 L 226 180 L 226 210 L 204 210 L 204 240 L 176 240 L 176 ${f1(b3[1] + 4)} L ${f1(b2[0] + 4)} ${f1(b2[1] + 4)} L ${f1(b1[0] + 4)} ${f1(b1[1] - 4)} L 250 ${f1(b0[1] - 4)} Z`;

  // --guide: scenery only, with the floor left blank. Attach it to the backdrop prompt as the
  // layout reference so a generated backdrop lines up with the board (art/gen/PROMPTS.md).
  if (process.argv.includes('--guide')) {
    const g = `<svg xmlns="http://www.w3.org/2000/svg" width="${DW * OUTS}" height="${DH * OUTS}" viewBox="0 0 ${DW} ${DH}">
      <defs>${COMMON_DEFS}</defs>
      ${sky()}${leftTower()}${backParapet()}
      <path d="${boardClip}" fill="#211d1e"/>
      <rect x="0" y="${f1(b3[1])}" width="${DW}" height="${f1(DH - b3[1])}" fill="#080607"/>
      ${cliff(170)}
    </svg>`;
    writeFileSync(join(OUT, 'backdrop_guide.png'), renderSvg(g));
    console.log('backdrop_guide.png written');
    return;
  }

  // shroud: columns 5-9
  const s0 = project(4, 0), s1 = project(COLS, 0), s2 = project(COLS, ROWS), s3 = project(4, ROWS);
  const shroudPoly = pathOf([[s0[0], s0[1] - 6], [s1[0], s1[1] - 6], [s2[0], s2[1] + 10], [s3[0], s3[1] + 10]]);
  // smoke bank: everything right of the shroud, rising over the skyline and sinking below the cliff
  const smokePoly = pathOf([[628, 196], [668, 150], [730, 118], [820, 84], [930, 62], [1060, 50], [1060, 620], [430, 620], [470, 500], [600, 440], [660, 380], [668, 300], [640, 240]]);
  const lowPoly = pathOf([[150, 620], [190, 470], [330, 436], [520, 428], [700, 430], [1060, 400], [1060, 620]]);

  const backlights = sprites.filter((s) => s.enemy).map((s) => {
    const rad = (s.fy - s.top) * 0.95;
    return `<ellipse cx="${f1(s.fx)}" cy="${f1((s.top + s.fy) / 2)}" rx="${f1(rad)}" ry="${f1(rad * 0.8)}" fill="url(#sc-backlight)"/>`;
  }).join('');

  // shapes deeper in the shroud: only an outline and a red glow where the head is
  const ghost = (name, x, y, h, flip) => {
    const m = META[name];
    const k = h / (m.frac * SPRITE_H);
    const ox = flip ? x + m.cx * k : x - m.cx * k;
    return `
      <use href="#spr-${name}" filter="url(#sc-sil)" opacity=".8" transform="translate(${f1(ox)} ${f1(y - 356 * k)}) scale(${(flip ? -k : k).toFixed(4)} ${k.toFixed(4)})"/>
      <ellipse cx="${f1(x)}" cy="${f1(y - h * 0.86)}" rx="${f1(h * 0.1)}" ry="${f1(h * 0.06)}" fill="#e02a1c" opacity=".5" filter="url(#f-blur2)"/>
      <circle cx="${f1(x - h * 0.035)}" cy="${f1(y - h * 0.86)}" r="1" fill="#ff5a3a"/><circle cx="${f1(x + h * 0.035)}" cy="${f1(y - h * 0.86)}" r="1" fill="#ff5a3a"/>`;
  };
  const ghosts = ghost('enemy_crypt_brute', 852, 246, 74, false) + ghost('enemy_blood_herald', 908, 330, 86, false);

  const r = rng(404);
  const ash = Array.from({ length: 70 }, () => {
    const x = r() * DW, y = r() * DH, rad = 0.4 + r() * 0.9;
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rad)}" fill="${r() < 0.4 ? '#ffb55a' : '#b9aab4'}" opacity="${(0.15 + r() * 0.5).toFixed(2)}"/>`;
  }).join('');

  // card art: generated card art, else a crop of the unit's sprite
  const cropOf = (name, placeholder) => {
    if (!generated.has(name)) return placeholder;
    const m = META[name];
    const w = Math.min(230, Math.max(150, m.frac * 384 * 0.62));
    return [m.cx - w / 2, m.top - 6, w];
  };
  const HAND = [
    { name: 'Cinder Acolyte', cost: 50, lines: ['Generates Ember', 'and lights a 3×3 area.'], sprite: 'unit_cinder_acolyte', crop: [30, 4, 200], selected: true },
    { name: 'Penitent Thrall', cost: 25, lines: ['Low HP, fast.', 'On death: grant', 'Shield.'], sprite: 'unit_penitent_thrall', crop: [46, 104, 160] },
    { name: 'Iron Inquisitor', cost: 75, lines: ['Attacks 2 tiles ahead.', 'More damage on', 'Scorched.'], sprite: 'unit_iron_inquisitor', crop: [46, 4, 200], badge: '+1' },
    { name: 'Plague Arbalester', cost: 100, lines: ['Pierces enemies', 'on Blight.'], sprite: 'unit_plague_arbalester', crop: [44, 20, 200] },
    { name: 'Hollow Bellringer', cost: 125, lines: ['Knockback all enemies', 'in lane.'], sprite: 'unit_hollow_bellringer', crop: [58, 26, 200], badge: '+2' },
  ];
  const FAN = [{ cx: 306, y: 424, a: -3.5 }, { cx: 412, y: 420, a: -1.5 }, { cx: 513, y: 419, a: 0 }, { cx: 615, y: 420, a: 1.5 }, { cx: 722, y: 425, a: 4.5 }];
  let hand = '';
  for (let i = 0; i < HAND.length; i++) {
    const c = HAND[i];
    const art = await genCover(c.sprite.replace('unit_', 'cardart_'), 160, 100, 6);
    hand += ui.card({ ...c, art, crop: cropOf(c.sprite, c.crop), cx: FAN[i].cx, y: FAN[i].y, angle: FAN[i].a, width: 102 });
  }

  const scenery = backdropHref ? backdrop(backdropHref) : `${sky()}${leftTower()}`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${DW * OUTS}" height="${DH * OUTS}" viewBox="0 0 ${DW} ${DH}">
  <defs>
    ${COMMON_DEFS}
    ${ui.UI_DEFS}
    ${spriteDefs}
    <linearGradient id="sc-hp-u" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f9a2a"/><stop offset="1" stop-color="#d8c84a"/></linearGradient>
    <linearGradient id="sc-hp-e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a1a1c"/><stop offset="1" stop-color="#e03a2c"/></linearGradient>
    <radialGradient id="sc-backlight" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b8362a" stop-opacity=".42"/><stop offset=".6" stop-color="#8a2020" stop-opacity=".14"/><stop offset="1" stop-color="#8a2020" stop-opacity="0"/></radialGradient>
    <clipPath id="sc-boardclip"><path d="${boardClip}"/></clipPath>
    <linearGradient id="sc-boardfade-g" gradientUnits="userSpaceOnUse" x1="${f1(s0[0] + 90)}" y1="0" x2="${f1(s1[0] + 20)}" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
    <mask id="sc-boardfade"><rect x="0" y="0" width="${DW}" height="${DH}" fill="url(#sc-boardfade-g)"/></mask>
    <radialGradient id="sc-lantern" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb050" stop-opacity=".5"/><stop offset=".4" stop-color="#ff8a30" stop-opacity=".15"/><stop offset="1" stop-color="#ff7a20" stop-opacity="0"/></radialGradient>
    <linearGradient id="sc-bolt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6a20" stop-opacity="0"/><stop offset=".5" stop-color="#ff9a3a"/><stop offset="1" stop-color="#fff0c0"/></linearGradient>
    <linearGradient id="sc-shroud" gradientUnits="userSpaceOnUse" x1="${f1(s0[0])}" y1="0" x2="${f1(s1[0])}" y2="0">
      <stop offset="0" stop-color="#070506" stop-opacity="0"/><stop offset=".3" stop-color="#070506" stop-opacity=".34"/><stop offset="1" stop-color="#070506" stop-opacity=".7"/>
    </linearGradient>
    <mask id="sc-smokemask"><g filter="url(#f-blur16)"><path d="${smokePoly}" fill="#fff"/></g></mask>
    <mask id="sc-lowmask"><g filter="url(#f-blur16)"><path d="${lowPoly}" fill="#fff"/></g></mask>
    <mask id="sc-wispmask"><g filter="url(#f-blur16)"><path d="${shroudPoly}" fill="#fff" opacity=".8"/><path d="${smokePoly}" fill="#fff"/></g></mask>
    <!-- smoke: grey value and density both come from the noise, so it reads as billows -->
    <filter id="sc-smoke" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".0055 .011" numOctaves="5" seed="21"/>
      <feColorMatrix type="matrix" values="0 0 0 .4 -.13  0 0 0 .36 -.12  0 0 0 .385 -.125  0 0 0 1.7 -.3"/>
    </filter>
    <filter id="sc-wisp" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".007 .019" numOctaves="5" seed="9"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .2  0 0 0 0 .18  0 0 0 0 .195  0 0 0 3 -1.4"/>
    </filter>
    <filter id="sc-sil" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0 0 0 0 .035  0 0 0 0 .025  0 0 0 0 .03  0 0 0 1 0"/></filter>
    <radialGradient id="sc-vig" cx=".5" cy=".5" r=".78"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
    <linearGradient id="sc-hudshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050304" stop-opacity=".6"/><stop offset="1" stop-color="#050304" stop-opacity="0"/></linearGradient>
    <linearGradient id="sc-below" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(b3[1] + 20)}" x2="0" y2="${DH}"><stop offset="0" stop-color="#070506" stop-opacity="0"/><stop offset=".35" stop-color="#070506" stop-opacity=".9"/><stop offset="1" stop-color="#070506"/></linearGradient>
  </defs>

  ${scenery}
  ${painted ? '' : `${backParapet()}
  <rect x="0" y="${f1(b3[1] + 20)}" width="${DW}" height="${f1(DH - b3[1] - 20)}" fill="url(#sc-below)"/>
  ${ruins()}`}

  <g clip-path="url(#sc-boardclip)">
    <image href="${uri(warped.png)}" x="${warped.x}" y="${warped.y}" width="${warped.w}" height="${warped.h}" mask="url(#sc-boardfade)"/>
  </g>
  ${painted ? '' : cliff(170)}
  ${bell ? bells(bell.href, { at: painted ? BELLS_PAINTED : undefined, w: painted ? 36 : 44, aspect: bell.aspect }) : bells(pngUri('bell_last_bell', 214), painted ? { at: BELLS_PAINTED, w: 34 } : {})}
  ${sprites.map((s) => s.shadow).join('')}
  ${painted ? '' : brazier(158, 322)}
  ${glow}
  ${sel}
  ${sprites.filter((s) => !s.enemy).map((s) => s.svg).join('\n')}
  ${bolt}

  <!-- shroud over columns 5-9, then the smoke bank with the enemies inside it -->
  <path d="${shroudPoly}" fill="url(#sc-shroud)"/>
  <rect x="0" y="0" width="${DW}" height="${DH}" fill="#0b090a" opacity=".7" mask="url(#sc-smokemask)"/>
  <rect x="0" y="0" width="${DW}" height="${DH}" filter="url(#sc-smoke)" opacity=".9" mask="url(#sc-smokemask)"/>
  ${ghosts}
  ${backlights}
  ${sprites.filter((s) => s.enemy).map((s) => s.svg).join('\n')}
  ${alert}
  <rect x="0" y="0" width="${DW}" height="${DH}" filter="url(#sc-wisp)" opacity=".45" mask="url(#sc-wispmask)"/>
  <rect x="0" y="0" width="${DW}" height="${DH}" filter="url(#sc-smoke)" opacity=".55" mask="url(#sc-lowmask)"/>

  ${ash}

  <!-- UI -->
  <rect x="0" y="0" width="${DW}" height="70" fill="url(#sc-hudshade)"/>
  ${ui.logo()}
  ${ui.hudBar()}
  ${ui.actPanel()}
  ${ui.gear()}
  ${ui.objective()}
  ${ui.legend()}
  ${ui.modifierPanel()}
  ${ui.portrait(portraitArt)}
  ${ui.stats()}
  ${hand}
  ${ui.pauseButton()}

  <rect width="${DW}" height="${DH}" fill="url(#sc-vig)"/>
</svg>`;

  const base = renderSvg(svg);
  writeFileSync(join(OUT, 'target_scene_v4_base.png'), base);
  const out = await finish(base);
  writeFileSync(join(OUT, 'target_scene_v4.png'), out);
  const small = await sharp(out).resize(DW, DH, { kernel: 'lanczos3' }).png().toBuffer();
  writeFileSync(join(OUT, 'target_scene_v4_1024.png'), small);
  const slots = [...generated, bell && 'bell_last_bell', backdropHref && 'bg_backdrop', portraitArt && 'portrait_commander'].filter(Boolean);
  console.log(`target_scene_v4.png written (${DW * OUTS}x${DH * OUTS}) in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  console.log(slots.length ? `generated art used: ${slots.join(', ')}` : 'no generated art in art/gen yet, placeholders used');
}

main().catch((e) => { console.error(e); process.exit(1); });
