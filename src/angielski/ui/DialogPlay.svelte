<!--
  Granie roli: aplikacja mówi swoje linijki, a Marta wybiera swoje spośród trzech.
  Odpowiedzi czyta syntezator mowy, więc słychać całą rozmowę.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { Dialog } from "../there-data.js";
  import { lineOptions } from "../there.js";
  import { starsFor } from "../deck.js";
  import { systemRng } from "../../domain/random.js";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English; dialog: Dialog };
  let { app, dialog }: Props = $props();

  let me = $state<0 | 1 | null>(null);
  let idx = $state(0);
  /** Ile linijek jest już widocznych na ekranie. */
  let revealed = $state(0);
  let options = $state<readonly string[]>([]);
  let answered = $state(false);
  let missedHere = $state(false);
  let mistakes = $state(0);
  let firstTry = $state(0);
  let wrongText = $state<string | null>(null);
  let burst = $state(0);

  const line = $derived(dialog.lines[idx]);
  const finished = $derived(me !== null && idx >= dialog.lines.length);
  const myTurn = $derived(me !== null && line !== undefined && line.who === me);
  const myCount = $derived(dialog.lines.filter((l) => l.who === me).length);

  function enter(i: number): void {
    idx = i;
    answered = false;
    missedHere = false;
    wrongText = null;
    const l = dialog.lines[i];
    if (l === undefined) {
      const stars = starsFor(firstTry, myCount);
      app.addStars(1 + stars);
      if (stars >= 2) burst += 1;
      return;
    }
    if (l.who !== me) {
      revealed = i + 1;
      app.say(l.text);
    } else {
      revealed = i;
      options = lineOptions(dialog, i, systemRng);
    }
  }

  function choose(role: 0 | 1): void {
    me = role;
    mistakes = 0;
    firstTry = 0;
    enter(0);
  }

  function pick(text: string): void {
    if (answered || line === undefined) return;
    if (text === line.text) {
      answered = true;
      revealed = idx + 1;
      wrongText = null;
      if (!missedHere) firstTry += 1;
      app.say(text);
    } else {
      missedHere = true;
      mistakes += 1;
      wrongText = text;
    }
  }
</script>

<Confetti {burst} />

{#if me === null}
  <div class="question">
    <p class="ask">Kogo grasz? Drugą rolę powie aplikacja.</p>
  </div>
  <div class="roles">
    {#each dialog.roles as r, i (i)}
      <button class="big-btn show" data-role={i} onclick={() => choose(i === 0 ? 0 : 1)}>{r}</button>
    {/each}
  </div>
{:else}
  <div class="chat" data-test="play-chat">
    {#each dialog.lines.slice(0, revealed) as l, i (i)}
      <div class="bubble" class:right={l.who === 1} class:mine={l.who === me}><small>{dialog.roles[l.who]}</small>{l.text}</div>
    {/each}
  </div>

  {#if finished}
    <div class="point-verdict" class:good={mistakes === 0} data-test="play-done">
      <b>{mistakes === 0 ? "Bezbłędnie! 🎉" : `Zagrane! Pomyłek: ${mistakes}`}</b>
      <p>Za pierwszym razem: {firstTry} z {myCount}</p>
    </div>
    <button class="big-btn good" data-test="play-again" onclick={() => (me = null)}>🎭 Zagraj jeszcze raz</button>
  {:else if myTurn && !answered}
    <p class="meta-line" data-test="play-prompt">Twoja kolej ({dialog.roles[me]}). Co mówisz?</p>
    <div class="lines-pool">
      {#each options as o (o)}
        <button class="line-btn" class:shake={wrongText === o} data-ok={o === line?.text ? "1" : "0"} onclick={() => pick(o)} onanimationend={() => (wrongText = null)}>
          {o}
        </button>
      {/each}
    </div>
  {:else}
    <button class="big-btn show" data-test="play-next" onclick={() => enter(idx + 1)}>Dalej ➜</button>
  {/if}
{/if}
