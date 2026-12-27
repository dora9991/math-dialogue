/* 確率 no.22：3枚のカードと司会者（中2 確率） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ---------- */
const PLACE = ['ア', 'イ', 'ウ'];
const EACH = 10;                                 // 1人が 1つの作戦で挑戦する回数
const PAIRS = 18;                                // 学級のペアの数（先生用の見積もり用）
const VARIANTS = [[3, 1], [4, 2], [10, 8], [100, 98], [4, 1]];   // ［枚数，司会者がめくる はずれの枚数］
const DEMO = 13;                                 // 全体で見せる実演の枚数（1つのマークの A〜K）

/* ---------- 確率（全部の場合を分数のまま数える） ---------- */
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const red = ([a, b]) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
const add = ([a, b], [c, d]) => red([a * d + c * b, b * d]);
const frac = ([a, b]) => `<span style="display:inline-block;vertical-align:middle;text-align:center;line-height:1.15;font-size:0.92em"><span style="display:block;border-bottom:0.25mm solid #000;padding:0 0.8mm">${a}</span><span style="display:block">${b}</span></span>`;
/* n枚（当たり1枚），司会者が中を知っていて，えらばれていない はずれを k枚めくる。
   かえる人は，残った「えらんでいない伏せた札」から1枚をでたらめに選ぶ。全部の場合をたどる。 */
function exact(n, k) {
  const combos = (arr, m) => (m === 0 ? [[]] : arr.length < m ? [] : [...combos(arr.slice(1), m - 1).map(c => [arr[0], ...c]), ...combos(arr.slice(1), m)]);
  let stay = [0, 1], sw = [0, 1];
  const all = [...Array(n).keys()];
  if (n > 13) return { stay: red([1, n]), sw: red([n - 1, n * (n - 1 - k)]) };       // 大きい n は式で（小さい n で式を確かめる）
  for (const prize of all) for (const pick of all) {
    const opens = combos(all.filter(i => i !== pick && i !== prize), k);
    for (const o of opens) {
      const rest = all.filter(i => i !== pick && !o.includes(i)), p = [1, n * n * opens.length];
      if (prize === pick) stay = add(stay, p);
      for (const t of rest) if (t === prize) sw = add(sw, [p[0], p[1] * rest.length]);
    }
  }
  return { stay, sw };
}
/* 何も知らない司会者：残り2枚から でたらめに1枚。当たりが出たら やり直し（その場合をのぞく） */
function ignorant() {
  let valid = 0, stay = 0, sw = 0; const rows = [];
  for (let prize = 0; prize < 3; prize++) {
    const pick = 0, row = [];
    for (const open of [1, 2]) {
      if (open === prize) { row.push('redo'); continue; }
      valid++; const other = 3 - open;
      if (prize === pick) stay++; if (prize === other) sw++;
      row.push(prize === pick ? 'stay' : 'sw');
    }
    rows.push(row);
  }
  return { valid, stay, sw, rows };
}
/* 二項分布（20回のとき，かえる が そのまま を上回らない確率） */
const binom = (n, p) => { const d = [1]; for (let i = 0; i < n; i++) { d.push(0); for (let j = i + 1; j >= 0; j--) d[j] = d[j] * (1 - p) + (j ? d[j - 1] * p : 0); } return d; };
function reverse(n) {
  const a = binom(n, 1 / 3), b = binom(n, 2 / 3); let r = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) r += a[i] * b[j];
  return r;
}
const V = VARIANTS.map(([n, k]) => ({ n, k, ...exact(n, k) }));
const IG = ignorant();
const REV_PAIR = reverse(2 * EACH), REV_CLASS = reverse(2 * EACH * PAIRS);
/* 3×3 の表：当たりの場所 × 最初に選ぶ場所 */
const stayWin = (prize, pick) => prize === pick;
const swWin = (prize, pick) => prize !== pick;

