// Everything behind and around the arena, in the reference's 1024x576 design space:
// sky, blood moon, gothic skyline, the left belfry with the three Last Bells, banners,
// brazier, the back parapet and the broken cliff edge below the board.
// All of it is code-drawn. `backdrop(href)` swaps the sky, skyline and belfry for a painted
// image (slot bg_backdrop) while bells, brazier and parapet stay separate game objects.
import { rng, f1, jag } from './util.mjs';
import { project, COLS, ROWS, PAD } from './arena.mjs';

export const DW = 1024;
export const DH = 576;

const ogive = (cx, top, bottom, w) => {
  const x0 = cx - w / 2, x1 = cx + w / 2, spring = Math.min(bottom, top + w * 0.7);
  return `M ${f1(x0)} ${f1(bottom)} V ${f1(spring)} C ${f1(x0)} ${f1(spring - w * 0.5)}, ${f1(cx - w * 0.16)} ${f1(top + w * 0.2)}, ${f1(cx)} ${f1(top)} C ${f1(cx + w * 0.16)} ${f1(top + w * 0.2)}, ${f1(x1)} ${f1(spring - w * 0.5)}, ${f1(x1)} ${f1(spring)} V ${f1(bottom)} Z`;
};

function flame(cx, base, h, w) {
  const t = (k) => base - h * k;
  return `
    <path d="M ${f1(cx - w)} ${f1(base)} C ${f1(cx - w * 1.5)} ${f1(t(0.45))}, ${f1(cx - w * 0.3)} ${f1(t(0.6))}, ${f1(cx)} ${f1(t(1))} C ${f1(cx + w * 0.3)} ${f1(t(0.6))}, ${f1(cx + w * 1.5)} ${f1(t(0.45))}, ${f1(cx + w)} ${f1(base)} Z" fill="#d8481a"/>
    <path d="M ${f1(cx - w * 0.66)} ${f1(base)} C ${f1(cx - w)} ${f1(t(0.4))}, ${f1(cx - w * 0.2)} ${f1(t(0.5))}, ${f1(cx + w * 0.1)} ${f1(t(0.82))} C ${f1(cx + w * 0.3)} ${f1(t(0.5))}, ${f1(cx + w)} ${f1(t(0.4))}, ${f1(cx + w * 0.66)} ${f1(base)} Z" fill="#ff9230"/>
    <path d="M ${f1(cx - w * 0.34)} ${f1(base)} C ${f1(cx - w * 0.5)} ${f1(t(0.3))}, ${f1(cx)} ${f1(t(0.4))}, ${f1(cx)} ${f1(t(0.58))} C ${f1(cx + w * 0.1)} ${f1(t(0.4))}, ${f1(cx + w * 0.5)} ${f1(t(0.3))}, ${f1(cx + w * 0.34)} ${f1(base)} Z" fill="#ffe2a0"/>`;
}

// ---------- gothic silhouettes ----------
/** A tower: body, two corner pinnacles, spire. Returns the outline plus window and finial marks. */
function tower(cx, base, w, apexY, { spire = 0.5, win = 0, winFill = '#ff5a30', r } = {}) {
  const h = base - apexY;
  const x0 = cx - w / 2, x1 = cx + w / 2;
  const bodyTop = base - h * (1 - spire);
  const pw = Math.max(2, w * 0.17), ph = Math.max(6, h * 0.12);
  const d = `M ${f1(x0)} ${base} V ${f1(bodyTop)} L ${f1(x0 - 0.6)} ${f1(bodyTop - ph * 0.35)} L ${f1(x0 + pw / 2)} ${f1(bodyTop - ph)} L ${f1(x0 + pw + 0.6)} ${f1(bodyTop - ph * 0.35)} V ${f1(bodyTop - 2)}`
    + ` L ${f1(cx - 0.7)} ${f1(apexY)} L ${f1(cx + 0.7)} ${f1(apexY)} L ${f1(x1 - pw - 0.6)} ${f1(bodyTop - 2)} V ${f1(bodyTop - ph * 0.35)}`
    + ` L ${f1(x1 - pw / 2)} ${f1(bodyTop - ph)} L ${f1(x1 + 0.6)} ${f1(bodyTop - ph * 0.35)} L ${f1(x1)} ${f1(bodyTop)} V ${base} Z `;
  let marks = `<path d="M ${f1(cx)} ${f1(apexY + 1)} V ${f1(apexY - 6)} M ${f1(cx - 2.2)} ${f1(apexY - 3.6)} H ${f1(cx + 2.2)}" stroke="#120b0d" stroke-width="1" fill="none"/>`;
  // string courses
  for (let y = bodyTop + 10; y < base - 6; y += 17) {
    marks += `<path d="M ${f1(x0)} ${f1(y)} H ${f1(x1)}" stroke="#070506" stroke-width="1"/><path d="M ${f1(x0)} ${f1(y + 1.1)} H ${f1(x1)}" stroke="#7a5a52" stroke-width=".5" opacity=".5"/>`;
  }
  for (let i = 0; i < win; i++) {
    const wy = bodyTop + 6 + i * 20;
    if (wy + 14 > base) break;
    const ww = Math.min(7, w * 0.3);
    marks += `<path d="${ogive(cx, wy, wy + 13, ww)}" fill="${winFill}" opacity="${r ? (0.45 + r() * 0.45).toFixed(2) : 0.7}"/><path d="${ogive(cx, wy, wy + 13, ww)}" fill="none" stroke="#070506" stroke-width=".8"/>`;
  }
  return { d, marks };
}

