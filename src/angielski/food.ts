/** Karmienie: zwierzątko prosi po angielsku o jedzenie, a trzeba podać właściwe. */

import { shuffle, type Rng } from "../domain/random.js";

export type Food = { readonly en: string; readonly pl: string; readonly emoji: string };

/** Z „a / an" albo „some" (chleb, mleko i ser są niepoliczalne). */
export const FOODS: readonly Food[] = [
  { en: "an apple", pl: "jabłko", emoji: "🍎" },
  { en: "a banana", pl: "banan", emoji: "🍌" },
  { en: "a carrot", pl: "marchewka", emoji: "🥕" },
  { en: "a pear", pl: "gruszka", emoji: "🍐" },
  { en: "a strawberry", pl: "truskawka", emoji: "🍓" },
  { en: "a watermelon", pl: "arbuz", emoji: "🍉" },
  { en: "a tomato", pl: "pomidor", emoji: "🍅" },
  { en: "a potato", pl: "ziemniak", emoji: "🥔" },
  { en: "a cucumber", pl: "ogórek", emoji: "🥒" },
  { en: "an egg", pl: "jajko", emoji: "🥚" },
  { en: "a sandwich", pl: "kanapka", emoji: "🥪" },
  { en: "an ice cream", pl: "lody", emoji: "🍦" },
  { en: "a cake", pl: "tort", emoji: "🎂" },
  { en: "some fish", pl: "ryba", emoji: "🐟" },
  { en: "some cheese", pl: "ser", emoji: "🧀" },
  { en: "some bread", pl: "chleb", emoji: "🍞" },
  { en: "some milk", pl: "mleko", emoji: "🥛" },
  { en: "some soup", pl: "zupa", emoji: "🍲" },
];

export type Order = { readonly want: Food; readonly tray: readonly Food[] };

/** Prośba i taca z sześcioma rzeczami; `last` — żeby nie prosiło dwa razy z rzędu o to samo. */
export function newOrder(rng: Rng, last: string | null = null): Order {
  const [first, second, ...rest] = shuffle(FOODS, rng) as [Food, Food, ...Food[]];
  const want = first.en === last ? second : first;
  const other = want === first ? second : first;
  return { want, tray: shuffle([want, other, ...rest.slice(0, 4)], rng) };
}

export const request = (f: Food): string => `I'm hungry! Can I have ${f.en}, please?`;
