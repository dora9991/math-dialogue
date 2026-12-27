/* シュート角：円周角の定理（同じ角の場所は弧，直線上の最大は円が接する点） */
const L = require('../lib.cjs');
const { svg, line, circle, rect, text, poly, f, R } = L;

/* ───── データ（単位 m。ゴールの柱 A(-4,0)，B(4,0)。y はゴールラインからの距離） ───── */
const A = [-4, 0], B = [4, 0], XR = 9;
const SPOTS = [['ア', 0, 8], ['イ', 6, 2], ['ウ', -4, 12], ['エ', -5, 3], ['オ', 0, 12], ['カ', 8, 1]];
const EX = [2, 6];
const ROAD = 6, ROAD_Y = [2, 3, 4, 5, 6, 8, 10];          // ミッション3の道 x=6
/* 対戦：道は  x = x0 + k*y。choice はゴールからの整数 m */
const ROADS = [{ k: 'あ', x0: 5, s: 0, ys: [1, 13], dash: '' }, { k: 'い', x0: 9, s: -1, ys: [1, 12], dash: '3 1.5' }, { k: 'う', x0: -11, s: 1, ys: [2, 14], dash: '0.6 1.2' }];
const ROUNDS = [['ぴったり', 40], ['ドリブル', 'あ'], ['ぴったり', 60], ['ドリブル', 'い'], ['ぴったり', 30], ['ドリブル', 'う']];

const ang = ([x, y]) => { const u = [A[0] - x, A[1] - y], v = [B[0] - x, B[1] - y]; return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) / R; };
const onRoad = (r, y) => [r.x0 + r.s * y, y];
const d1 = v => v.toFixed(1), deg = v => Math.round(v) + '°';
/* 道の上でいちばん角が大きい点：ゴールラインとの交点 (x0,0) から √(x0²−16) 進んだ点 */
const bestOn = r => { const t = Math.sqrt(r.x0 * r.x0 - 16), n = Math.hypot(r.s, 1), y = t / n; return onRoad(r, y); };
const bestInt = r => { let b = r.ys[0]; for (let y = r.ys[0]; y <= r.ys[1]; y++) if (ang(onRoad(r, y)) > ang(onRoad(r, b))) b = y; return b; };
/* 角 t の円（中心 (0,k)，半径 r） */
const arcOf = t => ({ k: 4 / Math.tan(t * R), r: 4 / Math.sin(t * R) });
/* 整数の格子点で，目標の角にいちばん近い点（まん中の線から離れた例も出す） */
const nearest = t => { const all = []; for (let x = 0; x <= XR; x++) for (let y = 1; y <= 15; y++) all.push([x, y, Math.abs(ang([x, y]) - t)]); return all.sort((a, b) => a[2] - b[2]); };

