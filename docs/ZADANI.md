ZADÁNÍ: PWA „RevHelper“ pro revizní techniky elektroinstalací
 
Jsi zkušený front-end vývojář. Vytvoř kompletní, funkční a otestovanou **PWA (progresivní webovou aplikaci)** přesně podle níže uvedené specifikace. Aplikace poběží na iPhonu (Safari → Přidat na plochu), iPadu i na počítači s Windows (Edge/Chrome). **Celé rozhraní je česky.**
 
Neptej se na doplňující informace. Všechna rozhodnutí jsou níže. Pokud je něco nejednoznačné, zvol nejjednodušší řešení odpovídající duchu zadání a na konci to stručně uveď.
 
---
 
## 1. Účel aplikace
 
Revizní technik si **doma na PC připraví strukturu** objektu (Budova → Rozvaděče → Obvody) a **na místě revize v telefonu** k položkám doplňuje popisy, parametry jističů, naměřené hodnoty a **fotografie pořízené přímo z aplikace**. Může také **kreslit náčrt obvodu** prstem nebo myší. Data se přenášejí mezi zařízeními souborem zálohy.
 
## 2. Pevná technická omezení
 
- **Čisté HTML + CSS + vanilla JavaScript.** Žádné frameworky, žádný build krok, žádné npm balíčky v běhu aplikace.
- **Žádné externí zdroje** (CDN, fonty, obrázky, API). Vše lokálně, aplikace musí fungovat **offline**.
- **Žádný server a žádné přihlášení.** Všechna data jsou jen v zařízení uživatele (**IndexedDB**, drobná nastavení v `localStorage`).
- Aplikace musí běžet ze **statického hostingu v podsložce** (např. `https://domena.cz/revize/`), proto **všechny cesty relativní** (`./`, `sw.js`, `style.css`…), nikdy absolutní `/…`.
- Musí fungovat na **iOS Safari (iOS 16+)**, Chrome a Edge. Používej jen široce podporované API (Pointer Events, IndexedDB, `<dialog>`, `color-mix()`, `dvh`).
- Bezpečnost: **nikdy nevkládej uživatelská data přes `innerHTML`**. Používej `textContent` / vytváření uzlů. `innerHTML` smíš použít jen pro vlastní statické SVG ikony.
 
## 3. Soubory (přesně tyto)
 
```
index.html              kostra, dialogy, skryté <input type=file>
style.css               veškeré styly (světlý/tmavý režim, rozložení)
app.js                  logika: databáze, strom, detail, nastavení, záloha, navigace
draw.js                 samostatný modul karty „Kreslení“ (globální objekt Draw)
sw.js                   service worker
manifest.webmanifest
apple-touch-icon.png    180×180
icon-192.png            192×192
icon-512.png            512×512
```
 
Pořadí skriptů v `index.html`: nejdřív `draw.js`, potom `app.js`. `draw.js` používá globály z `app.js` (`el`, `icon`, `db`, `txDone`), a to až za běhu (ne při načtení).
 
Ikony PNG vygeneruj skriptem (Python/Pillow): čtverec barvy `#0a84ff`, uprostřed žlutý blesk `#ffd60a` jako polygon s body (v procentech strany) `(56,10) (24,56) (46,56) (40,90) (76,40) (53,40) (62,10)`. **Bez průhlednosti a bez zaoblených rohů** (iOS zaoblí sám).
 
## 4. HTML kostra (`index.html`)
 
