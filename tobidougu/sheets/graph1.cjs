/* データ no.46：グラフのウソを見破れ（中1〜中2）。データは全部つくり話。 */
const L = require('../lib.cjs');

/* ---------- データ（本文・図・答え・verify で共通） ---------- */
const BOOK = { labels: ['去年', '今年'], v: [410, 430], base: 400, step: 10 };
const BASES = [0, 300, 400, 405, 409];                                   // 始まりの目もりを変える表
const APPLE = { v: [20, 40], side: [2, 4], unit: 10 };                   // 箱の数，絵の1辺（マス），正直な絵の1こ分
const VOTE = [['カレー', 12, '#999'], ['ラーメン', 8, '#fff'], ['あげパン', 14, '#ddd'], ['その他', 6, '#666']];  // 手前から順
const PIE = { rx: 32, ry: 17, d: 9, start: 36 };                        // ななめの円グラフ（始まりの角度，度）
const SALES = [520, 480, 500, 430, 380, 300, 340, 390, 330, 300, 280, 250]; // 1〜12月の冊数
const SHOWN = [6, 7, 8];
const POP = [[2000, 8000], [2010, 7000], [2020, 6000], [2021, 5900], [2022, 5800]];
const CLASS = [['1組', 128], ['2組', 120]];

const total = VOTE.reduce((s, v) => s + v[1], 0);
const pct = v => v[1] * 100 / total;
const look = (a, b, base) => (a - base) / (b - base);                    // 見た目の倍率（大÷小）
const r2 = x => +x.toFixed(2);
/* ななめの円グラフ：見えている面積（上の面＋手前の側面） */
function slices() {
  let t = PIE.start; return VOTE.map(v => { const s = { v, a: t, b: t + pct(v) * 3.6 }; t = s.b; return s; });
}
const frontParts = (a, b) => [0, 360].map(k => [Math.max(a, k), Math.min(b, k + 180)]).filter(([x, y]) => y > x);
function visible(s) {
  const top = pct(s.v) / 100 * Math.PI * PIE.rx * PIE.ry;
  const side = frontParts(s.a, s.b).reduce((q, [x, y]) => q + PIE.d * PIE.rx * (Math.cos(x * L.R) - Math.cos(y * L.R)), 0);
  return top + side;
}

