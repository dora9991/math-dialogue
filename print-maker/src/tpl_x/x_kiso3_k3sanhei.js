/* ================================================================
   x_kiso3_k3sanhei.js — 基礎がため 中3：三平方の定理（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ 2 → 練習 2）。書き方は docs/HOSHU_TASK.md。
   しあげ（kiso3_sanhei_shiage1〜5）は，同じシートの 2 つのステップの「練習」と同じ形の問題を，
   ステップとは重ならない数の組（part=1）から引いてまぜる。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'sanhei';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 三平方の定理 ';
  const MK = {};

  /* ---------- 数の道具 ---------- */
  const isSq = (n) => Number.isInteger(Math.sqrt(n));
  const half = (arr, part) => (part < 0 ? arr : arr.filter((_, i) => i % 2 === part));
  /* 同じ要素を 2 度引かない */
  const draw = (r, arr, used) => { const v = tryUntil(() => r.pick(arr), (x) => !used.has(x), 300); used.add(x2(v)); return v; };
  const x2 = (v) => v;
  /* √n の答え（簡単な形）の TeX と，x＝√n の解説の行 */
  const rt = (n) => sqTx(n);
  const xLine = (n) => {
    if (isSq(n)) return `$x>0$ だから $x=${Math.sqrt(n)}$`;
    const [k, s] = sqSimp(n);
    if (k === 1) return `$x>0$ だから $x=\\sqrt{${n}}$`;
    return `$x>0$ だから $x=\\sqrt{${n}}=\\sqrt{${k * k}\\times ${s}}=${k}\\sqrt{${s}}$`;
  };
  const xAns = (n) => `$x=${rt(n)}$`;
  const chkRoot = (n, val, msg) => chkOk(Math.abs(Math.sqrt(n) - val) < 1e-9, msg);

  /* ---------- 数の組の表 ---------- */
  /* ピタゴラス数 (a, b, c)（(3,4,5) は【例】に使うので，ステップの問題には出さない） */
  const TRI = [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [7, 24, 25]];
  /* 斜辺を求める √ の形：2 辺 (a, b)。S は x² が平方因数をもたない（【例】の (1,2)，(2,2) は使わない），R は √ を簡単にする */
  const HS1 = [[1, 3], [2, 3], [1, 4], [2, 5], [3, 5], [4, 5], [3, 7], [5, 6]];
  const HR1 = [[2, 4], [2, 6], [3, 3], [4, 4], [3, 6], [5, 5], [4, 8], [6, 6]];
  /* ほかの辺を求める √ の形：(斜辺 c, 1 辺 b)。（【例】の (5,2)，(4,2) は使わない） */
  const LS1 = [[4, 3], [6, 5], [7, 6], [3, 2], [8, 7], [8, 3], [7, 4], [8, 5]];
  const LR1 = [[3, 1], [6, 2], [6, 3], [6, 4], [7, 2], [7, 3], [8, 4], [8, 6]];
  /* 長方形の対角線 */
  const RI = [[6, 8], [9, 12], [8, 15], [12, 16], [15, 20]];
  const RS = [[2, 3], [3, 5], [4, 5], [5, 6], [4, 7], [5, 7]];
  /* 直角三角形かどうか */
  const JY = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [7, 24, 25]];
  const JN = [[3, 4, 6], [4, 5, 7], [5, 6, 8], [6, 7, 9], [2, 3, 4], [5, 8, 9], [7, 8, 10], [4, 6, 8]];
  /* 三角定規の数（【例】の 5，9／6，7，12，14 は使わない） */
  const V45 = [2, 3, 4, 6, 7, 8, 10, 11];
  const V30 = [2, 3, 4, 5, 8, 9, 10, 11];
  /* 座標：2 点の間の横と縦（x の値は √ か整数）。【例】は (2,3)。 */
  const CS = [[2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6]];
  /* 直方体 (a, b, c)：対角線は整数 / √ */
  const BI = [[1, 2, 2], [2, 4, 4], [1, 4, 8], [2, 6, 9], [3, 4, 12], [4, 8, 8]];
  const BS = [[1, 2, 3], [1, 1, 2], [2, 2, 3], [1, 3, 3], [1, 2, 4], [2, 3, 4]];

  /* ============ 図 ============ */
  /* 辺のそとがわに，長さの文字をおく（文字の大きさ分だけはなす） */
  const side = (objs, ex, P, Q, G, s, pad) => {
    const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy);
    let nx = -dy / L, ny = dx / L;
    if (nx * (mx - G[0]) + ny * (my - G[1]) < 0) { nx = -nx; ny = -ny; }
    const hw = (s.length * 8.4) / 2 / 26, hh = 0.32, d = 0.3 + (pad || 0) + Math.abs(nx) * hw + Math.abs(ny) * hh;
    const c = [mx + nx * d, my + ny * d];
    objs.push(DK.txt(c, s, { sz: 14 }));
    ex.push([c[0] - hw, c[1] - hh], [c[0] + hw, c[1] + hh]);
  };
  /* 角：弧は頂点 v の内がわ，角度の文字は頂点のむこうがわ（二等分線の向きの反対）に書く（辺の長さの文字とかさならない） */
  const angOut = (objs, ex, v, a, b, s) => {
    const ua = [a[0] - v[0], a[1] - v[1]], ub = [b[0] - v[0], b[1] - v[1]], la = Math.hypot(ua[0], ua[1]), lb = Math.hypot(ub[0], ub[1]);
    let bx = ua[0] / la + ub[0] / lb, by = ua[1] / la + ub[1] / lb; const bl = Math.hypot(bx, by); bx /= bl; by /= bl;
    const hw = (s.length * 8.4) / 2 / 26, d = 0.3 + Math.abs(bx) * hw + Math.abs(by) * 0.3, c = [v[0] - bx * d, v[1] - by * d];
    objs.push(DK.ang(v, a, b, '', { r: 0.8 }), DK.txt(c, s, { sz: 14 }));
    ex.push([c[0] - hw, c[1] - 0.3], [c[0] + hw, c[1] + 0.3]);
  };
  /* 直角三角形：直角 C，横の辺 L[0]，たての辺 L[1]（比は正しく，長いほうを 4.2 にする）。
     lb=[横, たて, 斜辺] の長さの文字（'' で書かない），an=[B の角, A の角]（'' で書かない），tk なら 2 つの直角をはさむ辺に等しい印 */
  const triFig = (r, L, lb, an, tk) => {
    const s = 3.6 / Math.max(L[0], L[1]), h = L[0] * s, v = L[1] * s, m = r.pick([1, -1]);
    const C = [0, 0], B = [m * h, 0], A = [0, v], G = [(B[0] + A[0]) / 3, (B[1] + A[1]) / 3], o = [], ex = [];
    o.push(DK.seg(C, B, tk ? { w: 1.7, mk: 't1' } : { w: 1.7 }), DK.seg(C, A, tk ? { w: 1.7, mk: 't1' } : { w: 1.7 }), DK.seg(A, B, { w: 1.7 }), DK.ra(C, A, B));
    if (lb[0]) side(o, ex, C, B, G, lb[0], tk ? 0.3 : 0);
    if (lb[1]) side(o, ex, C, A, G, lb[1], tk ? 0.3 : 0);
    if (lb[2]) side(o, ex, A, B, G, lb[2]);
    if (an && an[0]) angOut(o, ex, B, C, A, an[0]);
    if (an && an[1]) angOut(o, ex, A, B, C, an[1]);
    return exFit(o, ex, 0.4, 135);
  };
  /* 長方形と対角線 */
  const rectFig = (r, w, h, lw, lh, lx) => {
    const s = 4.0 / Math.max(w, h), W = w * s, H = h * s, up = r.pick([true, false]);
    const P = [[0, 0], [W, 0], [W, H], [0, H]], G = [W / 2, H / 2], o = [], ex = [];
    const D0 = up ? P[0] : P[3], D1 = up ? P[2] : P[1];
    /* 直角の印は，対角線がとおらない 2 つの角に */
    for (let i = 0; i < 4; i++) { o.push(DK.seg(P[i], P[(i + 1) % 4], { w: 1.7 })); if (P[i] !== D0 && P[i] !== D1) o.push(DK.ra(P[i], P[(i + 1) % 4], P[(i + 3) % 4])); }
    o.push(DK.seg(D0, D1, { w: 1.5 }));
    side(o, ex, P[0], P[1], G, lw); side(o, ex, P[1], P[2], G, lh);
    /* 対角線の文字：上がわ（左上）にずらす */
    const mid = [W / 2, H / 2], dx = D1[0] - D0[0], dy = D1[1] - D0[1], L = Math.hypot(dx, dy);
    let nx = -dy / L, ny = dx / L; if (nx > 0) { nx = -nx; ny = -ny; }
    const hw = (lx.length * 8.4) / 2 / 26, d = 0.2 + Math.abs(nx) * hw + Math.abs(ny) * 0.32, c = [mid[0] + nx * d, mid[1] + ny * d];
    o.push(DK.txt(c, lx, { sz: 14 })); ex.push([c[0] - hw, c[1] - 0.32], [c[0] + hw, c[1] + 0.32]);
    return exFit(o, ex, 0.4, 135);
  };
  /* 座標の図：方眼の上の 2 点 P，Q と，横・たての辺。点の名前は座標（図には数字の目もりはかかない）。
     P=(x1,y1)，Q=(x2,y2)（実際の値）。 */
  const coordFig = (P, Q) => {
    const ox = Math.min(P[0], Q[0]) - 1, oy = Math.min(P[1], Q[1]) - 1, lp = [P[0] - ox, P[1] - oy], lq = [Q[0] - ox, Q[1] - oy], R = [lq[0], lp[1]];
    const W = Math.abs(P[0] - Q[0]) + 2, H = Math.abs(P[1] - Q[1]) + 2, u = Math.max(14, Math.min(26, Math.floor(130 / Math.max(W, H))));
    const G = [(lp[0] + lq[0] + R[0]) / 3, (lp[1] + lq[1] + R[1]) / 3], o = [];
    o.push(DK.seg(lp, R, { w: 1.5 }), DK.seg(R, lq, { w: 1.5 }), DK.seg(lp, lq, { w: 1.9 }), DK.ra(R, lp, lq));
    const lab = (p, s) => { let nx = p[0] - G[0], ny = p[1] - G[1]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      const hw = (s.length * 7.5) / 2 / u, d = 0.28 + Math.abs(nx) * hw + Math.abs(ny) * 0.4; o.push(DK.pt(p, '', 'auto', { dot: true }), DK.txt([p[0] + nx * d, p[1] + ny * d], s, { sz: 13 })); };
    lab(lp, `(${P[0]}, ${P[1]})`); lab(lq, `(${Q[0]}, ${Q[1]})`);
    /* x：斜辺の外がわ（R と反対がわ） */
    const mx = (lp[0] + lq[0]) / 2, my = (lp[1] + lq[1]) / 2, dx = lq[0] - lp[0], dy = lq[1] - lp[1], Ln = Math.hypot(dx, dy);
    let nx = -dy / Ln, ny = dx / Ln; if (nx * (mx - R[0]) + ny * (my - R[1]) < 0) { nx = -nx; ny = -ny; }
    const hwx = (3 * 8.4) / 2 / u, dd = 0.3 + Math.abs(nx) * hwx + Math.abs(ny) * 0.32;
    o.push(DK.txt([mx + nx * dd, my + ny * dd], '𝑥', { sz: 15 }));
    return DK.fig(W, H, u, o, { grid: true });
  };
  /* 直方体 a×b×c と対角線 AG（図は a:b:c の比で描く） */
  const boxFig = (a, b, c) => ({ t: 'cuboid', sc: 0.72, p: { a: b, b: a * 0.8, c, la: `${b} cm`, lb: `${a} cm`, lc: `${c} cm`, vl: 1, lines: [{ a: 'A', b: 'G', w: 1.8 }] } });

  /* ============ 問題づくり ============ */
  /* 練習（sp ≥ 10 と書いたもの）は答えの欄のほかに書く場所をとる。1 ページにおさめるため穴うめは 0 */
  const SP_P = 3, SP_F = 0;
  const tail = (it, sp, pts) => Object.assign(it, { sp: sp >= 10 ? SP_P : SP_F, pts: pts || 2 });

  /* ---- 1：斜辺（整数） ---- */
  MK.hyp1 = (r, part) => {
    const pool = half(TRI, part), used = new Set();
    const why = '【考え方】$x$ は斜辺（直角の向かい側の辺）。斜辺の $2$ 乗は，ほかの $2$ 辺の $2$ 乗の和。';
    const mk = (fill) => () => {
      const t = draw(r, pool, used), [a, b, c] = t, L = r.pick([[a, b], [b, a]]);
      chkEq(a * a + b * b, c * c, 'triple');
      const e = `${why}\n$x^2=${L[0]}^2+${L[1]}^2=${L[0] * L[0]}+${L[1] * L[1]}=${c * c}$\n$x>0$ だから $x=${c}$`;
      return { q: fill ? `$x^2=${L[0]}^2+${L[1]}^2=\\ana$，$x=\\ana$` : '$x$ の値を求めなさい。', a: fill ? seq(c * c, c) : `$x=${c}$`, e, fig: triFig(r, L, [`${L[0]} cm`, `${L[1]} cm`, '𝑥 cm']), k: `h1,${a},${b}` };
    };
    return { f1: () => tail(mk(true)(), 2), f2: () => tail(mk(true)(), 2), p1: () => tail(mk(false)(), 12), p2: () => tail(mk(false)(), 12) };
  };

  /* ---- 2：斜辺（√の形） ---- */
  MK.hyp2 = (r, part) => {
    const ps = half(HS1, part), pr = half(HR1, part), used = new Set();
    const why = '【考え方】$x$ は斜辺。$x^2=a^2+b^2$ を計算して，$x=\\sqrt{\\ }$ の形で答える。√ の中に平方数があれば外に出す。';
    const mk = (fill, pool) => () => {
      const t = draw(r, pool, used), [a, b] = t, L = r.pick([[a, b], [b, a]]), n = a * a + b * b;
      chkRoot(n, Math.hypot(a, b), 'hyp');
      const e = `${why}\n$x^2=${L[0]}^2+${L[1]}^2=${L[0] * L[0]}+${L[1] * L[1]}=${n}$\n${xLine(n)}`;
      const q = !fill ? '$x$ の値を求めなさい。' : isSq(n / 1) || sqSimp(n)[0] === 1 ? `$x^2=${L[0]}^2+${L[1]}^2=\\ana$，$x=\\anaw$` : `$x^2=${L[0]}^2+${L[1]}^2=\\ana$，$x=\\sqrt{${n}}=\\anaw$`;
      return { q, a: fill ? seq(n, rt(n)) : xAns(n), e, fig: triFig(r, L, [`${L[0]} cm`, `${L[1]} cm`, '𝑥 cm']), k: `h2,${a},${b}` };
    };
    return { f1: () => tail(mk(true, ps)(), 2), f2: () => tail(mk(true, pr)(), 2), p1: () => tail(mk(false, ps)(), 12), p2: () => tail(mk(false, pr)(), 12) };
  };

  /* ---- 3：ほかの辺（整数） ---- */
  MK.leg1 = (r, part) => {
    const pool = half(TRI, part), used = new Set();
    const why = '【考え方】斜辺は $c$ cm（直角の向かい側の辺）。$x^2+(\\text{ほかの辺})^2=(\\text{斜辺})^2$ から，$x^2=(\\text{斜辺})^2-(\\text{ほかの辺})^2$。';
    const mk = (fill) => () => {
      const t = draw(r, pool, used), [a, b, c] = t, sw = r.pick([0, 1]), g = sw ? a : b, x = sw ? b : a, hor = r.pick([true, false]);
      chkEq(g * g + x * x, c * c, 'triple');
      const L = hor ? [x, g] : [g, x], lb = hor ? ['𝑥 cm', `${g} cm`, `${c} cm`] : [`${g} cm`, '𝑥 cm', `${c} cm`];
      const e = `${why}\n$x^2+${g}^2=${c}^2$ より $x^2=${c}^2-${g}^2=${c * c}-${g * g}=${x * x}$\n$x>0$ だから $x=${x}$`;
      return { q: fill ? `$x^2+${g}^2=${c}^2$\n$x^2=${c}^2-${g}^2=\\ana$，$x=\\ana$` : '$x$ の値を求めなさい。', a: fill ? seq(x * x, x) : `$x=${x}$`, e, fig: triFig(r, L, lb), k: `l1,${c},${g}` };
    };
    return { f1: () => tail(mk(true)(), 3), f2: () => tail(mk(true)(), 3), p1: () => tail(mk(false)(), 12), p2: () => tail(mk(false)(), 12) };
  };

  /* ---- 4：ほかの辺（√の形） ---- */
  MK.leg2 = (r, part) => {
    const ps = half(LS1, part), pr = half(LR1, part), used = new Set();
    const why = '【考え方】斜辺は $c$ cm。$x^2=(\\text{斜辺})^2-(\\text{ほかの辺})^2$ を計算して，$x=\\sqrt{\\ }$ の形で答える。';
    const mk = (fill, pool) => () => {
      const t = draw(r, pool, used), [c, g] = t, n = c * c - g * g, hor = r.pick([true, false]);
      chkRoot(n, Math.sqrt(c * c - g * g), 'leg');
      const L = hor ? [Math.sqrt(n), g] : [g, Math.sqrt(n)], lb = hor ? ['𝑥 cm', `${g} cm`, `${c} cm`] : [`${g} cm`, '𝑥 cm', `${c} cm`];
      const e = `${why}\n$x^2+${g}^2=${c}^2$ より $x^2=${c}^2-${g}^2=${c * c}-${g * g}=${n}$\n${xLine(n)}`;
      const simple = sqSimp(n)[0] === 1;
      const q = !fill ? '$x$ の値を求めなさい。' : `$x^2+${g}^2=${c}^2$\n$x^2=${c}^2-${g}^2=\\ana$，$x=${simple ? '' : `\\sqrt{${n}}=`}\\anaw$`;
      return { q, a: fill ? seq(n, rt(n)) : xAns(n), e, fig: triFig(r, L, lb), k: `l2,${c},${g}` };
    };
    return { f1: () => tail(mk(true, ps)(), 3), f2: () => tail(mk(true, pr)(), 3), p1: () => tail(mk(false, ps)(), 12), p2: () => tail(mk(false, pr)(), 12) };
  };

  /* ---- 5：直角三角形かどうか ---- */
  MK.judge = (r, part) => {
    const yes = half(JY, part), no = half(JN, part), uy = new Set(), un = new Set();
    const why = '【考え方】いちばん長い辺を $c$，ほかの 2 辺を $a$，$b$ とする。$a^2+b^2=c^2$ が成り立てば，直角三角形。';
    const ev = (t, ok) => { const [a, b, c] = t; chkOk((a * a + b * b === c * c) === ok, 'judge');
      return `${why}\n$${a}^2+${b}^2=${a * a}+${b * b}=${a * a + b * b}$，$${c}^2=${c * c}$\n${ok ? `$${a * a + b * b}=${c * c}$ で等しいから，直角三角形である。` : `$${a * a + b * b}$ と $${c * c}$ は等しくないから，直角三角形ではない。`}`; };
    const fill = (ok) => () => { const t = draw(r, ok ? yes : no, ok ? uy : un), [a, b, c] = t;
      return tail({ q: `3 辺が $${a}$ cm，$${b}$ cm，$${c}$ cm の三角形\n$${a}^2+${b}^2=\\ana$，$${c}^2=\\ana$\n直角三角形に $\\anaw$（なる・ならない）`, a: `順に $${a * a + b * b}$，$${c * c}$，${ok ? 'なる' : 'ならない'}`, e: ev(t, ok), k: `j,${a},${b},${c}` }, 3); };
    const prac = (ok) => () => { const t = draw(r, ok ? yes : no, ok ? uy : un), s = r.shuffle(t.slice());
      return Object.assign(tail({ q: `3 辺が $${s[0]}$ cm，$${s[1]}$ cm，$${s[2]}$ cm の三角形は，直角三角形ですか。`, a: ok ? '直角三角形である' : '直角三角形ではない', e: ev(t, ok), k: `j,${t.join(',')}` }, 12), { sp: 16 }); };
    const first = r.pick([true, false]);
    return { f1: fill(true), f2: fill(false), p1: prac(first), p2: prac(!first) };
  };

  /* ---- 6：三角定規（45°，45°，90°） ---- */
  MK.set45 = (r, part) => {
    const pool = half(V45, part), used = new Set();
    const why = '【考え方】辺の比は（直角をはさむ辺）：（直角をはさむ辺）：（斜辺）＝ $1:1:\\sqrt{2}$。';
    const fwd = (fill) => () => { const a = draw(r, pool, used);
      return { q: fill ? `$x:${a}=\\sqrt{2}:1$\n$x=\\anaw$` : '$x$ の値を求めなさい。', a: fill ? seq(`${a}\\sqrt{2}`) : `$x=${a}\\sqrt{2}$`,
        e: `${why}\n斜辺：直角をはさむ辺 ＝ $\\sqrt{2}:1$ だから\n$x=${a}\\times\\sqrt{2}=${a}\\sqrt{2}$`, fig: triFig(r, [a, a], [`${a} cm`, '', '𝑥 cm'], ['45°', '45°'], true), k: `s45f,${a}` }; };
    const bwd = (fill) => () => { const a = draw(r, pool, used);
      return { q: fill ? `$x:${a}\\sqrt{2}=1:\\sqrt{2}$\n$x=\\ana$` : '$x$ の値を求めなさい。', a: fill ? seq(a) : `$x=${a}$`,
        e: `${why}\n直角をはさむ辺：斜辺 ＝ $1:\\sqrt{2}$。斜辺が $${a}\\sqrt{2}$ cm だから，直角をはさむ辺は $x=${a}$ cm`, fig: triFig(r, [a, a], ['', '𝑥 cm', `${a}√2 cm`], ['45°', '45°'], true), k: `s45b,${a}` }; };
    return { f1: () => tail(fwd(true)(), 2), f2: () => tail(bwd(true)(), 2), p1: () => tail(fwd(false)(), 12), p2: () => tail(bwd(false)(), 12) };
  };

  /* ---- 7：三角定規（30°，60°，90°） ---- */
  MK.set30 = (r, part) => {
    const pool = half(V30, part), used = new Set();
    const why = '【考え方】辺の比は（短い辺）：（斜辺）：（長い辺）＝ $1:2:\\sqrt{3}$。短い辺は $30°$ の向かい側。';
    /* B が 30° なら たての辺が短い。短い辺 sh，長い辺 sh√3 */
    const fig = (sh, lShort, lLong, lHyp) => { const b30 = r.pick([true, false]);
      const L = b30 ? [sh * Math.sqrt(3), sh] : [sh, sh * Math.sqrt(3)];
      const lb = b30 ? [lLong, lShort, lHyp] : [lShort, lLong, lHyp];
      return triFig(r, L, lb, b30 ? ['30°', '60°'] : ['60°', '30°']); };
    const hyp = (fill) => () => { const a = draw(r, pool, used);
      return { q: fill ? `$x:${a}=2:1$\n$x=\\ana$` : '$x$ の値を求めなさい。', a: fill ? seq(2 * a) : `$x=${2 * a}$`,
        e: `${why}\n斜辺：短い辺 ＝ $2:1$ だから $x=${a}\\times 2=${2 * a}$`, fig: fig(a, `${a} cm`, '', '𝑥 cm'), k: `s30h,${a}` }; };
    const lng = (fill) => () => { const a = draw(r, pool, used);
      return { q: fill ? `$x:${a}=\\sqrt{3}:1$\n$x=\\anaw$` : '$x$ の値を求めなさい。', a: fill ? seq(`${a}\\sqrt{3}`) : `$x=${a}\\sqrt{3}$`,
        e: `${why}\n長い辺：短い辺 ＝ $\\sqrt{3}:1$ だから $x=${a}\\times\\sqrt{3}=${a}\\sqrt{3}$`, fig: fig(a, `${a} cm`, '𝑥 cm', ''), k: `s30l,${a}` }; };
    const sht = () => { const a = draw(r, pool, used);
      return { q: '$x$ の値を求めなさい。', a: `$x=${a}$`, e: `${why}\n短い辺：斜辺 ＝ $1:2$。斜辺が $${2 * a}$ cm だから，短い辺は $x=${2 * a}\\div 2=${a}$`, fig: fig(a, '𝑥 cm', '', `${2 * a} cm`), k: `s30s,${a}` }; };
    const p1 = () => (r.pick([true, false]) ? lng(false)() : hyp(false)());
    return { f1: () => tail(hyp(true)(), 2), f2: () => tail(lng(true)(), 2), p1: () => tail(p1(), 12), p2: () => tail(sht(), 12) };
  };

  /* ---- 8：長方形の対角線 ---- */
  MK.rect = (r, part) => {
    const pi = half(RI, part), ps = half(RS, part), used = new Set();
    const why = '【考え方】対角線 $x$ は，たて・よこを 2 辺とする直角三角形の斜辺。$x^2=(\\text{たて})^2+(\\text{よこ})^2$。';
    const mk = (fill, pool) => () => { const t = draw(r, pool, used), [a, b] = t, w = r.pick([a, b]), h = w === a ? b : a, n = a * a + b * b;
      chkRoot(n, Math.hypot(a, b), 'rect');
      const sf = isSq(n) || sqSimp(n)[0] === 1;
      const e = `${why}\n$x^2=${w}^2+${h}^2=${w * w}+${h * h}=${n}$\n${xLine(n)}`;
      return { q: fill ? `$x^2=${w}^2+${h}^2=\\ana$，$x=${isSq(n) ? '' : sf ? '' : ''}\\anaw$` : '$x$ の値を求めなさい。', a: fill ? seq(n, rt(n)) : xAns(n), e, fig: rectFig(r, w, h, `${w} cm`, `${h} cm`, '𝑥 cm'), k: `r,${a},${b}` }; };
    return { f1: () => tail(mk(true, pi)(), 2), f2: () => tail(mk(true, ps)(), 2), p1: () => tail(mk(false, pi)(), 12), p2: () => tail(mk(false, ps)(), 12) };
  };

  /* ---- 9：座標平面上の 2 点間の距離 ---- */
  MK.coord = (r, part) => {
    const used = new Set(), usedP = new Set();
    const why = '【考え方】2 点を斜辺の両はしとする直角三角形をつくる。横の辺は $x$ 座標の差，たての辺は $y$ 座標の差。';
    const pts = (a, b) => { const sx = r.pick([1, 2, 3]), sy = r.pick([1, 2, 3]), fx = r.pick([true, false]), fy = r.pick([true, false]);
      const P = [fx ? sx : sx + a, fy ? sy : sy + b], Q = [fx ? sx + a : sx, fy ? sy + b : sy];
      return [P, Q]; };
    const mk = (fill, ab) => () => { const [a, b] = ab(), [P, Q] = pts(a, b), n = a * a + b * b;
      chkRoot(n, Math.hypot(P[0] - Q[0], P[1] - Q[1]), 'coord');
      const hx = Math.max(P[0], Q[0]), lx = Math.min(P[0], Q[0]), hy = Math.max(P[1], Q[1]), ly = Math.min(P[1], Q[1]);
      const e = `${why}\n横：$${hx}-${lx}=${a}$，たて：$${hy}-${ly}=${b}$\n$x^2=${a}^2+${b}^2=${a * a}+${b * b}=${n}$\n${xLine(n)}`;
      const q = fill ? `横 $${hx}-${lx}=\\ana$\nたて $${hy}-${ly}=\\ana$\n$x^2=${a}^2+${b}^2=\\ana$\n$x=\\anaw$` : '$x$ の値を求めなさい。';
      return { q, a: fill ? seq(a, b, n, rt(n)) : xAns(n), e, fig: coordFig(P, Q), k: `c,${a},${b},${P},${Q}` }; };
    const dI = (arr) => () => draw(r, arr, usedP);
    const iA = dI([[3, 4], [6, 8], [5, 12]]), iB = iA;
    const sq = dI(half(CS, part));
    return { f1: () => tail(mk(true, iA)(), 4), f2: () => tail(mk(true, sq)(), 4), p1: () => tail(mk(false, iB)(), 14), p2: () => tail(mk(false, sq)(), 14) };
  };

  /* ---- 10：直方体の対角線 ---- */
  MK.box = (r, part) => {
    const pi = half(BI, part), ps = half(BS, part), used = new Set();
    const why = '【考え方】直方体の対角線の 2 乗は，たて・よこ・高さの $2$ 乗の和。';
    const mk = (fill, pool) => () => { const t = draw(r, pool, used), s = r.shuffle(t.slice()), n = s[0] * s[0] + s[1] * s[1] + s[2] * s[2];
      chkRoot(n, Math.sqrt(s[0] * s[0] + s[1] * s[1] + s[2] * s[2]), 'box');
      const e = `${why}\n$AG^2=${s[0]}^2+${s[1]}^2+${s[2]}^2=${s[0] * s[0]}+${s[1] * s[1]}+${s[2] * s[2]}=${n}$\n$AG>0$ だから $AG=${isSq(n) ? Math.sqrt(n) : sqSimp(n)[0] === 1 ? `\\sqrt{${n}}` : `\\sqrt{${n}}=${rt(n)}`}$`;
      return { q: fill ? `$AG^2=${s[0]}^2+${s[1]}^2+${s[2]}^2=\\ana$\n$AG=\\anaw$` : 'AG の長さを求めなさい。', a: fill ? seq(n, rt(n)) : `$AG=${rt(n)}$`, e, fig: boxFig(s[0], s[1], s[2]), k: `b,${t.join(',')}` }; };
    return { f1: () => tail(mk(true, pi)(), 2), f2: () => tail(mk(true, pi)(), 2), p1: () => tail(mk(false, pi)(), 12), p2: () => tail(mk(false, ps)(), 12) };
  };

  /* ============ ステップ（大問） ============ */
  /* 図つきの問題は 1 問が大きいので，1 ステップは 3 問（穴うめ 1 ＋ 練習 2）を 3 列に並べて，1 ページに 2 ステップ入れる。
     √ の形の 3 ステップ（と座標・長方形）は，穴うめを「√ になる（むずかしいほうの）場合」にする。 */
  const uniq = (makers) => { const out = []; makers.forEach((m) => out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k)))); return out; };
  const step = (id, name, kw, h, mkf, ord) => T({ id: `kiso3_sanhei_${id}`, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kw,
    gen(r) { const m = mkf(r, -1); return { instr: h, grid: 3, items: uniq((ord || ['f1', 'p1', 'p2']).map((k) => m[k])) }; } });

  step('hyp1', '直角三角形の斜辺を求める（答えが整数）', '斜辺 三平方の定理 直角三角形',
    head('次の図で，直角三角形の斜辺 $x$ の長さを求めましょう。', '斜辺（直角の向かい側の辺）の $2$ 乗は，ほかの $2$ 辺の $2$ 乗の和になる。\n$x^2=a^2+b^2$ を計算して，$2$ 乗して $x^2$ になる正の数を $x$ とする。',
      '直角をはさむ辺が $3$ cm，$4$ cm のとき　$x^2=3^2+4^2=9+16=25$　$x>0$ だから $x=5$ cm'), MK.hyp1);
  step('hyp2', '直角三角形の斜辺を求める（答えが √ の形）', '斜辺 平方根 √ 簡単にする',
    head('次の図で，直角三角形の斜辺 $x$ の長さを求めましょう。答えは √ を使って表します。', '$x^2$ が平方数にならないときは，$x=\\sqrt{x^2}$ と答える。\n√ の中に平方数があれば，$\\sqrt{8}=2\\sqrt{2}$ のように外に出して簡単にする。',
      '$1$ cm，$2$ cm のとき　$x^2=1^2+2^2=5$，$x=\\sqrt{5}$ cm\n$2$ cm，$2$ cm のとき　$x^2=2^2+2^2=8$，$x=\\sqrt{8}=2\\sqrt{2}$ cm'), MK.hyp2, ['f2', 'p1', 'p2']);
  step('leg1', '直角三角形のほかの辺を求める（答えが整数）', 'ほかの辺 斜辺 三平方の定理',
    head('次の図で，$x$ の値を求めましょう。斜辺がどの辺かを先に見つけます。', '斜辺 $c$ がわかっているときは，$x^2+(\\text{ほかの辺})^2=c^2$。\n$x^2=c^2-(\\text{ほかの辺})^2$ とひき算で求める。',
      '斜辺 $5$ cm，ほかの辺 $3$ cm のとき　$x^2+3^2=5^2$　$x^2=5^2-3^2=25-9=16$　$x>0$ だから $x=4$ cm'), MK.leg1);
  step('leg2', '直角三角形のほかの辺を求める（答えが √ の形）', 'ほかの辺 斜辺 平方根 √ 簡単にする',
    head('次の図で，$x$ の値を求めましょう。答えは √ を使って表します。', '$x^2=c^2-(\\text{ほかの辺})^2$ を計算して，$x=\\sqrt{x^2}$ と答える。\n√ の中に平方数があれば，外に出して簡単にする。',
      '斜辺 $5$ cm，ほかの辺 $2$ cm のとき　$x^2=5^2-2^2=21$，$x=\\sqrt{21}$ cm\n斜辺 $4$ cm，ほかの辺 $2$ cm のとき　$x^2=4^2-2^2=12$，$x=\\sqrt{12}=2\\sqrt{3}$ cm'), MK.leg2, ['f2', 'p1', 'p2']);
  step('judge', '直角三角形になるかどうか', '三平方の定理の逆 直角三角形 判定',
    head('3 辺の長さから，直角三角形になるかどうかを調べましょう。', 'いちばん長い辺を $c$，ほかの 2 辺を $a$，$b$ とする。\n$a^2+b^2=c^2$ が成り立てば直角三角形。成り立たなければ直角三角形ではない。',
      '$5$ cm，$12$ cm，$13$ cm　→　$5^2+12^2=25+144=169$，$13^2=169$ で等しい　→　直角三角形になる\n$4$ cm，$5$ cm，$6$ cm　→　$4^2+5^2=41$，$6^2=36$ で等しくない　→　ならない'), MK.judge, ['f2', 'p1', 'p2']);
  step('set45', '三角定規の形（45°，45°，90°）', '三角定規 直角二等辺三角形 1:1:√2 45°',
    head('直角二等辺三角形の辺の長さを，辺の比を使って求めましょう。', '$45°$，$45°$，$90°$ の直角三角形の 3 辺の比は，（直角をはさむ辺）：（直角をはさむ辺）：（斜辺）＝ $1:1:\\sqrt{2}$。',
      '直角をはさむ辺が $5$ cm　$x:5=\\sqrt{2}:1$　$x=5\\sqrt{2}$ cm\n斜辺が $9\\sqrt{2}$ cm　$x:9\\sqrt{2}=1:\\sqrt{2}$　$x=9$ cm'), MK.set45);
  step('set30', '三角定規の形（30°，60°，90°）', '三角定規 1:2:√3 30° 60°',
    head('$30°$，$60°$，$90°$ の直角三角形の辺の長さを，辺の比を使って求めましょう。', '3 辺の比は，（短い辺）：（斜辺）：（長い辺）＝ $1:2:\\sqrt{3}$。短い辺は $30°$ の向かい側の辺。',
      '短い辺が $6$ cm　斜辺 $6\\times 2=12$ cm，長い辺 $6\\sqrt{3}$ cm\n斜辺が $14$ cm　短い辺 $14\\div 2=7$ cm'), MK.set30);
  step('rect', '長方形の対角線の長さ', '長方形 対角線 直角三角形',
    head('次の長方形の対角線 $x$ の長さを求めましょう。', '長方形の対角線は，たて・よこを 2 辺とする直角三角形の斜辺。\n$x^2=(\\text{たて})^2+(\\text{よこ})^2$ で求める。',
      'たて $3$ cm，よこ $4$ cm のとき　$x^2=3^2+4^2=9+16=25$　$x>0$ だから $x=5$ cm'), MK.rect, ['f2', 'p1', 'p2']);
  step('coord', '座標平面上の 2 点間の距離', '座標 2点間の距離 格子 直角三角形',
    head('図の 2 点の間の距離 $x$ を求めましょう。2 点を斜辺の両はしとする直角三角形をつくります。', '横の辺は $x$ 座標の差，たての辺は $y$ 座標の差。\n三平方の定理で $x^2=(\\text{横})^2+(\\text{たて})^2$。',
      '$(1,\\ 1)$ と $(3,\\ 4)$ のとき　横 $3-1=2$，たて $4-1=3$　$x^2=2^2+3^2=13$，$x=\\sqrt{13}$'), MK.coord, ['f2', 'p1', 'p2']);
  step('box', '直方体の対角線の長さ', '直方体 対角線 空間 三平方の定理',
    head('次の直方体の対角線 AG の長さを求めましょう。', '直方体の対角線の $2$ 乗は，たて・よこ・高さの $2$ 乗の和。\n$AG^2=a^2+b^2+c^2$',
      'たて $2$ cm，よこ $3$ cm，高さ $6$ cm のとき　$AG^2=2^2+3^2+6^2=4+9+36=49$　$AG=7$ cm'), MK.box);
})();
