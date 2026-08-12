/**
 * Signature civic / infrastructure architecture for the masterplan:
 * mall, offices, hospital, school campus, stadium, amphitheatre,
 * solar farm, grid substation, water recycling plant, waste centre,
 * and EV charging canopies.
 */
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  Fence,
  Hedge,
  Pad,
  Parking,
  Shrub,
  boxesGeo,
  concreteMat,
  glassMat,
  metalMat,
  padMat,
  solarMat,
  waterMat,
  type B,
} from "./arch";

/* ================= OFFICE TOWER ================= */
export function OfficeTower({
  x,
  z,
  w = 30,
  d = 26,
  floors = 14,
  rot = 0,
  night,
  solar = true,
}: {
  x: number;
  z: number;
  w?: number;
  d?: number;
  floors?: number;
  rot?: number;
  night: boolean;
  solar?: boolean;
}) {
  const fh = 3.8;
  const h = floors * fh;
  const shell = boxesGeo(`off-${w}-${d}-${floors}`, () => {
    const o: B[] = [
      { p: [0, 2.6, 0], s: [w + 9, 5.2, d + 9] },
      { p: [0, 5.2 + h / 2, 0], s: [w, h, d] },
    ];
    // vertical mullion fins
    const n = Math.max(3, Math.round(w / 6));
    for (let i = 0; i <= n; i++) {
      const px = -w / 2 + (i * w) / n;
      o.push({ p: [px, 5.2 + h / 2, d / 2 + 0.35], s: [0.6, h, 0.7] });
      o.push({ p: [px, 5.2 + h / 2, -d / 2 - 0.35], s: [0.6, h, 0.7] });
    }
    o.push({ p: [0, 5.2 + h + 1.1, 0], s: [w + 2.4, 2.2, d + 2.4] });
    o.push({ p: [0, 5.2 + h + 3.6, 0], s: [w * 0.32, 5, d * 0.32] });
    return o;
  });
  const glass = boxesGeo(`offg-${w}-${d}-${floors}`, () => {
    const o: B[] = [{ p: [0, 2.7, 0], s: [w + 9.2, 3.6, d + 9.2] }];
    for (let i = 0; i < floors; i++) o.push({ p: [0, 5.2 + i * fh + fh * 0.55, 0], s: [w + 0.2, fh * 0.72, d + 0.2] });
    return o;
  });
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh geometry={shell} material={concreteMat("#dfe4e8")} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, "#6fb8d8")} />
      {solar && (
        <mesh position={[0, 5.2 + h + 2.4, -d * 0.25]} rotation={[-Math.PI / 2 + 0.2, 0, 0]} material={solarMat(night)}>
          <planeGeometry args={[w * 0.7, d * 0.35]} />
        </mesh>
      )}
    </group>
  );
}

