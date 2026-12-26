/* 図形 no.24：立体の探偵（投影図・積み木・展開図） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ----------
   積み木の地図 h[r][c]：r は行（0＝手前の行「1」），c は列（0＝左の列「ア」） */
const COLS = ['ア', 'イ', 'ウ'], MAXH = 3;
/* ミッション① 見取図 → 3つの図 */
const B1 = [[1, 1, 0], [1, 2, 0], [3, 2, 2]];
const B2 = [[0, 0, 0], [1, 2, 1], [2, 3, 2]];
/* ミッション② 事件簿（答えが1つだけ） */
const CASE1 = { front: [3, 1, 2], right: [2, 2, 3], top: ['100', '110', '111'] };
const CASE2 = { front: [2, 1, 3], right: [3, 1, 2], total: 6 };
const CASE3 = { front: [2, 3, 1], right: [2, 1, 3], total: 8, towers: 4, empty: [2, 0] };
/* ミッション③ 最少と最多 */
const QA = { front: [3, 2, 3], right: [2, 3, 3], top: ['010', '111', '101'] };
const QB = { front: [3, 2, 3], right: [2, 3, 2] };
/* ミッション④ 建築家と探偵の塔のセット */
const SET = [3, 2, 2, 1, 1];
/* ミッション⑤ 展開図（文字の ■ が面） */
const NETS = { あ: ['.■..', '■■■■', '.■..'], い: ['■■■', '■■■'], う: ['■■■■', '■..■'], え: ['■■..', '.■■.', '..■■'], お: ['■■..', '■■■■'], か: ['■■■..', '..■■■'] };
const OPP = ['ア...', 'イウエオ', '...カ'];                 // 向かいの面をさがす展開図
const DICE = { net: ['.a..', 'bcde', '.f..'], given: { a: 1, b: 2, c: 3 } };   // さいころの展開図
const GRID11 = { cols: 26, rows: 12, cell: 7 };

/* ---------- 積み木の計算 ---------- */
const frontOf = h => [0, 1, 2].map(c => Math.max(h[0][c], h[1][c], h[2][c]));
const rightOf = h => h.map(row => Math.max(...row));
const topOf = h => h.map(row => row.map(v => (v ? '1' : '0')).join(''));
const total = h => h.flat().reduce((a, b) => a + b, 0);
const towers = h => h.flat().filter(v => v > 0).length;
const ALL = (() => { const a = []; for (let code = 0; code < (MAXH + 1) ** 9; code++) { let c = code; const h = [[], [], []]; for (let i = 0; i < 9; i++) { h[Math.floor(i / 3)].push(c % (MAXH + 1)); c = Math.floor(c / (MAXH + 1)); } a.push(h); } return a; })();
const same = (a, b) => a.join() === b.join();
const solve = q => ALL.filter(h => same(frontOf(h), q.front) && same(rightOf(h), q.right) && (!q.top || same(topOf(h), q.top)) && (q.total === undefined || total(h) === q.total) && (q.towers === undefined || towers(h) === q.towers) && (!q.empty || h[q.empty[0]][q.empty[1]] === 0));
const S1 = solve(CASE1), S2 = solve(CASE2), S3 = solve(CASE3);
const minmax = q => { const s = solve(q), mn = Math.min(...s.map(total)), mx = Math.max(...s.map(total)); return { mn, mx, minMaps: s.filter(h => total(h) === mn), maxMaps: s.filter(h => total(h) === mx) }; };
const A = minmax(QA), B = minmax(QB);

