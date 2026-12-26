const L = require('../lib.cjs');

/* ───── 光の計算（部屋は よこ m × たて n マス。左下の角から右上へ45°） ───── */
function shoot(m, n) {
  let x = 0, y = 0, dx = 1, dy = 1, refl = 0; const cells = new Set(), pts = [[0, 0]]; let steps = 0;
  for (;;) {
    cells.add(`${Math.min(x, x + dx)},${Math.min(y, y + dy)}`); x += dx; y += dy; steps++;
    const vx = x === 0 || x === m, vy = y === 0 || y === n;
    if (vx && vy) break;
    if (vx) { dx = -dx; refl++; pts.push([x, y]); }
    if (vy) { dy = -dy; refl++; pts.push([x, y]); }
  }
  pts.push([x, y]);
  return { exit: (y === n ? (x === m ? '右上' : '左上') : (x === m ? '右下' : '左下')), refl, cells: cells.size, steps, pts };
}
const gcd = (a, b) => b ? gcd(b, a % b) : a, lcm = (a, b) => a / gcd(a, b) * b;

/* ───── 問題データ ───── */
const EX = [3, 2];
const M1 = [[4, 2], [5, 3], [4, 3], [6, 4], [6, 6], [8, 6], [7, 5], [9, 6], [10, 4]];
const M3 = [[12, 8], [30, 42], [96, 60], [2026, 2027]];
const R3 = { refl: 3, max: 8 };                       // 反射がちょうど3回の部屋
const R4 = { exit: '左上', cells: 12, max: 12 };       // 出口が左上で通るマス12
const all = (max, f) => { const out = []; for (let m = 1; m <= max; m++) for (let n = 1; n <= max; n++) if (f(shoot(m, n))) out.push([m, n]); return out; };
const A3 = all(R3.max, s => s.refl === R3.refl), A4 = all(R4.max, s => s.exit === R4.exit && s.cells === R4.cells);
const show = l => l.map(([m, n]) => `${m}×${n}`).join('，');

/* ───── 図 ───── */
function room(m, n, cell, { path = false, start = true, pad = 3 } = {}) {
  const w = m * cell + pad * 2, h = n * cell + pad * 2, X = i => pad + i * cell, Y = j => pad + (n - j) * cell; let b = '';
  for (let i = 1; i < m; i++) b += L.line(X(i), Y(0), X(i), Y(n), 'stroke="#999" stroke-width="0.2"');
  for (let j = 1; j < n; j++) b += L.line(X(0), Y(j), X(m), Y(j), 'stroke="#999" stroke-width="0.2"');
  b += L.rect(X(0), Y(n), m * cell, n * cell, 'stroke-width="0.8"');
  if (path) b += L.poly(shoot(m, n).pts.map(([x, y]) => [X(x), Y(y)]), 'stroke="#c00" stroke-width="0.7"', false);
  if (start) { b += L.circle(X(0), Y(0), 1.4, 'fill="#000" stroke="none"'); if (!path) b += L.arrow(X(0), Y(0), X(0) + cell * 0.85, Y(0) - cell * 0.85, 'stroke-width="0.7"', 2); }
  return L.svg(w, h, b);
}
function unfold(m, n, cell) {   // 部屋を鏡のようにひろげた図
  const s = shoot(m, n), a = s.cells / m, c = s.cells / n, W = a * m, H = c * n, pad = 3;
  const X = i => pad + i * cell, Y = j => pad + (H - j) * cell; let b = L.rect(X(0), Y(n), m * cell, n * cell, 'fill="#ddd" stroke="none"');
  for (let i = 0; i <= W; i++) b += L.line(X(i), Y(0), X(i), Y(H), 'stroke="#bbb" stroke-width="0.2"');
  for (let j = 0; j <= H; j++) b += L.line(X(0), Y(j), X(W), Y(j), 'stroke="#bbb" stroke-width="0.2"');
  for (let i = 0; i <= a; i++) b += L.line(X(i * m), Y(0), X(i * m), Y(H), 'stroke-width="0.6"');
  for (let j = 0; j <= c; j++) b += L.line(X(0), Y(j * n), X(W), Y(j * n), 'stroke-width="0.6"');
  b += L.line(X(0), Y(0), X(W), Y(H), 'stroke="#c00" stroke-width="0.8" stroke-dasharray="1.8 1"');
  b += L.circle(X(0), Y(0), 1.3, 'fill="#000" stroke="none"') + L.circle(X(W), Y(H), 1.3, 'fill="#000" stroke="none"');
  return L.svg(W * cell + pad * 2, H * cell + pad * 2, b);
}

