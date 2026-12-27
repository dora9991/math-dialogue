/* 直線でしずめろ！座標の戦艦ゲーム（一次関数）。
 * 盤・砲撃の式・パズル・ゲームの長さの見つもりは，すべてここのデータと同じルールから計算する。 */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly } = L;

/* ───── ルールの数 ───── */
const R = 3;                       /* 点は −3〜3 */
const AS = [-2, -1, 0, 1, 2];      /* 傾き */
const BS = [-3, -2, -1, 0, 1, 2, 3]; /* 切片 */
const FLEET = 3, MAXT = 12;
const PTS = []; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) PTS.push([x, y]);
const on = (p, a, b) => p[1] === a * p[0] + b;
const count = (ships, a, b) => ships.filter(p => on(p, a, b)).length;
const LINES = AS.flatMap(a => BS.map(b => ({ a, b, m: Uint8Array.from(PTS, p => on(p, a, b) ? 1 : 0) })));
const M = v => (v < 0 ? '－' : '') + Math.abs(v);
const eq = (a, b) => { const ax = a === 0 ? '' : (a === 1 ? '' : a === -1 ? '－' : M(a)) + 'x'; return 'y＝' + (!ax ? M(b) : ax + (b ? (b > 0 ? '＋' : '－') + Math.abs(b) : '')); };
const pt = p => `(${M(p[0])}，${M(p[1])})`;

/* ───── 推理パズル（1人用） ───── */
const PUZ = [
  { ships: [[1, 1]], shots: [[1, 0], [-1, 2]] },
  { ships: [[0, 3], [1, -1]], shots: [[-2, 3], [-1, 3], [-2, 1], [1, -2]] },
  { ships: [[-2, 2], [-1, 3], [0, 1]], shots: [[0, 3], [1, 1], [-2, 1], [1, -2], [-1, 0], [-2, -2]] },
].map(z => ({ ...z, reps: z.shots.map(([a, b]) => [a, b, count(z.ships, a, b)]) }));
function combos(k) { const out = []; const rec = (s, cur) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = s; i < PTS.length; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); } }; rec(0, []); return out; }
const solutions = (k, reps) => combos(k).map(c => c.map(i => PTS[i])).filter(s => reps.every(([a, b, n]) => count(s, a, b) === n));
const EX = { ships: [[-2, -1], [1, 2], [2, -2]], a: 1, b: 1 }; /* ルールの例 */

/* ───── ゲームの長さの見つもり（コンピュータ対戦） ───── */
function makeSim(seed0) {
  let seed = seed0;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, ri = n => Math.floor(rnd() * n);
  const N = PTS.length, ALL = combos(FLEET);
  const fleet = () => { const s = new Set(); while (s.size < FLEET) s.add(ri(N)); return [...s]; };
  const num = (l, s) => s.reduce((c, p) => c + l.m[p], 0);
  /* style: easy＝式は適当・0の線は消す，mid＝残りの点が多い線を選ぶ，best＝ありえる置き方を全部考える */
  function play(ships, style) {
    const out = new Uint8Array(N), tried = new Uint8Array(N), used = new Set(), shots = [];
    let hit = 0, set = style === 'best' ? ALL : null;
    for (let t = 1; t <= 60; t++) {
      let li;
      if (style === 'easy') { do li = ri(LINES.length); while (used.has(li)); }
      else {
        let best = -1, cand = [];
        LINES.forEach((l, i) => {
          if (used.has(i)) return;
          let e = 0;
          if (style === 'mid') { for (let p = 0; p < N; p++) if (l.m[p] && !out[p] && !tried[p]) e++; }
          else { const h = [0, 0, 0, 0]; for (const s of set) h[l.m[s[0]] + l.m[s[1]] + l.m[s[2]]]++; for (const v of h) if (v) e -= v / set.length * Math.log(v / set.length); }
          if (e > best + 1e-9) { best = e; cand = [i]; } else if (e > best - 1e-9) cand.push(i);
        });
        li = cand[ri(cand.length)];
      }
      used.add(li);
      const l = LINES[li], n = num(l, ships);
      shots.push([l, n]);
      if (set) set = set.filter(s => num(l, s) === n);
      if (n === 0) for (let p = 0; p < N; p++) if (l.m[p]) out[p] = 1;
      let best = -1, cand = [];
      const freq = set ? new Float64Array(N) : null;
      if (set) for (const s of set) for (const p of s) freq[p]++;
      for (let p = 0; p < N; p++) {
        if (tried[p] || (!set && out[p])) continue;
        let sc = 0;
        if (set) sc = freq[p];
        else for (const [m, c] of shots) if (m.m[p] && c > 0) {
          if (style === 'easy') { sc++; continue; }
          let rest = 0, got = 0; for (let q = 0; q < N; q++) if (m.m[q]) { if (!out[q] && !tried[q]) rest++; if (tried[q] && ships.includes(q)) got++; }
          sc += (c - got) / Math.max(rest, 1);
        }
        if (sc > best) { best = sc; cand = [p]; } else if (sc === best) cand.push(p);
      }
      const target = cand[ri(cand.length)];
      tried[target] = 1;
      const h = ships.includes(target);
      if (set) set = set.filter(s => s.includes(target) === h);
      if (h) hit++; else out[target] = 1;
      if (hit === FLEET) return t;
    }
    return 61;
  }
  return (style, games) => {
    const t = []; for (let g = 0; g < games; g++) t.push(Math.min(play(fleet(), style), play(fleet(), style)));
    t.sort((x, y) => x - y);
    return { games, med: t[Math.floor(games / 2)], q10: t[Math.floor(games * 0.1)], q90: t[Math.floor(games * 0.9)], within: Math.round(t.filter(v => v <= MAXT).length / games * 100) };
  };
}
let SIM = null;
function sims() {
  if (!SIM) { const run = makeSim(20260); SIM = [['式を適当に選ぶ（0の線は消す）', run('easy', 2000)], ['残りの点が多い直線を選ぶ', run('mid', 2000)], ['ありえる置き方をすべて考える（名人）', run('best', 100)]]; }
  return SIM;
}

