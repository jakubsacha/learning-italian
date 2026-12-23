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

/** Kwiatek z rankingu: ile razy go podlano i czy ja już dziś podlałam. */
export type FlowerInfo = { readonly total: number; readonly today: boolean };

/** Podlania od numeru `since`: ile ja podlałam, ile razy podlano mój kwiatek i kto. */
export type GardenNews = {
  readonly last: number;
  readonly given: number;
  readonly received: number;
  readonly from: readonly string[];
  readonly total: number;
};

export type Watered = "ok" | "already" | "self" | "nobody";

const count = (v: unknown): number => (typeof v === "number" && Number.isSafeInteger(v) && v >= 0 ? v : 0);
const fields = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {});

export const decodeFlowerInfo = (v: unknown): FlowerInfo => ({ total: count(fields(v)["total"]), today: fields(v)["today"] === true });

export const decodeNews = (v: unknown): GardenNews => {
  const r = fields(v);
  const from = Array.isArray(r["from"]) ? r["from"].filter((x): x is string => typeof x === "string") : [];
  return { last: count(r["last"]), given: count(r["given"]), received: count(r["received"]), from, total: count(r["total"]) };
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
  /** Podlewa czyjś kwiatek; że tylko raz dziennie, pilnuje baza. */
  water(username: string): Promise<Result<Watered>>;
  flower(username: string): Promise<Result<FlowerInfo>>;
  garden(since: number): Promise<Result<GardenNews>>;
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
