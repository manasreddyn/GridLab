import raw from "./content/topics.txt?raw";
import qs from "./content/questions.txt?raw";
import nmit from "./content/nmit.json";
import gate from "./content/gate-v1.json";
import extended from "./content/extended.json";
export const topics = raw
  .trim()
  .split("\n")
  .map((t) => t.split("|"));
export const questions = qs
  .trim()
  .split("\n")
  .map((t) => t.split("|"));
export const courses = [
  "NMIT · Power Systems-I",
  "GATE · Electrical Engineering",
  "Extended curriculum",
];
export const books = [
  "C.L. Wadhwa — Electrical Power Systems",
  "Nagrath & Kothari — Modern Power System Analysis",
  "Soni, Gupta & Bhatnagar — A Course of Electrical Power",
  "Hadi Saadat — Power System Analysis",
  "Stevenson — Elements of Power System Analysis",
];
export const labFor = (i: number) =>
  [
    0, 0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 6, 7, 8, 11, 9,
    8, 8, 10, 10, 10,
  ][i];
export const unitFor = (i: number) =>
  i < 14 ? 1 : i < 18 ? 2 : i < 22 ? 3 : i < 27 ? 4 : 5;
const gateLessons: Record<number, number[]> = {
  1: [4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
  2: [15, 16, 17],
  3: [3],
  8: [24],
  9: [22, 23, 25],
  10: [26],
};
export const gateMap = [...new Set(Object.values(gateLessons).flat())];
type Unit = { name: string; sections: [string, (string | number)[]][] };
const units: Unit[] = [];
const lessonGroups = [
  [0, 1, 2, 3],
  [4, 5, 6, 7, 8, 9, 10],
  [11, 12, 13],
  [14, 15, 16, 17],
  [18, 19],
  [20],
  [21],
  [22, 23, 26],
  [24],
  [25],
  [27, 28, 29],
];
export const syllabus: Record<number, string[]> = {};
let section = 0;
for (const [key, items] of Object.entries(nmit)) {
  if (key.startsWith("Unit"))
    units.push({ name: key.split(" — ")[1], sections: [] });
  if (items.length) {
    const ids = lessonGroups[section++];
    units.at(-1)!.sections.push([key.startsWith("Unit") ? "" : key, ids]);
    for (const id of ids) syllabus[id] = items;
  }
}
export const curricula: Unit[][] = [
  units,
  gate["Power Systems"].map((name, i) => ({
    name,
    sections: [["", gateLessons[i] ?? [name]]],
  })),
  Object.entries(extended).map(([name, list]) => ({
    name,
    sections: [
      [
        "",
        name === "Power System Protection"
          ? list.map((t) => (t === "Circuit breakers" ? 26 : t))
          : list,
      ],
    ],
  })),
];
export const levels = ["Conceptual", "University numerical", "GATE-style"];
export const fresh = {
  done: [] as number[],
  labs: [] as number[],
  stars: [] as string[],
  answers: {} as Record<number, boolean>,
  course: 0,
  last: -1,
  theme: "light",
  notes: {} as Record<number, string>,
  saved: [] as { id: number; x: number[] }[],
};
export type State = typeof fresh;

import studyText from "./content/study.txt?raw";
export const study = studyText
  .trim()
  .split(/\r?\n\r?\n/)
  .map((block) => block.split(/\r?\n/));
