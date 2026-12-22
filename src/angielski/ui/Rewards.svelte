<!-- Nagrody za gwiazdki: pokój do urządzenia i zwierzątko do ubierania i karmienia. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import Room from "./Room.svelte";
  import Pet from "./Pet.svelte";
  import Avatars from "./Avatars.svelte";

  type Props = { app: English };
  let { app }: Props = $props();

  let part = $state<"room" | "pet" | "avatar">("room");
</script>

<p class="rewards-intro">
  Masz <b data-test="balance">⭐ {app.balance}</b> do wydania. Gwiazdki zdobywasz w nauce — w rankingu liczą się wszystkie, także wydane.
</p>

<div class="dir three" role="group" aria-label="Nagrody">
  <button aria-pressed={part === "room"} data-test="rewards-room" onclick={() => (part = "room")}>🏠 Pokój</button>
  <button aria-pressed={part === "pet"} data-test="rewards-pet" onclick={() => (part = "pet")}>🐾 Zwierzątko</button>
  <button aria-pressed={part === "avatar"} data-test="rewards-avatar" onclick={() => (part = "avatar")}>😎 Awatar</button>
</div>

{#if part === "room"}
  <Room {app} />
{:else if part === "pet"}
  <Pet {app} />
{:else}
  <Avatars {app} />
{/if}
