/* 合同の探偵：少ない情報で三角形を伝える（合同条件を発見） */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, f, R } = L;

/* ───── 三角形の計算（a=BC, b=CA, c=AB, A,B,C は度） ───── */
const KEYS = ['AB', 'BC', 'CA', 'A', 'B', 'C'];
const NAME = { AB: 'AB', BC: 'BC', CA: 'CA', A: '∠A', B: '∠B', C: '∠C' };
const isSide = k => k.length === 2;
const opp = { A: 'BC', B: 'CA', C: 'AB' };
const make = (a, B, C) => {
  const A = 180 - B - C, s = d => Math.sin(d * R);
  return { AB: a * s(C) / s(A), BC: a, CA: a * s(B) / s(A), A, B, C };
};
const round1 = t => ({ ...t, AB: +t.AB.toFixed(1), BC: +t.BC.toFixed(1), CA: +t.CA.toFixed(1) });
/* 3つの情報から決まる三角形を全部求める（null＝無数にある） */
function solve(t, keys) {
  const sides = keys.filter(isSide), angs = keys.filter(k => !isSide(k));
  if (keys.length < 3 || sides.length === 0) return null;
  const s = d => Math.sin(d * R), cos = d => Math.cos(d * R);
  const fromSides = (a, b, c) => {
    if (!(a < b + c && b < c + a && c < a + b)) return [];
    const ang = (x, y, z) => Math.acos((y * y + z * z - x * x) / (2 * y * z)) / R;
    return [{ AB: c, BC: a, CA: b, A: ang(a, b, c), B: ang(b, c, a), C: ang(c, a, b) }];
  };
  if (sides.length === 3) return fromSides(t.BC, t.CA, t.AB);
  if (sides.length === 1 || angs.length === 2) {
    const [p, q] = angs, r = ['A', 'B', 'C'].find(x => x !== p && x !== q);
    const G = { [p]: t[p], [q]: t[q], [r]: 180 - t[p] - t[q] };
    if (G[r] <= 0) return [];
    const k = t[sides[0]] / s(G[Object.keys(opp).find(v => opp[v] === sides[0])]);
    return [{ AB: k * s(G.C), BC: k * s(G.A), CA: k * s(G.B), ...G }];
  }
  /* 辺2つと角1つ */
  const v = angs[0], own = opp[v]; /* own は角vの向かいの辺 */
  const adj = ['AB', 'BC', 'CA'].filter(x => x !== own);
  if (!sides.includes(own)) { /* はさむ角 */
    const [x, y] = sides.map(k => t[k]);
    const third = Math.sqrt(x * x + y * y - 2 * x * y * cos(t[v]));
    const all = { [sides[0]]: x, [sides[1]]: y, [own]: third };
    return fromSides(all.BC, all.CA, all.AB);
  }
  const near = sides.find(k => k !== own), far = adj.find(k => k !== near);
  const p = t[near], q = t[own], D = q * q - (p * s(t[v])) ** 2;
  if (D < -1e-9) return [];
  const rt = Math.sqrt(Math.max(D, 0));
  return [...new Set([p * cos(t[v]) - rt, p * cos(t[v]) + rt].filter(x => x > 1e-6).map(x => +x.toFixed(6)))]
    .flatMap(x => { const all = { [near]: p, [own]: q, [far]: x }; return fromSides(all.BC, all.CA, all.AB); });
}
const gap = (u, v) => Math.max(...['AB', 'BC', 'CA'].map(k => Math.abs(u[k] - v[k])));
const triples = list => list.flatMap((x, i) => list.slice(i + 1).flatMap((y, j) => list.slice(i + j + 2).map(z => [x, y, z])));

