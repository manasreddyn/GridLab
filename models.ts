import { gateLabs } from "./gateModels.ts";
import { additional } from "./additional.ts";
type Values = Record<string, number>;
type Field = [string, number, number, number, number, string[]?];
export type Model = {
  title: string;
  fields: Field[];
  explain: string;
  guide: string;
  challenge: string;
  solve: (x: number[]) => Values;
};
const arrangement: Field = [
  "Layout",
  0,
  2,
  1,
  0,
  ["Equilateral", "Flat, transposed", "Two-wire loop"],
];
const geometry: Field[] = [
  arrangement,
  ["Spacing (m)", 1, 15, 0.1, 4],
  ["Radius (mm)", 2, 40, 0.5, 10],
];
const gmd = (m: number, d: number) => (m === 1 ? d * Math.cbrt(2) : d);
function performance([medium, v, p, f, r, l, c]: number[]): Values {
  // Per-phase nominal pi. Vr is the reference. kV, MW, kA and ohms.
  const x = 0.314159265 * l,
    b = medium * Math.PI * 1e-4 * c;
  const ar = 1 - (x * b) / 2,
    ai = (r * b) / 2,
    q = p * Math.tan(Math.acos(f));
  const u = (r * p + x * q) / 3,
    w = (x * p - r * q) / 3;
  const a = ar * ar + ai * ai,
    h = (v * v) / 3 - 2 * (ar * u + ai * w);
  const disc = h * h - 4 * a * (u * u + w * w);
  if (disc < 0 || h <= 0) return {};
  const vr = Math.sqrt((h + Math.sqrt(disc)) / (2 * a)),
    ir = p / (3 * vr),
    ii = -q / (3 * vr) + (b * vr) / 2;
  const re = vr + r * ir - x * ii,
    im = r * ii + x * ir;
  const sr = ir - (b * im) / 2,
    si = ii + (b * re) / 2;
  return {
    "Receiving kV": vr * Math.sqrt(3),
    "Sending A": Math.hypot(sr, si) * 1000,
    "Regulation %": 100 * (v / Math.sqrt(3 * a) / vr - 1),
    "Efficiency %": (100 * p) / (p + 3 * r * (ir * ir + ii * ii)),
    "Vs angle °": (Math.atan2(im, re) * 180) / Math.PI,
    "Is angle °": (Math.atan2(si, sr) * 180) / Math.PI,
  };
}
export const models: Model[] = [
  {
    title: "Single-Phase and Three-Phase Power",
    fields: [
      ["Voltage (V)", 100, 1100, 5, 400],
      ["Current (A)", 1, 100, 1, 10],
      ["Power factor", 0.1, 1, 0.01, 0.8],
    ],
    guide:
      "Hold voltage and current fixed. Raise power factor toward unity and compare kW with kVA.",
    challenge:
      "Set the single-phase real power to 3.2 kW and predict the three-phase value.",
    explain:
      "Sinusoidal RMS values and a lagging load. Use line voltage and line current for balanced three-phase power. S = VI or √3 VI. P = S pf and Q = S √(1 − pf²). Reactive power falls as power factor rises at fixed current.",
    solve: ([v, i, f]) => {
      const out: Values = {};
      for (const n of [1, 3]) {
        const s = (Math.sqrt(n) * v * i) / 1000;
        out[n + "φ kW"] = s * f;
        out[n + "φ kvar"] = s * Math.sqrt(1 - f * f);
        out[n + "φ kVA"] = s;
      }
      return out;
    },
  },
  {
    title: "Per-Unit System",
    fields: [
      ["Base voltage (kV)", 1, 400, 1, 100],
      ["Base power (MVA)", 5, 500, 5, 100],
      ["Impedance (Ω)", 1, 100, 1, 10],
    ],
    guide:
      "Double the base voltage while keeping power and physical impedance fixed.",
    challenge: "Find two base pairs that make 10 Ω equal to 0.1 pu.",
    explain:
      "Three-phase bases with line voltage. Zb = V²/S and Zpu = Z/Zb. Doubling voltage quadruples the base impedance, reducing the per-unit value by a factor of four.",
    solve: ([v, p, z]) => ({
      "Impedance pu": (z * p) / v ** 2,
      "Base Ω": v ** 2 / p,
      "Actual Ω": z,
      "Base A": (p * 1000) / (Math.sqrt(3) * v),
    }),
  },
  {
    title: "Transmission Line Inductance",
    fields: [
      ...geometry,
      ["Bundle", 0, 1, 1, 0, ["Single", "Twin · 0.2 m apart"]],
    ],
    guide: "Change spacing, then compare layouts at the same adjacent spacing.",
    challenge: "Find a geometry with inductance close to 1 mH/km.",
    explain:
      "Solid nonmagnetic conductors, uniform current, no earth return. L = 0.2 ln(GMD/GMR) mH/km per conductor or phase. GMR = 0.7788r, or √(0.2 GMR) for a twin bundle with equal sharing. Flat spacing increases GMD to ∛2 times adjacent spacing. The loop includes both paths.",
    solve: ([m, d, r, t]) => {
      const g = r * 0.0007788,
        s = t ? Math.sqrt(0.2 * g) : g,
        j = 0.2 * Math.log(gmd(m, d) / s);
      return {
        [m === 2 ? "Loop mH/km" : "Phase mH/km"]: m === 2 ? 2 * j : j,
        "GMD m": gmd(m, d),
        "GMR mm": 1000 * s,
      };
    },
  },
  {
    title: "Transmission Line Capacitance",
    fields: geometry,
    guide: "Increase conductor radius and compare phase and pair capacitance.",
    challenge: "Find a spacing that gives about 10 nF/km to neutral.",
    explain:
      "Thin wires in air, no earth effect. Cn = 2πε₀/ln(GMD/r) per metre. Larger radii raise capacitance. For a flat transposed line GMD = ∛2 × spacing. Two-wire pair capacitance is half the neutral value.",
    solve: ([m, d, r]) => {
      const c = (2 * Math.PI * 8.8541878) / Math.log((gmd(m, d) * 1000) / r);
      return {
        [m === 2 ? "Pair nF/km" : "Phase nF/km"]: m === 2 ? c / 2 : c,
        "Neutral nF/km": c,
        "GMD m": gmd(m, d),
      };
    },
  },
  {
    title: "Transmission Line Performance",
    fields: [
      ["Model", 0, 1, 1, 0, ["Short", "Medium · nominal π"]],
      ["Sending voltage (kV)", 66, 400, 1, 132],
      ["Load (MW)", 1, 150, 1, 40],
      ["Power factor", 0.6, 1, 0.01, 0.9],
      ["Resistance (Ω)", 0, 30, 0.5, 8],
      ["Inductance (mH)", 0, 180, 1, 70],
      ["Capacitance (μF)", 0, 5, 0.1, 1],
    ],
    guide:
      "Compare both models. Lower power factor at fixed MW and inspect the voltage drop.",
    challenge: "At 40 MW, adjust the line to exceed 98% efficiency.",
    explain:
      "Balanced 50 Hz, lagging constant power, line-to-line kV and total per-phase R, L, C. Short lines neglect C. For nominal π use half the shunt admittance at each end. Solve Vs = (1 + ZY/2)Vr + ZIr for the high-voltage solution. Regulation compares no-load to loaded Vr at fixed Vs. More reactive current generally increases series drop and I²R losses.",
    solve: performance,
  },
  ...additional,
  ...gateLabs,
];
export const defaults = (i: number) => models[i].fields.map((f) => f[4]);
export const valid = (i: number, x: number[]) =>
  !!models[i] &&
  Array.isArray(x) &&
  x.length === models[i].fields.length &&
  models[i].fields.every(
    ([, a, b, s], j) =>
      Number.isFinite(x[j]) &&
      x[j] >= a &&
      x[j] <= b &&
      Math.abs((x[j] - a) / s - Math.round((x[j] - a) / s)) < 1e-6,
  );