/** A block of buildings: gabled roofs and battlements, used between the towers. */
function block(x0, x1, base, top, r, gable = true) {
  let d = `M ${f1(x0)} ${base} V ${f1(top)}`;
  let x = x0;
  while (x < x1 - 4) {
    const w = Math.min(x1 - x, 8 + r() * 14);
    if (gable && r() < 0.5) d += ` L ${f1(x + w / 2)} ${f1(top - w * (0.5 + r() * 0.5))} L ${f1(x + w)} ${f1(top)}`;
    else d += ` V ${f1(top - 3)} H ${f1(x + w * 0.35)} V ${f1(top)} H ${f1(x + w * 0.65)} V ${f1(top - 3)} H ${f1(x + w)} V ${f1(top)}`;
    x += w;
  }
  return `${d} V ${base} Z `;
}

function skyline() {
  const r = rng(77);
  const BASE = 166;
  // far: hazy red silhouettes
  let far = '';
  for (let x = 270; x < 1030; x += 30 + r() * 50) far += tower(x, BASE, 10 + r() * 16, 50 + r() * 70, { spire: 0.45 + r() * 0.3 }).d;
  far += block(250, 1024, BASE, 128, r);

  // mid: darker, with lit windows
  const midSpec = [
    [285, 14, 78, 2], [352, 16, 66, 2], [318, 10, 92, 0],
    [566, 16, 70, 2], [604, 13, 84, 1],
    [622, 20, 24, 3], [650, 14, 52, 2], [682, 20, 36, 3], [720, 34, 4, 4], [753, 18, 42, 2], [790, 16, 60, 2], [830, 24, 30, 3], [872, 16, 58, 2], [915, 22, 40, 3], [960, 18, 64, 2], [1000, 24, 34, 3],
  ];
  let mid = block(258, 376, BASE, 106, r, false) + block(600, 1024, BASE, 112, r);
  let midMarks = '';
  for (const [cx, w, apex, win] of midSpec) {
    const t = tower(cx, BASE, w, apex, { spire: 0.5, win, winFill: '#e83a22', r });
    mid += t.d; midMarks += t.marks;
  }
  for (let i = 0; i < 16; i++) midMarks += `<rect x="${f1(264 + r() * 104)}" y="${f1(112 + r() * 26)}" width="1.8" height="3.6" fill="#ff7a3a" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`;

  // near: the cathedral behind the left half of the board
  const A = tower(384, BASE, 32, 14, { spire: 0.55, win: 3, winFill: '#c8401e', r });
  const B = tower(426, BASE, 48, -20, { spire: 0.5, win: 4, winFill: '#e0561e', r });
  const C = tower(526, BASE, 30, 24, { spire: 0.5, win: 3, winFill: '#c8401e', r });
  const D = tower(556, BASE, 13, 82, { spire: 0.5, win: 1, r });
  const E = tower(590, BASE, 14, 90, { spire: 0.5, win: 1, r });
  const nave = `M 446 ${BASE} V 92 L 444 92 L 447 76 L 450 90 L 479 44 L 508 90 L 511 76 L 514 92 L 512 92 V ${BASE} Z `;
  const annex = block(534, 604, BASE, 112, r, false);
  const near = A.d + B.d + nave + C.d + annex + D.d + E.d;
  const win = ogive(479, 66, 132, 34);
  return `
    <path d="${far}" fill="#451619" opacity=".55"/>
    <g filter="url(#f-rough-s)">
      <path d="${mid}" fill="url(#bg-mid)"/>
      ${midMarks}
      <path d="${mid}" fill="none" stroke="#7a2e2a" stroke-width=".7" opacity=".55"/>
    </g>
    <circle cx="479" cy="104" r="76" fill="url(#bg-warm)" opacity=".6"/>
    <g filter="url(#f-rough-s)">
      <path d="${near}" fill="url(#bg-near)"/>
      <clipPath id="bg-nearclip"><path d="${near}"/></clipPath>
      <g clip-path="url(#bg-nearclip)">
        <rect x="370" y="0" width="240" height="170" filter="url(#f-stone-d)" opacity=".55"/>
        <rect x="370" y="0" width="240" height="170" filter="url(#f-stone-l)" opacity=".12"/>
        <rect x="370" y="0" width="240" height="170" fill="url(#bg-moonside)"/>
      </g>
      ${A.marks}${B.marks}${C.marks}${D.marks}${E.marks}
      <path d="M 446 142 H 512" stroke="#070506" stroke-width="1.2"/>
      <path d="${near}" fill="none" stroke="#8a4a3c" stroke-width=".9" opacity=".6"/>
      <path d="${near}" fill="none" stroke="#070506" stroke-width=".6" opacity=".8" transform="translate(-.8 .6)"/>
      <path d="${win}" fill="#b8481a"/>
      <path d="${win}" fill="url(#bg-glasswin)"/>
      <path d="M 479 70 V 132 M 470.5 84 V 132 M 487.5 84 V 132 M 463 100 H 495 M 463 116 H 495" stroke="#0a0708" stroke-width="1.5" fill="none"/>
      <circle cx="479" cy="84" r="5.4" fill="none" stroke="#0a0708" stroke-width="1.4"/>
      <path d="${win}" fill="none" stroke="#070506" stroke-width="2.6"/>
      <path d="${win}" fill="none" stroke="#6a5a52" stroke-width=".7" transform="translate(0 -1.6)"/>
      <circle cx="479" cy="56" r="3.6" fill="#8a2a22" stroke="#070506" stroke-width="1.2"/>
    </g>`;
}

