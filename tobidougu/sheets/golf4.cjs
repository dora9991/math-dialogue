const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly } = L;

/* ===== 数：(n/d)√m（m は平方因数をもたない） ===== */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function simp(n, d, m) {
  if (n === 0) return { n: 0, d: 1, m: 1 };
  for (let k = 2; k * k <= m; k++) while (m % (k * k) === 0) { m /= k * k; n *= k; }
  const g = gcd(n, d); n /= g; d /= g;
  if (d < 0) { n = -n; d = -d; }
  return { n, d, m };
}
const N = (n, m = 1, d = 1) => simp(n, d, m);
const same = (a, b) => a.n === b.n && a.d === b.d && a.m === b.m;
const value = v => v.n / v.d * Math.sqrt(v.m);

/* ===== クラブ：打てないときは null ===== */
function hit(c, x) {
  const v = c.v;
  if (c.t === 'add') { if (x.n === 0) return v; return x.m === v.m ? simp(x.n * v.d + v.n * x.d, x.d * v.d, x.m) : null; }
  if (c.t === 'mul') return simp(x.n * v.n, x.d * v.d, x.m * v.m);
  if (c.t === 'div') { const r = simp(x.n * v.d, x.d * v.n * v.m, x.m * v.m); return c.int && r.d !== 1 ? null : r; }
  if (c.t === 'sq') return simp(x.n * x.n * x.m, x.d * x.d, 1);
  throw new Error(c.t);
}
const add = (n, m = 1) => ({ t: 'add', v: N(n, m) });
const mul = (n, m = 1) => ({ t: 'mul', v: N(n, m) });
const div = (n, m = 1, int = false) => ({ t: 'div', v: N(n, m), int });
/* label は表示用 [記号, 数, √の中] */
const club = (c, sym, n, m) => ({ ...c, sym, num: n, rad: m });
const P = n => club(add(n), n > 0 ? '＋' : '−', Math.abs(n));
const T = n => club(mul(n), '×', n);
const Di = n => club(div(n, 1, true), '÷', n);
const SQ = { t: 'sq', sym: '2乗' };
const Pr = (s, m) => club(add(s, m), s > 0 ? '＋' : '−', 1, m);
const Tr = m => club(mul(1, m), '×', 1, m);
const Dr = m => club(div(1, m), '÷', 1, m);

/* ===== ホール（本文・答え・verify はすべてここから作る） ===== */
const HOLES = [
  { no: 1, name: 'ウォーミングアップ', tee: N(-4), cup: N(11), bag: [P(3), T(-2)], min: 2 },
  { no: 2, name: '3本のクラブ', tee: N(-6), cup: N(-3), bag: [P(4), P(-7), T(-2)], min: 3 },
  { no: 3, name: '2乗の坂', tee: N(-1), cup: N(3), bag: [P(-4), SQ, Di(3)], min: 4 },
  { no: 4, name: '符号の谷', tee: N(2), cup: N(-14), bag: [P(5), T(-3), Di(-2)], min: 5 },
  { no: 5, name: 'ルートの入口', tee: N(12), cup: N(3), bag: [Tr(3), Dr(3), club(add(1, 12), '＋', 1, 12), club(add(-1, 27), '−', 1, 27)], min: 3 },
  { no: 6, name: 'マイナスの森', tee: N(1, 6), cup: N(-1, 2), bag: [Tr(2), Dr(6), club(add(1, 27), '＋', 1, 27), club(add(-1, 48), '−', 1, 48)], min: 3 },
  { no: 7, name: '大ジャンプ', tee: N(3, 2), cup: N(24), bag: [Dr(3), Tr(6), club(add(1, 8), '＋', 1, 8), SQ], min: 5 },
  { no: 8, name: 'ラスボス', tee: N(2, 2), cup: N(1, 6, 2), bag: [Tr(2), club(add(-1, 2), '−', 1, 2), SQ, Dr(6)], min: 6 },
];
const SAMPLE = { tee: N(2), cup: N(-5), bag: [P(3), T(-1)] };

