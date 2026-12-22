import { expect, test } from "@playwright/test";
import { stubSpeech } from "./helpers";

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
  await page.goto("/angielski/index.html");
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("angielski.")) localStorage.removeItem(k);
    localStorage.setItem("angielski.unit", JSON.stringify("xmas"));
  });
  await page.reload({ waitUntil: "networkidle" });
});

test("Christmas: 12 słówek, fiszki, gra i lista bez wyboru działów", async ({ page }) => {
  await expect(page.locator('[data-unit="xmas"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("tab")).toHaveText(["🃏 Fiszki", "🎮 Gra", "🎄 Choinka", "📖 Słówka"]);
  await expect(page.locator(".chips")).toHaveCount(0);
  await expect(page.getByTestId("panel-cards").getByTestId("count")).toHaveText("0 / 12");
  await page.getByRole("tab", { name: /Słówka/ }).click();
  const list = page.getByTestId("panel-list");
  await expect(list.locator(".word-tile")).toHaveCount(12);
  await expect(list.locator('.word-tile[data-word="mistletoe"]')).toContainText("jemioła");
  await page.getByRole("tab", { name: /Gra/ }).click();
  await expect(page.getByTestId("panel-game").locator(".choice")).toHaveCount(4);
});

test("choinka: każda dobra odpowiedź wiesza ozdobę, prawie bezbłędna runda zapala gwiazdę", async ({ page }) => {
  await page.getByRole("tab", { name: /Choinka/ }).click();
  const p = page.getByTestId("panel-tree");
  await expect(p.getByTestId("tree-star")).not.toHaveClass(/lit/);
  for (let i = 1; i <= 12; i++) {
    await expect(p.getByTestId("tree-progress")).toHaveText(`${i} z 12`);
    await p.locator(i === 1 ? '.choice[data-ok="0"]' : '.choice[data-ok="1"]').first().click();
    await p.getByTestId("tree-next").click();
    await expect(p.getByTestId("tree")).toHaveAttribute("data-hung", String(i - 1));
  }
  await expect(p.getByTestId("tree-score")).toHaveText("Na choince: 11 z 12");
  await expect(p.getByTestId("tree-over")).toContainText("Choinka gotowa!");
  await expect(p.getByTestId("tree-star")).toHaveClass(/lit/);
  await expect(p.locator(".orn")).toHaveCount(11);
  await p.getByTestId("tree-again").click();
  await expect(p.locator(".orn")).toHaveCount(0);
});

test("na telefonie nic nie wystaje poza ekran", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const tab of [/Fiszki/, /Gra/, /Choinka/, /Słówka/]) {
    await page.getByRole("tab", { name: tab }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), String(tab)).toBe(false);
  }
});
