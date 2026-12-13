<!-- Układanie pytania z rozsypanych słów (ćwiczenie 2 ze Stretch). -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { starsFor } from "../deck.js";
  import { isOrdered, orderRound, orderTiles, type OrderTile } from "../there.js";
  import { systemRng } from "../../domain/random.js";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let questions = $state<readonly string[]>(orderRound(systemRng));
  let index = $state(0);
  let pool = $state<readonly OrderTile[]>([]);
  let placed = $state<readonly OrderTile[]>([]);
  let done = $state<boolean | null>(null);
  let right = $state(0);
  let burst = $state(0);

  const current = $derived(questions[index]);
  const won = $derived(starsFor(right, questions.length));

  function prepare(): void {
    const q = questions[index];
    pool = q === undefined ? [] : orderTiles(q, systemRng);
    placed = [];
    done = null;
  }

  function start(): void {
    questions = orderRound(systemRng);
    index = 0;
    right = 0;
    prepare();
  }

  function place(t: OrderTile): void {
    if (done !== null || placed.includes(t) || current === undefined) return;
    placed = [...placed, t];
    if (placed.length === pool.length) {
      const ok = isOrdered(current, placed);
      done = ok;
      if (ok) {
        right += 1;
        app.addStars(1);
      }
      app.say(current);
    }
  }

  function next(): void {
    index += 1;
    if (index >= questions.length) {
      done = null;
      app.addStars(won);
      if (won >= 2) burst += 1;
    } else prepare();
  }

  prepare();
</script>

<Confetti {burst} />

{#if current === undefined}
  <div class="finish" data-test="order-over">
    <div class="trophy">{"⭐".repeat(won) || "💪"}</div>
    <h2>{won === 3 ? "Mistrzyni pytań!" : won >= 1 ? "Super!" : "Dobra próba!"}</h2>
    <p data-test="order-score">Dobrze: {right} z {questions.length}</p>
    <button class="big-btn good" data-test="order-again" onclick={start}>🔁 Jeszcze raz</button>
  </div>
{:else}
  <div class="game-top"><span data-test="order-progress">{index + 1} z {questions.length}</span></div>
  <div class="question">
    <p class="ask">Ułóż pytanie z podanych słów:</p>
    <div class="slot" data-test="order-slot">{placed.length === 0 ? "…" : `${placed.map((t) => t.text).join(" ")}${placed.length === pool.length ? "?" : ""}`}</div>
  </div>
  {#if done === null}
    <div class="tiles-row">
      {#each pool as t (t.id)}
        <button class="tile-btn" class:used={placed.includes(t)} disabled={placed.includes(t)} data-word={t.text} onclick={() => place(t)}>
          {t.text}
        </button>
      {/each}
    </div>
    {#if placed.length > 0}<button class="big-btn again" onclick={() => (placed = [])}>↩️ Od nowa</button>{/if}
    <p class="rule-tip tip">Pytanie z there is / are zaczyna się od <b>Is</b> albo <b>Are</b>.</p>
  {:else}
    <div class="point-verdict" class:good={done} data-test="order-verdict">
      <b>{done ? "Brawo! 🎉" : "Prawie! Tak będzie dobrze:"}</b>
      <p class="full">{current}</p>
    </div>
    <button class="big-btn show" data-test="order-next" onclick={next}>
      {index + 1 === questions.length ? "Wynik 🏁" : "Dalej ➜"}
    </button>
  {/if}
{/if}
