import type { Progress } from "../types";
import { initial } from "../learning/engine";
export const KEY = "my-body-adventure-v1";
export function validate(data: unknown): Progress {
  if (!data || typeof data !== "object")
    throw new Error("Choose a My Body Adventure progress backup.");
  const p = data as Progress;
  if (
    p.version !== 1 ||
    typeof p.name !== "string" ||
    p.name.length > 40 ||
    !["help", "bilingual", "english"].includes(p.language) ||
    !["en-GB", "en-US"].includes(p.voice) ||
    typeof p.sound !== "boolean" ||
    ![1, 2].includes(p.exam) ||
    ![5, 10, 15].includes(p.minutes)
  )
    throw new Error("The backup settings are not valid.");
  for (const key of ["stars", "xp", "seconds"] as const)
    if (!Number.isFinite(p[key]) || p[key] < 0)
      throw new Error("The backup has invalid progress values.");
  if (
    !p.objectives ||
    Array.isArray(p.objectives) ||
    !Array.isArray(p.completed) ||
    !Array.isArray(p.history) ||
    !Array.isArray(p.exams) ||
    !p.observations ||
    !p.lessonSteps ||
    !p.lapbook
  )
    throw new Error("The backup is incomplete.");
  for (const m of Object.values(p.objectives))
    if (
      !m ||
      ![0, 1, 2, 3, 4].includes(m.level) ||
      !["attempts", "correct", "incorrect", "streak"].every(
        (k) =>
          Number.isFinite(m[k as keyof typeof m]) &&
          Number(m[k as keyof typeof m]) >= 0,
      ) ||
      !Array.isArray(m.types) ||
      !Array.isArray(m.dates) ||
      typeof m.last !== "string" ||
      typeof m.next !== "string"
    )
      throw new Error("The backup contains invalid mastery records.");
  if (
    !p.completed.every((x) => typeof x === "string") ||
    !p.history.every(
      (x) =>
        x &&
        typeof x.activity === "string" &&
        typeof x.date === "string" &&
        Number.isFinite(x.score) &&
        Number.isFinite(x.total),
    ) ||
    !p.exams.every(
      (x) =>
        x &&
        typeof x.date === "string" &&
        Number.isFinite(x.score) &&
        Number.isFinite(x.total) &&
        [1, 2].includes(x.exam),
    )
  )
    throw new Error("The backup history is invalid.");
  if (
    !Object.values(p.observations).every((x) => typeof x === "string") ||
    !Object.values(p.lessonSteps).every((x) => Number.isInteger(x) && x >= 0) ||
    !Object.values(p.lapbook).every(
      (x) => Array.isArray(x) && x.every((y) => typeof y === "string"),
    )
  )
    throw new Error("The backup activities are invalid.");
  if (
    p.earnedBadges !== undefined &&
    (!Array.isArray(p.earnedBadges) ||
      !p.earnedBadges.every((x) => typeof x === "string"))
  )
    throw new Error("The achievement record is invalid.");
  return { ...initial(), ...p };
}
export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? validate(JSON.parse(raw)) : initial();
  } catch {
    return initial();
  }
}
export function save(p: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
}