/* ───── 生徒用 ───── */
const ex = shoot(...EX);
const ansLine = `<p class="small" style="line-height:1.75">予想(　　　)　出口(　　　)<br>反射(　　)回　マス(　　)こ</p>`;
const roomBox = ([m, n]) => `<div class="center" style="display:flex;flex-direction:column;align-items:center;gap:0.5mm"><p class="small"><b>よこ${m}×たて${n}</b></p>${room(m, n, 7)}${ansLine}</div>`;
const rowOf = list => `<div class="row" style="justify-content:space-between;align-items:flex-end;gap:2mm">${list.map(roomBox).join('')}</div>`;

const rule = `<div class="rule"><h3>ルール（30秒でわかる）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:1mm">
<p>① 鏡ばりの部屋の<b>左下の角●</b>から，レーザーを<b>ななめ45°</b>に撃つ。（方眼のマスを対角線に進む）</p>
<p>② かべに当たると，<b>はね返って</b>また45°で進む。</p>
<p>③ 部屋の<b>かど（4すみ）</b>にとびこんだら，そこが<b>出口</b>。おしまい。</p>
<p class="small">反射＝かべではね返った回数（出発と出口の角は数えない）。<br>マス＝レーザーが通ったマスの数。</p>
</div>
<div class="center">${room(EX[0], EX[1], 11, { path: true })}<p class="small">例：よこ${EX[0]}×たて${EX[1]}の部屋<br>出口は<b>${ex.exit}</b>，反射<b>${ex.refl}回</b>，<b>${ex.cells}マス</b></p></div>
</div></div>`;

const p1 = `${rule}
<h2>ミッション1　出口を予想してから撃て（班で点をかせごう）</h2>
<p class="small">① 全員が「出口は左上・右上・右下のどれか」を<b>先に</b>予想して書く。② 定規で線を引く。③ 予想が当たった人は1点。</p>
${rowOf(M1.slice(0, 4))}
${rowOf(M1.slice(4, 7))}
${rowOf(M1.slice(7))}
<p class="big">予想ポイント：（　　　　）点　／${M1.length}点</p>`;

const trow = m => `<tr style="height:5.4mm"><td>${m ? `${m[0]}×${m[1]}` : '　×　'}</td><td></td><td></td><td></td><td></td><td></td></tr>`;
const free = (() => { const c = 7, W = 10, H = 11; let b = ''; for (let i = 0; i <= W; i++) b += L.line(1 + i * c, 1, 1 + i * c, 1 + H * c, 'stroke="#999" stroke-width="0.2"'); for (let j = 0; j <= H; j++) b += L.line(1, 1 + j * c, 1 + W * c, 1 + j * c, 'stroke="#999" stroke-width="0.2"'); return L.svg(W * c + 2, H * c + 2, b); })();

const p2 = `<h2>ミッション2　きまりを見つけろ（ここが勝負）</h2>
<div class="row" style="gap:3mm"><div class="col">
<table class="t"><tr style="white-space:nowrap"><th>よこ×たて</th><th>出口</th><th>反射</th><th>マス</th><th>最大公約数</th><th>最小公倍数</th></tr>${[...M1, null, null].map(trow).join('')}</table></div>
<div><p class="small center">自由実験の方眼（部屋を囲って撃つ）</p>${free}</div></div>
<div class="row" style="gap:3mm">
<div class="box col" style="gap:0.5mm"><h3 style="margin:0">必勝のきまり（言葉や式で書く）</h3>
<p>① 通るマスの数 ＝（　　　　　　　　　　　　　　　　　）</p>
<p>② 反射の回数 ＝（　　　　　　　　　　　　　　　　　　）</p>
<p>③ 出口は，マスの数÷よこ，マスの数÷たて が<br>　奇数か偶数かで決まる。表をうめよう。</p>
<table class="t"><tr><th></th><th>÷よこが奇数</th><th>÷よこが偶数</th></tr><tr style="height:6.4mm"><th>÷たてが奇数</th><td></td><td></td></tr><tr style="height:6.4mm"><th>÷たてが偶数</th><td></td><td>ありえる？</td></tr></table></div>
<div class="box center" style="width:60mm"><h3>ヒント：部屋をひろげる</h3>${unfold(EX[0], EX[1], 5.8)}<p class="small">${EX[0]}×${EX[1]}の部屋を，かべを鏡にしてならべると，光は<b>まっすぐ</b>進む。</p></div></div>
<h2>ミッション3　ラスボス：線を引かずに予言せよ</h2>
<table class="t"><tr><th style="width:28%">部屋（よこ×たて）</th><th>出口</th><th>反射の回数</th><th>通るマスの数</th></tr>${M3.map(([m, n]) => `<tr style="height:6mm"><td><b>${m}×${n}</b></td><td></td><td></td><td></td></tr>`).join('')}</table>
<h2>ミッション4　逆ミッション：部屋を設計せよ</h2>
<div class="row"><div class="col" style="gap:1mm"><p class="small">① よこ・たてが1〜${R3.max}で，<b>反射がちょうど${R3.refl}回</b>になる部屋を全部（${A3.length}こある。よことたてを入れかえた部屋は別に数える）。</p><div class="write" style="height:14mm"></div></div>
<div class="col" style="gap:1mm"><p class="small">② よこ・たてが1〜${R4.max}で，<b>出口が${R4.exit}</b>，<b>通るマス${R4.cells}こ</b>の部屋を全部（${A4.length}こある）。</p><div class="write" style="height:14mm"></div></div></div>
<p class="small">ふり返り：きまりを見つける前と後で，何が変わった？</p><div class="write" style="height:7.5mm"></div>`;