/* ───── ピッチの図 ───── */
let CID = 0;
function pitch(c, ymax, extra = () => '', { nums = true } = {}) {
  const pl = 7, pt = 3, W = 2 * XR * c + pl + 4, H = ymax * c + pt + 9;
  const X = x => pl + (x + XR) * c, Y = y => pt + (ymax - y) * c, id = 'pc' + (++CID);
  let s = `<defs><clipPath id="${id}">${rect(X(-XR), Y(ymax), 2 * XR * c, ymax * c)}</clipPath></defs>`;
  for (let x = -XR; x <= XR; x++) s += line(X(x), Y(0), X(x), Y(ymax), `stroke="#bbb" stroke-width="${x ? 0.2 : 0.45}" ${x ? '' : 'stroke-dasharray="4 1 0.8 1"'}`);
  for (let y = 0; y <= ymax; y++) s += line(X(-XR), Y(y), X(XR), Y(y), 'stroke="#bbb" stroke-width="0.2"');
  s += rect(X(-4), Y(0), 8 * c, 3.6, 'fill="#ddd" stroke-width="0.3"');
  for (let x = -3.5; x < 4; x += 0.5) s += line(X(x), Y(0), X(x), Y(0) + 3.6, 'stroke="#888" stroke-width="0.15"');
  s += line(X(-XR), Y(0), X(XR), Y(0), 'stroke-width="0.9"');
  if (nums) { for (let y = 1; y <= ymax; y++) s += text(X(-XR) - 3, Y(y), y, 2.6); for (let x = -XR; x <= XR; x++) s += text(X(x), Y(0) + 6.3, x, 2.6); }
  s += extra(X, Y, c, `clip-path="url(#${id})"`);
  s += circle(X(-4), Y(0), 1.3, 'fill="#000"') + circle(X(4), Y(0), 1.3, 'fill="#000"');
  s += text(X(-4) - 3.4, Y(0) - 2.6, 'A', 4, 'font-weight="bold"') + text(X(4) + 3.4, Y(0) - 2.6, 'B', 4, 'font-weight="bold"');
  return svg(W, H, s);
}
const spot = (X, Y, name, x, y, size = 4) => circle(X(x), Y(y), 1, 'fill="#000"') + text(X(x) + (x > 7 ? -3.4 : 3.4), Y(y) - 2.4, name, size, 'font-weight="bold"');
const angleMark = (X, Y, p, r) => { const a1 = Math.atan2(Y(0) - Y(p[1]), X(-4) - X(p[0])), a2 = Math.atan2(Y(0) - Y(p[1]), X(4) - X(p[0])); const q = a => [X(p[0]) + r * Math.cos(a), Y(p[1]) + r * Math.sin(a)]; const s = q(a1), e = q(a2); return `<path d="M ${f(s[0])} ${f(s[1])} A ${r} ${r} 0 0 ${a1 > a2 ? 0 : 1} ${f(e[0])} ${f(e[1])}" fill="none" stroke="#000" stroke-width="0.6"/>`; };
const rays = (X, Y, p, o = 'stroke-width="0.35"') => line(X(p[0]), Y(p[1]), X(-4), Y(0), o) + line(X(p[0]), Y(p[1]), X(4), Y(0), o);
const circ = (X, Y, c, t, clip, o = '') => { const { k, r } = arcOf(t); return circle(X(0), Y(k), r * c, `stroke-width="0.5" ${clip} ${o}`); };
const roadLine = (X, Y, r, o) => line(X(onRoad(r, r.ys[0])[0]), Y(r.ys[0]), X(onRoad(r, r.ys[1])[0]), Y(r.ys[1]), o);

const blank = (w = 14) => `<span style="display:inline-block;width:${w}mm;border-bottom:0.3mm solid #000">&nbsp;</span>`;