/* ───── 盤 ───── */
/* 直線のうち，盤の中の部分 */
function segment(a, b) {
  let x0 = -R, x1 = R;
  if (a) { const u = (-R - b) / a, v = (R - b) / a; x0 = Math.max(x0, Math.min(u, v)); x1 = Math.min(x1, Math.max(u, v)); }
  return [[x0, a * x0 + b], [x1, a * x1 + b]];
}
function board(cell, { ships = [], lines = [], title = '' } = {}) {
  const pad = 5.6, top = title ? 5 : 0, w = 2 * R * cell + pad * 2, X = x => pad + (x + R) * cell, Y = y => top + pad + (R - y) * cell;
  let s = title ? text(w / 2, 2.6, title, 3.5, 'font-weight="bold"') : '';
  for (let i = -R; i <= R; i++) {
    s += line(X(i), Y(R), X(i), Y(-R), 'stroke="#aaa" stroke-width="0.2"') + line(X(-R), Y(i), X(R), Y(i), 'stroke="#aaa" stroke-width="0.2"');
    s += text(X(i), Y(-R) + 3.5, M(i), 2.6) + text(X(-R) - 3.3, Y(i), M(i), 2.6);
  }
  s += line(X(-R), Y(0), X(R), Y(0), 'stroke="#666" stroke-width="0.45"') + line(X(0), Y(R), X(0), Y(-R), 'stroke="#666" stroke-width="0.45"');
  for (const p of PTS) s += circle(X(p[0]), Y(p[1]), 0.55, 'fill="#000" stroke="none"');
  for (const [a, b, dashed] of lines) { const [p, q] = segment(a, b); s += line(X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), 'stroke-width="0.75"' + (dashed ? ' stroke-dasharray="1.6 1.2"' : '')); }
  for (const p of ships) s += circle(X(p[0]), Y(p[1]), Math.min(2.1, cell * 0.28), 'fill="#000" stroke="#000"');
  return svg(w, top + 2 * R * cell + pad * 2, s);
}
const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;

/* ───── 生徒用 ───── */
const repTable = reps => `<table class="t" style="font-size:9.2pt;line-height:1.3;width:44mm"><tr><th>砲撃</th><th style="width:12mm">数</th></tr>${reps.map(([a, b, n]) => `<tr><td>${eq(a, b)}</td><td><b>${n}</b></td></tr>`).join('')}</table>`;
const puzzle = (i, label) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:1mm"><div style="font-weight:bold">${label}　船は${PUZ[i].ships.length}隻</div>${board(7.4)}${repTable(PUZ[i].reps).replace('<table class="t" style="', '<table class="t" style="margin:0 auto;')}<div style="font-size:9.4pt">船の場所：${PUZ[i].ships.map(() => '(　 ，　 )').join(' ')}</div></div>`;

