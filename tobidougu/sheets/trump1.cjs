/* トランプ no.9：素因数分解ポーカー（中1） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ---------- */
const PR = [2, 3, 5, 7, 11, 13];
const NAME = n => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[n] || String(n));
const exps = hand => { const e = PR.map(() => 0); for (const n of hand) { let m = n; PR.forEach((p, i) => { while (m % p === 0) { m /= p; e[i]++; } }); if (m !== 1) throw new Error('分解できない ' + n); } return e; };
const prod = hand => hand.reduce((a, b) => a * b, 1);
const omega = hand => exps(hand).reduce((a, b) => a + b, 0);          // 素因数の個数（くり返しも数える）
const ndiv = hand => exps(hand).reduce((a, e) => a * (e + 1), 1);     // 約数の個数
const pw = e => PR.map((p, i) => (e[i] === 0 ? null : e[i] === 1 ? `${p}` : `${p}<sup>${e[i]}</sup>`)).filter(Boolean).join('×') || '1';
const facText = n => { const out = []; let m = n; for (const p of PR) while (m % p === 0) { m /= p; out.push(p); } return out.length ? out.join('×') : 'なし'; };
/* 役（4枚） */
const YAKU = [
  { key: 'one', name: '一色（いっしょく）', cond: '素因数が 1種類だけ', ex: [2, 2, 8, 1], test: e => e.filter(x => x > 0).length === 1 },
  { key: 'cube', name: '立方数', cond: '3乗の数。表の数がどれも 3の倍数（0もOK）', ex: [2, 3, 4, 9], test: e => e.every(x => x % 3 === 0) },
  { key: 'square', name: '平方数', cond: '2乗の数。表の数がどれも偶数（0もOK）', ex: [3, 6, 8, 1], test: e => e.every(x => x % 2 === 0) },
  { key: 'bara', name: 'バラバラ', cond: '表の数が，どれも 0 か 1', ex: [2, 3, 5, 7], test: e => e.every(x => x <= 1) },
];
const yakuOf = hand => { const e = exps(hand); const i = YAKU.findIndex(y => y.test(e)); return i < 0 ? YAKU.length : i; };
/* ミッション */
const EX = [6, 8, 12];
const DIV_N = { a: 3, b: 2 };                       // 72 = 2^3×3^2
const DRILL = [[5, 1, 0], [2, 1, 1]];              // 指数 (2,3,5)
const PUZ = [6, 3, 8, 5];                          // 1枚交換で平方数
const CMP = [[8, 8, 8], [12, 10, 1]];
const suits = ['s', 'h', 'c', 'd'];
const row = (ranks, w = 11) => `<div style="display:flex;gap:2mm;justify-content:center">${ranks.map((n, i) => L.card(NAME(n), suits[i % 4], w)).join('')}</div>`;

