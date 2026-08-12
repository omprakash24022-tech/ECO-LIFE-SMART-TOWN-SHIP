/**
 * Architectural component library for the EcoLife masterplan.
 * Every building is assembled from merged box geometry so a detailed
 * facade (slabs, balconies, parapets, cores, canopies) costs only a
 * couple of draw calls instead of hundreds of meshes.
 */
import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ---------------------------------------------------------------- */
/* geometry helpers                                                  */
/* ---------------------------------------------------------------- */

export type B = { p: [number, number, number]; s: [number, number, number]; r?: number };

const geoCache = new Map<string, THREE.BufferGeometry>();

/** Merge a list of boxes into one cached BufferGeometry. */
export function boxesGeo(key: string, build: () => B[]): THREE.BufferGeometry {
  const hit = geoCache.get(key);
  if (hit) return hit;
  const parts = build().map((b) => {
    const g = new THREE.BoxGeometry(b.s[0], b.s[1], b.s[2]);
    if (b.r) g.rotateY(b.r);
    g.translate(b.p[0], b.p[1], b.p[2]);
    return g;
  });
  const merged = mergeGeometries(parts, false) ?? new THREE.BufferGeometry();
  parts.forEach((p) => p.dispose());
  merged.computeVertexNormals();
  geoCache.set(key, merged);
  return merged;
}

const matCache = new Map<string, THREE.Material>();
function mat(key: string, make: () => THREE.Material) {
  const hit = matCache.get(key);
  if (hit) return hit;
  const m = make();
  matCache.set(key, m);
  return m;
}

export function concreteMat(color: string) {
  return mat(`c-${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.04 }));
}
export function metalMat(color: string) {
  return mat(`m-${color}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.7 }));
}
export function glassMat(night: boolean, tint = "#8fc4de") {
  return mat(`g-${tint}-${night}`, () =>
    new THREE.MeshStandardMaterial({
      color: night ? "#ffdca6" : tint,
      emissive: new THREE.Color(night ? "#ffc272" : "#0a1520"),
      emissiveIntensity: night ? 1.15 : 0.05,
      roughness: 0.14,
      metalness: 0.62,
    }),
  );
}
export function solarMat(night: boolean) {
  return mat(`solar-${night}`, () =>
    new THREE.MeshStandardMaterial({
      color: "#122c58",
      emissive: new THREE.Color(night ? "#0d2350" : "#061428"),
      emissiveIntensity: night ? 0.45 : 0.18,
      roughness: 0.16,
      metalness: 0.82,
      side: THREE.DoubleSide,
    }),
  );
}
export function padMat(color: string, opacity = 1) {
  return mat(`p-${color}-${opacity}`, () =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.95,
      transparent: opacity < 1,
      opacity,
    }),
  );
}
export function waterMat(night: boolean) {
  return mat(`w-${night}`, () =>
    new THREE.MeshStandardMaterial({
      color: night ? "#123a5c" : "#2f86c9",
      emissive: new THREE.Color(night ? "#0a2137" : "#0b3d66"),
      emissiveIntensity: 0.3,
      roughness: 0.1,
      metalness: 0.8,
    }),
  );
}

/** Flat coloured pad (roads, plazas, lawns). */
export function Pad({
  x,
  z,
  w,
  d,
  color,
  y = 0.06,
  opacity = 1,
  rot = 0,
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
  y?: number;
  opacity?: number;
  rot?: number;
}) {
  return (
    <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, rot]} receiveShadow material={padMat(color, opacity)}>
      <planeGeometry args={[w, d]} />
    </mesh>
  );
}

/* ---------------------------------------------------------------- */
/* RESIDENTIAL — high-rise tower                                     */
/* ---------------------------------------------------------------- */

