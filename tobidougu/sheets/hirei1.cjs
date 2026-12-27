const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly } = L;

/* ===== データ（本文・答え・verify はすべてここから作る） ===== */
/* てんびんの問題：L, R は [おもりg, 目もり]。null が「？」 */
const PZ = [
  { L: [[2, 3]], R: [[null, 3]] },
  { L: [[3, 4]], R: [[null, 2]] },
  { L: [[4, 3]], R: [[6, null]] },
  { L: [[6, 4]], R: [[8, null]] },
  { L: [[6, 3], [1, 6]], R: [[3, 4], [null, 6]] },
  { L: [[5, 6]], R: [[6, null], [3, null]] }, // ⑥は「全部見つける」
];
const SAMPLE = { L: [[3, 2]], R: [[2, 3]] };
const TA = { left: [3, 4], x: [1, 2, 3, 4, 6, 12] };      // 左は固定，右の重さ x，目もり y
const TB = { pl: 6, pr: 3, x: [1, 2, 3, 4, 5, 6] };       // 左の重さ x（目もり6），右の重さ y（目もり3）
const KA = TA.left[0] * TA.left[1], KB = TB.pl / TB.pr;
const BATTLE = { limit: 10, hooks: 6 };
const DMAX = 20;
const GEARS = [8, 12, 16, 24, 32, 40], TARGETS = [4, 6, 10], NG_TARGET = 9;
const G1 = [24, 8], G2 = [30, 10, 15], G2b = 40;
const GT = { drive: 24, x: [6, 8, 12, 24, 48] };

/* ===== 計算 ===== */
const sum = a => a.reduce((s, [w, p]) => s + w * p, 0);
function solvePz(z) {
  const unk = z.R.map((r, i) => [i, r[0] === null ? 'w' : r[1] === null ? 'p' : null]).filter(u => u[1]);
  const out = [];
  const rec = (k, R) => {
    if (k === unk.length) { if (sum(R) === sum(z.L) && new Set(R.map(r => r[1])).size === R.length) out.push(unk.map(([i, t]) => R[i][t === 'w' ? 0 : 1])); return; }
    const [i, t] = unk[k];
    for (let v = 1; v <= (t === 'w' ? 40 : 6); v++) rec(k + 1, R.map((r, j) => j === i ? (t === 'w' ? [v, r[1]] : [r[0], v]) : r));
  };
  rec(0, z.R.map(r => r.slice()));
  return out;
}
PZ.forEach(z => { z.sol = solvePz(z); });
const faces = d => [1, 2, 3, 4, 5, 6].filter(v => d % v === 0 && d / v <= BATTLE.hooks);
const SAFE = Array.from({ length: DMAX }, (_, i) => i + 1).filter(d => faces(d).length === 0);
const quads = t => { const r = []; for (const a of GEARS) for (const b of GEARS) for (const c of GEARS) for (const d of GEARS) if (new Set([a, b, c, d]).size === 4 && a * c === t * b * d) r.push([a, b, c, d]); return r; };
const frac = (n, d) => { const g = (a, b) => b ? g(b, a % b) : a; const k = g(n, d); n /= k; d /= k; return d === 1 ? `${n}` : `${n}/${d}`; };
/* バトルを何度も遊ばせて，点が入る間かくを調べる（smart=相手が取りにくい置き方をする） */
function simulate(smart, turns = 40000) {
  let s = 7; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const H = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
  let B = {}, scores = 0;
  for (let t = 0; t < turns; t++) {
    const w = 1 + Math.floor(rnd() * 6), d = Object.entries(B).reduce((a, [p, v]) => a + p * v, 0);
    const mv = H.filter(p => !(p in B) && Math.abs(d + p * w) <= BATTLE.limit);
    if (!mv.length) { B = {}; continue; }
    if (mv.some(p => d + p * w === 0)) { scores++; B = {}; continue; }
    let ch = mv;
    if (smart) {
      const risk = p => [1, 2, 3, 4, 5, 6].filter(v => H.some(q => q !== p && !(q in B) && d + p * w + q * v === 0)).length;
      const m = Math.min(...mv.map(risk)); ch = mv.filter(p => risk(p) === m);
    }
    B[ch[Math.floor(rnd() * ch.length)]] = w;
    if (Object.keys(B).length === 12) B = {};
  }
  return turns / scores;
}

