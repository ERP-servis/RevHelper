# Revizník (PWA)

PWA pro revizní techniky elektroinstalací. Čisté HTML + CSS + vanilla JS, bez frameworků, bez build kroku, bez externích zdrojů, celé rozhraní česky. Plné zadání: `docs/ZADANI.md` (je závazné, včetně kapitoly 15 „Známé nástrahy“).

## Soubory
index.html, style.css, app.js (databáze, strom, detail, nastavení, záloha, routing), draw.js (karta Hromosvod – náčrt, globální `Draw`), sw.js, manifest.webmanifest, 3 PNG ikony. Pořadí skriptů: draw.js, pak app.js. draw.js používá globály z app.js (`el`, `icon`, `db`, `txDone`) až za běhu.

## Pravidla
- Cesty jen relativní (běží i v podsložce). Žádné CDN a externí zdroje.
- Uživatelská data nikdy přes `innerHTML` (jediná výjimka: statické SVG v `icon()`). Používat `el()` / `textContent`.
- `[hidden]{display:none!important}` musí zůstat úplně nahoře ve style.css. Styl segmentovaných přepínačů cílí na `.seg label > span`.
- IndexedDB `reviznik-db` v3 (stores nodes, photos+index nodeId, drawings, jobs). Upgrade vytváří jen chybějící stores.
- Načtení zálohy je SLOUČENÍ, nikdy přepsání (větší `updatedAt` vyhrává).
- Service worker: síť má přednost, cache jen při výpadku. **Při každé změně souborů zvyš `CACHE` v sw.js (`reviznik-vN`) a verzi v patičce Nastavení.** Aktuálně v36. Verze a datum sestavení jsou v `app.js` (`VERSION`, `BUILD_DATE`) a zobrazují se v patičce Nastavení; při každé změně obojí aktualizuj.
- Každé uložení uzlu nastaví `updatedAt`; detail se ukládá s debouncem 400 ms a při změně trasy okamžitě (`flush()`).

## Změny proti původnímu zadání (verze 6 až 36)
- Karta „Kreslení“ je přejmenovaná na **Hromosvod** (titulek, `aria-label` záložky, hash `#/hromosvod`; starý `#/kresleni` funguje jako alias). Obsahuje přepínač **Náčrt / Svody (n)**.
- Náčrt (půdorys budovy, vedení hromosvodu na střeše, pozice svodů) má nástroje **Pero** (volný pohyb), **Úsečka** (tažení od bodu k bodu, přichytává se ke koncům existujících čar a k úhlům po 45°), Guma, Posun. Úsečka je tah se dvěma body, takže guma, zpět/znovu i záloha fungují beze změny. Volba barvy/tloušťky při gumě nebo posunu vrátí poslední kreslicí nástroj (pero nebo úsečku).
- **Seznam svodů**: pořadové číslo + zemní odpor [Ω] (volný text), v `drawings` pod id `svody` ({items:[{id,no,r}], updatedAt}), bez změny verze DB. Záloha má klíč `svody`; při načtení vyhrává novější `updatedAt` (stejně jako náčrt).
- Pole Výrobce / Typ chrániče / Jmenovitý proud používají vlastní rozbalovací seznam (`combo()` v app.js, tlačítko ▾) místo `<datalist>`, který ukazoval jen položky podle už zadaného textu. Nabídka se bere ze seznamů v Nastavení, lze psát i jinou hodnotu.
- **Fotky:** uložené v původním rozlišení a kvalitě (originální soubor, bez zmenšení a bez ořezu; ne-JPEG/PNG/WebP se převede na JPEG 0,95) + malý náhled `thumb` (max 480 px) pro mřížku (chybějící se dogenerují na pozadí). „Vyfotit“ používá systémový fotoaparát (`#fileCamera`, `capture`), „Z galerie“ `#fileGallery`. Vlastní kamera v aplikaci (16:9, verze 7–8) byla odstraněna, protože na iPhonu nefungovala dobře při otáčení. Záloha obsahuje jen originály.

- **Vzhled (v10):** střídmý profesionální styl: neutrální šedá paleta, jediný tlumený modrý akcent (--accent), malé poloměry (--radius: 6px), tenké ohraničení místo stínů a barevných dlaždic, jednobarevné ikony ve stromu, nadpisy sekcí malými písmeny velkými. Barvy jsou jen v proměnných na začátku style.css (včetně 	heme-color v pp.js a manifestu).

