// HUD and UI chrome laid out to the reference's 1024x576 design space: logo, resource bar,
// act/wave panel, objective note, status legend, modifier panel, commander portrait,
// card hand, Tactical Pause button.
import { Resvg } from '@resvg/resvg-js';
import { f1, plate, text, icons, rng, pngUri, cutPath, esc, FONT_FILES } from './util.mjs';

export const UI_DEFS = `
  <linearGradient id="ui-parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9bfa6"/><stop offset=".6" stop-color="#a99e86"/><stop offset="1" stop-color="#857a64"/></linearGradient>
  <linearGradient id="ui-hp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a1018"/><stop offset="1" stop-color="#d03a30"/></linearGradient>
  <linearGradient id="ui-wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e1218"/><stop offset="1" stop-color="#e0482e"/></linearGradient>
  <linearGradient id="ui-fadeplate" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0809" stop-opacity="0"/><stop offset=".12" stop-color="#0c0809" stop-opacity=".78"/><stop offset=".9" stop-color="#0c0809" stop-opacity=".78"/><stop offset="1" stop-color="#0c0809" stop-opacity="0"/></linearGradient>
  <radialGradient id="ui-logo-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".8"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="ui-portrait-bg" cx=".15" cy=".75" r=".95"><stop offset="0" stop-color="#8a4a22"/><stop offset=".45" stop-color="#2e1a18"/><stop offset="1" stop-color="#0b0708"/></radialGradient>
  <linearGradient id="ui-cloak" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3234"/><stop offset="1" stop-color="#0c0809"/></linearGradient>
  <linearGradient id="ui-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8402c"/><stop offset=".5" stop-color="#8a1a22"/><stop offset="1" stop-color="#3a080e"/></linearGradient>
  <radialGradient id="ui-face" cx=".3" cy=".6" r=".8"><stop offset="0" stop-color="#b87a52"/><stop offset=".55" stop-color="#6a4434"/><stop offset="1" stop-color="#1e1210"/></radialGradient>
  <linearGradient id="cd-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46403f"/><stop offset=".5" stop-color="#252021"/><stop offset="1" stop-color="#0f0c0d"/></linearGradient>
  <linearGradient id="cd-art" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a1c1c"/><stop offset=".6" stop-color="#1a0f10"/><stop offset="1" stop-color="#0a0708"/></linearGradient>
  <radialGradient id="cd-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b3302c"/><stop offset=".7" stop-color="#8a1f22"/><stop offset="1" stop-color="#8a1f22" stop-opacity="0"/></radialGradient>
  <radialGradient id="cd-moonglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c0342c" stop-opacity=".45"/><stop offset="1" stop-color="#c0342c" stop-opacity="0"/></radialGradient>
  <radialGradient id="cd-vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>
  <linearGradient id="cd-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7a80" stop-opacity="0"/><stop offset=".5" stop-color="#8a7a80" stop-opacity=".26"/><stop offset="1" stop-color="#8a7a80" stop-opacity="0"/></linearGradient>
  <radialGradient id="cd-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb050" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
  <clipPath id="cd-card-clip"><rect x="0" y="0" width="180" height="250" rx="10"/></clipPath>
  <clipPath id="cd-art-clip"><rect x="10" y="56" width="160" height="124" rx="3"/></clipPath>
`;

