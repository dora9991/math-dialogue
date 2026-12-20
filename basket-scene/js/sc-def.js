/* バスケ シーン — 守り方（シフト）の帯と、守り方ごとの失点
   考え方：守り方を変えたときに、① 記録の「守り」の帯（マンツー｜2-3｜1-3-1｜プレス …）を 1回押すだけ。その時刻から、次に変えるまで、その守り方。
     記録（プレー）そのものには何も書かない（記録の形は、もとの「バスケ タップ記録」と同じまま）。守り方は、時刻の印だけを試合に持つ。
     → ③ スタッツの「🛡 守り方ごと」（時間・失点・1分あたり・得点・差）、② 場面の「守り」の列（「2-3 のときの 相手の得点」）、タイムアウトの画面

   ■ 試合に保存するもの（なくてよい）
     game.defense = { marks: [{ t（その守り方にした時刻・通しの秒）, d（守り方の名前） }] }   時刻の順。続けて同じ名前は 1つにまとめる
     最初の印より前は「決めていない」。名前の並び（ボタンの順）は設定 prefs.defList（チームで決める。次の試合も同じ）
   ■ 設定：prefs.defList（名前の並び）・prefs.defCam（撮りながら記録する試合で、帯を出す。はじめはオン）・prefs.defVideo（動画を選んで記録する試合でも出す。はじめはオフ）
     印のある試合では、設定に関わらず 帯を出す（あとから直せるように）
   ■ SC.def
     core（画面なし。node のテストからも：tests/unit-def.cjs）
       clean(defense) / cleanList(list) / has(game) / at(game, t) / since(game, t) / set(game, t, d) → { t, d } | null / periodRange(game, p) / table(game, end, { period, list }) / flow(game, end)
     band(game)：① 記録の帯（sc-tap.js が置く）/ statsCard(game)：③ スタッツのカード（sc-stats.js が置く）/ jumpLost(d, title)：その守り方のときの失点を続けて見る */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const r1 = (v) => Math.round(v * 10) / 10;
  const DEFAULT = ['マンツー', '2-3', '1-3-1', 'プレス'];
  const MAXN = 10, MAXLEN = 12;
  const NEAR = 1.0;          // この秒より近い所に、もう印があれば、置きかえる（押しまちがえて、すぐ押し直したとき）
  const MIN_RATE = 60;       // 1分あたりを出すのは、その守り方の時間が これ以上のとき

  /* ================= 画面を持たない部分 ================= */
  const cleanName = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, MAXLEN);
  function cleanList(list) {
    const out = [];
    (Array.isArray(list) ? list : []).forEach((s) => { const n = cleanName(s); if (n && out.indexOf(n) < 0 && out.length < MAXN) out.push(n); });
    return out;
  }
  /* 印の並びをそろえる：時刻の順・名前のないものは捨てる・続けて同じ名前は 1つに */
  function cleanMarks(list) {
    const ms = (Array.isArray(list) ? list : []).map((m) => ({ t: m && isFinite(m.t) ? Math.max(0, r1(+m.t)) : NaN, d: cleanName(m && m.d) }))
      .filter((m) => isFinite(m.t) && m.d).sort((a, b) => a.t - b.t);
    const out = [];
    ms.forEach((m) => {
      const prev = out[out.length - 1];
      if (prev && Math.abs(prev.t - m.t) < 1e-6) { prev.d = m.d; return; }          // 同じ時刻：あとのもの
      out.push(m);
    });
    return out.filter((m, i) => i === 0 || m.d !== out[i - 1].d);
  }
  function clean(def) { const marks = cleanMarks(def && def.marks); return marks.length ? { marks } : null; }
  const marksOf = (game) => (game && game.defense && Array.isArray(game.defense.marks) ? game.defense.marks : []);
  const has = (game) => marksOf(game).length > 0;
  /* 時刻 t の守り方（決めていなければ null） */
  function at(game, t) {
    let d = null;
    for (const m of marksOf(game)) { if (m.t <= t + 0.05) d = m.d; else break; }
    return d;
  }
  /* 時刻 t の守り方に した時刻（決めていなければ null） */
  function since(game, t) {
    let s = null;
    for (const m of marksOf(game)) { if (m.t <= t + 0.05) s = m.t; else break; }
    return s;
  }
  /* 時刻 t から 守り方を d に。変わらなければ null。近い所（NEAR 秒）に印があれば、置きかえる → { t, d } */
  function set(game, t, d) {
    const name = cleanName(d);
    const tt = Math.max(0, r1(+t || 0));
    if (!game || !name) return null;
    const ms = marksOf(game).map((m) => ({ t: m.t, d: m.d }));
    const i = ms.findIndex((m) => Math.abs(m.t - tt) < NEAR);
    if (i >= 0) ms[i].d = name;
    else { if (at(game, tt) === name) return null; ms.push({ t: tt, d: name }); }
    const marks = cleanMarks(ms);
    if (JSON.stringify(marks) === JSON.stringify(marksOf(game))) return null;
    if (marks.length) game.defense = { marks }; else delete game.defense;
    return { t: i >= 0 ? ms[i].t : tt, d: name };
  }
  /* ピリオド p の時間 [start, end)（次のピリオドのはじめまで。最後のピリオドは おわりなし） */
  function periodRange(game, p) {
    const ps = (game.events || []).filter((e) => e.type === 'period').slice().sort((a, b) => a.t - b.t);
    let start = p === 1 ? 0 : null, end = Infinity;
    ps.forEach((e) => { if (e.period === p && start == null) start = e.t; });
    if (start == null) return null;
    ps.forEach((e) => { if (e.t > start + 1e-6 && e.t < end && e.period !== p) end = e.t; });
    return { start, end };
  }
  const ptsOf = (e) => { const d = BT.TYPE[e.type]; return d && d.pts > 0 && (e.team === 0 || e.team === 1) ? d.pts : 0; };
  /* 守り方ごとの まとめ。end：いまの おわり（動画の長さ・録画中は いま録っている所）。opt.period：そのピリオドだけ / opt.list：名前の並び（ボタンの順）
     → { rows: [{ d（null は決めていない）, secs, lost, scored, diff, perMin（MIN_RATE 秒より短いときは null）, ids（失点の記録）, n: { fg2, fg3, ft }（相手の得点の数） }], cur, curSince, lo, hi } */
  function table(game, end, opt) {
    const o = opt || {};
    let lo = 0, hi = Math.max(0, +end || 0);
    if (o.period) { const r = periodRange(game, o.period); if (r) { lo = r.start; hi = Math.min(hi, r.end); } }
    if (hi < lo) hi = lo;
    const by = new Map();
    const row = (d) => { const k = d == null ? '' : d; if (!by.has(k)) by.set(k, { d, secs: 0, lost: 0, scored: 0, ids: [], n: { fg2: 0, fg3: 0, ft: 0 } }); return by.get(k); };
    // 時間：[lo, hi) を、印で区切る
    const cuts = [lo].concat(marksOf(game).map((m) => m.t).filter((t) => t > lo && t < hi), [hi]);
    for (let i = 0; i < cuts.length - 1; i++) { const s = cuts[i + 1] - cuts[i]; if (s > 0) row(at(game, cuts[i])).secs += s; }
    // 点：その時刻の守り方に
    BT.sorted(game).forEach((e) => {
      const p = ptsOf(e);
      if (!p || e.t < lo - 1e-6 || e.t > hi + 1e-6 || (o.period && e.t >= hi && hi < end)) return;
      const r = row(at(game, e.t));
      if (e.team === 1) { r.lost += p; r.ids.push(e.id); if (r.n[e.type] != null) r.n[e.type]++; } else r.scored += p;
    });
    const order = cleanList(o.list || []);
    marksOf(game).forEach((m) => { if (order.indexOf(m.d) < 0) order.push(m.d); });
    const rows = [];
    order.forEach((d) => { const r = by.get(d); if (r && (r.secs >= 1 || r.lost || r.scored)) rows.push(r); });
    const none = by.get('');
    if (none && (none.lost || none.scored || (none.secs >= 1 && rows.length))) rows.push(none);
    rows.forEach((r) => { r.secs = r1(r.secs); r.diff = r.scored - r.lost; r.perMin = r.secs >= MIN_RATE ? r1(r.lost / (r.secs / 60)) : null; });
    return { rows, cur: at(game, hi), curSince: since(game, hi), lo, hi };
  }
  /* 流れ：いまの連続得点（どちらが 何点 続けているか）・直近 3分・このピリオドの点 → { run: { team, pts }, last3: [自分, 相手], period: { p, pts: [自分, 相手] } } */
  function flow(game, end) {
    const e2 = BT.sorted(game).filter((e) => ptsOf(e) && e.t <= end + 1e-6);
    let team = null, pts = 0;
    for (let i = e2.length - 1; i >= 0; i--) { const e = e2[i]; if (team == null) team = e.team; if (e.team !== team) break; pts += ptsOf(e); }
    const last3 = [0, 0];
    e2.filter((e) => e.t >= end - 180).forEach((e) => { last3[e.team] += ptsOf(e); });
    const p = BT.periodAt(game, end), r = periodRange(game, p) || { start: 0, end: Infinity };
    const pp = [0, 0];
    e2.filter((e) => e.t >= r.start - 1e-6 && e.t < r.end).forEach((e) => { pp[e.team] += ptsOf(e); });
    return { run: { team, pts }, last3, period: { p, pts: pp } };
  }
  const core = { DEFAULT, MAXN, MAXLEN, NEAR, MIN_RATE, cleanName, cleanList, clean, has, at, since, set, periodRange, table, flow };
  SC.def = { core };
  if (typeof document === 'undefined' || !SC.app) return;

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, { h } = BT.ui;
  const fmt = BT.fmtTime;
  const list = () => { const l = cleanList(S.prefs.defList); return l.length ? l : DEFAULT.slice(); };
  /* 帯を出すか：印のある試合・撮りながら記録（設定 defCam）・動画を選んで記録（設定 defVideo） */
  const shown = (g) => !!g && !g.practice && (has(g) || (g.cam ? S.prefs.defCam !== false : S.prefs.defVideo === true));
  /* 帯の名前：設定の並び ＋ この試合で使った ほかの名前 */
  const names = (g) => { const l = list(); marksOf(g).forEach((m) => { if (l.indexOf(m.d) < 0) l.push(m.d); }); return l; };
  /* 帯：el / lab（左の「🛡 守り」。押した直後は「🛡 0:45〜」）/ undo：押した直後の取り消し { g, before, text, until }（お知らせは 帯の上に重なるので、帯の中で） */
  const B = { el: null, lab: null, btn: null, undo: null, timer: 0 };
  const UNDO_MS = 6000;

  /* ---------- ① 記録の帯 ---------- */
  function band(g) {
    if (!shown(g)) { B.el = null; B.lab = null; B.btn = null; return null; }
    const cur = at(g, A.now());
    B.lab = h('span', { class: 'tp-deflab', id: 'tpDefLab', 'aria-live': 'polite' });
    B.btn = h('button', { class: 'tp-defedit', id: 'tpDefEdit' });
    B.el = h('div', { class: 'tp-defrow', id: 'tpDef', role: 'group', 'aria-label': '守り方（変えたときに押す）' },
      B.lab,
      h('div', { class: 'tp-defs' }, names(g).map((d) => h('button', { class: 'tp-def' + (d === cur ? ' on' : ''), dataset: { def: d }, 'aria-pressed': d === cur ? 'true' : 'false', title: `ここから ${d}`, onclick: () => pick(d) }, d))),
      B.btn);
    drawUndo();
    return B.el;
  }
  /* 左の札と 右のボタン：ふだんは「🛡 守り」と ✎（名前を変える）。押した直後は「🛡 0:45〜」と ↶（取り消す） */
  function drawUndo() {
    if (!B.el || !B.lab || !B.btn) return;
    const u = B.undo && B.undo.g === S.game && Date.now() < B.undo.until ? B.undo : null;
    if (!u) B.undo = null;
    B.lab.innerHTML = '';
    B.lab.append('🛡', u ? h('b', { class: 'tp-defat' }, ' ' + u.text) : h('span', { class: 'tp-full' }, ' 守り'));
    B.el.classList.toggle('tp-defjust', !!u);
    B.btn.textContent = u ? '↶' : '✎';
    B.btn.classList.toggle('tp-defundo', !!u);
    B.btn.setAttribute('aria-label', u ? `取り消す（${u.text} ${u.d}）` : '守り方の名前を変える');
    B.btn.title = u ? '取り消す' : '守り方の名前を変える';
    B.btn.onclick = u ? undo : () => A.openSettings('defense');
  }
  function undo() {
    const u = B.undo, g = S.game;
    B.undo = null;
    clearTimeout(B.timer);
    if (u && u.g === g) {
      if (u.before) g.defense = u.before; else delete g.defense;
      A.save();
      BT.ui.haptic();
    }
    mark();
    drawUndo();
  }
  /* いまの所の守り方に、色を付け直す（動画を動かした・印を変えた） */
  function mark() {
    const g = S.game;
    if (!B.el || !g || !B.el.isConnected) return;
    const cur = at(g, A.now());
    B.el.querySelectorAll('.tp-def').forEach((b) => { const on = b.dataset.def === cur; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  function pick(d) {
    const g = S.game;
    if (!g) return;
    if (!A.hasVideo()) {
      BT.ui.toast(g.cam ? '守り方は、録画を始めてから押してください' : '守り方は、動画を選んでから押してください', 'warn', 4000);
      return;
    }
    const t = A.now(), before = g.defense ? JSON.parse(JSON.stringify(g.defense)) : null;
    const r = set(g, t, d);
    if (!r) { flash(); return; }          // いまと同じ：何もしない（ボタンを 1回 光らせるだけ）
    BT.ui.haptic();
    A.save();
    mark();
    clearTimeout(B.timer);
    B.undo = { g, before, d, text: fmt(r.t) + '〜', until: Date.now() + UNDO_MS };
    B.timer = setTimeout(drawUndo, UNDO_MS + 50);
    drawUndo();
  }
  function flash() {
    const b = B.el && B.el.querySelector('.tp-def.on');
    if (!b) return;
    b.classList.remove('tp-defflash');
    void b.offsetWidth;
    b.classList.add('tp-defflash');
  }

  /* ---------- ③ スタッツのカード ---------- */
  function jumpLost(d, title) {
    const g = S.game;
    if (!g) return;
    A.setTab('scenes', { filter: { defs: [d == null ? '' : d], tags: ['opp'] }, title: title || `${d == null ? '守り方を決めていない' : d} のときの失点`, play: 'reel' });
  }
  const perMinText = (r) => (r.perMin == null ? '—' : r.perMin.toFixed(1));
  function tableEl(g, T, id, big) {
    const lab = (r) => (r.d == null ? '決めていない' : r.d);
    return h('table', { class: 'df-tbl' + (big ? ' df-big' : ''), id },
      h('thead', null, h('tr', null, h('th', null, '守り方'), h('th', null, '時間'), h('th', null, '失点'), h('th', { title: '1分あたりの失点' }, '失点/分'), big ? null : h('th', null, '得点'), h('th', null, '差'))),
      h('tbody', null, T.rows.map((r) => h('tr', { class: (r.d === T.cur && r.d != null ? 'df-cur' : '') + (r.d == null ? ' df-none' : ''), dataset: { defrow: r.d == null ? '' : r.d } },
        h('th', null, lab(r), r.d === T.cur && r.d != null ? h('small', { class: 'df-now' }, 'いま') : null),
        h('td', null, fmt(r.secs)),
        h('td', null, r.lost ? h('button', { class: 'df-lost', dataset: { deflost: r.d == null ? '' : r.d }, 'aria-label': `${lab(r)} のときの失点 ${r.lost}点の場面を見る`, onclick: () => { if (SC.timeout && SC.timeout.isOpen()) SC.timeout.close(); jumpLost(r.d); } }, String(r.lost), h('i', { 'aria-hidden': 'true' }, '▶')) : '0'),
        h('td', null, perMinText(r)),
        big ? null : h('td', null, String(r.scored)),
        h('td', { class: r.diff > 0 ? 'df-plus' : r.diff < 0 ? 'df-minus' : '' }, (r.diff > 0 ? '+' : r.diff < 0 ? '−' : '') + Math.abs(r.diff))))));
  }
  function statsCard(g) {
    if (!g || !has(g)) return null;
    const T = table(g, A.dur(), { list: list() });
    if (!T.rows.length) return null;
    return h('section', { class: 'st-card', id: 'stDef' },
      h('h3', { class: 'st-h' }, '🛡 守り方ごと'),
      h('div', { class: 'df-wrap' }, tableEl(g, T, 'stDefTable')),
      h('p', { class: 'note' }, `失点の数を押すと、その守り方のときの失点を続けて再生します（② 場面）。時間は動画の時間です（タイムアウト・ハーフタイムを撮っていれば、それもふくむ）。失点/分（1分あたりの失点）は、${MIN_RATE / 60}分以上 使った守り方だけ。`));
  }

  /* ---------- ⚙ 設定 ---------- */
  A.settings({ id: 'defense', title: '🛡 守り方（シフト）', order: 22, when: () => !!S.game && !S.game.practice, render(box, redraw) {
    const l = list();
    const save = (nl) => { S.prefs.defList = cleanList(nl); A.savePrefs(); redraw(); };
    const inp = h('input', { type: 'text', id: 'setDefName', maxlength: MAXLEN, placeholder: '例：ボックスワン', autocomplete: 'off' });
    const add = () => { const n = cleanName(inp.value); if (!n) return; if (l.length >= MAXN) { BT.ui.toast(`守り方は ${MAXN}こまでです`, 'warn'); return; } save(l.concat([n])); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    box.append(
      h('p', { class: 'note' }, '守り方を変えたときに、① 記録の「🛡 守り」の帯を 1回押すだけ。その時刻から次に変えるまでが、その守り方になります。③ スタッツで 守り方ごとの失点、② 場面で「2-3 のときの失点」を見られます。'),
      h('div', { class: 'df-names', id: 'setDefNames' }, l.map((d, i) => h('span', { class: 'df-name', dataset: { defname: d } },
        h('b', null, d),
        h('button', { class: 'btn small', 'aria-label': `${d} を前へ`, disabled: i === 0, dataset: { defup: d }, onclick: () => { const nl = l.slice(); nl.splice(i - 1, 0, nl.splice(i, 1)[0]); save(nl); } }, '↑'),
        h('button', { class: 'btn small', 'aria-label': `${d} を外す`, dataset: { defdel: d }, onclick: () => save(l.filter((x) => x !== d)) }, '✕')))),
      h('div', { class: 'row' }, inp, h('button', { class: 'btn small', id: 'setDefAdd', onclick: add }, '＋ 足す'),
        h('button', { class: 'btn small', id: 'setDefReset', onclick: () => save(DEFAULT) }, 'はじめの名前にもどす')),
      A.ui.check(S.prefs, 'defCam', '撮りながら記録する試合で、① 記録に「🛡 守り」の帯を出す'),
      A.ui.check(S.prefs, 'defVideo', '動画を選んで記録する試合でも出す'),
      h('p', { class: 'note' }, '名前は、チームで決めてください（次の試合も同じ並び）。外した名前も、この試合で使った印は残ります。守り方を押しまちがえたら、すぐ別の名前を押し直すか、お知らせの「取り消す」で。'));
  } });

  A.on('time', () => mark());
  A.on('change', () => mark());
  A.on('media', () => mark());

  Object.assign(SC.def, { band, statsCard, tableEl, jumpLost, list, names, shown });
})(typeof window !== 'undefined' ? window : globalThis);
