// Master layout data for ECO-LIFE SMART TOWNSHIP (300 acres)
// Site: 1200 x 1000 units (1 unit = 1 m) ~= 296 acres. Strict GRID / LINEAR plan.

export const SITE = { w: 1200, d: 1000 };
export const HALF = { x: SITE.w / 2, z: SITE.d / 2 };

export type ZoneKind =
  | "residential"
  | "park"
  | "commercial"
  | "education"
  | "healthcare"
  | "utility"
  | "future"
  | "recreation"
  | "community";

export type Zone = {
  id: string;
  name: string;
  kind: ZoneKind;
  x1: number;
  x2: number;
  z1: number;
  z2: number;
  color: string;
  details: string[];
};

export const rect = (z: { x1: number; x2: number; z1: number; z2: number }) => ({
  cx: (z.x1 + z.x2) / 2,
  cz: (z.z1 + z.z2) / 2,
  w: z.x2 - z.x1,
  d: z.z2 - z.z1,
});

/* ---------------- Land use ---------------- */
export const LAND_USE = [
  { label: "Residential", pct: 40, color: "#e4b98a" },
  { label: "Parks & Green Spaces", pct: 13, color: "#5aa860" },
  { label: "Roads & Transport", pct: 15, color: "#7b8794" },
  { label: "Commercial", pct: 10, color: "#5ec7e8" },
  { label: "Educational & Healthcare", pct: 8, color: "#e8746f" },
  { label: "Utilities & Infrastructure", pct: 8, color: "#c9a227" },
  { label: "Future Expansion", pct: 6, color: "#9c8fb5" },
];

/* ---------------- Roads (grid) ---------------- */
// Arterial verticals and horizontals split the site into a clean 3 x 4 block grid.
export const ARTERIAL_X = [-120, 270];
export const ARTERIAL_Z = [-240, 0, 240];
export const ARTERIAL_W = 44;
export const SECONDARY_W = 22;

