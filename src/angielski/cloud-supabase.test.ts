import { describe, expect, it, vi } from "vitest";

/** Baza bez kolumny `home` — tak wygląda, zanim ktoś ponownie uruchomi plik SQL. */
const rows: Record<string, unknown>[] = [];
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: { getSession: async () => ({ data: { session: { user: { id: "u1", user_metadata: { username: "ola" } } } } }) },
    rpc: async () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function public.english_water" } }),
    from: (table: string) => ({
      upsert: async (row: Record<string, unknown>) => {
        if (table === "english_scores" && "home" in row) {
          return { error: { code: "PGRST204", message: "Could not find the 'home' column of 'english_scores' in the schema cache" } };
        }
        rows.push({ table, ...row });
        return { error: null };
      },
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({ data: null, error: { code: "42703", message: "column english_scores.home does not exist" } }),
        }),
      }),
    }),
  }),
}));

describe("chmura bez kolumny home", () => {
  it("postęp i ranking zapisują się dalej, a odwiedziny mówią, co zrobić", async () => {
    const cloud = await (await import("./cloud-supabase")).supabaseCloud();
    expect(await cloud.currentUser()).toBe("ola");
    const saved = await cloud.saveState({ v: 1 }, { stars: 5, week: "2026-W52", weekStars: 1, avatar: "fox", home: { room: [], levels: {}, pet: null, wearing: [], paint: {}, flower: "daisy" } });
    expect(saved.ok).toBe(true);
    expect(rows.map((r) => r["table"])).toEqual(["english_progress", "english_scores"]);
    expect(rows[1]).toMatchObject({ username: "ola", stars: 5, avatar: "fox" });
    const home = await cloud.home("kuba");
    expect(home.ok ? "" : home.error).toContain("supabase-angielski.sql");
    const water = await cloud.water("kuba");
    expect(water.ok ? "" : water.error).toContain("supabase-angielski.sql");
  });
});
