/* ================================================================
   preset_base.js — テンプレート（単元テスト・演習プリントのひな形）と，問題の差し替え
   ・PRESET({...}) で登録する（src/presets/*.js）。一覧から選ぶと，その形のプリントができ，あとは自由に直せる。
   ・難しさ（基本・標準・応用・入試）ごとの配点の内訳を数える。
   ・問題を，同じ単元・同じ難しさの別の問題に差し替える。
   ================================================================ */
'use strict';

/* ---------- 登録 ----------
   PRESET({
     id: 'test_shiki_A',            一意の名前
     kind: 'test',                  'test'（単元テスト）| 'print'（演習プリント）| 'quiz'（小テスト）
     unit: 'shiki',                 単元ID（一覧の分類）
     name: '式の計算　単元テスト A',   一覧に出る名前
     title: '式の計算　単元テスト',    用紙のタイトル（省くと name）
     memo: '計算を中心に…',           一覧に出るひとこと（ねらい・特徴）
     time / paper / orient / cols   省略可（省くと種類ごとの決まり）
     blocks: [                      1つの要素が大問1つ
       { items: [['tplId', 配点], ['tplId', 配点, { lv, sp }], …], instr, grid },   小問を並べた大問
       { block: 'tplId', pts: [3, 3, 4], lvs: [2, 3, 3] },                         大問まるごとの問題（kind:'block'）
     ],
   }); */
const PRESETS = [];
function PRESET(o) { o.order = PRESETS.length; o.file = srcFile(); PRESETS.push(o); return o; }
const presetById = (id) => PRESETS.find((p) => p.id === id) || null;
const PRESET_KIND = { test: '単元テスト', print: '演習プリント', quiz: '小テスト' };
/* 単元テストの配点の目安（基本・標準・応用・入試） */
const TEST_MIX = { 1: 40, 2: 30, 3: 25, 4: 5 };

/* 合計 total を重み w の比で整数に分ける（1つは最低 1） */
function splitPts(total, w) {
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const out = w.map((x) => Math.max(1, Math.round((x * total) / sum)));
  let diff = total - out.reduce((a, b) => a + b, 0), k = 0;
  const order = w.map((_, i) => i).sort((a, b) => w[b] - w[a]);
  while (diff !== 0 && k < 2000) { const ix = order[k % order.length]; if (diff > 0) { out[ix]++; diff--; } else if (out[ix] > 1) { out[ix]--; diff++; } k++; }
  return out;
}

/* テンプレートから書類を作る。problems に，見つからない問題IDなどの不具合を入れて返す */
function presetDoc(p, problems) {
  problems = problems || [];
  const d = newDoc(KINDS[p.kind] ? p.kind : 'print');
  d.title = p.title || p.name || ''; d.tAuto = false;
  if (typeof p.time === 'string') d.time = p.time;
  if (PAPERS[p.paper]) d.paper = p.paper;
  if (p.orient === 'l') d.orient = 'l';
  if (p.cols === 2 || p.cols === 3) d.cols = p.cols;
  const used = new Set();
  (p.blocks || []).forEach((spec, si) => {
    if (spec.block) {
      const t = tplById(spec.block);
      if (!t) { problems.push(`大問${si + 1}：問題 ${spec.block} がない`); return; }
      if (t.kind !== 'block') { problems.push(`大問${si + 1}：${spec.block} は大問まるごとの問題ではない（items に書く）`); return; }
      let b = null;
      for (let k = 0; k < 10; k++) { b = genBlock(t, newSeed()); if (!used.has(b.instr + '|' + b.items[0].q)) break; }
      used.add(b.instr + '|' + b.items[0].q);
      if (Array.isArray(spec.pts)) {
        if (spec.pts.length !== b.items.length) problems.push(`大問${si + 1}：${spec.block} の小問は ${b.items.length} 個だが，配点が ${spec.pts.length} 個`);
        const tot = spec.pts.reduce((a, c) => a + c, 0);
        const ps = spec.pts.length === b.items.length ? spec.pts : splitPts(tot, b.items.map((x) => x.pts || 1));
        b.items.forEach((it, i) => { it.pts = ps[i]; });
      } else if (typeof spec.pts === 'number') {
        const ps = splitPts(spec.pts, b.items.map((x) => x.pts || 1));
        b.items.forEach((it, i) => { it.pts = ps[i]; });
      }
      if (Array.isArray(spec.lvs)) b.items.forEach((it, i) => { if (spec.lvs[i] >= 1 && spec.lvs[i] <= 4) it.lv = spec.lvs[i]; });
      d.blocks.push(b);
      return;
    }
    const list = spec.items || [];
    const first = list.length ? tplById(list[0][0]) : null;
    const b = newBlock(spec.instr !== undefined ? spec.instr : (first ? first.instr : ''), spec.grid || (first && first.grid) || 1);
    list.forEach(([tid, pts, o]) => {
      const t = tplById(tid);
      if (!t) { problems.push(`大問${si + 1}：問題 ${tid} がない`); return; }
      if (t.kind === 'block') { problems.push(`大問${si + 1}：${tid} は大問まるごとの問題（{ block: '${tid}' } と書く）`); return; }
      if (spec.instr === undefined && first && t.instr !== first.instr) problems.push(`大問${si + 1}：${tid} の指示文が，先頭の問題とちがう（instr を書くか，大問を分ける）`);
      const it = makeUnique(t, used);
      if (typeof pts === 'number') it.pts = pts;
      if (o && o.lv >= 1 && o.lv <= 4) it.lv = o.lv;
      if (o && typeof o.sp === 'number') it.sp = o.sp;
      b.items.push(it);
    });
    if (b.items.length) d.blocks.push(b);
  });
  return d;
}

