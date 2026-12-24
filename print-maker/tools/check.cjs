#!/usr/bin/env node
/* 自動チェック：問題テンプレートと，テンプレート（単元テスト・プリントのひな形）を調べる。
   使い方：
     node tools/check.cjs                 … ぜんぶ（追加分もふくめて）
     node tools/check.cjs --unit shiki    … その単元だけ（追加分は，名前に単元IDをふくむファイルだけを入れる）
     node tools/check.cjs --seeds 300     … 1つの問題を何通り作って調べるか（はじめは 200）
     node tools/check.cjs --base          … もとからある問題もきびしく調べる（はじめは追加分だけきびしく）
     node tools/check.cjs --release       … 公開用（src/release.json の単元だけ）の中身を調べる
     node tools/check.cjs --json out.json … 結果をファイルにも出す
   終了コード：まちがい（ERROR）があれば 1。注意（WARN）だけなら 0。 */
const fs = require('fs');
const { openApp, args, unitId } = require('./lib.cjs');

/* ブラウザの中で動く本体 */
function inPage(opt) {
  const R = { errors: [], warns: [], info: {}, tpl: {}, presets: {} };
  const err = (where, msg) => R.errors.push(`${where}：${msg}`);
  const warn = (where, msg) => R.warns.push(`${where}：${msg}`);
  const BAD = /NaN|undefined|Infinity|\[object |(^|[^a-z])null([^a-z]|$)/;
  const dollarsOdd = (s) => { let n = 0; for (let i = 0; i < s.length; i++) if (s[i] === '$' && s[i - 1] !== '\\') n++; return n % 2 === 1; };
  /* $…$ の外の部分だけを取り出す（数式の書き方が，数式の外にもれていないかを見る） */
  const outside = (s) => String(s).replace(/\\\$/g, '').split('$').filter((_, i) => i % 2 === 0).join(' ');
  const isNew = (x) => (x.file || '').indexOf('tpl_x/') === 0 || (x.file || '').indexOf('presets/') === 0;
  const inScope = (unit) => !opt.unit || unit === opt.unit;

  /* ---- 測る場所（画面の外に，A4 1段の用紙を置く） ---- */
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-12000px;top:0;visibility:hidden';
  document.body.appendChild(host);
  const baseDoc = () => Object.assign(newDoc('test'), { paper: 'A4', orient: 'p', cols: 1 });
  function measureBlock(blk, cols) {
    const d = Object.assign(baseDoc(), { blocks: [blk], cols: cols || 1 });
    host.innerHTML = '';
    const n = renderPages(host, { doc: d, view: 'q', ans: false, ui: false }, false);
    const pg = host.querySelector('.page'), col = pg.querySelector('.col');
    const cr = col.getBoundingClientRect();
    let wide = 0, minZoom = 1;
    col.querySelectorAll('*').forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width && r.right > cr.right + 3) wide = Math.max(wide, Math.round(r.right - cr.right));
      const z = parseFloat(e.style && e.style.zoom); if (z && z < minZoom) minZoom = z;
    });
    const over = Array.from(host.querySelectorAll('.col')).some((c) => c.scrollHeight > c.clientHeight + 1);
    host.innerHTML = '';
    return { pages: n, wide, minZoom, over };
  }

  /* ---- 1. 問題テンプレート ---- */
  const ids = new Map();
  TPL.forEach((t) => { ids.set(t.id, (ids.get(t.id) || 0) + 1); });
  ids.forEach((n, id) => { if (n > 1) err(id, `同じIDの問題が ${n} 個ある`); });
  const cnt = { total: 0, fresh: 0 };
  TPL.forEach((t) => {
    if (!inScope(t.unit)) return;
    const fresh = isNew(t), strict = fresh || opt.base, W = t.id;
    cnt.total++; if (fresh) cnt.fresh++;
    if (!UNITS.some((u) => u.id === t.unit)) err(W, `単元 ${t.unit} がない`);
    if (![1, 2, 3, 4].includes(t.level)) err(W, 'level は 1〜4');
    if (!t.name) err(W, 'name がない');
    if (t.kind !== 'block' && typeof t.instr !== 'string') err(W, 'instr（指示文）がない');
    if (!(SUBUNITS[t.unit] || []).some((s) => s.id === t.sub)) (strict ? err : warn)(W, `sub「${t.sub}」は，単元 ${t.unit} の小単元にない`);
    if (fresh && !t.kw) warn(W, 'kw（さがすときの言葉）がない');
    if (fresh && !/^[a-z0-9_]+$/.test(t.id)) err(W, 'id は英小文字・数字・_ だけ');
    if (fresh && t.id.indexOf(t.unit + '_') !== 0) err(W, `id は「${t.unit}_」で始める`);

    const seen = new Set(), counts = new Set();
    let nf = 0, firstErr = '', bad = '', odd = '', rerr = '', empty = '', figErr = '', ptsBad = '', raw = '', neg = '', noE = '', eBad = '';
    for (let s = 1; s <= opt.seeds; s++) {
      let o;
      try { o = t.kind === 'block' ? genBlock(t, s * 7919 + 11) : genItem(t, s * 7919 + 11); }
      catch (e) { nf++; if (!firstErr) firstErr = String((e && e.message) || e).slice(0, 140); continue; }
      const items = t.kind === 'block' ? o.items : [o];
      const texts = (t.kind === 'block' ? [o.instr] : []).concat(...items.map((i) => [i.q, i.a]));
      const sig = JSON.stringify([texts, t.kind === 'block' ? o.fig : null, items.map((i) => i.fig)]);
      seen.add(sig); counts.add(items.length);
      texts.forEach((x) => {
        if (typeof x !== 'string') { if (!bad) bad = '文字列でないものがある'; return; }
        if (!bad && BAD.test(x)) bad = (x.match(/.{0,40}(NaN|undefined|Infinity|\[object |null).{0,30}/) || [x.slice(0, 60)])[0];
        if (!odd && dollarsOdd(x)) odd = x.slice(0, 70);
        if (!raw && !dollarsOdd(x)) { const o = outside(x), m = o.match(/.{0,14}(\\[a-zA-Z]+|[\^_]\{).{0,22}/); if (m) raw = m[0]; }
        if (!rerr) { const h = renderText(x); if (h.indexOf('class="err"') >= 0) rerr = (h.match(/class="err">([^<]*)</) || [0, '?'])[1] + ' … ' + x.slice(0, 50); }
      });
      /* 解説：行ごとに $ がつり合っているか・使えない書き方が無いか・おかしな値が無いか */
      items.forEach((i, k) => {
        if (!i.e) { if (!noE) noE = `${k + 1} 番目`; return; }
        if (eBad) return;
        String(i.e).split('\n').forEach((ln) => {
          if (eBad) return;
          if (dollarsOdd(ln)) eBad = `行の中で $ の数が合わない：${ln.slice(0, 60)}`;
          else if (BAD.test(ln)) eBad = `おかしな値：${ln.slice(0, 60)}`;
          else if (renderText(ln).indexOf('class="err"') >= 0) eBad = `数式に使えない書き方：${ln.slice(0, 60)}`;
          else { const m = outside(ln).match(/.{0,14}(\\[a-zA-Z]+|[\^_]\{).{0,22}/); if (m) eBad = `数式の書き方が $…$ の外にある：${m[0]}`; }
        });
      });
      if (t.kind === 'block' && !o.instr && !empty) empty = '大問の指示文（instr）が空';
      if (!items.length && !empty) empty = '小問が 0 個';
      items.forEach((i, k) => {
        if (!empty && !String(i.a || '').trim()) empty = `答えが空（${k + 1} 番目）`;
        if (!empty && t.kind !== 'block' && !String(i.q || '').trim()) empty = '問題文が空';
        if (!ptsBad && !(i.pts >= 1 && i.pts <= 30)) ptsBad = `配点 ${i.pts}`;
        if (!ptsBad && !(i.sp >= 0 && i.sp <= 120)) ptsBad = `余白 sp ${i.sp}`;
      });
      (t.kind === 'block' ? [o.fig] : []).concat(items.map((i) => i.fig)).forEach((f) => {
        if (!f || figErr) return;
        if (!FIG[f.t]) { figErr = `図の種類 ${f.t} がない`; return; }
        try {
          [false, true].forEach((ans) => { const r = FIG[f.t].draw(f.p || {}, ans); if (!r || (!r.html && !(r.w > 0 && r.h > 0 && isFinite(r.w) && isFinite(r.h)))) throw new Error('大きさがおかしい'); if (BAD.test(r.html || r.body || '')) throw new Error('図の中に NaN などがある'); });
        } catch (e) { figErr = `図（${f.t}）がかけない：` + String((e && e.message) || e).slice(0, 100); }
      });
    }
    if (nf) err(W, `${opt.seeds} 回のうち ${nf} 回，作るときにエラー（${firstErr}）`);
    if (bad) err(W, `文の中におかしな値：${bad}`);
    if (odd) err(W, `$ の数が合わない：${odd}`);
    if (rerr) err(W, `数式に使えない書き方：${rerr}`);
    if (raw) (strict ? err : warn)(W, `数式の書き方が $…$ の外にある：${raw}`);
    if (empty) err(W, empty);
    if (figErr) err(W, figErr);
    if (ptsBad) (strict ? err : warn)(W, ptsBad);
    if (t.kind === 'block' && counts.size > 1) (strict ? err : warn)(W, `小問の数が毎回ちがう（${[...counts].join('・')}）。テンプレートの配点が書けない`);
    /* fixed: true（数値を変えない，決まった問題。数学オリンピック風の問題など）は，通りの数を見ない */
    if (seen.size < Math.min(8, opt.seeds) && strict && !t.fixed) warn(W, `数値のちがう問題が ${seen.size} 通りしかできない`);
    /* 補習の単元（あとから作ったもの）は，どの小問にも解説 e を付ける */
    if (noE && (UNITS.find((u) => u.id === t.unit) || {}).g === 0) err(W, `解説（e）が無い小問がある：${noE}`);
    if (eBad) err(W, `解説（e）の書き方：${eBad}`);

    /* 紙面：A4 1段に入るか，はみ出さないか */
    let lay = null;
    try {
      for (let k = 0; k < 3 && nf < opt.seeds; k++) {
        const seed = 4242 + k * 977;
        let blk;
        if (t.kind === 'block') blk = genBlock(t, seed);
        else { blk = newBlock(t.instr, t.grid || 1); for (let i = 0; i < (t.grid || 1); i++) blk.items.push(genItem(t, seed + i * 17)); }
        const m = measureBlock(blk, 1);
        if (!lay || m.pages > lay.pages || m.wide > lay.wide) lay = m;
        if (m.over) lay.over = true;
        if (k === 0) { const m2 = measureBlock(blk, 2); if (m2.over) lay.over2 = true; lay.zoom2 = m2.minZoom; }
      }
    } catch (e) { err(W, '紙面に置けない：' + String((e && e.message) || e).slice(0, 100)); }
    if (lay) {
      if (lay.over) err(W, '1ページに入らない（大問が長すぎる。小問を減らすか，余白 sp・図を小さく）');
      else if (lay.pages > 1 && strict && !t.long) warn(W,`1つの大問が ${lay.pages} ページにまたがる`);
      if (lay.wide > 6) (strict ? err : warn)(W, `用紙の右に ${lay.wide}px はみ出す`);
      if (lay.minZoom < 0.72 && strict) warn(W, `横に長すぎて ${Math.round(lay.minZoom * 100)}% に縮む（式や表を短く）`);
      if (lay.over2 && strict) warn(W, '2段組にすると1ページに入らない');
    }
    R.tpl[t.id] = { unit: t.unit, level: t.level, kind: t.kind, fresh, items: [...counts][0] || 0, distinct: seen.size };
  });
  R.info.templates = cnt;

  /* ---- 2. テンプレート（ひな形） ---- */
  const pids = new Map();
  PRESETS.forEach((p) => { pids.set(p.id, (pids.get(p.id) || 0) + 1); });
  pids.forEach((n, id) => { if (n > 1) err(id, `同じIDのテンプレートが ${n} 個ある`); });
  const maxPages = { test: 4, print: 2, quiz: 1 };
  /* 補習プリント（kind: 'hoshu'）は，用紙も決まりも演習プリントと同じ */
  const pkind = (p) => (p.kind === 'hoshu' ? 'print' : p.kind);
  const tol = opt.tol;
  let pc = 0;
  PRESETS.forEach((p) => {
    if (!inScope(p.unit)) return;
    pc++;
    const W = p.id;
    if (!KINDS[pkind(p)]) { err(W, `kind「${p.kind}」は test / print / quiz / hoshu のどれかに`); return; }
    if (!UNITS.some((u) => u.id === p.unit)) err(W, `単元 ${p.unit} がない`);
    if (!p.name) err(W, 'name がない');
    if (!/^[a-z0-9_]+$/i.test(p.id)) err(W, 'id は英数字と _ だけ');
    const K = KINDS[pkind(p)];
    const lim = p.pages || maxPages[pkind(p)];
    /* ページ数が上限をこえた回（spill）は，アプリが引き直す（psMake）ので，埋まりぐあいの集計には入れない */
    let worstPages = 0, worstAns = 0, st = null, nItems = 0, minFill = 9, maxFill = 0, spill = 0, spillPages = 0;
    const tids = new Set();
    for (let k = 0; k < 10; k++) {
      const probs = [];
      let d;
      try { d = presetDoc(p, probs); } catch (e) { err(W, '作るときにエラー：' + String((e && e.message) || e).slice(0, 120)); return; }
      if (probs.length) { [...new Set(probs)].forEach((m) => err(W, m)); return; }
      Object.assign(d, { paper: p.paper || 'A4', orient: p.orient || 'p', cols: p.cols || 1 });
      st = levelStats(d); nItems = st.count;
      /* 大問まるごとの問題は，リード文もふくめて比べる（別の大問の小問が，たまたま同じ文「直線 AB の式を求めなさい。」になるのは同じ問題ではない） */
      const sigs = d.blocks.reduce((a, b) => a.concat(b.items.map((it) => (b.gen ? b.instr + '‖' : '') + itemSig(it))), []);
      if (new Set(sigs).size !== sigs.length && k === 0) warn(W, '同じ問題（数値まで同じ）が2回出ている');
      d.blocks.forEach((b) => { if (b.gen) tids.add(b.gen.t); b.items.forEach((it) => { if (it.gen) tids.add(it.gen.t); }); });
      /* 演習プリント：証明・説明（答えのらんが出ない問題）は，sp がそのまま書く場所になる。せますぎないか */
      if (pkind(p) === 'print' && k === 0) d.blocks.forEach((b) => b.items.forEach((it, i) => {
        const q = plainText(it.q || '');
        if (!figOnlyAns(it) || !/(証明|説明)しなさい。?\s*$/.test(q)) return;
        const need = /証明/.test(q) ? 34 : 20;
        if ((it.sp || 0) < need) warn(W, `${(b.gen && b.gen.t) ? b.gen.t + ' の小問 ' + (i + 1) : (it.gen && it.gen.t)}：${/証明/.test(q) ? '証明' : '説明'}を書く場所が ${it.sp || 0} mm しかない（${need} mm 以上に。大問は { block, sp: […] }）`);
      }));
      host.innerHTML = '';
      const nq = renderPages(host, { doc: d, view: 'q', ans: false, ui: false }, false);
      const overQ = Array.from(host.querySelectorAll('.col')).some((c) => c.scrollHeight > c.clientHeight + 1);
      { /* 最後のページが，どこまで埋まっているか（0〜1） */
        const pgs = host.querySelectorAll('.page'), lp = pgs[pgs.length - 1]; let f = 0;
        if (lp) lp.querySelectorAll('.col').forEach((c) => { const l = c.lastElementChild, cr = c.getBoundingClientRect(); if (l && cr.height > 0) f = Math.max(f, (l.getBoundingClientRect().bottom - cr.top) / cr.height); });
        if (nq > lim) { spill++; spillPages = Math.max(spillPages, nq); }
        else if (nq === Math.max(worstPages, nq)) { if (nq > worstPages) { minFill = f; maxFill = f; } else { minFill = Math.min(minFill, f); maxFill = Math.max(maxFill, f); } }
      }
      const na = renderPages(host, { doc: d, view: 'a', ans: true, ui: false }, false);
      host.innerHTML = '';
      if (overQ) err(W, '用紙からはみ出す問題がある');
      if (nq <= lim) worstPages = Math.max(worstPages, nq);
      worstAns = Math.max(worstAns, na);
    }
    function allItemsOf(d) { return d.blocks.reduce((a, b) => a.concat(b.items), []); }
    if (spill >= 4 || !worstPages) err(W, `A4 で ${spillPages} ページになる（${lim} ページまで。10 回中 ${spill} 回）`);
    else if (spill) warn(W, `10 回中 ${spill} 回，${spillPages} ページになる（アプリは ${lim} ページに収まるまで引き直すが，ぎりぎり。できれば少し減らす）`);
    if (K.total && st.total !== K.total) err(W, `合計が ${st.total} 点（${K.total} 点にする）`);
    if (st.pts[0] > 0 || st.n[0] > 0) err(W, '難しさのわからない問題が入っている');
    if (p.kind === 'test') {
      const mix = p.mix || [TEST_MIX[1], TEST_MIX[2], TEST_MIX[3], TEST_MIX[4]];
      [1, 2, 3, 4].forEach((l) => { if (Math.abs(st.pts[l] - mix[l - 1]) > tol) err(W, `${LVNAME[l]}が ${st.pts[l]} 点（めやす ${mix[l - 1]} 点・±${tol} まで）`); });
      if (nItems < 14 || nItems > 34) warn(W, `小問が ${nItems} 個（50分のテストは 16〜30 個ぐらい）`);
    }
    if (pkind(p) === 'print') {
      if (p.sub !== undefined && !(SUBUNITS[p.unit] || []).some((s) => s.id === p.sub)) err(W, `小単元 ${p.sub} が，単元 ${p.unit} にない（tpl_sub.js の ID を書く）`);
      if (nItems < 4 && !p.few) warn(W, `問題が ${nItems} 個だけ`);
      if (nItems > 24) warn(W, `問題が ${nItems} 個（多すぎる。2 枚に分ける）`);
      if (worstPages >= 2 && minFill < 0.3) warn(W, `最後のページが ${Math.round(minFill * 100)}% しか埋まらないことがある（1 ページに収めるか，問題を足す）`);
      if (worstPages === 1 && maxFill < 0.6) warn(W, `1 ページの ${Math.round(maxFill * 100)}% までしか埋まらない（問題を足すか，書く場所 sp を広げる）`);
      /* 見出し（instr）を書きかえたために，問題の側の指示文にあった「問いの文」や条件が消えていないか */
      const asks = (x) => /(なさい|ですか|ますか|でしょうか|か。|か[\s　]*$|何[^。]*か)/.test(x);
      const nrm = (x) => String(x || '').replace(/\$/g, '').replace(/\\pi/g, 'π').replace(/ただし，/g, '').replace(/\s+/g, '');
      (p.blocks || []).forEach((spec, si) => {
        if (spec.block || spec.instr === undefined) return;
        const seenT = new Set();
        (spec.items || []).forEach((e) => {
          const t = tplById(typeof e === 'string' ? e : e[0]);
          if (!t || t.kind === 'block' || t.instr === spec.instr || seenT.has(t.id)) return;
          seenT.add(t.id);
          if (/^次の問いに答えなさい/.test(spec.instr)) {
            let miss = false;
            for (let q = 1; q <= 6; q++) { try { if (!asks(plainText(genItem(t, q * 977 + 5).q || ''))) miss = true; } catch (x) { /* 作れないものは上で見ている */ } }
            if (miss) err(W, `大問${si + 1}：${t.id} は，問いの文が指示文にある問題（「${t.instr}」）。見出しを「${spec.instr}」にすると問いが消える（大問を分けて，もとの指示文を使う）`);
          }
          nrm(t.instr).split('。').slice(1).filter((c) => /円周率|目もり/.test(c)).forEach((c) => {
            if (!nrm(spec.instr).includes(c)) warn(W, `大問${si + 1}：${t.id} の指示文にある条件「${c}。」が，見出しに無い`);
          });
        });
      });
    }
    const other = [...tids].map(tplById).filter((t) => t && t.unit !== p.unit && !(p.units || []).includes(t.unit));
    if (other.length && !(UNITS.find((u) => u.id === p.unit) || {}).mix) warn(W, `ほかの単元の問題が入っている：${other.map((t) => t.id).join('，')}`);
    R.presets[p.id] = { unit: p.unit, kind: p.kind, name: p.name, pages: worstPages, ansPages: worstAns, fill: [minFill, maxFill], items: nItems, total: st.total, mix: [st.pts[1], st.pts[2], st.pts[3], st.pts[4]], tpls: [...tids] };
  });
  /* 同じ単元の A・B・C が，応用・入試で同じ問題ばかりになっていないか */
  const byUnit = {};
  Object.keys(R.presets).forEach((id) => { const p = R.presets[id]; (byUnit[p.unit + ':' + p.kind] = byUnit[p.unit + ':' + p.kind] || []).push(id); });
  Object.keys(byUnit).forEach((k) => {
    if (!/:test$/.test(k)) return;      /* 演習プリントは，同じ問題が何枚かに出てよい */
    const list = byUnit[k];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const hard = (id) => R.presets[id].tpls.filter((t) => { const x = tplById(t); return x && x.level >= 3; });
      const a = hard(list[i]), b = new Set(hard(list[j]));
      const same = a.filter((t) => b.has(t)).length;
      if (a.length && same / a.length > 0.5) warn(list[i], `${list[j]} と，応用・入試の問題が ${same}/${a.length} 個 同じ（種類を変える）`);
    }
  });
  R.info.presets = pc;

  /* ---- 3. 単元ごとの数（追加の目安に） ---- */
  const table = {};
  TPL.forEach((t) => { if (!inScope(t.unit)) return; const u = (table[t.unit] = table[t.unit] || { 1: 0, 2: 0, 3: 0, 4: 0, block: 0, fresh: 0 }); u[t.level]++; if (t.kind === 'block') u.block++; if (isNew(t)) u.fresh++; });
  R.info.byUnit = table;
  host.remove();
  return R;
}

(async () => {
  const a = args(process.argv);
  const opt = { unit: unitId(a.unit), part: a.unit || '', seeds: Number(a.seeds) || 200, base: !!a.base, tol: a.tol !== undefined ? Number(a.tol) : 3 };
  const app = await openApp({ unit: opt.part, release: !!a.release });
  let R;
  try { R = await app.page.evaluate(inPage, opt); }
  catch (e) { console.error('チェックが止まった：', e.message); await app.close(); process.exit(2); }
  /* 読みこみ時のエラー・警告（追加したファイルの書きまちがいは，ここに出る） */
  const loadErr = app.errors.filter((m) => !/^warning: 小単元が未設定|^warning: 未定義のテンプレートID/.test(m));
  loadErr.forEach((m) => R.errors.unshift('読みこみ：' + m));
  await app.close();

  const u = R.info.byUnit;
  console.log(`\n■ 調べた範囲：${opt.part || 'ぜんぶ'}　問題 ${R.info.templates.total} 個（うち追加 ${R.info.templates.fresh}）・テンプレート ${R.info.presets} 個・1問あたり ${opt.seeds} 通り`);
  console.log('■ 単元ごとの問題数（基本／標準／応用／入試）');
  Object.keys(u).forEach((k) => console.log(`   ${k.padEnd(10)} ${String(u[k][1]).padStart(3)} ${String(u[k][2]).padStart(3)} ${String(u[k][3]).padStart(3)} ${String(u[k][4]).padStart(3)}   大問 ${u[k].block}・追加 ${u[k].fresh}`));
  const ps = Object.keys(R.presets);
  if (ps.length) {
    console.log('■ テンプレート（ページ数・小問・配点の内訳 基本/標準/応用/入試）');
    ps.forEach((id) => {
      const p = R.presets[id];
      if (p.kind === 'print' || p.kind === 'hoshu') console.log(`   ${id.padEnd(26)} ${p.pages}p（解答つき ${p.ansPages}p） ${String(p.items).padStart(2)}問  最後のページ ${Math.round(p.fill[0] * 100)}〜${Math.round(p.fill[1] * 100)}%`);
      else console.log(`   ${id.padEnd(22)} ${p.pages}p（解答つき ${p.ansPages}p） ${String(p.items).padStart(2)}問 ${p.total}点  ${p.mix.join('/')}`);
    });
  }
  if (R.warns.length) { console.log(`\n■ 注意（WARN）${R.warns.length} 件`); R.warns.forEach((m) => console.log('   ⚠ ' + m)); }
  if (R.errors.length) { console.log(`\n■ まちがい（ERROR）${R.errors.length} 件`); R.errors.forEach((m) => console.log('   ✗ ' + m)); }
  console.log(R.errors.length ? `\n結果：✗ まちがい ${R.errors.length} 件（直してから，もう一度）` : `\n結果：✓ まちがいなし${R.warns.length ? '（注意 ' + R.warns.length + ' 件）' : ''}`);
  if (a.json) fs.writeFileSync(a.json, JSON.stringify(R, null, 1));
  process.exit(R.errors.length ? 1 : 0);
})();
