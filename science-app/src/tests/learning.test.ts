import { describe, it, expect, vi } from "vitest";
import {
  airJourney,
  foodJourney,
  questions,
  vocabulary,
  games,
  lessons,
} from "../data/curriculum";
import {
  adaptive,
  applyAnswer,
  evaluate,
  initial,
  makeExam,
  record,
  completion,
  normalise,
} from "../learning/engine";
import { load, save, validate } from "../storage/progress";
describe("curriculum integrity", () => {
  it("covers the 29 terms, every game and every curriculum field", () => {
    expect(vocabulary).toHaveLength(29);
    expect(games).toHaveLength(16);
    expect(questions.length).toBeGreaterThanOrEqual(180);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) {
      for (const key of [
        "id",
        "system",
        "type",
        "prompt",
        "es",
        "answer",
        "explanation",
        "explanationEs",
        "objective",
      ] as const)
        expect(q[key], q.id + ":" + key).toBeTruthy();
      if (q.options) {
        expect(new Set(q.options).size, q.id).toBe(q.options.length);
        if (q.type !== "order") expect(q.options).toContain(q.answer);
      }
      expect(evaluate(q, q.answer)).toBe(true);
    }
    for (const v of vocabulary) {
      expect(
        v.en && v.es && v.definition && v.definitionEs && v.example,
      ).toBeTruthy();
      expect(
        questions.some((q) => q.vocab.includes(v.id) && q.type === "write"),
      ).toBe(true);
      expect(lessons[v.system].some((s) => s.words.includes(v.id))).toBe(true);
    }
  });
  it("keeps the exact school journeys and excludes digestive helpers", () => {
    expect(foodJourney).toEqual([
      "mouth",
      "esophagus",
      "stomach",
      "small-intestine",
      "large-intestine",
      "rectum",
    ]);
    expect(airJourney).toEqual([
      "nose",
      "pharynx",
      "larynx",
      "trachea",
      "bronchi",
      "lungs",
    ]);
    expect(foodJourney).not.toContain("liver");
    expect(foodJourney).not.toContain("pancreas");
    const q = questions.find((q) => q.id === "digestive-order")!;
    expect(evaluate(q, [...q.options!].reverse().join(" > "))).toBe(false);
  });
  it("retains the key scientific corrections", () => {
    expect(
      questions.find((q) => q.prompt === "Human blood is blue inside veins.")
        ?.answer,
    ).toBe("False");
    expect(
      questions.find((q) => q.prompt === "Inhaled air contains only oxygen.")
        ?.answer,
    ).toBe("False");
    expect(
      questions.find((q) => q.prompt === "Does food travel through the liver?")
        ?.answer,
    ).toBe("No");
  });
});
describe("recall and mastery", () => {
  it("accepts case, spacing and British oesophagus but not incorrect spelling", () => {
    const q = questions.find((q) => q.id === "esophagus-write")!;
    expect(evaluate(q, " OESOPHAGUS ")).toBe(true);
    expect(evaluate(q, "esophgus")).toBe(false);
    expect(normalise("Small   intestine")).toBe("small intestine");
  });
  it("requires several dates, several types and active recall for mastery", () => {
    let m;
    for (let i = 0; i < 20; i++)
      m = record(m, true, "choice", false, new Date("2026-12-09"));
    expect(m!.level).toBeLessThan(4);
    m = record(m, true, "image", false, new Date("2026-12-10"));
    m = record(m, true, "write", false, new Date("2026-12-11"));
    expect(m.level).toBe(4);
    expect(m.next.slice(0, 10)).toBe("2026-12-25");
    m = record(m, false, "write", false, new Date("2026-12-12"));
    expect(m.level).toBeLessThan(4);
    expect(m.incorrect).toBe(1);
  });
  it("does not award mastery for hint-assisted successes", () => {
    let m;
    for (let i = 0; i < 10; i++)
      m = record(m, true, "write", true, new Date(`2026-12-${10 + i}`));
    expect(m!.level).toBeLessThan(3);
  });
  it("preserves rewards when recording errors and separates objectives", () => {
    const p = completion(initial(), "memory", 4, 4);
    const q = questions.find((q) => q.id === "heart-image")!;
    const next = applyAnswer(p, q, false);
    expect(next.stars).toBe(p.stars);
    expect(next.objectives["organ:heart"].incorrect).toBe(1);
    expect(next.objectives["word:heart"].incorrect).toBe(1);
    expect(next.objectives["journey:digestive"]).toBeUndefined();
  });
  it("prioritises weak concepts without duplicating questions", () => {
    const p = initial();
    const pool = questions.slice(0, 30);
    pool
      .slice(15)
      .forEach(
        (q) =>
          (p.objectives[q.objective] = {
            attempts: 20,
            correct: 20,
            incorrect: 0,
            streak: 20,
            types: ["write", "choice", "image"],
            dates: ["a", "b", "c"],
            last: new Date().toISOString(),
            next: new Date(Date.now() + 1e9).toISOString(),
            hints: false,
            level: 4,
          }),
      );
    const chosen = adaptive(pool, p, 10);
    expect(new Set(chosen.map((q) => q.id)).size).toBe(10);
    expect(
      chosen.filter((q) => (p.objectives[q.objective]?.level || 0) < 4).length,
    ).toBeGreaterThanOrEqual(6);
  });
});
describe("exam generation and persistence", () => {
  it("creates varied exams with >=25% writing and no Spanish prompts", () => {
    for (const exam of [1, 2] as const)
      for (const n of [10, 20, 30])
        for (let i = 0; i < 15; i++) {
          const paper = makeExam(exam, n);
          expect(paper).toHaveLength(n);
          expect(new Set(paper.map((q) => q.id)).size).toBe(n);
          expect(
            paper.filter((q) => ["write", "concept"].includes(q.type)).length,
          ).toBeGreaterThanOrEqual(Math.ceil(n * 0.25));
          expect(
            paper.some(
              (q) => q.id.endsWith("-translate") || q.id.endsWith("-true"),
            ),
          ).toBe(false);
          if (exam === 1)
            expect(
              paper.every((q) =>
                ["digestive", "respiratory"].includes(q.system),
              ),
            ).toBe(true);
          else
            expect(
              paper.some((q) => q.system === "circulatory") &&
                paper.some((q) => q.system === "healthy"),
            ).toBe(true);
        }
    expect(makeExam(1, 20).map((q) => q.id)).not.toEqual(
      makeExam(1, 20).map((q) => q.id),
    );
  });
  it("saves and reloads progress, handles unavailable storage, and rejects broken backups", () => {
    const data = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => data.get(k) || null,
      setItem: (k: string, v: string) => data.set(k, v),
    });
    const p = completion(initial(), "feed", 6, 6);
    expect(save(p)).toBe(true);
    expect(load()).toEqual(p);
    expect(() => validate({ ...p, stars: -1 })).toThrow();
    expect(() =>
      validate({ ...p, objectives: { bad: { level: 9 } } }),
    ).toThrow();
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw Error();
      },
      setItem: () => {
        throw Error();
      },
    });
    expect(save(p)).toBe(false);
    expect(load().stars).toBe(0);
    vi.unstubAllGlobals();
  });
});
