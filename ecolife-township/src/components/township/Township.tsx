import { useMemo } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import {
  ARTERIAL_W,
  ARTERIAL_X,
  ARTERIAL_Z,
  SITE,
  ZONES,
  makeRng,
  rect,
  zoneById,
} from "@/lib/township/layout";
import { CCTV, Cable, Car, Bus, Truck, Mover, Pickable, PowerTower, type PickInfo } from "./parts";
import {
  Bench,
  FlowerBed,
  Grove,
  Hedge,
  Lamp,
  MidRise,
  Pad,
  Parking,
  Shrub,
  Tower,
  TrafficSignal,
  Villa,
  concreteMat,
  glassMat,
  padMat,
  solarMat,
  waterMat,
  type TreeItem,
} from "./arch";
import {
  Amphitheatre,
  BatteryStorage,
  EVStation,
  Hospital,
  Mall,
  OfficeTower,
  PipeRun,
  SchoolCampus,
  SolarFarm,
  Stadium,
  Substation,
  
  WasteCentre,
  WaterPlant,
} from "./civic";

export type Layers = {
  buildings: boolean;
  roads: boolean;
  parks: boolean;
  water: boolean;
  solar: boolean;
  power: boolean;
  waterNet: boolean;
  waste: boolean;
  security: boolean;
  digital: boolean;
  transport: boolean;
  labels: boolean;
};

type P = { layers: Layers; night: boolean; onPick: (i: PickInfo) => void };

/* =================== ROADS =================== */
function Roads({ night }: { night: boolean }) {
  const lamps = useMemo(() => {
    const out: { x: number; z: number; rot: number }[] = [];
    for (const x of ARTERIAL_X) for (let z = -460; z <= 460; z += 80) out.push({ x, z, rot: 0 });
    for (const z of ARTERIAL_Z) for (let x = -560; x <= 560; x += 90) out.push({ x, z, rot: Math.PI / 2 });
    return out;
  }, []);

  const avenue = useMemo(() => {
    const t: TreeItem[] = [];
    for (const x of ARTERIAL_X)
      for (let z = -470; z <= 470; z += 40)
        for (const s of [-1, 1]) t.push({ x: x + s * (ARTERIAL_W / 2 + 16), z, s: 0.75, kind: (z % 3 === 0 ? 1 : 0) as 0 | 1 });
    for (const z of ARTERIAL_Z)
      for (let x = -570; x <= 570; x += 44)
        for (const s of [-1, 1]) t.push({ x, z: z + s * (ARTERIAL_W / 2 + 16), s: 0.75, kind: 0 });
    return t;
  }, []);

  return (
    <group>
      {/* perimeter main road */}
      {[-SITE.d / 2 + 24, SITE.d / 2 - 24].map((z) => (
        <group key={`h${z}`}>
          <Pad x={0} z={z} w={SITE.w} d={44} color="#33383e" y={0.1} />
          <Pad x={0} z={z} w={SITE.w} d={2} color="#d9d3bd" y={0.14} />
          <Pad x={0} z={z + (z < 0 ? -28 : 28)} w={SITE.w} d={7} color="#7a4636" y={0.12} />
          <Pad x={0} z={z + (z < 0 ? -36 : 36)} w={SITE.w} d={6} color="#b9b2a4" y={0.12} />
        </group>
      ))}
      {[-SITE.w / 2 + 24, SITE.w / 2 - 24].map((x) => (
        <group key={`v${x}`}>
          <Pad x={x} z={0} w={44} d={SITE.d} color="#33383e" y={0.1} />
          <Pad x={x} z={0} w={2} d={SITE.d} color="#d9d3bd" y={0.14} />
        </group>
      ))}

      {/* arterials with planted median */}
      {ARTERIAL_X.map((x) => (
        <group key={`ax${x}`}>
          <Pad x={x} z={0} w={ARTERIAL_W + 18} d={SITE.d} color="#33383e" y={0.11} />
          <Pad x={x} z={0} w={6} d={SITE.d} color="#4e7a44" y={0.16} />
          {Array.from({ length: 48 }).map((_, i) => (
            <group key={i}>
              <Pad x={x - 12} z={-480 + i * 21} w={1.2} d={11} color="#e8e2c8" y={0.15} />
              <Pad x={x + 12} z={-480 + i * 21} w={1.2} d={11} color="#e8e2c8" y={0.15} />
            </group>
          ))}
          {/* electric shuttle lane + cycle track + walkway */}
          <Pad x={x + ARTERIAL_W / 2 + 6} z={0} w={9} d={SITE.d} color="#2c4f63" y={0.13} />
          <Pad x={x + ARTERIAL_W / 2 + 12} z={0} w={5} d={SITE.d} color="#7a4636" y={0.13} />
          <Pad x={x - ARTERIAL_W / 2 - 8} z={0} w={7} d={SITE.d} color="#b9b2a4" y={0.13} />
        </group>
      ))}
      {ARTERIAL_Z.map((z) => (
        <group key={`az${z}`}>
          <Pad x={0} z={z} w={SITE.w} d={ARTERIAL_W + 18} color="#33383e" y={0.11} />
          <Pad x={0} z={z} w={SITE.w} d={6} color="#4e7a44" y={0.16} />
          {Array.from({ length: 56 }).map((_, i) => (
            <group key={i}>
              <Pad x={-570 + i * 21} z={z - 12} w={11} d={1.2} color="#e8e2c8" y={0.15} />
              <Pad x={-570 + i * 21} z={z + 12} w={11} d={1.2} color="#e8e2c8" y={0.15} />
            </group>
          ))}
          <Pad x={0} z={z + ARTERIAL_W / 2 + 8} w={SITE.w} d={5} color="#7a4636" y={0.13} />
          <Pad x={0} z={z - ARTERIAL_W / 2 - 8} w={SITE.w} d={7} color="#b9b2a4" y={0.13} />
        </group>
      ))}

      {/* zebra crossings + signals at every arterial intersection */}
      {ARTERIAL_X.map((x) =>
        ARTERIAL_Z.map((z) => (
          <group key={`i${x}${z}`}>
            {Array.from({ length: 7 }).map((_, i) => (
              <group key={i}>
                <Pad x={x - 18 + i * 6} z={z + 36} w={2.6} d={13} color="#eae6d8" y={0.17} />
                <Pad x={x + 36} z={z - 18 + i * 6} w={13} d={2.6} color="#eae6d8" y={0.17} />
              </group>
            ))}
            <TrafficSignal x={x + 32} z={z + 32} night={night} />
            <TrafficSignal x={x - 32} z={z - 32} rot={Math.PI} night={night} />
          </group>
        )),
      )}

      {lamps.map((l, i) => (
        <Lamp key={i} x={l.x} z={l.z} rot={l.rot} night={night} />
      ))}
      <Grove items={avenue} night={night} />
    </group>
  );
}

