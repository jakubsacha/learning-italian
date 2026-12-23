<!-- Na dziś: zadanie dnia z serią i wejście do powtórki. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { Unit } from "../words.js";

  type Props = { app: English; ongo: (unit: Unit) => void; onreview: () => void; onpet: () => void; onrepair: () => void };
  let { app, ongo, onreview, onpet, onrepair }: Props = $props();

  const t = $derived(app.todaysTask());
  const care = $derived(app.care());
  const due = $derived(app.due().length);
</script>

<section class="today" data-test="today" aria-label="Na dziś">
  <div class="today-head">
    <b>🎯 Zadanie na dziś</b>
    <span data-test="day-streak" title="Dni pod rząd z zrobionym zadaniem">🔥 {t.streak}</span>
  </div>
  {#if t.done}
    <p data-test="task">Zrobione! ✅ Jutro czeka następne.</p>
  {:else}
    <p data-test="task">{t.task.label} <span class="nowrap">(+{t.reward} ⭐)</span></p>
    <div class="progress">
      <div class="bar"><i style="width:{Math.min(100, (t.n / t.task.goal) * 100)}%"></i></div>
      <span data-test="task-count">{t.n} / {t.task.goal}</span>
    </div>
  {/if}
  {#if app.everyNth() > 1}
    <p class="slow" data-test="slow">🐢 Dziś gwiazdka już za co {app.everyNth() === 2 ? "drugą" : "trzecią"} odpowiedź. Jutro znów za każdą.</p>
  {/if}
  <div class="today-actions">
    {#if !t.done && t.task.unit !== null && t.task.unit !== app.unit}
      {@const unit = t.task.unit}
      <button data-test="task-go" onclick={() => ongo(unit)}>➜ Zrób zadanie</button>
    {/if}
    <button data-test="review-open" disabled={due === 0} onclick={onreview}>
      {due === 0 ? "🔁 Nic do powtórki" : `🔁 Powtórka: ${due}`}
    </button>
    {#if app.rewards.broken.length > 0}
      <button class="to-repair" data-test="to-repair" onclick={onrepair}>🔧 Do naprawy: {app.rewards.broken.length}</button>
    {/if}
    {#if care !== null && care.needs !== null}
      <button class="pet-needs" data-test="pet-needs" onclick={onpet}>
        {care.needs === "food" ? "🍗 Zwierzątko jest głodne!" : "🥺 Zwierzątko jest smutne!"}
      </button>
    {/if}
  </div>
</section>
