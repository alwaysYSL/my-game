// HUD and UI chrome, laid out to positions measured off the reference (1024x576 design
// space): logo, resource bar, act/wave panel, objective note, status legend, modifier panel,
// commander portrait, card hand, Tactical Pause button.
import { Resvg } from '@resvg/resvg-js';
import { f1, text, icons, rng, pngUri, cutPath, esc, FONT_FILES } from './util.mjs';

const BR = 'url(#g-bronze)';
const INK = '#060405';
const CREAM = '#e8dec6';

export const UI_DEFS = `
  <linearGradient id="ui-parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bdb29e"/><stop offset=".6" stop-color="#a1967f"/><stop offset="1" stop-color="#7d735f"/></linearGradient>
  <linearGradient id="ui-hp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8322a"/><stop offset="1" stop-color="#6e1018"/></linearGradient>
  <linearGradient id="ui-wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a1a18"/><stop offset="1" stop-color="#f06a3a"/></linearGradient>
  <linearGradient id="ui-panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171213"/><stop offset="1" stop-color="#0a0708"/></linearGradient>
  <linearGradient id="ui-bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ece4d4"/><stop offset=".5" stop-color="#a59b90"/><stop offset="1" stop-color="#6e6661"/></linearGradient>
  <radialGradient id="ui-logo-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="ui-portrait-bg" cx=".3" cy=".8" r=".9"><stop offset="0" stop-color="#4a2a1c"/><stop offset=".5" stop-color="#1c1213"/><stop offset="1" stop-color="#0a0708"/></radialGradient>
  <linearGradient id="ui-cloak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3234"/><stop offset="1" stop-color="#0c0809"/></linearGradient>
  <linearGradient id="ui-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8402c"/><stop offset=".5" stop-color="#8a1a22"/><stop offset="1" stop-color="#3a080e"/></linearGradient>
  <radialGradient id="ui-face" cx=".3" cy=".6" r=".8"><stop offset="0" stop-color="#b87a52"/><stop offset=".55" stop-color="#6a4434"/><stop offset="1" stop-color="#1e1210"/></radialGradient>
  <radialGradient id="ui-puff" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#b9adbd"/><stop offset=".6" stop-color="#6d6272"/><stop offset="1" stop-color="#2c2630"/></radialGradient>
  <linearGradient id="cd-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#342e2c"/><stop offset=".5" stop-color="#231e1e"/><stop offset="1" stop-color="#131011"/></linearGradient>
  <linearGradient id="cd-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b9a78a"/><stop offset=".45" stop-color="#5e5246"/><stop offset="1" stop-color="#94836a"/></linearGradient>
  <linearGradient id="cd-art" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1616"/><stop offset=".6" stop-color="#1a0f10"/><stop offset="1" stop-color="#0a0708"/></linearGradient>
  <radialGradient id="cd-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b3302c"/><stop offset=".7" stop-color="#8a1f22"/><stop offset="1" stop-color="#8a1f22" stop-opacity="0"/></radialGradient>
  <radialGradient id="cd-moonglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c0342c" stop-opacity=".45"/><stop offset="1" stop-color="#c0342c" stop-opacity="0"/></radialGradient>
  <radialGradient id="cd-vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
  <linearGradient id="cd-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7a80" stop-opacity="0"/><stop offset=".5" stop-color="#8a7a80" stop-opacity=".26"/><stop offset="1" stop-color="#8a7a80" stop-opacity="0"/></linearGradient>
  <radialGradient id="cd-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb050" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
  <clipPath id="cd-card-clip"><path d="${cutPath(0, 0, 180, 256, 5)}"/></clipPath>
  <clipPath id="cd-art-clip"><rect x="10" y="72" width="160" height="100"/></clipPath>
`;

