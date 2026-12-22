<!--
  Konto: pseudonim i hasło, bez e-maila i bez prawdziwego nazwiska. Po zalogowaniu
  postęp i gwiazdki są w chmurze — na innym urządzeniu albo po wyczyszczeniu
  przeglądarki wystarczy się zalogować.
-->
<script lang="ts">
  import type { CloudSync } from "../sync.svelte.js";

  type Props = { sync: CloudSync };
  let { sync }: Props = $props();

  let username = $state("");
  let password = $state("");
  let error = $state("");
  let busy = $state(false);

  async function enter(create: boolean): Promise<void> {
    busy = true;
    error = "";
    const r = await sync.enter({ username, password }, create);
    busy = false;
    if (!r.ok) error = r.error;
    else password = "";
  }
</script>

{#if !sync.available}
  <p class="account-note" data-test="account-off">Konta są teraz niedostępne — postęp zapisuje się na tym urządzeniu.</p>
{:else if !sync.ready}
  <p class="account-note">Sprawdzam konto…</p>
{:else if sync.user !== null}
  <div class="finish" data-test="account-in">
    <div class="trophy">☁️</div>
    <h2>Cześć, {sync.user}!</h2>
    <p data-test="sync-status">
      {#if sync.status === "error"}⚠️ {sync.message}
      {:else if sync.status === "saving"}Zapisuję w chmurze…
      {:else}✅ Postęp i gwiazdki są zapisane w chmurze.{/if}
    </p>
    <p class="account-note">Na innym telefonie albo po wyczyszczeniu przeglądarki zaloguj się tym samym pseudonimem — wszystko wróci.</p>
    <button class="big-btn show" data-test="logout" onclick={() => void sync.signOut()}>Wyloguj</button>
  </div>
{:else}
  <form class="account-form" data-test="account-form" onsubmit={(e) => { e.preventDefault(); void enter(false); }}>
    <p class="account-note">
      Konto zapisuje postęp i gwiazdki w chmurze i dodaje Cię do rankingu. Wystarczy <b>pseudonim</b> (nie podawaj
      nazwiska) i hasło — bez e-maila.
    </p>
    <label>Pseudonim <input bind:value={username} autocomplete="username" autocapitalize="none" placeholder="np. kotek_marty" data-test="nick" /></label>
    <label>Hasło <input bind:value={password} type="password" autocomplete="current-password" placeholder="co najmniej 6 znaków" data-test="password" /></label>
    {#if error !== ""}<p class="account-note err" data-test="account-error">{error}</p>{/if}
    <button class="big-btn good" type="submit" disabled={busy} data-test="login">Zaloguj się</button>
    <button class="big-btn show" type="button" disabled={busy} data-test="signup" onclick={() => void enter(true)}>✨ Załóż nowe konto</button>
    <p class="account-note small">
      Pseudonim: małe litery a–z bez polskich znaków, cyfry, „-” i „_”. Zapisz hasło w zeszycie — bez e-maila nie da się go
      przypomnieć (rodzic może je zmienić w panelu Supabase).
    </p>
  </form>
{/if}
