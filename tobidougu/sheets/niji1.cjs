const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly } = L;

/* ===== データ（本文・答え・verify はすべてここから作る） =====
 * 水は y＝ax²（a<0）。下の a はすべて |a|＝k/分母 の k>0 で扱う。深さ d＝−y とすると d＝k x²。
 * gate：x の所で深さ d1〜d2 を通る（端もOK）。cup：深さ d の水うけに x1〜x2 で落ちる（端もOK）。
 * wall：x の所に，深さ top より下をふさぐ かべ（ふれても失敗） */
const DEPTH = 12;
const LV = [
  { name: 'まずは1つ', gates: [{ x: 4, d1: 4, d2: 4 }], floor: 9 },
  { name: 'ゲートと水うけ', gates: [{ x: 2, d1: 1, d2: 3 }], cups: [{ d: 8, x1: 4, x2: 6 }] },
  { name: 'かべをこえろ', walls: [{ x: 6, top: 5 }], cups: [{ d: 12, x1: 8, x2: 12 }], bad: [1, 4] },
  { name: '左右に2本', left: true, gates: [{ x: 2, d1: 2, d2: 3 }, { x: -4, d1: 6, d2: 8 }] },
];
const STAR = { name: '3つのゲート', gates: [{ x: 2, d1: 1, d2: 2 }, { x: 4, d1: 3, d2: 6 }, { x: 6, d1: 8, d2: 12 }] };
/* 風船わり：x，深さ d〜d+1，点 */
const BAL = [[7, 6, 2], [4, 2, 1], [9, 10, 3], [6, 2, 1], [9, 6, 2], [6, 8, 1], [2, 11, 3], [11, 6, 3], [3, 5, 2]];
const TURNS = 5;

/* ===== 計算（分数は [分子, 分母]） ===== */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const fr = (n, d) => { const g = gcd(Math.abs(n), Math.abs(d)) || 1; return [n / g, d / g]; };
const lt = (p, q) => p[0] * q[1] < q[0] * p[1];
const le = (p, q) => p[0] * q[1] <= q[0] * p[1];
const fs_ = p => p[1] === 1 ? `${p[0]}` : `${p[0]}/${p[1]}`;
const A = k => `−${fs_(k)}`;          // a の表示（負）
/* k の範囲 [lo, hi]。hiOpen はかべで「ちょうど」がダメなとき */
function range(lv) {
  let lo = [0, 1], hi = [1000, 1], hiOpen = false;
  const low = v => { if (lt(lo, v)) lo = v; };
  const up = (v, open = false) => { if (lt(v, hi) || (!lt(hi, v) && open)) { hi = v; hiOpen = open; } };
  for (const g of lv.gates || []) { low(fr(g.d1, g.x * g.x)); up(fr(g.d2, g.x * g.x)); }
  for (const c of lv.cups || []) { low(fr(c.d, c.x2 * c.x2)); up(fr(c.d, c.x1 * c.x1)); }
  for (const w of lv.walls || []) up(fr(w.top, w.x * w.x), true);
  return { lo, hi, hiOpen };
}
/* 1つの k で実際に水を流して判定（範囲の計算の確かめ用） */
function flows(lv, k) {
  const d = x => k * x * x, e = 1e-9;
  return (lv.gates || []).every(g => d(g.x) >= g.d1 - e && d(g.x) <= g.d2 + e)
    && (lv.cups || []).every(c => { const x = Math.sqrt(c.d / k); return x >= c.x1 - e && x <= c.x2 + e; })
    && (lv.walls || []).every(w => d(w.x) < w.top - e);
}
LV.forEach(l => { l.r = range(l); });
STAR.r = range(STAR);
/* 生徒が選びそうな「かんたんな a」 */
const SIMPLE = []; for (let q = 1; q <= 24; q++) for (let p = 1; p <= 2 * q; p++) if (gcd(p, q) === 1) SIMPLE.push([p, q]);
const examples = lv => SIMPLE.filter(k => flows(lv, k[0] / k[1])).slice(0, 2);
/* 風船 */
const balK = b => [fr(b[1], b[0] * b[0]), fr(b[1] + 1, b[0] * b[0])];
const pops = k => BAL.map((b, i) => i).filter(i => le(balK(BAL[i])[0], k) && le(k, balK(BAL[i])[1]));
/* 出た目 p,q で選べる点 (x, 深さ) */
const choices = (p, q) => { const o = []; for (const [x, y] of [[p, q], [q, p]]) for (const m of [1, 2]) if (!o.some(c => c[0] === x && c[1] === m * y)) o.push([x, m * y]); return o; };
const diceStats = () => {
  let h1 = 0, h2 = 0;
  for (let p = 1; p <= 6; p++) for (let q = 1; q <= 6; q++) {
    const best = Math.max(...choices(p, q).map(([x, d]) => pops(fr(d, x * x)).length));
    if (best >= 1) h1++; if (best >= 2) h2++;
  }
  return { h1: h1 / 36, h2: h2 / 36 };
};
/* a を自由に選べるとき，いちばん多く割れる数と範囲 */
const maxPop = (() => {
  const ends = BAL.flatMap(balK);
  let top = 0, k0 = null;
  for (const k of ends) { const n = pops(k).length; if (n > top) { top = n; k0 = k; } }
  const set = pops(k0);
  let lo = [0, 1], hi = [1000, 1];
  for (const i of set) { const [a, b] = balK(BAL[i]); if (lt(lo, a)) lo = a; if (lt(b, hi)) hi = b; }
  return { top, set, lo, hi };
})();

