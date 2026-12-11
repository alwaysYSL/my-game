// The arena, in the reference's 1024x576 design space: a top-down board (stone tiles plus
// Blight / Scorched / Blood-Soaked overlays) warped onto a perspective quad, plus the maths to
// stand sprites on it.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SRC, rng, renderSvg, uri, f1 } from './util.mjs';

export const COLS = 9;
export const ROWS = 5;
// Design-space corners of the board: top-left, top-right, bottom-right, bottom-left.
// Column 1 is the commander's column; columns 5-9 sit in the shroud.
export const QUAD = [[182, 163], [830, 163], [872, 401], [148, 401]];
const TW = 264; // source pixels per tile
const TH = 184;

// ---------- homography ----------
function gauss(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
    [M[i], M[p]] = [M[p], M[i]];
    for (let r = i + 1; r < n; r++) {
      const f = M[r][i] / M[i][i];
      for (let c = i; c <= n; c++) M[r][c] -= f * M[i][c];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let c = i + 1; c < n; c++) s -= M[i][c] * x[c];
    x[i] = s / M[i][i];
  }
  return x;
}

function solveHomography(src, dst) {
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  return [...gauss(A, b), 1];
}

function invert3(m) {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det,
    B / det, (a * i - c * g) / det, -(a * f - c * d) / det,
    C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
}

const apply = (m, x, y) => {
  const w = m[6] * x + m[7] * y + m[8];
  return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w];
};

const Hb = solveHomography([[0, 0], [COLS, 0], [COLS, ROWS], [0, ROWS]], QUAD);
const Hinv = invert3(Hb);

/** Board coordinates (u across 0..COLS, v down 0..ROWS) to design-space pixels. */
export const project = (u, v) => apply(Hb, u, v);
export const colWidth = (u, v) => Math.abs(project(u + 0.5, v)[0] - project(u - 0.5, v)[0]);
export const rowHeight = (u, v) => Math.abs(project(u, v + 0.5)[1] - project(u, v - 0.5)[1]);
export const tileQuad = (c, r) => [project(c, r), project(c + 1, r), project(c + 1, r + 1), project(c, r + 1)];

// ---------- tile variants ----------
const baseTile = readFileSync(join(SRC, 'tile_crypt_stone.svg'), 'utf8');
const CRACKS = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
function tileVariant(k) {
  let s = baseTile.replace(/seed="(\d+)"/g, (_, n) => `seed="${Number(n) + k * 17}"`);
  // warmer, browner stone than the purple-grey of the first sample
  s = s.replace('#4b434e', '#524b44').replace('#2a252d', '#2d2825').replace('stop-color="#0a080d"', 'stop-color="#0a0809"');
  if (k === 1) s = s.replace(CRACKS, `${CRACKS.slice(0, -1)} transform="translate(132 0) scale(-1 1)">`);
  if (k === 2) s = s.replace(CRACKS, `${CRACKS.slice(0, -1)} transform="translate(0 92) scale(1 -1)">`);
  return renderSvg(s);
}

// ---------- status overlays (top-down tile space, 264x184 per tile) ----------
const blight = (cx, cy, rot, s) => `
  <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${rot}) scale(${s})">
    <ellipse rx="100" ry="66" fill="url(#ov-blight-glow)"/>
    <path d="M -66 6 C -74 -16, -52 -34, -30 -30 C -22 -44, 0 -46, 10 -36 C 26 -48, 56 -40, 62 -16 C 78 -8, 76 14, 62 20 C 64 38, 40 44, 24 36 C 10 48, -22 46, -30 36 C -50 44, -72 28, -66 6 Z" fill="url(#ov-blight)" opacity=".94"/>
    <path d="M -66 6 C -74 -16, -52 -34, -30 -30 C -22 -44, 0 -46, 10 -36 C 26 -48, 56 -40, 62 -16 C 78 -8, 76 14, 62 20 C 64 38, 40 44, 24 36 C 10 48, -22 46, -30 36 C -50 44, -72 28, -66 6 Z" fill="none" stroke="#2c3a0c" stroke-width="3" opacity=".8"/>
    <ellipse cx="-22" cy="-14" rx="24" ry="9" fill="#e3f58e" opacity=".3" transform="rotate(-12 -22 -14)"/>
    <g fill="none" stroke="#e8f89a" stroke-width="1.8" opacity=".75">
      <circle cx="-30" cy="4" r="5"/><circle cx="10" cy="-8" r="3.6"/><circle cx="36" cy="10" r="6.4"/><circle cx="-6" cy="20" r="3"/><circle cx="44" cy="-18" r="3"/>
    </g>
    <g fill="#7a9a26" opacity=".9"><circle cx="-82" cy="14" r="3.6"/><circle cx="82" cy="-14" r="3"/><circle cx="58" cy="50" r="2.8"/><circle cx="-60" cy="46" r="2.4"/></g>
  </g>`;

