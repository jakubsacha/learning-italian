/**
 * Synchronizacja z chmurą. Przeglądarka zostaje głównym zapisem (aplikacja działa
 * bez sieci), a po zalogowaniu: przy starcie scalamy zapis z chmury z lokalnym,
 * a każdą zmianę wysyłamy w tle (z krótkim opóźnieniem, żeby nie słać co kliknięcie).
 * Wyczyszczone ciasteczka = wystarczy się zalogować i wszystko wraca.
 */

import type { KeyValueStore } from "../ports/storage.js";
import type { English } from "./app.svelte.js";
import type { Credentials, EnglishCloud, FlowerInfo, GardenNews, Score, Watered } from "./cloud.js";
import { decodeSnapshot, fromStore, merge, scoreOf, toStore } from "./snapshot.js";
import type { Result } from "../domain/types.js";

export type SyncStatus = "off" | "idle" | "saving" | "saved" | "error";

/** Po ilu ms od ostatniej zmiany wysyłamy zapis. */
export const PUSH_DELAY = 1200;

export class CloudSync {
  #cloud: EnglishCloud | null = null;
  readonly #store: KeyValueStore;
  readonly #app: English;
  #timer: ReturnType<typeof setTimeout> | null = null;

  user = $state<string | null>(null);
  status = $state<SyncStatus>("off");
  message = $state("");
  /** Czy konta w ogóle działają (jest skonfigurowana chmura). */
  available = $state(false);
  /** Czy sprawdzanie, kto jest zalogowany, już się skończyło. */
  ready = $state(false);

  constructor(store: KeyValueStore, app: English) {
    this.#store = store;
    this.#app = app;
  }

  /** Podłącza chmurę (ładowaną osobno, żeby nie opóźniać startu) i wraca do zalogowanego konta. */
  async connect(load: Promise<EnglishCloud | null>): Promise<void> {
    this.#cloud = await load;
    this.available = this.#cloud !== null;
    if (this.#cloud !== null) {
      this.user = await this.#cloud.currentUser();
      if (this.user !== null) await this.#pull();
    }
    this.ready = true;
  }

  async enter(credentials: Credentials, create: boolean): Promise<Result<string>> {
    if (this.#cloud === null) return { ok: false, error: "Chmura jest niedostępna." };
    const result = create ? await this.#cloud.signUp(credentials) : await this.#cloud.signIn(credentials);
    if (result.ok) {
      this.user = result.value;
      await this.#pull();
    }
    return result;
  }

  async signOut(): Promise<void> {
    if (this.#cloud === null) return;
    await this.flush();
    await this.#cloud.signOut();
    this.user = null;
    this.status = "off";
    this.message = "";
  }

  /** Wywoływane po każdym zapisie lokalnym. */
  schedule(): void {
    if (this.#cloud === null || this.user === null) return;
    if (this.#timer !== null) clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.push(), PUSH_DELAY);
  }

  /** Wysyła od razu, jeśli coś czeka. */
  async flush(): Promise<void> {
    if (this.#timer === null) return;
    clearTimeout(this.#timer);
    this.#timer = null;
    await this.push();
  }

  async push(): Promise<void> {
    this.#timer = null;
    if (this.#cloud === null || this.user === null) return;
    this.status = "saving";
    const snap = fromStore(this.#store);
    const result = await this.#cloud.saveState(snap, scoreOf(snap, this.#app.currentWeek()));
    this.status = result.ok ? "saved" : "error";
    this.message = result.ok ? "" : result.error;
  }

  async #pull(): Promise<void> {
    if (this.#cloud === null) return;
    const remote = await this.#cloud.loadState();
    if (!remote.ok) {
      this.status = "error";
      this.message = remote.error;
      return;
    }
    const local = fromStore(this.#store);
    const theirs = decodeSnapshot(remote.value);
    toStore(this.#store, theirs === null ? local : merge(local, theirs));
    this.#app.reload();
    await this.push();
    await this.collect();
  }

  /** Gwiazdki za podlewanie, których jeszcze tu nie ma: za moje podlania i za mój kwiatek. */
  async collect(): Promise<Result<GardenNews>> {
    if (this.#cloud === null || this.user === null) return { ok: false, error: "" };
    const since = this.#app.garden;
    const news = await this.#cloud.garden(since);
    if (news.ok) this.#app.collect(since, news.value);
    return news;
  }

  async flower(username: string): Promise<Result<FlowerInfo>> {
    if (this.#cloud === null) return { ok: false, error: "Chmura jest niedostępna." };
    return this.#cloud.flower(username);
  }

  async water(username: string): Promise<Result<Watered>> {
    if (this.#cloud === null) return { ok: false, error: "Chmura jest niedostępna." };
    const done = await this.#cloud.water(username);
    if (done.ok && done.value === "ok") await this.collect();
    return done;
  }

  async home(username: string): Promise<Result<unknown>> {
    if (this.#cloud === null) return { ok: false, error: "Chmura jest niedostępna." };
    return this.#cloud.home(username);
  }

  async scores(): Promise<Result<readonly Score[]>> {
    if (this.#cloud === null) return { ok: false, error: "Chmura jest niedostępna." };
    return this.#cloud.scores();
  }
}

/** Zapis, który po każdej zmianie daje znać synchronizacji. */
export function observed(store: KeyValueStore, onWrite: () => void): KeyValueStore {
  return {
    read: (key) => store.read(key),
    write: (key, value) => {
      store.write(key, value);
      if (key.startsWith("angielski.")) onWrite();
    },
    remove: (key) => {
      store.remove(key);
      if (key.startsWith("angielski.")) onWrite();
    },
  };
}
