/**
 * Zabawa ze zwierzątkiem: pytanie z „Is…" albo „Has… got…" i cztery krótkie
 * odpowiedzi. Trzeba i znać prawdę, i nie pomylić „it is" z „it has".
 */

import { shuffle, type Rng } from "../domain/random.js";
import { CLOTHES, PETS, type RewardsState } from "./rewards.js";

export const ANSWERS = ["Yes, it is.", "No, it isn't.", "Yes, it has.", "No, it hasn't."] as const;
export type PlayAnswer = (typeof ANSWERS)[number];
export type PlayQuestion = { readonly text: string; readonly answer: PlayAnswer; readonly tip: string };

export function playQuestion(r: RewardsState, rng: Rng): PlayQuestion {
  const pet = r.pet ?? "cat";
  if (rng() < 0.4) {
    const yes = rng() < 0.5;
    const kind = yes ? pet : (shuffle(PETS.filter((p) => p.kind !== pet), rng)[0]?.kind ?? "dog");
    return { text: `Is your pet a ${kind}?`, answer: yes ? "Yes, it is." : "No, it isn't.", tip: "Is…? → it is / it isn't" };
  }
  const worn = CLOTHES.filter((c) => r.wearing.includes(c.id));
  const bare = CLOTHES.filter((c) => !r.wearing.includes(c.id));
  const yes = worn.length > 0 && rng() < 0.5;
  const item = shuffle(yes ? worn : bare, rng)[0]?.en ?? "a cap";
  return { text: `Has your ${pet} got ${item}?`, answer: yes ? "Yes, it has." : "No, it hasn't.", tip: "Has… got…? → it has / it hasn't" };
}
