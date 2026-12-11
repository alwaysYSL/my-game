// HUD and UI chrome for the target scene: logo, resource bar, act/wave panel, objective note,
// status legend, modifier panel, commander portrait, card hand, Tactical Pause button.
import { f1, plate, text, icons, rng, pngUri, cutPath } from './util.mjs';

export const UI_DEFS = `
  <linearGradient id="ui-parch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4c7a2"/><stop offset=".6" stop-color="#b3a583"/><stop offset="1" stop-color="#8f8264"/></linearGradient>
  <linearGradient id="ui-hp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a1018"/><stop offset="1" stop-color="#d03a30"/></linearGradient>
  <linearGradient id="ui-wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6e1218"/><stop offset="1" stop-color="#e0482e"/></linearGradient>
  <radialGradient id="ui-logo-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="ui-portrait-bg" cx=".2" cy=".7" r=".9"><stop offset="0" stop-color="#7a3a1c"/><stop offset=".5" stop-color="#2a1216"/><stop offset="1" stop-color="#0b070b"/></radialGradient>
  <linearGradient id="ui-cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3140"/><stop offset="1" stop-color="#0c090e"/></linearGradient>
  <linearGradient id="ui-scarf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a0b12"/><stop offset=".6" stop-color="#8a1a22"/><stop offset="1" stop-color="#c0452e"/></linearGradient>
  <linearGradient id="cd-frame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3443"/><stop offset=".5" stop-color="#231e2a"/><stop offset="1" stop-color="#110e16"/></linearGradient>
  <linearGradient id="cd-art" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e1a20"/><stop offset=".6" stop-color="#150d13"/><stop offset="1" stop-color="#0a070b"/></linearGradient>
  <radialGradient id="cd-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b3302c"/><stop offset=".7" stop-color="#8a1f22"/><stop offset="1" stop-color="#8a1f22" stop-opacity="0"/></radialGradient>
  <radialGradient id="cd-moonglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c0342c" stop-opacity=".45"/><stop offset="1" stop-color="#c0342c" stop-opacity="0"/></radialGradient>
  <radialGradient id="cd-vig" cx=".5" cy=".5" r=".72"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
  <linearGradient id="cd-mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a6a80" stop-opacity="0"/><stop offset=".5" stop-color="#7a6a80" stop-opacity=".28"/><stop offset="1" stop-color="#7a6a80" stop-opacity="0"/></linearGradient>
  <radialGradient id="cd-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb050" stop-opacity=".6"/><stop offset="1" stop-color="#ff8a30" stop-opacity="0"/></radialGradient>
  <clipPath id="cd-card-clip"><rect x="0" y="0" width="180" height="250" rx="11"/></clipPath>
  <clipPath id="cd-art-clip"><rect x="12" y="58" width="156" height="118" rx="5"/></clipPath>
  <clipPath id="ui-portrait-clip"><rect x="10" y="10" width="148" height="140" rx="4"/></clipPath>
`;

export function logo(x, y) {
  return `
    <ellipse cx="${x + 120}" cy="${y + 40}" rx="170" ry="64" fill="url(#ui-logo-glow)"/>
    ${text(x, y + 50, 'VIGIL', { size: 56, ls: 7, fill: 'url(#g-silver)', stroke: '#050408', sw: 5 })}
    <path d="M ${x + 4} ${y + 72} H ${x + 44} M ${x + 190} ${y + 72} H ${x + 232}" stroke="url(#g-bronze)" stroke-width="1.4" opacity=".8"/>
    ${text(x + 118, y + 78, 'OF ASH', { size: 21, ls: 9, fill: 'url(#g-silver)', stroke: '#050408', sw: 3.4, anchor: 'middle' })}
    ${icons.flame(x + 111, y - 2, 18)}`;
}

