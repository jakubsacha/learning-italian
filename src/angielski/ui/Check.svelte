<!--
  Test w stylu „Check yourself!": 25 punktów — słownictwo (10), gramatyka (10)
  i funkcje (5). Bez podpowiedzi w trakcie; wynik, podpowiedź „Support czy Stretch"
  i przegląd błędów dopiero na końcu.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import {
    PART_LABEL,
    PART_MAX,
    TEST_MAX,
    adviceFor,
    buildTest,
    scoreItem,
    scoreTest,
    weakest,
    type Answer,
    type TestItem,
    type TestResult,
  } from "../there.js";
  import { starsFor } from "../deck.js";
  import { systemRng } from "../../domain/random.js";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  type Phase = "intro" | "run" | "result";
  let phase = $state<Phase>("intro");
  let items = $state<readonly TestItem[]>([]);
  let answers = $state<readonly Answer[]>([]);
  let index = $state(0);
  let result = $state<TestResult | null>(null);
  let record = $state(false);
  let burst = $state(0);

  /* Odpowiedź rozpoczęta na bieżącym zadaniu. */
  let picked = $state<readonly number[]>([]); // numery klocków (litery) albo linijek (dialog)
  let chosen = $state<string | undefined>(undefined);

  const current = $derived(items[index]);

  const ready = $derived(
    current === undefined
      ? false
      : current.kind === "letters"
        ? picked.length === current.letters.length
        : current.kind === "order"
          ? picked.length === current.lines.length
          : chosen !== undefined,
  );

  function begin(): void {
    items = buildTest(systemRng);
    answers = [];
    index = 0;
    result = null;
    reset();
    phase = "run";
  }

  function reset(): void {
    picked = [];
    chosen = undefined;
  }

  function currentAnswer(): Answer {
    const it = current;
    if (it === undefined) return undefined;
    if (it.kind === "letters") return picked.map((i) => it.letters[i] ?? "").join("");
    if (it.kind === "order") return picked.map((i) => it.lines[i] ?? "");
    return chosen;
  }

  function next(): void {
    if (!ready) return;
    answers = [...answers, currentAnswer()];
    index += 1;
    reset();
    if (index >= items.length) finish();
  }

  function finish(): void {
    const r = scoreTest(items, answers);
    result = r;
    record = app.recordCheck(r.total);
    const stars = starsFor(r.total, TEST_MAX);
    app.addStars(r.total >= 1 ? 1 + stars : 0);
    if (stars >= 2) burst += 1;
    phase = "result";
  }

  const tapTile = (i: number): void => {
    if (!picked.includes(i)) picked = [...picked, i];
  };

  const undo = (): void => {
    picked = picked.slice(0, -1);
  };

  const expected = (it: TestItem): string =>
    it.kind === "order"
      ? it.answer.join(" / ")
      : it.kind === "letters"
        ? it.answer
        : it.sentence.replace("___", it.answer);

  const given = (a: Answer): string =>
    a === undefined ? "—" : typeof a === "string" ? a || "—" : a.join(" / ");

  const mistakesList = $derived(
    items
      .map((it, i) => ({ it, a: answers[i], pts: scoreItem(it, answers[i]), max: it.kind === "order" ? it.answer.length : 1 }))
      .filter((x) => x.pts < x.max),
  );
</script>

<Confetti {burst} />