/* ---------- 図 ---------- */
function back(x, y, w) {
  const h = w * 1.4; let g = L.rect(x, y, w, h, `rx="${w * 0.1}" fill="#fff"`);
  for (let t = -h; t < w; t += 2) { const x1 = Math.max(0.8, t), x2 = Math.min(w - 0.8, t + h - 1.6); if (x2 > x1) g += L.line(x + x1, y + 0.8 + (x1 - t), x + x2, y + 0.8 + (x2 - t), 'stroke="#999" stroke-width="0.25"'); }
  return g;
}
const face = (x, y, w, rank, suit) => { const h = w * 1.4, [m, c] = L.SUIT[suit]; return L.rect(x, y, w, h, `rx="${w * 0.1}" fill="#fff" stroke-width="0.5"`) + L.text(x + w / 2, y + h * 0.3, rank, w * 0.45, `fill="${c}" font-weight="bold"`) + L.text(x + w / 2, y + h * 0.7, m, w * 0.55, `fill="${c}"`); };
/* 3枚の場面。open: めくった位置，pick: えらんだ位置 */
function scene({ open = -1, pick = -1, both = false }) {
  const w = 11, gap = 2.5, W = 3 * w + 2 * gap + 2, H = w * 1.4 + 12;
  let g = '';
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * (w + gap);
    g += L.text(x + w / 2, 2.5, PLACE[i], 3.5, 'font-weight="bold"');
    g += i === open ? face(x, 5, w, '2', 's') : back(x, 5, w);
    if (i === pick) g += L.text(x + w / 2, 5 + w * 1.4 + 3.6, '▲えらぶ', 2.9, 'font-weight="bold"');
    if (both && i !== pick && i !== open) g += L.text(x + w / 2, 5 + w * 1.4 + 3.6, 'かえる？', 2.9);
  }
  return L.svg(W, H, g);
}
const aceRow = () => L.svg(40, 17, face(1, 1, 11, 'A', 'h') + face(14.5, 1, 11, '2', 's') + face(28, 1, 11, '2', 'c'));

/* ---------- 生徒用 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2.2mm">${body}</div>`;
const step = (n, t, fig) => `<div class="center" style="flex:1"><p style="line-height:1.5"><b>${n}</b> ${t}</p>${fig}</div>`;
const cells = Array.from({ length: EACH }, (_, i) => `<th>${i + 1}</th>`).join('');
const expRow = label => `<tr style="height:7.2mm"><th style="text-align:left">${label}</th>${'<td></td>'.repeat(EACH)}<td style="border-left:0.7mm solid #000"></td></tr>`;
const expTable = `<table class="t"><tr><th style="width:44mm">○＝当たり　×＝はずれ</th>${cells}<th style="width:18mm;border-left:0.7mm solid #000">当たり</th></tr>
${expRow('Aさん挑戦　そのまま')}${expRow('Aさん挑戦　かえる')}${expRow('Bさん挑戦　そのまま')}${expRow('Bさん挑戦　かえる')}</table>`;
/* 割合の棒グラフ（自分でかく） */
function chart() {
  const W = 92, H = 50, x0 = 11, y0 = 40, hh = 36; let g = '';
  for (let p = 0; p <= 100; p += 10) { const y = y0 - hh * p / 100; g += L.line(x0, y, W - 2, y, `stroke="${p % 50 === 0 ? '#555' : '#ccc'}" stroke-width="${p % 50 === 0 ? 0.3 : 0.2}"`) + (p % 20 === 0 ? L.text(x0 - 1.5, y, p + '%', 2.7, 'text-anchor="end"') : ''); }
  ['そのまま', 'かえる', 'そのまま', 'かえる'].forEach((s, i) => { const x = x0 + 10 + i * 19 + (i > 1 ? 4 : 0); g += L.text(x, y0 + 3, s, 3); });
  g += L.text(x0 + 19.5, y0 + 7.5, 'ペア', 3.2, 'font-weight="bold"') + L.text(x0 + 61.5, y0 + 7.5, 'クラス全体', 3.2, 'font-weight="bold"');
  g += L.line(x0 + 40, y0 - hh, x0 + 40, y0 + 9, 'stroke-dasharray="1.2 1"');
  return L.svg(W, H, g);
}
const F = (n = 4) => `（${'　'.repeat(n)}）`;