const scorch = (cx, cy, rot, s) => `
  <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${rot}) scale(${s})">
    <ellipse rx="104" ry="68" fill="url(#ov-scorch-glow)"/>
    <path d="M -64 4 L -52 -20 L -28 -28 L -8 -42 L 20 -30 L 48 -34 L 66 -12 L 62 14 L 40 34 L 8 30 L -16 44 L -46 30 Z" fill="#0b0607" opacity=".82" filter="url(#ov-soft)"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M -56 6 L -38 -4 L -28 8 L -8 -8 L 6 10 L 28 -4 L 40 12 L 60 2 M -8 -8 L -14 -26 M 28 -4 L 36 -22 M -28 8 L -32 26 M 40 12 L 46 28" stroke="#ff4a14" stroke-width="7" opacity=".85" filter="url(#ov-soft)"/>
      <path d="M -56 6 L -38 -4 L -28 8 L -8 -8 L 6 10 L 28 -4 L 40 12 L 60 2 M -8 -8 L -14 -26 M 28 -4 L 36 -22 M -28 8 L -32 26 M 40 12 L 46 28" stroke="#ffc27a" stroke-width="2"/>
    </g>
    <g fill="#ffb060"><circle cx="-20" cy="-20" r="2"/><circle cx="22" cy="20" r="1.8"/><circle cx="44" cy="-18" r="1.6"/><circle cx="-46" cy="22" r="1.6"/><circle cx="2" cy="-36" r="1.4"/></g>
  </g>`;

const blood = (cx, cy, rot, s) => `
  <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${rot}) scale(${s})">
    <path d="M -64 4 C -68 -16, -50 -30, -26 -26 C -14 -40, 12 -38, 20 -26 C 40 -36, 66 -22, 62 0 C 72 12, 60 32, 38 30 C 28 42, 4 40, -4 32 C -22 42, -50 34, -48 20 C -62 20, -66 12, -64 4 Z" fill="url(#ov-blood)" opacity=".95"/>
    <path d="M -50 -4 C -34 -20, 6 -22, 32 -14" fill="none" stroke="#b3333e" stroke-width="2.6" opacity=".5" stroke-linecap="round"/>
    <ellipse cx="-16" cy="-8" rx="18" ry="6" fill="#c0424c" opacity=".22" transform="rotate(-10 -16 -8)"/>
    <g fill="#3d0a10"><circle cx="-80" cy="-6" r="4"/><circle cx="76" cy="22" r="3.2"/><circle cx="44" cy="-44" r="2.6"/><circle cx="-34" cy="48" r="3"/><circle cx="-62" cy="34" r="2.2"/></g>
    <path d="M 62 0 L 92 -6 M 40 30 L 54 52 M -48 20 L -74 34" stroke="#3d0a10" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;

// [fn, column, row, rotation, scale, dx, dy]  (columns/rows are 0-based)
const OVERLAYS = [
  [blight, 3, 2, -6, 1.0, 4, -2], [blight, 3, 4, 14, 0.95, -10, 6], [blight, 2, 0, 4, 0.7, 6, 4],
  [scorch, 4, 1, 8, 1.0, 0, 0], [scorch, 5, 2, -10, 0.95, 8, -4], [scorch, 4, 3, 20, 0.9, -14, 10],
  [blood, 6, 1, 6, 0.9, 0, 6], [blood, 5, 4, -8, 0.9, 12, 0], [blood, 7, 3, 12, 0.85, -6, -4],
];

const OVERLAY_DEFS = `
  <radialGradient id="ov-blight" cx=".4" cy=".4" r=".75"><stop offset="0" stop-color="#c8e64e"/><stop offset=".55" stop-color="#86a528"/><stop offset="1" stop-color="#3d4e12"/></radialGradient>
  <radialGradient id="ov-blight-glow"><stop offset="0" stop-color="#a0d82c" stop-opacity=".45"/><stop offset="1" stop-color="#a0d82c" stop-opacity="0"/></radialGradient>
  <radialGradient id="ov-scorch-glow"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".42"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>
  <radialGradient id="ov-blood" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#6a131b"/><stop offset="1" stop-color="#2b070b"/></radialGradient>
  <filter id="ov-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
