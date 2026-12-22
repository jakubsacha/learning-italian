<!-- Odwiedziny: dom i zwierzątko osoby z rankingu, opisane zdaniem z „has got". Tylko do oglądania. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { CloudSync } from "../sync.svelte.js";
  import { avatarEmoji, decodeHome, paintSentence, petSentence, visitSentence, type RewardsState, type RoomId } from "../rewards.js";
  import RoomScene from "./RoomScene.svelte";
  import PetFigure from "./PetFigure.svelte";

  type Props = { app: English; sync: CloudSync; who: string; avatar: string; onclose: () => void };
  let { app, sync, who, avatar, onclose }: Props = $props();

  let room = $state<RoomId>("bedroom");
  let home = $state.raw<RewardsState | null>(null);
  let note = $state("Pukam do drzwi… 🚪");

  const name = $derived(who.charAt(0).toUpperCase() + who.slice(1));

  $effect(() => {
    void sync.home(who).then((r) => {
      home = r.ok ? decodeHome(r.value) : null;
      note = !r.ok ? r.error : home === null ? `${name} nie ma jeszcze nic w domu.` : "";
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
</div>
