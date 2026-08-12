import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Canvas } from "@react-three/fiber";
import { Sky } from "@react-three/drei";
import * as THREE from "three";
import { Township, type Layers } from "@/components/township/Township";
import { CameraRig, type ViewMode } from "@/components/township/CameraRig";
import type { PickInfo } from "@/components/township/parts";
import { LAND_USE } from "@/lib/township/layout";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Eco-Life Smart Township | Interactive 3D Masterplan" },
      {
        name: "description",
        content:
          "Explore Eco-Life Smart Township — a 300-acre smart, sustainable 3D masterplan with solar power, smart grid, water recycling and walk-through mode.",
      },
      { property: "og:title", content: "Eco-Life Smart Township – 3D Masterplan" },
      {
        property: "og:description",
        content:
          "Interactive 3D digital twin of a 300-acre smart & sustainable township: residential, commercial, utilities, solar farm, smart grid and more.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const DEFAULT_LAYERS: Layers = {
  buildings: true,
  roads: true,
  parks: true,
  water: true,
  solar: true,
  power: true,
  waterNet: true,
  waste: true,
  security: false,
  digital: false,
  transport: true,
  labels: true,
};

const LAYER_META: { key: keyof Layers; label: string; dot: string }[] = [
  { key: "buildings", label: "Buildings", dot: "#e4b98a" },
  { key: "roads", label: "Roads", dot: "#7b8794" },
  { key: "parks", label: "Parks & Green", dot: "#5aa860" },
  { key: "water", label: "Water Bodies", dot: "#2f8fd6" },
  { key: "solar", label: "Solar Energy", dot: "#12325e" },
  { key: "power", label: "Power Grid", dot: "#f2c14e" },
  { key: "waterNet", label: "Water Network", dot: "#4fc3f7" },
  { key: "waste", label: "Waste Management", dot: "#8d6e4a" },
  { key: "security", label: "Security & CCTV", dot: "#e05f5f" },
  { key: "digital", label: "Digital Infrastructure", dot: "#35e0ff" },
  { key: "transport", label: "Green Transport", dot: "#2f9e6f" },
  { key: "labels", label: "Zone Labels", dot: "#cfd6dc" },
];

const SIDE_TABS = ["Masterplan", "Land Use", "Infrastructure", "Sustainability"] as const;

const INFRA_ITEMS = [
  ["Solar Farm + Battery Storage", "Solar → Battery → Smart Grid → Township"],
  ["Smart Grid Substation", "Transformers, fault detection, energy monitoring"],
  ["HV Transmission Towers", "External grid interconnection + underground cabling"],
  ["Water Treatment & Recycling", "Rainwater → Collection → Treatment → Storage → Reuse"],
  ["Waste & Recycling Centre", "Segregation, composting, recycling, EV fleet"],
  ["Digital Backbone", "Optical fiber, public Wi-Fi, IoT sensors, data centre"],
  ["Security Grid", "AI CCTV, ANPR, SOS points, central control room"],
  ["Green Mobility", "Electric shuttles, EV lanes, cycle tracks, smart parking"],
];

const SUSTAIN_ITEMS = [
  ["100% smart streetlighting", "Solar-assisted LED poles with IoT dimming"],
  ["Rooftop solar on buildings", "Distributed generation across all sectors"],
  ["Rainwater harvesting", "Lake recharge + smart irrigation network"],
  ["Zero-waste target", "Source segregation, composting & recycling"],
  ["Green corridors", "13% parks linking every residential sector"],
  ["Electric mobility first", "Shuttle buses, EV charging, cycle-first streets"],
];

