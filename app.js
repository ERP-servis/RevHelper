'use strict';
/* Revizník – logika aplikace: databáze, strom, detail, nastavení, záloha, navigace. */

/* ---------- ikony ---------- */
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
  line:     S+'<path d="M6.2 17.8L17.8 6.2"/><circle cx="5" cy="19" r="1.7"/><circle cx="19" cy="5" r="1.7"/></svg>',
  clipboard: S+'<rect x="5" y="4.5" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><path d="M8.5 11h7M8.5 14.5h7M8.5 18h4"/></svg>',
  check:    S+'<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
};
function icon(name, cls) {
  const s = document.createElement('span');
  s.className = 'ic' + (cls ? ' ' + cls : '');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name]; // statické SVG, žádná uživatelská data
  return s;
}

/* ---------- pomocné funkce ---------- */
const $ = (sel, root) => (root || document).querySelector(sel);
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'value') { if (tag === 'input' && attrs.type === 'radio') n.setAttribute('value', v); else n.value = v; }
    else if (k === 'checked') n.checked = true;
    else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  (function add(list) {
    for (const c of list) {
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) add(c);
      else n.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
  })(kids);
  return n;
}
const collator = new Intl.Collator('cs', { numeric: true, sensitivity: 'base' });
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 6));
const TYPE_NAME = { building: 'Budova', board: 'Rozvaděč', circuit: 'Přístroj' };
const DEVICE_KINDS = [['mcb', 'Jistič'], ['rcd', 'Chránič (RCD)'], ['rcbo', 'Jistič-chránič (RCBO)'], ['spd', 'Přepěťová ochrana (SPD)'], ['switch', 'Vypínač'], ['fuse', 'Pojistka'], ['other', 'Jiný přístroj']];
/* pole a měřené hodnoty podle druhu přístroje (skrytá pole si drží uloženou hodnotu) */
const CIRC_MEAS = ['utest', 'riso', 'rpe', 'zs'];
const RCD_MEAS = ['iDelta', 'tTrip', 't5', 'noTrip', 'ub', 'testBtn'];
const DEVICE_LAYOUT = {
  mcb:   { prot: ['mfr', 'char', 'rated', 'poles', 'icn', 'cable', 'protBy', 'main'], meas: CIRC_MEAS },
  switch: { prot: ['mfr', 'rated', 'poles', 'main'], meas: [] },
  rcd:   { prot: ['mfr', 'rcdType', 'rated', 'rcdIn', 'poles', 'rcdVer', 'main'], meas: RCD_MEAS },
  rcbo:  { prot: ['mfr', 'rcdType', 'char', 'rated', 'rcdIn', 'poles', 'icn', 'rcdVer', 'cable', 'main'], meas: CIRC_MEAS.concat(RCD_MEAS) },
  spd:   { prot: ['mfr', 'spdType', 'poles', 'uc', 'up', 'spdIn', 'spdCond', 'spdFuse', 'preMain'], meas: ['rpe', 'indic'] },
  fuse:  { prot: ['mfr', 'fuseType', 'fuseSize', 'rated', 'cable', 'protBy'], meas: CIRC_MEAS },
  other: { prot: ['mfr', 'rated', 'poles', 'cable', 'protBy'], meas: CIRC_MEAS }
};
/* navržený kabel CYKY-J podle jmenovitého proudu a počtu pólů (jen přístroje s polem Kabel a Počet pólů) */
function cableFor(d) {
  if (!d || !DEVICE_LAYOUT[d.kind] || !DEVICE_LAYOUT[d.kind].prot.includes('cable') || !DEVICE_LAYOUT[d.kind].prot.includes('poles')) return '';
  const a = parseFloat(String(d.rated || '').replace(',', '.'));
  if (!(a > 0) || !d.poles) return '';
  const s = a <= 10 ? '1,5' : a <= 16 ? '2,5' : a <= 25 ? '4' : a <= 32 ? '6' : a <= 50 ? '10' : a <= 63 ? '16' : '';
  if (!s) return '';
  return 'CYKY-J ' + (/^(1P|1P\+N|2P)$/.test(d.poles) ? 3 : 5) + '×' + s;
}
const wide = () => matchMedia('(min-width: 800px)').matches;
const VERSION = 70;
const BUILD_DATE = '21. 12. 2026';

/* ---------- IndexedDB ---------- */
let db = null;
function txDone(tx) {
  return new Promise((res, rej) => {
    tx.oncomplete = () => res();
    tx.onerror = () => rej(tx.error);
    tx.onabort = () => rej(tx.error || new Error('Transakce byla přerušena.'));
  });
}
const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('reviznik-db', 3);
    r.onupgradeneeded = () => {
      const d = r.result, tx = r.transaction;
      if (!d.objectStoreNames.contains('jobs')) d.createObjectStore('jobs', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('nodes')) d.createObjectStore('nodes', { keyPath: 'id' });
      const ps = d.objectStoreNames.contains('photos') ? tx.objectStore('photos') : d.createObjectStore('photos', { keyPath: 'id' });
      if (!ps.indexNames.contains('nodeId')) ps.createIndex('nodeId', 'nodeId');
      if (!d.objectStoreNames.contains('drawings')) d.createObjectStore('drawings', { keyPath: 'id' });
    };
    r.onsuccess = () => { db = r.result; db.onversionchange = () => db.close(); res(db); };
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('Úložiště je blokované jinou otevřenou kartou.'));
  });
}

/* ---------- stav ---------- */
const nodes = new Map();
const photoCounts = new Map();
let expanded = new Set();
try { expanded = new Set(JSON.parse(localStorage.getItem('expanded')) || []); } catch (e) {}
const saveExpanded = () => { try { localStorage.setItem('expanded', JSON.stringify([...expanded])); } catch (e) {} };
let selId = null;
let lastTreeHash = '#/';
try { lastTreeHash = sessionStorage.getItem('lastTreeHash') || '#/'; } catch (e) {}
let thumbUrls = [];
const jobs = new Map();
let activeJob = null;
try { activeJob = localStorage.getItem('activeJob') || null; } catch (e) {}
const jobOf = () => (activeJob && jobs.get(activeJob)) || null;

async function loadAll() {
  const tx = db.transaction(['nodes', 'photos', 'jobs']);
  const allReq = reqP(tx.objectStore('nodes').getAll());
  const jobReq = reqP(tx.objectStore('jobs').getAll());
  const counts = new Map();
  const cntReq = new Promise((res, rej) => {
    const r = tx.objectStore('photos').index('nodeId').openKeyCursor();
    r.onsuccess = () => { const c = r.result; if (c) { counts.set(c.key, (counts.get(c.key) || 0) + 1); c.continue(); } else res(); };
    r.onerror = () => rej(r.error);
  });
  const all = await allReq;
  const allJobs = await jobReq;
  await cntReq;
  nodes.clear(); photoCounts.clear(); jobs.clear();
  for (const n of all) nodes.set(n.id, n);
  for (const j of allJobs) jobs.set(j.id, normalizeJob(j));
  for (const [k, v] of counts) photoCounts.set(k, v);
}
function putNode(n) {
  const tx = db.transaction('nodes', 'readwrite');
  tx.objectStore('nodes').put(n);
  return txDone(tx);
}
const newBoard = () => ({ sys: '', feed: '', feedProt: '', noPlate: false, manufacturer: '', type: '', serial: '', year: '', un: '', inom: '', fn: '', phases: '', ip: '', prot: '', u1: '', u2: '', u3: '', z: '' });
const BOARD_PHASES = ['1fáz', '3fáz'], BOARD_PROT = ['PEN', '2. třída'];
const BOARD_VOLT_HINT = '207–253 V (230 V ±10 %)';
const newDevice = () => ({ kind: 'mcb', manufacturer: '', characteristic: '', rcdType: '', rated: '', cable: '', riso: '', rpe: '', zs: '', rcdIn: '', tTrip: '', ub: '', spdType: '', uc: '', up: '', spdFuse: '', indic: '', fuseType: '', poles: '', icn: '', rcdVer: '', utest: '', polarity: '', t5: '', noTrip: '', testBtn: '', spdIn: '', spdCond: '', fuseSize: '', iDelta: '', rcdId: '', mainRcd: false, main: false, preMain: false });
function normalizeNode(x) {
  const n = {
    id: String(x.id), parentId: x.parentId == null ? null : String(x.parentId), type: x.type,
    name: String(x.name == null ? '' : x.name), description: String(x.description == null ? '' : x.description),
    createdAt: x.createdAt || Date.now(), updatedAt: x.updatedAt || 0
  };
  if (typeof x.order === 'number' && isFinite(x.order)) n.order = x.order;
  if (x.type === 'circuit') { n.device = Object.assign(newDevice(), x.device || {}); if (!DEVICE_KINDS.some(k => k[0] === n.device.kind)) n.device.kind = 'mcb'; }
  if (x.type === 'board') n.board = Object.assign(newBoard(), x.board || {});
  if (x.type === 'building' && x.jobId) n.jobId = String(x.jobId);
  return n;
}
const txt = v => String(v == null ? '' : v).trim();
function normalizeJob(x) {
  const j = {
    id: String(x.id), customer: txt(x.customer), address: txt(x.address), ico: txt(x.ico), number: txt(x.number),
    elektro: !!x.elektro, hromosvod: !!x.hromosvod, createdAt: x.createdAt || Date.now(), updatedAt: x.updatedAt || 0
  };
  if (!j.elektro && !j.hromosvod) j.elektro = true;
  return j;
}
function putJob(j) {
  const tx = db.transaction('jobs', 'readwrite');
  tx.objectStore('jobs').put(j);
  return txDone(tx);
}
function rootJob(n) { const a = ancestors(n); return (a.length ? a[0] : n).jobId || null; }
function jobRoots(cm) { return (cm.get(null) || []).filter(n => n.jobId === activeJob); }
function setActiveJob(id) {
  activeJob = id || null; protSel = null;
  try { localStorage.setItem('activeJob', activeJob || ''); } catch (e) {}
  lastTreeHash = '#/';
  try { sessionStorage.setItem('lastTreeHash', '#/'); } catch (e) {}
  selId = null;
}
/* Stará data (před verzí 18) nemají zakázku: budovy se přiřadí do zakázky „Původní data“,
   dosavadní náčrt a svody (jediné, bez budovy) se přesunou k první budově. Bezpečné spouštět opakovaně. */
async function migrate() {
  const orphans = [...nodes.values()].filter(n => n.type === 'building' && !n.parentId && !n.jobId);
  const ds0 = db.transaction('drawings').objectStore('drawings');
  const [oldSk, oldSv] = await Promise.all([reqP(ds0.get('main')), reqP(ds0.get('svody'))]);
  if (!orphans.length && !oldSk && !oldSv) return;
  const hasSk = !!(oldSk && Array.isArray(oldSk.strokes) && oldSk.strokes.length);
  const hasSv = !!(oldSv && Array.isArray(oldSv.items) && oldSv.items.length);
  const byName = (a, b) => collator.compare(a.name, b.name);
  let target = null, exSk = null, exSv = null;
  if (hasSk || hasSv) {
    target = [...nodes.values()].filter(n => n.type === 'building' && !n.parentId && (!n.jobId || n.jobId === 'legacy')).sort(byName)[0] || null;
    if (target) {
      const s2 = db.transaction('drawings').objectStore('drawings');
      [exSk, exSv] = await Promise.all([reqP(s2.get(sketchId(target.id))), reqP(s2.get(svodyId(target.id)))]);
    }
  }
  const now = Date.now();
  const tx = db.transaction(['nodes', 'drawings', 'jobs'], 'readwrite');
  if (orphans.length || hasSk || hasSv) {
    if (!jobs.has('legacy')) {
      const lj = { id: 'legacy', customer: 'Původní data', address: '', ico: '', number: '', elektro: true, hromosvod: true, createdAt: now, updatedAt: now };
      jobs.set(lj.id, lj); tx.objectStore('jobs').put(lj);
    }
    for (const n of orphans) { n.jobId = 'legacy'; tx.objectStore('nodes').put(n); }
    if ((hasSk || hasSv) && !target) {
      target = { id: uuid(), parentId: null, type: 'building', name: 'Budova', description: '', createdAt: now, updatedAt: now, jobId: 'legacy' };
      nodes.set(target.id, target); tx.objectStore('nodes').put(target);
    }
  }
  const dst = tx.objectStore('drawings');
  if (hasSk && (!exSk || (oldSk.updatedAt || 0) > (exSk.updatedAt || 0))) dst.put({ id: sketchId(target.id), strokes: oldSk.strokes, updatedAt: oldSk.updatedAt || 0 });
  if (hasSv && (!exSv || (oldSv.updatedAt || 0) > (exSv.updatedAt || 0))) dst.put({ id: svodyId(target.id), items: oldSv.items, updatedAt: oldSv.updatedAt || 0 });
  if (oldSk) dst.delete('main');
  if (oldSv) dst.delete('svody');
  await txDone(tx);
}
function childMap() {
  const m = new Map();
  for (const n of nodes.values()) { const k = n.parentId || null; if (!m.has(k)) m.set(k, []); m.get(k).push(n); }
  const key = n => (typeof n.order === 'number' ? n.order : n.createdAt || 0);
  for (const arr of m.values()) arr.sort((a, b) => (key(a) - key(b)) || collator.compare(a.name, b.name));
  return m;
}
function descendantIds(id) {
  const cm = childMap(), out = [];
  (function walk(i) { out.push(i); for (const c of cm.get(i) || []) walk(c.id); })(id);
  return out;
}
function ancestors(n) {
  const out = []; let p = n.parentId; let guard = 0;
  while (p && nodes.has(p) && guard++ < 50) { const a = nodes.get(p); out.unshift(a); p = a.parentId; }
  return out;
}

/* ---------- seznamy voleb ---------- */
const LIST_DEFS = {
  manufacturers: { title: 'Výrobci', sort: 'alpha', hint: 'Nabídka u pole Výrobce. Řazeno abecedně.', def: ['ABB', 'Eaton', 'Hager', 'Legrand', 'OEZ', 'Schneider Electric', 'Siemens'] },
  characteristics: { title: 'Charakteristiky jističů', sort: 'none', hint: 'Nabídka u jističe. Pořadí podle zadání.', def: ['B', 'C', 'D'] },
  rated: { title: 'Jmenovité proudy [A]', sort: 'num', hint: 'Nabídka u pole Jmenovitý proud. Řazeno číselně.', def: ['6', '10', '13', '16', '20', '25', '32', '40', '50', '63'] },
  poles: { title: 'Počet pólů', sort: 'none', hint: 'Nabídka u pole Počet pólů. Pořadí podle zadání.', def: ['1P', '1P+N', '2P', '3P', '3P+N', '4P'] },
  icn: { title: 'Zkratová odolnost Icn [kA]', sort: 'num', hint: 'Nabídka u pole Icn. Řazeno číselně.', def: ['3', '4,5', '6', '10', '15', '25'] },
  rcdTypes: { title: 'Typy chrániče', sort: 'none', hint: 'Nabídka u jističe-chrániče. Pořadí podle zadání.', def: ['AC', 'A', 'F', 'B'] },
  rcdVer: { title: 'Provedení chrániče', sort: 'none', hint: 'Nabídka u pole Provedení. Mezní časy se řídí slovem „Selektivní“ na začátku položky, nepřejmenovávej ji. Pořadí podle zadání.', def: ['Nezpožděný', 'Selektivní (S)'] },
  utest: { title: 'Zkušební napětí Riso [V]', sort: 'num', hint: 'Nabídka u pole Zkušební napětí. Mez Riso se u 250 V snižuje na 0,5 MΩ. Řazeno číselně.', def: ['250', '500', '1000'] },
  spdTypes: { title: 'Typy přepěťové ochrany', sort: 'none', hint: 'Nabídka u pole Typ SPD. Pořadí podle zadání.', def: ['Typ 1', 'Typ 1+2', 'Typ 2', 'Typ 3'] },
  spdFuses: { title: 'Předřazené jištění SPD', sort: 'none', hint: 'Nabídka u pole Předřazená pojistka přepěťové ochrany. Pořadí podle zadání.', def: ['gG 16 A', 'gG 25 A', 'gG 32 A', 'gG 40 A', 'gG 50 A', 'gG 63 A'] },
  fuseTypes: { title: 'Typy pojistek', sort: 'none', hint: 'Nabídka u pole Typ pojistky. Pořadí podle zadání.', def: ['gG', 'gL', 'aM', 'gR', 'aR', 'gS'] },
  fuseSizes: { title: 'Velikosti pojistek', sort: 'none', hint: 'Nabídka u pole Velikost pojistky. Pořadí podle zadání.', def: ['D01', 'D02', 'D03', 'NH000', 'NH00', 'NH1', 'NH2', 'NH3'] },
  boardSys: { title: 'Soustavy sítě', sort: 'none', hint: 'Nabídka u pole Soustava v rozvaděči. Pořadí podle zadání.', def: ['TN-C', 'TN-S', 'TN-C-S'] },
  boardMakers: { title: 'Výrobci rozvaděčů', sort: 'alpha', hint: 'Nabídka u pole Výrobce v rozvaděči. Řazeno abecedně.', def: ['ABB', 'Eaton', 'Hager', 'Legrand', 'OEZ', 'Rittal', 'Schneider Electric', 'Siemens'] },
  boardUn: { title: 'Jmenovité napětí rozvaděče [V]', sort: 'none', hint: 'Nabídka u pole Jmenovité napětí. Pořadí podle zadání.', def: ['230', '400', '230/400'] },
  boardIn: { title: 'Jmenovitý proud rozvaděče [A]', sort: 'num', hint: 'Nabídka u pole Jmenovitý proud rozvaděče. Řazeno číselně.', def: ['16', '25', '32', '40', '50', '63', '80', '100', '125', '160', '200', '250'] },
  boardFn: { title: 'Jmenovitá frekvence [Hz]', sort: 'none', hint: 'Nabídka u pole Jmenovitá frekvence. Pořadí podle zadání.', def: ['50', '60'] },
  boardIp: { title: 'Krytí rozvaděče (IP)', sort: 'none', hint: 'Nabídka u pole IP. Pořadí podle zadání.', def: ['IP20', 'IP30', 'IP40', 'IP43', 'IP44', 'IP54', 'IP55', 'IP65', 'IP66'] },
  cables: { title: 'Kabely a vodiče', sort: 'none', hint: 'Nabídka u pole Kabel. J = se žlutozeleným ochranným vodičem, O = bez něj (např. hnědá, černá, šedá na schodišťový vypínač), Lo = ploché uspořádání žil. Pořadí podle zadání.', def: [
    'CYKY-J 3×1,5', 'CYKY-J 3×2,5', 'CYKY-J 3×4', 'CYKY-J 3×6', 'CYKY-J 3×10',
    'CYKY-J 4×1,5', 'CYKY-J 4×2,5', 'CYKY-J 5×1,5', 'CYKY-J 5×2,5', 'CYKY-J 5×4', 'CYKY-J 5×6', 'CYKY-J 5×10', 'CYKY-J 5×16',
    'CYKY-O 2×1,5', 'CYKY-O 2×2,5', 'CYKY-O 3×1,5', 'CYKY-O 3×2,5', 'CYKY-O 4×1,5', 'CYKY-O 4×10', 'CYKY-O 4×16',
    'CYKYLo-J 3×1,5', 'CYKYLo-J 3×2,5', 'CYKYLo-J 3×4', 'CYKYLo-O 2×1,5', 'CYKYLo-O 2×2,5', 'CYKYLo-O 3×1,5', 'CYKYLo-O 3×2,5',
    'CYSY-J 3×1,5', 'CYSY-J 3×2,5', 'CYSY-J 5×1,5', 'CYSY-J 5×2,5',
    'CYSY-O 2×1,5', 'CYSY-O 2×2,5', 'CYSY-O 3×1,5', 'CYSY-O 3×2,5',
    'CY 1,5', 'CY 2,5', 'CY 4', 'CY 6', 'CY 10', 'CY 16', 'AYKY-J 4×16', 'AYKY-J 4×25', 'AYKY-J 4×35'] }
};
const numVal = v => { const x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? Infinity : x; };
function sortList(key, arr) {
  const t = LIST_DEFS[key].sort;
  if (t === 'alpha') arr.sort((a, b) => collator.compare(a, b));
  else if (t === 'num') arr.sort((a, b) => (numVal(a) - numVal(b)) || collator.compare(a, b));
  return arr;
}
function getLists() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem('lists')) || {}; } catch (e) {}
  const out = {};
  for (const k in LIST_DEFS) out[k] = Array.isArray(s[k]) ? s[k].map(String) : LIST_DEFS[k].def.slice();
  return out;
}
function saveLists(l) { try { localStorage.setItem('lists', JSON.stringify(l)); } catch (e) {} }

