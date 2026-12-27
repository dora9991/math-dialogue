/* 必勝法 no.17：石取りゲームの必勝法（中1〜） */
const L = require('../lib.cjs');

/* ---------- ルールの数値（本文と verify で共通） ---------- */
const BASE = [1, 2, 3];                         // 基本：1〜3個
const ROUNDS = [10, 13, 17];                    // ①の対戦の石の数
const N_TABLE = 16;                             // ②の表の大きさ
const BIG = [50, 100];                          // ③(4)
const VA = { moves: [1, 2, 3, 4], n: 23 };      // ④A 1〜4個
const VB = { moves: BASE, n: 20 };              // ④B 最後の1個を取ると負け
const VC = { moves: [1, 3, 4], n: 30, table: 16 }; // ④C 1・3・4個だけ
const P1 = [5, 7];                              // ⑤ア 何個でも
const P2 = [10, 7];                             // ⑤イ 1〜3個
const OWN = 14;                                 // ⑥の表の大きさ
const DEMO = 11;                                // 最初に先生がやって見せる石の数
const EXAMPLE = [['先', 2], ['後', 1], ['先', 3], ['後', 1]]; // ルールの例（石7個）

/* ---------- ゲーム木の全探索（手番の人が勝てるか） ---------- */
function solver(moves, misere = false) {
  const memo = new Map([[0, misere]]);          // 石0個：ふつうは手番の負け。「取ると負け」なら手番の勝ち
  const win = n => {
    if (!memo.has(n)) memo.set(n, moves.some(m => m <= n && !win(n - m)));
    return memo.get(n);
  };
  const good = n => moves.filter(m => m <= n && !win(n - m));   // 勝てる取り方
  return { win, good };
}
function solver2(moves) {                       // 山が2つ。moves=null は何個でも
  const memo = new Map([['0,0', false]]);
  const next = (a, b) => {
    const out = [];
    for (const [i, size] of [[0, a], [1, b]]) for (let m = 1; m <= size; m++) if (!moves || moves.includes(m)) out.push({ pile: i, m, to: i ? [a, b - m] : [a - m, b] });
    return out;
  };
  const win = (a, b) => { const k = a + ',' + b; if (!memo.has(k)) memo.set(k, next(a, b).some(v => !win(...v.to))); return memo.get(k); };
  const good = (a, b) => next(a, b).filter(v => !win(...v.to));
  return { win, good, next };
}
const S = solver(BASE), SA = solver(VA.moves), SB = solver(VB.moves, true), SC = solver(VC.moves);
const T1 = solver2(null), T2 = solver2(BASE);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const losing = (s, max) => range(1, max).filter(n => !s.win(n));

/* ---------- 図 ---------- */
/* 石を1列に。labels[i] があれば石の中に字を書く */
function stones(n, { d = 7.6, pitch = 8.8, labels = [], pad = 0.6 } = {}) {
  const w = n * pitch + pad * 2, h = d + pad * 2;
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = pad + pitch * i + pitch / 2, y = h / 2;
    g += L.circle(x, y, d / 2, 'stroke-width="0.5" fill="#fff"');
    if (labels[i]) g += L.text(x, y, labels[i], d * 0.55, 'font-weight="bold"');
  }
  return L.svg(w, h, g);
}
function exampleFig() {
  const n = EXAMPLE.reduce((s, e) => s + e[1], 0), pitch = 9, d = 7.6;
  let g = '', i = 0, left = n;
  for (const [who, m] of EXAMPLE) {
    const x0 = 1 + i * pitch, x1 = 1 + (i + m) * pitch;
    for (let k = 0; k < m; k++) g += L.circle(x0 + pitch * k + pitch / 2, 5, d / 2, `stroke-width="0.5" fill="${who === '先' ? '#ddd' : '#fff'}"`) + L.text(x0 + pitch * k + pitch / 2, 5, who, 4, 'font-weight="bold"');
    g += L.poly([[x0 + 0.8, 10], [x0 + 0.8, 11.6], [x1 - 0.8, 11.6], [x1 - 0.8, 10]], 'stroke-width="0.35"', false);
    left -= m;
    g += L.text((x0 + x1) / 2, 14.6, `${m}個`, 3.2) + L.text((x0 + x1) / 2, 18.6, left ? `残り${left}` : '後手の勝ち！', left ? 2.7 : 2.9, left ? '' : 'font-weight="bold"');
    i += m;
  }
  return L.svg(n * pitch + 4, 21, g);
}
/* n=4 はなぜ×か（小さな木の図） */
function treeFig() {
  const node = (x, y, v) => L.circle(x, y, 4.2, 'stroke-width="0.5" fill="#fff"') + L.text(x, y, v, 4.4, 'font-weight="bold"');
  let g = node(42, 5, 4);
  for (const [m, x, lx, ly] of [[1, 10, 17, 11], [2, 42, 49.5, 16], [3, 74, 67, 11]]) {
    const y = 24;
    g += L.arrow(42 + (x - 42) * 0.14, 9.6, x - (x - 42) * 0.08, y - 5);
    g += L.text(lx, ly, `${m}個取る`, 2.9);
    g += node(x, y, 4 - m) + L.text(x, 31.3, '相手は○', 2.9);
  }
  return L.svg(84, 34, g);
}
/* 2つの山 */
function piles(a, b) {
  const pitch = 7.4, d = 6.6, cols = Math.max(a, b);
  let g = '';
  [['山あ', a], ['山い', b]].forEach(([name, n], r) => {
    const y = 4.5 + r * 8.6;
    g += L.text(5, y, name, 3.2);
    for (let i = 0; i < n; i++) g += L.circle(14 + pitch * i, y, d / 2, 'stroke-width="0.45" fill="#fff"');
  });
  return L.svg(14 + pitch * cols, 17.6, g);
}

