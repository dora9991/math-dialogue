const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly } = L;

/* ===== データ（本文・答え・verify はすべてここから作る） ===== */
const ST = [['A', 0], ['B', 4], ['C', 6], ['D', 12]], DIST = 12;
const KIND = { T: { name: '特急', v: 2, p: 2 }, F: { name: '普通', v: 1, p: 3 } };
const T1 = 18, T2 = 24, GAP = 3, LEVELS = [14, 17, 20];
/* 列車：{k:種類, t:出発（分）, dir:1 上り（A→D） / -1 下り, w:{駅のkm: 待つ分}} */
const M1 = { one: { k: 'F', t: 6, dir: 1 }, two: { k: 'T', t: 9, dir: 1 }, tMax: 12 };
const M2 = { four: { k: 'F', t: 0, dir: 1 }, five: { k: 'T', t: 4, dir: 1 }, six: { k: 'T', t: 0, dir: -1 }, keep: 6 };
/* 見本の図：[出発分, はじめの km, 着く分, 着く km]（駅は 0, 3, 6 km） */
const SAMPLE = { st: [0, 3, 6], lines: [[0, 0, 6, 6], [0, 6, 6, 0], [4, 6, 10, 0]] };

/* ===== 計算 ===== */
const stKm = ST.map(s => s[1]);
function path(tr) {
  const v = KIND[tr.k].v, order = tr.dir > 0 ? stKm.slice(1) : stKm.slice(0, -1).reverse();
  let t = tr.t, y = tr.dir > 0 ? 0 : DIST; const p = [[t, y]];
  for (const s of order) {
    t += Math.abs(s - y) / v; y = s; p.push([t, y]);
    const w = (tr.w || {})[s]; if (w) { t += w; p.push([t, y]); }
  }
  return p;
}
const at = (p, t) => { for (let i = 1; i < p.length; i++) { const [a, ya] = p[i - 1], [b, yb] = p[i]; if (t >= a - 1e-9 && t <= b + 1e-9) return b === a ? ya : ya + (yb - ya) * (t - a) / (b - a); } return null; };
/* 2本の線が出会う点（時刻, km）を全部 */
function meets(a, b) {
  const p = path(a), q = path(b), ts = [...new Set([...p, ...q].map(x => x[0]))].sort((x, y) => x - y), r = [];
  const add = (t, y) => { if (!r.some(m => Math.abs(m[0] - t) < 1e-9)) r.push([t, y]); };
  for (let i = 1; i < ts.length; i++) {
    const l = ts[i - 1], h = ts[i], v = [at(p, l), at(q, l), at(p, h), at(q, h)];
    if (v.includes(null)) continue;
    const f = v[0] - v[1], g = v[2] - v[3];
    if (Math.abs(f) < 1e-9) add(l, v[0]);
    if (Math.abs(g) < 1e-9) add(h, v[2]);
    if (f * g < -1e-9) { const t = l + (h - l) * f / (f - g); add(t, at(p, t)); }
  }
  return r;
}
const isSt = y => stKm.some(s => Math.abs(s - y) < 1e-9);
const safe = (a, b) => meets(a, b).every(([, y]) => isSt(y));
const conflict = (a, b) => (a.dir === b.dir && Math.abs(a.t - b.t) < GAP) || !safe(a, b);
const dur = k => DIST / KIND[k].v;
const arrive = tr => path(tr).slice(-1)[0][0];