const p1 = `
<div class="rule" style="padding:1.5mm 3mm"><h3 style="margin:0">ルール　相手の「船」の場所を，直線の砲撃で推理して沈めろ！（2人対戦）</h3>
<div class="row" style="align-items:center;gap:3mm">
<div class="col" style="gap:0.6mm;font-size:9.6pt;line-height:1.55">
<p>● はじめに，自分の海の点に<b>船を3隻</b>（●）かくす。別々の点。</p>
<p>● 自分の番は，①②の順。<br>
<b>① 砲撃</b>：「y＝<i>a</i>x＋<i>b</i>」と言う。<br>　<i>a</i> は <b>－2，－1，0，1，2</b> から，<i>b</i> は <b>－3〜3の整数</b>から選ぶ。<br>　相手は<b>直線の上にある船の数</b>を答える（沈んだ船も数える）。<br>
<b>② 魚雷</b>：点を1つ言う。相手は「命中」か「はずれ」。命中した船は沈む<br>　（沈んだ点にまた撃つと「はずれ」）。</p>
<p>● 3隻沈めたら勝ち。<b>先攻が沈めきったら，後攻はあと1回</b>（後攻も沈めきれば引き分け）。</p>
<p>● 12回ずつで終わらなければ，沈めた数が多い人の勝ち（同じは引き分け）。</p>
<p>● 最後に海を見せ合う。数の答えまちがいは負け（両方なら引き分け）。</p></div>
<div style="flex:none;text-align:center">${board(8.2, { ships: EX.ships, lines: [[EX.a, EX.b]] })}<div class="small" style="line-height:1.35">例：砲撃「${eq(EX.a, EX.b)}」<br>直線の上の船は2隻 → <b>「2！」</b><br>かき方：(0，<i>b</i>)から右へ1，上へ<i>a</i></div></div></div></div>
<h2>ミッション1　訓練：砲撃の記録から，船を見つけ出せ！</h2>
<p class="small">直線をかいて考えよう。「数が0」の直線の上の点には ×。船がいる点には ●。</p>
<div class="row" style="gap:1mm;align-items:flex-start">${puzzle(0, '訓練①')}${puzzle(1, '訓練②')}${puzzle(2, '訓練③')}</div>
<h2>ミッション2　作戦会議（式で考えると強くなる！）</h2>
<div class="box" style="line-height:2;font-size:9.8pt">
<p>① 訓練①の2本の式を連立方程式として解くと　x＝${blanks(12)}，y＝${blanks(12)}</p>
<p>② 点(2，－1)を通る砲撃の式を全部　${blanks(68)}</p>
<p>③ 船は3隻。傾きが同じで切片がちがう2本の「数」の和が3。わかることは？　${blanks(46)}</p>
<p>④ わたしの必勝の作戦：${blanks(125)}</p></div>`;

const log = () => `<table class="t" style="font-size:8pt;line-height:1.2;width:58mm"><tr><th style="width:5mm">回</th><th>砲撃の式</th><th style="width:7mm">数</th><th style="width:13mm">魚雷</th><th style="width:7mm">命中</th></tr>${Array.from({ length: MAXT }, (_, i) => `<tr><td style="height:4.55mm;padding:0">${i + 1}</td><td style="text-align:left;padding:0 0.6mm">y＝　　x＋</td><td></td><td>(　,　)</td><td></td></tr>`).join('')}</table>`;
const game = title => `<h2>${title}　<span style="font-size:9.5pt;font-weight:normal">相手（　　　　　）　先攻・後攻　　勝・負・分</span></h2>
<div style="display:flex;justify-content:space-between;align-items:flex-start">${board(8.2, { title: '自分の海（かくす）' })}${board(8.2, { title: '敵の海（推理する）' })}<div style="padding-top:1mm">${log()}</div></div>`;

