/* 数と式 no.48：正負の数の「向きが変わる」すごろく（中1） */
const L = require('../lib.cjs');

/* ---------- データ（本文・図・答え・verify で共通） ---------- */
const E = 12, G = 10, LIMIT = 12;                 // 数直線の端，ゴール（＋G以上），1人の番の上限
const ADD = [-1, 2, -3, 4, -5, 6];                // ＋，－のときの数（サイコロの目1〜6）
const MUL = [-1, 2, -1, 2, -2, -2];               // ×のときの数
const OPS = ['＋', '－', '×'];                    // 記号の目 1・2／3・4／5・6
const QUIZ = [                                    // ［自分，相手，記号，数の目（0〜5）］
  { n: 'ア', me: -6, op: 2, you: 3, d: 4, best: '自', star: '★' },
  { n: 'イ', me: 3, op: 0, you: 8, d: 4, best: '相', star: '★' },
  { n: 'ウ', me: -6, op: 0, you: -1, d: 4, best: '自', star: '★★★' },
  { n: 'エ', me: -7, op: 0, you: -7, d: 3, best: '相', star: '★★★' },
];
const ORDER_A = { start: 1, cards: [['＋', -4], ['×', -2], ['－', -5]] };
const ORDER_B = { start: -2, cards: [['＋', -6], ['×', -1], ['－', -3], ['×', -2]] };
const SPOTS = [7, 5, 3, -3, -7, -10];             // 36通りを数える位置

/* ---------- 計算 ---------- */
const sg = v => (v > 0 ? '＋' + v : v < 0 ? '－' + -v : '0');
const par = v => `（${sg(v)}）`;
const num = (op, d) => (op === 2 ? MUL[d] : ADD[d]);
const raw = (p, op, d) => (op === 0 ? p + ADD[d] : op === 1 ? p - ADD[d] : p * MUL[d]);
const clamp = v => Math.max(-E, Math.min(E, v)) || 0;      // －0 は 0 にする
const step = (p, op, d) => clamp(raw(p, op, d));
const ROLLS = [0, 1, 2].flatMap(op => [0, 1, 2, 3, 4, 5].map(d => [op, d]));   // 18通り（どれも同じ起こりやすさ）
const goals = p => ROLLS.filter(([op, d]) => step(p, op, d) >= G).length * 2;    // 36通りのうち
const perm = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
const apply = (p, [o, n]) => (o === '＋' ? p + n : o === '－' ? p - n : p * n) || 0;
const trace = (s, order) => order.reduce((t, c) => [...t, apply(t[t.length - 1], c)], [s]);
const orders = ({ start, cards }) => perm(cards).map(o => ({ o, t: trace(start, o) })).sort((a, b) => b.t[b.t.length - 1] - a.t[a.t.length - 1]);
/* ゲーム全体を調べる：W[自分][相手]＝番の人の勝ちやすさ（回数の上限は考えない） */
const S = 2 * E + 1, at = (a, b) => (a + E) * S + (b + E);
const W = new Float64Array(S * S).fill(0.5);
const val = (a, b) => (a >= G ? 1 : b >= G ? 0 : 1 - W[at(b, a)]);       // 番が終わって 自分a，相手b
const choices = (a, b, op, d) => [val(step(a, op, d), b), val(a, step(b, op, d))];   // ［自分に使う，相手に使う］
for (let it = 0; it < 500; it++) {
  let diff = 0;
  for (let a = -E; a < G; a++) for (let b = -E; b < G; b++) {
    const v = ROLLS.reduce((t, [op, d]) => t + Math.max(...choices(a, b, op, d)), 0) / ROLLS.length;
    diff = Math.max(diff, Math.abs(v - W[at(a, b)])); W[at(a, b)] = v;
  }
  if (diff < 1e-7) break;
}

