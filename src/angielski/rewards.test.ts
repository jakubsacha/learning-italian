import { describe, expect, it } from "vitest";
import {
  AVATARS,
  UPGRADES,
  levelOf,
  nextUpgrade,
  upgradeRoom,
  CLOTHES,
  avatarEmoji,
  buyAvatar,
  EMPTY_REWARDS,
  FOOD_PRICE,
  ROOM_ITEMS,
  balanceOf,
  buyClothes,
  buyRoom,
  choosePet,
  dayKey,
  decodeRewards,
  feed,
  COLOURS,
  FOOD_EVERY,
  HEART_EVERY,
  careNow,
  decodeHome,
  paintRoom,
  paintSentence,
  petMood,
  play,
  unpaint,
  FLOWERS,
  buyFlower,
  flowerOf,
  flowerSentence,
  visitSentence,
  ageHome,
  brokenSentence,
  dayNumber,
  maxBroken,
  repair,
  repairPrice,
  wearPerDay,
  homeOf,
  mergeRewards,
  petSentence,
  roomSentence,
  spentOf,
  wear,
  weekKey,
} from "./rewards";
import { ANSWERS, playQuestion } from "./pet-play";
import { decodePace, earn, everyNth, mergePace, paid } from "./pace";
import { ART } from "./art";
import { decodeSnapshot, fromStore, merge, scoreOf, toStore } from "./snapshot";
import { KEYS } from "./storage";
import { memoryStore } from "../storage/stores";
import { ranking, type Score } from "./cloud";

