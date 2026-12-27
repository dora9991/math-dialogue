/* 平方根の大小バトル。カード・問題・答えはすべて下のデータから作る。大小は「2乗した整数」で比べる（小数は使わない）。 */
const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly } = L;

/* ───── 数：[係数, 根号の中]（正の数だけ） ───── */
const simp = ([c, r]) => { for (let k = 2; k * k <= r; k++) while (r % (k * k) === 0) { r /= k * k; c *= k; } return [c, r]; };
const sq = ([c, r]) => c * c * r;                                   /* 2乗（整数） */
const mulT = (a, b) => simp([a[0] * b[0], a[1] * b[1]]);
const addT = (a, b) => { const x = simp(a), y = simp(b); return x[1] === y[1] ? [x[0] + y[0], x[1]] : null; }; /* √がちがえば null */
const sumT = ts => ts.reduce((a, b) => { const s = addT(a, b); if (!s) throw new Error('たせない ' + JSON.stringify(ts)); return s; });
const sign = (a, b) => Math.sign(sq(a) - sq(b));

/* ───── カード ───── */
/* バトル1（24枚）。同じ大きさの組が5つある */
const DECK = [[2, 1], [1, 5], [1, 6], [1, 7], [1, 8], [2, 2], [3, 1], [1, 10], [1, 11], [1, 12], [2, 3], [1, 13], [1, 15], [4, 1], [1, 17], [1, 18], [3, 2], [1, 19], [2, 5], [1, 20], [1, 24], [2, 6], [5, 1], [1, 26]];
/* バトル2（6枚ずつ，同じ手札） */
const HAND = [[1, 2], [1, 3], [1, 5], [1, 8], [1, 12], [3, 1]];

/* 2枚の合体：×はいつでも，＋は√の部分が同じときだけ。大きいほうを選ぶ */
const results = (i, j) => { const out = [{ op: '×', v: mulT(HAND[i], HAND[j]) }]; const s = addT(HAND[i], HAND[j]); if (s) out.push({ op: '＋', v: s }); return out; };
const best = (i, j) => results(i, j).reduce((a, b) => sign(b.v, a.v) > 0 ? b : a);
const PAIRS = []; for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) PAIRS.push([i, j]);
/* 6枚を3組に分ける15通り */
const SPLITS = (() => { const out = []; const rec = (rest, got) => { if (!rest.length) return out.push(got); const [a, ...r] = rest; r.forEach((b, k) => rec(r.filter((_, t) => t !== k), [...got, [a, b]])); }; rec([0, 1, 2, 3, 4, 5], []); return out; })();
const splitVals = s => s.map(([i, j]) => best(i, j));
const minV = s => splitVals(s).map(x => x.v).reduce((a, b) => sign(b, a) < 0 ? b : a);
const MAXIMIN = SPLITS.map(minV).reduce((a, b) => sign(b, a) > 0 ? b : a);
const MAXIMIN_SPLITS = SPLITS.filter(s => sign(minV(s), MAXIMIN) === 0);
/* すべての結果（×も＋も）と，同じ大きさになるちがう2組 */
const ALL = PAIRS.flatMap(([i, j]) => results(i, j).map(x => ({ i, j, ...x })));
const SAME = []; for (let a = 0; a < ALL.length; a++) for (let b = a + 1; b < ALL.length; b++) if (sign(ALL[a].v, ALL[b].v) === 0) SAME.push([ALL[a], ALL[b]]);
const SUM_WINS = PAIRS.filter(([i, j]) => best(i, j).op === '＋');
const BIGGEST = ALL.reduce((a, b) => sign(b.v, a.v) > 0 ? b : a), SMALLEST = ALL.reduce((a, b) => sign(b.v, a.v) < 0 ? b : a);
const PRODUCT = HAND.reduce(mulT);

