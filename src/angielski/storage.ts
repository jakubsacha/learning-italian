/** Zapis podstrony z angielskim: własne klucze `angielski.*`, odczyt odporny na śmieci. */

import type { KeyValueStore } from "../ports/storage.js";
import { CARDS, SECTIONS, UNITS, type SectionId, type Unit } from "./words.js";

export const KEYS = {
  sections: "angielski.sections",
  known: "angielski.known",
  stars: "angielski.stars",
  unit: "angielski.unit",
  check: "angielski.check",
} as const;

/** Bez zapisu startujemy od najnowszego unitu — tego, który właśnie jest w szkole. */
export const LATEST_UNIT: Unit = 3;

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