describe("sklepik", () => {
  it("każda rzecz ma rysunek i cenę", () => {
    for (const i of [...ROOM_ITEMS, ...CLOTHES]) {
      expect(ART[i.art], i.id).toBeDefined();
      expect(i.price).toBeGreaterThan(0);
    }
  });

  it("kupno kosztuje gwiazdki, a bez nich odmawia z powodem", () => {
    const r1 = buyRoom(EMPTY_REWARDS, 10, "bed", 1);
    if (!r1.ok) throw new Error(r1.why);
    expect(spentOf(r1.state)).toBe(8);
    expect(balanceOf(10, r1.state)).toBe(2);
    const r2 = buyRoom(r1.state, 10, "wardrobe", 2);
    expect(r2).toEqual({ ok: false, why: "Brakuje 4 ⭐." });
    expect(buyRoom(r1.state, 10, "bed", 3)).toEqual({ ok: false, why: "Już to masz." });
  });

  it("nowe ubranie od razu się zakłada, a na jedno miejsce wchodzi tylko jedno", () => {
    let r = choosePet(EMPTY_REWARDS, "cat", 1);
    for (const id of ["cap", "jumper", "boots", "dress"]) {
      const b = buyClothes(r, 100, id, 2);
      if (!b.ok) throw new Error(b.why);
      r = b.state;
    }
    expect([...r.wearing].sort()).toEqual(["boots", "cap", "dress"]);
    expect(petSentence(r)).toBe("My cat has got a cap, a dress and boots.");
    r = wear(r, "jumper", 3);
    expect(r.wearing).not.toContain("dress");
    r = wear(wear(wear(r, "jumper", 4), "cap", 5), "boots", 6);
    expect(petSentence(r)).toBe("My cat hasn't got any clothes.");
  });

  it("ulepszanie: new, cool, beautiful za cenę, dwie i cztery; zdanie z przymiotnikiem", () => {
    let r = { ...EMPTY_REWARDS, room: ["armchair"] };
    expect(roomSentence(r, "living")).toContain("There is an armchair");
    expect(upgradeRoom(EMPTY_REWARDS, 100, "bed", 1)).toEqual({ ok: false, why: "Najpierw to kup." });
    expect(upgradeRoom(r, 17, "armchair", 1)).toEqual({ ok: false, why: "Brakuje 1 ⭐." });
    for (const [spent, word] of [[18, "new"], [36, "cool"], [72, "beautiful"]] as const) {
      const u = upgradeRoom(r, 100, "armchair", 1);
      if (!u.ok) throw new Error(u.why);
      r = { ...u.state, room: ["armchair"] };
      expect(spentOf(r)).toBe(spent);
      expect(roomSentence(r, "living")).toBe(`There is a ${word} armchair in my living room.`);
    }
    expect(upgradeRoom(r, 999, "armchair", 1).ok).toBe(false);
    const item = ROOM_ITEMS.find((i) => i.id === "armchair");
    expect(item && nextUpgrade(r, item)).toBeNull();
  });

  it("poziomy: odczyt odrzuca śmieci, scalanie bierze wyższy", () => {
    const d = decodeRewards({ room: ["bed", "desk"], levels: { bed: 9, desk: "x", sofa: 1 } });
    expect(d.levels).toEqual({ bed: UPGRADES.length });
    const m = mergeRewards({ ...d, levels: { bed: 1, desk: 1 }, at: 9 }, d);
    expect(levelOf(m, "bed")).toBe(3);
    expect(levelOf(m, "desk")).toBe(1);
  });

  it("ogród i garaż: własne zdania; cały dom na maksa mieści się w limicie bazy", () => {
    expect(new Set(ROOM_ITEMS.map((i) => i.id)).size).toBe(ROOM_ITEMS.length);
    expect(roomSentence(EMPTY_REWARDS, "garden")).toBe("There isn't anything in my garden.");
    expect(visitSentence("ola", EMPTY_REWARDS, "garage")).toBe("Ola hasn't got anything in the garage.");
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["car", "bike"] }, "garage")).toBe("There is a car and a bike in my garage.");
    const all = ROOM_ITEMS.map((i) => i.id);
    const home = homeOf({ ...EMPTY_REWARDS, room: all, levels: Object.fromEntries(all.map((id) => [id, 3])), wearing: CLOTHES.map((c) => c.id) });
    expect(JSON.stringify(home, null, 1).length).toBeLessThan(5000);
  });

  it("kwiatek: stokrotka za darmo, inne za gwiazdki, rośnie od podlewania", () => {
    expect(buyFlower(EMPTY_REWARDS, 5, "rose", 1)).toEqual({ ok: false, why: "Brakuje 15 ⭐." });
    const b = buyFlower(EMPTY_REWARDS, 20, "rose", 1);
    if (!b.ok) throw new Error(b.why);
    expect(spentOf(b.state)).toBe(20);
    const back = buyFlower(b.state, 20, "daisy", 2);
    if (!back.ok) throw new Error(back.why);
    expect(back.state).toMatchObject({ flower: "daisy", flowers: ["rose"] });
    expect(decodeRewards(JSON.parse(JSON.stringify(b.state)))).toEqual(b.state);
    expect(decodeRewards({ flower: "rose" }).flower).toBe("daisy");
    expect(mergeRewards(b.state, { ...EMPTY_REWARDS, flowers: ["tulip"] })).toMatchObject({ flower: "rose", flowers: ["rose", "tulip"] });
    expect([flowerOf(homeOf(b.state)), flowerOf({}), flowerOf(null)]).toEqual(["rose", "daisy", "daisy"]);
    expect([0, 5, 20].map((n) => flowerSentence("Ola's", "rose", n))).toEqual(["Ola's rose is small.", "Ola's rose is big.", "Ola's rose is huge."]);
    expect(FLOWERS.filter((f) => f.price === 0)).toHaveLength(1);
  });

  it("rzeczy się psują: kilka dziennie, z limitem, tak samo na każdym urządzeniu, i nic nie znika", () => {
    const all = ROOM_ITEMS.map((i) => i.id);
    const day = dayNumber("2026-12-23");
    const r = { ...EMPTY_REWARDS, room: all, at: 5 };
    expect([2, 3, 12, 30, 52].map(wearPerDay)).toEqual([0, 1, 1, 3, 5]);
    const first = ageHome(r, day);
    expect(first).toMatchObject({ broken: [], wearDay: day });
    const next = ageHome(first, day + 1);
    expect(next.broken).toHaveLength(5);
    expect(next.at).toBe(5);
    expect(ageHome(next, day + 1)).toBe(next);
    expect(ageHome({ ...first, room: [...all].reverse() }, day + 1).broken).toEqual(next.broken);
    expect(ageHome(next, day + 2).broken.slice(0, 5)).toEqual(next.broken);
    const holiday = ageHome(first, day + 60);
    expect(holiday.broken).toHaveLength(maxBroken(52));
    expect(new Set(holiday.broken).size).toBe(10);
    expect(holiday.room).toEqual(all);
    expect(ageHome(EMPTY_REWARDS, day)).toBe(EMPTY_REWARDS);
  });

  it("naprawa kosztuje jedną dziesiątą ceny; zepsutego nie da się ulepszyć; scalanie nie cofa naprawy", () => {
    const r = { ...EMPTY_REWARDS, room: ["sofa", "tv", "lights"], levels: { sofa: 1 }, broken: ["sofa", "tv"], wearDay: 9, at: 1 };
    const spent = spentOf(r);
    expect(brokenSentence(r, "living")).toBe("The TV and the sofa are broken.");
    expect(brokenSentence({ ...r, broken: ["sofa"] }, "living")).toBe("The sofa is broken.");
    expect(brokenSentence({ ...r, broken: ["lights"] }, "living")).toBe("The lights are broken.");
    expect(brokenSentence(r, "kitchen")).toBe("");
    expect(upgradeRoom(r, 999, "sofa", 2)).toEqual({ ok: false, why: "Najpierw to napraw. 🔧" });
    expect(repair(r, spent + 1, "sofa", 2)).toEqual({ ok: false, why: "Brakuje 1 ⭐." });
    const f = repair(r, 999, "sofa", 2);
    if (!f.ok) throw new Error(f.why);
    expect(spentOf(f.state)).toBe(spent + 2);
    expect(f.state).toMatchObject({ broken: ["tv"], levels: { sofa: 1 } });
    expect(mergeRewards(r, f.state)).toMatchObject({ broken: ["tv"], repairSpent: 2 });
    expect(decodeRewards(JSON.parse(JSON.stringify(f.state)))).toEqual(f.state);
    expect(decodeRewards({ room: ["bed"], broken: ["sofa", "bed", 3] }).broken).toEqual(["bed"]);
    expect(ROOM_ITEMS.every((i) => repairPrice(i) >= 1)).toBe(true);
  });

  it("tempo: 30 gwiazdek dziennie w całości, potem co druga i co trzecia, od jutra znów wszystkie", () => {
    expect([12, 30, 31, 32, 90, 92, 93].map(paid)).toEqual([12, 30, 30, 31, 60, 60, 61]);
    let p = { d: "", n: 0 };
    let sum = 0;
    for (let i = 0; i < 50; i++) {
      const e = earn(p, 1, "2026-12-23");
      p = e.pace;
      sum += e.stars;
    }
    expect(sum).toBe(40);
    expect([everyNth(p, "2026-12-23"), everyNth(p, "2026-12-24")]).toEqual([2, 1]);
    expect(earn(p, 3, "2026-12-24")).toEqual({ pace: { d: "2026-12-24", n: 3 }, stars: 3 });
    expect(mergePace(p, { d: "2026-12-23", n: 70 }).n).toBe(70);
    expect(decodePace({ d: "x", n: 5 })).toEqual({ d: "", n: 0 });
  });

  it("lampki to liczba mnoga", () => {
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["lights"] }, "living")).toBe("There are some lights in my living room.");
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["lights", "tv"] }, "living")).toBe("There is a TV and some lights in my living room.");
  });

  it("dres zajmuje też nogi: zdejmuje dżinsy, a dżinsy zdejmują dres", () => {
    const r = { ...EMPTY_REWARDS, closet: ["tracksuit", "jeans", "cap"], wearing: ["jeans", "cap"] };
    const t = wear(r, "tracksuit", 1);
    expect([...t.wearing].sort()).toEqual(["cap", "tracksuit"]);
    expect([...wear(t, "jeans", 2).wearing].sort()).toEqual(["cap", "jeans"]);
  });

  it("opieka: najedzenie i humor spadają z czasem, głodne smutnieje szybciej, ale nic nie ginie", () => {
    const t0 = 1_800_000_000_000;
    const cat = choosePet(EMPTY_REWARDS, "cat", t0);
    expect(careNow(cat, t0)).toMatchObject({ food: 3, hearts: 3 });
    expect(careNow(cat, t0 + FOOD_EVERY - 1).food).toBe(3);
    expect(careNow(cat, t0 + FOOD_EVERY)).toMatchObject({ food: 2, hearts: 3 });
    expect(careNow(cat, t0 + HEART_EVERY).hearts).toBe(2);
    // po 18 h miska jest pusta: kolejne serduszko (od 16 h) spada jeszcze zwyczajnie w 24 h, następne już po 4 h
    expect(careNow(cat, t0 + 24 * 3_600_000).hearts).toBe(0);
    const hungry = { ...cat, food: 0, hearts: 3 };
    expect(careNow(hungry, t0 + HEART_EVERY / 2).hearts).toBe(2);
    const later = careNow(cat, t0 + 400 * 24 * 3_600_000);
    expect(later).toMatchObject({ food: 0, hearts: 0 });
    // zmiana zwierzątka nie dolewa za darmo
    expect(careNow(choosePet(cat, "dog", t0 + FOOD_EVERY), t0 + FOOD_EVERY).food).toBe(2);
  });

  it("karmienie kosztuje i nie gubi rozpoczętych godzin; zabawa jest za darmo", () => {
    const t0 = 1_800_000_000_000;
    expect(feed(EMPTY_REWARDS, 10, t0)).toEqual({ ok: false, why: "Najpierw wybierz zwierzątko." });
    const cat = choosePet(EMPTY_REWARDS, "cat", t0);
    const t1 = t0 + 1.5 * FOOD_EVERY;
    const f = feed(cat, 10, t1);
    if (!f.ok) throw new Error(f.why);
    expect(spentOf(f.state)).toBe(FOOD_PRICE);
    expect(careNow(f.state, t1).food).toBe(4);
    expect(careNow(f.state, t0 + 2 * FOOD_EVERY).food).toBe(3);
    expect(feed(cat, 1, t0)).toEqual({ ok: false, why: "Brakuje 1 ⭐." });
    const full = feed(f.state, 10, t1);
    if (!full.ok) throw new Error(full.why);
    expect(feed(full.state, 100, t1).ok).toBe(false);
    let p = cat;
    for (let i = 0; i < 2; i++) {
      const x = play(p, t0);
      if (!x.ok) throw new Error(x.why);
      p = x.state;
    }
    expect(careNow(p, t0).hearts).toBe(5);
    expect(spentOf(p)).toBe(0);
    expect(play(p, t0).ok).toBe(false);
    expect(petMood({ food: 1, hearts: 5 }).needs).toBe("food");
    expect(petMood({ food: 3, hearts: 1 }).needs).toBe("play");
    expect(petMood({ food: 3, hearts: 3 }).needs).toBeNull();
  });

  it("starszy zapis z serduszkami na dzień dalej działa", () => {
    const r = decodeRewards({ pet: "cat", hearts: 4, heartsDay: "2026-12-22" });
    const at = Date.UTC(2026, 11, 22, 12);
    expect(r).toMatchObject({ food: 4, hearts: 4, foodAt: at, heartsAt: at });
    expect(decodeRewards(JSON.parse(JSON.stringify(r)))).toEqual(r);
  });

  it("malowanie: kolor kupuje się raz, działa w każdym pokoju, zdanie z is / are", () => {
    const a = paintRoom(EMPTY_REWARDS, 6, "pink", "bedroom", "wall", 1);
    if (!a.ok) throw new Error(a.why);
    expect(paintSentence(a.state, "bedroom")).toBe("The walls are pink.");
    const b = paintRoom(a.state, 6, "pink", "kitchen", "floor", 2);
    if (!b.ok) throw new Error(b.why);
    expect(spentOf(b.state)).toBe(6);
    expect(paintSentence(b.state, "kitchen")).toBe("The floor is pink.");
    expect(paintRoom(b.state, 6, "gold", "kitchen", "wall", 3)).toEqual({ ok: false, why: "Brakuje 30 ⭐." });
    expect(paintSentence(unpaint(b.state, "bedroom", 4), "bedroom")).toBe("");
    // niekupiony kolor i śmieci odpadają; w cudzym domu kolory widać
    expect(decodeRewards({ colours: ["pink"], paint: { bedroom: { wall: "gold", floor: "pink" }, piwnica: { wall: "pink" } } }).paint).toEqual({ bedroom: { floor: "pink" } });
    expect(decodeHome({ room: ["bed"], paint: { bedroom: { wall: "gold", floor: "url(x)" } } })?.paint).toEqual({ bedroom: { wall: "gold" } });
    const m = mergeRewards({ ...a.state, at: 9 }, { ...EMPTY_REWARDS, colours: ["blue"], at: 1 });
    expect([...m.colours].sort()).toEqual(["blue", "pink"]);
    expect(m.paint).toEqual(a.state.paint);
    expect(new Set(COLOURS.map((c) => c.pl)).size).toBe(COLOURS.length);
  });

  it("zdanie o pokoju z there is", () => {
    expect(roomSentence(EMPTY_REWARDS)).toBe("There isn't any furniture in my bedroom.");
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["bed"] })).toBe("There is a bed in my bedroom.");
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["bed", "desk"] })).toBe("There is a bed and a desk in my bedroom.");
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["bed", "fridge", "kettle"] }, "kitchen")).toBe("There is a fridge and a kettle in my kitchen.");
    expect(roomSentence({ ...EMPTY_REWARDS, room: ["armchair"] }, "living")).toBe("There is an armchair in my living room.");
  });

  it("odczyt odrzuca śmieci, scalanie niczego nie zabiera", () => {
    expect(decodeRewards({ room: ["bed", "rakieta"], closet: ["cap"], wearing: ["cap", "boots"], pet: "smok", hearts: 9 })).toMatchObject({
      room: ["bed"],
      closet: ["cap"],
      wearing: ["cap"],
      pet: null,
      hearts: 5,
    });
    const a = { ...EMPTY_REWARDS, room: ["bed"], closet: ["cap"], wearing: ["cap"], pet: "cat" as const, at: 10, foodSpent: 4 };
    const b = { ...EMPTY_REWARDS, room: ["desk"], closet: ["boots"], wearing: ["boots"], pet: "dog" as const, at: 20, foodSpent: 2 };
    const m = mergeRewards(a, b);
    expect([...m.room].sort()).toEqual(["bed", "desk"]);
    expect([...m.closet].sort()).toEqual(["boots", "cap"]);
    expect(m.wearing).toEqual(["boots"]);
    expect(m.pet).toBe("dog");
    expect(m.foodSpent).toBe(4);
  });

  it("daty: dzień i tydzień ISO (od poniedziałku)", () => {
    expect(dayKey(new Date(2026, 11, 22))).toBe("2026-12-22");
    expect(weekKey(new Date(2026, 11, 22))).toBe("2026-W52");
    expect(weekKey(new Date(2026, 11, 28))).toBe("2026-W53");
    expect(weekKey(new Date(2027, 0, 4))).toBe("2027-W01");
  });
});

