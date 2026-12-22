/* バスケ シーン — 画面の土台（ホーム・動画つきの作業の画面・タブ・設定の入れ物）
   考え方：動画を選んだら、あとは 1 つの画面。上に動画、下（横長の画面では右）にタブ「① 記録」「② 場面」「③ スタッツ」。
   記録の時刻は、いつも「動画の時刻」。だから、記録したものは、そのまま場面（切り出し）になる。
   「試合を終える」「動画を選び直す」「時刻を合わせる」は、ない。

   ■ パネル（タブの中身）とのやりとり — js/sc-tap.js・js/sc-scenes.js・js/sc-stats.js は、これだけを使う
     SC.app.S                     { view: 'home'|'work', game, prefs, media, file, tab }（game は BT の記録の形。mode: 'video'）
     SC.app.now()                 動画のいまの時刻（秒・0.1 まで）。動画がないときは、前に見ていた所
     SC.app.dur()                 動画の長さ（秒。分からなければ 0）
     SC.app.hasVideo()            動画がつながっていて、再生できるか
     SC.app.seek(t, play)         その時刻へ（Promise）。play が true なら、そのまま再生
     SC.app.play() / pause() / toggle()
     SC.app.playRange(t0, t1, { loop, fx })   t0 から再生して t1 で止める。Promise → 'end'（最後まで）| 'stop'（途中でやめた）| 'novideo'。fx：場面の編集（ズーム・スロー・文字。js/sc-fx.js）をかけて見せる
     SC.app.stopRange()           playRange をやめる（動画は止めない）
     SC.app.save()                S.game を保存して、'change' を知らせる（記録を足した・直した・消したあとに呼ぶ）
     SC.app.savePrefs()           S.prefs を保存して、'prefs' を知らせる
     SC.app.setTab(id, arg)       タブを切りかえる（'tap' | 'scenes' | 'stats'）。arg は、そのパネルの show(arg) に渡る
     SC.app.on(name, fn)          'time'(t)・'play'・'pause'・'media'(つながったか)・'change'・'prefs'・'team'(背番号・名前・色を変えた)・'tab'(id)・'range'(いまの区間 | null)・'open'(試合を開いた。動画を選んで開いたら true)
                                  'keep'（この端末に残した動画の一覧が かわった。js/sc-keep.js）
     SC.app.ui.noGrid(get, set)   背番号をタップで入れたり外したりするマス → { el, draw }（get()：いま選んでいる番号 / set(list)：変えたあとの番号）
     SC.app.panel(id, def)        パネルを登録する：{ mount(el), show(arg), hide(), badge() → 文字 | '' }
                                  mount は、作業の画面を作るたびに呼ばれる（el は毎回新しい。中身を作り直す）
     SC.app.settings(def)         設定の節を登録する：{ id, title, order, render(box, redraw) }（redraw()：設定の小窓を描き直す）
     SC.app.openSettings(id)      設定を開く（id の節まで動かす）
     SC.app.pickVideo(opts)       動画を選んでもらう（作業の画面では、いまの試合の動画として開く）。{ add: true }：次の動画としてつなぐ / { part: i }：i 番目の動画を選ぶ
     SC.app.partAt(t)             つないだ動画（js/sc-chain.js）のうち、時刻 t の所の動画 → { i, n, off, lo, hi, has }（has：その動画を、いま選んであるか）
     SC.app.videoAt(t)            時刻 t の所を、いま再生できるか（その動画を選んであるか）
                                  ※ 時刻は、いつも「通しの時刻」（1本目のはじめが 0。2本目は、1本目の長さの所から）。動画が 1本なら、前と同じ
     SC.app.wide()                横に並べる広い画面か（動画が左・タブが右）
     SC.app.review(at, need)      撮りながら記録（js/sc-cam.js）：ライブから「いままで」の動画にする（need：その通しの時刻まで そろうのを少し待つ）→ Promise<true | false>
     SC.app.live()                撮りながら記録：カメラの映像（ライブ）にもどる。ライブのあいだ S.media は代わりの物（live: true。時刻は、いま録っている所）
     SC.app.setFiles(files, at)   この端末に保存した動画（IndexedDB。撮りながら記録した動画・js/sc-keep.js で残した動画）を、試合の動画として開く
     SC.app.S.waitVideo           この端末に残した動画を開いているあいだ true（動画の所に「開いています…」。js/sc-keep.js）
     SC.app.S.overlay             画面いっぱいに重ねた画面（反省会の画面など）を開いているあいだ、その「閉じる」関数を入れておく（閉じたら null）。
                                  ブラウザの「戻る」で、ホームへ行かずに、それを閉じる

   ■ 動画を使わない画面（js/sc-practice.js の「練習のシュート記録」）とのやりとり
     SC.app.enterView(name)       動画・試合を片づけて、空の画面（#view）を返す。S.view は name（'practice'）、S.game は null のまま
                                  （その画面の記録は、その画面が自分で持つ。動画つきの試合の部品は、動かない）
     SC.app.on('leave', fn)       ホームへ戻る直前（fn(前の S.view)）。'home' は、ホームを描いたあと
     ホームの #scHomePractice・#scHomePracticeList は、その画面の入り口と一覧を置く所 */
