<!--
  Powłoka: widoki (nauka, nagrody, ranking, konto), działy jak w podręczniku
  (Unit 2, Unit 3 z dwoma blokami, Unit 4, Extra), zakładki zależne od bloku, gwiazdki.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { CloudSync } from "../sync.svelte.js";
  import { CARDS, sectionsOf, type Unit } from "../words.js";
  import Rewards from "./Rewards.svelte";
  import Ranking from "./Ranking.svelte";
  import Account from "./Account.svelte";
  import { avatarEmoji } from "../rewards.js";
  import Today from "./Today.svelte";
  import Review from "./Review.svelte";
  import Flash from "./Flash.svelte";
  import Game from "./Game.svelte";
  import List from "./List.svelte";
  import Point from "./Point.svelte";
  import Questions from "./Questions.svelte";
  import Rooms from "./Rooms.svelte";
  import Where from "./Where.svelte";
  import There from "./There.svelte";
  import Dialog from "./Dialog.svelte";
  import Check from "./Check.svelte";
  import Have from "./Have.svelte";
  import HaveRules from "./HaveRules.svelte";
  import Tree from "./Tree.svelte";
  import { untrack } from "svelte";

  type Props = { app: English; sync: CloudSync };
  let { app, sync }: Props = $props();

  type View = "learn" | "review" | "rewards" | "ranking" | "account";
  let view = $state<View>("learn");
  let part = $state<"room" | "pet" | "avatar" | "flower">("room");
  const VIEWS: readonly (readonly [View, string])[] = [
    ["learn", "📚 Nauka"],
    ["rewards", "🎁 Nagrody"],
    ["ranking", "🏆 Ranking"],
    ["account", "👤 Konto"],
  ];

  /** Działy jak w podręczniku; Unit 3 ma dwa bloki: słówka z zeszytu i There is / are. */
  type Group = { readonly id: string; readonly label: string; readonly units: readonly Unit[] };
  const GROUPS: readonly Group[] = [
    { id: "2", label: "Unit 2", units: [2] },
    { id: "3", label: "Unit 3", units: [3, "there"] },
    { id: "4", label: "Unit 4", units: ["have"] },
    { id: "extra", label: "🎄 Extra", units: ["xmas"] },
  ];
  const SUB_LABEL: Readonly<Record<string, string>> = { "3": "🏠 Pokoje i meble", there: "🔎 There is / are" };
  const group = $derived(GROUPS.find((g) => g.units.includes(app.unit)) ?? (GROUPS[0] as Group));

  $effect(() => {
    const t = setInterval(() => ((app.tick += 1), app.age()), 60_000);
    return () => clearInterval(t);
  });

  // Komunikat (np. zrobione zadanie dnia) sam znika po chwili.
  $effect(() => {
    if (app.cheer === "") return;
    const t = setTimeout(() => (app.cheer = ""), 5000);
    return () => clearTimeout(t);
  });

  let shared = $state("");

  /** Link do wysłania: na telefonie systemowe „Udostępnij", gdzie indziej kopia do schowka. */
  async function share(): Promise<void> {
    const url = location.origin + location.pathname;
    const data = { title: "Angielski", text: "Fiszki i gry ze słówkami z angielskiego 🇬🇧", url };
    try {
      if (navigator.share !== undefined) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      shared = "Skopiowano link! Wklej go koleżankom i kolegom.";
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      shared = url;
    }
  }

  type Tab =
    | "cards"
    | "game"
    | "point"
    | "ask"
    | "rooms"
    | "where"
    | "there"
    | "dialog"
    | "test"
    | "list"
    | "have"
    | "haverules"
    | "tree";
  // Blok „Be / have got" nie ma fiszek — zaczyna od swojej ścieżki.
  let tab = $state<Tab>(untrack(() => (app.unit === "have" ? "have" : "cards")));
  /** Gramatyka z Unitu 2 zostaje przy nim; Unit 3 ma tylko swoje słówka i pokoje. */
  const TABS = $derived<readonly (readonly [Tab, string])[]>(
    app.unit === 2
      ? [
          ["cards", "🃏 Fiszki"],
          ["game", "🎮 Gra"],
          ["point", "👉 This/That"],
          ["ask", "❓ Pytania"],
          ["list", "📖 Słówka"],
        ]
      : app.unit === 3
        ? [
            ["cards", "🃏 Fiszki"],
            ["game", "🎮 Gra"],
            ["rooms", "🏠 Pokoje"],
            ["list", "📖 Słówka"],
          ]
        : app.unit === "there"
          ? [
              ["cards", "🃏 Fiszki"],
              ["game", "🎮 Gra"],
              ["list", "📖 Słówka"],
              ["where", "📍 Gdzie?"],
              ["there", "🔎 There is"],
              ["dialog", "🚪 Dialog"],
              ["test", "🏁 Test"],
            ]
          : app.unit === "have"
            ? [
                ["have", "🗺️ Ćwiczenia"],
                ["haverules", "📒 Ściąga"],
              ]
            : [
                ["cards", "🃏 Fiszki"],
                ["game", "🎮 Gra"],
                ["tree", "🎄 Choinka"],
                ["list", "📖 Słówka"],
              ],
  );

  /** Zakładki, w których nie ma wyboru działów słówek — mają własny materiał. */
  const OWN_MATERIAL: readonly Tab[] = ["point", "ask", "rooms", "where", "there", "dialog", "test", "have", "haverules", "tree"];

  const SOURCE: Readonly<Record<string, string>> = {
    "2": "Słówka z „Wordlist” Unit 2 · lekcje 2.1, 2.2, 2.4, 2.5",
    "3": "Unit 3 · pokoje i meble z zeszytu",
    there: "Unit 3 · Check yourself! i Practise More (s. 35–37)",
    have: "Unit 4 · to be i have got: najpierw odróżnianie i odmiana, potem przeczenia i pytania",
    xmas: "Słówka świąteczne z zeszytu · Merry Christmas! 🎄",
  };

  function setUnit(u: Unit): void {
    app.setUnit(u);
    if (!TABS.some(([id]) => id === tab)) tab = TABS[0]?.[0] ?? "cards";
  }

  /** Ostatnio używany blok w każdym dziale — powrót do Unitu 3 wraca tam, gdzie się skończyło. */
  let lastInGroup = $state<Record<string, Unit>>({});

  function setGroup(g: Group): void {
    if (g.units.includes(app.unit)) return;
    lastInGroup = { ...lastInGroup, [group.id]: app.unit };
    setUnit(lastInGroup[g.id] ?? (g.units[0] as Unit));
  }
