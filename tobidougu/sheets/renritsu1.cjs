const L = require('../lib.cjs');

/* ===== データ（本文・答え・verify はすべてここから作る） ===== */
/* 店：items＝[商品名, 値段（ひみつ）]，rec＝レシート（各商品の個数）。合計金額は値段から計算する */
const SHOPS = [
  { name: 'くだもの屋', items: [['りんご', 130], ['みかん', 60]], rec: [[3, 2], [1, 2]] },
  { name: 'パン屋', items: [['メロンパン', 150], ['クロワッサン', 110]], rec: [[2, 3], [3, 1]] },
  { name: '飲み物屋', items: [['お茶', 110], ['ジュース', 120], ['ミルク', 90]], rec: [[1, 1, 0], [0, 1, 1], [1, 0, 1]] },
  { name: 'おかし屋', items: [['チョコ', 80], ['あめ', 50]], rec: [[2, 4], [3, 6]], extra: [1, 1] },
];
const STAR = { name: 'パフェ屋', items: [['アイス', 120], ['ゼリー', 80], ['ケーキ', 200]], rec: [[1, 2, 1], [2, 1, 1], [1, 1, 2]] };
/* 市場：1〜4号店の商品（順）の売値 */
const SELL = [200, 120, 180, 150, 160, 170, 140, 120, 100];
const BUDGET = 1000, MAXQ = 2, LEVELS = [540, 580];
const EX = { items: [['いちご', 70], ['もも', 90]], rec: [[2, 1], [1, 1]] };
const DUEL = { items: ['りんご', 'みかん', 'ぶどう'], lo: 20, hi: 200 };

/* ===== 計算 ===== */
const total = (shop, q) => q.reduce((s, n, i) => s + n * shop.items[i][1], 0);
/* 掃き出し法（分数を使わないように整数で）。{rank, x}。x は1つに決まるときだけ */
function gauss(rows, n) {
  const M = rows.map(r => r.slice()); let rank = 0;
  for (let c = 0; c < n && rank < M.length; c++) {
    const p = M.findIndex((r, i) => i >= rank && r[c] !== 0);
    if (p < 0) continue;
    [M[rank], M[p]] = [M[p], M[rank]];
    for (let i = 0; i < M.length; i++) if (i !== rank && M[i][c] !== 0) { const a = M[i][c], b = M[rank][c]; M[i] = M[i].map((v, j) => v * b - M[rank][j] * a); }
    rank++;
  }
  return { rank, x: rank === n ? Array.from({ length: n }, (_, c) => { const r = M.find(r => r[c] !== 0); return r[n] / r[c]; }) : null };
}
const eqs = (shop, rec) => rec.map(q => [...q, total(shop, q)]);
const solveShop = (shop, rec = shop.rec) => gauss(eqs(shop, rec), shop.items.length);
/* おかし屋の①②だけのとき，10円単位の値段の組は何通りか */
const trapSols = (() => { const s = SHOPS[3], r = []; for (let a = 10; a <= 500; a += 10) for (let b = 10; b <= 500; b += 10) if (s.rec.every(q => q[0] * a + q[1] * b === total(s, q))) r.push([a, b]); return r; })();
/* 市場 */
const GOODS = SHOPS.flatMap(s => s.items).map(([n, p], i) => ({ n, buy: p, sell: SELL[i], gain: SELL[i] - p }));
const market = (() => {
  let top = 0, sets = [];
  for (let m = 0; m < (MAXQ + 1) ** GOODS.length; m++) {
    let x = m, cost = 0, gain = 0; const q = [];
    for (const g of GOODS) { const k = x % (MAXQ + 1); x = Math.floor(x / (MAXQ + 1)); q.push(k); cost += k * g.buy; gain += k * g.gain; }
    if (cost > BUDGET) continue;
    if (gain > top) { top = gain; sets = [{ q, cost }]; } else if (gain === top) sets.push({ q, cost });
  }
  return { top, sets };
})();
/* 「得しそうな順に買えるだけ買う」作戦のもうけ */
const greedy = key => { let cost = 0, gain = 0; for (const g of [...GOODS].sort((a, b) => key(b) - key(a))) for (let k = 0; k < MAXQ; k++) if (cost + g.buy <= BUDGET) { cost += g.buy; gain += g.gain; } return gain; };
const G_RATE = greedy(g => g.gain / g.buy), G_GAIN = greedy(g => g.gain);

