/* トランプ no.10：ハイ＆ロー確率バトル（中2 確率） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ---------- */
const M = 10, S = 4, N = M * S;                 // 数 1〜10 が 4枚ずつ
const PREDS = N - 1;                            // 山 1組で 39回予想できる
const SHOW = 3;                                 // ミッション②(1) のカード
const USED = [0, 1, 0, 1, 2, 2, 3, 3, 3, 2];    // ミッション④：使ったカードの枚数（A,2,…,10）
const CUR = 5;                                  // ミッション④：いまのカード（使った枚数にふくむ）
const MINI = 5;                                 // ミッション⑤：A〜5 を 1枚ずつ
const MID = 5;                                  // まん中ルール：MID 以下はハイ
const NAME = n => (n === 1 ? 'A' : String(n));
const midRule = c => (c <= MID ? 'H' : 'L');

/* いまのカードが c，ほかの 39枚が残っているときの枚数 */
const counts = c => ({ hi: S * (M - c), lo: S * (c - 1), same: S - 1 });
/* 残り枚数の配列 rest（添字 0 が A）といまの数 c から */
const counts2 = (rest, c) => ({ hi: rest.slice(c).reduce((a, b) => a + b, 0), lo: rest.slice(0, c - 1).reduce((a, b) => a + b, 0), same: rest[c - 1] });
const REST = USED.map(u => S - u);
const Q4 = counts2(REST, CUR), REM4 = REST.reduce((a, b) => a + b, 0);

/* 作戦ごとの当たる回数の期待値（正確な値）：使ったカードの枚数の組を全部数える */
function exact() {
  const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return r; };
  const all = Array.from({ length: N + 1 }, (_, k) => choose(N, k));
  const u = new Array(M).fill(0), high = new Array(N).fill(0), mid = new Array(N).fill(0), cnt = new Array(N).fill(0);
  (function rec(i, k, w) {
    if (i === M) {
      if (k < 1 || k > N - 1) return;
      const p = w / all[k], rem = N - k; let low = 0;
      for (let r = 0; r < M; r++) {
        const R = S - u[r];
        if (u[r] > 0) { const q = p * u[r] / k, hi = rem - low - R; high[k] += q * hi / rem; mid[k] += q * (midRule(r + 1) === 'H' ? hi : low) / rem; cnt[k] += q * Math.max(hi, low) / rem; }
        low += R;
      }
      return;
    }
    for (let c = 0; c <= S; c++) { u[i] = c; rec(i + 1, k + c, w * choose(S, c)); }
    u[i] = 0;
  })(0, 0, 1);
  const sum = a => a.reduce((x, y) => x + y, 0);
  return { high: sum(high), mid: sum(mid), cnt: sum(cnt), last: cnt[N - 1], per: cnt };
}
/* シミュレーション（乱数の種を固定） */
function simulate(games) {
  let seed = 20261226; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const sum = { high: 0, mid: 0, cnt: 0 }, cmp = { win: 0, tie: 0, lose: 0 }; const deck = [];
  for (let r = 1; r <= M; r++) for (let s = 0; s < S; s++) deck.push(r);
  for (let g = 0; g < games; g++) {
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    const rest = new Array(M).fill(S); let h = 0, m = 0, c = 0;
    for (let k = 0; k < N - 1; k++) {
      const cur = deck[k], nx = deck[k + 1]; rest[cur - 1]--;
      const q = counts2(rest, cur), ans = nx > cur ? 'H' : nx < cur ? 'L' : '=';
      if (ans === 'H') h++;
      if (ans === midRule(cur)) m++;
      if (ans === (q.hi >= q.lo ? 'H' : 'L')) c++;
    }
    sum.high += h; sum.mid += m; sum.cnt += c;
    if (c > m) cmp.win++; else if (c === m) cmp.tie++; else cmp.lose++;
  }
  return { high: sum.high / games, mid: sum.mid / games, cnt: sum.cnt / games, win: cmp.win / games, tie: cmp.tie / games, lose: cmp.lose / games };
}
/* ミッション⑤：A〜5 の 2枚を続けてひく */
const miniPairs = () => { const p = []; for (let a = 1; a <= MINI; a++) for (let b = 1; b <= MINI; b++) if (a !== b) p.push([a, b]); return p; };
const miniMid = a => (a <= 2 ? 'H' : a >= 4 ? 'L' : 'H');   // 3 はどちらでも同じ
const miniWin = rule => miniPairs().filter(([a, b]) => (b > a ? 'H' : 'L') === rule(a)).length;
/* ボーナス：A〜4 を 3枚続けてひき，毎回「残りの多いほう」。2回とも当たる並び方 */
function bonus() {
  let ok = 0, all = 0;
  for (let a = 1; a <= 4; a++) for (let b = 1; b <= 4; b++) for (let c = 1; c <= 4; c++) {
    if (a === b || b === c || a === c) continue; all++;
    const rest = [1, 1, 1, 1];
    const guess = cur => { rest[cur - 1] = 0; const q = counts2(rest, cur); return q.hi >= q.lo ? 'H' : 'L'; };
    const g1 = guess(a), g2 = guess(b);
    if (g1 === (b > a ? 'H' : 'L') && g2 === (c > b ? 'H' : 'L')) ok++;
  }
  return { ok, all };
}
const EX = exact(), SIM = simulate(100000), BN = bonus();
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (a, b) => `<span style="display:inline-block;vertical-align:middle;text-align:center;line-height:1.15;font-size:0.92em"><span style="display:block;border-bottom:0.25mm solid #000;padding:0 0.8mm">${a}</span><span style="display:block">${b}</span></span>`;
const red = (a, b) => (gcd(a, b) > 1 ? `${frac(a, b)}＝${frac(a / gcd(a, b), b / gcd(a, b))}` : frac(a, b));

