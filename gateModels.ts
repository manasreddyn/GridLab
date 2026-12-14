import type { Model } from "./models";
export const gateLabs: Model[] = [
  {
    title: "Daily Load Curve",
    fields: [
      ["High load hours", 1, 23, 1, 8],
      ["Peak (MW)", 50, 80, 1, 60],
      ["Base load (MW)", 0, 50, 1, 30],
      ["Rating (MW)", 80, 200, 1, 100],
    ],
    guide:
      "Compare energy at 8 and 16 high-load hours. Separate the effect of rating from the effect of demand.",
    challenge:
      "Get a 50% capacity factor with the original 60 MW peak and 100 MW rating.",
    explain:
      "Two constant blocks fill a day. Base load here means the entire low-block output. Divide MWh by 24 for average MW. Divide by peak or installed MW to find the two utilization ratios.",
    solve: ([h, p, b, r]) => {
      const e = h * p + (24 - h) * b;
      return {
        "Energy MWh": e,
        "Mean MW": e / 24,
        "Load factor %": (100 * e) / (24 * p),
        "Capacity %": (100 * e) / (24 * r),
      };
    },
  },
  {
    title: "Radial Feeder Voltage",
    fields: [
      ["Far tap (A)", 0, 100, 1, 20],
      ["Near tap (A)", 0, 100, 1, 30],
      ["First R (Ω)", 0, 0.5, 0.01, 0.1],
      ["Second R (Ω)", 0, 0.5, 0.01, 0.2],
    ],
    guide:
      "Transfer 10 A from the first tap to the last. Compare the two branch drops.",
    challenge:
      "Hold source current at 50 A and find the allocation that minimizes heating.",
    explain:
      "Balanced 400 V phase source. Constant currents in phase and resistive branches only. The first section feeds both loads and the second feeds only the far load. Loss includes all three phases.",
    solve: ([b, a, r, s]) => ({
      "End phase V": 400 - (a + b) * r - b * s,
      "Near phase V": 400 - (a + b) * r,
      "Source A": a + b,
      "Loss W": 3 * ((a + b) ** 2 * r + b * b * s),
    }),
  },
  {
    title: "Series and Shunt Compensation",
    fields: [
      ["Series compensation (%)", 0, 60, 1, 25],
      ["Angle (°)", 5, 90, 1, 30],
      ["Target pf", 0.8, 1, 0.01, 0.96],
      ["Load (MW)", 1, 50, 1, 12],
    ],
    guide:
      "Vary series compensation and then target power factor. Compare the outputs affected by each change.",
    challenge:
      "Increase the transfer limit to 1.5 times its original value, within 1%.",
    explain:
      "Two independent calculations. A lossless line has 1 pu terminal magnitudes and uncompensated reactance 0.5 pu. A separate 0.8 lagging load is corrected at fixed voltage. The loss ratio refers to that load’s upstream resistance.",
    solve: ([k, d, f, p]) => {
      const limit = 2 / (1 - k / 100);
      return {
        "Limit pu": limit,
        "Transfer pu": limit * Math.sin((d * Math.PI) / 180),
        "Bank Mvar": p * (0.75 - Math.tan(Math.acos(f))),
        "Loss saved %": 100 * (1 - (0.8 / f) ** 2),
      };
    },
  },
  {
    title: "Two-Bus Load Flow",
    fields: [
      ["Real demand (pu)", 0.1, 0.8, 0.05, 0.5],
      ["Reactive demand (pu)", 0, 0.35, 0.01, 0.2],
      ["Reactance (pu)", 0.05, 0.35, 0.01, 0.2],
      ["Iterations", 1, 10, 1, 2],
    ],
    guide:
      "Sweep the iteration count and compare each method’s voltage magnitude with the high-voltage solution.",
    challenge:
      "Find the first iteration where each phasor error is below 0.0001 pu at the default demand.",
    explain:
      "Slack voltage 1∠0, one PQ bus and a lossless series line. Both methods start at 1 + j0. Gauss–Seidel uses conjugate power divided by conjugate voltage. Rectangular Newton solves both residuals. Errors are phasor distances from the high-voltage root, in pu.",
    solve: ([p, q, x, n]) => {
      const a = q * x,
        b = p * x,
        ref = (1 + Math.sqrt(1 - 4 * (a + b * b))) / 2;
      let e = 1,
        f = 0,
        u = 1,
        v = 0;
      for (let i = 0; i < Math.round(n); i++) {
        const z = e * e + f * f;
        [e, f] = [1 - (a * e - b * f) / z, -(a * f + b * e) / z];
        const dv = -b - v;
        u -= (u * u - u + v * v + a + 2 * v * dv) / (2 * u - 1);
        v += dv;
      }
      return {
        "Exact V pu": Math.hypot(ref, b),
        "GS V pu": Math.hypot(e, f),
        "Newton V pu": Math.hypot(u, v),
        "GS error pu": Math.hypot(e - ref, f + b),
        "NR error pu": Math.hypot(u - ref, v + b),
        "Y₁₂ imag pu": 1 / x,
      };
    },
  },
  {
    title: "Two-Generator Dispatch",
    fields: [
      ["Demand (MW)", 110, 400, 5, 250],
      ["B₁₁ (1/MW)", 0, 0.0008, 0.00005, 0],
    ],
    guide:
      "At 250 MW, compare zero and nonzero losses. Check generation against demand plus loss.",
    challenge:
      "At 300 MW find settings where generator 2 supplies more than 150 MW.",
    explain:
      "Two committed units with marginal costs 10 + 0.04P₁ and 14 + 0.02P₂. Loss is B₁₁P₁². Bisection matches the two marginal costs per delivered MWh. No active generator bounds in the selected range.",
    solve: ([d, b]) => {
      let l = 0,
        h = d;
      for (let j = 0; j < 55; j++) {
        const p = (l + h) / 2;
        if ((10 + 0.04 * p) / (1 - 2 * b * p) > 14 + 0.02 * (d + b * p * p - p))
          h = p;
        else l = p;
      }
      const p = (l + h) / 2,
        q = d + b * p * p - p;
      return {
        "Unit 1 MW": p,
        "Unit 2 MW": q,
        "Loss MW": b * p * p,
        "λ / MWh": 14 + 0.02 * q,
        "Penalty 1": 1 / (1 - 2 * b * p),
      };
    },
  },
  {
    title: "Primary Frequency Response",
    fields: [
      ["Load increase (MW)", 1, 80, 1, 32],
      ["Gain 1 (MW/Hz)", 30, 200, 5, 100],
      ["Gain 2 (MW/Hz)", 30, 200, 5, 50],
      ["Damping (MW/Hz)", 0, 50, 1, 10],
    ],
    guide:
      "Raise damping while holding both governor gains fixed. Check where the change in demand is balanced.",
    challenge: "Keep a 40 MW step within 0.2 Hz of nominal frequency.",
    explain:
      "50 Hz coherent area, steady primary response with sufficient reserve. The frequency drop equals demand increase divided by total gain including load damping. Secondary regulation and the transient nadir are omitted.",
    solve: ([d, a, b, k]) => {
      const f = d / (a + b + k);
      return {
        "Frequency Hz": 50 - f,
        "Unit 1 ΔMW": a * f,
        "Unit 2 ΔMW": b * f,
        "Load relief MW": k * f,
      };
    },
  },
  {
    title: "Reactive Support and Voltage",
    fields: [
      ["Injection (pu)", 0, 0.8, 0.01, 0.25],
      ["Real demand (pu)", 0.1, 1, 0.05, 0.6],
      ["Reactive demand (pu)", 0, 0.6, 0.01, 0.4],
      ["Reactance (pu)", 0.01, 0.15, 0.01, 0.1],
    ],
    guide:
      "Compare the uncompensated and supported voltages as local injection increases.",
    challenge:
      "At the default impedance and demand find the specified injection for approximately 1 pu receiving voltage.",
    explain:
      "First-order voltage drop at nominal magnitude 1 pu with series resistance 0.02 pu and constant specified reactive injection. A physical capacitor’s output changes with voltage. Accuracy decreases for larger drops.",
    solve: ([c, p, q, x]) => ({
      "Bus V pu": 1 - 0.02 * p - x * (q - c),
      "No support pu": 1 - 0.02 * p - x * q,
      "Net Q pu": q - c,
      "Rise pu": x * c,
    }),
  },
  {
    title: "Inverse Time and Direction",
    fields: [
      ["Pickup multiple", 1.1, 15, 0.1, 4],
      ["Time multiplier", 0.05, 0.5, 0.01, 0.1],
      ["Angle offset (°)", -180, 180, 5, 0],
    ],
    guide:
      "Compare 4× and 8× pickup. Then rotate the polarizing offset by 180°.",
    challenge:
      "At 4× pickup obtain a theoretical time within 0.01 s of one second.",
    explain:
      "IEC standard inverse characteristic evaluated above pickup. Time is the ungated curve value. A positive cosine means the ideal directional condition is met. Breaker time, transients and relay-specific limits are excluded.",
    solve: ([m, t, a]) => ({
      "Curve time s": (0.14 * t) / (m ** 0.02 - 1),
      Projection: Math.abs(a) === 90 ? 0 : Math.cos((a * Math.PI) / 180),
    }),
  },
  {
    title: "Protection Zones and Impedance",
    fields: [
      ["Second current (A)", 0, 10, 0.1, 5],
      ["Phase difference (°)", 0, 180, 5, 180],
      ["Line fraction (%)", 0, 100, 1, 60],
    ],
    guide:
      "Try equal currents at 180° and at 0°. Compare the independent phase loop result for a 60% line fraction.",
    challenge:
      "Find a 0.2 A differential magnitude with almost equal opposed currents.",
    explain:
      "First current is 5 A. Both phasors point into the zone, and restraint is the mean magnitude. The separate bolted phase-loop model uses a uniform 100 km route with full impedance 20 + j40 Ω and no infeed.",
    solve: ([i, a, m]) => ({
      "Residual A": Math.sqrt(
        Math.max(0, 25 + i * i + 10 * i * Math.cos((a * Math.PI) / 180)),
      ),
      "Restraint A": (5 + i) / 2,
      "Apparent R Ω": m * 0.2,
      "Apparent X Ω": m * 0.4,
    }),
  },
  {
    title: "First-Swing Stability",
    fields: [
      ["Mechanical power (pu)", 0.1, 1.4, 0.05, 1],
      ["Transfer limit (pu)", 1.5, 3, 0.05, 2],
      ["Inertia H (s)", 1, 12, 0.5, 5],
    ],
    guide:
      "Compare the stable equilibrium and critical angles. Double inertia at fixed loading.",
    challenge:
      "Find two cases with the same critical angle and a twofold change in critical time.",
    explain:
      "Classical undamped 50 Hz single machine and infinite bus. Zero electrical power during the disturbance and full restoration afterward. Angle calculations use radians internally. The time estimate applies only to this idealized case.",
    solve: ([p, l, h]) => {
      const a = Math.asin(p / l),
        u = Math.PI - a,
        c = Math.acos(Math.cos(u) + (p / l) * (u - a)),
        slope = l * Math.cos(a);
      return {
        "Stable angle °": (a * 180) / Math.PI,
        "Critical angle °": (c * 180) / Math.PI,
        "Critical time s": Math.sqrt((4 * h * (c - a)) / (100 * Math.PI * p)),
        "Slope pu/rad": slope,
        "Natural Hz":
          Math.sqrt((100 * Math.PI * slope) / (2 * h)) / (2 * Math.PI),
      };
    },
  },
];
