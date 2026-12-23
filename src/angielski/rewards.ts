/**
 * Nagrody za gwiazdki: pokoje, ogród i garaż do urządzenia (meble z Unitu 3 i sprzęty), kwiatek i zwierzątko do
 * ubierania (ubrania z Unitu 2) i karmienia. Nagroda sama uczy słówek: każdy
 * przedmiot ma angielską nazwę, a zwierzątko opisuje zdanie z „have got".
 * Czyste funkcje — data przychodzi z zewnątrz.
 */

export type RoomId = "bedroom" | "living" | "kitchen" | "bathroom" | "garden" | "garage";

export const ROOMS: readonly { readonly id: RoomId; readonly en: string; readonly pl: string; readonly icon: string }[] = [
  { id: "bedroom", en: "bedroom", pl: "sypialnia", icon: "🛏️" },
  { id: "living", en: "living room", pl: "salon", icon: "🛋️" },
  { id: "kitchen", en: "kitchen", pl: "kuchnia", icon: "🍳" },
  { id: "bathroom", en: "bathroom", pl: "łazienka", icon: "🛁" },
  { id: "garden", en: "garden", pl: "ogród", icon: "🌳" },
  { id: "garage", en: "garage", pl: "garaż", icon: "🚗" },
];

export type RoomItem = {
  readonly id: string;
  readonly room: RoomId;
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

const inRoom =
  (room: RoomId) =>
  (id: string, en: string, pl: string, price: number, x: number, y: number, w: number): RoomItem => ({
    id, room, en, pl, price, art: id, x, y, w,
  });

const bed = inRoom("bedroom");
const liv = inRoom("living");
const kit = inRoom("kitchen");
const bat = inRoom("bathroom");
const gar = inRoom("garden");
const car = inRoom("garage");

/** Kolejność = kolejność rysowania (dywan pod spodem, poduszka na łóżku). */
export const ROOM_ITEMS: readonly RoomItem[] = [
  bed("carpet", "carpet", "dywan", 4, 50, 86, 34),
  bed("window", "window", "okno", 4, 74, 24, 20),
  bed("poster", "poster", "plakat", 3, 30, 22, 12),
  bed("photo", "photo", "zdjęcie", 2, 50, 24, 13),
  bed("wardrobe", "wardrobe", "szafa", 6, 11, 50, 22),
  bed("bed", "bed", "łóżko", 8, 38, 66, 32),
  bed("cushion", "cushion", "poduszka", 2, 30, 61, 9),
  bed("desk", "desk", "biurko", 5, 70, 64, 24),
  bed("lamp", "lamp", "lampa", 3, 64, 49, 9),
  bed("computer", "computer", "komputer", 18, 76, 49, 13),
  bed("chair", "chair", "krzesło", 3, 86, 69, 13),
  bed("plant", "plant", "roślina", 3, 94, 48, 10),

  liv("clock", "clock", "zegar", 6, 50, 17, 13),
  liv("fireplace", "fireplace", "kominek", 25, 50, 48, 25),
  liv("bookcase", "bookcase", "regał na książki", 9, 12, 44, 23),
  liv("tv", "TV", "telewizor", 15, 82, 48, 27),
  liv("speaker", "speaker", "głośnik", 12, 95, 66, 10),
  liv("lights", "lights", "lampki", 10, 82, 15, 24),
  liv("tree", "Christmas tree", "choinka", 20, 31, 43, 25),
  liv("sofa", "sofa", "kanapa", 12, 25, 74, 34),
  liv("armchair", "armchair", "fotel", 9, 70, 75, 22),
  liv("table", "table", "stół", 7, 53, 88, 18),
  liv("console", "games console", "konsola do gier", 20, 53, 77, 11),
  liv("vacuum", "vacuum cleaner", "odkurzacz", 14, 88, 85, 17),

  kit("cupboard", "cupboard", "szafka", 7, 38, 20, 24),
  kit("microwave", "microwave", "mikrofalówka", 12, 68, 22, 18),
  kit("fridge", "fridge", "lodówka", 14, 12, 50, 30),
  kit("sink", "sink", "zlew", 9, 35, 59, 21),
  kit("cooker", "cooker", "kuchenka", 14, 55, 59, 21),
  kit("dishwasher", "dishwasher", "zmywarka", 16, 75, 59, 21),
  kit("kettle", "kettle", "czajnik", 7, 69, 44, 9),
  kit("toaster", "toaster", "toster", 8, 81, 45, 9),
  kit("bin", "bin", "kosz na śmieci", 5, 92, 64, 12),

  bat("mirror", "mirror", "lustro", 6, 35, 24, 15),
  bat("washbasin", "washbasin", "umywalka", 8, 35, 56, 20),
  bat("shower", "shower", "prysznic", 14, 12, 47, 27),
  bat("washingmachine", "washing machine", "pralka", 18, 89, 60, 21),
  bat("towel", "towel", "ręcznik", 4, 72, 28, 14),
  bat("toilet", "toilet", "toaleta", 8, 56, 60, 19),
  bat("bath", "bath", "wanna", 12, 38, 83, 32),
  bat("hairdryer", "hairdryer", "suszarka do włosów", 11, 53, 27, 11),
  bat("duck", "rubber duck", "gumowa kaczuszka", 9, 74, 87, 13),

  gar("treehouse", "treehouse", "domek na drzewie", 70, 15, 34, 30),
  gar("fountain", "fountain", "fontanna", 45, 49, 43, 19),
  gar("swing", "swing", "huśtawka", 20, 80, 38, 27),
  gar("bench", "bench", "ławka", 12, 63, 58, 16),
  gar("snowman", "snowman", "bałwan", 15, 36, 57, 13),
  gar("trampoline", "trampoline", "trampolina", 30, 53, 76, 24),
  gar("slide", "slide", "zjeżdżalnia", 25, 89, 66, 22),
  gar("pool", "swimming pool", "basen", 60, 17, 84, 32),
  gar("tent", "tent", "namiot", 22, 76, 85, 22),
  gar("football", "football", "piłka nożna", 8, 47, 93, 8),

  car("ladder", "ladder", "drabina", 10, 8, 46, 24),
  car("helmet", "helmet", "kask", 10, 28, 20, 12),
  car("robot", "robot", "robot", 60, 90, 49, 21),
  car("car", "car", "samochód", 80, 49, 50, 48),
  car("motorbike", "motorbike", "motocykl", 50, 20, 79, 32),
  car("bike", "bike", "rower", 25, 50, 82, 25),
  car("scooter", "scooter", "hulajnoga", 20, 72, 79, 19),
  car("skateboard", "skateboard", "deskorolka", 18, 90, 90, 17),
  car("toolbox", "toolbox", "skrzynka na narzędzia", 12, 90, 74, 13),
];

export type PetKind = "cat" | "dog" | "rabbit" | "panda";

export const PETS: readonly { readonly kind: PetKind; readonly emoji: string; readonly pl: string }[] = [
  { kind: "cat", emoji: "🐱", pl: "kotek" },
  { kind: "dog", emoji: "🐶", pl: "piesek" },
  { kind: "rabbit", emoji: "🐰", pl: "królik" },
  { kind: "panda", emoji: "🐼", pl: "panda" },
];

export type Slot = "head" | "body" | "legs" | "feet" | "back" | "neck";

export type Clothes = {
  readonly id: string;
  /** Z przedimkiem, do zdania: „a cap", „boots". */
  readonly en: string;
  readonly pl: string;
  readonly price: number;
  readonly art: string;
  readonly slot: Slot;
  /** Świąteczne ubranka mają w szafie osobną półkę. */
  readonly xmas?: true;
};

export const CLOTHES: readonly Clothes[] = [
  { id: "cap", en: "a cap", pl: "czapka", price: 4, art: "cap", slot: "head" },
  { id: "tshirt", en: "a T-shirt", pl: "koszulka", price: 4, art: "tshirt", slot: "body" },
  { id: "jumper", en: "a jumper", pl: "sweter", price: 5, art: "jumper", slot: "body" },
  { id: "hoodie", en: "a hoodie", pl: "bluza z kapturem", price: 5, art: "hoodie", slot: "body" },
  { id: "jacket", en: "a jacket", pl: "kurtka", price: 6, art: "jacket", slot: "body" },
  { id: "dress", en: "a dress", pl: "sukienka", price: 6, art: "dress", slot: "body" },
  { id: "shirt", en: "a shirt", pl: "koszula", price: 7, art: "shirt", slot: "body" },
  { id: "tracksuit", en: "a tracksuit", pl: "dres", price: 11, art: "tracksuit", slot: "body" },
  { id: "coat", en: "a coat", pl: "płaszcz", price: 12, art: "coat", slot: "body" },
  { id: "skirt", en: "a skirt", pl: "spódnica", price: 7, art: "skirt", slot: "legs" },
  { id: "jeans", en: "jeans", pl: "dżinsy", price: 8, art: "jeans", slot: "legs" },
  { id: "trousers", en: "trousers", pl: "spodnie", price: 8, art: "trousers", slot: "legs" },
  { id: "boots", en: "boots", pl: "kozaki", price: 5, art: "boots", slot: "feet" },
  { id: "trainers", en: "trainers", pl: "trampki", price: 5, art: "trainers", slot: "feet" },
  { id: "shoes", en: "shoes", pl: "buty", price: 7, art: "shoes", slot: "feet" },
  { id: "headphones", en: "headphones", pl: "słuchawki", price: 14, art: "headphones", slot: "head" },
  { id: "backpack", en: "a backpack", pl: "plecak", price: 13, art: "backpack", slot: "back" },
  { id: "scarf", en: "a scarf", pl: "szalik", price: 8, art: "scarf", slot: "neck", xmas: true },
  { id: "santahat", en: "a Santa hat", pl: "czapka Mikołaja", price: 12, art: "santahat", slot: "head", xmas: true },
  { id: "antlers", en: "antlers", pl: "rogi renifera", price: 14, art: "antlers", slot: "head", xmas: true },
  { id: "xmasjumper", en: "a Christmas jumper", pl: "sweter świąteczny", price: 16, art: "xmasjumper", slot: "body", xmas: true },
  { id: "elfcostume", en: "an elf costume", pl: "strój elfa", price: 25, art: "elfcostume", slot: "body", xmas: true },
  { id: "elfshoes", en: "elf shoes", pl: "buty elfa", price: 12, art: "elfshoes", slot: "feet", xmas: true },
];

/** Awatar przy pseudonimie (w rankingu i w koncie). Pierwszy jest darmowy. */
export type Avatar = { readonly id: string; readonly emoji: string; readonly en: string; readonly pl: string; readonly price: number };

export const AVATARS: readonly Avatar[] = [
  { id: "star", emoji: "⭐", en: "a star", pl: "gwiazda", price: 0 },
  { id: "cat", emoji: "🐱", en: "a cat", pl: "kot", price: 3 },
  { id: "frog", emoji: "🐸", en: "a frog", pl: "żaba", price: 4 },
  { id: "fox", emoji: "🦊", en: "a fox", pl: "lis", price: 5 },
  { id: "panda", emoji: "🐼", en: "a panda", pl: "panda", price: 5 },
  { id: "snowman", emoji: "⛄", en: "a snowman", pl: "bałwan", price: 6 },
  { id: "penguin", emoji: "🐧", en: "a penguin", pl: "pingwin", price: 6 },
  { id: "tiger", emoji: "🐯", en: "a tiger", pl: "tygrys", price: 8 },
  { id: "robot", emoji: "🤖", en: "a robot", pl: "robot", price: 8 },
  { id: "alien", emoji: "👽", en: "an alien", pl: "kosmita", price: 8 },
  { id: "unicorn", emoji: "🦄", en: "a unicorn", pl: "jednorożec", price: 10 },
  { id: "santa", emoji: "🎅", en: "Santa Claus", pl: "Święty Mikołaj", price: 10 },
  { id: "princess", emoji: "👸", en: "a princess", pl: "księżniczka", price: 12 },
  { id: "dragon", emoji: "🐲", en: "a dragon", pl: "smok", price: 12 },
  { id: "wizard", emoji: "🧙", en: "a wizard", pl: "czarodziej", price: 14 },
  { id: "superhero", emoji: "🦸", en: "a superhero", pl: "superbohater", price: 15 },
  { id: "astronaut", emoji: "🧑‍🚀", en: "an astronaut", pl: "astronauta", price: 18 },
  { id: "rainbow", emoji: "🌈", en: "a rainbow", pl: "tęcza", price: 20 },
  { id: "crown", emoji: "👑", en: "a crown", pl: "korona", price: 25 },
  { id: "owl", emoji: "🦉", en: "an owl", pl: "sowa", price: 9 },
  { id: "butterfly", emoji: "🦋", en: "a butterfly", pl: "motyl", price: 11 },
  { id: "dolphin", emoji: "🐬", en: "a dolphin", pl: "delfin", price: 13 },
  { id: "lion", emoji: "🦁", en: "a lion", pl: "lew", price: 16 },
  { id: "ghost", emoji: "👻", en: "a ghost", pl: "duch", price: 20 },
  { id: "mermaid", emoji: "🧜‍♀️", en: "a mermaid", pl: "syrenka", price: 28 },
  { id: "vampire", emoji: "🧛", en: "a vampire", pl: "wampir", price: 28 },
  { id: "fairy", emoji: "🧚", en: "a fairy", pl: "wróżka", price: 32 },
  { id: "dinosaur", emoji: "🦖", en: "a dinosaur", pl: "dinozaur", price: 35 },
  { id: "rocket", emoji: "🚀", en: "a rocket", pl: "rakieta", price: 40 },
  { id: "diamond", emoji: "💎", en: "a diamond", pl: "diament", price: 50 },
  { id: "planet", emoji: "🪐", en: "a planet", pl: "planeta", price: 60 },
  { id: "trophy", emoji: "🏆", en: "a trophy", pl: "puchar", price: 80 },
].sort((a, b) => a.price - b.price);

export const avatarEmoji = (id: string): string => AVATARS.find((a) => a.id === id)?.emoji ?? "⭐";

/**
 * Opieka: najedzenie 🍗 i humor ❤️ (po 0–5) spadają z czasem. Karmienie kosztuje
 * gwiazdki, zabawa jest za darmo. Głodne zwierzątko smutnieje dwa razy szybciej,
 * ale nigdy nie ucieka ani nie choruje — zawsze da się je rozweselić.
 */
export const FOOD_PRICE = 2;
export const FOOD_STEP = 2;
export const MAX_CARE = 5;
const HOUR = 3_600_000;
export const FOOD_EVERY = 6 * HOUR;
export const HEART_EVERY = 8 * HOUR;

/** Kolory ścian i podłóg: raz kupiony działa we wszystkich pokojach. */
export type Colour = {
  readonly id: string;
  readonly pl: string;
  readonly emoji: string;
  readonly price: number;
  readonly wall: string;
  readonly floor: string;
};

export const COLOURS: readonly Colour[] = [
  { id: "white", pl: "biały", emoji: "⚪", price: 4, wall: "#fdfdfd", floor: "#e6e6e6" },
  { id: "yellow", pl: "żółty", emoji: "🟡", price: 5, wall: "#fff3a3", floor: "#e6c84f" },
  { id: "blue", pl: "niebieski", emoji: "🔵", price: 5, wall: "#b9defa", floor: "#5b94c9" },
  { id: "green", pl: "zielony", emoji: "🟢", price: 5, wall: "#c6e8bd", floor: "#74ab6a" },
  { id: "pink", pl: "różowy", emoji: "🌸", price: 6, wall: "#fbcfe0", floor: "#dd8fae" },
  { id: "orange", pl: "pomarańczowy", emoji: "🟠", price: 6, wall: "#ffd6a8", floor: "#dd9550" },
  { id: "red", pl: "czerwony", emoji: "🔴", price: 7, wall: "#f2a29b", floor: "#b8524a" },
  { id: "purple", pl: "fioletowy", emoji: "🟣", price: 7, wall: "#dcc8f2", floor: "#9576bd" },
  { id: "brown", pl: "brązowy", emoji: "🟤", price: 7, wall: "#dcc3aa", floor: "#94694a" },
  { id: "grey", pl: "szary", emoji: "🐘", price: 8, wall: "#d5dadd", floor: "#8f999f" },
  { id: "black", pl: "czarny", emoji: "⚫", price: 12, wall: "#59616b", floor: "#353b43" },
  { id: "silver", pl: "srebrny", emoji: "🥈", price: 20, wall: "linear-gradient(120deg,#f4f6f8,#b9c2ca,#f4f6f8)", floor: "linear-gradient(120deg,#a9b3bb,#dfe5e9,#a9b3bb)" },
  { id: "gold", pl: "złoty", emoji: "🥇", price: 30, wall: "linear-gradient(120deg,#fff0b3,#eec64f,#fff0b3)", floor: "linear-gradient(120deg,#d9a92c,#f8de85,#d9a92c)" },
];

export type Surface = "wall" | "floor";
export type Paint = Readonly<Partial<Record<RoomId, Readonly<Partial<Record<Surface, string>>>>>>;

/**
 * Ulepszenia rzeczy w domu: zwykła → nowa ✨ → fajna 🌟 → piękna 💎. Przymiotniki
 * w zdaniu stoją przed rzeczownikiem („a new bed"). Koszt: raz, dwa razy, cztery razy cena.
 */
export const UPGRADES: readonly { readonly en: string; readonly pl: string; readonly icon: string; readonly times: number }[] = [
  { en: "new", pl: "nowy", icon: "✨", times: 1 },
  { en: "cool", pl: "fajny", icon: "🌟", times: 2 },
  { en: "beautiful", pl: "piękny", icon: "💎", times: 4 },
];

/** Kwiatek, który ma każdy; inni podlewają go raz dziennie. Stokrotka jest za darmo. */
export type Flower = { readonly id: string; readonly emoji: string; readonly en: string; readonly pl: string; readonly price: number };

export const FLOWERS: readonly Flower[] = [
  { id: "daisy", emoji: "🌼", en: "daisy", pl: "stokrotka", price: 0 },
  { id: "tulip", emoji: "🌷", en: "tulip", pl: "tulipan", price: 9 },
  { id: "cactus", emoji: "🌵", en: "cactus", pl: "kaktus", price: 14 },
  { id: "rose", emoji: "🌹", en: "rose", pl: "róża", price: 20 },
  { id: "sunflower", emoji: "🌻", en: "sunflower", pl: "słonecznik", price: 28 },
  { id: "clover", emoji: "🍀", en: "clover", pl: "koniczyna", price: 35 },
  { id: "hibiscus", emoji: "🌺", en: "hibiscus", pl: "hibiskus", price: 45 },
  { id: "cherryblossom", emoji: "🌸", en: "cherry blossom", pl: "kwiat wiśni", price: 60 },
];

/** Kwiatek rośnie od podlewania — z przymiotnikiem do zdania. */
export const flowerSize = (waterings: number): "small" | "big" | "huge" => (waterings < 5 ? "small" : waterings < 20 ? "big" : "huge");

export const flowerSentence = (whose: string, id: string, waterings: number): string =>
  `${whose} ${FLOWERS.find((f) => f.id === id)?.en ?? "flower"} is ${flowerSize(waterings)}.`;

export type RewardsState = {
  /** Ile razy ulepszono rzecz (brak wpisu = ani razu). */
  readonly levels: Readonly<Record<string, number>>;
  readonly room: readonly string[];
  readonly closet: readonly string[];
  readonly wearing: readonly string[];
  readonly pet: PetKind | null;
  /** Stan w chwilach `foodAt` i `heartsAt` (ms); teraz jest mniejszy — patrz `careNow`. */
  readonly food: number;
  readonly foodAt: number;
  readonly hearts: number;
  readonly heartsAt: number;
  /** Kupione kolory i to, co czym pomalowano. */
  readonly colours: readonly string[];
  readonly paint: Paint;
  /** Ile gwiazdek poszło na jedzenie (meble i ubrania liczą się z listy posiadanych). */
  readonly foodSpent: number;
  /** Kupione awatary i ten wybrany (darmowa gwiazdka jest zawsze). */
  readonly avatars: readonly string[];
  readonly avatar: string;
  /** Kupione kwiatki i ten, który stoi w domu (stokrotka jest zawsze). */
  readonly flowers: readonly string[];
  readonly flower: string;
  /** Zepsute rzeczy i numer dnia, do którego dom jest już „postarzony". */
  readonly broken: readonly string[];
  readonly wearDay: number;
  readonly repairSpent: number;
  /** Kiedy ostatnio coś zmieniono (ms) — przy scalaniu wygrywa nowszy strój i zwierzątko. */
  readonly at: number;
};

export const EMPTY_REWARDS: RewardsState = {
  levels: {},
  room: [],
  closet: [],
  wearing: [],
  pet: null,
  food: 0,
  foodAt: 0,
  hearts: 0,
  heartsAt: 0,
  colours: [],
  paint: {},
  foodSpent: 0,
  avatars: [],
  avatar: "star",
  flowers: [],
  flower: "daisy",
  broken: [],
  wearDay: 0,
  repairSpent: 0,
  at: 0,
};

const price = (list: readonly { readonly id: string; readonly price: number }[], ids: readonly string[]): number =>
  ids.reduce((sum, id) => sum + (list.find((x) => x.id === id)?.price ?? 0), 0);

export const levelOf = (r: RewardsState, id: string): number => r.levels[id] ?? 0;

const upgradesSpent = (r: RewardsState): number =>
  ROOM_ITEMS.reduce(
    (sum, i) => sum + UPGRADES.slice(0, levelOf(r, i.id)).reduce((s, u) => s + u.times * i.price, 0),
    0,
  );

/** Następne ulepszenie rzeczy wraz z ceną; `null`, gdy jest już najlepsza. */
export function nextUpgrade(r: RewardsState, item: RoomItem): { en: string; pl: string; icon: string; price: number } | null {
  const u = UPGRADES[levelOf(r, item.id)];
  return u === undefined ? null : { en: u.en, pl: u.pl, icon: u.icon, price: u.times * item.price };
}

/** Ile gwiazdek wydano łącznie. */
export const spentOf = (r: RewardsState): number =>
  price(ROOM_ITEMS, r.room) + price(CLOTHES, r.closet) + price(AVATARS, r.avatars) + price(COLOURS, r.colours) + price(FLOWERS, r.flowers) + upgradesSpent(r) + r.foodSpent + r.repairSpent;

/** Czy awatar jest dostępny: darmowy albo kupiony. */
export const ownsAvatar = (r: RewardsState, id: string): boolean =>
  AVATARS.some((a) => a.id === id && (a.price === 0 || r.avatars.includes(id)));

/** Ile gwiazdek można jeszcze wydać. */
export const balanceOf = (earned: number, r: RewardsState): number => Math.max(0, earned - spentOf(r));

/* ---------- Daty ---------- */

export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Numer dnia (do liczenia różnic); `NaN`, gdy to nie data. */
export const dayNumber = (key: string): number => {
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

export function upgradeRoom(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = ROOM_ITEMS.find((x) => x.id === id);
  if (item === undefined || !r.room.includes(id)) return { ok: false, why: "Najpierw to kup." };
  if (r.broken.includes(id)) return { ok: false, why: "Najpierw to napraw. 🔧" };
  const next = nextUpgrade(r, item);
  if (next === null) return { ok: false, why: "Lepszego już nie ma! 🌟" };
  if (balanceOf(earned, r) < next.price) return { ok: false, why: `Brakuje ${next.price - balanceOf(earned, r)} ⭐.` };
  return { ok: true, state: { ...r, levels: { ...r.levels, [id]: levelOf(r, id) + 1 }, at: now } };
}

/* ---------- Zużywanie się rzeczy ---------- */

/** Te się nie psują: o dywanie czy bałwanie nie mówi się „broken". */
const LASTING: readonly string[] = ["carpet", "poster", "cushion", "plant", "towel", "duck", "tree", "snowman", "football"];
const breakable = (r: RewardsState): string[] => r.room.filter((id) => !LASTING.includes(id));

/** Ile rzeczy psuje się dziennie: około 8%, od 1 do 5; przy dwóch rzeczach jeszcze nic. */
export const wearPerDay = (n: number): number => (n < 3 ? 0 : Math.min(5, Math.ceil(n * 0.08)));

/** Zepsutych naraz jest najwyżej jedna trzecia i nie więcej niż 10, więc po feriach dom nie jest ruiną. */
export const maxBroken = (n: number): number => Math.min(10, Math.floor(n / 3));

export const repairPrice = (item: RoomItem): number => Math.ceil(item.price / 10);

/** Kolejność psucia się danego dnia: losowa, ale na każdym urządzeniu taka sama. */
function luck(day: number, id: string): number {
  let h = 2166136261 ^ day;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * Dolicza zużycie za dni od `wearDay` do dziś. Pierwszy dzień jest wolny. Nie zmienia
 * `at`, żeby samo otwarcie starego urządzenia nie cofnęło napraw z innego.
 */
export function ageHome(r: RewardsState, today: number): RewardsState {
  if (r.room.length === 0 || today <= r.wearDay) return r;
  if (r.wearDay === 0) return { ...r, wearDay: today };
  const all = breakable(r);
  const broken = [...r.broken];
  for (let day = Math.max(r.wearDay + 1, today - 10); day <= today; day++) {
    const room = Math.min(wearPerDay(all.length), maxBroken(all.length) - broken.length);
    if (room <= 0) break;
    const next = all.filter((id) => !broken.includes(id)).sort((a, b) => luck(day, a) - luck(day, b));
    broken.push(...next.slice(0, room));
  }
  return { ...r, broken, wearDay: today };
}

export function repair(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = ROOM_ITEMS.find((x) => x.id === id);
  if (item === undefined || !r.broken.includes(id)) return { ok: false, why: "To nie jest zepsute." };
  const cost = repairPrice(item);
  if (balanceOf(earned, r) < cost) return { ok: false, why: `Brakuje ${cost - balanceOf(earned, r)} ⭐.` };
  return { ok: true, state: { ...r, broken: r.broken.filter((x) => x !== id), repairSpent: r.repairSpent + cost, at: now } };
}

/** „The sofa is broken." / „The TV and the sofa are broken." Puste, gdy wszystko działa. */
export function brokenSentence(r: RewardsState, room: RoomId): string {
  const items = ROOM_ITEMS.filter((x) => x.room === room && r.broken.includes(x.id));
  if (items.length === 0) return "";
  const names = listed(items.map((x) => `the ${x.en}`));
  return `T${names.slice(1)} ${items.length > 1 || items[0]?.id === "lights" ? "are" : "is"} broken.`;
}

export function buyClothes(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = CLOTHES.find((x) => x.id === id);
  if (item === undefined) return { ok: false, why: "Nie ma takiego ubrania." };
  if (r.closet.includes(id)) return { ok: false, why: "Już to masz." };
  if (balanceOf(earned, r) < item.price) return { ok: false, why: `Brakuje ${item.price - balanceOf(earned, r)} ⭐.` };
  // Nowe ubranie od razu ląduje na zwierzątku.
  return { ok: true, state: wear({ ...r, closet: [...r.closet, id] }, id, now) };
}

/** Dres i strój elfa mają już spodnie, więc zajmują dwa miejsca. */
const slotsOf = (c: Clothes): readonly Slot[] => (c.id === "tracksuit" || c.id === "elfcostume" ? ["body", "legs"] : [c.slot]);

/** Zakłada ubranie (zdejmując inne z tego samego miejsca) albo je zdejmuje. */
export function wear(r: RewardsState, id: string, now: number): RewardsState {
  const item = CLOTHES.find((x) => x.id === id);
  if (item === undefined || !r.closet.includes(id)) return r;
  if (r.wearing.includes(id)) return { ...r, wearing: r.wearing.filter((w) => w !== id), at: now };
  const taken = slotsOf(item);
  const others = r.wearing.filter((w) => !CLOTHES.some((c) => c.id === w && slotsOf(c).some((s) => taken.includes(s))));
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

export const ownsFlower = (r: RewardsState, id: string): boolean =>
  FLOWERS.some((f) => f.id === id && (f.price === 0 || r.flowers.includes(id)));

/** Kupno albo zmiana kwiatka; to, ile razy go podlano, zostaje. */
export function buyFlower(r: RewardsState, earned: number, id: string, now: number): Buy {
  const item = FLOWERS.find((x) => x.id === id);
  if (item === undefined) return { ok: false, why: "Nie ma takiego kwiatka." };
  if (ownsFlower(r, id)) return { ok: true, state: { ...r, flower: id, at: now } };
  if (balanceOf(earned, r) < item.price) return { ok: false, why: `Brakuje ${item.price - balanceOf(earned, r)} ⭐.` };
  return { ok: true, state: { ...r, flowers: [...r.flowers, id], flower: id, at: now } };
}

/** Nowy kolor od razu trafia na wskazaną ścianę albo podłogę; kupiony maluje za darmo. */
export function paintRoom(r: RewardsState, earned: number, id: string, room: RoomId, on: Surface, now: number): Buy {
  const c = COLOURS.find((x) => x.id === id);
  if (c === undefined) return { ok: false, why: "Nie ma takiego koloru." };
  const has = r.colours.includes(id);
  if (!has && balanceOf(earned, r) < c.price) return { ok: false, why: `Brakuje ${c.price - balanceOf(earned, r)} ⭐.` };
  const paint: Paint = { ...r.paint, [room]: { ...r.paint[room], [on]: id } };
  return { ok: true, state: { ...r, colours: has ? r.colours : [...r.colours, id], paint, at: now } };
}

/** Powrót do zwykłych kolorów pokoju. */
export const unpaint = (r: RewardsState, room: RoomId, now: number): RewardsState => ({
  ...r,
  paint: { ...r.paint, [room]: {} },
  at: now,
});

/** Zdanie o kolorach — „The walls are pink and the floor is blue." Puste, gdy nic nie pomalowano. */
export function paintSentence(r: RewardsState, room: RoomId): string {
  const { wall, floor } = r.paint[room] ?? {};
  if (wall !== undefined && floor !== undefined) return `The walls are ${wall} and the floor is ${floor}.`;
  if (wall !== undefined) return `The walls are ${wall}.`;
  return floor === undefined ? "" : `The floor is ${floor}.`;
}

/** Pierwsze zwierzątko przychodzi w niezłej formie; zmiana na inne niczego nie resetuje. */
export const choosePet = (r: RewardsState, pet: PetKind, now: number): RewardsState =>
  r.pet === null && r.foodAt === 0 ? { ...r, pet, food: 3, hearts: 3, foodAt: now, heartsAt: now, at: now } : { ...r, pet, at: now };

export type Care = Pick<RewardsState, "food" | "foodAt" | "hearts" | "heartsAt">;

/** Najedzenie i humor w tej chwili, razem z momentem, od którego liczy się następny spadek. */
export function careNow(r: RewardsState, now: number): Care {
  const steps = Math.max(0, Math.floor((now - r.foodAt) / FOOD_EVERY));
  const food = Math.max(0, r.food - steps);
  const emptyAt = r.foodAt + r.food * FOOD_EVERY;
  let hearts = r.hearts;
  let t = r.heartsAt;
  while (hearts > 0) {
    const next = t + (t >= emptyAt ? HEART_EVERY / 2 : HEART_EVERY);
    if (next > now) break;
    t = next;
    hearts -= 1;
  }
  return { food, foodAt: food === 0 ? now : r.foodAt + steps * FOOD_EVERY, hearts, heartsAt: hearts === 0 ? now : t };
}

export function feed(r: RewardsState, earned: number, now: number): Buy {
  if (r.pet === null) return { ok: false, why: "Najpierw wybierz zwierzątko." };
  const care = careNow(r, now);
  if (care.food >= MAX_CARE) return { ok: false, why: "Jest już najedzone! 🍗" };
  if (balanceOf(earned, r) < FOOD_PRICE) return { ok: false, why: `Brakuje ${FOOD_PRICE - balanceOf(earned, r)} ⭐.` };
  const food = Math.min(MAX_CARE, care.food + FOOD_STEP);
  return { ok: true, state: { ...r, ...care, food, foodSpent: r.foodSpent + FOOD_PRICE, at: now } };
}

/** Zabawa: za darmo, jedno serduszko za dobrą odpowiedź. */
export function play(r: RewardsState, now: number): Buy {
  if (r.pet === null) return { ok: false, why: "Najpierw wybierz zwierzątko." };
  const care = careNow(r, now);
  if (care.hearts >= MAX_CARE) return { ok: false, why: "Jest bardzo szczęśliwe! 💖" };
  return { ok: true, state: { ...r, ...care, hearts: care.hearts + 1, at: now } };
}

/** Co zwierzątko mówi o sobie — z „to be". */
export const petMood = (c: Pick<Care, "food" | "hearts">): { en: string; needs: "food" | "play" | null } =>
  c.food <= 1
    ? { en: "I'm hungry!", needs: "food" }
    : c.hearts <= 1
      ? { en: "I'm sad. Play with me!", needs: "play" }
      : { en: c.food >= 4 && c.hearts >= 4 ? "I'm very happy!" : "I'm happy!", needs: null };

/** Zdanie o zwierzątku — z „have got", także w przeczeniu. */
export function petSentence(r: RewardsState, whose = "My"): string {
  const pet = r.pet ?? "cat";
  const worn = CLOTHES.filter((c) => r.wearing.includes(c.id)).map((c) => c.en);
  if (worn.length === 0) return `${whose} ${pet} hasn't got any clothes.`;
  const list = worn.length === 1 ? (worn[0] ?? "") : `${worn.slice(0, -1).join(", ")} and ${worn[worn.length - 1] ?? ""}`;
  return `${whose} ${pet} has got ${list}.`;
}

/** W ogrodzie i garażu nie stoją meble, więc puste miejsce opisuje „anything". */
const nothingIn = (room: RoomId): string => (room === "garden" || room === "garage" ? "anything" : "any furniture");

/** Zdanie o pokoju — z „there is / there isn't". */
export function roomSentence(r: RewardsState, room: RoomId = "bedroom"): string {
  const where = `in my ${ROOMS.find((x) => x.id === room)?.en ?? "room"}`;
  // Lampki (liczba mnoga) na końcu, żeby po „There is" stała liczba pojedyncza.
  const owned = ROOM_ITEMS.filter((x) => x.room === room && r.room.includes(x.id));
  const items = [...owned.filter((x) => x.id !== "lights"), ...owned.filter((x) => x.id === "lights")].map((x) => withArticle(x, levelOf(r, x.id)));
  if (items.length === 0) return `There isn't ${nothingIn(room)} ${where}.`;
  if (items.length === 1 && r.room.includes("lights") && room === "living") return `There are ${items[0] ?? ""} ${where}.`;
  if (items.length === 1) return `There is ${items[0] ?? ""} ${where}.`;
  return `There is ${items.slice(0, -1).join(", ")} and ${items[items.length - 1] ?? ""} ${where}.`;
}

const named = (x: RoomItem, level: number): string => (level > 0 ? `${UPGRADES[level - 1]?.en ?? ""} ${x.en}` : x.en);

/** Nazwa rzeczy razem z ulepszeniem: „bed", „new bed". */
export const itemName = (r: RewardsState, x: RoomItem): string => named(x, levelOf(r, x.id));

/** „a bed", „an armchair", „a new armchair"; lampki to liczba mnoga — „some lights". */
function withArticle(x: RoomItem, level: number): string {
  const name = named(x, level);
  if (x.id === "lights") return `some ${name}`;
  return /^[aeiou]/.test(name) ? `an ${name}` : `a ${name}`;
}

/** Dom pokazywany innym: meble, ulepszenia i zwierzątko w stroju — nic o wydatkach. */
export type Home = Pick<RewardsState, "room" | "levels" | "pet" | "wearing" | "paint" | "flower">;

export const homeOf = (r: RewardsState): Home => ({ room: r.room, levels: r.levels, pet: r.pet, wearing: r.wearing, paint: r.paint, flower: r.flower });

/** Kwiatek z cudzego domu; dom sprzed kwiatków ma stokrotkę. */
export const flowerOf = (raw: unknown): string => {
  const id = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>)["flower"] : null;
  return FLOWERS.find((f) => f.id === id)?.id ?? "daisy";
};

/** Cudzy dom z chmury, sprawdzony tak samo jak własny zapis; `null`, gdy nic tam nie ma. */
export function decodeHome(raw: unknown): RewardsState | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = decodeRewards({ ...raw, closet: (raw as Record<string, unknown>)["wearing"], colours: COLOURS.map((c) => c.id) });
  return r.room.length === 0 && r.pet === null ? null : r;
}

const listed = (items: readonly string[]): string =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1] ?? ""}`;

/** Zdanie o cudzym pokoju — z „has got / hasn't got". */
export function visitSentence(who: string, r: RewardsState, room: RoomId): string {
  const name = who.charAt(0).toUpperCase() + who.slice(1);
  const where = `in the ${ROOMS.find((x) => x.id === room)?.en ?? "room"}`;
  const items = ROOM_ITEMS.filter((x) => x.room === room && r.room.includes(x.id)).map((x) => withArticle(x, levelOf(r, x.id)));
  return items.length === 0 ? `${name} hasn't got ${nothingIn(room)} ${where}.` : `${name} has got ${listed(items)} ${where}.`;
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
  const room = ids(r["room"], ROOM_ITEMS);
  return {
    room,
    levels: decodeLevels(r["levels"], room),
    closet,
    wearing,
    pet,
    ...decodeCare(r),
    colours: ids(r["colours"], COLOURS),
    paint: decodePaint(r["paint"], ids(r["colours"], COLOURS)),
    foodSpent: Math.floor(num(r["foodSpent"])),
    avatars: ids(r["avatars"], AVATARS).filter((a) => (AVATARS.find((x) => x.id === a)?.price ?? 0) > 0),
    avatar: "star",
    ...decodeFlower(r),
    broken: ids(r["broken"], ROOM_ITEMS).filter((id) => room.includes(id)),
    wearDay: Math.floor(num(r["wearDay"])),
    repairSpent: Math.floor(num(r["repairSpent"])),
    at: num(r["at"]),
  };
}

