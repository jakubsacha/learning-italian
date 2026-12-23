# Włoski na co dzień

Aplikacja do nauki włoskiego dla osób mówiących po polsku: fiszki z powtórkami rozłożonymi
w czasie, quiz, układanie zdań i słownik. Strona statyczna, bez backendu; konta i wspólna
tablica wyników działają na Supabase.

Napisana w TypeScripcie i Svelte 5, budowana Vitem do statycznych plików.

## Architektura

Strzałka zależności wskazuje do środka: `domain/` nie importuje niczego spoza `domain/`.

| Katalog | Co tam jest | Co wolno mu importować |
| --- | --- | --- |
| `src/domain/` | harmonogram, kolejka, dobór ćwiczeń, sesja, statystyki, scalanie | tylko siebie |
| `src/data/` | słownictwo (1914 haseł) i zdania (186) jako typowany moduł | `domain`, `storage` |
| `src/ports/` | czego aplikacja potrzebuje od świata: zapis, zegar, mowa, chmura | `domain` |
| `src/adapters/` | jak to jest zrobione: `localStorage`, Web Speech, Supabase | `ports` |
| `src/storage/` | granica danych: dekodery, migracje, klucze zapisu | `domain`, `ports` |
| `src/app/` | stan aplikacji (runes) — spina domenę z portami | wszystko powyżej |
| `src/ui/` | komponenty Svelte, wyłącznie prezentacja | `app`, typy z `domain` |
| `src/main.ts` | start: składa porty z adapterami i montuje interfejs | wszystko |

Domena jest czysta — zero DOM, zero `fetch`, zero `localStorage`, zegar i losowość
wstrzykiwane — więc da się ją przetestować bez przeglądarki. Stąd 112 testów
jednostkowych chodzących w ułamku sekundy.

