/* バスケ シーン — 練習のシュート記録（動画なし）
   コーチの要望：「記録のみができるものが欲しい。練習用のスタッツ。個人用として記録できるもの。スタッツの画面（集計）と、記録のボタンだけが映っているように。
                   練習を見ながら記録できるように。コーナーなど場所を決めて取る記録・画面をタップして場所を決めてから取る記録。2P ○×・3P ○× など」
   ・動画は、使わない。練習を見ながら、1つの画面で「場所 → ○ か ×」。集計（合計・場所ごと・人ごと）が、その場で変わる。
   ・場所の入れ方は 2つ（コートの上のボタンで切りかえる。前に使ったほうを覚える）
       「場所をえらぶ」  ：6つのマス（③ スタッツの 6分割と同じ分け方）から選ぶ。選んだ場所は、そのまま（同じ場所から続けて打つ練習向き）
       「コートをタップ」：打った所をタップ → ○ か ×。場所は 1本ごと（2P か 3P かは、場所から見当をつけて、合うほうのボタンを目立たせる）
     場所を決めずに押せば、場所なしの記録（合計にだけ入る）。フリースローは、場所を聞かない。
   ・だれの記録か：上の「全員 / #4 / #5 …」で選ぶ（選んだ人の集計に変わり、そのあとの記録は、その人のものになる）。背番号がなければ、1人の記録として使える。
   ・記録の形は、試合と同じ（format: 'basket-tap'）で、practice: true。時刻 t は、練習をはじめてからの秒。
     マスで入れたシュートは、そのマスの「代表の場所」を x・y に入れ、cell にマスの id を残す（図に点は打たない。③ スタッツの数え方には、そのまま入る）。
   ・土台（js/sc-app.js）の S.game は使わない（動画つきの試合の部品を、巻きこまないため）。保存は、記録するたびに SC.store.saveGame。
   CSS は css/practice.css（pr-）。画面なしの部分（PR.spot・record・totals など）は、tests/unit-practice.cjs で確かめる。 */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const PR = SC.practice = SC.practice || {};
  const C = BT.COURT;
  const PAD = 0.25;          // コートの図のまわりのすき間（メートル。js/lib/shot.js の PAD と同じ）

  /* ========== 画面なしの部分 ========== */
  PR.VIEW_D = 10.6;          // 図に出す奥行き（メートル）。3P の線のトップ（約 8.3 m）の少し先まで（それより後ろは、練習では ほとんど打たない）
  PR.NONE = '-';             // totals・cells の「番号なしの記録だけ」
  /* 6つのマス（③ スタッツの 6分割：SC.stats.grid6 と同じ id・同じ範囲）の、練習での呼び名（図で見たまま。ゴールが上） */
  PR.CELLS = ['nL', 'nC', 'nR', 'fL', 'fC', 'fR'];
  PR.NAMES = { nL: '左コーナー', nC: 'ゴール下', nR: '右コーナー', fL: '左45°', fC: 'トップ', fR: '右45°' };
  /* マスの「代表の場所」（メートル）。2P は 3P の線の内側・3P は外側の、そのマスらしい所。
     ゴール下のマスには、3P の外がない（3P は選べない）。トップの 3P は、線のトップの少し外（6分割では「外側・中央」に入る） */
  const SPOT = {
    fg2: { nL: [3.2, 2.2], nC: [7.5, 2.8], nR: [11.8, 2.2], fL: [3.6, 5.2], fC: [7.5, 6.6], fR: [11.4, 5.2] },
    fg3: { nL: [0.45, 1.5], nR: [14.55, 1.5], fL: [1.6, 6.4], fC: [7.5, 8.9], fR: [13.4, 6.4] }
  };
  const THREE = ['c3L', 'w3L', 't3', 'w3R', 'c3R'];
  const okv = (v) => typeof v === 'number' && isFinite(v) && v >= 0 && v <= 1;
  /* マスと 2P・3P → 代表の場所 { x, y }（0〜1）。そのマスで打てないもの（ゴール下の 3P・ミニバスの 3P）は null */
  PR.spot = function (cell, kind, court) {
    if (kind === 'fg3' && court === 'mini') return null;
    const p = (SPOT[kind] || {})[cell];
    return p ? { x: BT.locRound(p[0] / C.W), y: BT.locRound(p[1] / C.D) } : null;
  };
  PR.can3 = (cell, court) => !!PR.spot(cell, 'fg3', court);
  /* タップした所は、2P か 3P か（3P の線の外なら 'fg3'。ミニバスは、いつも 'fg2'） */
  PR.kindAt = (x, y, court) => (court !== 'mini' && THREE.includes(BT.shotZone(x, y, court).id) ? 'fg3' : 'fg2');
  /* その場所のマスの id */
  PR.cellAt = (x, y, court) => SC.stats.gridCell(x, y, court).id;
  /* 記録の場所の呼び名（場所なしは ''） */
  PR.placeName = (e, court) => (!BT.hasLoc(e) ? '' : PR.NAMES[PR.NAMES[e.cell] ? e.cell : PR.cellAt(e.x, e.y, court)]);
  PR.title = (g) => (g && g.title ? g.title : '練習');

  /* 新しい練習。team：{ name, color, colorName, players }（なくてもよい）/ opt：{ now, tz, court } */
  PR.create = function (team, opt) {
    const o = opt || {}, t = team || {};
    const now = o.now || Date.now();
    const g = BT.newGame({ now, tz: o.tz, teams: [{ name: t.name || '', color: t.color || '#2f6fed', colorName: t.colorName || '青', players: t.players || [] }, {}] });
    g.practice = true;
    g.startedAt = now;
    g.court = o.court === 'mini' ? 'mini' : 'std';
    return g;
  };
  /* 1本を記録する。o：{ kind：'fg2' | 'fg3' | 'ft', made, no（背番号。なければ番号なし）, x・y（タップした所）または cell（マス）, now } → 足した記録 */
  PR.record = function (game, o) {
    const kind = o.kind === 'fg3' || o.kind === 'ft' ? o.kind : 'fg2';
    const e = BT.addEvent(game, { t: BT.elapsed(game, o.now), type: kind + (o.made ? '' : 'x'), team: 0, no: o.no != null ? o.no : null });
    if (kind === 'ft') return e;
    if (okv(o.x) && okv(o.y)) { e.x = BT.locRound(o.x); e.y = BT.locRound(o.y); }
    else if (o.cell) {
      const p = PR.spot(o.cell, kind, BT.courtOf(game));
      if (p) { e.x = p.x; e.y = p.y; e.cell = o.cell; }
    }
    return e;
  };
  /* ○ と × を入れかえる */
  PR.flip = function (e) {
    const d = BT.TYPE[e.type];
    if (d && d.shot) e.type = d.shot + (d.made ? 'x' : '');
    return e;
  };
  const mine = (who) => (e) => e.team === 0 && (who == null || (who === PR.NONE ? e.no == null : e.no === String(who)));
  /* 集計。who：なし＝全員 / 背番号 / PR.NONE＝番号なしだけ
     → { fg2, fg3, ft, fg（2P＋3P）: { m：入った数, a：打った数 }, n：ぜんぶの本数, pts } */
  PR.totals = function (game, who) {
    const z = () => ({ m: 0, a: 0 });
    const out = { fg2: z(), fg3: z(), ft: z(), fg: z(), n: 0, pts: 0 };
    (game.events || []).filter(mine(who)).forEach((e) => {
      const d = BT.TYPE[e.type];
      if (!d || !d.shot) return;
      const s = out[d.shot];
      s.a++; if (d.made) s.m++;
      if (d.shot !== 'ft') { out.fg.a++; if (d.made) out.fg.m++; }
      out.n++; out.pts += d.pts || 0;
    });
    return out;
  };
  /* 人の並び（名簿の人 ＋ 名簿にないが記録のある番号）→ [{ no, name }]（背番号の順） */
  PR.people = function (game) {
    const map = new Map();
    (((game.teams || [])[0] || {}).players || []).forEach((p) => map.set(p.no, { no: p.no, name: p.name || '' }));
    (game.events || []).forEach((e) => { if (e.team === 0 && e.no != null && !map.has(e.no)) map.set(e.no, { no: e.no, name: '' }); });
    return Array.from(map.values()).sort((a, b) => BT.cmpNo(a.no, b.no));
  };
  /* 人ごとの表 → { rows：記録のある人 [{ no, name, …totals }], unknown：番号なし（なければ null）, total } */
  PR.table = function (game) {
    const rows = PR.people(game).map((p) => Object.assign({ no: p.no, name: p.name }, PR.totals(game, p.no))).filter((r) => r.n > 0);
    const un = Object.assign({ no: null, name: '' }, PR.totals(game, PR.NONE));
    return { rows, unknown: un.n ? un : null, total: PR.totals(game) };
  };
  /* 場所ごと（6つのマス）の集計。who は totals と同じ（番号なしだけ、は出さない：全員と同じ）→ SC.stats.gridStats の形 */
  PR.cells = (game, who) => SC.stats.gridStats(game, { team: 0, no: who != null && who !== PR.NONE ? who : null });
  /* 書き出したファイル（JSON）が、練習の記録か */
  PR.isPractice = (raw) => !!(raw && typeof raw === 'object' && raw.practice === true);
  /* BT.importData で読んだ記録 g を、練習の記録に戻す（raw：もとの JSON。マスで入れた印 cell は、BT.importData が知らないので、ここで戻す） */
  PR.restore = function (g, raw) {
    g.practice = true;
    if (!g.startedAt) g.startedAt = g.createdAt || Date.now();
    const by = {};
    (raw && Array.isArray(raw.events) ? raw.events : []).forEach((e) => { if (e && typeof e.id === 'string' && PR.NAMES[e.cell]) by[e.id] = e.cell; });
    g.events = g.events.filter((e) => e.type !== 'period');
    g.events.forEach((e) => { if (by[e.id] && BT.hasLoc(e)) e.cell = by[e.id]; });
    return g;
  };

  /* ========== 画面 ========== */
  if (typeof document === 'undefined' || !SC.app || !BT.ui) return;
  const app = SC.app;
  const { h, $ } = BT.ui;
  const LABEL = { fg2: '2P', fg3: '3P', ft: 'FT' };
  PR.DOUBLE_MS = 450;
  /* いまの練習：game・だれ（no。null は全員）・場所の入れ方（mode）・選んだマス（cell）・タップした所（pin） */
  const P = PR.state = { game: null, no: null, mode: 'cell', cell: null, pin: null, W: null, flash: null, warned: false, unsaved: false, pinAt: 0 };
  const prefs = () => { const p = app.S.prefs; if (!p.practice || typeof p.practice !== 'object') p.practice = {}; return p.practice; };
  const savePrefs = () => SC.store.savePrefs(app.S.prefs);          // （app.savePrefs は使わない：動画つきの試合のパネルに 'prefs' を知らせる必要がない）
  const court = () => BT.courtOf(P.game);
  const withFt = () => prefs().ft !== false;
  const md = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${+m[2]}/${+m[3]}` : ''; };
  const whoText = (g, no) => (no == null ? '' : `#${no}${BT.playerName(g, 0, no) ? ' ' + BT.playerName(g, 0, no) : ''}`);
  const frac = (s) => `${s.m}/${s.a}`;

  function save() {
    const g = P.game;
    if (!g) return;
    g.updatedAt = Date.now();
    P.unsaved = !SC.store.saveGame(g);          // 入らなかったあいだは、上の帯に「保存できていません」を出したままにする（drawBar）
    if (P.unsaved && !P.warned) {
      P.warned = true;
      BT.ui.toast('このブラウザに記録を保存できませんでした（保存場所がいっぱい・プライベートブラウズ など）。⚙ の「データ」から、ファイルに書き出してください', 'err', 10000);
    }
  }
  /* ホームへ戻る直前：1本も記録していない練習は、残さない（名前・人・コートを自分で入れた練習は、0本でも残す：g.setup） */
  function leave() {
    const g = P.game;
    if (!g) return;
    if (g.events.length || g.setup) save(); else SC.store.deleteGame(g.id);
    P.game = null; P.W = null;
  }

  /* ---------- 入り口 ---------- */
  function newSession() {
    const last = SC.store.games().find((x) => x.practice);
    const lg = last ? SC.store.loadGame(last.id) : null;          // 前の練習の人・コートを、そのまま使う（なければ、試合で使っているチーム）
    const team = lg ? lg.teams[0] : (SC.store.team() || {});
    return PR.create(team, { court: lg ? lg.court : app.S.prefs.courtType });
  }
  function open(g) {
    const V = app.enterView('practice');
    P.game = g; P.no = null; P.cell = null; P.pin = null; P.flash = null; P.warned = false; P.unsaved = false; P.pinAt = 0;
    P.mode = prefs().mode === 'tap' ? 'tap' : 'cell';
    build(V);
    draw();
  }
  function openId(id) {
    const g = SC.store.loadGame(id);
    if (g && g.practice) open(g);
    else { BT.ui.toast('この練習の記録が見つかりませんでした', 'err'); app.renderHome(); }
  }
  /* ホームの「練習のシュートを記録する」：今日の記録があれば、続きからにするかを聞く */
  function start() {
    const today = BT.ymdAt(Date.now(), BT.localTz());
    const prev = SC.store.games().find((x) => x.practice && x.date === today);
    if (!prev) { open(newSession()); return; }
    const pr = prev.pr || { fg: [0, 0] };
    const s = BT.ui.sheet({
      title: '今日の練習の記録があります',
      body: h('div', { class: 'sc-form' }, h('p', null, `${md(prev.date)}　${prev.title || '練習'}（シュート ${pr.fg[0]}/${pr.fg[1]}）`), h('p', { class: 'note' }, '続きから記録するか、新しい練習として分けるかを選べます。')),
      foot: [h('button', { class: 'btn', id: 'prNew', onclick: () => { s.close(); open(newSession()); } }, '新しく始める'),
        h('button', { class: 'btn primary', id: 'prResume', onclick: () => { s.close(); openId(prev.id); } }, '続きから')]
    });
  }

  /* ---------- 画面を作る ---------- */
  function build(V) {
    const W = P.W = {};
    W.title = h('button', { class: 'pr-title', id: 'prTitle', onclick: () => openSettings() });
    W.bar = h('header', { class: 'sc-bar pr-bar' },
      h('button', { class: 'btn icon', id: 'prHome', 'aria-label': 'ホームへ', onclick: () => app.goHome() }, '🏠'),
      W.title,
      h('button', { class: 'btn icon', id: 'prSettings', 'aria-label': '設定', onclick: () => openSettings() }, '⚙'));
    W.who = h('div', { class: 'pr-who', id: 'prWho', role: 'group', 'aria-label': 'だれの記録か' });
    W.tiles = h('div', { class: 'pr-tiles', id: 'prTiles', 'aria-label': '集計' });
    W.modes = h('div', { class: 'pr-modes', id: 'prModes', role: 'group', 'aria-label': '場所の入れ方' });
    W.court = h('div', { class: 'pr-court tp-court', id: 'prCourt' });
    W.where = h('p', { class: 'pr-where', id: 'prWhere', 'aria-live': 'polite' });
    W.keys = h('div', { class: 'pr-keys', id: 'prKeys', role: 'group', 'aria-label': '記録する' });
    W.last = h('div', { class: 'pr-last', id: 'prLast' });
    W.table = h('div', { class: 'pr-tablebox', id: 'prTable' });
    W.root = h('div', { class: 'pr', id: 'prWork' }, W.bar,
      h('div', { class: 'pr-body' },
        h('section', { class: 'pr-left', 'aria-label': 'コート' }, W.modes, W.court),
        h('section', { class: 'pr-right', 'aria-label': '集計と記録' }, W.who, W.tiles, h('div', { class: 'pr-dock' }, W.where, W.keys, W.last), W.table)));
    V.append(W.root);
    root.scrollTo(0, 0);
  }
  /* 描き直しても、キーボード・読み上げの「いまの場所」（フォーカス）は そのまま：押したボタンと同じ役目のボタンへ戻す */
  function focusSel() {
    const a = document.activeElement;
    if (!a || a === document.body || !P.W.root.contains(a)) return null;
    if (a.id) return '#' + a.id;
    const k = ['key', 'cell', 'who', 'prmode', 'row'].find((x) => a.dataset[x] !== undefined);
    return k ? `[data-${k}="${a.dataset[k]}"]` : null;
  }
  function draw() {
    if (!P.W || !P.game) return;
    const sel = focusSel();
    drawBar(); drawWho(); drawTiles(); drawModes(); drawCourt(); drawWhere(); drawKeys(); drawLast(); drawTable();
    P.flash = null;
    if (sel) { const el = P.W.root.querySelector(sel); if (el && !el.disabled && el !== document.activeElement && el.focus) el.focus({ preventScroll: true }); }
  }
  function drawBar() {
    const g = P.game, W = P.W, sub = `${md(g.date)}・${PR.totals(g).n}本`;
    W.title.innerHTML = '';
    W.title.setAttribute('aria-label', `${PR.title(g)}（${sub}）${P.unsaved ? '。保存できていません' : ''}。練習の名前・設定を開く`);
    W.title.append(h('b', null, PR.title(g)), P.unsaved ? h('small', { class: 'pr-unsaved', id: 'prUnsaved' }, '⚠ 保存できていません（⚙ から書き出せます）') : h('small', null, sub));
  }
  /* だれの記録か（背番号がなければ、「人ごとに分ける」だけ） */
  function drawWho() {
    const g = P.game, W = P.W, ppl = PR.people(g);
    if (P.no != null && !ppl.some((p) => p.no === P.no)) P.no = null;
    const chip = (no, lab) => h('button', { class: 'btn small' + (P.no === no ? ' on' : ''), 'aria-pressed': P.no === no ? 'true' : 'false', dataset: { who: no == null ? '' : no }, onclick: () => { P.no = no; draw(); } }, lab);
    const keep = W.who.scrollLeft;          // 横にすべらせた位置は、描き直しても そのまま
    W.who.innerHTML = '';
    if (!ppl.length) { W.who.append(h('button', { class: 'btn small', id: 'prAddWho', onclick: () => openSettings('who') }, '＋ 人ごとに分ける（背番号）')); return; }
    W.who.append(chip(null, '全員'), ...ppl.map((p) => chip(p.no, whoText(g, p.no))), h('button', { class: 'btn small', id: 'prAddWho', 'aria-label': '人を足す・外す', onclick: () => openSettings('who') }, '＋'));
    W.who.scrollLeft = keep;
    /* 選んでいる人が、横にかくれていたら、見える所まで（この並びの中だけを動かす。ページは動かさない） */
    const on = W.who.querySelector('.on');
    if (on) {
      const l = on.offsetLeft, r = l + on.offsetWidth;
      if (l < W.who.scrollLeft) W.who.scrollLeft = Math.max(0, l - 6);
      else if (r > W.who.scrollLeft + W.who.clientWidth) W.who.scrollLeft = r - W.who.clientWidth + 6;
    }
  }
  /* 合計（選んでいる人。全員なら、みんなの合計） */
  function drawTiles() {
    const g = P.game, W = P.W, t = PR.totals(g, P.no), all = PR.totals(g);
    const tile = (id, label, s, cls) => h('div', { class: 'pr-tile' + (cls ? ' ' + cls : ''), dataset: { tile: id } }, h('small', null, label), h('b', null, frac(s)), h('i', null, BT.pct(s.m, s.a)));
    const list = [tile('fg', 'シュート', t.fg, 'main'), tile('fg2', '2P', t.fg2)];
    if (court() !== 'mini' || all.fg3.a) list.push(tile('fg3', '3P', t.fg3));
    if (withFt() || all.ft.a) list.push(tile('ft', 'FT', t.ft));
    W.tiles.innerHTML = '';
    W.tiles.style.setProperty('--pr-t', list.length);
    W.tiles.append(...list);
  }
  function setMode(v) {
    if (P.mode === v) return;
    P.mode = v; P.pin = null; P.pinAt = 0;
    prefs().mode = v;
    savePrefs();
    draw();
  }
  function drawModes() {
    const W = P.W;
    const b = (v, lab) => h('button', { class: 'btn small' + (P.mode === v ? ' on' : ''), 'aria-pressed': P.mode === v ? 'true' : 'false', dataset: { prmode: v }, onclick: () => setMode(v) }, lab);
    W.modes.innerHTML = '';
    W.modes.append(b('cell', '▦ 場所をえらぶ'), b('tap', '👆 コートをタップ'));
  }
  /* コートの図（上 10.6 m まで）＋ 6つのマス（数字は「入った数/打った数」と成功率）。
     「場所をえらぶ」：マスがボタン。「コートをタップ」：図がボタン（マスは、すみに小さく数字だけ） */
  function drawCourt() {
    const g = P.game, W = P.W, ct = court(), cellMode = P.mode === 'cell';
    const G = PR.cells(g, P.no);
    const dots = BT.shotStats(g, { team: 0, no: P.no }).shots.filter((s) => !s.e.cell).map((s) => ({ x: s.x, y: s.y, made: s.made, color: g.teams[0].color }));
    const svg = BT.shot.court({ court: ct, shots: dots, label: cellMode ? 'コートの図（ゴールが上）' : 'コートの図（ゴールが上）。打った所をタップ',
      onTap: cellMode ? null : (x, y) => { P.pin = { x, y }; P.pinAt = 0; BT.ui.haptic(); draw(); } });
    const VW = C.W + 2 * PAD, VH = PR.VIEW_D + PAD;
    svg.setAttribute('viewBox', `${-PAD} ${-PAD} ${VW} ${VH}`);
    const px = (v) => (100 * (v * C.W + PAD) / VW).toFixed(3) + '%', py = (v) => (100 * (v * C.D + PAD) / VH).toFixed(3) + '%';
    const lw = (a, b) => (100 * (b - a) * C.W / VW).toFixed(3) + '%', lh = (a, b) => (100 * (b - a) * C.D / VH).toFixed(3) + '%';
    const flash = P.flash ? BT.findEvent(g, P.flash) : null;
    const flashCell = flash && BT.hasLoc(flash) ? (PR.NAMES[flash.cell] ? flash.cell : PR.cellAt(flash.x, flash.y, ct)) : null;
    const cell = (c) => {
      const name = PR.NAMES[c.id], on = cellMode && P.cell === c.id;
      const a = { class: ['pr-c', 'pr-lv-' + SC.stats.gridLevel(c, true), c.att ? '' : 'pr-zero', on ? 'on' : '', flashCell === c.id ? 'pr-pop' : ''].filter(Boolean).join(' '), dataset: { cell: c.id },
        style: { left: px(c.x0), top: py(c.y0), width: lw(c.x0, c.x1), height: lh(c.y0, c.y1) } };
      const inner = h('span', { class: 'pr-cin' }, h('small', { class: 'pr-cn' }, name), h('b', { class: 'pr-cv' }, c.att ? frac({ m: c.made, a: c.att }) : '–'), c.att ? h('small', { class: 'pr-cp' }, c.pct + '%') : null);
      if (!cellMode) return h('div', Object.assign(a, { role: 'img', 'aria-label': `${name}：${c.att ? `${c.made}/${c.att}・${c.pct}%` : 'なし'}` }), inner);
      return h('button', Object.assign(a, { type: 'button', 'aria-pressed': on ? 'true' : 'false', 'aria-label': `${name}：${c.att ? `${c.made}/${c.att}・${c.pct}%` : 'まだなし'}。${on ? '選んでいます' : 'ここを選ぶ'}`,
        onclick: () => { P.cell = on ? null : c.id; BT.ui.haptic(); draw(); } }), inner);
    };
    const layer = h('div', { class: 'pr-g6', id: 'prG6' }, G.cells.map(cell));
    if (!cellMode && P.pin) layer.append(h('i', { class: 'pr-pin', id: 'prPin', 'aria-hidden': 'true', style: { left: px(P.pin.x), top: py(P.pin.y) } }));
    W.court.innerHTML = '';
    W.court.dataset.mode = P.mode;
    W.court.append(svg, layer);
  }
  /* いまの場所（1行。せまい画面では、説明のほうを「…」で切る） */
  function drawWhere() {
    const W = P.W, ct = court();
    const off = (fn) => h('button', { class: 'linkbtn', id: 'prNoLoc', onclick: fn }, '場所を外す');
    const name = (...kids) => h('span', { class: 'pr-wname' }, '場所：', ...kids);
    const note = (txt) => h('span', { class: 'note' }, txt);
    W.where.innerHTML = '';
    if (P.mode === 'cell') {
      if (P.cell) W.where.append(name(h('b', { id: 'prWhereName' }, PR.NAMES[P.cell])), note('ここから続けて記録できます'), off(() => { P.cell = null; draw(); }));
      else W.where.append(note('場所を押してから ○ ×（押さなければ、場所なしで記録）'));
    } else if (P.pin) {
      const k = PR.kindAt(P.pin.x, P.pin.y, ct);
      W.where.append(name(h('b', { id: 'prWhereName' }, PR.NAMES[PR.cellAt(P.pin.x, P.pin.y, ct)]), ct === 'mini' ? '' : `（${LABEL[k]} の所）`), note('→ ○ か × を押す'), off(() => { P.pin = null; P.pinAt = 0; draw(); }));
    } else W.where.append(note('コートの、打った所をタップしてから ○ ×'));
  }
  /* 記録のボタン：上の段が ○（入った）・下の段が ×（外れ）。ミニバスは 3P なし。
     タップした所から見て、合うほう（2P か 3P）に印・合わないほうは うすく（押せる：線の近くは、見た人が決める） */
  function drawKeys() {
    const W = P.W, ct = court();
    const kinds = ['fg2'].concat(ct !== 'mini' ? ['fg3'] : [], withFt() ? ['ft'] : []);
    const sug = P.mode === 'tap' && P.pin ? PR.kindAt(P.pin.x, P.pin.y, ct) : null;
    const no3 = P.mode === 'cell' && !!P.cell && !PR.can3(P.cell, ct);
    const key = (kind, made) => {
      const type = kind + (made ? '' : 'x');
      const cls = ['pr-k', 'pr-k-' + kind, made ? 'made' : 'miss', sug && kind !== 'ft' ? (kind === sug ? 'sug' : 'dim') : ''].filter(Boolean).join(' ');
      const off = kind === 'fg3' && no3;
      return h('button', { type: 'button', class: cls, dataset: { key: type }, disabled: off, title: off ? 'ゴール下からの 3P は ありません' : null, 'aria-label': BT.TYPE[type].label + (off ? '（ゴール下からの 3P は ありません）' : ''), onclick: () => press(kind, made) },
        h('b', null, LABEL[kind]), h('i', { 'aria-hidden': 'true' }, made ? '○' : '×'));
    };
    W.keys.innerHTML = '';
    W.keys.style.setProperty('--pr-n', kinds.length);
    W.keys.append(...kinds.map((k) => key(k, true)), ...kinds.map((k) => key(k, false)));
  }
  function press(kind, made) {
    const g = P.game;
    if (!g) return;
    const o = { kind, made, no: P.no };
    if (kind !== 'ft') {
      /* 「コートをタップ」：場所つきで記録した すぐあとの もう1回（2度押し）は、場所なしの記録を足さない */
      if (P.mode === 'tap' && !P.pin && Date.now() - P.pinAt < PR.DOUBLE_MS) return;
      if (P.mode === 'tap') { if (P.pin) { o.x = P.pin.x; o.y = P.pin.y; P.pinAt = Date.now(); } }
      else if (P.cell) { if (kind === 'fg3' && !PR.can3(P.cell, court())) return; o.cell = P.cell; }
    }
    const e = PR.record(g, o);
    if (kind !== 'ft' && P.mode === 'tap') P.pin = null;          // タップの場所は、1本ごと
    P.flash = e.id;
    save();
    BT.ui.haptic();
    draw();
  }
  const lastEvent = (g) => (g.events.length ? g.events[g.events.length - 1] : null);
  function eventText(g, e) {
    const d = BT.TYPE[e.type] || { label: e.type };
    const place = PR.placeName(e, court());
    return [whoText(g, e.no), d.label, place ? `（${place}）` : ''].filter(Boolean).join(' ');
  }
  function drawLast() {
    const g = P.game, W = P.W, e = lastEvent(g), n = g.events.length;
    const d = e ? BT.TYPE[e.type] : null;
    W.last.innerHTML = '';
    W.last.append(
      h('span', { class: 'pr-lasttext' + (e && P.flash === e.id ? ' pr-new' : ''), id: 'prLastText' },
        e ? [h('i', { class: d && d.made ? 'ok' : 'ng', 'aria-hidden': 'true' }, d && d.made ? '○' : '×'), eventText(g, e)] : h('span', { class: 'note' }, 'まだ記録はありません')),
      h('button', { class: 'btn small', id: 'prUndo', disabled: !e, onclick: undo }, '↶ 取り消す'),
      h('button', { class: 'btn small', id: 'prList', disabled: !n, 'aria-label': `記録の一覧（${n}件）`, onclick: openList }, `一覧 ${n}`));
  }
  function undo() {
    const g = P.game, e = g && lastEvent(g);
    if (!e) return;
    BT.removeEvent(g, e.id);
    save();
    draw();
  }
  /* 人ごとの表（2人ぶん以上の行があるとき）。行を押すと、その人に切りかえる */
  function drawTable() {
    const g = P.game, W = P.W, T = PR.table(g);
    W.table.innerHTML = '';
    const rows = T.rows.concat(T.unknown ? [T.unknown] : []);
    if (!T.rows.length || rows.length < 2) return;
    const three = court() !== 'mini' || T.total.fg3.a > 0, ft = withFt() || T.total.ft.a > 0;
    const cellOf = (s) => h('td', null, s.a ? [frac(s), h('small', null, ' ' + BT.pct(s.m, s.a))] : '–');
    const line = (r, cls, lab, no) => h('tr', { class: [cls, no !== undefined && P.no === no ? 'on' : ''].filter(Boolean).join(' ') || null, dataset: no !== undefined ? { row: no == null ? '' : no } : {}, tabindex: no !== undefined ? '0' : null,
      onclick: no !== undefined ? () => { P.no = no; draw(); } : null, onkeydown: no !== undefined ? (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); P.no = no; draw(); } } : null },
      h('th', null, lab), cellOf(r.fg), cellOf(r.fg2), three ? cellOf(r.fg3) : null, ft ? cellOf(r.ft) : null);
    W.table.append(h('table', { class: 'pr-table' },
      h('thead', null, h('tr', null, h('th', null, '人'), h('th', null, 'シュート'), h('th', null, '2P'), three ? h('th', null, '3P') : null, ft ? h('th', null, 'FT') : null)),
      h('tbody', null, T.rows.map((r) => line(r, 'pr-tr', whoText(g, r.no), r.no)), T.unknown ? line(T.unknown, 'pr-tr pr-un', '番号なし') : null, line(T.total, 'pr-tt', '全員', null))),
      h('p', { class: 'note' }, '数字は「入った数/打った数」と成功率。行を押すと、その人の集計に変わります。'));
  }

  /* ---------- 記録の一覧（直す・消す） ---------- */
  function openList() {
    const g = P.game;
    if (!g) return;
    const body = h('div', { class: 'pr-list', id: 'prListBody' });
    const clock = (e) => (g.startedAt ? BT.hmsAt(g.startedAt + e.t * 1000, g.tz).slice(0, 5) : '');
    const drawL = () => {
      body.innerHTML = '';
      if (!g.events.length) { body.append(h('p', { class: 'note' }, 'まだ記録はありません')); return; }
      body.append(h('p', { class: 'note' }, '新しいものが上。○ と × の入れかえ・消すことができます。'));
      g.events.slice().reverse().forEach((e) => {
        const d = BT.TYPE[e.type] || {};
        body.append(h('div', { class: 'pr-lrow', dataset: { id: e.id } },
          h('span', { class: 'pr-lt' }, clock(e)), h('i', { class: d.made ? 'ok' : 'ng', 'aria-hidden': 'true' }, d.made ? '○' : '×'), h('span', { class: 'pr-ln' }, eventText(g, e)),
          h('button', { class: 'btn small', dataset: { flip: e.id }, onclick: () => { PR.flip(e); save(); draw(); drawL(); } }, d.made ? '× にする' : '○ にする'),
          h('button', { class: 'btn small danger', dataset: { del: e.id }, onclick: () => { BT.removeEvent(g, e.id); save(); draw(); drawL(); } }, '消す')));
      });
    };
    drawL();
    BT.ui.sheet({ title: '記録の一覧', wide: true, body });
  }

  /* ---------- 設定（名前・人・コート・データ） ---------- */
  function openSettings(focus) {
    const g = P.game;
    if (!g) return;
    const t = g.teams[0];
    const changed = () => { g.setup = true; save(); draw(); };          // setup：自分で入れた練習（0本でも、ホームへ戻るときに消さない）
    const name = h('input', { type: 'text', id: 'prName', maxlength: 40, value: g.title || '', placeholder: '例：シューティング・5対5', autocomplete: 'off', oninput: (e) => { g.title = e.target.value.trim().slice(0, 40); changed(); } });          // 1文字ごとに保存（小窓を「戻る」で閉じても、消えない）
    /* 人：背番号をタップで入れたり外したり（試合の設定と同じ部品）。名前は、なくてもよい */
    const namesBox = h('div', { class: 'sc-nameswrap' });
    const drawNames = () => {
      namesBox.innerHTML = '';
      if (t.players.length) namesBox.append(h('div', { class: 'sc-names' }, t.players.map((p) => h('label', null, h('b', null, '#' + p.no), h('input', { type: 'text', maxlength: 12, value: p.name || '', placeholder: '名前', dataset: { pname: p.no }, oninput: (e) => { p.name = e.target.value.trim().slice(0, 12); changed(); } })))));
    };
    const grid = app.ui.noGrid(() => t.players.map((p) => p.no), (list) => { t.players = BT.playersFromNos(list, t.players); changed(); drawNames(); });
    drawNames();
    const out = async (fname, blob) => { const r = await BT.ui.shareOrDownload(fname, blob, BT.ui.canShareFiles()); if (r === 'downloaded') BT.ui.toast(`保存しました：${fname}`, 'ok', 4000); };
    const base = ['練習', g.date, BT.safeName(g.title)].filter(Boolean).join('_');
    const body = h('div', { class: 'settings sc-settings pr-settings' },
      h('section', { class: 'field sc-sec', id: 'prSec-name' }, h('span', null, '📝 練習の名前'), name),
      h('section', { class: 'field sc-sec', id: 'prSec-who' }, h('span', null, '👥 人ごとに分ける（背番号）'),
        h('small', { class: 'note' }, '背番号をタップで入れたり外したりできます。入れると、画面の上で「だれの記録か」を選べます。1人で使うときは、なくてもかまいません。'), grid.el, namesBox),
      h('section', { class: 'field sc-sec', id: 'prSec-court' }, h('span', null, '🏀 コートと、記録するもの'),
        app.ui.choice(court(), [['std', 'ふつう'], ['mini', 'ミニバス（3P なし）']], (v) => { g.court = v; changed(); openSettings(); }, 'prcourt'),
        h('label', { class: 'chk' }, h('input', { type: 'checkbox', id: 'prFt', checked: withFt(), onchange: (e) => { prefs().ft = e.target.checked; savePrefs(); draw(); } }), 'フリースロー（FT）も記録する')),
      h('section', { class: 'field sc-sec', id: 'prSec-data' }, h('span', null, '💾 データ'),
        h('div', { class: 'row' },
          h('button', { class: 'btn small', id: 'prExpCsv', onclick: () => out(base + '_一覧.csv', new Blob(['﻿' + BT.eventsCSV(g)], { type: 'text/csv' })) }, '📋 記録の一覧（CSV）'),
          h('button', { class: 'btn small', id: 'prExpJson', onclick: () => out(base + '.json', new Blob([JSON.stringify(BT.exportData(g), null, 1)], { type: 'application/json' })) }, '🗂 記録のファイル（JSON）'),
          h('button', { class: 'btn small danger', id: 'prDel', onclick: () => BT.ui.confirm('この練習の記録を消しますか？', `${md(g.date)} ${PR.title(g)}（${g.events.length}本）を、この端末から消します。`, '消す', () => { const id = g.id; P.game = null; SC.store.deleteGame(id); app.goHome(); BT.ui.toast('消しました', 'ok'); }, true) }, '🗑 この練習を消す')),
        h('p', { class: 'note' }, '記録は、この端末のブラウザの中に保存します。記録のファイル（JSON）は、ホームの「📂 記録のファイルを開く」で開き直せます。')));
    const s = BT.ui.sheet({ title: '練習の設定', wide: true, body });
    if (focus) { const el = document.getElementById('prSec-' + focus); if (el && el.scrollIntoView) el.scrollIntoView(); }
    return s;
  }

  /* ---------- ホーム：入り口と、これまでの練習 ---------- */
  app.on('leave', leave);
  app.on('home', () => {
    P.game = null; P.W = null;
    const box = $('#scHomePractice');
    if (box) {
      box.innerHTML = '';
      box.append(h('button', { class: 'sc-demo pr-entry', id: 'prStart', onclick: start },
        h('span', { class: 'mi', 'aria-hidden': 'true' }, '📝'),
        h('span', { class: 'mt' }, h('b', null, '練習のシュート記録'), h('small', null, '動画なし。練習を見ながら、場所と ○× をタップ。場所ごと・人ごとの集計が、その場で見られます'))));
    }
    const lb = $('#scHomePracticeList');
    const list = SC.store.games().filter((x) => x.practice);
    if (lb && list.length) {
      const row = (x) => {
        const pr = x.pr || { fg: [0, 0], ft: [0, 0], people: 0 };
        return h('button', { class: 'sc-game pr-game', dataset: { id: x.id }, onclick: () => openId(x.id) },
          h('span', { class: 'when' }, x.date),
          h('span', { class: 'vs' }, x.title || '練習', h('b', null, ` ${pr.fg[0]}/${pr.fg[1]} `), BT.pct(pr.fg[0], pr.fg[1])),
          h('small', { class: 'note' }, [`シュート ${pr.fg[1]}本`, pr.ft[1] ? `FT ${pr.ft[0]}/${pr.ft[1]}` : '', pr.people ? `${pr.people}人` : ''].filter(Boolean).join('・')),
          h('span', { class: 'arr', 'aria-hidden': 'true' }, '›'));
      };
      lb.innerHTML = '';
      lb.append(h('section', { class: 'card' }, h('h2', null, 'これまでの練習'), h('div', { class: 'sc-games', id: 'prGames' }, list.map(row)),
        h('p', { class: 'note' }, '押すと、集計が開きます。続きから記録もできます。')));
    }
  });

  Object.assign(PR, { start, open, openId, openSettings, openList, draw });
})(typeof window !== 'undefined' ? window : globalThis);