/* ===== 紙面の部品 ===== */
const NO = ['①', '②', '③', '④'];
const receipt = (shop, q, label, w = 37) => `<div style="width:${w}mm;border:0.35mm solid #000;border-bottom:0.6mm dashed #000;padding:1mm 2mm;background:#fff;font-size:9pt;line-height:1.45"><div style="text-align:center;border-bottom:0.2mm solid #000">${label}</div>${shop.items.map(([n], i) => q[i] ? `<div style="display:flex;justify-content:space-between"><span>${n}</span><span>× ${q[i]}</span></div>` : '').join('')}<div style="display:flex;justify-content:space-between;border-top:0.2mm solid #000;font-weight:bold"><span>合計</span><span>${total(shop, q)}円</span></div></div>`;
const recRow = (shop, w) => `<div class="row" style="gap:2mm">${shop.rec.map((q, i) => receipt(shop, q, `レシート${NO[i]}`, w)).join('')}</div>`;
const ansLine = shop => `<div class="small" style="text-align:right">${shop.items.map(([n]) => `${n}（　　　）円`).join('　')}</div>`;
const head = (title, note) => `<div style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:0.5mm solid #000"><b>${title}</b><span class="small">${note}</span></div>`;
const shopBox = (i, title, note, h, extra = '', w = 37) => `<div style="display:flex;flex-direction:column;gap:1mm">${head(title, note)}<div class="row" style="gap:3mm">${recRow(SHOPS[i], w)}<div class="write col" style="height:${h}mm;justify-content:flex-start;padding:0.5mm 1.5mm"><div class="small" style="color:#555">式・計算</div></div></div>${extra}${ansLine(SHOPS[i])}</div>`;

/* ===== 生徒用 ===== */
const trap = SHOPS[3];
const page1 = `
<div class="rule" style="padding:1.5mm 3mm"><h3 style="margin:0">ルール：値段はひみつ。レシートから推理せよ！</h3>
<div class="row" style="align-items:center;gap:3mm"><div class="row" style="gap:2mm">${EX.rec.map((q, i) => receipt(EX, q, `レシート${'アイ'[i]}`, 30)).join('')}</div>
<div class="col small" style="gap:0.5mm;line-height:1.6"><div>アとイの<b>ちがい</b>は，いちご1こ分。</div><div>→ いちご＝${total(EX, EX.rec[0])}−${total(EX, EX.rec[1])}＝<b>${EX.items[0][1]}円</b></div><div>→ もも＝${total(EX, EX.rec[1])}−${EX.items[0][1]}＝<b>${EX.items[1][1]}円</b></div><div>そのまま引けないときは？ 値段を文字でおいて<b>式</b>にしよう。</div></div></div></div>
<h2>ミッション1　4つの店の値段をあてろ（あとで市場で使う！）</h2>
${shopBox(0, '1号店　くだもの屋', 'まずはここから', 30)}
${shopBox(1, '2号店　パン屋', 'そのまま引けるかな？', 34)}
${shopBox(2, '3号店　飲み物屋', '3つを同時に。全部たすと…？', 34, '', 29)}
${shopBox(3, '4号店　おかし屋', 'わなに注意！', 26, `<div class="small">①と②だけで値段は決まる？（決まる・決まらない）理由（　　　　　　　　　　　　　　　　　　　）<br><b>追加レシート</b>：${trap.items.map(([n], i) => `${n}×${trap.extra[i]}`).join('，')}　合計 <b>${total(trap, trap.extra)}円</b></div>`)}`;

