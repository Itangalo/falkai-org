# falkai.org – instruktioner för Claude (ECHO 2026-11-28)

Johans webbplats. Innehållet är Markdown-filer i `src/`, som Eleventy bygger till statisk HTML. Det byggda resultatet publiceras på GitHub Pages från grenen `gh-pages`. Uppbyggnaden följer samma ramverk som piloten för aisafetyconnect.org (`../AISC-repo/website-2/site/`), med Falk AI:s eget utseende.

## Mappar

- `src/` – sidor som sköts genom ramverket: startsidan, Om mig, Texter, CV, Medieklipp, Böcker, Skola, Länktips, Verktygslåda, bloggen och några textsidor. Filnamnet är adressen: `src/skola.md` blir `/skola/`.
- `src/blogg/` – blogginlägg, en fil per inlägg. Gamla inlägg har `permalink` med WordPress-adressen (`/2024/06/04/…/`), så gamla länkar fungerar.
- `src/en/` – de engelska sidorna (`/en/`, `/en/about/`, `/en/books/`, `/en/media/`). Se "Två språk" nedan.
- `src/bocker/` – en fil per bok, med engelsk titel och text under `english`. Används på `/bocker/`, startsidan och de engelska sidorna.
- `src/_data/` – `strings.yaml` (små gränssnittsord per språk), `site.yaml` (meny per språk, sidfot, kontaktuppgifter, sociala länkar), `media.yaml` (medieklipp), `testimonials.yaml` (omdömen) och `redirects.yaml` (gamla adresser som skickas vidare).
- `src/_includes/layouts/` – sidmallar. Utseendet ligger i `static/style.css`.
- `static/` – kopieras orört till sajten. Här ligger allt som sköts fristående från ramverket: länksidorna (`static/p/`), glosorna (`static/glosor/`), Lyssna (`static/lyssna/`), Sagan om Huset (`static/bocker/huset.*`), bilder, `style.css` och tekniska filer (CNAME, Bing, IndexNow).
- `scripts/` – kontroll och publicering.

Rör aldrig `_site/` eller `.deploy/` för hand. De skapas av bygget.

## Bygga, förhandsgranska och publicera

Kör allt från repots rot.

- Förhandsgranska: `npm start`, sedan http://localhost:8080.
- Bygga och kontrollera: `npm run build && npm run check`. Kontrollen misslyckas om en adress i `scripts/required-urls.txt` saknas eller om en intern länk eller bild pekar på något som inte finns.
- Publicera: committa ändringarna på `main`, kör sedan `npm run deploy`. Skriptet bygger, kontrollerar, pushar det byggda resultatet till `gh-pages` och pushar `main`. Det vägrar köra om det finns ocommittade ändringar eller om du inte står på `main`.

Johan har sagt att push till falkai.org inte kostar något och inte behöver frågas om (GitHub Pages, inga byggkrediter). Visa ändringen i förhandsgranskningen innan publicering när den är större än en rättning.

## Regler för innehållsfilerna

1. Överst i filen (frontmatter, mellan `---`) står fakta om sidan: `title`, `description` (för sökmotorer), `intro` och liknande.
2. Texten är vanlig Markdown. Ingen HTML i innehållsfilerna.
3. Allt som inte är text är en namngiven komponent i `{% … %}`. Listan finns i `README.md`. Hitta inte på nya komponenter direkt i en sida – föreslå dem först.

Två små tillägg till vanlig Markdown:

- En bild ensam i ett stycke blir en figur, och texten inom citattecken blir bildtext: `![alt](/images/bild.png "Bildtext")`.
- En rubrik kan få ett id att länka till: `## Omdömen {:#omdomen}`.

Externa länkar öppnas automatiskt i ny flik.

Layouten väljs i frontmatter med `layout`: `page` (vanlig sida med mörkt sidhuvud – rubriker `##` blir egna avsnitt), `hero` (sidhuvud med etikett och ev. bild, som Medieklipp och CV), `home` (startsidorna `/` och `/en/` – `hero.photo: true` visar bilden i färg, annars får den sajtens blågrå ton), `post` (sätts automatiskt i `src/blogg/`) eller `base` (bara meny och sidfot, som `/om/`). Bygget stoppar vid okänd layout eller sektion.

