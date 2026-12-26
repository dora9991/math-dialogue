/* トランプ no.11：座標トランプ陣取り（中1〜中2） */
const L = require('../lib.cjs');

/* ---------- ルールの数値（本文と verify で共通） ---------- */
const R = 5;                                   // 座標は −5〜5
const VALUES = [1, 2, 3, 4, 5];                // A〜5。黒は＋，赤は−
const HAND = 3, TURNS = 10;
const DECK = [...VALUES.flatMap(v => [v, v, -v, -v]), 0, 0, 0, 0];   // 10 は 0（24枚）

/* ---------- 直線の計算 ---------- */
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const colin = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) === (b[1] - a[1]) * (c[0] - a[0]);
const same = (p, q) => p[0] === q[0] && p[1] === q[1];
const dirKey = (dx, dy) => { const g = gcd(dx, dy); dx /= g; dy /= g; if (dx < 0 || (dx === 0 && dy < 0)) { dx = -dx; dy = -dy; } return dx + ',' + dy; };
/* 点 p に打つと何点か：p と自分の印2つ以上が一直線になる直線の本数 */
function gain(marks, p) { const m = new Map(); for (const q of marks) { const k = dirKey(q[0] - p[0], q[1] - p[1]); m.set(k, (m.get(k) || 0) + 1); } let g = 0; for (const v of m.values()) if (v >= 2) g++; return g; }
/* 3点以上並ぶ直線（点の組）を全部 */
function linesOf(pts) { const out = new Map(); for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const on = pts.filter(p => colin(pts[i], pts[j], p)); if (on.length >= 3) out.set(on.map(String).sort().join('|'), on); } return [...out.values()]; }
/* 直線の式（点 2つから） */
function eqOf(a, b) {
  const M = n => (n < 0 ? `−${-n}` : `${n}`);
  if (a[0] === b[0]) return `x＝${M(a[0])}`;
  let n = b[1] - a[1], d = b[0] - a[0]; const g = gcd(n, d); n /= g; d /= g; if (d < 0) { n = -n; d = -d; }
  const bn = a[1] * d - n * a[0], g2 = gcd(bn, d) || 1, bNum = bn / g2, bDen = d / g2;
  const frac = (p, q) => (q === 1 ? `${p}` : `<span style="display:inline-block;vertical-align:middle;text-align:center;line-height:1.1;font-size:0.85em"><span style="display:block;border-bottom:0.25mm solid #000">${p}</span><span style="display:block">${q}</span></span>`);
  const slope = n === 0 ? '' : `${n < 0 ? '−' : ''}${Math.abs(n) === 1 && d === 1 ? '' : frac(Math.abs(n), d)}x`;
  if (!slope) return `y＝${bNum < 0 ? '−' : ''}${frac(Math.abs(bNum), bDen)}`;
  if (bNum === 0) return `y＝${slope}`;
  return `y＝${slope}${bNum < 0 ? '−' : '＋'}${frac(Math.abs(bNum), bDen)}`;
}
const allPoints = () => { const a = []; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) a.push([x, y]); return a; };
/* ある点を通り，盤の上で3点以上のる直線の本数 */
function linesThrough(p) { const m = new Map(); for (const q of allPoints()) { if (same(p, q)) continue; const k = dirKey(q[0] - p[0], q[1] - p[1]); m.set(k, (m.get(k) || 0) + 1); } return [...m.values()].filter(v => v >= 2).length; }

