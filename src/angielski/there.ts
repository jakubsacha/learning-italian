/**
 * Logika bloku „There is / are": scena z przyimkiem, luki, układanie pytań,
 * „co jest w pokoju", dialogi i test w stylu „Check yourself!". Czyste funkcje —
 * losowość podawana z zewnątrz, więc wszystko da się przetestować.
 */

import { shuffle, type Rng } from "../domain/random.js";
import { sceneBody, type Prep } from "./art.js";
import {
  CONFUSE,
  DIALOGS,
  GAPS,
  LETTER_WORDS,
  NAME,
  ORDER_QS,
  PREPS,
  STUFF,
  THINGS,
  WHERE,
  WHY,
  isArticleKind,
  type Dialog,
  type GapKind,
  type GapSpec,
  type Stuff,
} from "./there-data.js";

const choose = <T>(items: readonly [T, ...T[]] | readonly T[], rng: Rng): T => {
  const i = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[i] as T;
};

const nameOf = (key: string): string => NAME[key] ?? key;

/* ---------- Gdzie jest? ---------- */

export type WhereQ = {
  readonly prep: Prep;
  /** Zawartość obrazka 160×104. */
  readonly svg: string;
  /** „The cat is ___ the sofa." */
  readonly sentence: string;
  readonly full: string;
  readonly options: readonly Prep[];
};

export function whereQuestion(prep: Prep, rng: Rng): WhereQ {
  const thing = choose(THINGS, rng);
  const spot = choose(WHERE[prep], rng);
  const [a, b] = typeof spot === "string" ? [spot, ""] : spot;
  const place = b === "" ? `the ${nameOf(a)}` : `the ${nameOf(a)} and the ${nameOf(b)}`;
  const sentence = `The ${thing.en} is ___ ${place}.`;
  return {
    prep,
    svg: sceneBody(prep, thing.emoji, a, b),
    sentence,
    full: sentence.replace("___", prep),
    options: shuffle([prep, ...CONFUSE[prep]], rng),
  };
}

/** Runda: każdy przyimek co najmniej raz, a ten sam nigdy dwa razy z rzędu. */
export function whereRound(rng: Rng, n = 10): WhereQ[] {
  const all = PREPS.map((p) => p.prep);
  const seq: Prep[] = [];
  while (seq.length < n) {
    for (const p of shuffle(all, rng)) {
      if (seq.length < n && p !== seq[seq.length - 1]) seq.push(p);
    }
  }
  return seq.map((p) => whereQuestion(p, rng));
}

/* ---------- Luki: is / are, a / an / any ---------- */

export type Gap = {
  readonly sentence: string;
  readonly options: readonly string[];
  readonly answer: string;
  readonly kind: GapKind;
  readonly why: string;
  readonly full: string;
};

const toGap = ([sentence, options, answer, kind]: GapSpec, rng: Rng): Gap => ({
  sentence,
  options: shuffle(options.split(","), rng),
  answer,
  kind,
  why: WHY[kind],
  full: sentence.replace("___", answer),
});

export type GapMix = "all" | "isare" | "article";

/** Runda luk; w trybie „all" po połowie z is/are i z a/an/any. */
export function gapRound(rng: Rng, mix: GapMix = "all", n = 10): Gap[] {
  const articles = GAPS.filter((g) => isArticleKind(g[3]));
  const isare = GAPS.filter((g) => !isArticleKind(g[3]));
  const pool =
    mix === "article"
      ? shuffle(articles, rng).slice(0, n)
      : mix === "isare"
        ? shuffle(isare, rng).slice(0, n)
        : shuffle([...shuffle(isare, rng).slice(0, Math.ceil(n / 2)), ...shuffle(articles, rng).slice(0, Math.floor(n / 2))], rng);
  return pool.map((g) => toGap(g, rng));
}

/* ---------- Układanie pytania ---------- */

export type OrderTile = { readonly id: number; readonly text: string };

/** Słowa pytania w losowej kolejności (nigdy od razu dobrej); „?" dopisuje się samo. */
export function orderTiles(question: string, rng: Rng): OrderTile[] {
  const words = question.slice(0, -1).split(" ");
  const tiles = words.map((text, id) => ({ id, text }));
  let out = shuffle(tiles, rng);
  for (let i = 0; i < 5 && out.every((t, k) => t.id === k); i++) out = shuffle(tiles, rng);
  return out;
}

