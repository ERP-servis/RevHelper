'use strict';
/* Revizní deník – hlavní logika */

/* ================= Ikony ================= */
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

const $ = id => document.getElementById(id);

/** Vlastní statické SVG ikony – jediné místo, kde se používá innerHTML. */
function icon(name, cls) {
  const s = document.createElement('span');
  s.className = 'ic' + (cls ? ' ' + cls : '');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = ICONS[name] || '';
  return s;
}

function addKids(n, kids) {
  for (const k of kids) {
    if (k == null || k === false) continue;
    if (Array.isArray(k)) addKids(n, k);
    else n.append(k.nodeType ? k : document.createTextNode(String(k)));
  }
}
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  if (attrs) {
    for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'text') n.textContent = v;
      else if (k === 'value') n.value = v;
      else if (k.slice(0, 2) === 'on' && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : String(v));
    }
  }
  addKids(n, kids);
  return n;
}

function uuid() {
  if (window.crypto && crypto.randomUUID) { try { return crypto.randomUUID(); } catch (e) { /* fallthrough */ } }
  const b = new Uint8Array(16);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

/* ================= Databáze ================= */
let db = null;

function openDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) { reject(new Error('IndexedDB není k dispozici')); return; }
    const r = indexedDB.open('reviznik-db', 2);
    r.onupgradeneeded = () => {
      const d = r.result;
      if (!d.objectStoreNames.contains('nodes')) d.createObjectStore('nodes', { keyPath: 'id' });
      if (!d.objectStoreNames.contains('photos')) {
        d.createObjectStore('photos', { keyPath: 'id' }).createIndex('nodeId', 'nodeId');
      } else {
        const ps = r.transaction.objectStore('photos');
        if (!ps.indexNames.contains('nodeId')) ps.createIndex('nodeId', 'nodeId');
      }
      if (!d.objectStoreNames.contains('drawings')) d.createObjectStore('drawings', { keyPath: 'id' });
    };
    r.onsuccess = () => {
      db = r.result;
      db.onversionchange = () => db.close();
      resolve();
    };
    r.onerror = () => reject(r.error || new Error('neznámá chyba'));
    r.onblocked = () => reject(new Error('databáze je blokována jiným oknem'));
  });
}
function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('transakce přerušena'));
  });
}
function rq(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function put(store, val) {
  const tx = db.transaction(store, 'readwrite');
  const done = txDone(tx);
  tx.objectStore(store).put(val);
  await done;
}

/* ================= Stav ================= */
const nodes = new Map();
const photoCount = new Map();
let totalPhotos = 0;

async function loadAll() {
  nodes.clear(); photoCount.clear(); totalPhotos = 0;
  const tx = db.transaction(['nodes', 'photos']);
  const done = txDone(tx);
  const all = await rq(tx.objectStore('nodes').getAll());
  for (const n of all) nodes.set(n.id, n);
  await new Promise((resolve, reject) => {
    const c = tx.objectStore('photos').index('nodeId').openKeyCursor();
    c.onsuccess = () => {
      const cur = c.result;
      if (cur) { photoCount.set(cur.key, (photoCount.get(cur.key) || 0) + 1); totalPhotos++; cur.continue(); }
      else resolve();
    };
    c.onerror = () => reject(c.error);
  });
  await done;
}

const collator = new Intl.Collator('cs', { numeric: true, sensitivity: 'base' });
const TYPE_NAMES = { building: 'Budova', board: 'Rozvaděč', circuit: 'Obvod' };
const ALLOWED = { building: ['board'], board: ['board', 'circuit'], circuit: [] };

function buildIndex() {
  const idx = new Map();
  for (const n of nodes.values()) {
    const k = n.parentId || null;
    if (!idx.has(k)) idx.set(k, []);
    idx.get(k).push(n);
  }
  for (const a of idx.values()) a.sort((x, y) => collator.compare(x.name || '', y.name || ''));
  return idx;
}
function childrenOf(pid) { return buildIndex().get(pid) || []; }

function defaultDevice() {
  return { kind: 'mcb', manufacturer: '', characteristic: '', rcdType: '', rated: '', cable: '', riso: '', rpe: '' };
}

function summary(n) {
  if (n.type === 'circuit' && n.device) {
    const d = n.device, parts = [];
    if (d.kind === 'rcbo') {
      let s = 'RCBO';
      if (d.rcdType) s += ' ' + d.rcdType;
      if (d.rated) s += ' ' + d.rated + ' A';
      parts.push(s);
    } else {
      const c = d.characteristic || '', r = d.rated || '';
      if (c && r) parts.push(c + r);
      else if (r) parts.push(r + ' A');
      else if (c) parts.push(c);
    }
    if (d.cable) parts.push(d.cable);
    if (parts.length) return parts.join(' · ');
  }
  return (n.description || '').split('\n').find(s => s.trim()) || '';
}

/* ================= Seznamy voleb ================= */
const LIST_DEFS = {
  manufacturers: { title: 'Výrobci', sort: 'alpha', hint: 'Nabídka u pole Výrobce. V detailu lze napsat i jinou hodnotu.',
    def: ['ABB', 'Eaton', 'Hager', 'Legrand', 'OEZ', 'Schneider Electric', 'Siemens'] },
  characteristics: { title: 'Charakteristiky jističů', sort: 'order', hint: 'Řazeno podle pořadí zadání.',
    def: ['B', 'C', 'D'] },
  rated: { title: 'Jmenovité proudy [A]', sort: 'num', hint: 'Řazeno číselně.',
    def: ['6', '10', '13', '16', '20', '25', '32', '40', '50', '63'] },
  rcdTypes: { title: 'Typy chrániče', sort: 'order', hint: 'Řazeno podle pořadí zadání.',
    def: ['AC', 'A', 'F', 'B'] }
};
const LIST_KEYS = Object.keys(LIST_DEFS);

function sortList(key, arr) {
  const m = LIST_DEFS[key].sort;
  if (m === 'alpha') arr.sort((a, b) => collator.compare(a, b));
  else if (m === 'num') {
    const num = v => parseFloat(String(v).replace(',', '.'));
    arr.sort((a, b) => {
      const x = num(a), y = num(b), xn = isNaN(x), yn = isNaN(y);
      if (xn && yn) return collator.compare(a, b);
      if (xn) return 1;
      if (yn) return -1;
      return x - y;
    });
  }
  return arr;
}
function getLists() {
  let o = {};
  try { o = JSON.parse(lsGet('lists') || '{}') || {}; } catch (e) { o = {}; }
  const out = {};
  for (const k of LIST_KEYS) {
    out[k] = Array.isArray(o[k]) ? o[k].map(String) : LIST_DEFS[k].def.slice();
  }
  return out;
}
function setList(key, arr) {
  const o = getLists();
  o[key] = arr;
  lsSet('lists', JSON.stringify(o));
}

/* ================= Vzhled ================= */
function getTheme() { const t = lsGet('theme'); return t === 'light' || t === 'dark' ? t : 'auto'; }
function isDark() {
  const t = getTheme();
  return t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
}
function updateMetaTheme() { $('metaTheme').setAttribute('content', isDark() ? '#1c1c1e' : '#ffffff'); }
function applyTheme(t) {
  lsSet('theme', t);
  if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  else document.documentElement.removeAttribute('data-theme');
  updateMetaTheme();
  Draw.redraw();
}

/* ================= Ukládání s debouncem ================= */
let saveTimer = 0, pendingFlush = null;
function schedule(fn) {
  pendingFlush = fn;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 400);
}
function flush() {
  clearTimeout(saveTimer);
  const f = pendingFlush;
  pendingFlush = null;
  return f ? f() : Promise.resolve();
}
function cancelPending() { clearTimeout(saveTimer); pendingFlush = null; }

