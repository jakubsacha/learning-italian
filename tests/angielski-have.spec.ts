import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { stubSpeech } from "./helpers";

const panel = (page: Page): Locator => page.getByTestId("panel-have");

async function seed(page: Page, have?: unknown): Promise<void> {
  await page.evaluate((h) => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("angielski.")) localStorage.removeItem(k);
    if (h !== undefined) localStorage.setItem("angielski.have", JSON.stringify(h));
  }, have);
  await page.reload({ waitUntil: "networkidle" });
}

/** Odpowiada na całą rundę; `wrong` — numery pytań (od 1), na które odpowiada źle. */
async function playRound(page: Page, size: number, wrong: number[] = []): Promise<void> {
  const p = panel(page);
  for (let i = 1; i <= size; i++) {
    await expect(p.getByTestId("have-progress")).toHaveText(`${i} z ${size}`);
    const bad = wrong.includes(i);
    if (await p.locator(".tile-btn").count()) {
      if (bad) await p.locator('.tile-btn[data-role="decoy"]').click();
      else for (const role of ["verb", "subj", "got", "rest"]) {
        const t = p.locator(`.tile-btn[data-role="${role}"]`);
        if (await t.count()) await t.click();
      }
    } else {
      await p.locator(bad ? '.choice[data-ok="0"]' : '.choice[data-ok="1"]').first().click();
    }
    await expect(p.getByTestId("have-verdict")).toContainText(bad ? "Prawie" : "Brawo");
    await p.getByTestId("have-next").click();
  }
}

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
  await page.goto("/angielski/index.html");
  await seed(page);
});

