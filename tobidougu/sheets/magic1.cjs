/* 数あてマジック研究所（文字式）。手順はここのデータ1つから，台本・箱の図・答え・検算を作る。 */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, arrow } = L;

/* ───── 手順 ───── */
const STEP = {
  add: [v => `${v}をたす`, (s, v) => s + v],
  sub: [v => `${v}をひく`, (s, v) => s - v],
  mul: [v => `${v}倍する`, (s, v) => s * v],
  div: [v => `${v}でわる`, (s, v) => s / v],
  subx: [() => 'はじめの数をひく', (s, v, x) => s - x],
};
const run = (steps, x) => steps.reduce((acc, [op, v]) => [...acc, STEP[op][1](acc[acc.length - 1], v, x)], [x]);
const word = ([op, v]) => STEP[op][0](v);
/* 手順を「a x ＋ b」の形にする */
const linear = steps => { const at = x => run(steps, x), p = at(0), q = at(1); return p.map((b, i) => [q[i] - b, b]); };
const expr = ([a, b]) => { const ax = a === 0 ? '' : a === 1 ? 'x' : `${a}x`; return !ax ? String(b) : b === 0 ? ax : `${ax}${b > 0 ? '＋' : '－'}${Math.abs(b)}`; };

const EX = [['add', 4], ['subx']]; /* ルールの例 */
const TA = [['mul', 3], ['add', 12], ['div', 3], ['subx']];
const TB = [['add', 5], ['mul', 2], ['sub', 4], ['div', 2]];
const lastA = run(TA, 0).pop(), shiftB = run(TB, 0).pop();
/* C：誕生日 */
const CM = 4, CA = 9, CK = 25;
const birthday = (m, d) => (m * CM + CA) * CK + d;
const OFF = CA * CK;
/* D・E：2けたの数 */
const swap = n => (n % 10) * 10 + Math.floor(n / 10);
const diffTrick = n => Math.abs(n - swap(n));
const sumTrick = n => n + swap(n);
/* カレンダー：1日が start 列目（日曜が0），days 日ある月 */
const calendar = (start, days) => { const g = []; for (let d = 1; d <= days; d++) { const k = start + d - 1; (g[Math.floor(k / 7)] = g[Math.floor(k / 7)] || Array(7).fill(0))[k % 7] = d; } return g; };
const blocks = (g, n) => { const out = []; for (let r = 0; r + n <= g.length; r++) for (let c = 0; c + n <= 7; c++) { const b = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) b.push(g[r + i][c + j]); if (b.every(v => v)) out.push(b); } return out; };
const CAL = calendar(3, 31); /* 水曜はじまり，31日 */
/* 先生のとっておき：3けた */
const rev3 = n => (n % 10) * 100 + (Math.floor(n / 10) % 10) * 10 + Math.floor(n / 100);
const magic1089 = n => { const d = Math.abs(n - rev3(n)); return d + rev3(d); };
/* 発明の見本 */
const INV1 = [['add', 7], ['mul', 4], ['sub', 8], ['div', 4], ['subx']];
const INV2 = [['mul', 6], ['add', 9], ['div', 3], ['sub', 3]];

