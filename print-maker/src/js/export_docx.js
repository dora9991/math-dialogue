/* ================================================================
   export_docx.js — Word（.docx）で保存（外部ライブラリなし）
   公開するのは exportDocx(variants, opts) と openDocxDialog() の 2 つだけ。
   数式は Word の数式（OMML）に，SVG の図は PNG 画像に，表の図は Word の表にする。
   zip は無圧縮（store）で自前で組み立てる。
   ================================================================ */
'use strict';
(function () {
  /* ---------- 単位 ---------- */
  const TW = (mm) => Math.max(0, Math.round((mm * 1440) / 25.4)); /* mm → twips */
  const PX2MM_ = 25.4 / 96;
  const EMU_PX = 9525, EMU_TW = 635;
  const RED = 'C0281C';
  const BASE_SZ = { S: 19, M: 21, L: 24 }; /* half-points（10.5pt × 0.92 / 1 / 1.13） */
  const FONTS = {
    gothic: { lat: 'Yu Gothic', ea: '游ゴシック', fbLat: 'MS Gothic', fbEa: 'ＭＳ ゴシック' },
    mincho: { lat: 'Yu Mincho', ea: '游明朝', fbLat: 'MS Mincho', fbEa: 'ＭＳ 明朝' },
  };

  /* ---------- XML の文字 ---------- */
  /* XML 1.0 で使えない文字（制御文字・対になっていないサロゲート・U+FFFE/FFFF）を取り除く */
  function clean(s) {
    s = String(s === undefined || s === null ? '' : s);
    let out = '';
    for (let k = 0; k < s.length; k++) {
      const c = s.charCodeAt(k);
      if (c >= 0xD800 && c <= 0xDBFF) {
        const d = s.charCodeAt(k + 1);
        if (d >= 0xDC00 && d <= 0xDFFF) { out += s[k] + s[k + 1]; k++; }
        continue;
      }
      if (c >= 0xDC00 && c <= 0xDFFF) continue;
      if (c === 0x9 || c === 0xA || c === 0xD || (c >= 0x20 && c <= 0xFFFD)) out += s[k];
    }
    return out;
  }
  const xe = (s) => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- 文字の書式（w:rPr：スキーマの順番どおり） ---------- */
  /* o: { font:{lat,ea}, b, i, color, sp（字間 twips）, sz, u, bdr, shd } */
  function rPr(o) {
    if (!o) return '';
    let s = '';
    if (o.font) s += `<w:rFonts w:ascii="${xe(o.font.lat)}" w:hAnsi="${xe(o.font.lat)}" w:eastAsia="${xe(o.font.ea || o.font.lat)}"/>`;
    if (o.b) s += '<w:b/><w:bCs/>';
    if (o.i) s += '<w:i/><w:iCs/>';
    if (o.color) s += `<w:color w:val="${o.color}"/>`;
    if (o.sp) s += `<w:spacing w:val="${Math.round(o.sp)}"/>`;
    if (o.sz) s += `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>`;
    if (o.u) s += '<w:u w:val="single"/>';
    if (o.bdr) s += `<w:bdr w:val="single" w:sz="${o.bdr}" w:space="1" w:color="111111"/>`;
    if (o.shd) s += `<w:shd w:val="clear" w:color="auto" w:fill="${o.shd}"/>`;
    return s ? '<w:rPr>' + s + '</w:rPr>' : '';
  }
  const run = (text, o) => (text === '' ? '' : `<w:r>${rPr(o)}<w:t xml:space="preserve">${xe(text)}</w:t></w:r>`);
  const BR = '<w:r><w:br/></w:r>';
  const TAB = (o) => `<w:r>${rPr(o)}<w:tab/></w:r>`;

  /* ---------- 段落（w:pPr：スキーマの順番どおり） ----------
     o: { keepNext, keepLines, bdrLeft, bdrBottom, bdr:{top,left,bottom,right:{sz,space,color,val}}, shd, tabs:[twips], before, after, line, rule, ind:{l,h,r}, jc, mark(rPr), sect } */
  function P(content, o) {
    o = o || {};
    let pp = '';
    if (o.keepNext) pp += '<w:keepNext/>';
    if (o.keepLines) pp += '<w:keepLines/>';
    if (o.bdr) {
      pp += '<w:pBdr>' + ['top', 'left', 'bottom', 'right'].filter((n) => o.bdr[n]).map((n) => {
        const b = o.bdr[n];
        return `<w:${n} w:val="${b.val || 'single'}" w:sz="${b.sz || 4}" w:space="${b.space || 0}" w:color="${b.color || '111111'}"/>`;
      }).join('') + '</w:pBdr>';
    } else if (o.bdrLeft || o.bdrBottom) {
      pp += '<w:pBdr>' + (o.bdrLeft ? '<w:left w:val="single" w:sz="24" w:space="6" w:color="111111"/>' : '') +
        (o.bdrBottom ? '<w:bottom w:val="dotted" w:sz="6" w:space="2" w:color="999999"/><w:between w:val="dotted" w:sz="6" w:space="2" w:color="999999"/>' : '') + '</w:pBdr>';
    }
    if (o.shd) pp += `<w:shd w:val="clear" w:color="auto" w:fill="${o.shd}"/>`;
    if (o.tabs && o.tabs.length) pp += '<w:tabs>' + o.tabs.map((t) => (typeof t === 'number' ? `<w:tab w:val="left" w:pos="${t}"/>` : `<w:tab w:val="${t.val}"${t.leader ? ` w:leader="${t.leader}"` : ''} w:pos="${t.pos}"/>`)).join('') + '</w:tabs>';
    const sp = [];
    sp.push(`w:before="${o.before || 0}"`, `w:after="${o.after || 0}"`);
    if (o.line) sp.push(`w:line="${o.line}"`, `w:lineRule="${o.rule || 'auto'}"`);
    pp += '<w:spacing ' + sp.join(' ') + '/>';
    if (o.ind) {
      const a = [];
      if (o.ind.l) a.push(`w:left="${o.ind.l}"`);
      if (o.ind.r) a.push(`w:right="${o.ind.r}"`);
      if (o.ind.h) a.push(`w:hanging="${o.ind.h}"`);
      if (a.length) pp += '<w:ind ' + a.join(' ') + '/>';
    }
    if (o.jc) pp += `<w:jc w:val="${o.jc}"/>`;
    if (o.mark) pp += rPr(o.mark);
    if (o.sect) pp += o.sect;
    return { k: 'p', x: `<w:p><w:pPr>${pp}</w:pPr>${content || ''}</w:p>` };
  }
  /* 高さ mm の空き（行の高さ「固定値」の空の段落） */
  const spacer = (mm, o) => P('', Object.assign({ line: Math.max(20, TW(mm)), rule: 'exact', mark: { sz: 2 } }, o || {}));

  /* 表が 2 つ続くと Word では 1 つにくっつくので，あいだに小さな段落をはさむ。セルの中は段落で終える */
  function seal(list, inCell) {
    const out = [];
    list.forEach((e) => {
      if (!e) return;
      if (e.k === 'tbl' && out.length && out[out.length - 1].k === 'tbl') out.push(spacer(0.4));
      out.push(e);
    });
    if (inCell && (!out.length || out[out.length - 1].k !== 'p')) out.push(spacer(0.4));
    return out;
  }
  const xml = (list, inCell) => seal(list, inCell).map((e) => e.x).join('');

  /* ---------- 表 ----------
     t: { cols:[twips], rows:[{ h, hRule, cantSplit, cells:[{ c:[elements], span, bdr:'all'|null, cb:{top,left,bottom,right: sz}（一部の辺だけ）, bdrColor, vAlign, shd, mar:{l,r,t,b} }] }],
          jc, ind, layout:'fixed'|'autofit', bottom: sz（表の下の線）, borders:true（すべての線）, mar:{l,r} } */
  function TBL(t) {
    const sum = t.cols.reduce((a, b) => a + b, 0);
    const nil = (n) => `<w:${n} w:val="nil"/>`;
    const sgl = (n, sz, col) => `<w:${n} w:val="single" w:sz="${sz}" w:space="0" w:color="${col || '111111'}"/>`;
    let pr = t.layout === 'autofit' ? '<w:tblW w:w="0" w:type="auto"/>' : `<w:tblW w:w="${sum}" w:type="dxa"/>`;
    if (t.jc) pr += `<w:jc w:val="${t.jc}"/>`;
    if (t.ind) pr += `<w:tblInd w:w="${t.ind}" w:type="dxa"/>`;
    const names = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'];
    if (t.borders) pr += '<w:tblBorders>' + names.map((n) => sgl(n, t.borders === true ? 8 : t.borders)).join('') + '</w:tblBorders>';
    else pr += '<w:tblBorders>' + names.map((n) => (n === 'bottom' && t.bottom ? sgl(n, t.bottom) : nil(n))).join('') + '</w:tblBorders>';
    pr += `<w:tblLayout w:type="${t.layout === 'autofit' ? 'autofit' : 'fixed'}"/>`;
    const m = t.mar || { l: 0, r: 0 };
    pr += `<w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="${m.l || 0}" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="${m.r || 0}" w:type="dxa"/></w:tblCellMar>`;
    let s = `<w:tbl><w:tblPr>${pr}</w:tblPr><w:tblGrid>${t.cols.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
    t.rows.forEach((r) => {
      let trp = '';
      if (r.cantSplit !== false) trp += '<w:cantSplit/>';
      if (r.h) trp += `<w:trHeight w:val="${r.h}" w:hRule="${r.hRule || 'atLeast'}"/>`;
      s += '<w:tr>' + (trp ? `<w:trPr>${trp}</w:trPr>` : '');
      let ci = 0;
      r.cells.forEach((c) => {
        const span = c.span || 1;
        let w = 0; for (let k = 0; k < span; k++) w += t.cols[ci + k] || 0;
        ci += span;
        let tp = `<w:tcW w:w="${c.w || w}" w:type="dxa"/>`;
        if (span > 1) tp += `<w:gridSpan w:val="${span}"/>`;
        if (c.bdr) tp += '<w:tcBorders>' + ['top', 'left', 'bottom', 'right'].map((n) => sgl(n, c.bdr === true ? 10 : c.bdr, c.bdrColor)).join('') + '</w:tcBorders>';
        else if (c.cb) tp += '<w:tcBorders>' + ['top', 'left', 'bottom', 'right'].filter((n) => c.cb[n]).map((n) => sgl(n, c.cb[n], c.bdrColor)).join('') + '</w:tcBorders>';
        if (c.shd) tp += `<w:shd w:val="clear" w:color="auto" w:fill="${c.shd}"/>`;
        if (c.mar) tp += '<w:tcMar>' + ['top', 'left', 'bottom', 'right'].map((n) => `<w:${n} w:w="${c.mar[n[0]] || 0}" w:type="dxa"/>`).join('') + '</w:tcMar>';
        if (c.vAlign) tp += `<w:vAlign w:val="${c.vAlign}"/>`;
        s += `<w:tc><w:tcPr>${tp}</w:tcPr>${xml(c.c || [], true)}</w:tc>`;
      });
      s += '</w:tr>';
    });
    return { k: 'tbl', x: s + '</w:tbl>' };
  }

  /* ================================================================
     数式：アプリの renderMath と同じ簡易 TeX を Word の数式（OMML）にする
     ================================================================ */
  const isCJK = (ch) => /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF\u3000-\u303F]/.test(ch);
  /* kind: 'i' 斜体（小文字のラテン文字）／'p' 立体／'n' ふつうの文字（日本語・\text） */
  function mrun(text, kind, rp) {
    if (text === '') return '';
    const mp = kind === 'n' ? '<m:nor/>' : `<m:sty m:val="${kind === 'i' ? 'i' : 'p'}"/>`;
    const w = Object.assign({}, rp.math);
    if (kind !== 'n') w.font = { lat: 'Cambria Math', ea: rp.font ? rp.font.ea : 'Cambria Math' };
    return `<m:r><m:rPr>${mp}</m:rPr>${rPr(w)}<m:t xml:space="preserve">${xe(text)}</m:t></m:r>`;
  }
  function parseMath(raw, rp) {
    const src = normMath(String(raw));
    const n = src.length;
    let i = 0;
    const isD = (c) => c !== undefined && c >= '0' && c <= '9';
    const isL = (c) => c !== undefined && /[A-Za-z]/.test(c);
    const R = (text, kind, t) => ({ t: t || 'a', run: { text, kind } });
    const X = (x, t) => ({ t: t || 'a', x });
    const baseX = (nd) => (nd.run ? mrun(nd.run.text, nd.run.kind, rp) : (nd.x || ''));
    const nodeX = (nd) => {
      if (nd.br) return '';
      const b = baseX(nd);
      if (nd.sup !== undefined && nd.sub !== undefined) return `<m:sSubSup><m:e>${b}</m:e><m:sub>${nd.sub}</m:sub><m:sup>${nd.sup}</m:sup></m:sSubSup>`;
      if (nd.sup !== undefined) return `<m:sSup><m:e>${b}</m:e><m:sup>${nd.sup}</m:sup></m:sSup>`;
      if (nd.sub !== undefined) return `<m:sSub><m:e>${b}</m:e><m:sub>${nd.sub}</m:sub></m:sSub>`;
      return b;
    };
    const plain = (nd) => nd.run && nd.sup === undefined && nd.sub === undefined;
    /* 同じ書式の文字が続くところは 1 つの run にまとめる（Word で直しやすいように） */
    function join(nodes) {
      let s = '', acc = null;
      const flush = () => { if (acc) { s += mrun(acc.text, acc.kind, rp); acc = null; } };
      nodes.forEach((nd) => {
        if (plain(nd)) {
          if (acc && acc.kind === nd.run.kind) acc.text += nd.run.text;
          else { flush(); acc = { text: nd.run.text, kind: nd.run.kind }; }
          return;
        }
        flush(); s += nodeX(nd);
      });
      flush();
      return s;
    }
    const skipWs = () => { while (i < n && (src[i] === ' ' || src[i] === '\t' || src[i] === '\n')) i++; };
    function readGroup() {
      skipWs();
      if (src[i] === '{') { i++; const nd = parseSeq('}'); if (src[i] === '}') i++; return join(nd); }
      const tmp = []; parseItem(tmp); return join(tmp);
    }
    function readRaw() {
      skipWs();
      if (src[i] !== '{') return src[i++] || '';
      let depth = 1, s = ''; i++;
      while (i < n && depth > 0) {
        const ch = src[i++];
        if (ch === '{') { depth++; s += ch; } else if (ch === '}') { depth--; if (depth > 0) s += ch; } else s += ch;
      }
      return s;
    }
    function parseScript() {
      skipWs();
      if (src[i] === '{') { i++; const nd = parseSeq('}'); if (src[i] === '}') i++; return join(nd); }
      const tmp = [];
      if (src[i] === '-' || src[i] === '−') { tmp.push(R('−', 'p')); i++; } else if (src[i] === '+') { tmp.push(R('+', 'p')); i++; }
      if (isD(src[i])) { let s = ''; while (isD(src[i])) s += src[i++]; tmp.push(R(s, 'p')); return join(tmp); }
      if (isL(src[i])) { const ch = src[i++]; tmp.push(R(ch, ch >= 'a' && ch <= 'z' ? 'i' : 'p')); return join(tmp); }
      if (src[i] === '\\') { parseItem(tmp); return join(tmp); }
      if (i < n) { const ch = src[i++]; tmp.push(R(ch, isCJK(ch) ? 'n' : 'p')); }
      return join(tmp);
    }
    function parseRun() {
      const tmp = [];
      while (i < n) {
        const c = src[i];
        if (isD(c) || isL(c) || c === '.' || c === '(' || c === '{' || c === '^' || c === '_') { parseItem(tmp); continue; }
        if (c === '\\') {
          const m = /^\\([A-Za-z]+)/.exec(src.slice(i));
          if (m && ATOMCMD.has(m[1])) { parseItem(tmp); continue; }
        }
        break;
      }
      return join(tmp);
    }
    function binOrUnary(nodes, ch) {
      const prev = nodes[nodes.length - 1];
      const bin = prev && (prev.t === 'a' || prev.t === 'c' || prev.t === 'g' || prev.t === 'd');
      nodes.push(R(ch, 'p', bin ? 'o' : 'u'));
    }
    const rad = (deg, body) => (deg
      ? `<m:rad><m:deg>${deg}</m:deg><m:e>${body}</m:e></m:rad>`
      : `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${body}</m:e></m:rad>`);
    const frac = (a, b) => `<m:f><m:num>${a}</m:num><m:den>${b}</m:den></m:f>`;
    const bar = (a, pos) => `<m:bar><m:barPr><m:pos m:val="${pos}"/></m:barPr><m:e>${a}</m:e></m:bar>`;
    function cmd(name, nodes) {
      switch (name) {
        case 'frac': case 'dfrac': case 'tfrac': { const a = readGroup(), b = readGroup(); nodes.push(X(frac(a, b))); return; }
        case 'sqrt': {
          skipWs();
          let deg = '';
          if (src[i] === '[') { let s = ''; i++; while (i < n && src[i] !== ']') s += src[i++]; i++; deg = s ? join(parseMath(s, rp).nodes) : ''; }
          nodes.push(X(rad(deg, readGroup()))); return;
        }
        case 'text': case 'mathrm': case 'rm': case 'mbox': case 'textrm': nodes.push(R(readRaw(), 'n')); return;
        case 'mathbf': case 'textbf': case 'bf': case 'mathit': nodes.push(X(readGroup())); return;
        case 'overline': nodes.push(X(bar(readGroup(), 'top'))); return;
        case 'underline': nodes.push(X(bar(readGroup(), 'bot'))); return;
        case 'sys': {
          const a = readGroup(), b = readGroup();
          nodes.push(X(`<m:d><m:dPr><m:begChr m:val="{"/><m:endChr m:val=""/></m:dPr><m:e><m:eqArr><m:e>${a}</m:e><m:e>${b}</m:e></m:eqArr></m:e></m:d>`));
          return;
        }
        case 'arc': {
          const a = readGroup();
          nodes.push(X(`<m:groupChr><m:groupChrPr><m:chr m:val="⏜"/><m:pos m:val="top"/><m:vertJc m:val="bot"/></m:groupChrPr><m:e>${a}</m:e></m:groupChr>`));
          return;
        }
        case 'left': case 'right': case 'bigl': case 'bigr': case 'Bigl': case 'Bigr': if (src[i] === '.') i++; return;
        case 'displaystyle': case 'textstyle': case 'limits': case 'scriptstyle': return;
        /* 空らん：式の中では下線つきの空き。いちばん外にあるときは数式の外の下線つきの文字にする（どのソフトでも線が出るように） */
        case 'blank': { const nd = X(bar(mrun('\u2003\u2003\u2003\u2003', 'p', rp), 'bot')); nd.blank = true; nodes.push(nd); return; }
        case 'paren': nodes.push(R('（　　　）', 'n')); return;
        /* 書きこみ用の四角い枠（\ana：数 1 つ分，\anaw：式 1 つ分）。
           \ana は大きめの □（どのソフトでも出る。分数の中でも同じ見た目）。\anaw はいちばん外にあるとき，枠つきの空き（数式の外の文字）にする */
        case 'ana': nodes.push(X(mrun('□', 'p', Object.assign({}, rp, { math: Object.assign({}, rp.math, { sz: Math.round((rp.math.sz || 21) * 1.6) }) })))); return;
        case 'anaw': { const nd = X(mrun('□', 'p', Object.assign({}, rp, { math: Object.assign({}, rp.math, { sz: Math.round((rp.math.sz || 21) * 1.6) }) }))); nd.box = true; nodes.push(nd); return; }
        case ',': nodes.push(R('\u2009', 'p', 's')); return;
        case ';': case ':': case ' ': nodes.push(R('\u2005', 'p', 's')); return;
        case '!': return;
        case 'quad': nodes.push(R('\u2003', 'p', 's')); return;
        case 'qquad': nodes.push(R('\u2003\u2003', 'p', 's')); return;
        case '\\': nodes.push({ t: 's', br: true }); return;
        case '%': case '{': case '}': case '$': case '&': case '#': case '_': nodes.push(R(name, 'p', 'd')); return;
        case 'pm': binOrUnary(nodes, '±'); return;
        case 'mp': binOrUnary(nodes, '∓'); return;
        case 'pi': nodes.push(R('π', 'p')); return;
      }
      if (SYM[name]) {
        const [ch, k] = SYM[name];
        nodes.push(R(ch, 'p', k === 'o' ? 'o' : k === 'r' ? 'r' : k));
        return;
      }
      if (GREEK[name]) { nodes.push(R(GREEK[name], 'p')); return; }
      /* 知らない命令：そのままの文字で出す */
      nodes.push(R('\\' + name, 'n'));
    }
    function parseItem(nodes) {
      const c = src[i];
      if (c === undefined) return;
      if (c === ' ' || c === '\t' || c === '\n') { i++; return; }
      if (isD(c)) {
        let s = '';
        while (isD(src[i])) s += src[i++];
        if (src[i] === '.' && isD(src[i + 1])) { s += '.'; i++; while (isD(src[i])) s += src[i++]; }
        nodes.push(R(s, 'p')); return;
      }
      if (isL(c)) { nodes.push(R(c, c >= 'a' && c <= 'z' ? 'i' : 'p')); i++; return; }
      switch (c) {
        case '+': case '-': case '−': case '±': i++; binOrUnary(nodes, c === '-' ? '−' : c); return;
        case '×': case '÷': case '·': i++; nodes.push(R(c, 'p', 'o')); return;
        case '*': i++; nodes.push(R('×', 'p', 'o')); return;
        case '=': i++; nodes.push(R('=', 'p', 'r')); return;
        case '<': case '>': {
          i++;
          let ch = c;
          if (src[i] === '=') { i++; ch = c === '<' ? '≦' : '≧'; }
          nodes.push(R(ch, 'p', 'r')); return;
        }
        case '≦': case '≧': case '≠': case '≒': case '≡': case '∥': case '⊥': i++; nodes.push(R(c, 'p', 'r')); return;
        case '≤': i++; nodes.push(R('≦', 'p', 'r')); return;
        case '≥': i++; nodes.push(R('≧', 'p', 'r')); return;
        case ':': i++; nodes.push(R(':', 'p', 'o')); return;
        case ',': case ';': case '、': i++; nodes.push(R(c, c === '、' ? 'n' : 'p', 'p')); return;
        case '(': {
          i++;
          const inner = parseSeq(')');
          const closed = src[i] === ')';
          if (closed) i++;
          const ih = join(inner);
          /* アプリと同じく，分数・根号を含むときだけ大きなかっこ（m:d）。ほかはふつうの文字のかっこ */
          const big = /<m:(f|rad)>/.test(ih);
          const x = closed && big ? `<m:d><m:e>${ih}</m:e></m:d>` : mrun('(', 'p', rp) + ih + (closed ? mrun(')', 'p', rp) : '');
          nodes.push({ t: 'g', x, inner: ih });
          return;
        }
        case ')': i++; nodes.push(R(')', 'p', 'c')); return;
        case '[': case ']': i++; nodes.push(R(c, 'p', c === '[' ? 'l' : 'c')); return;
        case '{': { i++; const nd = parseSeq('}'); if (src[i] === '}') i++; nodes.push(X(join(nd))); return; }
        case '}': i++; return;
        case '^': case '_': {
          i++;
          const last = nodes[nodes.length - 1];
          if (c === '^' && (src.startsWith('\\circ', i) || src[i] === '°')) {
            i += src[i] === '°' ? 1 : 5;
            nodes.push(R('°', 'p', 'd'));
            return;
          }
          const arg = parseScript();
          const key = c === '^' ? 'sup' : 'sub';
          if (last && (last.t === 'a' || last.t === 'g' || last.t === 'c' || last.t === 'd')) {
            if (last[key] !== undefined) { const wrapped = { t: last.t, x: nodeX(last) }; wrapped[key] = arg; nodes[nodes.length - 1] = wrapped; }
            else last[key] = arg;
          } else { const nd = X(''); nd[key] = arg; nodes.push(nd); }
          return;
        }
        case '/': {
          i++;
          let numH = '';
          const last = nodes[nodes.length - 1];
          const saved = nodes.slice();
          if (last && last.t === 'g') { numH = (last.sup === undefined && last.sub === undefined) ? last.inner : nodeX(last); nodes.pop(); }
          else {
            const tmp = [];
            while (nodes.length && (nodes[nodes.length - 1].t === 'a' || nodes[nodes.length - 1].t === 'd')) tmp.unshift(nodes.pop());
            numH = join(tmp);
          }
          const den = parseRun();
          if (!numH || !den) {
            nodes.length = 0; saved.forEach((x) => nodes.push(x));
            nodes.push(R('/', 'p'));
            if (den) nodes.push(X(den));
            return;
          }
          nodes.push(X(frac(numH, den)));
          return;
        }
        case '√': { i++; nodes.push(X(rad('', parseRun()))); return; }
        case '\\': {
          i++;
          let name = '';
          if (isL(src[i])) { while (isL(src[i])) name += src[i++]; } else { name = src[i++] || ''; }
          cmd(name, nodes);
          return;
        }
        case '%': case '°': case '′': case '″': case '!': i++; nodes.push(R(c, 'p', 'd')); return;
        case '∠': case '△': case '∴': case '∵': case 'π': case '□': i++; nodes.push(R(c, 'p')); return;
        default: i++; nodes.push(R(c, isCJK(c) ? 'n' : 'p')); return;
      }
    }
    function parseSeq(close) {
      const nodes = [];
      while (i < n) {
        if (close && src[i] === close) break;
        const before = i;
        parseItem(nodes);
        if (i === before) i++; /* 念のため：進まないときは 1 文字とばす */
      }
      return nodes;
    }
    const top = parseSeq(null);
    /* いちばん外の \\（改行）と空らんで式を分ける */
    const out = [];
    let cur = [];
    const flush = () => { if (cur.length) out.push({ m: join(cur) }); cur = []; };
    top.forEach((nd) => {
      if (nd.br) { flush(); out.push({ br: true }); }
      else if (nd.blank && nd.sup === undefined && nd.sub === undefined) { flush(); out.push({ blank: true }); }
      else if (nd.box && nd.sup === undefined && nd.sub === undefined) { flush(); out.push({ box: true }); }
      else cur.push(nd);
    });
    flush();
    return { nodes: top.filter((nd) => !nd.br), segs: out };
  }
  function mathXml(src, rp) {
    try {
      const r = parseMath(src, rp);
      return r.segs.map((s) => (s.br ? BR : s.blank ? run('\u3000\u3000\u3000\u3000', Object.assign({}, rp.text, { u: true })) : s.box ? run('\u3000\u3000\u3000\u3000', Object.assign({}, rp.text, { bdr: 8 })) : s.m ? `<m:oMath>${s.m}</m:oMath>` : '')).join('');
    } catch (e) {
      return run(src, rp.text);
    }
  }
  /* プレーンな文字（\n は改行） */
  function textRuns(s, o) { return String(s).split('\n').map((t) => run(t, o)).join(BR); }
  /* renderText と同じ：$...$ の中が数式。rp = { text: rPr, math: rPr（数式用）, font } */
  function rich(src, rp) {
    if (src === undefined || src === null) return '';
    const s = String(src).replace(/\\\$/g, '\u0001');
    const parts = s.split('$');
    let out = '';
    for (let k = 0; k < parts.length; k++) {
      const part = parts[k].replace(/\u0001/g, '$');
      if (k % 2 === 0) out += textRuns(typeof fixMinus === 'function' ? fixMinus(part) : part, rp.text);
      else if (k === parts.length - 1) out += textRuns('$' + part, rp.text);
      else out += mathXml(part, rp);
    }
    return out;
  }

  /* ================================================================
     図：SVG → PNG（キャンバスで 3〜4 倍に），表 → Word の表
     ================================================================ */
  function loadImage(url) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => rej(new Error('image'));
      im.src = url;
    });
  }
  function canvasBytes(cv) {
    return new Promise((res, rej) => {
      const fromURL = () => {
        try {
          const u = cv.toDataURL('image/png'), b64 = u.slice(u.indexOf(',') + 1), bin = atob(b64);
          const a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k);
          res(a);
        } catch (e) { rej(e); }
      };
      try {
        if (!cv.toBlob) { fromURL(); return; }
        cv.toBlob((bl) => { if (!bl) { fromURL(); return; } bl.arrayBuffer().then((ab) => res(new Uint8Array(ab)), fromURL); }, 'image/png');
      } catch (e) { fromURL(); }
    });
  }
  async function svgToPng(r, sc) {
    const w = r.w * sc, h = r.h * sc;
    if (!(w > 0 && h > 0)) throw new Error('size');
    const k = Math.max(3, Math.min(4, 4000 / Math.max(w, h)));
    const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k));
    /* 図の SVG はクラスや外部の CSS を使わない（線・文字の書式はすべて属性）。フォントは端末にあるものを使う */
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${r.w} ${r.h}" width="${W}" height="${H}" font-family="'Times New Roman','Hiragino Mincho ProN','Yu Mincho','YuMincho','MS Mincho',serif" font-size="15">${r.body}</svg>`;
    const im = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    g.drawImage(im, 0, 0, W, H);
    return { bytes: await canvasBytes(cv), wPx: w, hPx: h };
  }
  /* fig と ans ごとに 1 回だけ描く */
  async function prepFig(fig, ans) {
    if (!fig || !FIG[fig.t]) return null;
    let r;
    try { r = FIG[fig.t].draw(fig.p || {}, !!ans); } catch (e) { return { kind: 'err' }; }
    if (!r) return { kind: 'err' };
    if (r.html) return { kind: 'html', html: r.html };
    try { const png = await svgToPng(r, Number(fig.sc) > 0 ? Number(fig.sc) : 1); return Object.assign({ kind: 'img' }, png); } catch (e) { return { kind: 'err' }; }
  }

  /* ================================================================
     本文の組み立て
     ================================================================ */
  function buildDocument(doc, variants, figs) {
    const dm = paperDims(doc), base = BASE_SZ[doc.size] || 21, font = FONTS[doc.font] || FONTS.gothic;
    const ncol = doc.cols === 3 ? 3 : doc.cols === 2 ? 2 : 1;
    const contentW = TW(dm.w - 2 * dm.ps), colGap = TW(9);
    const colW = ncol > 1 ? Math.floor((contentW - (ncol - 1) * colGap) / ncol) : contentW;
    const LBL0 = TW(8.6), LBL = LBL0;
    /* 大問の番号（b.no があればそれ。'' なら出さない）・「問1」のような広い小問の番号 */
    const bNo = (bi) => { const b = doc.blocks[bi]; return b && typeof b.no === 'string' ? b.no : String(bi + 1); };
    const wideLbl = (s) => { s = String(s || ''); return s.length >= 2 && !/^\(\d+\)$/.test(s) && !/^[①-⑳]$/.test(s); };
    const media = [], mediaKey = new Map();
    let drawingId = 0, imgCount = 0;
    const mathSz = (sz) => Math.round(sz * 1.1);
    const RP = (o) => {
      o = o || {};
      const sz = o.sz || 0, color = o.color || '';
      return { text: { b: o.b, color, sz: sz || undefined }, math: { color, sz: mathSz(sz || base) }, font };
    };
    const RPN = RP(), RPRED = RP({ color: RED }), RPE = RP({ color: '1C2944', sz: Math.round(base * 0.9) }), RPE2 = RP({ color: RED, sz: Math.round(base * 0.9) });
    /* 解説の枠（うすい地・左に線）。解説が無い問題は，fallback のとき答えを赤で */
    function explBox(it, w, ind, fallback) {
      const esz = Math.round(base * 0.9), has = !!it.e;
      if (!has && !fallback) return null;
      const src = has ? String(it.e) : String(it.a || '');
      const lbl = has ? run('解説　', { b: true, sz: Math.round(esz * 0.92), color: '3A5EA8' }) : run('答　', { b: true, sz: Math.round(esz * 0.92), color: RED });
      const paras = src.split('\n').map((ln, k) => P((k === 0 ? lbl : '') + rich(ln, has ? RPE : RPE2), { line: 300 }));
      return TBL({ cols: [Math.max(TW(20), w)], ind, layout: 'fixed', rows: [{ cantSplit: false, cells: [{ c: paras, shd: has ? 'F2F5FB' : 'FFF8F7', cb: { left: 18 }, bdrColor: has ? '5A7CC4' : 'DD9999', mar: { l: TW(2.4), r: TW(2.4), t: TW(1), b: TW(1.2) } }] }] });
    }

    /* ---- 画像 ---- */
    function pic(info, maxTw) {
      /* 同じ画像（問題用と解答用で変わらない図など）は 1 つのファイルを使い回す */
      const hk = crc32(info.bytes) + ':' + info.bytes.length;
      let key = null;
      (mediaKey.get(hk) || []).forEach((k) => { if (!key && sameBytes(k.bytes, info.bytes)) key = k; });
      if (!key) {
        const id = media.length + 1;
        key = { rid: 'rIdImg' + id, name: 'media/fig' + id + '.png', bytes: info.bytes };
        media.push({ path: 'word/' + key.name, bytes: info.bytes, rid: key.rid, target: key.name });
        if (!mediaKey.has(hk)) mediaKey.set(hk, []);
        mediaKey.get(hk).push(key);
      }
      let cx = Math.round(info.wPx * EMU_PX), cy = Math.round(info.hPx * EMU_PX);
      const mx = Math.max(1, maxTw) * EMU_TW;
      if (cx > mx) { cy = Math.round(cy * mx / cx); cx = Math.round(mx); }
      const id = ++drawingId; imgCount++;
      return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>` +
        `<wp:docPr id="${id}" name="図 ${id}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
        '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic>' +
        `<pic:nvPicPr><pic:cNvPr id="${id}" name="fig${id}.png"/><pic:cNvPicPr/></pic:nvPicPr>` +
        `<pic:blipFill><a:blip r:embed="${key.rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
        `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
        '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
    }
    /* ---- 表の図（HTML を読んで Word の表に） ---- */
    function htmlTable(fig, html, ans, maxTw) {
      let rowsEl = [];
      try {
        const dd = new DOMParser().parseFromString('<!doctype html><body>' + html, 'text/html');
        const t = dd.querySelector('table');
        rowsEl = t ? Array.from(t.querySelectorAll('tr')) : [];
      } catch (e) { rowsEl = []; }
      if (!rowsEl.length) return null;
      const srcRows = fig.t === 'table' && fig.p && Array.isArray(fig.p.rows) ? fig.p.rows : null;
      const nc = Math.max(1, ...rowsEl.map((tr) => tr.querySelectorAll('th,td').length));
      const sz = Math.round(base * 0.96);
      const minW = TW(11);
      const cw = Math.max(TW(6), Math.min(Math.floor(maxTw / nc), Math.max(minW, TW(14))));
      const rows = rowsEl.map((tr, ri) => ({
        h: TW(8), cells: Array.from(tr.querySelectorAll('th,td')).map((td, ci) => {
          const th = td.tagName === 'TH', blank = td.classList.contains('blankc');
          let content = '';
          const src = srcRows && srcRows[ri] ? srcRows[ri][ci] : undefined;
          const o = { sz, b: th, color: '' };
          if (src !== undefined) {
            const v = typeof src === 'object' && src ? src.v : src;
            if (blank) content = ans ? rich(v, RP({ sz, b: true, color: RED })) : '';
            else content = rich(v, RP(o));
          } else {
            const red = !!td.querySelector('.ansr');
            content = textRuns((td.textContent || '').replace(/\u00a0/g, ' ').trim(), { sz, b: th || red, color: red ? RED : '' });
          }
          return { c: [P(content, { jc: 'center' })], vAlign: 'center', shd: th ? 'F0F2F7' : '', mar: { l: TW(2), r: TW(2) } };
        }),
      }));
      rows.forEach((r) => { while (r.cells.length < nc) r.cells.push({ c: [P('')], vAlign: 'center', mar: { l: TW(2), r: TW(2) } }); });
      return TBL({ cols: new Array(nc).fill(cw), rows, jc: 'center', borders: 10, layout: 'autofit' });
    }
    /* 図 → 要素の並び。jc：段落のそろえ */
    function figEls(fig, ans, maxTw, jc, keep, indL) {
      const info = figs.get(fig, ans);
      if (!info) return [];
      const ind = indL ? { l: indL } : undefined;
      if (info.kind === 'img') return [P(pic(info, maxTw), { jc, keepNext: keep, before: TW(1), after: TW(1), ind })];
      /* 枠でかこんだ文（FIG.box）：幅いっぱいの 1 マスの表に，左そろえで */
      if (fig.t === 'box') {
        const paras = String((fig.p && fig.p.s) || '').split('\n').map((ln) => P(rich(ln, RPN), { line: 300, keepNext: keep }));
        return [TBL({ cols: [Math.max(TW(20), maxTw)], ind: indL, layout: 'fixed', rows: [{ cantSplit: false, cells: [{ c: paras, bdr: 10, bdrColor: '111111', mar: { l: TW(3), r: TW(3), t: TW(1.2), b: TW(1.2) } }] }] }), spacer(0.6, { keepNext: keep })];
      }
      if (info.kind === 'html') {
        const t = htmlTable(fig, info.html, ans, maxTw);
        if (t) return [t];
      }
      return [P(run('（図を表示できません）', { color: 'BB0000', sz: Math.round(base * 0.85) }), { jc, keepNext: keep, ind })];
    }
    const figWidthTw = (fig, ans) => {
      const info = figs.get(fig, ans);
      if (!info) return 0;
      if (info.kind === 'img') return TW(info.wPx * PX2MM_);
      return 0;
    };

    /* ---- 見出し（プリント上部） ----
       画面の .hd と同じ形：
       上段（表 1）：［学年タグ］［すき間］［タイトル（下に太線）＋解答タグ］［すき間］［得点らん｜日付］
       帯（表 2）：うすい灰色の地に［副題｜時間｜満点｜できた数］と［中学○年　組　番　名前＿＿＿］。
                   1 行に入りきらないときは 2 行（画面の折り返しと同じ）。角は丸くできないので四角 */
    /* 文字列のおおよその幅（mm）。sz は half-points。全角 1 文字，半角 0.55 文字 */
    const txtMM = (s, sz) => { let em = 0; for (const ch of String(s)) em += ch.charCodeAt(0) > 0x2000 ? 1 : 0.55; return em * (sz / 2) * 0.3528; };
    /* 字間（em）→ w:spacing の値（1/20 pt） */
    const spTw = (em, sz) => em * (sz / 2) * 20;
    function headerEls(view) {
      const total = sumPts(doc), g = docGrade(doc);
      const kind = doc.kind === 'print' ? 'print' : doc.kind === 'quiz' ? 'quiz' : 'test';
      /* ---- 上段：学年タグ（単元テストは黒地に白，小テスト・演習プリントはふち取り） ---- */
      const tagSz1 = Math.round(base * 1.42), tagSz2 = Math.round(base * 0.7);
      const tagCol = kind === 'test' ? 'FFFFFF' : '111111';
      const tagC = [];
      if (g) {
        tagC.push(P(run('中' + g, { b: true, sz: tagSz1, color: tagCol, sp: spTw(0.02, tagSz1) }), { jc: 'center', line: 228 }));
        /* 字間のぶん右にずれるので，左に同じだけ字下げして中央にそろえる */
        tagC.push(P(run('数学', { sz: tagSz2, color: tagCol, sp: spTw(0.3, tagSz2) }), { jc: 'center', line: 228, ind: { l: Math.round(spTw(0.3, tagSz2)) } }));
      } else {
        tagC.push(P(run('数学', { b: true, sz: tagSz1, color: tagCol }), { jc: 'center', line: 228 }));
      }
      const tagCell = kind === 'test' ? { c: tagC, shd: '111111', vAlign: 'center' } : { c: tagC, bdr: 12, vAlign: 'center' };
      /* ---- タイトル（下に太線）＋解答タグ ---- */
      const tsz = Math.round(base * (kind === 'print' ? 1.75 : 1.85));
      let title = run(doc.title || '', { b: true, sz: tsz, sp: spTw(0.04, tsz) });
      if (view === 'a' || view === 'x' || view === 'l' || view === 'e') {
        /* 赤い地の「解答」タグ（文字の網かけ。前後の空白で左右のすき間を作る） */
        const asz = Math.round(base * 0.84), tag = { b: true, color: 'FFFFFF', shd: RED, sz: asz };
        title += run('  ', { sz: tsz }) + run(' ', tag) + run(view === 'a' ? '解答' : view === 'x' ? '解答・解説' : view === 'e' ? '解説一覧' : '解答一覧', Object.assign({ sp: spTw(0.14, asz) }, tag)) + run(' ', tag);
      }
      const titleCell = { c: [P(title, { line: 252 })], cb: { bottom: 16 }, vAlign: 'center', mar: { l: TW(1), r: TW(1), b: TW(0.6) } };
      /* ---- 右：得点らん（左上に「得点」，右下に「/ 100」）か，演習プリントの日付 ---- */
      const gap = TW(4.2), tagW = TW(15.5);
      let right = null, rightW = 0, gap2 = gap;
      if (doc.showScore) {
        rightW = TW(kind === 'quiz' ? 24 : 29);
        const lsz = Math.round(base * 0.74), nsz = Math.round(base * 1.02);
        right = {
          c: [
            P(run('得点', { b: true, sz: lsz, color: '222222', sp: spTw(0.32, lsz) }), { before: TW(1), line: TW(3.8), rule: 'exact' }),
            P(total > 0 ? run('/ ' + total, { b: true, sz: nsz }) : '', { jc: 'right', before: TW(2.2), line: TW(5), rule: 'exact' }),
          ],
          bdr: 12, vAlign: 'top', mar: { l: TW(2.2), r: TW(2.2), b: TW(0.8) },
        };
      } else if (kind === 'print') {
        const dsz = Math.round(base * 0.98);
        rightW = TW(txtMM('月　　日（　　）', dsz) + 2);
        gap2 = TW(3.2);
        right = { c: [P(run('月　　日（　　）', { sz: dsz }), { after: TW(0.9) })], cb: { bottom: 16 }, vAlign: 'bottom' };
      }
      const titleW = contentW - tagW - gap - (right ? gap2 + rightW : 0);
      const topCols = [tagW, gap, titleW], topCells = [tagCell, { c: [P('')] }, titleCell];
      if (right) { topCols.push(gap2, rightW); topCells.push({ c: [P('')] }, right); }
      const top = TBL({ cols: topCols, rows: [{ h: TW(kind === 'print' ? 12.5 : 13.5), cells: topCells }], layout: 'fixed' });
      /* ---- 帯：左は副題・時間・満点・できた数（細い縦線で区切る） ---- */
      const bsz = Math.round(base * 0.9), BAND = 'EEF0F5', SUBC = '333333';
      const parts = [], partsTxt = [];
      const add = (x, t) => { parts.push(x); partsTxt.push(t); };
      if (doc.sub) add(run(doc.sub, { sz: bsz, color: SUBC }), doc.sub);
      if (doc.time && kind !== 'print') add(run('時間 ' + doc.time, { sz: bsz, color: SUBC }), '時間 ' + doc.time);
      if (doc.showScore && total > 0) add(run('満点 ' + total + '点', { sz: bsz, color: SUBC }), '満点 ' + total + '点');
      if (kind === 'print') {
        const n = doc.blocks.reduce((t, b) => t + b.items.length, 0);
        /* 書き込む下線：全角の空白に下線（文の途中なので Word・LibreOffice とも線が出る） */
        if (n) add(run('できた数　', { sz: bsz, color: SUBC }) + run('　　　　', { sz: bsz, u: true }) + run(' ／ ' + n + ' 問', { sz: bsz, color: SUBC }), 'できた数　　　　　 ／ ' + n + ' 問');
      }
      const sep = run(' ', { sz: bsz }) + run('|', { sz: bsz, color: '8A93A8' }) + run(' ', { sz: bsz });
      const subP = P(parts.join(sep), { line: 240 });
      const subMM = txtMM(partsTxt.join(''), bsz) + Math.max(0, parts.length - 1) * txtMM(' | ', bsz);
      /* ---- 帯：右は 中学○年　組　番　名前＿＿＿（タブ位置で画面のすき間に合わせる） ---- */
      const fw = (bsz / 2) * 0.3528;
      const gradeTxt = g ? '中学' + g + '年' : '中学　　年';
      const posMM = [];
      let x = txtMM(gradeTxt, bsz) + 8.2; posMM.push(x);
      x += fw + 8.2; posMM.push(x);
      let who = run(gradeTxt, { sz: bsz }) + TAB({ sz: bsz }) + run('組', { sz: bsz }) + TAB({ sz: bsz }) + run('番', { sz: bsz });
      if (doc.showName) {
        x += fw + 4.6; posMM.push(x);
        /* 名前の下線：右のタブ位置まで「下線のリーダー」でひく（空白の下線は行末だと消えることがある） */
        who += TAB({ sz: bsz }) + run('名前', { sz: bsz }) + TAB({ sz: bsz });
        x += 2 * fw + 2 + 42;
      } else x += fw;
      const whoInner = TW(x + 1.5);
      const tabs = posMM.map((m) => TW(m + 0.6));
      if (doc.showName) tabs.push({ pos: whoInner, val: 'right', leader: 'underscore' });
      const whoP = P(who, { tabs, line: 240 });
      const padX = TW(3.2), padY = TW(1.1);
      const whoW = Math.min(contentW - TW(10), whoInner + padX + TW(1));
      const oneRow = !parts.length || TW(subMM) + padX + TW(6) + whoW <= contentW;
      const rows = [];
      if (oneRow) {
        rows.push({ h: TW(kind === 'print' ? 7 : 7.4), cells: [
          { c: [subP], shd: BAND, vAlign: 'center', mar: { l: padX, r: 0, t: padY, b: padY } },
          { c: [whoP], shd: BAND, vAlign: 'center', mar: { l: TW(1), r: padX, t: padY, b: padY } },
        ] });
      } else {
        rows.push({ cells: [{ c: [subP], span: 2, shd: BAND, vAlign: 'center', mar: { l: padX, r: padX, t: padY, b: TW(0.3) } }] });
        rows.push({ cells: [
          { c: [P('')], shd: BAND },
          { c: [whoP], shd: BAND, vAlign: 'center', mar: { l: TW(1), r: padX, t: TW(0.3), b: padY } },
        ] });
      }
      const band = TBL({ cols: [contentW - whoW, whoW], rows, layout: 'fixed' });
      return [top, spacer(2), band];
    }

    /* ---- 1 問 ---- */
    function itemEls(b, it, label, ans, avail, inGrid, expl) {
      const out = [];
      const LBL = wideLbl(label) ? TW(11.4) : LBL0;
      const ptsH = doc.showPts && it.pts ? run('（' + it.pts + '点）', { sz: Math.round(base * 0.82), color: '444444' }) : '';
      const qx = () => rich(it.q, RPN) + ptsH;
      const lblR = (o) => run(label, Object.assign({ b: true }, o || {}));
      const al = figAl(it.fig);
      const info = it.fig ? figs.get(it.fig, ans) : null;
      const float = it.fig && isFloat(al) && ncol === 1 && !inGrid && info && info.kind !== 'err';
      const KEEP = { keepNext: true };
      if (float) {
        let fw = info.kind === 'img' ? figWidthTw(it.fig, ans) + TW(4) : Math.round((avail - LBL) * 0.5);
        fw = Math.min(fw, Math.round((avail - LBL) * 0.62));
        const tw = avail - LBL - fw;
        const figC = { c: figEls(it.fig, ans, fw - TW(4), al === 'right' ? 'right' : 'left') };
        const txtC = { c: [P(qx())] };
        const lblC = { c: [P(lblR())] };
        out.push(TBL({ cols: al === 'right' ? [LBL, tw, fw] : [LBL, fw, tw], rows: [{ cells: al === 'right' ? [lblC, txtC, figC] : [lblC, figC, txtC] }], layout: 'fixed' }));
      } else {
        const qP = P(lblR() + TAB() + qx(), Object.assign({ ind: { l: LBL, h: LBL }, tabs: [LBL] }, KEEP));
        if (it.fig && isFloat(al)) {
          /* 右・左よせの図が段組・横ならびで回りこめないとき：画面と同じく，図を先に（中央）→ 問題文 */
          if (info && info.kind === 'img') {
            const mid = LBL + Math.round((avail - LBL) / 2);
            out.push(P(lblR() + TAB() + pic(info, avail - LBL), Object.assign({ tabs: [{ pos: mid, val: 'center' }], before: TW(1), after: TW(1) }, KEEP)));
          } else {
            out.push(P(lblR(), KEEP));
            out.push(...figEls(it.fig, ans, avail - LBL, 'center', true, LBL));
          }
          out.push(P(qx(), Object.assign({ ind: { l: LBL } }, KEEP)));
        } else {
          out.push(qP);
          if (it.fig) out.push(...figEls(it.fig, ans, avail - LBL, 'center', true, LBL));
        }
      }
      /* 解説つき：問題の下に，うすい地・左に線の枠で解説（書く場所の空きは取らない） */
      if (expl && it.e) { out.push(explBox(it, avail - LBL, LBL, false)); out.push(spacer(0.8)); }
      /* 解答らん：はたらきの空き（it.sp mm）の下に「答 [ ]」 */
      const sp = expl ? 0 : Math.max(0, Number(it.sp) || 0);
      if (doc.answerBox && !(figOnlyAns(it) && !ans)) {
        const pre = Math.max(0, sp - 9.4);
        if (pre >= 0.5) out.push(spacer(pre, KEEP));
        const minBox = Math.max(inGrid ? 22 : 30, Number(it.aw) || 0);
        const est = estimateMM(it.a, base) + 5;
        const boxW = Math.max(TW(10), Math.min(Math.max(TW(minBox), TW(ans ? est : 0)), avail - LBL - TW(10)));
        out.push(TBL({
          cols: [TW(7), boxW], jc: 'right', layout: 'fixed', rows: [{
            h: TW(8.6), cells: [
              { c: [P(run('答', { b: true, sz: Math.round(base * 0.95) }), { jc: 'right' })], vAlign: 'bottom', mar: { r: TW(1.6) } },
              { c: [P(ans ? rich(it.a, RPRED) : '')], bdr: 10, bdrColor: ans ? 'DD9999' : '111111', vAlign: 'center', mar: { l: TW(2), r: TW(2), t: TW(0.6), b: TW(0.6) } },
            ],
          }],
        }));
        out.push(spacer(1.4));
      } else if (ans) {
        const pre = Math.max(0, sp - 6);
        if (pre >= 0.5) out.push(spacer(pre, KEEP));
        out.push(P(run('答　', { b: true, sz: Math.round(base * 0.95) }) + rich(it.a, RPRED), { jc: 'right', after: TW(1.4) }));
      } else {
        out.push(spacer(Math.max(1.4, sp + 1.4)));
      }
      return out;
    }

    /* ---- 大問の見出し ----
       入れ子の番号（単元テスト）：［黒い四角に白い番号｜指示文（太字）］の表。四角は段落の網かけ（高さ固定）なので，
                                 指示文が何行になっても四角は 1 行ぶんのまま。
       通し番号（演習プリント・小テスト）：うすい地（#f1f3f8）に左の太い線の段落。 */
    const BAND_H = 'F1F3F8';
    /* ポイントの枠（指示文の【ポイント】【例】…から後ろ）：うすい黄の地・左に線の表（1 セル） */
    function tipBox(tip, avail, keep) {
      const tsz = Math.round(base * 0.94);
      const paras = String(tip).split('\n').map((ln) => {
        const m = ln.match(/^【([^】]{1,8})】\s*/);
        return P((m ? run(m[1] + '　', { b: true, sz: Math.round(tsz * 0.86), color: '7A5600' }) : run('　　', { sz: tsz })) + rich(m ? ln.slice(m[0].length) : ln, RP({ sz: tsz })), { line: 300, keepNext: keep });
      });
      return TBL({ cols: [Math.max(TW(20), avail)], layout: 'fixed', rows: [{ cantSplit: false, cells: [{ c: paras, shd: 'FFF9E8', cb: { left: 18 }, bdrColor: 'D9A520', mar: { l: TW(2.4), r: TW(2.4), t: TW(1), b: TW(1.2) } }] }] });
    }
    function headInner(b, bi, avail, keep) {
      const sp = splitTip(b.instr);
      const out = headInner0(Object.assign({}, b, { instr: sp.head }), bi, avail, keep);
      if (sp.tip) { out.push(spacer(0.8, { keepNext: keep })); out.push(tipBox(sp.tip, avail, keep)); }
      return out;
    }
    function headInner0(b, bi, avail, keep) {
      const ins = b.instr ? rich(b.instr, RP({ b: true })) : '';
      if (doc.numStyle === 'nested' && !bNo(bi)) return b.instr ? [P(ins, { before: TW(1.3), keepNext: keep })] : [];
      if (doc.numStyle === 'nested') {
        const nsz = Math.round(base * 1.05), sq = TW(7.4), gapW = TW(2.6);
        /* 四角は高さ固定の小さな表（中央そろえ）。外の表の行が指示文で高くなっても四角はそのまま */
        const box = TBL({ cols: [sq], rows: [{ h: sq, hRule: 'exact', cells: [{ c: [P(run(bNo(bi), { b: true, color: 'FFFFFF', sz: nsz }), { jc: 'center', keepNext: keep })], shd: '111111', vAlign: 'center' }] }], layout: 'fixed' });
        const txtP = P(ins, { before: TW(1.3), keepNext: keep });
        return [TBL({ cols: [sq, gapW, Math.max(TW(10), avail - sq - gapW)], rows: [{ cells: [{ c: [box, spacer(0.4, { keepNext: keep })], vAlign: 'top' }, { c: [P('', { keepNext: keep })] }, { c: [txtP], vAlign: 'top' }] }], layout: 'fixed' })];
      }
      if (!b.instr) return [];
      /* 左の線（2.5pt）は字下げの左はしに来るように：字下げ = すき間 + 線の太さ。上下右は地と同じ色の線で内側のすき間を作る */
      const pad = { sz: 4, color: BAND_H };
      return [P(ins, {
        keepNext: keep, shd: BAND_H,
        bdr: { top: Object.assign({ space: 1 }, pad), left: { sz: 20, space: 7, color: '111111' }, bottom: Object.assign({ space: 1 }, pad), right: Object.assign({ space: 7 }, pad) },
        ind: { l: TW((7 + 2.5) * 0.3528), r: TW((7 + 0.5) * 0.3528) },
      })];
    }
    function headEls(b, bi, ans, avail) {
      if (!b.instr && !b.fig) return [];
      const al = figAl(b.fig);
      const info = b.fig ? figs.get(b.fig, ans) : null;
      const out = [];
      const KN = { keepNext: true };
      if (b.fig && isFloat(al) && ncol === 1 && info && info.kind !== 'err') {
        let fw = info.kind === 'img' ? figWidthTw(b.fig, ans) + TW(4) : Math.round(avail * 0.5);
        fw = Math.min(fw, Math.round(avail * 0.62));
        const txtC = { c: [spacer(1, KN)].concat(headInner(b, bi, avail - fw, true)) };
        const figC = { c: figEls(b.fig, ans, fw - TW(4), al === 'right' ? 'right' : 'left') };
        out.push(spacer(1.6, KN));
        out.push(TBL({ cols: al === 'right' ? [avail - fw, fw] : [fw, avail - fw], rows: [{ cells: al === 'right' ? [txtC, figC] : [figC, txtC] }], layout: 'fixed' }));
        out.push(spacer(1.2, KN));
      } else {
        const hd = [spacer(3, KN)].concat(headInner(b, bi, avail, true), [spacer(1.6, KN)]);
        /* 回りこめない右・左よせの図は，画面と同じく見出しの前に */
        if (b.fig && isFloat(al)) { out.push(spacer(1.6, KN)); out.push(...figEls(b.fig, ans, avail, 'center', true)); out.push(...hd); }
        else { out.push(...hd); if (b.fig) out.push(...figEls(b.fig, ans, avail, 'center', true)); }
      }
      return out;
    }
    /* 通し番号のときの，問題の行の下の点線（画面の .row.flat） */
    /* 高さはほとんど増やさない（問題の下の空きはもとのまま。ページ数が変わらないように） */
    const rowRule = () => P('', { line: 20, rule: 'exact', after: TW(0.4), mark: { sz: 2 }, bdr: { bottom: { val: 'dotted', sz: 4, space: 0, color: 'B3BACB' } } });

    /* ---- 大問の並び ---- */
    function blocksEls(ans, expl) {
      const out = [], nums = numbering(doc);
      doc.blocks.forEach((b, bi) => {
        try {
          out.push(...headEls(b, bi, ans, colW));
          const gn = ncol >= 2 ? 1 : (b.grid === 2 || b.grid === 3 ? b.grid : 1);
          const flat = doc.numStyle !== 'nested';
          if (gn === 1) {
            b.items.forEach((it, ii) => {
              try { out.push(...itemEls(b, it, nums[bi][ii], ans, colW, false, expl)); } catch (e) { out.push(P(run(nums[bi][ii] + '　' + plainTextSafe(it.q)))); }
              if (flat) out.push(rowRule());
            });
          } else {
            const gap = TW(6), cw = Math.floor(colW / gn);
            for (let k = 0; k < b.items.length; k += gn) {
              const cells = [];
              for (let j = 0; j < gn; j++) {
                const it = b.items[k + j];
                const mar = { r: j < gn - 1 ? Math.round(gap / 2) : 0, l: j > 0 ? Math.round(gap / 2) : 0 };
                let c = [P('')];
                if (it) { try { c = itemEls(b, it, nums[bi][k + j], ans, cw - mar.l - mar.r, true, expl); } catch (e) { c = [P(run(nums[bi][k + j] + '　' + plainTextSafe(it.q)))]; } }
                cells.push({ c, mar });
              }
              out.push(TBL({ cols: new Array(gn).fill(cw), rows: [{ cells }], layout: 'fixed' }));
              if (flat) out.push(rowRule());
            }
          }
        } catch (e) {
          out.push(P(run('（この大問を書き出せませんでした）', { color: 'BB0000' })));
        }
      });
      return out;
    }
    /* ---- 解説一覧：番号と解説の枠だけ（入れ子の番号のときは大問の番号を見出しに） ---- */
    function explListEls() {
      const out = [], nums = numbering(doc);
      doc.blocks.forEach((b, bi) => {
        if (doc.numStyle !== 'flat' && bNo(bi)) out.push(P(run(bNo(bi), { b: true, sz: Math.round(base * 1.05) }), { before: TW(2), after: TW(0.6), keepNext: true }));
        b.items.forEach((it, ii) => {
          const L = wideLbl(nums[bi][ii]) ? TW(11.4) : LBL;
          const box = explBox(it, colW - L, 0, true);
          out.push(TBL({ cols: [L, colW - L], layout: 'fixed', rows: [{ cantSplit: false, cells: [{ c: [P(run(nums[bi][ii], { b: true }), { before: TW(1.4) })] }, { c: [box, P('', { line: 60, rule: 'exact' })] }] }] }));
          out.push(spacer(1.2));
        });
      });
      return out;
    }
    /* ---- 解答一覧 ---- */
    function listEls() {
      const out = [], nums = numbering(doc);
      doc.blocks.forEach((b, bi) => {
        let c = run(bNo(bi), { b: true }) + TAB();
        b.items.forEach((it, ii) => {
          c += run(nums[bi][ii], { b: true }) + run('\u00a0', {}) + rich(it.a, RPRED) + (ii < b.items.length - 1 ? run('　　　', {}) : '');
        });
        out.push(P(c, { bdrBottom: true, before: TW(1.2), after: TW(1.4), ind: { l: TW(8), h: TW(8) }, tabs: [TW(8)] }));
      });
      return out;
    }

    /* ---- 区切り（セクション） ---- */
    const footerRef = '<w:footerReference w:type="default" r:id="rIdFtr1"/>';
    function sect(o) {
      return '<w:sectPr>' + footerRef + (o.type ? `<w:type w:val="${o.type}"/>` : '') +
        `<w:pgSz w:w="${TW(dm.w)}" w:h="${TW(dm.h)}"${doc.orient === 'l' ? ' w:orient="landscape"' : ''}/>` +
        `<w:pgMar w:top="${TW(dm.pt)}" w:right="${TW(dm.ps)}" w:bottom="${TW(dm.pb)}" w:left="${TW(dm.ps)}" w:header="${TW(dm.pt / 2)}" w:footer="${TW(dm.pb * 0.38)}" w:gutter="0"/>` +
        (o.restart ? '<w:pgNumType w:start="1"/>' : '') +
        (o.cols > 1 ? `<w:cols w:num="${o.cols}" w:space="${colGap}" w:sep="1"/>` : '<w:cols w:space="425"/>') +
        '</w:sectPr>';
    }
    const body = [];
    let finalSect = '';
    variants.forEach((v, k) => {
      const ans = v === 'a' || v === 'x';
      const last = k === variants.length - 1;
      const startType = k === 0 ? '' : 'nextPage';
      let hd = [];
      try { hd = headerEls(v); } catch (e) { hd = [P(run(doc.title || '', { b: true }))]; }
      body.push(...hd);
      /* 上部と最初の大問のあいだ（大問の見出しの前にも 3mm あく） */
      if (ncol > 1) body.push(spacer(3.4, { sect: sect({ type: startType, cols: 1, restart: true }) }));
      else body.push(spacer(3.4));
      body.push(...(v === 'l' ? listEls() : v === 'e' ? explListEls() : blocksEls(ans, v === 'x')));
      const s = sect({ type: ncol > 1 ? 'continuous' : startType, cols: ncol, restart: ncol === 1 });
      if (last) finalSect = s;
      else body.push(spacer(0.4, { sect: s }));
    });
    const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
      'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
      'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ${NS}><w:body>${xml(body)}${finalSect}</w:body></w:document>`;
    return { docXml, media, imgCount, base, font };
  }
  /* 形のくずれた書類でも止まらないように，足りないところをおぎなう（元の書類は変えない） */
  function normDoc(d) {
    d = d && typeof d === 'object' ? d : {};
    const str = (v) => (v === undefined || v === null ? '' : String(v));
    const fig = (f) => (f && typeof f === 'object' && typeof f.t === 'string' ? f : null);
    const out = Object.assign({}, d);
    out.kind = KINDS[d.kind] ? d.kind : 'print';
    out.title = str(d.title); out.sub = str(d.sub); out.time = str(d.time);
    out.numStyle = d.numStyle === 'nested' ? 'nested' : 'flat';
    out.blocks = (Array.isArray(d.blocks) ? d.blocks : []).filter((b) => b && typeof b === 'object').map((b) => Object.assign({}, b, {
      instr: str(b.instr), fig: fig(b.fig),
      items: (Array.isArray(b.items) ? b.items : []).filter((it) => it && typeof it === 'object').map((it) => Object.assign({}, it, { q: str(it.q), a: str(it.a), fig: fig(it.fig), sp: Number(it.sp) || 0, pts: Number(it.pts) || 0 })),
    }));
    return out;
  }
  /* 万一，組み立てで失敗したときの文字だけの書類 */
  function fallbackDocument(doc) {
    const ps = [P(run(doc.title || '数学プリント', { b: true, sz: 32 }))];
    doc.blocks.forEach((b, bi) => {
      if (b.instr) ps.push(P(run((bi + 1) + '　' + plainTextSafe(b.instr), { b: true })));
      b.items.forEach((it, ii) => ps.push(P(run('(' + (ii + 1) + ')　' + plainTextSafe(it.q) + '　答：' + plainTextSafe(it.a)))));
    });
    const docXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>' +
      ps.map((e) => e.x).join('') + '<w:sectPr><w:footerReference w:type="default" r:id="rIdFtr1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>';
    return { docXml, media: [], imgCount: 0, base: 21, font: FONTS.gothic };
  }
  function sameBytes(a, b) { if (a.length !== b.length) return false; for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return false; return true; }
  function plainTextSafe(s) { try { return plainText(s); } catch (e) { return String(s || ''); } }
  /* 答えのおおよその幅（mm）：全角 1 文字，半角 0.55 文字 */
  function estimateMM(a, base) {
    let t;
    try { t = plainText(a); } catch (e) { t = String(a || ''); }
    let em = 0;
    for (const ch of t) em += ch.charCodeAt(0) > 0x2000 ? 1 : 0.55;
    return em * (base / 2) * 0.3528 * 1.08;
  }

  /* ================================================================
     ほかのパーツ（styles・settings・fontTable・footer・rels・docProps）
     ================================================================ */
  const W_NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  function stylesXml(base, font) {
    const rf = `<w:rFonts w:ascii="${xe(font.lat)}" w:eastAsia="${xe(font.ea)}" w:hAnsi="${xe(font.lat)}" w:cs="${xe(font.lat)}"/>`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles ${W_NS}>` +
      `<w:docDefaults><w:rPrDefault><w:rPr>${rf}<w:kern w:val="2"/><w:sz w:val="${base}"/><w:szCs w:val="${base}"/><w:lang w:val="ja-JP" w:eastAsia="ja-JP" w:bidi="ar-SA"/></w:rPr></w:rPrDefault>` +
      '<w:pPrDefault><w:pPr><w:widowControl w:val="0"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:widowControl w:val="0"/></w:pPr></w:style>' +
      '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/><w:unhideWhenUsed/></w:style>' +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/>' +
      '<w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
      '<w:style w:type="numbering" w:default="1" w:styleId="NoList"><w:name w:val="No List"/><w:uiPriority w:val="99"/><w:semiHidden/><w:unhideWhenUsed/></w:style>' +
      `<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:color w:val="666666"/><w:sz w:val="17"/><w:szCs w:val="17"/></w:rPr></w:style>` +
      '</w:styles>';
  }
  function settingsXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:settings ${W_NS} xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">` +
      '<w:zoom w:percent="100"/><w:defaultTabStop w:val="420"/><w:characterSpacingControl w:val="doNotCompress"/>' +
      '<w:compat><w:ulTrailSpace/><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>' +
      '<m:mathPr><m:mathFont m:val="Cambria Math"/><m:brkBin m:val="before"/><m:brkBinSub m:val="--"/><m:smallFrac m:val="0"/><m:dispDef/><m:lMargin m:val="0"/><m:rMargin m:val="0"/><m:defJc m:val="centerGroup"/><m:wrapIndent m:val="1440"/><m:intLim m:val="subSup"/><m:naryLim m:val="undOvr"/></m:mathPr>' +
      '<w:themeFontLang w:val="en-US" w:eastAsia="ja-JP"/><w:decimalSymbol w:val="."/><w:listSeparator w:val=","/></w:settings>';
  }
  function fontTableXml() {
    const f = (name, alt, panose, charset, family, pitch) => `<w:font w:name="${xe(name)}">${alt ? `<w:altName w:val="${xe(alt)}"/>` : ''}<w:panose1 w:val="${panose}"/><w:charset w:val="${charset}"/><w:family w:val="${family}"/><w:pitch w:val="${pitch}"/></w:font>`;
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:fonts ${W_NS}>` +
      f('游ゴシック', 'Yu Gothic', '020B0400000000000000', '80', 'swiss', 'variable') +
      f('Yu Gothic', '游ゴシック', '020B0400000000000000', '80', 'swiss', 'variable') +
      f('ＭＳ ゴシック', 'MS Gothic', '020B0609070205080204', '80', 'modern', 'fixed') +
      f('游明朝', 'Yu Mincho', '02020400000000000000', '80', 'roman', 'variable') +
      f('Yu Mincho', '游明朝', '02020400000000000000', '80', 'roman', 'variable') +
      f('ＭＳ 明朝', 'MS Mincho', '02020609040205080304', '80', 'roman', 'fixed') +
      f('Cambria Math', '', '02040503050406030204', '00', 'roman', 'variable') +
      '</w:fonts>';
  }
  function footerXml() {
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:ftr ${W_NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      '<w:p><w:pPr><w:pStyle w:val="Footer"/><w:jc w:val="center"/></w:pPr><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple></w:p></w:ftr>';
  }
  function contentTypesXml() {
    const ov = (p, t) => `<Override PartName="${p}" ContentType="${t}"/>`;
    const W = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>' +
      ov('/word/document.xml', W + 'document.main+xml') + ov('/word/styles.xml', W + 'styles+xml') + ov('/word/settings.xml', W + 'settings+xml') +
      ov('/word/fontTable.xml', W + 'fontTable+xml') + ov('/word/footer1.xml', W + 'footer+xml') +
      ov('/docProps/core.xml', 'application/vnd.openxmlformats-package.core-properties+xml') + ov('/docProps/app.xml', 'application/vnd.openxmlformats-officedocument.extended-properties+xml') +
      '</Types>';
  }
  const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  function relsXml(list) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      list.map((r) => `<Relationship Id="${r.id}" Type="${r.type}" Target="${xe(r.target)}"/>`).join('') + '</Relationships>';
  }
  function coreXml(title) {
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      `<dc:title>${xe(title)}</dc:title><dc:creator>数学プリントメーカー</dc:creator><cp:lastModifiedBy>数学プリントメーカー</cp:lastModifiedBy>` +
      `<dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`;
  }
  function appXml() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><Application>数学プリントメーカー</Application><DocSecurity>0</DocSecurity></Properties>';
  }

  /* ================================================================
     zip（無圧縮・CRC32・UTF-8 の名前）
     ================================================================ */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(a) { let c = 0xFFFFFFFF; for (let k = 0; k < a.length; k++) c = CRC[(c ^ a[k]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    const enc = new TextEncoder(), chunks = [], central = [];
    const d = new Date();
    const dosT = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((d.getSeconds() >> 1) & 31);
    const dosD = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
    let off = 0;
    files.forEach((f) => {
      const name = enc.encode(f.path), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dosT, true); h.setUint16(12, dosD, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      chunks.push(new Uint8Array(h.buffer), name, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dosT, true); c.setUint16(14, dosD, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
      c.setUint16(28, name.length, true); c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + data.length;
    });
    const cdSize = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    return new Blob(chunks.concat(central, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  /* ================================================================
     公開：exportDocx(variants, opts) → Promise<Blob>
     ================================================================ */
  async function exportDocx(variants, opts) {
    opts = opts || {};
    const doc = normDoc(opts.doc || S.doc);
    let vs = (Array.isArray(variants) ? variants : [variants]).filter((v) => ['q', 'a', 'x', 'l', 'e'].includes(v));
    vs = vs.filter((v, k) => vs.indexOf(v) === k);
    if (!vs.length) vs = ['q'];
    /* 図を先にまとめて画像にする（問題用と解答用は別々に描く） */
    const cache = new Map();
    const figs = { get: (fig, ans) => { const m = cache.get(fig); return m ? m.get(!!ans) || null : null; } };
    const need = [];
    const want = (fig, ans) => { if (!fig) return; let m = cache.get(fig); if (!m) { m = new Map(); cache.set(fig, m); } if (!m.has(ans)) { m.set(ans, null); need.push([fig, ans, m]); } };
    vs.forEach((v) => {
      if (v === 'l' || v === 'e') return;
      const ans = v === 'a' || v === 'x';
      (doc.blocks || []).forEach((b) => { want(b.fig, ans); (b.items || []).forEach((it) => want(it.fig, ans)); });
    });
    for (const [fig, ans, m] of need) {
      try { m.set(ans, await prepFig(fig, ans)); } catch (e) { m.set(ans, { kind: 'err' }); }
    }
    let r;
    try { r = buildDocument(doc, vs, figs); } catch (e) { r = fallbackDocument(doc); }
    const rels = [
      { id: 'rIdStyles', type: REL_NS + '/styles', target: 'styles.xml' },
      { id: 'rIdSettings', type: REL_NS + '/settings', target: 'settings.xml' },
      { id: 'rIdFonts', type: REL_NS + '/fontTable', target: 'fontTable.xml' },
      { id: 'rIdFtr1', type: REL_NS + '/footer', target: 'footer1.xml' },
    ].concat(r.media.map((m) => ({ id: m.rid, type: REL_NS + '/image', target: m.target })));
    const files = [
      { path: '[Content_Types].xml', data: contentTypesXml() },
      { path: '_rels/.rels', data: relsXml([
        { id: 'rId1', type: REL_NS + '/officeDocument', target: 'word/document.xml' },
        { id: 'rId2', type: 'http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties', target: 'docProps/core.xml' },
        { id: 'rId3', type: REL_NS + '/extended-properties', target: 'docProps/app.xml' },
      ]) },
      { path: 'word/document.xml', data: r.docXml },
      { path: 'word/_rels/document.xml.rels', data: relsXml(rels) },
      { path: 'word/styles.xml', data: stylesXml(r.base, r.font) },
      { path: 'word/settings.xml', data: settingsXml() },
      { path: 'word/fontTable.xml', data: fontTableXml() },
      { path: 'word/footer1.xml', data: footerXml() },
      { path: 'docProps/core.xml', data: coreXml(doc.title || '数学プリント') },
      { path: 'docProps/app.xml', data: appXml() },
    ].concat(r.media.map((m) => ({ path: m.path, data: m.bytes })));
    return zip(files);
  }

  /* ================================================================
     公開：openDocxDialog() — 何を入れるか選んで保存
     ================================================================ */
  const dsel = { q: true, a: false, x: false, l: false, e: false };
  function openDocxDialog() {
    const ck = (k) => (dsel[k] ? 'checked' : '');
    openModal(`<h3>${ICON('save')} Word で保存</h3>
    <p style="margin:0 0 10px;color:#56607a">Word に入れるものを選んでください（選んだものが 1 つのファイルに入ります）。</p>
    ${sheetChoicesHTML('dx', dsel)}
    <p class="note" style="margin-top:12px">Word で開くと，文字や数式をそのまま直せます。図は画像で入ります。</p>
    <div class="btnrow"><button class="btn" data-modal="close">やめる</button><button class="btn pri" id="btnDoDocx">${ICON('save')}保存する</button></div>`);
    const btn = document.getElementById('btnDoDocx');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      const g = (id) => { const e = document.getElementById(id); return !!(e && e.checked); };
      const p = {}; VIEWS.forEach((k) => { p[k] = g('dx' + k); });
      const v = VIEWS.filter((k) => p[k]);
      if (!v.length) { toast('どれか 1 つを選んでください'); return; }
      Object.assign(dsel, p);
      btn.disabled = true; btn.textContent = 'つくっています…';
      try {
        const blob = await exportDocx(v);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        const d = new Date(), stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
        a.download = (S.doc.title || 'プリント').replace(/[\\/:*?"<>|\s]+/g, '_') + '_' + stamp + '.docx';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
        closeModal();
        toast('Word ファイルを保存しました（ダウンロードフォルダ）');
      } catch (e) {
        btn.disabled = false; btn.textContent = '保存する';
        toast('Word ファイルを作れませんでした');
      }
    });
  }

  window.exportDocx = exportDocx;
  window.openDocxDialog = openDocxDialog;
})();
