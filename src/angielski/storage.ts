/** Zapis podstrony z angielskim: własne klucze `angielski.*`, odczyt odporny na śmieci. */

import type { KeyValueStore } from "../ports/storage.js";
import { CARDS, SECTIONS, UNITS, type SectionId, type Unit } from "./words.js";
import { EMPTY_PROGRESS, EXERCISES, type ExId, type HaveProgress } from "./have.js";
import { decodeMemory, type Memory } from "./memory.js";
import { decodeDaily, type Daily } from "./daily.js";
import { decodePace, type Pace } from "./pace.js";
import { decodeRewards, type RewardsState } from "./rewards.js";

export const KEYS = {
  sections: "angielski.sections",
  known: "angielski.known",
  stars: "angielski.stars",
  unit: "angielski.unit",
  check: "angielski.check",
  have: "angielski.have",
  rewards: "angielski.rewards",
  week: "angielski.week",
  memory: "angielski.memory",
  daily: "angielski.daily",
  garden: "angielski.garden",
  pace: "angielski.pace",
} as const;

/** Bez zapisu startujemy od najnowszego unitu — tego, który właśnie jest w szkole. */
export const LATEST_UNIT: Unit = "have";

export function readUnit(store: KeyValueStore): Unit {
  const raw = store.read(KEYS.unit);
  return UNITS.find((u) => u === raw) ?? LATEST_UNIT;
}

export const ALL: ReadonlySet<SectionId> = new Set(SECTIONS.map((s) => s.id));

const isSection = (v: unknown): v is SectionId => typeof v === "string" && ALL.has(v as SectionId);

export function readSections(store: KeyValueStore): ReadonlySet<SectionId> {
  const raw = store.read(KEYS.sections);
  const list = Array.isArray(raw) ? raw.filter(isSection) : [];
  return list.length > 0 ? new Set(list) : ALL;
}

export function readKnown(store: KeyValueStore): ReadonlySet<string> {
  const raw = store.read(KEYS.known);
  const words = new Set(CARDS.map((c) => c.en));
  return new Set(Array.isArray(raw) ? raw.filter((w): w is string => typeof w === "string" && words.has(w)) : []);
}

export function readStars(store: KeyValueStore): number {
  const raw = store.read(KEYS.stars);
  return typeof raw === "number" && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
}

/** Wyniki testu „Check yourself": najlepszy z 25 punktów i ile razy go zrobiono. */
export type CheckSaved = { readonly best: number; readonly runs: number };

export function readCheck(store: KeyValueStore): CheckSaved {
  const raw = store.read(KEYS.check);
  if (typeof raw !== "object" || raw === null) return { best: 0, runs: 0 };
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, max: number): number =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0;
  return { best: num(r["best"], 25), runs: num(r["runs"], 100000) };
}

/** Postęp bloku „Be / have got": zaliczone rundy i najlepsze wyniki każdego ćwiczenia. */
export function readHave(store: KeyValueStore): HaveProgress {
  const raw = store.read(KEYS.have);
  if (typeof raw !== "object" || raw === null) return EMPTY_PROGRESS;
  const r = raw as Record<string, unknown>;
  const table = (v: unknown, max: (id: ExId) => number): Record<ExId, number> => {
    const src = typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
    const out = { ...EMPTY_PROGRESS.passes };
    for (const e of EXERCISES) {
      const n = src[e.id];
      out[e.id] = typeof n === "number" && Number.isFinite(n) && n >= 0 ? Math.min(max(e.id), Math.floor(n)) : 0;
    }
    return out;
  };
  return {
    passes: table(r["passes"], () => 1000),
    best: table(r["best"], (id) => EXERCISES.find((e) => e.id === id)?.size ?? 0),
    unlocked: r["unlocked"] === true,
  };
}

export const readRewards = (store: KeyValueStore): RewardsState => decodeRewards(store.read(KEYS.rewards));

export const readMemory = (store: KeyValueStore): Memory => decodeMemory(store.read(KEYS.memory));
export const readPace = (store: KeyValueStore): Pace => decodePace(store.read(KEYS.pace));
export const readDaily = (store: KeyValueStore): Daily => decodeDaily(store.read(KEYS.daily));

/** Numer ostatniego podlania, za które gwiazdka już jest — żeby żadne nie liczyło się dwa razy. */
export function readGarden(store: KeyValueStore): number {
  const raw = store.read(KEYS.garden);
  return typeof raw === "number" && Number.isSafeInteger(raw) && raw >= 0 ? raw : 0;
}

/** Gwiazdki zdobyte w bieżącym tygodniu (do rankingu tygodnia). */
export type WeekStars = { readonly k: string; readonly n: number };

export function readWeek(store: KeyValueStore): WeekStars {
  const raw = store.read(KEYS.week);
  if (typeof raw !== "object" || raw === null) return { k: "", n: 0 };
  const r = raw as Record<string, unknown>;
  const k = typeof r["k"] === "string" && /^\d{4}-W\d{2}$/.test(r["k"]) ? r["k"] : "";
  const n = typeof r["n"] === "number" && Number.isFinite(r["n"]) && r["n"] >= 0 ? Math.floor(r["n"]) : 0;
  return k === "" ? { k: "", n: 0 } : { k, n };
}
