/* ================================================================
   demo.js — 開いた直後に流れる自動デモ（本物のボタンを実際に押して見せる）
   ・クリック／キー操作をした瞬間に止まり，自分で操作できる
   ・デモ中の変更は保存しない。終わると元の作業（または見本）に戻る
   ================================================================ */
'use strict';
const Demo = (() => {
  const ABORT = { abort: true };
  let running = false, abort = false, restore = null, swallowUntil = 0;
  const pend = new Set();

  const sleep = (ms) => new Promise((res, rej) => {
    if (abort) return rej(ABORT);
    const rec = { t: setTimeout(() => { pend.delete(rec); res(); }, ms), rej };
    pend.add(rec);
  });
  function abortNow() { abort = true; pend.forEach((r) => { clearTimeout(r.t); r.rej(ABORT); }); pend.clear(); }

  const cur = () => $('#demoCur');
  const cap = () => $('#demoCap');
  const q = (sel) => $(`[data-demo="${sel}"]`);

  function caption(step, text, sub) {
    const c = cap();
    $('.step', c).textContent = step;
    $('.txt', c).innerHTML = esc(text) + (sub ? `<small>${esc(sub)}</small>` : '');
    c.classList.add('on');
  }
  async function moveTo(target, dx, dy) {
    if (!target) return;
    if (target.scrollIntoView) { const r0 = target.getBoundingClientRect(); const box = target.closest('.cards, #center'); if (box) { const br = box.getBoundingClientRect(); if (r0.top < br.top || r0.bottom > br.bottom) target.scrollIntoView({ block: 'center', behavior: 'auto' }); } }
    const r = target.getBoundingClientRect();
    const x = r.left + (dx === undefined ? Math.min(r.width * 0.5, 60) : dx), y = r.top + (dy === undefined ? r.height * 0.55 : dy);
    cur().style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    await sleep(680);
  }
  async function click(target, after, dx, dy) {
    if (!target) { await sleep(300); return; }
    await moveTo(target, dx, dy);
    const c = cur(); c.classList.remove('click'); void c.offsetWidth; c.classList.add('click');
    await sleep(240);
    target.click();
    await sleep(after === undefined ? 500 : after);
  }
  async function typeInto(ta, text, speed) {
    if (!ta) return;
    ta.focus();
    for (const ch of text) {
      if (abort) throw ABORT;
      ta.value += ch;
      ta.selectionStart = ta.selectionEnd = ta.value.length;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep((speed || 60) + Math.random() * 25);
    }
  }
  async function highlight(target, ms) {
    if (!target) return;
    target.classList.add('demo-hl');
    await sleep(ms || 1400);
    target.classList.remove('demo-hl');
  }

  /* ---------- 台本 ---------- */
  /* SVGキャンバス上の点(目もり座標→画面)をクリックしたように見せる（ポインタイベントを送る） */
  async function svgPointerAt(svg, vx, vy) {
    const m = svg.getScreenCTM(), pt = svg.createSVGPoint();
    pt.x = vx; pt.y = vy;
    const q2 = pt.matrixTransform(m);
    cur().style.transform = `translate(${Math.round(q2.x)}px, ${Math.round(q2.y)}px)`;
    await sleep(700);
    const c = cur(); c.classList.remove('click'); void c.offsetWidth; c.classList.add('click');
    await sleep(220);
    svg.dispatchEvent(new PointerEvent('pointerdown', { clientX: q2.x, clientY: q2.y, button: 0, bubbles: true, cancelable: true, pointerId: 1 }));
    svg.dispatchEvent(new PointerEvent('pointerup', { clientX: q2.x, clientY: q2.y, button: 0, bubbles: true, pointerId: 1 }));
    await sleep(600);
  }
  async function script() {
    caption('▶', '自動デモをはじめます（約1分）', 'クリックやキーを押すと，いつでも自分の手で操作できます');
    cur().style.transform = 'translate(46vw, 38vh)';
    await sleep(2200);

    caption('1', '「おまかせ」：種類・単元・難しさを選んで，1クリックで完成', '指定したページ数にちょうど収まる演習プリントが自動でできます');
    await click(q('cunit-moji'), 350);
    await click(q('lv-2'), 350);
    await click(q('compose'), 1800);

    caption('2', '「自分で問題を選んで作る」をクリック → 大きな別ウィンドウが開きます', '単元・小単元で絞り込み，カードをクリックすると用紙でのレイアウトが見えます');
    await click(q('open-browser'), 1000);
    await click(q('bt-hirei'), 500);
    await click(q('bts-hirei-graph'), 900);
    await click(q('bc-hirei_graph_draw'), 1500);
    caption('2', '右下の「問題を挿入」（または Enter キー）で，プリントに追加されます', '続けて何問でも挿入できます。閉じるのは Esc キーか ✕ です');
    await click(q('br-insert'), 1300);
    await click($('[data-br="close"]'), 800);

    caption('3', '問題をクリックすると，右側で自由に編集できます', '🎲 で数値だけ別の問題に入れ替え。文章も数式もその場で書き換わります');
    await click($('.item'), 700);
    await click(q('ins-reroll'), 800);
    await click(q('ins-reroll'), 900);
    const fq = $('#fq');
    await moveTo(fq, 60, 30);
    await typeInto(fq, '\n（途中の式も書くこと）', 60);
    await sleep(900);

    caption('4', '「差し替え」を押すと，類似の問題がすぐ横に出ます', '候補を押すと，その場で入れかわります。小単元・難しさ・キーワードでしぼりこめます');
    await click($('#selBar [data-act="swap"]'), 1300);
    await click($('#swList .swc'), 1500);
    swClose();
    await sleep(300);

    caption('5', '順番の入れ替え・複製・削除もワンクリック', '左の「プリントの構成」からも移動・並べ替えができます');
    await click($('#selBar [data-act="down"]'), 800);
    await click($('#selBar [data-act="dup"]'), 900);
    await click($('#selBar [data-act="up"]'), 700);

    caption('6', '解答は自動で作成（赤字）。解答一覧も出せます', '問題・解答つき・解答一覧を切り替えて印刷できます');
    await click($('[data-view="a"]'), 1900);
    await click($('[data-view="l"]'), 1600);
    await click($('[data-view="q"]'), 600);

    caption('7', '用紙サイズ・向き・段組もワンクリックで変更', 'A4／B5／A5／B4／A3，縦・横，1〜3段（配点や得点欄は種類で自動で変わります）');
    await click(q('kind-test'), 1500);
    await click(q('top-paper'), 700);
    await click(q('paper-B4'), 500);
    await click(q('orient-l'), 500);
    await click(q('pcols-2'), 1900);
    await click(q('paper-A4'), 350);
    await click(q('orient-p'), 350);
    await click(q('pcols-1'), 700);
    closePaperPop();
    await click(q('kind-print'), 700);

    caption('8', '「グラフ編集」：関数のグラフを自由に作って問題に貼りつけ', '比例・反比例・一次関数・点・交点の自動作図。解答にだけ出す線もOK');
    await click(q('top-graph'), 1000);
    await click(q('ge-add-prop'), 600);
    await click(q('ge-add-inv'), 600);
    await click(q('ge-inter'), 1200);
    await click(q('ge-paste'), 1300);

    caption('9', '「図形編集」：三角形・円・角・長さを描いて問題に貼りつけ', '部品をおいて，直角記号や辺の長さを加えられます（頂点はドラッグで変形）');
    await click(q('top-shape'), 1000);
    await click(q('se-stamp-rtri'), 900);
    await click(q('se-mode-dim'), 500);
    const svg = $('#seSvg');
    if (svg && SE.geom) {
      const g = SE.geom;
      await svgPointerAt(svg, g.X(8), g.Y(2));
      const ti = $('#seTextIn');
      /* 既定の「?cm」を消してから打つ */
      if (ti) { await moveTo(ti, 40, 12); ti.value = ''; await typeInto(ti, '8 cm', 90); }
      await sleep(700);
    }
    await click(q('se-paste'), 1300);

    caption('10', '印刷ボタンで，そのまま印刷・PDF保存', '問題だけ／解答つき／解答一覧 を選べます');
    const pb = $('[data-top="print"]');
    await moveTo(pb, 30, 16);
    await highlight(pb, 1800);

    caption('✓', 'デモは以上です。さっそく，あなたのプリントを作ってみましょう！', '左の「① 作り方を選ぶ」から始められます。いつでも「▶ デモ」で見直せます');
    await sleep(2600);
  }

  /* ---------- 割り込み処理 ---------- */
  function onUser(e) {
    if (!e.isTrusted || !running) return;
    if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key)) return;
    const capEl = e.target && e.target.closest ? e.target.closest('#demoCap') : null;
    if (capEl && e.target.closest('label, input')) return;
    e.preventDefault(); e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    swallowUntil = Date.now() + 700;
    abortNow();
  }
  function swallowClick(e) {
    if (Date.now() < swallowUntil && e.isTrusted) { e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation(); }
  }
  const EVS = ['pointerdown', 'mousedown', 'touchstart', 'keydown'];

  async function start() {
    if (running) return;
    if ($('#modal').classList.contains('on')) closeModal();
    running = true; abort = false; S.demo = true;
    restore = { doc: S.doc, comp: JSON.parse(JSON.stringify(S.comp)), acc: Object.assign({}, S.acc), view: S.view };
    document.body.classList.add('demoing');
    $('#demoLayer').style.display = 'block';
    EVS.forEach((n) => window.addEventListener(n, onUser, true));
    window.addEventListener('click', swallowClick, true);
    const chk = $('#demoAuto'); if (chk) chk.checked = loadPrefs().demoAuto === false;
    S.acc = { compose: true, outline: true };
    S.doc = newDoc('print'); S.sel = null; S.view = 'q'; S.comp = { units: ['sei'], level: 2, pages: 0, grade: 1 };
    buildLeft(); histReset(); renderAll(true); fitZoom();
    const c = $('#center'); if (c) c.scrollTop = 0;
    let natural = true;
    try { await script(); } catch (e) { if (e !== ABORT) { console.error(e); } natural = false; }
    finish(natural);
  }
  function finish(natural) {
    pend.forEach((r) => clearTimeout(r.t)); pend.clear();
    cap().classList.remove('on'); cur().style.transform = 'translate(-100px,-100px)';
    $$('.demo-hl').forEach((e) => e.classList.remove('demo-hl'));
    document.body.classList.remove('demoing');
    if (Big.cur) bigClose();
    closePaperPop(); closeMenus();
    S.doc = restore.doc; S.sel = null; S.view = 'q'; S.comp = restore.comp; S.acc = restore.acc;
    S.demo = false;
    histReset();
    buildLeft(); renderAll(true); fitZoom();
    const c = $('#center'); if (c) c.scrollTop = 0;
    toast(natural ? 'デモは終わりです。左の「① 作り方を選ぶ」から，プリントを作ってみましょう' : 'デモを終了しました。自由に操作してみてください');
    setTimeout(() => {
      EVS.forEach((n) => window.removeEventListener(n, onUser, true));
      window.removeEventListener('click', swallowClick, true);
      running = false; $('#demoLayer').style.display = 'none';
    }, 800);
  }
  function stop() { if (running) abortNow(); }
  function onAutoPref(ev) { savePrefs({ demoAuto: !ev.target.checked }); }

  return { start, stop, onAutoPref, get running() { return running; } };
})();

