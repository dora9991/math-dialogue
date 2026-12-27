/* 敷き詰めデザイナー：平行移動・回転移動・対称移動。敷き詰めは点を打って「ちょうど1回ずつ」を確かめる */
const L = require('../lib.cjs');
const { svg, line, circle, rect, text, poly, arrow, grid, f, R } = L;

/* ───── 図形の計算 ───── */
const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const inPoly = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const inner = (P, i) => { const n = P.length, area = P.reduce((s, p, k) => { const q = P[(k + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0); const a = sub(P[(i + 1) % n], P[i]), b = sub(P[(i + n - 1) % n], P[i]); let t = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / R; if (area < 0) t = -t; return (t + 360) % 360; };

/* ミッション1の三角形，ミッション2のへこんだ四角形（方眼の目盛り） */
const TRI = [[0, 0], [4, 0], [1, 3]], TRI_AT = [10, 4];
const QUAD = [[0, 0], [5, 1], [2, 2], [1, 4]], QUAD_AT = [11, 3];
const COLS = 25, ROWS = 10, CELL = 7;
/* 辺 k の中点で180°回転した形 */
const half = (P, k) => { const c = add(P[k], P[(k + 1) % P.length]); return P.map(p => sub(c, p)); };
const tiling = (P, at, k, v1, v2, n = 9) => { const out = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = add(at, [i * v1[0] + j * v2[0], i * v1[1] + j * v2[1]]); out.push({ P: P.map(p => add(p, d)), turned: false }, { P: half(P, k).map(p => add(p, d)), turned: true }); } return out; };
const TRI_T = () => tiling(TRI, TRI_AT, 1, TRI[1], TRI[2]);
const QUAD_T = () => tiling(QUAD, QUAD_AT, 0, sub(QUAD[2], QUAD[0]), sub(QUAD[3], QUAD[1]));
/* 正方形 6×6 の辺を変えたタイル。bottom，left は辺の折れ線。top，right は平行移動 */
const FISH = (() => { const b = [[0, 0], [2, 0], [2.6, 1.3], [4.6, 0], [6, 0]], l = [[0, 0], [1.8, 3], [0, 6]]; const r = l.map(p => add(p, [6, 0])), t = b.map(p => add(p, [0, 6])); return { b, l, P: [...b, ...r.slice(1), ...t.slice(0, -1).reverse(), ...l.slice(1, -1).reverse()] }; })();
/* 回転型：各辺の半分を自由にかき，辺の中点で180°回転 */
const TURN = (() => { const side = (a, b, bump) => { const u = sub(b, a), n = [u[1] / 6, -u[0] / 6], pt = (s, h) => [a[0] + u[0] * s + n[0] * h, a[1] + u[1] * s + n[1] * h]; return [a, ...bump.map(([s, h]) => pt(s, h)), pt(0.5, 0), ...bump.slice().reverse().map(([s, h]) => pt(1 - s, -h))]; }; const c = [[0, 0], [6, 0], [6, 6], [0, 6]], bumps = [[[0.2, 1.3], [0.35, 0.3]], [[0.25, -1.1]], [[0.15, -0.5], [0.3, -1.3]], [[0.3, 1.0]]]; return c.flatMap((a, i) => side(a, c[(i + 1) % 4], bumps[i])); })();

/* ───── 図をかく ───── */
let CID = 0;
function lattice(extra, { cols = COLS, rows = ROWS, cell = CELL, dots = true } = {}) {
  const g = grid(cols, rows, cell, { pad: 2, dots }), id = 'tz' + (++CID);
  const P = p => [g.X(p[0]), g.Y(p[1])];
  return g.svg(`<defs><clipPath id="${id}">${rect(g.X(0), g.Y(rows), cols * cell, rows * cell)}</clipPath></defs>` + extra(P, `clip-path="url(#${id})"`, g));
}
const shape = (P, pts, fill = 'none', w = 0.6, o = '') => poly(pts.map(P), `fill="${fill}" stroke-width="${w}" ${o}`);
const lab = (x, y, s, size = 4, o = 'font-weight="bold"') => text(x, y, s, size, o);
const cen = P => P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length], [0, 0]);
const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const cross = ([x, y]) => line(x - 1.4, y - 1.4, x + 1.4, y + 1.4, 'stroke-width="0.6"') + line(x - 1.4, y + 1.4, x + 1.4, y - 1.4, 'stroke-width="0.6"');
const angleLab = (P, pts, i, s, r = 6.5) => { const o = P(pts[i]), u = sub(P(pts[(i + 1) % pts.length]), o), v = sub(P(pts[(i + pts.length - 1) % pts.length]), o), n = Math.hypot(...u), m = Math.hypot(...v), d = [u[0] / n + v[0] / m, u[1] / n + v[1] / m], k = Math.hypot(...d); return lab(o[0] + d[0] / k * r, o[1] + d[1] / k * r, s, 3.4); };

