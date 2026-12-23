import { describe, expect, it } from "vitest";
import { CARDS } from "./words";
import { afterAnswer, decodeMemory, dueCards, isDue, mergeMemory, starsForSelf, starsForWord, typedInReview, type Entry } from "./memory";
import { EMPTY_DAILY, countAnswer, decodeDaily, mergeDaily, rewardFor, streakNow, taskFor, type Task } from "./daily";
import { FOODS, newOrder, request } from "./food";
import { EMPTY_REWARDS, decodeHome, homeOf, petSentence, visitSentence } from "./rewards";
import { decodeSnapshot, fromStore, merge } from "./snapshot";
import { memoryStore } from "../storage/stores";

const day = (n: number): string => `2026-12-${String(n).padStart(2, "0")}`;

describe("pamięć słówek", () => {
  it("dobre odpowiedzi w kolejnych terminach oddalają powtórkę, błąd cofa na start", () => {
    let e: Entry = afterAnswer(undefined, true, day(1));
    expect(e).toEqual({ b: 1, d: day(1), m: 0 });
    expect(afterAnswer(e, true, day(1))).toBe(e); // ten sam dzień nie liczy się drugi raz
    expect(isDue(e, day(1))).toBe(false);
    expect(isDue(e, day(2))).toBe(true);
    e = afterAnswer(e, true, day(2));
    expect(isDue(e, day(4))).toBe(false);
    e = afterAnswer(e, true, day(5));
    expect(e.b).toBe(3);
    expect(afterAnswer(e, false, day(6))).toEqual({ b: 0, d: day(6), m: 1 });
  });

  it("gwiazdki: nowe 1, do powtórki 2, świetnie znane 0", () => {
    expect(starsForWord(undefined, day(1))).toBe(1);
    expect(starsForWord({ b: 0, d: day(1), m: 1 }, day(1))).toBe(2);
    expect(starsForWord({ b: 1, d: day(1), m: 0 }, day(1))).toBe(1);
    expect(starsForWord({ b: 3, d: day(1), m: 0 }, day(3))).toBe(0);
    expect(starsForWord({ b: 3, d: day(1), m: 0 }, day(8))).toBe(2);
  });

  it("fiszki: gwiazdka raz dziennie za słówko, a przed terminem powtórki żadna", () => {
    expect(starsForSelf(undefined, day(1))).toBe(1);
    expect(starsForSelf({ b: 1, d: day(1), m: 0 }, day(1))).toBe(0);
    expect(starsForSelf({ b: 1, d: day(1), m: 0 }, day(2))).toBe(1);
    expect(starsForSelf({ b: 0, d: day(1), m: 1 }, day(1))).toBe(1);
  });

  it("kolejka: najpierw pomyłki; śmieci odpadają; scalanie bierze późniejszy wpis", () => {
    const mem = decodeMemory({ cap: { b: 1, d: day(1), m: 0 }, boots: { b: 0, d: day(3), m: 2 }, coat: { b: 5, d: day(1) }, smok: { b: 0, d: day(1) }, dress: { b: 99, d: day(1) }, top: { b: 1, d: "x" } });
    expect(Object.keys(mem).sort()).toEqual(["boots", "cap", "coat"]);
    expect(dueCards(mem, day(3)).map((c) => c.en)).toEqual(["boots", "cap"]);
    const m = mergeMemory({ cap: { b: 3, d: day(2), m: 1 } }, { cap: { b: 0, d: day(4), m: 1 }, top: { b: 1, d: day(1), m: 0 } });
    expect(m).toEqual({ cap: { b: 0, d: day(4), m: 1 }, top: { b: 1, d: day(1), m: 0 } });
    expect(mergeMemory({ cap: { b: 1, d: day(2), m: 0 } }, { cap: { b: 0, d: day(2), m: 1 } })["cap"]?.b).toBe(0);
  });

  it("wpisywanie tylko lepiej znanych słówek, nigdy całych pytań", () => {
    const get = (en: string) => CARDS.find((c) => c.en === en) ?? (CARDS[0] as (typeof CARDS)[number]);
    expect(typedInReview(get("cap"), { b: 0, d: day(1), m: 1 })).toBe(false);
    expect(typedInReview(get("cap"), { b: 2, d: day(1), m: 1 })).toBe(true);
    expect(typedInReview(get("What's your name?"), { b: 4, d: day(1), m: 0 })).toBe(false);
  });
});

