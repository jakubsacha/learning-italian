<!--
  Mój dom: pokoje, ogród i garaż, a kupione meble i sprzęty stają w swoim. Dotknięcie mebla czyta jego nazwę
  po angielsku, a pod pokojem jest zdanie z „there is" o tym, co w nim stoi.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { ROOM_ITEMS, itemName, nextUpgrade, paintSentence, roomSentence, type RoomId } from "../rewards.js";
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
  type Asking = { readonly id: string; readonly item: QuizItem; readonly pool: readonly QuizItem[]; readonly upgrade: boolean };
  let asking = $state<Asking | null>(null);

  const pool: readonly QuizItem[] = ROOM_ITEMS.map((i) => ({ ...i, art: { draw: i.art } }));
  const here = $derived(ROOM_ITEMS.filter((i) => i.room === room));
  const owned = $derived(here.filter((i) => app.rewards.room.includes(i.id)));
  const sentence = $derived(`${roomSentence(app.rewards, room)} ${paintSentence(app.rewards, room)}`.trim());
  // Komunikat ze sklepiku dotyczy pokoju, w którym się pojawił.
  $effect(() => {
    void room;
    note = "";
  });

  function ask(id: string): void {
    const item = pool.find((i) => i.id === id);
    const thing = ROOM_ITEMS.find((i) => i.id === id);
    if (item === undefined || thing === undefined) return;
    const next = app.rewards.room.includes(id) ? nextUpgrade(app.rewards, thing) : undefined;
    if (next === null) return;
    note = app.shortFor((next ?? item).price) ?? "";
    if (note !== "") return;
    asking = next === undefined ? { id, item, pool, upgrade: false } : { id, ...upgradeQuiz(item, next), upgrade: true };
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
  <BuyQuiz {app} item={q.item} pool={q.pool} onpass={() => (q.upgrade ? upgrade(q.id, q.item.en) : buy(q.id))} onclose={() => (asking = null)} />
{/if}

<RoomScene rewards={app.rewards} bind:room bind:label say={(t) => app.say(t)} empty="Pusto tu… Kup pierwszą rzecz! 🛒" />
<p class="pet-sentence" data-test="room-sentence">
  {sentence}
  <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(sentence)}>🔊</button>
</p>
{#if room !== "garden"}<Paint {app} {room} />{/if}
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

{#if owned.length > 0}<p class="shop-tip">⬆️ To, co już masz, możesz ulepszyć: new ✨, cool 🌟, a potem beautiful 💎</p>{/if}

<div class="shop" data-test="room-shop">
  {#each here as i (i.id)}
    {@const has = app.rewards.room.includes(i.id)}
    {@const next = has ? nextUpgrade(app.rewards, i) : null}
    {@const cost = next?.price ?? i.price}
    {@const done = has && next === null}
    <button class="shop-item" class:owned={done} class:have={has} disabled={done} data-buy={i.id} onclick={() => ask(i.id)}>
      <Picture art={{ draw: i.art }} size="small" />
      <b>{i.pl}</b>
      <small class="en-name">{has ? itemName(app.rewards, i) : "???"}</small>
      <span class="price" class:short={!done && app.balance < cost}>{done ? "💎 max" : has ? `⬆️ ⭐ ${cost}` : `⭐ ${cost}`}</span>
    </button>
  {/each}
</div>