/* ================= ECOLIFE MALL ================= */
export function Mall({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  const shell = boxesGeo("mall", () => {
    const o: B[] = [];
    // stepped retail mass
    o.push({ p: [0, 6, 0], s: [116, 12, 74] });
    o.push({ p: [-8, 16, -6], s: [86, 8, 56] });
    o.push({ p: [-8, 21.6, -6], s: [90, 1.4, 60] });
    o.push({ p: [0, 12.6, 0], s: [120, 1.4, 78] });
    // entrance canopy + columns
    o.push({ p: [10, 9.4, 45], s: [54, 1.3, 18] });
    for (const px of [-12, 4, 20, 34]) o.push({ p: [px, 4.6, 52], s: [1.8, 9.2, 1.8] });
    // service wing
    o.push({ p: [-70, 5, 10], s: [30, 10, 40] });
    o.push({ p: [-70, 10.4, 10], s: [33, 1.2, 43] });
    return o;
  });
  const glass = boxesGeo("mall-g", () => [
    { p: [0, 5.6, 0], s: [116.4, 7, 74.4] },
    { p: [-8, 16.4, -6], s: [86.4, 5.4, 56.4] },
    { p: [-70, 5.4, 10], s: [30.3, 5.6, 40.3] },
  ]);
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={190} d={130} color="#c8ccd0" y={0.06} />
      {/* curved glass drum entrance */}
      <mesh position={[42, 9, 22]} castShadow material={glassMat(night, "#7cc3e0")}>
        <cylinderGeometry args={[22, 22, 18, 28, 1, true]} />
      </mesh>
      <mesh position={[42, 18.4, 22]} material={concreteMat("#e7ecef")}>
        <cylinderGeometry args={[23.5, 22.5, 1.6, 28]} />
      </mesh>
      <mesh position={[42, 21, 22]} rotation={[-Math.PI / 2, 0, 0]} material={solarMat(night)}>
        <circleGeometry args={[20, 28]} />
      </mesh>
      <mesh geometry={shell} material={concreteMat("#e8ebee")} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, "#7cc3e0")} />
      {/* rooftop solar over the retail slab */}
      <mesh position={[-8, 22.6, -6]} rotation={[-Math.PI / 2, 0, 0]} material={solarMat(night)}>
        <planeGeometry args={[80, 50]} />
      </mesh>
      {/* signage band */}
      <mesh position={[10, 15.5, 38.4]} material={new THREE.MeshStandardMaterial({ color: "#0f2c22", emissive: new THREE.Color("#38e08a"), emissiveIntensity: night ? 2.2 : 0.8 })}>
        <boxGeometry args={[52, 5, 1]} />
      </mesh>
      {labels && (
        <Html position={[10, 16, 40]} center distanceFactor={330} zIndexRange={[8, 0]}>
          <div className="zone-label mall">ECOLIFE MALL</div>
        </Html>
      )}
      <Parking x={0} z={78} cols={14} rows={2} />
      {[-80, -50, -20, 10, 40, 70].map((px) => (
        <Shrub key={px} x={px} z={54} s={1.6} />
      ))}
    </group>
  );
}

/* ================= HOSPITAL ================= */
export function Hospital({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  const shell = boxesGeo("hosp", () => {
    const o: B[] = [];
    const fh = 4;
    const floors = 7;
    const h = floors * fh;
    // central slab + two wings (H plan)
    o.push({ p: [0, h / 2 + 4, 0], s: [70, h, 26] });
    o.push({ p: [-34, h / 2, -22], s: [24, h - 8, 34] });
    o.push({ p: [34, h / 2, -22], s: [24, h - 8, 34] });
    for (let i = 1; i <= floors; i++) o.push({ p: [0, 4 + i * fh, 0], s: [72, 0.6, 28] });
    // podium / lobby
    o.push({ p: [0, 2, 6], s: [86, 4, 42] });
    // entrance canopy + ambulance porte-cochere
    o.push({ p: [0, 6.4, 30], s: [46, 1.4, 20] });
    for (const px of [-18, -6, 6, 18]) o.push({ p: [px, 3.2, 38], s: [1.8, 6.4, 1.8] });
    // roof plant + helipad support
    o.push({ p: [0, h + 5.2, 0], s: [72, 2, 28] });
    o.push({ p: [-22, h + 7, 0], s: [12, 4, 10] });
    return o;
  });
  const glass = boxesGeo("hosp-g", () => {
    const o: B[] = [{ p: [0, 2.2, 6], s: [86.3, 3.2, 42.3] }];
    for (let i = 0; i < 7; i++) {
      o.push({ p: [0, 4 + i * 4 + 2.2, 0], s: [70.3, 2.6, 26.3] });
      o.push({ p: [-34, i * 4 + 2.2, -22], s: [24.3, 2.4, 34.3] });
      o.push({ p: [34, i * 4 + 2.2, -22], s: [24.3, 2.4, 34.3] });
    }
    return o;
  });
  const crossMat = new THREE.MeshStandardMaterial({
    color: "#e33d3d",
    emissive: new THREE.Color("#e33d3d"),
    emissiveIntensity: night ? 2 : 0.4,
  });
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={170} d={140} color="#cfd3d6" y={0.06} />
      <mesh geometry={shell} material={concreteMat("#f4f6f8")} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, "#a5d3e6")} />
      {/* red cross */}
      <mesh position={[0, 24, 13.4]} material={crossMat}>
        <boxGeometry args={[14, 3.6, 0.8]} />
      </mesh>
      <mesh position={[0, 24, 13.4]} material={crossMat}>
        <boxGeometry args={[3.6, 14, 0.8]} />
      </mesh>
      {/* rooftop helipad */}
      <mesh position={[18, 34.4, 0]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#5a6068")}>
        <circleGeometry args={[13, 26]} />
      </mesh>
      <mesh position={[18, 34.5, 0]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#f4f6f8")}>
        <ringGeometry args={[9.5, 10.6, 26]} />
      </mesh>
      <mesh position={[18, 34.6, 0]} material={padMat("#f4f6f8")}>
        <boxGeometry args={[3, 0.1, 12]} />
      </mesh>
      <mesh position={[18, 34.6, 0]} material={padMat("#f4f6f8")}>
        <boxGeometry args={[11, 0.1, 3]} />
      </mesh>
      {/* ambulance bay marking */}
      <Pad x={0} z={38} w={44} d={18} color="#8f4a4a" y={0.12} />
      <Parking x={-62} z={52} cols={8} rows={2} />
      <Hedge x={0} z={62} w={120} d={2.4} />
      {[-70, -40, 40, 70].map((px) => (
        <Shrub key={px} x={px} z={54} s={1.8} />
      ))}
      {labels && (
        <Html position={[0, 44, 0]} center distanceFactor={360}>
          <div className="zone-label hospital">
            MULTI-SPECIALTY HOSPITAL
            <br />
            AI ELDER CARE
          </div>
        </Html>
      )}
    </group>
  );
}

