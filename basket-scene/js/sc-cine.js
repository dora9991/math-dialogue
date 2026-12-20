/* バスケ シーン — スマホを横にしたときの「動画を画面いっぱい」（css/cine.css）
   考え方：スマホを横にすると、動画が画面いっぱい。上の帯と、下の操作（位置のバー・再生のボタン）は、動画の上に重ねて出す。
   右の「記録」ボタンで、タブ（① 記録・② 場面・③ スタッツ）が右から出てくる（動画は止まり、左に小さく残る）。
   記録し終わると、タブは引っこんで、動画は、止める前に動いていれば、また動く。

   ■ いつ「画面いっぱい」にするか
     作業の画面 ＋ 動画がつながっている ＋ スマホの横（横長・高さ 520px 以下・指で操作する画面）＋ 端末がスマホ（下の phone）＋ 設定 prefs.cine が false でない
     iPad・パソコンは、画面いっぱいにしない（右に ① 記録・② 場面・③ スタッツが、出たまま。css/shell.css の横長の並び）。
       窓を小さくしたとき（Split View・Stage Manager）・画面を拡大したとき・キーボードを出したときに、高さが 520px 以下になっても、同じ
     → #scWork に sc-cine。並べ方は、みな css/cine.css の .sc-cine の下だけ（外せば、いつもの画面に、そのままもどる）
   ■ #scWork に付けるクラス
     sc-cine：画面いっぱい / sc-drawer：タブを出している / sc-cine-hide：上の帯と下の操作を、かくしている（再生中、さわらずに約 3 秒）
   ■ 作るもの（画面いっぱいになった、はじめのときだけ。いつもの画面には、何も足さない）
     #scCineRec（右の「記録」ボタン。#scWork の中）・#scCineHead（タブの行の左の「✕ 動画にもどる」#scCineBack。.sc-side の先頭）
   ■ 設定：prefs.cine（スマホを横にしたら、画面いっぱい）・prefs.cineAuto（記録したら、自動で動画にもどる）。どちらも、はじめはオン
     prefs.hints.cine：はじめて画面いっぱいにしたときの お知らせを、出したか
   ■ 「記録した」の合図：sc-tap.js が SC.app.emit('recorded', 記録) を出す（場所を聞くときは、その小窓が終わってから）

   SC.cine：{ active()（いま画面いっぱいか）, open(), close(), isOpen() } — テストからも使う */