/* ---------- téma ---------- */
function applyTheme(mode) {
  const root = document.documentElement;
  if (mode === 'light' || mode === 'dark') root.setAttribute('data-theme', mode); else root.removeAttribute('data-theme');
  const dark = mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('#metaTheme').setAttribute('content', dark ? '#1b1f23' : '#ffffff');
  Draw.redraw();
}
const getTheme = () => { try { return localStorage.getItem('theme') || 'auto'; } catch (e) { return 'auto'; } };


/* ---------- mezní hodnoty měření (jen informace k porovnání, bez hodnocení) ----------
   Předpoklad: soustava TN, U0 = 230 V. Zs ≤ U0 / Ia, kde Ia = k × In (B 5×, C 10×, D 20× pro 0,4 s). */
const fmtN = (x, dec) => x.toFixed(dec).replace('.', ',').replace(/,?0+$/, m => (m.startsWith(',') ? '' : m));
const numOf = v => { const x = parseFloat(String(v == null ? '' : v).replace(',', '.')); return isNaN(x) ? null : x; };
const KIA = { B: 5, C: 10, D: 20 };
function tripCurrent(d) {   // Ia [A] pro jistič / jistič-chránič, nebo null
  const k = KIA[String(d.characteristic || '').trim().toUpperCase()], In = numOf(d.rated);
  return k && In ? k * In : null;
}
function limitHint(key, d) {
  const kind = d.kind, mcbLike = kind === 'mcb' || kind === 'rcbo';
  if (key === 'riso') return 'min. ' + (String(d.utest) === '250' ? '0,5' : '1,0') + ' MΩ' + (d.utest ? '' : ' (při 500 V)');
  if (key === 'zs') {
    if (mcbLike) {
      const Ia = tripCurrent(d);
      if (!Ia) return 'Max. Zs se dopočítá z charakteristiky (B, C, D) a jmenovitého proudu.';
      const z = 230 / Ia;
      return 'max. ' + fmtN(z * 2 / 3, 2) + ' Ω';
    }
    if (kind === 'fuse') return 'max. Zs = 230 V / Ia; Ia (0,4 s) podle časoproudové charakteristiky pojistky';
    return '';
  }
  if (key === 'iDelta') { const n = numOf(d.rcdIn); return n ? '0,5–1,0× IΔn = ' + fmtN(n * 0.5, 1) + '–' + fmtN(n, 1) + ' mA' : '0,5–1,0× IΔn'; }
  if (key === 'tTrip') return String(d.rcdVer).startsWith('Selektivní') ? 'max. 500 ms (min. 130 ms)' : 'max. 300 ms';
  if (key === 't5') return String(d.rcdVer).startsWith('Selektivní') ? 'max. 150 ms (min. 50 ms)' : 'max. 40 ms';
  if (key === 'ub') return 'max. 50 V';
  return '';
}
/* ---------- souhrn ---------- */
function baseSummary(n) {
  if (n.type === 'circuit' && n.device) {
    const d = n.device, parts = [];
    const t = k => String(d[k] || '').trim();
    const rated = t('rated'), A = rated ? rated + ' A' : '', ch = t('characteristic');
    if (d.kind === 'rcbo') parts.push(['RCBO', t('rcdType'), A, t('rcdIn') ? t('rcdIn') + ' mA' : ''].filter(Boolean).join(' '));
    else if (d.kind === 'rcd') parts.push(['RCD', t('rcdType'), A, t('rcdIn') ? t('rcdIn') + ' mA' : ''].filter(Boolean).join(' '));
    else if (d.kind === 'spd') parts.push(['SPD', t('spdType'), t('poles')].filter(Boolean).join(' '));
    else if (d.kind === 'switch') parts.push(['Vypínač', A].filter(Boolean).join(' '));
    else if (d.kind === 'fuse') parts.push([t('fuseType'), A].filter(Boolean).join(' '));
    else if (d.kind !== 'other' && (ch || rated)) parts.push(ch && rated ? ch + rated : (ch || A));
    const cable = t('cable');
    if (cable) parts.push(cable);
    const text = parts.filter(Boolean).join(' · ');
    if (text) return text;
  }
  return (n.description || '').split(/\r?\n/)[0].trim();
}

/* podružný rozvaděč: uzel board, jehož rodičem je přístroj (jistič) ho napájející */
const feederOf = n => (n.type === 'board' && n.parentId && nodes.get(n.parentId) && nodes.get(n.parentId).type === 'circuit') ? nodes.get(n.parentId) : null;
const fedBoardOf = n => { for (const x of nodes.values()) if (x.parentId === n.id && x.type === 'board') return x; return null; };
const splitDesig = name => (String(name || '').match(/^(.*?)\s+[–-]\s+/) || [0, String(name || '')])[1].trim();
/* vazba chrániče na jističe za ním: přístroj má v device.rcdId id chrániče (RCD) ve stejném rozvaděči, který ho chrání */
function protectorOf(dn) {
  const id = dn && dn.device && dn.device.rcdId, r = id && nodes.get(id);
  return r && r.type === 'circuit' && r.device && r.device.kind === 'rcd' && r.parentId === dn.parentId && r.id !== dn.id ? r : null;
}
/* hlavní přístroj rozvaděče (vypínač, jistič nebo chránič na přívodu před sběrnicí); starší příznak mainRcd platí dál */
const isMainDev = dn => !!(dn && dn.type === 'circuit' && dn.device && ['mcb', 'rcd', 'rcbo', 'switch'].includes(dn.device.kind) && (dn.device.main || (dn.device.kind === 'rcd' && dn.device.mainRcd)));
/* SPD zapojená na přívodu PŘED hlavním přístrojem (příznak device.preMain) */
const isPreMain = dn => !!(dn && dn.type === 'circuit' && dn.device && dn.device.kind === 'spd' && dn.device.preMain);
const mainDevIn = boardId => (childMap().get(boardId) || []).find(isMainDev) || null;
const mainName = d => ({ switch: 'hlavní vypínač', mcb: 'hlavní jistič', rcd: 'hlavní chránič', rcbo: 'hlavní jistič-chránič' })[d && d.kind] || 'hlavní přístroj';
/* chránič, který chrání celý rozvaděč */
const mainRcdIn = boardId => { const m = mainDevIn(boardId); return m && (m.device.kind === 'rcd' || m.device.kind === 'rcbo') ? m : null; };
const isMainRcd = isMainDev;
function protectedBy(rcd) {
  if (!rcd || rcd.type !== 'circuit' || !rcd.device || rcd.device.kind !== 'rcd') return [];
  return (childMap().get(rcd.parentId) || []).filter(x => x.type === 'circuit' && protectorOf(x) === rcd);
}
/* jištění přístroje jako text (pro přívod podružného rozvaděče) */
function deviceProtText(d) {
  const t = k => String(d[k] || '').trim(), A = t('rated') ? t('rated') + ' A' : '', mA = t('rcdIn') ? t('rcdIn') + ' mA' : '';
  if (d.kind === 'rcbo') return ['RCBO', t('characteristic'), A, mA].filter(Boolean).join(' ');
  if (d.kind === 'rcd') return ['RCD', t('rcdType'), A, mA].filter(Boolean).join(' ');
  if (d.kind === 'fuse') return [t('fuseType'), A].filter(Boolean).join(' ');
  if (d.kind === 'spd') return ['SPD', t('spdType')].filter(Boolean).join(' ');
  if (d.kind === 'switch') return ['Vypínač', A].filter(Boolean).join(' ');
  return [t('characteristic'), A].filter(Boolean).join(' ');
}
/* přívod rozvaděče: u podružného se kabel a jištění přebírají z napájejícího přístroje (jediný zdroj pravdy), jinak z polí rozvaděče */
function feedInfo(b) {
  const fd = feederOf(b);
  if (fd && fd.device) { const mb = nodes.get(fd.parentId); return { cable: String(fd.device.cable || '').trim(), prot: deviceProtText(fd.device), from: fd.name + (mb && mb.type === 'board' ? ' (' + mb.name + ')' : ''), linked: true }; }
  const x = b.board || {};
  return { cable: String(x.feed || '').trim(), prot: String(x.feedProt || '').trim(), from: '', linked: false };
}
/* poznámka o ochraně přístroje pro strom a seznamy: hlavní přístroj, předřazený chránič, které přístroje chránič chrání */
function protNote(n) {
  if (n.type !== 'circuit' || !n.device) return '';
  if (isMainDev(n)) return mainName(n.device);
  if (isPreMain(n)) return 'před hlavním přístrojem';
  const ids = x => splitDesig(x.name), p = [];
  const mr = mainRcdIn(n.parentId), pr = protectorOf(n);
  if (mr && mr !== n) p.push(ids(mr));
  if (pr && pr !== mr) p.push(ids(pr));
  const out = p.length ? ['chráněn ' + p.join(', ')] : [];
  if (n.device.kind === 'rcd') { const m = protectedBy(n); if (m.length) out.push('chrání ' + m.map(ids).join(', ')); }
  return out.join(' · ');
}
function summary(n) {
  const fd = feederOf(n);
  if (fd) { const mb = nodes.get(fd.parentId); return 'Podružný · napájen z ' + fd.name + (mb && mb.type === 'board' ? ' (' + mb.name + ')' : ''); }
  const parts = [baseSummary(n)];
  if (n.type === 'circuit') { const fb = fedBoardOf(n); if (fb) parts.push('napájí ' + fb.name); parts.push(protNote(n)); }
  return parts.filter(Boolean).join(' · ');
}
/* ---------- navigace ---------- */
let lastRouted = null;
const hashFor = id => '#/n/' + encodeURIComponent(id);
function nav(hash) {
  flush();
  if ((location.hash || '#/') !== hash) location.hash = hash;
  route();
}
const go = id => nav(id ? hashFor(id) : '#/');