/* 建築家と探偵：うまく聞くと，最も悪くて何問で分かるか（正面・右の見え方でも分けて数える） */
function game() {
  const vals = [...SET]; while (vals.length < 9) vals.push(0);
  const maps = [];
  (function rec(rest, p) { if (!rest.length) { maps.push(p); return; } const used = new Set(); rest.forEach((v, i) => { if (used.has(v)) return; used.add(v); rec([...rest.slice(0, i), ...rest.slice(i + 1)], [...p, v]); }); })(vals, []);
  const groups = new Map();
  for (const m of maps) { const h = [m.slice(0, 3), m.slice(3, 6), m.slice(6)], k = frontOf(h).join('') + '/' + rightOf(h).join(''); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); }
  const memo = new Map();
  function depth(s) {
    if (s.length <= 1) return 0;
    const key = s.map(m => m.join('')).join(); if (memo.has(key)) return memo.get(key);
    let best = 99;
    for (let i = 0; i < 9; i++) {
      const br = new Map(); for (const m of s) { if (!br.has(m[i])) br.set(m[i], []); br.get(m[i]).push(m); }
      if (br.size < 2) continue;
      let w = 0; for (const b of br.values()) { w = Math.max(w, depth(b)); if (w + 1 >= best) break; }
      best = Math.min(best, w + 1);
    }
    memo.set(key, best); return best;
  }
  /* tall：正面も右も「3・2・1」か「3・2・2」に見える組 */
  const tallView = v => ['321', '322'].includes([...v].sort().reverse().join(''));
  let worst = 0, maxSize = 0, tall = 99, other = 0; for (const [k, g] of groups) { const d = depth(g); worst = Math.max(worst, d); maxSize = Math.max(maxSize, g.length); if (k.split('/').every(tallView)) tall = Math.min(tall, d); else other = Math.max(other, d); }
  return { maps: maps.length, worst, maxSize, tall, other };
}
const GAME = game();

