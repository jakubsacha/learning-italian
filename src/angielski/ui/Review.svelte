<!--
  Powtórka zapomnianych słówek ze wszystkich działów. Świeże pomyłki — wybór
  z czterech, lepiej znane — wpisywanie. Pomyłka wraca na końcu rundy.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { CARDS, type Card } from "../words.js";
  import { options } from "../deck.js";
  import { typedInReview } from "../memory.js";
  import { hintFor, isRight } from "../shop-quiz.js";
  import { systemRng } from "../../domain/random.js";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English; onclose: () => void };
  let { app, onclose }: Props = $props();

  const ROUND = 10;

  let queue = $state.raw<readonly Card[]>([]);
  let total = $state(0);
  let index = $state(0);
  let choices = $state.raw<readonly Card[]>([]);
  let typed = $state(false);
  let text = $state("");
  let result = $state<"" | "ok" | "no">("");
  let picked = $state("");
  let gain = $state(0);
  let won = $state(0);
  let burst = $state(0);

  const card = $derived(queue[index]);
  const left = $derived(app.due().length);

  const quizItem = (c: Card) => ({ id: c.en, en: c.en, pl: c.pl, price: 0, art: c.art });

  function deal(): void {
    const c = queue[index];
    result = "";
    text = "";
    picked = "";
    if (c === undefined) return;
    typed = typedInReview(c, app.memory[c.en]);
    choices = options(c, CARDS, systemRng);
  }

  function start(): void {
    queue = app.due().slice(0, ROUND);
    total = queue.length;
    index = 0;
    won = 0;
    deal();
  }

  function answer(given: string): void {
    if (result !== "" || card === undefined || given.trim() === "") return;
    picked = given;
    const ok = typed ? isRight(quizItem(card), given) : given === card.en;
    const repeat = index >= total;
    gain = app.answer(card, ok, { max: repeat ? 1 : 2 });
    won += gain;
    result = ok ? "ok" : "no";
    if (!ok) queue = [...queue, card];
    app.say(card.en);
  }

  function next(): void {
    index += 1;
    if (index >= queue.length) burst += 1;
    deal();
  }

  const focus = (node: HTMLInputElement): void => node.focus();

  start();
</script>

<Confetti {burst} />

{#if card === undefined}
  <div class="finish" data-test="review-over">
    <div class="trophy">🧠</div>
    <h2>Powtórzone!</h2>
    <p>Słówka: {total} · zdobyte: {won} ⭐</p>
    {#if left > 0}<button class="big-btn good" onclick={start}>🔁 Następne ({left})</button>{/if}
    <button class="big-btn show" data-test="review-close" onclick={onclose}>📚 Wróć do nauki</button>
  </div>
{:else}
  <div class="game-top">
    <span data-test="review-progress">{index + 1} z {queue.length}</span>
    <button class="link" data-test="review-close" onclick={onclose}>✕ Zakończ</button>
  </div>
  <div class="question" data-test="review-question" data-word={card.en}>
    <Picture art={card.art} />
    <div class="pl">{card.pl}</div>
    <div class="ask">Pamiętasz, jak to jest po angielsku?</div>
  </div>
  {#if typed}
    <form
      class="typing"
      onsubmit={(e) => {
        e.preventDefault();
        if (result === "") answer(text);
        else next();
      }}
    >
      <p class="quiz-hint">{hintFor(quizItem(card))}</p>
      {#key index}
        <input
          data-test="review-input"
          aria-label="Po angielsku"
          lang="en"
          autocomplete="off"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          readonly={result !== ""}
          bind:value={text}
          use:focus
        />
      {/key}
      {#if result === ""}
        <button class="big-btn good" data-test="review-check" disabled={text.trim() === ""}>Sprawdź</button>
      {/if}
    </form>
  {:else}
    <div class="choices">
      {#each choices as c (c.en)}
        <button
          class="choice"
          class:ok={result !== "" && c.en === card.en}
          class:no={result === "no" && c.en === picked}
          disabled={result !== ""}
          data-ok={c.en === card.en ? "1" : "0"}
          onclick={() => answer(c.en)}>{c.en}</button
        >
      {/each}
    </div>
  {/if}
  {#if result !== ""}
    <p class="gain" data-test="review-result" aria-live="polite">
      {result === "ok" ? gain > 0 ? `Pamiętasz! +${gain} ⭐` : "Pamiętasz! 💪" : `To „${card.en}”. Jeszcze do tego wrócimy.`}
    </p>
    <button class="big-btn show" data-test="review-next" onclick={next}>Dalej ➜</button>
  {/if}
{/if}
