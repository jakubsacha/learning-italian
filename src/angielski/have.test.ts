import { describe, expect, it } from "vitest";
import {
  EMPTY_PROGRESS,
  EXERCISES,
  FORMS,
  MASTER_PASSES,
  afterRound,
  allDone,
  beForm,
  english,
  haveForm,
  makeItem,
  makeQuestion,
  makeRound,
  mastered,
  neededTiles,
  polish,
  replyOf,
  stage2Open,
  stageMastered,
  tilesCorrect,
  type ExId,
  type HaveProgress,
  type Item,
} from "./have";
import { KEYS, readHave } from "./storage";
import { memoryStore } from "../storage/stores";
import type { Rng } from "../domain/random";

const seeded = (seed: number): Rng => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

const subj = (en: string) => {
  const rng = seeded(1);
  for (let i = 0; i < 2000; i++) {
    const it = makeItem(rng, "be", { age: false });
    if (it.subj.en === en) return it.subj;
  }
  throw new Error(en);
};

describe("formy be i have got", () => {
  it("odmiana jak w ściądze", () => {
    expect(["I", "you", "he", "she", "it", "we", "they"].map((p) => beForm(p as never))).toEqual(["am", "are", "is", "is", "is", "are", "are"]);
    expect(["I", "you", "he", "she", "it", "we", "they"].map((p) => haveForm(p as never))).toEqual(["have", "have", "has", "has", "has", "have", "have"]);
    expect(replyOf("you")).toBe("I");
    expect(replyOf("I")).toBe("you");
    expect(replyOf("she")).toBe("she");
  });

  it("zdania: twierdzenie, przeczenie, pytanie — po angielsku i po polsku", () => {
    const tom = subj("Tom");
    const dog: Item = { verb: "have", subj: tom, thing: { en: "a bike", acc: "rower", gen: "roweru", inst: "rowerem", emoji: "🚲", pet: false } };
    expect(english(dog, "aff")).toBe("Tom has got a bike.");
    expect(english(dog, "neg")).toBe("Tom hasn't got a bike.");
    expect(english(dog, "ask")).toBe("Has Tom got a bike?");
    expect(polish(dog, "aff")).toBe("Tom ma rower.");
    expect(polish(dog, "neg")).toBe("Tom nie ma roweru.");
    expect(polish(dog, "ask")).toBe("Czy Tom ma rower?");

    const i = subj("I");
    const home: Item = { verb: "be", subj: i, pred: { en: "at home", pl: "w domu", age: false } };
    expect(english(home, "aff")).toBe("I am at home.");
    expect(english(home, "neg")).toBe("I'm not at home.");
    expect(polish(home, "aff")).toBe("Ja jestem w domu.");

    const they = subj("They");
    const age: Item = { verb: "be", subj: they, pred: { en: "ten years old", pl: "10 lat", age: true } };
    expect(english(age, "aff")).toBe("They are ten years old.");
    expect(english(age, "ask")).toBe("Are they ten years old?");
    // pułapka: po polsku wiek się „ma"
    expect(polish(age, "aff")).toBe("Oni mają 10 lat.");
    expect(polish(age, "neg")).toBe("Oni nie mają 10 lat.");
  });

  it("dorośli nie mają 10 lat, a pies ma tylko oczy, włosy albo piłkę", () => {
    const rng = seeded(7);
    for (let n = 0; n < 2000; n++) {
      const be = makeItem(rng, "be");
      if (be.verb === "be" && be.pred.age) expect(be.subj.adult, be.subj.en).toBe(false);
      const have = makeItem(rng, "have");
      if (have.verb === "have" && have.subj.p === "it") expect(have.thing.pet, have.thing.en).toBe(true);
      const ask = makeItem(rng, "have", { ask: true });
      expect(ask.subj.ask).toBe(true);
    }
  });
});

