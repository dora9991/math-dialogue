/* タイルで長方形づくり（因数分解）。タイル・図・表・答えは下のデータと式から作る。
   verify() は，1＝10mm，x＝37mm の実寸でタイルを敷き詰める全探索をして，「長方形になる条件」を確かめる。 */
const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly, arrow } = L;
const U = 10, X = 37; /* 実寸 mm */

/* x²＋bx＋c（x²タイル1枚）の長方形：p×q＝c，p＋q＝b（p≦q） */
const rects = (b, c) => { const out = []; for (let p = 0; p <= b / 2; p++) if (p * (b - p) === c) out.push([p, b - p]); return out; };
/* 1タイル c 枚で長方形になる x タイルの枚数 */
const bsFor = c => { const out = []; for (let p = 1; p * p <= c; p++) if (c % p === 0) out.push(p + c / p); return out.sort((a, b) => a - b); };
const paren = k => k === 0 ? 'x' : `(x${k > 0 ? '＋' : '−'}${Math.abs(k)})`;
const italic = s => s.replace(/x/g, '<i>x</i>');
const sv = s => s.replace(/x/g, '<tspan font-style="italic">x</tspan>'); /* SVG の文字用 */
const factor = (p, q) => italic(p === q ? `${paren(p)}²` : `${paren(p)}${paren(q)}`);
const poly2 = (b, c, a = 1) => italic(`${a === 1 ? '' : a}x²${b === 0 ? '' : `${b > 0 ? '＋' : '−'}${Math.abs(b) === 1 ? '' : Math.abs(b)}x`}${c === 0 ? '' : `${c > 0 ? '＋' : '−'}${Math.abs(c)}`}`);

/* ───── ミッション ───── */
const EX = [3, 2];
const M1 = [[4, 3], [5, 6], [6, 8], [6, 9]];
const HARD = [2, 7, 3]; /* 2x²＋7x＋3 */
const HARD_ANS = '(2x＋1)(x＋3)';
const B12 = (() => { const out = []; for (let p = 1; p <= 6; p++) out.push(p * (12 - p)); return out; })();
const C7 = (() => { const out = []; for (let c = 1; c <= 30; c++) if (rects(7, c).length) out.push(c); return out; })();
/* タイルなし：[b, c, p, q] (x＋p)(x＋q) */
const FINAL = [[9, 20, 4, 5], [13, 36, 4, 9], [-7, 12, -3, -4], [2, -15, -3, 5], [0, -16, -4, 4]];

/* ───── 図 ───── */
/* (x＋p)×(x＋q) の長方形。横が x＋q，たてが x＋p。u＝1の長さ，xl＝xの長さ */
function rectFig(p, q, u, xl, { labels = true, ox = 0, oy = 0, fs = 3.2 } = {}) {
  let s = rect(ox, oy, xl, xl, 'fill="#aaa" stroke-width="0.4"');
  for (let j = 0; j < q; j++) s += rect(ox + xl + j * u, oy, u, xl, 'fill="#ddd" stroke-width="0.4"');
  for (let i = 0; i < p; i++) s += rect(ox, oy + xl + i * u, xl, u, 'fill="#ddd" stroke-width="0.4"');
  for (let i = 0; i < p; i++) for (let j = 0; j < q; j++) s += rect(ox + xl + j * u, oy + xl + i * u, u, u, 'fill="#fff" stroke-width="0.4"');
  if (labels) s += text(ox + xl / 2, oy + xl / 2, sv('x²'), fs * 1.4);
  return s;
}
const fig = (p, q, u, xl, o = {}) => svg(xl + q * u + 0.8, xl + p * u + 0.8, rectFig(p, q, u, xl, { ox: 0.4, oy: 0.4, ...o }));

const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;