function parseHash() {
  const h = location.hash || '#/';
  if (h === '#/hromosvod' || h === '#/kresleni') return { v: 'draw' };
  if (h === '#/nastaveni') return { v: 'set' };
  if (h === '#/zakazky') return { v: 'jobs' };
  if (h === '#/protokol') return { v: 'prot' };
  if (h === '#/revize') return { v: 'rev' };
  const sm = h.match(/^#\/schema(?:\/(.+))?$/);
  if (sm) { let id = null; try { id = sm[1] ? decodeURIComponent(sm[1]) : null; } catch (e) {} return { v: 'schema', id }; }
  const m = h.match(/^#\/n\/(.+)$/);
  if (m) { try { return { v: 'tree', id: decodeURIComponent(m[1]) }; } catch (e) {} }
  return { v: 'tree', id: null };
}
function route(force) {
  const key = location.hash || '#/';
  if (!force && key === lastRouted) return;
  flush();
  lastRouted = key;
  const r = parseHash();
  $('#jobsView').hidden = r.v !== 'jobs';
  $('#protView').hidden = r.v !== 'prot';
  $('#revView').hidden = r.v !== 'rev';
  $('#schemaView').hidden = r.v !== 'schema';
  $('#shell').hidden = r.v !== 'tree';
  $('#drawView').hidden = r.v !== 'draw';
  $('#setView').hidden = r.v !== 'set';
  const cur = { jobs: 'tabJobs', prot: 'tabJobs', schema: 'tabRev', tree: 'tabRev', rev: 'tabMeas', draw: 'tabDraw', set: 'tabSet' }[r.v];
  document.querySelectorAll('.tabbar .tab').forEach(t => { if (t.id === cur) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  $('#topTitle').textContent = { jobs: 'Zakázky', prot: 'Měřicí protokol', schema: 'Schéma rozvaděče', tree: 'Elektroinstalace', rev: 'Revize elektroinstalace', draw: 'Hromosvod', set: 'Nastavení' }[r.v];
  const aj = jobOf();
  $('#topSub').textContent = aj && (r.v === 'tree' || r.v === 'rev' || r.v === 'draw' || r.v === 'prot' || r.v === 'schema') ? aj.customer + (aj.number ? ' · ' + aj.number : '') : '';
  const act = $('#topActions'); act.textContent = '';
  if (r.v !== 'draw') { Draw.hide(); if (svodyTimer) saveSvodyNow(); }
  if (r.v === 'jobs') {
    revokeThumbs();
    act.append(
      el('button', { type: 'button', class: 'btn primary', onclick: () => openJob(null) }, '+ Zakázka'));
    renderJobs();
  } else if (r.v === 'schema') {
    revokeThumbs();
    const fmtSel = el('select', { id: 'schemaFmt', 'aria-label': 'Formát listu schématu' }, el('option', { value: 'A4' }, 'A4 na šířku'), el('option', { value: 'A3' }, 'A3 na šířku'));
    fmtSel.value = schemaFmt;
    fmtSel.addEventListener('change', () => { schemaFmt = fmtSel.value === 'A3' ? 'A3' : 'A4'; localStorage.setItem('schemaFmt', schemaFmt); renderSchema(r.id); });
    act.append(
      el('button', { type: 'button', class: 'btn', onclick: () => { const nd = r.id && nodes.get(r.id); if (nd) go(nd.id); else nav('#/zakazky'); } }, 'Zpět'),
      fmtSel,
      el('button', { type: 'button', class: 'btn primary', onclick: () => printDoc('landscape', 'schema-' + schemaFmt.toLowerCase() + '.pdf') }, 'Tisk / PDF'));
    renderSchema(r.id);
  } else if (r.v === 'prot') {
    revokeThumbs();
    act.append(
      el('button', { type: 'button', class: 'btn', onclick: () => nav('#/zakazky') }, 'Zpět'),
      el('button', { type: 'button', class: 'btn primary', onclick: () => printDoc('portrait', 'protokol.pdf') }, 'Tisk / PDF'));
    renderProtocol();
  } else if (r.v === 'rev') {
    revokeThumbs();
    act.append(revStatus);
    renderRev();
  } else if (r.v === 'tree') {
    lastTreeHash = key;
    try { sessionStorage.setItem('lastTreeHash', key); } catch (e) {}
    const blocked = !!gate('elektro');
    if (!blocked) act.append(el('button', { type: 'button', class: 'btn', onclick: openProtPick }, 'Protokol'));
    const ab = $('#addBuilding'); if (ab) ab.hidden = blocked;
    selId = blocked ? null : r.id;
    if (selId && nodes.has(selId) && rootJob(nodes.get(selId)) !== activeJob) selId = null;
    if (selId && nodes.has(selId)) {
      let ch = false;
      for (const a of treeAncestors(nodes.get(selId))) if (!expanded.has(a.id)) { expanded.add(a.id); ch = true; }
      if (ch) saveExpanded();
    }
    $('#shell').dataset.show = selId ? 'detail' : 'tree';
    renderTree(); renderDetail();
  } else {
    revokeThumbs();
    if (r.v === 'draw') showHromosvod();
    else renderSettings();
  }
}
function refreshView() {
  const v = parseHash().v;
  if (v === 'tree') { renderTree(); renderDetail(); }
  else if (v === 'set') renderSettings();
  else if (v === 'draw') showHromosvod();
  else if (v === 'jobs') renderJobs();
  else if (v === 'prot') renderProtocol();
  else if (v === 'rev') renderRev();
  else if (v === 'schema') renderSchema(parseHash().id);
}

/* prázdný stav karty, když není vybraná zakázka nebo zakázka daný druh revize neobsahuje */
function gate(kind) {
  const j = jobOf();
  const btn = (label, fn) => el('button', { type: 'button', class: 'btn primary', style: 'margin-top:14px', onclick: fn }, label);
  if (!j) return el('div', { class: 'empty' }, icon('clipboard', 'big'),
    el('p', { class: 'e1' }, 'Není vybraná zakázka.'),
    el('p', null, 'Nejdřív vyber nebo vytvoř zakázku na kartě Zakázky.'),
    btn('Přejít na Zakázky', () => nav('#/zakazky')));
  if (!j[kind]) return el('div', { class: 'empty' }, icon('clipboard', 'big'),
    el('p', { class: 'e1' }, 'Zakázka neobsahuje revizi ' + (kind === 'elektro' ? 'elektroinstalace' : 'hromosvodu') + '.'),
    el('p', null, 'Druh revize můžeš změnit v úpravě zakázky.'),
    btn('Upravit zakázku', () => openJob(j.id)));
  return null;
}

/* ---------- karta Hromosvod: budova + náčrt + seznam svodů (vše po budovách) ---------- */
const sketchId = b => 'sketch:' + b, svodyId = b => 'svody:' + b;
let hromPane = 'sketch';
let hromBld = null;      // vybraná budova
let hromLoaded = null;   // budova, jejíž náčrt a svody jsou právě načtené
let hromToken = 0;
let svody = { items: [], updatedAt: 0 };
let svodyTimer = null;
function saveSvodyNow() {
  clearTimeout(svodyTimer); svodyTimer = null;
  if (!db || !hromLoaded) return Promise.resolve();
  const tx = db.transaction('drawings', 'readwrite');
  tx.objectStore('drawings').put({ id: svodyId(hromLoaded), items: svody.items, updatedAt: svody.updatedAt });
  return txDone(tx).catch(() => {});
}
function setHromBld(id) {
  hromBld = id;
  try {
    const m = JSON.parse(localStorage.getItem('hromBld')) || {};
    m[activeJob] = id; localStorage.setItem('hromBld', JSON.stringify(m));
  } catch (e) {}
}
function pickHromBld(list) {
  if (hromBld && list.some(b => b.id === hromBld)) return;
  let m = {}; try { m = JSON.parse(localStorage.getItem('hromBld')) || {}; } catch (e) {}
  hromBld = (list.find(b => b.id === m[activeJob]) || list[0] || {}).id || null;
}
/* odpojí náčrt a svody od budovy; save=false zahodí rozpracované změny (budova se maže) */
function dropHrom(save) {
  if (save) { saveSvodyNow(); Draw.open(null, null); }
  else { clearTimeout(svodyTimer); svodyTimer = null; Draw.drop(); }
  hromLoaded = null; svody = { items: [], updatedAt: 0 }; updateSvodyTab();
}
async function showHromosvod() {
  const token = ++hromToken;
  const empty = $('#hromEmpty'), bar = $('#hromBar');
  const showEmpty = node => { empty.textContent = ''; empty.append(node); empty.hidden = false; bar.hidden = true; $('#drawPane').hidden = true; $('#svodyPane').hidden = true; Draw.hide(); };
  const g = gate('hromosvod');
  if (g) { dropHrom(true); showEmpty(g); return; }
  const cm = childMap(), list = jobRoots(cm);
  if (!list.length) {
    dropHrom(true);
    showEmpty(el('div', { class: 'empty' }, icon('building', 'big'),
      el('p', { class: 'e1' }, 'Zatím tu není žádná budova.'),
      el('p', null, 'Přidej budovu, pro kterou chceš zakreslit hromosvod a zapsat svody.'),
      el('button', { type: 'button', class: 'btn primary', style: 'margin-top:14px', onclick: () => openAdd(null, 'building', 'hrom') }, '+ Budova')));
    return;
  }
  pickHromBld(list);
  const sel = $('#hromSel');
  sel.textContent = '';
  list.forEach(b => sel.append(el('option', { value: b.id }, b.name || '(bez názvu)')));
  sel.value = hromBld;
  if (hromLoaded !== hromBld) {
    const want = hromBld;
    saveSvodyNow(); Draw.save();
    const ds = db.transaction('drawings').objectStore('drawings');
    const [sk, sv] = await Promise.all([reqP(ds.get(sketchId(want))), reqP(ds.get(svodyId(want)))]);
    if (token !== hromToken) return;
    hromLoaded = want;
    Draw.open(sketchId(want), sk);
    svody = sv ? { items: cleanSvody(sv.items), updatedAt: sv.updatedAt || 0 } : { items: [], updatedAt: 0 };
    updateSvodyTab();
  }
  empty.hidden = true; bar.hidden = false;
  showHromPane(hromPane);
}
function svodyChanged() {
  if (!hromLoaded) return;
  svody.updatedAt = Date.now();
  clearTimeout(svodyTimer); svodyTimer = setTimeout(saveSvodyNow, 400);
  updateSvodyTab();
}
const cleanSvody = list => (Array.isArray(list) ? list : []).filter(x => x && typeof x === 'object')
  .map(x => ({ id: String(x.id || uuid()), no: String(x.no == null ? '' : x.no), r: String(x.r == null ? '' : x.r) }));
function updateSvodyTab() { const t = $('#svodyTab'); if (t) t.textContent = 'Svody (' + svody.items.length + ')'; }
function showHromPane(which) {
  hromPane = which;
  $('#drawPane').hidden = which !== 'sketch';
  $('#svodyPane').hidden = which !== 'svody';
  document.querySelectorAll('#hromSeg input').forEach(i => { i.checked = i.value === which; });
  if (which === 'sketch') Draw.show(); else { Draw.hide(); renderSvody(); }
}
function renderSvody() {
  updateSvodyTab();
  const p = $('#svodyPane');
  if (!p) return;
  p.textContent = '';
  const items = svody.items.slice().sort((a, b) => (numVal(a.no) - numVal(b.no)) || collator.compare(a.no, b.no));
  const list = el('div', { class: 'svlist' });
  const addRow = (it) => {
    const noIn = el('input', { type: 'text', inputmode: 'numeric', 'aria-label': 'Číslo svodu', value: it.no, autocomplete: 'off' });
    noIn.addEventListener('input', () => { it.no = noIn.value.trim(); svodyChanged(); });
    const rIn = el('input', { type: 'text', inputmode: 'decimal', 'aria-label': 'Zemní odpor svodu', value: it.r, placeholder: 'Ω', autocomplete: 'off' });
    rIn.addEventListener('input', () => { it.r = rIn.value.trim(); svodyChanged(); });
    list.append(el('div', { class: 'svrow' }, noIn, rIn,
      el('button', { type: 'button', class: 'btn small icon-only danger', 'aria-label': 'Smazat svod ' + it.no, title: 'Smazat svod',
        onclick: () => { svody.items = svody.items.filter(x => x.id !== it.id); svodyChanged(); renderSvody(); } }, icon('trash'))));
    return rIn;
  };
  items.forEach(addRow);
  p.append(el('div', { class: 'svwrap' },
    el('div', { class: 'panel' },
      el('h3', null, 'Svody hromosvodu'),
      el('p', { class: 'hint' }, 'Pořadové číslo svodu a naměřený zemní odpor [Ω]. Pozice svodů zakresli v náčrtu.'),
      items.length ? el('div', { class: 'svhead' }, el('span', null, 'Č. svodu'), el('span', null, 'Zemní odpor [Ω]'), el('span')) : null,
      items.length ? list : el('p', { class: 'muted', style: 'margin-top:10px' }, 'Zatím žádné svody.'),
      el('button', { type: 'button', class: 'btn primary block', style: 'margin-top:12px', onclick: () => {
        const nums = svody.items.map(x => parseInt(x.no, 10)).filter(n => !isNaN(n));
        const it = { id: uuid(), no: String((nums.length ? Math.max(...nums) : 0) + 1), r: '' };
        svody.items.push(it); svodyChanged(); renderSvody();
        const rows = document.querySelectorAll('#svodyPane .svrow');
        for (const row of rows) if (row.firstChild.value === it.no) { row.children[1].focus(); break; }
      } }, '+ Přidat svod'))));
}

/* ---------- strom ---------- */
/* změna pořadí sourozenců o jedno místo (dir -1 nahoru, +1 dolů); pořadí se uloží do `order` všech sourozenců */
async function moveNode(id, dir) {
  const n = nodes.get(id);
  if (!n) return;
  const sib = (childMap().get(n.parentId || null) || []).slice();
  const i = sib.findIndex(x => x.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= sib.length) return;
  [sib[i], sib[j]] = [sib[j], sib[i]];
  const now = Date.now(), changed = [];
  sib.forEach((x, k) => { if (x.order !== k) { x.order = k; x.updatedAt = now; changed.push(x); } });
  try { for (const x of changed) await putNode(x); } catch (err) { alertMsg('Uložení se nezdařilo: ' + err.message); }
}
/* rodič ve stromu: přístroj chráněný chráničem visí pod chráničem, ostatní přístroje pod hlavním přístrojem rozvaděče (je-li);
   hlavní přístroj a chrániče visí přímo v rozvaděči. Datový rodič (parentId) se tím nemění. */
function treeParentId(n) {
  if (n.type !== 'circuit' || !n.device || isMainDev(n) || isPreMain(n)) return n.parentId || null;
  if (n.device.kind !== 'rcd') { const pr = protectorOf(n); if (pr) return pr.id; }
  const m = mainDevIn(n.parentId);
  return m && m !== n ? m.id : (n.parentId || null);
}
function treeAncestors(n) {
  const out = []; let id = treeParentId(n), g = 0;
  while (id && nodes.has(id) && g++ < 50) { const a = nodes.get(id); out.unshift(a); id = treeParentId(a); }
  return out;
}
function treeMap() {
  const m = new Map();
  for (const n of nodes.values()) { const k = treeParentId(n); if (!m.has(k)) m.set(k, []); m.get(k).push(n); }
  const key = n => (typeof n.order === 'number' ? n.order : n.createdAt || 0);
  for (const arr of m.values()) arr.sort((a, b) => (key(a) - key(b)) || collator.compare(a.name, b.name));
  return m;
}
function rowMain(n) {
  return el('button', { type: 'button', class: 'row-main', onclick: () => go(n.id) },
    icon(n.type, 'tico ' + n.type),
    el('span', { class: 'rtxt' }, el('div', { class: 'rname' }, n.name), summary(n) ? el('div', { class: 'rsum' }, summary(n)) : null));
}
function treeItem(n, cm) {
  const kids = cm.get(n.id) || [];
  const open = expanded.has(n.id) && kids.length > 0;
  const li = el('li');
  const row = el('div', { class: 'row' + (n.id === selId ? ' sel' : '') });
  if (kids.length) {
    row.append(el('button', {
      type: 'button', class: 'arrow', 'aria-label': (open ? 'Sbalit: ' : 'Rozbalit: ') + n.name, 'aria-expanded': String(open),
      onclick: () => { if (expanded.has(n.id)) expanded.delete(n.id); else expanded.add(n.id); saveExpanded(); renderTree(); }
    }, open ? '▾' : '▸'));
  } else row.append(el('span', { class: 'arrow ghost', 'aria-hidden': 'true' }, '▸'));
  row.append(rowMain(n));
  const pc = photoCounts.get(n.id) || 0;
  if (pc > 0) row.append(el('span', { class: 'badge', title: 'Počet fotografií' }, icon('camera'), String(pc)));
  if (n.type === 'building') row.append(el('button', { type: 'button', class: 'addbtn', 'aria-label': 'Přidat do: ' + n.name, title: 'Přidat rozvaděč', onclick: () => openAdd(n.id, 'board', 'tree') }, '+'));
  li.append(row);
  if (open) { const ul = el('ul'); kids.forEach(k => ul.append(treeItem(k, cm))); li.append(ul); }
  return li;
}
function renderTree() {
  const sc = $('#treeScroll');
  sc.textContent = '';
  const g = gate('elektro');
  if (g) { sc.append(g); return; }
  const cm = treeMap(), roots = jobRoots(cm);
  if (!roots.length) {
    sc.append(el('div', { class: 'empty' }, icon('building', 'big'),
      el('p', { class: 'e1' }, 'Zatím tu nic není.'),
      el('p', null, 'Začni přidáním budovy, potom do ní vložíš rozvaděče a přístroje (jističe, chrániče, přepěťové ochrany).')));
    return;
  }
  const ul = el('ul', { class: 'tree' });
  roots.forEach(n => ul.append(treeItem(n, cm)));
  sc.append(ul);
}

/* ---------- automatické ukládání detailu ---------- */
let saveTimer = null, dirtyId = null, savedEl = null, savedFor = null, savedT = null;
function touch(id) {
  dirtyId = id; clearTimeout(saveTimer); saveTimer = setTimeout(flush, 400);
  if (savedEl) savedEl.textContent = '';
}
async function flush() {
  clearTimeout(saveTimer); saveTimer = null;
  if (!dirtyId) return;
  const id = dirtyId; dirtyId = null;
  const n = nodes.get(id);
  if (!n) return;
  n.updatedAt = Date.now();
  try { await putNode(n); } catch (e) { return; }
  renderTree();
  if (savedEl && savedFor === id) {
    savedEl.textContent = 'Uloženo ✓';
    clearTimeout(savedT); savedT = setTimeout(() => { if (savedEl) savedEl.textContent = ''; }, 1200);
  }
}

/* ---------- detail ---------- */
/* sbalitelná sekce detailu (parametry, naměřené hodnoty); stav otevřeno / sbaleno se pamatuje po sekcích */
const foldState = (() => { try { return JSON.parse(localStorage.getItem('foldOpen') || '{}') || {}; } catch (e) { return {}; } })();
function fold(key, title, body) {
  const d = el('details', { class: 'panel lpanel fold' }, el('summary', null, el('h3', null, title)), el('div', { class: 'foldbody' }, body));
  d.open = foldState[key] !== false;
  d.addEventListener('toggle', () => { foldState[key] = d.open; try { localStorage.setItem('foldOpen', JSON.stringify(foldState)); } catch (e) {} });
  return d;
}
function field(label, control, cls) {
  return el('label', { class: 'fld' + (cls ? ' ' + cls : '') }, el('span', { class: 'flabel' }, label), control);
}
/* Pole s vlastním rozbalovacím seznamem (nabídka ze seznamů v Nastavení, lze psát i jinou hodnotu).
   Vlastní seznam funguje v každém prohlížeči a vždy ukáže celou nabídku, ne jen položky podle už zadaného textu. */
let openCombo = null;
function closeCombo() { if (openCombo) { openCombo.pop.hidden = true; openCombo.btn.setAttribute('aria-expanded', 'false'); openCombo = null; } }
document.addEventListener('pointerdown', e => { if (openCombo && !openCombo.wrap.contains(e.target)) closeCombo(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openCombo) { const b = openCombo.btn; closeCombo(); b.focus(); } });
function combo(input, listKey) {
  const label = input.getAttribute('aria-label');
  const pop = el('div', { class: 'combo-pop', role: 'listbox', 'aria-label': 'Nabídka: ' + label, hidden: true });
  const btn = el('button', { type: 'button', class: 'combo-btn', 'aria-label': 'Zobrazit nabídku: ' + label, 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }, '▾');
  const wrap = el('div', { class: 'combo' }, input, btn, pop);
  btn.addEventListener('click', () => {
    if (openCombo && openCombo.pop === pop) { closeCombo(); return; }
    closeCombo();
    pop.textContent = '';
    const items = getLists()[listKey];
    if (!items.length) pop.append(el('p', { class: 'combo-empty' }, 'Seznam je prázdný. Doplníš ho v Nastavení.'));
    items.forEach(v => pop.append(el('button', {
      type: 'button', role: 'option', 'aria-selected': String(v === input.value),
      onclick: () => { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); closeCombo(); }
    }, v)));
    pop.hidden = false; btn.setAttribute('aria-expanded', 'true');
    openCombo = { wrap, pop, btn };
    const sel = pop.querySelector('[aria-selected="true"]');
    if (sel) pop.scrollTop = Math.max(0, sel.offsetTop - 40);
  });
  return wrap;
}
function revokeThumbs() { thumbUrls.forEach(u => URL.revokeObjectURL(u)); thumbUrls = []; }

/* Zpět / Další: přepínání mezi přístroji téhož rozvaděče v pořadí ze seznamu Obsah; trasa uloží rozpracovaný detail (flush) */
function devNav(n) {
  const sib = (childMap().get(n.parentId || null) || []).filter(x => x.type === 'circuit');
  const i = sib.findIndex(x => x.id === n.id);
  const prev = i > 0 ? sib[i - 1] : null, next = i >= 0 && i < sib.length - 1 ? sib[i + 1] : null;
  const btn = (label, t) => el('button', { type: 'button', class: 'btn', disabled: !t, onclick: () => nav(hashFor(t.id)) }, label);
  return el('div', { class: 'devnav' }, btn('‹ Zpět', prev), el('span', { class: 'muted' }, i >= 0 ? (i + 1) + ' / ' + sib.length : ''), btn('Další ›', next));
}
function renderDetail() {
  openCombo = null;
  const pane = $('#detailPane');
  revokeThumbs(); pane.textContent = ''; savedEl = null; savedFor = null;
  if (gate('elektro')) { pane.append(el('div', { class: 'placeholder' })); return; }
  if (!selId) {
    pane.append(el('div', { class: 'placeholder' }, el('p', null, 'Vyber položku ve stromu vlevo.'), el('p', null, 'Nebo přidej novou budovu tlačítkem „+ Budova“ nad stromem.')));
    return;
  }
  const n = nodes.get(selId);
  if (!n) {
    pane.append(el('div', { class: 'detail' }, el('div', { class: 'placeholder' }, el('p', null, 'Položka nebyla nalezena, možná byla smazána.'))));
    return;
  }
  const d = n.device;
  const curCrumb = el('span', { class: 'cur' }, n.name);
  const crumbs = el('nav', { class: 'crumbs', 'aria-label': 'Cesta ve stromu' }, el('a', { href: '#/' }, 'Strom'));
  for (const a of ancestors(n)) crumbs.append(' › ', el('a', { href: hashFor(a.id) }, a.name));
  crumbs.append(' › ', curCrumb);

  const nameIn = el('input', { type: 'text', 'aria-label': 'Název', value: n.name, autocomplete: 'off' });
  nameIn.addEventListener('input', () => { n.name = nameIn.value; curCrumb.textContent = nameIn.value; touch(n.id); });

  const box = el('div', { class: 'detail' },
    crumbs,
    el('div', { class: 'dhead' }, icon(n.type, 'tico ' + n.type), el('h2', null, TYPE_NAME[n.type])),
    n.type === 'circuit' ? devNav(n) : null,
    el('div', { class: 'panel' }, field('Název', nameIn)));
  { const fd = feederOf(n); if (fd) { const mb = nodes.get(fd.parentId);
    box.append(el('p', { class: 'hint' }, 'Podružný rozvaděč napájený z přístroje ', el('a', { href: hashFor(fd.id) }, fd.name), mb && mb.type === 'board' ? ' v rozvaděči ' : '', mb && mb.type === 'board' ? el('a', { href: hashFor(mb.id) }, mb.name) : null, '.')); } }

  if (n.type === 'circuit') {
    // druh přístroje určuje, která pole a měřené hodnoty se ukážou; hodnoty skrytých polí zůstávají uložené
    const inp = (key, label, extra) => {
      const i = el('input', Object.assign({ type: 'text', 'aria-label': label, value: d[key] || '', autocomplete: 'off' }, extra || {}));
      i.addEventListener('input', () => { d[key] = i.value; touch(n.id); });
      return i;
    };
    const sel = (key, label, opts) => {
      const s = el('select', { 'aria-label': label });
      const all = ['', ...opts];
      if (d[key] && !all.includes(d[key])) all.push(d[key]);
      all.forEach(v => s.append(el('option', { value: v }, v || '—')));
      s.value = d[key] || '';
      s.addEventListener('change', () => { d[key] = s.value; touch(n.id); });
      return s;
    };
    const num = (key, label, aria) => field(label, inp(key, aria || label.replace(/ \[.*\]$/, ''), { inputmode: 'decimal' }));
    /* předvyplnění kabelu podle jmenovitého proudu a počtu pólů; přepíše se jen prázdné pole nebo dřívější návrh, ručně zadaný kabel zůstane */
    let lastSug = cableFor(d);
    const autoCable = () => {
      const sug = cableFor(d);
      if (sug && (!d.cable || d.cable === lastSug)) {
        d.cable = sug;
        const ci = box.querySelector('input[aria-label="Kabel"]'); if (ci) ci.value = sug;
        touch(n.id);
      }
      lastSug = sug;
    };
    const FIELDS = {
      mfr: () => field('Výrobce', combo(inp('manufacturer', 'Výrobce'), 'manufacturers'), 'full'),
      char: () => field('Charakteristika', sel('characteristic', 'Charakteristika', getLists().characteristics)),
      rcdType: () => field('Typ', combo(inp('rcdType', 'Typ chrániče', { placeholder: 'např. A' }), 'rcdTypes')),
      rated: () => { const i = inp('rated', 'Jmenovitý proud', { inputmode: 'decimal' }); i.addEventListener('input', autoCable); return field('Jmenovitý proud [A]', combo(i, 'rated')); },
      rcdIn: () => num('rcdIn', 'IΔn [mA]', 'Jmenovitý reziduální proud IΔn'),
      rcdVer: () => { if (!d.rcdVer) { d.rcdVer = 'Nezpožděný'; touch(n.id); } return field('Provedení', sel('rcdVer', 'Provedení chrániče', getLists().rcdVer)); },
      poles: () => { const s = sel('poles', 'Počet pólů', getLists().poles); s.addEventListener('change', autoCable); return field('Počet pólů', s); },
      icn: () => field('Icn [kA]', combo(inp('icn', 'Zkratová odolnost Icn', { inputmode: 'decimal' }), 'icn')),
      cable: () => field('Kabel', combo(inp('cable', 'Kabel', { placeholder: 'např. CYKY-J 3×2,5' }), 'cables'), 'full'),
      spdType: () => field('Typ SPD', sel('spdType', 'Typ SPD', getLists().spdTypes)),
      uc: () => num('uc', 'Uc [V]', 'Uc'),
      up: () => num('up', 'Up [kV]', 'Up'),
      spdIn: () => num('spdIn', 'In / Iimp [kA]', 'Svodový proud SPD'),
      spdFuse: () => field('Předřazená pojistka', combo(inp('spdFuse', 'Předřazená pojistka', { placeholder: 'např. gG 40 A' }), 'spdFuses'), 'full'),
      spdCond: () => num('spdCond', 'Průřez přívodu [mm²]', 'Průřez přívodu SPD'),
      fuseType: () => field('Typ pojistky', combo(inp('fuseType', 'Typ pojistky', { placeholder: 'např. gG' }), 'fuseTypes')),
      fuseSize: () => field('Velikost', combo(inp('fuseSize', 'Velikost pojistky', { placeholder: 'např. D02, NH00' }), 'fuseSizes')),
      main: () => {
        const c = el('input', { type: 'checkbox', 'aria-label': 'Hlavní přístroj rozvaděče' });
        c.checked = isMainDev(n);
        c.addEventListener('change', async () => {
          d.main = c.checked; if (!c.checked) d.mainRcd = false; touch(n.id);
          if (c.checked) for (const x of childMap().get(n.parentId) || []) if (x.id !== n.id && isMainDev(x)) { x.device.main = false; x.device.mainRcd = false; x.updatedAt = Date.now(); await putNode(x); }
          fillDev();
        });
        return el('label', { class: 'chk full' }, c, el('span', null, 'Hlavní přístroj rozvaděče – na přívodu před sběrnicí (vypínač, jistič nebo chránič)'));
      },
      preMain: () => {
        const c = el('input', { type: 'checkbox', 'aria-label': 'SPD před hlavním přístrojem' });
        c.checked = !!d.preMain;
        c.addEventListener('change', () => { d.preMain = c.checked; touch(n.id); });
        return el('label', { class: 'chk full' }, c, el('span', null, 'Zapojena před hlavním přístrojem – na přívodu (ve stromu pod rozvaděčem, ne pod hlavním přístrojem)'));
      },
      protBy: () => {
        const sib = (childMap().get(n.parentId) || []).filter(x => x.type === 'circuit' && x.id !== n.id && x.device && x.device.kind === 'rcd');
        const s = el('select', { 'aria-label': 'Chráněno chráničem' }, el('option', { value: '' }, sib.length ? '— žádný —' : '— v rozvaděči není chránič —'), sib.map(x => el('option', { value: x.id }, x.name)));
        s.value = protectorOf(n) ? d.rcdId : '';
        s.disabled = !sib.length;
        s.addEventListener('change', () => { d.rcdId = s.value; touch(n.id); });
        return field('Chráněno chráničem', s, 'full');
      },
    };
    const kindSel = el('select', { 'aria-label': 'Druh přístroje' }, DEVICE_KINDS.map(([k, l]) => el('option', { value: k }, l)));
    kindSel.value = d.kind;
    const devBox = el('div', { class: 'devbox' });
    const fillDev = () => {
      closeCombo();
      const L = DEVICE_LAYOUT[kindSel.value] || DEVICE_LAYOUT.mcb;
      devBox.textContent = '';
      devBox.append(
        fold('dev', 'Přístroj', [el('div', { style: 'margin-top:10px' }, field('Druh přístroje', kindSel)),
          el('div', { class: 'grid2' }, L.prot.map(k => FIELDS[k]())),
          kindSel.value === 'rcd' ? el('p', { class: 'hint', style: 'margin-top:10px' }, (() => { if (isMainDev(n)) return 'Hlavní chránič: chrání všechny přístroje v tomto rozvaděči.'; const p = protectedBy(n); return p.length ? 'Chrání: ' + p.map(x => x.name).join(', ') : 'Zatím nechrání žádný přístroj. Vazbu nastavíš u jističe v poli „Chráněno chráničem“.'; })()) : null]));
    };
    kindSel.addEventListener('change', () => { d.kind = kindSel.value; touch(n.id); fillDev(); });
    fillDev();
    box.append(devBox);
    // napájení podružného rozvaděče: přístroj se spáruje s rozvaděčem, který skutečně napájí
    const linkBox = el('div', { class: 'panel' });
    const fillLink = () => {
      linkBox.textContent = '';
      const sub = fedBoardOf(n);
      let root = n; while (root.parentId && nodes.has(root.parentId)) root = nodes.get(root.parentId);
      const chain = new Set(ancestors(n).map(a => a.id));
      const names = b => ancestors(b).filter(a => a.type === 'board').map(a => a.name).concat(b.name).join(' › ');
      const cands = [...nodes.values()].filter(b => b.type === 'board' && !chain.has(b.id) && b.id !== n.id && (() => { let r = b; while (r.parentId && nodes.has(r.parentId)) r = nodes.get(r.parentId); return r.id === root.id; })())
        .sort((a, b) => collator.compare(names(a), names(b)));
      const s = el('select', { 'aria-label': 'Napájí rozvaděč' }, el('option', { value: '' }, '— nenapájí žádný rozvaděč —'), cands.map(b => el('option', { value: b.id }, names(b))));
      s.value = sub ? sub.id : '';
      s.addEventListener('change', async () => { await linkBoard(n.id, s.value || null); fillLink(); renderTree(); });
      linkBox.append(el('h3', null, 'Napájí podružný rozvaděč'),
        el('p', { class: 'hint', style: 'margin:6px 0 10px' }, 'Spáruj přístroj s rozvaděčem, který skutečně napájí. Rozvaděč se ve stromu zobrazí pod tímto přístrojem jako podružný.'),
        field('Rozvaděč', s),
        el('div', { class: 'prow', style: 'margin-top:10px' },
          sub ? el('button', { type: 'button', class: 'btn', onclick: () => go(sub.id) }, 'Otevřít ' + sub.name) : null,
          sub ? null : el('button', { type: 'button', class: 'btn', id: 'newSub', onclick: async () => { const c = await createNode(n.id, 'board', 'Podružný rozvaděč'); if (c) { renderTree(); go(c.id); } } }, '+ Nový podružný rozvaděč')));
    };
    fillLink();
    box.append(linkBox);
  }

  const ta = el('textarea', { 'aria-label': 'Popis', placeholder: 'Popis, poznámky, zjištěné nedostatky…', value: n.description || '' });
  ta.addEventListener('input', () => { n.description = ta.value; touch(n.id); });
  savedEl = el('div', { class: 'saved', 'aria-live': 'polite' }); savedFor = n.id;
  box.append(el('div', { class: 'panel' }, field('Popis', ta), savedEl));

  if (n.type !== 'circuit') {
    const isBoard = n.type === 'board';
    const content = el('div');
    const fillKids = () => {
      const kids = childMap().get(n.id) || [];
      content.textContent = '';
      const mvBtn = (k, i, dir, txt, label) => el('button', { type: 'button', class: 'mvbtn', 'aria-label': label + ': ' + k.name, disabled: dir < 0 ? i === 0 : i === kids.length - 1,
        onclick: async () => { await moveNode(k.id, dir); fillKids(); renderTree(); } }, txt);
      content.append(kids.length ? el('ul', { class: 'clist' }, kids.map((k, i) => el('li', null, el('div', { class: 'row' }, rowMain(k),
        kids.length > 1 ? el('div', { class: 'mv' }, mvBtn(k, i, -1, '▲', 'Posunout nahoru'), mvBtn(k, i, 1, '▼', 'Posunout dolů')) : null)))) : el('p', { class: 'muted' }, 'Zatím nic nepřidáno.'));
    };
    fillKids();
    const addBld = isBoard ? null : el('button', { type: 'button', class: 'btn small', style: 'margin-bottom:8px', onclick: () => openAdd(n.id, 'board', 'tree') }, '+ Rozvaděč');
    let quick = null;
    const sec = el('section', null);
    if (isBoard) {
      // rychlé přidávání přístrojů za sebou: vybrat druh, napsat název, Enter, pole zůstane pro další
      let lastKind = 'mcb'; try { lastKind = localStorage.getItem('lastKind') || 'mcb'; } catch (e) {}
      if (!DEVICE_KINDS.some(k => k[0] === lastKind)) lastKind = 'mcb';
      const kindPick = el('select', { 'aria-label': 'Druh nového přístroje' }, DEVICE_KINDS.map(([k, l]) => el('option', { value: k }, l)));
      kindPick.value = lastKind;
      kindPick.addEventListener('change', () => { try { localStorage.setItem('lastKind', kindPick.value); } catch (e) {} });
      const inp = el('input', { type: 'text', 'aria-label': 'Název nového přístroje', placeholder: 'Název přístroje a Enter', autocomplete: 'off', enterkeyhint: 'done' });
      let busy = false;
      const addDevice = async e => {
        e.preventDefault();
        const name = inp.value.trim();
        if (!name || busy) { inp.focus(); return; }
        busy = true;
        const c = await createNode(n.id, 'circuit', name, kindPick.value);
        busy = false;
        if (c) { inp.value = ''; fillKids(); renderTree(); }
        inp.focus();
      };
      quick = el('form', { class: 'quickadd', onsubmit: addDevice }, kindPick, inp, el('button', { type: 'submit', class: 'btn' }, '+ Přístroj'));
    }
    if (isBoard) {
      // údaje o rozvaděči (naměřené hodnoty se zadávají na kartě Revize elektroinstalace)
      const b = n.board || (n.board = newBoard());
      const bin = (key, label, extra) => {
        const i = el('input', Object.assign({ type: 'text', 'aria-label': label, value: b[key] || '', autocomplete: 'off' }, extra || {}));
        i.addEventListener('input', () => { b[key] = i.value; touch(n.id); });
        return i;
      };
      const bsel = (key, label, opts, after) => {
        const s = el('select', { 'aria-label': label });
        const all = ['', ...opts];
        if (b[key] && !all.includes(b[key])) all.push(b[key]);
        all.forEach(v => s.append(el('option', { value: v }, v || '—')));
        s.value = b[key] || '';
        s.addEventListener('change', () => { b[key] = s.value; touch(n.id); if (after) after(); });
        return s;
      };
      const feedFx = feedInfo(n), lockIn = (v, label) => el('input', { type: 'text', value: v, disabled: true, 'aria-label': label });
      box.append(
        fold('board', 'Rozvaděč', el('div', { class: 'grid2', style: 'margin-top:10px' },
          field('Výrobce', combo(bin('manufacturer', 'Výrobce rozvaděče'), 'boardMakers'), 'full'),
          field('Typ', bin('type', 'Typ rozvaděče')),
          field('Výrobní číslo', bin('serial', 'Výrobní číslo')),
          field('Rok výroby', bin('year', 'Rok výroby', { inputmode: 'numeric', maxlength: '4' })),
          field('Jmenovité napětí [V]', bsel('un', 'Jmenovité napětí', getLists().boardUn)),
          field('Jmenovitý proud [A]', combo(bin('inom', 'Jmenovitý proud rozvaděče', { inputmode: 'decimal' }), 'boardIn')),
          field('Jmenovitá frekvence [Hz]', bsel('fn', 'Jmenovitá frekvence', getLists().boardFn)),
          field('Počet fází', bsel('phases', 'Počet fází', BOARD_PHASES)),
          field('Krytí (IP)', bsel('ip', 'Krytí IP', getLists().boardIp)),
          field('PEN / 2. třída', bsel('prot', 'PEN nebo 2. třída', BOARD_PROT)),
          field('Soustava', bsel('sys', 'Soustava sítě', getLists().boardSys)),
          feedFx.linked ? field('Přívod (kabel, vodič) – z přístroje', lockIn(feedFx.cable, 'Přívod rozvaděče (z přístroje)'), 'full') : field('Přívod (kabel, vodič)', combo(bin('feed', 'Přívod rozvaděče', { placeholder: 'např. CYKY-J 5×16' }), 'cables'), 'full'),
          feedFx.linked ? field('Jištění přívodu – z přístroje', lockIn(feedFx.prot, 'Jištění přívodu (z přístroje)'), 'full') : field('Jištění přívodu', bin('feedProt', 'Jištění přívodu', { placeholder: 'např. B 63 A, gG 63 A' }), 'full'),
          (() => { const c = el('input', { type: 'checkbox', 'aria-label': 'Výrobní štítek chybí' }); c.checked = !!b.noPlate; c.addEventListener('change', () => { b.noPlate = c.checked; touch(n.id); }); return el('label', { class: 'chk full' }, c, el('span', null, 'Výrobní štítek chybí')); })())));
    }
    sec.append(fold('content', 'Obsah', [addBld, quick, content]));
    box.append(sec);
  }

  const status = el('span', { class: 'pstatus', id: 'photoStatus', 'aria-live': 'polite' });
  box.append(el('section', null,
    el('div', { class: 'sec-head' }, el('h3', { id: 'photoHead' }, 'Fotografie (' + (photoCounts.get(n.id) || 0) + ')')),
    el('div', { class: 'prow' },
      el('button', { type: 'button', class: 'btn primary', onclick: () => { photoTarget = n.id; $('#fileCamera').click(); } }, icon('camera'), 'Vyfotit'),
      el('button', { type: 'button', class: 'btn', onclick: () => { photoTarget = n.id; $('#fileGallery').click(); } }, icon('image'), 'Z galerie'),
      status),
    el('div', { id: 'pgrid' })));
  if (n.type === 'board') box.append(el('button', { type: 'button', class: 'btn block', id: 'openSchema', onclick: () => nav('#/schema/' + encodeURIComponent(n.id)) }, 'Jednopólové schéma (tisk / PDF)'));
  if (n.type === 'board') box.append(el('button', { type: 'button', class: 'btn block', id: 'copyBoard', onclick: () => copyBoard(n.id) }, 'Kopírovat rozvaděč (bez naměřených hodnot)'));
  if (n.type === 'circuit') box.append(devNav(n));
  box.append(el('button', { type: 'button', class: 'btn danger block', onclick: () => deleteNode(n.id) }, 'Smazat tuto položku'));
  pane.append(box);
  renderPhotos(n.id);
}

/* ---------- přidání a smazání položky ---------- */
/* Typ nové položky se nevybírá, vyplývá z místa: do budovy rozvaděč, do rozvaděče přístroj nebo podrozvaděč.
   addMode: 'tree' (po přidání se položka otevře) | 'hrom' (budova přidaná z karty Hromosvod, zůstane se na ní);
   addEdit = id budovy při přejmenování */
let addParent = null, addType = 'building', addMode = 'tree', addEdit = null;
function openAdd(parentId, type, mode) {
  flush();
  addParent = parentId; addType = type; addMode = mode || 'tree'; addEdit = null;
  const p = parentId ? nodes.get(parentId) : null;
  $('#addTitle').textContent = type === 'building' ? 'Nová budova' : type === 'circuit' ? 'Nový přístroj' : (p && p.type === 'board' ? 'Nový podrozvaděč' : 'Nový rozvaděč');
  $('#addName').placeholder = type === 'building' ? 'např. Rodinný dům' : type === 'circuit' ? 'např. F1/3 – zásuvky' : 'např. RB1';
  $('#addDelete').hidden = true; $('#addOk').textContent = 'Přidat';
  $('#addName').value = '';
  $('#dlgAdd').showModal();
  $('#addName').focus();
}
/* vytvoří a uloží uzel; vrací ho (nebo null při chybě) */
async function createNode(parentId, type, name, kind) {
  const now = Date.now();
  const n = { id: uuid(), parentId, type, name, description: '', createdAt: now, updatedAt: now };
  if (type === 'circuit') { n.device = newDevice(); if (kind) n.device.kind = kind; }
  if (type === 'board') n.board = newBoard();
  if (type === 'building') n.jobId = activeJob;
  nodes.set(n.id, n);
  try { await putNode(n); } catch (err) { nodes.delete(n.id); alertMsg('Uložení se nezdařilo: ' + err.message); return null; }
  if (parentId) { expanded.add(parentId); for (const a of treeAncestors(n)) expanded.add(a.id); saveExpanded(); }
  return n;
}
/* kopie rozvaděče i s obsahem (podrozvaděče, přístroje); změřené hodnoty a výrobní číslo se nekopírují, fotky také ne */
const MEAS_KEYS = ['riso', 'rpe', 'zs', 'iDelta', 'tTrip', 't5', 'noTrip', 'ub', 'testBtn', 'indic'];
async function copyBoard(id) {
  const src = nodes.get(id);
  if (!src || src.type !== 'board') return;
  flush();
  const cm = childMap(), now = Date.now(), made = [];
  let seq = 0;
  const clone = (n, parentId, top) => {
    const c = JSON.parse(JSON.stringify(n));
    c.id = uuid(); idMap.set(n.id, c.id); c.parentId = parentId; c.createdAt = now + seq++; c.updatedAt = now; delete c.order;
    if (top) c.name = n.name + ' (kopie)';
    if (c.board) Object.assign(c.board, { u1: '', u2: '', u3: '', z: '' }, top ? { serial: '' } : {});
    if (c.device) MEAS_KEYS.forEach(k => { c.device[k] = ''; });
    made.push(c);
    for (const k of cm.get(n.id) || []) clone(k, c.id, false);
    return c;
  };
  const idMap = new Map();
  const top = clone(src, src.parentId, true);
  made.forEach(c => { if (c.device && c.device.rcdId) c.device.rcdId = idMap.get(c.device.rcdId) || ''; });
  const tx = db.transaction('nodes', 'readwrite');
  made.forEach(c => tx.objectStore('nodes').put(c));
  try { await txDone(tx); } catch (err) { alertMsg('Kopírování se nezdařilo: ' + err.message); return; }
  made.forEach(c => nodes.set(c.id, c));
  if (src.parentId) { expanded.add(src.parentId); saveExpanded(); }
  go(top.id);
}
/* spáruje přístroj s rozvaděčem, který napájí (podružný rozvaděč se v stromu přesune pod přístroj); boardId null = zrušit.
   Dříve spárovaný rozvaděč se vrátí do rozvaděče, ve kterém je přístroj. */
async function linkBoard(devId, boardId) {
  const dev = nodes.get(devId);
  if (!dev || dev.type !== 'circuit') return;
  const now = Date.now(), changed = [];
  const prev = fedBoardOf(dev);
  if (prev && prev.id !== boardId) { prev.parentId = dev.parentId; delete prev.order; prev.updatedAt = now; changed.push(prev); }
  if (boardId) {
    const b = nodes.get(boardId);
    if (b && b.type === 'board' && b.parentId !== dev.id) { b.parentId = dev.id; delete b.order; b.updatedAt = now; changed.push(b); }
    expanded.add(dev.id); expanded.add(dev.parentId); saveExpanded();
  }
  try { for (const x of changed) await putNode(x); } catch (err) { alertMsg('Uložení se nezdařilo: ' + err.message); }
}
function openBuilding(id) {
  const n = nodes.get(id);
  if (!n) return;
  flush();
  addEdit = id; addParent = n.parentId; addMode = 'hrom';
  $('#addTitle').textContent = 'Budova';
  $('#addName').placeholder = 'Název budovy';
  $('#addDelete').hidden = false; $('#addOk').textContent = 'Uložit';
  $('#addName').value = n.name;
  $('#dlgAdd').showModal();
  $('#addName').focus();
}
async function submitAdd(e) {
  e.preventDefault();
  const name = $('#addName').value.trim();
  if (!name) return;
  if (addEdit) {
    const b = nodes.get(addEdit);
    if (b && b.name !== name) { b.name = name; b.updatedAt = Date.now(); try { await putNode(b); } catch (err) { return; } }
    $('#dlgAdd').close(); addEdit = null;
    refreshView();
    return;
  }
  const n = await createNode(addParent, addType, name);
  if (!n) return;
  $('#dlgAdd').close();
  if (addMode === 'hrom') { setHromBld(n.id); showHromosvod(); }
  else go(n.id);   // nová položka se hned otevře v detailu
}
function alertMsg(t) { const s = $('#photoStatus'); if (s) s.textContent = t; }

/* odstraní uzly (a jejich fotky a náčrty hromosvodu); jobId = smaže i celou zakázku */
async function purge(ids, jobId) {
  clearTimeout(saveTimer); saveTimer = null; dirtyId = null;
  if (hromLoaded && ids.includes(hromLoaded)) dropHrom(false);
  const tx = db.transaction(['nodes', 'photos', 'drawings', 'jobs'], 'readwrite');
  const ns = tx.objectStore('nodes'), ps = tx.objectStore('photos'), idx = ps.index('nodeId'), ds = tx.objectStore('drawings');
  for (const i of ids) {
    ns.delete(i); ds.delete(sketchId(i)); ds.delete(svodyId(i));
    const kr = idx.getAllKeys(i);
    kr.onsuccess = () => kr.result.forEach(k => ps.delete(k));
  }
  if (jobId) tx.objectStore('jobs').delete(jobId);
  await txDone(tx);
  ids.forEach(i => { nodes.delete(i); photoCounts.delete(i); expanded.delete(i); });
  if (jobId) jobs.delete(jobId);
  saveExpanded();
}
async function deleteNode(id) {
  const n = nodes.get(id);
  if (!n) return;
  const ids = descendantIds(id);
  if (!confirm(`Smazat „${n.name}“ včetně ${ids.length - 1} podřízených položek, všech jejich fotografií${n.type === 'building' ? ' a náčrtu hromosvodu se svody' : ''}? Nelze vrátit.`)) return;
  await purge(ids);
  if (parseHash().v === 'tree') go(n.parentId && nodes.has(n.parentId) ? n.parentId : null);
  else refreshView();
}

/* ---------- zakázky ---------- */
const jobSub = j => [j.number ? 'Zakázka ' + j.number : '', j.address, j.ico ? 'IČO ' + j.ico : ''].filter(Boolean).join(' · ');
function selectJob(id) {
  const j = jobs.get(id);
  if (!j) return;
  setActiveJob(id);
  nav(j.elektro ? '#/' : '#/hromosvod');
}
function renderJobs() {
  const v = $('#jobsView');
  v.textContent = '';
  const list = [...jobs.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const wrap = el('div', { class: 'jobwrap' });
  if (!list.length) {
    wrap.append(el('div', { class: 'empty' }, icon('clipboard', 'big'),
      el('p', { class: 'e1' }, 'Zatím tu není žádná zakázka.'),
      el('p', null, 'Vytvoř ji tlačítkem „+ Zakázka“ nahoře. Po jejím výběru se načte do karet Elektroinstalace a Hromosvod.')));
  } else {
    wrap.append(el('p', { class: 'hint', style: 'margin:0 2px 10px' }, 'Klepnutím vybereš zakázku. Vybraná zakázka se načte do karet Elektroinstalace a Hromosvod.'));
    const ul = el('ul', { class: 'joblist' });
    for (const j of list) {
      const act = j.id === activeJob, sub = jobSub(j);
      ul.append(el('li', { class: 'job' + (act ? ' active' : '') },
        el('button', { type: 'button', class: 'job-main', 'aria-current': act ? 'true' : null, onclick: () => selectJob(j.id) },
          el('span', { class: 'jtxt' },
            el('div', { class: 'jname' }, j.customer),
            sub ? el('div', { class: 'jsub' }, sub) : null,
            el('div', { class: 'jtags' }, j.elektro ? el('span', { class: 'tag' }, 'Elektroinstalace') : null, j.hromosvod ? el('span', { class: 'tag' }, 'Hromosvod') : null)),
          act ? el('span', { class: 'jcheck', title: 'Vybraná zakázka' }, icon('check')) : null),
        el('div', { class: 'jbtns' },
          el('button', { type: 'button', class: 'btn small', onclick: () => openJob(j.id) }, 'Upravit'))));
    }
    wrap.append(ul);
  }
  v.append(wrap);
}
let jobEdit = null;
function openJob(id) {
  jobEdit = id ? jobs.get(id) || null : null;
  const j = jobEdit;
  $('#jobTitle').textContent = j ? 'Upravit zakázku' : 'Nová zakázka';
  $('#jobCustomer').value = j ? j.customer : '';
  $('#jobAddress').value = j ? j.address : '';
  $('#jobIco').value = j ? j.ico : '';
  $('#jobNumber').value = j ? j.number : '';
  $('#jobElektro').checked = j ? j.elektro : true;
  $('#jobHromosvod').checked = j ? j.hromosvod : false;
  $('#jobDelete').hidden = !j;
  $('#jobMsg').textContent = '';
  $('#dlgJob').showModal();
  $('#jobCustomer').focus();
}
async function submitJob(e) {
  e.preventDefault();
  const msg = t => { $('#jobMsg').textContent = t; };
  const customer = $('#jobCustomer').value.trim(), address = $('#jobAddress').value.trim(), number = $('#jobNumber').value.trim();
  const ico = $('#jobIco').value.replace(/\s+/g, '');
  const elektro = $('#jobElektro').checked, hromosvod = $('#jobHromosvod').checked;
  if (!customer) { msg('Vyplň název zákazníka.'); $('#jobCustomer').focus(); return; }
  if (ico && !/^\d{8}$/.test(ico)) { msg('IČO má mít 8 číslic.'); $('#jobIco').focus(); return; }
  if (!elektro && !hromosvod) { msg('Vyber alespoň jeden druh revize.'); return; }
  const now = Date.now();
  const j = jobEdit ? Object.assign({}, jobEdit) : { id: uuid(), createdAt: now };
  Object.assign(j, { customer, address, ico, number, elektro, hromosvod, updatedAt: now });
  try { await putJob(j); } catch (err) { msg('Uložení se nezdařilo: ' + err.message); return; }
  const isNew = !jobEdit;
  jobs.set(j.id, j);
  if (isNew) setActiveJob(j.id);
  $('#dlgJob').close();
  jobEdit = null;
  route(true);
}
async function deleteJob() {
  const j = jobEdit;
  if (!j) return;
  const roots = [...nodes.values()].filter(n => n.type === 'building' && !n.parentId && n.jobId === j.id);
  const ids = roots.flatMap(r => descendantIds(r.id));
  if (!confirm(`Smazat zakázku „${j.customer}“ včetně ${roots.length} budov, ${ids.length - roots.length} dalších položek, všech fotografií a náčrtů hromosvodu? Nelze vrátit.`)) return;
  await purge(ids, j.id);
  if (activeJob === j.id) setActiveJob(null);
  $('#dlgJob').close();
  jobEdit = null;
  route(true);
}

/* ---------- fotky ---------- */
let photoTarget = null;
async function getPhotos(nodeId) {
  const tx = db.transaction('photos');
  const recs = await reqP(tx.objectStore('photos').index('nodeId').getAll(nodeId));
  return recs.sort((a, b) => (a.createdAt - b.createdAt) || (a.id < b.id ? -1 : 1));
}
let renderedPhotos = [];
async function renderPhotos(nodeId) {
  const recs = await getPhotos(nodeId);
  if (selId !== nodeId) return;
  const grid = $('#pgrid'), head = $('#photoHead');
  if (!grid) return;
  revokeThumbs();
  renderedPhotos = recs;
  photoCounts.set(nodeId, recs.length);
  head.textContent = 'Fotografie (' + recs.length + ')';
  grid.textContent = '';
  let missing = false;
  recs.forEach((r, i) => {
    const url = URL.createObjectURL(r.thumb || r.blob); thumbUrls.push(url);
    if (!r.thumb && r.blob.size > THUMB_MIN_BYTES) missing = true;
    grid.append(el('button', { type: 'button', class: 'thumb', 'aria-label': 'Fotografie ' + (i + 1) + (r.caption ? ': ' + r.caption : ''), onclick: () => openViewer(recs, i) },
      el('img', { src: url, alt: r.caption || 'Fotografie', loading: 'lazy' }), r.caption ? el('span', { class: 'cap' }, r.caption) : null));
  });
  if (missing) fillThumbs(recs, nodeId);
}

/* Fotky se ukládají v původním rozlišení a kvalitě, tak jak je dodal fotoaparát (žádné zmenšování).
   Pro rychlé a úsporné zobrazení mřížky se k nim ukládá i malý náhled (thumb). */
const THUMB_MIN_BYTES = 300000, THUMB_SIDE = 480;
async function openImage(blob) {
  try { return { src: await createImageBitmap(blob, { imageOrientation: 'from-image' }), cleanup() {} }; }
  catch (e) {
    const url = URL.createObjectURL(blob);
    const src = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('Obrázek nelze načíst.')); im.src = url; });
    return { src, cleanup() { URL.revokeObjectURL(url); } };
  }
}
function canvasBlob(src, maxSide, quality) {
  const w = src.width || src.naturalWidth, h = src.height || src.naturalHeight;
  const k = maxSide ? Math.min(1, maxSide / Math.max(w, h)) : 1;
  const cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k));
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch); g.drawImage(src, 0, 0, cw, ch);
  return new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('Převod na JPEG selhal.'))), 'image/jpeg', quality));
}
async function makeThumb(blob) {
  const im = await openImage(blob);
  try { return await canvasBlob(im.src, THUMB_SIDE, 0.75); } finally { if (im.src.close) im.src.close(); im.cleanup(); }
}
/* vrací { blob (originál), thumb } */
async function preparePhoto(file) {
  const im = await openImage(file);
  try {
    const keep = /^image\/(jpeg|png|webp)$/.test(file.type);
    const blob = keep ? file : await canvasBlob(im.src, 0, 0.95);
    const thumb = (blob.size > THUMB_MIN_BYTES) ? await canvasBlob(im.src, THUMB_SIDE, 0.75) : null;
    return { blob, thumb };
  } finally { if (im.src.close) im.src.close(); im.cleanup(); }
}
let thumbBusy = false;
async function fillThumbs(recs, nodeId) {
  if (thumbBusy) return;
  thumbBusy = true;
  let any = false;
  try {
    for (const r of recs) {
      if (r.thumb || r.blob.size <= THUMB_MIN_BYTES) continue;
      try {
        r.thumb = await makeThumb(r.blob);
        const tx = db.transaction('photos', 'readwrite'); tx.objectStore('photos').put(r); await txDone(tx);
        any = true;
      } catch (e) { r.thumb = null; }
    }
  } finally { thumbBusy = false; }
  if (any && selId === nodeId) renderPhotos(nodeId);
}
let persistAsked = false;
async function addPhotos(files) {
  const id = (photoTarget && nodes.has(photoTarget)) ? photoTarget : selId;
  photoTarget = null;
  if (!id || !files.length) return 0;
  const status = $('#photoStatus');
  if (status) status.textContent = 'Ukládám ' + files.length + ' fot…';
  if (!persistAsked) { persistAsked = true; try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} }
  let failed = 0;
  for (const f of files) {
    try {
      const { blob, thumb } = await preparePhoto(f);
      const tx = db.transaction('photos', 'readwrite');
      tx.objectStore('photos').put({ id: uuid(), nodeId: id, blob, thumb, caption: '', createdAt: Date.now() });
      await txDone(tx);
      photoCounts.set(id, (photoCounts.get(id) || 0) + 1);
    } catch (e) { failed++; }
  }
  renderTree();
  if (selId === id) await renderPhotos(id);
  const st = $('#photoStatus');
  if (st) st.textContent = failed ? 'Nepodařilo se uložit: ' + failed : '';
  return files.length - failed;
}