/* 打数の少ない順に，全部の打ち方を調べる */
function solve(H, max = 9) {
  let front = [{ x: H.tee, path: [] }];
  for (let d = 1; d <= max; d++) {
    const next = [], done = [];
    for (const s of front) H.bag.forEach((c, i) => {
      const y = hit(c, s.x);
      if (!y) return;
      const t = { x: y, path: [...s.path, i] };
      (same(y, H.cup) ? done : next).push(t);
    });
    if (done.length) return { min: d, routes: done.map(s => s.path) };
    front = next;
  }
  return { min: null, routes: [] };
}
for (const h of HOLES) { h.sol = solve(h); h.par = h.min + 1; }
const chain = (H, r) => r.reduce((a, i) => [...a, hit(H.bag[i], a[a.length - 1])], [H.tee]);

/* ===== 表示 ===== */
const sg = v => v < 0 ? `−${-v}` : `${v}`;
/* 根号は線でかく（横棒が記号とつながるように）。寸法は文字の大きさ = 1 */
const DW = 0.58; /* 数字1けたの幅 */
const radPath = (x, y, z, w) => `M${x + 0.02 * z},${y + 0.64 * z} L${x + 0.14 * z},${y + 0.58 * z} L${x + 0.3 * z},${y + 0.98 * z} L${x + 0.5 * z},${y + 0.07 * z} L${x + (0.6 + w) * z},${y + 0.07 * z}`;
const rad = m => {
  const w = String(m).length * DW, full = +(0.62 + w).toFixed(2);
  return `<svg style="display:inline-block;margin:0;vertical-align:-0.2em" width="${full}em" height="1.08em" viewBox="0 0 ${full} 1.08"><path d="${radPath(0, 0, 1, w)}" fill="none" stroke="#000" stroke-width="0.075"/><text x="0.55" y="0.92" font-size="1">${m}</text></svg>`;
};
const root = (k, m) => m === 1 ? `${Math.abs(k)}` : `${Math.abs(k) === 1 ? '' : Math.abs(k)}${rad(m)}`;
const html = v => {
  const s = v.n < 0 ? '−' : '';
  if (v.d === 1) return s + root(v.n, v.m);
  return `${s}<span style="display:inline-block;vertical-align:middle;text-align:center;line-height:1.15;font-size:88%"><span style="display:block;border-bottom:0.28mm solid #000;padding:0 0.5mm">${root(v.n, v.m)}</span><span style="display:block">${v.d}</span></span>`;
};
const clubText = c => {
  if (c.sym === '2乗') return '2乗';
  const body = c.rad && c.rad !== 1 ? rad(c.rad) : c.num < 0 ? `(−${-c.num})` : `${c.num}`;
  return c.sym + body;
};
const clubBox = c => `<span style="display:inline-flex;align-items:center;justify-content:center;min-width:17mm;height:8.2mm;border:0.55mm solid #000;border-radius:4.2mm;padding:0 2mm;margin-right:2mm;font-size:12.5pt;font-weight:bold;line-height:1">${clubText(c)}</span>`;
/* SVG 内の数（整数か k√m）。中心を (x, y) に */
const svgNum = (x, y, v, z) => {
  const s = v.n < 0 ? '−' : '', a = Math.abs(v.n);
  if (v.m === 1) return text(x, y, s + a, z, 'font-weight="bold"');
  const coef = s + (a === 1 ? '' : a), cw = coef.length * DW * z, w = String(v.m).length * DW, left = x - (cw + (0.6 + w) * z) / 2, top = y - 0.56 * z;
  return (coef ? text(left, y, coef, z, 'font-weight="bold" text-anchor="start"') : '')
    + `<path d="${radPath(left + cw, top, z, w)}" fill="none" stroke="#000" stroke-width="${0.09 * z}"/>`
    + text(left + cw + 0.55 * z, y, v.m, z, 'font-weight="bold" text-anchor="start"');
};
/* 記録の道：ティー →（クラブ）□ →（クラブ）□ … 矢印の上にクラブ，□に数 */
function track(start, steps, H) {
  const W = 184, x0 = 5.6, aw = 11.6, bw = 13, mid = H / 2 + 1.6;
  let b = circle(x0, H / 2, 5.2, 'stroke-width="0.6"') + svgNum(x0, H / 2, start, 4);
  let x = x0 + 5.2;
  for (let i = 0; i < steps; i++) {
    b += line(x, mid, x + aw, mid) + poly([[x + aw, mid], [x + aw - 1.8, mid - 0.9], [x + aw - 1.8, mid + 0.9]], 'fill="#000"');
    b += line(x + 0.8, mid - 1.6, x + aw - 1.2, mid - 1.6, 'stroke="#999" stroke-width="0.25" stroke-dasharray="0.8 0.7"');
    b += rect(x + aw, 0.6, bw, H - 1.2, 'rx="1" fill="#fff"');
    x += aw + bw;
  }
  return svg(W, H, b);
}
const holeCard = (H, th) => `<div style="border:0.4mm solid #000;border-radius:2mm;padding:1.2mm 1.5mm 1.5mm;flex:none">
<div style="display:flex;justify-content:space-between;align-items:center;line-height:1.3"><span><b style="font-size:12pt">${H.no}番</b>　<span class="small">${H.name}</span></span>
<span style="font-size:14pt;font-weight:bold">${html(H.tee)}　➜　⚑ ${html(H.cup)}</span><span><b>パー ${H.par}</b>　打数（　　）</span></div>
<div style="display:flex;align-items:center;margin:1mm 0 0.6mm"><span class="small" style="margin-right:2mm">クラブ</span>${H.bag.map(clubBox).join('')}</div>
${track(H.tee, Math.min(H.par + 1, 7), th)}<div style="height:0.8mm"></div>${track(H.tee, Math.min(H.par + 1, 7), th)}</div>`;