/* ================= Rozbalení stromu ================= */
const expanded = new Set((() => { try { return JSON.parse(lsGet('expanded') || '[]'); } catch (e) { return []; } })());
function saveExpanded() { lsSet('expanded', JSON.stringify([...expanded])); }
function expandAncestors(id) {
  let n = nodes.get(id), changed = false, guard = 0;
  while (n && n.parentId && guard++ < 100) {
    if (!expanded.has(n.parentId)) { expanded.add(n.parentId); changed = true; }
    n = nodes.get(n.parentId);
  }
  if (changed) saveExpanded();
}

/* ================= Kostra aplikace ================= */
let view = 'tree', selId = null, detailId = null, lastTreeHash = (() => { try { return sessionStorage.getItem('lastTreeHash') || '#/'; } catch (e) { return '#/'; } })();
const isWide = () => window.matchMedia('(min-width: 800px)').matches;

function buildShell() {
  const treePane = el('aside', { id: 'treePane', class: 'pane tree-pane' }, el('div', { id: 'treeScroll' }));
  const detailPane = el('section', { id: 'detailPane', class: 'pane detail-pane', 'aria-live': 'off' });
  $('app').replaceChildren(
    el('header', { class: 'topbar' },
      el('h1', { id: 'topTitle', text: 'Revizní deník' }),
      el('div', { id: 'topActions', class: 'actions' })),
    el('main', { class: 'views' },
      el('section', { id: 'shell', class: 'shell', 'data-show': 'tree' }, treePane, detailPane),
      el('section', { id: 'drawView', hidden: true }),
      el('section', { id: 'setView', hidden: true })),
    el('nav', { class: 'tabbar', 'aria-label': 'Hlavní navigace' },
      el('a', { id: 'tabRev', class: 'tab', href: '#/', 'aria-label': 'Revize – strom objektů' }, icon('outlet')),
      el('a', { id: 'tabDraw', class: 'tab', href: '#/kresleni', 'aria-label': 'Kreslení obvodu' }, icon('flash')),
      el('a', { id: 'tabSet', class: 'tab', href: '#/nastaveni', 'aria-label': 'Nastavení' }, icon('gear'))));
}

/* ================= Routing ================= */
function parseHash() {
  const h = location.hash || '#/';
  if (h.startsWith('#/n/')) {
    let id = h.slice(4);
    try { id = decodeURIComponent(id); } catch (e) { /* ponech */ }
    return { view: 'tree', id };
  }
  if (h === '#/kresleni') return { view: 'draw', id: null };
  if (h === '#/nastaveni') return { view: 'set', id: null };
  return { view: 'tree', id: null };
}
function go(id) { location.hash = id ? '#/n/' + encodeURIComponent(id) : '#/'; }

function route() {
  flush();
  revokeThumbs();
  const r = parseHash();
  view = r.view;
  selId = r.id;
  if (view === 'tree') {
    lastTreeHash = selId ? location.hash : '#/';
    try { sessionStorage.setItem('lastTreeHash', lastTreeHash); } catch (e) { /* ignore */ }
    if (selId && nodes.has(selId)) expandAncestors(selId);
  }
  $('shell').hidden = view !== 'tree';
  $('drawView').hidden = view !== 'draw';
  $('setView').hidden = view !== 'set';
  $('topTitle').textContent = { tree: 'Revizní deník', draw: 'Kreslení', set: 'Nastavení' }[view];
  $('tabRev').setAttribute('href', lastTreeHash);
  const cur = { tree: 'tabRev', draw: 'tabDraw', set: 'tabSet' }[view];
  for (const id of ['tabRev', 'tabDraw', 'tabSet']) {
    if (id === cur) $(id).setAttribute('aria-current', 'page'); else $(id).removeAttribute('aria-current');
  }
  const ta = $('topActions');
  ta.replaceChildren();
  if (view === 'tree') {
    ta.append(
      el('button', { class: 'btn small', type: 'button', onclick: () => openBackup() }, 'Záloha'),
      el('button', { class: 'btn small primary', type: 'button', onclick: () => openAdd(null, true) }, '+ Budova'));
    $('shell').dataset.show = selId ? 'detail' : 'tree';
    renderTree();
    renderDetail();
  } else if (view === 'draw') {
    Draw.show();
  } else {
    renderSettings();
  }
  updateMetaTheme();
}

