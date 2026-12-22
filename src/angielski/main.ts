/**
 * Start podstrony z angielskim. Zapis jest w przeglądarce, a po zalogowaniu
 * jego kopia trafia do chmury (Supabase) — wyczyszczone ciasteczka nic nie zabierają.
 */

import { mount } from "svelte";
import App from "./ui/App.svelte";
import "../ui/app.css";
import "./angielski.css";
import { English } from "./app.svelte.js";
import { CloudSync, observed } from "./sync.svelte.js";
import type { EnglishCloud } from "./cloud.js";
import { browserStore, memoryStore } from "../storage/stores.js";
import { webSpeech } from "../adapters/web-speech.js";
import { cloudConfigured } from "../config.js";

const UNDER_TEST = import.meta.env.MODE === "test";

async function loadCloud(): Promise<EnglishCloud | null> {
  if (UNDER_TEST) return (await import("./cloud-fake.js")).fakeCloud();
  if (!cloudConfigured()) return null;
  return (await import("./cloud-supabase.js")).supabaseCloud();
}

const base = (() => {
  try {
    return browserStore(window.localStorage);
  } catch {
    return memoryStore();
  }
})();

let sync: CloudSync | null = null;
const store = observed(base, () => sync?.schedule());
const app = new English({
  store,
  speech: webSpeech(window.speechSynthesis, "en-GB"),
  // Zadanie dnia zależy od daty, więc w testach podstawiamy je sami.
  ...(UNDER_TEST ? { taskFor: () => window.__EN_TASK ?? { unit: null, goal: 9999, label: "test" } } : {}),
});
sync = new CloudSync(store, app);
void sync.connect(loadCloud().catch(() => null));

// Przy zamykaniu karty wysyłamy to, co czeka.
addEventListener("pagehide", () => void sync?.flush());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") void sync?.flush();
});

const target = document.getElementById("app");
if (target !== null) mount(App, { target, props: { app, sync } });
