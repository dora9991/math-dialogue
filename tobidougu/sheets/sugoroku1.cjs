/* 確率 no.47：安全か勝負か 期待値すごろく（中2〜） */
const L = require('../lib.cjs');

/* ---------- データ（本文・図・答え・verify で共通） ---------- */
const N = 15;                        // ゴールまでのマス数
const SAFE = 3;                      // こつこつ
const DIE = [0, 2, 3, 4, 5, 6];      // 勝負：目 1〜6 で進むマス
const BACK = 3;                      // 穴に止まるともどる
const HOLES = [6, 11];               // 盤2の穴（スタートから数えて）
const LIMIT = 10;                    // 1人の手番の上限
const RACE = [6, 3, 8];              // ミッション④：自分の「あと」
const OPP = 2;                       // 　　　　　　　相手の「あと」

/* ---------- 全部調べる（動的計画法） ---------- */
const move = (p, d, holes) => { let q = Math.min(N, p + d); if (d > 0 && holes.includes(q)) q -= BACK; return q; };
/* 1人で，ゴールまでの手番の回数の平均がいちばん少なくなる作戦 */
function single(holes) {
  const V = Array(N + 1).fill(0);
  const ev = p => ({ s: 1 + V[move(p, SAFE, holes)], r: 1 + DIE.reduce((a, d) => a + V[move(p, d, holes)], 0) / 6 });
  for (let it = 0; it < 3000; it++) for (let p = N - 1; p >= 0; p--) { const e = ev(p); V[p] = Math.min(e.s, e.r); }
  return { V, st: [...Array(N).keys()].map(p => { const e = ev(p); return { ...e, best: e.s <= e.r + 1e-9 ? '安' : '勝' }; }) };
}
/* 2人で交代：W[a][b] ＝ 手番の人（あと a，相手 あと b）が勝つ確率 */
function duel() {
  const W = [...Array(N + 1)].map(() => Array(N + 1).fill(0.5));
  const ch = (a, b) => { const go = d => (a - d <= 0 ? 1 : 1 - W[b][a - d]); return { s: go(SAFE), r: DIE.reduce((q, d) => q + go(d), 0) / 6 }; };
  for (let it = 0; it < 600; it++) for (let a = 1; a <= N; a++) for (let b = 1; b <= N; b++) { const c = ch(a, b); W[a][b] = Math.max(c.s, c.r); }
  const best = (a, b) => { const c = ch(a, b); return Math.abs(c.s - c.r) < 1e-9 ? '－' : c.s > c.r ? '安' : '勝'; };
  return { W, ch, best };
}
const S1 = single([]), S2 = single(HOLES), DU = duel();
const reach = k => DIE.filter(d => d >= k).length;          // あと k を勝負1回で届く目の数
const mean = DIE.reduce((a, b) => a + b, 0) / 6;
/* 上の手番の回数の確かめ用（乱数の種を固定したシミュレーション） */
let seed = 20261227; const die = () => (seed = (seed * 48271) % 2147483647) % 6;
function turnsFrom(k, rule, T = 100000) { let sum = 0; for (let t = 0; t < T; t++) { let left = k, n = 0; while (left > 0) { left -= rule(left) === '安' ? SAFE : DIE[die()]; n++; } sum += n; } return sum / T; }

/* ---------- 図 ---------- */
/* 2段のすごろく盤。上の段は左→右，下の段は右→左 */
function board({ holes = [], mark = null, pick = false, blank = false, w = 22, h = 19 } = {}) {
  const W = 8 * w + 10, H = 2 * h + 6; let g = '';
  for (let p = 0; p <= N; p++) {
    const row = p < 8 ? 0 : 1, col = row ? 15 - p : p, x = 2 + col * w, y = 2 + row * (h + 2);
    const hole = holes.includes(p);
    g += L.rect(x, y, w, h, `fill="${hole ? '#ccc' : p === 0 || p === N ? '#eee' : '#fff'}" stroke-width="${hole ? 0.9 : 0.4}"`);
    g += L.text(x + w / 2, y + 3.6, p === N ? 'ゴール' : p === 0 ? `スタート ${N}` : `あと${N - p}`, p === 0 ? 2.9 : 3.4, 'font-weight="bold"');
    if (hole) g += L.text(x + w / 2, y + 10.5, '穴', 6, 'font-weight="bold"') + L.text(x + w / 2, y + 16, `${BACK}もどる`, 3);
    else if (p < N && mark) g += L.text(x + w / 2, y + 12, mark(p), 6, 'font-weight="bold"');
    else if (p < N && pick) g += L.text(x + w / 2, y + 14, '安・勝', 3.6);
  }
  const ex = 2 + 8 * w, y1 = 2 + h / 2, y2 = y1 + h + 2;                 // 右はしで下の段へ
  g += L.poly([[ex, y1], [ex + 5, y1], [ex + 5, y2]], 'stroke-width="0.8"', false) + L.arrow(ex + 5, y2, ex + 0.5, y2, 'stroke-width="0.8"');
  return L.svg(W, H, g);
}