/* =================== RESIDENTIAL =================== */
type ResKind = "tower" | "mid" | "villa" | "mixed";

function ResidentialZone({ id, kind, layers, night, onPick }: P & { id: string; kind: ResKind }) {
  const zone = zoneById(id);
  const r = rect(zone);
  const rng = useMemo(() => makeRng(id.charCodeAt(4) * 977 + 13), [id]);

  const plan = useMemo(() => {
    const towers: { x: number; z: number; floors: number; rot: number; w: number; d: number }[] = [];
    const mids: { x: number; z: number; floors: number; rot: number; w: number }[] = [];
    const villas: { x: number; z: number; rot: number }[] = [];
    const pad = 34;
    if (kind === "villa") {
      const cols = 8;
      const rows = 5;
      const gw = (r.w - pad * 2) / cols;
      const gd = (r.d - pad * 2) / rows;
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          if (rng() > 0.92) continue;
          villas.push({
            x: zone.x1 + pad + gw * (i + 0.5),
            z: zone.z1 + pad + gd * (j + 0.5),
            rot: j < rows / 2 ? 0 : Math.PI,
          });
        }
    } else {
      const cols = kind === "mid" ? 6 : 6;
      const rows = kind === "mixed" ? 3 : 2;
      const gw = (r.w - pad * 2) / cols;
      const gd = (r.d - pad * 2) / rows;
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
          const x = zone.x1 + pad + gw * (i + 0.5);
          const z = zone.z1 + pad + gd * (j + 0.5);
          const roll = rng();
          const useTower = kind === "tower" ? roll < 0.8 : kind === "mid" ? roll < 0.18 : roll < 0.45;
          if (useTower) {
            towers.push({
              x,
              z,
              floors: 8 + Math.floor(rng() * 8),
              rot: rng() < 0.5 ? 0 : Math.PI / 2,
              w: 20 + Math.round(rng() * 6),
              d: 15 + Math.round(rng() * 4),
            });
          } else if (kind === "mixed" && roll > 0.86) {
            for (const k of [-1, 0, 1]) villas.push({ x: x + k * 24, z, rot: 0 });
          } else {
            mids.push({
              x,
              z,
              floors: 4 + Math.floor(rng() * 5),
              rot: rng() < 0.5 ? 0 : Math.PI / 2,
              w: 30 + Math.round(rng() * 10),
            });
          }
        }
    }
    return { towers, mids, villas };
  }, [kind, r.w, r.d, rng, zone]);

  const trees = useMemo(() => {
    const t: TreeItem[] = [];
    for (let i = 0; i < 90; i++)
      t.push({
        x: zone.x1 + 8 + rng() * (r.w - 16),
        z: zone.z1 + 8 + rng() * (r.d - 16),
        s: 0.6 + rng() * 0.5,
        kind: (i % 3) as 0 | 1 | 2,
      });
    return t;
  }, [rng, zone, r]);

  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color={night ? "#2b4a2c" : "#79a463"} y={0.04} />

      {/* internal street network */}
      {layers.roads && (
        <group>
          {[0.25, 0.5, 0.75].map((t) => (
            <group key={t}>
              <Pad x={r.cx} z={zone.z1 + r.d * t} w={r.w - 16} d={13} color="#464b52" y={0.09} />
              <Pad x={r.cx} z={zone.z1 + r.d * t} w={r.w - 16} d={0.9} color="#d9d3bd" y={0.12} />
            </group>
          ))}
          {[0.33, 0.66].map((t) => (
            <Pad key={t} x={zone.x1 + r.w * t} z={r.cz} w={13} d={r.d - 16} color="#464b52" y={0.09} />
          ))}
        </group>
      )}

      <Pickable info={{ title: zone.name, lines: zone.details }} onPick={onPick}>
        <mesh position={[r.cx, 0.3, r.cz]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#79a463", 0.001)}>
          <planeGeometry args={[r.w, r.d]} />
        </mesh>
        {layers.buildings && (
          <group>
            {plan.towers.map((t, i) => (
              <Tower
                key={`t${i}`}
                x={t.x}
                z={t.z}
                w={t.w}
                d={t.d}
                floors={t.floors}
                rot={t.rot}
                night={night}
                solar={layers.solar}
                color={i % 3 === 0 ? "#efe3cd" : i % 3 === 1 ? "#e6dac4" : "#f3ece0"}
              />
            ))}
            {plan.mids.map((m, i) => (
              <MidRise
                key={`m${i}`}
                x={m.x}
                z={m.z}
                w={m.w}
                floors={m.floors}
                rot={m.rot}
                night={night}
                solar={layers.solar}
                color={i % 2 ? "#efe3cd" : "#e9dcc6"}
              />
            ))}
            {plan.villas.map((v, i) => (
              <Villa key={`v${i}`} x={v.x} z={v.z} rot={v.rot} night={night} solar={layers.solar} />
            ))}
          </group>
        )}
      </Pickable>

      {layers.parks && (
        <group>
          <Grove items={trees} night={night} />
          {/* neighbourhood park + play area */}
          <Pad x={zone.x1 + 60} z={zone.z2 - 40} w={80} d={48} color="#5aa860" y={0.07} />
          <Pad x={zone.x1 + 60} z={zone.z2 - 40} w={34} d={22} color="#d9a05b" y={0.09} />
          <mesh position={[zone.x1 + 56, 3, zone.z2 - 40]} material={concreteMat("#e05f5f")}>
            <boxGeometry args={[3, 6, 3]} />
          </mesh>
          <mesh position={[zone.x1 + 66, 1.8, zone.z2 - 36]} rotation={[0, 0, 0.45]} material={concreteMat("#f0c14b")}>
            <boxGeometry args={[11, 0.6, 3]} />
          </mesh>
          <Bench x={zone.x1 + 42} z={zone.z2 - 22} />
          <Bench x={zone.x1 + 82} z={zone.z2 - 22} />
          <FlowerBed x={r.cx} z={zone.z1 + 16} w={70} d={9} />
          <Hedge x={r.cx} z={zone.z2 - 6} w={r.w - 20} d={2} />
        </group>
      )}
      {layers.transport && <Parking x={zone.x2 - 52} z={zone.z1 + 34} cols={7} rows={2} />}
      {layers.security && <CCTV x={zone.x2 - 12} z={zone.z1 + 12} night={night} />}
      {layers.labels && (
        <Html position={[r.cx, 62, r.cz]} center distanceFactor={520}>
          <div className="zone-label">{zone.name.toUpperCase()}</div>
        </Html>
      )}
    </group>
  );
}

