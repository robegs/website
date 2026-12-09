import type { Progress, Mastery, Question } from "../types";
import { questions, shuffle, vocabulary } from "../data/curriculum";
export const initial = (): Progress => ({
  version: 1,
  name: "Sofía",
  language: "help",
  voice: "en-GB",
  sound: false,
  exam: 1,
  minutes: 10,
  stars: 0,
  xp: 0,
  seconds: 0,
  objectives: {},
  completed: [],
  earnedBadges: [],
  accessory: "none",
  history: [],
  exams: [],
  observations: {},
  lessonSteps: {},
  lapbook: {},
});
export const normalise = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.!?]$/, "")
    .replace(/oesophagus/g, "esophagus");
export const evaluate = (q: Question, value: string) =>
  [q.answer, ...(q.accept || [])].some(
    (a) => normalise(a) === normalise(value),
  );
export function distance(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [
    i,
    ...Array(b.length).fill(0),
  ]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return d[a.length][b.length];
}
export const fresh = (): Mastery => ({
  attempts: 0,
  correct: 0,
  incorrect: 0,
  streak: 0,
  last: "",
  next: "",
  types: [],
  dates: [],
  hints: false,
  level: 0,
});
export function record(
  previous: Mastery | undefined,
  correct: boolean,
  type: string,
  hints = false,
  now = new Date(),
): Mastery {
  const m = { ...(previous || fresh()) };
  const date = now.toISOString().slice(0, 10);
  m.attempts++;
  m.last = now.toISOString();
  m.hints = hints;
  if (correct) {
    m.correct++;
    m.streak = hints ? 0 : m.streak + 1;
    if (!hints) {
      m.types = [...new Set([...m.types, type])];
      m.dates = [...new Set([...m.dates, date])];
    }
  } else {
    m.incorrect++;
    m.streak = 0;
  }
  m.level =
    m.correct === 0
      ? 1
      : m.streak >= 4 &&
          m.dates.length >= 3 &&
          m.types.length >= 3 &&
          m.types.some((t) =>
            ["write", "concept", "spelling", "order"].includes(t),
          )
        ? 4
        : m.streak >= 3 && m.types.length >= 2
          ? 3
          : 2;
  if (!correct || hints) m.level = Math.min(m.level, 2) as Mastery["level"];
  const days = [0, 1, 3, 7, 14][m.level];
  m.next = new Date(now.getTime() + days * 86400000).toISOString();
  return m;
}
export function applyAnswer(
  p: Progress,
  q: Question,
  correct: boolean,
  hints = false,
  type = q.type,
): Progress {
  const objectives = { ...p.objectives };
  const ids = new Set([
    q.objective,
    ...q.vocab.map((v) => `word:${v}`),
    `system:${q.system}`,
  ]);
  ids.forEach((id) => {
    objectives[id] = record(objectives[id], correct, type, hints);
  });
  return { ...p, objectives, xp: p.xp + (correct ? 5 : 1) };
}
export function priority(q: Question, p: Progress) {
  const m = p.objectives[q.objective];
  if (!m || m.attempts === 0) return 8;
  return (
    (4 - m.level) * 3 +
    (m.streak === 0 ? 6 : 0) +
    (Date.parse(m.next) < Date.now() ? 4 : 0)
  );
}
export function adaptive(pool: Question[], p: Progress, n: number) {
  const unique = [...new Map(pool.map((q) => [q.id, q])).values()];
  const by = (level: number[]) =>
    shuffle(
      unique.filter((q) =>
        level.includes(p.objectives[q.objective]?.level || 0),
      ),
    ).sort((a, b) => priority(b, p) - priority(a, p));
  const picked = [
    ...by([0, 1, 2]).slice(0, Math.ceil(n * 0.6)),
    ...by([3]).slice(0, Math.floor(n * 0.25)),
    ...by([4]).slice(0, Math.floor(n * 0.15)),
  ];
  const used = new Set(picked.map((q) => q.id));
  return shuffle(
    [
      ...picked,
      ...shuffle(unique.filter((q) => !used.has(q.id))).sort(
        (a, b) => priority(b, p) - priority(a, p),
      ),
    ].slice(0, n),
  );
}
export function makeExam(exam: 1 | 2, n: number) {
  const pool = questions.filter(
    (q) =>
      (exam === 1 ? ["digestive", "respiratory"].includes(q.system) : true) &&
      !q.id.endsWith("-translate") &&
      !q.id.endsWith("-true") &&
      !q.id.endsWith("-false"),
  );
  const writtenPool = shuffle(
    pool.filter((q) => ["write", "concept"].includes(q.type)),
  );
  const priorityWriting =
    exam === 2
      ? writtenPool
          .filter((q) => q.system === "circulatory")
          .slice(0, Math.ceil(n * 0.15))
      : [];
  const writing = [
    ...priorityWriting,
    ...writtenPool.filter((q) => !priorityWriting.includes(q)),
  ].slice(0, Math.ceil(n * 0.3));
  const rest = shuffle(pool.filter((q) => !writing.includes(q)));
  const result = [...writing];
  // Cover distinct formats and journeys before filling from the pool.
  for (const type of ["order", "image", "truefalse", "choice"] as const) {
    const q = rest.find((q) => q.type === type && !result.includes(q));
    if (q) result.push(q);
  }
  if (exam === 2) {
    for (const topic of ["healthy", "circulatory"]) {
      const target =
        topic === "circulatory"
          ? Math.ceil(n * 0.4)
          : Math.max(1, Math.floor(n * 0.15));
      for (const q of rest.filter((q) => q.system === topic)) {
        if (result.filter((q) => q.system === topic).length >= target) break;
        if (!result.includes(q) && result.length < n) result.push(q);
      }
    }
  }
  for (const q of rest)
    if (!result.includes(q) && result.length < n) result.push(q);
  // Matching is a recall pair, with a word bank, not an extra answer leak.
  const match = result.findIndex(
    (q) => q.type === "choice" && q.vocab.length === 1,
  );
  if (match >= 0)
    result[match] = {
      ...result[match],
      id: result[match].id + "-match",
      type: "match",
      prompt: "Match this definition to its word: " + result[match].explanation,
    };
  return shuffle(result.slice(0, n));
}
export function completion(p: Progress, id: string, score = 1, total = 1) {
  return {
    ...p,
    stars: p.stars + Math.max(1, score),
    xp: p.xp + 10,
    completed: [...new Set([...p.completed, id])],
    history: [
      { date: new Date().toISOString(), activity: id, score, total },
      ...p.history,
    ].slice(0, 300),
  };
}
export const masteryCount = (p: Progress) =>
  vocabulary.filter((v) => p.objectives[`word:${v.id}`]?.level === 4).length;
export const badges = (p: Progress) =>
  [
    ["First Steps", p.completed.some((c) => c.startsWith("lesson-"))],
    ["Food Explorer", p.completed.includes("lesson-digestive")],
    ["Air Explorer", p.completed.includes("lesson-respiratory")],
    ["Heart Hero", p.completed.includes("lesson-circulatory")],
    ["Vocabulary Master", masteryCount(p) === 29],
    ["Spelling Champion", p.completed.includes("spelling")],
    ["Memory Master", p.completed.includes("memory")],
    [
      "Healthy Hero",
      Object.entries(p.objectives).filter(
        ([id, m]) => id.startsWith("habit:") && m.level === 4,
      ).length === 5,
    ],
    [
      "Exam Ready",
      p.exams.some((e) => e.total === 30 && e.score / e.total >= 0.9),
    ],
    [
      "Body Expert",
      ["digestive", "respiratory", "circulatory"].every(
        (s) => p.objectives[`system:${s}`]?.level === 4,
      ),
    ],
  ].map(([name, earned]) => [
    name,
    earned || (p.earnedBadges || []).includes(String(name)),
  ]) as [string, boolean][];
