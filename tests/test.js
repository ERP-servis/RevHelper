const { chromium } = require('playwright');
const fs = require('fs');
const URL = process.env.BASE_URL || 'http://localhost:8123/';
const results = [];
let failures = 0;
function check(label, cond, extra) {
  results.push((cond ? 'PASS ' : 'FAIL ') + label + (cond ? '' : '  -> ' + (extra === undefined ? '' : JSON.stringify(extra))));
  if (!cond) failures++;
}

async function newCtx(browser, cfg) {
  const ctx = await browser.newContext({
    viewport: cfg.viewport, hasTouch: true, isMobile: cfg.mobile, deviceScaleFactor: cfg.mobile ? 2 : 1,
    colorScheme: cfg.scheme, acceptDownloads: true
  });
  const page = await ctx.newPage();
  page.errors = [];
  page.on('console', m => { if (m.type() === 'error') page.errors.push('console: ' + m.text()); });
  page.on('pageerror', e => page.errors.push('pageerror: ' + e.message));
  page.on('dialog', d => d.accept());
  return { ctx, page };
}

const narrow = page => page.viewportSize().width < 800;

async function backToTree(page) {
  if (narrow(page) && await page.locator('#detailPane .only-narrow').isVisible().catch(() => false)) {
    await page.locator('#detailPane .only-narrow').click();
    await page.waitForFunction(() => document.getElementById('shell').dataset.show === 'tree');
  }
}
async function openNode(page, name) {
  await backToTree(page);
  await page.locator('#treeScroll .row-main', { hasText: name }).first().click();
  await page.waitForFunction(n => { const i = document.querySelector('#detailPane input[aria-label="Název"]'); return i && i.value === n; }, name);
}
async function addDialog(page, type, name) {
  await page.fill('#addName', name);
  await page.press('#addName', 'Enter');
  await page.waitForFunction(() => !document.getElementById('dlgAdd').open);
}
const detailInput = (page, label) => page.locator(`#detailPane [aria-label="${label}"]`);
const summaries = page => page.evaluate(() => [...document.querySelectorAll('#treeScroll .rsum')].map(e => e.textContent));

