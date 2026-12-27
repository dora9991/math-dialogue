/* 土地の境界線をまっすぐに：等積変形の競争 */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f } = L;

/* ───── 境界線の道具 ─────
 * 土地は横14・たて8。境界線は上の辺の A(7,8) から下の辺 B まで，下へ下へと折れる。 */
const H = 8, W = 14, AX = 7;
/* 左側の面積（台形に分ける） */
const leftArea = P => P.slice(1).reduce((s, q, i) => s + (P[i][0] + q[0]) / 2 * (P[i][1] - q[1]), 0);
/* 下の折れ点から順に1つずつ消す。返り値は各回の [新しい下の端x, 消した点, 基準の線の上の点, もとの下の端] */
function straighten(P) {
  const out = [];
  while (P.length > 2) {
    const n = P.length, a = P[n - 3], b = P[n - 2], c = P[n - 1];
    const x = b[0] + (c[0] - a[0]) * b[1] / a[1];
    out.push({ x, a, b, c });
    P = [...P.slice(0, n - 2), [x, 0]];
  }
  return { steps: out, X: P[1][0] };
}
const NM = k => k === 1 ? ['A', 'P', 'B'] : k === 2 ? ['A', 'P', 'Q', 'B'] : ['A', 'P', 'Q', 'R', 'B'];
const mk = (xs, ys) => xs.map((x, i) => [x, ys[i]]);

const EX = mk([7, 11, 5], [8, 4, 0]);
const Q1 = mk([7, 10, 5], [8, 4, 0]);
const Q2 = mk([7, 4, 11], [8, 2, 0]);
const Q3 = mk([7, 5, 8, 7], [8, 4, 2, 0]);
const Q4 = mk([7, 2, 9, 4, 11], [8, 6, 4, 2, 0]);
const TRI = { B: [0, 0], C: [12, 0], A: [9, 6], P: [3, 0], M: [6, 0], Q: [10, 4] };

