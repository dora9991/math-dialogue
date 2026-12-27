const L = require('../lib.cjs');

/* ───── 盤と光 ─────
 * g: 行の文字列の配列（上の行から）。'.'空き '/' '\' 鏡 '#' 黒ますブロック
 * 番号は左上から時計回り：上の辺 1..W，右の辺，下の辺（右→左），左の辺（下→上） */
const dims = g => [g[0].length, g.length];
function entry(W, H, n) {
  if (n <= W) return [n - 1, 0, 0, 1];
  if (n <= W + H) return [W - 1, n - W - 1, -1, 0];
  if (n <= 2 * W + H) return [W - (n - W - H), H - 1, 0, -1];
  return [0, H - (n - 2 * W - H), 1, 0];
}
function exitNo(W, H, c, r) { if (r < 0) return c + 1; if (c >= W) return W + r + 1; if (r >= H) return W + H + (W - c); return 2 * W + H + (H - r); }
function trace(g, n) {
  const [W, H] = dims(g); let [c, r, dc, dr] = entry(W, H, n); let k = 0; const cells = [], turns = []; let guard = 0;
  while (c >= 0 && c < W && r >= 0 && r < H) {
    const v = g[r][c]; cells.push(r * W + c); turns.push([c, r]);
    if (v === '#') return { exit: null, k, cells, turns };
    if (v === '/') { [dc, dr] = [-dr, -dc]; k++; } else if (v === '\\') { [dc, dr] = [dr, dc]; k++; }
    c += dc; r += dr; if (++guard > 1000) throw new Error('光が止まらない');
  }
  return { exit: exitNo(W, H, c, r), k, cells, turns };
}
const put = (g, list) => g.map((row, r) => row.split('').map((ch, c) => { const m = list.find(x => x[0] === r && x[1] === c); return m ? m[2] : ch; }).join(''));

/* ───── 図 ───── */
function board(g, { cell = 10, S = null, G = null, stars = [], pts = null, path = null, added = [], nums = true } = {}) {
  const [W, H] = dims(g), pad = 7, w = W * cell + pad * 2, h = H * cell + pad * 2;
  const X = c => pad + c * cell, Y = r => pad + r * cell; let b = '';
  for (let i = 0; i <= W; i++) b += L.line(X(i), Y(0), X(i), Y(H), 'stroke="#888" stroke-width="0.25"');
  for (let j = 0; j <= H; j++) b += L.line(X(0), Y(j), X(W), Y(j), 'stroke="#888" stroke-width="0.25"');
  b += L.rect(X(0), Y(0), W * cell, H * cell, 'stroke-width="0.5"');
  const numPos = n => { const [c, r, dc, dr] = entry(W, H, n); const cx = X(c) + cell / 2, cy = Y(r) + cell / 2; return [cx - dc * (cell / 2 + 3.6), cy - dr * (cell / 2 + 3.6)]; };
  if (nums) for (let n = 1; n <= 2 * W + 2 * H; n++) {
    const [x, y] = numPos(n);
    if (n === S) b += L.circle(x, y, 2.7, 'fill="#000"') + L.text(x, y, n, 3, 'fill="#fff" font-weight="bold"');
    else if (n === G) b += L.circle(x, y, 2.9, 'stroke-width="0.45"') + L.circle(x, y, 2.2, 'stroke-width="0.35"') + L.text(x, y, n, 2.7, 'font-weight="bold"');
    else b += L.text(x, y, n, 2.7, 'fill="#333"');
  }
  g.forEach((row, r) => row.split('').forEach((v, c) => {
    const x = X(c), y = Y(r), isNew = added.some(a => a[0] === r && a[1] === c);
    if (v === '#') b += L.rect(x + 0.7, y + 0.7, cell - 1.4, cell - 1.4, 'fill="#555" stroke="none"');
    if (v === '/' || v === '\\') {
      const [x1, y1, x2, y2] = v === '/' ? [x + cell * 0.13, y + cell * 0.87, x + cell * 0.87, y + cell * 0.13] : [x + cell * 0.13, y + cell * 0.13, x + cell * 0.87, y + cell * 0.87];
      if (isNew) b += L.circle(x + cell / 2, y + cell / 2, cell * 0.47, 'stroke-dasharray="0.8 0.6" stroke-width="0.3"');
      b += L.line(x1, y1, x2, y2, 'stroke-width="1.25" stroke-linecap="round"');
    }
  }));
  stars.forEach((s, i) => {
    const x = X(s % W) + cell / 2, y = Y((s / W) | 0) + cell / 2;
    if (pts) b += L.text(x - cell * 0.14, y, '★', cell * 0.52) + L.text(x + cell * 0.27, y + cell * 0.14, pts[i], cell * 0.38, 'font-weight="bold"');
    else b += L.text(x, y, '★', cell * 0.62);
  });
  if (path != null) {
    const t = trace(g, path), [c0, r0, dc0, dr0] = entry(W, H, path);
    const p = [[X(c0) + cell / 2 - dc0 * cell / 2, Y(r0) + cell / 2 - dr0 * cell / 2], ...t.turns.map(([c, r]) => [X(c) + cell / 2, Y(r) + cell / 2])];
    if (t.exit != null) { const [c1, r1, dc1, dr1] = entry(W, H, t.exit), ex = [X(c1) + cell / 2 - dc1 * cell / 2, Y(r1) + cell / 2 - dr1 * cell / 2]; p.push(ex); }
    b += L.poly(p, 'stroke="#c00" stroke-width="0.8" stroke-dasharray="1.6 0.9"', false);
  }
  return L.svg(w, h, b);
}

