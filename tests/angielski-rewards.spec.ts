import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { stubSpeech } from "./helpers";

type EnDb = {
  users: { id: string; username: string; password: string }[];
  progress: Record<string, unknown>;
  scores: Record<string, { username: string; stars: number; week: string; week_stars: number }>;
  broken?: boolean;
};

/** Atrapa chmury w pamięci strony; `window.__EN_DB` przeżywa przeładowanie dzięki sessionStorage. */
async function cloud(page: Page, db: EnDb): Promise<void> {
  await page.addInitScript((seed) => {
    const saved = sessionStorage.getItem("en-db");
    const live = saved === null ? seed : (JSON.parse(saved) as typeof seed);
    window.__EN_DB = live as never;
    addEventListener("pagehide", () => sessionStorage.setItem("en-db", JSON.stringify(window.__EN_DB)));
    setInterval(() => sessionStorage.setItem("en-db", JSON.stringify(window.__EN_DB)), 200);
  }, db);
}

const emptyDb = (): EnDb => ({ users: [], progress: {}, scores: {} });

async function fresh(page: Page, stars = 0): Promise<void> {
  await page.evaluate((n) => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("angielski.")) localStorage.removeItem(k);
    localStorage.setItem("angielski.stars", String(n));
    localStorage.setItem("angielski.unit", "2");
  }, stars);
  await page.reload({ waitUntil: "networkidle" });
}

/** Dobra odpowiedź w quizie przed zakupem: wybór albo wpisanie. */
async function solve(page: Page, en: string): Promise<void> {
  const quiz = page.getByTestId("quiz");
  await expect(quiz).toBeVisible();
  const input = quiz.getByTestId("quiz-input");
  if ((await input.count()) > 0) {
    await input.fill(en);
    await quiz.getByTestId("quiz-check").click();
  } else {
    await quiz.getByRole("button", { name: en, exact: true }).click();
  }
  await expect(quiz).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
});

test("działy jak w podręczniku: Unit 2, Unit 3 (dwa bloki), Unit 4, Extra", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page);
  await expect(page.locator(".units button")).toHaveText(["Unit 2", "Unit 3", "Unit 4", "🎄 Extra"]);
  await page.locator('[data-group="3"]').click();
  await expect(page.locator(".subunits button")).toHaveText(["🏠 Pokoje i meble", "🔎 There is / are"]);
  await page.locator('[data-unit="there"]').click();
  await expect(page.getByRole("tab", { name: /Gdzie/ })).toBeVisible();
  // powrót do Unitu 3 z innego działu wraca do ostatniego bloku
  await page.locator('[data-group="4"]').click();
  await expect(page.locator(".subunits")).toHaveCount(0);
  await expect(page.getByRole("tab", { name: /Ćwiczenia/ })).toBeVisible();
  await page.locator('[data-group="3"]').click();
  await expect(page.locator('[data-unit="there"]')).toHaveAttribute("aria-pressed", "true");
});

test("pokój: meble za gwiazdki, stają w pokoju, nazwa po angielsku; bez gwiazdek — odmowa", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 10);
  await expect(page.getByTestId("stars")).toHaveText("⭐ 10");
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  await expect(p.getByTestId("room")).toHaveAttribute("data-items", "0");
  await p.locator("[data-buy=bed]").click();
  await solve(page, "bed");
  await expect(p.getByTestId("room")).toHaveAttribute("data-items", "1");
  await expect(p.locator('[data-item="bed"]')).toBeVisible();
  await expect(page.getByTestId("stars")).toHaveText("⭐ 2");
  await expect(p.getByTestId("room-sentence")).toContainText("There is a bed in my bedroom.");
  await p.locator("[data-buy=wardrobe]").click();
  await expect(p.getByTestId("shop-note")).toHaveText("Brakuje 4 ⭐.");
  await expect(p.locator("[data-buy=bed]")).toContainText("⬆️ ⭐ 8");
  // kupione zostaje po przeładowaniu
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('[data-view="rewards"]').click();
  await expect(page.getByTestId("room")).toHaveAttribute("data-items", "1");
});

