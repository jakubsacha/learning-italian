<!--
  „Ubierz choinkę": obrazek i polskie słowo, cztery angielskie do wyboru.
  Każda dobra odpowiedź wiesza tę rzecz na choince; przy prawie bezbłędnej
  rundzie zapala się gwiazda na czubku.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { cardsOf, type Card } from "../words.js";
  import { options, starsFor } from "../deck.js";
  import { shuffle, systemRng } from "../../domain/random.js";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  /** Miejsca na ozdoby (procenty szerokości i wysokości choinki), od czubka w dół. */
  const SLOTS: readonly (readonly [number, number])[] = [
    [50, 24], [40, 36], [60, 37], [31, 50], [50, 48], [69, 51],
    [24, 65], [41, 63], [59, 64], [76, 66], [35, 77], [65, 78],
  ];

  /** Na choince jest 12 miejsc — runda to 12 losowych słówek ze wszystkich świątecznych. */
  const ROUND = 12;
  const newDeck = (): Card[] => shuffle(cardsOf("xmas"), systemRng).slice(0, ROUND);

  let deck = $state<readonly Card[]>(newDeck());
  let index = $state(0);
  let picked = $state<string | null>(null);
  let choices = $state<readonly Card[]>([]);
  let hung = $state<readonly Card[]>([]);
  let burst = $state(0);

  const current = $derived(deck[index]);
  const finished = $derived(index >= deck.length);
  const won = $derived(starsFor(hung.length, deck.length));
  const lit = $derived(finished && won >= 2);

  function deal(): void {
    const card = deck[index];
    choices = card === undefined ? [] : options(card, cardsOf("xmas"), systemRng);
    picked = null;
  }

  function start(): void {
    deck = newDeck();
    index = 0;
    hung = [];
    deal();
  }

  function pick(c: Card): void {
    if (picked !== null || current === undefined) return;
    picked = c.en;
    app.say(current.en);
    app.answer(current, c.en === current.en);
    if (c.en === current.en) {
      hung = [...hung, current];
    }
  }

  function next(): void {
    if (picked === null) return;
    index += 1;
    if (index >= deck.length) {
      app.addStars(won);
      if (won >= 2) burst += 1;
    }
    deal();
  }

  deal();
</script>

<Confetti {burst} />

<div class="tree" data-test="tree" data-hung={hung.length}>
  <svg viewBox="0 0 200 240" aria-hidden="true">
    <path fill="#2e7d32" stroke="#1b5e20" stroke-width="3" stroke-linejoin="round" d="M100 30L150 92H124L168 150H136L186 206H14L64 150H32L76 92H50Z" />
    <path fill="#795548" stroke="#4e342e" stroke-width="3" d="M88 206H112V230H88Z" />
    <path fill="none" stroke="#fff59d" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" d="M70 100Q100 116 132 98M52 160Q100 182 150 158M40 196Q100 214 166 194" />
  </svg>
  <span class="tree-star" class:lit data-test="tree-star">⭐</span>
  {#each hung as c, i (c.en)}
    {@const slot = SLOTS[i] ?? [50, 50]}
    <span class="orn" style="left:{slot[0]}%;top:{slot[1]}%"><Picture art={c.art} size="small" /></span>
  {/each}
</div>

{#if finished}
  <div class="finish" data-test="tree-over">
    <h2>{lit ? "Choinka gotowa! 🎄" : "Prawie gotowa!"}</h2>
    <p data-test="tree-score">Na choince: {hung.length} z {deck.length}</p>
    {#if !lit}<p>Zawieś co najmniej {Math.ceil(deck.length * 0.7)}, żeby zapalić gwiazdę.</p>{/if}
    <button class="big-btn good" data-test="tree-again" onclick={start}>🎄 Ubierz jeszcze raz</button>
  </div>
{:else if current !== undefined}
  <div class="game-top">
    <span data-test="tree-progress">{index + 1} z {deck.length}</span>
    <span class="streak">🎄 {hung.length}</span>
  </div>
  <div class="question" data-test="tree-question">
    <Picture art={current.art} size="small" />
    <div class="pl">{current.pl}</div>
    <div class="ask">Jak to jest po angielsku?</div>
  </div>
  <div class="choices">
    {#each choices as c (c.en)}
      <button
        class="choice"
        class:ok={picked !== null && c.en === current.en}
        class:no={picked === c.en && c.en !== current.en}
        disabled={picked !== null}
        data-ok={c.en === current.en ? "1" : "0"}
        onclick={() => pick(c)}>{c.en}</button
      >
    {/each}
  </div>
  {#if picked !== null}
    <button class="big-btn show" data-test="tree-next" onclick={next}>
      {picked === current.en ? "Wieszamy! ➜" : `To „${current.en}” ➜`}
    </button>
  {/if}
{/if}
