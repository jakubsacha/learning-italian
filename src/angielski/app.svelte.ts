/**
 * Stan podstrony z angielskim: wybrane działy, słówka „umiem" i zebrane gwiazdki.
 * Zapis i jego odczyt są w `storage.ts`.
 */

import type { KeyValueStore } from "../ports/storage.js";
import type { Speech } from "../ports/speech.js";
import { CARDS, activeIn, cardsOf, inSections, sectionsOf, type Card, type SectionId, type Unit } from "./words.js";
import { ALL, KEYS, LATEST_UNIT, readCheck, readHave, readKnown, readSections, readStars, readUnit, type CheckSaved } from "./storage.js";
import { EMPTY_PROGRESS, afterRound, exercise, mastered, stage2Open, type ExId, type HaveProgress } from "./have.js";

export class English {
  readonly #store: KeyValueStore;
  readonly speech: Speech;

  unit = $state<Unit>(LATEST_UNIT);
  /** Zaznaczone działy ze wszystkich unitów; liczą się te z bieżącego. */
  sections = $state<ReadonlySet<SectionId>>(ALL);
  known = $state<ReadonlySet<string>>(new Set());
  stars = $state(0);
  /** Test „Check yourself": najlepszy wynik i liczba podejść. */
  check = $state<CheckSaved>({ best: 0, runs: 0 });
  /** Blok „Be / have got": zaliczenia ćwiczeń i odblokowanie Etapu 2. */
  have = $state<HaveProgress>(EMPTY_PROGRESS);

  /** Działy bieżącego unitu, z których bierzemy karty. */
  readonly active: ReadonlySet<SectionId> = $derived(activeIn(this.unit, this.sections));
  /** Karty z zaznaczonych działów, w kolejności książki. */
  readonly cards: readonly Card[] = $derived(inSections(CARDS, this.active));
  /** Wszystkie karty bieżącego unitu — np. na złe odpowiedzi w grze. */
  readonly unitCards: readonly Card[] = $derived(cardsOf(this.unit));

  constructor(deps: { store: KeyValueStore; speech: Speech }) {
    this.#store = deps.store;
    this.speech = deps.speech;
    this.unit = readUnit(deps.store);
    this.sections = readSections(deps.store);
    this.known = readKnown(deps.store);
    this.stars = readStars(deps.store);
    this.check = readCheck(deps.store);
    this.have = readHave(deps.store);
  }

  setUnit(unit: Unit): void {
    this.unit = unit;
    this.#store.write(KEYS.unit, unit);
  }

  /**
   * Włącza albo wyłącza dział bieżącego unitu. Ostatniego nie da się wyłączyć —
   * pusta talia nic nie uczy. Wybór w innym unicie zostaje nietknięty.
   */
  toggleSection(id: SectionId): void {
    const next = new Set([...this.sections, ...this.active]);
    if (this.active.has(id)) {
      if (this.active.size === 1) return;
      next.delete(id);
    } else next.add(id);
    this.#setSections(next);
  }

  /** Wszystkie działy bieżącego unitu. */
  selectAll(): void {
    this.#setSections(new Set([...this.sections, ...sectionsOf(this.unit).map((s) => s.id)]));
  }

  #setSections(next: ReadonlySet<SectionId>): void {
    this.sections = next;
    this.#store.write(KEYS.sections, [...next]);
  }

  setKnown(card: Card, known: boolean): void {
    if (this.known.has(card.en) === known) return;
    const next = new Set(this.known);
    if (known) next.add(card.en);
    else next.delete(card.en);
    this.known = next;
    this.#store.write(KEYS.known, [...next]);
  }

  /**
   * Zapisuje rundę ćwiczenia z bloku „Be / have got". Zwraca, czy runda się liczyła,
   * czy ćwiczenie właśnie zostało opanowane i czy właśnie otworzył się Etap 2.
   */
  recordHave(id: ExId, right: number): { passed: boolean; masteredNow: boolean; openedNow: boolean } {
    const before = this.have;
    const after = afterRound(before, id, right);
    this.have = after;
    this.#store.write(KEYS.have, after);
    return {
      passed: right >= exercise(id).pass,
      masteredNow: !mastered(before, id) && mastered(after, id),
      openedNow: !stage2Open(before) && stage2Open(after),
    };
  }

  /** Rodzic odblokowuje Etap 2, zanim Etap 1 jest opanowany. */
  unlockHave(): void {
    this.have = { ...this.have, unlocked: true };
    this.#store.write(KEYS.have, this.have);
  }

  /** Zapisuje wynik testu; zwraca, czy to nowy rekord. */
  recordCheck(total: number): boolean {
    const record = total > this.check.best;
    this.check = { best: Math.max(this.check.best, total), runs: this.check.runs + 1 };
    this.#store.write(KEYS.check, this.check);
    return record;
  }

  addStars(n: number): void {
    if (n <= 0) return;
    this.stars += n;
    this.#store.write(KEYS.stars, this.stars);
  }

  say(text: string): void {
    this.speech.say(text);
  }
}
