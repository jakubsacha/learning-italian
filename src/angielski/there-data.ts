/**
 * Materiał bloku „There is / are" (koniec Unitu 3): przyimki z obrazkami,
 * pytania i odpowiedzi z there is/are, a / an / any oraz dialogi z gościem w domu.
 * Zdania wzorowane na ćwiczeniach „Check yourself!" i „Practise More".
 * Moduł celowo bez importów wartości — korzysta z niego też skrypt do druku.
 */

import type { Prep } from "./art.js";

export const PREPS: readonly { readonly prep: Prep; readonly pl: string }[] = [
  { prep: "in", pl: "w" },
  { prep: "on", pl: "na" },
  { prep: "under", pl: "pod" },
  { prep: "behind", pl: "za" },
  { prep: "in front of", pl: "przed" },
  { prep: "next to", pl: "obok" },
  { prep: "between", pl: "między" },
];

export const THINGS: readonly { readonly en: string; readonly emoji: string }[] = [
  { en: "mouse", emoji: "🐭" },
  { en: "cat", emoji: "🐱" },
  { en: "ball", emoji: "⚽" },
  { en: "bag", emoji: "🎒" },
  { en: "book", emoji: "📕" },
  { en: "teddy bear", emoji: "🧸" },
  { en: "laptop", emoji: "💻" },
];

/** Nazwa po angielsku, gdy różni się od klucza rysunku. */
export const NAME: Readonly<Record<string, string>> = { tv: "TV", livingroom: "living room" };

/** Co z czym zestawiamy w scenach — tylko takie układy, które na rysunku wyglądają jednoznacznie. */
export const WHERE: Readonly<Record<Prep, readonly (string | readonly [string, string])[]>> = {
  in: ["bedroom", "livingroom", "bathroom", "kitchen", "garage", "garden"],
  on: ["desk", "table", "bed", "sofa", "armchair", "wardrobe", "chair"],
  under: ["desk", "table", "chair"],
  behind: ["sofa", "armchair", "wardrobe", "bed", "fridge"],
  "in front of": ["sofa", "armchair", "wardrobe", "bed", "fridge"],
  "next to": ["sofa", "armchair", "wardrobe", "bed", "desk", "table", "chair", "fridge"],
  between: [
    ["sofa", "armchair"],
    ["bed", "wardrobe"],
    ["desk", "chair"],
    ["wardrobe", "fridge"],
    ["bed", "desk"],
    ["sofa", "table"],
  ],
};

/** Z czym najłatwiej pomylić dany przyimek — z tego biorę złe odpowiedzi. */
export const CONFUSE: Readonly<Record<Prep, readonly Prep[]>> = {
  in: ["on", "under", "next to"],
  on: ["in", "under", "in front of"],
  under: ["on", "behind", "in"],
  behind: ["in front of", "next to", "under"],
  "in front of": ["behind", "next to", "on"],
  "next to": ["between", "behind", "in front of"],
  between: ["next to", "in", "behind"],
};

/* ---------- „Co jest w pokoju?" ---------- */

export type Stuff = {
  readonly en: string;
  readonly plural: string;
  /** a / an przed pojedynczą rzeczą. */
  readonly a: "a" | "an";
  readonly art: string;
};

export const STUFF: readonly Stuff[] = [
  { en: "bed", plural: "beds", a: "a", art: "bed" },
  { en: "desk", plural: "desks", a: "a", art: "desk" },
  { en: "chair", plural: "chairs", a: "a", art: "chair" },
  { en: "wardrobe", plural: "wardrobes", a: "a", art: "wardrobe" },
  { en: "sofa", plural: "sofas", a: "a", art: "sofa" },
  { en: "armchair", plural: "armchairs", a: "an", art: "armchair" },
  { en: "TV", plural: "TVs", a: "a", art: "tv" },
  { en: "lamp", plural: "lamps", a: "a", art: "lamp" },
  { en: "cushion", plural: "cushions", a: "a", art: "cushion" },
  { en: "table", plural: "tables", a: "a", art: "table" },
  { en: "plant", plural: "plants", a: "a", art: "plant" },
  { en: "window", plural: "windows", a: "a", art: "window" },
  { en: "poster", plural: "posters", a: "a", art: "poster" },
  { en: "photo", plural: "photos", a: "a", art: "photo" },
  { en: "carpet", plural: "carpets", a: "a", art: "carpet" },
  { en: "fridge", plural: "fridges", a: "a", art: "fridge" },
];

/* ---------- Uzupełnianie luk ---------- */

export type GapKind =
  | "sing"
  | "plur"
  | "sing-neg"
  | "plur-neg"
  | "q-sing"
  | "q-plur"
  | "short"
  | "a"
  | "an"
  | "any";

export type GapSpec = readonly [sentence: string, options: string, answer: string, kind: GapKind];

