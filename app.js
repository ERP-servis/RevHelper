'use strict';
/* RevHelper – logika aplikace: databáze, strom, detail, nastavení, záloha, navigace. */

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
const TYPE_NAME = { building: 'Budova', board: 'Rozvaděč', circuit: 'Obvod' };
const wide = () => matchMedia('(min-width: 800px)').matches;
const VERSION = 8;
const BUILD_DATE = '11. 12. 2026';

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
    const r = indexedDB.open('reviznik-db', 2);
    r.onupgradeneeded = () => {
      const d = r.result, tx = r.transaction;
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

async function loadAll() {
  const tx = db.transaction(['nodes', 'photos']);
  const allReq = reqP(tx.objectStore('nodes').getAll());
  const counts = new Map();
  const cntReq = new Promise((res, rej) => {
    const r = tx.objectStore('photos').index('nodeId').openKeyCursor();
    r.onsuccess = () => { const c = r.result; if (c) { counts.set(c.key, (counts.get(c.key) || 0) + 1); c.continue(); } else res(); };
    r.onerror = () => rej(r.error);
  });
  const all = await allReq;
  await cntReq;
  nodes.clear(); photoCounts.clear();
  for (const n of all) nodes.set(n.id, n);
  for (const [k, v] of counts) photoCounts.set(k, v);
}
function putNode(n) {
  const tx = db.transaction('nodes', 'readwrite');
  tx.objectStore('nodes').put(n);
  return txDone(tx);
}
const newDevice = () => ({ kind: 'mcb', manufacturer: '', characteristic: '', rcdType: '', rated: '', cable: '', riso: '', rpe: '' });
function normalizeNode(x) {
  const n = {
    id: String(x.id), parentId: x.parentId == null ? null : String(x.parentId), type: x.type,
    name: String(x.name == null ? '' : x.name), description: String(x.description == null ? '' : x.description),
    createdAt: x.createdAt || Date.now(), updatedAt: x.updatedAt || 0
  };
  if (x.type === 'circuit') n.device = Object.assign(newDevice(), x.device || {});
  return n;
}
function childMap() {
  const m = new Map();
  for (const n of nodes.values()) { const k = n.parentId || null; if (!m.has(k)) m.set(k, []); m.get(k).push(n); }
  for (const arr of m.values()) arr.sort((a, b) => collator.compare(a.name, b.name));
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
  rcdTypes: { title: 'Typy chrániče', sort: 'none', hint: 'Nabídka u jističe-chrániče. Pořadí podle zadání.', def: ['AC', 'A', 'F', 'B'] }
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
  $('#metaTheme').setAttribute('content', dark ? '#1c1c1e' : '#ffffff');
  Draw.redraw();
}
const getTheme = () => { try { return localStorage.getItem('theme') || 'auto'; } catch (e) { return 'auto'; } };

/* ---------- souhrn ---------- */
function summary(n) {
  if (n.type === 'circuit' && n.device) {
    const d = n.device, parts = [];
    const rated = String(d.rated || '').trim(), ch = String(d.characteristic || '').trim(), rcd = String(d.rcdType || '').trim();
    if (d.kind === 'rcbo') parts.push(['RCBO', rcd, rated ? rated + ' A' : ''].filter(Boolean).join(' '));
    else if (ch || rated) parts.push(ch && rated ? ch + rated : (ch || rated + ' A'));
    const cable = String(d.cable || '').trim();
    if (cable) parts.push(cable);
    if (parts.length) return parts.join(' · ');
  }
  return (n.description || '').split(/\r?\n/)[0].trim();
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
  $('#shell').hidden = r.v !== 'tree';
  $('#drawView').hidden = r.v !== 'draw';
  $('#setView').hidden = r.v !== 'set';
  const cur = { tree: 'tabRev', draw: 'tabDraw', set: 'tabSet' }[r.v];
  document.querySelectorAll('.tabbar .tab').forEach(t => { if (t.id === cur) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
  $('#topTitle').textContent = { tree: 'RevHelper', draw: 'Hromosvod', set: 'Nastavení' }[r.v];
  const act = $('#topActions'); act.textContent = '';
  if (r.v !== 'draw') Draw.hide();
  if (r.v === 'tree') {
    lastTreeHash = key;
    try { sessionStorage.setItem('lastTreeHash', key); } catch (e) {}
    act.append(
      el('button', { type: 'button', class: 'btn', onclick: openBackup }, 'Záloha'),
      el('button', { type: 'button', class: 'btn primary', onclick: () => openAdd(null, 'tree') }, '+ Budova'));
    selId = r.id;
    if (selId && nodes.has(selId)) {
      let ch = false;
      for (const a of ancestors(nodes.get(selId))) if (!expanded.has(a.id)) { expanded.add(a.id); ch = true; }
      if (ch) saveExpanded();
    }
    $('#shell').dataset.show = selId ? 'detail' : 'tree';
    renderTree(); renderDetail();
  } else {
    revokeThumbs();
    if (r.v === 'draw') showHromPane(hromPane);
    else renderSettings();
  }
}
function refreshView() {
  const v = parseHash().v;
  if (v === 'tree') { renderTree(); renderDetail(); }
  else if (v === 'set') renderSettings();
  else if (v === 'draw') renderSvody();
}

/* ---------- karta Hromosvod: náčrt + seznam svodů ---------- */
let hromPane = 'sketch';
let svody = { items: [], updatedAt: 0 };
let svodyTimer = null;
function saveSvodyNow() {
  clearTimeout(svodyTimer); svodyTimer = null;
  if (!db) return Promise.resolve();
  const tx = db.transaction('drawings', 'readwrite');
  tx.objectStore('drawings').put({ id: 'svody', items: svody.items, updatedAt: svody.updatedAt });
  return txDone(tx).catch(() => {});
}
function svodyChanged() {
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
  if (n.type !== 'circuit') row.append(el('button', { type: 'button', class: 'addbtn', 'aria-label': 'Přidat do: ' + n.name, onclick: () => openAdd(n.id, 'tree') }, '+'));
  li.append(row);
  if (open) { const ul = el('ul'); kids.forEach(k => ul.append(treeItem(k, cm))); li.append(ul); }
  return li;
}
function renderTree() {
  const sc = $('#treeScroll');
  sc.textContent = '';
  const cm = childMap(), roots = cm.get(null) || [];
  if (!roots.length) {
    sc.append(el('div', { class: 'empty' }, icon('building', 'big'),
      el('p', { class: 'e1' }, 'Zatím tu nic není.'),
      el('p', null, 'Začni přidáním budovy, potom do ní vložíš rozvaděče a obvody.')));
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

function renderDetail() {
  openCombo = null;
  const pane = $('#detailPane');
  revokeThumbs(); pane.textContent = ''; savedEl = null; savedFor = null;
  const back = () => el('button', { type: 'button', class: 'btn small only-narrow', onclick: () => go(null) }, '‹ Strom');
  if (!selId) {
    pane.append(el('div', { class: 'placeholder' }, el('p', null, 'Vyber položku ve stromu vlevo.'), el('p', null, 'Nebo přidej novou budovu tlačítkem „+ Budova“ nahoře.')));
    return;
  }
  const n = nodes.get(selId);
  if (!n) {
    pane.append(el('div', { class: 'detail' }, back(), el('div', { class: 'placeholder' }, el('p', null, 'Položka nebyla nalezena, možná byla smazána.'))));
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
    el('div', { class: 'crumbs' }, back()), crumbs,
    el('div', { class: 'dhead' }, icon(n.type, 'tico ' + n.type), el('h2', null, TYPE_NAME[n.type])),
    el('div', { class: 'panel' }, field('Název', nameIn)));

  if (n.type === 'circuit') {
    const radios = ['mcb', 'rcbo'].map(k => el('label', null,
      el('input', { type: 'radio', name: 'kind-' + n.id, value: k, checked: (d.kind === k) || (k === 'mcb' && d.kind !== 'rcbo') }),
      el('span', null, k === 'mcb' ? 'Jistič' : 'Jistič-chránič')));
    const seg = el('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Druh ochranného prvku' }, radios);
    const inp = (key, label, extra) => {
      const i = el('input', Object.assign({ type: 'text', 'aria-label': label, value: d[key] || '', autocomplete: 'off' }, extra || {}));
      i.addEventListener('input', () => { d[key] = i.value; touch(n.id); });
      return i;
    };
    const chSel = el('select', { 'aria-label': 'Charakteristika' });
    const chOpts = ['', ...getLists().characteristics];
    if (d.characteristic && !chOpts.includes(d.characteristic)) chOpts.push(d.characteristic);
    chOpts.forEach(v => chSel.append(el('option', { value: v }, v || '—')));
    chSel.value = d.characteristic || '';
    chSel.addEventListener('change', () => { d.characteristic = chSel.value; touch(n.id); });
    const fChar = field('Charakteristika', chSel);
    const fRcd = field('Typ', combo(inp('rcdType', 'Typ chrániče', { placeholder: 'např. A' }), 'rcdTypes'));
    const syncKind = () => { fChar.hidden = d.kind === 'rcbo'; fRcd.hidden = d.kind !== 'rcbo'; };
    syncKind();
    radios.forEach(l => l.firstChild.addEventListener('change', e => { d.kind = e.target.value; syncKind(); touch(n.id); }));
    box.append(
      el('div', { class: 'panel' }, el('h3', null, 'Ochranný prvek'), el('div', { style: 'margin-top:10px' }, seg),
        el('div', { class: 'grid2' },
          field('Výrobce', combo(inp('manufacturer', 'Výrobce'), 'manufacturers'), 'full'),
          fChar, fRcd,
          field('Jmenovitý proud [A]', combo(inp('rated', 'Jmenovitý proud', { inputmode: 'decimal' }), 'rated')),
          field('Kabel', inp('cable', 'Kabel', { placeholder: 'např. CYKY 3×2,5' }), 'full'))),
      el('div', { class: 'panel' }, el('h3', null, 'Naměřené hodnoty'),
        el('div', { class: 'grid2' },
          field('Riso [MΩ]', inp('riso', 'Riso', { inputmode: 'decimal' })),
          field('Rpe [Ω]', inp('rpe', 'Rpe', { inputmode: 'decimal' })))));
  }

  const ta = el('textarea', { 'aria-label': 'Popis', placeholder: 'Popis, poznámky, zjištěné nedostatky…', value: n.description || '' });
  ta.addEventListener('input', () => { n.description = ta.value; touch(n.id); });
  savedEl = el('div', { class: 'saved', 'aria-live': 'polite' }); savedFor = n.id;
  box.append(el('div', { class: 'panel' }, field('Popis', ta), savedEl));

  if (n.type !== 'circuit') {
    const kids = (childMap().get(n.id) || []);
    box.append(el('section', null,
      el('div', { class: 'sec-head' }, el('h3', null, 'Obsah'), el('button', { type: 'button', class: 'btn small', onclick: () => openAdd(n.id, 'detail') }, '+ Přidat')),
      kids.length ? el('ul', { class: 'clist' }, kids.map(k => el('li', null, el('div', { class: 'row' }, rowMain(k))))) : el('p', { class: 'muted' }, 'Zatím nic nepřidáno.')));
  }

  const status = el('span', { class: 'pstatus', id: 'photoStatus', 'aria-live': 'polite' });
  box.append(el('section', null,
    el('div', { class: 'sec-head' }, el('h3', { id: 'photoHead' }, 'Fotografie (' + (photoCounts.get(n.id) || 0) + ')')),
    el('div', { class: 'prow' },
      el('button', { type: 'button', class: 'btn primary', onclick: () => openCamera(n.id) }, icon('camera'), 'Vyfotit'),
      el('button', { type: 'button', class: 'btn', onclick: () => { photoTarget = n.id; $('#fileGallery').click(); } }, icon('image'), 'Z galerie'),
      status),
    el('div', { id: 'pgrid' })));
  box.append(el('button', { type: 'button', class: 'btn danger block', onclick: () => deleteNode(n.id) }, 'Smazat tuto položku'));
  pane.append(box);
  renderPhotos(n.id);
}

/* ---------- přidání a smazání položky ---------- */
let addParent = null, addMode = 'tree';
function openAdd(parentId, mode) {
  flush();
  addParent = parentId; addMode = mode;
  const p = parentId ? nodes.get(parentId) : null;
  const types = !p ? ['building'] : p.type === 'building' ? ['board'] : ['board', 'circuit'];
  const sel = $('#addType'); sel.textContent = '';
  types.forEach(t => sel.append(el('option', { value: t }, TYPE_NAME[t])));
  $('#addName').value = '';
  $('#dlgAdd').showModal();
  $('#addName').focus();
}
async function submitAdd(e) {
  e.preventDefault();
  const name = $('#addName').value.trim();
  if (!name) return;
  const type = $('#addType').value, now = Date.now();
  const n = { id: uuid(), parentId: addParent, type, name, description: '', createdAt: now, updatedAt: now };
  if (type === 'circuit') n.device = newDevice();
  nodes.set(n.id, n);
  try { await putNode(n); } catch (err) { nodes.delete(n.id); alertMsg('Uložení se nezdařilo: ' + err.message); return; }
  if (addParent) { expanded.add(addParent); saveExpanded(); }
  $('#dlgAdd').close();
  if (addMode === 'tree' && wide()) go(n.id);
  else refreshView();
}
function alertMsg(t) { const s = $('#photoStatus'); if (s) s.textContent = t; }

async function deleteNode(id) {
  const n = nodes.get(id);
  if (!n) return;
  const ids = descendantIds(id);
  if (!confirm(`Smazat „${n.name}“ včetně ${ids.length - 1} podřízených položek a všech jejich fotografií? Nelze vrátit.`)) return;
  clearTimeout(saveTimer); saveTimer = null; dirtyId = null;
  const tx = db.transaction(['nodes', 'photos'], 'readwrite');
  const ns = tx.objectStore('nodes'), idx = tx.objectStore('photos').index('nodeId'), ps = tx.objectStore('photos');
  for (const i of ids) {
    ns.delete(i);
    const kr = idx.getAllKeys(i);
    kr.onsuccess = () => kr.result.forEach(k => ps.delete(k));
  }
  await txDone(tx);
  ids.forEach(i => { nodes.delete(i); photoCounts.delete(i); expanded.delete(i); });
  saveExpanded();
  go(n.parentId && nodes.has(n.parentId) ? n.parentId : null);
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
async function preparePhoto(file, crop169) {
  const im = await openImage(file);
  try {
    if (crop169) { // fotka z fotoaparátu: ořez na 16:9 ve plném rozlišení
      const c = cropTo169(im.src);
      return { blob: await canvasToBlob(c, 0.95), thumb: await canvasBlob(c, THUMB_SIDE, 0.75) };
    }
    const keep = /^image\/(jpeg|png|webp)$/.test(file.type);
    const blob = keep ? file : await canvasBlob(im.src, 0, 0.95);
    const thumb = (blob.size > THUMB_MIN_BYTES) ? await canvasBlob(im.src, THUMB_SIDE, 0.75) : null;
    return { blob, thumb };
  } finally { if (im.src.close) im.src.close(); im.cleanup(); }
}
const canvasToBlob = (c, q) => new Promise((res, rej) => c.toBlob(b => (b ? res(b) : rej(new Error('Převod na JPEG selhal.'))), 'image/jpeg', q));
/* Střed zdroje (obrázek, bitmapa nebo video) oříznutý na 16:9 (na výšku 9:16), ve plném rozlišení. */
function cropTo169(src, portrait) {
  const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height;
  const isPortrait = portrait === undefined ? h > w : portrait;
  const ratio = isPortrait ? 9 / 16 : 16 / 9;
  let cw = w, ch = h;
  if (w / h > ratio) cw = Math.round(h * ratio); else ch = Math.round(w / ratio);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cw, ch);
  g.drawImage(src, Math.round((w - cw) / 2), Math.round((h - ch) / 2), cw, ch, 0, 0, cw, ch);
  return c;
}

/* Fotoaparát přímo v aplikaci: živý náhled 16:9 a nejvyšší rozlišení, které zařízení nabídne. */
let camStream = null, camTarget = null, camShots = 0, camBusy = false, camMode = null;
// Orientace náhledu i snímku se řídí otočením obrazovky (na výšku 9:16, na šířku 16:9), ne rozměry videa,
// protože ty se po otočení zařízení mění se zpožděním nebo vůbec.
const camPortrait = () => matchMedia('(orientation: portrait)').matches;
async function camStart() {
  const portrait = camPortrait();
  camStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: {
    facingMode: { ideal: 'environment' },
    width: { ideal: portrait ? 2304 : 4096 }, height: { ideal: portrait ? 4096 : 2304 },
    aspectRatio: { ideal: portrait ? 9 / 16 : 16 / 9 } } });
  camMode = portrait ? 'portrait' : 'landscape';
}
let camReTimer = null;
function camReorient() {
  const dc = $('#dlgCamera');
  if (!dc.open) return;
  fitCamView();
  clearTimeout(camReTimer);
  camReTimer = setTimeout(async () => {
    if (!dc.open || !camStream || camBusy) return;
    if ((camPortrait() ? 'portrait' : 'landscape') === camMode) { fitCamView(); return; }
    camBusy = true;
    try {
      camStream.getTracks().forEach(t => t.stop());
      await camStart(); // nový proud s rozměry odpovídajícími novému otočení
      const v = $('#camVideo'); v.srcObject = camStream;
      try { await v.play(); } catch (e) {}
    } catch (e) { $('#camInfo').textContent = 'Kameru se nepodařilo znovu spustit.'; }
    finally { camBusy = false; fitCamView(); }
  }, 300);
}
function fitCamView() {
  const v = $('#camVideo'), view = $('#camView'), stage = $('#camStage');
  if (!v || !stage.clientWidth) return;
  const ratio = camPortrait() ? 9 / 16 : 16 / 9, sw = stage.clientWidth, sh = stage.clientHeight;
  let w = sw, h = sw / ratio;
  if (h > sh) { h = sh; w = sh * ratio; }
  view.style.width = Math.floor(w) + 'px'; view.style.height = Math.floor(h) + 'px';
  $('#camInfo').textContent = (v.videoWidth ? v.videoWidth + '×' + v.videoHeight : '') + (camShots ? ' · uloženo: ' + camShots : '');
}
async function openCamera(nodeId) {
  camTarget = nodeId;
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { photoTarget = nodeId; $('#fileCamera').click(); return; }
  try {
    await camStart();
  } catch (e) { // kamera nedostupná nebo zamítnutá: systémový fotoaparát, výsledek se ořízne na 16:9
    photoTarget = nodeId; $('#fileCamera').click(); return;
  }
  camShots = 0;
  const v = $('#camVideo'); v.srcObject = camStream;
  $('#dlgCamera').showModal();
  try { await v.play(); } catch (e) {}
  fitCamView();
}
function closeCamera() {
  if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; }
  const v = $('#camVideo'); if (v) v.srcObject = null;
}
async function camSnap() {
  const v = $('#camVideo');
  if (camBusy || !camStream || !v.videoWidth) return;
  camBusy = true;
  try {
    const blob = await canvasToBlob(cropTo169(v, camPortrait()), 0.92);
    photoTarget = camTarget;
    const saved = await addPhotos([new File([blob], 'foto-' + Date.now() + '.jpg', { type: 'image/jpeg' })]);
    camShots += saved; fitCamView();
  } catch (e) { $('#camInfo').textContent = 'Fotku se nepodařilo uložit.'; }
  finally { camBusy = false; }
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
async function addPhotos(files, crop169) {
  const id = (photoTarget && nodes.has(photoTarget)) ? photoTarget : selId;
  photoTarget = null;
  if (!id || !files.length) return 0;
  const status = $('#photoStatus');
  if (status) status.textContent = 'Ukládám ' + files.length + ' fot…';
  if (!persistAsked) { persistAsked = true; try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) {} }
  let failed = 0;
  for (const f of files) {
    try {
      const { blob, thumb } = await preparePhoto(f, crop169);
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
    el('p', { class: 'hint', style: 'margin:4px 2px 12px' }, 'Seznamy voleb. Změna seznamu nemění hodnoty, které už jsou zadané u obvodů.'));
  for (const key in LIST_DEFS) v.append(listPanel(key));
  v.append(el('p', { class: 'foot' }, 'RevHelper · verze ' + VERSION + ' (' + BUILD_DATE + ')'));
}
function listPanel(key) {
  const def = LIST_DEFS[key];
  const rows = el('div', { class: 'lrows' });
  const msg = el('p', { class: 'msg', 'aria-live': 'polite' });
  const inp = el('input', { type: 'text', placeholder: 'Nová položka…', 'aria-label': 'Nová položka: ' + def.title, autocomplete: 'off' });
  const dup = (arr, val, skip) => arr.findIndex((x, i) => i !== skip && x.toLowerCase() === val.toLowerCase()) >= 0;
  function draw() {
    const items = getLists()[key];
    rows.textContent = '';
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
  return el('div', { class: 'panel', 'data-list': key },
    el('h3', null, def.title), el('p', { class: 'hint' }, def.hint), rows,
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
    let text = `Položek: ${nodes.size}, fotografií: ${cnt}.`;
    try {
      if (navigator.storage && navigator.storage.estimate) { const e = await navigator.storage.estimate(); if (e && e.usage) text += ` Využito přibližně ${mb(e.usage)} MB.`; }
    } catch (e) {}
    $('#bkInfo').textContent = text + ' Součástí zálohy jsou i seznamy voleb a náčrt. Data jsou uložena jen v tomto zařízení – zálohuj je pravidelně.';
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
    const parts = ['{"app":"reviznik","version":2,"exportedAt":' + Date.now() + ',"nodes":' + JSON.stringify([...nodes.values()]) +
      ',"settings":' + JSON.stringify(getLists()) + ',"drawing":' + JSON.stringify(Draw.data()) +
      ',"svody":' + JSON.stringify({ items: svody.items, updatedAt: svody.updatedAt }) + ',"photos":['];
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
async function shareBackup() {
  const f = pendingFile;
  if (!f) return;
  if (navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: f.name }); }
    catch (e) { if (e && e.name !== 'AbortError') bkMsg('Sdílení se nezdařilo: ' + e.message); }
    return;
  }
  const url = URL.createObjectURL(f);
  const a = el('a', { href: url, download: f.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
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
    let added = 0, updated = 0, kept = 0, newPhotos = 0, newOpts = 0, sketch = false;
    const writes = [];
    for (const x of data.nodes) {
      if (!x || !x.id || !TYPE_NAME[x.type]) continue;
      const n = normalizeNode(x), loc = nodes.get(n.id);
      if (!loc) { writes.push(n); added++; }
      else if (n.updatedAt > (loc.updatedAt || 0)) { writes.push(n); updated++; }
      else kept++;
    }
    const have = new Set(await reqP(db.transaction('photos').objectStore('photos').getAllKeys()));
    const photoWrites = [];
    for (const p of Array.isArray(data.photos) ? data.photos : []) {
      if (!p || !p.id || have.has(p.id)) continue;
      try { photoWrites.push({ id: String(p.id), nodeId: String(p.nodeId), caption: String(p.caption || ''), createdAt: p.createdAt || Date.now(), blob: dataUrlToBlob(p.data) }); have.add(p.id); newPhotos++; } catch (e) {}
    }
    const tx = db.transaction(['nodes', 'photos'], 'readwrite');
    writes.forEach(n => tx.objectStore('nodes').put(n));
    photoWrites.forEach(p => tx.objectStore('photos').put(p));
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
    if (data.drawing) sketch = Draw.mergeFrom(data.drawing);
    let svodyNew = false;
    if (data.svody && Array.isArray(data.svody.items) && (data.svody.updatedAt || 0) > svody.updatedAt) {
      svody = { items: cleanSvody(data.svody.items), updatedAt: data.svody.updatedAt };
      await saveSvodyNow(); svodyNew = true; updateSvodyTab();
    }
    await loadAll();
    refreshView();
    bkMsg(`Hotovo. Nových položek: ${added}, aktualizovaných: ${updated}, ponechaných (místní je novější): ${kept}, nových fotografií: ${newPhotos}.` +
      (newOpts ? ` Nových voleb v seznamech: ${newOpts}.` : '') + (sketch ? ' Náčrt byl nahrazen novějším.' : '') + (svodyNew ? ' Seznam svodů byl nahrazen novějším.' : ''));
  } catch (e) { bkMsg('Načtení se nezdařilo: ' + e.message); }
}

/* ---------- inicializace ---------- */
function buildShell() {
  const tab = (id, ic, label) => el('button', { type: 'button', class: 'tab', id, 'aria-label': label, title: label,
    onclick: () => nav(id === 'tabRev' ? lastTreeHash : id === 'tabDraw' ? '#/hromosvod' : '#/nastaveni') }, icon(ic));
  $('#app').append(
    el('header', { class: 'topbar' }, el('h1', { id: 'topTitle' }, 'RevHelper'), el('div', { id: 'topActions' })),
    el('main', { class: 'views' },
      el('section', { id: 'shell', 'data-show': 'tree' },
        el('aside', { id: 'treePane', 'aria-label': 'Strom objektů' }, el('div', { id: 'treeScroll' })),
        el('section', { id: 'detailPane', 'aria-label': 'Detail položky' })),
      el('section', { id: 'drawView', hidden: true, 'aria-label': 'Hromosvod' },
        el('div', { class: 'hbar' }, el('div', { class: 'seg', id: 'hromSeg', role: 'radiogroup', 'aria-label': 'Část karty Hromosvod' },
          el('label', null, el('input', { type: 'radio', name: 'hrom', value: 'sketch', checked: true, onchange: () => showHromPane('sketch') }), el('span', null, 'Náčrt')),
          el('label', null, el('input', { type: 'radio', name: 'hrom', value: 'svody', onchange: () => showHromPane('svody') }), el('span', { id: 'svodyTab' }, 'Svody (0)')))),
        el('div', { id: 'drawPane' }),
        el('div', { id: 'svodyPane', hidden: true })),
      el('section', { id: 'setView', hidden: true, 'aria-label': 'Nastavení' })),
    el('nav', { class: 'tabbar', 'aria-label': 'Hlavní navigace' },
      tab('tabRev', 'outlet', 'Revize – strom objektů'), tab('tabDraw', 'flash', 'Hromosvod'), tab('tabSet', 'gear', 'Nastavení')));
}
function wireDialogs() {
  $('#addForm').addEventListener('submit', submitAdd);
  $('#addCancel').addEventListener('click', () => $('#dlgAdd').close());
  $('#bkClose').addEventListener('click', () => $('#dlgBackup').close());
  $('#bkCreate').addEventListener('click', () => createBackup(true));
  $('#bkCreateStruct').addEventListener('click', () => createBackup(false));
  $('#bkShare').addEventListener('click', shareBackup);
  $('#bkImport').addEventListener('change', async e => { const f = e.target.files[0]; if (f) await importFile(f); e.target.value = ''; });
  $('#fileCamera').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; addPhotos(fs, true); });
  const dc = $('#dlgCamera');
  $('#camClose').addEventListener('click', () => dc.close());
  $('#camShot').addEventListener('click', camSnap);
  dc.addEventListener('close', closeCamera);
  $('#camVideo').addEventListener('loadedmetadata', fitCamView);
  $('#camVideo').addEventListener('resize', fitCamView);
  addEventListener('resize', camReorient);
  addEventListener('orientationchange', camReorient);
  matchMedia('(orientation: portrait)').addEventListener('change', camReorient);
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
    Draw.load(await reqP(db.transaction('drawings').objectStore('drawings').get('main')));
    const sv = await reqP(db.transaction('drawings').objectStore('drawings').get('svody'));
    if (sv) svody = { items: cleanSvody(sv.items), updatedAt: sv.updatedAt || 0 };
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