/* ===== 図 ===== */
const halo = 'stroke="#fff" stroke-width="1" paint-order="stroke"';
/* 方眼。x は xl〜xr，深さは 0〜dep。items で仕掛け，curves は k の配列 */
function field(lv, { c = 7, xl = 0, xr = 12, dep = DEPTH, curves = [], bal = null, fs = 2.6, names = false } = {}) {
  const pl = 6.5, pr = 3.5, pt = 5.5, pb = 3, W = (xr - xl) * c + pl + pr, H = dep * c + pt + pb;
  const X = x => pl + (x - xl) * c, Y = d => pt + d * c;
  let b = '';
  for (let x = xl; x <= xr; x++) b += line(X(x), Y(0), X(x), Y(dep), 'stroke="#bbb" stroke-width="0.2"');
  for (let d = 0; d <= dep; d++) b += line(X(xl), Y(d), X(xr), Y(d), 'stroke="#bbb" stroke-width="0.2"');
  b += line(X(xl), Y(0), X(xr) + 2, Y(0), 'stroke-width="0.5"') + line(X(0), Y(0) - 2, X(0), Y(dep), 'stroke-width="0.5"');
  for (let x = xl; x <= xr; x++) if (x !== 0) b += text(X(x), Y(0) - 2.3, x < 0 ? `−${-x}` : x, fs);
  for (let d = 1; d <= dep; d++) b += text(X(0) - 1, Y(d), `−${d}`, fs, `text-anchor="end" ${halo}`);
  b += text(X(0) - 2, Y(0) - 2.3, 'O', fs) + text(X(xr) + 2.4, Y(0) + 2.4, 'x', 3.2, 'font-style="italic"') + text(X(0) + 2.3, Y(dep) - 1.4, 'y', 3.2, `font-style="italic" ${halo}`);
  for (const w of lv.walls || []) b += rect(X(w.x) - 1.3, Y(w.top), 2.6, Y(dep) - Y(w.top), 'fill="#000" stroke="none"') + text(X(w.x) + 5, Y(dep - 1.5), 'かべ', 3.2, `font-weight="bold" ${halo}`);
  for (const g of lv.gates || []) {
    if (g.d1 === g.d2) b += circle(X(g.x), Y(g.d1), 1.9, 'stroke-width="0.8"') + circle(X(g.x), Y(g.d1), 0.6, 'fill="#000"');
    else b += line(X(g.x), Y(g.d1), X(g.x), Y(g.d2), 'stroke-width="1.3" stroke="#888"') + [g.d1, g.d2].map(d => line(X(g.x) - 2, Y(d), X(g.x) + 2, Y(d), 'stroke-width="0.9"')).join('');
  }
  for (const cp of lv.cups || []) b += `<path d="M ${L.f(X(cp.x1))} ${L.f(Y(cp.d) - 2.6)} V ${L.f(Y(cp.d))} H ${L.f(X(cp.x2))} V ${L.f(Y(cp.d) - 2.6)}" fill="none" stroke="#000" stroke-width="1.1"/>` + text((X(cp.x1) + X(cp.x2)) / 2, Y(cp.d) - 2.6, '水うけ', 2.9, halo);
  if (bal) bal.forEach((q, i) => {
    const [x, d, p] = q;
    b += line(X(x), Y(d), X(x), Y(d + 1), 'stroke-width="1.6"') + [d, d + 1].map(v => line(X(x) - 1.5, Y(v), X(x) + 1.5, Y(v), 'stroke-width="0.6"')).join('');
    b += circle(X(x) + 3.6, Y(d + 0.5), 2.7, 'fill="#fff" stroke-width="0.4"') + text(X(x) + 3.6, Y(d + 0.5), p, 3.2, 'font-weight="bold"');
    if (names) b += text(X(x) - 3, Y(d + 0.5), 'アイウエオカキクケ'[i], 2.8, halo);
  });
  for (const k of curves) {
    const v = k[0] / k[1], xm = Math.sqrt(dep / v), pts = [];
    const a = lv.left ? Math.max(xl, -xm) : 0, z = Math.min(xr, xm);
    for (let i = 0; i <= 80; i++) { const x = a + (z - a) * i / 80; pts.push([X(x), Y(v * x * x)]); }
    b += poly(pts, 'stroke-width="0.7"', false);
  }
  b += circle(X(0), Y(0), 1.3, 'fill="#000"');
  return svg(W, H, b);
}
function exampleFig() {
  const c = 5, pl = 6, pt = 4, W = 4 * c + pl + 6, H = 5 * c + pt + 2, X = x => pl + x * c, Y = d => pt + d * c;
  let b = '';
  for (let x = 0; x <= 4; x++) b += line(X(x), Y(0), X(x), Y(5), 'stroke="#bbb" stroke-width="0.2"');
  for (let d = 0; d <= 5; d++) b += line(X(0), Y(d), X(4), Y(d), 'stroke="#bbb" stroke-width="0.2"') + (d ? text(X(0) - 1, Y(d), `−${d}`, 2.4, 'text-anchor="end"') : '');
  for (let x = 0; x <= 4; x++) b += text(X(x), Y(0) - 2, x, 2.4);
  const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40 * Math.sqrt(10); pts.push([X(x), Y(0.5 * x * x)]); }
  b += poly(pts, 'stroke-width="0.6"', false);
  for (const x of [1, 2, 3]) b += circle(X(x), Y(0.5 * x * x), 0.8, 'fill="#000"');
  return svg(W, H, b);
}

