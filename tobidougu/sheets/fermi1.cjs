/* 見積もり no.23：見積もりグランプリ（フェルミ推定） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ----------
   数はすべて「仮定」か「定義」。仮定は先生用に明示し，授業前に測って差しかえる。
   f は [小さめ，まん中，大きめ] の仮定。めやすの幅 = 小さめをかけたもの〜大きめをかけたもの。 */
const DAY_MIN = 24 * 60, YEAR = 365, SCHOOL_DAYS = 200, COIN_CM = 2, BOTTLE_PER_M3 = 1000 / 0.5;
const EXAMPLE = [['クラスの人数', 35, '人'], ['1人のペンの数', 5, '本'], ['1本の長さ', 15, 'cm']];
const Q = [
  { id: 'coin', unit: 'まい', title: 'この教室の床に，1円玉（直径2cm）をすきまなくならべると，何まい？', hint: '1まいは「たて2cm・よこ2cmの正方形」を使うと考える。右の絵はほぼ実物大。',
    expr: '床の面積（cm²）÷ 4', f: [['教室のたて（m）', [6, 7, 9]], ['教室のよこ（m）', [7, 9, 10]]], fn: ([a, b]) => a * 100 * b * 100 / (COIN_CM * COIN_CM),
    check: '教室のたて・よこを巻き尺か床の板で測る → 面積（cm²）÷4' },
  { id: 'heart', unit: '回', title: 'あなたの心臓は，1年間（365日）で何回打つ？', hint: '脈は15秒はかって4倍すると，1分間の回数。',
    expr: '1分の脈 × 1440分 × 365日', f: [['1分の脈（回）', [60, 80, 100]]], fn: ([a]) => a * DAY_MIN * YEAR,
    check: '授業で測った脈の，クラスのまん中の値を使う' },
  { id: 'book', unit: '字', title: '自分の国語の教科書1冊には，文字がおよそ何字ある？', hint: '全部は数えない。どこを数える？',
    expr: '1ページの字数 × ページ数', f: [['1ページの字数', [400, 550, 700]], ['文章のあるページ数', [200, 250, 300]]], fn: ([a, b]) => a * b,
    check: '【必ず】実物で3ページを数えて平均し，ページ数をかける' },
  { id: 'air', unit: '本', title: 'この教室の中の空気を，500mLのペットボトルに分けると，何本分？', hint: '1m³ の箱には 1000L 入る。',
    expr: 'たて×よこ×高さ（m³）× 2000本', f: [['教室のたて（m）', [6, 7, 9]], ['よこ（m）', [7, 9, 10]], ['高さ（m）', [2.5, 3, 3.5]]], fn: ([a, b, c]) => a * b * c * BOTTLE_PER_M3,
    check: 'たて・よこ・高さを測る（高さはドアの高さとくらべてもよい）' },
  { id: 'shoe', unit: 'm', title: '全校の生徒の上ばきを，全部つま先とかかとをつけて1列にならべると，何m？', hint: '全校の人数は，どうやって見当をつける？',
    expr: '全校の人数 × 2 × 1つの長さ（m）', f: [['全校の生徒数（人）', [300, 300, 300]], ['上ばきの長さ（m）', [0.23, 0.25, 0.27]]], fn: ([n, a]) => n * 2 * a,
    check: '【必ず】全校の生徒数を確かめて差しかえる（表は300人の例）' },
];
const FINAL = { title: 'このクラス全員が，1年間の<b>登下校にかける時間</b>を全部たすと，何時間？', unit: '時間',
  f: [['クラスの人数', [30, 35, 40]], ['片道の平均（分）', [10, 20, 30]]], fn: ([n, m]) => n * m * 2 * SCHOOL_DAYS / 60 };

const prod = (q, i) => q.fn(q.f.map(x => x[1][i]));
const REF = Q.map(q => ({ lo: prod(q, 0), mid: prod(q, 1), hi: prod(q, 2) }));
const FREF = { lo: prod(FINAL, 0), mid: prod(FINAL, 1), hi: prod(FINAL, 2) };
/* 上から2けたの概数（幅は外側に丸める） */
function sig(x, mode = Math.round) { const u = Math.pow(10, Math.floor(Math.log10(x)) - 1); return +(mode(x / u + (mode === Math.round ? 0 : mode === Math.floor ? 1e-9 : -1e-9)) * u).toPrecision(12); }
const jp = v => {
  if (v >= 1e8) return `${+(v / 1e8).toPrecision(2)}億`;
  if (v >= 1e4) { const man = v / 1e4; return `${man >= 100 ? Math.round(man).toLocaleString('en-US') : +man.toPrecision(2)}万`; }
  return `${v >= 1000 ? v.toLocaleString('en-US') : +v.toPrecision(3)}`;
};
const RANGE = REF.map(r => ({ lo: sig(r.lo, Math.floor), hi: sig(r.hi, Math.ceil) }));

