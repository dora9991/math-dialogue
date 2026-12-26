/* 格子点の正方形：√の宝さがし */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly } = L;

/* ───── 道具 ───── */
/* 1辺が「右にa，上にb」の正方形の4頂点（左下が (x,y) の外わく） */
const sq = (a, b, x = 0, y = 0) => [[x + b, y], [x + a + b, y + b], [x + a, y + a + b], [x, y + a]];
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
/* √ は，中の数の上まで線をのばして表示する */
const R = x => `<span style="white-space:nowrap"><span style="font-family:'DejaVu Sans',sans-serif">√</span><span style="border-top:0.09em solid #000;padding:0 0.06em">${x}</span></span>`;
const rt = n => Number.isInteger(Math.sqrt(n)) ? String(Math.sqrt(n)) : R(n);
/* 点の集まりから正方形を全部数える（検算用。4点の距離を調べる） */
function squaresOnBoard(n) {
  const pts = []; for (let x = 0; x <= n; x++) for (let y = 0; y <= n; y++) pts.push([x, y]);
  const has = new Set(pts.map(p => p + '')); const areas = new Map();
  for (const p of pts) for (const q of pts) {
    const dx = q[0] - p[0], dy = q[1] - p[1]; if (!dx && !dy) continue;
    const r = [q[0] - dy, q[1] + dx], s = [p[0] - dy, p[1] + dx];
    if (has.has(r + '') && has.has(s + '')) { const A = dx * dx + dy * dy; if (!areas.has(A)) areas.set(A, [p, q, r, s]); }
  }
  return areas;
}
const M = 30;
const sums = () => { const S = new Set(); for (let a = 0; a <= 6; a++) for (let b = 0; b <= 6; b++) if (a * a + b * b >= 1 && a * a + b * b <= M) S.add(a * a + b * b); return S; };
const impossible = () => { const S = sums(); return Array.from({ length: M }, (_, i) => i + 1).filter(n => !S.has(n)); };

/* さいころの目と1辺の長さの範囲 */
const DICE = [
  [1, '1 より長く 2 より短い', 1, 2],
  [2, '2 より長く 3 より短い', 2, 3],
  [3, '3 より長く 4 より短い', 3, 4],
  [4, '4 より長く 5 より短い', 4, 5],
  [5, '5 より長く 6 より短い', 5, 6],
];
const BOARD = 10;
const diceAreas = () => { const all = [...squaresOnBoard(BOARD).keys()].sort((a, b) => a - b); return DICE.map(([d, , lo, hi]) => [d, all.filter(A => A > lo * lo && A < hi * hi)]); };
const SIX = [1, 4, 9, 16];

/* 分割の問題：大きい正方形と，その中の小さい正方形 */
function splitSquare(a, b, k) {
  const big = sq(a * k, b * k), o = big[0];
  const u = [a, b], v = [-b, a], pieces = [];
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
    const p = [o[0] + u[0] * i + v[0] * j, o[1] + u[1] * i + v[1] * j];
    pieces.push([p, [p[0] + u[0], p[1] + u[1]], [p[0] + u[0] + v[0], p[1] + u[1] + v[1]], [p[0] + v[0], p[1] + v[1]]]);
  }
  return { big, pieces };
}
const SPLITS = [[1, 1, 2], [1, 1, 3], [2, 1, 2]];

/* ───── 図 ───── */
function board(cols, rows, cell, shapes = [], { pad = 3, extra = null, fill = '#ddd' } = {}) {
  const w = cols * cell + pad * 2, h = rows * cell + pad * 2, X = x => pad + x * cell, Y = y => pad + (rows - y) * cell, m = P => P.map(p => [X(p[0]), Y(p[1])]);
  let s = '';
  for (const P of shapes) s += poly(m(P), `fill="${fill}" stroke-width="0.6"`);
  if (extra) s += extra(X, Y);
  for (let x = 0; x <= cols; x++) for (let y = 0; y <= rows; y++) s += circle(X(x), Y(y), 0.6, 'fill="#000" stroke="none"');
  return svg(w, h, s);
}
const cell3 = (label, s) => `<div style="text-align:center;line-height:1.25"><div style="font-weight:bold;font-size:10pt">${label}</div>${s}</div>`;

