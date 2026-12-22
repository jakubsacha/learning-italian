<!-- Ranking tygodnia i ogólny: pseudonimy i gwiazdki wszystkich zarejestrowanych. -->
<script lang="ts">
  import type { English } from "../app.svelte.js";
  import type { CloudSync } from "../sync.svelte.js";
  import { ranking, type Score } from "../cloud.js";
  import { avatarEmoji } from "../rewards.js";

  type Props = { app: English; sync: CloudSync; onaccount: () => void };
  let { app, sync, onaccount }: Props = $props();

  let kind = $state<"week" | "all">("week");
  let scores = $state<readonly Score[]>([]);
  let error = $state("");
  let loading = $state(false);

  const rows = $derived(ranking(scores, kind, app.currentWeek()));
  const MEDAL = ["🥇", "🥈", "🥉"];

  async function load(): Promise<void> {
    if (sync.user === null) return;
    loading = true;
    await sync.flush();
    const r = await sync.scores();
    loading = false;
    if (r.ok) {
      scores = r.value;
      error = "";
    } else error = r.error;
  }

  $effect(() => {
    if (sync.user !== null) void load();
  });
</script>

{#if !sync.available}
  <p class="account-note" data-test="ranking-off">Ranking działa po połączeniu z chmurą — teraz jest niedostępna.</p>
{:else if sync.user === null}
  <div class="finish" data-test="ranking-login">
    <div class="trophy">🏆</div>
    <h2>Ranking</h2>
    <p>Załóż konto albo zaloguj się, żeby zobaczyć, ile gwiazdek zbierają inni.</p>
    <button class="big-btn good" onclick={onaccount}>👤 Załóż konto / zaloguj się</button>
  </div>
{:else}
  <div class="dir" role="group" aria-label="Ranking">
    <button aria-pressed={kind === "week"} data-test="rank-week" onclick={() => (kind = "week")}>📅 Ten tydzień</button>
    <button aria-pressed={kind === "all"} data-test="rank-all" onclick={() => (kind = "all")}>🏆 Ogółem</button>
  </div>
  {#if error !== ""}
    <p class="account-note err" data-test="ranking-error">{error}</p>
  {:else if rows.length === 0}
    <p class="account-note" data-test="ranking-empty">{loading ? "Wczytuję…" : "Jeszcze nikt nie ma gwiazdek. Bądź pierwsza! ⭐"}</p>
  {:else}
    <ol class="ranking" data-test="ranking">
      {#each rows as r, i (r.username)}
        <li class:me={r.username === sync.user} data-user={r.username}>
          <span class="place">{MEDAL[i] ?? i + 1}</span>
          <span class="avatar-emoji small" data-test="row-avatar">{avatarEmoji(r.avatar)}</span>
          <b>{r.username}</b>
          <span class="pts">⭐ {kind === "all" ? r.stars : r.weekStars}</span>
        </li>
      {/each}
    </ol>
  {/if}
  <button class="parent-unlock dark" data-test="ranking-refresh" onclick={() => void load()}>🔄 Odśwież</button>
{/if}