/* ---------- シミュレーション（遊べるかを確かめる） ---------- */
function playtest(games, strat) {
  let seed = 1226; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const res = { score: [0, 0], ties: 0, passes: 0, max: 0, marks: 0, mismatch: 0, zero: 0 };
  for (let g = 0; g < games; g++) {
    let deck = shuffle([...DECK]), disc = [];
    const draw = () => { if (!deck.length) { deck = shuffle(disc); disc = []; } return deck.pop(); };
    const hands = [[], []]; for (const h of hands) for (let i = 0; i < HAND; i++) h.push(draw());
    const marks = [[], []], score = [0, 0], used = new Set();
    for (let n = 0; n < TURNS * 2; n++) {
      const t = n % 2, h = hands[t], opts = [];
      h.forEach((x, i) => h.forEach((y, j) => { if (i !== j && !used.has(x + ',' + y)) opts.push({ i, j, p: [x, y] }); }));
      if (!opts.length) { res.passes++; disc.push(h.splice(Math.floor(rnd() * h.length), 1)[0]); h.push(draw()); continue; }
      let ch = opts[Math.floor(rnd() * opts.length)];
      if (strat[t] === 'think') { let best = -1; for (const o of opts) { let pot = 0; for (const q of marks[t]) pot += allPoints().filter(r => !used.has(String(r)) && !same(r, o.p) && colin(q, o.p, r)).length; const v = gain(marks[t], o.p) * 1000 + pot + rnd(); if (v > best) { best = v; ch = o; } } }
      const { i, j, p } = ch; used.add(String(p)); score[t] += gain(marks[t], p); marks[t].push(p);
      disc.push(h[i], h[j]); h.splice(Math.max(i, j), 1); h.splice(Math.min(i, j), 1); h.push(draw(), draw());
    }
    for (const t of [0, 1]) if (linesOf(marks[t]).reduce((s, l) => s + l.length - 2, 0) !== score[t]) res.mismatch++;
    res.score[0] += score[0]; res.score[1] += score[1]; if (score[0] === score[1]) res.ties++; res.max = Math.max(res.max, ...score); res.marks = Math.max(res.marks, marks[0].length + marks[1].length);
    if (score[0] + score[1] === 0) res.zero++;
  }
  return { a: res.score[0] / games, b: res.score[1] / games, ties: res.ties / games, passes: res.passes / games, max: res.max, marks: res.marks, mismatch: res.mismatch, zero: res.zero / games };
}
const SIM = { rand: playtest(1000, ['rand', 'rand']), think: playtest(300, ['think', 'think']), mix: playtest(300, ['think', 'rand']) };

/* ---------- ミッションのデータ ---------- */
const WARM = [[['3', 's'], ['2', 'h']], [['4', 'd'], ['5', 'c']], [['10', 's'], ['A', 'h']], [['5', 'h'], ['5', 'd']]];
const val = ([r, s]) => (r === '10' ? 0 : (r === 'A' ? 1 : +r) * (s === 'h' || s === 'd' ? -1 : 1));
const EXM = [[-4, 3], [-1, 0]], EXNEW = [['2', 's'], ['3', 'h']];            // ルールの例
const EXP = EXNEW.map(val);
const PUZ = [[-4, -1], [4, 3], [-3, 4], [3, -2], [0, -3], [0, 5], [-2, -4], [1, -4], [5, -4]];
const PUZLINES = linesOf(PUZ);
const BEST = allPoints().filter(p => !PUZ.some(q => same(p, q))).map(p => [p, gain(PUZ, p)]);
const TOP = Math.max(...BEST.map(b => b[1])), TOPPTS = BEST.filter(b => b[1] === TOP).map(b => b[0]), TWO = BEST.filter(b => b[1] === 2).map(b => b[0]);
const CHK = { A: [-4, -1], B: [-1, 1], C: [5, 5], D: [2, 2] };
const CENTER = linesThrough([0, 0]), CORNER = linesThrough([R, R]);
const M = n => (n < 0 ? `−${-n}` : `${n}`);
const pt = p => `(${M(p[0])}, ${M(p[1])})`;

