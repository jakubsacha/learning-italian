/**
 * Atrapa chmury do testów end-to-end: „baza" w `window.__EN_DB`, zero sieci.
 * Trafia tylko do paczki testowej (gałąź `MODE === "test"` w main.ts).
 */

import { validate } from "../adapters/supabase-sync.js";
import type { Task } from "./daily.js";
import { err, ok } from "../domain/types.js";
import { decodeScore, type EnglishCloud, type Score } from "./cloud.js";

type FakeUser = { id: string; username: string; password: string };
export type EnDb = {
  users: FakeUser[];
  progress: Record<string, unknown>;
  scores: Record<string, { username: string; stars: number; week: string; week_stars: number; avatar?: string; home?: unknown }>;
  /** Symulacja braku tabel w chmurze. */
  broken?: boolean;
};

declare global {
  interface Window {
    __EN_DB?: EnDb;
    __EN_TASK?: Task;
  }
}

export function fakeCloud(): EnglishCloud | null {
  const db = window.__EN_DB;
  if (db === undefined) return null;
  let user: FakeUser | null = null;
  const saved = (): void => {
    try {
      sessionStorage.setItem("en-fake-user", user?.id ?? "");
    } catch {
      /* brak sessionStorage — trudno */
    }
  };

  return {
    async currentUser() {
      const id = sessionStorage.getItem("en-fake-user") ?? "";
      user = db.users.find((u) => u.id === id) ?? null;
      return user?.username ?? null;
    },
    async signIn(credentials) {
      const checked = validate(credentials);
      if (!checked.ok) return checked;
      const found = db.users.find((u) => u.username === checked.value.username && u.password === checked.value.password);
      if (found === undefined) return err("Zły pseudonim albo hasło.");
      user = found;
      saved();
      return ok(found.username);
    },
    async signUp(credentials) {
      const checked = validate(credentials);
      if (!checked.ok) return checked;
      if (db.users.some((u) => u.username === checked.value.username)) return err(`Pseudonim „${checked.value.username}” jest już zajęty.`);
      const fresh = { id: "id-" + checked.value.username, ...checked.value };
      db.users.push(fresh);
      user = fresh;
      saved();
      return ok(fresh.username);
    },
    async signOut() {
      user = null;
      saved();
    },
    async loadState() {
      if (db.broken === true) return err("Chmura nie jest jeszcze przygotowana (trzeba uruchomić supabase-angielski.sql).");
      if (user === null) return err("Nie jesteś zalogowana.");
      return ok(db.progress[user.id] ?? null);
    },
    async saveState(state, score) {
      if (db.broken === true) return err("Chmura nie jest jeszcze przygotowana (trzeba uruchomić supabase-angielski.sql).");
      if (user === null) return err("Nie jesteś zalogowana.");
      db.progress[user.id] = JSON.parse(JSON.stringify(state));
      db.scores[user.id] = {
        username: user.username,
        stars: score.stars,
        week: score.week,
        week_stars: score.weekStars,
        avatar: score.avatar,
        home: JSON.parse(JSON.stringify(score.home)),
      };
      return ok(true as const);
    },
    async home(username) {
      return ok(Object.values(db.scores).find((s) => s.username === username)?.home ?? null);
    },
    async scores() {
      if (db.broken === true) return err("Chmura nie jest jeszcze przygotowana.");
      return ok(Object.values(db.scores).map(decodeScore).filter((s): s is Score => s !== null));
    },
  };
}
