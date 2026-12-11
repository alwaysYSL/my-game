// Renders SVG art sources (art/src/*.svg) to PNG (art/out/*.png) with resvg.
//
// Usage:
//   node render.mjs                 render every source
//   node render.mjs unit_cinder     render sources whose name contains "unit_cinder"
//
// Output size comes from the width/height attributes of each SVG's root element.
// A source may embed another source with a single-level include:
//   <include src="unit_cinder_acolyte.svg" x="0" y="0" width="100" height="150" viewBox="30 10 200 160"/>
// which becomes a nested <svg> holding the other file's content. viewBox is optional
// and defaults to the included file's own viewBox (use it to crop).

import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const artDir = resolve(here, '../../art');
const srcDir = join(artDir, 'src');
const outDir = join(artDir, 'out');
const fontDir = join(artDir, 'fonts', 'static');

mkdirSync(outDir, { recursive: true });

const fontFiles = readdirSync(fontDir)
  .filter((f) => f.endsWith('.ttf'))
  .map((f) => join(fontDir, f));

function innerOf(svgText) {
  const open = svgText.match(/<svg\b[^>]*>/);
  const viewBox = open[0].match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 100 100';
  const start = open.index + open[0].length;
  const end = svgText.lastIndexOf('</svg>');
  return { inner: svgText.slice(start, end), viewBox };
}

function expandIncludes(svgText) {
  return svgText.replace(/<include\b([^>]*?)\/>/g, (_, attrs) => {
    const get = (name) => attrs.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
    const src = get('src');
    const { inner, viewBox } = innerOf(readFileSync(join(srcDir, src), 'utf8'));
    const vb = get('viewBox') ?? viewBox;
    const extra = ['x', 'y', 'width', 'height']
      .filter((k) => get(k) !== undefined)
      .map((k) => `${k}="${get(k)}"`)
      .join(' ');
    return `<svg ${extra} viewBox="${vb}" overflow="hidden">${inner}</svg>`;
  });
}

const filter = process.argv.slice(2);
const sources = readdirSync(srcDir)
  .filter((f) => f.endsWith('.svg'))
  .filter((f) => filter.length === 0 || filter.some((q) => f.includes(q)));

for (const file of sources) {
  const svg = expandIncludes(readFileSync(join(srcDir, file), 'utf8'));
  const resvg = new Resvg(svg, {
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'EB Garamond' },
    fitTo: { mode: 'original' },
  });
  const png = resvg.render().asPng();
  const out = join(outDir, `${basename(file, '.svg')}.png`);
  writeFileSync(out, png);
  console.log(`${file} -> ${out} (${png.length} bytes)`);
}
