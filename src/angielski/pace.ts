/**
 * Tempo: pierwsze gwiazdki dnia są za każdą odpowiedź, potem za co drugą, a na
 * końcu za co trzecią. Zwykła nauka nic nie traci, a klikanie w kółko się nie
 * opłaca. Zadanie dnia i podlewanie kwiatków liczą się zawsze w całości.
 */

import { dayNumber } from "./rewards.js";

/** Ile gwiazdek należałoby się dziś bez zwalniania. */
export type Pace = { readonly d: string; readonly n: number };

export const EMPTY_PACE: Pace = { d: "", n: 0 };

/** Tyle gwiazdek dziennie jest za każdą odpowiedź… */
export const FULL = 30;
/** …a do tylu należnych — za co drugą; dalej za co trzecią. */
export const HALF_TO = 90;

export const paid = (n: number): number =>
  n <= FULL ? n : n <= HALF_TO ? FULL + Math.floor((n - FULL) / 2) : FULL + (HALF_TO - FULL) / 2 + Math.floor((n - HALF_TO) / 3);

/** Za co którą odpowiedź jest teraz gwiazdka. */
export const everyNth = (p: Pace, today: string): 1 | 2 | 3 => (p.d !== today || p.n < FULL ? 1 : p.n < HALF_TO ? 2 : 3);

export function earn(p: Pace, stars: number, today: string): { pace: Pace; stars: number } {
  const n = p.d === today ? p.n : 0;
  return { pace: { d: today, n: n + stars }, stars: paid(n + stars) - paid(n) };
}

export function decodePace(raw: unknown): Pace {
  if (typeof raw !== "object" || raw === null) return EMPTY_PACE;
  const { d, n } = raw as Record<string, unknown>;
  if (typeof d !== "string" || Number.isNaN(dayNumber(d))) return EMPTY_PACE;
  return { d, n: typeof n === "number" && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0 };
}

export const mergePace = (a: Pace, b: Pace): Pace => (a.d === b.d ? { d: a.d, n: Math.max(a.n, b.n) } : a.d > b.d ? a : b);