/* ================= Strom ================= */
function renderTree() {
  const box = $('treeScroll');
  const st = $('treePane').scrollTop;
  box.replaceChildren();
  const idx = buildIndex();
  const roots = idx.get(null) || [];
  if (!roots.length) {
    box.append(el('div', { class: 'empty panel' },
      icon('building'),
      el('p', { text: 'Zatím tu nic není.' }),
      el('p', { text: 'Začni přidáním budovy, potom do ní vložíš rozvaděče a obvody.' })));
    return;
  }
  const build = (list, ul) => {
    for (const n of list) {
      const kids = idx.get(n.id) || [];
      const open = kids.length > 0 && expanded.has(n.id);
      const sel = n.id === selId;
      const sum = summary(n);
      const cnt = photoCount.get(n.id) || 0;
      const name = n.name || '(bez názvu)';
      const arrow = el('button', {
        class: 'arrow' + (kids.length ? '' : ' ghost'), type: 'button',
        'aria-label': open ? 'Sbalit' : 'Rozbalit', 'aria-expanded': kids.length ? String(open) : null,
        tabindex: kids.length ? null : '-1', 'aria-hidden': kids.length ? null : 'true',
        onclick: e => {
          e.stopPropagation();
          if (expanded.has(n.id)) expanded.delete(n.id); else expanded.add(n.id);
          saveExpanded(); renderTree();
        }
      }, open ? '▾' : '▸');
      const main = el('button', {
        class: 'row-main', type: 'button', 'aria-current': sel ? 'true' : null, onclick: () => go(n.id)
      },
        icon(n.type, 'tico ' + n.type),
        el('span', { class: 'rtxt' },
          el('span', { class: 'rname', text: name }),
          sum ? el('span', { class: 'rsum', text: sum }) : null),
        cnt > 0 ? el('span', { class: 'badge', 'aria-label': cnt + ' fotografií' }, icon('camera'), String(cnt)) : null);
      const plus = ALLOWED[n.type].length
        ? el('button', { class: 'addbtn', type: 'button', 'aria-label': 'Přidat do: ' + name, onclick: () => openAdd(n.id, true) }, '+')
        : null;
      const li = el('li', null, el('div', { class: 'row' + (sel ? ' sel' : '') }, arrow, main, plus));
      if (open) { const sub = el('ul'); build(kids, sub); li.append(sub); }
      ul.append(li);
    }
  };
  const ul = el('ul', { class: 'tree' });
  build(roots, ul);
  box.append(el('div', { class: 'panel' }, ul));
  $('treePane').scrollTop = st;
}

/* ================= Přidání položky ================= */
let addParent = null, addFromTree = false;
function openAdd(parentId, fromTree) {
  addParent = parentId; addFromTree = fromTree;
  const parent = parentId ? nodes.get(parentId) : null;
  const types = parent ? ALLOWED[parent.type] : ['building'];
  if (!types.length) return;
  const sel = $('addType');
  sel.replaceChildren(...types.map(t => el('option', { value: t, text: TYPE_NAMES[t] })));
  $('addCtx').textContent = parent ? 'Přidat do: ' + (parent.name || '(bez názvu)') : 'Nová budova';
  $('addName').value = '';
  $('dlgAdd').showModal();
  $('addName').focus();
}
async function submitAdd(e) {
  e.preventDefault();
  const name = $('addName').value.trim();
  if (!name) return;
  await flush();
  const type = $('addType').value;
  const now = Date.now();
  const n = { id: uuid(), parentId: addParent, type, name, description: '', createdAt: now, updatedAt: now };
  if (type === 'circuit') n.device = defaultDevice();
  await put('nodes', n);
  nodes.set(n.id, n);
  if (addParent) { expanded.add(addParent); saveExpanded(); }
  $('dlgAdd').close();
  if (addFromTree && isWide()) go(n.id);
  else if (addFromTree) renderTree();
  else { renderTree(); renderDetail(); }
}

/* ================= Detail položky ================= */
function field(label, input, cls) {
  return el('label', { class: 'fld' + (cls ? ' ' + cls : '') }, el('span', { class: 'lbl', text: label }), input);
}
function seg(name, opts, cur, onChange, label) {
  const g = el('div', { class: 'seg', role: 'radiogroup', 'aria-label': label });
  for (const o of opts) {
    const inp = el('input', { type: 'radio', name, value: o.value, checked: o.value === cur });
    inp.addEventListener('change', () => { if (inp.checked) onChange(o.value); });
    g.append(el('label', null, inp, el('span', null, o.icon ? icon(o.icon) : null, o.label)));
  }
  return g;
}

let thumbUrls = [], photoSeq = 0, curPhotos = [], photoTarget = null;
function revokeThumbs() { thumbUrls.forEach(u => URL.revokeObjectURL(u)); thumbUrls = []; }