describe("zadanie dnia", () => {
  const task: Task = { unit: "have", goal: 2, label: "x" };

  it("liczy tylko właściwy dział, raz daje nagrodę i buduje serię", () => {
    let d = countAnswer(EMPTY_DAILY, task, 2, day(1)).daily;
    expect(d.n).toBe(0);
    d = countAnswer(d, task, "have", day(1)).daily;
    const r = countAnswer(d, task, "have", day(1));
    expect(r.won).toBe(5);
    expect(r.daily).toEqual({ day: day(1), n: 2, done: true, streak: 1, last: day(1) });
    expect(countAnswer(r.daily, task, "have", day(1)).won).toBe(0);
    const once: Task = { ...task, goal: 1 };
    const next = countAnswer(r.daily, once, "have", day(2));
    expect([next.won, next.daily.streak]).toEqual([6, 2]);
    expect(streakNow(next.daily, day(3))).toBe(2);
    expect(streakNow(next.daily, day(4))).toBe(0);
    expect(countAnswer(next.daily, once, "have", day(5)).daily.streak).toBe(1);
    expect(rewardFor(99)).toBe(10);
  });

  it("każdy dzień ma zadanie; Christmas tylko w okolicy świąt", () => {
    const units = (from: number, month: number) => Array.from({ length: 14 }, (_, i) => taskFor(`2026-${String(month).padStart(2, "0")}-${String(from + i).padStart(2, "0")}`).unit);
    expect(units(1, 12)).toContain("xmas");
    expect(units(1, 12)).toContain("have");
    expect(units(1, 6)).not.toContain("xmas");
  });

  it("odczyt odrzuca śmieci, scalanie bierze nowszy dzień i serię", () => {
    expect(decodeDaily({ day: "wczoraj", n: -3, done: "tak" })).toEqual(EMPTY_DAILY);
    const a = { day: day(2), n: 1, done: false, streak: 3, last: day(1) };
    const b = { day: day(2), n: 5, done: true, streak: 4, last: day(2) };
    expect(mergeDaily(a, b)).toEqual(b);
    expect(mergeDaily({ ...a, day: day(3) }, b)).toEqual({ day: day(3), n: 1, done: false, streak: 4, last: day(2) });
  });
});

describe("karmienie i odwiedziny", () => {
  it("na tacy jest sześć różnych rzeczy, w tym ta, o którą prosi, i nie dwa razy z rzędu ta sama", () => {
    expect(new Set(FOODS.map((f) => f.en)).size).toBe(FOODS.length);
    let last: string | null = null;
    for (let i = 0; i < 200; i++) {
      const o = newOrder(Math.random, last);
      expect(new Set(o.tray.map((f) => f.en)).size).toBe(6);
      expect(o.tray).toContain(o.want);
      expect(o.want.en).not.toBe(last);
      last = o.want.en;
    }
    for (const f of FOODS) expect(request(f)).toMatch(/Can I have (an [aeiou]|a [^aeiou]|some )/);
  });

  it("cudzy dom: bez wydatków, odporny na śmieci, zdania z has got", () => {
    const r = { ...EMPTY_REWARDS, room: ["bed", "desk"], levels: { bed: 2 }, pet: "cat" as const, closet: ["cap", "boots"], wearing: ["cap"], foodSpent: 8 };
    expect(homeOf(r)).toEqual({ room: ["bed", "desk"], levels: { bed: 2 }, pet: "cat", wearing: ["cap"], paint: {}, flower: "daisy" });
    const h = decodeHome({ ...homeOf(r), room: ["bed", "desk", "<b>"] });
    if (h === null) throw new Error("brak domu");
    expect(visitSentence("ola", h, "bedroom")).toBe("Ola has got a cool bed and a desk in the bedroom.");
    expect(visitSentence("ola", h, "kitchen")).toBe("Ola hasn't got any furniture in the kitchen.");
    expect(petSentence(h, "Ola's")).toBe("Ola's cat has got a cap.");
    for (const bad of [null, "x", {}, { room: 5 }]) expect(decodeHome(bad)).toBeNull();
  });

  it("stary zapis z chmury (bez pamięci i zadań) dalej się wczytuje i niczego nie kasuje", () => {
    const old = decodeSnapshot({ v: 1, stars: 180, known: ["cap"], rewards: { room: ["bed"] } });
    if (old === null) throw new Error("brak");
    const store = memoryStore();
    store.write("angielski.memory", { cap: { b: 1, d: day(1), m: 0 } });
    const m = merge(fromStore(store), old);
    expect(m.stars).toBe(180);
    expect(m.memory["cap"]?.b).toBe(1);
  });
});