/* prohlížeč fotek */
const pv = { list: [], i: 0, url: null, dirty: false };
function pvShow() {
  const r = pv.list[pv.i];
  if (pv.url) URL.revokeObjectURL(pv.url);
  pv.url = URL.createObjectURL(r.blob);
  $('#pvImg').src = pv.url;
  $('#pvCount').textContent = (pv.i + 1) + ' / ' + pv.list.length;
  $('#pvCaption').value = r.caption || '';
  pv.dirty = false;
  $('#pvPrev').disabled = pv.i === 0;
  $('#pvNext').disabled = pv.i === pv.list.length - 1;
}
async function pvSaveCaption() {
  const r = pv.list[pv.i];
  if (!pv.dirty || !r) return;
  pv.dirty = false;
  r.caption = $('#pvCaption').value.trim();
  const tx = db.transaction('photos', 'readwrite');
  tx.objectStore('photos').put(r);
  await txDone(tx);
}
function openViewer(list, i) { pv.list = list; pv.i = i; pvShow(); $('#dlgPhoto').showModal(); }
async function pvMove(d) { await pvSaveCaption(); const j = pv.i + d; if (j < 0 || j >= pv.list.length) return; pv.i = j; pvShow(); }
async function pvDelete() {
  const r = pv.list[pv.i];
  if (!r || !confirm('Smazat tuto fotografii?')) return;
  pv.dirty = false;
  const tx = db.transaction('photos', 'readwrite');
  tx.objectStore('photos').delete(r.id);
  await txDone(tx);
  pv.list.splice(pv.i, 1);
  if (!pv.list.length) { $('#dlgPhoto').close(); return; }
  pv.i = Math.min(pv.i, pv.list.length - 1); pvShow();
}