/* ---------- 展開図の計算 ---------- */
const cellsOf = rows => rows.flatMap((s, y) => [...s].map((ch, x) => (ch === '.' ? null : [x, y, ch])).filter(Boolean));
/* 1つの面から折っていって，各面の向き（法線）を求める */
function fold(cells) {
  const neg = v => v.map(a => -a), at = new Map(cells.map(c => [c[0] + ',' + c[1], c])), done = new Map();
  const todo = [[cells[0], [0, 0, -1], [1, 0, 0], [0, 1, 0]]];
  while (todo.length) {
    const [c, n, r, d] = todo.pop(), k = c[0] + ',' + c[1];
    if (done.has(k)) continue; done.set(k, { ch: c[2], n });
    for (const [dx, dy, nn, nr, nd] of [[1, 0, r, neg(n), d], [-1, 0, neg(r), n, d], [0, 1, d, r, neg(n)], [0, -1, neg(d), r, n]]) {
      const nx = at.get((c[0] + dx) + ',' + (c[1] + dy)); if (nx) todo.push([nx, nn, nr, nd]);
    }
  }
  return [...done.values()];
}
const isNet = cells => { const f = fold(cells); return f.length === 6 && new Set(f.map(x => x.n.join())).size === 6; };
const opposite = rows => { const f = fold(cellsOf(rows)); return f.map(a => [a.ch, f.find(b => b.n.every((v, i) => v === -a.n[i])).ch]); };
/* 6つの正方形をつないだ形を全部（回転・裏返しは同じ）作る */
function hexominoes() {
  const norm = cs => { const mx = Math.min(...cs.map(c => c[0])), my = Math.min(...cs.map(c => c[1])); return cs.map(c => [c[0] - mx, c[1] - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
  const canon = cs => { const vs = []; for (let k = 0; k < 8; k++) vs.push(norm(cs.map(([x, y]) => { let p = k & 4 ? [-x, y] : [x, y]; for (let i = 0; i < (k & 3); i++) p = [-p[1], p[0]]; return p; }))); return vs.sort((a, b) => { const s = JSON.stringify(a), t = JSON.stringify(b); return s < t ? -1 : s > t ? 1 : 0; })[0]; };
  let set = new Map([['[[0,0]]', [[0, 0]]]]);
  for (let n = 2; n <= 6; n++) {
    const next = new Map();
    for (const cs of set.values()) for (const [x, y] of cs) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (cs.some(c => c[0] === x + dx && c[1] === y + dy)) continue;
      const c = canon([...cs, [x + dx, y + dy]]); next.set(JSON.stringify(c), c);
    }
    set = next;
  }
  return [...set.values()];
}
const HEX = hexominoes();
const NETS11 = HEX.filter(cs => isNet(cs.map(([x, y]) => [x, y, '■']))).map(cs => { const w = Math.max(...cs.map(c => c[0])) + 1, h = Math.max(...cs.map(c => c[1])) + 1; return w >= h ? cs : cs.map(([x, y]) => [y, x]); });
const DANS = (() => { const pairs = Object.fromEntries(opposite(DICE.net)), out = { ...DICE.given }; for (const k in DICE.given) out[pairs[k]] = 7 - DICE.given[k]; return out; })();

/* ---------- 図 ---------- */
/* 見取図：手前の右ななめ上から見る。画面の右下が x（列），右上が y（おく） */
const C30 = Math.sqrt(3) / 2;
const proj = (s, x, y, z) => [(x + y) * C30 * s, -(z + (y - x) / 2) * s];
function solids(h, s) {
  const faces = [], cubes = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let z = 0; z < h[r][c]; z++) cubes.push([c, r, z]);
  cubes.sort((a, b) => (a[0] - a[1] + a[2]) - (b[0] - b[1] + b[2]));
  const P = (x, y, z) => proj(s, x, y, z);
  for (const [x, y, z] of cubes) {
    faces.push({ fill: '#fff', cell: [y, x, z + 1], pts: [P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)] });
    faces.push({ fill: '#d6d6d6', pts: [P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)] });
    faces.push({ fill: '#999', pts: [P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)] });
  }
  return faces;
}
function iso(h, s = 9) {
  const P = (x, y, z) => proj(s, x, y, z);
  const minX = 0, maxX = 6 * C30 * s, minY = -(3 + 1.5) * s, maxY = 1.5 * s;
  const ox = 5 - minX, oy = 2 - minY, W = maxX - minX + 10, H = maxY - minY + 9;
  const mv = pts => pts.map(([x, y]) => [x + ox, y + oy]);
  let g = '';
  for (let i = 0; i <= 3; i++) { const a = mv([P(i, 0, 0), P(i, 3, 0)]), b = mv([P(0, i, 0), P(3, i, 0)]); g += L.line(...a[0], ...a[1], 'stroke="#666" stroke-width="0.3"') + L.line(...b[0], ...b[1], 'stroke="#666" stroke-width="0.3"'); }
  for (const f of solids(h, s)) g += L.poly(mv(f.pts), `fill="${f.fill}" stroke-width="0.4"`);
  const [fx, fy] = mv([P(1.5, -0.9, 0)])[0], [rx, ry] = mv([P(3.9, 1.5, 0)])[0];
  g += L.text(fx - 2, fy + 2, '正面↗', 3.6, 'font-weight="bold"') + L.text(rx + 2, ry + 2, '↖右', 3.6, 'font-weight="bold"');
  return L.svg(W, H, g);
}
/* 真上から見た地図。vals: 数を書く（null は空欄），fill: ぬる */
function map(cell, { vals = null, top = null, labels = true, mark = null } = {}) {
  const pl = labels ? 5 : 0.5, W = cell * 3 + pl + 0.5, H = cell * 3 + (labels ? 5.5 : 1);
  let g = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = pl + c * cell, y = 0.5 + (2 - r) * cell, on = top && top[r][c] === '1';
    g += L.rect(x, y, cell, cell, `fill="${on ? '#aaa' : '#fff'}"`);
    if (vals) g += L.text(x + cell / 2, y + cell / 2, vals[r][c], cell * 0.55, `font-weight="bold" fill="${vals[r][c] ? '#000' : '#999'}"`);
    if (mark && mark[0] === r && mark[1] === c) g += L.text(x + cell / 2, y + cell / 2, '空', cell * 0.5);
  }
  if (labels) for (let i = 0; i < 3; i++) g += L.text(pl + (i + 0.5) * cell, cell * 3 + 3.4, COLS[i], 3.2) + L.text(2, 0.5 + (2.5 - i) * cell, i + 1, 3.2);
  return L.svg(W, H, g);
}
/* 横から見た図。hs: 3列の高さ（null なら空欄の方眼） */
function view(cell, hs, labs) {
  const W = cell * 3 + 1, H = cell * MAXH + 5.5; let g = '';
  for (let c = 0; c < 3; c++) for (let z = 0; z < MAXH; z++) g += L.rect(0.5 + c * cell, 0.5 + (MAXH - 1 - z) * cell, cell, cell, `fill="${hs && z < hs[c] ? '#aaa' : '#fff'}"`);
  g += L.line(0, 0.5 + MAXH * cell, W, 0.5 + MAXH * cell, 'stroke-width="0.8"');
  for (let i = 0; i < 3; i++) g += L.text(0.5 + (i + 0.5) * cell, cell * MAXH + 3.4, labs[i], 3.2);
  return L.svg(W, H, g);
}
const titled = (t, fig) => `<div class="center"><p class="small" style="line-height:1.35"><b>${t}</b></p>${fig}</div>`;
const three = (cell, { top, front, right }) => [
  top !== undefined ? titled('真上から', map(cell, { top })) : '',
  titled('正面から', view(cell, front, COLS)),
  titled('右から', view(cell, right, ['1', '2', '3'])),
].join('');
/* 展開図 */
function net(rows, cell, { show = {}, ox = 0.5 } = {}) {
  const cs = cellsOf(rows), W = Math.max(...rows.map(s => s.length)), H = rows.length;
  let g = '';
  for (const [x, y, ch] of cs) g += L.rect(ox + x * cell, 0.5 + y * cell, cell, cell, 'fill="#fff" stroke-width="0.45"') + (show[ch] !== undefined ? L.text(ox + (x + 0.5) * cell, 0.5 + (y + 0.5) * cell, show[ch], cell * 0.55, 'font-weight="bold"') : '');
  return L.svg(W * cell + 1, H * cell + 1, g);
}
function squared({ cols, rows, cell }, shapes = []) {
  let g = '';
  for (let i = 0; i <= cols; i++) g += L.line(0.5 + i * cell, 0.5, 0.5 + i * cell, 0.5 + rows * cell, 'stroke="#aaa" stroke-width="0.2"');
  for (let j = 0; j <= rows; j++) g += L.line(0.5, 0.5 + j * cell, 0.5 + cols * cell, 0.5 + j * cell, 'stroke="#aaa" stroke-width="0.2"');
  for (const [cs, x0, y0] of shapes) for (const [x, y] of cs) g += L.rect(0.5 + (x0 + x) * cell, 0.5 + (y0 + y) * cell, cell, cell, 'fill="#ccc" stroke-width="0.4"');
  return L.svg(cols * cell + 1, rows * cell + 1, g);
}

