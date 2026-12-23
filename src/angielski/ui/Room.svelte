<!--
  Mój dom: pokoje, ogród i garaż, a kupione meble i sprzęty stają w swoim. Dotknięcie mebla czyta jego nazwę
  po angielsku, a pod pokojem jest zdanie z „there is" o tym, co w nim stoi.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { ROOM_ITEMS, brokenSentence, repairPrice, itemName, nextUpgrade, paintSentence, roomSentence, type RoomId } from "../rewards.js";
  import { upgradeQuiz, type QuizItem } from "../shop-quiz.js";
  import Paint from "./Paint.svelte";
  import RoomScene from "./RoomScene.svelte";
  import BuyQuiz from "./BuyQuiz.svelte";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let note = $state("");
  let label = $state<string | null>(null);
  let burst = $state(0);

  let room = $state<RoomId>("bedroom");
  type Asking = { readonly id: string; readonly item: QuizItem; readonly pool: readonly QuizItem[]; readonly kind: "buy" | "upgrade" | "repair" };
  let asking = $state<Asking | null>(null);

  const pool: readonly QuizItem[] = ROOM_ITEMS.map((i) => ({ ...i, art: { draw: i.art } }));
  const here = $derived(ROOM_ITEMS.filter((i) => i.room === room));
  const owned = $derived(here.filter((i) => app.rewards.room.includes(i.id)));
  const broken = $derived(ROOM_ITEMS.filter((i) => app.rewards.broken.includes(i.id)));
  const sentence = $derived(
    [roomSentence(app.rewards, room), paintSentence(app.rewards, room), brokenSentence(app.rewards, room)].filter((s) => s !== "").join(" "),
  );
  // Komunikat ze sklepiku dotyczy pokoju, w którym się pojawił.
  $effect(() => {
    void room;
    note = "";
  });

  function ask(id: string): void {
    const item = pool.find((i) => i.id === id);
    const thing = ROOM_ITEMS.find((i) => i.id === id);
    if (item === undefined || thing === undefined) return;
    if (app.rewards.broken.includes(id)) {
      const cost = repairPrice(thing);
      note = app.shortFor(cost) ?? "";
      if (note === "") asking = { id, item: { ...item, price: cost }, pool, kind: "repair" };
      return;
    }
    const next = app.rewards.room.includes(id) ? nextUpgrade(app.rewards, thing) : undefined;
    if (next === null) return;
    note = app.shortFor((next ?? item).price) ?? "";
    if (note !== "") return;
    asking = next === undefined ? { id, item, pool, kind: "buy" } : { id, ...upgradeQuiz(item, next), kind: "upgrade" };
  }

  function buy(id: string): void {
    asking = null;
    const why = app.buyRoom(id);
    const item = ROOM_ITEMS.find((i) => i.id === id);
    note = why ?? `Kupione: ${item?.en ?? ""} 🎉`;
    if (why === null) {
      burst += 1;
      app.say(item?.en ?? "");
      label = id;
    }
  }

  function fix(id: string): void {
    asking = null;
    const item = ROOM_ITEMS.find((i) => i.id === id);
    const why = app.repair(id);
    note = why ?? `Naprawione: ${item?.en ?? ""} 🔧✅`;
    if (why === null) app.say(item?.en ?? "");
  }

  function pass(q: Asking): void {
    if (q.kind === "repair") fix(q.id);
    else if (q.kind === "upgrade") upgrade(q.id, q.item.en);
    else buy(q.id);
  }

  function upgrade(id: string, en: string): void {
    asking = null;
    const why = app.upgradeRoom(id);
    note = why ?? `Ulepszone: ${en} 🎉`;
    if (why === null) {
      burst += 1;
      app.say(en);
      label = id;
    }
  }
</script>

<Confetti {burst} />

{#if asking !== null}
  {@const q = asking}
  <BuyQuiz {app} item={q.item} pool={q.pool} onpass={() => pass(q)} onclose={() => (asking = null)} />
{/if}

<RoomScene rewards={app.rewards} bind:room bind:label say={(t) => app.say(t)} empty="Pusto tu… Kup pierwszą rzecz! 🛒" />
<p class="pet-sentence" data-test="room-sentence">
  {sentence}
  <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(sentence)}>🔊</button>
</p>
{#if room !== "garden"}<Paint {app} {room} />{/if}
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

{#if broken.length > 0}
  <section class="repairs" data-test="repairs" aria-label="Do naprawy">
    <b>🔧 Do naprawy</b>
    <p>Rzeczy czasem się psują, ale nic nie znika. Naprawa jest dużo tańsza niż zakup.</p>
    <div>
      {#each broken as i (i.id)}
        <button data-repair={i.id} onclick={() => ask(i.id)}>
          <Picture art={{ draw: i.art }} size="small" />
          {i.pl} <span class="nowrap">⭐ {repairPrice(i)}</span>
        </button>
      {/each}
    </div>
  </section>
{/if}
{#if owned.length > 0}<p class="shop-tip">⬆️ To, co już masz, możesz ulepszyć: new ✨, cool 🌟, a potem beautiful 💎</p>{/if}

<div class="shop" data-test="room-shop">
  {#each here as i (i.id)}
    {@const has = app.rewards.room.includes(i.id)}
    {@const bad = app.rewards.broken.includes(i.id)}
    {@const next = has ? nextUpgrade(app.rewards, i) : null}
    {@const cost = bad ? repairPrice(i) : next?.price ?? i.price}
    {@const done = !bad && has && next === null}
    <button class="shop-item" class:owned={done} class:have={has} disabled={done} data-buy={i.id} onclick={() => ask(i.id)}>
      <Picture art={{ draw: i.art }} size="small" />
      <b>{i.pl}</b>
      <small class="en-name">{has ? itemName(app.rewards, i) : "???"}</small>
      <span class="price" class:short={!done && app.balance < cost}>{done ? "💎 max" : bad ? `🔧 ⭐ ${cost}` : has ? `⬆️ ⭐ ${cost}` : `⭐ ${cost}`}</span>
    </button>
  {/each}
</div>
