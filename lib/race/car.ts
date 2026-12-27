import * as THREE from "three";
import { mergeByMaterial } from "./merge";

/* The car is built from code: lofted bodywork plus a handful of primitives.
 * Local axes: -z forward, +x right, +y up. Units are metres. */

interface Section {
  z: number;
  x?: number;
  y: number;
  /** half width */
  w: number;
  /** half height */
  h: number;
}

/**
 * Skins a smooth shell over a run of superellipse cross-sections. `from` and
 * `to` keep only that stretch, shaded as if the whole shell were still there,
 * so panels that come off the car leave no visible seam when they're on it.
 */
function loft(
  sections: Section[],
  power = 2.7,
  ring = 20,
  from = 0,
  to = sections.length - 1
): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const fold = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / power);
  sections.forEach(({ z, x = 0, y, w, h }) => {
    for (let i = 0; i < ring; i++) {
      const a = (i / ring) * Math.PI * 2;
      pos.push(x + fold(Math.cos(a)) * w, y + fold(Math.sin(a)) * h, z);
    }
  });
  const skin = (start: number, end: number) => {
    idx.length = 0;
    for (let s = start; s < end; s++) {
      for (let i = 0; i < ring; i++) {
        const a = s * ring + i;
        const b = s * ring + ((i + 1) % ring);
        idx.push(a, b, a + ring, b, b + ring, a + ring);
      }
    }
    const first = start * ring;
    const last = end * ring;
    for (let i = 1; i < ring - 1; i++) {
      idx.push(first, first + i + 1, first + i);
      idx.push(last, last + i, last + i + 1);
    }
  };
  skin(0, sections.length - 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  if (from > 0 || to < sections.length - 1) {
    skin(from, to);
    g.setIndex(idx);
  }
  return g;
}

export interface Livery {
  body: string;
  trim: string;
  helmet: string;
  name?: string;
}

/** The pieces that come off in the garage. */
export type CarPart = "front" | "cover" | "cockpit" | "rear";

export interface Car {
  group: THREE.Group;
  parts: Record<CarPart, THREE.Group>;
  /** Only on a detailed car. Drawn slim so it fits under the cover. */
  engine: THREE.Group;
  wheels: THREE.Object3D[];
  rainLight: THREE.MeshBasicMaterial;
}

