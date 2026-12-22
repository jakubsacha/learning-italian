<!--
  Mój pokój: kupione meble stają w pokoju. Dotknięcie mebla czyta jego nazwę
  po angielsku, a pod pokojem jest zdanie z „there is" o tym, co w nim stoi.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { ROOM_ITEMS, roomSentence } from "../rewards.js";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let note = $state("");
  let label = $state<string | null>(null);
  let burst = $state(0);

  const owned = $derived(ROOM_ITEMS.filter((i) => app.rewards.room.includes(i.id)));

  function buy(id: string): void {
    const why = app.buyRoom(id);
    const item = ROOM_ITEMS.find((i) => i.id === id);
    note = why ?? `Kupione: ${item?.en ?? ""} 🎉`;
    if (why === null) {
      burst += 1;
      app.say(item?.en ?? "");
      label = id;
    }
  }

  function tap(id: string, en: string): void {
    label = id;
    app.say(en);
  }
</script>

<Confetti {burst} />

<div class="room-scene" data-test="room" data-items={owned.length}>
  {#each owned as i (i.id)}
    <button
      class="room-item"
      style="left:{i.x}%;top:{i.y}%;width:{i.w}%"
      data-item={i.id}
      onclick={() => tap(i.id, i.en)}
      aria-label={i.en}
    >
      <Picture art={{ draw: i.art }} size="small" />
      {#if label === i.id}<span class="room-label">{i.en}</span>{/if}
    </button>
  {/each}
  {#if owned.length === 0}<p class="room-empty">Pusty pokój… Kup pierwszy mebel! 🛒</p>{/if}
</div>
<p class="pet-sentence" data-test="room-sentence">
  {roomSentence(app.rewards)}
  <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(roomSentence(app.rewards))}>🔊</button>
</p>
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

<div class="shop" data-test="room-shop">
  {#each ROOM_ITEMS as i (i.id)}
    {@const has = app.rewards.room.includes(i.id)}
    <button class="shop-item" class:owned={has} disabled={has} data-buy={i.id} onclick={() => buy(i.id)}>
      <Picture art={{ draw: i.art }} size="small" />
      <b>{i.en}</b>
      <small>{i.pl}</small>
      <span class="price" class:short={!has && app.balance < i.price}>{has ? "✅ masz" : `⭐ ${i.price}`}</span>
    </button>
  {/each}
</div>