/* =================== CENTRAL ECO PARK =================== */
function EcoPark({ layers, night, onPick }: P) {
  const zone = zoneById("ecopark");
  const r = rect(zone);
  const rng = useMemo(() => makeRng(4242), []);
  const trees = useMemo(() => {
    const t: TreeItem[] = [];
    for (let i = 0; i < 180; i++)
      t.push({
        x: zone.x1 + 6 + rng() * (r.w - 12),
        z: zone.z1 + 6 + rng() * (r.d - 12),
        s: 0.7 + rng() * 0.6,
        kind: (i % 3) as 0 | 1 | 2,
      });
    return t.filter((p) => Math.hypot(p.x - (r.cx + 62), p.z - r.cz) > 60);
  }, [rng, zone, r]);

  return (
    <group>
      <Pickable info={{ title: zone.name, lines: zone.details }} onPick={onPick}>
        <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color={night ? "#223f26" : "#4f9c4f"} y={0.05} />
      </Pickable>

      {layers.water && (
        <group>
          {[
            [62, 0, 54],
            [18, -34, 30],
            [104, 26, 32],
          ].map(([dx, dz, rad], i) => (
            <group key={i}>
              <mesh position={[r.cx + dx!, 0.4, r.cz + dz!]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat(night)}>
                <circleGeometry args={[rad!, 30]} />
              </mesh>
              <mesh position={[r.cx + dx!, 0.2, r.cz + dz!]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#9a9a68")}>
                <circleGeometry args={[rad! + 5, 30]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {layers.parks && (
        <group>
          {/* walking + cycling loops */}
          <mesh position={[r.cx - 70, 0.09, r.cz]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#cdbf9d")}>
            <ringGeometry args={[40, 46, 44]} />
          </mesh>
          <mesh position={[r.cx - 70, 0.09, r.cz]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#7a4636")}>
            <ringGeometry args={[48, 53, 44]} />
          </mesh>
          <Pad x={r.cx} z={r.cz} w={r.w - 20} d={7} color="#cdbf9d" y={0.08} />
          <Pad x={r.cx - 70} z={r.cz} w={7} d={r.d - 20} color="#cdbf9d" y={0.08} />
          <Grove items={trees} night={night} />
          {[-60, -20, 20, 60].map((dz) => (
            <Bench key={dz} x={r.cx - 8} z={r.cz + dz} rot={Math.PI / 2} />
          ))}
          <FlowerBed x={r.cx - 70} z={r.cz - 70} w={40} d={12} />
          <FlowerBed x={r.cx - 70} z={r.cz + 70} w={40} d={12} />
          {/* children's play area */}
          <Pad x={zone.x1 + 44} z={zone.z1 + 40} w={50} d={34} color="#d9a05b" y={0.09} />
          <mesh position={[zone.x1 + 44, 3.4, zone.z1 + 40]} material={concreteMat("#e05f5f")}>
            <boxGeometry args={[4, 6.8, 4]} />
          </mesh>
          <mesh position={[zone.x1 + 54, 2, zone.z1 + 46]} rotation={[0, 0, 0.4]} material={concreteMat("#f0c14b")}>
            <boxGeometry args={[13, 0.7, 3.4]} />
          </mesh>
          {[16, 40, 64, 88].map((d0) => (
            <Shrub key={d0} x={r.cx + 30} z={zone.z1 + d0} s={1.6} />
          ))}
        </group>
      )}
      {layers.transport && <EVStation x={zone.x1 + 40} z={zone.z2 - 26} night={night} labels={layers.labels} bays={5} />}
      {layers.labels && (
        <Html position={[r.cx - 70, 22, r.cz]} center distanceFactor={430}>
          <div className="zone-label park">CENTRAL ECO-PARK &amp; GREEN CORRIDOR</div>
        </Html>
      )}
    </group>
  );
}

/* =================== COMMERCIAL =================== */
function Commercial({ layers, night, onPick }: P) {
  const zone = zoneById("commercial");
  const r = rect(zone);
  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color="#b9bcc0" y={0.05} />
      <Pickable info={{ title: zone.name, lines: zone.details }} onPick={onPick}>
        {layers.buildings && (
          <group>
            <Mall x={zone.x1 + 108} z={r.cz - 6} night={night} labels={layers.labels} />
            <OfficeTower x={zone.x2 - 52} z={zone.z1 + 52} w={30} d={26} floors={14} night={night} solar={layers.solar} />
            <OfficeTower x={zone.x2 - 52} z={zone.z2 - 46} w={26} d={24} floors={10} night={night} solar={layers.solar} />
            {/* retail street */}
            {[0, 1, 2, 3].map((i) => (
              <MidRise
                key={i}
                x={zone.x1 + 40 + i * 46}
                z={zone.z2 - 22}
                w={38}
                d={14}
                floors={3}
                night={night}
                solar={layers.solar}
                garden={false}
                color="#e8d6b8"
              />
            ))}
          </group>
        )}
      </Pickable>
      {/* public plaza */}
      <Pad x={r.cx + 20} z={zone.z1 + 22} w={150} d={30} color="#d8d2c4" y={0.08} />
      {[-60, -20, 20, 60].map((dx) => (
        <Shrub key={dx} x={r.cx + 20 + dx} z={zone.z1 + 22} s={1.7} />
      ))}
      {layers.transport && (
        <>
          <Parking x={zone.x2 - 54} z={r.cz} cols={8} rows={2} />
          <EVStation x={zone.x2 - 120} z={zone.z2 - 30} night={night} labels={false} bays={5} />
        </>
      )}
      {layers.security && <CCTV x={zone.x1 + 16} z={zone.z1 + 16} night={night} />}
    </group>
  );
}

/* =================== EDUCATION + HEALTHCARE =================== */
function EduHealth({ layers, night, onPick }: P) {
  const zone = zoneById("edu-health");
  const r = rect(zone);
  const rng = useMemo(() => makeRng(881), []);
  const trees = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        x: zone.x1 + 8 + rng() * (r.w - 16),
        z: zone.z1 + 8 + rng() * (r.d - 16),
        s: 0.7 + rng() * 0.4,
        kind: (i % 3) as 0 | 1 | 2,
      })),
    [rng, zone, r],
  );
  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color={night ? "#2c3a2c" : "#8fae74"} y={0.05} />
      <Pickable
        info={{
          title: "EcoLife Smart School (Educational Campus)",
          lines: [
            "Multi-wing digital classroom blocks",
            "Administration building with atrium",
            "Football ground, running track, tennis & basketball courts",
            "Rooftop solar, landscaped campus and parking",
          ],
        }}
        onPick={onPick}
      >
        {layers.buildings && <SchoolCampus x={zone.x1 + 130} z={zone.z1 + 96} night={night} labels={layers.labels} />}
      </Pickable>
      <Pickable
        info={{
          title: "Multi-Specialty Hospital with AI Elder Care",
          lines: [
            "7-floor hospital with glass facade",
            "Emergency entrance and ambulance bay",
            "Rooftop helipad and backup battery power",
            "Pharmacy, diagnostics and AI elder-care wing",
          ],
        }}
        onPick={onPick}
      >
        {layers.buildings && <Hospital x={zone.x2 - 100} z={zone.z2 - 74} night={night} labels={layers.labels} />}
      </Pickable>
      {layers.parks && <Grove items={trees} night={night} />}
      {layers.security && <CCTV x={zone.x1 + 14} z={zone.z1 + 14} night={night} />}
    </group>
  );
}

/* =================== UTILITIES: SOLAR + POWER =================== */
function PowerZone({ layers, night, onPick }: P) {
  const zone = zoneById("utility");
  const r = rect(zone);
  const subX = zone.x2 - 100;
  const subZ = zone.z2 - 62;
  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color="#a8a49a" y={0.05} />

      {layers.solar && (
        <Pickable
          info={{
            title: "Solar Energy Farm",
            lines: [
              "Large-scale PV array field with tracker rows",
              "Inverter stations and maintenance paths",
              "Security fencing and monitoring",
              "Feeds battery storage and the smart grid",
            ],
          }}
          onPick={onPick}
        >
          <SolarFarm x={zone.x1 + 128} z={r.cz - 18} w={220} d={150} night={night} labels={layers.labels} />
        </Pickable>
      )}

      {layers.power && (
        <group>
          <Pickable
            info={{
              title: "Battery Energy Storage",
              lines: ["Stores surplus solar generation", "Night supply and peak shaving", "Feeds the grid substation"],
            }}
            onPick={onPick}
          >
            <BatteryStorage x={zone.x1 + 90} z={zone.z2 - 46} night={night} />
          </Pickable>

          <Pickable
            info={{
              title: "Smart Grid Power Substation",
              lines: [
                "HV gantries, busbars and power transformers",
                "Automatic fault detection & remote monitoring",
                "Underground distribution to every sector",
                "SOLAR → BATTERY → SUBSTATION → SMART GRID → TOWNSHIP",
              ],
            }}
            onPick={onPick}
          >
            <Substation x={subX} z={subZ} night={night} labels={layers.labels} />
          </Pickable>

          {/* external grid transmission line */}
          {[-620, -500, -380, -260].map((x, i) => (
            <PowerTower key={i} x={x} z={-540} />
          ))}
          {[-620, -500, -380].map((x, i) => (
            <group key={i}>
              <Cable from={[x, 31, -540]} to={[[-500, -380, -260][i]!, 31, -540]} sag={7} />
              <Cable from={[x, 25, -540]} to={[[-500, -380, -260][i]!, 25, -540]} sag={7} />
            </group>
          ))}
          <PowerTower x={-260} z={-460} />
          <Cable from={[-260, 31, -540]} to={[-260, 31, -460]} sag={4} />
          <Cable from={[-260, 31, -460]} to={[subX - 60, 22, subZ - 20]} sag={7} />
          {/* generation → storage → substation flow */}
          <PipeRun from={[zone.x1 + 128, r.cz + 40]} to={[zone.x1 + 90, zone.z2 - 46]} y={2.2} radius={1} color="#f2c14e" />
          <PipeRun from={[zone.x1 + 90, zone.z2 - 46]} to={[subX, subZ]} y={2.2} radius={1} color="#f2c14e" />
          {/* underground distribution spine */}
          <PipeRun from={[subX, subZ]} to={[-120, -240]} y={0.4} radius={0.8} color="#f2c14e" />
          <PipeRun from={[-120, -240]} to={[-120, 400]} y={0.4} radius={0.8} color="#f2c14e" />
          <PipeRun from={[-120, 0]} to={[420, 0]} y={0.4} radius={0.8} color="#f2c14e" />
        </group>
      )}
      {layers.labels && (
        <Html position={[r.cx, 52, zone.z1 + 18]} center distanceFactor={520}>
          <div className="zone-label">UTILITIES ZONE – ENERGY</div>
        </Html>
      )}
    </group>
  );
}

/* =================== WATER + WASTE ZONE =================== */
function WaterWasteZone({ layers, night, onPick }: P) {
  const zone = zoneById("waterzone");
  const r = rect(zone);
  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color="#9aa0a4" y={0.05} />
      {layers.waterNet && (
        <Pickable
          info={{
            title: "Water Recycling & Rainwater Harvesting Plant",
            lines: [
              "Clarifiers, aeration basins and filtration",
              "Rainwater harvesting and storage reservoirs",
              "Pumping station and smart irrigation network",
              "RAINWATER → COLLECTION → TREATMENT → STORAGE → REUSE",
            ],
          }}
          onPick={onPick}
        >
          <WaterPlant x={zone.x1 + 130} z={r.cz} night={night} labels={layers.labels} />
        </Pickable>
      )}
      {layers.waterNet && (
        <group>
          <PipeRun from={[zone.x1 + 130, zone.z2 - 40]} to={[-120, -240]} y={0.5} radius={0.9} />
          <PipeRun from={[-120, -240]} to={[-120, 420]} y={0.5} radius={0.9} />
          <PipeRun from={[-120, 0]} to={[430, 0]} y={0.5} radius={0.9} />
        </group>
      )}
      {layers.waste && (
        <Pickable
          info={{
            title: "Waste Management & Recycling Centre",
            lines: [
              "Segregation shed and recycling hall",
              "Composting windrows and service yard",
              "Colour-coded collection containers",
              "Electric waste collection fleet",
            ],
          }}
          onPick={onPick}
        >
          <WasteCentre x={zone.x2 - 105} z={r.cz + 10} night={night} labels={layers.labels} />
        </Pickable>
      )}
    </group>
  );
}

/* =================== SPORTS =================== */
function Sports({ layers, night, onPick }: P) {
  const zone = zoneById("sports");
  const r = rect(zone);
  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color={night ? "#26401f" : "#6f9f5c"} y={0.05} />
      <Pickable info={{ title: zone.name, lines: zone.details }} onPick={onPick}>
        <group>
          <Stadium x={zone.x1 + 130} z={zone.z1 + 90} night={night} labels={layers.labels} />
          {/* courts */}
          {[0, 1, 2].map((i) => (
            <group key={i}>
              <Pad x={zone.x2 - 60} z={zone.z1 + 40 + i * 42} w={44} d={28} color={i === 1 ? "#2f6ac9" : "#c96a3d"} y={0.1} />
              <Pad x={zone.x2 - 60} z={zone.z1 + 40 + i * 42} w={42} d={1} color="#eae6d8" y={0.13} />
            </group>
          ))}
          {/* pool + club house + gym */}
          <mesh position={[zone.x1 + 70, 0.12, zone.z2 - 46]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat(night)}>
            <planeGeometry args={[54, 28]} />
          </mesh>
          <Pad x={zone.x1 + 70} z={zone.z2 - 46} w={66} d={40} color="#d8d2c4" y={0.09} />
          {layers.buildings && (
            <>
              <MidRise x={zone.x1 + 150} z={zone.z2 - 44} w={58} d={26} floors={3} night={night} solar={layers.solar} color="#f0e2c8" />
              <MidRise x={zone.x2 - 60} z={zone.z2 - 40} w={40} d={20} floors={2} night={night} solar={layers.solar} color="#e6d3b4" garden={false} />
            </>
          )}
          <Amphitheatre x={r.cx + 40} z={zone.z2 - 52} rot={Math.PI} />
        </group>
      </Pickable>
      {layers.parks && (
        <Grove
          items={Array.from({ length: 40 }, (_, i) => ({
            x: zone.x1 + 12 + ((i * 37) % (r.w - 24)),
            z: zone.z1 + 10 + ((i * 53) % 30),
            s: 0.8,
            kind: (i % 3) as 0 | 1 | 2,
          }))}
          night={night}
        />
      )}
    </group>
  );
}

