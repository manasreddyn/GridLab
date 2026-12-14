import React from "react";
export function Mascot() {
  return (
    <svg
      viewBox="0 0 380 166"
      className="mascot"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-label="A smiling transmission tower carrying power across the hills"
      role="img"
    >
      <g strokeWidth="1.65">
        <path d="M9 139Q47 128 83 137T154 140M219 141Q232 140 260 133T322 134Q350 141 369 136M34 149l28 -1m13 4 7 -1m206 -5 22 1m19 2h9M115 156q68 -5 142 -1" />
        <path d="M57 45q7 -4 13 3q1 -8 11 -10M90 23q5 0 8 5q2 -5 7 -6M289 59q4 -2 8 2q2 -5 7 -5" />
        <path d="M260 33q-1 -8 10 -8c2 -14 23 -13 26 1q12 -2 13 7Z M79 69q0 -6 8 -6q6 -14 17 0q8 -1 9 6Z" />
        <path d="M18 105Q72 125 145 54M19 113Q84 133 143 84M238 54Q298 118 364 84M240 84Q299 130 354 101" />
        {[
          [56, 136, 1],
          [80, 138, 0.67],
          [314, 133, 1.18],
          [288, 130, 0.6],
        ].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path
              fill="var(--bg)"
              d="M0 -42l-10 17h4l-8 12h5l-8 8q14 3 32 0l-7 -9h5l-9 -12h4Z"
            />
            <path d="M0 -10v10" />
          </g>
        ))}
        <path d="M100 139l-3 -4m7 3 2 -6m17 15 -3 -4m5 4 3 -4m141 -10 -3 -5m6 5 2 -5M345 136l3 -4" />
      </g>
      <g strokeWidth="3.2">
        <path
          fill="var(--bg)"
          d="M190 12q-4 0 -16 26l-8 55 -15 51h15l24 -38 24 38h15l-16 -52 -7 -54Q193 10 190 12Z"
        />
        <path d="M170 84l49 32 -48 17m38 -48 -48 31 48 17M168 90h45m-52 26h58M181 28h18" />
        <path
          fill="var(--bg)"
          d="M138 45l37 -11 30 -1 39 12q1 4 -3 4H139Z M132 74l36 -9h45l35 9v5H132Z"
        />
        <path fill="var(--bg)" d="M146 143h22v7h-22zM212 143h22v7h-22z" />
        {[145, 237, 141, 241].map((x, i) => (
          <path
            key={x}
            transform={`translate(${x} ${i < 2 ? 49 : 79})`}
            d="M0 0v11m-4 -7h8m-8 4h8"
          />
        ))}
        <path
          fill="var(--bg)"
          d="M165 46q0 -5 6 -5h38q6 0 6 6l2 27q0 7 -7 7h-40q-8 0 -7 -8Z"
        />
        <path d="M178 56v4m24 -4v4m-18 5q6 9 12 0" />
        <path strokeWidth="2" d="M170 65h5m30 0h5" />
        <path d="M148 25l-8 -7m18 1 -3 -10m75 16 9 -7m-18 0 3 -10" />
      </g>
    </svg>
  );
}
