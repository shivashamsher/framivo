// Traces the big logo into one vector shape per piece, for the loading screen. Usage: node scripts/logo-pieces.mjs
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const root = join(import.meta.dirname, "..");
const { data, info: { width: W, height: H } } = await sharp(join(root, "src/framivo-footer-hd.png")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const violet = (i) => data[i * 4 + 2] > data[i * 4] + 60;
const seen = new Int32Array(W * H), pieces = [];
for (let s = 0; s < W * H; s++) {
  if (seen[s] || data[s * 4 + 3] < 128) continue;
  const n = pieces.length + 1, v = violet(s), todo = [s];
  let size = 0, x0 = W, y0 = H;
  seen[s] = n;
  while (todo.length) {
    const i = todo.pop(), x = i % W;
    size++; x0 = Math.min(x0, x); y0 = Math.min(y0, (i / W) | 0);
    for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < W * H && !seen[j] && data[j * 4 + 3] >= 128 && violet(j) === v) { seen[j] = n; todo.push(j); }
  }
  pieces.push({ n, v, size, x0, y0 });
}

/** Walks the pixel edges round a piece, outside and holes alike. */
function loops(n) {
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && seen[y * W + x] === n, next = new Map();
  const edge = (a, b, c, d) => { const k = `${a},${b}`; next.set(k, [...(next.get(k) ?? []), [c, d]]); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) {
    if (!at(x, y - 1)) edge(x, y, x + 1, y);
    if (!at(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
    if (!at(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
    if (!at(x - 1, y)) edge(x, y + 1, x, y);
  }
  const out = [];
  while (next.size) {
    let k = next.keys().next().value; const loop = [];
    while (next.has(k)) { const to = next.get(k), p = to.pop(); if (!to.length) next.delete(k); loop.push(p); k = p.join(); }
    if (loop.length > 40) out.push(loop);
  }
  return out;
}
/** Keeps only the points that matter (Ramer-Douglas-Peucker). */
function thin(p, e) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  let far = 0, at = 0;
  p.forEach(([x, y], i) => { const d = L ? Math.abs(dy * (x - a[0]) - dx * (y - a[1])) / L : Math.hypot(x - a[0], y - a[1]); if (d > far) { far = d; at = i; } });
  return far > e ? [...thin(p.slice(0, at + 1), e).slice(0, -1), ...thin(p.slice(at), e)] : [a, b];
}
const path = ({ n }) => loops(n).map((l) => {
  // Start on a corner, so the seam does not leave a dent.
  const far = l.reduce((m, p, i) => (p[0] + p[1] < l[m][0] + l[m][1] ? i : m), 0), r = [...l.slice(far), ...l.slice(0, far + 1)];
  return `M${thin(r, 1.3).slice(0, -1).map((p) => p.join(" ")).join("L")}Z`;
}).join("");
const real = pieces.filter((p) => p.size > 300).sort((a, b) => a.x0 - b.x0);
const word = real.filter((p) => p.y0 < 600), line = real.filter((p) => p.y0 >= 600);
writeFileSync(join(root, "src/components/logo-pieces.ts"), `// Made by scripts/logo-pieces.mjs. Do not edit by hand.
export const LOGO_BOX = "0 0 ${W} ${H}";
/** The pieces of the word, left to right. The violet ones are the cuts. */
export const WORD: { d: string; violet?: true }[] = [
${word.map((p) => `  { d: "${path(p)}"${p.v ? ", violet: true" : ""} },`).join("\n")}
];
export const TAGLINE = "${line.map(path).join("")}";
`);
console.log(word.length, "pieces,", line.length, "small letters");
