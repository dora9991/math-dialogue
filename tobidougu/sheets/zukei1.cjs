/* ピックの定理を見つけろ：点の方眼で面積ハンター */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f } = L;

/* ───── 格子多角形の道具 ───── */
const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const bcount = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + gcd(q[0] - p[0], q[1] - p[1]); }, 0);
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const onSeg = (p, a, b) => cross(a, b, p) === 0 && Math.min(a[0], b[0]) <= p[0] && p[0] <= Math.max(a[0], b[0]) && Math.min(a[1], b[1]) <= p[1] && p[1] <= Math.max(a[1], b[1]);
const onBoundary = (p, P) => P.some((a, i) => onSeg(p, a, P[(i + 1) % P.length]));
const insideStrict = (p, P) => {
  if (onBoundary(p, P)) return false; let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }
  return c;
};
const lattice = P => { const xs = P.map(p => p[0]), ys = P.map(p => p[1]), out = []; for (let x = Math.min(...xs); x <= Math.max(...xs); x++) for (let y = Math.min(...ys); y <= Math.max(...ys); y++) out.push([x, y]); return out; };
const interior = P => lattice(P).filter(p => insideStrict(p, P));
const boundaryPts = P => lattice(P).filter(p => onBoundary(p, P));
const segTouch = (a, b, c, d) => {
  const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  return onSeg(a, c, d) || onSeg(b, c, d) || onSeg(c, a, b) || onSeg(d, a, b);
};
const isSimple = P => {
  const n = P.length; if (n < 3 || area(P) === 0) return false;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const a = P[i], b = P[(i + 1) % n], c = P[j], d = P[(j + 1) % n];
    if (j === i + 1) { if (onSeg(a, c, d) || onSeg(d, a, b)) return false; }
    else if (i === 0 && j === n - 1) { if (onSeg(b, c, d) || onSeg(c, a, b)) return false; }
    else if (segTouch(a, b, c, d)) return false;
  }
  return true;
};
const stat = P => ({ B: bcount(P), I: interior(P).length, S: area(P) });

/* ───── 図をかく ───── */
function board(cols, rows, cell, shapes = [], { marks = false, pad = 3.5, holes = [], fill = '#ddd' } = {}) {
  const w = cols * cell + pad * 2, h = rows * cell + pad * 2, X = x => pad + x * cell, Y = y => pad + (rows - y) * cell, M = P => P.map(p => [X(p[0]), Y(p[1])]);
  let s = '';
  for (const P of shapes) s += poly(M(P), `fill="${fill}" stroke-width="0.6"`);
  for (const H of holes) s += poly(M(H), 'fill="#fff" stroke-width="0.6"');
  const bset = new Set(), iset = new Set();
  if (marks) for (const P of shapes) { boundaryPts(P).forEach(p => bset.add(p + '')); interior(P).forEach(p => iset.add(p + '')); }
  for (let x = 0; x <= cols; x++) for (let y = 0; y <= rows; y++) {
    const k = [x, y] + '';
    if (bset.has(k)) s += circle(X(x), Y(y), 1.3, 'fill="#000" stroke="none"');
    else if (iset.has(k)) s += circle(X(x), Y(y), 1.2, 'fill="#fff" stroke="#000" stroke-width="0.45"');
    else s += circle(X(x), Y(y), 0.6, 'fill="#000" stroke="none"');
  }
  return svg(w, h, s);
}
const cell3 = (label, s) => `<div style="text-align:center;line-height:1.2"><div style="font-weight:bold;font-size:10pt">${label}</div>${s}</div>`;

