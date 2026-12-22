<!--
  Quiz przed zakupem: obrazek i polska nazwa, a po angielsku trzeba ją wybrać
  albo wpisać. Błąd nie kosztuje gwiazdek: pokazuje i czyta dobrą odpowiedź,
  a następna próba (także po zamknięciu okna) jest już z wpisywaniem.
-->
<script module lang="ts">
  /** Rzeczy, przy których był błąd — do czasu dobrej odpowiedzi. */
  const missed = new Set<string>();
</script>

<script lang="ts">
  import { untrack } from "svelte";
  import type { English } from "../app.svelte.js";
  import { systemRng } from "../../domain/random.js";
  import { bare, hintFor, isRight, isTyped, optionsFor, type QuizItem } from "../shop-quiz.js";
  import Picture from "./Picture.svelte";

  type Props = {
    app: English;
    item: QuizItem;
    pool: readonly QuizItem[];
    onpass: () => void;
    onclose: () => void;
  };
  let { app, item, pool, onpass, onclose }: Props = $props();

  const key = untrack(() => `${item.id}/${item.en}`);
  const options = untrack(() => optionsFor(item, pool, systemRng));
  let typed = $state(untrack(() => isTyped(item, missed.has(key) ? 1 : 0)));
  let wrong = $state(false);
  let text = $state("");

  function answer(a: string): void {
    if (wrong || a.trim() === "") return;
    app.remember(bare(item.en), isRight(item, a));
    if (isRight(item, a)) {
      missed.delete(key);
      onpass();
      return;
    }
    missed.add(key);
    wrong = true;
    app.say(bare(item.en));
  }

  function again(): void {
    text = "";
    typed = true;
    wrong = false;
  }

  const modal = (node: HTMLDialogElement): void => node.showModal();
  const focus = (node: HTMLInputElement): void => node.focus();
</script>

<dialog class="buy-quiz" data-test="quiz" use:modal {onclose} aria-labelledby="quiz-ask">
  <Picture art={item.art} />
  <p class="quiz-pl">{item.pl}</p>
  {#if wrong}
    <p class="quiz-wrong" data-test="quiz-wrong">
      Prawie! To jest <b>{bare(item.en)}</b>
      <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(bare(item.en))}>🔊</button>
    </p>
    <p class="quiz-note">Gwiazdki zostają u Ciebie. Zapamiętaj i wpisz z głowy.</p>
    <button class="big-btn good" data-test="quiz-again" onclick={again}>Spróbuj jeszcze raz</button>
  {:else}
    <p id="quiz-ask" class="quiz-ask">Jak to jest po angielsku?</p>
    {#if typed}
      <form
        onsubmit={(e) => {
          e.preventDefault();
          answer(text);
        }}
      >
        <p class="quiz-hint" data-test="quiz-hint">{hintFor(item)}</p>
        <input
          data-test="quiz-input"
          aria-label="Nazwa po angielsku"
          lang="en"
          autocomplete="off"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          bind:value={text}
          use:focus
        />
        <button class="big-btn good" data-test="quiz-check" disabled={text.trim() === ""}>Sprawdź</button>
      </form>
    {:else}
      <div class="quiz-options">
        {#each options as o (o)}
          <button data-test="quiz-option" onclick={() => answer(o)}>{o}</button>
        {/each}
      </div>
    {/if}
  {/if}
  <button class="quiz-close" data-test="quiz-close" onclick={onclose}>Nie teraz</button>
</dialog>