const s1 = `
<div class="rule"><h3>ルール　ペアで「司会者」と「挑戦者」。当たりは3枚のうち1枚だけ</h3>
<div class="row" style="align-items:center;margin-bottom:1mm"><p style="flex:1">カードは <b>A（当たり）1枚</b>と <b>はずれの札2枚</b>（右は例）。司会者はまぜて，<b>自分だけ中を見て</b>，裏向きにア・イ・ウに置く。</p>${aceRow()}</div>
<div class="row" style="gap:1mm">
${step('①', '挑戦者が1枚えらぶ', scene({ pick: 0 }))}
${step('②', '司会者が<b>はずれを1枚</b>めくる', scene({ pick: 0, open: 2 }))}
${step('③', '<b>そのまま</b>？ <b>かえる</b>？ 決める', scene({ pick: 0, open: 2, both: true }))}
</div>
<p class="small">司会者は，えらばれなかった2枚から<b>必ず</b>はずれを1枚めくる（両方はずれなら，どちらでもよい）。最後にえらんだ札が当たりなら勝ち。</p></div>
<h2>ミッション①　実験の前に予想！（まだ相談しない）</h2>
<p>当たりやすいのはどれ？ ○をつけよう。　　<b>そのまま</b>　・　<b>かえる</b>　・　<b>どちらも同じ</b></p>
<p>理由：</p>${wr(10)}
<p>クラスの予想　そのまま（　　）人　　かえる（　　）人　　どちらも同じ（　　）人</p>
<h2>ミッション②　実験！　1人${EACH}回ずつ，「そのまま」と「かえる」をためす</h2>
<p>Aさんが挑戦：「そのまま」${EACH}回→「かえる」${EACH}回。次に交代。作戦は変えない。</p>
${expTable}
<p>ペアの合計　そのまま：当たり${F(3)}回／${2 * EACH}回　　かえる：当たり${F(3)}回／${2 * EACH}回</p>
<h2>ミッション③　データを合体！　回数がふえると何が見える？</h2>
<div class="row"><div class="col" style="gap:2.5mm">
<p>クラス全体の合計を黒板で集めよう。</p>
<p><b>そのまま</b><br>${F(4)}回／${F(4)}回<br>割合　約${F(3)}％</p>
<p><b>かえる</b><br>${F(4)}回／${F(4)}回<br>割合　約${F(3)}％</p>
<p>右のグラフに4本の棒をかこう。</p></div><div>${chart()}</div></div>`;