function decodeFlower(r: Record<string, unknown>): Pick<RewardsState, "flowers" | "flower"> {
  const flowers = ids(r["flowers"], FLOWERS).filter((id) => id !== "daisy");
  const chosen = flowerOf(r);
  return { flowers, flower: flowers.includes(chosen) ? chosen : "daisy" };
}

/** Poziomy tylko dla posiadanych rzeczy i nie wyższe, niż istnieją. */
function decodeLevels(raw: unknown, room: readonly string[]): Record<string, number> {
  if (typeof raw !== "object" || raw === null) return {};
  const src = raw as Record<string, unknown>;
  const out: Record<string, number> = {};
  for (const id of room) {
    const n = Math.min(UPGRADES.length, Math.floor(num(src[id])));
    if (n > 0) out[id] = n;
  }
  return out;
}

const mergeLevels = (a: RewardsState, b: RewardsState): Record<string, number> => {
  const out: Record<string, number> = { ...a.levels };
  for (const [id, n] of Object.entries(b.levels)) out[id] = Math.max(out[id] ?? 0, n);
  return out;
};

/** Starszy zapis miał tylko serduszka z dnia `heartsDay` — z nich bierze się też najedzenie. */
function decodeCare(r: Record<string, unknown>): Care {
  const level = (v: unknown): number => Math.min(MAX_CARE, Math.floor(num(v)));
  const hearts = level(r["hearts"]);
  if (typeof r["foodAt"] === "number") return { food: level(r["food"]), foodAt: num(r["foodAt"]), hearts, heartsAt: num(r["heartsAt"]) };
  const day = typeof r["heartsDay"] === "string" ? dayNumber(r["heartsDay"]) : Number.NaN;
  const at = Number.isNaN(day) ? 0 : day * 86_400_000 + 12 * HOUR;
  return { food: hearts, foodAt: at, hearts, heartsAt: at };
}

