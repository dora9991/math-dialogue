/* はさみで切るパズル：7まいの形（タングラム）で面積ぴったり */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f } = L;

/* ───── 7まいのピース（1辺4の正方形を切ったもの。座標は左下が原点，上が＋） ───── */
const SET = [
  { k: 'L', name: '大', P: [[0, 0], [2, 2], [0, 4]] },
  { k: 'L', name: '大', P: [[0, 4], [4, 4], [2, 2]] },
  { k: 'M', name: '中', P: [[2, 0], [4, 0], [4, 2]] },
  { k: 'S', name: '小', P: [[4, 2], [4, 4], [3, 3]] },
  { k: 'Q', name: '正', P: [[2, 2], [3, 1], [4, 2], [3, 3]] },
  { k: 'S', name: '小', P: [[2, 2], [1, 1], [3, 1]] },
  { k: 'P', name: '平', P: [[0, 0], [2, 0], [3, 1], [1, 1]] },
];
const SHAPE = {}, COUNT = {}, NAME = {};
for (const p of SET) { SHAPE[p.k] = SHAPE[p.k] || p.P; COUNT[p.k] = (COUNT[p.k] || 0) + 1; NAME[p.k] = p.name; }
const FULL = { L: '大きい三角形', M: '中の三角形', S: '小さい三角形', Q: '正方形', P: '平行四辺形' };

