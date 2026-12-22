<!-- Awatary za gwiazdki: widać je przy pseudonimie w rankingu i w koncie. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { AVATARS, avatarEmoji, ownsAvatar } from "../rewards.js";
  import { bare, type QuizItem } from "../shop-quiz.js";
  import BuyQuiz from "./BuyQuiz.svelte";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let note = $state("");
  let burst = $state(0);

  let asking = $state<QuizItem | null>(null);

  const pool: readonly QuizItem[] = AVATARS.map((a) => ({ ...a, art: { emoji: a.emoji } }));

  /** Kupiony awatar wybiera się od razu, nowy — po quizie. */
  function tap(id: string): void {
    const item = pool.find((a) => a.id === id);
    if (item === undefined) return;
    if (ownsAvatar(app.rewards, id)) return pick(id);
    note = app.shortFor(item.price) ?? "";
    if (note === "") asking = item;
  }

  function pick(id: string): void {
    asking = null;
    const had = ownsAvatar(app.rewards, id);
    const why = app.buyAvatar(id);
    const a = AVATARS.find((x) => x.id === id);
    note = why ?? (had ? `Twój awatar: ${a?.en ?? ""}` : `Nowy awatar: ${a?.en ?? ""} 🎉`);
    if (why === null) {
      app.say(a?.en ?? "");
      if (!had) burst += 1;
    }
  }
</script>

<Confetti {burst} />

{#if asking !== null}
  {@const item = asking}
  <BuyQuiz {app} {item} {pool} onpass={() => pick(item.id)} onclose={() => (asking = null)} />
{/if}

<div class="avatar-now" data-test="avatar-now">
  <span class="avatar-big">{avatarEmoji(app.rewards.avatar)}</span>
  <p>Tak widzą Cię inni w rankingu.</p>
</div>
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

<div class="shop" data-test="avatar-shop">
  {#each AVATARS as a (a.id)}
    {@const has = ownsAvatar(app.rewards, a.id)}
    {@const on = app.rewards.avatar === a.id}
    <button class="shop-item" class:owned={has} class:wearing={on} data-avatar={a.id} onclick={() => tap(a.id)}>
      <span class="avatar-emoji">{a.emoji}</span>
      <b>{a.pl}</b>
      <small class="en-name">{has ? bare(a.en) : "???"}</small>
      <span class="price" class:short={!has && app.balance < a.price}>{on ? "✅ wybrany" : has ? "wybierz" : `⭐ ${a.price}`}</span>
    </button>
  {/each}
</div>