/* ---------- 図 ---------- */
function board(cell, { o = [], x = [], lines = [], dashed = [], extra = () => '', fs = 3, range = R } = {}) {
  const R = range, pad = 6.5, w = cell * 2 * R + pad * 2, X = v => pad + (v + R) * cell, Y = v => pad + (R - v) * cell; let g = '';
  for (let i = -R; i <= R; i++) {
    g += L.line(X(i), Y(-R), X(i), Y(R), 'stroke="#999" stroke-width="0.2"') + L.line(X(-R), Y(i), X(R), Y(i), 'stroke="#999" stroke-width="0.2"');
    g += L.text(X(i), Y(-R) + 3.2, M(i), fs) + L.text(X(-R) - 3.3, Y(i), M(i), fs);
  }
  g += L.arrow(X(-R), Y(0), X(R) + 4, Y(0), 'stroke-width="0.55"') + L.arrow(X(0), Y(-R), X(0), Y(R) - 4, 'stroke-width="0.55"');
  g += L.text(X(R) + 4.5, Y(0) - 3, 'x', fs + 0.6, 'font-style="italic"') + L.text(X(0) + 3, Y(R) - 4, 'y', fs + 0.6, 'font-style="italic"') + L.text(X(0) - 2, Y(0) + 2.6, 'O', fs);
  for (const [a, b, dash] of [...lines, ...dashed.map(d => [...d, true])]) {   // 盤のはしまで直線をのばす
    const dx = b[0] - a[0], dy = b[1] - a[1], ts = [];
    if (dx) for (const e of [-R, R]) { const t = (e - a[0]) / dx, yy = a[1] + t * dy; if (yy >= -R - 1e-9 && yy <= R + 1e-9) ts.push(t); }
    if (dy) for (const e of [-R, R]) { const t = (e - a[1]) / dy, xx = a[0] + t * dx; if (xx >= -R - 1e-9 && xx <= R + 1e-9) ts.push(t); }
    const t0 = Math.min(...ts), t1 = Math.max(...ts);
    g += L.line(X(a[0] + t0 * dx), Y(a[1] + t0 * dy), X(a[0] + t1 * dx), Y(a[1] + t1 * dy), dash ? 'stroke-width="0.4" stroke-dasharray="1.4 1"' : 'stroke-width="0.5"');
  }
  const r = cell * 0.28;
  for (const p of o) g += L.circle(X(p[0]), Y(p[1]), r, 'stroke-width="0.7" fill="#fff"');
  for (const p of x) g += L.line(X(p[0]) - r, Y(p[1]) - r, X(p[0]) + r, Y(p[1]) + r, 'stroke-width="0.7"') + L.line(X(p[0]) - r, Y(p[1]) + r, X(p[0]) + r, Y(p[1]) - r, 'stroke-width="0.7"');
  g += extra(X, Y);
  return L.svg(w, w, g);
}