export function hudBar(x, y) {
  const w = 332, h = 50;
  const cells = [
    { icon: icons.flame(x + 14, y + 11, 28), val: '120', fill: '#ffb256' },
    { icon: icons.hood(x + 124, y + 11, 28), val: '3', fill: '#d6cbb0' },
    { icon: icons.bell(x + 234, y + 11, 28), val: '1', fill: '#d6cbb0' },
  ];
  return `
    ${plate(x, y, w, h, { cut: 9 })}
    <path d="M ${x + 110} ${y + 9} V ${y + h - 9} M ${x + 220} ${y + 9} V ${y + h - 9}" stroke="#050408" stroke-width="2"/>
    <path d="M ${x + 111.5} ${y + 9} V ${y + h - 9} M ${x + 221.5} ${y + 9} V ${y + h - 9}" stroke="url(#g-bronze)" stroke-width=".8" opacity=".7"/>
    ${cells.map((c, i) => c.icon + text(x + 54 + i * 110, y + 35, c.val, { size: 26, fill: c.fill, stroke: '#050408', sw: 3 })).join('')}`;
}

export function actPanel(x, y, w = 380, h = 70) {
  const bx = x + 56, bw = w - 80;
  return `
    ${plate(x, y, w, h, { cut: 10 })}
    ${text(x + 24, y + 29, 'Act I — Outer Crypts', { size: 20, fill: '#e0d3ae', stroke: '#050408', sw: 3 })}
    ${text(x + w - 24, y + 29, 'Wave 2 / 3', { font: 'EB Garamond', weight: 500, size: 18, fill: '#bfae88', anchor: 'end' })}
    ${icons.skull(x + 22, y + 36, 24, '#cdbf9d')}
    <rect x="${bx}" y="${y + 41}" width="${bw}" height="13" rx="6.5" fill="#07050a" stroke="url(#g-bronze)" stroke-width="1.2"/>
    <rect x="${bx + 2}" y="${y + 43}" width="${(bw - 4) * 0.5}" height="9" rx="4.5" fill="url(#ui-wave)"/>
    <rect x="${bx + 2}" y="${y + 43}" width="${(bw - 4) * 0.5}" height="3" rx="1.5" fill="#fff" opacity=".18"/>
    <path d="M ${bx + bw / 3} ${y + 41} V ${y + 54} M ${bx + (2 * bw) / 3} ${y + 41} V ${y + 54}" stroke="#050408" stroke-width="1.6" opacity=".8"/>`;
}

export function gear(cx, cy) {
  return `
    <circle cx="${cx}" cy="${cy + 4}" r="24" fill="#000" opacity=".55" filter="url(#f-blur4)"/>
    <circle cx="${cx}" cy="${cy}" r="24" fill="url(#g-plate)" stroke="#050408" stroke-width="2.6"/>
    <circle cx="${cx}" cy="${cy}" r="24" fill="none" stroke="url(#g-bronze)" stroke-width="1.6"/>
    ${icons.gear(cx - 14, cy - 14, 28)}`;
}

export function objective(x, y, w = 232, h = 86) {
  const r = rng(5);
  let top = `M ${x} ${y + 3}`;
  for (let i = 1; i <= 12; i++) top += ` L ${f1(x + (w * i) / 12)} ${f1(y + (r() - 0.5) * 5)}`;
  let right = '';
  for (let i = 1; i <= 6; i++) right += ` L ${f1(x + w + (r() - 0.5) * 4)} ${f1(y + (h * i) / 6)}`;
  let bottom = '';
  for (let i = 11; i >= 0; i--) bottom += ` L ${f1(x + (w * i) / 12)} ${f1(y + h + (r() - 0.5) * 5)}`;
  let left = '';
  for (let i = 5; i >= 1; i--) left += ` L ${f1(x + (r() - 0.5) * 4)} ${f1(y + (h * i) / 6)}`;
  const d = `${top}${right}${bottom}${left} Z`;
  return `
    <path d="${d}" fill="#000" opacity=".55" transform="translate(3 6)" filter="url(#f-blur4)"/>
    <path d="${d}" fill="url(#ui-parch)"/>
    <path d="${d}" fill="none" stroke="#2a2218" stroke-width="1.8" opacity=".8"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity=".06" filter="url(#f-grain)"/>
    <circle cx="${x + w / 2}" cy="${y + 7}" r="3.4" fill="#2a1d14"/><circle cx="${x + w / 2 - 0.8}" cy="${y + 6.2}" r="1.2" fill="#8a6a44"/>
    ${icons.diamond(x + 14, y + 20, 16, '#6a1a1e')}
    ${text(x + 38, y + 36, 'Defeat all waves', { size: 18, fill: '#1c1610' })}
    ${text(x + 38, y + 62, 'Keep the Last Bells intact (3/3)', { font: 'EB Garamond', weight: 500, size: 15.4, fill: '#2a2016' })}`;
}

