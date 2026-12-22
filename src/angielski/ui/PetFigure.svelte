<!-- Zwierzątko w swoim stroju: u siebie i w odwiedzinach. -->
<script lang="ts">
  import { CLOTHES, PETS, type RewardsState, type Slot } from "../rewards.js";
  import Picture from "./Picture.svelte";

  type Props = { rewards: RewardsState; sad?: boolean };
  let { rewards, sad = false }: Props = $props();

  const emoji = $derived(PETS.find((p) => p.kind === rewards.pet)?.emoji ?? "🐱");
  const worn = (slot: Slot) => CLOTHES.find((c) => c.slot === slot && rewards.wearing.includes(c.id));
</script>

{#snippet wear(slot: Slot)}
  {@const c = worn(slot)}
  {#if c !== undefined}<Picture art={{ draw: c.art }} size="small" />{/if}
{/snippet}

<div class="pet-body">
  <span class="pet-head-wear">{@render wear("head")}</span>
  <span class="pet-face" class:sad>{emoji}</span>
  <span class="pet-neck">{@render wear("neck")}</span>
  <span class="pet-back">{@render wear("back")}</span>
  <span class="pet-torso">{@render wear("body")}</span>
  <span class="pet-legs">{@render wear("legs")}</span>
  <span class="pet-feet">{@render wear("feet")}</span>
</div>