const marketTable = `<table class="t" style="table-layout:fixed;line-height:1.3"><tr><th style="width:36mm">商品</th><th>買値（円）<br><span class="small">推理した値段</span></th><th>売値（円）</th><th>1こ分の<br>もうけ</th><th>買う数<br>（0〜${MAXQ}）</th><th>使うお金</th><th>もうけ</th></tr>
${GOODS.map(g => `<tr style="height:6.3mm"><td class="l">${g.n}</td><td></td><td>${g.sell}</td><td></td><td></td><td></td><td></td></tr>`).join('')}
<tr style="height:8mm"><th colspan="5">合計（使うお金は ${BUDGET}円まで）</th><td></td><td></td></tr></table>`;
const orderTable = `<table class="t" style="table-layout:fixed;line-height:1.3"><tr><th style="width:24mm">注文</th>${DUEL.items.map(n => `<th>${n}（こ）</th>`).join('')}<th style="width:46mm">合計（円）相手が書く</th></tr>
${['1回目', '2回目', '3回目', '追加（1回だけ）'].map(n => `<tr style="height:7mm"><td>${n}</td>${DUEL.items.map(() => '<td></td>').join('')}<td></td></tr>`).join('')}</table>`;
const page2 = `<div style="display:flex;flex-direction:column;gap:1.8mm">
<div style="display:flex;flex-direction:column;gap:1mm">${head(`★裏の店　${STAR.name}`, '早く終わった人へ（市場では使わない）')}<div class="row" style="gap:3mm">${recRow(STAR, 29)}<div class="write col" style="height:27mm;padding:0.5mm 1.5mm"><div class="small" style="color:#555">式・計算</div></div></div>${ansLine(STAR)}</div>
<h2>ミッション2　市場で大もうけ（班で）</h2>
<div class="small">値段を先生にたしかめてもらったら開始。4つの店から仕入れて全部売る。<b>予算は ${BUDGET}円</b>，同じ商品は <b>${MAXQ}こまで</b>。<b>もうけの合計</b>がいちばん大きい班の勝ち（同じなら，お金の残りが多い班。それも同じなら引き分け）。<br>称号：<b>銅</b> ${LEVELS[0]}円〜　<b>銀</b> ${LEVELS[1]}円〜　<b>金</b> ${market.top}円</div>
${marketTable}
<h2>ミッション3　値段あてレース（ペア対ペア）</h2>
<div class="rule small" style="line-height:1.5;padding:1mm 3mm"><ol>
<li>両ペアとも店を開く。${DUEL.items.join('・')}の値段を決め（${DUEL.lo}〜${DUEL.hi}円の10円きざみ），別の紙に書いてふせる。</li>
<li>下の表に，<b>相手の店への注文を3回分</b>書く（各0〜3こ，どの回も2種類以上）。紙を交換し，自分の店の値段で<b>合計だけ</b>を書いて返す。</li>
<li>「よーい，ドン」で推理。<b>相手の値段を先に3つとも当てたペアの勝ち</b>（同時なら引き分け）。まちがえたら1分間は答えられない。</li>
<li>決まらないと気づいたら，追加の注文を1回できる。店の計算まちがいが見つかったら店の負け。6分で決まらなければ引き分け。</li></ol></div>
${orderTable}
<div class="small">解きやすい注文のコツ・ふり返り</div><div class="write" style="height:13mm"></div></div>`;