/* ---------- 図 ---------- */
const back = w => { const h = w * 1.4; let g = L.rect(0.3, 0.3, w - 0.6, h - 0.6, `rx="${w * 0.1}" fill="#fff"`); for (let t = -h; t < w; t += 2.2) { const x1 = Math.max(1, t), x2 = Math.min(w - 1, t + h - 2); if (x2 > x1) g += L.line(x1, 1 + (x1 - t), x2, 1 + (x2 - t), 'stroke="#888" stroke-width="0.25"'); } return L.svg(w, h, g + L.text(w / 2, h / 2, '？', w * 0.55, 'font-weight="bold"')); };
/* 使ったカードの表：上が数，下の 4マス。×が使ったカード */
function usedFig() {
  const cw = 10, ch = 7, x0 = 24, w = x0 + cw * M + 1, h = 8 + ch * S + 8; let g = '';
  g += L.text(x0 / 2, 4, '数', 3.4) + L.text(x0 / 2, 8 + ch * 2, '4枚ずつ', 3.2);
  for (let r = 1; r <= M; r++) {
    const x = x0 + cw * (r - 1);
    g += L.text(x + cw / 2, 4, NAME(r), 4, 'font-weight="bold"');
    for (let s = 0; s < S; s++) {
      const y = 8 + ch * s, used = s < USED[r - 1];
      g += L.rect(x, y, cw, ch, used ? 'fill="#ddd"' : 'fill="#fff"');
      if (used) g += L.line(x + 2, y + 1.3, x + cw - 2, y + ch - 1.3, 'stroke-width="0.5"') + L.line(x + 2, y + ch - 1.3, x + cw - 2, y + 1.3, 'stroke-width="0.5"');
    }
  }
  const cx = x0 + cw * (CUR - 1);
  g += L.rect(cx - 0.3, 0.5, cw + 0.6, 8 + ch * S, 'stroke-width="0.9"') + L.text(cx + cw / 2, h - 3.5, '↑いまのカード', 3.4, 'font-weight="bold"');
  return L.svg(w, h, g);
}

