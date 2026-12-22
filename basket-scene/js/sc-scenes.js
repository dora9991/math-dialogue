/* バスケ シーン — タブ「② 場面」
   記録した 1 つのプレー ＝ 1 つの場面。記録の時刻は動画の時刻なので、時刻あわせは いらない。
   場面の長さ：[t − 前, t + 後]（前・後は 設定の prefs.win。BS.taplog.winFor）を、動画の長さの中に収める。そこに、場面ごとの手直しを足す。
   つないだ動画（js/sc-chain.js）：場面は、その記録が入っている動画の中に収める（前のピリオドの動画には、はみ出さない）。
     続けて再生・1本の動画でも、動画をまたいで場面をつなげない。その動画を いま選んでいない場面は、とばす。

   ■ 試合に保存するもの（なくてよい。0 に戻ったら消す）
     game.sceneAdj = { [記録の id]: { d0, d1 } }   はじめ・おわりに足す秒（− で前へ・＋ で後ろへ）
     game.sceneOff = { [記録の id]: true }         「続けて再生」「1本の動画」から外した場面

   ■ ほかのタブから使えるもの
     SC.scenes.list(filter)   → 場面の配列（下の scene の形。filter は下の「しぼりこみ」。null は全部）
     SC.scenes.windowOf(ev)   → { t0, t1 }（その記録の場面の、はじめ・おわり。動画の秒）
     SC.app.setTab('scenes', { filter, title, play: 'first' | 'reel' | null, focus: 'e12', newest, reel（場面集の id。js/sc-reels.js）})
     SC.scenes.scene(id)      → その記録の場面（下の scene の形）| null / adjust(id)：長さの手直しの小窓 / exportOne(id)：その場面だけを動画にする / redraw()：描き直す（場面の編集。js/sc-edit.js）
     SC.scenes.current()      → いまの { f（しぼりこみ）, title, reel, newest }
   しぼりこみ（filter）：{ types: [BT.TYPE の id] | null, nos: ['7', ''（番号なし）] | null, onos: （相手の背番号。形は nos と同じ）| null, team: 0 | 1 | null, ids: [記録の id] | null, tags: [タグの id（下の TAGS）] | null,
       defs: [守り方の名前, ''（決めていない）] | null（その記録の時刻の守り方。js/sc-def.js） }
     team が 0・1 のときは、チームなしの記録（★ など）は入らない。nos は自分のチームの選手・onos は相手の選手（両方なら、どちらかの選手）。
     tags：ボタン（タグ）で しぼるとき。入れたタグの どれかに当てはまる場面が出る（何も入れていなければ すべて）：
       ['reb'] ＝ リバウンドだけ・['opp2'] ＝ 相手に入れられた 2点だけ・['reb', 'opp2'] ＝ そのどちらも。nos・ids・types とは「かつ」。
     外から来る { types, team }（スタッツの「場面へ」など）は、ぴったり合うタグがあれば、タグの形（tags）に直して見せる（lift）。

   DOM なしの部分（SC.scenes.core）は、node のテストからも読める（tests/unit-scenes.cjs）。 */
