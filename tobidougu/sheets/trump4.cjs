/* トランプ no.12：文字式ブラックジャック（中1〜中2） */
const L = require('../lib.cjs');

/* ---------- ルールの数値（本文と verify で共通） ---------- */
const MAXN = 7, TARGET = 21, HAND = 3;
const XS = []; for (let v = 1; v <= MAXN; v++) XS.push(v, v, -v, -v);       // x の山：A〜7（黒＋，赤−）28枚
/* 式カード。値は a*x + b*y + c（sq は x²） */
const CARDS = [
  ...[[1, 6], [1, 9], [1, 11], [-1, 10], [-1, 7], [2, 5], [2, 8], [-2, 9], [3, 4], [1, 13], [-2, 5]].map(([a, c]) => ({ a, b: 0, c })),
  { sq: true, a: 0, b: 0, c: 0 },
  ...[[1, 1, 6], [2, -1, 7], [3, 2, 0], [-1, 1, 10]].map(([a, b, c]) => ({ a, b, c })),
].map((k, i) => ({ ...k, id: i + 1 }));
const useY = k => k.b !== 0;
const val = (k, x, y = 0) => (k.sq ? x * x : k.a * x + k.b * y + k.c);
/* 式を文字にする */
const term = (n, v) => `${Math.abs(n) === 1 ? '' : Math.abs(n)}${v}`;
const sgn = n => (n < 0 ? '−' : '＋');
function str(k, X = 'x', Y = 'y') {
  if (k.sq) return `${X}²`;
  const t = [];
  if (k.a) t.push([k.a, term(k.a, X)]);
  if (k.b) t.push([k.b, term(k.b, Y)]);
  if (k.c) t.push([k.c, `${Math.abs(k.c)}`]);
  if (t[0][0] < 0) { const i = t.findIndex(u => u[0] > 0); t.unshift(...t.splice(i, 1)); }
  return t.map(([n, s], i) => (i === 0 ? (n < 0 ? '−' : '') : sgn(n)) + s).join('');
}
const it = s => s.replace(/x/g, '<i>x</i>').replace(/y/g, '<i>y</i>');
const E = k => it(str(k));
const byStr = s => { const k = CARDS.find(c => str(c) === s); if (!k) throw new Error('式カードがない ' + s); return k; };

/* ---------- ミッションのデータ ---------- */
const TAB = ['2x＋5', '10−x', '9−2x', 'x²'].map(byStr), TABX = [5, 2, -2, -3];
const EXK = byStr('2x＋5'), EXX = -3, EXT = 8;                 // ルールの例
const SAFE_T = 14, SAFE = ['2x＋5', '10−x', 'x²'].map(byStr);
const xsSet = [...new Set(XS)].sort((a, b) => a - b);
const safeX = (k, t) => xsSet.filter(x => t + val(k, x) <= TARGET);
const safeCount = (k, t) => XS.filter(x => t + val(k, x) <= TARGET).length;
/* xだけの式 2枚の合体で，x に関係なく同じ値になる組 */
const xOnly = CARDS.filter(k => !useY(k) && !k.sq);
const CONST = []; for (let i = 0; i < xOnly.length; i++) for (let j = i + 1; j < xOnly.length; j++) { const s = new Set(xsSet.map(x => val(xOnly[i], x) + val(xOnly[j], x))); if (s.size === 1) CONST.push([xOnly[i], xOnly[j], [...s][0]]); }
const JACK = CONST.filter(p => p[2] === TARGET), OVER = CONST.filter(p => p[2] > TARGET);
const NOW = 8, FILL = CONST.filter(p => NOW + p[2] === TARGET);
const YP = [byStr('x＋y＋6'), byStr('y−x＋10')];

