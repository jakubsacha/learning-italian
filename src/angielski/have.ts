/**
 * „Be czy have got?" — osobny blok z dwoma etapami. Najpierw odróżnianie i odmiana
 * (twierdzenia), potem przeczenia, pytania i krótkie odpowiedzi, wymieszane z BE.
 * Typowy błąd po polsku myślącego dziecka: „on ma" → „he is". Dlatego zła odpowiedź
 * z zamienionym czasownikiem dostaje dosłowne tłumaczenie („He is a dog" = „On jest psem 🐶").
 */

import { shuffle, type Rng } from "../domain/random.js";

export type Verb = "be" | "have";
export type Person = "I" | "you" | "he" | "she" | "it" | "we" | "they";

type Subject = {
  readonly en: string;
  readonly pl: string;
  /** Forma w środku zdania: „Czy on ma…?", „Has the dog got…?". */
  readonly plIn: string;
  readonly enIn: string;
  readonly p: Person;
  /** Nadaje się do pytań (bez „my mum", „I"). */
  readonly ask: boolean;
  /** Dorosły — nie pytamy, czy ma 10 lat. */
  readonly adult: boolean;
};

const s = (en: string, pl: string, p: Person, ask: boolean, adult = false, enIn = en.toLowerCase(), plIn = pl.toLowerCase()): Subject => ({
  en,
  pl,
  enIn,
  plIn,
  p,
  ask,
  adult,
});

export const SUBJECTS: readonly Subject[] = [
  s("I", "Ja", "I", false, false, "I"),
  s("You", "Ty", "you", true),
  s("He", "On", "he", true),
  s("She", "Ona", "she", true),
  s("We", "My", "we", true),
  s("They", "Oni", "they", true),
  s("My mum", "Moja mama", "she", false, true),
  s("My parents", "Moi rodzice", "they", false, true),
  s("Tom", "Tom", "he", true, false, "Tom", "Tom"),
  s("Anna", "Ania", "she", true, false, "Anna", "Ania"),
  s("The dog", "Pies", "it", true, false, "the dog", "pies"),
];

const PL_BE: Readonly<Record<Person, string>> = { I: "jestem", you: "jesteś", he: "jest", she: "jest", it: "jest", we: "jesteśmy", they: "są" };
const PL_HAVE: Readonly<Record<Person, string>> = { I: "mam", you: "masz", he: "ma", she: "ma", it: "ma", we: "mamy", they: "mają" };

/** Co się „jest" — miejsca, pochodzenie i wiek (po polsku wiek się „ma"!). */
type BePred = { readonly en: string; readonly pl: string; readonly age: boolean };
export const BE_PREDS: readonly BePred[] = [
  { en: "at home", pl: "w domu", age: false },
  { en: "at school", pl: "w szkole", age: false },
  { en: "in the garden", pl: "w ogrodzie", age: false },
  { en: "in the kitchen", pl: "w kuchni", age: false },
  { en: "in the park", pl: "w parku", age: false },
  { en: "from Poland", pl: "z Polski", age: false },
  { en: "ten years old", pl: "10 lat", age: true },
  { en: "eleven years old", pl: "11 lat", age: true },
  { en: "nine years old", pl: "9 lat", age: true },
];