/* M1 (3)：下り普通の出発 t で，① と駅で行き違う t */
const M1ans = Array.from({ length: M1.tMax + 1 }, (_, t) => t).filter(t => { const m = meets(M1.one, { k: 'F', t, dir: -1 }); return m.length && m.every(([, y]) => isSt(y)); });
const catch12 = meets(M1.one, M1.two)[0];
/* M2 */
const crash = meets(M2.four, M2.five)[0];
const minWait = km => { for (let w = 0; w <= 12; w++) { const a = { ...M2.four, w: { [km]: w } }; if (safe(a, M2.five)) return w; } return null; };
const WB = minWait(4), WC = minWait(6);
const four2 = { ...M2.four, w: { [M2.keep]: WC } };
const overB = meets({ ...M2.four, w: { 4: WB } }, M2.five).slice(-1)[0];
const sixSol = (() => { const r = []; for (let b = 0; b <= 10; b++) for (let c = 0; c <= 10; c++) { const x = { ...M2.six, w: { 4: b, 6: c } }; if (safe(x, four2) && safe(x, M2.five)) r.push({ b, c, x, end: arrive(x) }); } r.sort((p, q) => p.end - q.end); return r; })();
const SIX = sixSol[0];

/* M3：点が最大になる組み合わせ（全部調べる） */
function best(kinds) {
  const c = [];
  for (const k of kinds) for (const dir of [1, -1]) for (let t = 0; t + dur(k) <= T2; t++) c.push({ k, t, dir });
  const n = c.length, adj = c.map((a, i) => c.reduce((m, b, j) => i !== j && conflict(a, b) ? m | (1n << BigInt(j)) : m, 0n));
  const w = c.map(x => KIND[x.k].p);
  let top = 0, set = [];
  (function rec(avail, score, chosen) {
    const list = []; for (let i = 0; i < n; i++) if (avail >> BigInt(i) & 1n) list.push(i);
    const groups = []; let ub = 0;
    for (const i of list) { const g = groups.find(g => (g.m & adj[i]) === g.m); if (g) { g.m |= 1n << BigInt(i); g.w = Math.max(g.w, w[i]); } else groups.push({ m: 1n << BigInt(i), w: w[i] }); }
    for (const g of groups) ub += g.w;
    if (score + ub <= top) return;
    if (!list.length) { top = score; set = chosen.map(i => c[i]); return; }
    const i = list[0], bit = 1n << BigInt(i);
    chosen.push(i); rec(avail & ~adj[i] & ~bit, score + w[i], chosen); chosen.pop();
    rec(avail & ~bit, score, chosen);
  })((1n << BigInt(n)) - 1n, 0, []);
  return { top, set };
}
const BEST = best(['T', 'F']), ONLY_T = best(['T']).top, ONLY_F = best(['F']).top;