/* ───── 先生用 ───── */
const ansTable = `<table class="t"><tr><th>よこ×たて</th>${M1.map(([m, n]) => `<td>${m}×${n}</td>`).join('')}</tr>
<tr><th>出口</th>${M1.map(([m, n]) => `<td>${shoot(m, n).exit}</td>`).join('')}</tr>
<tr><th>反射</th>${M1.map(([m, n]) => `<td>${shoot(m, n).refl}</td>`).join('')}</tr>
<tr><th>マス</th>${M1.map(([m, n]) => `<td>${shoot(m, n).cells}</td>`).join('')}</tr>
<tr><th>最大公約数</th>${M1.map(([m, n]) => `<td>${gcd(m, n)}</td>`).join('')}</tr>
<tr><th>最小公倍数</th>${M1.map(([m, n]) => `<td>${lcm(m, n)}</td>`).join('')}</tr></table>`;
const figs = list => `<div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:2mm">${list.map(([m, n]) => `<div class="center">${room(m, n, 4.6, { path: true })}<p class="small">${m}×${n}</p></div>`).join('')}</div>`;

const t1 = `<div class="box small"><b>ねらい</b>：たくさん実験して「通るマス＝最小公倍数」「反射＝（よこ＋たて）÷最大公約数－2」というきまりを帰納的に見つける。部屋を鏡のようにひろげる考え（対称移動）で理由を説明する。偶数・奇数で出口が決まることも扱える。<br><b>準備</b>：プリント（両面1枚），定規，鉛筆。</div>
<table class="t"><tr><th style="width:18mm">分</th><th>活動</th><th>先生の動き</th></tr>
<tr><td>0〜4</td><td class="l">ルールと例。3×2を全員でなぞる</td><td class="l">「出口は3つのうちどれ？」と手を挙げさせる</td></tr>
<tr><td>4〜20</td><td class="l">ミッション1（予想→実験）</td><td class="l">線は「マスの角から角へ」。班で1点ずつ競う</td></tr>
<tr><td>20〜34</td><td class="l">ミッション2（表・きまり・ひろげる図）</td><td class="l">先に公約数・公倍数の求め方を1例だけ復習</td></tr>
<tr><td>34〜42</td><td class="l">ミッション3（予言バトル）</td><td class="l">班の予言を黒板に。根拠を1班に言わせる</td></tr>
<tr><td>42〜48</td><td class="l">ミッション4（逆ミッション）</td><td class="l">全部見つけた班を称える</td></tr>
<tr><td>48〜50</td><td class="l">ふり返り</td><td class="l">ひろげる図で「まっすぐの線」を見せてしめる</td></tr></table>
<h3>ミッション1・2の答え</h3>${ansTable}
<p class="small">6×4は3×2の2倍の部屋なので，出口と反射回数は同じで，マスの数だけ2倍になる。6×6のように正方形だと反射は0回。</p>
<h3>実際の道（出口の確かめ用）</h3>${figs(M1)}`;