const measure = (str, o) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="100"><text x="0" y="60" font-family="${o.font}" font-weight="${o.weight}" font-size="${o.size}" letter-spacing="${o.ls ?? 0}">${esc(str)}</text></svg>`;
  const b = new Resvg(svg, { font: { fontFiles: FONT_FILES, loadSystemFonts: false } }).getBBox();
  return b ? b.width : 0;
};
const fit = (str, o, maxW) => Math.min(o.size, (o.size * maxW) / measure(str, o));
const garamond = (x, y, str, size, o = {}) => text(x, y, str, { font: 'EB Garamond', weight: 500, size, fill: CREAM, ...o });

/** Corner flourish for the top-left corner; sx/sy mirror it onto the other three. */
const flourish = (x, y, sx, sy, k = 1) => `
  <g transform="translate(${f1(x)} ${f1(y)}) scale(${sx * k} ${sy * k})" fill="none" stroke="${BR}" stroke-linecap="round">
    <path d="M 0 13 C -6 9, -7 3, -2 -2 C 3 -7, 9 -6, 13 0" stroke-width="1.1"/>
    <path d="M 3 3 L -6.5 -6.5" stroke-width="1.3"/>
    <path d="M -2 9 C -4 5, -3 2, 0 0 M 9 -2 C 5 -4, 2 -3, 0 0" stroke-width=".7"/>
    <circle cx="-7" cy="-7" r="1.1" fill="${BR}" stroke="none"/>
  </g>`;
const corners = (x, y, w, h, k = 1) => flourish(x, y, 1, 1, k) + flourish(x + w, y, -1, 1, k) + flourish(x, y + h, 1, -1, k) + flourish(x + w, y + h, -1, -1, k);

/** Flat dark panel with a hairline frame: legend, modifier, stats. */
function panel(x, y, w, h, o = {}) {
  const { opacity = 0.86, stroke = '#6e6052' } = o;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ui-panel)" opacity="${opacity}"/>
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="none" stroke="${INK}" stroke-width="1.6"/>
    <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" fill="none" stroke="${stroke}" stroke-width=".8"/>
    <path d="M ${x - 2} ${y + 5} V ${y - 2} H ${x + 5} M ${x + w - 5} ${y - 2} H ${x + w + 2} V ${y + 5} M ${x + w + 2} ${y + h - 5} V ${y + h + 2} H ${x + w - 5} M ${x + 5} ${y + h + 2} H ${x - 2} V ${y + h - 5}" fill="none" stroke="${stroke}" stroke-width=".8" opacity=".8"/>`;
}

export function logo(x = 38, y = 10) {
  const o = { font: 'Cinzel', weight: 700, fill: 'url(#ui-bone)', stroke: INK, sw: 3.4 };
  const wV = measure('V', { font: 'Cinzel', weight: 700, size: 47 });
  return `
    <ellipse cx="${x + 46}" cy="${y + 40}" rx="92" ry="58" fill="url(#ui-logo-glow)"/>
    <g filter="url(#f-rough-s)">
      ${text(x + wV - 5, y + 33, 'IGIL', { ...o, size: 31, ls: 0.5 })}
      ${text(x - 2, y + 41, 'V', { ...o, size: 47 })}
      ${text(x + 1, y + 58, 'OF', { ...o, size: 13, sw: 2.4 })}
      ${text(x + 25, y + 67, 'ASH', { ...o, size: 33, ls: 0.5 })}
      <g stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"><path d="M ${x + 44} ${y + 73} V ${y + 96} M ${x + 38} ${y + 80} H ${x + 50}"/></g>
      <g stroke="#a59b90" stroke-width="1.2" fill="none" stroke-linecap="round"><path d="M ${x + 44} ${y + 73} V ${y + 96} M ${x + 38} ${y + 80} H ${x + 50}"/></g>
      <path d="M ${x + 44} ${y + 76.6} l 3.4 3.4 l -3.4 3.4 l -3.4 -3.4 Z" fill="#a59b90" stroke="${INK}" stroke-width=".8"/>
    </g>`;
}