/* ───── 問題のデータ ───── */
const M1 = [
  ['ア', [[1, 1], [2, 1], [1, 2]]],
  ['イ', [[1, 1], [2, 1], [3, 2], [2, 2]]],
  ['ウ', [[1, 1], [3, 1], [1, 3]]],
  ['エ', [[0, 1], [4, 1], [2, 2], [0, 2]]],
  ['オ', [[2, 1], [3, 2], [2, 3], [1, 2]]],
  ['カ', [[1, 2], [2, 1], [4, 2], [2, 3]]],
  ['キ', [[1, 1], [3, 1], [3, 3], [1, 3]]],
  ['ク', [[0, 0], [4, 0], [4, 2], [2, 4], [0, 2]]],
];
const EXAMPLE = [[0, 0], [3, 0], [4, 2], [2, 3], [0, 2]];
const OBAKE = [[0, 1], [3, 2], [5, 0], [7, 2], [10, 0], [9, 3], [10, 5], [7, 4], [5, 5], [3, 4], [0, 5], [2, 3]];
/* 面積4の図形（中の点が 0,1,2,3 こ） */
const FOUR = [
  [[0, 1], [4, 1], [4, 2], [0, 2]],
  [[1, 1], [3, 1], [3, 3], [1, 3]],
  [[0, 0], [2, 0], [3, 2], [1, 2]],
  [[0, 2], [2, 1], [4, 2], [2, 3]],
];
const HOLE1 = { o: [[0, 0], [6, 0], [6, 4], [0, 4]], h: [[[2, 1], [4, 1], [4, 3], [2, 3]]] };
const HOLE2 = { o: [[0, 0], [6, 0], [6, 4], [0, 4]], h: [[[1, 1], [2, 1], [2, 2], [1, 2]], [[4, 1], [5, 2], [4, 3], [3, 2]]] };
const holeStat = ({ o, h }) => {
  const B = bcount(o) + h.reduce((s, H) => s + bcount(H), 0);
  const I = interior(o).filter(p => !h.some(H => insideStrict(p, H) || onBoundary(p, H))).length;
  return { B, I, S: area(o) - h.reduce((s, H) => s + area(H), 0), pick: I + B / 2 - 1 };
};

/* ───── 対戦：3×3マスに入る図形の，Bごとの最大面積（全探索） ───── */
let BEST = null;
function bestBy3x3() {
  if (BEST) return BEST;
  const pts = []; for (let y = 0; y <= 3; y++) for (let x = 0; x <= 3; x++) pts.push([x, y]);
  const n = pts.length;
  const g = pts.map(a => pts.map(b => gcd(b[0] - a[0], b[1] - a[1])));
  const mid = pts.map((a, i) => pts.map((b, j) => pts.reduce((m, p, k) => (k !== i && k !== j && onSeg(p, a, b)) ? m | (1 << k) : m, 0)));
  const seg = []; const id = pts.map(() => new Array(n).fill(-1));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { id[i][j] = id[j][i] = seg.length; seg.push([i, j]); }
  const touch = seg.map(([a, b]) => seg.map(([c, d]) => segTouch(pts[a], pts[b], pts[c], pts[d])));
  const best = {}; const path = [];
  const okEdge = (from, to, used, closing) => {
    if (mid[from][to] & used) return false;
    const e = id[from][to], m = path.length;
    for (let k = 0; k + 1 < m; k++) {
      const a = path[k], b = path[k + 1];
      if (b === from) { if (onSeg(pts[to], pts[a], pts[b]) || onSeg(pts[a], pts[from], pts[to])) return false; continue; }
      if (closing && a === to) { if (onSeg(pts[from], pts[a], pts[b]) || onSeg(pts[b], pts[from], pts[to])) return false; continue; }
      if (touch[e][id[a][b]]) return false;
    }
    return true;
  };
  const dfs = (s, used, B, a2) => {
    const last = path[path.length - 1];
    if (path.length >= 3 && path[1] < last) {
      const tot = B + g[last][s];
      if (tot <= 8 && okEdge(last, s, used, true)) {
        const A = Math.abs(a2 + pts[last][0] * pts[s][1] - pts[s][0] * pts[last][1]) / 2;
        if (A > 0 && (!best[tot] || A > best[tot].S)) best[tot] = { S: A, P: path.map(i => pts[i]) };
      }
    }
    for (let t = s + 1; t < n; t++) {
      if (used & (1 << t)) continue;
      const nb = B + g[last][t];
      if (nb > 7 || !okEdge(last, t, used, false)) continue;
      path.push(t); dfs(s, used | (1 << t), nb, a2 + pts[last][0] * pts[t][1] - pts[t][0] * pts[last][1]); path.pop();
    }
  };
  for (let s = 0; s < n; s++) { path.length = 0; path.push(s); dfs(s, 1 << s, 0, 0); }
  return BEST = best;
}

