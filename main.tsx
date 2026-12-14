import GateTest from "./GateTest";
function GateLink() {
  return (
    <Row
      href="gate-test"
      title="GATE Power Systems mini-test"
      sub="20 minutes · 12 original questions · MCQ, MSQ and NAT"
      icon={<Activity />}
    />
  );
}
import { study } from "./data";
import ExperimentView, { preset } from "./ExperimentView";
import { unitFor, syllabus, nmitMap, gate } from "./data";
import React, { useState, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { get, set } from "idb-keyval";
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Bookmark,
  FlaskConical,
  Check,
  Circle,
  CircleCheck,
  Settings2,
  Activity,
  UtilityPole,
  Zap,
  Network,
  Cable,
  FolderOpen,
  Library,
  HardDrive,
} from "lucide-react";

import "@fontsource-variable/nunito";
import "@fontsource-variable/inter";
import "./style.css";
import { Mascot } from "./art";
import {
  topics,
  questions,
  courses,
  books,
  labFor,
  curricula,
  levels,
  fresh,
  gateMap,
  type State,
} from "./data";
import { models, valid } from "./models";
const Lab = lazy(() => import("./Lab").then((m) => ({ default: m.Lab })));
import Theory from "./Theory";
const PDF = lazy(() => import("./PDF"));
const nav = [
  ["curriculum", "Curriculum"],
  ["labs", "Laboratory"],
  ["practice", "Practice"],
  ["library", "Library"],
];
const paths = [
  "topics",
  "labs",
  "practice",
  "library",
  "progress",
  "settings",
  "curriculum",
  "saved",
  "lab",
  "search",
  "gate-test",
];
const go = (url: string) => (location.hash = url);
function Row({
  href,
  title,
  sub,
  done = false,
  icon,
}: {
  href: string;
  title: string;
  sub?: string;
  done?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <a className="row" href={"#" + href}>
      {icon || (done ? <CircleCheck /> : <Circle />)}
      <div className="grow">
        {title}
        {sub && <small>{sub}</small>}
      </div>
      <ChevronRight />
    </a>
  );
}
function App({ initial }: { initial: State }) {
  const [s, update] = useState(initial),
    [hash, route] = useState(location.hash),
    [menu, toggle] = useState(false),
    [query, Q] = useState(""),
    [notice, N] = useState("");
  const change = (v: Partial<State>) => update((o) => ({ ...o, ...v }));
  const [path, num, arg] = hash.slice(1).split("/"),
    i = Number(num) || 0;
  const home = !paths.includes(path),
    dark = s.theme === "dark",
    c = s.course;
  const appTheme = () => change({ theme: dark ? "light" : "dark" });
  const track = c === 1 ? gateMap : nmitMap,
    last = c === 1 ? s.lastGate : s.last;
  const remaining = track.filter((id) => !s.done.includes(id));
  const next =
    remaining.find((id) => track.indexOf(id) >= track.indexOf(last)) ??
    remaining[0] ??
    track[0];
  useEffect(() => {
    function load() {
      route(location.hash);
      toggle(false);
      Q("");
      scrollTo(0, 0);
    }
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        go("search");
      }
      if (e.key === "Escape") toggle(false);
    }
    window.addEventListener("hashchange", load);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", load);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (path === "topics" && topics[i])
      change(
        i >= 30 || (c === 1 && gateMap.includes(i))
          ? { lastGate: i }
          : { last: i },
      );
  }, [hash]);
  useEffect(() => {
    document.documentElement.dataset.theme = s.theme;
    const { saved, notes, ...rest } = s;
    try {
      localStorage.gridlab = JSON.stringify(rest);
      set("gridlab", { notes, saved }).catch(() =>
        N("Local storage unavailable. Export a backup."),
      );
    } catch {
      N("Storage unavailable. Export a backup.");
    }
  }, [s]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => N(""), 3200);
      return () => clearTimeout(t);
    }
  }, [notice]);
  function star(key: string) {
    const active = s.stars.includes(key);
    return (
      <button
        className="iconOnly"
        aria-label={active ? "Remove bookmark" : "Bookmark"}
        title={active ? "Remove bookmark" : "Bookmark"}
        onClick={() =>
          change({
            stars: active
              ? s.stars.filter((n) => n !== key)
              : [...s.stars, key],
          })
        }
      >
        <Bookmark fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  const topicRow = (j: number) => (
    <Row
      key={j}
      href={"topics/" + j}
      title={topics[j][0]}
      done={s.done.includes(j)}
      sub={
        s.answers[3 * j] === false ||
        s.answers[3 * j + 1] === false ||
        s.answers[3 * j + 2] === false
          ? "Review recommended"
          : ""
      }
    />
  );
  const labRow = (j: number) => (
    <Row
      key={"lab-" + j}
      href={"lab/" + j}
      title={models[j].title}
      icon={s.labs.includes(j) ? <CircleCheck /> : <FlaskConical />}
    />
  );
  const choose = (
    <label className="select">
      <select
        aria-label="Curriculum"
        value={c}
        onChange={(e) => change({ course: +e.target.value })}
      >
        {courses.map((t, j) => (
          <option key={j} value={j}>
            {t}
          </option>
        ))}
      </select>
      <ChevronDown />
    </label>
  );
  const score = Object.values(s.answers),
    correct = score.filter(Boolean).length;
  function curriculum() {
    return (
      <section key={c} className="curriculum">
        <div className="bar">
          <h2>Curriculum</h2>
          {choose}
        </div>
        {!home && (
          <p>
            {
              [
                "22EE52 · 3 credits · 39 hours · 5 units",
                "GATE 2027 · EE Section 6 · Power Systems",
                "Additional engineering topics beyond the exam syllabi",
              ][c]
            }
          </p>
        )}
        {c === 1 && (
          <>
            <p>
              {track.length - remaining.length} of {track.length} lessons
              complete ·{" "}
              <a
                className="link"
                href={gate.source}
                target="_blank"
                rel="noreferrer"
              >
                Official EE syllabus ↗
              </a>
            </p>
            <GateLink />
          </>
        )}
        {curricula[c].map(({ name, sections }, j) => {
          const ids = sections
              .flatMap((v) => v[1])
              .filter((v) => typeof v === "number"),
            n = ids.filter((t) => s.done.includes(t)).length;
          const Icon = [Activity, UtilityPole, Cable, Zap, Network][j % 5];
          return (
            <details
              key={j}
              open={!home && c !== 2 && ids.includes(last) ? true : undefined}
            >
              <summary>
                <span className="disc">
                  <Icon />
                </span>
                <div className="grow">
                  <small>
                    {c ? "Section" : "Unit"} {j + 1}
                  </small>
                  {name}
                </div>
                {ids.length ? (
                  <div className="counter">
                    {n}/{ids.length}
                    <svg viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        stroke="var(--line)"
                        fill="none"
                        strokeWidth="3"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeDasharray={(56.55 * n) / ids.length + " 57"}
                        transform="rotate(-90 12 12)"
                      />
                    </svg>
                  </div>
                ) : (
                  <span className="tag">Planned</span>
                )}
                <ChevronDown />
              </summary>
              <div className="indent">
                {sections.map(([label, arr]) => (
                  <React.Fragment key={label}>
                    {label && <h3>{label}</h3>}
                    {arr.map((item) =>
                      typeof item === "number" ? (
                        topicRow(item)
                      ) : (
                        <p key={item}>{item}</p>
                      ),
                    )}
                  </React.Fragment>
                ))}
                {((!c && j === 1) || (c === 1 && j === 2)) && labRow(4)}
              </div>
            </details>
          );
        })}
      </section>
    );
  }
  function progress() {
    return (
      <>
        <h2>Learning progress</h2>
        <div className="stats">
          {[
            ["Topics", s.done.length + "/" + topics.length],
            ["Experiments", s.labs.length + "/" + models.length],
            ["Practice", score.length + "/" + questions.length],
            [
              "Accuracy",
              score.length
                ? Math.round((100 * correct) / score.length) + "%"
                : "—",
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <small>{label}</small>
              <h2>{value}</h2>
            </div>
          ))}
        </div>
        {path === "progress" && (
          <>
            <p>
              {correct} correct · {score.length - correct} incorrect on latest
              attempts
            </p>
            {levels.map((l, j) => {
              const a = questions.filter(
                (_, k) => k % 3 === j && k in s.answers,
              );
              return (
                <p key={j}>
                  {l} ·{" "}
                  {a.filter((q) => s.answers[questions.indexOf(q)]).length}/
                  {a.length} correct
                </p>
              );
            })}
            <h3>Curriculum coverage</h3>
            <p>
              {s.done.filter((id) => s.labs.includes(labFor(id))).length} of{" "}
              {s.done.length} completed lessons also have a completed lab.
            </p>
            {courses.map((l, j) => {
              const ids = [
                ...new Set(
                  curricula[j].flatMap((u) => u.sections.flatMap((v) => v[1])),
                ),
              ];
              return (
                <p key={j}>
                  {l} ·{" "}
                  {
                    ids.filter(
                      (v) => typeof v === "number" && s.done.includes(v),
                    ).length
                  }
                  /{ids.length}
                  {j === 2 ? " including planned topics" : ""}
                </p>
              );
            })}
            <h3>{!remaining.length ? "Review a topic" : "Recommended next"}</h3>
            {topicRow(next)}
            <h3>Practice by topic</h3>
            {topics.map(([name], j) => {
              const a = [0, 1, 2].map((k) => s.answers[3 * j + k]);
              return (
                <Row
                  key={j}
                  href={"practice/" + 3 * j}
                  title={name}
                  sub={
                    a.filter(Boolean).length +
                    "/3 correct" +
                    (a.includes(false) ? " · Review recommended" : "")
                  }
                />
              );
            })}
            <h3>Bookmarks & notes</h3>
            {!s.stars.length && !Object.values(s.notes).some(Boolean) && (
              <p>Bookmark a lesson or question to find it here.</p>
            )}
            {topics.map(
              (_, j) =>
                (s.stars.includes("t" + j) || s.notes[j]) && topicRow(j),
            )}
            {questions.map(
              ([q], j) =>
                s.stars.includes("q" + j) && (
                  <Row key={j} href={"practice/" + j} title={q} />
                ),
            )}
            <h3>Experiments</h3>
            {models.map((_, j) => labRow(j))}
            <Row
              href="labs"
              title={s.saved.length + " saved configurations"}
              icon={<FolderOpen />}
            />
          </>
        )}
        <Row href="settings" title="Settings & backups" icon={<Settings2 />} />
      </>
    );
  }
  function lesson() {
    const [
      why,
      mechanism,
      reasoning,
      explanation,
      problem,
      step1,
      step2,
      step3,
      caution,
      experiment,
    ] = study[i];
    const [title, obj, analogy, theory, ...body] = topics[i],
      lab = labFor(i),
      finished = s.done.includes(i);
    const seq = i >= 30 || (c === 1 && gateMap.includes(i)) ? gateMap : nmitMap,
      pos = seq.indexOf(i),
      following = seq[pos + 1];
    const prereq = [
      -1, 0, 1, 2, 0, 4, 5, 6, 7, 8, 7, 0, 11, 12, 13, 14, 15, 16, 0, 18, 11,
      11, 3, 22, 1, 24, 22, 2, 27, 28, -1, 1, 2, 3, 33, 34, 30, 36, 30, 32, 25,
      40, 1, 42,
    ][i];
    return (
      <>
        <div className="bar">
          <a href="#curriculum">
            ← Curriculum · Lesson {pos + 1} of {seq.length}
          </a>
          {star("t" + i)}
        </div>
        <h1>{title}</h1>
        <p>{obj}</p>
        {prereq >= 0 && (
          <a className="link" href={"#topics/" + prereq}>
            Prerequisite · {topics[prereq][0]}
          </a>
        )}
        <div
          className="lessonJumps"
          role="group"
          aria-label="Jump to lesson section"
        >
          {[
            ["theory", "Theory"],
            ["derivation", "Derivation"],
            ["example", "Worked example"],
            ["experiment", "Lab"],
            ["assessment", "Practice"],
            ["notes", "Notes"],
          ].map(([target, title]) => (
            <button
              type="button"
              key={target}
              onClick={() => {
                const el = document.getElementById(target);
                if (
                  target === "derivation" &&
                  el?.parentElement instanceof HTMLDetailsElement
                )
                  el.parentElement.open = true;
                el?.focus({ preventScroll: true });
                el?.scrollIntoView();
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <article className="reading">
          <h2>{why}</h2>
          <p>{analogy}</p>
          <p>{mechanism}</p>
          <p>{reasoning}</p>
          <Theory
            key={title}
            title={title}
            summary={theory}
            lines={body.slice(0, 3)}
            explanation={explanation}
            interpretation={body[3]}
          />
          <h2 id="example" tabIndex={-1}>
            Worked example
          </h2>
          <p className="problem">{problem}</p>
          <ol className="steps">
            {[step1, step2, step3].map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <aside className="caution">
            <h3>What to watch for</h3>
            <p>{caution}</p>
          </aside>
          <h2 id="experiment" tabIndex={-1}>
            Try it in the lab
          </h2>
          <p>{experiment}</p>
          {i < 14 ? (
            <Visual key={"visual-" + i} id={i} />
          ) : (
            <ExperimentView key={"experiment-" + i} id={i} />
          )}
          <Row
            href={"lab/" + lab + "/x" + preset(i).join(",")}
            title={models[lab].title}
            icon={<FlaskConical />}
          />
          <h2>In practice</h2>
          <p>{body[4]}</p>
        </article>
        <h2 id="assessment" tabIndex={-1}>
          Check your understanding
        </h2>
        {levels.map((l, j) => (
          <Row
            key={l}
            href={"practice/" + (i * 3 + j)}
            title={l}
            done={s.answers[i * 3 + j]}
          />
        ))}
        <details>
          <summary>
            <Library />
            References
            <ChevronDown />
          </summary>
          <p>
            Original GridLab lesson{" "}
            {syllabus[i] && <>· NMIT 22EE52 · Unit {unitFor(i)}</>}
            {gateMap.includes(i) ? (
              <a
                className="link"
                href={gate.source}
                target="_blank"
                rel="noreferrer"
              >
                {" "}
                · GATE 2027 EE §6 ↗
              </a>
            ) : (
              ""
            )}
          </p>
          <p>
            {seq === gateMap
              ? gate.groups.find((g) => g.lessons.includes(i))?.name
              : syllabus[i].join(" · ")}
          </p>
          <p>
            Suggested index terms · {title},{" "}
            {[
              "AC power",
              "base impedance",
              "line inductance",
              "line capacitance",
            ][lab] ?? models[lab].title}
          </p>
          {books.slice(0, 2).map((b) => (
            <p key={b}>{b}</p>
          ))}
          <a href="#library">Search your PDF →</a>
        </details>
        <h3 id="notes" tabIndex={-1}>
          My notes
        </h3>
        <textarea
          aria-label="My notes"
          placeholder="Write a note… Saved on this device."
          value={s.notes[i] || ""}
          onChange={(e) =>
            change({ notes: { ...s.notes, [i]: e.target.value } })
          }
        />
        <div className="bar lessonActions">
          <button
            className="solid"
            onClick={() =>
              change({
                done: finished ? s.done.filter((j) => j !== i) : [...s.done, i],
              })
            }
          >
            <Check />
            {finished ? "Completed · Undo" : "Mark complete"}
          </button>
          <a
            href={
              following === undefined ? "#progress" : "#topics/" + following
            }
          >
            {following === undefined ? "Progress" : "Next lesson"} →
          </a>
        </div>
      </>
    );
  }
  function page() {
    if (home)
      return (
        <>
          <section className="hero">
            <Mascot />
            <h1>
              {c === 1 ? "GATE EE · Power Systems" : "Learn power systems"}
            </h1>
            <p>
              {c === 1
                ? "GATE 2027 · Section 6 · " + track.length + " lessons"
                : "Explore the theory, run simulations, and practice problems."}
            </p>
            <div className="flex">
              <a className="btn solid" href={"#topics/" + next}>
                {last < 0
                  ? "Start learning"
                  : !remaining.length
                    ? "Review lessons"
                    : "Continue learning"}{" "}
                <ArrowRight />
              </a>
              <a className="btn" href="#labs">
                <FlaskConical />
                Open lab
              </a>
            </div>
            {last >= 0 && (
              <small>
                {topics[next][0]} · {track.length - remaining.length}/
                {track.length} completed
              </small>
            )}
          </section>
          {curriculum()}
          <section className="block">{progress()}</section>
        </>
      );
    if (path === "gate-test") return <GateTest />;
    if (path === "curriculum") return curriculum();
    if (path === "topics" && topics[i]) return lesson();
    if (path === "progress") return progress();
    if (path === "practice")
      return (
        <Practice
          key={hash}
          s={s}
          change={change}
          index={num && questions[i] ? i : -1}
          star={star}
          filter={arg}
        />
      );
    if (path === "library")
      return (
        <>
          <h1>Reference library</h1>
          <PDF />
          <h2>Suggested reading</h2>
          <p>
            Use these index terms with your edition. Chapter and page numbers
            vary by edition and have not been verified.
          </p>
          {books.map((b, j) => (
            <details key={b}>
              <summary>
                <BookOpen />
                <div className="grow">{b}</div>
                <ChevronDown />
              </summary>
              <p>
                {
                  [
                    "AC power, per-unit quantities, transmission line parameters",
                    "Power system components, per-unit representation, line inductance and capacitance",
                    "Overhead transmission and distribution",
                    "Complex power, line models and performance",
                    "Per-unit calculations and transmission lines",
                  ][j]
                }
              </p>
              {[
                [0, 3, 4, 11, 15, 18, 20, 21, 22, 27],
                [2, 3, 16, 17, 22, 24, 25],
                [14, 18, 19, 20, 21],
                [2, 3, 14, 17, 22, 24],
                [3, 7, 13, 15, 22, 23],
              ][j].map(topicRow)}
            </details>
          ))}
        </>
      );
    if (path === "labs")
      return (
        <>
          <h1>Laboratory</h1>
          <p>
            Guided experiments · {s.labs.length} completed ·{" "}
            {models.length - s.labs.length} remaining
          </p>
          {models.map((_, j) => labRow(j))}
          <h2>Saved experiments</h2>
          {!s.saved.length && (
            <p>Save a configuration inside an experiment to reopen it here.</p>
          )}
          {s.saved.map(({ id, x }, j) => (
            <div className="bar" key={j}>
              <Row
                href={"saved/" + j}
                icon={<Bookmark />}
                title={models[id].title}
                sub={x
                  .map((v, k) => models[id].fields[k][5]?.[v] ?? v)
                  .join(" · ")}
              />
              <button
                className="iconOnly"
                aria-label="Delete saved experiment"
                onClick={() =>
                  change({ saved: s.saved.filter((_, k) => k !== j) })
                }
              >
                <X />
              </button>
            </div>
          ))}
        </>
      );
    if (path === "lab" || path === "saved") {
      const id = path === "saved" ? s.saved[i]?.id : i;
      const configured = arg?.startsWith("x")
        ? arg.slice(1).split(",").map(Number)
        : [];
      if (models[id])
        return (
          <Lab
            key={hash}
            id={id}
            initial={
              path === "saved"
                ? s.saved[i].x
                : valid(id, configured)
                  ? configured
                  : undefined
            }
            done={s.labs.includes(id)}
            finish={() => change({ labs: [...s.labs, id] })}
            save={(x) => {
              change({ saved: [...s.saved, { id, x }] });
              N("Configuration saved in Laboratory");
            }}
          />
        );
    }
    if (path === "search") {
      const match = (t: string) =>
        query
          .trim()
          .toLowerCase()
          .split(/\s+/)
          .every((term) => t.toLowerCase().includes(term));
      const matches = topics.map((t, j) =>
        match(
          t.join(" ") +
            " " +
            study[j].join(" ") +
            (syllabus[j] ? " Unit " + unitFor(j) : "") +
            (gateMap.includes(j) ? " GATE" : ""),
        ),
      );
      return (
        <>
          <h1>Search GridLab</h1>
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => Q(e.target.value)}
            placeholder="Search lessons and experiments…"
          />
          {matches.map((hit, j) => hit && topicRow(j))}
          {models.map((m, j) => match(m.title) && labRow(j))}
          {!matches.some(Boolean) && !models.some((m) => match(m.title)) && (
            <p>No lessons or experiments found.</p>
          )}
        </>
      );
    }
    if (path === "settings")
      return <Settings s={s} change={change} notify={N} />;
    return <a href="#">Return home</a>;
  }
  return (
    <>
      <header>
        <a className="brand" href="#" onClick={() => toggle(false)}>
          <svg viewBox="0 0 32 36" aria-hidden="true">
            <path
              d="M19 2L4 21h10l-2 13 16-21H17Z"
              stroke="currentColor"
              strokeWidth="3"
              fill="currentColor"
              strokeLinejoin="round"
            />
          </svg>
          GridLab
        </a>
        <nav className={menu ? "open" : ""}>
          {[...nav, ["progress", "My progress"]].map(([p, l]) => (
            <a
              key={p}
              href={"#" + p}
              className={p === path ? "current" : ""}
              onClick={() => toggle(false)}
            >
              {l}
            </a>
          ))}
          <a className="mobile" onClick={() => toggle(false)} href="#settings">
            Settings
          </a>
        </nav>
        <div className="tools">
          <a
            href="#search"
            onClick={() => toggle(false)}
            className="search"
            aria-label="Search"
          >
            <Search />
            <span>Search</span>
            <kbd>⌘ K</kbd>
          </a>
          <button
            aria-label={dark ? "Light mode" : "Dark mode"}
            onClick={appTheme}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <a className="desktop" href="#settings" aria-label="Settings">
            <Settings2 />
          </a>
          <button
            aria-label="Menu"
            aria-expanded={menu}
            className="mobile"
            onClick={() => toggle(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main
        className={
          home ? "home" : path === "lab" || path === "saved" ? "wide" : ""
        }
      >
        <Suspense fallback={<p>Loading…</p>}>{page()}</Suspense>
      </main>
      <footer>
        <HardDrive /> Local storage <a href="#progress">My progress</a>
        <a href="#settings">Settings</a>
      </footer>
      {notice && (
        <div role="status" className="notice">
          {notice}
        </div>
      )}
    </>
  );
}
function Visual({ id }: { id: number }) {
  const [v, V] = useState(id === 3 ? 100 : id < 3 ? 30 : 4);
  const cap = id >= 11,
    flat = id === 8 || id === 9,
    pair = id === 5 || id === 6 || id === 12;
  const a = (v * Math.PI) / 180,
    d = v * 12,
    y = flat || pair ? 56 : 105;
  const val = cap
    ? 55.63 / Math.log(v * (flat ? Math.cbrt(2) : 1) * 100) / (pair ? 2 : 1)
    : 0.2 *
      (pair ? 2 : 1) *
      Math.log(
        (v * (flat ? Math.cbrt(2) : 1)) /
          (id === 10 ? Math.sqrt(0.007788 * 0.2) : 0.007788),
      );
  return (
    <div className="panel">
      <h3>
        {id === 3
          ? "Base conversion"
          : id < 3
            ? "AC waveforms"
            : "Conductor cross section"}
      </h3>
      <svg
        viewBox="0 0 340 150"
        role="img"
        aria-label={
          id === 3
            ? "Actual impedance relative to base"
            : id < 3
              ? "Normalized voltage and lagging current"
              : "Conductor positions at selected spacing"
        }
        fill="currentColor"
        fontSize="12"
      >
        {id === 3 ? (
          <>
            <text x="15" y="22">
              Actual · 10 Ω
            </text>
            <rect x="15" y="32" width="12" height="14" />
            <text x="15" y="90">
              Base · {(v * v) / 100} Ω at 100 MVA
            </text>
            <rect x="15" y="98" width={v * v * 0.012} height="14" />
          </>
        ) : id < 3 ? (
          <>
            <path stroke="currentColor" opacity=".25" d="M10 75h320" />
            {[
              0,
              ...(id === 1 ? [(2 * Math.PI) / 3, (4 * Math.PI) / 3] : []),
              a,
            ].map((shift, j) => (
              <polyline
                key={j}
                points={Array.from(
                  { length: 321 },
                  (_, x) =>
                    10 +
                    x +
                    "," +
                    (75 - 45 * Math.sin((x * Math.PI) / 160 - shift)),
                ).join(" ")}
                fill="none"
                stroke="currentColor"
                strokeDasharray={j === (id === 1 ? 3 : 1) ? "5 4" : ""}
                opacity={j === 1 && id === 1 ? 0.45 : j === 2 ? 0.65 : 1}
                strokeWidth="2"
              />
            ))}
            <text x="10" y="144">
              Voltage · solid / Current (phase A) · dashed
            </text>
          </>
        ) : (
          <>
            <path
              d={`M${170 - d} ${y}h${2 * d}${flat || pair ? "" : "l" + -d + " " + -1.732 * d + "Z"}`}
              stroke="currentColor"
              strokeDasharray="4 3"
            />
            {[
              [170 - d, y],
              [170 + d, y],
              ...(pair ? [] : [[170, y - (flat ? 0 : 1.732 * d)]]),
            ].map(([x, b], j) => (
              <g key={j}>
                <circle cx={x} cy={b} r="5" />
                {id === 10 && <circle cx={x + 10} cy={b} r="4" />}
                <text x={x - 4} y={b + 21}>
                  {"ABC"[j]}
                </text>
              </g>
            ))}
            <text x="10" y="144">
              {pair
                ? "Two wires"
                : flat
                  ? "Flat · transposed"
                  : id === 10
                    ? "Twin bundle"
                    : "Equilateral"}{" "}
              · radius 10 mm
            </text>
          </>
        )}
      </svg>
      <label>
        {id < 3
          ? "Current lag · " + v + "°"
          : id === 3
            ? "Voltage base · " + v + " kV"
            : "Spacing · " + v + " m"}
        <input
          type="range"
          value={v}
          min={id < 3 ? 0 : id === 3 ? 10 : 1}
          max={id < 3 ? 90 : id === 3 ? 150 : 4.5}
          step={id < 4 ? 1 : 0.1}
          onChange={(e) => V(+e.target.value)}
        />
      </label>
      <b>
        {id < 3
          ? "Power factor " + Math.cos(a).toFixed(3)
          : id === 3
            ? (1000 / v ** 2).toFixed(4) + " pu"
            : val.toFixed(3) +
              (cap ? " nF/km" : " mH/km") +
              (pair ? " · pair" : " · per phase")}
      </b>
    </div>
  );
}
type Props = { s: State; change: (v: Partial<State>) => void };
function Practice({
  index: j,
  s,
  change,
  star,
  filter,
}: Props & {
  index: number;
  star: (key: string) => React.ReactNode;
  filter?: string;
}) {
  const [answer, setAnswer] = useState(-1),
    [topic, T] = useState(-1),
    [level, L] = useState(-1);
  const allowed = (id: number) => s.course !== 1 || gateMap.includes(id);
  if (j < 0)
    return (
      <>
        <h1>Practice</h1>
        <GateLink />
        <div className="flex">
          <select
            aria-label="Topic"
            value={topic}
            onChange={(e) => T(+e.target.value)}
          >
            <option value="-1">All topics</option>
            {topics.map(
              ([t], i) =>
                allowed(i) && (
                  <option key={i} value={i}>
                    {t}
                  </option>
                ),
            )}
          </select>
          <select
            aria-label="Difficulty"
            value={level}
            onChange={(e) => L(+e.target.value)}
          >
            <option value="-1">All levels</option>
            {levels.map((l, k) => (
              <option value={k} key={k}>
                {l}
              </option>
            ))}
          </select>
        </div>
        {questions.map(
          ([q], k) =>
            allowed(Math.floor(k / 3)) &&
            (level < 0 || level === k % 3) &&
            (topic < 0 || Math.floor(k / 3) === topic) && (
              <Row
                key={k}
                href={"practice/" + k + "/" + level + "," + topic}
                title={q}
                sub={
                  levels[k % 3] +
                  " · " +
                  topics[Math.floor(k / 3)][0] +
                  (s.answers[k] === false ? " · Retry" : "")
                }
                done={s.answers[k]}
              />
            ),
        )}
      </>
    );
  const q = questions[j],
    t = Math.floor(j / 3),
    [lev, top] = (filter || "-1,-1").split(",").map(Number);
  const next = questions.findIndex(
    (_, k) =>
      k > j &&
      allowed(Math.floor(k / 3)) &&
      (lev < 0 || k % 3 === lev) &&
      (top < 0 || Math.floor(k / 3) === top),
  );
  return (
    <>
      <div className="bar">
        <a href={"#topics/" + t}>← {topics[t][0]}</a>
        {star("q" + j)}
      </div>
      <p>{levels[j % 3]}</p>
      <h2>{q[0]}</h2>
      {[0, 1, 2].map((k) => {
        const m = ((k + j * 7 + Math.floor(j / 3) + 1) % 3) + 1;
        return (
          <button
            className={"choice " + (answer === m ? "solid" : "")}
            disabled={answer >= 0}
            key={m}
            onClick={() => {
              setAnswer(m);
              change({ answers: { ...s.answers, [j]: m === 1 } });
            }}
          >
            {q[m]}
          </button>
        );
      })}
      {answer >= 0 && (
        <section aria-live="polite">
          <h3>
            {answer === 1 ? "Correct" : "Review the solution"} · {q[1]}
          </h3>
          <p>{q[4]}</p>
          <div className="bar">
            <button onClick={() => setAnswer(-1)}>Retry</button>
            <a
              className="btn solid"
              href={
                next < 0
                  ? "#practice"
                  : "#practice/" + next + "/" + (filter || "")
              }
            >
              {next < 0 ? "All questions" : "Next question"} →
            </a>
          </div>
        </section>
      )}
    </>
  );
}
function Settings({
  s,
  change,
  notify,
}: Props & { notify: (s: string) => void }) {
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, ...s })], {
        type: "application/json",
      }),
    );
    a.download = "gridlab-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function read(f: File) {
    try {
      const d = JSON.parse(await f.text());
      const index = (v: number, n: number) =>
        Number.isInteger(v) && v >= 0 && v < n;
      if (
        d.version !== 1 ||
        !["dark", "light"].includes(d.theme) ||
        !index(d.course, 3) ||
        !index(d.last + 1, topics.length + 1) ||
        typeof d.last !== "number" ||
        (d.lastGate !== undefined &&
          !index(d.lastGate + 1, topics.length + 1)) ||
        ![d.done, d.labs, d.stars, d.saved].every(Array.isArray) ||
        new Set(d.done).size !== d.done.length ||
        new Set(d.labs).size !== d.labs.length ||
        !d.done.every((v: number) => index(v, topics.length)) ||
        !d.labs.every((v: number) => index(v, models.length)) ||
        !d.stars.every(
          (v: string) => typeof v === "string" && /^[qt]\d+$/.test(v),
        ) ||
        !d.saved.every(
          ({ id, x }: State["saved"][number]) =>
            index(id, models.length) && valid(id, x),
        ) ||
        ![d.notes, d.answers].every((a) => a && a.constructor === Object) ||
        !Object.entries(d.notes).every(
          ([k, v]) => index(+k, topics.length) && typeof v === "string",
        ) ||
        !Object.entries(d.answers).every(
          ([k, v]) => index(+k, questions.length) && typeof v === "boolean",
        )
      )
        throw Error();
      if (
        confirm(
          "Replace local progress, notes and saved experiments with this backup?",
        )
      ) {
        change(
          Object.fromEntries(
            Object.keys(fresh).map((k) => [k, d[k] ?? fresh[k as keyof State]]),
          ),
        );
        notify("Backup restored");
      }
    } catch {
      notify("Invalid GridLab backup");
    }
  }
  return (
    <>
      <h1>Settings</h1>
      <h2>Appearance</h2>
      <div className="flex">
        {["Light", "Dark"].map((t) => (
          <button
            key={t}
            className={t.toLowerCase() === s.theme ? "solid" : ""}
            onClick={() => change({ theme: t.toLowerCase() })}
          >
            {t}
          </button>
        ))}
      </div>
      <h2>Local data</h2>
      <p>
        Lessons, practice results, bookmarks, notes and saved experiments stay
        in this browser. Clearing browser data erases your progress. Export a
        JSON backup before changing devices.
      </p>
      <div className="flex">
        <button onClick={download}>Export backup</button>
        <label className="btn">
          Import backup
          <input
            className="file"
            type="file"
            accept=".json"
            onChange={(e) => {
              if (e.target.files?.[0]) read(e.target.files[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
    </>
  );
}
async function start() {
  let initial = fresh;
  try {
    initial = {
      ...fresh,
      ...JSON.parse(localStorage.gridlab || "{}"),
      ...(await get("gridlab")),
    };
  } catch {}
  createRoot(document.getElementById("root")!).render(
    <App initial={initial} />,
  );
}
start();
