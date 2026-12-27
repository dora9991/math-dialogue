/* 折り紙の数学：√2・60°・3等分。折り図はすべて座標（鏡映）から計算してかく */
const L = require('../lib.cjs');
const { svg, line, circle, text, poly, f, R } = L;

/* ───── 折りの計算（y は上向き） ───── */
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], dist = (p, q) => Math.hypot(...sub(p, q));
const side = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
const reflect = (p, a, b) => { const d = sub(b, a), t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return [2 * (a[0] + t * d[0]) - p[0], 2 * (a[1] + t * d[1]) - p[1]]; };
/* 多角形のうち，直線 ab の sgn 側を残す */
const clip = (P, a, b, sgn) => { const out = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], u = sgn * side(a, b, p), v = sgn * side(a, b, q); if (u >= -1e-12) out.push(p); if (u * v < -1e-18) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]); }); return out; };
/* 折り目 ab で，点 m のある側を折る */
const fold = (P, a, b, m) => { const s = Math.sign(side(a, b, m)); return { stay: clip(P, a, b, -s), flap: clip(P, a, b, s).map(p => reflect(p, a, b)) }; };
const meet = (a, b, c, d) => { const s = side(c, d, a), t = side(c, d, b); return [a[0] + (b[0] - a[0]) * s / (s - t), a[1] + (b[1] - a[1]) * s / (s - t)]; };
const angleAt = (o, p, q) => { const u = sub(p, o), v = sub(q, o); return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)))) / R; };
const areaOf = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/* ───── 紙とお題の座標 ───── */
const A = [0, 0], B = [1, 0], C = [1, 1], D = [0, 1], SQ = [A, B, C, D];
/* A4（mm） */
const W = 210, H = 297, A4 = [[0, 0], [W, 0], [W, H], [0, H]];
const c1 = [[0, H], [W, H - W]];                                                 // ① 45°の折り目
const c2 = [[0, H], [H * Math.tan(22.5 * R), 0]];                                // ② 左の辺を①の折り目に重ねる
/* 60°（B を真ん中の線へ，折り目は A を通る） */
const B60 = [0.5, Math.sqrt(3) / 2], crease60 = [A, [1, Math.tan(30 * R)]];
/* 3等分（B を上の辺の真ん中 M へ） */
const haga = m => { const M = [m, 1], mid = [(1 + m) / 2, 0.5], v = sub(M, B), p = [mid[0] - v[1], mid[1] + v[0]], a = meet(mid, p, A, D), b = meet(mid, p, B, C), A2 = reflect(A, a, b), F = meet(M, A2, A, D); return { M, crease: [a, b], E: b, A2, F, DF: dist(D, F) }; };
const H2 = haga(0.5), H4 = haga(0.75);