/* ───── ミッションの問題 ───── */
const COMPARE = [
  [[[1, 7]], [[1, 6]]], [[[3, 1]], [[1, 10]]], [[[4, 1]], [[1, 15]]], [[[2, 3]], [[1, 13]]], [[[1, 18]], [[3, 2]]],
  [[[3, 2]], [[2, 5]]], [[[2, 6]], [[5, 1]]], [[[5, 2]], [[4, 3]]], [[[1, 2], [1, 8]], [[4, 1]]], [[[1, 3], [1, 12]], [[5, 1]]],
];
const rel = ([a, b]) => ['＜', '＝', '＞'][sign(sumT(a), sumT(b)) + 1];
const ORDER = [[3, 2], [4, 1], [1, 10], [2, 5], [5, 1], [2, 3], [1, 23], [3, 1]];
const KANA = 'アイウエオカキク';
const sorted = ORDER.map((v, i) => [v, KANA[i]]).sort((a, b) => sign(a[0], b[0]));

/* ───── 表示 ───── */
const DW = 0.58;
const rad = m => { const w = String(m).length * DW, full = +(0.62 + w).toFixed(2); return `<svg style="display:inline-block;margin:0;vertical-align:-0.2em" width="${full}em" height="1.08em" viewBox="0 0 ${full} 1.08"><path d="M0.02,0.64 L0.14,0.58 L0.3,0.98 L0.5,0.07 L${0.6 + w},0.07" fill="none" stroke="#000" stroke-width="0.075"/><text x="0.55" y="0.92" font-size="1">${m}</text></svg>`; };
const h = ([c, r]) => r === 1 ? `${c}` : `${c === 1 ? '' : c}${rad(r)}`;
const hs = ts => ts.map(h).join('＋');
const ex = x => `${h(HAND[x.i])}${x.op}${h(HAND[x.j])}`;
const box = (w = 9, hh = 7.5) => `<span style="display:inline-block;border:0.3mm solid #000;width:${w}mm;height:${hh}mm;vertical-align:middle;margin:0 1mm"></span>`;
const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;

/* 数直線 1〜6（1の幅 34mm） */
const numberLine = (ans = false) => {
  const W = 186, X = v => 8 + (v - 1) * 34;
  let s = line(4, 9, W - 4, 9, 'stroke-width="0.5"') + poly([[W - 4, 9], [W - 7, 7.6], [W - 7, 10.4]], 'fill="#000"');
  for (let i = 10; i <= 60; i += 2) s += line(X(i / 10), 9 - (i % 10 === 0 ? 2.6 : 1.1), X(i / 10), 9, `stroke-width="${i % 10 === 0 ? 0.5 : 0.2}"`);
  for (let i = 1; i <= 6; i++) s += text(X(i), 12.5, i, 3.6);
  if (ans) sorted.forEach(([v, k], n) => { const x = X(Math.sqrt(sq(v))); s += circle(x, 9, 0.9, 'fill="#000"') + text(x, n % 2 ? 2 : 5, k, 3.2); });
  return svg(W, ans ? 16 : 15, s);
};

/* ルールの図：2枚を出して比べる */
const mini = (x, y, v, label) => rect(x, y, 17, 20, 'rx="1.5" fill="#fff" stroke-width="0.5"') + (v[1] === 1 ? text(x + 8.5, y + 10, v[0], 8, 'font-weight="bold"')
  : `<g transform="translate(${x + 8.5 - (String(v[1]).length * DW + 0.62 + (v[0] > 1 ? DW : 0)) * 3.5},${y + 6}) scale(7)">${v[0] > 1 ? `<text x="0" y="0.92" font-size="1">${v[0]}</text>` : ''}<g transform="translate(${v[0] > 1 ? DW : 0},0)"><path d="M0.02,0.64 L0.14,0.58 L0.3,0.98 L0.5,0.07 L${0.6 + String(v[1]).length * DW},0.07" fill="none" stroke="#000" stroke-width="0.075"/><text x="0.55" y="0.92" font-size="1">${v[1]}</text></g></g>`) + text(x + 8.5, y + 23, label, 2.9);
const ruleFig = () => svg(54, 30, mini(2, 2, [3, 1], 'Aさん') + text(27, 12, '＜', 8, 'font-weight="bold"') + mini(35, 2, [1, 10], 'Bさん の勝ち'));