/* ===== 先生用 ===== */
const unit = s => s.items.map(([n, p]) => `${n}<b>${p}円</b>`).join('，');
const receiptText = (s, q) => s.items.map(([n], i) => q[i] ? `${q[i] > 1 ? q[i] : ''}${n}` : '').filter(Boolean).join('＋') + `＝${total(s, q)}`;
const s2 = SHOPS[1], s3 = SHOPS[2];
const ansRows = [
  [`${SHOPS[0].name}`, `①−② で りんご2こ＝${total(SHOPS[0], SHOPS[0].rec[0]) - total(SHOPS[0], SHOPS[0].rec[1])}円。${unit(SHOPS[0])}`],
  [s2.name, `x＝${s2.items[0][0]}，y＝${s2.items[1][0]}。2x＋3y＝${total(s2, s2.rec[0])}，3x＋y＝${total(s2, s2.rec[1])}。②×3−① で 7x＝${3 * total(s2, s2.rec[1]) - total(s2, s2.rec[0])}。${unit(s2)}`],
  [s3.name, `3つ全部たすと各2こずつで ${s3.rec.reduce((a, q) => a + total(s3, q), 0)}円。だから1こずつで ${s3.rec.reduce((a, q) => a + total(s3, q), 0) / 2}円。そこから各レシートを引く。${unit(s3)}`],
  [trap.name, `②は①の1.5倍（どちらも ${trap.items[0][0]}＋2×${trap.items[1][0]}＝${total(trap, trap.rec[0]) / 2} と同じ）なので<b>決まらない</b>。10円きざみだと ${trapSols.length}通り（例 ${trapSols.slice(0, 2).map(p => `${trap.items[0][0]}${p[0]}・${trap.items[1][0]}${p[1]}`).join('，')}）。追加レシートを使うと ${unit(trap)}`],
  [`★${STAR.name}`, `3枚たすと各4こずつで ${STAR.rec.reduce((a, q) => a + total(STAR, q), 0)}円 → 1こずつで ${STAR.rec.reduce((a, q) => a + total(STAR, q), 0) / 4}円。${STAR.rec.map(q => receiptText(STAR, q)).join('，')} からそれぞれ引く。${unit(STAR)}`],
];
const best = market.sets[0];
const teacher1 = `
<div class="box small"><b>ねらい</b>：数量の関係を2つの文字で表し，加減法で解く。「同じ情報の式では解が1つに決まらない」ことを体験する。式をたして工夫する（3号店）。市場では，予算内でもうけを最大にする作戦を立てる（不等式の考え方の素地）。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆。市場の表は班に1枚でもよい。電卓はあってもよい。</div>
<table class="t" style="line-height:1.4"><tr><th style="width:22mm">時間</th><th>流れ</th></tr>
<tr><td>0〜4分</td><td class="l">ルール。例の2枚のレシートで「ちがいは何？」と全員で考える。</td></tr>
<tr><td>4〜20分</td><td class="l">ミッション1（班で相談）。できた班から値段を先生に見せ，丸つけ（市場に入る条件）。</td></tr>
<tr><td>20〜32分</td><td class="l">ミッション2（市場）。早い班は★の店。班ごとのもうけを黒板に書く。</td></tr>
<tr><td>32〜44分</td><td class="l">ミッション3（値段あてレース）。</td></tr>
<tr><td>44〜50分</td><td class="l">市場の最高の班の作戦を聞く。「①②で決まらないのはなぜ？」をまとめ，ふり返り。</td></tr></table>
<h2>ミッション1・★の答え</h2>
<table class="t" style="line-height:1.45"><tr><th style="width:24mm">店</th><th>解き方と答え</th></tr>${ansRows.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>`;