/* ───── 図 ───── */
/* 流れ図：例の数 x で，箱をつないで見せる */
function flowFig(steps, x) {
  const v = run(steps, x), W = 98, bw = 14, gap = 26, y = 8;
  let s = '';
  v.forEach((n, i) => {
    const cx = 9 + i * (bw + gap);
    s += rect(cx - bw / 2, y, bw, 11, `rx="2" fill="${i === v.length - 1 ? '#ddd' : '#fff'}" stroke-width="0.5"`) + text(cx, y + 5.5, n, 6, 'font-weight="bold"');
    if (i < steps.length) s += arrow(cx + bw / 2 + 1, y + 5.5, cx + bw / 2 + gap - 1, y + 5.5) + text(cx + bw / 2 + gap / 2, y + 1.8, ['＋4', 'はじめの数をひく'][i], i ? 2.6 : 3.4);
  });
  s += text(9, y - 4, '客の数', 3) + text(9 + 2 * (bw + gap), y - 4, '答え', 3);
  s += text(W / 2, y + 17, 'マジシャン「答えは 4 ですね！」', 4, 'font-weight="bold"');
  return svg(W, 30, s);
}
/* 箱（はじめの数）と玉（1）の図 */
function tiles([a, b], w = 56, h = 9) {
  let s = '', x = 2;
  for (let i = 0; i < a; i++) { s += rect(x, 1.5, 6, 6, 'fill="#ccc"') + text(x + 3, 4.5, 'x', 3.4, 'font-style="italic"'); x += 7.5; }
  if (b) { x += a ? 1.5 : 0; for (let i = 0; i < b; i++) { s += circle(x + 1.3 + Math.floor(i / 2) * 3.1, i % 2 ? 6.6 : 2.6, 1.3, 'fill="#000" stroke="none"'); } }
  return svg(w, h, s).replace('<svg ', '<svg style="margin:0" ');
}
const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;

/* ───── 生徒用 ───── */
const tryTable = heads => `<table class="t" style="font-size:8.8pt;line-height:1.35"><tr>${heads.map(h => `<th>${h}</th>`).join('')}<th style="width:11mm">成功</th></tr>${[1, 2].map(() => `<tr>${'<td style="height:6mm"></td>'.repeat(heads.length + 1)}</tr>`).join('')}</table>`;
const trick = (name, steps, say, heads, hs = 30, hm = 19) => `<div class="box" style="flex:1;padding:1.5mm 2mm;display:flex;flex-direction:column;gap:1.2mm">
<div style="font-weight:bold;font-size:10.5pt;border-bottom:0.3mm solid #000">${name}</div>
<ol style="font-size:9.4pt;line-height:1.5;padding-left:4.5mm;min-height:${hs}mm">${steps.map(s => `<li>${s}</li>`).join('')}</ol>
<div style="font-size:9.2pt;line-height:1.45;background:#eee;padding:1mm 1.5mm;border-radius:1mm;min-height:${hm}mm">🎩 ${say}</div>${tryTable(heads)}</div>`;
const think = steps => ['好きな数を1つ思いうかべる', ...steps.map(word)];

const tileRow = (i, ans) => { const e = linear(TA)[i], show = ans || i < 2; return `<tr><td class="l">${think(TA)[i]}</td><td>${ans ? run(TA, 7)[i] : ''}</td><td class="l" style="height:8.6mm">${show ? tiles(e) : ''}</td><td>${show ? expr(e).replace('x', '<i>x</i>') : ''}</td></tr>`; };
const tileTable = ans => `<table class="t" style="font-size:9.4pt;line-height:1.35"><tr><th style="width:52mm">手順</th><th style="width:28mm">客の数が7なら</th><th style="width:62mm">箱と玉の図</th><th>文字の式</th></tr>${linear(TA).map((e, i) => tileRow(i, ans)).join('')}</table>`;

