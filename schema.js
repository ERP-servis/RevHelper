/* Revizník – jednopólové schéma rozvaděče (SVG, tisk / PDF). Globální objekt Schema.
   Používá globály z app.js (nodes, childMap, feederOf, fedBoardOf, feedInfo, newBoard, newDevice) až za běhu.
   Rozměry jsou v mm: list A4 na šířku bez okrajů tisku (276 × 189), takže se SVG tiskne v měřítku 1 : 1. */
'use strict';
const Schema = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const W = 276, H = 189;
  const COLS = 10, CW = 23, X0 = 34;          // přístrojů na listu, šířka sloupce, začátek sběrnice
  const YB = 48, Y2 = 74, YE = 108, TY = 112;  // hlavní sběrnice, sběrnice za chráničem, konec vedení, začátek tabulky
  const FONT = 'Arial, Helvetica, sans-serif';

  function s(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
    for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const line = (x1, y1, x2, y2, w, dash) => s('line', Object.assign({ x1, y1, x2, y2, 'stroke-width': w || 0.35 }, dash ? { 'stroke-dasharray': dash } : {}));
  const rect = (x, y, w, h, o) => s('rect', Object.assign({ x, y, width: w, height: h, fill: 'none', 'stroke-width': 0.35 }, o || {}));
  /* text; pokud je delší než max, stlačí se na šířku max */
  const txtBase = (...a) => txt(...a);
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
  /* značky podle IEC 60617: rozpínací kontakt s křížkem (jistič), kontakt + toroid IΔ (chránič), pojistka = obdélník s čarou, SPD = varistor + zem */
  function symbol(g, cx, d, ys, yTop, yEnd, noLabel) {
    const k = d.kind, P = ys + 3, L = ys + 10.5, dash = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 0.25, '1.1 0.8');
    if (k === 'spd') {
      g.append(line(cx, yTop, cx, ys + 5), rect(cx - 1.8, ys + 5, 3.6, 7.5, { fill: '#fff' }),
        line(cx - 1.3, ys + 11, cx + 1.3, ys + 6.5), s('path', { d: `M${cx + 0.2} ${ys + 6.5} L${cx + 1.3} ${ys + 6.5} L${cx + 1.3} ${ys + 7.7}`, fill: 'none', 'stroke-width': 0.3 }),
        line(cx, ys + 12.5, cx, ys + 15.2), line(cx - 3, ys + 15.2, cx + 3, ys + 15.2), line(cx - 2, ys + 16.6, cx + 2, ys + 16.6), line(cx - 1, ys + 18, cx + 1, ys + 18));
      return false;                                  // SPD je odbočka k zemi
    }
    if (k === 'fuse' || k === 'other') {
      const w = k === 'fuse' ? 3.4 : 6, h = 8;
      g.append(line(cx, yTop, cx, ys + 3), rect(cx - w / 2, ys + 3, w, h, { fill: '#fff' }), line(cx, ys + 11, cx, yEnd));
      if (k === 'fuse') g.append(line(cx, ys + 3, cx, ys + 11));
      return true;
    }
    g.append(line(cx, yTop, cx, P), line(cx, L, cx, yEnd));
    g.append(line(cx, P, cx - 2.8, L - 1));                                                    // pohyblivý kontakt
    g.append(line(cx - 1.1, P - 1.1, cx + 1.1, P + 1.1), line(cx - 1.1, P + 1.1, cx + 1.1, P - 1.1));   // křížek = jistič / odpínač s vypínací schopností
    const mid = (P + L) / 2;
    if (k === 'mcb' || k === 'rcbo') {                                                         // tepelná a zkratová spoušť
      g.append(dash(cx - 1.4, mid, cx + 2.2, mid), rect(cx + 2.2, mid - 1.8, 2.6, 3.6, { fill: '#fff', 'stroke-width': 0.35 }));
    }
    if (k === 'rcd' || k === 'rcbo') {                                                         // toroid (součtový transformátor) na vedení
      const cy = ys + 15;
      g.append(s('circle', { cx, cy, r: 1.9, fill: '#fff', 'stroke-width': 0.35 }), line(cx, cy - 1.9, cx, cy + 1.9));
      g.append(dash(cx - 1.4, mid, cx - 1.4, cy), dash(cx - 1.4, cy, cx - 1.9, cy));
      if (!noLabel) g.append(txt(cx + 3, cy + 0.8, 'IΔ', { size: 1.7, anchor: 'start' }));
    }
    return true;
  }

  /* kompaktní tabulka údajů: dvojice název / hodnota po třech vedle sebe */
  function infoTable(g, x, y, w, title, items) {
    const txt = (...a) => { const e = txtBase(...a); e.setAttribute('fill', '#000'); e.setAttribute('stroke', 'none'); return e; };
    const RH = 4, per = 3, bw = w / per, labW = 22;
    g.append(rect(x, y, w, RH + 0.4, { fill: '#dfe3e8' }), txt(x + 1.5, y + 3.1, title, { size: 2.3, anchor: 'start', bold: true }));
    const total = Math.ceil(items.length / per) * per;
    for (let i = 0; i < total; i++) {
      const [l, v] = items[i] || ['', ''], xx = x + (i % per) * bw, yy = y + RH + 0.4 + Math.floor(i / per) * RH;
      g.append(rect(xx, yy, labW, RH), rect(xx + labW, yy, bw - labW, RH),
        txt(xx + 1.2, yy + 2.9, l, { size: 2, anchor: 'start', max: labW - 2 }), txt(xx + labW + 1.2, yy + 2.9, v, { size: 2.1, anchor: 'start', bold: true, max: bw - labW - 2.4 }));
    }
  }

  function sheet(p, info) {
    const { board: bn, cols, part, parts, main } = p, b = bn.board || newBoard(), feed = feedInfo(bn), fd = feederOf(bn);
    const g = s('g', { fill: 'none', stroke: '#000', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const svg = s('svg', { xmlns: NS, viewBox: `0 0 ${W} ${H}`, 'font-family': FONT, 'font-size': 2.2, class: 'sheetsvg' }, s('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }), g);
    const T = (...a) => { const e = txt(...a); e.setAttribute('fill', e.getAttribute('fill') || '#000'); e.setAttribute('stroke', 'none'); return e; };
    g.append(rect(2, 2, W - 4, H - 4, { 'stroke-width': 0.7 }));

    /* údaje o rozvaděči (výrobní štítek se uvádí jen když chybí) */
    const three = b.phases === '3fáz';
    const items = [['Výrobce', t(b, 'manufacturer')], ['Typ', t(b, 'type')], ['Výrobní číslo', t(b, 'serial')],
      ['Rok výroby', t(b, 'year')], ['Un [V]', t(b, 'un')], ['In [A]', t(b, 'inom')],
      ['f [Hz]', t(b, 'fn')], ['Počet fází', t(b, 'phases')], ['Krytí (IP)', t(b, 'ip')],
      ['PEN / 2. třída', t(b, 'prot')], ['Soustava', t(b, 'sys')]];
    if (b.noPlate) items.push(['Štítek', 'chybí']);
    items.push(['Přívod', feed.cable], ['Jištění přívodu', feed.prot]);
    if (fd) items.push(['Napájen z', feed.from]);
    if (main) items.push(['Hlavní chránič', splitName(main.name).id + ' · ' + kindInfo(main.device || {}).spec]);
    const note = first(bn.description);
    if (note) items.push(['Poznámka', note]);
    infoTable(g, 6, 6, 186, 'Údaje o rozvaděči', items);

    /* přívod a sběrnice */
    const n = cols.length, xe = X0 + Math.max(n, 1) * CW, cxOf = i => X0 + i * CW + CW / 2;
    g.append(line(12, YB - 6, 12, YB, 0.6), s('path', { d: `M10.2 ${YB - 3.4} L12 ${YB - 6.4} L13.8 ${YB - 3.4} Z`, fill: '#000', 'stroke-width': 0.2 }), line(12, YB, X0, YB, 0.6));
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

    /* tabulka pod schématem (označení přístroje je u značky) */
    const ROWS = [['Přístroj', 7.5], ['Parametry', 7.5], ['Vedení', 7], ['Spotřebič', 8]];
    let ry = TY;
    ROWS.forEach(([lab, h]) => {
      g.append(rect(6, ry, X0 - 6, h, { fill: '#dfe3e8' }), T(8, ry + h / 2 + 0.7, lab, { size: 2.1, anchor: 'start', bold: true }));
      for (let i = 0; i < n; i++) g.append(rect(X0 + i * CW, ry, CW, h));
      ry += h;
    });
    cols.forEach((c, i) => {
      const dn = c.dn, d = dn.device || newDevice(), cx = cxOf(i), nm = splitName(dn.name), ki = kindInfo(d), sub = fedBoardOf(dn);
      const member = c.role === 'member', rcdHere = c.role === 'rcd' && !!c.rcd, ys = member ? Y2 + 3 : YB + 4, yTop = member ? Y2 : YB;
      const yEnd = rcdHere ? Y2 : (sub ? YE - 6 : YE - 2.2);
      g.append(circleDot(cx, yTop));
      const through = symbol(g, cx, d, ys, yTop, yEnd);
      if (rcdHere) g.append(circleDot(cx, Y2));
      g.append(T(cx + 1.4, yTop + 3.6, nm.id, { size: 2.6, bold: true, anchor: 'start', max: CW / 2 - 1.5 }));
      if (through && !rcdHere) {
        if (sub) g.append(rect(cx - 9, YE - 6, 18, 6, { fill: '#fff', 'stroke-width': 0.5 }), T(cx, YE - 1.7, splitName(sub.name).id, { size: 2.6, bold: true, max: 16 }));
        else g.append(s('circle', { cx, cy: YE - 1.1, r: 1.1, fill: '#fff', 'stroke-width': 0.35 }));
      }
      const cell = (lines, y0, h) => lines.forEach((ln, k) => g.append(T(cx, y0 + (h - (lines.length - 1) * 2.4) / 2 + 0.7 + k * 2.4, ln, { size: 1.9, max: CW - 1.6 })));
      let y = TY;
      cell([ki.kind, ...wrap(ki.spec, 1.9, CW - 1.6, 2)].slice(0, 3), y, 7.5); y += 7.5;
      cell(wrap(ki.par, 1.9, CW - 1.6, 3), y, 7.5); y += 7.5;
      const cab = d.kind === 'spd' ? join([t(d, 'spdFuse') && 'pojistka ' + t(d, 'spdFuse'), t(d, 'spdCond') && 'Cu ' + t(d, 'spdCond') + ' mm²'], ', ') : t(d, 'cable');
      cell(wrap(cab, 1.9, CW - 1.6, 3), y, 7); y += 7;
      const protd = rcdHere ? protectedBy(dn).map(x => splitName(x.name).id).join(', ') : '';
      const loadTxt = sub ? 'podružný rozvaděč ' + splitName(sub.name).id : (rcdHere ? (protd ? 'chrání ' + protd : '') : (nm.load || first(dn.description)));
      cell(wrap(loadTxt, 1.9, CW - 1.6, 3), y, 8);
    });

    /* razítko */
    const BY = 166, BH = 18, XS = 6, XE = 192, X1 = 66, X2 = 130, X3 = 162;
    g.append(rect(XS, BY, XE - XS, BH, { 'stroke-width': 0.6 }), line(X1, BY, X1, BY + BH, 0.5), line(X2, BY, X2, BY + BH, 0.5), line(X3, BY, X3, BY + BH - 9, 0.4), line(X1, BY + 9, XE, BY + 9, 0.3));
    const cellLabel = (x, y, l, v, o) => g.append(T(x + 1.5, y + 2.7, l, { size: 1.6, anchor: 'start', fill: '#555' }), T(x + 1.5, y + 6.9, v, Object.assign({ size: 2.4, anchor: 'start', max: 58 }, o || {})));
    g.append(T(8, BY + 4.5, 'JEDNOPÓLOVÉ SCHÉMA ZAPOJENÍ', { size: 2.1, anchor: 'start', bold: true }));
    g.append(T(8, BY + 11.4, bn.name, { size: 3.6, anchor: 'start', bold: true, max: 56 }));
    g.append(T(8, BY + 16, join([info.building, 'Revizník ' + (typeof VERSION !== 'undefined' ? 'v' + VERSION : '')], ' · '), { size: 1.7, anchor: 'start', fill: '#555', max: 56 }));
    cellLabel(X1, BY, 'Zákazník', info.customer);
    cellLabel(X1, BY + 9, 'Adresa', info.address);
    cellLabel(X2, BY, 'Zakázka č.', info.number, { max: 28 });
    cellLabel(X3, BY, 'Datum', info.date, { max: 28 });
    cellLabel(X2, BY + 9, 'Formát', 'A4', { max: 28 });
    cellLabel(X3, BY + 9, 'List', p.sheetNo + ' / ' + p.sheetCount, { max: 28 });
    g.append(line(X3, BY + 9, X3, BY + BH, 0.4));
    g.querySelectorAll('text').forEach(e => { if (!e.getAttribute('fill')) e.setAttribute('fill', '#000'); e.setAttribute('stroke', 'none'); });
    return svg;
  }
  const circleDot = (cx, cy) => s('circle', { cx, cy, r: 0.8, fill: '#000', 'stroke-width': 0.2 });

  /* sestaví dokument jednoho rozvaděče (více listů jen tehdy, když se přístroje nevejdou na jeden) */
  function build(bn, job) {
    const cm = childMap(), plan = [];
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
    sheets.forEach((cols, i) => plan.push({ board: bn, cols, part: i, parts: sheets.length, main, sheetNo: i + 1, sheetCount: sheets.length }));
    let root = bn; while (root.parentId && nodes.has(root.parentId)) root = nodes.get(root.parentId);
    const info = { customer: job ? job.customer : '', address: job ? job.address : '', number: job ? job.number : '', date: new Date().toLocaleDateString('cs-CZ'), building: root.type === 'building' ? root.name : '' };
    const doc = document.createElement('div');
    doc.className = 'schemadoc';
    for (const p of plan) { const w = document.createElement('div'); w.className = 'sheet'; w.append(sheet(p, info)); doc.append(w); }
    return { el: doc, sheets: plan.length };
  }
  return { build };
})();
