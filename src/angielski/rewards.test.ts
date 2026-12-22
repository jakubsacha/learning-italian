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
  heartsNow,
  mergeRewards,
  petSentence,
  roomSentence,
  spentOf,
  wear,
  weekKey,
} from "./rewards";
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

  it("ulepszanie: new, potem cool, za cenę i dwie ceny; zdanie z przymiotnikiem", () => {
    let r = { ...EMPTY_REWARDS, room: ["armchair"] };
    expect(roomSentence(r, "living")).toContain("There is an armchair");
    expect(upgradeRoom(EMPTY_REWARDS, 100, "bed", 1)).toEqual({ ok: false, why: "Najpierw to kup." });
    expect(upgradeRoom(r, 17, "armchair", 1)).toEqual({ ok: false, why: "Brakuje 1 ⭐." });
    for (const [spent, word] of [[18, "new"], [36, "cool"]] as const) {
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
    expect(levelOf(m, "bed")).toBe(2);
    expect(levelOf(m, "desk")).toBe(1);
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

  it("karmienie dodaje serduszka, które spadają o jedno dziennie", () => {
    const cat = choosePet(EMPTY_REWARDS, "dog", 1);
    expect(feed(EMPTY_REWARDS, 10, "2026-12-20", 1)).toEqual({ ok: false, why: "Najpierw wybierz zwierzątko." });
    const f = feed(cat, 10, "2026-12-20", 2);
    if (!f.ok) throw new Error(f.why);
    expect(heartsNow(f.state, "2026-12-20")).toBe(2);
    expect(heartsNow(f.state, "2026-12-21")).toBe(1);
    expect(heartsNow(f.state, "2026-12-25")).toBe(0);
    expect(spentOf(f.state)).toBe(FOOD_PRICE);
    let full = f.state;
    for (let i = 0; i < 3; i++) {
      const again = feed(full, 100, "2026-12-20", 3);
      if (again.ok) full = again.state;
    }
    expect(heartsNow(full, "2026-12-20")).toBe(5);
    expect(feed(full, 100, "2026-12-20", 4)).toEqual({ ok: false, why: "Jest już najedzone! 💖" });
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
    expect(scoreOf(m, "2026-W52")).toEqual({ stars: 30, week: "2026-W52", weekStars: 3, avatar: "star" });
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
