import { BASE } from "@/content";
import * as THREE from "three";
import { ATLAS, barHeight, CAMERA, CLIPS, film, finalFrame, playerFrame, wallSlots, type SceneName } from "./layout";
import { fragment, vertex } from "./shaders";

const RAD = Math.PI / 180;
const mix = THREE.MathUtils.lerp;

class Spring {
  v = 0;
  constructor(public x = 0) {}
  step(to: number, k: number, c: number, dt: number) {
    this.v += ((to - this.x) * k - this.v * c) * dt;
    this.x += this.v * dt;
    if (Math.abs(to - this.x) < 0.0005 && Math.abs(this.v) < 0.005) { this.x = to; this.v = 0; }
    return this.x;
  }
}

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; w: number; h: number; alpha: number; done: number; dim: number };
const smooth = THREE.MathUtils.smoothstep;
const clamp = THREE.MathUtils.clamp;
/** Stable pseudo-random value per clip, -1 to 1. */
const odd = (i: number, n: number) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };

type Frame = { pose: Pose;  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; line: Spring; stack: Spring; last: THREE.Vector2; order: number };

/** All the frames in the hero: raw and scattered, then a finished wall, then one frame. */
export class FrameWorld {
  group = new THREE.Group();
  private geometry = new THREE.PlaneGeometry(1, 1, 12, 1);
  private frames: Frame[] = [];
  private videos: HTMLVideoElement[] = [];
  private textures: THREE.Texture[] = [];
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private ptr = new THREE.Vector2();
  private hover = new Spring();
  private hovered = -1;
  private time = 0;
  private slots = wallSlots(1, 1, false);
  private sized = "";
  private dead = false;
  private scene: SceneName | null = "hero";
  private offset = 0;
  private index = -1;
  private wall: THREE.Texture | null = null;
  private extra = false;
  private playing = true;
  private heroMaps: (THREE.Texture | null)[] = [];
  private floor: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;