/* ---------- nastavení ---------- */
function renderSettings() {
  const v = $('#setView');
  v.textContent = '';
  const theme = getTheme();
  const opts = [['auto', 'Auto', 'auto'], ['light', 'Světlý', 'sun'], ['dark', 'Tmavý', 'moon']];
  const seg = el('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Vzhled' }, opts.map(([val, label, ic]) =>
    el('label', null, el('input', { type: 'radio', name: 'theme', value: val, checked: theme === val || (val === 'auto' && theme !== 'light' && theme !== 'dark'),
      onchange: () => { try { localStorage.setItem('theme', val); } catch (e) {} applyTheme(val); } }), el('span', null, icon(ic), label))));
  v.append(
    el('div', { class: 'panel' }, el('h3', null, 'Vzhled'), el('div', { style: 'margin:10px 0 8px' }, seg), el('p', { class: 'hint' }, 'Auto se řídí nastavením zařízení.')),
    el('div', { class: 'panel' }, el('h3', null, 'Záloha a přenos dat'), el('p', { class: 'hint', style: 'margin:6px 0 10px' }, 'Záloha všech zakázek, položek, fotografií, náčrtů a svodů do souboru, nebo načtení ze souboru.'),
      el('button', { type: 'button', class: 'btn', id: 'bkOpen', onclick: openBackup }, 'Záloha…')),
    el('div', { class: 'panel' }, el('h3', null, 'Ukázková zakázka'), el('p', { class: 'hint', style: 'margin:6px 0 10px' }, 'Vloží zakázku se všemi poli: hlavní rozvaděč, dva podružné rozvaděče a přístroje všech druhů, aby šel vidět protokol i schéma. Při dalším vložení se ukázka nahradí novou. Smažeš ji jako každou jinou zakázku.'),
      el('button', { type: 'button', class: 'btn', id: 'demoBtn', onclick: createDemo }, 'Vložit ukázkovou zakázku')),
    el('div', { class: 'listshead' }, el('h3', null, 'Seznam voleb'), el('p', { class: 'hint' }, 'Změna seznamu nemění hodnoty, které už jsou zadané u přístrojů.')));
  for (const key in LIST_DEFS) v.append(listPanel(key));
  v.append(el('p', { class: 'foot' }, 'Revizník · verze ' + VERSION + ' (' + BUILD_DATE + ')'));
}
function listPanel(key) {
  const def = LIST_DEFS[key];
  const rows = el('div', { class: 'lrows' });
  const cnt = el('span', { class: 'lcount' });
  const msg = el('p', { class: 'msg', 'aria-live': 'polite' });
  const inp = el('input', { type: 'text', placeholder: 'Nová položka…', 'aria-label': 'Nová položka: ' + def.title, autocomplete: 'off' });
  const dup = (arr, val, skip) => arr.findIndex((x, i) => i !== skip && x.toLowerCase() === val.toLowerCase()) >= 0;
  function draw() {
    const items = getLists()[key];
    rows.textContent = ''; cnt.textContent = String(items.length);
    items.forEach((val, idx) => {
      const ri = el('input', { type: 'text', value: val, 'aria-label': 'Položka ' + val, autocomplete: 'off' });
      ri.addEventListener('change', () => {
        const nv = ri.value.trim(), all = getLists(), arr = all[key];
        if (!nv) { msg.textContent = 'Prázdnou položku nelze uložit.'; ri.value = arr[idx]; return; }
        if (dup(arr, nv, idx)) { msg.textContent = `Položka „${nv}“ už v seznamu je.`; ri.value = arr[idx]; return; }
        const edited = arr.slice(); edited[idx] = nv;
        const sorted = def.sort === 'none' ? edited : sortList(key, edited.slice());
        all[key] = sorted;
        saveLists(all); msg.textContent = '';
        if (sorted.join('\u0000') !== edited.join('\u0000')) draw();
      });
      rows.append(el('div', { class: 'lrow' }, ri,
        el('button', { type: 'button', class: 'btn small icon-only danger', 'aria-label': 'Smazat položku ' + val, title: 'Smazat položku',
          onclick: () => { const all = getLists(); all[key].splice(idx, 1); saveLists(all); msg.textContent = ''; draw(); } }, icon('trash'))));
    });
  }
  function add(e) {
    e.preventDefault();
    const val = inp.value.trim(), all = getLists();
    if (!val) { msg.textContent = 'Prázdnou položku nelze uložit.'; inp.focus(); return; }
    if (dup(all[key], val, -1)) { msg.textContent = `Položka „${val}“ už v seznamu je.`; inp.focus(); return; }
    all[key].push(val); sortList(key, all[key]); saveLists(all);
    inp.value = ''; msg.textContent = ''; draw(); inp.focus();
  }
  draw();
  return el('details', { class: 'panel lpanel', 'data-list': key },
    el('summary', null, el('h3', null, def.title), cnt),
    el('p', { class: 'hint' }, def.hint), rows,
    el('form', { class: 'ladd', onsubmit: add }, inp, el('button', { type: 'submit', class: 'btn' }, 'Přidat')),
    msg,
    el('div', { class: 'lfoot' }, el('button', { type: 'button', class: 'btn small', onclick: () => {
      if (!confirm('Obnovit výchozí hodnoty seznamu „' + def.title + '“?')) return;
      const all = getLists(); all[key] = def.def.slice(); saveLists(all); msg.textContent = ''; draw();
    } }, 'Výchozí')));
}

