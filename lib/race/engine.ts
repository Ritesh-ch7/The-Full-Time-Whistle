import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import type { Quiet } from "@/lib/loadWhenQuiet";
import { buildCar, type Car } from "./car";

/* A small night circuit. The car laps in real time once the lights go out;
 * scroll only chooses the camera shot, so the scene never freezes. */

const CIRCUIT: [number, number][] = [
  [0, 60], [0, -60], [0, -180], [-40, -270], [-130, -290], [-200, -240],
  [-190, -150], [-250, -80], [-330, -30], [-330, 70], [-250, 120],
  [-170, 90], [-110, 140], [-60, 190], [-10, 150],
];
const SAMPLES = 1400;
const HALF_TRACK = 6.6;
const TOP_SPEED = 64;

interface Shot {
  /** camera position and target in car space (-z is ahead) */
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}

const SHOTS: Shot[] = [
  { pos: [2.3, 1.75, 8.2], look: [-0.3, 2.0, -8], fov: 50 }, // on the grid
  { pos: [0, 2.0, 7.6], look: [0, 0.9, -12], fov: 64 }, // launch
  { pos: [-4.6, 1.3, -7.2], look: [0.1, 0.5, 0.2], fov: 39 }, // leading the pack
  { pos: [9, 11, 13], look: [0, 0, -5], fov: 42 }, // helicopter
  { pos: [-2.5, 1.15, 6.6], look: [1.5, 0.45, -7], fov: 50 }, // on the gearbox
];

/** Seeded random, so the crowd and skyline are the same on every visit. */
function rng(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function glowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.42)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export interface RaceState {
  /** 0–5 start lights lit */
  lights: number;
  /** true once the lights have gone out */
  go: boolean;
  /** fractional index into the camera shots */
  shot: number;
}