const sampleSol = solve(SAMPLE);
const sampleChain = sampleSol.routes[0].reduce((a, i) => { const x = hit(SAMPLE.bag[i], a.x); return { x, s: a.s + ` →<span class="small">（${clubText(SAMPLE.bag[i])}）</span>→ <b>${html(x)}</b>` }; }, { x: SAMPLE.tee, s: `<b>${html(SAMPLE.tee)}</b>` }).s;

const page1 = `
<div class="rule" style="line-height:1.55;flex:none"><h3>ルール（30秒で読めます）</h3><ol>
<li><b>ティーの数</b>から始める。<b>クラブ（計算）</b>を1本使って数を変えるごとに<b>1打</b>。そのホールのクラブだけを使う（何回使ってもOK）。</li>
<li>いまの数が<b>⚑カップの数</b>になったら上がり。<b>打数は少ないほどよい</b>。何回やり直してもOK（打数は上がれた回の本数）。</li>
<li>1〜4番の <b>÷</b> は<b>割り切れるときだけ</b>。5〜8番の <b>＋，−</b> は<b>ルートの中が同じ</b>ときだけ（12 に ＋${rad(12)} は打てない。0 にはOK）。×，÷ はいつでも。答えは<b>いちばん簡単な形</b>に直す。</li>
<li>記録：<b>矢印の上に使ったクラブ</b>，<b>□に計算した数</b>。下の段はやり直し用。</li></ol>
<div class="center" style="margin-top:0.8mm">例）ティー ${html(SAMPLE.tee)}，カップ ${html(SAMPLE.cup)}，クラブ ${SAMPLE.bag.map(clubText).join('と')}：　${sampleChain}　　<b>2打で上がり！</b></div></div>
<h2>ミッション1　アウトコース（正負の数）</h2>
${HOLES.slice(0, 4).map(h => holeCard(h, 11.6)).join('')}
<div class="small" style="flex:none">パーより1打少ない<b>バーディー</b>が，いちばん少ない打数。ねらってみよう。</div>`;

const scoreTable = () => {
  const out = HOLES.slice(0, 4), inn = HOLES.slice(4);
  const sum = a => a.reduce((s, h) => s + h.par, 0);
  const cells = f => `${out.map(f).join('')}<td></td>${inn.map(f).join('')}<td></td><td></td>`;
  return `<table class="t"><tr><th>ホール</th>${out.map(h => `<th>${h.no}</th>`).join('')}<th>アウト</th>${inn.map(h => `<th>${h.no}</th>`).join('')}<th>イン</th><th>合計</th></tr>
<tr><td>パー</td>${out.map(h => `<td>${h.par}</td>`).join('')}<td>${sum(out)}</td>${inn.map(h => `<td>${h.par}</td>`).join('')}<td>${sum(inn)}</td><td>${sum(HOLES)}</td></tr>
<tr style="height:6.5mm"><td>打数</td>${cells(() => '<td></td>')}</tr><tr style="height:6.5mm"><td>打数−パー</td>${cells(() => '<td></td>')}</tr></table>`;
};