(function (root) {
  'use strict';
  const BT = root.BT, BS = root.BS;
  const SC = root.SC = root.SC || {};
  const { h, $, $$ } = BT.ui;
  SC.APP = 'バスケ シーン';
  BS.APP = SC.APP;          // 切り出しの部品（js/lib/export.js）が、書き出す動画の終わりの札に出す名前
  SC.TAGLINE = '動画を見ながら記録 → 場面 → スタッツ';

  const bus = BS.emitter();
  const S = { view: 'home', game: null, prefs: SC.store.prefs(), media: null, file: null, files: [], tab: 'tap', W: null, guarded: false, overlay: null };
  const panels = {};
  const sections = [];
  const TABS = [['tap', '①', '記録'], ['scenes', '②', '場面'], ['stats', '③', 'スタッツ']];
  const RATES = [1, 0.5, 0.25, 2];
  const r1 = (v) => Math.round(v * 10) / 10;
  const fmt = BT.fmtTime;
  const on = bus.on, emit = bus.emit;

  /* ---------- 動画（つないだ動画は js/sc-chain.js。時刻は、いつも「通しの時刻」） ---------- */
  const CH = SC.chain;
  const CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
  const parts = () => (S.game ? (Array.isArray(S.game.parts) && S.game.parts.length ? S.game.parts : CH.ensure(S.game)) : []);
  const hasVideo = () => !!(S.media && S.media.ready);
  const now = () => (hasVideo() ? r1(S.media.time) : (S.game && S.game.rvPos) || 0);
  const dur = () => {
    if (S.game && S.game.cam && SC.cam && SC.cam.recording(S.game)) return Math.max(SC.cam.now(), hasVideo() && !S.media.live ? S.media.duration : 0);          // 録画中：いま録っている所まで
    return hasVideo() ? S.media.duration : S.game ? CH.total(parts()) : 0;
  };
  const wide = () => root.innerWidth >= 900 || (root.innerWidth >= 640 && root.innerWidth > root.innerHeight * 1.2);
  /* 時刻 t の所の動画 → { i（何本目か。0 から）, n（ぜんぶで何本）, off（その動画のはじめ）, lo・hi（その動画の中で、場面に使える範囲）, has（その動画を選んであるか） } */
  function partAt(t) {
    const ps = parts(), sp = CH.span(S.game, t, dur());
    return { i: sp.i, n: ps.length, off: CH.offs(ps)[sp.i] || 0, lo: sp.lo, hi: sp.hi, has: !!S.files[sp.i] };
  }
  const videoAt = (t) => hasVideo() && S.media.has(CH.locate(parts(), t).i);
  let range = null;          // いま再生している区間 { t0, t1, loop, armed, resolve }

  /* ---------- 撮りながら記録（js/sc-cam.js）----------
     ライブ（カメラの映像）のあいだ、S.media は下の liveMedia（live: true。時刻・長さは「いま録っている所」。再生・移動はできない）。
     場面を見る・位置を動かすと、そのときまでの録画を 1本の動画にして（SC.cam.snapshot）、ふつうの動画として開く（見返し）。録画は止まらない。
     S.snapEnd：見返している動画が、通しの時刻で どこまでか（そこより先を見るときは、作り直す） */
  const camGame = () => !!(S.game && S.game.cam && SC.cam);
  const camRec = () => camGame() && SC.cam.recording(S.game);
  const isLive = () => !!(S.media && S.media.live);
  function liveMedia() {
    return {
      live: true, kind: 'live', el: SC.cam.stage(), rate: 1, hold: false, paused: true, ended: false, width: 0, height: 0,
      get ready() { return camRec(); },
      get time() { return SC.cam.now(); },
      get duration() { return SC.cam.now(); },
      get part() { return Math.max(0, parts().length - 1); },
      get count() { return parts().length; },
      has: () => true, seek: () => Promise.resolve(false), scrub: () => false, play: () => Promise.resolve(), pause() {}, on() { return () => {}; }, destroy() {}, frameTo() {}
    };
  }
  /* その時刻を見るのに、動画を（作り）直す必要があるか：ライブ中・録画中で、見返している動画より先 */
  const camWait = (t) => camGame() && (isLive() || (camRec() && (!(S.snapEnd >= 0) || t > S.snapEnd + 0.05)));
  /* ライブにもどる */
  function goLive() {
    if (!camGame() || !S.game) return;
    drop();
    S.snapEnd = null;
    S.media = liveMedia();
    const W = S.W;
    if (W) { W.stage.innerHTML = ''; W.stage.append(S.media.el); if (W.end) W.end.hidden = true; }
    emit('media', hasVideo());
    drawWork();
  }
  /* 見返し：「いままで」の動画を出す。at：はじめに出す所（通し）/ need：そこまで そろってほしい（通し）→ Promise<true | false> */
  async function review(at, need) {
    const g = S.game;
    if (!camGame()) return hasVideo();
    const ps = parts(), k = ps.length - 1;
    if (!camRec()) {
      if (!isLive() && hasVideo()) return true;
      const files = await SC.cam.load(g);
      if (S.game !== g) return false;
      if (!files.some(Boolean)) { BT.ui.toast('この端末には、この試合の動画がありません', 'warn', 4000); return false; }
      S.files = files;
      return reconnect(at == null ? g.rvPos || 0 : at);
    }
    const off = CH.offs(ps)[k];
    if (!isLive() && S.files[k] && S.snapEnd >= 0 && (need == null || need <= S.snapEnd + 0.05)) return hasVideo();
    const snap = await SC.cam.snapshot(need == null ? null : need - off);
    if (S.game !== g) return false;
    if (!snap) { BT.ui.toast('まだ見られる所がありません。録画を始めて 2〜3 秒たってから、もう一度', 'warn', 4000); return false; }
    S.files[k] = snap.file;
    S.snapEnd = Math.round((off + snap.duration) * 100) / 100;
    return reconnect(at == null ? Math.max(0, S.snapEnd - 0.5) : Math.min(at, S.snapEnd));
  }
  /* 動画を出し直して、出せたら true */
  function reconnect(at) {
    return new Promise((resolve) => {
      let done = false;
      const fin = (v) => { if (done) return; done = true; clearTimeout(timer); off(); resolve(v); };
      const off = on('media', (ok) => fin(!!ok && hasVideo()));
      const timer = setTimeout(() => fin(hasVideo()), 10000);
      connect(at);
    });
  }
  /* この端末に保存してあった動画（撮りながら記録した試合）を開く */
  function setFiles(files, at) {
    if (!S.game) return;
    S.files = (files || []).slice();
    S.snapEnd = null;
    connect(at == null ? S.game.rvPos || 0 : at);
  }

  function seek(t, play) {
    if (camWait(t)) return review(t, t).then((ok) => { if (ok && play && S.media && !S.media.live) return S.media.play(); return undefined; });
    if (!hasVideo()) { if (S.game) S.game.rvPos = Math.max(0, r1(t)); emit('time', now()); return Promise.resolve(); }
    const x = BT.clamp(t, 0, Math.max(0, dur() - 0.05));
    return S.media.seek(x).then((ok) => {
      if (ok === false) { noPart(x); return undefined; }
      if (play && S.media) return S.media.play();
      return undefined;
    });
  }
  /* 動画を選んでいない所へ行こうとした（つないだ動画のうち、いま選んでいないもの） */
  let noPartAt = 0;
  function noPart(t) {
    if (Date.now() - noPartAt < 4000) return;
    noPartAt = Date.now();
    const k = partAt(t);
    BT.ui.toast(`${k.i + 1}本目の動画を選ぶと、ここが見られます`, 'warn', 5000, { label: '動画を選ぶ', onClick: () => pickVideo({ part: k.i }) });
  }
  function play() { if (hasVideo()) return S.media.play(); return Promise.resolve(); }
  function pause() { if (S.media) S.media.pause(); }
  function toggle() {
    if (isLive()) return;
    if (!hasVideo()) { if (!S.waitVideo) pickVideo(); return; }          // （この端末に残した動画を開いているあいだは、選ばせない）
    stopRange();
    if (S.media.paused) S.media.play(); else S.media.pause();
  }
  function playRange(t0, t1, opts) {
    const o = opts || {};
    // 撮りながら記録：その場面まで録れた動画にしてから（録画は止めない）
    if (!o.snapped && camWait(t1)) { const back = !!o.back && isLive(); return review(Math.max(0, t0), t1).then((ok) => (ok ? playRange(t0, t1, Object.assign({}, o, { snapped: true, back })) : 'novideo')); }
    stopRange();
    const p = new Promise((resolve) => {
      if (!hasVideo() || !videoAt(Math.max(0, t0))) { resolve('novideo'); return; }
      const R = range = { t0: Math.max(0, t0), t1: Math.min(t1, dur() || t1), loop: !!(opts && opts.loop), fx: !!o.fx, armed: false, resolve };
      emit('range', R);
      drawEnd();
      S.media.seek(R.t0).then(() => { if (range !== R) return; R.armed = true; S.media.play(); });
    });
    // back：ライブから見た 1つの場面（① 記録の「▶ 見る」・⏪ 10秒）は、見終わったら ライブにもどる（見返し中に見たときは、見返しのまま）
    if (o.snapped && o.back) p.then((r) => { if (r === 'end' && camRec() && !isLive() && !range) goLive(); });
    return p;
  }
  function stopRange() {
    const R = range;
    if (!R) return;
    range = null;
    R.resolve('stop');
    emit('range', null);
  }
  function rangeTick(t) {
    const R = range;
    if (!R || !R.armed) return;
    if (t >= R.t1 - 0.03 || S.media.ended) {
      if (R.loop) { R.armed = false; S.media.seek(R.t0).then(() => { if (range === R) { R.armed = true; S.media.play(); } }); return; }
      range = null;
      S.media.pause();
      R.resolve('end');
      emit('range', null);
    }
  }
  /* 動画の部品だけを捨てる（選んだ動画のファイルは、覚えたまま） */
  function drop() {
    stopRange();
    if (S.media) { try { S.media.destroy(); } catch (e) { /* 無視 */ } }
    S.media = null;
  }
  function detach() { drop(); S.files = []; S.file = null; S.snapEnd = null; }
  /* 選んである動画（S.files）で、動画を出し直す。at：はじめに出す通しの時刻（なければ、前に見ていた所） */
  function connect(at) {
    const g = S.game;
    if (!g) return;
    drop();
    const ps = parts(), W = S.W;
    S.files.length = ps.length;
    if (!S.files.some(Boolean)) { S.file = null; emit('media', false); drawWork(); return; }
    const want = at == null ? g.rvPos || 0 : at;
    let start = CH.locate(ps, want).i;
    const here = !!S.files[start];          // 見たい所の動画を、選んであるか
    if (!here) start = S.files.findIndex(Boolean);
    const m = S.media = CH.create(ps, S.files, start);
    S.file = S.files[start];
    m.on('part', (info) => {
      if (S.media !== m) return;
      const p = ps[info.i];
      if (!p) return;
      if (!(p.duration > 0) && !(p.vid && SC.cam && SC.cam.recVid() === p.vid)) p.duration = r1(info.duration);          // 新しい試合の 1本目は、ここで長さが決まる（録っている途中の動画は、止めたときに決まる）
      p.w = info.width || p.w; p.h = info.height || p.h;
      CH.sync(g);
      SC.store.saveGame(g);
    });
    m.on('ready', () => {
      if (S.media !== m) return;
      const o = CH.offs(ps);
      const end = camRec() && S.snapEnd >= 0 ? S.snapEnd : CH.total(ps);          // （録画中に見返す動画は、録れている所まで）
      const t = here ? Math.min(want, Math.max(o[start], end - 0.2)) : o[start];
      m.seek(t).then(() => { if (S.media !== m) return; emit('media', true); drawWork(); });
    });
    m.on('time', (t) => { rangeTick(t); drawTime(); emit('time', r1(t)); });
    m.on('play', () => { drawPlay(); drawEnd(); emit('play'); });
    m.on('pause', () => { drawPlay(); if (S.game) { S.game.rvPos = now(); } emit('pause'); });
    m.on('ended', () => {
      const ranged = !!range;
      rangeTick(m.time); drawPlay(); drawEnd();
      // 録画中に見返していて、録れている所の終わりまで来た：ライブにもどる（場面を見ていたときは、その見方に まかせる）
      if (S.media === m && camRec() && !ranged && !m.hold && m.part === parts().length - 1) goLive();
    });
    m.on('partchange', () => { drawPlay(); drawTime(); });
    m.on('rate', drawPlay);
    m.on('notice', (text) => BT.ui.toast(text, 'warn', 5000));
    m.on('error', (i) => {
      if (S.media !== m) return;
      const t = now();
      BT.ui.toast((ps.length > 1 ? `${i + 1}本目の動画は、` : 'この動画は、') + 'このブラウザでは再生できませんでした。MP4（iPhone・多くのカメラの形）でためしてください', 'err', 9000);
      S.files[i] = null;
      connect(t);
    });
    if (W) { W.stage.innerHTML = ''; W.stage.append(m.el, h('p', { class: 'sc-loading' }, '動画を読み込んでいます…'), W.end); W.end.hidden = true; }
    m.el.setAttribute('playsinline', '');
    m.el.addEventListener('click', toggle);
    drawParts();
  }
  /* 動画を 1本、いまの試合の動画として開く（どの動画かは、名前・長さで当てはめる） */
  function attach(file) { if (file) placeFiles([file]); }

  /* 選んだ動画を、いまの試合の「どの動画か」に当てはめて開く。
       名前と大きさが同じ → その動画
       動画が 1本だけの試合で、長さも同じ（か、まだ長さが分からない）→ その動画（名前だけ ちがう）
       どれでもない → 聞く（次の動画としてつなぐ・○本目の動画として開く）
     hint：「○本目の動画を選ぶ」から来たときの番号 */
  let placing = false;
  async function placeFiles(files, hint) {
    const g = S.game;
    if (!g || placing) return;
    placing = true;
    try {
      const ps = parts();
      const pos = now();
      let target = null, added = null;
      const list = files.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ja', { numeric: true }));
      for (const f of list) {
        const has = S.files.map(Boolean);
        let k = CH.match(ps, { name: f.name, size: f.size }, has, false);
        let info = null;
        if (k < 0) {
          info = await CH.probe(f);
          if (S.game !== g) return;
          if (!info) { BT.ui.toast(`「${f.name || '動画'}」は、このブラウザでは再生できませんでした。MP4（iPhone・多くのカメラの形）でためしてください`, 'err', 9000); continue; }
          if (ps.length === 1 && !(ps[0].duration > 0)) k = 0;                                          // まだ 1回も動画を開いていない試合
          else if (hint != null && list.length === 1 && !has[hint] && CH.near(ps[hint], info.duration)) k = hint;
          else if (ps.length === 1 && !has[0] && CH.near(ps[0], info.duration)) k = 0;                  // 動画が 1本の試合で、長さが同じ
          else {
            const ans = await askWhich(f, info);
            if (S.game !== g) return;
            if (ans == null) continue;
            if (ans === 'add') { k = appendPart(f, info); added = k; } else k = ans;
          }
        }
        // その動画として開く（名前・大きさは、選んだものに合わせる。次に選ぶとき、名前で分かるように）
        const p = ps[k];
        S.files[k] = f;
        p.name = String(f.name || p.name || '').slice(0, 120);
        p.size = f.size || p.size || null;
        if (info) {
          p.w = info.w || p.w; p.h = info.h || p.h;
          if (!(p.duration > 0) || k === ps.length - 1) p.duration = info.duration;                    // 最後の動画は、長さを選んだものに合わせる（後ろの時刻が ずれないので）
        }
        if (target == null || k === added) target = k;
      }
      if (target == null) return;
      CH.sync(g);
      SC.store.saveGame(g);
      const o = CH.offs(ps);
      connect(added != null ? o[added] : S.files[CH.locate(ps, pos).i] ? pos : o[target]);
      if (added != null) afterAdd(added);
    } finally { placing = false; }
  }
  /* どの動画か分からないとき、聞く → Promise<番号 | 'add' | null（やめた）> */
  function askWhich(f, info) {
    return new Promise((resolve) => {
      const ps = parts(), n = ps.length;
      let done = false;
      const fin = (v) => { if (done) return; done = true; s.close(); resolve(v); };
      // 「○本目の動画として開く」を出す所：まだ選んでいなくて、長さが同じ所。最後の動画は、長さがちがっても出す
      const cands = ps.map((p, i) => i).filter((i) => !S.files[i] && (CH.near(ps[i], info.duration) || i === n - 1));
      const sameLen = cands.find((i) => CH.near(ps[i], info.duration));
      const add = canAdd();
      const s = BT.ui.sheet({
        title: 'この動画は、どれですか？',
        body: h('div', { class: 'sc-form' },
          h('p', { class: 'sc-picked' }, '🎬 ', h('b', null, f.name || '動画'), `（${fmt(info.duration)}）`),
          h('p', { class: 'note' }, n === 1 ? `この試合で記録した動画（${ps[0].name || '？'}・${fmt(ps[0].duration)}）とは、ちがう動画のようです。` : 'この試合の、どの動画か分かりませんでした。'),
          add ? h('button', { class: 'btn huge' + (sameLen == null ? ' primary' : ''), id: 'scAsNext', onclick: () => fin('add') }, `次の動画としてつなぐ（${n + 1}本目）`) : null,
          add ? h('p', { class: 'note' }, `次のピリオドの動画のときは、こちら。いままでの記録は そのままで、この動画は ${fmt(CH.total(ps))} から先になります。`) : null,
          cands.map((i) => h('button', { class: 'btn' + (i === sameLen ? ' primary huge' : ''), dataset: { aspart: i }, onclick: () => fin(i) },
            `${i + 1}本目の動画として開く（${ps[i].name || '？'}・${fmt(ps[i].duration)}・長さが${CH.near(ps[i], info.duration) ? '同じ' : 'ちがう'}）`))),
        foot: [h('button', { class: 'btn', id: 'scAskCancel', onclick: () => fin(null) }, 'やめる')],
        onClose: () => { if (!done) { done = true; resolve(null); } }
      });
    });
  }
  /* 次の動画を つなげるか（長さが分かっている動画の後ろにだけ、つなげる） */
  function canAdd() { const ps = parts(); return !camGame() && ps.length < CH.MAX && ps[ps.length - 1].duration > 0; }
  function appendPart(f, info) {
    const ps = parts();
    ps.push(CH.cleanPart({ name: f.name, size: f.size, duration: info.duration, w: info.w, h: info.h }));
    S.files[ps.length - 1] = f;
    return ps.length - 1;
  }
  /* 「次の動画をつなぐ」で選んだ動画 */
  async function addNext(f) {
    const g = S.game;
    if (!g || !f || placing) return;
    const ps = parts();
    const k = CH.match(ps, { name: f.name, size: f.size }, null, false);
    if (k >= 0 && ps[k].duration > 0) {
      BT.ui.toast(`この動画は、もう ${k + 1}本目に つないであります`, 'warn', 5000);
      if (!S.files[k]) placeFiles([f]);
      return;
    }
    if (!(ps[ps.length - 1].duration > 0)) { placeFiles([f]); return; }          // まだ 1本目を開いていない試合：これが 1本目
    if (!canAdd()) { BT.ui.toast(`つなげる動画は、${CH.MAX}本までです`, 'warn', 5000); return; }
    placing = true;
    try {
      const info = await CH.probe(f);
      if (S.game !== g) return;
      if (!info) { BT.ui.toast(`「${f.name || '動画'}」は、このブラウザでは再生できませんでした。MP4（iPhone・多くのカメラの形）でためしてください`, 'err', 9000); return; }
      const i = appendPart(f, info);
      CH.sync(g);
      SC.store.saveGame(g);
      connect(CH.offs(ps)[i]);
      afterAdd(i);
    } finally { placing = false; }
  }
  /* 動画をつないだあと：その動画のはじめから、次のピリオドにするか聞く */
  function afterAdd(i) {
    const g = S.game, ps = parts(), t = CH.offs(ps)[i];
    const cur = BT.periodAt(g, Math.max(0, t - 0.1)), next = cur + 1;
    const hasPer = g.events.some((e) => e.type === 'period' && e.t >= t);
    const s = BT.ui.sheet({
      title: `${i + 1}本目の動画を つなぎました`,
      body: h('div', { class: 'sc-form' },
        h('p', null, `いままでの記録は、そのままです。この動画は、試合の通しの時刻で ${fmt(t)} から先になります。`),
        hasPer ? null : h('button', { class: 'btn primary huge', id: 'scPartPeriod', onclick: () => { BT.addEvent(g, { t, type: 'period', period: next }); save(); s.close(); BT.ui.toast(`この動画のはじめから ${BT.periodLabel(next)} にしました`, 'ok'); } }, `この動画のはじめから ${BT.periodLabel(next)} にする`),
        h('p', { class: 'note' }, 'ピリオドは、あとからでも、上の「1Q」などのボタンで変えられます。')),
      foot: [h('button', { class: 'btn', id: 'scPartKeep', onclick: () => s.close() }, hasPer ? '閉じる' : `${BT.periodLabel(cur)} のまま つづける`)]
    });
  }
  /* 最後の動画を外す（その動画に記録がないときだけ） */
  function removeLastPart() {
    const g = S.game, ps = parts(), n = ps.length;
    if (!g || n < 2) return;
    const t0 = CH.offs(ps)[n - 1];
    const recs = g.events.filter((e) => e.type !== 'period' && e.t >= t0).length;
    if (recs) { BT.ui.toast(`${n}本目の動画には、記録が ${recs}件あります。先に、その記録を消してください`, 'warn', 6000); return; }
    BT.ui.confirm(`${n}本目の動画を外しますか？`, `「${ps[n - 1].name || '動画'}」を、この試合から外します。動画のファイルは消えません。`, '外す', () => {
      if (S.game !== g) return;
      g.events.filter((e) => e.type === 'period' && e.t >= t0).forEach((e) => BT.removeEvent(g, e.id));
      const pos = Math.min(now(), Math.max(0, t0 - 0.2));
      ps.pop();
      S.files.length = ps.length;
      g.rvPos = pos;
      CH.sync(g);
      SC.store.saveGame(g);
      if (SC.keep && SC.keep.prune) SC.keep.prune(g);          // この端末に残した、その動画も消す
      connect(pos);
      emit('change');
      BT.ui.toast(`${n}本目の動画を外しました`, 'ok');
    }, true);
  }
  /* 動画を選んでもらう。
       ホーム：試合を作る（同じ動画の試合があれば、続きを聞く）
       作業の画面：いまの試合の動画として開く（つないだ動画は、まとめて選べる）
       { add: true }：次の動画としてつなぐ / { part: i }：i 番目（0 から）の動画を選ぶ */
  function pickVideo(opts) {
    const o = { add: !!(opts && opts.add === true), part: opts && Number.isInteger(opts.part) ? opts.part : null };
    // 撮りながら記録した試合：カメラへ（この端末にない動画があるときは、保存した動画のファイルを選ぶ）
    if (S.view === 'work' && camGame() && !o.add && o.part == null) {
      const miss = parts().some((p, i) => p.duration > 0 && !S.files[i]);
      if (!miss || camRec() || isLive()) { SC.cam.openCam(); return; }
    }
    const old = document.getElementById('scFile');
    if (old) old.remove();
    const inp = h('input', { type: 'file', id: 'scFile', accept: 'video/*,.mp4,.mov,.m4v,.webm', hidden: true });
    if (S.view === 'work' && S.game && !o.add && parts().length > 1) inp.multiple = true;
    inp.addEventListener('change', () => { const fs = Array.from(inp.files || []); inp.remove(); if (fs.length) gotVideos(fs, o); });
    document.body.append(inp);
    inp.click();
  }
  function gotVideos(files, o) {
    if (S.view === 'work' && S.game) { if (o.add) addNext(files[0]); else placeFiles(files, o.part); return; }
    gotVideo(files[0]);
  }
  function gotVideo(file) {
    const id = SC.store.findBySrc(file);          // （見本の試合は、findBySrc が外す）
    const g = id ? SC.store.loadGame(id) : null;
    if (!g) { newGameSheet(file); return; }
    const sum = BT.summary(g);
    const s = BT.ui.sheet({
      title: 'この動画で記録した試合があります',
      body: h('div', { class: 'sc-form' },
        h('p', null, `${g.date}　${sum.names[0]} ${sum.score[0]} − ${sum.score[1]} ${sum.names[1]}（${sum.n}件の記録）`),
        h('p', { class: 'note' }, '続きから記録したり、場面・スタッツを見たりできます。')),
      foot: [h('button', { class: 'btn', id: 'scNewAnyway', onclick: () => { s.close(); newGameSheet(file); } }, '新しい試合として記録する'),
        h('button', { class: 'btn primary', id: 'scResume', onclick: () => { s.close(); openGame(g, file); } }, '続きを開く')]
    });
  }
  /* ホームで選んだ動画を、前の試合の「次の動画」としてつなぐ */
  function joinGame(id, file) {
    const g = SC.store.loadGame(id);
    if (!g) { BT.ui.toast('その試合の記録が見つかりませんでした', 'err'); return; }
    openGame(g, null);
    setTab('tap');
    addNext(file);
  }

  /* ---------- 試合を作る ---------- */
  function createGame(file, t, cam) {
    const mine = { name: t.name, color: t.color || '#2f6fed', colorName: t.colorName || '青', players: t.players };
    const oc = t.oppColor ? { color: t.oppColor, colorName: t.oppColorName || BT.nearestColorName(t.oppColor) }
      : mine.color.toLowerCase() === '#d93636' ? { color: '#2f6fed', colorName: '青' } : { color: '#d93636', colorName: '赤' };
    const g = BT.newGame({ teams: [mine, Object.assign({ name: t.opp || '', players: t.oppPlayers || [] }, oc)] });
    const t0 = Date.now();
    Object.assign(g, { mode: 'video', startedAt: t0, date: BT.ymdAt(t0, g.tz), rvPos: 0,
      src: { name: file ? file.name : '', size: file ? file.size || null : null, duration: null, w: null, h: null } });
    BT.addEvent(g, { t: 0, type: 'period', period: 1 });
    if (cam) g.cam = true;          // 撮りながら記録（js/sc-cam.js）。動画は、この端末の IndexedDB に
    // もとの「バスケ タップ記録」でも、同じ動画なら時刻あわせなしで開けるように
    g.videos = [{ vid: 'file1', n: 1, startedAt: t0, endedAt: null, duration: null, name: file ? file.name : '', mime: file ? file.type || '' : '', w: null, h: null, bytes: file ? file.size || null : null, status: 'done', gone: true, file: true }];
    return g;
  }
  /* 背番号を、タップで入れたり外したりするマス（0・00・1〜30。「31〜99 も出す」で 99 まで。選んでいる 31 以上は、いつも出す）
     get()：いま選んでいる番号の並び / set(list)：変えたあとの番号の並び（番号の順）。draw()：get() を読みなおして描く */
  let noMore = false;
  function noGrid(get, set, id) {
    const sfx = id || '';          // 1つの小窓に 2つ出すとき（相手の背番号）：'Opp' → #scNoGridOpp・#scNoMoreOpp
    const grid = h('div', { class: 'sc-nogrid', id: 'scNoGrid' + sfx, role: 'group', 'aria-label': '背番号を選ぶ' });
    const more = h('button', { type: 'button', class: 'linkbtn', id: 'scNoMore' + sfx, onclick: () => { noMore = !noMore; draw(); } });
    function draw() {
      const on = new Set(get());
      const shown = ['0', '00'].concat(Array.from({ length: noMore ? 99 : 30 }, (_, k) => String(k + 1)));
      on.forEach((no) => { if (!shown.includes(no)) shown.push(no); });
      grid.innerHTML = '';
      BT.sortNos(shown).forEach((no) => grid.append(h('button', { type: 'button', class: 'sc-nb' + (on.has(no) ? ' on' : ''), dataset: { no }, 'aria-pressed': on.has(no) ? 'true' : 'false',
        onclick: () => { const cur = new Set(get()); if (cur.has(no)) cur.delete(no); else cur.add(no); set(BT.sortNos(Array.from(cur))); draw(); } }, no)));
      more.textContent = noMore ? '31〜99 をかくす' : '31〜99 も出す';
    }
    draw();
    return { el: h('div', { class: 'sc-nogridbox' }, grid, more), draw };
  }
  /* ユニフォームの色のボタンの並び。cur()：いまの色（#rrggbb）・pick({ name, hex })：選んだとき・key：dataset の名前（data-color など） */
  function swatches(cur, pick, key, label) {
    const row = h('div', { class: 'row sc-colors', role: 'group', 'aria-label': label });
    const draw = () => { const now = String(cur() || '').toLowerCase(); row.querySelectorAll('.sw').forEach((b) => { const on = b.dataset.hex === now; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); };
    BT.COLORS.forEach((c) => row.append(h('button', { type: 'button', class: 'sw', 'aria-label': c.name, title: c.name, dataset: { [key]: c.name, hex: c.hex }, style: { background: c.hex }, onclick: () => { pick(c); draw(); } })));
    draw();
    return row;
  }
  /* 新しい試合：自分のチームの名前・ユニフォームの色・背番号（前の試合のものが入っている）・相手の名前。
     相手のユニフォームの色・背番号は、たたんだ所（なくてもよい。あとで ⚙ 設定からも入れられる） */
  function newGameSheet(file, opts) {
    const cam = !!(opts && opts.cam);
    const last = SC.store.team() || { name: '', color: '#2f6fed', colorName: '青', players: [] };
    const name = h('input', { type: 'text', id: 'scTeamName', maxlength: 20, placeholder: '例：致遠館', value: last.name || '', autocomplete: 'off' });
    const nos = h('input', { type: 'text', id: 'scTeamNos', inputmode: 'text', placeholder: '例：4-15　または　4 5 7 8 10', value: BT.formatNumbers((last.players || []).map((p) => p.no)), autocomplete: 'off' });
    const opp = h('input', { type: 'text', id: 'scOppName', maxlength: 20, placeholder: '（なくてもよい）', autocomplete: 'off' });
    const count = h('small', { class: 'note', id: 'scNosCount' });
    const drawCount = () => { const n = BT.parseNumbers(nos.value).length; count.textContent = n ? `${n}人` : '背番号がなくても始められます（あとで足せます）'; };
    /* タップで選ぶマス（文字の欄・一括ボタンと、いつも同じ番号を指す） */
    const grid = noGrid(() => BT.parseNumbers(nos.value), (list) => { nos.value = BT.formatNumbers(list); drawCount(); });
    const draw = () => { drawCount(); grid.draw(); };
    nos.addEventListener('input', draw);
    const preset = (txt, lab) => h('button', { class: 'btn small', dataset: { preset: txt }, onclick: () => { nos.value = txt; draw(); } }, lab);
    let mine = { hex: last.color || '#2f6fed', name: last.colorName || '青' }, oppC = null, oppNos = [];
    const ocount = h('small', { class: 'note', id: 'scOppNosCount' });
    const drawOpp = () => { ocount.textContent = oppNos.length ? `${oppNos.length}人（相手も、自分と同じボタンで記録できます）` : 'なくても記録できます（相手は 得点だけ）'; };
    const ogrid = noGrid(() => oppNos, (list) => { oppNos = list; drawOpp(); }, 'Opp');
    const start = () => {
      const players = BT.playersFromNos(BT.parseNumbers(nos.value), last.players);
      const t = { name: name.value.trim(), color: mine.hex, colorName: mine.name, players, opp: opp.value.trim(),
        oppColor: oppC ? oppC.hex : null, oppColorName: oppC ? oppC.name : null, oppPlayers: BT.playersFromNos(oppNos, []) };
      SC.store.saveTeam({ name: t.name, color: t.color, colorName: t.colorName, players: t.players });
      s.close();
      openGame(createGame(file, t, cam), file);
    };
    /* 前の試合のつづき（次のピリオドの動画）のとき：新しい試合にしないで、その試合につなぐ */
    const prev = file && !cam ? SC.store.games().filter((x) => !x.demo && !x.practice).slice(0, 2) : [];
    const s = BT.ui.sheet({
      title: cam ? '撮りながら記録する試合' : '記録する試合',
      body: h('div', { class: 'sc-form' },
        cam ? h('p', { class: 'sc-picked', id: 'scCamPicked' }, '📹 ', h('b', null, 'この端末のカメラで撮りながら記録します'))
          : h('p', { class: 'sc-picked' }, '🎬 ', h('b', null, file ? file.name : '動画')),
        cam ? h('p', { class: 'note' }, 'iPad などを三脚に置いて、コート全体が入るように。電源につないでおくと安心です（720p で 1時間 約1.4GB）。録画は止めずに、いつでも場面を見返せます。') : null,
        prev.length ? h('div', { class: 'sc-join', id: 'scJoin' }, h('small', null, '前の試合のつづき（次のピリオドの動画）のときは、こちら'),
          prev.map((x) => h('button', { class: 'btn small', dataset: { join: x.id }, onclick: () => { s.close(); joinGame(x.id, file); } },
            `↪ ${x.date}　${(x.names || [])[0] || ''} ${(x.score || [0, 0])[0]} − ${(x.score || [0, 0])[1]} ${(x.names || [])[1] || ''} に つなぐ`))) : null,
        h('label', { class: 'field' }, h('span', null, '自分のチームの名前'), name),
        h('div', { class: 'field' }, h('span', null, '自分のユニフォームの色'), swatches(() => mine.hex, (c) => { mine = c; }, 'color', '自分のユニフォームの色')),
        h('div', { class: 'field' }, h('span', null, '自分のチームの背番号（タップで選ぶ）'), h('div', { class: 'row' }, preset('4-15', '4〜15'), preset('4-18', '4〜18'), preset('', '全部はずす'), count), grid.el,
          h('label', { class: 'sc-nostext' }, h('small', null, '文字で入れてもかまいません'), nos)),
        h('label', { class: 'field' }, h('span', null, '相手の名前'), opp),
        h('details', { class: 'sc-oppmore', id: 'scOppMore' }, h('summary', null, '相手のユニフォームの色・背番号も入れる（なくてもよい）'),
          h('div', { class: 'field' }, h('span', null, '相手のユニフォームの色'), swatches(() => (oppC ? oppC.hex : ''), (c) => { oppC = c; }, 'oppcolor', '相手のユニフォームの色')),
          h('div', { class: 'field' }, h('span', null, '相手の背番号（タップで選ぶ）'), ocount, ogrid.el)),
        h('p', { class: 'note' }, '相手は、ふだんは得点（+1・+2・+3）だけを記録します。相手の背番号を入れると、相手も「プレー＋背番号」で記録できます。ユニフォームの色・背番号は、あとで ⚙ 設定から入れても、記録ずみのプレーに 背番号を付けられます。')),
      foot: [h('button', { class: 'btn', onclick: () => s.close() }, 'やめる'), h('button', { class: 'btn primary', id: 'scStart', onclick: start }, cam ? '📹 カメラを開く' : '▶ 記録をはじめる')]
    });
    draw();
    drawOpp();
  }

  /* ---------- 保存 ---------- */
  function save() {
    const g = S.game;
    if (!g) return;
    g.updatedAt = Date.now();
    if (hasVideo()) g.rvPos = now();
    if (!SC.store.saveGame(g) && !S.saveWarned) {
      S.saveWarned = true;
      BT.ui.toast('このブラウザに記録を保存できませんでした（保存場所がいっぱい・プライベートブラウズ など）。⚙ 設定の「データ」から、ファイルに書き出してください', 'err', 10000);
    }
    emit('change');
  }
  function savePrefs() { SC.store.savePrefs(S.prefs); applyTheme(); emit('prefs'); }
  function applyTheme() {
    const t = S.prefs.theme;
    if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  }

  /* ---------- 画面の切りかえ ---------- */
  function guard() { if (S.guarded || !root.history || !history.pushState) return; history.pushState({ sc: 1 }, ''); S.guarded = true; }
  /* 画面いっぱいに重ねた画面を、ホームからも開けるように：「戻る」で その画面だけを閉じる。閉じるときは uncover（ホームなら、足した履歴を1つ戻す） */
  function cover(fn) { S.overlay = fn; guard(); }
  function uncover(fn) {
    if (S.overlay === fn) S.overlay = null;
    if (S.view === 'home' && S.guarded && root.history) { S.guarded = false; S.skipPop = true; try { history.back(); } catch (e) { S.skipPop = false; } }
  }
  /* 作業の画面から ホームへ。録画中なら、止めてから（聞く） */
  function leaveWork() {
    if (camRec()) {
      BT.ui.confirm('録画を止めて、ホームに戻りますか？', '撮った所までは、この試合の動画として、この端末に残ります。', '止めて戻る', () => { SC.cam.stop().then(() => { if (S.view === 'work') goHome(); }); });
      return;
    }
    goHome();
  }
  function goHome() {
    emit('leave', S.view);
    if (S.game) save();
    detach();
    BT.ui.closeSheet(true);
    BT.ui.keepAwake(false);
    S.game = null; S.W = null; S.view = 'home';
    if (S.guarded && root.history) { S.guarded = false; S.skipPop = true; try { history.back(); } catch (e) { S.skipPop = false; } }
    renderHome();
  }
  /* 動画を使わない画面（練習のシュート記録）に入る：動画・試合を片づけて、空の #view を返す */
  function enterView(name) {
    if (S.game) save();
    detach();
    BT.ui.closeSheet(true);
    S.game = null; S.W = null; S.view = name;
    document.body.dataset.view = name;
    const V = $('#view');
    V.innerHTML = '';
    guard();
    BT.ui.keepAwake(true);
    return V;
  }
  /* 試合を開く。file があれば、その動画をつなぐ。なければ、スタッツから（動画は、あとで選べる） */
  function openGame(g, file) {
    detach();
    BT.ui.closeSheet(true);
    S.game = g;
    CH.ensure(g);
    S.view = 'work';
    S.tab = file ? 'tap' : (g.events.some((e) => e.type !== 'period') ? 'stats' : 'tap');
    SC.store.saveGame(g);
    buildWork();
    guard();
    BT.ui.keepAwake(true);
    emit('open', !!file);          // （file：動画を選んで開いた。js/sc-keep.js は、選んでいない動画を この端末に残したもので開く）
    if (file) placeFiles([file]);
    else if (camGame()) SC.cam.opened(g);          // 撮りながら記録した試合：この端末の動画を開く（まだ撮っていなければ、カメラ）
    setTab(S.tab);
  }

  /* ========== ホーム ========== */
  function renderHome() {
    document.body.dataset.view = 'home';
    const V = $('#view');
    V.innerHTML = '';
    const list = SC.store.games().filter((g) => !g.demo && !g.practice);          // 見本の試合（js/sc-demo.js）と、練習の記録（js/sc-practice.js）は、この一覧に出さない
    const row = (g) => h('button', { class: 'sc-game', dataset: { id: g.id }, onclick: () => { const game = SC.store.loadGame(g.id); if (game) openGame(game, null); else { BT.ui.toast('この試合の記録が見つかりませんでした', 'err'); renderHome(); } } },
      h('span', { class: 'when' }, g.date),
      h('span', { class: 'vs' }, (g.names || [])[0], h('b', null, ` ${(g.score || [0, 0])[0]} − ${(g.score || [0, 0])[1]} `), (g.names || [])[1]),
      h('small', { class: 'note' }, `${g.n || 0}件の記録${g.cam ? '・📹 撮りながら記録' : g.parts && g.parts.length > 1 ? `・動画 ${g.parts.length}本` : g.src && g.src.name ? '・' + g.src.name : ''}`),
      h('span', { class: 'arr', 'aria-hidden': 'true' }, '›'));
    V.append(
      h('header', { class: 'hbar' },
        h('div', { class: 'brand' }, h('span', { class: 'logo', 'aria-hidden': 'true' }, '🏀'), h('div', null, h('b', null, SC.APP), h('small', null, SC.TAGLINE))),
        h('button', { class: 'btn icon', id: 'scHomeSettings', 'aria-label': '設定', onclick: () => openSettings() }, '⚙')),
      h('main', { class: 'home' },
        h('button', { class: 'sc-hero', id: 'scPick', onclick: pickVideo },
          h('span', { class: 'mi', 'aria-hidden': 'true' }, '🎬'),
          h('span', { class: 'mt' }, h('b', null, '試合の動画を選ぶ'), h('small', null, '選んだら、動画を見ながらタップで記録。場面とスタッツが、そのままできます'))),
        h('div', { id: 'scHomeReels' }),          // 場面集（js/sc-reels.js。いちばん上の近くに：ホームから 1タップで 続けて再生）
        h('ol', { class: 'sc-steps', 'aria-label': '使い方の流れ' },
          h('li', null, h('b', null, '① 記録'), h('span', null, '動画を止めたり戻したりしながら、プレーと背番号をタップ')),
          h('li', null, h('b', null, '② 場面'), h('span', null, '記録した場面が、もう並んでいます。選手ごと・プレーごとに見る・1本の動画にする')),
          h('li', null, h('b', null, '③ スタッツ'), h('span', null, '成功率・選手ごとの数。反省会で、みんなで見られる画面も'))),
        h('div', { id: 'scHomeCam' }),
        h('div', { id: 'scHomePractice' }),
        h('div', { id: 'scHomeExtra' }),
        list.length ? h('section', { class: 'card' }, h('h2', null, 'これまでの試合'), h('div', { class: 'sc-games', id: 'scGames' }, list.map(row)),
          h('p', { class: 'note', id: 'scGamesNote' }, SC.keep && SC.keep.supported() && S.prefs.keepVideo !== false
            ? '押すと、スタッツが開きます。「💾」の試合は、動画も すぐ開きます（この端末に残してあります）。ほかの試合は、同じ動画をもう一度選びます。'
            : '押すと、スタッツが開きます。場面を見るときは、同じ動画をもう一度選びます（動画の中身は、保存していません）。')) : null,
        h('div', { id: 'scHomePracticeList' }),
        h('div', { class: 'row center' }, h('button', { class: 'linkbtn', id: 'scImport', onclick: importFile }, '📂 記録のファイル（.json）を開く')),
        h('p', { class: 'note center' }, '🔒 記録は、この端末のブラウザの中に保存します。動画は、どこにも送りません。')));
    emit('home');
    root.scrollTo(0, 0);
  }
  async function importFile() {
    const f = await BT.ui.pickText();
    if (!f) return;
    try {
      const g = BT.importData(f.text);
      let pr = null;
      try { pr = JSON.parse(f.text); } catch (e) { /* 無視 */ }
      if (SC.practice && SC.practice.isPractice(pr)) {          // 練習のシュート記録（動画なし）
        SC.practice.restore(g, pr);
        if (SC.store.loadGame(g.id)) g.id = BT.uid('g');
        SC.store.saveGame(g);          // 開いたら、すぐ この端末にも入れる（1本も足さずに閉じても、残る）
        SC.practice.open(g);
        BT.ui.toast('練習の記録を開きました', 'ok');
        return;
      }
      try {          // つないだ動画・守り方の印・場面集（BT.importData は知らないので、ここで戻す）
        const raw = JSON.parse(f.text);
        if (raw && Array.isArray(raw.parts) && raw.parts.length > 1) g.parts = CH.clean(raw.parts);
        const def = raw && SC.def ? SC.def.core.clean(raw.defense) : null;
        if (def) g.defense = def;
        const reels = raw && SC.reels ? SC.reels.core.clean(raw.reels) : null;          // 場面集（js/sc-reels.js）
        if (reels) g.reels = reels;
        const fx = raw && SC.fx ? SC.fx.core.clean(raw.fx) : null;          // 場面の編集（js/sc-fx.js）
        if (fx) g.fx = fx;
      } catch (e) { /* 無視 */ }
      if (!BT.isReview(g)) throw new Error('試合を見ながら記録したファイルです（記録の時刻が、動画の時刻ではありません）。もとの「バスケ タップ記録」で開いてください');
      if (SC.store.loadGame(g.id)) g.id = BT.uid('g');
      openGame(g, null);
      BT.ui.toast('記録のファイルを開きました', 'ok');
    } catch (e) { BT.ui.toast('開けませんでした：' + e.message, 'err', 8000); }
  }

  /* ========== 作業の画面（動画＋タブ） ========== */
  function buildWork() {
    document.body.dataset.view = 'work';
    const V = $('#view');
    V.innerHTML = '';
    const W = S.W = {};
    W.score = h('button', { class: 'sc-score', id: 'scScore', 'aria-label': '得点', onclick: () => setTab('stats') });
    W.period = h('button', { class: 'sc-period', id: 'scPeriod', 'aria-label': 'ピリオド', onclick: openPeriod }, '1Q');
    W.bar = h('header', { class: 'sc-bar' },
      h('button', { class: 'btn icon', id: 'scHome', 'aria-label': 'ホームへ', onclick: leaveWork }, '🏠'),
      W.score, W.period,
      h('button', { class: 'btn icon', id: 'scSettings', 'aria-label': '設定', onclick: () => openSettings() }, '⚙'));
    W.stage = h('div', { class: 'sc-stage', id: 'scStage' });
    W.end = h('div', { class: 'sc-end', id: 'scEnd', hidden: true });          // 動画の最後まで来たときの「次の動画をつなぐ」
    W.fill = h('i', { class: 'fill' });
    W.marks = h('div', { class: 'marks' });
    W.thumb = h('i', { class: 'thumb' });
    W.seek = h('div', { class: 'sc-seek', id: 'scSeek', role: 'slider', tabindex: '0', 'aria-label': '動画の位置（指でなぞって動かす）' }, W.marks, W.fill, W.thumb);
    W.time = h('span', { class: 'sc-time', id: 'scTime' }, '0:00 / 0:00');
    const tb = (id, label, aria, fn, cls) => h('button', { class: 'sc-tb' + (cls ? ' ' + cls : ''), id, 'aria-label': aria, title: aria, onclick: fn }, label);
    W.playBtn = tb('scPlay', '▶', '再生・一時停止', toggle, 'play');
    W.rate = tb('scRate', '×1', '再生の速さ（×1・×0.5・×0.25・×2）', nextRate, 'rate');
    W.ctl = h('div', { class: 'sc-ctl' },
      tb('scBack', '−5', '5秒もどる', () => step(-5)), tb('scPrevF', '◀', '1コマもどる', () => step(-1 / 30), 'fr'),
      W.playBtn,
      tb('scNextF', '▶', '1コマすすむ', () => step(1 / 30), 'fr'), tb('scFwd', '+5', '5秒すすむ', () => step(5)), W.rate, W.time);
    W.parts = h('div', { class: 'sc-parts', id: 'scParts', hidden: true });          // つないだ動画の並び（① ② … ＋）
    W.under = h('div', { class: 'sc-under' }, W.seek, W.parts, W.ctl);               // 動画の下の操作（位置のバー・動画の並び・再生のボタン）のまとまり
    W.video = h('section', { class: 'sc-video', 'aria-label': '動画' }, W.stage, W.under);
    W.tabs = h('nav', { class: 'sc-tabs', role: 'tablist', 'aria-label': '記録・場面・スタッツ' }, TABS.map(([id, n, label]) =>
      h('button', { class: 'sc-tab', id: 'scTab-' + id, role: 'tab', dataset: { tab: id }, onclick: () => setTab(id) }, h('i', null, n), h('b', null, label), h('small', { class: 'bdg', hidden: true }))));
    W.panes = {};
    W.panel = h('div', { class: 'sc-panel' }, TABS.map(([id]) => (W.panes[id] = h('section', { class: 'sc-pane', id: 'scPane-' + id, role: 'tabpanel', dataset: { pane: id }, hidden: true }))));
    W.side = h('div', { class: 'sc-side' }, W.tabs, W.panel);
    W.root = h('div', { class: 'sc-work', id: 'scWork' }, W.bar, W.video, W.side);
    V.append(W.root);
    seekEvents(W.seek);
    TABS.forEach(([id]) => { const p = panels[id]; if (p && p.mount) { try { p.mount(W.panes[id]); } catch (e) { console.error('[panel mount]', id, e); } } });
    emit('build', W);          // （撮りながら記録の帯などを足す所）
    drawWork();
    root.scrollTo(0, 0);
  }
  /* 動画の所・上の帯・タブの数字を、いまの状態に合わせる */
  function drawWork() {
    const W = S.W, g = S.game;
    if (!W || !g) return;
    const sc = BT.score(g);
    W.score.innerHTML = '';
    W.score.append(h('span', { class: 'tn' }, BT.teamName(g, 0)), h('b', null, `${sc[0]} − ${sc[1]}`), h('span', { class: 'tn' }, BT.teamName(g, 1)));
    W.period.textContent = BT.periodLabel(BT.periodAt(g, now()));
    const ps = parts();
    W.root.classList.toggle('sc-islive', isLive());
    if (!S.media && camGame()) {
      W.stage.innerHTML = '';
      W.stage.append(h('div', { class: 'sc-novideo', id: 'scNoVideo' },
        h('button', { class: 'btn primary', id: 'scCamHere', onclick: () => SC.cam.openCam() }, '📹 カメラを開く'),
        ps.some((p) => p.duration > 0) ? h('button', { class: 'btn', id: 'scPickHere', onclick: () => pickVideo({ part: ps.findIndex((p, i) => p.duration > 0 && !S.files[i]) }) }, '🎬 保存した動画を選ぶ') : null,
        h('p', { class: 'small' }, ps.some((p) => p.duration > 0) ? 'この端末に、この試合の動画が見つからないときは、「📲 写真に保存」した動画を選べます。' : 'カメラを開いて、「● 録画スタート」を押すと、記録できます。')));
    } else if (!S.media && S.waitVideo) {          // この端末に残した動画を開いている（js/sc-keep.js）
      W.stage.innerHTML = '';
      W.stage.append(h('p', { class: 'sc-loading', id: 'scKeepLoading' }, '💾 この端末に残した動画を開いています…'));
    } else if (!S.media) {
      W.stage.innerHTML = '';
      W.stage.append(h('div', { class: 'sc-novideo', id: 'scNoVideo' },
        h('button', { class: 'btn primary', id: 'scPickHere', onclick: pickVideo }, ps.length > 1 ? '🎬 この試合の動画を選ぶ（まとめて選べます）' : '🎬 この試合の動画を選ぶ'),
        ps.length > 1 ? h('p', { id: 'scSrcList' }, '記録した動画：' + ps.map((p, i) => `${CIRC[i] || i + 1} ${p.name || '？'}${p.duration ? `（${fmt(p.duration)}）` : ''}`).join('　'))
          : g.src && g.src.name ? h('p', null, `記録した動画：${g.src.name}${g.src.duration ? `（${fmt(g.src.duration)}）` : ''}`) : null,
        h('p', { class: 'small' }, 'スタッツは、動画がなくても見られます。記録・場面は、同じ動画を選ぶと続きからできます。')));
    } else if (hasVideo()) {
      const l = W.stage.querySelector('.sc-loading');
      if (l) l.remove();
    }
    W.ctl.classList.toggle('off', !hasVideo());
    drawParts();
    drawMarks();
    drawTime();
    drawPlay();
    drawBadges();
  }
  function drawBadges() {
    const W = S.W;
    if (!W) return;
    TABS.forEach(([id]) => {
      const el = W.tabs.querySelector(`#scTab-${id} .bdg`);          // （W.root にも data-tab が付くので、id で選ぶ）
      let t = '';
      try { t = panels[id] && panels[id].badge ? panels[id].badge() || '' : ''; } catch (e) { t = ''; }
      el.textContent = t; el.hidden = !t;
    });
  }
  function drawPlay() {
    const W = S.W;
    if (!W) return;
    const playing = hasVideo() && !S.media.paused && !S.media.ended;
    W.playBtn.textContent = playing ? '⏸' : '▶';
    W.playBtn.classList.toggle('on', playing);
    const r = S.media ? S.media.rate : 1;
    W.rate.textContent = '×' + r;
    W.rate.classList.toggle('on', r !== 1);
  }
  function drawTime() {
    const W = S.W, g = S.game;
    if (!W || !g) return;
    const t = now(), d = dur();
    W.time.textContent = `${fmt(t)} / ${fmt(d)}`;
    const p = d > 0 ? BT.clamp(t / d, 0, 1) * 100 : 0;
    W.fill.style.width = p + '%';
    W.thumb.style.left = p + '%';
    const per = BT.periodLabel(BT.periodAt(g, t));
    if (W.period.textContent !== per) W.period.textContent = per;
    if (g.parts && g.parts.length > 1) {          // つないだ動画の並びの「いまの動画」
      const c = CH.locate(g.parts, t).i;
      if (c !== W.partCur) { W.partCur = c; $$('.sc-part[data-part]', W.parts).forEach((b) => b.classList.toggle('on', Number(b.dataset.part) === c)); }
    }
    drawEnd();
  }
  /* つないだ動画の並び（2本より多いときだけ出す）：① ② … ＋ 動画。いまの動画に色。選んでいない動画は点線（押すと選ぶ） */
  function drawParts() {
    const W = S.W, g = S.game;
    if (!W || !g) return;
    const ps = parts(), box = W.parts;
    box.hidden = ps.length < 2;
    box.innerHTML = '';
    W.root.classList.toggle('sc-multi', ps.length > 1);
    if (ps.length < 2) return;
    const o = CH.offs(ps), cur = W.partCur = CH.locate(ps, now()).i;
    ps.forEach((p, i) => {
      const has = !!S.files[i];
      box.append(h('button', { class: 'sc-part' + (i === cur ? ' on' : '') + (has ? '' : ' none'), dataset: { part: i }, 'aria-label': `${i + 1}本目の動画${has ? '' : '（まだ選んでいません）'}`, title: p.name || '',
        onclick: () => { if (S.files[i]) { stopRange(); seek(o[i]); } else pickVideo({ part: i }); } },
        h('b', null, CIRC[i] || String(i + 1)), h('small', null, has ? fmt(p.duration) : '選ぶ')));
    });
    if (canAdd()) box.append(h('button', { class: 'sc-part add', id: 'scAddPart', 'aria-label': '次の動画をつなぐ', onclick: () => pickVideo({ add: true }) }, '＋ 動画'));
  }
  /* 動画の最後まで来たとき、動画の下のほうに出すボタン：次の動画をつなぐ（つないである次の動画を まだ選んでいないときは、それを選ぶ） */
  function drawEnd() {
    const W = S.W;
    if (!W || !W.end) return;
    const show = hasVideo() && S.media.ended && !range && !S.media.hold;
    if (!show) { if (!W.end.hidden) W.end.hidden = true; return; }
    if (!W.end.hidden) return;
    const ps = parts(), i = S.media.part, last = i >= ps.length - 1;
    if (last && !canAdd()) return;
    W.end.innerHTML = '';
    W.end.append(h('button', { class: 'btn', id: 'scNextVideo', onclick: (e) => { e.stopPropagation(); pickVideo(last ? { add: true } : { part: i + 1 }); } }, last ? '🎬 次のピリオドの動画をつなぐ' : `🎬 ${i + 2}本目の動画を選ぶ`));
    W.end.hidden = false;
  }
  /* 位置のバーの印：自分の記録（チームの色）・相手の得点（灰色）・ピリオドの始まり（たての線） */
  function drawMarks() {
    const W = S.W, g = S.game;
    if (!W || !g) return;
    const d = dur();
    W.marks.innerHTML = '';
    if (!(d > 0)) return;
    g.events.forEach((e) => {
      if (e.t > d) return;
      const cls = e.type === 'period' ? 'per' : e.team === 1 ? 'opp' : 'me';
      if (e.type === 'period' && e.t <= 0) return;
      W.marks.append(h('i', { class: cls, style: { left: (e.t / d) * 100 + '%' } }));
    });
    // つないだ動画：境目（切れ目）と、まだ選んでいない動画の所（しま模様）
    const ps = parts();
    if (ps.length > 1) {
      const o = CH.offs(ps);
      ps.forEach((p, i) => {
        if (!S.files[i] && hasVideo()) W.marks.append(h('i', { class: 'gap', style: { left: (o[i] / d) * 100 + '%', width: ((o[i + 1] - o[i]) / d) * 100 + '%' } }));
        if (i > 0) W.marks.append(h('i', { class: 'cut', style: { left: (o[i] / d) * 100 + '%' } }));
      });
    }
  }
  function step(d) {
    if (isLive()) { if (d < 0 && camRec()) seek(Math.max(0, now() + d), true); return; }          // ライブ：もどる → その所から見返す
    if (!hasVideo()) return;
    stopRange(); if (Math.abs(d) < 1) S.media.pause(); seek(S.media.time + d); }
  function nextRate() { if (!hasVideo()) return; const i = RATES.indexOf(S.media.rate); S.media.rate = RATES[(i + 1) % RATES.length]; drawPlay(); }
  function seekEvents(bar) {
    let drag = false, hole = null;          // hole：動画を選んでいない所を なぞった（指を離したら、知らせる）
    const at = (e) => { const r = bar.getBoundingClientRect(); return BT.clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * dur(); };
    const move = (e) => { if (!drag || !hasVideo()) return; const t = at(e); hole = S.media.scrub(t) === false ? t : null; drawTime(); };
    bar.addEventListener('pointerdown', (e) => {
      if (!hasVideo()) return;
      drag = true; stopRange();
      try { bar.setPointerCapture(e.pointerId); } catch (err) { /* 無視 */ }
      move(e);
    });
    bar.addEventListener('pointermove', move);
    const up = () => { if (!drag) return; drag = false; if (S.game) S.game.rvPos = now(); emit('time', now()); if (hole != null) { noPart(hole); hole = null; } };
    bar.addEventListener('pointerup', up);
    bar.addEventListener('pointercancel', up);
    bar.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); step(-5); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(5); } });
  }
  function setTab(id, arg) {
    const W = S.W;
    if (!W || !panels[id]) return;
    const prev = S.tab;
    if (prev !== id && panels[prev] && panels[prev].hide) { try { panels[prev].hide(); } catch (e) { console.error('[panel hide]', prev, e); } }
    S.tab = id;
    TABS.forEach(([k]) => {
      W.panes[k].hidden = k !== id;
      const b = W.tabs.querySelector(`#scTab-${k}`);
      b.classList.toggle('on', k === id);
      b.setAttribute('aria-selected', k === id ? 'true' : 'false');
    });
    W.root.dataset.tab = id;
    if (panels[id].show) { try { panels[id].show(arg); } catch (e) { console.error('[panel show]', id, e); } }
    emit('tab', id);
  }

  /* ---------- ピリオド（動画のいまの時刻から、次のピリオド） ---------- */
  function openPeriod() {
    const g = S.game;
    pause();
    const t = now(), cur = BT.periodAt(g, t);
    const add = (p) => { BT.addEvent(g, { t, type: 'period', period: p }); save(); s.close(); BT.ui.toast(`${BT.periodLabel(p)} を、動画の ${fmt(t)} からにしました`, 'ok'); };
    const starts = BT.sorted(g).filter((e) => e.type === 'period');
    const s = BT.ui.sheet({
      title: `ピリオド（いまは ${BT.periodLabel(cur)}）`,
      body: h('div', { class: 'sc-form' },
        h('button', { class: 'btn primary huge', id: 'scNextPeriod', onclick: () => add(cur + 1) }, `ここから ${BT.periodLabel(cur + 1)}（動画の ${fmt(t)}）`),
        h('p', { class: 'note' }, '動画を、次のピリオドが始まる所まで動かしてから押します。それより後の記録が、そのピリオドになります。'),
        canAdd() ? h('button', { class: 'btn', id: 'scPerAddVideo', onclick: () => { s.close(); pickVideo({ add: true }); } }, '🎬 次のピリオドは、別の動画 → つなぐ') : null,
        canAdd() ? h('p', { class: 'note' }, 'ピリオドごとに動画が分かれているときは、次の動画をつなぐと、同じ試合のまま 続きを記録できます。') : null,
        h('div', { class: 'sc-plist' }, starts.map((e) => h('div', { class: 'row' },
          h('button', { class: 'btn small', onclick: () => { s.close(); seek(e.t); } }, `${BT.periodLabel(e.period)}：${fmt(e.t)} から`),
          e.t > 0 ? h('button', { class: 'linkbtn', dataset: { delperiod: e.id }, onclick: () => { BT.removeEvent(g, e.id); save(); openPeriod(); } }, '消す') : null))))
    });
  }

  /* ========== 設定（節は、パネルも足せる） ========== */
  function settings(def) { const i = sections.findIndex((x) => x.id === def.id); if (i >= 0) sections[i] = def; else sections.push(def); }
  function openSettings(focus) {
    pause();
    const body = h('div', { class: 'settings sc-settings' });
    const redraw = () => openSettings(focus);
    sections.slice().sort((a, b) => (a.order || 50) - (b.order || 50)).forEach((sec) => {
      if (sec.when && !sec.when()) return;
      const box = h('section', { class: 'field sc-sec', id: 'scSec-' + sec.id }, h('span', null, sec.title));
      try { sec.render(box, redraw); } catch (e) { console.error('[settings]', sec.id, e); box.append(h('p', { class: 'note warn' }, 'この設定を出せませんでした')); }
      body.append(box);
    });
    const keep = (() => { const b = document.querySelector('#sheet .sheet-body'); return b && document.querySelector('#sheet .sc-settings') ? b.scrollTop : null; })();
    const s = BT.ui.sheet({ title: '設定', wide: true, body });
    if (keep != null) s.body.scrollTop = keep;
    else if (focus) { const el = document.getElementById('scSec-' + focus); if (el && el.scrollIntoView) el.scrollIntoView(); }
  }
  /* 設定の部品（パネルの設定の節でも使える） */
  const ui = {
    /* チェック：obj[key] を切りかえる。after は、切りかえたあと */
    noGrid,
    check(obj, key, label, after) {
      return h('label', { class: 'chk' }, h('input', { type: 'checkbox', dataset: { pref: key }, checked: !!obj[key], onchange: (e) => { obj[key] = e.target.checked; savePrefs(); if (after) after(); } }), label);
    },
    /* えらぶボタンの並び：[[値, 文字], …] */
    choice(cur, list, pick, name) {
      return h('div', { class: 'row', role: 'group' }, list.map(([v, lab]) => h('button', { class: 'btn small' + (cur === v ? ' on' : ''), 'aria-pressed': cur === v ? 'true' : 'false', dataset: { [name || 'choice']: String(v) }, onclick: () => pick(v) }, lab)));
    }
  };
  /* 土台が持つ設定：チーム・背番号／画面の色／データ */
  settings({ id: 'team', title: '👥 チーム・背番号・ユニフォーム', order: 10, when: () => !!S.game, render(box, redraw) {
    const g = S.game;
    /* 1つのチーム（tm：0 自分・1 相手）の 名前・ユニフォームの色・背番号（タップのマス・文字の欄）・名前の欄・背番号のない記録。
       変えたら、その場で書き換える（小窓は閉じない）。自分のチームは、次の試合のために覚える */
    const block = (tm) => {
      const t = g.teams[tm], O = tm === 1;
      const changed = () => { if (!O) SC.store.saveTeam(t); save(); drawWork(); emit('team'); };
      const name = h('input', { type: 'text', id: O ? 'setOppName' : 'setTeamName', maxlength: 20, value: t.name || '', placeholder: O ? '相手の名前' : '自分のチームの名前', onchange: (e) => { t.name = e.target.value.trim().slice(0, 20); changed(); } });
      const namesBox = h('div', { class: 'sc-nameswrap' });
      const drawNames = () => {
        namesBox.innerHTML = '';
        if (t.players.length) namesBox.append(h('div', { class: 'sc-names' }, t.players.map((p) => h('label', null, h('b', null, '#' + p.no), h('input', { type: 'text', maxlength: 12, value: p.name || '', placeholder: '名前', dataset: { [O ? 'oppname' : 'pname']: p.no }, onchange: (e) => { p.name = e.target.value.trim().slice(0, 12); changed(); } })))));
      };
      const setNos = (list) => {
        const had = t.players.length > 0;
        t.players = BT.playersFromNos(list, t.players); changed(); nos.value = BT.formatNumbers(t.players.map((p) => p.no)); drawNames(); grid.draw();
        if (O && had !== t.players.length > 0) redraw();          // 相手の背番号が「ある・ない」に かわった：① 記録するもの の説明も かわる
      };
      const nos = h('input', { type: 'text', id: O ? 'setOppNos' : 'setTeamNos', value: BT.formatNumbers(t.players.map((p) => p.no)), placeholder: '例：4-15', onchange: (e) => setNos(BT.parseNumbers(e.target.value)) });
      const grid = noGrid(() => t.players.map((p) => p.no), setNos, O ? 'Opp' : '');
      drawNames();
      // 背番号のない記録：🔢 場面を見ながら、順に付ける（① 記録のパネル）
      const left = SC.tap ? SC.tap.logic.fixList(g, tm, false).length : 0;
      const any = g.events.some((e) => e.team === tm && e.type !== 'period' && e.type !== 'mark');
      const fix = any ? h('div', { class: 'row sc-fixrow' }, h('small', { class: 'note', id: O ? 'setOppLeft' : 'setTeamLeft' }, left ? `背番号のない記録：${left}件` : '記録には、どれも背番号があります'),
        h('button', { class: 'btn small', dataset: { fixteam: tm }, onclick: () => { BT.ui.closeSheet(true); if (SC.tap) SC.tap.fix(tm, { all: !left }); } }, left ? '🔢 場面を見ながら付ける' : '🔢 付け直す')) : null;
      return h('section', { class: 'sc-teamblk' + (O ? ' opp' : ''), id: O ? 'setOppBlock' : 'setTeamBlock' },
        h('h4', null, O ? '相手' : '自分のチーム'),
        h('label', { class: 'field' }, h('small', null, '名前'), name),
        h('div', { class: 'field' }, h('small', null, 'ユニフォームの色'), swatches(() => t.color, (c) => { t.color = c.hex; t.colorName = c.name; changed(); }, O ? 'oppcolor' : 'color', O ? '相手のユニフォームの色' : 'チームの色')),
        h('div', { class: 'field' }, h('small', null, O ? '背番号（入れると、相手も「プレー＋背番号」で記録できます。なくてもかまいません）' : '背番号（タップで入れたり外したりできます）'), grid.el,
          h('label', { class: 'sc-nostext' }, h('small', null, '文字で入れてもかまいません（「4-15」「4 5 7」のように）'), nos)),
        namesBox, fix);
    };
    box.append(block(0), block(1),
      h('p', { class: 'note' }, 'ユニフォームを決めずに記録しても、あとで背番号を入れて、記録ずみのプレーに「だれか」を付けられます（📋 記録の一覧 の「🔢 背番号をあとで付ける」でも）。'));
  } });
  settings({ id: 'video', title: '🎬 動画（ピリオドごとの動画をつなぐ）', order: 12, when: () => !!S.game, render(box, redraw) {
    if (camGame()) { SC.cam.settings(box, redraw); return; }          // 撮りながら記録した試合：撮った動画・保存・画質
    const ps = parts(), o = CH.offs(ps), n = ps.length;
    box.append(h('div', { class: 'sc-vlist', id: 'setParts' }, ps.map((p, i) => h('div', { class: 'row', dataset: { vpart: i } },
      h('span', { class: 'sc-vname' }, h('b', null, `${n > 1 ? (CIRC[i] || i + 1) + ' ' : ''}${p.name || '（まだ選んでいません）'}`),
        h('small', { class: 'note' }, [p.duration ? fmt(p.duration) : '', n > 1 && p.duration ? `${fmt(o[i])} から` : '', S.files[i] ? '開いています' : ''].filter(Boolean).join('・'))),
      S.files[i] ? null : h('button', { class: 'btn small', dataset: { pickpart: i }, onclick: () => { BT.ui.closeSheet(); pickVideo({ part: i }); } }, '選ぶ'),
      i === n - 1 && n > 1 ? h('button', { class: 'linkbtn', id: 'setDelPart', onclick: removeLastPart }, '外す') : null))),
      canAdd() ? h('div', { class: 'row' }, h('button', { class: 'btn small', id: 'setAddPart', onclick: () => { BT.ui.closeSheet(); pickVideo({ add: true }); } }, '＋ 次の動画をつなぐ')) : null,
      h('p', { class: 'note' }, 'ピリオドごとに動画が分かれているときは、順につなぐと、1つの試合として 記録・場面・スタッツが つながります。' +
        (SC.keep && SC.keep.supported() && S.prefs.keepVideo !== false ? '選んだ動画は、この端末に残します（下の「💾 この端末に残す動画」）。残した動画は、次に開いたとき 選び直さずに すぐ開きます。' : '動画の中身は 保存しないので、次に開いたときは、もう一度選びます。')));
  } });
  settings({ id: 'theme', title: '画面の色', order: 90, render(box, redraw) {
    box.append(ui.choice(S.prefs.theme, [['auto', '端末に合わせる'], ['light', '明るい'], ['dark', '暗い']], (v) => { S.prefs.theme = v; savePrefs(); redraw(); }, 'theme'));
  } });
  settings({ id: 'data', title: '💾 データ', order: 95, when: () => !!S.game, render(box) {
    const g = S.game, base = BT.fileBase(g);
    const out = async (name, blob) => { const r = await BT.ui.shareOrDownload(name, blob, BT.ui.canShareFiles()); if (r === 'downloaded') BT.ui.toast(`保存しました：${name}`, 'ok', 4000); };
    box.append(h('div', { class: 'row' },
      h('button', { class: 'btn small', id: 'setExpJson', onclick: () => out(base + '.json', new Blob([JSON.stringify(BT.exportData(g), null, 1)], { type: 'application/json' })) }, '🗂 記録のファイル（JSON）'),
      h('button', { class: 'btn small', id: 'setExpCsv', onclick: () => out(base + '_一覧.csv', new Blob(['﻿' + BT.eventsCSV(g)], { type: 'text/csv' })) }, '📋 記録の一覧（CSV）'),
      h('button', { class: 'btn small danger', id: 'setDelGame', onclick: () => BT.ui.confirm('この試合を消しますか？', `${g.date} ${BT.teamName(g, 0)} − ${BT.teamName(g, 1)} の記録を、この端末から消します。` + (g.cam ? 'この端末に保存した、撮った動画も消えます（写真に保存した動画は消えません）。' : SC.keep && SC.keep.has(g.id) ? 'この端末に残した動画も消えます（もとの動画のファイルは消えません）。' : '動画のファイルは消えません。'), '消す', () => { const id = g.id; const cam = !!g.cam; if (cam && camRec()) SC.cam.stop(); S.game = null; SC.store.deleteGame(id); if (cam && SC.cam) SC.cam.forget(id); else if (SC.keep) SC.keep.forget(id); goHome(); BT.ui.toast('消しました', 'ok'); }, true) }, '🗑 この試合を消す')),
      h('p', { class: 'note' }, '記録のファイル（JSON）は、もとの「バスケ タップ記録」でも開けます。'));
  } });

  /* ---------- はじめ ---------- */
  function panel(id, def) { panels[id] = def; }
  function init() {
    applyTheme();
    document.addEventListener('touchstart', () => {}, { passive: true });
    root.addEventListener('popstate', () => {
      if (S.skipPop) { S.skipPop = false; return; }
      S.guarded = false;
      if (BT.ui.sheetOpen()) { BT.ui.closeSheet(); if (S.view !== 'home') guard(); return; }
      if (S.overlay) { const f = S.overlay; S.overlay = null; try { f(); } catch (e) { /* 無視 */ } if (S.view !== 'home') guard(); return; }
      if (S.view === 'work' && camRec()) { guard(); leaveWork(); return; }          // 録画中：止めるか聞く
      if (S.view !== 'home') goHome();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && BT.ui.sheetOpen()) { BT.ui.closeSheet(); return; }
      if (S.view !== 'work' || BT.ui.sheetOpen() || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ') { e.preventDefault(); toggle(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(e.shiftKey ? -1 : -5); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(e.shiftKey ? 1 : 5); }
      else if (e.key === ',') step(-1 / 30);
      else if (e.key === '.') step(1 / 30);
    });
    on('change', () => { drawWork(); hintScenes(); });
    on('prefs', drawBadges);
    root.addEventListener('pagehide', () => { if (S.game) { if (hasVideo()) S.game.rvPos = now(); SC.store.saveGame(S.game); } });
    renderHome();
  }
  /* はじめの数回の記録のあと、1回だけ：「記録した場面は、② 場面で、すぐ見られます」 */
  function hintScenes() {
    const g = S.game;
    if (!g || S.prefs.hints.scenes || S.tab !== 'tap') return;
    if (g.events.filter((e) => e.type !== 'period').length < 3) return;
    S.prefs.hints.scenes = true;
    SC.store.savePrefs(S.prefs);
    BT.ui.toast('記録した場面は「② 場面」で、すぐ見られます', 'ok', 9000, { label: '見る', onClick: () => setTab('scenes') });
  }

  SC.app = { S, init, on, emit, now, dur, hasVideo, videoAt, partAt, wide, seek, play, pause, toggle, playRange, stopRange, save, savePrefs, setTab, panel, settings, openSettings, pickVideo, ui,
    goHome, openGame, createGame, attach, renderHome, drawWork, fmt, enterView, cover, uncover, review, live: goLive, setFiles, newGameSheet, parts };
})(typeof window !== 'undefined' ? window : globalThis);