function towerShell(w: number, d: number, floors: number, fh: number): B[] {
  const h = floors * fh;
  const out: B[] = [
    // podium / lobby
    { p: [0, 2.4, 0], s: [w + 7, 4.8, d + 7] },
    // main shaft
    { p: [0, 4.8 + h / 2, 0], s: [w, h, d] },
  ];
  // floor slabs read as horizontal banding
  for (let i = 1; i <= floors; i++) out.push({ p: [0, 4.8 + i * fh, 0], s: [w + 1.9, 0.55, d + 1.9] });
  // balconies on the long faces
  for (let i = 1; i < floors; i++) {
    const y = 4.8 + i * fh + fh * 0.42;
    const bz = d / 2 + 1.3;
    for (const sx of [-1, 1]) {
      out.push({ p: [sx * w * 0.26, y, bz], s: [w * 0.36, 1.15, 2.6] });
      out.push({ p: [sx * w * 0.26, y, -bz], s: [w * 0.36, 1.15, 2.6] });
    }
  }
  // vertical circulation fin
  out.push({ p: [w / 2 + 1.2, 4.8 + h / 2, 0], s: [2.4, h, d * 0.32] });
  // parapet + roof plant
  out.push({ p: [0, 4.8 + h + 1, 0], s: [w + 2.2, 2, d + 2.2] });
  out.push({ p: [-w * 0.22, 4.8 + h + 3.6, 0], s: [w * 0.3, 5.2, d * 0.34] });
  out.push({ p: [w * 0.25, 4.8 + h + 2.6, d * 0.2], s: [4, 3.2, 4] });
  return out;
}

function towerGlass(w: number, d: number, floors: number, fh: number): B[] {
  const out: B[] = [{ p: [0, 2.6, 0], s: [w + 7.15, 3, d + 7.15] }];
  for (let i = 0; i < floors; i++) {
    out.push({ p: [0, 4.8 + i * fh + fh * 0.55, 0], s: [w + 0.15, fh * 0.6, d + 0.15] });
  }
  return out;
}

export function Tower({
  x,
  z,
  w = 22,
  d = 17,
  floors = 12,
  rot = 0,
  night,
  solar = true,
  color = "#e9dcc6",
  tint = "#8fc4de",
}: {
  x: number;
  z: number;
  w?: number;
  d?: number;
  floors?: number;
  rot?: number;
  night: boolean;
  solar?: boolean;
  color?: string;
  tint?: string;
}) {
  const fh = 3.5;
  const shell = boxesGeo(`tw-${w}-${d}-${floors}`, () => towerShell(w, d, floors, fh));
  const glass = boxesGeo(`twg-${w}-${d}-${floors}`, () => towerGlass(w, d, floors, fh));
  const h = 4.8 + floors * fh;
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh geometry={shell} material={concreteMat(color)} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, tint)} />
      {solar && (
        <mesh position={[w * 0.12, h + 2.2, -d * 0.15]} rotation={[-Math.PI / 2 + 0.2, 0, 0]} material={solarMat(night)}>
          <planeGeometry args={[w * 0.62, d * 0.55]} />
        </mesh>
      )}
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* RESIDENTIAL — mid-rise block with rooftop garden                  */
/* ---------------------------------------------------------------- */

function midriseShell(w: number, d: number, floors: number, fh: number): B[] {
  const h = floors * fh;
  const out: B[] = [{ p: [0, h / 2, 0], s: [w, h, d] }];
  for (let i = 1; i <= floors; i++) out.push({ p: [0, i * fh, 0], s: [w + 1.6, 0.5, d + 1.6] });
  for (let i = 1; i < floors; i++) {
    const y = i * fh + fh * 0.4;
    const n = Math.max(2, Math.floor(w / 9));
    for (let k = 0; k < n; k++) {
      const px = -w / 2 + w / (n * 2) + (k * w) / n;
      out.push({ p: [px, y, d / 2 + 1.2], s: [w / n - 2.2, 1.05, 2.4] });
    }
  }
  // entrance canopy + stair core
  out.push({ p: [0, 3.1, d / 2 + 3.2], s: [10, 0.5, 6] });
  out.push({ p: [-w / 2 - 1.1, h / 2, 0], s: [2.2, h + 1.6, d * 0.4] });
  out.push({ p: [0, h + 0.8, 0], s: [w + 1.8, 1.6, d + 1.8] });
  return out;
}

