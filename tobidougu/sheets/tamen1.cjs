/* 多面体ハンター：頂点・辺・面を数えて V−E+F=2 を見つける */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f } = L;

/* ───── 立体の道具 ───── */
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map(v => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => mul(a, 1 / Math.sqrt(dot(a, a)));
const center = P => mul(P.reduce(add, [0, 0, 0]), 1 / P.length);
/* 頂点の集まりから面（外まわりの順の番号）を作る：へこみのない立体用 */
function hull(V) {
  const faces = [], seen = new Set(), g = center(V);
  for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) for (let k = j + 1; k < V.length; k++) {
    let n = crs(sub(V[j], V[i]), sub(V[k], V[i])); if (dot(n, n) < 1e-9) continue; n = norm(n);
    if (dot(n, sub(V[i], g)) < 0) n = mul(n, -1);
    const d = V.map(p => dot(n, sub(p, V[i]))); if (d.some(x => x > 1e-6)) continue;
    const on = d.map((x, t) => [x, t]).filter(([x]) => Math.abs(x) < 1e-6).map(o => o[1]);
    if (seen.has(on.join())) continue; seen.add(on.join());
    const c = center(on.map(t => V[t])), u = norm(sub(V[on[0]], c)), w = crs(n, u);
    on.sort((a, b) => Math.atan2(dot(sub(V[a], c), w), dot(sub(V[a], c), u)) - Math.atan2(dot(sub(V[b], c), w), dot(sub(V[b], c), u)));
    faces.push(on);
  }
  return faces;
}
const edgesOf = faces => { const m = new Map(); faces.forEach((F, fi) => F.forEach((a, i) => { const b = F[(i + 1) % F.length], k = a < b ? a + ',' + b : b + ',' + a; if (!m.has(k)) m.set(k, { a, b, f: [] }); m.get(k).f.push(fi); })); return [...m.values()]; };
const solid = (V, faces = hull(V)) => ({ V, faces, E: edgesOf(faces), get n() { return [this.V.length, this.E.length, this.faces.length]; } });
/* 切り口：辺を t:1−t に分ける点 */
const prism = (n, h) => { const b = Array.from({ length: n }, (_, i) => [Math.cos(2 * Math.PI * i / n), Math.sin(2 * Math.PI * i / n)]); return [...b.map(p => [p[0], p[1], -h / 2]), ...b.map(p => [p[0], p[1], h / 2])]; };
const pyramid = (n, h) => [...Array.from({ length: n }, (_, i) => [Math.cos(2 * Math.PI * i / n), Math.sin(2 * Math.PI * i / n), 0]), [0, 0, h]];
const PHI = (1 + Math.sqrt(5)) / 2;
const signs = v => v.reduce((acc, x) => acc.flatMap(p => x === 0 ? [[...p, 0]] : [[...p, x], [...p, -x]]), [[]]);
const cyc = v => [v, [v[2], v[0], v[1]], [v[1], v[2], v[0]]];
const ICO = cyc([0, 1, PHI]).flatMap(signs);
const DODECA = [...signs([1, 1, 1]), ...cyc([0, 1 / PHI, PHI]).flatMap(signs)];
const CUBE = signs([1, 1, 1]);
const cutCorners = (V, t, which) => { const S = solid(V); const out = []; V.forEach((p, i) => { if (!which.includes(i)) { out.push(p); return; } S.E.forEach(e => { if (e.a === i || e.b === i) out.push(add(p, mul(sub(V[e.a === i ? e.b : e.a], p), t))); }); }); return out; };
const all = V => V.map((_, i) => i);
const BALL = solid(cutCorners(ICO, 1 / 3, all(ICO)));
const corner1 = CUBE.findIndex(p => p.join() === '1,-1,1');