/** Co się „ma" — z polskimi przypadkami: ma psa / nie ma roweru / jest psem. */
type Thing = {
  readonly en: string;
  readonly acc: string;
  readonly gen: string;
  readonly inst: string;
  readonly emoji: string;
  /** Pies też może to mieć. */
  readonly pet: boolean;
};
export const THINGS: readonly Thing[] = [
  { en: "a dog", acc: "psa", gen: "psa", inst: "psem", emoji: "🐶", pet: false },
  { en: "a cat", acc: "kota", gen: "kota", inst: "kotem", emoji: "🐱", pet: false },
  { en: "a bike", acc: "rower", gen: "roweru", inst: "rowerem", emoji: "🚲", pet: false },
  { en: "a sister", acc: "siostrę", gen: "siostry", inst: "siostrą", emoji: "👧", pet: false },
  { en: "a brother", acc: "brata", gen: "brata", inst: "bratem", emoji: "👦", pet: false },
  { en: "a new phone", acc: "nowy telefon", gen: "nowego telefonu", inst: "nowym telefonem", emoji: "📱", pet: false },
  { en: "two rabbits", acc: "dwa króliki", gen: "dwóch królików", inst: "dwoma królikami", emoji: "🐰", pet: false },
  { en: "a big garden", acc: "duży ogród", gen: "dużego ogrodu", inst: "dużym ogrodem", emoji: "🌳", pet: false },
  { en: "blue eyes", acc: "niebieskie oczy", gen: "niebieskich oczu", inst: "niebieskimi oczami", emoji: "👀", pet: true },
  { en: "long hair", acc: "długie włosy", gen: "długich włosów", inst: "długimi włosami", emoji: "💇", pet: true },
  { en: "a ball", acc: "piłkę", gen: "piłki", inst: "piłką", emoji: "⚽", pet: true },
];

/* ---------- Formy ---------- */

export const beForm = (p: Person): "am" | "is" | "are" => (p === "I" ? "am" : p === "he" || p === "she" || p === "it" ? "is" : "are");
export const haveForm = (p: Person): "have" | "has" => (p === "he" || p === "she" || p === "it" ? "has" : "have");

const beNeg = (p: Person): string => (p === "I" ? "'m not" : beForm(p) === "is" ? "isn't" : "aren't");
const cap = (t: string): string => (t === "" ? t : (t[0]?.toUpperCase() ?? "") + t.slice(1));

/** Kto odpowiada: na „you" — „I", na „Tom" — „he". */
export const replyOf = (p: Person): Person => (p === "you" ? "I" : p === "I" ? "you" : p);

const pronoun = (p: Person): string => p;

export const FORMS = ["am", "is", "are", "have got", "has got"] as const;

/** Etykieta osoby do wyjaśnień: „he / she / it". */
const personLabel = (p: Person): string =>
  p === "he" || p === "she" || p === "it" ? "he / she / it (i imiona)" : p === "I" ? "I" : "you / we / they";

/* ---------- Jedno zdanie: podmiot + be albo have got ---------- */

export type Item =
  | { readonly verb: "be"; readonly subj: Subject; readonly pred: BePred }
  | { readonly verb: "have"; readonly subj: Subject; readonly thing: Thing };

const pick = <T>(items: readonly T[], rng: Rng): T => items[Math.min(items.length - 1, Math.floor(rng() * items.length))] as T;

export function makeItem(rng: Rng, verb: Verb, opts: { ask?: boolean; age?: boolean | null } = {}): Item {
  const subjects = SUBJECTS.filter((x) => opts.ask !== true || x.ask);
  if (verb === "be") {
    const wantAge = opts.age ?? rng() < 0.3;
    const pool = wantAge ? subjects.filter((x) => !x.adult) : subjects;
    const subj = pick(pool, rng);
    const pred = pick(BE_PREDS.filter((b) => b.age === wantAge), rng);
    return { verb, subj, pred };
  }
  const subj = pick(subjects, rng);
  const thing = pick(THINGS.filter((t) => subj.p !== "it" || t.pet), rng);
  return { verb, subj, thing };
}

const rest = (it: Item): string => (it.verb === "be" ? it.pred.en : it.thing.en);

/** Polskie zdanie: twierdzenie, przeczenie albo pytanie. */
export function polish(it: Item, mode: "aff" | "neg" | "ask"): string {
  const { subj } = it;
  const p = subj.p;
  // Wiek po polsku się „ma", choć po angielsku się „jest".
  const verbPl = it.verb === "have" || it.pred.age ? PL_HAVE[p] : PL_BE[p];
  const obj = it.verb === "be" ? it.pred.pl : mode === "neg" ? it.thing.gen : it.thing.acc;
  if (mode === "ask") return `Czy ${subj.plIn} ${verbPl} ${obj}?`;
  return `${subj.pl} ${mode === "neg" ? "nie " : ""}${verbPl} ${obj}.`;
}

