/**
 * Stan podstrony z angielskim: wybrane działy, słówka „umiem", zebrane gwiazdki
 * i kupione za nie nagrody. Zapis i jego odczyt są w `storage.ts`; chmura
 * (gdy ktoś jest zalogowany) dostaje kopię przez `sync.svelte.ts`.
 */

import type { KeyValueStore } from "../ports/storage.js";
import type { Speech } from "../ports/speech.js";
import { CARDS, activeIn, cardsOf, inSections, sectionsOf, unitOf, type Card, type SectionId, type Unit } from "./words.js";
import {
  ALL,
  KEYS,
  LATEST_UNIT,
  readCheck,
  readDaily,
  readGarden,
  readHave,
  readKnown,
  readMemory,
  readPace,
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
  ageHome,
  balanceOf,
  buyAvatar,
  buyClothes,
  buyFlower,
  buyRoom,
  upgradeRoom,
  choosePet,
  dayKey,
  dayNumber,
  careNow,
  feed,
  paintRoom,
  petMood,
  play,
  repair,
  unpaint,
  wear,
  weekKey,
  type Buy,
  type PetKind,
  type RewardsState,
  type RoomId,
  type Surface,
} from "./rewards.js";
import { afterAnswer, dueCards, starsForSelf, starsForWord, type Memory } from "./memory.js";
import { EMPTY_DAILY, countAnswer, rewardFor, streakNow, taskFor, todays, type Daily, type Task } from "./daily.js";
import { EMPTY_PACE, earn, everyNth, type Pace } from "./pace.js";
import type { GardenNews } from "./cloud.js";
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

  /** Kiedy które słówko ma wrócić do powtórki. */
  memory = $state.raw<Memory>({});
  /** Zadanie dnia i seria dni. */
  daily = $state.raw<Daily>(EMPTY_DAILY);
  /** Numer ostatniego podlania, za które gwiazdka już jest. */
  garden = $state(0);
  /** Dzisiejsze tempo zdobywania gwiazdek. */
  pace = $state.raw<Pace>(EMPTY_PACE);
  /** Krótki komunikat na górze ekranu (np. zrobione zadanie dnia); pusty = brak. */
  cheer = $state("");
  /** Zmienia się co minutę, żeby stan zwierzątka odświeżał się sam. */
  tick = $state(0);

  /** Gwiazdki do wydania: zdobyte minus wydane. */
  readonly balance: number = $derived(balanceOf(this.stars, this.rewards));

  /** Działy bieżącego unitu, z których bierzemy karty. */
  readonly active: ReadonlySet<SectionId> = $derived(activeIn(this.unit, this.sections));
  /** Karty z zaznaczonych działów, w kolejności książki. */
  readonly cards: readonly Card[] = $derived(inSections(CARDS, this.active));
  /** Wszystkie karty bieżącego unitu — np. na złe odpowiedzi w grze. */
  readonly unitCards: readonly Card[] = $derived(cardsOf(this.unit));

  readonly #now: () => Date;
  readonly #taskFor: (day: string) => Task;

  constructor(deps: { store: KeyValueStore; speech: Speech; now?: () => Date; taskFor?: (day: string) => Task }) {
    this.#store = deps.store;
    this.speech = deps.speech;
    this.#now = deps.now ?? (() => new Date());
    this.#taskFor = deps.taskFor ?? taskFor;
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
    this.memory = readMemory(store);
    this.daily = readDaily(store);
    this.garden = readGarden(store);
    this.pace = readPace(store);
    this.age();
  }

  /** Nowy dzień: część rzeczy w domu się psuje. */
  age(): void {
    const next = ageHome(this.rewards, dayNumber(this.today()));
    if (next === this.rewards) return;
    this.rewards = next;
    this.#store.write(KEYS.rewards, next);
  }

  repair(id: string): string | null {
    return this.#setRewards(repair(this.rewards, this.stars, id, this.#now().getTime()));
  }

  /** Za co którą odpowiedź jest teraz gwiazdka (1, 2 albo 3). */
  everyNth(): 1 | 2 | 3 {
    return everyNth(this.pace, this.today());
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

  /** Czego brakuje do zakupu — sprawdzane przed quizem; `null`, gdy starczy. */
  shortFor(price: number): string | null {
    return this.balance < price ? `Brakuje ${price - this.balance} ⭐.` : null;
  }

  /** Kupno mebla do pokoju; zwraca powód odmowy albo `null`, gdy się udało. */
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

  /** Kupno albo zmiana kwiatka. */
  buyFlower(id: string): string | null {
    return this.#setRewards(buyFlower(this.rewards, this.stars, id, this.#now().getTime()));
  }

  /**
   * Gwiazdki za podlania nowsze niż `since`. Gdy w międzyczasie policzyło je inne
   * zapytanie, `since` jest już nieaktualne i nic się nie dolicza drugi raz.
   */
  collect(since: number, news: GardenNews): void {
    if (since !== this.garden || news.last <= since) return;
    this.garden = news.last;
    this.#store.write(KEYS.garden, news.last);
    const parts = [
      ...(news.given > 0 ? [`💧 Podlane! +${news.given} ⭐`] : []),
      ...(news.received > 0 ? [`🌷 Twój kwiatek podlewa: ${news.from.join(", ")}. +${news.received} ⭐`] : []),
    ];
    this.#addBonus(news.given + news.received);
    if (parts.length > 0) this.cheer = parts.join(" · ");
  }

  feedPet(): string | null {
    return this.#setRewards(feed(this.rewards, this.stars, this.#now().getTime()));
  }

  playPet(): string | null {
    return this.#setRewards(play(this.rewards, this.#now().getTime()));
  }

  /** Najedzenie i humor zwierzątka teraz; bez zwierzątka — `null`. */
  care(): { food: number; hearts: number; en: string; needs: "food" | "play" | null } | null {
    void this.tick;
    if (this.rewards.pet === null) return null;
    const { food, hearts } = careNow(this.rewards, this.#now().getTime());
    return { food, hearts, ...petMood({ food, hearts }) };
  }

  paint(id: string, room: RoomId, on: Surface): string | null {
    return this.#setRewards(paintRoom(this.rewards, this.stars, id, room, on, this.#now().getTime()));
  }

  unpaint(room: RoomId): void {
    this.#setRewards({ ok: true, state: unpaint(this.rewards, room, this.#now().getTime()) });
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

  /** Zadanie na dziś z postępem, serią i nagrodą. */
  todaysTask(): { task: Task; n: number; done: boolean; streak: number; reward: number } {
    const today = this.today();
    const d = todays(this.daily, today);
    const streak = streakNow(d, today);
    return { task: this.#taskFor(today), n: d.n, done: d.done, streak, reward: rewardFor(streak + 1) };
  }

  #count(unit: Unit): void {
    const { daily, won } = countAnswer(this.daily, this.#taskFor(this.today()), unit, this.today());
    this.daily = daily;
    this.#store.write(KEYS.daily, daily);
    if (won > 0) {
      this.#addBonus(won);
      this.cheer = `🎯 Zadanie dnia zrobione! +${won} ⭐ · 🔥 ${daily.streak}`;
    }
  }

  /** Dobra odpowiedź w ćwiczeniu bez słówek z fiszek (gramatyka, pytania). */
  right(): void {
    this.addStars(1);
    this.#count(this.unit);
  }

  /** Zapamiętuje odpowiedź na słówko; nazwy spoza fiszek pomija. */
  remember(en: string, ok: boolean): void {
    if (!CARDS.some((c) => c.en === en)) return;
    this.memory = { ...this.memory, [en]: afterAnswer(this.memory[en], ok, this.today()) };
    this.#store.write(KEYS.memory, this.memory);
  }

  /**
   * Odpowiedź na słówko: gwiazdki zależą od tego, czy pora na powtórkę.
   * `self` — ocena własna (fiszki): jedna gwiazdka, gdy słówko jest nowe albo do powtórki, i bez zadania dnia.
   */
  answer(card: Card, ok: boolean, opts: { max?: number; self?: boolean } = {}): number {
    const before = this.memory[card.en];
    const worth = opts.self === true ? starsForSelf(before, this.today()) : Math.min(opts.max ?? 2, starsForWord(before, this.today()));
    const stars = ok ? worth : 0;
    this.remember(card.en, ok);
    const got = this.addStars(stars);
    if (ok && opts.self !== true) this.#count(unitOf(card.section));
    return got;
  }

  /** Słówka, których pora na powtórkę — ze wszystkich działów. */
  due(): Card[] {
    return dueCards(this.memory, this.today());
  }

  /** Gwiazdki z ćwiczeń; po wielu jednego dnia przybywają wolniej. Zwraca, ile naprawdę doszło. */
  addStars(n: number): number {
    if (n <= 0) return 0;
    const before = this.everyNth();
    const { pace, stars } = earn(this.pace, n, this.today());
    this.pace = pace;
    this.#store.write(KEYS.pace, pace);
    this.#addBonus(stars);
    const now = this.everyNth();
    if (now !== before) this.cheer = `🐢 Dużo dziś ćwiczysz! Teraz gwiazdka jest za co ${now === 2 ? "drugą" : "trzecią"} odpowiedź. Jutro znów za każdą.`;
    return stars;
  }

  /** Gwiazdki liczone zawsze w całości: zadanie dnia i podlewanie. */
  #addBonus(n: number): void {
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