export function hudBar(x = 144, y = 9, w = 202, h = 34) {
  const d = `M ${x + 9} ${y} H ${x + w - 9} L ${x + w} ${y + h / 2} L ${x + w - 9} ${y + h} H ${x + 9} L ${x} ${y + h / 2} Z`;
  const di = `M ${x + 11} ${y + 3.4} H ${x + w - 11} L ${x + w - 4.6} ${y + h / 2} L ${x + w - 11} ${y + h - 3.4} H ${x + 11} L ${x + 4.6} ${y + h / 2} Z`;
  const num = (px, v, fill, size = 17) => text(px, y + 23.4, v, { font: 'EB Garamond', weight: 600, size, fill, stroke: INK, sw: 2 });
  const knot = (px) => `<path d="M ${px} ${y + h / 2 - 4.4} l 4.4 4.4 l -4.4 4.4 l -4.4 -4.4 Z" fill="#171213" stroke="${BR}" stroke-width=".9"/>`;
  return `
    <path d="${d}" fill="#000" opacity=".6" transform="translate(1 3)" filter="url(#f-blur4)"/>
    <path d="${d}" fill="url(#ui-panel)" opacity=".94"/>
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="2.2"/>
    <path d="${d}" fill="none" stroke="${BR}" stroke-width="1"/>
    <path d="${di}" fill="none" stroke="${BR}" stroke-width=".5" opacity=".6"/>
    ${knot(x)}${knot(x + w)}
    <path d="M ${x + 88} ${y + 8} V ${y + h - 8} M ${x + 143} ${y + 8} V ${y + h - 8}" stroke="#5a4c3e" stroke-width=".7"/>
    ${icons.flame(x + 17, y + 5, 23)}${num(x + 46, '120', '#f08a3c', 19.5)}
    ${icons.hood(x + 97, y + 7.5, 19)}${num(x + 122, '3', '#d8cdb4')}
    ${icons.bell(x + 152, y + 8, 18)}${num(x + 177, '1', '#d8cdb4')}`;
}

