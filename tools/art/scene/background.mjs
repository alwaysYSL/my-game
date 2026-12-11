// Everything behind the arena: sky, blood moon, gothic skyline, the cathedral wall with the three
// Last Bells, torches and brazier, the back parapet. All drawn in code (SVG).
import { W, H, rng, f1, pngUri, icons } from './util.mjs';
import { project } from './arena.mjs';

const WALL_W = 312;
const WALL_TOP = 54;

function skyline(seed, baseY, xFrom, xTo, { minH, maxH, fill, op, windows = 0 }) {
  const r = rng(seed);
  let x = xFrom;
  let d = '';
  let wins = '';
  while (x < xTo) {
    const w = 24 + r() * 40;
    const h = minH + r() * (maxH - minH);
    const k = r();
    if (k < 0.45) {
      const bh = h * 0.55;
      d += `M ${f1(x)} ${baseY} V ${f1(baseY - bh)} L ${f1(x + w * 0.08)} ${f1(baseY - bh)} L ${f1(x + w / 2)} ${f1(baseY - h)} L ${f1(x + w * 0.92)} ${f1(baseY - bh)} L ${f1(x + w)} ${f1(baseY - bh)} V ${baseY} Z `;
      d += `M ${f1(x - 2)} ${f1(baseY - bh)} L ${f1(x + 3)} ${f1(baseY - bh - 15)} L ${f1(x + 8)} ${f1(baseY - bh)} Z M ${f1(x + w - 8)} ${f1(baseY - bh)} L ${f1(x + w - 3)} ${f1(baseY - bh - 15)} L ${f1(x + w + 2)} ${f1(baseY - bh)} Z `;
      if (r() < windows) wins += `<path d="M ${f1(x + w / 2 - 3)} ${f1(baseY - bh * 0.5)} v -9 q 3 -5 6 0 v 9 Z" fill="#ff6a3a" opacity="${(0.3 + r() * 0.4).toFixed(2)}"/>`;
    } else if (k < 0.75) {
      const bh = h * 0.5;
      d += `M ${f1(x)} ${baseY} V ${f1(baseY - bh)} L ${f1(x + w / 2)} ${f1(baseY - bh - h * 0.25)} L ${f1(x + w)} ${f1(baseY - bh)} V ${baseY} Z `;
      if (r() < windows) wins += `<rect x="${f1(x + w / 2 - 2)}" y="${f1(baseY - bh * 0.6)}" width="4" height="8" fill="#ff6a3a" opacity="${(0.3 + r() * 0.4).toFixed(2)}"/>`;
    } else {
      d += `M ${f1(x + w * 0.35)} ${baseY} V ${f1(baseY - h * 0.6)} L ${f1(x + w * 0.5)} ${f1(baseY - h * 1.2)} L ${f1(x + w * 0.65)} ${f1(baseY - h * 0.6)} V ${baseY} Z `;
    }
    x += w * (0.55 + r() * 0.5);
  }
  return `<path d="${d}" fill="${fill}" opacity="${op}"/>${wins}`;
}