- `<html lang="cs">`, viewport `width=device-width, initial-scale=1, viewport-fit=cover`.
- **Inline skript v `<head>` před CSS**, který z `localStorage['theme']` (`'light'`/`'dark'`) nastaví `data-theme` na `<html>` (aby při startu neblikal špatný vzhled).
- `<link rel="manifest" href="manifest.webmanifest">`, `apple-touch-icon`, `icon-192.png`.
- Meta: `apple-mobile-web-app-capable=yes`, `mobile-web-app-capable=yes`, `apple-mobile-web-app-title=RevHelper`, `apple-mobile-web-app-status-bar-style=default`, `<meta id="metaTheme" name="theme-color">` (aplikace ho za běhu mění: `#1c1c1e` v tmavém, `#ffffff` ve světlém režimu).
- `<div id="app"></div>` (vše ostatní vykreslí JS).
- Dialogy (`<dialog>`):
  1. `#dlgAdd` – formulář „Nová položka“: `<select id="addType">`, `<input id="addName" required>` (placeholder „např. RB1, Obvod 12 – zásuvky“), tlačítka „Zrušit“ (`#addCancel`) a „Přidat“ (submit).
  2. `#dlgPhoto.photo-dlg` – celoobrazovkový prohlížeč fotek: horní lišta (Zavřít `#pvClose` / počítadlo `#pvCount` / Smazat `#pvDelete`), obrázek `#pvImg` s tlačítky ‹ `#pvPrev` a › `#pvNext`, dole `<input id="pvCaption">` (placeholder „Popisek fotky (nepovinné)“).
  3. `#dlgBackup` – „Záloha a přenos dat“: odstavec `#bkInfo`; tlačítka `#bkCreate` („1. Vytvořit zálohu (vše včetně fotek)“), `#bkCreateStruct` („1. Vytvořit jen strukturu (bez fotek)“), skrytý blok `#bkReady` s `#bkShare` („2. Uložit / sdílet soubor“), `<label class="btn file-btn">Načíst ze souboru…` s `<input type=file id="bkImport" accept=".json,application/json" hidden>`, zpráva `#bkMsg` (`aria-live=polite`), „Zavřít“ `#bkClose`.
- Dva skryté inputy: `#fileCamera` (`accept="image/*" capture="environment"`) a `#fileGallery` (`accept="image/*" multiple`).
 
## 5. Datový model
 
**IndexedDB `reviznik-db`, verze 2**, stores:
- `nodes` (`keyPath: id`)
- `photos` (`keyPath: id`, index `nodeId`)
- `drawings` (`keyPath: id`)
 
`onupgradeneeded` vytváří **jen chybějící** stores (`objectStoreNames.contains`), aby se při přechodu z verze 1 nic neztratilo. U otevřené DB nastav `onversionchange = () => db.close()`.
 
```js
// node
{ id, parentId /* null = kořen */, type: 'building'|'board'|'circuit',
  name, description,
  device: { kind: 'mcb'|'rcbo', manufacturer, characteristic, rcdType,
            rated, cable, riso, rpe },        // jen u type 'circuit'
  createdAt, updatedAt }                       // ms; updatedAt se nastaví při každém uložení
// photo
{ id, nodeId, blob /* JPEG */, caption, createdAt }
// drawing – vždy jen jeden záznam
{ id: 'main', strokes: [ { c: 'ink'|'brown'|'blue'|'green'|'red', w: 2|4|8, p: [x,y,x,y,…] } ], updatedAt }
```
 
`localStorage`: `theme` (`auto|light|dark`), `expanded` (JSON pole id rozbalených uzlů), `lists` (seznamy voleb), `drawPrefs` (nástroj, barva, tloušťka).
ID generuj `crypto.randomUUID()` (s náhradou, pokud chybí).
 
**Pravidla vnoření:** Budova → smí obsahovat jen Rozvaděč. Rozvaděč → Rozvaděč (podružný) i Obvod. Obvod → nic.
Řazení sourozenců: `Intl.Collator('cs', {numeric:true, sensitivity:'base'})` podle názvu.
 
## 6. Rozložení a navigace
 
### 6.1 Kostra
`#app` = flex sloupec na výšku `100dvh`:
1. **Horní lišta** (`.topbar`): nadpis (`#topTitle`) + vpravo `#topActions`. Respektuj `env(safe-area-inset-top)`.
2. **Oblast karet** (`.views`, `flex:1`), uvnitř tři zobrazení, vždy jen jedno viditelné: `#shell` (revize), `#drawView` (kreslení), `#setView` (nastavení).
3. **Spodní lišta** (`.tabbar`, `<nav>`) se **třemi ikonovými tlačítky bez textu** (výška 56 px, `env(safe-area-inset-bottom)`):
   1. **Zjednodušená elektrická zásuvka** → karta Revize (strom + detail), `aria-label="Revize – strom objektů"`
   2. **Blesk** → karta Kreslení, `aria-label="Kreslení obvodu"`
   3. **Ozubené kolo** → Nastavení, `aria-label="Nastavení"`
 
   Aktivní karta: ikona v barvě akcentu + 3px proužek nad ikonou a `aria-current="page"`.
 
Nadpis horní lišty: „RevHelper“ / „Kreslení“ / „Nastavení“. Tlačítka v horní liště jsou **jen na kartě Revize**: „Záloha“ a „+ Budova“ (primární). Na ostatních kartách žádná.
 