/* =================== COMMUNITY + ENTRANCE =================== */
function Community({ layers, night, onPick }: P) {
  const zone = zoneById("community");
  const r = rect(zone);
  return (
    <group>
      <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color="#c6c1ad" y={0.05} />
      {layers.buildings && (
        <group>
          <Pickable info={{ title: "Police Station", lines: ["Township law & order", "Linked to central control room", "Emergency response unit"] }} onPick={onPick}>
            <MidRise x={zone.x1 + 54} z={zone.z1 + 44} w={44} d={22} floors={3} night={night} solar={layers.solar} color="#b9c8da" garden={false} />
          </Pickable>
          <Pickable info={{ title: "Fire Station", lines: ["Fire & smoke detection network", "Rapid response vehicles", "Connected to SOS emergency points"] }} onPick={onPick}>
            <MidRise x={zone.x1 + 130} z={zone.z1 + 44} w={44} d={22} floors={2} night={night} color="#dd8c7c" garden={false} />
          </Pickable>
          <Pickable info={{ title: "Central Control Room & Data Centre", lines: ["Township cloud / data centre", "Centralised CCTV & IoT monitoring", "Public Wi-Fi and fiber backbone"] }} onPick={onPick}>
            <OfficeTower x={zone.x2 - 60} z={zone.z1 + 56} w={26} d={22} floors={6} night={night} solar={layers.solar} />
          </Pickable>
          <Pickable info={{ title: "Community Hall & Club House", lines: ["Events and gatherings", "Gym and indoor games", "Shopping complex adjacent"] }} onPick={onPick}>
            <MidRise x={r.cx} z={r.cz + 30} w={92} d={30} floors={3} night={night} solar={layers.solar} color="#f0e2c8" />
          </Pickable>
        </group>
      )}

      {/* main entrance plaza + gate */}
      <Pad x={-120} z={455} w={130} d={40} color="#d8d2c4" y={0.08} />
      <Pickable
        info={{
          title: "ECO-LIFE SMART TOWNSHIP – Main Entrance",
          lines: [
            "Smart access gate with boom barriers",
            "Number plate recognition (ANPR)",
            "CCTV + visitor management system",
            "24x7 manned security booth",
          ],
        }}
        onPick={onPick}
      >
        <group position={[-120, 0, 470]}>
          {[-30, 30].map((dx) => (
            <mesh key={dx} position={[dx, 8, 0]} material={concreteMat("#e6dfd0")}>
              <boxGeometry args={[7, 16, 7]} />
            </mesh>
          ))}
          <mesh position={[0, 18, 0]} material={concreteMat("#2f6f52")}>
            <boxGeometry args={[70, 5, 5]} />
          </mesh>
          <mesh
            position={[0, 18, 2.8]}
            material={
              new THREE.MeshStandardMaterial({
                color: "#9df0c4",
                emissive: new THREE.Color("#4fe0a0"),
                emissiveIntensity: night ? 2 : 0.6,
              })
            }
          >
            <planeGeometry args={[64, 3.4]} />
          </mesh>
          <mesh position={[-42, 3, 0]} material={concreteMat("#dcd3c2")}>
            <boxGeometry args={[14, 6, 12]} />
          </mesh>
          {[-14, 14].map((dx) => (
            <mesh key={dx} position={[dx, 3, -8]} material={concreteMat("#e05f5f")}>
              <boxGeometry args={[18, 0.8, 0.8]} />
            </mesh>
          ))}
          <CCTV x={34} z={-6} night={night} />
        </group>
      </Pickable>
      {layers.labels && (
        <Html position={[-120, 34, 470]} center distanceFactor={430}>
          <div className="gate-label">ECO-LIFE SMART TOWNSHIP</div>
        </Html>
      )}
      {layers.transport && (
        <>
          <Parking x={r.cx + 110} z={zone.z2 - 40} cols={8} rows={2} />
          <EVStation x={zone.x1 + 60} z={zone.z2 - 34} night={night} labels={layers.labels} bays={6} />
        </>
      )}
      {layers.parks && (
        <Grove
          items={Array.from({ length: 46 }, (_, i) => ({
            x: zone.x1 + 14 + ((i * 41) % (r.w - 28)),
            z: zone.z1 + 88 + ((i * 29) % 60),
            s: 0.75,
            kind: (i % 3) as 0 | 1 | 2,
          }))}
          night={night}
        />
      )}
      {layers.security && (
        <>
          <CCTV x={zone.x1 + 12} z={zone.z2 - 12} night={night} />
          <CCTV x={zone.x2 - 12} z={zone.z2 - 12} night={night} />
        </>
      )}
    </group>
  );
}

