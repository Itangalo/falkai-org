---
layout: page
title: Vad är EU:s AI-förordning?
description: "EU:s AI-förordning (AI Act) antogs sommaren 2024 och trädde i kraft den 1 augusti samma år. Den gäller som lag i alla medlemsländer, men olika delar av…"
intro: En kort genomgång av vad AI-förordningen (AI Act) innebär, och vilka krav som gäller när.
article: true
---

EU:s AI-förordning (AI Act) antogs sommaren 2024 och trädde i kraft den 1 augusti samma år. Den gäller som lag i alla medlemsländer, men olika delar av förordningen har börjat gälla i omgångar – vilka datum som gäller för respektive kategori beskrivs nedan.

AI-förordningen reglerar AI-system som finns på EU:s marknad – till exempel *inte* AI som enbart används för forskning eller enbart för militära ändamål. De berörda AI-systemen delas in i ett antal kategorier, med olika krav för varje kategori.

Utöver AI-förordningen gäller även annan lagstiftning, exempelvis för datahantering (som GDPR) och användning i särskilda områden (som medicinsk teknik). Beskrivningarna nedan täcker inte alla krav, och det finns också undantag som inte nämns. I [länksamlingen](/lanktips/) finns tips om fler ställen att läsa mer om AI-förordningen.

## Fyra risknivåer för AI-system

AI-system är mjukvaror eller andra system som använder AI för delar av funktionerna. De klassas i fyra olika risknivåer, beroende på vad systemen är byggda för eller används till.

### AI-system med oacceptabel risk

Detta är exempelvis AI som används för rutinmässig identifiering av människor eller AI som används för att manipulera människor. Dessa AI-system är förbjudna – förbudet har gällt sedan den 2 februari 2025. Från den 2 december 2026 gäller förbudet även AI som skapar övergreppsmaterial mot barn, eller sexualiserade bilder av verkliga personer utan samtycke.

### AI-system med hög risk

Detta är system som har stor inverkan på människors liv, så som utbildning, sjukvård, kritiska samhällsfunktioner och områden som regleras särskilt av annan lagstiftning. Sådana AI-system behöver uppfylla förhållandevis hårda krav på transparens, ha giltiga användningsområden tydligt beskrivna och följas upp regelbundet av den som tillhandahåller systemet.

Den största delen av AI-förordningen handlar om de här bestämmelserna. Kraven för de flesta högrisksystem gäller från den 2 december 2027. För högrisksystem som är inbyggda i redan reglerade produkter (som medicinteknik och fordon) gäller kraven från den 2 augusti 2028.

### AI-system med begränsad risk

Det här är AI-system där transparens kring avsändare kan vara en risk, så som chattbottar, deepfakes och automatiskt skapat innehåll på nätet. Här finns krav på att göra tydligt att material är AI-skapat. Kraven har gällt sedan den 2 augusti 2026. För AI-system som redan fanns på marknaden innan dess finns en begränsad övergångsperiod till den 2 december 2026, men bara för själva märkningen av AI-genererat innehåll – övriga transparenskrav gäller från augusti 2026 även för dem.

### AI-system med minimal eller ingen risk

Det här omfattar mycket av den AI som fanns redan för fem år sedan, så som spamfilter och AI-styrda delar av spel. AI-förordningen medför inga nya krav på dessa system.

## AI-kunnighet

Utöver de fyra risknivåerna finns ett krav som gäller alla som tillhandahåller eller använder AI-system, oavsett risknivå: leverantörer och tillhandahållare ska "i största möjliga mån säkerställa att deras personal och andra personer som för deras räkning arbetar med drift och användning av AI-system har tillräcklig AI-kunnighet". Kravet har gällt sedan den 2 februari 2025 – samma dag som förbuden mot oacceptabel risk började gälla.

Förordningen anger inte exakt hur AI-kunnigheten ska säkerställas – det beror på personalens tekniska kunskap, erfarenhet och utbildning, och i vilka sammanhang AI-systemen ska användas. Utgångspunkten är att den som hanterar ett AI-system ska förstå tillräckligt mycket om möjligheter, begränsningar och risker för att kunna använda det på ett ansvarsfullt sätt.

## AI-modeller för allmänna ändamål

*(General purpose AI, GPAI)*

Utöver AI-system finns också bestämmelser för "AI-modeller för allmänna ändamål", vilket är AI-modeller som kan användas för många olika saker. I praktiken betyder det stora språkmodeller och multimodala AI-modeller. Dessa behöver ha en sammanfattning av träningsdatan, som ska uppfylla direktivet för upphovsrätt, och de måste också ha teknisk dokumentation och instruktioner för användning.

Kraven har gällt sedan den 2 augusti 2025. För GPAI som fanns på marknaden då finns en tidsfrist till sommaren 2027.

### Öppna AI-modeller för allmänna ändamål

*(Open source GPAI)*

GPAI som klassas som open source (enligt AI-förordningens definition) anses uppfylla kraven på teknisk dokumentation och instruktioner för användning, men behöver fortfarande uppfylla de övriga kraven för GPAI. Open source-modeller som innebär systemrisker (se nedan) omfattas inte av dessa lättnader.

### AI-modeller för allmänna ändamål som innebär systemrisker

*(GPAI with systemic risks)*

Det här är GPAI med kapacitet att utgöra risker för människors hälsa, säkerhet eller grundläggande rättigheter, eller hot mot samhället eller EU-marknaden som helhet. Om en AI-modell tränats med mer än en viss mängd datorkraft klassas den automatiskt som GPAI som innebär systemrisker. I andra fall används utvärderingar som utformas av EU-kommissionens AI-kontor eller en panel av oberoende experter. Gränsen för datorkraft är 10^25 flops ("floating point operations"), vilket betyder att alla de starkaste språkmodellerna omfattas.

GPAI som innebär systemrisker behöver utvärderas på särskilda sätt, bland annat för missanvändning. Det finns också striktare krav på att detektera och rapportera incidenter, och högre krav på skydd mot cyberangrepp.

## Hur fungerar efterlevnaden?

Det finns ingen myndighet som granskar och godkänner AI-system eller AI-modeller innan de får släppas – varken för högrisksystem eller för GPAI. För de flesta högrisksystem bygger efterlevnaden på leverantörens egen bedömning av överensstämmelse. I vissa fall krävs dock medverkan av ett anmält organ. För GPAI-modeller gäller på liknande sätt att leverantören själv tar fram den dokumentation som krävs och intygar att kraven är uppfyllda.

För GPAI-modeller finns en frivillig [Code of Practice](https://digital-strategy.ec.europa.eu/en/policies/contents-code-gpai), framtagen tillsammans med bland andra AI-labben. Leverantörer som skriver under den får EU-kommissionens tillsyn fokuserad på att de faktiskt följer koden. De som inte skriver under måste istället visa att de har ett egentaget ramverk som är minst lika robust – men även då sker det utan förhandsgranskning.

EU-kommissionens faktiska tillsyns- och sanktionsbefogenheter mot GPAI-leverantörer började gälla först den 2 augusti 2026, ett år efter att kraven i sig började gälla. Det innebär att kontroll och eventuella böter i praktiken sker i efterhand, om det visar sig att en leverantör inte lever upp till det den intygat.