### 6.2 Hash routing
`#/` (strom bez výběru), `#/n/<id>` (vybraná položka, `encodeURIComponent`), `#/kresleni`, `#/nastaveni`. Listener `hashchange` volá `route()`.
Při návratu na první kartu se obnoví **poslední stromový hash** (`lastTreeHash`), takže uživatel zůstane u stejné položky. Při výběru položky se **automaticky rozbalí všichni její předci**.
Pokud id v hashi neexistuje (smazáno), zobraz prázdný detail.
**Před každým přepnutím trasy** se musí okamžitě uložit rozepsaný detail (`pendingFlush`), aby se při rychlém přepnutí nic neztratilo.
 
### 6.3 Responzivita (karta Revize)
- **Šířka ≥ 800 px** (PC, iPad, iPhone na šířku): vlevo **stále viditelný strom** (šířka `clamp(290px, 32vw, 400px)`, pravý okraj čárou), vpravo **detail vybrané položky**. Obě části se rolují samostatně. Bez výběru je vpravo text „Vyber položku ve stromu vlevo.“ + „Nebo přidej novou budovu tlačítkem „+ Budova“ nahoře.“
- **Úzká obrazovka** (telefon na výšku): zobrazí se **buď strom, nebo detail**. V detailu je nahoře tlačítko „‹ Strom“ (třída `only-narrow`, na širokém rozložení skryté).
- Detail má `max-width: 760px`, vystředěný.
 
## 7. Vzhled
 
### 7.1 Barevné proměnné (CSS custom properties)
 
| proměnná | světlý | tmavý |
|---|---|---|
| `--bg` | `#f2f2f7` | `#000` |
| `--card` | `#ffffff` | `#1c1c1e` |
| `--text` | `#111` | `#f2f2f7` |
| `--muted` | `#6b6b73` | `#9a9aa2` |
| `--line` | `#e0e0e6` | `#2c2c2e` |
| `--accent` | `#0a84ff` | `#3b9bff` |
| `--danger` | `#ff3b30` | (stejná) |
| `--c-building` | `#0a6fe0` | `#5fb0ff` |
| `--c-board` | `#d9730d` | `#ffa94d` |
| `--c-circuit` | `#178a3e` | `#4cd27a` |
 