/* 見取図：view=[横の回転,上からのぞく角度]（度） */
const project = (V, [yaw, pitch]) => {
  const a = yaw * Math.PI / 180, b = pitch * Math.PI / 180;
  return V.map(([x, y, z]) => { const X = x * Math.cos(a) - y * Math.sin(a), Y = x * Math.sin(a) + y * Math.cos(a); return [X, -(z * Math.cos(b) + Y * Math.sin(b)), Y * Math.cos(b) - z * Math.sin(b)]; });
};
const segDist = (p, a, b) => { const d = [b[0] - a[0], b[1] - a[1]], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1] || 1))); return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]); };
/* 図で点が重なって見えにくくないか（最小のすきま，大きさを1とした値） */
function clearness(S, view) {
  const P = project(S.V, view), size = Math.max(...P.map(p => Math.hypot(p[0], p[1]))); let m = 9;
  for (let i = 0; i < P.length; i++) { for (let j = i + 1; j < P.length; j++) m = Math.min(m, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1])); for (const e of S.E) if (e.a !== i && e.b !== i) m = Math.min(m, segDist(P[i], P[e.a], P[e.b])); }
  return m / size;
}
function bestView(S) {
  let best = [20, 20], bv = -1;
  for (let y = 8; y <= 52; y += 2) for (let p = 14; p <= 34; p += 2) { const c = clearness(S, [y, p]); if (c > bv) { bv = c; best = [y, p]; } }
  return best;
}
function draw(S, w, h, view = bestView(S), { hidden = true, shade = 0, dots = true } = {}) {
  const P = project(S.V, view), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((w - 4) / (x1 - x0), (h - 4) / (y1 - y0));
  const M = i => [w / 2 + (P[i][0] - (x0 + x1) / 2) * k, h / 2 + (P[i][1] - (y0 + y1) / 2) * k];
  const g = center(P);
  const vis = S.faces.map(F => { const pts = F.map(i => P[i]); let n = crs(sub(pts[1], pts[0]), sub(pts[2], pts[0])); if (dot(n, sub(center(pts), g)) < 0) n = mul(n, -1); return n[2] < -1e-9; });
  let s = '';
  if (shade) S.faces.forEach((F, i) => { if (vis[i] && F.length === shade) s += poly(F.map(M), 'fill="#777" stroke="none"'); });
  const seen = e => e.f.some(i => vis[i]);
  if (hidden) for (const e of S.E) if (!seen(e)) s += line(...M(e.a), ...M(e.b), 'stroke="#777" stroke-width="0.3" stroke-dasharray="1.2 0.9"');
  for (const e of S.E) if (seen(e)) s += line(...M(e.a), ...M(e.b), 'stroke-width="0.55" stroke-linecap="round"');
  if (dots) { const vv = new Set(S.faces.flatMap((F, i) => vis[i] ? F : [])); S.V.forEach((_, i) => { if (vv.has(i)) s += circle(...M(i), 0.7, 'fill="#000"'); else if (hidden) s += circle(...M(i), 0.6, 'fill="#fff" stroke="#555" stroke-width="0.25"'); }); }
  return svg(w, h, s);
}

/* ───── サッカーボールを平らに広げた地図 ───── */
function ballMap() {
  const five = BALL.faces.find(F => F.length === 5);
  const c = norm(center(five.map(i => BALL.V[i]))), u = norm(sub(BALL.V[five[0]], mul(c, dot(BALL.V[five[0]], c)))), w = crs(c, u);
  return BALL.V.map(p => { const q = norm(p), th = Math.acos(Math.max(-1, Math.min(1, dot(q, c)))), ph = Math.atan2(dot(q, w), dot(q, u)) - Math.PI / 2; const r = Math.pow(th, 0.8); return [r * Math.cos(ph), r * Math.sin(ph)]; });
}
function mapFig(size) {
  const P = ballMap(), R = Math.max(...P.map(p => Math.hypot(...p))), M = i => [size / 2 + P[i][0] / R * (size / 2 - 2), size / 2 + P[i][1] / R * (size / 2 - 2)];
  let s = '';
  const outer = outerFace(P);
  BALL.faces.forEach(F => { if (F.length === 5 && F !== outer) s += poly(F.map(M), 'fill="#bbb" stroke="none"'); });
  for (const e of BALL.E) s += line(...M(e.a), ...M(e.b), 'stroke-width="0.4"');
  P.forEach((_, i) => { s += circle(...M(i), 0.75, 'fill="#000"'); });
  return svg(size, size, s);
}
/* 地図でいちばん外側をまわる面（原点からいちばん遠い面） */
const outerFace = P => BALL.faces.reduce((b, F) => { const d = F.reduce((t, i) => t + Math.hypot(...P[i]), 0) / F.length; return d > b.d ? { d, F } : b; }, { d: 0 }).F;
const segCross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