test("zwierzątko: wybór, ubrania z Unitu 2, zdanie z have got i karmienie", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 20);
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  await p.getByTestId("rewards-pet").click();
  await p.locator("[data-pet=dog]").click();
  await expect(p.getByTestId("pet-sentence")).toContainText("My dog hasn't got any clothes.");
  await p.locator("[data-clothes=cap]").click();
  await solve(page, "cap");
  await p.locator("[data-clothes=boots]").click();
  await solve(page, "boots");
  await expect(p.getByTestId("pet-sentence")).toContainText("My dog has got a cap and boots.");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 11");
  // zdjęcie czapki
  await p.locator("[data-clothes=cap]").click();
  await expect(p.getByTestId("pet-sentence")).toContainText("My dog has got boots.");
  await expect(p.getByTestId("hearts")).toHaveAttribute("data-hearts", "0");
  await p.getByTestId("feed").click();
  await expect(p.getByTestId("hearts")).toHaveAttribute("data-hearts", "2");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 9");
});

test("gwiazdki z nauki trafiają do sklepiku i do licznika tygodnia", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page);
  await page.getByRole("tab", { name: /Gra/ }).click();
  await page.getByTestId("panel-game").locator('.choice[data-ok="1"]').click();
  await expect(page.getByTestId("stars")).toHaveText("⭐ 1");
  const week = await page.evaluate(() => JSON.parse(localStorage.getItem("angielski.week") ?? "null"));
  expect(week).toMatchObject({ n: 1 });
  expect(week.k).toMatch(/^\d{4}-W\d{2}$/);
});

test("konto: rejestracja zapisuje postęp w chmurze; po wyczyszczeniu przeglądarki logowanie go przywraca", async ({ page }) => {
  await cloud(page, emptyDb());
  await page.goto("/angielski/index.html");
  await fresh(page, 15);
  await page.locator('[data-view="rewards"]').click();
  await page.locator("[data-buy=bed]").click();
  await solve(page, "bed");

  await page.locator('[data-view="account"]').click();
  const a = page.getByTestId("panel-account");
  await a.getByTestId("nick").fill("Ola Kot");
  await a.getByTestId("password").fill("tajne12");
  await a.getByTestId("signup").click();
  await expect(a.getByTestId("account-error")).toContainText("Nazwa: 2–20 znaków");
  await a.getByTestId("nick").fill("ola_kot");
  await a.getByTestId("signup").click();
  await expect(a.getByTestId("account-in")).toContainText("Cześć, ola_kot!");
  await expect(page.locator('[data-view="account"]')).toHaveText("⭐ ola_kot");
  await expect(a.getByTestId("sync-status")).toContainText("zapisane w chmurze");
  const saved = await page.evaluate(() => window.__EN_DB?.progress["id-ola_kot"] as { stars: number; rewards: { room: string[] } });
  expect(saved.stars).toBe(15);
  expect(saved.rewards.room).toEqual(["bed"]);

  // „wyczyszczone ciasteczka": pusta przeglądarka, wylogowana
  await a.getByTestId("logout").click();
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("angielski.")) localStorage.removeItem(k);
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("stars")).toHaveText("⭐ 0");
  await page.locator('[data-view="account"]').click();
  await a.getByTestId("nick").fill("ola_kot");
  await a.getByTestId("password").fill("zle-haslo");
  await a.getByTestId("login").click();
  await expect(a.getByTestId("account-error")).toHaveText("Zły pseudonim albo hasło.");
  await a.getByTestId("password").fill("tajne12");
  await a.getByTestId("login").click();
  await expect(a.getByTestId("account-in")).toBeVisible();
  await expect(page.getByTestId("stars")).toHaveText("⭐ 7");
  await page.locator('[data-view="rewards"]').click();
  await expect(page.getByTestId("room")).toHaveAttribute("data-items", "1");
});

test("zmiany po zalogowaniu same idą do chmury; pseudonim zajęty — komunikat", async ({ page }) => {
  await cloud(page, { users: [{ id: "id-kuba", username: "kuba", password: "haslo12" }], progress: {}, scores: {} });
  await page.goto("/angielski/index.html");
  await fresh(page, 5);
  await page.locator('[data-view="account"]').click();
  const a = page.getByTestId("panel-account");
  await a.getByTestId("nick").fill("kuba");
  await a.getByTestId("password").fill("cokolwiek");
  await a.getByTestId("signup").click();
  await expect(a.getByTestId("account-error")).toHaveText("Pseudonim „kuba” jest już zajęty.");
  await a.getByTestId("password").fill("haslo12");
  await a.getByTestId("login").click();
  await expect(a.getByTestId("account-in")).toBeVisible();

  await page.locator('[data-view="learn"]').click();
  await page.getByRole("tab", { name: /Gra/ }).click();
  await page.getByTestId("panel-game").locator('.choice[data-ok="1"]').click();
  await expect
    .poll(() => page.evaluate(() => window.__EN_DB?.scores["id-kuba"]?.stars), { timeout: 5000 })
    .toBe(6);
  const score = await page.evaluate(() => window.__EN_DB?.scores["id-kuba"]);
  expect(score?.week_stars).toBe(1);
});