const page2 = `
<h2>ミッション2　インコース（平方根）</h2>
${HOLES.slice(4).map(h => holeCard(h, 10.4)).join('')}
<div style="flex:none">${scoreTable()}</div>
<div class="row" style="gap:3mm;flex:none">
<div class="box" style="flex:none;width:108mm;line-height:1.55"><b>ミッション3　自分のホールを作る</b><br>
<span class="small">ティー（　　　　）　クラブ（　　　）（　　　）（　　　）<br>自分で4打以上打って，着いた数をカップ（　　　　）にする。<br>友だちが<b>あなたより少ない打数</b>で上がったら友だちの勝ち！<br>同じなら引き分け。多いか，上がれなければあなたの勝ち。<br>あなたの打数（　）打　　友だち（　　　　　）の打数（　）打</span></div>
<div class="col" style="gap:1mm"><div class="small" style="line-height:1.45"><b>勝つためのきまり</b>　カップから<b>逆向き</b>にたどるとき，×(−2) の逆は何？　2乗の逆は？　気づいた作戦を書こう。</div>
<div class="write" style="height:17mm"></div></div></div>
<div class="small" style="flex:none">ふり返り：いちばんうれしかったホールと理由　→</div>`;

/* ===== 先生用 ===== */
const ansRow = H => {
  const P2 = chain(H, H.sol.routes[0]);
  const route = P2.map((x, k) => k === 0 ? `<b>${html(x)}</b>` : `<span class="small">→［${clubText(H.bag[H.sol.routes[0][k - 1]])}］→</span> <b>${html(x)}</b>`).join(' ');
  return `<tr><td>${H.no}</td><td>${H.min}</td><td>${H.par}</td><td class="l" style="line-height:2">${route}</td><td>${H.sol.routes.length}</td></tr>`;
};

const teacher1 = `
<div class="box" style="line-height:1.55"><b>ねらい</b>：正負の数の四則と2乗，平方根の乗除・加減・有理化を「打つ」たびに自分で選んで練習する。逆の計算でさかのぼる考え方を使う。<br>
<b>準備</b>：このプリント（両面1枚）と鉛筆だけ。中1・中2のクラスは<b>ミッション1と3</b>で50分（5番以降は平方根を習った中3向け）。</div>
<table class="t"><tr><th style="width:22mm">時間</th><th>流れ（中3の場合）</th></tr>
<tr><td>0〜5分</td><td class="l">ルール説明。例を黒板で1打ずつ。「打数が少ないのがいい」ことを確認。</td></tr>
<tr><td>5〜18分</td><td class="l">アウトコース（1〜4番）。各自→ペアで見せ合う。3分たったらクラスで1番の答え。</td></tr>
<tr><td>18〜35分</td><td class="l">インコース（5〜8番）。班で相談してよい。有理化の確認をしながら回る。</td></tr>
<tr><td>35〜45分</td><td class="l">ミッション3（自分のホール）と交換。</td></tr>
<tr><td>45〜50分</td><td class="l">スコア（打数−パーの合計）で表彰。「逆向き」作戦を発表。ふり返り。</td></tr></table>
<h2>答え（最少打数の打ち方。全ての打ち方を調べて確かめた）</h2>
<table class="t"><tr><th style="width:9mm">番</th><th style="width:11mm">最少</th><th style="width:11mm">パー</th><th>打ち方</th><th style="width:12mm">通り</th></tr>${HOLES.map(ansRow).join('')}</table>
<div class="small">「通り」は最少打数の打ち方の数。最少打数より少ない打数では，どのホールも上がれない。パーは「最少打数＋1」（最少で上がればバーディー）。</div>`;