/* ---------- 生徒用 ---------- */
const F = (n = 4) => `（${'　'.repeat(n)}）`;
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const dieTable = `<table class="t" style="width:100%"><tr><th style="width:34mm">サイコロの目</th>${DIE.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr><tr><th>進むマス</th>${DIE.map(d => `<td><b>${d}</b></td>`).join('')}</tr></table>`;
const rec = g => `<div class="col" style="gap:1mm"><p><b>第${g}戦</b>　先攻は ${g === 1 ? 'A' : 'B'}さん　　勝者${F(3)}</p>
<table class="t"><tr><th rowspan="2" style="width:9mm">回</th><th colspan="3">Aさん</th><th colspan="3">Bさん</th></tr><tr>${'<th style="width:13mm">作戦</th><th style="width:9mm">目</th><th style="width:10mm">あと</th>'.repeat(2)}</tr>${[...Array(LIMIT).keys()].map(i => `<tr style="height:6.6mm"><td>${i + 1}</td>${'<td style="font-size:8pt;color:#777">安・勝</td><td></td><td></td>'.repeat(2)}</tr>`).join('')}</table></div>`;
const s1 = `
<div class="rule"><h3>ルール　2人で競走。先にゴールした人の勝ち</h3>
<p>自分の番が来たら，サイコロをふる<b>前に</b>，どちらかを宣言する。</p>
<p><b>安（こつこつ）</b>：サイコロなしで<b>必ず${SAFE}マス</b>進む。　　<b>勝（勝負）</b>：サイコロを1回ふって，下の表のとおり進む。</p>
${dieTable}
<p class="small">コマ（消しゴムのかけらなど）を盤のスタートに置く。ゴールは<b>通りすぎてもよい</b>。先にゴールした人が出たら，そこで終わり。2人とも${LIMIT}回ずつで決まらなければ，ゴールに近い人の勝ち（同じなら引き分け）。</p>
<p class="small"><b>例</b>　あと5で「勝」→ 目が5なら5マス進んでゴール！　目が1なら0マス（動けない）。</p></div>
<h2>盤1（スタートからゴールまで${N}マス）　★ 盤の字は「ゴールまであと何マス」</h2>
${board()}
<h2>ミッション①　まずは2回対戦（先攻を交代）</h2>
<p class="small">「作戦」の安・勝に○をつけ，出た目（安のときは何も書かない）と，残りの「あと」を書く。</p>
<div class="row">${rec(1)}${rec(2)}</div>
<p>勝つために気をつけたこと：</p>${wr(12)}`;

