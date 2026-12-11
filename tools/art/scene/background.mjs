// Everything behind and around the arena, in the reference's 1024x576 design space:
// sky, blood moon, cathedral facade, spires, the left tower with the three Last Bells,
// banners, lamps, brazier, the back balustrade and the front face of the platform.
import { rng, f1, pngUri, icons } from './util.mjs';
import { project, QUAD } from './arena.mjs';

export const DW = 1024;
export const DH = 576;

const ogive = (cx, top, bottom, w) => {
  const x0 = cx - w / 2, x1 = cx + w / 2, spring = top + w * 0.7;
  return `M ${f1(x0)} ${f1(bottom)} V ${f1(spring)} C ${f1(x0)} ${f1(spring - w * 0.5)}, ${f1(cx - w * 0.16)} ${f1(top + w * 0.2)}, ${f1(cx)} ${f1(top)} C ${f1(cx + w * 0.16)} ${f1(top + w * 0.2)}, ${f1(x1)} ${f1(spring - w * 0.5)}, ${f1(x1)} ${f1(spring)} V ${f1(bottom)} Z`;
};

function flame(cx, base, h, w) {
  const t = (k) => base - h * k;
  return `
    <path d="M ${f1(cx - w)} ${f1(base)} C ${f1(cx - w * 1.5)} ${f1(t(0.45))}, ${f1(cx - w * 0.3)} ${f1(t(0.6))}, ${f1(cx)} ${f1(t(1))} C ${f1(cx + w * 0.3)} ${f1(t(0.6))}, ${f1(cx + w * 1.5)} ${f1(t(0.45))}, ${f1(cx + w)} ${f1(base)} Z" fill="#e0561a"/>
    <path d="M ${f1(cx - w * 0.66)} ${f1(base)} C ${f1(cx - w)} ${f1(t(0.4))}, ${f1(cx - w * 0.2)} ${f1(t(0.5))}, ${f1(cx + w * 0.1)} ${f1(t(0.82))} C ${f1(cx + w * 0.3)} ${f1(t(0.5))}, ${f1(cx + w)} ${f1(t(0.4))}, ${f1(cx + w * 0.66)} ${f1(base)} Z" fill="#ff9a30"/>
    <path d="M ${f1(cx - w * 0.34)} ${f1(base)} C ${f1(cx - w * 0.5)} ${f1(t(0.3))}, ${f1(cx)} ${f1(t(0.4))}, ${f1(cx)} ${f1(t(0.58))} C ${f1(cx + w * 0.1)} ${f1(t(0.4))}, ${f1(cx + w * 0.5)} ${f1(t(0.3))}, ${f1(cx + w * 0.34)} ${f1(base)} Z" fill="#ffe2a0"/>`;
}

function lamp(x, y) {
  return `
    <circle cx="${x}" cy="${y + 8}" r="46" fill="url(#bg-warm)" opacity=".85"/>
    <path d="M ${x - 6} ${y} L ${x} ${y - 7} L ${x + 6} ${y} Z" fill="#14100e"/>
    <rect x="${x - 5}" y="${y}" width="10" height="15" rx="1.2" fill="#14100e"/>
    <rect x="${x - 3.4}" y="${y + 2}" width="6.8" height="11" fill="#ffb347"/>
    <path d="M ${x} ${y + 12} C ${x - 2.4} ${y + 9}, ${x - 2.4} ${y + 6}, ${x} ${y + 3.4} C ${x + 2.4} ${y + 6}, ${x + 2.4} ${y + 9}, ${x} ${y + 12} Z" fill="#fff4cc"/>
    <rect x="${x - 6.4}" y="${y + 15}" width="12.8" height="2.6" rx="1" fill="#14100e"/>`;
}

function banner(x, y, w, h) {
  const m = x + w / 2;
  return `
    <rect x="${x - 2}" y="${y - 4}" width="${w + 4}" height="3.4" rx="1.4" fill="url(#g-bronze-v)"/>
    <path d="M ${x} ${y} H ${x + w} V ${y + h} L ${m} ${y + h - 11} L ${x} ${y + h} Z" fill="url(#bg-banner)"/>
    <path d="M ${x + 2} ${y + 2} H ${x + w - 2} V ${y + h - 8} L ${m} ${y + h - 16} L ${x + 2} ${y + h - 8} Z" fill="none" stroke="#c9a05a" stroke-width=".7" opacity=".55"/>
    <circle cx="${m}" cy="${y + w * 0.9}" r="${w * 0.3}" fill="#12080b" stroke="#c9a05a" stroke-width="1"/>
    ${icons.flame(m - w * 0.2, y + w * 0.9 - w * 0.2, w * 0.4)}
    <path d="M ${x} ${y} H ${x + w} V ${y + h} L ${m} ${y + h - 11} L ${x} ${y + h} Z" fill="url(#bg-banner-shade)"/>`;
}