export function actPanel(x = 818, y = 9, w = 159, h = 50) {
  const cx = x + w / 2;
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ui-panel)" opacity=".8"/>
    <path d="M ${x} ${y + 7} V ${y} H ${x + w} V ${y + 7}" fill="none" stroke="${BR}" stroke-width=".9"/>
    <path d="M ${x + 5} ${y - 3} l 3 3 l -3 3 l -3 -3 Z M ${x + w - 5} ${y - 3} l 3 3 l -3 3 l -3 -3 Z" fill="${BR}"/>
    ${garamond(cx, y + 19.4, 'Act I — Outer Crypts', 13.6, { weight: 600, anchor: 'middle', fill: '#efe5cf', stroke: INK, sw: 1.8 })}
    ${garamond(cx, y + 33, 'Wave 2 / 3', 9.4, { anchor: 'middle', fill: '#b9ad98' })}
    ${icons.skull(x + 2, y + 37, 13, '#cdbf9d')}
    <rect x="${x + 17}" y="${y + 41.4}" width="${w - 27}" height="4.6" fill="#07050a" stroke="#7a6a58" stroke-width=".6"/>
    <rect x="${x + 17.8}" y="${y + 42.2}" width="${(w - 28.6) * 0.2}" height="3" fill="url(#ui-wave)"/>
    <path d="M ${x + w - 10} ${y + 39.4} L ${x + w - 1} ${y + 43.7} L ${x + w - 10} ${y + 48} Z" fill="#8a7a66" stroke="${INK}" stroke-width=".6"/>`;
}

export function gear(cx = 1002, cy = 23, r = 14.5) {
  return `
    <circle cx="${cx}" cy="${cy + 2}" r="${r}" fill="#000" opacity=".55" filter="url(#f-blur2)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#ui-panel)" stroke="${INK}" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${BR}" stroke-width=".9"/>
    <path d="M ${cx} ${cy - r - 3} v 3 M ${cx} ${cy + r} v 3 M ${cx - r - 3} ${cy} h 3 M ${cx + r} ${cy} h 3" stroke="${BR}" stroke-width="1.2"/>
    ${icons.gear(cx - 9.5, cy - 9.5, 19, '#d8ccb2')}`;
}

export function objective(x = 889, y = 72, w = 127, h = 56) {
  const r = rng(5);
  let top = `M ${x} ${y + 2}`;
  for (let i = 1; i <= 12; i++) top += ` L ${f1(x + (w * i) / 12)} ${f1(y + (r() - 0.5) * 3)}`;
  let right = '';
  for (let i = 1; i <= 6; i++) right += ` L ${f1(x + w + (r() - 0.5) * 3)} ${f1(y + (h * i) / 6)}`;
  let bottom = '';
  for (let i = 11; i >= 0; i--) bottom += ` L ${f1(x + (w * i) / 12)} ${f1(y + h + (r() - 0.5) * 5)}`;
  let left = '';
  for (let i = 5; i >= 1; i--) left += ` L ${f1(x + (r() - 0.5) * 3)} ${f1(y + (h * i) / 6)}`;
  const d = `${top}${right}${bottom}${left} Z`;
  return `
    <path d="${d}" fill="#000" opacity=".6" transform="translate(2 3)" filter="url(#f-blur4)"/>
    <path d="${d}" fill="url(#ui-parch)"/>
    <clipPath id="ui-objclip"><path d="${d}"/></clipPath>
    <g clip-path="url(#ui-objclip)"><rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${h + 8}" filter="url(#f-stone-d)" opacity=".22"/></g>
    <path d="${d}" fill="none" stroke="#2a2218" stroke-width="1" opacity=".8"/>
    ${icons.diamond(x + 8.5, y + 8.6, 10, '#3a2a22')}
    ${icons.diamond(x + 11, y + 11.1, 5, '#c9b68e')}
    ${garamond(x + 24, y + 17.6, 'Defeat all waves', 10.4, { weight: 700, fill: '#1a140e' })}
    ${garamond(x + 24, y + 32.6, 'Keep the Last Bells intact', 8.7, { fill: '#2a2016' })}
    ${garamond(x + 24, y + 43.4, '(3/3)', 8.7, { fill: '#2a2016' })}`;
}

const statusIcon = {
  blight: `<path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" fill="#33400f" stroke="#0c1004" stroke-width="1.2"/>
    <path d="M 0 -9 L 3 -3 L 9 -1 L 4 3 L 5 9 L 0 5.4 L -5 9 L -4 3 L -9 -1 L -3 -3 Z" fill="#b4d43c"/>
    <circle r="2.6" fill="#ecf79a"/><path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" fill="none" stroke="#8fae2e" stroke-width=".7" transform="scale(.82)"/>`,
  scorched: `<path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" fill="#4a120e" stroke="#120404" stroke-width="1.2"/>
    <path d="M -8 1 L -3 -2 L -1 3 L 3 -3 L 8 0 M -3 -2 L -4 -7 M 3 -3 L 5 -8 M -1 3 L -2 8 M 3 -3 L 6 4" fill="none" stroke="#ff6a36" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" fill="none" stroke="#d8482a" stroke-width=".7" transform="scale(.82)"/>`,
  blood: `<path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" fill="#3a080c" stroke="#100203" stroke-width="1.2"/>
    <path d="M 0 -8 C 4 -2, 6.4 1, 6.4 4 C 6.4 7.6, 3.6 9.6, 0 9.6 C -3.6 9.6, -6.4 7.6, -6.4 4 C -6.4 1, -4 -2, 0 -8 Z" fill="#a01a24"/>
    <path d="M 0 -13 L 13 0 L 0 13 L -13 0 Z" fill="none" stroke="#8a1a22" stroke-width=".7" transform="scale(.82)"/>`,
};

export function legend(x = 900, y = 354, w = 116, h = 102) {
  const rows = [
    { icon: 'blight', name: 'Blight', desc: ['(Deals damage', 'over time)'], dy: 6 },
    { icon: 'scorched', name: 'Scorched', desc: ['(Deals damage)'], dy: 45 },
    { icon: 'blood', name: 'Blood-Soaked', desc: ['(Increases damage)'], dy: 74 },
  ];
  return `
    ${panel(x, y, w, h, { opacity: 0.72, stroke: '#4e443c' })}
    ${rows.map((r) => `
      <g transform="translate(${x + 19} ${y + r.dy + 13})">${statusIcon[r.icon]}</g>
      ${garamond(x + 38, y + r.dy + 9.6, r.name, 9.8, { fill: '#cfc4ae' })}
      ${r.desc.map((l, i) => garamond(x + 38, y + r.dy + 19.6 + i * 9.4, l, 8.2, { fill: '#958a7c' })).join('')}`).join('')}`;
}