{#if phase === "intro"}
  <div class="finish" data-test="test-intro">
    <div class="trophy">🏁</div>
    <h2>Check yourself!</h2>
    <p>25 punktów: słownictwo 10, gramatyka 10, funkcje 5. Bez podpowiedzi — wynik dopiero na końcu.</p>
    <p data-test="test-best">
      {app.check.runs === 0 ? "Jeszcze nie robiłaś testu." : `Twój rekord: ${app.check.best} / ${TEST_MAX} (podejść: ${app.check.runs})`}
    </p>
    <button class="big-btn good" data-test="test-start" onclick={begin}>▶️ Zaczynam</button>
  </div>
{:else if phase === "run" && current !== undefined}
  <div class="game-top">
    <span data-test="test-progress">Zadanie {index + 1} z {items.length}</span>
    <span class="streak">{PART_LABEL[current.part]}</span>
  </div>
  <div class="progress"><div class="bar"><i style="width:{(index / items.length) * 100}%"></i></div></div>

  {#if current.kind === "letters"}
    <div class="question" data-test="test-letters">
      <Picture art={{ draw: current.art }} />
      <p class="ask">Ułóż słowo z liter:</p>
      <div class="slot" data-test="test-word">{picked.map((i) => current.letters[i]).join("") || "…"}</div>
    </div>
    <div class="tiles-row">
      {#each current.letters as l, i (i)}
        <button class="tile-btn" class:used={picked.includes(i)} disabled={picked.includes(i)} onclick={() => tapTile(i)}>{l}</button>
      {/each}
    </div>
    {#if picked.length > 0}<button class="big-btn again" onclick={undo}>↩️ Cofnij</button>{/if}
  {:else if current.kind === "choice"}
    <div class="question" data-test="test-choice">
      {#if current.svg !== ""}
        <svg class="scene-svg" viewBox="0 0 160 104" role="img" aria-label="Rysunek do zdania">{@html current.svg}</svg>
      {/if}
      <div class="sentence">{current.sentence.replace("___", "_____")}</div>
    </div>
    <div class="choices" class:three={current.options.length === 3} class:four={current.options.length === 4}>
      {#each current.options as o (o)}
        <button class="choice" class:sel={chosen === o} data-opt={o} onclick={() => (chosen = o)}>{o}</button>
      {/each}
    </div>
  {:else}
    <div class="question" data-test="test-order">
      <p class="ask">Ułóż dialog w odpowiedniej kolejności. Pierwsza linijka jest dana.</p>
      <div class="chat">
        <div class="bubble"><small>1</small>{current.first}</div>
        {#each picked as i, k (k)}
          <div class="bubble" class:right={k % 2 === 0}><small>{k + 2}</small>{current.lines[i]}</div>
        {/each}
      </div>
    </div>
    <div class="lines-pool">
      {#each current.lines as l, i (i)}
        {#if !picked.includes(i)}
          <button class="line-btn" data-line={i} onclick={() => tapTile(i)}>{l}</button>
        {/if}
      {/each}
    </div>
    {#if picked.length > 0}<button class="big-btn again" onclick={undo}>↩️ Cofnij</button>{/if}
  {/if}

  <button class="big-btn show" disabled={!ready} data-test="test-next" onclick={next}>
    {index + 1 === items.length ? "Zakończ test 🏁" : "Dalej ➜"}
  </button>
{:else if result !== null}
  {@const advice = adviceFor(result.total)}
  <div class="finish" data-test="test-result">
    <div class="trophy">{result.total >= 20 ? "🏆" : result.total >= 11 ? "⭐" : "💪"}</div>
    <h2>Wynik: <span data-test="test-total">{result.total}</span> / {TEST_MAX}</h2>
    <p>
      {record ? "🎉 Nowy rekord! " : ""}Rekord: {app.check.best} / {TEST_MAX}
    </p>
    <table class="q-table score-table">
      <tbody>
        {#each ["vocab", "grammar", "functions"] as const as part (part)}
          <tr>
            <td>{PART_LABEL[part]}</td>
            <td data-test="test-{part}">{result[part]} / {PART_MAX[part]}</td>
          </tr>
        {/each}
      </tbody>
    </table>
    <p class="advice" data-test="test-advice" data-advice={advice}>
      {#if advice === "support"}
        0–10 punktów: przejdź do <b>Practise More: Support</b>, str. 36.
      {:else if advice === "stretch"}
        20–25 punktów: przejdź do <b>Practise More: Stretch</b>, str. 37.
      {:else}
        Dobrze idzie! Powtórz część „{PART_LABEL[weakest(result)]}” i spróbuj jeszcze raz.
      {/if}
    </p>
  </div>

  {#if mistakesList.length > 0}
    <h3 class="list-head">Do poprawy</h3>
    <ul class="review" data-test="test-review">
      {#each mistakesList as m, i (i)}
        <li>
          <small>{PART_LABEL[m.it.part]}</small>
          <span class="want">{expected(m.it)}</span>
          <span class="got">Twoja odpowiedź: {given(m.a)}</span>
        </li>
      {/each}
    </ul>
  {/if}
  <button class="big-btn good" data-test="test-again" onclick={begin}>🔁 Zrób test jeszcze raz</button>
{/if}
