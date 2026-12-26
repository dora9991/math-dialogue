/* 規則性 no.20：ハノイの塔チャレンジ（中1〜） */
const L = require('../lib.cjs');

/* ---------- 解く（全部の置き方を幅優先探索） ---------- */
const PEG = ['A', 'B', 'C'];
/* コマ1（いちばん小さい）〜n の置き場所の配列が「置き方」。上のコマ＝その場所でいちばん番号が小さいコマ */
function moves(state, adjacent) {
  const top = [0, 1, 2].map(p => { const i = state.indexOf(p); return i < 0 ? Infinity : i; });
  const out = [];
  for (let f = 0; f < 3; f++) for (let t = 0; t < 3; t++) {
    if (f === t || top[f] === Infinity || top[f] > top[t] || (adjacent && Math.abs(f - t) !== 1)) continue;
    const next = [...state]; next[top[f]] = t;
    out.push({ disk: top[f] + 1, from: PEG[f], to: PEG[t], next });
  }
  return out;
}
/* A の全部 → C の全部。最少の手順と，最少の手順が何通りか */
function solve(n, adjacent = false) {
  const start = Array(n).fill(0), goal = Array(n).fill(2).join('');
  const seen = new Map([[start.join(''), { d: 0, ways: 1, prev: null, move: null }]]);
  let layer = [start];
  while (layer.length && !seen.has(goal)) {
    const next = [];
    for (const s of layer) {
      const cur = seen.get(s.join(''));
      for (const m of moves(s, adjacent)) {
        const k = m.next.join(''), v = seen.get(k);
        if (!v) { seen.set(k, { d: cur.d + 1, ways: cur.ways, prev: s.join(''), move: m }); next.push(m.next); }
        else if (v.d === cur.d + 1) v.ways += cur.ways;
      }
    }
    layer = next;
  }
  const path = [];
  for (let k = goal; seen.get(k).prev !== null; k = seen.get(k).prev) path.unshift(seen.get(k).move);
  return { min: seen.get(goal).d, ways: seen.get(goal).ways, path };
}
const twos = k => (k % 2 ? 0 : 1 + twos(k / 2));                    // k が2で割れる回数
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const MAXD = 6;                                                     // 切り取るコマの枚数
const S = range(1, MAXD).map(n => solve(n));
const ADJ = range(1, 4).map(n => solve(n, true));
const S8 = solve(8);
const K4 = 15;                                                      // 4枚の手数
const ASK = [10, 24, 40, 100];                                      // ④(2) k手目のコマ（8枚）
const HARD = { n: 6, k: 40 };                                       // ④(4)
const hardMove = S[HARD.n - 1].path[HARD.k - 1];
const SEC_PER_YEAR = 365 * 24 * 3600;
const YEARS64 = Number(2n ** 64n - 1n) / SEC_PER_YEAR;

/* ---------- 図 ---------- */
/* 横から見た塔。pegs=[[下から順のコマ番号],…] */
function towers(pegs, { unit = 2.5, gap = 17.5, h = 3.6, rows = 3, label = true, mark = '' } = {}) {
  const W = gap * pegs.length, base = 2 + rows * h + 4, H = base + (label ? 5.5 : 1.5);
  let g = '';
  pegs.forEach((stack, i) => {
    const cx = gap * i + gap / 2;
    g += L.line(cx, 2, cx, base, 'stroke-width="0.9"');
    stack.forEach((d, j) => {
      const w = 6 + unit * d, y = base - h * (j + 1);
      g += L.rect(cx - w / 2, y, w, h, 'fill="#e2e2e2" rx="0.8" stroke-width="0.4"') + L.text(cx, y + h / 2, d, 2.9, 'font-weight="bold"');
    });
    if (label) g += L.text(cx, base + 3.2, PEG[i], 3.6, 'font-weight="bold"');
  });
  g += L.line(1, base, W - 1, base, 'stroke-width="0.9"');
  if (mark) g += L.text(W / 2, 4, mark, 7, 'font-weight="bold"');
  return L.svg(W, H, g);
}
/* 切り取るコマ（正方形）と，置き場所 */
const side = i => 14 + 8.4 * (i - 1);
function mat() {
  const s = 60, gap = 4;
  let g = '';
  PEG.forEach((p, i) => {
    const x = 0.5 + i * (s + gap) - (i ? 0.2 : 0);
    g += L.rect(x, 0.5, s - 0.4, s, 'rx="3" stroke-width="0.6"') + L.rect(x + 1.7, 2.3, 56.4, 56.4, 'stroke="#bbb" stroke-dasharray="1.5 1.5"');
    g += L.text(x + s / 2, s / 2, p, 22, 'fill="#ccc" font-weight="bold"') + L.text(x + s / 2, s + 4.6, ['スタート', '', 'ゴール'][i], 4, 'font-weight="bold"');
  });
  return L.svg(3 * s + 2 * gap, s + 8, g);
}
function pieces() {
  let g = '';
  const place = (list, y) => { let x = 1; for (const i of list) { const w = side(i); g += L.rect(x, y, w, w, `stroke-width="0.5" stroke-dasharray="2 1" fill="${i % 2 ? '#fff' : '#eee'}"`) + L.text(x + 2.4, y + 2.4, i, 3.8, 'font-weight="bold"') + (i === 1 ? L.text(x + w / 2 + 1.5, y + w / 2 + 1.5, '小', 4) : ''); x += w + 3.5; } };
  place([6, 5, 4, 3], 1); place([2, 1], side(6) + 5);
  return L.svg(188, side(6) + side(2) + 7, g);
}