/* 例の図（面積13）：外の正方形と4つの三角形 */
const exampleFig = () => board(5, 5, 7.5, [sq(3, 2)], { pad: 5, extra: (X, Y) => rect(X(0), Y(5), X(5) - X(0), Y(0) - Y(5), 'stroke-dasharray="1.2 1" stroke-width="0.4"')
  + text((X(0) + X(2)) / 2, Y(0) + 3, '2', 3.4) + text((X(2) + X(5)) / 2, Y(0) + 3, '3', 3.4) });
/* 文字の図：1辺 a+b の正方形の中の，かたむいた正方形 */
function letterFig() {
  const a = 3, b = 1.7, k = 9.5, pad = 6, W = (a + b) * k, P = [[b, 0], [a + b, b], [a, a + b], [0, a]].map(([x, y]) => [pad + x * k, pad + (a + b - y) * k]);
  let s = rect(pad, pad, W, W, 'stroke-width="0.4"') + poly(P, 'fill="#ddd" stroke-width="0.6"');
  const bx = pad + b * k, ay = pad + (a + b - a) * k;
  s += text((pad + bx) / 2, pad + W + 2.8, 'b', 4, 'font-style="italic"') + text((bx + pad + W) / 2, pad + W + 2.8, 'a', 4, 'font-style="italic"');
  s += text(pad - 3, (ay + pad + W) / 2, 'a', 4, 'font-style="italic"') + text(pad - 3, (pad + ay) / 2, 'b', 4, 'font-style="italic"');
  return svg(W + pad * 2, W + pad * 2, s);
}

