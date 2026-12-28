/** Clip order matches the cells of the atlas video built by scripts/media.sh. */
export type Clip = { focus: number; wide?: Pose; phone?: Pose };
/** Screen position and width as fractions of the viewport; z in viewport heights; degrees. */
type Pose = { x: number; y: number; w: number; z: number; r: [number, number, number] };
const pose = (x: number, y: number, w: number, z: number, rx: number, ry: number, rz: number): Pose => ({
  x, y, w, z, r: [rx, ry, rz],
});

// Clip 0 is the lead: it lands last and becomes the single finished frame.
export const CLIPS: Clip[] = [
  { focus: 0.45, wide: pose(0.19, -0.21, 0.27, 0.12, 4, -14, -5), phone: pose(0.1, -0.24, 0.62, 0.1, 4, -12, -6) },
  { focus: 0.42, wide: pose(-0.3, -0.24, 0.23, 0, -5, 18, 6), phone: pose(-0.3, -0.36, 0.46, -0.1, -5, 18, 7) },
  { focus: 0.55, wide: pose(0.47, -0.06, 0.17, -0.55, 6, -24, 8), phone: pose(0.34, -0.38, 0.4, -0.4, 6, -20, 9) },
  { focus: 0.42, wide: pose(-0.05, -0.34, 0.17, -0.4, 8, 10, -9), phone: pose(-0.33, -0.12, 0.42, -0.5, 8, 16, -9) },
  { focus: 0.42, wide: pose(0.42, -0.34, 0.19, -0.2, -6, -20, -7), phone: pose(0.33, -0.07, 0.42, -0.3, -6, -20, 8) },
  { focus: 0.35, wide: pose(-0.46, 0.0, 0.16, -0.5, 4, 26, -8) },
  { focus: 0.5, wide: pose(0.06, 0.02, 0.14, -0.9, 0, -10, 12) },
  { focus: 0.5, wide: pose(-0.17, -0.06, 0.15, -0.7, 6, 12, 7) },
  { focus: 0.5, wide: pose(0.29, 0.25, 0.16, -0.8, -8, -16, -11) },
  { focus: 0.42, wide: pose(-0.33, 0.26, 0.14, -1, 0, 20, 10) },
  { focus: 0.3, wide: pose(0.0, 0.32, 0.13, -1.2, 5, -8, -6) },
  { focus: 0.5, wide: pose(0.52, 0.36, 0.25, 0.35, 0, -28, 10) },
  // These four join from the Work wall onwards.
  { focus: 0.45 }, { focus: 0.5 }, { focus: 0.4 }, { focus: 0.4 },
  // Widescreen projects: only on the Work wall, from their own small video (scripts/extra.sh).
  { focus: 0.5 }, { focus: 0.5 },
];
/** Clips held by the 4x4 atlas. The rest come from extra.mp4. */
export const ATLAS = 16;
/** Seconds into the film where the match cut lands. Its posters are that exact frame. */
export const FILM_START = 4.3;

export const PHONE = "(max-width: 767px)";
/** Camera distance in viewport heights. World units are CSS pixels. */
export const CAMERA = 1.2;
const PAD = 24;
const GAP = 10;

/** Scroll positions, in screens. Keep --end and --reel in globals.css in step. */
export const PHASES = {
  wide: { sweep: [0.12, 1.9], collapse: [2.1, 2.9], cut: 3.25, expand: [3.3, 4.0], end: 4.7 },
  phone: { sweep: [0.08, 1.4], collapse: [1.6, 2.15], cut: 2.5, expand: [2.55, 3.1], end: 3.6 },
};
/** The header at the top. Keep in step with --top in globals.css. */
export const barHeight = (phone: boolean) => (phone ? 66 : 76);

/** The single finished 9:16 frame, shared by WebGL and the HTML reel window. */
export function finalFrame(w: number, h: number, phone: boolean) {
  const height = phone ? Math.min(h * 0.56, w * 0.8 * (16 / 9)) : Math.min(h * 0.76, w * 0.6);
  return { w: (height * 9) / 16, h: height, y: -barHeight(phone) / 2 };
}

/** Where each clip lands in the finished wall. Clips keep their left-to-right order. */
export function wallSlots(w: number, h: number, phone: boolean) {
  const n = phone ? 4 : 12;
  const cols = phone ? 2 : w / h > 1.2 ? 6 : 4;
  const rows = n / cols;
  const pad = phone ? 16 : PAD;
  const free = h - barHeight(phone) - pad * 2;
  const cw = Math.min((w - pad * 2 - GAP * (cols - 1)) / cols, ((free - GAP * (rows - 1)) / rows) * (9 / 16));
  const ch = (cw * 16) / 9;
  const slots: { x: number; y: number; w: number; h: number }[] = [];
  const list = CLIPS.map((c, i) => ({ i, p: phone ? c.phone : c.wide })).filter((c) => c.p && !(phone && c.i === 0));
  list.sort((a, b) => a.p!.x - b.p!.x);
  for (let col = 0; col < cols; col++) {
    list.slice(col * rows, (col + 1) * rows).sort((a, b) => a.p!.y - b.p!.y).forEach(({ i }, row) => {
      slots[i] = {
        x: (col - (cols - 1) / 2) * (cw + GAP),
        y: (row - (rows - 1) / 2) * (ch + GAP) + barHeight(phone) / 2,
        w: cw,
        h: ch,
      };
    });
  }
  // On phones the lead sits over the middle of the 2x2 wall.
  if (phone) slots[0] = { x: 0, y: barHeight(phone) / 2, w: cw * 1.05, h: ch * 1.05 };
  return slots;
}

/** The open project, centred: 9:16, or 16:9 for the widescreen ones. Matches .player-box in globals.css. */
export function playerFrame(w: number, h: number, wide = false) {
  if (wide) { const width = Math.min(w * 0.92, h * 0.78 * (16 / 9)); return { w: width, h: (width * 9) / 16 }; }
  const height = Math.min(h * 0.8, w * 0.9 * (16 / 9));
  return { w: (height * 9) / 16, h: height };
}

export type SceneName = "hero" | "work" | "services" | "process" | "contact";

/** Shared by the scroll code (writer) and the WebGL scene (reader). */
export const film = {
  p: 0,
  playhead: 0,
  collapse: 0,
  w: 1,
  h: 1,
  phone: false,
  pointer: { x: 0, y: 0, over: false },
  scene: "hero" as SceneName | null,
  /** How far the current scene sits below (or above) the top of the screen. */
  offset: 0,
  /** Progress through the current scene, 0 to 1. */
  q: 0,
  /** On-screen box the frames should fill, for scenes that reserve one in HTML. */
  rect: { x: 0, y: 0, w: 1, h: 1 },
  work: { pos: 7, vel: 0, dragging: false, list: CLIPS.map((_, i) => i), open: -1, grid: false, onIndex: (() => {}) as (i: number) => void },
  /** Returns the clip under a screen point, or -1. Set by the WebGL scene. */
  pick: (() => -1) as (x: number, y: number) => number,
  lenis: null as null | { stop(): void; start(): void; scrollTo(to: number): void },
};

/** Moves the gallery wall: which clips it holds, and which one is in front. */
export function setWall(pos: number, list = film.work.list) {
  film.work.list = list;
  film.work.pos = Math.min(list.length - 1, Math.max(0, pos));
  film.work.vel = 0;
}
