<!--
  Karmienie: zwierzątko prosi po angielsku o konkretne jedzenie. Właściwe z tacy
  kosztuje gwiazdki i daje serduszka; pomyłka nic nie kosztuje, tylko mówi, co to było.
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { FOOD_PRICE, MAX_CARE } from "../rewards.js";
  import { newOrder, request, type Food } from "../food.js";
  import { systemRng } from "../../domain/random.js";

  type Props = { app: English };
  let { app }: Props = $props();

  let order = $state.raw(newOrder(systemRng));
  let open = $state(false);
  let note = $state("");
  let wrong = $state<readonly string[]>([]);

  const full = $derived((app.care()?.food ?? 0) >= MAX_CARE);

  function start(): void {
    note = full ? "Jest już najedzone! 🍗" : (app.shortFor(FOOD_PRICE) ?? "");
    if (note !== "") return;
    wrong = [];
    open = true;
    app.say(request(order.want));
  }

  function give(f: Food): void {
    if (f.en !== order.want.en) {
      wrong = [...wrong, f.en];
      note = `Oj! To jest ${f.en} (${f.pl}).`;
      app.say(`No, thank you. That's ${f.en}.`);
      return;
    }
    const why = app.feedPet();
    note = why ?? `Mniam! ${f.en} = ${f.pl} 🍗`;
    if (why === null) app.say("Yummy! Thank you!");
    order = newOrder(systemRng, f.en);
    open = false;
  }
</script>

{#if open}
  <div class="feeding" data-test="feeding" data-want={order.want.en}>
    <p class="pet-says">
      {request(order.want)}
      <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(request(order.want))}>🔊</button>
    </p>
    <div class="tray">
      {#each order.tray as f (f.en)}
        <button data-food={f.en} aria-label={f.pl} disabled={wrong.includes(f.en)} onclick={() => give(f)}>{f.emoji}</button>
      {/each}
    </div>
  </div>
{:else}
  <button class="big-btn good" data-test="feed" onclick={start}>🍽️ Nakarm ({FOOD_PRICE} ⭐)</button>
{/if}
{#if note !== ""}<p class="feed-note" data-test="feed-note" aria-live="polite">{note}</p>{/if}