/* ---------------- Zones ---------------- */
export const ZONES: Zone[] = [
  {
    id: "utility",
    name: "Solar Energy Farm & Smart Grid Substation",
    kind: "utility",
    x1: -590,
    x2: -160,
    z1: -490,
    z2: -265,
    color: "#8d9299",
    details: [
      "8% of total township area",
      "Large solar array field + inverter stations",
      "Battery energy storage compound",
      "Smart grid substation, transformers & HV gantries",
      "SOLAR → BATTERY → SUBSTATION → SMART GRID → TOWNSHIP",
    ],
  },
  {
    id: "waterzone",
    name: "Water Recycling & Waste Management Zone",
    kind: "utility",
    x1: -120,
    x2: 270,
    z1: -490,
    z2: -265,
    color: "#7f868d",
    details: [
      "Rainwater harvesting & water recycling plant",
      "Clarifiers, aeration basins, storage reservoirs",
      "Pumping station feeding the township water network",
      "Waste segregation, composting & recycling centre",
    ],
  },
  {
    id: "future",
    name: "FUTURE EXPANSION – 6%",
    kind: "future",
    x1: 310,
    x2: 590,
    z1: -490,
    z2: -265,
    color: "#9c8fb5",
    details: [
      "Reserved land – no permanent structures",
      "Planned road connections already provided",
      "Green buffer to existing sectors",
      "Phase-2 residential & institutional growth",
    ],
  },
  {
    id: "res-a",
    name: "Residential Sector A – High-Rise Towers",
    kind: "residential",
    x1: -590,
    x2: -145,
    z1: -210,
    z2: -30,
    color: "#e4b98a",
    details: [
      "Part of 40% residential land use",
      "8–15 floor apartment towers with balconies",
      "Rooftop solar on every building",
      "Landscaped courtyards, play areas, cycle tracks",
    ],
  },
  {
    id: "ecopark",
    name: "Central Eco Park, Lake & Green Corridor",
    kind: "park",
    x1: -95,
    x2: 248,
    z1: -210,
    z2: -30,
    color: "#5aa860",
    details: [
      "Core of the 13% green network",
      "Rainwater-fed lake and dense tree plantation",
      "Walking + cycling loops, seating and play areas",
      "Continuous corridor linking every sector",
    ],
  },
  {
    id: "edu-health",
    name: "Education & Healthcare Campus",
    kind: "education",
    x1: 292,
    x2: 590,
    z1: -210,
    z2: -30,
    color: "#e8a06f",
    details: [
      "8% of township area",
      "Smart School with digital classrooms + sports ground",
      "Multi-specialty smart hospital, emergency wing, helipad",
      "Pharmacy and AI-based Elder Care System",
    ],
  },
  {
    id: "res-b",
    name: "Residential Sector B – Mid-Rise",
    kind: "residential",
    x1: -590,
    x2: -145,
    z1: 30,
    z2: 210,
    color: "#e4b98a",
    details: [
      "4–8 floor apartment blocks with rooftop gardens",
      "Internal residential streets and walkways",
      "Smart streetlights and IoT sensors",
      "Green pockets between every cluster",
    ],
  },
  {
    id: "commercial",
    name: "Commercial Hub – EcoLife Mall",
    kind: "commercial",
    x1: -95,
    x2: 248,
    z1: 30,
    z2: 210,
    color: "#5ec7e8",
    details: [
      "10% of township area",
      "EcoLife Mall with curved glass atrium",
      "Smart office towers and retail street",
      "Food court, public plaza, smart parking, EV bays",
    ],
  },
  {
    id: "res-c",
    name: "Residential Sector C – Villas",
    kind: "residential",
    x1: 292,
    x2: 590,
    z1: 30,
    z2: 210,
    color: "#eec49a",
    details: [
      "Low-density villa plots and row houses",
      "Private gardens + rooftop solar",
      "Bicycle and pedestrian priority streets",
    ],
  },
  {
    id: "res-d",
    name: "Residential Sector D – Mixed Density",
    kind: "residential",
    x1: -590,
    x2: -145,
    z1: 265,
    z2: 480,
    color: "#e4b98a",
    details: [
      "High-rise towers with mid-rise and row houses",
      "Rooftop solar + rainwater harvesting",
      "Neighbourhood park, play areas and gardens",
    ],
  },
  {
    id: "community",
    name: "Community Services & Entrance Plaza",
    kind: "community",
    x1: -95,
    x2: 250,
    z1: 265,
    z2: 480,
    color: "#d8cfa8",
    details: [
      "Police station, fire station, central control room",
      "Community hall, club house, gym",
      "Pharmacy and shopping complex",
      "Main entrance plaza and visitor management",
    ],
  },
  {
    id: "sports",
    name: "Sports & Recreation District",
    kind: "recreation",
    x1: 292,
    x2: 590,
    z1: 265,
    z2: 480,
    color: "#4f9c63",
    details: [
      "Stadium with spectator seating and floodlights",
      "Basketball, tennis & badminton courts",
      "Gym, swimming pool, club house",
      "Amphitheatre, food court and children's play area",
    ],
  },
];


export const zoneById = (id: string) => ZONES.find((z) => z.id === id)!;

/* ---------------- deterministic pseudo random ---------------- */
export function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export type Box = {
  key: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  solar?: boolean | undefined;
  windows?: boolean | undefined;
};

/** Grid-fill a zone with buildings, leaving internal streets. */
export function fillBlocks(
  zone: Zone,
  opts: {
    cols: number;
    rows: number;
    seed: number;
    minH: number;
    maxH: number;
    fill?: number;
    palette: string[];
    solar?: boolean;
  },
): Box[] {
  const r = makeRng(opts.seed);
  const { cols, rows } = opts;
  const pad = 16;
  const gw = (zone.x2 - zone.x1 - pad * 2) / cols;
  const gd = (zone.z2 - zone.z1 - pad * 2) / rows;
  const out: Box[] = [];
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      if (r() > (opts.fill ?? 0.85)) continue;
      const cx = zone.x1 + pad + gw * (i + 0.5);
      const cz = zone.z1 + pad + gd * (j + 0.5);
      const w = gw * (0.5 + r() * 0.2);
      const d = gd * (0.5 + r() * 0.2);
      out.push({
        key: `${zone.id}-${i}-${j}`,
        x: cx,
        z: cz,
        w,
        d,
        h: opts.minH + r() * (opts.maxH - opts.minH),
        color: opts.palette[Math.floor(r() * opts.palette.length)] ?? "#e0d0b8",
        solar: opts.solar,
        windows: true,
      });
    }
  }
  return out;
}

export const RES_PALETTE = ["#e8d3b6", "#dcc4a4", "#efe0c8", "#d9c0a0", "#e7cbb0"];
export const GLASS_PALETTE = ["#8fd3ea", "#7cc3e0", "#a8dced", "#6fb8d8"];