</script>

<!-- Powrót do karty: może ktoś w międzyczasie podlał kwiatek. -->
<svelte:document onvisibilitychange={() => { if (document.hidden) return; app.age(); void sync.collect(); }} />

<div class="en-wrap">
  <div role="status">{#if app.cheer !== ""}<p class="cheer" data-test="cheer">{app.cheer}</p>{/if}</div>
  <header class="en-top">
    <h1>🇬🇧 Angielski</h1>
    <button class="stars-count" title="Gwiazdki do wydania w sklepiku" data-test="stars" onclick={() => (view = "rewards")}>⭐ {app.balance}</button>
  </header>

  <nav class="views" aria-label="Widok">
    {#each VIEWS as [id, label] (id)}
      <button aria-pressed={view === id || (view === "review" && id === "learn")} data-view={id} onclick={() => (view = id)}>
        {id === "account" && sync.user !== null ? `${avatarEmoji(app.rewards.avatar)} ${sync.user}` : label}
      </button>
    {/each}
  </nav>

  {#if view === "rewards"}
    <section class="en-panel" data-test="panel-rewards"><Rewards {app} {sync} bind:part /></section>
  {:else if view === "ranking"}
    <section class="en-panel" data-test="panel-ranking"><Ranking {app} {sync} onaccount={() => (view = "account")} /></section>
  {:else if view === "account"}
    <section class="en-panel" data-test="panel-account"><Account {sync} /></section>
  {:else if view === "review"}
    <section class="en-panel" data-test="panel-review"><Review {app} onclose={() => (view = "learn")} /></section>
  {:else}
  <Today {app} ongo={setUnit} onreview={() => (view = "review")} onpet={() => ((part = "pet"), (view = "rewards"))} onrepair={() => ((part = "room"), (view = "rewards"))} />
  <div class="units" role="group" aria-label="Dział">
    {#each GROUPS as g (g.id)}
      {#if g.units.length === 1}
        <button aria-pressed={group.id === g.id} data-group={g.id} data-unit={g.units[0]} onclick={() => setGroup(g)}>{g.label}</button>
      {:else}
        <button aria-pressed={group.id === g.id} data-group={g.id} onclick={() => setGroup(g)}>{g.label}</button>
      {/if}
    {/each}
  </div>
  {#if group.units.length > 1}
    <div class="dir subunits" role="group" aria-label="Blok">
      {#each group.units as u (u)}
        <button aria-pressed={app.unit === u} data-unit={u} onclick={() => setUnit(u)}>{SUB_LABEL[String(u)]}</button>
      {/each}
    </div>
  {/if}

  <!-- Działy dotyczą słówek; wskazywanie, pytania i pokoje mają własne zadania. -->
  {#if !OWN_MATERIAL.includes(tab) && sectionsOf(app.unit).length > 1}
  <div class="chips-head">
    <span>Co ćwiczymy?</span>
    <button class="chip-all" aria-pressed={app.active.size === sectionsOf(app.unit).length} onclick={() => app.selectAll()}>
      ✨ wszystko
    </button>
  </div>
  <div class="chips" class:three={app.unit === 3} role="group" aria-label="Działy">
    {#each sectionsOf(app.unit) as s (s.id)}
      <button class="chip" aria-pressed={app.active.has(s.id)} data-section={s.id} onclick={() => app.toggleSection(s.id)}>
        <span>{s.icon}</span> {s.label} <small>{CARDS.filter((c) => c.section === s.id).length}</small>
      </button>
    {/each}
  </div>
  {/if}

  <div class="en-tabs" class:two={TABS.length === 2} class:four={TABS.length === 4} class:seven={TABS.length === 7} role="tablist">
    {#each TABS as [id, label] (id)}
      <button role="tab" aria-selected={tab === id} onclick={() => (tab = id)}>{label}</button>
    {/each}
  </div>

  <section class="en-panel" data-test="panel-cards" hidden={tab !== "cards"}>
    <Flash {app} active={tab === "cards"} />
  </section>
  {#if tab === "game"}
    <section class="en-panel" data-test="panel-game"><Game {app} /></section>
  {:else if tab === "point"}
    <section class="en-panel" data-test="panel-point"><Point {app} /></section>
  {:else if tab === "ask"}
    <section class="en-panel" data-test="panel-ask"><Questions {app} /></section>
  {:else if tab === "where"}
    <section class="en-panel" data-test="panel-where"><Where {app} /></section>
  {:else if tab === "there"}
    <section class="en-panel" data-test="panel-there"><There {app} /></section>
  {:else if tab === "dialog"}
    <section class="en-panel" data-test="panel-dialog"><Dialog {app} /></section>
  {:else if tab === "test"}
    <section class="en-panel" data-test="panel-test"><Check {app} /></section>
  {:else if tab === "have"}
    <section class="en-panel" data-test="panel-have"><Have {app} /></section>
  {:else if tab === "tree"}
    <section class="en-panel" data-test="panel-tree"><Tree {app} /></section>
  {:else if tab === "haverules"}
    <section class="en-panel" data-test="panel-haverules"><HaveRules /></section>
  {:else if tab === "rooms"}
    <section class="en-panel" data-test="panel-rooms"><Rooms {app} /></section>
  {:else if tab === "list"}
    <section class="en-panel" data-test="panel-list"><List {app} /></section>
  {/if}

  {#if app.unitCards.length > 0}
    <p class="en-foot" data-test="stat">
      Umiesz {app.cards.filter((c) => app.known.has(c.en)).length} z {app.cards.length} słówek w wybranych działach
    </p>
  {/if}
  {#if app.unit === 3}
    <a class="share print" href="unit3-dom.pdf" target="_blank" rel="noopener" data-test="print">🖨️ Karta pracy do druku (PDF)</a>
  {:else if app.unit === "there"}
    <a class="share print" href="unit3-there.pdf" target="_blank" rel="noopener" data-test="print">🖨️ Karta pracy do druku (PDF)</a>
  {/if}
  {/if}

  <button class="share" data-test="share" onclick={share}>📤 Wyślij koleżankom i kolegom</button>
  {#if shared !== ""}<p class="en-foot" data-test="shared">{shared}</p>{/if}
  <p class="en-foot small" data-test="saved-where">
    {#if sync.user !== null}
      ☁️ Postęp i gwiazdki zapisują się w chmurze (konto: {sync.user}).
    {:else}
      Postęp zapisuje się na tym urządzeniu.
      {#if sync.available}<button class="link" onclick={() => (view = "account")}>Załóż konto</button>, żeby go nie stracić.{/if}
    {/if}
  </p>
  {#if view === "learn"}<footer class="en-foot">{SOURCE[app.unit]}</footer>{/if}
</div>
