'use strict';
/* RevHelper – karta Kreslení. Globální objekt Draw.
   Používá globály z app.js (el, icon, db, txDone) až za běhu. */
const Draw = (() => {
  const COLORS = { brown: '#b0702d', blue: '#2f7fff', green: '#2fa84f', red: '#e5322d' };
  const COLOR_NAMES = { ink: 'černá', brown: 'hnědá', blue: 'modrá', green: 'zelená', red: 'červená' };
  const WIDTHS = [2, 4, 8];
  const MIN_S = 0.1, MAX_S = 8;

  let canvas, ctx, wrap, hint;
  const btns = { tools: {}, colors: {}, widths: {}, undo: null, redo: null, fit: null, clear: null };
  let curId = null;   // id záznamu v úložišti drawings (sketch:<budova>); null = žádná budova
  let strokes = [], updatedAt = 0, undo = [], redo = [];
  let view = { s: 1, x: 0, y: 0 };
  let prefs = { tool: 'pen', drawTool: 'pen', color: 'ink', width: 4 };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem('drawPrefs')) || {}); } catch (e) {}
  if (!['pen', 'line', 'erase', 'pan'].includes(prefs.tool)) prefs.tool = 'pen';
  if (prefs.drawTool !== 'line') prefs.drawTool = 'pen';
  if (prefs.tool === 'pen' || prefs.tool === 'line') prefs.drawTool = prefs.tool;
  if (prefs.color !== 'ink' && !COLORS[prefs.color]) prefs.color = 'ink';
  if (!WIDTHS.includes(prefs.width)) prefs.width = 4;

  let W = 0, H = 0, dpr = 1, raf = 0, needFit = false, visible = false;
  let dirty = false, saveTimer = null;
  let inkColor = '#111', gridColor = '#e0e0e6';
  const ptrs = new Map();
  let mode = null, cur = null, eraseBase = null, lock = false, gest = null, panLast = null, lastS = null, lastErase = null;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const strokeColor = c => (c === 'ink' ? inkColor : (COLORS[c] || inkColor));

  /* ---------- sestavení ---------- */
  function build(container) {
    const tb = el('div', { class: 'dtools', role: 'toolbar', 'aria-label': 'Nástroje kreslení' });
    const grp = (...k) => el('div', { class: 'dgrp' }, ...k);
    const tool = (t, label, ic, title) => (btns.tools[t] = el('button', { type: 'button', class: 'dbtn', 'aria-label': label, title: title || label, 'aria-pressed': 'false', onclick: () => setTool(t) }, icon(ic)));
    tb.append(grp(
      tool('pen', 'Pero', 'pen', 'Pero – volný pohyb'),
      tool('line', 'Úsečka', 'line', 'Úsečka – tažením od bodu k bodu (přichytává se ke koncům čar a po 45°)'),
      tool('erase', 'Guma (maže celé čáry)', 'eraser'),
      tool('pan', 'Posun plátna', 'move')));
    const cg = grp();
    ['ink', 'brown', 'blue', 'green', 'red'].forEach(c => {
      const dot = el('span', { class: 'dot', style: 'color:' + (c === 'ink' ? 'var(--text)' : COLORS[c]) });
      const b = el('button', { type: 'button', class: 'dbtn sw', 'aria-label': 'Barva: ' + COLOR_NAMES[c], title: 'Barva: ' + COLOR_NAMES[c], 'aria-pressed': 'false', onclick: () => setColor(c) }, dot);
      btns.colors[c] = b; cg.append(b);
    });
    tb.append(cg);
    const wg = grp();
    WIDTHS.forEach(w => {
      const dot = el('span', { class: 'dot', style: `width:${w + 4}px;height:${w + 4}px` });
      const b = el('button', { type: 'button', class: 'dbtn', 'aria-label': 'Tloušťka: ' + w, title: 'Tloušťka: ' + w, 'aria-pressed': 'false', onclick: () => setWidth(w) }, dot);
      btns.widths[w] = b; wg.append(b);
    });
    tb.append(wg);
    const act = (label, ic, fn) => el('button', { type: 'button', class: 'dbtn', 'aria-label': label, title: label, onclick: fn }, icon(ic));
    btns.undo = act('Zpět', 'undo', doUndo);
    btns.redo = act('Znovu', 'redo', doRedo);
    btns.fit = act('Zobrazit celý náčrt', 'fit', () => fit());
    btns.clear = act('Smazat celý náčrt', 'trash', clearAll);
    tb.append(grp(btns.undo, btns.redo, btns.fit, btns.clear));

    canvas = el('canvas', { 'aria-label': 'Plátno pro náčrt' });
    hint = el('div', { class: 'dhint' },
      el('p', null, 'Zakresli půdorys, vedení hromosvodu a pozice svodů.'),
      el('p', null, 'Úsečka = tažením od bodu k bodu. Pero = volná čára myší, prstem nebo perem.'),
      el('p', null, 'Dva prsty = posun a přiblížení (na PC kolečko myši a pravé tlačítko).'));
    wrap = el('div', { class: 'dwrap' }, canvas, hint);
    container.append(tb, wrap);
    ctx = canvas.getContext('2d');

    new ResizeObserver(() => resize()).observe(wrap);
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('lostpointercapture', e => { if (ptrs.has(e.pointerId) && e.pointerType === 'touch') onUp(e); });
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const p = pos(e);
      zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015)));
    }, { passive: false });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('gesturestart', e => e.preventDefault());
    canvas.addEventListener('gesturechange', e => e.preventDefault());
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
    addEventListener('pagehide', saveNow);
    refreshBtns();
  }

  /* ---------- předvolby a tlačítka ---------- */
  function savePrefs() { try { localStorage.setItem('drawPrefs', JSON.stringify(prefs)); } catch (e) {} }
  function setTool(t) { prefs.tool = t; if (t === 'pen' || t === 'line') prefs.drawTool = t; savePrefs(); refreshBtns(); }
  // volba barvy / tloušťky při gumě nebo posunu vrátí poslední kreslicí nástroj (pero nebo úsečka)
  function backToDrawing() { if (prefs.tool === 'erase' || prefs.tool === 'pan') prefs.tool = prefs.drawTool; }
  function setColor(c) { prefs.color = c; backToDrawing(); savePrefs(); refreshBtns(); }
  function setWidth(w) { prefs.width = w; backToDrawing(); savePrefs(); refreshBtns(); }
  function refreshBtns() {
    if (!btns.undo) return;
    for (const t in btns.tools) btns.tools[t].setAttribute('aria-pressed', String(prefs.tool === t));
    for (const c in btns.colors) btns.colors[c].setAttribute('aria-pressed', String(prefs.color === c));
    for (const w in btns.widths) btns.widths[w].setAttribute('aria-pressed', String(prefs.width === +w));
    btns.undo.disabled = !undo.length;
    btns.redo.disabled = !redo.length;
    btns.fit.disabled = !strokes.length;
    btns.clear.disabled = !strokes.length;
    if (hint) hint.hidden = strokes.length > 0 || !!cur;
  }

  /* ---------- historie a ukládání ---------- */
  function changed() {
    updatedAt = Date.now(); dirty = true;
    clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 600);
    refreshBtns(); schedule();
  }
  function commit(next) {
    undo.push(strokes); if (undo.length > 100) undo.shift();
    redo = []; strokes = next; changed();
  }
  function doUndo() { if (!undo.length) return; redo.push(strokes); strokes = undo.pop(); changed(); }
  function doRedo() { if (!redo.length) return; undo.push(strokes); strokes = redo.pop(); changed(); }
  function clearAll() {
    if (!strokes.length) return;
    if (!confirm('Smazat celý náčrt? Jde vrátit tlačítkem Zpět.')) return;
    commit([]);
  }
  function data() { return { id: curId, strokes, updatedAt }; }
  function saveNow() {
    clearTimeout(saveTimer); saveTimer = null;
    if (!dirty || !curId || typeof db === 'undefined' || !db) return;
    dirty = false;
    try {
      const tx = db.transaction('drawings', 'readwrite');
      tx.objectStore('drawings').put(data());
      txDone(tx).catch(() => { dirty = true; });
    } catch (e) { dirty = true; }
  }
  function load(rec) {
    strokes = rec && Array.isArray(rec.strokes) ? rec.strokes : [];
    updatedAt = rec && rec.updatedAt ? rec.updatedAt : 0;
    undo = []; redo = []; cur = null; dirty = false;
    needFit = strokes.length > 0;
    if (visible && W) { if (needFit) { needFit = false; fit(); } }
    refreshBtns(); schedule();
  }
  /* přepne na náčrt jiné budovy: rozpracovaný se uloží, pohled se vrátí na výchozí */
  function open(id, rec) {
    saveNow();
    curId = id; view = { s: 1, x: 0, y: 0 };
    load(rec);
  }
  /* odpojí náčrt bez uložení (budova byla smazána nebo se načítá znovu z databáze) */
  function drop() {
    clearTimeout(saveTimer); saveTimer = null; dirty = false;
    curId = null; view = { s: 1, x: 0, y: 0 };
    load(null);
  }

  /* ---------- zobrazení ---------- */
  function refreshColors() {
    if (!canvas) return;
    const cs = getComputedStyle(canvas);
    inkColor = cs.color || '#111';
    gridColor = cs.getPropertyValue('--line').trim() || '#e0e0e6';
  }
  function resize() {
    if (!wrap) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (!w || !h) return;
    dpr = window.devicePixelRatio || 1;
    W = w; H = h;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    schedule();
  }
  function show() {
    visible = true;
    refreshColors(); resize();
    if (needFit && W) { needFit = false; fit(); }
    schedule();
  }
  function hide() { visible = false; saveNow(); }
  function redraw() { refreshColors(); schedule(); }
  function schedule() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); }

  function pathFor(p, s, ox, oy) {
    const n = p.length / 2;
    ctx.beginPath();
    ctx.moveTo(p[0] * s + ox, p[1] * s + oy);
    if (n === 2) { ctx.lineTo(p[2] * s + ox, p[3] * s + oy); return; }
    for (let i = 1; i < n - 1; i++) {
      const cx = p[i * 2] * s + ox, cy = p[i * 2 + 1] * s + oy;
      const mx = (cx + (p[i * 2 + 2] * s + ox)) / 2, my = (cy + (p[i * 2 + 3] * s + oy)) / 2;
      ctx.quadraticCurveTo(cx, cy, mx, my);
    }
    ctx.lineTo(p[(n - 1) * 2] * s + ox, p[(n - 1) * 2 + 1] * s + oy);
  }
  function drawStroke(st) {
    const s = view.s, lw = Math.max(1, st.w * s);
    ctx.strokeStyle = ctx.fillStyle = strokeColor(st.c);
    if (st.p.length < 4) {
      ctx.beginPath(); ctx.arc(st.p[0] * s + view.x, st.p[1] * s + view.y, lw / 2, 0, Math.PI * 2); ctx.fill();
      return;
    }
    ctx.lineWidth = lw;
    pathFor(st.p, s, view.x, view.y);
    ctx.stroke();
  }
  function render() {
    if (!ctx || !W) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // tečková mřížka
    let sp = 40 * view.s, step = 40;
    while (sp < 12) { sp *= 5; step *= 5; }
    ctx.fillStyle = gridColor;
    const x0 = ((view.x % sp) + sp) % sp, y0 = ((view.y % sp) + sp) % sp;
    for (let x = x0; x < W; x += sp) for (let y = y0; y < H; y += sp) ctx.fillRect(x - 1, y - 1, 2, 2);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const st of strokes) drawStroke(st);
    if (cur) drawStroke(cur);
  }

  /* ---------- pohled ---------- */
  function zoomAt(cx, cy, k) {
    const ns = clamp(view.s * k, MIN_S, MAX_S), r = ns / view.s;
    view.x = cx - (cx - view.x) * r; view.y = cy - (cy - view.y) * r; view.s = ns;
    schedule();
  }
  function fit() {
    if (!strokes.length || !W) return;
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const st of strokes) {
      const h = st.w / 2;
      for (let i = 0; i < st.p.length; i += 2) {
        a = Math.min(a, st.p[i] - h); c = Math.max(c, st.p[i] + h);
        b = Math.min(b, st.p[i + 1] - h); d = Math.max(d, st.p[i + 1] + h);
      }
    }
    const pad = 40, bw = Math.max(c - a, 1), bh = Math.max(d - b, 1);
    const s = clamp(Math.min((W - 2 * pad) / bw, (H - 2 * pad) / bh, 3), MIN_S, MAX_S);
    view.s = s; view.x = W / 2 - ((a + c) / 2) * s; view.y = H / 2 - ((b + d) / 2) * s;
    schedule();
  }

  /* ---------- vstup ---------- */
  function pos(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  const toWorld = (x, y) => [Math.round((x - view.x) / view.s * 10) / 10, Math.round((y - view.y) / view.s * 10) / 10];

  function onDown(e) {
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    const p = pos(e);
    const rec = { x: p.x, y: p.y, pan: e.pointerType === 'mouse' && e.button !== 0 };
    ptrs.set(e.pointerId, rec);
    if (lock) { if (ptrs.size === 2) startGesture(); return; }
    if (ptrs.size >= 2) { cancelAction(); lock = true; startGesture(); return; }
    startAction(rec);
  }
  function startGesture() {
    const [a, b] = [...ptrs.values()];
    gest = { cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) };
  }
  function cancelAction() {
    if (mode === 'pen' || mode === 'line') cur = null;
    else if (mode === 'erase') endErase();
    mode = null; panLast = null; refreshBtns(); schedule();
  }
  function startAction(rec) {
    mode = rec.pan ? 'pan' : prefs.tool;
    if (mode === 'pen') {
      cur = { c: prefs.color, w: prefs.width, p: toWorld(rec.x, rec.y) };
      lastS = { x: rec.x, y: rec.y };
      refreshBtns(); schedule();
    } else if (mode === 'line') {
      const w = [(rec.x - view.x) / view.s, (rec.y - view.y) / view.s];
      const s = nearEnd(w[0], w[1]) || [r1(w[0]), r1(w[1])];
      cur = { c: prefs.color, w: prefs.width, p: [s[0], s[1], s[0], s[1]] };
      refreshBtns(); schedule();
    } else if (mode === 'erase') {
      eraseBase = strokes; lastErase = null;
      eraseTo(rec.x, rec.y);
    } else {
      panLast = { x: rec.x, y: rec.y };
    }
  }
  function onMove(e) {
    const rec = ptrs.get(e.pointerId);
    if (!rec) return;
    if (lock) {
      const p = pos(e); rec.x = p.x; rec.y = p.y;
      if (ptrs.size === 2 && gest) {
        const [a, b] = [...ptrs.values()];
        const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, d = Math.hypot(a.x - b.x, a.y - b.y);
        view.x += cx - gest.cx; view.y += cy - gest.cy;
        if (gest.d > 0 && d > 0) {
          const ns = clamp(view.s * d / gest.d, MIN_S, MAX_S), r = ns / view.s;
          view.x = cx - (cx - view.x) * r; view.y = cy - (cy - view.y) * r; view.s = ns;
        }
        gest = { cx, cy, d };
        schedule();
      }
      return;
    }
    const evs = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    for (const ev of (evs.length ? evs : [e])) {
      const p = pos(ev); rec.x = p.x; rec.y = p.y;
      if (mode === 'pen' && cur) {
        if (Math.hypot(p.x - lastS.x, p.y - lastS.y) >= 0.6) { const w = toWorld(p.x, p.y); cur.p.push(w[0], w[1]); lastS = { x: p.x, y: p.y }; schedule(); }
      } else if (mode === 'line' && cur) {
        const e2 = lineEnd(p.x, p.y);
        cur.p[2] = e2[0]; cur.p[3] = e2[1]; schedule();
      } else if (mode === 'erase') {
        eraseTo(p.x, p.y);
      } else if (mode === 'pan' && panLast) {
        view.x += p.x - panLast.x; view.y += p.y - panLast.y; panLast = { x: p.x, y: p.y }; schedule();
      }
    }
  }
  function onUp(e) {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (!lock && mode) {
      if (mode === 'pen' && cur) {
        if (e.type !== 'pointercancel') { const st = cur; cur = null; commit(strokes.concat([st])); } else cur = null;
      } else if (mode === 'line' && cur) {
        const st = cur; cur = null;
        const len = Math.hypot(st.p[2] - st.p[0], st.p[3] - st.p[1]) * view.s;
        if (e.type !== 'pointercancel' && len >= 3) commit(strokes.concat([st]));
      } else if (mode === 'erase') endErase();
      mode = null; panLast = null;
      refreshBtns(); schedule();
    }
    if (ptrs.size < 2) gest = null;
    if (ptrs.size === 0) { lock = false; gest = null; }
  }

  /* ---------- úsečka: přichytávání ke koncům čar a k úhlům po 45° ---------- */
  const r1 = v => Math.round(v * 10) / 10;
  function nearEnd(wx, wy) {
    const lim = 12 / view.s;
    let best = null, bd = lim;
    for (const st of strokes) {
      const p = st.p, n = p.length;
      for (const i of [0, n - 2]) {
        const d = Math.hypot(p[i] - wx, p[i + 1] - wy);
        if (d <= bd) { bd = d; best = [p[i], p[i + 1]]; }
      }
    }
    return best;
  }
  function lineEnd(x, y) {
    const wx = (x - view.x) / view.s, wy = (y - view.y) / view.s;
    const e = nearEnd(wx, wy);
    if (e) return e;
    const x0 = cur.p[0], y0 = cur.p[1], dx = wx - x0, dy = wy - y0, len = Math.hypot(dx, dy);
    if (len > 0) {
      const ang = Math.atan2(dy, dx), step = Math.PI / 4, near = Math.round(ang / step) * step;
      if (Math.abs(ang - near) < 4 * Math.PI / 180) return [r1(x0 + len * Math.cos(near)), r1(y0 + len * Math.sin(near))];
    }
    return [r1(wx), r1(wy)];
  }

  /* ---------- guma: maže celé čáry ---------- */
  function distSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = clamp(t, 0, 1);
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  function hits(st, wx, wy, r) {
    const p = st.p, lim = r + st.w / 2;
    if (p.length < 4) return Math.hypot(wx - p[0], wy - p[1]) <= lim;
    for (let i = 0; i + 3 < p.length; i += 2) if (distSeg(wx, wy, p[i], p[i + 1], p[i + 2], p[i + 3]) <= lim) return true;
    return false;
  }
  function eraseTo(x, y) {
    const r = 14 / view.s;
    const pts = [];
    if (lastErase) {
      const dist = Math.hypot(x - lastErase.x, y - lastErase.y), n = Math.max(1, Math.ceil(dist / 6));
      for (let i = 1; i <= n; i++) pts.push({ x: lastErase.x + (x - lastErase.x) * i / n, y: lastErase.y + (y - lastErase.y) * i / n });
    } else pts.push({ x, y });
    lastErase = { x, y };
    let next = strokes;
    for (const q of pts) {
      const w = [(q.x - view.x) / view.s, (q.y - view.y) / view.s];
      const keep = next.filter(st => !hits(st, w[0], w[1], r));
      if (keep.length !== next.length) next = keep;
    }
    if (next !== strokes) { strokes = next; schedule(); }
  }
  function endErase() {
    if (eraseBase && strokes !== eraseBase) {
      undo.push(eraseBase); if (undo.length > 100) undo.shift();
      redo = []; changed();
    }
    eraseBase = null; lastErase = null;
  }

  return { build, show, hide, open, drop, save: saveNow, data, redraw };
})();
