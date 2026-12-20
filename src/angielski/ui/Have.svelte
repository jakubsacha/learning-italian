<!--
  Ścieżka bloku „Be / have got": Etap 1 (odróżnianie i odmiana) i zamknięty Etap 2
  (przeczenia, pytania, krótkie odpowiedzi, mieszanka). Etap 2 otwiera się, gdy
  każde ćwiczenie Etapu 1 jest opanowane — zaliczone dwa razy (np. 9 z 10).
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import {
    EXERCISES,
    MASTER_PASSES,
    allDone,
    mastered,
    stage2Open,
    stageMastered,
    stageSize,
    type ExId,
  } from "../have.js";
  import HaveRound from "./HaveRound.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let current = $state<ExId | null>(null);

  const open2 = $derived(stage2Open(app.have));

  function unlock(): void {
    if (window.confirm("Odblokować Etap 2, zanim Etap 1 jest opanowany? (dla rodzica)")) app.unlockHave();
  }
</script>

{#if current !== null}
  <HaveRound {app} id={current} onback={() => (current = null)} />
{:else}
  <div class="have-legend">
    <div class="leg leg-be"><b>📏 BE</b><span>być: am / is / are</span><small>jestem, jest, są — kim, gdzie, ile lat</small></div>
    <div class="leg leg-have"><b>🎒 HAVE GOT</b><span>mieć: have got / has got</span><small>mam, ma, mają — co posiadam</small></div>
  </div>

  {#if allDone(app.have)}
    <div class="point-verdict good" data-test="have-champion"><b>🏆 Mistrzyni! Wszystkie ćwiczenia opanowane.</b></div>
  {/if}

  {#each [1, 2] as const as stage (stage)}
    {@const locked = stage === 2 && !open2}
    <section class="stage" class:locked data-test="stage-{stage}">
      <header>
        <h3>{locked ? "🔒 " : ""}Etap {stage} · {stage === 1 ? "Być czy mieć?" : "Nie i pytania"}</h3>
        <span class="stage-count" data-test="stage-{stage}-count">{stageMastered(app.have, stage)} / {stageSize(stage)} ✅</span>
      </header>
      {#if locked}
        <p class="lock-note">
          Otworzy się, gdy opanujesz wszystkie ćwiczenia z Etapu 1 — każde zaliczone {MASTER_PASSES} razy.
        </p>
      {/if}
      <div class="ex-list">
        {#each EXERCISES.filter((e) => e.stage === stage) as e (e.id)}
          <button class="ex" class:done={mastered(app.have, e.id)} disabled={locked} data-ex={e.id} onclick={() => (current = e.id)}>
            <span class="ex-icon">{e.icon}</span>
            <span class="ex-text"><b>{e.title}</b><small>{e.desc}</small></span>
            <span class="dots" title="Zaliczone rundy">
              {#each { length: MASTER_PASSES } as _, i (i)}<i class:on={app.have.passes[e.id] > i}></i>{/each}
            </span>
          </button>
        {/each}
      </div>
      {#if locked}
        <button class="parent-unlock" data-test="have-unlock" onclick={unlock}>Rodzic: odblokuj teraz</button>
      {/if}
    </section>
  {/each}
{/if}