const t2 = `<div class="box"><h3>必勝のきまりと理由</h3>
<p class="small">よこをa，たてをbとする。部屋を鏡のようにならべると，光はまっすぐな45°の線になる。この線は，よこにもたてにも同じ長さだけ進むので，角に着くのは進んだ長さがaの倍数でもbの倍数でもあるとき。はじめて着くのは<b>最小公倍数 L</b>のとき。</p>
<ul class="small"><li><b>① 通るマス ＝ L</b>（aとbの最小公倍数）。同じマスを2回通ることはない。</li>
<li><b>② 反射 ＝（L÷a－1）＋（L÷b－1）</b>。たてのかべの線を(L÷a－1)本，よこのかべの線を(L÷b－1)本こえるから。最大公約数をgとすると，（a＋b）÷g－2 とも書ける。</li>
<li><b>③ 出口</b>：L÷a が奇数なら右，偶数なら左。L÷b が奇数なら上，偶数なら下。</li></ul>
<table class="t"><tr><th></th><th>÷よこが奇数</th><th>÷よこが偶数</th></tr><tr><th>÷たてが奇数</th><td>右上</td><td>左上</td></tr><tr><th>÷たてが偶数</th><td>右下</td><td>ありえない（L÷aとL÷bが両方偶数なら，Lの半分も公倍数になるから）</td></tr></table></div>
<h3>ミッション3の答え</h3>
<table class="t"><tr><th>部屋</th><th>L（最小公倍数）</th><th>L÷よこ・L÷たて</th><th>出口</th><th>反射</th><th>マス</th></tr>${M3.map(([m, n]) => { const s = m < 500 ? shoot(m, n) : null, l = lcm(m, n), a = l / m, b = l / n; const exit = (b % 2 ? (a % 2 ? '右上' : '左上') : '右下'); return `<tr><td>${m}×${n}</td><td>${l}</td><td>${a}と${b}</td><td><b>${s ? s.exit : exit}</b></td><td><b>${s ? s.refl : a + b - 2}</b></td><td><b>${l}</b></td></tr>`; }).join('')}</table>
<h3>ミッション4の答え</h3>
<p class="small">① 反射${R3.refl}回：<b>${show(A3)}</b><br>（a÷gとb÷gの和が${R3.refl + 2}になる組：1と4，2と3 とその何倍か）</p>
<p class="small">② 出口${R4.exit}・${R4.cells}マス：<b>${show(A4)}</b><br>（L＝${R4.cells}で，L÷よこが偶数，L÷たてが奇数）</p>
<div class="box small"><h3>つまずきと声かけ</h3>
<ul><li>かべではね返る向きをまちがえる → 「当たる角度と同じ角度ではね返る。上下のかべでは上下の向きだけ，左右のかべでは左右の向きだけが逆になる」。</li>
<li>反射の回数を数えまちがえる → かべに当たった点に○をつけてから数える。</li>
<li>きまりが見つからない → 「マスの数の列と最小公倍数の列を見くらべて」。反射は「よこ÷最大公約数」「たて÷最大公約数」を書き足すと見える。</li>
<li>③が難しい → ひろげる図で「部屋がよこに何こ，たてに何こ」並ぶかを数えさせる。</li></ul></div>
<div class="box small"><h3>盛り上げ方</h3>
<ul><li>ミッション3は，全部の班に予言させてから答え合わせする。12×8は6×4のたて・よこを2倍した部屋なので，出口と反射の回数が同じになることで確かめられる。</li>
<li>早い班には「反射が${R3.refl}回の部屋の，よこ：たて を調べてみよう。どんな比がある？ なぜ？」と問う（1：4と2：3の形だけになる）。</li></ul></div>`;

module.exports = {
  id: 'laser2', no: 2, title: 'ビリヤード・レーザー', kind: 'レーザー', grade: '中1〜', prep: '鉛筆・定規',
  lead: '鏡の部屋に45°で撃つ。出口は描かずに当てられる',
  student: [p1, p2], teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    // きまりを全部の部屋（60×60まで）でシミュレーションと照合
    for (let a = 1; a <= 60; a++) for (let b = 1; b <= 60; b++) {
      const s = shoot(a, b), l = lcm(a, b), g = gcd(a, b);
      ok(s.cells === l && s.steps === l, `マス ${a}×${b}`);
      ok(s.refl === (a + b) / g - 2 && s.pts.length === s.refl + 2, `反射 ${a}×${b}`);
      const x = l / a % 2 ? '右' : '左', y = l / b % 2 ? '上' : '下';
      ok(s.exit === x + y && s.exit !== '左下', `出口 ${a}×${b}`);
    }
    ok(ex.exit === '左上' && ex.refl === 3 && ex.cells === 6, '例の数値');
    // ラスボスの大きい部屋もシミュレーションで照合
    for (const [a, b] of M3) { const s = shoot(a, b), l = lcm(a, b); ok(s.cells === l && s.refl === (a + b) / gcd(a, b) - 2, `ラスボス ${a}×${b}`); ok(s.exit === (l / a % 2 ? '右' : '左') + (l / b % 2 ? '上' : '下'), 'ラスボス出口'); }
    ok(A3.length === 8 && A4.length === 6, `逆ミッションの個数 ${A3.length} ${A4.length}`);
    ok(new Set(M1.map(r => shoot(...r).exit)).size === 3, 'ミッション1の出口が3種類ない');
  },
};