/* =================== FUTURE EXPANSION =================== */
function Future({ onPick, layers, night }: P) {
  const zone = zoneById("future");
  const r = rect(zone);
  return (
    <group>
      <Pickable info={{ title: zone.name, lines: zone.details }} onPick={onPick}>
        <group>
          <Pad x={r.cx} z={r.cz} w={r.w} d={r.d} color={night ? "#33402f" : "#96ad72"} y={0.05} />
          <mesh position={[r.cx, 0.09, r.cz]} rotation={[-Math.PI / 2, 0, 0]} material={padMat("#9c8fb5", 0.3)}>
            <planeGeometry args={[r.w - 16, r.d - 16]} />
          </mesh>
        </group>
      </Pickable>
      {/* dashed future road grid + green buffer */}
      {Array.from({ length: 12 }).map((_, i) => (
        <Pad key={`h${i}`} x={r.cx - 120 + i * 22} z={r.cz} w={12} d={7} color="#7d838a" y={0.1} />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <Pad key={`v${i}`} x={r.cx} z={r.cz - 80 + i * 22} w={7} d={12} color="#7d838a" y={0.1} />
      ))}
      <Hedge x={r.cx} z={zone.z2 - 6} w={r.w - 20} d={2.4} />
      {layers.parks && (
        <Grove
          items={Array.from({ length: 24 }, (_, i) => ({
            x: zone.x1 + 14 + ((i * 37) % (r.w - 28)),
            z: zone.z1 + 12 + ((i * 23) % 24),
            s: 0.8,
            kind: 1 as const,
          }))}
          night={night}
        />
      )}
      {layers.labels && (
        <Html position={[r.cx, 20, r.cz]} center distanceFactor={470}>
          <div className="zone-label future">FUTURE EXPANSION – 6%</div>
        </Html>
      )}
    </group>
  );
}

