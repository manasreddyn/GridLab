import { useEffect, useState } from "react";
import paper from "./content/gate-test.json";
import { gate, topics } from "./data";
import { score } from "./gateScore";
const key = "gridlab.gate27.v1";
type Attempt = { end: number; answers: string[]; finished: boolean };
const total = paper.reduce((n, q) => n + q.marks, 0);
function restore(): Attempt | null {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "null");
    if (
      a &&
      Number.isFinite(a.end) &&
      Array.isArray(a.answers) &&
      a.answers.length === paper.length &&
      a.answers.every((x: unknown) => typeof x === "string") &&
      typeof a.finished === "boolean"
    )
      return a;
  } catch {}
  return null;
}
export default function GateTest() {
  const [attempt, set] = useState(restore),
    [now, tick] = useState(Date.now),
    [failed, warn] = useState(false);
  const left = attempt ? Math.max(0, Math.ceil((attempt.end - now) / 1000)) : 0;
  const done = attempt && (attempt.finished || !left);
  useEffect(() => {
    if (!attempt || done) return;
    const id = setInterval(() => tick(Date.now()), 250);
    return () => clearInterval(id);
  }, [attempt?.end, done]);
  function save(a: Attempt) {
    set(a);
    try {
      localStorage.setItem(key, JSON.stringify(a));
    } catch {
      warn(true);
    }
  }
  function start() {
    const time = Date.now();
    tick(time);
    save({
      end: time + 1200000,
      answers: paper.map(() => ""),
      finished: false,
    });
    scrollTo(0, 0);
  }
  function answer(i: number, value: string) {
    if (!attempt || done || Date.now() >= attempt.end) return;
    save({
      ...attempt,
      answers: attempt.answers.map((x, j) => (i === j ? value : x)),
    });
  }
  const answered = attempt?.answers.filter((x) => x.trim()).length || 0;
  const marks = paper.map((q, i) => score(q, attempt?.answers[i] || ""));
  return (
    <>
      <a href="#practice">← Practice</a>
      <h1>GATE Power Systems mini-test</h1>
      {failed && (
        <p role="alert">
          Browser storage is unavailable. Keep this page open to finish.
        </p>
      )}
      {!attempt ? (
        <>
          <h2>12 questions · {total} marks · 20 minutes</h2>
          <p>
            This original Capacita set covers selected topics from EE Section 6.
            The length and time limit are for practice.{" "}
            <a
              className="link"
              href={gate.pattern}
              target="_blank"
              rel="noreferrer"
            >
              Official exam pattern ↗
            </a>
          </p>
          <p>
            <b>MCQ</b> · Choose one. A wrong answer costs one third of the
            question’s marks.
          </p>
          <p>
            <b>MSQ</b> · Select every correct choice for full credit. There is
            no partial credit.
          </p>
          <p>
            <b>NAT</b> · Enter the numerical result without units. All results
            in this set are exact decimals.
          </p>
          <p>
            Skipped questions and incorrect MSQ or NAT answers earn zero. The
            timer continues if you leave. Return here on this browser to resume
            or review solutions after time expires.
          </p>
          <button className="solid" onClick={start}>
            Start test
          </button>
        </>
      ) : (
        <>
          {done ? (
            <>
              <h2>
                {marks.reduce((a, b) => a + b, 0).toFixed(2)} / {total} marks
              </h2>
              <p>
                {attempt.finished ? "Submitted" : "Time expired"} ·{" "}
                {marks.filter((n) => n > 0).length} correct ·{" "}
                {paper.length - answered} skipped
              </p>
              <button onClick={start}>Retake test</button>
            </>
          ) : (
            <div className="testClock">
              <strong role="timer">
                {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
              </strong>
              <small>
                {answered}/{paper.length} answered
              </small>
              <button
                className="solid"
                onClick={() => {
                  if (
                    confirm(
                      "Submit now? " +
                        (paper.length - answered) +
                        " unanswered.",
                    )
                  ) {
                    save({ ...attempt, finished: true });
                    scrollTo(0, 0);
                  }
                }}
              >
                Submit
              </button>
            </div>
          )}
          {paper.map((q, i) => {
            const value = attempt.answers[i];
            return (
              <section className="testItem" key={i}>
                <small>
                  Question {i + 1} · {q.type} ·{" "}
                  {q.marks === 1 ? "1 mark" : "2 marks"}
                </small>
                <h3 id={"prompt" + i}>{q.prompt}</h3>
                {q.options ? (
                  q.options.map((choice, j) => {
                    const letter = "ABCD"[j],
                      checked = value.includes(letter);
                    return (
                      <label key={j}>
                        <input
                          type={q.type === "MCQ" ? "radio" : "checkbox"}
                          name={"q" + i}
                          checked={checked}
                          disabled={!!done}
                          onChange={() =>
                            answer(
                              i,
                              q.type === "MCQ"
                                ? letter
                                : checked
                                  ? value.replace(letter, "")
                                  : value + letter,
                            )
                          }
                        />
                        {letter}. {choice}
                      </label>
                    );
                  })
                ) : (
                  <input
                    aria-labelledby={"prompt" + i}
                    inputMode="decimal"
                    placeholder="Numerical answer"
                    value={value}
                    disabled={!!done}
                    onChange={(e) => answer(i, e.target.value)}
                  />
                )}
                {done ? (
                  <>
                    <p>
                      <b>
                        {!value.trim()
                          ? "Skipped"
                          : marks[i] > 0
                            ? "Correct"
                            : "Incorrect"}{" "}
                        · {Number(marks[i].toFixed(2))} marks
                      </b>
                    </p>
                    <p>
                      Answer ·{" "}
                      {q.options ? q.answer.split("").join(", ") : q.answer}.{" "}
                      {q.why}
                    </p>
                    <a className="link" href={"#topics/" + q.lesson}>
                      Review {topics[q.lesson][0]} →
                    </a>
                  </>
                ) : (
                  value && (
                    <button onClick={() => answer(i, "")}>Clear answer</button>
                  )
                )}
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