/* ===== 図 ===== */
const halo = 'stroke="#fff" stroke-width="1" paint-order="stroke"';
const NO = ['①', '②', '③', '④', '⑤', '⑥'];
function dia(tmax, trains = [], { c = 7, left = 11, fs = 2.6, ch = c } = {}) {
  const W = left + tmax * c + 4, top = 3.5, H = top + DIST * ch + 6.5;
  const X = t => left + t * c, Y = y => top + (DIST - y) * ch;
  let b = '';
  for (let t = 0; t <= tmax; t++) b += line(X(t), Y(0), X(t), Y(DIST), `stroke="${t % 6 ? '#bbb' : '#777'}" stroke-width="0.2"`) + text(X(t), Y(0) + 3.2, t, fs);
  for (let y = 0; y <= DIST; y++) b += line(X(0), Y(y), X(tmax), Y(y), 'stroke="#bbb" stroke-width="0.2"');
  for (const [n, km] of ST) b += line(X(0), Y(km), X(tmax), Y(km), 'stroke-width="0.8"') + text(X(0) - 1.2, Y(km), `${n}駅`, fs + 0.4, 'text-anchor="end" font-weight="bold"');
  for (const km of [2, 4, 6, 8, 10, 12]) if (!stKm.includes(km)) b += text(X(0) - 1.2, Y(km), km, fs, 'text-anchor="end"');
  b += text(X(tmax) + 2.2, Y(0) + 3.2, '分', fs);
  for (const tr of trains) {
    const p = path(tr).map(([t, y]) => [X(t), Y(y)]);
    b += poly(p, `stroke-width="${tr.k === 'T' ? 0.9 : 0.6}" ${tr.dash ? 'stroke-dasharray="1.8 1"' : ''}`, false);
    if (tr.label) { const [x, y] = p[0]; b += text(x + (tr.lx ?? 3), y + (tr.dir > 0 ? -3 : 3), tr.label, 3.6, `font-weight="bold" ${halo}`); }
  }
  return svg(W, H, b);
}
/* 見本の線どうしの交点 [分, km]（傾きはどれも ±1） */
function cross([a, ya, b, yb], [c, yc, d, yd]) {
  const m = (yb - ya) / (b - a), n = (yd - yc) / (d - c);
  if (m === n) return null;
  const x = (yc - ya + m * a - n * c) / (m - n), y = ya + m * (x - a);
  return x >= Math.max(a, c) && x <= Math.min(b, d) ? [x, y] : null;
}
function sampleFig() {
  const c = 4.8, W = 60, H = 27, X = t => 9 + t * c, Y = y => 3 + (6 - y) * 3.6;
  let b = '';
  for (let t = 0; t <= 10; t++) b += line(X(t), Y(0), X(t), Y(6), 'stroke="#ccc" stroke-width="0.15"');
  SAMPLE.st.forEach((y, i) => { b += line(X(0), Y(y), X(10), Y(y), 'stroke-width="0.8"') + text(4.5, Y(y), ['A駅', '中の駅', 'B駅'][i], 2.5); });
  for (const [t0, y0, t1, y1] of SAMPLE.lines) b += line(X(t0), Y(y0), X(t1), Y(y1), 'stroke-width="0.55"');
  const [ok, ng] = [cross(SAMPLE.lines[0], SAMPLE.lines[1]), cross(SAMPLE.lines[0], SAMPLE.lines[2])];
  b += circle(X(ok[0]), Y(ok[1]), 1.6, 'stroke-width="0.6"') + text(X(ok[0]) + 4.2, Y(ok[1]) - 1.9, 'OK', 3, `font-weight="bold" ${halo}`);
  b += circle(X(ng[0]), Y(ng[1]), 1.6, 'stroke-width="0.6" stroke-dasharray="1 0.6"') + text(X(ng[0]) - 5.6, Y(ng[1]), '衝突', 3, `font-weight="bold" ${halo}`);
  return svg(W, H, b);
}

/* ===== 生徒用 ===== */
const spd = k => `分速${KIND[k].v}km`;
const stName = km => ST.find(s => s[1] === km)[0];
const q = (n, body) => `<div style="margin-bottom:1mm">${n}　${body}</div>`;
const side = (body) => `<div class="small" style="width:43mm;line-height:1.75">${body}</div>`;
const page1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center;gap:2mm"><div class="col small" style="gap:0.2mm;line-height:1.55"><h3 style="margin:0">ルール：ダイヤグラムの読み方</h3>
<div>横が<b>時刻（分）</b>，たてが<b>A駅からの道のり（km）</b>。1本の線が1本の列車。</div>
<div>線の<b>かたむき＝速さ</b>。水平な線は駅で待っている。</div>
<div>線路は1本（単線）。列車どうしが出会う（線が交わる）のは<b>駅の横線の上だけOK</b>（行き違い・追いこし）。駅のあいだで交わると<b>衝突！</b></div></div>
<div style="width:60mm">${sampleFig()}</div></div></div>
<h2>ミッション1　ダイヤを読む・かく</h2>
<div class="row" style="gap:2mm">${dia(T1, [{ ...M1.one, label: NO[0] }])}
${side(q('(1)', `①（${KIND[M1.one.k].name}・${spd(M1.one.k)}）がB駅を通るのは（　　）分。x分のときのA駅からの道のりを y km とすると<br>y＝（　　　　　）`)
  + q('(2)', `②（${KIND[M1.two.k].name}・${spd(M1.two.k)}）がA駅を${M1.two.t}分に出る。線をかこう。<br>y＝（　　　　　）<br>①に追いつくのは<br>（　　）分，（　）駅`)
  + q('(3)', `②はないとする。③（普通・下り）がD駅を出る時刻（0〜${M1.tMax}分）で，①と<b>駅で</b>行き違えるのは<br>（　　　　　　）分`))}</div>