function cathedral(x, baseY, s, fill) {
  const p = (px, py) => `${f1(x + px * s)} ${f1(baseY - py * s)}`;
  const tower = (tx) => `M ${p(tx, 0)} V ${f1(baseY - 250 * s)} L ${p(tx - 4, 250)} L ${p(tx + 34, 340)} L ${p(tx + 72, 250)} L ${p(tx + 68, 250)} V ${baseY} Z`;
  return `
    <g fill="${fill}">
      <path d="M ${p(0, 0)} V ${f1(baseY - 250 * s)} L ${p(36, 340)} L ${p(72, 250)} V ${baseY} Z"/>
      <path d="M ${p(168, 0)} V ${f1(baseY - 250 * s)} L ${p(204, 340)} L ${p(240, 250)} V ${baseY} Z"/>
      <path d="M ${p(72, 0)} V ${f1(baseY - 190 * s)} L ${p(120, 262)} L ${p(168, 190)} V ${baseY} Z"/>
      <path d="M ${p(-6, 250)} L ${p(2, 264)} L ${p(10, 250)} Z M ${p(62, 250)} L ${p(70, 264)} L ${p(78, 250)} Z M ${p(162, 250)} L ${p(170, 264)} L ${p(178, 250)} Z M ${p(230, 250)} L ${p(238, 264)} L ${p(246, 250)} Z"/>
      <path d="M ${p(72, 120)} Q ${p(40, 150)} ${p(-30, 60)} L ${p(-30, 0)} L ${p(72, 0)} Z"/>
      <path d="M ${p(168, 120)} Q ${p(200, 150)} ${p(270, 60)} L ${p(270, 0)} L ${p(168, 0)} Z"/>
    </g>
    <circle cx="${f1(x + 120 * s)}" cy="${f1(baseY - 150 * s)}" r="${f1(24 * s)}" fill="#b02a2a" opacity=".32"/>
    <circle cx="${f1(x + 120 * s)}" cy="${f1(baseY - 150 * s)}" r="${f1(24 * s)}" fill="none" stroke="${fill}" stroke-width="${f1(3 * s)}"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M ${f1(x + 120 * s)} ${f1(baseY - 150 * s)} L ${f1(x + 120 * s + Math.cos((i * Math.PI) / 4) * 24 * s)} ${f1(baseY - 150 * s + Math.sin((i * Math.PI) / 4) * 24 * s)}" stroke="${fill}" stroke-width="${f1(1.8 * s)}"/>`).join('')}
    <g fill="#ff6a3a" opacity=".22">
      <path d="M ${p(30, 150)} v ${f1(-26 * s)} q ${f1(5 * s)} ${f1(-9 * s)} ${f1(10 * s)} 0 v ${f1(26 * s)} Z"/>
      <path d="M ${p(198, 150)} v ${f1(-26 * s)} q ${f1(5 * s)} ${f1(-9 * s)} ${f1(10 * s)} 0 v ${f1(26 * s)} Z"/>
      <path d="M ${p(104, 90)} v ${f1(-30 * s)} q ${f1(5 * s)} ${f1(-9 * s)} ${f1(10 * s)} 0 v ${f1(30 * s)} Z"/>
    </g>`;
}

function flame(cx, base, h, w, id) {
  const t = (k) => base - h * k;
  return `
    <g>
      <path d="M ${f1(cx - w)} ${f1(base)} C ${f1(cx - w * 1.5)} ${f1(t(0.45))}, ${f1(cx - w * 0.3)} ${f1(t(0.6))}, ${f1(cx)} ${f1(t(1))} C ${f1(cx + w * 0.3)} ${f1(t(0.6))}, ${f1(cx + w * 1.5)} ${f1(t(0.45))}, ${f1(cx + w)} ${f1(base)} Z" fill="#e0561a"/>
      <path d="M ${f1(cx - w * 0.66)} ${f1(base)} C ${f1(cx - w)} ${f1(t(0.4))}, ${f1(cx - w * 0.2)} ${f1(t(0.5))}, ${f1(cx + w * 0.1)} ${f1(t(0.82))} C ${f1(cx + w * 0.3)} ${f1(t(0.5))}, ${f1(cx + w)} ${f1(t(0.4))}, ${f1(cx + w * 0.66)} ${f1(base)} Z" fill="#ff9a30"/>
      <path d="M ${f1(cx - w * 0.34)} ${f1(base)} C ${f1(cx - w * 0.5)} ${f1(t(0.3))}, ${f1(cx)} ${f1(t(0.4))}, ${f1(cx)} ${f1(t(0.58))} C ${f1(cx + w * 0.1)} ${f1(t(0.4))}, ${f1(cx + w * 0.5)} ${f1(t(0.3))}, ${f1(cx + w * 0.34)} ${f1(base)} Z" fill="#ffe2a0"/>
    </g>`;
}

function hangingLantern(x, y) {
  return `
    <path d="M ${x} -10 V ${y - 6}" stroke="#0b080d" stroke-width="2" stroke-dasharray="4 2.2"/>
    <circle cx="${x}" cy="${y + 14}" r="62" fill="url(#bg-warm)" opacity=".75"/>
    <path d="M ${x - 8} ${y + 4} L ${x} ${y - 5} L ${x + 8} ${y + 4} Z" fill="#14101a"/>
    <rect x="${x - 7}" y="${y + 4}" width="14" height="20" rx="1.6" fill="#14101a"/>
    <rect x="${x - 4.6}" y="${y + 6.4}" width="9.2" height="15" fill="#ffb347"/>
    <path d="M ${x} ${y + 20} C ${x - 3} ${y + 16}, ${x - 3} ${y + 12}, ${x} ${y + 8} C ${x + 3} ${y + 12}, ${x + 3} ${y + 16}, ${x} ${y + 20} Z" fill="#fff4cc"/>
    <rect x="${x - 9}" y="${y + 24}" width="18" height="3.4" rx="1.2" fill="#14101a"/>`;
}

function banner(x, y, w, h) {
  const m = x + w / 2;
  return `
    <g>
      <rect x="${x - 3}" y="${y - 6}" width="${w + 6}" height="5" rx="2" fill="url(#g-bronze-v)"/>
      <circle cx="${x - 3}" cy="${y - 3.5}" r="3.2" fill="url(#g-bronze-v)"/><circle cx="${x + w + 3}" cy="${y - 3.5}" r="3.2" fill="url(#g-bronze-v)"/>
      <path d="M ${x} ${y} H ${x + w} V ${y + h} L ${m} ${y + h - 20} L ${x} ${y + h} Z" fill="url(#bg-banner)"/>
      <path d="M ${x + 3} ${y + 3} H ${x + w - 3} V ${y + h - 12} L ${m} ${y + h - 26} L ${x + 3} ${y + h - 12} Z" fill="none" stroke="#c9a05a" stroke-width=".9" opacity=".55"/>
      <circle cx="${m}" cy="${y + 40}" r="${w * 0.3}" fill="#12080b" stroke="url(#g-bronze)" stroke-width="1.6"/>
      ${icons.flame(m - w * 0.2, y + 40 - w * 0.2, w * 0.4)}
      <path d="M ${x} ${y} H ${x + w} V ${y + h} L ${m} ${y + h - 20} L ${x} ${y + h} Z" fill="url(#bg-banner-shade)"/>
    </g>`;
}

function torch(x, y) {
  return `
    <circle cx="${x}" cy="${y - 20}" r="110" fill="url(#bg-warm)" opacity=".85"/>
    <path d="M ${x - 2.5} ${y + 16} L ${x + 2.5} ${y + 16} L ${x + 3.5} ${y - 2} L ${x - 3.5} ${y - 2} Z" fill="#241a14"/>
    <path d="M ${x - 8} ${y - 2} H ${x + 8} L ${x + 6} ${y - 10} H ${x - 6} Z" fill="#15110f"/>
    ${flame(x, y - 8, 30, 8, 't')}
    <g fill="#ffd27a"><circle cx="${x + 9}" cy="${y - 34}" r="1.2" opacity=".8"/><circle cx="${x - 7}" cy="${y - 42}" r="1" opacity=".6"/><circle cx="${x + 3}" cy="${y - 52}" r=".9" opacity=".5"/></g>`;
}

function brazier(x, y) {
  return `
    <circle cx="${x}" cy="${y - 50}" r="210" fill="url(#bg-warm)"/>
    <path d="M ${x - 28} ${y - 24} L ${x - 20} ${y} L ${x + 20} ${y} L ${x + 28} ${y - 24} Z" fill="#1a1416"/>
    <path d="M ${x - 32} ${y - 28} H ${x + 32} L ${x + 28} ${y - 20} H ${x - 28} Z" fill="#2a2227"/>
    <path d="M ${x - 32} ${y - 28} H ${x + 32}" stroke="#ffb060" stroke-width="1.2" opacity=".7"/>
    <path d="M ${x - 14} ${y} L ${x - 24} ${y + 22} M ${x + 14} ${y} L ${x + 24} ${y + 22}" stroke="#15110f" stroke-width="5" stroke-linecap="round"/>
    ${flame(x - 14, y - 26, 54, 12, 'a')}${flame(x + 12, y - 26, 62, 13, 'b')}${flame(x, y - 26, 84, 16, 'c')}
    <g fill="#ffd27a"><circle cx="${x + 20}" cy="${y - 96}" r="1.5" opacity=".9"/><circle cx="${x - 18}" cy="${y - 108}" r="1.2" opacity=".7"/><circle cx="${x + 6}" cy="${y - 124}" r="1.1" opacity=".6"/><circle cx="${x + 30}" cy="${y - 80}" r="1" opacity=".6"/></g>`;
}

export function background() {
  const r = rng(77);
  const alcoves = [178, 302, 426];
  const XC = 118;

  // ---- wall stonework
  let blocks = '';
  const shades = ['#2a2430', '#322b38', '#262029', '#2f2934', '#2b2531'];
  for (let i = 0; i < 16; i++) {
    const y = WALL_TOP + 18 + i * 31;
    let x = i % 2 ? -30 : -6;
    while (x < WALL_W) {
      const w = 46 + r() * 36;
      blocks += `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="31" fill="${shades[Math.floor(r() * shades.length)]}" stroke="#08060a" stroke-width="1.5"/>`;
      x += w;
    }
  }

  const alcoveSvg = alcoves.map((yc) => {
    const x0 = XC - 60, x1 = XC + 60, ys = yc - 18, ya = yc - 60, yb = yc + 62;
    const arch = `M ${x0} ${yb} V ${ys} C ${x0} ${ys - 32}, ${XC - 26} ${ya + 20}, ${XC} ${ya} C ${XC + 26} ${ya + 20}, ${x1} ${ys - 32}, ${x1} ${ys} V ${yb} Z`;
    return `
      <path d="${arch}" fill="url(#bg-alcove)"/>
      <ellipse cx="${XC}" cy="${yc - 10}" rx="44" ry="58" fill="url(#bg-window)"/>
      <path d="${arch}" fill="none" stroke="#06040a" stroke-width="12" stroke-linejoin="round"/>
      <path d="${arch}" fill="none" stroke="url(#bg-stone-frame)" stroke-width="8" stroke-linejoin="round"/>
      <path d="${arch}" fill="none" stroke="#7a6e82" stroke-width="1" opacity=".5" transform="translate(1.5 -1.5)"/>
      <rect x="${x0 - 8}" y="${yb}" width="${x1 - x0 + 16}" height="9" fill="#2a2430" stroke="#06040a" stroke-width="1.4"/>
      <image href="${pngUri('bell_last_bell', 214)}" x="${XC - 41}" y="${yc - 48}" width="82" height="107"/>`;
  }).join('');

  const skyTop = H * 0.0;
  return `
  <defs>
    <linearGradient id="bg-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a1322"/><stop offset=".45" stop-color="#22101a"/><stop offset="1" stop-color="#0b070c"/>
    </linearGradient>
    <radialGradient id="bg-horizon" cx=".62" cy=".48" r=".6">
      <stop offset="0" stop-color="#a02a2a" stop-opacity=".42"/><stop offset="1" stop-color="#a02a2a" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bg-moon" cx=".45" cy=".42" r=".6">
      <stop offset="0" stop-color="#e0583e"/><stop offset=".55" stop-color="#b3302c"/><stop offset="1" stop-color="#7a1a22"/>
    </radialGradient>
    <radialGradient id="bg-moonglow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#c8402e" stop-opacity=".55"/><stop offset=".5" stop-color="#8a1f26" stop-opacity=".2"/><stop offset="1" stop-color="#8a1f26" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="bg-warm" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffa545" stop-opacity=".6"/><stop offset=".35" stop-color="#ff7a28" stop-opacity=".22"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bg-wall" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#0d0a11" stop-opacity=".55"/><stop offset=".6" stop-color="#0d0a11" stop-opacity=".1"/><stop offset="1" stop-color="#0d0a11" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bg-wall-top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050307" stop-opacity=".7"/><stop offset="1" stop-color="#050307" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bg-alcove" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c0a10"/><stop offset="1" stop-color="#07050a"/>
    </linearGradient>
    <radialGradient id="bg-window" cx=".5" cy=".4" r=".5">
      <stop offset="0" stop-color="#b43a32" stop-opacity=".55"/><stop offset="1" stop-color="#b43a32" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bg-stone-frame" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#5a5063"/><stop offset=".5" stop-color="#383240"/><stop offset="1" stop-color="#241f2c"/>
    </linearGradient>
    <linearGradient id="bg-banner" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#4a0b12"/><stop offset=".6" stop-color="#8a1a22"/><stop offset="1" stop-color="#b8402c"/>
    </linearGradient>
    <linearGradient id="bg-banner-shade" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".5" stop-color="#050307" stop-opacity="0"/><stop offset="1" stop-color="#050307" stop-opacity=".55"/>
    </linearGradient>
    <linearGradient id="bg-fogband" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8a7a94" stop-opacity="0"/><stop offset=".5" stop-color="#8a7a94" stop-opacity=".32"/><stop offset="1" stop-color="#8a7a94" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- sky -->
  <rect width="${W}" height="${H}" fill="url(#bg-sky)"/>
  <rect width="${W}" height="${H}" fill="url(#bg-horizon)"/>
  <circle cx="1040" cy="104" r="300" fill="url(#bg-moonglow)"/>
  <circle cx="1040" cy="104" r="68" fill="url(#bg-moon)"/>
  <g filter="url(#f-blur4)" fill="#1c0a14">
    <ellipse cx="1030" cy="92" rx="110" ry="6" opacity=".65"/>
    <ellipse cx="1060" cy="118" rx="96" ry="5" opacity=".55"/>
    <ellipse cx="1020" cy="140" rx="70" ry="4" opacity=".4"/>
  </g>

  <!-- skyline -->
  ${skyline(5, 330, 300, 1600, { minH: 70, maxH: 190, fill: '#2a1426', op: 0.85, windows: 0.3 })}
  ${cathedral(1330, 360, 0.95, '#1a0c18')}
  ${skyline(9, 360, 300, 1330, { minH: 50, maxH: 150, fill: '#150a15', op: 0.95, windows: 0.4 })}
  <rect x="0" y="330" width="${W}" height="60" fill="url(#bg-fogband)"/>
  <rect x="0" y="110" width="${W}" height="70" fill="url(#bg-fogband)" opacity=".7"/>

  ${hangingLantern(600, 58)}${hangingLantern(900, 40)}${hangingLantern(1240, 66)}

  <!-- cathedral wall -->
  <rect x="0" y="${WALL_TOP}" width="${WALL_W}" height="500" fill="#221c27"/>
  ${blocks}
  <rect x="0" y="${WALL_TOP}" width="${WALL_W}" height="500" fill="url(#bg-wall)"/>
  <rect x="0" y="${WALL_TOP}" width="${WALL_W}" height="150" fill="url(#bg-wall-top)"/>
  ${alcoveSvg}
  ${banner(10, WALL_TOP + 20, 30, 190)}
  ${banner(10, 306, 30, 150)}
  ${banner(222, WALL_TOP + 20, 30, 150)}
  <!-- cornice -->
  <rect x="0" y="${WALL_TOP - 4}" width="${WALL_W + 8}" height="22" fill="#171219" stroke="#06040a" stroke-width="1.6"/>
  <rect x="0" y="${WALL_TOP - 4}" width="${WALL_W + 8}" height="3" fill="#6f6478" opacity=".5"/>
  ${Array.from({ length: 22 }, (_, i) => `<rect x="${4 + i * 14}" y="${WALL_TOP + 8}" width="8" height="7" fill="#2c2531"/>`).join('')}
  <rect x="${WALL_W}" y="${WALL_TOP - 4}" width="6" height="500" fill="#07050a"/>
  ${torch(214, alcoves[0] - 16)}
  ${torch(214, alcoves[1] - 16)}
  ${torch(300, 120)}

  <!-- back parapet behind the board -->
  ${(() => {
    const [x0, y0] = project(0, 0);
    const [x1] = project(9, 0);
    let s = `<path d="M ${f1(x0 - 14)} ${y0 - 4} H ${f1(x1 + 14)} V ${y0 - 26} H ${f1(x0 - 14)} Z" fill="#171219" stroke="#06040a" stroke-width="1.6"/>`;
    for (let x = x0 - 10; x < x1 + 10; x += 30) s += `<rect x="${f1(x)}" y="${y0 - 40}" width="17" height="16" fill="#1d1722" stroke="#06040a" stroke-width="1.4"/>`;
    s += `<rect x="${f1(x0 - 14)}" y="${y0 - 26}" width="${f1(x1 - x0 + 28)}" height="2.4" fill="#7a6e82" opacity=".35"/>`;
    return s;
  })()}`;
}

/** Foreground props drawn after the board: the front ledge, skulls, chains, and the brazier. */
export function foreground() {
  const [lx, ly] = project(0, 5);
  const [rx] = project(9, 5);
  const ledge = `
    <path d="M ${f1(lx)} ${f1(ly)} H ${f1(rx)} L ${f1(rx + 8)} ${f1(ly + 24)} H ${f1(lx - 8)} Z" fill="url(#fg-ledge)"/>
    <path d="M ${f1(lx)} ${f1(ly)} H ${f1(rx)}" stroke="#8a7e94" stroke-width="1.6" opacity=".6"/>
    <path d="M ${f1(lx - 8)} ${f1(ly + 24)} H ${f1(rx + 8)}" stroke="#050307" stroke-width="3"/>
    ${Array.from({ length: 10 }, (_, i) => {
      const [x] = project(i, 5);
      return `<path d="M ${f1(x)} ${f1(ly + 1)} L ${f1(x - 1.4 * (i - 4.5) + (i < 4.5 ? -2 : 2))} ${f1(ly + 24)}" stroke="#08060a" stroke-width="1.6" opacity=".75"/>`;
    }).join('')}`;
  const skulls = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".85">
    ${icons.skull(-12, -24, 24, '#8d836f')}${icons.skull(8, -14, 18, '#756c5c')}${icons.skull(-26, -12, 16, '#645c4f')}</g>`;
  return `
  <defs>
    <linearGradient id="fg-ledge" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3d3645"/><stop offset=".4" stop-color="#241f2b"/><stop offset="1" stop-color="#0c0a10"/>
    </linearGradient>
  </defs>
  ${ledge}
  ${skulls(f1(lx + 60), f1(ly + 20), 1)}
  ${skulls(f1(rx - 80), f1(ly + 22), 0.9)}
  ${brazier(250, 520)}`;
}
