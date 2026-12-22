<!-- Nagrody za gwiazdki: dom do urządzenia, zwierzątko do ubierania i karmienia, awatary. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import Room from "./Room.svelte";
  import Pet from "./Pet.svelte";
  import Avatars from "./Avatars.svelte";

  type Part = "room" | "pet" | "avatar";
  type Props = { app: English; part?: Part };
  let { app, part = $bindable("room") }: Props = $props();

</script>

<p class="rewards-intro">
  Masz <b data-test="balance">⭐ {app.balance}</b> do wydania. Żeby coś kupić, trzeba wiedzieć, jak to jest po angielsku! W rankingu liczą się też wydane gwiazdki.
</p>

<div class="dir three" role="group" aria-label="Nagrody">
  <button aria-pressed={part === "room"} data-test="rewards-room" onclick={() => (part = "room")}>🏠 Dom</button>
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