/* ---------- 生徒用 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2mm">${body}</div>`;
const F = (w = 9) => `（　${'　'.repeat(w / 3)}）`;
const nums = Array.from({ length: M }, (_, i) => i + 1);
const rec10 = `<table class="t"><tr><th style="width:30mm">回</th>${nums.map(i => `<th>${i}</th>`).join('')}</tr>${[['いまの数', 6], ['予想（↑ ↓）', 6], ['○ ×', 6]].map(([l, h]) => `<tr style="height:${h}mm"><th>${l}</th>${'<td></td>'.repeat(M)}</tr>`).join('')}</table>`;
const bigTable = `<table class="t"><tr><th style="width:36mm">いまの数</th>${nums.map(i => `<th>${NAME(i)}</th>`).join('')}</tr>${['大きい札（ハイ）', '小さい札（ロー）', 'どちらを言う？'].map(l => `<tr style="height:8mm"><th>${l}</th>${'<td></td>'.repeat(M)}</tr>`).join('')}</table>`;
const tally = `<table class="t"><tr><th style="width:16mm">係</th><th style="width:62mm">作戦（この通りに予想する）</th><th>当たった回数（正の字）</th><th style="width:18mm">合計</th></tr>${[['1', '勘（自由に決める）'], ['2', 'いつも「ハイ」'], ['3', `まん中ルール（${MID}以下はハイ，${MID + 1}以上はロー）`], ['4', '残りを数えて，多いほうを言う（同じ枚数ならハイ）']].map(([n, t]) => `<tr style="height:9mm"><th>${n}</th><td class="l">${t}</td><td></td><td></td></tr>`).join('')}</table>`;
const s1 = `
<div class="rule"><h3>ルール　班でトランプ 1組の A〜10 の 40枚（J・Q・K・ジョーカーはぬく）・3〜4人</h3>
<div class="row"><div class="col" style="gap:0">
<p>● A＝1。山をよく切り，親が 1枚を表にする（<b>いまの数</b>）。</p>
<p>● 次が<b>大きい（ハイ）</b>か<b>小さい（ロー）</b>かを予想する。</p>
<p>● 「せーの」で親指を<b>上＝ハイ，下＝ロー</b>。親がめくる。</p>
<p>● 当たれば 1点。<b>同じ数は全員はずれ</b>。</p>
<p>● めくった札が次の「いまの数」。使った札は<b>数ごとの列</b>に置く。</p>
<p>● 点の多い人の勝ち（同点は引き分け）。山が終われば切り直す。</p>
</div><div style="width:52mm" class="center"><div style="display:flex;gap:3mm;justify-content:center;align-items:center">${L.card(NAME(SHOW), 'h', 14)}<span style="font-size:16pt">→</span>${back(14)}</div><p style="line-height:1.4;margin-top:1mm">いまの数が 3。あなたなら<br>ハイ？ ロー？</p></div></div></div>
<h2>ミッション①　まずは勘で 10回勝負！</h2>
${rec10}
<p>当たり（　　　）回／10回　　同じ数が出た（　　　）回</p>
<h2>ミッション②　確率で考えよう（いまの数の 1枚を使ったので，残りは 39枚）</h2>
<p><b>(1)</b> いまの数が <b>${SHOW}</b> のとき，残り 39枚のうち，</p>
<p>　ハイになる札は（　　　）枚 → 確率（　　　　）　　ローになる札は（　　　）枚 → 確率（　　　　）</p>
<p>　同じ数の札は（　　　）枚 → 確率（　　　　）　　3つの確率をたすと（　　　　）</p>
<p><b>(2)</b> いまの数が A〜10 のときを全部調べ，ハイとローの<b>枚数</b>を書こう（どれも残り 39枚）。</p>
${bigTable}
<p><b>(3)</b> 勝つための作戦：いまの数が（　　　）以下なら（　　　　），（　　　）以上なら（　　　　）と言う。</p>
<p><b>(4)</b> (2)の表を見て，「同じ数が出る確率」はいまの数によって変わる？（　　　　　　　　　　）</p>
<h2>ミッション③　作戦対決！ どれがいちばん強い？（山がなくなるまで ${PREDS}回）</h2>
<p>切り直して，4人が 1つずつ作戦を受け持ち，<b>同じカード</b>で予想する（3人の班は 1の係は休み）。</p>
${tally}
<p>いちばん当たった作戦は（　　）。当たった割合は（　　　）回／${PREDS}回 ＝ 約（　　　）％</p>`;

const miniTable = () => { const c = 11, lab = 18; return `<table class="t" style="width:${lab + c * MINI + 1}mm"><tr><th style="font-size:7.5pt;width:${lab}mm;padding:0">たて1枚め<br>よこ2枚め</th>${Array.from({ length: MINI }, (_, i) => `<th style="width:${c}mm">${NAME(i + 1)}</th>`).join('')}</tr>${Array.from({ length: MINI }, (_, i) => `<tr style="height:9mm"><th>${NAME(i + 1)}</th>${Array.from({ length: MINI }, (_, j) => (i === j ? '<td style="background:#999"></td>' : '<td></td>')).join('')}</tr>`).join('')}</table>`; };
const s2 = `
<h2>ミッション④　数える人だけが分かること</h2>
<p>下の図で，×が使ったカード（いまのカードもふくむ）。いまの数は <b>${CUR}</b> です。</p>
${usedFig()}
<p>残り（　　　）枚。ハイの確率（　　　　），ローの確率（　　　　）。言うのは（　　　　）。</p>
<p>まん中ルールの人は「　　　　」と言う。数えると，なぜちがうの？（　　　　　　　　　　　　　　　　　　）</p>
<h2>ミッション⑤　ミニ版で確率を調べる（A〜${MINI} の ${MINI}枚・2枚続けてひく）</h2>
<div class="row"><div>${miniTable()}</div><div class="col">
<p>作戦：1枚めが A・2 はハイ，4・5 はロー，3 はハイと言う。</p>
<p>表のうち，当たるマスに○をつけよう。</p>
<p>全部で（　　　）通り。当たる確率は（　　　　）。</p>
<p>「いつもハイ」なら，当たる確率は（　　　　）。</p>
</div></div>
<h2>ミッション⑥　名人への挑戦</h2>
<p><b>(1)</b> 次の予想が<b>かならず当たる</b>（確率 1）のは，どんな場面？ 1つ作ろう。</p>
${wr(11)}
<p><b>(2)</b> この勝負で，いちばん勝ちやすい作戦を，理由もつけて書こう。</p>
${wr(17)}
<p><b>ボーナス</b>　A〜4 の 4枚で 3枚続けてひく。毎回「残りの多いほう」（同じ枚数ならハイ）を言うとき，2回とも当たる確率を<b>樹形図</b>で求めよう。（　　　　）</p>
${wr(33)}
<p>ふり返り（ひとこと）：</p>${wr(9)}`;

/* ---------- 先生用 ---------- */
const ansTable = `<table class="t"><tr><th style="width:36mm">いまの数</th>${nums.map(i => `<th>${NAME(i)}</th>`).join('')}</tr><tr><th>ハイの枚数</th>${nums.map(i => `<td>${counts(i).hi}</td>`).join('')}</tr><tr><th>ローの枚数</th>${nums.map(i => `<td>${counts(i).lo}</td>`).join('')}</tr><tr><th>言うほう</th>${nums.map(i => `<td>${counts(i).hi > counts(i).lo ? 'ハイ' : 'ロー'}</td>`).join('')}</tr></table>`;
const pc = x => (x * 100).toFixed(0) + '%';
const midAns = () => { const c = 9.5; return `<table class="t" style="width:${13 + c * MINI + 1}mm"><tr><th style="width:13mm;font-size:7.5pt;padding:0">たて1枚め</th>${Array.from({ length: MINI }, (_, i) => `<th style="width:${c}mm">${NAME(i + 1)}</th>`).join('')}</tr>${Array.from({ length: MINI }, (_, i) => `<tr><th>${NAME(i + 1)}</th>${Array.from({ length: MINI }, (_, j) => (i === j ? '<td style="background:#999"></td>' : `<td>${(j > i ? 'H' : 'L') === miniMid(i + 1) ? '○' : ''}</td>`)).join('')}</tr>`).join('')}</table>`; };
const t1 = `
<div class="box"><b>ねらい</b>　「起こりうる場合を全部数えて，確率を求める」ことを，ゲームの作戦を決める道具として使う。勘・決め打ち・まん中ルール・数える作戦を<b>同じカードで実験</b>してくらべ，確率が大きいほうを選ぶと勝ちやすいことを体感する。<br><b>準備</b>　トランプ 班に 1組（A〜10 の 40枚を先に分けておくと早い），プリント（両面 1枚）。机の上に 10列分の場所。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜4分</td><td class="l">40枚に分ける。ルール説明。一度，全員で 1回だけ練習する。</td></tr>
<tr><td>4〜12分</td><td class="l">ミッション①（勘で 10回）。「勝った理由はある？」と聞いておく。</td></tr>
<tr><td>12〜23分</td><td class="l">ミッション②。(1)は全体で確認（28/39，8/39，3/39）。(2)は班で手分け。(3)で切りかえる数を言葉にする。</td></tr>
<tr><td>23〜36分</td><td class="l">ミッション③（カードを切り直して，山がなくなるまで）。係は固定。途中で「今のところ順位は？」と聞く。黒板に班ごとの結果を書く。</td></tr>
<tr><td>36〜42分</td><td class="l">ミッション④。図を見て個人 → 班で説明し合う。</td></tr>
<tr><td>42〜48分</td><td class="l">ミッション⑤・⑥。早い班はボーナス。</td></tr>
<tr><td>48〜50分</td><td class="l">黒板の結果を全員で見てまとめ。ふり返り。</td></tr></table>
<h2>答え</h2>
<p><b>② (1)</b>　ハイ ${counts(SHOW).hi}枚 → ${red(counts(SHOW).hi, 39)}　　ロー ${counts(SHOW).lo}枚 → ${red(counts(SHOW).lo, 39)}　　同じ ${counts(SHOW).same}枚 → ${red(counts(SHOW).same, 39)}　　3つの和は 1</p>
<p><b>② (2)</b></p>${ansTable}
<p><b>(3)</b> ${MID}以下なら<b>ハイ</b>，${MID + 1}以上なら<b>ロー</b>。　<b>(4)</b> 変わらない（いつも 3枚 → ${red(3, 39)}）。</p>
<p><b>④</b>　残り ${REM4}枚。ハイ ${Q4.hi}枚 → ${red(Q4.hi, REM4)}，ロー ${Q4.lo}枚 → ${red(Q4.lo, REM4)}（同じ数 ${Q4.same}枚）。言うのは<b>ロー</b>。まん中ルールは「ハイ」。大きい札がたくさん出てしまい，残りは小さい札のほうが多いから。</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<div class="row"><div><p><b>⑤</b></p>${midAns()}</div><div class="col"><p>全部で ${miniPairs().length}通り（5×4）。この作戦で当たる確率は ${red(miniWin(miniMid), miniPairs().length)}。「いつもハイ」は ${red(miniWin(() => 'H'), miniPairs().length)}。</p></div></div>
<p><b>⑥ (1)</b> 例：いまの数が A で，ほかの A が全部使われている（残りはどれも A より大きい → ハイが確率 1）。10 で，ほかの 10が全部使われていてローと言うのも同じ。<br><b>(2)</b> 例：残りを数えて多いほうを言う。当たる確率が大きいほうをいつも選べるから。まん中ルールはそれとほとんど同じ強さ。<br><b>ボーナス</b> ${red(BN.ok, BN.all)}（3枚の並び方 ${BN.all}通りのうち ${BN.ok}通り）。</p>
<h2>作戦の強さ（コンピュータで確かめた値・山 1組で ${PREDS}回予想）</h2>
<table class="t"><tr><th>作戦</th><th>当たる回数の平均</th><th>1回あたり</th></tr>
<tr><td class="l">勘（でたらめ）・いつもハイ</td><td>${EX.high.toFixed(1)}回</td><td>約${pc(EX.high / PREDS)}</td></tr>
<tr><td class="l">まん中ルール</td><td>${EX.mid.toFixed(1)}回</td><td>約${pc(EX.mid / PREDS)}</td></tr>
<tr><td class="l">残りを数えて，多いほう（いちばん強い）</td><td>${EX.cnt.toFixed(1)}回</td><td>約${pc(EX.cnt / PREDS)}</td></tr></table>
<p>数える作戦とまん中ルールの差は，平均 ${(EX.cnt - EX.mid).toFixed(1)}回だけです。1回の実験（山 1組）では，数える人の勝ちが約 ${pc(SIM.win)}，引き分けが約 ${pc(SIM.tie)}，まん中ルールの勝ちが約 ${pc(SIM.lose)}（シミュレーション 10万回）。<b>数える作戦が負ける班があっても当たり前</b>です。「確率が大きいほうを選んでも，必ず勝つわけではない。何回もやると差が出る」と話すと，確率の意味の学習になります。差がはっきり出るのは山の終わりで，最後の 1回は，数えていれば約 ${pc(EX.last)} の確率で当たります（はずれるのは最後の 2枚が同じ数のときだけ）。</p>
<p>クラス全体の合計を黒板に出すと，勘・いつもハイ と，まん中・数える の差（約 ${(EX.mid - EX.high).toFixed(0)}回）はまず確実に見えます。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>分母を 40のままにする → 「いま表にした 1枚は，もう山にないね」。</li>
<li>同じ数を忘れて，ハイ＋ロー＝1 にする → 「3つめの場合は何？」。</li>
<li>④で「5だからハイ」→ 「ルールは<b>全部残っているとき</b>の話。いま残っている札を数えよう」。</li>
<li>予想をあとから変える → 「せーの」で出したら変えない，と最初に約束する。</li>
</ul>
<h2>盛り上げ方</h2>
<ul><li>最後に先生が黒板で「大勝負」：クラス全員が立ち，ハイかローを手で出す。はずれた人は座る。最後まで残った人に拍手。「残っている枚数」を黒板に書きながら進めると，数える人が有利なのが分かる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  const deck = []; for (let r = 1; r <= M; r++) for (let s = 0; s < S; s++) deck.push(r);
  for (let c = 1; c <= M; c++) {
    const rest = [...deck]; rest.splice(rest.indexOf(c), 1);
    const q = counts(c);
    assert(q.hi === rest.filter(x => x > c).length && q.lo === rest.filter(x => x < c).length && q.same === rest.filter(x => x === c).length, '表 ' + c);
    assert((q.hi > q.lo) === (c <= MID) && q.hi !== q.lo, 'まん中ルール ' + c);
  }
  assert(USED.every(u => u >= 0 && u <= S) && USED[CUR - 1] >= 1, '使った枚数');
  assert(Q4.hi + Q4.lo + Q4.same === REM4 && REM4 === N - USED.reduce((a, b) => a + b, 0), '④の合計');
  assert(midRule(CUR) === 'H' && Q4.lo > Q4.hi, '④はまん中ルールと逆になる');
  assert(Math.abs(EX.high - PREDS * (1 - (S - 1) / PREDS) / 2) < 1e-9, 'いつもハイ');
  assert(Math.abs(EX.mid - 28) < 1e-9, 'まん中ルール 28回');
  assert(EX.cnt >= EX.mid, '数える作戦が最強');
  assert(Math.abs(SIM.high - EX.high) < 0.05 && Math.abs(SIM.mid - EX.mid) < 0.05 && Math.abs(SIM.cnt - EX.cnt) < 0.05, 'シミュレーションと一致');
  assert(Math.abs(EX.last - 36 / 39) < 1e-9, '最後の 1回');
  assert(miniPairs().length === 20 && miniWin(miniMid) === 16 && miniWin(() => 'H') === 10, 'ミニ版');
  assert(miniWin(a => (a === 3 ? 'L' : miniMid(a))) === miniWin(miniMid), '3 はどちらでも同じ');
  assert(BN.all === 24 && BN.ok === 16, 'ボーナス');
}

module.exports = {
  id: 'trump2', no: 10, title: 'ハイ＆ロー確率バトル', kind: 'トランプ', grade: '中2', prep: 'トランプ（班で1組）・鉛筆',
  lead: '次のカードは上か下か。残りを数えて確率で勝つ',
  student: [page(s1), page(s2)], teacher: [page(t1), page(t2)], verify,
};