/* ---------- záloha ---------- */
let pendingFile = null;
const bkMsg = t => { $('#bkMsg').textContent = t; };
const mb = bytes => (bytes / 1048576).toFixed(1).replace('.', ',');
async function openBackup() {
  flush();
  pendingFile = null; $('#bkReady').hidden = true; bkMsg('');
  $('#dlgBackup').showModal();
  try {
    const tx = db.transaction('photos');
    const cnt = await reqP(tx.objectStore('photos').count());
    let text = `Zakázek: ${jobs.size}, položek: ${nodes.size}, fotografií: ${cnt}.`;
    try {
      if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e && e.usage) text += ` Využito přibližně ${mb(e.usage)} MB.`; }
    } catch (e) {}
    $('#bkInfo').textContent = text + ' Součástí zálohy jsou i seznamy voleb, náčrty a svody hromosvodu. Data jsou uložena jen v tomto zařízení – zálohuj je pravidelně.';
  } catch (e) { $('#bkInfo').textContent = 'Počet položek se nepodařilo zjistit.'; }
}
const pad2 = n => String(n).padStart(2, '0');
function dateStamp() { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
async function createBackup(withPhotos) {
  pendingFile = null; $('#bkReady').hidden = true; bkMsg('Vytvářím soubor…');
  const btns = [$('#bkCreate'), $('#bkCreateStruct')]; btns.forEach(b => b.disabled = true);
  try {
    await flush();
    Draw.save(); await saveSvodyNow();
    const drawings = await reqP(db.transaction('drawings').objectStore('drawings').getAll());
    const parts = ['{"app":"reviznik","version":3,"exportedAt":' + Date.now() + ',"jobs":' + JSON.stringify([...jobs.values()]) +
      ',"nodes":' + JSON.stringify([...nodes.values()]) +
      ',"settings":' + JSON.stringify(getLists()) + ',"drawings":' + JSON.stringify(drawings) + ',"photos":['];
    if (withPhotos) {
      const keys = await reqP(db.transaction('photos').objectStore('photos').getAllKeys());
      for (let i = 0; i < keys.length; i++) {
        bkMsg(`Vytvářím soubor… ${i + 1}/${keys.length}`);
        const r = await reqP(db.transaction('photos').objectStore('photos').get(keys[i]));
        if (!r) continue;
        const data = await blobToDataURL(r.blob);
        parts.push((i ? ',' : '') + JSON.stringify({ id: r.id, nodeId: r.nodeId, caption: r.caption || '', createdAt: r.createdAt, data }));
      }
    }
    parts.push(']}');
    pendingFile = new File(parts, (withPhotos ? 'reviznik-zaloha-' : 'reviznik-struktura-') + dateStamp() + '.json', { type: 'application/json' });
    $('#bkReady').hidden = false;
    bkMsg(`Soubor je hotový (${mb(pendingFile.size)} MB). Uložíš nebo sdílíš ho tlačítkem „2. Uložit / sdílet soubor“.`);
  } catch (e) { bkMsg('Vytvoření souboru se nezdařilo: ' + e.message); }
  finally { btns.forEach(b => b.disabled = false); }
}
/* soubor se na mobilu nabídne přes systémové sdílení; na počítači (kde Windows sdílení často selže s „Access denied“) se rovnou stáhne,
   stejně jako když sdílení selže z jiného důvodu než zrušení uživatelem */
const isMobileDevice = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/i.test(navigator.platform));
function downloadFile(f) {
  const url = URL.createObjectURL(f);
  const a = el('a', { href: url, download: f.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
async function deliverFile(f) {
  if (isMobileDevice() && navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return true; }
    catch (e) { if (e && e.name === 'AbortError') return false; }
  }
  downloadFile(f);
  return true;
}
async function shareBackup() {
  if (!pendingFile) return;
  try { await deliverFile(pendingFile); } catch (e) { bkMsg('Uložení se nezdařilo: ' + e.message); }
}
function dataUrlToBlob(s) {
  const m = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(s || '');
  if (!m) throw new Error('Neplatná fotografie v záloze.');
  const bin = atob(m[3]), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: m[1] || 'image/jpeg' });
}
async function importFile(file) {
  bkMsg('');
  let data = null;
  try { data = JSON.parse(await file.text()); } catch (e) {}
  if (!data || typeof data !== 'object' || data.app !== 'reviznik' || !Array.isArray(data.nodes)) { bkMsg('Soubor není záloha této aplikace.'); return; }
  if (!confirm('Načíst data ze souboru? Nové položky se přidají. U existujících položek se použije novější verze, nic se nemaže.')) return;
  bkMsg('Načítám…');
  try {
    await flush();
    let added = 0, updated = 0, kept = 0, newPhotos = 0, newOpts = 0, newJobs = 0, newDraws = 0;
    Draw.save(); await saveSvodyNow();   // rozpracovaný náčrt a svody se uloží, aby šly porovnat s tím ze souboru
    const writes = [];
    for (const x of data.nodes) {
      if (!x || !x.id || !TYPE_NAME[x.type]) continue;
      const n = normalizeNode(x), loc = nodes.get(n.id);
      if (!loc) { writes.push(n); added++; }
      else if (n.updatedAt > (loc.updatedAt || 0)) {
        if (!n.jobId && loc.jobId) n.jobId = loc.jobId;   // stará záloha nezná zakázku
        writes.push(n); updated++;
      }
      else kept++;
    }
    const jobWrites = [];
    for (const x of Array.isArray(data.jobs) ? data.jobs : []) {
      if (!x || !x.id) continue;
      const j = normalizeJob(x), loc = jobs.get(j.id);
      if (!loc || j.updatedAt > (loc.updatedAt || 0)) { jobWrites.push(j); if (!loc) newJobs++; }
    }
    // náčrty a svody po budovách (starší záloha: jediný náčrt „main“ a „svody“, přiřadí je migrate())
    const localDraw = new Map((await reqP(db.transaction('drawings').objectStore('drawings').getAll())).map(r => [r.id, r]));
    const drawWrites = [];
    const incoming = Array.isArray(data.drawings) ? data.drawings.slice() : [];
    if (data.drawing && Array.isArray(data.drawing.strokes)) incoming.push({ id: 'main', strokes: data.drawing.strokes, updatedAt: data.drawing.updatedAt });
    if (data.svody && Array.isArray(data.svody.items)) incoming.push({ id: 'svody', items: data.svody.items, updatedAt: data.svody.updatedAt });
    for (const r of incoming) {
      if (!r || typeof r.id !== 'string' || !/^(sketch:.+|svody:.+|main|svody)$/.test(r.id)) continue;
      const loc = localDraw.get(r.id);
      if (loc && (r.updatedAt || 0) <= (loc.updatedAt || 0)) continue;
      drawWrites.push(r.id.startsWith('sketch:') || r.id === 'main'
        ? { id: r.id, strokes: Array.isArray(r.strokes) ? r.strokes : [], updatedAt: r.updatedAt || 0 }
        : { id: r.id, items: cleanSvody(r.items), updatedAt: r.updatedAt || 0 });
      newDraws++;
    }
    const have = new Set(await reqP(db.transaction('photos').objectStore('photos').getAllKeys()));
    const photoWrites = [];
    for (const p of Array.isArray(data.photos) ? data.photos : []) {
      if (!p || !p.id || have.has(p.id)) continue;
      try { photoWrites.push({ id: String(p.id), nodeId: String(p.nodeId), caption: String(p.caption || ''), createdAt: p.createdAt || Date.now(), blob: dataUrlToBlob(p.data) }); have.add(p.id); newPhotos++; } catch (e) {}
    }
    const tx = db.transaction(['nodes', 'photos', 'jobs', 'drawings'], 'readwrite');
    writes.forEach(n => tx.objectStore('nodes').put(n));
    photoWrites.forEach(p => tx.objectStore('photos').put(p));
    jobWrites.forEach(j => tx.objectStore('jobs').put(j));
    drawWrites.forEach(r => tx.objectStore('drawings').put(r));
    await txDone(tx);
    if (data.settings && typeof data.settings === 'object') {
      const lists = getLists();
      for (const key in LIST_DEFS) {
        const inc = Array.isArray(data.settings[key]) ? data.settings[key] : [];
        for (const raw of inc) {
          const v = String(raw).trim();
          if (v && !lists[key].some(x => x.toLowerCase() === v.toLowerCase())) { lists[key].push(v); newOpts++; }
        }
        sortList(key, lists[key]);
      }
      if (newOpts) saveLists(lists);
    }
    await loadAll();
    await migrate();
    dropHrom(false);   // náčrt a svody se načtou znovu z databáze (už jsou uložené)
    if (activeJob && !jobs.has(activeJob)) setActiveJob(null);
    route(true);
    bkMsg(`Hotovo. Nových zakázek: ${newJobs}, nových položek: ${added}, aktualizovaných: ${updated}, ponechaných (místní je novější): ${kept}, nových fotografií: ${newPhotos}.` +
      (newOpts ? ` Nových voleb v seznamech: ${newOpts}.` : '') + (newDraws ? ` Náčrtů a seznamů svodů z (novějšího) souboru: ${newDraws}.` : ''));
  } catch (e) { bkMsg('Načtení se nezdařilo: ' + e.message); }
}


/* ---------- měřicí protokol (tisk / uložení do PDF) ---------- */
const KIND_SHORT = { mcb: 'Jistič', rcd: 'RCD', rcbo: 'RCBO', spd: 'SPD', fuse: 'Pojistka', other: 'Jiný' };
const PROT_GROUPS = [
  ['Obvod / přívod', [['utest', 'U zk. [V]'], ['riso', 'Riso [MΩ]'], ['rpe', 'Rpe [Ω]'], ['zs', 'Zs [Ω]']]],
  ['Chránič', [['iDelta', 'IΔ [mA]'], ['tTrip', 't 1×IΔn [ms]'], ['t5', 't 5×IΔn [ms]'], ['noTrip', '0,5×IΔn'], ['ub', 'Ub [V]'], ['testBtn', 'TEST']]],
  ['SPD', [['indic', 'Indikace']]]
];
function deviceParams(d, dn) {
  const t = k => String(d[k] || '').trim();
  const u = (k, unit, pre) => (t(k) ? (pre ? pre + ' ' : '') + t(k) + ' ' + unit : '');
  const A = u('rated', 'A'), ch = t('characteristic');
  const chA = ch && t('rated') ? ch + t('rated') : (ch || A);
  let p;
  if (d.kind === 'rcd') p = [t('manufacturer'), t('rcdType') && 'typ ' + t('rcdType'), A, u('rcdIn', 'mA', 'IΔn'), t('rcdVer'), t('poles')];
  else if (d.kind === 'rcbo') p = [t('manufacturer'), chA, t('rcdType') && 'typ ' + t('rcdType'), u('rcdIn', 'mA', 'IΔn'), t('rcdVer'), t('poles'), u('icn', 'kA', 'Icn'), t('cable')];
  else if (d.kind === 'spd') p = [t('manufacturer'), t('spdType'), t('poles'), u('uc', 'V', 'Uc'), u('up', 'kV', 'Up'), u('spdIn', 'kA', 'In/Iimp'), u('spdCond', 'mm²', 'přívod'), t('spdFuse') && 'pojistka ' + t('spdFuse')];
  else if (d.kind === 'fuse') p = [t('manufacturer'), t('fuseType'), t('fuseSize'), A, t('cable')];
  else if (d.kind === 'other') p = [t('manufacturer'), A, t('poles'), t('cable')];
  else if (d.kind === 'switch') p = [t('manufacturer'), A, t('poles')];
  else p = [t('manufacturer'), chA, t('poles'), u('icn', 'kA', 'Icn'), t('cable')];
  if (dn) {
    if (isMainDev(dn)) p.push(mainName(d));
    else if (isPreMain(dn)) p.push('před hlavním přístrojem');
    else { const mr = mainRcdIn(dn.parentId), pr = protectorOf(dn), lab = x => splitDesig(x.name) + (x.device.rcdIn ? ' (' + x.device.rcdIn + ' mA)' : ''); const L = [mr, pr].filter(Boolean).map(lab); if (L.length) p.push('chráněn ' + L.join(', ')); }
  }
  return p.filter(Boolean).join(', ');
}
function boardHasData(b) { return !!b && Object.keys(newBoard()).some(k => b[k] === true || (typeof b[k] === 'string' && b[k].trim())); }
/* údaje o rozvaděči a jeho naměřené hodnoty (napětí L2, L3 jen u 3fáz, impedance jen když není 2. třída) */
function protBoardInfo(b, feedTxt, feed) {
  const t = k => String(b[k] || '').trim(), three = b.phases === '3fáz', cls2 = b.prot === '2. třída';
  const data = [...(feedTxt ? [['Napájen z', feedTxt]] : []), ['Soustava', t('sys')], ['Přívod', feed ? feed.cable : t('feed')], ['Jištění přívodu', feed ? feed.prot : t('feedProt')], ...(b.noPlate ? [['Štítek', 'chybí']] : []), ['Výrobce', t('manufacturer')], ['Typ', t('type')], ['Výrobní číslo', t('serial')], ['Rok výroby', t('year')], ['Un [V]', t('un')], ['In [A]', t('inom')],
    ['f [Hz]', t('fn')], ['Fáze', t('phases')], ['IP', t('ip')], ['PEN / 2. třída', t('prot')]];
  const meas = [['U L1 [V]', t('u1')]];
  if (three) meas.push(['U L2 [V]', t('u2')], ['U L3 [V]', t('u3')]);
  meas.push(['Z [Ω]', cls2 ? '–' : t('z')]);
  const tbl = (cols, cls) => el('table', { class: cls }, el('thead', null, el('tr', null, cols.map(([l]) => el('th', { class: 'col' }, l)))), el('tbody', null, el('tr', null, cols.map(([, v]) => el('td', { class: 'val' }, v)))));
  return el('div', { class: 'pboard' }, tbl(data, 'pbdata'), tbl(meas, 'pbmeas'));
}
function protTable(title, devs, board, feedTxt, feed) {
  const head1 = el('tr', null, el('th', { rowspan: '2' }, 'Označení'), el('th', { rowspan: '2' }, 'Druh'), el('th', { rowspan: '2', class: 'pparams' }, 'Parametry'),
    PROT_GROUPS.map(([g, cols]) => el('th', { colspan: String(cols.length), class: 'grp' }, g)));
  const head2 = el('tr', null, PROT_GROUPS.map(([, cols]) => cols.map(([, label]) => el('th', { class: 'col' }, label))));
  const rows = devs.map(n => {
    const d = n.device || newDevice(), meas = (DEVICE_LAYOUT[d.kind] || DEVICE_LAYOUT.mcb).meas;
    return el('tr', null, el('td', { class: 'pname' }, n.name), el('td', null, KIND_SHORT[d.kind] || ''), el('td', { class: 'pparams' }, deviceParams(d, n)),
      PROT_GROUPS.map(([, cols]) => cols.map(([k]) => (meas.includes(k)
        ? el('td', { class: 'val' }, String(d[k] || '').trim())
        : el('td', { class: 'val na' }, '–')))));
  });
  return el('section', { class: 'ptable' }, el('h3', null, title), board ? protBoardInfo(board, feedTxt, feed) : null,
    devs.length ? el('table', null, el('thead', null, head1, head2), el('tbody', null, rows)) : null);
}
/* výběr rozvaděčů do měřicího protokolu: zaškrtávací seznam, výchozí je vše */
function protBoards() {
  const cm = childMap(), out = [];
  const walk = (node, depth) => {
    for (const k of cm.get(node.id) || []) {
      if (k.type === 'board') { out.push({ n: k, depth }); walk(k, depth + 1); }
      else if (k.type === 'circuit') for (const s of cm.get(k.id) || []) if (s.type === 'board') { out.push({ n: s, depth: depth + 1 }); walk(s, depth + 2); }
    }
  };
  for (const b of jobRoots(cm)) walk(b, 0);
  return out;
}
function openProtPick() {
  const list = protBoards().filter(x => (childMap().get(x.n.id) || []).some(c => c.type === 'circuit') || boardHasData(x.n.board));
  const dlg = el('dialog', { 'aria-labelledby': 'ppTitle' });
  const close = () => { dlg.close(); dlg.remove(); };
  const boxes = list.map(x => { const c = el('input', { type: 'checkbox', 'aria-label': x.n.name }); c.checked = !protSel || protSel.has(x.n.id); return { c, id: x.n.id }; });
  const msg = el('p', { class: 'msg', 'aria-live': 'polite' });
  const setAll = v => boxes.forEach(b => { b.c.checked = v; });
  dlg.append(el('form', { autocomplete: 'off', onsubmit: e => {
      e.preventDefault();
      const ids = boxes.filter(b => b.c.checked).map(b => b.id);
      if (!ids.length) { msg.textContent = 'Vyber alespoň jeden rozvaděč.'; return; }
      protSel = ids.length === boxes.length ? null : new Set(ids);
      close(); nav('#/protokol');
    } },
    el('h2', { id: 'ppTitle' }, 'Měřicí protokol'),
    list.length ? el('p', { class: 'hint' }, 'Zaškrtni rozvaděče, které se mají do protokolu zahrnout.') : el('p', { class: 'hint' }, 'Zatím není co vypsat. Přidej přístroje do rozvaděčů.'),
    list.length ? el('div', { class: 'btnrow', style: 'margin-top:10px' },
      el('button', { type: 'button', class: 'btn small', onclick: () => setAll(true) }, 'Vybrat vše'),
      el('button', { type: 'button', class: 'btn small', onclick: () => setAll(false) }, 'Zrušit výběr')) : null,
    el('fieldset', { class: 'chks' }, list.map((x, i) => el('label', { class: 'chk', style: 'padding-left:' + (x.depth * 18) + 'px' }, boxes[i].c, el('span', null, x.n.name)))),
    msg,
    el('div', { class: 'dlg-actions' },
      el('button', { type: 'button', class: 'btn', onclick: close }, 'Zrušit'),
      list.length ? el('button', { type: 'submit', class: 'btn primary' }, 'Vytvořit protokol') : null)));
  dlg.addEventListener('cancel', () => { setTimeout(() => dlg.remove(), 0); });
  document.body.append(dlg); dlg.showModal();
}
let protSel = null; /* množina id rozvaděčů zahrnutých do protokolu; null = všechny */
function renderProtocol() {
  const v = $('#protView');
  v.textContent = '';
  const g = gate('elektro');
  if (g) { v.append(g); return; }
  const cm = childMap();
  const doc = el('div', { class: 'protdoc' }, el('h2', null, 'Měřicí protokol'));
  let tables = 0;
  const walk = (node, path, feeder) => {
    const kids = cm.get(node.id) || [], devs = kids.filter(k => k.type === 'circuit'), here = path.concat(node.name);
    const feedTxt = feeder ? feeder.name + (nodes.get(feeder.parentId) ? ' (' + nodes.get(feeder.parentId).name + ')' : '') : '';
    if (node.type !== 'building' && (!protSel || protSel.has(node.id)) && (devs.length || boardHasData(node.board) || feeder)) { doc.append(protTable(here.join(' › '), devs, (boardHasData(node.board) || feeder) ? (node.board || newBoard()) : null, feedTxt, feedInfo(node))); tables++; }
    for (const k of kids) {
      if (k.type === 'board') walk(k, here, null);
      else if (k.type === 'circuit') for (const s of cm.get(k.id) || []) if (s.type === 'board') walk(s, here, k);
    }
  };
  for (const b of jobRoots(cm)) walk(b, []);
  if (!tables) doc.append(el('p', { class: 'pempty' }, 'Zatím není co vypsat. Přidej přístroje do rozvaděčů v kartě Elektroinstalace.'));
  v.append(doc); fitSheets();
}

