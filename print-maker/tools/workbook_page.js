/* ================================================================
   workbook_page.js — ワーク問題集を組み立てる（ブラウザの中で動く部分）
   tools/workbook.cjs がアプリのページに読みこんで使う。アプリ本体には入れていない。
   ・今ある演習プリント（PRESETS の kind:'print'）を，小単元ごとに 基礎 → 標準 → 応用 → 入試 の順に並べる
   ・小単元のはじめに「要点のまとめ」（src/workbook/wb_<単元>.js）と例題（今ある問題＋解説）を 1 ページ
   ・表紙・もくじ（学習の記録）・通しのページ番号。別に「解答・解説」
   アプリの renderPages をそのまま使う（上部とならべる中身だけを差しかえる）。
   ================================================================ */
window.WB = (() => {
  'use strict';
  const LVN = ['', '基礎', '標準', '応用', '入試'];
  const LVKEY = { 基本: 1, 基礎: 1, 標準: 2, 応用: 3, 入試: 4 };

  const CSS = `
/* PDF に埋めこむ字：日本語の字形のフォントを先に（この道具を動かす環境に Noto Sans CJK JP か IPA ゴシックがあれば，それを使う） */
#wbRoot { position: absolute; left: 0; top: 0; --pf: "Noto Sans CJK JP", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "IPAPGothic", Meiryo, sans-serif; --ui: var(--pf); }
#wbRoot .page { margin: 0 !important; box-shadow: none !important; break-after: page; page-break-after: always; }
#wbRoot .page:last-child { break-after: auto; page-break-after: auto; }
@media print { #printRoot { display: none !important; } #wbRoot { position: static; } }
@page { size: 210mm 297mm; margin: 0; }

/* ---- レベルのしるし ---- */
.wb-lv { display: inline-flex; align-items: center; gap: .8mm; white-space: nowrap; }
.wb-lv i { font-style: normal; font-size: .76em; font-weight: 700; line-height: 1.5; border: 1px solid #a9afbd; color: #a9afbd; border-radius: 1mm; padding: 0 1.7mm; }
.wb-lv i.on { background: #111; border-color: #111; color: #fff; }

/* ---- 問題のページの上部 ---- */
.wbh { margin-bottom: 3mm; }
.wbh-top { display: flex; align-items: stretch; gap: 3.2mm; border-bottom: 2px solid #111; padding-bottom: 1.3mm; min-height: 11mm; }
.wbh-no { flex: none; min-width: 11.5mm; box-sizing: border-box; background: #111; color: #fff; border-radius: 1.6mm; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 1.5em; line-height: 1; padding: 0 2mm; }
.wbh-no.txt { font-size: .98em; letter-spacing: .08em; }
.wbh-main { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: center; }
.wbh-sec { font-size: 1.36em; font-weight: 800; line-height: 1.25; letter-spacing: .03em; }
.wbh-topic { font-size: .86em; color: #333; line-height: 1.35; }
.wbh-top .wb-lv { flex: none; align-self: center; }
.wbh-tag { flex: none; align-self: center; font-weight: 800; letter-spacing: .12em; border: 1.5px solid #111; border-radius: 1.2mm; padding: .3mm 3mm; }
.wbh-band { display: flex; justify-content: space-between; align-items: center; gap: 4mm; background: #eef0f5; border-radius: 1.4mm; padding: .7mm 3.2mm; margin-top: 1.7mm; font-size: .9em; color: #333; }
.wbh-band .bk { display: inline-block; width: 8mm; border-bottom: 1px solid #111; height: 1em; margin: 0 .8mm; vertical-align: baseline; }
.wbh-band .bk.w { width: 12mm; }
.wbh-band .sep { display: inline-block; width: 0; height: .95em; border-left: 1px solid #8a93a8; margin: 0 3mm; vertical-align: -.12em; }

/* ---- レベルごとの帯（問題のはじめ） ---- */
.wb-bar { display: flex; align-items: center; gap: 3mm; margin: 3.4mm 0 2mm; padding: .9mm 3mm .9mm 1.6mm; background: #eef0f5; border-top: .5mm solid #111; border-radius: 0 0 1.4mm 1.4mm; }
.wb-bar.top { margin-top: 0; }
.wb-bar .wb-lv { flex: none; }
.wb-bar .t { flex: 1; min-width: 0; font-weight: 800; font-size: 1.02em; line-height: 1.3; }
.wb-bar .r { flex: none; font-size: .84em; color: #333; white-space: nowrap; }
.wb-bar .bk { display: inline-block; width: 7mm; border-bottom: 1px solid #111; height: 1em; margin: 0 .6mm; vertical-align: baseline; }
.wb-bar .bk.w { width: 10mm; }
.wb-bar .sep { display: inline-block; width: 0; height: .95em; border-left: 1px solid #8a93a8; margin: 0 2.4mm; vertical-align: -.12em; }

/* ---- 要点のまとめ ---- */
.wb-pt { border: .3mm solid #b9c0cf; border-radius: 1.6mm; margin: 0 0 2.2mm; overflow: hidden; }
.wb-pt-h { display: flex; align-items: center; gap: 2mm; background: #eef0f5; font-weight: 800; padding: .5mm 2.6mm; }
.wb-pt-h > i { flex: none; font-style: normal; min-width: 5.4mm; height: 5.4mm; line-height: 5.4mm; text-align: center; background: #111; color: #fff; border-radius: 50%; font-size: .82em; }
.wb-pt-b { padding: 1.1mm 3mm 1.5mm; line-height: 1.62; }
.wb-pt-b .kw, .wb-pt-h .kw { font-weight: 800; }
.wb-pt-fig { text-align: center; margin: .6mm 0 0; }
.wb-pt-fig .fig { float: none !important; display: inline-block; margin: 0 !important; zoom: .82; }
.wb-pt-ex { display: flex; gap: 2.2mm; align-items: baseline; margin-top: .9mm; padding: .7mm 2.4mm .9mm; background: #fff9e8; border-left: .9mm solid #d9a520; border-radius: 0 1.2mm 1.2mm 0; font-size: .95em; }
.wb-pt-ex .tk { flex: none; font-size: .8em; font-weight: 800; color: #7a5600; background: #f6e3a6; border-radius: 1mm; padding: 0 2mm; line-height: 1.55; }
.wb-pt-ex .tx { flex: 1; min-width: 0; }
.wb-exh { display: flex; align-items: baseline; gap: 3mm; font-weight: 800; font-size: 1.08em; border-bottom: 1.5px solid #111; margin: 2.6mm 0 1.6mm; padding-bottom: .5mm; }
.wb-exh small { font-weight: 400; font-size: .76em; color: #444; }
.wb-ex { margin: 0 0 1.8mm; overflow: hidden; }
.wb-ex-q { display: flex; gap: 2.4mm; align-items: baseline; }
.wb-ex-no { flex: none; font-weight: 800; font-size: .82em; background: #111; color: #fff; border-radius: 1mm; padding: 0 2.2mm; line-height: 1.6; }
.wb-ex-t { flex: 1; min-width: 0; }
.wb-ex-i { margin-right: 1em; }
.wb-ex .fig { zoom: .82; }
.wb-ex .expl { margin: 1mm 0 0 0; }

/* ---- 表紙 ---- */
.wb-cover { flex: 1; display: flex; flex-direction: column; padding: 14mm 6mm 4mm; }
.wb-cv-g { font-size: 1.5em; font-weight: 700; letter-spacing: .3em; }
.wb-cv-t { margin-top: 5mm; background: #111; color: #fff; border-radius: 2.4mm; padding: 10mm 9mm 9mm; }
.wb-cv-t .s { font-size: 1.5em; letter-spacing: .5em; font-weight: 700; opacity: .92; }
.wb-cv-t .u { font-size: 4.2em; font-weight: 800; line-height: 1.25; letter-spacing: .08em; margin-top: 2mm; }
.wb-cv-lv { margin-top: 9mm; display: flex; align-items: center; gap: 4mm; font-size: 1.25em; }
.wb-cv-lv .wb-lv i { font-size: .95em; padding: .4mm 4mm; }
.wb-cv-lv .ar { color: #555; }
.wb-cv-lvt { margin-top: 5mm; width: 100%; border-collapse: collapse; font-size: 1.02em; }
.wb-cv-lvt td { padding: 1.3mm 2mm; border-bottom: .3mm solid #b9c0cf; }
.wb-cv-lvt td:first-child { width: 20mm; }
.wb-cv-lvt .wb-lv i { font-size: .9em; padding: .2mm 3.4mm; }
.wb-cv-how { margin-top: 9mm; border: .4mm solid #111; border-radius: 2mm; padding: 4mm 6mm 4.6mm; font-size: 1.05em; line-height: 1.95; }
.wb-cv-how h3 { margin: 0 0 1.5mm; font-size: 1.08em; letter-spacing: .1em; }
.wb-cv-how .r { display: flex; gap: 3mm; }
.wb-cv-how .r b { flex: none; min-width: 6mm; height: 6mm; line-height: 6mm; margin-top: 1.9mm; text-align: center; background: #111; color: #fff; border-radius: 50%; font-size: .8em; }
.wb-cv-name { margin-top: auto; display: flex; align-items: flex-end; gap: 5mm; font-size: 1.25em; padding-bottom: 6mm; }
.wb-cv-name span { display: inline-flex; align-items: flex-end; gap: 2mm; }
.wb-cv-name u { display: inline-block; width: 15mm; border-bottom: 1.5px solid #111; height: 1.6em; text-decoration: none; }
.wb-cv-name u.nm { width: 72mm; }

/* ---- もくじ・学習の記録 ---- */
.wb-toc { flex: 1; min-height: 0; }
.wb-toc h2 { margin: 0 0 2.4mm; font-size: 1.5em; letter-spacing: .12em; border-bottom: 2px solid #111; padding-bottom: 1mm; display: flex; align-items: baseline; gap: 4mm; }
.wb-toc h2 small { font-size: .56em; font-weight: 400; letter-spacing: 0; color: #333; }
.wb-toc table { width: 100%; border-collapse: collapse; font-size: .92em; }
.wb-toc th { font-size: .82em; font-weight: 700; background: #111; color: #fff; padding: .5mm 1.5mm; border: .3mm solid #111; }
.wb-toc td { border: .3mm solid #9aa1b1; padding: .35mm 2mm; line-height: 1.5; }
.wb-toc tr.sec td { background: #eef0f5; font-weight: 800; border-top: .5mm solid #111; }
.wb-toc tr.sec td .n { display: inline-block; min-width: 5.6mm; height: 5.6mm; line-height: 5.6mm; text-align: center; background: #111; color: #fff; border-radius: 1mm; margin-right: 2.4mm; font-size: .9em; }
.wb-toc tr.sec td .n.txt { padding: 0 1.6mm; }
.wb-toc td.pg { text-align: center; width: 13mm; font-weight: 700; }
.wb-toc td.lv { width: 47mm; text-align: center; }
.wb-toc td.dt { width: 25mm; text-align: center; color: #555; }
.wb-toc td.sc { width: 24mm; text-align: right; color: #555; }
.wb-toc td.tp { padding-left: 5mm; }
.wb-toc .note { margin-top: 2.4mm; font-size: .86em; color: #333; }

/* ---- 解答・解説 ---- */
.wb-as { display: flex; align-items: center; gap: 2.4mm; font-weight: 800; font-size: 1.1em; border-bottom: .6mm solid #111; margin: 3.4mm 0 .4mm; padding-bottom: .5mm; }
.wb-as .n { flex: none; min-width: 5.6mm; height: 5.6mm; line-height: 5.6mm; text-align: center; background: #111; color: #fff; border-radius: 1mm; font-size: .86em; padding: 0 1.2mm; }
.wb-flat .lrow > b, .lrow.wb-flat > b { display: none; }
.wb-ah { display: flex; align-items: center; gap: 2.2mm; background: #eef0f5; border-left: 1.2mm solid #111; border-radius: 0 1.2mm 1.2mm 0; padding: .45mm 2.2mm; font-weight: 700; margin: 2.4mm 0 .8mm; font-size: .94em; }
.wb-ah .pg { flex: none; background: #111; color: #fff; border-radius: .8mm; padding: 0 1.6mm; font-size: .84em; line-height: 1.5; }
.wb-ah .lvt { flex: none; font-weight: 800; }
.wb-ah .t { flex: 1; min-width: 0; font-weight: 400; white-space: nowrap; overflow: hidden; }
.wb-al { font-size: .8em; font-weight: 800; color: #444; letter-spacing: .2em; margin: 1mm 0 0; }
.wb-afig { display: flex; gap: 1.6mm; padding: .4mm 0 .8mm; overflow: hidden; }
.wb-afig > .no { flex: none; min-width: 8mm; white-space: nowrap; font-weight: 700; }
/* 答えの表：列の見出しを 1 文字ずつ折り返さない（はみ出すぶんは全体を縮める） */
.wb-afig table th, .wb-afig table td { white-space: nowrap; }
#wbRoot .m .arcs::before { top: -.44em; }
.wb-afig > .fw { flex: 1; min-width: 0; overflow: hidden; }
.wb-afig .fig { float: none !important; display: inline-block; margin: 0 !important; }
.wb-ans-h { display: flex; align-items: center; gap: 4mm; border-bottom: 2px solid #111; padding-bottom: 1.4mm; margin-bottom: 2mm; }
.wb-ans-h .t { font-size: 1.7em; font-weight: 800; letter-spacing: .1em; }
.wb-ans-h .u { font-size: 1.05em; }
.wb-ans-h .n { margin-left: auto; font-size: .86em; color: #333; }

/* ---- ページの下 ---- */
#wbRoot .page .pfoot { display: flex; justify-content: center; align-items: baseline; font-size: 9pt; color: #333; }
#wbRoot .page .pfoot .rt { position: absolute; left: var(--ps, 15mm); font-size: 7.5pt; color: #777; }
#wbRoot .page .pfoot .rs { position: absolute; right: var(--ps, 15mm); font-size: 7.5pt; color: #777; }
#wbRoot .page .pfoot b { font-weight: 700; }
`;

  /* ---------- 乱数（同じ --seed なら，いつも同じ問題になる） ---------- */
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const seeded = (seed, fn) => { const orig = Math.random; Math.random = mulberry(seed); try { return fn(); } finally { Math.random = orig; } };
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

  /* ---------- アプリの関数を差しかえる（ctx に wbHeader・wbGroups があるときだけ，それを使う） ---------- */
  const origHeader = window.headerEl, origGroups = window.buildGroups, origFit = window.fitWide;
  window.headerEl = (ctx) => (ctx.wbHeader ? ctx.wbHeader() : origHeader(ctx));
  window.buildGroups = (ctx) => (ctx.wbGroups ? ctx.wbGroups : origGroups(ctx));
  /* 長い式の折り返し場所をつくる：before の前と after の後ろだけで改行できるようにする */
  const cut = (box, before, after) => {
    const parts = [[]];
    [...box.childNodes].forEach((n) => {
      const cl = n.classList;
      if (cl && before.some((c) => cl.contains(c)) && parts[parts.length - 1].length) parts.push([]);
      parts[parts.length - 1].push(n);
      if (cl && after.some((c) => cl.contains(c))) parts.push([]);
    });
    const list = parts.filter((x) => x.length);
    if (list.length < 2) return;
    list.forEach((x, i) => { const s = document.createElement('span'); s.style.whiteSpace = 'nowrap'; s.append(...x); if (i) box.appendChild(document.createElement('wbr')); box.appendChild(s); });
  };
  window.fitWide = (group) => {
    origFit(group);
    group.forEach((e) => {
      if (!e.querySelectorAll) return;
      /* 解説の長い式：小さく縮めると読めないので，＝の前で折り返す */
      e.querySelectorAll('.expl .el').forEach((q) => {
        if (parseFloat(q.style.zoom || '1') >= 0.8) return;
        q.style.zoom = '';
        q.querySelectorAll('.m').forEach((m) => { cut(m, ['rel'], ['pu']); m.style.whiteSpace = 'normal'; m.style.lineHeight = '1.6'; });
        if (q.scrollWidth > q.clientWidth + 1) {
          [...q.querySelectorAll('.m > span')].filter((c) => c.style.whiteSpace === 'nowrap' && c.offsetWidth > q.clientWidth).forEach((c) => { c.style.whiteSpace = 'normal'; [...c.childNodes].length && cut(c, ['op'], []); });
        }
        if (q.scrollWidth > q.clientWidth + 1) q.style.zoom = Math.max(0.55, q.clientWidth / q.scrollWidth).toFixed(3);
      });
      /* 答えの一覧の長い式：段からはみ出して切れないように折り返す */
      e.querySelectorAll('.lit').forEach((q) => {
        const row = q.parentElement;
        if (!row || q.offsetWidth <= row.clientWidth + 1) return;
        q.style.maxWidth = '100%';
        q.querySelectorAll('.m').forEach((m) => { cut(m, ['rel'], ['pu']); m.style.whiteSpace = 'normal'; });
        if (q.scrollWidth > q.clientWidth + 1) [...q.querySelectorAll('.m > span')].filter((c) => c.offsetWidth > q.clientWidth).forEach((c) => { c.style.whiteSpace = 'normal'; cut(c, ['op'], []); });
      });
      /* 答えの図・要点の図・例題の式：段の幅より広いときは縮める */
      e.querySelectorAll('.wb-afig .fw').forEach((w) => { const f = w.firstElementChild; if (!f) return; f.style.zoom = ''; const tb = f.querySelector('table'), need = Math.max(f.offsetWidth, f.scrollWidth, tb ? tb.offsetWidth + 3 : 0), avail = w.clientWidth; const z = Math.min(0.8, avail / Math.max(1, need)); f.style.zoom = z.toFixed(3); const got = f.getBoundingClientRect().width; /* 縮めても線は 1px より細くならないので，もう一度合わせる */ if (got > avail) f.style.zoom = (z * (avail - 2) / got).toFixed(3); });
      e.querySelectorAll('.wb-pt-ex .tx > div, .wb-ex-t, .wb-ah .t').forEach((q) => { q.style.zoom = ''; if (q.scrollWidth > q.clientWidth + 1) q.style.zoom = Math.max(0.6, q.clientWidth / q.scrollWidth).toFixed(3); });
    });
  };

  let root = null;
  const ensureRoot = () => {
    if (!document.getElementById('wbStyle')) { const st = document.createElement('style'); st.id = 'wbStyle'; st.textContent = CSS; document.head.appendChild(st); }
    root = document.getElementById('wbRoot');
    if (!root) { root = el('div'); root.id = 'wbRoot'; document.body.appendChild(root); }
    root.innerHTML = '';
    return root;
  };

  const meter = (ls) => `<span class="wb-lv">${[1, 2, 3, 4].map((l) => `<i${ls.includes(l) ? ' class="on"' : ''}>${LVN[l]}</i>`).join('')}</span>`;
  /* 《 》でかこんだ言葉を太字に */
  const rich = (s) => String(s).split(/《|》/).map((seg, i) => (i % 2 ? `<b class="kw">${renderText(seg)}</b>` : renderText(seg))).join('');
  const itemCount = (doc) => doc.blocks.reduce((t, b) => t + b.items.length, 0);

  /* ---------- 1 枚ぶんの情報 ---------- */
  const orderOf = (p) => { const m = p.id.match(/_([0-9]+|x)$/); return m ? (m[1] === 'x' ? 99 : Number(m[1])) : 50; };
  /* プリントの名前「小単元 ①　内容（基本）」から，内容のところを取り出す */
  const topicOf = (p) => {
    const s = String(p.name), i = s.indexOf('　');
    let t = (i >= 0 ? s.slice(i + 1) : '').replace(/（[^）]*）\s*$/, '').trim();
    if (t === '応用・入試') t = '応用・入試問題';
    return t;
  };
  /* そのプリントのレベル（名前の（基本）（標準）…。無ければ，中の問題のレベルから） */
  const levelsOf = (p, doc, isFinal) => {
    let key = '';
    if (/_x$/.test(p.id)) key = '応用・入試'; else { const m = String(p.name).match(/（([^）]+)）\s*$/); if (m) key = m[1]; }
    let ls = key ? key.split('・').map((s) => LVKEY[s]) : [];
    if (ls.length && ls.every(Boolean)) return ls;
    if (isFinal) return [4];
    const cnt = [0, 0, 0, 0, 0];
    doc.blocks.forEach((b) => b.items.forEach((it) => { const t = tplById((it.gen || b.gen || {}).t); cnt[it.lv || (t && t.level) || 0]++; }));
    const tot = cnt[1] + cnt[2] + cnt[3] + cnt[4];
    ls = [1, 2, 3, 4].filter((l) => tot && cnt[l] / tot >= 0.25);
    return ls.length ? ls : [2];
  };
  /* 同じ問題かどうかは，文と図の両方で比べる（「∠x を求めなさい」のように文が同じでも，図がちがえば別の問題） */
  const keyOf = (it, b) => (b && b.gen ? b.instr + '|' : '') + it.q + (it.fig ? '|' + JSON.stringify(it.fig) : '');
  const keysOf = (doc) => { const ks = []; doc.blocks.forEach((b) => b.items.forEach((it) => ks.push(keyOf(it, b)))); return ks; };

  /* ---------- 上部 ---------- */
  /* 小単元のページの上部（tag：「要点のまとめ」「練習問題」など） */
  const secHeader = (sec, tag) => () => {
    const d = el('div', 'wbh');
    d.innerHTML = `<div class="wbh-top"><div class="wbh-no${sec.final ? ' txt' : ''}">${esc(sec.badge)}</div><div class="wbh-main"><span class="wbh-sec">${esc(sec.name)}</span></div><span class="wbh-tag">${esc(tag)}</span></div>`;
    return d;
  };
  /* レベルごとの帯：［基礎 標準 応用 入試］内容　　月 日｜できた数 ／ n 問 */
  const levelBar = (sh, top) => {
    const d = el('div', 'wb-bar' + (top ? ' top' : ''));
    d.innerHTML = `${meter(sh.lv)}<span class="t">${esc(sh.label)}</span>` +
      `<span class="r"><span class="bk"></span>月<span class="bk"></span>日<span class="sep"></span><span class="bk w"></span>／ ${itemCount(sh.doc)} 問</span>`;
    return d;
  };
  /* 2 段組みのプリントは，1 段に流しこめるように「1 行に 2 問」の形になおす */
  const oneCol = (doc) => {
    doc.paper = 'A4'; doc.orient = 'p';
    if (doc.cols >= 2) { const c = doc.cols; doc.cols = 1; doc.blocks.forEach((b) => { b.grid = Math.max(b.grid || 1, c); }); }
    return doc;
  };

  /* ---------- 要点のまとめ ---------- */
  const pointEl = (p, i) => {
    const d = el('div', 'wb-pt');
    const fig = p.fig ? `<div class="wb-pt-fig">${figHTML(Object.assign({}, p.fig, { al: 'c' }), false)}</div>` : '';
    const ex = (p.ex || []).length ? `<div class="wb-pt-ex"><b class="tk">例</b><div class="tx">${p.ex.map((l) => `<div>${rich(l)}</div>`).join('')}</div></div>` : '';
    d.innerHTML = `<div class="wb-pt-h"><i>${i + 1}</i><span>${rich(p.h)}</span></div><div class="wb-pt-b">${(p.t || []).map((l) => `<div class="l">${rich(l)}</div>`).join('')}${fig}${ex}</div>`;
    return d;
  };
  const exEl = (x, n) => {
    const d = el('div', 'wb-ex');
    const ih = instrHead(x.t.instr || '');
    const instr = !ih || /^次の問いに答えなさい/.test(ih) ? '' : splitTip(x.t.instr).head;
    const al = figAl(x.it.fig);
    const figH = x.it.fig ? figHTML(Object.assign({}, x.it.fig, { al }), true) : '';
    d.innerHTML = (isFloat(al) ? figH : '') + `<div class="wb-ex-q"><span class="wb-ex-no">例題 ${n}</span><div class="wb-ex-t">${instr ? `<span class="wb-ex-i">${renderText(instr)}</span>` : ''}${renderText(x.it.q)}</div></div>` +
      (!isFloat(al) ? figH : '') + explHTML(x.it, true);
    return d;
  };
  /* 例題：その小単元の，解説のある基本〜標準の問題から（基本を先に・同じ問題の型は 1 回） */
  const pickExamples = (unit, subId, seed, max) => {
    const ts = TPL.filter((t) => t.unit === unit && t.sub === subId && t.kind !== 'block' && t.level <= 2 && !/^【追加】/.test(t.name || ''));
    const pool = ts.filter((t) => t.level === 1).concat(ts.filter((t) => t.level === 2));
    const out = [];
    for (const t of pool) {
      if (out.length >= max) break;
      let it = null;
      try { it = genItem(t, (seed + hash(t.id)) % 2147483646 + 1); } catch (e) { it = null; }
      if (it && it.e) out.push({ t, it });
    }
    return out;
  };
  const youtenPage = (wb, sec, pts, exs) => {
    const doc = newDoc('print');
    const groups = (k) => {
      const g = pts.map((p, i) => [pointEl(p, i)]);
      if (k > 0) {
        const h = el('div', 'wb-exh'); h.innerHTML = '例題<small>解き方を確かめてから，次のページの問題に進もう。</small>';
        g.push([h, exEl(exs[0], 1)]);
        exs.slice(1, k).forEach((x, i) => g.push([exEl(x, i + 2)]));
      }
      return g;
    };
    for (let k = exs.length; k >= 0; k--) {
      const before = root.children.length;
      const n = renderPages(root, Object.assign(viewCtx(doc, 'q', false), { wbHeader: secHeader(sec, '要点のまとめ'), wbGroups: groups(k) }), true);
      if (n === 1 || k === 0) return { pages: n, examples: exs.slice(0, k) };
      while (root.children.length > before) root.removeChild(root.lastChild);
    }
    return { pages: 0, examples: [] };
  };

  /* ---------- 表紙・もくじ ---------- */
  const blankPage = (cls) => {
    const doc = newDoc('print');
    const pg = el('div', 'page' + (cls ? ' ' + cls : ''));
    pg.setAttribute('style', pageVars(doc));
    const ft = el('div', 'pfoot'); pg.appendChild(ft);
    return pg;
  };
  const coverPage = (wb) => {
    const pg = blankPage('wb-cover-pg');
    const d = el('div', 'wb-cover');
    const lvNote = [
      '教科書の例や問いのレベル。まず，ここを確実にできるようにする。',
      '教科書の章末問題や，定期テストによく出るレベル。',
      '考えて解く問題。定期テストの後半や，実力テストのレベル。',
      '高校入試に出るレベル。時間をかけて，じっくり挑戦する。',
    ];
    const how = [
      '小単元のはじめの「要点のまとめ」で大事なことを確かめ，例題で解き方を見る。',
      '<b style="all:unset;font-weight:800">基礎 → 標準 → 応用</b> の順に取り組む。1 ページは 15〜20 分がめやす。',
      '答え合わせをして，学習日と できた数 を書く（もくじの表にも記録する）。',
      'まちがえた問題は「解答・解説」を読んで，もう一度解く。',
      '最後に「入試レベルに挑戦」。じっくり考えよう。',
    ];
    d.innerHTML = `<div class="wb-cv-g">${esc(wb.gfull)}　数学</div>` +
      `<div class="wb-cv-t"><div class="s">数学ワーク</div><div class="u">${esc(wb.u.name)}</div></div>` +
      `<div class="wb-cv-lv">${meter([1, 2, 3, 4])}<span class="ar">4 つのレベルで，基礎から入試まで</span></div>` +
      `<table class="wb-cv-lvt">${lvNote.map((t, i) => `<tr><td><span class="wb-lv"><i class="on">${LVN[i + 1]}</i></span></td><td>${t}</td></tr>`).join('')}</table>` +
      `<div class="wb-cv-how"><h3>このワークの使い方</h3>${how.map((s, i) => `<div class="r"><b>${i + 1}</b><span>${s}</span></div>`).join('')}</div>` +
      '<div class="wb-cv-name"><span><u></u>年</span><span><u></u>組</span><span><u></u>番</span><span>名前<u class="nm"></u></span></div>';
    pg.insertBefore(d, pg.firstChild);
    return pg;
  };
  const tocPage = (wb) => {
    const pg = blankPage('wb-toc-pg');
    const d = el('div', 'wb-toc');
    const rows = [];
    wb.secs.forEach((sec) => {
      rows.push(`<tr class="sec"><td colspan="2"><span class="n${sec.final ? ' txt' : ''}">${esc(sec.badge)}</span>${esc(sec.name)}</td><td class="pg">${sec.ypage || ''}</td><td class="dt" colspan="2" style="text-align:left;color:#333;font-weight:400">${sec.ypage ? '要点のまとめ・例題' : ''}</td></tr>`);
      sec.sheets.forEach((sh) => rows.push(`<tr><td class="tp">${esc(sh.label)}</td><td class="lv">${meter(sh.lv)}</td><td class="pg">${sh.page}</td><td class="dt">　　／　　</td><td class="sc">／ ${itemCount(sh.doc)}</td></tr>`));
    });
    d.innerHTML = `<h2>もくじ<small>学習した日と，できた数を書いていこう。</small></h2>` +
      `<table><thead><tr><th>内容</th><th>レベル</th><th>ページ</th><th>学習日</th><th>できた数</th></tr></thead><tbody>${rows.join('')}</tbody></table>` +
      '<div class="note">※ 解答・解説は別冊。ページの番号は，このワークの下に書いてある番号です。</div>';
    pg.insertBefore(d, pg.firstChild);
    return pg;
  };

  /* ---------- 問題編を組み立てる ---------- */
  let WBS = null;
  function build(unit, baseSeed) {
    ensureRoot();
    const u = UNITS.find((x) => x.id === unit);
    if (!u) throw new Error('単元がない：' + unit);
    const youten = (window.WB_YOUTEN || {})[unit] || {};
    const subs = (SUBUNITS[unit] || []).filter((s) => s.id !== 'etc' && s.id !== 'nyushi');
    const ps = PRESETS.filter((p) => p.unit === unit && p.kind === 'print');
    const known = new Set(subs.map((s) => s.id));
    const secs = subs.map((s) => ({ id: s.id, name: s.name, presets: ps.filter((p) => p.sub === s.id).sort((a, b) => orderOf(a) - orderOf(b)) })).filter((s) => s.presets.length);
    secs.forEach((s, i) => { s.badge = String(i + 1); });
    const fin = ps.filter((p) => !known.has(p.sub)).sort((a, b) => orderOf(a) - orderOf(b));
    if (fin.length) secs.push({ id: 'final', name: '入試レベルに挑戦', badge: '章末', final: true, presets: fin });
    const wb = { unit, u, gname: u.g ? `中${u.g}` : '補習', gfull: u.g ? `中学 ${u.g} 年` : '補習', secs, seed: baseSeed, warn: [] };

    root.appendChild(coverPage(wb));
    const tocAt = root.children.length;              /* もくじは，ページ番号が決まってから，ここに入れる */
    const pageNo = () => root.children.length + 1;   /* 表紙 = 番号なし，もくじ = 1，その次 = 2 … */
    const seen = new Set();
    /* 1 枚分の問題を，used と重ならないように選ぶ */
    const pickDoc = (p, used) => {
        let best = null;
        for (let k = 0; k < 40; k++) {
          const doc = seeded((baseSeed + hash(p.id) + k * 7919) % 2147483646 + 1, () => presetDoc(p));
          const ks = keysOf(doc), dup = ks.filter((x) => used.has(x)).length;
          if (!best || dup < best.dup) best = { doc, ks, dup };
          if (!dup) break;
        }
        /* 数値が変わらない問題は引き直しても重なる。ばらの小問（大問まるごとの問題ではないもの）は，重なった分を外す */
        if (best.dup) {
          best.doc.blocks.forEach((b) => { if (!b.gen && b.items.length > 1) { const rest = b.items.filter((it) => !used.has(keyOf(it, b))); if (rest.length) b.items = rest; } });
          /* 大問の小問の半分以上が重なるときは，その大問を外す（紙が空にならない範囲で） */
          const fresh = best.doc.blocks.filter((b) => b.items.filter((it) => used.has(keyOf(it, b))).length * 2 < b.items.length);
          if (fresh.length) best.doc.blocks = fresh;
          best.ks = keysOf(best.doc);
          best.dup = best.ks.filter((x) => used.has(x)).length;
        }
        return best;
    };
    /* 章末（入試レベル）の問題を先に決めておく：途中の練習問題の側が，重ならない問題を選ぶ */
    const reserved = new Map(), kept = new Set();
    secs.filter((sec) => sec.final).forEach((sec) => sec.presets.forEach((p) => { const b = pickDoc(p, kept); b.ks.forEach((x) => kept.add(x)); reserved.set(p.id, b); }));
    kept.forEach((x) => seen.add(x));

    secs.forEach((sec) => {
      /* 要点のまとめ ＋ 例題 */
      const pts = youten[sec.id];
      sec.ypage = 0;
      if (pts && pts.length) {
        const exs = pickExamples(unit, sec.id, baseSeed, 4);
        sec.ypage = pageNo();
        const r = youtenPage(wb, sec, pts, exs);
        if (r.pages !== 1) wb.warn.push(`要点「${sec.name}」が ${r.pages} ページ`);
        r.examples.forEach((x) => seen.add(keyOf(x.it)));
        sec.examples = r.examples.length;
      } else if (!sec.final) wb.warn.push(`要点が無い：${sec.id}（${sec.name}）`);
      /* 問題：同じ問題がほかのページと重ならない組を選ぶ */
      sec.sheets = sec.presets.map((p) => {
        const best = sec.final ? reserved.get(p.id) : pickDoc(p, seen);
        best.ks.forEach((x) => seen.add(x));
        const doc = oneCol(best.doc);
        const sh = { id: p.id, doc, topic: topicOf(p), lv: levelsOf(p, doc, !!sec.final), dup: best.dup };
        const m = String(p.name).match(/[①-⑳]/);
        sh.label = sec.final ? `${m ? m[0] + ' ' : ''}${sh.topic}` : (sh.topic || p.title || p.name);
        if (sh.dup) wb.warn.push(`${p.id}：ほかのページと同じ問題が ${sh.dup} 問`);
        return sh;
      });
      /* 基礎 → 標準 → 応用 … を，ページを変えずに続けて流しこむ（レベルの帯で区切る） */
      const groups = [];
      sec.sheets.forEach((sh, i) => {
        sh.bar = levelBar(sh, i === 0);
        const g = origGroups(viewCtx(sh.doc, 'q', false));
        if (g.length) g[0] = [sh.bar].concat(g[0]); else g.push([sh.bar]);
        g.forEach((x) => groups.push(x));
      });
      const before = root.children.length;
      sec.pages = renderPages(root, Object.assign(viewCtx(newDoc('print'), 'q', false), { wbHeader: secHeader(sec, sec.final ? '章末問題' : '練習問題'), wbGroups: groups }), true);
      const kids = Array.from(root.children);
      sec.sheets.forEach((sh) => { sh.page = kids.indexOf(sh.bar.closest('.page')) + 1; });   /* ＋1：あとで もくじ が前に入る */
      /* ページの下の右に，小単元の名前 */
      kids.slice(before).forEach((pg) => { pg.dataset.sec = (sec.final ? '' : sec.badge + '　') + sec.name; });
      if (sec.ypage) kids[before - 1].dataset.sec = sec.badge + '　' + sec.name;
    });

    /* もくじを入れる（表紙のすぐ後ろ） */
    const toc = tocPage(wb);
    root.insertBefore(toc, root.children[tocAt]);
    const tb = toc.querySelector('.wb-toc');
    if (tb.scrollHeight > tb.clientHeight + 1) { tb.style.zoom = Math.max(0.6, tb.clientHeight / tb.scrollHeight).toFixed(3); wb.warn.push('もくじが 1 ページに入らないので縮めた'); }

    /* ページの下：通しの番号（表紙には出さない） */
    const run = `${wb.gname} 数学ワーク　${u.name}`;
    Array.from(root.children).forEach((pg, i) => { const ft = pg.querySelector('.pfoot'); if (ft) ft.innerHTML = i === 0 ? '' : `<span class="rt">${esc(run)}</span><b>${i}</b>${pg.dataset.sec ? `<span class="rs">${esc(pg.dataset.sec)}</span>` : ''}`; });
    wb.pages = root.children.length;
    WBS = wb;
    return {
      unit, name: u.name, pages: wb.pages, warn: wb.warn,
      secs: secs.map((s) => ({ badge: s.badge, name: s.name, ypage: s.ypage, examples: s.examples || 0, pages: s.pages, sheets: s.sheets.map((x) => ({ id: x.id, page: x.page, lv: x.lv.map((l) => LVN[l]).join('・'), n: itemCount(x.doc), label: x.label })) })),
    };
  }

  /* ---------- 解答・解説（別冊） ---------- */
  function buildAnswers() {
    if (!WBS) throw new Error('先に build を呼ぶ');
    const wb = WBS;
    ensureRoot();
    const doc = newDoc('print'); doc.cols = 2; doc.size = 'S';
    const differs = (fig) => { try { return figHTML(fig, true) !== figHTML(fig, false); } catch (e) { return false; } };
    const figRow = (label, fig) => { const r = el('div', 'wb-afig'); r.innerHTML = `<span class="no">${esc(label)}</span><div class="fw">${figHTML(Object.assign({}, fig, { al: 'c' }), true)}</div>`; return r; };
    const groups = [];
    wb.secs.forEach((sec) => sec.sheets.forEach((sh, si) => {
      const pre0 = [];
      if (si === 0) { const sh0 = el('div', 'wb-as'); sh0.innerHTML = `<span class="n">${esc(sec.badge)}</span><span>${esc(sec.name)}</span>`; pre0.push(sh0); }
      const head = el('div', 'wb-ah');
      head.innerHTML = `<span class="pg">p.${sh.page}</span><span class="lvt">${sh.lv.map((l) => LVN[l]).join('・')}</span><span class="t">${esc(sh.label)}</span>`;
      /* 答えの一覧（通しの番号 ①②… のプリントは，大問の番号を出さない） */
      const lg = origGroups(viewCtx(sh.doc, 'l', false));
      if (sh.doc.numStyle === 'flat') lg.forEach((g) => g.forEach((r) => r.classList.add('wb-flat')));
      const lab = el('div', 'wb-al'); lab.textContent = '答え';
      groups.push(pre0.concat([head, lab], lg.shift() || []));
      lg.forEach((g) => groups.push(g));
      /* 解説（答えを図にかく問題は，答えの図も） */
      const eg = origGroups(viewCtx(sh.doc, 'e', false)), nums = numbering(sh.doc);
      const lab2 = el('div', 'wb-al'); lab2.textContent = '解説';
      let k = 0, first = true;
      sh.doc.blocks.forEach((b, bi) => {
        /* 大問の図の見出し：通しの番号のプリントは問題に大問の番号がないので，小問の番号の範囲（⑧〜⑩）を書く */
        const ns = nums[bi] || [], bl = sh.doc.numStyle === 'flat' && ns.length ? ns[0] + (ns.length > 1 ? '〜' + ns[ns.length - 1] : '') : String(bi + 1);
        const pre = b.fig && differs(b.fig) ? [figRow(bl, b.fig)] : [];
        b.items.forEach((it, ii) => {
          let g = eg[k++] || [];
          if (ii === 0 && pre.length) g = g.concat(pre);
          if (first) { g = [lab2].concat(g); first = false; }
          groups.push(g);
          if (it.fig && differs(it.fig)) groups.push([figRow(nums[bi][ii], it.fig)]);
        });
      });
    }));
    const header = () => { const d = el('div', 'wb-ans-h'); d.innerHTML = `<span class="t">解答・解説</span><span class="u">${esc(wb.gname)} 数学ワーク　${esc(wb.u.name)}</span><span class="n">p. は，問題のページ</span>`; return d; };
    const n = renderPages(root, Object.assign(viewCtx(doc, 'q', false), { wbHeader: header, wbGroups: groups }), true);
    const run = `${wb.gname} 数学ワーク　${wb.u.name}　解答・解説`;
    Array.from(root.children).forEach((pg, i) => { const ft = pg.querySelector('.pfoot'); if (ft) ft.innerHTML = `<span class="rt">${esc(run)}</span><b>解答 ${i + 1}</b>`; });
    return { pages: n };
  }

  return { build, buildAnswers };
})();