const probTable = `<table class="t"><tr><th style="width:46mm">ゴールまで あと</th>${[1, 2, 3, 4, 5, 6, 7].map(k => `<th>${k}</th>`).join('')}</tr>
<tr style="height:7mm"><th>安（1回）で届く？（○×）</th>${'<td></td>'.repeat(7)}</tr>
<tr style="height:7mm"><th>勝（1回）で届く目は何こ？</th>${'<td></td>'.repeat(7)}</tr>
<tr style="height:9mm"><th>勝（1回）で届く確率</th>${'<td></td>'.repeat(7)}</tr></table>`;
const trials = `<table class="t"><tr><th style="width:26mm">ためした回</th>${[...Array(10).keys()].map(i => `<th>${i + 1}</th>`).join('')}<th style="width:18mm">合計</th></tr><tr style="height:9mm"><th>ゴールまでの回数</th>${'<td></td>'.repeat(11)}</tr></table>`;
const raceTable = `<table class="t"><tr><th style="width:52mm">相手は あと${OPP}（次の番で必ずゴール）</th><th>安 で今ゴールする確率</th><th>勝 で今ゴールする確率</th><th style="width:30mm">えらぶのは</th></tr>${RACE.map(k => `<tr style="height:8.5mm"><th>自分は あと${k}</th><td></td><td></td><td>安・勝・どちらでも同じ</td></tr>`).join('')}</table>`;
const s2 = `
<h2>ミッション②　確率を調べる</h2>
${probTable}
<p>勝を1回ふると，<b>平均</b>で何マス進む？（6回ふって1〜6の目が1回ずつ出たと考える）</p>
<p style="line-height:2.3">（　　＋　　＋　　＋　　＋　　＋　　）÷6 ＝ ${F(3)}マス　　安の${SAFE}マスと比べて，大きいのは ${F(2)}</p>
<h2>ミッション③　あと4マス。安と勝，どちらが早い？</h2>
<p>安：サイコロなしで，必ず ${F(2)} 回でゴール。</p>
<p>勝の作戦：「勝をふる。あと3マス以下になったら安」。あと4から10回ためして，ゴールまでの回数を記録しよう。</p>
${trials}
<p>勝の作戦の平均 ＝ 合計÷10 ＝ ${F(3)}回　　平均が小さいのは <b>安・勝</b></p>
<p><b>★★ 計算でたしかめる</b>　勝の作戦の「回数の平均」を E 回とする。1回ふったあと，</p>
<p class="small">目が1 → あと4のまま（あと E回）　目が2 → あと2（あと1回）　目が3 → あと1（あと1回）　目が4〜6 → ゴール（あと0回）</p>
<p style="line-height:2.3">E ＝ 1 ＋ ${F(3)}×E ＋ ${F(3)}×1 ＋ ${F(3)}×1　　これを解いて E ＝ ${F(3)}</p>
<p>★★★ あと6では，安（${F(2)}回）と勝の作戦では，どちらの平均が小さい？（あと4の E を使う）</p>${wr(17)}
<h2>ミッション④　相手がリーチ！　今の番で決めるしかない</h2>
${raceTable}
<p><b>わかったこと</b>　平均で考える作戦と，相手がいるときの作戦は，同じ？ ちがう？ 理由も。</p>${wr(12)}`;

const s3 = `
<h2>盤2　落とし穴！（穴に<b>止まる</b>と${BACK}マスもどる。通りすぎるのはOK）</h2>
${board({ holes: HOLES })}
<h2>ミッション⑤　穴のある盤では，どこで勝負する？</h2>
<p>「ずっと安」で進むと，どうなる？ 理由も書こう。</p>${wr(11)}
<p><b>作戦表</b>：そのマスにいるとき，えらぶほうに○（穴のマスには止まらない）。できたら，この表どおりに対戦しよう。</p>
${board({ holes: HOLES, pick: true })}
<p>絶対に「勝」でなければいけないマス（あといくつ？）　${F(8)}</p>
<h2>ミッション⑥　落とし穴を2つ置いて，相手にちょうせん</h2>
<p class="small">穴はスタートとゴール以外で，あと12以下のマスに置く。穴からもどった先が穴にならないようにする。相手は「安・勝」の作戦を決めてから対戦する。</p>
${board({ pick: true })}
<p style="line-height:2.3">置いた穴は あと${F(3)}と あと${F(3)}<br>その盤で，相手は${F(3)}回，自分は${F(3)}回でゴール（少ないほうが勝ち）</p>
<p>必勝のきまり（ふだんは？ 穴の前では？ 相手がリーチなら？）：</p>${wr(13)}`;