export function legend(x, y, w = 256, h = 104) {
  const rows = [
    { name: 'Blight', desc: 'Deals damage over time', c: '#a8d03a', icon: `<path d="M -8 2 C -9 -6, -2 -9, 2 -7 C 8 -10, 12 -4, 9 2 C 10 8, 3 10, 0 8 C -5 11, -9 8, -8 2 Z" fill="#a8d03a"/>` },
    { name: 'Scorched', desc: 'Deals damage', c: '#ff7a3a', icon: `<path d="M -9 4 L -6 -6 L -1 -2 L 3 -9 L 6 -1 L 10 -4 L 8 6 Z" fill="#2a0e0c"/><path d="M -7 3 L -2 -3 L 2 2 L 8 -2" stroke="#ff6a2a" stroke-width="2" fill="none"/>` },
    { name: 'Blood-Soaked', desc: 'Increases damage', c: '#d8505a', icon: `<path d="M -9 2 C -10 -6, 0 -9, 4 -6 C 10 -6, 12 0, 9 4 C 6 9, -2 10, -9 2 Z" fill="#6a131b"/><ellipse cx="-2" cy="-2" rx="4" ry="2" fill="#c0424c" opacity=".5"/>` },
  ];
  return `
    ${plate(x, y, w, h, { cut: 8, fill: 'url(#g-plate-dark)', rivets: false })}
    ${rows.map((r, i) => `
      <g transform="translate(${x + 24} ${y + 24 + i * 30})">${r.icon}</g>
      ${text(x + 44, y + 22 + i * 30, r.name, { size: 14, fill: r.c, stroke: '#050408', sw: 2.4 })}
      ${text(x + 44, y + 36 + i * 30, r.desc, { font: 'EB Garamond', weight: 500, size: 12.6, fill: '#a99b80' })}`).join('')}`;
}

export function modifierPanel(x, y, w = 214, h = 84) {
  const line = (i, t) => text(x + 56, y + 38 + i * 13.5, t, { font: 'EB Garamond', weight: 500, size: 12, fill: '#b5a686' });
  return `
    ${plate(x, y, w, h, { cut: 8 })}
    <rect x="${x + 10}" y="${y + 12}" width="38" height="38" rx="4" fill="#0a070c" stroke="url(#g-bronze)" stroke-width="1.2"/>
    <g opacity=".9" filter="url(#f-blur2)"><ellipse cx="${x + 29}" cy="${y + 36}" rx="15" ry="7" fill="#7d6a8a" opacity=".7"/><ellipse cx="${x + 24}" cy="${y + 28}" rx="12" ry="6" fill="#9a88a6" opacity=".6"/><ellipse cx="${x + 34}" cy="${y + 22}" rx="10" ry="5" fill="#6a5878" opacity=".7"/></g>
    ${text(x + 56, y + 23, 'Shroud of Darkness', { size: 13, fill: '#e0d3ae' })}
    ${line(0, 'Columns 5–9 are shrouded.')}
    ${line(1, 'Enemies inside move faster')}
    ${line(2, 'and cannot be targeted by')}
    ${line(3, 'ranged units.')}`;
}

