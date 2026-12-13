<!--
  „Co jest w pokoju?": obrazek z meblami i pytanie Is there…? / Are there…?
  Odpowiedź trzeba dobrać do pytania (is / are) i do tego, co faktycznie widać.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { starsFor } from "../deck.js";
  import { invQuestion, type InvQ } from "../there.js";
  import { systemRng } from "../../domain/random.js";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  const ROUND = 8;

  let q = $state<InvQ>(invQuestion(systemRng));
  let index = $state(0);
  let picked = $state<string | null>(null);
  let right = $state(0);
  let burst = $state(0);

  const won = $derived(starsFor(right, ROUND));
  const finished = $derived(index >= ROUND);

  function start(): void {
    index = 0;
    right = 0;
    picked = null;
    q = invQuestion(systemRng);
  }

  function pick(o: string): void {
    if (picked !== null) return;
    picked = o;
    app.say(`${q.question} ${q.answer}`);
    if (o === q.answer) {
      right += 1;
      app.addStars(1);
    }
  }

  function next(): void {
    if (picked === null) return;
    index += 1;
    picked = null;
    if (index >= ROUND) {
      app.addStars(won);
      if (won >= 2) burst += 1;
    } else q = invQuestion(systemRng);
  }
</script>

<Confetti {burst} />

{#if finished}
  <div class="finish" data-test="inv-over">
    <div class="trophy">{"⭐".repeat(won) || "💪"}</div>
    <h2>{won === 3 ? "Detektyw pokoi!" : won >= 1 ? "Super!" : "Dobra próba!"}</h2>
    <p data-test="inv-score">Dobrze: {right} z {ROUND}</p>
    <button class="big-btn good" data-test="inv-again" onclick={start}>🔁 Jeszcze raz</button>
  </div>
{:else}
  <div class="game-top"><span data-test="inv-progress">{index + 1} z {ROUND}</span></div>
  <div class="question" data-test="inv">
    <p class="ask">Popatrz na pokój i odpowiedz na pytanie.</p>
    <div class="inventory" data-test="inv-scene">
      {#each q.items as it (it.stuff.en)}
        <div class="inv-item" data-item={it.stuff.en} data-count={it.count}>
          <span class="inv-pics">
            {#each { length: it.count } as _, i (i)}<Picture art={{ draw: it.stuff.art }} size="small" />{/each}
          </span>
        </div>
      {/each}
    </div>
    <div class="sentence" data-test="inv-question">{q.question}</div>
  </div>
  <div class="choices">
    {#each q.options as o (o)}
      <button
        class="choice"
        class:ok={picked !== null && o === q.answer}
        class:no={picked === o && o !== q.answer}
        disabled={picked !== null}
        data-ok={o === q.answer ? "1" : "0"}
        onclick={() => pick(o)}>{o}</button
      >
    {/each}
  </div>
  {#if picked !== null}
    <div class="point-verdict" class:good={picked === q.answer} data-test="inv-verdict">
      <b>{picked === q.answer ? "Brawo! 🎉" : `Dobrze: ${q.answer}`}</b>
      <p class="full">{q.fact}</p>
      <p class="why">
        {q.question.startsWith("Is") ? "Is there…? → odpowiedź z is / isn't" : "Are there…? → odpowiedź z are / aren't"}
      </p>
    </div>
    <button class="big-btn show" data-test="inv-next" onclick={next}>
      {index + 1 === ROUND ? "Wynik 🏁" : "Dalej ➜"}
    </button>
  {/if}
{/if}