/* ---------- 図：人をまどわすグラフ ---------- */
const title = (W, s) => L.rect(1, 1, W - 2, 9, 'fill="#000" rx="1.5"') + L.text(W / 2, 5.5, s, 4.2, 'fill="#fff" font-weight="bold"');
function bookBad() {
  const W = 82, H = 57, x0 = 15, y0 = 49, c = 8.5; let g = title(W, '図書室の利用が ばく発！！');
  for (let j = 0; j <= 4; j++) g += L.line(x0, y0 - j * c, W - 3, y0 - j * c, `stroke="${j ? '#999' : '#000'}"`) + L.text(x0 - 1.5, y0 - j * c, BOOK.base + j * BOOK.step, 3, 'text-anchor="end"');
  BOOK.v.forEach((v, i) => { const h = (v - BOOK.base) / BOOK.step * c, x = x0 + 10 + i * 30; g += L.rect(x, y0 - h, 17, h, 'fill="#888"') + L.text(x + 8.5, y0 + 3.5, BOOK.labels[i], 3.4) + L.text(x + 8.5, y0 - h - 2.8, v + '冊', 3.4, 'font-weight="bold"'); });
  return L.svg(W, H, g);
}
function apple(x, y, s) {   // s×s mm の四角にぴったり入る りんご
  const P = (a, b) => `${L.f(x + a * s)} ${L.f(y + b * s)}`;
  return `<path d="M ${P(0.5, 0.22)} C ${P(0.72, 0.02)} ${P(1.03, 0.2)} ${P(1, 0.55)} C ${P(0.98, 0.8)} ${P(0.8, 1.04)} ${P(0.62, 0.98)} C ${P(0.55, 0.95)} ${P(0.45, 0.95)} ${P(0.38, 0.98)} C ${P(0.2, 1.04)} ${P(0.02, 0.8)} ${P(0, 0.55)} C ${P(-0.03, 0.2)} ${P(0.28, 0.02)} ${P(0.5, 0.22)} Z" fill="#bbb" stroke="#000" stroke-width="0.5"/>` +
    `<path d="M ${P(0.5, 0.22)} Q ${P(0.5, 0.06)} ${P(0.6, 0)}" fill="none" stroke="#000" stroke-width="0.8"/>`;
}
function appleBad() {
  const W = 82, H = 48, c = 7, y0 = 41; let g = title(W, '収かく量が ぐんとアップ！');
  for (let i = 0; i <= 10; i++) g += L.line(6 + i * c, y0 - 4 * c, 6 + i * c, y0, 'stroke="#ccc" stroke-width="0.2"');
  for (let j = 0; j <= 4; j++) g += L.line(6, y0 - j * c, 6 + 10 * c, y0 - j * c, `stroke="${j ? '#ccc' : '#000'}" stroke-width="${j ? 0.2 : 0.4}"`);
  [1, 5].forEach((col, i) => { const s = APPLE.side[i] * c, x = 6 + col * c; g += apple(x, y0 - s, s) + L.text(x + s / 2, y0 + 4, `${['去年', '今年'][i]} ${APPLE.v[i]}箱`, 3.4, 'font-weight="bold"'); });
  return L.svg(W, H, g);
}
function pie() {
  const W = 82, H = 55, cx = 41, cy = 29, { rx, ry, d } = PIE;
  const at = (t, dy = 0, k = 1) => [cx + k * rx * Math.cos(t * L.R), cy + k * ry * Math.sin(t * L.R) + dy];
  const arc = (a, b, dy = 0) => Array.from({ length: 25 }, (_, i) => at(a + (b - a) * i / 24, dy));
  let g = title(W, 'やっぱりカレーが一番人気！');
  slices().forEach(s => frontParts(s.a, s.b).forEach(([x, y]) => { g += L.poly([...arc(x, y), ...arc(x, y, d).reverse()], `fill="${s.v[2]}" stroke-width="0.4"`); }));
  slices().forEach(s => {
    g += L.poly([[cx, cy], ...arc(s.a, s.b)], `fill="${s.v[2]}" stroke-width="0.4"`);
    const [x, y] = at((s.a + s.b) / 2, 0, 0.6), w = s.v[0].length * 3.3 + 2;
    g += L.rect(x - w / 2, y - 2.6, w, 5.2, 'fill="#fff" stroke="none" rx="1"') + L.text(x, y, s.v[0], 3.3, 'font-weight="bold"');
  });
  return L.svg(W, H, g);
}
function lineChart({ head, xs, ys, lo, hi, step, fmt = v => v }) {
  const W = 82, H = 53, x0 = 15, y0 = 45, h = 29, X = i => x0 + 7 + i * (W - x0 - 14) / (xs.length - 1), Y = v => y0 - (v - lo) / (hi - lo) * h;
  let g = title(W, head);
  for (let v = lo; v <= hi; v += step) g += L.line(x0, Y(v), W - 3, Y(v), `stroke="${v === lo ? '#000' : '#bbb'}" stroke-width="${v === lo ? 0.4 : 0.2}"`) + L.text(x0 - 1.5, Y(v), v, 2.9, 'text-anchor="end"');
  g += L.poly(ys.map((v, i) => [X(i), Y(v)]), 'stroke-width="0.9"', false);
  ys.forEach((v, i) => { g += L.circle(X(i), Y(v), 1.1, 'fill="#000"') + L.text(X(i), y0 + 3.6, xs[i], 3) + L.text(X(i) + (i ? 0 : 3), Y(v) - 3.4, fmt(v), 2.8); });
  return L.svg(W, H, g);
}
const salesBad = () => lineChart({ head: '人気 急上しょう中！', xs: SHOWN.map(m => m + '月'), ys: SHOWN.map(m => SALES[m - 1]), lo: 280, hi: 400, step: 40 });
const popBad = () => lineChart({ head: '対策成功！ 減り方がゆるやかに', xs: POP.map(p => p[0] + '年'), ys: POP.map(p => p[1]), lo: 0, hi: 8000, step: 2000 });