/* =================== TRAFFIC =================== */
function Traffic({ layers }: { layers: Layers }) {
  if (!layers.transport) return null;
  const inner: [number, number][] = [
    [-108, -228],
    [258, -228],
    [258, 228],
    [-108, 228],
  ];
  const innerRev: [number, number][] = [
    [-132, 228],
    [-132, -252],
    [282, -252],
    [282, 228],
  ];
  const outer: [number, number][] = [
    [-568, -468],
    [568, -468],
    [568, 468],
    [-568, 468],
  ];
  const busLane: [number, number][] = [
    [-98, 470],
    [-98, -230],
    [292, -230],
    [292, 200],
    [-98, 200],
  ];
  const colors = ["#c94f4f", "#3d6ac9", "#e0d0b0", "#2f9e6f", "#d6a83d", "#8f5fc9"];
  return (
    <group>
      {colors.map((c, i) => (
        <Mover key={`a${i}`} path={inner} speed={26 + i * 3} offset={i * 220}>
          <Car color={c} />
        </Mover>
      ))}
      {colors.slice(0, 4).map((c, i) => (
        <Mover key={`b${i}`} path={innerRev} speed={22 + i * 4} offset={i * 300}>
          <Car color={c} />
        </Mover>
      ))}
      {colors.slice(0, 3).map((c, i) => (
        <Mover key={`c${i}`} path={outer} speed={34 + i * 5} offset={i * 700}>
          <Car color={c} />
        </Mover>
      ))}
      <Mover path={busLane} speed={20}>
        <Bus />
      </Mover>
      <Mover path={busLane} speed={20} offset={900}>
        <Bus color="#2f7fb0" />
      </Mover>
      <Mover path={outer} speed={18} offset={1500}>
        <Truck color="#5c8f5c" />
      </Mover>
    </group>
  );
}

