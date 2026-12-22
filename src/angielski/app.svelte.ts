/**
 * Stan podstrony z angielskim: wybrane działy, słówka „umiem", zebrane gwiazdki
 * i kupione za nie nagrody. Zapis i jego odczyt są w `storage.ts`; chmura
 * (gdy ktoś jest zalogowany) dostaje kopię przez `sync.svelte.ts`.
 */

import type { KeyValueStore } from "../ports/storage.js";
import type { Speech } from "../ports/speech.js";
import { CARDS, activeIn, cardsOf, inSections, sectionsOf, type Card, type SectionId, type Unit } from "./words.js";
import {
  ALL,
  KEYS,
  LATEST_UNIT,
  readCheck,
  readHave,
  readKnown,
  readRewards,
  readSections,
  readStars,
  readUnit,
  readWeek,
  type CheckSaved,
  type WeekStars,
} from "./storage.js";
import {
  EMPTY_REWARDS,
  balanceOf,
  buyAvatar,
  buyClothes,
  buyRoom,
  upgradeRoom,
  choosePet,
  dayKey,
  feed,
  wear,
  weekKey,
  type Buy,
  type PetKind,
  type RewardsState,
} from "./rewards.js";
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
  /** Gwiazdki z bieżącego tygodnia — do rankingu tygodnia. */
  week = $state<WeekStars>({ k: "", n: 0 });
  /** Pokój, zwierzątko i wydane gwiazdki. */
  rewards = $state<RewardsState>(EMPTY_REWARDS);

  /** Gwiazdki do wydania: zdobyte minus wydane. */
  readonly balance: number = $derived(balanceOf(this.stars, this.rewards));

  /** Działy bieżącego unitu, z których bierzemy karty. */
  readonly active: ReadonlySet<SectionId> = $derived(activeIn(this.unit, this.sections));
  /** Karty z zaznaczonych działów, w kolejności książki. */
  readonly cards: readonly Card[] = $derived(inSections(CARDS, this.active));
  /** Wszystkie karty bieżącego unitu — np. na złe odpowiedzi w grze. */
  readonly unitCards: readonly Card[] = $derived(cardsOf(this.unit));

  readonly #now: () => Date;

  constructor(deps: { store: KeyValueStore; speech: Speech; now?: () => Date }) {
    this.#store = deps.store;
    this.speech = deps.speech;
    this.#now = deps.now ?? (() => new Date());
    this.reload();
  }

  /** Czyta wszystko z zapisu od nowa — np. po scaleniu z chmurą. */
  reload(): void {
    const store = this.#store;
    this.unit = readUnit(store);
    this.sections = readSections(store);
    this.known = readKnown(store);
    this.stars = readStars(store);
    this.check = readCheck(store);
    this.have = readHave(store);
    this.week = readWeek(store);
    this.rewards = readRewards(store);
  }

  today(): string {
    return dayKey(this.#now());
  }

  currentWeek(): string {
    return weekKey(this.#now());
  }

  /** Gwiazdki tego tygodnia (po zmianie tygodnia liczone od zera). */
  weekStars(): number {
    return this.week.k === this.currentWeek() ? this.week.n : 0;
  }

  #setRewards(result: Buy): string | null {
    if (!result.ok) return result.why;
    this.rewards = result.state;
    this.#store.write(KEYS.rewards, result.state);
    return null;
  }

  /** Kupno mebla do pokoju; zwraca powód odmowy albo `null`, gdy się udało. */
  /** Czego brakuje do zakupu — sprawdzane przed quizem; `null`, gdy starczy. */
  shortFor(price: number): string | null {
    return this.balance < price ? `Brakuje ${price - this.balance} ⭐.` : null;
  }

  buyRoom(id: string): string | null {
    return this.#setRewards(buyRoom(this.rewards, this.stars, id, this.#now().getTime()));
  }

  buyClothes(id: string): string | null {
    return this.#setRewards(buyClothes(this.rewards, this.stars, id, this.#now().getTime()));
  }

  upgradeRoom(id: string): string | null {
    return this.#setRewards(upgradeRoom(this.rewards, this.stars, id, this.#now().getTime()));
  }

  /** Kupno albo wybór awatara. */
  buyAvatar(id: string): string | null {
    return this.#setRewards(buyAvatar(this.rewards, this.stars, id, this.#now().getTime()));
  }

  feedPet(): string | null {
    return this.#setRewards(feed(this.rewards, this.stars, this.today(), this.#now().getTime()));
  }

  wear(id: string): void {
    this.#setRewards({ ok: true, state: wear(this.rewards, id, this.#now().getTime()) });
  }

  choosePet(pet: PetKind): void {
    this.#setRewards({ ok: true, state: choosePet(this.rewards, pet, this.#now().getTime()) });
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
    const k = this.currentWeek();
    this.week = { k, n: (this.week.k === k ? this.week.n : 0) + n };
    this.#store.write(KEYS.week, this.week);
  }

  say(text: string): void {
    this.speech.say(text);
  }
}