/* ---------- 紙面の部品 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2.2mm">${body}</div>`;
const nTable = (ns, rows, lw = 21) => `<table class="t" style="table-layout:fixed"><tr><th style="width:${lw}mm">石の数 n</th>${ns.map(n => `<th style="padding:0">${n}</th>`).join('')}</tr>${rows.map(([label, cells, h = 8.5]) => `<tr style="height:${h}mm"><th style="padding:0 0.5mm;line-height:1.25">${label}</th>${ns.map((n, i) => `<td style="padding:0">${cells[i] ?? ''}</td>`).join('')}</tr>`).join('')}</table>`;
const blank = w => `<span style="display:inline-block;border-bottom:0.3mm solid #000;width:${w}mm"></span>`;

/* ---------- 生徒用 ---------- */
const s1 = `
<div class="rule"><h3>ルール　2人で対戦。紙の○が「石」。</h3>
<p>● 先手と後手が<b>交代で</b>，左から順に <b>1個か2個か3個</b>の石を取る（自分の印をかく）。パスはできない。</p>
<p>● <b>最後の1個を取った人が勝ち。</b></p>
<div class="row" style="align-items:center;gap:3mm;margin-top:1mm"><p class="small" style="width:40mm">例：石7個。<br>「先」が先手，「後」が後手の取った石。</p>${exampleFig()}</div></div>
<h2>ミッション①　まずは対戦！（3回戦。先手は毎回交代する）</h2>
${ROUNDS.map((n, i) => `<div class="box" style="padding:1.2mm 2mm"><p><b>${i + 1}回戦（石${n}個）</b>　先手：${blank(32)}　　勝った人：${blank(32)}</p>${stones(n, { d: 8.2, pitch: 10 })}</div>`).join('')}
<p>気づいたこと：勝つためには，最後のほうで相手に（　　　）個残すとよい。</p>
<h2>ミッション②　「必勝の表」を作ろう</h2>
<p>石が n 個で<b>自分の番</b>。うまく取れば必ず勝てる → <b>○</b>（下に取る個数）／相手がうまく取ると必ず負ける → <b>×</b>。<br><b>小さい数から順に</b>考えよう。×の数を相手に残せる n は ○。</p>
<div class="row" style="gap:3mm;align-items:center">${treeFig()}<div class="col small" style="gap:1mm"><p><b>n＝4 の考え方</b></p><p>何個取っても，相手は残りを全部取れる（相手は○）。だから，4個で自分の番の人は<b>×</b>。</p><p>n＝5 なら？ 1個取れば，相手に「4個」を残せる。</p></div></div>
${nTable(range(1, N_TABLE), [['○か×', ['○', '○']], ['取る個数', ['1', '2']]], 20)}
<p>×になった n を全部書こう：（　　　　　　　　　　　　）</p>
<h2>ミッション③　必勝法を言葉と式にする</h2>
<p><b>(1)</b> ×になる n は（　　）の倍数。整数 k を使うと，n＝（　　　　）と書ける。</p>
<p><b>(2)</b> ○のときは，n を（　　）で割った（　　　　）の数だけ取ればよい。</p>
<p><b>(3)</b> そのあと相手が a 個取ったら，自分は（　　　　　）個取る。（a を使った式）</p>
<p><b>(4)</b> 石が${BIG[0]}個なら（先手・後手）を選び，最初に（　　）個取る。${BIG[1]}個なら（先手・後手）を選ぶ。</p>`;