test("bez zapisu aplikacja startuje od bloku Be / have got; Etap 2 jest zamknięty", async ({ page }) => {
  await expect(page.locator('[data-unit="have"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("tab")).toHaveText(["🗺️ Ćwiczenia", "📒 Ściąga"]);
  const p = panel(page);
  await expect(p.locator(".leg-be")).toContainText("am / is / are");
  await expect(p.locator(".leg-have")).toContainText("have got / has got");
  await expect(p.getByTestId("stage-1-count")).toHaveText("0 / 3 ✅");
  await expect(p.getByTestId("stage-2")).toHaveClass(/locked/);
  for (const id of ["forms", "polen", "gap"]) await expect(p.locator(`[data-ex=${id}]`)).toBeEnabled();
  for (const id of ["neg", "ask", "short", "mix"]) await expect(p.locator(`[data-ex=${id}]`)).toBeDisabled();
  await expect(page.getByTestId("stat")).toHaveCount(0);
});

test("odmiana: znacznik czasownika, pokolorowana odpowiedź i wyjaśnienie złej odpowiedzi", async ({ page }) => {
  const p = panel(page);
  await p.locator("[data-ex=forms]").click();
  const verb = (await p.getByTestId("have-question").getAttribute("data-verb")) ?? "";
  await expect(p.getByTestId("have-tag")).toHaveClass(new RegExp(`tag-${verb}`));
  await expect(p.locator(".choice")).toHaveText(["am", "is", "are", "have got", "has got"]);
  await p.locator('.choice[data-ok="0"]').first().click();
  await expect(p.getByTestId("have-note")).not.toBeEmpty();
  await expect(p.getByTestId("have-verdict").locator(`.v-${verb}`).first()).toBeVisible();
});

test("dwie rundy po 9 z 10 → ćwiczenie opanowane; słabsza runda się nie liczy", async ({ page }) => {
  const p = panel(page);
  await p.locator("[data-ex=polen]").click();
  await playRound(page, 10, [1, 2]);
  await expect(p.getByTestId("have-over")).toContainText("Jeszcze nie tym razem");
  await expect(p.getByTestId("have-pass")).toContainText("potrzeba 9 z 10");

  await p.getByTestId("have-again").click();
  await playRound(page, 10, [3]);
  await expect(p.getByTestId("have-over")).toContainText("Zaliczone!");
  await expect(p.getByTestId("have-pass")).toHaveText("Zaliczeń: 1 z 2");

  await p.getByTestId("have-again").click();
  await playRound(page, 10);
  await expect(p.getByTestId("have-pass")).toHaveText("Zaliczeń: 2 z 2 ✅");
  await expect(p.getByTestId("have-mastered")).toBeVisible();

  await p.getByTestId("have-back").click();
  await expect(p.getByTestId("stage-1-count")).toHaveText("1 / 3 ✅");
  await expect(p.locator("[data-ex=polen]")).toHaveClass(/done/);
  await expect(p.locator("[data-ex=polen] .dots i.on")).toHaveCount(2);

  // zapisane na urządzeniu
  await page.reload({ waitUntil: "networkidle" });
  await expect(panel(page).getByTestId("stage-1-count")).toHaveText("1 / 3 ✅");
});

test("ostatnie zaliczenie w Etapie 1 otwiera Etap 2", async ({ page }) => {
  await seed(page, { passes: { forms: 2, polen: 2, gap: 1 }, best: {}, unlocked: false });
  const p = panel(page);
  await expect(p.getByTestId("stage-2")).toHaveClass(/locked/);
  await p.locator("[data-ex=gap]").click();
  await playRound(page, 10);
  await expect(p.getByTestId("have-opened")).toContainText("Odblokowałaś Etap 2");
  await p.getByTestId("have-back").click();
  await expect(p.getByTestId("stage-2")).not.toHaveClass(/locked/);
  for (const id of ["neg", "ask", "short", "mix"]) await expect(p.locator(`[data-ex=${id}]`)).toBeEnabled();
});

test("rodzic może odblokować Etap 2 ręcznie", async ({ page }) => {
  page.on("dialog", (d) => void d.accept());
  const p = panel(page);
  await p.getByTestId("have-unlock").click();
  await expect(p.getByTestId("stage-2")).not.toHaveClass(/locked/);
  await expect(p.getByTestId("have-unlock")).toHaveCount(0);
});

test("Etap 2: pytania z klocków (zbędny klocek to błąd), krótkie odpowiedzi i przeczenia", async ({ page }) => {
  await seed(page, { passes: {}, best: {}, unlocked: true });
  const p = panel(page);

  await p.locator("[data-ex=ask]").click();
  await expect(p.locator('.tile-btn[data-role="decoy"]')).toHaveCount(1);
  await playRound(page, 8, [2]);
  await expect(p.getByTestId("have-over")).toContainText("Zaliczone!");
  await p.getByTestId("have-back").click();

  await p.locator("[data-ex=short]").click();
  const truth = (await p.getByTestId("have-truth").textContent()) ?? "";
  await expect(p.locator('.choice[data-ok="1"]')).toHaveText(truth.includes("tak") ? /^Yes,/ : /^No,/);
  await expect(p.locator('.choice[data-ok="1"]')).not.toContainText("got");
  await p.getByTestId("have-back").click();

  await p.locator("[data-ex=neg]").click();
  await expect(p.locator('.choice[data-ok="1"]')).toHaveText(/n't|'m not/);
  await expect(p.getByTestId("have-prompt")).toContainText(" nie ");
});

test("ściąga: BE i HAVE GOT obok siebie, z pułapkami", async ({ page }) => {
  await page.getByRole("tab", { name: /Ściąga/ }).click();
  const r = page.getByTestId("panel-haverules");
  await expect(r.locator(".rule-card")).toHaveCount(2);
  await expect(r).toContainText("He has got a dog");
  await expect(r).toContainText("I am ten years old");
});

test("na telefonie nic nie wystaje poza ekran", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  page.on("dialog", (d) => void d.accept());
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(await overflow()).toBe(false);
  await panel(page).getByTestId("have-unlock").click();
  for (const id of ["forms", "polen", "neg", "ask", "short"]) {
    await panel(page).locator(`[data-ex=${id}]`).click();
    expect(await overflow(), id).toBe(false);
    await panel(page).getByTestId("have-back").click();
  }
  await page.getByRole("tab", { name: /Ściąga/ }).click();
  expect(await overflow(), "ściąga").toBe(false);
});
