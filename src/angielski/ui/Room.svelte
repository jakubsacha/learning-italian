<!--
  Mój dom: cztery pokoje, a kupione meble i sprzęty stają w swoim. Dotknięcie mebla czyta jego nazwę
  po angielsku, a pod pokojem jest zdanie z „there is" o tym, co w nim stoi.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { ROOMS, ROOM_ITEMS, UPGRADES, levelOf, nextUpgrade, roomSentence, type RoomId } from "../rewards.js";
  import { upgradeQuiz, type QuizItem } from "../shop-quiz.js";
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
  const sentence = $derived(roomSentence(app.rewards, room));
  const countIn = (id: RoomId): string => {
    const all = ROOM_ITEMS.filter((i) => i.room === id);
    return `${all.filter((i) => app.rewards.room.includes(i.id)).length}/${all.length}`;
  };

  function go(id: RoomId): void {
    room = id;
    note = "";
    label = null;
    app.say(ROOMS.find((r) => r.id === id)?.en ?? "");
  }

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

  const nameOf = (id: string, en: string): string => {
    const level = levelOf(app.rewards, id);
    return level > 0 ? `${UPGRADES[level - 1]?.en ?? ""} ${en}` : en;
  };

  function tap(id: string, en: string): void {
    label = id;
    app.say(en);
  }
</script>

<Confetti {burst} />

{#if asking !== null}
  {@const q = asking}
  <BuyQuiz {app} item={q.item} pool={q.pool} onpass={() => (q.upgrade ? upgrade(q.id, q.item.en) : buy(q.id))} onclose={() => (asking = null)} />
{/if}

<div class="rooms-nav" role="group" aria-label="Pokoje">
  {#each ROOMS as r (r.id)}
    <button aria-pressed={room === r.id} data-room={r.id} onclick={() => go(r.id)}>
      <span>{r.icon}</span><b>{r.en}</b><small>{countIn(r.id)}</small>
    </button>
  {/each}
</div>

<div class="room-scene {room}" data-test="room" data-items={owned.length}>
  {#each owned as i (i.id)}
    <button
      class="room-item level-{levelOf(app.rewards, i.id)}"
      data-level={levelOf(app.rewards, i.id)}
      style="left:{i.x}%;top:{i.y}%;width:{i.w}%"
      data-item={i.id}
      onclick={() => tap(i.id, nameOf(i.id, i.en))}
      aria-label={nameOf(i.id, i.en)}
    >
      <Picture art={{ draw: i.art }} size="small" />
      {#if levelOf(app.rewards, i.id) > 0}
        <span class="room-spark" aria-hidden="true">{UPGRADES[levelOf(app.rewards, i.id) - 1]?.icon}</span>
      {/if}
      {#if label === i.id}<span class="room-label">{nameOf(i.id, i.en)}</span>{/if}
    </button>
  {/each}
  {#if owned.length === 0}<p class="room-empty">Pusty pokój… Kup pierwszą rzecz! 🛒</p>{/if}
</div>
<p class="pet-sentence" data-test="room-sentence">
  {sentence}
  <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(sentence)}>🔊</button>
</p>
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

{#if owned.length > 0}<p class="shop-tip">⬆️ To, co już masz, możesz ulepszyć: new ✨, a potem cool 🌟</p>{/if}

<div class="shop" data-test="room-shop">
  {#each here as i (i.id)}
    {@const has = app.rewards.room.includes(i.id)}
    {@const next = has ? nextUpgrade(app.rewards, i) : null}
    {@const cost = next?.price ?? i.price}
    {@const done = has && next === null}
    <button class="shop-item" class:owned={done} class:have={has} disabled={done} data-buy={i.id} onclick={() => ask(i.id)}>
      <Picture art={{ draw: i.art }} size="small" />
      <b>{i.pl}</b>
      <small class="en-name">{has ? nameOf(i.id, i.en) : "???"}</small>
      <span class="price" class:short={!done && app.balance < cost}>{done ? "🌟 max" : has ? `⬆️ ⭐ ${cost}` : `⭐ ${cost}`}</span>
    </button>
  {/each}
</div>