/* ───── 折り図 ───── */
function fig(wu, hu, k, draw, { pl = 5, pr = 5, pt = 5, pb = 5 } = {}) {
  const X = x => pl + x * k, Y = y => pt + (hu - y) * k, P = p => [X(p[0]), Y(p[1])];
  return svg(wu * k + pl + pr, hu * k + pt + pb, draw({ X, Y, P, k }));
}
const paper = (P, pts, fill = '#fff', o = '') => poly(pts.map(P), `fill="${fill}" stroke-width="0.45" ${o}`);
const dash = (P, [a, b], o = 'stroke-width="0.6" stroke-dasharray="2.2 1.3"') => line(...P(a), ...P(b), o);
const thin = (P, [a, b]) => line(...P(a), ...P(b), 'stroke="#777" stroke-width="0.3" stroke-dasharray="3 0.8 0.6 0.8"');
const dot = (P, p) => circle(...P(p), 0.8, 'fill="#000"');
const lab = (P, p, s, dx = 0, dy = 0, size = 3.6) => { const [x, y] = P(p); return text(x + dx, y + dy, s, size, 'font-weight="bold"'); };
/* 曲がった矢印 */
const bow = (P, from, to, bend = 0.3) => {
  const [x1, y1] = P(from), [x2, y2] = P(to), cx = (x1 + x2) / 2 + (y2 - y1) * bend, cy = (y1 + y2) / 2 - (x2 - x1) * bend, a = Math.atan2(y2 - cy, x2 - cx);
  const head = [[x2, y2], [x2 - 2.4 * Math.cos(a - 25 * R), y2 - 2.4 * Math.sin(a - 25 * R)], [x2 - 2.4 * Math.cos(a + 25 * R), y2 - 2.4 * Math.sin(a + 25 * R)]];
  return `<path d="M ${f(x1)} ${f(y1)} Q ${f(cx)} ${f(cy)} ${f(x2)} ${f(y2)}" fill="none" stroke="#000" stroke-width="0.45"/>` + poly(head, 'fill="#000" stroke="none"');
};
const folded = (P, poly0, crease, m, ghost = true) => { const r = fold(poly0, crease[0], crease[1], m); return (ghost ? poly(poly0.map(P), 'stroke="#888" stroke-width="0.25" stroke-dasharray="0.8 0.8"') : '') + paper(P, r.stay) + paper(P, r.flap, '#ccc'); };
const corners = (P, names = 'ABCD') => [[A, -2.6, 2.4], [B, 2.6, 2.4], [C, 2.6, -2.4], [D, -2.6, -2.4]].map(([p, dx, dy], i) => names[i] === ' ' ? '' : lab(P, p, names[i], dx, dy)).join('');
const step = (n, t, g) => `<div style="flex:1;text-align:center;line-height:1.35">${g}<div style="font-size:9pt"><b>${n}</b> ${t}</div></div>`;
const row = a => `<div class="row" style="align-items:flex-end;gap:2mm">${a.join('')}</div>`;
const blank = (w = 16) => `<span style="display:inline-block;width:${w}mm;border-bottom:0.3mm solid #000">&nbsp;</span>`;
const R2 = '<span style="white-space:nowrap"><span style="font-family:\'DejaVu Sans\',sans-serif">√</span><span style="border-top:0.09em solid #000;padding:0 0.06em">2</span></span>';

/* A4 の図 */
const K4 = 0.21;
const a4a = fig(W, H, K4, ({ P }) => paper(P, A4) + dash(P, c1) + bow(P, [W, H], [0, H - W], 0.22));
const a4b = fig(W, H, K4, ({ P }) => folded(P, A4, c1, [W, H]));
const a4c = fig(W, H, K4, ({ P }) => paper(P, A4) + thin(P, c1) + dash(P, c2) + bow(P, [0, 175], reflect([0, 175], ...c2), 0.3) + dot(P, [0, 0]) + lab(P, [0, 0], '角あ', 4, -3) + lab(P, [135, 180], '①の折り目', 4, -2, 3));
const half = fig(W, H, 0.18, ({ P }) => paper(P, A4) + paper(P, [[0, 0], [W, 0], [W, H / 2], [0, H / 2]], '#ddd') + lab(P, [W / 2, H], '1', 0, -2.5) + lab(P, [0, H / 2], 'x', -3, 0) + lab(P, [W, H / 4], 'x/2', 5, 0) + lab(P, [W / 2, H / 4], 'A5', 0, 0), { pl: 7, pr: 11 });