/* ---------- 先生用 ---------- */
const stratTable = (title, S, holes) => `<table class="t"><tr><th style="width:36mm">${title}</th>${[...Array(N).keys()].map(i => `<th style="padding:0.5mm">${N - i}</th>`).join('')}</tr><tr><th>よい作戦</th>${S.st.map((s, p) => `<td style="padding:0.5mm">${holes.includes(p) ? '穴' : s.best}</td>`).join('')}</tr><tr><th>回数の平均（約）</th>${S.st.map((s, p) => `<td style="padding:0.5mm;font-size:8pt">${holes.includes(p) ? '' : S.V[p].toFixed(1)}</td>`).join('')}</tr></table>`;
const frac = (a, b) => `${a}/${b}`;
const E4 = S1.V[N - 4], E6 = (6 + E4 + 1 + 1 + 1) / 5;   // あと6で「あと3以下になるまで勝」の平均
const t1 = `
<div class="box"><b>ねらい</b>　サイコロの確率（同様に確からしい6通り），相対度数（実験の平均）と計算の比較，一次方程式。「平均で得な作戦」と「勝つための作戦」が<b>状況でちがう</b>ことに気づく。「回数の平均」は高校で学ぶ<b>期待値</b>の考え方（用語は出さなくてよい）。<br><b>準備</b>　ペアにサイコロ1こ（なければ鉛筆の6面に1〜6を書く），コマ2こ，生徒用3ページ。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:18mm">時間</th><th>すること</th><th style="width:62mm">先生の声</th></tr>
<tr><td>0〜4分</td><td class="l">ルール。先生と1人で2番だけ実演。</td><td class="l">「ふる前に宣言！」</td></tr>
<tr><td>4〜13分</td><td class="l">①2回対戦。</td><td class="l">「どこで安にした？」</td></tr>
<tr><td>13〜20分</td><td class="l">②確率と平均。</td><td class="l">「平均だけなら，いつも勝が得？」</td></tr>
<tr><td>20〜30分</td><td class="l">③実験（10回で3分くらい）と方程式。班の平均を黒板に集める。</td><td class="l">「実験の平均はばらつく。何回分集める？」</td></tr>
<tr><td>30〜36分</td><td class="l">④リーチ。</td><td class="l">「次の番は，もう来ないよ」</td></tr>
<tr><td>36〜45分</td><td class="l">⑤穴の盤。作戦表をつくって対戦。</td><td class="l">「3マス先に穴がある。安にすると？」</td></tr>
<tr><td>45〜50分</td><td class="l">⑥（早いペア），まとめ・ふり返り。</td><td class="l">「きまりを1つ発表して」</td></tr></table>
<p class="small">時間が足りないときは，★★★と⑥をとばす。</p>
<h2>答え（②〜④）</h2>
<table class="t"><tr><th style="width:34mm">あと</th>${[1, 2, 3, 4, 5, 6, 7].map(k => `<th>${k}</th>`).join('')}</tr><tr><th>安で届く</th>${[1, 2, 3, 4, 5, 6, 7].map(k => `<td>${k <= SAFE ? '○' : '×'}</td>`).join('')}</tr><tr><th>勝で届く目の数</th>${[1, 2, 3, 4, 5, 6, 7].map(k => `<td>${reach(k)}</td>`).join('')}</tr><tr><th>確率</th>${[1, 2, 3, 4, 5, 6, 7].map(k => `<td>${reach(k) ? frac(reach(k), 6) : 0}</td>`).join('')}</tr></table>
<p><b>②</b>　(${DIE.join('＋')})÷6＝${frac(10, 3)}（約${mean.toFixed(1)}マス）。安の${SAFE}マスより少し大きい。でも「届けばいい」終わりぎわでは，安のほうが確実。</p>
<p><b>③</b>　安は2回。E＝1＋(1/6)E＋(1/6)×1＋(1/6)×1 → 6E＝6＋E＋2 → <b>E＝${E4}</b>。勝のほうが早い。実験の平均は1.6の前後にばらつく。<br>★★★ あと6：安は2回。勝なら E＝1＋(1/6)E＋(1/6)×(${E4}＋1＋1＋1＋0) → <b>E＝${E6.toFixed(2)}</b>。<b>安（2回）のほうが少し早い</b>（差が小さいので，実験では見分けにくい）。</p>
<p><b>④</b>　相手は次の番で安をえらべば必ずゴール。だから今の番で決める確率だけをくらべる。</p>
<table class="t" style="width:150mm"><tr><th>自分</th><th>安</th><th>勝</th><th>えらぶ</th></tr>${RACE.map(k => `<tr><th>あと${k}</th><td>${k <= SAFE ? 1 : 0}</td><td>${reach(k) ? frac(reach(k), 6) : 0}</td><td><b>${k <= SAFE ? '安' : reach(k) ? '勝' : 'どちらでも同じ'}</b></td></tr>`).join('')}</table>
<p>平均では安がよい「あと6」でも，相手がリーチなら<b>勝</b>。平均の作戦と勝つ作戦は<b>いつも同じではない</b>。</p>`;
const t2 = `
<h2>答え（全部の場合をコンピュータで調べた作戦）</h2>
<p><b>盤1</b>（1人で，回数の平均がいちばん少ない作戦）：<b>あと1・2・3・6は安，ほかは勝</b>。あと9は差がとても小さい（安${S1.st[N - 9].s.toFixed(2)}回，勝${S1.st[N - 9].r.toFixed(2)}回）。</p>
${stratTable('あと', S1, [])}
<p><b>盤2</b>（穴はあと${HOLES.map(h => N - h).join('と')}）：</p>
${board({ holes: HOLES, mark: p => S2.st[p].best })}
${stratTable('あと', S2, HOLES)}
<p>あと${HOLES.map(h => N - h + SAFE).join('・')}のマス（穴の${SAFE}つ前）で安をえらぶと，穴に止まって元のマスにもどる。「ずっと安」では<b>あと${N - (HOLES[0] - BACK)}のマスから永久に先へ進めない</b>。</p>
<p>回数の平均は，スタートから 盤1で約${S1.V[0].toFixed(1)}回，盤2で約${S2.V[0].toFixed(1)}回（どちらも，いちばんよい作戦のとき）。</p>
<p><b>⑥</b>　答えは穴の置き方で変わる。穴の${SAFE}つ前は必ず「勝」。あとは実際にためして比べればよい（回数は運でも変わる）。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>1の目で「0マス」を忘れて1マス進む → 表を盤の横に置かせる。</li>
<li>届く確率を「目の数」で答える → 「6通りのうち何通り？」</li>
<li>平均を「進んだマス」と「かかった回数」で混同する → ②はマス，③は回数。</li>
<li>③の方程式が立たない → 「1回ふったあと，あと何回かかりそうかを目ごとに書く」。表にして6でわる。</li></ul>
<h2>盛り上げ方</h2>
<ul>
<li>③は班対抗で，クラス全体の平均を黒板で1つにして，1.6にどれだけ近いか見る。</li>
<li>盤2の対戦では，「こつこつ派」と「勝負派」に分かれて予想してから始める。</li>
<li>発展：「リーチ」でなくても，相手が先に進んでいるほど勝負が得になる場面がある。調べてみたい班には，相手の「あと」を変えて考えさせる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(Math.abs(mean - 10 / 3) < 1e-9, '平均');
  assert([1, 2, 3, 4, 5, 6, 7].map(reach).join() === '5,5,4,3,2,1,0', '届く目');
  const safeAt = S1.st.map((s, p) => (s.best === '安' ? N - p : null)).filter(x => x).sort((a, b) => a - b);
  assert(safeAt.join() === '1,2,3,6', '盤1の作戦 ' + safeAt);
  assert(Math.abs(E4 - 1.6) < 1e-9 && Math.abs(S1.st[N - 4].s - 2) < 1e-9 && Math.abs(E6 - 2.12) < 1e-9 && Math.abs(S1.st[N - 6].s - 2) < 1e-9, '③');
  assert(Math.abs(turnsFrom(4, left => (left <= 3 ? '安' : '勝')) - 1.6) < 0.02, '③の実験');
  assert(Math.abs(turnsFrom(6, left => (left <= 3 ? '安' : '勝')) - E6) < 0.02, '③★★★の実験');
  assert(Math.abs(turnsFrom(N, left => S1.st[N - left].best) - S1.V[0]) < 0.03, '盤1の平均');
  /* リーチ：相手があと3以下なら，あと4〜6は勝，あと3以下は安（今決まる） */
  for (let b = 1; b <= SAFE; b++) for (let a = 1; a <= N; a++) assert(DU.best(a, b) === (a <= 3 ? '安' : a <= 6 ? '勝' : '－'), `リーチ ${a},${b}`);
  /* 穴の手前は必ず勝。盤2で安全だけだと抜けられない */
  HOLES.forEach(h => { assert(S2.st[h - SAFE].best === '勝', '穴の前'); assert(move(h - BACK, SAFE, HOLES) === h - SAFE, '安で元にもどる'); assert(!HOLES.includes(h - BACK), 'もどり先'); });
  assert(S2.V[0] < 7 && S1.V[0] < 6, '回数');
  /* 10回の手番で決まらないことはまれ（2人とも最善の作戦） */
  let over = 0; const T = 20000;
  for (let t = 0; t < T; t++) { const left = [N, N]; let n = 0, turn = 0; while (left[0] > 0 && left[1] > 0 && n < 2 * LIMIT) { const a = left[turn], b = left[1 - turn]; let c = DU.best(a, b); if (c === '－') c = '勝'; left[turn] -= c === '安' ? SAFE : DIE[die()]; turn = 1 - turn; n++; } if (left[0] > 0 && left[1] > 0) over++; }
  assert(over / T < 0.01, '打ち切りになる割合 ' + over / T);
}

module.exports = {
  id: 'sugoroku1', no: 47, title: '安全か勝負か 期待値すごろく', kind: '確率', grade: '中2〜', prep: 'サイコロ・コマ・鉛筆',
  lead: 'こつこつ3マスか，サイコロで勝負か。確率で作戦を決めろ',
  student: [s1, s2, s3], teacher: [t1, t2], verify,
};