/* ===== 図 ===== */
const halo = 'stroke="#fff" stroke-width="0.9" paint-order="stroke"';
function beam(z, { gap = 6.6, ans = null } = {}) {
  const W = gap * 12 + 14, H = 15.6, cx = W / 2, X = p => cx + p * gap, by = 5.6;
  let b = line(X(-6) - 3, by, X(6) + 3, by, 'stroke-width="1.1"') + poly([[cx, by + 0.5], [cx - 2.8, by + 5.2], [cx + 2.8, by + 5.2]], 'fill="#000"');
  for (let i = 1; i <= 6; i++) for (const s of [-1, 1]) b += line(X(s * i), by - 1.4, X(s * i), by + 1.4, 'stroke-width="0.35"') + text(X(s * i), 2.1, i, 2.9);
  const wt = (p, label, dash) => line(X(p), by, X(p), by + 3.6) + rect(X(p) - 3, by + 3.6, 6, 6, `rx="0.8" fill="${dash ? '#fff' : '#ddd'}" ${dash ? 'stroke-width="0.6" stroke-dasharray="1.1 0.7"' : ''}`) + text(X(p), by + 6.6, label, 3.7, 'font-weight="bold"');
  for (const [w, p] of z.L) b += wt(-p, w);
  let fl = 0;
  z.R.forEach(([w, p], i) => {
    if (p !== null) b += wt(p, w === null ? (ans ? ans[0] : '？') : w, w === null);
  });
  const free = z.R.filter(r => r[1] === null);
  if (free.length && !ans) b += free.map(([w], i) => rect(X(6) - 8 - (free.length - 1 - i) * 8 + 3, by + 4, 6, 6, 'rx="0.8" fill="#ddd"') + text(X(6) - 2 - (free.length - 1 - i) * 8, by + 7, w, 3.7, 'font-weight="bold"')).join('') + text(X(6) - free.length * 8 - 1, by + 7, 'どこ？', 3, `text-anchor="end" ${halo}`);
  if (free.length && ans) b += free.map(([w], i) => wt(ans[i], w)).join('');
  return svg(W, H, b);
}
const PZ_NO = ['①', '②', '③', '④', '⑤', '⑥'];
const pzAsk = (z, i) => i === 5 ? `⑥　6g と 3g をちがう目もりに。<b>全部</b>→` : `${PZ_NO[i]}　${z.R.some(r => r[0] === null) ? '？のおもりは（　　　）g' : `右の ${z.R[0][0]}g をつるす目もりは（　　　）`}`;
const pzCell = (z, i) => `<div class="col" style="flex:none;width:92mm;gap:0"><div class="small">${pzAsk(z, i)}</div>${beam(z)}</div>`;