/* ===== 生徒用 ===== */
const cap = i => {
  const l = LV[i];
  const c = [
    `<b>◎のリング</b> (${l.gates && l.gates[0].x}, −${l.gates && l.gates[0].d1}) を通そう。`,
    `<b>ゲート</b>を通して<b>水うけ</b>へ。`,
    `<b>かべ</b>にふれずに<b>水うけ</b>へ。`,
    `同じ a で<b>右と左に同時に</b>出る。両方の<b>ゲート</b>を通せ。`,
  ][i];
  const ans = [
    `a＝（　　　）　y＝−${l.floor} の高さを通るとき x＝（　　）`,
    `成功する a を1つ（　　　）　★全部の範囲（　　≦a≦　　）`,
    `成功する a を2つ（　　　，　　　）<br>a＝${A(LV[2].bad)} だと失敗する理由（　　　　　　　　　　）`,
    `a は<b>ただ1つ</b>：a＝（　　　　）`,
  ][i];
  return `<div class="col" style="flex:none;width:93mm;gap:0.5mm"><div style="border-bottom:0.5mm solid #000"><b>レベル${i + 1}　${l.name}</b></div><div class="small">${c}</div>${field(l, l.left ? { xl: -6, xr: 6 } : {})}<div class="small" style="line-height:1.6">${ans}</div></div>`;
};
const page1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center;gap:3mm"><div class="col small" style="gap:0.3mm;line-height:1.55"><h3 style="margin:0">ルール：噴水の水は y＝ax²（a は負の数）</h3>
<div>原点 O のノズルから水が横に飛び出し，<b>y＝ax²</b> の曲線をえがいて落ちる。<b>a を決めるのは君</b>。</div>
<div>x＝1，2，3，… の y を計算して点を打ち，なめらかな線でむすぶ。右の図は a＝−1/2。</div>
<div><b>ゲート</b>（｜）は上下の短い線の間（端もOK）を通る。<b>水うけ</b>は両端の間に入れる（端もOK）。<b>かべ</b>はふれると失敗。</div></div>
<div>${exampleFig()}</div></div></div>
<div class="row" style="justify-content:space-between;gap:2mm">${cap(0)}${cap(1)}</div>
<div class="row" style="justify-content:space-between;gap:2mm">${cap(2)}${cap(3)}</div>`;

const turnTable = `<table class="t" style="table-layout:fixed;line-height:1.3"><tr><th style="width:11mm">回</th><th style="width:14mm">出た目</th><th style="width:18mm">点(x, y)</th><th>a＝y/x²</th><th>割った風船の点</th></tr>${['自', '相'].map(who => Array.from({ length: TURNS }, (_, i) => `<tr style="height:6.4mm"><td>${who}${i + 1}</td><td></td><td></td><td></td><td></td></tr>`).join('')).join('')}</table>`;
const page2 = `<div style="display:flex;flex-direction:column;gap:1.6mm">
<h2>ミッション5　風船わり噴水バトル（2人・12分）</h2>
<div class="rule small" style="line-height:1.5;padding:1mm 3mm"><ol>
<li>じゃんけんで先攻を決め，交代でさいころを2個ふる。<b>一方を x</b>，<b>もう一方（かその2倍）を深さ</b>にして点 (x, −深さ) を決める。水はその点を通る。</li>
<li>a＝y÷x² を出す。風船の x で y＝ax² を計算し，<b>風船の棒（端もOK）を通っていれば割れる</b>。割った風船に自分の名前を書き，丸の数が点。割れた風船はもう数えない。</li>
<li>1人 ${TURNS} 回ずつ。先に全部割れたら終了。点の多いほうが勝ち（同点は引き分け）。</li></ol></div>
<div class="row" style="gap:2mm">${field({}, { c: 7.4, bal: BAL })}
<div class="col" style="gap:1.5mm">${turnTable}<div class="small">自分の点（　　）点　相手の点（　　）点</div>
<div class="small"><b>★</b> a を自由に選べるなら，1本の水でいちばん多く割れるのは（　　）こ。そのときの a の例（　　　　　）</div></div></div>
<div class="row" style="gap:3mm"><div style="flex:none"><div class="small"><b>★レベル5　${STAR.name}</b>：全部の a の範囲</div>${field(STAR, { c: 6.6, xr: 8 })}<div class="small">（　　　）≦a≦（　　　）</div></div>
<div class="col" style="gap:1.5mm"><h2>水のきまりを言葉で</h2>
<div class="small">① a の絶対値を大きくすると，水は（　　　　　　　　　　）。</div>
<div class="small">② x が2倍，3倍になると，落ちた深さは（　　）倍，（　　）倍。</div>
<div class="small">③ ゲートを通る a を，図をかかずに出す方法</div><div class="write" style="height:20mm"></div>
<div class="small">ふり返り（ひとこと）</div><div class="write" style="height:12mm"></div></div></div></div>`;

/* ===== 先生用 ===== */
const rtext = r => `${A(r.hi)}${r.hiOpen ? '＜' : '≦'}a≦${A(r.lo)}`;
const ansFig = (lv, ks) => field(lv, lv.left ? { c: 4.6, xl: -6, xr: 6, curves: ks, fs: 2 } : { c: 4.6, curves: ks, fs: 2 });
const ansText = [
  `<b>a＝${A(LV[0].r.lo)}</b>（−${LV[0].gates[0].d1}＝a×${LV[0].gates[0].x}²）。y＝−${LV[0].floor} のとき x＝<b>${Math.sqrt(LV[0].floor / LV[0].r.lo[0] * LV[0].r.lo[1])}</b>。`,
  `範囲 <b>${rtext(LV[1].r)}</b>。例 ${examples(LV[1]).map(A).join('，')}。図は端の2本。`,
  `範囲 <b>${rtext(LV[2].r)}</b>。例 <b>${examples(LV[2]).map(A).join('，')}</b>。a＝${A(LV[2].bad)} は x＝${LV[2].walls[0].x} で深さ ${LV[2].bad[0] * LV[2].walls[0].x ** 2 / LV[2].bad[1]} になり，かべ（上は深さ ${LV[2].walls[0].top}）に当たる。`,
  `<b>a＝${A(LV[3].r.lo)}</b> だけ。右は ${A(fr(3, 4))}≦a≦${A(fr(1, 2))}，左は ${A(fr(1, 2))}≦a≦${A(fr(3, 8))}。左は y 軸で折り返すと x＝4 の所と同じ。`,
];
const curvesFor = [[LV[0].r.lo], [LV[1].r.lo, LV[1].r.hi], [examples(LV[2])[0]], [LV[3].r.lo]];
const teacher1 = `
<div class="box small"><b>ねらい</b>：y＝ax² の a と曲線の開き方の関係をつかむ。通る点から a＝y/x² を求める。「ある x での y」を計算して，曲線がゲートを通るかを判定する。a の範囲（不等号）を，端の点を通る場合から考える。y 軸について対称であることを使う。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆，定規，さいころ（ペアに2個）。電卓は使わなくてもできる。</div>
<table class="t" style="line-height:1.35"><tr><th style="width:22mm">時間</th><th>流れ</th></tr>
<tr><td>0〜5分</td><td class="l">ルール説明。a＝−1/2 の点を全員で打つ。</td></tr>
<tr><td>5〜22分</td><td class="l">レベル1〜4。できた班は範囲の式を考える。黒板で2〜3人が a を発表し比べる。</td></tr>
<tr><td>22〜36分</td><td class="l">風船わりバトル。</td></tr>
<tr><td>36〜45分</td><td class="l">★レベル5と「水のきまり」。</td></tr>
<tr><td>45〜50分</td><td class="l">きまり①②を全体で確認し，ふり返り。</td></tr></table>
<h2>レベル1〜4の答え（太い線が水）</h2>
<div class="row" style="justify-content:space-around">${[0, 1].map(i => `<div style="width:90mm"><div class="small"><b>レベル${i + 1}</b>　${ansText[i]}</div>${ansFig(LV[i], curvesFor[i])}</div>`).join('')}</div>
<div class="row" style="justify-content:space-around">${[2, 3].map(i => `<div style="width:90mm"><div class="small"><b>レベル${i + 1}</b>　${ansText[i]}</div>${ansFig(LV[i], curvesFor[i])}</div>`).join('')}</div>`;

const st = diceStats();
const teacher2 = `
<h2>風船わりバトルの資料（風船の名前は先生用だけ）</h2>
<div class="row" style="gap:3mm">${field({}, { c: 5.6, bal: BAL, names: true, curves: [maxPop.lo] })}
<div class="col"><table class="t" style="line-height:1.35"><tr><th>風船</th><th>点</th><th>割れる a の範囲</th></tr>${BAL.map((b, i) => { const [lo, hi] = balK(b); return `<tr><td>${'アイウエオカキクケ'[i]}</td><td>${b[2]}</td><td>${A(hi)} ≦ a ≦ ${A(lo)}</td></tr>`; }).join('')}</table></div></div>
<div class="box small">★いちばん多く割れるのは <b>${maxPop.top}こ</b>（${maxPop.set.map(i => 'アイウエオカキクケ'[i]).join('・')}）。${lt(maxPop.lo, maxPop.hi) ? `${A(maxPop.hi)}≦a≦${A(maxPop.lo)}` : `a＝${A(maxPop.lo)} のときだけ`}。上の図の曲線がその例。<br>
さいころ36通りのうち，うまく選べば1こ以上割れるのは ${Math.round(st.h1 * 36)} 通り，2こ以上は ${Math.round(st.h2 * 36)} 通り（最初の盤の場合）。「一方を x に」「深さを2倍に」の選び方で結果が変わるので，4通りを比べるのが作戦。<br>
<b>★レベル5</b>の答え：<b>${rtext(STAR.r)}</b>（a＝${A(STAR.r.lo)} の端は x＝${STAR.gates[0].x} のゲート，a＝${A(STAR.r.hi)} の端は x＝${STAR.gates[2].x} のゲートで決まる）。</div>
<div class="row" style="gap:3mm"><div style="flex:none">${field(STAR, { c: 4.4, xr: 8, curves: [STAR.r.lo, STAR.r.hi], fs: 2 })}</div>
<div class="col"><div class="box small"><b>水のきまりの答え</b><br>① a の絶対値が大きいほど，すぐ下に落ちる（開きがせまくなる）。<br>② 4倍，9倍（深さは x の2乗に比例する）。<br>③ ゲートの端の点を通るとして a＝y/x² を2つ計算し，その間の a を選ぶ。</div>
<table class="t"><tr><th style="width:42mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">y が下向きで，a の負号を忘れる</td><td class="l">「下がるから y は？」</td></tr>
<tr><td class="l">x² を 2x と計算する</td><td class="l">「3² はいくつ？」と x＝1,2,3 の表を書かせる。</td></tr>
<tr><td class="l">−1/8 と −1/4 のどちらが「大きい」か混乱</td><td class="l">「絶対値が大きい方が急に落ちる」と図で確かめる。</td></tr>
<tr><td class="l">範囲の端を「≦」か「＜」か迷う</td><td class="l">「ちょうど端を通るとき，ゲートはOK？ かべはOK？」</td></tr></table></div></div>
<div class="box small"><b>盛り上げ方</b>：バトルは黒板で1回だけ実演（ふる→x と深さを選ぶ→a→どれが割れる？を全員で当てる）。大きい点の風船が割れたら拍手。早い班は，自分たちで風船を3つ足して遊ぶ。</div>`;

module.exports = {
  id: 'niji1', no: 35, title: '放物線の噴水チャレンジ', kind: '関数', grade: '中3', prep: '鉛筆・定規・さいころ（ペアに2個）',
  lead: 'a を決めて水を飛ばし，ゲートを通して風船を割れ',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    /* 範囲の計算を，a を細かく動かして実際に流した結果と比べる */
    for (const [n, lv] of [...LV.map((l, i) => [i + 1, l]), [5, STAR]]) {
      const { lo, hi, hiOpen } = lv.r;
      if (!examples(lv).length) bad(`レベル${n} 解なし`);
      for (let i = 1; i <= 7200; i++) {
        const k = i / 3600, inR = k >= lo[0] / lo[1] - 1e-9 && (hiOpen ? k < hi[0] / hi[1] - 1e-9 : k <= hi[0] / hi[1] + 1e-9);
        if (flows(lv, k) !== inR) bad(`レベル${n} a=−${k} の判定が合わない`);
      }
      /* 図の中に水うけ・ゲートがある */
      for (const g of lv.gates || []) if (Math.abs(g.x) > 12 || g.d2 > DEPTH) bad('図の外');
    }
    const one = l => l.r.lo[0] === l.r.hi[0] && l.r.lo[1] === l.r.hi[1];
    if (!one(LV[0]) || !one(LV[3])) bad('1と4は答えが1つのはず');
    if (flows(LV[2], LV[2].bad[0] / LV[2].bad[1]) || !flows({ cups: LV[2].cups }, 1 / 8)) bad('レベル3の失敗例');
    if (LV[2].bad[0] / LV[2].bad[1] * LV[2].walls[0].x ** 2 <= LV[2].walls[0].top) bad('失敗例がかべに当たらない');
    if (!Number.isInteger(Math.sqrt(LV[0].floor * LV[0].r.lo[1] / LV[0].r.lo[0]))) bad('レベル1の床の x');
    const st = diceStats();
    if (!(st.h1 > 0.85 && st.h2 > 0.3 && st.h2 < 0.6)) bad(`さいころの当たり方 ${st.h1} ${st.h2}`);
    BAL.forEach(b => { if (b[1] + 1 > DEPTH || b[0] > 12) bad('風船が図の外'); });
    if (maxPop.top < 3) bad('1本で3こ以上割れない');
  },
};
