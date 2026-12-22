<!--
  Zwierzątko: wybiera się je za darmo, ubiera w ubrania z Unitu 2 i karmi.
  Najedzenie i humor spadają z czasem — trzeba karmić (gwiazdki) i bawić się (pytania).
  Zdanie pod spodem opisuje strój z „have got" (albo „hasn't got").
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { CLOTHES, MAX_CARE, PETS, petSentence, type PetKind } from "../rewards.js";
  import { bare, type QuizItem } from "../shop-quiz.js";
  import PetFigure from "./PetFigure.svelte";
  import Playing from "./Playing.svelte";
  import Feeding from "./Feeding.svelte";
  import BuyQuiz from "./BuyQuiz.svelte";
  import Picture from "./Picture.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let note = $state("");
  let burst = $state(0);
  const SHELVES = [
    { title: "🎄 Świąteczne ubranka", test: "closet-xmas", items: CLOTHES.filter((c) => c.xmas === true) },
    { title: "👕 Szafa", test: "closet", items: CLOTHES.filter((c) => c.xmas !== true) },
  ];

  let choosing = $state(false);
  let asking = $state<QuizItem | null>(null);

  const pool: readonly QuizItem[] = CLOTHES.map((c) => ({ ...c, art: { draw: c.art } }));

  function ask(id: string): void {
    const item = pool.find((c) => c.id === id);
    if (item === undefined) return;
    note = app.shortFor(item.price) ?? "";
    if (note === "") asking = item;
  }

  const pet = $derived(PETS.find((p) => p.kind === app.rewards.pet));
  const care = $derived(app.care() ?? { food: 0, hearts: 0, en: "", needs: null });

  function choose(kind: PetKind): void {
    app.choosePet(kind);
    choosing = false;
  }

  function buy(id: string): void {
    asking = null;
    const why = app.buyClothes(id);
    note = why ?? "Nowe ubranie! 🎉";
    if (why === null) {
      burst += 1;
      app.say(petSentence(app.rewards));
    }
  }
</script>

<Confetti {burst} />

{#if asking !== null}
  {@const item = asking}
  <BuyQuiz {app} {item} {pool} onpass={() => buy(item.id)} onclose={() => (asking = null)} />
{/if}

{#if pet === undefined || choosing}
  <div class="question">
    <p class="ask">Wybierz swoje zwierzątko — za darmo!</p>
    <div class="pet-pick">
      {#each PETS as p (p.kind)}
        <button class="pet-choice" data-pet={p.kind} onclick={() => choose(p.kind)}>
          <span>{p.emoji}</span><b>{p.kind}</b><small>{p.pl}</small>
        </button>
      {/each}
    </div>
  </div>
{:else}
  <div class="pet-stage" data-test="pet" data-pet={pet.kind}>
    <div class="care">
      <span role="img" aria-label="Najedzenie: {care.food} z {MAX_CARE}" data-test="food" data-food-level={care.food}>
        {#each { length: MAX_CARE } as _, i (i)}<span class:off={i >= care.food}>🍗</span>{/each}
      </span>
      <span role="img" aria-label="Humor: {care.hearts} z {MAX_CARE}" data-test="hearts" data-hearts={care.hearts}>
        {#each { length: MAX_CARE } as _, i (i)}<span class:off={i >= care.hearts}>❤️</span>{/each}
      </span>
    </div>
    <p class="pet-says" data-test="mood">
      {care.en}
      <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(care.en)}>🔊</button>
    </p>
    <PetFigure rewards={app.rewards} sad={care.needs !== null} />
    <p class="pet-sentence" data-test="pet-sentence">
      {petSentence(app.rewards)}
      <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(petSentence(app.rewards))}>🔊</button>
    </p>
    <div class="care-actions"><Feeding {app} /><Playing {app} /></div>
    <p class="care-tip">Głód rośnie co 6 godzin, a serduszka spadają co 8. Głodne zwierzątko smutnieje szybciej.</p>
  </div>
  {#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

  {#each SHELVES as shelf (shelf.title)}
    <h3 class="list-head">{shelf.title}</h3>
    <div class="shop" data-test={shelf.test}>
    {#each shelf.items as c (c.id)}
      {@const has = app.rewards.closet.includes(c.id)}
      {@const on = app.rewards.wearing.includes(c.id)}
      <button
        class="shop-item"
        class:owned={has}
        class:wearing={on}
        data-clothes={c.id}
        onclick={() => (has ? app.wear(c.id) : ask(c.id))}
      >
        <Picture art={{ draw: c.art }} size="small" />
        <b>{c.pl}</b>
        <small class="en-name">{has ? bare(c.en) : "???"}</small>
        <span class="price" class:short={!has && app.balance < c.price}>{has ? (on ? "👕 zdejmij" : "załóż") : `⭐ ${c.price}`}</span>
      </button>
    {/each}
    </div>
  {/each}
  <button class="parent-unlock dark" onclick={() => (choosing = true)}>Zmień zwierzątko</button>
{/if}