/* ---------- 紙面の部品 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2.2mm">${body}</div>`;
const blank = w => `<span style="display:inline-block;border-bottom:0.3mm solid #000;width:${w}mm"></span>`;
const table = (head, ks, rows, lw = 22, o = '') => `<table class="t" style="table-layout:fixed;${o}"><tr style="height:5.6mm"><th style="width:${lw}mm;padding:0">${head}</th>${ks.map(k => `<th style="padding:0">${k}</th>`).join('')}</tr>${rows.map(([label, cells, h = 8]) => `<tr style="height:${h}mm"><th style="padding:0;line-height:1.2">${label}</th>${ks.map((k, i) => `<td style="padding:0">${cells[i] ?? ''}</td>`).join('')}</tr>`).join('')}</table>`;
const sup = (a, b) => `${a}<sup style="font-size:70%;line-height:0">${b}</sup>`;

/* ---------- 生徒用 ---------- */
const s1 = `
<div class="rule"><h3>ルール　3枚目の紙のコマを切り取って，A の塔を C に引っこしさせよう！</h3>
<p>● 1回に動かせるのは<b>1枚だけ</b>。どの場所でも<b>いちばん上のコマ</b>だけを動かせる。A・B・C のどこに動かしてもよい。</p>
<p>● <b>小さいコマの上に，大きいコマは置けない</b>（番号が大きいほど大きい）。全部を C に重ねたらゴール。</p>
<div class="row" style="align-items:center;justify-content:center;gap:5mm;margin-top:1mm">
<div class="center">${towers([[3, 2, 1], [], []])}<p class="small">スタート（3枚の場合）</p></div>
<div class="center">${towers([[3, 2], [1], []])}<p class="small">○ 1番を B へ（動かし方の例）</p></div>
<div class="center">${towers([[3], [1, 2], []])}<p class="small"><b>× これはダメ</b>（2番が1番の上）</p></div></div></div>
<h2>ミッション①　何手で引っこしできる？（まず1枚から。コマは小さい方から使う）</h2>
<p>1回目は自由に。2回目は手数をへらそう。班でいちばん少ない数を「最少手数」に書く。</p>
${table('コマの枚数', range(1, MAXD), [['1回目の手数', []], ['最少手数（班）', ['1']], ['次の枚数の予想', []]], 34)}
<p class="small">目標：1枚1手，2枚3手ができたら，3枚・4枚へ。5枚・6枚は「次の予想」を書いてから挑戦！</p>
<h2>ミッション②　手順を記録しよう（3枚と4枚を，最少の手数で）</h2>
<p>「コマの番号」と「どこ → どこ」を書く。<b>3枚</b></p>
${table('何手目', range(1, 7), [['コマ', ['1'], 7], ['どこ→どこ', ['A→C'], 8]], 30)}
<p><b>4枚</b>（はじめの 1手がまちがうと遠回り。どこへ置く？）</p>
${table('何手目', range(1, K4), [['コマ', [], 8], ['どこ→どこ', [], 9]], 22)}
<h2>ミッション③　手数のきまりを式にしよう</h2>
<p>最少手数は　1，3，7，${blank(16)}，${blank(16)}，${blank(16)}　…　　n枚のときを式で：（　　　　　　　　）　　10枚なら（　　　　）手<span class="small">（ヒント：2を何回かけた数に近い？）</span></p>
<p><b>なぜ？</b> n枚の塔で，いちばん下の大きいコマを C に運ぶには，まず上の（　　　）枚を<b>全部 B</b> にどける。次に大きいコマを C へ（　　）手。最後に B の（　　　）枚を C へ。だから（n枚の手数）＝（n−1枚の手数）×（　　）＋（　　）</p>
<div class="row" style="justify-content:center;gap:3mm;align-items:center">${[[[[4], [3, 2, 1], []], '① 上の3枚を B へ'], [[[], [3, 2, 1], [4]], '② 4番を C へ'], [[[], [], [4, 3, 2, 1]], '③ 3枚を C へ']].map(([st, cap]) => `<div class="center">${towers(st, { rows: 4, gap: 19 })}<p class="small">${cap}</p></div>`).join('')}</div>`;

