const L = require('../lib.cjs');

/* ───── 反射の計算（座標は左下が原点，右が x，上が y） ───── */
const WALL = { B: '下', T: '上', L: '左', R: '右' };
const image = (p, w, W, H) => w === 'B' ? [p[0], -p[1]] : w === 'T' ? [p[0], 2 * H - p[1]] : w === 'L' ? [-p[0], p[1]] : [2 * W - p[0], p[1]];
function crossWall(a, b, w, W, H) { // 線分 ab が壁の直線と交わる点
  const hor = w === 'B' || w === 'T', k = hor ? 1 : 0, v = w === 'B' || w === 'L' ? 0 : hor ? H : W;
  const t = (v - a[k]) / (b[k] - a[k]); if (!(t > 1e-9 && t < 1 - 1e-9)) return null;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}
// walls の順にはね返る道。imgs[0] が最初にねらう像
function route(st, walls) {
  const { W, H, S, T } = st, imgs = [T]; for (let i = walls.length - 1; i >= 0; i--) imgs.unshift(image(imgs[0], walls[i], W, H));
  const pts = [S]; let cur = S;
  for (let i = 0; i < walls.length; i++) {
    const P = crossWall(cur, imgs[i], walls[i], W, H); if (!P) return null;
    const hor = walls[i] === 'B' || walls[i] === 'T', c = hor ? P[0] : P[1]; if (!(c > 1e-6 && c < (hor ? W : H) - 1e-6)) return null;
    pts.push(P); cur = P;
  }
  pts.push(T); return { pts, imgs, walls };
}
function segHit(a, b, r, m) { let t0 = 0, t1 = 1; for (let i = 0; i < 2; i++) { const lo = r[i] - m, hi = r[i + 2] + m, d = b[i] - a[i]; if (Math.abs(d) < 1e-12) { if (a[i] < lo || a[i] > hi) return false; } else { let u = (lo - a[i]) / d, v = (hi - a[i]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return false; } } return true; }
const blocked = (pts, blocks, m = 0) => pts.slice(1).some((p, i) => blocks.some(b => segHit(pts[i], p, b, m)));
const works = (st, walls) => { const r = route(st, walls); return !!r && !blocked(r.pts, st.blocks || []); };
const len = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const num = v => Number.isInteger(+v.toFixed(6)) ? String(+v.toFixed(6)) : v.toFixed(1);
// 壁の上の点の言い方
const where = (P, w) => w === 'B' || w === 'T' ? `${WALL[w]}の壁の左から${num(P[0])}マス` : `${WALL[w]}の壁の下から${num(P[1])}マス`;

/* ───── ステージのデータ ───── */
const EX = { W: 10, H: 5, S: [1, 3], T: [9, 1] };
const ST1 = { W: 12, H: 6, S: [1, 4], T: [10, 2], walls: ['B'] };
const ST2 = { W: 8, H: 7, S: [2, 1], T: [4, 6], walls: ['R'] };
const ROOM = { W: 8, H: 7, S: [2, 3], T: [5, 6], blocks: [[1, 4, 4, 6]] };
const TWO = { W: 9, H: 7, S: [1, 3], T: [5, 6], blocks: [[2, 3, 4, 6]], walls: ['B', 'R'] };
const RIV = { W: 12, H: 4, S: [0, 3], T: [12, 2], walls: ['B'] };
const RIVPTS = [['ア', 0], ['イ', 3], ['ウ', 12]];

/* ───── 図 ───── */
function stage(st, { cell = 7, ext = {}, mirrors = st.walls || [], sol = null, imgOnly = false, names = ['S', 'T'], extra = '', off = {} } = {}) {
  const { W, H, S, T, blocks = [] } = st, e = { l: 0, r: 0, b: 0, t: 0, ...ext }, pad = 4.5;
  const X = x => pad + (x + e.l) * cell, Y = y => pad + (H + e.t - y) * cell, P = p => [X(p[0]), Y(p[1])]; let b = '';
  const x0 = -e.l, x1 = W + e.r, y0 = -e.b, y1 = H + e.t;
  for (let x = x0; x <= x1; x++) b += L.line(X(x), Y(y0), X(x), Y(y1), 'stroke="#bbb" stroke-width="0.18" stroke-dasharray="0.7 0.7"');
  for (let y = y0; y <= y1; y++) b += L.line(X(x0), Y(y), X(x1), Y(y), 'stroke="#bbb" stroke-width="0.18" stroke-dasharray="0.7 0.7"');
  for (let x = 0; x <= W; x++) b += L.line(X(x), Y(0), X(x), Y(H), 'stroke="#888" stroke-width="0.22"');
  for (let y = 0; y <= H; y++) b += L.line(X(0), Y(y), X(W), Y(y), 'stroke="#888" stroke-width="0.22"');
  b += L.rect(X(0), Y(H), W * cell, H * cell, 'stroke-width="0.55"');
  for (const w of mirrors) { // 鏡の壁：太線と斜線
    const hor = w === 'B' || w === 'T', n = hor ? W : H, v = w === 'B' || w === 'L' ? 0 : hor ? H : W, out = w === 'B' || w === 'L' ? -1 : 1;
    b += hor ? L.line(X(0), Y(v), X(W), Y(v), 'stroke-width="1.5"') : L.line(X(v), Y(0), X(v), Y(H), 'stroke-width="1.5"');
    for (let s = 0.25; s < n; s += 0.4) b += hor ? L.line(X(s), Y(v) - out * 0.6, X(s) - 1.1, Y(v) - out * 1.9, 'stroke-width="0.3"') : L.line(X(v) + out * 0.6, Y(s), X(v) + out * 1.9, Y(s) + 1.1, 'stroke-width="0.3"');
  }
  for (const [a, c, d, f] of blocks) b += L.rect(X(a), Y(f), (d - a) * cell, (f - c) * cell, 'fill="#666" stroke="#000"');
  if (sol) {
    for (const s of [].concat(sol)) {
      const imgs = s.imgs.slice(0, -1);
      imgs.forEach((q, i) => { const dx = q[0] > W + e.r - 0.5 ? -4 : 3.4, dy = q[1] < 0 && q[0] <= W + e.r - 0.5 ? 0.4 : -2.3; b += L.circle(X(q[0]), Y(q[1]), 1.5, 'stroke="#c00" stroke-width="0.45" stroke-dasharray="0.8 0.5" fill="#fff"') + L.text(X(q[0]) + dx, Y(q[1]) + dy, names[1] + '′'.repeat(imgs.length - i), 3.2, 'fill="#c00" font-weight="bold"'); });
      if (!imgOnly) {
        b += L.line(...P(s.pts[1]), ...P(s.imgs[0]), 'stroke="#c00" stroke-width="0.35" stroke-dasharray="1.4 0.9"');
        if (s.imgs.length === 3) b += L.line(...P(s.pts[2]), ...P(s.imgs[1]), 'stroke="#c00" stroke-width="0.35" stroke-dasharray="1.4 0.9"');
        b += L.poly(s.pts.map(P), 'stroke="#c00" stroke-width="0.8"', false);
        s.pts.slice(1, -1).forEach((q, i) => { b += L.circle(X(q[0]), Y(q[1]), 1, 'fill="#c00" stroke="none"') + L.text(X(q[0]) - 3, Y(q[1]) - 2.6, s.pts.length > 3 ? 'P' + (i + 1) : 'P', 3.2, 'fill="#c00" font-weight="bold"'); });
      }
    }
  }
  const lab = (p, t, d = [0, -3.6]) => L.text(X(p[0]) + d[0], Y(p[1]) + d[1], t, 3.6, 'font-weight="bold" stroke="#fff" stroke-width="0.9" paint-order="stroke"');
  b += L.circle(X(S[0]), Y(S[1]), 1.7, 'fill="#000" stroke="none"') + lab(S, names[0], off.S);
  b += L.circle(X(T[0]), Y(T[1]), 2.1, 'fill="#fff" stroke-width="0.55"') + L.circle(X(T[0]), Y(T[1]), 0.8, 'fill="#000" stroke="none"') + lab(T, names[1], off.T);
  if (extra) b += extra(X, Y);
  return L.svg((x1 - x0) * cell + pad * 2, (y1 - y0) * cell + pad * 2, b);
}

/* ───── 生徒用 ───── */
const exR = route(EX, ['B']);
const rule = `<div class="rule"><h3>ルール（30秒でわかる）</h3><div class="row" style="align-items:center;gap:3mm">
<div class="col" style="gap:1mm">
<p>① <b>S</b>から撃ったレーザーを，<b>鏡のかべ（斜線）</b>で決まった回数はね返して<b>的 T</b> に当てる。</p>
<p>② ■や，鏡でないかべに当たったら失敗。</p>
<p>③ 鏡では，<b>入る角＝はね返る角</b>。</p>
<p class="small"><b>必中の作図</b>：鏡の線を軸に，的 T を<b>対称移動</b>した点 <b>T′</b> をかく → S と T′ を定規で結ぶ → 鏡と交わる点 <b>P</b> をねらう。</p></div>
<div class="center">${stage(EX, { cell: 4.6, ext: { b: 1 }, mirrors: ['B'], sol: exR, off: { T: [3, -3] } })}<p class="small">例：${where(exR.pts[1], 'B')}の点Pをねらう。</p></div></div></div>`;

const gap = '<span class="small">　勘のずれ(　　)マス→(　　)点</span>';
const p1 = `${rule}
<h2>ミッション1　勘で撃て → 作図で撃て（1回はね返し）</h2>
<p class="small">① 定規を使わず，鏡のかべに<b>×</b>（10秒）→ ② 作図して<b>P</b> → ③ ×とPのずれ0.5マス以内<b>5点</b>，1マス以内<b>3点</b>，2マス以内<b>1点</b></p>
<div class="row" style="justify-content:space-between;gap:2mm">
<div class="center"><p><b>ステージ1</b>（下が鏡）${gap}</p>${stage(ST1, { ext: { b: 2 } })}</div>
<div class="center"><p><b>ステージ2</b>（右が鏡）${gap}</p>${stage(ST2, { ext: { r: 4 } })}</div></div>
<h2>ミッション2　使えるかべはどれだ（4つのかべが全部鏡）</h2>
<div class="row" style="gap:3mm"><div>${stage(ROOM, { ext: { l: 5, r: 3, b: 6, t: 1 }, mirrors: ['B', 'T', 'L', 'R'] })}</div>
<div class="col" style="gap:1.5mm"><p class="small"><b>1回だけ</b>はね返して T に当てる。じゃまなブロック■がある。使えるかべを全部見つけよう。</p>
<table class="t"><tr><th>かべ</th><th>使える？<br>○×</th><th>ねらう点</th></tr>${['下', '上', '左', '右'].map(w => `<tr style="height:9mm"><th>${w}</th><td></td><td></td></tr>`).join('')}</table>
<p class="small">ねらう点は「左から○マス」「下から○マス」で書く。</p>
<p class="small">×のかべは，なぜダメ？</p><div class="write" style="height:16mm"></div></div></div>`;

const rivX = RIVPTS.map(([n, x]) => ({ n, x }));
const rivFig = sol => stage(RIV, { ext: { b: 2 }, mirrors: [], sol, names: ['S', 'G'], off: { S: [2.5, -3.4], T: [-2.5, -3.4] },
  extra: (X, Y) => rivX.map(q => L.circle(X(q.x), Y(0), 1, 'fill="#000" stroke="none"') + L.text(X(q.x) + (q.x === 0 ? 2.6 : q.x === 12 ? -2.6 : 0), Y(0) + 3, q.n, 3.4, 'font-weight="bold" stroke="#fff" stroke-width="0.9" paint-order="stroke"')).join('') + L.line(X(0), Y(0), X(12), Y(0), 'stroke-width="1.3"') + L.text(X(6), Y(0) + 3.4, '～　川　～', 3.6, 'stroke="#fff" stroke-width="0.9" paint-order="stroke"') });
const myGrid = (() => { const c = 7, W = 14, H = 8; let b = ''; for (let i = 0; i <= W; i++) b += L.line(1 + i * c, 1, 1 + i * c, 1 + H * c, 'stroke="#999" stroke-width="0.2"'); for (let j = 0; j <= H; j++) b += L.line(1, 1 + j * c, 1 + W * c, 1 + j * c, 'stroke="#999" stroke-width="0.2"'); return L.svg(W * c + 2, H * c + 2, b); })();

const p2 = `<h2>ミッション3　2枚の鏡で撃ち抜け（ここから本気）</h2>
<div class="row" style="gap:3mm"><div>${stage(TWO, { ext: { r: 4, b: 6 } })}</div>
<div class="col" style="gap:1.5mm"><p class="small">下でも右でも，1回のはね返しでは■がじゃま。<b>下のかべ → 右のかべ</b>の順に2回はね返して当てろ。</p>
<p class="small">作図のコツ：<b>あとで当たる鏡から先に</b>，Tをうつす。</p>
<p class="small">① 右のかべで T をうつした点 <b>T′</b><br>② 下のかべで T′ をうつした点 <b>T″</b><br>③ S と T″ を結ぶ → 下のかべの点 <b>P1</b><br>④ P1 と T′ を結ぶ → 右のかべの点 <b>P2</b><br>⑤ S→P1→P2→T をなぞる</p>
<p>P1：左から(　　)マス<br>P2：下から(　　)マス</p>
<p class="small">なぜ T″ をねらえばいいのか，言葉で：</p><div class="write" style="height:22mm"></div></div></div>
<h2>ミッション4　水くみレース（いちばん短い道）</h2>
<div class="row" style="gap:3mm"><div><p class="small center">Sから走り，下の川に<b>1回</b>触れて，ゴールGへ。</p>${rivFig(null)}</div>
<div class="col" style="gap:1.5mm"><p class="small">川のどこに寄れば最短か。ア・イ・ウと，自分で考えた点エの道の長さを定規で測れ。</p>
<table class="t"><tr><th>川の点</th><th>ア</th><th>イ</th><th>ウ</th><th>エ（自分）</th></tr><tr style="height:8mm"><th>長さ(mm)</th><td></td><td></td><td></td><td></td></tr></table>
<p class="small">最短の点の作図と，そうなる理由：</p><div class="write" style="height:17mm"></div></div></div>
<h2>ミッション5　ステージ職人 ／ 中3への挑戦</h2>
<div class="row" style="gap:3mm"><div><p class="small center">鏡のかべ・S・T・■をかいて，相手に出そう。</p>${myGrid}</div>
<div class="col" style="gap:1mm"><p class="small"><b>作る人</b>：はね返す回数も決める。先に自分で作図して，当たることを確かめてから出題。</p>
<p class="small"><b>中3への挑戦</b>：ステージ1の P の位置を<b>相似</b>で計算せよ。S→P→T の長さ（方眼1マス＝1）は？</p><div class="write" style="height:22mm"></div>
<p class="small">ふり返り：「対称移動」はどんなとき役に立った？</p><div class="write" style="height:9mm"></div></div></div>`;

/* ───── 先生用 ───── */
const r1 = route(ST1, ST1.walls), r2 = route(ST2, ST2.walls), r3 = route(TWO, TWO.walls), rv = route(RIV, ['B']);
const roomRes = ['B', 'T', 'L', 'R'].map(w => { const r = route(ROOM, [w]); return { w, r, ok: works(ROOM, [w]) }; });
const rivLen = x => len([RIV.S, [x, 0], RIV.T]);
const l1 = len(r1.pts), a1 = Math.round(l1 * l1);
const t1 = `<div class="box small"><b>ねらい</b>：中1の対称移動を「ねらう道具」にする。反射する道は，的を鏡の向こうに対称移動すると<b>1本の直線</b>になることに気づき，いちばん短い道であることも説明する（中3は相似・三平方の計算へ）。<br><b>準備</b>：プリント（両面1枚），定規（直角が分かる三角定規があると良い），鉛筆。色ペン。</div>
<table class="t"><tr><th style="width:18mm">分</th><th>活動</th><th>先生の動き</th></tr>
<tr><td>0〜6</td><td class="l">ルールと作図。例を全員でなぞる</td><td class="l">対称移動は「垂線を引いて同じ距離」と復習</td></tr>
<tr><td>6〜17</td><td class="l">ミッション1（勘→作図）</td><td class="l">×を打つ間は定規を置かせる。班の勘の合計を黒板へ</td></tr>
<tr><td>17〜27</td><td class="l">ミッション2（かべ選び）</td><td class="l">分担して1人1かべ→持ち寄り</td></tr>
<tr><td>27〜37</td><td class="l">ミッション3（2枚鏡）</td><td class="l">「右のかべの向こうの部屋に T がある」と想像させる</td></tr>
<tr><td>37〜43</td><td class="l">ミッション4（水くみ）</td><td class="l">測った長さを3班に言わせて，最短を確認</td></tr>
<tr><td>43〜50</td><td class="l">ミッション5・ふり返り</td><td class="l">早い人のステージを投影して全員で撃つ</td></tr></table>
<h3>ミッション1の答え（赤：正しい道）</h3>
<div class="row" style="justify-content:space-between"><div class="center">${stage(ST1, { cell: 6.4, ext: { b: 2 }, sol: r1 })}<p class="small">${where(r1.pts[1], 'B')}</p></div>
<div class="center">${stage(ST2, { cell: 6.4, ext: { r: 4 }, sol: r2 })}<p class="small">${where(r2.pts[1], 'R')}</p></div></div>
<h3>ミッション2の答え</h3>
<div class="row" style="gap:3mm"><div>${stage(ROOM, { cell: 5.2, ext: { l: 5, r: 3, b: 6, t: 1 }, mirrors: ['B', 'T', 'L', 'R'], sol: roomRes.filter(x => x.ok).map(x => x.r) })}</div>
<div class="col"><table class="t"><tr><th>かべ</th><th>○×</th><th>ねらう点・理由</th></tr>${roomRes.map(x => `<tr><th>${WALL[x.w]}</th><td>${x.ok ? '○' : '×'}</td><td class="l">${x.ok ? where(x.r.pts[1], x.w) : '道が■にぶつかる'}</td></tr>`).join('')}</table>
<p class="small">下と右の2つが正解。上と左は，作図した道が■を通るので使えない。</p></div></div>`;

const t2 = `<h3>ミッション3の答え</h3>
<div class="row" style="gap:3mm"><div>${stage(TWO, { cell: 6, ext: { r: 4, b: 6 }, sol: r3 })}</div>
<div class="col small" style="gap:2mm"><p><b>${where(r3.pts[1], 'B')}</b>（P1）→ <b>${where(r3.pts[2], 'R')}</b>（P2）。</p>
<p>T″ は T を「右の鏡→下の鏡」の順の向こう側へ2回うつした点。鏡の向こうの部屋で考えると，2回はね返る道を折り返してのばしたものが S から T″ への<b>まっすぐな線</b>で，長さは等しい。長さは横12，縦9の直角三角形の斜辺で <b>${num(len(r3.pts))}マス</b>（中3）。</p>
<p>順番を逆にする（右のかべ→下のかべ）と，この配置では道ができないことも確かめられる。</p></div></div>
<h3>ミッション4の答え</h3>
<div class="row" style="gap:3mm"><div>${rivFig(rv)}</div><div class="col small" style="gap:1.5mm">
<table class="t"><tr><th>点</th><th>ア</th><th>イ</th><th>ウ</th><th>作図の点P</th></tr><tr><th>長さ</th>${[...rivX.map(q => rivLen(q.x)), len(rv.pts)].map(v => `<td>約${Math.round(v * 7)}mm</td>`).join('')}</tr></table>
<p>長さはA4に100%で印刷した場合（1マス7mm）。倍率を変えて刷ると値は変わるが，大小の順は同じ。</p>
<p>P は川の左はしから${num(rv.pts[1][0])}マス。G を川に対称移動した G′ と S を結んだ<b>直線</b>がいちばん短い。川のどの点 X でも XG＝XG′ なので，SX＋XG＝SX＋XG′ で，一直線のとき最小。</p></div></div>
<h3>中3への挑戦の答え</h3>
<p class="small">S，T′ から下のかべに垂線を下ろすと，2つの直角三角形が相似（高さ ${ST1.S[1]} と ${ST1.T[1]}）。横の長さ ${ST1.T[0] - ST1.S[0]} を ${ST1.S[1]}：${ST1.T[1]} に分けるから，P は S の真下から ${num(r1.pts[1][0] - ST1.S[0])}マス（左から ${num(r1.pts[1][0])}マス）。長さは √(${ST1.T[0] - ST1.S[0]}²＋${ST1.S[1] + ST1.T[1]}²)＝√${a1}＝<b>3√13 マス</b>。</p>
<div class="box small"><h3>つまずきと声かけ</h3>
<ul><li>T′ の位置がずれる → 「鏡から T まで何マス？ 向こうに同じ数だけ」。</li>
<li>S と T′ ではなく S と T を結ぶ → 「ねらうのは鏡の中に見える的だよ」。</li>
<li>2枚鏡で順番が分からない → 「最後に当たる鏡で T をうつすのが先」。</li>
<li>はね返りの確かめ → 「入る線と出る線の，よこ：たて が同じなら正しい」。</li></ul></div>
<div class="box small"><h3>盛り上げ方</h3>
<ul><li>黒板に大きくステージ1をかき，代表者が指で「勘」を示してから作図。ずれの小さい班が勝ち。</li>
<li>実物の鏡を机に立てて，レーザーポインタを使わず「鏡の中の的をめがけて定規を当てる」実演をすると分かりやすい。</li></ul></div>`;

module.exports = {
  id: 'laser3', no: 3, title: '一回反射で撃ち抜け', kind: 'レーザー', grade: '中1〜', prep: '鉛筆・三角定規',
  lead: '鏡の向こうに的をうつせば，かならず当たる',
  student: [p1, p2], teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    // 道はどれも反射の法則（入る角＝はね返る角）をみたす
    for (const [st, r] of [[EX, exR], [ST1, r1], [ST2, r2], [TWO, r3], [RIV, rv], ...roomRes.map(x => [ROOM, x.r])]) {
      ok(r, '道がない');
      r.walls.forEach((w, i) => {
        const [a, p, b] = [r.pts[i], r.pts[i + 1], r.pts[i + 2]], hor = w === 'B' || w === 'T';
        const slope = (u, v) => Math.atan2(Math.abs(hor ? v[1] - u[1] : v[0] - u[0]), hor ? v[0] - u[0] : v[1] - u[1]);
        ok(Math.abs(slope(a, p) - slope(p, b)) < 1e-9, '入る角とはね返る角がちがう');
      });
    }
    ok(Number.isInteger(exR.pts[1][0]) && Number.isInteger(r1.pts[1][0]) && Number.isInteger(r2.pts[1][1]), 'ステージの答えが方眼の点でない');
    // 図のひろげ幅に像が入る
    ok(route(ST1, ['B']).imgs[0][1] >= -2 && route(ST2, ['R']).imgs[0][0] <= ST2.W + 4, '像が図の外');
    for (const x of roomRes) { const q = x.r.imgs[0]; ok(q[0] >= -5 && q[0] <= ROOM.W + 3 && q[1] >= -6 && q[1] <= ROOM.H + 1, '像が図の外'); }
    // かべ選び：ちょうど下と右
    ok(roomRes.filter(x => x.ok).map(x => x.w).join('') === 'BR', 'かべの答え');
    ok(blocked([ROOM.S, ROOM.T], ROOM.blocks), 'まっすぐ当たってしまう');
    for (const x of roomRes) { // かすりがない
      ok(blocked(x.r.pts, ROOM.blocks, -0.02) === blocked(x.r.pts, ROOM.blocks, 0.2), 'ブロックをかすめる');
    }
    // 2枚鏡：直接も1回反射も不可，下→右だけが可
    ok(blocked([TWO.S, TWO.T], TWO.blocks), '直接当たる');
    for (const w of ['B', 'T', 'L', 'R']) ok(!works(TWO, [w]), `1回反射で当たる ${w}`);
    ok(works(TWO, ['B', 'R']) && !blocked(r3.pts, TWO.blocks, 0.2), '2回反射が当たらない');
    ok(!works(TWO, ['R', 'B']), '逆順でも当たる');
    ok(Math.abs(len(r3.pts) - 15) < 1e-9, '長さ15');
    // 水くみ：川の上の細かい点すべてで作図の点が最短
    const best = len(rv.pts);
    for (let i = 0; i <= 1200; i++) ok(rivLen(i / 100) >= best - 1e-9, '最短でない点がある');
    for (const q of rivX) ok(rivLen(q.x) * 7 - best * 7 >= 2.5, `測って区別できない ${q.n}`);
    ok(a1 === 117, '中3の長さ');
  },
};