const SKY_DEFS = `
  <defs>
    <linearGradient id="bg-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0f0709"/><stop offset=".13" stop-color="#2a0e12"/><stop offset=".27" stop-color="#4a1616"/><stop offset=".36" stop-color="#1c0e10"/><stop offset="1" stop-color="#090708"/>
    </linearGradient>
    <radialGradient id="bg-moon" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#ff7048"/><stop offset=".55" stop-color="#d83c2c"/><stop offset="1" stop-color="#8a1a1e"/></radialGradient>
    <radialGradient id="bg-moonglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e0402c" stop-opacity=".7"/><stop offset=".4" stop-color="#a0242a" stop-opacity=".3"/><stop offset="1" stop-color="#8a1f26" stop-opacity="0"/></radialGradient>
    <radialGradient id="bg-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffa545" stop-opacity=".6"/><stop offset=".35" stop-color="#ff7a28" stop-opacity=".22"/><stop offset="1" stop-color="#ff6a20" stop-opacity="0"/></radialGradient>
    <radialGradient id="bg-glasswin" cx=".5" cy=".75" r=".65"><stop offset="0" stop-color="#ffd070" stop-opacity=".95"/><stop offset="1" stop-color="#c0481c" stop-opacity=".1"/></radialGradient>
    <linearGradient id="bg-mid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c1618"/><stop offset="1" stop-color="#150d0f"/></linearGradient>
    <linearGradient id="bg-near" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="166"><stop offset="0" stop-color="#3a2e30"/><stop offset=".6" stop-color="#262022"/><stop offset="1" stop-color="#120e0f"/></linearGradient>
    <linearGradient id="bg-moonside" gradientUnits="userSpaceOnUse" x1="370" y1="0" x2="610" y2="0"><stop offset="0" stop-color="#050304" stop-opacity=".45"/><stop offset=".6" stop-color="#050304" stop-opacity="0"/><stop offset="1" stop-color="#a02a22" stop-opacity=".25"/></linearGradient>
    <linearGradient id="bg-haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3a36" stop-opacity="0"/><stop offset=".65" stop-color="#6a3432" stop-opacity=".34"/><stop offset="1" stop-color="#6a3432" stop-opacity="0"/></linearGradient>
    <filter id="bg-cloud-d" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".006 .013" numOctaves="5" seed="14"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .07  0 0 0 0 .045  0 0 0 0 .055  0 0 0 3.6 -1.5"/>
    </filter>
    <filter id="bg-cloud-r" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".006 .013" numOctaves="5" seed="14"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .6  0 0 0 0 .16  0 0 0 0 .13  0 0 0 3.6 -1.5"/>
    </filter>
    <filter id="bg-moontex" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="2"/>
      <feColorMatrix type="matrix" values="0 0 0 0 .4  0 0 0 0 .05  0 0 0 0 .08  0 0 0 2.4 -1.1"/>
    </filter>
    <radialGradient id="bg-cloudhole" gradientUnits="userSpaceOnUse" cx="640" cy="42" r="80"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#555"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <linearGradient id="bg-cloudfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="bg-cloudmask"><rect x="0" y="0" width="${DW}" height="180" fill="url(#bg-cloudfade)"/><circle cx="640" cy="42" r="80" fill="url(#bg-cloudhole)"/></mask>
    <radialGradient id="bg-rimfade" gradientUnits="userSpaceOnUse" cx="640" cy="60" r="380"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#777"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="bg-rimmask"><rect x="0" y="0" width="${DW}" height="190" fill="url(#bg-rimfade)"/></mask>
    <clipPath id="bg-moonclip"><circle cx="640" cy="42" r="37"/></clipPath>
    <linearGradient id="bn-red" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a0a10"/><stop offset=".35" stop-color="#8a161c"/><stop offset=".6" stop-color="#6a1016"/><stop offset=".85" stop-color="#9a2420"/><stop offset="1" stop-color="#5a0c12"/></linearGradient>
    <linearGradient id="bn-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050307" stop-opacity=".35"/><stop offset=".2" stop-color="#050307" stop-opacity="0"/><stop offset=".6" stop-color="#050307" stop-opacity="0"/><stop offset="1" stop-color="#050307" stop-opacity=".6"/></linearGradient>
  </defs>`;