/* ---------- 図：正直にかき直す方眼（生徒は空，先生用は答え入り） ---------- */
function frame(cols, rows, c, { xl = [], yl, unitY, unitX = '', ans = () => '' }) {
  const x0 = 13, y0 = 7 + rows * c, W = x0 + cols * c + 7, H = y0 + 7;
  const X = i => x0 + i * c, Y = j => y0 - j * c; let g = '';
  for (let i = 0; i <= cols; i++) g += L.line(X(i), Y(0), X(i), Y(rows), `stroke="${i ? '#999' : '#000'}" stroke-width="${i ? 0.2 : 0.5}"`);
  for (let j = 0; j <= rows; j++) { g += L.line(X(0), Y(j), X(cols), Y(j), `stroke="${j ? '#999' : '#000'}" stroke-width="${j ? 0.2 : 0.5}"`); const s = yl(j); if (s !== '') g += L.text(x0 - 1.3, Y(j), s, 2.8, 'text-anchor="end"'); }
  xl.forEach(([i, s]) => { g += L.text(X(i), y0 + 3.5, s, 2.8); });
  g += L.text(x0, 3, unitY, 2.8) + L.text(W - 4, y0 + 3.5, unitX, 2.8);
  return L.svg(W, H, g + ans(X, Y));
}
const bookFrame = ans => frame(8, 10, 7, {
  unitY: '（冊）', yl: j => j * 50, xl: [[2.5, BOOK.labels[0]], [5.5, BOOK.labels[1]]],
  ans: ans ? (X, Y) => BOOK.v.map((v, i) => L.rect(X(1.5 + 3 * i), Y(v / 50), 14, Y(0) - Y(v / 50), 'fill="#888"') + L.text(X(2.5 + 3 * i), Y(v / 50) - 3, v, 3.2)).join('') : undefined,
});
const salesFrame = (ans, c = 7) => frame(12, 6, c, {
  unitY: '（冊）', unitX: '月', yl: j => j * 100, xl: SALES.map((_, i) => [i + 0.5, i + 1]),
  ans: ans ? (X, Y) => L.poly(SALES.map((v, i) => [X(i + 0.5), Y(v / 100)]), 'stroke-width="0.8"', false) + SALES.map((v, i) => L.circle(X(i + 0.5), Y(v / 100), 0.9, 'fill="#000"')).join('') : undefined,
});
const popFrame = (ans, c = 7) => frame(11, 8, c, {
  unitY: '（人）', unitX: '年', yl: j => j * 1000, xl: [0, 5, 10].map(i => [i, 2000 + 2 * i]),
  ans: ans ? (X, Y) => L.poly(POP.map(([y, p]) => [X((y - 2000) / 2), Y(p / 1000)]), 'stroke-width="0.8"', false) + POP.map(([y, p]) => L.circle(X((y - 2000) / 2), Y(p / 1000), 0.9, 'fill="#000"')).join('') : undefined,
});
function band(ans) {
  const W = 120, H = 20, x0 = 10, y = 2; let g = L.rect(x0, y, 100, 10, 'stroke-width="0.5"'), t = 0;
  for (let p = 0; p <= 100; p += 5) g += L.line(x0 + p, y + 10, x0 + p, y + 10 + (p % 10 ? 1.2 : 2.2)) + (p % 10 ? '' : L.text(x0 + p, y + 15, p, 2.6));
  g += L.text(x0 + 106, y + 15, '％', 2.8);
  if (ans) [...VOTE].sort((a, b) => (a[0] === 'その他') - (b[0] === 'その他') || b[1] - a[1]).forEach(v => { const w = pct(v); g += L.rect(x0 + t, y, w, 10, `fill="${v[2] === '#666' ? '#999' : '#fff'}"`) + L.text(x0 + t + w / 2, y + 3, v[0], 2.6) + L.text(x0 + t + w / 2, y + 7, w + '％', 2.8, 'font-weight="bold"'); t += w; });
  return L.svg(W, H, g);
}