/* ルール図：3種類のタイルと，例 */
const ruleFig = () => {
  const u = 6, xl = 20; let s = '';
  s += rect(1, 4, xl, xl, 'fill="#aaa" stroke-width="0.5"') + text(11, 14, sv('x²'), 6) + text(11, 28.5, 'x² タイル', 2.8);
  s += rect(26, 4, u, xl, 'fill="#ddd" stroke-width="0.5"') + text(29, 14, sv('x'), 4.5) + text(29, 28.5, 'x タイル', 2.8);
  s += rect(39, 11, u, u, 'fill="#fff" stroke-width="0.5"') + text(42, 14, '1', 4) + text(42, 28.5, '1タイル', 2.8);
  const ox = 57, oy = 3; s += rectFig(1, 2, u, xl, { ox, oy });
  s += text(ox + (xl + 2 * u) / 2, oy + xl + u + 3.2, sv('横 x＋2'), 3.2) + text(ox + xl + 2 * u + 9, oy + (xl + u) / 2, sv('たて x＋1'), 3.2);
  return svg(108, 34, s);
};

/* ───── 生徒用 ───── */
const sketch = ([b, c], i) => `<div class="box" style="padding:1.5mm 2.5mm">
<div style="font-size:11pt"><b>${'①②③④'[i]}</b>　${poly2(b, c)} <span class="small">（x²1枚，x ${b}枚，1 ${c}枚）</span></div>
${svg(84, 40, rect(2, 2, 21, 21, 'fill="#aaa" stroke-width="0.4"') + text(12.5, 12.5, sv('x²'), 4.4))}
<div style="font-size:10.5pt">＝ ${blanks(28)} × ${blanks(28)}</div></div>`;

