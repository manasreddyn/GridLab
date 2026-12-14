import type { Model } from "./models";
const rad = Math.PI / 180;
export const additional: Model[] = [
  {
    title: "Span Sag and Clearance",
    fields: [
      ["Span (m)", 50, 400, 5, 200],
      ["Horizontal tension (kN)", 15, 80, 1, 20],
      ["Weight (N/m)", 5, 25, 1, 10],
      ["Right rise (m)", 0, 20, 1, 0],
    ],
    guide:
      "Compare level supports with a 4 m rise. Track where the low point moves.",
    challenge:
      "Find the rise that brings the low point to the left support with the default span and tension.",
    explain:
      "Shallow parabola with load per horizontal metre, fixed horizontal tension and no wind. The low point is clamped to the physical span. Chord sag is measured vertically below the straight line joining the supports. The catenary comparison assumes level supports and weight per actual metre.",
    solve: ([l, h, w, r]) => {
      const a = (h * 1000) / w,
        x = Math.max(0, l / 2 - (a * r) / l);
      return {
        "Chord sag m": (l * l) / (8 * a),
        "Low point x (m)": x,
        "Below left m": (x * x) / (2 * a),
        "Level catenary m": a * (Math.cosh(l / (2 * a)) - 1),
      };
    },
  },
  {
    title: "Suspension String Voltage",
    fields: [
      ["Shunt ratio k", 0, 0.4, 0.01, 0.1],
      ["Phase voltage (kV)", 10, 200, 1, 100],
    ],
    guide:
      "Start with no shunt capacitance. Raise k and watch how the line-end disc takes a larger share.",
    challenge:
      "Find the largest available k with at least 90% string efficiency.",
    explain:
      "Three identical series discs. Internal joints have shunt capacitance kC to earth. With unit voltage on the top disc the other drops are 1+k and 1+3k+k². Normalizing by their sum enforces the phase voltage.",
    solve: ([k, v]) => {
      const b = 1 + k,
        c = 1 + 3 * k + k * k,
        a = v / (1 + b + c);
      return {
        "Line end kV": c * a,
        "Middle kV": b * a,
        "Tower end kV": a,
        "Efficiency %": (100 * v) / (3 * c * a),
      };
    },
  },
  {
    title: "Cable Electric Field",
    fields: [
      ["Core radius (mm)", 3, 19, 0.5, 10],
      ["Sheath radius (mm)", 20, 55, 1, 30],
      ["Relative permittivity", 1, 6, 0.1, 2.5],
      ["Phase voltage (kV)", 1, 100, 1, 20],
    ],
    guide:
      "Hold the sheath fixed. Sweep the core radius and find the minimum peak stress.",
    challenge:
      "For a 30 mm sheath radius, minimize peak stress to the nearest 0.5 mm.",
    explain:
      "Single-core coaxial cable with a homogeneous dielectric. Phase voltage and field are RMS. Increasing permittivity raises capacitance without changing field at fixed voltage. At the minimum of peak stress, the core radius is R/e.",
    solve: ([r, R, e, v]) => {
      const f = Math.log(R / r);
      return {
        "Peak kV/mm": v / (r * f),
        "Sheath kV/mm": v / (R * f),
        "C (nF/km)": (2 * Math.PI * 8.8541878 * e) / f,
      };
    },
  },
  {
    title: "Sequence Fault Currents",
    fields: [
      ["Positive X₁ (pu)", 0.05, 1, 0.01, 0.2],
      ["Negative X₂ (pu)", 0.05, 1, 0.01, 0.2],
      ["Zero X₀ (pu)", 0.05, 2, 0.01, 0.6],
      ["Base (MVA)", 10, 500, 10, 100],
      ["Line voltage (kV)", 11, 400, 1, 110],
    ],
    guide:
      "Change zero-sequence reactance. Identify the currents that stay fixed and explain the missing return paths.",
    challenge:
      "Find a value of X₀ that makes the LG and three-phase fault currents equal.",
    explain:
      "Bolted faults, purely inductive sequence networks, nominal 1 pu source and no prefault load. Values for LG and LL are faulted phase magnitudes. LLG reports total ground current. The three-phase fault level is a symmetrical RMS estimate.",
    solve: ([x, y, z, s, v]) => {
      const b = s / (Math.sqrt(3) * v);
      return {
        "LG phase kA": (3 * b) / (x + y + z),
        "LL phase kA": (Math.sqrt(3) * b) / (x + y),
        "LLG ground kA": (3 * b * y) / (x * y + x * z + y * z),
        "3φ kA": b / x,
        "3φ MVA": s / x,
      };
    },
  },
  {
    title: "Symmetrical Component Transform",
    fields: [
      ["Phase A (A)", 0, 150, 1, 90],
      ["Phase B (A)", 0, 150, 1, 90],
      ["Phase C (A)", 0, 150, 1, 90],
      ["B angle (°)", -180, 180, 5, -120],
      ["C angle (°)", -180, 180, 5, 120],
    ],
    guide:
      "Exchange the angles of B and C. Then set both magnitudes to zero and inspect the sequence currents.",
    challenge: "Produce a pure zero-sequence set of 60 A.",
    explain:
      "RMS values with phase A at 0°. Rotate B and C by opposite multiples of 120° and take one third of the phasor sum. Neutral current is the magnitude of the unrotated sum, assuming a neutral path.",
    solve: ([a, b, c, u, v]) => {
      const seq = (n: number) => {
        const t = (u + 120 * n) * rad,
          p = (v - 120 * n) * rad;
        return (
          Math.hypot(
            a + b * Math.cos(t) + c * Math.cos(p),
            b * Math.sin(t) + c * Math.sin(p),
          ) / 3
        );
      };
      const clean = (x: number) => (x < 1e-10 ? 0 : x);
      return {
        "Positive A": clean(seq(1)),
        "Negative A": clean(seq(-1)),
        "Zero A": clean(seq(0)),
        "Neutral A": clean(seq(0) * 3),
      };
    },
  },
  {
    title: "HVDC Converter and Link",
    fields: [
      ["Firing angle (°)", 0, 60, 1, 20],
      ["AC line voltage (kV)", 100, 250, 1, 200],
      ["Counter-voltage (kV)", 50, 300, 5, 235],
      ["Loop resistance (Ω)", 10, 80, 1, 20],
    ],
    guide:
      "Raise firing delay until current stops. Compare DC output and receiving power before that point.",
    challenge:
      "Deliver about 1 kA by varying firing angle and counter-voltage.",
    explain:
      "Ideal six-pulse rectifier, continuous conduction when active, no commutation drop or harmonics. Counter-voltage is a fixed positive magnitude. A one-way current constraint blocks reverse current. Reactive demand is a fundamental estimate. Current limits and closed-loop dynamics are omitted.",
    solve: ([angle, v, e, r]) => {
      const u = ((3 * Math.SQRT2) / Math.PI) * v * Math.cos(angle * rad),
        i = Math.max(0, (u - e) / r);
      return {
        "Current kA": i,
        "Ideal Vd kV": u,
        "Received MW": e * i,
        "Loss MW": i * i * r,
        "Rectifier Mvar": u * i * Math.tan(angle * rad),
      };
    },
  },
  {
    title: "Traveling Wave Reflection",
    fields: [
      ["Load (Ω)", 0, 1500, 10, 600],
      ["Surge impedance (Ω)", 100, 600, 5, 300],
      ["Incident step (kV)", 1, 100, 1, 30],
    ],
    guide:
      "Set load equal to surge impedance and then reduce load to zero. Compare reflected voltage polarity.",
    challenge:
      "Choose a load that produces a reflected voltage of half the incident step.",
    explain:
      "First arrival on a lossless line with a resistive termination. Reflection coefficient equals (load − surge impedance)/(load + surge impedance). Terminal voltage adds incident and reflected voltages. Current subtracts the reflected contribution.",
    solve: ([r, z, v]) => {
      const g = (r - z) / (r + z);
      return {
        "Reflected kV": v * g,
        "Reflection Γ": g,
        "Terminal kV": v * (1 + g),
        "Terminal A": (1000 * v * (1 - g)) / z,
      };
    },
  },
];