/* 正方形の図 */
const K = 36;
const s1 = fig(1, 1, K, ({ P }) => paper(P, SQ) + dash(P, [[0.5, 0], [0.5, 1]]) + bow(P, [0.93, 0.7], [0.07, 0.7], 0.25) + corners(P));
const s2 = fig(1, 1, K, ({ P }) => paper(P, SQ) + thin(P, [[0.5, 0], [0.5, 1]]) + dash(P, crease60) + bow(P, B, B60, -0.35) + dot(P, A) + corners(P));
const s3 = fig(1, 1, K, ({ P }) => folded(P, SQ, crease60, B) + line(...P([0.5, 0]), ...P(B60), 'stroke="#777" stroke-width="0.3" stroke-dasharray="3 0.8 0.6 0.8"') + dot(P, B60) + lab(P, B60, "B'", -3.5, -1.5) + corners(P, 'A CD'));
const t1f = fig(1, 1, K, ({ P }) => paper(P, SQ) + thin(P, [[0.5, 0], [0.5, 1]]) + dot(P, H2.M) + lab(P, H2.M, 'M', 0, -3) + bow(P, [0.93, 0.75], [0.07, 0.75], 0.2) + corners(P), { pt: 6 });
const t2f = fig(1, 1, K, ({ P }) => paper(P, SQ) + dash(P, H2.crease) + bow(P, B, H2.M, 0.3) + dot(P, H2.M) + lab(P, H2.M, 'M', 0, -3) + corners(P), { pt: 6 });
const t3f = fig(1, 1, K, ({ P }) => folded(P, SQ, H2.crease, B) + dot(P, H2.F) + dot(P, H2.E) + dot(P, H2.M) + lab(P, H2.M, 'M', 0, -3) + lab(P, H2.F, 'F', -3, -1) + lab(P, H2.E, 'E', 3, 0) + corners(P, 'A CD'), { pt: 6 });