/* ================= SMART SCHOOL CAMPUS ================= */
export function SchoolCampus({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  const shell = boxesGeo("school", () => {
    const o: B[] = [];
    const fh = 4;
    // three teaching wings + linking spine
    const wings: [number, number, number, number][] = [
      [-46, -18, 60, 20],
      [0, 18, 60, 20],
      [46, -18, 60, 20],
    ];
    for (const [wx, wz, ww, wd] of wings) {
      const floors = 3;
      o.push({ p: [wx, (floors * fh) / 2, wz], s: [ww, floors * fh, wd], r: Math.PI / 2 });
      for (let i = 1; i <= floors; i++) o.push({ p: [wx, i * fh, wz], s: [wd + 1.6, 0.5, ww + 1.6] });
      o.push({ p: [wx, floors * fh + 0.9, wz], s: [wd + 1.8, 1.8, ww + 1.8] });
    }
    // admin block with atrium
    o.push({ p: [0, 8, -46], s: [64, 16, 24] });
    o.push({ p: [0, 16.7, -46], s: [67, 1.4, 27] });
    o.push({ p: [0, 5.4, -32], s: [26, 1.2, 12] });
    return o;
  });
  const glass = boxesGeo("school-g", () => {
    const o: B[] = [];
    for (const [wx, wz] of [
      [-46, -18],
      [0, 18],
      [46, -18],
    ] as [number, number][]) {
      for (let i = 0; i < 3; i++) o.push({ p: [wx, i * 4 + 2.3, wz], s: [20.3, 2.4, 60.3] });
    }
    for (let i = 0; i < 4; i++) o.push({ p: [0, i * 4 + 2.4, -46], s: [64.3, 2.5, 24.3] });
    return o;
  });
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={230} d={210} color="#c6cbb8" y={0.06} />
      <mesh geometry={shell} material={concreteMat("#f2e7cf")} castShadow receiveShadow />
      <mesh geometry={glass} material={glassMat(night, "#9ecfe4")} />
      <mesh position={[0, 12.8, -46]} rotation={[-Math.PI / 2, 0, 0]} material={solarMat(night)}>
        <planeGeometry args={[56, 18]} />
      </mesh>
      {[-46, 0, 46].map((wx, i) => (
        <mesh
          key={wx}
          position={[wx, 12.6, i === 1 ? 18 : -18]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={solarMat(night)}
        >
          <planeGeometry args={[16, 52]} />
        </mesh>
      ))}
      {/* running track + football pitch */}
      <mesh position={[0, 0.08, 74]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#b4523c")}>
        <planeGeometry args={[150, 82]} />
      </mesh>
      <Pad x={0} z={74} w={126} d={62} color="#3f8f45" y={0.1} />
      <mesh position={[0, 0.13, 74]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#eae6d8")}>
        <ringGeometry args={[11, 12, 28]} />
      </mesh>
      {/* courts */}
      <Pad x={-88} z={62} w={30} d={18} color="#2f6ac9" y={0.1} />
      <Pad x={-88} z={86} w={30} d={18} color="#c96a3d" y={0.1} />
      <Hedge x={0} z={-72} w={210} d={2.4} />
      <Parking x={88} z={-70} cols={8} rows={2} />
      {labels && (
        <Html position={[0, 30, -46]} center distanceFactor={360}>
          <div className="zone-label school">SMART SCHOOL</div>
        </Html>
      )}
    </group>
  );
}

/* ================= STADIUM ================= */
export function Stadium({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#b4523c")}>
        <planeGeometry args={[178, 128]} />
      </mesh>
      <Pad x={0} z={0} w={150} d={100} color="#3f8f45" y={0.1} />
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#eae6d8")}>
        <ringGeometry args={[13, 14, 30]} />
      </mesh>
      {/* spectator seating tiers */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 2 + i * 3, 0]} material={concreteMat(i % 2 ? "#c9cfd4" : "#b0b7bd")}>
          <cylinderGeometry args={[104 + i * 9, 100 + i * 9, 3, 40, 1, true]} />
        </mesh>
      ))}
      {/* floodlights */}
      {([
        [-92, -68],
        [92, -68],
        [-92, 68],
        [92, 68],
      ] as [number, number][]).map(([px, pz], i) => (
        <group key={i} position={[px, 0, pz]}>
          <mesh position={[0, 14, 0]} material={metalMat("#8f979e")}>
            <cylinderGeometry args={[0.7, 1.1, 28, 6]} />
          </mesh>
          <mesh
            position={[0, 29, 0]}
            material={new THREE.MeshStandardMaterial({
              color: night ? "#fff6d8" : "#e2e7ea",
              emissive: new THREE.Color(night ? "#ffeeb0" : "#000"),
              emissiveIntensity: night ? 2.6 : 0,
            })}
          >
            <boxGeometry args={[10, 4, 1.6]} />
          </mesh>
        </group>
      ))}
      {labels && (
        <Html position={[0, 26, 0]} center distanceFactor={420}>
          <div className="zone-label">SPORTS COMPLEX</div>
        </Html>
      )}
    </group>
  );
}