/* ───── データ ───── */
const CARDS = [[6, 70, 45], [7, 40, 60], [7.5, 30, 40], [5, 75, 50], [5.5, 100, 35], [6.5, 65, 40], [4, 60, 70], [6.5, 45, 65]].map(([a, B, C]) => round1(make(a, B, C)));
const fmt = (t, k) => isSide(k) ? `${NAME[k]}＝${t[k]}cm` : `${NAME[k]}＝${t[k]}°`;
const M2 = [
  { n: '①', keys: ['AB', 'BC', 'CA'], t: { AB: 4, BC: 6, CA: 5 } },
  { n: '②', keys: ['AB', 'BC', 'B'], t: { AB: 4, BC: 6, B: 60 } },
  { n: '③', keys: ['BC', 'B', 'C'], t: { BC: 6, B: 50, C: 60 } },
  { n: '④', keys: ['B', 'BC', 'CA'], t: { BC: 7, CA: 5, B: 40 } },
  { n: '⑤', keys: ['A', 'B', 'C'], t: { A: 40, B: 60, C: 80 } },
];
const HARD = { keys: ['B', 'BC', 'CA'], t: { BC: 5, CA: 7, B: 40 } };
const label = m => m.keys.map(k => fmt(m.t, k)).join('，');

/* ───── 図 ───── */
/* 三角形を原寸（1cm＝u mm）でかく。(x0,y0) が B */
function tri(t, x0, y0, u = 10, { names = true, o = '', size = 3.8 } = {}) {
  const B = [x0, y0], C = [x0 + t.BC * u, y0], A = [x0 + t.AB * u * Math.cos(t.B * R), y0 - t.AB * u * Math.sin(t.B * R)];
  let s = poly([A, B, C], `stroke-width="0.55" ${o}`);
  if (names) {
    const g = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    for (const [n, p] of [['A', A], ['B', B], ['C', C]]) {
      const d = Math.hypot(p[0] - g[0], p[1] - g[1]);
      s += text(p[0] + (p[0] - g[0]) / d * 3.3, p[1] + (p[1] - g[1]) / d * 3.3, n, size, 'font-weight="bold"');
    }
  }
  return s;
}
/* かく場所：BC の線だけ引いておく */
function space(w, h, bc) {
  let s = rect(0.2, 0.2, w - 0.4, h - 0.4, 'stroke="#888" stroke-dasharray="1.5 1" rx="1.5"');
  if (bc) {
    const x = 9, y = h - 6;
    s += line(x, y, x + bc * 10, y, 'stroke-width="0.55"') + circle(x, y, 0.7, 'fill="#000"') + circle(x + bc * 10, y, 0.7, 'fill="#000"') + text(x - 3, y + 1, 'B', 3.6, 'font-weight="bold"') + text(x + bc * 10 + 3, y + 1, 'C', 3.6, 'font-weight="bold"');
  }
  return svg(w, h, s);
}
const judge = '<div class="small center">結果に○：　<b>1通りだけ</b>　・　<b>ちがう形もかけた</b></div>';
const cellM2 = m => `<div style="width:92mm"><div style="font-weight:bold;font-size:10pt">${m.n}　${label(m)}</div>${space(92, 56, m.t.BC)}${judge}</div>`;