/* ───── 額ぶち型（穴のある立体） ───── */
function frame() {
  const R = 3, d = 1.1, hh = 1.1, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], sec = [[R + d, 0], [R, hh], [R - d, 0], [R, -hh]];
  const V = C.flatMap(([x, y]) => sec.map(([r, z]) => [x * r, y * r, z])), faces = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) faces.push([i * 4 + j, (i + 1) % 4 * 4 + j, (i + 1) % 4 * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4]);
  return { V, faces, E: edgesOf(faces), R, d };
}
function frameFig(w, h) {
  const S = frame(), P = project(S.V, [22, 52]), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), k = Math.min((w - 3) / (x1 - x0), (h - 3) / (y1 - y0));
  const M = i => [w / 2 + (P[i][0] - (x0 + x1) / 2) * k, h / 2 + (P[i][1] - (y0 + y1) / 2) * k];
  const order = S.faces.map(F => [F, F.reduce((t, i) => t + P[i][2], 0) / 4]).sort((a, b) => b[1] - a[1]);
  return svg(w, h, order.map(([F]) => poly(F.map(M), 'fill="#fff" stroke-width="0.45"')).join(''));
}
function frameTop(size) {
  const S = frame(), o = S.R + S.d, k = (size - 3) / (2 * o), M = (x, y) => [size / 2 + x * k, size / 2 + y * k];
  let s = '';
  for (const r of [o, S.R, S.R - S.d]) s += poly([M(-r, -r), M(r, -r), M(r, r), M(-r, r)], 'stroke-width="0.45"');
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s += line(...M(x * o, y * o), ...M(x * (S.R - S.d), y * (S.R - S.d)), 'stroke-width="0.45"');
  return svg(size, size, s);
}

/* ───── 対戦の地図（立方体を平らにしたもの） ───── */
function cubeMap(size) {
  const a = 2, b = size - 2, c = size * 0.3, d = size * 0.7;
  const O = [[a, a], [b, a], [b, b], [a, b]], I = [[c, c], [d, c], [d, d], [c, d]];
  return svg(size, size, poly(O, 'stroke-width="0.5"') + poly(I, 'stroke-width="0.5"') + O.map((p, i) => line(...p, ...I[i], 'stroke-width="0.5"')).join('') + [...O, ...I].map(p => circle(...p, 1.1, 'fill="#000"')).join(''));
}
/* 地図の上の2つの操作（面は頂点の番号の並び）。検査用 */
const opCut = (M, v) => {
  const around = M.faces.filter(F => F.includes(v)), nb = new Set(around.flatMap(F => { const i = F.indexOf(v); return [F[(i + 1) % F.length], F[(i + F.length - 1) % F.length]]; }));
  const pt = {}; [...nb].forEach(u => { pt[u] = M.next++; });
  const faces = M.faces.map(F => { const i = F.indexOf(v); if (i < 0) return F; const out = [...F]; out.splice(i, 1, pt[F[(i + F.length - 1) % F.length]], pt[F[(i + 1) % F.length]]); return out; });
  /* 新しい小さい面：となりの面をたどって順にならべる */
  const step = {}; around.forEach(F => { const i = F.indexOf(v); step[F[(i + 1) % F.length]] = F[(i + F.length - 1) % F.length]; });
  const first = [...nb][0], ring = []; let u = first; do { ring.push(pt[u]); u = step[u]; } while (u !== first && ring.length <= nb.size);
  return { faces: [...faces, ring], next: M.next, k: nb.size };
};
const opTip = (M, fi) => { const F = M.faces[fi], v = M.next++; return { faces: [...M.faces.filter((_, i) => i !== fi), ...F.map((a, i) => [a, F[(i + 1) % F.length], v])], next: M.next, k: F.length }; };
const counts = M => [new Set(M.faces.flat()).size, edgesOf(M.faces).length, M.faces.length];