/* ───── 生徒用 ───── */
const rec1 = `<table class="t" style="font-size:9pt;line-height:1.3"><tr><th style="width:22mm">回</th>${[1, 2, 3, 4, 5, 6].map(i => `<th>${i}</th>`).join('')}<th style="width:24mm">とった枚数</th></tr>${['自分の数', '相手の数', '勝ち＝○'].map((n, i) => `<tr><td>${n}</td>${`<td style="height:${i < 2 ? 11 : 7}mm"></td>`.repeat(7)}</tr>`).join('')}</table>`;
const p1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center">
<div class="col" style="gap:0.5mm;font-size:9.8pt">
<h3 style="margin:0">ルール（30秒）　大きいルートが勝つ！</h3>
<p>● 2人で，カード（3ページ目の「1」の24枚）を使う。</p>
<p>● よく切って，6枚ずつ取る（相手に見せない）。残りは使わない。</p>
<p>● 1枚を選んでふせて出し，<b>同時に</b>めくる。</p>
<p>● 大きいほうが2枚とも取る。使ったカードはもどらない。</p>
<p>● <b>同じ大きさ</b>なら場に残し，次に勝った人が全部取る（最後まで残ったら，だれのものでもない）。</p>
<p>● 6回で終わり。取った枚数が多い人の勝ち（同じなら引き分け）。</p></div>
<div style="flex:none">${ruleFig()}<p class="small center">くらべ方：2乗する。<br>3²＝9，(√10)²＝10</p></div></div></div>
<h2>ミッション1　ウォーミングアップ（□に ＜，＞，＝ を入れよう）</h2>
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2mm 6mm;font-size:13pt;line-height:1.9">
${COMPARE.map((c, i) => `<div>${'①②③④⑤⑥⑦⑧⑨⑩'[i]}　<span style="display:inline-block;width:24mm;text-align:right">${hs(c[0])}</span>${box()}<span>${hs(c[1])}</span></div>`).join('')}
</div>
<h2>ミッション2　小さい順にならべて，数直線に記号を書こう</h2>
<p style="font-size:12.5pt;line-height:2">${ORDER.map((v, i) => `${KANA[i]} ${h(v)}`).join('　　')}</p>
<p class="small">ヒント：2乗した数でならべる。場所は √2＝1.41…，√3＝1.73…，√5＝2.23… を使うと見当がつく。</p>
<p>小さい順：${sorted.map(() => blanks(9)).join('＜')}</p>
${numberLine()}
<h2>バトル1　1枚勝負（作戦：強いカードをいつ出す？）</h2>
${rec1}
<p class="small">相手の数があやしいときは，2人で2乗して確かめる。時間があれば，切り直してもう1回。</p>`;

const rec2 = `<table class="t" style="font-size:9.3pt;line-height:1.3"><tr><th style="width:14mm">回</th><th style="width:44mm">自分の式（2枚と × か ＋）</th><th style="width:28mm">できた数</th><th style="width:30mm">その2乗</th><th style="width:28mm">相手の数</th><th>勝ち○ 負け×</th></tr>${[1, 2, 3].map(i => `<tr><td style="height:11mm">${i}</td>${'<td></td>'.repeat(5)}</tr>`).join('')}</table>`;
const q = (n, body, hh = 9) => `<div style="min-height:${hh}mm;line-height:1.9">${n} ${body}</div>`;
const p2 = `
<div class="rule" style="padding:1.5mm 3mm;font-size:9.6pt">
<h3 style="margin:0">バトル2　合体バトル（3回勝負）　●のカード6枚と▲のカード6枚</h3>
<p>● 1人は●，もう1人は▲の6枚を全部手に持つ。<b>2人の数は同じ！</b></p>
<p>● 毎回2枚を選んで<b>同時に</b>出し，「×」か「＋」で1つの数にする。使ったカードはもどらない。</p>
<p>● 「＋」は <b>√の部分が同じになるときだけ</b>。（例）${h([1, 2])}＋${h([1, 8])}＝${h([1, 2])}＋${h([2, 2])}＝${h([3, 2])}　　「×」はいつでもできる。</p>
<p>● 大きい数のほうが1勝（同じなら0勝）。3回で，勝ちが多い人の優勝（同じなら引き分け→もう1回）。</p></div>
${rec2}
<p class="small">もう1回やるときは，下の余白に書く。</p>
<h2>ミッション3　手札の研究（●の6枚：${HAND.map(h).join('，')}）</h2>
<div style="font-size:10.5pt">
${q('①', `2枚の合体で，いちばん大きい数は　式${blanks(40)}＝${blanks(22)}<br>　　　　　　　　いちばん小さい数は　式${blanks(40)}＝${blanks(22)}`, 18)}
${q('②', `「＋」のほうが「×」より<b>大きく</b>なる2枚は　${blanks(14)}と${blanks(14)}`)}
${q('③', `ちがう2枚の組なのに，同じ大きさになるものを2組見つけよう。<br>　　式${blanks(34)}＝式${blanks(34)}<br>　　式${blanks(34)}＝式${blanks(34)}`, 18)}
${q('④', `<b>本気</b>：6枚を3組に分ける。3組のうち<b>いちばん小さい数</b>を，できるだけ大きくするには？<br>　　${blanks(40)}　${blanks(40)}　${blanks(40)}`, 17)}
${q('⑤', `<b>本気</b>：「×」だけで3組を作り，できた3つの数をかけると，分け方を変えても答えは？ ${blanks(30)}<br>　　そのわけは？ ${blanks(120)}`, 17)}
</div>
<h2>ミッション4　自分で作る：最強の手札をデザインしよう</h2>
<p class="small">√の中が30以下の数を6つ選ぶ。「＋」が使える組を2つ以上入れる。となりの班と，同じ6枚ずつを持って対戦しよう（紙のきれはしに書く）。</p>
<p style="font-size:12pt;line-height:2.2">ぼくたちの6枚：${[1, 2, 3, 4, 5, 6].map(() => box(20, 9)).join('')}</p>
<div class="box"><b>必勝のコツ</b>（合体バトルで勝つための作戦を，言葉や式で書こう）<div class="write" style="height:17mm;margin-top:1mm"></div></div>
<div class="box">ふり返り：√の大きさをくらべるとき，${blanks(105)}</div>`;

/* ───── 切り取りカード ───── */
const cardDiv = (v, tag) => `<div style="border:0.3mm solid #000;height:39mm;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative"><div style="font-size:25pt;font-weight:bold;line-height:1.2">${h(v)}</div><div style="position:absolute;bottom:1mm;font-size:9pt">${tag}</div></div>`;
const p3 = `
<p class="small">✂ 線で切る。<b>1</b>の24枚はバトル1用。<b>●</b>の6枚と<b>▲</b>の6枚はバトル2用。ペアで1枚使う。</p>
<div style="display:grid;grid-template-columns:repeat(6,1fr)">${DECK.map(v => cardDiv(v, '1')).join('')}${HAND.map(v => cardDiv(v, '●')).join('')}${HAND.map(v => cardDiv(v, '▲')).join('')}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜3分', 'ルール。3 と √10 の例で「2乗してくらべる」を全員で確認。'],
  ['3〜10分', 'ミッション1。⑤⑨⑩はとなりと相談してよい。'],
  ['10〜16分', 'ミッション2。2乗の数（18，16，10，…）をならべてから記号を書く。'],
  ['16〜25分', 'バトル1（カードを切るのは配ってすぐ。早いペアは2回戦）。'],
  ['25〜37分', 'バトル2。最初に「√2＋√3 は1つにまとめられない」を黒板で確認。'],
  ['37〜46分', 'ミッション3（①②は全員，③〜⑤は本気の人）。'],
  ['46〜50分', 'ミッション4は時間がある組だけ。必勝のコツを2〜3人に聞く → ふり返り。'],
];
const sqTxt = v => `2乗＝${sq(v)}`;
const t1 = `
<div class="box"><b>ねらい</b>：平方根の大小を，2乗（または√の中に入れる a√b＝√(a²b)）でくらべる。積 √a×√b＝√ab と，√の部分が同じ数の和を，勝負の中でくり返し使う。「和と積のどちらが大きいか」を考える。<br>
<b>準備</b>：両面1枚（このプリント1〜2ページ）＋3ページ目のカードをペアに1枚，はさみ。3ページ目は厚めの紙だと裏がすけにくい。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>答え</h2>
<p><b>ミッション1</b></p>
<table class="t" style="font-size:9pt;line-height:1.5">${[0, 5].map(k => `<tr>${COMPARE.slice(k, k + 5).map((c, i) => `<td>${'①②③④⑤⑥⑦⑧⑨⑩'[k + i]} ${hs(c[0])} <b>${rel(c)}</b> ${hs(c[1])}<br><span class="small">（${sq(sumT(c[0]))} と ${sq(sumT(c[1]))}）</span></td>`).join('')}</tr>`).join('')}</table>
<p><b>ミッション2</b>　${sorted.map(([v, k]) => `${k} ${h(v)}`).join(' ＜ ')}　（2乗：${sorted.map(([v]) => sq(v)).join('，')}）</p>
${numberLine(true)}
<p><b>ミッション3</b></p>
<ul style="line-height:1.9">
<li>① 最大 ${ex(BIGGEST)}＝${h(BIGGEST.v)}（${sqTxt(BIGGEST.v)}）　最小 ${ex(SMALLEST)}＝${h(SMALLEST.v)}（${sqTxt(SMALLEST.v)}）</li>
<li>② ${SUM_WINS.map(([i, j]) => `${h(HAND[i])} と ${h(HAND[j])}（和 ${h(addT(HAND[i], HAND[j]))}，積 ${h(mulT(HAND[i], HAND[j]))}。2乗 ${sq(addT(HAND[i], HAND[j]))}＞${sq(mulT(HAND[i], HAND[j]))}）`).join('，')}</li>
<li>③ 次の${SAME.length}つから2つ：${SAME.map(([a, b]) => `<b>${ex(a)}＝${ex(b)}</b>（＝${h(a.v)}）`).join('，')}</li>
<li>④ いちばん小さい数は最大で <b>${h(MAXIMIN)}</b>。分け方は ${MAXIMIN_SPLITS.map(s => '「' + splitVals(s).map((x, k) => `${h(HAND[s[k][0]])}${x.op}${h(HAND[s[k][1]])}`).join('，') + '」').join(' と ')}</li>
<li>⑤ いつも <b>${h(PRODUCT)}</b>。どう分けても，6枚を全部1回ずつかけているから（かける順は変えてもよい）。</li></ul>
<p class="small"><b>ミッション4</b>：答えは自由。2つの数が同じ6枚を持つことと，「＋」は√の部分が同じときだけ，を確かめる。</p>`;