/* ---------- 作戦の計算（いちばん得な打ち方をしたときの平均点） ---------- */
function bestValue(hand) {
  const memo = new Map();
  const dist = list => {                       // 式（1枚か2枚）を出したときに加わる値の分布
    const d = [];
    if (list.some(useY)) XS.forEach((x, i) => XS.forEach((y, j) => { if (i !== j) d.push(list.reduce((s, k) => s + val(k, x, y), 0)); }));
    else for (const x of XS) d.push(list.reduce((s, k) => s + val(k, x), 0));
    return d;
  };
  const moves = [];
  for (let m = 1; m < 1 << hand.length; m++) { const idx = hand.map((_, i) => i).filter(i => m >> i & 1); if (idx.length <= 2) moves.push([m, dist(idx.map(i => hand[i]))]); }
  return (function V(total, mask) {
    if (total > TARGET) return 0;
    const key = total * 16 + mask; if (memo.has(key)) return memo.get(key);
    let best = Math.max(total, 0);
    for (const [m, d] of moves) { if ((m & mask) !== m) continue; let s = 0; for (const v of d) s += V(total + v, mask & ~m); best = Math.max(best, s / d.length); }
    memo.set(key, best); return best;
  })(0, (1 << hand.length) - 1);
}
/* 4人で何回戦も遊ぶ（合計が stop 以上になったらストップする打ち方） */
function playtest(rounds, stop) {
  let seed = 1226; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let deck = shuffle([...XS]), disc = [];
  const draw = () => { if (!deck.length) { deck = shuffle(disc); disc = []; } const c = deck.pop(); if (c === undefined) throw new Error('山がない'); return c; };
  let bust = 0, none = 0, tie = 0, sum = 0, n = 0;
  for (let r = 0; r < rounds; r++) {
    const ex = shuffle([...CARDS]), hands = [0, 1, 2, 3].map(() => ex.splice(0, HAND)), tot = [0, 0, 0, 0], out = [false, false, false, false];
    while (out.some(o => !o)) for (let p = 0; p < 4; p++) {
      if (out[p]) continue;
      if (!hands[p].length || tot[p] >= stop) { out[p] = true; continue; }
      const k = hands[p].pop(), x = draw(), y = useY(k) ? draw() : 0; tot[p] += val(k, x, y); disc.push(x); if (useY(k)) disc.push(y);
      if (tot[p] > TARGET) out[p] = true;
    }
    const ok = tot.filter(t => t <= TARGET); bust += 4 - ok.length; sum += ok.reduce((a, b) => a + b, 0); n += 4;
    if (!ok.length) none++; else if (ok.filter(t => t === Math.max(...ok)).length > 1) tie++;
  }
  return { bust: bust / n, none: none / rounds, tie: tie / rounds, avg: sum / n };
}
const HANDS = []; for (let a = 0; a < CARDS.length; a++) for (let b = a + 1; b < CARDS.length; b++) for (let c = b + 1; c < CARDS.length; c++) HANDS.push([CARDS[a], CARDS[b], CARDS[c]]);
const BESTV = HANDS.map(bestValue), BESTAVG = BESTV.reduce((a, b) => a + b, 0) / BESTV.length;
const PT = [13, 17, 21].map(s => [s, playtest(20000, s)]);