export const isOrdered = (question: string, placed: readonly OrderTile[]): boolean =>
  `${placed.map((t) => t.text).join(" ")}?` === question;

export const orderRound = (rng: Rng, n = 6): string[] => shuffle(ORDER_QS, rng).slice(0, n);

/* ---------- Co jest w pokoju? ---------- */

export type Inv = { readonly stuff: Stuff; readonly count: number };

export type InvQ = {
  readonly items: readonly Inv[];
  readonly question: string;
  readonly truth: boolean;
  readonly answer: string;
  readonly options: readonly string[];
  /** Co faktycznie jest w pokoju — do wyjaśnienia po odpowiedzi. */
  readonly fact: string;
};

export const SHORT_ANSWERS: readonly string[] = ["Yes, there is.", "No, there isn't.", "Yes, there are.", "No, there aren't."];

const NUMBER = ["", "one", "two", "three"] as const;

const factOf = (s: Stuff, count: number): string =>
  count === 0
    ? `There aren't any ${s.plural}.`
    : count === 1
      ? `There's just one ${s.en}.`
      : `There are ${NUMBER[count] ?? count} ${s.plural}.`;

export function invQuestion(rng: Rng): InvQ {
  const four = shuffle(STUFF, rng).slice(0, 4);
  // Zawsze jedna rzecz pojedyncza i jedna w liczbie mnogiej — jest o co pytać.
  const counts = shuffle([1, rng() < 0.5 ? 2 : 3, 1 + Math.floor(rng() * 3), 1 + Math.floor(rng() * 3)], rng);
  const items = four.map((stuff, i) => ({ stuff, count: counts[i] ?? 1 }));
  const absent = shuffle(STUFF.filter((s) => !four.includes(s)), rng)[0] ?? STUFF[0] as Stuff;
  const single = items.filter((i) => i.count === 1);
  const many = items.filter((i) => i.count >= 2);
  const r = rng();

  let question: string;
  let truth: boolean;
  let verb: "is" | "are";
  let fact: string;
  if (r < 0.25) {
    const it = choose(single, rng);
    question = `Is there ${it.stuff.a} ${it.stuff.en} in the room?`;
    truth = true;
    verb = "is";
    fact = `There's ${it.stuff.a} ${it.stuff.en}.`;
  } else if (r < 0.45) {
    question = `Is there ${absent.a} ${absent.en} in the room?`;
    truth = false;
    verb = "is";
    fact = `There isn't ${absent.a} ${absent.en}.`;
  } else if (r < 0.6) {
    question = `Are there any ${absent.plural} in the room?`;
    truth = false;
    verb = "are";
    fact = factOf(absent, 0);
  } else if (r < 0.8) {
    const it = choose(many, rng);
    question = `Are there any ${it.stuff.plural} in the room?`;
    truth = true;
    verb = "are";
    fact = factOf(it.stuff, it.count);
  } else {
    const it = choose(items, rng);
    const n = rng() < 0.5 ? 2 : 3;
    question = `Are there ${NUMBER[n]} ${it.stuff.plural} in the room?`;
    truth = it.count === n;
    verb = "are";
    fact = factOf(it.stuff, it.count);
  }
  const answer = truth ? `Yes, there ${verb}.` : `No, there ${verb === "is" ? "isn't" : "aren't"}.`;
  return { items, question, truth, answer, options: shuffle(SHORT_ANSWERS, rng), fact };
}

/* ---------- Dialogi ---------- */

/** Trzy linijki do wyboru dla danej kwestii: dobra i dwie inne z tego samego dialogu. */
export function lineOptions(d: Dialog, index: number, rng: Rng, n = 3): string[] {
  const line = d.lines[index];
  if (line === undefined) return [];
  const rest = d.lines.filter((l, i) => i !== index && l.text !== line.text);
  const sameRole = shuffle(rest.filter((l) => l.who === line.who), rng);
  const others = shuffle(rest.filter((l) => l.who !== line.who), rng);
  return shuffle([line.text, ...[...sameRole, ...others].slice(0, n - 1).map((l) => l.text)], rng);
}

/* ---------- Test w stylu „Check yourself!" ---------- */

export type Part = "vocab" | "grammar" | "functions";

