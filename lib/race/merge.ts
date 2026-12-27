import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Joins the meshes directly inside each group that share a material into one,
 * so a car or a room costs a handful of draw calls instead of hundreds.
 * Groups stay separate, and so can still be moved on their own.
 */
export function mergeByMaterial(root: THREE.Object3D) {
  const groups: THREE.Object3D[] = [];
  root.traverse((o) => {
    if (!(o as THREE.Mesh).isMesh) groups.push(o);
  });
  groups.forEach((group) => {
    const sets = new Map<THREE.Material, THREE.Mesh[]>();
    group.children.forEach((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || mesh.children.length || Array.isArray(mesh.material)) return;
      if (mesh.material.transparent) return; // these rely on their draw order
      sets.set(mesh.material, [...(sets.get(mesh.material) ?? []), mesh]);
    });
    sets.forEach((meshes, material) => {
      if (meshes.length < 2) return;
      const baked = meshes.map((mesh) => {
        mesh.updateMatrix();
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        Object.keys(g.attributes).forEach((k) => k !== "position" && k !== "normal" && g.deleteAttribute(k));
        return g.applyMatrix4(mesh.matrix);
      });
      const joined = mergeGeometries(baked);
      baked.forEach((g) => g.dispose());
      if (!joined) return;
      new Set(meshes.map((m) => m.geometry)).forEach((g) => g.dispose());
      group.remove(...meshes);
      group.add(new THREE.Mesh(joined, material));
    });
  });
}