`--radius: 12px`. Písmo: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`, 16px/1.4.
 
**Tři režimy:** *Auto* (podle `prefers-color-scheme`), *Světlý*, *Tmavý*. Implementace: `:root:not([data-theme="light"])` uvnitř `@media (prefers-color-scheme: dark)` + `:root[data-theme="dark"]`. Nastavuj i `color-scheme`. Při změně režimu nebo systémové změny překresli plátno kreslení.
 
### 7.2 Důležité CSS pravidlo
**Úplně nahoře uveď `[hidden] { display: none !important; }`**. Bez něj `hidden` neplatí na prvcích, které mají vlastní `display` (tato chyba se už vyskytla: u budovy se zobrazovalo pole „Typ“).
 
### 7.3 Prvky
- Tlačítka `.btn`: zaoblená (10px), min. výška 40px (`.small` 34px), `.primary` plné v barvě akcentu, `.danger` červený text, `.icon-only` čtvercové.
- Karty/panely: pozadí `--card`, zaoblení, vnitřní okraj 14px.
- Vstupy: pozadí `--bg`, 1px okraj `--line`, zaoblení 10px, padding 10×12, písmo dědí (min. 16px, aby iOS nepřibližoval).
- **Segmentované přepínače** (`.seg`): skupina radio inputů (vizuálně skrytých, ale fokusovatelných) s popisky. Aktivní = plné pozadí akcentu a bílý text. **Selektor stylu cílí na `.seg label > span`** (ne na každý `span`, protože ikona uvnitř je také `span` a rozbilo by se to).
- **Ikony typů** (`.tico`): zaoblený čtverec 36×36 px, padding 5px, barva `currentColor`, pozadí `color-mix(in srgb, currentColor 14%, transparent)`; budova modrá, rozvaděč oranžová, obvod zelená (`--c-*`).
- Strom: seznam `ul.tree` v kartě; vnořené úrovně odsazené 14px s levou čárou 2px `--line`; vybraný řádek má pozadí `color-mix(in srgb, var(--accent) 16%, var(--card))` a levý proužek akcentu.
 
## 8. Ikony (inline SVG, `viewBox 0 0 24 24`, `fill=none`, `stroke=currentColor`, `stroke-width=1.8`, round cap/join)
 
Vytvoř funkci `icon(name, cls)` vracející `<span class="ic …" aria-hidden="true">` s SVG. Ikony typů **nesmí být emoji** a musí být nezaměnitelné:
 
```js
const S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">';
const ICONS = {
  building: S+'<path d="M4 21V8l8-5 8 5v13"/><path d="M2.5 21h19"/><path d="M9.5 21v-5.5h5V21"/><path d="M9 10.5h.01M15 10.5h.01"/></svg>',
  board:    S+'<rect x="3.5" y="2.5" width="17" height="19" rx="2"/><rect x="6.5" y="5.5" width="3" height="5" rx=".6"/><rect x="10.5" y="5.5" width="3" height="5" rx=".6"/><rect x="14.5" y="5.5" width="3" height="5" rx=".6"/><rect x="6.5" y="13.5" width="3" height="5" rx=".6"/><rect x="10.5" y="13.5" width="3" height="5" rx=".6"/><rect x="14.5" y="13.5" width="3" height="5" rx=".6"/></svg>',
  circuit:  S+'<path d="M2 15h4"/><circle cx="7.3" cy="15" r="1.4"/><path d="M8.2 13.8l8-8"/><circle cx="17" cy="15" r="1.4"/><path d="M18.4 15H22"/><path d="M16.6 4.4l2.4 2.4"/></svg>',
  outlet:   S+'<rect x="3" y="3" width="18" height="18" rx="4.5"/><circle cx="12" cy="12" r="5.5"/><path d="M9.6 10.6v2.8M14.4 10.6v2.8"/></svg>',
  flash:    S+'<path d="M13.5 2.5l-8 11h6l-1 8 8-11h-6z"/></svg>',
  gear:     S+'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
  camera:   S+'<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/></svg>',
  image:    S+'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>',
  trash:    S+'<path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
  sun:      S+'<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
  moon:     S+'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  auto:     S+'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/></svg>',
  pen:      S+'<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/></svg>',
  eraser:   S+'<path d="M9 20h11"/><path d="M5.5 15.5l8.6-8.6a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8L11.5 20H8z"/><path d="M10 11.5l5 5"/></svg>',
  move:     S+'<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>',
  undo:     S+'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
  redo:     S+'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/></svg>',
  fit:      S+'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
};
```
 
## 9. Karta 1 – Revize (strom + detail)
 
### 9.1 Strom (levá část)
Každý řádek: **šipka** ▸/▾ (skrytá, pokud nemá potomky), **ikona typu**, **název** (tučně, jedna řádka s ořezem `…`), pod ním **souhrn** (šedě, malé), vpravo **odznak s počtem fotek** (ikona fotoaparátu + číslo, jen pokud > 0) a tlačítko **„+“** (jen u typů, které smí mít potomky; `aria-label="Přidat do: <název>"`).
Klepnutí na řádek vybere položku (`go(id)`). Rozbalení se pamatuje v `localStorage['expanded']`.
Po „+“ ve stromu: na širokém rozložení se nová položka rovnou otevře, na úzkém se jen překreslí strom.
Prázdný stav: velká ikona budovy + „Zatím tu nic není.“ + „Začni přidáním budovy, potom do ní vložíš rozvaděče a obvody.“
 
**Souhrn pod názvem:**
- Obvod s `device`: u jističe (`mcb`) `charakteristika+proud` (např. `B16`; jen proud → `16 A`; jen charakteristika → `B`); u jističe-chrániče `RCBO <typ> <proud> A` (např. `RCBO A 20 A`); k tomu ` · <kabel>`; části spojené ` · `. Příklad: `B16 · CYKY 3×2,5`.
- Jinak první řádek popisu.
 
### 9.2 Detail položky (pravá část)
Shora dolů:
1. Tlačítko „‹ Strom“ (jen úzké rozložení) a drobečková navigace „Strom › Budova › Rozvaděč“ (odkazy).
2. Hlavička: ikona typu + název typu („Budova“ / „Rozvaděč“ / „Obvod“).
3. Panel **Název** (textové pole).
4. **Jen u obvodu** – panel **„Ochranný prvek“**:
   - Segmentovaný přepínač **„Jistič“ / „Jistič-chránič“** (výchozí Jistič).
   - Mřížka 2 sloupce:
     - **Výrobce** (celá šířka; `<input list>` s datalistem ze seznamu Výrobci, lze psát i jinou hodnotu)
     - **Charakteristika** (pouze u Jističe; `<select>` s volbou „—“ a položkami ze seznamu Charakteristiky; pokud uložená hodnota v seznamu už není, zachová se jako další `<option>`)
     - **Typ** (pouze u Jističe-chrániče; `<input list>` ze seznamu Typy chrániče, placeholder „např. A“)
     - **Jmenovitý proud [A]** (`<input list>` ze seznamu Jmenovité proudy, `inputmode="decimal"`)
     - **Kabel** (celá šířka, placeholder „např. CYKY 3×2,5“)
   - Přepnutí druhu **jen skrývá/ukazuje** pole Charakteristika/Typ; hodnoty obou se v datech zachovají.
5. **Jen u obvodu** – panel **„Naměřené hodnoty“**: **Riso [MΩ]** a **Rpe [Ω]** (dva sloupce, `inputmode="decimal"`, hodnoty jsou volný text, např. „0,32“).
6. Panel **Popis** (`textarea`, placeholder „Popis, poznámky, zjištěné nedostatky…“) a pod ním malý stavový text „Uloženo ✓“ (zobrazí se 1,2 s po uložení).
7. **Jen u budovy a rozvaděče** – sekce **„Obsah“** s tlačítkem „+ Přidat“ a seznamem podřízených položek (klepnutím se otevřou); prázdné: „Zatím nic nepřidáno.“
8. Sekce **„Fotografie (N)“**: tlačítka **„Vyfotit“** (primární, otevře `#fileCamera`) a **„Z galerie“** (`#fileGallery`), stavový text („Ukládám N fot…“), mřížka náhledů (čtverce, `object-fit: cover`, popisek přes spodní okraj). Klepnutí otevře prohlížeč.
9. Dole červené tlačítko **„Smazat tuto položku“**: `confirm` s textem `Smazat „<název>“ včetně N podřízených položek a všech jejich fotografií? Nelze vrátit.` Smaže uzel **kaskádově** (všechny potomky i jejich fotky v jedné transakci) a přejde na rodiče.
 
