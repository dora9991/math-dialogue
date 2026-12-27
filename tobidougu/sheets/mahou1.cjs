/* 魔方陣のひみつ。マスの並びは a b c / d e f / g h i。中央 m，左上 m＋p，右上 m＋q ですべての3×3魔方陣が表せる。
   パズルは下のデータから作り，verify() が1通りに決まることと答えを分数の連立方程式で確かめる。 */
const L = require('../lib.cjs');
const { svg, line, rect, circle, text } = L;

const NAMES = 'abcdefghi';
/* [m の係数, p の係数, q の係数] */
const FORM = [[1, 1, 0], [1, -1, -1], [1, 0, 1], [1, -1, 1], [1, 0, 0], [1, 1, -1], [1, 0, -1], [1, 1, 1], [1, -1, 0]];
const make = (m, p, q) => FORM.map(([a, b, c]) => a * m + b * p + c * q);
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

/* ───── パズル：ans は答え，give は見せるマス（番号） ───── */
const PZ = [
  { k: 'A', ans: make(4, -2, 3), give: [4, 0, 2] },
  { k: 'B', ans: make(-1, 4, -3), give: [0, 1, 3] },
  { k: 'C', ans: make(7, 1, -5), give: [0, 2, 7] },
  { k: 'D', ans: make(10, 3, -7), give: [1, 3, 5] },
  { k: 'E', ans: make(6, 2, 5), give: [0, 1, 5] },
];
/* 文字の入ったパズル。式は [定数, x の係数, y の係数] */
const XY = [
  { k: 'F', ans: make(6, 4, -3), x: 5, y: 2, cells: { 0: [0, 2, 0], 2: [0, 1, -1], 4: [6, 0, 0], 6: [9, 0, 0], 8: [0, 0, 1] } },
  { k: 'G', ans: make(9, 7, -1), x: 16, y: 8, cells: { 0: [0, 1, 0], 1: [3, 0, 0], 2: [0, 0, 1], 6: [10, 0, 0], 8: [2, 0, 0] } },
];
const EXSQ = [8, 3, 10, 9, 7, 5, 4, 11, 6]; /* ルールと説明の例（和は21） */
const LOSHU = [2, 9, 4, 7, 5, 3, 6, 1, 8];
const TRIPLES = (() => { const out = []; for (let a = 1; a <= 9; a++) for (let b = a + 1; b <= 9; b++) { const c = 15 - a - b; if (c > b && c <= 9) out.push([a, b, c]); } return out; })();

/* 行列の階数（整数の行） */
const rank = rows => { const M = rows.map(r => r.map(Number)); let rk = 0; for (let c = 0; c < (M[0] || []).length; c++) { let p = M.findIndex((r, i) => i >= rk && Math.abs(r[c]) > 1e-9); if (p < 0) continue; [M[rk], M[p]] = [M[p], M[rk]]; for (let i = 0; i < M.length; i++) if (i !== rk) { const f = M[i][c] / M[rk][c]; M[i] = M[i].map((v, j) => v - f * M[rk][j]); } rk++; } return rk; };
const BAD = (() => { const out = []; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) for (let k = j + 1; k < 9; k++) if (rank([FORM[i], FORM[j], FORM[k]]) < 3) out.push([i, j, k]); return out; })();

/* ───── 図 ───── */
const fmt = v => v < 0 ? `−${-v}` : `${v}`;
const expr = ([c, a, b]) => { const t = []; const term = (k, s) => { if (!k) return; const v = Math.abs(k) === 1 ? '' : Math.abs(k); t.push((t.length ? (k > 0 ? '＋' : '−') : (k > 0 ? '' : '−')) + v + `<tspan font-style="italic">${s}</tspan>`); }; term(a, 'x'); term(b, 'y'); if (c || !t.length) t.push((t.length ? (c > 0 ? '＋' : '−') : (c < 0 ? '−' : '')) + Math.abs(c)); return t.join(''); };
const sq = (vals, cw = 13, { fs = 0.42, bold = [] } = {}) => {
  let s = '';
  for (let i = 0; i < 9; i++) { const x = 0.4 + (i % 3) * cw, y = 0.4 + Math.floor(i / 3) * cw; s += rect(x, y, cw, cw, `${bold.includes(i) ? 'fill="#ddd"' : 'fill="#fff"'}`) + (vals[i] === '' ? '' : text(x + cw / 2, y + cw / 2, vals[i], cw * fs, 'font-weight="bold"')); }
  s += rect(0.4, 0.4, cw * 3, cw * 3, 'stroke-width="0.8"');
  return svg(cw * 3 + 0.8, cw * 3 + 0.8, s);
};
const puzzle = (P, ans, cw = 12) => sq(P.ans.map((v, i) => ans || P.give.includes(i) ? fmt(v) : ''), cw, { bold: ans ? P.give : [] });
const xyPuzzle = (P, ans, cw = 13) => sq(P.ans.map((v, i) => ans ? fmt(v) : P.cells[i] ? expr(P.cells[i]) : ''), cw, { fs: 0.36, bold: ans ? Object.keys(P.cells).map(Number) : [] });
const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;
const ruleFig = () => svg(78, 40, `<g transform="translate(2,2)">${sq(EXSQ.map(fmt), 11).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>` + [['横', '8＋3＋10'], ['たて', '8＋9＋4'], ['ななめ', '8＋7＋6']].map(([a, b], i) => text(42, 8 + i * 9, `${a}　${b}＝21`, 3.4, 'text-anchor="start"')).join(''));