/* ───── 問題データ ───── */
const EX = ['....', '.\\..', '....', '.\\..'];   // ルールの例
const EXIN = 15;
const M1 = ['...\\..', './\\.\\.', '.\\../\\', '......', '..\\/./', './....'];
const M1IN = [11, 22, 4, 15, 3];
const M2 = { g: ['//.....\\', '.\\\\//../', '........', '/..\\..\\.', '..\\/..\\.', '/../.../', '\\.../../', '........'],
  stars: [61, 41, 21, 19, 3, 32, 36, 8, 46, 20, 18, 22], pts: [3, 3, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1] };
const PZ = [
  { name: '①', n: 1, cell: 9, g: ['\\.\\.', '.\\..', '#...', '....'], S: 1, G: 2, stars: [1], sol: [[1, 2, '/']] },
  { name: '②', n: 2, cell: 9, g: ['/..\\.', '.#.\\.', '.....', '.....', '.#...'], S: 7, G: 13, stars: [22, 16], sol: [[3, 0, '\\'], [3, 2, '\\']] },
  { name: '③', n: 3, cell: 9, g: ['..\\..', '/....', '.....', '..#..', '.#...'], S: 19, G: 18, stars: [6, 1], sol: [[0, 0, '/'], [1, 2, '/'], [2, 0, '/']] },
  { name: '④ ラスボス', n: 4, cell: 8.3, g: ['...#..', '...../', '.#....', '\\.....', '..#...', '...\\/.'], S: 6, G: 17, stars: [21, 12, 31], sol: [[1, 0, '/'], [1, 3, '\\'], [1, 4, '/'], [3, 1, '\\']] },
];
const passes = (g, S, G, stars) => { const t = trace(g, S); if (t.exit !== G) return false; const set = new Set(t.cells); return stars.every(x => set.has(x)); };
function solveAll(p) {
  const [W] = dims(p.g), free = [];
  p.g.forEach((row, r) => row.split('').forEach((v, c) => { if (v === '.' && !p.stars.includes(r * W + c)) free.push([r, c]); }));
  const h = p.g.map(r => r.split('')), sols = [], chosen = [];
  (function rec(i, left) {
    if (!left) { if (passes(h, p.S, p.G, p.stars)) sols.push(chosen.slice()); return; }
    for (let j = i; j <= free.length - left; j++) {
      const [r, c] = free[j];
      for (const m of ['/', '\\']) { h[r][c] = m; chosen.push([r, c, m]); rec(j + 1, left - 1); chosen.pop(); }
      h[r][c] = '.';
    }
  })(0, p.n);
  return sols;
}
const score = n => { const set = new Set(trace(M2.g, n).cells); return M2.stars.reduce((a, s, i) => a + (set.has(s) ? M2.pts[i] : 0), 0); };
const SC = Array.from({ length: 32 }, (_, i) => score(i + 1));
const BEST = Math.max(...SC), BESTIN = SC.map((v, i) => v === BEST ? i + 1 : 0).filter(Boolean);