/* ───── しきつめの道具：1マスを対角線で4つの小三角形(0下 1右 2上 3左)に分けて数える ───── */
const inPoly = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const CEN = [[.5, 1 / 6], [5 / 6, .5], [.5, 5 / 6], [1 / 6, .5]];
function cells(polys) {
  const out = new Set(), all = polys.flat(), xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  for (let i = Math.floor(Math.min(...xs)); i < Math.max(...xs); i++) for (let j = Math.floor(Math.min(...ys)); j < Math.max(...ys); j++) for (let q = 0; q < 4; q++) { const c = [i + CEN[q][0], j + CEN[q][1]]; if (polys.some(P => inPoly(c, P))) out.add(`${i},${j},${q}`); }
  return out;
}
const SYM = [([x, y]) => [x, y], ([x, y]) => [-y, x], ([x, y]) => [-x, -y], ([x, y]) => [y, -x], ([x, y]) => [-x, y], ([x, y]) => [y, x], ([x, y]) => [x, -y], ([x, y]) => [-y, -x]];
const ORI = {};
for (const [k, P] of Object.entries(SHAPE)) {
  const seen = new Set(); ORI[k] = [];
  for (const s of SYM) {
    const Q = P.map(s), mx = Math.min(...Q.map(p => p[0])), my = Math.min(...Q.map(p => p[1])), R = Q.map(p => [p[0] - mx, p[1] - my]);
    const c = [...cells([R])].map(t => t.split(',').map(Number)), key = c.map(String).sort().join(';');
    if (!seen.has(key)) { seen.add(key); ORI[k].push({ poly: R, cells: c }); }
  }
}
/* target（小三角形の集まり）を，ピース have でちょうどうめる置き方を1つさがす */
function solve(target, have = COUNT) {
  const T = [...target].map(t => t.split(',').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  const need = Object.entries(have).reduce((s, [k, n]) => s + n * ORI[k][0].cells.length, 0);
  if (T.length !== need) return null;
  const free = new Set(target), left = { ...have }, placed = [];
  const rec = () => {
    const first = T.find(t => free.has(t.join(',')));
    if (!first) return true;
    for (const k in left) {
      if (!left[k]) continue;
      for (const o of ORI[k]) for (const c of o.cells) {
        if (c[2] !== first[2]) continue;
        const dx = first[0] - c[0], dy = first[1] - c[1], keys = o.cells.map(d => `${d[0] + dx},${d[1] + dy},${d[2]}`);
        if (!keys.every(x => free.has(x))) continue;
        keys.forEach(x => free.delete(x)); left[k]--; placed.push({ k, P: o.poly.map(p => [p[0] + dx, p[1] + dy]) });
        if (rec()) return true;
        placed.pop(); left[k]++; keys.forEach(x => free.add(x));
      }
    }
    return false;
  };
  return rec() ? placed : null;
}

/* ───── 長さと周 ───── */
const sideOf = (a, b) => { const dx = Math.abs(b[0] - a[0]), dy = Math.abs(b[1] - a[1]); if (dx && dy && dx !== dy) throw new Error('45度でない辺'); return dx && dy ? [0, dx] : [dx + dy, 0]; };
const perimeter = P => P.reduce((s, p, i) => { const [n, r] = sideOf(p, P[(i + 1) % P.length]); return [s[0] + n, s[1] + r]; }, [0, 0]);
const R2 = '<span style="white-space:nowrap"><span style="font-family:\'DejaVu Sans\',sans-serif">√</span><span style="border-top:0.09em solid #000;padding:0 0.06em">2</span></span>';
const surd = ([n, r]) => [n ? String(n) : '', r ? (r === 1 ? '' : r) + R2 : ''].filter(Boolean).join('＋');
const approx = ([n, r]) => (n + r * Math.SQRT2).toFixed(1);
const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/* ───── 凸な形（へこみのない形）を全部さがす ───── */
const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
let CONVEX = null;
function convex13() {
  if (CONVEX) return CONVEX;
  const canon = P => SYM.map(s => { const Q = P.map(s), mx = Math.min(...Q.map(p => p[0])), my = Math.min(...Q.map(p => p[1])); return Q.map(p => (p[0] - mx) + ',' + (p[1] - my)).sort().join(' '); }).sort()[0];
  const found = new Map(), N = 16;
  for (let a = 0; a <= N; a++) for (let b = 0; b <= 8; b++) for (let c = 0; c <= N; c++) for (let d = 0; d <= 8; d++) for (let e = 0; e <= N; e++) for (let g0 = 0; g0 <= 8; g0++) {
    /* 8方向の辺の長さ l0…l7。ひと回りして戻る条件から l6,l7 が決まる */
    const h = d + e + g0 - a - b; if (h < 0) continue; const g = b + c + d - g0 - h; if (g < 0) continue;
    const l = [a, b, c, d, e, g0, g, h]; let x = 0, y = 0, A = 0; const P = [];
    for (let i = 0; i < 8; i++) if (l[i]) { P.push([x, y]); const nx = x + DIR[i][0] * l[i], ny = y + DIR[i][1] * l[i]; A += x * ny - nx * y; x = nx; y = ny; }
    if (A !== 32 || P.length < 3) continue;
    const k = canon(P); if (!found.has(k)) found.set(k, P);
  }
  const out = [];
  for (const P of found.values()) { const s = solve(cells([P])); if (s) out.push({ P, sol: s }); }
  out.sort((u, v) => { const p = w => { const [n, r] = perimeter(w.P); return n + r * Math.SQRT2; }; return p(u) - p(v) || u.P.length - v.P.length; });
  return CONVEX = { all: found.size, out };
}

/* ───── お題のシルエット（1目もりは同じ。面積はどれも16） ───── */
const SIL = [
  ['すなどけい', 1, [[[0, 0], [6, 0], [4, 2], [6, 4], [0, 4], [2, 2]]]],
  ['ふね', 1, [[[2, 0], [6, 0], [8, 2], [6, 2], [4, 4], [2, 2], [0, 2]]]],
  ['もみの木', 2, [[[0, 0], [4, 0], [3, 1], [3, 3], [5, 3], [2, 6], [-1, 3], [1, 3], [1, 1]]]],
  ['ロケット', 2, [[[-1, 0], [5, 0], [3, 2], [3, 4], [4, 4], [2, 6], [0, 4], [1, 4], [1, 2]]]],
  ['かんむり', 2, [[[1, 0], [5, 0], [6, 1], [6, 3], [5, 2], [3, 4], [1, 2], [0, 3], [0, 1]]]],
  ['きつね', 2, [[[1, 3], [1, 1], [2, 1], [3, 0], [4, 1], [5, 1], [5, 3], [6, 4], [5, 5], [4, 4], [2, 4], [1, 5], [0, 4]]]],
  ['ほね', 3, [[[1, 2], [1, 0], [2, 1], [6, 1], [7, 0], [7, 2], [8, 3], [7, 4], [6, 3], [2, 3], [1, 4], [0, 3]]]],
  ['やじるし', 3, [[[1, 4], [1, 0], [3, 0], [3, 4], [4, 3], [4, 5], [3, 6], [1, 6], [0, 5], [0, 3]]]],
];
/* 周の長さくらべの4つ */
const PERI = [
  ['ア', '正方形', [[0, 0], [4, 0], [4, 4], [0, 4]]],
  ['イ', '長方形', [[4, 0], [6, 2], [2, 6], [0, 4]]],
  ['ウ', '六角形', [[3, 0], [5, 2], [5, 4], [4, 5], [2, 5], [0, 3]]],
  ['エ', '三角形', [[0, 0], [8, 0], [4, 4]]],
];

/* ───── 図をかく ───── */
const bbox = polys => { const a = polys.flat(); return [Math.min(...a.map(p => p[0])), Math.min(...a.map(p => p[1])), Math.max(...a.map(p => p[0])), Math.max(...a.map(p => p[1]))]; };
const centroid = P => { let x = 0, y = 0, a = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / (3 * a), y / (3 * a)]; };
function draw(polys, u, { fill = '#ccc', stroke = 0.45, labels = null, dots = false, pad = 1.5 } = {}) {
  const [x0, y0, x1, y1] = bbox(polys), w = (x1 - x0) * u + pad * 2, h = (y1 - y0) * u + pad * 2;
  const X = x => pad + (x - x0) * u, Y = y => pad + (y1 - y) * u;
  let s = polys.map(P => poly(P.map(p => [X(p[0]), Y(p[1])]), `fill="${fill}" stroke-width="${stroke}"`)).join('');
  if (dots) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) s += circle(X(x), Y(y), 0.45, 'fill="#000" stroke="none"');
  if (labels) polys.forEach((P, i) => { const c = centroid(P); s += text(X(c[0]), Y(c[1]), labels[i], Math.min(u * 0.55, 7)); });
  return svg(w, h, s);
}
/* お題：すきまの線が出ないように，ひと続きの形をぬる */
const silhouette = (polys, u) => draw(polys, u, { fill: '#bbb', stroke: 0.35 });
/* 切り取り用の正方形（1目もり u mm） */
const cutSheet = u => draw(SET.map(p => p.P), u, { fill: '#fff', stroke: 0.6, labels: SET.map(p => p.name), pad: 0.5 });