/* ───── 生徒用 ───── */
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:1mm;font-size:10pt">
<p>● 点の上に<b>4つのかど</b>を置いて，正方形をつくる。<b>かたむいてもよい</b>。となりの点のあいだは 1。</p>
<p>● かたむいた正方形のかき方：<b>「右に3，上に2」</b>進んで辺を引く → 次は<b>「左に2，上に3」</b>（向きを90°まわす）→ 同じように4辺。</p>
<p>● 面積は，外の正方形から三角形4つをひく。<br>　右の例：5×5－（3×2÷2）×4＝25－12＝<b>13</b></p>
<p>● 面積が13の正方形の1辺は，2回かけて13になる数だから <b>${R(13)}</b>。</p>
</div>
<div style="flex:none;text-align:center">${exampleFig()}<div class="small">例：面積13，1辺${R(13)}</div></div></div></div>
<h2>ミッション1　宝さがし：面積 1〜10 の正方形を見つけろ</h2>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:2mm 1mm">${Array.from({ length: 10 }, (_, i) => cell3(`面積 ${i + 1}`, board(4, 4, 7.2, []) + `<div style="font-size:9pt">1辺＝（　　　）</div>`)).join('')}</div>
<p>どうしても作れない面積は　（　　　　　　　　　　　　　）　←　そう思ったら，大きく×をかく。</p>
<h2>ミッション2　かたむいた正方形の面積を，文字の式にしよう</h2>
<div class="row" style="align-items:center">${letterFig()}<div class="col" style="line-height:2.4">
<p>1辺が「右に a，上に b」の正方形の面積 S は，</p>
<p>外の正方形（1辺 a＋b）の面積 －　直角三角形4つ</p>
<p>S＝（　　　　　　　　　）－ 4 ×（　　　　　　）</p>
<p>展開して整理すると　<b>S＝</b>（　　　　　　　　　　　）</p></div></div>`;

const rowsT = [0, 1, 2, 3, 4, 5];
const table = (vals) => `<table class="t" style="font-size:9pt"><tr><th style="width:18mm">b ＼ a</th>${rowsT.map(a => `<th>${a}</th>`).join('')}</tr>${rowsT.map(b => `<tr><th>${b}</th>${rowsT.map(a => `<td style="height:6mm">${vals ? a * a + b * b : ''}</td>`).join('')}</tr>`).join('')}</table>`;
const numbers = (mark) => `<div style="display:grid;grid-template-columns:repeat(15,1fr);border-left:0.3mm solid #555;border-top:0.3mm solid #555">${Array.from({ length: M }, (_, i) => `<div style="border-right:0.3mm solid #555;border-bottom:0.3mm solid #555;text-align:center;font-size:11pt;height:6.8mm;line-height:6.6mm;${mark && mark.includes(i + 1) ? 'background:#bbb;font-weight:bold;' : ''}">${i + 1}</div>`).join('')}</div>`;

const splitFig = (a, b, k, cell, lines) => {
  const { big, pieces } = splitSquare(a, b, k), n = (a + b) * k;
  return board(n, n, cell, lines ? pieces : [big], {});
};

const p2 = `
<h2>ミッション3　作れない面積を，全部つきとめろ</h2>
<p>① 表に a²＋b² を書きこむ（b＝0 は，まっすぐな正方形）。② 表に出た数を，下の1〜30で○。</p>
${table(false)}
${numbers()}
<p style="line-height:2">○がつかなかった数（作れない面積）：（　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　）</p>
<h2>ミッション4　√ の正体：大きい正方形を，小さい正方形に分けよう（線をかきこむ）</h2>
<div class="row" style="justify-content:space-between;align-items:flex-end">
${cell3(`面積8：${R(8)}＝（　　）${R(2)}`, splitFig(1, 1, 2, 7.1, false))}
${cell3(`面積18：${R(18)}＝（　　）${R(2)}`, splitFig(1, 1, 3, 7.1, false))}
${cell3(`面積20：${R(20)}＝（　　）${R(5)}`, splitFig(2, 1, 2, 7.1, false))}
</div>
<h2>ミッション5　面積25の正方形は，2種類ある！両方かけ</h2>
<div class="row" style="align-items:stretch;gap:3mm">${cell3('その1', board(7, 7, 7, []))}<div style="margin-left:6mm;border-left:0.3mm solid #555;padding-left:5mm">${cell3('その2（かたむける）', board(7, 7, 7, []))}</div><div class="box small" style="flex:1;line-height:1.7"><b>挑戦（ミッション3のつづき）</b><br>作れない数の中に「4でわると3あまる数」がいくつもある。理由を説明しよう。<br>（ヒント：偶数の2乗と奇数の2乗は，4でわると何あまる？）</div></div>
<div class="box">ふり返り：√ の数について「見える」ようになったことは？（　　　　　　　　　　　　　　　　　　　　　　）</div>`;

const scoreTable = `<table class="t" style="font-size:9pt"><tr><th rowspan="2" style="width:8mm">回</th><th colspan="3">先攻（　　　　　）</th><th colspan="3">後攻（　　　　　）</th></tr>
<tr><th>目</th><th>1辺</th><th>得点</th><th>目</th><th>1辺</th><th>得点</th></tr>${[1, 2, 3, 4, 5, 6].map(k => `<tr><td style="height:8mm">${k}</td>${'<td></td>'.repeat(6)}</tr>`).join('')}<tr><th>計</th><td colspan="3"></td><td colspan="3"></td></tr></table>`;
const round = k => `<h2>${k}回戦の盤</h2><div class="row" style="gap:3mm;align-items:center"><div style="flex:none">${board(BOARD, BOARD, 7.7, [], { pad: 3 })}</div><div class="col">${scoreTable}<p class="small">勝ったのは（　　　　　　　）</p></div></div>`;

const p3 = `
<h2>ミッション6　対戦「√ 陣とり」（2人 または 2チームで，この1枚）</h2>
<div class="box" style="font-size:9.6pt;line-height:1.6">
① 先攻から交代で。<b>さいころを2回</b>ふり，<b>どちらか1つの目を選ぶ</b>。<br>
② 目に合う正方形を盤にかく（かどは点の上。盤からはみ出さない）。かいたら「1辺は${R('○')}，面積は○」と言う。<br>
<table class="t" style="margin:0.8mm 0;font-size:9pt"><tr><th style="width:12mm">目</th>${DICE.map(d => `<th>${d[0]}</th>`).join('')}<th>6</th></tr>
<tr><th>1辺</th>${DICE.map(d => `<td>${d[2]}と${d[3]}の間</td>`).join('')}<td>1，2，3，4</td></tr>
<tr><th>面積</th>${'<td style="height:7.5mm"></td>'.repeat(6)}</tr></table>
<span class="small">ゲームの前に「面積」の段をうめよう（ミッション3の表が使える。目5は34まで）。</span><br>
③ ほかの正方形と<b>内側が重ならない</b>こと。辺や点が<b>ふれるのはよい</b>。<br>
④ <b>得点＝面積</b>。目とちがう大きさ・重なりは，消して0点（相手が確かめる）。<br>
⑤ どちらの目でもかけないときはパス。<b>2人が続けてパスするか，6回ずつ終わったら終了</b>。合計が大きい方の勝ち。同点は引き分け。</div>
${round(1)}${round(2)}`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜6分', 'ルール。かたむいた正方形のかき方（右3上2 → 左2上3 → …）を黒板で1回実演。'],
  ['6〜18分', 'ミッション1。面積は「外の正方形－三角形4つ」。作れた人は1辺を √ で書く。'],
  ['18〜24分', 'ミッション2（S＝a²＋b²）。できた班に「三平方の定理」の名前を予告。'],
  ['24〜33分', 'ミッション3（表→作れない数）。早い班は挑戦（4でわった余り）。'],
  ['33〜39分', `ミッション4・5。${R(8)}＝2${R(2)} を図で見て「なるほど」を作る。`],
  ['39〜47分', 'ミッション6 対戦（目の表を先に埋める）。2回戦できれば交代で先攻。'],
  ['47〜50分', 'ふり返り（√ のどんな数が「見える」ようになった？）。'],
];
const t1 = () => {
  const areas = squaresOnBoard(4);
  const ok = Array.from({ length: 10 }, (_, i) => i + 1);
  return `