const p1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center">
<div class="col" style="gap:0.5mm;font-size:9.8pt">
<h3 style="margin:0">ルール（30秒）　タイルで長方形！</h3>
<p>● 3ページ目のタイルを切る（1人1セット）。</p>
<p>● 指定の枚数を<b>全部</b>使って，<b>長方形</b>にする。</p>
<p>● すき間も重なりもなし。</p>
<p>● くっつけるのは<b>同じ長さの辺</b>だけ<br>　（<i>x</i> の辺と 1 の辺はつけない）。</p>
<p>● できた長方形の<b>たて×横</b>を書く。</p></div>
<div style="flex:none">${ruleFig()}<p class="small center"><i>x</i>²＋3<i>x</i>＋2 ＝ ${factor(1, 2)}</p></div></div></div>
<h2>ミッション1　長方形をつくれ（作れたら，図をかいて式にする）</h2>
<p class="small">図は，かかれている <i>x</i>² タイルの右と下に，定規でかきたす。だいたいの大きさでよい。</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:2mm">${M1.map(sketch).join('')}</div>
<h2>ミッション2　長方形にならないセットをさがせ</h2>
<p><i>x</i>²タイル1枚と，1タイル <b>6枚</b>。<i>x</i> タイルが何枚なら長方形になる？　ならべてためそう。</p>
<p><i>x</i> タイル　${blanks(60)} 枚のとき（ぜんぶ書く）。　4枚では？ ${blanks(20)}</p>
<p>長方形になるときの <i>x</i> タイルの数と，6 の関係は？　${blanks(84)}</p>`;

const tableC = (from, to, ans) => `<table class="t" style="font-size:9.5pt;line-height:1.35"><tr><th style="width:22mm">1タイルの数</th>${Array.from({ length: to - from + 1 }, (_, i) => `<th>${from + i}</th>`).join('')}</tr><tr><td><i>x</i>タイルの数</td>${Array.from({ length: to - from + 1 }, (_, i) => `<td style="height:11mm">${ans ? bsFor(from + i).join('<br>') : ''}</td>`).join('')}</tr></table>`;

const rec = `<table class="t" style="font-size:9pt;line-height:1.3"><tr><th style="width:12mm">回</th><th style="width:28mm">出された<br>1タイルの数</th><th>答えた <i>x</i> タイルの数（全部）</th><th style="width:22mm">答える人の点</th><th style="width:22mm">出す人の点</th></tr>${[1, 2, 3].map(i => `<tr><td style="height:7.5mm">${i}</td>${'<td></td>'.repeat(4)}</tr>`).join('')}<tr><th colspan="3">合計</th><td style="height:6.5mm"></td><td></td></tr></table>`;

const p2 = `
<h2>ミッション3　表をうめて，きまりを見つけろ（タイルは使っても使わなくてもよい）</h2>
${tableC(1, 6, false)}
${tableC(7, 12, false)}
<div class="box"><b>きまり</b>（<i>x</i>²＋<i>bx</i>＋<i>c</i> が長方形になるのは，どんなとき？　<i>b</i> と <i>c</i> を使って言葉や式で）<div class="write" style="height:13mm;margin-top:1mm"></div></div>
<h2>対戦　タイル屋さんゲーム（2人）</h2>
<p style="font-size:9.8pt"><b>出す人</b>は1〜36の数を1つ言う（1タイルの数。<b>同じ数は2回使えない</b>）。<b>答える人</b>は，長方形になる <i>x</i> タイルの数を全部書く（出す人がゆっくり60数える間）。<br>
点：答える人は <b>正しい1つにつき＋1点，まちがい1つにつき−1点</b>。出す人は，<b>答えもれ1つにつき＋1点</b>。3回ずつで交代して，合計が多い人の勝ち（同じなら引き分け）。<br>
<span class="small">答え合わせは2人で：<i>c</i> を「<i>p</i>×<i>q</i>」の形で全部書き出す。(<i>x</i>＋<i>p</i>)(<i>x</i>＋<i>q</i>) なら <i>x</i> タイルは <i>p</i>＋<i>q</i> 枚。</span></p>
${rec}
<p>相手に点を取らせないには，どんな数を出せばよい？　${blanks(84)}</p>
<h2>ミッション4　本気の研究</h2>
<p>① <i>x</i> タイルが12枚のとき，長方形にできる1タイルの数（0以外）は？<br>　　${blanks(70)} 　いちばん多いときは，どんな形？ ${blanks(28)}</p>
<p>② <i>x</i>² タイル<b>2枚</b>，<i>x</i> タイル7枚，1タイル3枚で長方形を作れ。　＝${blanks(26)} × ${blanks(26)}</p>
<p>③ タイルなしで式を積の形に（マイナスの数もある）：</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1mm 3mm;line-height:2.1">${FINAL.map(([b, c], i) => `<div>${'ア イ ウ エ オ'.split(' ')[i]} ${poly2(b, c)}<br>　＝</div>`).join('')}</div>
<div class="box">ふり返り：因数分解は，タイルでいうと ${blanks(100)}</div>`;

/* ───── 切り取りタイル（1人1セット×2） ───── */
const tileSet = y0 => {
  let s = '';
  for (let i = 0; i < 2; i++) s += rect(i * X, y0, X, X, 'fill="#bbb" stroke-width="0.3"') + text(i * X + X / 2, y0 + X / 2, sv('x²'), 9);
  for (let i = 0; i < 24; i++) { const x = 2 * X + 8 + (i % 8) * U, y = y0 + Math.floor(i / 8) * U; s += rect(x, y, U, U, 'fill="#fff" stroke-width="0.3"') + text(x + U / 2, y + U / 2, '1', 4); }
  for (let i = 0; i < 18; i++) s += rect(i * U, y0 + X + 3, U, X, 'fill="#e4e4e4" stroke-width="0.3"') + text(i * U + U / 2, y0 + X + 3 + X / 2, sv('x'), 5);
  return s;
};
const p3 = `
<p class="small">✂ 線で切る。点線の上と下が1セットずつ（ペアで分ける）。1セット：<i>x</i>² 2枚，<i>x</i> 18枚，1 24枚。</p>
${svg(188, 172, tileSet(2) + line(0, 85, 188, 85, 'stroke-dasharray="3 2"') + tileSet(91))}`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜6分', 'ルール確認とタイル切り。まず x² 1枚，x 6枚，1 9枚だけ切ればよい（残りは後で）。黒板で x²＋3x＋2 を一緒に作る。'],
  ['6〜16分', 'ミッション1。④は正方形になる。作った形は回転してもよい（たてと横は入れかわってよい）。'],
  ['16〜22分', 'ミッション2。「4枚ではできない」を確かめ合う。'],
  ['22〜29分', 'ミッション3。表を班で分担してよい。きまりを言葉で書いたら，2〜3人に発表してもらう。'],
  ['29〜39分', '対戦 タイル屋さんゲーム（1分は先生がまとめて計る）。'],
  ['39〜47分', 'ミッション4。③は公式 x²＋(a＋b)x＋ab を使う。'],
  ['47〜50分', 'ふり返り。'],
];
const ansFig = ([b, c], i) => { const [p, q] = rects(b, c)[0]; return `<div style="text-align:center;font-size:9.5pt">${fig(p, q, 3.2, 12, { fs: 2.6 })}${'①②③④'[i]} ${factor(p, q)}</div>`; };
const t1 = `
<div class="box"><b>ねらい</b>：x²＋bx＋c の因数分解を「長方形のたて×横」としてつかむ。和が b，積が c の2数を見つける考えを，ゲームで何度も使う。展開との逆の関係を確かめる。<br>
<b>準備</b>：両面1枚（1〜2ページ）＋タイル（3ページ目。ペアに1枚），はさみ。<i>x</i> と 1 の長さは「ちょうど何倍」にならないようにしてある（1＝10mm，<i>x</i>＝37mm）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>答え</h2>
<p><b>ミッション1</b></p><div class="row" style="justify-content:space-around;align-items:flex-end">${M1.map(ansFig).join('')}</div>
<p><b>ミッション2</b>：<b>${bsFor(6).join('枚と')}枚</b>（${bsFor(6).map(b => factor(...rects(b, 6)[0])).join('，')}）。4枚ではできない。x タイルの数は「かけて6になる2つの数の和」。</p>
<p><b>ミッション3</b></p>${tableC(1, 6, true)}${tableC(7, 12, true)}
<p>きまり：<b>p×q＝c，p＋q＝b となる0以上の整数 p，q があるとき</b>，(x＋p)(x＋q) の長方形ができる。1タイルが1枚か素数枚なら，x タイルの数は1通りだけ。</p>`;

const factorTable = `<table class="t" style="font-size:8.6pt;line-height:1.3">${[0, 12, 24].map(k => `<tr><th style="width:16mm">1の数 c</th>${Array.from({ length: 12 }, (_, i) => `<th>${k + i + 1}</th>`).join('')}</tr><tr><td>x の数 b</td>${Array.from({ length: 12 }, (_, i) => `<td>${bsFor(k + i + 1).join('<br>')}</td>`).join('')}</tr>`).join('')}</table>`;
const hardFig = () => { const u = 3.2, xl = 12; let s = '';
  /* (x＋1) たて × (2x＋3) 横 */
  s += rect(0.4, 0.4, xl, xl, 'fill="#aaa"') + rect(0.4 + xl, 0.4, xl, xl, 'fill="#aaa"');
  for (let j = 0; j < 3; j++) s += rect(0.4 + 2 * xl + j * u, 0.4, u, xl, 'fill="#ddd"');
  for (let k = 0; k < 2; k++) s += rect(0.4 + k * xl, 0.4 + xl, xl, u, 'fill="#ddd"');
  for (let j = 0; j < 3; j++) s += rect(0.4 + 2 * xl + j * u, 0.4 + xl, u, u, 'fill="#fff"');
  return svg(2 * xl + 3 * u + 0.8, xl + u + 0.8, s); };
const t2 = `
<h2>タイル屋さんゲームの答え（長方形になる x タイルの数）</h2>
${factorTable}
<p class="small">37 以上の数は使わない。答える人の点は最大で，その列の数字の個数。出す数が同じにならないよう，使った数は紙に残す。</p>
<p><b>相手に点を取らせない数</b>：1か素数（点は最大1点）。ただし相手がまちがえそうなら，36や24のように答えが多い数のほうが，答えもれをねらえる。</p>
<h2>ミッション4の答え</h2>
<ul style="line-height:1.9">
<li>① <b>${B12.join('，')}</b>。いちばん多い ${B12[5]} のとき，${factor(6, 6)} で<b>正方形</b>。</li>
<li>② <b>${italic(HARD_ANS)}</b>。長方形の図（たて <i>x</i>＋1，横 2<i>x</i>＋3）：${hardFig()}<span class="small">x²の係数が2の形は，高校で学ぶ内容（挑戦問題）。</span></li>
<li>③ ${FINAL.map(([b, c, p, q], i) => `${'ア イ ウ エ オ'.split(' ')[i]} ${factor(p, q)}`).join('　')}</li></ul>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>x タイルを横にも下にも同じ向きに置く → 「同じ長さの辺どうしがくっつくように，回してみよう」</li>
<li>たてと横を書くとき，1 の列を数えわすれる →「辺にそって，<i>x</i> がいくつ，1 がいくつ？」</li>
<li>x²＋5x＋6 を (x＋1)(x＋6) とする →「かけて6はOK。たすと5になる？」</li>
<li>x² のまま1タイルを x² の横に置く → 「辺の長さが合わないね」</li>
<li>マイナスで迷う →「かけて＋12，たして −7。2つとも同じ符号？」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>早い班には「タイルを14枚以内で使う長方形を，何種類作れる？」や，となりの班に長方形を見せて式を当てる対決。</li></ul>`;

module.exports = {
  id: 'tile1', no: 42, title: 'タイルで長方形づくり', kind: '数と式', grade: '中3', prep: 'はさみ・定規・鉛筆',
  lead: 'タイルで長方形ができれば，因数分解ができる',
  student: [p1, p2, p3],
  teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    /* 実寸（1＝10，x＝37）で，長方形の敷き詰めを全部調べる */
    const tiles = (a, b, c) => {
      const area = a * X * X + b * X * U + c * U * U;
      const len = v => { for (let i = 0; i * X <= v; i++) if ((v - i * X) % U === 0) return true; return false; };
      const sides = [];
      for (let w = U; w * w <= area; w++) if (area % w === 0 && len(w) && len(area / w)) sides.push([w, area / w]);
      return sides.some(([W, H]) => {
        const sky = [[0, W, 0]]; /* [左, 右, 高さ] */
        const left = { q: a, x: b, u: c };
        const merge = s => s.reduce((o, g) => { const l = o[o.length - 1]; if (l && l[2] === g[2]) l[1] = g[1]; else o.push([...g]); return o; }, []);
        const seen = new Set();
        const go = s => {
          if (!left.q && !left.x && !left.u) return true;
          const key = `${left.q},${left.x},${left.u}|${s}`; if (seen.has(key)) return false; seen.add(key);
          let k = 0; for (let i = 1; i < s.length; i++) if (s[i][2] < s[k][2]) k = i;
          const [l, r, h] = s[k];
          for (const [type, w, t] of [['q', X, X], ['x', X, U], ['x', U, X], ['u', U, U]]) {
            if (!left[type] || w > r - l || h + t > H) continue;
            left[type]--;
            const next = [...s.slice(0, k), [l, l + w, h + t], ...(l + w < r ? [[l + w, r, h]] : []), ...s.slice(k + 1)];
            const res = go(merge(next)); left[type]++;
            if (res) return true;
          }
          return false;
        };
        return go(sky);
      });
    };
    for (let b = 0; b <= 9; b++) for (let c = 0; c <= 14; c++) ok(tiles(1, b, c) === rects(b, c).length > 0, `敷き詰めと条件がちがう b=${b} c=${c}`);
    ok(tiles(...HARD), '2x²の長方形');
    for (const [b, c] of [EX, ...M1]) ok(rects(b, c).length === 1, 'ミッション1');
    ok(rects(6, 9)[0][0] === rects(6, 9)[0][1], '④は正方形');
    ok(bsFor(6).join() === '5,7' && !rects(4, 6).length, 'ミッション2');
    for (let c = 1; c <= 36; c++) ok(bsFor(c).join() === Array.from({ length: 40 }, (_, b) => b).filter(b => rects(b, c).length).join(), 'bsFor ' + c);
    ok(B12.join() === '11,20,27,32,35,36', 'x12');
    ok(HARD_ANS === '(2x＋1)(x＋3)' && [0, 1, 2, 5].every(x => 2 * x * x + 7 * x + 3 === (2 * x + 1) * (x + 3)), '②');
    for (const [b, c, p, q] of FINAL) ok(p + q === b && p * q === c, '③');
  },
};