/* ---------- Revize elektroinstalace: strom jen pro čtení, zadávají se pouze naměřené hodnoty ---------- */
const MEAS_FIELDS = {
  utest:  ['Zkušební napětí [V]', 'Zkušební napětí', 'sel'],
  riso:   ['Riso [MΩ]', 'Riso'],
  rpe:    ['Rpe [Ω]', 'Rpe'],
  zs:     ['Zs [Ω]', 'Zs'],
  iDelta: ['IΔ [mA]', 'Vybavovací proud IΔ'],
  tTrip:  ['t při 1× IΔn [ms]', 'Vybavovací čas t'],
  t5:     ['t při 5× IΔn [ms]', 'Vybavovací čas t při 5× IΔn'],
  noTrip: ['Při 0,5× IΔn', 'Zkouška 0,5× IΔn', 'sel', ['OK', 'Vybavil']],
  ub:     ['Ub [V]', 'Dotykové napětí Ub'],
  testBtn: ['Tlačítko TEST', 'Tlačítko TEST', 'sel', ['OK', 'Vadné']],
  indic:  ['Indikace SPD', 'Indikace SPD', 'sel', ['OK', 'Vadná']],
  u1:     ['Napětí L1 [V]', 'Napětí L1'],
  u2:     ['Napětí L2 [V]', 'Napětí L2'],
  u3:     ['Napětí L3 [V]', 'Napětí L3'],
  z:      ['Impedance Z [Ω]', 'Impedance v rozvaděči']
};
const LIMIT_KEYS = ['riso', 'zs', 'iDelta', 'tTrip', 't5', 'ub'];
const revStatus = el('span', { class: 'pstatus', 'aria-live': 'polite' });
/* pole jedné naměřené hodnoty; obj = přístroj (node.device) nebo rozvaděč (node.board), changed() se volá po každé změně */
function measField(obj, nid, key, changed) {
  const [label, aria, type, opts] = MEAS_FIELDS[key];
  const onChange = ctl => { obj[key] = ctl.value; savedEl = revStatus; savedFor = nid; touch(nid); changed(); };
  let ctl;
  if (type === 'sel') {
    const all = ['', ...(key === 'utest' ? getLists().utest : opts)];
    if (obj[key] && !all.includes(obj[key])) all.push(obj[key]);
    ctl = el('select', { 'aria-label': aria });
    all.forEach(v => ctl.append(el('option', { value: v }, v || '—')));
    ctl.value = obj[key] || '';
    ctl.addEventListener('change', () => onChange(ctl));
  } else {
    ctl = el('input', { type: 'text', inputmode: 'decimal', 'aria-label': aria, value: obj[key] || '', autocomplete: 'off' });
    ctl.addEventListener('input', () => onChange(ctl));
  }
  const f = field(label, ctl);
  if (LIMIT_KEYS.includes(key)) f.append(el('div', { class: 'lim', 'data-lim': key }));
  return f;
}
const revClosed = new Set(); /* sbalené přístroje v Revizi (jen za běhu) */
function revDevice(n) {
  const d = n.device, L = DEVICE_LAYOUT[d.kind] || DEVICE_LAYOUT.mcb;
  const badge = el('span', { class: 'rv-ok', 'aria-hidden': 'true' });
  const fold = L.meas.length > 0;
  const card = el(fold ? 'details' : 'div', { class: 'rv-dev' + (fold ? ' rv-fold' : '') });
  /* předvyplnění: zkušební napětí 500 V a Riso >999 MΩ (stačí přepsat, když je naměřeno jinak) */
  if (L.meas.includes('riso')) {
    let ch = false;
    if (!d.utest) { d.utest = '500'; ch = true; }
    if (!d.riso) { d.riso = '>999'; ch = true; }
    if (ch) touch(n.id);
  }
  /* předvyplnění u chrániče a jističe-chrániče: zkouška 0,5× IΔn a tlačítko TEST = OK */
  if (L.meas.includes('testBtn')) {
    let ch = false;
    if (!d.noTrip) { d.noTrip = 'OK'; ch = true; }
    if (!d.testBtn) { d.testBtn = 'OK'; ch = true; }
    if (ch) touch(n.id);
  }
  const upd = () => {
    card.querySelectorAll('[data-lim]').forEach(e => { e.textContent = limitHint(e.dataset.lim, d); });
    if (L.meas.length) { const ok = L.meas.every(k => String(d[k] || '').trim()); badge.textContent = ok ? '✓' : ''; card.classList.toggle('done', ok); }
  };
  const sm = summary(n);
  card.append(el(fold ? 'summary' : 'div', { class: 'rv-head' }, icon('circuit', 'tico circuit'),
    el('div', { class: 'rv-ttl' }, el('div', { class: 'rname' }, n.name), sm ? el('div', { class: 'rsum' }, sm) : null), badge));
  if (fold) {
    card.open = !revClosed.has(n.id);
    card.addEventListener('toggle', () => { if (card.open) revClosed.delete(n.id); else revClosed.add(n.id); });
    card.append(el('div', { class: 'grid2' }, L.meas.map(k => measField(d, n.id, k, upd))));
  }
  upd();
  return card;
}
function revBoard(n, kids) {
  const b = n.board || (n.board = newBoard());
  const three = b.phases === '3fáz', cls2 = b.prot === '2. třída';
  const keys = ['u1'].concat(three ? ['u2', 'u3'] : [], cls2 ? [] : ['z']);
  const sm = summary(n);
  return el('details', { class: 'rv-board', open: true },
    el('summary', null, icon('board', 'tico board'), el('div', { class: 'rv-ttl' }, el('div', { class: 'rname' }, n.name), sm ? el('div', { class: 'rsum' }, sm) : null)),
    el('div', { class: 'rv-body' },
      el('div', { class: 'rv-sub' }, 'Naměřené hodnoty rozvaděče'),
      el('p', { class: 'hint', style: 'margin:4px 0 0' }, 'Napětí fáze proti N: ' + BOARD_VOLT_HINT + (three ? '' : ' (jednofázový rozvaděč: jen L1)') + (cls2 ? '. U rozvaděče 2. třídy se impedance neměří.' : '.')),
      el('div', { class: 'grid2' }, keys.map(k => measField(b, n.id, k, () => {}))),
      kids));
}
function renderRev() {
  const v = $('#revView');
  v.textContent = '';
  const g = gate('elektro');
  if (g) { v.append(g); return; }
  const cm = treeMap(), roots = jobRoots(cm);
  if (!roots.length) {
    v.append(el('div', { class: 'empty' }, icon('building', 'big'), el('p', { class: 'e1' }, 'Zatím není co měřit.'),
      el('p', null, 'Nejdřív vytvoř strom (budovy, rozvaděče, přístroje) na kartě Elektroinstalace.')));
    return;
  }
  /* každý rozvaděč je samostatný blok; podružné rozvaděče (pod napájejícím přístrojem nebo v rozvaděči) se řadí hned za svůj nadřazený */
  const emitBoard = (b, host) => {
    const subs = [];
    const dev = n => {
      const kids = cm.get(n.id) || [];
      kids.filter(k => k.type === 'board').forEach(k => subs.push(k));
      const inner = kids.filter(k => k.type === 'circuit').map(dev);
      const card = revDevice(n);
      return inner.length ? el('div', null, card, el('div', { class: 'rv-kids' }, inner)) : card;
    };
    const items = [];
    for (const k of cm.get(b.id) || []) { if (k.type === 'circuit') items.push(dev(k)); else if (k.type === 'board') subs.push(k); }
    host.append(revBoard(b, items));
    subs.forEach(s => emitBoard(s, host));
  };
  const build = n => {
    const sec = el('section', { class: 'rv-bld' }, el('h3', { class: 'rv-bh' }, icon('building', 'tico building'), n.name));
    (cm.get(n.id) || []).filter(k => k.type === 'board').forEach(k => emitBoard(k, sec));
    return sec;
  };
  v.append(el('p', { class: 'hint', style: 'margin:0 0 12px' }, 'Parametry přístrojů a rozvaděčů se mění na kartě Elektroinstalace. Tady se zadávají jen naměřené hodnoty.'), ...roots.map(build));
}

/* ---------- jednopólové schéma (tisk / PDF) ---------- */
/* formát listu schématu: A4 nebo A3, vždy na šířku (pamatuje se) */
let schemaFmt = localStorage.getItem('schemaFmt') === 'A3' ? 'A3' : 'A4';
const pageFmt = orient => orient === 'landscape' ? schemaFmt : 'A4';        // protokol je vždy A4 na výšku
function renderSchema(id) {
  const v = $('#schemaView');
  v.textContent = '';
  const g = gate('elektro');
  if (g) { v.append(g); return; }
  const cm = childMap();
  const nd = id && nodes.get(id);
  if (!nd || nd.type !== 'board') { v.append(el('p', { class: 'pempty' }, 'Schéma se vytváří pro jeden rozvaděč: otevři rozvaděč v kartě Elektroinstalace a klepni na „Jednopólové schéma“.')); return; }
  const doc = Schema.build(nd, jobOf(), schemaFmt);
  v.append(el('p', { class: 'hint noprint', style: 'margin:0 0 10px' }, 'Počet listů: ' + doc.sheets + '. Tisk na ' + schemaFmt + ' na šířku (Tisk / PDF); formát se volí nahoře. Údaje se berou z karty Elektroinstalace, kabel a jištění přívodu podružného rozvaděče z napájejícího přístroje.'), doc.el);
  fitSheets();
}

/* ukázková zakázka se všemi poli: hlavní rozvaděč, dva podružné (jeden 2. třídy, jednofázový) a přístroje všech druhů.
   Existující ukázka se při dalším vložení nahradí novou. */
async function createDemo() {
  if (jobs.has('demo')) {
    const cm0 = childMap(), ids = [];
    for (const r of nodes.values()) if (r.type === 'building' && !r.parentId && r.jobId === 'demo') (function walk(i) { ids.push(i); for (const c of cm0.get(i) || []) walk(c.id); })(r.id);
    await purge(ids, 'demo');
  }
  const now = Date.now();
  const job = { id: 'demo', customer: 'Ukázkový zákazník s.r.o.', address: 'Testovací 123, 602 00 Brno', ico: '12345678', number: '2026/UKÁZKA', elektro: true, hromosvod: true, createdAt: now, updatedAt: now };
  const list = [];
  const mk = (parentId, type, name, description, extra) => { const n = Object.assign({ id: uuid(), parentId, type, name, description: description || '', createdAt: now + list.length, updatedAt: now }, extra || {}); list.push(n); return n; };
  const dev = (parent, name, description, o) => mk(parent.id, 'circuit', name, description, { device: Object.assign(newDevice(), o) });
  const board = (parent, name, description, o) => mk(parent.id, 'board', name, description, { board: Object.assign(newBoard(), o) });
  const CM = { utest: '500' };   // společné: zkušební napětí Riso
  const mcb = (parent, name, desc, ch, A, poles, icn, cable, m) => dev(parent, name, desc, Object.assign({ kind: 'mcb', manufacturer: 'ABB', characteristic: ch, rated: A, poles, icn, cable }, CM, m));

  const b = mk(null, 'building', 'Administrativní budova', 'Třípodlažní kancelářská budova, rok výstavby 2004.', { jobId: 'demo' });
  const rb1 = board(b, 'RB1 – hlavní rozvaděč', 'Hlavní rozvaděč v technické místnosti, 1. NP.', { sys: 'TN-S', feed: 'CYKY-J 5×16', feedProt: 'gG 63 A', manufacturer: 'Rittal', type: 'AE 1380', serial: 'RB-2026-001', year: '2021', un: '230/400', inom: '63', fn: '50', phases: '3fáz', ip: 'IP54', prot: 'PEN', noPlate: false, u1: '231', u2: '229', u3: '233', z: '0,31' });
  dev(rb1, 'FI0 – Hlavní chránič 300 mA', 'Selektivní chránič na začátku rozvaděče', { kind: 'rcd', manufacturer: 'Hager', rcdType: 'A', rated: '63', rcdIn: '300', poles: '4P', rcdVer: 'Selektivní (S)', main: true, iDelta: '165', tTrip: '210', t5: '80', noTrip: 'OK', ub: '12,5', testBtn: 'OK' });
  dev(rb1, 'SPD1 – Přepěťová ochrana', 'Svodič přepětí typ 2 na přívodu', { kind: 'spd', manufacturer: 'DEHN', spdType: 'Typ 2', poles: '4P', uc: '275', up: '1,5', spdIn: '20', spdCond: '16', spdFuse: 'gG 50 A', rpe: '0,12', indic: 'OK' });
  const fi1 = dev(rb1, 'FI1 – Chránič zásuvek', 'Chránič skupiny zásuvek kanceláře', { kind: 'rcd', manufacturer: 'Hager', rcdType: 'A', rated: '40', rcdIn: '30', poles: '4P', rcdVer: 'Nezpožděný', iDelta: '22', tTrip: '18', t5: '9', noTrip: 'OK', ub: '4,8', testBtn: 'OK' });
  mcb(rb1, 'F1 – Zásuvky kancelář', 'Zásuvky v kancelářích 1. NP', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { rcdId: fi1.id, riso: '>200', rpe: '0,32', zs: '0,85' });
  mcb(rb1, 'F2 – Zásuvky chodba', 'Zásuvky na chodbě a v kuchyňce', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { rcdId: fi1.id, riso: '>200', rpe: '0,36', zs: '0,91' });
  dev(rb1, 'FA1 – Osvětlení', 'Osvětlení kanceláří 1. NP', { kind: 'rcbo', manufacturer: 'Eaton', characteristic: 'B', rcdType: 'A', rated: '10', rcdIn: '30', poles: '1P+N', icn: '10', rcdVer: 'Nezpožděný', cable: 'CYKY-J 3×1,5', utest: '500', riso: '350', rpe: '0,41', zs: '0,92', iDelta: '21', tTrip: '24', t5: '11', noTrip: 'OK', ub: '6,2', testBtn: 'OK' });
  dev(rb1, 'P1 – Pojistka bojler', 'Ohřívač vody 3,3 kW', { kind: 'fuse', manufacturer: 'OEZ', fuseType: 'gG', fuseSize: 'D02', rated: '25', cable: 'CYKY-J 5×4', utest: '500', riso: '180', rpe: '0,28', zs: '0,60' });
  dev(rb1, 'X1 – Zásuvka sklad', 'Pevně připojený spotřebič ve skladu', { kind: 'other', manufacturer: 'Legrand', rated: '16', poles: '1P', cable: 'CYKY-J 3×2,5', utest: '500', riso: '95', rpe: '0,55', zs: '1,10' });
  /* další obvody (1. až 3. NP, technologie): ukázka listu schématu s více než 15 přístroji (A3 dvě řady, A4 dva listy) */
  mcb(rb1, 'F3 – Světla chodba', 'Osvětlení chodeb 1. NP', 'B', '10', '1P', '6', 'CYKY-J 3×1,5', { riso: '380', rpe: '0,35', zs: '0,90' });
  mcb(rb1, 'F4 – Zásuvky 2. NP', 'Zásuvky v kancelářích 2. NP', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { rcdId: fi1.id, riso: '>200', rpe: '0,34', zs: '0,88' });
  mcb(rb1, 'F7 – Světla 2. NP', 'Osvětlení kanceláří 2. NP', 'B', '10', '1P', '6', 'CYKY-J 3×1,5', { riso: '410', rpe: '0,37', zs: '0,93' });
  mcb(rb1, 'F8 – Zásuvky 3. NP', 'Zásuvky v kancelářích 3. NP', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { rcdId: fi1.id, riso: '>200', rpe: '0,40', zs: '0,97' });
  mcb(rb1, 'F9 – Světla 3. NP', 'Osvětlení kanceláří 3. NP', 'B', '10', '1P', '6', 'CYKY-J 3×1,5', { riso: '390', rpe: '0,42', zs: '0,99' });
  mcb(rb1, 'F10 – Vzduchotechnika', 'Vzduchotechnická jednotka', 'C', '16', '3P', '10', 'CYKY-J 5×2,5', { riso: '260', rpe: '0,29', zs: '0,52' });
  mcb(rb1, 'F11 – Klimatizace', 'Klimatizační jednotky 1. NP', 'C', '20', '3P', '10', 'CYKY-J 5×4', { riso: '240', rpe: '0,27', zs: '0,48' });
  mcb(rb1, 'F12 – Serverovna', 'Zásuvky a technologie serverovny', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { riso: '330', rpe: '0,31', zs: '0,86' });
  mcb(rb1, 'F13 – Světla venku', 'Venkovní osvětlení parkoviště', 'B', '10', '1P', '6', 'CYKY-J 3×1,5', { riso: '300', rpe: '0,44', zs: '1,02' });
  const f5 = mcb(rb1, 'F5 – Rozvaděč sklad', 'Napájení podružného rozvaděče RP1', 'B', '32', '3P', '10', 'CYKY-J 5×6', { riso: '250', rpe: '0,22', zs: '0,70' });
  const f6 = mcb(rb1, 'F6 – Rozvaděč venku', 'Napájení podružného rozvaděče RP2', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { riso: '280', rpe: '0,30', zs: '0,88' });

  const rp1 = board(f5, 'RP1 – podružný rozvaděč sklad', 'Podružný rozvaděč ve skladu, 1. PP.', { sys: 'TN-S', manufacturer: 'Hager', type: 'Quadro', serial: 'RP-2021-044', year: '2021', un: '230/400', inom: '32', fn: '50', phases: '3fáz', ip: 'IP40', prot: 'PEN', noPlate: false, u1: '230', u2: '231', u3: '229', z: '0,58' });
  dev(rp1, 'Q1 – Hlavní vypínač podružného rozvaděče', 'Hlavní vypínač 32 A', { kind: 'switch', manufacturer: 'Hager', rated: '32', poles: '4P', main: true });
  const fi2 = dev(rp1, 'FI1 – Chránič skladu', 'Chránič skupiny zásuvek skladu', { kind: 'rcd', manufacturer: 'Hager', rcdType: 'A', rated: '25', rcdIn: '30', poles: '2P', rcdVer: 'Nezpožděný', iDelta: '20', tTrip: '21', t5: '10', noTrip: 'OK', ub: '5,1', testBtn: 'OK' });
  mcb(rp1, 'F1 – Světla sklad', 'Osvětlení skladu', 'B', '10', '1P', '6', 'CYKY-J 3×1,5', { rcdId: fi2.id, riso: '420', rpe: '0,40', zs: '0,95' });
  mcb(rp1, 'F2 – Zásuvky sklad', 'Zásuvky ve skladu', 'B', '16', '1P', '6', 'CYKY-J 3×2,5', { rcdId: fi2.id, riso: '300', rpe: '0,45', zs: '1,05' });
  const rp2 = board(f6, 'RP2 – rozvaděč venku', 'Plastový rozvaděč 2. třídy u vstupu.', { sys: 'TN-S', manufacturer: 'Schneider Electric', type: 'Kaedra', serial: 'RP-2023-007', year: '2023', un: '230', inom: '16', fn: '50', phases: '1fáz', ip: 'IP65', prot: '2. třída', noPlate: true, u1: '230' });
  dev(rp2, 'FA1 – Venkovní zásuvka', 'Venkovní zásuvka u vstupu', { kind: 'rcbo', manufacturer: 'Schneider Electric', characteristic: 'B', rcdType: 'A', rated: '16', rcdIn: '30', poles: '1P+N', icn: '6', rcdVer: 'Nezpožděný', cable: 'CYKY-J 3×2,5', utest: '500', riso: '260', rpe: '0,38', zs: '0,98', iDelta: '23', tTrip: '19', t5: '10', noTrip: 'OK', ub: '5,5', testBtn: 'OK' });

  list.forEach(n => { if (n.type === 'circuit') n.device = normalizeNode(n).device; });
  const tx = db.transaction(['nodes', 'jobs'], 'readwrite');
  list.forEach(n => tx.objectStore('nodes').put(n));
  tx.objectStore('jobs').put(job);
  await txDone(tx);
  list.forEach(n => nodes.set(n.id, n));
  jobs.set(job.id, job);
  [b, rb1, f5, f6].forEach(n => expanded.add(n.id));
  for (const k of treeMap().keys()) if (k) expanded.add(k);
  saveExpanded();
  setActiveJob('demo');
  nav('#/protokol');
}
/* ---------- inicializace ---------- */
function buildShell() {
  const tab = (id, ic, label) => el('button', { type: 'button', class: 'tab', id, 'aria-label': label, title: label,
    onclick: () => nav(id === 'tabJobs' ? '#/zakazky' : id === 'tabRev' ? lastTreeHash : id === 'tabMeas' ? '#/revize' : id === 'tabDraw' ? '#/hromosvod' : '#/nastaveni') }, icon(ic));
  $('#app').append(
    el('header', { class: 'topbar' }, el('div', { class: 'ttl' }, el('h1', { id: 'topTitle' }, 'Zakázky'), el('div', { id: 'topSub', class: 'tsub' })), el('div', { id: 'topActions' })),
    el('main', { class: 'views' },
      el('section', { id: 'jobsView', hidden: true, 'aria-label': 'Zakázky' }),
      el('section', { id: 'protView', hidden: true, 'aria-label': 'Měřicí protokol' }),
      el('section', { id: 'schemaView', hidden: true, 'aria-label': 'Schéma rozvaděče' }),
      el('section', { id: 'revView', hidden: true, 'aria-label': 'Revize elektroinstalace' }),
      el('section', { id: 'shell', 'data-show': 'tree', hidden: true },
        el('aside', { id: 'treePane', 'aria-label': 'Strom objektů' }, el('div', { class: 'treebar' }, el('button', { type: 'button', class: 'btn primary', id: 'addBuilding', onclick: () => openAdd(null, 'building', 'tree') }, '+ Budova')), el('div', { id: 'treeScroll' })),
        el('section', { id: 'detailPane', 'aria-label': 'Detail položky' })),
      el('section', { id: 'drawView', hidden: true, 'aria-label': 'Hromosvod' },
        el('div', { id: 'hromEmpty', hidden: true }),
        el('div', { class: 'hbar', id: 'hromBar', hidden: true },
          el('div', { class: 'hrow' },
            el('select', { id: 'hromSel', 'aria-label': 'Budova', onchange: e => { setHromBld(e.target.value); showHromosvod(); } }),
            el('button', { type: 'button', class: 'btn', onclick: () => openAdd(null, 'building', 'hrom') }, '+ Budova'),
            el('button', { type: 'button', class: 'btn', 'aria-label': 'Upravit budovu', onclick: () => hromBld && openBuilding(hromBld) }, 'Upravit')),
          el('div', { class: 'seg', id: 'hromSeg', role: 'radiogroup', 'aria-label': 'Část karty Hromosvod' },
            el('label', null, el('input', { type: 'radio', name: 'hrom', value: 'sketch', checked: true, onchange: () => showHromPane('sketch') }), el('span', null, 'Náčrt')),
            el('label', null, el('input', { type: 'radio', name: 'hrom', value: 'svody', onchange: () => showHromPane('svody') }), el('span', { id: 'svodyTab' }, 'Svody (0)')))),
        el('div', { id: 'drawPane' }),
        el('div', { id: 'svodyPane', hidden: true })),
      el('section', { id: 'setView', hidden: true, 'aria-label': 'Nastavení' })),
    el('nav', { class: 'tabbar', 'aria-label': 'Hlavní navigace' },
      tab('tabJobs', 'clipboard', 'Zakázky'), tab('tabRev', 'outlet', 'Elektroinstalace'), tab('tabMeas', 'check', 'Revize elektroinstalace'), tab('tabDraw', 'flash', 'Hromosvod'), tab('tabSet', 'gear', 'Nastavení')));
}
function wireDialogs() {
  $('#addForm').addEventListener('submit', submitAdd);
  $('#addCancel').addEventListener('click', () => $('#dlgAdd').close());
  $('#addDelete').addEventListener('click', () => { const id = addEdit; $('#dlgAdd').close(); addEdit = null; if (id) deleteNode(id); });
  $('#jobForm').addEventListener('submit', submitJob);
  $('#jobCancel').addEventListener('click', () => $('#dlgJob').close());
  $('#jobDelete').addEventListener('click', deleteJob);
  $('#bkClose').addEventListener('click', () => $('#dlgBackup').close());
  $('#bkCreate').addEventListener('click', () => createBackup(true));
  $('#bkCreateStruct').addEventListener('click', () => createBackup(false));
  $('#bkShare').addEventListener('click', shareBackup);
  $('#bkImport').addEventListener('change', async e => { const f = e.target.files[0]; if (f) await importFile(f); e.target.value = ''; });
  $('#fileCamera').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; addPhotos(fs); });
  $('#fileGallery').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; addPhotos(fs); });
  const dp = $('#dlgPhoto');
  $('#pvClose').addEventListener('click', () => dp.close());
  $('#pvPrev').addEventListener('click', () => pvMove(-1));
  $('#pvNext').addEventListener('click', () => pvMove(1));
  $('#pvDelete').addEventListener('click', pvDelete);
  $('#pvCaption').addEventListener('input', () => { pv.dirty = true; });
  dp.addEventListener('close', async () => {
    try { await pvSaveCaption(); } catch (e) {}
    if (pv.url) { URL.revokeObjectURL(pv.url); pv.url = null; }
    $('#pvImg').removeAttribute('src');
    if (selId) await renderPhotos(selId);
    renderTree();
  });
}