/* ───── 生徒用 ───── */
const mini = m => { // 鏡1まいの曲がり方
  let b = L.rect(2, 2, 14, 14, 'stroke="#888"');
  b += m === '/' ? L.line(3.5, 14.5, 14.5, 3.5, 'stroke-width="1.3" stroke-linecap="round"') : L.line(3.5, 3.5, 14.5, 14.5, 'stroke-width="1.3" stroke-linecap="round"');
  b += L.arrow(-4 + 4, 9, 8.6, 9, 'stroke-width="0.7"');
  b += m === '/' ? L.arrow(9, 9, 9, 0.2, 'stroke-width="0.7"') : L.arrow(9, 9, 9, 17.8, 'stroke-width="0.7"');
  return `<svg width="14mm" height="14mm" viewBox="0 0 18 18" style="margin:0">${b}</svg>`;
};
const exT = trace(EX, EXIN);
const rule = `<div class="rule"><h3>ルール（30秒でわかる）</h3><div class="row" style="align-items:center">
<div class="col" style="flex:1.25;gap:1mm">
<p>① <b>光の矢</b>は，番号のところから盤へまっすぐ入る。</p>
<p>② マスの中の<b>鏡（／ か ＼）</b>に当たると，はね返って<b>90°曲がる</b>。</p>
<p>③ 外に出たらおわり。出たところの番号が<b>出口</b>。</p>
<p>④ 黒いマス■に当たると，光は消える。</p>
<div class="row" style="align-items:center;gap:3mm;margin-top:1mm">${mini('/')}${mini('\\')}<p class="small">鏡に<b>当たる角</b>と<b>はね返る角</b>は<br>どちらも45°（<b>反射の法則</b>）。</p></div>
</div>
<div class="center">${board(EX, { cell: 7.2, path: EXIN, S: EXIN, G: exT.exit })}<p class="small">例：${EXIN}番（●）から入ると，<b>${exT.k}回</b>はね返って<br><b>${exT.exit}番</b>（◎）から出る。</p></div>
</div></div>`;

const p1 = `${rule}
<h2>ミッション1　光を追いかけろ（まず全員クリア）</h2>
<div class="row" style="gap:6mm">
<div>${board(M1, { cell: 8 })}</div>
<div class="col">
<table class="t"><tr><th>入口</th><th>出口</th><th>はね返った回数</th></tr>${M1IN.map(n => `<tr style="height:7.4mm"><td><b>${n}</b></td><td></td><td>　　　回</td></tr>`).join('')}</table>
<p class="small">定規で線を引く。鏡のマスでは，マスの<b>まん中</b>で曲げる。<br>終わった人は，下の「きまり」を自分でためして調べよう。</p>
</div></div>
<div class="box"><h3>きまりを見つけた！（書けたら，ミッション2以降で得をする）</h3>
<p>① ある光の<b>出口</b>の番号から，こんどは光を入れると，どこから出る？　→</p>
<div class="write" style="height:6mm"></div>
<p>② ちがう2つの番号から入れた光が，同じ番号から出ることは（　ある・ない　）。そのわけ：</p>
<div class="write" style="height:6.5mm"></div>
<p>③ 左右の辺から入って<b>上下の辺</b>から出る光の，はね返った回数は（　偶数・奇数　）。</p></div>
<h2>ミッション2　★とり勝負（班で対戦）</h2>
<div class="row" style="gap:5mm">
<div>${board(M2.g, { cell: 7, stars: M2.stars, pts: M2.pts })}</div>
<div class="col" style="gap:1.5mm">
<p class="small">① 順番に，入口の番号を<b>1つ</b>言う（考えるのは10秒）。<br>② 言った人が光をたどって線を引く。<br>③ 通った★の横の数の<b>合計</b>が点（同じ★を2回通っても1回分。前の人が通った★も点になる）。<br>④ 使った線の<b>入口と出口</b>の番号は，もう選べない。<br>⑤ 1人2回ずつ（2人なら3回）。合計が大きい人の勝ち（同点は引き分け）。</p>
<table class="t"><tr><th style="width:30%">名前</th><th>番号→点</th><th>番号→点</th><th>番号→点</th><th>合計</th></tr>${'<tr style="height:6.8mm"><td></td><td>　→</td><td>　→</td><td>　→</td><td></td></tr>'.repeat(4)}</table>
<p class="small">全員おわったら：この盤の<b>最高点</b>は何番の入口？（　　　　）番</p>
</div></div>`;

