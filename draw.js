'use strict';
/* Karta „Kreslení“. Používá globály z app.js (el, icon, db, txDone) až za běhu. */
const Draw = (() => {
  const COL = { brown: '#b0702d', blue: '#2f7fff', green: '#2fa84f', red: '#e5322d' };
  const NAMES = { ink: 'černá/bílá', brown: 'hnědá', blue: 'modrá', green: 'zelená', red: 'červená' };
  const WIDTHS = [2, 4, 8];
  const TOOLS = ['pen', 'eraser', 'pan'];

  let wrap, cv, ctx, hint;
  const ui = { tools: {}, colors: {}, widths: {}, undo: null, redo: null, fit: null, clear: null };
  let strokes = [], updatedAt = 0, undo = [], redo = [], cur = null;
  let view = { s: 1, x: 0, y: 0 }, W = 0, H = 0, dpr = 1;
  let colors = { line: '#e0e0e6', card: '#ffffff', ink: '#111111' };
  let raf = 0, saveTimer = 0, needSave = false, shown = false, built = false;
  const bboxes = new WeakMap();

  // pointer stav
  const pts = new Map();
  let mode = 'none', activeId = null, lastS = null, locked = false, gest = null;
  let eraseBase = null, erased = false, rect = null;

  const prefs = (() => {
    let o = {};
    try { o = JSON.parse(localStorage.getItem('drawPrefs') || '{}') || {}; } catch (e) { o = {}; }
    return {
      tool: TOOLS.includes(o.tool) ? o.tool : 'pen',
      color: (o.color === 'ink' || COL[o.color]) ? o.color : 'ink',
      width: WIDTHS.includes(o.width) ? o.width : 4
    };
  })();
  function savePrefs() { try { localStorage.setItem('drawPrefs', JSON.stringify(prefs)); } catch (e) { /* ignore */ } }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const r1 = v => Math.round(v * 10) / 10;

  /* ---------- pomocné ---------- */
  function readColors() {
    if (!wrap) return;
    const cs = getComputedStyle(wrap);
    colors.line = cs.getPropertyValue('--line').trim() || colors.line;
    colors.card = cs.getPropertyValue('--card').trim() || colors.card;
    colors.ink = cs.color || colors.ink;
  }
  function strokeColor(c) { return c === 'ink' ? colors.ink : (COL[c] || colors.ink); }

  function bbox(st) {
    let b = bboxes.get(st);
    if (b) return b;
    const p = st.p;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < p.length; i += 2) {
      if (p[i] < x0) x0 = p[i]; if (p[i] > x1) x1 = p[i];
      if (p[i + 1] < y0) y0 = p[i + 1]; if (p[i + 1] > y1) y1 = p[i + 1];
    }
    const h = st.w / 2;
    b = [x0 - h, y0 - h, x1 + h, y1 + h];
    bboxes.set(st, b);
    return b;
  }

  function normalize(list) {
    const out = [];
    for (const s of list || []) {
      if (!s || !Array.isArray(s.p) || s.p.length < 2 || s.p.length % 2) continue;
      if (!s.p.every(Number.isFinite)) continue;
      out.push({ c: (s.c === 'ink' || COL[s.c]) ? s.c : 'ink', w: Number(s.w) > 0 ? Number(s.w) : 4, p: s.p.slice() });
    }
    return out;
  }

  /* ---------- vykreslování ---------- */
  function requestRender() { if (!raf) raf = requestAnimationFrame(render); }

  function drawStroke(st) {
    const p = st.p, n = p.length >> 1;
    ctx.lineWidth = st.w;
    const col = strokeColor(st.c);
    ctx.strokeStyle = col; ctx.fillStyle = col;
    if (n === 1) {
      ctx.beginPath(); ctx.arc(p[0], p[1], st.w / 2, 0, Math.PI * 2); ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    if (n === 2) {
      ctx.lineTo(p[2], p[3]);
    } else {
      for (let i = 1; i < n - 1; i++) {
        const mx = (p[2 * i] + p[2 * i + 2]) / 2, my = (p[2 * i + 1] + p[2 * i + 3]) / 2;
        ctx.quadraticCurveTo(p[2 * i], p[2 * i + 1], mx, my);
      }
      ctx.lineTo(p[2 * n - 2], p[2 * n - 1]);
    }
    ctx.stroke();
  }

  function render() {
    raf = 0;
    if (!ctx || !W || !H) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = colors.card;
    ctx.fillRect(0, 0, W, H);
    // tečková mřížka
    let g = 40;
    while (g * view.s < 14) g *= 5;
    const step = g * view.s;
    const x0 = ((view.x % step) + step) % step, y0 = ((view.y % step) + step) % step;
    ctx.fillStyle = colors.line;
    for (let x = x0; x < W; x += step) for (let y = y0; y < H; y += step) ctx.fillRect(x - 1, y - 1, 2, 2);
    // čáry
    ctx.setTransform(dpr * view.s, 0, 0, dpr * view.s, dpr * view.x, dpr * view.y);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const vx0 = -view.x / view.s, vy0 = -view.y / view.s, vx1 = (W - view.x) / view.s, vy1 = (H - view.y) / view.s;
    const vis = st => { const b = bbox(st); return !(b[2] < vx0 || b[0] > vx1 || b[3] < vy0 || b[1] > vy1); };
    for (const st of strokes) if (vis(st)) drawStroke(st);
    if (cur) drawStroke(cur);
    hint.hidden = strokes.length > 0 || !!cur;
  }

  function resize() {
    if (!wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    dpr = window.devicePixelRatio || 1;
    if (!w || !h) { W = 0; H = 0; return; }
    if (w !== W || h !== H || cv.width !== Math.round(w * dpr)) {
      W = w; H = h;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    requestRender();
  }

  function fit() {
    if (!W) return;
    if (!strokes.length) { view = { s: 1, x: W / 2, y: H / 2 }; requestRender(); return; }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const st of strokes) {
      const b = bbox(st);
      x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]);
    }
    const pad = 40;
    const bw = Math.max(x1 - x0, 1), bh = Math.max(y1 - y0, 1);
    const s = clamp(Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh), 0.1, 3);
    view.s = s;
    view.x = W / 2 - ((x0 + x1) / 2) * s;
    view.y = H / 2 - ((y0 + y1) / 2) * s;
    requestRender();
  }

  /* ---------- historie a ukládání ---------- */
  function pushHistory() {
    undo.push(strokes);
    if (undo.length > 100) undo.shift();
    redo = [];
  }
  function touch() {
    updatedAt = Date.now();
    needSave = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 600);
    updateUI();
    requestRender();
  }
  function saveNow() {
    clearTimeout(saveTimer);
    if (!needSave || typeof db === 'undefined' || !db) return Promise.resolve();
    needSave = false;
    try {
      const tx = db.transaction('drawings', 'readwrite');
      tx.objectStore('drawings').put(data());
      return txDone(tx).catch(() => { needSave = true; });
    } catch (e) { needSave = true; return Promise.resolve(); }
  }
  function data() { return { id: 'main', strokes, updatedAt }; }

  function doUndo() {
    if (!undo.length) return;
    redo.push(strokes); strokes = undo.pop(); touch();
  }
  function doRedo() {
    if (!redo.length) return;
    undo.push(strokes); strokes = redo.pop(); touch();
  }
  function doClear() {
    if (!strokes.length) return;
    if (!confirm('Smazat celý náčrt? Jde vrátit tlačítkem Zpět.')) return;
    pushHistory(); strokes = []; touch();
  }

  /* ---------- vstup ---------- */
  function pos(e) {
    const r = rect || cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  const toWorld = p => [r1((p.x - view.x) / view.s), r1((p.y - view.y) / view.s)];

  function segDist2(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = clamp(t, 0, 1);
    const cx = ax + t * dx - px, cy = ay + t * dy - py;
    return cx * cx + cy * cy;
  }
  function hitStroke(st, wx, wy, r) {
    const b = bbox(st);
    if (wx < b[0] - r || wx > b[2] + r || wy < b[1] - r || wy > b[3] + r) return false;
    const rr = r + st.w / 2, lim = rr * rr, p = st.p, n = p.length >> 1;
    if (n === 1) return segDist2(wx, wy, p[0], p[1], p[0], p[1]) <= lim;
    for (let i = 0; i < n - 1; i++) {
      if (segDist2(wx, wy, p[2 * i], p[2 * i + 1], p[2 * i + 2], p[2 * i + 3]) <= lim) return true;
    }
    return false;
  }
  function eraseAt(sp) {
    const [wx, wy] = [(sp.x - view.x) / view.s, (sp.y - view.y) / view.s];
    const r = 14 / view.s;
    let any = false;
    const keep = [];
    for (const st of strokes) { if (hitStroke(st, wx, wy, r)) any = true; else keep.push(st); }
    if (any) { strokes = keep; erased = true; requestRender(); }
  }
  function eraseMove(p) {
    const a = lastS || p;
    const d = Math.hypot(p.x - a.x, p.y - a.y);
    const n = Math.max(1, Math.ceil(d / 6));
    for (let i = 1; i <= n; i++) eraseAt({ x: a.x + (p.x - a.x) * i / n, y: a.y + (p.y - a.y) * i / n });
    lastS = p;
  }
  function commitErase() {
    if (erased && eraseBase) {
      undo.push(eraseBase);
      if (undo.length > 100) undo.shift();
      redo = [];
      touch();
    }
    erased = false; eraseBase = null;
  }
  function commitCur() {
    if (cur && cur.p.length >= 2) {
      pushHistory();
      strokes = strokes.concat([cur]);
      cur = null;
      touch();
    } else cur = null;
  }
  function abortCurrent() {
    if (mode === 'draw') cur = null;
    else if (mode === 'erase') commitErase();
    mode = 'none'; activeId = null;
  }
  function firstTwo() { return Array.from(pts.values()).slice(0, 2); }
  function beginGesture() {
    if (pts.size < 2) return;
    const [a, b] = firstTwo();
    gest = {
      cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2,
      d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), view: { ...view }
    };
  }
  function updateGesture() {
    if (!gest || pts.size < 2) return;
    const [a, b] = firstTwo();
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const d = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const ns = clamp(gest.view.s * d / gest.d, 0.1, 8);
    const wx = (gest.cx - gest.view.x) / gest.view.s, wy = (gest.cy - gest.view.y) / gest.view.s;
    view.s = ns; view.x = cx - wx * ns; view.y = cy - wy * ns;
    requestRender();
  }
  function zoomAt(sx, sy, ns) {
    ns = clamp(ns, 0.1, 8);
    const wx = (sx - view.x) / view.s, wy = (sy - view.y) / view.s;
    view.s = ns; view.x = sx - wx * ns; view.y = sy - wy * ns;
    requestRender();
  }
  function addPoint(p) {
    if (!cur) return;
    if (lastS && Math.hypot(p.x - lastS.x, p.y - lastS.y) < 0.6) return;
    lastS = p;
    const w = toWorld(p);
    cur.p.push(w[0], w[1]);
    requestRender();
  }

  function onDown(e) {
    rect = cv.getBoundingClientRect();
    if (e.pointerType === 'mouse') {
      if (e.button === 1 || e.button === 2) {
        e.preventDefault();
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        abortCurrent();
        mode = 'mpan'; activeId = e.pointerId; lastS = pos(e);
        return;
      }
      if (e.button !== 0) return;
    }
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    pts.set(e.pointerId, pos(e));
    if (pts.size >= 2) {
      if (pts.size === 2 || mode !== 'gesture') {
        abortCurrent();
        mode = 'gesture'; locked = true;
        beginGesture();
      }
      requestRender();
      return;
    }
    if (locked) return;
    const p = pos(e);
    activeId = e.pointerId; lastS = p;
    if (prefs.tool === 'pen') {
      mode = 'draw';
      const w = toWorld(p);
      cur = { c: prefs.color, w: prefs.width, p: [w[0], w[1]] };
    } else if (prefs.tool === 'eraser') {
      mode = 'erase'; eraseBase = strokes; erased = false;
      eraseAt(p);
    } else {
      mode = 'pan';
    }
    requestRender();
  }

  function onMove(e) {
    if (mode === 'mpan' && e.pointerId === activeId) {
      const p = pos(e);
      view.x += p.x - lastS.x; view.y += p.y - lastS.y; lastS = p;
      requestRender();
      return;
    }
    if (!pts.has(e.pointerId)) return;
    const p = pos(e);
    if (mode === 'gesture') { pts.set(e.pointerId, p); updateGesture(); return; }
    pts.set(e.pointerId, p);
    if (e.pointerId !== activeId) return;
    if (mode === 'draw') {
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const ev of (evs.length ? evs : [e])) addPoint(pos(ev));
    } else if (mode === 'erase') {
      eraseMove(p);
    } else if (mode === 'pan') {
      view.x += p.x - lastS.x; view.y += p.y - lastS.y; lastS = p;
      requestRender();
    }
  }

  function onUp(e, cancel) {
    if (mode === 'mpan' && e.pointerId === activeId) { mode = 'none'; activeId = null; return; }
    if (!pts.delete(e.pointerId)) return;
    if (e.pointerId === activeId) {
      if (mode === 'draw') { if (cancel) cur = null; else commitCur(); }
      else if (mode === 'erase') commitErase();
      mode = 'none'; activeId = null;
    }
    if (pts.size === 0) { mode = 'none'; locked = false; activeId = null; gest = null; }
    requestRender();
  }

  /* ---------- panel nástrojů ---------- */
  function updateUI() {
    if (!built) return;
    for (const t of TOOLS) ui.tools[t].setAttribute('aria-pressed', String(prefs.tool === t));
    for (const c in ui.colors) ui.colors[c].setAttribute('aria-pressed', String(prefs.color === c));
    for (const w of WIDTHS) ui.widths[w].setAttribute('aria-pressed', String(prefs.width === w));
    ui.undo.disabled = !undo.length;
    ui.redo.disabled = !redo.length;
    ui.fit.disabled = !strokes.length;
    ui.clear.disabled = !strokes.length;
  }
  function setTool(t) { prefs.tool = t; savePrefs(); updateUI(); }

  function btn(label, iconName, onclick, extra) {
    return el('button', { class: 'btn icon-only' + (extra ? ' ' + extra : ''), type: 'button', 'aria-label': label, title: label, onclick }, icon(iconName));
  }

  function build(container) {
    const toolNames = { pen: ['Pero', 'pen'], eraser: ['Guma (maže celé čáry)', 'eraser'], pan: ['Posun plátna', 'move'] };
    const gTools = el('div', { class: 'dgroup', role: 'group', 'aria-label': 'Nástroje' });
    for (const t of TOOLS) {
      ui.tools[t] = btn(toolNames[t][0], toolNames[t][1], () => setTool(t));
      gTools.append(ui.tools[t]);
    }
    const gColors = el('div', { class: 'dgroup', role: 'group', 'aria-label': 'Barvy' });
    for (const c of ['ink', 'brown', 'blue', 'green', 'red']) {
      const b = el('button', { class: 'swatch', type: 'button', 'data-c': c, 'aria-label': 'Barva: ' + NAMES[c], title: 'Barva: ' + NAMES[c] });
      if (COL[c]) b.style.setProperty('--sw', COL[c]);
      b.addEventListener('click', () => { prefs.color = c; if (prefs.tool !== 'pen') prefs.tool = 'pen'; savePrefs(); updateUI(); });
      ui.colors[c] = b; gColors.append(b);
    }
    const gWidths = el('div', { class: 'dgroup', role: 'group', 'aria-label': 'Tloušťka' });
    for (const w of WIDTHS) {
      const dot = el('span', { class: 'wdot' });
      const sz = { 2: 4, 4: 8, 8: 14 }[w];
      dot.style.width = dot.style.height = sz + 'px';
      const b = el('button', { class: 'btn icon-only', type: 'button', 'aria-label': 'Tloušťka ' + w, title: 'Tloušťka ' + w }, dot);
      b.addEventListener('click', () => { prefs.width = w; if (prefs.tool !== 'pen') prefs.tool = 'pen'; savePrefs(); updateUI(); });
      ui.widths[w] = b; gWidths.append(b);
    }
    ui.undo = btn('Zpět', 'undo', doUndo);
    ui.redo = btn('Znovu', 'redo', doRedo);
    ui.fit = btn('Zobrazit celý náčrt', 'fit', fit);
    ui.clear = btn('Smazat celý náčrt', 'trash', doClear, 'danger');
    const gAct = el('div', { class: 'dgroup', role: 'group', 'aria-label': 'Akce' }, ui.undo, ui.redo, ui.fit, ui.clear);

    cv = el('canvas', { 'aria-label': 'Plátno pro náčrt obvodu', role: 'img' });
    hint = el('div', { class: 'dhint' },
      el('p', { text: 'Kresli myší, prstem nebo perem.' }),
      el('p', { text: 'Dva prsty = posun a přiblížení (na PC kolečko myši a pravé tlačítko).' }));
    wrap = el('div', { class: 'dwrap' }, cv, hint);
    container.replaceChildren(el('div', { class: 'dtools' }, gTools, gColors, gWidths, gAct), wrap);
    ctx = cv.getContext('2d');
    built = true;

    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', e => onUp(e, false));
    cv.addEventListener('pointercancel', e => onUp(e, true));
    cv.addEventListener('wheel', e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(e.clientX - r.left, e.clientY - r.top, view.s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0015)));
    }, { passive: false });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('gesturestart', e => e.preventDefault());
    cv.addEventListener('gesturechange', e => e.preventDefault());

    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => { resize(); }).observe(wrap);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveNow(); });
    window.addEventListener('pagehide', saveNow);
    readColors();
    updateUI();
  }

  function show() {
    if (!built) return;
    readColors();
    resize();
    if (!shown && W) { shown = true; fit(); }
    updateUI();
    requestRender();
  }

  function load(record) {
    strokes = []; updatedAt = 0; undo = []; redo = []; cur = null;
    if (record && Array.isArray(record.strokes)) {
      strokes = normalize(record.strokes);
      updatedAt = Number(record.updatedAt) || 0;
    }
    if (shown) fit();
    updateUI(); requestRender();
  }

  /** Nahradí náčrt jen když je záznam novější. Vrací true, pokud byl nahrazen. */
  function mergeFrom(record) {
    if (!record || !Array.isArray(record.strokes)) return false;
    const ts = Number(record.updatedAt) || 0;
    if (ts <= updatedAt) return false;
    strokes = normalize(record.strokes); updatedAt = ts; undo = []; redo = []; cur = null;
    needSave = true; saveNow();
    if (shown) fit();
    updateUI(); requestRender();
    return true;
  }

  function redraw() { readColors(); requestRender(); }

  return { build, show, load, data, mergeFrom, redraw };
})();