/* ───── 生徒用 ───── */
const gameTable = `<table class="t" style="font-size:9.5pt;line-height:1.35"><tr><th style="width:16mm">回</th><th>Aさんが取った数（順に）</th><th>Bさんが取った数（順に）</th><th style="width:24mm">勝った人</th></tr>${[1, 2, 3].map(i => `<tr><td style="height:8mm">${i}</td><td></td><td></td><td></td></tr>`).join('')}</table>`;
const p1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center">
<div class="col" style="gap:0.5mm;font-size:9.8pt">
<h3 style="margin:0">まず対戦「15を作れ！」（30秒ルール）</h3>
<p>● 1〜9の数を紙に書く。2人で交代に1つずつ取り，丸で囲んで（Aは○，Bは□）自分のものにする。</p>
<p>● 先に，自分の数のうち<b>ちょうど3つの和が15</b>になった人の勝ち。</p>
<p>● 9個とも取って，だれもできなければ引き分け。2回目は先攻を交代。</p>
<p class="small">（例）Aが 2，9，4 を持てば 2＋9＋4＝15 で勝ち。</p></div>
<div style="flex:none;font-size:20pt;letter-spacing:2mm;font-weight:bold;line-height:2" class="center">1 2 3<br>4 5 6<br>7 8 9</div></div></div>
<h2>ミッション1　3回対戦しよう</h2>
${gameTable}
<h2>ミッション2　魔方陣と，ゲームの正体</h2>
<div class="row" style="align-items:center"><div style="flex:none">${ruleFig()}</div>
<p style="font-size:10pt"><b>魔方陣</b>は，どの横・たて・ななめの3つも，和が同じになる数のならび。左の例の和は21。</p></div>
<p>① 1〜9の中から，和が15になる3つの数の組を<b>全部</b>書こう（順番がちがうだけなら同じ組）。</p>
<div style="display:grid;grid-template-columns:repeat(5,1fr);row-gap:2.5mm">${Array.from({ length: 10 }, () => `<div>${blanks(24)}</div>`).join('')}</div>
<div class="row" style="align-items:flex-start;gap:5mm"><div style="flex:none">${sq(Array(9).fill(''), 14)}</div>
<div class="col" style="gap:1.5mm"><p>② 左のわくに1〜9を1つずつ入れて，和が15の魔方陣を作ろう。</p>
<p>③ 1〜9を全部たすと ${blanks(12)}。横は3列だから，1列の和は ${blanks(18)}。</p>
<p>④ 「15を作れ！」は，②の図を使うと，何というゲームと同じ？<br>　　${blanks(60)}</p>
<p>⑤ ①の組に，いちばん多く出てくる数は ${blanks(10)}。<br>　　「15を作れ！」で勝つコツは？　${blanks(44)}</p></div></div>
<h2>ミッション3　中央の数は，いつも「1列の和の3分の1」</h2>
<p style="font-size:10pt">下の図の 9マスを <i>a</i>〜<i>i</i> とする。中央は <i>e</i>，1列の和は <i>S</i> とする。</p>
<div class="row" style="align-items:center;gap:5mm"><div style="flex:none">${sq([...NAMES].map(c => `<tspan font-style="italic">${c}</tspan>`), 10)}</div>
<div class="col" style="gap:1.2mm;line-height:2"><p>中央を通る4本（<i>a e i</i>，<i>c e g</i>，<i>b e h</i>，<i>d e f</i>）の和を全部たすと，4 × <i>S</i>。</p>
<p>これは，9マス全部の和（＝${blanks(10)}× <i>S</i>）と，中央 <i>e</i> を ${blanks(10)} 回よけいに数えたもの。</p>
<p>だから　4<i>S</i>＝${blanks(16)}<i>S</i> ＋ ${blanks(16)}<i>e</i>　　→　<i>e</i> ＝ ${blanks(20)}</p></div></div>`;

const p2 = `
<h2>ミッション4　虫食い魔方陣（どれも答えは1通り。マイナスの数もある）</h2>
<p class="small">手がかり：和がわからなくても，中央を通る向かい合う2マスの和は「中央の2倍」。まず中央をねらおう。D・Eは本気の問題。</p>
<div style="display:flex;justify-content:space-between">${PZ.map(P => `<div style="text-align:center;font-weight:bold">${P.k}${puzzle(P, false, 12)}</div>`).join('')}</div>
<h2>ミッション5　文字の入った魔方陣（中2：連立方程式）</h2>
<div class="row" style="align-items:flex-start;gap:6mm;justify-content:center">${XY.map(P => `<div style="text-align:center;font-weight:bold">${P.k}${xyPuzzle(P, false, 14)}<div style="font-weight:normal"><i>x</i>＝${blanks(9)}　<i>y</i>＝${blanks(9)}</div></div>`).join('')}
<div class="col small" style="max-width:66mm"><p>作戦：中央を通る向かい合う2マスの和は中央の2倍。横1列の和は中央の3倍。</p><div class="write" style="height:36mm"></div></div></div>
<h2>ミッション6　自分だけの魔方陣パズルを作る</h2>
<p style="font-size:9.6pt">中央を <i>m</i>，左上を <i>m</i>＋<i>p</i>，右上を <i>m</i>＋<i>q</i> とする。のこりのマスを <i>m</i>，<i>p</i>，<i>q</i> の式でうめよう（どの列も，和が3<i>m</i>になるようにする）。</p>
<div class="row" style="align-items:center;gap:4mm"><div style="flex:none">${sq(['<tspan font-style="italic">m</tspan>＋<tspan font-style="italic">p</tspan>', '', '<tspan font-style="italic">m</tspan>＋<tspan font-style="italic">q</tspan>', '', '<tspan font-style="italic">m</tspan>', '', '', '', ''], 17, { fs: 0.27 })}</div>
<div class="col" style="gap:1.5mm;font-size:9.6pt"><p><i>m</i>，<i>p</i>，<i>q</i> に好きな数を入れて，完成させる。<i>m</i>＝${blanks(8)} <i>p</i>＝${blanks(8)} <i>q</i>＝${blanks(8)}</p>
<p>3マスだけ残して相手に解かせよう。どの3マスでもよい？（はい・いいえ）　ダメな置き方の例：${blanks(36)}</p></div>
<div style="flex:none" class="center small">相手への問題<br>${sq(Array(9).fill(''), 11)}</div></div>
<div class="box">ふり返り：中央の数が和の3分の1になるのは，${blanks(92)}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜3分', '「15を作れ！」のルール確認。教師対代表1人で1回見せる。'],
  ['3〜12分', 'ミッション1。3回勝負。勝敗の記録を書かせる。'],
  ['12〜21分', 'ミッション2。④で「三目並べ」に気づいたら大成功。②の図で対戦を1回ためさせる。'],
  ['21〜28分', 'ミッション3。先に③の考え（45÷3）を全員で確かめてから。'],
  ['28〜37分', 'ミッション4。A→B→C は全員，D・E は速い人。'],
  ['37〜42分', 'ミッション5（中1はやらず，Eの続きや6に進む）。'],
  ['42〜48分', 'ミッション6。作った問題をとなりと交換。'],
  ['48〜50分', 'ふり返り。'],
];
const ansGrid = list => `<div style="display:flex;justify-content:space-around">${list}</div>`;
const fPos = i => ['左上', '上', '右上', '左', '中央', '右', '左下', '下', '右下'][i];
const t1 = `
<div class="box"><b>ねらい</b>：魔方陣の性質を，文字の式（和・中央の関係）で説明する。正負の数の加減・方程式（1次，連立）を，パズルを解く道具として使う。「15を作れ」と「三目並べ」が同じしくみだと気づく。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆。電卓は不要。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>答え</h2>
<p><b>ミッション2</b>　① ${TRIPLES.map(t => `{${t.join('，')}}`).join('　')}（全部で${TRIPLES.length}組）</p>
<div class="row" style="align-items:center"><div style="flex:none">${sq(LOSHU.map(fmt), 11)}</div>
<div class="col" style="gap:1mm"><p>②の例（回転・裏返しした全部で<b>8通り</b>が正解）。③ 45，15。④ <b>三目並べ</b>（○×ゲーム）。</p>
<p>⑤ <b>5</b>（4組に入る。偶数は3組，1・3・7・9は2組）。三目並べと同じく，5（中央）を取ると強い。2人とも最善をつくせば<b>引き分け</b>。だから「必勝」はなく，相手の手に合わせて「2つの組を同時にねらう」のがコツ。</p></div></div>
<p><b>ミッション3</b>　全部の和は <b>3</b>×<i>S</i>，中央は <b>3</b> 回よけい。4<i>S</i>＝<b>3</b><i>S</i>＋<b>3</b><i>e</i>　→　<i>e</i>＝<b><i>S</i>／3</b></p>
<p><b>ミッション4</b>（灰色が問題のマス）</p>${ansGrid(PZ.map(P => `<div style="text-align:center">${P.k}${puzzle(P, true, 9.5)}</div>`).join(''))}
<p class="small">A：和は中央の3倍＝12。中央を <i>e</i> とする。<br>B：<i>c</i>＝3<i>e</i>−1，<i>g</i>＝3<i>e</i>＋5 で，<i>c</i>＋<i>g</i>＝2<i>e</i> より <i>e</i>＝−1。<br>C：<i>b</i>＝3<i>e</i>−10 で，<i>b</i>＋<i>h</i>＝2<i>e</i> より <i>e</i>＝7。<br>D：<i>d</i>＋<i>f</i>＝2<i>e</i> より <i>e</i>＝10。次に <i>a</i>＋<i>c</i>＝16，<i>a</i>−<i>c</i>＝10（<i>a</i>＋<i>i</i>＝20 と <i>c</i>＋<i>i</i>＝10 の差）。<br>E：中央を <i>x</i> とおくと，<i>c</i>＝3<i>x</i>−7，<i>i</i>＝2<i>x</i>−8 で，<i>f</i>＝15−2<i>x</i>＝3 より <i>x</i>＝6。</p>`;