- **Název první karty:** titulek a ria-label záložky stromu je **Elektroinstalace** (název aplikace Revizník zůstává v <title>, manifestu a patičce Nastavení).
- **Úvodní obrazovka (v12):** #splash v index.html (ikona, Revizník, www.erp-servis.cz, verze z VERSION/BUILD_DATE) se ukáže při každém spuštění, po 1000 ms plynule zmizí (fade 0,35 s) a odstraní se z DOM (kód na konci pp.js).
- **Zákaz zoomu stránky (v21):** viewport `maximum-scale=1, user-scalable=no`, `touch-action: pan-x pan-y` na html/body, `gesturestart` preventDefault a písmo polí 16 px (iOS jinak při fokusu přibližuje). Plátno Hromosvodu má vlastní `touch-action: none` a vlastní zoom. Na iPhonu neověřeno.
- **Záloha (v20):** tlačítko Záloha už není v horní liště, je v Nastavení (`#bkOpen`, panel „Záloha a přenos dat“).
- **Zakázky (v18):** první karta **Zakázky** (hash `#/zakazky`, ikona clipboard). Zakázka = store `jobs` ({id, customer, address, ico (8 číslic), number, elektro, hromosvod, createdAt, updatedAt}); „+ Zakázka“ a „Upravit“ otevírají `#dlgJob`. Klepnutí na zakázku ji nastaví jako aktivní (`localStorage.activeJob`, proměnná `activeJob` v app.js) a přepne na Elektroinstalaci (nebo Hromosvod, má-li jen ten). Karty Elektroinstalace a Hromosvod ukazují jen data aktivní zakázky; bez zakázky nebo bez daného druhu revize je výzva (`gate()`). Budova (kořenový uzel) nese `jobId`; rozvaděče a obvody ji dědí přes strom. Pod titulkem v liště je název aktivní zakázky.
- **Hromosvod po budovách (v18):** v kartě je výběr budovy (`#hromSel`), „+ Budova“ a „Upravit“ (přejmenovat nebo smazat budovu). Budovy jsou tytéž uzly jako ve stromu. Náčrt a svody jsou po budovách: `drawings` id `sketch:<budovaId>` a `svody:<budovaId>`. `Draw.open(id, rec)` přepíná náčrt, `Draw.drop()` ho zahodí bez uložení. Smazání budovy nebo zakázky (`purge()`) maže i tyto záznamy a fotky.
- **Migrace (v18):** `migrate()` (při startu i po importu) přiřadí budovy bez `jobId` do zakázky `legacy` („Původní data“) a starý jediný náčrt (`main`) a svody (`svody`) přesune k první budově. Záloha verze 3 má klíče `jobs` a `drawings` (všechny záznamy náčrtů a svodů); starší klíče `drawing` a `svody` import dál čte. Jediná existující zakázka se při startu vybere sama; aplikace se vždy spouští na kartě Zakázky (od v22).