const measure = (str, o) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="100"><text x="0" y="60" font-family="${o.font}" font-weight="${o.weight}" font-size="${o.size}" letter-spacing="${o.ls ?? 0}">${esc(str)}</text></svg>`;
  const b = new Resvg(svg, { font: { fontFiles: FONT_FILES, loadSystemFonts: false } }).getBBox();
  return b ? b.width : 0;
};
const fit = (str, o, maxW) => Math.min(o.size, (o.size * maxW) / measure(str, o));

export function logo(x, y) {
  return `
    <ellipse cx="${x + 56}" cy="${y + 38}" rx="92" ry="48" fill="url(#ui-logo-glow)"/>
    ${text(x, y + 44, 'VIGIL', { size: 40, ls: 1.5, fill: 'url(#g-silver)', stroke: '#050408', sw: 3.6 })}
    ${text(x + 56, y + 64, 'OF ASH', { size: 15, ls: 6, fill: 'url(#g-silver)', stroke: '#050408', sw: 2.6, anchor: 'middle' })}
    <path d="M ${x + 2} ${y + 59.5} H ${x + 16} M ${x + 96} ${y + 59.5} H ${x + 112}" stroke="url(#g-bronze)" stroke-width="1" opacity=".8"/>
    ${icons.flame(x + 47, y + 68, 16)}`;
}

export function hudBar(x, y, w = 225, h = 32) {
  const d = `M ${x + 10} ${y} H ${x + w - 10} L ${x + w} ${y + h / 2} L ${x + w - 10} ${y + h} H ${x + 10} L ${x} ${y + h / 2} Z`;
  const cells = [
    { icon: icons.flame(x + 16, y + 7, 18), val: '120', fill: '#f2933c' },
    { icon: icons.hood(x + 92, y + 7, 18), val: '3', fill: '#d8cdb4' },
    { icon: icons.bell(x + 167, y + 7, 18), val: '1', fill: '#d8cdb4' },
  ];
  return `
    <path d="${d}" fill="#000" opacity=".6" transform="translate(1 3)" filter="url(#f-blur4)"/>
    <path d="${d}" fill="url(#g-plate)"/>
    <path d="${d}" fill="none" stroke="#050408" stroke-width="2"/>
    <path d="${d}" fill="none" stroke="url(#g-bronze)" stroke-width=".9"/>
    <path d="M ${x + 14} ${y + 3.4} H ${x + w - 14}" stroke="#fff" stroke-opacity=".12"/>
    <path d="M ${x + 76} ${y + 5} V ${y + h - 5} M ${x + 151} ${y + 5} V ${y + h - 5}" stroke="#050408" stroke-width="1.4"/>
    <path d="M ${x + 77} ${y + 5} V ${y + h - 5} M ${x + 152} ${y + 5} V ${y + h - 5}" stroke="url(#g-bronze)" stroke-width=".5" opacity=".7"/>
    ${cells.map((c, i) => c.icon + text(x + 40 + i * 75, y + 23.4, c.val, { font: 'Cinzel', size: 17, fill: c.fill, stroke: '#050408', sw: 2.4 })).join('')}`;
}

export function actPanel(x, y, w = 212, h = 60) {
  return `
    <rect x="${x - 4}" y="${y}" width="${w + 8}" height="${h}" fill="url(#ui-fadeplate)"/>
    <path d="M ${x + 6} ${y + h - 2} H ${x + w - 6}" stroke="url(#g-bronze)" stroke-width=".6" opacity=".5"/>
    ${text(x + 58, y + 20, 'Act I — Outer Crypts', { font: 'EB Garamond', weight: 700, size: 12.6, fill: '#ece2cc', stroke: '#050408', sw: 2 })}
    ${text(x + 86, y + 34, 'Wave 2 / 3', { font: 'EB Garamond', weight: 500, size: 9.6, fill: '#bdb09a' })}
    ${icons.skull(x + 9, y + 38, 14, '#cdbf9d')}
    <rect x="${x + 28}" y="${y + 43}" width="${w - 38}" height="5.4" rx="2.7" fill="#07050a" stroke="#6a5a50" stroke-width=".6"/>
    <rect x="${x + 29}" y="${y + 44}" width="${(w - 40) * 0.36}" height="3.4" rx="1.7" fill="url(#ui-wave)"/>
    <path d="M ${x + w - 10} ${y + 40} L ${x + w - 2} ${y + 45.7} L ${x + w - 10} ${y + 51.4} Z" fill="#7a6e66"/>`;
}

export function gear(cx, cy, r = 14) {
  return `
    <circle cx="${cx}" cy="${cy + 2}" r="${r}" fill="#000" opacity=".55" filter="url(#f-blur2)"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#g-plate)" stroke="#050408" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#a8a098" stroke-width=".8"/>
    ${icons.gear(cx - 8.5, cy - 8.5, 17)}`;
}

export function objective(x, y, w = 127, h = 58) {
  const r = rng(5);
  let top = `M ${x} ${y + 2}`;
  for (let i = 1; i <= 12; i++) top += ` L ${f1(x + (w * i) / 12)} ${f1(y + (r() - 0.5) * 3)}`;
  let right = '';
  for (let i = 1; i <= 6; i++) right += ` L ${f1(x + w + (r() - 0.5) * 2.4)} ${f1(y + (h * i) / 6)}`;
  let bottom = '';
  for (let i = 11; i >= 0; i--) bottom += ` L ${f1(x + (w * i) / 12)} ${f1(y + h + (r() - 0.5) * 4.5)}`;
  let left = '';
  for (let i = 5; i >= 1; i--) left += ` L ${f1(x + (r() - 0.5) * 2.4)} ${f1(y + (h * i) / 6)}`;
  const d = `${top}${right}${bottom}${left} Z`;
  return `
    <path d="${d}" fill="#000" opacity=".55" transform="translate(2 3)" filter="url(#f-blur4)"/>
    <path d="${d}" fill="url(#ui-parch)"/>
    <path d="${d}" fill="none" stroke="#2a2218" stroke-width="1" opacity=".7"/>
    <path d="${d}" fill="#000" opacity=".08" filter="url(#f-grain)"/>
    ${icons.diamond(x + 8, y + 10, 9, '#3a2a22')}
    ${text(x + 22, y + 18, 'Defeat all waves', { font: 'EB Garamond', weight: 700, size: 9.6, fill: '#1c1610' })}
    ${text(x + 22, y + 32, 'Keep the Last Bells intact', { font: 'EB Garamond', weight: 500, size: 7.8, fill: '#2c2218' })}
    ${text(x + 22, y + 43, '(3/3)', { font: 'EB Garamond', weight: 500, size: 7.8, fill: '#2c2218' })}`;
}

export function legend(x, y, w = 115, h = 52) {
  const rows = [
    { name: 'Blight', desc: '(Deals damage over time)', c: '#b8d84a', icon: `<path d="M -5 0 L 0 -6 L 5 0 L 0 6 Z" fill="#6f8a22"/><path d="M -3.4 0 L 0 -4 L 3.4 0 L 0 4 Z" fill="#c6e45a"/><circle cx="0" cy="0" r="1.4" fill="#2c3a0c"/>` },
    { name: 'Scorched', desc: '(Deals damage)', c: '#f06a4a', icon: `<path d="M -5 0 L 0 -6 L 5 0 L 0 6 Z" fill="#6a1a14"/><path d="M -3 1 L -1 -2 L 0.6 1 L 3 -1.6" stroke="#ff7a3a" stroke-width="1.2" fill="none"/>` },
    { name: 'Blood-Soaked', desc: '(Increases damage)', c: '#c8505a', icon: `<path d="M -5 0 L 0 -6 L 5 0 L 0 6 Z" fill="#4a0d12"/><path d="M -3.2 0 L 0 -3.8 L 3.2 0 L 0 3.8 Z" fill="#8a1a22"/>` },
  ];
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#0c0809" opacity=".78"/>
    <rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}" rx="2" fill="none" stroke="#5a4c46" stroke-width=".8"/>
    ${rows.map((r, i) => `
      <g transform="translate(${x + 11} ${y + 11 + i * 15.5})">${r.icon}</g>
      ${text(x + 22, y + 11 + i * 15.5, r.name, { font: 'EB Garamond', weight: 700, size: 8.2, fill: '#d8cdb4' })}
      ${text(x + 22, y + 17.8 + i * 15.5, r.desc, { font: 'EB Garamond', weight: 500, size: 6.4, fill: '#9a8e80' })}`).join('')}`;
}

