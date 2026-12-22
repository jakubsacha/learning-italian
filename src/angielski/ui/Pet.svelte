<!--
  Zwierzątko: wybiera się je za darmo, ubiera w ubrania z Unitu 2 i karmi.
  Serduszka spadają o jedno dziennie — warto wracać do nauki codziennie.
  Zdanie pod spodem opisuje strój z „have got" (albo „hasn't got").
-->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { CLOTHES, FOOD_PRICE, MAX_HEARTS, PETS, heartsNow, petSentence, type PetKind } from "../rewards.js";
  import { bare, type QuizItem } from "../shop-quiz.js";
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
  const hearts = $derived(heartsNow(app.rewards, app.today()));
  const worn = (slot: string) => CLOTHES.find((c) => c.slot === slot && app.rewards.wearing.includes(c.id));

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

  function eat(): void {
    const why = app.feedPet();
    note = why ?? "Mniam! 💖";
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
    <div class="hearts" data-test="hearts" data-hearts={hearts}>
      {#each { length: MAX_HEARTS } as _, i (i)}<span>{i < hearts ? "❤️" : "🤍"}</span>{/each}
    </div>
    <div class="pet-body">
      {#if worn("head") !== undefined}
        <span class="pet-head-wear"><Picture art={{ draw: worn("head")?.art ?? "" }} size="small" /></span>
      {/if}
      <span class="pet-face" class:sad={hearts === 0}>{pet.emoji}</span>
      {#if worn("neck") !== undefined}
        <span class="pet-neck"><Picture art={{ draw: worn("neck")?.art ?? "" }} size="small" /></span>
      {/if}
      {#if worn("back") !== undefined}
        <span class="pet-back"><Picture art={{ draw: worn("back")?.art ?? "" }} size="small" /></span>
      {/if}
      <span class="pet-torso">
        {#if worn("body") !== undefined}<Picture art={{ draw: worn("body")?.art ?? "" }} size="small" />{/if}
      </span>
      <span class="pet-legs">
        {#if worn("legs") !== undefined}<Picture art={{ draw: worn("legs")?.art ?? "" }} size="small" />{/if}
      </span>
      <span class="pet-feet">
        {#if worn("feet") !== undefined}<Picture art={{ draw: worn("feet")?.art ?? "" }} size="small" />{/if}
      </span>
    </div>
    <p class="pet-sentence" data-test="pet-sentence">
      {petSentence(app.rewards)}
      <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(petSentence(app.rewards))}>🔊</button>
    </p>
    <button class="big-btn good" data-test="feed" onclick={eat}>🍎 Nakarm ({FOOD_PRICE} ⭐)</button>
    {#if hearts === 0}<p class="lock-note dark">Twoje zwierzątko jest głodne… Ucz się i nakarm je! 🥺</p>{/if}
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
