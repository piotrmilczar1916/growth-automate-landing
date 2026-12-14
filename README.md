# Growth Automate

Statyczna strona w Astro. Wymaga Node.js zgodnego z Astro 7 (testowana z Node 24.15 i npm 11).

- `npm ci` — instalacja zależności z pliku blokady.
- `npm run dev` — serwer lokalny, domyślnie http://localhost:4321.
- `npm run build` — generowanie gotowych plików w `dist/`.
- `npm run preview` — podgląd ostatniego buildu.

## Przed publikacją

1. W `src/site.ts` uzupełnij `bookingUrl` (pełny link HTTPS do kalendarza), `privacyUrl` (adres dokumentu), opcjonalnie `email` i `phone`. Bez kalendarza CTA używa najpierw e-maila, potem numeru telefonu. Jeśli brakuje wszystkich trzech danych, strona informuje o niedostępności rezerwacji. Nie wysyła formularza ani nie przechowuje kontaktów.
2. Ustaw `SITE_URL` w środowisku procesu budowania na publiczny adres HTTPS witryny. Astro użyje go do adresu kanonicznego i pełnych adresów Open Graph. Bez tej zmiennej obraz OG ma ścieżkę względną.
3. Zbuduj ponownie i opublikuj zawartość `dist/` w katalogu głównym hostingu statycznego. Sprawdź kalendarz i dokument prywatności na docelowej domenie.

## Edycja

`src/pages/index.astro` składa stronę i zawiera sekcję problemu oraz metadane.
Sekcje i komponenty wielokrotnego użytku są w `src/components/`, a wspólne kolory, odstępy i typografia w `src/styles/global.css`.
`Hero.astro`, `System.astro` i `Paths.astro` zawierają wyłącznie przykładowe dane prezentacji. Strona nie łączy się z CRM.

### Fotografie

Zamień pliki w `src/images/` zachowując nazwy. Astro podczas budowania generuje rozmiary WebP oraz JPG dla Open Graph. Sprawdź kadr mobilny i pozycję znacznika na elewacji w `Hero.astro`.

- `dom.jpg` — [Unsplash, dom o zmierzchu](https://images.unsplash.com/photo-1600585154340-be6161a56a0c), hero i Open Graph.
- `elewacja.jpg` — [Unsplash, drewniane podbitki](https://images.unsplash.com/photo-1613490493576-7fde63acd811), przykład reklamy.
- `pompa.jpg` — [alpha innotec / Pexels](https://www.pexels.com/photo/modern-heat-pump-outside-new-building-38067323/), sekcja „Dla kogo”.
- `fasada.jpg` — [Unsplash, jasny budynek](https://images.unsplash.com/photo-1600596542815-ffad4c1539a9), tło kontaktu.

Licencje: [Unsplash](https://unsplash.com/license), [Pexels](https://www.pexels.com/license/). Zdjęcia ilustrują branże usługowe, nie są prezentacją realizacji marki.
