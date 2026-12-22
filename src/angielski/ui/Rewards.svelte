<!-- Nagrody za gwiazdki: pokój do urządzenia i zwierzątko do ubierania i karmienia. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import Room from "./Room.svelte";
  import Pet from "./Pet.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let part = $state<"room" | "pet">("room");
</script>

<p class="rewards-intro">
  Masz <b data-test="balance">⭐ {app.balance}</b> do wydania. Gwiazdki zdobywasz w nauce — w rankingu liczą się wszystkie, także wydane.
</p>

<div class="dir" role="group" aria-label="Nagrody">
  <button aria-pressed={part === "room"} data-test="rewards-room" onclick={() => (part = "room")}>🏠 Mój pokój</button>
  <button aria-pressed={part === "pet"} data-test="rewards-pet" onclick={() => (part = "pet")}>🐾 Zwierzątko</button>
</div>

{#if part === "room"}
  <Room {app} />
{:else}
  <Pet {app} />
{/if}
