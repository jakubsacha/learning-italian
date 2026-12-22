<!-- Awatary za gwiazdki: widać je przy pseudonimie w rankingu i w koncie. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import { AVATARS, avatarEmoji, ownsAvatar } from "../rewards.js";
  import Confetti from "../../ui/Confetti.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let note = $state("");
  let burst = $state(0);

  function pick(id: string): void {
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

<div class="avatar-now" data-test="avatar-now">
  <span class="avatar-big">{avatarEmoji(app.rewards.avatar)}</span>
  <p>Tak widzą Cię inni w rankingu.</p>
</div>
{#if note !== ""}<p class="shop-note" data-test="shop-note">{note}</p>{/if}

<div class="shop" data-test="avatar-shop">
  {#each AVATARS as a (a.id)}
    {@const has = ownsAvatar(app.rewards, a.id)}
    {@const on = app.rewards.avatar === a.id}
    <button class="shop-item" class:owned={has} class:wearing={on} data-avatar={a.id} onclick={() => pick(a.id)}>
      <span class="avatar-emoji">{a.emoji}</span>
      <small>{a.en}</small>
      <span class="price" class:short={!has && app.balance < a.price}>{on ? "✅ wybrany" : has ? "wybierz" : `⭐ ${a.price}`}</span>
    </button>
  {/each}
</div>
