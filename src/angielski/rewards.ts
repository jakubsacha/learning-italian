/**
 * Nagrody za gwiazdki: pokój do urządzenia (meble z Unitu 3) i zwierzątko do
 * ubierania (ubrania z Unitu 2) i karmienia. Nagroda sama uczy słówek: każdy
 * przedmiot ma angielską nazwę, a zwierzątko opisuje zdanie z „have got".
 * Czyste funkcje — data przychodzi z zewnątrz.
 */

export type RoomItem = {
  readonly id: string;
  readonly en: string;
  readonly pl: string;
  readonly price: number;
  /** Rysunek z `art.ts`. */
  readonly art: string;
  /** Położenie w pokoju: środek (x, y) i szerokość — w procentach. */
  readonly x: number;
  readonly y: number;
  readonly w: number;
};

/** Kolejność = kolejność rysowania (dywan pod spodem, poduszka na łóżku). */
export const ROOM_ITEMS: readonly RoomItem[] = [
  { id: "carpet", en: "carpet", pl: "dywan", price: 4, art: "carpet", x: 50, y: 86, w: 34 },
  { id: "window", en: "window", pl: "okno", price: 4, art: "window", x: 74, y: 24, w: 20 },
  { id: "poster", en: "poster", pl: "plakat", price: 3, art: "poster", x: 30, y: 22, w: 12 },
  { id: "photo", en: "photo", pl: "zdjęcie", price: 2, art: "photo", x: 50, y: 24, w: 13 },
  { id: "wardrobe", en: "wardrobe", pl: "szafa", price: 6, art: "wardrobe", x: 11, y: 50, w: 22 },
  { id: "bed", en: "bed", pl: "łóżko", price: 8, art: "bed", x: 38, y: 66, w: 32 },
  { id: "cushion", en: "cushion", pl: "poduszka", price: 2, art: "cushion", x: 30, y: 61, w: 9 },
  { id: "desk", en: "desk", pl: "biurko", price: 5, art: "desk", x: 70, y: 64, w: 24 },
  { id: "lamp", en: "lamp", pl: "lampa", price: 3, art: "lamp", x: 64, y: 49, w: 9 },
  { id: "chair", en: "chair", pl: "krzesło", price: 3, art: "chair", x: 86, y: 69, w: 13 },
  { id: "plant", en: "plant", pl: "roślina", price: 3, art: "plant", x: 94, y: 48, w: 10 },
];

export type PetKind = "cat" | "dog" | "rabbit" | "panda";

export const PETS: readonly { readonly kind: PetKind; readonly emoji: string; readonly pl: string }[] = [
  { kind: "cat", emoji: "🐱", pl: "kotek" },
  { kind: "dog", emoji: "🐶", pl: "piesek" },
  { kind: "rabbit", emoji: "🐰", pl: "królik" },
  { kind: "panda", emoji: "🐼", pl: "panda" },
];

export type Slot = "head" | "body" | "feet";

export type Clothes = {
  readonly id: string;
  /** Z przedimkiem, do zdania: „a cap", „boots". */
  readonly en: string;
  readonly pl: string;
  readonly price: number;
  readonly art: string;
  readonly slot: Slot;
};

export const CLOTHES: readonly Clothes[] = [
  { id: "cap", en: "a cap", pl: "czapka", price: 4, art: "cap", slot: "head" },
  { id: "tshirt", en: "a T-shirt", pl: "koszulka", price: 4, art: "tshirt", slot: "body" },
  { id: "jumper", en: "a jumper", pl: "sweter", price: 5, art: "jumper", slot: "body" },
  { id: "hoodie", en: "a hoodie", pl: "bluza z kapturem", price: 5, art: "hoodie", slot: "body" },
  { id: "jacket", en: "a jacket", pl: "kurtka", price: 6, art: "jacket", slot: "body" },
  { id: "dress", en: "a dress", pl: "sukienka", price: 6, art: "dress", slot: "body" },
  { id: "boots", en: "boots", pl: "kozaki", price: 5, art: "boots", slot: "feet" },
  { id: "trainers", en: "trainers", pl: "trampki", price: 5, art: "trainers", slot: "feet" },
];