const s2 = `
<h2>ミッション④　ルールを変えても勝てる？</h2>
<p><b>A</b>　取れるのが <b>1〜${VA.moves.length}個</b>。石${VA.n}個。×になる n は（　　）の倍数。先手は最初に（　　）個取る。</p>
<p><b>B</b>　1〜3個。ただし<b>最後の1個を取った人が負け</b>。石${VB.n}個なら，先手は最初に（　　）個取る。<br>　　×になる n を式で表すと n＝（　　　　）</p>
<p><b>C</b>　取れるのは <b>${VC.moves.join('個・')}個だけ</b>（2個は取れない）。最後の1個を取った人が勝ち。表をうめよう。</p>
${nTable(range(1, VC.table), [['○か×', [], 10], ['取る個数', [], 10]], 20)}
<p>×の n のきまり：（　　　　　　　　　　）　石${VC.n}個なら（先手・後手）を選ぶ。</p>
<h2>ミッション⑤　山が2つ！（最後の1個を取った人が勝ち。まず対戦してから考える）</h2>
<div class="row" style="gap:3mm"><div class="col" style="gap:1mm"><p><b>ア</b>　どちらか1つの山から，<b>何個でも</b>取れる。</p>${piles(...P1)}
<p>先手の勝てる最初の一手：<br>山（　　）から（　　）個取る。</p><p>そのあとの作戦：</p>${wr(19)}</div>
<div class="col" style="gap:1mm"><p><b>イ</b>　どちらか1つの山から，<b>1〜3個</b>取れる。</p>${piles(...P2)}
<p>先手の勝てる最初の一手：<br>山（　　）から（　　）個取る。</p><p>そのあとの作戦：</p>${wr(19)}</div></div>
<h2>ミッション⑥　自分のルールを作って，となりの班に挑戦！</h2>
<p>取れる数（<b>1個は必ず入れる</b>）：（　　　　　）個　　最後の1個を取った人が（勝ち・負け）</p>
${nTable(range(1, OWN), [['○か×', [], 10]], 20)}
<p>石を（　　）個にする。相手には先手・後手を選ばせる？ 私の作戦：</p>${wr(16)}
<p>ふり返り（ひとこと）：</p>${wr(10)}`;