export const PART_MAX: Readonly<Record<Part, number>> = { vocab: 10, grammar: 10, functions: 5 };
export const PART_LABEL: Readonly<Record<Part, string>> = {
  vocab: "Słownictwo",
  grammar: "Gramatyka",
  functions: "Funkcje",
};
export const TEST_MAX = 25;

export type TestItem =
  | {
      readonly kind: "letters";
      readonly part: "vocab";
      readonly art: string;
      readonly answer: string;
      readonly letters: readonly string[];
    }
  | {
      readonly kind: "choice";
      readonly part: "vocab" | "grammar";
      readonly svg: string;
      readonly sentence: string;
      readonly options: readonly string[];
      readonly answer: string;
    }
  | {
      readonly kind: "order";
      readonly part: "functions";
      readonly first: string;
      readonly lines: readonly string[];
      readonly answer: readonly string[];
    };

/** Odpowiedź w teście: litery słowa, wybrana opcja albo linijki dialogu w kolejności. */
export type Answer = string | readonly string[] | undefined;

export function buildTest(rng: Rng): TestItem[] {
  const letters: TestItem[] = shuffle(LETTER_WORDS, rng)
    .slice(0, 5)
    .map((word) => {
      const chars = word.split("");
      let mixed = shuffle(chars, rng);
      for (let i = 0; i < 5 && mixed.join("") === word; i++) mixed = shuffle(chars, rng);
      return { kind: "letters" as const, part: "vocab" as const, art: word, answer: word, letters: mixed };
    });

  const where: TestItem[] = shuffle(PREPS.map((p) => p.prep), rng)
    .slice(0, 5)
    .map((prep) => {
      const q = whereQuestion(prep, rng);
      return {
        kind: "choice" as const,
        part: "vocab" as const,
        svg: q.svg,
        sentence: q.sentence,
        options: q.options,
        answer: prep,
      };
    });

  const gaps = gapRound(rng, "all", 10).map((g) => ({
    kind: "choice" as const,
    part: "grammar" as const,
    svg: "",
    sentence: g.sentence,
    options: g.options,
    answer: g.answer,
  }));

  const six = DIALOGS.filter((d) => d.lines.length === 6);
  const dialog = choose(six, rng);
  const [first, ...rest] = dialog.lines.map((l) => l.text);
  const answer = rest;
  // Linijki nigdy od razu we właściwej kolejności.
  let lines = shuffle(answer, rng);
  for (let i = 0; i < 8 && lines.every((l, k) => l === answer[k]); i++) lines = shuffle(answer, rng);
  const order: TestItem = {
    kind: "order",
    part: "functions",
    first: first ?? "",
    lines,
    answer,
  };

  return [...letters, ...where, ...gaps, order];
}

/** Punkty za jedno zadanie: litery i wybór po 1, dialog — po punkcie za każdą linijkę na swoim miejscu. */
export function scoreItem(item: TestItem, answer: Answer): number {
  if (answer === undefined) return 0;
  if (item.kind === "order") {
    if (typeof answer === "string") return 0;
    return item.answer.reduce((sum, line, i) => sum + (answer[i] === line ? 1 : 0), 0);
  }
  return typeof answer === "string" && answer.toLowerCase() === item.answer.toLowerCase() ? 1 : 0;
}

export type TestResult = Readonly<Record<Part, number>> & { readonly total: number };

export function scoreTest(items: readonly TestItem[], answers: readonly Answer[]): TestResult {
  const sum: Record<Part, number> = { vocab: 0, grammar: 0, functions: 0 };
  items.forEach((item, i) => {
    sum[item.part] += scoreItem(item, answers[i]);
  });
  return { ...sum, total: sum.vocab + sum.grammar + sum.functions };
}

/** Podpowiedź jak w książce: 0–10 → Support, 20–25 → Stretch, pomiędzy — jeszcze raz słabszą część. */
export type Advice = "support" | "more" | "stretch";

export const adviceFor = (total: number): Advice => (total <= 10 ? "support" : total >= 20 ? "stretch" : "more");

/** Najsłabsza część testu (względem maksimum), do podpowiedzi „co powtórzyć". */
export function weakest(result: TestResult): Part {
  const parts: Part[] = ["vocab", "grammar", "functions"];
  return parts.reduce((worst, p) => (result[p] / PART_MAX[p] < result[worst] / PART_MAX[worst] ? p : worst), "vocab" as Part);
}
