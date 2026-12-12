// The arena, in the reference's 1024x576 design space: a top-down board (procedural stone slabs plus
// Blight / Scorched / Blood-Soaked overlays) warped onto a perspective quad, plus the maths to
// stand sprites on it.
import sharp from 'sharp';
import { rng, renderSvg, uri, f1 } from './util.mjs';
import { genPath } from './assets.mjs';

export const COLS = 9;
export const ROWS = 5;
// Design-space corners of the 9x5 grid: top-left, top-right, bottom-right, bottom-left,
// measured off the reference. Columns 5-9 sit in the shroud.
export const QUAD_REF = [[251, 162], [755, 162], [798, 374], [208, 374]];
// The same grid as painted into art/gen/bg_backdrop: nine columns counted from the painted
// floor's left border, measured off its grout lines (vanishing line x = 517).
export const QUAD_PAINTED = [[246, 164], [734, 164], [769, 375], [203, 375]];
export const QUAD = genPath('bg_backdrop') ? QUAD_PAINTED : QUAD_REF;
// Flagstones left of the grid (the landing where the commander stands). Same plane, same
// homography, so board coordinates u = -PAD..0 address them.
export const PAD = 3;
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

// ---------- stone slabs (top-down, 264x184 per tile) ----------
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

/** One worn slab: chipped outline, mottling, cracks and a bevel lit from the top-left. */
function tileSvg(seed) {
  const r = rng(seed);
  const g = 4; // half the grout width
  const cx = TW / 2, cy = TH / 2;
  const pts = [];
  const side = (x0, y0, x1, y1, n) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      const d = (i === 0 ? 3 + r() * 5 : r() < 0.16 ? 5 + r() * 7 : r() * 2.6);
      const l = Math.hypot(cx - x, cy - y);
      pts.push([x + ((cx - x) / l) * d, y + ((cy - y) / l) * d]);
    }
  };
  side(g, g, TW - g, g, 6); side(TW - g, g, TW - g, TH - g, 4); side(TW - g, TH - g, g, TH - g, 6); side(g, TH - g, g, g, 4);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${f1(x)} ${f1(y)}`).join(' ') + ' Z';
  const k = 0.82 + r() * 0.34;

  let cracks = '';
  const nCr = Math.floor(r() * 3.4);
  for (let c = 0; c < nCr; c++) {
    let x, y, ang;
    const e = Math.floor(r() * 4);
    if (e === 0) { x = 20 + r() * (TW - 40); y = g; ang = Math.PI / 2; }
    else if (e === 1) { x = TW - g; y = 20 + r() * (TH - 40); ang = Math.PI; }
    else if (e === 2) { x = 20 + r() * (TW - 40); y = TH - g; ang = -Math.PI / 2; }
    else { x = g; y = 20 + r() * (TH - 40); ang = 0; }
    let path = `M ${f1(x)} ${f1(y)}`;
    let branch = '';
    const n = 3 + Math.floor(r() * 5);
    for (let i = 0; i < n; i++) {
      ang += (r() - 0.5) * 1.5;
      const len = 14 + r() * 26;
      x += Math.cos(ang) * len; y += Math.sin(ang) * len;
      path += ` L ${f1(x)} ${f1(y)}`;
      if (r() < 0.3) { const a2 = ang + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6); branch += ` M ${f1(x)} ${f1(y)} L ${f1(x + Math.cos(a2) * 22)} ${f1(y + Math.sin(a2) * 22)}`; }
    }
    cracks += `<path d="${path}${branch}" stroke="#060405" stroke-width="2.8"/><path d="${path}${branch}" stroke="#a39a92" stroke-width="1" opacity=".4" transform="translate(1.8 1.8)"/>`;
  }
  const stain = r() < 0.5 ? `<ellipse cx="${f1(40 + r() * 180)}" cy="${f1(40 + r() * 100)}" rx="${f1(30 + r() * 30)}" ry="${f1(14 + r() * 14)}" fill="#070506" opacity=".4" filter="url(#b3)"/>` : '';

  return renderSvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 ${TW} ${TH}">
    <defs>
      <linearGradient id="base" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${shade('#625c57', k)}"/><stop offset="1" stop-color="${shade('#3d3835', k)}"/></linearGradient>
      <filter id="m1" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="4" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 .03  0 0 0 0 .02  0 0 0 0 .03  0 0 0 2.4 -.95"/></filter>
      <filter id="m2" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".04 .05" numOctaves="4" seed="${seed + 5}"/><feColorMatrix type="matrix" values="0 0 0 0 .72  0 0 0 0 .67  0 0 0 0 .63  0 0 0 2.2 -1.15"/></filter>
      <filter id="m3" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="${seed + 9}"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.8 -.8"/></filter>
      <filter id="b3" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
      <clipPath id="c"><path d="${d}"/></clipPath>
    </defs>
    <rect width="${TW}" height="${TH}" fill="#070506"/>
    <g clip-path="url(#c)">
      <rect width="${TW}" height="${TH}" fill="url(#base)"/>
      <rect width="${TW}" height="${TH}" filter="url(#m1)" opacity=".6"/>
      <rect width="${TW}" height="${TH}" filter="url(#m2)" opacity=".2"/>
      <rect width="${TW}" height="${TH}" filter="url(#m3)" opacity=".35"/>
      ${stain}
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">${cracks}</g>
      <path d="${d}" fill="none" stroke="#b5aba2" stroke-width="5" opacity=".42" transform="translate(2.5 2.5)"/>
      <path d="${d}" fill="none" stroke="#050304" stroke-width="7" opacity=".7" transform="translate(-3 -3)"/>
    </g>
    <path d="${d}" fill="none" stroke="#050304" stroke-width="2.2"/>
  </svg>`);
}