/* ---------- 生徒用 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2mm">${body}</div>`;
const F = (n = 4) => `（${'　'.repeat(n)}）`;
const flex = (inner, just = 'space-between', align = 'flex-end') => `<div style="display:flex;justify-content:${just};align-items:${align};gap:3mm">${inner}</div>`;
const EXH = [[1, 0, 0], [2, 1, 0], [3, 2, 1]];

const s1 = `
<div class="rule"><h3>ルール　3×3の台に立方体の積み木を積む（1マスに0〜${MAXH}個。宙にはうかせない）</h3>
<p>列は左から<b>ア・イ・ウ</b>，行は手前から<b>1・2・3</b>。探偵は3つの方向から見た図をたよりに，建物の正体をあばく。</p>
${flex(`${titled('見取図（例）', iso(EXH, 5.6))}${titled('真上から', map(6, { top: topOf(EXH) }))}${titled('正面から', view(6, frontOf(EXH), COLS))}${titled('右から（左が手前）', view(6, rightOf(EXH), ['1', '2', '3']))}`, 'space-around', 'center')}
<p class="small">横から見た図は，重なった中で<b>いちばん高いところ</b>が見える。</p></div>
<h2>ミッション①　見取図から3つの図をぬろう（全員クリア！）</h2>
<div class="row">${[B1, B2].map((h, i) => `<div class="col center" style="gap:1mm"><p><b>建物${i + 1}</b>　　積み木は全部で（　　）個</p>${iso(h, 7)}${flex(`${titled('真上から', map(7))}${titled('正面から', view(7, null, COLS))}${titled('右から', view(7, null, ['1', '2', '3']))}`, 'center')}</div>`).join('')}</div>
<h2>ミッション②　事件簿　― 図に高さの数を書き，建物を特定せよ ―</h2>
${[['★ 事件1', CASE1, '手がかりは3つの図だけ。'], ['★★ 事件2', CASE2, `手がかり：積み木は全部で<b>${CASE2.total}個</b>。`]].map(([t, q, clue]) => flex(`<div style="width:44mm"><p><b>${t}</b></p><p class="small">${clue}</p></div>${three(7, q)}${titled('推理（数を書く）', map(9))}`, 'space-between', 'center')).join('')}`;

const s2 = `
${flex(`<div style="width:44mm"><p><b>★★★ 事件3</b></p><p class="small">手がかり：全部で<b>${CASE3.total}個</b>。積み木があるマスは<b>${CASE3.towers}か所</b>。<b>${COLS[CASE3.empty[1]]}の${CASE3.empty[0] + 1}</b>のマスは空き。</p></div>${three(7, CASE3)}${titled('推理（数を書く）', map(9))}`, 'space-between', 'center')}
<h2>ミッション③　犯人は1人じゃない！　積み木の数は，最少何個？ 最多何個？</h2>
${[['★★ 現場A', QA, true], ['★★★ 現場B（真上の図がない）', QB, false]].map(([t, q]) => `<p><b>${t}</b></p>${flex(`${three(7, q)}${titled('最少（　　）個', map(9))}${titled('最多（　　）個', map(9))}`, 'space-between', 'flex-end')}`).join('')}
<p><b>きまり</b>　最多にするには，各マスに（　　　　　　　　　　　　　　　　　　　　）だけ積む。<br>　　　　最少にするコツは？（同じ高さの列と行に注目）</p>${wr(9)}
<h2>ミッション④　対戦「建築家 vs 探偵」（2人または2対2）</h2>
<div class="box small" style="line-height:1.55">
① <b>建築家</b>は，自分のプリントの設計図に<b>3段を1本，2段を2本，1段を2本</b>（合計9個）の塔を別々のマスにかく（ひみつ。途中で変えない）。<br>
② 建築家は「正面」と「右」から見た高さを教える。探偵はボードの□に書く（下は列ごと，右は行ごと）。<br>
③ 探偵は「<b>イの2は何段？</b>」のように1マスずつ聞く。聞いた回数に「正」の字。分かったら「わかった！」と全部のマスを書く。<br>
④ 合っていれば終了。ちがえば回数に<b>＋2</b>して続ける。交代して，<b>回数が少ないほうが勝ち</b>（同じなら引き分け）。</div>
<div id="boards" style="display:flex;justify-content:space-between;align-items:flex-end;gap:2mm">${[1, 2].map(n => `${titled(`${n}回戦　設計図`, map(8))}${titled('探偵ボード', board(9))}<div class="small" style="width:17mm;line-height:1.4">質問<br>（正の字）<div class="write" style="height:18mm"></div>計（　）回</div>`).join('')}</div>`;
/* 探偵ボード：下に列の高さ，右に行の高さを書く□ */
function board(cell) {
  const pl = 5, W = pl + cell * 4 + 2.5, H = cell * 4 + 6.5; let g = '';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g += L.rect(pl + c * cell, 0.5 + (2 - r) * cell, cell, cell, 'fill="#fff" stroke-width="0.45"');
  for (let i = 0; i < 3; i++) {
    g += L.rect(pl + i * cell + 1.2, 3 * cell + 2, cell - 2.4, cell - 2.4, 'rx="1" stroke-dasharray="1 0.7"') + L.text(pl + (i + 0.5) * cell, 4 * cell + 3.6, COLS[i], 3);
    g += L.rect(pl + 3 * cell + 2, 0.5 + (2 - i) * cell + 1.2, cell - 2.4, cell - 2.4, 'rx="1" stroke-dasharray="1 0.7"') + L.text(2, 0.5 + (2.5 - i) * cell, i + 1, 3);
  }
  return L.svg(W, H, g);
}

