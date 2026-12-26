/* 場合の数 no.21：配達ゲーム 最短ルートの街（中1〜 場合の数） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ---------- */
const EXAMPLE = { W: 3, H: 2, route: 'RURRU' };
const SMALL = { W: 2, H: 2 };                                   // ミッション① で道を全部かく町
const BIG = { W: 5, H: 4 };                                     // ミッション② 数を書きこむ町
const ST1 = { W: 4, H: 3, closed: ['2,1'] };                    // ★ 通行止め
const ST2 = { W: 5, H: 5, river: { y: 2, bridges: [1, 3] } };   // ★★ 川と橋（y=2 と y=3 の間が川）
const ST3 = { W: 5, H: 4, post: [2, 2] };                       // ★★★ 郵便局に寄る
const GAME = { W: 4, H: 4, rounds: 3 };                         // 対戦の町
const TARGETS = [[30, 1], [10, 2], [7, 3], [1, 4]];             // ［ちょうど何通り，×の最少の数］

/* ---------- 数える ---------- */
const key = (x, y) => x + ',' + y;
/* 郵便局に寄る町は，寄れない交差点を「使えない」にする */
const unusable = m => {
  const s = new Set(m.closed || []);
  if (m.post) { const [px, py] = m.post; for (let x = 0; x <= m.W; x++) for (let y = 0; y <= m.H; y++) if (!((x <= px && y <= py) || (x >= px && y >= py))) s.add(key(x, y)); }
  return s;
};
/* 上向きの道 (x,y)→(x,y+1) が川で切れているか */
const cut = (m, x, y) => !!(m.river && y === m.river.y && !m.river.bridges.includes(x));
/* 各交差点までの道の数（たし算） */
function table(m) {
  const bad = unusable(m), c = {};
  for (let y = 0; y <= m.H; y++) for (let x = 0; x <= m.W; x++) {
    const k = key(x, y);
    if (bad.has(k)) c[k] = 0;
    else if (x === 0 && y === 0) c[k] = 1;
    else c[k] = (x ? c[key(x - 1, y)] : 0) + (y && !cut(m, x, y - 1) ? c[key(x, y - 1)] : 0);
  }
  return c;
}
const count = m => table(m)[key(m.W, m.H)];
/* 道を1本ずつ全部作って数える（確かめ用） */
function routes(m) {
  const out = [], closed = new Set(m.closed || []);
  (function go(x, y, s, post) {
    if (m.post && x === m.post[0] && y === m.post[1]) post = true;
    if (x === m.W && y === m.H) { if (!m.post || post) out.push(s); return; }
    if (x < m.W && !closed.has(key(x + 1, y))) go(x + 1, y, s + 'R', post);
    if (y < m.H && !closed.has(key(x, y + 1)) && !cut(m, x, y)) go(x, y + 1, s + 'U', post);
  })(0, 0, '', false);
  return out;
}
const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return r; };
/* 交差点 (x,y) を通る道の数 */
const through = (W, H, x, y) => C(x + y, x) * C(W - x + H - y, W - x);
/* 対戦：配達屋（先，多くしたい）と工事屋（少なくしたい）が最善をつくしたときの得点 */
function gameValue({ W, H, rounds }) {
  const id = (x, y) => y * (W + 1) + x, N = (W + 1) * (H + 1), cells = [];
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) if (id(x, y) > 0 && id(x, y) < N - 1) cells.push(id(x, y));
  const cache = new Map();
  const cnt = X => {
    if (cache.has(X)) return cache.get(X);
    const c = new Array(N).fill(0);
    for (let i = 0; i < N; i++) { if (X & (1 << i)) continue; const x = i % (W + 1), y = (i - x) / (W + 1); c[i] = i === 0 ? 1 : (x ? c[i - 1] : 0) + (y ? c[i - W - 1] : 0); }
    cache.set(X, c[N - 1]); return c[N - 1];
  };
  const memo = new Map();
  return (function rec(X, O, ply, a, b) {
    if (ply === 2 * rounds) return cnt(X);
    const k = X + ',' + O, hit = memo.get(k);
    if (hit) { const [v, t] = hit; if (t === 0 || (t === 1 && v >= b) || (t === -1 && v <= a)) return v; }
    const worker = ply % 2 === 1, a0 = a, b0 = b; let best = worker ? Infinity : -Infinity;
    for (const i of cells) {
      const bit = 1 << i; if ((X | O) & bit) continue;
      if (worker && cnt(X | bit) === 0) continue;                  // 道を0本にする工事は禁止
      const v = worker ? rec(X | bit, O, ply + 1, a, b) : rec(X, O | bit, ply + 1, a, b);
      if (worker) { best = Math.min(best, v); b = Math.min(b, best); } else { best = Math.max(best, v); a = Math.max(a, best); }
      if (a >= b) break;
    }
    memo.set(k, [best, best <= a0 ? -1 : best >= b0 ? 1 : 0]);
    return best;
  })(0, 0, 0, -Infinity, Infinity);
}
/* ×をできるだけ少なくして，ちょうど t 通りにする（全部調べる） */
function fewest(t) {
  const cells = [];
  for (let y = 0; y <= GAME.H; y++) for (let x = 0; x <= GAME.W; x++) if (!((x === 0 && y === 0) || (x === GAME.W && y === GAME.H))) cells.push(key(x, y));
  for (let k = 0; k <= 8; k++) {
    let found = null;
    (function rec(start, pick) {
      if (found) return;
      if (pick.length === k) { if (count({ W: GAME.W, H: GAME.H, closed: pick }) === t) found = [...pick]; return; }
      for (let i = start; i < cells.length; i++) { pick.push(cells[i]); rec(i + 1, pick); pick.pop(); }
    })(0, []);
    if (found) return found;
  }
  return null;
}
const FEW = TARGETS.map(([t]) => fewest(t));
const VALUE = gameValue(GAME);
/* 工事屋が×をでたらめに置いたときの得点の平均（道が0になる置き方は除く） */
const RANDOM = (() => { const cells = []; for (let y = 0; y <= GAME.H; y++) for (let x = 0; x <= GAME.W; x++) if (!((x === 0 && y === 0) || (x === GAME.W && y === GAME.H))) cells.push(key(x, y)); let s = 0, n = 0; (function rec(start, pick) { if (pick.length === GAME.rounds) { const c = count({ W: GAME.W, H: GAME.H, closed: pick }); if (c > 0) { s += c; n++; } return; } for (let i = start; i < cells.length; i++) { pick.push(cells[i]); rec(i + 1, pick); pick.pop(); } })(0, []); return s / n; })();
const BIGT = table(BIG), ST_COUNT = [ST1, ST2, ST3].map(count);
const DIAG = [0, 1, 2, 3, 4].map(n => Array.from({ length: n + 1 }, (_, x) => BIGT[key(x, n - x)]));
const SUM = a => a.reduce((p, q) => p + q, 0);
const BRIDGE = ST2.river.bridges.map(b => { const a = C(b + ST2.river.y, b), c = C(ST2.W - b + ST2.H - ST2.river.y - 1, ST2.W - b); return { b, a, c, n: a * c }; });
const POST = [C(ST3.post[0] + ST3.post[1], ST3.post[0]), C(ST3.W - ST3.post[0] + ST3.H - ST3.post[1], ST3.W - ST3.post[0])];