function skyline(seed, baseY, xFrom, xTo, { minH, maxH, fill, op, windows = 0 }) {
  const r = rng(seed);
  let x = xFrom;
  let d = '';
  let wins = '';
  while (x < xTo) {
    const w = 15 + r() * 26;
    const h = minH + r() * (maxH - minH);
    const k = r();
    if (k < 0.5) {
      const bh = h * 0.55;
      d += `M ${f1(x)} ${baseY} V ${f1(baseY - bh)} L ${f1(x + w / 2)} ${f1(baseY - h)} L ${f1(x + w)} ${f1(baseY - bh)} V ${baseY} Z `;
      d += `M ${f1(x - 1)} ${f1(baseY - bh)} L ${f1(x + 2)} ${f1(baseY - bh - 9)} L ${f1(x + 5)} ${f1(baseY - bh)} Z M ${f1(x + w - 5)} ${f1(baseY - bh)} L ${f1(x + w - 2)} ${f1(baseY - bh - 9)} L ${f1(x + w + 1)} ${f1(baseY - bh)} Z `;
      if (r() < windows) wins += `<path d="M ${f1(x + w / 2 - 2)} ${f1(baseY - bh * 0.5)} v -6 q 2 -3.4 4 0 v 6 Z" fill="#ff6a3a" opacity="${(0.3 + r() * 0.4).toFixed(2)}"/>`;
    } else if (k < 0.8) {
      const bh = h * 0.5;
      d += `M ${f1(x)} ${baseY} V ${f1(baseY - bh)} L ${f1(x + w / 2)} ${f1(baseY - bh - h * 0.3)} L ${f1(x + w)} ${f1(baseY - bh)} V ${baseY} Z `;
    } else {
      d += `M ${f1(x + w * 0.35)} ${baseY} V ${f1(baseY - h * 0.6)} L ${f1(x + w * 0.5)} ${f1(baseY - h * 1.2)} L ${f1(x + w * 0.65)} ${f1(baseY - h * 0.6)} V ${baseY} Z `;
    }
    x += w * (0.5 + r() * 0.5);
  }
  return `<path d="${d}" fill="${fill}" opacity="${op}"/>${wins}`;
}

// The big cathedral facade behind the left half of the board.
function facade() {
  const rim = '#7a3226';
  const body = '#1d1517';
  const tower = (x0, w, apexY, bodyTop) => `
    <path d="M ${x0} 170 V ${bodyTop} L ${x0 + w / 2} ${apexY} L ${x0 + w} ${bodyTop} V 170 Z" fill="${body}"/>
    <path d="M ${x0 + w / 2} ${apexY} L ${x0 + w} ${bodyTop} V 170" fill="none" stroke="${rim}" stroke-width="1" opacity=".7"/>
    <path d="M ${x0 - 3} ${bodyTop + 2} L ${x0 + 1} ${bodyTop - 14} L ${x0 + 5} ${bodyTop + 2} Z M ${x0 + w - 5} ${bodyTop + 2} L ${x0 + w - 1} ${bodyTop - 14} L ${x0 + w + 3} ${bodyTop + 2} Z" fill="${body}"/>
    <path d="${ogive(x0 + w / 2, bodyTop + 18, bodyTop + 58, 12)}" fill="#ff9a40" opacity=".55"/>
    <path d="${ogive(x0 + w / 2, bodyTop + 66, bodyTop + 100, 10)}" fill="#ff6a3a" opacity=".35"/>`;
  return `
    <g>
      <path d="M 316 170 V 108 L 416 38 L 516 108 V 170 Z" fill="${body}"/>
      <path d="M 416 38 L 516 108 V 170" fill="none" stroke="${rim}" stroke-width="1.2" opacity=".7"/>
      ${tower(266, 50, 6, 78)}
      ${tower(516, 50, -6, 70)}
      ${tower(584, 34, 36, 84)}
      <path d="M 316 150 Q 300 120 296 104 L 316 104 Z M 516 150 Q 532 120 536 104 L 516 104 Z" fill="${body}"/>
      <path d="${ogive(416, 78, 152, 62)}" fill="#c8601c"/>
      <path d="${ogive(416, 78, 152, 62)}" fill="url(#bg-glasswin)"/>
      <path d="${ogive(416, 78, 152, 62)}" fill="none" stroke="#0a0708" stroke-width="3"/>
      <path d="M 416 84 V 152 M 400 100 V 152 M 432 100 V 152 M 392 118 H 440" stroke="#0a0708" stroke-width="2.4" fill="none"/>
      <circle cx="416" cy="62" r="13" fill="#b02a2a" opacity=".55"/>
      <circle cx="416" cy="62" r="13" fill="none" stroke="#0a0708" stroke-width="2.2"/>
      ${Array.from({ length: 8 }, (_, i) => `<path d="M 416 62 L ${f1(416 + Math.cos((i * Math.PI) / 4) * 13)} ${f1(62 + Math.sin((i * Math.PI) / 4) * 13)}" stroke="#0a0708" stroke-width="1.4"/>`).join('')}
    </g>`;
}