/* ---------- 生徒用 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2mm">${body}</div>`;
const cards = (list, w) => `<div style="display:flex;gap:1.5mm;justify-content:center;align-items:center">${list.map(([r, s]) => L.card(r, s, w)).join('')}</div>`;
const exBoard = board(7, { range: 4, o: [...EXM, EXP], lines: [[EXM[0], EXM[1]]], fs: 2.6, extra: (X, Y) => L.text(X(EXP[0]) + 1, Y(EXP[1]) - 4, '新', 3, 'font-weight="bold"') });
const record = `<table class="t"><tr><th style="width:7mm">回</th><th style="width:20mm">○の (x, y)</th><th style="width:11mm">得点</th><th style="width:20mm">×の (x, y)</th><th style="width:11mm">得点</th></tr>${Array.from({ length: TURNS }, (_, i) => `<tr style="height:8.2mm"><td>${i + 1}</td><td></td><td></td><td></td><td></td></tr>`).join('')}<tr style="height:8.2mm"><th>計</th><td></td><td></td><td></td><td></td></tr></table>`;
const s1 = `
<div class="rule"><h3>ルール　○チーム対×チーム（2人ずつ。3人なら 1対2）・トランプの A〜5 と 10 の 24枚</h3>
<div class="row"><div class="col" style="gap:0.6mm">
<p>● 数：A＝1，2〜5 はその数，<b>10 は 0</b>。<b>黒（♠♣）は＋，赤（♥♦）は−</b>。</p>
<p>● 各チームに ${HAND}枚ずつ，<b>表にして</b>配る（相手にも見える）。じゃんけんで先攻を決め，交代で打つ。</p>
<p>● 自分の番：手札から <b>2枚</b>選び，<b>1枚めが x，2枚めが y</b>（順は自由）。下の盤の (x, y) に印をかく。印のある点には打てない。</p>
<p>● 2枚は捨てて山から2枚引く。山がなくなったら，捨て札を切って山にする。どう選んでも打てないときは，1枚捨てて1枚引き，1回休み（回数に数える）。</p>
<p>● <b>得点</b>：打った印をふくむ一直線に<b>自分の印が3個以上</b>あれば，その直線 1本につき 1点（間があいていてもよい。4個めを足してもまた 1点）。定規で直線を引く。</p>
<p>● <b>ボーナス</b>：得点した直線の式が正しく言えたら，1本につき＋1点（中1は，原点を通る直線と，たて・横の直線だけ）。</p>
<p>● 各チーム ${TURNS}回打ったら終わり。点が多い方の勝ち。同点は，1本の直線に並んだ印がいちばん多い方（それも同じなら引き分け）。</p>
</div><div style="width:70mm" class="center">${cards(EXNEW, 10)}<p class="small" style="line-height:1.35">1枚めが黒2 → x＝＋2<br>2枚めが赤3 → y＝−3</p>${exBoard}<p class="small" style="line-height:1.35">新しい点 ${pt(EXP)} で 3個が一直線！<br>1点。式 ${eqOf(EXM[0], EXM[1])} で＋1点</p></div></div></div>
<h2>ミッション①　ウォーミングアップ：打つ点はどこ？</h2>
<table class="t"><tr><th style="width:24mm">2枚</th>${WARM.map(w => `<td style="padding:0.6mm">${cards(w, 7)}</td>`).join('')}</tr><tr style="height:7mm"><th>(x, y)</th>${WARM.map(() => '<td>（　　，　　）</td>').join('')}</tr></table>
<h2>ミッション②　対戦1回戦！（班のだれか1人のプリントの盤を使う）</h2>
<div class="row" style="gap:2mm"><div style="width:110mm">${board(9.3)}</div><div style="width:72mm">${record}</div></div>`;

const puzzleBoard = board(8.6, { o: PUZ });
const chkTable = `<p>A${pt(CHK.A)}　B${pt(CHK.B)}　C${pt(CHK.C)}　D${pt(CHK.D)}</p>`;
const s2 = `
<h2>ミッション③　直線ハンター（○はすでに打った印）</h2>
<div class="row" style="gap:3mm"><div style="width:99mm">${puzzleBoard}</div><div class="col">
<p><b>(1)</b> 3個以上が一直線に並ぶ組を<b>全部</b>見つけて直線を引こう。中2は式も書こう。</p>
${wr(22)}
<p><b>(2)</b> あと 1個打つと<b>いちばん多く</b>点が入る点はどこ？　（中2は，そこを通る直線の式も）</p>
<p>点（　　，　　）で（　　　）点</p>
${wr(22)}
</div></div>
<h2>ミッション④　一直線かどうかを，計算で見分ける</h2>
${chkTable}
<p><b>(1)</b> A, B, C は一直線？（はい・いいえ）　　A, B, D は？（はい・いいえ）</p>
<p><b>(2)</b> 調べ方を，言葉か式で書こう。（ヒント：右へ3進むと上へいくつ？＝直線の「かたむき」）</p>
${wr(16)}
<h2>ミッション⑤　対戦2回戦と，勝つための作戦</h2>
<p>別の人の盤でもう一度。手札を見て「打ちたい点」と「相手にとられたくない点」を考えよう。</p>
<p><b>(1)</b> 盤の<b>真ん中（原点）</b>と<b>角 (5, 5)</b>。直線を作りやすいのは（　　　　）。理由：</p>
${wr(12)}
<p><b>(2)</b> 私の必勝の考え方（どのカードを残す？　どこに打つ？）</p>
${wr(20)}
<p>ふり返り（ひとこと）：</p>${wr(9)}`;

/* ---------- 先生用 ---------- */
const pairOf = l => [l[0], l[1]];
const ansBoard = board(6.4, { o: PUZ, lines: PUZLINES.map(pairOf), dashed: TOPPTS.flatMap(t => PUZ.map(q => [t, q]).filter(([a, b]) => PUZ.filter(r => colin(a, b, r)).length === 2)), fs: 2.4, extra: (X, Y) => TOPPTS.map(p => L.circle(X(p[0]), Y(p[1]), 2.2, 'stroke-width="0.6"') + L.text(X(p[0]) + 3.5, Y(p[1]) - 2.5, '★', 4)).join('') });
/* ★に打ったときに点になる直線 */
const starLines = TOPPTS.flatMap(t => { const seen = new Map(); for (const q of PUZ) { const k = dirKey(q[0] - t[0], q[1] - t[1]); if (!seen.has(k)) seen.set(k, []); seen.get(k).push(q); } return [...seen.values()].filter(v => v.length >= 2).map(v => ({ eq: eqOf(t, v[0]), pts: v })); });
const slope = (p, q) => (q[1] - p[1]) / (q[0] - p[0]);
const t1 = `
<div class="box"><b>ねらい</b>　座標を読み取り点を打つ（中1）。離れた 3点が一直線かどうかを，かたむき（変化の割合）で判断し，直線の式を求める（中2 一次関数）。正負の数（赤は−）の感覚もいっしょに使う。<br><b>準備</b>　トランプ 班に 1組（A〜5 と 10 の 24枚を先に分ける），定規，鉛筆。プリントは両面 1枚。盤は1人1つあるので，1回戦・2回戦で別の人の盤を使える。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜5分</td><td class="l">カードを分ける。ルール説明。例の図で「2枚 → 点」と「得点」を 1回やって見せる。</td></tr>
<tr><td>5〜8分</td><td class="l">ミッション①。全体で答え合わせ。</td></tr>
<tr><td>8〜20分</td><td class="l">ミッション②（1回戦）。得点の直線は必ず定規で引かせる。式の正しさは，相手チームが点を代入して確かめる。</td></tr>
<tr><td>20〜32分</td><td class="l">ミッション③（個人 → 班で確認）。「直線の引き方は1本に決まる？」と聞く。</td></tr>
<tr><td>32〜37分</td><td class="l">ミッション④。かたむきが同じなら一直線。1人が班に説明する。</td></tr>
<tr><td>37〜47分</td><td class="l">ミッション⑤（2回戦）。作戦を言葉にさせる。</td></tr>
<tr><td>47〜50分</td><td class="l">ふり返り。いちばん長い直線を引いた班を紹介。</td></tr></table>
<h2>答え</h2>
<p><b>①</b>　${WARM.map(w => `${w.map(([r, s]) => `${L.SUIT[s][0]}${r}`).join('と')} → ${pt(w.map(val))}`).join('　')}</p>
<div class="row"><div style="width:80mm">${ansBoard}</div><div class="col">
<p><b>③ (1)</b>　${PUZLINES.length}本：</p><ul>${PUZLINES.map(l => `<li>${eqOf(l[0], l[1])}　${l.map(pt).join('，')}</li>`).join('')}</ul>
<p><b>(2)</b>　${TOPPTS.map(pt).join('，')} で <b>${TOP}点</b>（図の★）。その点を通って点になる直線は ${starLines.map(s => s.eq).join('，')}。</p>
<p class="small">図の点線は，★に打つと新しくできる直線。</p>
<p class="small">${TOP - 1}点が入る点は ${TWO.map(pt).join('，')}。</p>
</div></div>`;
const t2 = `
<h2>答え（つづき）</h2>
<p><b>④ (1)</b>　A, B, C は<b>一直線</b>（AB のかたむき ${'2/3'}，BC のかたむきも 4/6＝2/3）。A, B, D は<b>一直線でない</b>（BD のかたむきは 1/3）。<br><b>(2)</b>　1つの点を共通にして，2つの区間のかたむき（y の増加量÷x の増加量）が同じなら一直線。たての直線は x が同じかを見る。直線 AB の式 ${eqOf(CHK.A, CHK.B)} に C，D の x を代入してもよい。</p>
<p><b>⑤ (1)</b>　<b>原点</b>。盤の上で 3点以上のる直線は，原点を通るもの <b>${CENTER}本</b>，角 (5, 5) を通るもの <b>${CORNER}本</b>。原点は四方八方にのびる直線が通れるから。<br><b>(2)</b>　例：「真ん中の点や，2つ以上の直線が交わる点を先にとる」「手札の 2枚は，入れかえると別の点になる（選び方は 6通り）」「相手の 2つの印の延長の点は先にとる」。</p>
<h2>試合のようす（コンピュータで何百回も遊んで確かめた値・各 ${TURNS}回）</h2>
<table class="t"><tr><th>打ち方</th><th>1チームの平均得点</th><th>同点の割合</th></tr>
<tr><td class="l">何も考えずに打つ</td><td>${SIM.rand.a.toFixed(1)}点</td><td>${(SIM.rand.ties * 100).toFixed(0)}%</td></tr>
<tr><td class="l">得点と次の直線を考えて打つ（両チーム）</td><td>${SIM.think.a.toFixed(1)}点</td><td>${(SIM.think.ties * 100).toFixed(0)}%</td></tr></table>
<p>考えて打つほうが，考えないで打つほうより ${(SIM.mix.a / SIM.mix.b).toFixed(1)}倍ほど点が取れます（平均 ${SIM.mix.a.toFixed(1)}点 対 ${SIM.mix.b.toFixed(1)}点）。ボーナス点は別です。盤（121点）がいっぱいになることはありません（打つのは最大 ${TURNS * 2}個）。「打てる点がない」のはめったに起きません。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>x と y を逆に打つ → 「1枚めは横（x），2枚めはたて（y）。まず横に動いてから」。</li>
<li>赤をプラスにしてしまう → 「赤はマイナス。−3 は左か下」。</li>
<li>一直線に見えるが少しずれている → 「定規を当ててみよう。かたむきは同じ？」。</li>
<li>となりの点しか数えない → 「間があいていても同じ直線ならOK」。</li>
<li>得点の数え方でもめる → 「打った<b>新しい点</b>を通る直線を 1本ずつ調べる」。先に引いた直線に点を足したら 1点。</li>
</ul>
<h2>盛り上げ方</h2>
<ul><li>いちばん多くの印が並んだ直線（4個，5個）が出たら黒板に式を書く。「この式の上に，あと何個打てる？」と聞く。</li><li>中2は，ボーナスをとるために式を言う役を回すと全員が考える。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  assert(DECK.length === 24 && DECK.filter(v => v === 0).length === 4, '山の枚数');
  assert(val(['10', 's']) === 0 && val(['A', 'h']) === -1 && val(['3', 'c']) === 3, 'カードの数');
  assert([...EXM, EXP].every(p => colin(EXM[0], EXM[1], p)) && EXP[0] === 2 && EXP[1] === -3, 'ルールの例');
  assert(eqOf(EXM[0], EXM[1]) === 'y＝−x−1', '例の式 ' + eqOf(EXM[0], EXM[1]));
  for (const k of ['rand', 'think', 'mix']) { const s = SIM[k]; assert(s.mismatch === 0, '足した点と直線の数え方が合わない ' + k); assert(s.marks <= TURNS * 2, '盤がはみ出す'); assert(s.passes < 0.5, '休みが多すぎる'); }
  assert(SIM.rand.a > 1 && SIM.rand.zero < 0.05, '得点が起こらなすぎる');
  assert(SIM.think.a > SIM.rand.a * 1.5 && SIM.mix.a > SIM.mix.b * 1.5, '考えて打つと有利');
  assert(PUZ.every(p => Math.abs(p[0]) <= R && Math.abs(p[1]) <= R) && new Set(PUZ.map(String)).size === PUZ.length, '問題の盤');
  assert(PUZLINES.length === 2, '③の直線は 2本');
  assert(TOP === 3 && TOPPTS.length === 1 && same(TOPPTS[0], [0, 1]) && starLines.length === 3, '③(2)の答え');
  assert(colin(CHK.A, CHK.B, CHK.C) && !colin(CHK.A, CHK.B, CHK.D), '④');
  assert(Math.abs(slope(CHK.A, CHK.B) - 2 / 3) < 1e-9 && Math.abs(slope(CHK.B, CHK.C) - 2 / 3) < 1e-9 && Math.abs(slope(CHK.B, CHK.D) - 1 / 3) < 1e-9, '④のかたむき');
  assert(CENTER > CORNER, '原点のほうが多い');
}

module.exports = {
  id: 'trump3', no: 11, title: '座標トランプ陣取り', kind: 'トランプ', grade: '中1〜中2', prep: 'トランプ（班で1組）・定規・鉛筆',
  lead: '2枚で点が決まる。一直線に並べて陣地を広げろ',
  student: [page(s1), page(s2)], teacher: [page(t1), page(t2)], verify,
};