function renderDetail() {
  const pane = $('detailPane');
  const keepScroll = detailId === selId ? pane.scrollTop : 0;
  revokeThumbs();
  pane.replaceChildren();
  detailId = selId;
  photoSeq++;
  if (!selId) {
    pane.append(el('div', { class: 'placeholder' },
      el('p', { text: 'Vyber položku ve stromu vlevo.' }),
      el('p', { class: 'muted', text: 'Nebo přidej novou budovu tlačítkem „+ Budova“ nahoře.' })));
    return;
  }
  const back = el('button', { class: 'btn small only-narrow', type: 'button', onclick: () => { location.hash = '#/'; } }, '‹ Strom');
  const n = nodes.get(selId);
  if (!n) {
    pane.append(el('div', { class: 'detail' }, back,
      el('div', { class: 'placeholder' }, el('p', { text: 'Tato položka už neexistuje.' }))));
    return;
  }

  /* drobečky */
  const crumbs = el('nav', { class: 'crumbs', 'aria-label': 'Cesta' }, el('a', { href: '#/', text: 'Strom' }));
  const chain = [];
  for (let p = n.parentId ? nodes.get(n.parentId) : null, g = 0; p && g < 100; p = p.parentId ? nodes.get(p.parentId) : null, g++) chain.unshift(p);
  for (const p of chain) {
    crumbs.append(' › ', el('a', { href: '#/n/' + encodeURIComponent(p.id), text: p.name || '(bez názvu)' }));
  }

  const head = el('div', { class: 'dhead' }, icon(n.type, 'tico ' + n.type), el('h2', { text: TYPE_NAMES[n.type] }));

  /* pole */
  const inName = el('input', { class: 'in', type: 'text', value: n.name, autocomplete: 'off', 'aria-label': 'Název' });
  const inDesc = el('textarea', { class: 'in', placeholder: 'Popis, poznámky, zjištěné nedostatky…', 'aria-label': 'Popis' });
  inDesc.value = n.description || '';
  const savedEl = el('p', { class: 'saved', 'aria-live': 'polite' });
  let savedTimer = 0;

  let collectDevice = () => {};
  const panels = [];

  if (n.type === 'circuit') {
    n.device = Object.assign(defaultDevice(), n.device || {});
    const d = n.device;
    const L = getLists();
    const inManu = el('input', { class: 'in', type: 'text', list: 'dlManu', value: d.manufacturer, autocomplete: 'off', 'aria-label': 'Výrobce' });
    const chOpts = [el('option', { value: '', text: '—' })];
    const chList = L.characteristics.slice();
    if (d.characteristic && !chList.includes(d.characteristic)) chList.push(d.characteristic);
    for (const c of chList) chOpts.push(el('option', { value: c, text: c }));
    const selCh = el('select', { class: 'in', 'aria-label': 'Charakteristika' }, chOpts);
    selCh.value = d.characteristic || '';
    const inRcd = el('input', { class: 'in', type: 'text', list: 'dlRcd', value: d.rcdType, placeholder: 'např. A', autocomplete: 'off', 'aria-label': 'Typ chrániče' });
    const inRated = el('input', { class: 'in', type: 'text', list: 'dlRated', value: d.rated, inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Jmenovitý proud' });
    const inCable = el('input', { class: 'in', type: 'text', value: d.cable, placeholder: 'např. CYKY 3×2,5', autocomplete: 'off', 'aria-label': 'Kabel' });
    const inRiso = el('input', { class: 'in', type: 'text', value: d.riso, inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Riso' });
    const inRpe = el('input', { class: 'in', type: 'text', value: d.rpe, inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Rpe' });
    const fCh = field('Charakteristika', selCh);
    const fRcd = field('Typ', inRcd);
    const syncKind = () => { fCh.hidden = d.kind === 'rcbo'; fRcd.hidden = d.kind !== 'rcbo'; };
    const kindSeg = seg('kind', [{ value: 'mcb', label: 'Jistič' }, { value: 'rcbo', label: 'Jistič-chránič' }],
      d.kind === 'rcbo' ? 'rcbo' : 'mcb', v => { d.kind = v; syncKind(); sched(); }, 'Druh ochranného prvku');
    syncKind();
    panels.push(el('section', { class: 'panel' },
      el('h3', { text: 'Ochranný prvek' }),
      kindSeg,
      el('div', { class: 'grid2', style: 'margin-top:12px' },
        field('Výrobce', inManu, 'full'), fCh, fRcd,
        field('Jmenovitý proud [A]', inRated),
        field('Kabel', inCable, 'full')),
      el('datalist', { id: 'dlManu' }, L.manufacturers.map(v => el('option', { value: v }))),
      el('datalist', { id: 'dlRcd' }, L.rcdTypes.map(v => el('option', { value: v }))),
      el('datalist', { id: 'dlRated' }, L.rated.map(v => el('option', { value: v })))));
    panels.push(el('section', { class: 'panel' },
      el('h3', { text: 'Naměřené hodnoty' }),
      el('div', { class: 'grid2' }, field('Riso [MΩ]', inRiso), field('Rpe [Ω]', inRpe))));
    collectDevice = () => {
      d.manufacturer = inManu.value.trim();
      d.characteristic = selCh.value;
      d.rcdType = inRcd.value.trim();
      d.rated = inRated.value.trim();
      d.cable = inCable.value.trim();
      d.riso = inRiso.value.trim();
      d.rpe = inRpe.value.trim();
    };
    for (const i of [inManu, inRcd, inRated, inCable, inRiso, inRpe]) i.addEventListener('input', () => sched());
    selCh.addEventListener('change', () => sched());
  }

  const doSave = async () => {
    if (nodes.get(n.id) !== n) return;           // smazáno nebo nahrazeno
    n.name = inName.value.trim();
    n.description = inDesc.value;
    collectDevice();
    n.updatedAt = Date.now();
    await put('nodes', n);
    renderTree();
    const s = savedEl;
    if (s.isConnected) {
      s.textContent = 'Uloženo ✓';
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => { s.textContent = ''; }, 1200);
    }
  };
  function sched() { schedule(doSave); }
  inName.addEventListener('input', sched);
  inDesc.addEventListener('input', sched);

  const parts = [
    el('div', null, back, crumbs), head,
    el('section', { class: 'panel' }, field('Název', inName)),
    ...panels,
    el('section', { class: 'panel' }, field('Popis', inDesc), savedEl)
  ];

  /* obsah */
  if (ALLOWED[n.type].length) {
    const list = el('div', { class: 'clist' });
    const kids = childrenOf(n.id);
    if (!kids.length) list.append(el('p', { class: 'muted', text: 'Zatím nic nepřidáno.' }));
    for (const c of kids) {
      const s = summary(c);
      list.append(el('button', { class: 'row-main', type: 'button', onclick: () => go(c.id) },
        icon(c.type, 'tico ' + c.type),
        el('span', { class: 'rtxt' },
          el('span', { class: 'rname', text: c.name || '(bez názvu)' }),
          s ? el('span', { class: 'rsum', text: s }) : null)));
    }
    parts.push(el('section', { class: 'panel' },
      el('div', { class: 'sec-head' }, el('h3', { text: 'Obsah' }),
        el('button', { class: 'btn small', type: 'button', onclick: () => openAdd(n.id, false) }, '+ Přidat')),
      list));
  }

  /* fotografie */
  const photoHead = el('h3', { id: 'photoHead', text: `Fotografie (${photoCount.get(n.id) || 0})` });
  parts.push(el('section', { class: 'panel' },
    el('div', { class: 'sec-head' }, photoHead,
      el('div', { class: 'row-btns' },
        el('button', { class: 'btn small primary', type: 'button', onclick: () => { photoTarget = n.id; $('fileCamera').click(); } }, icon('camera'), 'Vyfotit'),
        el('button', { class: 'btn small', type: 'button', onclick: () => { photoTarget = n.id; $('fileGallery').click(); } }, icon('image'), 'Z galerie'))),
    el('p', { id: 'photoStatus', class: 'msg', 'aria-live': 'polite' }),
    el('div', { id: 'pgrid', class: 'pgrid' })));

  parts.push(el('div', { class: 'del-wrap' },
    el('button', { class: 'btn danger block', type: 'button', onclick: () => deleteNode(n) }, icon('trash'), 'Smazat tuto položku')));

  pane.append(el('div', { class: 'detail' }, parts));
  pane.scrollTop = keepScroll;
  refreshPhotos();
}

async function deleteNode(n) {
  const idx = buildIndex();
  const ids = [];
  (function walk(id) { ids.push(id); (idx.get(id) || []).forEach(c => walk(c.id)); })(n.id);
  const sub = ids.length - 1;
  if (!confirm(`Smazat „${n.name || '(bez názvu)'}“ včetně ${sub} podřízených položek a všech jejich fotografií? Nelze vrátit.`)) return;
  cancelPending();
  const tx = db.transaction(['nodes', 'photos'], 'readwrite');
  const done = txDone(tx);
  const ns = tx.objectStore('nodes'), ps = tx.objectStore('photos'), ix = ps.index('nodeId');
  for (const id of ids) {
    ns.delete(id);
    const kr = ix.getAllKeys(IDBKeyRange.only(id));
    kr.onsuccess = () => kr.result.forEach(k => ps.delete(k));
  }
  await done;
  for (const id of ids) {
    nodes.delete(id);
    totalPhotos -= photoCount.get(id) || 0;
    photoCount.delete(id);
  }
  go(n.parentId && nodes.has(n.parentId) ? n.parentId : null);
}

/* ================= Fotografie ================= */
async function loadPhotos(nodeId) {
  const tx = db.transaction('photos');
  const arr = await rq(tx.objectStore('photos').index('nodeId').getAll(IDBKeyRange.only(nodeId)));
  arr.sort((a, b) => a.createdAt - b.createdAt);
  return arr;
}

async function refreshPhotos() {
  const id = detailId, seq = ++photoSeq;
  if (!id || !nodes.has(id)) return;
  let list = [];
  try { list = await loadPhotos(id); } catch (e) { list = []; }
  if (seq !== photoSeq || id !== detailId || view !== 'tree') return;
  const grid = $('pgrid'), head = $('photoHead');
  if (!grid || !head) return;
  revokeThumbs();
  curPhotos = list;
  grid.replaceChildren();
  head.textContent = `Fotografie (${list.length})`;
  list.forEach((p, i) => {
    const url = URL.createObjectURL(p.blob);
    thumbUrls.push(url);
    grid.append(el('button', { class: 'thumb', type: 'button', 'aria-label': 'Otevřít fotografii ' + (i + 1) + (p.caption ? ': ' + p.caption : ''), onclick: () => openViewer(i) },
      el('img', { src: url, alt: p.caption || '', loading: 'lazy' }),
      p.caption ? el('span', { class: 'cap', text: p.caption }) : null));
  });
}

async function shrinkImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w0 = img.naturalWidth, h0 = img.naturalHeight;
    if (!w0 || !h0) throw new Error('prázdný obrázek');
    const k = Math.min(1, 1600 / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    x.drawImage(img, 0, 0, w, h);
    const blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.82));
    c.width = c.height = 0;
    if (!blob) throw new Error('toBlob selhal');
    return blob;
  } finally { URL.revokeObjectURL(url); }
}

async function addPhotos(files, nodeId) {
  if (!files.length || !nodeId || !nodes.has(nodeId)) return;
  const setStatus = t => { const s = $('photoStatus'); if (s) s.textContent = t; };
  setStatus(`Ukládám ${files.length} fot…`);
  if (totalPhotos === 0 && navigator.storage && navigator.storage.persist) {
    try { navigator.storage.persist().catch(() => {}); } catch (e) { /* ignore */ }
  }
  let fail = 0, i = 0;
  for (const f of files) {
    i++;
    try {
      const blob = await shrinkImage(f);
      await put('photos', { id: uuid(), nodeId, blob, caption: '', createdAt: Date.now() + i });
      photoCount.set(nodeId, (photoCount.get(nodeId) || 0) + 1);
      totalPhotos++;
    } catch (e) { fail++; }
  }
  renderTree();
  if (detailId === nodeId && view === 'tree') await refreshPhotos();
  setStatus(fail ? `Nepodařilo se uložit: ${fail}` : '');
}

/* prohlížeč fotek */
let vList = [], vIdx = 0, vUrl = null;
function openViewer(i) {
  vList = curPhotos.slice(); vIdx = i;
  showViewerPhoto();
  $('dlgPhoto').showModal();
}
function showViewerPhoto() {
  if (vUrl) URL.revokeObjectURL(vUrl);
  const p = vList[vIdx];
  vUrl = URL.createObjectURL(p.blob);
  $('pvImg').src = vUrl;
  $('pvImg').alt = p.caption || 'Fotografie ' + (vIdx + 1);
  $('pvCount').textContent = `${vIdx + 1} / ${vList.length}`;
  $('pvCaption').value = p.caption || '';
  $('pvPrev').disabled = vIdx === 0;
  $('pvNext').disabled = vIdx === vList.length - 1;
}
async function saveCaption() {
  const p = vList[vIdx];
  if (!p) return;
  const v = $('pvCaption').value.trim();
  if (v === (p.caption || '')) return;
  p.caption = v;
  try { await put('photos', p); } catch (e) { /* ignore */ }
}
async function stepViewer(d) {
  const j = vIdx + d;
  if (j < 0 || j >= vList.length) return;
  await saveCaption();
  vIdx = j;
  showViewerPhoto();
}
async function deleteViewerPhoto() {
  const p = vList[vIdx];
  if (!p || !confirm('Smazat tuto fotografii?')) return;
  const tx = db.transaction('photos', 'readwrite');
  const done = txDone(tx);
  tx.objectStore('photos').delete(p.id);
  await done;
  photoCount.set(p.nodeId, Math.max(0, (photoCount.get(p.nodeId) || 1) - 1));
  totalPhotos = Math.max(0, totalPhotos - 1);
  vList.splice(vIdx, 1);
  renderTree();
  if (!vList.length) { $('dlgPhoto').close(); return; }
  vIdx = Math.min(vIdx, vList.length - 1);
  showViewerPhoto();
}

/* ================= Nastavení ================= */
function listPanel(key) {
  const def = LIST_DEFS[key];
  const msg = el('p', { class: 'msg', 'aria-live': 'polite' });
  const say = t => { msg.textContent = t || ''; };
  const rows = el('div', { class: 'lrows' });
  const items = sortList(key, getLists()[key].slice());
  const save = () => setList(key, items);
  const dupe = (v, except) => items.some((x, i) => i !== except && x.toLowerCase() === v.toLowerCase());

  function draw() {
    rows.replaceChildren();
    if (!items.length) rows.append(el('p', { class: 'muted', text: 'Seznam je prázdný.' }));
    items.forEach((v, i) => {
      const inp = el('input', { class: 'in', type: 'text', value: v, autocomplete: 'off', 'aria-label': `${def.title}: ${v}` });
      inp.addEventListener('change', () => {
        const nv = inp.value.trim();
        if (!nv) { say('Prázdnou položku nelze uložit.'); inp.value = items[i]; return; }
        if (dupe(nv, i)) { say(`Položka „${nv}“ už v seznamu je.`); inp.value = items[i]; return; }
        items[i] = nv;
        const before = items.slice();
        sortList(key, items);
        save(); say('');
        if (before.some((x, k) => x !== items[k])) draw();
      });
      rows.append(el('div', { class: 'lrow' }, inp,
        el('button', {
          class: 'btn danger icon-only', type: 'button', 'aria-label': 'Smazat položku ' + v, title: 'Smazat',
          onclick: () => { items.splice(i, 1); save(); say(''); draw(); }
        }, icon('trash'))));
    });
  }
  draw();

  const addIn = el('input', { class: 'in', type: 'text', placeholder: 'Nová položka…', autocomplete: 'off', 'aria-label': 'Nová položka do seznamu ' + def.title });
  const form = el('form', { class: 'ladd' }, addIn, el('button', { class: 'btn', type: 'submit' }, 'Přidat'));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = addIn.value.trim();
    if (!v) { say('Prázdnou položku nelze uložit.'); addIn.focus(); return; }
    if (dupe(v, -1)) { say(`Položka „${v}“ už v seznamu je.`); addIn.focus(); return; }
    items.push(v);
    sortList(key, items);
    save(); say('');
    draw();
    addIn.value = '';
    addIn.focus();
  });

  const reset = el('button', {
    class: 'btn small', type: 'button',
    onclick: () => {
      if (!confirm(`Obnovit výchozí hodnoty seznamu „${def.title}“?`)) return;
      items.length = 0;
      items.push(...sortList(key, def.def.slice()));
      save(); say(''); draw();
    }
  }, 'Výchozí');

  return el('section', { class: 'panel', 'data-list': key },
    el('h3', { text: def.title }),
    el('p', { class: 'hint', text: def.hint }),
    rows, form,
    el('div', { class: 'lfoot' }, msg, reset));
}