export function MidRise({
  x,
  z,
  w = 34,
  d = 16,
  floors = 6,
  rot = 0,
  night,
  solar = true,
  garden = true,
  color = "#efe3cd",
}: {
  x: number;
  z: number;
  w?: number;
  d?: number;
  floors?: number;
  rot?: number;
  night: boolean;
  solar?: boolean;
  garden?: boolean;
  color?: string;
}) {
  const fh = 3.4;
  const shell = boxesGeo(`mr-${w}-${d}-${floors}`, () => midriseShell(w, d, floors, fh));
  const glass = boxesGeo(`mrg-${w}-${d}-${floors}`, () =>
    Array.from({ length: floors }, (_, i) => ({
      p: [0, i * fh + fh * 0.55, 0] as [number, number, number],
      s: [w + 0.14, fh * 0.55, d + 0.14] as [number, number, number],
    })),
  );
  const h = floors * fh;
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh geometry={shell} material={concreteMat(color)} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, "#9ccbe0")} />
      {garden && (
        <mesh position={[-w * 0.2, h + 1.7, 0]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#4f9c4f")}>
          <planeGeometry args={[w * 0.4, d * 0.6]} />
        </mesh>
      )}
      {solar && (
        <mesh position={[w * 0.22, h + 1.8, 0]} rotation={[-Math.PI / 2 + 0.22, 0, 0]} material={solarMat(night)}>
          <planeGeometry args={[w * 0.4, d * 0.6]} />
        </mesh>
      )}
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* RESIDENTIAL — villa / row house                                   */
/* ---------------------------------------------------------------- */

function villaShell(): B[] {
  return [
    { p: [0, 3.1, 0], s: [13, 6.2, 10] },
    { p: [4.4, 4.9, -1.2], s: [5.4, 3.6, 7.4] }, // upper set-back mass
    { p: [-7.2, 1.7, 1.4], s: [4.6, 3.4, 6.4] }, // garage
    { p: [-1.4, 6.6, 5.6], s: [8.6, 0.4, 3.2] }, // porch canopy
    { p: [-5.6, 3.2, 5.4], s: [0.5, 6.4, 0.5] },
    { p: [2.6, 3.2, 5.4], s: [0.5, 6.4, 0.5] },
    { p: [0, 6.45, 0], s: [13.6, 0.5, 10.6] }, // roof slab
    { p: [4.4, 6.9, -1.2], s: [5.8, 0.5, 7.8] },
  ];
}

export function Villa({
  x,
  z,
  rot = 0,
  night,
  color = "#f2e6d2",
  solar = true,
}: {
  x: number;
  z: number;
  rot?: number;
  night: boolean;
  color?: string;
  solar?: boolean;
}) {
  const shell = boxesGeo("villa", villaShell);
  const glass = boxesGeo("villa-g", () => [
    { p: [0, 2.2, 5.1], s: [7.6, 2.2, 0.4] },
    { p: [0, 5, 5.1], s: [9, 2, 0.4] },
    { p: [6.6, 2.4, 0], s: [0.4, 2.4, 6.4] },
    { p: [-6.6, 2.4, -1], s: [0.4, 2.4, 5.4] },
  ]);
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <Pad x={0} z={0.5} w={22} d={20} color="#6f9f5c" y={0.07} />
      <Pad x={-7.2} z={9} w={6} d={7} color="#5a5f66" y={0.08} />
      <mesh geometry={shell} material={concreteMat(color)} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, "#a9d4e6")} />
      {solar && (
        <mesh position={[-2.4, 6.9, 0]} rotation={[-Math.PI / 2 + 0.3, 0, 0]} material={solarMat(night)}>
          <planeGeometry args={[7.4, 5.4]} />
        </mesh>
      )}
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Landscape                                                         */
/* ---------------------------------------------------------------- */

export type TreeItem = { x: number; z: number; s?: number; kind?: 0 | 1 | 2 };

const TRUNK = new THREE.CylinderGeometry(0.4, 0.62, 4.6, 6);
TRUNK.translate(0, 2.3, 0);
const CANOPY_ROUND = new THREE.SphereGeometry(3.7, 8, 6);
CANOPY_ROUND.translate(0, 6.6, 0);
const CANOPY_CONE = new THREE.ConeGeometry(3.1, 9.5, 7);
CANOPY_CONE.translate(0, 8.4, 0);
const CANOPY_PALM = new THREE.ConeGeometry(4.4, 2.6, 6, 1, true);
CANOPY_PALM.rotateX(Math.PI);
CANOPY_PALM.translate(0, 7.4, 0);

