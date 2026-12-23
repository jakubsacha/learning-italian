<!-- Pokój z meblami: u siebie i w odwiedzinach. Dotknięcie rzeczy czyta jej nazwę. -->
<script lang="ts">
  import { COLOURS, ROOM_ITEMS, ROOMS, UPGRADES, itemName, levelOf, type RewardsState, type RoomId } from "../rewards.js";
  import Picture from "./Picture.svelte";

  type Props = {
    rewards: RewardsState;
    room: RoomId;
    say: (text: string) => void;
    empty: string;
    /** Rzecz z widocznym podpisem. */
    label?: string | null;
  };
  let { rewards, room = $bindable(), say, empty, label = $bindable(null) }: Props = $props();

  const owned = $derived(ROOM_ITEMS.filter((i) => i.room === room && rewards.room.includes(i.id)));
  /** Pomalowane ściany i podłoga; reszta zostaje domyślna z CSS. */
  const colours = $derived.by(() => {
    const p = rewards.paint[room];
    const wall = COLOURS.find((c) => c.id === p?.wall)?.wall;
    const floor = COLOURS.find((c) => c.id === p?.floor)?.floor;
    return `${wall === undefined ? "" : `--wall:${wall};`}${floor === undefined ? "" : `--floor:${floor};`}`;
  });
  const countIn = (id: RoomId): string => {
    const all = ROOM_ITEMS.filter((i) => i.room === id);
    return `${all.filter((i) => rewards.room.includes(i.id)).length}/${all.length}`;
  };

  function go(id: RoomId, en: string): void {
    room = id;
    label = null;
    say(en);
  }
</script>

<div class="rooms-nav" role="group" aria-label="Pokoje">
  {#each ROOMS as r (r.id)}
    <button aria-pressed={room === r.id} data-room={r.id} onclick={() => go(r.id, r.en)}>
      <span>{r.icon}</span><b>{r.en}</b><small>{countIn(r.id)}</small>
    </button>
  {/each}
</div>

<div class="room-scene {room}" data-test="room" data-items={owned.length} style={colours}>
  <span class="room-wall"></span><span class="room-floor"></span>
  {#each owned as i (i.id)}
    {@const level = levelOf(rewards, i.id)}
    {@const broken = rewards.broken.includes(i.id)}
    {@const name = broken ? `broken ${i.en}` : itemName(rewards, i)}
    <button
      class="room-item level-{level}"
      class:broken
      data-level={level}
      style="left:{i.x}%;top:{i.y}%;width:{i.w}%"
      data-item={i.id}
      onclick={() => ((label = i.id), say(name))}
      aria-label={name}
    >
      <Picture art={{ draw: i.art }} size="small" />
      {#if broken}<span class="room-spark" aria-hidden="true">🔧</span>{:else if level > 0}<span class="room-spark" aria-hidden="true">{UPGRADES[level - 1]?.icon}</span>{/if}
      {#if label === i.id}<span class="room-label">{name}</span>{/if}
    </button>
  {/each}
  {#if owned.length === 0}<p class="room-empty">{empty}</p>{/if}
</div>
