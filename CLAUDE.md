# RevHelper (PWA)

PWA pro revizní techniky elektroinstalací. Čisté HTML + CSS + vanilla JS, bez frameworků, bez build kroku, bez externích zdrojů, celé rozhraní česky. Plné zadání: `docs/ZADANI.md` (je závazné, včetně kapitoly 15 „Známé nástrahy“).

## Soubory
index.html, style.css, app.js (databáze, strom, detail, nastavení, záloha, routing), draw.js (karta Hromosvod – náčrt, globální `Draw`), sw.js, manifest.webmanifest, 3 PNG ikony. Pořadí skriptů: draw.js, pak app.js. draw.js používá globály z app.js (`el`, `icon`, `db`, `txDone`) až za běhu.

## Pravidla
- Cesty jen relativní (běží i v podsložce). Žádné CDN a externí zdroje.
- Uživatelská data nikdy přes `innerHTML` (jediná výjimka: statické SVG v `icon()`). Používat `el()` / `textContent`.
- `[hidden]{display:none!important}` musí zůstat úplně nahoře ve style.css. Styl segmentovaných přepínačů cílí na `.seg label > span`.
- IndexedDB `reviznik-db` v2 (stores nodes, photos+index nodeId, drawings). Upgrade vytváří jen chybějící stores.
- Načtení zálohy je SLOUČENÍ, nikdy přepsání (větší `updatedAt` vyhrává).
- Service worker: síť má přednost, cache jen při výpadku. **Při každé změně souborů zvyš `CACHE` v sw.js (`reviznik-vN`) a verzi v patičce Nastavení.** Aktuálně v8. Verze a datum sestavení jsou v `app.js` (`VERSION`, `BUILD_DATE`) a zobrazují se v patičce Nastavení; při každé změně obojí aktualizuj.
- Každé uložení uzlu nastaví `updatedAt`; detail se ukládá s debouncem 400 ms a při změně trasy okamžitě (`flush()`).

## Změny proti původnímu zadání (verze 6, 7 a 8)
- Karta „Kreslení“ je přejmenovaná na **Hromosvod** (titulek, `aria-label` záložky, hash `#/hromosvod`; starý `#/kresleni` funguje jako alias). Obsahuje přepínač **Náčrt / Svody (n)**.
- Náčrt (půdorys budovy, vedení hromosvodu na střeše, pozice svodů) má nástroje **Pero** (volný pohyb), **Úsečka** (tažení od bodu k bodu, přichytává se ke koncům existujících čar a k úhlům po 45°), Guma, Posun. Úsečka je tah se dvěma body, takže guma, zpět/znovu i záloha fungují beze změny. Volba barvy/tloušťky při gumě nebo posunu vrátí poslední kreslicí nástroj (pero nebo úsečku).
- **Seznam svodů**: pořadové číslo + zemní odpor [Ω] (volný text), v `drawings` pod id `svody` ({items:[{id,no,r}], updatedAt}), bez změny verze DB. Záloha má klíč `svody`; při načtení vyhrává novější `updatedAt` (stejně jako náčrt).
- Pole Výrobce / Typ chrániče / Jmenovitý proud používají vlastní rozbalovací seznam (`combo()` v app.js, tlačítko ▾) místo `<datalist>`, který ukazoval jen položky podle už zadaného textu. Nabídka se bere ze seznamů v Nastavení, lze psát i jinou hodnotu.
- **Fotky:** uložené v původním rozlišení a kvalitě (originální soubor, bez zmenšení; ne-JPEG/PNG/WebP se převede na JPEG 0,95) + malý náhled `thumb` (max 480 px) pro mřížku (chybějící se dogenerují na pozadí). **Tlačítko „Vyfotit“ otevře fotoaparát přímo v aplikaci** (`getUserMedia`, živý náhled **16:9 na šířku a 9:16 na výšku podle otočení obrazovky** (`matchMedia orientation`; při otočení se stream znovu spustí s odpovídajícími rozměry), žádá nejvyšší rozlišení zařízení, snímky se ořezávají na střed podle otočení, a ukládají jako JPEG 0,92; dialog `#dlgCamera` zůstává otevřený pro další snímky). Když kamera není dostupná nebo ji uživatel zamítne, použije se systémový fotoaparát (`#fileCamera`) a snímek se ořízne na 16:9. „Z galerie“ ořez nedělá, fotky zůstávají v původním poměru. Záloha obsahuje jen originály.

## Rozhodnutí tam, kde zadání mlčelo- „+ Přidat“ v detailu položku jen vloží do seznamu Obsah (neotevře ji). „+ Budova“ a „+“ ve stromu: široké rozložení položku otevře, úzké jen překreslí strom.
- `lastTreeHash` se navíc drží v `sessionStorage` (přežije reload).
- Foto se ukládá k položce, u které se stiskl „Vyfotit“ / „Z galerie“ (fallback na otevřený detail).
- Šipky v prohlížeči fotek jsou na krajích neaktivní. Fit náčrtu je omezen na měřítko max. 3.

## Testy
`tests/test.js` (Playwright, Chrome): vytvoření stromu, jistič / RCBO, fotky, kreslení včetně dvouprstého gesta, nastavení, záloha a import do čistého profilu, kaskádové mazání. Běží ve 4 kombinacích (1280×800 a 390×844, světlý a tmavý). Poslední běh: 266 kontrol, 0 selhání.

Spuštění: `python3 tests/make_test_image.py`, pak `python3 -m http.server 8123` v kořeni repozitáře (druhý terminál), pak `npm i playwright` a `node tests/test.js`. Volitelně `BASE_URL`, `CHROME_PATH`. Test zapisuje do `/tmp` (zálohy, screenshoty ve `/tmp/shots`, které musí existovat).

## Nasazení
GitHub Pages z větve `main` (kořen), HTTPS je nutné pro service worker. Úložiště je vázané na origin, takže při změně adresy bude aplikace prázdná (nejdřív záloha). Repozitář je `ERP-servis/RevHelper`.

## Neověřeno (čeká na test na iPhonu)
Fotoaparát (`capture`) a orientace fotek, sdílení souboru (`navigator.share`), standalone režim a safe-area, dvouprstá gesta v Safari (zoom stránky?), offline po instalaci na plochu, aktualizace service workeru, `storage.persist()`, klávesnice a zoom při psaní, Safari a Edge obecně.
