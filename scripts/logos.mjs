// Cuts the client logos out of their backgrounds, sharpens the small ones, and saves each twice as a transparent WebP:
// <id>.webp in its own colours for a dark page, and <id>-raw.webp as a one-ink violet print.
// Usage: node scripts/logos.mjs <folder with the client logo files>
// To add a client: add an entry here, run this, then add the same id to CLIENTS in src/content.ts.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const src = process.argv[2], out = join(import.meta.dirname, "../public/media/logos"), W = 720, H = 388;
mkdirSync(out, { recursive: true });
const ss = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const PAPER = [244, 242, 236], top = (r, g, b) => Math.max(r, g, b) / 255, low = (r, g, b) => Math.min(r, g, b) / 255;
/** One flat colour, with a clean edge drawn where `v` crosses the middle of the band. */
const flat = (c, v, a = 0.4, b = 0.6) => [...c, ss(v, a, b)];
/** Takes white out from behind a colour. */
const unwhite = (r, g, b, a = 0.12, z = 0.4) => { const k = 1 - low(r, g, b), al = ss(k, a, z), n = Math.max(k, 0.35); return [r, g, b].map((c) => Math.max(0, 255 - (255 - c) / Math.min(1, n * 1.02))).concat(al); };
const CIRCLES = [106, 281, 450, 624];