function renderSettings() {
  const wrap = el('div', { class: 'detail' });
  wrap.append(
    el('section', { class: 'panel' },
      el('h3', { text: 'Vzhled' }),
      seg('theme', [
        { value: 'auto', label: 'Auto', icon: 'auto' },
        { value: 'light', label: 'Světlý', icon: 'sun' },
        { value: 'dark', label: 'Tmavý', icon: 'moon' }
      ], getTheme(), applyTheme, 'Vzhled aplikace'),
      el('p', { class: 'muted small-txt', style: 'margin-top:8px', text: 'Auto se řídí nastavením zařízení.' })),
    el('p', { class: 'muted', style: 'margin:4px 2px 12px', text: 'Seznamy voleb. Změna seznamu nemění hodnoty, které už jsou zadané u obvodů.' }));
  for (const k of LIST_KEYS) wrap.append(listPanel(k));
  wrap.append(el('p', { class: 'foot', text: 'Revizní deník · verze 4' }));
  $('setView').replaceChildren(wrap);
}

/* ================= Záloha ================= */
let bkFile = null;
const bkMsg = t => { $('bkMsg').textContent = t || ''; };
function setBkBusy(b) { for (const id of ['bkCreate', 'bkCreateStruct']) $(id).disabled = b; }

async function openBackup() {
  await flush();
  bkFile = null;
  $('bkReady').hidden = true;
  bkMsg('');
  setBkBusy(false);
  const base = `Položek: ${nodes.size}, fotografií: ${totalPhotos}.`;
  const tail = ' Součástí zálohy jsou i seznamy voleb a náčrt. Data jsou uložena jen v tomto zařízení – zálohuj je pravidelně.';
  $('bkInfo').textContent = base + tail;
  $('dlgBackup').showModal();
  try {
    if (navigator.storage && navigator.storage.estimate) {
      const e = await navigator.storage.estimate();
      if (e && e.usage != null) {
        const mb = (e.usage / 1048576).toFixed(1).replace('.', ',');
        $('bkInfo').textContent = `${base} Využito přibližně ${mb} MB.${tail}`;
      }
    }
  } catch (e) { /* ignore */ }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}
