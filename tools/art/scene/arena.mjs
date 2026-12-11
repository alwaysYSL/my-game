// The arena: a top-down board (stone tiles plus Blight / Scorched / Blood-Soaked overlays)
// that is warped onto a perspective quad, plus the math to place sprites on it.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SRC, rng, renderSvg, uri, f1 } from './util.mjs';

export const COLS = 9;
export const ROWS = 5;
// Screen-space corners of the board: top-left, top-right, bottom-right, bottom-left.
export const QUAD = [[322, 154], [1258, 154], [1312, 502], [268, 502]];
const TW = 264; // source pixels per tile (2x the tile asset's logical size)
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
  const h = gauss(A, b);
  return [...h, 1];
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

/** Board coordinates (u across 0..COLS, v down 0..ROWS) to screen pixels. */
export const project = (u, v) => apply(Hb, u, v);
/** Width in screen pixels of one column at (u, v). */
export const colWidth = (u, v) => {
  const [x1] = project(u - 0.5, v);
  const [x2] = project(u + 0.5, v);
  return Math.abs(x2 - x1);
};
/** Height in screen pixels of one row at (u, v). */
export const rowHeight = (u, v) => {
  const [, y1] = project(u, v - 0.5);
  const [, y2] = project(u, v + 0.5);
  return Math.abs(y2 - y1);
};
/** Screen-space polygon for a tile. */
export const tileQuad = (c, r) => [project(c, r), project(c + 1, r), project(c + 1, r + 1), project(c, r + 1)];

// ---------- tile variants ----------
const baseTile = readFileSync(join(SRC, 'tile_crypt_stone.svg'), 'utf8');
const CRACKS = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
function tileVariant(k) {
  let s = baseTile.replace(/seed="(\d+)"/g, (_, n) => `seed="${Number(n) + k * 17}"`);
  if (k === 1) s = s.replace(CRACKS, `${CRACKS.slice(0, -1)} transform="translate(132 0) scale(-1 1)">`);
  if (k === 2) s = s.replace(CRACKS, `${CRACKS.slice(0, -1)} transform="translate(0 92) scale(1 -1)">`);
  return renderSvg(s);
}

// ---------- status overlays (drawn in top-down tile space, 264x184 per tile) ----------
const blight = (cx, cy, rot, s) => `
  <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${rot}) scale(${s})">
    <ellipse rx="96" ry="64" fill="url(#ov-blight-glow)"/>
    <path d="M -66 6 C -72 -20, -44 -42, -12 -36 C 14 -50, 58 -38, 64 -8 C 76 14, 50 40, 18 36 C -8 50, -54 40, -66 6 Z" fill="url(#ov-blight)" opacity=".93"/>
    <path d="M -66 6 C -72 -20, -44 -42, -12 -36 C 14 -50, 58 -38, 64 -8 C 76 14, 50 40, 18 36 C -8 50, -54 40, -66 6 Z" fill="none" stroke="#d3ec6a" stroke-width="2" opacity=".5"/>
    <ellipse cx="-22" cy="-12" rx="22" ry="9" fill="#e3f58e" opacity=".3" transform="rotate(-12 -22 -12)"/>
    <g fill="none" stroke="#e8f89a" stroke-width="1.8" opacity=".75">
      <circle cx="-30" cy="4" r="5"/><circle cx="10" cy="-6" r="3.6"/><circle cx="34" cy="10" r="6"/><circle cx="-6" cy="18" r="3"/>
    </g>
    <g fill="#6f8a22" opacity=".9"><circle cx="-76" cy="14" r="3.4"/><circle cx="74" cy="-14" r="3"/><circle cx="52" cy="44" r="2.6"/></g>
  </g>`;

const scorch = (cx, cy, rot, s) => `
  <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${rot}) scale(${s})">
    <ellipse rx="100" ry="66" fill="url(#ov-scorch-glow)"/>
    <path d="M -62 4 L -50 -18 L -26 -26 L -6 -40 L 20 -28 L 46 -32 L 64 -10 L 60 14 L 38 32 L 8 28 L -16 42 L -44 28 Z" fill="#0b0607" opacity=".78" filter="url(#ov-soft)"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M -54 6 L -36 -4 L -26 8 L -8 -6 L 6 10 L 28 -2 L 40 12 L 58 2 M -8 -6 L -12 -24 M 28 -2 L 34 -20 M -26 8 L -30 24" stroke="#ff4a14" stroke-width="6" opacity=".85" filter="url(#ov-soft)"/>
      <path d="M -54 6 L -36 -4 L -26 8 L -8 -6 L 6 10 L 28 -2 L 40 12 L 58 2 M -8 -6 L -12 -24 M 28 -2 L 34 -20 M -26 8 L -30 24" stroke="#ffc27a" stroke-width="1.8"/>
    </g>
    <g fill="#ffb060"><circle cx="-20" cy="-18" r="1.8"/><circle cx="22" cy="18" r="1.6"/><circle cx="44" cy="-16" r="1.4"/><circle cx="-44" cy="20" r="1.4"/></g>
  </g>`;

