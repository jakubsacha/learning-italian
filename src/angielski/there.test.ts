import { describe, expect, it } from "vitest";
import { ANCHOR, ART } from "./art";
import { CARDS, SECTIONS, cardsOf, sectionsOf } from "./words";
import {
  CONFUSE,
  DIALOGS,
  GAPS,
  LETTER_WORDS,
  ORDER_QS,
  PREPS,
  STUFF,
  WHERE,
  isArticleKind,
} from "./there-data";
import {
  PART_MAX,
  TEST_MAX,
  adviceFor,
  buildTest,
  gapRound,
  invQuestion,
  isOrdered,
  lineOptions,
  orderRound,
  orderTiles,
  scoreItem,
  scoreTest,
  weakest,
  whereRound,
  type Answer,
  type TestItem,
} from "./there";
import { KEYS, readCheck } from "./storage";
import { memoryStore } from "../storage/stores";
import { firstRng } from "../domain/fixtures";
import type { Rng } from "../domain/random";

/** Deterministyczny, ale „różnorodny" rng — żeby pętle przechodziły przez wiele układów. */
const seeded = (seed: number): Rng => {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
};

describe("słówka bloku There is / are", () => {
  it("trzy działy: wyposażenie, miejsca, przyimki — z danej strony książki", () => {
    const words = (id: string) => CARDS.filter((c) => c.section === id).map((c) => c.en);
    expect(words("wyposazenie")).toEqual(["lamp", "window", "cushion", "table", "carpet", "plant", "poster", "photo", "fridge"]);
    expect(words("miejsca")).toEqual(["kitchen", "garage", "garden", "upstairs", "downstairs"]);
    expect(words("przyimki")).toEqual(["in", "on", "under", "behind", "in front of", "next to", "between"]);
    expect(sectionsOf("there")).toHaveLength(3);
    expect(cardsOf("there")).toHaveLength(21);
    expect(SECTIONS).toHaveLength(11);
  });

  it("każde słówko ma rysunek, który istnieje", () => {
    for (const c of cardsOf("there")) {
      if ("draw" in c.art) expect(ART[c.art.draw], c.en).toBeDefined();
    }
  });

  it("przyimki w danych zgadzają się z kartami", () => {
    expect(PREPS.map((p) => p.prep)).toEqual(cardsOf("there").slice(-7).map((c) => c.en));
  });
});

describe("sceny z przyimkami", () => {
  it("każdy układ ma rysunki obu mebli, a „under” — miejsce pod meblem", () => {
    for (const [prep, spots] of Object.entries(WHERE)) {
      for (const spot of spots) {
        for (const key of typeof spot === "string" ? [spot] : spot) {
          expect(ART[key], `${prep}: ${key}`).toBeDefined();
          if (prep === "under") expect(ANCHOR[key]?.under, key).toBeDefined();
          if (prep !== "in") expect(ANCHOR[key], `${prep}: ${key}`).toBeDefined();
        }
      }
    }
  });

  it("złe odpowiedzi to inne przyimki, a dobra jest zawsze między nimi", () => {
    for (const { prep } of PREPS) {
      expect(CONFUSE[prep]).toHaveLength(3);
      expect(CONFUSE[prep]).not.toContain(prep);
    }
    const rng = seeded(11);
    for (let i = 0; i < 40; i++) {
      for (const q of whereRound(rng, 10)) {
        expect(q.options).toHaveLength(4);
        expect(q.options).toContain(q.prep);
        expect(new Set(q.options).size).toBe(4);
        expect(q.sentence.split("___")).toHaveLength(2);
        expect(q.full).toBe(q.sentence.replace("___", q.prep));
        expect(q.svg.length).toBeGreaterThan(50);
      }
    }
  });

  it("runda: każdy przyimek pojawia się, żaden dwa razy z rzędu", () => {
    const round = whereRound(seeded(5), 10);
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.prep)).size).toBe(7);
    round.forEach((q, i) => i > 0 && expect(q.prep).not.toBe(round[i - 1]?.prep));
  });

  it("zdanie mówi o tych meblach, które są na rysunku („between” — o dwóch)", () => {
    const rng = seeded(3);
    for (let i = 0; i < 60; i++) {
      for (const q of whereRound(rng, 7)) {
        if (q.prep === "between") expect(q.sentence).toMatch(/^The .+ is ___ the .+ and the .+\.$/);
        else expect(q.sentence).not.toContain(" and the ");
        expect(q.sentence).toMatch(/^The .+ is ___ the /);
      }
    }
  });
});

