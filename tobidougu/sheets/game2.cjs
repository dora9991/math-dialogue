/* 確率 no.18：不思議なサイコロ対決（中2） */
const L = require('../lib.cjs');

/* ---------- サイコロの数（本文・図・verify で共通） ---------- */
// 6つの面は，下の3つの数が2面ずつ。ふつうのさいころの目 1・2 → 1番め，3・4 → 2番め，5・6 → 3番め
const DICE = { A: [2, 6, 7], B: [1, 5, 9], C: [3, 4, 8] };
const NAMES = Object.keys(DICE);
const PAIRS = [['A', 'B'], ['B', 'C'], ['C', 'A']];
const TRIALS = 20;                               // ②の1対決の回数
const EX = { A: 3, B: 5 };                       // ルールの例で出た目

/* ---------- 計算 ---------- */
const faces = v => v.flatMap(x => [x, x]);
const sum = a => a.reduce((s, x) => s + x, 0);
const cmp = (X, Y) => { let w = 0, l = 0, t = 0; for (const x of X) for (const y of Y) { if (x > y) w++; else if (x < y) l++; else t++; } return { w, l, t, n: X.length * Y.length }; };
const beats = (X, Y) => { const r = cmp(X, Y); return r.w > r.l; };
const twice = X => X.flatMap(a => X.map(b => a + b));
const counts = a => [...a.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((p, q) => p[0] - q[0]);
const F = Object.fromEntries(NAMES.map(k => [k, faces(DICE[k])]));
const ONE = PAIRS.map(([p, q]) => cmp(F[p], F[q]));
const TWO = Object.fromEntries(PAIRS.map(([p, q]) => [p + q, cmp(twice(DICE[p]), twice(DICE[q]))]));   // 9×9＝81通り
const winnerOver = k => PAIRS.find(([, q]) => q === k)[0];    // k に勝つサイコロ
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const fr = (a, b) => { const g = gcd(a, b); return `${a / g}/${b / g}`; };
/* 二項分布：勝つ確率 p のとき n 回で半分以下しか勝てない確率 */
function notMajority(n, p) { let s = 0, c = 1; for (let k = 0; k <= n; k++) { if (2 * k <= n) s += c * p ** k * (1 - p) ** (n - k); c = c * (n - k) / (k + 1); } return s; }
/* 1〜9の数6つで合計が決まるサイコロを全部 */
function allDice(total) { const out = []; const rec = (f, min, s) => { if (f.length === 6) { if (s === total) out.push([...f]); return; } for (let v = min; v <= 9; v++) { f.push(v); rec(f, v, s + v); f.pop(); } }; rec([], 1, 0); return out; }
const TOTAL = sum(F.A);
const ALL = allDice(TOTAL);
const WIN_A = ALL.filter(d => beats(d, F.A));
const SAMPLE_D = [[3, 3, 3, 7, 7, 7], [1, 3, 3, 7, 8, 8], [3, 3, 3, 3, 9, 9]];
const AVOID = d => NAMES.map(k => { const r = cmp(d, F[k]); return `${k}に ${r.w}勝${r.l}敗${r.t ? r.t + '分' : ''}`; }).join('，');

/* ---------- 図 ---------- */
const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
const pips = (x, y, s, n) => L.rect(x, y, s, s, `rx="${s * 0.18}" fill="#fff" stroke-width="0.45"`) + PIPS[n].map(([i, j]) => L.circle(x + s * (0.24 + 0.26 * i), y + s * (0.24 + 0.26 * j), s * 0.085, 'fill="#000" stroke="none"')).join('');
const idx = eye => Math.floor((eye - 1) / 2);
function exampleFig() {
  const va = DICE.A[idx(EX.A)], vb = DICE.B[idx(EX.B)];
  let g = '';
  [['Aさん', 'A', EX.A, va], ['Bさん', 'B', EX.B, vb]].forEach(([who, k, eye, v], i) => {
    const y = 1 + i * 12.5;
    g += L.text(7, y + 5, who, 3.6, 'font-weight="bold"') + pips(15, y, 10, eye) + L.arrow(28, y + 5, 36, y + 5, 'stroke-width="0.5"');
    g += L.rect(39, y, 13, 10, 'fill="#eee" rx="1.5" stroke-width="0.5"') + L.text(45.5, y + 5, v, 6.5, 'font-weight="bold"');
  });
  g += L.text(58, 11.5, `→ ${va > vb ? 'A' : 'B'}さんの勝ち！`, 4, 'font-weight="bold" text-anchor="start"');
  return L.svg(92, 25, g);
}
/* 展開図（1辺 e mm の立方体）。vals=[向かい合う面の数 3組] */
function net(name, vals) {
  const e = 25, d = 5, o = d + 0.5;
  const sq = [[1, 0], [1, 1], [1, 2], [1, 3], [0, 1], [2, 1]];     // 上, 前, 下, 後, 左, 右
  const val = vals ? [vals[0], vals[1], vals[0], vals[1], vals[2], vals[2]] : [];
  let g = '';
  sq.forEach(([i, j], k) => {
    const x = o + i * e, y = o + j * e, cx = x + e / 2, cy = y + e / 2;
    if (val[k] !== undefined) g += L.text(cx, cy, val[k], 12, 'font-weight="bold"') + (val[k] === 6 || val[k] === 9 ? L.line(cx - 3.5, cy + 6.2, cx + 3.5, cy + 6.2, 'stroke-width="0.8"') : '');
    g += L.text(x + 4, y + 4, name, 3.4);
  });
  const fold = 'stroke-width="0.35" stroke-dasharray="1.6 1.2"', cut = 'stroke-width="0.45"';
  const P = (i, j) => [o + i * e, o + j * e];
  g += L.line(...P(1, 1), ...P(2, 1), fold) + L.line(...P(1, 2), ...P(2, 2), fold) + L.line(...P(1, 3), ...P(2, 3), fold) + L.line(...P(1, 1), ...P(1, 2), fold) + L.line(...P(2, 1), ...P(2, 2), fold);
  // まわりの辺（時計回り）。tab=1 の辺にのりしろ
  const edges = [[1, 0, 2, 0, 1], [2, 0, 2, 1, 0], [2, 1, 3, 1, 1], [3, 1, 3, 2, 1], [3, 2, 2, 2, 1], [2, 2, 2, 3, 0], [2, 3, 2, 4, 0], [2, 4, 1, 4, 0], [1, 4, 1, 3, 0], [1, 3, 1, 2, 0], [1, 2, 0, 2, 1], [0, 2, 0, 1, 1], [0, 1, 1, 1, 1], [1, 1, 1, 0, 0]];
  for (const [a, b, c, dd, tab] of edges) {
    const p = P(a, b), q = P(c, dd);
    if (!tab) { g += L.line(...p, ...q, cut); continue; }
    const ux = (q[0] - p[0]) / e, uy = (q[1] - p[1]) / e, nx = uy, ny = -ux;
    g += L.poly([p, [p[0] + 3.5 * ux + d * nx, p[1] + 3.5 * uy + d * ny], [q[0] - 3.5 * ux + d * nx, q[1] - 3.5 * uy + d * ny], q], `${cut} fill="#e4e4e4"`, false) + L.line(...p, ...q, fold);
  }
  return L.svg(3 * e + 2 * o, 4 * e + 2 * o, g);
}

/* ---------- 紙面の部品 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2.2mm">${body}</div>`;
const blank = w => `<span style="display:inline-block;border-bottom:0.3mm solid #000;width:${w}mm"></span>`;
const readTable = `<table class="t" style="width:104mm;table-layout:fixed"><tr><th style="width:30mm">さいころの目</th>${[1, 3, 5].map(n => `<th style="padding:0.6mm 0"><div style="display:flex;gap:1.5mm;justify-content:center">${[n, n + 1].map(m => L.svg(6.4, 6.4, pips(0.2, 0.2, 6, m))).join('')}</div></th>`).join('')}<th style="width:17mm;line-height:1.2">6面の<br>合計</th></tr>${NAMES.map(k => `<tr style="height:8mm"><th style="font-size:12pt">サイコロ${k}</th>${DICE[k].map(v => `<td style="font-size:15pt;font-weight:bold;padding:0">${v}</td>`).join('')}<td>${sum(F[k])}</td></tr>`).join('')}</table>`;
const trialRow = ([p, q]) => `<tr style="height:9mm"><th style="padding:0">${p} 対 ${q}</th>${Array.from({ length: TRIALS }, () => '<td style="padding:0"></td>').join('')}</tr>`;
const trialTable = `<table class="t" style="table-layout:fixed"><tr><th style="width:18mm">対決</th>${Array.from({ length: TRIALS }, (_, i) => `<th style="padding:0;font-size:8pt">${i + 1}</th>`).join('')}</tr>${PAIRS.map(trialRow).join('')}</table>`;
const sumTable = `<table class="t"><tr><th style="width:24mm">対決</th><th>自分の班の勝ち数</th><th>クラス全体の勝ち数</th><th>クラス全体の相対度数</th></tr>${PAIRS.map(([p, q]) => `<tr style="height:10mm"><th>${p} 対 ${q}</th><td>${p}（　　） ${q}（　　）</td><td>${p}（　　） ${q}（　　）</td><td>${p}の勝ち（　　　　）</td></tr>`).join('')}</table>`;
/* 6×6 の表。mark=true なら○×を入れる */
function grid36(p, q, { cell = 8, mark = false, fs = 9 } = {}) {
  const td = (s, extra = '') => `<td style="padding:0;width:${cell}mm;height:${cell}mm;font-size:${fs}pt;${extra}">${s}</td>`;
  const th = (s) => `<th style="padding:0;width:${cell}mm;height:${cell * 0.85}mm;font-size:${fs + 1}pt">${s}</th>`;
  return `<table class="t" style="width:${cell * 7}mm;table-layout:fixed;margin:0 auto"><tr>${th(`<span style="font-size:${mark ? 6 : 7.5}pt;white-space:nowrap">${p}＼${q}</span>`)}${F[q].map(th).join('')}</tr>${F[p].map(x => `<tr>${th(x)}${F[q].map(y => td(mark ? (x > y ? '○' : '×') : '')).join('')}</tr>`).join('')}</table>`;
}
const addTable = k => `<table class="t" style="width:39mm;table-layout:fixed"><tr style="height:6.5mm"><th style="padding:0">${k}＋${k}</th>${DICE[k].map(v => `<th style="padding:0">${v}</th>`).join('')}</tr>${DICE[k].map(v => `<tr style="height:6.5mm"><th style="padding:0">${v}</th><td></td><td></td><td></td></tr>`).join('')}</table>`;
/* 2回の合計どうしの表（回数つき） */
function weighted(p, q, ans = false) {
  const P = counts(twice(DICE[p])), Q = counts(twice(DICE[q]));
  const h = ans ? 5.2 : 7.2;
  const head = `<tr style="height:${h}mm"><th colspan="2" style="padding:0;white-space:nowrap">${p}＼${q}（合計）</th>${Q.map(([s]) => `<th style="padding:0">${s}</th>`).join('')}</tr><tr style="height:${h}mm"><th colspan="2" style="padding:0;font-size:8.5pt">（出かたの数）</th>${Q.map(([, c]) => `<td style="padding:0">${ans ? c : ''}</td>`).join('')}</tr>`;
  const rows = P.map(([s, c]) => `<tr style="height:${h}mm"><th style="padding:0">${s}</th><td style="padding:0">${ans ? c : ''}</td>${Q.map(([t, d]) => `<td style="padding:0">${ans ? (s > t ? p : s < t ? q : '分') + c * d : ''}</td>`).join('')}</tr>`).join('');
  return `<table class="t" style="table-layout:fixed;width:${ans ? 92 : 104}mm"><colgroup><col style="width:11%"><col style="width:14%">${Q.map(() => '<col style="width:15%">').join('')}</colgroup>${head}${rows}</table>`;
}

/* ---------- 生徒用 ---------- */
const s1 = `
<div class="rule"><h3>ルール　2人で対戦。サイコロ A・B・C の中から，1人が1つずつ<b>ちがうもの</b>を選ぶ。</h3>
<p>● 2人が同時に<b>ふつうのさいころ</b>をふり，出た目を下の表で<b>数に読みかえる</b>。<b>大きいほうが勝ち</b>。（同じ数になることはない）</p>
<div class="center" style="margin:1mm 0">${readTable.replace('<table class="t" style="', '<table class="t" style="margin:0 auto;')}</div>
<div class="row" style="align-items:center;justify-content:center"><p class="small">例：A さんが <b>${EX.A}</b> の目，<br>B さんが <b>${EX.B}</b> の目。</p>${exampleFig()}</div></div>
<h2>ミッション①　予想しよう（3つとも，6面の合計は ${TOTAL}。平均は ${TOTAL / 6}！）</h2>
<p>いちばん強いサイコロは（ A ・ B ・ C ・ どれも同じ ）。　理由：${blank(75)}</p>
<h2>ミッション②　実験！（それぞれ${TRIALS}回。勝ったサイコロの記号を書く）</h2>
${trialTable}
${sumTable}
<p>結果を見て，<b>へんだな</b>と思ったことを書こう。</p>${wr(30)}`;

const s2 = `
<h2>ミッション③　本当はどっちが強い？　36通りを全部調べよう</h2>
<p>表の<b>左はしの数</b>と<b>上の数</b>で勝負する。<b>左はしの数が勝つマスに○</b>，負けるマスに×。</p>
<div class="row" style="gap:3mm">${PAIRS.map(([p, q]) => `<div class="col center" style="gap:0.8mm">${grid36(p, q, { cell: 8 })}<p>${p}が勝つ（　　）通り<br>確率（　　　）</p></div>`).join('')}</div>
<h2>ミッション④　必勝法を見つけた！（相手に先に選ばせる）</h2>
<p>相手が A → 私は（　　）　　相手が B → 私は（　　）　　相手が C → 私は（　　）　　勝つ確率は（　　　）</p>
<p>「いちばん強いサイコロ」について，わかったことを書こう。</p>${wr(12)}
<h2>ミッション⑤　本気：<b>2回ふって合計</b>で勝負すると？（A 対 B）</h2>
<div class="row" style="gap:3mm"><div class="col" style="width:44mm;flex:none;gap:1.5mm">${addTable('A')}${addTable('B')}<p class="small" style="line-height:1.4">同じ合計が何回出るかを数えて，右の表の「出かたの数」に書く。</p></div>
<div class="col" style="gap:1.2mm">${weighted('A', 'B')}<p class="small" style="line-height:1.4">マスには（たての回数）×（横の回数）を書き，勝つ方の A か B を書く（引き分けは「分」）。全部で 9×9＝81通り。</p>
<p>A が勝つ（　　）／81　B が勝つ（　　）／81　→ 強いのは（　　）！</p></div></div>
<h2>ミッション⑥　サイコロ D を作って A に勝て（1〜9，合計 ${TOTAL}。A・B・C と同じはダメ）</h2>
<div class="row" style="gap:4mm"><table class="t" style="width:92mm;table-layout:fixed"><tr style="height:6.5mm"><th style="width:18mm;padding:0">D の面</th>${F.D === undefined ? Array.from({ length: 6 }, () => '<td></td>').join('') : ''}</tr>${DICE.A.map(v => `<tr style="height:6.5mm"><th style="padding:0">A の ${v}</th>${'<td></td>'.repeat(6)}</tr>`).join('')}</table>
<div class="col" style="gap:1mm"><p>D が勝つマスに○。（A は同じ数が2面ずつなので，1マスが2通り分。全部で36通り）</p><p>D が勝つ（　　）通り／負け（　　）通り<br><span class="small">勝つ通りが，負ける通りより多ければ合格！</span></p><p>挑戦：B にも C にも勝てる？（　　　　　）</p></div></div>
<p>ふり返り（ひとこと）：${blank(140)}</p>`;

const s3 = `
<p class="small">時間があれば（または前の日に）切り取って組み立てると，本物の A・B・C ができる。<b>実線は切る，点線は折る，灰色はのりしろ。</b>D は自分の数を書く。6 と 9 は下線で見分ける。</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:6mm 2mm;margin-top:2mm">${NAMES.map(k => net(k, DICE[k])).join('')}${net('D', null)}</div>`;

/* ---------- 先生用 ---------- */
const oneText = PAIRS.map(([p, q], i) => `${p}対${q}：<b>${p} が ${ONE[i].w}通り</b>（確率 ${fr(ONE[i].w, ONE[i].n)}）`).join('　');
const t1 = `
<div class="box"><b>ねらい</b>　起こりうる場合を表で全部数えて確率を求める。実験の相対度数と確率を比べる。「A が B に強く，B が C に強くても，A が C に強いとは限らない」という，直感に反する事実を自分で確かめる。<br><b>準備</b>　ふつうのさいころを1人1個（2人で2個）。3枚目の展開図を使うなら，はさみ・のり。電卓は使わなくてよい。2人組。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜4分</td><td class="l">読みかえ方を説明。「先生は後でいい。好きなサイコロを選んで」と，生徒1人と5回勝負して見せる（先生は勝つ方を選ぶ。理由は言わない。5回では負けることもあるが，それも次の実験のきっかけになる）。</td></tr>
<tr><td>4〜7分</td><td class="l">ミッション①。予想の人数を黒板に書く。</td></tr>
<tr><td>7〜17分</td><td class="l">ミッション②。終わった班から勝ち数を黒板の「正」に足す。クラス全体の相対度数を出す。</td></tr>
<tr><td>17〜27分</td><td class="l">ミッション③。3人なら1人1表。「どのサイコロがいちばん強い？」と聞き，ぐるぐる回ることに気づかせる。</td></tr>
<tr><td>27〜32分</td><td class="l">ミッション④。班どうしで「先に選んでいいよ」対決。</td></tr>
<tr><td>32〜42分</td><td class="l">ミッション⑤。全体で結果を発表すると盛り上がる（強さが逆になる）。むずかしい班は⑥を先に。</td></tr>
<tr><td>42〜47分</td><td class="l">ミッション⑥。「3つ全部に勝つサイコロ」を探させる。</td></tr>
<tr><td>47〜50分</td><td class="l">ふり返り。種明かし（下の「盛り上げ方」）。</td></tr></table>
<h2>答え</h2>
<p><b>②</b>　結果は班によってちがう。下の③の確率に近づく。${TRIALS}回では，強い方が半分より多く勝てない班も約 ${Math.round(notMajority(TRIALS, ONE[0].w / ONE[0].n) * 100)}% ある。クラス全体（例えば300回）なら約 ${Math.round(notMajority(300, ONE[0].w / ONE[0].n) * 100)}% まで下がる。</p>
<p><b>③</b>　${oneText}</p>
<div class="row" style="gap:3mm">${PAIRS.map(([p, q]) => `<div class="col center">${grid36(p, q, { cell: 6.2, mark: true, fs: 8 })}</div>`).join('')}</div>
<p><b>④</b>　相手が A → <b>${winnerOver('A')}</b>，B → <b>${winnerOver('B')}</b>，C → <b>${winnerOver('C')}</b>。どれも確率 <b>${fr(ONE[0].w, 36)}</b>。<br>A は B より強く，B は C より強く，C は A より強い（じゃんけんの形）。だから「いちばん強いサイコロ」はない。</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<div class="row" style="gap:4mm"><div>${weighted('A', 'B', true)}</div><div class="col">
<p><b>⑤</b>　A が勝つ <b>${TWO.AB.w}</b>／81，B が勝つ <b>${TWO.AB.l}</b>／81，引き分け ${TWO.AB.t}／81。<br>→ <b>2回の合計では B が強い！</b></p>
<p>ほかの対決も逆になる。<br>B対C：B ${TWO.BC.w}，C ${TWO.BC.l}（分 ${TWO.BC.t}）→ <b>C が強い</b><br>C対A：C ${TWO.CA.w}，A ${TWO.CA.l}（分 ${TWO.CA.t}）→ <b>A が強い</b></p></div></div>
<p><b>⑥</b>　A に勝つ D は，C と同じものもふくめて ${WIN_A.length}種類ある（数の順番のちがいは同じとみる）。例：${SAMPLE_D.map(d => `<br>　{${d.join(',')}} … ${AVOID(d)}`).join('')}<br><b>A・B・C の3つ全部に勝ち越す D は作れない。</b>理由：A・B・C の面を全部集めると，1〜9 が2つずつ。D の面の数が x のとき，この18面との「勝ちの数−負けの数」は 2×(x−1)−2×(9−x)＝4x−20。6面の合計が ${TOTAL} なら，全部たして 4×${TOTAL}−20×6＝0。3つ全部に勝ち越せば0より大きくなるはずなので，できない。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>「合計が同じだから引き分けのはず」 → 「勝ち負けは<b>差の大きさ</b>を数える？ 何回勝つかを数える？」</li>
<li>数を読みかえ忘れて目のまま比べる → 「さいころの目は，番号札。表で数にかえてから」。</li>
<li>③で 3×3＝9通りにする → それでもよい（1マスが4通り分）。「なぜ4通り分？」と聞く。</li>
<li>⑤で回数をたしてしまう → 「A の合計が8になる出かたは2通り，B の合計が6になる出かたは2通り。組み合わせは何通り？（2×2）」</li>
</ul>
<h2>盛り上げ方</h2>
<ul>
<li>後半でもう一度「先生と勝負」。ルールを「2回の合計」に変え，生徒に「さっきと同じ必勝の選び方」をさせると負け越しやすい（確率の差は小さいので回数を多く）。</li>
<li>種明かし：A・B・C の数は，<b>魔方陣</b>（たて・横・ななめの和が15）のたての列。<table class="t" style="width:30mm;display:inline-table;vertical-align:middle;margin-left:3mm"><tr><td>4</td><td>9</td><td>2</td></tr><tr><td>3</td><td>5</td><td>7</td></tr><tr><td>8</td><td>1</td><td>6</td></tr></table></li>
<li>4つでじゃんけんになる有名な組もある：{4,4,4,4,0,0}，{3,3,3,3,3,3}，{6,6,2,2,2,2}，{5,5,5,1,1,1}。となり（最後は最初）に，どれも確率 2/3 で勝つ。早い班への追加問題に。</li>
</ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(NAMES.every(k => sum(F[k]) === 30 && F[k].length === 6), '合計30');
  assert(new Set(NAMES.flatMap(k => DICE[k])).size === 9, '数の重なり（同点がないこと）');
  assert(DICE.A[idx(EX.A)] === 6 && DICE.B[idx(EX.B)] === 9, 'ルールの例');
  PAIRS.forEach(([p, q], i) => {
    assert(ONE[i].w === 20 && ONE[i].l === 16 && ONE[i].t === 0, '1回勝負は 20/36 ' + p + q);
    const r = TWO[p + q]; assert(r.n === 81 && r.l > r.w, '2回の合計で逆転 ' + p + q);
    // 36×36 通りを直接数えても同じ結果
    const d = cmp(twice(F[p]), twice(F[q])); assert(d.n === 1296 && d.w === r.w * 16 && d.l === r.l * 16, '1296通りと一致');
  });
  // 重みつきの表の合計
  const P = counts(twice(DICE.A)), Q = counts(twice(DICE.B));
  let w = 0; for (const [s, c] of P) for (const [t, d] of Q) if (s > t) w += c * d; assert(w === TWO.AB.w && sum(P.map(x => x[1])) === 9 && P.length === 6 && Q.length === 5, '⑤の表');
  assert(ALL.every(d => !NAMES.every(k => beats(d, F[k]))), '3つ全部に勝つDはない');
  const U = NAMES.flatMap(k => F[k]); for (let x = 1; x <= 9; x++) { const r = cmp([x], U); assert(r.w - r.l === 4 * x - 20, '理由の式'); }
  assert(SAMPLE_D.every(d => d.length === 6 && sum(d) === 30 && beats(d, F.A) && !NAMES.some(k => F[k].join() === d.join())), '⑥の例');
  // 魔方陣
  const M = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  assert(M.every(r => sum(r) === 15) && [0, 1, 2].every(j => sum(M.map(r => r[j])) === 15) && M[0][0] + M[1][1] + M[2][2] === 15 && M[0][2] + M[1][1] + M[2][0] === 15, '魔方陣');
  for (const k of NAMES) assert([0, 1, 2].some(j => M.map(r => r[j]).sort().join() === DICE[k].join()), '列と一致 ' + k);
  const E = [[4, 4, 4, 4, 0, 0], [3, 3, 3, 3, 3, 3], [6, 6, 2, 2, 2, 2], [5, 5, 5, 1, 1, 1]];
  E.forEach((d, i) => { const r = cmp(d, E[(i + 1) % 4]); assert(r.w === 24 && r.n === 36, '4すくみ'); });
}

module.exports = {
  id: 'game2', no: 18, title: '不思議なサイコロ対決', kind: '確率', grade: '中2', prep: 'さいころ・鉛筆（はさみ・のりは任意）',
  lead: 'AはBに勝つ，BはCに勝つ，ではCは？ 後出しで勝てる',
  student: [page(s1), page(s2), page(s3)], teacher: [page(t1), page(t2)], verify,
};