export function portrait(x, y, w = 168, h = 156) {
  return `
    ${plate(x, y, w, h, { cut: 8, rivets: false })}
    <g transform="translate(${x} ${y})">
      <g clip-path="url(#ui-portrait-clip)">
        <rect x="10" y="10" width="148" height="140" fill="url(#ui-portrait-bg)"/>
        <path d="M 8 150 C 18 118, 44 104, 84 102 C 124 104, 150 118, 160 150 Z" fill="url(#ui-cloak)"/>
        <path d="M 46 112 C 62 128, 102 128, 120 110 L 130 132 C 102 150, 60 150, 38 132 Z" fill="url(#ui-scarf)"/>
        <path d="M 60 124 C 70 134, 96 134, 110 124" fill="none" stroke="#2a050a" stroke-width="2" opacity=".6"/>
        <path d="M 84 16 C 124 16, 138 54, 134 88 C 132 104, 122 114, 110 120 L 56 120 C 42 106, 30 92, 30 72 C 30 40, 54 16, 84 16 Z" fill="#17121a"/>
        <ellipse cx="88" cy="78" rx="26" ry="34" fill="#07050a"/>
        <path d="M 66 58 C 62 78, 68 98, 82 106" fill="none" stroke="#e09a5c" stroke-width="3" opacity=".55" stroke-linecap="round"/>
        <circle cx="76" cy="72" r="2.6" fill="#ffb347"/><circle cx="94" cy="72" r="2.6" fill="#ffb347"/>
        <circle cx="76" cy="72" r="6" fill="url(#cd-glow)"/><circle cx="94" cy="72" r="6" fill="url(#cd-glow)"/>
        <path d="M 34 78 C 34 44, 56 20, 84 20" fill="none" stroke="#ffb868" stroke-width="2" opacity=".7" stroke-linecap="round"/>
        <path d="M 12 150 C 22 120, 40 108, 56 104" fill="none" stroke="#ffb868" stroke-width="1.6" opacity=".5"/>
        <rect x="10" y="10" width="148" height="140" fill="url(#cd-vig)"/>
      </g>
    </g>`;
}

export function stats(x, y, w = 128, h = 70) {
  return `
    ${plate(x, y, w, h, { cut: 7, rivets: false })}
    ${icons.heart(x + 12, y + 11, 22)}
    <rect x="${x + 40}" y="${y + 15}" width="${w - 52}" height="14" rx="3" fill="#07050a" stroke="#050408" stroke-width="1"/>
    <rect x="${x + 41.5}" y="${y + 16.5}" width="${w - 55}" height="11" rx="2" fill="url(#ui-hp)"/>
    ${text(x + 40 + (w - 52) / 2, y + 27, '100/100', { font: 'EB Garamond', weight: 500, size: 13, fill: '#f0e4c8', anchor: 'middle', stroke: '#2a0508', sw: 2.4 })}
    ${icons.shield(x + 12, y + 39, 22)}
    ${text(x + 44, y + 57, '3', { size: 22, fill: '#d6cbb0', stroke: '#050408', sw: 3 })}`;
}

export function pauseButton(x, y, w = 232, h = 64) {
  return `
    ${plate(x, y, w, h, { cut: 12, tw: 2 })}
    <path d="${cutPath(x + 8, y + 8, w - 16, h - 16, 8)}" fill="none" stroke="url(#g-bronze)" stroke-width=".9" opacity=".6"/>
    ${icons.pause(x + 24, y + 17, 30)}
    ${text(x + 64, y + 39, 'Tactical Pause', { size: 18, fill: '#e0d3ae', stroke: '#050408', sw: 3 })}`;
}

// ---------- cards ----------
const SPRITE_DIM = { w: 256, h: 384 };

/**
 * One card, drawn in its own 180x250 space and then scaled to `width`.
 * crop = [x, y, w] in sprite coordinates: the part of the sprite shown in the art window.
 */