const s2 = `
<h2>ミッション④　本気：k手目に動くコマは？（②の4枚の記録を使う）</h2>
<p><b>(1)</b> 下の表の2段目にコマ番号を写し，3段目に「k が2で何回割れるか」を書く（例：12＝2×2×3 は2回）。</p>
${table('k手目', range(1, K4), [['コマ', ['1'], 7], ['2で割れる回数', ['0'], 7]], 30)}
<p>きまり：k手目に動くコマの番号＝（　　　　　　　　　　　　）</p>
<p><b>(2)</b> コマが8枚のとき，${ASK.map(k => `${k}手目→（　　）番`).join('　')}</p>
<p><b>(3)</b> 1番のコマは（奇数・偶数）手目に動く。4枚の記録では A →（　　）→（　　）→ A の順に回っている。</p>
<p><b>(4)</b> 挑戦：${HARD.n}枚で ${HARD.k}手目は，（　　）番のコマが（　　）→（　　）。</p>\n<p class="small">ヒント：そのコマは何回目の移動？ 6枚でも4枚でも，同じ番号のコマは同じ向きに回る。4番は2番と同じ向き。</p>
<h2>ミッション⑤　伝説の塔</h2>
<p>ある伝説では，<b>64枚</b>の金の円盤を1秒に1枚ずつ動かし，引っこしが終わると世界が終わるという。何秒かかる？ 式：（　　　　　）</p>
<p>先に勘で予想しよう！（　　　）→ 次に計算する。</p>
<p>${sup(2, 10)}＝1024≒1000，1年≒3000万秒 として，およそ何年？　ア 58年　イ 58万年　ウ 5800億年　→（　　）</p>
<h2>ミッション⑥　本気の本気：<b>となりの場所にしか動かせない</b>（A⇔C は直接ダメ）</h2>
<p>A から C へ。（コマは必ず B を通る。大小のルールは同じ。）最少手数を調べて，きまりを式にしよう。</p>
${table('枚数', [1, 2, 3, 4], [['最少手数', [], 8]], 30, 'width:108mm')}
<p>2枚の手順を記録しよう（コマと行き先）。</p>
${table('何手目', range(1, 8), [['コマ', [], 6.5], ['どこ→どこ', [], 7]], 30)}
<p>n枚のときの式：（　　　　　　　　）　　そう考えた理由：</p>${wr(12)}
<p>ふり返り（ひとこと）：</p>${wr(10)}`;

const s3 = `
<p>下の A・B・C の紙はそのまま机に置く。<b>点線の正方形（コマ）を切り取る。</b>番号はコマの左上。重ねても番号が見える。</p>
${mat()}
<p class="small" style="margin-top:2mm">✂ ここから下を切り取る。コマは1〜6の6枚。小さい番号から使う（3枚なら1〜3番）。</p>
${pieces()}`;