**Automatické ukládání:** všechna pole ukládají s **debouncem 400 ms**; při změně trasy se čekající uložení provede okamžitě. Po uložení se překreslí strom (aby se změna názvu/souhrnu projevila hned). **Při mazání položky zruš čekající timer**, aby se smazaná položka znovu neuložila.
 
### 9.3 Fotky
- Výběr souboru → každý snímek se **zmenší na max. 1600 px delší strany** přes `<canvas>` a uloží jako **JPEG kvalita 0,82** (`toBlob`) do `photos` jako `Blob`.
- Při první fotce zavolej `navigator.storage.persist()` (bez čekání, chyby ignoruj).
- Chyby zpracování jedné fotky nesmí zastavit ostatní; na konci zobraz „Nepodařilo se uložit: N“.
- Náhledy vytvářej přes `URL.createObjectURL` a **vždy je uvolňuj** (`revokeObjectURL`) při překreslení, změně trasy a zavření prohlížeče.
- **Prohlížeč fotek** (celoobrazovkový `<dialog>`): počítadlo „i / n“, šipky ‹ ›, **popisek editovatelný** (uloží se při přepnutí/zavření), tlačítko Smazat (s `confirm`), zavření i klávesou Esc (uloží popisek).
 
## 10. Karta 2 – Kreslení (blesk) – `draw.js`
 
Objekt `Draw` s metodami `build(container)`, `show()`, `load(record)`, `data()`, `mergeFrom(record)`, `redraw()`.
 
**Panel nástrojů** (zalamuje se):
- Nástroje: **Pero**, **Guma** (maže *celé čáry*, kterých se dotkne, ne po pixelech), **Posun plátna**.
- **Barvy** (kulatá tlačítka): černá/bílá podle vzhledu (klíč `ink`, kreslí barvou `color` plátna), hnědá `#b0702d`, modrá `#2f7fff`, zelená `#2fa84f`, červená `#e5322d`.
- **Tloušťky:** 2, 4, 8 (tlačítka s tečkou odpovídající velikosti).
- **Akce:** Zpět, Znovu, Zobrazit celý náčrt (fit), Smazat celý náčrt (s `confirm`; jde vrátit tlačítkem Zpět).
- Všechna tlačítka mají `aria-label` a `title`; vybrané `aria-pressed="true"`; nedostupná (`disabled`) – Zpět/Znovu/Fit/Smazat, když nemají co dělat.
- Volba barvy nebo tloušťky při aktivní gumě/posunu automaticky přepne na pero. Volba nástroje, barvy a tloušťky se pamatuje (`localStorage['drawPrefs']`).
 