export function sky() {
  return `${SKY_DEFS}
  <rect width="${DW}" height="${DH}" fill="url(#bg-sky)"/>
  <circle cx="640" cy="42" r="210" fill="url(#bg-moonglow)"/>
  <circle cx="640" cy="42" r="37" fill="url(#bg-moon)"/>
  <g clip-path="url(#bg-moonclip)"><rect x="600" y="0" width="80" height="84" filter="url(#bg-moontex)" opacity=".55"/></g>
  <circle cx="640" cy="42" r="37" fill="none" stroke="#ff8a5a" stroke-width=".8" opacity=".5"/>
  <g mask="url(#bg-cloudmask)">
    <g mask="url(#bg-rimmask)"><rect x="0" y="0" width="${DW}" height="180" filter="url(#bg-cloud-r)" opacity=".9" transform="translate(0 3.4)"/></g>
    <rect x="0" y="0" width="${DW}" height="180" filter="url(#bg-cloud-d)"/>
  </g>
  ${skyline()}
  <rect x="240" y="108" width="784" height="62" fill="url(#bg-haze)"/>`;
}

/** Painted replacement for sky + skyline + belfry (slot bg_backdrop). */
export function backdrop(href) {
  return `${SKY_DEFS}<image href="${href}" x="0" y="0" width="${DW}" height="${DH}" preserveAspectRatio="xMidYMid slice"/>`;
}

// ---------- left belfry ----------
// Right edge of the belfry as it steps down onto the landing: [y from, x right].
const STEPS = [[0, 250], [150, 248], [180, 226], [210, 204], [240, 176]];
const TOWER_BOTTOM = 446;
export const BELLS = [176, 234, 292].map((y) => ({ x: 98, y }));
// Arch openings of the belfry as painted in art/gen/bg_backdrop.
export const BELLS_PAINTED = [{ x: 85, y: 178 }, { x: 88, y: 233 }, { x: 107, y: 291 }];

function banner(x, y, w, h, seed) {
  const r = rng(seed);
  const m = x + w / 2;
  const tail = `L ${f1(x + w)} ${f1(y + h - 6 - r() * 4)} L ${f1(x + w * 0.78)} ${f1(y + h - 12)} L ${f1(m + 1)} ${f1(y + h + 2)} L ${f1(x + w * 0.3)} ${f1(y + h - 13)} L ${f1(x + w * 0.14)} ${f1(y + h - 5)} L ${f1(x)} ${f1(y + h - 9 - r() * 4)}`;
  const d = `M ${f1(x)} ${f1(y)} H ${f1(x + w)} ${tail} Z`;
  const cy = y + h * 0.42, cr = w * 0.24;
  return `
    <rect x="${f1(x - 4)}" y="${f1(y - 4.4)}" width="${f1(w + 8)}" height="3.2" rx="1.2" fill="#1a1415" stroke="#070506" stroke-width=".8"/>
    <path d="M ${f1(x - 4)} ${f1(y - 3.6)} H ${f1(x + w + 4)}" stroke="#a08a6a" stroke-width=".6" opacity=".6"/>
    <path d="${d}" fill="url(#bn-red)"/>
    <path d="M ${f1(x + w * 0.3)} ${f1(y)} V ${f1(y + h - 13)} M ${f1(x + w * 0.72)} ${f1(y)} V ${f1(y + h - 11)}" stroke="#2a050a" stroke-width="1.4" opacity=".5"/>
    <g fill="none" stroke="#c8a888" stroke-width="${f1(Math.max(1, w * 0.055))}" stroke-linecap="round" opacity=".85">
      <circle cx="${f1(m)}" cy="${f1(cy)}" r="${f1(cr)}"/>
      <path d="M ${f1(m)} ${f1(cy - cr * 2.3)} V ${f1(cy + cr * 3.4)} M ${f1(m - cr * 1.5)} ${f1(cy)} H ${f1(m + cr * 1.5)}"/>
    </g>
    <path d="${d}" fill="url(#bn-shade)"/>
    <path d="${d}" fill="none" stroke="#070506" stroke-width="1.2"/>`;
}