const teacher2 = `
<h2>ミッション2　最高のもうけ ${market.top}円（買い方は${market.sets.length}通り）</h2>
<table class="t" style="line-height:1.3"><tr><th>商品</th><th>買値</th><th>売値</th><th>もうけ</th><th>買う数</th><th>使うお金</th><th>もうけ計</th></tr>
${GOODS.map((g, i) => `<tr><td class="l">${g.n}</td><td>${g.buy}</td><td>${g.sell}</td><td>${g.gain}</td><td>${best.q[i]}</td><td>${best.q[i] * g.buy}</td><td>${best.q[i] * g.gain}</td></tr>`).join('')}
<tr><th colspan="4">合計</th><th>${best.q.reduce((a, b) => a + b, 0)}</th><th>${best.cost}</th><th>${market.top}</th></tr></table>
<div class="box small">全部の買い方（${(MAXQ + 1) ** GOODS.length}通り）を調べた結果。<b>「もうけが大きい商品から買う」だと ${G_GAIN}円，「お金1円あたりのもうけが大きい順」でも ${G_RATE}円</b>で，最高にとどかない。予算を${BUDGET}円ぴったり使い切る組み合わせを工夫するのがカギ。</div>
<h2>ミッション3　進め方のコツ</h2>
<div class="box small">${DUEL.items.join('・')}の3つを当てるには，ふつう式が3つ必要。中2で習うのは2文字の連立方程式なので，<b>どの回の注文も2種類だけにする</b>と，1つの式に文字が2つになって解きやすい。例：(1, 1, 0)，(0, 1, 1)，(1, 0, 1) の3回なら，3つの合計をたして2でわれば，3号店と同じ解き方ができる。むずかしい班は，ぶどうをのぞいた2種類・2回の注文にする。</div>
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:62mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">何を x, y にすればいいか分からない</td><td class="l">「分からないものは何？ それを1こ分の値段で文字にしよう」</td></tr>
<tr><td class="l">個数をかけ忘れる（2x＋3y を x＋y にする）</td><td class="l">「レシートの『×2』は式でどう書く？」</td></tr>
<tr><td class="l">2号店で，そろえ方が分からない</td><td class="l">「どちらかの文字の係数をそろえるには，何倍すればいい？」</td></tr>
<tr><td class="l">4号店で，2つの式を解こうとして 0＝0 になる</td><td class="l">「②は①の何倍？ 新しいことを教えてくれている？」</td></tr>
<tr><td class="l">市場で手が止まる</td><td class="l">「まず2こずつ買えるだけ買ってから，1こだけ入れかえてみよう」</td></tr></table>
<div class="box small"><b>盛り上げ方</b>：店の値段を班で1人が「発表→先生が正解なら拍手」。市場のもうけは黒板にランキングで書き，あとから抜かれる班が出ると盛り上がる。レースの勝者には「名探偵」の称号。</div>`;

module.exports = {
  id: 'renritsu1', no: 36, title: '推理の買い物ゲーム', kind: '方程式', grade: '中2', prep: '鉛筆（電卓があれば）',
  lead: 'レシートから値段を推理して，市場で大もうけ',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    for (const [s, rec] of [...SHOPS.map((s, i) => [s, i === 3 ? [...s.rec, s.extra] : s.rec]), [STAR, STAR.rec], [EX, EX.rec]]) {
      const r = solveShop(s, rec);
      if (!r.x || r.x.some((v, i) => Math.abs(v - s.items[i][1]) > 1e-9)) bad(`${s.name || '例'} の答えが1つに決まらない ${JSON.stringify(r)}`);
      /* 10円きざみ 10〜300円の総当たりでも1通り */
      const n = s.items.length; let count = 0;
      for (let m = 0; m < 30 ** n; m++) { let x = m; const p = []; for (let i = 0; i < n; i++) { p.push((x % 30 + 1) * 10); x = Math.floor(x / 30); } if (rec.every(q => q.reduce((a, c, i) => a + c * p[i], 0) === total(s, q))) count++; }
      if (count !== 1) bad(`${s.name || '例'} 総当たりで ${count} 通り`);
    }
    if (solveShop(SHOPS[3]).rank !== 1 || trapSols.length < 2) bad('4号店の①②が決まってしまう');
    if (market.sets.length !== 1 || best.cost !== BUDGET) bad(`市場の最高の買い方が ${market.sets.length} 通り`);
    if (!(G_GAIN < market.top && G_RATE < market.top)) bad('単純な作戦で最高になる');
    if (!(LEVELS[1] < market.top && LEVELS[0] < LEVELS[1])) bad('称号');
    if (gauss([[1, 1, 0, 0], [0, 1, 1, 0], [1, 0, 1, 0]], 3).rank !== 3) bad('レースの例の注文が解けない');
  },
};