async function init() {
  buildShell();
  wireDialogs();
  Draw.build($('#drawPane'));
  applyTheme(getTheme());
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme(getTheme()));
  try {
    await openDB();
    await loadAll();
    await migrate();
    if (activeJob && !jobs.has(activeJob)) activeJob = null;
    if (!activeJob && jobs.size === 1) activeJob = [...jobs.keys()][0];
    try { localStorage.setItem('activeJob', activeJob || ''); } catch (e) {}
    location.hash = '#/zakazky';   // aplikace se vždy spouští na kartě Zakázky
    updateSvodyTab();
  } catch (e) {
    $('#treeScroll').append(el('div', { class: 'empty' }, el('p', { class: 'e1' }, 'Nepodařilo se otevřít úložiště: ' + (e && e.message || e)), el('p', null, 'V Safari nesmí být zapnutý soukromý režim.')));
    return;
  }
  addEventListener('hashchange', () => route());
  addEventListener('pagehide', () => { flush(); if (svodyTimer) saveSvodyNow(); revokeThumbs(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flush(); if (svodyTimer) saveSvodyNow(); } });
  route(true);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();

/* úvodní obrazovka: vždy při spuštění, min. 1000 ms, pak plynule zmizí */
(function () {
  const sp = document.getElementById('splash');
  if (!sp) return;
  document.getElementById('spVer').textContent = 'Verze ' + VERSION + ' (' + BUILD_DATE + ')';
  setTimeout(() => { sp.classList.add('hide'); setTimeout(() => sp.remove(), 450); }, 1000);
})();

/* Safari na iPhonu: zákaz přiblížení stránky gestem dvěma prsty (plátno Hromosvodu má vlastní zoom) */
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));

/* ---------- tisk a PDF ----------
   V běžném prohlížeči se tiskne přes window.print() (orientaci stránky nastaví printDoc). Aplikace přidaná na plochu iPhonu
   window.print() ignoruje, proto se tam PDF sestaví přímo: listy se vykreslí do obrázků a vloží do minimálního PDF
   (bez knihoven), které se pak nabídne ke sdílení / uložení. */
const isStandalone = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
function printDoc(orient, name) {
  if (isStandalone()) { makePdf(orient, name).catch(err => showPdfDialog(null, name, 'PDF se nepodařilo vytvořit: ' + (err && err.message || err))); return; }
  let st = document.getElementById('pageStyle');
  if (!st) { st = document.createElement('style'); st.id = 'pageStyle'; document.head.append(st); }
  st.textContent = '@page { size: ' + pageFmt(orient) + ' ' + orient + '; margin: 10mm; }';
  window.print();
}

/* minimální PDF z JPEG stránek; pages = [{ data: Uint8Array, w, h }] (px), wmm × hmm = velikost stránky */
function buildPdf(pages, wmm, hmm) {
  const enc = new TextEncoder(), chunks = [], offs = [];
  let len = 0;
  const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; chunks.push(u); len += u.length; };
  const W = (wmm * 72 / 25.4).toFixed(2), H = (hmm * 72 / 25.4).toFixed(2), N = pages.length;
  const start = n => { offs[n] = len; push(n + ' 0 obj\n'); };
  push('%PDF-1.4\n');
  start(1); push('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  start(2); push('<< /Type /Pages /Count ' + N + ' /Kids [' + pages.map((_, i) => (3 + 3 * i) + ' 0 R').join(' ') + '] >>\nendobj\n');
  pages.forEach((p, i) => {
    const po = 3 + 3 * i, co = po + 1, io = po + 2, content = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
    start(po); push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + io + ' 0 R >> >> /Contents ' + co + ' 0 R >>\nendobj\n');
    start(co); push('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream\nendobj\n');
    start(io); push('<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.data.length + ' >>\nstream\n');
    push(p.data); push('\nendstream\nendobj\n');
  });
  const xref = len, total = 3 * N + 3;
  push('xref\n0 ' + total + '\n0000000000 65535 f \n');
  for (let n = 1; n < total; n++) push(String(offs[n]).padStart(10, '0') + ' 00000 n \n');
  push('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
  return new Blob(chunks, { type: 'application/pdf' });
}
const canvasJpeg = async (cv, q) => {
  const blob = await new Promise(res => cv.toBlob(res, 'image/jpeg', q || 0.92));
  if (!blob) throw new Error('Obrázek stránky se nepodařilo vytvořit.');
  return { data: new Uint8Array(await blob.arrayBuffer()), w: cv.width, h: cv.height };
};
const newPageCanvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); return [cv, c]; };

/* listy schématu (SVG) → stránky A4 na šířku */
async function schemaPages() {
  const pages = [], a3 = schemaFmt === 'A3', K = a3 ? 7 : 10;                     // px na mm (A3 menší, ať obrázek není obří)
  const PWm = a3 ? 420 : 297, PHm = a3 ? 297 : 210, SWm = PWm - 20, SHm = PHm - 20;   // stránka a kresba bez okrajů 10 mm (A4 276 × 189 mm, A3 400 × 277 mm)
  for (const svg of document.querySelectorAll('#schemaView .sheet svg')) {
    const c = svg.cloneNode(true);
    c.setAttribute('width', SWm * K); c.setAttribute('height', SHm * K);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('List schématu se nepodařilo vykreslit.')); img.src = url; });
    const [cv, ctx] = newPageCanvas(PWm * K, PHm * K);
    ctx.drawImage(img, 10 * K, 10 * K, SWm * K, SHm * K);
    URL.revokeObjectURL(url);
    pages.push(await canvasJpeg(cv));
  }
  return pages;
}

/* protokol (HTML tabulky) → stránky A4 na výšku: položky DOM se přepíšou do kreslicích příkazů a rozdělí po řádcích tabulek */
async function protocolPages() {
  const src = document.querySelector('#protView .protdoc');
  if (!src) throw new Error('Protokol není zobrazený.');
  const PW = 718, host = el('div', { class: 'pdfhost' });             // 190 mm ≈ 718 px
  const doc = src.cloneNode(true); doc.classList.add('pdfmode'); doc.style.zoom = '';
  host.append(doc); document.body.append(host);
  try {
    const ops = [], base = doc.getBoundingClientRect();
    const rel = r => ({ x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height });
    const theadId = new Map(); let tn = 0;
    doc.querySelectorAll('thead').forEach(h => theadId.set(h, tn++));
    const all = [doc, ...doc.querySelectorAll('*')];
    for (const e of all) {
      const cs = getComputedStyle(e), r = rel(e.getBoundingClientRect());
      if (!r.w || !r.h) continue;
      const th = e.closest('thead'), tid = th ? theadId.get(th) : -1;
      const bg = cs.backgroundColor;
      if (bg && bg !== 'transparent' && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(bg)) ops.push({ t: 'r', x: r.x, y: r.y, w: r.w, h: r.h, c: bg, tid });
      for (const [side, k] of [['Top', 0], ['Bottom', 1], ['Left', 2], ['Right', 3]]) {
        const bw = parseFloat(cs['border' + side + 'Width']);
        if (!(bw > 0) || cs['border' + side + 'Style'] === 'none') continue;
        const c = cs['border' + side + 'Color'], w = Math.max(bw, 0.6);
        if (k === 0) ops.push({ t: 'r', x: r.x, y: r.y, w: r.w, h: w, c, tid });
        else if (k === 1) ops.push({ t: 'r', x: r.x, y: r.y + r.h - w, w: r.w, h: w, c, tid });
        else if (k === 2) ops.push({ t: 'r', x: r.x, y: r.y, w, h: r.h, c, tid });
        else ops.push({ t: 'r', x: r.x + r.w - w, y: r.y, w, h: r.h, c, tid });
      }
      for (const nd of e.childNodes) {
        if (nd.nodeType !== 3 || !nd.nodeValue.trim()) continue;
        const re = /\S+/g; let m;
        while ((m = re.exec(nd.nodeValue))) {
          const rg = document.createRange(); rg.setStart(nd, m.index); rg.setEnd(nd, m.index + m[0].length);
          const wr = rg.getClientRects()[0]; if (!wr) continue;
          const q = rel(wr);
          ops.push({ t: 't', x: q.x, y: q.y, w: q.w, h: q.h, s: m[0], f: cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily, c: cs.color, tid });
        }
      }
    }
    /* místa, kde lze stránku zalomit: začátky řádků tbody a začátky sekcí */
    const cuts = [];
    doc.querySelectorAll('tbody tr, .ptable').forEach(e => cuts.push(rel(e.getBoundingClientRect()).y));
    const total = base.height, theads = [];
    doc.querySelectorAll('table').forEach(tb => { const h = tb.querySelector('thead'); if (h) { const r = rel(h.getBoundingClientRect()); theads.push({ tid: theadId.get(h), top: r.y, h: r.h, ty: rel(tb.getBoundingClientRect()).y, bottom: rel(tb.getBoundingClientRect()).y + rel(tb.getBoundingClientRect()).h }); } });
    const K = 3, MM = PW / 190, PWpx = 210 * MM * K, PHpx = 297 * MM * K, M = 10 * MM * K, areaH = 277 * MM;   // areaH v px dokumentu
    const pages = []; let y0 = 0;
    while (y0 < total - 0.5) {
      const th = theads.find(t => y0 > t.ty + t.h + 1 && y0 < t.bottom - 1), hh = th ? th.h : 0;     // pokračování tabulky: znovu záhlaví
      const lim = y0 + areaH - hh;
      let y1 = total;
      if (total > lim) { const c = cuts.filter(v => v > y0 + 20 && v <= lim + 0.5); y1 = c.length ? Math.max(...c) : lim; }
      const [cv, ctx] = newPageCanvas(Math.round(PWpx), Math.round(PHpx));
      const draw = (list, dy) => {
        for (const o of list) {
          if (o.t === 'r') { ctx.fillStyle = o.c; ctx.fillRect(M + o.x * K, M + (o.y + dy) * K, o.w * K, o.h * K); }
          else { ctx.font = o.f.replace(/(\d+(\.\d+)?)px/, (_, n) => (parseFloat(n) * K) + 'px'); ctx.fillStyle = o.c; ctx.textBaseline = 'middle'; ctx.fillText(o.s, M + o.x * K, M + (o.y + o.h / 2 + dy) * K); }
        }
      };
      if (th) draw(ops.filter(o => o.tid === th.tid), -th.top);
      draw(ops.filter(o => o.y >= y0 - 0.5 && o.y + (o.t === 'r' ? 0 : o.h / 2) < y1 - 0.5 && !(th && o.tid === th.tid && false)), hh - y0);
      pages.push(await canvasJpeg(cv, 0.9));
      if (y1 <= y0) break;
      y0 = y1;
    }
    return pages;
  } finally { host.remove(); }
}

async function makePdf(orient, name) {
  const pages = orient === 'landscape' ? await schemaPages() : await protocolPages();
  if (!pages.length) throw new Error('Není co exportovat.');
  const blob = orient === 'landscape' ? (schemaFmt === 'A3' ? buildPdf(pages, 420, 297) : buildPdf(pages, 297, 210)) : buildPdf(pages, 210, 297);
  showPdfDialog(blob, name || (orient === 'landscape' ? 'schema.pdf' : 'protokol.pdf'));
}
/* sdílení musí vyjít přímo z klepnutí uživatele, proto se PDF nejdřív sestaví a pak se nabídne tlačítkem */
function showPdfDialog(blob, name, error) {
  const dlg = el('dialog', { class: 'pdfdlg' });
  const url = blob ? URL.createObjectURL(blob) : '';
  const close = () => { dlg.close(); dlg.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 60000); };
  const file = blob ? new File([blob], name, { type: 'application/pdf' }) : null;
  dlg.append(el('h2', null, error ? 'PDF' : 'PDF je hotové'), el('p', { class: 'hint' }, error || (name + ' · ' + Math.round(blob.size / 1024) + ' kB')),
    el('div', { class: 'row', style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:14px' },
      blob ? el('button', { type: 'button', class: 'btn primary', onclick: async () => {
        if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
        window.open(url, '_blank');
      } }, 'Sdílet / uložit') : null,
      blob ? el('button', { type: 'button', class: 'btn', onclick: () => window.open(url, '_blank') }, 'Otevřít') : null,
      el('button', { type: 'button', class: 'btn', onclick: close }, 'Zavřít')));
  document.body.append(dlg); dlg.showModal();
}
/* orientace stránky podle zobrazeného dokumentu i při tisku klávesovou zkratkou nebo z nabídky prohlížeče */
const setPageStyle = orient => {
  let st = document.getElementById('pageStyle');
  if (!st) { st = document.createElement('style'); st.id = 'pageStyle'; document.head.append(st); }
  st.textContent = '@page { size: ' + pageFmt(orient) + ' ' + orient + '; margin: 10mm; }';
};
window.addEventListener('beforeprint', () => setPageStyle(/^#\/schema/.test(location.hash) ? 'landscape' : 'portrait'));

/* náhled dokumentu na obrazovce je list A4 (protokol 794 px na výšku, schéma 1123 px na šířku); na užším displeji se zmenší */
function fitSheets() {
  for (const [sel, w, host] of [['.protdoc', 794, '#protView'], ['.schemadoc .sheet', schemaFmt === 'A3' ? 1587 : 1123, '#schemaView']]) {
    const h = document.querySelector(host);
    if (!h || h.hidden || !h.clientWidth) continue;
    const z = Math.min(1, (h.clientWidth - 28) / w);
    h.querySelectorAll(sel).forEach(e => { e.style.zoom = z < 1 ? z : ''; });
  }
}
window.addEventListener('resize', fitSheets);