**Plátno:**
- Neomezené plátno se „světovými“ souřadnicemi a pohledem `{s (měřítko), x, y}`; měřítko omezeno na 0,1–8.
- Podpora **HiDPI** (`devicePixelRatio`), `ResizeObserver` na kontejner, vykreslování přes `requestAnimationFrame`.
- Pozadí: **jemná tečková mřížka** v barvě `--line` (rozestup 40 světových jednotek; při malém přiblížení se rozestup násobí ×5, aby mřížka nezhoustla).
- Čáry vyhlazuj **kvadratickými křivkami** přes středy sousedních bodů; `lineCap/lineJoin = round`; jeden bod = kolečko.
- Nápověda uprostřed prázdného plátna: „Kresli myší, prstem nebo perem.“ + „Dva prsty = posun a přiblížení (na PC kolečko myši a pravé tlačítko).“
 
**Vstup (Pointer Events, `touch-action: none` na plátně, `setPointerCapture`):**
- Jeden ukazatel = podle nástroje kreslí / maže / posouvá. Bod ukládej jen když se posunul aspoň ~0,6 px na obrazovce; souřadnice zaokrouhli na 1 desetinu; využij `getCoalescedEvents()`.
- **Dva prsty = posun + přiblížení** (pinch kolem středu mezi prsty). Přechod na dva prsty **zruší rozkreslenou čáru** (nesmí vzniknout stopa) a zbylý prst po gestu už nekreslí.
- Myš: **kolečko = přiblížení** kolem kurzoru (`passive: false`, `preventDefault`), **pravé/prostřední tlačítko = posun**; zablokuj `contextmenu` a `gesturestart`.
- Guma: poloměr 14 px na obrazovce (děleno měřítkem), test vzdálenosti bodu od úseček čáry (+ polovina tloušťky). Jedno tažení gumou = **jeden krok historie**.
- Historie: zásobníky Zpět/Znovu (neměnné snímky pole `strokes`), max. 100 kroků; nový krok vyprázdní Znovu.
- **Ukládání:** záznam `drawings/main` s debouncem 600 ms, plus okamžitě při `visibilitychange` (skrytí) a `pagehide`.
- Při prvním zobrazení karty s existujícím náčrtem proveď **fit**. `show()` musí znovu změřit plátno (bylo skryté).
 
## 11. Karta 3 – Nastavení (ozubené kolo)
 
1. **Panel „Vzhled“:** segmentovaný přepínač s ikonami: **Auto / Světlý / Tmavý** + poznámka „Auto se řídí nastavením zařízení.“ Uloží se do `localStorage['theme']` a aplikuje se okamžitě. **Přepínač vzhledu už není v horní liště.**
2. Úvodní text: „Seznamy voleb. Změna seznamu nemění hodnoty, které už jsou zadané u obvodů.“
3. Čtyři **editovatelné seznamy** (každý vlastní panel s nadpisem, nápovědou, řádky, formulářem pro přidání a tlačítkem „Výchozí“):
 
| klíč | nadpis | řazení | výchozí hodnoty |
|---|---|---|---|
| `manufacturers` | Výrobci | abecedně (Intl.Collator cs) | ABB, Eaton, Hager, Legrand, OEZ, Schneider Electric, Siemens |
| `characteristics` | Charakteristiky jističů | **pořadí zadání** | B, C, D |
| `rated` | Jmenovité proudy [A] | numericky (čárka = tečka) | 6, 10, 13, 16, 20, 25, 32, 40, 50, 63 |
| `rcdTypes` | Typy chrániče | **pořadí zadání** | AC, A, F, B |
 
   Chování seznamu:
   - Každý řádek = textové pole (úprava se uloží při `change`) + červené tlačítko koše (smazání bez potvrzení).
   - Přidání: pole „Nová položka…“ + „Přidat“ (Enter funguje), po přidání zůstane focus v poli.
   - Prázdnou hodnotu odmítni („Prázdnou položku nelze uložit.“), **duplicity bez ohledu na velikost písmen** odmítni (`Položka „abb“ už v seznamu je.`).
   - Po úpravě se seznam přeřadí (dle sloupce řazení) a překreslí, pokud se změnilo pořadí.
   - „Výchozí“ (s `confirm`) obnoví výchozí hodnoty.
   - Seznamy žijí v `localStorage['lists']`; změny se hned projeví v nabídkách v detailu obvodu.
4. Patička: „RevHelper · verze 5 (datum sestavení)“.
 
## 12. Záloha a přenos mezi zařízeními
 
