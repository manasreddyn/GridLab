import React, { useState } from "react";
import { models, defaults } from "./models";
import { RotateCcw, Bookmark } from "lucide-react";
export const fmt = (n: number) =>
  n === 0 ? "0" : Number(n.toPrecision(5)).toString();
export function Lab({
  id,
  initial,
  save,
  finish,
  done,
}: {
  id: number;
  initial?: number[];
  save: (v: number[]) => void;
  finish: () => void;
  done: boolean;
}) {
  const model = models[id],
    [x, set] = useState(initial || defaults(id)),
    [base, compare] = useState(defaults(id)),
    [mode, M] = useState(0),
    [axis, A] = useState([2, 0, 1, 1, 2][id] ?? 0),
    [output, O] = useState(0);
  const y = model.solve(x),
    before = model.solve(base),
    names = Object.keys(y),
    k = names[output] || names[0];
  const change = (i: number, v: number) =>
    set(x.map((o, j) => (j === i ? v : o)));
  const [label, min, max, step] = model.fields[axis];
  const pts = Array.from({ length: 101 }, (_, j) => {
    const copy = x.slice();
    copy[axis] = min + ((max - min) * j) / 100;
    return Object.values(model.solve(copy))[output];
  });
  const good = pts.filter(Number.isFinite),
    lo = Math.min(...good, y[k]),
    hi = Math.max(...good, y[k]);
  const cy = (v: number) =>
    hi === lo ? 77 : 137 - (120 * (v - lo)) / (hi - lo);
  const angle = (n: number) => (Object.values(y)[n] * Math.PI) / 180;
  return (
    <>
      <div className="bar">
        <a href="#labs">← Laboratory</a>
        <button onClick={() => set(defaults(id))}>
          <RotateCcw /> Reset
        </button>
      </div>
      <h1>{model.title}</h1>
      <div className="flex">
        {["Guided", "Explore", "Challenge"].map((s, i) => (
          <button
            key={s}
            className={mode === i ? "solid" : ""}
            onClick={() => M(i)}
          >
            {s}
          </button>
        ))}
      </div>
      <p>{[model.guide, model.explain, model.challenge][mode]}</p>
      <div className="split">
        <section>
          {model.fields.map(([name, a, b, s, , choices], i) => (
            <label key={name} className="control">
              {name}
              {choices ? (
                <select
                  value={x[i]}
                  onChange={(e) => {
                    if (id === 4 && axis === 6) A(2);
                    change(i, +e.target.value);
                  }}
                >
                  {choices.map((c, j) => (
                    <option key={j} value={j}>
                      {c}
                    </option>
                  ))}
                </select>
              ) : (
                <>
                  <b>{x[i]}</b>
                  <input
                    aria-label={name}
                    disabled={id === 4 && i === 6 && !x[0]}
                    type="range"
                    min={a}
                    max={b}
                    step={s}
                    value={x[i]}
                    onChange={(e) => change(i, +e.target.value)}
                  />
                </>
              )}
            </label>
          ))}
          <div className="flex">
            <button onClick={() => compare(x)}>Set baseline</button>
            <button onClick={() => save(x)} disabled={!k}>
              <Bookmark /> Save
            </button>
          </div>
        </section>
        <section className="panel">
          {!k ? (
            <p role="alert">
              No feasible receiving voltage. Lower load or raise sending
              voltage.
            </p>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Output</th>
                    <th>Baseline</th>
                    <th>Live</th>
                  </tr>
                </thead>
                <tbody>
                  {names.map((n, i) => (
                    <tr key={n}>
                      <td>{n}</td>
                      <td>
                        {Object.keys(before)[i] === n ? fmt(before[n]) : "—"}
                      </td>
                      <td>{fmt(y[n])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex">
                <select
                  aria-label="Plot output"
                  value={output}
                  onChange={(e) => O(+e.target.value)}
                >
                  {names.map((n, i) => (
                    <option key={i} value={i}>
                      {n}
                    </option>
                  ))}
                </select>
                vs
                <select
                  aria-label="Sweep input"
                  value={axis}
                  onChange={(e) => A(+e.target.value)}
                >
                  {model.fields.map(
                    ([n, , , , , c], i) =>
                      !c &&
                      !(id === 4 && i === 6 && !x[0]) && (
                        <option key={i} value={i}>
                          {n}
                        </option>
                      ),
                  )}
                </select>
              </div>
              <svg
                viewBox="0 0 345 166"
                role="img"
                aria-label={k + " versus " + label}
                style={{ cursor: "crosshair" }}
                onPointerDown={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  change(
                    axis,
                    +Math.max(
                      min,
                      Math.min(
                        max,
                        min +
                          step *
                            Math.round(
                              (((((e.clientX - r.left) * 345) / r.width - 75) /
                                252) *
                                (max - min)) /
                                step,
                            ),
                      ),
                    ).toFixed(4),
                  );
                }}
              >
                {[17, 47, 77, 107, 137].map((v) => (
                  <path
                    key={v}
                    d={"M75 " + v + "h252"}
                    stroke="currentColor"
                    opacity=".17"
                  />
                ))}
                <path
                  d={pts
                    .map((v, j) =>
                      Number.isFinite(v)
                        ? (Number.isFinite(pts[j - 1]) ? "L" : "M") +
                          (75 + 2.52 * j) +
                          " " +
                          cy(v)
                        : "",
                    )
                    .join(" ")}
                  stroke="currentColor"
                  strokeWidth="2"
                  fill="none"
                />
                <circle
                  cx={75 + (252 * (x[axis] - min)) / (max - min)}
                  cy={cy(y[k])}
                  r="5"
                  fill="currentColor"
                />
                <g fill="currentColor" fontSize="12">
                  <text x="0" y="21">
                    {fmt(hi)}
                  </text>
                  <text x="0" y="141">
                    {fmt(lo)}
                  </text>
                  <text x="75" y="159">
                    {min}
                  </text>
                  <text x="334" textAnchor="end" y="159">
                    {max}
                  </text>
                </g>
              </svg>
              {id === 4 && (
                <>
                  <small>Phasors · normalized to unit length</small>
                  <svg
                    viewBox="0 0 320 170"
                    role="img"
                    aria-label="Voltage and current directions relative to receiving voltage"
                  >
                    {[0, angle(4), angle(5)].map((a, j) => (
                      <g
                        key={j}
                        transform={`translate(145 85) rotate(${(-a * 180) / Math.PI})`}
                        stroke="currentColor"
                      >
                        <path
                          d="M0 0h63l-7 -4m7 4 -7 4"
                          fill="none"
                          strokeDasharray={j === 2 ? "4 2" : ""}
                        />
                        <text
                          x="67"
                          y={j === 1 ? -4 : 12}
                          fill="currentColor"
                          stroke="none"
                          fontSize="13"
                        >
                          {["Vr", "Vs", "Is"][j]}
                        </text>
                      </g>
                    ))}
                  </svg>
                </>
              )}
            </>
          )}
        </section>
      </div>
      {mode !== 1 && <p>{model.explain}</p>}
      <button disabled={!k || done} className="solid" onClick={finish}>
        {done ? "Experiment completed" : "Complete experiment"}
      </button>
    </>
  );
}