/* ───── 生徒用 ───── */
const ex = stat(EXAMPLE);
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:0.8mm;font-size:10pt">
<p>● となりの点と点のあいだは 1。点をまっすぐな線で結んで，<b>ぐるっと1周</b>する図形を考える（線は交わらない）。</p>
<p>● <b>ふちの点 B</b>＝線の上にある点（かども入れる）。図の ●。</p>
<p>● <b>中の点 I</b>＝図形の中にある点。図の ○。</p>
<p>● <b>面積 S</b>＝点4つでできる小さい正方形が 1。<br>ななめの線は，<b>長方形で囲んで，外の三角形をひく</b>と求めやすい。</p>
<p style="border-top:0.3mm solid #999;padding-top:1mm">右の例：B＝${ex.B}，I＝${ex.I}，S＝4×3－（1＋1＋1）＝${ex.S}</p>
</div>
<div style="flex:none;text-align:center">${board(4, 3, 9, [EXAMPLE], { marks: true })}<div class="small">例（●がふち，○が中）</div></div></div></div>
<h2>ミッション1　面積ハンター：8つの図形を調べよう（B・I・Sを表に）</h2>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1.5mm 2mm">${M1.map(([n, P]) => cell3(n, board(5, 4, 7.6, [P]))).join('')}</div>
<table class="t"><tr><th style="width:30mm">図形</th>${M1.map(m => `<th>${m[0]}</th>`).join('')}</tr>
<tr><th>ふちの点 B</th>${'<td style="height:8.5mm"></td>'.repeat(8)}</tr>
<tr><th>中の点 I</th>${'<td style="height:8.5mm"></td>'.repeat(8)}</tr>
<tr><th>面積 S</th>${'<td style="height:8.5mm"></td>'.repeat(8)}</tr></table>
<h2>ミッション2　かくれた「きまり」を見つけろ</h2>
<div class="box" style="line-height:2.5">
① 中の点がない（I＝0）ア〜エ：Bが2ふえると，Sは（　　　）ふえる。<br>
　　ア〜エのSは，いつも「Bの半分」より（　　　）小さい。<br>
② Bが同じ（B＝4）の イ・オ・カ：Iが1ふえると，Sは（　　　）ふえる。<br>
③ <b>きまり</b>　Sを，BとIの式で表すと　<b>S ＝</b>（　　　　　　　　　　　　　　）<br>
④ キ・ク，そして「ルールの例」でも，この式が正しいか確かめよう。（ ○ ・ × ）
</div>`;

const obake = stat(OBAKE);
const scoreTable = `<table class="t" style="font-size:9pt"><tr><th rowspan="2" style="width:9mm">回</th><th colspan="3">先攻（　　　　）</th><th colspan="3">後攻（　　　　）</th></tr>
<tr><th>B</th><th>I</th><th>得点S</th><th>B</th><th>I</th><th>得点S</th></tr>${[1, 2, 3, 4, 5, 6].map(k => `<tr><td style="height:8.6mm">${k}</td>${'<td></td>'.repeat(6)}</tr>`).join('')}<tr><th>計</th><td colspan="3"></td><td colspan="3"></td></tr></table>`;
const round = k => `<h2>${k}回戦の盤</h2><div class="row" style="gap:3mm;align-items:center"><div style="flex:none">${board(11, 9, 9, [], { pad: 3 })}</div><div class="col">${scoreTable}<p class="small">勝ったのは（　　　　　　　）</p></div></div>`;
const p2 = `
<h2>ミッション3　お化け図形を30秒でたおせ（きまりを使う）</h2>
<div class="row" style="align-items:center">${board(10, 5, 8.5, [OBAKE])}<div class="col" style="line-height:2.6"><p>ななめの線だらけ。分けて計算すると大変。でも…</p><p>B＝（　　　）　I＝（　　　）</p><p class="big">S＝（　　　　　　　）</p></div></div>
<h2>ミッション4　面積がちょうど4の図形を，4種類つくれ（中の点が 0こ・1こ・2こ・3こ）</h2>
<div class="row" style="justify-content:space-between">${[0, 1, 2, 3].map(i => cell3(`中の点 ${i}こ`, board(4, 4, 8, []) + `<div style="margin-top:1mm">B＝（　　　）</div>`)).join('')}</div>
<h2>挑戦①（早くできた人へ）　穴のある図形では，きまりはどう変わる？</h2>
<div class="row" style="justify-content:center;gap:12mm">${cell3('穴が1こ', board(6, 4, 7.8, [HOLE1.o], { holes: HOLE1.h }))}${cell3('穴が2こ', board(6, 4, 7.8, [HOLE2.o], { holes: HOLE2.h }))}</div>
<p>白いところは穴。<b>穴のふちの点も B</b> に入れる。穴の中の点は数えない。</p>
<table class="t"><tr><th></th><th style="width:26mm">B</th><th style="width:26mm">I</th><th style="width:34mm">I＋B/2－1</th><th style="width:34mm">本当の面積</th></tr><tr><th style="height:8mm">穴1こ</th><td></td><td></td><td></td><td></td></tr><tr><th style="height:8mm">穴2こ</th><td></td><td></td><td></td><td></td></tr></table>
<p>穴があるとき，きまりは　S＝（　　　　　　　　　　　　　　　　　）</p>
<h2>挑戦②　なぜ成り立つ？　たて2・よこ a の長方形で確かめよう</h2>
<div class="box" style="line-height:2.2">B＝（　　　　　）　I＝（　　　　　）　（a を使った式で）<br>きまりの式に入れて計算すると　（　　　　　　　　　　　　　）　→　長方形の面積 2a と同じになる？</div>
<div class="box">ふり返り：きまりを見つけるのに，いちばん役に立った調べ方は？（　　　　　　　　　　　　　　　　　　）</div>`;
const p3 = `
<h2>ミッション5　対戦「面積ハンター」（2人 または 2チームで，この1枚）</h2>
<div class="box" style="font-size:9.8pt;line-height:1.65">
① 先攻から交代で。<b>さいころ</b>を1回ふり，<b>ふちの点Bがちょうど「目＋2」こ</b>の図形を，盤に1つかく（目が1ならB＝3，目が6ならB＝8）。<br>
② 図形は，<b>たて3マス・よこ3マスの正方形からはみ出さない</b>大きさ（線は交わらない）。<br>
③ 前の図形と<b>重ならない・ふれない</b>（同じ点は使えない。線が交わるのも，一方が他方の中に入るのもだめ）。<br>
④ <b>得点＝面積S</b>（ミッション2の式で計算し，相手が確かめる。計算ちがいは正しい値に直す）。Bの数がちがう・ルール違反の図形は，消して0点。<br>
⑤ かけないときはパス（得点0）。<b>2人が続けてパスするか，6回ずつ終わったら終了</b>。合計点が大きい方の勝ち。同点は引き分け。</div>
${round(1)}${round(2)}
<div class="box small">作戦メモ（どうかくと得点が高くなる？）</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜5分', 'ルールの確認。例の図で B・I・S をいっしょに数える。「ななめは囲んでひく」を黒板で1回だけ。'],
  ['5〜17分', 'ミッション1（個人→ペアで答え合わせ）。面積は分割・囲んでひくで求める。'],
  ['17〜25分', 'ミッション2（班で式を作る）。できた班には理由を考えさせる。クラスで式を確認：S＝I＋B/2−1'],
  ['25〜28分', 'ミッション3。「よーい，ドン」で全員に解かせると，式の力が伝わる。'],
  ['28〜33分', 'ミッション4（4種類そろえた班は黒板にかく）。'],
  ['33〜46分', 'ミッション5 対戦。早く終わったペアは2回戦，または挑戦（穴のある図形）。'],
  ['46〜50分', '対戦の最高の一手を紹介。ふり返りを1行。「これはピックの定理という」と名前を明かす。'],
];
const t1 = () => {
  const best = bestBy3x3();
  return `
<div class="box"><b>ねらい</b>：面積を分割・「囲んでひく」で求める（小学校の復習）→ 表にして<b>2つの量を1つずつ動かして</b>きまりを見つけ，文字式 S＝I＋B/2−1 で表す → 式を使って面積を求める・作る。<br>
<b>準備</b>：このプリント（1・2ページは1人1枚の両面），定規，鉛筆，さいころ（ペアに1個）。3ページ目（対戦ボード，2回戦ぶん）はペアに1枚。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1・2の答え</h2>
<table class="t"><tr><th style="width:30mm">図形</th>${M1.map(m => `<th>${m[0]}</th>`).join('')}</tr>
<tr><th>ふちの点 B</th>${M1.map(m => `<td>${stat(m[1]).B}</td>`).join('')}</tr>
<tr><th>中の点 I</th>${M1.map(m => `<td>${stat(m[1]).I}</td>`).join('')}</tr>
<tr><th>面積 S</th>${M1.map(m => `<td>${stat(m[1]).S}</td>`).join('')}</tr></table>
<p>① Bが2ふえるとSは<b>1</b>ふえる。「Bの半分」より<b>1</b>小さい（S＝B/2−1）。　② <b>1</b>ふえる。　③ <b>S＝I＋B/2−1</b>（B÷2＋I−1でもよい）<br>
④ キ：${stat(M1[6][1]).I}＋${stat(M1[6][1]).B}/2−1＝${stat(M1[6][1]).S}，ク：${stat(M1[7][1]).I}＋${stat(M1[7][1]).B}/2−1＝${stat(M1[7][1]).S}，例：${ex.I}＋${ex.B}/2−1＝${ex.S}　（すべて ○）</p>
<h2>ミッション3の答え</h2>
<p>B＝<b>${obake.B}</b>，I＝<b>${obake.I}</b>　→　S＝${obake.I}＋${obake.B}/2−1＝<b>${obake.S}</b>（●○で数えた図を下に示す）</p>
<div class="row" style="align-items:center">${board(10, 5, 7, [OBAKE], { marks: true })}
<div class="col"><h3>つまずきと声かけ</h3><ul class="small">
<li>ふちの点を数え落とす（線の<b>途中</b>の点を忘れる）→「線を指でなぞりながら，通る点に印をつけよう」</li>
<li>かどの点を2回数える →「1周してもとの点に戻ったら終わり」</li>
<li>面積が出せない →「外側を長方形で囲んで，いらない三角形を切り取ろう」</li>
<li>式が出ない →「I＝0の図だけ見よう。次に，Bが同じ図だけ比べよう」</li>
<li>B/2 が半分の数（1.5 など）になってよい。B が奇数なら面積は◯.5。</li></ul></div></div>
<h2>盛り上げ方</h2>
<ul class="small"><li>ミッション3の前に，分割で解こうとする生徒と，式で解く生徒の「早解き勝負」をする。</li>
<li>中の点は1こで1点，ふちの点は1こで0.5点。B はさいころで決まるので，<b>中の点をできるだけ多く囲む</b>のがコツ。これに自分で気づけるかが勝負。</li>
<li>盤のすみから詰めて描くと，たくさん置ける。「場所取り」も勝負になる。</li></ul>`;
};