const p1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center">
<div class="col" style="gap:0.5mm;font-size:9.8pt">
<h3 style="margin:0">ルール（30秒）　客の数を知らずに当てる！</h3>
<p>● 2人組。<b>マジシャン</b>🎩と<b>客</b>を交代で。</p>
<p>● 客は数を決め，<b>かくれて</b>計算する。</p>
<p>● 台本どおりに命令し，最後に当てる。</p>
<p>● はずれたら2人で計算を見直す。</p></div>
<div style="flex:none">${flowFig(EX, 7)}</div></div></div>
<h2>ミッション1　マジックをやってみよう（相手をびっくりさせよう）</h2>
<div class="row" style="gap:2mm;align-items:stretch">
${trick('A　いつも同じ', think(TA), '何も聞かずに<br><b>「答えは ' + lastA + ' ですね！」</b>', ['客の数', '答え'])}
${trick('B　心を読む', [...think(TB), '答えを言ってもらう'], `答えから <b>${shiftB} をひいて</b><br>「はじめの数は ○ ですね！」`, ['客の答え', '当てた数'])}
${trick('C　誕生日を当てる', ['生まれた月を思いうかべる', `${CM}倍して，${CA}をたす`, `その数を${CK}倍する`, '生まれた日をたす', '答えを言ってもらう'], `答えから <b>${OFF} をひく</b>。下2けたが日，その上が月。<span class="small">（好きな月日でもよい）</span>`, ['客の答え', '月日'])}
</div>
<h2>ミッション2　タネを見やぶれ！　文字の式で研究する</h2>
<p><b>マジックA</b>：はじめの数を箱 <i>x</i>，1を玉 ● にして，つづきをかこう。</p>
${tileTable(false)}
<p>最後に，箱は ${blanks(14)} 個。だから，客の数に関係なく，答えは ${blanks(14)}。</p>
<p><b>マジックB</b>：はじめの数を <i>x</i> とすると，答えは　((<i>x</i>＋5)×2－4)÷2 ＝ ${blanks(30)}</p>
<p>だから，答えから ${blanks(12)} をひくと，はじめの数になる。</p>
<p><b>マジックC</b>：月を <i>m</i>，日を <i>d</i> とする。(${CM}<i>m</i>＋${CA})×${CK}＋<i>d</i> ＝ ${blanks(20)} <i>m</i> ＋ ${blanks(20)} ＋ <i>d</i></p>
<p>${OFF}をひくと ${blanks(26)}。月が百の位から上に出てくるわけは？　${blanks(48)}</p>`;

const calTable = (hl = []) => `<table class="t" style="font-size:9.5pt;line-height:1.3;width:70mm"><tr>${'日月火水木金土'.split('').map(d => `<th style="width:10mm">${d}</th>`).join('')}</tr>${CAL.map(w => `<tr>${w.map(v => `<td style="height:5.8mm;padding:0;${hl.includes(v) ? 'background:#ccc;font-weight:bold' : ''}">${v || ''}</td>`).join('')}</tr>`).join('')}</table>`;
const sq3 = (vals, cw = 17, ch = 9) => `<table class="t" style="width:${cw * 3}mm;font-size:9.5pt">${[0, 1, 2].map(r => `<tr>${[0, 1, 2].map(c => `<td style="width:${cw}mm;height:${ch}mm">${vals[r * 3 + c]}</td>`).join('')}</tr>`).join('')}</table>`;

const flowBlank = `<div style="display:flex;align-items:center;justify-content:space-between;font-size:9.5pt">
<div class="box center" style="width:24mm;padding:1mm;height:13.5mm;line-height:1.3">はじめの数<br><i style="font-size:14pt">x</i></div>
${[1, 2, 3, 4].map(k => `<span>→</span><div class="box center" style="width:30mm;padding:1mm;height:13.5mm;line-height:1.4">命令${k}<br><span class="small">　　　　</span></div>`).join('')}
<span>→</span><div class="box center" style="width:17mm;padding:1mm;height:13.5mm;line-height:1.3">答え</div></div>`;

const p2 = `
<h2>ミッション3　2けたのマジック（むずかしいが，かっこいい）</h2>
<div class="row" style="gap:2mm;align-items:stretch">
${trick('D　一の位だけで当てる', ['十の位と一の位が<b>ちがう</b>2けたの数を書く（例 83）', '数字を入れかえた数を書く（38。05は5のこと）', '大きいほうから小さいほうをひく', '<b>答えの一の位だけ</b>を言う'], '<b>9 から一の位をひくと十の位</b>。「答えは ○○ ですね！」<span class="small">（十の位が0なら「9」）</span>', ['一の位', '当てた答え'], 20, 12)}
${trick('E　数字の合計を当てる', ['2けたの数を書く', '十の位と一の位を入れかえた数を書く', '2つの数をたす', '答えを言ってもらう'], '答えを <b>11 でわる</b>。<br>「2つの数字をたすと ○ ですね！」', ['客の答え', '数字の和'], 20, 12)}
</div>
<div class="box" style="line-height:1.9;padding:1mm 3mm"><b>タネあかし</b>　はじめの数は 10<i>a</i>＋<i>b</i>（十の位が <i>a</i>，一の位が <i>b</i>）。入れかえた数は ${blanks(24)}<br>
D（<i>a</i>＞<i>b</i>）：(10<i>a</i>＋<i>b</i>)－(10<i>b</i>＋<i>a</i>) ＝ ${blanks(20)} ＝ ${blanks(8)}×(<i>a</i>－<i>b</i>)　だから答えは ${blanks(8)} の倍数。<br>
　　答えになる数を全部書くと ${blanks(62)}。一の位と十の位の和は ${blanks(8)}。<br>
E：(10<i>a</i>＋<i>b</i>)＋(10<i>b</i>＋<i>a</i>) ＝ ${blanks(28)} ＝ ${blanks(8)}×(<i>a</i>＋<i>b</i>)</div>
<h2>ミッション4　カレンダーのマジック</h2>
<div class="row" style="align-items:center;gap:4mm"><div style="flex:none">${calTable()}</div>
<div class="col" style="font-size:9.6pt;gap:1mm"><p>客は，自分の紙で<b>見せずに</b>たて3×よこ3の9日（空きなし）を囲み，<b>和</b>を言う。</p>
<p>🎩 和を <b>9 でわると</b>，まん中の日！　9日全部を言おう。</p>
<p>タネ：まん中の日を <i>n</i> として，まわりを式で書こう。</p>
<div class="row" style="align-items:center">${sq3(['', '', '', '', '<i>n</i>', '', '', '', ''], 15, 6.8)}<div class="col"><p>9つの和は ${blanks(18)}</p></div></div>
<p class="small">挑戦：2×2の4日の和なら？　左上を <i>n</i> として考える。<br>当て方は ${blanks(60)}</p></div></div>
<h2>ミッション5　きみだけのマジックを発明しよう</h2>
<p class="small">命令は「たす・ひく・何倍・わる・はじめの数をひく」。めざすのは「いつも同じ答え」か「答えから客の数がすぐわかる」。</p>
${flowBlank}
<p>文字の式で確かめる：答え ＝ ${blanks(80)}</p>
<p>🎩 当てるときのせりふ：${blanks(96)}</p>
<div class="row"><div class="col"><table class="t" style="font-size:9pt;line-height:1.3"><tr><th>試した客</th><th>客の数</th><th>答え</th><th>当たった？</th><th>びっくり度（★1〜3）</th></tr>${[1, 2, 3].map(() => `<tr>${'<td style="height:6mm"></td>'.repeat(5)}</tr>`).join('')}</table></div></div>
<div class="box">ふり返り：文字を使うと，${blanks(120)}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜5分', 'まず先生がマジシャンになる（配る前に，クラス全員を客にしてA→「答えは4！」）。そのあと配布。'],
  ['5〜15分', 'ミッション1。A→B→Cの順に，交代で1回ずつ以上。「どうして当たる？」と言わせたままにする。'],
  ['15〜26分', 'ミッション2。Aは箱と玉の図（中1でもわかる）。B・Cは文字の式。'],
  ['26〜34分', 'ミッション3。2けたの数 10a＋b は黒板で 83＝10×8＋3 を確認してから。'],
  ['34〜39分', 'ミッション4。9日の和を，まん中 n で表す。'],
  ['39〜48分', 'ミッション5。作る → 式で確かめる → 班の外の人に試す。'],
  ['48〜50分', '先生のとっておき（下の1089）→ ふり返り。'],
];
const t1 = `
<div class="box"><b>ねらい</b>：「どんな数でも成り立つ」ことを文字の式で説明する。同類項をまとめる・分配法則・2けたの整数 10a＋b・カレンダーの数の関係を使う。文字を使うと，マジックを<b>作る</b>こともできると知る。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆，電卓（誕生日のマジック用。なくてもよい）。ミッション1・2は中1，3は中2の内容（中1でやるときは10a＋bを具体的な数でいっしょに確認する）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>12をたしてから「3でわる」のに，x だけをわる →「箱も玉も，<b>全部</b>を3つに分けよう」（図の3倍を3等分）</li>
<li>(x＋5)×2 を x＋10 とする →「x＋5 が<b>2つ分</b>。箱はいくつ？」</li>
<li>83を a＋b や ab と書く →「83 の8は，80のこと。10×8＋3」</li>
<li>Dで答えが9のとき →「9は 09。一の位は9，十の位は 9－9＝0」</li>
<li>発明で x が消えない →「最後の式で x はいくつ残っている？　何を何回ひけば0？」「わる数は，式の数が全部わり切れる数を選ぶ」</li></ul>
<h2>盛り上げ方：先生のとっておき「予言の1089」</h2>
<div class="box small" style="line-height:1.7">授業の前に紙に<b>1089</b>と書いて封筒に入れ，黒板にはっておく。代表の生徒に ① 百の位と一の位が<b>2以上ちがう</b>3けたの数を書かせる → ② 数字の順を逆にした数を作り，大きいほうから小さいほうをひく → ③ その答えの順を逆にした数をたす。最後に封筒を開ける。<br>
例：<b>752</b> → 752－257＝495 → 495＋594＝<b>1089</b>。　タネ：百の位 a，一の位 c とすると②の答えは 99×(a－c)（十の位は消える）。99×2～99×9 は 198，297，…，891 で，逆にしてたすとどれも1089。</div>
<ul class="small"><li>マジシャン役は立ってせりふを大げさに言わせる。客役は最後に拍手。</li>
<li>早い班には「答えがはじめの数の2倍になるマジック」「3回命令して，いつも自分の出席番号になるマジック」を出題する。</li></ul>`;