const p2 = `
${game('ミッション3　対戦・第1戦')}
${game('ミッション4　リベンジ・第2戦')}
<p class="small">第2戦の前に，作戦④を書き直そう。先攻と後攻を入れかえる。</p>
<h2>ミッション5　推理パズルを作って，出題しよう（船は2隻）</h2>
<div class="row" style="align-items:center;gap:4mm"><div style="flex:none">${board(7)}</div>
<div style="flex:none"><table class="t" style="font-size:9pt;line-height:1.3;width:50mm"><tr><th>砲撃の式</th><th style="width:12mm">数</th></tr>${[1, 2, 3, 4].map(() => '<tr><td style="height:6.5mm;text-align:left">y＝</td><td></td></tr>').join('')}</table></div>
<div class="col small" style="line-height:1.7"><p>2隻の場所は，ノートや手のひらで<b>かくして</b>決める。友だちは，この盤に直線をかいて解く。</p><p>全部の数に合う<b>別の答え</b>を友だちが見つけたら，作った人の負け！</p></div></div>
<div class="box small">ふり返り：直線の式を使うと，${blanks(120)}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜6分', 'ルール。黒板の盤で1回実演（先生が船をかくし，代表が砲撃と魚雷を1回ずつ）。直線のかき方を確認。'],
  ['6〜16分', 'ミッション1。訓練①は全員（連立方程式と同じ）。②③は班で相談してよい。'],
  ['16〜20分', 'ミッション2（作戦会議）。③の答えを全体で確認してから対戦へ。'],
  ['20〜34分', 'ミッション3（第1戦）。ついたてに教科書を立てる。終わらなければ34分で区切り，沈めた数で勝敗。早く終わったペアはミッション5。'],
  ['34〜46分', '作戦④を書き直して，ミッション4（第2戦）。時間で区切り，沈めた数で勝敗。'],
  ['46〜50分', '作戦を2〜3人が発表 → ふり返り。ミッション5は早いペアや宿題に。'],
];
const t1 = () => {
  const s = sims();
  return `