/* ---------- 生徒用 ---------- */
const F = (n = 4) => `（${'　'.repeat(n)}）`;
const head = (n, t, st) => `<h2>事件${n}　${t}　<span style="font-size:9.5pt">${st}</span></h2>`;
const trick = `<b>手口</b>の記号${F(3)}`;
const pair = (l, r) => `<div class="row" style="gap:3mm;align-items:center"><div>${l}</div><div style="flex:1">${r}</div></div>`;
const honest = s => `<p class="small center"><b>正直なグラフにかき直そう</b>${s}</p>`;
const baseTable = `<table class="t"><tr><th style="width:46mm">たて軸の始まりの目もり</th>${BASES.map(b => `<td><b>${b}</b></td>`).join('')}</tr><tr style="height:8mm"><th>今年の棒は去年の何倍に見える？</th>${BASES.map(() => '<td></td>').join('')}</tr></table>`;
const s1 = `
<div class="rule"><h3>ルール　班は「グラフ調査隊」。人をまどわすグラフの手口を見破れ！</h3>
<p>グラフの<b>数は正しい</b>のに，<b>見た目</b>でかんちがいさせる手口がある。事件ごとに　<b>①手口の記号（1点）　②数で証こ（2点）　③正直なグラフにかき直す（2点）</b>。合計点がいちばん高い班の勝ち（同点なら，どちらも勝ち）。この紙の町・学校・数は<b>全部つくり話</b>。</p>
<p class="box small" style="margin-top:0.5mm;padding:0.8mm 2mm"><b>手口の一覧</b>　ア たての目もりが0から始まらない　　イ 絵の大きさで大げさに見せる　　ウ ななめの立体にする<br>エ つごうのいい期間だけ切り取る　　オ 横の間かくがバラバラ　　カ 単位がちがうものを並べる</p></div>
${head(1, '図書室の利用が ばく発！？', '★')}
${pair(bookBad(), `<p>${trick}</p><p style="margin-top:2mm">棒の高さは，今年が去年の<br>約${F(3)}倍に<b>見える</b>。</p><p style="margin-top:2mm">冊数で計算すると（小数第2位まで）<br>約${F(3)}倍。　式：</p>`)}
<div class="row" style="gap:3mm"><div>${honest('（1マス50冊）')}${bookFrame(false)}</div>
<div class="col"><p><b>★★ 本気の調査</b>　始まりの目もりを変えると，「見た目の倍率」はどうなる？（計算機を使ってよい）</p>${baseTable}
<p>今年が a 冊，去年が b 冊，始まりが k 冊のとき，見た目の倍率を式で表そう。</p><div class="write" style="height:10mm"></div>
<p>始まりを去年の冊数に近づけると？</p><div class="write" style="height:9mm"></div></div></div>
${head(2, 'りんごの収かく量', '★')}
${pair(appleBad(), `<p>${trick}</p><p style="margin-top:1.5mm">今年の絵の<b>面積</b>は，去年の${F(3)}倍。<br>箱の数は，去年の${F(3)}倍。</p><p style="margin-top:2.5mm"><b>正直な絵グラフ</b>（同じ大きさの○を1こ${APPLE.unit}箱にして，ならべてかく）</p><table class="t" style="margin-top:1mm"><tr style="height:9mm"><th style="width:16mm">去年</th><td></td></tr><tr style="height:9mm"><th>今年</th><td></td></tr></table>`)}`;

const voteTable = `<table class="t"><tr><th style="width:24mm">メニュー</th>${VOTE.map(v => `<th>${v[0]}</th>`).join('')}<th>合計</th></tr><tr><th>票</th>${VOTE.map(v => `<td>${v[1]}</td>`).join('')}<td>${total}</td></tr><tr style="height:7mm"><th>割合（％）</th>${VOTE.map(() => '<td></td>').join('')}<td>100</td></tr></table>`;
const s2 = `
${head(3, '給食の人気投票', '★★')}
${pair(pie(), `<p>${trick}</p><p style="margin-top:1.5mm">見た目でいちばん大きいのは${F(5)}<br>票がいちばん多いのは${F(5)}</p><p style="margin-top:1.5mm">そう見える理由：</p><div class="write" style="height:12mm"></div>`)}
${voteTable}
${honest('　帯グラフ（1mm＝1％）に区切って，名前を書く')}
${band(false)}
${head(4, 'あおぞら書店の「ふしぎな冒険」シリーズの売れた冊数', '★★')}
${pair(salesBad(), `<p>${trick}</p><p style="margin-top:2mm">グラフでは，${SHOWN[0]}月から${SHOWN[2]}月に${F(3)}冊ふえた。</p><p style="margin-top:2mm">下の表の1月と12月をくらべると，<br>${F(3)}冊　<b>ふえた・へった</b></p>`)}
<table class="t"><tr><th style="width:14mm">月</th>${SALES.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><th>冊</th>${SALES.map(v => `<td>${v}</td>`).join('')}</tr></table>
${honest('　1月から12月まで，全部の点をとって折れ線にする（たての1マス100冊）')}
${salesFrame(false)}`;