const pzBox = p => `<div class="col center" style="gap:0.5mm"><p><b>${p.name}</b>　鏡を<b>${p.n}枚</b>かきたせ</p>${board(p.g, { cell: p.cell, S: p.S, G: p.G, stars: p.stars })}</div>`;
const blank = (g, label) => `<div class="center"><p class="small"><b>${label}</b></p>${board(g, { cell: 7 })}</div>`;
const BL = Array(6).fill('......');
const p2 = `<h2>ミッション3　鏡を置いてねらい撃て（ここから本気）</h2>
<div class="box small">● の番号から光を入れて，<b>★を全部通り</b>，<b>◎ の番号から出る</b>ように，鏡（／か＼）を<b>決まった枚数</b>だけかきたそう。★・■・鏡があるマスには置けない。光が同じマスを2回通ってもよい。<br><b>こまったら</b>：◎ の側からも光を逆向きにたどってみよう（きまり①が使える）。</div>
<div class="row">${pzBox(PZ[0])}${pzBox(PZ[1])}</div>
<div class="row">${pzBox(PZ[2])}${pzBox(PZ[3])}</div>
<h2>ミッション4　問題を作って，出し合え</h2>
<div class="row" style="gap:3mm">${blank(BL, '① 自分用（答え）')}${blank(BL, '② 相手に出す用')}
<div class="col small" style="gap:1mm"><p>左の盤に鏡を<b>2〜4枚</b>と，好きな数の■をかく。</p><p>入口●を決めて光をたどり，通った<b>鏡のないマス</b>に★を2〜3こ，出口に◎をつける。</p><p>右の盤に<b>■・★・●・◎だけ</b>を写し，「鏡は（　）枚」と書いて交換。</p><p>条件をみたせば，答えとちがう置き方でも<b>正解</b>。</p></div></div>
<p>ふり返り：今日いちばん「なるほど」と思ったのは</p><div class="write" style="height:9mm"></div>`;

/* ───── 先生用 ───── */
const scoreRow = (a, b) => `<tr><th>入口</th>${SC.slice(a, b).map((_, i) => `<td>${a + i + 1}</td>`).join('')}</tr><tr><th>点</th>${SC.slice(a, b).map(v => `<td>${v === BEST ? '<b>' + v + '</b>' : v}</td>`).join('')}</tr>`;
const posName = ([r, c, m]) => `上から${r + 1}行目・左から${c + 1}列目に${m === '/' ? '／' : '＼'}`;
const t1 = `<div class="box small"><b>ねらい</b>：反射の法則（当たる角＝はね返る角）を使って光の道を追う。「逆向きにたどると同じ道」という性質（可逆性）を，遊びの中で見つけて言葉にし，問題を解く道具にする。中1の図形の移動や，偶数・奇数の考えにもつながる。<br><b>準備</b>：プリント（両面1枚），鉛筆，定規。消しゴム必須。色ペンがあると道が見やすい。</div>
<table class="t"><tr><th style="width:18mm">分</th><th>活動</th><th>先生の動き</th></tr>
<tr><td>0〜4</td><td class="l">ルール。例の図を指でたどる</td><td class="l">黒板に5×5をかき，1回だけ全員で実演</td></tr>
<tr><td>4〜13</td><td class="l">ミッション1（5本の光）</td><td class="l">「鏡のまん中で曲げる」を机間で確認</td></tr>
<tr><td>13〜18</td><td class="l">きまり①②③を班で話す</td><td class="l">①の答えを1班に言わせ，全員でためす</td></tr>
<tr><td>18〜28</td><td class="l">ミッション2（★とり勝負）</td><td class="l">班の最高点を黒板に書き，学級最高を競わせる</td></tr>
<tr><td>28〜40</td><td class="l">ミッション3（①→④）</td><td class="l">解けた人に「どこから考えた？」と聞く</td></tr>
<tr><td>40〜48</td><td class="l">ミッション4（作問・交換）</td><td class="l">早い組は黒板に出題させる</td></tr>
<tr><td>48〜50</td><td class="l">ふり返り</td><td class="l">「帰りの道は行きと同じ」でしめる</td></tr></table>
<h3>ミッション1の答え</h3>
<table class="t"><tr><th>入口</th>${M1IN.map(n => `<td>${n}</td>`).join('')}</tr><tr><th>出口</th>${M1IN.map(n => `<td>${trace(M1, n).exit}</td>`).join('')}</tr><tr><th>回数</th>${M1IN.map(n => `<td>${trace(M1, n).k}</td>`).join('')}</tr></table>
<div class="row"><div>${board(M1, { cell: 7, path: M1IN[4], S: M1IN[4] })}<p class="small center">いちばん長い ${M1IN[4]}番の道（自分で交差する）</p></div>
<div class="col small"><p><b>きまり①</b>：出口から入れると，<b>もとの入口から出る</b>。鏡の曲がり方は，行きと帰りがちょうど逆になるから（同じ道を逆にたどる）。</p>
<p><b>きまり②</b>：<b>ない</b>。同じ出口に出るなら，その出口から逆にたどった道は1本に決まるので，入口も同じになる。だから（■のない盤では）番号は2つずつのペアになる。</p>
<p><b>きまり③</b>：<b>奇数</b>。1回はね返るごとに「横向き⇔たて向き」が入れかわる。横で入り，たてで出るには奇数回。左右の辺に出るなら偶数回。</p></div></div>
<h3>ミッション2の点（全入口）</h3>
<table class="t small">${scoreRow(0, 16)}${scoreRow(16, 32)}</table>
<p class="small">最高は <b>${BEST}点</b>（${BESTIN.join('番と')}番。この2つは同じ道のペア）。はね返りは${trace(M2.g, BESTIN[0]).k}回。ペアの番号はいつも同じ点になる。</p>`;
const t2 = `<h3>ミッション3の答え（どれも置き方は1通り。赤の点線が光の道）</h3>
<div class="row">${PZ.slice(0, 2).map(p => `<div class="col center" style="gap:0.5mm"><p class="small"><b>${p.name}</b></p>${board(put(p.g, p.sol), { cell: 8, S: p.S, G: p.G, stars: p.stars, added: p.sol, path: p.S })}<p class="small">${p.sol.map(posName).join('<br>')}</p></div>`).join('')}</div>
<div class="row">${PZ.slice(2).map(p => `<div class="col center" style="gap:0.5mm"><p class="small"><b>${p.name}</b></p>${board(put(p.g, p.sol), { cell: 8, S: p.S, G: p.G, stars: p.stars, added: p.sol, path: p.S })}<p class="small">${p.sol.map(posName).join('<br>')}</p></div>`).join('')}</div>
<p class="small">（点線の丸が，かきたす鏡）</p>
<div class="box small"><h3>つまずきと声かけ</h3>
<ul><li>鏡で曲がる向きをまちがえる → 「鏡の線のかたむきに合わせて曲がるよ」。右へ進む光は，／に当たると上へ，＼に当たると下へ。</li>
<li>鏡のないマスで曲げてしまう → 「曲がっていいのは鏡のマスだけ」。</li>
<li>③④で手が止まる → 「まず，鏡を置かないと光はどこへ行く？」「★に行くには，光はどのマスで曲がればいい？」</li>
<li>④が解けない → ●側と◎側の両方から線をのばし，「2本の線が出会える場所」をさがす。</li></ul></div>
<div class="box small"><h3>盛り上げ方</h3>
<ul><li>ミッション2の前に「この盤の最高点は何点だと思う？」と予想させる。${BEST}点の道は長いので，黒板でたどって見せると盛り上がりやすい。</li>
<li>③④は「ヒントカード」として，鏡1枚の場所だけを教えてもよい。</li>
<li>作った問題がいちばん解かれなかった人を「光の番人」にする。</li></ul></div>`;