function Index() {
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<ViewMode>("3d");
  const [night, setNight] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [layers, setLayers] = useState<Layers>(DEFAULT_LAYERS);
  const [picked, setPicked] = useState<PickInfo | null>(null);
  const [tab, setTab] = useState<(typeof SIDE_TABS)[number]>("Masterplan");

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mode === "walk") setMode("3d");
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [mode]);

  const toggle = (k: keyof Layers) => setLayers((l) => ({ ...l, [k]: !l[k] }));
  const fog = useMemo(
    () => new THREE.Fog(night ? "#0a1120" : "#c3ddf0", 1400, 3400),
    [night],
  );

  return (
    <main className="relative h-screen w-full overflow-hidden bg-background text-foreground">
      {/* ---------- 3D SCENE ---------- */}
      <div className="absolute inset-0">
        {mounted && (
          <Canvas
            dpr={[1, 1.5]}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            camera={{ position: [-1150, 760, 1200], fov: 45, near: 1, far: 7000 }}
            onPointerMissed={() => setPicked(null)}
          >
            <color attach="background" args={[night ? "#080f1c" : "#bcdcf2"]} />
            <primitive object={fog} attach="fog" />
            {night ? (
              <>
                <ambientLight intensity={0.28} color="#94a9d6" />
                <directionalLight position={[-500, 700, -400]} intensity={0.35} color="#8fa8e0" />
              </>
            ) : (
              <>
                <Sky sunPosition={[400, 220, -300]} turbidity={5} rayleigh={1.2} />
                <ambientLight intensity={0.65} />
                <hemisphereLight args={["#cfe6ff", "#5e7a4a", 0.7]} />
                <directionalLight position={[600, 700, 400]} intensity={1.35} />
                <directionalLight position={[-500, 450, -400]} intensity={0.4} color="#dce8ff" />
              </>
            )}
            <Township layers={layers} night={night} onPick={setPicked} />
            <CameraRig mode={mode} resetKey={resetKey} />
          </Canvas>
        )}
      </div>

      {/* ---------- TOP BAR ---------- */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-4">
        <div className="panel pointer-events-auto px-5 py-3">
          <h1 className="font-display text-lg leading-tight tracking-[0.18em] text-accent-foreground">
            ECO-LIFE SMART TOWNSHIP
          </h1>
          <p className="mt-0.5 text-[11px] tracking-[0.22em] text-muted-foreground">
            300 ACRE SMART &amp; SUSTAINABLE TOWNSHIP · INTERACTIVE 3D MASTERPLAN
          </p>
        </div>

        {/* right controls */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="panel flex flex-wrap justify-end gap-1.5 p-2">
            <button className={`ctrl ${mode === "3d" ? "ctrl-on" : ""}`} onClick={() => setMode("3d")}>
              3D View
            </button>
            <button className={`ctrl ${mode === "walk" ? "ctrl-on" : ""}`} onClick={() => setMode("walk")}>
              Walk Mode
            </button>
            <button className={`ctrl ${mode === "top" ? "ctrl-on" : ""}`} onClick={() => setMode("top")}>
              Top View
            </button>
            <button
              className="ctrl"
              onClick={() => {
                setMode("3d");
                setResetKey((k) => k + 1);
              }}
            >
              Reset View
            </button>
            <button className={`ctrl ${night ? "ctrl-on" : ""}`} onClick={() => setNight((n) => !n)}>
              {night ? "Day Mode" : "Night Mode"}
            </button>
          </div>

          {/* layer control */}
          <div className="panel max-h-[52vh] w-56 overflow-y-auto p-3">
            <p className="mb-2 text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
              LAYER CONTROL
            </p>
            <div className="space-y-1">
              {LAYER_META.map((l) => (
                <button key={l.key} className="layer-row" onClick={() => toggle(l.key)}>
                  <span className={`box ${layers[l.key] ? "box-on" : ""}`} />
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: l.dot }} />
                  <span className="truncate">{l.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ---------- LEFT PANEL ---------- */}
      <aside className="pointer-events-auto absolute left-4 top-28 z-20 w-72">
        <div className="panel overflow-hidden">
          <div className="flex border-b border-border/60">
            {SIDE_TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 px-1 py-2 text-[10px] font-semibold tracking-wider transition-colors ${
                  tab === t ? "bg-primary/15 text-accent-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="max-h-[58vh] overflow-y-auto p-4 text-xs">
            {tab === "Masterplan" && (
              <div className="space-y-2.5">
                <p className="text-muted-foreground">
                  Grid-planned township on a rectangular 300-acre site with arterial, secondary and
                  residential road hierarchy, green corridors and clearly separated functional zones.
                </p>
                <ul className="space-y-1.5">
                  {[
                    "Residential Sectors A–E",
                    "Central Eco Park & Lake",
                    "Commercial Hub & EcoLife Mall",
                    "Education & Healthcare Campus",
                    "Utilities: Solar, Grid, Water, Waste",
                    "Sports & Recreation Zone",
                    "Community Services & Entrance Plaza",
                    "Future Expansion Reserve",
                  ].map((s) => (
                    <li key={s} className="flex gap-2 text-foreground/85">
                      <span className="text-primary">▸</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {tab === "Land Use" && (
              <div className="space-y-3">
                <p className="text-[10px] font-semibold tracking-[0.2em] text-muted-foreground">
                  LAND USE DISTRIBUTION
                </p>
                {LAND_USE.map((l) => (
                  <div key={l.label}>
                    <div className="flex items-center justify-between text-foreground/90">
                      <span>{l.label}</span>
                      <span className="font-semibold">{l.pct}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full" style={{ width: `${l.pct * 2.2}%`, background: l.color }} />
                    </div>
                  </div>
                ))}
                <p className="pt-1 text-[10px] text-muted-foreground">Total site area: 300 acres (≈1.21 km²)</p>
              </div>
            )}

            {tab === "Infrastructure" && (
              <ul className="space-y-2.5">
                {INFRA_ITEMS.map(([t, d]) => (
                  <li key={t}>
                    <p className="font-semibold text-foreground/95">{t}</p>
                    <p className="text-muted-foreground">{d}</p>
                  </li>
                ))}
              </ul>
            )}

            {tab === "Sustainability" && (
              <ul className="space-y-2.5">
                {SUSTAIN_ITEMS.map(([t, d]) => (
                  <li key={t}>
                    <p className="font-semibold text-foreground/95">{t}</p>
                    <p className="text-muted-foreground">{d}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>

      {/* ---------- INFO CARD ---------- */}
      {picked && (
        <div className="pointer-events-auto absolute bottom-16 left-1/2 z-20 w-[min(420px,90vw)] -translate-x-1/2">
          <div className="panel p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-sm tracking-widest text-accent-foreground">{picked.title}</h2>
              <button className="ctrl px-2 py-0.5" onClick={() => setPicked(null)}>
                ✕
              </button>
            </div>
            <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
              {picked.lines.map((l) => (
                <li key={l} className="flex gap-2">
                  <span className="text-primary">•</span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ---------- HINTS ---------- */}
      <div className="pointer-events-none absolute bottom-16 right-4 z-20 max-w-[220px]">
        <div className="panel p-3 text-[11px] text-muted-foreground">
          {mode === "walk" ? (
            <>
              <p className="font-semibold text-foreground">Walk Mode</p>
              <p>Click the scene to lock the mouse. W/A/S/D to move, mouse to look, Shift to sprint, Esc to exit.</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-foreground">Controls</p>
              <p>Drag to rotate · Wheel to zoom · Right-drag to pan · Click a zone or building for details.</p>
            </>
          )}
        </div>
      </div>

      {/* ---------- FOOTER ---------- */}
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3">
        <div className="panel px-6 py-1.5 text-[11px] font-semibold tracking-[0.34em] text-accent-foreground">
          300 ACRES | SMART | SUSTAINABLE | CONNECTED
        </div>
      </footer>
    </main>
  );
}