const blood = (cx, cy, rot, s) => `
  <g transform="translate(${f1(cx)} ${f1(cy)}) rotate(${rot}) scale(${s})">
    <path d="M -62 2 C -64 -24, -30 -34, 0 -30 C 34 -38, 66 -20, 62 6 C 66 28, 30 38, 0 34 C -34 42, -66 26, -62 2 Z" fill="url(#ov-blood)" opacity=".94"/>
    <path d="M -50 -6 C -34 -22, 6 -24, 30 -16" fill="none" stroke="#b3333e" stroke-width="2.4" opacity=".5" stroke-linecap="round"/>
    <ellipse cx="-16" cy="-8" rx="16" ry="6" fill="#c0424c" opacity=".22" transform="rotate(-10 -16 -8)"/>
    <g fill="#3d0a10"><circle cx="-76" cy="-6" r="4"/><circle cx="72" cy="20" r="3.2"/><circle cx="40" cy="-40" r="2.6"/><circle cx="-34" cy="44" r="2.8"/></g>
  </g>`;

const OVERLAYS = [
  [blight, 3, 2, -6, 0.95, 4, -2], [blight, 5, 3, 14, 0.85, -10, 6], [blight, 2, 0, 4, 0.8, 6, 4],
  [scorch, 4, 1, 8, 1.0, 0, 0], [scorch, 6, 3, -10, 0.95, 8, -4], [scorch, 5, 2, 20, 0.8, -14, 10],
  [blood, 6, 1, 6, 0.95, 0, 6], [blood, 4, 4, -8, 0.9, 12, 0], [blood, 7, 2, 12, 0.85, -6, -4],
];

const OVERLAY_DEFS = `
  <radialGradient id="ov-blight" cx=".4" cy=".4" r=".75"><stop offset="0" stop-color="#c8e64e"/><stop offset=".55" stop-color="#7f9d26"/><stop offset="1" stop-color="#364610"/></radialGradient>
  <radialGradient id="ov-blight-glow"><stop offset="0" stop-color="#a0d82c" stop-opacity=".42"/><stop offset="1" stop-color="#a0d82c" stop-opacity="0"/></radialGradient>
  <radialGradient id="ov-scorch-glow"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".38"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>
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
      tiles += `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#000" opacity="${(r() * 0.2).toFixed(3)}"/>`;
      if ((row + col) % 2 === 0) tiles += `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#fff" opacity=".03"/>`;
    }
  }

  const overlays = OVERLAYS.map(([fn, c, rw, rot, s, dx, dy]) =>
    fn(c * TW + TW / 2 + dx * 2, rw * TH + TH / 2 + dy * 2, rot, s * 1.5)).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
    <defs>
      ${OVERLAY_DEFS}
      ${variants.map((v, i) => `<image id="tv${i}" width="${TW}" height="${TH}" href="${uri(v)}"/>`).join('')}
      <linearGradient id="bd-warm" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#ff8a3a" stop-opacity=".26"/><stop offset=".3" stop-color="#ff8a3a" stop-opacity=".05"/><stop offset=".45" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#050307" stop-opacity=".5"/>
      </linearGradient>
      <linearGradient id="bd-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".7" stop-color="#000" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${SW}" height="${SH}" fill="#0a080d"/>
    ${tiles}
    ${overlays}
    <rect width="${SW}" height="${SH}" fill="url(#bd-warm)"/>
    <rect width="${SW}" height="${SH}" fill="url(#bd-far)"/>
  </svg>`;
  return { png: renderSvg(svg), w: SW, h: SH };
}

/** Warp the top-down board onto QUAD. Returns a PNG plus its screen-space offset. */
export async function warpBoard(topdown, ss = 2) {
  const { data, info } = await sharp(topdown.png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const sw = info.width;
  const sh = info.height;
  const xs = QUAD.map((p) => p[0]);
  const ys = QUAD.map((p) => p[1]);
  const bx = Math.floor(Math.min(...xs)) - 2;
  const by = Math.floor(Math.min(...ys)) - 2;
  const bw = Math.ceil(Math.max(...xs)) + 2 - bx;
  const bh = Math.ceil(Math.max(...ys)) + 2 - by;
  const ow = bw * ss;
  const oh = bh * ss;
  const out = Buffer.alloc(ow * oh * 4);

  for (let py = 0; py < oh; py++) {
    const sy = by + (py + 0.5) / ss;
    for (let px = 0; px < ow; px++) {
      const sx = bx + (px + 0.5) / ss;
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
      for (let k = 0; k < 4; k++) {
        const top = data[i00 + k] * (1 - tx) + data[i10 + k] * tx;
        const bot = data[i01 + k] * (1 - tx) + data[i11 + k] * tx;
        out[o + k] = top * (1 - ty) + bot * ty;
      }
    }
  }
  const png = await sharp(out, { raw: { width: ow, height: oh, channels: 4 } })
    .resize(bw, bh, { kernel: 'lanczos3' })
    .png()
    .toBuffer();
  return { png, x: bx, y: by, w: bw, h: bh };
}