export function leftTower() {
  const r = rng(12);
  const shades = ['#2b2728', '#343030', '#252122', '#2f2a2b', '#3b3636', '#211d1e'];
  let blocks = '';
  for (let row = 0; row < 30; row++) {
    const y = row * 15;
    let x = row % 2 ? -18 : 0;
    while (x < 252) {
      const w = 20 + r() * 24;
      blocks += `<rect x="${f1(x)}" y="${y}" width="${f1(w)}" height="15" fill="${shades[Math.floor(r() * shades.length)]}" stroke="#080607" stroke-width="1.1"/>`;
      if (r() < 0.5) blocks += `<path d="M ${f1(x + 1)} ${y + 1.2} H ${f1(x + w - 1)}" stroke="#8a8078" stroke-width=".6" opacity=".35"/>`;
      x += w;
    }
  }
  let clip = 'M 0 0 H 250';
  STEPS.forEach(([y, x], i) => { clip += ` L ${x} ${y} L ${x} ${i + 1 < STEPS.length ? STEPS[i + 1][0] : TOWER_BOTTOM}`; });
  clip += ` L 0 ${TOWER_BOTTOM} Z`;

  const XC = BELLS[0].x;
  const arches = BELLS.map(({ y: yc }) => {
    const ya = yc - 32, yb = yc + 26;
    const arch = ogive(XC, ya, yb, 56);
    return `
      <path d="${arch}" fill="url(#lt-alcove)"/>
      <ellipse cx="${XC + 4}" cy="${yc + 10}" rx="26" ry="22" fill="url(#lt-glow)"/>
      <path d="${arch}" fill="none" stroke="#060405" stroke-width="7" stroke-linejoin="round"/>
      <path d="${arch}" fill="none" stroke="url(#lt-frame)" stroke-width="4.4" stroke-linejoin="round"/>
      <path d="${arch}" fill="none" stroke="#060405" stroke-width=".8" stroke-linejoin="round"/>
      <path d="${ogive(XC, ya + 5, yb, 46)}" fill="none" stroke="#060405" stroke-width="1.4" opacity=".8"/>
      <rect x="${XC - 44}" y="${yb - 1}" width="88" height="4.6" fill="#4a4442" stroke="#060405" stroke-width=".9"/>
      <path d="M ${XC - 44} ${yb - .4} H ${XC + 44}" stroke="#a0958c" stroke-width=".7" opacity=".6"/>`;
  }).join('');
  const pillar = (x, w, y0, y1) => `
    <rect x="${x}" y="${y0}" width="${w}" height="${y1 - y0}" fill="url(#lt-pillar)" stroke="#060405" stroke-width="1"/>
    <path d="M ${x + w * 0.3} ${y0} V ${y1}" stroke="#8a8078" stroke-width=".7" opacity=".4"/>
    <rect x="${x - 2.4}" y="${y0 - 4}" width="${w + 4.8}" height="5" fill="#5a5350" stroke="#060405" stroke-width=".8"/>`;
  // pilaster on every step of the right edge, each with a lit cap
  const edge = STEPS.slice(1).map(([y, x]) => `
    <rect x="${x - 13}" y="${y}" width="13" height="${TOWER_BOTTOM - y}" fill="url(#lt-pillar)" stroke="#060405" stroke-width="1"/>
    <rect x="${x - 16}" y="${y - 1}" width="17" height="5" fill="#5e5754" stroke="#060405" stroke-width=".8"/>
    <path d="M ${x - 16} ${y - .2} H ${x + 1}" stroke="#b0a59c" stroke-width=".7" opacity=".6"/>`).join('');
  const gable = `M 52 142 L 98 100 L 144 142 Z`;
  let crockets = '';
  for (let i = 1; i < 6; i++) {
    const t = i / 6;
    crockets += `<circle cx="${f1(52 + 46 * t - 1)}" cy="${f1(142 - 42 * t - 1)}" r="1.8"/><circle cx="${f1(144 - 46 * t + 1)}" cy="${f1(142 - 42 * t - 1)}" r="1.8"/>`;
  }

  return `
  <defs>
    <clipPath id="lt-clip"><path d="${clip}"/></clipPath>
    <linearGradient id="lt-wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050304" stop-opacity=".8"/><stop offset=".3" stop-color="#050304" stop-opacity=".25"/><stop offset=".7" stop-color="#050304" stop-opacity=".05"/><stop offset="1" stop-color="#050304" stop-opacity=".3"/></linearGradient>
    <linearGradient id="lt-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050304" stop-opacity=".82"/><stop offset=".7" stop-color="#050304" stop-opacity=".3"/><stop offset="1" stop-color="#050304" stop-opacity="0"/></linearGradient>
    <linearGradient id="lt-bottom" gradientUnits="userSpaceOnUse" x1="0" y1="350" x2="0" y2="${TOWER_BOTTOM}"><stop offset="0" stop-color="#050304" stop-opacity="0"/><stop offset="1" stop-color="#050304" stop-opacity=".95"/></linearGradient>
    <linearGradient id="lt-alcove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0608"/><stop offset="1" stop-color="#1c0f0e"/></linearGradient>
    <radialGradient id="lt-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8602a" stop-opacity=".45"/><stop offset="1" stop-color="#b43a32" stop-opacity="0"/></radialGradient>
    <linearGradient id="lt-frame" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a817c"/><stop offset=".5" stop-color="#4c4644"/><stop offset="1" stop-color="#2a2526"/></linearGradient>
    <linearGradient id="lt-pillar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#262223"/><stop offset=".35" stop-color="#575150"/><stop offset="1" stop-color="#1e1a1b"/></linearGradient>
    <radialGradient id="lt-fire" gradientUnits="userSpaceOnUse" cx="150" cy="310" r="150"><stop offset="0" stop-color="#ff9a4a" stop-opacity=".34"/><stop offset=".5" stop-color="#ff7a30" stop-opacity=".1"/><stop offset="1" stop-color="#ff7a30" stop-opacity="0"/></radialGradient>
  </defs>
  <g clip-path="url(#lt-clip)">
    <g filter="url(#f-rough-s)">
      <rect x="0" y="0" width="252" height="${TOWER_BOTTOM}" fill="#1e1a1b"/>
      ${blocks}
    </g>
    <rect x="0" y="0" width="252" height="${TOWER_BOTTOM}" filter="url(#f-stone-d)" opacity=".7"/>
    <rect x="0" y="0" width="252" height="${TOWER_BOTTOM}" filter="url(#f-stone-l)" opacity=".1"/>
    <g filter="url(#f-rough-s)">
      <!-- blind arches left and right of the belfry -->
      <path d="${ogive(20, 150, 340, 46)}" fill="#0a0708" stroke="#060405" stroke-width="5"/>
      <path d="${ogive(20, 150, 340, 46)}" fill="none" stroke="url(#lt-frame)" stroke-width="2.6"/>
      <path d="${ogive(153, 72, 150, 24)}" fill="#0c0809" stroke="#060405" stroke-width="4.4"/>
      <path d="${ogive(153, 72, 150, 24)}" fill="none" stroke="url(#lt-frame)" stroke-width="2.2"/>
      <path d="M 153 80 V 150" stroke="#060405" stroke-width="1.6"/>
      <!-- belfry: gable, pillars, three bell arches -->
      <path d="${gable}" fill="#2e292a" stroke="#060405" stroke-width="1.4"/>
      <path d="M 52 142 L 98 100 L 144 142" fill="none" stroke="#9a8f88" stroke-width="1" opacity=".6" transform="translate(0 2.4)"/>
      <g fill="#4a4442" stroke="#060405" stroke-width=".6">${crockets}</g>
      <path d="${ogive(98, 114, 140, 16)}" fill="#0a0708" stroke="#060405" stroke-width="1.4"/>
      <path d="M 98 100 V 84 M 92 91 H 104" stroke="#060405" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M 98 100 V 84 M 92 91 H 104" stroke="#8a817c" stroke-width="1.4" stroke-linecap="round"/>
      ${pillar(56, 10, 146, 324)}${pillar(130, 10, 146, 324)}
      ${arches}
      <rect x="48" y="320" width="100" height="7" fill="#4a4442" stroke="#060405" stroke-width="1"/>
      ${edge}
    </g>
    <rect x="0" y="0" width="252" height="${TOWER_BOTTOM}" fill="url(#lt-wall)"/>
    <rect x="0" y="0" width="252" height="150" fill="url(#lt-top)"/>
    <rect x="0" y="0" width="252" height="${TOWER_BOTTOM}" fill="url(#lt-fire)"/>
    <g filter="url(#f-rough-s)">
      ${banner(196, 50, 30, 112, 3)}
      ${banner(143, 158, 18, 58, 5)}
      ${banner(44, 214, 20, 80, 8)}
    </g>
    <rect x="0" y="350" width="252" height="${TOWER_BOTTOM - 350}" fill="url(#lt-bottom)"/>
  </g>`;
}