describe("zabawa ze zwierzątkiem", () => {
  it("odpowiedź zgadza się ze strojem i z czasownikiem w pytaniu", () => {
    const r = { ...EMPTY_REWARDS, pet: "cat" as const, closet: ["cap", "boots"], wearing: ["cap"] };
    const seen = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const q = playQuestion(r, Math.random);
      seen.add(q.answer);
      if (q.text.startsWith("Is ")) expect(q.answer).toBe(q.text === "Is your pet a cat?" ? "Yes, it is." : "No, it isn't.");
      else expect(q.answer).toBe(q.text === "Has your cat got a cap?" ? "Yes, it has." : "No, it hasn't.");
    }
    expect(seen.size).toBe(ANSWERS.length);
  });
});

describe("awatary", () => {
  it("gwiazdka jest darmowa; kupno kosztuje i od razu wybiera; kupiony można wybrać za darmo", () => {
    expect(AVATARS[0]?.price).toBe(0);
    for (const a of AVATARS) expect(a.id).toMatch(/^[a-z]{1,20}$/);
    const fox = buyAvatar(EMPTY_REWARDS, 10, "fox", 1);
    if (!fox.ok) throw new Error(fox.why);
    expect(fox.state.avatar).toBe("fox");
    expect(balanceOf(10, fox.state)).toBe(5);
    const back = buyAvatar(fox.state, 10, "star", 2);
    if (!back.ok) throw new Error(back.why);
    expect(back.state.avatar).toBe("star");
    const again = buyAvatar(back.state, 10, "fox", 3);
    if (!again.ok) throw new Error(again.why);
    expect(balanceOf(10, again.state)).toBe(5);
    expect(buyAvatar(EMPTY_REWARDS, 3, "crown", 4)).toEqual({ ok: false, why: "Brakuje 22 ⭐." });
    expect(avatarEmoji("fox")).toBe("🦊");
    expect(avatarEmoji("nieznany")).toBe("⭐");
  });

  it("odczyt nie pozwala wybrać niekupionego awatara, scalanie sumuje kupione", () => {
    expect(decodeRewards({ avatar: "crown" }).avatar).toBe("star");
    expect(decodeRewards({ avatars: ["crown"], avatar: "crown" }).avatar).toBe("crown");
    const m = mergeRewards({ ...EMPTY_REWARDS, avatars: ["fox"], avatar: "fox", at: 1 }, { ...EMPTY_REWARDS, avatars: ["cat"], avatar: "cat", at: 2 });
    expect([...m.avatars].sort()).toEqual(["cat", "fox"]);
    expect(m.avatar).toBe("cat");
  });
});

