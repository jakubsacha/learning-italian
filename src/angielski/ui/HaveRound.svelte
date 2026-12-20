<!--
  Jedna runda ćwiczenia z bloku „Be / have got". Po każdej odpowiedzi: pełne zdanie
  z pokolorowanym czasownikiem, reguła i — przy złej odpowiedzi — dlaczego nie.
  Na końcu: czy runda się liczy (np. 9 z 10) i ile zaliczeń zostało do opanowania.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import {
    MASTER_PASSES,
    exercise,
    makeRound,
    neededTiles,
    tilesCorrect,
    tilesSentence,
    type ExId,
    type HTile,
    type HaveQ,
  } from "../have.js";
  import { starsFor } from "../deck.js";
  import { systemRng } from "../../domain/random.js";
  import Confetti from "../../ui/Confetti.svelte";
  import Verbed from "./Verbed.svelte";
  import { untrack } from "svelte";

  type Props = { app: English; id: ExId; onback: () => void };
  let { app, id, onback }: Props = $props();

  const ex = $derived(exercise(id));

  let round = $state<readonly HaveQ[]>([]);
  let index = $state(0);
  let picked = $state<string | null>(null);
  let placed = $state<readonly HTile[]>([]);
  let right = $state(0);
  let burst = $state(0);
  let result = $state<{ passed: boolean; masteredNow: boolean; openedNow: boolean } | null>(null);

  const current = $derived(round[index]);
  const ok = $derived(current !== undefined && picked !== null && picked === current.answer);

  function start(): void {
    round = makeRound(id, systemRng);
    index = 0;
    picked = null;
    placed = [];
    right = 0;
    result = null;
  }

  function answer(given: string): void {
    if (picked !== null || current === undefined) return;
    picked = given;
    app.say(current.full);
    if (given === current.answer) {
      right += 1;
      app.addStars(1);
    }
  }

  function place(t: HTile): void {
    if (picked !== null || current === undefined || placed.includes(t)) return;
    placed = [...placed, t];
    if (placed.length === neededTiles(current) || t.role === "decoy") {
      answer(tilesCorrect(current, placed) ? current.answer : tilesSentence(placed, neededTiles(current)));
    }
  }

  function next(): void {
    if (picked === null) return;
    index += 1;
    picked = null;
    placed = [];
    if (index >= round.length) {
      result = app.recordHave(id, right);
      const stars = starsFor(right, round.length);
      app.addStars(stars);
      if (result.passed) burst += 1;
    }
  }

  // Nowa runda przy wejściu w ćwiczenie.
  $effect(() => {
    void id;
    untrack(start);
  });
</script>

<Confetti {burst} />

<div class="have-head">
  <button class="back" data-test="have-back" onclick={onback}>← Ścieżka</button>
  <b>{ex.icon} {ex.title}</b>
</div>

{#if current === undefined && result !== null}
  <div class="finish" data-test="have-over">
    <div class="trophy">{result.passed ? "🏅" : "💪"}</div>
    <h2>{result.passed ? "Zaliczone!" : "Jeszcze nie tym razem"}</h2>
    <p data-test="have-score">Dobrze: {right} z {round.length}</p>
    <p data-test="have-pass">
      {#if result.passed}
        Zaliczeń: {Math.min(app.have.passes[id], MASTER_PASSES)} z {MASTER_PASSES}{app.have.passes[id] >= MASTER_PASSES ? " ✅" : ""}
      {:else}
        Żeby runda się liczyła, potrzeba {ex.pass} z {round.length}.
      {/if}
    </p>
    {#if result.masteredNow}<p class="big-news" data-test="have-mastered">✅ Ćwiczenie opanowane!</p>{/if}
    {#if result.openedNow}<p class="big-news" data-test="have-opened">🔓 Brawo! Odblokowałaś Etap 2: przeczenia i pytania.</p>{/if}
    <button class="big-btn good" data-test="have-again" onclick={start}>🔁 Jeszcze raz</button>
    <button class="big-btn show" onclick={onback}>🗺️ Wróć do ścieżki</button>
  </div>
{:else if current !== undefined}
  <div class="game-top">
    <span data-test="have-progress">{index + 1} z {round.length}</span>
    <span class="streak">zalicz: {ex.pass} z {round.length}</span>
  </div>

  <div class="question have-q v-{current.tag ?? "none"}" data-test="have-question" data-verb={current.verb}>
    {#if current.tag !== null}
      <span class="tag tag-{current.tag}" data-test="have-tag">{current.tag === "be" ? "📏 BYĆ · be" : "🎒 MIEĆ · have got"}</span>
    {/if}
    <div class="sentence" class:pl={current.lang === "pl"} data-test="have-prompt">{current.prompt.replace("___", "_____")}</div>
    {#if current.sub !== ""}<p class="ask">{current.sub}</p>{/if}
    {#if current.truth !== null}
      <div class="truth" class:no={!current.truth} data-test="have-truth">{current.truth ? "✅ tak" : "❌ nie"}</div>
    {/if}
    {#if current.kind === "tiles"}
      <div class="slot" data-test="have-slot">{tilesSentence(placed, neededTiles(current)) || "…"}</div>
    {/if}
  </div>

  {#if current.kind === "choice"}
    <div class="choices" class:forms={current.options.length === 5}>
      {#each current.options as o (o)}
        <button
          class="choice"
          class:ok={picked !== null && o === current.answer}
          class:no={picked === o && o !== current.answer}
          class:be-opt={current.options.length === 5 && !o.includes("got")}
          class:have-opt={current.options.length === 5 && o.includes("got")}
          disabled={picked !== null}
          data-ok={o === current.answer ? "1" : "0"}
          onclick={() => answer(o)}>{o}</button
        >
      {/each}
    </div>
  {:else if picked === null}
    <div class="tiles-row">
      {#each current.tiles as t (t.id)}
        <button class="tile-btn" class:used={placed.includes(t)} disabled={placed.includes(t)} data-role={t.role} onclick={() => place(t)}>
          {t.text}
        </button>
      {/each}
    </div>
    {#if placed.length > 0}<button class="big-btn again" onclick={() => (placed = [])}>↩️ Od nowa</button>{/if}
  {/if}

  {#if picked !== null}
    <div class="point-verdict" class:good={ok} data-test="have-verdict">
      <b>{ok ? "Brawo! 🎉" : "Prawie! Tak będzie dobrze:"}</b>
      <p class="full"><Verbed text={current.full} verb={current.verb} /></p>
      {#if !ok && current.notes[picked] !== undefined}
        <p class="why-not" data-test="have-note">🤔 {current.notes[picked]}</p>
      {/if}
      <p class="why">{current.explain}</p>
    </div>
    <button class="big-btn show" data-test="have-next" onclick={next}>
      {index + 1 === round.length ? "Wynik 🏁" : "Dalej ➜"}
    </button>
  {/if}
{/if}