/** The three Last Bells in their arches. `href` is the bell image (46x60 design units). */
export function bells(href, { at = BELLS, w = 44, aspect = 44 / 57.2 } = {}) {
  const h = w / aspect;
  return at.map(({ x, y }) => `<image href="${href}" x="${f1(x - w / 2)}" y="${f1(y - h * 0.47)}" width="${w}" height="${f1(h)}"/>`).join('');
}

/** Stone parapet along the back of the board, with a small candle shrine and a torch post. */
export function backParapet() {
  const [x0, y0] = project(0, 0);
  const [x1] = project(COLS, 0);
  const left = x0 - 6, right = x1 + 40;
  const top = y0 - 30;
  const r = rng(23);
  let wall = '';
  for (let row = 0; row < 2; row++) {
    let x = left - (row ? 9 : 0);
    while (x < right) {
      const w = 16 + r() * 14;
      wall += `<rect x="${f1(x)}" y="${f1(top + 6 + row * 12)}" width="${f1(w)}" height="12" fill="${['#262223', '#2e2a2a', '#211d1e'][Math.floor(r() * 3)]}" stroke="#070506" stroke-width=".9"/>`;
      x += w;
    }
  }
  let posts = '';
  for (let x = left + 20; x < right; x += 27) {
    if (x > 432 && x < 512) continue;
    posts += `<path d="M ${f1(x - 5)} ${f1(top + 2)} V ${f1(top - 9)} L ${f1(x)} ${f1(top - 14)} L ${f1(x + 5)} ${f1(top - 9)} V ${f1(top + 2)} Z" fill="#2c2829" stroke="#070506" stroke-width=".9"/><path d="M ${f1(x - 5)} ${f1(top - 9)} L ${f1(x)} ${f1(top - 14)}" stroke="#a0958c" stroke-width=".7" opacity=".6"/>`;
  }
  const candle = (x, y) => `<rect x="${x - 1}" y="${y}" width="2" height="6" fill="#d8c8a0"/><path d="M ${x} ${y} c -1.6 -2 -1 -3.6 0 -5.4 c 1 1.8 1.6 3.4 0 5.4 Z" fill="#ffd27a"/>`;
  const pier = (x) => `
    <path d="M ${x - 6} ${y0 - 2} V ${top - 16} L ${x} ${top - 27} L ${x + 6} ${top - 16} V ${y0 - 2} Z" fill="#2a2627" stroke="#070506" stroke-width="1"/>
    <path d="M ${x - 6} ${top - 16} L ${x} ${top - 27}" stroke="#a0958c" stroke-width=".8" opacity=".6"/>
    <path d="M ${x - 6} ${top - 6} H ${x + 6}" stroke="#070506" stroke-width="1"/>`;
  return `
    <g filter="url(#f-rough-s)">
      <rect x="${f1(left)}" y="${f1(top + 4)}" width="${f1(right - left)}" height="${f1(y0 - top - 2)}" fill="#1c1819"/>
      ${wall}
      ${posts}
      <rect x="${f1(left)}" y="${f1(top)}" width="${f1(right - left)}" height="6" fill="#3e3938" stroke="#070506" stroke-width="1"/>
      <path d="M ${f1(left)} ${f1(top + .8)} H ${f1(right)}" stroke="#b0a59c" stroke-width=".8" opacity=".55"/>
      <rect x="${f1(left)}" y="${f1(y0 - 5)}" width="${f1(right - left)}" height="7" fill="#151213" stroke="#070506" stroke-width=".8"/>
      <!-- shrine -->
      <circle cx="472" cy="${top - 12}" r="30" fill="url(#bg-warm)" opacity=".6"/>
      ${pier(444)}${pier(500)}
      <rect x="450" y="${top - 6}" width="44" height="${y0 - top + 4}" fill="#1a1516" stroke="#070506" stroke-width="1"/>
      <path d="${ogive(472, top - 2, y0 - 2, 22)}" fill="#0a0708"/>
      <path d="${ogive(472, top - 2, y0 - 2, 22)}" fill="none" stroke="#070506" stroke-width="1.6"/>
      <rect x="448" y="${top - 9}" width="48" height="4" fill="#4a4442" stroke="#070506" stroke-width=".8"/>
      ${candle(456, top - 15)}${candle(464, top - 16)}${candle(480, top - 16)}${candle(488, top - 15)}
      <!-- torch post at the belfry corner -->
      <rect x="241" y="${top - 12}" width="11" height="${y0 - top + 14}" fill="#2a2627" stroke="#070506" stroke-width="1"/>
      <path d="M 238 ${top - 12} H 255 L 252 ${top - 18} H 241 Z" fill="#14100f" stroke="#070506" stroke-width=".8"/>
    </g>
    <circle cx="246.5" cy="${top - 24}" r="42" fill="url(#bg-warm)" opacity=".8"/>
    ${flame(246.5, top - 17, 16, 4.4)}`;
}