/* ---------- 図 ---------- */
function line25({ u = 7.3, marks = [], small = false } = {}) {
  const pad = 4, W0 = 2 * E * u + pad * 2, H = small ? 15 : 21, y = small ? 9 : 10, X = v => pad + (v + E) * u;
  let g = L.rect(X(G), y - 6, (E - G) * u + 2, 8, 'fill="#ccc" stroke="none"') + L.line(X(-E), y, X(E), y, 'stroke-width="0.6"');
  for (let v = -E; v <= E; v++) {
    g += L.line(X(v), y - (v === 0 ? 2.8 : 1.6), X(v), y + (v === 0 ? 2.8 : 1.6), `stroke-width="${v === 0 ? 0.7 : 0.35}"`);
    if (!small || v % 2 === 0) g += L.text(X(v), y + 5, sg(v), small ? 2.3 : 2.9, v >= G ? 'font-weight="bold"' : '');
  }
  if (!small) g += L.text(X(G + 1), y - 8, 'ゴール', 3, 'font-weight="bold"') + L.text(X(0), y - 6.5, 'スタート', 2.8);
  marks.forEach(([v, s]) => {
    const x = X(v) + (marks.filter(m => m[0] === v).length > 1 ? (s === '自' ? -2.7 : 2.7) : 0);   // 同じ位置なら横にならべる
    g += L.circle(x, y - 4.4, 2.6, `fill="${s === '自' ? '#000' : '#fff'}" stroke-width="0.4"`) + L.text(x, y - 4.4, s, 2.9, `fill="${s === '自' ? '#fff' : '#000'}" font-weight="bold"`);
  });
  return L.svg(W0, H, g);
}
/* ×(－2) で向きが変わる例 */
function flipFig() {
  const u = 6, pad = 4, X = v => pad + (v + 8) * u, y = 14; let g = L.line(X(-8), y, X(5), y, 'stroke-width="0.5"');
  for (let v = -8; v <= 5; v++) g += L.line(X(v), y - 1.3, X(v), y + 1.3) + L.text(X(v), y + 4.5, sg(v), 2.5);
  g += `<path d="M ${X(3)} ${y - 2} Q ${X(-1.5)} ${y - 17} ${X(-6)} ${y - 3}" fill="none" stroke="#000" stroke-width="0.6"/>`;
  g += L.arrow(X(-5.55), y - 5.2, X(-6), y - 2, 'stroke-width="0.6"') + L.circle(X(3), y, 1.3, 'fill="#000"') + L.circle(X(-6), y, 1.3, 'fill="#000"');
  g += L.text(X(-1.5), y - 11.5, '×（－2）', 3.4, 'font-weight="bold"');
  return L.svg(13 * u + pad * 2, 21, g);
}

