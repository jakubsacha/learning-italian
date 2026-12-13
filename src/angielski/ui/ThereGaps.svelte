<!-- Luki: is / are / isn't / aren't, Is there…? / Are there…? i a / an / any. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { starsFor } from "../deck.js";
  import { gapRound, type Gap, type GapMix } from "../there.js";
  import { systemRng } from "../../domain/random.js";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  const MIXES: readonly (readonly [GapMix, string])[] = [
    ["all", "Wszystko"],
    ["isare", "is / are"],
    ["article", "a / an / any"],
  ];

  let mix = $state<GapMix>("all");
  let round = $state<readonly Gap[]>(gapRound(systemRng, "all"));
  let index = $state(0);
  let picked = $state<string | null>(null);
  let right = $state(0);
  let burst = $state(0);
  let missed = $state<readonly Gap[]>([]);

  const current = $derived(round[index]);
  const won = $derived(starsFor(right, round.length));

  function start(list?: readonly Gap[]): void {
    round = list ?? gapRound(systemRng, mix);
    index = 0;
    picked = null;
    right = 0;
    missed = [];
  }

  function setMix(m: GapMix): void {
    mix = m;
    start();
  }

  function pick(option: string): void {
    if (picked !== null || current === undefined) return;
    picked = option;
    app.say(current.full);
    if (option === current.answer) {
      right += 1;
      app.addStars(1);
    } else missed = [...missed, current];
  }

  function next(): void {
    if (picked === null) return;
    index += 1;
    picked = null;
    if (index >= round.length) {
      app.addStars(won);
      if (won >= 2) burst += 1;
    }
  }
</script>

<Confetti {burst} />

<div class="dir three" role="group" aria-label="Rodzaj luk">
  {#each MIXES as [id, label] (id)}
    <button aria-pressed={mix === id} data-mix={id} onclick={() => setMix(id)}>{label}</button>
  {/each}
</div>

{#if current === undefined}
  <div class="finish" data-test="gaps-over">
    <div class="trophy">{"⭐".repeat(won) || "💪"}</div>
    <h2>{won === 3 ? "Bezbłędnie!" : won >= 1 ? "Super!" : "Dobra próba!"}</h2>
    <p data-test="gaps-score">Dobrze: {right} z {round.length}</p>
    {#if missed.length > 0}
      <button class="big-btn good" data-test="gaps-retry" onclick={() => start(missed.map((g) => ({ ...g, options: [...g.options].reverse() })))}>
        🔁 Powtórz błędne ({missed.length})
      </button>
    {/if}
    <button class="big-btn show" data-test="gaps-again" onclick={() => start()}>🔀 Jeszcze raz</button>
  </div>
{:else}
  <div class="game-top"><span data-test="gaps-progress">{index + 1} z {round.length}</span></div>
  <div class="question" data-test="gap">
    <div class="sentence">{current.sentence.replace("___", "_____")}</div>
  </div>
  <div class="choices" class:three={current.options.length === 3}>
    {#each current.options as o (o)}
      <button
        class="choice"
        class:ok={picked !== null && o === current.answer}
        class:no={picked === o && o !== current.answer}
        disabled={picked !== null}
        data-ok={o === current.answer ? "1" : "0"}
        onclick={() => pick(o)}>{o}</button
      >
    {/each}
  </div>
  {#if picked !== null}
    <div class="point-verdict" class:good={picked === current.answer} data-test="gaps-verdict">
      <b>{picked === current.answer ? "Brawo! 🎉" : `Dobrze: ${current.answer}`}</b>
      <p class="full">{current.full}</p>
      <p class="why">{current.why}</p>
    </div>
    <button class="big-btn show" data-test="gaps-next" onclick={next}>
      {index + 1 === round.length ? "Wynik 🏁" : "Dalej ➜"}
    </button>
  {/if}
{/if}