function decodePaint(raw: unknown, owned: readonly string[]): Paint {
  if (typeof raw !== "object" || raw === null) return {};
  const out: Partial<Record<RoomId, Partial<Record<Surface, string>>>> = {};
  for (const { id } of ROOMS) {
    const p = (raw as Record<string, unknown>)[id];
    if (typeof p !== "object" || p === null) continue;
    const { wall, floor } = p as Record<string, unknown>;
    out[id] = {
      ...(typeof wall === "string" && owned.includes(wall) ? { wall } : {}),
      ...(typeof floor === "string" && owned.includes(floor) ? { floor } : {}),
    };
  }
  return out;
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
    levels: mergeLevels(a, b),
    closet,
    wearing: newer.wearing.filter((w) => closet.includes(w)),
    pet: newer.pet ?? a.pet ?? b.pet,
    food: newer.food,
    foodAt: newer.foodAt,
    hearts: newer.hearts,
    heartsAt: newer.heartsAt,
    colours: [...new Set([...a.colours, ...b.colours])],
    paint: newer.paint,
    foodSpent: Math.max(a.foodSpent, b.foodSpent),
    avatars: [...new Set([...a.avatars, ...b.avatars])],
    avatar: newer.avatar,
    flowers: [...new Set([...a.flowers, ...b.flowers])],
    flower: newer.flower,
    broken: newer.broken,
    wearDay: newer.wearDay,
    repairSpent: Math.max(a.repairSpent, b.repairSpent),
    at: Math.max(a.at, b.at),
  };
}