/* ───── 生徒用 ───── */
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:1mm">
<p>● A と B はゴールの2本の柱（はば 8m）。図の1マスは 1m。</p>
<p>● 点Pからゴールを見た角 <b>∠APB</b> を「<b>シュート角</b>」とよぶ。</p>
<p>● このプリントでは，<b>シュート角が大きいほど打ちやすい</b>と考える。</p>
<p>● はかり方：PとA，PとBを定規で結び，分度器でPの角をはかる。</p></div>
<div style="flex:none;text-align:center">${pitch(3.2, 9, (X, Y) => rays(X, Y, EX) + angleMark(X, Y, EX, 5) + spot(X, Y, 'P', ...EX) + text(X(EX[0]) + 8, Y(EX[1]) + 8, '約' + deg(ang(EX)), 3.6, 'font-weight="bold"'), { nums: false })}<div class="small">例：Pのシュート角は約${deg(ang(EX))}</div></div></div></div>
<h2>ミッション1　いちばん打ちやすい場所はどこだ</h2>
<p>はかる<b>前に</b>，打ちやすそうな順を予想して表に書こう（1〜6位）。それから分度器ではかろう。</p>
${pitch(9, 13, (X, Y) => SPOTS.map(([n, x, y]) => spot(X, Y, n, x, y, 4.6)).join(''))}
<table class="t"><tr><th style="width:32mm">場所</th>${SPOTS.map(s => `<th>${s[0]}</th>`).join('')}</tr>
<tr><td>予想の順位</td>${SPOTS.map(() => '<td></td>').join('')}</tr>
<tr><td style="height:10mm">シュート角（°）</td>${SPOTS.map(() => '<td></td>').join('')}</tr></table>
<p>ゴールからの遠さがちがうのに，シュート角がほぼ同じだった組は？　（　　と　　）（　　と　　）</p>`;

const p2 = `
<h2>ミッション2　同じ角で打てる場所を線でつなげ（コンパス）</h2>
<p>① まん中の線の上で，ゴールから3mの点Oに針をさし，<b>Aを通る円</b>をかく。ア と エ は，円の<span style="white-space:nowrap">（ 内側・上・外側 ）</span>。</p>
<p>② 円の上に点を2つ自分でとって，はかる：（　　°）（　　°）　③ 円の内側の点（　　°）　外側の点（　　°）</p>
<div class="box"><b>きまりを書こう</b>　A と B を通る円では，アと同じ側で，円の上の点のシュート角は（　　　　　　）。<br>円の内側に入ると（　　　　　　），外側に出ると（　　　　　　）。</div>
<p>④ 2本の線をかこう。<b>90°の線</b>＝ABのまん中が中心で，Aを通る半円。<b>30°の線</b>＝AからもBからも8mの点が中心で，Aを通る円。<br>　30°の線で，中心角 ∠A(中心)B は（　　°）。だから円周角は（　　°）。</p>
${pitch(7.3, 15, (X, Y) => SPOTS.filter(s => s[0] === 'ア' || s[0] === 'エ').map(([n, x, y]) => spot(X, Y, n, x, y)).join('') + line(X(ROAD), Y(0), X(ROAD), Y(12), 'stroke-width="0.8" stroke-dasharray="2.5 1.5"') + ROAD_Y.map(y => circle(X(ROAD), Y(y), 0.9, 'fill="#000"')).join('') + text(X(ROAD), Y(12.8), 'ドリブルの道', 3.6, 'font-weight="bold"'))}
<h2>ミッション3　ドリブルの道で，どこから打つ？（右へ6mの点線）</h2>
<table class="t"><tr><th style="width:36mm">ゴールから（m）</th>${ROAD_Y.map(y => `<th>${y}</th>`).join('')}</tr><tr><td style="height:8mm">シュート角（°）</td>${ROAD_Y.map(() => '<td></td>').join('')}</tr></table>
<p>・角が同じになる2か所：（　　mと　　m）（　　mと　　m）　2つの数をかけると？（　　　）</p>
<p>・<b>Aに針をさして半径6m（6目もり）</b>の印を，まん中の線につける。その点を中心に半径6mの円をかくと，道に<b>ちょうどふれる</b>。ふれる点は，ゴールから（　　　）m。三平方の定理で計算すると（　　　　）m。</p>
<p>・ふれる点がいちばん打ちやすいわけを「円の内側・外側」を使って書こう。</p>
<div class="write" style="height:13mm"></div>`;

const p3 = `
<div class="rule" style="font-size:9.6pt;line-height:1.5"><h3>ミッション4　班対抗 シュート角バトル（2人対2人・全6回）</h3>
<p>● 打つ場所は<b>声に出さず</b>に紙にメモし，「せーの」で見せる。メモするまで，定規・コンパス・分度器は使わない。前に自分でかいた図は見てよい。</p>
<p>● 見せたら，下のピッチに点をかき（Aチーム○，Bチーム×），<b>相手の点の角をはかる</b>。</p>
<p>● <b>ぴったり回</b>：指定の角になりそうな場所を「横（−9〜9），ゴールから（1〜15）」の整数でメモ。<br>　ずれが2°以内 <b>3点</b>，5°以内 <b>2点</b>，10°以内 <b>1点</b>。それより大きいと0点（両チームそれぞれに入る）。</p>
<p>● <b>ドリブル回</b>：指定の道の上で，いちばん角が大きい場所を「ゴールから何m（整数）」でメモ。${ROADS.map(r => `道${r.k}は${r.ys[0]}〜${r.ys[1]}`).join('，')}。<br>　角が大きいチームに <b>3点</b>。差が1°以内（同じ場所も）なら引き分けで<b>両方2点</b>。</p>
<p>● 合計が多いチームの勝ち。同点なら「ぴったり45°」でずれが小さい方の勝ち（同じなら引き分け）。</p></div>
${pitch(7, 15, (X, Y) => ROADS.map(r => roadLine(X, Y, r, `stroke-width="0.9" ${r.dash ? `stroke-dasharray="${r.dash}"` : ''}`) + (() => { const [x, y] = onRoad(r, r.ys[1]); return rect(X(x) - 3.5, Y(y) - 7, 7, 6, 'fill="#fff"') + text(X(x), Y(y) - 4, r.k, 4.2, 'font-weight="bold"'); })()).join(''))}
<table class="t" style="line-height:1.35"><tr><th>回</th><th>お題</th><th>Aのメモ</th><th>Aの角</th><th>Aの点</th><th>Bのメモ</th><th>Bの角</th><th>Bの点</th></tr>
${ROUNDS.map(([k, v], i) => `<tr><td>${i + 1}</td><td>${k === 'ぴったり' ? `ぴったり ${v}°` : `ドリブル 道${v}`}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}
<tr><td colspan="4">A チーム合計</td><td></td><td colspan="2">B チーム合計</td><td></td></tr></table>
<div class="box"><b>自分で作る</b>：「ゴールからの遠さがちがうのに，シュート角が同じ」3つの場所を作り，となりの人に出題しよう。<br>3つの場所（横，ゴールから）：（　　，　　）（　　，　　）（　　，　　）<br>同じだとわかるわけ：${blank(135)}</div>
<p>ふり返り（今日わかった「勝つコツ」を1行で）：${blank(105)}</p>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜5分', 'ルールの確認。黒板にゴールをかき，2か所から「どっちが打ちやすい？」と聞く。∠APB を「シュート角」と決める。'],
  ['5〜15分', 'ミッション1。予想 → 測定。「イとウは遠さが2倍もちがうのに同じ！」を全体で取り上げる。'],
  ['15〜25分', 'ミッション2。円をかいて確かめる → きまりを言葉にする（円周角の定理とその逆）。'],
  ['25〜33分', 'ミッション3。表 → 4×5，2×10 に気づく → 接する円をかく。'],
  ['33〜46分', 'ミッション4の班対抗戦（1回2分）。時間がなければ4回で終了。'],
  ['46〜50分', '「勝つコツ」を2〜3人発表。ふり返りを書く。'],
];
const t1 = () => `
<div class="box"><b>ねらい</b>：円周角の定理（同じ弧に対する円周角は等しい）とその逆を，「打ちやすさが同じ場所」として体で理解する。円の内側・外側で角の大小が決まることを使い，直線上で角が最大の点（円が接する点）を見つける。三平方の定理も少し使う。<br>
<b>準備</b>：分度器・定規・コンパス（8cm ほど開くもの）・鉛筆。班対抗用にメモの紙。3ページ目は2人対2人で1枚。印刷は<b>等倍（100%）</b>。<br>
<span class="small">本物のサッカーでは距離やキーパーも関係する。ここでは「角だけで考える」と最初に言っておく。分度器の測定は ±1° ほどずれてよい。</span></div>
<h2>50分の流れ</h2>
<table class="t">${flow.map(([a, b]) => `<tr><td style="width:22mm">${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1の答え</h2>
<table class="t"><tr><th>場所</th>${SPOTS.map(s => `<th>${s[0]}</th>`).join('')}</tr><tr><td>シュート角</td>${SPOTS.map(([, x, y]) => `<td>約${deg(ang([x, y]))}</td>`).join('')}</tr></table>
<p>順：<b>ア＝エ ＞ オ ＞ イ＝ウ ＞ カ</b>。同じになる組は（ア，エ）（イ，ウ）。カはゴールに近いのに，横すぎて約${deg(ang([8, 1]))}。</p>
<h2>ミッション2の答え</h2>
<div class="row" style="align-items:center"><div style="flex:none">${pitch(5, 15, (X, Y, c, clip) => [90, 30].map(t => circ(X, Y, c, t, clip, 'stroke-dasharray="2 1"')).join('') + circ(X, Y, c, ang([0, 8]), clip) + circle(X(0), Y(3), 0.9, 'fill="#000"') + text(X(0) + 3, Y(3), 'O', 3.6) + SPOTS.filter(s => s[0] === 'ア' || s[0] === 'エ').map(([n, x, y]) => spot(X, Y, n, x, y)).join('') + text(X(0), Y(4) - 2.5, '90°', 3.4) + text(X(-3), Y(8) + 3, '約53°', 3.4) + text(X(2.5), Y(14.2), '30°', 3.4), { nums: false })}</div>
<div class="col"><p>① ア，エとも<b>円の上</b>。</p><p>② 円の上はどこでも約${deg(ang([0, 8]))}。③ 内側はそれより大きく，外側は小さい。</p>
<p><b>きまり</b>：円の上では<b>等しい</b>。内側では<b>大きくなる</b>。外側では<b>小さくなる</b>。</p>
<p>④ 30°の線の中心角は <b>60°</b>（正三角形），円周角は <b>30°</b>。90°の線は中心角180°。</p>
<p class="small">ゴールから打つ側の弧だけを考える。ゴールラインの反対側はピッチの外。</p></div></div>`;

const t2 = () => {
  const road = { x0: ROAD, s: 0, ys: [1, 13] };
  return `
<h2>ミッション3の答え</h2>
<table class="t"><tr><th>ゴールから（m）</th>${ROAD_Y.map(y => `<th>${y}</th>`).join('')}</tr><tr><td>シュート角</td>${ROAD_Y.map(y => `<td>${d1(ang([ROAD, y]))}°</td>`).join('')}</tr></table>
<p>同じになる組：<b>2m と 10m</b>，<b>4m と 5m</b>。かけると，どちらも <b>20</b>。</p>
<p>接する円：中心はまん中の線の上で，ゴールから √(6²−4²)＝√20 m。半径6m。ふれる点は<b>ゴールから √20＝2√5≒${d1(Math.sqrt(20))}m</b>（角は約${d1(ang(bestOn(road)))}°）。</p>
<p><b>わけ</b>：道の上のほかの点は，すべてこの円の<b>外側</b>にある。外側では角が小さくなるから，ふれる点がいちばん大きい。</p>
<p class="small">発展：2点の高さの積が20になるのは，高校で学ぶ「方べきの定理」。ふれる点では同じ数どうしで ${d1(Math.sqrt(20))}×${d1(Math.sqrt(20))}＝20。</p>
<h2>ミッション4の手がかり（判定の参考）</h2>
<div class="row"><div style="flex:none">${pitch(4.6, 15, (X, Y, c, clip) => ROADS.map(r => { const b = bestOn(r); return roadLine(X, Y, r, `stroke-width="0.6" ${r.dash ? `stroke-dasharray="${r.dash}"` : ''}`) + circle(X(b[0]), Y(b[1]), 1.1, 'fill="#000"') + text(X(b[0]) + 3, Y(b[1]) - 2.5, r.k, 4, 'font-weight="bold"'); }).join('') + [60, 40, 30].map(t => circ(X, Y, c, t, clip, 'stroke="#777"')).join(''), { nums: false })}<div class="small center">細い円：60°・40°・30°の線　●：各道の最大の点</div></div>
<div class="col"><table class="t"><tr><th>道</th><th>最大の点</th><th>整数なら</th></tr>${ROADS.map(r => { const b = bestOn(r), y = bestInt(r); return `<tr><td>${r.k}</td><td>${d1(b[1])}m（${d1(ang(b))}°）</td><td><b>${y}m</b>（${d1(ang(onRoad(r, y)))}°）</td></tr>`; }).join('')}</table>
<table class="t"><tr><th>ぴったり</th><th>よい点の例（横，ゴールから）</th></tr>${[40, 60, 30].map(t => { const list = nearest(t).filter(p => p[2] <= 2); const a = list[0], b = list.find(p => p[0] >= 3 && (p[0] !== a[0] || p[1] !== a[1])); return `<tr><td>${t}°</td><td>（${a[0]}，${a[1]}）＝${d1(ang(a))}°，（${b[0]}，${b[1]}）＝${d1(ang(b))}°</td></tr>`; }).join('')}</table>
<p class="small">左右は反対（横の符号を変える）でも同じ角。まん中の線の上では，30°は約${d1(arcOf(30).k + arcOf(30).r)}m，40°は約${d1(arcOf(40).k + arcOf(40).r)}m，60°は約${d1(arcOf(60).k + arcOf(60).r)}m。</p></div></div>
<h2>自分で作る の答え方</h2>
<p>例：（0，8）（3，7）（−5，3）は，どれも中心（0，3）・半径5の円の上。シュート角は約${deg(ang([3, 7]))}。「AとBを通る同じ円の上だから」と言えればよい。整数の点がたくさんのる円は，ほかに中心（0，6）でAを通る円（（6，2）（6，10）（4，12），約${deg(ang([6, 10]))}）。</p>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>分度器の中心が P からずれる →「分度器の中心の穴を点に，0°の線を PA にそろえよう」。線が短いときはのばす。</li>
<li>円の「内側は大きい」が信じられない →「ゴールの目の前に立ったら，角はどうなる？（180°に近づく）」。</li>
<li>道の最大が4mか5mで迷う → それが大事な気づき。「4mと5mが同じなら，本当の一番はどこ？」と返す。6mとの差も約1°なので，組が合わない班は 2m と 10m から考えさせる。</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>ぴったり回で3点が出たら「ナイスシュート！」。なぜそこを選んだかを1人に聞くと，円のきまりが班に広がる。</li>
<li>校庭やろう下で，2本のコーンをゴールにして「同じ角の場所」に並ぶと，人で弧ができる。</li></ul>`;
};

module.exports = {
  id: 'zukei5', no: 29,
  title: 'シュートが決まる角度はどこだ',
  kind: '図形', grade: '中3', prep: '分度器・コンパス',
  lead: '同じ角度で打てる場所は，どんな形にならぶ？ ゴール前の円周角バトル',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei5: ' + m); };
    const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
    const S = Object.fromEntries(SPOTS.map(([n, x, y]) => [n, ang([x, y])]));
    need(near(S['ア'], S['エ']) && near(S['イ'], S['ウ']) && S['ア'] > S['オ'] && S['オ'] > S['イ'] && S['イ'] > S['カ'], 'ミッション1の順');
    /* 中心(0,3)の円にア・エがのる。円の上は角が同じ，内は大，外は小 */
    for (const t of [30, ang([0, 8]), 90]) { const { k, r } = arcOf(t); for (let a = 0; a < 360; a += 3) { const p = [r * Math.cos(a * R), k + r * Math.sin(a * R)]; if (p[1] < 0.01) continue; need(near(ang(p), t), '円の上 ' + t); need(ang([p[0] * 0.9, k + (p[1] - k) * 0.9]) > t || p[1] < 1, '内側 ' + t); need(ang([p[0] * 1.1, k + (p[1] - k) * 1.1]) < t || k + (p[1] - k) * 1.1 < 0, '外側 ' + t); } }
    need(near(arcOf(ang([0, 8])).k, 3) && near(arcOf(30).r, 8) && near(arcOf(90).k, 0) && near(arcOf(90).r, 4), '作図の中心と半径');
    need(arcOf(30).k + arcOf(30).r < 15 && arcOf(30).r < XR, '30°の円がピッチに入る');
    need(near(ang([ROAD, 2]), ang([ROAD, 10])) && near(ang([ROAD, 4]), ang([ROAD, 5])), '同じ角の組');
    /* 道の最大：細かく調べて公式の点と一致 */
    for (const r of [{ x0: ROAD, s: 0, ys: [1, 13] }, ...ROADS]) {
      let by = 0, bv = 0; for (let y = 0.001; y <= 15; y += 0.001) { const v = ang(onRoad(r, y)); if (v > bv) { bv = v; by = y; } }
      need(near(by, bestOn(r)[1], 0.01), '最大の点 ' + r.k + by);
      const y = bestInt(r); if (ROADS.includes(r)) for (let q = r.ys[0]; q <= r.ys[1]; q++) need(q === y || ang(onRoad(r, q)) < ang(onRoad(r, y)), '整数の最大が1つ');
    }
    for (const r of ROADS) for (let y = r.ys[0]; y <= r.ys[1]; y++) need(Math.abs(onRoad(r, y)[0]) <= XR, '道がピッチの外 ' + r.k);
    for (const [k, v] of ROUNDS) if (k === 'ぴったり') need(nearest(v)[0][2] <= 2 && nearest(v).some(p => p[0] >= 3 && p[2] <= 2), 'ぴったりの点 ' + v);
    for (const [x, y] of [[0, 8], [3, 7], [-5, 3]]) need(near(x * x + (y - 3) ** 2, 25), '例の円');
    for (const [x, y] of [[6, 2], [6, 10], [4, 12]]) need(near(x * x + (y - 6) ** 2, 52), '例の円2');
  },
};