/* ================= AMPHITHEATRE ================= */
export function Amphitheatre({ x, z, rot = 0 }: { x: number; z: number; rot?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <Pad x={0} z={0} w={92} d={92} color="#cbb98f" y={0.07} />
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, 0.9 + i * 1.5, 0]} material={concreteMat(i % 2 ? "#d7d0c0" : "#c6bfb0")}>
          <cylinderGeometry args={[38 - i * 4, 38 - i * 4, 1.5, 30, 1, false, 0, Math.PI]} />
        </mesh>
      ))}
      <mesh position={[0, 0.6, 12]} material={concreteMat("#9a8f7c")}>
        <cylinderGeometry args={[14, 14, 1.2, 24, 1, false, Math.PI, Math.PI]} />
      </mesh>
      <mesh position={[0, 8, 16]} rotation={[0, 0, 0]} material={concreteMat("#e6e2d6")}>
        <cylinderGeometry args={[16, 16, 1.4, 24, 1, true, Math.PI, Math.PI]} />
      </mesh>
    </group>
  );
}

/* ================= SOLAR ENERGY FARM ================= */
export function SolarFarm({
  x,
  z,
  w,
  d,
  night,
  labels,
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  night: boolean;
  labels: boolean;
}) {
  const rows = Math.floor(d / 22);
  const cols = Math.floor(w / 30);
  const rowGeo = boxesGeo("solarleg", () => [
    { p: [-9, 1.3, 0], s: [0.7, 2.6, 0.7] },
    { p: [9, 1.3, 0], s: [0.7, 2.6, 0.7] },
    { p: [0, 2.5, 0], s: [26, 0.4, 0.5] },
  ]);
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={w} d={d} color="#8d9682" y={0.06} />
      {/* maintenance paths */}
      {Array.from({ length: rows + 1 }).map((_, r) => (
        <Pad key={`p${r}`} x={0} z={-d / 2 + r * 22} w={w - 6} d={4} color="#a09a8b" y={0.08} />
      ))}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const px = -w / 2 + 18 + c * 30;
          const pz = -d / 2 + 13 + r * 22;
          return (
            <group key={`${r}-${c}`} position={[px, 0, pz]}>
              <mesh geometry={rowGeo} material={metalMat("#767d84")} />
              <mesh position={[0, 3.4, 0]} rotation={[-Math.PI / 2 + 0.5, 0, 0]} material={solarMat(night)} castShadow>
                <planeGeometry args={[26, 11]} />
              </mesh>
            </group>
          );
        }),
      )}
      {/* inverter stations */}
      {[-w / 4, w / 4].map((px) => (
        <group key={px} position={[px, 0, d / 2 - 12]}>
          <mesh position={[0, 3, 0]} material={concreteMat("#d3d8dc")} castShadow>
            <boxGeometry args={[14, 6, 8]} />
          </mesh>
          <mesh position={[0, 6.4, 0]} material={metalMat("#9aa3ab")}>
            <boxGeometry args={[15, 0.8, 9]} />
          </mesh>
        </group>
      ))}
      <Fence x={0} z={0} w={w} d={d} />
      {labels && (
        <Html position={[0, 22, 0]} center distanceFactor={420}>
          <div className="zone-label solar">SOLAR ENERGY FARM</div>
        </Html>
      )}
    </group>
  );
}

