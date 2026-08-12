import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type PickInfo = { title: string; lines: string[] };

export function Pickable({
  info,
  onPick,
  children,
}: {
  info: PickInfo;
  onPick: (i: PickInfo) => void;
  children: ReactNode;
}) {
  return (
    <group
      onPointerDown={(e) => {
        e.stopPropagation();
        onPick(info);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    >
      {children}
    </group>
  );
}

/* ---------- Building ---------- */
export function Building({
  x,
  z,
  w,
  d,
  h,
  color,
  night,
  solar,
  roofColor = "#6f7377",
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  night: boolean;
  solar?: boolean | undefined;
  roofColor?: string | undefined;
}) {
  const floors = Math.min(6, Math.max(1, Math.round(h / 8)));
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={color} roughness={0.75} metalness={0.05} />
      </mesh>
      {/* window bands */}
      {Array.from({ length: floors }).map((_, i) => (
        <mesh key={i} position={[0, 2.2 + i * (h / floors), 0]}>
          <boxGeometry args={[w * 1.005, (h / floors) * 0.42, d * 1.005]} />
          <meshStandardMaterial
            color={night ? "#ffdca8" : "#3b4a5a"}
            emissive={night ? "#ffc97a" : "#000000"}
            emissiveIntensity={night ? 1.2 : 0}
            roughness={0.25}
            metalness={0.35}
          />
        </mesh>
      ))}
      <mesh position={[0, h + 0.4, 0]}>
        <boxGeometry args={[w * 1.04, 0.8, d * 1.04]} />
        <meshStandardMaterial color={roofColor} />
      </mesh>
      {solar && (
        <mesh position={[0, h + 1.3, 0]} rotation={[-Math.PI / 2 + 0.18, 0, 0]}>
          <planeGeometry args={[w * 0.72, d * 0.6]} />
          <meshStandardMaterial
            color="#12325e"
            metalness={0.75}
            roughness={0.2}
            emissive="#0a1c38"
            emissiveIntensity={night ? 0.4 : 0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

/* ---------- House / villa ---------- */
export function House({
  x,
  z,
  rot = 0,
  night,
  color = "#f0e2cb",
}: {
  x: number;
  z: number;
  rot?: number | undefined;
  night: boolean;
  color?: string | undefined;
}) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 3, 0]} castShadow>
        <boxGeometry args={[12, 6, 10]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      <mesh position={[0, 7, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[9, 3.4, 4]} />
        <meshStandardMaterial color="#8a4a3a" />
      </mesh>
      <mesh position={[0, 6.3, 2.6]} rotation={[-Math.PI / 2 + 0.35, 0, 0]}>
        <planeGeometry args={[7, 4]} />
        <meshStandardMaterial color="#14355f" metalness={0.7} roughness={0.25} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 3.2, 5.05]}>
        <planeGeometry args={[8, 2]} />
        <meshStandardMaterial
          color={night ? "#ffd79a" : "#40556b"}
          emissive={night ? "#ffbf70" : "#000"}
          emissiveIntensity={night ? 1.1 : 0}
        />
      </mesh>
    </group>
  );
}

/* ---------- Tree ---------- */
export function Tree({ x, z, s = 1 }: { x: number; z: number; s?: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 2.2, 0]}>
        <cylinderGeometry args={[0.45, 0.6, 4.4, 6]} />
        <meshStandardMaterial color="#6b4a2f" />
      </mesh>
      <mesh position={[0, 6.4, 0]} castShadow>
        <sphereGeometry args={[3.6, 7, 5]} />
        <meshStandardMaterial color="#2f7d3f" roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ---------- Street light ---------- */
export function StreetLight({ x, z, night, rot = 0 }: { x: number; z: number; night: boolean; rot?: number }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 5, 0]}>
        <cylinderGeometry args={[0.28, 0.36, 10, 6]} />
        <meshStandardMaterial color="#9aa3ab" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[1.8, 9.8, 0]}>
        <boxGeometry args={[3.6, 0.4, 0.5]} />
        <meshStandardMaterial color="#9aa3ab" metalness={0.6} />
      </mesh>
      <mesh position={[3.3, 9.4, 0]}>
        <boxGeometry args={[2.2, 0.5, 1.1]} />
        <meshStandardMaterial
          color={night ? "#fff2c8" : "#cfd6dc"}
          emissive={night ? "#ffe6a8" : "#000"}
          emissiveIntensity={night ? 2.4 : 0}
        />
      </mesh>
      {/* solar panel + IoT sensor on pole */}
      <mesh position={[-1, 9.2, 0]} rotation={[-Math.PI / 2 + 0.4, 0, 0]}>
        <planeGeometry args={[1.6, 1.2]} />
        <meshStandardMaterial color="#12325e" metalness={0.7} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* ---------- Solar array ---------- */