/* ---------- 先生用 ---------- */
const mark = s => n => (s.win(n) ? '○' : '×');
const takes = s => n => (s.win(n) ? s.good(n).join(',') : '—');
const ansTable = nTable(range(1, N_TABLE), [['○か×', range(1, N_TABLE).map(mark(S)), 6], ['取る個数', range(1, N_TABLE).map(takes(S)), 6]], 20);
const cTable = nTable(range(1, VC.table), [['○か×', range(1, VC.table).map(mark(SC)), 6], ['取る個数', range(1, VC.table).map(takes(SC)), 6]], 20);
const moveText = v => `山${v.pile ? 'い' : 'あ'}から${v.m}個（残り ${v.to.join('個と')}個）`;
const t1 = `
<div class="box"><b>ねらい</b>　ゲームの「勝ち・負けの局面」を小さい数から順に調べ（帰納），きまりを<b>倍数・余り・文字式</b>で表す。「なぜ必ず勝てるのか」を，相手の取り方 a に対して 4−a 個取る，という説明につなげる。<br><b>準備</b>　プリントと鉛筆だけ。おはじきや消しゴムのかけらを石にしてもよい。2人組（3人なら1人は記録係で交代）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜4分</td><td class="l">ルール説明。「先生と1回勝負」：石${DEMO}個で代表の生徒と対戦して見せる。先生が先手で ${S.good(DEMO)[0]}個取り，そのあとも相手に4の倍数を残す（理由はまだ言わない）。</td></tr>
<tr><td>4〜12分</td><td class="l">ミッション①。3回戦。「勝ちが決まったのはいつ？」と聞いて回る。</td></tr>
<tr><td>12〜22分</td><td class="l">ミッション②。個人で表を作り，ペアで確かめる。n＝4 と n＝5 は全体で確認する。</td></tr>
<tr><td>22〜30分</td><td class="l">ミッション③。全体で答え合わせ。「後手の人が必ず勝てるのは何個のとき？」</td></tr>
<tr><td>30〜38分</td><td class="l">ミッション④。A→B→Cの順。早い班は C のきまりを説明する準備。</td></tr>
<tr><td>38〜44分</td><td class="l">ミッション⑤。アは対戦してみると「まねする作戦」に気づく。</td></tr>
<tr><td>44〜48分</td><td class="l">ミッション⑥。となりの班に挑戦。</td></tr>
<tr><td>48〜50分</td><td class="l">ふり返り。先生への再挑戦を1回受ける。</td></tr></table>
<h2>答え</h2>
<p><b>①</b>　残す数は <b>4</b>（4個で相手の番なら，相手は何個取っても自分が残りを取れる）。対戦の勝敗は班によってちがう。</p>
<p><b>②</b></p>${ansTable}
<p>×になる n：${losing(S, N_TABLE).join('，')}</p>
<p><b>③</b>　(1) <b>4</b> の倍数。n＝<b>4k</b>（k は自然数）。　(2) n を <b>4</b> で割った<b>余り</b>の数だけ取る。　(3) <b>4−a</b> 個（2人で合わせて4個ずつ減る）。<br>(4) ${BIG[0]}個：<b>先手</b>で <b>${S.good(BIG[0]).join(',')}個</b>取る（${BIG[0]}＝4×12＋2）。${BIG[1]}個：<b>後手</b>（${BIG[1]}＝4×25）。</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<p><b>④A</b>　×の n は <b>5</b> の倍数。石${VA.n}個なら最初に <b>${SA.good(VA.n).join(',')}個</b>（残り${VA.n - SA.good(VA.n)[0]}個）。取れる数が 1〜m 個のときは，(m＋1) の倍数が×。</p>
<p><b>④B</b>　石${VB.n}個なら最初に <b>${SB.good(VB.n).join(',')}個</b>（残り${VB.n - SB.good(VB.n)[0]}個）。×の n は ${losing(SB, 17).join('，')}，…　n＝<b>4k＋1</b>（k は0以上の整数）。「最後の1個を相手に残す」と考える。</p>
<p><b>④C</b></p>${cTable}
<p>×の n：${losing(SC, VC.table).join('，')}，…　<b>7で割った余りが 0 か 2</b>（7ごとに同じ並び）。${VC.n}＝7×4＋2 だから×。<b>後手</b>を選ぶ。</p>
<div class="row"><div class="col"><p><b>⑤ア</b>　${T1.good(...P1).map(moveText).join('，')}。<br>そのあとは，<b>相手が取った数と同じ数を，もう一方の山から取る</b>（2つの山をいつも同じ数にする）。最後の1個は必ず自分が取れる。<br>2つの山が<b>はじめから同じ数なら後手の勝ち</b>。</p></div>
<div class="col"><p><b>⑤イ</b>　${T2.good(...P2).map(moveText).join('　または　')}。<br>そのあとは，<b>2つの山を4で割った余りをそろえる</b>（相手が a 個取ったら，同じ山から 4−a 個取るか，もう一方の山から a 個取る。どちらかは必ずできる）。</p></div></div>
<p><b>⑥</b>　答えはルールによる。確かめ方：「取れる数を引いた先に×があれば○，全部○なら×」。勝ち・負けの表は，どんなルールでもいつかくり返しになる。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>表で「自分が何個取るか」と「相手に何個残るか」が混ざる → 「n は<b>自分の番が来たとき</b>の石の数。残った数のらんを左にもどって見よう」。</li>
<li>n＝4 を○にする → 「4個で自分の番。1個，2個，3個，どれを取っても，相手はどうする？」</li>
<li>「たまたま勝てた」で終わる → 「相手が<b>どう取っても</b>勝てる？ 相手の取り方を全部ためそう」。</li>
<li>④B で×が4の倍数のままになる → 「最後の1個は取りたくない。n＝1 は○？×？」から調べ直す。</li>
<li>⑤イで余りに気づかない → 「(1,1)，(2,2)，(1,5) で後手をやってみよう」（どれも手番の人が×）。</li>
</ul>
<h2>盛り上げ方</h2>
<ul>
<li>最後に「先生 対 クラス全員」：石を24個にして，クラスに先手をゆずる（先生は後手で 4−a を取り続ければ必ず勝つ）。必勝法を知った生徒が「後手がいい！」と言えば大成功。</li>
<li>次に石を26個にする。生徒が「先手で2個」を言えるか。</li>
<li>班対抗で「④C を最初に説明できた班」を発表。</li>
</ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // 例：7個で，後手が最後の1個を取る。1回に1〜3個
  assert(EXAMPLE.reduce((s, e) => s + e[1], 0) === 7 && EXAMPLE.every((e, i) => BASE.includes(e[1]) && e[0] === (i % 2 ? '後' : '先')) && EXAMPLE[EXAMPLE.length - 1][0] === '後', 'ルールの例');
  // 全探索の結果と，紙面に書いたきまりが一致する
  for (let n = 1; n <= 300; n++) {
    assert(S.win(n) === (n % 4 !== 0), '基本の×は4の倍数 ' + n);
    if (S.win(n)) assert(same(S.good(n), [n % 4]), '取る数は余り ' + n);
    assert(SA.win(n) === (n % 5 !== 0), '④A ' + n);
    assert(SB.win(n) === (n % 4 !== 1), '④B ' + n);
    assert(SC.win(n) === ![0, 2].includes(n % 7), '④C ' + n);
  }
  // 「4−a を返す」作戦を，相手の全部の取り方で最後まで打ってたしかめる
  const swept = new Map([[0, true]]);
  const sweep = left => { if (!swept.has(left)) swept.set(left, BASE.filter(a => a <= left).every(a => { const rest = left - a, b = 4 - a; return rest > 0 && b <= rest && sweep(rest - b); })); return swept.get(left); };
  for (const n of [4, 8, 24, 100]) assert(sweep(n), '4−a の作戦 ' + n);
  assert(same(S.good(BIG[0]), [2]) && !S.win(BIG[1]) && same(S.good(26), [2]) && !S.win(24), '③(4)と盛り上げ方');
  assert(same(S.good(DEMO), [3]) && !ROUNDS.includes(DEMO), '先生の見本');
  // ⑤イ：余りがそろった形からは，相手がどう取っても「4−a を同じ山」か「a をもう一方」でそろえ直せる
  for (let x = 0; x <= 40; x++) for (let y = 0; y <= 40; y++) if (x % 4 === y % 4) for (const [from, other] of [[x, y], [y, x]]) for (const a of BASE) if (a <= from) assert(other >= a || from - a >= 4 - a, '⑤イの返し方 ' + x + ',' + y);
  assert(same(SA.good(VA.n), [3]), '④A の一手');
  assert(same(SB.good(VB.n), [3]), '④B の一手');
  assert(!SC.win(VC.n), '④C の30個は×');
  assert(same(T1.good(...P1).map(v => [v.pile, v.m]), [[1, 2]]), '⑤ア の一手は1通り');
  assert(same(T2.good(...P2).map(v => [v.pile, v.m]), [[0, 3], [1, 1]]), '⑤イ の一手');
  for (let a = 0; a <= 30; a++) for (let b = 0; b <= 30; b++) {
    assert(T1.win(a, b) === (a !== b), '2山（何個でも） ' + a + ',' + b);
    assert(T2.win(a, b) === (a % 4 !== b % 4), '2山（1〜3） ' + a + ',' + b);
  }
}

module.exports = {
  id: 'game1', no: 17, title: '石取りゲームの必勝法', kind: '必勝法', grade: '中1〜', prep: '鉛筆（おはじきがあれば石に）',
  lead: '最後の1個を取った人が勝ち。勝ち方には式がある',
  student: [page(s1), page(s2)], teacher: [page(t1), page(t2)], verify,
};
