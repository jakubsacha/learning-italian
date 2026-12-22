/**
 * Quiz przed zakupem: żeby coś kupić, trzeba wiedzieć, jak to się nazywa po
 * angielsku. Tańsze rzeczy — wybór z czterech; droższe i każda kolejna próba po
 * błędzie — wpisywanie. Błąd nie kosztuje gwiazdek, tylko pokazuje odpowiedź.
 */

import { shuffle, type Rng } from "../domain/random.js";
import type { Art } from "./words.js";

export type QuizItem = {
  readonly id: string;
  readonly en: string;
  readonly pl: string;
  readonly price: number;
  readonly art: Art;
};

/** Od tej ceny nazwę trzeba wpisać, a nie wybrać. */
export const TYPED_FROM = 10;

/** Nazwa bez przedimka: „a cap" → „cap". */
export const bare = (en: string): string => en.replace(/^an? /, "");

export const isTyped = (item: QuizItem, mistakes: number): boolean => mistakes > 0 || item.price >= TYPED_FROM;

/** Cztery różne odpowiedzi w losowej kolejności, wśród nich dobra. */
export function optionsFor(item: QuizItem, pool: readonly QuizItem[], rng: Rng): string[] {
  const right = bare(item.en);
  const others = [...new Set(pool.map((x) => bare(x.en)))].filter((en) => en !== right);
  return shuffle([right, ...shuffle(others, rng).slice(0, 3)], rng);
}

/**
 * Ulepszenie pyta o przymiotnik z rzeczownikiem. Złe odpowiedzi to inny
 * przymiotnik albo zła kolejność („bed new") — typowa pułapka dla Polaków.
 */
export function upgradeQuiz(item: QuizItem, adj: { en: string; pl: string; price: number }): { item: QuizItem; pool: QuizItem[] } {
  const make = (en: string): QuizItem => ({ ...item, id: `${item.id}+`, en, pl: `${item.pl} + ${adj.pl}`, price: adj.price });
  const noun = bare(item.en);
  const other = adj.en === "new" ? "old" : "boring";
  return { item: make(`${adj.en} ${noun}`), pool: [make(`${noun} ${adj.en}`), make(`${other} ${noun}`), make(`${noun} ${other}`)] };
}

const plain = (s: string): string =>
  bare(s.toLowerCase().trim().replace(/\s+/g, " ")).replace(/^the /, "").replace(/[^a-z]/g, "");

/** Wielkość liter, spacje, myślniki i przedimek nie mają znaczenia. */
export const isRight = (item: QuizItem, answer: string): boolean => plain(answer) === plain(item.en);

/** Podpowiedź do wpisywania: pierwsza litera każdego słowa i kreski, np. „w _ _ _   m _ _". */
export const hintFor = (item: QuizItem): string =>
  bare(item.en)
    .split(" ")
    .map((w) => [...w].map((c, i) => (i === 0 || c === "-" ? c : "_")).join(" "))
    .join("\u2003");
