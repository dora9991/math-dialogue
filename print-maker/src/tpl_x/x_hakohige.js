/* ================================================================
   中2　データの分布（四分位数・箱ひげ図）— 追加の問題
   四分位数は教科書の方法（tpl_c2_hakohige.js と同じ）：データを小さい順に並べて半分に分け
   （データの個数が奇数のときは中央値を除く），前半の中央値を第 1 四分位数，後半の中央値を第 3 四分位数とする。
   答えはすべてデータから計算し，別の方法（順位の公式）で求めた四分位数と照らし合わせる（合わなければ例外）。
   「箱ひげ図から正しいといえるか」は，箱ひげ図に合うデータの範囲（各順位の値の下限・上限）を求めて判定し，
   人数の最小・最大は，その人数になるデータを実際に作って確かめる。すべてオリジナル。
   ================================================================ */
(() => {
  'use strict';
  const U = 'hakohige';

  /* もとからある大問の，小問ごとの難しさ */
  setLvs('hakohige_read', [1, 1, 2, 1]);
  setLvs('hakohige_compare', [1, 2, 2]);
  setLvs('hakohige_hist_match', [3, 3, 3]);
  setLvs('hakohige_ex_judge', [4]);
  setLvs('hakohige_ex_change', [1, 4, 2]);

  /* ---------------- 四分位数（2 通りの求め方） ---------------- */
  const md = (s) => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  /* A：教科書の手順そのまま（半分に分けて，それぞれの中央値） */
  function qA(xs) {
    const s = xs.slice().sort((a, b) => a - b), n = s.length, h = Math.floor(n / 2);
    return { s, n, min: s[0], q1: md(s.slice(0, h)), q2: md(s), q3: md(s.slice(n - h)), max: s[n - 1] };
  }
  /* B：順位の公式（第 1 四分位数は (⌊n/2⌋+1)/2 番目，第 3 四分位数は上から同じ順位。半端なら前後の平均） */
  function qB(xs) {
    const s = xs.slice().sort((a, b) => a - b), n = s.length, m = Math.floor(n / 2), p1 = (m + 1) / 2;
    const at = (p) => (s[Math.floor(p) - 1] + s[Math.ceil(p) - 1]) / 2;
    return { min: s[0], q1: at(p1), q2: at((n + 1) / 2), q3: at(n + 1 - p1), max: s[n - 1] };
  }
  const KEYS = ['min', 'q1', 'q2', 'q3', 'max'];
  function Q(xs) {
    if (xs.length < 4 || xs.some((v) => !Number.isFinite(v))) throw new Error('データがおかしい');
    const a = qA(xs), b = qB(xs);
    KEYS.forEach((k) => { if (Math.abs(a[k] - b[k]) > 1e-9) throw new Error('検算NG 四分位数 ' + k); });
    a.iqr = a.q3 - a.q1; a.rng = a.max - a.min; a.five = KEYS.map((k) => a[k]);
    return a;
  }
  const uu = (u) => (/^[A-Za-z]/.test(u) ? u + ' ' : u);   /* 単位のあとに日本語が続くとき（25 m 以上） */
  const nmS = (t) => (/^[0-9]/.test(t) ? ' ' : '') + t;
  const nmu = (cx) => nmS(cx.nm) + (/得点$/.test(cx.nm) ? '' : `（${cx.u}）`);   /* 得点（点）とはしない */
  const NM5 = ['最小値', '第 1 四分位数', '中央値', '第 3 四分位数', '最大値'];
  const fv = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100));
  const fm = (v) => (v < 0 ? '$' + fv(v) + '$' : fv(v));           /* 文の中の数（負の数は数式に） */
  const fp = (v) => (v < 0 ? '(' + fv(v) + ')' : fv(v));           /* 数式の中で，ひく数 */
  const lst = (xs) => '$' + xs.map(fv).join(',\\ ') + '$';
  /* 解説用：中央値の求め方を文にする（k 個の中央値は，奇数なら真ん中，偶数なら真ん中 2 つの平均） */
  const mph = (s) => { const k = s.length; return k % 2 ? `${(k + 1) / 2} 番目の ${fm(md(s))}` : `${k / 2} 番目と ${k / 2 + 1} 番目の平均 $(${fv(s[k / 2 - 1])}+${fp(s[k / 2])})\\div 2=${fv(md(s))}$`; };
  const halves = (q) => { const n = q.s.length, h = Math.floor(n / 2); return { n, h, L: q.s.slice(0, h), R: q.s.slice(n - h) }; };
  const qLines = (q) => { const { n, L, R } = halves(q); return [`小さい順に並べると ${lst(q.s)}`, `${n} 個のデータ（${n % 2 ? '奇数' : '偶数'}）だから，中央値は ${mph(q.s)}${n % 2 ? '。これを除いて前半・後半に分ける' : '。前半・後半に分ける'}`, `前半 ${lst(L)} の中央値が第 1 四分位数で，${mph(L)}`, `後半 ${lst(R)} の中央値が第 3 四分位数で，${mph(R)}`]; };
  /* 順位 p（1 つか 2 つ）の値を文にする */
  const atTx = (s, p, u) => (p.length === 1 ? `${p[0]} 番目は ${fm(s[p[0] - 1])}${u}` : `${p[0]} 番目は ${fm(s[p[0] - 1])}${u}，${p[1]} 番目は ${fm(s[p[1] - 1])}${u}で，平均は ${fm((s[p[0] - 1] + s[p[1] - 1]) / 2)}${u}`);
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const seq = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const uniq = (arr) => new Set(arr.map((v) => fv(v))).size === arr.length;
  /* 四分位数などが，小さい方から何番目の値か（1 から数える）。2 つなら，その 2 つの平均 */
  function pos(N) {
    const h = Math.floor(N / 2), m = (a, len) => (len % 2 ? [a + (len + 1) / 2] : [a + len / 2, a + len / 2 + 1]);
    return [[1], m(0, h), m(0, N), m(N - h, h), [N]];
  }
  const posTx = (p) => (p.length === 1 ? `${p[0]} 番目` : `${p[0]} 番目と ${p[1]} 番目の平均`);
  const posAns = (p) => (p.length === 1 ? `${p[0]} 番目の値` : `${p[0]} 番目と ${p[1]} 番目の値の平均`);
  /* 分布の形を変えたデータ（skew：-1 左に長い，0 山形，1 右に長い） */
  function rd(r, n, lo, hi, skew) {
    return seq(1, n).map(() => { let u = (r() + r() + r()) / 3; if (skew > 0) u = u * u; if (skew < 0) u = 1 - (1 - u) * (1 - u); return Math.round(lo + (hi - lo) * u); });
  }

  /* ---------------- 箱ひげ図に合うデータ（整数）の範囲 ----------------
     x[0]≦x[1]≦…≦x[N-1]，最小値・最大値，四分位数の位置の値（1 つならその値，2 つなら和が 2 倍）。
     lo[i]・hi[i] は i 番目の値の下限・上限。矛盾がでたら false。 */
  function cons(N, five) { return pos(N).map((p, k) => ({ p: p.map((i) => i - 1), v: five[k] })); }
  function prop(lo, hi, C) {
    const N = lo.length;
    for (let it = 0; it < 4 * N + 20; it++) {
      let ch = false;
      const up = (i, v) => { if (v > lo[i]) { lo[i] = v; ch = true; } }, dn = (i, v) => { if (v < hi[i]) { hi[i] = v; ch = true; } };
      for (let i = 1; i < N; i++) up(i, lo[i - 1]);
      for (let i = N - 2; i >= 0; i--) dn(i, hi[i + 1]);
      for (const c of C) {
        if (c.p.length === 1) { if (!Number.isInteger(c.v)) return false; up(c.p[0], c.v); dn(c.p[0], c.v); }
        else {
          const [a, b] = c.p, S = Math.round(2 * c.v);
          dn(a, Math.floor(S / 2)); up(b, Math.ceil(S / 2));
          up(a, S - hi[b]); dn(a, S - lo[b]); up(b, S - hi[a]); dn(b, S - lo[a]);
        }
      }
      for (let i = 0; i < N; i++) if (lo[i] > hi[i]) return false;
      if (!ch) return true;
    }
    return true;
  }
  /* 箱ひげ図に合うデータを 1 つ作る（r があれば乱数で，なければ mode 'lo'／'hi' の端）。fix で順位ごとの条件を足せる。
     もともと矛盾していれば null。作ったデータは四分位数を計算し直して確かめる */
  function fill(r, N, five, fix, mode) {
    const lo = Array(N).fill(five[0]), hi = Array(N).fill(five[4]), C = cons(N, five);
    if (fix) fix(lo, hi);
    if (!prop(lo, hi, C)) return null;
    let order = seq(0, N - 1);
    if (r) { const pairs = C.filter((c) => c.p.length === 2).map((c) => c.p[0]); order = pairs.concat(r.shuffle(order.filter((i) => !pairs.includes(i)))); }
    order.forEach((i) => {
      const v = r ? r.int(lo[i], hi[i]) : (mode === 'hi' ? hi[i] : lo[i]);
      lo[i] = hi[i] = v;
      if (!prop(lo, hi, C)) throw new Error('データが作れない');
    });
    const q = Q(lo);
    q.five.forEach((v, k) => { if (!near(v, five[k])) throw new Error('検算NG 作ったデータ'); });
    return lo.slice();
  }
  const okBounds = (N, five, fix) => { const lo = Array(N).fill(five[0]), hi = Array(N).fill(five[4]); fix(lo, hi); return prop(lo, hi, cons(N, five)); };
  /* v 以上の人数の最小・最大（整数のデータ）。それぞれ，その人数になるデータを作って確かめる */
  function geCount(N, five, v) {
    let iS = -1, j0 = N;
    for (let i = N - 1; i >= 0; i--) if (okBounds(N, five, (lo, hi) => { hi[i] = Math.min(hi[i], v - 1); })) { iS = i; break; }
    for (let i = 0; i < N; i++) if (okBounds(N, five, (lo, hi) => { lo[i] = Math.max(lo[i], v); })) { j0 = i; break; }
    const mn = N - (iS + 1), mx = N - j0, cnt = (xs) => xs.filter((x) => x >= v).length;
    const w1 = iS >= 0 ? fill(null, N, five, (lo, hi) => { hi[iS] = Math.min(hi[iS], v - 1); }) : fill(null, N, five);
    const w2 = j0 < N ? fill(null, N, five, (lo) => { lo[j0] = Math.max(lo[j0], v); }, 'hi') : fill(null, N, five, null, 'lo');
    if (!w1 || !w2 || cnt(w1) !== mn || cnt(w2) !== mx) throw new Error('検算NG 人数の範囲');
    return { mn, mx, iS, j0 };
  }
  const leCount = (N, five, v) => { const g = geCount(N, five, v + 1); return { mn: N - g.mx, mx: N - g.mn }; };

  /* ---------------- 図 ---------------- */
  const bxFig = (rows, ax, xl, o) => ({ t: 'boxplot', p: Object.assign({ min: ax[0], max: ax[1], step: ax[2], lstep: ax[3], rows, xl }, o || {}), al: 'c' });
  /* 自由図形で数直線（目もり・数・単位）をかく */
  function axisObjs(objs, ax, X, y, top, xl, u) {
    const [a0, a1, st, ls] = ax;
    for (let v = a0; v <= a1 + 1e-9; v += st) {
      const x = X(v);
      if (top !== undefined) objs.push(DK.seg([x, y], [x, top], { dash: true, w: 0.45 }));
      objs.push(DK.seg([x, y], [x, y - 0.16], { w: 1.1 }));
      if (Math.abs(v / ls - Math.round(v / ls)) < 1e-9) objs.push(DK.txt([x, y - 0.62], String(v).replace('-', '−'), { sz: 12 }));
    }
    objs.push(DK.seg([X(a0) - 0.15, y], [X(a1) + 0.25, y], { w: 1.5 }));
    if (xl) objs.push(DK.txt([X(a1) + 0.45 + ([...xl].length * 6.5) / u, y - 0.62], xl, { sz: 12 }));
  }
  function boxObjs(objs, f, X, yc, hh, ans) {
    const o = (x) => Object.assign(x, ans ? { k: 'a' } : {});
    objs.push(DK.seg([X(f[0]), yc], [X(f[1]), yc], o({ w: 1.6 })), DK.seg([X(f[3]), yc], [X(f[4]), yc], o({ w: 1.6 })));
    objs.push(DK.poly([[X(f[1]), yc - hh], [X(f[3]), yc - hh], [X(f[3]), yc + hh], [X(f[1]), yc + hh]], [], 'soft', o({ w: 1.6 })));
    objs.push(DK.seg([X(f[2]), yc - hh], [X(f[2]), yc + hh], o({ w: 2.4 })));
    [0, 4].forEach((k) => objs.push(DK.seg([X(f[k]), yc - 0.28], [X(f[k]), yc + 0.28], o({ w: 1.4 }))));
  }

  /* ---------------- 場面 ---------------- */
  /* 箱ひげ図の問題：目もり [左端, 右端, 目もり, 数字の間隔]。5 つの値は目もりの上にとる */
  const BCX = [
    { nm: '数学のテストの得点', subj: '得点', u: '点', ax: [0, 100, 5, 10], lo: 15, hi: 100, st: 5, gap: 10, xl: '（点）' },
    { nm: '英語のテストの得点', subj: '得点', u: '点', ax: [0, 100, 5, 10], lo: 20, hi: 100, st: 5, gap: 10, xl: '（点）' },
    { nm: 'ハンドボール投げの記録', subj: '記録', u: 'm', ax: [0, 40, 1, 5], lo: 6, hi: 39, st: 1, gap: 3, xl: '（m）' },
    { nm: '握力の記録', subj: '記録', u: 'kg', ax: [10, 50, 1, 5], lo: 12, hi: 49, st: 1, gap: 3, xl: '（kg）' },
    { nm: '通学時間', subj: '通学時間', u: '分', ax: [0, 60, 2, 10], lo: 2, hi: 58, st: 2, gap: 4, xl: '（分）' },
  ];
  const BCX_SCORE = BCX.slice(0, 2);
  /* 5 つの値（目もりの上・間をあける・ほどよい広がり） */
  function genFive(r, cx, o) {
    o = o || {};
    const a = Math.ceil(cx.lo / cx.st), b = Math.floor(cx.hi / cx.st), gap = o.gap || cx.gap;
    return tryUntil(() => r.sample(seq(a, b), 5).sort((x, y) => x - y).map((i) => i * cx.st),
      (f) => f.every((v, k) => k === 0 || v - f[k - 1] >= gap) && f[4] - f[0] >= 0.45 * (cx.hi - cx.lo) && f[3] - f[1] <= 0.62 * (f[4] - f[0]) && f[3] - f[1] >= 0.2 * (f[4] - f[0]), 4000);
  }
  const intNote = (cx) => `（${cx.subj}はすべて整数とします。）`;

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 箱ひげ図の各部分が表す値 ---- */
  function partsFig(cx, f, lab) {
    const [a0, a1] = cx.ax, u = 30, s = 13 / (a1 - a0), X = (v) => 0.5 + (v - a0) * s, objs = [], yA = 1.0, yc = 3.6, hh = 0.55;
    axisObjs(objs, cx.ax, X, yA, 4.25, cx.xl, u);
    boxObjs(objs, f, X, yc, hh);
    ['ア', 'イ'].forEach((L, k) => {
      const i = lab[k], x = X(f[i]), tip = i === 0 || i === 4 ? yc - 0.34 : yc - hh - 0.06;
      objs.push(DK.seg([x, 2.05], [x, tip], { arrow: 'end', w: 1.2 }));
      objs.push(DK.txt([x, 1.68], L, { sz: 15 }));
    });
    objs.push(DK.seg([X(f[1]), yc + hh + 0.42], [X(f[3]), yc + hh + 0.42], { arrow: 'both', w: 1.2 }));
    objs.push(DK.txt([(X(f[1]) + X(f[3])) / 2, yc + hh + 0.92], 'ウ', { sz: 15 }));
    return DK.fig(13 + 2.4, 5.7, u, objs, { al: 'c', sc: 0.92 });
  }
  const PDESC = ['左のひげの左はし', '箱の左はし', '箱の中の線', '箱の右はし', '右のひげの右はし'];
  T({ id: 'hakohige_x_parts', unit: U, sub: 'hako', level: 1, name: '箱ひげ図の各部分が表す値（用語と読みとり）', kw: '箱ひげ図 用語 最小値 最大値 第1四分位数 中央値 第3四分位数 四分位範囲 箱 ひげ 読みとる',
    instr: '次の問いに答えなさい。', sp: 10, pts: 5,
    gen(r) {
      const cx = r.pick(BCX), N = r.pick([25, 27, 28, 30, 32, 35]), five = genFive(r, cx), q = Q(fill(r, N, five));
      const [i, j] = r.sample([0, 1, 2, 3, 4], 2).sort((a, b) => a - b);
      return {
        q: `下の図は，ある学級の生徒 ${N} 人の${nmS(cx.nm)}を箱ひげ図に表したものです。図のア，イが表す値を何といいますか。また，その値を答えなさい。さらに，ウで示した箱の横の長さが表す値を何といいますか。また，その値を求めなさい。`,
        a: `ア ${NM5[i]}，${fv(q.five[i])} ${cx.u}　イ ${NM5[j]}，${fv(q.five[j])} ${cx.u}　ウ 四分位範囲，$${fv(q.q3)}-${fv(q.q1)}=${fv(q.iqr)}$（${cx.u}）`,
        fig: partsFig(cx, q.five, [i, j]),
        e: `【考え方】箱ひげ図は左から 最小値・第 1 四分位数・中央値・第 3 四分位数・最大値 の順。箱の左はしが第 1，右はしが第 3 四分位数，箱の中の線が中央値。\nア：${PDESC[i]}だから ${NM5[i]}で，図から ${fv(q.five[i])} ${cx.u}\nイ：${PDESC[j]}だから ${NM5[j]}で，図から ${fv(q.five[j])} ${cx.u}\nウ：箱の横の長さは（第 3 四分位数）−（第 1 四分位数）で，四分位範囲。$${fv(q.q3)}-${fv(q.q1)}=${fv(q.iqr)}$（${cx.u}）\nよって ア ${NM5[i]}，イ ${NM5[j]}，ウ 四分位範囲 ${fv(q.iqr)} ${cx.u}`,
      };
    } });

  /* ---- 四分位数は何番目の値か ---- */
  T({ id: 'hakohige_x_position', unit: U, sub: 'shibun', level: 1, name: '四分位数は小さい方から何番目の値か', kw: '四分位数 何番目 位置 データの個数 奇数 偶数 中央値 第1四分位数 第3四分位数',
    instr: '次の問いに答えなさい。', sp: 12, pts: 4,
    gen(r) {
      const N = r.int(13, 40), who = r.pick(['生徒の 50 m 走の記録', '生徒の 1 日の睡眠時間', '生徒の通学時間', '生徒の数学のテストの得点', '生徒の 1 か月の読書時間']);
      const pairs = [[1, 3], [2, 1], [2, 3], [1, 3]], [k1, k2] = r.pick(pairs), P = pos(N);
      /* 検算：1, 2, …, N のデータで四分位数を計算すると，値がそのまま順位になる */
      const q = Q(seq(1, N));
      [k1, k2].forEach((k) => { const p = P[k], v = p.length === 1 ? p[0] : (p[0] + p[1]) / 2; chkEq(F(Math.round(v * 2), 2), F(Math.round(q.five[k] * 2), 2), '順位'); });
      const nmK = (k) => (k === 2 ? '中央値' : NM5[k]);
      return {
        q: `${N} 人の${who}を，小さい順に並べました。このデータの${nmK(k1)}と${nmK(k2)}は，それぞれ小さい方から何番目の値ですか。2 つの値の平均になるときは，「○番目と○番目の値の平均」のように答えなさい。`,
        a: `${nmK(k1)}：${posAns(P[k1])}，${nmK(k2)}：${posAns(P[k2])}`,
        e: (() => { const h = Math.floor(N / 2);
          return `【考え方】小さい順に並べ，中央値で前半と後半に分ける。第 1 四分位数は前半の中央値，第 3 四分位数は後半の中央値。\n${N} 個（${N % 2 ? '奇数' : '偶数'}）だから，中央値は小さい方から ${posTx(P[2])}。${N % 2 ? `これを除いて前半 ${h} 個・後半 ${h} 個` : `前半 ${h} 個・後半 ${h} 個`}に分ける\n前半は 1 番目から ${h} 番目の ${h} 個。その中央値だから，第 1 四分位数は ${posTx(P[1])}\n後半は ${N - h + 1} 番目から ${N} 番目の ${h} 個。その中央値だから，第 3 四分位数は ${posTx(P[3])}\nよって ${nmK(k1)}は ${posTx(P[k1])}，${nmK(k2)}は ${posTx(P[k2])}`; })(),
      };
    } });

  /* ---- 負の数をふくむデータ（最低気温） ---- */
  T({ id: 'hakohige_x_temp', unit: U, sub: 'shibun', level: 1, name: '負の数をふくむデータの四分位数と四分位範囲（最低気温）', kw: '四分位数 四分位範囲 気温 最低気温 負の数 データ',
    instr: '次の問いに答えなさい。', sp: 16, pts: 5,
    gen(r) {
      const o = tryUntil(() => { const n = r.int(9, 12), base = r.int(-4, 2), xs = seq(1, n).map(() => base + r.int(-4, 6)); return { n, xs, q: Q(xs) }; },
        (z) => z.xs.some((v) => v < 0) && z.xs.some((v) => v > 0) && z.q.q1 < 0 && new Set(z.xs).size >= z.n - 3 && z.q.iqr >= 2);
      const { n, xs, q } = o, mon = r.pick(['1 月', '2 月', '12 月']);
      return {
        q: `次のデータは，ある地点で ${mon}の ${n} 日間の 1 日の最低気温（℃）を調べたものです。このデータの第 1 四分位数，第 3 四分位数，四分位範囲を求めなさい。\n${lst(xs)}`,
        a: `第 1 四分位数 ${fm(q.q1)} ℃，第 3 四分位数 ${fm(q.q3)} ℃，四分位範囲 ${fv(q.iqr)} ℃`,
        e: `【考え方】負の数は 0 より小さく，絶対値が大きいほど小さい。小さい順に並べ，前半・後半の中央値を求める。\n${qLines(q).join('\n')}\nよって 第 1 四分位数 ${fm(q.q1)} ℃，第 3 四分位数 ${fm(q.q3)} ℃。四分位範囲は $${fv(q.q3)}-${fp(q.q1)}=${fv(q.iqr)}$（℃）`,
      };
    } });

  /* ---- 5 つの値から箱ひげ図をかく ---- */
  T({ id: 'hakohige_x_draw_summary', unit: U, sub: 'hako', level: 1, name: '最小値・四分位数・最大値から箱ひげ図をかく', kw: '箱ひげ図 かく 最小値 最大値 四分位数 四分位範囲',
    instr: '次の問いに答えなさい。', sp: 4, pts: 5,
    gen(r) {
      const cx = r.pick(BCX), N = r.pick([24, 30, 31, 35, 36]), five = genFive(r, cx), q = Q(fill(r, N, five)), f = q.five;
      return {
        q: `ある学級の ${N} 人の${nmS(cx.nm)}を調べたところ，最小値 ${fv(f[0])} ${cx.u}，第 1 四分位数 ${fv(f[1])} ${cx.u}，中央値 ${fv(f[2])} ${cx.u}，第 3 四分位数 ${fv(f[3])} ${cx.u}，最大値 ${fv(f[4])} ${uu(cx.u)}でした。このデータの箱ひげ図を，下の図にかきなさい。また，四分位範囲を求めなさい。`,
        a: `（図の赤い箱ひげ図）四分位範囲は $${fv(f[3])}-${fv(f[1])}=${fv(q.iqr)}$（${cx.u}）`,
        fig: bxFig([], cx.ax, cx.xl, { slots: 1, arows: [{ l: '', v: f }] }),
        e: `【考え方】5 つの値を数直線にとり，第 1〜第 3 四分位数を箱，中央値を線，最小値・最大値をひげで表す。\n箱は ${fv(f[1])} ${uu(cx.u)}から ${fv(f[3])} ${uu(cx.u)}まで，中央値 ${fv(f[2])} ${uu(cx.u)}の位置に線をひく\nひげは，箱の左はしから最小値 ${fv(f[0])} ${uu(cx.u)}まで，箱の右はしから最大値 ${fv(f[4])} ${uu(cx.u)}まで\n四分位範囲は，（第 3 四分位数）−（第 1 四分位数）だから $${fv(f[3])}-${fv(f[1])}=${fv(q.iqr)}$（${cx.u}）`,
      };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- ドットプロットから箱ひげ図をかく ---- */
  T({ id: 'hakohige_x_dotplot', unit: U, sub: 'hako', level: 2, name: 'ドットプロットから四分位数を読み，箱ひげ図をかく', kw: 'ドットプロット 箱ひげ図 かく 四分位数 小テスト 中央値 四分位範囲',
    instr: '次の問いに答えなさい。', sp: 12, pts: 6,
    gen(r) {
      const o = tryUntil(() => { const N = r.int(15, 24), xs = rd(r, N, 0, 10, r.int(-1, 1)).map((v) => Math.max(0, Math.min(10, v))), fr = seq(0, 10).map((v) => xs.filter((x) => x === v).length); return { N, xs, fr, q: Q(xs) }; },
        (z) => Math.max(...z.fr) <= 7 && z.q.iqr >= 2 && z.q.max - z.q.min >= 5);
      const { N, xs, fr, q } = o, u = 30, X = (v) => 0.6 + v * 1.25, objs = [], y0 = 1.0, dy = 0.5, top = y0 + 0.45 + dy * (Math.max(...fr) - 1);
      chkEq(sum(fr), N, '度数');
      const yc = top + 1.0;
      axisObjs(objs, [0, 10, 1, 1], X, y0, yc + 0.6, '（点）', u);
      fr.forEach((c, v) => { for (let k = 0; k < c; k++) objs.push(DK.circ([X(v), y0 + 0.45 + dy * k], 0.19, { fill: 'dark', w: 1 })); });
      boxObjs(objs, q.five, X, yc, 0.38, true);
      const P = pos(N);
      return {
        q: `下の図は，ある学級の ${N} 人が受けた 10 点満点の小テストの得点を，ドットプロットに表したものです。このデータの箱ひげ図を，ドットプロットの上にかきなさい。また，四分位範囲を求めなさい。`,
        a: `（図の赤い箱ひげ図）最小値 ${fv(q.min)} 点，第 1 四分位数 ${fv(q.q1)} 点（${posTx(P[1])}），中央値 ${fv(q.q2)} 点（${posTx(P[2])}），第 3 四分位数 ${fv(q.q3)} 点（${posTx(P[3])}），最大値 ${fv(q.max)} 点。四分位範囲は $${fv(q.q3)}-${fv(q.q1)}=${fv(q.iqr)}$（点）`,
        fig: DK.fig(X(10) + 1.9, yc + 0.9, u, objs, { al: 'c', sc: 0.9 }),
        e: `【考え方】ドットを小さい方から数えて，順位から四分位数を読みとる。\n0 点から順にドットの数は $${fr.join(',\\ ')}$（人）で，合計 ${N} 人\n${N} 人（${N % 2 ? '奇数' : '偶数'}）だから，${N % 2 ? '真ん中の 1 人を除いて，' : ''}前半・後半は ${Math.floor(N / 2)} 人ずつ。前半（1〜${Math.floor(N / 2)} 番目）の真ん中が第 1 四分位数，後半（${N - Math.floor(N / 2) + 1}〜${N} 番目）の真ん中が第 3 四分位数\n第 1 四分位数は ${posTx(P[1])}。${atTx(q.s, P[1], ' 点')}\n中央値は ${posTx(P[2])}。${atTx(q.s, P[2], ' 点')}\n第 3 四分位数は ${posTx(P[3])}。${atTx(q.s, P[3], ' 点')}\nよって 最小値 ${fv(q.min)} 点，最大値 ${fv(q.max)} 点と合わせて箱ひげ図をかく。四分位範囲は $${fv(q.q3)}-${fv(q.q1)}=${fv(q.iqr)}$（点）`,
      };
    } });

  /* ---- 度数の表（とびとびの値）から四分位数 ---- */
  const DISC = [
    { nm: '1 か月に読んだ本の冊数', h: '冊数（冊）', u: '冊', top: 7 },
    { nm: '先週，運動をした日数', h: '日数（日）', u: '日', top: 7 },
    { nm: '先月，図書室を利用した回数', h: '回数（回）', u: '回', top: 6 },
  ];
  T({ id: 'hakohige_x_freq_discrete', unit: U, sub: 'shibun', level: 2, name: '度数の表から四分位数と四分位範囲を求める', kw: '度数分布表 表 四分位数 四分位範囲 冊数 累積度数 中央値',
    instr: '次の問いに答えなさい。', sp: 16, pts: 6,
    gen(r) {
      const cx = r.pick(DISC);
      const o = tryUntil(() => { const N = r.int(20, 32), xs = rd(r, N, 0, cx.top, r.int(-1, 1)), fr = seq(0, cx.top).map((v) => xs.filter((x) => x === v).length); return { N, xs, fr, q: Q(xs) }; },
        (z) => z.q.iqr >= 2 && z.fr.filter((c) => c > 0).length >= cx.top - 1 && Math.max(...z.fr) <= 9);
      const { N, fr, q } = o, P = pos(N), cum = []; fr.forEach((c, i) => cum.push((i ? cum[i - 1] : 0) + c));
      /* 別の求め方：累積度数で各順位の値を読む */
      const valAt = (p) => cum.findIndex((c) => c >= p), byCum = (k) => { const p = P[k]; return p.length === 1 ? valAt(p[0]) : (valAt(p[0]) + valAt(p[1])) / 2; };
      [1, 2, 3].forEach((k) => { if (!near(byCum(k), q.five[k])) throw new Error('検算NG 累積度数'); });
      const rows = [[cx.h].concat(seq(0, cx.top).map(String), ['計']), ['人数（人）'].concat(fr.map(String), [String(N)])];
      return {
        q: `下の表は，ある学級の生徒 ${N} 人について，${cx.nm}を調べたものです。このデータの第 1 四分位数，中央値，第 3 四分位数，四分位範囲を求めなさい。`,
        a: `第 1 四分位数 ${fv(q.q1)} ${cx.u}，中央値 ${fv(q.q2)} ${cx.u}，第 3 四分位数 ${fv(q.q3)} ${cx.u}，四分位範囲 ${fv(q.iqr)} ${cx.u}`,
        e: `【考え方】累積度数を求め，小さい方から数えて四分位数の順位の値を読みとる。\n累積度数は，0 ${cx.u}から順に ${cum.join('，')}（人）\n${N} 人（${N % 2 ? '奇数' : '偶数'}）だから，${N % 2 ? '真ん中の 1 人を除いて，' : ''}前半・後半は ${Math.floor(N / 2)} 人ずつ。前半（1〜${Math.floor(N / 2)} 番目）の真ん中が第 1 四分位数，後半（${N - Math.floor(N / 2) + 1}〜${N} 番目）の真ん中が第 3 四分位数\n第 1 四分位数は ${posTx(P[1])}。累積度数から，${atTx(q.s, P[1], ` ${cx.u}`)}\n中央値は ${posTx(P[2])}。${atTx(q.s, P[2], ` ${cx.u}`)}\n第 3 四分位数は ${posTx(P[3])}。${atTx(q.s, P[3], ` ${cx.u}`)}\nよって 四分位範囲は $${fv(q.q3)}-${fv(q.q1)}=${fv(q.iqr)}$（${cx.u}）`,
        fig: { t: 'table', p: { rows }, al: 'c' },
      };
    } });

  /* ---- 2 つの班の散らばりを四分位範囲でくらべる ---- */
  const RCX = [
    { nm: 'ハンドボール投げの記録', u: 'm', lo: 10, hi: 35 },
    { nm: '握力の記録', u: 'kg', lo: 15, hi: 45 },
    { nm: '1 週間の家庭学習の時間', u: '時間', lo: 3, hi: 24 },
    { nm: '漢字テスト（50 点満点）の得点', u: '点', lo: 18, hi: 50 },
  ];
  T({ id: 'hakohige_x_two_groups', unit: U, sub: 'shibun', level: 2, name: '人数のちがう 2 つの班の四分位範囲をくらべる', kw: '四分位範囲 比較 散らばり 班 奇数 偶数 データ',
    instr: '次の問いに答えなさい。', sp: 18, pts: 6,
    gen(r) {
      const cx = r.pick(RCX), odd = r.pick([9, 11]), even = r.pick([8, 10]), [nA, nB] = r.chance(0.5) ? [odd, even] : [even, odd];
      const o = tryUntil(() => { const A = rd(r, nA, cx.lo, cx.hi, r.int(-1, 1)), B = rd(r, nB, cx.lo, cx.hi, r.int(-1, 1)); return { A, B, qa: Q(A), qb: Q(B) }; },
        (z) => Math.abs(z.qa.iqr - z.qb.iqr) >= 1.5 && new Set(z.A).size >= nA - 2 && new Set(z.B).size >= nB - 2);
      const { A, B, qa, qb } = o, w = qa.iqr > qb.iqr ? 'A 班' : 'B 班';
      return {
        q: `次のデータは，A 班 ${nA} 人と B 班 ${nB} 人の${nmu(cx)}です。それぞれの班の四分位範囲を求め，四分位範囲でくらべたとき，データの散らばりの程度が大きいのはどちらの班か答えなさい。\nA 班　${lst(A)}\nB 班　${lst(B)}`,
        a: `A 班 ${fv(qa.iqr)} ${cx.u}，B 班 ${fv(qb.iqr)} ${cx.u}。散らばりの程度が大きいのは ${w}`,
        e: (() => { const g = (nm, n, q) => { const { L, R } = halves(q); return `${nm} ${n} 人を小さい順に並べると ${lst(q.s)}\n${n % 2 ? `${n} 個は奇数だから中央値 ${fv(q.q2)} を除き，` : ''}前半 ${lst(L)} の中央値は ${mph(L)}，後半 ${lst(R)} の中央値は ${mph(R)}`; };
          return `【考え方】人数がちがっても，班ごとに小さい順に並べて前半・後半に分け，四分位範囲（第 3−第 1 四分位数）をくらべる。\n${g('A 班', nA, qa)}\n${g('B 班', nB, qb)}\nよって 四分位範囲は A 班 $${fv(qa.q3)}-${fv(qa.q1)}=${fv(qa.iqr)}$，B 班 $${fv(qb.q3)}-${fv(qb.q1)}=${fv(qb.iqr)}$（${cx.u}）で，${w}の方が大きい`; })(),
      };
    } });

  /* ---- 箱ひげ図の区切りと全体のおよそ何％ ---- */
  T({ id: 'hakohige_x_quarter', unit: U, sub: 'hako', level: 2, name: '箱ひげ図の区切りと「全体のおよそ何％」', kw: '箱ひげ図 割合 25％ 50％ およそ 人数 四分位数 区間',
    instr: '次の問いに答えなさい。', sp: 12, pts: 5,
    gen(r) {
      const cx = r.pick(BCX), N = r.pick([80, 120, 160, 200]), five = genFive(r, cx), q = Q(fill(r, N, five)), f = q.five;
      const IV = [[1, 3], [0, 2], [2, 4], [0, 3], [1, 4], [3, 4], [0, 1], [1, 2], [2, 3]];
      const [s1, s2] = r.sample(IV, 2), pct = (s) => 25 * (s[1] - s[0]);
      const ph = (s) => (s[0] === 0 ? `${cx.subj}が ${fv(f[s[1]])} ${uu(cx.u)}以下の生徒` : s[1] === 4 ? `${cx.subj}が ${fv(f[s[0]])} ${uu(cx.u)}以上の生徒` : `${cx.subj}が ${fv(f[s[0]])} ${uu(cx.u)}以上 ${fv(f[s[1]])} ${uu(cx.u)}以下の生徒`);
      const an = (s) => `${NM5[s[0]]}から${NM5[s[1]]}までだから，およそ ${pct(s)}％，およそ ${(N * pct(s)) / 100} 人`;
      return {
        q: `下の図は，ある中学校の 2 年生 ${N} 人の${nmS(cx.nm)}を箱ひげ図に表したものです。箱ひげ図の 4 つの区間には，それぞれおよそ 25％ のデータがふくまれると考えます。次のア，イの生徒は，それぞれ全体のおよそ何％と考えられますか。また，およそ何人と考えられますか。\nア　${ph(s1)}\nイ　${ph(s2)}`,
        a: `ア およそ ${pct(s1)}％，およそ ${(N * pct(s1)) / 100} 人　イ およそ ${pct(s2)}％，およそ ${(N * pct(s2)) / 100} 人`,
        e: `【考え方】箱ひげ図の 5 つの値で全体が 4 つの区間に分かれ，各区間におよそ 25％ のデータがふくまれる。1 区間はおよそ $${N}\\times\\frac{25}{100}=${N / 4}$（人）\n${[['ア', s1], ['イ', s2]].map(([l, s]) => `${l}：${NM5[s[0]]}から${NM5[s[1]]}までの ${s[1] - s[0]} 区間だから，$25\\times ${s[1] - s[0]}=${pct(s)}$（％）で，$${N}\\times\\frac{${pct(s)}}{100}=${(N * pct(s)) / 100}$（人）`).join('\n')}\nよって ア およそ ${pct(s1)}％（およそ ${(N * pct(s1)) / 100} 人），イ およそ ${pct(s2)}％（およそ ${(N * pct(s2)) / 100} 人）`,
        fig: bxFig([{ l: '', v: f }], cx.ax, cx.xl),
      };
    } });

  /* ---- 条件にあう箱ひげ図を選ぶ ---- */
  T({ id: 'hakohige_x_box_conditions', unit: U, sub: 'hako', level: 2, name: '範囲・四分位範囲などの条件にあう箱ひげ図を選ぶ', kw: '箱ひげ図 選ぶ 範囲 四分位範囲 中央値 条件 読みとる',
    instr: '次の問いに答えなさい。', sp: 10, pts: 5,
    gen(r) {
      const cx = r.pick(BCX), N = r.pick([30, 32, 35]), st = cx.st;
      const ok = (g) => g.every((v, k) => k === 0 || v - g[k - 1] >= st) && g[4] <= cx.ax[1] && g[0] >= cx.ax[0];
      const shift = (f, k) => { const mk = (ds) => ds.map((d) => { const g = f.slice(); g[k] += d * st; return g; }).filter(ok); let c = mk([-3, -2, 2, 3]); if (!c.length) c = mk([-1, 1]); if (!c.length) throw new Error('x'); return r.pick(c); };
      const { q, f, dec } = tryUntil(() => { const five = genFive(r, cx), q0 = Q(fill(r, N, five)), f0 = q0.five; return { q: q0, f: f0, dec: [shift(f0, 4), shift(f0, 3), shift(f0, 2)] }; }, () => true, 400);
      const L = ['ア', 'イ', 'ウ', 'エ'], order = r.shuffle([0, 1, 2, 3]), all = [f].concat(dec);
      /* 4 つは，条件のどれかで必ず区別できる */
      const sat = (g) => g[0] === f[0] && near(g[4] - g[0], q.rng) && near(g[1], f[1]) && near(g[3] - g[1], q.iqr) && near(g[2], f[2]);
      if (all.filter(sat).length !== 1 || !sat(f)) throw new Error('検算NG 条件');
      const why = ['', `最大値が ${fv(dec[0][4])} ${uu(cx.u)}で範囲が ${fv(dec[0][4] - dec[0][0])} ${cx.u}`, `第 3 四分位数が ${fv(dec[1][3])} ${uu(cx.u)}で四分位範囲が ${fv(dec[1][3] - dec[1][1])} ${cx.u}`, `中央値が ${fv(dec[2][2])} ${cx.u}`];
      const ans = L[order.indexOf(0)];
      return {
        q: `ある学級の ${N} 人の${nmS(cx.nm)}について，次のことがわかっています。このデータの箱ひげ図を，下のア〜エから 1 つ選びなさい。\n・最小値は ${fv(f[0])} ${uu(cx.u)}で，範囲は ${fv(q.rng)} ${cx.u}\n・第 1 四分位数は ${fv(f[1])} ${uu(cx.u)}で，四分位範囲は ${fv(q.iqr)} ${cx.u}\n・中央値は ${fv(f[2])} ${cx.u}`,
        a: ans,
        e: `【考え方】範囲＝最大値−最小値，四分位範囲＝第 3 四分位数−第 1 四分位数 を使って，5 つの値をすべて求める。\n最小値 ${fv(f[0])} ${cx.u}，範囲 ${fv(q.rng)} ${uu(cx.u)}だから，最大値は $${fv(f[0])}+${fv(q.rng)}=${fv(f[4])}$（${cx.u}）\n第 1 四分位数 ${fv(f[1])} ${cx.u}，四分位範囲 ${fv(q.iqr)} ${uu(cx.u)}だから，第 3 四分位数は $${fv(f[1])}+${fv(q.iqr)}=${fv(f[3])}$（${cx.u}）\n中央値は ${fv(f[2])} ${cx.u}\n5 つの値が ${f.map(fv).join('，')} の図は ${ans}。ほかは，${order.map((k, i) => (k ? `${L[i]}は${why[k]}` : '')).filter(Boolean).join('，')}${/^[A-Za-z]/.test(cx.u) ? ' ' : ''}となり，条件に合わない\nよって ${ans}`,
        fig: bxFig(order.map((k, i) => ({ l: L[i], v: all[k] })), cx.ax, cx.xl, { sc: 0.92 }),
      };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 四分位範囲から未知の値を求める ---- */
  T({ id: 'hakohige_x_missing_iqr', unit: U, sub: 'shibun', level: 3, name: '四分位範囲の条件から未知の値を求める', kw: '四分位範囲 未知数 データ 第1四分位数 第3四分位数 方程式',
    instr: '次の問いに答えなさい。', sp: 24, pts: 6,
    gen(r) {
      const cx = r.pick(RCX);
      const o = tryUntil(() => {
        const n = r.pick([9, 12, 13]), xs = rd(r, n, cx.lo, cx.hi, r.int(-1, 1)).sort((a, b) => a - b), P = pos(n)[1], k = r.pick(P) - 1;
        const lo = k ? xs[k - 1] : cx.lo, hi = xs[k + 1];
        const sols = seq(lo, hi).filter((a) => { const ys = xs.slice(); ys[k] = a; return near(Q(ys).iqr, Q(xs).iqr); });
        return { n, xs, P, k, lo, hi, sols, q: Q(xs) };
      }, (z) => z.hi - z.lo >= 4 && z.sols.length === 1 && z.sols[0] === z.xs[z.k] && new Set(z.xs).size >= z.n - 2);
      const { n, xs, P, k, q } = o, a = xs[k], other = xs[P[0] - 1 === k ? P[1] - 1 : P[0] - 1], show = xs.map((v, i) => (i === k ? 'a' : fv(v)));
      return {
        q: `次のデータは，${n} 人の${nmu(cx)}を小さい順に並べたものです。このデータの四分位範囲が ${fv(q.iqr)} ${uu(cx.u)}のとき，$a$ の値を求めなさい。\n$${show.join(',\\ ')}$`,
        a: `$a=${a}$`,
        e: (() => { const P3 = pos(n)[3], h = Math.floor(n / 2);
          return `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数。$a$ をふくむ四分位数を $a$ で表して，方程式をつくる。\n${n} 個${n % 2 ? '（奇数）だから，中央値を除いて' : 'だから'}前半・後半を ${h} 個ずつに分ける\n第 3 四分位数は ${posTx(P3)}で $(${fv(xs[P3[0] - 1])}+${fv(xs[P3[1] - 1])})\\div 2=${fv(q.q3)}$\n第 1 四分位数は ${posTx(P)}で $\\frac{a+${other}}{2}$\n四分位範囲が ${fv(q.iqr)} だから $${fv(q.q3)}-\\frac{a+${other}}{2}=${fv(q.iqr)}$\n$\\frac{a+${other}}{2}=${fv(q.q1)}$ より $a+${other}=${fv(2 * q.q1)}$\nよって $a=${fv(2 * q.q1)}-${other}=${a}$`; })(),
      };
    } });

  /* ---- 1 人加わったときの中央値から記録を求める ---- */
  T({ id: 'hakohige_x_add_median', unit: U, sub: 'shibun', level: 3, name: '1 人加わったときの中央値から記録を求め，四分位数を求める', kw: '中央値 1人加わる データ 追加 四分位数 未知数',
    instr: '次の問いに答えなさい。', sp: 26, pts: 6,
    gen(r) {
      const cx = r.pick(RCX);
      const o = tryUntil(() => {
        const xs = rd(r, 9, cx.lo, cx.hi, r.int(-1, 1)), s = xs.slice().sort((a, b) => a - b), x = r.int(s[3] + 1, s[5] - 1), q10 = Q(xs.concat([x]));
        const sols = seq(0, cx.hi + 15).filter((t) => near(Q(xs.concat([t])).q2, q10.q2));
        return { xs, s, x, q10, sols };
      }, (z) => z.sols.length === 1 && z.sols[0] === z.x && z.x !== z.s[4] && new Set(z.xs).size >= 8);
      const { xs, s, x, q10 } = o;
      chkEq(F(Math.round(2 * q10.q2), 2), F(s[4] + x, 2), '中央値');
      return {
        q: `次のデータは，9 人の${nmu(cx)}です。\n${lst(xs)}\nここに 1 人の記録が加わって 10 人になったところ，10 人の中央値は ${fv(q10.q2)} ${uu(cx.u)}になりました。加わった人の記録を求めなさい。また，10 人のデータの第 1 四分位数と第 3 四分位数を求めなさい。`,
        a: `加わった記録 ${x} ${cx.u}，第 1 四分位数 ${fv(q10.q1)} ${cx.u}，第 3 四分位数 ${fv(q10.q3)} ${cx.u}`,
        e: `【考え方】10 人の中央値は 5 番目と 6 番目の平均。加わった記録 $x$ の位置で場合分けして，中央値が ${fv(q10.q2)} になる場合を探す。\n9 人を小さい順に並べると ${lst(s)}\n$x\\leqq ${s[3]}$ のとき，5 番目・6 番目は ${s[3]} と ${s[4]} で $\\frac{${s[3]}+${s[4]}}{2}=${fv((s[3] + s[4]) / 2)}$。$x\\geqq ${s[5]}$ のとき，${s[4]} と ${s[5]} で $\\frac{${s[4]}+${s[5]}}{2}=${fv((s[4] + s[5]) / 2)}$。どちらも ${fv(q10.q2)} ではない\nだから $${s[3]}<x<${s[5]}$ で，5 番目・6 番目は $x$ と ${s[4]}。$\\frac{${s[4]}+x}{2}=${fv(q10.q2)}$ より $x=${x}$\n10 人を小さい順に並べると ${lst(q10.s)}\n前半 ${lst(q10.s.slice(0, 5))} の中央値は ${mph(q10.s.slice(0, 5))}，後半 ${lst(q10.s.slice(5))} の中央値は ${mph(q10.s.slice(5))}\nよって 加わった記録は ${x} ${cx.u}，第 1 四分位数 ${fv(q10.q1)} ${cx.u}，第 3 四分位数 ${fv(q10.q3)} ${cx.u}`,
      };
    } });

  /* ---- 2 つの箱ひげ図から「多いといえる」理由を説明 ---- */
  T({ id: 'hakohige_x_reason_compare', unit: U, sub: 'hako', level: 3, name: '2 つの箱ひげ図から人数の多い方を判断し，理由を説明する', kw: '箱ひげ図 比較 説明 理由 人数 以上 中央値 第3四分位数 判断',
    instr: '次の問いに答えなさい。', sp: 26, pts: 6,
    gen(r) {
      const cx = r.pick(BCX), N = r.pick([30, 31, 32, 35]), P = pos(N);
      const o = tryUntil(() => {
        const fa = genFive(r, cx), fb = genFive(r, cx), v = r.int(Math.ceil(cx.lo / cx.st) + 1, Math.floor(cx.hi / cx.st) - 1) * cx.st, sw = r.chance(0.5);
        const [W, L] = sw ? [fa, fb] : [fb, fa];
        const kw = [1, 2, 3].find((k) => W[k] >= v), kl = [3, 2, 1].find((k) => L[k] < v);
        if (!kw || !kl) throw new Error('x');
        const gW = N - P[kw][P[kw].length - 1] + 1, gL = N - P[kl][0];
        const cw = geCount(N, W, v), cl = geCount(N, L, v);
        return { fa, fb, v, sw, W, L, kw, kl, gW, gL, cw, cl };
      }, (z) => z.gW > z.gL && z.cw.mn === z.gW && z.cl.mx === z.gL && z.cw.mx !== z.cw.mn && z.L[4] >= z.v && z.W[0] < z.v && z.kw >= 2 && z.kl <= 3, 3000);
      const { fa, fb, v, sw, W, L, kw, kl, gW, gL } = o, wn = sw ? '1 組' : '2 組', ln = sw ? '2 組' : '1 組';
      return {
        q: `下の図は，ある中学校の 2 年 1 組と 2 組（どちらも ${N} 人）の${nmS(cx.nm)}を，箱ひげ図に表したものです。${cx.subj}が ${v} ${uu(cx.u)}以上の生徒の人数が多いのは，どちらの組であるといえますか。そのように判断できる理由を，箱ひげ図からわかることをもとに説明しなさい。${intNote(cx)}`,
        a: `${wn}。${wn}は${NM5[kw]}（小さい方から ${posTx(P[kw])}）が ${fv(W[kw])} ${uu(cx.u)}で ${v} ${uu(cx.u)}以上だから，${v} ${uu(cx.u)}以上の生徒は少なくとも ${gW} 人いる。${ln}は${NM5[kl]}（${posTx(P[kl])}）が ${fv(L[kl])} ${uu(cx.u)}で ${v} ${uu(cx.u)}未満だから，${v} ${uu(cx.u)}以上の生徒は多くても ${gL} 人しかいない。`,
        fig: bxFig([{ l: '1 組', v: fa }, { l: '2 組', v: fb }], cx.ax, cx.xl),
        e: `【考え方】${v} ${uu(cx.u)}以上の人数を，箱ひげ図の四分位数と順位から，少なくとも何人・多くても何人と見積もってくらべる。\n${wn}：${NM5[kw]}（小さい方から ${posTx(P[kw])}）が ${fv(W[kw])} ${uu(cx.u)}で ${v} ${uu(cx.u)}以上だから，小さい方から ${P[kw][P[kw].length - 1]} 番目以降の ${gW} 人は ${v} ${uu(cx.u)}以上。少なくとも ${gW} 人\n${ln}：${NM5[kl]}（${posTx(P[kl])}）が ${fv(L[kl])} ${uu(cx.u)}で ${v} ${uu(cx.u)}未満だから，小さい方から ${P[kl][0]} 番目までは ${v} ${uu(cx.u)}未満。${v} ${uu(cx.u)}以上は多くても $${N}-${P[kl][0]}=${gL}$（人）\nよって，${wn}は少なくとも ${gW} 人，${ln}は多くても ${gL} 人で ${gW}＞${gL}。${v} ${uu(cx.u)}以上の生徒が多いのは ${wn}`,
      };
    } });

  /* ---- 四分位数の求め方のまちがいを見つける ---- */
  T({ id: 'hakohige_x_mistake', unit: U, sub: 'shibun', level: 3, name: '四分位数の求め方のまちがいを指摘して正しく求める', kw: '四分位数 まちがい 説明 求め方 奇数 中央値を除く 並べる',
    instr: '次の問いに答えなさい。', sp: 26, pts: 6,
    gen(r) {
      const cx = r.pick(RCX), type = r.int(0, 2);
      const o = tryUntil(() => {
        const n = type === 1 ? r.pick([10, 12]) : type === 0 ? r.pick([9, 11, 13]) : r.pick([9, 13]), xs = rd(r, n, cx.lo, cx.hi, r.int(-1, 1)), q = Q(xs), s = q.s, h = Math.floor(n / 2);
        let L, R, w1, w3;
        if (type === 0) { L = s.slice(0, h + 1); R = s.slice(n - h - 1); w1 = md(L); w3 = md(R); }
        else if (type === 1) { L = xs.slice(0, h); R = xs.slice(n - h); w1 = md(L.slice().sort((a, b) => a - b)); w3 = md(R.slice().sort((a, b) => a - b)); }
        else { L = s.slice(0, h); R = s.slice(n - h); w1 = L[h / 2 - 1]; w3 = R[h / 2 - 1]; }
        return { n, xs, q, L, R, w1, w3 };
      }, (z) => !near(z.w1, z.q.q1) && !near(z.w3, z.q.q3) && new Set(z.xs).size >= z.n - 2 && (type !== 1 || z.xs.some((v, i) => i && v < z.xs[i - 1])));
      const { n, xs, q, L, R, w1, w3 } = o, h = Math.floor(n / 2);
      let work, err;
      if (type === 0) {
        work = `小さい順に並べると ${lst(q.s)}。中央値は ${fv(q.q2)}。前半を ${lst(L)}，後半を ${lst(R)} として，第 1 四分位数は ${fv(w1)}，第 3 四分位数は ${fv(w3)}。`;
        err = `データの個数 ${n} は奇数なので，前半と後半に分けるときは中央値 ${fv(q.q2)} を除かなければならない。正しくは，前半 ${lst(q.s.slice(0, h))}，後半 ${lst(q.s.slice(n - h))} から`;
      } else if (type === 1) {
        work = `データを前半の ${h} 個 ${lst(L)} と後半の ${h} 個 ${lst(R)} に分ける。それぞれを小さい順に並べて中央値を求めると，前半は ${fv(w1)}，後半は ${fv(w3)}。だから，第 1 四分位数は ${fv(w1)}，第 3 四分位数は ${fv(w3)}。`;
        err = `データ全体を小さい順に並べてから前半と後半に分けなければならない。正しくは，小さい順に並べると ${lst(q.s)} で，前半 ${lst(q.s.slice(0, h))}，後半 ${lst(q.s.slice(n - h))} から`;
      } else {
        work = `小さい順に並べると ${lst(q.s)}。中央値 ${fv(q.q2)} を除いて，前半 ${lst(L)} と後半 ${lst(R)} に分ける。どちらも ${h} 個でまん中の値がないので，まん中の 2 つのうち小さい方をとって，第 1 四分位数は ${fv(w1)}，第 3 四分位数は ${fv(w3)}。`;
        err = `前半・後半の個数が偶数のときは，まん中の 2 つの値の平均をとらなければならない。正しくは，前半 ${lst(L)}，後半 ${lst(R)} から`;
      }
      return {
        q: `次のデータは，${n} 人の${nmu(cx)}です。\n${lst(xs)}\nA さんは，このデータの第 1 四分位数と第 3 四分位数を，次のように求めました。\n［A さんの考え］${work}\nA さんの求め方のまちがいを説明し，正しい第 1 四分位数と第 3 四分位数を求めなさい。`,
        a: `${err}，第 1 四分位数は ${fv(q.q1)} ${cx.u}，第 3 四分位数は ${fv(q.q3)} ${cx.u}`,
        e: (() => { const TL = q.s.slice(0, h), TR = q.s.slice(n - h);
          const head = ['【考え方】データの個数が奇数のときは，中央値を前半にも後半にも入れずに分ける。正しい手順で求め直して，A さんの答えとくらべる。', '【考え方】まずデータ全体を小さい順に並べてから，前半と後半に分ける。正しい手順で求め直して，A さんの答えとくらべる。', '【考え方】前半・後半の個数が偶数のときは，まん中の 2 つの値の平均が中央値になる。正しい手順で求め直して，A さんの答えとくらべる。'][type];
          const bad = ['A さんは中央値を前半・後半の両方に入れたので，値がずれた', 'A さんは小さい順に並べる前のデータを分けたので，まちがえた', 'A さんは 2 つの値の平均をとらず小さい方の値をとったので，まちがえた'][type];
          return `${head}\n小さい順に並べると ${lst(q.s)}。${n} 個の中央値は ${mph(q.s)}\n${n % 2 ? '中央値を除いて，' : ''}前半 ${lst(TL)} の中央値は ${mph(TL)}，後半 ${lst(TR)} の中央値は ${mph(TR)}\n${bad}\nよって 正しくは，第 1 四分位数 ${fv(q.q1)} ${cx.u}，第 3 四分位数 ${fv(q.q3)} ${cx.u}`; })(),
      };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- 2 つの市の月ごとの平均気温 ---- */
  T({ id: 'hakohige_x_b_city_temp', kind: 'block', unit: U, sub: 'hako', level: 3, name: '2 つの市の月平均気温（箱ひげ図をかいてくらべる）', kw: '気温 月平均気温 箱ひげ図 かく 比較 範囲 四分位範囲 散らばり 説明',
    gen(r) {
      const curve = (base, amp, ph) => seq(1, 12).map((m) => Math.round(base - amp * Math.cos((2 * Math.PI * (m - 0.6 - ph)) / 12) + (r() - 0.5) * 1.6));
      const o = tryUntil(() => {
        const big = curve(r.int(7, 13), r.int(10, 13), r() * 0.6), small = curve(r.int(15, 19), r.int(5, 7), r() * 0.6), sw = r.chance(0.5);
        const A = sw ? big : small, B = sw ? small : big; return { A, B, sw, qa: Q(A), qb: Q(B) };
      }, (z) => (z.qa.rng - z.qb.rng) * (z.qa.iqr - z.qb.iqr) > 0 && Math.abs(z.qa.rng - z.qb.rng) >= 4 && Math.abs(z.qa.iqr - z.qb.iqr) >= 3 && Math.min(z.qa.min, z.qb.min) >= -6);
      const { A, B, qa, qb } = o, lo = Math.floor(Math.min(qa.min, qb.min) / 5) * 5, hi = Math.ceil(Math.max(qa.max, qb.max) / 5) * 5;
      const neg = (v) => String(v).replace('-', '−'), w = qa.iqr > qb.iqr ? 'A 市' : 'B 市';
      const rows = [['月'].concat(seq(1, 12).map(String)), ['A 市'].concat(A.map(neg)), ['B 市'].concat(B.map(neg))];
      return {
        instr: '次の表は，A 市と B 市の月ごとの平均気温（℃）をまとめたものです。',
        fig: { t: 'table', p: { rows }, al: 'c' },
        items: [
          { q: 'A 市の月平均気温の第 1 四分位数，中央値，第 3 四分位数を求めなさい。', a: `第 1 四分位数 ${fm(qa.q1)} ℃，中央値 ${fm(qa.q2)} ℃，第 3 四分位数 ${fm(qa.q3)} ℃`, sp: 14, pts: 4, lv: 1,
            e: `【考え方】12 か月の気温を小さい順に並べ，前半 6 個・後半 6 個の中央値を求める。${qa.min < 0 ? '負の数は絶対値が大きいほど小さい。' : ''}\n小さい順に並べると ${lst(qa.s)}\n12 個の中央値は ${mph(qa.s)}\n前半 ${lst(qa.s.slice(0, 6))} の中央値が第 1 四分位数で，${mph(qa.s.slice(0, 6))}\n後半 ${lst(qa.s.slice(6))} の中央値が第 3 四分位数で，${mph(qa.s.slice(6))}\nよって 第 1 四分位数 ${fm(qa.q1)} ℃，中央値 ${fm(qa.q2)} ℃，第 3 四分位数 ${fm(qa.q3)} ℃` },
          { q: '下の図には，B 市の月平均気温の箱ひげ図がかいてあります。A 市の月平均気温の箱ひげ図を，図にかき入れなさい。', a: `（図の赤い箱ひげ図）最小値 ${fm(qa.min)} ℃，最大値 ${fm(qa.max)} ℃`, sp: 4, pts: 4, lv: 2,
            e: `【考え方】A 市の 5 つの値（最小値・第 1 四分位数・中央値・第 3 四分位数・最大値）を求め，B 市の図と同じ目もりに箱ひげ図をかく。\n小さい順に並べると ${lst(qa.s)}\n最小値 ${fm(qa.min)} ℃，第 1 四分位数 ${fm(qa.q1)} ℃，中央値 ${fm(qa.q2)} ℃，第 3 四分位数 ${fm(qa.q3)} ℃，最大値 ${fm(qa.max)} ℃\nよって ${fm(qa.q1)} ℃から ${fm(qa.q3)} ℃までを箱，${fm(qa.q2)} ℃に線，${fm(qa.min)} ℃と ${fm(qa.max)} ℃までひげをかく`,
            fig: bxFig([{ l: 'B 市', v: qb.five }], [lo, hi, 1, 5], '（℃）', { slots: 2, arows: [{ l: 'A 市', v: qa.five }] }) },
          { q: '1 年間の気温の変化の大きさ（データの散らばりの程度）が大きいのは，どちらの市といえますか。範囲と四分位範囲をそれぞれくらべて説明しなさい。', a: `${w}。範囲は A 市 $${fv(qa.max)}-${fp(qa.min)}=${fv(qa.rng)}$（℃），B 市 $${fv(qb.max)}-${fp(qb.min)}=${fv(qb.rng)}$（℃），四分位範囲は A 市 ${fv(qa.iqr)} ℃，B 市 ${fv(qb.iqr)} ℃ で，どちらも ${w}の方が大きいから。`, sp: 26, pts: 5, lv: 3,
            e: `【考え方】散らばりの程度は，範囲と四分位範囲の両方が大きい方が大きいといえる。\n範囲は A 市 $${fv(qa.max)}-${fp(qa.min)}=${fv(qa.rng)}$（℃），B 市 $${fv(qb.max)}-${fp(qb.min)}=${fv(qb.rng)}$（℃）\n四分位範囲は A 市 $${fv(qa.q3)}-${fp(qa.q1)}=${fv(qa.iqr)}$（℃），B 市 $${fv(qb.q3)}-${fp(qb.q1)}=${fv(qb.iqr)}$（℃）\nよって，範囲も四分位範囲も ${w}の方が大きいから，気温の変化が大きいのは ${w}` },
        ],
      };
    } });

  /* ---- ヒストグラムに対応する箱ひげ図を選び，理由を説明 ---- */
  const clsTx = (e, c, u) => `${e[c]} ${uu(u)}以上 ${e[c + 1]} ${uu(u)}未満`;
  T({ id: 'hakohige_x_b_hist_box', kind: 'block', unit: U, sub: 'hako', level: 3, name: 'ヒストグラムに合う箱ひげ図を選び，合わない理由を説明する', kw: 'ヒストグラム 箱ひげ図 対応 理由 説明 階級 中央値 四分位数',
    gen(r) {
      const cx = r.pick([{ nm: '数学のテストの得点', u: '点', e0: 30, w: 10, nc: 7, xl: '（点）', ax: [30, 100, 5, 10] }, { nm: '通学時間', u: '分', e0: 0, w: 5, nc: 8, xl: '（分）', ax: [0, 40, 1, 5] }, { nm: 'ハンドボール投げの記録', u: 'm', e0: 5, w: 5, nc: 7, xl: '（m）', ax: [5, 40, 1, 5] }]);
      const e = seq(0, cx.nc).map((i) => cx.e0 + i * cx.w);
      const clsOf = (fr, p) => { let c = 0; for (let i = 0; i < fr.length; i++) { c += fr[i]; if (c >= p) return i; } return -1; };
      const allowed = (fr, P) => { const iv = P.map((p) => { const c = clsOf(fr, p); return [e[c], e[c + 1] - 1]; }); return [sum(iv.map((x) => x[0])) / iv.length, sum(iv.map((x) => x[1])) / iv.length]; };
      const o = tryUntil(() => {
        const N = r.pick([29, 30, 31, 32]), xs = rd(r, N, cx.e0, e[cx.nc] - 1, r.int(-1, 1)), fr = seq(0, cx.nc - 1).map((c) => xs.filter((x) => x >= e[c] && x < e[c + 1]).length), q = Q(xs), P = pos(N);
        const iv = P.map((p) => allowed(fr, p));
        q.five.forEach((v, k) => { if (v < iv[k][0] - 1e-9 || v > iv[k][1] + 1e-9) throw new Error('検算NG ヒストグラム'); });
        const same = (k) => P[k].every((p) => clsOf(fr, p) === clsOf(fr, P[k][0]));
        const ks = r.sample([0, 1, 2, 3, 4].filter(same), 2);
        const dec = ks.map((k) => {
          const g = q.five.slice(), lo = k ? g[k - 1] : cx.ax[0], hi = k < 4 ? g[k + 1] : cx.ax[1];
          const cand = seq(Math.ceil(lo) + 1, Math.floor(hi) - 1).filter((t) => (t < iv[k][0] - 2 || t > iv[k][1] + 2));
          if (!cand.length) throw new Error('x');
          g[k] = r.pick(cand); return { k, g };
        });
        return { N, xs, fr, q, P, iv, dec };
      }, (z) => z.fr[0] + z.fr[z.fr.length - 1] >= 1 && Math.max(...z.fr) <= 10 && z.P[2].every((p) => clsOf(z.fr, p) === clsOf(z.fr, z.P[2][0])) && z.dec.length === 2, 4000);
      const { N, fr, q, P, iv, dec } = o, L = ['ア', 'イ', 'ウ'], order = r.shuffle([0, 1, 2]), rows = [q.five, dec[0].g, dec[1].g];
      /* 選ばれない 2 つは，ヒストグラムから必ず否定できる */
      dec.forEach((d) => { if (d.g[d.k] >= iv[d.k][0] && d.g[d.k] <= iv[d.k][1]) throw new Error('検算NG にせの箱ひげ図'); });
      const mc = clsOf(fr, P[2][0]), why = (d) => { const c = clsOf(fr, P[d.k][0]); return `${L[order.indexOf(dec.indexOf(d) + 1)]}は${NM5[d.k]}が ${fv(d.g[d.k])} ${uu(cx.u)}だが，${NM5[d.k]}（${d.k === 0 || d.k === 4 ? (d.k ? 'いちばん大きい値' : 'いちばん小さい値') : `小さい方から ${posTx(P[d.k])}`}）は ${clsTx(e, c, cx.u)}の階級にあるので，合わない`; };
      const cum = []; fr.forEach((c, i) => cum.push((i ? cum[i - 1] : 0) + c));
      const pm = P[2][0], mcTx = `${mc ? `${clsTx(e, mc - 1, cx.u)}の階級までの累積度数は ${cum[mc - 1]} 人で ${pm} 番目に届かず，` : ''}${clsTx(e, mc, cx.u)}の階級までは ${cum[mc]} 人で ${pm} 番目がふくまれる`;
      return {
        instr: `右のヒストグラムは，ある学級の ${N} 人の${nmS(cx.nm)}を表したものです。たとえば，${clsTx(e, 0, cx.u)}の階級の度数は ${fr[0]} 人です。`,
        fig: { t: 'hist', p: { edges: e, freq: fr, xl: cx.xl, yl: '（人）' }, sc: 0.78 },
        items: [
          { q: '中央値がふくまれる階級を答えなさい。', a: `${clsTx(e, mc, cx.u)}の階級`, sp: 10, pts: 4, lv: 2,
            e: `【考え方】度数を小さい階級から順にたして（累積度数），中央値の順位の値がどの階級に入るかを調べる。\n${N} 人だから，中央値は小さい方から ${posTx(P[2])}\n累積度数は，小さい階級から順に ${cum.join('，')}（人）\n${mcTx}\nよって ${clsTx(e, mc, cx.u)}の階級` },
          { q: 'このデータを箱ひげ図に表したものを，下のア〜ウから 1 つ選びなさい。また，ほかの 2 つを選ばない理由をそれぞれ説明しなさい。', a: `${L[order.indexOf(0)]}。${dec.map(why).join('。')}。`, sp: 26, pts: 6, lv: 3,
            e: `【考え方】ヒストグラムから，中央値や四分位数がどの階級に入るかを調べ，箱ひげ図の値とくらべる。\n累積度数は，小さい階級から順に ${cum.join('，')}（人）で，中央値は ${posTx(P[2])}。${mcTx}\n${L[order.indexOf(0)]}は，5 つの値がどれもヒストグラムの階級と合う\n${dec.map(why).join('\n')}\nよって，ヒストグラムに対応するのは ${L[order.indexOf(0)]}`,
            fig: bxFig(order.map((k, i) => ({ l: L[i], v: rows[k] })), cx.ax, cx.xl, { sc: 0.9 }) },
        ],
      };
    } });

  /* ---- 外れ値と，平均値・中央値・範囲・四分位範囲 ---- */
  const OCX = [
    { nm: '通学時間', u: '分', lo: 5, hi: 30, out: [60, 75, 90] },
    { nm: '1 か月に読んだ本の冊数', u: '冊', lo: 1, hi: 9, out: [25, 30, 32] },
    { nm: '1 日の家庭学習の時間', u: '分', lo: 30, hi: 100, out: [240, 270, 300] },
  ];
  T({ id: 'hakohige_x_b_outlier', kind: 'block', unit: U, sub: 'shibun', level: 3, name: '外れ値が平均値・中央値・範囲・四分位範囲にあたえる影響', kw: '外れ値 平均値 中央値 範囲 四分位範囲 影響 代表値 散らばり',
    gen(r) {
      const cx = r.pick(OCX);
      const o = tryUntil(() => {
        const ys = rd(r, 9, cx.lo, cx.hi, 0), ot = r.pick(cx.out), xs = r.shuffle(ys.concat([ot])), q = Q(xs), q9 = Q(ys);
        return { ys, ot, xs, q, q9, m10: sum(xs) / 10, m9: sum(ys) / 9 };
      }, (z) => Number.isInteger(z.m9) && Math.abs(z.q.q2 - z.q9.q2) <= 0.25 * (z.m10 - z.m9) && Math.abs(z.q.iqr - z.q9.iqr) <= 0.25 * (z.m10 - z.m9) && new Set(z.ys).size >= 7 && z.ot > 2 * Math.max(...z.ys), 30000);
      const { ot, xs, q, q9, m10, m9 } = o, d = (a, b) => fv(Math.abs(a - b));
      return {
        instr: `次のデータは，ある班の 10 人の${nmu(cx)}です。\n${lst(xs)}`,
        items: [
          { q: '平均値と中央値を求めなさい。', a: `平均値 ${fv(m10)} ${cx.u}，中央値 ${fv(q.q2)} ${cx.u}`, sp: 14, pts: 4, lv: 1,
            e: `【考え方】平均値は（合計）÷（人数），中央値は小さい順に並べて 5 番目と 6 番目の平均。\n合計は ${sum(xs)} だから，平均値は $${sum(xs)}\\div 10=${fv(m10)}$（${cx.u}）\n小さい順に並べると ${lst(q.s)}\n中央値は ${mph(q.s)}（${cx.u}）\nよって 平均値 ${fv(m10)} ${cx.u}，中央値 ${fv(q.q2)} ${cx.u}` },
          { q: '範囲と四分位範囲を求めなさい。', a: `範囲 ${fv(q.rng)} ${cx.u}，四分位範囲 ${fv(q.iqr)} ${cx.u}`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】範囲＝最大値−最小値，四分位範囲＝第 3 四分位数−第 1 四分位数。\n小さい順に並べると ${lst(q.s)}\n範囲は $${fv(q.max)}-${fv(q.min)}=${fv(q.rng)}$（${cx.u}）\n前半 ${lst(q.s.slice(0, 5))} の中央値は ${mph(q.s.slice(0, 5))}，後半 ${lst(q.s.slice(5))} の中央値は ${mph(q.s.slice(5))}\nよって 四分位範囲は $${fv(q.q3)}-${fv(q.q1)}=${fv(q.iqr)}$（${cx.u}）` },
          { q: `このデータの ${ot} ${uu(cx.u)}のように，ほかの値から極端にかけはなれた値を外れ値ということがあります。${ot} ${uu(cx.u)}を除いた 9 人のデータで，平均値，中央値，範囲，四分位範囲を求め，上で求めた 10 人の平均値・中央値・範囲・四分位範囲とくらべなさい。また，その結果から，外れ値の影響を受けにくいものを 2 つ答えなさい。`,
            a: `9 人のデータは，平均値 ${fv(m9)} ${cx.u}，中央値 ${fv(q9.q2)} ${cx.u}，範囲 ${fv(q9.rng)} ${cx.u}，四分位範囲 ${fv(q9.iqr)} ${cx.u}。変化は，平均値 ${d(m10, m9)}，中央値 ${d(q.q2, q9.q2)}，範囲 ${d(q.rng, q9.rng)}，四分位範囲 ${d(q.iqr, q9.iqr)} だから，影響を受けにくいのは 中央値 と 四分位範囲`, sp: 26, pts: 6, lv: 3,
            e: `【考え方】外れ値 ${ot} ${uu(cx.u)}を除いた 9 人で同じ値を求め，10 人のときとの変化の大きさをくらべる。\n9 人を小さい順に並べると ${lst(q9.s)}\n平均値は $${sum(o.ys)}\\div 9=${fv(m9)}$，中央値は ${mph(q9.s)}\n範囲は $${fv(q9.max)}-${fv(q9.min)}=${fv(q9.rng)}$。奇数個だから中央値を除いて，前半 ${lst(q9.s.slice(0, 4))} の中央値は ${mph(q9.s.slice(0, 4))}，後半 ${lst(q9.s.slice(5))} の中央値は ${mph(q9.s.slice(5))}。四分位範囲は $${fv(q9.q3)}-${fv(q9.q1)}=${fv(q9.iqr)}$\nくらべると，平均値 ${fv(m10)}→${fv(m9)}（差 ${d(m10, m9)}），中央値 ${fv(q.q2)}→${fv(q9.q2)}（差 ${d(q.q2, q9.q2)}），範囲 ${fv(q.rng)}→${fv(q9.rng)}（差 ${d(q.rng, q9.rng)}），四分位範囲 ${fv(q.iqr)}→${fv(q9.iqr)}（差 ${d(q.iqr, q9.iqr)}）\nよって，変化が小さく外れ値の影響を受けにくいのは 中央値 と 四分位範囲` },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 2 つの未知数（四分位範囲と平均値） ---- */
  T({ id: 'hakohige_x_ex_two_unknown', unit: U, sub: 'shibun', level: 3, name: '四分位範囲と平均値の条件から 2 つの未知の値を求める', kw: '四分位範囲 平均値 未知数 連立方程式 データ 小さい順',
    instr: '次の問いに答えなさい。', sp: 26, pts: 6,
    gen(r) {
      const cx = r.pick(RCX), n = 12;
      const o = tryUntil(() => {
        const xs = rd(r, n, cx.lo, cx.hi, r.int(-1, 1)).sort((a, b) => a - b), ka = r.pick([2, 3]), kb = r.pick([8, 9]), q = Q(xs), M = sum(xs) / n;
        const ra = [xs[ka - 1], xs[ka + 1]], rb = [xs[kb - 1], xs[kb + 1]], sols = [];
        seq(ra[0], ra[1]).forEach((a) => seq(rb[0], rb[1]).forEach((b) => { const ys = xs.slice(); ys[ka] = a; ys[kb] = b; if (near(Q(ys).iqr, q.iqr) && near(sum(ys) / n, M)) sols.push([a, b]); }));
        return { xs, ka, kb, q, M, ra, rb, sols };
      }, (z) => Number.isInteger(2 * z.M) && z.sols.length === 1 && z.ra[1] - z.ra[0] >= 4 && z.rb[1] - z.rb[0] >= 4 && new Set(z.xs).size >= 9, 30000);
      const { xs, ka, kb, q, M } = o, a = xs[ka], b = xs[kb], c = xs[ka === 2 ? 3 : 2], e2 = xs[kb === 8 ? 9 : 8], S = sum(xs) - a - b;
      /* 別の求め方：連立方程式 b-a=2×四分位範囲-e+c，a+b=12×平均値-S */
      const d1 = 2 * q.iqr - e2 + c, s1 = 12 * M - S;
      chkEq(F(s1 - d1, 2), a, '未知数 a'); chkEq(F(s1 + d1, 2), b, '未知数 b');
      const show = xs.map((v, i) => (i === ka ? 'a' : i === kb ? 'b' : fv(v)));
      return {
        q: `次のデータは，12 人の${nmu(cx)}を小さい順に並べたものです。このデータの四分位範囲は ${fv(q.iqr)} ${cx.u}，平均値は ${fv(M)} ${uu(cx.u)}です。$a$，$b$ の値を求めなさい。\n$${show.join(',\\ ')}$`,
        a: `$a=${a}$，$b=${b}$`,
        e: `【考え方】12 個だから前半・後半は 6 個ずつ。四分位範囲と平均値の 2 つの条件から，$a$，$b$ の連立方程式をつくる。\n第 1 四分位数は 3 番目と 4 番目の平均で $\\frac{a+${c}}{2}$，第 3 四分位数は 9 番目と 10 番目の平均で $\\frac{b+${e2}}{2}$\n四分位範囲が ${fv(q.iqr)} だから $\\frac{b+${e2}}{2}-\\frac{a+${c}}{2}=${fv(q.iqr)}$ より $b-a=${fv(d1)}$\n平均値が ${fv(M)} だから，合計は $${fv(M)}\\times 12=${fv(12 * M)}$。$a$，$b$ 以外の 10 個の合計は ${S} だから $a+b=${fv(12 * M)}-${S}=${fv(s1)}$\n$a+b=${fv(s1)}$ と $b-a=${fv(d1)}$ の両辺をたすと $2b=${fv(s1 + d1)}$ より $b=${b}$\n$a=${fv(s1)}-${b}=${a}$\nよって $a=${a}$，$b=${b}$`,
      };
    } });

  /* ---- 箱ひげ図から人数の最小・最大 ---- */
  function reasonMin(P, five, j, v, u) {
    for (let k = 1; k < 4; k++) {
      const p = P[k];
      if (p.length === 1 && p[0] === j && five[k] >= v) return `小さい方から ${j} 番目は${NM5[k]}で ${fv(five[k])} ${u}`;
      if (p.length === 2 && p[1] === j && five[k] >= v) return `${j - 1} 番目と ${j} 番目の平均が${NM5[k]}の ${fv(five[k])} ${uu(u)}だから，${j} 番目は ${fv(five[k])} ${uu(u)}以上`;
    }
    return null;
  }
  function reasonMax(P, five, t, v, u) {
    for (let k = 1; k < 4; k++) {
      const p = P[k];
      if (p.length === 1 && p[0] === t && five[k] < v) return `小さい方から ${t} 番目は${NM5[k]}で ${fv(five[k])} ${u}`;
      if (p.length === 2 && p[0] === t && five[k] < v) return `${t} 番目と ${t + 1} 番目の平均が${NM5[k]}の ${fv(five[k])} ${uu(u)}だから，${t} 番目は ${fv(five[k])} ${uu(u)}以下`;
    }
    return null;
  }
  /* 小さい方から j 番目が V 以上といえる理由（ない場合は null） */
  function lowWhy(P, five, j, V, u) {
    let best = null;
    const put = (m, s) => { if (m <= j && (!best || m > best.m)) best = { m, s }; };
    for (let k = 0; k < 5; k++) {
      const p = P[k], X = five[k], m = p[p.length - 1], x = `${fv(X)} ${uu(u)}`;
      if (p.length === 1 ? X >= V : Math.ceil(X) >= V) put(m, k === 0 ? `最小値が ${x}` : k === 4 ? `最大値が ${x}` : p.length === 1 ? `小さい方から ${m} 番目は${NM5[k]}で ${x}` : `${m - 1} 番目と ${m} 番目の平均が${NM5[k]}の ${x}だから，${m} 番目は ${x}以上${X < V ? `（整数だから ${V} ${uu(u)}以上）` : ''}`);
      if (p.length === 2 && k < 4 && 2 * X - five[k + 1] >= V) put(m - 1, `${m - 1} 番目と ${m} 番目の平均が${NM5[k]}の ${x}だから 2 つの和は ${fv(2 * X)}。${m} 番目は${NM5[k + 1]}の ${fv(five[k + 1])} ${uu(u)}以下だから，${m - 1} 番目は $${fv(2 * X)}-${fv(five[k + 1])}=${fv(2 * X - five[k + 1])}$ ${uu(u)}以上`);
    }
    if (!best) return null;
    let s = best.s;
    if (best.m < j) s += `。${j} 番目は ${best.m} 番目以上だから ${V} ${uu(u)}以上`;
    return s;
  }
  /* 小さい方から t 番目が V 未満といえる理由（ない場合は null） */
  function upWhy(P, five, t, V, u) {
    let best = null;
    const put = (m, s) => { if (m >= t && (!best || m < best.m)) best = { m, s }; };
    for (let k = 0; k < 5; k++) {
      const p = P[k], X = five[k], m = p[0], x = `${fv(X)} ${uu(u)}`;
      if (X < V) put(m, k === 0 ? `最小値が ${x}` : k === 4 ? `最大値が ${x}` : p.length === 1 ? `小さい方から ${m} 番目は${NM5[k]}で ${x}` : `${m} 番目と ${m + 1} 番目の平均が${NM5[k]}の ${x}だから，${m} 番目は ${x}以下`);
      if (p.length === 2 && k > 0 && 2 * X - five[k - 1] < V) put(m + 1, `${m} 番目と ${m + 1} 番目の平均が${NM5[k]}の ${x}だから 2 つの和は ${fv(2 * X)}。${m} 番目は${NM5[k - 1]}の ${fv(five[k - 1])} ${uu(u)}以上だから，${m + 1} 番目は $${fv(2 * X)}-${fv(five[k - 1])}=${fv(2 * X - five[k - 1])}$ ${uu(u)}以下`);
    }
    if (!best) return null;
    let s = best.s;
    if (best.m > t) s += `。${t} 番目は ${best.m} 番目以下だから ${V} ${uu(u)}未満`;
    return s;
  }
  /* 「V 以上」の人数について，j 番目以降は V 以上（lo），t 番目までは V 未満（hi）の理由。g は geCount の値 */
  function boundWhy(N, P, f, V, g, u) {
    return { j: g.iS + 2, t: g.j0, lo: g.iS + 2 <= N ? lowWhy(P, f, g.iS + 2, V, u) : null, hi: g.j0 >= 1 ? upWhy(P, f, g.j0, V, u) : null };
  }
  /* 人数の文の解説（少なくとも・多くても，それぞれ 1 行）。ge：「以上」の文，v：しきい値，c：人数の範囲，tail：結論 */
  function countWhy(N, P, f, who, v, ge, c, g, u, tail) {
    const V = ge ? v : v + 1, w = boundWhy(N, P, f, V, g, u), us = `${V} ${uu(u)}`, vs = `${v} ${uu(u)}`;
    const nl = N - w.j + 1, nh = w.t, rg = (a, b) => (a === b ? `${a} 番目` : `${a} 番目から ${b} 番目`), up = (n) => `${rg(w.j, N)}の ${n} 人は ${us}以上`, dn = (n, s) => `${rg(1, nh)}の ${n} 人は ${s}`;
    const clean = (s) => s.replace(/ ([。，（])/g, (m, c) => c);
    const fl = (s) => (w.lo ? `${w.lo}。よって ${up(nl)}${s}` : `順位と四分位数の関係から，${us}以上は ${nl} 人${s}`);
    const fh = (s) => (w.hi ? `${w.hi}。よって ${dn(nh, ge ? `${us}未満` : `${vs}以下`)}${s}` : `順位と四分位数の関係から，${ge ? `${us}未満` : `${vs}以下`}は ${nh} 人${s}`);
    if (ge) return clean(`${who}の ${vs}以上の人数を調べる。\n少なくとも ${c.mn} 人：${fl('')}\n多くても ${c.mx} 人：${fh(`なので，${vs}以上は多くても ${N - nh} 人`)}。${tail}`);
    return clean(`${who}の ${vs}以下の人数を調べる。\n少なくとも ${c.mn} 人：${fh('')}\n多くても ${c.mx} 人：${fl(`なので，${vs}以下は多くても ${N - nl} 人`)}。${tail}`);
  }
  T({ id: 'hakohige_x_ex_count_range', unit: U, sub: 'nyushi', level: 4, name: '箱ひげ図から，ある値以上の人数の最小・最大を求める', kw: '入試 箱ひげ図 人数 少なくとも 多くても 最小 最大 四分位数 順位',
    instr: '次の問いに答えなさい。', sp: 26, pts: 6,
    gen(r) {
      const cx = r.pick(BCX), N = r.pick([30, 31, 32, 35, 36, 39, 40]), P = pos(N);
      const o = tryUntil(() => {
        const five = genFive(r, cx), v = r.int(Math.ceil(five[0] / cx.st) + 1, Math.floor(five[4] / cx.st)) * cx.st, c = geCount(N, five, v);
        const j = c.iS + 2, t = c.j0, rm = reasonMin(P, five, j, v, cx.u), rM = reasonMax(P, five, t, v, cx.u);
        return { five, v, c, j, t, rm, rM };
      }, (z) => z.rm && z.rM && z.c.mx - z.c.mn >= 2 && z.c.mn >= 1 && !z.five.includes(z.v), 3000);
      const { five, v, c, j, t, rm, rM } = o;
      return {
        q: `下の図は，ある中学校の 2 年生 ${N} 人の${nmS(cx.nm)}を箱ひげ図に表したものです。${cx.subj}が ${v} ${uu(cx.u)}以上の生徒の人数として考えられるもっとも少ない人数と，もっとも多い人数を，それぞれ求めなさい。${intNote(cx)}`,
        a: `もっとも少ない人数 ${c.mn} 人，もっとも多い人数 ${c.mx} 人`,
        e: `【考え方】${N} 人を小さい順に並べ，四分位数の順位から，${v} ${uu(cx.u)}以上の人数がもっとも少ない場合と多い場合を考える。\n少ない方：${rm}。この値は ${v} ${uu(cx.u)}以上だから，${j} 番目から ${N} 番目までの ${c.mn} 人は ${v} ${uu(cx.u)}以上。${j - 1} 番目までがすべて ${v} ${uu(cx.u)}未満の場合があるので，少なくとも ${c.mn} 人\n多い方：${rM}。この値は ${v} ${uu(cx.u)}未満だから，${t} 番目までは ${v} ${uu(cx.u)}未満。${t + 1} 番目から上がすべて ${v} ${uu(cx.u)}以上の場合があるので，多くても $${N}-${t}=${c.mx}$（人）\nよって もっとも少ない人数 ${c.mn} 人，もっとも多い人数 ${c.mx} 人`,
        fig: bxFig([{ l: '', v: five }], cx.ax, cx.xl),
      };
    } });

  /* ---- 度数分布表から，四分位範囲として考えられる最小・最大 ---- */
  T({ id: 'hakohige_x_ex_iqr_bounds', unit: U, sub: 'nyushi', level: 4, name: '度数分布表から，四分位範囲として考えられる最小・最大を求める', kw: '入試 度数分布表 四分位範囲 最小 最大 累積度数 階級 整数 考えられる',
    instr: '次の問いに答えなさい。', sp: 26, pts: 6,
    gen(r) {
      const cx = r.pick([{ nm: '数学のテストの得点', subj: '得点', u: '点', e0: 30, w: 10, nc: 7 }, { nm: '通学時間', subj: '通学時間', u: '分', e0: 0, w: 10, nc: 6 }, { nm: 'ハンドボール投げの記録', subj: '記録', u: 'm', e0: 5, w: 5, nc: 7 }]);
      const e = seq(0, cx.nc).map((i) => cx.e0 + i * cx.w), N = r.pick([31, 35, 39]), P = pos(N), p1 = P[1][0], p3 = P[3][0];
      const o = tryUntil(() => {
        const xs = rd(r, N, cx.e0, e[cx.nc] - 1, r.int(-1, 1)), fr = seq(0, cx.nc - 1).map((c) => xs.filter((v) => v >= e[c] && v < e[c + 1]).length);
        const cum = []; fr.forEach((c, i) => cum.push((i ? cum[i - 1] : 0) + c));
        const c1 = cum.findIndex((c) => c >= p1), c3 = cum.findIndex((c) => c >= p3);
        return { fr, cum, c1, c3 };
      }, (z) => z.c3 > z.c1 && z.fr.every((c) => c >= 1) && Math.max(...z.fr) <= 12);
      const { fr, cum, c1, c3 } = o, mn = e[c3] - (e[c1 + 1] - 1), mx = (e[c3 + 1] - 1) - e[c1];
      /* 最小・最大になるデータを実際に作り，四分位範囲を計算し直して確かめる（順位ごとに，その階級の左はし／右はしの値をとる） */
      const build = (lowQ1) => { const d = []; fr.forEach((c, k) => { for (let t = 0; t < c; t++) d.push(k); });
        return d.map((k, t) => { const i = t + 1; if (k === c1) return lowQ1 ? (i >= p1 ? e[k + 1] - 1 : e[k]) : e[k]; if (k === c3) return lowQ1 ? e[k] : (i >= p3 ? e[k + 1] - 1 : e[k]); return e[k]; }); };
      const qmin = Q(build(true)), qmax = Q(build(false));
      chkEq(F(Math.round(2 * qmin.iqr), 2), mn, 'IQR 最小'); chkEq(F(Math.round(2 * qmax.iqr), 2), mx, 'IQR 最大');
      const rows = [[`階級（${cx.u}）`].concat(fr.map((c, k) => `${e[k]}〜${e[k + 1]}`), ['計']), ['度数（人）'].concat(fr.map(String), [String(N)])];
      const ct = (k) => `${e[k]} ${uu(cx.u)}以上 ${e[k + 1]} ${uu(cx.u)}未満`;
      return {
        q: `下の表は，ある中学校の 2 年生 ${N} 人の${nmS(cx.nm)}を度数分布表に整理したものです（たとえば「${e[0]}〜${e[1]}」は ${ct(0)}を表します）。${cx.subj}はすべて整数とします。このデータの四分位範囲として考えられるもっとも小さい値と，もっとも大きい値を求めなさい。`,
        a: `もっとも小さい値 ${mn} ${cx.u}，もっとも大きい値 ${mx} ${cx.u}`,
        e: `【考え方】累積度数から，第 1・第 3 四分位数がふくまれる階級を調べ，その階級の中で値を動かして四分位範囲の最小・最大を考える。\n累積度数は ${cum.join('，')}（人）。${N} 人だから，第 1 四分位数は小さい方から ${p1} 番目，第 3 四分位数は ${p3} 番目の値\n第 1 四分位数は ${ct(c1)}の階級にあるから，${e[c1]} 以上 ${e[c1 + 1] - 1} 以下。第 3 四分位数は ${ct(c3)}の階級にあるから，${e[c3]} 以上 ${e[c3 + 1] - 1} 以下\n四分位範囲＝（第 3 四分位数）−（第 1 四分位数）。もっとも小さいのは，第 3 がいちばん小さく第 1 がいちばん大きいときで $${e[c3]}-${e[c1 + 1] - 1}=${mn}$（${cx.u}）\nもっとも大きいのは，その逆で $${e[c3 + 1] - 1}-${e[c1]}=${mx}$（${cx.u}）\nよって もっとも小さい値 ${mn} ${cx.u}，もっとも大きい値 ${mx} ${cx.u}`,
        fig: { t: 'table', p: { rows }, al: 'c' },
      };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 3 つの組の箱ひげ図と正誤の判断（人数の最小・最大で判定） ---- */
  T({ id: 'hakohige_x_exb_judge3', kind: 'block', unit: U, sub: 'nyushi', level: 4, name: '3 つの組の箱ひげ図から，人数についての正誤を判断する', kw: '入試 箱ひげ図 正しい 正しくない わからない 判断 人数 少なくとも 四分位範囲 順位 3つの組',
    gen(r) {
      const cx = r.pick(BCX_SCORE.concat([BCX[2]])), N = r.pick([30, 31, 32, 35, 36]), P = pos(N), L = ['1 組', '2 組', '3 組'], u = cx.u, sj = cx.subj;
      const o = tryUntil(() => {
        const fs = [0, 1, 2].map(() => genFive(r, cx)), iq = fs.map((f) => f[3] - f[1]), mxI = Math.max(...iq);
        if (iq.filter((x) => x === mxI).length !== 1 || !uniq(fs.map((f) => f[2]))) throw new Error('x');
        const vgrid = (f) => seq(Math.ceil(f[0] / cx.st) + 1, Math.floor(f[4] / cx.st) - 1).map((i) => i * cx.st);
        const cand = [];
        /* 人数の文（2 つ） */
        for (let t = 0; t < 2; t++) {
          const g = r.int(0, 2), f = fs[g], v = r.pick(vgrid(f)), ge = r.chance(0.6);
          const c = ge ? geCount(N, f, v) : leCount(N, f, v), want = r.pick(['○', '×', '△']);
          let k, val;
          if (ge) {
            if (want === '○' && c.mn >= 2) { k = c.mn; val = '○'; } else if (want === '×' && c.mx + 1 <= N - 1 && c.mx >= 1) { k = c.mx + 1; val = '×'; } else if (Math.min(c.mx, N - 1) > c.mn) { k = r.int(c.mn + 1, Math.min(c.mx, N - 1)); val = '△'; } else throw new Error('x');
            cand.push({ t: `${L[g]}では，${sj}が ${v} ${uu(u)}以上の生徒が ${k} 人以上いる。`, v: val, why: countWhy(N, P, f, L[g], v, true, c, c, u, `「${k} 人以上いる」は${val === '○' ? 'いつでもいえる' : val === '×' ? 'どの場合もいえない' : 'いえる場合といえない場合がある'}`) });
          } else {
            if (want === '○' && c.mx <= N - 1) { k = c.mx; val = '○'; } else if (want === '×' && c.mn >= 2) { k = c.mn - 1; val = '×'; } else if (c.mx > c.mn) { k = r.int(c.mn, c.mx - 1); val = '△'; } else throw new Error('x');
            const g1 = geCount(N, f, v + 1);
            cand.push({ t: `${L[g]}では，${sj}が ${v} ${uu(u)}以下の生徒は ${k} 人以下である。`, v: val, why: countWhy(N, P, f, L[g], v, false, c, g1, u, `「${k} 人以下である」は${val === '○' ? 'いつでもいえる' : val === '×' ? 'どの場合もいえない' : 'いえる場合といえない場合がある'}`) });
          }
        }
        /* 値の比較の文（必ず ○ か ×） */
        const [g, h] = r.sample([0, 1, 2], 2), k1 = r.pick([2, 3]), k2 = r.pick([1, 3].filter((x) => x !== k1));
        if (fs[g][k1] === fs[h][k2]) throw new Error('x');
        cand.push({ t: `${L[g]}の${NM5[k1]}は，${L[h]}の${NM5[k2]}より大きい。`, v: fs[g][k1] > fs[h][k2] ? '○' : '×', why: `${L[g]}の${NM5[k1]}は ${fv(fs[g][k1])} ${u}，${L[h]}の${NM5[k2]}は ${fv(fs[h][k2])} ${uu(u)}で，${fs[g][k1] > fs[h][k2] ? '前者の方が大きい' : '前者の方が小さい'}` });
        /* 平均値の文（必ず △）：平均値が中央値より小さいデータと大きいデータを実際に作って確かめる */
        const gm = r.int(0, 2), wl = fill(null, N, fs[gm], null, 'lo'), wh = fill(null, N, fs[gm], null, 'hi');
        if (!(sum(wl) / N < fs[gm][2] && sum(wh) / N > fs[gm][2])) throw new Error('x');
        cand.push({ t: `${L[gm]}の${sj}の平均値は，中央値より大きい。`, v: '△', why: `平均値は箱ひげ図からはわからない（中央値 ${fv(fs[gm][2])} ${uu(u)}より大きいか小さいかは決まらない）` });
        return { fs, iq, mxI, cand };
      }, (z) => { const vs = z.cand.map((c) => c.v); return vs.includes('○') && vs.includes('×') && z.cand[0].t !== z.cand[1].t; }, 3000);
      const { fs, iq, mxI, cand } = o, st = r.shuffle(cand), LL = ['ア', 'イ', 'ウ', 'エ'], p3 = P[3], top = p3.map((p) => N + 1 - p).reverse(), gI = iq.indexOf(mxI);
      return {
        instr: `下の図は，ある中学校の 2 年 1 組，2 組，3 組（どの組も ${N} 人）の${nmS(cx.nm)}を，箱ひげ図に表したものです。${intNote(cx)}`,
        fig: bxFig(fs.map((f, i) => ({ l: L[i], v: f })), cx.ax, cx.xl),
        items: [
          { q: `${N} 人のデータで，第 3 四分位数は，${sj}の大きい方から数えて何番目の値ですか。2 つの値の平均になるときは，「○番目と○番目の値の平均」のように答えなさい。`, a: `${top.length === 1 ? `${top[0]} 番目の値` : `${top[0]} 番目と ${top[1]} 番目の値の平均`}`, sp: 10, pts: 4, lv: 2,
            e: `【考え方】小さい方から数えて ${N} 人のうち p 番目の値は，大きい方から数えると $${N}+1-p$ 番目になる。\n${N} 人（${N % 2 ? '奇数' : '偶数'}）だから，${N % 2 ? '中央値を除いて' : ''}前半・後半は ${Math.floor(N / 2)} 人ずつ。第 3 四分位数は小さい方から ${posTx(p3)}\n大きい方からでは，${p3.map((p) => `$${N}+1-${p}=${N + 1 - p}$`).join('，')}（番目）\nよって ${top.length === 1 ? `${top[0]} 番目の値` : `${top[0]} 番目と ${top[1]} 番目の値の平均`}` },
          { q: '四分位範囲がもっとも大きい組を答え，その四分位範囲を求めなさい。', a: `${L[gI]}，${fv(mxI)} ${u}`, sp: 10, pts: 4, lv: 2,
            e: `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数（箱の横の長さ）。3 つの組の箱をくらべる。\n${fs.map((f, i) => `${L[i]} $${fv(f[3])}-${fv(f[1])}=${fv(iq[i])}$`).join('，')}（${u}）\nよって もっとも大きいのは ${L[gI]} で ${fv(mxI)} ${u}` },
          { q: `次のア〜エについて，この箱ひげ図から，正しいといえるものには ○，正しくないといえるものには ×，この箱ひげ図からはわからないものには △ をつけなさい。\n${st.map((c, i) => `${LL[i]}　${c.t}`).join('\n')}`,
            a: st.map((c, i) => `${LL[i]} ${c.v}`).join('，'), sp: 26, pts: 8, lv: 4,
            e: `【考え方】箱ひげ図から読みとれるのは 5 つの値とその順位。人数の文は，順位から少なくとも何人・多くても何人かを考える。平均値は読みとれない。\n${N} 人だから，四分位数は小さい方から ${posTx(P[1])}，${posTx(P[2])}，${posTx(P[3])}\n${st.map((c, i) => `${LL[i]} ${c.v}：${c.why}`).join('\n')}` },
        ],
      };
    } });

  /* ---- 1 人加わっても四分位範囲が変わらない記録の範囲 ---- */
  T({ id: 'hakohige_x_exb_add_keep', kind: 'block', unit: U, sub: 'nyushi', level: 4, name: '1 人加わったときの四分位範囲（変わらない記録の範囲）', kw: '入試 四分位範囲 1人加わる データ 追加 変わらない 範囲 場合分け 不等式',
    gen(r) {
      const cx = r.pick([{ nm: '漢字テスト（50 点満点）の得点', u: '点', lo: 12, hi: 50, M: 50 }, { nm: 'ハンドボール投げの記録', u: 'm', lo: 8, hi: 36, M: 40 }, { nm: '1 週間の運動時間', u: '時間', lo: 1, hi: 18, M: 20 }]);
      const o = tryUntil(() => {
        const xs = rd(r, 10, cx.lo, cx.hi, r.int(-1, 1)), q = Q(xs), s = q.s, lowY = r.chance(0.5), y = lowY ? r.int(Math.max(0, s[0] - 4), s[1] - 1) : r.int(s[8] + 1, Math.min(cx.M, s[9] + 4));
        const q11 = Q(xs.concat([y])), keep = seq(0, cx.M).filter((x) => near(Q(xs.concat([x])).iqr, q.iqr));
        return { xs, q, s, y, q11, keep };
      }, (z) => z.s[1] < z.s[2] && z.s[7] < z.s[8] && z.keep.length === z.s[7] - z.s[2] + 1 && z.keep[0] === z.s[2] && z.keep[z.keep.length - 1] === z.s[7] && !near(z.q11.iqr, z.q.iqr) && z.s[2] < z.s[7] - 3 && new Set(z.xs).size >= 8);
      const { xs, q, s, y, q11 } = o, [s2, s3, s8, s9] = [s[1], s[2], s[7], s[8]];
      const mid = [];
      if (s3 - s2 > 1) mid.push(`$${s2}<x<${s3}$ のときは第 1 四分位数が $x$ になって小さくなる`);
      if (s9 - s8 > 1) mid.push(`$${s8}<x<${s9}$ のときは第 3 四分位数が $x$ になって大きくなる`);
      return {
        instr: `次のデータは，ある班の 10 人の${nmu(cx)}です。\n${lst(xs)}`,
        items: [
          { q: 'このデータの第 1 四分位数，中央値，第 3 四分位数を求めなさい。', a: `第 1 四分位数 ${fv(q.q1)} ${cx.u}，中央値 ${fv(q.q2)} ${cx.u}，第 3 四分位数 ${fv(q.q3)} ${cx.u}`, sp: 12, pts: 4, lv: 1,
            e: `【考え方】小さい順に並べ，前半 5 個・後半 5 個の中央値を求める。\n${qLines(q).join('\n')}\nよって 第 1 四分位数 ${fv(q.q1)} ${cx.u}，中央値 ${fv(q.q2)} ${cx.u}，第 3 四分位数 ${fv(q.q3)} ${cx.u}` },
          { q: `この班に記録が ${y} ${uu(cx.u)}の人が 1 人加わって 11 人になりました。11 人のデータの四分位範囲を求めなさい。`, a: `${fv(q11.iqr)} ${cx.u}`, sp: 14, pts: 5, lv: 3,
            e: `【考え方】${y} ${uu(cx.u)}を加えて 11 人のデータを小さい順に並べ，四分位数を求め直す。\n小さい順に並べると ${lst(q11.s)}\n11 個（奇数）だから，中央値 ${fv(q11.q2)} を除いて前半・後半は 5 個ずつ\n前半 ${lst(q11.s.slice(0, 5))} の中央値は ${mph(q11.s.slice(0, 5))}，後半 ${lst(q11.s.slice(6))} の中央値は ${mph(q11.s.slice(6))}\nよって 四分位範囲は $${fv(q11.q3)}-${fv(q11.q1)}=${fv(q11.iqr)}$（${cx.u}）` },
          { q: `記録が ${y} ${uu(cx.u)}の人ではなく，記録が $x$ ${uu(cx.u)}の人が 1 人加わって 11 人になったところ，四分位範囲は，10 人のときと変わりませんでした。$x$ のとりうる値の範囲を，不等号を使って表しなさい。ただし，$x$ は 0 以上 ${cx.M} 以下の整数とします。`,
            a: `$${s3}\\leqq x\\leqq ${s8}$`, sp: 26, pts: 7, lv: 4,
            e: `【考え方】11 人（奇数）では，中央値（6 番目）を除いて前半・後半は 5 人ずつ。第 1 四分位数は 3 番目，第 3 四分位数は 9 番目の値。$x$ の位置でこの 2 つの値がどう変わるかを調べる。\n10 人では，第 1 四分位数は 3 番目の ${s3}，第 3 四分位数は 8 番目の ${s8} で，四分位範囲は $${s8}-${s3}=${fv(q.iqr)}$\n$x\\leqq ${s2}$ のとき 11 人の 3 番目は ${s2}，$x\\geqq ${s9}$ のとき 9 番目は ${s9} になり，どちらも四分位範囲は大きくなる\n${mid.length ? mid.join('。') + '。\n' : ''}$${s3}\\leqq x\\leqq ${s8}$ のときは，3 番目が ${s3}，9 番目が ${s8} のままで，四分位範囲は変わらない\nよって $${s3}\\leqq x\\leqq ${s8}$` },
        ],
      };
    } });

  /* ---- 度数分布表の未知の度数を箱ひげ図から決める ---- */
  T({ id: 'hakohige_x_exb_freq_unknown', kind: 'block', unit: U, sub: 'nyushi', level: 4, name: '箱ひげ図をもとに度数分布表の未知の度数を求める', kw: '入試 度数分布表 箱ひげ図 累積度数 未知数 階級 四分位数 不等式',
    gen(r) {
      const cx = r.pick([{ nm: '通学時間', u: '分', e0: 0, w: 10, nc: 6, ax: [0, 60, 2, 10], xl: '（分）' }, { nm: '数学のテストの得点', u: '点', e0: 40, w: 10, nc: 6, ax: [40, 100, 2, 10], xl: '（点）' }, { nm: 'ハンドボール投げの記録', u: 'm', e0: 5, w: 5, nc: 6, ax: [5, 35, 1, 5], xl: '（m）' }]);
      const e = seq(0, cx.nc).map((i) => cx.e0 + i * cx.w), N = r.pick([31, 35, 39]), P = pos(N);
      const clsOfV = (v) => Math.floor((v - cx.e0) / cx.w);
      const clsOfP = (fr, p) => { let c = 0; for (let i = 0; i < fr.length; i++) { c += fr[i]; if (c >= p) return i; } return -1; };
      const o = tryUntil(() => {
        const xs = rd(r, N, cx.e0, e[cx.nc] - 1, r.int(-1, 1)), fr = seq(0, cx.nc - 1).map((c) => xs.filter((v) => v >= e[c] && v < e[c + 1]).length), q = Q(xs);
        /* x の階級 i と y の階級 j で，ある四分位数の階級 c をはさむ（i<c<j）。そうすると x の上と下の両方から不等式が立つ */
        const cs = [1, 2, 3].map((k) => clsOfV(q.five[k])).filter((c) => c >= 2 && c <= cx.nc - 3);
        if (!cs.length) throw new Error('x');
        const c0 = r.pick(cs), i = r.int(1, c0 - 1), j = r.int(c0 + 1, cx.nc - 2), s = fr[i] + fr[j];
        /* 表と箱ひげ図が合うか（各四分位数が，その順位の値がある階級に入っているか・最小値と最大値の階級） */
        const fit = (f) => [1, 2, 3].every((k) => clsOfP(f, P[k][0]) === clsOfV(q.five[k])) && f.findIndex((c) => c > 0) === clsOfV(q.min) && (f.length - 1 - f.slice().reverse().findIndex((c) => c > 0)) === clsOfV(q.max);
        const sols = seq(0, s).filter((x) => { const f = fr.slice(); f[i] = x; f[j] = s - x; return fit(f); });
        /* 別の求め方：累積度数の不等式（x をふくむ階級 i〜j-1 の累積度数 = 既知の和 + x） */
        let lo = 0, hi = s; const ineq = [];
        const K = (c) => sum(fr.slice(0, c + 1)) - (c >= i ? fr[i] : 0) - (c >= j ? fr[j] : 0) + (c >= j ? s : 0);
        [1, 2, 3].forEach((k) => {
          const p = P[k][0], c = clsOfV(q.five[k]);
          if (c - 1 >= i && c - 1 < j) { hi = Math.min(hi, p - 1 - K(c - 1)); ineq.push({ k, p, c, s: `$${K(c - 1) ? K(c - 1) + '+' : ''}x\\leqq ${p - 1}$` }); }
          if (c >= i && c < j) { lo = Math.max(lo, p - K(c)); ineq.push({ k, p, c, s: `$${K(c) ? K(c) + '+' : ''}x\\geqq ${p}$` }); }
        });
        const edge = [1, 2, 3].every((k) => { const v = q.five[k], c = clsOfV(v); const g = cx.w >= 10 ? 2 : 1; return v - e[c] >= g && e[c + 1] - v >= g; });
        return { xs, fr, q, i, j, s, sols, lo, hi, ineq, edge };
      }, (z) => z.edge && z.sols.length >= 1 && z.sols.length <= 3 && z.sols.length < z.s - 1 && z.lo > 0 && z.hi < z.s && z.sols.length === z.hi - z.lo + 1 && z.sols[0] === z.lo && z.sols.includes(z.fr[z.i])
        && z.ineq.some((t) => t.s.indexOf('geqq') >= 0) && z.ineq.some((t) => t.s.indexOf('leqq') >= 0) && z.fr.every((c) => c >= 1), 20000);
      const { fr, q, i, j, s, ineq, sols, lo, hi } = o;
      /* どの組も，表と箱ひげ図の両方に合うデータが実際に作れることを確かめる（順位ごとに階級の左はしからつめて並べ，四分位数の位置だけその値にする） */
      sols.forEach((xx) => {
        const f = fr.slice(); f[i] = xx; f[j] = s - xx;
        const cls = []; f.forEach((c, k) => { for (let t = 0; t < c; t++) cls.push(k); });
        const fix = {}; P.forEach((pp, k) => { fix[pp[0] - 1] = q.five[k]; });
        const d = []; cls.forEach((c, t) => { d.push(fix[t] !== undefined ? fix[t] : Math.max(e[c], t ? d[t - 1] : e[c])); });
        if (d.some((v, t) => v < e[cls[t]] || v > e[cls[t] + 1] - 1 || (t && v < d[t - 1]))) throw new Error('検算NG 表と箱ひげ図');
        const qq = Q(d); qq.five.forEach((v, k) => { if (!near(v, q.five[k])) throw new Error('検算NG 表と箱ひげ図'); });
      });
      const prs = sols.map((x) => `(x,\\ y)=(${x},\\ ${s - x})`);
      const rows = [[`階級（${cx.u}）`].concat(fr.map((c, k) => `${e[k]}〜${e[k + 1]}`), ['計']), ['度数（人）'].concat(fr.map((c, k) => (k === i ? '$x$' : k === j ? '$y$' : String(c))), [String(N)])];
      const byK = [1, 2, 3].filter((k) => ineq.some((t) => t.k === k)).map((k) => { const t = ineq.filter((z) => z.k === k); return `${NM5[k]}は小さい方から ${t[0].p} 番目の値で，箱ひげ図から ${clsTx(e, t[0].c, cx.u)}の階級にあるから，${t.map((z) => z.s).join('，')}`; });
      return {
        instr: `下の表は，ある中学校の 2 年生 ${N} 人の${nmS(cx.nm)}を度数分布表に整理したもので，$x$，$y$ にはあてはまる数が入ります（たとえば「${e[0]}〜${e[1]}」は ${clsTx(e, 0, cx.u)}を表します）。`,
        fig: { t: 'table', p: { rows }, al: 'c' },
        items: [
          { q: '$x+y$ の値を求めなさい。', a: `$x+y=${s}$`, sp: 8, pts: 3, lv: 1,
            e: `【考え方】度数の合計が ${N} 人だから，$x$，$y$ 以外の度数の合計をひく。\n$x$，$y$ 以外の度数の合計は $${fr.filter((_, k) => k !== i && k !== j).join('+')}=${N - s}$\n$x+y=${N}-${N - s}=${s}$` },
          { q: 'このデータを箱ひげ図に表すと，下の図のようになりました。第 1 四分位数は，小さい方から何番目の値ですか。また，第 1 四分位数がふくまれる階級を答えなさい。', a: `${P[1][0]} 番目，${clsTx(e, clsOfV(q.q1), cx.u)}`, sp: 8, pts: 4, lv: 2,
            e: `【考え方】データを小さい順に並べ，中央値を除いた前半の中央値が第 1 四分位数。\n${N} 人（奇数）だから，中央値は ${(N + 1) / 2} 番目。これを除いた前半は ${(N - 1) / 2} 人\nその中央値は ${P[1][0]} 番目の値で，これが第 1 四分位数\n箱ひげ図から第 1 四分位数は ${fv(q.q1)} ${uu(cx.u)}で，${clsTx(e, clsOfV(q.q1), cx.u)}の階級にある\nよって ${P[1][0]} 番目，${clsTx(e, clsOfV(q.q1), cx.u)}の階級`,
            fig: bxFig([{ l: '', v: q.five }], cx.ax, cx.xl, { sc: 0.92 }) },
          { q: '$x$，$y$ の値の組として考えられるものを，すべて求めなさい。', a: prs.map((t) => '$' + t + '$').join('，'), sp: 26, pts: 7, lv: 4,
            e: `【考え方】$p$ 番目の値がある階級は，手前の階級までの累積度数が $p-1$ 以下，その階級までの累積度数が $p$ 以上。箱ひげ図から四分位数のある階級がわかるので，累積度数の不等式をつくる。\n$x$ をふくむ階級から $y$ の階級の手前までは，累積度数が（$x$ 以外の度数の和）$+x$ で表せる\n${byK.join('\n')}\nこれより ${lo === hi ? `$x=${lo}$` : `$${lo}\\leqq x\\leqq ${hi}$`}。$x+y=${s}$ だから $y=${s}-x$\nよって ${prs.map((t) => '$' + t + '$').join('，')}` },
        ],
      };
    } });
})();