/** Awatar przy pseudonimie (w rankingu i w koncie). Pierwszy jest darmowy. */
export type Avatar = { readonly id: string; readonly emoji: string; readonly en: string; readonly price: number };

export const AVATARS: readonly Avatar[] = [
  { id: "star", emoji: "⭐", en: "a star", price: 0 },
  { id: "cat", emoji: "🐱", en: "a cat", price: 3 },
  { id: "frog", emoji: "🐸", en: "a frog", price: 4 },
  { id: "fox", emoji: "🦊", en: "a fox", price: 5 },
  { id: "panda", emoji: "🐼", en: "a panda", price: 5 },
  { id: "snowman", emoji: "⛄", en: "a snowman", price: 6 },
  { id: "penguin", emoji: "🐧", en: "a penguin", price: 6 },
  { id: "tiger", emoji: "🐯", en: "a tiger", price: 8 },
  { id: "robot", emoji: "🤖", en: "a robot", price: 8 },
  { id: "alien", emoji: "👽", en: "an alien", price: 8 },
  { id: "unicorn", emoji: "🦄", en: "a unicorn", price: 10 },
  { id: "santa", emoji: "🎅", en: "Santa Claus", price: 10 },
  { id: "princess", emoji: "👸", en: "a princess", price: 12 },
  { id: "dragon", emoji: "🐲", en: "a dragon", price: 12 },
  { id: "wizard", emoji: "🧙", en: "a wizard", price: 14 },
  { id: "superhero", emoji: "🦸", en: "a superhero", price: 15 },
  { id: "astronaut", emoji: "🧑‍🚀", en: "an astronaut", price: 18 },
  { id: "rainbow", emoji: "🌈", en: "a rainbow", price: 20 },
  { id: "crown", emoji: "👑", en: "a crown", price: 25 },
];

export const avatarEmoji = (id: string): string => AVATARS.find((a) => a.id === id)?.emoji ?? "⭐";

/** Jedzenie podnosi humor zwierzątka; humor spada o jedno serduszko dziennie. */
export const FOOD_PRICE = 2;
export const FOOD_HEARTS = 2;
export const MAX_HEARTS = 5;

export type RewardsState = {
  readonly room: readonly string[];
  readonly closet: readonly string[];
  readonly wearing: readonly string[];
  readonly pet: PetKind | null;
  /** Serduszka w dniu `heartsDay`; dziś jest ich mniej o liczbę dni od tamtej pory. */
  readonly hearts: number;
  readonly heartsDay: string;
  /** Ile gwiazdek poszło na jedzenie (meble i ubrania liczą się z listy posiadanych). */
  readonly foodSpent: number;
  /** Kupione awatary i ten wybrany (darmowa gwiazdka jest zawsze). */
  readonly avatars: readonly string[];
  readonly avatar: string;
  /** Kiedy ostatnio coś zmieniono (ms) — przy scalaniu wygrywa nowszy strój i zwierzątko. */
  readonly at: number;
};

export const EMPTY_REWARDS: RewardsState = {
  room: [],
  closet: [],
  wearing: [],
  pet: null,
  hearts: 0,
  heartsDay: "",
  foodSpent: 0,
  avatars: [],
  avatar: "star",
  at: 0,
};

const price = (list: readonly { readonly id: string; readonly price: number }[], ids: readonly string[]): number =>
  ids.reduce((sum, id) => sum + (list.find((x) => x.id === id)?.price ?? 0), 0);

/** Ile gwiazdek wydano łącznie. */
export const spentOf = (r: RewardsState): number =>
  price(ROOM_ITEMS, r.room) + price(CLOTHES, r.closet) + price(AVATARS, r.avatars) + r.foodSpent;

/** Czy awatar jest dostępny: darmowy albo kupiony. */
export const ownsAvatar = (r: RewardsState, id: string): boolean =>
  AVATARS.some((a) => a.id === id && (a.price === 0 || r.avatars.includes(id)));