/* ---------- 図 ---------- */
/* opt: nums=数を入れる表, circles=書き込み用の丸, route=道, marks={key:'x'|'o'}, tags=店と家の字, r=丸の半径 */
function city(m, cell, opt = {}) {
  const { nums = null, circles = false, route = '', tags = true, r = Math.min(3.8, cell * 0.25), hide = new Set(), letters = {} } = opt;
  const pl = tags ? 7 : r + 0.8, w = m.W * cell + pl * 2, h = m.H * cell + pl * 2;
  const X = i => pl + i * cell, Y = j => pl + (m.H - j) * cell;
  let g = '';
  if (m.river) {
    const top = Y(m.river.y + 1) + cell * 0.2, bot = Y(m.river.y) - cell * 0.2;
    g += L.rect(X(0) - 4, top, m.W * cell + 8, bot - top, 'fill="#ddd" stroke="none"');
    for (let i = 0; i < m.W; i++) if (!m.river.bridges.includes(i) || true) g += L.text(X(i) + cell / 2, (top + bot) / 2, '～', Math.min(4, cell * 0.4), 'fill="#555"');
    for (const b of m.river.bridges) g += L.rect(X(b) - 1.5, top - 0.6, 3, bot - top + 1.2, 'fill="#fff" stroke-width="0.4"');
  }
  for (let j = 0; j <= m.H; j++) for (let i = 0; i < m.W; i++) g += L.line(X(i), Y(j), X(i + 1), Y(j), 'stroke="#777" stroke-width="0.45"');
  for (let j = 0; j < m.H; j++) for (let i = 0; i <= m.W; i++) if (!cut(m, i, j)) g += L.line(X(i), Y(j), X(i), Y(j + 1), 'stroke="#777" stroke-width="0.45"');
  if (route) { const pts = [[X(0), Y(0)]]; let x = 0, y = 0; for (const s of route) { if (s === 'R') x++; else y++; pts.push([X(x), Y(y)]); } g += L.poly(pts, 'stroke="#000" stroke-width="1.5"', false); }
  const closed = new Set(m.closed || []);
  for (let j = 0; j <= m.H; j++) for (let i = 0; i <= m.W; i++) {
    const k = key(i, j), px = X(i), py = Y(j);
    if (hide.has(k)) continue;
    if (closed.has(k)) { const d = Math.max(2, r * 0.75); g += L.circle(px, py, d + 0.5, 'fill="#fff" stroke="none"') + L.line(px - d, py - d, px + d, py + d, 'stroke-width="1.1"') + L.line(px - d, py + d, px + d, py - d, 'stroke-width="1.1"'); continue; }
    if (nums && nums[k] !== undefined) g += L.circle(px, py, r, 'fill="#fff"') + L.text(px, py, nums[k], String(nums[k]).length > 2 ? r * 0.85 : r * 1.1, 'font-weight="bold"');
    else if (circles) g += L.circle(px, py, r, 'fill="#fff"');
    else g += L.circle(px, py, 0.8, 'fill="#000" stroke="none"');
  }
  for (const [name, [i, j]] of Object.entries(letters)) g += L.text(X(i), Y(j), name, r * 1.4, 'font-weight="bold"');
  if (m.post) { const px = X(m.post[0]), py = Y(m.post[1]); g += L.rect(px - r - 0.9, py - r - 0.9, 2 * r + 1.8, 2 * r + 1.8, 'stroke-width="0.9"') + L.text(px - r - 2.6, py - r - 2.2, '〒', 4.2, 'font-weight="bold"'); }
  if (tags) g += L.text(X(0) - 4, Y(0) + 4.6, '店', 4, 'font-weight="bold"') + L.text(X(m.W) + 4, Y(m.H) - 4.6, '家', 4, 'font-weight="bold"');
  return L.svg(w, h, g);
}