function nameTexture(name: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 200;
  const ctx = c.getContext("2d")!;
  const family = getComputedStyle(document.documentElement)
    .getPropertyValue("--font-barlow-condensed")
    .trim();
  ctx.fillStyle = "#C8141E";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "#F0EDE6";
  ctx.font = `800 190px ${family || "sans-serif"}, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name, c.width / 2, c.height / 2 + 12, c.width - 60);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** `detail` adds what's under the bodywork; the race never sees it. */
export function buildCar(livery: Livery, detail = false): Car {
  const group = new THREE.Group();
  const part = (name: CarPart) => {
    const g = new THREE.Group();
    g.name = name;
    group.add(g);
    return g;
  };
  const parts = { front: part("front"), cover: part("cover"), cockpit: part("cockpit"), rear: part("rear") };
  const paint = new THREE.MeshStandardMaterial({
    color: livery.body,
    metalness: 0.55,
    roughness: 0.26,
    envMapIntensity: 1.5,
  });
  const trim = new THREE.MeshStandardMaterial({
    color: livery.trim,
    metalness: 0.5,
    roughness: 0.35,
    envMapIntensity: 1.2,
  });
  const carbon = new THREE.MeshStandardMaterial({ color: "#101013", metalness: 0.4, roughness: 0.5 });
  const rubber = new THREE.MeshStandardMaterial({ color: "#0B0B0C", roughness: 0.85 });
  const soft = new THREE.MeshBasicMaterial({ color: "#D3121A" });

  const add = (
    g: THREE.BufferGeometry,
    m: THREE.Material,
    p: [number, number, number] = [0, 0, 0],
    r: [number, number, number] = [0, 0, 0],
    to: THREE.Group = group
  ) => {
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...p);
    mesh.rotation.set(...r);
    to.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  // Nose, monocoque, airbox and engine cover in one skin, cut into panels
  const spine: Section[] = [
    { z: -2.78, y: 0.2, w: 0.07, h: 0.035 },
    { z: -2.6, y: 0.23, w: 0.11, h: 0.06 },
    { z: -2.1, y: 0.31, w: 0.15, h: 0.1 },
    { z: -1.5, y: 0.41, w: 0.21, h: 0.15 },
    { z: -0.9, y: 0.48, w: 0.29, h: 0.2 },
    { z: -0.4, y: 0.5, w: 0.35, h: 0.22 },
    { z: 0.3, y: 0.5, w: 0.37, h: 0.24 },
    { z: 0.42, y: 0.6, w: 0.3, h: 0.38 },
    { z: 0.75, y: 0.62, w: 0.27, h: 0.4 },
    { z: 1.3, y: 0.56, w: 0.21, h: 0.34 },
    { z: 1.9, y: 0.46, w: 0.13, h: 0.22 },
    { z: 2.4, y: 0.38, w: 0.07, h: 0.1 },
  ];
  const panel = (from: number, to: number, on?: THREE.Group) =>
    add(loft(spine, 2.7, 20, from, to), paint, undefined, undefined, on);
  panel(0, 3, parts.front);
  panel(3, 7);
  panel(7, 10, parts.cover);
  panel(10, 11, parts.rear);

  for (const s of [-1, 1]) {
    // Sidepods: undercut at the front, swept to the gearbox
    add(
      loft(
        [
          { z: -0.42, x: s * 0.58, y: 0.5, w: 0.2, h: 0.1 },
          { z: -0.25, x: s * 0.59, y: 0.46, w: 0.24, h: 0.16 },
          { z: 0.4, x: s * 0.57, y: 0.42, w: 0.25, h: 0.19 },
          { z: 1.1, x: s * 0.45, y: 0.35, w: 0.2, h: 0.15 },
          { z: 1.75, x: s * 0.27, y: 0.27, w: 0.1, h: 0.08 },
        ],
        3.2
      ),
      paint
    );
    add(box(0.33, 0.11, 0.03), carbon, [s * 0.58, 0.5, -0.43]);
    add(box(0.012, 0.03, 1.5), trim, [s * 0.825, 0.44, 0.3], [0, s * 0.05, 0]);

    // Front wing furniture
    add(box(0.025, 0.2, 0.56), trim, [s * 0.95, 0.17, -2.68], [0, s * -0.08, 0], parts.front);
    // Rear wing endplates
    add(box(0.025, 0.56, 0.6), paint, [s * 0.5, 0.78, 2.4], undefined, parts.rear);
    add(box(0.028, 0.05, 0.6), trim, [s * 0.5, 1.05, 2.4], undefined, parts.rear);

    // Mirrors
    add(box(0.16, 0.07, 0.05), paint, [s * 0.52, 0.76, -0.55]);
    add(box(0.16, 0.012, 0.03), carbon, [s * 0.4, 0.72, -0.53]);

    // Suspension arms
    for (const [z, y, zi] of [
      [-1.75, 0.42, -1.45],
      [-1.75, 0.28, -1.95],
      [-1.75, 0.42, -2.0],
      [1.65, 0.42, 1.3],
      [1.65, 0.28, 1.95],
    ]) {
      const a = new THREE.Vector3(s * 0.75, y, z);
      const b = new THREE.Vector3(s * 0.12, y + 0.04, zi);
      const arm = add(new THREE.CylinderGeometry(0.014, 0.014, a.distanceTo(b), 6), carbon, undefined, undefined, z > 0 ? parts.rear : group);
      arm.position.copy(a).add(b).multiplyScalar(0.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    }
  }

  // Floor
  const floor = new THREE.Shape();
  floor.moveTo(-0.3, 1.0);
  floor.lineTo(0.3, 1.0);
  floor.lineTo(0.78, 0.45);
  floor.lineTo(0.8, -1.2);
  floor.lineTo(0.5, -2.15);
  floor.lineTo(-0.5, -2.15);
  floor.lineTo(-0.8, -1.2);
  floor.lineTo(-0.78, 0.45);
  add(new THREE.ExtrudeGeometry(floor, { depth: 0.04, bevelEnabled: false }), carbon, [0, 0.12, 0], [-Math.PI / 2, 0, 0]);

  // Front wing
  add(box(1.9, 0.022, 0.3), carbon, [0, 0.11, -2.8], undefined, parts.front);
  add(box(1.86, 0.018, 0.17), paint, [0, 0.17, -2.62], [0.32, 0, 0], parts.front);
  add(box(1.82, 0.018, 0.14), trim, [0, 0.235, -2.5], [0.52, 0, 0], parts.front);

  // Rear wing
  add(box(0.98, 0.03, 0.3), carbon, [0, 0.86, 2.38], [0.16, 0, 0], parts.rear);
  add(box(0.98, 0.025, 0.24), paint, [0, 0.98, 2.58], [0.75, 0, 0], parts.rear);
  add(box(0.05, 0.5, 0.18), carbon, [0, 0.62, 2.3], undefined, parts.rear);
  add(box(0.8, 0.02, 0.18), carbon, [0, 0.46, 2.4], [0.2, 0, 0], parts.rear);
  if (livery.name) {
    add(
      new THREE.PlaneGeometry(0.94, 0.19),
      new THREE.MeshBasicMaterial({ map: nameTexture(livery.name), toneMapped: false }),
      [0, 0.985, 2.7],
      [-0.12, 0, 0],
      parts.rear
    );
  }

  // Cockpit, driver, halo
  add(new THREE.SphereGeometry(1, 20, 12), carbon, [0, 0.68, -0.02]).scale.set(0.25, 0.09, 0.44);
  add(
    new THREE.SphereGeometry(0.15, 20, 16),
    new THREE.MeshStandardMaterial({ color: livery.helmet, metalness: 0.2, roughness: 0.25 }),
    [0, 0.82, 0.1]
  );
  add(box(0.24, 0.06, 0.05), carbon, [0, 0.83, -0.035]);
  const halo = new THREE.CatmullRomCurve3(
    [
      [-0.3, 0.76, 0.35],
      [-0.31, 0.92, 0.05],
      [-0.2, 0.97, -0.35],
      [0, 0.98, -0.48],
      [0.2, 0.97, -0.35],
      [0.31, 0.92, 0.05],
      [0.3, 0.76, 0.35],
    ].map((p) => new THREE.Vector3(...(p as [number, number, number])))
  );
  add(new THREE.TubeGeometry(halo, 36, 0.028, 8), detail ? trim : carbon, undefined, undefined, parts.cockpit);
  add(new THREE.CylinderGeometry(0.022, 0.03, 0.34, 8), carbon, [0, 0.83, -0.57], [-0.55, 0, 0], parts.cockpit);

  // Rain light
  const rainLight = new THREE.MeshBasicMaterial({ color: "#FF1408", toneMapped: false });
  add(box(0.09, 0.16, 0.03), rainLight, [0, 0.3, 2.5], undefined, parts.rear);

  // Wheels
  const wheels: THREE.Object3D[] = [];
  const rim = new THREE.MeshStandardMaterial({ color: "#2A2A2E", metalness: 0.9, roughness: 0.3 });
  for (const [x, z, w] of [
    [-0.84, -1.75, 0.32],
    [0.84, -1.75, 0.32],
    [-0.8, 1.65, 0.42],
    [0.8, 1.65, 0.42],
  ]) {
    const wheel = new THREE.Group();
    const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, w, 32), rubber);
    tyre.rotation.z = Math.PI / 2;
    const out = Math.sign(x) * (w / 2 + 0.002);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), rim);
    disc.position.x = out;
    disc.rotation.y = (Math.sign(x) * Math.PI) / 2;
    const band = new THREE.Mesh(new THREE.RingGeometry(0.262, 0.292, 40, 1, 0.3, 2.5), soft);
    band.position.x = out;
    band.rotation.y = (Math.sign(x) * Math.PI) / 2;
    const band2 = band.clone();
    band2.rotation.z = Math.PI;
    wheel.add(tyre, disc, band, band2);
    wheel.position.set(x, 0.36, z);
    (z > 0 ? parts.rear : group).add(wheel);
    wheels.push(wheel);
  }

  const engine = new THREE.Group();
  engine.name = "engine";
  if (detail) {
    group.add(engine);
    addInternals(parts, engine, add, { carbon, trim });
  }

  mergeByMaterial(group);
  return { group, parts, engine, wheels, rainLight };
}

type Add = (
  g: THREE.BufferGeometry,
  m: THREE.Material,
  p?: [number, number, number],
  r?: [number, number, number],
  to?: THREE.Group
) => THREE.Mesh;

/** Engine, gearbox, steering wheel and the bulkheads behind each panel. */
function addInternals(
  parts: Record<CarPart, THREE.Group>,
  engine: THREE.Group,
  add: Add,
  { carbon, trim }: { carbon: THREE.Material; trim: THREE.Material }
) {
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const rod = (r: number, l: number, sides = 20) => new THREE.CylinderGeometry(r, r, l, sides);
  const alloy = new THREE.MeshStandardMaterial({ color: "#8D9198", metalness: 0.85, roughness: 0.34 });
  const block = new THREE.MeshStandardMaterial({ color: "#3A3C42", metalness: 0.7, roughness: 0.45 });
  const flat = Math.PI / 2;

  // Power unit: V6 block, two heads, plenum, exhausts and turbo
  add(box(0.34, 0.26, 0.8), block, [0, 0.42, 0.92], undefined, engine);
  add(box(0.18, 0.1, 0.74), carbon, [0, 0.79, 0.9], undefined, engine);
  for (const s of [-1, 1]) {
    add(box(0.15, 0.2, 0.76), alloy, [s * 0.14, 0.61, 0.92], [0, 0, s * -0.62], engine);
    for (const z of [0.66, 0.92, 1.18]) {
      add(rod(0.035, 0.07), trim, [s * 0.215, 0.7, z], [0, 0, s * -0.62], engine);
      const pipe = new THREE.CatmullRomCurve3([
        new THREE.Vector3(s * 0.2, 0.55, z),
        new THREE.Vector3(s * 0.31, 0.5, z + 0.07),
        new THREE.Vector3(s * 0.27, 0.48, z + 0.24),
        new THREE.Vector3(s * 0.1, 0.55, 1.5),
      ]);
      add(new THREE.TubeGeometry(pipe, 18, 0.026, 8), trim, undefined, undefined, engine);
    }
  }
  add(rod(0.13, 0.14, 28), alloy, [0, 0.6, 1.48], [flat, 0, 0], engine);
  add(rod(0.07, 0.24), trim, [0, 0.6, 1.5], [flat, 0, 0], engine);

  // Gearbox, leaves with the rear wing
  add(box(0.24, 0.26, 0.5), alloy, [0, 0.34, 1.62], undefined, parts.rear);
  add(box(0.18, 0.2, 0.34), block, [0, 0.35, 2.0], undefined, parts.rear);
  add(rod(0.16, 0.05, 28), trim, [0, 0.36, 1.35], [flat, 0, 0], parts.rear);
  for (const z of [1.5, 1.62, 1.74]) add(box(0.27, 0.29, 0.02), block, [0, 0.34, z], undefined, parts.rear);
  add(rod(0.03, 1.2), alloy, [0, 0.36, 1.65], [0, 0, flat], parts.rear);

  // Steering wheel, lifts out with the halo
  add(box(0.27, 0.13, 0.025), carbon, [0, 0.8, -0.26], [-0.35, 0, 0], parts.cockpit);
  for (const s of [-1, 1]) add(box(0.04, 0.16, 0.04), trim, [s * 0.14, 0.795, -0.26], [-0.35, 0, 0], parts.cockpit);
  add(box(0.13, 0.06, 0.005), new THREE.MeshBasicMaterial({ color: "#FFC24A", toneMapped: false }), [0, 0.81, -0.245], [-0.35, 0, 0], parts.cockpit);

  // Carbon bulkheads, so no panel looks solid where it was cut
  const bulkhead = (z: number, y: number, w: number, h: number, to?: THREE.Group) =>
    add(loft([{ z: z - 0.006, y, w, h }, { z: z + 0.006, y, w, h }]), carbon, undefined, undefined, to);
  bulkhead(-1.5, 0.41, 0.2, 0.14, parts.front);
  bulkhead(-1.5, 0.41, 0.2, 0.14);
  bulkhead(0.42, 0.6, 0.29, 0.37);
  bulkhead(0.42, 0.6, 0.29, 0.37, parts.cover);
}