/** Ile gwiazdek można jeszcze wydać. */
export const balanceOf = (earned: number, r: RewardsState): number => Math.max(0, earned - spentOf(r));

/* ---------- Daty ---------- */

export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const dayNumber = (key: string): number => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (m === null) return Number.NaN;
  return Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000);
};

/** Tydzień ISO, np. „2026-W52" — ranking tygodnia liczy się od poniedziałku. */
export function weekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((t.getTime() - yearStart) / 86_400_000 + 1) / 7);
  return `${t.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/* ---------- Operacje ---------- */

export type Buy = { readonly ok: true; readonly state: RewardsState } | { readonly ok: false; readonly why: string };

export function buyRoom(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = ROOM_ITEMS.find((x) => x.id === id);
  if (item === undefined) return { ok: false, why: "Nie ma takiego mebla." };
  if (r.room.includes(id)) return { ok: false, why: "Już to masz." };
  if (balanceOf(earned, r) < item.price) return { ok: false, why: `Brakuje ${item.price - balanceOf(earned, r)} ⭐.` };
  return { ok: true, state: { ...r, room: [...r.room, id], at: now } };
}

export function buyClothes(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = CLOTHES.find((x) => x.id === id);
  if (item === undefined) return { ok: false, why: "Nie ma takiego ubrania." };
  if (r.closet.includes(id)) return { ok: false, why: "Już to masz." };
  if (balanceOf(earned, r) < item.price) return { ok: false, why: `Brakuje ${item.price - balanceOf(earned, r)} ⭐.` };
  // Nowe ubranie od razu ląduje na zwierzątku.
  return { ok: true, state: wear({ ...r, closet: [...r.closet, id] }, id, now) };
}

/** Zakłada ubranie (zdejmując inne z tego samego miejsca) albo je zdejmuje. */
export function wear(r: RewardsState, id: string, now: number): RewardsState {
  const item = CLOTHES.find((x) => x.id === id);
  if (item === undefined || !r.closet.includes(id)) return r;
  if (r.wearing.includes(id)) return { ...r, wearing: r.wearing.filter((w) => w !== id), at: now };
  const others = r.wearing.filter((w) => CLOTHES.find((c) => c.id === w)?.slot !== item.slot);
  return { ...r, wearing: [...others, id], at: now };
}

/** Kupno awatara — od razu staje się wybranym. */
export function buyAvatar(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = AVATARS.find((x) => x.id === id);
  if (item === undefined) return { ok: false, why: "Nie ma takiego awatara." };
  if (ownsAvatar(r, id)) return { ok: true, state: { ...r, avatar: id, at: now } };
  if (balanceOf(earned, r) < item.price) return { ok: false, why: `Brakuje ${item.price - balanceOf(earned, r)} ⭐.` };
  return { ok: true, state: { ...r, avatars: [...r.avatars, id], avatar: id, at: now } };
}

export const choosePet = (r: RewardsState, pet: PetKind, now: number): RewardsState => ({ ...r, pet, at: now });

/** Serduszka dziś: tyle, ile było, minus po jednym za każdy dzień bez jedzenia. */
export function heartsNow(r: RewardsState, today: string): number {
  if (r.heartsDay === "") return 0;
  const days = dayNumber(today) - dayNumber(r.heartsDay);
  return Number.isFinite(days) ? Math.max(0, Math.min(MAX_HEARTS, r.hearts - Math.max(0, days))) : 0;
}

export function feed(r: RewardsState, earned: number, today: string, now: number): Buy {
  if (r.pet === null) return { ok: false, why: "Najpierw wybierz zwierzątko." };
  const hearts = heartsNow(r, today);
  if (hearts >= MAX_HEARTS) return { ok: false, why: "Jest już najedzone! 💖" };
  if (balanceOf(earned, r) < FOOD_PRICE) return { ok: false, why: `Brakuje ${FOOD_PRICE - balanceOf(earned, r)} ⭐.` };
  return {
    ok: true,
    state: {
      ...r,
      hearts: Math.min(MAX_HEARTS, hearts + FOOD_HEARTS),
      heartsDay: today,
      foodSpent: r.foodSpent + FOOD_PRICE,
      at: now,
    },
  };
}

/** Zdanie o zwierzątku — z „have got", także w przeczeniu. */
export function petSentence(r: RewardsState): string {
  const pet = r.pet ?? "cat";
  const worn = CLOTHES.filter((c) => r.wearing.includes(c.id)).map((c) => c.en);
  if (worn.length === 0) return `My ${pet} hasn't got any clothes.`;
  const list = worn.length === 1 ? (worn[0] ?? "") : `${worn.slice(0, -1).join(", ")} and ${worn[worn.length - 1] ?? ""}`;
  return `My ${pet} has got ${list}.`;
}