const caseTable = title => `<table class="t" style="width:80mm"><tr><th rowspan="2" style="width:24mm">${title}</th><th colspan="3">最初にえらぶ場所</th></tr><tr>${PLACE.map(p => `<th>${p}</th>`).join('')}</tr>${PLACE.map(p => `<tr style="height:7.5mm"><th>当たりは${p}</th><td></td><td></td><td></td></tr>`).join('')}</table>`;
const varRow = (a, b) => `<tr style="height:7mm"><td>${a}</td><td>${b}</td><td></td><td></td></tr>`;
const varTable = `<table class="t"><tr><th style="width:30mm">カードの枚数</th><th>司会者がめくる はずれ</th><th style="width:38mm">そのまま の確率</th><th style="width:38mm">かえる の確率</th></tr>
${varRow('3枚', '1枚')}${varRow('4枚', '2枚')}${varRow('10枚', '8枚')}${varRow('100枚', '98枚')}${varRow('<b>★</b> 4枚', '1枚だけ（残り2枚のどちらかにかえる）')}</table>`;
const igTable = `<table class="t" style="width:104mm"><tr><th style="width:40mm">挑戦者はアをえらぶ</th><th>イをめくった</th><th>ウをめくった</th></tr>${PLACE.map(p => `<tr style="height:7mm"><th>当たりは${p}</th><td></td><td></td></tr>`).join('')}</table>`;
const s2 = `
<h2>ミッション④　なぜ？　起こりうる場合を全部調べる</h2>
<p>当たりの場所×最初にえらぶ場所＝<b>9通り</b>（どれも同じ起こりやすさ）。勝つマスに○，負けるマスに×。</p>
<div class="row" style="justify-content:space-between">${caseTable('そのまま')}${caseTable('かえる')}</div>
<p>当たる確率は　そのまま ${F(4)}　　かえる ${F(4)}</p>
<p>かえると勝つのは，最初の1枚が <b>当たり・はずれ</b>（○をつける）のとき。その確率は ${F(4)}</p>
<p><b>説明</b>　「残りは2枚だから，どちらも2分の1」と言う友だちに，何と言う？</p>${wr(14)}
<h2>ミッション⑤　カードをふやすと？（司会者は，はずれだけをめくる）</h2>
${varTable}
<p>★★ <b>n枚</b>で，はずれを(n－2)枚めくるとき，「かえる」の確率を式で ${F(5)}</p>
<h2>ミッション⑥　★★★ 何も知らない司会者だったら？</h2>
<p>司会者も当たりを知らず，残り2枚から<b>でたらめに</b>1枚めくる。<b>当たりが出たら，その回はやり直し</b>。</p>
<div class="row"><div>${igTable}</div><div class="col small"><p>表のマスに<br>「そのままの勝ち」<br>「かえるの勝ち」<br>「やり直し」<br>を書こう。</p></div></div>
<p>やり直しをのぞくと，そのまま ${F(3)}　かえる ${F(3)}。　司会者が「知っている」と何がちがう？</p>${wr(10)}
<p class="box"><b>仕上げ 心理戦</b>（交代しながら<b>1人5回ずつ</b>挑戦）　挑戦者は自由にえらぶ。司会者は「本当にかえるの？」とゆさぶってOK。当たりが多い人の勝ち（同じなら引き分け）。わたし（　　）回　相手（　　）回</p>
<p>ふり返り（ひとこと）：</p>${wr(8)}`;