/* ───── 問題のデータ ───── */
const HUNT1 = [
  ['ア', '三角すい', solid(pyramid(3, 1.5)), [4, 6, 4]],
  ['イ', '四角すい', solid(pyramid(4, 1.4)), [5, 8, 5]],
  ['ウ', '三角柱', solid(prism(3, 1.8)), [6, 9, 5]],
  ['エ', '五角柱', solid(prism(5, 1.5)), [10, 15, 7]],
  ['オ', '六角すい', solid(pyramid(6, 1.6)), [7, 12, 7]],
  ['カ', '正八面体', solid([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1.2], [0, 0, -1.2]]), [6, 12, 8]],
];
const HUNT2 = [
  ['キ', '角を1つ切った立方体', solid(cutCorners(CUBE, 0.55, [corner1])), [10, 15, 7]],
  ['ク', '角を全部切った立方体', solid(cutCorners(CUBE, 0.3, all(CUBE))), [24, 36, 14]],
  ['ケ', '正十二面体', solid(DODECA), [20, 30, 12]],
  ['コ', '正二十面体', solid(ICO), [12, 30, 20]],
];

/* ───── 生徒用 ───── */
const tbl = (items, extra = '') => `<table class="t"><tr><th style="width:30mm">立体</th>${items.map(m => `<th>${m[0]}</th>`).join('')}</tr>
<tr><th>頂点の数 V</th>${'<td style="height:8.5mm"></td>'.repeat(items.length)}</tr><tr><th>辺の数 E</th>${'<td style="height:8.5mm"></td>'.repeat(items.length)}</tr><tr><th>面の数 F</th>${'<td style="height:8.5mm"></td>'.repeat(items.length)}</tr>${extra}</table>`;
const VIEW = { 'ア': [12, 24] };
const fig = (m, w, h) => `<div style="text-align:center;line-height:1.2"><div style="font-weight:bold;font-size:10pt">${m[0]}　${m[1]}</div>${draw(m[2], w, h, VIEW[m[0]])}</div>`;
const p1 = () => `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:1mm;font-size:10pt">
<p>● 平らな面で囲まれた立体が<b>多面体</b>。えものは3つの数。<br>
　<b>頂点 V</b>（とがった点）・<b>辺 E</b>（線）・<b>面 F</b>（平らな面）</p>
<p>● 図の<b>点線は，向こう側にかくれた辺</b>。かくれた所も数える。</p>
<p>● 1つの立体で V・E・F が<b>3つとも正しければ「ゲット」</b>。ア〜カは1点，キ〜コは2点，サッカーボールは5点。班で数を確かめ合い，先生の「終了」までの合計点を競う（同点は同じ順位）。</p></div>
<div style="flex:none;text-align:center">${draw(solid(CUBE), 46, 38, [28, 22])}<div class="small">例：立方体　V＝8，E＝12，F＝6</div></div></div></div>
<h2>ミッション1　ハンター入門：6つの立体をゲットせよ</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2mm">${HUNT1.map(m => fig(m, 60, 44)).join('')}</div>
${tbl(HUNT1, `<tr><th>V－E＋F</th>${'<td style="height:8.5mm"></td>'.repeat(6)}</tr>`)}
<div class="box" style="line-height:2.3"><b>ハンターの秘密</b>：どの立体でも　V－E＋F＝（　　　）<br>これを使うと，2つの数がわかれば，残りの1つは（　　　　　　　　　　　　　　　）</div>`;

const p2 = () => `
<h2>ミッション2　大物ハンティング（各2点）</h2>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2mm">${HUNT2.map(m => `<div style="text-align:center;line-height:1.25"><div style="font-weight:bold;font-size:9pt">${m[0]}　${m[1]}</div>${draw(m[2], 45, 45)}</div>`).join('')}</div>
${tbl(HUNT2)}
<div class="box small" style="line-height:1.9">数えにくい立体のわざ：1つの辺は<b>2つの面</b>がいっしょに使う。だから <b>E＝（全部の面の角の数の合計）÷（　　）</b><br>ケは五角形が12こ → E＝（　　　　　　）　　コは三角形が20こ → E＝（　　　　　　）</div>
<h2>ミッション3　ボス戦：サッカーボール（5点）</h2>
<div class="row" style="gap:3mm"><div style="flex:none;text-align:center">${mapFig(126)}<div class="small">ボールを平らに広げた地図。<b>いちばん外側の大きい五角形も，面の1つ</b>。</div></div>
<div class="col" style="font-size:9.5pt;line-height:2.1;gap:1mm"><div style="text-align:center">${draw(BALL, 46, 46, [10, 20], { hidden: false, shade: 5, dots: false })}<div class="small" style="line-height:1.4">本物の形（手前だけ）</div></div>
<p>五角形（灰色と，外側の1こ）（　　）こ</p><p>白い六角形（　　）こ</p><p><b>面 F＝（　　　）</b></p><p>辺 E＝（　　　　　　　）÷2<br>　＝（　　　）</p><p>どの頂点にも辺が3本集まる。<br>頂点 V＝（　　　　　　　）<br>　＝（　　　）</p><p class="small">たしかめ：V－E＋F＝（　　）</p></div></div>`;