<div class="box"><b>ねらい</b>：正方形の面積と √（平方根）を結びつける。かたむいた正方形の面積 a²＋b² を展開で求め（三平方の定理の先取り），${R(8)}＝2${R(2)} のような変形を図で理解する。<br>
<b>準備</b>：このプリント（1・2ページは1人1枚の両面），3ページ目（対戦ボード）はペアに1枚，定規，さいころ（ペアに1個）。対象は平方根を学んだあと。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1の答え（作れないのは 3・6・7）</h2>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:1.5mm">${ok.map(n => cell3(`面積 ${n}`, areas.has(n) ? board(4, 4, 5.6, [areas.get(n)]) + `<div class="small">1辺 ${rt(n)}</div>` : '<div style="height:28mm;display:flex;align-items:center;justify-content:center;font-size:20pt">✕</div><div class="small">作れない</div>')).join('')}</div>
<h2>ミッション2の答え</h2>
<p>S＝(a＋b)²－4×(ab÷2)＝a²＋2ab＋b²－2ab＝<b>a²＋b²</b>。直角三角形の斜辺の長さを c とすると c²＝a²＋b²（三平方の定理）。</p>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>正方形がひし形や長方形になる →「次の辺は，今の辺を90°まわした形。『右3上2』の次は『左2上3』」</li>
<li>「1辺＝13÷4」など →「面積は<b>1辺×1辺</b>。2回かけて13になる数は？」</li>
<li>面積5が作れない →「右2上1の辺で試そう」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>面積3は「絶対に作れない？」と全員に予想させてから，ミッション3で決着をつける。</li>
<li>対戦では「大きい目を選ぶと点は高いが，場所がなくなる」ことに気づかせる。最後の小さいすき間を 面積2（1辺${R(2)}）でうめる子は名人。</li></ul>`;
};

const t2 = () => {
  const imp = impossible(), da = diceAreas(), b25 = [sq(5, 0, 1, 1), sq(4, 3)];
  return `