/* ───── 図 ───── */
function field(u, P, { names = true, labels = true, shade = true, answer = false, pad = 5 } = {}) {
  const x0 = -2, x1 = 16, w = (x1 - x0) * u + pad * 2, h = H * u + pad * 2 + (labels ? 2 : 0);
  const X = x => pad + (x - x0) * u, Y = y => pad + (H - y) * u, M = p => [X(p[0]), Y(p[1])];
  let s = '';
  if (P && shade) s += poly([M([0, H]), ...P.map(M), M([0, 0])], 'fill="#ddd" stroke="none"');
  for (let x = x0; x <= x1; x++) s += line(X(x), Y(0), X(x), Y(H), x < 0 || x > W ? 'stroke="#bbb" stroke-width="0.2" stroke-dasharray="0.8 0.8"' : 'stroke="#999" stroke-width="0.2"');
  for (let y = 0; y <= H; y++) s += line(X(0), Y(y), X(W), Y(y), 'stroke="#999" stroke-width="0.2"') + line(X(x0), Y(y), X(0), Y(y), 'stroke="#bbb" stroke-width="0.2" stroke-dasharray="0.8 0.8"') + line(X(W), Y(y), X(x1), Y(y), 'stroke="#bbb" stroke-width="0.2" stroke-dasharray="0.8 0.8"');
  s += rect(X(0), Y(H), W * u, H * u, 'stroke-width="0.7"') + line(X(x0), Y(0), X(x1), Y(0), 'stroke-width="0.35"');
  if (labels) for (let x = 0; x <= W; x++) s += text(X(x), Y(0) + 3, x, 2.5);
  s += circle(X(AX), Y(H), 1.1, 'fill="#000"');
  if (P) {
    s += poly(P.map(M), answer ? 'stroke="#888" stroke-width="0.5"' : 'stroke-width="0.8"', false);
    if (names) P.forEach((p, i) => { const nm = NM(P.length - 2)[i]; s += circle(X(p[0]), Y(p[1]), 1, 'fill="#000"'); const left = i > 0 && i < P.length - 1 && p[0] < P[i - 1][0]; s += text(X(p[0]) + (i === 0 ? 0 : left ? -3.2 : 3.2), Y(p[1]) + (i === 0 ? -2.8 : i === P.length - 1 ? -2.5 : 0), nm, 4, 'font-weight="bold" style="paint-order:stroke;stroke:#fff;stroke-width:0.7mm"'); });
  } else s += text(X(AX), Y(H) - 2.8, 'A', 4, 'font-weight="bold"');
  if (answer && P) {
    const r = straighten(P);
    r.steps.forEach((st, i) => {
      s += line(...M(st.a), ...M(st.c), 'stroke="#555" stroke-width="0.35" stroke-dasharray="0.7 0.9"') + line(...M(st.b), ...M([st.x, 0]), 'stroke="#000" stroke-width="0.45" stroke-dasharray="2 1"') + circle(X(st.x), Y(0), 0.8, 'fill="#fff" stroke="#000"');
      if (i < r.steps.length - 1) s += text(X(st.x), Y(0) - 2.5, `${i + 1}`, 3, 'style="paint-order:stroke;stroke:#fff;stroke-width:0.7mm"');
    });
    s += line(...M(P[0]), ...M([r.X, 0]), 'stroke-width="1"') + text(X(r.X), Y(0) - 3, 'X', 4, 'font-weight="bold" style="paint-order:stroke;stroke:#fff;stroke-width:0.7mm"');
  }
  return svg(w, h, s);
}
function triFig(u, { answer = false } = {}) {
  const pad = 5, w = 12 * u + pad * 2, h = 6 * u + pad * 2, M = p => [pad + p[0] * u, pad + (6 - p[1]) * u];
  let s = '';
  for (let x = 0; x <= 12; x++) s += line(...M([x, 0]), ...M([x, 6]), 'stroke="#bbb" stroke-width="0.2"');
  for (let y = 0; y <= 6; y++) s += line(...M([0, y]), ...M([12, y]), 'stroke="#bbb" stroke-width="0.2"');
  const { A, B, C, P, Q, M: m } = TRI;
  s += poly([M(A), M(B), M(C)], 'stroke-width="0.6"');
  if (answer) s += line(...M(A), ...M(P), 'stroke-dasharray="0.7 0.9"') + line(...M(m), ...M(Q), 'stroke-dasharray="2 1" stroke-width="0.45"') + line(...M(P), ...M(Q), 'stroke-width="1.2"') + text(M(m)[0], M(m)[1] + 3, 'M', 3.5) + text(M(Q)[0] + 3, M(Q)[1] - 1, 'Q', 3.8, 'font-weight="bold"');
  s += circle(...M(P), 1.1, 'fill="#000"');
  for (const [n, p, dx, dy] of [['A', A, 0, -3], ['B', B, -3, 1], ['C', C, 3, 1], ['P', P, 0, 3.2]]) s += text(M(p)[0] + dx, M(p)[1] + dy, n, 4, 'font-weight="bold"');
  return svg(w, h, s);
}
/* ルールの説明図（小さい方眼） */
function ruleFig(stage) {
  const u = 4.2, pad = 4, M = p => [pad + (p[0] - 2) * u, pad + (H - p[1]) * u];
  let s = rect(...M([2, H]), 12 * u, H * u, 'stroke-width="0.6"');
  const [A, P, B] = EX, X = straighten(EX).X;
  if (stage === 0) s += poly(EX.map(M), 'stroke-width="0.9"', false);
  if (stage === 1) s += poly(EX.map(M), 'stroke-width="0.35"', false) + line(...M(A), ...M(B), 'stroke-dasharray="0.7 0.9"') + line(...M(P), ...M([X, 0]), 'stroke-dasharray="2 1" stroke-width="0.5"');
  if (stage === 2) s += poly(EX.map(M), 'stroke="#999" stroke-width="0.35" stroke-dasharray="1 1"', false) + line(...M(A), ...M([X, 0]), 'stroke-width="1"');
  const lab = (p, n, dx, dy) => circle(...M(p), 0.8, 'fill="#000"') + text(M(p)[0] + dx, M(p)[1] + dy, n, 3.6, 'font-weight="bold"');
  s += lab(A, 'A', -3, 2);
  if (stage < 2) s += lab(P, 'P', 3, 0) + lab(B, 'B', -2.5, -2.5);
  if (stage > 0) s += lab([X, 0], 'X', 3, -2.5);
  return svg(12 * u + pad * 2, H * u + pad * 2, s);
}