const t2 = () => {
  const best = bestBy3x3();
  const h1 = holeStat(HOLE1), h2 = holeStat(HOLE2);
  return `
<h2>ミッション4の答え（例。ほかの形でもよい）</h2>
<div class="row" style="justify-content:space-between">${FOUR.map((P, i) => { const s = stat(P); return cell3(`中の点 ${s.I}こ`, board(4, 4, 7, [P], { marks: true }) + `<div class="small">B＝${s.B}，S＝${s.I}＋${s.B}/2−1＝${s.S}</div>`); }).join('')}</div>
<p class="small">面積4になるのは I＋B/2＝5 のとき。I＝4 だと B＝2 となり図形にならないので，<b>中の点は 0〜3こ</b>の4種類。</p>
<h2>ミッション5：3×3マスの中でできる，Bごとの最高得点（全部調べた値）</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2mm">${[3, 4, 5, 6, 7, 8].map(B => { const P = best[B].P; const s = stat(P); return cell3(`目 ${B - 2} → B＝${B}　最高 S＝${s.S}`, board(3, 3, 8.5, [P], { marks: true }) + `<div class="small">I＝${s.I}</div>`); }).join('')}</div>
<p class="small">生徒がこれより高い得点を出したら，B の数え落としか，はみ出し。B が奇数の目は得点が「.5」になる。</p>
<h2>挑戦①（穴のある図形）の答え</h2>
<table class="t"><tr><th></th><th>B</th><th>I</th><th>I＋B/2−1</th><th>本当の面積</th></tr>
<tr><th>穴1こ</th><td>${h1.B}</td><td>${h1.I}</td><td>${h1.pick}</td><td>${h1.S}</td></tr>
<tr><th>穴2こ</th><td>${h2.B}</td><td>${h2.I}</td><td>${h2.pick}</td><td>${h2.S}</td></tr></table>
<p>穴が1こふえるごとに，面積は式より <b>1 大きい</b>：<b>S＝I＋B/2−1＋（穴の数）</b></p>
<h2>挑戦②の答え：なぜ成り立つ？（長方形なら文字で確かめられる）</h2>
<div class="box small">たて1・よこ a の長方形：B＝2a＋2，I＝0 → I＋B/2−1＝a（面積は a）○<br>
<b>たて2・よこ a の長方形：B＝2a＋4，I＝a−1</b> → (a−1)＋(a＋2)−1＝2a（面積は 2a）○<br>
中3なら，たて b・よこ a：B＝2(a＋b)，I＝(a−1)(b−1) → (a−1)(b−1)＋(a＋b)−1＝ab ○</div>
<p class="small">この式は<b>ピックの定理</b>とよばれる（オーストリアの数学者ピックが1899年に発表）。点を線で結んだ多角形で，線が交わらず穴がなければ，どんな形でも成り立つ。</p>`;
};

