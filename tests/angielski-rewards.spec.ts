import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { stubSpeech } from "./helpers";

type EnDb = {
  users: { id: string; username: string; password: string }[];
  progress: Record<string, unknown>;
  scores: Record<string, { username: string; stars: number; week: string; week_stars: number; home?: unknown }>;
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
  await expect(p.getByTestId("food")).toHaveAttribute("data-food-level", "3");
  await p.getByTestId("feed").click();
  const want = (await p.getByTestId("feeding").getAttribute("data-want")) ?? "";
  await expect(p.getByTestId("feeding")).toContainText(`Can I have ${want}, please?`);
  // pomyłka nic nie kosztuje i mówi, co to było
  const other = p.locator(`[data-food]:not([data-food="${want}"])`).first();
  await other.click();
  await expect(p.getByTestId("feed-note")).toContainText(`To jest ${await other.getAttribute("data-food")}`);
  await expect(other).toBeDisabled();
  await expect(page.getByTestId("stars")).toHaveText("⭐ 11");
  await p.locator(`[data-food="${want}"]`).click();
  await expect(p.getByTestId("feed-note")).toContainText("Mniam!");
  await expect(p.getByTestId("food")).toHaveAttribute("data-food-level", "5");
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

test("ulepszanie: new, cool, beautiful — quiz z kolejnością przymiotnika; świąteczne ubranka", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 92);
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
  await bed.click();
  await solve(page, "beautiful bed");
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

test("zadanie dnia: postęp, nagroda, seria i przejście do działu", async ({ page }) => {
  await page.addInitScript(() => {
    window.__EN_TASK = { unit: 3, goal: 2, label: "2 dobre odpowiedzi w Unit 3" };
  });
  await page.goto("/angielski/index.html");
  await fresh(page);
  const today = page.getByTestId("today");
  await expect(today.getByTestId("task")).toContainText("2 dobre odpowiedzi w Unit 3 (+5 ⭐)");
  await today.getByTestId("task-go").click();
  await expect(page.locator('[data-group="3"]')).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("tab", { name: /Gra/ }).click();
  const good = page.getByTestId("panel-game").locator('.choice[data-ok="1"]');
  await good.click();
  await expect(today.getByTestId("task-count")).toHaveText("1 / 2");
  await expect(good).toBeEnabled();
  await good.click();
  await expect(page.getByTestId("cheer")).toContainText("Zadanie dnia zrobione! +5 ⭐");
  await expect(today.getByTestId("task")).toContainText("Zrobione!");
  await expect(today.getByTestId("day-streak")).toHaveText("🔥 1");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 7");
  await page.reload({ waitUntil: "networkidle" });
  await expect(today.getByTestId("task")).toContainText("Zrobione!");
});

test("powtórka: pomyłka z gry wraca, za przypomnienie 2 gwiazdki; lepiej znane trzeba wpisać", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page);
  await expect(page.getByTestId("review-open")).toBeDisabled();
  await page.getByRole("tab", { name: /Gra/ }).click();
  await page.getByTestId("panel-game").locator('.choice[data-ok="0"]').first().click();
  await expect(page.getByTestId("review-open")).toHaveText("🔁 Powtórka: 1");
  await page.evaluate(() => {
    const mem = JSON.parse(localStorage.getItem("angielski.memory") ?? "{}");
    localStorage.setItem("angielski.memory", JSON.stringify({ ...mem, wardrobe: { b: 2, d: "2020-01-01", m: 0 } }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.getByTestId("review-open").click();
  const r = page.getByTestId("panel-review");
  await expect(r.getByTestId("review-progress")).toHaveText("1 z 2");
  await r.locator('.choice[data-ok="1"]').click();
  await expect(r.getByTestId("review-result")).toContainText("+2 ⭐");
  await r.getByTestId("review-next").click();
  await r.getByTestId("review-input").fill("wardrob");
  await r.getByTestId("review-check").click();
  await expect(r.getByTestId("review-result")).toContainText("To „wardrobe”");
  await r.getByTestId("review-next").click();
  // pomyłka wraca na końcu, już jako wybór, za jedną gwiazdkę
  await expect(r.getByTestId("review-question")).toHaveAttribute("data-word", "wardrobe");
  await r.locator('.choice[data-ok="1"]').click();
  await expect(r.getByTestId("review-result")).toContainText("+1 ⭐");
  await r.getByTestId("review-next").click();
  await expect(r.getByTestId("review-over")).toContainText("zdobyte: 3 ⭐");
  await r.getByTestId("review-close").click();
  await expect(page.getByTestId("review-open")).toBeDisabled();
});

test("odwiedziny: dom z rankingu do oglądania; pusty dom i własny też działają", async ({ page }) => {
  await cloud(page, {
    users: [{ id: "id-ola", username: "ola", password: "haslo12" }],
    progress: {},
    scores: {
      a: { username: "kuba", stars: 50, week: "", week_stars: 0, home: { room: ["sofa", "tv"], levels: { sofa: 2 }, pet: "dog", wearing: ["santahat"] } },
      b: { username: "ala", stars: 20, week: "", week_stars: 0 },
    },
  });
  await page.goto("/angielski/index.html");
  await fresh(page, 10);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator('[data-view="account"]').click();
  await page.getByTestId("nick").fill("ola");
  await page.getByTestId("password").fill("haslo12");
  await page.getByTestId("login").click();
  await page.locator('[data-view="ranking"]').click();
  await page.getByTestId("rank-all").click();
  await page.locator("[data-user=kuba]").getByTestId("visit-open").click();
  const v = page.getByTestId("visit");
  await expect(v.getByTestId("visit-sentence")).toContainText("Kuba hasn't got any furniture in the bedroom.");
  await v.locator("[data-room=living]").click();
  await expect(v.getByTestId("visit-sentence")).toContainText("Kuba has got a TV and a cool sofa in the living room.");
  await expect(v.getByTestId("visit-pet")).toContainText("Kuba's dog has got a Santa hat.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await v.getByTestId("visit-close").click();
  await page.getByTestId("rank-all").click();
  await page.locator("[data-user=ala]").getByTestId("visit-open").click();
  await expect(v.getByTestId("visit-note")).toHaveText("Ala nie ma jeszcze nic w domu.");
  expect(await page.evaluate(() => window.__EN_DB?.scores["id-ola"]?.home)).toMatchObject({ room: [], pet: null });
});

test("fiszki: własna ocena daje najwyżej jedną gwiazdkę i nie robi zadania dnia", async ({ page }) => {
  await page.addInitScript(() => {
    window.__EN_TASK = { unit: null, goal: 1, label: "1 dobra odpowiedź" };
  });
  await page.goto("/angielski/index.html");
  await fresh(page);
  await page.getByTestId("flip").click();
  await page.getByTestId("again").click();
  await expect(page.getByTestId("review-open")).toHaveText("🔁 Powtórka: 1");
  for (let i = 0; i < 4; i++) {
    await page.getByTestId("flip").click();
    await page.waitForTimeout(2600);
    await page.getByTestId("know").click();
  }
  await expect(page.getByTestId("stars")).toHaveText("⭐ 4");
  await expect(page.getByTestId("task-count")).toHaveText("0 / 1");
});

test("opieka: zaniedbane zwierzątko woła o jedzenie; zabawa z is / has dodaje serduszko za darmo", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 10);
  await expect(page.getByTestId("pet-needs")).toHaveCount(0);
  await page.evaluate(() => {
    const ago = Date.now() - 13 * 3600_000;
    localStorage.setItem("angielski.rewards", JSON.stringify({ pet: "cat", food: 3, foodAt: ago, hearts: 3, heartsAt: ago, at: 1 }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("pet-needs")).toContainText("głodne");
  await page.getByTestId("pet-needs").click();
  const p = page.getByTestId("panel-rewards");
  await expect(p.getByTestId("mood")).toContainText("I'm hungry!");
  await expect(p.getByTestId("food")).toHaveAttribute("data-food-level", "1");
  await expect(p.getByTestId("hearts")).toHaveAttribute("data-hearts", "2");
  await p.getByTestId("play").click();
  const right = (await p.getByTestId("playing").getAttribute("data-answer")) ?? "";
  await p.getByTestId("play-answer").filter({ hasNotText: right }).first().click();
  await expect(p.getByTestId("play-wrong")).toContainText(right);
  await expect(p.getByTestId("hearts")).toHaveAttribute("data-hearts", "2");
  await p.getByTestId("play-next").click();
  const next = (await p.getByTestId("playing").getAttribute("data-answer")) ?? "";
  await p.getByRole("button", { name: next, exact: true }).click();
  await expect(p.getByTestId("hearts")).toHaveAttribute("data-hearts", "3");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 10");
});

test("malowanie pokoju: kolor po quizie, potem za darmo w innym pokoju; zostaje po przeładowaniu", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 20);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  const wall = p.locator(".room-wall");
  await p.getByTestId("paint").locator("summary").click();
  await p.locator("[data-colour=pink]").click();
  await solve(page, "pink");
  await expect(wall).toHaveCSS("background-color", "rgb(251, 207, 224)");
  await expect(p.getByTestId("room-sentence")).toContainText("The walls are pink.");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 14");
  await p.locator("[data-room=kitchen]").click();
  await p.getByTestId("paint-floor").click();
  await p.locator("[data-colour=pink]").click();
  await expect(p.getByTestId("room-sentence")).toContainText("The floor is pink.");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 14");
  await p.locator("[data-colour=gold]").click();
  await expect(p.getByTestId("paint-note")).toHaveText("Brakuje 16 ⭐.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('[data-view="rewards"]').click();
  await expect(wall).toHaveCSS("background-color", "rgb(251, 207, 224)");
  await p.getByTestId("paint").locator("summary").click();
  await p.getByTestId("paint-reset").click();
  await expect(p.getByTestId("room-sentence")).not.toContainText("pink");
});

test("fiszki na wyścigi: szybkie „Umiem!” bez gwiazdek; po zastanowieniu gwiazdka, ale raz dziennie", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page);
  const note = page.getByTestId("flash-note");
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Space");
    await page.keyboard.press("2");
  }
  await expect(note).toContainText("Za szybko!");
  await expect(page.getByTestId("count")).toHaveText("5 / 39");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 0");
  await page.waitForTimeout(2600);
  const en = await page.getByTestId("flashcard").getAttribute("data-word");
  await page.keyboard.press("Space");
  await page.keyboard.press("2");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 1");
  await expect(note).toHaveText("");
  const memory = await page.evaluate(() => JSON.parse(localStorage.getItem("angielski.memory") ?? "{}"));
  expect(Object.keys(memory)).toEqual([en]);
});

test("kwiatek: podlanie raz dziennie daje gwiazdkę obu osobom i nie liczy się drugi raz", async ({ page }) => {
  await cloud(page, {
    users: [
      { id: "id-ola", username: "ola", password: "haslo12" },
      { id: "id-kuba", username: "kuba", password: "haslo12" },
    ],
    progress: {},
    scores: { "id-kuba": { username: "kuba", stars: 50, week: "", week_stars: 0, home: { room: ["sofa"] } } },
  });
  const login = async (nick: string): Promise<void> => {
    await page.locator('[data-view="account"]').click();
    await page.getByTestId("nick").fill(nick);
    await page.getByTestId("password").fill("haslo12");
    await page.getByTestId("login").click();
    await expect(page.getByTestId("saved-where")).toContainText(nick);
  };
  const visit = async (nick: string): Promise<void> => {
    await page.locator('[data-view="ranking"]').click();
    await page.getByTestId("rank-all").click();
    await page.locator(`[data-user=${nick}]`).getByTestId("visit-open").click();
  };
  await page.goto("/angielski/index.html");
  await fresh(page, 10);
  await login("ola");
  await visit("kuba");
  await expect(page.getByTestId("visit-flower")).toContainText("Kuba's daisy is small.");
  await expect(page.getByTestId("visit-flower")).not.toHaveCSS("color", "rgb(255, 255, 255)");
  await page.getByTestId("water").click();
  await expect(page.getByTestId("water-note")).toContainText("Podlany!");
  await expect(page.getByTestId("flower")).toHaveAttribute("data-total", "1");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 11");
  await page.getByTestId("visit-close").click();
  await visit("kuba");
  await expect(page.getByTestId("water-note")).toContainText("Wróć jutro");
  await expect(page.getByTestId("water")).toHaveCount(0);
  await page.getByTestId("visit-close").click();
  await visit("ola");
  await expect(page.getByTestId("water-note")).toContainText("To Twój kwiatek");
  await page.waitForTimeout(1500);

  // Kuba na swoim urządzeniu: gwiazdka czeka i dolicza się tylko raz.
  await page.evaluate(() => sessionStorage.removeItem("en-fake-user"));
  await fresh(page, 50);
  await login("kuba");
  await expect(page.getByTestId("cheer")).toContainText("podlewa: ola. +1 ⭐");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 51");
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: "networkidle" });
  await page.locator('[data-view="rewards"]').click();
  await page.getByTestId("rewards-flower").click();
  await expect(page.getByTestId("flower-info")).toContainText("Podlany 1 raz.");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 51");
  await page.locator("[data-buy=rose]").click();
  await solve(page, "rose");
  await expect(page.getByTestId("flower-sentence")).toContainText("My rose is small.");
  await expect(page.getByTestId("stars")).toHaveText("⭐ 31");
});