const nets6 = Object.entries(NETS).map(([k, rows]) => `<div style="width:60mm;height:27mm;display:flex;align-items:center;gap:2mm"><b style="font-size:13pt">${k}</b>${net(rows, 8)}</div>`).join('');
const s3 = `
<h2>ミッション⑤　展開図の探偵</h2>
<p><b>(1)</b> 組み立てると<b>立方体になる</b>のはどれ？ まず予想して○をつけ，理由が言えないものは切って確かめよう。</p>
<div style="display:flex;flex-wrap:wrap;justify-content:space-between">${nets6}</div>
<p>立方体になる：${F(8)}　　ならない理由の例：${F(12)}</p>
<div class="row" style="align-items:center">
<div class="col" style="gap:1mm"><p><b>(2)</b> 組み立てたとき，<b>向かい合う</b>面は？</p>${net(OPP, 10, { show: Object.fromEntries([...'アイウエオカ'].map(c => [c, c])) })}<p>アと（　）　　イと（　）　　ウと（　）</p></div>
<div class="col" style="gap:1mm"><p><b>(3)</b> さいころは向かい合う面の目の和が<b>7</b>。空いた面に数を書こう。</p>${net(DICE.net, 10, { show: DICE.given })}</div></div>
<h2>ミッション⑥　名人：立方体の展開図を全部見つけろ！</h2>
<p>まわしたり裏返したりして重なる形は<b>同じ</b>と数える。全部で${F(3)}種類見つけた。　★5種類 ★★8種類 ★★★全部！</p>
${squared(GRID11)}
<p>ふり返り（見えないところを見ぬくコツ）：</p>${wr(14)}`;