const t2 = `
<h2>ミッション5の答え</h2>
<div class="row" style="justify-content:center;gap:8mm">${XY.map(P => `<div style="text-align:center">${P.k}　<i>x</i>＝${P.x}，<i>y</i>＝${P.y}${xyPuzzle(P, true, 11)}</div>`).join('')}</div>
<p><b>F</b>：向かい合う2マスより 2<i>x</i>＋<i>y</i>＝12，(<i>x</i>−<i>y</i>)＋9＝12。<br>
<b>G</b>：中央を <i>e</i> とすると <i>x</i>＋2＝2<i>e</i>，<i>y</i>＋10＝2<i>e</i>，上の横の列より <i>x</i>＋3＋<i>y</i>＝3<i>e</i>。</p>
<h2>ミッション6の答え</h2>
<div class="row" style="align-items:center;gap:6mm"><div style="flex:none">${sq(FORM.map(([a, b, c]) => { const s = (k, v) => !k ? '' : (k > 0 ? '＋' : '−') + `<tspan font-style="italic">${v}</tspan>`; return `<tspan font-style="italic">m</tspan>${s(b, 'p')}${s(c, 'q')}`; }), 17, { fs: 0.24 })}</div>
<div class="col"><p>どの3マスでもよい…<b>いいえ</b>。決まらない3マスは全84通りのうち <b>${BAD.length}通り</b>：</p>
<ul class="small">${BAD.map(t => `<li>${t.map(fPos).join('・')}</li>`).join('')}</ul></div></div>
<p>中央を通る1列（向かい合う2マス＋中央）や，「角と，その角に接していない辺の中央2つ」は，2マスで残りの1マスが決まってしまうので，手がかりが2つ分しかない。</p>
<h2>つまずきと声かけ</h2>
<ul><li>「15を作れ！」で4つや2つの和で勝ったと言う →「ちょうど3つだよ」。</li>
<li>②で試行錯誤が続く →「中央には何が入る？（①でいちばん多い数）」「偶数は角」。</li>
<li>マイナスの計算をまちがえる →「列の和が同じになるか，全部の列でたしかめよう」。</li>
<li>ミッション3で4<i>S</i>が出ない →「4本の和を紙に書いて，<i>e</i> が何回出たか数えよう」。</li></ul>
<h2>盛り上げ方</h2>
<ul><li>生徒の誕生日の日にち（1〜31）を中央にして，全員ちがう魔方陣を作る。</li></ul>`;

