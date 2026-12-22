<!-- Zabawa: pytanie o zwierzątko z „Is" albo „Has got". Dobra odpowiedź = serduszko, za darmo. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { MAX_CARE } from "../rewards.js";
  import { ANSWERS, playQuestion, type PlayAnswer, type PlayQuestion } from "../pet-play.js";
  import { systemRng } from "../../domain/random.js";

  type Props = { app: English };
  let { app }: Props = $props();

  let q = $state.raw<PlayQuestion | null>(null);
  let wrong = $state(false);
  let note = $state("");

  function start(): void {
    wrong = false;
    note = "";
    if ((app.care()?.hearts ?? 0) >= MAX_CARE) {
      q = null;
      note = "Jest bardzo szczęśliwe! 💖";
      return;
    }
    q = playQuestion(app.rewards, systemRng);
    app.say(q.text);
  }

  function pick(a: PlayAnswer): void {
    if (q === null || wrong) return;
    app.say(q.answer);
    if (a !== q.answer) {
      wrong = true;
      return;
    }
    const why = app.playPet();
    note = why ?? `${q.answer} Super zabawa! +1 ❤️`;
    q = null;
  }
</script>

{#if q !== null}
  <div class="feeding" data-test="playing" data-answer={q.answer}>
    <p class="pet-says">
      {q.text}
      <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(q?.text ?? "")}>🔊</button>
    </p>
    {#if wrong}
      <p class="feed-note" data-test="play-wrong">{q.answer} <small>{q.tip}</small></p>
      <button class="big-btn show" data-test="play-next" onclick={start}>Następne pytanie ➜</button>
    {:else}
      <div class="play-answers">
        {#each ANSWERS as a (a)}<button data-test="play-answer" onclick={() => pick(a)}>{a}</button>{/each}
      </div>
    {/if}
  </div>
{:else}
  <button class="big-btn show" data-test="play" onclick={start}>🎾 Pobaw się (za darmo)</button>
{/if}
{#if note !== ""}<p class="feed-note" data-test="play-note" aria-live="polite">{note}</p>{/if}
