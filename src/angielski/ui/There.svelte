<!-- There is / are: ściąga i trzy ćwiczenia — luki, układanie pytań i „co jest w pokoju". -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import ThereAnswer from "./ThereAnswer.svelte";
  import ThereGaps from "./ThereGaps.svelte";
  import ThereOrder from "./ThereOrder.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  type Mode = "gaps" | "order" | "answer";
  let mode = $state<Mode>("gaps");
</script>

<details class="rule" data-test="there-rule">
  <summary>📒 There is / There are</summary>
  <table class="q-table">
    <tbody>
      <tr><td>1 rzecz</td><td>There <b>is</b> a lamp.</td><td>There <b>isn't</b> a lamp.</td></tr>
      <tr><td>wiele rzeczy</td><td>There <b>are</b> two lamps.</td><td>There <b>aren't</b> any lamps.</td></tr>
      <tr><td>pytanie</td><td><b>Is</b> there a lamp?</td><td><b>Are</b> there any lamps?</td></tr>
      <tr><td>odpowiedź</td><td>Yes, there <b>is</b>. / No, there <b>isn't</b>.</td><td>Yes, there <b>are</b>. / No, there <b>aren't</b>.</td></tr>
    </tbody>
  </table>
  <p class="rule-tip"><b>a / an</b> — przy jednej rzeczy (<i>an</i> przed samogłoską: an armchair). <b>any</b> — w pytaniach i przeczeniach z wieloma rzeczami.</p>
</details>

<div class="dir three" role="group" aria-label="Ćwiczenie">
  <button aria-pressed={mode === "gaps"} data-test="there-gaps" onclick={() => (mode = "gaps")}>✏️ Luki</button>
  <button aria-pressed={mode === "order"} data-test="there-order" onclick={() => (mode = "order")}>🧱 Ułóż</button>
  <button aria-pressed={mode === "answer"} data-test="there-answer" onclick={() => (mode = "answer")}>🔎 Pokój</button>
</div>

{#if mode === "gaps"}
  <ThereGaps {app} />
{:else if mode === "order"}
  <ThereOrder {app} />
{:else}
  <ThereAnswer {app} />
{/if}