export function card({ x, y, width, name, cost, lines, sprite, crop, badge, raised }) {
  const k = 156 / crop[2];
  const ix = 12 - crop[0] * k;
  const iy = 58 - crop[1] * k;
  const s = width / 180;
  const lift = raised ? -16 : 0;
  return `
    <g transform="translate(${f1(x)} ${f1(y + lift)}) scale(${s.toFixed(4)})">
      ${raised ? `<ellipse cx="90" cy="130" rx="118" ry="150" fill="url(#cd-glow)" opacity=".8"/>` : ''}
      <path d="${cutPath(2, 8, 176, 250, 10)}" fill="#000" opacity=".6" filter="url(#f-blur4)"/>
      <g clip-path="url(#cd-card-clip)">
        <rect width="180" height="250" fill="url(#cd-frame)"/>
        <rect width="180" height="250" filter="url(#f-grain)" opacity=".2"/>
        <rect x=".75" y=".75" width="178.5" height="248.5" rx="10.5" fill="none" stroke="#06050a" stroke-width="1.5"/>
        <rect x="4.5" y="4.5" width="171" height="241" rx="8" fill="none" stroke="url(#g-bronze)" stroke-width="${raised ? 2.2 : 1.4}"/>
        <rect x="6.6" y="6.6" width="166.8" height="236.8" rx="6.5" fill="none" stroke="#06050a" stroke-width=".8" opacity=".8"/>
        <g fill="url(#g-bronze)"><circle cx="9.5" cy="9.5" r="2.1"/><circle cx="170.5" cy="9.5" r="2.1"/><circle cx="9.5" cy="240.5" r="2.1"/><circle cx="170.5" cy="240.5" r="2.1"/></g>
        <path d="M 20 10 H 160 L 168 20.5 L 160 31 H 20 L 12 20.5 Z" fill="#0c0910" stroke="url(#g-bronze)" stroke-width="1"/>
        ${text(90, 25.2, name, { size: Math.min(12.6, 177 / name.length), ls: 0.5, fill: '#dccda6', anchor: 'middle' })}
        <rect x="62" y="35" width="56" height="19" rx="9.5" fill="#0c0910" stroke="url(#g-bronze)" stroke-width="1"/>
        ${icons.flame(67, 36.5, 16)}
        ${text(98, 49.2, String(cost), { size: 13.2, fill: '#ffb558', anchor: 'middle' })}
        <rect x="12" y="58" width="156" height="118" rx="5" fill="url(#cd-art)"/>
        <g clip-path="url(#cd-art-clip)">
          <circle cx="132" cy="90" r="44" fill="url(#cd-moonglow)"/>
          <circle cx="132" cy="90" r="19" fill="url(#cd-moon)"/>
          <path d="M 12 176 L 12 128 L 20 128 L 20 112 L 24 100 L 28 112 L 28 128 L 40 128 L 40 118 L 44 70 L 48 118 L 48 128 L 56 128 L 56 140 L 70 140 L 70 176 Z" fill="#0a070b" opacity=".85"/>
          <rect x="12" y="132" width="156" height="30" fill="url(#cd-mist)"/>
          <image href="${pngUri(sprite, 768)}" x="${f1(ix)}" y="${f1(iy)}" width="${f1(SPRITE_DIM.w * k)}" height="${f1(SPRITE_DIM.h * k)}"/>
          <rect x="12" y="58" width="156" height="118" fill="url(#cd-vig)"/>
        </g>
        <rect x="12" y="58" width="156" height="118" rx="5" fill="none" stroke="#05040a" stroke-width="1.6"/>
        <rect x="13" y="59" width="154" height="116" rx="4.5" fill="none" stroke="url(#g-bronze)" stroke-width=".8" opacity=".8"/>
        <rect x="12" y="182" width="156" height="56" rx="5" fill="#0e0b12" stroke="url(#g-bronze)" stroke-width=".8" stroke-opacity=".7"/>
        <g font-family="EB Garamond" font-weight="500" font-size="12.6" fill="#cdbf9d" text-anchor="middle">
          <text x="90" y="${lines.length === 2 ? 206 : 200}">${lines[0]}</text>
          <text x="90" y="${lines.length === 2 ? 221 : 215}">${lines[1] ?? ''}</text>
        </g>
        <path d="M 74 229 H 86 L 90 225.5 L 94 229 H 106" fill="none" stroke="url(#g-bronze)" stroke-width=".8" opacity=".8"/>
      </g>
      ${badge ? `
        <rect x="140" y="-8" width="38" height="21" rx="6" fill="#0c0910" stroke="url(#g-bronze)" stroke-width="1.4"/>
        ${text(159, 7.2, badge, { size: 14, fill: '#f0d9a0', anchor: 'middle' })}` : ''}
    </g>`;
}