/* ───── 生徒用 ───── */
const ex = make(5, 65, 50);
const M1 = [['ア', 'AB＝3cm'], ['イ', 'AB＝3cm，BC＝4cm'], ['ウ', '∠B＝50°，∠C＝60°'], ['エ', 'AB＝3cm，∠B＝50°']];
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3><div class="row" style="align-items:center">
<div class="col" style="gap:0.8mm;font-size:10pt">
<p>● <b>名探偵</b>は，三角形ABCのことを「言葉と数」だけで伝える。言えるのは，<b>辺の長さ AB・BC・CA</b> と<b>角の大きさ ∠A・∠B・∠C</b> の6つ。</p>
<p>● <b>にせもの職人</b>は，言われたことに<b>全部合うのに，本物とちがう三角形</b>をかこうとする。かけたら職人の勝ち。</p>
<p>● 裏返したり回したりすると<b>ぴったり重なる三角形は「同じ」</b>。これを<b>合同</b>という。</p>
<p>● <b>ねらい：できるだけ少ない数で，ただ1つに決まる伝え方</b>を見つけよう。</p></div>
<div style="flex:none;text-align:center">${svg(62, 46, tri(ex, 6, 40))}<div class="small">例「BC＝5cm，∠B＝65°，∠C＝50°」</div></div></div></div>
<h2>ミッション1　情報が1つ・2つ：ちがう形の三角形を2つかいて，にせものを作れ</h2>
<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:2mm">${M1.map(([n, s]) => `<div><div style="font-weight:bold;font-size:10pt">${n}　${s}　<span class="small" style="font-weight:normal">（2つ重ねてかいてもよい）</span></div>${space(92, 44)}</div>`).join('')}</div>
<h2>ミッション2　情報が3つ：にせものはかける？（定規・コンパス・分度器）</h2>
<div class="row" style="justify-content:space-between">${M2.slice(0, 2).map(cellM2).join('')}</div>`;

const scoreTable = `<table class="t" style="font-size:9pt"><tr><th style="width:9mm">回</th><th style="width:28mm">名探偵の名前</th><th style="width:30mm">禁止の2つ</th><th>伝えた情報の型に○</th><th style="width:30mm">本物・にせもの</th><th style="width:36mm">点をもらう人と点</th></tr>${[1, 2, 3, 4, 5, 6].map(k => `<tr><td style="height:6.1mm">${k}</td><td></td><td></td><td class="small">辺3／辺2角1／辺1角2／4つ</td><td></td><td></td></tr>`).join('')}<tr><th colspan="2">合計点</th><td colspan="4" class="l">（　　　　　　）さん（　　　）点　／　（　　　　　　）さん（　　　）点</td></tr></table>`;
const p2 = `
<div class="row" style="justify-content:space-between">${M2.slice(2, 4).map(cellM2).join('')}</div>
<div class="row" style="justify-content:space-between">
<div style="width:92mm"><div style="font-weight:bold;font-size:10pt">${M2[4].n}　${label(M2[4])}</div>${space(92, 39)}${judge}</div>
<div class="box" style="width:92mm;font-size:9.8pt;line-height:2"><b>まとめ</b>：3つで<b>必ず1通り</b>の伝え方は？<br>⑦（　　　　　　　　　　　　　　　　）<br>④（　　　　　　　　　　　　　　　　）<br>⑨（　　　　　　　　　　　　　　　　）<br>⑤がだめなわけ（　　　　　　　　　　　）</div></div>
<h2>ミッション3　対戦「名探偵 vs にせもの職人」（2人・3枚目のカードを使う）</h2>
<div class="box" style="font-size:9.3pt;line-height:1.45">
① カード8まいを裏返して重ねる。<b>職人</b>は，6つの情報から<b>2つを「使用禁止」</b>にして言う。<br>
② <b>名探偵</b>はカードを1まい引き（見せない），<b>残り4つから3つ</b>（不安なら4つ全部）を選び，値を紙に書いてわたす。<br>
③ 職人は<b>3分</b>で，白い紙（ノート）に，全部合う三角形をかく。にせものをねらう。あとから情報は足せない。<br>
④ 名探偵は，情報と合うかを確かめる（辺のずれ2mm・角のずれ2°より大きければ，かき直し）。次に3辺を測ってカードと比べる。<b>どれかが5mm以上ちがえば「にせもの」</b>。そうでなければ「本物」。時間内にかけないときも「本物」。<br>
⑤ 得点：本物 → 名探偵に <b>3つなら5点，4つなら2点</b>。にせもの → 職人に<b>5点</b>。<br>
　<b>ボーナス+3点</b>：名探偵が，自分がまだ勝っていない型（辺3／辺2角1／辺1角2）の<b>3つ</b>で勝ったとき。<br>
⑥ 役を交代し，1人3回ずつ名探偵をしたら終わり。合計点が多い人の勝ち。同点は引き分け。<br>
　（時間が来たら，名探偵をした回数が同じところまでの点で比べる。）</div>
${scoreTable}
<div class="box small" style="line-height:1.7;padding:1mm 3mm"><b>挑戦</b>　④とにた「∠B＝40°，BC＝5cm，CA＝7cm」は何通り？（　　　　）　④とのちがいは？（　　　　　　　　　　　　　　　　　　）<br>
<b>ふり返り</b>　名探偵で負けないコツは（　　　　　　　　　　　　　　　　　　　　　　　　　　）</div>`;

const cardSvg = (t, i) => {
  const xs = [0, t.BC, t.AB * Math.cos(t.B * R)], x0 = (93 - (Math.max(...xs) + Math.min(...xs)) * 10) / 2;
  return svg(93, 64, rect(0.2, 0.2, 92.6, 63.6, 'stroke-dasharray="2 1.2"')
    + text(3, 3.6, `No.${i + 1}`, 3.2, 'text-anchor="start" font-weight="bold"')
    + text(53, 3.6, ['AB', 'BC', 'CA'].map(k => fmt(t, k)).join('　'), 3.1)
    + text(53, 7.8, ['A', 'B', 'C'].map(k => fmt(t, k)).join('　'), 3.1)
    + tri(t, x0, 60.2, 10, { size: 3.4 }));
};
const p3 = `<p class="small">✂ 点線で切り取る（ペアに1組）。<b>100%（原寸）で印刷</b>する。図は本物の大きさ。</p>
<div style="display:grid;grid-template-columns:repeat(2,93mm);gap:0;justify-content:center">${CARDS.map(cardSvg).join('')}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜4分', 'ルール。例の三角形を黒板に示し「何を言えば，相手は同じ形がかける？」と投げかける。「合同」という言葉を確認。'],
  ['4〜11分', 'ミッション1（個人）。1つ・2つでは，必ずちがう形がかけることを体験する。'],
  ['11〜24分', 'ミッション2（ペアで①〜⑤を分担してもよいが，④は全員）。④の2通りを黒板で見せ合う。'],
  ['24〜28分', 'まとめを書く。まだ先生は正解を言わない（対戦でためさせる）。'],
  ['28〜43分', 'ミッション3の対戦。勝てない人には「まとめの⑦〜⑨のどれが使える？」と聞く。'],
  ['43〜50分', '三角形の合同条件3つを板書で確認。④の型がなぜ条件に入らないかを確認。ふり返り。'],
];
const fig = (w, h, inner) => svg(w, h, inner);
const sols = m => solve(m.t, m.keys);
const t1 = () => {
  const s4 = sols(M2[3]);
  const aaa = [2.2, 3.8].map(a => make(a, 60, 80));
  return `
<div class="box"><b>ねらい</b>：三角形が<b>ただ1つに決まる</b>条件（合同条件）を，「にせものがかけるか」で調べて見つける。3つでも「辺辺角」「角角角」は決まらないことを，自分の図で納得する。<br>
<b>準備</b>：定規・コンパス・分度器（全員），白い紙かノート，3ページ目のカード（ペアに1組，<b>100%で印刷</b>して切る）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ミッション1の答え</h2>
<p><b>どれも，ちがう形が何通りでもかける</b>。ア：ほかの2辺が自由。イ：間の∠Bを変える。ウ：同じ形で大きさがちがう三角形。エ：BCの長さを変える。</p>
<h2>ミッション2の答え</h2>
<p>①②③は<b>1通りだけ</b>。④は<b>2通り</b>，⑤は<b>何通りもある</b>（大きさが自由）。</p>
<div class="row" style="justify-content:space-between">
<div style="text-align:center">${fig(84, 57, tri(s4[1], 8, 51, 9) + tri(s4[0], 8, 51, 9, { names: false, o: 'stroke-width="0.9" stroke-dasharray="2 1.2"' }))}<div class="small">④：AB＝約${s4[0].AB.toFixed(1)}cm（点線の辺）と，約${s4[1].AB.toFixed(1)}cm</div></div>
<div style="text-align:center">${fig(84, 57, tri(aaa[1], 24, 51, 9) + tri(aaa[0], 24, 51, 9, { names: false, o: 'stroke-width="0.9" stroke-dasharray="2 1.2"' }))}<div class="small">⑤：角が同じで大きさがちがう（形は同じ）</div></div></div>
<p class="small">④は，Bから40°の線を引き，Cを中心に半径5cmの円をかくと，線と<b>2か所</b>で交わる。これを両方かけたペアをほめる。</p>
<h2>まとめの答え（三角形の合同条件）</h2>
<div class="box" style="line-height:1.9">⑦ <b>3組の辺</b>がそれぞれ等しい（①）<br>④ <b>2組の辺とその間の角</b>がそれぞれ等しい（②）<br>⑨ <b>1組の辺とその両端の角</b>がそれぞれ等しい（③）<br>
⑤がだめなわけ：角だけでは，<b>大きさ</b>が決まらない。</div>
<p class="small">「1辺と2つの角（両端でなくても）」も，三角形の角の和が180°なので残りの角が決まり，⑨にもどる。</p>`;
};
const t2 = () => {
  const h = sols(HARD);
  return `
<h2>挑戦の答え</h2>
<div class="row" style="align-items:center">${fig(84, 62, tri(h[0], 8, 56, 8))}<div class="col">
<p><b>1通りだけ</b>。④は角∠Bの向かいの辺CA（5cm）が，もう1つの辺BC（7cm）より<b>短い</b>。挑戦は CA（7cm）のほうが<b>長い</b>。</p>
<p class="small">長いと，Cを中心にした円はBから40°の線と1か所でしか交わらない（もう1つはBの反対側）。ただし「いつでも決まる」わけではないので，合同条件には入れない。</p></div></div>
<h2>対戦のしくみ（先生が知っておくこと）</h2>
<ul class="small">
<li>どの2つを禁止されても，残りの4つの中に<b>必ず1通りになる3つ</b>がある（全部の場合を調べて確認）。だから，条件がわかった名探偵は負けない。
<br>　辺を2つ禁止 → 残る1辺と角2つ。　角を2つ禁止 → 辺3つ。　辺1つと角1つを禁止 → 残る辺1つと角2つ，または2辺と間の角。</li>
<li>2辺と「間でない角」を言うと，カードによっては職人がにせものをかける（④と同じ）。カードによっては1通りになる（挑戦と同じ）。</li>
<li>角だけ3つは，必ずにせものがかける。「角3つ」はボーナスの型にない。</li></ul>
<h2>つまずきと声かけ</h2>
<ul class="small">
<li>分度器の向きをまちがえる →「かいた角は90°より大きい？小さい？目で確かめよう」</li>
<li>①で辺がかけない →「BとCから，それぞれコンパスで円の一部をかこう」</li>
<li>④で1つしかかかない →「円を線の<b>向こうまで長く</b>かいてみて」</li>
<li>裏返しの図を「にせもの」と言う →「紙を裏返すと重なる？重なるなら同じ」</li>
<li>にせものか本物かでもめる →3辺を測り直す。それでも迷うときは，紙を重ねて透かす。</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>④を黒板でやるとき，まず「2つ言えば十分，3つなら絶対」の予想で手を挙げさせてから，2通り目をかいて見せる。</li>
<li>早いペアは「禁止を3つにしたら，名探偵は必ず勝てる？」を考える（勝てない禁止の仕方がある。例：辺3つを禁止されると角だけになる）。</li>
<li>対戦後「いちばん見事なにせもの」を1つ紹介する。</li></ul>`;
};