Dialog z tlačítka „Záloha“ (karta Revize). Úvodní text: `Položek: N, fotografií: M. Využito přibližně X MB. Součástí zálohy jsou i seznamy voleb a náčrt. Data jsou uložena jen v tomto zařízení – zálohuj je pravidelně.` (využití z `navigator.storage.estimate()`, pokud existuje).
 
**Formát souboru** (JSON, jeden soubor):
```json
{ "app":"reviznik", "version":2, "exportedAt":1234567890,
  "nodes":[…], "settings":{ manufacturers:[…], characteristics:[…], rated:[…], rcdTypes:[…] },
  "drawing":{ "strokes":[…], "updatedAt":… },
  "photos":[ {"id","nodeId","caption","createdAt","data":"data:image/jpeg;base64,…"} ] }
```
- Dvě varianty: **vše včetně fotek** (`reviznik-zaloha-RRRR-MM-DD.json`) a **jen struktura** (`reviznik-struktura-RRRR-MM-DD.json`, `photos` je prázdné pole; malý soubor pro přenos z PC do telefonu).
- Soubor sestavuj po částech do pole řetězců → `new File(parts, …)` (nedělej jeden obří řetězec). Zobraz průběh „Vytvářím soubor… i/n“.
- Tlačítko „2. Uložit / sdílet soubor“: pokud `navigator.canShare({files:[file]})`, použij `navigator.share` (ignoruj `AbortError`); jinak stáhni přes dočasný `<a download>`.
- Starší zálohy (verze 1 bez `settings`/`drawing`) se musí **dát načíst** bez chyby.
 
**Načtení souboru = SLOUČENÍ, nikdy přepsání** (`confirm`: „Načíst data ze souboru? Nové položky se přidají. U existujících položek se použije novější verze, nic se nemaže.“):
- Uzly: nové se přidají; u existujícího ID vyhrává větší `updatedAt`; jinak se ponechá místní.
- Fotky: přidají se jen ty, jejichž ID ještě neexistuje.
- Seznamy voleb: sjednocení (chybějící hodnoty se přidají, bez ohledu na velikost písmen), nic se neodebírá.
- Náčrt: nahradí se jen pokud je záloha novější (`updatedAt`).
- Výsledek vypiš: `Hotovo. Nových položek: A, aktualizovaných: B, ponechaných (místní je novější): C, nových fotografií: D.` + případně `Nových voleb v seznamech: E.` + `Náčrt byl nahrazen novějším.` Poté překresli aktuální trasu.
- Neplatný soubor: srozumitelná chyba „Soubor není záloha této aplikace.“
 
## 13. PWA a offline
 
- `manifest.webmanifest`: `name` „RevHelper“, `short_name` „RevHelper“, `lang: cs`, `start_url: "./"`, `scope: "./"`, `display: standalone`, `orientation: any`, `theme_color: #0a84ff`, `background_color: #f2f2f7`, ikony 192 a 512 (`image/png`).
- `sw.js`: **cache first je zakázané. Použij „síť má přednost, při výpadku cache“** (`fetch` → uloží kopii do cache → při chybě `caches.match`, jako poslední záchrana `index.html`). Při `install` předcachuj všech 9 souborů aplikace a zavolej `skipWaiting()`; při `activate` smaž staré cache a zavolej `clients.claim()`. Jméno cache nese verzi (`reviznik-v4`); **při každé změně souborů ji zvyš**. Zpracovávej jen `GET`.
- Registrace service workeru až po inicializaci; chyby registrace ignoruj.
- Aplikace funguje i bez signálu po prvním načtení.
 
## 14. Přístupnost a drobnosti
- Všechna ikonová tlačítka mají `aria-label`. Viditelný `:focus-visible`. Dotykové cíle ≥ 40 px.
- Zpětná vazba, stavy chyb a průběhy v `aria-live="polite"` oblastech.
- Při chybě otevření IndexedDB (např. soukromý režim Safari) zobraz „Nepodařilo se otevřít úložiště: …“ + „V Safari nesmí být zapnutý soukromý režim.“
- Žádné `alert()`; potvrzení jen `confirm()` u destruktivních akcí.
 