export class RaceEngine {
  /** Circuit outline in a 0–100 box, for the DOM track map. */
  readonly outline: [number, number][];
  /** Called every frame with the car's position in the outline's space. */
  onCar?: (x: number, y: number) => void;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1600);
  private pts: THREE.Vector3[] = [];
  private tan: THREE.Vector3[] = [];
  private bend: number[] = [];
  private length: number;
  private startAt: number;
  private hero: Car;
  private rivals: { car: Car; gap: number; lane: number }[] = [];
  private lamps: THREE.MeshBasicMaterial[] = [];
  private gantryGlow: THREE.SpriteMaterial[] = [];
  private state: RaceState = { lights: 0, go: false, shot: 0 };
  private distance = 0;
  private speed = 0;
  private shot = 0;
  private raf = 0;
  private last = 0;
  private slow = 0;
  private dpr: number;
  private size = { w: 1, h: 1 };
  private bounds: { minX: number; minZ: number; span: number };

  constructor(
    private canvas: HTMLCanvasElement,
    private compact: boolean
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !compact,
      powerPreference: "high-performance",
    });
    this.dpr = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.6);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    const curve = new THREE.CatmullRomCurve3(
      CIRCUIT.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      true,
      "centripetal"
    );
    curve.arcLengthDivisions = 2000;
    this.length = curve.getLength();
    for (let i = 0; i < SAMPLES; i++) {
      this.pts.push(curve.getPointAt(i / SAMPLES));
      this.tan.push(curve.getTangentAt(i / SAMPLES));
    }
    for (let i = 0; i < SAMPLES; i++) {
      const a = this.tan[(i + SAMPLES - 6) % SAMPLES];
      const b = this.tan[(i + 6) % SAMPLES];
      this.bend.push(a.z * b.x - a.x * b.z);
    }
    // The grid sits on the main straight
    let best = 0;
    this.pts.forEach((p, i) => {
      if (Math.abs(p.x) < 4 && Math.abs(p.z - 10) < Math.abs(this.pts[best].z - 10)) best = i;
    });
    this.startAt = (best / SAMPLES) * this.length;
    this.distance = this.startAt;

    const xs = this.pts.map((p) => p.x);
    const zs = this.pts.map((p) => p.z);
    const minX = Math.min(...xs);
    const minZ = Math.min(...zs);
    const span = Math.max(Math.max(...xs) - minX, Math.max(...zs) - minZ);
    this.bounds = { minX, minZ, span };
    this.outline = this.pts.filter((_, i) => i % 10 === 0).map((p) => this.toMap(p));

    this.scene.background = new THREE.Color("#050507");
    this.scene.fog = new THREE.FogExp2("#08070A", 0.0052);
    this.lightScene();
    this.buildTrack();
    this.buildTrackside();
    this.buildGantry();

    this.hero = buildCar({ body: "#1B1B21", trim: "#D4A843", helmet: "#C8141E", name: "CHINTAKINDI" });
    this.scene.add(this.hero.group);
    this.addShadow(this.hero.group);
    const liveries = [
      { body: "#7E8792", trim: "#C9CED4", helmet: "#E8E8E8" },
      { body: "#1C2F55", trim: "#5B7FC4", helmet: "#D9B13B" },
      { body: "#6A1217", trim: "#D8D3C8", helmet: "#222222" },
    ];
    liveries.slice(0, compact ? 2 : 3).forEach((l, i) => {
      const car = buildCar(l);
      this.addShadow(car.group);
      this.scene.add(car.group);
      this.rivals.push({ car, gap: 13 + i * 11, lane: i % 2 ? -2.1 : 2.5 });
    });

    this.polish([this.hero, ...this.rivals.map((r) => r.car)]);

    if (!compact) {
      this.composer = new EffectComposer(this.renderer);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.55, 0.85));
      this.composer.addPass(new OutputPass());
    }
    this.resize();
  }

  /* ─── Public API ──────────────────────────────────────────────────────── */

  /** Gets the slow first frame out of the way while the race is off screen. */
  async ready(quiet: Quiet) {
    // Shaders differ between drawing to the screen and to the bloom buffers
    this.renderer.setRenderTarget(this.composer?.readBuffer ?? null);
    const compiled = this.renderer.compileAsync(this.scene, this.camera);
    this.renderer.setRenderTarget(null);
    await compiled;
    await quiet();
    if (this.gone) return;
    this.frame(0, 0);
    this.warm = true;
  }

  private warm = false;
  private gone = false;
  private dropping = false;

  /** Bloom needs its own shaders, so have the plain ones ready before the swap. */
  private async dropBloom() {
    this.dropping = true;
    await this.renderer.compileAsync(this.scene, this.camera);
    if (this.gone) return;
    this.composer?.dispose();
    this.composer = null;
    this.dropping = false;
  }

  set(next: RaceState) {
    if (this.state.go && !next.go) {
      this.distance = this.startAt;
      this.speed = 0;
    }
    this.state = next;
  }

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.size = { w, h };
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.composer?.setPixelRatio(this.dpr);
    this.composer?.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.raf || !this.warm) return;
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.adapt(now - this.last);
      this.last = now;
      this.frame(dt, now / 1000);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  dispose() {
    this.gone = true;
    this.stop();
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
    this.composer?.dispose();
    this.renderer.dispose();
  }

  /* ─── Frame ───────────────────────────────────────────────────────────── */

  /** Sheds resolution, then bloom, if the device can't keep up. */
  private adapt(ms: number) {
    if (document.hidden || ms > 400) return;
    this.slow = ms > 26 ? this.slow + 1 : Math.max(0, this.slow - 2);
    if (this.slow < 45) return;
    this.slow = 0;
    if (this.dpr > 1) {
      this.dpr = 1;
    } else if (this.composer) {
      if (!this.dropping) void this.dropBloom();
      return;
    } else {
      this.dpr = Math.max(0.6, this.dpr - 0.2);
    }
    this.resize();
  }

  private toMap(p: THREE.Vector3): [number, number] {
    const { minX, minZ, span } = this.bounds;
    return [((p.x - minX) / span) * 92 + 4, ((p.z - minZ) / span) * 92 + 4];
  }

  private sample(distance: number) {
    const f = ((((distance / this.length) % 1) + 1) % 1) * SAMPLES;
    const i = Math.floor(f) % SAMPLES;
    const j = (i + 1) % SAMPLES;
    const t = f - Math.floor(f);
    return {
      pos: this.pts[i].clone().lerp(this.pts[j], t),
      dir: this.tan[i].clone().lerp(this.tan[j], t).normalize(),
      bend: this.bend[i] + (this.bend[j] - this.bend[i]) * t,
    };
  }

  private place(car: Car, distance: number, lane: number, dt: number, time: number) {
    const { pos, dir, bend } = this.sample(distance);
    car.group.position.set(pos.x - dir.z * lane, 0, pos.z + dir.x * lane);
    // Kept apart from the Euler angles, which fold over past 90 degrees
    const heading = Math.atan2(-dir.x, -dir.z);
    if (car === this.hero) this.heading = heading;
    car.group.rotation.set(0, heading, 0);
    // Body roll and a little road texture
    car.group.rotateZ(bend * 0.12 * (this.speed / TOP_SPEED));
    car.group.position.y = this.speed > 5 ? Math.sin(time * 41 + lane) * 0.006 : 0;
    car.wheels.forEach((w) => {
      w.rotation.x -= (this.speed * dt) / 0.36;
    });
  }

  private frame(dt: number, time: number) {
    const { lights, go } = this.state;
    const here = this.sample(this.distance);
    const ahead = this.sample(this.distance + 24);

    const corner = Math.min(1, Math.max(Math.abs(here.bend), Math.abs(ahead.bend)) * 1.9);
    const target = go ? TOP_SPEED * (1 - 0.42 * corner) : 0;
    this.speed += (target - this.speed) * (1 - Math.exp(-dt * (target > this.speed ? 0.95 : 2.4)));
    if (go) this.distance += this.speed * dt;

    // Take the racing line: drift towards the inside of the corner
    const lane = THREE.MathUtils.clamp(-ahead.bend * 9, -3.2, 3.2) * (go ? 1 : 0);
    this.lane += (lane - this.lane) * (1 - Math.exp(-dt * 1.6));
    this.place(this.hero, this.distance, this.lane, dt, time);
    this.rivals.forEach(({ car, gap, lane: base }, i) => {
      const breathe = go ? Math.sin(time * 0.5 + i * 2) * 2.4 : 0;
      this.place(car, this.distance - gap + breathe, base * (go ? 0.7 : 1) + this.lane * 0.5, dt, time);
      car.rainLight.color.setRGB(Math.sin(time * 14 + i) > 0 ? 1.2 : 0.2, 0.01, 0.004);
    });
    this.hero.rainLight.color.setRGB(!go || Math.sin(time * 14) > 0 ? 1.5 : 0.25, 0.012, 0.004);

    this.lamps.forEach((m, i) => {
      const lit = !go && lights > i;
      m.color.setRGB(lit ? 1.1 : 0.05, lit ? 0.004 : 0.02, lit ? 0.002 : 0.02);
      this.gantryGlow[i].opacity = lit ? 0.5 : 0;
    });

    this.aim(dt, time);
    if (this.onCar) this.onCar(...this.toMap(here.pos));
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  private lane = 0;
  private heading = 0;

  private aim(dt: number, time: number) {
    this.shot += (this.state.shot - this.shot) * (1 - Math.exp(-dt * 5));
    const i = Math.min(SHOTS.length - 2, Math.max(0, Math.floor(this.shot)));
    const t = THREE.MathUtils.smoothstep(this.shot - i, 0, 1);
    const a = SHOTS[i];
    const b = SHOTS[i + 1];
    const mix = (p: [number, number, number], q: [number, number, number]) =>
      new THREE.Vector3(...p).lerp(new THREE.Vector3(...q), t);

    const pos = mix(a.pos, b.pos);
    const look = mix(a.look, b.look);
    const { w, h } = this.size;
    const portrait = h > w;
    if (portrait) pos.multiplyScalar(1.18);

    // Swinging from behind the car to in front of it: go round, not through
    const sweep = Math.sin(t * Math.PI);
    if (a.pos[2] * b.pos[2] < 0) pos.x += sweep * -4.5;

    const car = this.hero.group;
    const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.heading);
    pos.applyQuaternion(spin).add(car.position);
    look.applyQuaternion(spin).add(car.position);
    const shake = (this.speed / TOP_SPEED) * 0.012;
    pos.y = Math.max(0.4, pos.y + Math.sin(time * 37) * shake);
    pos.x += Math.sin(time * 29) * shake;

    this.camera.position.copy(pos);
    this.camera.lookAt(look);
    this.camera.fov = THREE.MathUtils.lerp(a.fov, b.fov, t) * (portrait ? 1.22 : 1);
    // Leave room for the words: car sits right on wide screens, high on tall ones
    const k = THREE.MathUtils.clamp(this.shot - 1, 0, 1);
    if (portrait) this.camera.setViewOffset(w, h, 0, h * (0.1 + 0.11 * k), w, h);
    else this.camera.setViewOffset(w, h, -w * 0.2 * k, h * 0.13 * (1 - k), w, h);
    this.camera.updateProjectionMatrix();
  }

  /* ─── World ───────────────────────────────────────────────────────────── */

  private lightScene() {
    // Reflections come from a tiny studio of overhead light strips
    const studio = new THREE.Scene();
    studio.background = new THREE.Color("#0A0A0D");
    const strip = (x: number, y: number, z: number, w: number, d: number, c: string, power: number) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.1, d),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power) })
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      studio.add(m);
    };
    strip(-5, 6, 0, 1.2, 14, "#FFF1DC", 9);
    strip(5, 6, 0, 1.2, 14, "#FFF1DC", 9);
    strip(0, 8, -7, 9, 1, "#FFFFFF", 6);
    strip(0, 3, 10, 10, 0.8, "#FF2A1A", 5);
    strip(-9, 1.5, 0, 0.6, 12, "#FF3A20", 4);
    strip(9, 2, 0, 0.5, 12, "#FFE9CC", 5);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(studio, 0.02).texture;
    this.scene.environmentIntensity = 0.4;
    pmrem.dispose();

    this.scene.add(new THREE.HemisphereLight("#C2CADC", "#2A1512", 0.7));
    const key = new THREE.DirectionalLight("#FFF0D8", 1.7);
    key.position.set(-0.6, 1, 0.45);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight("#FF4A30", 0.9);
    rim.position.set(0.8, 0.35, -0.7);
    this.scene.add(rim);
  }

  /** Sweeps a line (offset, height) → (offset, height) around the circuit. */
  private sweep(
    a: [number, number],
    b: [number, number],
    material: THREE.Material,
    colour?: (i: number, side: 0 | 1) => THREE.Color | null
  ) {
    const pos: number[] = [];
    const uv: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= SAMPLES; i++) {
      const p = this.pts[i % SAMPLES];
      const d = this.tan[i % SAMPLES];
      [a, b].forEach(([o, y], s) => {
        pos.push(p.x - d.z * o, y, p.z + d.x * o);
        uv.push(s, (i / SAMPLES) * this.length * 0.08);
        if (colour) {
          const c = colour(i % SAMPLES, s as 0 | 1);
          col.push(c?.r ?? 0, c?.g ?? 0, c?.b ?? 0);
        }
      });
      if (i < SAMPLES && !(colour && colour(i, 0) === null)) {
        const v = i * 2;
        idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    if (colour) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    return mesh;
  }

  private asphaltTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    const r = rng(7);
    ctx.fillStyle = "#3A3A40";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 26000; i++) {
      const v = 40 + r() * 46;
      ctx.fillStyle = `rgba(${v},${v},${v + 4},0.55)`;
      ctx.fillRect(r() * 512, r() * 512, 1.6, 2.6);
    }
    // Rubbered-in racing line
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0.2, "rgba(0,0,0,0)");
    g.addColorStop(0.4, "rgba(0,0,0,0.42)");
    g.addColorStop(0.6, "rgba(0,0,0,0.42)");
    g.addColorStop(0.8, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  private buildTrack() {
    const side = THREE.DoubleSide;
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(2400, 2400),
      new THREE.MeshStandardMaterial({ color: "#0B0D0B", roughness: 1, envMapIntensity: 0.2 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    this.scene.add(ground);

    const T = HALF_TRACK;
    this.sweep([-T - 5, -0.03], [T + 5, -0.03],
      new THREE.MeshStandardMaterial({ color: "#17171A", roughness: 0.95, side }));
    this.sweep([-T, 0], [T, 0],
      new THREE.MeshStandardMaterial({ map: this.asphaltTexture(), roughness: 0.82, metalness: 0, side }));

    const white = new THREE.MeshBasicMaterial({ color: "#CFCBC2", side });
    this.sweep([-T, 0.012], [-T + 0.22, 0.012], white);
    this.sweep([T - 0.22, 0.012], [T, 0.012], white);

    // Kerbs only where the road bends
    const red = new THREE.Color("#D4141B");
    const chalk = new THREE.Color("#B4B0A7");
    const kerb = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side });
    const stripe = (i: number) =>
      Math.abs(this.bend[i]) > 0.07 ? (Math.floor(i / 3) % 2 ? red : chalk) : null;
    this.sweep([-T - 1.15, 0.05], [-T, 0.015], kerb, stripe);
    this.sweep([T, 0.015], [T + 1.15, 0.05], kerb, stripe);

    // Walls with a line of light along the top
    const wall = new THREE.MeshStandardMaterial({ color: "#1B1B20", roughness: 0.7, side });
    const line = new THREE.MeshBasicMaterial({ color: new THREE.Color("#E10600").multiplyScalar(1.7), side });
    for (const s of [-1, 1]) {
      const o = s * (T + 5);
      this.sweep([o, 0], [o, 1.05], wall);
      this.sweep([o, 1.05], [o, 1.13], line);
    }
  }

  private buildTrackside() {
    const glow = glowTexture();
    const lampsEvery = 34;
    const count = Math.floor(this.length / lampsEvery);
    const pole = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.22, 13, 0.22),
      new THREE.MeshStandardMaterial({ color: "#26262B", roughness: 0.6 }),
      count
    );
    const head = new THREE.InstancedMesh(
      new THREE.BoxGeometry(2.6, 0.22, 0.7),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF3DF").multiplyScalar(3) }),
      count
    );
    const pool = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(25, 25),
      new THREE.MeshBasicMaterial({
        map: glow, color: "#FFE3BC", transparent: true, opacity: 0.17,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }),
      count
    );
    const m = new THREE.Object3D();
    const flares: number[] = [];
    for (let i = 0; i < count; i++) {
      const { pos, dir } = this.sample(i * lampsEvery);
      const s = i % 2 ? 1 : -1;
      const at = (o: number, y: number) => new THREE.Vector3(pos.x - dir.z * o, y, pos.z + dir.x * o);
      m.rotation.set(0, Math.atan2(-dir.x, -dir.z), 0);
      m.position.copy(at(s * (HALF_TRACK + 6.6), 6.5));
      m.updateMatrix();
      pole.setMatrixAt(i, m.matrix);
      const h = at(s * (HALF_TRACK + 5.4), 13);
      m.position.copy(h);
      m.updateMatrix();
      head.setMatrixAt(i, m.matrix);
      flares.push(h.x, h.y, h.z);
      m.rotation.set(-Math.PI / 2, 0, 0);
      m.position.copy(at(s * 2.4, 0.03));
      m.updateMatrix();
      pool.setMatrixAt(i, m.matrix);
    }
    [pole, head, pool].forEach((x) => {
      x.frustumCulled = false;
      this.scene.add(x);
    });
    this.addPoints(flares, null, 9, 0.5, glow, true);

    // Grandstands along the main straight, full of phone lights
    const r = rng(42);
    const stand = new THREE.MeshStandardMaterial({ color: "#141418", roughness: 0.9 });
    const people: number[] = [];
    const tint: number[] = [];
    for (const s of [-1, 1]) {
      for (let row = 0; row < 9; row++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.1, 190), stand);
        b.position.set(s * (17 + row * 2.2), 0.9 + row * 1.1, -45);
        this.scene.add(b);
        for (let k = 0; k < (this.compact ? 90 : 210); k++) {
          people.push(s * (17 + row * 2.2 + (r() - 0.5) * 1.6), 1.9 + row * 1.1 + r() * 0.5, 48 - r() * 186);
          const warm = r();
          const dim = 0.25 + r() * 0.75;
          tint.push(dim, dim * (warm > 0.72 ? 0.2 : 0.82), dim * (warm > 0.72 ? 0.14 : 0.62));
        }
      }
      const roof = new THREE.Mesh(new THREE.BoxGeometry(23, 0.4, 192), stand);
      roof.position.set(s * 28, 17, -45);
      roof.rotation.z = s * 0.09;
      this.scene.add(roof);
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.16, 192),
        new THREE.MeshBasicMaterial({ color: new THREE.Color("#FFF0DA").multiplyScalar(2.4) })
      );
      edge.position.set(s * 16.5, 15.9, -45);
      this.scene.add(edge);
    }
    this.addPoints(people, tint, 0.42, 1, glow, true);

    // The city beyond
    const city: number[] = [];
    const cityTint: number[] = [];
    for (let i = 0; i < 1300; i++) {
      const a = r() * Math.PI * 2;
      const d = 520 + r() * 330;
      const tower = Math.floor(a * 26) % 5 === 0 ? 92 : 24;
      city.push(-160 + Math.cos(a) * d, 2 + r() ** 1.6 * tower, -50 + Math.sin(a) * d);
      const v = 0.3 + r() * 0.7;
      const isRed = r() > 0.86;
      cityTint.push(v, v * (isRed ? 0.12 : 0.76), v * (isRed ? 0.1 : 0.5));
    }
    this.addPoints(city, cityTint, 4.6, 0.85, glow, false);
  }

  private addPoints(
    pos: number[], col: number[] | null, size: number, opacity: number,
    map: THREE.Texture, fog: boolean
  ) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    if (col) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    const points = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        size, map, opacity, fog, transparent: true, vertexColors: !!col,
        color: col ? "#FFFFFF" : "#FFE9C8",
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    points.frustumCulled = false;
    this.scene.add(points);
  }

  private buildGantry() {
    const { pos, dir } = this.sample(this.startAt + 19);
    const g = new THREE.Group();
    g.position.copy(pos);
    g.rotation.y = Math.atan2(-dir.x, -dir.z);
    const steel = new THREE.MeshStandardMaterial({ color: "#1D1D22", metalness: 0.6, roughness: 0.45 });
    const glow = glowTexture();
    const part = (w: number, h: number, d: number, x: number, y: number, z = 0) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), steel);
      mesh.position.set(x, y, z);
      g.add(mesh);
    };
    for (const s of [-1, 1]) part(0.5, 8.4, 0.5, s * 8.2, 4.2);
    part(17, 0.9, 0.7, 0, 8.2);
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.55;
      part(1.15, 2.3, 0.4, x, 6.55, 0.2);
      const lamp = new THREE.MeshBasicMaterial({ color: "#110404" });
      this.lamps.push(lamp);
      for (const y of [6.05, 7.05]) {
        const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 28), lamp);
        disc.position.set(x, y, 0.42);
        g.add(disc);
      }
      const halo = new THREE.SpriteMaterial({
        map: glow, color: "#FF1A08", opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      this.gantryGlow.push(halo);
      const sprite = new THREE.Sprite(halo);
      sprite.scale.set(4.4, 5.2, 1);
      sprite.position.set(x, 6.55, 0.6);
      g.add(sprite);
    }
    this.scene.add(g);

    // Chequered line
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 32;
    const ctx = c.getContext("2d")!;
    for (let x = 0; x < 16; x++)
      for (let y = 0; y < 2; y++) {
        ctx.fillStyle = (x + y) % 2 ? "#B4B0A7" : "#0C0C0E";
        ctx.fillRect(x * 16, y * 16, 16, 16);
      }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const flag = new THREE.Mesh(
      new THREE.PlaneGeometry(HALF_TRACK * 2, 1.65),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 })
    );
    const line = this.sample(this.startAt + 5.5);
    flag.rotation.set(-Math.PI / 2, 0, 0);
    flag.position.set(line.pos.x, 0.02, line.pos.z);
    this.scene.add(flag);
  }

  /** Bodywork reflects the studio lights far more than the road does. */
  private polish(cars: Car[]) {
    const done = new Set<THREE.Material>(); // parts share materials
    cars.forEach((car) =>
      car.group.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (!(m instanceof THREE.MeshStandardMaterial) || done.has(m)) return;
        done.add(m);
        m.envMap = this.scene.environment;
        m.envMapIntensity *= 1.15;
      })
    );
  }

  private addShadow(group: THREE.Group) {
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.1, 6.8),
      new THREE.MeshBasicMaterial({
        map: this.shadowMap(), transparent: true, opacity: 0.85, depthWrite: false, color: "#000000",
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.035;
    group.add(shadow);
  }

  private shadowTex: THREE.CanvasTexture | null = null;
  private shadowMap() {
    return (this.shadowTex ??= glowTexture());
  }
}
