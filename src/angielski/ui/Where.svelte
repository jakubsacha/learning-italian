<!--
  „Gdzie?": rysunek rzeczy przy meblu i zdanie z luką na przyimek. Przyimek
  zapamiętuje się wzrokowo — pod, za, przed, obok, między — a nie z tłumaczenia.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { Prep } from "../art.js";
  import { starsFor } from "../deck.js";
  import { PREPS } from "../there-data.js";
  import { whereQuestion, whereRound, type WhereQ } from "../there.js";
  import { systemRng } from "../../domain/random.js";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let round = $state<readonly WhereQ[]>(whereRound(systemRng));
  let index = $state(0);
  let picked = $state<Prep | null>(null);
  let right = $state(0);
  let streak = $state(0);
  let burst = $state(0);
  let missed = $state<readonly Prep[]>([]);

  const current = $derived(round[index]);
  const won = $derived(starsFor(right, round.length));
  const pl = (p: Prep): string => PREPS.find((x) => x.prep === p)?.pl ?? "";

  function start(preps?: readonly Prep[]): void {
    round = preps === undefined ? whereRound(systemRng) : preps.map((p) => whereQuestion(p, systemRng));
    index = 0;
    picked = null;
    right = 0;
    streak = 0;
    missed = [];
  }

  function pick(p: Prep): void {
    if (picked !== null || current === undefined) return;
    picked = p;
    app.say(current.full);
    if (p === current.prep) {
      right += 1;
      streak += 1;
      app.addStars(1);
      if (streak % 5 === 0) burst += 1;
    } else {
      streak = 0;
      missed = [...missed, current.prep];
    }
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

{#if current === undefined}
  <div class="finish" data-test="where-over">
    <div class="trophy">{"⭐".repeat(won) || "💪"}</div>
    <h2>{won === 3 ? "Mistrzyni przyimków!" : won >= 1 ? "Super!" : "Dobra próba!"}</h2>
    <p data-test="where-score">Dobrze: {right} z {round.length}</p>
    {#if missed.length > 0}
      <p>Do powtórki: {[...new Set(missed)].join(", ")}</p>
      <button class="big-btn good" data-test="where-retry" onclick={() => start(missed)}>🔁 Powtórz błędne</button>
    {/if}
    <button class="big-btn show" data-test="where-again" onclick={() => start()}>📍 Jeszcze raz</button>
  </div>
{:else}
  <div class="game-top">
    <span data-test="where-progress">Zdanie {index + 1} z {round.length}</span>
    <span class="streak" class:hot={streak >= 3}>🔥 {streak}</span>
  </div>

  <div class="question where-q" data-test="where-question" data-prep={current.prep}>
    <svg class="scene-svg" viewBox="0 0 160 104" role="img" aria-label="Rysunek do zdania">{@html current.svg}</svg>
    <div class="sentence" data-test="where-sentence">{current.sentence.replace("___", "_____")}</div>
  </div>

  <div class="choices four">
    {#each current.options as p (p)}
      <button
        class="choice"
        class:ok={picked !== null && p === current.prep}
        class:no={picked === p && p !== current.prep}
        disabled={picked !== null}
        data-ok={p === current.prep ? "1" : "0"}
        data-prep={p}
        onclick={() => pick(p)}>{p}</button
      >
    {/each}
  </div>

  {#if picked !== null}
    <div class="point-verdict" class:good={picked === current.prep} data-test="where-verdict">
      <b>{picked === current.prep ? "Brawo! 🎉" : `Tu pasuje „${current.prep}”`}</b>
      <p class="full">{current.full}</p>
      <p class="why">{current.prep} = {pl(current.prep)}</p>
    </div>
    <button class="big-btn show" data-test="where-next" onclick={next}>
      {index + 1 === round.length ? "Wynik 🏁" : "Dalej ➜"}
    </button>
  {/if}
{/if}