export function modifierPanel(x = 7, y = 354, w = 174, h = 73) {
  const lines = ['Columns 5–9 are shrouded.', 'Enemies inside move faster', 'and cannot be targeted by', 'ranged units.'];
  const puff = (cx, cy, r) => `<circle cx="${x + cx}" cy="${y + cy}" r="${r}" fill="url(#ui-puff)" stroke="#141016" stroke-width=".7"/>`;
  return `
    ${panel(x, y, w, h)}
    <rect x="${x + 7}" y="${y + 8}" width="34" height="34" fill="#141012" stroke="#5a4e46" stroke-width=".8"/>
    ${puff(17, 30, 7)}${puff(31, 31, 7.4)}${puff(24, 34, 7)}${puff(19, 21, 7)}${puff(30, 21, 6.4)}${puff(24, 16, 6)}${puff(24, 26, 7.4)}
    ${garamond(x + 50, y + 16.4, 'Shroud of Darkness', 10.6, { weight: 600, fill: '#efe5cf' })}
    ${lines.map((l, i) => garamond(x + 50, y + 30.4 + i * 11.4, l, 9.3, { fill: '#b9ad98' })).join('')}`;
}

// Code-drawn stand-in for the commander bust, in a 135x148 box.
const BUST = `
  <path d="M 18 148 C 26 118, 54 104, 84 104 C 114 104, 132 122, 140 148 Z" fill="url(#ui-cloak)"/>
  <path d="M 20 148 C 28 124, 46 110, 66 106" fill="none" stroke="#c8c0b4" stroke-width="1.6" opacity=".55"/>
  <path d="M 70 112 L 84 130 L 100 112" fill="none" stroke="#4a4244" stroke-width="2"/>
  <path d="M -4 148 L -4 88 C 12 82, 34 86, 52 100 C 44 116, 32 132, 26 148 Z" fill="url(#ui-red)"/>
  <path d="M 4 100 C 18 104, 30 114, 36 132 M 10 118 C 20 122, 28 132, 30 144" stroke="#2a050a" stroke-width="1.6" fill="none" opacity=".55"/>
  <path d="M -2 90 C 12 84, 32 88, 50 101" fill="none" stroke="#e08a56" stroke-width="1.6" opacity=".8"/>
  <path d="M 50 98 C 60 114, 92 116, 106 98 L 116 120 C 92 134, 60 132, 44 116 Z" fill="url(#ui-red)"/>
  <path d="M 60 112 C 72 120, 90 120, 100 110" fill="none" stroke="#2a050a" stroke-width="1.6" opacity=".6"/>
  <path d="M 68 6 C 104 4, 124 30, 120 66 C 118 84, 110 96, 100 102 L 54 104 C 38 92, 28 76, 30 54 C 32 28, 48 8, 68 6 Z" fill="#2a2426" stroke="#060405" stroke-width="1.6"/>
  <path d="M 40 40 C 46 22, 58 12, 72 10" fill="none" stroke="#b9ada4" stroke-width="2" opacity=".7" stroke-linecap="round"/>
  <path d="M 54 44 C 52 64, 58 88, 76 98 C 92 96, 104 80, 102 56 C 90 50, 66 48, 54 44 Z" fill="url(#ui-face)"/>
  <path d="M 52 44 C 70 42, 92 44, 104 52 L 104 60 C 90 56, 68 56, 52 60 Z" fill="#0a0708" opacity=".6"/>
  <path d="M 58 57 Q 66 54 74 57 M 82 57 Q 90 54 98 57" stroke="#1a0e0c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M 60 62.4 Q 66 59.4 72 62.4 Q 66 64.8 60 62.4 Z M 82 62.4 Q 88 59.4 94 62.4 Q 88 64.8 82 62.4 Z" fill="#0c0808"/>
  <path d="M 78 62 C 77 70, 76 76, 80 79" stroke="#e0a070" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M 70 86 Q 81 84.2 92 86" stroke="#2a1410" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M 60 80 C 64 96, 90 100, 100 82 C 96 92, 82 98, 72 96 C 64 94, 60 88, 60 80 Z" fill="#241512" opacity=".7"/>`;

