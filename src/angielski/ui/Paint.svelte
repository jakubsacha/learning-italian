<!-- Malowanie pokoju: kolor ścian i podłogi. Nowy kolor — po quizie, kupiony działa wszędzie. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { COLOURS, type Colour, type RoomId, type Surface } from "../rewards.js";
  import type { QuizItem } from "../shop-quiz.js";
  import BuyQuiz from "./BuyQuiz.svelte";

  type Props = { app: English; room: RoomId };
  let { app, room }: Props = $props();

  let on = $state<Surface>("wall");
  let note = $state("");
  let asking = $state.raw<QuizItem | null>(null);

  const now = $derived(app.rewards.paint[room]?.[on]);
  const pool: readonly QuizItem[] = COLOURS.map((c) => ({ id: c.id, en: c.id, pl: c.pl, price: c.price, art: { emoji: c.emoji } }));

  function tap(c: Colour): void {
    if (app.rewards.colours.includes(c.id)) return paint(c.id);
    note = app.shortFor(c.price) ?? "";
    if (note === "") asking = pool.find((x) => x.id === c.id) ?? null;
  }

  function paint(id: string): void {
    asking = null;
    note = app.paint(id, room, on) ?? "";
    if (note === "") app.say(on === "wall" ? `The walls are ${id}.` : `The floor is ${id}.`);
  }
</script>

{#if asking !== null}
  {@const item = asking}
  <BuyQuiz {app} {item} {pool} onpass={() => paint(item.id)} onclose={() => (asking = null)} />
{/if}

<details class="paint" data-test="paint">
  <summary>🎨 Pomaluj pokój</summary>
  <div class="paint-on" role="group" aria-label="Co malujemy?">
    <button aria-pressed={on === "wall"} data-test="paint-wall" onclick={() => (on = "wall")}>🧱 Ściany (walls)</button>
    <button aria-pressed={on === "floor"} data-test="paint-floor" onclick={() => (on = "floor")}>🟫 Podłoga (floor)</button>
  </div>
  <div class="swatches">
    {#each COLOURS as c (c.id)}
      {@const has = app.rewards.colours.includes(c.id)}
      <button data-colour={c.id} aria-pressed={now === c.id} onclick={() => tap(c)}>
        <i style="background:{c[on]}"></i>
        <b>{has ? c.id : c.pl}</b>
        <small>{has ? "masz" : `⭐ ${c.price}`}</small>
      </button>
    {/each}
  </div>
  {#if note !== ""}<p class="feed-note" data-test="paint-note">{note}</p>{/if}
  <button class="paint-reset" data-test="paint-reset" onclick={() => app.unpaint(room)}>Przywróć zwykłe kolory</button>
</details>