/** Broken edge of the platform below the board: rock faces, rubble and the dark below. */
export function cliff(xFrom) {
  const [, ly] = project(-PAD, ROWS);
  const lx = xFrom;
  const [rx] = project(COLS, ROWS);
  const r = rng(61);
  const x0 = lx - 4, x1 = rx + 8;
  // main face with a ragged lower edge
  const lower = [];
  for (let x = x1; x > x0; x -= 14 + r() * 16) lower.push([x, ly + 26 + r() * 30]);
  const face = `M ${f1(x0)} ${f1(ly - 1)} H ${f1(x1)} ` + lower.map((p) => `L ${f1(p[0])} ${f1(p[1])}`).join(' ') + ` L ${f1(x0)} ${f1(ly + 40)} Z`;
  let rocks = '';
  const rock = (x, y, w, h, tone) => {
    const pts = [[x, y], [x + w, y], [x + w, y + h * 0.7], [x + w * 0.6, y + h], [x + w * 0.15, y + h * 0.85], [x, y + h * 0.5]];
    const d = jag(pts, r, 1.6);
    return `<path d="${d}" fill="${tone}" stroke="#050304" stroke-width="1.1"/><path d="M ${f1(x + 1)} ${f1(y + 1)} H ${f1(x + w - 1)}" stroke="#b0a59c" stroke-width="1" opacity=".5"/><path d="M ${f1(x + w * 0.3)} ${f1(y + 2)} L ${f1(x + w * 0.4)} ${f1(y + h * 0.6)}" stroke="#050304" stroke-width=".7" opacity=".7"/>`;
  };
  for (let x = x0; x < x1; ) {
    const w = 16 + r() * 26;
    rocks += rock(x, ly - 1 + r() * 2, w, 12 + r() * 16, ['#2e2a2a', '#383333', '#242021', '#423c3b'][Math.floor(r() * 4)]);
    x += w + r() * 2;
  }
  for (let x = x0 + 10; x < x1; ) {
    const w = 12 + r() * 22;
    if (r() < 0.7) rocks += rock(x, ly + 16 + r() * 12, w, 10 + r() * 14, ['#1c1819', '#242021', '#151213'][Math.floor(r() * 3)]);
    x += w + r() * 14;
  }
  // loose rubble that has slid off the edge
  for (let i = 0; i < 16; i++) rocks += rock(x0 + r() * (x1 - x0), ly + 38 + r() * 26, 6 + r() * 12, 5 + r() * 8, '#141112');
  return `
    <defs><linearGradient id="cf-face" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(ly)}" x2="0" y2="${f1(ly + 60)}"><stop offset="0" stop-color="#262223"/><stop offset="1" stop-color="#080607"/></linearGradient>
    <linearGradient id="cf-shade" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(ly)}" x2="0" y2="${f1(ly + 70)}"><stop offset="0" stop-color="#050304" stop-opacity="0"/><stop offset="1" stop-color="#050304" stop-opacity=".85"/></linearGradient></defs>
    <g filter="url(#f-rough-s)">
      <path d="${face}" fill="url(#cf-face)"/>
      ${rocks}
    </g>
    <rect x="${f1(x0 - 10)}" y="${f1(ly)}" width="${f1(x1 - x0 + 20)}" height="76" fill="url(#cf-shade)"/>`;
}