/* ---------- 生徒用 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2.2mm">${body}</div>`;
const smallGrids = `<div style="display:flex;justify-content:space-between">${Array.from({ length: 8 }, () => `<div class="center">${city(SMALL, 8, { tags: false })}<div class="small" style="margin-top:1mm">＿＿＿＿</div></div>`).join('')}</div>`;

const s1 = `
<div class="rule"><h3>ルール　あなたはピザの配達員。店（左下）から家（右上）まで走る</h3>
<div class="row"><div class="col" style="gap:0.5mm">
<p>● <b>右（→）</b>か<b>上（↑）</b>にだけ進む（いちばん近い道）。</p>
<p>● 通る順番が1か所でもちがえば，<b>別の道</b>。</p>
<p>● 道は「→↑→→↑」のように矢印で書ける。</p>
<p>● <b>×の交差点は工事中</b>で，通れない。</p>
<p>● 今日の問い：<b>行き方は，全部で何通り？</b></p>
</div><div class="center" style="width:52mm">${city(EXAMPLE, 11, { route: EXAMPLE.route })}<p class="small">例：太い線は「→↑→→↑」</p></div></div></div>
<h2>ミッション①　2×2の町　道を全部見つけろ！</h2>
<p>太くなぞって，下に矢印で書こう（8個の町を全部使うとはかぎらない）。</p>
${smallGrids}
<p>全部で（　　　）通り。もれなく見つけるコツは？（　　　　　　　　　　　　　　　　　　　　　）</p>
<h2>ミッション②　丸に「そこまで何通り」を書け！</h2>
<div class="row"><div>${city(BIG, 15, { circles: true, nums: { '0,0': 1 }, r: 4.2 })}</div>
<div class="col" style="gap:1.5mm">
<p><b>(1)</b> 店の丸は「1」。店に近い丸から順に，<b>そこまで何通り</b>かを数えて書こう（①の答えも使える）。</p>
<p><b>(2)</b> <b>きまり発見！</b>　ある丸の数は，となりの丸の数とどんな関係？</p>${wr(19)}
<p><b>(3)</b> そうなる理由は？（その交差点に来る<b>直前</b>はどこ？）</p>${wr(19)}
<p><b>(4)</b> うめる前に勘で予想！ 家までは（　　　　）通り？<br>　　きまりを使って全部うめると（　　　　）通り！</p>
</div></div>
<p><b>(5)</b> ななめの列を左下から読むと，「1」「1，1」「1，2，1」……。次の2つの列は（　　　　　　）と（　　　　　　）。</p>
<p>　列の数の<b>合計</b>は　1，2，（　　），（　　），（　　）。どんなきまり？（　　　　　　　　　　　　　　）</p>`;

const stageBox = (title, m) => `<div class="center"><p><b>${title}</b></p>${city(m, 10.2, { circles: true, nums: { '0,0': 1 }, r: 3.2 })}<p>（　　　　）通り</p></div>`;
const PTS = { A: [2, 2], B: [1, 1], C: [1, 0] };          // ミッション⑤(2) でくらべる交差点
const s2 = `
<h2>ミッション③　工事中の町を走れ！（丸に数を書いて数える）</h2>
<p>×は通れない。川は<b>橋の所だけ</b>渡れる。★★★は<b>〒の交差点を必ず通る</b>。</p>
<div style="display:flex;justify-content:space-between;align-items:flex-start">
${stageBox('★ 通行止め', ST1)}
${stageBox('★★ 川（橋は2本）', ST2)}
${stageBox('★★★ 郵便局〒に寄る', ST3)}
</div>
<p><b>★★★の近道</b>：店→〒が（　　）通り，〒→家が（　　）通り。合わせた数は，式で書くと（　　　　　　　　）。</p>
<p class="box center"><b>ミッション④「工事屋 vs 配達屋」は対戦シート（3枚目）でやろう！</b></p>
<h2>ミッション⑤　名人への挑戦</h2>
<p><b>(1) 町の設計</b>：×をできるだけ<b>少なく</b>して，道がちょうど次の数になる町を作ろう（左下が店，右上が家。そこは×にできない）。</p>
<div style="display:flex;justify-content:space-between">${TARGETS.map(([t], i) => `<div class="center"><p><b>${i === 3 ? 'ボス ' : ''}${t}通り</b>　×（　）個</p>${city({ W: GAME.W, H: GAME.H }, 9, { circles: true, r: 2.4, tags: false })}</div>`).join('')}</div>
<p><b>(2)</b> 工事屋が最初に×にすると<b>いちばん効く</b>のは，たくさんの道が通る交差点。A・B・Cを通る道は何本？</p>
<div class="row"><div>${city({ W: GAME.W, H: GAME.H }, 9, { circles: true, r: 3, letters: PTS })}</div>
<div class="col">
<p>ヒント：（店からAまで何通り）と（Aから家まで何通り）を使う。</p>
${Object.keys(PTS).map(k => `<p>${k} を通る道：（　　　）×（　　　）＝（　　　）本</p>`).join('')}
<p>いちばん効くのは（　　）。まん中がいちばん，と言える？</p>
</div></div>
<p>ふり返り（ひとこと）：</p>${wr(5)}`;

const gameBoard = (n, g) => `<div class="center"><p><b>${n}試合目の${g}回戦</b><br>工事屋（　　　　）　配達屋（　　　　）</p>${city(GAME, 14, { circles: true, r: 4 })}<p>配達屋の得点　<span class="big">（　　　　）点</span></p></div>`;
const s3 = `
<div class="rule"><h3>ミッション④　対戦シート「工事屋 vs 配達屋」（2人で1枚）</h3>
<p>① まず配達屋が交差点を1つ選んで，丸の外側をもう1まわりかこむ（<b>◎＝工事禁止</b>。中には後で数を書く）。<br>② 次に工事屋が1つ選んで <b>×（工事中）</b>をかく。①②を<b>${GAME.rounds}回ずつ</b>くり返す。<br>
③ 店と家と，もう印がある交差点は選べない。<b>道が1本もなくなる×は置けない</b>（置き直し）。<br>
④ 終わったら丸に数を書いて道を数える。<b>残った道の数が配達屋の得点</b>。<br>
⑤ 役を交代して2回戦。得点が大きい人の勝ち（同じなら引き分け）。</p></div>
<div class="row" style="justify-content:space-around">${gameBoard(1, 1)}${gameBoard(1, 2)}</div>
<div class="row" style="justify-content:space-around">${gameBoard(2, 1)}${gameBoard(2, 2)}</div>
<p><b>作戦メモ</b>　工事屋のコツ・配達屋のコツを言葉で書こう。</p>${wr(22)}`;

/* ---------- 先生用 ---------- */
const bigNums = table(BIG);
const usedNums = m => { const c = table(m), bad = unusable(m), out = {}; for (const k in c) if (!bad.has(k)) out[k] = c[k]; return out; };
const ansStage = m => { const bad = unusable(m), nums = usedNums(m); return city(m, 7.2, { nums, hide: m.post ? bad : new Set(), r: 2.4 }); };
const throughNums = (() => { const o = {}; for (let x = 0; x <= GAME.W; x++) for (let y = 0; y <= GAME.H; y++) o[key(x, y)] = through(GAME.W, GAME.H, x, y); return o; })();
const BEST = Math.max(...Object.entries(throughNums).filter(([k]) => k !== '0,0' && k !== key(GAME.W, GAME.H)).map(([, v]) => v));
const BESTS = Object.entries(throughNums).filter(([, v]) => v === BEST).map(([k]) => k);
const R6 = routes(SMALL).map(s => s.replace(/R/g, '→').replace(/U/g, '↑'));