export function sky() {
  return `
  <defs>
    <linearGradient id="bg-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2d1019"/><stop offset=".3" stop-color="#3c1519"/><stop offset=".55" stop-color="#21100f"/><stop offset="1" stop-color="#0b0809"/>
    </linearGradient>
    <radialGradient id="bg-moon" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#e45a3e"/><stop offset=".6" stop-color="#b8302a"/><stop offset="1" stop-color="#7a1a20"/></radialGradient>
    <radialGradient id="bg-moonglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d0402e" stop-opacity=".6"/><stop offset=".5" stop-color="#8a1f26" stop-opacity=".22"/><stop offset="1" stop-color="#8a1f26" stop-opacity="0"/></radialGradient>
    <radialGradient id="bg-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffa545" stop-opacity=".6"/><stop offset=".35" stop-color="#ff7a28" stop-opacity=".22"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></radialGradient>
    <radialGradient id="bg-glasswin" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#ffc060" stop-opacity=".9"/><stop offset="1" stop-color="#c0481c" stop-opacity=".2"/></radialGradient>
    <linearGradient id="bg-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a52" stop-opacity="0"/><stop offset=".6" stop-color="#8a5a52" stop-opacity=".3"/><stop offset="1" stop-color="#8a5a52" stop-opacity="0"/></linearGradient>
    <linearGradient id="bg-banner" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a0b12"/><stop offset=".6" stop-color="#8a1a22"/><stop offset="1" stop-color="#b8402c"/></linearGradient>
    <linearGradient id="bg-banner-shade" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#050307" stop-opacity="0"/><stop offset="1" stop-color="#050307" stop-opacity=".55"/></linearGradient>
  </defs>
  <rect width="${DW}" height="${DH}" fill="url(#bg-sky)"/>
  <g filter="url(#f-blur16)">
    <ellipse cx="700" cy="34" rx="300" ry="26" fill="#4e1a1c" opacity=".75"/>
    <ellipse cx="900" cy="86" rx="220" ry="22" fill="#2a1115" opacity=".9"/>
    <ellipse cx="420" cy="22" rx="240" ry="20" fill="#2a1115" opacity=".9"/>
    <ellipse cx="640" cy="104" rx="200" ry="16" fill="#5e2022" opacity=".55"/>
    <ellipse cx="960" cy="30" rx="160" ry="18" fill="#3a1418" opacity=".9"/>
  </g>
  <circle cx="632" cy="58" r="170" fill="url(#bg-moonglow)"/>
  <circle cx="632" cy="58" r="29" fill="url(#bg-moon)"/>
  <g fill="#8a1c22" opacity=".35"><circle cx="624" cy="52" r="6"/><circle cx="640" cy="68" r="4.4"/><circle cx="644" cy="46" r="3"/></g>
  <g filter="url(#f-blur4)" fill="#2a0e14">
    <ellipse cx="628" cy="52" rx="70" ry="3.4" opacity=".7"/><ellipse cx="640" cy="68" rx="60" ry="3" opacity=".6"/>
  </g>
  ${skyline(5, 168, 600, 1024, { minH: 50, maxH: 130, fill: '#241216', op: 0.9, windows: 0.35 })}
  ${facade()}
  ${skyline(9, 170, 580, 1024, { minH: 34, maxH: 96, fill: '#150c0e', op: 0.95, windows: 0.4 })}
  <rect x="200" y="112" width="824" height="60" fill="url(#bg-haze)"/>`;
}