describe("pytania ćwiczeń", () => {
  const ids: ExId[] = ["forms", "polen", "gap", "neg", "ask", "short", "mix"];

  it("dobra odpowiedź jest wśród opcji, opcje się nie powtarzają, każda zła ma wyjaśnienie", () => {
    const rng = seeded(3);
    for (const id of ids) {
      for (let n = 0; n < 300; n++) {
        const q = makeQuestion(id, rng);
        if (q.kind === "choice") {
          expect(q.options, `${id}: ${q.prompt}`).toContain(q.answer);
          expect(new Set(q.options).size, `${id}: ${q.options.join(" | ")}`).toBe(q.options.length);
          for (const o of q.options) if (o !== q.answer) expect(q.notes[o], `${id}: ${o}`).toBeTruthy();
        } else {
          expect(q.tiles.some((t) => t.role === "decoy")).toBe(true);
          const ordered = q.tiles.filter((t) => t.role !== "decoy").sort((a, b) => a.id - b.id);
          expect(ordered).toHaveLength(neededTiles(q));
          expect(tilesCorrect(q, ordered), q.answer).toBe(true);
          expect(tilesCorrect(q, [...ordered].reverse())).toBe(false);
        }
        expect(q.explain.length).toBeGreaterThan(10);
      }
    }
  });

  it("odmiana i uzupełnianie: pięć form, odpowiedź zgodna z osobą i czasownikiem", () => {
    const rng = seeded(5);
    for (let n = 0; n < 300; n++) {
      for (const id of ["forms", "gap"] as const) {
        const q = makeQuestion(id, rng);
        expect(q.options).toEqual(FORMS);
        expect(q.full).toBe(q.prompt.replace("___", q.answer));
        if (q.verb === "be") expect(["am", "is", "are"]).toContain(q.answer);
        else expect(["have got", "has got"]).toContain(q.answer);
        if (id === "forms") expect(q.tag).toBe(q.verb);
        else expect(q.tag).toBeNull();
      }
    }
  });

  it("„Jest czy ma?”: zła odpowiedź z zamienionym czasownikiem dostaje dosłowne, śmieszne tłumaczenie", () => {
    const rng = seeded(9);
    let funny = 0;
    for (let n = 0; n < 200; n++) {
      const q = makeQuestion("polen", rng);
      if (q.verb !== "have") continue;
      const swapped = q.options.find((o) => / (is|are|am) a /.test(o) && !o.includes("got"));
      if (swapped === undefined) continue;
      expect(q.notes[swapped]).toMatch(/^To znaczy: „.+ (jest|są|jestem|jesteś|jesteśmy) .+”/);
      funny++;
    }
    expect(funny).toBeGreaterThan(10);
  });

  it("krótkie odpowiedzi: ten sam czasownik co w pytaniu, Yes przy ✅, bez „got”", () => {
    const rng = seeded(11);
    for (let n = 0; n < 400; n++) {
      const q = makeQuestion("short", rng);
      expect(q.truth).not.toBeNull();
      expect(q.answer.startsWith(q.truth === true ? "Yes" : "No")).toBe(true);
      expect(q.answer).not.toContain("got");
      const first = q.prompt.split(" ")[0] ?? "";
      if (["Has", "Have"].includes(first)) expect(q.answer).toMatch(/\b(has|have|hasn't|haven't)\.$/);
      else expect(q.answer).toMatch(/\b(am|is|are|isn't|aren't|not)\.$/);
      if (q.prompt.startsWith("Are you") || q.prompt.startsWith("Have you")) expect(q.answer).toMatch(/, I(\b|'m)/);
    }
  });

  it("runda ma swoją długość, bez powtórzeń i z BE i z have got po równo", () => {
    for (const e of EXERCISES) {
      const round = makeRound(e.id, seeded(13));
      expect(round, e.id).toHaveLength(e.size);
      expect(new Set(round.map((q) => q.full)).size).toBe(e.size);
      const be = round.filter((q) => q.verb === "be").length;
      expect(be).toBeLessThanOrEqual(Math.ceil(e.size / 2));
      expect(e.size - be).toBeLessThanOrEqual(Math.ceil(e.size / 2));
    }
  });

  it("mieszanka ma i twierdzenia, i przeczenia, i pytania", () => {
    const rng = seeded(17);
    const kinds = new Set<string>();
    for (let n = 0; n < 200; n++) {
      const q = makeQuestion("mix", rng);
      kinds.add(q.kind === "tiles" ? "ask" : q.truth !== null ? "short" : q.prompt.includes(" nie ") ? "neg" : "aff");
    }
    expect([...kinds].sort()).toEqual(["aff", "ask", "neg", "short"]);
  });
});

describe("etapy i odblokowanie", () => {
  const passAll = (p: HaveProgress, stage: 1 | 2): HaveProgress =>
    EXERCISES.filter((e) => e.stage === stage).reduce((acc, e) => {
      let out = acc;
      for (let k = 0; k < MASTER_PASSES; k++) out = afterRound(out, e.id, e.pass);
      return out;
    }, p);

  it("runda liczy się od progu (np. 9 z 10), a ćwiczenie jest opanowane po dwóch takich rundach", () => {
    let p = afterRound(EMPTY_PROGRESS, "forms", 8);
    expect(p.passes.forms).toBe(0);
    expect(p.best.forms).toBe(8);
    p = afterRound(p, "forms", 9);
    expect(mastered(p, "forms")).toBe(false);
    p = afterRound(p, "forms", 10);
    expect(mastered(p, "forms")).toBe(true);
    expect(p.best.forms).toBe(10);
  });

  it("Etap 2 otwiera się dopiero po opanowaniu całego Etapu 1 albo po odblokowaniu przez rodzica", () => {
    expect(stage2Open(EMPTY_PROGRESS)).toBe(false);
    let p = afterRound(afterRound(EMPTY_PROGRESS, "forms", 10), "forms", 10);
    p = afterRound(afterRound(p, "polen", 10), "polen", 10);
    expect(stageMastered(p, 1)).toBe(2);
    expect(stage2Open(p)).toBe(false);
    p = passAll(p, 1);
    expect(stage2Open(p)).toBe(true);
    expect(allDone(p)).toBe(false);
    expect(allDone(passAll(p, 2))).toBe(true);
    expect(stage2Open({ ...EMPTY_PROGRESS, unlocked: true })).toBe(true);
  });

  it("zapis postępu przeżywa przeładowanie i ignoruje śmieci", () => {
    const store = memoryStore();
    expect(readHave(store)).toEqual(EMPTY_PROGRESS);
    store.write(KEYS.have, { passes: { forms: 2, gap: "x", neg: -1 }, best: { forms: 99 }, unlocked: true });
    const p = readHave(store);
    expect(p.passes.forms).toBe(2);
    expect(p.passes.gap).toBe(0);
    expect(p.passes.neg).toBe(0);
    expect(p.best.forms).toBe(10);
    expect(p.unlocked).toBe(true);
    store.write(KEYS.have, "zepsute");
    expect(readHave(store)).toEqual(EMPTY_PROGRESS);
  });
});