export function english(it: Item, mode: "aff" | "neg" | "ask"): string {
  const p = it.subj.p;
  if (it.verb === "be") {
    if (mode === "ask") return `${cap(beForm(p))} ${it.subj.enIn} ${it.pred.en}?`;
    if (mode === "neg") return p === "I" ? `I'm not ${it.pred.en}.` : `${it.subj.en} ${beNeg(p)} ${it.pred.en}.`;
    return `${it.subj.en} ${beForm(p)} ${it.pred.en}.`;
  }
  if (mode === "ask") return `${cap(haveForm(p))} ${it.subj.enIn} got ${it.thing.en}?`;
  if (mode === "neg") return `${it.subj.en} ${haveForm(p)}n't got ${it.thing.en}.`;
  return `${it.subj.en} ${haveForm(p)} got ${it.thing.en}.`;
}

/** Słowa czasownika w zdaniu — do pokolorowania (niebieskie BE, pomarańczowe HAVE GOT). */
export const VERB_WORDS = new Set(["am", "is", "are", "Am", "Is", "Are", "isn't", "aren't", "I'm", "'m", "not", "have", "has", "Have", "Has", "haven't", "hasn't", "got"]);

/* ---------- Pytania ćwiczeń ---------- */

export type HTile = { readonly id: number; readonly text: string; readonly role: "verb" | "subj" | "got" | "rest" | "decoy" };

export type HaveQ = {
  readonly kind: "choice" | "tiles";
  readonly verb: Verb;
  /** Główna linijka: polskie zdanie albo angielskie z luką. */
  readonly prompt: string;
  readonly lang: "pl" | "en";
  /** Druga linijka (tłumaczenie, podpowiedź) albo "". */
  readonly sub: string;
  /** W „Odmianie" pokazujemy, o który czasownik chodzi. */
  readonly tag: Verb | null;
  /** W krótkich odpowiedziach: ✅ czy ❌. */
  readonly truth: boolean | null;
  readonly options: readonly string[];
  readonly tiles: readonly HTile[];
  readonly answer: string;
  /** Pełne angielskie zdanie do pokazania i przeczytania po odpowiedzi. */
  readonly full: string;
  readonly explain: string;
  /** Dlaczego nie — dla konkretnej złej odpowiedzi. */
  readonly notes: Readonly<Record<string, string>>;
};

const base = (verb: Verb): Omit<HaveQ, "prompt" | "lang" | "options" | "answer" | "full" | "explain" | "notes" | "kind"> => ({
  verb,
  sub: "",
  tag: null,
  truth: null,
  tiles: [],
});

function explainAff(it: Item): string {
  const p = it.subj.p;
  if (it.verb === "have") return `🎒 MIEĆ = have got. Przy ${personLabel(p)}: ${haveForm(p)} got.`;
  if (it.pred.age) return `📏 Wiek po angielsku to BE: ${beForm(p)} ${it.pred.en} — choć po polsku „ma ${it.pred.pl}”!`;
  return `📏 BYĆ = be (gdzie ktoś jest, skąd jest). Przy ${personLabel(p)}: ${beForm(p)}.`;
}

/** Dosłowne znaczenie zdania z zamienionym czasownikiem — żeby było widać, czemu źle. */
function swapNote(it: Item, neg = false): string {
  const p = it.subj.p;
  if (it.verb === "have") {
    return `To znaczy: „${it.subj.pl} ${neg ? "nie " : ""}${PL_BE[p]} ${it.thing.inst}” ${it.thing.emoji}😹 — z BE ktoś czymś JEST. Żeby MIEĆ, mówimy have got.`;
  }
  if (it.pred.age) return "Wieku po angielsku się nie „ma” — mówimy BE: I am ten years old.";
  return `„${it.pred.en}” się nie posiada 🙂 — gdzie ktoś jest albo skąd jest, mówimy z BE.`;
}

const otherBe = (f: string): string => (f === "is" ? "are" : "is");
const otherHave = (f: string): string => (f === "has" ? "have" : "has");

