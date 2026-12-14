import { useState } from "react";
import { models, defaults } from "./models";
import { labFor } from "./data";
// Sweep one meaningful input while holding other parameters at the lesson preset.
const sweeps = [
  [6, 1],
  [2, 3],
  [6, 0],
  [3, 2],
  [0, 0],
  [3, 1],
  [0, 3],
  [0, 0],
  [0, 3],
  [0, 0],
  [1, 2],
  [2, 0],
  [0, 4],
  [0, 1],
  [2, 0],
  [0, 4],
  [0, 0],
  [0, 0],
  [0, 0],
  [2, 5],
  [3, 3],
  [3, 4],
  [0, 0],
  [1, 2],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 0],
  [0, 3],
  [0, 1],
];
export function preset(i: number) {
  const x = defaults(labFor(i));
  if (i === 30) x[3] = 80;
  if (i === 37) x[1] = 0.0005;
  if ([14, 16, 17].includes(i)) x[0] = 1;
  if (i === 19) x[3] = 4;
  if ([5, 6, 12].includes(i)) x[0] = 2;
  if ([8, 9].includes(i)) x[0] = 1;
  if (i === 10) x[3] = 1;
  return x;
}
export default function ExperimentView({ id }: { id: number }) {
  const lab = labFor(id),
    m = models[lab],
    x = preset(id);
  const [axis, k] = sweeps[id - 14],
    [title, min, max, step] = m.fields[axis];
  const [v, set] = useState(x[axis]);
  const calc = (n: number) =>
    Object.entries(m.solve(x.map((a, j) => (j === axis ? n : a))))[k];
  const pts = Array.from(
    { length: 121 },
    (_, j) => calc(min + ((max - min) * j) / 120)?.[1],
  );
  const valid = pts.filter(Number.isFinite),
    lo = Math.min(...valid),
    hi = Math.max(...valid);
  const y = (n: number) => 135 - ((n - lo) * 110) / (hi - lo || 1);
  const result = calc(v),
    label = calc(min)?.[0] || calc(max)[0];
  const fmt = (n: number) => Number(n.toPrecision(4));
  const xpos = 65 + ((v - min) * 270) / (max - min);
  return (
    <div className="panel">
      <h3>{label}</h3>
      <svg
        viewBox="0 0 350 165"
        role="img"
        aria-label={label + " versus " + title}
      >
        {[25, 80, 135].map((h) => (
          <path
            key={h}
            stroke="currentColor"
            opacity=".18"
            d={"M65 " + h + "h270"}
          />
        ))}
        <path
          d={pts
            .map((n, j) =>
              Number.isFinite(n)
                ? (Number.isFinite(pts[j - 1]) ? "L" : "M") +
                  (65 + (270 * j) / 120) +
                  " " +
                  y(n)
                : "",
            )
            .join(" ")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        />
        <g fill="currentColor" fontSize="12">
          <text x="0" y="29">
            {fmt(hi)}
          </text>
          <text x="0" y="139">
            {fmt(lo)}
          </text>
          <text x="65" y="154">
            {min}
          </text>
          <text x="335" textAnchor="end" y="154">
            {max}
          </text>
          {result && (
            <>
              <path
                d={"M" + xpos + " 135V" + y(result[1])}
                stroke="currentColor"
                strokeDasharray="3 3"
              />
              <circle cx={xpos} cy={y(result[1])} r="5" />
            </>
          )}
        </g>
      </svg>
      <label>
        {title} · {v}
        <input
          type="range"
          value={v}
          min={min}
          max={max}
          step={step}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <strong>
        {result
          ? label + " · " + fmt(result[1])
          : "No feasible operating point"}
      </strong>
      <small>
        {m.fields
          .map(([n, , , , , choices], j) =>
            j === axis ? "" : n + " " + (choices?.[x[j]] ?? x[j]),
          )
          .filter(Boolean)
          .join(" · ")}
      </small>
      <a
        className="link"
        href={
          "#lab/" + lab + "/x" + x.map((a, j) => (j === axis ? v : a)).join(",")
        }
      >
        Explore these settings →
      </a>
    </div>
  );
}