const scoreRows = `<table class="t" style="font-size:9pt"><tr><th style="width:9mm">番</th><th>だれ</th><th>目</th><th>した改造</th><th>V</th><th>E</th><th>F</th><th>点</th></tr>${[1, 2, 3, 4, 5, 6].map(k => `<tr><td style="height:6mm">${k}</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>`;
const p3 = () => `
<h2>ミッション4　推理：図がなくてもゲットせよ（V－E＋F のきまりを使う）</h2>
<div class="box" style="line-height:2.3;font-size:10pt">① 頂点が9こ，面が9この多面体の辺は（　　　）本。<br>
② 面が全部三角形で，面が10この多面体は，辺が（　　　）本，頂点が（　　　）こ。<br>
③ <b>超難問</b>　辺がちょうど7本の多面体はある？（ある・ない）　わけ（　　　　　　　　　　　　　　　　　　）</div>
<div class="row" style="align-items:center;gap:3mm"><div style="flex:none;text-align:center">${frameFig(58, 38)}<div class="small">ななめから見た図</div></div><div style="flex:none;text-align:center">${frameTop(38)}<div class="small">真上から（下も同じ形）</div></div>
<div class="col" style="font-size:9.5pt;line-height:1.9;gap:0"><p><b>番外　穴のあいた「額ぶち」</b></p><p>V＝（　　）　E＝（　　）</p><p>F＝（　　）</p><p>V－E＋F＝（　　）</p></div></div>
<h2>ミッション5　対戦「立体改造バトル」（2人）</h2>
<div class="box" style="font-size:9.3pt;line-height:1.55">下の図は立方体を平らにした地図（<b>外側も面の1つ</b>で，V＝8，E＝12，F＝6）。これを2人で交代で改造する。<br>
① 番の人はさいころをふる。<b>奇数→角切り</b>：点を1つ選ぶ。その点を消し，集まる線の1本ずつに新しい点をかいて，輪になるように結ぶ。<br>
　<b>偶数→とんがり</b>：<b>外側でない面</b>を1つ選ぶ。面の中に点を1つかき，その面の全部の角と結ぶ。<br>
② 図にかいてから，<b>新しい V・E・F</b> を表に書く。相手が確かめる（V－E＋F も使う）。<br>
③ 正しければ<b>ふえた辺の数</b>が番の人の点。まちがいを相手が見つけたら，その点は相手に入る（表は正しい数に直す）。<br>
④ 1人3回ずつ（6番）で終了。合計点が多い人の勝ち。同点は引き分け。線が細かすぎてかけない所は選べない。</div>
<div class="row" style="justify-content:space-between;align-items:center"><div style="flex:none">${cubeMap(88)}</div><div class="col">${scoreRows}<p class="small"><b>合計点</b>　（　　　　）さん（　　）点　（　　　　）さん（　　）点</p>
<p class="small" style="line-height:1.9">角切り（線が k 本の点）でふえる数：<br>V（　　　）E（　　　）F（　　　）<br>とんがり（角が n この面）でふえる数：<br>V（　　　）E（　　　）F（　　　）</p></div></div>
<div class="box small">ふり返り　改造しても V－E＋F が変わらないのはなぜ？（　　　　　　　　　　　　　　　　　　　　　　　　　　　）</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜4分', 'ルール。立方体で V・E・F をいっしょに数え，「点線も数える」を確認。'],
  ['4〜13分', 'ミッション1（個人→班で答え合わせ）。V－E＋F を全部の立体で計算して「きまり」に気づく。'],
  ['13〜22分', 'ミッション2。数え方の工夫（色をぬる，上・まん中・下に分ける，面から計算する）を班で出し合う。'],
  ['22〜32分', 'ミッション3。五角形は外側を忘れやすい。E は「角の合計÷2」，V は「角の合計÷3」。'],
  ['32〜38分', 'ミッション4・番外。'],
  ['38〜47分', 'ミッション5の対戦（2人）。'],
  ['47〜50分', '「オイラーの多面体定理」という名前を明かす。改造で V－E＋F が変わらないことを確認。ふり返り。'],
];
const ans = items => `<table class="t"><tr><th style="width:30mm">立体</th>${items.map(m => `<th>${m[0]}</th>`).join('')}</tr>${['V', 'E', 'F'].map((k, i) => `<tr><th>${k}</th>${items.map(m => `<td>${m[2].n[i]}</td>`).join('')}</tr>`).join('')}<tr><th>V－E＋F</th>${items.map(m => `<td>${m[2].n[0] - m[2].n[1] + m[2].n[2]}</td>`).join('')}</tr></table>`;
const t1 = () => {
  const [v, e, fc] = BALL.n, fr = frame();
  return `
<div class="box"><b>ねらい</b>：多面体の頂点・辺・面を，もれなく数える（中1「空間図形」）。表にして <b>V－E＋F＝2</b> を見つけ，これと「1つの辺は2つの面が使う」を使って数を推理する。<br>
<b>準備</b>：このプリント（1人1組），鉛筆，さいころ（ペアに1個）。あれば立体の模型やサッカーボール。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1・2の答え</h2>
${ans(HUNT1)}${ans(HUNT2)}
<p class="small">秘密：V－E＋F＝<b>2</b>。2つの数がわかれば，残りは<b>計算できる</b>。／ 辺の数は<b>角の合計÷2</b>。ケ：5×12÷2＝30，コ：3×20÷2＝30。</p>
<h2>ミッション3（サッカーボール）の答え</h2>
<p>五角形 <b>12</b>，六角形 <b>20</b>，F＝<b>${fc}</b>，E＝(5×12＋6×20)÷2＝<b>${e}</b>，V＝(5×12＋6×20)÷3＝<b>${v}</b>，V－E＋F＝${v}－${e}＋${fc}＝<b>2</b></p>
<h2>ミッション4・番外の答え</h2>
<p>① V－E＋F＝2 より 9－E＋9＝2 → <b>16</b>本。　② 辺 3×10÷2＝<b>15</b>本，頂点 2－10＋15＝<b>7</b>こ。</p>
<p>③ <b>ない</b>。どの面も辺が3本以上なので 3F≦2E，どの頂点にも辺が3本以上集まるので 3V≦2E。E＝7 なら F≦4，V≦4 で V＋F≦8。ところが V＋F＝E＋2＝9 が必要なので，作れない。</p>
<p>番外：V＝<b>${fr.V.length}</b>，E＝<b>${fr.E.length}</b>，F＝<b>${fr.faces.length}</b>，V－E＋F＝<b>0</b>。穴があると 2 にならない。</p>`;
};
const t2 = () => `
<h2>ミッション5：改造でふえる数</h2>
<table class="t"><tr><th>改造</th><th>V</th><th>E</th><th>F</th><th>V－E＋F の変わり方</th></tr>
<tr><th>角切り（線が k 本の点）</th><td>k－1 ふえる</td><td>k ふえる</td><td>1 ふえる</td><td>(k－1)－k＋1＝0</td></tr>
<tr><th>とんがり（角が n この面）</th><td>1 ふえる</td><td>n ふえる</td><td>n－1 ふえる</td><td>1－n＋(n－1)＝0</td></tr></table>
<p>だから<b>何回改造しても V－E＋F＝2 のまま</b>。これが「ふり返り」の答え。</p>
<p class="small">この定理は<b>オイラーの多面体定理</b>とよばれる。へこみのない多面体ならどれでも成り立つ。穴のある立体（番外）では 2 にならない。上の改造の説明は「改造しても変わらない」ことを示すもので，定理全部の証明ではない。</p>
<h2>つまずきと声かけ</h2>
<ul class="small">
<li>かくれた辺を数えない →「点線もなぞろう。向こう側にも同じような面がある」</li>
<li>2回数える →「数えた辺に印。<b>上の面・下の面・横</b>に分けて数えよう」</li>
<li>地図で外側の面を忘れる →「地図の外側は，ボールのうら側の五角形」</li>
<li>E の計算で2でわり忘れる →「1本の辺は，となり合う2つの面が使う」</li>
<li>とんがりの「角の数」をまちがえる →「面のまわりの点を指で1周」。角切りの後は，面の角がふえている。</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>ミッション3は「数えた班」と「計算した班」の早さくらべにする。</li>
<li>対戦は，線がたくさん集まる点や，角の多い面をねらうと点が高い。これに気づくと面白くなる。</li>
<li>早いペアへ：「六角形だけで，ボールのような立体は作れる？」（作れない。正六角形は3枚集まると平らになる。五角形だけなら正十二面体ができる。）</li></ul>`;

