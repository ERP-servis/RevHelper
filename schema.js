/* Revizník – jednopólové schéma rozvaděče (SVG, tisk / PDF). Globální objekt Schema.
   Používá globály z app.js (nodes, childMap, feederOf, fedBoardOf, feedInfo, newBoard, newDevice) až za běhu.
   Rozměry jsou v mm: list A4 na šířku bez okrajů tisku (276 × 189), takže se SVG tiskne v měřítku 1 : 1. */
'use strict';
const Schema = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 276, H = 189;
  const COLS = 10, CW = 23, X0 = 34;          // přístrojů na listu, šířka sloupce, začátek sběrnice
  const YB = 62, Y2 = 86, YE = 110, TY = 113;  // hlavní sběrnice, sběrnice za chráničem, konec vedení, začátek tabulky
  const FONT = 'Arial, Helvetica, sans-serif';

  function s(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const line = (x1, y1, x2, y2, w) => s('line', { x1, y1, x2, y2, 'stroke-width': w || 0.35 });
  const rect = (x, y, w, h, o) => s('rect', Object.assign({ x, y, width: w, height: h, fill: 'none', 'stroke-width': 0.35 }, o || {}));
  /* text; pokud je delší než max, stlačí se na šířku max */
  function txt(x, y, str, o) {
    o = o || {};
    const size = o.size || 2.2, t = String(str == null ? '' : str);
    const e = s('text', { x, y, 'font-size': size, 'text-anchor': o.anchor || 'middle', 'font-weight': o.bold ? 'bold' : null, fill: o.fill || null }, t);
    if (o.max && t.length * size * 0.54 > o.max) { e.setAttribute('textLength', o.max); e.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    return e;
  }
  /* zalomení do řádků podle odhadu šířky, nejvýše maxLines (poslední se případně zkrátí) */
  function wrap(str, size, maxW, maxLines) {
    const per = Math.max(3, Math.floor(maxW / (size * 0.54))), words = String(str || '').split(/\s+/).filter(Boolean), lines = [];
    let cur = '';
    for (const w of words) {
      if (!cur) cur = w; else if ((cur + ' ' + w).length <= per) cur += ' ' + w; else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].slice(0, Math.max(1, per - 1)) + '…'; }
    return lines;
  }
  const first = v => String(v || '').split(/\r?\n/)[0].trim();
  /* název „F1 – Zásuvky“ se dělí na označení a spotřebič */
  function splitName(name) {
    const m = String(name || '').match(/^(.*?)\s+[–-]\s+(.+)$/);
    return m ? { id: m[1].trim(), load: m[2].trim() } : { id: String(name || '').trim(), load: '' };
  }
  const t = (o, k) => String((o && o[k]) == null ? '' : o[k]).trim();
  const join = (arr, sep) => arr.filter(Boolean).join(sep == null ? ' · ' : sep);

  function kindInfo(d) {
    const A = t(d, 'rated') ? t(d, 'rated') + ' A' : '', mA = t(d, 'rcdIn') ? t(d, 'rcdIn') + ' mA' : '', ch = t(d, 'characteristic');
    const icn = t(d, 'icn') ? t(d, 'icn') + ' kA' : '';
    switch (d.kind) {
      case 'rcd': return { kind: 'Chránič (RCD)', spec: join([t(d, 'rcdType') && 'typ ' + t(d, 'rcdType'), A, mA]), par: join([t(d, 'poles'), t(d, 'rcdVer'), t(d, 'manufacturer')]) };
      case 'rcbo': return { kind: 'Jistič-chránič', spec: join([ch, A, mA, t(d, 'rcdType') && 'typ ' + t(d, 'rcdType')]), par: join([t(d, 'poles'), icn, t(d, 'manufacturer')]) };
      case 'spd': return { kind: 'Přepěťová ochrana', spec: join([t(d, 'spdType'), t(d, 'uc') && 'Uc ' + t(d, 'uc') + ' V']), par: join([t(d, 'up') && 'Up ' + t(d, 'up') + ' kV', t(d, 'spdIn') && 'In ' + t(d, 'spdIn') + ' kA', t(d, 'manufacturer')]) };
      case 'fuse': return { kind: 'Pojistka', spec: join([t(d, 'fuseType'), t(d, 'fuseSize'), A]), par: t(d, 'manufacturer') };
      case 'other': return { kind: 'Jiný přístroj', spec: A, par: join([t(d, 'poles'), t(d, 'manufacturer')]) };
      default: return { kind: 'Jistič', spec: join([ch, A], ' '), par: join([t(d, 'poles'), icn, t(d, 'manufacturer')]) };
    }
  }

  /* značka přístroje ve sloupci cx (jednopólové schématické značky) */
  function symbol(g, cx, d, ys, yTop, yEnd, noLabel) {
    const k = d.kind;
    if (k === 'spd') {
      g.append(line(cx, yTop, cx, ys + 6), rect(cx - 1.8, ys + 6, 3.6, 7, { fill: '#fff' }), line(cx, ys + 13, cx, ys + 15.6),
        s('path', { d: `M${cx - 0.9} ${ys + 14} L${cx} ${ys + 15.8} L${cx + 0.9} ${ys + 14}`, fill: 'none', 'stroke-width': 0.3 }),
        line(cx - 3, ys + 16.2, cx + 3, ys + 16.2), line(cx - 2, ys + 17.6, cx + 2, ys + 17.6), line(cx - 1, ys + 19, cx + 1, ys + 19));
      return false;                                  // SPD nemá vedení dál
    }
    g.append(line(cx, yTop, cx, yEnd));
    if (k === 'fuse') g.append(rect(cx - 1.8, ys + 4, 3.6, 9, { fill: '#fff' }), line(cx, ys + 4, cx, ys + 13));
    else if (k === 'other') g.append(rect(cx - 3, ys + 4, 6, 8, { fill: '#fff' }));
    else {                                            // jistič, chránič, jistič-chránič: rozpínací kontakt s křížkem
      g.append(line(cx, ys + 11, cx - 3.2, ys + 4.5), line(cx - 1.2, ys + 2.3, cx + 1.2, ys + 4.7), line(cx - 1.2, ys + 4.7, cx + 1.2, ys + 2.3));
      if (k === 'rcd' || k === 'rcbo') g.append(s('circle', { cx, cy: ys + 15, r: 1.9, fill: '#fff', 'stroke-width': 0.35 }), line(cx, ys + 13.2, cx, ys + 16.8), noLabel ? null : txt(cx + 3.2, ys + 15.6, 'IΔ', { size: 1.7, anchor: 'start' }));
      if (k === 'mcb' || k === 'rcbo') g.append(rect(cx - 0.9, ys + 6.8, 1.8, 3, { fill: '#fff' }));   // tepelná a zkratová spoušť
    }
    return true;
  }

  function table(g, x, y, w, title, rows, labW) {
    const RH = 4.0;
    g.append(rect(x, y, w, RH + 0.4, { fill: '#dfe3e8' }), txt(x + 1.5, y + 3.2, title, { size: 2.3, anchor: 'start', bold: true, max: w - 3 }));
    rows.forEach(([l, v], i) => {
      const yy = y + RH + 0.4 + i * RH;
      g.append(rect(x, yy, labW, RH), rect(x + labW, yy, w - labW, RH),
        txt(x + 1.5, yy + 3, l, { size: 2.1, anchor: 'start', max: labW - 2.5 }), txt(x + labW + 1.5, yy + 3, v, { size: 2.2, anchor: 'start', bold: true, max: w - labW - 3 }));
    });
    return y + RH + 0.4 + rows.length * RH;
  }

  function sheet(p, info) {
    const { board: bn, cols, part, parts, main } = p, b = bn.board || newBoard(), feed = feedInfo(bn), fd = feederOf(bn);
    const g = s('g', { fill: 'none', stroke: '#000', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const svg = s('svg', { xmlns: NS, viewBox: `0 0 ${W} ${H}`, 'font-family': FONT, 'font-size': 2.2, class: 'sheetsvg' }, s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }), g);
    g.setAttribute('fill', 'none');
    const text = e => { e.setAttribute('fill', '#000'); e.setAttribute('stroke', 'none'); return e; };
    const T = (...a) => text(txt(...a));
    g.append(rect(2, 2, W - 4, H - 4, { 'stroke-width': 0.7 }));

    /* údaje o rozvaděči, naměřené hodnoty, přívod */
    const three = b.phases === '3fáz', cls2 = b.prot === '2. třída';
    const yA = table(g, 6, 6, 92, 'Údaje o rozvaděči', [
      ['Výrobce', t(b, 'manufacturer')], ['Typ', t(b, 'type')], ['Výrobní číslo', t(b, 'serial')], ['Rok výroby', t(b, 'year')],
      ['Jmenovité napětí Un [V]', t(b, 'un')], ['Jmenovitý proud In [A]', t(b, 'inom')], ['Jmenovitá frekvence [Hz]', t(b, 'fn')],
      ['Počet fází', t(b, 'phases')], ['Krytí (IP)', t(b, 'ip')], ['PEN / 2. třída', t(b, 'prot')], ['Výrobní štítek', b.noPlate ? 'chybí' : 'je']], 42);
    const mrows = [['Napětí L1 [V]', t(b, 'u1')]];
    if (three) mrows.push(['Napětí L2 [V]', t(b, 'u2')], ['Napětí L3 [V]', t(b, 'u3')]);
    mrows.push(['Impedance Z [Ω]', cls2 ? '–' : t(b, 'z')]);
    table(g, 102, 6, 62, 'Naměřené hodnoty rozvaděče', mrows, 34);
    const crow = [['Soustava sítě', t(b, 'sys')], ['Přívod (vedení)', feed.cable], ['Jištění přívodu', feed.prot]];
    if (fd) crow.push(['Napájen z', feed.from]);
    if (main) crow.push(['Hlavní chránič', splitName(main.name).id + ' · ' + kindInfo(main.device || {}).spec]);
    const note = first(bn.description);
    if (note) crow.push(['Poznámka', note]);
    table(g, 168, 6, 102, 'Přívod a napájení', crow, 30);
    g.querySelectorAll('text').forEach(e => { e.setAttribute('fill', '#000'); e.setAttribute('stroke', 'none'); });

    /* přívod a sběrnice */
    const n = cols.length, xe = X0 + Math.max(n, 1) * CW, cxOf = i => X0 + i * CW + CW / 2;
    g.append(line(12, 56, 12, YB, 0.6), s('path', { d: 'M10.2 58.6 L12 55.6 L13.8 58.6 Z', fill: '#000', 'stroke-width': 0.2 }), line(12, YB, X0, YB, 0.6));
    const ty = main ? 3.2 : 0;
    if (main) {   // hlavní chránič na přívodu před sběrnicí (značka otočená do vodorovné polohy)
      const gm = s('g', { transform: `translate(23 ${YB}) rotate(-90)` });
      symbol(gm, 0, main.device || newDevice(), -9, -11, 11, true);
      g.append(gm, T(15.5, YB - 5.8, join([splitName(main.name).id, t(main.device, 'rcdIn') ? t(main.device, 'rcdIn') + ' mA' : '', t(main.device, 'rcdVer').startsWith('Selektivní') ? 'S' : ''], ' · '), { size: 2.1, bold: true, anchor: 'start', max: 20 }));
      g.append(T(6, YB + 4.4, 'Přívod', { size: 2.2, bold: true, anchor: 'start' }));
    } else g.append(T(15, YB - 1.6, 'Přívod', { size: 2.2, bold: true, anchor: 'start' }));
    g.append(T(6, YB + 5 + ty, feed.cable, { size: 2, anchor: 'start', max: 26 }), T(6, YB + 8.2 + ty, feed.prot, { size: 2, anchor: 'start', max: 26 }));
    if (fd) g.append(T(6, YB + 11.4 + ty, '← ' + feed.from.split(' (')[0], { size: 2, anchor: 'start', max: 26 }));
    g.append(line(X0, YB, xe, YB, 1.3));
    const ph = three ? '3/N/PE' : (b.phases === '1fáz' ? '1/N/PE' : '');
    const bus = join([ph && ph + ' ~', t(b, 'fn') && t(b, 'fn') + ' Hz', t(b, 'un') && t(b, 'un') + ' V', t(b, 'sys')], ' ');
    g.append(T(xe, YB - 2.2, bus, { size: 2.2, anchor: 'end', max: 110 }));
    if (part > 0) g.append(T(X0, YB - 2.2, '← pokračování z předchozího listu', { size: 2, anchor: 'start' }));
    if (part < parts - 1) g.append(T(xe, YB + 3.4, 'pokračuje na dalším listu →', { size: 2, anchor: 'end' }));

    /* sběrnice za chráničem (RCD): od sloupce chrániče po poslední jistič, který chrání */
    const grp = new Map();
    cols.forEach((c, i) => { if (c.rcd) { const e = grp.get(c.rcd.id) || { rcd: c.rcd, from: i, to: i }; e.to = i; grp.set(c.rcd.id, e); } });
    for (const e of grp.values()) {
      const x1 = cxOf(e.from), x2 = cxOf(e.to), onSheet = cols[e.from].role === 'rcd';
      g.append(line(x1, Y2, x2, Y2, 0.9));
      g.append(T(onSheet ? x1 + 2 : x1 - 1, Y2 - 1.4, onSheet ? 'za ' + splitName(e.rcd.name).id : '← za ' + splitName(e.rcd.name).id + ' (pokračování)', { size: 1.8, anchor: 'start' }));
    }

    /* tabulka pod schématem */
    const ROWS = [['Označení', 6], ['Přístroj', 8], ['Parametry', 8], ['Vedení', 8], ['Spotřebič', 10]];
    let ry = TY;
    ROWS.forEach(([lab, h]) => {
      g.append(rect(6, ry, X0 - 6, h, { fill: '#dfe3e8' }), T(8, ry + h / 2 + 0.8, lab, { size: 2.2, anchor: 'start', bold: true }));
      for (let i = 0; i < n; i++) g.append(rect(X0 + i * CW, ry, CW, h));
      ry += h;
    });
    cols.forEach((c, i) => {
      const dn = c.dn, d = dn.device || newDevice(), cx = cxOf(i), nm = splitName(dn.name), ki = kindInfo(d), sub = fedBoardOf(dn);
      const member = c.role === 'member', rcdHere = c.role === 'rcd' && !!c.rcd, ys = member ? 89 : 66, yTop = member ? Y2 : YB;
      const yEnd = rcdHere ? Y2 : (sub ? 104 : YE);
      g.append(circleDot(cx, yTop));
      const through = symbol(g, cx, d, ys, yTop, yEnd);
      if (rcdHere) g.append(circleDot(cx, Y2));
      g.append(T(cx + 1.4, yTop + 3.6, nm.id, { size: 2.6, bold: true, anchor: 'start', max: CW / 2 - 1.5 }));
      if (through && !rcdHere) {
        if (sub) g.append(rect(cx - 9, 104, 18, 6, { fill: '#fff', 'stroke-width': 0.5 }), T(cx, 108.3, splitName(sub.name).id, { size: 2.6, bold: true, max: 16 }));
        else g.append(line(cx - 2.2, YE, cx + 2.2, YE, 0.9));
      }
      const cell = (lines, y0, h, size) => lines.forEach((ln, k) => g.append(T(cx, y0 + (h - (lines.length - 1) * (size * 1.25)) / 2 + 0.8 + k * size * 1.25, ln, { size, max: CW - 1.6 })));
      let y = TY;
      g.append(T(cx, y + 4.2, nm.id, { size: 2.6, bold: true, max: CW - 2 })); y += 6;
      cell([ki.kind, ...wrap(ki.spec, 2.1, CW - 1.6, 2)].slice(0, 3), y, 8, 2.1); y += 8;
      cell(wrap(ki.par, 2.1, CW - 1.6, 3), y, 8, 2.1); y += 8;
      const cab = d.kind === 'spd' ? join([t(d, 'spdFuse') && 'pojistka ' + t(d, 'spdFuse'), t(d, 'spdCond') && 'Cu ' + t(d, 'spdCond') + ' mm²'], ', ') : t(d, 'cable');
      cell(wrap(cab, 2.1, CW - 1.6, 3), y, 8, 2.1); y += 8;
      const protd = rcdHere ? protectedBy(dn).map(x => splitName(x.name).id).join(', ') : '';
      const loadTxt = sub ? 'podružný rozvaděč ' + splitName(sub.name).id + (p.pageOf && p.pageOf(sub.id) ? ' (list ' + p.pageOf(sub.id) + ')' : '') : (rcdHere ? (protd ? 'chrání ' + protd : '') : (nm.load || first(dn.description)));
      cell(wrap(loadTxt, 2.1, CW - 1.6, 4), y, 10, 2.1);
    });

    /* razítko */
    const BY = 158, BH = 27;
    g.append(rect(4, BY, W - 8, BH + 0.0, { 'stroke-width': 0.6 }));
    const cuts = [4, 82, 152, 222, W - 4];
    cuts.slice(1, -1).forEach(x => g.append(line(x, BY, x, BY + BH, 0.5)));
    const cellLabel = (x, y, l, v, o) => { g.append(T(x + 1.5, y + 2.6, l, { size: 1.8, anchor: 'start', fill: '#555' }), T(x + 1.5, y + 6.4, v, Object.assign({ size: 2.7, anchor: 'start', max: 68 }, o || {}))); };
    g.append(T(6, BY + 5.5, 'JEDNOPÓLOVÉ SCHÉMA ZAPOJENÍ', { size: 2.4, anchor: 'start', bold: true }));
    g.append(T(6, BY + 12.5, bn.name, { size: 4.2, anchor: 'start', bold: true, max: 74 }));
    if (parts > 1) g.append(T(6, BY + 17.5, 'část ' + (part + 1) + ' z ' + parts + (part ? ' (pokračování)' : ''), { size: 2.2, anchor: 'start' }));
    g.append(T(6, BY + 23, join([info.building, 'Revizník ' + (typeof VERSION !== 'undefined' ? 'v' + VERSION : '')], ' · '), { size: 2, anchor: 'start', fill: '#555', max: 74 }));
    cellLabel(82, BY, 'Zákazník', info.customer);
    cellLabel(82, BY + 9, 'Adresa', info.address);
    cellLabel(82, BY + 18, 'Zakázka č.', info.number);
    cellLabel(152, BY, 'Datum', info.date);
    cellLabel(152, BY + 9, 'Soustava', t(b, 'sys'));
    cellLabel(152, BY + 18, 'Vypracoval', '');
    cellLabel(222, BY, 'List', p.sheetNo + ' / ' + p.sheetCount, { size: 4, bold: true });
    cellLabel(222, BY + 9, 'Formát', 'A4');
    cellLabel(222, BY + 18, 'Měřítko', 'bez měřítka');
    [BY + 9, BY + 18].forEach(y => { g.append(line(82, y, 272, y, 0.25)); });
    g.querySelectorAll('text').forEach(e => { if (!e.getAttribute('fill')) e.setAttribute('fill', '#000'); e.setAttribute('stroke', 'none'); });
    return svg;
  }
  const circleDot = (cx, cy) => s('circle', { cx, cy, r: 0.8, fill: '#000', 'stroke-width': 0.2 });

  /* rozvaděč a jeho podružné rozvaděče (pod přístroji) do pořadí listů */
  function boardsFrom(root, cm, out) {
    out.push(root);
    for (const k of cm.get(root.id) || []) {
      if (k.type === 'board') boardsFrom(k, cm, out);
      else if (k.type === 'circuit') for (const sub of cm.get(k.id) || []) if (sub.type === 'board') boardsFrom(sub, cm, out);
    }
    return out;
  }
  function collect(rootNode, cm) {
    const out = [];
    if (rootNode.type === 'board') return boardsFrom(rootNode, cm, out);
    for (const k of cm.get(rootNode.id) || []) if (k.type === 'board') boardsFrom(k, cm, out);
    return out;
  }

  /* sestaví dokument: boards = pole uzlů typu board v pořadí listů */
  function build(boards, job, building) {
    const cm = childMap(), plan = [];
    for (const bn of boards) {
      const main = mainRcdIn(bn.id), devs = (cm.get(bn.id) || []).filter(k => k.type === 'circuit' && k !== main);
      /* pořadí sloupců: chránič a za ním jističe, které chrání (skupina se nedělí mezi listy, dokud se vejde) */
      const protd = new Set(devs.filter(x => protectorOf(x)).map(x => x.id)), groups = [];
      for (const dn of devs) {
        if (protd.has(dn.id)) continue;
        const isR = dn.device && dn.device.kind === 'rcd', mem = isR ? devs.filter(x => protectorOf(x) === dn) : [];
        groups.push([{ dn, role: isR ? 'rcd' : 'single', rcd: isR && mem.length ? dn : null }, ...mem.map(m => ({ dn: m, role: 'member', rcd: dn }))]);
      }
      const sheets = []; let cur = [];
      for (const gr of groups) {
        if (cur.length && cur.length + gr.length > COLS) { sheets.push(cur); cur = []; }
        for (const it of gr) { if (cur.length >= COLS) { sheets.push(cur); cur = []; } cur.push(it); }
      }
      if (cur.length || !sheets.length) sheets.push(cur);
      sheets.forEach((cols, i) => plan.push({ board: bn, cols, part: i, parts: sheets.length, main }));
    }
    const firstSheet = new Map();
    plan.forEach((p, i) => { if (!firstSheet.has(p.board.id)) firstSheet.set(p.board.id, i + 1); p.sheetNo = i + 1; p.sheetCount = plan.length; p.pageOf = id => firstSheet.get(id); });
    const date = new Date().toLocaleDateString('cs-CZ');
    const doc = document.createElement('div');
    doc.className = 'schemadoc';
    for (const p of plan) {
      let root = p.board; while (root.parentId && nodes.has(root.parentId)) root = nodes.get(root.parentId);
      const info = { customer: job ? job.customer : '', address: job ? job.address : '', number: job ? job.number : '', date, building: root.type === 'building' ? root.name : (building || '') };
      const wrap = document.createElement('div'); wrap.className = 'sheet';
      wrap.append(sheet(p, info));
      doc.append(wrap);
    }
    return { el: doc, sheets: plan.length };
  }
  return { build, collect };
})();