// ---------- status overlays (top-down tile space) ----------
/** Splat outline: alternating long and short radii, smoothed with quadratic midpoints. */
function splat(r, n, rx, ry, spike) {
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.18;
    const k = i % 2 ? 1 - spike * (0.6 + r() * 0.4) : 0.86 + r() * 0.3;
    return [Math.cos(a) * rx * k, Math.sin(a) * ry * k];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M ${mid(p[n - 1], p[0]).map(f1).join(' ')}`;
  for (let i = 0; i < n; i++) d += ` Q ${p[i].map(f1).join(' ')} ${mid(p[i], p[(i + 1) % n]).map(f1).join(' ')}`;
  return d + ' Z';
}

function blight(cx, cy, seed, s) {
  const r = rng(seed);
  const stain = splat(r, 14, 104, 62, 0.3);
  const body = splat(r, 22, 92, 54, 0.66);
  const core = splat(r, 12, 40, 22, 0.3);
  const drops = Array.from({ length: 12 }, () => {
    const a = r() * Math.PI * 2, k = 1.05 + r() * 0.45;
    return `<circle cx="${f1(Math.cos(a) * 104 * k)}" cy="${f1(Math.sin(a) * 62 * k)}" r="${f1(1.6 + r() * 3.4)}"/>`;
  }).join('');
  const bubbles = Array.from({ length: 6 }, () => `<circle cx="${f1((r() - 0.5) * 80)}" cy="${f1((r() - 0.5) * 44)}" r="${f1(2 + r() * 4.5)}"/>`).join('');
  return `
  <g transform="translate(${f1(cx)} ${f1(cy)}) scale(${s})">
    <ellipse rx="170" ry="110" fill="url(#ov-blight-glow)"/>
    <path d="${stain}" fill="#55701a" opacity=".5" filter="url(#ov-soft)"/>
    <path d="${body}" fill="#0c1204" opacity=".6" transform="translate(3 4)"/>
    <path d="${body}" fill="url(#ov-blight)" opacity=".95"/>
    <path d="${body}" fill="none" stroke="#2a380a" stroke-width="2.4" opacity=".8"/>
    <path d="${core}" fill="#f1fb9a" opacity=".6" filter="url(#ov-soft)"/>
    <g fill="#a9cf34" opacity=".9">${drops}</g>
    <g fill="none" stroke="#f1fbb0" stroke-width="1.6" opacity=".7">${bubbles}</g>
  </g>`;
}

function scorch(cx, cy, seed, s) {
  const r = rng(seed);
  let arms = '';
  for (let i = 0; i < 9; i++) {
    let a = (i / 9) * Math.PI * 2 + (r() - 0.5) * 0.4;
    let rad = 16;
    let d = `M ${f1(Math.cos(a) * rad * 1.5)} ${f1(Math.sin(a) * rad)}`;
    const n = 3 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      a += (r() - 0.5) * 0.7; rad += 12 + r() * 14;
      const x = Math.cos(a) * rad * 1.5, y = Math.sin(a) * rad;
      d += ` L ${f1(x)} ${f1(y)}`;
      if (r() < 0.4) { const a2 = a + (r() < 0.5 ? 0.8 : -0.8); d += ` L ${f1(x + Math.cos(a2) * 20)} ${f1(y + Math.sin(a2) * 13)} M ${f1(x)} ${f1(y)}`; }
    }
    arms += d + ' ';
  }
  const rubble = Array.from({ length: 7 }, (_, i) => {
    const x = (r() - 0.5) * 70, y = (r() - 0.5) * 30 - 4, w = 12 + r() * 20, h = 9 + r() * 14;
    const pts = [[x - w, y + h * 0.6], [x - w * 0.6, y - h * 0.5], [x + w * 0.1, y - h], [x + w * 0.8, y - h * 0.3], [x + w, y + h * 0.6]];
    const pd = pts.map((q, j) => `${j ? 'L' : 'M'} ${f1(q[0])} ${f1(q[1])}`).join(' ');
    return `<path d="${pd} Z" fill="${i % 2 ? '#1a1415' : '#100c0d'}" stroke="#050304" stroke-width="1.6"/><path d="M ${f1(pts[1][0])} ${f1(pts[1][1])} L ${f1(pts[2][0])} ${f1(pts[2][1])} L ${f1(pts[3][0])} ${f1(pts[3][1])}" fill="none" stroke="#7a5a52" stroke-width="1.6" opacity=".8"/>`;
  }).join('');
  const embers = Array.from({ length: 10 }, () => `<circle cx="${f1((r() - 0.5) * 190)}" cy="${f1((r() - 0.5) * 110)}" r="${f1(1 + r() * 1.6)}"/>`).join('');
  return `
  <g transform="translate(${f1(cx)} ${f1(cy)}) scale(${s})">
    <ellipse rx="150" ry="98" fill="url(#ov-scorch-glow)"/>
    <ellipse rx="86" ry="50" fill="#0a0506" opacity=".7" filter="url(#ov-soft)"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${arms}" stroke="#e02a12" stroke-width="9" opacity=".8" filter="url(#ov-soft)"/>
      <path d="${arms}" stroke="#ff5a2a" stroke-width="3.4"/>
      <path d="${arms}" stroke="#ffd09a" stroke-width="1.2"/>
    </g>
    ${rubble}
    <g fill="#ffb060">${embers}</g>
  </g>`;
}

function blood(cx, cy, seed, s) {
  const r = rng(seed);
  const body = splat(r, 18, 108, 64, 0.35);
  const drops = Array.from({ length: 9 }, () => {
    const a = r() * Math.PI * 2, k = 1.05 + r() * 0.4;
    return `<circle cx="${f1(Math.cos(a) * 108 * k)}" cy="${f1(Math.sin(a) * 64 * k)}" r="${f1(2 + r() * 3.4)}"/>`;
  }).join('');
  return `
  <g transform="translate(${f1(cx)} ${f1(cy)}) scale(${s})">
    <path d="${body}" fill="url(#ov-blood)" opacity=".92"/>
    <path d="${splat(r, 12, 60, 30, 0.3)}" fill="#a82a34" opacity=".28" filter="url(#ov-soft)" transform="translate(-14 -8)"/>
    <g fill="#4a0a12">${drops}</g>
  </g>`;
}

// [fn, column, row, tile tint, scale]  (columns/rows are 0-based)
const OVERLAYS = [
  [blight, 3, 2, '#7da01e', 1], [blight, 3, 4, '#7da01e', 1.05],
  [scorch, 4, 1, '#a01c12', 1], [scorch, 5, 2, '#a01c12', 1], [scorch, 4, 3, '#a01c12', 1],
  [blood, 4, 4, '#7a0c14', 1], [blood, 6, 3, '#7a0c14', 0.85],
];

const OVERLAY_DEFS = `
  <radialGradient id="ov-blight" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#d8ee5a"/><stop offset=".55" stop-color="#9cc02c"/><stop offset="1" stop-color="#4c6414"/></radialGradient>
  <radialGradient id="ov-blight-glow"><stop offset="0" stop-color="#b4e030" stop-opacity=".5"/><stop offset="1" stop-color="#a0d82c" stop-opacity="0"/></radialGradient>
  <radialGradient id="ov-scorch-glow"><stop offset="0" stop-color="#ff4a1f" stop-opacity=".55"/><stop offset="1" stop-color="#e0301a" stop-opacity="0"/></radialGradient>
  <radialGradient id="ov-blood" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#7a141c"/><stop offset="1" stop-color="#30070b"/></radialGradient>
  <filter id="ov-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter>
`;

// ---------- build ----------
/** `overlaysOnly`: no slabs and no lighting, for a painted backdrop that already has the floor. */
export async function buildBoard({ overlaysOnly = false } = {}) {
  const NV = 8;
  const variants = Array.from({ length: NV }, (_, i) => tileSvg(101 + i * 13));
  const r = rng(31);
  const SW = (COLS + PAD) * TW;
  const SH = ROWS * TH;
  const X0 = PAD * TW; // source x of grid column 0

  let tiles = '';
  for (let row = 0; row < ROWS; row++) {
    for (let col = -PAD; col < COLS; col++) {
      const x = X0 + col * TW;
      const y = row * TH;
      tiles += `<use href="#tv${Math.floor(r() * NV)}" x="${x}" y="${y}"/>`;
      tiles += `<rect x="${x}" y="${y}" width="${TW}" height="${TH}" fill="#000" opacity="${((col < 0 ? 0.1 : 0) + r() * 0.3).toFixed(3)}"/>`;
    }
  }

  const overlays = OVERLAYS.map(([fn, c, rw, tint, s], i) => `
    <rect x="${X0 + c * TW + 5}" y="${rw * TH + 5}" width="${TW - 10}" height="${TH - 10}" fill="${tint}" opacity="${fn === blight ? 0.12 : 0.3}"/>
    ${fn(X0 + c * TW + TW / 2, rw * TH + TH / 2, 300 + i * 7, s)}`).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">
    <defs>
      ${OVERLAY_DEFS}
      ${variants.map((v, i) => `<image id="tv${i}" width="${TW}" height="${TH}" href="${uri(v)}"/>`).join('')}
      <radialGradient id="bd-warm" gradientUnits="userSpaceOnUse" cx="${X0 - 1.6 * TW}" cy="${3.6 * TH}" r="${3.6 * TW}">
        <stop offset="0" stop-color="#ff9a4a" stop-opacity=".34"/><stop offset=".5" stop-color="#ff8a3a" stop-opacity=".1"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="bd-dark" gradientUnits="userSpaceOnUse" x1="${X0 + 4 * TW}" y1="0" x2="${SW}" y2="0">
        <stop offset="0" stop-color="#050307" stop-opacity="0"/><stop offset="1" stop-color="#050307" stop-opacity=".6"/>
      </linearGradient>
      <linearGradient id="bd-far" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".7" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${overlaysOnly ? overlays : `<rect width="${SW}" height="${SH}" fill="#0a0809"/>
    ${tiles}
    ${overlays}
    <rect width="${SW}" height="${SH}" fill="url(#bd-warm)"/>
    <rect width="${SW}" height="${SH}" fill="url(#bd-dark)"/>
    <rect width="${SW}" height="${SH}" fill="url(#bd-far)"/>`}
  </svg>`;
  return { png: renderSvg(svg), w: SW, h: SH };
}

/**
 * Warp the top-down board (landing included) onto the plane of QUAD. `out` is the output pixels per design unit.
 * Returns a PNG plus its placement in design units.
 */
export async function warpBoard(topdown, out = 2) {
  const ss = 2; // extra supersampling for clean quad edges
  const k = out * ss;
  const { data, info } = await sharp(topdown.png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const sw = info.width;
  const sh = info.height;
  const ext = [project(-PAD, 0), project(COLS, 0), project(COLS, ROWS), project(-PAD, ROWS)];
  const xs = ext.map((p) => p[0]);
  const ys = ext.map((p) => p[1]);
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
      if (u < -PAD || v < 0 || u >= COLS || v >= ROWS) continue;
      const fx = ((u + PAD) / (COLS + PAD)) * sw - 0.5;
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
