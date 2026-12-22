/**
 * Port chmury dla angielskiego: konto (pseudonim + hasło), zapis całego postępu
 * i ranking. Aplikacja nie wie nic o Supabase — w testach podstawiamy atrapę.
 */

import type { Result } from "../domain/types.js";
import type { Home } from "./rewards.js";
import type { Credentials } from "../ports/sync.js";

export type { Credentials };

/** Wiersz rankingu — tylko pseudonim i gwiazdki, nic więcej o dziecku. */
export type Score = {
  readonly username: string;
  readonly stars: number;
  readonly week: string;
  readonly weekStars: number;
  /** Identyfikator awatara z `rewards.ts` („star", „fox"…). */
  readonly avatar: string;
};

export type EnglishCloud = {
  currentUser(): Promise<string | null>;
  signIn(credentials: Credentials): Promise<Result<string>>;
  signUp(credentials: Credentials): Promise<Result<string>>;
  signOut(): Promise<void>;
  /** Własny zapis postępu albo `null`, gdy jeszcze go nie ma. */
  loadState(): Promise<Result<unknown>>;
  saveState(state: unknown, score: Omit<Score, "username"> & { readonly home: Home }): Promise<Result<true>>;
  scores(): Promise<Result<readonly Score[]>>;
  /** Dom osoby z rankingu (surowy zapis, do `decodeHome`) albo `null`, gdy go nie ma. */
  home(username: string): Promise<Result<unknown>>;
};

/** Pseudonim → adres dla Supabase. Inna domena niż kurs włoski, więc konta się nie mieszają. */
export const EN_EMAIL_DOMAIN = "angielski.learning-italian.app";

export const decodeScore = (v: unknown): Score | null => {
  if (typeof v !== "object" || v === null) return null;
  const r = v as Record<string, unknown>;
  const n = (x: unknown): number => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
  if (typeof r["username"] !== "string") return null;
  return {
    username: r["username"],
    stars: n(r["stars"]),
    week: typeof r["week"] === "string" ? r["week"] : "",
    weekStars: n(r["week_stars"] ?? r["weekStars"]),
    avatar: typeof r["avatar"] === "string" ? r["avatar"] : "star",
  };
};

/** Ranking tygodnia i ogólny: sortowanie z remisem po pseudonimie, żeby kolejność była stała. */
export function ranking(scores: readonly Score[], kind: "week" | "all", currentWeek: string): Score[] {
  const value = (s: Score): number => (kind === "all" ? s.stars : s.week === currentWeek ? s.weekStars : 0);
  return scores
    .filter((s) => value(s) > 0)
    .slice()
    .sort((a, b) => value(b) - value(a) || a.username.localeCompare(b.username));
}