`;

// ---------- build ----------
export async function buildBoard() {
  const variants = [0, 1, 2].map(tileVariant);
  const r = rng(31);
  const SW = COLS * TW;
  const SH = ROWS * TH;

  let tiles = '';
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const x = col * TW;
      const y = row * TH;
      tiles += `<use href="#tv${Math.floor(r() * 3)}" x="${x}" y="${y}"/>`;
      tiles += `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#000" opacity="${(r() * 0.22).toFixed(3)}"/>`;
      if ((row + col) % 2 === 0) tiles += `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#fff" opacity=".035"/>`;
    }
  }

  const overlays = OVERLAYS.map(([fn, c, rw, rot, s, dx, dy]) =>
    fn(c * TW + TW / 2 + dx * 2, rw * TH + TH / 2 + dy * 2, rot, s * 1.55)).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
    <defs>
      ${OVERLAY_DEFS}
      ${variants.map((v, i) => `<image id="tv${i}" width="${TW}" height="${TH}" href="${uri(v)}"/>`).join('')}
      <linearGradient id="bd-warm" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ff8a3a" stop-opacity=".22"/><stop offset=".25" stop-color="#ff8a3a" stop-opacity=".04"/><stop offset=".4" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#050307" stop-opacity=".45"/>
      </linearGradient>
      <linearGradient id="bd-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".36"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${SW}" height="${SH}" fill="#0a0809"/>
    ${tiles}
    ${overlays}
    <rect width="${SW}" height="${SH}" fill="url(#bd-warm)"/>
    <rect width="${SW}" height="${SH}" fill="url(#bd-far)"/>
  </svg>`;
  return { png: renderSvg(svg), w: SW, h: SH };
}

/**
 * Warp the top-down board onto QUAD. `out` is the output pixels per design unit.
 * Returns a PNG plus its placement in design units.
 */
export async function warpBoard(topdown, out = 2) {
  const ss = 2; // extra supersampling for clean quad edges
  const k = out * ss;
  const { data, info } = await sharp(topdown.png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const sw = info.width;
  const sh = info.height;
  const xs = QUAD.map((p) => p[0]);
  const ys = QUAD.map((p) => p[1]);
  const bx = Math.floor(Math.min(...xs)) - 2;
  const by = Math.floor(Math.min(...ys)) - 2;
  const bw = Math.ceil(Math.max(...xs)) + 2 - bx;
  const bh = Math.ceil(Math.max(...ys)) + 2 - by;
  const ow = bw * k;
  const oh = bh * k;
  const buf = Buffer.alloc(ow * oh * 4);

  for (let py = 0; py < oh; py++) {
    const sy = by + (py + 0.5) / k;
    for (let px = 0; px < ow; px++) {
      const sx = bx + (px + 0.5) / k;
      const [u, v] = apply(Hinv, sx, sy);
      if (u < 0 || v < 0 || u >= COLS || v >= ROWS) continue;
      const fx = (u / COLS) * sw - 0.5;
      const fy = (v / ROWS) * sh - 0.5;
      const x0 = Math.max(0, Math.min(sw - 2, Math.floor(fx)));
      const y0 = Math.max(0, Math.min(sh - 2, Math.floor(fy)));
      const tx = Math.min(1, Math.max(0, fx - x0));
      const ty = Math.min(1, Math.max(0, fy - y0));
      const i00 = (y0 * sw + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + sw * 4;
      const i11 = i01 + 4;
      const o = (py * ow + px) * 4;
      for (let c = 0; c < 4; c++) {
        const top = data[i00 + c] * (1 - tx) + data[i10 + c] * tx;
        const bot = data[i01 + c] * (1 - tx) + data[i11 + c] * tx;
        buf[o + c] = top * (1 - ty) + bot * ty;
      }
    }
  }
  const png = await sharp(buf, { raw: { width: ow, height: oh, channels: 4 } })
    .resize(bw * out, bh * out, { kernel: 'lanczos3' })
    .png()
    .toBuffer();
  return { png, x: bx, y: by, w: bw, h: bh };
}