/** 1. Odmiana: podmiot + wiadomy czasownik → forma. */
function qForms(rng: Rng): HaveQ {
  const verb: Verb = rng() < 0.5 ? "be" : "have";
  const it = makeItem(rng, verb, { age: false });
  const p = it.subj.p;
  const answer = verb === "be" ? beForm(p) : `${haveForm(p)} got`;
  const notes: Record<string, string> = {};
  for (const f of FORMS) {
    if (f === answer) continue;
    const sameVerb = verb === "be" ? !f.includes("got") : f.includes("got");
    notes[f] = sameVerb
      ? `Przy ${personLabel(p)} mówimy „${answer}”.`
      : verb === "be"
        ? "Tu chodzi o BYĆ (jest / są / jestem) — have got znaczy MIEĆ."
        : "Tu chodzi o MIEĆ (ma / mają / mam) — am / is / are znaczy BYĆ.";
  }
  return {
    ...base(verb),
    kind: "choice",
    tag: verb,
    prompt: `${it.subj.en} ___ ${rest(it)}.`,
    lang: "en",
    sub: polish(it, "aff"),
    options: FORMS,
    answer,
    full: english(it, "aff"),
    explain: explainAff(it),
    notes,
  };
}

/** 2. Być czy mieć: polskie zdanie → które angielskie. */
function qPolEn(rng: Rng): HaveQ {
  const verb: Verb = rng() < 0.5 ? "be" : "have";
  const it = makeItem(rng, verb, { age: verb === "be" ? rng() < 0.35 : null });
  const p = it.subj.p;
  const S = it.subj.en;
  const correct = english(it, "aff");
  let swap: string;
  let form: string;
  let mixed: string;
  if (it.verb === "have") {
    swap = `${S} ${beForm(p)} ${it.thing.en}.`;
    form = `${S} ${otherHave(haveForm(p))} got ${it.thing.en}.`;
    mixed = `${S} ${beForm(p)} got ${it.thing.en}.`;
  } else {
    swap = `${S} ${haveForm(p)} got ${it.pred.en}.`;
    form = `${S} ${p === "I" ? "is" : otherBe(beForm(p))} ${it.pred.en}.`;
    mixed = `${S} ${otherHave(haveForm(p))} got ${it.pred.en}.`;
  }
  return {
    ...base(verb),
    kind: "choice",
    prompt: polish(it, "aff"),
    lang: "pl",
    options: shuffle([correct, swap, form, mixed], rng),
    answer: correct,
    full: correct,
    explain: explainAff(it),
    notes: {
      [swap]: swapNote(it),
      [form]: `Dobry czasownik, ale zła forma: przy ${personLabel(p)} — ${it.verb === "be" ? beForm(p) : `${haveForm(p)} got`}.`,
      [mixed]:
        it.verb === "have"
          ? "„is / are” i „got” nie idą razem: albo has / have got (ma), albo is / are (jest)."
          : swapNote(it),
    },
  };
}

/** 3. Uzupełnij: angielskie zdanie z luką i polskie tłumaczenie → forma. Z pułapką wieku. */
function qGap(rng: Rng): HaveQ {
  const verb: Verb = rng() < 0.5 ? "be" : "have";
  const it = makeItem(rng, verb, { age: verb === "be" ? rng() < 0.4 : null });
  const p = it.subj.p;
  const answer = verb === "be" ? beForm(p) : `${haveForm(p)} got`;
  const notes: Record<string, string> = {};
  for (const f of FORMS) {
    if (f === answer) continue;
    const sameVerb = verb === "be" ? !f.includes("got") : f.includes("got");
    notes[f] = sameVerb ? `Przy ${personLabel(p)} mówimy „${answer}”.` : swapNote(it);
  }
  return {
    ...base(verb),
    kind: "choice",
    prompt: `${it.subj.en} ___ ${rest(it)}.`,
    lang: "en",
    sub: polish(it, "aff"),
    options: FORMS,
    answer,
    full: english(it, "aff"),
    explain: explainAff(it),
    notes,
  };
}

