// Board geometry in the 1024x576 design space. QUAD is the 9x5 grid as painted into the
// backdrop (QUAD_PAINTED in tools/art/scene/arena.mjs): top-left, top-right, bottom-right,
// bottom-left.
export const COLS = 9;
export const ROWS = 5;
export const DW = 1024;
export const DH = 576;
const QUAD = [[246, 164], [734, 164], [769, 375], [203, 375]];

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

const H = (() => {
  const src = [[0, 0], [COLS, 0], [COLS, ROWS], [0, ROWS]];
  const A = [];
  const b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [u, v] = QUAD[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  return [...gauss(A, b), 1];
})();

/** Board coordinates (u across 0..COLS, v down 0..ROWS) to design-space pixels. */
export function project(u, v) {
  const w = H[6] * u + H[7] * v + H[8];
  return [(H[0] * u + H[1] * v + H[2]) / w, (H[3] * u + H[4] * v + H[5]) / w];
}

/** Where a figure in column u (may be fractional) of lane `row` puts its feet. */
export const feet = (u, row) => project(u + 0.5, row + 0.82);
export const rowHeight = (u, row) => Math.abs(project(u + 0.5, row + 1)[1] - project(u + 0.5, row)[1]);
export const colWidth = (u, row) => Math.abs(project(u + 1, row + 0.82)[0] - project(u, row + 0.82)[0]);