export function leftTower() {
  const r = rng(12);
  const shades = ['#2b2427', '#322a2d', '#262022', '#2f282b', '#2a2326'];
  let blocks = '';
  for (let row = 0; row < 26; row++) {
    const y = row * 17;
    let x = row % 2 ? -22 : 0;
    while (x < 252) {
      const w = 26 + r() * 26;
      blocks += `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="17" fill="${shades[Math.floor(r() * shades.length)]}" stroke="#0a0708" stroke-width=".9"/>`;
      x += w;
    }
  }
  const XC = 97;
  const alcoves = [172, 235, 297].map((yc) => {
    const ya = yc - 34, yb = yc + 32;
    const arch = ogive(XC, ya, yb, 62);
    return `
      <path d="${arch}" fill="url(#lt-alcove)"/>
      <ellipse cx="${XC}" cy="${yc - 4}" rx="22" ry="28" fill="url(#lt-glow)"/>
      <image href="${pngUri('bell_last_bell', 214)}" x="${XC - 23}" y="${yc - 29}" width="46" height="59.8"/>
      <path d="${arch}" fill="none" stroke="#070506" stroke-width="5.4" stroke-linejoin="round"/>
      <path d="${arch}" fill="none" stroke="url(#lt-frame)" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="${XC - 34}" y="${yb}" width="68" height="3.4" fill="#3a3235" stroke="#070506" stroke-width=".8"/>`;
  }).join('');
  const pillar = (x) => `
    <rect x="${x}" y="116" width="12" height="226" fill="url(#lt-pillar)" stroke="#070506" stroke-width="1"/>
    <rect x="${x - 2}" y="112" width="16" height="6" fill="#4a4144" stroke="#070506" stroke-width=".8"/>
    <rect x="${x - 2}" y="338" width="16" height="6" fill="#3a3235" stroke="#070506" stroke-width=".8"/>`;
  return `
  <defs>
    <linearGradient id="lt-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050304" stop-opacity=".55"/><stop offset=".55" stop-color="#050304" stop-opacity=".1"/><stop offset="1" stop-color="#050304" stop-opacity=".4"/></linearGradient>
    <linearGradient id="lt-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050304" stop-opacity=".6"/><stop offset="1" stop-color="#050304" stop-opacity="0"/></linearGradient>
    <linearGradient id="lt-alcove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e0b10"/><stop offset="1" stop-color="#08050a"/></linearGradient>
    <radialGradient id="lt-glow" cx=".5" cy=".4" r=".5"><stop offset="0" stop-color="#b43a32" stop-opacity=".5"/><stop offset="1" stop-color="#b43a32" stop-opacity="0"/></radialGradient>
    <linearGradient id="lt-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a5f66"/><stop offset=".5" stop-color="#3d3438"/><stop offset="1" stop-color="#241e21"/></linearGradient>
    <linearGradient id="lt-pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2326"/><stop offset=".5" stop-color="#4a4144"/><stop offset="1" stop-color="#241e21"/></linearGradient>
    <linearGradient id="lt-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1c24"/><stop offset=".6" stop-color="#3a1018"/><stop offset="1" stop-color="#14070b"/></linearGradient>
    <linearGradient id="lt-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4144"/><stop offset=".5" stop-color="#2a2326"/><stop offset="1" stop-color="#0e0b0c"/></linearGradient>
  </defs>
  <rect x="0" y="0" width="252" height="432" fill="#241d20"/>
  ${blocks}
  <rect x="0" y="0" width="252" height="432" fill="url(#lt-wall)"/>
  <!-- tall lancet window with tracery -->
  <path d="${ogive(97, 6, 114, 84)}" fill="url(#lt-glass)"/>
  <path d="${ogive(97, 6, 114, 84)}" fill="none" stroke="#070506" stroke-width="6" stroke-linejoin="round"/>
  <path d="${ogive(97, 6, 114, 84)}" fill="none" stroke="url(#lt-frame)" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M 97 12 V 114 M 76 50 V 114 M 118 50 V 114 M 58 78 H 136" stroke="#0a0708" stroke-width="2.6" fill="none"/>
  <circle cx="97" cy="46" r="10" fill="none" stroke="#0a0708" stroke-width="2.2"/>
  <rect x="0" y="0" width="252" height="130" fill="url(#lt-top)"/>
  <rect x="44" y="112" width="106" height="8" fill="#3a3235" stroke="#070506" stroke-width="1"/>
  ${pillar(52)}${pillar(134)}
  ${alcoves}
  ${banner(190, 14, 30, 100)}
  ${banner(40, 200, 22, 58)}
  ${banner(150, 168, 20, 50)}
  <!-- right pillar with lamps -->
  <rect x="234" y="96" width="18" height="336" fill="url(#lt-pillar)" stroke="#070506" stroke-width="1.2"/>
  <rect x="231" y="92" width="24" height="8" fill="#4a4144" stroke="#070506" stroke-width="1"/>
  <path d="M 234 128 H 222 M 234 308 H 222" stroke="#14100e" stroke-width="3"/>
  ${lamp(220, 118)}${lamp(220, 298)}
  <!-- landing -->
  <path d="M 0 396 H 160 L 150 432 H 0 Z" fill="url(#lt-floor)" stroke="#070506" stroke-width="1.2"/>
  <path d="M 0 397 H 160" stroke="#8a7e78" stroke-width="1" opacity=".5"/>`;
}