/* ───── 生徒用 ───── */
const cap = (t, s) => `<div style="text-align:center;line-height:1.3">${s}<div class="small">${t}</div></div>`;
const side = items => `<div class="col" style="font-size:9.8pt;line-height:2.2;gap:0">${items}</div>`;
const prob = (label, P, u, right) => `<div style="font-weight:bold;font-size:10.5pt">${label}</div><div class="row" style="align-items:center;gap:2mm"><div style="flex:none">${field(u, P)}</div>${side(right)}</div>`;
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3>
<p style="font-size:10pt">くまさん（灰色）とうさぎさん（白）の土地の<b>境界線が折れ曲がっていて不便</b>。A を通る<b>まっすぐな線1本</b>に引き直したい。ただし<b>2人の面積は少しも変えない</b>。下の辺のどこ（X）に引けばよい？</p>
<div class="row" style="justify-content:center;gap:3mm">${cap('① 境界は A→P→B', ruleFig(0))}${cap('② P を通り AB に平行な線 → X', ruleFig(1))}${cap('③ AX が新しい境界', ruleFig(2))}</div>
<p style="font-size:10pt"><b>ひみつ</b>：△ABPと△ABXは，<b>底辺ABが同じで，高さも同じ</b>（PX∥AB）→ 面積が同じ！　平行線は三角定規2枚か，方眼の「右へ○，下へ○」で引く。</p></div>
<h2>ミッション1　折れ点が1つ：まっすぐな境界 AX を引け</h2>
${prob('問題ア', Q1, 7.2, '<p>X は下の辺の左から</p><p>（　　　）マス</p><p>引く前のくまさんの面積</p><p>（　　　）</p><p>引いた後　（　　　）</p>')}
${prob('問題イ', Q2, 7.2, '<p>X は下の辺の左から</p><p>（　　　）マス</p><p>引く前のくまさんの面積</p><p>（　　　）</p><p>引いた後　（　　　）</p>')}`;

const p2 = `
<h2>ミッション2・3　折れ点が2つ・3つ：下の折れ点から1つずつ消せ</h2>
<p class="small">① 下の端 B と，2つ上の点を線で結ぶ → 間の折れ点を通る平行線を引く → 下の辺とぶつかる点が<b>新しい B</b>。<b>折れ点がなくなるまでくり返す</b>。点線のマス（土地の外）も使ってよい。</p>
${prob('ミッション2（折れ点2つ）', Q3, 7.6, '<p>1回目の新しい下の端</p><p>左から（　　　）マス</p><p>さいごの X</p><p>左から（　　　）マス</p>')}
${prob('ミッション3（折れ点3つ）　本気', Q4, 7.6, '<p>1回目（　　　）</p><p>2回目（　　　）</p><p>さいごの X</p><p>左から（　　　）マス</p>')}
<div class="box" style="line-height:2"><b>まっすぐ職人のわざ</b>を言葉で書こう：折れ点が何こあっても，<br>（　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　　）</div>
<h2>挑戦　三角形の土地を，辺の上の点 P を通る直線で2等分せよ</h2>
<div class="row" style="align-items:center">${triFig(6.2)}${side('<p class="small" style="line-height:1.7">ヒント：BCのまん中の点 M と A を結ぶと，面積は半分ずつ。これを P を通る線 PQ に「まっすぐ職人のわざ」で引き直そう。</p><p>Q はどこ？ 辺（　　）の上</p>')}</div>`;

const battle = k => `<div style="font-weight:bold;font-size:10pt">${k}回戦　作った人（　　　　）　引く人（　　　　）</div><div class="row" style="align-items:center;gap:2mm"><div style="flex:none">${field(7, null)}</div>${side('<p>折れ点の数（　）こ</p><p>左の面積 S＝（　　）</p><p>S÷4－7＝（　　）</p><p>引いた X＝（　　）</p><p>○・× 点（　）</p>')}</div>`;
const p3 = `
<h2>ミッション4　対戦「境界線バトル」（2人）</h2>
<div class="box" style="font-size:9.3pt;line-height:1.55">
① さいころをふる：<b>1・2→折れ点1こ，3・4→2こ，5・6→3こ</b>。相手のプリントに，A から下の辺まで境界線をかく。<br>
　折れ点と下の端は<b>方眼の点</b>で，<b>左から4〜10マス</b>の間。線は<b>必ず下へ下へ</b>進む（横や上へは行かない）。<br>
② かかれた人は<b>4分以内</b>に，<b>平行線を使って</b>まっすぐな境界 AX を引く（面積の計算で X を出すのは禁止。引いた線は消さない）。<br>
③ かいた人は，そのあいだに<b>左の土地の面積 S</b> を数え，正しい X＝<b>S÷4－7</b>（左からのマス数）を出す。<br>
④ 引いた X と正しい X の<b>ちがいが4分の1マス以内</b>なら，引いた人に<b>折れ点の数の点</b>。はずれ・時間切れなら，かいた人に1点。<br>
　面積の数えまちがいは，2人でいっしょに数え直して，正しい値で判定する。<br>
⑤ 役を交代しながら，1人2回ずつ引いたら終わり（時間が来たら，引いた回数が同じところで終わり）。合計点が多い人の勝ち。同点は引き分け。</div>
<p class="small">自分のプリントに相手が問題をかく。面積は，折れ点の高さで横に切ると<b>台形</b>（上の長さ＋下の長さ）×高さ÷2 の合計になる。</p>
${[1, 2].map(battle).join('')}
<div class="box"><b>合計点</b>（　　　）点　　<b>なぜ X＝S÷4－7？</b>（　　　　　　　　　　　　　　　　　　　　　）<br>
<b>ふり返り</b>　面積を変えずに形を変えるコツは（　　　　　　　　　　　　　　　　　　　　　）</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜6分', 'ルール。「底辺と高さが同じ三角形は，頂点の位置がちがっても面積が同じ」を黒板で確認。平行線の引き方（方眼なら右へ○下へ○）を1回やって見せる。'],
  ['6〜13分', 'ミッション1（個人）。面積は台形で確かめる。'],
  ['13〜26分', 'ミッション2・3（ペア）。3つの折れ点は「1つ消すと2つの問題になる」がポイント。'],
  ['26〜29分', 'わざを言葉にして共有。'],
  ['29〜44分', 'ミッション4 対戦。早いペアは挑戦（三角形の2等分）。'],
  ['44〜50分', '挑戦の答え合わせと「なぜ S÷4−7」の説明。ふり返り。'],
];
const t1 = () => {
  const r3 = straighten(Q3), r4 = straighten(Q4);
  const row = (n, P) => { const r = straighten(P); return `<tr><th>${n}</th><td>左から <b>${r.X}</b> マス</td><td>${leftArea(P)}</td></tr>`; };
  return `
<div class="box"><b>ねらい</b>：<b>平行線と面積</b>（底辺が共通で高さが等しい三角形）を使って，面積を変えずに多角形の辺の数を減らす（<b>等積変形</b>）。くり返し使えることに気づく。<br>
<b>準備</b>：定規（三角定規2枚があると平行線が引きやすい），鉛筆，さいころ（ペアに1個）。3ページ目は1人1枚。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1〜3の答え</h2>
<table class="t"><tr><th>問題</th><th>正しい X</th><th>くまさんの面積（前も後も同じ）</th></tr>${row('ア', Q1)}${row('イ', Q2)}${row('ミッション2', Q3)}${row('ミッション3', Q4)}</table>
<p class="small">途中の下の端：ミッション2は ${r3.steps.map(s => s.x).join('→')}，ミッション3は ${r4.steps.map(s => s.x).join('→')}。図の点線が基準の線，破線が平行線，太線が答え。</p>
<div class="row" style="justify-content:space-between">${cap('問題ア', field(4.5, Q1, { answer: true }))}${cap('問題イ', field(4.5, Q2, { answer: true }))}</div>
<div class="row" style="justify-content:space-between">${cap('ミッション2', field(4.5, Q3, { answer: true }))}${cap('ミッション3', field(4.5, Q4, { answer: true }))}</div>`;
};
const t2 = () => `
<h2>挑戦の答え</h2>
<div class="row" style="align-items:center">${triFig(6.6, { answer: true })}<div class="col small" style="line-height:1.8">
<p>M は BC のまん中。AM で △ABM＝△AMC（底辺が同じ長さ，高さが共通）。</p>
<p>M を通って <b>AP に平行な線</b>を引き，辺 AC との交点を Q とする。△APM＝△APQ なので，<b>PQ が2等分線</b>。</p>
<p>方眼では Q は B から右へ${TRI.Q[0]}，上へ${TRI.Q[1]}。△QPC＝9×4÷2＝18，全体36の半分。</p></div></div>
<h2>「X＝S÷4−7」のわけ</h2>
<div class="box">新しい境界 AX の左側は台形。上の長さ7，下の長さ X，高さ8 だから　(7＋X)×8÷2＝S　→　<b>X＝S÷4−7</b>。面積が変わらなければ，X は1つに決まる。</div>
<h2>対戦のしくみ</h2>
<ul class="small"><li>折れ点と下の端が左から4〜10マスなら，X は1〜13マスになり，土地の中におさまる。途中の下の端は土地の外に出ることがあるが，点線のマス（左右2マス）の中におさまる（どんなかき方でも）。</li>
<li>引く人は面積の計算を使わない（使うと平行線の練習にならない）。平行線の跡が残っているかを相手が見る。</li></ul>
<h2>つまずきと声かけ</h2>
<ul class="small">
<li>平行線を引く点をまちがえる（折れ点でなく A を通してしまう）→「<b>消したい点</b>を通る線を引こう」</li>
<li>基準の線がわからない →「消したい点の<b>両どなり</b>を結ぼう」</li>
<li>2回目で最初の境界に戻る →「1回目で消した点は指でかくして，新しい境界だけ見よう」</li>
<li>土地の外に点が出てあわてる →「下の辺を<b>のばして</b>考える。最後は中にもどる」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>ミッション1の前に，「X はどこ？」を全員に指でさして予想させる。面積を数えると近くても当たらない人が多い。</li>
<li>早いペア：「折れ点4こ」の境界を作って相手に出す（同じわざを4回）。</li></ul>`;