export function SolarRow({ x, z, count = 6, night }: { x: number; z: number; count?: number; night: boolean }) {
  return (
    <group position={[x, 0, z]}>
      {Array.from({ length: count }).map((_, i) => (
        <group key={i} position={[i * 16, 0, 0]}>
          <mesh position={[0, 1.4, 0]}>
            <boxGeometry args={[0.6, 2.8, 0.6]} />
            <meshStandardMaterial color="#6d757c" metalness={0.5} />
          </mesh>
          <mesh position={[0, 3.1, 0]} rotation={[-Math.PI / 2 + 0.55, 0, 0]} castShadow>
            <planeGeometry args={[13, 8]} />
            <meshStandardMaterial
              color="#12325e"
              metalness={0.85}
              roughness={0.15}
              emissive={night ? "#0d2b55" : "#071a33"}
              emissiveIntensity={night ? 0.5 : 0.15}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- Power tower + lines ---------- */
export function PowerTower({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      {([
        [-3, 0],
        [3, 0],
        [0, -3],
        [0, 3],
      ] as [number, number][]).map(([dx, dz], i) => (
        <mesh key={i} position={[dx * 0.7, 16, dz * 0.7]} rotation={[dz * 0.03, 0, -dx * 0.03]}>
          <cylinderGeometry args={[0.35, 0.55, 32, 5]} />
          <meshStandardMaterial color="#8c949b" metalness={0.7} roughness={0.4} />
        </mesh>
      ))}
      {[18, 25, 31].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <boxGeometry args={[i === 2 ? 12 : 18 - i * 2, 0.7, 1]} />
          <meshStandardMaterial color="#8c949b" metalness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 34, 0]}>
        <coneGeometry args={[2.4, 5, 4]} />
        <meshStandardMaterial color="#7d858c" metalness={0.7} />
      </mesh>
    </group>
  );
}

export function Cable({
  from,
  to,
  color = "#2b3138",
  sag = 6,
  radius = 0.35,
}: {
  from: [number, number, number];
  to: [number, number, number];
  color?: string;
  sag?: number;
  radius?: number;
}) {
  const geo = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.y -= sag;
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    return new THREE.TubeGeometry(curve, 20, radius, 5, false);
  }, [from, to, sag, radius]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} metalness={0.4} roughness={0.6} />
    </mesh>
  );
}

/* ---------- Vehicles ---------- */
export function Car({ color = "#c94f4f" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[4.4, 1.3, 2.1]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[-0.2, 2.1, 0]}>
        <boxGeometry args={[2.4, 1, 1.9]} />
        <meshStandardMaterial color="#2e3a45" metalness={0.5} roughness={0.2} />
      </mesh>
      {([
        [1.5, 1.05],
        [1.5, -1.05],
        [-1.5, 1.05],
        [-1.5, -1.05],
      ] as [number, number][]).map(([dx, dz], i) => (
        <mesh key={i} position={[dx, 0.5, dz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.4, 8]} />
          <meshStandardMaterial color="#1d2126" />
        </mesh>
      ))}
    </group>
  );
}

export function Bus({ color = "#2f9e6f" }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 2.2, 0]} castShadow>
        <boxGeometry args={[12, 3.4, 2.8]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[0, 3.1, 0]}>
        <boxGeometry args={[12.05, 1.2, 2.85]} />
        <meshStandardMaterial color="#9fd8ee" metalness={0.5} roughness={0.15} />
      </mesh>
      <mesh position={[0, 4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 2.2]} />
        <meshStandardMaterial color="#12325e" metalness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {[4.2, -4.2].map((dx) =>
        [1.3, -1.3].map((dz, i) => (
          <mesh key={`${dx}-${i}`} position={[dx, 0.7, dz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.5, 8]} />
            <meshStandardMaterial color="#1d2126" />
          </mesh>
        )),
      )}
    </group>
  );
}