/* ---------- 図・部品 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2mm">${body}</div>`;
const red = x => x < 0;
const xcard = (x, w) => L.card(Math.abs(x) === 1 ? 'A' : String(Math.abs(x)), red(x) ? 'h' : 's', w);
const Mn = n => (n < 0 ? `−${-n}` : `${n}`);
const ecard = (k, w, h, size) => L.svg(w, h, L.rect(0.4, 0.4, w - 0.8, h - 0.8, 'rx="2.5" stroke-width="0.6" fill="#fff"') + L.text(w / 2, h * 0.47, str(k), size, 'font-weight="bold" font-style="italic"') + L.text(w / 2, h - 4.5, useY(k) ? 'x と y（2枚めくる）' : 'x（1枚めくる）', 2.7) + L.text(5, 5, k.id, 2.8));
const frac = (a, b) => `<span style="display:inline-block;vertical-align:middle;text-align:center;line-height:1.15;font-size:0.92em"><span style="display:block;border-bottom:0.25mm solid #000;padding:0 0.8mm">${a}</span><span style="display:block">${b}</span></span>`;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const red2 = (a, b) => (gcd(a, b) > 1 ? `${frac(a, b)}＝${frac(a / gcd(a, b), b / gcd(a, b))}` : frac(a, b));

/* ---------- 生徒用 ---------- */
const tabTable = `<table class="t"><tr><th style="width:36mm">式 ＼ x の値</th>${TABX.map(x => `<th>${Mn(x)}（${x < 0 ? '赤' : '黒'}${Math.abs(x)}）</th>`).join('')}</tr>${TAB.map(k => `<tr style="height:8mm"><th>${E(k)}</th>${TABX.map(() => '<td></td>').join('')}</tr>`).join('')}</table>`;
const hitHead = [1, 2, 3].map(i => `<th colspan="3">ヒット${i}回め</th>`).join('');
const hitSub = [1, 2, 3].map(() => `<th style="width:21mm">式</th><th style="width:13mm"><i>x</i>（<i>y</i>）</th><th style="width:10mm">値</th>`).join('');
const gameTable = `<table class="t"><tr><th rowspan="2" style="width:18mm">回戦</th>${hitHead}<th rowspan="2" style="width:15mm">合計</th><th rowspan="2" style="width:9mm">点</th></tr><tr>${hitSub}</tr>${['1 黒だけ', '2 黒だけ', '3', '4', '5'].map(l => `<tr style="height:10.5mm"><td>${l}</td>${'<td></td>'.repeat(11)}</tr>`).join('')}</table>`;
const s1 = `
<div class="rule"><h3>ルール　3〜4人・トランプの A〜${MAXN} の 28枚（x の山）と，3ページ目の式カード ${CARDS.length}枚</h3>
<div class="row"><div class="col" style="gap:0.5mm">
<p>● A＝1。<b>黒（♠♣）は＋の数，赤（♥♦）は−の数</b>。これが x の値。</p>
<p>● 式カードを混ぜて 1人 ${HAND}枚ずつ配る（自分だけ見る）。じゃんけんで勝った人から時計回りに，1回に 1つ「ヒット」か「ストップ」。</p>
<p>● <b>ヒット</b>：手札の式カードを <b>1枚（か 2枚まとめて＝合体）</b>出し，<b>そのあとで</b>山の上をめくる。x に代入した値を，自分の合計に足す（合体は，同じ x（と y）を両方の式に代入して，2つの値を足す）。<b><i>y</i> がある式は 2枚めくる</b>（1枚めが <i>x</i>，2枚めが <i>y</i>）。</p>
<p>● 合計が <b>${TARGET + 1}以上はバースト</b>（その回は負け）。</p>
<p>● <b>ストップ</b>するか式を使い切ったら，その回は終わり（最初の 1回は必ずヒット）。</p>
<p>● 全員が終わったら，<b>${TARGET}以下でいちばん ${TARGET} に近い人</b>に 1点（同点ならその人たち全員に 1点）。全員バーストはだれも点なし。</p>
<p>● 1回戦ごとに式カードを集めて配り直す。山がなくなったら捨て札を切る。5回戦で点の多い人の勝ち（同点は引き分け）。</p>
</div><div style="width:52mm" class="center"><p class="small">例：いまの合計 ${EXT}</p><div style="display:flex;gap:2mm;justify-content:center;align-items:center">${ecard(EXK, 30, 24, 7)}${xcard(EXX, 13)}</div>
<p style="line-height:1.6">x＝${Mn(EXX)} だから<br>2×(${Mn(EXX)})＋5＝<b>${Mn(val(EXK, EXX))}</b><br>合計は ${EXT}＋(${Mn(val(EXK, EXX))})＝<b>${EXT + val(EXK, EXX)}</b></p></div></div></div>
<h2>ミッション①　ウォーミングアップ：代入して値を求めよう</h2>
${tabTable}
<h2>ミッション②　ブラックジャック 5回戦！（1・2回戦は黒だけ，3回戦からは黒と赤）</h2>
${gameTable}
<p><b>気づいたこと</b>：赤のカードが入ると，「10−<i>x</i>」のような式の値は（　大きく・小さく　）なることがある。なぜ？（　　　　　　　　　　　　　　　　　）</p>`;

