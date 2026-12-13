<!-- Układanie rozmowy: pierwsza linijka jest dana, kolejne trzeba stukać po kolei. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { Dialog } from "../there-data.js";
  import { shuffle, systemRng } from "../../domain/random.js";
  import { starsFor } from "../deck.js";
  import Confetti from "../../ui/Confetti.svelte";
  import { untrack } from "svelte";

  type Props = { app: English; dialog: Dialog; onplay: () => void };
  let { app, dialog, onplay }: Props = $props();

  /** Numery linijek 1…n−1 w losowej kolejności; zerowa jest dana na starcie. */
  let pool = $state<readonly number[]>([]);
  let placed = $state(0);
  let mistakes = $state(0);
  let wrong = $state<number | null>(null);
  let burst = $state(0);

  const total = $derived(dialog.lines.length - 1);
  const done = $derived(placed >= total);
  const remaining = $derived(pool.filter((i) => i > placed));
  const shown = $derived(dialog.lines.slice(0, placed + 1));

  function tap(i: number): void {
    if (done) return;
    if (i === placed + 1) {
      placed += 1;
      wrong = null;
      app.say(dialog.lines[i]?.text ?? "");
      if (placed >= total) {
        const stars = starsFor(total - Math.min(mistakes, total), total);
        app.addStars(1 + stars);
        if (stars >= 2) burst += 1;
      }
    } else {
      mistakes += 1;
      wrong = i;
    }
  }

  function restart(): void {
    pool = shuffle(dialog.lines.slice(1).map((_, i) => i + 1), systemRng);
    placed = 0;
    mistakes = 0;
    wrong = null;
  }

  // Świeża rozmowa przy każdym wejściu (komponent jest tworzony od nowa przy zmianie dialogu).
  $effect(() => {
    void dialog;
    untrack(restart);
  });
</script>

<Confetti {burst} />

<div class="chat" data-test="dlg-chat">
  {#each shown as l, i (i)}
    <div class="bubble" class:right={l.who === 1}><small>{dialog.roles[l.who]}</small>{l.text}</div>
  {/each}
</div>

{#if done}
  <div class="point-verdict" class:good={mistakes === 0} data-test="dlg-done">
    <b>{mistakes === 0 ? "Bezbłędnie! 🎉" : `Ułożone! Pomyłek: ${mistakes}`}</b>
  </div>
  <button class="big-btn good" data-test="dlg-to-play" onclick={onplay}>🎭 Zagraj tę rozmowę</button>
  <button class="big-btn show" data-test="dlg-again" onclick={restart}>🔁 Jeszcze raz</button>
{:else}
  <p class="meta-line" data-test="dlg-hint">Która linijka jest następna? ({placed + 1} z {total + 1})</p>
  <div class="lines-pool" data-test="dlg-pool">
    {#each remaining as i (i)}
      <button class="line-btn" class:shake={wrong === i} data-line={i} onclick={() => tap(i)} onanimationend={() => (wrong = null)}>
        {dialog.lines[i]?.text}
      </button>
    {/each}
  </div>
  <p class="meta-line" data-test="dlg-mistakes">Pomyłki: {mistakes}</p>
{/if}