  constructor(private phone: boolean) {
    const n = CLIPS.length, inHero = CLIPS.filter((c) => (phone ? c.phone : c.wide)).length;
    this.floor = this.track();
    this.group.add(this.floor);
    const glyphs = this.glyphs();
    for (let i = 0; i < n; i++) {
      const material = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uMap: { value: null }, uGlyphs: { value: glyphs },
          uCell: { value: this.cell(i, true) },
          uSize: { value: new THREE.Vector2(1, 1) }, uSmear: { value: new THREE.Vector2() }, uTorch: { value: new THREE.Vector2(-9999, 1) }, uFocusY: { value: 0 },
          uFocus: { value: 1 - CLIPS[i].focus }, uBlur: { value: 0 }, uPad: { value: 2 }, uBend: { value: 0 },
          uPlayhead: { value: 0 }, uDone: { value: 0 }, uDim: { value: 1 }, uTime: { value: 0 },
          uHover: { value: 0 }, uHoverX: { value: 0 }, uAlpha: { value: 1 }, uShade: { value: 1 },
        },
      });
      const mesh = new THREE.Mesh(this.geometry, material);
      mesh.frustumCulled = false;
      mesh.userData.i = i;
      this.group.add(mesh);
      this.frames.push({ pose: { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, w: 1, h: 1, alpha: 0, done: 1, dim: 1 }, mesh, line: new Spring(), stack: new Spring(), last: new THREE.Vector2(), order: i === 0 ? inHero - 1 : i - 1 });
    }
  }

  /** Phones use a 3x2 grid video in the hero and the full 4x4 still grid afterwards. */
  private cell(i: number, hero: boolean) {
    if (i === 0) return new THREE.Vector4(0, 0, 1, 1);
    if (i >= ATLAS) return new THREE.Vector4((i - ATLAS) / (CLIPS.length - ATLAS), 0, 1 / (CLIPS.length - ATLAS), 1);
    const [cols, rows] = this.phone && hero ? [3, 2] : [4, 4];
    return new THREE.Vector4((i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows, 1 / cols, 1 / rows);
  }

  /** The edit timeline the Process camera flies over, in viewport heights. */
  private track() {
    const v: number[] = [], c: number[] = [];
    const line = (x1: number, z1: number, x2: number, z2: number, r: number, g: number, b: number, fade = 1) => {
      v.push(x1, 0, z1, x2, 0, z2);
      for (const f of [1, fade]) c.push(0.09 + r * f * 1.6, 0.086 + g * f * 1.6, 0.078 + b * f * 1.3);
    };
    for (let i = -14; i < 4; i++) for (let t = 0; t < 4; t++) {
      const k = clamp(1 + i / 14, 0.05, 1) * 0.2, long = t ? 0.03 : 1;
      for (const x of t ? [-1.4, -0.45, 0.5, 1.45] : [-1.45]) line(x, i * 0.25 + t * 0.0625, x + (t ? long : 2.9), i * 0.25 + t * 0.0625, k, k, k * 1.08);
    }
    for (const x of [-1.45, -0.5, 0.45, 1.4]) line(x, 0.8, x, -3.5, 0.24, 0.24, 0.26, 0.05);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, depthTest: false, transparent: true }));
    const head = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.018).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true, color: new THREE.Color(0.38, 0.36, 1) }));
    head.name = "head"; head.renderOrder = -1e5 + 1;
    l.add(head);
    l.renderOrder = -1e5; l.visible = false; l.frustumCulled = false;
    return l;
  }

  private glyphs() {
    const c = document.createElement("canvas");
    c.width = 11 * 32; c.height = 52;
    const g = c.getContext("2d")!;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-text") || "sans-serif";
    g.fillStyle = "#fff"; g.font = `600 46px ${family}`; g.textAlign = "center"; g.textBaseline = "middle";
    [..."0123456789:"].forEach((ch, i) => g.fillText(ch, i * 32 + 16, 27));
    const t = new THREE.CanvasTexture(c);
    this.textures.push(t);
    return t;
  }

  private setMap(target: "atlas" | "lead", map: THREE.Texture) {
    map.colorSpace = THREE.NoColorSpace;
    map.generateMipmaps = false;
    map.minFilter = map.magFilter = THREE.LinearFilter;
    this.textures.push(map);
    this.frames.forEach((f, i) => { if (i < ATLAS && (i === 0) === (target === "lead")) { this.heroMaps[i] = map; if (!this.phone || i === 0 || this.scene === "hero") f.mesh.material.uniforms.uMap.value = map; } });
  }

  /** Stills first, then one video for the lead and one shared by every other clip. */
  async load() {
    this.dead = false;
    const files = { atlas: `${BASE}/media/${this.phone ? "atlas-m" : "atlas"}`, lead: `${BASE}/media/lead` } as const;
    const keys = ["atlas", "lead"] as const;
    const loader = new THREE.TextureLoader();
    await Promise.all(keys.map(async (k) => {
      const still = await loader.loadAsync(`${files[k]}.webp`);
      if (this.dead) still.dispose(); else this.setMap(k, still);
    }));
    if (this.dead) return;
    for (const k of keys) {
      const v = document.createElement("video");
      v.muted = v.loop = v.playsInline = true;
      v.src = `${files[k]}.mp4`;
      v.addEventListener("playing", () => { if (!this.dead) this.setMap(k, new THREE.VideoTexture(v)); }, { once: true });
      this.videos.push(v);
      v.play().catch(() => {}); // Blocked autoplay (e.g. low power mode) keeps the still.
    }
  }

  /** The widescreen projects: a still, then their own small video. */
  private async loadExtra() {
    if (this.extra) return;
    this.extra = true;
    const show = (t: THREE.Texture) => {
      t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter;
      this.textures.push(t);
      for (const f of this.frames.slice(ATLAS)) f.mesh.material.uniforms.uMap.value = t;
    };
    const still = await new THREE.TextureLoader().loadAsync(`${BASE}/media/extra.webp`);
    if (this.dead) return still.dispose();
    show(still);
    if (this.phone) return; // One video at a time is enough for a phone.
    const v = document.createElement("video");
    v.muted = v.loop = v.playsInline = true;
    v.src = `${BASE}/media/extra.mp4`;
    v.addEventListener("playing", () => { if (!this.dead) show(new THREE.VideoTexture(v)); }, { once: true });
    this.videos.push(v);
    if (this.playing) v.play().catch(() => {});
  }

  /** Called as the wall gets near. Phones also need the 16-clip still grid for the scenes after the hero. */
  async loadWall() {
    await this.loadExtra();
    if (!this.phone || this.wall) return;
    const t = await new THREE.TextureLoader().loadAsync(`${BASE}/media/atlas.webp`);
    t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
    if (this.dead) return t.dispose();
    this.wall = t; this.textures.push(t);
    if (this.scene !== "hero") this.swap(false);
  }

  private swap(hero: boolean) {
    if (!this.phone) return;
    this.frames.forEach((f, i) => {
      if (!i || i >= ATLAS) return;
      f.mesh.material.uniforms.uMap.value = hero ? this.heroMaps[i] ?? null : this.wall;
      f.mesh.material.uniforms.uCell.value = this.cell(i, hero);
    });
  }

  setPlaying(on: boolean) {
    this.playing = on;
    this.videos.forEach((v) => (on ? v.play().catch(() => {}) : v.pause()));
  }

  update(dtRaw: number, camera: THREE.Camera, dpr: number) {
    const { w: W, h: H, phone } = film;
    const zoom = !phone && W / H < 1.2 ? 1.5 : 1; // Portrait tablets: matches --zoom in globals.css.
    const key = `${W}x${H}`;
    if (key !== this.sized) { this.slots = wallSlots(W, H, phone); this.sized = key; }
    const dt = Math.min(dtRaw, 0.05), D = CAMERA * H, end = finalFrame(W, H, phone);
    this.time += dt;
    if (film.scene && film.scene !== this.scene) {
      if (film.scene === "hero" || this.scene === "hero") this.swap(film.scene === "hero");
      // Keep every frame where it is on screen, then let it travel to its new place.
      for (const f of this.frames) f.pose.y += film.offset - this.offset;
      this.scene = film.scene;
    }
    this.offset = film.scene === "hero" ? 0 : film.offset;
    this.floor.visible = film.scene === "process";
    this.ptr.lerp(this.ndc.set(film.pointer.over ? film.pointer.x : 0, film.pointer.over ? film.pointer.y : 0), 1 - Math.exp(-dt * 5));

    if (film.scene !== "hero") { document.documentElement.removeAttribute("data-blade"); return this.roam(dt, W, H); }
    this.scrub(camera, dt);
    let top = -1;
    for (const f of this.frames) if (f.stack.x > 0.985 && f.stack.x < 1.015 && CLIPS[f.mesh.userData.i as number].wide) top = Math.max(top, f.order);

    this.frames.forEach((f, i) => {
      const a = phone ? CLIPS[i].phone : CLIPS[i].wide, s = this.slots[i], u = f.mesh.material.uniforms;
      if (!a) {
        // Not in the hero: waits, unseen, behind the lead.
        f.mesh.visible = false;
        Object.assign(f.pose, { x: 0, y: end.y, z: -20, rx: 0, ry: 0, rz: 0, w: end.w, h: end.h, alpha: 0, done: 1, dim: 1 });
        return;
      }
      const passed = film.playhead > W / 2 + s.x + s.w / 2 ? 1 : 0;
      const stacked = film.collapse > (f.order + 0.5) / (this.frames[0].order + 1.5) ? 1 : 0;
      // Two half steps keep the stiff spring stable at 30fps.
      f.line.step(passed, 150, 19, dt / 2); f.stack.step(stacked, 210, 25, dt / 2);
      const t = f.line.step(passed, 150, 19, dt / 2), c = f.stack.step(stacked, 210, 25, dt / 2);
      const loose = 1 - Math.min(1, Math.max(0, t));

      const z0 = a.z * H, near = (D - z0) / D, id = i * 1.7;
      // Handheld drift: raw clips shake, finished clips hold still.
      const sway = (n: number) => (Math.sin(this.time * 0.7 + id * n) + 0.4 * Math.sin(this.time * 1.9 + id * n * 2.3)) * loose;
      const push = (1 + a.z * 0.6) * loose;
      let x = mix((a.x * W - this.ptr.x * 46 * push) * near + sway(1) * 6, s.x, t);
      let y = mix((-a.y * H - this.ptr.y * 30 * push) * near + sway(1.6) * 6, -s.y, t);
      let w = mix(a.w * zoom * W * near, s.w, t), h = mix((a.w * zoom * W * near * 9) / 16, s.h, t);
      const z = mix(z0, 0, t) * (1 - c);
      x = mix(x, 0, c); y = mix(y, end.y, c); w = Math.max(8, mix(w, end.w, c)); h = Math.max(8, mix(h, end.h, c));

      const m = f.mesh;
      m.position.set(x, y, z);
      m.scale.set(w, h, 1);
      const turn = 1 - t;
      m.rotation.set(
        (a.r[0] + this.ptr.y * 5 + sway(2) * 0.8) * RAD * turn,
        (a.r[1] + this.ptr.x * 8 + sway(3) * 0.8) * RAD * turn,
        (a.r[2] + sway(1.3) * 0.7) * RAD * turn,
      );
      m.renderOrder = c > 0.02 ? 100 + f.order : t > 0.5 ? 50 + (i === 0 ? 1 : 0) : a.z * 10;
      m.visible = f.order >= top && u.uMap.value !== null;

      const vx = (x - f.last.x) / Math.max(dt, 0.001), vy = (y - f.last.y) / Math.max(dt, 0.001);
      f.last.set(x, y);
      const moving = t > 0.02 ? 1 : 0;
      u.uSmear.value.set(THREE.MathUtils.clamp(vx * 0.012, -60, 60) * moving, THREE.MathUtils.clamp(vy * 0.012, -60, 60) * moving);
      u.uBend.value = THREE.MathUtils.clamp(vx * 0.02, -50, 50) * moving;
      const depth = Math.abs(a.z);
      u.uBlur.value = (a.z > 0.2 ? depth * 34 : Math.max(0, depth - 0.25) * 6) * loose;
      u.uPad.value = u.uBlur.value + 2;
      u.uDim.value = 1 - Math.min(0.62, Math.max(0, -a.z) * 0.55);
      u.uSize.value.set(w, h);
      u.uAlpha.value = 1;
      Object.assign(f.pose, { x, y, z, rx: m.rotation.x, ry: m.rotation.y, rz: m.rotation.z, w, h, alpha: 1, done: 1, dim: 1 });
      u.uPlayhead.value = film.playhead * dpr;
      u.uTorch.value.set(film.pointer.over ? (this.ptr.x + 1) * 0.5 * W * dpr : -9999, H * dpr);
      u.uFocusY.value = (this.ptr.y + 1) * 0.5 * H * dpr;
      u.uDone.value = t > 0.5 || c > 0.02 ? 1 : 0;
      u.uTime.value = this.time + i * 7.3;
      u.uShade.value = 1;
      u.uHover.value = i === this.hovered ? this.hover.x * loose : 0;
    });
  }

  /** Every scene after the hero: each frame travels from wherever it was to its new place. */
  private roam(dt: number, W: number, H: number) {
    const O = film.offset, w = film.work;
    if (film.scene === "work") {
      const last = Math.max(0, w.list.length - 1);
      if (!w.dragging) {
        w.pos += w.vel * dt;
        w.vel *= Math.exp(-dt * 3.2);
        const home = clamp(Math.round(w.pos), 0, last);
        if (Math.abs(w.vel) < 1.2 || w.pos < 0 || w.pos > last) { w.vel *= Math.exp(-dt * 8); w.pos += (home - w.pos) * (1 - Math.exp(-dt * 7)); }
      }
      const at = w.list[clamp(Math.round(w.pos), 0, last)] ?? -1;
      if (at !== this.index) { this.index = at; w.onIndex(at); }
    }
    if (film.scene === "process") {
      this.floor.scale.setScalar(H);
      const run = film.q * 2.6;
      this.floor.position.set(0, -0.27 * H - O, (run % 0.25) * H);
      this.floor.getObjectByName("head")!.position.z = -0.3 - (run % 0.25);
    }
    this.frames.forEach((f, i) => {
      const to = this.target(i, W, H), c = f.pose, u = f.mesh.material.uniforms, m = f.mesh;
      const rate = film.scene === "work" ? (w.dragging ? 22 : 9) : film.scene === "process" ? 12 : 6.5 - (i % 4) * 0.7;
      const k = 1 - Math.exp(-dt * rate), px = c.x, py = c.y;
      for (const key of Object.keys(c) as (keyof Pose)[]) c[key] += (to[key] - c[key]) * k;
      m.position.set(c.x, c.y - O, c.z);
      m.rotation.set(c.rx, c.ry, c.rz);
      m.scale.set(Math.max(4, c.w), Math.max(4, c.h), 1);
      m.visible = c.alpha > 0.01 && u.uMap.value !== null;
      m.renderOrder = c.z + (w.open === i && film.scene === "work" ? 1e4 : 0);
      const vx = (c.x - px) / Math.max(dt, 0.001), vy = (c.y - py) / Math.max(dt, 0.001);
      u.uSmear.value.set(clamp(vx * 0.008, -40, 40), clamp(vy * 0.008, -40, 40));
      u.uBend.value = clamp(vx * 0.012, -30, 30);
      u.uBlur.value = clamp((-c.z / H - 0.9) * 4, 0, 5);
      u.uPad.value = u.uBlur.value + 2;
      u.uSize.value.set(Math.max(4, c.w), Math.max(4, c.h));
      u.uAlpha.value = c.alpha;
      u.uDone.value = c.done;
      u.uDim.value = 1;
      u.uShade.value = c.dim;
      u.uPlayhead.value = 0;
      u.uTorch.value.set(-9999, H);
      u.uHover.value = 0;
      u.uTime.value = this.time + i * 7.3;
    });
  }

  private target(i: number, W: number, H: number): Pose {
    const { phone, work, rect, q, offset: O } = film;
    const away: Pose = { x: odd(i, 1) * W * 0.5, y: odd(i, 2) * H * 0.35, z: -H * 1.7, rx: 0, ry: 0, rz: odd(i, 3) * 0.4, w: H * 0.2, h: H * 0.3, alpha: 0, done: 0, dim: 0.3 };
    // Centre of the reserved HTML box, in this scene's own coordinates.
    const cx = rect.x + rect.w / 2 - W / 2, cy = H / 2 - (rect.y + rect.h / 2) + O;

    if (film.scene === "work") {
      if (work.open === i) { const p = playerFrame(W, H, i >= ATLAS); return { x: 0, y: O, z: 0, rx: 0, ry: 0, rz: 0, ...p, alpha: 1, done: 1, dim: 1 }; }
      const k = work.list.indexOf(i);
      if (k < 0 || work.grid) return away;
      const h = H * (phone ? 0.47 : 0.5), w = (h * 9) / 16, R = phone ? W * 1.9 : W * 0.95;
      const raw = ((k - work.pos) * (w + (phone ? 14 : 22))) / R, a = clamp(raw, -1.1, 1.1), front = 1 - Math.min(1, Math.abs(k - work.pos));
      return {
        x: Math.sin(a) * R, y: (phone ? H * 0.015 : -H * 0.015) - barHeight(phone) * 0.8, z: R * (1 - Math.cos(a)) * 0.75 + front * H * 0.06, rx: 0, ry: -a * 0.95, rz: 0, w, h,
        alpha: Math.abs(raw) > 1.05 ? 0 : 1, done: 1, dim: work.open >= 0 ? 0.2 : 0.5 + front * 0.5,
      };
    }
    if (i >= ATLAS) return away;
    if (film.scene === "services") {
      return i === 8 ? { x: cx, y: cy, z: 0, rx: 0, ry: 0, rz: 0, w: rect.w, h: rect.h, alpha: 1, done: 1, dim: 1 } : away;
    }
    if (film.scene === "process") {
      // Far clips are loose and raw. They fall in line, get cut at the playhead, then stand up finished.
      const z = (-0.42 - i * 0.13 + q * 2.6) * H, lane = i % 3;
      const order = smooth(z, -1.7 * H, -0.7 * H), cut = smooth(z, -0.36 * H, -0.28 * H), stand = smooth(z, -0.3 * H, 0.02 * H);
      const x = (phone ? [-0.33, 0, 0.33] : [-0.06, 0.19, 0.44])[lane] * W;
      const rw = phone ? W * 0.27 : W * 0.17, fh = phone ? H * 0.2 : H * 0.31;
      const w = mix(rw, (fh * 9) / 16, cut), h = mix((rw * 9) / 16, fh, cut);
      return {
        x: x + odd(i, 4) * W * 0.09 * (1 - order), y: -0.27 * H + (h / 2) * Math.sin(stand * Math.PI / 2) + (1 - order) * 14, z,
        rx: -1.52 * (1 - stand), ry: 0, rz: odd(i, 5) * 0.7 * (1 - order), w, h,
        alpha: 1 - smooth(z, 0.4 * H, 0.52 * H), done: cut > 0.5 ? 1 : 0, dim: 0.35 + 0.65 * smooth(z, -2 * H, -0.3 * H),
      };
    }
    // Contact: sixteen frames lock together into one.
    const g = 3, w = (rect.w - g * 3) / 4, h = (rect.h - g * 3) / 4, loose = 1 - smooth(q, 0.25, 0.95);
    return {
      x: cx + ((i % 4) - 1.5) * (w + g) * (1 + loose * 1.6) + odd(i, 6) * W * 0.16 * loose,
      y: cy - (Math.floor(i / 4) - 1.5) * (h + g) * (1 + loose * 0.7) + odd(i, 7) * H * 0.12 * loose,
      z: odd(i, 8) * H * 0.4 * loose, rx: odd(i, 9) * 0.7 * loose, ry: odd(i, 10) * 0.9 * loose, rz: odd(i, 11) * 0.5 * loose,
      w, h, alpha: 1, done: loose < 0.5 ? 1 : 0, dim: 1,
    };
  }

  /** The clip under a screen point, or -1. */
  pick(x: number, y: number, camera: THREE.Camera) {
    this.ray.setFromCamera(new THREE.Vector2((x / film.w) * 2 - 1, 1 - (y / film.h) * 2), camera);
    const seen = this.frames.filter((f) => f.mesh.visible && f.pose.alpha > 0.5).map((f) => f.mesh);
    const hit = this.ray.intersectObjects(seen, false).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0];
    return hit ? (hit.object.userData.i as number) : -1;
  }

  /** Hovering or dragging across a raw clip previews its finished grade. */
  private scrub(camera: THREE.Camera, dt: number) {
    let hit: THREE.Intersection | undefined;
    if (film.pointer.over && film.collapse === 0) {
      this.ray.setFromCamera(this.ndc.set(film.pointer.x, film.pointer.y), camera);
      const loose = this.frames.filter((f) => f.line.x < 0.1 && f.mesh.visible).map((f) => f.mesh);
      hit = this.ray.intersectObjects(loose, false).sort((a, b) => b.object.renderOrder - a.object.renderOrder)[0];
    }
    if (hit) {
      const i = this.frames.findIndex((f) => f.mesh === hit.object);
      if (i !== this.hovered) { this.hovered = i; this.hover.x = 1; }
      this.frames[i].mesh.material.uniforms.uHoverX.value = hit.uv!.x;
    }
    this.hover.step(hit ? 1 : 0, 200, 30, dt);
    if (!hit && this.hover.x < 0.02) this.hovered = -1;
    document.documentElement.toggleAttribute("data-blade", !!hit);
  }

  dispose() {
    this.dead = true;
    this.videos.forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
    this.videos = [];
    this.frames.forEach((f) => { f.mesh.material.uniforms.uMap.value = null; });
    this.textures.forEach((t) => t.dispose());
    this.wall = null; this.extra = false;
    this.floor.geometry.dispose();
    this.floor.material.dispose();
    this.geometry.dispose();
    this.frames.forEach((f) => f.mesh.material.dispose());
    document.documentElement.removeAttribute("data-blade");
  }
}
