import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PointerLockControls } from "@react-three/drei";
import * as THREE from "three";

export type ViewMode = "3d" | "top" | "walk";

const VIEWS: Record<"3d" | "top", { pos: [number, number, number]; target: [number, number, number] }> = {
  "3d": { pos: [-1150, 760, 1200], target: [0, 0, 0] },
  top: { pos: [0, 1750, 1], target: [0, 0, 0] },
};

function WalkControls() {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const vel = useRef(new THREE.Vector3());

  useEffect(() => {
    camera.position.set(-120, 8, 430);
    const down = (e: KeyboardEvent) => (keys.current[e.code] = true);
    const up = (e: KeyboardEvent) => (keys.current[e.code] = false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [camera]);

  useFrame((_, dt) => {
    const k = keys.current;
    const speed = (k["ShiftLeft"] ? 90 : 34) * Math.min(dt, 0.05);
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0));
    vel.current.set(0, 0, 0);
    if (k["KeyW"] || k["ArrowUp"]) vel.current.add(dir);
    if (k["KeyS"] || k["ArrowDown"]) vel.current.sub(dir);
    if (k["KeyD"] || k["ArrowRight"]) vel.current.add(right);
    if (k["KeyA"] || k["ArrowLeft"]) vel.current.sub(right);
    if (vel.current.lengthSq() > 0) {
      vel.current.normalize().multiplyScalar(speed);
      camera.position.add(vel.current);
    }
    camera.position.y = 8;
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -690, 690);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -590, 590);
  });

  return <PointerLockControls makeDefault />;
}

export function CameraRig({ mode, resetKey }: { mode: ViewMode; resetKey: number }) {
  const { camera } = useThree();
  const orbit = useRef<any>(null);

  useEffect(() => {
    if (mode === "walk") return;
    const v = VIEWS[mode];
    camera.position.set(...v.pos);
    camera.lookAt(...v.target);
    if (orbit.current) {
      orbit.current.target.set(...v.target);
      orbit.current.update();
    }
  }, [mode, resetKey, camera]);

  if (mode === "walk") return <WalkControls />;

  return (
    <OrbitControls
      ref={orbit}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      screenSpacePanning={false}
      minDistance={60}
      maxDistance={3200}
      maxPolarAngle={Math.PI / 2.08}
      zoomSpeed={0.9}
      panSpeed={0.9}
    />
  );
}