/** 4. Przeczenia: polskie zdanie z „nie" → które angielskie. */
function qNeg(rng: Rng): HaveQ {
  const verb: Verb = rng() < 0.5 ? "be" : "have";
  const it = makeItem(rng, verb, { age: verb === "be" ? rng() < 0.3 : null });
  const p = it.subj.p;
  const S = it.subj.en;
  const correct = english(it, "neg");
  let swap: string;
  let form: string;
  let mixed: string;
  if (it.verb === "have") {
    swap = p === "I" ? `I'm not ${it.thing.en}.` : `${S} ${beNeg(p)} ${it.thing.en}.`;
    form = `${S} ${otherHave(haveForm(p))}n't got ${it.thing.en}.`;
    mixed = p === "I" ? `I'm not got ${it.thing.en}.` : `${S} ${beNeg(p)} got ${it.thing.en}.`;
  } else {
    swap = `${S} ${haveForm(p)}n't got ${it.pred.en}.`;
    form = p === "I" ? `I isn't ${it.pred.en}.` : `${S} ${beForm(p) === "is" ? "aren't" : "isn't"} ${it.pred.en}.`;
    mixed = `${S} not ${beForm(p)} ${it.pred.en}.`;
  }
  return {
    ...base(verb),
    kind: "choice",
    prompt: polish(it, "neg"),
    lang: "pl",
    options: shuffle([correct, swap, form, mixed], rng),
    answer: correct,
    full: correct,
    explain:
      it.verb === "have"
        ? `🎒 Nie mieć = haven't got / hasn't got. Przy ${personLabel(p)}: ${haveForm(p)}n't got.`
        : `📏 Nie być = BE + not: I'm not, he isn't, they aren't.${it.pred.age ? " Wiek to wciąż BE!" : ""}`,
    notes: {
      [swap]: swapNote(it, true),
      [form]: `Dobry czasownik, zła forma: przy ${personLabel(p)} — ${it.verb === "be" ? (p === "I" ? "I'm not" : beNeg(p)) : `${haveForm(p)}n't got`}.`,
      [mixed]:
        it.verb === "have"
          ? "„isn't / aren't” i „got” nie idą razem: hasn't got / haven't got."
          : "„not” stoi PO czasowniku: isn't = is not, aren't = are not.",
    },
  };
}

/** 5. Pytania: polskie pytanie → ułóż z klocków (czasownik na początek). */
function qAsk(rng: Rng): HaveQ {
  const verb: Verb = rng() < 0.5 ? "be" : "have";
  const it = makeItem(rng, verb, { ask: true, age: verb === "be" ? rng() < 0.3 : null });
  const p = it.subj.p;
  const words: HTile[] =
    it.verb === "be"
      ? [
          { id: 0, text: cap(beForm(p)), role: "verb" },
          { id: 1, text: it.subj.enIn, role: "subj" },
          { id: 2, text: it.pred.en, role: "rest" },
          { id: 3, text: cap(haveForm(p)), role: "decoy" },
        ]
      : [
          { id: 0, text: cap(haveForm(p)), role: "verb" },
          { id: 1, text: it.subj.enIn, role: "subj" },
          { id: 2, text: "got", role: "got" },
          { id: 3, text: it.thing.en, role: "rest" },
          { id: 4, text: cap(beForm(p)), role: "decoy" },
        ];
  const full = english(it, "ask");
  return {
    ...base(verb),
    kind: "tiles",
    prompt: polish(it, "ask"),
    lang: "pl",
    options: [],
    tiles: shuffle(words, rng),
    answer: full,
    full,
    explain:
      it.verb === "have"
        ? `🎒 Pytanie z have got: ${cap(haveForm(p))} + kto + got + co? Jeden klocek był zbędny: „${cap(beForm(p))}”.`
        : `📏 Pytanie z BE: ${cap(beForm(p))} + kto + reszta? Jeden klocek był zbędny: „${cap(haveForm(p))}”.`,
    notes: {},
  };
}

/** Ułożone klocki jako zdanie — z „?" na końcu, gdy użyto wszystkich potrzebnych. */
export const tilesSentence = (placed: readonly HTile[], needed: number): string =>
  placed.length === 0 ? "" : `${placed.map((t) => t.text).join(" ")}${placed.length === needed ? "?" : ""}`;