/* 採点：答えの点 */
function score(x, lo, hi) {
  if (x >= lo && x <= hi) return 5;
  const r = x > hi ? x / hi : lo / x;
  return r <= 2 ? 3 : r <= 10 ? 1 : 0;
}
/* 採点：幅で勝負（lo〜hi と答える，本当の値 t） */
const WIDTHS = [[1.5, 8], [2, 6], [5, 4], [10, 2], [Infinity, 1]];
function widthScore(lo, hi, t) { if (!(lo > 0) || t < lo || t > hi) return 0; return WIDTHS.find(([w]) => hi / lo <= w)[1]; }
const EXS = { lo: 100000, hi: 200000, xs: [150000, 350000, 1000000, 5000000] };
const exLen = EXAMPLE.reduce((a, [, v]) => a * v, 1);

/* ---------- 図 ---------- */
function tree() {
  const W = 184, H = 29; let g = L.rect(52, 1, 80, 8, 'rx="2" fill="#eee"') + L.text(92, 5, 'ペンを全部1列にならべた長さ', 3.6, 'font-weight="bold"');
  EXAMPLE.forEach(([name, v, u], i) => {
    const x = 28 + i * 64;
    g += L.line(92, 9, x, 14) + L.rect(x - 24, 14, 48, 12, 'rx="2" fill="#fff"') + L.text(x, 17.5, name, 3.3) + L.text(x, 22.5, `${v}${u}`, 4.4, 'font-weight="bold"');
    if (i < 2) g += L.text(x + 32, 20, '×', 6, 'font-weight="bold"');
  });
  return L.svg(W, H, g);
}
function scale() {
  const W = 184, H = 19, xs = [2, 22, 49, 72, 112, 135, 162, 182]; let g = '';
  const lab = ['0点', '1点', '3点', '5点', '3点', '1点', '0点'], fill = ['#fff', '#eee', '#ccc', '#000', '#ccc', '#eee', '#fff'];
  for (let i = 0; i < 7; i++) g += L.rect(xs[i], 5, xs[i + 1] - xs[i], 7, `fill="${fill[i]}"`) + L.text((xs[i] + xs[i + 1]) / 2, 8.5, lab[i], 3.6, `font-weight="bold" fill="${i === 3 ? '#fff' : '#000'}"`);
  g += L.text(92, 2.3, '↓ 先生の「めやすの幅」', 3.2);
  [[22, '下÷10'], [49, '下÷2'], [72, '下'], [112, '上'], [135, '上×2'], [162, '上×10']].forEach(([x, s]) => { g += L.line(x, 12, x, 13.5) + L.text(x, 16.3, s, 3.1); });
  return L.svg(W, H, g);
}
const icon = k => {
  let g = '';
  if (k === 'coin') g = L.circle(11, 11, 10, 'stroke-width="0.5"') + L.circle(11, 11, 8.6, 'stroke="#777" stroke-width="0.25"') + L.text(11, 11, '1', 10, 'font-weight="bold"');
  if (k === 'heart') g = '<path d="M11 19 C2 13 1 7 4.5 4.500 C7.5 2.500 10 4 11 6.500 C12 4 14.500 2.500 17.500 4.500 C21 7 20 13 11 19 Z" fill="#ddd" stroke="#000" stroke-width="0.5"/>' + L.poly([[2, 11], [7, 11], [9, 7], [12, 15], [14, 11], [20, 11]], 'stroke-width="0.6"', false);
  if (k === 'book') g = L.rect(4, 3, 14, 17, 'rx="1" fill="#fff" stroke-width="0.5"') + L.line(6.500, 3, 6.500, 20) + [0, 1, 2, 3].map(i => L.line(15.500 - i * 2.2, 6, 15.500 - i * 2.2, 17, 'stroke="#777" stroke-width="0.5" stroke-dasharray="1 0.6"')).join('');
  if (k === 'air') g = L.rect(9, 1.500, 4, 2.5, 'fill="#000"') + L.poly([[9.500, 4], [12.500, 4], [15.500, 8], [15.500, 20], [6.500, 20], [6.500, 8]], 'stroke-width="0.5"') + L.rect(6.500, 11, 9, 4.5, 'fill="#ddd"');
  if (k === 'shoe') g = L.poly([[2, 9], [7, 9], [10, 12], [16, 13], [20, 15.500], [20, 18], [2, 18]], 'fill="#fff" stroke-width="0.5"') + L.line(2, 15.800, 20, 15.800) + L.line(8, 10.500, 6.500, 13, 'stroke-width="0.6"');
  const s = k === 'coin' ? 22 : 12;   // 1円玉は実物大（直径20mm）
  return `<svg width="${s}mm" height="${s}mm" viewBox="0 0 22 22">${g}</svg>`;
};