const s2 = `
<h2>ミッション③　セーフを見ぬけ！（いまの合計は ${SAFE_T}。x の山は 28枚がそろっている）</h2>
<p>バーストしない（合計が ${TARGET}以下になる）x の値を，−${MAXN}〜${MAXN}（0 はない）から全部見つけよう。</p>
<table class="t"><tr><th style="width:24mm">出す式</th><th>セーフになる x の値</th><th style="width:36mm">不等号で表す（できる人）</th><th style="width:30mm">セーフの確率</th></tr>
${SAFE.map(k => `<tr style="height:11mm"><th>${E(k)}</th><td></td><td></td><td></td></tr>`).join('')}</table>
<p>いちばん安全な式は（　　　　　　）。</p>
<h2>ミッション④　「合体」を使いこなす</h2>
<p><b>(1)</b> 合体すると，<b>x がどんな数でも値が同じ</b>になる組があります。式を足して確かめよう。</p>
<p style="line-height:2.3">(${E(byStr('x＋11'))})＋(${E(byStr('10−x'))})＝（　　　　）　　　(${E(byStr('2x＋8'))})＋(${E(byStr('9−2x'))})＝（　　　　）</p>
<p><b>(2)</b> いまの合計が ${NOW}。<b>かならず ${TARGET}になる</b>合体を，式カード ${CARDS.length}枚の中からさがそう。<br>　　　（　　　　　）と（　　　　　），ほかにも：（　　　　　）と（　　　　　）</p>
<p><b>(3)</b> (${E(YP[0])})＋(${E(YP[1])}) をまとめると？（　　　　　　）。値が決まらないのは，どの文字が残るから？（　　）</p>
<p><b>(4)</b> 合計 0 から出しても<b>かならずバースト</b>する合体を 1組見つけよう。（　　　　　）と（　　　　　）</p>
<p><b>(5)</b> 値が <i>x</i> に関係なく決まる組は，式の<b>どこ</b>を見れば分かる？（　　　　　　　　　　　　　　　　　）</p>
<h2>ミッション⑤　勝つための作戦</h2>
<p><b>(1)</b> 式カードを出す順番は？「先に出す式」と「あとに取っておく式」を，理由をつけて書こう。</p>
${wr(22)}
<p><b>(2)</b> 自分だけの「必勝の式カード」を 1枚作ろう（班で 2枚まで 3ページ目の空白カードに書いて使ってよい。まとめても x が残る式にする）。なぜ強いの？</p>
${wr(17)}
<p>ふり返り（ひとこと）：</p>${wr(9)}`;

const s3 = `
<p class="small">班で 1枚。点線にそって切り取る。裏が透けないように，切ったら裏向きに混ぜて使う。空白の 2枚は，ミッション⑤で作る「必勝の式カード」用。</p>
<div style="display:grid;grid-template-columns:repeat(3,61mm);gap:0;justify-content:center">
${CARDS.map(k => `<div style="border:0.3mm dashed #777;padding:2mm">${ecard(k, 56, 36, k.b ? 9 : 10.5)}</div>`).join('')}
${[1, 2].map(() => `<div style="border:0.3mm dashed #777;padding:2mm">${L.svg(56, 36, L.rect(0.4, 0.4, 55.2, 35.2, 'rx="2.5" stroke-width="0.6"') + L.text(28, 31.5, '自分で作る式（まとめても x が残る式）', 2.7))}</div>`).join('')}
</div>`;