/** Commander bust over a thorned frame. `art` = { href, aspect } swaps in a generated cut-out. */
export function portrait(art, x = 0, y = 432, w = 141, h = 144) {
  const fx = x + 7, fy = y + 34, fw = 112, fh = h - 34 + 4;
  const spike = (px, py, dx, dy) => `<path d="M ${px - dy * 2.4} ${py - dx * 2.4} L ${px + dx * 7} ${py + dy * 7} L ${px + dy * 2.4} ${py + dx * 2.4} Z" fill="#8a7c6a" stroke="${INK}" stroke-width=".7"/>`;
  let thorns = '';
  for (let i = 1; i < 6; i++) thorns += spike(fx + (fw * i) / 6, fy, 0, -1) + spike(fx + fw, fy + (fh * i) / 6, 1, 0);
  let fig;
  if (art) {
    const ih = h + 6, iw = Math.min(ih * art.aspect, w + 26);
    fig = `<image href="${art.href}" x="${f1(x)}" y="${f1(y + h - iw / art.aspect)}" width="${f1(iw)}" height="${f1(iw / art.aspect)}"/>`;
  } else {
    fig = `<clipPath id="ui-pclip"><rect x="-6" y="-10" width="150" height="158"/></clipPath><g clip-path="url(#ui-pclip)" transform="translate(${x + 2} ${y - 2})">${BUST}</g>`;
  }
  return `
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#ui-portrait-bg)"/>
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="none" stroke="${INK}" stroke-width="3"/>
    <rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="none" stroke="#8a7c6a" stroke-width="1.3"/>
    <rect x="${fx + 3.4}" y="${fy + 3.4}" width="${fw - 6.8}" height="${fh - 6.8}" fill="none" stroke="#5a4e44" stroke-width=".6"/>
    ${thorns}
    ${flourish(fx, fy, 1, 1, 0.9)}${flourish(fx + fw, fy, -1, 1, 0.9)}
    ${fig}`;
}

export function stats(x = 144, y = 508, w = 92, h = 52) {
  const bx = x + 25, bw = w - 31, by = y + 7, bh = 14;
  const ribbon = `M ${bx} ${by} H ${bx + bw} L ${bx + bw - 4} ${by + bh / 2} L ${bx + bw} ${by + bh} H ${bx} L ${bx + 4} ${by + bh / 2} Z`;
  return `
    ${panel(x, y, w, h, { opacity: 0.8, stroke: '#5a4e44' })}
    <path d="${ribbon}" fill="url(#ui-hp)" stroke="${INK}" stroke-width="1.2"/>
    <path d="M ${bx + 3} ${by + 1.6} H ${bx + bw - 3}" stroke="#ff9a8a" stroke-width=".7" opacity=".5"/>
    ${icons.heart(x + 5, y + 5, 18, '#e03a34')}
    ${garamond(bx + bw / 2 + 4, by + 10.8, '100 / 100', 10.6, { weight: 600, anchor: 'middle', fill: '#f6ecd2', stroke: '#2a0508', sw: 1.4 })}
    ${icons.shield(x + 14, y + 27, 18, '#c9bfae')}
    <path d="M ${x + 23} ${y + 31.5} v 9 M ${x + 19.6} ${y + 35} h 6.8" stroke="#2a2422" stroke-width="1.4"/>
    ${garamond(x + 43, y + 42, '3', 14.5, { weight: 600, fill: '#d8cdb4' })}`;
}