const popTable = `<table class="t"><tr><th style="width:42mm">期間</th>${POP.slice(1).map((p, i) => `<th>${POP[i][0]}→${p[0]}年</th>`).join('')}</tr><tr style="height:8mm"><th>何人へった？</th>${'<td></td>'.repeat(4)}</tr><tr style="height:8mm"><th>何年間？</th>${'<td></td>'.repeat(4)}</tr><tr style="height:8mm"><th>1年あたり何人へった？</th>${'<td></td>'.repeat(4)}</tr></table>`;
const s3 = `
${head(5, '星見町の人口', '★★★')}
${pair(popBad(), `<p>${trick}</p><p style="margin-top:2mm">「減り方がゆるやかになった」は<br><b>本当・うそ</b></p><p style="margin-top:2mm">どうしてそう見える？</p><div class="write" style="height:12mm"></div>`)}
${popTable}
${honest('　横の1マスを2年にして，折れ線にする（2021年はマスのまん中）')}
${popFrame(false)}
<h2>最後の勝負　ウソのない「大げさグラフ」を作れ</h2>
<p>読んだ本の数は　<b>${CLASS.map(c => `${c[0]} ${c[1]}冊`).join('，')}</b>。<b>${CLASS[0][0]}の圧勝に見える</b>グラフをかこう。数と目もりは正しく書く。うその言葉は禁止。</p>
<div class="row" style="gap:3mm"><div>${frame(8, 7, 7, { unitY: '（冊）', yl: () => '' })}</div>
<div class="col"><p>見出し「　　　　　　　　　　　　　」</p><p>となりの班とこうかん。2分で相手が<b>手口</b>と<b>本当は約何倍か</b>を言えたら相手に2点，言えなければ作った班に2点。</p><p>相手の手口${F(3)}　本当は約${F(3)}倍</p>
<p>ふり返り（グラフを見るとき，これから気をつけること）：</p><div class="write" style="height:10mm"></div></div></div>`;