/* ---------- 解の計算 ---------- */
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return Math.round(r); };
function* multisets(k, from = 1) { if (k === 0) { yield []; return; } for (let r = from; r <= 13; r++) for (const rest of multisets(k - 1, r)) { if (rest.filter(x => x === r).length >= 4) continue; yield [r, ...rest]; } }
const ways = h => { const c = {}; h.forEach(x => c[x] = (c[x] || 0) + 1); return Object.values(c).reduce((a, k) => a * choose(4, k), 1); };
const rate4 = () => { const n = new Array(YAKU.length + 1).fill(0); let tot = 0; for (const h of multisets(4)) { const w = ways(h); n[yakuOf(h)] += w; tot += w; } return n.map(x => x / tot); };
const best3 = () => { let m = 0, hs = []; for (const h of multisets(3)) { const d = ndiv(h); if (d > m) { m = d; hs = [h]; } else if (d === m) hs.push(h); } return { m, hs }; };
const three = () => [...multisets(3)].filter(h => ndiv(h) === 3);
const swaps = hand => { const res = []; hand.forEach((x, i) => { const keep = hand.filter((_, j) => j !== i); const draws = []; for (let r = 1; r <= 13; r++) if (exps([...keep, r]).every(e => e % 2 === 0)) draws.push(r); if (draws.length) res.push({ out: x, draws }); }); return res; };
/* 交換を1回するとき，平方数以上の役になる確率（自分の4枚以外の48枚から引くとして） */
function squareWithSwap() {
  const memo = new Map();
  const isSq = h => { const k = h.join(); if (!memo.has(k)) memo.set(k, exps(h).every(e => e % 2 === 0)); return memo.get(k); };
  const subsets = [[], [0], [1], [2], [3], [0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
  let tot = 0, acc = 0;
  for (const h of multisets(4)) {
    const w = ways(h), left = new Array(14).fill(4); h.forEach(x => left[x]--);
    let best = 0; const seen = new Set();
    for (const s of subsets) {
      const keep = h.filter((_, i) => !s.includes(i)), key = keep.join() + '|' + s.length; if (seen.has(key)) continue; seen.add(key);
      let p = 0;
      if (s.length === 0) p = isSq(h) ? 1 : 0;
      else if (s.length === 1) { for (let a = 1; a <= 13; a++) if (isSq([...keep, a])) p += left[a] / 48; }
      else for (let a = 1; a <= 13; a++) for (let b = 1; b <= 13; b++) { const n = left[a] * (left[b] - (a === b ? 1 : 0)); if (n > 0 && isSq([...keep, a, b])) p += n / (48 * 47); }
      if (p > best) best = p;
    }
    acc += w * best; tot += w;
  }
  return acc / tot;
}
const RATE = rate4(), BEST = best3(), SWAP = squareWithSwap();
const pct = x => (x * 100).toFixed(1) + '%';

/* ---------- 生徒用 ---------- */
const cardHead = `<tr><th style="width:17mm">数</th>${Array.from({ length: 13 }, (_, i) => `<th>${NAME(i + 1)}</th>`).join('')}</tr>`;
const blankRow = (label, h, first) => `<tr style="height:${h}mm"><th>${label}</th>${Array.from({ length: 13 }, (_, i) => `<td style="padding:0;font-size:8.5pt">${i === 0 && first ? first : ''}</td>`).join('')}</tr>`;
const expHead = PR.map(p => `<th style="width:10mm">${p}</th>`).join('');
const roundTable = (n, lastLabel, h = 8.5) => `<table class="t"><tr><th rowspan="2" style="width:8mm">回</th><th rowspan="2" style="width:34mm">引いた 3枚</th><th colspan="6">それぞれの素因数が何個あるか</th><th rowspan="2" style="width:44mm">N を素因数の積で</th><th rowspan="2" style="width:22mm">${lastLabel}</th><th rowspan="2" style="width:11mm">点</th></tr><tr>${expHead}</tr>${Array.from({ length: n }, (_, i) => `<tr style="height:${h}mm"><td>${i + 1}</td>${'<td></td>'.repeat(10)}</tr>`).join('')}</table>`;
const divTable = () => {
  const cols = ['1', '2', '2×2', '2×2×2'], rows = ['1', '3', '3×3'];
  return `<table class="t" style="width:112mm"><tr><th style="width:28mm">×</th>${cols.map(c => `<th>${c}</th>`).join('')}</tr>${rows.map((r, j) => `<tr style="height:9mm"><th>${r}</th>${cols.map((_, i) => `<td>${i === 0 && j === 0 ? '1' : ''}</td>`).join('')}</tr>`).join('')}</table>`;
};
const exp = exps(EX);
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:1.9mm">${body}</div>`;
const s1 = `
<div class="rule"><h3>ルール　班でトランプ 1組（ジョーカーはぬく）・3〜4人</h3>
<div class="row"><div class="col" style="gap:0">
<p>● A＝1，J＝11，Q＝12，K＝13。マーク（♠♥♦♣）は関係なし。</p>
<p>● 親（じゃんけんで決め，毎回交代）が 1人に 3枚ずつ配り，いっせいに表にする。</p>
<p>● 3枚の数を全部かけた数が，自分の数 <b>N</b>。</p>
<p>● N を<b>素因数の積</b>で表して勝負。勝った人に 1点（いちばんが同点なら，その人たちに 1点ずつ）。</p>
<p>● 使ったカードは捨て札。足りなくなったら切って山にする。</p>
</div><div style="width:66mm" class="center">${row(EX, 9.5)}<p style="line-height:1.5">6×8×12＝(2×3)×(2×2×2)×(2×2×3)<br>N＝<b>${pw(exp)}</b>　素因数は <b>${omega(EX)}個</b></p></div></div></div>
<h2>ミッション①　カードの「素因数分解表」をつくろう（全員できる！）</h2>
<table class="t">${cardHead}${blankRow('素因数の積', 12, 'なし')}${blankRow('素因数の個数', 8, '0')}</table>
<h2>ミッション②　素因数の個数ポーカー（3枚・4回）　個数が多い人の勝ち</h2>
${roundTable(4, '素因数の個数')}
<p>気づいたこと：N の素因数の個数は，3枚のカードの個数を（　　　　　　　　　　　　　　　）と分かる。</p>
<h2>ミッション③　約数の個数を，はやく数える方法を見つけよう</h2>
<p>72＝2×2×2×3×3 の約数は，「2 をいくつ使うか」と「3 をいくつ使うか」を選ぶと作れます。表をうめよう。</p>
${divTable()}
<p>(1) 72 の約数は（　　　）個。これは 横の列（　　）個 × たての行（　　）個。</p>
<p>(2) 2<sup>5</sup>×3 の約数は（　　　）個。　2<sup>2</sup>×3×5 の約数は（　　　）個。</p>
<p>(3) 約数の個数のきまり（言葉や式で）</p>
${wr(18)}`;

const yakuRows = YAKU.map((y, i) => `<tr><td>${i + 1}</td><td><b>${y.name}</b></td><td class="l">${y.cond}</td><td class="l">${y.ex.map(NAME).join('・')} → ${pw(exps(y.ex))}</td></tr>`).join('');
const yakuTable = `<table class="t"><tr><th style="width:15mm">強い順</th><th style="width:34mm">役</th><th>条件（素因数の個数の表で）</th><th style="width:52mm">例</th></tr>${yakuRows}</table>`;
const yakuRecord = `<table class="t"><tr><th rowspan="2" style="width:8mm">回</th><th rowspan="2" style="width:47mm">交換したあとの 4枚</th><th colspan="6">素因数の個数の表</th><th rowspan="2" style="width:30mm">役</th><th rowspan="2" style="width:22mm">約数の個数</th><th rowspan="2" style="width:11mm">点</th></tr><tr>${expHead}</tr>${[1, 2, 3].map(i => `<tr style="height:8mm"><td>${i}</td>${'<td></td>'.repeat(10)}</tr>`).join('')}</table>`;
const s2 = `
<h2>ミッション④　約数ポーカー（3枚・3回）　約数の個数が多い人の勝ち</h2>
<p>②の 4回を約数の個数でくらべ直そう（②の表に書き足す）。勝つ人は（変わった・変わらない）。次に 3回。</p>
${roundTable(3, '約数の個数', 8)}
<h2>ミッション⑤　本気の「役ポーカー」（4枚・交換 1回・3回）</h2>
<p>4枚ずつ配る。親の左どなりから順に，1回だけ <b>0〜2枚</b>を捨てて同じ枚数を引いてよい。役が強い人の勝ち。同じ役（役なしどうしも）は<b>約数の個数が多い人</b>の勝ち（それも同じなら，その人たちに 1点ずつ）。2つの役に当てはまるときは強いほう。</p>
${yakuTable}
${yakuRecord}
<h2>ミッション⑥　名人への挑戦</h2>
<div class="row"><div class="col">
<p>(1) 手札が右の 4枚のとき，<b>1枚だけ</b>交換して平方数にしたい。「捨てる → 引く」を全部見つけよう。</p>
${wr(12)}
</div><div style="width:56mm">${row(PUZ, 12)}</div></div>
<p>(2) ${CMP[0].map(NAME).join('・')} と ${CMP[1].map(NAME).join('・')}。素因数の個数が多いのは（　　　　），約数の個数が多いのは（　　　　）。</p>
<p>(3) 3枚で約数の個数を<b>いちばん多く</b>する組をさがそう。（　　・　　・　　）で（　　　）個。</p>
<p>(4) 約数の個数が<b>奇数</b>になるのは，どんな数？　　（　　　　　　　　　　　　　　　）</p>
<p>(5) 役ポーカーで勝つための考え方を書こう。「どのカードを残して，どれを捨てる？」</p>
${wr(17)}
<p>ふり返り（ひとこと）：</p>${wr(9)}`;

/* ---------- 先生用 ---------- */
const facRow = `<tr><th>素因数の積</th>${Array.from({ length: 13 }, (_, i) => `<td style="padding:0.5mm;font-size:8pt">${facText(i + 1)}</td>`).join('')}</tr><tr><th>個数</th>${Array.from({ length: 13 }, (_, i) => `<td>${omega([i + 1])}</td>`).join('')}</tr>`;
const divAns = `<table class="t" style="width:112mm"><tr><th>×</th><th>1</th><th>2</th><th>4</th><th>8</th></tr>${[1, 3, 9].map(t => `<tr><th>${t}</th>${[1, 2, 4, 8].map(s => `<td>${s * t}</td>`).join('')}</tr>`).join('')}</table>`;
const nDivDrill = DRILL.map(([a, b, c]) => (a + 1) * (b + 1) * (c + 1));
const t1 = `
<div class="box"><b>ねらい</b>　素数の積に分解する（素因数分解）練習を，ゲームの道具として何度も使う。指数をそろえて見ることで，約数の個数（各指数＋1 の積）と，平方数・立方数の見分け方を，生徒が自分で見つける。<br><b>準備</b>　トランプ 班に 1組（ジョーカーはぬく），プリント（両面 1枚），鉛筆。累乗の書き方（2×2×2＝2<sup>3</sup>）を最初に 1回確認する。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜4分</td><td class="l">ルール説明。1ページ目の例を黒板で（カードは 3枚だけ見せる）。</td></tr>
<tr><td>4〜8分</td><td class="l">ミッション①（表づくり）。班で答え合わせ。この表はずっと使う。</td></tr>
<tr><td>8〜17分</td><td class="l">ミッション②（4回）。「素因数の個数はたし算でよい」に気づかせる。</td></tr>
<tr><td>17〜26分</td><td class="l">ミッション③。表をうめる → 2<sup>5</sup>×3 は？ → きまりを言葉にする。クラスで 1回共有する（指数＋1 をかける）。</td></tr>
<tr><td>26〜33分</td><td class="l">ミッション④。約数の個数で勝負。「大きい数が勝つとは限らない」を味わわせる。</td></tr>
<tr><td>33〜43分</td><td class="l">ミッション⑤（役ポーカー）。交換のときに「どれを捨てると指数がそろう？」と聞く。</td></tr>
<tr><td>43〜48分</td><td class="l">ミッション⑥。早い班は (3) の最大を全員で競う。</td></tr>
<tr><td>48〜50分</td><td class="l">ふり返り。合計点の多い人に拍手。</td></tr></table>
<h2>答え</h2>
<p><b>①</b></p>
<table class="t">${cardHead}${facRow}</table>
<p><b>②の気づき</b>　3枚の個数を<b>たす</b>と分かる（例：6・8・Q → 2＋3＋3＝8個）。</p>
<p><b>③</b></p>${divAns}
<p>(1) ${ndiv([8, 9])}個（4列 × 3行）　(2) ${nDivDrill[0]}個，${nDivDrill[1]}個　(3) N＝2<sup>a</sup>×3<sup>b</sup>×5<sup>c</sup>×… の約数の個数は <b>(a＋1)×(b＋1)×(c＋1)×…</b>（その素因数を 0個〜指数の個数まで使う選び方をかける）。</p>`;
const t2 = `
<h2>答え（つづき）　ミッション⑥</h2>
<p>(1) ${PUZ.map(NAME).join('・')} の積は ${pw(exps(PUZ))}。平方数にできる交換は，全部で ${swaps(PUZ).reduce((a, s) => a + s.draws.length, 0)}通り：${swaps(PUZ).map(s => `<b>${NAME(s.out)} を捨てて ${s.draws.map(NAME).join('か')} を引く</b>`).join('，')}。</p>
<p>(2) ${CMP.map(h => `${h.map(NAME).join('・')}＝${pw(exps(h))}（素因数 ${omega(h)}個，約数 ${ndiv(h)}個）`).join('　')}<br>→ 素因数の個数が多いのは <b>${CMP[0].map(NAME).join('・')}</b>，約数の個数が多いのは <b>${CMP[1].map(NAME).join('・')}</b>。指数がいろいろな素数に分かれると約数は増える。</p>
<p>(3) <b>${BEST.hs.map(h => h.map(NAME).join('・')).join('，')}</b> で <b>${BEST.m}個</b>（${pw(exps(BEST.hs[0]))}＝${prod(BEST.hs[0])}）。積が最大の K・K・K（${prod([13, 13, 13])}）の約数は ${ndiv([13, 13, 13])}個しかない。</p>
<p>(4) <b>平方数</b>（何かの数の 2乗）。指数がどれも偶数だと，(指数＋1) がどれも奇数になり，積も奇数になる。1つでも指数が奇数なら，積は偶数。</p>
<p>(5) 例：「2回出ている素数は残す」「指数が奇数の素因数をもつカードを捨てる」「J・Q・K の 11・13 は 1枚だけだと指数が 1で，平方数のじゃまになる」。言えたら大いにほめる。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>「かけ算してから分解」して大きい数で止まる → 「先に 1枚ずつ分解して，表の数をたそう」。</li>
<li>1 を素因数に数える → 「1 は素数ではないね。A は 0個」。</li>
<li>約数を書き出して数え落とす → 「③の表のように，2 の使い方と 3 の使い方を組にしよう」。</li>
<li>指数をそのままかける（2<sup>3</sup>×3<sup>2</sup> で 6個）→ 「2 を 0個使うのも 1通り。だから＋1」。</li>
<li>指数が 0 のとき → 0 は偶数で，3の倍数でもある。表の空らんは 0 と考える。A・A・A・A（積 1）は立方数（1＝1<sup>3</sup>）とする。</li>
</ul>
<h2>役の出やすさ（配られた 4枚の時点・全通りを数えた値）</h2>
<table class="t"><tr>${YAKU.map(y => `<th>${y.name}</th>`).join('')}<th>役なし</th></tr><tr>${RATE.map(r => `<td>${pct(r)}</td>`).join('')}</tr></table>
<p class="small">2つ以上に当てはまるときは強いほうに数えています。平方数（立方数・一色のうち平方数のものもふくむ）をねらって交換を 1回すると，いちばんうまく交換した場合，平方数になる確率は約 ${pct(SWAP)}（自分の 4枚以外の 48枚から引くとして計算）。</p>
<h2>盛り上げ方</h2>
<ul><li>役が出たら，役の名前をみんなで言う。「一色」が出たら黒板に班名を書く。</li><li>最後に班の代表が 4枚を引き，クラス全員で約数の個数を競って答える「早押し」も楽しい。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  const bruteDiv = n => { let c = 0; for (let d = 1; d <= n; d++) if (n % d === 0) c++; return c; };
  const isSquare = n => Number.isInteger(Math.sqrt(n));
  for (let r = 1; r <= 13; r++) assert(prod(facText(r) === 'なし' ? [] : facText(r).split('×').map(Number)) === r, '分解表 ' + r);
  assert(omega(EX) === 8 && prod(EX) === 576, '例');
  for (const h of multisets(3)) { const n = prod(h); assert(ndiv(h) === bruteDiv(n), '約数の個数 ' + h); assert((ndiv(h) % 2 === 1) === isSquare(n), '奇数個⇔平方数 ' + h); }
  const d72 = [1, 2, 4, 8].flatMap(s => [1, 3, 9].map(t => s * t)); assert(new Set(d72).size === 12 && d72.every(d => 72 % d === 0) && bruteDiv(72) === 12, '72');
  DRILL.forEach(([a, b, c], i) => assert(bruteDiv(2 ** a * 3 ** b * 5 ** c) === nDivDrill[i], '練習'));
  YAKU.forEach((y, i) => assert(yakuOf(y.ex) === i, '役の例 ' + y.name));
  assert(yakuOf([1, 1, 1, 1]) === 1, 'AAAA は立方数');
  const sw = swaps(PUZ); assert(sw.length === 2 && sw.reduce((a, s) => a + s.draws.length, 0) === 4, '交換の答え');
  for (const s of sw) for (const d of s.draws) { const keep = [...PUZ]; keep.splice(keep.indexOf(s.out), 1); assert(isSquare(prod([...keep, d])), '交換'); }
  assert(omega(CMP[0]) > omega(CMP[1]) && ndiv(CMP[0]) < ndiv(CMP[1]), '比べる問題');
  assert(BEST.m === bruteDiv(prod(BEST.hs[0])) && BEST.m === 36 && BEST.hs.length === 1, '最大');
  assert(Math.abs(RATE.reduce((a, b) => a + b, 0) - 1) < 1e-9, '確率の和');
  assert(RATE[0] < RATE[1] && RATE[1] < RATE[2] && RATE[2] < RATE[3], '役の順は出にくい順');
  assert(SWAP > RATE[0] + RATE[1] + RATE[2] && SWAP < 1, '交換');
  assert(52 >= 4 * 3 * 4, 'ミッション②は1組で足りる');
}

module.exports = {
  id: 'trump1', no: 9, title: '素因数分解ポーカー', kind: 'トランプ', grade: '中1', prep: 'トランプ（班で1組）・鉛筆',
  lead: '3枚の積を素因数分解して勝負。約数の数え方を自分で見つける',
  student: [page(s1), page(s2)], teacher: [page(t1), page(t2)], verify,
};
