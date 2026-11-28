# falkai.org (ECHO 2026-11-28)

Johan Falks webbplats, skriven som Markdown-filer och byggd till statiska sidor med [Eleventy](https://www.11ty.dev/). Samma ramverk som piloten för aisafetyconnect.org, med Falk AI:s utseende.

Det enklaste sättet att ändra något är att be Claude Code om det. Instruktionerna Claude följer finns i `CLAUDE.md`. Resten av den här filen är för den som vill läsa eller ändra filerna själv.

## Komma igång

Kräver Node 20 eller senare.

```bash
npm install
npm start          # förhandsgranskning på http://localhost:8080
npm run build      # bygger till _site/
npm run check      # kontrollerar gamla adresser och interna länkar
npm run deploy     # bygger, kontrollerar och publicerar (bara från main, utan ocommittade ändringar)
```

## Hur publiceringen fungerar

`main` innehåller källfilerna. `npm run deploy` bygger sajten lokalt och pushar resultatet till grenen `gh-pages`, som GitHub Pages visar på falkai.org. Ingenting byggs hos GitHub, så en publicering syns efter ungefär en minut. När `gh-pages` pushas körs också IndexNow-pingen till Bing (`static/.github/`).

## Innehållsfilerna

Varje sida följer tre regler:

1. Överst, mellan `---`, står fakta om sidan: titel, beskrivning för sökmotorer, inledning.
2. Texten är vanlig Markdown.
3. Det som inte är text är en namngiven komponent i `{% … %}`.

En rad som `<!-- … -->` är en kommentar till den som läser filen och syns inte på sajten.

### Komponenter som omsluter text

Allt mellan början och slutet är vanlig Markdown.

| Komponent | Vad den gör | Används på |
| :- | :- | :- |
| `{% section "namn" %}` … `{% endsection %}` | Ett band över hela bredden. Namnet bestämmer utseendet: `credibility`, `testimonials`, `services`, `about`, `books`, `contact`, `media`, `bio`, `career`, `cv`. Ett andra värde sätter ankarnamnet, t.ex. `{% section "contact", "contact" %}`. | Startsidan, /en/, /om/, /cv/, /media/ |
| `{% column %}` … `{% endcolumn %}` | En kolumn i ett band med kolumner (`about`, `contact`, `bio`). | Startsidan, /en/, /om/ |
| `{% intro "bild.jpg", "alt-text" %}` … `{% endintro %}` | Text bredvid ett porträtt, överst på en sida. | /om/ |
| `{% facts_card %}` … `{% endfacts_card %}` | Faktarutan bredvid texten. En punkt som börjar med en symbol får symbolen som ikon. | /om/ |
| `{% timeline %}` … `{% endtimeline %}` | En tidslinje. Varje `#### år` börjar ett steg, följt av `**titel**` och text. | /om/, /cv/ |
| `{% pricing "Vad kostar det?" %}` … `{% endpricing %}` | En ruta som fälls ut. | Startsidan |
| `{% copy_text %}` … `{% endcopy_text %}` | En presentationstext med kopieringsknapp och länk till profilbilder. | /om/ |
| `{% info %}` … `{% endinfo %}` | En inforuta. | /lanktips/ |

### Listor som skrivs i sidan

Skriv en vanlig punktlista mellan början och slutet.

| Komponent | Varje punkt | Används på |
| :- | :- | :- |
| `{% links %}` | `[Namn](adress) – beskrivning` | /skola/, /lanktips/ |
| `{% podcasts %}` | `[Namn](adress) – beskrivning` | /lanktips/ |
| `{% tools %}` | `[namn](adress) – beskrivning`, eller `**Rubrik** text` | /verktygslada/, /varfor-ar-ai-viktigt/ |
| `{% services %}` | `**Rubrik** text` | Startsidan, /en/ |
| `{% publications %}` | `[Namn](adress) – beskrivning`, som kort | Startsidan |
| `{% facts %}` | `**8** böcker om AI` | Startsidan, /en/ |
| `{% press "Medverkat i" %}` | Ett namn. Punkter som börjar med ★ blir utmärkelser. | Startsidan, /en/ |
| `{% buttons %}` | `[Text](adress)`. Den första fylld, resten med kant. `"secondary"` ger bara kant, `"large"` en stor knapp. | Flera |

### Listor som fylls från andra filer

Ändra i filen till höger, inte på sidan med komponenten.

| Komponent | Visar | Innehållet finns i |
| :- | :- | :- |
| `{% posts %}` | Alla blogginlägg, nyast först | `src/blogg/` |
| `{% books %}` | Bokomslagen | `src/bocker/` |
| `{% books "full" %}` | Böckerna med text och köplänkar | `src/bocker/` |
| `{% books "en" %}` | Böckerna som har engelsk titel och text | `src/bocker/` |
| `{% media "featured" %}` | Utvalda medieklipp med bild | `src/_data/media.yaml` |
| `{% media "archive" %}` | Alla medverkanden per år | `src/_data/media.yaml` |
| `{% media "english" %}` | Klippen på /en/ | `src/_data/media.yaml` |
| `{% testimonials 3 %}` / `{% testimonials %}` | De tre första omdömena / alla (bara /media/ just nu) | `src/_data/testimonials.yaml` |
| `{% contact_details %}` | Mejl, telefon och sociala länkar (`"en"` för den engelska varianten) | `src/_data/site.yaml` |

### Små komponenter

`{% sub "text" %}` (rad under en rubrik), `{% more "text", "/adress/" %}` (läs mer-länk), `{% label "text" %}` (liten etikett ovanför en knapp), `{% eyebrow "text" %}` (liten rad ovanför huvudrubriken), `{% footnote "text" %}` (fotnot sist på sidan), `{% cv_note "text" %}` och `{% cv_language "In English", "english" %}` (bara på /cv/).

## Sådant som sköts utanför ramverket

Allt i `static/` kopieras orört: länksidorna i `/p/`, glosorna, Lyssna, Sagan om Huset, bilderna och de tekniska filerna. Gamla adresser som ska skickas vidare står i `src/_data/redirects.yaml`, och adresser som aldrig får sluta fungera står i `scripts/required-urls.txt`.
