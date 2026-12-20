/* バスケ シーン — ⏱ タイムアウトの画面
   考え方：タイムアウトの 1分で、ベンチが見たいものを 1画面に。いまの点・流れ（連続得点・直近 3分・このピリオド）・⏪ 直近の失点（押すと続けて再生）・
     守り方ごとの失点（js/sc-def.js）・相手の得点者（#11 が 8点 など）・✏️ 線を描いて説明（js/sc-pen.js）。
   どこまでの数字か：撮りながら記録の録画中は、いま録っている所まで。そのほか（動画を選んで記録・録画を止めたあと）は、はじめは試合全体で、
     「いまの所（動画の 見ている所）まで」にも切りかえられる（あとから「あのタイムアウトのとき」を見るとき）。
   開く所：③ スタッツの「⏱ タイムアウトの画面」・撮りながら記録の帯の ⏱。ブラウザの「戻る」で閉じる（SC.app.S.overlay）。

   ■ SC.timeout
     core（画面なし。node のテストからも：tests/unit-def.cjs）
       recent(game, end, n) → 相手のシュート成功（FT は入れない）の 新しいもの n 本（end まで・新しい順）
       scorers(game, end) → { rows: [{ no, pts, n: { fg2, fg3, ft }, ids }]（点の多い順）, none（背番号なしの分。なければ null）, total, kinds: { fg2, fg3, ft: { n, pts, ids } } }
     open() / close() / isOpen() */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const LOST_N = 5;
  const PTS = { fg2: 2, fg3: 3, ft: 1 };

  /* ================= 画面を持たない部分 ================= */
  const oppScore = (game, end) => ((game && game.events) || []).filter((e) => e.team === 1 && PTS[e.type] && e.t <= end + 1e-6);
  function recent(game, end, n) {
    return oppScore(game, end).filter((e) => e.type !== 'ft').sort((a, b) => b.t - a.t).slice(0, n || LOST_N);
  }
  function scorers(game, end) {
    const ev = oppScore(game, end).sort((a, b) => a.t - b.t);
    const by = new Map();
    let none = null, total = 0;
    const kinds = { fg2: { n: 0, pts: 0, ids: [] }, fg3: { n: 0, pts: 0, ids: [] }, ft: { n: 0, pts: 0, ids: [] } };
    const add = (r, e) => { r.pts += PTS[e.type]; r.n[e.type]++; r.ids.push(e.id); };
    const blank = (no) => ({ no, pts: 0, n: { fg2: 0, fg3: 0, ft: 0 }, ids: [] });
    ev.forEach((e) => {
      total += PTS[e.type];
      const k = kinds[e.type]; k.n++; k.pts += PTS[e.type]; k.ids.push(e.id);
      if (e.no == null || e.no === '') { if (!none) none = blank(null); add(none, e); return; }
      const no = String(e.no);
      if (!by.has(no)) by.set(no, blank(no));
      add(by.get(no), e);
    });
    const rows = Array.from(by.values()).sort((a, b) => b.pts - a.pts || (parseInt(a.no, 10) || 0) - (parseInt(b.no, 10) || 0));
    return { rows, none, total, kinds };
  }
  const core = { LOST_N, recent, scorers };
  SC.timeout = { core };
  if (typeof document === 'undefined' || !SC.app) return;

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, { h } = BT.ui;
  const fmt = BT.fmtTime;
  const T = { el: null, scope: 'now', defScope: 'all' };
  const recNow = (g) => !!(g && g.cam && SC.cam && SC.cam.recording && SC.cam.recording(g));
  const lastT = (g) => ((g && g.events) || []).reduce((m, e) => Math.max(m, e.t || 0), 0);
  /* いまの所：録画中は いま録っている所・動画があれば 見ている所・なければ 最後の記録 */
  function nowAt(g) {
    if (recNow(g)) return SC.cam.now();
    if (A.hasVideo()) return A.now();
    return lastT(g);
  }
  const isOpen = () => !!T.el;

  function open() {
    const g = S.game;
    if (!g) return;
    BT.ui.closeSheet(true);
    if (SC.stats && SC.stats.reportOpen && SC.stats.reportOpen()) SC.stats.closeReport();
    T.scope = recNow(g) ? 'now' : 'all';
    if (!T.el) {
      T.el = h('div', { class: 'to-screen', id: 'toScreen', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'タイムアウトの画面', tabindex: '-1' });
      T.el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === ' ') e.stopPropagation(); });          // 後ろの動画を 再生しない（ボタンは そのまま押せる）
      document.body.append(T.el);
      A.pause();
      const tb = document.querySelector('#toasts'); if (tb) tb.textContent = '';
      S.overlay = close;
    }
    draw();
    T.el.scrollTop = 0;
    try { T.el.focus({ preventScroll: true }); } catch (e) { /* 無視 */ }
  }
  function close() {
    if (!T.el) return;
    T.el.remove();
    T.el = null;
    if (S.overlay === close) S.overlay = null;
  }
  /* 場面へ（この画面は閉じる） */
  const scenes = (arg) => { close(); A.setTab('scenes', arg); };

  function draw() {
    const g = S.game;
    if (!T.el || !g) return;
    const keep = T.el.scrollTop;
    T.el.innerHTML = '';
    const now = nowAt(g), endAll = Math.max(now, lastT(g), A.dur() || 0);
    const later = !recNow(g) && endAll > now + 0.5;          // 「いまの所まで」と「試合全体」が ちがうときだけ、切りかえを出す
    if (!later) T.scope = recNow(g) ? 'now' : 'all';
    const end = T.scope === 'all' ? endAll : now;
    const sc = BT.score(g, end), p = BT.periodAt(g, end);
    const D = SC.def && SC.def.core;
    const F = D ? D.flow(g, end) : null;
    const names = [BT.teamName(g, 0), BT.teamName(g, 1)], colors = [g.teams[0].color, g.teams[1].color];
    const dot = (tm) => h('i', { class: 'to-dot', style: { background: colors[tm] }, 'aria-hidden': 'true' });
    // 上の帯
    const bar = h('header', { class: 'to-bar' },
      h('b', { class: 'to-title' }, '⏱ タイムアウト'),
      h('span', { class: 'to-spacer' }),
      SC.pen ? h('button', { class: 'to-bbtn', id: 'toPen', onclick: () => { close(); SC.pen.open(); } }, '✏️', h('span', { class: 'to-wide' }, ' 線を描いて説明')) : null,
      h('button', { class: 'to-bbtn to-close', id: 'toClose', 'aria-label': '閉じる', onclick: close }, '✕ 閉じる'));
    // 点
    const score = h('section', { class: 'to-card to-score', id: 'toScore' },
      h('div', { class: 'to-sline' },
        h('span', { class: 'to-sname' }, dot(0), h('span', null, names[0])),
        h('b', { class: 'to-snum', id: 'toScoreNum' }, `${sc[0]} − ${sc[1]}`),
        h('span', { class: 'to-sname to-opp' }, h('span', null, names[1]), dot(1))),
      h('p', { class: 'to-when' }, `${BT.periodLabel(p)}・${T.scope === 'all' ? '試合全体' : recNow(g) ? `録画 ${fmt(now)}` : `動画の ${fmt(now)} まで`}`),
      later ? h('div', { class: 'to-scope', role: 'group', 'aria-label': 'どこまでの数字か' },
        [['all', '試合全体'], ['now', `いまの所（${fmt(now)}）まで`]].map(([v, lab]) => h('button', { class: 'to-sbtn' + (T.scope === v ? ' on' : ''), 'aria-pressed': T.scope === v ? 'true' : 'false', dataset: { toscope: v }, onclick: () => { T.scope = v; draw(); } }, lab))) : null);
    // 流れ
    let flow = null;
    if (F) {
      const pair = (a, tag) => h('b', { class: 'to-pair' }, h('span', { class: 'to-us' }, String(a[0])), '−', h('span', { class: 'to-them' }, String(a[1])), tag ? h('small', null, tag) : null);
      const runTile = F.run.team == null ? h('div', { class: 'to-tile' }, h('span', { class: 'to-tl' }, 'いまの連続得点'), h('b', null, '—'))
        : h('div', { class: 'to-tile' + (F.run.team === 1 && F.run.pts >= 6 ? ' to-bad' : F.run.team === 0 && F.run.pts >= 6 ? ' to-good' : ''), id: 'toRun' },
          h('span', { class: 'to-tl' }, 'いまの連続得点'), h('b', null, dot(F.run.team), `${names[F.run.team]} ${F.run.pts}点`), h('small', null, F.run.team === 1 ? '続けて取られている' : '続けて取っている'));
      flow = h('section', { class: 'to-card', id: 'toFlow' }, h('h2', null, '流れ'),
        h('div', { class: 'to-tiles' }, runTile,
          h('div', { class: 'to-tile', id: 'toLast3' }, h('span', { class: 'to-tl' }, '直近 3分'), pair(F.last3)),
          h('div', { class: 'to-tile', id: 'toPeriod' }, h('span', { class: 'to-tl' }, `この ${BT.periodLabel(F.period.p)}`), pair(F.period.pts))));
    }
    // ⏪ 直近の失点
    const lost = recent(g, end, LOST_N);
    const lostBtn = h('button', { class: 'to-lost', id: 'toLost', disabled: !lost.length,
      onclick: () => scenes({ filter: { ids: lost.map((e) => e.id) }, title: `直近の失点 ${lost.length}本（新しい順）`, play: 'reel', newest: true }) },
      h('b', null, '⏪ 直近の失点を見る'), h('small', null, lost.length ? `相手のシュート ${lost.length}本・新しい順に続けて再生` : 'まだ相手のシュートの得点がありません'));
    // 守り方ごと
    let def = null;
    if (D && D.has(g)) {
      const per = T.defScope === 'period';
      const tbl = D.table(g, end, { list: SC.def.list(), period: per ? p : null });
      const curD = D.at(g, end), since = D.since(g, end);
      def = h('section', { class: 'to-card', id: 'toDef' },
        h('h2', null, '🛡 守り方ごとの失点', h('span', { class: 'to-seg', role: 'group', 'aria-label': 'どの時間か' },
          [['all', '試合全体'], ['period', `この ${BT.periodLabel(p)}`]].map(([v, lab]) => h('button', { class: 'to-sbtn' + (T.defScope === v ? ' on' : ''), 'aria-pressed': T.defScope === v ? 'true' : 'false', dataset: { todef: v }, onclick: () => { T.defScope = v; draw(); } }, lab)))),
        curD != null ? h('p', { class: 'to-curdef', id: 'toCurDef' }, 'いま：', h('b', null, curD), `（${fmt(since)} から・${BT.fmtTime(Math.max(0, end - since))}）`) : null,
        tbl.rows.length ? h('div', { class: 'df-wrap' }, SC.def.tableEl(g, tbl, 'toDefTable', true)) : h('p', { class: 'note' }, 'この時間の記録は、まだありません。'),
        h('p', { class: 'note' }, '失点の数を押すと、その守り方のときの失点を続けて再生します。失点/分 は 1分あたりの失点（1分以上 使った守り方だけ）。'));
    } else if (D) {
      def = h('section', { class: 'to-card to-dim', id: 'toDef' }, h('h2', null, '🛡 守り方ごとの失点'),
        h('p', { class: 'note' }, '① 記録の「🛡 守り」の帯で、守り方を変えたときに 1回押すと、ここに 守り方ごとの失点が出ます。'));
    }
    // 相手の得点者
    const R = scorers(g, end);
    const go = (ids, title) => scenes({ filter: { ids }, title, play: 'reel', newest: true });
    const brk = (n) => [n.fg3 ? `3P×${n.fg3}` : '', n.fg2 ? `2P×${n.fg2}` : '', n.ft ? `FT×${n.ft}` : ''].filter(Boolean).join('・');
    const who = (r) => (r.no == null ? '番号なし' : '#' + r.no + (BT.playerName(g, 1, r.no) ? ' ' + BT.playerName(g, 1, r.no) : ''));
    const prow = (r, max) => h('button', { class: 'to-prow', dataset: { tono: r.no == null ? '' : r.no }, 'aria-label': `相手 ${who(r)} ${r.pts}点。場面を見る`, onclick: () => go(r.ids, `相手 ${who(r)} の得点（新しい順）`) },
      h('b', { class: 'to-pno' }, who(r)), h('span', { class: 'to-pbar' }, h('i', { style: { width: Math.max(6, Math.round(100 * r.pts / Math.max(1, max))) + '%' } })),
      h('b', { class: 'to-ppts' }, r.pts + '点'), h('small', null, brk(r.n)), h('i', { class: 'to-go', 'aria-hidden': 'true' }, '▶'));
    let opp;
    if (!R.total) opp = h('section', { class: 'to-card', id: 'toOpp' }, h('h2', null, dot(1), `${names[1]} の得点`), h('p', { class: 'note' }, 'まだ相手の得点がありません。'));
    else if (R.rows.length) {
      const max = R.rows[0].pts;
      opp = h('section', { class: 'to-card', id: 'toOpp' }, h('h2', null, dot(1), `${names[1]} の得点者`),
        h('div', { class: 'to-plist' }, R.rows.slice(0, 6).map((r) => prow(r, max)), R.none ? prow(R.none, max) : null),
        R.rows.length > 6 ? h('p', { class: 'note' }, `ほか ${R.rows.length - 6}人`) : null,
        h('p', { class: 'note' }, '押すと、その選手の得点を 新しい順に続けて再生します。'));
    } else {
      const K = [['fg3', '3P'], ['fg2', '2P'], ['ft', 'FT']].filter(([k]) => R.kinds[k].n);
      opp = h('section', { class: 'to-card', id: 'toOpp' }, h('h2', null, dot(1), `${names[1]} の得点（${R.total}点）`),
        h('div', { class: 'to-plist' }, K.map(([k, lab]) => h('button', { class: 'to-prow', dataset: { tokind: k }, onclick: () => go(R.kinds[k].ids, `相手の${lab}（新しい順）`) },
          h('b', { class: 'to-pno' }, lab), h('span', { class: 'to-pbar' }, h('i', { style: { width: Math.max(6, Math.round(100 * R.kinds[k].pts / R.total)) + '%' } })),
          h('b', { class: 'to-ppts' }, R.kinds[k].pts + '点'), h('small', null, `${R.kinds[k].n}本`), h('i', { class: 'to-go', 'aria-hidden': 'true' }, '▶')))),
        h('p', { class: 'note' }, '相手の背番号も付けると、だれが何点 取っているかが出ます（あとからでも：① 記録の 📋 一覧の「🔢 背番号をあとで付ける」）。'));
    }
    T.el.append(bar, h('main', { class: 'to-main' },
      h('div', { class: 'to-col' }, score, flow, lostBtn),
      h('div', { class: 'to-col' }, def, opp)));
    T.el.scrollTop = keep;
  }

  A.on('change', () => { if (T.el) draw(); });
  A.on('leave', close);
  A.on('home', close);
  A.on('open', close);

  Object.assign(SC.timeout, { open, close, isOpen, draw });
})(typeof window !== 'undefined' ? window : globalThis);