export const GAPS: readonly GapSpec[] = [
  ["There ___ a cat in the garden.", "is,are", "is", "sing"],
  ["There ___ three books on the desk.", "is,are", "are", "plur"],
  ["There ___ a book on the desk.", "is,are", "is", "sing"],
  ["There ___ two bathrooms in my house.", "is,are", "are", "plur"],
  ["There ___ a garage too.", "is,are", "is", "sing"],
  ["There ___ six rooms in my house.", "is,are", "are", "plur"],
  ["There ___ any chairs in the classroom.", "isn't,aren't", "aren't", "plur-neg"],
  ["There ___ any plants in the living room.", "isn't,aren't", "aren't", "plur-neg"],
  ["There ___ a television in the kitchen.", "isn't,aren't", "isn't", "sing-neg"],
  ["There ___ any trees in the garden.", "isn't,aren't", "aren't", "plur-neg"],
  ["There ___ a garden in front of my house.", "isn't,aren't", "isn't", "sing-neg"],
  ["___ there a television in the kitchen?", "Is,Are", "Is", "q-sing"],
  ["___ there any coats in the wardrobe?", "Is,Are", "Are", "q-plur"],
  ["___ there a laptop on the bed?", "Is,Are", "Is", "q-sing"],
  ["___ there two beds in the room?", "Is,Are", "Are", "q-plur"],
  ["Is there a lamp in the room? — Yes, there ___.", "is,are", "is", "short"],
  ["Are there any plants in the room? — No, there ___.", "isn't,aren't", "aren't", "short"],
  ["Is there a poster on the wall? — No, there ___.", "isn't,aren't", "isn't", "short"],
  ["Are there two beds? — Yes, there ___.", "is,are", "are", "short"],
  ["There is ___ big sofa in my living room.", "a,an,any", "a", "a"],
  ["Is there ___ armchair next to the bed?", "a,an,any", "an", "an"],
  ["Are there ___ clothes on the floor?", "a,an,any", "any", "any"],
  ["There isn't ___ pen in my bag.", "a,an,any", "a", "a"],
  ["There aren't ___ books under the bed.", "a,an,any", "any", "any"],
  ["Is there ___ fridge in the garage?", "a,an,any", "a", "a"],
  ["Are there ___ photos on the wall?", "a,an,any", "any", "any"],
  ["There is ___ orange carpet in the living room.", "a,an,any", "an", "an"],
  ["There isn't ___ computer in my bedroom.", "a,an,any", "a", "a"],
  ["Are there ___ chairs in your kitchen?", "a,an,any", "any", "any"],
];

/** Dlaczego tak — jedno zdanie reguły do pokazania po odpowiedzi. */
export const WHY: Readonly<Record<GapKind, string>> = {
  sing: "Jedna rzecz → there is.",
  plur: "Wiele rzeczy → there are.",
  "sing-neg": "Jedna rzecz → there isn't.",
  "plur-neg": "Wiele rzeczy (any + liczba mnoga) → there aren't.",
  "q-sing": "Pytanie o jedną rzecz → Is there…?",
  "q-plur": "Pytanie o wiele rzeczy → Are there…?",
  short: "Krótka odpowiedź powtarza czasownik z pytania: Is there…? → there is / isn't, Are there…? → there are / aren't.",
  a: "Jedna rzecz → a (any jest tylko przy wielu rzeczach).",
  an: "Jedna rzecz, a słowo zaczyna się od samogłoski → an.",
  any: "Pytanie albo przeczenie z wieloma rzeczami → any.",
};

export const isArticleKind = (k: GapKind): boolean => k === "a" || k === "an" || k === "any";

/* ---------- Układanie pytań ---------- */

export const ORDER_QS: readonly string[] = [
  "Are there any photos on the wall?",
  "Is there a computer on the desk?",
  "Are there any clothes on the floor?",
  "Is there an armchair?",
  "Are there two beds?",
  "Is there a big wardrobe?",
  "Is there a lamp on the table?",
  "Are there any books under the bed?",
  "Is there a television in the kitchen?",
  "Are there any plants in the living room?",
  "Is there a fridge in the garage?",
  "Are there three chairs in the kitchen?",
];

/* ---------- Dialogi ---------- */

export type Dialog = {
  readonly id: string;
  readonly title: string;
  /** Imiona ról: 0 i 1. */
  readonly roles: readonly [string, string];
  readonly lines: readonly { readonly who: 0 | 1; readonly text: string }[];
};

export const DIALOGS: readonly Dialog[] = [
  {
    id: "guest",
    title: "Gość w domu",
    roles: ["Gospodarz", "Gość"],
    lines: [
      { who: 0, text: "Hi! Please come in." },
      { who: 1, text: "Thanks." },
      { who: 0, text: "Would you like a drink?" },
      { who: 1, text: "No, thank you. Where's your new mountain bike?" },
      { who: 0, text: "It's in the garage. Let me show you." },
      { who: 1, text: "Oh wow! Cool!" },
    ],
  },
  {
    id: "bathroom",
    title: "Gdzie jest łazienka?",
    roles: ["Gospodarz", "Gość"],
    lines: [
      { who: 0, text: "Hello. Please come in." },
      { who: 1, text: "Thank you." },
      { who: 0, text: "Would you like a sandwich?" },
      { who: 1, text: "Yes, please. Where's the bathroom, please?" },
      { who: 0, text: "It's upstairs. It's next to Andrew's bedroom. Let me show you." },
      { who: 1, text: "Thanks." },
    ],
  },
  {
    id: "house",
    title: "Nowy dom Sally",
    roles: ["Sally", "Marina"],
    lines: [
      { who: 0, text: "This is my new house. There's a big garden." },
      { who: 1, text: "Are there any trees in the garden?" },
      { who: 0, text: "No, there aren't. The garden is too small. But the house is big." },
      { who: 1, text: "Is your bedroom big?" },
      { who: 0, text: "Yes, it is. There's a bed, a desk and a chair. There are four posters on the wall too." },
      { who: 1, text: "Is there a wardrobe?" },
      { who: 0, text: "No, there isn't." },
    ],
  },
];

/* ---------- Test w stylu „Check yourself!" ---------- */

/** Słowa do układania z liter — wszystkie mają rysunek o tej samej nazwie. */
export const LETTER_WORDS: readonly string[] = [
  "lamp",
  "armchair",
  "wardrobe",
  "window",
  "cushion",
  "table",
  "sofa",
  "carpet",
  "poster",
  "plant",
  "fridge",
  "desk",
  "chair",
];