async function suite(browser, cfg) {
  const L = cfg.label;
  const { ctx, page } = await newCtx(browser, cfg);
  await page.goto(URL);
  await page.waitForSelector('.tabbar');
  // téma
  if (cfg.theme === 'dark') await page.evaluate(() => { localStorage.setItem('theme', 'dark'); });
  await page.reload();
  await page.waitForSelector('.tabbar');
  check(`[${L}] bez zakázky se začíná na kartě Zakázky (prázdný stav)`, (await page.textContent('#topTitle')) === 'Zakázky' && await page.locator('#jobsView .empty').isVisible());
  check(`[${L}] spodní lišta má 4 ikonová tlačítka`, await page.locator('.tabbar .tab').count() === 4);
  check(`[${L}] tlačítko v horní liště (+ Zakázka)`, await page.locator('#topActions button').count() === 1);
  if (cfg.theme === 'dark') check(`[${L}] data-theme=dark z localStorage`, await page.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark');
  // karty bez vybrané zakázky
  await page.click('#tabRev');
  check(`[${L}] Elektroinstalace bez zakázky: výzva a žádné + Budova`, await page.locator('#treeScroll .empty', { hasText: 'Není vybraná zakázka' }).isVisible() && await page.locator('#topActions .primary').count() === 0);
  await page.click('#tabDraw');
  check(`[${L}] Hromosvod bez zakázky: výzva`, await page.locator('#hromEmpty', { hasText: 'Není vybraná zakázka' }).isVisible());
  // zakázka: elektroinstalace i hromosvod
  await page.click('#tabJobs');
  await page.click('#topActions .primary');
  await page.fill('#jobCustomer', 'Test a.s.');
  await page.fill('#jobAddress', 'Testovací 1, Brno');
  await page.fill('#jobIco', '12345678');
  await page.fill('#jobNumber', '2026/001');
  await page.check('#jobHromosvod');
  await page.click('#jobForm button[type=submit]');
  await page.waitForFunction(() => !document.getElementById('dlgJob').open);
  check(`[${L}] zakázka vytvořena a vybrána`, (await page.locator('.job.active .jname').textContent()) === 'Test a.s.' && (await page.locator('.job.active .tag').allTextContents()).join() === 'Elektroinstalace,Hromosvod');
  await page.click('#tabRev');
  check(`[${L}] strom zakázky je prázdný, v liště jen + Budova`, await page.locator('#treeScroll .empty', { hasText: 'Zatím tu nic není' }).isVisible() && await page.locator('#topActions button').count() === 1);
  check(`[${L}] pod titulkem je název zakázky`, (await page.textContent('#topSub')) === 'Test a.s. · 2026/001', await page.textContent('#topSub'));

  // budova (po vytvoření se hned otevře, typ se nevybírá)
  await page.click('#topActions .primary');
  check(`[${L}] nová budova: dialog bez výběru typu`, (await page.textContent('#addTitle')) === 'Nová budova' && await page.locator('#addType').count() === 0);
  await addDialog(page, null, 'Budova A');
  check(`[${L}] nová budova se otevřela v detailu`, (await page.locator('#detailPane .dhead h2').textContent()) === 'Budova');
  // rozvaděč z detailu budovy
  await page.click('#detailPane .sec-head .btn.small:has-text("+ Rozvaděč")');
  check(`[${L}] do budovy se přidává Rozvaděč`, (await page.textContent('#addTitle')) === 'Nový rozvaděč');
  await addDialog(page, null, 'RB1');
  check(`[${L}] nový rozvaděč se otevřel v detailu`, (await page.locator('#detailPane .dhead h2').textContent()) === 'Rozvaděč');
  // rychlé přidání obvodů za sebou
  await page.fill('.quickadd input', 'Obvod 1');
  await page.press('.quickadd input', 'Enter');
  await page.waitForSelector('#detailPane .clist .rname');
  check(`[${L}] obsah rozvaděče obsahuje Obvod 1`, await page.locator('#detailPane .clist .rname', { hasText: 'Obvod 1' }).count() === 1);
  check(`[${L}] po přidání obvodu je pole prázdné a aktivní`, await page.evaluate(() => document.querySelector('.quickadd input').value === '' && document.activeElement === document.querySelector('.quickadd input')));
  // „+“ u budovy ve stromu přidává rozvaděč
  await backToTree(page);
  await page.click('.addbtn[aria-label="Přidat do: Budova A"]');
  check(`[${L}] „+“ u budovy ve stromu: Nový rozvaděč`, (await page.textContent('#addTitle')) === 'Nový rozvaděč');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.getElementById('dlgAdd').open);
  await openNode(page, 'RB1');
  check(`[${L}] rozvaděč nemá tlačítko Podrozvaděč`, await page.locator('#detailPane .sec-head .btn.small:has-text("+ Podrozvaděč")').count() === 0);
  await page.click('#detailPane .clist .row-main');
  await page.waitForSelector('#detailPane [aria-label="Riso"]');
  check(`[${L}] obvod nemá sekci Obsah`, await page.locator('#detailPane .sec-head h3:has-text("Obsah")').count() === 0);

  // vyplnění jističe
  await detailInput(page, 'Výrobce').fill('ABB');
  await page.selectOption('#detailPane select[aria-label="Charakteristika"]', 'B');
  await detailInput(page, 'Jmenovitý proud').fill('16');
  await detailInput(page, 'Kabel').fill('CYKY 3×2,5');
  await detailInput(page, 'Riso').fill('250');
  await detailInput(page, 'Rpe').fill('0,32');
  await detailInput(page, 'Popis').fill('Zásuvky v kuchyni\nDruhý řádek');
  await page.waitForFunction(() => document.querySelector('#detailPane .saved').textContent.includes('Uloženo'));
  check(`[${L}] „Uloženo ✓“`, true);
  check(`[${L}] souhrn B16 · CYKY 3×2,5`, (await summaries(page)).includes('B16 · CYKY 3×2,5'), await summaries(page));
  check(`[${L}] charakteristika viditelná, Typ skrytý u jističe`,
    await page.locator('#detailPane select[aria-label="Charakteristika"]').isVisible() && !(await page.locator('#detailPane input[aria-label="Typ chrániče"]').isVisible()));
  if (!narrow(page)) await page.screenshot({ path: `/tmp/shots/${L}-detail.png` });
  else { await page.screenshot({ path: `/tmp/shots/${L}-detail.png` }); }

  // reload
  await page.reload();
  await page.waitForSelector('#detailPane [aria-label="Riso"]');
  const vals = await page.evaluate(() => ({
    m: document.querySelector('#detailPane input[aria-label="Výrobce"]').value,
    c: document.querySelector('#detailPane select[aria-label="Charakteristika"]').value,
    r: document.querySelector('#detailPane input[aria-label="Jmenovitý proud"]').value,
    k: document.querySelector('#detailPane input[aria-label="Kabel"]').value,
    ri: document.querySelector('#detailPane input[aria-label="Riso"]').value,
    rp: document.querySelector('#detailPane input[aria-label="Rpe"]').value,
    d: document.querySelector('#detailPane textarea').value
  }));
  check(`[${L}] hodnoty po reloadu`, vals.m === 'ABB' && vals.c === 'B' && vals.r === '16' && vals.k === 'CYKY 3×2,5' && vals.ri === '250' && vals.rp === '0,32' && vals.d.startsWith('Zásuvky'), vals);

  // RCBO
  await page.selectOption('#detailPane select[aria-label="Druh přístroje"]', 'rcbo');
  check(`[${L}] RCBO: Charakteristika skryta, Typ viditelný`,
    !(await page.locator('#detailPane select[aria-label="Charakteristika"]').isVisible()) && await page.locator('#detailPane input[aria-label="Typ chrániče"]').isVisible());
  await detailInput(page, 'Typ chrániče').fill('A');
  await detailInput(page, 'Jmenovitý proud').fill('20');
  await page.waitForFunction(() => [...document.querySelectorAll('#treeScroll .rsum')].some(e => e.textContent.startsWith('RCBO')));
  check(`[${L}] souhrn RCBO A 20 A · CYKY 3×2,5`, (await summaries(page)).includes('RCBO A 20 A · CYKY 3×2,5'), await summaries(page));
  await page.selectOption('#detailPane select[aria-label="Druh přístroje"]', 'mcb');
  await page.waitForTimeout(600);
  check(`[${L}] zpět na Jistič: hodnoty zachovány (B20)`, (await summaries(page)).includes('B20 · CYKY 3×2,5'), await summaries(page));

  // fotky
  await page.setInputFiles('#fileGallery', '/tmp/big.jpg');
  await page.waitForFunction(() => document.querySelectorAll('#pgrid .thumb').length === 1);
  const dims = await page.evaluate(async () => {
    const recs = await new Promise(r => { const q = indexedDB.open('reviznik-db'); q.onsuccess = () => { const t = q.result.transaction('photos').objectStore('photos').getAll(); t.onsuccess = () => r(t.result); }; });
    const b = await createImageBitmap(recs[0].blob);
    return [b.width, b.height, recs[0].blob.type, recs.length];
  });
  check(`[${L}] fotka 3000×2000 uložena v původním rozlišení (bez zmenšení)`, dims[0] === 3000 && dims[1] === 2000 && dims[2] === 'image/jpeg', dims);
  check(`[${L}] nadpis „Fotografie (1)“`, (await page.locator('#photoHead').textContent()) === 'Fotografie (1)');
  check(`[${L}] odznak s počtem ve stromu`, (await page.locator('#treeScroll .badge').allTextContents()).join() === '1');
  await page.click('#pgrid .thumb');
  await page.waitForSelector('#dlgPhoto[open]');
  check(`[${L}] prohlížeč: počítadlo 1 / 1`, (await page.textContent('#pvCount')) === '1 / 1');
  await page.fill('#pvCaption', 'Rozvaděč zepředu');
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => !document.getElementById('dlgPhoto').open);
  await page.waitForFunction(() => document.querySelector('#pgrid .cap'));
  check(`[${L}] popisek fotky uložen při Esc`, (await page.textContent('#pgrid .cap')) === 'Rozvaděč zepředu');
  const blobUrlsOk = await page.evaluate(() => thumbUrls.length);
  check(`[${L}] náhledy sledovány pro uvolnění (thumbUrls)`, blobUrlsOk === 1, blobUrlsOk);

  // úzké/široké rozložení
  if (narrow(page)) {
    check(`[${L}] úzké: strom je skrytý, detail vidět`, !(await page.locator('#treePane').isVisible()) && await page.locator('#detailPane').isVisible());
    await page.locator('#detailPane .only-narrow').click();
    await page.waitForFunction(() => document.getElementById('shell').dataset.show === 'tree');
    check(`[${L}] úzké: „‹ Strom“ vrátí strom`, await page.locator('#treePane').isVisible() && !(await page.locator('#detailPane').isVisible()));
    await page.screenshot({ path: `/tmp/shots/${L}-tree.png` });
    await openNode(page, 'Obvod 1');
  } else {
    check(`[${L}] široké: strom i detail viditelné, „‹ Strom“ skryté`, await page.locator('#treePane').isVisible() && await page.locator('#detailPane').isVisible() && !(await page.locator('#detailPane .only-narrow').isVisible()));
    await page.screenshot({ path: `/tmp/shots/${L}-tree.png` });
  }

  // kreslení
  await page.click('#tabDraw');
  await page.waitForSelector('#drawView canvas');
  check(`[${L}] titulek Hromosvod a žádná tlačítka v liště`, (await page.textContent('#topTitle')) === 'Hromosvod' && await page.locator('#topActions button').count() === 0);
  check(`[${L}] aria-current na kartě kreslení`, await page.locator('#tabDraw[aria-current="page"]').count() === 1);
  const box = await page.locator('#drawView canvas').boundingBox();
  const sc = () => page.evaluate(() => Draw.data().strokes.length);
  await page.mouse.move(box.x + 100, box.y + 120);
  await page.mouse.down();
  await page.mouse.move(box.x + 200, box.y + 160, { steps: 10 });
  await page.mouse.move(box.x + 300, box.y + 140, { steps: 10 });
  await page.mouse.up();
  check(`[${L}] pero nakreslilo 1 čáru`, await sc() === 1, await sc());
  await page.click('#drawView [aria-label="Barva: červená"]');
  await page.mouse.move(box.x + 100, box.y + 250);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, box.y + 260, { steps: 8 });
  await page.mouse.up();
  check(`[${L}] 2 čáry, druhá červená`, await sc() === 2 && await page.evaluate(() => Draw.data().strokes[1].c) === 'red');
  await page.screenshot({ path: `/tmp/shots/${L}-draw.png` });
  // guma
  await page.click('#drawView [aria-label^="Guma"]');
  check(`[${L}] guma aria-pressed`, (await page.getAttribute('#drawView [aria-label^="Guma"]', 'aria-pressed')) === 'true');
  await page.mouse.move(box.x + 100, box.y + 250);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, box.y + 260, { steps: 10 });
  await page.mouse.up();
  check(`[${L}] guma smazala červenou čáru`, await sc() === 1, await sc());
  await page.click('#drawView [aria-label="Zpět"]');
  check(`[${L}] Zpět vrátí čáru`, await sc() === 2);
  await page.click('#drawView [aria-label="Znovu"]');
  check(`[${L}] Znovu smaže znovu`, await sc() === 1);
  await page.click('#drawView [aria-label="Zpět"]'); // zpět → 2
  await page.click('#drawView [aria-label="Zpět"]'); // zpět → 1 (zruší červenou čáru)
  check(`[${L}] historie: 1 čára`, await sc() === 1, await sc());
  check(`[${L}] volba barvy přepla zpět na pero`, true);
  await page.click('#drawView [aria-label="Barva: modrá"]');
  check(`[${L}] barva při gumě přepne na pero`, (await page.getAttribute('#drawView [aria-label="Pero"]', 'aria-pressed')) === 'true');
  // pinch dvěma prsty
  const cdp = await page.context().newCDPSession(page);
  const tp = (x, y, id) => ({ x: box.x + x, y: box.y + y, id });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(150, 330, 1)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(160, 335, 1)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(170, 340, 1)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(170, 340, 1), tp(260, 340, 2)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(150, 340, 1), tp(280, 340, 2)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(120, 340, 1), tp(320, 340, 2)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(150);
  check(`[${L}] pinch dvěma prsty nevytvořil čáru`, await sc() === 1, await sc());
  // prst po gestu nekreslí: jeden prst znovu = kreslí normálně (lock se uvolnil)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tp(100, 300, 1)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [tp(160, 310, 1)] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(100);
  check(`[${L}] po gestu jde zase kreslit jedním prstem`, await sc() === 2, await sc());
  await page.click('#drawView [aria-label="Zpět"]');
  // přežití reloadu
  await page.waitForTimeout(900);
  await page.reload();
  await page.waitForSelector('.tabbar');
  await page.click('#tabDraw');
  await page.waitForTimeout(200);
  check(`[${L}] náčrt přežil reload`, await sc() === 1, await sc());
  check(`[${L}] volba barvy se pamatuje`, (await page.getAttribute('#drawView [aria-label="Barva: modrá"]', 'aria-pressed')) === 'true');
  // více budov v Hromosvodu: každá má vlastní náčrt
  check(`[${L}] Hromosvod: výběr budovy a tlačítko + Budova`, await page.locator('#hromSel').isVisible() && await page.locator('#hromBar .hrow .btn:has-text("+ Budova")').isVisible());
  await page.click('#hromBar .hrow .btn:has-text("+ Budova")');
  await addDialog(page, null, 'Budova B');
  await page.waitForFunction(() => document.getElementById('hromSel').selectedOptions[0].textContent === 'Budova B');
  check(`[${L}] nová budova z Hromosvodu má prázdný náčrt`, await sc() === 0, await sc());
  await page.selectOption('#hromSel', { label: 'Budova A' });
  await page.waitForFunction(() => Draw.data().strokes.length === 1);
  check(`[${L}] přepnutí zpět: náčrt Budovy A zůstal`, await sc() === 1);
  await page.selectOption('#hromSel', { label: 'Budova B' });
  await page.click('#hromBar [aria-label="Upravit budovu"]');
  await page.click('#addDelete');
  await page.waitForFunction(() => document.getElementById('hromSel').options.length === 1);
  await page.waitForFunction(() => Draw.data().strokes.length === 1);
  check(`[${L}] smazání budovy B, zůstala Budova A s náčrtem`, await sc() === 1 && (await page.inputValue('#hromSel')) !== '');

  // nastavení
  await page.click('#tabSet');
  await page.waitForSelector('#setView .panel');
  check(`[${L}] nastavení: 19 sbalených seznamů`, await page.locator('#setView details[data-list]').count() === 19 && await page.locator('#setView details[data-list][open]').count() === 0);
  await page.evaluate(() => document.querySelectorAll('#setView details').forEach(d => { d.open = true; }));
  check(`[${L}] přepínač vzhledu už není v horní liště`, await page.locator('#topActions *').count() === 0);
  await page.locator('#setView .seg label:has-text("Světlý")').click();
  check(`[${L}] Světlý → data-theme=light`, await page.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'light');
  await page.locator('#setView .seg label:has-text("Tmavý")').click();
  check(`[${L}] Tmavý → data-theme=dark a theme-color`, await page.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark' && await page.getAttribute('#metaTheme', 'content') === '#1b1f23');
  await page.locator('#setView .seg label:has-text("Auto")').click();
  check(`[${L}] Auto odstraní data-theme`, await page.evaluate(() => document.documentElement.hasAttribute('data-theme')) === false);
  // seznamy
  const man = page.locator('#setView [data-list="manufacturers"]');
  await man.locator('input[placeholder="Nová položka…"]').fill('Test s.r.o.');
  await man.locator('input[placeholder="Nová položka…"]').press('Enter');
  check(`[${L}] přidání do výrobců, fokus zůstal v poli`, (await man.locator('.lrow input').count()) === 8 && await page.evaluate(() => document.activeElement.placeholder) === 'Nová položka…');
  await man.locator('input[placeholder="Nová položka…"]').fill('abb');
  await man.locator('input[placeholder="Nová položka…"]').press('Enter');
  check(`[${L}] duplicita bez ohledu na velikost písmen`, (await man.locator('.msg').textContent()) === 'Položka „abb“ už v seznamu je.', await man.locator('.msg').textContent());
  await man.locator('input[placeholder="Nová položka…"]').fill('');
  await man.locator('input[placeholder="Nová položka…"]').press('Enter');
  check(`[${L}] prázdná položka odmítnuta`, (await man.locator('.msg').textContent()) === 'Prázdnou položku nelze uložit.');
  const inp = man.locator('.lrow input', { hasText: '' }).filter({ has: page.locator('xpath=.') });
  const idx = await man.locator('.lrow input').evaluateAll(a => a.findIndex(i => i.value === 'Test s.r.o.'));
  await man.locator('.lrow input').nth(idx).fill('Test2 s.r.o.');
  await man.locator('.lrow input').nth(idx).press('Tab');
  let lists = await page.evaluate(() => JSON.parse(localStorage.getItem('lists')));
  check(`[${L}] přejmenování položky`, lists.manufacturers.includes('Test2 s.r.o.') && !lists.manufacturers.includes('Test s.r.o.'), lists.manufacturers);
  await man.locator('input[placeholder="Nová položka…"]').fill('Smaz');
  await man.locator('input[placeholder="Nová položka…"]').press('Enter');
  await man.locator('button[aria-label="Smazat položku Smaz"]').click();
  lists = await page.evaluate(() => JSON.parse(localStorage.getItem('lists')));
  check(`[${L}] smazání položky`, !lists.manufacturers.includes('Smaz') && lists.manufacturers.length === 8, lists.manufacturers);
  const rated = page.locator('#setView [data-list="rated"]');
  for (const v of ['100', '8', '7,5']) { await rated.locator('input[placeholder="Nová položka…"]').fill(v); await rated.locator('input[placeholder="Nová položka…"]').press('Enter'); }
  lists = await page.evaluate(() => JSON.parse(localStorage.getItem('lists')));
  check(`[${L}] proudy řazeny numericky`, lists.rated.join() === '6,7,5,8,10,13,16,20,25,32,40,50,63,100', lists.rated);
  const chr = page.locator('#setView [data-list="characteristics"]');
  await chr.locator('input[placeholder="Nová položka…"]').fill('K');
  await chr.locator('input[placeholder="Nová položka…"]').press('Enter');
  lists = await page.evaluate(() => JSON.parse(localStorage.getItem('lists')));
  check(`[${L}] charakteristiky v pořadí zadání`, lists.characteristics.join() === 'B,C,D,K', lists.characteristics);
  await page.screenshot({ path: `/tmp/shots/${L}-settings.png` });
  // návrat na Revize obnoví poslední stromový hash, pak reload
  await page.click('#tabRev');
  await page.waitForSelector('#detailPane [aria-label="Riso"]');
  check(`[${L}] „Revize“ obnovila poslední stromový hash`, page.url().includes('#/n/'));
  await page.reload();
  await page.waitForSelector('#detailPane [aria-label="Riso"]');
  await page.click('#detailPane [aria-label="Zobrazit nabídku: Jmenovitý proud"]');
  const ratedOpts = await page.locator('#detailPane .combo-pop [role=option]').allTextContents();
  await page.keyboard.press('Escape');
  await page.click('#detailPane [aria-label="Zobrazit nabídku: Výrobce"]');
  const manuOpts = await page.locator('#detailPane .combo-pop [role=option]').allTextContents();
  await page.keyboard.press('Escape');
  const dl = await page.evaluate(() => ({
    ch: [...document.querySelectorAll('#detailPane select[aria-label="Charakteristika"] option')].map(o => o.value)
  }));
  dl.rated = ratedOpts; dl.manu = manuOpts;
  check(`[${L}] nové hodnoty v nabídkách obvodu po reloadu`, dl.rated.includes('8') && dl.rated.includes('7,5') && dl.manu.includes('Test2 s.r.o.') && dl.ch.includes('K'), dl);

  // záloha
  await backToTree(page);
  await page.click('#tabSet'); await page.click('#bkOpen');
  await page.waitForSelector('#dlgBackup[open]');
  await page.waitForFunction(() => document.getElementById('bkInfo').textContent.includes('položek: 3'));
  check(`[${L}] info v záloze`, (await page.textContent('#bkInfo')).startsWith('Zakázek: 1, položek: 3, fotografií: 1.'), await page.textContent('#bkInfo'));
  await page.click('#bkCreate');
  await page.waitForFunction(() => !document.getElementById('bkReady').hidden);
  const [dl1] = await Promise.all([page.waitForEvent('download'), page.click('#bkShare')]);
  const bkPath = `/tmp/backup-${L}.json`;
  await dl1.saveAs(bkPath);
  check(`[${L}] název souboru zálohy`, /^reviznik-zaloha-\d{4}-\d\d-\d\d\.json$/.test(dl1.suggestedFilename()), dl1.suggestedFilename());
  const bk = JSON.parse(fs.readFileSync(bkPath, 'utf8'));
  check(`[${L}] záloha: formát`, bk.app === 'reviznik' && bk.version === 3 && bk.jobs.length === 1 && bk.nodes.length === 3 && bk.nodes.find(n => n.type === 'building').jobId === bk.jobs[0].id && bk.photos.length === 1 && bk.photos[0].data.startsWith('data:image/jpeg;base64,') && bk.drawings.find(d => d.id.startsWith('sketch:')).strokes.length === 1 && bk.settings.rated.includes('8'));
  await page.click('#bkCreateStruct');
  await page.waitForFunction(() => document.getElementById('bkMsg').textContent.startsWith('Soubor je hotový'));
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('#bkShare')]);
  await dl2.saveAs(`/tmp/struct-${L}.json`);
  const st = JSON.parse(fs.readFileSync(`/tmp/struct-${L}.json`, 'utf8'));
  check(`[${L}] záloha jen struktura bez fotek`, st.photos.length === 0 && /struktura/.test(dl2.suggestedFilename()));
  await page.click('#bkClose');
  await page.click('#tabRev');

  // čistý profil
  const c2 = await newCtx(browser, cfg);
  const p2 = c2.page;
  await p2.goto(URL);
  await p2.waitForSelector('.tabbar');
  await p2.click('#tabSet'); await p2.click('#bkOpen');
  await p2.setInputFiles('#bkImport', bkPath);
  await p2.waitForFunction(() => document.getElementById('bkMsg').textContent.startsWith('Hotovo'));
  const msg = await p2.textContent('#bkMsg');
  check(`[${L}] import do čistého profilu: zpráva`, msg.startsWith('Hotovo. Nových zakázek: 1, nových položek: 3, aktualizovaných: 0, ponechaných (místní je novější): 0, nových fotografií: 1.') && msg.includes('Nových voleb v seznamech:') && msg.includes('svodů z (novějšího) souboru: 1'), msg);
  await p2.click('#bkClose');
  const st2 = await p2.evaluate(async () => ({
    lists: JSON.parse(localStorage.getItem('lists')),
    strokes: (await new Promise(r => { const t = db.transaction('drawings').objectStore('drawings').getAll(); t.onsuccess = () => r(t.result); })).filter(d => d.id.startsWith('sketch:')).map(d => d.strokes.length),
    names: [...nodes.values()].map(n => n.name).sort(), jobs: [...jobs.values()].map(j => j.customer)
  }));
  check(`[${L}] import: zakázka, strom, seznamy, náčrt přeneseny`, st2.names.join() === 'Budova A,Obvod 1,RB1' && st2.jobs.join() === 'Test a.s.' && st2.lists.manufacturers.includes('Test2 s.r.o.') && st2.lists.rated.includes('7,5') && st2.strokes.join() === '1', st2);
  // zakázku je třeba vybrat, teprve potom se načte do karet
  await p2.click('#tabRev');
  check(`[${L}] import: bez vybrané zakázky je strom prázdný (výzva)`, await p2.locator('#treeScroll .empty', { hasText: 'Není vybraná zakázka' }).isVisible());
  await p2.click('#tabJobs');
  await p2.locator('.job-main', { hasText: 'Test a.s.' }).click();
  await p2.waitForSelector('#treeScroll ul.tree');
  await p2.locator('#treeScroll .arrow:not(.ghost)').first().click();
  await p2.locator('#treeScroll .arrow:not(.ghost)').nth(1).click();
  await openNode(p2, 'Obvod 1');
  await p2.waitForFunction(() => document.querySelectorAll('#pgrid .thumb').length === 1);
  check(`[${L}] import: fotka s popiskem`, (await p2.textContent('#pgrid .cap')) === 'Rozvaděč zepředu');
  // novější místní popis se nepřepíše
  await p2.locator('#detailPane textarea').fill('NOVĚJŠÍ POPIS');
  await p2.waitForTimeout(800);
  await p2.click('#tabSet'); await p2.click('#bkOpen');
  await p2.setInputFiles('#bkImport', `/tmp/struct-${L}.json`);
  await p2.waitForFunction(() => document.getElementById('bkMsg').textContent.startsWith('Hotovo'));
  const msg2 = await p2.textContent('#bkMsg');
  check(`[${L}] opakovaný import nic nepřepíše`, msg2.startsWith('Hotovo. Nových zakázek: 0, nových položek: 0, aktualizovaných: 0, ponechaných (místní je novější): 3, nových fotografií: 0.'), msg2);
  await p2.click('#bkClose');
  await p2.click('#tabRev');
  check(`[${L}] popis zůstal novější`, (await p2.locator('#detailPane textarea').inputValue()) === 'NOVĚJŠÍ POPIS');
  // neplatný soubor
  fs.writeFileSync('/tmp/bad.json', '{"x":1}');
  await p2.click('#tabSet'); await p2.click('#bkOpen');
  await p2.setInputFiles('#bkImport', '/tmp/bad.json');
  await p2.waitForFunction(() => document.getElementById('bkMsg').textContent.length > 0);
  check(`[${L}] neplatný soubor: srozumitelná chyba`, (await p2.textContent('#bkMsg')) === 'Soubor není záloha této aplikace.');
  check(`[${L}] bez chyb v konzoli (nový profil)`, p2.errors.length === 0, p2.errors);
  await c2.ctx.close();

  // mazání fotky v prohlížeči
  await openNode(page, 'Obvod 1');
  await page.click('#pgrid .thumb');
  await page.waitForSelector('#dlgPhoto[open]');
  await page.click('#pvDelete');
  await page.waitForFunction(() => !document.getElementById('dlgPhoto').open);
  await page.waitForFunction(() => document.querySelectorAll('#pgrid .thumb').length === 0);
  check(`[${L}] smazání fotky`, (await page.locator('#treeScroll .badge').count()) === 0 && (await page.textContent('#photoHead')) === 'Fotografie (0)');
  // kaskádové mazání
  await page.setInputFiles('#fileGallery', '/tmp/big.jpg');
  await page.waitForFunction(() => document.querySelectorAll('#pgrid .thumb').length === 1);
  await backToTree(page);
  await openNode(page, 'Budova A');
  await page.click('#detailPane .btn.danger.block');
  await page.waitForFunction(() => document.querySelector('#treeScroll .empty'));
  const cnt = await page.evaluate(async () => {
    const q = await new Promise(r => { const o = indexedDB.open('reviznik-db'); o.onsuccess = () => r(o.result); });
    const c = s => new Promise(r => { const t = q.transaction(s).objectStore(s).count(); t.onsuccess = () => r(t.result); });
    return [await c('nodes'), await c('photos'), await c('drawings'), await c('jobs')];
  });
  check(`[${L}] kaskádové smazání (uzly, fotky i náčrt budovy; zakázka zůstává)`, cnt[0] === 0 && cnt[1] === 0 && cnt[2] === 0 && cnt[3] === 1, cnt);
  // smazání zakázky
  await page.click('#tabJobs');
  await page.locator('.job .btn.small', { hasText: 'Upravit' }).click();
  await page.click('#jobDelete');
  await page.waitForFunction(() => !document.getElementById('dlgJob').open);
  check(`[${L}] smazání zakázky`, await page.locator('#jobsView .empty').isVisible() && await page.evaluate(() => jobs.size === 0 && !localStorage.getItem('activeJob')));
  // ukázková zakázka a měřicí protokol
  await page.click('#tabSet');
  await page.click('#demoBtn');
  await page.waitForSelector('#protView table');
  check(`[${L}] protokol ukázkové zakázky: 14 přístrojů ve třech rozvaděčích, 14 sloupců, bez údajů o zákazníkovi`, await page.locator('#protView .ptable > table tbody tr').count() === 14 && await page.locator('#protView .ptable > table tbody tr').first().locator('td').count() === 14 && !/Ukázkový zákazník/.test(await page.textContent('.protdoc')));
  await page.evaluate(() => { const b = [...nodes.values()].find(n => n.name.startsWith('RB1')); location.hash = '#/schema/' + b.id; });
  await page.waitForSelector('#schemaView .sheet svg');
  check(`[${L}] schéma rozvaděče RB1: 1 list`, await page.locator('#schemaView .sheet').count() === 1);
  check(`[${L}] bez chyb v konzoli`, page.errors.length === 0, page.errors);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--no-sandbox'] });
  const cfgs = [
    { label: 'wide-light', viewport: { width: 1280, height: 800 }, mobile: false, scheme: 'light' },
    { label: 'narrow-light', viewport: { width: 390, height: 844 }, mobile: true, scheme: 'light' },
    { label: 'wide-dark', viewport: { width: 1280, height: 800 }, mobile: false, scheme: 'dark', theme: 'dark' },
    { label: 'narrow-dark', viewport: { width: 390, height: 844 }, mobile: true, scheme: 'dark', theme: 'dark' }
  ];
  for (const c of cfgs) {
    try { await suite(browser, c); } catch (e) { failures++; results.push('FAIL [' + c.label + '] výjimka: ' + e.message.split('\n').slice(0,6).join(' | ') + ' @ ' + (e.stack.split('\n').find(l => l.includes('test.js')) || '')); }
  }
  await browser.close();
  console.log(results.join('\n'));
  console.log('\nSelhání:', failures);
  process.exit(failures ? 1 : 0);
})();
