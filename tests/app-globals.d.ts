/**
 * To, co testy podstawiają na `window`. Aplikacja tego nie czyta poza paczką
 * zbudowaną w trybie `test` — w produkcyjnej gałęzi tych odwołań nie ma.
 */
export {};

declare global {
  interface Window {
    /** Wypowiedzi zebrane przez atrapę syntezatora mowy. */
    __spoken?: string[];
    /** Atrapa bazy chmury. Jej brak znaczy „tryb lokalny". */
    __DB?: { users: unknown[]; rows: unknown[] };
    /** Wspólny cel dzienny podstawiony na czas testu. */
    __GOAL?: number;
    /** Zadanie dnia na czas testu; bez niego w testach jest nieosiągalne, żeby data nie zmieniała wyników. */
    __EN_TASK?: { unit: 2 | 3 | "there" | "have" | "xmas" | null; goal: number; label: string };
    /** Atrapa chmury angielskiego: konta, postęp i ranking. */
    __EN_DB?: {
      users: { id: string; username: string; password: string }[];
      progress: Record<string, unknown>;
      scores: Record<string, { username: string; stars: number; week: string; week_stars: number; avatar?: string; home?: unknown }>;
      waterings?: { owner: string; waterer: string; day: string }[];
      broken?: boolean;
    };
  }
}