/* ---------- 生徒用 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2mm">${body}</div>`;
const F = (n = 4) => `（${'　'.repeat(n)}）`;
const card = (i, head, star = true, wh = 10) => { const q = Q[i]; return `<div class="box" style="padding:1mm 2.5mm">
<div class="row" style="gap:2mm"><div style="flex:1"><p><span class="tag">${head}</span><b>${q.title}</b></p><p class="small">${q.hint}${star ? '　　★をつける → □' : ''}</p></div><div>${icon(q.id)}</div></div>
<p>勘（10秒で）：${F(5)}${q.unit}　　分けた式：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿</p>
<p class="small">使う数と，そう決めた理由（測った・知っている・だいたい）</p>${wr(wh)}
<p style="display:flex;justify-content:space-between"><span>チームの答え ${F(6)}${q.unit}</span><span>点：答え（　）＋式（　）＋理由（　）＝<b>（　　）</b></span></p></div>`; };

const s1 = `
<div class="rule"><h3>ルール　4人チームで「だいたいいくつ？」を当てるレース</h3>
<p>ぴったりの数はだれも知らない。<b>分けて考えて</b>，近い数を出せたチームが勝ち。係：<b>読む・測る・計算・書く</b>（毎問交代）。</p>
<p><b>分け方の例</b>　「クラス全員のペンを1列にならべると？」</p>${tree()}
<p class="center">${EXAMPLE.map(e => e[1]).join(' × ')} ＝ ${exLen.toLocaleString('en-US')}cm → <b>約${Math.round(exLen / 1000) * 10}m</b>（計算は<b>上から1けたの概数</b>でよい）</p>
<p><b>答えの点</b>　先生の「めやすの幅」に入れば5点。外れても，<b>何倍ずれたか</b>で点がつく。</p>${scale()}
<p class="small"><b>式の点</b>：何×何の形に分けて書けた→2点，使う数の理由を言えた→1点。　<b>道具箱</b>：1m＝100cm，1m²＝10000cm²，1m³＝1000L，1日＝${DAY_MIN}分</p></div>
<h2>ミッション①　練習問題（みんなで）</h2>
${card(0, '第1問', false)}
<h2>ミッション②　グランプリ本番（1問5分）　★は4問のうち1問だけ</h2>
<p class="small">★は，その問題を<b>考え始める前</b>につける。★の問題は<b>答えの点が2倍</b>。ただし答えの点が0点なら，かわりに<b>－3点</b>。</p>
${card(1, '第2問')}
${card(2, '第3問')}`;

const s2 = `
${card(3, '第4問', true, 14)}
${card(4, '第5問', true, 14)}
<h2>ミッション③　決勝「幅で勝負！」</h2>
<p>${FINAL.title}　（1年の登校日は<b>${SCHOOL_DAYS}日</b>とする。往復で考える。下の数は1以上にする）</p>
<p>分けた式：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿　　答え ${F(4)}時間 <b>以上</b> ${F(4)}時間 <b>以下</b></p>
<table class="t"><tr><th style="width:40mm">本当の値が<br>幅の中なら</th>${WIDTHS.map(([w], i) => `<th>${w === Infinity ? 'もっと<br>広い' : `上は下の<br>${w}倍まで`}</th>`).join('')}<th>はずれ</th></tr><tr><td>点</td>${WIDTHS.map(([, p]) => `<td><b>${p}点</b></td>`).join('')}<td><b>0点</b></td></tr></table>
<p>本当の値（みんなのデータから）${F(5)}時間　　わたしたちの点 ${F(3)}点</p>
<h2>ミッション④　名人：問題を作って，となりのチームに出そう</h2>
<p><b>学校の中で答え合わせができる</b>問題にする（測る・数えるで確かめられる）。</p>
<p>問題：</p>${wr(14)}
<p>わたしたちの分けた式と答え：</p>${wr(16)}
<p><b>チーム合計</b>　第1〜5問 ${F(4)}点 ＋ 決勝 ${F(3)}点 ＝ <b>（　　　）点</b></p>
<p>近い答えを出すコツを言葉で（ふり返り）：</p>${wr(11)}`;

/* ---------- 先生用 ---------- */
const t1 = `
<div class="box"><b>ねらい</b>　分からない量を，分かる量の積に<b>分ける</b>（モデル化）。仮定を置き，概数で計算し，単位（cm²・m³・分）をそろえる。「正確な値」より「根拠のある値」を大切にする経験。中1の文字の式・単位，概数の復習にもなる。<br><b>準備</b>　4人組の机。巻き尺か1mものさし（班に1つでなくてもよい）。国語の教科書。匿名の小紙片（決勝で使う）。</div>
<h2>授業の前に測る・数える（10分でできる）</h2>
<table class="t"><tr><th style="width:14mm">問</th><th>確かめること</th><th style="width:52mm">自分の学校の値 → 幅</th></tr>
${Q.map((q, i) => `<tr style="height:9mm"><td>第${i + 1}問</td><td class="l">${q.check}</td><td></td></tr>`).join('')}</table>
<p><b>幅の作り方</b>：測って出した値を A とすると，幅は <b>A÷1.5 〜 A×1.5</b>（けたをそろえて丸めてよい）。測れない問は次のページの「仮定の幅」を使う。どちらを使うかは，<b>始める前に決めて</b>生徒に伝える。</p>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:20mm">時間</th><th>すること</th><th style="width:66mm">先生の声</th></tr>
<tr><td>0〜5分</td><td class="l">ルール。例を黒板で。点の図を確認。</td><td class="l">「当てずっぽうと，分けて考えるのと，どちらが強いか勝負」</td></tr>
<tr><td>5〜12分</td><td class="l">第1問（練習）。勘→式→発表→幅を公開。</td><td class="l">「教室の長さは，どうやって見当をつけた？」</td></tr>
<tr><td>12〜32分</td><td class="l">第2〜5問（1問5分：考える4分・答え合わせ1分）。</td><td class="l">「まず何×何か決めよう。数はあとでいい」</td></tr>
<tr><td>32〜40分</td><td class="l">決勝。まずチームが幅を書く → そのあと各自が紙に<b>片道の分</b>だけ書いて集め，電卓で合計×2×${SCHOOL_DAYS}÷60。</td><td class="l">「名前は書かない。合計だけ使う」</td></tr>
<tr><td>40〜47分</td><td class="l">問題を作って交換。</td><td class="l">「確かめられる問題かな？」</td></tr>
<tr><td>47〜50分</td><td class="l">表彰・ふり返り。</td><td class="l">「勘と式，どちらが近かった？」</td></tr></table>
<h2>点のつけ方（迷ったとき）</h2>
<ul><li>例：幅が ${jp(EXS.lo)}〜${jp(EXS.hi)} のとき，${EXS.xs.map(x => `${jp(x)}→${score(x, EXS.lo, EXS.hi)}点`).join('，')}。ちょうど2倍・10倍は「以内」に入れる。</li>
<li>答えの点は<b>チームの答え</b>だけにつける。勘の欄は点にしない（あとで式の答えとくらべる）。</li>
<li>★は，問題を読んで考え始める<b>前</b>につける。</li>
<li>同点は，第1〜5問で5点の数が多いチームの勝ち。それも同じなら同じ順位。</li>
<li>心臓の脈は，体調が悪い人・測りたくない人は測らず，80回を使う。</li></ul>`;

