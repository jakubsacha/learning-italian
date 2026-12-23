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
  /** Podlania po kolei; numer to miejsce na liście + 1. */
  waterings?: { owner: string; waterer: string; day: string }[];
  /** Symulacja braku tabel w chmurze. */
  broken?: boolean;
};

declare global {
  interface Window {
    __EN_DB?: EnDb;
    __EN_TASK?: Task;
  }
}

const today = (): string => new Date().toISOString().slice(0, 10);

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
    async water(username) {
      if (user === null) return err("Nie jesteś zalogowana.");
      const me = user.username;
      if (username === me) return ok("self" as const);
      if (!Object.values(db.scores).some((s) => s.username === username)) return ok("nobody" as const);
      const all = (db.waterings ??= []);
      if (all.some((w) => w.owner === username && w.waterer === me && w.day === today())) return ok("already" as const);
      all.push({ owner: username, waterer: me, day: today() });
      return ok("ok" as const);
    },
    async flower(username) {
      const mine = (db.waterings ?? []).filter((w) => w.owner === username);
      return ok({ total: mine.length, today: mine.some((w) => w.waterer === user?.username && w.day === today()) });
    },
    async garden(since) {
      const me = user?.username;
      const all = (db.waterings ?? []).map((w, i) => ({ ...w, id: i + 1 }));
      const fresh = all.filter((w) => w.id > since && (w.owner === me || w.waterer === me));
      const received = fresh.filter((w) => w.owner === me);
      return ok({
        last: Math.max(since, ...fresh.map((w) => w.id)),
        given: fresh.length - received.length,
        received: received.length,
        from: [...new Set(received.map((w) => w.waterer))],
        total: all.filter((w) => w.owner === me).length,
      });
    },
    async scores() {
      if (db.broken === true) return err("Chmura nie jest jeszcze przygotowana.");
      return ok(Object.values(db.scores).map(decodeScore).filter((s): s is Score => s !== null));
    },
  };
}