/* ---------- 先生用 ---------- */
const mv = m => `${m.disk}(${m.from}→${m.to})`;
const t1 = `
<div class="box"><b>ねらい</b>　少ない場合から順に調べて規則を見つけ，n を使った式（${sup(2, 'n')}−1）で表す。前の結果を使って次を作る考え方（2倍して1たす）。2で割れる回数と動くコマのつながり。<br><b>準備</b>　プリント（3枚目はコマ用。片面印刷）とはさみ。2人で1組でもよい（1人が動かし，1人が手数を数えて記録）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜6分</td><td class="l">ルール確認。コマを切り取る（6枚で約3分。班で手分け）。</td></tr>
<tr><td>6〜16分</td><td class="l">ミッション①。「少ない手数」を競わせる。1・2・3枚は全員できる。</td></tr>
<tr><td>16〜24分</td><td class="l">ミッション②。3枚・4枚の手順を記録。班の1人が読み上げ，1人が動かす。</td></tr>
<tr><td>24〜31分</td><td class="l">ミッション③。表を黒板で確認して式に。「2倍して1たす」を図で説明。</td></tr>
<tr><td>31〜40分</td><td class="l">ミッション④。「2で割れる回数」の列を埋めると，コマ番号とぴったり（1ずれる）に気づく。</td></tr>
<tr><td>40〜44分</td><td class="l">ミッション⑤。先に勘で投票させてから計算。</td></tr>
<tr><td>44〜48分</td><td class="l">ミッション⑥（早い班）。ほかの班は4枚・5枚のタイムアタック。</td></tr>
<tr><td>48〜50分</td><td class="l">ふり返り。先生が「ハノイの必勝法」で6枚をすばやく解いてみせる。</td></tr></table>
<h2>答え</h2>
<p><b>①</b>　最少手数：${range(1, MAXD).map((n, i) => `${n}枚 ${S[i].min}手`).join('，')}。「予想」は前の2倍＋1になれば正解。</p>
<p><b>②　3枚</b>（${S[2].min}手）：${S[2].path.map(mv).join('　')}</p>
<p><b>　　4枚</b>（${S[3].min}手）：${S[3].path.map(mv).join('　')}</p>
<p class="small">最少の手順はどの枚数でも1通りだけ。4枚の1手目は B（ゴールの C ではない）。</p>
<p><b>③</b>　${range(4, 6).map(n => S[n - 1].min).join('，')}。n枚は <b>${sup(2, 'n')}−1</b> 手。10枚は ${2 ** 10 - 1}手。<br>なぜ：上の <b>n−1</b> 枚をどける → 大きいコマを <b>1</b>手 → <b>n−1</b> 枚をのせる。（n枚）＝（n−1枚）×<b>2</b>＋<b>1</b>。<br>1たすと 2，4，8，16，… と2倍ずつになる。だから ${sup(2, 'n')}−1。</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<p><b>④(1)</b></p>${table('k手目', range(1, K4), [['コマ', S[3].path.map(m => m.disk), 6], ['2で割れる回数', range(1, K4).map(twos), 6]], 30)}
<p>コマの番号＝<b>（2で割れる回数）＋1</b>。${ASK.map(k => `${k}手目 → <b>${S8.path[k - 1].disk}番</b>`).join('，')}。</p>
<p><b>(3)</b>　<b>奇数</b>手目。4枚では A → <b>B</b> → <b>C</b> → A。（3枚や5枚のときは A→C→B→A。）<br>
<b>(4)</b>　${HARD.k}＝2×2×2×5 だから <b>${hardMove.disk}番</b>（このコマの3回目の移動）。${HARD.n}枚のとき ${hardMove.disk}番は A→C→B→A の順に回るので，3回目は <b>${hardMove.from}→${hardMove.to}</b>。</p>
<p><b>⑤</b>　${sup(2, 64)}−1 秒。${sup(2, 64)}＝${sup(2, 4)}×(${sup(2, 10)})${sup('', 6)}≒16×1000×1000×1000×1000×1000×1000。3000万で割ると約5300億年 → <b>ウ</b>（くわしくは約${Math.round(YEARS64 / 1e8)}億年）。</p>
<p><b>⑥</b>　${ADJ.map((a, i) => `${i + 1}枚 ${a.min}手`).join('，')}。n枚は <b>${sup(3, 'n')}−1</b> 手。理由：大きいコマは A→B→C と2回動く。その前・間・後で，上の n−1 枚は端から端への引っこしを合わせて3回する。（n枚）＝（n−1枚）×3＋2。じつは，あり得る ${sup(3, 'n')} 通りの置き方を1回ずつ全部通っている。</p>
<p class="small">⑥の2枚の手順：${ADJ[1].path.map(mv).join('　')}</p>
<h2>必勝の手順（どの枚数でも使える）</h2>
<p><b>奇数手目</b>：1番のコマを決まった向きに1つ進める（枚数が<b>奇数</b>なら A→C→B→A，<b>偶数</b>なら A→B→C→A）。<b>偶数手目</b>：1番以外で動かせる手は1つしかないので，それを打つ。これだけで最少手数になる。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>最少にならない → 「いちばん下の大きいコマを動かす直前，ほかのコマはどこにあればいい？」</li>
<li>4枚で手が戻る → 「3枚を B にまとめるには？ さっきの3枚の手順が使える」。</li>
<li>大きいコマを上に置いてしまう → 相手が「見張り役」になる。見つけたら1手もどす。</li>
<li>④の2で割れる回数がわからない → 「k を半分にしていって，奇数になったら止める。半分にした回数」。</li>
</ul>
<h2>盛り上げ方</h2>
<ul><li>4枚タイムアタック：最少手数（15手）でないと記録にしない。班の記録を黒板に。</li><li>「6枚を全部ちがわずにできたら名人」（63手）。2人で交代しながら。</li><li>⑤は「地球ができて約46億年」と比べると驚きが大きい。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  range(1, MAXD).forEach((n, i) => { assert(S[i].min === 2 ** n - 1, '最少手数 ' + n); assert(S[i].ways === 1, '最少の手順は1通り ' + n); });
  assert(S8.min === 255, '8枚');
  // コマ番号＝2で割れる回数＋1，向きのきまり
  for (const [n, s] of [...S.map((s, i) => [i + 1, s]), [8, S8]]) {
    const pos = Array(n).fill(0);
    s.path.forEach((m, i) => {
      const k = i + 1; assert(m.disk === twos(k) + 1, 'コマ番号 ' + n + ' ' + k);
      const step = (n - m.disk) % 2 === 0 ? 2 : 1;            // 2つ先＝A→C→B，1つ先＝A→B→C
      assert(PEG[(pos[m.disk - 1] + step) % 3] === m.to && PEG[pos[m.disk - 1]] === m.from, '向き ' + n + ' ' + k);
      pos[m.disk - 1] = PEG.indexOf(m.to);
    });
    assert(pos.every(p => p === 2), '全部 C にそろう');
  }
  // 「必勝の手順」：偶数手目は，1番以外で打てる手がちょうど1つ
  for (let n = 2; n <= MAXD; n++) { let st = Array(n).fill(0); S[n - 1].path.forEach((m, i) => { const all = moves(st, false); if (i % 2) { const other = all.filter(x => x.disk !== 1); assert(other.length === 1 && other[0].disk === m.disk && other[0].to === m.to, '偶数手目 ' + n + ' ' + (i + 1)); } st = all.find(x => x.disk === m.disk && x.to === m.to).next; }); }
  assert(S[3].path.length === K4 && S[3].path[0].to === 'B', '4枚の1手目');
  assert(ASK.map(k => S8.path[k - 1].disk).join() === '2,4,4,3', '④(2)');
  assert(hardMove.disk === 4 && hardMove.from === 'B' && hardMove.to === 'A', '④(4)');
  assert(S[2].path[0].disk === 1 && S[2].path[0].to === 'C', '②の例（3枚の1手目）');
  ADJ.forEach((a, i) => assert(a.min === 3 ** (i + 1) - 1 && a.ways === 1, 'となりだけ ' + (i + 1)));
  assert(Math.round(YEARS64 / 1e8) === 5849, '64枚の年数');
  assert(side(MAXD) <= 56.4 + 1e-9 && side(2) - side(1) > 8, 'コマの大きさ');
}

module.exports = {
  id: 'game4', no: 20, title: 'ハノイの塔チャレンジ', kind: '規則性', grade: '中1〜', prep: 'はさみ・鉛筆',
  lead: '塔の引っこし。何手でできる？ 64枚だと世界が終わる',
  student: [page(s1), page(s2), page(s3)], teacher: [page(t1), page(t2)], verify,
};
