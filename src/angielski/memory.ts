/**
 * Pamięć słówek: każde słówko siedzi w „pudełku". Dobra odpowiedź przesuwa je
 * dalej (wróci po 1, 3, 7, 14, 30 dniach), błąd cofa na początek. Słówko, które
 * czeka na powtórkę, daje więcej gwiazdek, a świetnie znane — żadnej.
 */

import { CARDS, type Card } from "./words.js";
import { dayNumber } from "./rewards.js";

export type Entry = {
  /** Pudełko: indeks w `INTERVALS`. */
  readonly b: number;
  /** Dzień ostatniej liczącej się odpowiedzi. */
  readonly d: string;
  /** Ile razy była pomyłka. */
  readonly m: number;
};
export type Memory = Readonly<Record<string, Entry>>;

/** Po ilu dniach słówko z danego pudełka wraca do powtórki. */
export const INTERVALS: readonly number[] = [0, 1, 3, 7, 14, 30];
const LAST = INTERVALS.length - 1;
/** Od tego pudełka słówko jest „świetnie znane" (dobre odpowiedzi w co najmniej trzech różnych dniach). */
const WELL_KNOWN = 3;

export const isDue = (e: Entry, today: string): boolean => dayNumber(today) - dayNumber(e.d) >= (INTERVALS[e.b] ?? 0);

/** Kilka dobrych odpowiedzi jednego dnia liczy się raz — zapamiętuje się przez przerwy. */
export function afterAnswer(e: Entry | undefined, ok: boolean, today: string): Entry {
  if (!ok) return { b: 0, d: today, m: (e?.m ?? 0) + 1 };
  if (e === undefined) return { b: 1, d: today, m: 0 };
  return isDue(e, today) ? { b: Math.min(LAST, e.b + 1), d: today, m: e.m } : e;
}

/** Nowe albo świeżo ćwiczone: 1. Do powtórki: 2. Świetnie znane, jeszcze nie pora: 0. */
export function starsForWord(e: Entry | undefined, today: string): 0 | 1 | 2 {
  if (e === undefined) return 1;
  if (isDue(e, today)) return 2;
  return e.b >= WELL_KNOWN ? 0 : 1;
}

/** Fiszki ocenia się samemu, więc za słówko już dziś umiane drugiej gwiazdki nie ma. */
export const starsForSelf = (e: Entry | undefined, today: string): 0 | 1 => (e === undefined || isDue(e, today) ? 1 : 0);

/** Słówka do powtórki: najpierw te z pomyłkami i z najniższych pudełek. */
export function dueCards(memory: Memory, today: string): Card[] {
  return CARDS.map((c) => ({ c, e: memory[c.en] }))
    .filter((x): x is { c: Card; e: Entry } => x.e !== undefined && isDue(x.e, today))
    .sort((a, b) => a.e.b - b.e.b || b.e.m - a.e.m)
    .map((x) => x.c);
}

/** Lepiej znane słówka trzeba w powtórce wpisać; całych pytań („What's your name?") — nie. */
export const typedInReview = (card: Card, e: Entry | undefined): boolean => (e?.b ?? 0) >= 2 && card.section !== "pytania";

export function decodeMemory(raw: unknown): Memory {
  if (typeof raw !== "object" || raw === null) return {};
  const src = raw as Record<string, unknown>;
  const out: Record<string, Entry> = {};
  for (const { en } of CARDS) {
    const v = src[en];
    if (typeof v !== "object" || v === null) continue;
    const { b, d, m } = v as Record<string, unknown>;
    if (typeof b !== "number" || !Number.isInteger(b) || b < 0 || b > LAST) continue;
    if (typeof d !== "string" || Number.isNaN(dayNumber(d))) continue;
    out[en] = { b, d, m: typeof m === "number" && Number.isFinite(m) && m > 0 ? Math.floor(m) : 0 };
  }
  return out;
}

/** Dwa urządzenia: wygrywa późniejsza odpowiedź, a tego samego dnia ta z większą liczbą pomyłek. */
export function mergeMemory(a: Memory, b: Memory): Memory {
  const out: Record<string, Entry> = { ...a };
  for (const [en, y] of Object.entries(b)) {
    const x = out[en];
    const newer = x === undefined || y.d > x.d || (y.d === x.d && (y.m > x.m || (y.m === x.m && y.b > x.b)));
    out[en] = { ...(newer ? y : x), m: Math.max(x?.m ?? 0, y.m) };
  }
  return out;
}