const t2 = `
<h2>手札の全部の分け方（15通り）　どれを捨てて，どこで勝つか</h2>
<table class="t" style="font-size:9.5pt;line-height:1.5"><tr><th style="width:8mm"></th><th>1組目</th><th>2組目</th><th>3組目</th></tr>
${SPLITS.map((s, n) => `<tr><td>${n + 1}</td>${splitVals(s).map((x, k) => `<td>${h(HAND[s[k][0]])}${x.op}${h(HAND[s[k][1]])}＝<b>${h(x.v)}</b></td>`).join('')}</tr>`).join('')}</table>
<p class="small">（「＋」と「×」の両方ができる組は，大きいほうを書いた。）</p>
<div class="box"><b>必勝法はあるか</b>：2人の手札は同じで，同時に出すので，<b>必ず勝てる出し方はない</b>。相手が自分と同じ出し方をすれば引き分けになる。さらに，3回の出し方を先に全部決めてしまうと，どの決め方にも，それに勝ち越せる別の出し方がある（プログラムで全部調べた）。だから「相手の残りのカードを見て，勝てない回は弱い組を出し，強い組を温存する」などの作戦を言えればよい。</div>
<h2>つまずきと声かけ</h2>
<ul><li>${h([2, 3])} を √6 と同じと思う →「2倍してから2乗するといくつ？ (2√3)²＝4×3＝12」</li>
<li>√2＋√3＝√5 とする →「√2≒1.41，√3≒1.73。たすと3.14。√5≒2.23 だよ」。<b>√の中はたせない</b>。</li>
<li>√2＋√8 を「たせない」と思う →「√8 を簡単にすると？」（2√2）</li>
<li>2乗してくらべるとき，(3√2)² を 3×2＝6 にする →「3√2×3√2 を書いてみよう」</li>
<li>バトル中にもめたら：2人とも2乗した数を紙に書いて見せ合う。</li></ul>
<h2>盛り上げ方</h2>
<ul><li>1回だけ全員参加：先生が▲の手札，クラス全体が●。班の多数決で2枚を決める。</li>
<li>バトル1の後，「場に残ったカード（引き分け）」の組を発表してもらう（${[[1, 8], [2, 2]].map(h).join('と')}など同じ大きさは5組）。</li></ul>`;