describe("zapis w chmurze: zrzut i scalanie", () => {
  it("zrzut zapisu i odtworzenie z niego dają to samo", () => {
    const a = memoryStore();
    a.write(KEYS.stars, 42);
    a.write(KEYS.known, ["cap", "bed"]);
    a.write(KEYS.week, { k: "2026-W52", n: 7 });
    a.write(KEYS.rewards, { room: ["bed"], at: 5 });
    const snap = fromStore(a);
    const b = memoryStore();
    toStore(b, JSON.parse(JSON.stringify(snap)));
    expect(fromStore(b)).toEqual(snap);
    expect(decodeSnapshot(JSON.parse(JSON.stringify(snap)))).toEqual(snap);
    expect(decodeSnapshot("zepsute")).toBeNull();
  });

  it("po wyczyszczeniu przeglądarki scalenie z chmurą przywraca wszystko", () => {
    const cloud = memoryStore();
    cloud.write(KEYS.stars, 90);
    cloud.write(KEYS.known, ["cap"]);
    cloud.write(KEYS.have, { passes: { forms: 2 }, best: { forms: 10 }, unlocked: false });
    cloud.write(KEYS.check, { best: 21, runs: 3 });
    const wiped = fromStore(memoryStore());
    const merged = merge(wiped, fromStore(cloud));
    expect(merged.stars).toBe(90);
    expect(merged.known).toEqual(["cap"]);
    expect(merged.have.passes.forms).toBe(2);
    expect(merged.check).toEqual({ best: 21, runs: 3 });
  });

  it("dwa urządzenia: gwiazdki biorą większą liczbę, słówka się sumują, tydzień nowszy", () => {
    const x = fromStore(memoryStore());
    const a = { ...x, stars: 30, known: ["cap"], week: { k: "2026-W51", n: 9 } };
    const b = { ...x, stars: 25, known: ["bed"], week: { k: "2026-W52", n: 3 } };
    const m = merge(a, b);
    expect(m.stars).toBe(30);
    expect([...m.known].sort()).toEqual(["bed", "cap"]);
    expect(m.week).toEqual({ k: "2026-W52", n: 3 });
    expect(scoreOf(m, "2026-W52")).toEqual({ stars: 30, week: "2026-W52", weekStars: 3, avatar: "star", home: homeOf(m.rewards) });
    expect(scoreOf(m, "2026-W53").weekStars).toBe(0);
  });
});

describe("ranking", () => {
  const scores: Score[] = [
    { username: "ola", stars: 40, week: "2026-W52", weekStars: 5, avatar: "star" },
    { username: "kuba", stars: 30, week: "2026-W52", weekStars: 12, avatar: "star" },
    { username: "ala", stars: 30, week: "2026-W51", weekStars: 50, avatar: "star" },
    { username: "zero", stars: 0, week: "2026-W52", weekStars: 0, avatar: "star" },
  ];

  it("tydzień: tylko gwiazdki z bieżącego tygodnia; ogólny: wszystkie; zera nie ma", () => {
    expect(ranking(scores, "week", "2026-W52").map((s) => s.username)).toEqual(["kuba", "ola"]);
    expect(ranking(scores, "all", "2026-W52").map((s) => s.username)).toEqual(["ola", "ala", "kuba"]);
  });
});