/* 方眼グラフ */
function graph(cell, marks) {
  const n = 12, pad = 6, S = n * cell + pad * 2, X = i => pad + i * cell, Y = j => pad + (n - j) * cell;
  let b = '';
  for (let i = 0; i <= n; i++) b += line(X(i), Y(0), X(i), Y(n), 'stroke="#aaa" stroke-width="0.2"') + line(X(0), Y(i), X(n), Y(i), 'stroke="#aaa" stroke-width="0.2"');
  b += line(X(0), Y(0), X(n) + 2, Y(0), 'stroke-width="0.6"') + line(X(0), Y(0), X(0), Y(n) - 2, 'stroke-width="0.6"');
  for (let i = 1; i <= n; i++) b += text(X(i), Y(0) + 2.6, i, 2.5) + text(X(0) - 2.4, Y(i), i, 2.5);
  b += text(X(0) - 2.4, Y(0) + 2.6, 'O', 2.6) + text(X(n) + 3.6, Y(0), 'x', 3.4, 'font-style="italic"') + text(X(0) + 3, Y(n) - 3, 'y', 3.4, 'font-style="italic"');
  if (marks) {
    const curve = []; for (let x = KA / 12; x <= 12.001; x += 0.1) curve.push([X(x), Y(KA / x)]);
    b += poly(curve, 'stroke-width="0.5"', false) + line(X(0), Y(0), X(6), Y(6 * KB), 'stroke-width="0.5" stroke-dasharray="1.6 0.9"');
    for (const x of TA.x) b += circle(X(x), Y(KA / x), 1.2, 'fill="#fff" stroke-width="0.5"');
    for (const x of TB.x) b += text(X(x), Y(KB * x), '×', 4.6, `font-weight="bold" ${halo}`);
  }
  return svg(S, S, b);
}
const table = (xl, yl, xs, ys, show = [], w = 34) => `<table class="t" style="table-layout:fixed;line-height:1.35"><tr><th style="width:${w}mm">${xl}</th>${xs.map(x => `<td>${x}</td>`).join('')}</tr><tr style="height:7mm"><th>${yl}</th>${xs.map((x, i) => `<td>${show.includes(i) || show === 'all' ? ys[i] : ''}</td>`).join('')}</tr></table>`;