## Två språk (ECHO 2026-11-29)

Svenska ligger i roten och engelska under `/en/`. Hela metoden, och hur den kan återanvändas, står i `docs/two-languages.md`. Det viktigaste:

- Allt i `src/en/` är engelska (`src/en/en.json` sätter `lang: en`). En sida på annat ställe kan själv ange `lang: en`, som de engelska blogginläggen gör.
- Två sidor som är samma sida på två språk har samma `translation` i frontmatter, t.ex. `translation: about` i både `om.md` och `en/about.md`. Språkväxlaren i menyn går då direkt mellan dem, och sökmotorerna får `hreflang`. Utan partner går växlaren till andra språkets startsida. Bygget stoppar om en nyckel saknar partner eller används två gånger på samma språk.
- Ändras en sida som har en översättning ska den andra uppdateras i samma ändring, eller så säger du till Johan att den halkat efter.
- Menyn per språk står i `site.yaml`, de små orden i komponenter och mallar i `strings.yaml`. Skriv aldrig gränssnittstext direkt i en mall eller komponent.
- Ankare har samma namn på båda språken, det svenska (`/#kontakt` och `/en/#kontakt`). Översätt aldrig ett ankarnamn. Då kan språkväxlaren behålla läsarens plats på sidan, och `npm run check` stoppar om ett ankare saknas på den andra versionen. Ankare som bara ska finnas på ena sidan listas i `anchors_only_here` i dess frontmatter.
- Data som finns på båda språken är ett objekt med engelska fält (böckernas `english`, länkarnas `en`), inte två filer.

## Vanliga uppgifter

- Nytt blogginlägg: `src/blogg/ÅÅÅÅ-MM-DD-kort-namn.md` med `title`, `date` och `description`. Adressen blir `/blogg/ÅÅÅÅ-MM-DD-kort-namn/` om inte `permalink` anges. Listan på `/falks-tankar-om-ai/` uppdateras av sig själv.
- Nytt medieklipp: lägg till det överst under rätt år i `archive` i `src/_data/media.yaml`. Ska det synas med bild bland utvalda inslag, lägg det också överst i `featured` (bild i `static/images/` eller YouTube-miniatyr).
- Nytt omdöme: `src/_data/testimonials.yaml`. Omdömena visas på `/media/#omdomen`, inte längre på startsidan.
- Ändra menyn, sidfoten eller kontaktuppgifterna: `src/_data/site.yaml`. Menyn används också av `/nav.js`, som fristående sidor (Lyssna) laddar.
- Ny bok: en fil i `src/bocker/` med `title`, `publisher`, `meta`, `cover`, `order` och `links`, och beskrivningen som brödtext. För de engelska sidorna: `english` med `title`, `meta` och `text`, och `en` på de länkar som ska synas där. En bok utan `english` visas bara på svenska.
- Ny länksida: `echo/prompt_links.py` i Falk AI-mappen skriver till `static/p/SLUG/` och publicerar. Handgjorda länksidor läggs också i `static/p/SLUG/`, med enkel sidhuvudlänk till startsidan (se någon befintlig sida). Lägg till adressen i `scripts/required-urls.txt`, eftersom QR-koder pekar dit.
- Sångboken (`static/p/gitarr/`): låtarna ligger krypterade i `latar.bin`, som skapas av kommandot `gitarr` (källa i `Echo Life/gitarr/`). Repot är publikt – lägg aldrig okrypterade låttexter eller nyckeln här. (ECHO 2026-12-29)
- Uppdatera glosorna: ändra i `static/glosor/`, committa och kör `npm run deploy`.
- En sida byter adress: lägg in den gamla adressen i `src/_data/redirects.yaml` och behåll den i `scripts/required-urls.txt`.

## Fristående sidor

Sidorna i `static/` byggs inte om, men de laddar `/style.css`, och Lyssna laddar även `/nav.js` och `/footer.js`. Ändringar i `style.css` slår alltså igenom på länksidorna också – kontrollera en länksida i förhandsgranskningen när du ändrar gemensamma stilar.