test("ogród i garaż: rzeczy do kupienia, bez malowania ogrodu, mieści się na małym telefonie", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 100);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator('[data-view="rewards"]').click();
  const p = page.getByTestId("panel-rewards");
  await p.locator("[data-room=garden]").click();
  await expect(p.getByTestId("paint")).toHaveCount(0);
  await expect(p.getByTestId("room-sentence")).toContainText("There isn't anything in my garden.");
  await p.locator("[data-buy=pool]").click();
  await solve(page, "swimming pool");
  await expect(p.getByTestId("room-sentence")).toContainText("There is a swimming pool in my garden.");
  await p.locator("[data-room=garage]").click();
  await expect(p.getByTestId("paint")).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test("zepsute rzeczy: widać je na ekranie nauki i w pokoju; naprawa po quizie", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 60);
  await page.evaluate(() => {
    const day = Math.floor(Date.now() / 86_400_000);
    const room = ["bed", "desk", "wardrobe", "chair"];
    localStorage.setItem("angielski.rewards", JSON.stringify({ room, levels: { bed: 1 }, broken: ["bed"], wearDay: day + 1, at: 1 }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByTestId("to-repair")).toHaveText("🔧 Do naprawy: 1");
  const before = Number(((await page.getByTestId("stars").textContent()) ?? "").replace(/\D/g, ""));
  await page.getByTestId("to-repair").click();
  const p = page.getByTestId("panel-rewards");
  await expect(p.getByTestId("room-sentence")).toContainText("The bed is broken.");
  await expect(p.locator("[data-item=bed]")).toHaveClass(/broken/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await p.locator("[data-repair=bed]").click();
  await solve(page, "bed");
  await expect(p.getByTestId("repairs")).toHaveCount(0);
  await expect(p.getByTestId("room-sentence")).toContainText("a new bed");
  await expect(p.getByTestId("room-sentence")).not.toContainText("broken");
  await expect(page.getByTestId("stars")).toHaveText(`⭐ ${before - 1}`);
});

test("rano część rzeczy jest zepsuta, a pierwszy dzień z nową wersją jest wolny", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page, 60);
  const room = ["bed", "desk", "wardrobe", "chair"];
  await page.evaluate((r) => localStorage.setItem("angielski.rewards", JSON.stringify({ room: r, at: 1 })), room);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("to-repair")).toHaveCount(0);
  await page.evaluate(() => {
    const r = JSON.parse(localStorage.getItem("angielski.rewards") ?? "{}");
    localStorage.setItem("angielski.rewards", JSON.stringify({ ...r, wearDay: r.wearDay - 1 }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("to-repair")).toHaveText("🔧 Do naprawy: 1");
});

test("tempo: po 30 gwiazdkach jednego dnia przybywają za co drugą odpowiedź", async ({ page }) => {
  await page.goto("/angielski/index.html");
  await fresh(page);
  await page.evaluate(() => {
    const d = new Date();
    const key = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    localStorage.setItem("angielski.pace", JSON.stringify({ d: key, n: 29 }));
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByTestId("slow")).toHaveCount(0);
  for (const stars of [1, 1, 2]) {
    await page.waitForTimeout(2600);
    await page.keyboard.press("Space");
    await page.keyboard.press("2");
    await expect(page.getByTestId("stars")).toHaveText(`⭐ ${stars}`);
  }
  await expect(page.getByTestId("slow")).toContainText("co drugą");
});