export function Truck({ color = "#5c6b7a" }: { color?: string }) {
  return (
    <group>
      <mesh position={[1.5, 2.4, 0]} castShadow>
        <boxGeometry args={[7, 3.6, 2.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[-3, 1.6, 0]}>
        <boxGeometry args={[3, 2.4, 2.6]} />
        <meshStandardMaterial color="#38424d" />
      </mesh>
      {[3.5, -2.8].map((dx) =>
        [1.3, -1.3].map((dz, i) => (
          <mesh key={`${dx}-${i}`} position={[dx, 0.7, dz]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.5, 8]} />
            <meshStandardMaterial color="#1d2126" />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Moves a child along a closed polyline path. */
export function Mover({
  path,
  speed = 20,
  offset = 0,
  children,
}: {
  path: [number, number][];
  speed?: number;
  offset?: number;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  const segs = useMemo(() => {
    const s: { a: THREE.Vector2; b: THREE.Vector2; len: number }[] = [];
    for (let i = 0; i < path.length; i++) {
      const pa = path[i]!;
      const pb = path[(i + 1) % path.length]!;
      const a = new THREE.Vector2(pa[0], pa[1]);
      const b = new THREE.Vector2(pb[0], pb[1]);
      s.push({ a, b, len: a.distanceTo(b) });
    }
    return s;
  }, [path]);
  const total = useMemo(() => segs.reduce((n, s) => n + s.len, 0), [segs]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    let dist = (offset + clock.elapsedTime * speed) % total;
    for (const s of segs) {
      if (dist <= s.len) {
        const t = dist / s.len;
        ref.current.position.set(s.a.x + (s.b.x - s.a.x) * t, 0, s.a.y + (s.b.y - s.a.y) * t);
        ref.current.rotation.y = Math.atan2(s.b.x - s.a.x, s.b.y - s.a.y) - Math.PI / 2;
        return;
      }
      dist -= s.len;
    }
  });
  return <group ref={ref}>{children}</group>;
}

/* ---------- Small props ---------- */
export function CCTV({ x, z, rot = 0, night }: { x: number; z: number; rot?: number; night: boolean }) {
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 4.5, 0]}>
        <cylinderGeometry args={[0.22, 0.3, 9, 6]} />
        <meshStandardMaterial color="#4d565f" metalness={0.6} />
      </mesh>
      <mesh position={[0.9, 8.6, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[1.8, 0.7, 0.7]} />
        <meshStandardMaterial color="#e8edf1" />
      </mesh>
      <mesh position={[1.8, 8.3, 0]}>
        <sphereGeometry args={[0.35, 8, 8]} />
        <meshStandardMaterial
          color="#ff4d4d"
          emissive="#ff2d2d"
          emissiveIntensity={night ? 2.5 : 1.2}
        />
      </mesh>
    </group>
  );
}

export function Tank({ x, z, r = 8, h = 14, color = "#cfd6dc" }: { x: number; z: number; r?: number; h?: number; color?: string }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[r, r, h, 16]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0, h + 0.6, 0]}>
        <sphereGeometry args={[r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#9fb3c6" metalness={0.5} />
      </mesh>
    </group>
  );
}

export function Pipe({
  from,
  to,
  y = 1.2,
  radius = 1.1,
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
    <mesh position={mid.toArray()} rotation={[Math.PI / 2, 0, -angle]}>
      <cylinderGeometry args={[radius, radius, len, 8]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.35} metalness={0.5} />
    </mesh>
  );
}

export function GroundPad({
  x,
  z,
  w,
  d,
  color,
  y = 0.06,
  opacity = 1,
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
  y?: number;
  opacity?: number;
}) {
  return (
    <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial
        color={color}
        transparent={opacity < 1}
        opacity={opacity}
        roughness={0.95}
      />
    </mesh>
  );
}
