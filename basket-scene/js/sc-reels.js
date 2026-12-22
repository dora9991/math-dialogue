/* バスケ シーン — 場面集（② 場面の しぼりこみに 名前を付けて残す。ホームから 1タップで 続けて再生）
   考え方：「#7 のリバウンド」「2-3 のときの 相手の得点」のような しぼりこみを、名前を付けて 試合に残す。
     ・中身は しぼりこみ（時刻の決め方）だけ。動画は 書き出さないので、容量は ほとんど使わない
     ・記録を足すと、場面集の中身も ふえる（「#7 のリバウンド」なら、あとから記録したリバウンドも入る）
     ・ホームの「📚 場面集」から押すと、その試合を開いて、続けて再生（動画を この端末に残してあれば、すぐ。js/sc-keep.js）
     ・② 場面の上の「📚 場面集」の列から押しても、続けて再生。「📚 場面集に残す」で ふやす。✎ で 名前を変える・消す

   ■ 試合に保存するもの（なくてよい）
     game.reels = [{ id（'r1'…）, name（20文字まで）, f（② 場面の しぼりこみ。js/sc-scenes.js の filter の形）, newest（新しい順に見る）, at（残した時刻） }]（20こまで。新しいものが先）
   ■ ホームの一覧：試合の一覧（bscene:games）の reels = [{ id, name, n（場面の数） }]（js/sc-store.js が、試合を保存するときに入れる）
   ■ 画面を持たない部分（node のテストからも読める）：SC.reels.core = { MAX, MAXLEN, cleanName, compact, key, clean, add, rename, remove, find, count, summary } */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  const MAX = 20, MAXLEN = 20;

  /* ---------- 画面を持たない部分 ---------- */
  const SN = () => SC.scenes.core;
  const cleanName = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, MAXLEN);
  /* しぼりこみを、残す形に（なし＝null の所は書かない） */
  function compact(f) {
    const c = SN().cleanFilter(f || {}), o = {};
    Object.keys(c).forEach((k) => { if (c[k] != null) o[k] = c[k]; });
    return o;
  }
  /* 同じ しぼりこみか を比べる鍵（並びの順は問わない）。newest も入れる */
  function key(f, newest) {
    const o = compact(f);
    return JSON.stringify(Object.keys(o).sort().map((k) => [k, Array.isArray(o[k]) ? o[k].slice().sort() : o[k]])) + (newest ? '|new' : '');
  }
  const idNum = (id) => Number(String(id || '').slice(1)) || 0;
  /* ファイルから読んだもの・保存してあったものを そろえる（形の合わないものは外す）→ 並び | null */
  function clean(list) {
    if (!Array.isArray(list)) return null;
    const out = [], seen = new Set();
    list.forEach((r) => {
      if (!r || typeof r !== 'object' || out.length >= MAX) return;
      const id = /^r\d{1,5}$/.test(String(r.id || '')) ? String(r.id) : null, name = cleanName(r.name);
      if (!id || !name || seen.has(id) || !r.f || typeof r.f !== 'object') return;
      seen.add(id);
      const o = { id, name, f: compact(r.f), at: isFinite(r.at) ? +r.at : 0 };
      if (r.newest) o.newest = true;
      out.push(o);
    });
    return out.length ? out : null;
  }
  const find = (game, id) => ((game && game.reels) || []).find((r) => r.id === id) || null;
  /* 残す → { reel } | { dup（同じ しぼりこみの場面集）} | { err: 'name' | 'max' } */
  function add(game, name, f, newest) {
    const nm = cleanName(name);
    if (!nm) return { err: 'name' };
    const list = Array.isArray(game.reels) ? game.reels : [];
    const k = key(f, newest);
    const dup = list.find((r) => key(r.f, r.newest) === k);
    if (dup) return { dup };
    if (list.length >= MAX) return { err: 'max' };
    const reel = { id: 'r' + (list.reduce((m, r) => Math.max(m, idNum(r.id)), 0) + 1), name: nm, f: compact(f), at: Date.now() };
    if (newest) reel.newest = true;
    list.unshift(reel);
    game.reels = list;
    return { reel };
  }
  function rename(game, id, name) {
    const r = find(game, id), nm = cleanName(name);
    if (!r || !nm || r.name === nm) return false;
    r.name = nm;
    return true;
  }
  function remove(game, id) {
    if (!find(game, id)) return false;
    game.reels = game.reels.filter((r) => r.id !== id);
    if (!game.reels.length) delete game.reels;
    return true;
  }
  /* その場面集の場面の数（② 場面と同じ数え方） */
  const count = (game, r) => SN().list(game, null, r.f, 0).length;
  /* ホームの一覧に出すもの */
  const summary = (game) => ((game && game.reels) || []).map((r) => ({ id: r.id, name: r.name, n: count(game, r) }));
  const core = { MAX, MAXLEN, cleanName, compact, key, clean, add, rename, remove, find, count, summary };
  SC.reels = { core };
  if (typeof document === 'undefined' || !SC.app) return;

  /* ================= 画面 ================= */
  const A = SC.app, S = A.S, { h } = BT.ui;
  const toast = BT.ui.toast;
  let homeOpen = false;          // ホームの「すべて見る」

  /* その場面集を ② 場面で出す。play：動画があれば、続けて再生 */
  function apply(r, play) {
    A.setTab('scenes', { filter: r.f, title: r.name, reel: r.id, newest: !!r.newest, play: play && A.hasVideo() ? 'reel' : null });
  }

  /* ---------- ② 場面の上の列（js/sc-scenes.js が描くときに呼ぶ） ----------
     cur：{ f, title, reel（いま出している場面集の id）, newest } → 要素 | null（場面集がないとき） */
  function bar(g, cur) {
    const list = (g && g.reels) || [];
    if (!list.length) return null;
    return h('div', { class: 'sn-chips sn-reels', id: 'snReels', role: 'group', 'aria-label': '場面集（押すと、続けて再生）' },
      h('span', { class: 'sn-chlab' }, '📚 場面集'),
      list.map((r) => {
        const n = count(g, r), on = !!cur && cur.reel === r.id;
        return h('button', { class: 'sn-chip sn-reel' + (on ? ' on' : '') + (n ? '' : ' zero'), 'aria-pressed': on ? 'true' : 'false', dataset: { snreel: r.id }, title: '押すと、続けて再生',
          onclick: () => apply(r, true) }, h('span', { class: 'sn-rn' }, r.name), h('small', null, String(n)));
      }),
      h('button', { class: 'sn-chip sn-reeledit', id: 'snReelEdit', 'aria-label': '場面集の名前を変える・消す', onclick: () => manage(g) }, '✎'));
  }
  /* 「📚 場面集に残す」：名前を聞く（はじめは、いまの しぼりこみの呼び名） */
  function saveSheet(g, cur) {
    if (!g || !cur) return;
    const def = cleanName(cur.title || SC.scenes.core.describe(g, SC.scenes.core.cleanFilter(cur.f)));
    const name = h('input', { type: 'text', id: 'snReelName', maxlength: MAXLEN, value: def, placeholder: '例：#7 のリバウンド', autocomplete: 'off' });
    const n = count(g, { f: cur.f });
    const go = () => {
      const res = add(g, name.value, cur.f, cur.newest);
      if (res.err === 'name') { name.focus(); toast('名前を入れてください', 'warn'); return; }
      if (res.err === 'max') { toast(`場面集は、1つの試合で ${MAX}こまでです。✎ で 使わないものを消してください`, 'warn', 6000); return; }
      s.close();
      if (res.dup) { toast(`同じ しぼりこみの場面集が、もうあります：「${res.dup.name}」`, 'warn', 5000); apply(res.dup, false); return; }
      A.save();
      apply(res.reel, false);
      toast('📚 場面集に残しました。② 場面の上の列と、ホームの「📚 場面集」から、すぐ見られます', 'ok', 6000);
    };
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    const s = BT.ui.sheet({
      title: '📚 場面集に残す',
      body: h('div', { class: 'sc-form' },
        h('label', { class: 'field' }, h('span', null, '名前'), name),
        h('p', { class: 'note' }, `いまの しぼりこみ（${n} 場面）を、この名前で残します。動画は書き出さないので、容量は ほとんど使いません。あとから記録を足すと、場面集の中身も ふえます。`)),
      foot: [h('button', { class: 'btn', onclick: () => s.close() }, 'やめる'), h('button', { class: 'btn primary', id: 'snReelSave', onclick: go }, '📚 残す')]
    });
    setTimeout(() => { try { name.focus(); name.select(); } catch (e) { /* 無視 */ } }, 50);
  }
  const showing = (id) => !!(SC.scenes && SC.scenes.current && S.tab === 'scenes' && SC.scenes.current().reel === id);
  /* ✎：名前を変える・消す */
  function manage(g) {
    const body = h('div', { class: 'sc-form sn-reelman', id: 'snReelManage' });
    const s = BT.ui.sheet({ title: '📚 場面集', body, foot: [h('button', { class: 'btn primary', onclick: () => s.close() }, '閉じる')] });
    const draw = () => {
      body.innerHTML = '';
      const list = (g.reels || []);
      if (!list.length) { body.append(h('p', { class: 'note' }, '場面集は、ありません。② 場面で しぼりこんで「📚 場面集に残す」で ふやせます。')); return; }
      list.forEach((r) => body.append(h('div', { class: 'row sn-reelrow', dataset: { reelrow: r.id } },
        h('input', { type: 'text', maxlength: MAXLEN, value: r.name, 'aria-label': '場面集の名前', dataset: { reelname: r.id }, onchange: (e) => {
          if (!rename(g, r.id, e.target.value)) { e.target.value = r.name; return; }
          A.save();
          if (showing(r.id)) apply(r, false);          // （出している場面集なら、上の名前も）
        } }),
        h('small', { class: 'note' }, `${count(g, r)} 場面`),
        h('button', { class: 'btn small', dataset: { reelplay: r.id }, onclick: () => { s.close(); apply(r, true); } }, '▶'),
        h('button', { class: 'linkbtn danger', dataset: { reeldel: r.id }, onclick: () => {
          const was = showing(r.id);
          remove(g, r.id); A.save(); draw();
          if (was) A.setTab('scenes', { filter: r.f, title: r.name, newest: !!r.newest });          // （出している場面集を消した：しぼりこみは そのまま。もう一度 残せる）
          toast(`「${r.name}」を消しました（記録は、そのままです）`, 'ok');
        } }, '消す'))));
      body.append(h('p', { class: 'note' }, '消しても、記録と場面は そのままです（場面集の名前と しぼりこみ だけが 消えます）。'));
    };
    draw();
  }

  /* ---------- ホームの「📚 場面集」 ---------- */
  function homeItems() {
    const out = [];
    SC.store.games().filter((x) => !x.demo && !x.practice && Array.isArray(x.reels)).forEach((x) => x.reels.forEach((r) => out.push({ sum: x, r })));
    return out;
  }
  function drawHome() {
    const box = document.getElementById('scHomeReels');
    if (!box || S.view !== 'home') return;
    box.innerHTML = '';
    const items = homeItems();
    if (!items.length) return;
    const SHOW = 5, shown = homeOpen ? items : items.slice(0, SHOW);
    const fast = (x) => !!(x.cam || (SC.keep && SC.keep.has(x.id)));
    box.append(h('section', { class: 'card sc-reelhome', id: 'scReelHome' },
      h('h2', null, '📚 場面集'),
      h('div', { class: 'sc-reellist', id: 'scReelList' }, shown.map(({ sum, r }) => h('button', { class: 'sc-reelitem', dataset: { reel: sum.id + ':' + r.id }, onclick: () => open(sum.id, r.id) },
        h('span', { class: 'sc-ri-play', 'aria-hidden': 'true' }, '▶'),
        h('span', { class: 'sc-ri-t' }, h('b', null, r.name), h('small', { class: 'note' }, `${r.n || 0} 場面・${sum.date} ${(sum.names || [])[0] || ''} vs ${(sum.names || [])[1] || ''}`)),
        h('span', { class: 'sc-ri-v' + (fast(sum) ? ' on' : ''), title: fast(sum) ? '動画も この端末にあります' : '動画を選ぶと見られます' }, fast(sum) ? '💾' : '🎬')))),
      items.length > SHOW ? h('button', { class: 'linkbtn', id: 'scReelMore', onclick: () => { homeOpen = !homeOpen; drawHome(); } }, homeOpen ? 'すくなく出す' : `すべて見る（${items.length}）`) : null,
      h('p', { class: 'note' }, '押すと、続けて再生（💾 動画も この端末にあるので すぐ・🎬 動画を選ぶと見られます）。② 場面で しぼりこんで「📚 場面集に残す」で ふやせます。')));
  }
  /* ホームから：その試合を開いて、場面集を出す。動画が この端末にあれば、つながったら 続けて再生 */
  function open(gid, rid) {
    const g = SC.store.loadGame(gid);
    const r = g && find(g, rid);
    if (!g || !r) { toast('この場面集が見つかりませんでした', 'err'); drawHome(); return; }
    A.openGame(g, null);
    if (S.game !== g) return;
    apply(r, true);
    if (A.hasVideo()) return;
    const wait = g.cam ? ((g.parts || []).some((p) => p.vid && p.duration > 0) && SC.keep ? SC.keep.waitMedia(g, 10000) : Promise.resolve(false))
      : SC.keep ? SC.keep.ready(g) : Promise.resolve(false);
    wait.then((ok) => {
      if (!ok || S.game !== g || S.tab !== 'scenes' || !SC.scenes.current || SC.scenes.current().reel !== r.id) return;
      apply(r, true);
    });
  }

  A.on('home', drawHome);
  A.on('keep', drawHome);
  Object.assign(SC.reels, { bar, saveSheet, manage, apply, open });
})(typeof window !== 'undefined' ? window : globalThis);
