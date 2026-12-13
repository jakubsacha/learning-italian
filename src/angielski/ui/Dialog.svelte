<!--
  Dialogi z książki: „Gość w domu", „Gdzie jest łazienka?" i rozmowa Sally z Mariną.
  Najpierw układa się linijki w kolejności, potem gra rolę z aplikacją.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { DIALOGS, type Dialog } from "../there-data.js";
  import DialogOrder from "./DialogOrder.svelte";
  import DialogPlay from "./DialogPlay.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  type Mode = "order" | "play";
  let mode = $state<Mode>("order");
  let dialogId = $state(DIALOGS[0]?.id ?? "");
  const dialog = $derived(DIALOGS.find((d) => d.id === dialogId) ?? (DIALOGS[0] as Dialog));
</script>

<div class="chips dlg-chips" role="group" aria-label="Dialog">
  {#each DIALOGS as d (d.id)}
    <button class="chip" aria-pressed={dialogId === d.id} data-dialog={d.id} onclick={() => (dialogId = d.id)}>{d.title}</button>
  {/each}
</div>

<div class="dir" role="group" aria-label="Tryb">
  <button aria-pressed={mode === "order"} data-test="dlg-order" onclick={() => (mode = "order")}>🧱 Ułóż rozmowę</button>
  <button aria-pressed={mode === "play"} data-test="dlg-play" onclick={() => (mode = "play")}>🎭 Zagraj rolę</button>
</div>

{#key `${dialog.id}-${mode}`}
  {#if mode === "order"}
    <DialogOrder {app} {dialog} onplay={() => (mode = "play")} />
  {:else}
    <DialogPlay {app} {dialog} />
  {/if}
{/key}