/* ピースの図に，辺の長さの（　）をつける */
function pieceWithBlanks(k, u) {
  const P = SHAPE[k], shape = { L: [[0, 0], [4, 0], [2, 2]], M: [[0, 0], [2, 0], [2, 2]], S: [[0, 0], [2, 0], [1, 1]], Q: [[1, 0], [2, 1], [1, 2], [0, 1]], P: P }[k];
  const [x0, y0, x1, y1] = bbox([shape]), padX = 7.5, padY = 5.5, w = (x1 - x0) * u + padX * 2, h = (y1 - y0) * u + padY * 2;
  const Q = shape.map(p => [padX + (p[0] - x0) * u, padY + (y1 - p[1]) * u]);
  let s = poly(Q, 'fill="#ddd" stroke-width="0.5"');
  const g = [Q.reduce((a, p) => a + p[0], 0) / Q.length, Q.reduce((a, p) => a + p[1], 0) / Q.length];
  const sides = k === 'Q' || k === 'P' ? (k === 'Q' ? [0] : [0, 1]) : [0, 1, 2];
  for (const i of sides) {
    const a = Q[i], b = Q[(i + 1) % Q.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [m[0] - g[0], m[1] - g[1]], len = Math.hypot(...d) || 1;
    s += text(m[0] + d[0] / len * 4.2, m[1] + d[1] / len * 3.4, '(　)', 3.4);
  }
  return svg(w, h, s);
}

/* ───── 生徒用 ───── */
const cap = (t, s) => `<div style="text-align:center;line-height:1.35">${s}<div style="font-size:9.5pt">${t}</div></div>`;
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:1mm;font-size:10pt">
<p>● 3ページ目の正方形を，<b>線にそって7まいに切る</b>。</p>
<p>● お題の形を，<b>7まい全部</b>を使って作る。<b>重ねない・すき間を作らない</b>。回しても，<b>裏返してもよい</b>。</p>
<p>● 元の正方形の1辺を <b>4</b> とする（右の図の点線の1目もりが 1）。</p></div>
<div style="flex:none;text-align:center">${(() => { const u = 9, pad = 3; let s = SET.map(p => poly(p.P.map(q => [pad + q[0] * u, pad + (4 - q[1]) * u]), 'fill="#fff" stroke-width="0.55"')).join(''); for (let i = 1; i < 4; i++) s += line(pad + i * u, pad, pad + i * u, pad + 4 * u, 'stroke="#999" stroke-width="0.2" stroke-dasharray="0.8 0.8"') + line(pad, pad + i * u, pad + 4 * u, pad + i * u, 'stroke="#999" stroke-width="0.2" stroke-dasharray="0.8 0.8"'); SET.forEach(p => { const c = centroid(p.P); s += text(pad + c[0] * u, pad + (4 - c[1]) * u, p.name, 3.8, 'font-weight="bold"'); }); return svg(4 * u + pad * 2, 4 * u + pad * 2, s); })()}<div class="small">大2・中1・小2・正1・平1</div></div></div></div>
<h2>ミッション1　小さい三角形2まいで，3つの形を作れ</h2>
<div class="row" style="justify-content:space-around;align-items:flex-end">
${cap('正方形　□できた', draw([SHAPE.Q], 13))}${cap('中の三角形　□できた', draw([[[0, 0], [2, 0], [2, 2]]], 13))}${cap('平行四辺形　□できた', draw([SHAPE.P], 13))}</div>
<p>だから，正方形・中の三角形・平行四辺形の面積は，どれも小さい三角形の（　　）こ分。</p>
<h2>ミッション2　面積をつきとめろ（元の正方形の面積は 4×4＝16）</h2>
<table class="t"><tr><th style="width:36mm">ピース</th><th>大きい三角形</th><th>中の三角形</th><th>小さい三角形</th><th>正方形</th><th>平行四辺形</th></tr>
<tr><th>まい数</th><td>2</td><td>1</td><td>2</td><td>1</td><td>1</td></tr>
<tr><th>1まいの面積</th>${'<td style="height:8mm"></td>'.repeat(5)}</tr>
<tr><th>元の正方形の何分のいくつ</th>${'<td style="height:8mm"></td>'.repeat(5)}</tr></table>
<p class="small">確かめ：（大）×2＋（中）＋（小）×2＋（正）＋（平）＝（　　　）→ 16 になる？</p>
<h2>ミッション3　辺の長さを（　）に書こう（${R2} が出てくる）</h2>
<div class="row" style="justify-content:space-between;align-items:flex-end;gap:0.5mm">${['L', 'M', 'S', 'Q', 'P'].map(k => cap(FULL[k], pieceWithBlanks(k, k === 'L' ? 8.4 : 8))).join('')}</div>
<div class="box" style="line-height:1.9"><span class="small">ヒント：正方形のピースは面積が2。だから1辺は，2回かけて2になる数。ほかの辺は，ピースを重ねて長さをくらべる。</span><br>
7まいの辺の長さは，全部で（　　）種類。そのうち ${R2} をふくむ長さは（　　　　　　　　　　）。</div>`;

const p2 = `
<h2>ミッション4　お題の形を作れ！（作れたら，ピースの線をかき写す。★は点数）</h2>
<p class="small"><b>早作り対戦</b>：2人が同じお題を同時に作る。先に作って「できた！」と言った人に，相手が確かめてから★の数の点。3分でだれも作れなければ次へ。8問終わるか時間になったら，点の多い方の勝ち（同点は引き分け）。</p>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1mm 1mm;align-items:end">${SIL.map(([n, st, polys], i) => cap(`${i + 1}. ${n}　${'★'.repeat(st)}<br>勝ち（　　）`, silhouette(polys, 5.6))).join('')}</div>
<h2>ミッション5　面積は同じ16。まわりの長さがいちばん短いのは？</h2>
<div class="row" style="justify-content:space-between;align-items:flex-end">${PERI.map(([k, n, P]) => cap(`<b>${k}</b> ${n}<br>周＝（　　　　　）`, draw([P], 5, { dots: true }))).join('')}</div>
<p>予想（　　）→ 計算（${R2}≒1.41）して，短い順に　（　　）＜（　　）＜（　　）＜（　　）</p>
<h2>ミッション6　「へこみのない形」は全部で13こ。何こ作れる？</h2>
<p class="small">正方形もその1つ。7まい全部で作り，下の点の上にかこう（へこみがある形・同じ形を回しただけのものは数えない）。作れた数（　　　）こ</p>
<div>${(() => { let s = ''; const c = 7, nx = 25, ny = 5; for (let x = 0; x <= nx; x++) for (let y = 0; y <= ny; y++) s += circle(3 + x * c, 3 + y * c, 0.55, 'fill="#000" stroke="none"'); return svg(nx * c + 6, ny * c + 6, s); })()}</div>
<div class="box small" style="line-height:1.9">早く作るコツ：（　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　）<br>ふり返り：面積と周の長さについて気づいたこと　（　　　　　　　　　　　　　　　　　　　　）</div>`;

const p3 = `
<p class="center"><b>切り取り用</b>（太い線にそって切る。<b>厚紙に印刷</b>するか，厚紙にはってから切ると使いやすい。2人で1枚。1まい目はAさん，2まい目はBさん）</p>
<div style="display:flex;flex-direction:column;gap:6mm;align-items:center">${cutSheet(29)}${cutSheet(29)}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜7分', 'はさみで切る（印刷は片面）。切りながら「7まいの形の名前」を確認。ルール。'],
  ['7〜13分', 'ミッション1。全員ができる。「3つの形は面積が同じ」に気づかせる。'],
  ['13〜20分', 'ミッション2・3。小さい三角形を重ねて数える。√2 は正方形ピースから。'],
  ['20〜35分', 'ミッション4 早作り対戦。★1から順に。解けないペアには「大きい三角形2まいの場所」を1か所だけ教える。'],
  ['35〜41分', 'ミッション5（予想→計算）。「面積が同じでも周はちがう」。'],
  ['41〜48分', 'ミッション6（13この形さがし）。黒板に「見つけた形」を1つずつかき足していく。'],
  ['48〜50分', 'ピースを袋かクリップでまとめる。ふり返り。'],
];
const pieceLen = () => ['L', 'M', 'S', 'Q', 'P'].map(k => {
  const P = SHAPE[k], sides = P.map((p, i) => sideOf(p, P[(i + 1) % P.length])).map(surd);
  return `<tr><th>${FULL[k]}</th><td>${area(P)}</td><td>${area(P) === 4 ? '1/4' : area(P) === 2 ? '1/8' : '1/16'}</td><td class="l">${sides.join('，')}</td></tr>`;
}).join('');
const t1 = () => `
<div class="box"><b>ねらい</b>：形を変えても面積は変わらないことを手で確かめる。面積の関係（1/4，1/8，1/16）と ${R2} をふくむ長さ，周の長さの比較。凸な図形（へこみのない形）を調べる。<br>
<b>準備</b>：1・2ページは1人1枚（両面）。<b>3ページ目は片面で厚紙に印刷し，ペアに1枚</b>（2人分）。はさみ。あれば小袋。平方根を学んだあと。面積の部分（ミッション1・2・4・6）は中1・2でもできる。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1の答え</h2>
<div class="row" style="justify-content:space-around;align-items:flex-end">${[SHAPE.Q, [[0, 0], [2, 0], [2, 2]], SHAPE.P].map((T, i) => { const s = solve(cells([T]), { S: 2 }); return cap(['正方形', '中の三角形', '平行四辺形'][i], draw(s.map(p => p.P), 9, { labels: ['小', '小'] })); }).join('')}</div>
<p>3つとも，小さい三角形 <b>2こ分</b>。</p>
<h2>ミッション2・3の答え（元の正方形の1辺が4のとき）</h2>
<table class="t"><tr><th>ピース</th><th>面積</th><th>全体の</th><th>辺の長さ</th></tr>${pieceLen()}</table>
<p class="small">面積の確かめ：4×2＋2＋1×2＋2＋2＝16 ○。辺の長さは <b>4種類</b>（${R2}，2，2${R2}，4）。${R2} をふくむ長さは ${R2} と 2${R2}（2${R2} は大きい三角形の短い辺と，中の三角形の長い辺）。</p>
<h2>ミッション5の答え</h2>
<table class="t"><tr><th></th>${PERI.map(([k, n]) => `<th>${k} ${n}</th>`).join('')}</tr>
<tr><th>周の長さ</th>${PERI.map(([, , P]) => `<td>${surd(perimeter(P))}</td>`).join('')}</tr>
<tr><th>およそ</th>${PERI.map(([, , P]) => `<td>${approx(perimeter(P))}</td>`).join('')}</tr></table>
<p><b>短い順：${PERI.slice().sort((a, b) => approx(perimeter(a[2])) - approx(perimeter(b[2]))).map(p => p[0]).join(' ＜ ')}</b>。正方形より六角形のほうが周が短い（まるい形に近いほど短くなりやすい）。</p>`;