/** Zdanie o pokoju — z „there is / there are". */
export function roomSentence(r: RewardsState): string {
  const items = ROOM_ITEMS.filter((x) => r.room.includes(x.id)).map((x) => (/^[aeiou]/.test(x.en) ? `an ${x.en}` : `a ${x.en}`));
  if (items.length === 0) return "There isn't any furniture in my room.";
  if (items.length === 1) return `There is ${items[0] ?? ""} in my room.`;
  return `There is ${items.slice(0, -1).join(", ")} and ${items[items.length - 1] ?? ""} in my room.`;
}

/* ---------- Odczyt i scalanie ---------- */

const ids = (v: unknown, allowed: readonly { readonly id: string }[]): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && allowed.some((a) => a.id === x)))] : [];

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);

export function decodeRewards(raw: unknown): RewardsState {
  if (typeof raw !== "object" || raw === null) return EMPTY_REWARDS;
  return decodeChosen((raw as Record<string, unknown>)["avatar"], decodeBase(raw));
}

function decodeBase(raw: object): RewardsState {
  const r = raw as Record<string, unknown>;
  const closet = ids(r["closet"], CLOTHES);
  const wearing = ids(r["wearing"], CLOTHES).filter((w) => closet.includes(w));
  const pet = PETS.find((p) => p.kind === r["pet"])?.kind ?? null;
  return {
    room: ids(r["room"], ROOM_ITEMS),
    closet,
    wearing,
    pet,
    hearts: Math.min(MAX_HEARTS, Math.floor(num(r["hearts"]))),
    heartsDay: typeof r["heartsDay"] === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r["heartsDay"]) ? r["heartsDay"] : "",
    foodSpent: Math.floor(num(r["foodSpent"])),
    avatars: ids(r["avatars"], AVATARS).filter((a) => (AVATARS.find((x) => x.id === a)?.price ?? 0) > 0),
    avatar: "star",
    at: num(r["at"]),
  };
}

/** Wybrany awatar — tylko taki, który wolno mieć; inaczej darmowa gwiazdka. */
const decodeChosen = (raw: unknown, base: RewardsState): RewardsState => {
  const chosen = typeof raw === "string" && ownsAvatar(base, raw) ? raw : "star";
  return { ...base, avatar: chosen };
};

/**
 * Scalanie dwóch urządzeń: kupione rzeczy się sumują (nic nie znika), wydatki na
 * jedzenie biorą większą wartość, a strój, zwierzątko i serduszka — z nowszego zapisu.
 */
export function mergeRewards(a: RewardsState, b: RewardsState): RewardsState {
  const newer = a.at >= b.at ? a : b;
  const closet = [...new Set([...a.closet, ...b.closet])];
  return {
    room: [...new Set([...a.room, ...b.room])],
    closet,
    wearing: newer.wearing.filter((w) => closet.includes(w)),
    pet: newer.pet ?? a.pet ?? b.pet,
    hearts: newer.hearts,
    heartsDay: newer.heartsDay,
    foodSpent: Math.max(a.foodSpent, b.foodSpent),
    avatars: [...new Set([...a.avatars, ...b.avatars])],
    avatar: newer.avatar,
    at: Math.max(a.at, b.at),
  };
}