module.exports = {
  id: 'zukei1', no: 13,
  title: 'ピックの定理を見つけろ',
  kind: '図形', grade: '中1〜', prep: '定規・鉛筆・さいころ',
  lead: '点の方眼で面積ハンター：点を数えるだけで面積がわかる秘密をさがせ',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei1: ' + m); };
    const all = [...M1.map(m => m[1]), EXAMPLE, OBAKE, ...FOUR];
    all.forEach((P, k) => { need(isSimple(P), `図形${k}が単純でない`); const s = stat(P); need(Math.abs(s.I + s.B / 2 - 1 - s.S) < 1e-9, `ピックが合わない${k}`); });
    const want = [[3, 0], [4, 0], [6, 0], [8, 0], [4, 1], [4, 2], [8, 1], [12, 7]];
    M1.forEach(([n, P], i) => { const s = stat(P); need(s.B === want[i][0] && s.I === want[i][1], `${n} B,I=${s.B},${s.I}`); need(P.every(p => p[0] >= 0 && p[0] <= 5 && p[1] >= 0 && p[1] <= 4), n + 'はみ出し'); });
    need(ex.B === 8 && ex.I === 6 && ex.S === 9 && 4 * 3 - 3 === ex.S, '例');
    need(OBAKE.every(p => p[0] >= 0 && p[0] <= 10 && p[1] >= 0 && p[1] <= 5), 'お化けはみ出し');
    FOUR.forEach((P, i) => { const s = stat(P); need(s.S === 4 && s.I === i && P.every(p => p[0] >= 0 && p[0] <= 4 && p[1] >= 0 && p[1] <= 4), `面積4(${i}): S=${s.S} I=${s.I}`); });
    for (const H of [HOLE1, HOLE2]) {
      const hs = [H.o, ...H.h]; hs.forEach(P => need(isSimple(P), '穴の図形'));
      H.h.forEach(a => { need(a.every(p => insideStrict(p, H.o)), '穴が外にふれる'); });
      const s = holeStat(H); need(s.S === s.pick + H.h.length, '穴の式');
    }
    need(!HOLE2.h[0].some(p => onBoundary(p, HOLE2.h[1]) || insideStrict(p, HOLE2.h[1])) && !HOLE2.h[1].some(p => onBoundary(p, HOLE2.h[0])), '穴どうしが重なる');
    for (let a = 1; a <= 9; a++) { const s = stat([[0, 0], [a, 0], [a, 2], [0, 2]]); need(s.B === 2 * a + 4 && s.I === a - 1 && s.S === 2 * a, '挑戦②'); }
    const best = bestBy3x3();
    for (let B = 3; B <= 8; B++) { need(best[B], `B=${B}が作れない`); const s = stat(best[B].P); need(isSimple(best[B].P) && s.B === B && s.S === best[B].S && s.I + s.B / 2 - 1 === s.S, '最大図形' + B); }
  },
};