function dataUrlToBlob(u) {
  const i = u.indexOf(',');
  const mime = (u.slice(5, i).split(';')[0]) || 'image/jpeg';
  const bin = atob(u.slice(i + 1));
  const arr = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
  return new Blob([arr], { type: mime });
}
const pad2 = v => String(v).padStart(2, '0');

async function buildBackup(withPhotos) {
  setBkBusy(true);
  $('bkReady').hidden = true;
  bkFile = null;
  bkMsg('Vytvářím soubor…');
  try {
    await flush();
    const dr = Draw.data();
    const parts = ['{"app":"reviznik","version":2,"exportedAt":' + Date.now() +
      ',"nodes":' + JSON.stringify([...nodes.values()]) +
      ',"settings":' + JSON.stringify(getLists()) +
      ',"drawing":' + JSON.stringify({ strokes: dr.strokes, updatedAt: dr.updatedAt }) +
      ',"photos":['];
    if (withPhotos) {
      const keys = await rq(db.transaction('photos').objectStore('photos').getAllKeys());
      let first = true;
      for (let i = 0; i < keys.length; i++) {
        bkMsg(`Vytvářím soubor… ${i + 1}/${keys.length}`);
        const rec = await rq(db.transaction('photos').objectStore('photos').get(keys[i]));
        if (!rec) continue;
        const data = await blobToDataUrl(rec.blob);
        parts.push((first ? '' : ',') + JSON.stringify({ id: rec.id, nodeId: rec.nodeId, caption: rec.caption || '', createdAt: rec.createdAt, data }));
        first = false;
      }
    }
    parts.push(']}');
    const d = new Date();
    const stamp = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    bkFile = new File(parts, `reviznik-${withPhotos ? 'zaloha' : 'struktura'}-${stamp}.json`, { type: 'application/json' });
    bkMsg(`Soubor je hotový (${(bkFile.size / 1048576).toFixed(1).replace('.', ',')} MB). Pokračuj tlačítkem „2. Uložit / sdílet soubor“.`);
    $('bkReady').hidden = false;
  } catch (e) {
    bkMsg('Vytvoření zálohy se nezdařilo: ' + (e && e.message ? e.message : e));
  } finally { setBkBusy(false); }
}