/* ---------- 生徒用 ---------- */
const F = (n = 4) => `（${'　'.repeat(n)}）`;
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const signDice = `<table class="t"><tr><th style="width:44mm">1回目の目 → 記号</th><th>1・2 → <b>＋</b></th><th>3・4 → <b>－</b></th><th>5・6 → <b>×</b></th></tr></table>`;
const numDice = `<table class="t"><tr><th style="width:44mm">2回目の目</th>${[1, 2, 3, 4, 5, 6].map(i => `<th>${i}</th>`).join('')}</tr><tr><th>＋，－のときの数</th>${ADD.map(v => `<td><b>${sg(v)}</b></td>`).join('')}</tr><tr><th>×のときの数</th>${MUL.map(v => `<td><b>${sg(v)}</b></td>`).join('')}</tr></table>`;
const recTable = `<table class="t"><tr><th rowspan="2" style="width:9mm">回</th><th colspan="2">A さんの番</th><th colspan="2">B さんの番</th></tr><tr>${'<th style="width:15mm">どのコマ</th><th>式（いまの位置 記号 数＝新しい位置）</th>'.repeat(2)}</tr>${[...Array(LIMIT).keys()].map(i => `<tr style="height:6.4mm"><td>${i + 1}</td>${'<td style="font-size:8pt;color:#777">自・相</td><td></td>'.repeat(2)}</tr>`).join('')}</table>`;
const s1 = `
<div class="rule" style="display:flex;flex-direction:column;gap:1.2mm"><h3 style="margin:0">ルール　2人で対戦。自分のコマを <b>＋${G}以上</b> に入れたら勝ち</h3>
<p>コマは1人1こ。2こともスタートは 0。自分の番では，サイコロを<b>2回</b>ふる。</p>
${signDice}${numDice}
<p>できた「記号と数」を，<b>自分のコマ</b>か<b>相手のコマ</b>の<b>どちらか一方</b>に必ず使う（パスはできない）。</p>
<div class="row" style="align-items:center"><div>${flipFig()}</div><div class="col" style="gap:0"><p class="small"><b>例</b>　＋3のコマに ×(－2)<br>（＋3）×（－2）＝（－6）<br>向きが反対になった！</p><p class="small"><b>例</b>　－(－5) なら<br>（＋1）－（－5）＝（＋6）</p></div></div>
<p class="small">端の ±${E} より先には行かない（こえたら ±${E} で止まる）。コマが＋${G}以上に入ったら，<b>動かしたのが相手でも</b>，そのコマの持ち主の勝ち。${LIMIT}回ずつで決まらなければ，数が大きいコマの勝ち（同じなら引き分け）。</p></div>
<h2>盤（コマは消しゴムのかけらなど。上にのせて動かす）</h2>
${line25()}
<h2>ミッション①　対戦！　毎回，式を書く（2戦目はノートやうらに。先攻は交代）</h2>
${recTable}
<p class="small">式の例：（－3）×（－2）＝（＋6）。相手のコマに使ったら「相」に○。</p>
<p>勝者${F(4)}　　勝負を決めた式：</p>${wr(6)}`;

const dirRows = [[0, 4], [0, -3], [1, 2], [1, -5]];
const dirTable = `<table class="t"><tr><th style="width:30mm">使う記号と数</th>${dirRows.map(([op, v]) => `<th>${OPS[op]}${par(v)}</th>`).join('')}</tr>
<tr style="height:8mm"><th>0のコマは？</th>${'<td></td>'.repeat(4)}</tr><tr style="height:8mm"><th>どちらへ，いくつ？</th>${'<td>右・左に（　　）</td>'.repeat(4)}</tr></table>`;
const mulRows = [[6, -1], [-4, -1], [3, -2], [-5, -2], [-5, 2]];
const mulTable = `<table class="t"><tr><th style="width:30mm">コマ × 数</th>${mulRows.map(([p, m]) => `<th>${par(p)}×${par(m)}</th>`).join('')}</tr><tr style="height:8mm"><th>新しい位置</th>${'<td></td>'.repeat(mulRows.length)}</tr></table>`;
const quizBox = q => `<div class="box" style="padding:1.5mm 2mm;display:flex;flex-direction:column;gap:1mm"><p><b>${q.n}</b> ${q.star}　出たのは <b class="big">${OPS[q.op]}${par(num(q.op, q.d))}</b></p>
<p>いまの位置：自分 <b>${sg(q.me)}</b>，相手 <b>${sg(q.you)}</b></p>
${line25({ u: 3.3, small: true, marks: [[q.me, '自'], [q.you, '相']] })}
<p>自分に使うと　自分は${F(3)}</p><p>相手に使うと　相手は${F(3)}</p><p>えらぶのは　<b>自・相</b>　　理由：</p>${wr(19)}</div>`;
const s2 = `
<h2>ミッション②　向きの研究</h2>
${dirTable}
<p style="line-height:2.2">ひき算で右へ進むのは，${F(3)}の数をひくとき。</p>
${mulTable}
<p style="line-height:2.2"><b>きまり</b>　コマの数に<b>負の数をかける</b>と，コマは0をはさんで${F(8)}へ行く。</p>
<h2>ミッション③　作戦クイズ　どちらのコマに使う？（自分の番。●＝自分，○＝相手）</h2>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:2.5mm">${QUIZ.map(quizBox).join('')}</div>`;

