import { describe, expect, it } from "vitest";
import { AVATARS, CLOTHES, ROOMS, ROOM_ITEMS } from "./rewards";
import { bare, hintFor, isRight, isTyped, optionsFor, upgradeQuiz, type QuizItem } from "./shop-quiz";

const items = (list: readonly { id: string; en: string; pl: string; price: number }[]): QuizItem[] =>
  list.map((x) => ({ ...x, art: { emoji: "x" } }));
const rooms = items(ROOM_ITEMS);
const get = (id: string): QuizItem => rooms.find((x) => x.id === id) ?? { id, en: "", pl: "", price: 0, art: { emoji: "" } };

describe("quiz przed zakupem", () => {
  it("identyfikatory i nazwy się nie powtarzają (odpowiedź jest jednoznaczna)", () => {
    for (const list of [ROOM_ITEMS, CLOTHES, AVATARS]) {
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
      expect(new Set(list.map((x) => bare(x.en))).size).toBe(list.length);
      expect(new Set(list.map((x) => x.pl)).size).toBe(list.length);
    }
    for (const r of ROOMS) expect(ROOM_ITEMS.filter((i) => i.room === r.id).length).toBeGreaterThanOrEqual(8);
  });

  it("cztery różne odpowiedzi, jedna dobra", () => {
    for (const pool of [rooms, items(CLOTHES), items(AVATARS)])
      for (const item of pool) {
        const o = optionsFor(item, pool, Math.random);
        expect(new Set(o).size).toBe(4);
        expect(o.filter((x) => isRight(item, x))).toHaveLength(1);
      }
  });

  it("droższe się wpisuje, tańsze dopiero po błędzie", () => {
    expect(isTyped(get("bed"), 0)).toBe(false);
    expect(isTyped(get("bed"), 1)).toBe(true);
    expect(isTyped(get("fridge"), 0)).toBe(true);
  });

  it("ulepszenie: przymiotnik stoi przed rzeczownikiem", () => {
    const q = upgradeQuiz(get("bed"), { en: "new", pl: "nowy", price: 8 });
    expect([...optionsFor(q.item, q.pool, Math.random)].sort()).toEqual(["bed new", "bed old", "new bed", "old bed"]);
    expect(isRight(q.item, "a new bed")).toBe(true);
    expect(isRight(q.item, "bed new")).toBe(false);
  });

  it("sprawdzanie wybacza wielkość liter, spacje i przedimek, ale nie pisownię", () => {
    const w = get("washingmachine");
    for (const a of ["washing machine", " A Washing  Machine ", "washingmachine", "the washing machine"]) expect(isRight(w, a)).toBe(true);
    for (const a of ["", "washing", "washing mashine"]) expect(isRight(w, a)).toBe(false);
    expect(isRight(get("armchair"), "an armchair")).toBe(true);
    expect(hintFor(w)).toBe("w _ _ _ _ _ _\u2003m _ _ _ _ _ _");
  });
});
