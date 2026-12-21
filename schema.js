/* Revizník – jednopólové schéma rozvaděče (SVG, tisk / PDF). Globální objekt Schema.
   Používá globály z app.js (nodes, childMap, feederOf, fedBoardOf, feedInfo, newBoard, newDevice) až za běhu.
   Rozměry jsou v mm: list A4 na šířku bez okrajů tisku (276 × 189), takže se SVG tiskne v měřítku 1 : 1. */
'use strict';
const Schema = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const CW = 23, X0 = 34, XF = 22;            // šířka sloupce, začátek sběrnice, přívod (x)
  /* rozměry podle formátu listu (A4 / A3 na šířku, vždy bez okrajů tisku 10 mm): W × H [mm], přístrojů na listu, svislé souřadnice:
     hlavní sběrnice, sběrnice za chráničem, značky přístrojů, spotřebiče, tabulka, razítko */
  const FMT = {
    A4: { W: 276, H: 189, COLS: 10, YB: 60, Y2: 88, YL: 100, CT: 120, TY: 129, R: 1, DY: 0 },
    A3: { W: 400, H: 277, COLS: 15, YB: 60, Y2: 84, YL: 94, CT: 111, TY: 119, R: 2, DY: 96 }     // A3: dvě řady přístrojů nad sebou (R), druhá posunutá o DY mm
  };
  let W, H, COLS, YB, Y2, YL, CT, TY, R, DY, curFmt = 'A4';
  const setFmt = f => { curFmt = FMT[f] ? f : 'A4'; ({ W, H, COLS, YB, Y2, YL, CT, TY, R, DY } = FMT[curFmt]); };
  setFmt('A4');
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
      case 'spd': return { kind: 'Přepěťová ochrana', spec: join([t(d, 'spdType'), t(d, 'poles'), t(d, 'uc') && 'Uc ' + t(d, 'uc') + ' V']), par: join([t(d, 'up') && 'Up ' + t(d, 'up') + ' kV', t(d, 'spdIn') && 'In ' + t(d, 'spdIn') + ' kA', t(d, 'manufacturer')]) };
      case 'switch': return { kind: 'Vypínač', spec: A, par: join([t(d, 'poles'), t(d, 'manufacturer')]) };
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
    if (k === 'switch') g.append(line(cx - 2.6, (P + L) / 2 + 0.2, cx - 0.2, (P + L) / 2 + 0.2, 0.5), s('circle', { cx, cy: P, r: 0.6, fill: '#fff', 'stroke-width': 0.3 }));   // vypínač: kontakt s příčkou
    else g.append(line(cx - 1.1, P - 1.1, cx + 1.1, P + 1.1), line(cx - 1.1, P + 1.1, cx + 1.1, P - 1.1));   // křížek = jistič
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

  /* spotřebič na konci obvodu: zásuvka (miska), svítidlo (kruh s křížem), podružný rozvaděč (rámeček), jinak čtverec */
  function consumer(g, cx, y, loadTxt, subId) {
    if (subId) { g.append(rect(cx - 9, y, 18, 7, { fill: '#fff', 'stroke-width': 0.5 }), txt(cx, y + 4.8, subId, { size: 2.6, bold: true, max: 16 })); return; }
    const lt = String(loadTxt || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();    // bez diakritiky a velikosti písmen
    if (/zasuv|zasou|\bzas\b|zas\.|socket|outlet/.test(lt)) g.append(s('path', { d: `M${cx - 3} ${y + 3} A3 3 0 0 1 ${cx + 3} ${y + 3}`, fill: 'none', 'stroke-width': 0.4 }));
    else if (/svetl|svitid|zarovk|zarivk|lamp|\bled\b|light/.test(lt)) g.append(s('circle', { cx, cy: y + 3, r: 3, fill: '#fff', 'stroke-width': 0.4 }), line(cx - 2.1, y + 0.9, cx + 2.1, y + 5.1), line(cx - 2.1, y + 5.1, cx + 2.1, y + 0.9));
    else g.append(rect(cx - 3, y, 6, 6, { fill: '#fff', 'stroke-width': 0.4 }));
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
    const { board: bn, part, parts, main } = p, b = bn.board || newBoard(), feed = feedInfo(bn), fd = feederOf(bn);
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
    if (main) items.push(['Hlavní přístroj', splitName(main.name).id + ' · ' + kindInfo(main.device || {}).kind + ' ' + kindInfo(main.device || {}).spec]);
    if (fd) items.push(['Napájen z', feed.from]);
    const note = first(bn.description);
    if (note) items.push(['Poznámka', note]);
    if (part === 0) infoTable(g, 6, 6, 186, 'Údaje o rozvaděči', items);     // údaje o rozvaděči jen na 1. listu

    const outer = g;
    p.rows.forEach((cols, ri) => {
    const g = ri ? s('g', { transform: 'translate(0 ' + DY * ri + ')' }) : outer;      // další řada na listu je posunutá dolů
    if (ri) outer.append(g);
    /* přívod, hlavní chránič na přívodu, hlavní sběrnice (přívod a hlavní přístroj jen u 1. řady) */
    const n = cols.length, xe = Math.max(X0 + n * CW, XF + 40), cxOf = i => X0 + i * CW + CW / 2;
    if (ri === 0) {
    g.append(s('path', { d: `M${XF - 1.6} 40 L${XF} 36.4 L${XF + 1.6} 40 Z`, fill: '#000', 'stroke-width': 0.2 }));
    g.append(T(XF + 3, 38, 'NAPÁJENÍ', { size: 1.5, anchor: 'start', fill: '#555' }));
    g.append(T(XF + 3, 41.2, 'Přívod: ' + join([feed.cable, feed.prot], ' · '), { size: 2, bold: true, anchor: 'start', max: 120 }));
    if (fd) g.append(T(XF + 3, 44.2, 'napájen z ' + feed.from.split(' (')[0], { size: 1.9, anchor: 'start', max: 80 }));
    if (main) {
      const md = main.device || newDevice();
      symbol(g, XF, md, 41, 40, YB, true);
      g.append(T(XF + 3.6, 48, splitName(main.name).id, { size: 2.4, bold: true, anchor: 'start', max: 20 }),
        T(XF + 3.6, 50.8, ['rcd', 'rcbo'].includes(md.kind) ? join([t(md, 'rated') && t(md, 'rated') + ' A', t(md, 'rcdIn') && t(md, 'rcdIn') + ' mA', t(md, 'rcdVer').startsWith('Selektivní') ? 'S' : ''], ' · ') : first(kindInfo(md).spec), { size: 1.8, anchor: 'start', max: 30 }));
    } else g.append(line(XF, 40, XF, YB, 0.6));
    /* SPD zapojená na přívodu před hlavním přístrojem: odbočka vlevo od přívodu */
    (p.pre || []).forEach((pn, i) => {
      const pd = pn.device || newDevice(), px = Math.max(10, 12 - i * 4), nm = splitName(pn.name);
      g.append(line(px, 42, XF, 42), circleDot(XF, 42));
      symbol(g, px, pd, 40, 42, 58, true);
      g.append(T(px, 63.5 + i * 3.6, nm.id, { size: 2.2, bold: true, anchor: 'middle', max: 14 }));
    });
    }
    g.append(line(XF, YB, xe, YB, 1.3));
    const ph = three ? '3/N/PE' : (b.phases === '1fáz' ? '1/N/PE' : '');
    g.append(T(xe, YB - 2.2, join([ph && ph + ' ~', t(b, 'fn') && t(b, 'fn') + ' Hz', t(b, 'un') && t(b, 'un') + ' V', t(b, 'sys')], ' '), { size: 2, anchor: 'end', max: 90 }));
    if (ri > 0) g.append(T(XF + 3, YB - 2.2, '← pokračování z řady výše', { size: 2, anchor: 'start' }));
    else if (part > 0) g.append(T(XF + 3, YB - 2.2, '← pokračování z předchozího listu', { size: 2, anchor: 'start' }));
    if (ri < p.rows.length - 1) g.append(T(xe, YB + 3.4, 'pokračuje v řadě níže ↓', { size: 2, anchor: 'end' }));
    else if (part < parts - 1) g.append(T(xe, YB + 3.4, 'pokračuje na dalším listu →', { size: 2, anchor: 'end' }));

    /* chránič (RCD) s vlastní sběrnicí, na které visí jističe, které chrání */
    const grp = new Map();
    cols.forEach((c, i) => { if (c.rcd) { const e = grp.get(c.rcd.id) || { rcd: c.rcd, from: i, to: i }; e.to = i; grp.set(c.rcd.id, e); } });
    for (const e of grp.values()) {
      const x1 = cxOf(e.from), x2 = cxOf(e.to), xm = (x1 + x2) / 2, d = e.rcd.device || newDevice(), nm = splitName(e.rcd.name);
      const cont = protectedBy(e.rcd)[0] !== cols[e.from].dn;
      g.append(line(x1 - 5, Y2, x2 + 5, Y2, 0.9), circleDot(xm, YB));
      symbol(g, xm, d, YB + 3, YB, Y2, true);
      g.append(circleDot(xm, Y2));
      g.append(T(xm + 3.2, YB + 7, nm.id + (cont ? ' (pokr.)' : ''), { size: 2.4, bold: true, anchor: 'start', max: 22 }),
        T(xm + 3.2, YB + 9.8, join([t(d, 'rated') && t(d, 'rated') + ' A', t(d, 'rcdIn') && t(d, 'rcdIn') + ' mA'], ' · '), { size: 1.8, anchor: 'start', max: 22 }));
    }

    /* tabulka pod schématem */
    const ROWS = [['Obvod', 5], ['Kabel', 7], ['Jištění', 10]];
    let ry = TY;
    ROWS.forEach(([lab, h]) => {
      g.append(rect(6, ry, X0 - 6, h, { fill: '#dfe3e8' }), T(8, ry + h / 2 + 0.7, lab, { size: 2.1, anchor: 'start', bold: true }));
      for (let i = 0; i < n; i++) g.append(rect(X0 + i * CW, ry, CW, h));
      ry += h;
    });
    cols.forEach((c, i) => {
      const dn = c.dn, d = dn.device || newDevice(), cx = cxOf(i), nm = splitName(dn.name), ki = kindInfo(d), sub = fedBoardOf(dn);
      const yTop = c.role === 'member' ? Y2 : YB;
      /* druh spotřebiče se hádá z názvu, popisu i druhé části názvu („F1 – Zásuvky“, ale i „F1 Zásuvky“) */
      const loadTxt = sub ? 'podružný rozvaděč ' + splitName(sub.name).id : [nm.load, dn.name, dn.description].join(' ');
      g.append(circleDot(cx, yTop));
      const through = symbol(g, cx, d, YL, yTop, CT);
      if (nm.id.length * 2.4 * 0.6 <= CW / 2 - 2.5) g.append(T(cx + 2, YL + 1.6, nm.id, { size: 2.4, bold: true, anchor: 'start' }));   // dlouhé označení se vedle značky nepíše
      g.append(T(cx + 2, YL + 4, first(ki.spec), { size: 1.7, anchor: 'start', max: CW / 2 - 2.5 }));
      if (through) consumer(g, cx, CT, loadTxt, sub ? splitName(sub.name).id : '');
      const cell = (lines, y0, h) => lines.forEach((ln, k) => g.append(T(cx, y0 + (h - (lines.length - 1) * 2.4) / 2 + 0.7 + k * 2.4, ln, { size: 1.9, max: CW - 1.6 })));
      let y = TY;
      g.append(T(cx, y + 3.7, nm.id, { size: 2.4, bold: true, max: CW - 2 })); y += 5;
      const cab = d.kind === 'spd' ? join([t(d, 'spdFuse') && 'pojistka ' + t(d, 'spdFuse'), t(d, 'spdCond') && 'Cu ' + t(d, 'spdCond') + ' mm²'], ', ') : t(d, 'cable');
      cell(wrap(cab, 1.9, CW - 1.6, 3), y, 7); y += 7;
      cell([ki.kind, ...wrap(join([ki.spec, ki.par], ' · '), 1.9, CW - 1.6, 3)].slice(0, 4), y, 10);
    });
    });                                                                          // konec řady

    /* razítko */
    const SX = W - 198;                                                         // razítko vpravo dole (pravý okraj W − 6 mm)
    const BY = H - 23, BH = 18, XS = 6 + SX, XE = 192 + SX, X1 = 66 + SX, X2 = 130 + SX, X3 = 162 + SX;
    g.append(rect(XS, BY, XE - XS, BH, { 'stroke-width': 0.6 }), line(X1, BY, X1, BY + BH, 0.5), line(X2, BY, X2, BY + BH, 0.5), line(X3, BY, X3, BY + BH - 9, 0.4), line(X1, BY + 9, XE, BY + 9, 0.3));
    const cellLabel = (x, y, l, v, o) => g.append(T(x + 1.5, y + 2.7, l, { size: 1.6, anchor: 'start', fill: '#555' }), T(x + 1.5, y + 6.9, v, Object.assign({ size: 2.4, anchor: 'start', max: 58 }, o || {})));
    g.append(T(XS + 2, BY + 4.5, 'JEDNOPÓLOVÉ SCHÉMA ZAPOJENÍ', { size: 2.1, anchor: 'start', bold: true }));
    g.append(T(XS + 2, BY + 11.4, bn.name, { size: 3.6, anchor: 'start', bold: true, max: 56 }));
    g.append(T(XS + 2, BY + 16, join([info.building, 'Revizník ' + (typeof VERSION !== 'undefined' ? 'v' + VERSION : '')], ' · '), { size: 1.7, anchor: 'start', fill: '#555', max: 56 }));
    cellLabel(X1, BY, 'Zákazník', info.customer);
    cellLabel(X1, BY + 9, 'Adresa', info.address);
    cellLabel(X2, BY, 'Zakázka č.', info.number, { max: 28 });
    cellLabel(X3, BY, 'Datum', info.date, { max: 28 });
    cellLabel(X2, BY + 9, 'Formát', curFmt, { max: 28 });
    cellLabel(X3, BY + 9, 'List', p.sheetNo + ' / ' + p.sheetCount, { max: 28 });
    g.append(line(X3, BY + 9, X3, BY + BH, 0.4));
    g.querySelectorAll('text').forEach(e => { if (!e.getAttribute('fill')) e.setAttribute('fill', '#000'); e.setAttribute('stroke', 'none'); });
    return svg;
  }
  const circleDot = (cx, cy) => s('circle', { cx, cy, r: 0.8, fill: '#000', 'stroke-width': 0.2 });

  /* sestaví dokument jednoho rozvaděče (více listů jen tehdy, když se přístroje nevejdou na jeden) */
  function build(bn, job, fmt) {
    setFmt(fmt);
    const cm = childMap(), plan = [];
    const main = mainDevIn(bn.id), pre = (cm.get(bn.id) || []).filter(k => k !== main && isPreMain(k));
    const devs = (cm.get(bn.id) || []).filter(k => k.type === 'circuit' && k !== main && !isPreMain(k));
    /* pořadí sloupců: chránič a za ním jističe, které chrání (skupina se nedělí mezi listy, dokud se vejde) */
    const protd = new Set(devs.filter(x => protectorOf(x)).map(x => x.id)), groups = [];
    for (const dn of devs) {
      if (protd.has(dn.id)) continue;
      const isR = dn.device && dn.device.kind === 'rcd', mem = isR ? devs.filter(x => protectorOf(x) === dn) : [];
      groups.push(isR && mem.length ? mem.map(m => ({ dn: m, role: 'member', rcd: dn })) : [{ dn, role: 'single', rcd: null }]);
    }
    const lines = []; let cur = [];                                              // řady přístrojů (COLS sloupců); list nese R řad
    for (const gr of groups) {
      if (cur.length && cur.length + gr.length > COLS) { lines.push(cur); cur = []; }
      for (const it of gr) { if (cur.length >= COLS) { lines.push(cur); cur = []; } cur.push(it); }
    }
    if (cur.length || !lines.length) lines.push(cur);
    const nSheets = Math.ceil(lines.length / R);
    for (let i = 0; i < nSheets; i++) plan.push({ board: bn, rows: lines.slice(i * R, i * R + R), part: i, parts: nSheets, main, pre, sheetNo: i + 1, sheetCount: nSheets });
    let root = bn; while (root.parentId && nodes.has(root.parentId)) root = nodes.get(root.parentId);
    const info = { customer: job ? job.customer : '', address: job ? job.address : '', number: job ? job.number : '', date: new Date().toLocaleDateString('cs-CZ'), building: root.type === 'building' ? root.name : '' };
    const doc = document.createElement('div');
    doc.className = 'schemadoc ' + (FMT[fmt] ? fmt.toLowerCase() : 'a4');
    for (const p of plan) { const w = document.createElement('div'); w.className = 'sheet'; w.append(sheet(p, info)); doc.append(w); }
    return { el: doc, sheets: plan.length };
  }
  return { build };
})();