/* ---------- 先生用 ---------- */
const ansViews = h => flex(`${titled('真上', map(6, { top: topOf(h) }))}${titled('正面', view(6, frontOf(h), COLS))}${titled('右', view(6, rightOf(h), ['1', '2', '3']))}`, 'center');
const ansMap = (t, h) => titled(t, map(7.5, { vals: h }));
const t1 = `
<div class="box"><b>ねらい</b>　立体を平面の図（投影図・展開図）に表し，平面の図から立体を思いうかべる。「横から見た図は各列の最大値」に気づき，<b>最多・最少を理由をつけて</b>説明する。中1「空間図形」の投影図・展開図につながる。<br><b>準備</b>　鉛筆。あれば班に立方体の積み木10個ほど（消しゴムやサイコロでもよい）。⑤の確かめ用に方眼紙とはさみ。3枚目まで印刷。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:20mm">時間</th><th>すること</th><th style="width:66mm">先生の声</th></tr>
<tr><td>0〜4分</td><td class="l">ルールと3つの図の見方。積み木で例を1つ作って見せる。</td><td class="l">「右に回りこむと，手前はどっちに見える？」</td></tr>
<tr><td>4〜11分</td><td class="l">①。ペアで答え合わせ。</td><td class="l">「かくれた積み木は図に出る？」</td></tr>
<tr><td>11〜21分</td><td class="l">②事件簿。分かった人は理由を説明。</td><td class="l">「このマスは，なぜその高さに決まるの？」</td></tr>
<tr><td>21〜31分</td><td class="l">③最少と最多。現場Bは班で。</td><td class="l">「1本の塔で2つの役をさせられる？」</td></tr>
<tr><td>31〜41分</td><td class="l">④対戦（2回戦）。</td><td class="l">「どのマスを聞くと，いちばん分かる？」</td></tr>
<tr><td>41〜49分</td><td class="l">⑤展開図。早い班は⑥。</td><td class="l">「底の面を決めて，折っていくと？」</td></tr>
<tr><td>49〜50分</td><td class="l">ふり返り。</td><td class="l">「図の外にあることを推理できたね」</td></tr></table>
<h2>答え　①</h2>
${[B1, B2].map((h, i) => flex(`<p style="width:36mm"><b>建物${i + 1}</b>　${total(h)}個</p>${ansViews(h)}`, 'flex-start', 'center')).join('')}
<h2>答え　②事件簿（どれも建物は1つだけ）</h2>
${flex(`${ansMap('事件1', S1[0])}${ansMap('事件2', S2[0])}${ansMap('事件3', S3[0])}<div class="small" style="width:88mm"><p><b>1</b> 真上でぬってあるマスは，どれも「正面の高さ」と「右の高さ」の<b>小さいほう</b>になる。</p><p><b>2</b> 高さ3・2・1の列と行が1つずつあり，${CASE2.total}個では交わるマスに1本ずつしか置けない。</p><p><b>3</b> 3段はイの3に決まる。アの2段は，アの3が空きなのでアの1。残りは2か所で3個：ウの2に1個，イの1に2個。</p></div>`, 'flex-start', 'center')}`;