/* ───── 生徒用 ───── */
const legend = fig(1, 1, 22, ({ P }) => folded(P, SQ, [[0.35, 0], [1, 0.65]], B), { pl: 2, pr: 2, pt: 2, pb: 2 });
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:0.8mm">
<p>● どのミッションも <b>①予想する → ②折って確かめる → ③わけを言う</b> の順。</p>
<p>● 予想が当たれば <b>1点</b>，わけが書ければ <b>2点</b>。予想は外れてもよい（消さない）。</p>
<p>● 折るときは<b>角と辺をぴったり合わせ</b>，つめでしっかり折り目をつける。</p>
<p>● 図の見方：<b>太い点線</b>＝これから折る線　<b>矢印</b>＝動かす向き　<b>灰色</b>＝紙のうら</p></div>
<div style="flex:none;text-align:center">${legend}<div class="small">角を折った図</div></div></div></div>
<h2>ミッション1　A4の紙にかくれた数（A4の紙2まい・定規）</h2>
<p><b>予想</b>：A4の長い辺は，短い辺の何倍？　　ア 1.3倍　　イ 1.4倍　　ウ 1.5倍　　→（　　　）</p>
${row([step('①', '右上の角を左の辺にのせて折る', a4a), step('', '折ったら，いったん<b>開く</b>', a4b), step('②', '左の辺を①の折り目に重ねる', a4c)])}
<p>②で，左下の<b>角あ</b>はどこに来た？（${blank(70)}）</p>
<p>①の折り目は，1辺が短い辺の<b>正方形の</b>（${blank(20)}）。だから，短い辺を1とすると長い辺は（${blank(20)}）。</p>
<div class="row" style="align-items:center"><div class="col">
<p><b>わけ（式で）</b>：もう1まいの A4 を半分に折ると A5。A5は A4 と<b>同じ形（相似）</b>だ（左下の角をそろえ，同じ向きに重ねて定規を当てる。左下の角と，2つの右上の角が一直線にならぶ）。</p>
<p>短い辺を1，長い辺を x とすると，A5の短い辺は（　　），長い辺は（　　）。</p>
<p>相似だから　1 : x ＝（　　）:（　　）<br>これより　x<sup>2</sup> ＝（　　）　→　x ＝（　　　）</p>
<p>A3はA4を2まい並べた形。長い辺はA4の（　　　）倍。</p></div><div style="flex:none">${half}</div></div>`;

const p2 = `
<h2>ミッション2　折るだけで60°（折り紙1まい）</h2>
${row([step('①', '半分に折って開く', s1), step('②', '<b>Aを通る</b>折り目で，Bを真ん中の線へ', s2), step('③', "Bが乗った点 B' に印をつける", s3)])}
<p><b>予想</b>（③の前に）：角 ∠BAB' は（　　　）°　　<b>測らずに</b>：折り目と辺ABの角は（　　　）°</p>
<p>開いて，A・B・B' をむすぶと，△ABB' は（${blank(30)}）。<b>わけ</b>（AB と AB'，AB' と BB' をくらべる）：</p>
<div class="write" style="height:20mm"></div>
<p>おまけ：この紙をもう1回折って <b>15°</b> の角を作れ。どう折った？（${blank(62)}）</p>
<h2>ミッション3　本気：1辺を3等分せよ（折り紙1まい）</h2>
${row([step('①', '上の辺の真ん中 M に印', t1f), step('②', '右下の角 B を M にぴったり', t2f), step('③', 'もとの下の辺ABが左の辺と交わる点 F に印', t3f)])}
<p><b>予想</b>：DF : FA ＝　ア 1:1　イ 3:2　ウ 2:1　エ 5:3　→（　　　）</p>
<p><b>確かめ</b>：開いて，Dを F に合わせて横に折る。次に下の辺を今の折り目に合わせて折る。3つは同じ幅？（　　　）</p>
<div class="box"><b>わけ</b>（1辺を1とする）　① CE＝a とする。折ったので ME＝BE＝（　　　）。△MCE で三平方の定理：<br>　　a<sup>2</sup>＋（　　）<sup>2</sup>＝（　　　）<sup>2</sup>　→　a＝（　　　）。　CE : CM : ME ＝（　　:　　:　　）<br>② 角EMF は，もとの角Bだから（　　）°。だから △DFM と △（　　　）は相似。<br>③ DF : CM ＝ DM : CE　だから　DF＝（　　　）。</div>`;

/* 班対抗のお題 */
const TASKS = [
  ['あ', 1, '面積が，もとの正方形の<b>ちょうど半分</b>の正方形', 'すき間も重なりもなく，2重になっている'],
  ['い', 1, '<b>22.5°</b> の角', '2つ分で45°（正方形の角の半分）になる'],
  ['う', 2, '<b>15°</b> の角', '3つ分で45°になる'],
  ['え', 2, `正方形の紙から，A4と同じ形（<b>たて:よこ＝1:${R2}</b>）の長方形`, '半分に折ると同じ形（対角線がそろう）'],
  ['お', 3, '1辺を<b>5等分</b>する印', '5つの幅が重ねてぴったり'],
  ['か', 3, '<b>正六角形</b>', '6つの辺が同じ長さ，6つの角が同じ'],
];
const p3 = `
<div class="rule"><h3>ミッション4　班対抗 折り紙チャレンジ（制限時間12分）</h3>
<p>● 使えるのは<b>手と紙だけ</b>。定規で長さをはからない。はさみで切らない。ペンは印に使ってよいが，定規で線を引かない。</p>
<p>● どのお題から挑戦してもよい。手分けしてよい。失敗したら新しい紙でやり直してよい。</p>
<p>● できたら<b>審判（先生かとなりの班）</b>に見せる。右の「確かめ方」に合えば <b>お題の点</b>。</p>
<p>● その場で班の1人が<b>わけを言えたら，点が2倍</b>。言う人は，お題ごとに交代する。審判がまよったら先生が決める。</p>
<p>● 時間が来たら終わり。合計点が多い班の勝ち。同点なら3点のお題を多く取った班の勝ち（それも同じなら両方勝ち）。</p></div>
<table class="t"><tr><th style="width:8mm"></th><th style="width:9mm">点</th><th>お題（折るだけで作れ）</th><th style="width:46mm">確かめ方</th><th style="width:16mm">折れた</th><th style="width:13mm">わけ</th><th style="width:13mm">得点</th></tr>
${TASKS.map(([k, pt, t, c]) => `<tr style="height:13mm"><td><b>${k}</b></td><td>${pt}</td><td class="l">${t}</td><td class="l small">${c}</td><td>□</td><td>□</td><td></td></tr>`).join('')}
<tr style="height:10mm"><td colspan="6">班の合計</td><td></td></tr></table>
<p>班のわけメモ（いちばん自信のあるお題を，図をかいて）：お題（　　）</p>
<div class="write" style="height:48mm"></div>
<div class="box"><b>自分で作る</b>：「折るだけで○○を作れ」という新しいお題を1つ作り，となりの班に出そう。作り方とわけも用意すること。<br>お題：${blank(120)}<br>点（1〜3）：${blank(20)}　作り方：${blank(105)}</div>
<p>ミッション1〜3の得点（　　　）点　　ふり返り（折ってわかったこと）：${blank(68)}</p>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜4分', 'ルールと図の見方。紙を配る。「A4の紙の長い辺は，短い辺の何倍だと思う？」と手をあげさせる。'],
  ['4〜14分', 'ミッション1。角がぴったり来ることを全員で確認し，x²＝2 の式へ。'],
  ['14〜22分', 'ミッション2。「真ん中の線の上の点は，AとBから同じ距離」が言えれば勝ち。'],
  ['22〜32分', 'ミッション3。3等分できた驚きを先に味わい，わけは穴うめで。'],
  ['32〜44分', 'ミッション4の班対抗（12分）。あ・い は全班できる。お・か は本気の班用。'],
  ['44〜50分', '点の集計。か（正六角形）の折り方を実物で見せる。ふり返り。'],
];
const G = 30;
const after2 = fig(W, H, 0.14, ({ P }) => folded(P, A4, c2, [0, 0]) + thin(P, c1) + dot(P, [W, H - W]) + lab(P, [W, H - W], '角あ', -3, 5, 3));
const t1 = () => `
<div class="box"><b>ねらい</b>：折る操作は「線対称（鏡うつし）」。長さと角がそのまま移ることを根拠に，${R2}，正三角形（60°），3:4:5の直角三角形と相似を説明する。予想 → 実験 → 説明の流れを楽しむ。<br>
<b>準備</b>（1人分）：A4のコピー用紙2まい，折り紙（15cm角）3まい，定規。班対抗用に班で折り紙10まい・A4を2まい。三平方の定理と相似を学んだあと（ミッション2だけなら中2でも可）。</div>
<h2>50分の流れ</h2>
<table class="t">${flow.map(([a, b]) => `<tr><td style="width:22mm">${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1の答え</h2>
<div class="row" style="align-items:center"><div style="flex:none;text-align:center">${after2}<div class="small">②を折ったあと</div></div>
<div class="col"><p>予想の答え：<b>イ（約1.41倍）</b>。角あは，<b>①の折り目の下のはし（右の辺の上）</b>にぴったり来る。</p>
<p>①の折り目は正方形の<b>対角線</b>で，長さは短い辺の <b>${R2}</b> 倍。長い辺も同じ長さ。</p>
<p>A5の短い辺 <b>x/2</b>，長い辺 <b>1</b>。1 : x ＝ x/2 : 1 → <b>x²＝2</b> → <b>x＝${R2}≒1.414</b>。A3の長い辺は <b>${R2}倍</b>。</p>
<p class="small">実物は 210mm×297mm。210×${R2}＝${(210 * Math.SQRT2).toFixed(2)}mm で，ちがいは約0.02mm（見えない）。</p></div></div>
<h2>ミッション2の答え</h2>
<p>∠BAB'＝<b>60°</b>，折り目と辺ABの角は <b>30°</b>。△ABB' は<b>正三角形</b>。</p>
<p><b>わけ</b>：折って重なるから AB'＝AB。B' は AB の垂直二等分線（真ん中の線）の上だから AB'＝BB'。3辺が等しい。</p>
<p>15°：辺ABを30°の折り目に重ねて折る（30°の半分）。</p>
<h2>ミッション3の答え</h2>
<p><b>ウ　DF : FA ＝ 2 : 1</b>。① ME＝<b>1−a</b>，a²＋(<b>1/2</b>)²＝(<b>1−a</b>)² → a＝<b>3/8</b>。CE:CM:ME＝<b>3:4:5</b>。<br>② <b>90°</b>。∠DMF＝90°−∠CME＝∠CEM，∠D＝∠C＝90° だから △DFM∽△<b>CME</b>。<br>③ DF＝DM×CM÷CE＝(1/2×1/2)÷(3/8)＝<b>2/3</b>。</p>`;

const t2 = () => {
  const mids = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]], O = [0.5, 0.5];
  const fa = fig(1, 1, G, ({ P }) => paper(P, SQ) + mids.map((m, i) => paper(P, [SQ[(i + 1) % 4], m, mids[(i + 1) % 4]].map(p => p === SQ[(i + 1) % 4] ? O : p), '#ccc')).join('') + dot(P, O));
  const cr22 = [A, [1, Math.tan(22.5 * R)]];
  const fi = fig(1, 1, G, ({ P }) => folded(P, SQ, cr22, B) + dot(P, A) + lab(P, [0.36, 0.07], '22.5°', 0, 0, 3));
  const fu = fig(1, 1, G, ({ P }) => paper(P, SQ) + thin(P, crease60) + thin(P, [A, [1, Math.tan(15 * R)]]) + line(...P(A), ...P(B60), 'stroke="#777" stroke-width="0.3"') + dot(P, A) + lab(P, [0.8, 0.09], '15°', 0, 0, 3) + lab(P, [0.8, 0.33], '15°', 0, 0, 3));
  const rd = [Math.SQRT1_2, Math.SQRT1_2];
  const fe = fig(1, 1, G, ({ P }) => paper(P, SQ) + paper(P, [A, B, [1, rd[1]], [0, rd[1]]], '#ddd') + thin(P, [A, C]) + line(...P([0, rd[1]]), ...P([1, rd[1]]), 'stroke-width="0.6" stroke-dasharray="2 1"') + dot(P, rd) + dot(P, A) + lab(P, rd, "B'", -3.5, -2.5, 3));
  const fo = fig(1, 1, G, ({ P }) => folded(P, SQ, H4.crease, B) + dot(P, H4.M) + dot(P, H4.F) + lab(P, H4.M, 'M', 0, -3, 3) + lab(P, H4.F, 'F', -3, 0, 3), { pt: 6 });
  const tri = [A, B, B60], g = [0.5, Math.sqrt(3) / 6];
  const fk = fig(1, B60[1], G, ({ P }) => { let s = paper(P, tri); let rest = tri; for (const v of tri) { const m = [(v[0] + g[0]) / 2, (v[1] + g[1]) / 2], d = sub(v, g), a = m, b = [m[0] - d[1], m[1] + d[0]]; s += paper(P, fold(tri, a, b, v).flap, '#ccc'); rest = fold(rest, a, b, v).stay; } return s + poly(rest.map(P), 'stroke-width="0.8"') + dot(P, g); });
  const items = [
    ['あ', fa, '4つの角を中心に折る。面積は半分（2重になるから）。できる正方形の1辺は、対角線の半分。'],
    ['い', fi, '辺ABを対角線に重ねる。45°の半分。紙を折り返すと線対称だから，角は2等分される。'],
    ['う', fu, 'ミッション2の30°の折り目に，辺ABを重ねる。30÷2＝15°（45°と60°の紙の角を重ねてもよい）。'],
    ['え', fe, `辺ABを対角線に重ねると，B は対角線上の点 B'（AB'＝1）に来る。B' の高さは 1/${R2}。B' を通る横線で折ると，よこ1・たて1/${R2}。`],
    ['お', fo, `B を，上の辺の D から 3/4 の点 M に合わせる。DF＝2/5 になるので，DF を半分に折れば 1/5。その幅で折り返していくと5等分。わけはミッション3と同じ（CM＝1/4，CE＝15/32，DF＝DM×CM÷CE＝2/5）。`],
    ['か', fk, '正三角形を作り（ミッション2の A・B・B\'。線 AB\'，BB\' の外側をうしろに折る。はみ出た所はもう一度折る），2本の「半分の線」を折って中心を見つける。3つの頂点を中心へ折る。辺は1/3ずつになる。'],
  ];
  return `
<h2>ミッション4の答え（折り方の例。ほかの方法でもよい）</h2>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm">${items.map(([k, g2, t]) => `<div class="box row" style="align-items:center;gap:2mm"><div style="flex:none"><b>${k}</b>${g2}</div><div class="small" style="flex:1">${t}</div></div>`).join('')}</div>
<h2>つまずきと声かけ</h2>
<ul><li>角がずれる →「先に角と角を合わせて，指で押さえてから折り目をつけよう」。</li>
<li>②（A4）で「角あ」が合わない →「①の折り目は開いた？」「左の辺は，折り目にぴったり？」。</li>
<li>正三角形のわけが言えない →「真ん中の線の上の点は，AとBのどちらに近い？」。</li>
<li>3等分のわけで止まる →「折り返した辺は，もとのどの辺？ 長さは？」。</li></ul>
<h2>盛り上げ方</h2>
<ul><li>ミッション3は「定規なしで3等分できると思う人？」と先に聞くと食いつきがよい。</li>
<li>お・か が出た班には，実物を前で見せてもらう。自分で作るお題は，次の学級で使うと喜ばれる。</li></ul>`;
};

module.exports = {
  id: 'zukei6', no: 30,
  title: '折り紙の数学',
  kind: '図形', grade: '中3', prep: 'A4の紙・折り紙・定規',
  lead: '折るだけで √2 も 60° も 3等分も現れる。予想して，折って，わけを言え',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei6: ' + m); };
    const near = (a, b, e = 1e-9) => Math.abs(a - b) < e, same = (p, q, e = 1e-9) => dist(p, q) < e;
    /* A4：①の折り目は対角線，②で角あは①の折り目の下のはし */
    need(same(reflect([W, H], ...c1), [0, H - W]), '①で右上の角が左の辺に乗る');
    need(near(dist(...c1), H, 0.03), '対角線と長い辺');
    need(same(reflect([0, 0], ...c2), c1[1], 0.03), '角あ');
    need(near(H / W, (W) / (H / 2), 0.01), 'A5と相似');
    /* 60° */
    need(same(reflect(B, ...crease60), B60) && near(dist(A, B60), 1) && near(dist(B, B60), 1) && near(angleAt(A, B, B60), 60) && near(angleAt(A, B, crease60[1]), 30), '60°');
    /* 3等分 */
    need(same(reflect(B, ...H2.crease), H2.M) && near(H2.DF, 2 / 3) && near(H2.F[1], 1 / 3), 'F');
    const CE = dist(C, H2.E), CM = dist(C, H2.M), ME = dist(H2.M, H2.E);
    need(near(CE, 3 / 8) && near(CM / CE, 4 / 3) && near(ME / CE, 5 / 3) && near(angleAt(H2.M, H2.E, H2.F), 90), '3:4:5');
    need(near((1 + H2.F[1]) / 2, 2 / 3), '確かめ折り');
    /* お題 */
    need(near(areaOf([[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]]), 0.5), 'あ');
    for (const [m, c] of [[[0.5, 0], B], [[1, 0.5], C], [[0.5, 1], D], [[0, 0.5], A]]) need(Math.abs(c[0] - 0.5) === 0.5 && m, 'あ');
    need(near(angleAt(A, B, [1, Math.tan(22.5 * R)]), 22.5), 'い');
    need(near(angleAt(A, B, reflect(B, A, [1, Math.tan(15 * R)])), 30), 'う：辺ABは30°の折り目に重なる');
    const b2 = reflect(B, A, [1, Math.tan(22.5 * R)]); need(same(b2, [Math.SQRT1_2, Math.SQRT1_2]), 'え');
    need(near(H4.DF, 0.4) && near(dist(C, H4.E), 15 / 32), 'お ' + H4.DF);
    const g = [0.5, Math.sqrt(3) / 6]; let rest = [A, B, B60];
    for (const v of [A, B, B60]) { const m = [(v[0] + g[0]) / 2, (v[1] + g[1]) / 2], d = sub(v, g); rest = fold(rest, m, [m[0] - d[1], m[1] + d[0]], v).stay; }
    need(rest.length === 6 && rest.every((p, i) => near(dist(p, rest[(i + 1) % 6]), 1 / 3) && near(angleAt(p, rest[(i + 5) % 6], rest[(i + 1) % 6]), 120)), '正六角形');
  },
};