/* 歯車 */
function gearPath(cx, cy, z, m, phase = 0, o = '') {
  const r = m * z / 2, pts = [];
  for (let i = 0; i < z; i++) for (const [t, rr] of [[0, r - m * 0.8], [0.2, r + m * 0.8], [0.5, r + m * 0.8], [0.7, r - m * 0.8]]) { const a = phase + (i + t) * 2 * Math.PI / z; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  return poly(pts, `fill="#fff" stroke-width="0.3" ${o}`);
}
function gearRow(zs, m, names) {
  const rs = zs.map(z => m * z / 2), R0 = Math.max(...rs), H = 2 * R0 + 3 * m + 6;
  let x = rs[0] + 2 * m, b = '';
  const body = zs.map((z, i) => {
    if (i) x += rs[i - 1] + rs[i];
    const cy = R0 + 1.5 * m + 0.5;
    b += gearPath(x, cy, z, m, i % 2 ? Math.PI + Math.PI / z * 0.9 : 0) + circle(x, cy, 0.8, 'fill="#000"') + text(x, cy - 3, names[i], 3.6, `font-weight="bold" ${halo}`);
  });
  const W = Math.max(x + rs[rs.length - 1] + 2 * m + 2, 50);
  const off = (W - (x + rs[rs.length - 1] + 2 * m + 2)) / 2;
  return svg(W, H, `<g transform="translate(${L.f(off)} 0)">${b}</g>` + text(W / 2, H - 2, zs.map((z, i) => `${names[i]}＝歯${z}`).join('　'), 3.1));
}

/* バトルの盤 */
function battleBeam(n) {
  const bw = 13, W = 188, cx = W / 2, H = 17;
  let b = text(1, 15.2, `第${n}盤`, 3.4, 'text-anchor="start" font-weight="bold"') + poly([[cx, 12.6], [cx - 3, 16.8], [cx + 3, 16.8]], 'fill="#000"') + line(cx - 6 * (bw + 1) - 4, 12.4, cx + 6 * (bw + 1) + 4, 12.4, 'stroke-width="1"');
  for (let i = 1; i <= 6; i++) for (const s of [-1, 1]) {
    const x = cx + s * (i * (bw + 1) - 4);
    b += text(x, 2.4, i, 3.2, 'font-weight="bold"') + rect(x - bw / 2, 4.6, bw, 7.8, 'rx="1" fill="#fff"');
  }
  return svg(W, H, b);
}

/* ===== 生徒用 ===== */
const page1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center;gap:2mm"><div class="col small" style="gap:0.3mm;line-height:1.55"><h3 style="margin:0">ルール：てんびんがつり合うのは？</h3>
<div>真ん中（▲）から左右に <b>目もり 1〜6</b>。そこにおもり（数は重さ g）をつるす。</div>
<div>1つのおもりの「かたむける力」＝<b>重さ × 目もり</b></div>
<div>左の力の合計と右の力の合計が<b>等しいとつり合う</b>。大きいほうが下がる。</div></div>
<div style="width:93mm">${beam(SAMPLE)}<div class="small center">左 ${SAMPLE.L[0].join('×')}＝${sum(SAMPLE.L)}　右 ${SAMPLE.R[0].join('×')}＝${sum(SAMPLE.R)}　→ つり合う！</div></div></div></div>
<h2>ミッション1　つり合わせろ</h2>
<div style="display:grid;grid-template-columns:92mm 92mm;justify-content:space-between;row-gap:1mm">${PZ.map(pzCell).join('')}</div>
<div class="small" style="text-align:right">⑥の答え（6g の目もり，3g の目もり）＝（　　　　　　　　　　　　　　　　　　　　）</div>
<h2>ミッション2　表からきまりを見つけろ</h2>
<div class="row" style="gap:4mm">
<div class="col" style="gap:1mm"><div class="small" style="line-height:1.45;min-height:13mm"><b>表A</b>：左は ${TA.left[0]}g を目もり ${TA.left[1]} につるしたまま。右の <b>x</b>g を目もり <b>y</b> につるすとつり合う。（目もりが12まである長いてんびん）</div>
${table('x（g）', 'y（目もり）', TA.x, TA.x.map(x => KA / x), [], 22)}</div>
<div class="col" style="gap:1mm"><div class="small" style="line-height:1.45;min-height:13mm"><b>表B</b>：左は目もり ${TB.pl}，右は目もり ${TB.pr} に固定。左に <b>x</b>g をつるしたとき，右に <b>y</b>g をつるすとつり合う。</div>
${table('x（左の g）', 'y（右の g）', TB.x, TB.x.map(x => KB * x), [], 22)}</div></div>
<div class="row" style="gap:2mm">${graph(7)}
<div class="col small" style="gap:1.6mm;line-height:1.95">
<div>グラフに表Aを ○，表Bを × で打とう。</div>
<div><b>表A</b>　x が2倍，3倍になると，<br>y は（　　）倍，（　　）倍。<br>x×y はいつも（　　）。<br>y＝（　　　　　　）<br>この関係の名前（　　　　　）</div>
<div><b>表B</b>　x が2倍，3倍になると，<br>y は（　　）倍，（　　）倍。<br>y÷x はいつも（　　）。<br>y＝（　　　　　　）<br>この関係の名前（　　　　　）</div>
<div>グラフの形のちがい</div><div class="write" style="height:14mm"></div></div></div>`;

const diffTable = `<table class="t" style="table-layout:fixed;line-height:1.3"><tr><th style="width:38mm">左右の差</th>${Array.from({ length: DMAX }, (_, i) => `<td style="padding:0">${i + 1}</td>`).join('')}</tr><tr style="height:7mm"><th style="font-size:8pt;padding:0.3mm">取れる目は何こ？</th>${'<td style="padding:0"></td>'.repeat(DMAX)}</tr></table>`;

const page2 = `<div style="display:flex;flex-direction:column;gap:1.7mm">
<h2>ミッション3　てんびんバトル（2人・10分）</h2>
<div class="rule small" style="line-height:1.5;padding:1.2mm 3mm"><ol>
<li>じゃんけんで先攻を決め，交代でさいころを1回ふる。出た目が<b>おもりの重さ</b>。盤の<b>あいている□に1つ</b>その数を書く（左右どちらでもよい）。</li>
<li>置いたあとの<b>左右の力の差が ${BATTLE.limit} をこえる置き方はできない</b>。置ける□があれば，必ず置く。</li>
<li>置いて<b>ぴったりつり合ったら</b>，置いた人が<b>その盤のおもりの個数だけ点</b>をとる。次の盤へ（次の番は相手）。</li>
<li>置ける□がない，または12この□が全部うまったら，だれも点をとらず次の盤へ。盤は消してまた使う。</li>
<li>10分で終了。合計点の多いほうが勝ち（同点は引き分け）。</li></ol></div>
${[1, 2, 3].map(battleBeam).join('')}
<div class="small">点の記録　自分：　　　　　　　　　　　　　　　合計（　　）点　／　相手：　　　　　　　　　　　　　　　合計（　　）点</div>
<div class="small"><b>必勝のカギ</b>　□が全部あいているとする。次の人がつり合わせられる目は何こ？（例：差4 → 1・2・4の目で3こ）</div>
${diffTable}
<div class="small">どの目でもつり合わせられない「安全な差」は（　　　　　　　　　　　　　　　　　　　　　）</div>
<h2>ミッション4　歯車の設計士</h2>
<div class="small" style="line-height:1.45">かみ合う歯車は<b>反対向き</b>に回る。かみ合い目を通る歯の数は同じなので，<b>（歯の数）×（回転数）が等しい</b>。同じじくに重ねた2まいは，いっしょに回る。</div>
<div class="row" style="gap:2mm">
<div style="width:62mm">${gearRow(G1, 0.72, ['A', 'B'])}<div class="small" style="line-height:1.8">(1) Aを右回りに1回<br>→ Bは（　　）回りに（　　）回</div></div>
<div class="col" style="gap:0">${gearRow(G2, 0.72, ['A', 'B', 'C'])}<div class="small" style="line-height:1.8">(2) Aを右回りに1回 → Cは（　　）回りに（　　）回<br>Bを歯${G2b}にかえると，Cは（　　）回　→ 気づき（　　　　　　　　）</div></div></div>
<div class="small">(3) 歯${GT.drive}のAを1回まわす。かみ合う相手の歯の数を x，相手の回転数を y とする。　y＝（　　　　　）　関係の名前（　　　　　）</div>
${table('x（相手の歯の数）', 'y（相手の回転数）', GT.x, GT.x.map(x => frac(GT.drive, x)))}
<div class="small" style="line-height:1.55">(4) 歯の数 <b>${GEARS.join('，')}</b> の6まいから4まい選ぶ（各1まい）。AがBを回し，<b>Bと同じじくのC</b>がDを回す。Aを1回まわすと，Dがちょうど次の回数だけ回るようにしよう。</div>
<div class="row" style="gap:4mm">${[TARGETS.slice(0, 2), [TARGETS[2], NG_TARGET]].map(ts => `<table class="t" style="table-layout:fixed;line-height:1.3"><tr><th style="width:26mm">Dの回転</th><th>A</th><th>B</th><th>C</th><th>D</th></tr>${ts.map(t => `<tr style="height:7mm"><td>${t === NG_TARGET ? `★${t}回は？` : `${t}回`}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>`).join('')}</div>
<div class="small">ふり返り（ひとこと）</div><div class="write" style="height:8mm"></div></div>`;

/* ===== 先生用 ===== */
const pzAns = (z, i) => i === 5 ? z.sol.map(s => `(6g→${s[0]}，3g→${s[1]})`).join(' ') : `${z.sol[0][0]}${z.R.some(r => r[0] === null) ? 'g' : '（目もり）'}`;
const teacher1 = `
<div class="box small"><b>ねらい</b>：てんびん（重さ×目もり）と歯車（歯数×回転数）という「積が一定」の場面で，反比例を表・式・グラフでとらえる。片方を固定して他方が同じ比で増える場面（表B）と比べて比例との違いをはっきりさせる。さいころ対戦では「積がDになる（目, 目もり）の組」を何度も考える。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆，定規，さいころ（ペアに1個）。あれば最初に，鉛筆を支点にした定規と1円玉（1g）でつり合いを見せる。</div>
<table class="t" style="line-height:1.4"><tr><th style="width:22mm">時間</th><th>流れ</th></tr>
<tr><td>0〜4分</td><td class="l">ルール説明。黒板に目もりをかいて「2の所に3g。反対側の3の所に何g？」</td></tr>
<tr><td>4〜11分</td><td class="l">ミッション1（①〜⑥）。早い人は⑥を全部さがす。</td></tr>
<tr><td>11〜22分</td><td class="l">ミッション2。表→グラフ→式。最後に「比例」「反比例」の名前を全体で確認。</td></tr>
<tr><td>22〜33分</td><td class="l">ミッション3（対戦10分）。終わったら点を聞いて拍手。</td></tr>
<tr><td>33〜37分</td><td class="l">「必勝のカギ」の表を2人でうめ，安全な差を発表。</td></tr>
<tr><td>37〜47分</td><td class="l">ミッション4（歯車）。(4)は班で分担して試す。</td></tr>
<tr><td>47〜50分</td><td class="l">「てんびんの表Aと歯車(3)の共通点は？」を聞いてふり返り。</td></tr></table>
<h2>ミッション1の答え（⑥の図は答えの1つ）</h2>
<div style="display:grid;grid-template-columns:92mm 92mm;justify-content:space-between">${PZ.map((z, i) => `<div><div class="small"><b>${PZ_NO[i]}　${pzAns(z, i)}</b></div>${beam(z, { gap: 5.4, ans: z.sol[i === 5 ? 1 : 0] })}</div>`).join('')}</div>
<h2>ミッション2の答え</h2>
<div class="row"><div class="col" style="gap:0.5mm"><div class="small">表A</div>${table('x', 'y', TA.x, TA.x.map(x => KA / x), 'all', 12)}</div><div class="col" style="gap:0.5mm"><div class="small">表B</div>${table('x', 'y', TB.x, TB.x.map(x => KB * x), 'all', 12)}</div></div>
<div class="row" style="gap:4mm">${graph(4.6, true)}<div class="col small" style="gap:1.5mm">
<div><b>表A</b>：1/2倍，1/3倍。x×y＝${KA}。y＝${KA}/x。<b>反比例</b>。</div>
<div><b>表B</b>：2倍，3倍。y÷x＝${KB}。y＝${KB}x。<b>比例</b>。</div>
<div>グラフ：反比例は右下がりの<b>曲線</b>（軸にくっつかない），比例は原点を通る<b>直線</b>。図の×は表B，○は表A。</div></div></div>`;

const gearAns = t => { const q = quads(t); const sample = q.find(s => s[0] > s[1] && s[2] > s[3]) || q[0]; return { n: q.length, sample }; };
const teacher2 = `
<h2>ミッション3　「安全な差」の表（□が全部あいているとき）</h2>
<table class="t" style="table-layout:fixed;line-height:1.3">${[[0, 10], [10, 20]].map(([a, b]) => `<tr><th style="width:24mm">差</th>${Array.from({ length: b - a }, (_, i) => `<td>${a + i + 1}</td>`).join('')}</tr><tr><th>取れる目</th>${Array.from({ length: b - a }, (_, i) => `<td>${faces(a + i + 1).length}</td>`).join('')}</tr>`).join('')}</table>
<div class="box small">安全な差（取れる目が0こ）は <b>${SAFE.join('，')}</b>。対戦では差は${BATTLE.limit}までなので，使えるのは <b>${SAFE.filter(d => d <= BATTLE.limit).join('，')}</b> だけ。「差 D になる（目, 目もり）の組」は 目×目もり＝D，つまり <b>反比例の表</b>の整数の点を数えている。<br>
<b>作戦の例</b>：つり合わせられるときは取る。取れないときは，次の人が出すと取れる目の数が少ない差を残す（差6は 1・2・3・6 の4つで危ない。差7は0こ）。ただし□がうまると変わるので，盤を見て考える。<br>
<b>目安</b>：コンピュータで何度も遊ばせると，点が入るのは平均 約${Math.round(simulate(true))}回の番に1回（守りを考えて置くとき）〜約${Math.round(simulate(false))}回に1回（置けるところに適当に置くとき。ただし取れるときは取る）。</div>
<h2>ミッション4の答え</h2>
<table class="t"><tr><th style="width:12mm">番号</th><th>答え</th></tr>
<tr><td>(1)</td><td class="l">${G1[0]}×1＝${G1[1]}×（回数）より <b>左回りに ${frac(G1[0], G1[1])}回</b></td></tr>
<tr><td>(2)</td><td class="l"><b>右回りに ${frac(G2[0], G2[2])}回</b>。歯${G2b}にかえても <b>${frac(G2[0], G2[2])}回</b>（向きも同じ）。まん中の歯車の歯数は回転数に関係しない（向きを変える役）。</td></tr>
<tr><td>(3)</td><td class="l">y は順に ${GT.x.map(x => frac(GT.drive, x)).join('，')}。<b>y＝${GT.drive}/x（反比例）</b></td></tr>
<tr><td>(4)</td><td class="l">Dの回転数＝(A÷B)×(C÷D)。例　${TARGETS.map(t => { const a = gearAns(t); return `<b>${t}回</b>：A${a.sample[0]}，B${a.sample[1]}，C${a.sample[2]}，D${a.sample[3]}（全部で${a.n}通り）`; }).join('／')}<br>
★<b>${NG_TARGET}回は作れない</b>（4まいの選び方${6 * 5 * 4 * 3}通りを全部調べた）。理由：(A×C)÷(B×D)＝9 には 3 が2つ必要で，3の倍数は12と24だけ。だから A,C は12と24で積は${12 * 24}。B×D は ${12 * 24 / NG_TARGET} でなければならないが，残りの歯車の積はいちばん小さくても ${8 * 16}。</td></tr></table>
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:66mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">重さと目もりをたして考える（例：2＋3）</td><td class="l">「ルールは×。左の力はいくつ？右はいくつになればいい？」</td></tr>
<tr><td class="l">⑤⑥で，2つのおもりの力を合計しない</td><td class="l">「おもりごとに力を出して，左右それぞれで合計しよう」</td></tr>
<tr><td class="l">表Aで y＝12−x などと考える</td><td class="l">「x×y を全部の列で計算してごらん」</td></tr>
<tr><td class="l">歯車の回転数を「歯の数の差」で考える</td><td class="l">「Aが1回まわると，かみ合い目を何こ歯が通る？Bは何こ通ると1回？」</td></tr>
<tr><td class="l">(4)で当てずっぽうになる</td><td class="l">「4回＝2回×2回，6回＝3回×2回のように，2段に分けて考えよう」</td></tr></table>
<div class="box small"><b>盛り上げ方</b>：対戦の前に「差7を残せるとどうなる？」とだけ予告し，答えは対戦後に表で確かめる。歯車は「自転車のギア」の話をすると，重い・速いの感覚と結びつく。</div>`;

module.exports = {
  id: 'hirei1', no: 33, title: 'てんびんと歯車バトル', kind: '関数', grade: '中1', prep: '鉛筆・定規・さいころ（ペアに1個）',
  lead: 'つり合いと歯車で比例・反比例を見つけろ',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    if (sum(SAMPLE.L) !== sum(SAMPLE.R)) bad('見本がつり合わない');
    PZ.forEach((z, i) => { if (i < 5 && z.sol.length !== 1) bad(`${PZ_NO[i]} の答えが ${z.sol.length} 通り`); });
    if (PZ[5].sol.length !== 3) bad(`⑥は ${PZ[5].sol.length} 通り`);
    TA.x.forEach(x => { const y = KA / x; if (!Number.isInteger(y) || y > 12 || x * y !== sum([TA.left])) bad('表Aがおかしい'); });
    TB.x.forEach(x => { const y = KB * x; if (x * TB.pl !== y * TB.pr || y > 12) bad('表Bがおかしい'); });
    if (SAFE.join() !== '7,11,13,14,17,19') bad('安全な差 ' + SAFE);
    TARGETS.forEach(t => { if (!quads(t).length) bad(`${t}回が作れない`); });
    if (quads(NG_TARGET).length) bad(`${NG_TARGET}回が作れてしまう`);
    const a = simulate(true), b = simulate(false);
    if (!(a < 16 && b < 8)) bad(`点が入りにくい ${a.toFixed(1)} ${b.toFixed(1)}`);
  },
};