(function (root) {
  'use strict';
  const BT = root.BT, BS = root.BS;
  const SC = root.SC = root.SC || {};
  const TL = BS.taplog;

  /* ================= 画面を持たない部分 ================= */
  const SCORE = ['fg2', 'fg3', 'ft'], MISS = ['fg2x', 'fg3x', 'ftx'];
  /* しぼりこみのタグ（プレー）。押すと入れる・もう一度押すと外す。入れたタグの どれかに当てはまる場面が出る（何も入れていなければ すべて）。ある記録のものだけを出す。
     [id, ボタンの字, 記録の種類, チーム（0 自分・1 相手・null は問わない）, 呼び名（なければ ボタンの字）]。
     相手の記録は、ふだんは得点（2点・3点・FT）だけ。相手も くわしく記録したときは、シュート失敗・リバウンドなども出る。ボタンは「相手」の列に出す */
  const TAGS = [
    ['score', '得点', SCORE, 0], ['p2', '2点', ['fg2'], 0], ['p3', '3点', ['fg3'], 0], ['pft', 'FT', ['ft'], 0], ['shot', 'シュート', SCORE.concat(MISS), 0], ['miss', 'シュート失敗', MISS, 0],
    ['reb', 'リバウンド', ['reb', 'oreb', 'dreb'], 0], ['ast', 'アシスト', ['ast'], 0], ['stl', 'スティール', ['stl'], 0], ['blk', 'ブロック', ['blk'], 0], ['tov', 'ターンオーバー', ['tov'], 0],
    ['foul', 'ファウル', ['foul'], 0], ['pass', 'パスミス', ['pass'], null], ['mark', '★', ['mark'], null],
    ['opp', '得点', SCORE, 1, '相手の得点'], ['opp2', '2点', ['fg2'], 1, '相手の2点'], ['opp3', '3点', ['fg3'], 1, '相手の3点'], ['oppft', 'FT', ['ft'], 1, '相手のFT'],
    ['oppmiss', 'シュート失敗', MISS, 1, '相手のシュート失敗'], ['oppreb', 'リバウンド', ['reb', 'oreb', 'dreb'], 1, '相手のリバウンド'], ['oppast', 'アシスト', ['ast'], 1, '相手のアシスト'],
    ['oppstl', 'スティール', ['stl'], 1, '相手のスティール'], ['oppblk', 'ブロック', ['blk'], 1, '相手のブロック'], ['opptov', 'ターンオーバー', ['tov'], 1, '相手のターンオーバー'], ['oppfoul', 'ファウル', ['foul'], 1, '相手のファウル']
  ].map(([id, label, types, team, name]) => ({ id, label, types, team, name: name || label }));
  const TAGMAP = {};
  TAGS.forEach((t) => { TAGMAP[t.id] = t; });
  /* 設定の「プレーごとに変える」の並び（まとまりは BS.taplog.TYPES の grp） */
  const WGROUPS = [['score', '得点'], ['miss', 'シュート失敗'], ['reb', 'リバウンド'], ['ast', 'アシスト'], ['stl', 'スティール'], ['blk', 'ブロック'],
    ['tov', 'ターンオーバー'], ['foul', 'ファウル'], ['pass', 'パスミス'], ['mark', '★ あとで見る']];
  const LIM = { lead: 30, lag: 15 };
  const MIN_LEN = 1;
  const r2 = (v) => Math.round(v * 100) / 100;
  const grpOf = (type) => (TL.TYPES[type] || {}).grp || 'mark';
  const isPlay = (e) => !!(e && e.type !== 'period' && TL.TYPES[e.type] && BT.TYPE[e.type]);
  const noKey = (e) => (e.no == null ? '' : String(e.no));

  /* 秒 → 「12秒」「1分24秒」「1時間2分」 */
  function fmtLen(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    if (s < 60) return s + '秒';
    if (s >= 3600) { const hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60); return hh + '時間' + (mm ? mm + '分' : ''); }
    const m = Math.floor(s / 60), r = s % 60;
    return m + '分' + (r ? r + '秒' : '');
  }

  /* しぼりこみをそろえる（形の合わないものは「なし」＝全部） */
  function cleanFilter(f) {
    const o = f || {};
    const types = Array.isArray(o.types) && o.types.length ? o.types.filter((t) => TL.TYPES[t]).map(String) : null;
    const nos = Array.isArray(o.nos) && o.nos.length ? o.nos.map((n) => (n == null ? '' : String(n))) : null;
    const onos = Array.isArray(o.onos) && o.onos.length ? o.onos.map((n) => (n == null ? '' : String(n))) : null;
    const team = o.team === 0 || o.team === 1 ? o.team : null;
    const ids = Array.isArray(o.ids) ? o.ids.map(String) : null;          // 記録の id の並び（「この場所のシュート」など、プレーや選手では言えない しぼりこみ。空の並びは「0 場面」）
    const tags = Array.isArray(o.tags) ? o.tags.map(String).filter((t) => TAGMAP[t]).filter((t, i, a) => a.indexOf(t) === i) : [];          // タグ（ボタン）のしぼりこみ
    const defs = Array.isArray(o.defs) && o.defs.length ? o.defs.map((d) => (d == null ? '' : String(d))).filter((d, i, a) => a.indexOf(d) === i) : null;          // 守り方（その時刻の）
    return { types: types && types.length ? types : null, nos, onos, team, ids, tags: tags.length ? tags : null, defs };
  }
  /* その時刻の守り方（決めていなければ ''） */
  const defAt = (game, t) => { const d = SC.def && game ? SC.def.core.at(game, t) : null; return d == null ? '' : d; };
  const tagHit = (t, e) => !!t && t.types.indexOf(e.type) >= 0 && (t.team == null || e.team === t.team);
  /* その記録が、しぼりこみに入るか（守り方 defs で しぼるときは、game も） */
  function pass(e, f, game) {
    if (!f) return true;
    if (f.defs && game && f.defs.indexOf(defAt(game, e.t)) < 0) return false;
    if (f.ids && f.ids.indexOf(e.id) < 0) return false;
    if (f.team === 0 || f.team === 1) { if (e.team !== f.team) return false; }      // ★（チームなし）は、team が null のときだけ
    if (f.tags && !f.tags.some((t) => tagHit(TAGMAP[t], e))) return false;
    if (f.types && f.types.indexOf(e.type) < 0) return false;
    if (f.nos || f.onos) {          // 選手：自分の #4・相手の #7 … の どれか
      const k = noKey(e);
      if (!((e.team === 0 && f.nos && f.nos.indexOf(k) >= 0) || (e.team === 1 && f.onos && f.onos.indexOf(k) >= 0))) return false;
    }
    return true;
  }

  /* その記録の場面が、はみ出してはいけない範囲 { i（何本目の動画か）, lo, hi }。動画が 1本なら [0, dur]（dur が 0 なら、おわりは切らない） */
  function spanOf(game, t, dur) {
    if (SC.chain) return SC.chain.span(game, t, dur);
    return { i: 0, lo: 0, hi: dur > 0 ? dur : Infinity };
  }
  /* 1つの記録の場面の時刻。dur：動画の長さ（つないだ動画なら、ぜんぶの長さ。0 なら分からない＝おわりは切らない） */
  function windowOf(game, prefs, e, dur) {
    const w = TL.winFor(prefs && prefs.win, grpOf(e.type));
    const a = (game && game.sceneAdj && game.sceneAdj[e.id]) || null;
    const d0 = a && isFinite(a.d0) ? +a.d0 : 0, d1 = a && isFinite(a.d1) ? +a.d1 : 0;
    const sp = spanOf(game, e.t, dur), lo = sp.lo, end = sp.hi;
    let t0 = BT.clamp(e.t - w.lead + d0, lo, end), t1 = BT.clamp(e.t + w.lag + d1, lo, end);
    if (t1 < t0 + 0.5) { t1 = Math.min(end, t0 + 0.5); if (t1 < t0 + 0.5) t0 = Math.max(lo, t1 - 0.5); }
    return { t0: r2(t0), t1: r2(t1), lead: w.lead, lag: w.lag, d0, d1, part: sp.i, lo, hi: end };
  }
  /* はじめのまま（手直しなし）の時刻 */
  function baseWindow(game, prefs, e, dur) { return windowOf({ sceneAdj: null, parts: game && game.parts }, prefs, e, dur); }

  /* 1つの場面：
     { id, t, type, grp, team, no, period, who（「#7 たけし」| ''）, what（「2P成功」・相手は「相手の得点（2点）」）,
       label（書き出しの札：「#7 たけし 2P成功」「ヒガシの得点（2点）」）, sub（「1Q 2:15」）, color,
       t0, t1, len, lead, lag, adj（{ d0, d1 } | null）, on（false なら外した場面）, part（何本目の動画か。0 から） } */
  function scene(game, prefs, e, dur) {
    const d = BT.TYPE[e.type];
    const tm = e.team === 0 || e.team === 1 ? e.team : null;
    const nm = tm != null && e.no != null ? BT.playerName(game, tm, e.no) : '';
    const who = tm != null && e.no != null ? '#' + e.no + (nm ? ' ' + nm : '') : '';
    const oppPts = tm === 1 && d.pts > 0;
    const what = oppPts ? `相手の得点（${d.pts}点）` : tm === 1 ? `相手の${d.label}` : d.label;
    const label = oppPts ? `${BT.teamName(game, 1)}${who ? ' ' + who + ' ' : ''}の得点（${d.pts}点）` : tm === 1 ? `${BT.teamName(game, 1)} ${BT.eventText(game, e)}` : BT.eventText(game, e);
    const period = BT.periodAt(game, e.t);
    const w = windowOf(game, prefs, e, dur);
    const adj = game.sceneAdj && game.sceneAdj[e.id] ? { d0: w.d0, d1: w.d1 } : null;
    const color = tm === 1 ? (game.teams[1] && game.teams[1].color) || '#d93636' : tm === 0 ? (game.teams[0] && game.teams[0].color) || '#2f6fed' : '#facc15';
    return { id: e.id, t: e.t, type: e.type, grp: grpOf(e.type), team: tm, no: e.no == null ? null : String(e.no), period, who, what, label,
      sub: `${BT.periodLabel(period)} ${BT.fmtTime(e.t)}`, color, t0: w.t0, t1: w.t1, len: r2(w.t1 - w.t0), lead: w.lead, lag: w.lag, adj,
      on: !(game.sceneOff && game.sceneOff[e.id]), part: w.part, def: SC.def && SC.def.core.has(game) ? defAt(game, e.t) : null };
  }
  /* しぼりこんだ場面（動画の時刻の順） */
  function list(game, prefs, filter, dur) {
    if (!game) return [];
    const f = filter ? cleanFilter(filter) : null;
    return BT.sorted(game).filter((e) => isPlay(e) && pass(e, f, game)).map((e) => scene(game, prefs, e, dur));
  }
  /* 続けて再生・書き出しの区間（外した場面は入れない。重なる場面は1つにつなぐ：BS.taplog.reel）
     札：つないだときは「#7 2P失敗 → #5 リバウンド」（3つ以上は「… ほか2」） */
  function reelOf(scenes, maxLen) {
    const byId = {}, groups = {};
    (scenes || []).forEach((s) => { byId[s.id] = s; const k = s.part || 0; (groups[k] = groups[k] || []).push(s); });
    // つないだ動画：動画ごとに つなぐ（動画をまたいで、場面を 1つにしない）
    const segs = [];
    Object.keys(groups).map(Number).sort((a, b) => a - b).forEach((k) => { TL.reel(groups[k], maxLen || 24).forEach((seg) => segs.push(seg)); });
    return segs.map((seg) => {
      const ms = seg.ids.map((id) => byId[id]).filter(Boolean);
      const label = ms.length <= 1 ? seg.label : ms.length === 2 ? ms[0].label + ' → ' + ms[1].label : `${ms[0].label} ほか${ms.length - 1}`;
      return Object.assign(seg, { label, t0: r2(seg.t0), t1: r2(seg.t1) });
    });
  }
  /* 続けて見たときの長さ（秒） */
  function total(scenes, maxLen) { return r2(reelOf(scenes, maxLen).reduce((s, x) => s + (x.t1 - x.t0), 0)); }

  /* 手直し：場面のはじめ（k = 'd0'）・おわり（'d1'）を、いまの所から delta 秒動かす。0 に戻ったら消す */
  function adjust(game, prefs, id, k, delta, dur) {
    const e = BT.findEvent(game, id);
    if (!e) return false;
    const w = windowOf(game, prefs, e, dur), b = baseWindow(game, prefs, e, dur);
    const end = w.hi;
    let v;
    if (k === 'd0') {
      const t0 = w.t0 + delta;
      if (t0 < w.lo - 1e-6 || t0 > w.t1 - MIN_LEN + 1e-6) return false;
      v = Math.abs(t0 - b.t0) < 0.05 ? 0 : t0 - (e.t - w.lead);       // はじめのままに戻ったら 0
    } else {
      const t1 = w.t1 + delta;
      if (t1 > end + 1e-6 || t1 < w.t0 + MIN_LEN - 1e-6) return false;
      v = Math.abs(t1 - b.t1) < 0.05 ? 0 : t1 - (e.t + w.lag);
    }
    const A = game.sceneAdj = game.sceneAdj || {};
    const cur = Object.assign({ d0: 0, d1: 0 }, A[id]);
    cur[k] = r2(v);
    if (Math.abs(cur.d0) < 0.05 && Math.abs(cur.d1) < 0.05) delete A[id]; else A[id] = { d0: r2(cur.d0), d1: r2(cur.d1) };
    if (!Object.keys(A).length) delete game.sceneAdj;
    return true;
  }
  /* その場面で、はじめ・おわりを動かせるか（{ s0m, s0p, s1m, s1p }） */
  function canAdjust(game, prefs, e, dur) {
    const w = windowOf(game, prefs, e, dur), end = w.hi;
    return { s0m: w.t0 - 1 >= w.lo - 1e-6, s0p: w.t0 + 1 <= w.t1 - MIN_LEN + 1e-6, s1m: w.t1 - 1 >= w.t0 + MIN_LEN - 1e-6, s1p: w.t1 + 1 <= end + 1e-6 };
  }
  function resetAdj(game, id) { if (game.sceneAdj) { delete game.sceneAdj[id]; if (!Object.keys(game.sceneAdj).length) delete game.sceneAdj; } }
  function setOff(game, id, off) {
    if (off) { game.sceneOff = game.sceneOff || {}; game.sceneOff[id] = true; return; }
    if (game.sceneOff) { delete game.sceneOff[id]; if (!Object.keys(game.sceneOff).length) delete game.sceneOff; }
  }

  /* 外から来た { types, team }（スタッツの「場面へ」など）を、タグの形（tags）にする。ぴったり合うものだけ（合わなければ、そのまま：types・team で しぼる） */
  const sameSet = (a, b) => (!a && !b) || (!!a && !!b && a.length === b.length && a.every((x) => b.indexOf(x) >= 0));
  function lift(f) {
    const o = cleanFilter(f);
    if (o.types && !o.tags) {
      const t = TAGS.find((x) => sameSet(x.types, o.types) && x.team === (o.team === 0 || o.team === 1 ? o.team : null));
      if (t) { o.tags = [t.id]; o.types = null; o.team = null; }
    }
    return o;
  }
  /* しぼりこみのボタン：プレー（すべて ＋ タグ。ある記録のものだけ。opp：相手の列）と、選手（#4・#7…・番号なし）、守り方（印のある試合だけ）。
     どの数も、ほかの しぼりこみの中での数（そのボタンを入れたら 出る場面の数）。order：守り方の名前の並び（設定。なければ 使った順） */
  function chips(game, f, order) {
    const ev = game ? game.events.filter(isPlay) : [];
    const cnt = (ff) => ev.filter((e) => pass(e, ff, game)).length;
    const base = Object.assign({}, f, { ids: null });
    const plays = [{ id: 'all', label: 'すべて', name: 'すべて', types: null, opp: false, n: cnt(Object.assign({}, base, { types: null, team: null, tags: null })), on: !f.ids && !f.tags && !f.types && f.team == null }]
      .concat(TAGS.map((t) => ({ id: t.id, label: t.label, name: t.name, types: t.types, opp: t.team === 1, n: cnt(Object.assign({}, base, { types: null, team: null, tags: [t.id] })),
        on: !f.ids && !!f.tags && f.tags.indexOf(t.id) >= 0, exists: cnt({ tags: [t.id] }) > 0 || (!!f.tags && f.tags.indexOf(t.id) >= 0) }))
        .filter((c) => c.exists));
    const ours = ev.filter((e) => e.team === 0);
    const nos = BT.sortNos(Array.from(new Set(ours.filter((e) => e.no != null).map((e) => String(e.no)))));
    const players = [];
    const pn = (list) => cnt(Object.assign({}, base, { nos: list }));
    if (nos.length) {
      players.push({ key: 'all', label: '全員', nos: null, n: cnt(Object.assign({}, base, { nos: null, onos: null })), on: !f.nos && !f.onos && !f.ids });
      nos.forEach((no) => players.push({ key: no, label: '#' + no, name: BT.playerName(game, 0, no), nos: [no], n: pn([no]), on: !f.ids && !!f.nos && f.nos.indexOf(no) >= 0 }));
      if (ours.some((e) => e.no == null)) players.push({ key: 'none', label: '番号なし', nos: [''], n: pn(['']), on: !f.ids && !!f.nos && f.nos.indexOf('') >= 0 });
    }
    // 相手の選手（相手の記録に 背番号があるときだけ）
    const theirs = ev.filter((e) => e.team === 1);
    const onos = BT.sortNos(Array.from(new Set(theirs.filter((e) => e.no != null).map((e) => String(e.no)))));
    const oplayers = [];
    const on = (list) => cnt(Object.assign({}, base, { onos: list }));
    if (onos.length) {
      onos.forEach((no) => oplayers.push({ key: no, label: '#' + no, name: BT.playerName(game, 1, no), onos: [no], n: on([no]), on: !f.ids && !!f.onos && f.onos.indexOf(no) >= 0 }));
      if (theirs.some((e) => e.no == null)) oplayers.push({ key: 'none', label: '番号なし', onos: [''], n: on(['']), on: !f.ids && !!f.onos && f.onos.indexOf('') >= 0 });
    }
    // 守り方（印のある試合だけ）：設定の並び → この試合で使った ほかの名前 → 決めていない（その時間に記録があれば）
    const defs = [];
    if (SC.def && SC.def.core.has(game)) {
      const names = (order || []).slice();
      game.defense.marks.forEach((m) => { if (names.indexOf(m.d) < 0) names.push(m.d); });
      const used = new Set(ev.map((e) => defAt(game, e.t)));
      const dn = (k) => cnt(Object.assign({}, base, { defs: [k] }));
      names.filter((d) => used.has(d) || (f.defs && f.defs.indexOf(d) >= 0)).forEach((d) => defs.push({ key: d, label: d, defs: [d], n: dn(d), on: !f.ids && !!f.defs && f.defs.indexOf(d) >= 0 }));
      if (used.has('')) defs.push({ key: '', label: '決めていない', defs: [''], n: dn(''), on: !f.ids && !!f.defs && f.defs.indexOf('') >= 0 });
    }
    return { plays, players, oplayers, defs };
  }
  /* しぼりこみの呼び名：「#7 の 得点」「相手の2点」「リバウンド・相手の2点」「すべて」 */
  function describe(game, f) {
    const nm = (n) => (n === '' ? '番号なし' : '#' + n + (game && BT.playerName(game, 0, n) ? ' ' + BT.playerName(game, 0, n) : ''));
    const onm = (n) => '相手 ' + (n === '' ? '番号なし' : '#' + n + (game && BT.playerName(game, 1, n) ? ' ' + BT.playerName(game, 1, n) : ''));
    const who = (f.nos ? f.nos.map(nm) : []).concat(f.onos ? f.onos.map(onm) : []).join('・');
    let what = '';
    if (f.tags) what = TAGS.filter((t) => f.tags.indexOf(t.id) >= 0).map((t) => t.name).join('・');
    else if (f.types) {
      const c = TAGS.find((p) => sameSet(p.types, f.types) && p.team === (f.team === 0 || f.team === 1 ? f.team : null));
      what = c ? c.name : f.types.map((t) => (BT.TYPE[t] && (BT.TYPE[t].short || BT.TYPE[t].label)) || t).join('・');
      if (!c && f.team === 1) what = '相手の ' + what;
    }
    const rest = [who, what].filter(Boolean).join(' の ');
    const when = f.defs ? f.defs.map((d) => (d === '' ? '守り方を決めていない' : d)).join('・') + ' のとき' : '';
    if (when) return rest ? `${when}の ${rest}` : when;
    return rest || (f.ids ? 'えらんだ場面' : 'すべて');
  }

  const core = { TAGS, WGROUPS, LIM, fmtLen, cleanFilter, lift, pass, windowOf, baseWindow, scene, list, reelOf, total, adjust, canAdjust, resetAdj, setOff, chips, describe };
  SC.scenes = { core };
  if (!SC.app || typeof document === 'undefined') return;

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, { h } = BT.ui;
  const ALL = () => ({ types: null, nos: null, onos: null, team: null, ids: null, tags: null, defs: null });
  const st = { el: null, f: ALL(), title: null, dirty: true, play: null, exp: null, out: null, byOpen: false, newest: false, reel: null };          // reel：いま出している場面集（js/sc-reels.js）
  let E = {};
  let token = 0;
  const visible = () => !!(st.el && S.tab === 'scenes' && S.W);
  // newest：新しい順に並べる・続けて見る（撮りながら記録の「⏪ 直近の失点」。外から来た しぼりこみ のあいだだけ）
  const newest = () => !!(st.newest && st.title);
  const scenesNow = () => { const l = list(S.game, S.prefs, st.f, A.dur()); return newest() ? l.reverse() : l; };
  const reelNow = (on) => { const r = reelOf(on, S.prefs.reelMax); return newest() ? r.reverse() : r; };
  const toast = BT.ui.toast;

  /* ---------- 描く ---------- */
  function mount(el) {
    st.el = el; E = {};
    stopPlay(false);
    el.innerHTML = '';
    el.classList.add('sn-pane');
    st.dirty = true;
    render();
  }
  function render() {
    const el = st.el, g = S.game;
    if (!el || !g) return;
    st.dirty = false;
    if (SC.edit && SC.edit.isOn()) { E = {}; SC.edit.render(el); return; }          // 1つの場面を編集している（js/sc-edit.js）
    const keep = el.scrollTop;
    el.innerHTML = '';
    E = { rows: new Map() };
    const all = g.events.filter(isPlay);
    if (!all.length) {
      el.append(h('div', { class: 'sn-empty', id: 'snEmpty' },
        h('div', { class: 'sn-empty-ic', 'aria-hidden': 'true' }, '🎞'),
        h('b', null, 'まだ場面はありません'),
        h('p', null, '「① 記録」で、動画を見ながらプレーをタップすると、その場面が ここに並びます。'),
        h('button', { class: 'btn primary', id: 'snGoTap', onclick: () => A.setTab('tap') }, '① 記録へ')));
      return;
    }
    const vid = A.hasVideo();
    const scs = scenesNow();
    const C = chips(g, st.f, SC.def && SC.def.list ? SC.def.list() : null);
    const wrap = h('div', { class: 'sn-wrap' });
    if (!vid) {
      wrap.append(h('div', { class: 'sn-banner', id: 'snBanner' },
        h('p', null, h('b', null, '🎬 動画を選ぶと、場面を見られます')),
        h('button', { class: 'btn primary', id: 'snPickVideo', onclick: () => A.pickVideo() }, '🎬 動画を選ぶ')));
    }
    if (st.title) {
      wrap.append(h('div', { class: 'sn-fbar', id: 'snFilterBar' },
        h('span', { class: 'sn-ftitle', id: 'snTitle' }, st.reel ? '📚 ' : '🔎 ', h('b', null, st.title)),
        h('button', { class: 'btn small', id: 'snClearFilter', onclick: () => { st.f = ALL(); st.title = null; st.reel = null; render(); } }, '× しぼりこみを外す')));
    }
    // 場面集（名前を付けて残した しぼりこみ。押すと、続けて再生）
    const RB = SC.reels && SC.reels.bar ? SC.reels.bar(g, { f: st.f, title: st.title, reel: st.reel, newest: newest() }) : null;
    if (RB) wrap.append(RB);
    // しぼりこみ（プレー・相手・選手）：どれも、押すと入れる・もう一度押すと外す（入れたものの どれか。何も入れていなければ すべて）。
    // 外から来たしぼりこみ（スタッツの「場面へ」・ids）のまま ボタンを押したら、ボタンのしぼりこみに かわる
    const toggle = (arr, v) => { const a = (arr || []).slice(), i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); return a.length ? a : null; };
    const take = () => { st.f.types = null; st.f.team = null; st.f.ids = null; st.title = null; st.reel = null; };
    const lab = (t) => h('span', { class: 'sn-chlab' }, t);
    const cls = (c) => 'sn-chip' + (c.on ? ' on' : '') + (c.n ? '' : ' zero');
    const playBtn = (c) => h('button', { class: cls(c), 'aria-pressed': c.on ? 'true' : 'false', 'aria-label': c.opp ? c.name : null, dataset: { snplay: c.id },
      onclick: () => { take(); st.f.tags = c.id === 'all' ? null : toggle(st.f.tags, c.id); render(); } }, c.label, h('small', null, String(c.n)));
    wrap.append(h('div', { class: 'sn-chips', id: 'snPlays', role: 'group', 'aria-label': 'プレーで しぼりこむ（押すと入れる・もう一度押すと外す）' }, lab('プレー'), C.plays.filter((c) => !c.opp).map(playBtn)));
    const opp = C.plays.filter((c) => c.opp);
    if (opp.length) {
      wrap.append(h('div', { class: 'sn-chips', id: 'snOpp', role: 'group', 'aria-label': '相手の得点で しぼりこむ' },
        lab('相手'), h('i', { class: 'chip', style: { background: (g.teams[1] && g.teams[1].color) || '#d93636' }, 'aria-hidden': 'true', title: BT.teamName(g, 1) }), opp.map(playBtn)));
    }
    if (C.players.length) {
      wrap.append(h('div', { class: 'sn-chips', id: 'snNos', role: 'group', 'aria-label': '選手で しぼりこむ（押すと入れる・もう一度押すと外す）' }, lab('選手'), C.players.map((c) =>
        h('button', { class: cls(c), 'aria-pressed': c.on ? 'true' : 'false', title: c.name || null, dataset: { snno: c.key },
          onclick: () => { take(); if (c.nos) st.f.nos = toggle(st.f.nos, c.nos[0]); else { st.f.nos = null; st.f.onos = null; } render(); } }, c.label, h('small', null, String(c.n))))));
    }
    if (C.oplayers.length) {
      wrap.append(h('div', { class: 'sn-chips', id: 'snOppNos', role: 'group', 'aria-label': '相手の選手で しぼりこむ（押すと入れる・もう一度押すと外す）' }, lab('相手の選手'),
        h('i', { class: 'chip', style: { background: (g.teams[1] && g.teams[1].color) || '#d93636' }, 'aria-hidden': 'true', title: BT.teamName(g, 1) }), C.oplayers.map((c) =>
          h('button', { class: cls(c), 'aria-pressed': c.on ? 'true' : 'false', 'aria-label': `相手 ${c.label}`, title: c.name || null, dataset: { snono: c.key },
            onclick: () => { take(); st.f.onos = toggle(st.f.onos, c.onos[0]); render(); } }, c.label, h('small', null, String(c.n))))));
    }
    if (C.defs.length) {
      wrap.append(h('div', { class: 'sn-chips', id: 'snDefs', role: 'group', 'aria-label': '守り方で しぼりこむ（その場面の時刻の守り方。押すと入れる・もう一度押すと外す）' }, lab('🛡 守り'), C.defs.map((c) =>
        h('button', { class: cls(c), 'aria-pressed': c.on ? 'true' : 'false', dataset: { sndef: c.key },
          onclick: () => { take(); st.f.defs = toggle(st.f.defs, c.defs[0]); render(); } }, c.label, h('small', null, String(c.n))))));
    }
    // 2つの大きなボタン
    const on = scs.filter((s) => s.on);
    const canExp = !!BS.exportSupport();
    E.playAll = h('button', { class: 'btn primary sn-big', id: 'snPlayAll', disabled: !vid || !on.length || !!st.exp, onclick: () => (st.play && st.play.mode === 'reel' ? stopPlay(true) : playReel(reelNow(on), 0)) }, '▶ 続けて再生');
    E.expBtn = h('button', { class: 'btn sn-big', id: 'snExport', disabled: !vid || !on.length || !canExp || !!st.exp, onclick: doExport }, '🎬 1本の動画にする');
    wrap.append(h('div', { class: 'sn-actions' }, E.playAll, E.expBtn));
    if (SC.motiv && SC.motiv.open && vid && canExp) wrap.append(h('button', { class: 'btn sn-motiv', id: 'snMotiv', disabled: !!st.exp, onclick: () => { stopPlay(true); SC.motiv.open(); } }, '🔥 モチベーションビデオ'));
    const why = !vid ? '動画を選ぶと、使えます' : !on.length ? (scs.length ? '入れる場面がありません（全部 外しています）' : '') : !canExp ? 'このブラウザは「1本の動画にする」に対応していません。Chrome・Safari の新しい版で使えます' : '';
    if (why) wrap.append(h('p', { class: 'note sn-why', id: 'snWhy' }, why));
    // 続けて再生のバー・書き出しの箱
    E.reelBar = h('div', { class: 'sn-reelbar', id: 'snReelBar', hidden: true });
    E.exp = h('div', { class: 'sn-exp', id: 'snExpBox', hidden: true });
    wrap.append(E.reelBar, E.exp);
    // まとめ
    const off = scs.length - on.length;
    const filtered = !!(st.f.tags || st.f.nos || st.f.onos || st.f.types || st.f.team != null || st.f.ids || st.f.defs);
    wrap.append(h('div', { class: 'sn-sum' },
      h('b', { id: 'snSum' }, `${scs.length} 場面・${fmtLen(watchLen(reelOf(on, S.prefs.reelMax)))}`),
      off ? h('span', { class: 'note' }, `（${off} 場面は外しています）`) : null,
      scs.length ? h('span', { class: 'note sn-hint' }, vid ? '押すと、その場面を見られます' : '') : null,
      filtered && !st.title ? h('button', { class: 'linkbtn sn-reset', id: 'snReset', onclick: () => { st.f = ALL(); render(); } }, '× しぼりこみを外す') : null,
      (filtered || st.title) && !st.reel && SC.reels && SC.reels.saveSheet ? h('button', { class: 'linkbtn sn-reeladd', id: 'snReelAdd', onclick: () => SC.reels.saveSheet(g, { f: st.f, title: st.title, newest: newest() }) }, '📚 場面集に残す') : null));
    // 一覧
    const detail = !!S.prefs.sceneDetail, FX = SC.fx && SC.edit ? SC.fx.core : null;
    E.list = h('div', { class: 'sn-list' + (detail ? ' detail' : '') + (st.exp ? ' busy' : ''), id: 'snList', role: 'list' });
    const frag = document.createDocumentFragment();
    scs.forEach((s) => {
      const fxs = FX && g.fx ? FX.hits(g.fx, s.t0, s.t1).length : 0;
      const nov = vid && !A.videoAt(s.t);          // つないだ動画のうち、いま選んでいない動画の場面
      const row = h('div', { class: 'sn-row' + (s.on ? '' : ' off') + (s.team === 1 ? ' opp' : '') + (nov ? ' nov' : ''), role: 'listitem', dataset: { id: s.id }, style: { '--tc': s.color } },
        h('button', { class: 'sn-play', 'aria-label': `${s.label}（${s.sub}）を見る`, onclick: () => playOne(s) },
          h('span', { class: 'sn-tm' }, h('b', null, BT.fmtTime(s.t)), h('small', null, BT.periodLabel(s.period))),
          h('span', { class: 'chip', style: { background: s.color }, 'aria-hidden': 'true' }),
          h('span', { class: 'sn-what' }, s.who ? h('b', null, s.who) : null, h('span', null, s.what), s.def ? h('em', { class: 'sn-tag sn-def' }, '🛡 ' + s.def) : null, s.on ? null : h('em', { class: 'sn-tag' }, '外した'), nov ? h('em', { class: 'sn-tag nov' }, `動画${s.part + 1}を選ぶ`) : null),
          h('span', { class: 'sn-len' }, fmtLen(s.len), s.adj ? h('i', { title: '手直しした場面' }, '✎') : null, detail && fxs ? h('i', { title: '編集した場面' }, '✨') : null),
          h('span', { class: 'sn-ic', 'aria-hidden': 'true' }, '▶')),
        detail ? h('button', { class: 'sn-edit', 'aria-label': 'この場面を手直しする', dataset: { snadj: s.id }, onclick: () => openAdj(s.id) }, '✎')
          : FX ? h('button', { class: 'sn-fxbtn' + (fxs ? ' on' : ''), 'aria-label': `この場面を編集する（文字・スタンプ・線・ズーム・スロー・長さ）${fxs ? `・${fxs}こ 入っています` : ''}`, title: '編集する', dataset: { snfx: s.id }, onclick: () => openEdit(s.id) }, '✨') : null);
      E.rows.set(s.id, row);
      frag.append(row);
    });
    E.list.append(frag);
    wrap.append(E.list);
    if (!scs.length) {
      wrap.append(h('div', { class: 'sn-none', id: 'snNone' }, h('p', null, 'この しぼりこみ の場面は、ありません。'),
        h('button', { class: 'btn', onclick: () => { st.f = ALL(); st.title = null; st.reel = null; render(); } }, 'すべての場面を見る')));
    }
    el.append(wrap);
    el.scrollTop = keep;
    drawPlay();
    drawExp();
  }

  /* 再生中の場面（行の色・続けて再生のバー）だけを描き直す */
  function drawPlay() {
    if (!E.rows) return;
    const P = st.play;
    const ids = P ? P.ids : [];
    E.rows.forEach((row, id) => {
      const onNow = ids.indexOf(id) >= 0;
      if (row.classList.contains('on') !== onNow) {
        row.classList.toggle('on', onNow);
        const ic = row.querySelector('.sn-ic');
        if (ic) ic.textContent = onNow ? '■' : '▶';
      }
    });
    if (E.playAll) {
      const reel = !!(P && P.mode === 'reel');
      E.playAll.textContent = reel ? '■ やめる' : '▶ 続けて再生';
      E.playAll.classList.toggle('stop', reel);
    }
    const bar = E.reelBar;
    if (!bar) return;
    if (!P || P.mode !== 'reel') { bar.hidden = true; bar.innerHTML = ''; return; }
    const seg = P.segs[P.i];
    bar.hidden = false;
    bar.innerHTML = '';
    bar.append(
      h('div', { class: 'sn-rb-t' }, h('b', { id: 'snReelPos' }, `${P.i + 1} / ${P.segs.length}`), h('span', null, seg ? seg.label : '')),
      h('div', { class: 'sn-rb-b' },
        h('button', { class: 'btn small', id: 'snReelPrev', 'aria-label': '前の場面', disabled: P.i <= 0, onclick: () => jumpReel(-1) }, '⏮'),
        h('button', { class: 'btn small', id: 'snReelNext', 'aria-label': '次の場面', disabled: P.i >= P.segs.length - 1, onclick: () => jumpReel(1) }, '⏭'),
        h('button', { class: 'btn small danger', id: 'snReelStop', onclick: () => stopPlay(true) }, '■ やめる')));
  }
  /* いま再生している行が見えるように（タブの中だけを動かす） */
  function follow(id) {
    const pane = st.el, row = E.rows && E.rows.get(id);
    if (!pane || !row || !visible()) return;
    const r = row.getBoundingClientRect(), p = pane.getBoundingClientRect();
    const top = p.top + (E.reelBar && !E.reelBar.hidden ? E.reelBar.offsetHeight + 6 : 0);
    if (r.top < top) pane.scrollTop += r.top - top - 6;
    else if (r.bottom > p.bottom) pane.scrollTop += r.bottom - p.bottom + 6;
  }

  /* ---------- 見る ---------- */
  function needVideo() { toast('動画を選ぶと、場面を見られます', 'warn', 5000, { label: '動画を選ぶ', onClick: () => A.pickVideo() }); }
  /* つないだ動画のうち、その場面の動画を まだ選んでいない */
  function needPart(part) { toast(`${part + 1}本目の動画を選ぶと、この場面を見られます`, 'warn', 5000, { label: '動画を選ぶ', onClick: () => A.pickVideo({ part }) }); }
  /* いま選んである動画で見られる区間だけにする（とばした数も） */
  function playable(segs) {
    const ok = segs.filter((x) => A.videoAt(x.t0));
    return { ok, skipped: segs.length - ok.length };
  }
  function stopPlay(pause) {
    if (!st.play) return;
    st.play = null; token++;
    A.stopRange();
    if (pause) A.pause();
    drawPlay();
  }
  async function playOne(s) {
    if (st.exp) return;
    if (!A.hasVideo()) { needVideo(); return; }
    if (!A.videoAt(s.t0)) { needPart(s.part || 0); return; }
    if (st.play && st.play.mode === 'one' && st.play.ids[0] === s.id) { stopPlay(true); return; }
    const my = ++token;
    st.play = { mode: 'one', ids: [s.id] };
    drawPlay();
    await A.playRange(s.t0, s.t1, { fx: true });
    if (my !== token) return;
    st.play = null;
    drawPlay();
  }
  async function playReel(every, from) {
    if (st.exp || !every.length) return;
    if (!A.hasVideo()) { needVideo(); return; }
    const pl = playable(every), segs = pl.ok;
    if (!segs.length) { needPart(every[0].part || 0); return; }
    if (pl.skipped && !from) toast(`動画を選んでいない ${pl.skipped} 場面は、とばします`, 'warn', 4500);
    const my = ++token;
    const P = st.play = { mode: 'reel', segs, i: from || 0, ids: [] };
    while (st.play === P && P.i < segs.length) {
      const seg = segs[P.i];
      P.ids = seg.ids;
      drawPlay();
      follow(seg.ids[0]);
      const r = await A.playRange(seg.t0, seg.t1, { fx: true });
      if (my !== token) return;
      if (r !== 'end') break;
      P.i++;
    }
    if (my !== token) return;
    const all = P.i >= segs.length;
    st.play = null;
    drawPlay();
    if (all && segs.length > 1) toast('最後まで見ました', 'ok');
  }
  function jumpReel(d) {
    const P = st.play;
    if (!P || P.mode !== 'reel') return;
    const i = BT.clamp(P.i + d, 0, P.segs.length - 1);
    playReel(P.segs, i);
  }

  /* 見る・動画にするのにかかる秒（スローの分も。js/sc-fx.js） */
  function watchLen(segs) { const g = S.game, F = SC.fx && g && g.fx ? SC.fx.core : null; return segs.reduce((a, x) => a + (F ? F.outLen(g.fx, x.t0, x.t1) : x.t1 - x.t0), 0); }
  /* 場面の編集（js/sc-edit.js） */
  function openEdit(id) { if (st.exp) return; if (st.play) stopPlay(true); SC.edit.open(id); }

  /* ---------- 1本の動画にする ---------- */
  function expName() { return BT.safeName(st.title || describe(S.game, st.f)).replace(/#/g, '') || 'すべて'; }
  async function doExport() {
    const g = S.game;
    if (st.exp || !g || !A.hasVideo()) return;
    const every = reelOf(scenesNow().filter((s) => s.on), S.prefs.reelMax);
    if (!every.length) { toast('動画にする場面がありません', 'warn'); return; }
    // 撮りながら記録：いままでの録画を 1本の動画にしてから（録画は止めない）
    if (g.cam && !(await A.review(null, Math.max(...every.map((x) => x.t1))))) return;
    if (S.game !== g || st.exp || !A.hasVideo() || S.media.live) return;
    const m = S.media;
    const pl = playable(every), segs = pl.ok;
    if (!segs.length) { needPart(every[0].part || 0); return; }
    if (pl.skipped) toast(`動画を選んでいない ${pl.skipped} 場面は、入りません`, 'warn', 6000);
    stopPlay(true);
    const clips = segs.map((s) => ({ t0: s.t0, t1: s.t1, label: s.label, sub: s.sub, color: s.color }));
    const secs = watchLen(clips) + (S.prefs.cards !== false ? 4.7 : 0);
    const ctrl = new AbortController();
    if (st.out) { try { URL.revokeObjectURL(st.out.url); } catch (e) { /* 無視 */ } st.out = null; }
    const what = st.title || describe(g, st.f), vs = `${BT.teamName(g, 0)} vs ${BT.teamName(g, 1)}`;
    const n = segs.reduce((a, s) => a + s.ids.length, 0);
    st.exp = { ctrl, frac: 0, label: 'はじめの画面', secs };
    render();
    const app = BS.APP;
    BS.APP = SC.APP || app;      // 終わりの画面の下に出るアプリの名前
    m.hold = true;               // つないだ動画：作っているあいだは、動画の終わりで 次の動画へ進まない
    try {
      const res = await BS.exportReel(m, clips, {
        title: [what, vs, `${n} 場面`], end: [`${what} ${n} 場面`, vs], accent: (g.teams[0] && g.teams[0].color) || '#2f6fed',
        captions: S.prefs.captions !== false, cards: S.prefs.cards !== false, fx: SC.fx ? SC.fx.hooks(g.fx) : null
      }, (frac, label) => { if (st.exp) { st.exp.frac = frac; st.exp.label = label; drawExpProgress(); } }, ctrl.signal);
      if (S.game !== g) return;
      if (res) {
        res.name = `${BT.fileBase(g)}_${expName()}_${n}場面.${res.ext}`;
        st.out = res;
        toast('動画ができました。「⬇ 保存する」で保存できます', 'ok', 5000);
      } else toast('動画づくりを やめました', 'warn');
    } catch (err) {
      console.warn('[scenes export]', err);
      toast('動画を作れませんでした：' + ((err && err.message) || err), 'err', 8000);
    } finally {
      BS.APP = app;
      m.hold = false;
      if (S.game === g) { st.exp = null; render(); }
    }
  }
  function drawExpProgress() {
    const X = st.exp;
    if (!X || !E.exp) return;
    const bar = E.exp.querySelector('#snExpBar'), lab = E.exp.querySelector('#snExpLabel');
    if (bar) bar.style.width = (X.frac * 100).toFixed(1) + '%';
    if (lab) lab.textContent = `${X.label}（${Math.round(X.frac * 100)}%）`;
  }
  function drawExp() {
    const box = E.exp;
    if (!box) return;
    box.innerHTML = '';
    if (st.exp) {
      box.hidden = false;
      box.append(
        h('div', { class: 'sn-exp-h' }, h('b', null, '🎬 動画を作っています'), h('span', { id: 'snExpLabel', class: 'note' }, '')),
        h('div', { class: 'sn-prog', role: 'progressbar', 'aria-label': '動画づくりの進み' }, h('i', { id: 'snExpBar' })),
        h('p', { class: 'note' }, `動画を再生しながら作るので、できる動画と同じくらい（約 ${fmtLen(st.exp.secs)}）かかります。このまま お待ちください。`),
        h('div', { class: 'row' }, h('button', { class: 'btn', id: 'snExpCancel', onclick: () => st.exp && st.exp.ctrl.abort() }, 'やめる')));
      drawExpProgress();
      return;
    }
    if (st.out) {
      const r = st.out;
      box.hidden = false;
      box.append(
        h('div', { class: 'sn-exp-h' }, h('b', null, '✅ 動画ができました'), h('span', { class: 'note' }, `${fmtLen(r.seconds)}・${(r.blob.size / 1048576).toFixed(1)} MB`)),
        h('div', { class: 'row' },
          h('button', { class: 'btn primary', id: 'snExpSave', onclick: saveOut }, '⬇ 保存する'),
          h('button', { class: 'btn', id: 'snExpClose', onclick: () => { try { URL.revokeObjectURL(r.url); } catch (e) { /* 無視 */ } st.out = null; drawExp(); } }, '閉じる')),
        h('p', { class: 'note' }, r.ext === 'webm' ? 'WebM の形です。iPhone で見るときは、MP4 に変えることが あります。' : 'MP4 の形です。スマホ・LINE でも見られます。'));
      return;
    }
    box.hidden = true;
  }
  async function saveOut() {
    const r = st.out;
    if (!r) return;
    const res = await BT.ui.shareOrDownload(r.name, r.blob, BT.ui.canShareFiles());
    if (res === 'downloaded') toast(`保存しました：${r.name}`, 'ok', 4000);
  }

  /* ---------- 場面の手直し（設定で「✎」を出したときだけ） ---------- */
  function openAdj(id) {
    const g = S.game;
    if (!g || !BT.findEvent(g, id)) return;
    const body = h('div', { class: 'sn-adj', id: 'snAdj' });
    const s = BT.ui.sheet({ title: '場面の手直し', body, cls: 'sn-adj-sheet' });
    const changed = () => { A.save(); draw(); };
    const draw = () => {
      const e = BT.findEvent(g, id);
      if (!e || S.game !== g) { s.close(); return; }
      const d = A.dur(), sc = scene(g, S.prefs, e, d), b = baseWindow(g, S.prefs, e, d), can = canAdjust(g, S.prefs, e, d);
      const step = (bid, label, k, delta, ok) => h('button', { class: 'btn', id: bid, disabled: !ok, onclick: () => { if (adjust(g, S.prefs, id, k, delta, d)) changed(); } }, label);
      body.innerHTML = '';
      body.append(
        h('p', { class: 'sn-adj-what' }, h('span', { class: 'chip', style: { background: sc.color } }), h('b', null, sc.label), h('small', { class: 'note' }, `${BT.periodLabel(sc.period)}・記録 ${BT.fmtTime(sc.t)}`)),
        h('div', { class: 'sn-adj-grid' },
          h('span', { class: 'k' }, 'はじめ'), step('snS0m', '◀ 1秒前', 'd0', -1, can.s0m), h('b', { class: 'v', id: 'snAdjT0' }, BT.fmtTime(sc.t0)), step('snS0p', '1秒後 ▶', 'd0', 1, can.s0p),
          h('span', { class: 'k' }, 'おわり'), step('snS1m', '◀ 1秒前', 'd1', -1, can.s1m), h('b', { class: 'v', id: 'snAdjT1' }, BT.fmtTime(sc.t1)), step('snS1p', '1秒後 ▶', 'd1', 1, can.s1p)),
        h('p', { class: 'sn-adj-len' }, '長さ ', h('b', { id: 'snAdjLen' }, fmtLen(sc.len)), sc.adj ? h('span', { class: 'note' }, `（はじめは ${fmtLen(b.t1 - b.t0)}）`) : null,
          sc.on ? null : h('span', { class: 'sn-tag' }, '外しています')),
        h('div', { class: 'row sn-adj-btns' },
          h('button', { class: 'btn primary', id: 'snAdjPlay', onclick: () => playOne(scene(g, S.prefs, e, A.dur())) }, '▶ 見る'),
          h('button', { class: 'btn', id: 'snAdjReset', disabled: !sc.adj, onclick: () => { resetAdj(g, id); changed(); } }, 'はじめに戻す'),
          h('button', { class: 'btn', id: 'snAdjOff', onclick: () => { setOff(g, id, sc.on); changed(); } }, sc.on ? 'この場面を外す' : 'この場面を入れる'),
          SC.edit && !SC.edit.isOn() ? h('button', { class: 'btn', id: 'snAdjFx', onclick: () => { s.close(); openEdit(id); } }, '✨ 文字・ズーム・スロー') : null,
          SC.tap && typeof SC.tap.edit === 'function' ? h('button', { class: 'btn', id: 'snAdjEdit', onclick: () => { s.close(); SC.tap.edit(id); } }, '記録を直す') : null),
        h('p', { class: 'note' }, '外した場面は、「続けて再生」と「1本の動画」に入りません（一覧には残ります）。'));
    };
    draw();
  }

  /* ---------- 設定：場面の長さ・動画 ---------- */
  function renderSettings(box, redraw) {
    const p = S.prefs;
    p.win = p.win || { lead: 10, lag: 2, by: {} };
    p.win.by = p.win.by || {};
    const outs = [];
    const val = (grp, k) => (grp ? TL.winFor(p.win, grp)[k] : +p.win[k]);
    const set = (grp, k, v) => {
      if (grp) { const cur = TL.winFor(p.win, grp); p.win.by[grp] = { lead: cur.lead, lag: cur.lag }; p.win.by[grp][k] = v; } else p.win[k] = v;
      A.savePrefs();
      outs.forEach((f) => f());
    };
    const stepper = (grp, k) => {
      const id = `snWin-${grp || 'base'}-${k}`;
      const out = h('output', { class: 'sn-sv', id: id + '-v' });
      const minus = h('button', { class: 'btn sn-sb', 'aria-label': (k === 'lead' ? '前' : '後') + 'を 1秒 みじかく', dataset: { d: '-1' }, onclick: () => set(grp, k, Math.max(0, val(grp, k) - 1)) }, '−');
      const plus = h('button', { class: 'btn sn-sb', 'aria-label': (k === 'lead' ? '前' : '後') + 'を 1秒 長く', dataset: { d: '1' }, onclick: () => set(grp, k, Math.min(LIM[k], val(grp, k) + 1)) }, '＋');
      const draw = () => { const v = val(grp, k); out.textContent = v + '秒'; minus.disabled = v <= 0; plus.disabled = v >= LIM[k]; };
      outs.push(draw); draw();
      return h('span', { class: 'sn-step', id }, h('small', null, k === 'lead' ? '前' : '後'), minus, out, plus);
    };
    const by = h('details', { class: 'sn-by', id: 'snWinBy', open: st.byOpen, ontoggle: (e) => { st.byOpen = e.target.open; } },
      h('summary', null, 'プレーごとに変える'),
      h('div', { class: 'sn-bylist' }, WGROUPS.map(([grp, label]) => h('div', { class: 'sn-win', dataset: { grp } }, h('b', null, label), stepper(grp, 'lead'), stepper(grp, 'lag')))));
    box.append(
      h('p', { class: 'note' }, '1つの場面は、記録した所（タップした時刻）の 前 と 後 です。'),
      h('div', { class: 'sn-win base' }, h('b', null, 'ふつうの場面'), stepper(null, 'lead'), stepper(null, 'lag')),
      by,
      h('div', { class: 'row' }, h('button', { class: 'btn small', id: 'snWinReset', onclick: () => { p.win = JSON.parse(JSON.stringify(SC.store.DEFAULTS.win)); A.savePrefs(); redraw(); } }, 'はじめの長さに戻す')),
      A.ui.check(p, 'captions', '動画に、だれの・何のプレーかの札を入れる'),
      A.ui.check(p, 'cards', 'はじめと終わりの札を入れる'),
      A.ui.check(p, 'sceneDetail', '場面ごとの細かい手直し（✎）を出す'));
  }

  /* ---------- 土台とのやりとり ---------- */
  function show(arg) {
    const a = arg || null;
    if (SC.edit && SC.edit.isOn()) { SC.edit.close(true); st.dirty = true; }
    if (a && a.filter) { st.f = lift(a.filter); st.title = a.title || describe(S.game, st.f); st.newest = !!a.newest; st.reel = a.reel || null; }
    else if (a && a.title) { st.title = a.title; st.reel = null; }
    if (a && a.focus && S.game && !list(S.game, S.prefs, st.f, A.dur()).some((s) => s.id === a.focus)) { st.f = ALL(); st.title = null; st.reel = null; }
    if (a || st.dirty) render();
    if (!a) return;
    if (a.focus && E.rows) {
      const row = E.rows.get(a.focus);
      if (row) {
        row.classList.add('focus');
        setTimeout(() => row.classList.remove('focus'), 2600);
        requestAnimationFrame(() => { const p = st.el.getBoundingClientRect(), r = row.getBoundingClientRect(); st.el.scrollTop += r.top - p.top - Math.max(0, (p.height - r.height) / 2); });
      }
    }
    if (a.play === 'first') { const s = scenesNow()[0]; if (s) playOne(s); }
    else if (a.play === 'reel') { const on = scenesNow().filter((s) => s.on); if (on.length) playReel(reelNow(on), 0); }
  }
  function hide() { if (st.play) stopPlay(true); }
  function badge() { const g = S.game; const n = g ? g.events.filter(isPlay).length : 0; return n ? String(n) : ''; }
  const refresh = () => { st.dirty = true; if (visible() && !(SC.edit && SC.edit.isOn())) render(); };          // （編集の画面は、自分で描き直す）

  A.panel('scenes', { mount, show, hide, badge });
  A.settings({ id: 'scenes', title: '② 場面の長さ・動画', order: 30, render: renderSettings });
  A.on('change', () => { if (S.game) refresh(); });
  A.on('prefs', () => { if (S.game) refresh(); });
  A.on('media', () => { if (S.game) refresh(); });
  A.on('open', () => {
    token++; st.play = null; st.f = ALL(); st.title = null; st.newest = false; st.reel = null;
    if (st.exp) { st.exp.ctrl.abort(); st.exp = null; }
    if (st.out) { try { URL.revokeObjectURL(st.out.url); } catch (e) { /* 無視 */ } st.out = null; }
    st.dirty = true;
  });
  A.on('home', () => { token++; st.play = null; if (st.exp) st.exp.ctrl.abort(); });

  SC.scenes = {
    core,
    scene: (id) => { const e = S.game && BT.findEvent(S.game, id); return e && isPlay(e) ? scene(S.game, S.prefs, e, A.dur()) : null; },
    adjust: openAdj,
    redraw: () => { if (visible()) render(); else st.dirty = true; },
    /* その場面だけを、1本の動画にする */
    exportOne: (id) => { const s = SC.scenes.scene(id); if (!s) return; A.setTab('scenes', { filter: { ids: [id] }, title: s.label }); doExport(); },
    /* しぼりこんだ場面（filter：{ types, nos, team }。null は全部） */
    list: (filter) => list(S.game, S.prefs, filter || null, A.dur()),
    /* その記録の場面の { t0, t1 } */
    windowOf: (ev) => { const e = ev && typeof ev === 'object' ? ev : S.game && BT.findEvent(S.game, ev); if (!e || !S.game) return null; const w = windowOf(S.game, S.prefs, e, A.dur()); return { t0: w.t0, t1: w.t1 }; },
    /* いまの しぼりこみ（場面集に残すとき・場面集を出しているか） */
    current: () => ({ f: JSON.parse(JSON.stringify(st.f)), title: st.title, reel: st.reel, newest: st.newest })
  };
})(typeof window !== 'undefined' ? window : globalThis);