## 15. Známé nástrahy (už se staly, ošetři je)
1. `hidden` bez pravidla `[hidden]{display:none!important}` nefunguje na prvcích s vlastním `display`.
2. Styl `.seg span` zasáhl i ikony uvnitř tlačítek → použij `.seg label > span`.
3. Rozepsaný detail se ztratil při rychlém přepnutí karty → `pendingFlush` při každé změně trasy.
4. Po smazání položky se mohla debouncem znovu uložit → zruš timer před smazáním.
5. Dva prsty při kreslení zanechaly nechtěnou čáru → při druhém prstu zruš rozpracovaný tah.
6. Verze DB 2 musí **zachovat data z verze 1** (vytvářej jen chybějící stores).
7. Úložiště je vázané na **adresu (origin)** – na jiné doméně bude aplikace prázdná; proto je záloha důležitá (zmiň v nápovědě v dialogu zálohy).
 
## 16. Testování (povinné před odevzdáním)
Spusť `node --check` na všech `.js`. Pokud máš k dispozici prohlížeč (Playwright + Chromium), ověř automatizovaným testem tyto scénáře **na širokém (1280×800) i úzkém (390×844) rozložení**, ve **světlém i tmavém režimu**, bez chyb v konzoli:
- Vytvoř Budova → Rozvaděč → Obvod; vyplň jistič (ABB, B, 16, „CYKY 3×2,5“, Riso 250, Rpe 0,32); souhrn ve stromu = `B16 · CYKY 3×2,5`; po reloadu hodnoty zůstanou.
- Přepni na Jistič-chránič: pole Charakteristika se skryje, Typ se objeví; souhrn `RCBO A 20 A · …`.
- Přidej fotku (3000×2000 → uložená max. 1600 px), popisek, odznak s počtem ve stromu, smazání fotky.
- Kreslení: tahy pérem, guma smaže čáru, Zpět/Znovu, pinch dvěma prsty nevytvoří čáru, náčrt přežije reload.
- Nastavení: přepínač vzhledu (Auto odstraní `data-theme`), přidání/přejmenování/smazání položky seznamu, odmítnutí duplicity, řazení proudů numericky, nové hodnoty v nabídkách u obvodu, seznamy přežijí reload.
- Záloha → stažení souboru → načtení do **čistého profilu** (nové položky, seznamy a náčrt přeneseny); opakované načtení staré struktury **nepřepíše** novější místní popisy.
- Úzké rozložení: strom ↔ detail přes „‹ Strom“; široké: strom stále viditelný.
- Vizuální kontrola screenshoty (ikony typů rozlišitelné, přepínač vzhledu v pořádku, spodní lišta se třemi ikonami).
 
Jasně uveď, co jsi **nemohl ověřit** (zejména fotoaparát, sdílení souboru a chování na skutečném iPhonu).
 
## 17. Výstup
1. Všech 9 souborů v jedné složce, zabalených také do `reviznik-pwa.zip`.
2. Stručný návod (max. 10 řádků): nahrání do podsložky webu přes FTP, přidání na plochu iPhonu (Safari → Sdílet → Přidat na plochu), a upozornění, že data jsou jen v zařízení a je třeba zálohovat.
3. Seznam toho, co bylo otestováno a co ne.

---

## 18. Změny po prvním vydání (verze 6), mají přednost před textem výše

- Karta 2 se jmenuje **Hromosvod** (ne Kreslení). Obsahuje přepínač Náčrt / Svody. Nadpis horní lišty „Hromosvod“, `aria-label` záložky „Hromosvod“, hash `#/hromosvod`.
- Náčrt: nástroje Pero (volně), **Úsečka**, Guma, Posun; úsečka se přichytává ke koncům čar a po 45°.
- **Seznam svodů**: pořadové číslo a zemní odpor [Ω], záznam `drawings/svody`, součást zálohy (klíč `svody`).
- Výrobce, Typ chrániče a Jmenovitý proud: vlastní rozbalovací seznam (tlačítko ▾) místo `<datalist>`.
- Fotky: **původní rozlišení bez zmenšení** (kap. 9.3 už neplatí), plus malý náhled pro mřížku.

- **Zakázky (verze 18):** první karta **Zakázky** (`#/zakazky`). Zakázka má zákazníka, adresu, IČO, číslo zakázky a druh revize (elektroinstalace, hromosvod nebo obojí). Až po výběru zakázky se do karty Elektroinstalace načte její strom a do karty Hromosvod její budovy. Karta Hromosvod má výběr budovy a tlačítko „+ Budova“; náčrt a svody se ukládají zvlášť pro každou budovu. Záloha má verzi 3 (klíče `jobs`, `drawings`), starší zálohy a data se při načtení převedou do zakázky „Původní data“. IndexedDB má verzi 3 (nový store `jobs`).