/* ---------- 先生用 ---------- */
const lookRow = `<table class="t"><tr><th style="width:34mm">始まりの目もり k</th>${BASES.map(b => `<td>${b}</td>`).join('')}</tr><tr><th>見た目の倍率</th>${BASES.map(b => `<td>${(b === 0 || b === 300) ? '約' : ''}${r2(look(BOOK.v[1], BOOK.v[0], b))}倍</td>`).join('')}</tr></table>`;
const dif = POP.slice(1).map((p, i) => [POP[i][1] - p[1], p[0] - POP[i][0]]);
const small = s => `<div style="zoom:0.62">${s}</div>`;
const vis = slices().map(visible), iC = VOTE.findIndex(v => v[0] === 'カレー'), iA = VOTE.findIndex(v => v[0] === 'あげパン');
const t1 = `
<div class="box"><b>ねらい</b>　グラフの<b>見た目</b>と<b>数</b>をくらべる目を育てる。使う数学は，割合・倍，相対度数，面積の比，1年あたりの変化（変化の割合），文字式。<br><b>準備</b>　生徒用（3ページ），定規，鉛筆。計算機があると事件1の★★が速い。黒板に班の点数表。データ・町・店はすべて架空。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:18mm">時間</th><th>すること</th><th style="width:62mm">先生の声</th></tr>
<tr><td>0〜4分</td><td class="l">ルール。事件1のグラフだけ見せて第一印象を聞く。</td><td class="l">「何倍ふえたように見える？」</td></tr>
<tr><td>4〜13分</td><td class="l">事件1（★★は早い班）。</td><td class="l">「目もりのいちばん下を読もう」</td></tr>
<tr><td>13〜18分</td><td class="l">事件2。</td><td class="l">「マスを何こ分使っている？」</td></tr>
<tr><td>18〜27分</td><td class="l">事件3。割合を出して帯グラフ。</td><td class="l">「カレーにだけ，何がくっついている？」</td></tr>
<tr><td>27〜35分</td><td class="l">事件4。点を分担して打ってよい。</td><td class="l">「ほかの月はどこへ行った？」</td></tr>
<tr><td>35〜42分</td><td class="l">事件5。</td><td class="l">「横の1こ分は，どれも同じ長さの年？」</td></tr>
<tr><td>42〜50分</td><td class="l">大げさグラフを作ってこうかん。点の集計・ふり返り。</td><td class="l">「数は変えずに，印象だけ変える」</td></tr></table>
<p class="small">時間が足りないときは，事件1の★★か事件4のかき直しを省く（打つのは1・3・5・8・12月だけ，でもよい）。</p>
<h2>答え（事件1・2）</h2>
<p><b>事件1　手口ア</b>。見た目は<b>${look(BOOK.v[1], BOOK.v[0], BOOK.base)}倍</b>，本当は ${BOOK.v[1]}÷${BOOK.v[0]}＝<b>約${r2(BOOK.v[1] / BOOK.v[0])}倍</b>（${BOOK.v[1] - BOOK.v[0]}冊ふえただけ）。</p>
<div class="row" style="align-items:center"><div>${small(bookFrame(true))}</div><div class="col">${lookRow}<p>見た目の倍率＝<b>(a－k)÷(b－k)</b>。k を b に近づけると，分母が0に近づき，倍率はいくらでも大きくできる。</p></div></div>
<p><b>事件2　手口イ</b>。絵はたてもよこも2倍なので，面積は <b>${(APPLE.side[1] / APPLE.side[0]) ** 2}倍</b>。箱の数は <b>${APPLE.v[1] / APPLE.v[0]}倍</b>。正直な絵グラフは，去年 ${'○'.repeat(APPLE.v[0] / APPLE.unit)}，今年 ${'○'.repeat(APPLE.v[1] / APPLE.unit)}。（もし立体の絵なら，体積は8倍に見える。）</p>`;
const t2 = `
<h2>答え（事件3〜5）</h2>
<p><b>事件3　手口ウ</b>。見た目ではカレー，票ではあげパンが一番。割合は ${VOTE.map(v => `${v[0]} ${pct(v)}％`).join('，')}。手前の部分は<b>横の面（厚み）も見える</b>ので大きく見える。この図で見えている面積は，カレーがあげパンの約${(vis[iC] / vis[iA]).toFixed(1)}倍。</p>
${band(true)}
<p><b>事件4　手口エ</b>（たての目もりアも使っている）。${SHOWN[0]}〜${SHOWN[2]}月は ${SALES[SHOWN[2] - 1] - SALES[SHOWN[0] - 1]}冊ふえたが，1月→12月は <b>${SALES[0] - SALES[11]}冊へった</b>。となり合う3か月で，はじめより終わりがふえているのは，ここだけ。</p>
${small(salesFrame(true))}
<p><b>事件5　手口オ</b>。「ゆるやかになった」は<b>うそ</b>。へった人数は ${dif.map(d => d[0]).join('・')}人，年数は ${dif.map(d => d[1]).join('・')}年で，<b>どの期間も1年あたり${dif[0][0] / dif[0][1]}人</b>。横の間かくを年数に合わせると<b>一直線</b>になる（一次関数の形）。</p>
${small(popFrame(true))}`;
const t3 = `
<h2>最後の勝負の例と判定</h2>
<p>${CLASS[0][1]}÷${CLASS[1][1]}＝約${r2(CLASS[0][1] / CLASS[1][1])}倍。例：たての始まりを${CLASS[1][1] - 2}冊にすると，棒の高さは ${look(CLASS[0][1], CLASS[1][1], CLASS[1][1] - 2)}倍に見える。絵の大きさ（イ）や立体（ウ）を組み合わせてもよい。</p>
<p>判定：手口の記号が1つでも合い，倍率が「約1.1倍」と言えれば正解。始まりの目もりは必ず書かせる（書かないグラフは反則で，相手に2点）。</p>
<h2>採点の目安（事件1〜5）</h2>
<ul><li>① 記号：事件1ア，2イ，3ウ，4エ，5オ（事件4は「ア」も言えたらほめる。点は同じ）。カは使わないひっかけ。</li>
<li>② 数の証こ：空らんが全部合えば2点，半分以上で1点。</li>
<li>③ かき直し：軸の始まりと点（区切り）の位置が合えば2点，少しのずれは1点。事件2は○の数で判定。</li></ul>
<h2>つまずきと声かけ</h2>
<ul>
<li>「数が書いてあるから，ウソではない」→「数は正しい。では，パッと見た印象は？」手口は<b>見せ方</b>にあることを確かめる。</li>
<li>事件1の倍率を「430－410」の差で答える →「何倍は，わり算」。</li>
<li>事件2を「たてが2倍だから2倍」と見る → 去年の絵が今年の絵に何こ入るかを，マスで数えさせる。</li>
<li>事件3の割合 →「全体は${total}票。カレーは${total}票のうちの何票？」</li>
<li>事件5で，横に等しくならべてしまう →「2000年と2010年の間は何年？ 2021年と2022年の間は？」</li></ul>
<h2>盛り上げ方</h2>
<ul>
<li>事件ごとに，まず「第一印象」で手を挙げさせてから調べる。だまされた人が多いほど盛り上がる。</li>
<li>大げさグラフは実物投影して，クラスで「一番あやしいで賞」を選ぶ。</li>
<li>おまけの問い：「こんどは<b>差がないように見せる</b>には？」（たての目もりを大きくとり，0から始める。）正直なグラフでも，目もりの取り方で印象は変わる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(look(BOOK.v[1], BOOK.v[0], BOOK.base) === 3 && r2(BOOK.v[1] / BOOK.v[0]) === 1.05, '事件1');
  assert(BASES.map(b => r2(look(BOOK.v[1], BOOK.v[0], b))).join() === '1.05,1.18,3,5,21', '始まりの表');
  assert((APPLE.side[1] / APPLE.side[0]) ** 2 === 4 && APPLE.v[1] / APPLE.v[0] === 2, '事件2');
  assert(total === 40 && VOTE.every(v => Number.isInteger(pct(v))), '事件3の割合');
  assert(slices()[3].b === PIE.start + 360, '円の合計');
  const front = slices()[iC], back = slices()[iA];
  assert(Math.abs((front.a + front.b) / 2 - 90) < 1 && Math.sin((back.a + back.b) / 2 * L.R) < -0.9, 'カレーが手前，あげパンがおく');
  assert(vis[iC] > vis[iA] * 1.3 && VOTE[iC][1] < VOTE[iA][1] && VOTE.every(v => v[1] <= VOTE[iA][1]), '見た目の逆転');
  const rising = []; for (let m = 0; m + 2 < 12; m++) if (SALES[m + 2] > SALES[m]) rising.push(m + 1);
  assert(rising.join() === String(SHOWN[0]) && SALES[11] < SALES[0], '事件4：ふえている3か月はここだけ ' + rising);
  assert(SALES.every(v => v % 10 === 0 && v <= 550) && BOOK.v.every(v => v <= 500), '方眼に入る');
  assert(dif.every(([p, y]) => p / y === 100), '事件5：1年あたり同じ');
  assert(POP.every(([y, p]) => y <= 2022 && p <= 8000), '方眼に入る2');
  assert(look(CLASS[0][1], CLASS[1][1], 118) === 5, '最後の例');
}

module.exports = {
  id: 'graph1', no: 46, title: 'グラフのウソを見破れ', kind: 'データ', grade: '中1〜中2', prep: '定規・鉛筆（計算機）',
  lead: '数は本当なのに，見た目がウソ。手口を見破って正直なグラフに直せ',
  student: [s1, s2, s3], teacher: [t1, t2, t3], verify,
};