const t1 = `
<div class="box"><b>ねらい</b>　道順を「もれなく，重なりなく」数える。「直前は左か下のどちらか」に注目して<b>たし算で数える方法</b>（和の法則）を自分で見つけ，寄り道の問題で<b>かけ算</b>（積の法則）に気づく。中2の確率の「全部の場合を数える」の土台。<br><b>準備</b>　プリント（両面1枚）を1人1枚，対戦シート（3枚目）を2人に1枚。赤ペン（色えんぴつ）があると道が見やすい。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:20mm">時間</th><th>すること</th><th style="width:74mm">先生の声</th></tr>
<tr><td>0〜4分</td><td class="l">ルール説明。例の道を黒板で指でたどる。</td><td class="l">「近い道は何区間？」（3＋2＝5区間，どれも同じ）</td></tr>
<tr><td>4〜10分</td><td class="l">①（個人→ペアで確かめ）。</td><td class="l">「友だちとちがう道があった？」</td></tr>
<tr><td>10〜20分</td><td class="l">②。(2)(3)は班で話してから全体で共有。</td><td class="l">「数えなくても，となりを見れば分かる？」</td></tr>
<tr><td>20〜29分</td><td class="l">③。早い人は★★★の近道まで。</td><td class="l">「川では，どの丸にたすものがない？」</td></tr>
<tr><td>29〜42分</td><td class="l">④ 対戦シートで勝負（1回戦約4分，役を交代）。</td><td class="l">「その×で，道は何本へった？」</td></tr>
<tr><td>42〜48分</td><td class="l">⑤。(2)を全体で発表。</td><td class="l">「まん中がいちばん大事，は本当？」</td></tr>
<tr><td>48〜50分</td><td class="l">ふり返り。</td><td class="l">「数える道具が1つ増えたね」</td></tr></table>
<h2>答え　①②</h2>
<p><b>①</b> ${R6.length}通り：${R6.join('　')}。コツの例：はじめに→を選ぶ道と↑を選ぶ道に分ける／→2本が何番目かで決める。</p>
<div class="row"><div>${city(BIG, 13, { nums: bigNums, r: 3.7 })}</div><div class="col" style="gap:1.5mm">
<p><b>(2)</b> <b>左の丸の数＋下の丸の数</b>（左や下がないときは，ある方だけ。はしはすべて1）。</p>
<p><b>(3)</b> その交差点へは，左から来るか下から来るかの<b>どちらか一方</b>。だから2つをたせば，もれも重なりもない。</p>
<p><b>(4)</b> ${BIGT[key(BIG.W, BIG.H)]}通り。</p>
<p><b>(5)</b> 次の列は ${DIAG.slice(3).map(d => d.join('，')).join(' と ')}。合計は ${DIAG.map(SUM).join('，')}（<b>2倍ずつ</b>）。1つの丸の数は，右と上の2つの丸へ1回ずつ使われるから。</p>
<p class="small">（次の6番目の列は，町のはしで1か所欠けるので合計は31になる。聞かれたら「町がもっと広ければ32」。）</p>
</div></div>
<h2>盛り上げ方</h2>
<ul><li>①は「6つ全部見つけたペアから手をあげる」タイムアタックに。</li><li>②(4)は予想を何人かに言わせて黒板に書いてから数える。答えの${BIGT[key(BIG.W, BIG.H)]}通りは，たいてい予想よりずっと多くて声があがる。</li><li>④は勝ち残り戦にしてもよい。クラスの「配達屋の最高得点」「工事屋の最少記録」を黒板に残す。</li></ul>`;