module.exports = {
  id: 'toui1', no: 39,
  title: '土地の境界線をまっすぐに',
  kind: '図形', grade: '中2', prep: '定規・鉛筆・さいころ',
  lead: '折れ曲がった土地の境界を，面積を変えずにまっすぐに引き直す「境界職人」対決',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('toui1: ' + m); };
    /* 多角形の座標の面積（靴ひも）でも確かめる */
    const shoe = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
    const left = P => shoe([[0, H], ...P, [0, 0]]);
    for (const [n, P] of [['例', EX], ['ア', Q1], ['イ', Q2], ['M2', Q3], ['M3', Q4]]) {
      const r = straighten(P);
      need(P[0][0] === AX && P[0][1] === H && P[P.length - 1][1] === 0, n + ' 端');
      need(Number.isInteger(r.X) && r.steps.every(s => Number.isInteger(s.x) && s.x >= -2 && s.x <= 16), n + ' 整数にならない');
      need(Math.abs(left(P) - left([P[0], [r.X, 0]])) < 1e-9 && Math.abs(left(P) - leftArea(P)) < 1e-9, n + ' 面積');
      need(Math.abs(r.X - (left(P) / 4 - 7)) < 1e-9, n + ' 式');
      let cur = P; for (const s of r.steps) { const nx = [...cur.slice(0, -2), [s.x, 0]]; need(Math.abs(left(nx) - left(P)) < 1e-9, n + ' 途中の面積'); cur = nx; }
    }
    /* 対戦：折れ点1〜3こ，x=4〜10，下へ進む全部の境界線 */
    const xs = [4, 5, 6, 7, 8, 9, 10];
    const chains = (k, top) => k === 0 ? [[]] : Array.from({ length: top - 1 }, (_, i) => i + 1).flatMap(y => chains(k - 1, y).flatMap(rest => xs.map(x => [[x, y], ...rest])));
    for (let k = 1; k <= 3; k++) for (const c of chains(k, H)) for (const b of xs) {
      const P = [[AX, H], ...c, [b, 0]], r = straighten(P);
      need(r.X >= 1 - 1e-9 && r.X <= 13 + 1e-9 && r.steps.every(s => s.x >= -2 - 1e-9 && s.x <= 16 + 1e-9), `対戦がはみ出す ${P.join(' ')} ${r.X}`);
    }
    /* 挑戦 */
    const { A, B, C, P, M, Q } = TRI, cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    need(M[0] === (B[0] + C[0]) / 2 && cross(A, C, Q) === 0 && (Q[0] - M[0]) * (A[1] - P[1]) === (Q[1] - M[1]) * (A[0] - P[0]), '挑戦のQ');
    need(shoe([P, C, Q]) === shoe([A, B, C]) / 2, '挑戦の面積');
  },
};