/** file, up: enlarge before cutting, crop [x, y, w, h], size: optical size, px(r, g, b, a, x, y) in source pixels gives [r, g, b, alpha 0-1]. */
const LOGOS = {
  tata: { file: "320931311_128949620034352_856954398330948168_n.jpg", up: 10, size: 0.95, px: (r) => flat([255, 255, 255], (r - 33) / 222) },
  trek: { file: "437659890_770287785052313_1140494297510521624_n.jpg", up: 10, ring: 26, px: (r, g, b, a, x, y) => {
    const inside = 1 - ss(Math.hypot(x - 75, y - 75), 71.4, 72.2), sun = r > 110 && b < r * 0.62;
    const c = sun ? [253, 209, 0].map((v) => v * ss(r / 255, 0.4, 0.6)) : Array(3).fill(255 * ss(low(r, g, b), 0.4, 0.6));
    return [...c, inside]; } },
  glassfixx: { file: "441151130_396245150046157_5364542044402886596_n.jpg", up: 6, size: 1.12, sharpen: 1.6, px: (r, g, b) => [r, g, b, ss(Math.max(r, g) / 255, 0.2, 0.4)] },
  divinespace: { file: "609774609_18088123976513751_5085306629706308315_n.jpg", up: 10, crop: [0, 45, 150, 60], size: 1.08, px: (r, g, b, a, x, y) => flat(y < 37 ? [214, 178, 78] : [150, 182, 230], 1 - low(r, g, b), y < 37 ? 0.2 : 0.08, y < 37 ? 0.42 : 0.5) },
  luxora: { file: "685828759_17942894802191222_7852078333572885987_n.jpg", up: 10, crop: [5, 55, 140, 45], size: 1.05, px: (r, g, b, a, x, y) => (y > 24.5 ? flat(PAPER, (g - 13) / 230, 0.06, 0.8) : flat(PAPER, (g - 13) / 230, 0.24, 0.5)) },
  frame: { file: "758469152_18059716019543741_7168686410960115208_n.jpg", up: 10, crop: [10, 32, 130, 84], px: (r, g, b, a, x, y) => {
    // White lettering on two red boxes, then plain white on the background.
    const box = (x > 5.8 && x < 26 && y > 19.5 && y < 63.4 && (x < 24 || b < r * 0.7)) || (x > 57.3 && x < 120.7 && y > 63.6 && y < 76.2);
    const k = ss(b / 255, 0.32, 0.86);
    return box ? [238 + 17 * k, 82 + 173 * k, 58 + 197 * k, ss(r / 255, 0.4, 0.62)] : flat([255, 255, 255], top(r, g, b), 0.36, 0.62); } },
  kissu: { file: "886457513_18152470027523628_6692012449249566450_n.jpg", up: 6, size: 1.12, sharpen: 1.6, px: (r, g, b) => [r, g, b, ss(Math.max(r, b * 0.8) / 255, 0.13, 0.32)] },
  umami: { file: "958970721_18138500662753107_2832323140198425343_n.jpg", up: 10, crop: [0, 35, 150, 60], size: 1.05, px: (r, g, b, a, x, y) => {
    // The Christmas hat and holly are left out, and the two chopsticks are redrawn straight.
    if (y > 41.8) return [...PAPER, x > 21.3 && x < 133 && ((y > 44.4 && y < 46.9) || (y > 48.6 && y < 51.1)) && ![122.4, 125, 127.6].some((n) => Math.abs(x - n) < 0.45) ? 1 : 0];
    const keep = x > 29 && x < 125.6 && y > 24.4 && !(x < 47 && y < 26) && !(x < 30.6 && y < 29.5);
    return flat(PAPER, keep ? g / 255 : 0, 0.42, 0.62); } },
  namakmirch: { file: "namak-mirch.png", up: 6, px: (r, g, b, a, x, y) => {
    if (x > 226 && y < 76) return [0, 0, 0, 0];
    return r > 70 && g < r * 0.5 ? flat([226, 38, 40], r / 255, 0.38, 0.58) : flat([255, 255, 255], top(r, g, b), 0.4, 0.62); } },
  akshay: { file: "akshay white.png", up: 1, crop: [160, 1640, 1840, 420], size: 1.1, px: (r, g, b, a) => [...PAPER, a] },
  jinee: { file: "imageedit_2_6420048774-1 - Edited.png", up: 8, size: 1.05, px: (r, g, b, a) => flat([255, 255, 255], a, 0.36, 0.62) },
  xylo: { file: "LOGO (3).png", up: 4, crop: [40, 170, 420, 150], px: (r, g, b, a) => [r, g, b, ss(a, 0.3, 0.7)] },
  premit: { file: "pb.png", up: 1, size: 1.12, px: (r, g, b, a) => [r, g, b, a] },
  sukkati: { file: "SUKKATI SAMPPORNA CARE.png", up: 3, px: (r, g, b, a) => [...(top(r, g, b) < 0.35 ? PAPER : r > g * 1.8 ? [214, 52, 44] : [r, g, b]), ss(a, 0.25, 0.75)] },
  grandpaa: { file: "Untitled design.png", up: 1, size: 1.12, ring: 20, px: (r, g, b, a) => [r, g, b, a] },
  homebroadband: { file: "WhatsApp Image 2026-12-22 at 12.44.53 PM.jpeg", up: 4, crop: [56, 140, 400, 220], px: (r, g, b) => {
    const [R, G, B, a] = unwhite(r, g, b); return top(r, g, b) < 0.3 || (Math.abs(r - b) < 26 && r < 200) ? [...PAPER, a] : b > r + 20 ? [92, 166, 240, a] : [R, G, B, a]; } },
  avro: { file: "AVRO_logo (1).png", up: 2, px: (r, g, b, a, x, y) => {
    if (CIRCLES.some((c) => Math.hypot(x - c, y - 153) < 97)) return [r * a + 255 * (1 - a), g * a + 255 * (1 - a), b * a + 255 * (1 - a), 1];
    return [...(top(r, g, b) < 0.45 ? PAPER : [r, g, b]), a]; } },
  estakd: { file: "WhatsApp Image 2026-12-24 at 12.18.17 PM (2).jpeg", up: 1, px: (r, g, b) => [r, g, b, ss(top(r, g, b), 0.14, 0.36)] },
  prismedia: { file: "430987675_1545382256026759_6897108683750433541_n.jpg", up: 10, crop: [8, 62, 134, 26], size: 0.95, px: (r, g) => flat(g > r + 12 ? [84, 188, 160] : PAPER, (g - 50) / 195, 0.36, 0.58) },
  glamglow: { file: "b72752_702ad5cc2d9647d9a4c1c4ed0e82a22d~mv2.avif", up: 3, crop: [240, 262, 604, 222], size: 1.15, px: (r, g, b) => (b < r * 0.5 || r - b > 62 ? [226, 184, 88, ss(1 - b / 241, 0.08, 0.5)] : [...PAPER, ss(1 - b / 241, 0.12, 0.5)]) },
  rkw: { file: "WhatsApp Image 2026-12-24 at 12.18.35 PM.jpeg", up: 1, size: 1.1, px: (r, g, b) => {
    const [R, G, B, a] = unwhite(r, g, b, 0.1, 0.5); return (b > r * 1.12 && b >= g) || (top(r, g, b) - low(r, g, b) < 0.12 && top(r, g, b) < 0.75) ? [...PAPER, a] : g > r * 1.3 && g > b ? [92, 196, 120, a] : [R, G, B, a]; } },
};