Typy są ustawione tak, żeby stanów niepoprawnych nie dało się wyrazić: `Exercise`,
`Session`, `Phase` i `Sync` to unie rozróżniane po polu, a nie zbiory luźnych flag.
Skalary mają marki (`DayNumber` to nie `Days`), więc pomyłka jednostek nie kompiluje się.
Włączone `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
`noPropertyAccessFromIndexSignature` i `verbatimModuleSyntax`; `any` nie występuje.

Miejsce na LLM jest przewidziane: wejdzie jako kolejny port (`Tutor`), więc domena nigdy
nie dowie się o HTTP ani o kluczach. Strona statyczna nie może trzymać klucza API, więc
docelowo pośredniczyć będzie funkcja brzegowa Supabase.

- `src/` — kod aplikacji (podział wyżej)
- `src/marta/` — podstrona z angielskim dla dziecka (patrz niżej)
- `src/historia/` — podstrona z historią (patrz niżej)
- `src/angielski/` — fiszki z angielskiego, Unit 2 (patrz niżej)
- `src/wieki/` — gra „Który to wiek?" (patrz niżej)
- `supabase.sql` — schemat bazy

## Podstrona dla Marty — angielski

`/marta/` to druga strona zbudowana z tego samego rdzenia: **cała domena jest wspólna**,
więc powtórki rozłożone w czasie, wagi dowodu, dobór formy pytania i maszyna stanu sesji
działają tam bez jednej linijki zmiany. Różni się materiał, zapis i wygląd.

- **Materiał**: odmiana czasownika *be* (formy pełne, skrócone, przeczenia, pytania),
  rodzina, kilka przymiotników do budowania zdań i garść zwrotów — 70 haseł i 24 zdania
  z luką. Nowe słówka dosypuje się w `src/marta/words.json`, zdania w `sentences.json`.
- **Zapis** ma własne klucze (`marta.*`), więc nauka taty i córki mieszkają w jednej
  przeglądarce i nic sobie nie nadpisują. Konta w chmurze tu nie ma i nie będzie.
- **Interfejs** jest prostszy: dwie zakładki, większe litery, **trzy oceny zamiast czterech**
  („Nie wiem / Prawie / Umiem!"), a postęp sesji to gwiazdki, nie procenty.
- **Sześć nowych słówek dziennie** — mało i codziennie bije dużo raz w tygodniu.
- **Wpisywanie z klawiatury** dostają tylko krótkie, jednowyrazowe hasła: ośmiolatka nie ma
  przepisywać „What is your name?" litera po literze, żeby zaliczyć kartę.
- Syntezator mowy dostaje `en-GB` zamiast `it-IT`.

Zdania z luką są szukane zwykłym `indexOf`, więc luka `is` w zdaniu „This is my family."
trafiłaby w środek słowa „This". Pilnuje tego test — i to on wyłapał, że „My parents are…"
nie nadaje się na lukę `are`, bo „parents" zawiera te litery.

## Fiszki z angielskiego — Unit 2

`/angielski/` to fiszki ze słówek z niebieskich ramek w „Wordlist" Unit 2: ubrania (2.1),
przymiotniki (2.2), pytania o mnie (2.4) i moje rzeczy (2.5) — 39 haseł w `src/angielski/words.ts`.

- **Działy** włącza się i wyłącza przyciskami na górze (ostatniego nie da się wyłączyć);
  wybór zostaje po przeładowaniu.
- **Fiszki**: obracana karta, oba kierunki (🇬🇧→🇵🇱 i 🇵🇱→🇬🇧), „Powtórz" odkłada kartę trzy dalej,
  na końcu konfetti i powtórka trudnych. Klawiatura: spacja odwraca, 1 — powtórz, 2 — umiem.
- **Gra**: obrazek i polskie słowo, cztery angielskie odpowiedzi z tego samego działu,
  seria 🔥 i gwiazdki za wynik.
- **This/That**: wskazywanie z zeszytu — ściąga 2×2 (jedna rzecz / wiele × blisko / daleko)
  i gra: na obrazku dziecko pokazuje rzecz tuż obok (👇) albo daleko (👉), a w zdaniu z luką
  trzeba wstawić this, that, these albo those. Zdania to przykłady z zeszytu (z poprawioną
  pisownią) i kilka ze słówek z Unit 2, w `src/angielski/pointing.ts`.
- **Pytania**: pytania z „be” przez inwersję (`src/angielski/questions.ts`), trzy gry:
  🧱 *Ułóż* — zdanie „You are happy.” zamienia się w pytanie z klocków, a jeden klocek to zły
  czasownik na pułapkę; 💬 *Odpowiedz* — krótka odpowiedź do pytania i ✅/❌, z pułapkami
  „Yes, I'm.” i złym zaimkiem; 🕵️ *Kto to?* — zgadywanka z tabelki z ćwiczenia 9
  (Don, Carl, Mark, Jim): pytania „Is he British?” odsiewają podejrzanych.
- **Słówka**: wszystkie kafelki z obrazkami; dotknięcie czyta słowo na głos.
- **Unit 2 / Unit 3** przełącza materiał. Unit 3 to tylko pokoje i meble z zeszytu
  (bedroom: bed, desk, chair, wardrobe; living room: TV, sofa, armchair; bathroom: toilet,
  bath, shower) i gra 🏠 *Pokoje* — mebel trzeba odesłać do właściwego pokoju. Gramatyka
  (This/That, Pytania) zostaje przy Unicie 2. Bez zapisu aplikacja startuje od najnowszego unitu.
- **Karta pracy do druku** dla Unitu 3: `public/angielski/unit3-dom.pdf` (słowniczek obrazkowy
  i ćwiczenia z kluczem), generowana z tych samych rysunków i słówek:
  `CHROMIUM_PATH=… node scripts/print-unit3.mjs`.
- **There is / are** to osobny blok (trzeci przycisk na górze) z końca Unitu 3 — „Check yourself!”,
  „Practise More: Support” i „Stretch” (s. 35–37). Słówka: wyposażenie domu (lamp, window,
  cushion, table, carpet, plant, poster, photo, fridge), miejsca (kitchen, garage, garden,
  upstairs, downstairs) i przyimki z rysunkami. Zakładki:
  - 📍 *Gdzie?* — rysunek rzeczy przy meblu (generowany: `sceneBody` w `art.ts`) i zdanie
    z luką na przyimek; złe odpowiedzi to najczęstsze pomyłki (behind ↔ in front of, on ↔ under…);
  - 🔎 *There is* — ściąga i trzy ćwiczenia: ✏️ luki (is/are, isn't/aren't, Is/Are, a/an/any;
    każda odpowiedź z wyjaśnieniem reguły), 🧱 układanie pytań z rozsypanych słów, 🔎 „co jest
    w pokoju” — odpowiedź trzeba dobrać do pytania i do liczby rzeczy na obrazku, także
    z pułapką „Are there two…?” przy jednej rzeczy;
  - 🚪 *Dialog* — trzy rozmowy z książki: układanie linijek po kolei i granie roli (aplikacja
    mówi swoje kwestie, Marta wybiera swoje spośród trzech);
  - 🏁 *Test* — jak „Check yourself!”: 25 punktów (słownictwo 10, gramatyka 10, funkcje 5),
    bez podpowiedzi w trakcie, a na końcu wynik, przegląd błędów i podpowiedź z książki:
    0–10 → Support (s. 36), 20–25 → Stretch (s. 37); rekord zapisuje się na urządzeniu.
  Dane i zdania w `src/angielski/there-data.ts`, logika w `there.ts`. Karta pracy do druku
  (3 strony A4 z kluczem): `public/angielski/unit3-there.pdf`, generowana
  `CHROMIUM_PATH=… node scripts/print-unit3-there.mjs`.
- **Be / have got** to blok (czwarty przycisk; bez zapisu aplikacja startuje od niego) na
  odróżnianie BE (być) od HAVE GOT (mieć). Kolory są stałe: BE zawsze niebieskie, HAVE GOT
  pomarańczowe — w znacznikach, przyciskach, ściądze i w pokolorowanym zdaniu po każdej odpowiedzi.
  Ścieżka ma dwa etapy:
  - **Etap 1 · Być czy mieć?** — 🔤 *Odmiana* (podmiot + podany czasownik → am / is / are / have got /
    has got), 🔀 *Jest czy ma?* (polskie zdanie → wybór angielskiego) i ✏️ *Uzupełnij* (luka bez
    podpowiedzi, z pułapką wieku: „mam 10 lat” = I am ten). Zła odpowiedź z zamienionym czasownikiem
    dostaje dosłowne tłumaczenie: „He is a dog” = „On jest psem 🐶😹”.
  - **Etap 2 · Nie i pytania** — 🚫 *Przeczenia*, ❓ *Pytania* z klocków (jeden klocek zbędny),
    💬 *Krótkie odpowiedzi* i 🎯 *Mieszanka*; wszystko wymieszane z BE.
  Runda liczy się od progu (9 z 10, w pytaniach 7 z 8), ćwiczenie jest opanowane po dwóch takich
  rundach, a Etap 2 otwiera się po opanowaniu całego Etapu 1 (rodzic może go odblokować wcześniej).
  Postęp pod kluczem `angielski.have`, logika i zdania w `src/angielski/have.ts`.
- **🎄 Christmas** — 20 słówek świątecznych z zeszytu (stocking, Santa Claus, reindeer, present,
  snowflake, star, angel, ball, candle, mistletoe, candy cane, carols, Christmas tree, snowman,
  sleigh, gingerbread man, elf, lights, cracker, bells) w fiszkach, grze i liście,
  plus gra „Ubierz choinkę” (12 losowych słówek na rundę): każda dobra odpowiedź wiesza ozdobę, a przy 70% dobrych zapala się
  gwiazda na czubku.
- **Działy jak w podręczniku**: Unit 2, Unit 3 (dwa bloki: „Pokoje i meble” i „There is / are”),
  Unit 4 (Be / have got) i 🎄 Extra. Każdy przedmiot ma osobną aplikację (angielski, historia, wieki).
- **🎁 Nagrody**: gwiazdki z nauki wydaje się w sklepiku — 🏠 *Dom* (sypialnia, salon, kuchnia,
  łazienka, ogród i garaż: 61 rzeczy, każdą można ulepszyć na „new”, „cool” i „beautiful”; dotknięcie czyta nazwę, pod spodem zdanie z „there is”) i 🐾 *Zwierzątko* (do wyboru
  za darmo, ubrania z Unitu 2 i świąteczne, zdanie z „has got / hasn't got”, karmienie i zabawa) oraz 😎 *Awatar* (32 do wyboru, gwiazdka darmowa; widać go przy pseudonimie i w rankingu).
  Przed każdym zakupem jest quiz (`shop-quiz.ts`): do 9 ⭐ wybór z czterech, od 10 ⭐ i po każdym
  błędzie wpisywanie; błąd nic nie kosztuje. Logika w `src/angielski/rewards.ts`. W rankingu liczą się wszystkie zdobyte gwiazdki,
  także wydane.
- **🎯 Zadanie dnia** (`daily.ts`): jedno dziennie, zależne od daty; liczą się dobre odpowiedzi w ćwiczeniach
  (fiszki nie, bo ocenia się tam samemu). Nagroda 5 ⭐ i do 5 ⭐ więcej za serię dni 🔥.
- **🔁 Powtórka** (`memory.ts`): słówka wracają po 1, 3, 7, 14 i 30 dniach, a po pomyłce od razu. Za słówko
  do powtórki są 2 ⭐, za nowe 1 ⭐, za świetnie znane przed terminem 0.
  W fiszkach gwiazdka jest raz dziennie za słówko i tylko, gdy od pokazania karty minęło 2,5 s. Lepiej znane trzeba wpisać.
- **🍽️ Karmienie** (`food.ts`): zwierzątko prosi po angielsku o konkretne jedzenie, a trzeba podać właściwe z tacy.
  Najedzenie spada co 6 godzin, humor co 8 (u głodnego co 4); humor wraca przez zabawę, czyli pytania
  z „Is…” i „Has… got…” (`pet-play.ts`). Zwierzątko nigdy nie znika.
- **🎨 Malowanie**: 13 kolorów na ściany i podłogi; kupiony kolor działa we wszystkich pokojach.
- **🏠 Odwiedziny**: z rankingu można wejść do czyjegoś domu (kolumna `home` w `english_scores`; bez niej
  reszta zapisu działa dalej).
- **🔧 Zużycie**: codziennie psuje się około 8% rzeczy w domu (1–5, naraz najwyżej 10 i jedna trzecia). Naprawa to
  jedna dziesiąta ceny i quiz; nic nie znika. Losowanie zależy od daty, więc każde urządzenie psuje to samo.
- **🐢 Tempo** (`pace.ts`): pierwsze 30 ⭐ dnia z ćwiczeń w całości, potem za co drugą, a po 60 ⭐ za co trzecią odpowiedź.
  Zadanie dnia i podlewanie zawsze w całości.
- **🌷 Kwiatek**: ma go każdy (8 rodzajów, stokrotka za darmo), a inni podlewają go w odwiedzinach raz dziennie:
  +1 ⭐ dla obu osób. Limitu pilnuje baza (tabela `english_waterings` i trzy funkcje w `supabase-angielski.sql`);
  aplikacja pamięta numer ostatniego policzonego podlania, więc nic nie liczy się dwa razy.
- **👤 Konto i ☁️ chmura**: pseudonim + hasło, bez e-maila (adres `pseudonim@angielski.learning-italian.app`
  na tym samym projekcie Supabase co kurs włoski, ale z osobnymi tabelami). Przeglądarka zostaje
  głównym zapisem; po zalogowaniu cały postęp (`snapshot.ts`) jest scalany z chmurą i każda zmiana
  leci w tle. Scalanie niczego nie zabiera: gwiazdki i zaliczenia biorą większą liczbę, umiane słówka
  i kupione rzeczy się sumują — wyczyszczone ciasteczka albo nowy telefon = wystarczy się zalogować.
- **🏆 Ranking** tygodnia (od poniedziałku, tydzień ISO) i ogólny — tylko pseudonimy i gwiazdki,
  widoczne dla zalogowanych.
- **Jednorazowo w Supabase**: SQL Editor → wklej `supabase-angielski.sql` → Run. Tworzy tabele
  `english_progress` (postęp, widzi go tylko właściciel) i `english_scores` (ranking). „Confirm email”
  musi być wyłączone (jest — kurs włoski też tego wymaga). Do tego czasu aplikacja działa lokalnie,
  a w koncie pokazuje, że trzeba uruchomić ten plik.
- **Rysunki** ubrań i rzeczy są własne (`art.ts`), bo emoji nie odróżniają płaszcza od kurtki
  ani bluzy od swetra; przymiotniki i pytania mają emoji.
- Zapis pod kluczami `angielski.*`, nic nie miesza się z resztą. Postęp jest w przeglądarce,
  więc każde dziecko na swoim urządzeniu ma własny — przycisk „📤 Wyślij” udostępnia link
  (na telefonie systemowym „Udostępnij”, gdzie indziej kopiuje go do schowka).

## Gra „Który to wiek?"

`/wieki/` losuje rok, a dziecko wybiera wiek spośród czterech odpowiedzi zapisanych cyframi
rzymskimi. Złe odpowiedzi to typowe pomyłki: wiek obok (zapomniane „+1" albo dodane przy
pełnej setce) i — w trybie „Też p.n.e." — ta sama liczba w drugiej erze. Co piąty rok to
pułapka (1500, 1501…), a z „Słynnymi datami" co czwarty to data z historii (966, 1410,
753 p.n.e.…). Po odpowiedzi wyjaśnienie krok po kroku i linijka z trzema wiekami.
Roku zerowego nie ma, więc I wiek to lata 1–100, a I w. p.n.e. — 100–1 p.n.e.
Logika w `src/wieki/century.ts`, zapis pod kluczami `wieki.*`.

## Podstrona z historią — II wojna światowa

`/historia/` to nauka historii dla syna, na tym samym rdzeniu co reszta: powtórki
rozłożone w czasie, kolejka, zapis z walidacją. Materiał to **126 faktów spisanych ze
zdjęć podręcznika** (rozdział I, s. 8–21: „Napaść na Polskę", „Podbój Europy przez Hitlera
i Stalina" i wkładka „Dlaczego Niemcy nie zdobyli Anglii?") — bez faktów spoza książki.
Każdy fakt ma numer strony.

- **Najważniejsze najpierw.** 63 fakty pogrubione albo czerwone w książce mają gwiazdkę
  i wchodzą do nauki przed resztą. Przed sprawdzianem najważniejsze są przerobione,
  zanim przyjdzie czas na ciekawostki z wkładki.
- **Nauka**: fiszka (pytanie → odpowiedź → „Nie wiem / Prawie / Umiem") i test ABCD.
  Błędne odpowiedzi są zawsze **tego samego rodzaju** co dobra — data przeciw datom,
  osoba przeciw osobom — bo pytanie o datę z „Westerplatte" do wyboru nic nie sprawdza.
  10 nowych faktów dziennie (do zmiany), powtórki przed nowymi.
- **Kolejność**: cała oś zdarzeń z zakresu na dużych klockach. „Poznaj" pokazuje ją po kolei
  (daty można schować i podglądać dotykiem), „Ułóż" każe odtworzyć ją z pamięci — zły klocek
  od razu się odbija, a po dwóch pomyłkach na jednym kroku dobry się podświetla.
- **Oś czasu**: cztery wydarzenia do ułożenia od najwcześniejszego. Gdy książka podaje
  tylko miesiąc („w czerwcu 1940 r."), takie wydarzenie nie trafi do rundy z innym
  z tego samego miesiąca — kolejność zawsze da się ustalić z samej książki.
- **Kto z kim**: państwo na dużej karcie i trzy przyciski — alianci, Oś i jej sojusznicy,
  neutralne — a po odpowiedzi wyjaśnienie ze strony książki. Na końcu powtórka błędów;
  „Podział" pokazuje wszystkie trzy grupy naraz. ZSRS jest osobną notką, bo w latach
  1939–1941 nie pasuje do żadnej grupy. Lista leży w `src/historia/sides.ts`.
- **Ściąga**: cały materiał pogrupowany jak w podręczniku, z filtrem „tylko najważniejsze".
- **Zakres**: cały rozdział albo jeden temat.

Materiał leży w `src/historia/facts.json`; nowe tematy dopisuje się tam.

## Jak działa nauka

Cztery zakładki prowadzą naukę:

- **Nauka** — dzienna kolejka: powtórki, które wypadają na dziś, plus nowe słowa do limitu;
  ćwiczenia się przeplatają (fiszka, quiz, pisanie, słuch, luka)
- **Powtórki** — tylko słowa, które już znasz: najpierw zaległe, potem te, na których
  się wykładasz, a w dniu bez zaległości — te z najbliższym terminem. Runda ma 20 kart,
  po niej można wziąć następną
- **Nowe** — paczka 10 kolejnych słów w kolejności częstotliwości, same fiszki.
  Działa także po wyczerpaniu dziennego limitu, bo sam o nie prosisz; wprowadzone tu słowa
  liczą się do limitu, więc Nauka tego dnia nie dokłada już nowych
- **Trudne** — trening na żądanie: same słowa, na których pomyliłeś się co najmniej trzy
  razy, od najgorszych, najwyżej 20. Liczba przy zakładce mówi, ile ich jest. Po rundzie nie
  ma przycisku „jeszcze raz": wpadki nie znikają po dobrej odpowiedzi, więc byłaby to ta
  sama lista. Trudne słowa wracają też same — do pięciu dziennie w Nauce i zaraz po
  zaległych w każdej rundzie Powtórek

Każda zakładka ma własną kolejkę, więc przełączenie zaczyna nową sesję. Postęp słów
zapisuje się przy każdej odpowiedzi, więc nic się przy tym nie gubi.
Wybór zakładki zapamiętuje się między wizytami.

Zakładka **Nauka** to jedna sesja dziennie, w której ćwiczenia się przeplatają
(*interleaving* — przypominanie w różnych formach utrwala lepiej niż jedna forma w kółko).
Typ ćwiczenia zależy od tego, jak dobrze znasz dane słowo:

| Stan słowa | Co możesz dostać |
| --- | --- |
| nowe | zawsze fiszka — najpierw trzeba je zobaczyć |
| 1+ powtórka | fiszka, quiz włoski → polski, ze słuchu (bez tekstu) |
| 2+ powtórki | dochodzi quiz polski → włoski |
| 3+ powtórki | dochodzi **wpisywanie z głowy** i uzupełnianie luki w zdaniu |
| słowo, na którym się wykładasz | wraca do łatwych form: fiszka, rozpoznawanie, słuch |

Trafienie w trudniejszej formie to mocniejszy dowód, więc **wpisanie z pamięci liczy się
jak ocena „Łatwe"** i odstęp rośnie szybciej. Literówka (1–2 znaki) jest wybaczana —
liczy się jak „Umiem", a nie jak błąd. Ćwiczenie ze słuchu włącza się tylko wtedy,
gdy przeglądarka ma zainstalowany włoski głos.

### Słowa, które sprawiają kłopot

Po trzeciej wpadce słowo dostaje etykietę „trudne": wraca **częściej niż wynika
z terminu** (do 5 takich na sesję), dostaje tylko łatwiejsze formy ćwiczeń,
a na koniec dnia widzisz listę tych, na których wykładasz się najczęściej.
Linijka pod paskiem postępu rozbija kolejkę na powtórki, trudne i nowe słowa,
więc widać, skąd się wzięła każda karta.

Lista słów pokazanych danego dnia jest zapisywana, więc dociągnięte trudne słowa
nie wracają po odświeżeniu strony.

Każda forma karmi ten sam harmonogram: dobra odpowiedź to „Umiem", zła to „Jeszcze nie".
Zakładki Quiz i Zdania działają dalej jako swobodne ćwiczenie, bez wpływu na terminy.

Nie ma celu „przerób wszystko dziś". Każdego dnia dostajesz **10 nowych słów**
(do zmiany w interfejsie: 5–30) plus **powtórki, które wypadają na dziś**.

Po odsłonięciu tłumaczenia wybierasz jedną z czterech ocen — klawisze **1–4**:

| Ocena | Klawisz | Co robi |
| --- | --- | --- |
| Nie wiem | 1 | wraca w tej samej sesji, odstęp zerowany, łatwość −0,2, liczy się wpadka |
| Słabo | 2 | 1 dzień → poprzedni odstęp × 1,2; łatwość −0,15 |
| Dobrze | 3 | 2 dni → 3 dni → poprzedni odstęp × łatwość |
| Łatwo | 4 | 4 dni → poprzedni odstęp × łatwość × 1,3; łatwość +0,15 |

Odstęp jest ograniczony do roku.

### Waga dowodu: nie każde trafienie znaczy tyle samo

Poprawna odpowiedź w teście wyboru to słabszy dowód niż przypomnienie sobie słowa
z pustej głowy — jedno na cztery można trafić przypadkiem. Dlatego wynik ćwiczenia
przemnaża odstęp przez wagę formy:

| Forma | Waga | Dlaczego |
| --- | --- | --- |
| wpisywanie | ×1,20 | produkcja bez podpowiedzi, nie da się zgadnąć |
| fiszka | ×1,00 | przypomnienie, ale ocenione przez Ciebie samego |
| quiz PL→IT, luka | ×0,95 | produkcja, ale rozpoznawana z listy |
| ze słuchu | ×0,90 | rozpoznanie + dodatkowa trudność odbioru |
| quiz IT→PL | ×0,85 | najłatwiejsza forma, 25% szans na traf |

W praktyce słowo klikane w quizie i to samo słowo wpisywane z pamięci rozjeżdżają się
z każdą powtórką: 2 → 4 → 9 → 19 → 40 dni przy quizie, 2 → 6 → 18 → 54 → 162 przy pisaniu.

Słowo liczy się jako **utrwalone**, gdy jego odstęp sięgnie 21 dni.
Nowe słowa wchodzą **w kolejności częstotliwości w mówionym włoskim** (pole `o`
w `src/data/words.json`), policzonej z korpusu dialogów filmowych OpenSubtitles 2018
([hermitdave/FrequencyWords](https://github.com/hermitdave/FrequencyWords)).
Wyjątek: zwroty grzecznościowe idą przodem, bo czysta frekwencja zaczynałaby naukę
od `e`, `non`, `di` — słów częstych, ale bezużytecznych jako pierwsze fiszki.
Zwrot wielowyrazowy dziedziczy rangę swojego najrzadszego składnika.
Quiz i zdania trzymają się materiału, który już wprowadziłeś.

Zła odpowiedź w quizie cofa słowo do powtórki — tak samo jak „Jeszcze nie" na fiszce.

## Rozmówki

Zakładka **Rozmówki** uczy całych zdań. Dwanaście sytuacji — od „Kiedy nie rozumiesz"
i „Poznajemy się" przez bar, restaurację, drogę, zakupy, hotel, pociąg i muzeum po
umawianie się, aptekę i „Coś poszło nie tak" — razem 158 kwestii w dialogach. Na końcu
jest jeszcze grupa **Zdania z kursu**: 186 zdań z dawnej zakładki Zdania, więc nic
nie przepadło.

**Każda kwestia to osobna karta w powtórkach**, z własnym terminem, tak jak słowo.
Kwestie mają mówcę i to on decyduje, jak się ich uczysz:

- **Twoje kwestie** ćwiczysz aż do mówienia z głowy;
- **kwestie rozmówcy** — do rozumienia ze słuchu. Nikt nie musi umieć powiedzieć
  „Il cornetto vuoto o alla crema?", ale trzeba to zrozumieć.

| Forma | Co robisz | Kto ocenia | Waga |
| --- | --- | --- | --- |
| czytanie | widzisz i słyszysz włoskie, odsłaniasz znaczenie | Ty | ×1,00 |
| słuchanie | słyszysz zdanie, wybierasz znaczenie z czterech | program | ×0,85 |
| rozsypanka | widzisz polskie, układasz włoskie z klocków | program | ×0,95 |
| mówienie | widzisz polskie, mówisz na głos, odsłaniasz i słyszysz | Ty | ×1,00 |
| dyktando | słyszysz zdanie, zapisujesz je | program | ×1,20 |

Nowa kwestia zawsze zaczyna od czytania. Po pierwszej powtórce dochodzi słuchanie
i — dla Twoich kwestii — rozsypanka; po drugiej mówienie i dyktando. Mówienie i rozsypanka
nigdy nie trafiają się kwestiom rozmówcy. W dyktandzie liczy się literówka jedna na
kilkanaście znaków, a zgubiony akcent w ogóle nie jest błędem.

Dziennie wchodzi **5 nowych kwestii** (do zmiany: 3–10), w kolejności dialogu — rozmowę
łatwiej zapamiętać po kolei niż w rozsypce. Nowe przychodzą z wybranej sytuacji, a gdy ta
się skończy, z następnej. Powtórki są przed nowymi.

Kliknięcie sytuacji otwiera ją jako **dialog**: swoje kwestie widzisz po polsku — spróbuj
powiedzieć je na głos, zanim odsłonisz włoskie — a kwestie rozmówcy po włosku, jak
w prawdziwej rozmowie. Każdą można odsłuchać.

Odpowiedzi w rozmówkach liczą się do dziennego licznika, serii i wspólnego celu. Postęp
kwestii **zostaje na razie w przeglądarce** — synchronizacja z chmurą wymaga jednej nowej
kolumny w bazie.

Uwaga: dialogi są pisane bez weryfikacji native speakera. Tam, gdzie włoski zmienia
formę zależnie od płci mówiącego (*sono stanco/stanca*), kwestie są dobrane tak, żeby
pasowały każdemu.

## Materiał

1914 haseł, z czego **30% to zwroty wielowyrazowe** — bo płynność bierze się z gotowych
klocków (*secondo me*, *non vedo l'ora*, *il problema è che*), a nie ze składania zdań
słowo po słowie. Do tego 186 zdań do ćwiczenia luk.

Pokrycie 200 najczęstszych słów mówionego włoskiego: **90%** (wcześniej 67%).
Dla porównania, badania Nationa wskazują 2000–3000 rodzin wyrazów jako próg 95%
pokrycia zwykłej rozmowy — hasło w tej aplikacji to nie to samo co rodzina wyrazów,
więc do tego progu jeszcze trochę brakuje.

Uwaga: tłumaczenia i fonetyka są pisane bez weryfikacji native speakera.

## Zakładka Postęp

Statystyki liczone z lokalnego stanu powtórek:

- **kafelki** — utrwalone, poznane, seria dni
- **ile kursu za Tobą** — ile z 1914 haseł w ogóle ruszyłeś
- **podział poznanych** — utrwalone / młode / w nauce (pasek liczony wśród poznanych,
  bo na tle całego kursu 93% byłoby szare i nic by nie było widać)
- **aktywność** — 30 dni wstecz, **plan powtórek** — 14 dni w przód
- **kategorie** z największym pokryciem i **najtrudniejsze słowa** z liczbą wpadek

Progi stanów: w nauce < 7 dni odstępu, młode 7–20, utrwalone od 21 dni.

Trzy odcienie zieleni dobrane walidatorem z poradnika wizualizacji, nie na oko:
rozróżnialność ΔE 19,5 przy protanopii i 20,0 przy normalnym widzeniu (próg 15).
Każdy segment ma podpis z liczbą, więc kolor nigdy nie jest jedynym nośnikiem informacji.
Ciemny motyw ma własne kroki ramp, sprawdzone na ciemnym tle, a nie odwrócone mechanicznie.

## Wspólny cel i tablica

Po zalogowaniu na górze jest **wspólny cel dzienny**: suma kart zrobionych przez wszystkich
(domyślnie 40, zmienisz w `src/config.ts` przez `DAILY_GOAL`). Pasek pokazuje, ile brakuje,
a **wspólna seria** liczy dni pod rząd, w których cel został wyrobiony razem — łamie się,
gdy któregoś dnia nie wyjdzie. Pod spodem widać wkład każdej osoby.

To celowo nie jest wyścig: przy dwóch osobach o różnym tempie ranking zniechęca tę wolniejszą,
a wspólny cel ustawia oboje po tej samej stronie.

## Sterowanie i wymowa

- **spacja** — pokaż tłumaczenie, potem „Umiem"; w quizie przechodzi dalej
- **1 / 2 / 3** — oceny na fiszce; w quizie **1–4** wybierają odpowiedź
- **S** — przeczytaj słowo na głos (`speechSynthesis`, głos `it-IT`)

Wymowa odzywa się też **po sprawdzeniu odpowiedzi** — w quizie, w uzupełnianiu luki
i po ułożeniu zdania (wtedy czytane jest całe zdanie). Ćwiczenie ze słuchu nie dubluje
odtworzenia. Automatyczne czytanie można wyłączyć w Ustawieniach.

Na ekranach dotykowych podpowiedzi klawiszy (cyfry przy ocenach i odpowiedziach,
„spacja" przy przyciskach) są ukrywane — tam i tak nie ma klawiatury. Jakość głosu zależy od
systemu — na iOS i macOS włoski jest dobry, na Linuksie bywa, że nie ma go wcale.

## Live

https://jakubsacha.github.io/learning-italian/

## Deploy

Publikacja odbywa się automatycznie przez GitHub Actions (`.github/workflows/pages.yml`)
przy każdym pushu na `main`: workflow sprawdza typy, uruchamia testy jednostkowe,
buduje `dist/` i to wystawia. Nie wystawiamy czegoś, co się nie kompiluje.

Jednorazowo, zanim pierwszy deploy się powiedzie:
**Settings → Pages → Build and deployment → Source: GitHub Actions**.
Tego kroku nie da się zrobić z poziomu workflow — `configure-pages` z
`enablement: true` dostaje z API `Resource not accessible by integration`,
bo `GITHUB_TOKEN` nie ma prawa tworzyć witryny Pages.

## Konta i synchronizacja (Supabase)

Logowanie samą nazwą i hasłem — bez e-maila, bez potwierdzania. Nazwa jest zajmowana
na stałe: gdy „monika” już istnieje, nikt inny jej nie założy. Po zalogowaniu postęp
fiszek trafia do chmury, a pod paskiem widać tablicę z wynikami wszystkich osób.

Konfiguracja raz, w Supabase:

1. Utwórz darmowy projekt na https://supabase.com.
2. **SQL Editor** → wklej i uruchom całe `supabase.sql` (tabela `progress` + RLS).
   Plik można uruchamiać ponownie po aktualizacjach — dokłada brakujące kolumny.
3. **Authentication → Sign In / Providers → Email**: włącz, a **wyłącz „Confirm email”**.
   Bez tego rejestracja utknie na potwierdzeniu, którego nikt nie odbierze.
4. **Project Settings → API Keys**: skopiuj `Project URL` i **Publishable key**
   (`sb_publishable_...`) do `src/config.ts`. Ten klucz jest publiczny z założenia — trafia
   do źródła strony i może leżeć w repo, bo dostępu do danych pilnuje RLS.
   Starszy klucz `anon` też zadziała, ale Supabase oznacza go już jako legacy.

Jak to działa pod spodem: nazwa jest zamieniana na adres `nazwa@learning-italian.app`
(domena z `src/config.ts`), bo Supabase Auth wymaga e-maila. Na ten adres nic nie leci.

Zasady scalania postępu przy logowaniu:

- pierwsze logowanie danym kontem — postęp z przeglądarki jedzie do chmury;
- ta sama osoba na swoim urządzeniu — stan lokalny i zdalny scalają się (wyższy poziom wygrywa);
- inna osoba w tej przeglądarce — obowiązuje stan z serwera, żeby nie przejąć cudzych wyników.

Bez wypełnionego `src/config.ts` aplikacja działa lokalnie, bez logowania.

## Wygląd

Interfejs jest w stylu aplikacji do nauki języków: grube zaokrąglone przyciski
z efektem wciśnięcia (kolorowa krawędź u dołu znika przy kliknięciu), mocna
zaokrąglona typografia (Nunito z Google Fonts, z odwrotem do czcionki systemowej,
gdy nie da się jej pobrać), nasycona zieleń jako kolor akcji i niebieski jako
kolor zaznaczenia. Motyw jasny i ciemny idą za ustawieniem systemu, z ręcznym
przełącznikiem w nagłówku.

Zakładki układają się w siatkę 3×2 na telefonie i w jeden rząd od 600 px w górę.
Nauka jest na górze ekranu; konto, wspólny cel i tablica siedzą pod sesją, nad stopką —
widzisz je, gdy skończysz, a nie zanim zaczniesz.

## Testy

Dwie warstwy:

- **jednostkowe (Vitest)** — cała domena bez przeglądarki: harmonogram i wagi dowodu,
  budowa kolejki, drabinka form pytań, maszyna stanu sesji, dekodery zapisu i migracja
  ze starego formatu, scalanie postępu, statystyki, spójność obu materiałów. < 1 s.
- **end-to-end (Playwright)** — zachowanie w przeglądarce: licznik sesji, sterowanie
  klawiaturą, wymowa, trudne słowa, statystyki, logowanie i układ na wąskich ekranach.
  Chrome desktopowy i mobilny (`Pixel 7`) — tylko te przeglądarki są wspierane. Osobny
  zestaw pilnuje podstrony Marty, w tym tego, że oba postępy nie mieszają się w zapisie.

```sh
npm ci
npx playwright install chromium
npm run check   # tsc × 2 + svelte-check
npm run unit    # testy jednostkowe
npm test        # build + testy end-to-end
```

Testy end-to-end chodzą po **zbudowanej** stronie, a nie po źródłach. Paczka do testów
powstaje w trybie `test` i różni się od produkcyjnej jedną gałęzią: zamiast klienta
Supabase wstaje atrapa chmury trzymana w pamięci strony (`src/adapters/fake-sync.ts`),
dzięki czemu testy nie dotykają sieci. W zwykłym budowaniu ta gałąź jest martwa
i Vite ją usuwa.

Zaczepienia testowe w interfejsie są dwa: `data-view` mówi, które ćwiczenie jest na
ekranie, a `data-word` / `data-ok` podają poprawną odpowiedź, żeby test mógł jej udzielić.
Poza tym testy klikają to samo, co człowiek.

Testy chodzą też w CI przy każdym pull requeście (`.github/workflows/ci.yml`).

## Lokalnie

```sh
npm ci
npm run dev       # http://localhost:5173
npm run build     # statyczne pliki w dist/
```