/** Instanced tree groves: 3 species, 2 draw calls per grove. */
export function Grove({ items, night }: { items: TreeItem[]; night: boolean }) {
  const groups = useMemo(() => {
    const by: TreeItem[][] = [[], [], []];
    for (const it of items) by[it.kind ?? 0]!.push(it);
    return by;
  }, [items]);

  const trunkM = concreteMat("#6b4a2f");
  const leafM = [
    concreteMat(night ? "#1f4a2a" : "#2f7d3f"),
    concreteMat(night ? "#1a3f28" : "#276b38"),
    concreteMat(night ? "#234f2c" : "#3d8f49"),
  ];
  const canopies = [CANOPY_ROUND, CANOPY_CONE, CANOPY_PALM];

  return (
    <group>
      {groups.map((g, k) =>
        g.length === 0 ? null : (
          <group key={k}>
            <Instanced geo={TRUNK} material={trunkM} items={g} />
            <Instanced geo={canopies[k]!} material={leafM[k]!} items={g} />
          </group>
        ),
      )}
    </group>
  );
}

function Instanced({
  geo,
  material,
  items,
}: {
  geo: THREE.BufferGeometry;
  material: THREE.Material;
  items: { x: number; z: number; s?: number }[];
}) {
  const ref = useMemo(() => {
    const m = new THREE.InstancedMesh(geo, material, items.length);
    const o = new THREE.Object3D();
    items.forEach((it, i) => {
      const s = it.s ?? 1;
      o.position.set(it.x, 0, it.z);
      o.scale.set(s, s, s);
      o.rotation.y = (i % 7) * 0.6;
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.castShadow = false;
    return m;
  }, [geo, material, items]);
  return <primitive object={ref} />;
}

export function Shrub({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  return (
    <mesh position={[x, 0.8 * s, z]} scale={s} material={concreteMat("#3f8a48")}>
      <sphereGeometry args={[1.5, 7, 5]} />
    </mesh>
  );
}

/** Continuous clipped hedge. */
export function Hedge({
  x,
  z,
  w,
  d,
  h = 1.6,
  color = "#357a3c",
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  h?: number;
  color?: string;
}) {
  return (
    <mesh position={[x, h / 2, z]} material={concreteMat(color)}>
      <boxGeometry args={[w, h, d]} />
    </mesh>
  );
}

export function FlowerBed({ x, z, w = 14, d = 6 }: { x: number; z: number; w?: number; d?: number }) {
  return (
    <group>
      <Pad x={x} z={z} w={w} d={d} color="#7ea85f" y={0.09} />
      <Pad x={x} z={z} w={w - 3} d={d - 2} color="#c86a8f" y={0.1} />
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Street furniture                                                  */
/* ---------------------------------------------------------------- */

export function Lamp({ x, z, rot = 0, night, twin = true }: { x: number; z: number; rot?: number; night: boolean; twin?: boolean }) {
  const geo = boxesGeo(`lamp-${twin}`, () => {
    const o: B[] = [
      { p: [0, 5.5, 0], s: [0.55, 11, 0.55] },
      { p: [1.9, 10.9, 0], s: [4, 0.4, 0.4] },
    ];
    if (twin) o.push({ p: [-1.9, 10.9, 0], s: [4, 0.4, 0.4] });
    o.push({ p: [0, 11.6, 0], s: [1.8, 1.2, 1.4] });
    return o;
  });
  const lampGeo = boxesGeo(`lampheads-${twin}`, () =>
    (twin ? [3.8, -3.8] : [3.8]).map((dx) => ({ p: [dx, 10.6, 0] as [number, number, number], s: [2.4, 0.5, 1.2] as [number, number, number] })),
  );
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh geometry={geo} material={metalMat("#9aa3ab")} />
      <mesh
        geometry={lampGeo}
        material={mat(`lamphead-${night}`, () =>
          new THREE.MeshStandardMaterial({
            color: night ? "#fff3cd" : "#cfd6dc",
            emissive: new THREE.Color(night ? "#ffe6a8" : "#000000"),
            emissiveIntensity: night ? 2.6 : 0,
          }),
        )}
      />
    </group>
  );
}

export function Bench({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  const geo = boxesGeo("bench", () => [
    { p: [0, 0.75, 0], s: [5, 0.3, 1.5] },
    { p: [0, 1.5, -0.7], s: [5, 1.4, 0.25] },
    { p: [-2, 0.35, 0], s: [0.3, 0.8, 1.4] },
    { p: [2, 0.35, 0], s: [0.3, 0.8, 1.4] },
  ]);
  return <mesh geometry={geo} position={[x, 0, z]} rotation={[0, rot, 0]} material={concreteMat("#8a6a45")} />;
}

export function TrafficSignal({ x, z, rot = 0, night }: { x: number; z: number; rot?: number; night: boolean }) {
  const geo = boxesGeo("signal", () => [
    { p: [0, 4.5, 0], s: [0.5, 9, 0.5] },
    { p: [2.6, 8.6, 0], s: [5.4, 0.4, 0.4] },
    { p: [5, 8, 0], s: [1.2, 3.2, 1] },
  ]);
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh geometry={geo} material={metalMat("#4f565d")} />
      <mesh position={[5, 9, 0.6]} material={mat(`sig-${night}`, () => new THREE.MeshStandardMaterial({ color: "#4ade80", emissive: new THREE.Color("#22c55e"), emissiveIntensity: night ? 2.4 : 1 }))}>
        <sphereGeometry args={[0.45, 8, 8]} />
      </mesh>
    </group>
  );
}

export function Fence({ x, z, w, d, night }: { x: number; z: number; w: number; d: number; night?: boolean }) {
  const geo = useMemo(() => {
    const parts: B[] = [];
    const step = 12;
    for (let px = -w / 2; px <= w / 2; px += step) {
      parts.push({ p: [px, 1.6, -d / 2], s: [0.4, 3.2, 0.4] });
      parts.push({ p: [px, 1.6, d / 2], s: [0.4, 3.2, 0.4] });
    }
    for (let pz = -d / 2; pz <= d / 2; pz += step) {
      parts.push({ p: [-w / 2, 1.6, pz], s: [0.4, 3.2, 0.4] });
      parts.push({ p: [w / 2, 1.6, pz], s: [0.4, 3.2, 0.4] });
    }
    for (const y of [1.2, 2.6]) {
      parts.push({ p: [0, y, -d / 2], s: [w, 0.15, 0.15] });
      parts.push({ p: [0, y, d / 2], s: [w, 0.15, 0.15] });
      parts.push({ p: [-w / 2, y, 0], s: [0.15, 0.15, d] });
      parts.push({ p: [w / 2, y, 0], s: [0.15, 0.15, d] });
    }
    return boxesGeo(`fence-${w}-${d}`, () => parts);
  }, [w, d]);
  void night;
  return <mesh geometry={geo} position={[x, 0, z]} material={metalMat("#8f979e")} />;
}

/* ---------------------------------------------------------------- */
/* Parking bays                                                      */
/* ---------------------------------------------------------------- */

export function Parking({
  x,
  z,
  cols = 10,
  rows = 2,
  rot = 0,
}: {
  x: number;
  z: number;
  cols?: number;
  rows?: number;
  rot?: number;
}) {
  const w = cols * 5.2;
  const d = rows * 12;
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <Pad x={0} z={0} w={w + 8} d={d + 10} color="#4a5058" y={0.1} />
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols + 1 }).map((_, c) => (
          <Pad
            key={`${r}-${c}`}
            x={-w / 2 + c * 5.2}
            z={-d / 2 + r * 12 + 5.6}
            w={0.5}
            d={10.5}
            color="#e6e0cf"
            y={0.14}
          />
        )),
      )}
    </group>
  );
}

/* ---------------------------------------------------------------- */
/* Wrapper for interaction                                           */
/* ---------------------------------------------------------------- */

export function Group({ children, ...rest }: { children: ReactNode }) {
  return <group {...rest}>{children}</group>;
}