/* ---------- 先生用 ---------- */
const ansCase = (title, f) => `<table class="t" style="width:74mm"><tr><th rowspan="2" style="width:22mm">${title}</th><th colspan="3">最初にえらぶ場所</th></tr><tr>${PLACE.map(p => `<th>${p}</th>`).join('')}</tr>${PLACE.map((p, i) => `<tr><th>当たりは${p}</th>${PLACE.map((_, j) => `<td>${f(i, j) ? '○' : '×'}</td>`).join('')}</tr>`).join('')}</table>`;
const IGNAME = { redo: 'やり直し', stay: 'そのままの勝ち', sw: 'かえるの勝ち' };
const t1 = `
<div class="box"><b>ねらい</b>　直感（どちらも2分の1）を<b>実験</b>でゆさぶり，相対度数が回数とともに安定することを見たうえで，<b>全部の場合を表で数えて</b>確率を説明する。司会者が「知っていて，必ずはずれをめくる」という条件が確率を決めることまで考える。「モンティ・ホール問題」として知られる話題。<br><b>準備</b>　トランプ：ペアに A 1枚（当たり）と，A以外の札2枚（はずれ）。1組で4ペア分とれる。実演用に1つのマークの A〜K（${DEMO}枚）。黒板に集計表。<br><b>トランプが足りないとき</b>は，同じ形の厚めの紙3枚に○・×・×と書き，裏返して使う（裏がすけないこと）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:20mm">時間</th><th>すること</th><th style="width:66mm">先生の声</th></tr>
<tr><td>0〜5分</td><td class="l">ルール説明。前で1回だけ実演（①〜③）。</td><td class="l">「司会者は中を知っている。はずれを必ず見せる」</td></tr>
<tr><td>5〜9分</td><td class="l">①予想。挙手で人数を黒板へ。</td><td class="l">「まだ正解は言いません」</td></tr>
<tr><td>9〜21分</td><td class="l">②実験（1回15秒くらい。40回で約10分）。</td><td class="l">「作戦は途中で変えないよ」</td></tr>
<tr><td>21〜27分</td><td class="l">③ペアごとに合計を発表→黒板で全体の合計。グラフ。</td><td class="l">「少ない回数のペアと，クラス全体で何がちがう？」</td></tr>
<tr><td>27〜36分</td><td class="l">④表で調べる。説明を班で考える。</td><td class="l">「かえると勝つのは，最初がどんなとき？」</td></tr>
<tr><td>36〜44分</td><td class="l">⑤カードをふやす（${DEMO}枚の実演）。⑥は早い班。</td><td class="l">「100枚なら，あなたはかえる？」</td></tr>
<tr><td>44〜50分</td><td class="l">仕上げの心理戦・ふり返り。</td><td class="l">「理由が分かった人は，ゆさぶられない」</td></tr></table>
<h2>答え</h2>
<p><b>①</b> 正解は<b>かえる</b>（予想では「同じ」が多くなりやすい）。</p>
<p><b>②③</b>　そのままは約33％，かえるは約67％に近づく。1ペア（各${2 * EACH}回）だと，かえるがそのままを<b>上回らない</b>ことも約 ${(REV_PAIR * 100).toFixed(1)}％の確率で起こる。${PAIRS}ペア分（各${2 * EACH * PAIRS}回）を合わせれば，逆転はまず起こらない（${REV_CLASS < 1e-9 ? '10億分の1より小さい' : REV_CLASS}）。逆の結果が出たペアがいたら「回数が少ないとゆれる」ことのよい材料。</p>
<p><b>④</b></p><div class="row" style="justify-content:space-between">${ansCase('そのまま', stayWin)}<div style="width:8mm"></div>${ansCase('かえる', swWin)}</div>
<p>そのまま ${frac([3, 9])}＝${frac(V[0].stay)}，かえる ${frac([6, 9])}＝${frac(V[0].sw)}。かえるが勝つのは最初が<b>はずれ</b>のとき（確率 ${frac(V[0].sw)}）。</p>
<p><b>説明の例</b>　最初の1枚が当たる確率は ${frac(V[0].stay)} のまま変わらない。残りの ${frac(V[0].sw)} は「ほかの2枚のどこかに当たりがある」場合で，司会者がはずれを消してくれるので，その ${frac(V[0].sw)} が残りの1枚に集まる。</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<p><b>⑤</b></p>
<table class="t"><tr><th>枚数</th><th>めくる枚数</th><th>そのまま</th><th>かえる</th></tr>${V.map(v => `<tr><td>${v.n}枚</td><td>${v.k}枚</td><td>${frac(v.stay)}</td><td>${frac(v.sw)}</td></tr>`).join('')}</table>
<p>★★　n枚で(n－2)枚めくるとき，かえる は ${frac(['n－1', 'n'])}。最初が当たる確率が ${frac([1, 'n'])} で，そうでなければ残った1枚が必ず当たりだから。★（4枚で1枚だけ）は，最初がはずれ（${frac([3, 4])}）のとき，残り2枚のどちらかに当たりがあり，その半分を引けるので ${frac([3, 4])}×${frac([1, 2])}＝${frac(V[4].sw)}。これでも ${frac(V[4].stay)} より大きい。</p>
<p><b>⑥</b></p>
<table class="t" style="width:104mm"><tr><th style="width:36mm">挑戦者はア</th><th>イをめくる</th><th>ウをめくる</th></tr>${IG.rows.map((r, i) => `<tr><th>当たりは${PLACE[i]}</th>${r.map(c => `<td>${IGNAME[c]}</td>`).join('')}</tr>`).join('')}</table>
<p>6通りからやり直し2通りをのぞくと${IG.valid}通り。そのまま ${frac([IG.stay, IG.valid])}＝${frac(red([IG.stay, IG.valid]))}，かえる ${frac([IG.sw, IG.valid])}＝${frac(red([IG.sw, IG.valid]))}。<b>知らない司会者なら本当に五分五分</b>。知っている司会者は当たりをよけてめくるので，残った1枚に情報が入る。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>「残り2枚だから2分の1」 → ${DEMO}枚の実演。1人に1枚えらばせ，先生（当たりを知っている）がはずれを${DEMO - 2}枚めくる。「あなたの1枚と，先生が残した1枚，どちらがあやしい？」（かえると ${frac([DEMO - 1, DEMO])}）。</li>
<li>表のマスを「司会者がめくる札」で分けて数が合わなくなる → 「9通りは，当たりと最初の指さしだけで決まる」。</li>
<li>司会者がはずれを見せ忘れる・当たりを見せる → ルールが変わると確率も変わる。その回はやり直し。</li>
<li>「前が当たったから次は…」 → 毎回まぜ直すので，前の回は関係ない。</li></ul>
<h2>盛り上げ方</h2>
<ul>
<li>③は「かえる派」と「そのまま派」の対抗戦にして，黒板の得点が開いていくのを見せる。</li>
<li>仕上げの心理戦は，司会者の「言葉」を工夫させる。ルールは同じなので，理由が分かっている人には通じない。</li>
<li>話のおまけ：「当たりを知っている<b>意地悪な</b>司会者が，挑戦者が当たりをえらんだときだけ，かえる話を持ちかける」なら，かえると必ず負ける。条件を決めることの大切さが分かる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  const same = (p, q) => p[0] * q[1] === q[0] * p[1];
  assert(same(V[0].stay, [1, 3]) && same(V[0].sw, [2, 3]), '3枚');
  assert(same(V[1].stay, [1, 4]) && same(V[1].sw, [3, 4]), '4枚');
  assert(same(V[2].stay, [1, 10]) && same(V[2].sw, [9, 10]), '10枚');
  assert(same(V[3].stay, [1, 100]) && same(V[3].sw, [99, 100]), '100枚');
  assert(same(V[4].stay, [1, 4]) && same(V[4].sw, [3, 8]), '4枚で1枚');
  for (let n = 3; n <= 8; n++) for (let k = 1; k <= n - 2; k++) { const e = exact(n, k); assert(same(e.stay, [1, n]) && same(e.sw, [n - 1, n * (n - 1 - k)]), '式 ' + n + ',' + k); }
  assert(same(exact(DEMO, DEMO - 2).sw, [DEMO - 1, DEMO]), '実演');
  let s = 0, w = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { if (stayWin(i, j)) s++; if (swWin(i, j)) w++; }
  assert(s === 3 && w === 6, '表');
  assert(IG.valid === 4 && IG.stay === 2 && IG.sw === 2, '知らない司会者');
  /* シミュレーション（乱数の種を固定） */
  let seed = 20261226; const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  let a = 0, b = 0, ia = 0, ib = 0, iv = 0; const T = 200000;
  for (let t = 0; t < T; t++) {
    const prize = rnd(3), pick = rnd(3), losers = [0, 1, 2].filter(i => i !== pick && i !== prize), open = losers[rnd(losers.length)], other = 3 - pick - open;
    if (pick === prize) a++; if (other === prize) b++;
    const o2 = [0, 1, 2].filter(i => i !== pick)[rnd(2)];
    if (o2 !== prize) { iv++; if (pick === prize) ia++; if (3 - pick - o2 === prize) ib++; }
  }
  assert(Math.abs(a / T - 1 / 3) < 0.01 && Math.abs(b / T - 2 / 3) < 0.01 && Math.abs(ia / iv - 0.5) < 0.01 && Math.abs(ib / iv - 0.5) < 0.01, 'シミュレーション');
  assert(REV_PAIR > 0 && REV_PAIR < 0.05 && REV_CLASS < 1e-9, '逆転の確率 ' + REV_PAIR + ' ' + REV_CLASS);
}

module.exports = {
  id: 'monty1', no: 22, title: '3枚のカードと司会者', kind: '確率', grade: '中2〜', prep: 'トランプ（ペアに3枚）・鉛筆',
  lead: '当たりは3枚に1枚。かえる？ そのまま？',
  student: [page(s1), page(s2)], teacher: [page(t1), page(t2)], verify,
};