const miniAns = (i) => { const m = { W: GAME.W, H: GAME.H, closed: FEW[i] }; return `<div class="center"><p><b>${TARGETS[i][0]}通り</b>（×${FEW[i].length}個）</p>${city(m, 7, { tags: false, nums: usedNums(m), r: 2.1 })}</div>`; };
const t2 = `
<h2>答え　③</h2>
<div style="display:flex;justify-content:space-between;align-items:flex-start">
<div class="center"><p><b>★ ${ST_COUNT[0]}通り</b></p>${ansStage(ST1)}</div>
<div class="center"><p><b>★★ ${ST_COUNT[1]}通り</b></p>${ansStage(ST2)}</div>
<div class="center"><p><b>★★★ ${ST_COUNT[2]}通り</b></p>${ansStage(ST3)}</div></div>
<p>★：×がなければ${count({ W: ST1.W, H: ST1.H })}通り。　★★：左の橋 ${BRIDGE[0].a}×${BRIDGE[0].c}＝${BRIDGE[0].n}，右の橋 ${BRIDGE[1].a}×${BRIDGE[1].c}＝${BRIDGE[1].n}，合計 ${ST_COUNT[1]}。<br>★★★の近道：店→〒が ${POST[0]}通り，〒→家が ${POST[1]}通り。前半のどの道にも後半の ${POST[1]}通りがつながるので <b>${POST[0]}×${POST[1]}＝${ST_COUNT[2]}</b>。</p>
<h2>④ 対戦の見どころ</h2>
<p>コンピュータで全部調べると，2人とも最善をつくせば得点は <b>${VALUE}点</b>（${GAME.rounds}回ずつ）。×をでたらめに置くと平均は約${Math.round(RANDOM)}点になるので，それより小さくできれば工事屋が上手，大きければ配達屋が上手。クラスの最高得点を黒板に書くと盛り上がる。作戦メモの例：工事屋「<b>通る道が多い</b>交差点をねらう」，配達屋「そこを<b>先に守る</b>」。</p>
<h2>⑤ 答え</h2>
<p><b>(1)</b> 次の例のほかにも答えがある。×の数はこれより少なくできない。</p>
<div style="display:flex;justify-content:space-between">${[0, 1, 2, 3].map(miniAns).join('')}</div>
<p><b>(2)</b> A：${C(4, 2)}×${C(4, 2)}＝${through(4, 4, 2, 2)}本，B：${C(2, 1)}×${C(6, 3)}＝${through(4, 4, 1, 1)}本，C：1×${C(7, 3)}＝${through(4, 4, 1, 0)}本。いちばん効くのは<b>B</b>。下の図は全部の交差点の「通る道の数」。</p>
<div class="row"><div>${city({ W: GAME.W, H: GAME.H }, 7.5, { nums: throughNums, r: 2.6 })}</div><div class="col">
<p>町全体でいちばん多いのは，まん中ではなく <b>Bの場所と，家の左下どなり（右${GAME.W - 1}・上${GAME.H - 1}）</b>で <b>${BEST}本</b>（全${count({ W: GAME.W, H: GAME.H })}本のうち）。<br>ここを×にすると，残りは ${count({ W: GAME.W, H: GAME.H })}－${BEST}＝${count({ W: GAME.W, H: GAME.H }) - BEST}本。</p></div></div>
<h2>つまずきと声かけ</h2>
<ul><li>道の「本数」と「区間の数」を混同 → 「今数えているのは，行き方の種類だね」。</li>
<li>×の交差点の先にも数をたしてしまう → 「×には何通りで行ける？」（0を書かせると安全）。</li>
<li>川の上の丸で，下の数をたしてしまう → 「橋がないところは，下から来られる？」。</li>
<li>×＋◎の対戦で数え間違い → 2人が別々に数えて，合わなければ店の近くから順に照らし合わせる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  for (const m of [SMALL, BIG, ST1, ST2, ST3, { W: GAME.W, H: GAME.H }, EXAMPLE]) assert(routes(m).length === count(m), '数え方が合わない ' + JSON.stringify(m));
  assert(count(SMALL) === 6 && new Set(routes(SMALL)).size === 6, '2×2');
  assert(routes(EXAMPLE).includes(EXAMPLE.route), '例の道');
  assert(BIGT[key(5, 4)] === 126 && count(BIG) === C(9, 4), '大きい町');
  assert(DIAG.map(SUM).join() === '1,2,4,8,16', 'ななめの和');
  assert(ST_COUNT[0] === 35 - through(4, 3, 2, 1), '★');
  assert(ST_COUNT[1] === SUM(BRIDGE.map(b => b.n)), '★★');
  assert(ST_COUNT[2] === POST[0] * POST[1], '★★★');
  for (let x = 0; x <= GAME.W; x++) for (let y = 0; y <= GAME.H; y++) assert(through(GAME.W, GAME.H, x, y) === routes({ W: GAME.W, H: GAME.H }).filter(s => { let a = 0, b = 0; if (x === 0 && y === 0) return true; for (const c of s) { if (c === 'R') a++; else b++; if (a === x && b === y) return true; } return false; }).length, 'through ' + x + y);
  assert(BEST === 40 && BESTS.sort().join('|') === '1,1|3,3', '通る道が多い交差点');
  TARGETS.forEach(([t, k], i) => assert(FEW[i] && FEW[i].length === k && count({ W: GAME.W, H: GAME.H, closed: FEW[i] }) === t, '設計 ' + t));
  assert(VALUE === 5, '対戦の値 ' + VALUE);
  assert(RANDOM > VALUE && RANDOM < 70, 'でたらめの平均 ' + RANDOM);
  assert(Object.values(PTS).map(([x, y]) => through(GAME.W, GAME.H, x, y)).join() === '36,40,35', 'A・B・C');
}

module.exports = {
  id: 'machi1', no: 21, title: '配達ゲーム 最短ルートの街', kind: '場合の数', grade: '中1〜', prep: '鉛筆（赤ペンがあると便利）',
  lead: '工事中の町を走り抜けろ。行き方は何通り？',
  student: [page(s1), page(s2), page(s3)], teacher: [page(t1), page(t2)], verify,
};