/** Ile klocków potrzeba (bez zbędnego). */
export const neededTiles = (q: HaveQ): number => q.tiles.filter((t) => t.role !== "decoy").length;

export const tilesCorrect = (q: HaveQ, placed: readonly HTile[]): boolean =>
  tilesSentence(placed, neededTiles(q)) === q.answer;

/** 6. Krótkie odpowiedzi: pytanie + ✅/❌ → odpowiedź. */
function qShort(rng: Rng): HaveQ {
  const verb: Verb = rng() < 0.5 ? "be" : "have";
  const it = makeItem(rng, verb, { ask: true, age: verb === "be" ? rng() < 0.3 : null });
  const truth = rng() < 0.5;
  const r = replyOf(it.subj.p);
  const R = pronoun(r);
  const be = beForm(r);
  const have = haveForm(r);
  const beYes = `Yes, ${R} ${be}.`;
  const beNo = r === "I" ? "No, I'm not." : `No, ${R} ${beNeg(r)}.`;
  const haveYes = `Yes, ${R} ${have}.`;
  const haveNo = `No, ${R} ${have}n't.`;
  const correct = verb === "be" ? (truth ? beYes : beNo) : truth ? haveYes : haveNo;
  const otherVerb = verb === "be" ? (truth ? haveYes : haveNo) : truth ? beYes : beNo;
  const opposite = verb === "be" ? (truth ? beNo : beYes) : truth ? haveNo : haveYes;
  const trap =
    verb === "have"
      ? truth
        ? `Yes, ${R} ${have} got.`
        : `No, ${R} ${have}n't got.`
      : truth
        ? `Yes, ${r === "I" ? "I'm" : `${R}'${be === "is" ? "s" : "re"}`}.`
        : `No, ${R} not.`;
  const question = english(it, "ask");
  return {
    ...base(verb),
    kind: "choice",
    prompt: question,
    lang: "en",
    sub: polish(it, "ask"),
    truth,
    options: shuffle([correct, otherVerb, opposite, trap], rng),
    answer: correct,
    full: `${question} ${correct}`,
    explain:
      verb === "have"
        ? `🎒 Na ${cap(haveForm(it.subj.p))}…? odpowiadamy has / have: ${haveYes} / ${haveNo}`
        : `📏 Na ${cap(beForm(it.subj.p))}…? odpowiadamy BE: ${beYes} / ${beNo}`,
    notes: {
      [otherVerb]: `Pytanie zaczyna się od „${question.split(" ")[0]}”, więc odpowiadamy tym samym czasownikiem.`,
      [opposite]: truth ? "✅ znaczy „tak” — odpowiedź zaczyna się od Yes." : "❌ znaczy „nie” — odpowiedź zaczyna się od No.",
      [trap]:
        verb === "have"
          ? "W krótkiej odpowiedzi nie ma „got”: Yes, she has. / No, she hasn't."
          : truth
            ? "Na „Yes” nie skracamy: Yes, I am. / Yes, she is."
            : "„not” łączy się z czasownikiem: No, she isn't. / No, I'm not.",
    },
  };
}

/* ---------- Ćwiczenia i etapy ---------- */

export type ExId = "forms" | "polen" | "gap" | "neg" | "ask" | "short" | "mix";

export type Exercise = {
  readonly id: ExId;
  readonly stage: 1 | 2;
  readonly icon: string;
  readonly title: string;
  readonly desc: string;
  readonly size: number;
  /** Ile dobrych odpowiedzi trzeba, żeby runda się liczyła. */
  readonly pass: number;
};

export const EXERCISES: readonly Exercise[] = [
  { id: "forms", stage: 1, icon: "🔤", title: "Odmiana", desc: "am / is / are czy have got / has got?", size: 10, pass: 9 },
  { id: "polen", stage: 1, icon: "🔀", title: "Jest czy ma?", desc: "Polskie zdanie → wybierz angielskie", size: 10, pass: 9 },
  { id: "gap", stage: 1, icon: "✏️", title: "Uzupełnij", desc: "Wstaw czasownik — uwaga na wiek!", size: 10, pass: 9 },
  { id: "neg", stage: 2, icon: "🚫", title: "Przeczenia", desc: "isn't / aren't czy hasn't / haven't got?", size: 10, pass: 9 },
  { id: "ask", stage: 2, icon: "❓", title: "Pytania", desc: "Ułóż pytanie z klocków", size: 8, pass: 7 },
  { id: "short", stage: 2, icon: "💬", title: "Krótkie odpowiedzi", desc: "Yes, she is. / No, he hasn't.", size: 10, pass: 9 },
  { id: "mix", stage: 2, icon: "🎯", title: "Mieszanka", desc: "Wszystko naraz — sprawdzian", size: 12, pass: 11 },
];