const t2 = () => {
  const { out } = convex13();
  return `
<h2>ミッション4の答え（1つの例。ほかの置き方でもよい）</h2>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:1.5mm;align-items:end">${SIL.map(([n, st, polys], i) => { const s = solve(cells(polys)); return cap(`${i + 1}. ${n}`, draw(s.map(p => p.P), 5.2, { fill: '#eee', labels: s.map(p => NAME[p.k]) })); }).join('')}</div>
<h2>ミッション6の答え：へこみのない形は全部で${out.length}こ（周の短い順。下の数は周の長さ）</h2>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:1.5mm;align-items:end">${out.map(({ P, sol }, i) => cap(`<span class="small">${i + 1}） ${surd(perimeter(P))}≒${approx(perimeter(P))}</span>`, draw(sol.map(p => p.P), 3.9, { fill: '#eee', stroke: 0.3 }))).join('')}</div>
<h2>つまずきと声かけ・盛り上げ方</h2>
<ul class="small"><li>お題ができない →「まず大きい三角形2まいの場所を決めよう」。出っぱりには小さい三角形が入ることが多い。</li>
<li>平行四辺形が合わない →「裏返していい」を思い出させる。</li>
<li>${R2} の長さが出ない →「正方形ピースの面積は？ 2回かけて2になる数は？」。定規で測って 1目もり×1.4 になることを確かめてもよい。</li>
<li>早作り対戦は勝った人が次の問題の「審判」になると，全員が参加できる。</li>
<li>13この形は，1942年に中国の数学者（王福春と熊全治）が「ちょうど13こ」と証明した。クラス全員で全部そろえば拍手。</li></ul>`;
};