module.exports = {
  id: 'tamen1', no: 40,
  title: '多面体ハンター',
  kind: '図形', grade: '中1', prep: '鉛筆・さいころ',
  lead: '頂点・辺・面を数えて秘密のきまりを見つけ，サッカーボールまで仕留める',
  get student() { return [p1(), p2(), p3()]; },
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('tamen1: ' + m); };
    const euler = ([v, e, f2]) => v - e + f2;
    for (const [n, name, S, want] of [...HUNT1, ...HUNT2]) {
      need(S.n.join() === want.join(), `${n} ${name} ${S.n}`); need(euler(S.n) === 2 && S.E.every(x => x.f.length === 2), n + ' オイラー');
      const cl = clearness(S, VIEW[n] || bestView(S)); need(cl > 0.04, `${n} 図で重なる ${cl}`);
    }
    need(solid(CUBE).n.join() === '8,12,6', '立方体');
    /* ボール */
    need(BALL.n.join() === '60,90,32' && BALL.faces.filter(F => F.length === 5).length === 12 && BALL.faces.filter(F => F.length === 6).length === 20, 'ボール ' + BALL.n);
    need(BALL.V.every((_, i) => BALL.E.filter(e => e.a === i || e.b === i).length === 3), '3本');
    const P = ballMap();
    for (let i = 0; i < BALL.E.length; i++) for (let j = i + 1; j < BALL.E.length; j++) { const a = BALL.E[i], b = BALL.E[j]; if ([a.a, a.b].includes(b.a) || [a.a, a.b].includes(b.b)) continue; need(!segCross(P[a.a], P[a.b], P[b.a], P[b.b]), '地図の線が交わる'); }
    need(outerFace(P).length === 5, '外側は五角形');
    /* 額ぶち */
    const fr = frame();
    need(fr.V.length === 16 && fr.E.length === 32 && fr.faces.length === 16 && fr.E.every(e => e.f.length === 2), '額ぶち');
    for (const F of fr.faces) { const [a, b, c, d] = F.map(i => fr.V[i]); need(Math.abs(dot(crs(sub(b, a), sub(c, a)), sub(d, a))) < 1e-9, '額ぶちの面が平らでない'); }
    for (const e of fr.E) { const [n1, n2] = e.f.map(i => { const [a, b, c] = fr.faces[i].map(k => fr.V[k]); return norm(crs(sub(b, a), sub(c, a))); }); need(Math.abs(dot(n1, n2)) < 0.999, '額ぶちで2面が同じ平面'); }
    /* 推理の問題 */
    need(9 - 16 + 9 === 2 && 3 * 10 / 2 === 15 && 2 - 10 + 15 === 7, '推理');
    for (let V = 4; V <= 10; V++) for (let F = 4; F <= 10; F++) need(!(V - 7 + F === 2 && 3 * F <= 14 && 3 * V <= 14), '辺7');
    /* 改造：地図の上で何度も試す */
    let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n;
    for (let t = 0; t < 300; t++) {
      let M = { faces: solid(CUBE).faces.map(x => [...x]), next: 8 };
      /* 向きをそろえた立方体 */
      M.faces = [[0, 1, 2, 3], [5, 4, 7, 6], [1, 0, 4, 5], [2, 1, 5, 6], [3, 2, 6, 7], [0, 3, 7, 4]];
      for (let s = 0; s < 6; s++) {
        const [v, e, f2] = counts(M), tip = rnd(2);
        const vs = [...new Set(M.faces.flat())];
        M = tip ? opTip(M, rnd(M.faces.length)) : opCut(M, vs[rnd(vs.length)]);
        const k = M.k, want = tip ? [v + 1, e + k, f2 + k - 1] : [v + k - 1, e + k, f2 + 1];
        need(counts(M).join() === want.join() && euler(counts(M)) === 2 && edgesOf(M.faces).every(x => x.f.length === 2), `改造 ${tip} ${counts(M)} ${want}`);
      }
    }
  },
};