/** Ruins far below the platform, barely visible in the dark at the bottom right. */
export function ruins() {
  const r = rng(88);
  let d = '';
  for (let x = 560; x < 1030; x += 22 + r() * 30) d += tower(x, DH, 12 + r() * 16, DH - 40 - r() * 70, { spire: 0.4 + r() * 0.3 }).d;
  d += block(540, 1024, DH, DH - 34, r);
  return `<path d="${d}" fill="#1a1618" opacity=".75"/><path d="${d}" fill="none" stroke="#3a3034" stroke-width=".8" opacity=".5"/>`;
}

/** Iron brazier, its fire and glow. (x, y) is the centre of the bowl's rim. */
export function brazier(x, y) {
  return `
  <g transform="translate(${x} ${y})">
    <circle cx="0" cy="-10" r="130" fill="url(#bg-warm)" opacity=".9"/>
    <path d="M -17 22 L -22 44 M 17 22 L 22 44 M 0 24 V 44" stroke="#0e0b0a" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M -24 0 C -24 16, -14 26, 0 26 C 14 26, 24 16, 24 0 Z" fill="#1a1514" stroke="#050304" stroke-width="1.2"/>
    <path d="M -20 6 C -16 16, -8 21, 0 21" fill="none" stroke="#ff9a4a" stroke-width="1" opacity=".5"/>
    <path d="M -27 -3 H 27 L 24 4 H -24 Z" fill="#332b28" stroke="#050304" stroke-width="1"/>
    <path d="M -27 -3 H 27" stroke="#ffb060" stroke-width="1.1" opacity=".8"/>
    <g fill="#120d0c"><circle cx="-12" cy="12" r="1.6"/><circle cx="0" cy="15" r="1.6"/><circle cx="12" cy="12" r="1.6"/></g>
    ${flame(-9, -2, 26, 6.4)}${flame(10, -2, 32, 7)}${flame(0, -2, 44, 9.4)}
    <g fill="#ffd27a"><circle cx="13" cy="-50" r="1.1" opacity=".9"/><circle cx="-13" cy="-58" r=".9" opacity=".7"/><circle cx="3" cy="-68" r=".8" opacity=".6"/><circle cx="-5" cy="-80" r=".7" opacity=".5"/></g>
  </g>`;
}