export function pauseButton(x = 842, y = 505, w = 162, h = 52) {
  const d = cutPath(x, y, w, h, 7);
  const cx = x + w / 2;
  return `
    <path d="${d}" fill="#000" opacity=".65" transform="translate(1 4)" filter="url(#f-blur4)"/>
    <path d="${d}" fill="url(#ui-panel)" opacity=".95"/>
    <path d="${d}" fill="none" stroke="${INK}" stroke-width="2.6"/>
    <path d="${d}" fill="none" stroke="${BR}" stroke-width="1.5"/>
    <path d="${cutPath(x + 5, y + 5, w - 10, h - 10, 4)}" fill="none" stroke="${BR}" stroke-width=".7" opacity=".75"/>
    ${corners(x, y, w, h, 1.1)}
    <g fill="none" stroke="${BR}" stroke-width="1.1" stroke-linecap="round">
      <path d="M ${cx} ${y - 1} V ${y - 12} M ${cx - 4} ${y - 8} H ${cx + 4} M ${cx - 9} ${y - 1} C ${cx - 8} ${y - 6}, ${cx - 3} ${y - 6}, ${cx} ${y - 1} C ${cx + 3} ${y - 6}, ${cx + 8} ${y - 6}, ${cx + 9} ${y - 1}"/>
      <path d="M ${cx - 9} ${y + h + 1} C ${cx - 5} ${y + h + 5}, ${cx + 5} ${y + h + 5}, ${cx + 9} ${y + h + 1}"/>
      <path d="M ${x - 1} ${y + h / 2 - 7} L ${x - 7} ${y + h / 2} L ${x - 1} ${y + h / 2 + 7} M ${x + w + 1} ${y + h / 2 - 7} L ${x + w + 7} ${y + h / 2} L ${x + w + 1} ${y + h / 2 + 7}"/>
    </g>
    ${icons.pause(x + 26, y + 15, 22, '#e2d6bc')}
    ${garamond(x + 62, y + 31, 'Tactical Pause', 14, { weight: 600, fill: '#eadfc6', stroke: INK, sw: 1.8 })}`;
}

// ---------- cards ----------
const SPRITE_DIM = { w: 256, h: 384 };
const CARD_W = 180, CARD_H = 256;

/**
 * One card in its own 180x256 space. (cx, y) is the top centre, `angle` fans it around its
 * centre. Art window: `art` (data URI covering 160x100) or, without it, `sprite` cropped with
 * crop = [x, y, w] in the sprite's 256x384 units over a code-drawn night sky.
 */