<h2>ミッション2　衝突を防げ！</h2>
<div class="row" style="gap:2mm">${dia(T1)}
${side(q('(1)', `④普通がA駅を${M2.four.t}分に，⑤特急がA駅を${M2.five.t}分に出る。線をかくと（　　）分に，A駅から（　　）kmの所で衝突！`)
  + q('(2)', `④をC駅で待たせて⑤に先に行かせる。待つのは最低で（　　）分<br>★④をB駅で${WB}分だけ待たせると，⑤に追いこされるのは（　）駅`)
  + q('(3)', `④は${stName(M2.keep)}駅で待つ。⑥特急（下り）がD駅を${M2.six.t}分に出る。衝突せず，いちばん早くA駅に着くには<br>（　）駅で（　　）分待つ<br>A着（　　）分`))}</div>
<div class="small">ミッション3のあとで：<b>高い点をとるコツ</b>（どんな線どうしは，いっしょに引ける？）</div><div class="write" style="height:8mm"></div>
<div class="row" style="align-items:center;gap:2mm"><div class="small" style="white-space:nowrap">ふり返り（ひとこと）</div><div class="write col" style="height:6mm"></div></div>`;

const scoreLine = n => `<div class="small"><b>${n}回目</b>の点：特急（　　）本×${KIND.T.p}＋普通（　　）本×${KIND.F.p}＝（　　　）点　　称号：${['銅', '銀', '金'].map((m, i) => `<b>${m}</b> ${LEVELS[i]}点〜`).join('　')}</div>`;
const page2 = `<div style="display:flex;flex-direction:column;gap:1.4mm">
<h2>ミッション3　ダイヤ作成レース（班で・1回8分）</h2>
<div class="rule small" style="line-height:1.5;padding:1mm 3mm">${T2}分間のダイヤに，点が高くなるように列車を走らせる。<b>班の人が順番に1本ずつ</b>，定規で線を引く。
<ul><li><b>特急</b>：${spd('T')}（${dur('T')}分で走る）<b>${KIND.T.p}点</b>　／　<b>普通</b>：${spd('F')}（${dur('F')}分で走る）<b>${KIND.F.p}点</b></li>
<li>上りも下りもOK。端の駅から端の駅まで待たずに走る。出発は「○分ちょうど」，到着は${T2}分まで。</li>
<li>線が交わる・ふれるのは<b>駅の横線の上だけ</b>（駅では何本でもすれちがえる）。</li>
<li><b>同じ向き</b>の列車は，出発の時刻を<b>${GAP}分以上</b>あける（特急と普通でも）。違反の線は消す。</li>
<li>時間になったら終了。点の多い班の勝ち（同点なら本数の多い班，それも同じなら引き分け）。</li></ul></div>
${dia(T2)}
${scoreLine(1)}
${dia(T2)}
${scoreLine(2)}</div>`;

/* ===== 先生用 ===== */
const ansM1 = dia(T1, [{ ...M1.one, label: NO[0] }, { ...M1.two, label: NO[1] }, ...M1ans.map(t => ({ k: 'F', t, dir: -1, dash: true, label: `③${t}分`, lx: -4 }))], { c: 5.4, left: 10, fs: 2.3, ch: 5 });
const ansM2 = dia(T1, [{ ...four2, label: NO[3] }, { ...M2.five, label: NO[4] }, { ...SIX.x, label: NO[5], lx: 4 }], { c: 5.4, left: 10, fs: 2.3, ch: 5 });
const trainText = t => `${KIND[t.k].name}${t.dir > 0 ? '上り' : '下り'}${t.t}分`;
const teacher1 = `
<div class="box small"><b>ねらい</b>：時刻と道のりの関係を一次関数のグラフ・式（y＝ax＋b，下りは傾きが負）で表し，交点を「出会う時刻と場所」として読む。交点の条件を使って，出発時刻や待ち時間を決める。<br>
<b>準備</b>：このプリント（両面1枚），定規，鉛筆，消しゴム。レースは班（3〜4人）で1枚を使う。ほかの人は自分の紙に写しながらチェックする。</div>
<table class="t" style="line-height:1.4"><tr><th style="width:22mm">時間</th><th>流れ</th></tr>
<tr><td>0〜5分</td><td class="l">ルール説明。黒板で線を1本かき「この列車の速さは？」「もう1本，どこで交わればセーフ？」</td></tr>
<tr><td>5〜15分</td><td class="l">ミッション1（個人→ペア）。(2)の式 y＝2x−18 と①の式 y＝x−6 から，交点を計算でも確かめる。</td></tr>
<tr><td>15〜25分</td><td class="l">ミッション2（班で相談してよい）。</td></tr>
<tr><td>25〜35分</td><td class="l">レース1回目（8分＋点の確認2分）。黒板に班ごとの点を書く。</td></tr>
<tr><td>35〜45分</td><td class="l">作戦タイム2分→レース2回目（8分）。</td></tr>
<tr><td>45〜50分</td><td class="l">最高点の班のダイヤを見せてもらう。コツの発表，ふり返り。</td></tr></table>
<h2>ミッション1の答え（点線は(3)の③）</h2>
<div class="row" style="gap:3mm"><div>${ansM1}</div><div class="col small" style="line-height:1.7">
<div>(1) B駅は <b>${path(M1.one)[1][0]}分</b>。式 <b>y＝x−${M1.one.t}</b></div>
<div>(2) <b>y＝2x−${2 * M1.two.t}</b>。<b>${catch12[0]}分</b>に <b>${stName(catch12[1])}駅</b>（${catch12[1]}km）で追いつく。</div>
<div>(3) <b>${M1ans.join('分と')}分</b>。下り③は y＝−x＋(t＋12)。①との交点の y は (t＋6)/2。これが駅の 4 か 6 になるのは t＝2，6。</div></div></div>
<h2>ミッション2の答え</h2>
<div class="row" style="gap:3mm"><div>${ansM2}</div><div class="col small" style="line-height:1.7">
<div>(1) x＝2(x−${M2.five.t}) より <b>${crash[0]}分，${crash[1]}km</b>（C駅とD駅の間）。</div>
<div>(2) C駅で<b>${WC}分</b>以上（D着${arrive(four2)}分）。★B駅で${WB}分待つと，<b>${stName(overB[1])}駅</b>を走っている間に追いこされる（これもセーフ）。</div>
<div>(3) <b>B駅で${SIX.b}分</b>待つ。A着 <b>${SIX.end}分</b>。⑤がB駅を通る${M2.five.t + 2}分まで待って，駅の上ですれちがう。</div></div></div>`;

const teacher2 = `
<h2>ミッション3　最高点の例（${BEST.top}点）</h2>
${dia(T2, BEST.set.map(t => ({ ...t })), { c: 6.6, left: 11, ch: 6 })}
<div class="box small">上の図：${BEST.set.map(trainText).join('，')}。合計 <b>${BEST.top}点</b>。<br>
コンピュータで全部の組み合わせを調べた結果，このルールでの最高は <b>${BEST.top}点</b>。特急だけなら最高 ${ONLY_T}点，普通だけなら最高 ${ONLY_F}点なので，<b>2種類を混ぜる</b>ことが必要。称号は 銅${LEVELS[0]}点・銀${LEVELS[1]}点・金${LEVELS[2]}点（最高点）。</div>
<div class="box small"><b>コツの例</b>（生徒の言葉でよい）：同じ向き・同じ速さの列車は，線が平行になるので交わらない。同じ時間に走っている反対向きの列車は必ずどこかで出会うので，交わる所が駅の高さになる出発時刻を選ぶ。普通（傾きがゆるい）を先に決めて，すき間に特急を入れる。</div>
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:64mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">線の先（終点の時刻）がわからない</td><td class="l">「分速${KIND.T.v}kmなら，${DIST}kmに何分かかる？」→始点と終点の2点を打って定規で結ぶ。</td></tr>
<tr><td class="l">下りの線を右下がりにかけない</td><td class="l">「D駅はグラフの上？下？ 時間がたつと，A駅からの道のりは？」</td></tr>
<tr><td class="l">線が交わる所を「駅のあいだ」と見分けられない</td><td class="l">「交点から左へ指を動かすと，太い線の上？」</td></tr>
<tr><td class="l">(2)で，待つと線がどうなるか分からない</td><td class="l">「待っている間は，道のりは増える？」→水平にかいて，そこから同じ傾きで再出発。</td></tr>
<tr><td class="l">レースで手当たりしだいに引いて行きづまる</td><td class="l">「${GAP}分おきに同じ向きを並べてから，反対向きが駅で交わる時刻を探そう」</td></tr></table>
<div class="box small"><b>盛り上げ方</b>：レース中は黒板に各班の「いまの点」を書いていく。引いた線は別の班が「監査役」として1分だけ見て，違反を見つけたらその線は無効にする。早く金をとった班は，「特急3本以上・普通3本以上」などの条件で作り直す。</div>`;

module.exports = {
  id: 'sokudo1', no: 34, title: 'ダイヤグラム作戦', kind: '関数', grade: '中2〜', prep: '定規・鉛筆・消しゴム',
  lead: '単線の線路に列車を走らせ，衝突させずに点をかせげ',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    const [ok, ng] = [cross(SAMPLE.lines[0], SAMPLE.lines[1]), cross(SAMPLE.lines[0], SAMPLE.lines[2])];
    if (!SAMPLE.st.includes(ok[1]) || SAMPLE.st.includes(ng[1])) bad('見本の○×がおかしい');
    if (M1ans.join() !== '2,6') bad('M1(3) ' + M1ans);
    if (!catch12 || !isSt(catch12[1]) || meets(M1.one, M1.two).length !== 1) bad('M1(2) の追いつきが駅でない');
    if (catch12[0] > T1 || arrive(M1.one) > T1 || arrive(M1.two) > T1) bad('M1 が図からはみ出す');
    if (!crash || isSt(crash[1])) bad('M2(1) が衝突でない');
    if (WB !== 1 || WC !== 1 || !overB || overB[1] !== 6) bad('M2(2)');
    for (let w = WC; w <= 8; w++) if (!safe({ ...M2.four, w: { 6: w } }, M2.five)) bad(`C駅 ${w}分で衝突`);
    if (!SIX || SIX.c !== 0 || SIX.b !== 2 || sixSol[1].end <= SIX.end) bad('M2(3) の答えが1つに決まらない ' + JSON.stringify(sixSol.slice(0, 3).map(s => [s.b, s.c, s.end])));
    for (let i = 0; i < BEST.set.length; i++) for (let j = i + 1; j < BEST.set.length; j++) if (conflict(BEST.set[i], BEST.set[j])) bad('最高点の例が違反');
    if (BEST.set.reduce((s, t) => s + KIND[t.k].p, 0) !== BEST.top) bad('点の合計');
    if (BEST.top !== LEVELS[2]) bad(`最高点 ${BEST.top}`);
    if (!(ONLY_T < LEVELS[2] && ONLY_F < LEVELS[2])) bad('1種類で金がとれる');
  },
};