const teacher2 = `
<div class="box" style="line-height:1.6"><b>「逆向き」作戦</b>：カップから，クラブの<b>逆の計算</b>をしてティーを目指すと，選ぶ道がしぼれる。<br>
＋3 の逆は −3，×(−2) の逆は ÷(−2)，×${rad(3)} の逆は ÷${rad(3)}。<b>2乗の逆は「正の平方根」と「負の平方根」の2つ</b>（3番ホールで大事。例：逆向きに 9 の前は ${html(N(-3))} か ${html(N(3))}）。</div>
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:66mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">(−2)×(−2) の符号をまちがえる</td><td class="l">「負の数を2回かけると？」符号を先に決めてから絶対値をかける。</td></tr>
<tr><td class="l">割り切れない ÷ を打ってしまう</td><td class="l">「整数になる？」1〜4番では整数にならない ÷ は打てない。</td></tr>
<tr><td class="l">${rad(12)} ＋ ${rad(27)} を ${rad(39)} にする</td><td class="l">「まず簡単な形に。${rad(12)}＝2${rad(3)}，${rad(27)}＝3${rad(3)}」</td></tr>
<tr><td class="l">分母にルートが残ったまま次を打つ</td><td class="l">分母と分子に同じルートをかけて直す。例：${html(N(3))}÷${rad(6)}＝${html(N(1, 6, 2))}。</td></tr>
<tr><td class="l">8番で手が止まる</td><td class="l">ヒント1「${rad(2)}を2回かけてみる」／ヒント2「最後の打は ÷${rad(6)}。その前の数は？」（答え：3）。</td></tr></table>
<div class="box small" style="line-height:1.55"><b>盛り上げ方</b>：黒板に班のスコアボード。最少打数で上がれたら「バーディー！」，早く上がった班には「ホールインスピード賞」。8番の解き方は班ごとに1打ずつ書いてつなぐ「リレー」。<br>
<b>自分のホールのコツ</b>：ティーから実際に打って着いた数をカップにすると，必ず上がれる。同じ打ち方より少ない道がないかを，作った人も考える。</div>`;

module.exports = {
  id: 'golf4', no: 8, title: '計算ゴルフ・ルートゴルフ', kind: 'ゴルフ', grade: '中1〜中3', prep: '鉛筆',
  lead: 'クラブ（計算）を選んで，ティーの数をカップの数へ',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    for (const h of HOLES) {
      if (h.sol.min !== h.min) bad(`ホール${h.no} 最少打数 ${h.sol.min} ≠ ${h.min}`);
      /* 深さ優先の総当たりで，もっと短い打ち方がないことを別に確かめる */
      const dfs = (x, left) => left > 0 && h.bag.some(c => { const y = hit(c, x); return y && (same(y, h.cup) || dfs(y, left - 1)); });
      if (dfs(h.tee, h.min - 1)) bad(`ホール${h.no} もっと短い打ち方がある`);
      for (const r of h.sol.routes) {
        const p = chain(h, r);
        if (p.some(v => !v) || !same(p[p.length - 1], h.cup)) bad(`ホール${h.no} 上がれていない`);
        /* 小数の計算でも合うか */
        let x = value(h.tee);
        for (const i of r) { const c = h.bag[i]; x = c.t === 'add' ? x + value(c.v) : c.t === 'mul' ? x * value(c.v) : c.t === 'div' ? x / value(c.v) : x * x; }
        if (Math.abs(x - value(h.cup)) > 1e-9) bad(`ホール${h.no} 小数の計算と合わない`);
      }
      if (h.sol.routes.length !== 1) bad(`ホール${h.no} 最少の打ち方が1通りでない（本文の説明と合わない）`);
    }
    /* 表示するクラブと計算が同じか */
    for (const h of [...HOLES, SAMPLE]) for (const c of h.bag) {
      if (c.t === 'sq') continue;
      const shown = c.num * Math.sqrt(c.rad || 1) * (c.sym === '−' ? -1 : 1);
      if (Math.abs(shown - value(c.v)) > 1e-9) bad(`クラブの表示 ${c.sym}${c.num}√${c.rad || 1}`);
    }
    if (!sampleSol.routes.length || sampleSol.min !== 2) bad('見本が2打でない');
    if (!same(div(1, 6).v, N(1, 6)) || !same(hit(Dr(6), N(3)), N(1, 6, 2))) bad('有理化の例');
    /* 8番のヒント：最後は ÷√6，その前は 3 */
    const r8 = chain(HOLES[7], HOLES[7].sol.routes[0]);
    if (HOLES[7].bag[HOLES[7].sol.routes[0][5]].sym !== '÷' || !same(r8[5], N(3))) bad('8番のヒント');
  },
};