const t2 = () => {
  const inv = (steps, x) => `「${think(steps).slice(1).join(' → ')}」　式：${expr(linear(steps).pop())}（例：${x} → ${run(steps, x).pop()}）`;
  const n = 15;
  return `
<h2>ミッション1の例（A：客の数7 → ${run(TA, 7).join(' → ')}）</h2>
<p class="small">B：客の数6 → ${run(TB, 6).join(' → ')}，${shiftB}をひいて6。　C：8月15日 → ${birthday(8, 15)}，${OFF}をひいて ${birthday(8, 15) - OFF} → 8月15日。<br>
D：83 → 38 → ${diffTrick(83)}（一の位5 → 十の位 9－5＝4）。　E：47 → 74 → ${sumTrick(47)}，11でわって ${sumTrick(47) / 11}（4＋7）。</p>
<h2>ミッション2の答え</h2>
${tileTable(true)}
<p class="small">最後に箱は<b>0</b>個。答えはいつも <b>${lastA}</b>。<br>
B：((x＋5)×2－4)÷2＝(2x＋6)÷2＝<b>x＋${shiftB}</b>。だから <b>${shiftB}</b> をひくと x。<br>
C：(${CM}m＋${CA})×${CK}＋d＝<b>${CM * CK}</b>m＋<b>${OFF}</b>＋d。${OFF}をひくと <b>${CM * CK}m＋d</b>。d は31以下なので下2けたに，m は100倍されて百の位から上に出る。</p>
<h2>ミッション3の答え</h2>
<p class="small">入れかえた数は <b>10b＋a</b>。D：差＝9a－9b＝<b>9</b>(a－b)。9の倍数は 9（09），18，27，36，45，54，63，72，81。十の位と一の位の和はいつも<b>9</b>。（大きいほうから引くので，a と b の大小はどちらでもよい。）<br>E：和＝11a＋11b＝<b>11</b>(a＋b)。</p>
<h2>ミッション4の答え（まん中 n）</h2>
<div class="row" style="align-items:center">${sq3(['n－8', 'n－7', 'n－6', 'n－1', 'n', 'n＋1', 'n＋6', 'n＋7', 'n＋8'], 14, 7)}<div class="col small"><p>和は <b>9n</b>（±1，±6，±7，±8 が打ち消し合う）。例：まん中が${n}なら和は${9 * n}。<br>2×2：n，n＋1，n＋7，n＋8 → 和は <b>4n＋16</b>。当て方は「<b>16をひいて4でわる</b>」と左上の日。</p></div></div>
<h2>ミッション5の例</h2>
<p class="small">① いつも同じ：${inv(INV1, 10)}<br>② 心を読む：${inv(INV2, 10)} → 答えを2でわると，はじめの数。<br>
式に直して x の係数が0なら「いつも同じ」，0でなければ「答えから x を逆算できる」。生徒の作品は，式で確かめてから客に試させる。</p>`;
};