/* 3つの移動の例 */
const FLAG = [[0, 0], [3, 0], [0, 2]];
const moves = lattice((P) => {
  const one = (dx, dy, fn, fill = '#ccc') => { const pts = FLAG.map(p => add(fn(p), [dx, dy + 1])); return shape(P, pts, fill, 0.45); };
  const arr = (a, b) => arrow(...P(a), ...P(b), 'stroke-width="0.4"');
  return one(0, 1, p => p, '#fff') + one(5, 1, p => p) + arr([1.5, 4.3], [5.5, 4.3]) + lab(...P([4, 0.9]), '平行移動（ずらす）', 3)
    + one(13, 2, p => p, '#fff') + one(13, 2, p => [-p[0], -p[1]]) + circle(...P([13, 3]), 0.9, 'fill="#000"') + lab(...P([13, 0.4]), '回転移動（回す。これは180°）', 3)
    + one(21, 1, p => [-p[0], p[1]], '#fff') + one(23, 1, p => p) + line(...P([22, 1.5]), ...P([22, 5]), 'stroke-width="0.5" stroke-dasharray="2 1"') + lab(...P([22, 0.9]), '対称移動（裏返す）', 3);
}, { cols: 28, rows: 5, cell: 5.1, dots: false });

/* ───── 生徒用 ───── */
const blank = (w = 16) => `<span style="display:inline-block;width:${w}mm;border-bottom:0.3mm solid #000">&nbsp;</span>`;
const triFig = lattice((P) => { const T = TRI.map(p => add(p, TRI_AT)); return shape(P, T, '#ddd') + lab(...P(cen(T)), 'あ') + angleLab(P, T, 0, 'a') + angleLab(P, T, 1, 'b', 7.5) + angleLab(P, T, 2, 'c') + cross(P(mid(T[1], T[2]))) + lab(P(mid(T[1], T[2]))[0] + 4, P(mid(T[1], T[2]))[1] - 1, 'M', 3.6); });
const quadFig = lattice((P) => { const Q = QUAD.map(p => add(p, QUAD_AT)); return shape(P, Q, '#ddd') + Q.map((p, i) => cross(P(mid(p, Q[(i + 1) % 4])))).join('') + 'abcd'.split('').map((s, i) => angleLab(P, Q, i, s, i === 2 ? -4.5 : i === 1 ? 9 : 6)).join(''); });
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3>
<p><b>敷き詰め</b>＝同じ形で，<b>すき間も重なりもなく</b>平面をうめること。使ってよい動かし方は次の3つ。</p>${moves}</div>
<h2>ミッション1　どんな三角形でも敷き詰められる？（方眼いっぱいにかけ）</h2>
<p>① あ を，×印の M を中心に <b>180°回転</b>してかく。② できた平行四辺形を<b>平行移動</b>して，どんどん増やす。</p>
${triFig}
<p>③ 1つの点に集まる角に a，b，c を書きこもう。集まるのは，a が（　）こ，b が（　）こ，c が（　）こ。</p>
<p><b>きまり</b>：三角形の角の和は（　　　）°だから，1つの点のまわりがちょうど（　　　）°になる。</p>
<h2>ミッション2　本気：へこんだ四角形でも敷き詰められる？（予想：できる・できない）</h2>
<p>×印は辺の真ん中。<b>辺の真ん中で180°回転</b>をくり返してかこう（となりの点を数えると正確）。</p>
${quadFig}
<p>1つの点のまわりに集まる角：（${blank(45)}）</p><p>敷き詰められるわけ：${blank(145)}</p>`;

/* タイル作りの説明図 */
const tileFig = (w, h, k, draw) => svg(w, h, draw(p => [2 + p[0] * k, h - 2 - p[1] * k]));
const sq = [[0, 0], [6, 0], [6, 6], [0, 6]];
const step1 = tileFig(30, 34, 3.3, P => shape(P, sq, '#fff', 0.3, 'stroke-dasharray="1.5 1"') + shape(P, FISH.b.slice(1, 4), '#999', 0.5) + arrow(...P([3, 1.5]), ...P([3, 5.6]), 'stroke-width="0.4"'));
const step2 = tileFig(34, 34, 3.3, P => shape(P, [...FISH.b, [6, 6], ...FISH.b.map(p => add(p, [0, 6])).slice(1, 4).reverse(), [0, 6]], '#fff', 0.5) + shape(P, FISH.l, '#999', 0.5) + arrow(...P([1.5, 3]), ...P([6.8, 3]), 'stroke-width="0.4"'));
const fishFace = (P, d, k) => circle(...P(add([5.7, 4.1], d)), 0.14 * k, 'fill="#000"') + `<path d="M ${P(add([4.6, 5], d)).map(f).join(' ')} Q ${P(add([3.6, 3.4], d)).map(f).join(' ')} ${P(add([4.6, 1.8], d)).map(f).join(' ')}" fill="none" stroke="#000" stroke-width="0.35"/>`;
const step3 = tileFig(34, 34, 3.3, P => shape(P, FISH.P, '#fff', 0.5) + fishFace(P, [0, 0], 3.3));
const tiledFish = (() => { const k = 2.1, cells = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]; return svg(46, 33, cells.map(([i, j]) => { const d = [6 * i, 6 * j], P = p => [2 + p[0] * k, 30 - p[1] * k]; return shape(P, FISH.P.map(p => add(p, d)), (i + j) % 2 ? '#ccc' : '#fff', 0.35) + fishFace(P, d, k); }).join('')); })();
const turnFig = tileFig(34, 34, 3.6, P => { const Q = TURN.map(p => add(p, [1, 1])); return shape(P, sq.map(p => add(p, [1, 1])), 'none', 0.25, 'stroke-dasharray="1.5 1"') + shape(P, Q, 'none', 0.55) + [[4, 1], [7, 4], [4, 7], [1, 4]].map(p => cross(P(p))).join(''); });
const stepBox = (t, g) => `<div style="text-align:center;line-height:1.3">${g}<div class="small">${t}</div></div>`;

const POLY = [3, 4, 5, 6, 8, 10, 12];
const angleOf = n => (n - 2) * 180 / n;
const DECK = { 3: 12, 4: 8, 5: 2, 6: 8, 8: 2, 10: 2, 12: 2 };
const HAND = 5, PLAYERS = 4, BONUS = 3;
const pentaHint = (() => { const c = [11, 11], pts = [0, 1, 2, 3, 4].map(i => [c[0] + 10 * Math.sin(i * 72 * R), c[1] - 10 * Math.cos(i * 72 * R)]); return svg(22, 22, poly(pts, 'stroke-width="0.45"') + line(...pts[0], ...pts[2], 'stroke-width="0.3" stroke-dasharray="1.2 0.8"') + line(...pts[0], ...pts[3], 'stroke-width="0.3" stroke-dasharray="1.2 0.8"')); })();

const p2 = `
<h2>ミッション3　自分だけのタイルを作る（はさみ・テープ・3ページ目の正方形）</h2>
<p><b>ずらす型</b>：辺から形を切り取り，<b>向きを変えずに反対の辺へ</b>テープでつける。面積は変わらず，敷き詰められる。</p>
<div class="row" style="justify-content:space-between;align-items:flex-end">${stepBox('① 下から切って上へ', step1)}${stepBox('② 左から切って右へ', step2)}${stepBox('③ 絵をかく', step3)}${stepBox('例：さかなの群れ', tiledFish)}${stepBox('本気の「回す型」', turnFig)}</div>
<p class="small"><b>回す型</b>（本気）：辺の真ん中に×をかく。辺の半分（角から×まで）から形を切り取り，×を中心に180°回して，同じ辺の残り半分にテープでつける。となりのタイルは180°回して置く。</p>
<p>作った形を，下に<b>6まい以上</b>なぞって敷き詰め，顔や模様をかこう。作品名（${blank(50)}）　使った移動（${blank(36)}）</p>
<div class="write" style="height:97mm"></div>
<h2>ミッション4　どの正多角形なら敷き詰められる？（ゲームの前に表をうめる）</h2>
<div class="row" style="align-items:center"><div style="flex:none;text-align:center">${pentaHint}<div class="small">三角形に分ける</div></div>
<table class="t" style="line-height:1.35"><tr><th style="width:30mm">正□角形</th>${POLY.map(n => `<th>${n}</th>`).join('')}</tr>
<tr style="height:8mm"><td>角の大きさの和</td>${POLY.map(() => '<td></td>').join('')}</tr>
<tr style="height:8mm"><td>1つの角</td>${POLY.map(() => '<td></td>').join('')}</tr>
<tr style="height:8mm"><td>1種類で敷ける？</td>${POLY.map(() => '<td></td>').join('')}</tr></table></div>
<p><b>わけ</b>：1種類で敷き詰められるのは，1つの角が${blank(90)}とき。</p>
<p><b>ゲームで見つけた360°</b>（使った角を式で）：${blank(105)}</p>
<p><b>作戦</b>：次の人が360°にできない「残り」は（　　　）°や（　　　）°。わけ：${blank(48)}</p>
<p>ふり返り：${blank(160)}</p>`;

const p3card = n => { const c = [15.5, 9], pts = Array.from({ length: n }, (_, i) => { const t = (i + (n % 2 ? 0 : 0.5)) * 2 * Math.PI / n; return [c[0] + 8 * Math.sin(t), c[1] - 8 * Math.cos(t)]; }); return svg(31, 25.5, rect(0.2, 0.2, 30.6, 25.1, 'stroke-width="0.3" stroke-dasharray="1.5 1"') + poly(pts, 'fill="#eee" stroke-width="0.5"') + lab(15.5, 18.6, `正${n}角形`, 3.3) + lab(15.5, 22.3, '（　　　）°', 3, '')); };
const CARDS = POLY.flatMap(n => Array(DECK[n]).fill(n));
const p3 = `
<div class="rule" style="font-size:9.5pt;line-height:1.45;padding:1.5mm 3mm"><b>360°ぴったりゲーム（4人。2人組 対 2人組で，組の人は向かい合う。順番は時計回り）</b><br>
① 先に全部のカードに<b>1つの角の大きさ</b>を書く。よく切って1人${HAND}まい，残りは山札。<br>
② 順番に1まい出して机のまん中の点のまわりに並べ，<b>角の和</b>を言う。<b>360°をこえるカードは出せない</b>。出せるカードがあれば必ず出す（まちがえたら戻して出し直す）。<br>
③ <b>ちょうど360°</b>にした人の組が，場のカードを全部取る（1まい1点）。<b>1種類だけ</b>でできたら＋${BONUS}点（その束は分けておく）。次は0°から。<br>
④ 出せないときは手札を1まい捨てる。出しても捨てても，山札があれば1まい引く。<br>
⑤ 残りが60°より小さくなったか，4人続けて捨てたら，場のカードを捨てて0°から。<br>
⑥ 全部の手札がなくなったら終わり（時間が来たら，そこまでの点）。点の多い組の勝ち。同点なら1種類だけでそろえた回数が多い組の勝ち（同じなら引き分け）。</div>
<div style="display:grid;grid-template-columns:repeat(6,31mm);justify-content:center">${CARDS.map(p3card).join('')}</div>
<div style="display:flex;justify-content:center;gap:2mm">${Array(4).fill(svg(40, 40, rect(0.3, 0.3, 39.4, 39.4, 'stroke-width="0.6"') + lab(20, 20, 'タイル用', 3.4, 'fill="#999"'))).join('')}</div>
<p class="small center">上の点線はゲーム用カード（切り取る）。下の4まいはミッション3用の正方形（1人1まい）。</p>`;

/* ───── 360°の組み合わせ（山札の枚数の範囲で全部） ───── */
const combos = () => { const out = []; const rec = (i, sum, use) => { if (sum === 360) return void out.push(use.slice()); for (let k = i; k < POLY.length; k++) { const n = POLY[k]; if (sum + angleOf(n) <= 360 && use.filter(m => m === n).length < DECK[n]) { use.push(n); rec(k, sum + angleOf(n), use); use.pop(); } } }; rec(0, 0, []); return out; };
/* ゲームを乱数で最後まで進める（出し方は，あがれればあがる，なければ適当） */
function play(rand) {
  const deck = CARDS.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
  const hands = Array.from({ length: PLAYERS }, () => deck.splice(0, HAND)); let sum = 0, table = 0, passes = 0, wins = 0, turns = 0;
  for (let p = 0; hands.some(h => h.length); p = (p + 1) % PLAYERS) {
    const h = hands[p]; if (!h.length) throw new Error('手札の数がずれる'); turns++;
    const ok = h.map((n, i) => [n, i]).filter(([n]) => sum + angleOf(n) <= 360), win = ok.find(([n]) => sum + angleOf(n) === 360);
    if (ok.length) { const [n, i] = win || ok[Math.floor(rand() * ok.length)]; h.splice(i, 1); sum += angleOf(n); table++; passes = 0; if (sum === 360) { wins++; sum = 0; table = 0; } }
    else { h.splice(Math.floor(rand() * h.length), 1); passes++; }
    if (deck.length) h.push(deck.pop());
    if (360 - sum < 60 || passes >= PLAYERS) { sum = 0; table = 0; passes = 0; }
  }
  return { wins, turns };
}

/* ───── 先生用 ───── */
const flow = [
  ['0〜5分', 'ルールと3つの移動を確認。床や壁のタイルの写真か実物を見せて「すき間も重なりもない」を言葉にする。'],
  ['5〜13分', 'ミッション1。全員が三角形の敷き詰めを完成。a，b，c が2こずつ集まることを確かめる。'],
  ['13〜20分', 'ミッション2。予想を聞いてからかく。「へこんでいてもできる！」を全体で確認。'],
  ['20〜33分', 'ミッション3。タイルを切ってなぞる。作品は黒板にはる。'],
  ['33〜45分', 'ミッション4の表（5分）→ カードを切って「360°ぴったりゲーム」（7分）。'],
  ['45〜50分', '出た組み合わせを黒板に集める。「正五角形だけではなぜだめ？」で締める。'],
];
const full = (T) => lattice((P, clip) => T.filter(t => t.P.some(p => p[0] > -6 && p[0] < COLS + 6 && p[1] > -6 && p[1] < ROWS + 6)).map(t => shape(P, t.P, t.turned ? '#ccc' : '#fff', 0.4, clip)).join(''), { cell: 3.5 });
const t1 = () => `
<div class="box"><b>ねらい</b>：平行移動・回転移動（点対称移動）・対称移動を使って模様を作り，移動しても形と大きさが変わらないことを使う。三角形の角の和180°，四角形の360°から「敷き詰められるわけ」を説明する。<br>
<b>準備</b>：1・2ページは1人1枚（両面）。3ページ目は<b>厚紙に片面印刷して班に1枚</b>（4人分）。はさみ，セロハンテープ。ゲームの時間をとるため，<b>カードは先に切っておく</b>とよい。</div>
<h2>50分の流れ</h2>
<table class="t">${flow.map(([a, b]) => `<tr><td style="width:22mm">${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1の答え（白と灰色は180°回転の関係）</h2>${full(TRI_T())}
<p>1つの点に a，b，c が <b>2こずつ</b>。a＋b＋c＝<b>180°</b> なので 180×2＝<b>360°</b>。同じ色どうしは<b>平行移動</b>，白と灰色は<b>回転移動</b>。</p>
<h2>ミッション2の答え（できる）</h2>${full(QUAD_T())}
<p>1つの点に a，b，c，d が<b>1こずつ</b>集まり，四角形の角の和は<b>360°</b>。へこんだ角（c＝約${Math.round(inner(QUAD, 2))}°）があっても同じ。</p>`;

const t2 = () => {
  const list = combos(), name = c => c.join('・');
  const single = POLY.filter(n => Number.isInteger(360 / angleOf(n)));
  return `
<h2>ミッション3のポイント</h2>
<div class="row" style="align-items:center"><div style="flex:none">${(() => { const k = 2, H = 46; return svg(62, H, [0, 1, 2, 3].flatMap(i => [0, 1, 2].map(j => { const c = [3, 3], turned = (i + j) % 2, pts = TURN.map(p => turned ? sub([6, 6], p) : p).map(p => [3 + (p[0] + i * 6) * k, H - 4 - (p[1] + j * 6) * k]); return poly(pts, `fill="${turned ? '#ccc' : '#fff'}" stroke-width="0.35"`); })).join('')); })()}<div class="small center">回す型の敷き詰め</div></div>
<div class="col"><p><b>ずらす型</b>：切った形は<b>平行移動</b>で反対の辺へ。回したり裏返したりしてつけると，うまくつながらなくなる。</p><p><b>回す型</b>：となりのタイルは<b>180°回転</b>。辺の形が×について点対称だから，ぴったり合う。</p><p class="small">どちらも切った部分を移すだけなので，面積は正方形と同じ。</p></div></div>
<h2>ミッション4の答え</h2>
<table class="t"><tr><th>正□角形</th>${POLY.map(n => `<th>${n}</th>`).join('')}</tr><tr><td>角の和（°）</td>${POLY.map(n => `<td>${(n - 2) * 180}</td>`).join('')}</tr><tr><td>1つの角（°）</td>${POLY.map(n => `<td><b>${angleOf(n)}</b></td>`).join('')}</tr><tr><td>1種類で敷ける</td>${POLY.map(n => `<td>${single.includes(n) ? '○' : '×'}</td>`).join('')}</tr></table>
<p>角の和は，三角形（□−2）こ分。<b>わけ</b>：1つの角が <b>360の約数</b>（何こかで<b>ちょうど360°</b>になる）とき。正五角形は108°で，3こで324°（すき間），4こで432°（重なる）。</p>
<h2>360°になる組み合わせ（カードの枚数の範囲で全部：${list.length}通り。数字は正何角形か）</h2>
<p class="small">1ゲームで360°ができるのは平均3〜4回（プログラムで2000回ためした）。</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:0 4mm" class="small">${list.map(c => `<div>${name(c)}　<span style="color:#555">（${c.map(angleOf).join('＋')}）</span></div>`).join('')}</div>
<p class="small">これは「1つの点のまわりがうまる」組み合わせ。平面全体に広げられるとは限らない（例：5・5・10 は1点はうまるが，続けるとすき間か重なりができる）。全体に広げられる例（点のまわりに並べる順も大事）：3・3・3・4・4，4・8・8，3・6・3・6，4・6・12，3・12・12。</p>
<p><b>次の人があがれない「残り」</b>：どのカードの角（${POLY.map(angleOf).join('，')}）とも同じでない数。例：30°，180°，72°。</p>
<h2>つまずきと声かけ・盛り上げ方</h2>
<ul class="small"><li>180°回転がかけない →「M から各頂点まで，方眼で 右いくつ・上いくつ？ 反対向きに同じだけ進もう」。</li>
<li>タイルがつながらない →「切った形を，回さず・裏返さず，まっすぐ反対側へ」。テープは紙の端をそろえて。</li>
<li>ゲームで和の計算をまちがえる →同じ組の人が確かめる。こえていたらカードを戻す。</li>
<li>作品は「となりの班が何の絵か当てる」と盛り上がる。「さかな」以外の名前がつく形が出たらほめる。</li></ul>`;
};

module.exports = {
  id: 'zukei8', no: 32,
  title: '敷き詰めデザイナー',
  kind: '図形', grade: '中1', prep: 'はさみ・テープ・厚紙',
  lead: 'どんな三角形・四角形も敷き詰まる。切ってずらして自分のタイルを作り，360°ぴったりで勝負',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei8: ' + m); };
    let seed = 12345; const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
    /* 敷き詰め：でたらめな点が，ちょうど1まいに入る */
    const covers = (tiles, w, h, m) => { for (let t = 0; t < 1500; t++) { const p = [rand() * w, rand() * h], n = tiles.filter(T => inPoly(p, T)).length; need(n === 1, `${m} ${p.map(f)} が ${n} まい`); } };
    covers(TRI_T().map(t => t.P), COLS, ROWS, '三角形');
    covers(QUAD_T().map(t => t.P), COLS, ROWS, '四角形');
    const moved = [], turned = []; for (let i = -2; i <= 6; i++) for (let j = -2; j <= 6; j++) { moved.push(FISH.P.map(p => add(p, [6 * i, 6 * j]))); turned.push(TURN.map(p => add((i + j) & 1 ? sub([6, 6], p) : p, [6 * i, 6 * j]))); }
    covers(moved, 24, 24, 'ずらす型'); covers(turned, 24, 24, '回す型');
    need(Math.abs([0, 1, 2].reduce((s, i) => s + inner(TRI, i), 0) - 180) < 1e-9 && Math.abs([0, 1, 2, 3].reduce((s, i) => s + inner(QUAD, i), 0) - 360) < 1e-9 && inner(QUAD, 2) > 180, '角の和・へこみ');
    need(new Set([0, 1, 2].map(i => Math.round(inner(TRI, i)))).size === 3, '三角形の3つの角がちがう');
    need(POLY.map(angleOf).join() === '60,90,108,120,135,144,150', '正多角形の角');
    need(POLY.filter(n => Number.isInteger(360 / angleOf(n))).join() === '3,4,6', '1種類で敷ける');
    const list = combos(); need(list.every(c => c.reduce((s, n) => s + angleOf(n), 0) === 360) && list.some(c => c.join() === '5,5,10') && list.some(c => c.join() === '4,6,12'), '組み合わせ');
    need([30, 180, 72].every(r => !POLY.map(angleOf).includes(r)), 'あがれない残り');
    need(CARDS.length === 36, 'カードは36まい');
    let wins = 0, none = 0; for (let g = 0; g < 2000; g++) { const r = play(rand); need(r.turns === CARDS.length, '36番で終わる'); wins += r.wins; if (!r.wins) none++; }
    need(wins / 2000 >= 3 && none / 2000 < 0.02, `ゲームで360°ができにくい 平均${wins / 2000}`);
    this.stats = { average: wins / 2000 };
  },
};