/* =================== DIGITAL =================== */
function Digital({ layers, night }: { layers: Layers; night: boolean }) {
  if (!layers.digital) return null;
  return (
    <group>
      {ARTERIAL_X.map((x) => (
        <Pad key={x} x={x + 30} z={0} w={2.5} d={SITE.d} color="#35e0ff" y={0.22} opacity={0.75} />
      ))}
      {ARTERIAL_Z.map((z) => (
        <Pad key={z} x={0} z={z + 30} w={SITE.w} d={2.5} color="#35e0ff" y={0.22} opacity={0.75} />
      ))}
      {[
        [-120, 120],
        [270, -120],
        [-120, -360],
        [270, 330],
        [0, 0],
      ].map(([x, z], i) => (
        <group key={i} position={[x! + 34, 0, z!]}>
          <mesh position={[0, 5, 0]} material={concreteMat("#6f767d")}>
            <cylinderGeometry args={[0.3, 0.4, 10, 6]} />
          </mesh>
          <mesh
            position={[0, 11, 0]}
            material={
              new THREE.MeshStandardMaterial({
                color: "#0d2b3a",
                emissive: new THREE.Color("#35e0ff"),
                emissiveIntensity: night ? 2 : 0.9,
              })
            }
          >
            <boxGeometry args={[7, 4, 0.5]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* =================== SECURITY =================== */
function Security({ layers, night }: { layers: Layers; night: boolean }) {
  if (!layers.security) return null;
  const pts: [number, number][] = [];
  for (const x of ARTERIAL_X) for (const z of ARTERIAL_Z) pts.push([x + 34, z + 34]);
  pts.push([-560, -460], [560, -460], [560, 460], [-560, 460]);
  return (
    <group>
      {pts.map(([x, z], i) => (
        <CCTV key={i} x={x} z={z} rot={i * 0.6} night={night} />
      ))}
      {[
        [-300, 30],
        [120, -270],
        [420, 250],
        [-120, 300],
      ].map(([x, z], i) => (
        <group key={i} position={[x!, 0, z!]}>
          <mesh position={[0, 2, 0]} material={concreteMat("#c9302c")}>
            <cylinderGeometry args={[0.5, 0.6, 4, 8]} />
          </mesh>
          <mesh
            position={[0, 4.4, 0]}
            material={
              new THREE.MeshStandardMaterial({
                color: "#ff5a5a",
                emissive: new THREE.Color("#ff2d2d"),
                emissiveIntensity: night ? 3 : 1,
              })
            }
          >
            <sphereGeometry args={[0.9, 10, 10]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* =================== TOWNSHIP =================== */
const RES_KIND: Record<string, ResKind> = {
  "res-a": "tower",
  "res-b": "mid",
  "res-c": "villa",
  "res-d": "mixed",
};

export function Township({ layers, night, onPick }: P) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={concreteMat(night ? "#16241a" : "#5e8f4f")}>
        <planeGeometry args={[SITE.w + 600, SITE.d + 600]} />
      </mesh>
      <Pad x={0} z={0} w={SITE.w} d={SITE.d} color={night ? "#1f3a24" : "#6f9f5c"} y={0.02} />

      {layers.roads && <Roads night={night} />}

      {ZONES.filter((z) => z.kind === "residential").map((z) => (
        <ResidentialZone
          key={z.id}
          id={z.id}
          kind={RES_KIND[z.id] ?? "mid"}
          layers={layers}
          night={night}
          onPick={onPick}
        />
      ))}
      <EcoPark layers={layers} night={night} onPick={onPick} />
      <Commercial layers={layers} night={night} onPick={onPick} />
      <EduHealth layers={layers} night={night} onPick={onPick} />
      <PowerZone layers={layers} night={night} onPick={onPick} />
      <WaterWasteZone layers={layers} night={night} onPick={onPick} />
      <Sports layers={layers} night={night} onPick={onPick} />
      <Community layers={layers} night={night} onPick={onPick} />
      <Future layers={layers} night={night} onPick={onPick} />
      <Traffic layers={layers} />
      <Digital layers={layers} night={night} />
      <Security layers={layers} night={night} />
    </group>
  );
}

export const SKY = (night: boolean) => new THREE.Color(night ? "#080f1c" : "#bcdcf2");
export { glassMat, solarMat };