async function build([id, { file, up, crop, size = 1, ring, sharpen, px }]) {
  let img = sharp(join(src, file)).ensureAlpha();
  if (crop) img = img.extract({ left: crop[0], top: crop[1], width: crop[2], height: crop[3] });
  const small = await img.png().toBuffer({ resolveWithObject: true });
  const { data, info } = await sharp(small.data).resize(Math.round(small.info.width * up), null, { kernel: "cubic" }).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const [r, g, b, a] = px(data[i], data[i + 1], data[i + 2], data[i + 3] / 255, x / up, y / up);
    data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = Math.round(a * 255);
  }
  let cut = await sharp(data, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
  if (ring) {
    // Dark artwork gets a paper edge, like a die-cut sticker, so it reads on a dark page.
    const pad = { top: ring * 2, bottom: ring * 2, left: ring * 2, right: ring * 2, background: "#0000" };
    cut = await sharp(cut).extend(pad).png().toBuffer();
    const m = await sharp(cut).extractChannel(3).blur(ring / 2).raw().toBuffer({ resolveWithObject: true });
    const edge = Buffer.alloc(m.info.width * m.info.height * 4), n = m.info.channels;
    for (let i = 0; i < m.info.width * m.info.height; i++) { edge.set(PAPER, i * 4); edge[i * 4 + 3] = 255 * ss(m.data[i * n] / 255, 0.05, 0.1); }
    cut = await sharp(edge, { raw: { width: m.info.width, height: m.info.height, channels: 4 } }).composite([{ input: cut }]).png().toBuffer();
  }
  const t = await sharp(cut).trim({ background: "#0000", threshold: 12 }).png().toBuffer({ resolveWithObject: true });
  // Similar visual weight whatever the shape.
  const shape = t.info.width / t.info.height, area = 284 * size;
  const tw = Math.min(620, area * Math.sqrt(shape), 354 * shape);
  let logo = sharp(t.data).resize(Math.round(tw), null, { kernel: "lanczos3" });
  if (sharpen) logo = logo.sharpen({ sigma: sharpen });
  const fit = await logo.png().toBuffer();
  const card = await sharp({ create: { width: W, height: H, channels: 4, background: "#0000" } }).composite([{ input: fit }]).raw().toBuffer();
  // A full size, and a half size for phones.
  const save = (buf, name) => Promise.all([[W, ""], [W / 2, "-s"]].map(([w, end]) => sharp(buf, { raw: { width: W, height: H, channels: 4 } }).resize(w).webp({ quality: 86, alphaQuality: 95 }).toFile(join(out, `${name}${end}.webp`))));
  await save(card, id);
  const print = Buffer.from(card);
  for (let i = 0; i < print.length; i += 4) {
    const l = (card[i] * 0.3 + card[i + 1] * 0.59 + card[i + 2] * 0.11) / 255;
    [[74, 178], [67, 174], [240, 255]].forEach(([a, b], k) => { print[i + k] = a + (b - a) * l * 0.62; });
  }
  await save(print, `${id}-raw`);
}
await Promise.all(Object.entries(LOGOS).map(build));