/* ---------- 先生用 ---------- */
const tabAns = `<table class="t"><tr><th style="width:36mm">式 ＼ x</th>${TABX.map(x => `<th>${Mn(x)}</th>`).join('')}</tr>${TAB.map(k => `<tr><th>${E(k)}</th>${TABX.map(x => `<td>${Mn(val(k, x))}</td>`).join('')}</tr>`).join('')}</table>`;
const rangeText = (k, xs) => (k.sq ? `${Mn(Math.min(...xs))}≦x≦${Mn(Math.max(...xs))}` : k.a > 0 ? `x≦${Mn(Math.max(...xs))}` : `x≧${Mn(Math.min(...xs))}`);
const t1 = `
<div class="box"><b>ねらい</b>　文字に数を代入して式の値を求める（中1，負の数をふくむ）。「どの x ならセーフか」を調べて大小の関係をつかむ。同じ文字の式を足すと，まとめられる（中2 式の計算）。係数が打ち消し合うと，x に関係なく値が決まることを見つける。<br><b>準備</b>　トランプ 班に 1組（A〜${MAXN} の 28枚を先に分ける），式カード（3ページ目を班に 1枚。はさみ），鉛筆。3ページ目は厚めの紙だと扱いやすい。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜6分</td><td class="l">カードを分けて切る。ルール説明。例を黒板でやる（赤はマイナス，かっこをつけて代入）。</td></tr>
<tr><td>6〜11分</td><td class="l">ミッション①。全員で答え合わせ。まちがいが多い所（−x，x²）を確認。</td></tr>
<tr><td>11〜27分</td><td class="l">ミッション②（5回戦）。1・2回戦は赤を抜いた 14枚。班の中で値を声に出して確かめ合う。</td></tr>
<tr><td>27〜36分</td><td class="l">ミッション③。表を手分けしてから班で合わせる。「安全」を確率で言わせる。</td></tr>
<tr><td>36〜43分</td><td class="l">ミッション④。合体で x が消える組を全体で発表。</td></tr>
<tr><td>43〜48分</td><td class="l">ミッション⑤。作った式カードを 1回戦だけ使ってもよい。</td></tr>
<tr><td>48〜50分</td><td class="l">ふり返り。合体で ${TARGET} を出した人がいれば拍手。</td></tr></table>
<h2>答え</h2>
<p><b>①</b></p>${tabAns}
<p class="small">x² は，x が負のときも正の数になる：(${Mn(-3)})²＝9。10−x は，x＝${Mn(-2)} のとき 10−(${Mn(-2)})＝12。</p>
<p><b>②の気づき</b>　大きくなることがある。10−x の x が負の数だと，引くことが足すことになる（例：10−(−3)＝13）。</p>
<p><b>③</b>　（合計 ${SAFE_T} なので，式の値が ${TARGET - SAFE_T} 以下ならセーフ）</p>
<table class="t"><tr><th style="width:24mm">式</th><th>セーフの x</th><th>不等号</th><th style="width:36mm">確率</th></tr>${SAFE.map(k => { const xs = safeX(k, SAFE_T); return `<tr><th>${E(k)}</th><td>${xs.map(Mn).join('，')}</td><td>${it(rangeText(k, xs))}</td><td>${red2(safeCount(k, SAFE_T), XS.length)}</td></tr>`; }).join('')}</table>
<p>いちばん安全なのは <b>${E(SAFE.reduce((a, b) => (safeCount(b, SAFE_T) > safeCount(a, SAFE_T) ? b : a)))}</b>。</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<p><b>④ (1)</b>　(${E(byStr('x＋11'))})＋(${E(byStr('10−x'))})＝<b>${val(byStr('x＋11'), 0) + val(byStr('10−x'), 0)}</b>，(${E(byStr('2x＋8'))})＋(${E(byStr('9−2x'))})＝<b>${val(byStr('2x＋8'), 0) + val(byStr('9−2x'), 0)}</b><br>
<b>(2)</b>　合体で ${TARGET - NOW} になる組：${FILL.map(([a, b]) => `<b>(${E(a)})と(${E(b)})</b>`).join('，')}<br>
<b>(3)</b>　(${E(YP[0])})＋(${E(YP[1])})＝<b>2<i>y</i>＋${YP[0].c + YP[1].c}</b>。<i>x</i> は消えるが <i>y</i> が残るので，<i>y</i> しだいで値が変わる。<br>
<b>(4)</b>　${OVER.map(([a, b, v]) => `(${E(a)})と(${E(b)}) → かならず ${v}`).join('，')}<br>
<b>(5)</b>　<i>x</i> の係数。たすと 0 になる（符号が反対で同じ大きさの）組は，<i>x</i> が消えて数だけが残る。</p>
<p class="small">x に関係なく同じになる組は全部で ${CONST.length}組：${CONST.map(([a, b, s]) => `(${E(a)})と(${E(b)})→${s}`).join('，')}。合計 0 から出すと ${JACK.map(([a, b]) => `(${E(a)})と(${E(b)})`).join('，')} はかならず ${TARGET}（最強の手），${OVER.map(([a, b]) => `(${E(a)})と(${E(b)})`).join('，')} はかならずバースト。</p>
<p><b>⑤ (1)</b>　例：値が大きくなりやすい式は，合計が小さい始めのうちに出す。x² は大きい数が出ると 49 になるので，合計が小さいうちに出すか，ずっと出さない。値が決まる合体は，最後の「ぴったりねらい」に使える。<br><b>(2)</b>　正解は 1つではない。「x＝何でも ${TARGET}に近い」「x が負でも安全」などの理由が言えればよい。班で 1回使って確かめさせる。x−x＋${TARGET} のように，まとめると x が消える式は使わない約束（気づいた生徒はほめる）。</p>
<h2>ゲームのようす（コンピュータで確かめた値）</h2>
<table class="t"><tr><th>打ち方（4人で 2万回戦）</th><th>1人の平均の合計<br>（バーストは 0）</th><th>バーストの割合</th><th>全員バースト</th></tr>
${PT.map(([s, r]) => `<tr><td class="l">${s >= TARGET ? '式を使い切るまで必ずヒット' : `合計が ${s}以上になったらストップ`}</td><td>${r.avg.toFixed(1)}</td><td>${(r.bust * 100).toFixed(0)}%</td><td>${(r.none * 100).toFixed(1)}%</td></tr>`).join('')}</table>
<p class="small">上の表は，合体を使わない簡単な打ち方での値。合体もふくめて，いちばん得な打ち方をすると，1人の平均は約 ${BESTAVG.toFixed(1)}（全 ${HANDS.length}通りの手札で計算）。x の山は使った札をもどして切ると考えた近似値。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>赤の x をそのまま正の数で代入 → 「赤は−。かっこをつけて代入しよう：2×(−3)＋5」。</li>
<li>10−x で 10−(−3)＝7 とする → 「引くのが負の数のときは，足し算になる」。</li>
<li>x² で (−4)²＝−16 → 「(−4)×(−4)。同じ数を2回かける」。</li>
<li>合体を「式どうしを足してから代入」できない → 「同じ x だから，まとめて 1つの式にできる。(x＋6)＋(10−x) をやってみよう」。</li>
<li>計算が合わないとき → 班で 2人が別々に計算して確かめる。</li>
</ul>
<h2>盛り上げ方</h2>
<ul><li>めくる前に全員で「セーフ！」「バースト！」を予想させる。式を言ってから，せーのでめくる。</li><li>合計 ${TARGET} ぴったりを出した人は「ブラックジャック！」と言えたら 1点追加してもよい。</li><li>最後の回戦は「先生対クラス」：黒板に式を 3枚はり，クラスの多数決でヒットかストップを決める。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(XS.length === 28 && XS.filter(x => x < 0).length === 14, 'x の山');
  assert(CARDS.length === 16, '式カードの枚数');
  assert(new Set(CARDS.map(k => str(k))).size === CARDS.length, '式の重複');
  for (const k of CARDS) {                     // 表示した式と計算が合うか
    const code = str(k).replace(/²/g, '**2').replace(/−/g, '-').replace(/＋/g, '+').replace(/(\d)([xy])/g, '$1*$2').replace(/^-x\*\*2/, '-(x**2)');
    const fn = new Function('x', 'y', `return ${code};`);
    for (const x of [-7, -2, 3, 5]) for (const y of [-4, 1, 6]) assert(fn(x, y) === val(k, x, y), '式の表示 ' + str(k));
  }
  assert(val(EXK, EXX) === -1 && EXT + val(EXK, EXX) === 7, '例');
  assert(val(byStr('10−x'), -3) === 13 && val(byStr('x²'), -3) === 9, '気づき');
  assert(JSON.stringify(safeX(SAFE[0], SAFE_T)) === JSON.stringify([-7, -6, -5, -4, -3, -2, -1, 1]), '③ 2x+5');
  assert(JSON.stringify(safeX(SAFE[1], SAFE_T)) === JSON.stringify([3, 4, 5, 6, 7]), '③ 10−x');
  assert(JSON.stringify(safeX(SAFE[2], SAFE_T)) === JSON.stringify([-2, -1, 1, 2]), '③ x²');
  assert(safeCount(SAFE[0], SAFE_T) === 16 && safeCount(SAFE[1], SAFE_T) === 10 && safeCount(SAFE[2], SAFE_T) === 8, '③の確率');
  assert(JACK.length === 1 && OVER.length === 1, '21の合体');
  for (const a of CARDS) for (const b of CARDS) if (a.id < b.id && (useY(a) || useY(b))) assert(new Set(xsSet.flatMap(x => xsSet.map(y => val(a, x, y) + val(b, x, y)))).size > 1, 'y をふくむ組に一定のものはない');
  assert(FILL.length === 2, '④(2) の答えは2組');
  assert(YP[0].a + YP[1].a === 0 && YP[0].b + YP[1].b === 2, '④(3)');
  for (const [s, r] of PT) assert(r.none < 0.35 && r.bust < 0.7 && r.avg > 3, 'ゲームが成り立たない ' + s);
  assert(BESTV.every(v => v >= 0 && v <= TARGET) && BESTAVG > 10, '作戦の価値');
  assert(PT[0][1].bust < PT[2][1].bust, '考えて止まるほうがバーストが少ない');
}

module.exports = {
  id: 'trump4', no: 12, title: '文字式ブラックジャック', kind: 'トランプ', grade: '中1〜中2', prep: 'トランプ・式カード・鉛筆',
  lead: '式を選んでから x をめくる。21 にいちばん近いのはだれ？',
  student: [page(s1), page(s2), page(s3)], teacher: [page(t1), page(t2)], verify,
};