(function (root) {
  'use strict';
  const BT = root.BT;
  const SC = root.SC = root.SC || {};
  if (!SC.app || typeof document === 'undefined') return;
  const A = SC.app, S = A.S, { h } = BT.ui;
  const HIDE_MS = 3000;          // 再生中、さわらずに、これだけたつと、上の帯と下の操作をかくす
  const MQ = '(orientation: landscape) and (max-height: 520px) and (pointer: coarse)';
  const mq = root.matchMedia ? root.matchMedia(MQ) : null;
  /* スマホか：端末の画面の短いほうが 600px 未満（iPhone は 440 まで・iPad mini は 744）。窓の大きさ（innerWidth）ではなく、端末の画面で決める。
     端末の大きさが分からないときは、これまでどおり（スマホとして）あつかう */
  const PHONE_MAX = 600;
  const phone = () => { const sc = root.screen; const a = sc && Math.min(sc.width || 0, sc.height || 0); return !a || a < PHONE_MAX; };

  // はじめの値（はじめはオン。sc-store.js の DEFAULTS には入っていないので、ここで足す）
  if (S.prefs.cine === undefined) S.prefs.cine = true;
  if (S.prefs.cineAuto === undefined) S.prefs.cineAuto = true;

  /* on：画面いっぱいか / open：タブを出しているか / btn：「記録」ボタンで出したか / was：「記録」を押したとき、動画が動いていたか
     W：要素を作った作業の画面（作り直されたら、また作る）/ timer：かくすまでの時計 / down：指がふれているあいだ */
  const C = { on: false, open: false, btn: false, was: false, W: null, rec: null, head: null, timer: null, down: false };

  const playing = () => A.hasVideo() && !S.media.paused && !S.media.ended;
  const want = () => !!(S.view === 'work' && S.W && S.media && mq && mq.matches && phone() && S.prefs.cine !== false);

  /* ---------- 要素（画面いっぱいになった、はじめのときだけ作る） ---------- */
  function build(W) {
    if (C.W === W) return;
    C.W = W;
    C.rec = h('button', { type: 'button', class: 'sc-cine-rec', id: 'scCineRec', 'aria-label': '記録する（動画を止めて、記録のボタンを出す）', onclick: () => open(true) },
      h('i', { 'aria-hidden': 'true' }, '✎'), h('b', null, '記録'));
    // タブの行の左に置く（たての幅を、記録のボタンに回すため。文字は2行）
    C.head = h('div', { class: 'sc-cine-head', id: 'scCineHead' },
      h('button', { type: 'button', class: 'sc-cine-back', id: 'scCineBack', 'aria-label': '動画にもどる', onclick: () => close() }, h('i', { 'aria-hidden': 'true' }, '✕'), h('span', null, '動画に', h('br'), 'もどる')));
    W.root.append(C.rec);
    W.side.prepend(C.head);
    // 動画を押したとき：かくしていたら、出すだけ（再生・一時停止はしない）／タブを出していたら、引っこめる。
    // それ以外は、いつもどおり（動画の click → 再生・一時停止）。動画より先に受けとるため、捕まえる側（capture）で聞く
    W.stage.addEventListener('click', (e) => {
      if (!C.on) return;
      if (e.target.closest && e.target.closest('.sc-liveover')) return;          // 撮りながら記録の「● 録画スタート」などは、そのまま押せる（js/sc-cam.js）
      if (C.open) { e.stopPropagation(); e.preventDefault(); close(); return; }
      if (W.root.classList.contains('sc-cine-hide')) { e.stopPropagation(); e.preventDefault(); show(); }
    }, true);
    // 引っこめたタブは、画面の右の外にある。そこへ すべって（ボタンに合わせて動くなど）、画面がずれたら、もどす（clip が効かないブラウザのため）
    W.root.addEventListener('scroll', () => { if (C.on && (W.root.scrollLeft || W.root.scrollTop)) { W.root.scrollLeft = 0; W.root.scrollTop = 0; } });
    // 上の帯・下の操作をさわっているあいだは、かくさない（はなしたら、また 3 秒）
    W.root.addEventListener('pointerdown', (e) => { if (!C.on || e.target.closest('.sc-side')) return; C.down = true; clearTimeout(C.timer); }, true);
    const up = () => { if (!C.down) return; C.down = false; arm(); };
    root.addEventListener('pointerup', up, true);
    root.addEventListener('pointercancel', up, true);
  }

  /* ---------- 画面いっぱいにする・もどす ---------- */
  function update() {
    const on = want();
    const W = S.W;
    if (on === C.on && (!on || C.W === W)) { if (on) measure(); return; }
    if (on) {
      build(W);
      C.on = true;
      C.open = false; C.btn = false; C.was = false;
      W.root.classList.add('sc-cine');
      W.root.classList.remove('sc-drawer', 'sc-cine-hide');
      measure();
      arm();
      hint();
    } else {
      C.on = false;
      clearTimeout(C.timer);
      if (C.open) release();
      C.open = false; C.btn = false; C.was = false;
      if (W && W.root) W.root.classList.remove('sc-cine', 'sc-drawer', 'sc-cine-hide');
    }
  }
  /* 上の帯の高さ（タブを出しているとき、動画を、その下に置くため） */
  function measure() {
    const W = S.W;
    if (!W || !C.on) return;
    W.root.style.setProperty('--cine-bh', W.bar.offsetHeight + 'px');
  }

  /* ---------- 上の帯・下の操作を、出す・かくす ---------- */
  function show() {
    const W = S.W;
    if (!W) return;
    W.root.classList.remove('sc-cine-hide');
    arm();
  }
  function arm() {
    clearTimeout(C.timer);
    if (!C.on || C.open || C.down || !playing()) return;
    C.timer = setTimeout(() => { if (C.on && !C.open && !C.down && playing() && S.W && !BT.ui.sheetOpen()) S.W.root.classList.add('sc-cine-hide'); }, HIDE_MS);
  }

  /* ---------- タブを出す・引っこめる ---------- */
  let opening = false;
  function open(btn) {
    const W = S.W;
    if (!C.on || !W) return;
    if (C.open) { if (btn) A.setTab('tap'); return; }
    C.open = true;
    C.btn = !!btn;
    C.was = !!btn && playing();
    clearTimeout(C.timer);
    if (btn) { A.stopRange(); A.pause(); }
    W.root.classList.remove('sc-cine-hide');
    W.root.classList.add('sc-drawer');
    measure();
    S.overlay = close;          // ブラウザの「戻る」で、ホームへ行かずに、タブを引っこめる（土台の約束）
    opening = true;
    try { A.setTab(btn ? 'tap' : S.tab); } finally { opening = false; }
  }
  /* go：止める前に動いていたら、また動かすか（記録のあと・「✕ 動画にもどる」・動画を押した） */
  function close(go) {
    const W = S.W;
    if (!C.open) return;
    const resume = go !== false && C.was;
    release();
    C.open = false; C.btn = false; C.was = false;
    if (W) W.root.classList.remove('sc-drawer');
    if (resume && A.hasVideo() && S.media.paused) A.play();
    else arm();
  }
  function release() {
    if (S.overlay === close) S.overlay = null;
    // 選びかけ（プレーだけ・番号だけ押した）は、やめる（動画にもどったので）
    const x = document.getElementById('tpCancel');
    if (x && SC.tap && SC.tap.state && SC.tap.state().pick) x.click();
  }

  /* 記録し終わった（sc-tap.js）：「記録」ボタンで出したときは、引っこめて、動画にもどる */
  function recorded(e) {
    if (!C.on || !C.open || !C.btn || S.prefs.cineAuto === false) return;
    close();
    if (e && S.game) {
      const g = S.game;
      const who = e.team === 1 ? BT.teamName(g, 1) + (e.no != null ? ' #' + e.no : '') : e.team === 0 ? (e.no != null ? '#' + e.no : '') : '';
      BT.ui.toast(`✓ 記録しました：${who} ${(BT.TYPE[e.type] || { label: e.type }).label}`.replace(/\s+/g, ' '), 'ok', 1800);
    }
  }

  /* はじめて画面いっぱいにしたときだけ、1回 */
  function hint() {
    const hs = S.prefs.hints = S.prefs.hints || {};
    if (hs.cine) return;
    hs.cine = true;
    SC.store.savePrefs(S.prefs);
    BT.ui.toast('動画を画面いっぱいにしました。「記録」を押すと、記録のボタンが出ます', 'ok', 7000);
  }

  /* ---------- 合図 ---------- */
  if (mq) { if (mq.addEventListener) mq.addEventListener('change', update); else if (mq.addListener) mq.addListener(update); }
  root.addEventListener('resize', update);
  root.addEventListener('orientationchange', () => setTimeout(update, 200));
  A.on('open', update);
  A.on('home', update);
  A.on('prefs', update);
  A.on('media', update);
  A.on('play', () => { if (C.open) C.was = false; arm(); });          // タブを出したまま再生した（場面を見るなど）→ 引っこめても、勝手には動かさない
  A.on('pause', () => { if (C.on && S.W) { clearTimeout(C.timer); S.W.root.classList.remove('sc-cine-hide'); } });
  A.on('tab', () => { if (C.on && !C.open && !opening) open(false); });          // 上の帯の得点・お知らせの「見る」など：タブを出す
  A.on('recorded', recorded);

  /* ---------- 設定 ---------- */
  const lbl = (t, s) => h('span', { class: 'tp-sl' }, h('b', null, t), s ? h('small', null, s) : null);
  A.settings({ id: 'cine', title: '📱 スマホを横にしたとき', order: 40, render(box, redraw) {
    const p = S.prefs;
    box.append(h('div', { class: 'tp-set' },
      A.ui.check(p, 'cine', lbl('スマホを横にしたら、動画を画面いっぱいにする', '右の「記録」を押すと、記録のボタンが出ます。iPad は、右に記録が出たままです'), redraw),
      p.cine !== false ? h('div', { class: 'tp-sub' }, A.ui.check(p, 'cineAuto', lbl('記録したら、自動で動画にもどる', '止める前に動いていれば、また動きます'))) : null));
  } });

  SC.cine = { active: () => C.on, isOpen: () => C.open, open: () => open(true), close: () => close(), MQ, phone };
})(typeof window !== 'undefined' ? window : globalThis);
