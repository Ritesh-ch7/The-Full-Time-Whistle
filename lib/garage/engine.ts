import * as THREE from "three";
import type { Quiet } from "@/lib/loadWhenQuiet";
import { buildCar, type Car, type CarPart } from "@/lib/race/car";
import { mergeByMaterial } from "@/lib/race/merge";

/* The race car, parked in its garage. Choosing a part takes it off the car and
 * walks the camera round to it. Frames are only drawn while something moves. */

interface View {
  /** camera orbit around `look`: degrees from the nose, height angle, distance */
  angle: number;
  lift: number;
  dist: number;
  look: [number, number, number];
}

const VIEWS: Record<CarPart, View> = {
  cover: { angle: 116, lift: 20, dist: 7.3, look: [0, 0.8, 0.1] },
  front: { angle: 48, lift: 17, dist: 7.4, look: [0, 0.6, -0.9] },
  cockpit: { angle: 68, lift: 23, dist: 7.0, look: [0, 0.75, -0.2] },
  rear: { angle: 130, lift: 16, dist: 7.5, look: [0, 0.65, 0.95] },
};
const ARRIVE: View = { angle: 84, lift: 7, dist: 8.4, look: [0, 0.6, 0] };

/** How far each part travels when it comes off. */
const REMOVED: Record<CarPart, [number, number, number]> = {
  front: [0, 0, -0.85],
  cover: [0, 0.72, 0],
  cockpit: [0, 0.5, 0],
  rear: [0, 0, 0.95],
};
/** Where each part's marker sits, in the part's own space. */
const MARKERS: Record<CarPart, [number, number, number]> = {
  front: [0, 0.3, -2.45],
  cover: [0, 0.98, 0.9],
  cockpit: [0, 0.98, -0.3],
  rear: [0, 1.06, 2.5],
};
const PARTS = Object.keys(VIEWS) as CarPart[];
const STRIPS = 5;

export type MarkerPositions = Record<CarPart, { x: number; y: number }>;

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const softBox = () =>
  canvasTexture(128, 256, (ctx) => {
    ctx.filter = "blur(18px)";
    ctx.fillStyle = "#fff";
    ctx.fillRect(34, 34, 60, 188);
  });

export class GarageEngine {
  /** Called with each marker's position, in CSS pixels of the canvas. */
  onMarkers?: (m: MarkerPositions) => void;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  private car: Car;
  private mirror: THREE.Object3D;
  private strips: { lamp: THREE.MeshBasicMaterial; pool: THREE.MeshBasicMaterial }[] = [];
  private key = new THREE.DirectionalLight("#FFF1DC", 0);
  private fill = new THREE.HemisphereLight("#C7CEDC", "#1A1410", 0);
  private rim = new THREE.DirectionalLight("#BFD0FF", 0);
  private spot = new THREE.PointLight("#FFE3B5", 0, 4, 1.6);

  private part: CarPart = "cover";
  private open = false;
  private off: Record<CarPart, number> = { front: 0, cover: 0, cockpit: 0, rear: 0 };
  private view: View = { ...ARRIVE, look: [...ARRIVE.look] };
  private clock = 0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private raf = 0;
  private last = 0;
  private visible = false;
  private size = { w: 1, h: 1 };
  private dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  private slow = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private still: boolean
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.scene.background = new THREE.Color("#08080A");
    this.scene.fog = new THREE.Fog("#08080A", 9, 19);

    this.reflections();
    this.car = buildCar({ body: "#1B1B21", trim: "#D4A843", helmet: "#C8141E", name: "CHINTAKINDI" }, true);
    this.scene.add(this.car.group);
    // The polished floor is a second car, upside down, under dark glass
    this.mirror = this.car.group.clone(true);
    this.mirror.scale.y = -1;
    this.scene.add(this.mirror);
    this.room();