const rows = Q.map((q, i) => `<tr><td>第${i + 1}問</td><td class="l">${q.expr}</td><td class="l small">${q.f.map(([n, v]) => `${n}：${v[0] === v[2] ? v[0] : v[0] + '〜' + v[2]}`).join('<br>')}</td><td>約${jp(sig(REF[i].mid))}${q.unit}</td><td><b>${jp(RANGE[i].lo)}〜${jp(RANGE[i].hi)}${q.unit}</b></td></tr>`).join('');
const t2 = `
<h2>仮定の幅（測らないときに使う）</h2>
<p class="small">下の数はすべて<b>こちらで置いた仮定</b>で，調べた事実ではありません。学校に合わせて直してください。</p>
<table class="t"><tr><th style="width:13mm">問</th><th style="width:42mm">式</th><th style="width:44mm">仮定（小さめ〜大きめ）</th><th style="width:26mm">まん中の仮定だと</th><th>仮定の幅</th></tr>${rows}</table>
<h2>式の例（生徒に見せられる形）</h2>
<ul>
<li>第1問：${Q[0].f[0][1][1]}m×${Q[0].f[1][1][1]}m＝${Q[0].f[0][1][1] * 100}cm×${Q[0].f[1][1][1] * 100}cm。面積÷4 ＝ 約${jp(sig(REF[0].mid))}まい（${jp(sig(REF[0].mid))}円分）。</li>
<li>第2問：${Q[1].f[0][1][1]}回×${DAY_MIN}分×${YEAR}日 ＝ 約${jp(sig(REF[1].mid))}回。</li>
<li>第3問：${Q[2].f[0][1][1]}字×${Q[2].f[1][1][1]}ページ ＝ 約${jp(sig(REF[2].mid))}字。</li>
<li>第4問：${Q[3].f.map(x => x[1][1]).join('×')}＝${Q[3].f.reduce((a, x) => a * x[1][1], 1)}m³，×${BOTTLE_PER_M3}本 ＝ 約${jp(sig(REF[3].mid))}本。</li>
<li>第5問：${Q[4].f[0][1][1]}人×2×${Q[4].f[1][1][1]}m ＝ ${jp(REF[4].mid)}m。</li>
<li>決勝：人数×片道の分×2×${SCHOOL_DAYS}÷60。仮定（${FINAL.f[0][1][1]}人・平均${FINAL.f[1][1][1]}分）だと約${jp(sig(FREF.mid))}時間（およそ${jp(sig(FREF.mid / 24))}日分）。<b>正解は，当日集めた本物の合計</b>を使う。</li></ul>
<h2>つまずきと声かけ</h2>
<ul>
<li>手が止まる → 「答えの単位は何？　1つ分が分かれば，いくつ分かを考えよう」。</li>
<li>面積を m² のまま 4cm² でわる → 「1m² に1円玉は何まい？」（50×50＝2500まい）。</li>
<li>けたの多いかけ算でつまる → 上から1けたにして，0の数をあとでつける。万・億で言いかえる。</li>
<li>他のチームの数をまねる → 「理由の点は，自分の言葉だけ」。</li></ul>
<h2>盛り上げ方</h2>
<ul>
<li>各チームの答えを黒板の数直線（1万・10万・100万…と<b>10倍ずつ</b>等間隔）にはる。ばらつきが一目で分かる。</li>
<li>幅を発表するときは「下」から少しずつ読み上げると盛り上がる。</li>
<li>表彰は「優勝」のほかに「式が美しい賞」（分け方が工夫されていたチーム）。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  REF.forEach((r, i) => { assert(r.lo <= r.mid && r.mid <= r.hi, '順序 ' + i); assert(RANGE[i].lo <= r.lo && RANGE[i].hi >= r.hi && RANGE[i].lo > r.lo * 0.9 && RANGE[i].hi < r.hi * 1.1, '幅の丸め ' + i + ' ' + JSON.stringify([r, RANGE[i]])); });
  assert(REF[0].mid === 157500, '1円玉'); assert(REF[1].mid === 80 * 1440 * 365 && REF[1].mid === 42048000, '脈');
  assert(REF[2].mid === 137500, '教科書'); assert(REF[3].mid === 378000, '空気'); assert(REF[4].mid === 150, '上ばき');
  assert(Math.abs(FREF.mid - 35 * 20 * 2 * 200 / 60) < 1e-6, '決勝');
  assert(EXS.xs.map(x => score(x, EXS.lo, EXS.hi)).join() === '5,3,1,0', '採点の例');
  assert(score(400000, EXS.lo, EXS.hi) === 3 && score(50000, EXS.lo, EXS.hi) === 3 && score(2000000, EXS.lo, EXS.hi) === 1 && score(10000, EXS.lo, EXS.hi) === 1 && score(9999, EXS.lo, EXS.hi) === 0, '境目');
  assert(widthScore(100, 150, 120) === 8 && widthScore(100, 200, 120) === 6 && widthScore(100, 500, 100) === 4 && widthScore(10, 100, 100) === 2 && widthScore(1, 1000, 5) === 1 && widthScore(100, 200, 201) === 0 && widthScore(0, 100, 5) === 0, '幅の点');
  assert((100 / COIN_CM) ** 2 === 2500 && exLen === 2625 && BOTTLE_PER_M3 === 2000, '道具');
}

module.exports = {
  id: 'fermi1', no: 23, title: '見積もりグランプリ', kind: '見積もり', grade: '中1〜', prep: '鉛筆（巻き尺・1mものさし）',
  lead: 'だれも知らない数を，分けて考えて当てろ',
  student: [page(s1), page(s2)], teacher: [page(t1), page(t2)], verify,
};