const nets11 = (() => { const out = []; let x = 0, y = 0, rowH = 0; for (const cs of NETS11) { const w = Math.max(...cs.map(c => c[0])) + 1, h = Math.max(...cs.map(c => c[1])) + 1; if (x + w > 31) { x = 0; y += rowH + 1; rowH = 0; } out.push([cs, x, y]); x += w + 1; rowH = Math.max(rowH, h); } return { cols: 31, rows: y + rowH, out }; })();
const t2 = `
<h2>答え　③</h2>
<p><b>現場A</b>　最少 ${A.mn}個（例。ほかにもある）・最多 ${A.mx}個　　<b>現場B</b>　最少 ${B.mn}個・最多 ${B.mx}個</p>
${flex(`${ansMap(`A 最少${A.mn}`, A.minMaps[0])}${ansMap(`A 最多${A.mx}`, A.maxMaps[0])}${ansMap(`B 最少${B.mn}`, B.minMaps[0])}${ansMap(`B 最多${B.mx}`, B.maxMaps[0])}`, 'space-around', 'center')}
<p><b>最多</b>：各マスに「その列の正面の高さ」と「その行の右の高さ」の<b>小さいほう</b>を積む（それより高いと図からはみ出る）。<br><b>最少</b>：同じ高さの列と行は，<b>交わるマスの塔1本で両方</b>をかねる。あまった列・行には，その高さの塔を1本ずつ。ほかのマスは，真上の図があれば1個，なければ0個。</p>
<h2>④ 対戦の見どころ</h2>
<p class="small">塔の置き方は${GAME.maps.toLocaleString('en-US')}通り。正面と右が同じになる建物は最大${GAME.maxSize}通りあるが，<b>じょうずに聞けば，どんな建物でも${GAME.worst}問以内</b>で分かる（コンピュータで全部確かめた）。コツは「答えがいろいろ考えられるマス」を聞くこと。建築家のコツは，<b>正面も右も「3・2・1」か「3・2・2」</b>（順番は自由）<b>に見える置き方</b>（探偵は最悪${GAME.tall}問かかる。ほかの見え方なら${GAME.other}問以内）。</p>
<h2>答え　⑤</h2>
<div class="row" style="align-items:center"><div class="col" style="gap:1mm">
<p><b>(1)</b> 立方体になる：<b>${Object.keys(NETS).filter(k => isNet(cellsOf(NETS[k]))).join('・')}</b>。ならない形は，面が重なったり（う），4つの正方形が「田」の字になってうまく折れなかったり（い・お）する。</p>
<p><b>(2)</b> ${opposite(OPP).filter(([a]) => 'アイウ'.includes(a)).sort((p, q) => 'アイウ'.indexOf(p[0]) - 'アイウ'.indexOf(q[0])).map(([a, b]) => `${a}と${b}`).join('，')}</p>
<p><b>(3)</b> 右の図。</p></div>${net(DICE.net, 8, { show: DANS })}</div>
<p><b>⑥</b> 全部で<b>${NETS11.length}種類</b>（6つの正方形をつないだ形${HEX.length}種類のうち）。</p>
${squared({ cols: nets11.cols, rows: nets11.rows, cell: 5 }, nets11.out)}
<h2>つまずきと声かけ</h2>
<ul class="small">
<li>右から見た図が左右逆 → 「自分が右に回ったら，手前の行は右手？左手？」。下の1・2・3と合わせる。</li>
<li>横から見た図に積み木の<b>個数の合計</b>をぬる → 「重なっている分は見える？」。いちばん高い塔だけ。</li>
<li>③の現場Aで最少を作るとき，残りのぬってあるマスの「1個」を忘れる → 「真上の図でぬってあるマスは？」。</li></ul>
<p class="small"><b>盛り上げ方</b>　事件簿は「解決した班から，名探偵として推理を発表」。④は勝ち残り戦にして，最少質問の記録を黒板に残す。</p>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(ALL.length === 4 ** 9, '全部の建物');
  /* 見取図で全部のマスの上の面（または床）が半分より多く見える */
  const inside = (p, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  for (const h of [B1, B2, EXH]) {
    const faces = solids(h, 1);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const own = h[r][c] ? faces.findIndex(f => f.cell && f.cell[0] === r && f.cell[1] === c && f.cell[2] === h[r][c]) : -1;
      let seen = 0, n = 0;
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const p = proj(1, c + (i + 0.513) / 7, r + (j + 0.479) / 7, h[r][c]); n++; if (!faces.slice(own + 1).some(f => inside(p, f.pts))) seen++; }
      assert(seen / n >= 0.45, `見取図で隠れる ${JSON.stringify(h)} ${r},${c} ${(seen / n).toFixed(2)}`);
    }
  }
  assert(S1.length === 1 && S2.length === 1 && S3.length === 1, `事件の答えは1つ ${S1.length},${S2.length},${S3.length}`);
  assert(S1[0].every((row, r) => row.every((v, c) => v === (CASE1.top[r][c] === '1' ? Math.min(CASE1.front[c], CASE1.right[r]) : 0))), '事件1の解説');
  assert(S2[0].flat().filter(v => v).sort().join() === '1,2,3', '事件2の解説');
  const s3 = S3[0]; assert(s3[2][1] === 3 && s3[0][0] === 2 && s3[1][2] === 1 && s3[0][1] === 2 && CASE3.empty.join() === '2,0', '事件3の解説');
  /* 手がかりはどれも必要 */
  for (const drop of ['total', 'towers', 'empty']) assert(solve({ ...CASE3, [drop]: undefined }).length > 1, '事件3の手がかり ' + drop);
  assert(solve({ front: CASE2.front, right: CASE2.right }).length > 1, '事件2');
  for (const [q, m] of [[QA, A], [QB, B]]) {
    assert(m.mx > m.mn, '幅');
    assert(m.maxMaps.length === 1 && m.maxMaps[0].every((row, r) => row.every((v, c) => v === (!q.top || q.top[r][c] === '1' ? Math.min(q.front[c], q.right[r]) : 0))), '最多＝小さいほう');
  }
  assert(A.mn === 11 && A.mx === 16 && B.mn === 10 && B.mx === 20, `最少最多 ${A.mn},${A.mx},${B.mn},${B.mx}`);
  assert(GAME.maps === 3780 && GAME.worst === 6 && GAME.tall === 6 && GAME.other === 4, '対戦 ' + JSON.stringify(GAME));
  assert(HEX.length === 35 && NETS11.length === 11, `展開図 ${HEX.length} ${NETS11.length}`);
  for (const rows of Object.values(NETS)) assert(cellsOf(rows).length === 6 && fold(cellsOf(rows)).length === 6, '6面がつながる');
  const shape = cs => { const vs = []; for (let k = 0; k < 8; k++) { const q = cs.map(([x, y]) => { let p = k & 4 ? [-x, y] : [x, y]; for (let i = 0; i < (k & 3); i++) p = [-p[1], p[0]]; return p; }); const mx = Math.min(...q.map(c => c[0])), my = Math.min(...q.map(c => c[1])); vs.push(q.map(c => (c[0] - mx) + ':' + (c[1] - my)).sort().join()); } return vs.sort()[0]; };
  assert(new Set(Object.values(NETS).map(rows => shape(cellsOf(rows)))).size === 6, '⑤の6つは別の形');
  assert(Object.keys(NETS).filter(k => isNet(cellsOf(NETS[k]))).join('') === 'あえか', '立方体になる展開図 ' + Object.keys(NETS).filter(k => isNet(cellsOf(NETS[k]))).join(''));
  assert(isNet(cellsOf(OPP)) && isNet(cellsOf(DICE.net)), '⑤の展開図');
  assert(Object.keys(DANS).length === 6 && Object.values(DANS).sort().join() === '1,2,3,4,5,6', 'さいころ');
  assert(GRID11.cell >= 7, '方眼の大きさ');
}

module.exports = {
  id: 'rittai1', no: 24, title: '立体の探偵', kind: '図形', grade: '中1〜', prep: '鉛筆（積み木・はさみがあると楽しい）',
  lead: '3方向の図から，かくれた建物を推理せよ',
  student: [page(s1), page(s2), page(s3)], teacher: [page(t1), page(t2)], verify,
};