export function card({ cx, y, width, angle = 0, name, cost, lines, sprite, crop, art, badge, selected }) {
  const s = width / CARD_W;
  const edge = selected ? '#efe2c2' : 'url(#cd-edge)';
  const titleSize = fit(name, { font: 'EB Garamond', weight: 600, size: 19.5 }, 132);
  const costStr = String(cost);
  const costW = 19 + 3 + costStr.length * 9.2;
  const cs = 90 - costW / 2;
  const body = cutPath(0, 0, CARD_W, CARD_H, 5);
  let window;
  if (art) {
    window = `<image href="${art}" x="10" y="72" width="160" height="100" preserveAspectRatio="xMidYMid slice"/>`;
  } else {
    const k = 160 / crop[2];
    window = `
      <circle cx="132" cy="100" r="46" fill="url(#cd-moonglow)"/>
      <circle cx="132" cy="100" r="17" fill="url(#cd-moon)"/>
      <path d="M 10 172 V 140 L 18 140 L 18 124 L 22 112 L 26 124 L 26 140 L 38 140 L 38 128 L 42 88 L 46 128 L 46 140 L 54 140 L 54 150 L 68 150 L 68 172 Z" fill="#0a0708" opacity=".85"/>
      <rect x="10" y="136" width="160" height="30" fill="url(#cd-mist)"/>
      <image href="${pngUri(sprite, 768)}" x="${f1(10 - crop[0] * k)}" y="${f1(72 - crop[1] * k)}" width="${f1(SPRITE_DIM.w * k)}" height="${f1(SPRITE_DIM.h * k)}"/>`;
  }
  const ty = 211 - ((lines.length - 1) * 16.4) / 2 + 4.6;
  return `
    <g transform="translate(${f1(cx)} ${f1(y)}) scale(${s.toFixed(4)}) rotate(${angle} 0 ${CARD_H / 2}) translate(${-CARD_W / 2} 0)">
      ${selected ? `<ellipse cx="90" cy="128" rx="125" ry="165" fill="url(#cd-glow)" opacity=".55"/>` : ''}
      <path d="${cutPath(3, 8, CARD_W - 2, CARD_H, 5)}" fill="#000" opacity=".7" filter="url(#f-blur4)"/>
      <path d="${body}" fill="url(#cd-frame)"/>
      <g clip-path="url(#cd-card-clip)"><rect width="${CARD_W}" height="${CARD_H}" filter="url(#f-stone-d)" opacity=".5"/><rect width="${CARD_W}" height="${CARD_H}" filter="url(#f-grain)" opacity=".16"/></g>
      <path d="${body}" fill="none" stroke="${INK}" stroke-width="2.4"/>
      <path d="${cutPath(2.6, 2.6, CARD_W - 5.2, CARD_H - 5.2, 4)}" fill="none" stroke="${edge}" stroke-width="1.8"/>
      <path d="${cutPath(6, 6, CARD_W - 12, CARD_H - 12, 2.4)}" fill="none" stroke="${INK}" stroke-width="1" opacity=".9"/>
      ${text(94, 34, name, { font: 'EB Garamond', weight: 600, size: titleSize, fill: '#efe5cf', anchor: 'middle', stroke: INK, sw: 1.2 })}
      <rect x="10" y="44" width="160" height="26" fill="#0e0b0c" opacity=".85"/>
      <path d="M 10 44 H 170 M 10 70 H 170" stroke="${edge}" stroke-width=".7" opacity=".55"/>
      ${icons.flame(cs, 46.6, 19)}
      ${text(cs + 22, 64, costStr, { font: 'EB Garamond', weight: 600, size: 19, fill: '#efe5cf' })}
      <rect x="10" y="72" width="160" height="100" fill="url(#cd-art)"/>
      <g clip-path="url(#cd-art-clip)">
        ${window}
        <rect x="10" y="72" width="160" height="100" fill="url(#cd-vig)"/>
      </g>
      <rect x="10" y="72" width="160" height="100" fill="none" stroke="${INK}" stroke-width="2"/>
      <rect x="11.2" y="73.2" width="157.6" height="97.6" fill="none" stroke="${edge}" stroke-width=".8" opacity=".7"/>
      <rect x="10" y="176" width="160" height="70" fill="#100c0d" stroke="${INK}" stroke-width="1.4"/>
      <rect x="11.2" y="177.2" width="157.6" height="67.6" fill="none" stroke="${edge}" stroke-width=".7" opacity=".45"/>
      <g font-family="EB Garamond" font-weight="500" font-size="14.6" fill="#e4d9c0" text-anchor="middle">
        ${lines.map((l, i) => `<text x="90" y="${f1(ty + i * 16.4)}">${esc(l)}</text>`).join('')}
      </g>
      ${badge ? `
        <rect x="136" y="58" width="36" height="25" fill="#1a1516" stroke="${INK}" stroke-width="2"/>
        <rect x="136" y="58" width="36" height="25" fill="none" stroke="${edge}" stroke-width="1"/>
        ${text(154, 76.4, badge, { font: 'EB Garamond', weight: 600, size: 17, fill: '#efe5cf', anchor: 'middle' })}` : ''}
      <path d="M 12 -4 L 28 12 L 12 28 L -4 12 Z" fill="#1d1819" stroke="${INK}" stroke-width="2.2"/>
      <path d="M 12 -4 L 28 12 L 12 28 L -4 12 Z" fill="none" stroke="${edge}" stroke-width="1.2"/>
      <path d="M 12 4 C 15 8, 15 10, 12 12 C 9 10, 9 8, 12 4 Z M 4.6 12 C 8 9.6, 10 10, 12 12 C 10 14, 8 14.4, 4.6 12 Z M 19.4 12 C 16 9.6, 14 10, 12 12 C 14 14, 16 14.4, 19.4 12 Z M 12 12 L 13.4 20 H 10.6 Z" fill="#9a8a70"/>
    </g>`;
}
