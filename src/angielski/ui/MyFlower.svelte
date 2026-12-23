<!-- Mój kwiatek: ile razy go podlano, kto to zrobił i sklepik z innymi kwiatkami. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { CloudSync } from "../sync.svelte.js";
  import { FLOWERS, flowerSentence, ownsFlower, type Flower } from "../rewards.js";
  import type { QuizItem } from "../shop-quiz.js";
  import BuyQuiz from "./BuyQuiz.svelte";
  import FlowerPot from "./FlowerPot.svelte";

  type Props = { app: English; sync: CloudSync };
  let { app, sync }: Props = $props();

  let total = $state(0);
  let error = $state("");
  let note = $state("");
  let asking = $state.raw<QuizItem | null>(null);

  const pool: readonly QuizItem[] = FLOWERS.map((f) => ({ ...f, art: { emoji: f.emoji } }));
  const sentence = $derived(flowerSentence("My", app.rewards.flower, total));

  $effect(() => {
    if (sync.user === null) return;
    void sync.collect().then((r) => {
      if (r.ok) total = r.value.total;
      else error = r.error;
    });
  });

  function tap(f: Flower): void {
    if (ownsFlower(app.rewards, f.id)) return choose(f.id);
    note = app.shortFor(f.price) ?? "";
    if (note === "") asking = pool.find((x) => x.id === f.id) ?? null;
  }

  function choose(id: string): void {
    asking = null;
    note = app.buyFlower(id) ?? "";
    if (note === "") app.say(FLOWERS.find((f) => f.id === id)?.en ?? "");
  }
</script>

{#if asking !== null}
  {@const item = asking}
  <BuyQuiz {app} {item} {pool} onpass={() => choose(item.id)} onclose={() => (asking = null)} />
{/if}

<div class="flower-card" data-test="my-flower">
  <FlowerPot id={app.rewards.flower} {total} />
  <p class="pet-sentence" data-test="flower-sentence">
    {sentence}
    <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(sentence)}>🔊</button>
  </p>
  <p class="flower-info" data-test="flower-info">
    {#if sync.user === null}
      Zaloguj się w zakładce 👤 Konto, a inni będą mogli podlewać Twój kwiatek.
    {:else if error !== ""}
      {error}
    {:else}
      💧 Podlany {total} {total === 1 ? "raz" : "razy"}. Każda osoba może go podlać raz dziennie: +1 ⭐ dla Ciebie i dla niej.
    {/if}
  </p>
</div>
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}
<div class="shop" data-test="flower-shop">
  {#each FLOWERS as f (f.id)}
    {@const has = ownsFlower(app.rewards, f.id)}
    <button class="shop-item" class:have={has} aria-pressed={app.rewards.flower === f.id} data-buy={f.id} onclick={() => tap(f)}>
      <span class="pic emoji small" aria-hidden="true">{f.emoji}</span>
      <b>{f.pl}</b>
      <small class="en-name">{has ? f.en : "???"}</small>
      <span class="price" class:short={!has && app.balance < f.price}>{app.rewards.flower === f.id ? "✓ stoi w domu" : has ? "postaw" : `⭐ ${f.price}`}</span>
    </button>
  {/each}
</div>