const card = ([o, n]) => `<span style="display:inline-block;border:0.5mm solid #000;border-radius:1.5mm;padding:0 3mm;margin-right:3mm;font-weight:bold;font-size:12pt">${o}${par(n)}</span>`;
const orderRows = [...Array(6).keys()].map(() => `<tr style="height:7.4mm"><td>　　→　　→　　</td><td></td></tr>`).join('');
const spotTable = `<table class="t"><tr><th style="width:52mm">自分のコマの位置</th>${SPOTS.map(p => `<th>${sg(p)}</th>`).join('')}</tr><tr style="height:9mm"><th>36通りのうち，次の番でゴールできるのは何通り？</th>${'<td></td>'.repeat(SPOTS.length)}</tr></table>`;
const s3 = `
<h2>ミッション④　順番パズル（このミッションは，端がないと考える）</h2>
<p><b>A</b>　コマは ${sg(ORDER_A.start)}。この3枚を全部，好きな順に使う。　${ORDER_A.cards.map(card).join('')}</p>
<table class="t"><tr><th>使う順（記号と数）</th><th style="width:40mm">最後の位置</th></tr>${orderRows}</table>
<p style="line-height:2.3">いちばん大きいのは${F(3)}　　いちばん小さいのは${F(3)}</p>
<p><b>B ★★★</b>　コマは ${sg(ORDER_B.start)}。4枚を全部使って，<b>いちばん大きく</b>するには？　${ORDER_B.cards.map(card).join('')}</p>
<p style="line-height:2.3">順番　（　　　　　）→（　　　　　）→（　　　　　）→（　　　　　）　　最後の位置${F(3)}</p>
<h2>ミッション⑤　★★★ ゴールしやすいのは，どこ？（記号6通り×数6通り＝36通り）</h2>
${spotTable}
<p>表を見て気づいたこと（プラスの位置だけがよいのかな？）</p>${wr(12)}
<h2>ミッション⑥　順番パズルを作って，相手にちょうせん</h2>
<p style="line-height:2.3">コマは${F(3)}。カード　（　　　　　）（　　　　　）（　　　　　）　相手の答え（最大）${F(3)}　正解は${F(3)}</p>
<p><b>必勝のコツ</b>（どんなとき相手のコマに使う？ わざとマイナスにするのはいつ？）</p>${wr(18)}
<p>ふり返り（ひとこと）：</p>${wr(8)}`;