module.exports = {
  id: 'goudou1', no: 37,
  title: '合同の探偵',
  kind: '図形', grade: '中2', prep: '定規・コンパス・分度器・はさみ',
  lead: '言葉だけで三角形を伝える名探偵と，にせもの職人の対決で合同条件を発見',
  student: [p1, p2.replace('⑦（', '㋐（').replace('④（　　　　　　　　　　　　　　　　）', '㋑（　　　　　　　　　　　　　　　　）').replace('⑨（', '㋒（'), p3],
  get teacher() {
    const kana = s => s.replaceAll('⑦〜⑨', '㋐〜㋒').replace('⑦ <b>', '㋐ <b>').replace('<br>④ <b>2組', '<br>㋑ <b>2組').replace('⑨ <b>', '㋒ <b>').replace('⑨にもどる', '㋒にもどる');
    return [t1(), t2()].map(kana);
  },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('goudou1: ' + m); };
    const one = (t, keys) => { const s = solve(t, keys); return s && s.length === 1; };
    /* ミッション2 */
    need(M2.slice(0, 3).every(m => solve(m.t, m.keys).length === 1), '①②③は1通り');
    const s4 = solve(M2[3].t, M2[3].keys); need(s4.length === 2 && gap(s4[0], s4[1]) > 2, '④は2通り');
    need(solve(M2[4].t, M2[4].keys) === null && M2[4].t.A + M2[4].t.B + M2[4].t.C === 180, '⑤');
    need(solve(HARD.t, HARD.keys).length === 1, '挑戦は1通り');
    /* 図がわくに入る */
    M2.slice(0, 4).forEach(m => solve(m.t, m.keys).forEach(t => { const x = t.AB * Math.cos(t.B * R), y = t.AB * Math.sin(t.B * R); need(9 + x * 10 > 2 && 9 + Math.max(x, t.BC) * 10 < 90 && 56 - 6 - y * 10 > 1, m.n + ' がわくからはみ出す ' + y); }));
    /* カード */
    CARDS.forEach((t, i) => {
      need(t.A + t.B + t.C === 180 && t.A > 0, 'カードの角' + i);
      const hgt = t.AB * Math.sin(t.B * R); need(hgt <= 4.55 && Math.max(t.BC, t.BC - t.AB * Math.cos(t.B * R)) <= 8, `カード${i + 1}が大きい ${hgt}`);
      for (const keys of triples(KEYS)) {
        const s = solve(t, keys), angOnly = keys.every(k => !isSide(k));
        if (angOnly) { need(s === null, 'AAA'); continue; }
        need(s.length >= 1, `解なし ${i} ${keys}`);
        const real = s.filter(u => gap(u, t) < 0.25);
        need(real.length >= 1, `本物が合わない ${i} ${keys} ${s.map(u => gap(u, t))}`);
        const sides = keys.filter(isSide), ang = keys.find(k => !isSide(k));
        const ssa = sides.length === 2 && sides.includes(opp[ang]);
        if (!ssa) need(s.length === 1, `1通りのはず ${i} ${keys}`);
        else if (s.length === 2) need(gap(s[0], s[1]) >= 1, `にせものが本物に近すぎる ${i} ${keys} ${gap(s[0], s[1])}`);
        if (ssa && s.length === 1) need(t[opp[ang]] >= t[sides.find(k => k !== opp[ang])], `きわどい ${i} ${keys}`);
      }
      /* 4つなら必ず1通り，どの2つを禁止されても勝てる3つがある */
      for (let x = 0; x < 6; x++) for (let y = x + 1; y < 6; y++) {
        const rest = KEYS.filter((_, k) => k !== x && k !== y);
        need(triples(rest).some(k => one(t, k)), `禁止で勝てない ${KEYS[x]},${KEYS[y]}`);
      }
    });
    need(new Set(CARDS.map(t => [t.AB, t.BC, t.CA].sort().join())).size === CARDS.length, 'カードの重複');
  },
};
