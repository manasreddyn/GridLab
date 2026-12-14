import { lazy, Suspense, useState } from "react";
import { ChevronDown } from "lucide-react";
import raw from "./content/derivations.txt?raw";
const Equations = lazy(() => import("./Equations"));
const lessons = new Map(
  raw
    .trim()
    .split(/\r?\n\r?\n/)
    .map((block) => {
      const [title, heading, first, second, goal, ...lines] =
        block.split(/\r?\n/);
      const check = lines.pop();
      return [
        title,
        {
          heading,
          first,
          second,
          goal,
          check,
          steps: lines.map((line) => line.split("|")),
        },
      ];
    }),
);
export default function Theory({
  title,
  summary,
  lines,
  explanation,
  interpretation,
}: {
  title: string;
  summary: string;
  lines: string[];
  explanation: string;
  interpretation: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const content = lessons.get(title);
  return (
    <>
      <h2 id="theory" tabIndex={-1}>
        {content?.heading ?? "Theory"}
      </h2>
      <p>{summary}</p>
      {content && (
        <>
          <p>{content.first}</p>
          <p>{content.second}</p>
        </>
      )}
      <h3>Key equations</h3>
      <Suspense fallback={<p>Loading equations…</p>}>
        <Equations lines={lines} />
      </Suspense>
      <p>{interpretation}</p>
      {content ? (
        <details
          className="proof"
          onToggle={(e) => setExpanded(e.currentTarget.open)}
        >
          <summary id="derivation">
            <span className="grow">
              <strong>Full derivation</strong>
              <span>
                {content.goal} · {content.steps.length} steps
              </span>
            </span>
            <ChevronDown />
          </summary>
          {expanded && (
            <Suspense fallback={<p>Loading derivation…</p>}>
              <div className="proofBody">
                <p>{explanation}</p>
                {content.steps.map(([name, description, ...math], index) => (
                  <section key={name}>
                    <h4>
                      <span>{index + 1}</span>
                      {name}
                    </h4>
                    <p>{description}</p>
                    <Equations lines={math} />
                  </section>
                ))}
                <aside>
                  <h4>Check the result</h4>
                  <p>{content.check}</p>
                </aside>
                <button
                  type="button"
                  onClick={() => {
                    const summary = document.getElementById("derivation")!;
                    summary.click();
                    summary.focus();
                    summary.scrollIntoView();
                  }}
                >
                  Close derivation
                </button>
              </div>
            </Suspense>
          )}
        </details>
      ) : (
        <p>{explanation}</p>
      )}
    </>
  );
}