module.exports = {
  id: 'magic1', no: 27,
  title: '数あてマジック研究所',
  kind: '文字式', grade: '中1〜中2', prep: '鉛筆（電卓があれば）',
  lead: '客の数を知らないのに当たる！　文字の式でタネを見やぶり，自分のマジックを発明',
  student: [p1, p2],
  get teacher() { return [t1, t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('magic1: ' + m); };
    for (let x = -500; x <= 500; x++) {
      need(run(EX, x).pop() === 4, '例');
      need(run(TA, x).pop() === lastA && run(TA, x).every(Number.isInteger), 'A');
      need(run(TB, x).pop() === x + shiftB && run(TB, x).every(Number.isInteger), 'B');
      need(run(INV1, x).pop() === 5 && run(INV1, x).every(Number.isInteger), '発明1');
      need(run(INV2, x).pop() === 2 * x && run(INV2, x).every(Number.isInteger), '発明2');
      linear(TA).forEach(([a, b], i) => need(run(TA, x)[i] === a * x + b, 'Aの式'));
    }
    need(lastA === 4 && shiftB === 3, 'A・Bの数が説明と合わない');
    need(linear(TA).every(([a, b]) => a >= 0 && b >= 0 && a <= 3 && b <= 12), '箱と玉でかける');
    for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) { const r = birthday(m, d) - OFF; need(Math.floor(r / 100) === m && r % 100 === d, 'C ' + m + '/' + d); }
    for (let n = 10; n <= 99; n++) {
      const a = Math.floor(n / 10), b = n % 10;
      need(sumTrick(n) === 11 * (a + b) && sumTrick(n) / 11 === a + b, 'E ' + n);
      if (a === b) continue;
      const d = diffTrick(n), u = d % 10;
      need(d === 9 * Math.abs(a - b) && (9 - u) * 10 + u === d, 'D ' + n);
    }
    for (let start = 0; start < 7; start++) for (let days = 28; days <= 31; days++) {
      const g = calendar(start, days), b3 = blocks(g, 3), b2 = blocks(g, 2);
      need(b3.length > 0 && b3.every(b => b.reduce((s, v) => s + v, 0) === 9 * b[4]), 'カレンダー3×3');
      need(b2.every(b => b.reduce((s, v) => s + v, 0) === 4 * b[0] + 16), 'カレンダー2×2');
    }
    for (let n = 100; n <= 999; n++) if (Math.abs(Math.floor(n / 100) - n % 10) >= 2) need(magic1089(n) === 1089, '1089 ' + n);
    need(magic1089(752) === 1089 && Math.abs(752 - rev3(752)) === 495, '1089の例');
  },
};