test("ranking: tydzień i ogółem, tylko pseudonimy; bez konta — zaproszenie", async ({ page }) => {
  await cloud(page, {
    users: [{ id: "id-ola", username: "ola", password: "haslo12" }],
    progress: {},
    scores: {
      a: { username: "kuba", stars: 50, week: "2000-W01", week_stars: 40 },
      b: { username: "ala", stars: 20, week: "CURRENT", week_stars: 8 },
    },
  });
  await page.goto("/angielski/index.html");
  // podmiana „CURRENT" na bieżący tydzień — zależy od dzisiejszej daty
  await page.evaluate(() => {
    const d = new Date();
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const w = Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
    const db = window.__EN_DB;
    if (db?.scores["b"] !== undefined) db.scores["b"].week = `${t.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
  });
  await page.locator('[data-view="ranking"]').click();
  await expect(page.getByTestId("ranking-login")).toBeVisible();

  await fresh(page, 30);
  await page.evaluate(() => {
    const d = new Date();
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const w = Math.ceil(((t.getTime() - Date.UTC(t.getUTCFullYear(), 0, 1)) / 86400000 + 1) / 7);
    localStorage.setItem("angielski.week", JSON.stringify({ k: `${t.getUTCFullYear()}-W${String(w).padStart(2, "0")}`, n: 12 }));
    const db = window.__EN_DB;
    if (db?.scores["b"] !== undefined) db.scores["b"].week = `${t.getUTCFullYear()}-W${String(w).padStart(2, "0")}`;
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('[data-view="account"]').click();
  await page.getByTestId("nick").fill("ola");
  await page.getByTestId("password").fill("haslo12");
  await page.getByTestId("login").click();
  await expect(page.getByTestId("account-in")).toBeVisible();

  await page.locator('[data-view="ranking"]').click();
  const r = page.getByTestId("ranking");
  await expect(r.locator("li b")).toHaveText(["ola", "ala"]);
  await expect(r.locator("li.me")).toContainText("⭐ 12");
  await page.getByTestId("rank-all").click();
  await expect(r.locator("li b")).toHaveText(["kuba", "ola", "ala"]);
  await expect(r.locator("li").first()).toContainText("🥇");
});

test("chmura bez tabel: aplikacja działa dalej i mówi, co zrobić", async ({ page }) => {
  await cloud(page, { users: [], progress: {}, scores: {}, broken: true });
  await page.goto("/angielski/index.html");
  await fresh(page, 3);
  await page.locator('[data-view="account"]').click();
  await page.getByTestId("nick").fill("ola");
  await page.getByTestId("password").fill("haslo12");
  await page.getByTestId("signup").click();
  await expect(page.getByTestId("sync-status")).toContainText("supabase-angielski.sql");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 3");
});

test("na telefonie nic nie wystaje poza ekran w sklepiku, rankingu i koncie", async ({ page }) => {
  await cloud(page, emptyDb());
  await page.goto("/angielski/index.html");
  await fresh(page, 100);
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  await page.locator('[data-view="rewards"]').click();
  for (const id of ["bed", "desk", "wardrobe", "window", "plant"]) {
    await page.locator(`[data-buy=${id}]`).click();
    await solve(page, id);
  }
  expect(await overflow(), "pokój").toBe(false);
  await page.getByTestId("rewards-pet").click();
  await page.locator("[data-pet=cat]").click();
  await page.locator("[data-clothes=dress]").click();
  await solve(page, "dress");
  expect(await overflow(), "zwierzątko").toBe(false);
  for (const v of ["ranking", "account", "learn"]) {
    await page.locator(`[data-view=${v}]`).click();
    expect(await overflow(), v).toBe(false);
  }
});

test("awatary: kupno za gwiazdki, wybór kupionego za darmo, awatar przy pseudonimie i w rankingu", async ({ page }) => {
  await cloud(page, { users: [{ id: "id-ola", username: "ola", password: "haslo12" }], progress: {}, scores: {} });
  await page.goto("/angielski/index.html");
  await fresh(page, 20);
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  await p.getByTestId("rewards-avatar").click();
  await expect(p.getByTestId("avatar-now")).toContainText("⭐");
  await p.locator("[data-avatar=crown]").click();
  await expect(p.getByTestId("shop-note")).toHaveText("Brakuje 5 ⭐.");
  await p.locator("[data-avatar=fox]").click();
  await solve(page, "fox");
  await expect(p.getByTestId("avatar-now")).toContainText("🦊");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 15");
  await p.locator("[data-avatar=star]").click();
  await p.locator("[data-avatar=fox]").click();
  await expect(page.getByTestId("stars")).toHaveText("⭐ 15");

  await page.locator('[data-view="account"]').click();
  await page.getByTestId("nick").fill("ola");
  await page.getByTestId("password").fill("haslo12");
  await page.getByTestId("login").click();
  await expect(page.locator('[data-view="account"]')).toHaveText("🦊 ola");
  await page.locator('[data-view="ranking"]').click();
  await page.getByTestId("rank-all").click();
  await expect(page.getByTestId("ranking").locator("li.me [data-test=row-avatar]")).toHaveText("🦊");
  expect(await page.evaluate(() => window.__EN_DB?.scores["id-ola"]?.avatar)).toBe("fox");
});

test("quiz przed zakupem: błąd nic nie kosztuje, potem trzeba wpisać; droższe od razu z wpisywaniem", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 40);
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  const quiz = page.getByTestId("quiz");
  await expect(p.locator("[data-buy=bed]")).toContainText("???");
  await p.locator("[data-buy=bed]").click();
  await expect(quiz.getByTestId("quiz-option")).toHaveCount(4);
  await quiz.getByTestId("quiz-option").filter({ hasNotText: /^bed$/ }).first().click();
  await expect(quiz.getByTestId("quiz-wrong")).toContainText("bed");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 40");
  // zamknięcie i ponowne otwarcie nie przywraca łatwiejszej wersji
  await quiz.getByTestId("quiz-close").click();
  await expect(quiz).toHaveCount(0);
  await p.locator("[data-buy=bed]").click();
  await expect(quiz.getByTestId("quiz-option")).toHaveCount(0);
  await solve(page, "Bed");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 32");
  await expect(p.locator("[data-buy=bed]")).toContainText("bed");

  await p.locator("[data-room=bathroom]").click();
  await expect(p.getByTestId("room")).toHaveAttribute("data-items", "0");
  await p.locator("[data-buy=washingmachine]").click();
  await expect(quiz.getByTestId("quiz-hint")).toContainText("w _");
  await quiz.getByTestId("quiz-input").fill("washing mashine");
  await quiz.getByTestId("quiz-check").click();
  await expect(quiz.getByTestId("quiz-wrong")).toContainText("washing machine");
  await quiz.getByTestId("quiz-again").click();
  await solve(page, "washing machine");
  await expect(p.getByTestId("room-sentence")).toContainText("There is a washing machine in my bathroom.");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 14");
  // Escape zamyka i można otworzyć ponownie
  await p.locator("[data-buy=towel]").click();
  await page.keyboard.press("Escape");
  await expect(quiz).toHaveCount(0);
  await p.locator("[data-buy=towel]").click();
  await expect(quiz).toBeVisible();
});

test("ulepszanie: new, potem cool — quiz z kolejnością przymiotnika; świąteczne ubranka", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 60);
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  const bed = p.locator("[data-buy=bed]");
  await bed.click();
  await solve(page, "bed");
  await bed.click();
  await expect(page.getByTestId("quiz").getByRole("button", { name: "bed new", exact: true })).toBeVisible();
  await solve(page, "new bed");
  await expect(p.locator("[data-item=bed]")).toHaveAttribute("data-level", "1");
  await expect(p.getByTestId("room-sentence")).toContainText("There is a new bed in my bedroom.");
  await bed.click();
  await solve(page, "cool bed");
  await expect(bed).toBeDisabled();
  await expect(page.getByTestId("stars")).toHaveText("⭐ 28");
  await p.getByTestId("rewards-pet").click();
  await p.locator("[data-pet=cat]").click();
  await p.getByTestId("closet-xmas").locator("[data-clothes=santahat]").click();
  await solve(page, "Santa hat");
  await expect(p.getByTestId("pet-sentence")).toContainText("My cat has got a Santa hat.");
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("stars")).toHaveText("⭐ 16");
});
