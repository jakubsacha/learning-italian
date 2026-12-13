import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { stubSpeech } from "./helpers";
import { DIALOGS, GAPS, LETTER_WORDS, ORDER_QS } from "../src/angielski/there-data";

const panel = (page: Page, id: string): Locator => page.getByTestId(`panel-${id}`);
const stars = (page: Page): Locator => page.getByTestId("stars");

test.beforeEach(async ({ page }) => {
  await stubSpeech(page);
  await page.goto("/angielski/index.html");
  await page.evaluate(() => {
    for (const k of Object.keys(localStorage)) if (k.startsWith("angielski.")) localStorage.removeItem(k);
    localStorage.setItem("angielski.unit", JSON.stringify("there"));
  });
  await page.reload({ waitUntil: "networkidle" });
});

const gapFor = (shown: string) => {
  const g = GAPS.find(([s]) => s.replace("___", "_____") === shown.trim());
  if (g === undefined) throw new Error(`nieznana luka: ${shown}`);
  return { options: g[1].split(","), answer: g[2] };
};

test("blok: siedem zakładek, 21 słówek w trzech działach i link do karty pracy", async ({ page }) => {
  await expect(page.locator('[data-unit="there"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("tab")).toHaveText(["🃏 Fiszki", "🎮 Gra", "📖 Słówka", "📍 Gdzie?", "🔎 There is", "🚪 Dialog", "🏁 Test"]);
  await expect(panel(page, "cards").getByTestId("count")).toHaveText("0 / 21");
  await expect(page.locator(".chip")).toHaveCount(3);
  await page.locator('[data-section="przyimki"]').click();
  await expect(panel(page, "cards").getByTestId("count")).toHaveText("0 / 14");
  await page.getByRole("tab", { name: /Słówka/ }).click();
  await expect(panel(page, "list").locator(".word-tile")).toHaveCount(14);
  await expect(panel(page, "list").locator(".word-tile .pic")).toHaveCount(14);

  const href = await page.getByTestId("print").getAttribute("href");
  const res = await page.request.get(new URL(href ?? "", page.url()).toString());
  expect(res.status()).toBe(200);
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");

  // wybór bloku zostaje po przeładowaniu
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator('[data-unit="there"]')).toHaveAttribute("aria-pressed", "true");
});

test("gdzie?: dobra odpowiedź jest tym przyimkiem, który narysowano; wynik, gwiazdki, powtórka błędów", async ({ page }) => {
  await page.getByRole("tab", { name: /Gdzie/ }).click();
  const p = panel(page, "where");
  await expect(page.locator(".chips")).toHaveCount(0);
  const seen = new Set<string>();
  for (let i = 1; i <= 10; i++) {
    await expect(p.getByTestId("where-progress")).toHaveText(`Zdanie ${i} z 10`);
    const prep = (await p.getByTestId("where-question").getAttribute("data-prep")) ?? "";
    seen.add(prep);
    await expect(p.locator(".choice")).toHaveCount(4);
    await expect(p.locator('.choice[data-ok="1"]')).toHaveAttribute("data-prep", prep);
    await expect(p.locator("svg.scene-svg")).toBeVisible();
    await expect(p.getByTestId("where-sentence")).toContainText("_____");
    await p.locator(i === 1 ? '.choice[data-ok="0"]' : '.choice[data-ok="1"]').first().click();
    await expect(p.getByTestId("where-verdict")).toContainText(`${prep} = `);
    await p.getByTestId("where-next").click();
  }
  expect(seen.size).toBe(7);
  await expect(p.getByTestId("where-score")).toHaveText("Dobrze: 9 z 10");
  await expect(stars(page)).toHaveText("⭐ 12");
  await p.getByTestId("where-retry").click();
  await expect(p.getByTestId("where-progress")).toHaveText("Zdanie 1 z 1");
});

test("luki: reguły is/are i a/an/any, opcje zależne od rodzaju, powtórka błędów", async ({ page }) => {
  await page.getByRole("tab", { name: /There is/ }).click();
  const p = panel(page, "there");
  await p.locator('[data-mix="article"]').click();
  await expect(p.locator(".choice")).toHaveCount(3);
  await p.locator('[data-mix="isare"]').click();
  await expect(p.locator(".choice")).toHaveCount(2);
  await p.locator('[data-mix="all"]').click();

  // pierwsza źle, reszta dobrze
  for (let i = 1; i <= 10; i++) {
    await expect(p.getByTestId("gaps-progress")).toHaveText(`${i} z 10`);
    const { options, answer } = gapFor((await p.locator("[data-test=gap] .sentence").textContent()) ?? "");
    expect(options).toContain(answer);
    const pick = i === 1 ? (options.find((o) => o !== answer) ?? "") : answer;
    await p.locator(".choice", { hasText: new RegExp(`^${pick.replace("'", "'")}$`) }).click();
    await expect(p.getByTestId("gaps-verdict")).toContainText(answer);
    await expect(p.getByTestId("gaps-verdict").locator(".why")).not.toBeEmpty();
    await p.getByTestId("gaps-next").click();
  }
  await expect(p.getByTestId("gaps-score")).toHaveText("Dobrze: 9 z 10");
  await expect(stars(page)).toHaveText("⭐ 12");
  await p.getByTestId("gaps-retry").click();
  await expect(p.getByTestId("gaps-progress")).toHaveText("1 z 1");
});

test("ułóż: klocki ze słów pytania, kolejność sprawdzana po ostatnim", async ({ page }) => {
  await page.getByRole("tab", { name: /There is/ }).click();
  const p = panel(page, "there");
  await p.getByTestId("there-order").click();
  for (let i = 1; i <= 6; i++) {
    await expect(p.getByTestId("order-progress")).toHaveText(`${i} z 6`);
    const words = await p.locator(".tile-btn").evaluateAll((els) => els.map((e) => e.getAttribute("data-word") ?? ""));
    const key = [...words].sort().join(" ");
    const q = ORDER_QS.find((x) => [...x.slice(0, -1).split(" ")].sort().join(" ") === key);
    if (q === undefined) throw new Error(`nieznane pytanie: ${words.join(" ")}`);
    for (const w of q.slice(0, -1).split(" ")) await p.locator(`.tile-btn:not([disabled])[data-word="${w}"]`).first().click();
    await expect(p.getByTestId("order-verdict")).toContainText("Brawo");
    await expect(p.getByTestId("order-slot")).toHaveText(q);
    await p.getByTestId("order-next").click();
  }
  await expect(p.getByTestId("order-score")).toHaveText("Dobrze: 6 z 6");
  await expect(stars(page)).toHaveText("⭐ 9");
});

test("pokój: odpowiedź dobrana do pytania (is/are) i do tego, co widać na obrazku", async ({ page }) => {
  await page.getByRole("tab", { name: /There is/ }).click();
  const p = panel(page, "there");
  await p.getByTestId("there-answer").click();
  for (let i = 1; i <= 8; i++) {
    await expect(p.getByTestId("inv-progress")).toHaveText(`${i} z 8`);
    const q = ((await p.getByTestId("inv-question").textContent()) ?? "").trim();
    const counts = await p.locator("[data-item]").evaluateAll((els) =>
      els.map((e) => [e.getAttribute("data-item") ?? "", Number(e.getAttribute("data-count"))] as const),
    );
    const count = (en: string) => counts.find(([n]) => n === en)?.[1] ?? 0;
    const single = /^Is there (?:a|an) (.+) in the room\?$/.exec(q);
    const any = /^Are there any (.+)s in the room\?$/.exec(q);
    const num = /^Are there (two|three) (.+)s in the room\?$/.exec(q);
    let yes: boolean;
    let verb: string;
    if (single?.[1] !== undefined) {
      yes = count(single[1]) > 0;
      verb = "is";
    } else if (any?.[1] !== undefined) {
      yes = count(any[1]) > 0;
      verb = "are";
    } else if (num?.[1] !== undefined && num[2] !== undefined) {
      yes = count(num[2]) === (num[1] === "two" ? 2 : 3);
      verb = "are";
    } else throw new Error(`nieznane pytanie: ${q}`);
    const answer = yes ? `Yes, there ${verb}.` : `No, there ${verb === "is" ? "isn't" : "aren't"}.`;
    await expect(p.locator('.choice[data-ok="1"]')).toHaveText(answer);
    await p.locator(".choice", { hasText: answer }).click();
    await expect(p.getByTestId("inv-verdict")).toContainText("Brawo");
    await p.getByTestId("inv-next").click();
  }
  await expect(p.getByTestId("inv-score")).toHaveText("Dobrze: 8 z 8");
});

test("dialog: układanie rozmowy (z pomyłką) i granie roli z aplikacją", async ({ page }) => {
  await page.getByRole("tab", { name: /Dialog/ }).click();
  const p = panel(page, "dialog");
  await expect(p.locator(".chip")).toHaveCount(3);
  const guest = DIALOGS.find((d) => d.id === "guest");
  if (guest === undefined) throw new Error("brak dialogu");
  await expect(p.getByTestId("dlg-chat")).toContainText("Hi! Please come in.");
  // celowo zła linijka (czwarta) na początku
  await p.getByRole("button", { name: guest.lines[3]?.text ?? "", exact: true }).click();
  await expect(p.getByTestId("dlg-mistakes")).toHaveText("Pomyłki: 1");
  for (const l of guest.lines.slice(1)) await p.getByRole("button", { name: l.text, exact: true }).click();
  await expect(p.getByTestId("dlg-done")).toContainText("Ułożone! Pomyłek: 1");
  await expect(stars(page)).toHaveText("⭐ 3");

  await p.getByTestId("dlg-to-play").click();
  await p.locator('[data-role="1"]').click(); // gość; gospodarza gra aplikacja
  for (const [i, l] of guest.lines.entries()) {
    if (l.who === 1) {
      if (i === 1) {
        // pierwsza kwestia gościa: najpierw zła opcja, potem dobra
        const wrong = p.locator('.line-btn[data-ok="0"]').first();
        await wrong.click();
      }
      await p.getByRole("button", { name: l.text, exact: true }).click();
    }
    await p.getByTestId("play-next").click();
  }
  await expect(p.getByTestId("play-done")).toContainText("Zagrane! Pomyłek: 1");
  await expect(p.getByTestId("play-done")).toContainText("Za pierwszym razem: 2 z 3");

  // dialog Sally ma siedem linijek i też da się ułożyć
  await p.locator('[data-dialog="house"]').click();
  await p.getByTestId("dlg-order").click();
  const house = DIALOGS.find((d) => d.id === "house");
  for (const l of house?.lines.slice(1) ?? []) await p.getByRole("button", { name: l.text, exact: true }).click();
  await expect(p.getByTestId("dlg-done")).toContainText("Bezbłędnie");
});

/** Przechodzi cały test; `correct` decyduje, czy odpowiada dobrze (poza obrazkowymi przyimkami — te losowo). */
async function runTest(page: Page, correct: boolean, fromIntro = true): Promise<void> {
  const p = panel(page, "test");
  if (fromIntro) await p.getByTestId("test-start").click();
  await expect(p.getByTestId("test-next")).toBeDisabled();
  for (let i = 1; i <= 21; i++) {
    await expect(p.getByTestId("test-progress")).toHaveText(`Zadanie ${i} z 21`);
    if (await p.getByTestId("test-letters").count()) {
      const letters = await p.locator(".tiles-row .tile-btn").allTextContents();
      const key = letters.slice().sort().join("");
      const word = LETTER_WORDS.find((w) => w.split("").sort().join("") === key);
      if (word === undefined) throw new Error(`nieznane słowo: ${letters.join("")}`);
      const order = correct ? word.split("") : letters;
      for (const ch of order) await p.locator(".tiles-row .tile-btn:not([disabled])", { hasText: new RegExp(`^${ch}$`) }).first().click();
      await expect(p.getByTestId("test-word")).toHaveText(correct ? word : letters.join(""));
    } else if (await p.getByTestId("test-choice").count()) {
      if (await p.locator("svg.scene-svg").count()) {
        await p.locator(".choice").first().click(); // przyimki: odpowiedź bez wiedzy o rysunku
      } else {
        const { options, answer } = gapFor((await p.locator("[data-test=test-choice] .sentence").textContent()) ?? "");
        const pick = correct ? answer : (options.find((o) => o !== answer) ?? "");
        await p.locator(".choice", { hasText: new RegExp(`^${pick}$`) }).click();
      }
    } else {
      const first = ((await p.locator("[data-test=test-order] .bubble").first().textContent()) ?? "").replace(/^1/, "");
      const dialog = DIALOGS.find((d) => d.lines[0]?.text === first);
      if (dialog === undefined) throw new Error(`nieznany dialog: ${first}`);
      if (correct) {
        for (const l of dialog.lines.slice(1)) await p.getByRole("button", { name: l.text, exact: true }).click();
      } else {
        for (let k = 0; k < 5; k++) await p.locator(".line-btn").first().click();
      }
    }
    await p.getByTestId("test-next").click();
  }
}

test("test Check yourself: dobre odpowiedzi → Stretch, złe → Support; rekord się zapisuje", async ({ page }) => {
  await page.getByRole("tab", { name: /Test/ }).click();
  const p = panel(page, "test");
  await expect(p.getByTestId("test-best")).toHaveText("Jeszcze nie robiłaś testu.");
  await runTest(page, true);

  const total = Number(await p.getByTestId("test-total").textContent());
  expect(total).toBeGreaterThanOrEqual(20);
  expect(total).toBeLessThanOrEqual(25);
  await expect(p.getByTestId("test-grammar")).toHaveText("10 / 10");
  await expect(p.getByTestId("test-functions")).toHaveText("5 / 5");
  await expect(p.getByTestId("test-advice")).toHaveAttribute("data-advice", "stretch");
  await expect(p.getByTestId("test-advice")).toContainText("Stretch");
  await expect(p.getByTestId("test-result")).toContainText("Nowy rekord");
  expect(Number((await stars(page).textContent())?.replace("⭐ ", ""))).toBeGreaterThanOrEqual(3);

  // drugie podejście, w całości źle
  await p.getByTestId("test-again").click();
  await runTest(page, false, false);
  const worse = Number(await p.getByTestId("test-total").textContent());
  expect(worse).toBeLessThanOrEqual(8);
  await expect(p.getByTestId("test-advice")).toHaveAttribute("data-advice", "support");
  await expect(p.getByTestId("test-advice")).toContainText("Support");
  await expect(p.getByTestId("test-result")).not.toContainText("Nowy rekord");
  await expect(p.getByTestId("test-result")).toContainText(`Rekord: ${total} / 25`);
  expect(await p.getByTestId("test-review").locator("li").count()).toBeGreaterThan(10);

  // rekord przeżywa przeładowanie
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("tab", { name: /Test/ }).click();
  await expect(p.getByTestId("test-best")).toHaveText(`Twój rekord: ${total} / 25 (podejść: 2)`);
});

test("na telefonie nic nie wystaje poza ekran w żadnej zakładce bloku", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  for (const tab of [/Fiszki/, /Gra/, /Słówka/, /Gdzie/, /There is/, /Dialog/, /Test/]) {
    await page.getByRole("tab", { name: tab }).click();
    expect(await overflow(), String(tab)).toBe(false);
  }
  await page.getByRole("tab", { name: /There is/ }).click();
  for (const mode of ["there-order", "there-answer", "there-gaps"]) {
    await panel(page, "there").getByTestId(mode).click();
    expect(await overflow(), mode).toBe(false);
  }
  await page.getByRole("tab", { name: /Dialog/ }).click();
  await panel(page, "dialog").getByTestId("dlg-play").click();
  await panel(page, "dialog").locator('[data-role="0"]').click();
  expect(await overflow(), "dialog: gra").toBe(false);
  await page.getByRole("tab", { name: /Test/ }).click();
  await panel(page, "test").getByTestId("test-start").click();
  expect(await overflow(), "test").toBe(false);
});
