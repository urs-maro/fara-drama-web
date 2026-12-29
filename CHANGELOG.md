# Fără dramă (iPhone) – Istoric versiuni

## v1.10 — 29 decembrie 2026
- **Nou:** slider **Foaia** sub slide (80–100%): strânge foaia pe verticală, ca marginea arsă de jos să urce în zona care se vede în TikTok (jos imaginea e acoperită de descriere).
- Marginea de sus a foii, header-ul, textul și „glisează” rămân pe loc; sub foaie rămâne fundalul închis.
- Implicit: **82%** (marginea de jos cam la 120 px sub „glisează”). La 100% foaia arată ca înainte. Sub 80% nu se poate, ca marginea să nu treacă peste „glisează”.
- Se ține minte, ca sliderele de text; **Implicit** le readuce pe toate trei.
- Merge și cu un fundal ales din Setări.
- Aceleași reguli ca aplicația de Windows v1.10.

## v1.9 — 26 decembrie 2026
- **Nou:** două slidere sub slide, **Titlu** și **Text**, pentru mărimea literelor (60–160%, din 5 în 5). Previzualizarea se schimbă pe loc.
- Valorile alese se țin minte și rămân implicite la următoarea pornire; butonul **Implicit** le readuce la valorile de start.
- Valori de start: titlul 100% (ca până acum), textul 115% (cu 15% mai mare decât înainte).
- Dacă textul nu încape pe slide, literele se micșorează automat cât e nevoie, ca înainte.
- Aceleași reguli ca aplicația de Windows v1.9.

## v1.8 — 24 decembrie 2026
- **Corectat:** titlurile scrise pe rândul lor fără punct la final (ex. „Taci cât **respiri de trei ori**”) erau aruncate, așa că textul acela dispărea.
- Regula titlului, fără pierdere de text: un rând separat fără punct rămâne titlul exact cum e scris; un titlu care e propoziție intră în text și se împarte; altfel, titlul e prima propoziție.
- Propoziția nu se mai taie în mijlocul unui citat.
- Marcajele `** **` de la capetele titlului se păstrează (culoarea rămâne). Aceleași reguli ca aplicația de Windows v1.8.

## v1.7 — 24 decembrie 2026
- **Corectat:** dacă evidențierea cuprindea și semnul de la sfârșitul propoziției (ex. `**Azi e Ignatul.**`), titlul se lungea peste tot textul slide-ului.
- Cuvintele marcate cu `** **` se colorează și în titlu. Aceleași reguli ca aplicația de Windows v1.7.

## v1.6 — 24 decembrie 2026
- **Corectat:** pe iPhone (aplicația salvată pe ecran), „Actualizează acum” și ⟳ nu aduceau versiunea nouă. Cauza: GitHub Pages lasă telefonul să păstreze fișierele 10 minute, iar aplicația pornea din copia veche.
- Pagina încarcă acum fișierele aplicației cu numărul versiunii în adresă, deci mereu pe cele noi.
- Memoria offline întreabă mereu serverul dacă un fișier s-a schimbat; fără internet, aplicația merge în continuare din copia salvată.

## v1.5 — 24 decembrie 2026
- **Nou:** prima propoziție din fiecare slide devine titlul, iar restul textului rămâne dedesubt, indiferent cum e scris textul.
- Titlurile scurte fără punct (ex. „Cearta”) se ignoră; un titlu care e deja propoziție (ex. hook-ul) intră în text și se împarte la fel.
- Setare nouă în **Setări**: „Titlul = prima propoziție” (pornită din oficiu).
- Aceleași reguli ca aplicația de Windows v1.6.

## v1.4 — 21 decembrie 2026
- **Corectat:** după apăsarea pe „Evidențiază”, căsuța de text sărea la început. Acum se modifică doar cuvintele selectate și rămâi exact unde erai, cu selecția păstrată.

## v1.3 — 20 decembrie 2026
- **Corectat:** aplicația putea rămâne blocată pe logo la pornire, mai ales după o actualizare. Cauza: pe iPhone, memoria internă a paginii (IndexedDB) uneori nu răspunde la prima deschidere.
- Memoria are acum o limită de timp de 1,5 secunde; dacă nu răspunde, aplicația pornește cu fundalul și fonturile implicite.
- Logo-ul de pornire dispare după cel mult 4 secunde, orice s-ar întâmpla.
- Dacă fundalul ales nu se poate deschide, se folosește automat foaia arsă.

## v1.2 — 20 decembrie 2026
- **Nou:** butonul **⟳** din colțul de sus verifică dacă există o versiune nouă și o instalează imediat (golește memoria veche și repornește pagina). Textul scris se păstrează.
- La pornire și la revenirea în aplicație, dacă există o versiune nouă, apare sus bara „Versiune nouă disponibilă – Actualizează acum”.
- Fișierul `version.json` spune care e ultima versiune; se citește mereu de pe internet.

## v1.1 — 20 decembrie 2026
- **Corectat:** textul numerotat cu liniuță lungă (`2 — Cearta`) sau cu etichetă (`1 (hook)`, `8 (final)`) ieșea pe un singur slide.
- Formate noi: `1 — Titlu`, `1 - Titlu`, `1 (hook)`, numărul singur pe rând; la cele cu paranteză, primul rând de sub număr devine titlul.
- Un „Fără dramă.” scris la finalul textului nu mai apare de două ori pe ultimul slide.
- Aceleași reguli ca aplicația de Windows v1.5.

## v1.0 — 19 decembrie 2026
**Prima versiune pentru iPhone (aplicație web).**

- Se deschide în Safari la `urs-maro.github.io/fara-drama-web` și se adaugă pe ecranul principal, cu pictograma rotundă „Fără dramă”.
- Aceleași reguli ca aplicația de Windows (v1.4): foaia arsă, EB Garamond, layout-ul aprobat, 1440×2160.
- Recunoaște formatul cu `#` și `---` și textul numerotat (`1. Titlu Text…`).
- Previzualizare pe loc, slide cu slide (◀ ▶ sau glisezi cu degetul pe slide).
- Butonul „Evidențiază” colorează cuvintele selectate (apăsat din nou, scoate culoarea).
- „Salvează slide-urile în Poze”: toate slide-urile odată, prin meniul de partajare → „Salvează imaginile”.
- Setări: fundal și fonturi proprii, cu revenire la implicit.
- Merge și fără internet după prima deschidere.
- Ecran de pornire și fereastră „Ce e nou” la fiecare versiune nouă.