module.exports = {
  id: 'laser1', no: 1, title: 'レーザービーム迷路', kind: 'レーザー', grade: '中1〜', prep: '鉛筆・定規',
  lead: '鏡で曲がる光の出口を当て，鏡を置いてねらい撃て',
  student: [p1, p2], teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    // 全部の盤で：逆向きは同じ道，反射回数の偶奇
    for (const g of [EX, M1, M2.g, ...PZ.map(p => put(p.g, p.sol))]) {
      const [W, H] = dims(g), N = 2 * W + 2 * H, horiz = n => (n > W && n <= W + H) || n > 2 * W + H;
      for (let n = 1; n <= N; n++) {
        const t = trace(g, n); if (t.exit == null) continue;
        ok(trace(g, t.exit).exit === n, '逆向きが合わない'); ok(t.exit !== n, '入口に戻る');
        ok((horiz(n) !== horiz(t.exit)) === (t.k % 2 === 1), '反射回数の偶奇がちがう');
      }
    }
    ok(exT.exit != null && exT.k === 2, '例は2回反射にする');
    ok(new Set(M1IN.flatMap(n => [n, trace(M1, n).exit])).size === 2 * M1IN.length, 'ミッション1の番号が重なる');
    ok(BESTIN.length === 2 && trace(M2.g, BESTIN[0]).exit === BESTIN[1], '最高点がペア1つでない');
    ok(M2.stars.length === new Set(M2.stars).size && M2.stars.every(s => M2.g[(s / 8) | 0][s % 8] === '.'), '★の位置');
    for (const p of PZ) {
      const sols = solveAll(p); ok(sols.length === 1, `${p.name} の答えが${sols.length}通り`);
      const key = l => l.map(x => x.join(',')).sort().join(';'); ok(key(sols[0]) === key(p.sol), `${p.name} の答えが本文とちがう`);
      ok(!passes(p.g, p.S, p.G, p.stars), `${p.name} は鏡なしで解けている`);
    }
  },
};
