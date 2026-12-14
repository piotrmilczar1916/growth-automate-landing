# Growth Automate

Statyczne strony w Astro i endpoint Netlify `POST /api/lead` (adapter `@astrojs/netlify`). Wymaga Node.js zgodnego z Astro 7 (testowana z Node 24.15 i npm 11).

- `npm ci` — instalacja zależności z pliku blokady.
- `npm run dev` — serwer lokalny, domyślnie http://localhost:4321.
- `npm run build` — generowanie `dist/` i funkcji w `.netlify/`. Sam hosting statyczny bez adaptera nie obsłuży formularza.
- `npm run test:lead` — testy Playwright z lokalnym serwerem HTTP zamiast GHL. Przed pierwszym uruchomieniem `npx playwright install chromium` lub `PLAYWRIGHT_CHANNEL=chrome npm run test:lead` z zainstalowanym Chrome.

## Przed publikacją

1. W Netlify → Site configuration → Environment variables (lokalnie w `.env`) ustaw zmienne:
   - `GHL_WEBHOOK_URL` — **tylko po stronie serwera**, `[[UZUPEŁNIJ: URL webhooka workflow GHL]]`. Ustaw osobno dla każdego środowiska. Nie dodawaj prefiksu `PUBLIC_`, nie wklejaj adresu do repozytorium. Bez adresu API zwraca 503, formularz zachowuje dane i nie pokazuje potwierdzenia.
   - `PUBLIC_BUDGET_RANGES` — `[[UZUPEŁNIJ: widełki budżetu]]`. Etykiety oddziel `|`, od najniższej do najwyższej. „Jeszcze nie wiem” dodaje się automatycznie. Bez widełek tylko ta odpowiedź jest aktywna.
   - `PUBLIC_LEAD_CONSENT` — `[[UZUPEŁNIJ: treść zgody do weryfikacji prawnej]]`. Wstaw sam tekst, link do polityki jest już w komponencie.
   - `PUBLIC_BOOKING_URL` — pełny adres HTTPS z `src` iframe kalendarza GHL. Dopiero po przyjęciu zgłoszenia przez webhook (HTTP 2xx) formularz pokazuje kalendarz lub, bez adresu, podziękowanie i dane kontaktowe.
   - `PUBLIC_BOOKING_PREFILL_PARAMS` — opcjonalne nazwy trzech parametrów rozdzielone przecinkami w kolejności: imię, telefon, e-mail. Potwierdź ich obsługę dla konkretnego kalendarza GHL przed włączeniem. Jeśli brak potwierdzenia, zostaw puste: dane osobowe nie będą dołączane do URL. Przy włączeniu mogą trafić do logów adresata.
   - `PUBLIC_CONTACT_EMAIL` i `PUBLIC_CONTACT_PHONE` — opcjonalnie zastępują domyślny adres e-mail i numer telefonu z `src/site.ts`.
   - `PUBLIC_COMPANY_DETAILS` — nazwa firmy, NIP i adres do stopki.
2. Ustaw `SITE_URL` na publiczny adres HTTPS (np. `https://twoja-domena.netlify.app`). Netlify często ustawia `URL` przy buildzie — adapter używa też tej zmiennej. Bez poprawnego adresu kanonicznego obraz OG może mieć ścieżkę względną.
3. Uzupełnij `src/pages/polityka-prywatnosci.astro` zgodnie z faktycznym przetwarzaniem danych, w tym przekazywaniem danych do GHL oraz zapisem UTM i referrera w `sessionStorage`. Po weryfikacji prawnej usuń `noindex` ze strony dokumentu. Sama wzmianka o pikselu Meta w szkielecie nie włącza śledzenia.
4. Po podpięciu repozytorium Netlify uruchamia `npm run build` (patrz `netlify.toml`). Po zmianie zmiennych zrób redeploy. Sprawdź formularz, `POST /api/lead`, kalendarz GHL i linki kontaktowe. Nie publikuj wersji z placeholderami w treściach prawnych.

## Formularz i workflow GHL

`src/components/LeadForm.astro` zawiera kroki i wygląd karty, `src/lead/client.ts` obsługuje nawigację, błędy i wysyłkę. Wspólna walidacja jest w `src/lead/fields.ts`, a przekazanie do GHL w `src/pages/api/lead.ts`.

Zmapuj w workflow pola JSON: `company`, `service`, `city`, `serviceType`, `otherService`, `sources` (tablica), `otherSource`, `capacity`, `budget`, `firstName`, `phone`, `email`, `consent` (boolean), `timestamp` (ISO UTC), `pageUrl`, `tag`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `referrer`. Źródło bez UTM to `organic`. W przeglądarce między odsłonami przechowywane są tylko parametry kampanii i referrer, nie odpowiedzi.

Serwer przypisuje `pasuje` dla usługi innej niż „Inna usługa”, dostępnych mocy i budżetu powyżej najniższych widełek. Pozostałe zgłoszenia mają `do-sprawdzenia`. Obie grupy przechodzą do tego samego kroku. Limit 8 prób na minutę na IP działa w pamięci jednej instancji funkcji, nie jest współdzielony między instancjami Netlify.

## Edycja

`src/pages/index.astro` składa stronę i zawiera sekcję problemu oraz metadane.
Sekcje i komponenty wielokrotnego użytku są w `src/components/`, a wspólne kolory, odstępy i typografia w `src/styles/global.css`.
Przykłady w `System.astro` to dane demonstracyjne, niezwiązane z wysyłką formularza.

### Fotografie

Zamień pliki w `src/images/` zachowując nazwy. Astro podczas budowania generuje rozmiary WebP oraz JPG dla Open Graph. Przy zmianie zdjęć sprawdź opisy alternatywne i kadr mobilny.

- `klimatyzacja.jpg` — [Nevtuğ Yalçın, klimatyzator na elewacji](https://www.pexels.com/photo/minimalist-outdoor-air-conditioner-unit-against-blue-sky-39318564/), nieużywane w obecnym hero.
- `pompa-ogrod.jpg` — [alpha innotec, pompa ciepła przy domu](https://www.pexels.com/photo/modern-heat-pump-in-residential-setting-38067300/), przykład reklamy.
- `serwis-hvac.jpg` — [Kathleen Austin Kuhn, przegląd jednostki zewnętrznej](https://www.pexels.com/photo/technician-inspecting-outdoor-hvac-unit-32497161/), sekcja „Dla kogo”.
- `pompy-instalacja.jpg` — [alpha innotec, instalacja pomp ciepła](https://www.pexels.com/photo/modern-heat-pump-installation-for-energy-efficiency-38067246/), tło kontaktu i Open Graph.

Licencja: [Pexels](https://www.pexels.com/license/). Zdjęcia ilustrują branżę HVAC, nie są prezentacją realizacji ani zespołu Growth Automate.