/* ---------- 先生用 ---------- */
const quizRes = q => { const [s, o] = choices(q.me, q.you, q.op, q.d), a = step(q.me, q.op, q.d), b = step(q.you, q.op, q.d); return { s, o, a, b }; };
const pc = v => Math.round(v * 100);
const WHY = {
  ア: () => '自分に使えば＋12。その場でゴール。',
  イ: () => `相手は＋8で，次の番は36通りのうち${goals(8)}通りでゴールする。＋3まで下げれば${goals(3)}通り。相手の足を引っぱる。`,
  ウ: () => `わざと自分を<b>－11</b>にする！ －11からは36通りのうち${goals(-11)}通りでゴール。－6からは${goals(-6)}通り。`,
  エ: () => `どちらに使っても4進むが，<b>相手</b>に使う。－7の相手は36通りのうち${goals(-7)}通りでゴールできる。－3に動かすと${goals(-3)}通り。助けているようで，じゃましている。`,
};
const quizTable = `<table class="t"><tr><th style="width:10mm">問</th><th style="width:30mm">自分に使う</th><th style="width:30mm">相手に使う</th><th style="width:14mm">答え</th><th>理由</th></tr>${QUIZ.map(q => { const r = quizRes(q); return `<tr><td>${q.n}</td><td>自分 ${sg(r.a)}<br><span class="small">勝ちやすさ 約${pc(r.s)}％</span></td><td>相手 ${sg(r.b)}<br><span class="small">約${pc(r.o)}％</span></td><td><b>${q.best}</b></td><td class="l">${WHY[q.n]()}</td></tr>`; }).join('')}</table>`;
const chain = (s, x) => `${sg(s)} ` + x.o.map((c, i) => `→[${c[0]}${par(c[1])}]→ ${sg(x.t[i + 1])}`).join(' ');
const OA = orders(ORDER_A), OB = orders(ORDER_B);
const last = x => x.t[x.t.length - 1];
const t1 = `
<div class="box"><b>ねらい</b>　正の数・負の数の加法・減法・乗法を，数直線の<b>向きと大きさ</b>と結びつけて何度も使う。「負の数をひく＝右」「負の数をかける＝0をはさんで反対側」を体で覚え，乗法と加法の順で結果が変わることに気づく。<br><b>準備</b>　ペアにサイコロ1こ（2回ふる。なければ鉛筆の6面に数字），コマ2こ，生徒用3ページ。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:18mm">時間</th><th>すること</th><th style="width:62mm">先生の声</th></tr>
<tr><td>0〜6分</td><td class="l">ルール。黒板の数直線で，3番だけ実演。</td><td class="l">「式を言ってから動かす」</td></tr>
<tr><td>6〜20分</td><td class="l">①対戦（1戦は7分くらい。早いペアは2戦目）。</td><td class="l">「自分と相手，両方ためしてから決める」</td></tr>
<tr><td>20〜27分</td><td class="l">②向きの研究。きまりを全員で確認。</td><td class="l">「ひき算なのに右へ行くのはいつ？」</td></tr>
<tr><td>27〜36分</td><td class="l">③作戦クイズ。ウ・エはクラスで意見を聞く。</td><td class="l">「マイナスはいつも損？」</td></tr>
<tr><td>36〜45分</td><td class="l">④順番パズル。⑤は早い班。</td><td class="l">「かけ算を先にすると？ 後にすると？」</td></tr>
<tr><td>45〜50分</td><td class="l">コツを発表・ふり返り。時間があればもう1戦。</td><td class="l">「クイズのコツを使ってみよう」</td></tr></table>
<p class="small">コンピュータで何万回もためすと，1戦は2人合わせて平均13〜14番。${LIMIT}番ずつで打ち切りになるのは1〜2割くらい。時間が足りないときは，⑤⑥をとばす。</p>
<h2>答え（②）</h2>
<table class="t"><tr><th>記号と数</th>${dirRows.map(([op, v]) => `<th>${OPS[op]}${par(v)}</th>`).join('')}</tr><tr><th>0のコマは</th>${dirRows.map(([op, v]) => `<td>${sg(op ? -v : v)}</td>`).join('')}</tr><tr><th>向き</th>${dirRows.map(([op, v]) => { const m = op ? -v : v; return `<td>${m > 0 ? '右' : '左'}に${Math.abs(m)}</td>`; }).join('')}</tr></table>
<p>ひき算で右へ進むのは<b>負</b>の数をひくとき。</p>
<table class="t"><tr><th>コマ×数</th>${mulRows.map(([p, m]) => `<th>${par(p)}×${par(m)}</th>`).join('')}</tr><tr><th>位置</th>${mulRows.map(([p, m]) => `<td>${sg(p * m)}</td>`).join('')}</tr></table>
<p>負の数をかけると，0をはさんで<b>反対側</b>へ行く。（正の数をかけるときは同じ側。）</p>`;
const t2 = `
<h2>答え（③作戦クイズ）</h2>
${quizTable}
<p class="small">「勝ちやすさ」は，その後2人ともいちばんよい手を打ち続けるとしてコンピュータで計算した目安（番の上限は考えない）。生徒は「次にゴールされやすいか」で説明できればよい。</p>
`;
const t3 = `
<h2>答え（④順番パズル）</h2>
<p><b>A</b>　6通り全部：</p>
<ul class="small">${OA.map(x => `<li>${chain(ORDER_A.start, x)}</li>`).join('')}</ul>
<p>いちばん大きいのは <b>${sg(last(OA[0]))}</b>，いちばん小さいのは <b>${sg(last(OA[OA.length - 1]))}</b>。</p>
<p><b>B</b>　${chain(ORDER_B.start, OB[0])}　→　最大は <b>${sg(last(OB[0]))}</b>（全部で${OB.length}通りのうち，この順だけ）。最後に×(－2)を使うには，その直前でコマをなるべく小さい（左の）数にしておく。</p>
<h2>答え（⑤）</h2>
<table class="t"><tr><th>位置</th>${SPOTS.map(p => `<th>${sg(p)}</th>`).join('')}</tr><tr><th>36通りのうち</th>${SPOTS.map(p => `<td>${goals(p)}</td>`).join('')}</tr></table>
<p>${sg(-10)}は${sg(5)}と同じ ${goals(5)}通り。<b>大きく負の側にいるコマは，ゴールに近い</b>。0の近くからは1回ではゴールできない。⑥は相手と6通りを確かめ合う。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>－(－5) を左へ動かす → 「ひく数の向きの反対へ」。数直線で「－5をたすと左5，ひくのはその反対」。</li>
<li>×(－2) で「左へ2」と動かす → かけ算は移動ではなく，<b>0からのきょりを2倍にして反対側</b>。</li>
<li>0のコマにかけ算を使う → 0のまま。相手に使ってもよい。必ずどちらかに使うので，動かない手をえらぶのも作戦。</li>
<li>（＋3）の＋と，たし算の＋がまざる → かっこをつけて書かせる。</li></ul>
<h2>盛り上げ方</h2>
<ul>
<li>×が出たら，全員で「ひっくり返る？」と言ってから動かす。</li>
<li>大逆転の式は黒板に書いて「今日の一手」にする。</li>
<li>クイズのウ・エは，先に挙手で予想させてから，36通りの数で確かめる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(step(3, 2, 4) === -6 && step(1, 1, 4) === 6, '例');
  QUIZ.forEach(q => { const r = quizRes(q), diff = q.best === '自' ? r.s - r.o : r.o - r.s; assert(diff > 0.1, `クイズ${q.n}：${r.s.toFixed(2)} ${r.o.toFixed(2)}`); });
  assert(last(OA[0]) === 11 && last(OA[1]) < 11 && last(OA[5]) === -16 && last(OA[4]) > -16, 'A');
  assert(last(OB[0]) === 14 && last(OB[1]) < 14 && OB.length === 24, 'B');
  assert(SPOTS.map(goals).join() === '12,8,0,0,4,8', '36通り ' + SPOTS.map(goals));
  assert(goals(0) === 0 && goals(-10) === goals(5), '気づき');
  /* 対戦をためして，ふつうの打ち方でも時間内に終わることを確かめる（乱数の種を固定） */
  let seed = 20261227; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  const best = (a, b, op, d) => { const [s, o] = choices(a, b, op, d); return s >= o ? 0 : 1; };
  const greedy = (a, b, op, d) => { const sc = (p, q) => (p >= G ? 999 : q >= G ? -999 : p - q); return sc(step(a, op, d), b) >= sc(a, step(b, op, d)) ? 0 : 1; };
  const random = () => rnd(2);
  for (const st of [best, greedy, random]) {
    let turns = 0, cut = 0; const T = 20000;
    for (let t = 0; t < T; t++) {
      const pos = [0, 0]; let n = 0;
      while (n < 2 * LIMIT && pos[0] < G && pos[1] < G) { const me = n % 2, [op, d] = ROLLS[rnd(18)], k = st(pos[me], pos[1 - me], op, d) ? 1 - me : me; pos[k] = step(pos[k], op, d); n++; }
      turns += n; if (pos[0] < G && pos[1] < G) cut++;
    }
    assert(turns / T < 15 && cut / T < 0.2, `長さ 平均${turns / T} 打ち切り${cut / T}`);
  }
}

module.exports = {
  id: 'seifu1', no: 48, title: '向きが変わる正負すごろく', kind: '数と式', grade: '中1', prep: 'サイコロ・コマ・鉛筆',
  lead: '×（－2）で大逆転。自分か相手か，どちらに使う？',
  student: [s1, s2, s3], teacher: [t1, t2, t3], verify,
};
