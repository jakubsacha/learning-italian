/**
 * Chmura angielskiego na tym samym projekcie Supabase co kurs włoski, ale z
 * własnymi tabelami (`supabase-angielski.sql`) i własną domeną kont. Konto to
 * pseudonim i hasło — bez e-maila, więc żadnych danych dziecka poza pseudonimem.
 */

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "../config.js";
import { validate } from "../adapters/supabase-sync.js";
import { err, ok } from "../domain/types.js";
import { EN_EMAIL_DOMAIN, decodeFlowerInfo, decodeNews, decodeScore, type EnglishCloud, type Score, type Watered } from "./cloud.js";

const mail = (username: string): string => `${username}@${EN_EMAIL_DOMAIN}`;

const nickOf = (user: User): string => {
  const meta = user.user_metadata as Record<string, unknown>;
  return typeof meta["username"] === "string" ? meta["username"] : ((user.email ?? "").split("@")[0] ?? "");
};

/** Brak tabel to najczęstszy kłopot przy pierwszym uruchomieniu — mówimy to wprost. */
const describe = (e: { message: string; code?: string }): string =>
  e.code === "42P01" || /does not exist|schema cache/i.test(e.message)
    ? "Chmura nie jest jeszcze przygotowana (trzeba uruchomić supabase-angielski.sql)."
    : "Błąd chmury: " + e.message;

/** Kolumna `home` doszła później: dopóki jej nie ma w bazie, reszta zapisu ma działać bez niej. */
const noHomeColumn = (e: { message: string; code?: string }): boolean =>
  (e.code === "PGRST204" || e.code === "42703") && /\bhome\b/.test(e.message);

/** Podlewanie to funkcje w bazie, które doszły później niż ranking. */
const describeGarden = (e: { message: string; code?: string }): string =>
  e.code === "PGRST202" || e.code === "42883" ? "Podlewanie zadziała po ponownym uruchomieniu supabase-angielski.sql." : describe(e);

export async function supabaseCloud(): Promise<EnglishCloud> {
  const { createClient } = await import("@supabase/supabase-js");
  const sb: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { storageKey: "angielski.auth" },
  });
  let user: User | null = null;

  const enter = (u: User): string => {
    user = u;
    return nickOf(u);
  };

  return {
    async currentUser() {
      const { data } = await sb.auth.getSession();
      return data.session === null ? null : enter(data.session.user);
    },

    async signIn(credentials) {
      const checked = validate(credentials);
      if (!checked.ok) return checked;
      const { data, error } = await sb.auth.signInWithPassword({
        email: mail(checked.value.username),
        password: checked.value.password,
      });
      if (error !== null || data.user === null) return err("Zły pseudonim albo hasło.");
      return ok(enter(data.user));
    },

    async signUp(credentials) {
      const checked = validate(credentials);
      if (!checked.ok) return checked;
      const { username, password } = checked.value;
      const { data, error } = await sb.auth.signUp({ email: mail(username), password, options: { data: { username } } });
      if (error !== null) {
        return err(/registered|exists/i.test(error.message) ? `Pseudonim „${username}” jest już zajęty.` : "Nie udało się założyć konta: " + error.message);
      }
      if (data.session === null || data.user === null) return err("Konto założone, ale Supabase wymaga potwierdzenia e-maila — wyłącz „Confirm email”.");
      return ok(enter(data.user));
    },

    async signOut() {
      await sb.auth.signOut();
      user = null;
    },

    async loadState() {
      if (user === null) return err("Nie jesteś zalogowana.");
      const { data, error } = await sb.from("english_progress").select("state").eq("user_id", user.id).maybeSingle();
      if (error !== null) return err(describe(error));
      return ok((data as { state?: unknown } | null)?.state ?? null);
    },

    async saveState(state, score) {
      if (user === null) return err("Nie jesteś zalogowana.");
      const at = new Date().toISOString();
      const p = await sb.from("english_progress").upsert({ user_id: user.id, state, updated_at: at });
      if (p.error !== null) return err(describe(p.error));
      const row = {
        user_id: user.id,
        username: nickOf(user),
        stars: score.stars,
        week: score.week,
        week_stars: score.weekStars,
        avatar: score.avatar,
        updated_at: at,
      };
      let s = await sb.from("english_scores").upsert({ ...row, home: score.home });
      if (s.error !== null && noHomeColumn(s.error)) s = await sb.from("english_scores").upsert(row);
      return s.error === null ? ok(true as const) : err(describe(s.error));
    },

    async home(username) {
      const { data, error } = await sb.from("english_scores").select("home").eq("username", username).maybeSingle();
      if (error !== null) {
        return err(noHomeColumn(error) ? "Odwiedziny zadziałają po ponownym uruchomieniu supabase-angielski.sql." : describe(error));
      }
      return ok((data as { home?: unknown } | null)?.home ?? null);
    },

    async water(username) {
      const { data, error } = await sb.rpc("english_water", { who: username });
      if (error !== null) return err(describeGarden(error));
      return ok(data as Watered);
    },

    async flower(username) {
      const { data, error } = await sb.rpc("english_flower", { who: username });
      return error === null ? ok(decodeFlowerInfo(data)) : err(describeGarden(error));
    },

    async garden(since) {
      const { data, error } = await sb.rpc("english_garden", { since });
      return error === null ? ok(decodeNews(data)) : err(describeGarden(error));
    },

    async scores() {
      const { data, error } = await sb.from("english_scores").select("username,stars,week,week_stars,avatar").order("stars", { ascending: false }).limit(500);
      if (error !== null) return err(describe(error));
      return ok((data ?? []).map(decodeScore).filter((s): s is Score => s !== null));
    },
  };
}