module.exports = {
  id: 'zukei4', no: 16,
  title: 'はさみで切るパズル',
  kind: '図形', grade: '中3', prep: 'はさみ・厚紙の切り取り用紙',
  lead: '形を変えて面積ぴったり：正方形を7まいに切る。面積はそのまま，周は？',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei4: ' + m); };
    /* 7まいが1辺4の正方形を重ならず，すき間なくおおう */
    const all = new Set(); let total = 0;
    for (const p of SET) { const c = cells([p.P]); need(c.size === 4 * area(p.P), 'ピースの数え方'); total += c.size; c.forEach(x => all.add(x)); }
    need(total === 64 && all.size === 64 && [...cells([[[0, 0], [4, 0], [4, 4], [0, 4]]])].every(x => all.has(x)), '正方形の切り方');
    need(SET.every(p => SHAPE[p.k] && area(p.P) === area(SHAPE[p.k])), '同じ種類のピースの大きさ');
    need(['L', 'M', 'S', 'Q', 'P'].map(k => area(SHAPE[k])).join() === '4,2,1,2,2', '面積');
    for (const T of [SHAPE.Q, [[0, 0], [2, 0], [2, 2]], SHAPE.P]) need(solve(cells([T]), { S: 2 }), '小2まいで作れない');
    /* 辺の長さは 2,4,√2,2√2 だけ */
    const lens = new Set(SET.flatMap(p => p.P.map((q, i) => sideOf(q, p.P[(i + 1) % p.P.length]).join(':'))));
    need([...lens].sort().join() === '0:1,0:2,2:0,4:0', '辺の長さ ' + [...lens]);
    for (const [n, , polys] of SIL) { const c = cells(polys); need(c.size === 64, `${n} 面積 ${c.size / 4}`); const s = solve(c); need(s && s.length === 7, n + ' が作れない'); const u = new Set(s.flatMap(p => [...cells([p.P])])); need(u.size === 64 && [...u].every(x => c.has(x)), n + ' 解がずれている'); }
    for (const [k, , P] of PERI) need(area(P) === 16 && solve(cells([P])), k + ' 周くらべの形');
    const cv = convex13(); need(cv.out.length === 13, '凸な形の数 ' + cv.out.length);
    need(cv.out.some(o => perimeter(o.P).join() === perimeter(PERI[2][2]).join()), '六角形');
    need(perimeter(cv.out[0].P).join() === perimeter(PERI[2][2]).join(), '周がいちばん短いのは六角形');
  },
};