export const exercise = (id: ExId): Exercise => EXERCISES.find((e) => e.id === id) ?? (EXERCISES[0] as Exercise);

const MAKERS: Readonly<Record<Exclude<ExId, "mix">, (rng: Rng) => HaveQ>> = {
  forms: qForms,
  polen: qPolEn,
  gap: qGap,
  neg: qNeg,
  ask: qAsk,
  short: qShort,
};

/** Mieszanka: twierdzenia, przeczenia, pytania i krótkie odpowiedzi — z BE i z have got. */
const MIX: readonly Exclude<ExId, "mix">[] = ["polen", "gap", "neg", "neg", "ask", "short", "short"];

export function makeQuestion(id: ExId, rng: Rng): HaveQ {
  const kind = id === "mix" ? pick(MIX, rng) : id;
  return MAKERS[kind](rng);
}

/** Runda: tyle pytań, ile ma ćwiczenie, bez powtórek tego samego zdania; pół na pół BE i have got. */
export function makeRound(id: ExId, rng: Rng): HaveQ[] {
  const size = exercise(id).size;
  const out: HaveQ[] = [];
  const seen = new Set<string>();
  for (let tries = 0; out.length < size && tries < size * 30; tries++) {
    const q = makeQuestion(id, rng);
    if (seen.has(q.full)) continue;
    // równowaga: żaden czasownik nie dostaje więcej niż połowy (zaokrąglonej w górę)
    if (out.filter((x) => x.verb === q.verb).length >= Math.ceil(size / 2)) continue;
    seen.add(q.full);
    out.push(q);
  }
  return out;
}

/* ---------- Postęp i odblokowanie ---------- */

/** Ile zaliczonych rund (np. 9 z 10) potrzeba, żeby ćwiczenie było opanowane. */
export const MASTER_PASSES = 2;

export type HaveProgress = {
  readonly passes: Readonly<Record<ExId, number>>;
  readonly best: Readonly<Record<ExId, number>>;
  /** Rodzic odblokował Etap 2 ręcznie. */
  readonly unlocked: boolean;
};

export const EMPTY_PROGRESS: HaveProgress = {
  passes: { forms: 0, polen: 0, gap: 0, neg: 0, ask: 0, short: 0, mix: 0 },
  best: { forms: 0, polen: 0, gap: 0, neg: 0, ask: 0, short: 0, mix: 0 },
  unlocked: false,
};

export const mastered = (p: HaveProgress, id: ExId): boolean => p.passes[id] >= MASTER_PASSES;

export const stageMastered = (p: HaveProgress, stage: 1 | 2): number =>
  EXERCISES.filter((e) => e.stage === stage && mastered(p, e.id)).length;

export const stageSize = (stage: 1 | 2): number => EXERCISES.filter((e) => e.stage === stage).length;

export const stage2Open = (p: HaveProgress): boolean => p.unlocked || stageMastered(p, 1) === stageSize(1);

export const allDone = (p: HaveProgress): boolean => stageMastered(p, 1) === stageSize(1) && stageMastered(p, 2) === stageSize(2);

/** Zapisuje wynik rundy: najlepszy wynik i — jeśli zaliczona — kolejne zaliczenie. */
export function afterRound(p: HaveProgress, id: ExId, right: number): HaveProgress {
  const passed = right >= exercise(id).pass;
  return {
    ...p,
    best: { ...p.best, [id]: Math.max(p.best[id], right) },
    passes: { ...p.passes, [id]: p.passes[id] + (passed ? 1 : 0) },
  };
}
