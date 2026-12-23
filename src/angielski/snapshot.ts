/**
 * Cały postęp z angielskiego jako jeden obiekt — tak leży w chmurze. Scalanie
 * dwóch zapisów (np. telefon i tablet albo przeglądarka po wyczyszczeniu
 * ciasteczek) nigdy niczego nie zabiera: gwiazdki biorą większą liczbę, umiane
 * słówka i kupione rzeczy się sumują, zaliczenia ćwiczeń też biorą większą liczbę.
 */

import type { KeyValueStore } from "../ports/storage.js";
import { memoryStore } from "../storage/stores.js";
import { EXERCISES, type HaveProgress } from "./have.js";
import { mergeDaily, type Daily } from "./daily.js";
import { mergeMemory, type Memory } from "./memory.js";
import { mergePace, type Pace } from "./pace.js";
import { homeOf, mergeRewards, type Home, type RewardsState } from "./rewards.js";
import {
  KEYS,
  readCheck,
  readDaily,
  readGarden,
  readHave,
  readKnown,
  readMemory,
  readPace,
  readRewards,
  readStars,
  readWeek,
  type CheckSaved,
  type WeekStars,
} from "./storage.js";

export type Snapshot = {
  readonly v: 1;
  readonly known: readonly string[];
  readonly stars: number;
  readonly check: CheckSaved;
  readonly have: HaveProgress;
  readonly week: WeekStars;
  readonly rewards: RewardsState;
  readonly memory: Memory;
  readonly daily: Daily;
  readonly garden: number;
  readonly pace: Pace;
};

export function fromStore(store: KeyValueStore): Snapshot {
  return {
    v: 1,
    known: [...readKnown(store)],
    stars: readStars(store),
    check: readCheck(store),
    have: readHave(store),
    week: readWeek(store),
    rewards: readRewards(store),
    memory: readMemory(store),
    daily: readDaily(store),
    garden: readGarden(store),
    pace: readPace(store),
  };
}

export function toStore(store: KeyValueStore, s: Snapshot): void {
  store.write(KEYS.known, s.known);
  store.write(KEYS.stars, s.stars);
  store.write(KEYS.check, s.check);
  store.write(KEYS.have, s.have);
  store.write(KEYS.week, s.week);
  store.write(KEYS.rewards, s.rewards);
  store.write(KEYS.memory, s.memory);
  store.write(KEYS.daily, s.daily);
  store.write(KEYS.garden, s.garden);
  store.write(KEYS.pace, s.pace);
}

/** Odczyt zapisu z chmury tymi samymi, odpornymi na śmieci czytnikami co lokalnie. */
export function decodeSnapshot(raw: unknown): Snapshot | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const mem = memoryStore();
  mem.write(KEYS.known, r["known"]);
  mem.write(KEYS.stars, r["stars"]);
  mem.write(KEYS.check, r["check"]);
  mem.write(KEYS.have, r["have"]);
  mem.write(KEYS.week, r["week"]);
  mem.write(KEYS.rewards, r["rewards"]);
  mem.write(KEYS.memory, r["memory"]);
  mem.write(KEYS.daily, r["daily"]);
  mem.write(KEYS.garden, r["garden"]);
  mem.write(KEYS.pace, r["pace"]);
  return fromStore(mem);
}

const maxTable = (a: HaveProgress["passes"], b: HaveProgress["passes"]): HaveProgress["passes"] => {
  const out = { ...a };
  for (const e of EXERCISES) out[e.id] = Math.max(a[e.id], b[e.id]);
  return out;
};

export function merge(a: Snapshot, b: Snapshot): Snapshot {
  const week =
    a.week.k === b.week.k
      ? { k: a.week.k, n: Math.max(a.week.n, b.week.n) }
      : a.week.k > b.week.k
        ? a.week
        : b.week;
  return {
    v: 1,
    known: [...new Set([...a.known, ...b.known])],
    stars: Math.max(a.stars, b.stars),
    check: { best: Math.max(a.check.best, b.check.best), runs: Math.max(a.check.runs, b.check.runs) },
    have: {
      passes: maxTable(a.have.passes, b.have.passes),
      best: maxTable(a.have.best, b.have.best),
      unlocked: a.have.unlocked || b.have.unlocked,
    },
    week,
    rewards: mergeRewards(a.rewards, b.rewards),
    memory: mergeMemory(a.memory, b.memory),
    daily: mergeDaily(a.daily, b.daily),
    garden: Math.max(a.garden, b.garden),
    pace: mergePace(a.pace, b.pace),
  };
}

/** Wynik do rankingu: wszystkie zdobyte gwiazdki (wydane też się liczą) i te z tego tygodnia. */
export const scoreOf = (
  s: Snapshot,
  currentWeek: string,
): { stars: number; week: string; weekStars: number; avatar: string; home: Home } => ({
  stars: s.stars,
  week: currentWeek,
  weekStars: s.week.k === currentWeek ? s.week.n : 0,
  avatar: s.rewards.avatar,
  home: homeOf(s.rewards),
});
