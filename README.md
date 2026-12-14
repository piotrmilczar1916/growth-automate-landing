# Growth Automate

Statyczna strona w Astro. Wymaga Node.js zgodnego z Astro 7 (testowana z Node 24.15 i npm 11).

- `npm ci` — instalacja zależności z pliku blokady.
- `npm run dev` — serwer lokalny, domyślnie http://localhost:4321.
- `npm run build` — generowanie gotowych plików w `dist/`.
- `npm run preview` — podgląd ostatniego buildu.

## Przed publikacją

1. W Vercel → Settings → Environment Variables (lokalnie w `.env`) ustaw publiczne dane używane przez `src/site.ts`:
   - `PUBLIC_BOOKING_URL` — pełny adres HTTPS z atrybutu `src` iframe kalendarza GoHighLevel, nie cały kod osadzenia. Kalendarz ładuje się po otwarciu okna. Bez adresu HTTPS okno pokazuje kontakt.
   - `PUBLIC_CONTACT_EMAIL` i `PUBLIC_CONTACT_PHONE` — adres e-mail i telefon do kontaktu. Bez nich wyświetlają się placeholdery, a linki nie zawierają adresata ani numeru.
   - `PUBLIC_COMPANY_DETAILS` — nazwa firmy, NIP i adres do stopki.
2. Ustaw `SITE_URL` w środowisku procesu budowania na publiczny adres HTTPS witryny. Astro użyje go do adresu kanonicznego i pełnych adresów Open Graph. Bez tej zmiennej obraz OG ma ścieżkę względną.
3. Uzupełnij `src/pages/polityka-prywatnosci.astro` zgodnie z faktycznym przetwarzaniem danych. Po weryfikacji prawnej usuń `noindex` ze strony dokumentu. Sama wzmianka o pikselu Meta w szkielecie nie włącza śledzenia.
4. Po zmianie zmiennych zbuduj stronę ponownie. W podglądzie Vercel sprawdź osadzenie i rezerwację w GHL, linki kontaktowe i dokument prywatności. Nie publikuj wersji z placeholderami.

## Edycja

`src/pages/index.astro` składa stronę i zawiera sekcję problemu oraz metadane.
Sekcje i komponenty wielokrotnego użytku są w `src/components/`, a wspólne kolory, odstępy i typografia w `src/styles/global.css`.
`Hero.astro`, `System.astro` i `Paths.astro` zawierają wyłącznie przykładowe dane prezentacji. Strona nie łączy się z CRM.

### Fotografie

Zamień pliki w `src/images/` zachowując nazwy. Astro podczas budowania generuje rozmiary WebP oraz JPG dla Open Graph. Przy zmianie zdjęć sprawdź opisy alternatywne, kadr mobilny i pozycję znacznika na wentylatorze w `Hero.astro`.

- `klimatyzacja.jpg` — [Nevtuğ Yalçın, klimatyzator na elewacji](https://www.pexels.com/photo/minimalist-outdoor-air-conditioner-unit-against-blue-sky-39318564/), hero.
- `pompa-ogrod.jpg` — [alpha innotec, pompa ciepła przy domu](https://www.pexels.com/photo/modern-heat-pump-in-residential-setting-38067300/), przykład reklamy.
- `serwis-hvac.jpg` — [Kathleen Austin Kuhn, przegląd jednostki zewnętrznej](https://www.pexels.com/photo/technician-inspecting-outdoor-hvac-unit-32497161/), sekcja „Dla kogo”.
- `pompy-instalacja.jpg` — [alpha innotec, instalacja pomp ciepła](https://www.pexels.com/photo/modern-heat-pump-installation-for-energy-efficiency-38067246/), tło kontaktu i Open Graph.

Licencja: [Pexels](https://www.pexels.com/license/). Zdjęcia ilustrują branżę HVAC, nie są prezentacją realizacji ani zespołu Growth Automate.