## Rozhodnutí tam, kde zadání mlčelo
- **Rozvaděč (v36):** navíc soustava (TN-C, TN-S, TN-C-S; TT a IT záměrně ne), přívod (kabel ze seznamu `cables`), jištění přívodu, „Výrobní štítek chybí“ (`noPlate`) a tlačítko „Kopírovat rozvaděč“ (`copyBoard()`: kopíruje i podrozvaděče a přístroje, nekopíruje naměřené hodnoty, výrobní číslo ani fotky). Seznamů v Nastavení 19.
- **Rozvaděč (v35):** uzel `board` má objekt `board` (`newBoard()`): výrobce, typ, výrobní číslo, rok, Un, In, f, počet fází (1fáz / 3fáz), IP, PEN / 2. třída + naměřené U L1 (L2, L3 jen u 3fáz) a impedance Z (jen když není 2. třída). Zadává se v detailu rozvaděče (nový rozvaděč se po vytvoření hned otevře). V protokolu je u každého rozvaděče tabulka údajů a naměřených hodnot nad tabulkou přístrojů. Seznamy v Nastavení: výrobci rozvaděčů, Un, In, f, IP (celkem 18).
- **Seznamy v Nastavení (v32):** každý seznam je sbalitelná sekce (`<details class="lpanel">`, ve výchozím stavu sbalená, s počtem položek). Všechny nabídky v aplikaci jsou editovatelné seznamy (`LIST_DEFS`): výrobci, charakteristiky, proudy, póly, Icn, typy RCD, provedení RCD, zkušební napětí, typy SPD, předřazené jištění SPD, typy a velikosti pojistek, kabely. Pevně zůstávají jen druhy přístrojů a OK / Vadná.
- **Pořadí položek (v31):** děti se řadí podle pole `order` (číslo, není-li, tak `createdAt`, tedy podle přidání, ne abecedně); v seznamu Obsah jsou u každé položky tlačítka ▲ ▼ (`moveNode()`, přečísluje všechny sourozence). V rozvaděči už není tlačítko „+ Podrozvaděč“ (podrozvaděče vzniklé dříve zůstávají).
- **Mezní hodnoty a rozsah měření (v26–29):** pod měřenými poli je mez (`limitHint()`): Zs = 2/3 × 230 V / Ia (Ia = 5× B, 10× C, 20× D · In), jen číslo; Riso min. 1,0 MΩ; RCD časy a Ub. Měří se jen nutné: jistič / pojistka / jiný Riso, Rpe, Zs; RCD t při 1× a 5× IΔn, 0,5× bez vybavení, Ub, TEST; RCBO obojí; SPD Rpe a indikace. Navíc zkušební napětí u Riso a náběhový IΔ (vráceno ve v29). Bez Ik a polarity (hodnoty starých dat zůstávají uložené). Pole Kabel je rozbalovací seznam (`cables` v Nastavení: CYKY-J/O, CYKYLo-J/O (ploché), CYSY-J/O, CY, AYKY). Rpe bez meze.
- **Měřicí protokol (v25):** `#/protokol` (tlačítko „Protokol“ u zakázky v seznamu, `renderProtocol()`): jen měření, bez údajů o zákazníkovi, technikovi a přístroji (to patří do revize). Pro každý rozvaděč s přístroji tabulka (označení, druh, parametry + měření: obvod/přívod, chránič, SPD); pole, která se pro daný druh neměří, jsou „–“. Tisk / PDF přes `window.print()` a `@media print` (A4 na šířku). Nenaimplementováno záměrně: měření celé instalace (RA, pospojování, sled fází) a hodnocení vyhověl / nevyhověl. Pole přístrojů podle druhu: `DEVICE_LAYOUT` (na úrovni souboru). V Nastavení je „Vložit ukázkovou zakázku“ (`createDemo()`, id `demo`).
- **Přístroj (v24):** uzel typu `circuit` se v UI jmenuje **Přístroj** (`TYPE_NAME`), uvnitř zůstává `type: "circuit"` kvůli datům a záloze. `device.kind`: mcb (Jistič), rcd (Chránič), rcbo (Jistič-chránič), spd (Přepěťová ochrana), fuse (Pojistka), other (Jiný). Pole a měřené hodnoty podle druhu v `LAYOUT` v `renderDetail()` (mcb: Riso, Rpe, Zs; rcd: IΔ, t, Ub; spd: Rpe, indikace; …); hodnoty skrytých polí zůstávají uložené. Rychlé přidávání v rozvaděči má výběr druhu (`lastKind` v localStorage).
- **Tvorba stromu (v23):** typ nové položky se nevybírá (do budovy rozvaděč, do rozvaděče přístroj nebo podrozvaděč). V detailu budovy je „+ Rozvaděč“, v detailu rozvaděče „+ Podrozvaděč“ a pole „Název přístroje a Enter“ s výběrem druhu (`.quickadd`) pro rychlé přidávání přístrojů za sebou; ty se jen přidají do seznamu Obsah a pole zůstane aktivní. Ostatní nové položky (budova, rozvaděč přes dialog, „+“ u budovy ve stromu) se po vytvoření hned otevřou v detailu (`go()`), kromě budovy přidané z Hromosvodu.
- `lastTreeHash` se navíc drží v `sessionStorage` (přežije reload).
- Foto se ukládá k položce, u které se stiskl „Vyfotit“ / „Z galerie“ (fallback na otevřený detail).
- Šipky v prohlížeči fotek jsou na krajích neaktivní. Fit náčrtu je omezen na měřítko max. 3.

## Testy
`tests/test.js` (Playwright, Chrome): vytvoření stromu, jistič / RCBO, fotky, kreslení včetně dvouprstého gesta, nastavení, záloha a import do čistého profilu, kaskádové mazání. Běží ve 4 kombinacích (1280×800 a 390×844, světlý a tmavý). Poslední běh (do v17): 266 kontrol, 0 selhání. Od v18 je test upravený pro Zakázky, ale nebyl spuštěn (bez Node v tomto prostředí), proto může potřebovat drobné opravy.

Spuštění: `python3 tests/make_test_image.py`, pak `python3 -m http.server 8123` v kořeni repozitáře (druhý terminál), pak `npm i playwright` a `node tests/test.js`. Volitelně `BASE_URL`, `CHROME_PATH`. Test zapisuje do `/tmp` (zálohy, screenshoty ve `/tmp/shots`, které musí existovat).

## Nasazení
GitHub Pages z větve `main` (kořen), HTTPS je nutné pro service worker. Úložiště je vázané na origin, takže při změně adresy bude aplikace prázdná (nejdřív záloha). Repozitář je `ERP-servis/RevHelper`.

## Neověřeno (čeká na test na iPhonu)
Fotoaparát (`capture`) a orientace fotek, sdílení souboru (`navigator.share`), standalone režim a safe-area, dvouprstá gesta v Safari (zoom stránky?), offline po instalaci na plochu, aktualizace service workeru, `storage.persist()`, klávesnice a zoom při psaní, Safari a Edge obecně.