module.exports = {
  id: 'mahou1', no: 44, title: '魔方陣のひみつ', kind: '数と式', grade: '中1〜中2', prep: '鉛筆',
  lead: '15を作るゲームから，文字の式で解く虫食い魔方陣へ',
  student: [p1, p2],
  teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    const magic = v => new Set(LINES.map(l => l.reduce((s, i) => s + v[i], 0))).size === 1;
    for (const P of [...PZ.map(p => p.ans), EXSQ, LOSHU, ...XY.map(p => p.ans)]) ok(magic(P), '魔方陣 ' + P);
    ok(EXSQ.slice(0, 3).reduce((a, b) => a + b) === 21, '例の和');
    /* 1〜9の全並べ方を調べる */
    const perms = []; const rec = (got, rest) => { if (!rest.length) { if (magic(got)) perms.push(got); return; } for (const v of rest) rec([...got, v], rest.filter(x => x !== v)); }; rec([], [1, 2, 3, 4, 5, 6, 7, 8, 9]);
    ok(perms.length === 8 && perms.every(p => p[4] === 5), '8通り');
    ok(TRIPLES.length === 8 && TRIPLES.every(t => LINES.some(l => l.map(i => LOSHU[i]).sort((a, b) => a - b).join() === t.join())), '15の組は8本の列');
    const cnt = n => TRIPLES.filter(t => t.includes(n)).length; ok(cnt(5) === 4 && [2, 4, 6, 8].every(n => cnt(n) === 3) && [1, 3, 7, 9].every(n => cnt(n) === 2), '数の組の回数');
    /* 3×3の魔方陣は m,p,q で全部表せる：8本の式の階数6 → 自由度3 */
    ok(rank(LINES.slice(1).map(l => Array.from({ length: 9 }, (_, i) => (l.includes(i) ? 1 : 0) - (LINES[0].includes(i) ? 1 : 0)))) === 6, '自由度3');
    ok(rank([0, 1, 2].map(k => FORM.map(f => f[k]))) === 3, 'm,p,q は独立');
    for (const P of PZ) { ok(rank(P.give.map(i => FORM[i])) === 3, P.k + ' が1通りでない'); ok(P.ans.every(Number.isInteger), '整数'); }
    ok(PZ[1].ans[2] === 3 * PZ[1].ans[4] - 1 && PZ[1].ans[6] === 3 * PZ[1].ans[4] + 5 && PZ[2].ans[1] === 3 * PZ[2].ans[4] - 10 && PZ[3].ans[0] + PZ[3].ans[2] === 16 && PZ[3].ans[0] - PZ[3].ans[2] === 10, 'ヒントB・C・D');
    ok(PZ[0].ans[4] === 4 && PZ[2].ans[4] === PZ[2].ans[0] + PZ[2].ans[2] - PZ[2].ans[7], 'ヒント');
    ok(3 * PZ[4].ans[4] - 7 === PZ[4].ans[2] && 2 * PZ[4].ans[4] - 8 === PZ[4].ans[8] && 15 - 2 * PZ[4].ans[4] === PZ[4].ans[5], 'Eの解き方');
    for (const P of XY) {
      /* 未知数 m,p,q,x,y の連立方程式。階数5なら1通り。さらに x,y をしらみつぶし */
      const rows = Object.entries(P.cells).map(([i, [c, a, b]]) => [...FORM[i], -a, -b, c]);
      ok(rank(rows.map(r => r.slice(0, 5))) === 5 && rank(rows) === 5, P.k + ' が1通りでない');
      for (const [i, [c, a, b]] of Object.entries(P.cells)) ok(c + a * P.x + b * P.y === P.ans[i], P.k + ' の答え');
    }
    /* 「15を作れ」は両者が最善なら引き分け */
    const memo = new Map();
    const has = s => TRIPLES.some(t => t.every(n => s.includes(n)));
    const play = (me, you) => { const key = me.join('') + '|' + you.join(''); if (memo.has(key)) return memo.get(key); let best = -2; const left = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !me.includes(n) && !you.includes(n)); if (!left.length) best = 0; for (const n of left) { const m2 = [...me, n].sort(); const v = has(m2) ? 1 : -play(you, m2); if (v > best) best = v; if (best === 1) break; } memo.set(key, best); return best; };
    ok(play([], []) === 0, '引き分け');
    ok(BAD.length === 8 && BAD.every(t => t.join() !== '0,1,2'), '決まらない3マス');
    ok(BAD.filter(t => LINES.some(l => l.join() === t.join() && l.includes(4))).length === 4, '中央を通る列');
    ok(BAD.some(t => t.join() === '0,5,7'), '角と辺');
  },
};