describe("luki: is / are i a / an / any", () => {
  it("każda luka ma jedną dziurę i poprawną odpowiedź wśród opcji", () => {
    for (const [sentence, options, answer] of GAPS) {
      expect(sentence.split("___"), sentence).toHaveLength(2);
      expect(options.split(","), sentence).toContain(answer);
    }
  });

  it("odpowiedź zgadza się z regułą dla swojego rodzaju", () => {
    const expected: Record<string, string> = {
      sing: "is",
      plur: "are",
      "sing-neg": "isn't",
      "plur-neg": "aren't",
      "q-sing": "Is",
      "q-plur": "Are",
    };
    for (const [sentence, , answer, kind] of GAPS) {
      if (kind in expected) expect(answer, sentence).toBe(expected[kind]);
      if (kind === "short") {
        const question = sentence.split(" — ")[0] ?? "";
        const yes = sentence.includes("Yes");
        const verb = question.startsWith("Is") ? "is" : "are";
        expect(answer, sentence).toBe(yes ? verb : verb === "is" ? "isn't" : "aren't");
      }
    }
  });

  it("a / an zależy od pierwszej litery następnego słowa, any — od liczby mnogiej", () => {
    for (const [sentence, , answer, kind] of GAPS) {
      if (!isArticleKind(kind)) continue;
      const next = sentence.split("___")[1]?.trim().split(" ")[0] ?? "";
      if (kind === "an") expect("aeiou", sentence).toContain(next[0] ?? "");
      if (kind === "a") expect("aeiou", sentence).not.toContain(next[0] ?? "");
      if (kind === "any") expect(next, sentence).toMatch(/s$/);
      expect(answer).toBe(kind);
    }
  });

  it("runda ma 10 luk; tryby „is / are” i „a / an / any” nie mieszają rodzajów", () => {
    const rng = seeded(9);
    expect(gapRound(rng, "all")).toHaveLength(10);
    expect(gapRound(rng, "isare").every((g) => !isArticleKind(g.kind))).toBe(true);
    expect(gapRound(rng, "article").every((g) => isArticleKind(g.kind))).toBe(true);
    const mixed = gapRound(rng, "all");
    expect(mixed.filter((g) => isArticleKind(g.kind))).toHaveLength(5);
    for (const g of mixed) {
      expect(g.options).toContain(g.answer);
      expect(g.full).toBe(g.sentence.replace("___", g.answer));
    }
  });
});

describe("układanie pytań", () => {
  it("pytania z listy zaczynają się od Is / Are i zgadzają z there is / are", () => {
    for (const q of ORDER_QS) {
      expect(q.endsWith("?"), q).toBe(true);
      expect(q).toMatch(/^(Is|Are) there /);
    }
  });

  it("klocki nigdy nie są od razu ułożone, a dobra kolejność jest rozpoznawana", () => {
    for (const q of ORDER_QS) {
      const tiles = orderTiles(q, seeded(2));
      expect(tiles.map((t) => t.text).sort()).toEqual(q.slice(0, -1).split(" ").sort());
      expect(isOrdered(q, tiles)).toBe(false);
      const sorted = [...tiles].sort((a, b) => a.id - b.id);
      expect(isOrdered(q, sorted)).toBe(true);
    }
    expect(orderRound(firstRng)).toHaveLength(6);
  });
});

describe("co jest w pokoju?", () => {
  it("odpowiedź zgadza się z pytaniem (is/are) i z tym, co widać na obrazku", () => {
    const rng = seeded(17);
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      const q = invQuestion(rng);
      expect(q.items).toHaveLength(4);
      expect(q.options).toHaveLength(4);
      expect(q.options).toContain(q.answer);
      const m = /^(Is there (a|an) (.+) in the room|Are there any (.+) in the room|Are there (two|three) (.+) in the room)\?$/.exec(q.question);
      expect(m, q.question).not.toBeNull();
      const verb = q.question.startsWith("Is") ? "is" : "are";
      expect(q.answer).toBe(q.truth ? `Yes, there ${verb}.` : `No, there ${verb === "is" ? "isn't" : "aren't"}.`);
      const count = (en: string, plural: string) => {
        const it = q.items.find((x) => x.stuff.en === en || x.stuff.plural === plural);
        return it?.count ?? 0;
      };
      if (m?.[3] !== undefined) {
        expect(count(m[3], m[3]) === 1, q.question).toBe(q.truth);
        expect(["a", "an"]).toContain(m[2]);
        expect(m[2]).toBe(STUFF.find((s) => s.en === m[3])?.a);
      }
      if (m?.[4] !== undefined) expect(count(m[4], m[4]) >= 2, q.question).toBe(q.truth);
      if (m?.[6] !== undefined) {
        const n = m[5] === "two" ? 2 : 3;
        expect(count(m[6], m[6]) === n, q.question).toBe(q.truth);
      }
      seen.add(`${verb}-${q.truth}`);
    }
    // wszystkie cztery rodzaje odpowiedzi się zdarzają
    expect(seen.size).toBe(4);
  });
});