<h2>ミッション3の答え</h2>
${table(true)}
${numbers([...sums()])}
<p>（灰色が作れる面積）　<b>作れない面積：${imp.join('，')}</b></p>
<div class="box small"><b>挑戦の答え</b>：偶数の2乗は (2k)²＝4k² で，4でわると<b>0あまる</b>。奇数の2乗は (2k＋1)²＝4(k²＋k)＋1 で，<b>1あまる</b>。だから a²＋b² を4でわった余りは 0，1，2 だけ。<b>3あまる数（3，7，11，15，19，23，27）は作れない</b>。6・14・22・30 は別の理由：4でわると2あまるので奇数²＋奇数²のはず。奇数の2乗は8でわると1あまるから，和は8でわると2あまる。ところがこの4つは6あまるので作れない。12・24・28（4の倍数）は a，b が両方偶数のはずで，4分の1の 3・6・7 が作れないから作れない。21は表で確かめればよい。</div>
<h2>ミッション4の答え</h2>
<div class="row" style="justify-content:space-between;align-items:flex-end">
${cell3(`${R(8)}＝2${R(2)}（4つ）`, splitFig(1, 1, 2, 5.8, true))}${cell3(`${R(18)}＝3${R(2)}（9つ）`, splitFig(1, 1, 3, 5.8, true))}${cell3(`${R(20)}＝2${R(5)}（4つ）`, splitFig(2, 1, 2, 5.8, true))}</div>
<p class="small">大きい正方形の1辺は，小さい正方形の1辺の2倍（3倍）。面積は2²倍（3²倍）になる。</p>
<h2>ミッション5の答え（25＝5²＋0²＝4²＋3²）</h2>
<div class="row" style="justify-content:space-around">${cell3('まっすぐ（1辺5）', board(7, 7, 4, [b25[0]]))}${cell3('かたむき（右4上3，1辺5）', board(7, 7, 4, [b25[1]]))}</div>
<h2>ミッション6：目ごとの面積（10×10の盤で全部調べた値）</h2>
<table class="t"><tr><th>目</th>${da.map(d => `<th>${d[0]}</th>`).join('')}<th>6</th></tr><tr><th>面積</th>${da.map(d => `<td>${d[1].join('，')}</td>`).join('')}<td>${SIX.join('，')}</td></tr></table>
<p class="small">目1は面積2（1辺${R(2)}）だけ。2つの目から選べるので，小さい目も「すき間うめ」に使える。同じ大きさを何回かいてもよい。</p>`;
};

module.exports = {
  id: 'zukei2', no: 14,
  title: '√の宝さがし 点の上の正方形',
  kind: '図形', grade: '中3', prep: '定規・鉛筆・さいころ',
  lead: 'かたむけると見えてくる√の正方形。面積3の正方形はある？',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei2: ' + m); };
    const a4 = squaresOnBoard(4);
    const got = Array.from({ length: 10 }, (_, i) => i + 1).filter(n => a4.has(n));
    need(got.join() === '1,2,4,5,8,9,10', '1〜10で作れる面積が違う ' + got);
    for (const [n, P] of a4) need(Math.abs(area([P[0], P[1], P[2], P[3]]) - n) < 1e-9, '面積');
    need(area(sq(3, 2)) === 13, '例');
    for (let a = 1; a <= 5; a++) for (let b = 0; b <= 5; b++) need(area(sq(a, b)) === a * a + b * b, 'a²+b²');
    /* 30以下で作れる面積は，大きな板でも sums() と一致する */
    const big = squaresOnBoard(12); const real = Array.from({ length: M }, (_, i) => i + 1).filter(n => big.has(n));
    need(real.join() === [...sums()].sort((x, y) => x - y).join(), '表と板が合わない');
    need(impossible().join() === '3,6,7,11,12,14,15,19,21,22,23,24,27,28,30', '作れない数 ' + impossible());
    need(a4.size > 0 && squaresOnBoard(7).has(25), '25');
    need(sq(4, 3).every(p => p[0] >= 0 && p[0] <= 7 && p[1] >= 0 && p[1] <= 7) && area(sq(4, 3)) === 25, '25かたむき');
    for (const [a, b, k] of SPLITS) {
      const { big: B, pieces } = splitSquare(a, b, k);
      need(area(B) === k * k * (a * a + b * b), '分割の面積');
      need(pieces.length === k * k && pieces.every(p => area(p) === a * a + b * b), '小正方形');
      const n = (a + b) * k; need(B.every(p => p[0] >= 0 && p[0] <= n && p[1] >= 0 && p[1] <= n), '分割の図がはみ出す');
      /* 小正方形の重心がすべて大きい正方形の中にあり，重ならない */
      const inP = (q, P) => P.every((p, i) => { const r = P[(i + 1) % P.length]; return (r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0]) > 1e-9; });
      for (const p of pieces) { const c = [p.reduce((s, v) => s + v[0], 0) / 4, p.reduce((s, v) => s + v[1], 0) / 4]; need(inP(c, B), '重心が外'); need(pieces.filter(q => inP(c, q)).length === 1, '重なり'); }
    }
    const da = diceAreas();
    need(da.map(d => d[1].join('/')).join() === '2,5/8,10/13,17/18/20,25/26/29/32/34'.replace('25/', ''), 'さいころの面積 ' + da.map(d => d[1].join('/')).join());
    for (const n of SIX) need(squaresOnBoard(BOARD).has(n), '目6');
  },
};