    this.key.position.set(3, 7, -2);
    this.rim.position.set(-5, 3.2, 1.5);
    this.scene.add(this.key, this.fill, this.rim, this.spot);
    this.resize();
  }

  /** Compiles the shaders off the main thread where the browser allows it. */
  async ready(quiet: Quiet) {
    await this.renderer.compileAsync(this.scene, this.camera);
    await quiet();
    if (this.gone) return;
    this.step(0);
    this.draw();
    this.warm = true;
  }

  private warm = false;
  private gone = false;

  /* ─── Controls ────────────────────────────────────────────────────────── */

  select(part: CarPart) {
    this.part = part;
    this.wake();
  }

  /** Lights up and strips the car, or resets it for the next visit. */
  setOpen(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.clock = 0;
    if (!open) {
      PARTS.forEach((p) => (this.off[p] = 0));
      this.view = { ...ARRIVE, look: [...ARRIVE.look] };
    }
    this.wake();
  }

  setVisible(visible: boolean) {
    this.visible = visible;
    if (visible) this.wake();
    else this.sleep();
  }

  point(x: number, y: number) {
    this.pointer.tx = x;
    this.pointer.ty = y;
    this.wake();
  }

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.size = { w, h };
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    if (this.visible && this.warm) this.draw();
  }

  dispose() {
    this.gone = true;
    this.sleep();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      mats.forEach((mat) => {
        (mat as THREE.MeshBasicMaterial).map?.dispose();
        mat.dispose();
      });
    });
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  /* ─── Frame ───────────────────────────────────────────────────────────── */

  private wake() {
    if (this.raf || !this.visible || !this.warm) return;
    this.last = performance.now();
    const loop = (now: number) => {
      const ms = now - this.last;
      const dt = Math.min(0.05, ms / 1000);
      this.last = now;
      // Drop some sharpness if the device can't keep up
      this.slow = ms > 26 && ms < 400 ? this.slow + 1 : Math.max(0, this.slow - 2);
      if (this.slow > 24 && this.dpr > 0.8) {
        this.slow = 0;
        this.dpr = Math.max(0.8, this.dpr - 0.25);
        this.resize();
      }
      const moving = this.step(dt);
      this.draw();
      this.raf = moving ? requestAnimationFrame(loop) : 0;
    };
    this.raf = requestAnimationFrame(loop);
  }

  private sleep() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Moves everything towards where it should be. False once it has settled. */
  private step(dt: number): boolean {
    this.clock += dt;
    const jump = this.still;
    let moving = false;
    const ease = (from: number, to: number, rate: number, rest: number) => {
      if (jump || Math.abs(to - from) < rest) return to;
      moving = true;
      return from + (to - from) * (1 - Math.exp(-dt * rate));
    };

    // Lights stutter on one after another, then the part comes off
    let lit = 0;
    this.strips.forEach((s, i) => {
      const t = this.clock - 0.12 - i * 0.16;
      let v = 0;
      if (this.open) v = jump || t > 0.34 ? 1 : t < 0 ? 0 : t < 0.06 ? 0.8 : t < 0.16 ? 0.1 : t < 0.22 ? 0.7 : 0.3;
      s.lamp.color.set("#FFF4E2").multiplyScalar(0.02 + v * 1.6);
      s.pool.opacity = v * 0.5;
      lit += v / STRIPS;
    });
    if (this.open && this.clock < 1.4 && !jump) moving = true;
    this.scene.environmentIntensity = 0.04 + lit * 1.25;
    this.key.intensity = lit * 2.4;
    this.rim.intensity = lit * 2.6;
    this.fill.intensity = 0.06 + lit * 1.5;

    const stripped = this.open && (jump || this.clock > 0.95);
    PARTS.forEach((p) => {
      this.off[p] = ease(this.off[p], stripped && p === this.part ? 1 : 0, 4.2, 0.002);
    });
    this.spot.intensity = this.off[this.part] * 5;

    const goal = this.open ? VIEWS[this.part] : ARRIVE;
    const v = this.view;
    v.angle = ease(v.angle, goal.angle, 2.6, 0.03);
    v.lift = ease(v.lift, goal.lift, 2.6, 0.02);
    v.dist = ease(v.dist, goal.dist, 2.6, 0.002);
    for (let i = 0; i < 3; i++) v.look[i] = ease(v.look[i], goal.look[i], 2.6, 0.001);
    this.pointer.x = ease(this.pointer.x, this.pointer.tx, 4, 0.002);
    this.pointer.y = ease(this.pointer.y, this.pointer.ty, 4, 0.002);
    return moving;
  }

  private draw() {
    PARTS.forEach((p) => {
      const k = this.off[p];
      const [x, y, z] = REMOVED[p];
      this.car.parts[p].position.set(x * k, y * k, z * k);
      this.mirror.getObjectByName(p)?.position.set(x * k, y * k, z * k);
    });
    // The engine fills out as the cover clears it
    const girth = 0.6 + 0.4 * Math.min(1, this.off.cover * 2);
    this.car.engine.scale.x = girth;
    this.mirror.getObjectByName("engine")?.scale.setX(girth);

    const m = MARKERS[this.part];
    const at = this.car.parts[this.part].position;
    this.spot.position.set(m[0] + at.x + 0.9, m[1] + at.y * 0.4 + 0.5, m[2] + at.z);

    const { w, h } = this.size;
    const portrait = w / h < 1.05;
    const { angle, lift, dist, look } = this.view;
    const a = THREE.MathUtils.degToRad(angle + this.pointer.x * 7);
    const e = THREE.MathUtils.degToRad(Math.max(3, lift - this.pointer.y * 4));
    // Narrow canvases step back until the whole car fits
    const d = dist * (portrait ? 1.32 / Math.max(0.72, w / h) : Math.max(1, 2 / (w / h)));
    this.camera.position.set(
      look[0] + Math.sin(a) * Math.cos(e) * d,
      look[1] + Math.sin(e) * d,
      look[2] - Math.cos(a) * Math.cos(e) * d
    );
    this.camera.lookAt(look[0], look[1], look[2]);
    // Wide screens keep the words on the left, so the car parks to the right
    if (portrait) this.camera.clearViewOffset();
    else this.camera.setViewOffset(w, h, -w * 0.205, -h * 0.02, w, h);
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);

    if (!this.onMarkers) return;
    const out = {} as MarkerPositions;
    const p = new THREE.Vector3();
    PARTS.forEach((name) => {
      p.set(...MARKERS[name]).add(this.car.parts[name].position).project(this.camera);
      out[name] = { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
    });
    this.onMarkers(out);
  }

  /* ─── Room ────────────────────────────────────────────────────────────── */

  private reflections() {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color("#0B0B0E");
    const strip = (x: number, y: number, z: number, w: number, d: number, c: string, power: number) => {
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.1, d),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power) })
      );
      s.position.set(x, y, z);
      s.lookAt(0, 0, 0);
      studio.add(s);
    };
    for (let i = 0; i < STRIPS; i++) strip(0, 5, (i - 2) * 2.6, 8, 0.5, "#FFF4E2", 11);
    strip(8, 2.4, 0, 0.5, 13, "#FFF4E2", 8);
    strip(-8, 1.6, 0, 0.7, 13, "#DCE4FF", 7);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(studio, 0.02).texture;
    pmrem.dispose();
    studio.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (m.material as THREE.Material | undefined)?.dispose();
    });
  }

  private room() {
    const room = new THREE.Group();
    this.scene.add(room);
    const add = (
      g: THREE.BufferGeometry,
      m: THREE.Material,
      p: [number, number, number],
      r: [number, number, number] = [0, 0, 0]
    ) => {
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(...p);
      mesh.rotation.set(...r);
      room.add(mesh);
      return mesh;
    };
    const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
    const flat = -Math.PI / 2;

    // Glass-dark floor over the mirrored car
    add(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshLambertMaterial({ color: "#27282E", transparent: true, opacity: 0.8 }),
      [0, 0, 0],
      [flat, 0, 0]
    );
    const soft = softBox();
    const shade = add(
      new THREE.PlaneGeometry(3.3, 7.2),
      new THREE.MeshBasicMaterial({ map: soft, color: "#000000", transparent: true, opacity: 0.8, depthWrite: false }),
      [0, 0.006, 0],
      [flat, 0, 0]
    );
    shade.renderOrder = 2;

    // The painted box the car stops in
    const gold = new THREE.MeshBasicMaterial({ color: "#8E6D24" });
    for (const s of [-1, 1]) {
      add(box(0.06, 0.004, 7.6), gold, [s * 1.65, 0.004, 0]);
      add(box(0.9, 0.004, 0.06), gold, [s * 1.23, 0.004, -3.8]);
      add(box(0.9, 0.004, 0.06), gold, [s * 1.23, 0.004, 3.8]);
    }

    // Overhead light bars, each with a pool of light on the floor
    for (let i = 0; i < STRIPS; i++) {
      const z = (i - 2) * 2.3;
      const lamp = new THREE.MeshBasicMaterial({ color: "#000000", toneMapped: false, fog: false });
      add(box(5.4, 0.05, 0.12), lamp, [-1.6, 3.5, z]);
      const pool = new THREE.MeshBasicMaterial({
        map: soft, color: "#FFE7C2", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const mesh = add(new THREE.PlaneGeometry(1.3, 8), pool, [-1.4, 0.01, z], [flat, 0, Math.PI / 2]);
      mesh.renderOrder = 1;
      this.strips.push({ lamp, pool });
    }

    // Back wall: panels, a bench of tool drawers, timing screens
    const wall = new THREE.MeshLambertMaterial({ color: "#2B2D34" });
    const drawer = new THREE.MeshStandardMaterial({ color: "#33353D", roughness: 0.4, metalness: 0.5 });
    const steel = new THREE.MeshStandardMaterial({ color: "#6E727A", roughness: 0.3, metalness: 0.85 });
    const trim = new THREE.MeshStandardMaterial({ color: "#D4A843", roughness: 0.35, metalness: 0.5 });
    for (let i = -4; i <= 4; i++) add(box(0.1, 4, 2.24), wall, [-4.2, 2, i * 2.3]);
    for (let i = -3; i <= 3; i++) {
      const z = i * 1.62;
      add(box(0.7, 0.92, 1.54), drawer, [-3.75, 0.5, z]);
      for (let d = 0; d < 4; d++) add(box(0.02, 0.018, 1.2), d === 0 ? trim : steel, [-3.39, 0.24 + d * 0.2, z]);
    }
    add(box(0.8, 0.04, 11.5), steel, [-3.75, 0.98, 0]);

    const trace = (seed: number, color: string) =>
      canvasTexture(320, 180, (ctx) => {
        ctx.fillStyle = "#0A0D12";
        ctx.fillRect(0, 0, 320, 180);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        for (let y = 30; y < 180; y += 30) ctx.strokeRect(0, y, 320, 0.5);
        [color, "rgba(240,237,230,0.75)"].forEach((c, k) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let x = 0; x <= 320; x += 4) {
            const t = x / 26 + seed + k * 2;
            ctx.lineTo(x, 60 + k * 58 + 22 * Math.sin(t) * Math.cos(t * 0.43 + seed));
          }
          ctx.stroke();
        });
      });
    [-2.2, 0, 2.2].forEach((z, i) => {
      add(box(0.06, 0.98, 1.66), drawer, [-4.05, 1.62, z]);
      add(
        new THREE.PlaneGeometry(1.56, 0.88),
        new THREE.MeshBasicMaterial({ map: trace(i * 3.1, i === 1 ? "#FF3B2F" : "#D4A843"), color: "#A8A8A8" }),
        [-4.01, 1.62, z],
        [0, Math.PI / 2, 0]
      );
    });

    // Tyres waiting on both sides of the bench
    const rubber = new THREE.MeshStandardMaterial({ color: "#121214", roughness: 0.8 });
    const band = new THREE.MeshBasicMaterial({ color: "#A81018" });
    const tyre = new THREE.CylinderGeometry(0.36, 0.36, 0.34, 28);
    const ring = new THREE.TorusGeometry(0.29, 0.012, 6, 36);
    for (const [x, z, n] of [[-2.9, -3.5, 3], [-2.75, -4.4, 2], [-2.9, 3.6, 3], [-2.7, 4.5, 2]]) {
      for (let i = 0; i < n; i++) {
        add(tyre, rubber, [x, 0.18 + i * 0.355, z]);
        if (i === n - 1) add(ring, band, [x, 0.355 + i * 0.355, z], [flat, 0, 0]);
      }
    }
    mergeByMaterial(room);
  }
}
