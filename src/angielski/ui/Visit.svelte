<!-- Odwiedziny: dom i zwierzątko osoby z rankingu, opisane zdaniem z „has got". Tylko do oglądania. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { CloudSync } from "../sync.svelte.js";
  import { avatarEmoji, decodeHome, flowerOf, flowerSentence, paintSentence, petSentence, visitSentence, type RewardsState, type RoomId } from "../rewards.js";
  import FlowerPot from "./FlowerPot.svelte";
  import RoomScene from "./RoomScene.svelte";
  import PetFigure from "./PetFigure.svelte";

  type Props = { app: English; sync: CloudSync; who: string; avatar: string; onclose: () => void };
  let { app, sync, who, avatar, onclose }: Props = $props();

  let room = $state<RoomId>("bedroom");
  let home = $state.raw<RewardsState | null>(null);
  let flower = $state<string | null>(null);
  let total = $state(0);
  let watered = $state(false);
  let busy = $state(false);
  let flowerNote = $state("");
  let note = $state("Pukam do drzwi… 🚪");

  const mine = $derived(who === sync.user);

  async function water(): Promise<void> {
    busy = true;
    const r = await sync.water(who);
    busy = false;
    if (!r.ok) flowerNote = r.error;
    else if (r.value === "nobody" || r.value === "self") flowerNote = "Tego kwiatka nie da się podlać.";
    else {
      if (r.value === "ok") total += 1;
      watered = true;
    }
  }

  const name = $derived(who.charAt(0).toUpperCase() + who.slice(1));

  $effect(() => {
    void sync.home(who).then((r) => {
      home = r.ok ? decodeHome(r.value) : null;
      if (r.ok) flower = flowerOf(r.value);
      note = !r.ok ? r.error : home === null ? `${name} nie ma jeszcze nic w domu.` : "";
    });
    void sync.flower(who).then((r) => {
      if (r.ok) ({ total, today: watered } = r.value);
      else flowerNote = r.error;
    });
  });
</script>

{#snippet line(text: string, test: string)}
  <p class="pet-sentence" data-test={test}>
    {text}
    <button class="say-mini" aria-label="Przeczytaj" onclick={() => app.say(text)}>🔊</button>
  </p>
{/snippet}

<div data-test="visit" data-user={who}>
  <button class="back" data-test="visit-close" onclick={onclose}>← Wróć do rankingu</button>
  <h2 class="visit-title">{avatarEmoji(avatar)} {name}'s house</h2>
  {#if home === null}
    <p class="account-note" data-test="visit-note">{note}</p>
  {:else}
    <RoomScene rewards={home} bind:room say={(t) => app.say(t)} empty="Tu jest jeszcze pusto." />
    {@render line(`${visitSentence(who, home, room)} ${paintSentence(home, room)}`.trim(), "visit-sentence")}
    {#if home.pet !== null}
      <div class="pet-stage">
        <PetFigure rewards={home} />
        {@render line(petSentence(home, `${name}'s`), "visit-pet")}
      </div>
    {/if}
  {/if}
  {#if flower !== null}
    <div class="flower-card">
      <FlowerPot id={flower} {total} />
      {@render line(flowerSentence(`${name}'s`, flower, total), "visit-flower")}
      {#if flowerNote !== ""}
        <p class="flower-info" data-test="water-note">{flowerNote}</p>
      {:else if mine}
        <p class="flower-info" data-test="water-note">To Twój kwiatek. Podlewać mogą go inni.</p>
      {:else if watered}
        <p class="flower-info" data-test="water-note">💧 Podlany! Wróć jutro.</p>
      {:else}
        <button class="big-btn good" data-test="water" disabled={busy} onclick={() => void water()}>💧 Podlej (po 1 ⭐ dla Was)</button>
      {/if}
    </div>
  {/if}
</div>