/* ---------- 難しさの内訳 ---------- */
/* その小問の難しさ：1 基本・2 標準・3 応用・4 入試・0 わからない（手で作った問題） */
function itemLevel(it, b) {
  if (it.lv >= 1 && it.lv <= 4) return it.lv;
  const t = it.gen ? tplById(it.gen.t) : (b && b.gen ? tplById(b.gen.t) : null);
  return t ? t.level : 0;
}
/* { pts: {0..4}, n: {0..4}, total, count } */
function levelStats(doc) {
  const pts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 }, n = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
  let total = 0, count = 0;
  (doc || S.doc).blocks.forEach((b) => b.items.forEach((it) => { const l = itemLevel(it, b); pts[l] += it.pts || 0; n[l]++; total += it.pts || 0; count++; }));
  return { pts, n, total, count };
}
/* 内訳の帯（配点があれば配点の割合，なければ問題数の割合） */
function levelBarHTML(st, o) {
  o = o || {};
  const by = st.total > 0 ? st.pts : st.n, sum = st.total > 0 ? st.total : st.count;
  if (!sum) return '';
  const unit = st.total > 0 ? '点' : '問';
  const seg = [1, 2, 3, 4, 0].filter((l) => by[l] > 0);
  const bar = seg.map((l) => `<i class="lvb${l}" style="flex:${by[l]}" title="${l ? LVNAME[l] : 'その他'} ${by[l]}${unit}"></i>`).join('');
  const leg = seg.map((l) => `<span><i class="lvb${l}"></i>${l ? LVNAME[l] : 'その他'} <b>${by[l]}</b>${o.short ? '' : unit}${o.pct ? `<em>${Math.round((by[l] * 100) / sum)}%</em>` : ''}</span>`).join('');
  return `<div class="lvbar">${bar}</div><div class="lvleg">${leg}</div>`;
}

/* ---------- 問題の差し替え ---------- */
/* いま選んでいるものの差し替え先の候補。{ mode:'item'|'block', cur, level, list:[tpl…] } か null */
function swapInfo() {
  const s = findSel();
  if (!s) return null;
  if (S.sel.t === 'item' && !s.b.gen) {
    const cur = s.it.gen ? tplById(s.it.gen.t) : null;
    if (!cur) return { mode: 'item', cur: null, level: 0, list: [] };
    return { mode: 'item', cur, level: itemLevel(s.it, s.b), list: TPL.filter((t) => t.kind !== 'block' && t.unit === cur.unit && t.id !== cur.id) };
  }
  /* 大問まるごとの問題（その中の小問を選んでいても，大問ごと差し替える） */
  const cur = s.b.gen ? tplById(s.b.gen.t) : null;
  if (!cur) return { mode: 'block', cur: null, level: 0, list: [] };
  return { mode: 'block', cur, level: cur.level, list: TPL.filter((t) => t.kind === 'block' && t.unit === cur.unit && t.id !== cur.id) };
}
/* 小問を，別の問題（tplId）に差し替える。配点はそのまま。指示文がちがうときは大問を分ける */
function swapItem(id, tplId, seed) {
  const f = findItem(id), t = tplById(tplId);
  if (!f || !t || t.kind === 'block') return false;
  const used = usedSet(); used.delete(itemSig(f.it));
  const n = makeUnique(t, used, seed || 0);
  const it = f.it;
  it.q = n.q; it.a = n.a; it.fig = n.fig; it.gen = n.gen; it.sp = n.sp; delete it.lv;
  if (f.b.instr !== t.instr) {
    if (f.b.items.length === 1) { f.b.instr = t.instr; f.b.grid = t.grid || 1; }
    else {
      const before = f.b.items.slice(0, f.i), after = f.b.items.slice(f.i + 1);
      const mid = newBlock(t.instr, t.grid || 1); mid.items = [it];
      const out = [];
      if (before.length) { f.b.items = before; out.push(f.b); }
      out.push(mid);
      if (after.length) { const tail = before.length ? newBlock(f.b.instr, f.b.grid) : f.b; tail.items = after; if (before.length) tail.fig = null; out.push(tail); }
      S.doc.blocks.splice(f.bi, 1, ...out);
    }
  }
  S.sel = { t: 'item', id: it.id };
  autoTitle();
  return true;
}
/* 大問まるごとの問題を，別の大問（tplId）に差し替える。大問の合計点はそのまま */
function swapBlock(id, tplId, seed) {
  const b = findBlock(id), t = tplById(tplId);
  if (!b || !t || t.kind !== 'block') return false;
  const total = b.items.reduce((a, it) => a + (it.pts || 0), 0);
  const n = genBlock(t, seed || newSeed());
  if (total > 0 && n.items.length) { const ps = splitPts(Math.max(total, n.items.length), n.items.map((x) => x.pts || 1)); n.items.forEach((it, i) => { it.pts = ps[i]; }); }
  /* 新しい大問に小問ごとの難しさが書かれていなければ，前の大問の並び（やさしい→むずかしい）を位置で引きつぐ */
  const oldLv = b.items.map((it) => it.lv || 0);
  if (oldLv.some(Boolean)) n.items.forEach((it, i) => { if (it.lv) return; const j = n.items.length > 1 ? Math.round((i * (oldLv.length - 1)) / (n.items.length - 1)) : oldLv.length - 1; if (oldLv[j]) it.lv = oldLv[j]; });
  b.instr = n.instr; b.fig = n.fig; b.grid = n.grid; b.gen = n.gen; b.items = n.items;
  S.sel = { t: 'block', id: b.id };
  autoTitle();
  return true;
}