<div class="box"><b>ねらい</b>：一次関数 y＝ax＋b の傾き・切片と直線の位置を，手を動かして何度も結びつける。直線の上にある点＝式を満たす点。2直線の交点＝連立方程式の解。傾きが同じ直線は平行（交わらない）。<br>
<b>準備</b>：このプリント（両面1枚），鉛筆，定規。ついたて代わりの教科書。中2の一次関数（グラフ）を学んだあと。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>ゲームの長さ（コンピュータに対戦させた結果）</h2>
<table class="t" style="font-size:9pt"><tr><th>撃ち方</th><th style="width:30mm">決着までの回数<br>（中央値）</th><th style="width:34mm">8割がこの範囲</th><th style="width:26mm">12回以内に<br>決着する割合</th><th style="width:18mm">試合数</th></tr>${s.map(([n, v]) => `<tr><td class="l">${n}</td><td>${v.med}回ずつ</td><td>${v.q10}〜${v.q90}回</td><td>${v.within}%</td><td>${v.games}</td></tr>`).join('')}</table>
<p class="small">1人の1回（砲撃→答え→魚雷）を約1分とすると，2人で1回ずつ約2分。<b>${s[1][1].med}回ずつで約${Math.round(s[1][1].med * 2 * 0.8)}〜${s[1][1].med * 2}分</b>がめやす。時間が足りなければ「時間で区切って，沈めた数」で決める。船は2隻にすると短くなる。</p>
<h2>もめないための確認</h2>
<ul class="small"><li>数えるのは<b>盤の中の点</b>にある船だけ。沈んだ船も，最初に置いた場所で数える（前の記録がくるわないように）。</li>
<li>言い方は「ワイ イコール マイナス2エックス プラス1」。聞いた人は式をくり返してから数える。</li>
<li>a，b が約束の外なら言い直す（回は進まない）。同じ直線をもう一度撃ってもよいが，得はない。</li></ul>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>傾きが負の直線を逆向きにかく →「右へ1進むと，y はいくつ変わる？」</li>
<li>切片を x 軸でとる →「b は x＝0 のときの y。どの軸の上？」</li>
<li>数が0なのに何もしない →「その直線の上の点には，船は…？　×をつけよう」</li>
<li>数える側の見落とし →「自分の船の座標を式に代入して確かめよう。y と ax＋b は同じ？」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>「1回の砲撃で2以上」が出たら大声で「ヒット！」。クラスで勝ち3点・引き分け1点のリーグ戦にする。</li>
<li>先生対クラス全員の1戦を黒板でやると，代入で確かめる場面が自然に出る。</li></ul>`;
};
const answerCell = (i, note) => `<div class="row" style="align-items:center;gap:3mm"><div style="flex:none">${board(7, { ships: PUZ[i].ships, lines: PUZ[i].reps.map(([a, b, n]) => [a, b, n === 0]) })}</div><div class="col small" style="line-height:1.65"><p style="font-size:10pt"><b>訓練${'①②③'[i]}　答え：${PUZ[i].ships.map(pt).join('，')}</b></p>${note}</div></div>`;
const t2 = () => `
<h2>ミッション1の答え（どれも1通り。点線は「数が0」の直線）</h2>
${answerCell(0, `<p>船は1隻で，2本の直線の両方の上にある → <b>交点</b>。</p><p>y＝x と y＝－x＋2 の連立方程式を解くと x＝1，y＝1。</p>`)}
${answerCell(1, `<p>① ${eq(-2, 3)}（1）と ${eq(-2, 1)}（1）は平行で，合計2。船はこの2本の上だけ。</p><p>② ${eq(-1, 3)}（1）の船は ${eq(-2, 3)} との交点 <b>(0，3)</b>（${eq(-2, 1)} との交点は盤の外）。</p><p>③ ${eq(1, -2)}（1）の船は ${eq(-2, 1)} との交点 <b>(1，－1)</b>（もう一方との交点は整数の点ではない）。</p>`)}
${answerCell(2, `<p>① ${eq(-2, 1)}（2）と ${eq(-2, -2)}（1）は合計3。船はこの2本の上だけ。</p><p>② ${eq(0, 3)}（1）→ 2本の上で y＝3 の点は <b>(－1，3)</b> だけ。</p><p>③ ${eq(1, -2)} は0。だから (1，－1) に船はない。${eq(-1, 0)}（1）の船は，(1，－1) か (－2，2) なので <b>(－2，2)</b>。</p><p>④ ${eq(-2, -2)} は1隻なので (－1，0) は空き。${eq(1, 1)}（1）の船は <b>(0，1)</b>。</p>`)}
<h2>ミッション2の答え</h2>
<p class="small">① x＝1，y＝1。<br>② <b>${AS.filter(a => BS.includes(-1 - 2 * a)).map(a => eq(a, -1 - 2 * a)).join('　')}</b>（a＝2 は b＝－5 で，使えない）。<br>
③ 傾きが同じ直線は平行で，同じ点を通らない。合計が3なら，<b>ほかのすべての点に船はいない</b>。<br>
④ 例：はじめに平行な直線を撃って範囲をせまくする／0の直線には×をつける／数が1以上の直線が<b>重なる点</b>（交点）を魚雷でねらう／外したときも×をふやせる。</p>
<h2>ミッション5</h2>
<p class="small">4本の直線で答えが1通りになるには，2隻それぞれを2本以上の直線が通るようにするとよい（交点で決まる）。平行な2本の数の合計が2だと，探す範囲が大きく減る。答えが2通りあったら「どんな直線を1本足せばしぼれる？」と聞く。</p>`;

module.exports = {
  id: 'kansu1', no: 28,
  title: '直線でしずめろ！座標の戦艦ゲーム',
  kind: '関数', grade: '中2〜', prep: '鉛筆・定規',
  lead: 'y＝ax＋b が砲弾！　直線の上の船の数から，かくれた場所を推理する対戦ゲーム',
  student: [p1, p2],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('kansu1: ' + m); };
    need(PTS.length === 49 && LINES.length === 35, '盤と直線の数');
    /* どの点も，砲撃で通れる */
    need(PTS.every((p, i) => LINES.some(l => l.m[i])), '通れない点がある');
    need(count(EX.ships, EX.a, EX.b) === 2 && EX.ships.length === FLEET, '例');
    PUZ.forEach((z, i) => {
      z.shots.forEach(([a, b]) => need(AS.includes(a) && BS.includes(b), 'パズルの式が約束の外'));
      const sol = solutions(z.ships.length, z.reps);
      need(sol.length === 1, `訓練${i + 1}の答えが${sol.length}通り`);
      need(sol[0].map(String).sort().join() === z.ships.map(String).sort().join(), '訓練の答え');
      /* どの記録もむだでない */
      z.reps.forEach((_, j) => need(solutions(z.ships.length, z.reps.filter((__, k) => k !== j)).length > 1, `訓練${i + 1}のむだな記録${j + 1}`));
    });
    /* 先生用の解き方の文と合うか */
    const c = (i, a, b) => count(PUZ[i].ships, a, b);
    need(c(0, 1, 0) === 1 && c(0, -1, 2) === 1, '①の文');
    need(c(1, -2, 3) + c(1, -2, 1) === 2, '②の合計');
    need(c(2, -2, 1) === 2 && c(2, -2, -2) === 1 && c(2, 1, -2) === 0, '③の文');
    /* ミッション2② */
    const through = LINES.filter(l => on([2, -1], l.a, l.b));
    need(through.length === 4, '(2,-1)を通る直線は4本');
    /* ゲームが終わること・長さの見つもり */
    const s = sims();
    need(s.every(([, v]) => v.med >= 4 && v.med <= MAXT), '決着までが長すぎる/短すぎる ' + s.map(x => x[1].med));
    need(s[1][1].within >= 90, '12回で決着しないことが多い');
    need(makeSim(7)('easy', 1).med <= 60, '必ず終わる');
  },
};