/** Balustrade along the back of the board, with lamp posts at both ends. */
export function backParapet() {
  const [x0, y0] = project(0, 0);
  const [x1] = project(9, 0);
  const left = 236, right = x1 + 18;
  let posts = '';
  for (let x = left + 8; x < right - 6; x += 15) posts += `<rect x="${f1(x)}" y="${y0 - 21}" width="5.4" height="19" rx="1.4" fill="#1c1517" stroke="#070506" stroke-width=".7"/>`;
  return `
    <rect x="${left}" y="${y0 - 28}" width="${right - left}" height="7" fill="#262022" stroke="#070506" stroke-width="1"/>
    <rect x="${left}" y="${y0 - 28}" width="${right - left}" height="1.6" fill="#8a7e78" opacity=".5"/>
    ${posts}
    <rect x="${left}" y="${y0 - 3}" width="${right - left}" height="6" fill="#1d1719" stroke="#070506" stroke-width="1"/>
    <rect x="${left - 4}" y="${y0 - 48}" width="10" height="52" fill="#2a2326" stroke="#070506" stroke-width="1"/>
    <rect x="${right - 6}" y="${y0 - 40}" width="10" height="44" fill="#2a2326" stroke="#070506" stroke-width="1"/>
    ${lamp(left + 1, y0 - 66)}`;
}

/** Brick face of the platform below the board, plus rocks and darkness below it. */
export function platformFront() {
  const [lx, ly] = project(0, 5);
  const [rx] = project(9, 5);
  const r = rng(61);
  let bricks = '';
  for (let row = 0; row < 3; row++) {
    const y = ly + row * 8.4;
    let x = lx - 6 + (row % 2) * 12;
    while (x < rx + 10) {
      const w = 22 + r() * 12;
      bricks += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="8.4" fill="${['#2a2326', '#322a2d', '#262022'][Math.floor(r() * 3)]}" stroke="#070506" stroke-width=".9"/>`;
      x += w;
    }
  }
  return `
    <defs>
      <linearGradient id="pf-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>
    </defs>
    <path d="M ${f1(lx - 6)} ${f1(ly)} H ${f1(rx + 6)} V ${f1(ly + 25.2)} H ${f1(lx - 6)} Z" fill="#241d20"/>
    <g clip-path="url(#pf-clip)">${bricks}</g>
    <path d="M ${f1(lx - 6)} ${f1(ly)} H ${f1(rx + 6)} V ${f1(ly + 25.2)} H ${f1(lx - 6)} Z" fill="url(#pf-shade)"/>
    <path d="M ${f1(lx - 6)} ${f1(ly + 1)} H ${f1(rx + 6)}" stroke="#9a8e86" stroke-width="1.2" opacity=".55"/>
    <clipPath id="pf-clip"><path d="M ${f1(lx - 6)} ${f1(ly)} H ${f1(rx + 6)} V ${f1(ly + 25.2)} H ${f1(lx - 6)} Z"/></clipPath>`;
}

/** The brazier on the landing. Drawn after the board so the board never clips it. */
export function brazier() {
  return `
    <circle cx="142" cy="352" r="120" fill="url(#bg-warm)"/>
  <path d="M 124 362 L 130 392 H 154 L 160 362 Z" fill="#17120f"/>
  <path d="M 118 360 H 166 L 162 368 H 122 Z" fill="#2a2320"/>
  <path d="M 118 360 H 166" stroke="#ffb060" stroke-width="1" opacity=".7"/>
  <path d="M 130 392 L 124 408 M 154 392 L 160 408" stroke="#14100e" stroke-width="3.4" stroke-linecap="round"/>
  ${flame(132, 360, 34, 8)}${flame(152, 360, 40, 9)}${flame(142, 360, 52, 11)}
  <g fill="#ffd27a"><circle cx="156" cy="312" r="1.2" opacity=".9"/><circle cx="128" cy="304" r="1" opacity=".7"/><circle cx="144" cy="296" r=".9" opacity=".6"/></g>`;
}