describe("dialogi", () => {
  it("linijki w dialogu są różne, a role na przemian", () => {
    for (const d of DIALOGS) {
      expect(new Set(d.lines.map((l) => l.text)).size, d.id).toBe(d.lines.length);
      d.lines.forEach((l, i) => i > 0 && expect(l.who, `${d.id} ${i}`).not.toBe(d.lines[i - 1]?.who));
    }
  });

  it("do każdej kwestii są trzy opcje, z dobrą, z tego samego dialogu", () => {
    const rng = seeded(4);
    for (const d of DIALOGS) {
      d.lines.forEach((l, i) => {
        const opts = lineOptions(d, i, rng);
        expect(opts, `${d.id} ${i}`).toHaveLength(3);
        expect(opts).toContain(l.text);
        for (const o of opts) expect(d.lines.some((x) => x.text === o)).toBe(true);
      });
    }
  });

  it("dialog z Check yourself ma kolejność z książki (d, e, f, b, a, c)", () => {
    const d = DIALOGS.find((x) => x.id === "guest");
    expect(d?.lines.map((l) => l.text[0])).toEqual(["H", "T", "W", "N", "I", "O"]);
    expect(d?.lines[0]?.text).toBe("Hi! Please come in.");
    expect(d?.lines[4]?.text).toBe("It's in the garage. Let me show you.");
  });
});

describe("test Check yourself!", () => {
  const perfect = (items: readonly TestItem[]): Answer[] =>
    items.map((it) => (it.kind === "order" ? [...it.answer] : it.answer));

  it("21 zadań za 25 punktów: słownictwo 10, gramatyka 10, funkcje 5", () => {
    const items = buildTest(seeded(8));
    expect(items).toHaveLength(21);
    const r = scoreTest(items, perfect(items));
    expect(r).toEqual({ vocab: 10, grammar: 10, functions: 5, total: 25 });
    expect(r.total).toBe(TEST_MAX);
    expect(PART_MAX.vocab + PART_MAX.grammar + PART_MAX.functions).toBe(TEST_MAX);
    expect(scoreTest(items, [])).toEqual({ vocab: 0, grammar: 0, functions: 0, total: 0 });
  });

  it("litery: słowo z rysunku, rozsypane tak, żeby nie było od razu dobre", () => {
    for (let s = 1; s < 30; s++) {
      for (const it of buildTest(seeded(s))) {
        if (it.kind !== "letters") continue;
        expect(LETTER_WORDS).toContain(it.answer);
        expect(ART[it.art]).toBeDefined();
        expect([...it.letters].sort().join("")).toBe(it.answer.split("").sort().join(""));
        expect(it.letters.join("")).not.toBe(it.answer);
      }
    }
  });

  it("dialog: punkt za każdą linijkę na swoim miejscu", () => {
    const item = buildTest(seeded(1)).find((i) => i.kind === "order");
    if (item?.kind !== "order") throw new Error("brak zadania z dialogiem");
    expect(item.lines).toHaveLength(5);
    for (let seed = 1; seed < 80; seed++) {
      const o = buildTest(seeded(seed)).find((i) => i.kind === "order");
      if (o?.kind !== "order") throw new Error("brak zadania z dialogiem");
      expect(o.lines.join("|"), `seed ${seed}`).not.toBe(o.answer.join("|"));
    }
    expect(scoreItem(item, [...item.answer])).toBe(5);
    expect(scoreItem(item, [...item.answer].reverse())).toBeLessThan(5);
    // zamiana dwóch sąsiednich = dwa punkty mniej
    const swapped = [...item.answer];
    [swapped[0], swapped[1]] = [swapped[1] ?? "", swapped[0] ?? ""];
    expect(scoreItem(item, swapped)).toBe(3);
    expect(scoreItem(item, undefined)).toBe(0);
  });

  it("podpowiedź jak w książce: 0–10 Support, 20–25 Stretch, pomiędzy — powtórka", () => {
    expect([0, 10, 11, 19, 20, 25].map(adviceFor)).toEqual(["support", "support", "more", "more", "stretch", "stretch"]);
    expect(weakest({ vocab: 10, grammar: 4, functions: 5, total: 19 })).toBe("grammar");
    expect(weakest({ vocab: 3, grammar: 10, functions: 5, total: 18 })).toBe("vocab");
  });

  it("wynik testu: zapis ignoruje śmieci", () => {
    const store = memoryStore();
    expect(readCheck(store)).toEqual({ best: 0, runs: 0 });
    store.write(KEYS.check, { best: 19, runs: 3 });
    expect(readCheck(store)).toEqual({ best: 19, runs: 3 });
    store.write(KEYS.check, { best: 99, runs: -1 });
    expect(readCheck(store)).toEqual({ best: 25, runs: 0 });
    store.write(KEYS.check, "x");
    expect(readCheck(store)).toEqual({ best: 0, runs: 0 });
  });
});
