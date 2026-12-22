/**
 * Zadanie dnia: jedno dziennie, takie samo dla wszystkich, zależne od daty.
 * Zrobione daje gwiazdki, a kolejne dni pod rząd (seria 🔥) — trochę więcej.
 */

import { dayNumber } from "./rewards.js";
import type { Unit } from "./words.js";

export type Task = {
  /** Dział, w którym liczą się odpowiedzi; `null` = wszędzie. */
  readonly unit: Unit | null;
  readonly goal: number;
  readonly label: string;
};

export type Daily = {
  /** Dzień, którego dotyczy `n` i `done`. */
  readonly day: string;
  readonly n: number;
  readonly done: boolean;
  /** Dni pod rząd, licząc do `last` — ostatniego dnia z zrobionym zadaniem. */
  readonly streak: number;
  readonly last: string;
};

export const EMPTY_DAILY: Daily = { day: "", n: 0, done: false, streak: 0, last: "" };

const ANY: Task = { unit: null, goal: 20, label: "20 dobrych odpowiedzi w dowolnym dziale" };
const XMAS: Task = { unit: "xmas", goal: 10, label: "10 dobrych odpowiedzi w Extra (Christmas)" };

/** Be / have got wraca dwa razy w tygodniu — to na razie najtrudniejsze. */
const WEEK: readonly Task[] = [
  { unit: "have", goal: 10, label: "10 dobrych odpowiedzi w Unit 4 (Be / have got)" },
  { unit: 2, goal: 10, label: "10 dobrych odpowiedzi w Unit 2" },
  ANY,
  { unit: "there", goal: 8, label: "8 dobrych odpowiedzi w Unit 3 (There is / are)" },
  { unit: "have", goal: 12, label: "12 dobrych odpowiedzi w Unit 4 (Be / have got)" },
  { unit: 3, goal: 10, label: "10 dobrych odpowiedzi w Unit 3 (Pokoje i meble)" },
  XMAS,
];

const isChristmas = (day: string): boolean => day.slice(5) >= "12-01" || day.slice(5) <= "01-06";

export function taskFor(day: string): Task {
  const t = WEEK[dayNumber(day) % WEEK.length] ?? ANY;
  return t === XMAS && !isChristmas(day) ? ANY : t;
}

/** Seria widoczna dziś: żyje, jeśli zadanie zrobiono dziś albo wczoraj. */
export const streakNow = (d: Daily, today: string): number =>
  d.last !== "" && dayNumber(today) - dayNumber(d.last) <= 1 ? d.streak : 0;

/** Nagroda: 5 gwiazdek i po jednej za każdy wcześniejszy dzień serii, razem do 10. */
export const rewardFor = (streak: number): number => 5 + Math.min(5, Math.max(0, streak - 1));

/** Dzisiejszy stan — z nowym dniem licznik rusza od zera. */
export const todays = (d: Daily, today: string): Daily => (d.day === today ? d : { ...d, day: today, n: 0, done: false });

/** Dobra odpowiedź w dziale `unit`; `won` to gwiazdki, gdy właśnie skończyło się zadanie. */
export function countAnswer(d: Daily, task: Task, unit: Unit, today: string): { daily: Daily; won: number } {
  const now = todays(d, today);
  if (now.done || (task.unit !== null && task.unit !== unit)) return { daily: now, won: 0 };
  const n = now.n + 1;
  if (n < task.goal) return { daily: { ...now, n }, won: 0 };
  const streak = streakNow(now, today) + 1;
  return { daily: { day: today, n, done: true, streak, last: today }, won: rewardFor(streak) };
}

export function decodeDaily(raw: unknown): Daily {
  if (typeof raw !== "object" || raw === null) return EMPTY_DAILY;
  const r = raw as Record<string, unknown>;
  const day = (v: unknown): string => (typeof v === "string" && !Number.isNaN(dayNumber(v)) ? v : "");
  const n = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
  return { day: day(r["day"]), n: n(r["n"]), done: r["done"] === true, streak: n(r["streak"]), last: day(r["last"]) };
}

/** Dwa urządzenia: nowszy dzień, a seria z późniejszego zrobionego zadania. */
export function mergeDaily(a: Daily, b: Daily): Daily {
  const cur = a.day === b.day ? { day: a.day, n: Math.max(a.n, b.n), done: a.done || b.done } : a.day > b.day ? a : b;
  const run = a.last === b.last ? { last: a.last, streak: Math.max(a.streak, b.streak) } : a.last > b.last ? a : b;
  return { day: cur.day, n: cur.n, done: cur.done, last: run.last, streak: run.streak };
}