/* ================= BATTERY STORAGE ================= */
export function BatteryStorage({ x, z, night }: { x: number; z: number; night: boolean }) {
  const geo = boxesGeo("battery", () => {
    const o: B[] = [];
    for (let i = 0; i < 5; i++) o.push({ p: [-32 + i * 16, 5, 0], s: [13, 10, 30] });
    o.push({ p: [0, 10.6, 0], s: [86, 1.2, 32] });
    o.push({ p: [44, 4, 0], s: [16, 8, 14] });
    return o;
  });
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={120} d={60} color="#7d838a" y={0.08} />
      <mesh geometry={geo} material={concreteMat("#5d7793")} castShadow />
      <mesh
        position={[0, 11.4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={
          new THREE.MeshStandardMaterial({
            color: "#1fbf7a",
            emissive: new THREE.Color("#1fbf7a"),
            emissiveIntensity: night ? 1.2 : 0.3,
          })
        }
      >
        <planeGeometry args={[80, 26]} />
      </mesh>
      <Fence x={0} z={0} w={120} d={60} />
    </group>
  );
}

/* ================= SMART GRID SUBSTATION ================= */
export function Substation({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  const gantry = boxesGeo("gantry", () => {
    const o: B[] = [];
    for (const px of [-26, 0, 26]) {
      o.push({ p: [px, 11, -20], s: [1.4, 22, 1.4] });
      o.push({ p: [px, 11, 12], s: [1.4, 22, 1.4] });
    }
    o.push({ p: [0, 21, -20], s: [56, 1.2, 1.2] });
    o.push({ p: [0, 21, 12], s: [56, 1.2, 1.2] });
    o.push({ p: [0, 17.5, -20], s: [56, 0.8, 0.8] });
    o.push({ p: [0, 17.5, 12], s: [56, 0.8, 0.8] });
    return o;
  });
  const transformer = boxesGeo("transformer", () => [
    { p: [0, 4.5, 0], s: [12, 9, 12] },
    { p: [0, 10, 0], s: [8, 2.4, 8] },
    { p: [-4, 12.4, 0], s: [1.6, 3.4, 1.6] },
    { p: [0, 12.4, 0], s: [1.6, 3.4, 1.6] },
    { p: [4, 12.4, 0], s: [1.6, 3.4, 1.6] },
    { p: [7, 3, 0], s: [2, 6, 10] },
  ]);
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={170} d={110} color="#6f757c" y={0.07} />
      <mesh geometry={gantry} position={[-30, 0, 0]} material={metalMat("#9aa3ab")} />
      {[10, 34, 58].map((px) => (
        <mesh key={px} geometry={transformer} position={[px, 0, -6]} material={metalMat("#a7aeb4")} castShadow />
      ))}
      {/* control building */}
      <group position={[30, 0, 36]}>
        <mesh position={[0, 5, 0]} material={concreteMat("#d8dde1")} castShadow>
          <boxGeometry args={[46, 10, 20]} />
        </mesh>
        <mesh position={[0, 10.6, 0]} material={concreteMat("#aeb5bb")}>
          <boxGeometry args={[48, 1.2, 22]} />
        </mesh>
        <mesh position={[0, 5.4, 10.2]} material={glassMat(night, "#8fc4de")}>
          <boxGeometry args={[40, 3.4, 0.4]} />
        </mesh>
      </group>
      <Fence x={0} z={0} w={170} d={110} />
      {labels && (
        <Html position={[0, 30, 0]} center distanceFactor={380}>
          <div className="zone-label power">SMART GRID POWER SUBSTATION</div>
        </Html>
      )}
    </group>
  );
}

/* ================= WATER RECYCLING PLANT ================= */
export function WaterPlant({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={230} d={120} color="#8b9198" y={0.07} />
      {/* circular clarifiers */}
      {[-70, -14].map((px, i) => (
        <group key={px} position={[px, 0, -8]}>
          <mesh position={[0, 1.6, 0]} material={concreteMat("#cfd5da")}>
            <cylinderGeometry args={[24, 24, 3.2, 28, 1, true]} />
          </mesh>
          <mesh position={[0, 2.6, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat(night)}>
            <circleGeometry args={[23, 28]} />
          </mesh>
          <mesh position={[0, 4.4, 0]} rotation={[0, i * 0.7, 0]} material={metalMat("#8f979e")}>
            <boxGeometry args={[48, 0.8, 1.6]} />
          </mesh>
          <mesh position={[0, 5.6, 0]} material={metalMat("#8f979e")}>
            <cylinderGeometry args={[1.4, 1.4, 4, 8]} />
          </mesh>
        </group>
      ))}
      {/* rectangular aeration basins */}
      {[0, 1].map((i) => (
        <group key={i} position={[38, 0, -22 + i * 30]}>
          <mesh position={[0, 1.5, 0]} material={concreteMat("#c9cfd4")}>
            <boxGeometry args={[54, 3, 22]} />
          </mesh>
          <mesh position={[0, 3.1, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat(night)}>
            <planeGeometry args={[50, 18]} />
          </mesh>
        </group>
      ))}
      {/* storage tanks */}
      {[-72, -40].map((px) => (
        <group key={px} position={[px, 0, 38]}>
          <mesh position={[0, 9, 0]} material={metalMat("#dfe4e8")} castShadow>
            <cylinderGeometry args={[11, 11, 18, 18]} />
          </mesh>
          <mesh position={[0, 18.6, 0]} material={metalMat("#9fb3c6")}>
            <sphereGeometry args={[11, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
        </group>
      ))}
      {/* pumping station */}
      <group position={[86, 0, 26]}>
        <mesh position={[0, 6, 0]} material={concreteMat("#e2e6ea")} castShadow>
          <boxGeometry args={[38, 12, 26]} />
        </mesh>
        <mesh position={[0, 12.7, 0]} material={concreteMat("#b7bec4")}>
          <boxGeometry args={[40, 1.4, 28]} />
        </mesh>
        <mesh position={[0, 13.8, 0]} rotation={[-Math.PI / 2, 0, 0]} material={solarMat(night)}>
          <planeGeometry args={[32, 20]} />
        </mesh>
      </group>
      {/* connecting pipework */}
      {[
        [-70, -8, -14, -8],
        [-14, -8, 38, -22],
        [38, -22, 38, 8],
        [38, 8, -40, 38],
        [-40, 38, -72, 38],
        [-72, 38, 86, 26],
      ].map(([ax, az, bx, bz], i) => (
        <PipeRun key={i} from={[ax!, az!]} to={[bx!, bz!]} y={4.2} radius={1.1} color="#3f9ad6" />
      ))}
      <Fence x={0} z={0} w={230} d={120} />
      {labels && (
        <Html position={[0, 28, 0]} center distanceFactor={380}>
          <div className="zone-label water">
            WATER RECYCLING &amp;
            <br />
            RAINWATER HARVESTING PLANT
          </div>
        </Html>
      )}
    </group>
  );
}

export function PipeRun({
  from,
  to,
  y = 1.2,
  radius = 1,
  color = "#2f8fd6",
}: {
  from: [number, number];
  to: [number, number];
  y?: number;
  radius?: number;
  color?: string;
}) {
  const a = new THREE.Vector3(from[0], y, from[1]);
  const b = new THREE.Vector3(to[0], y, to[1]);
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const angle = Math.atan2(b.x - a.x, b.z - a.z);
  return (
    <mesh position={mid.toArray()} rotation={[Math.PI / 2, 0, -angle]} material={metalMat(color)}>
      <cylinderGeometry args={[radius, radius, len, 8]} />
    </mesh>
  );
}

/* ================= WASTE MANAGEMENT ================= */
export function WasteCentre({ x, z, night, labels }: { x: number; z: number; night: boolean; labels: boolean }) {
  const shed = boxesGeo("waste-shed", () => [
    { p: [0, 6, 0], s: [66, 12, 34] },
    { p: [0, 12.6, 0], s: [69, 1.4, 37] },
    { p: [0, 6, 18.4], s: [22, 10, 2] },
    { p: [40, 4.5, -4], s: [26, 9, 22] },
    { p: [40, 9.4, -4], s: [28, 1.2, 24] },
  ]);
  return (
    <group position={[x, 0, z]}>
      <Pad x={0} z={0} w={190} d={110} color="#6f6a5f" y={0.07} />
      <mesh geometry={shed} material={concreteMat("#b8b3a2")} castShadow />
      <mesh position={[0, 13.6, 0]} rotation={[-Math.PI / 2, 0, 0]} material={solarMat(night)}>
        <planeGeometry args={[58, 28]} />
      </mesh>
      {/* composting windrows */}
      <Pad x={-56} z={26} w={64} d={44} color="#5c4a30" y={0.09} />
      {[-14, 0, 14].map((dz) => (
        <mesh key={dz} position={[-56, 1.6, 26 + dz]} material={concreteMat("#463620")}>
          <boxGeometry args={[56, 3.2, 8]} />
        </mesh>
      ))}
      {/* segregation containers */}
      {["#2f9e6f", "#3d7fd6", "#d6a83d", "#c94f4f", "#7a7f86"].map((c, i) => (
        <mesh key={c} position={[-40 + i * 14, 2.6, -36]} material={concreteMat(c)}>
          <boxGeometry args={[10, 5.2, 8]} />
        </mesh>
      ))}
      <Pad x={70} z={34} w={40} d={40} color="#4a5058" y={0.09} />
      <Fence x={0} z={0} w={190} d={110} />
      {labels && (
        <Html position={[0, 24, 0]} center distanceFactor={400}>
          <div className="zone-label waste">WASTE &amp; RECYCLING CENTRE</div>
        </Html>
      )}
    </group>
  );
}

/* ================= EV CHARGING ================= */
export function EVStation({
  x,
  z,
  rot = 0,
  night,
  labels,
  bays = 6,
}: {
  x: number;
  z: number;
  rot?: number;
  night: boolean;
  labels: boolean;
  bays?: number;
}) {
  const w = bays * 5.4;
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <Pad x={0} z={0} w={w + 10} d={30} color="#454b52" y={0.1} />
      {Array.from({ length: bays + 1 }).map((_, i) => (
        <Pad key={i} x={-w / 2 + i * 5.4} z={4} w={0.5} d={11} color="#e6e0cf" y={0.14} />
      ))}
      {/* solar canopy */}
      {[-w / 2 + 4, w / 2 - 4].map((px) => (
        <mesh key={px} position={[px, 3.2, -6]} material={metalMat("#8f979e")}>
          <boxGeometry args={[1.2, 6.4, 1.2]} />
        </mesh>
      ))}
      <mesh position={[0, 6.6, -1]} rotation={[-Math.PI / 2 + 0.16, 0, 0]} material={solarMat(night)} castShadow>
        <planeGeometry args={[w + 6, 22]} />
      </mesh>
      {Array.from({ length: bays }).map((_, i) => (
        <mesh
          key={i}
          position={[-w / 2 + 2.7 + i * 5.4, 1.7, -8]}
          material={
            new THREE.MeshStandardMaterial({
              color: "#1c7f5c",
              emissive: new THREE.Color("#1fbf7a"),
              emissiveIntensity: night ? 1.6 : 0.35,
            })
          }
        >
          <boxGeometry args={[1.6, 3.4, 1.2]} />
        </mesh>
      ))}
      {labels && (
        <Html position={[0, 12, 0]} center distanceFactor={420}>
          <div className="zone-label ev">EV CHARGING STATION</div>
        </Html>
      )}
    </group>
  );
}