function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const a = el('a', { href: url, download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
async function shareBackup() {
  if (!bkFile) return;
  try {
    if (navigator.canShare && navigator.canShare({ files: [bkFile] })) {
      await navigator.share({ files: [bkFile], title: bkFile.name });
    } else downloadFile(bkFile);
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    downloadFile(bkFile);
  }
}

function normNode(x) {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !TYPE_NAMES[x.type]) return null;
  const n = {
    id: x.id, parentId: typeof x.parentId === 'string' ? x.parentId : null, type: x.type,
    name: String(x.name == null ? '' : x.name), description: String(x.description == null ? '' : x.description),
    createdAt: Number(x.createdAt) || Date.now(), updatedAt: Number(x.updatedAt) || 0
  };
  if (x.type === 'circuit') {
    const d = defaultDevice(), s = x.device || {};
    for (const k of Object.keys(d)) if (s[k] != null) d[k] = String(s[k]);
    if (d.kind !== 'rcbo') d.kind = 'mcb';
    n.device = d;
  }
  return n;
}

async function importBackup(file) {
  bkMsg('');
  let data;
  try { data = JSON.parse(await file.text()); } catch (e) { data = null; }
  if (!data || data.app !== 'reviznik' || !Array.isArray(data.nodes)) { bkMsg('Soubor není záloha této aplikace.'); return; }
  if (!confirm('Načíst data ze souboru? Nové položky se přidají. U existujících položek se použije novější verze, nic se nemaže.')) return;
  setBkBusy(true);
  try {
    await flush();
    let added = 0, updated = 0, kept = 0, photosNew = 0, listsNew = 0, drawingReplaced = false;

    // uzly
    const toPut = [];
    for (const raw of data.nodes) {
      const n = normNode(raw);
      if (!n) continue;
      const ex = nodes.get(n.id);
      if (!ex) { toPut.push(n); added++; }
      else if (n.updatedAt > (ex.updatedAt || 0)) { toPut.push(n); updated++; }
      else kept++;
    }
    if (toPut.length) {
      const tx = db.transaction('nodes', 'readwrite');
      const done = txDone(tx);
      const st = tx.objectStore('nodes');
      toPut.forEach(n => st.put(n));
      await done;
      toPut.forEach(n => nodes.set(n.id, n));
    }

    // fotky
    if (Array.isArray(data.photos)) {
      for (const p of data.photos) {
        if (!p || typeof p.id !== 'string' || typeof p.nodeId !== 'string' || typeof p.data !== 'string') continue;
        if (!nodes.has(p.nodeId)) continue;
        try {
          const tx = db.transaction('photos', 'readwrite');
          const done = txDone(tx);
          const st = tx.objectStore('photos');
          const ex = await rq(st.getKey(p.id));
          if (ex === undefined) {
            st.put({ id: p.id, nodeId: p.nodeId, blob: dataUrlToBlob(p.data), caption: String(p.caption || ''), createdAt: Number(p.createdAt) || Date.now() });
            photosNew++;
          }
          await done;
        } catch (e) { /* jednu vadnou fotku přeskoč */ }
      }
    }

    // seznamy
    if (data.settings && typeof data.settings === 'object') {
      const cur = getLists();
      for (const k of LIST_KEYS) {
        const inc = data.settings[k];
        if (!Array.isArray(inc)) continue;
        let changed = false;
        for (const v0 of inc) {
          const v = String(v0).trim();
          if (!v || cur[k].some(x => x.toLowerCase() === v.toLowerCase())) continue;
          cur[k].push(v); listsNew++; changed = true;
        }
        if (changed) setList(k, sortList(k, cur[k]));
      }
    }

    // náčrt
    if (data.drawing) drawingReplaced = Draw.mergeFrom(data.drawing);

    await loadAll();
    let m = `Hotovo. Nových položek: ${added}, aktualizovaných: ${updated}, ponechaných (místní je novější): ${kept}, nových fotografií: ${photosNew}.`;
    if (listsNew) m += ` Nových voleb v seznamech: ${listsNew}.`;
    if (drawingReplaced) m += ' Náčrt byl nahrazen novějším.';
    bkMsg(m);
    route();
  } catch (e) {
    bkMsg('Načtení se nezdařilo: ' + (e && e.message ? e.message : e));
  } finally { setBkBusy(false); }
}

/* ================= Inicializace ================= */
function wireDialogs() {
  $('addForm').addEventListener('submit', submitAdd);
  $('addCancel').addEventListener('click', () => $('dlgAdd').close());

  $('pvClose').addEventListener('click', () => $('dlgPhoto').close());
  $('pvPrev').addEventListener('click', () => stepViewer(-1));
  $('pvNext').addEventListener('click', () => stepViewer(1));
  $('pvDelete').addEventListener('click', deleteViewerPhoto);
  $('dlgPhoto').addEventListener('keydown', e => {
    if (e.target === $('pvCaption')) return;
    if (e.key === 'ArrowLeft') stepViewer(-1);
    else if (e.key === 'ArrowRight') stepViewer(1);
  });
  $('dlgPhoto').addEventListener('close', async () => {
    await saveCaption();
    if (vUrl) { URL.revokeObjectURL(vUrl); vUrl = null; }
    $('pvImg').removeAttribute('src');
    vList = [];
    if (view === 'tree' && detailId) refreshPhotos();
  });

  $('bkCreate').addEventListener('click', () => buildBackup(true));
  $('bkCreateStruct').addEventListener('click', () => buildBackup(false));
  $('bkShare').addEventListener('click', shareBackup);
  $('bkClose').addEventListener('click', () => $('dlgBackup').close());
  $('bkImport').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (f) await importBackup(f);
  });

  for (const id of ['fileCamera', 'fileGallery']) {
    $(id).addEventListener('change', e => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      addPhotos(files, photoTarget || detailId);
    });
  }
}

function showFatal(e) {
  const v = document.querySelector('.views');
  v.replaceChildren(el('div', { class: 'fatal', 'aria-live': 'polite' },
    el('p', { text: 'Nepodařilo se otevřít úložiště: ' + (e && e.message ? e.message : e) }),
    el('p', { class: 'muted', text: 'V Safari nesmí být zapnutý soukromý režim.' })));
}

async function init() {
  buildShell();
  updateMetaTheme();
  Draw.build($('drawView'));
  try {
    await openDb();
    await loadAll();
  } catch (e) { showFatal(e); return; }
  try {
    const rec = await rq(db.transaction('drawings').objectStore('drawings').get('main'));
    Draw.load(rec);
  } catch (e) { /* prázdný náčrt */ }
  wireDialogs();
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => { flush(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => { updateMetaTheme(); Draw.redraw(); };
  if (mq.addEventListener) mq.addEventListener('change', onScheme); else if (mq.addListener) mq.addListener(onScheme);
  route();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
init();