module.exports = {
  id: 'heihou1', no: 41, title: '平方根の大小バトル', kind: '数と式', grade: '中3', prep: 'はさみ・鉛筆',
  lead: '√のカードで勝負。2乗すれば強さが見える',
  student: [p1, p2, p3],
  teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    /* 2乗の大小は実数の大小と一致する */
    const all = [...DECK, ...HAND, ...ORDER, ...ALL.map(x => x.v)];
    for (const a of all) for (const b of all) ok(sign(a, b) === (Math.abs(Math.sqrt(sq(a)) - Math.sqrt(sq(b))) < 1e-9 ? 0 : Math.sign(Math.sqrt(sq(a)) - Math.sqrt(sq(b)))), '大小');
    ok(DECK.length === 24 && new Set(DECK.map(v => v.join())).size === 24, 'デッキ24枚');
    ok(DECK.filter((v, i) => DECK.findIndex(w => sq(w) === sq(v)) < i).length === 5, '同じ大きさは5組');
    for (const c of COMPARE) ok(rel(c) === (Math.abs(c[0].reduce((s, v) => s + Math.sqrt(sq(v)), 0) - c[1].reduce((s, v) => s + Math.sqrt(sq(v)), 0)) < 1e-9 ? '＝' : c[0].reduce((s, v) => s + Math.sqrt(sq(v)), 0) < c[1].reduce((s, v) => s + Math.sqrt(sq(v)), 0) ? '＜' : '＞'), '比較');
    ok(new Set(ORDER.map(sq)).size === ORDER.length, '順番は1通り');
    ok(ORDER.every(v => sq(v) > 1 && sq(v) <= 36), '数直線の範囲');
    ok(SPLITS.length === 15 && new Set(SPLITS.map(s => JSON.stringify(s))).size === 15, '15通り');
    ok(SUM_WINS.length === 1, '和が勝つ組は1つ');
    ok(SAME.length >= 2 && SAME.every(([a, b]) => !(a.i === b.i && a.j === b.j)), '同じ大きさの組');
    ok(ALL.filter(x => sign(x.v, BIGGEST.v) === 0).length === 1 && ALL.filter(x => sign(x.v, SMALLEST.v) === 0).length === 1, '最大・最小は1つ');
    for (const s of SPLITS) ok(sign(s.map(([i, j]) => mulT(HAND[i], HAND[j])).reduce(mulT), PRODUCT) === 0, '積は一定');
    /* 3回の出し方（順番つき 15×6＝90通り）に，絶対に負けないものはない */
    const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const S = SPLITS.flatMap(s => orders.map(o => o.map(k => splitVals(s)[k].v)));
    const pay = (a, b) => Math.sign(a.reduce((t, v, i) => t + sign(v, b[i]), 0));
    ok(S.length === 90 && S.every(a => S.some(b => pay(a, b) < 0)), '必勝の出し方がない');
  },
};