export function modifierPanel(x, y, w = 176, h = 50) {
  const l = (i, t) => text(x + 44, y + 25 + i * 9.2, t, { font: 'EB Garamond', weight: 500, size: 7.5, fill: '#c2b59a' });
  return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#0c0809" opacity=".82"/>
    <rect x="${x + .5}" y="${y + .5}" width="${w - 1}" height="${h - 1}" rx="2" fill="none" stroke="#6a5a50" stroke-width=".8"/>
    <rect x="${x + 6}" y="${y + 8}" width="30" height="34" rx="2" fill="#120d0f" stroke="#4a3e3a" stroke-width=".8"/>
    <g filter="url(#f-blur2)"><ellipse cx="${x + 21}" cy="${y + 28}" rx="11" ry="6" fill="#8a7a90" opacity=".7"/><ellipse cx="${x + 17}" cy="${y + 21}" rx="8" ry="5" fill="#a898b0" opacity=".6"/><ellipse cx="${x + 25}" cy="${y + 17}" rx="7" ry="4" fill="#6a5a78" opacity=".7"/></g>
    ${text(x + 44, y + 15, 'Shroud of Darkness', { font: 'EB Garamond', weight: 700, size: 9.2, fill: '#ece2cc' })}
    ${l(0, 'Columns 5–9 are shrouded.')}
    ${l(1, 'Enemies inside move faster and')}
    ${l(2, 'cannot be targeted by ranged units.')}`;
}

export function portrait(x, y, w = 135, h = 148) {
  return `
    <clipPath id="ui-pclip"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#ui-portrait-bg)"/>
    <g clip-path="url(#ui-pclip)" transform="translate(${x} ${y})">
      <!-- shoulders and cloak -->
      <path d="M 18 148 C 26 118, 54 104, 84 104 C 114 104, 132 122, 140 148 Z" fill="url(#ui-cloak)"/>
      <path d="M 20 148 C 28 124, 46 110, 66 106" fill="none" stroke="#c8c0b4" stroke-width="1.6" opacity=".55"/>
      <path d="M 70 112 L 84 130 L 100 112" fill="none" stroke="#4a4244" stroke-width="2"/>
      <path d="M -4 148 L -4 88 C 12 82, 34 86, 52 100 C 44 116, 32 132, 26 148 Z" fill="url(#ui-red)"/>
      <path d="M 4 100 C 18 104, 30 114, 36 132 M 10 118 C 20 122, 28 132, 30 144" stroke="#2a050a" stroke-width="1.6" fill="none" opacity=".55"/>
      <path d="M -2 90 C 12 84, 32 88, 50 101" fill="none" stroke="#e08a56" stroke-width="1.6" opacity=".8"/>
      <!-- scarf -->
      <path d="M 50 98 C 60 114, 92 116, 106 98 L 116 120 C 92 134, 60 132, 44 116 Z" fill="url(#ui-red)"/>
      <path d="M 60 112 C 72 120, 90 120, 100 110" fill="none" stroke="#2a050a" stroke-width="1.6" opacity=".6"/>
      <!-- hood and face -->
      <path d="M 68 6 C 104 4, 124 30, 120 66 C 118 84, 110 96, 100 102 L 54 104 C 38 92, 28 76, 30 54 C 32 28, 48 8, 68 6 Z" fill="#1a1415"/>
      <path d="M 40 40 C 46 22, 58 12, 72 10" fill="none" stroke="#ffb868" stroke-width="2" opacity=".75" stroke-linecap="round"/>
      <path d="M 54 44 C 52 64, 58 88, 76 98 C 92 96, 104 80, 102 56 C 90 50, 66 48, 54 44 Z" fill="url(#ui-face)"/>
      <path d="M 52 44 C 70 42, 92 44, 104 52 L 104 60 C 90 56, 68 56, 52 60 Z" fill="#0a0708" opacity=".6"/>
      <path d="M 58 57 Q 66 54 74 57 M 82 57 Q 90 54 98 57" stroke="#1a0e0c" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <path d="M 60 62.4 Q 66 59.4 72 62.4 Q 66 64.8 60 62.4 Z M 82 62.4 Q 88 59.4 94 62.4 Q 88 64.8 82 62.4 Z" fill="#0c0808"/>
      <circle cx="67.6" cy="61.6" r=".9" fill="#ffd9a0"/><circle cx="89.6" cy="61.6" r=".9" fill="#ffd9a0"/>
      <path d="M 78 62 C 77 70, 76 76, 80 79" stroke="#e0a070" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M 70 86 Q 81 84.2 92 86" stroke="#2a1410" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      <path d="M 60 80 C 64 96, 90 100, 100 82 C 96 92, 82 98, 72 96 C 64 94, 60 88, 60 80 Z" fill="#241512" opacity=".7"/>
      <rect x="0" y="0" width="${w}" height="${h}" fill="url(#cd-vig)"/>
    </g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#050408" stroke-width="1.6"/>
    <path d="M ${x} ${y} H ${x + w}" stroke="url(#g-bronze)" stroke-width=".8" opacity=".8"/>
    <path d="M ${x + w} ${y} V ${y + h}" stroke="url(#g-bronze)" stroke-width=".8" opacity=".8"/>`;
}

export function stats(x, y, w = 106, h = 54) {
  return `
    ${plate(x, y, w, h, { cut: 5, shadow: false })}
    ${icons.heart(x + 8, y + 9, 15)}
    <rect x="${x + 28}" y="${y + 11}" width="${w - 36}" height="11" rx="2" fill="#07050a" stroke="#050408" stroke-width=".8"/>
    <rect x="${x + 29}" y="${y + 12}" width="${w - 38}" height="9" rx="1.6" fill="url(#ui-hp)"/>
    ${text(x + 28 + (w - 36) / 2, y + 20, '100 / 100', { font: 'EB Garamond', weight: 600, size: 8.4, fill: '#f6ecd2', anchor: 'middle', stroke: '#2a0508', sw: 1.6 })}
    ${icons.shield(x + 8, y + 30, 15)}
    ${text(x + 32, y + 43, '3', { font: 'Cinzel', size: 15, fill: '#d8cdb4', stroke: '#050408', sw: 2.2 })}`;
}

export function pauseButton(x, y, w = 175, h = 52) {
  return `
    ${plate(x, y, w, h, { cut: 9, tw: 1.4 })}
    <path d="${cutPath(x + 5, y + 5, w - 10, h - 10, 6)}" fill="none" stroke="url(#g-bronze)" stroke-width=".7" opacity=".7"/>
    ${icons.pause(x + 20, y + 14, 24)}
    ${text(x + 54, y + 32, 'Tactical Pause', { font: 'EB Garamond', weight: 700, size: 15.4, fill: '#eadfc6', stroke: '#050408', sw: 2.2 })}`;
}

// ---------- cards ----------
const SPRITE_DIM = { w: 256, h: 384 };

/**
 * One card in its own 180x250 space, scaled to `width`.
 * crop = [x, y, w]: the part of the sprite (256x384 units) shown in the art window.
 */
export function card({ x, y, width, name, cost, lines, sprite, crop, badge, selected }) {
  const k = 160 / crop[2];
  const ix = 10 - crop[0] * k;
  const iy = 56 - crop[1] * k;
  const s = width / 180;
  const titleSize = fit(name, { font: 'EB Garamond', weight: 700, size: 15.4 }, 134);
  const gold = selected ? '#ffd98a' : 'url(#g-bronze)';
  return `
    <g transform="translate(${f1(x)} ${f1(y)}) scale(${s.toFixed(4)})">
      ${selected ? `<ellipse cx="90" cy="130" rx="120" ry="150" fill="url(#cd-glow)" opacity=".7"/>` : ''}
      <path d="${cutPath(2, 6, 176, 250, 10)}" fill="#000" opacity=".6" filter="url(#f-blur4)"/>
      <g clip-path="url(#cd-card-clip)">
        <rect width="180" height="250" fill="url(#cd-frame)"/>
        <rect width="180" height="250" filter="url(#f-grain)" opacity=".22"/>
        <rect x=".8" y=".8" width="178.4" height="248.4" rx="9.4" fill="none" stroke="#050304" stroke-width="1.6"/>
        <rect x="4" y="4" width="172" height="242" rx="7.5" fill="none" stroke="${gold}" stroke-width="2.2"/>
        <rect x="6.6" y="6.6" width="166.8" height="236.8" rx="5.6" fill="none" stroke="#050304" stroke-width=".9" opacity=".9"/>
        <path d="M 3 24 V 10 Q 3 3 10 3 H 24 M 177 24 V 10 Q 177 3 170 3 H 156 M 3 226 V 240 Q 3 247 10 247 H 24 M 177 226 V 240 Q 177 247 170 247 H 156" fill="none" stroke="${gold}" stroke-width="3.6" stroke-linecap="round"/>
        <g fill="${gold}"><path d="M 90 247 l 5 -4.4 l -5 -4.4 l -5 4.4 Z"/></g>
        <path d="M 16 9 H 164 L 174 20.4 L 164 32 H 16 L 6 20.4 Z" fill="#0d0a0b" stroke="${gold}" stroke-width="1.5"/>
        <path d="M 20 12.6 H 160 L 168 20.4 L 160 28.4 H 20 L 12 20.4 Z" fill="none" stroke="#050304" stroke-width=".8"/>
        ${text(90, 26, name, { font: 'EB Garamond', weight: 700, size: titleSize, fill: '#f1e7cc', anchor: 'middle' })}
        <rect x="60" y="35" width="60" height="18" rx="9" fill="#0d0a0b" stroke="${gold}" stroke-width="1.2"/>
        ${icons.flame(68, 36.4, 15)}
        ${text(99, 49.6, String(cost), { font: 'Cinzel', size: 14, fill: '#ffb558', anchor: 'middle' })}
        <rect x="10" y="56" width="160" height="124" rx="3" fill="url(#cd-art)"/>
        <g clip-path="url(#cd-art-clip)">
          <circle cx="132" cy="92" r="46" fill="url(#cd-moonglow)"/>
          <circle cx="132" cy="92" r="19" fill="url(#cd-moon)"/>
          <path d="M 10 180 L 10 130 L 18 130 L 18 112 L 22 100 L 26 112 L 26 130 L 38 130 L 38 118 L 42 70 L 46 118 L 46 130 L 54 130 L 54 142 L 68 142 L 68 180 Z" fill="#0a0708" opacity=".85"/>
          <rect x="10" y="134" width="160" height="30" fill="url(#cd-mist)"/>
          <image href="${pngUri(sprite, 768)}" x="${f1(ix)}" y="${f1(iy)}" width="${f1(SPRITE_DIM.w * k)}" height="${f1(SPRITE_DIM.h * k)}"/>
          <rect x="10" y="56" width="160" height="124" fill="url(#cd-vig)"/>
        </g>
        <rect x="10" y="56" width="160" height="124" rx="3" fill="none" stroke="#050304" stroke-width="2"/>
        <rect x="11" y="57" width="158" height="122" rx="2.4" fill="none" stroke="${gold}" stroke-width=".9" opacity=".85"/>
        <rect x="10" y="185" width="160" height="54" rx="3" fill="#0f0b0c" stroke="${gold}" stroke-width=".9" stroke-opacity=".8"/>
        <g font-family="EB Garamond" font-weight="500" font-size="13" fill="#eadfc4" text-anchor="middle">
          <text x="90" y="${lines.length === 2 ? 208 : 202}">${esc(lines[0])}</text>
          <text x="90" y="${lines.length === 2 ? 224 : 218}">${esc(lines[1] ?? '')}</text>
        </g>
      </g>
      ${badge ? `
        <rect x="140" y="37" width="30" height="15" rx="3" fill="#0d0a0b" stroke="${gold}" stroke-width="1.2"/>
        ${text(155, 48.6, badge, { font: 'Cinzel', size: 11.4, fill: '#f0d9a0', anchor: 'middle' })}` : ''}
    </g>`;
}
