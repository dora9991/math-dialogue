/* ================================================================
   x_kiso3_k3sanhei.js — 基礎がため 中3：三平方の定理（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   10 ステップ：hyp1 hyp2 / leg judge / set45 set30 / iso coord / box cone（1 枚に 2 ステップ）。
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
  const draw = (r, arr, used) => { const v = tryUntil(() => r.pick(arr), (x) => !used.has(x), 300); used.add(v); return v; };
  /* √n の答え（簡単な形）の TeX と，x＝√n の解説の行 */
  const rt = (n) => sqTx(n);
  const xLine = (n, nm) => {
    const x = nm || 'x';
    if (isSq(n)) return `$${x}>0$ だから $${x}=${Math.sqrt(n)}$`;
    const [k, s] = sqSimp(n);
    if (k === 1) return `$${x}>0$ だから $${x}=\\sqrt{${n}}$`;
    return `$${x}>0$ だから $${x}=\\sqrt{${n}}=\\sqrt{${k * k}\\times ${s}}=${k}\\sqrt{${s}}$`;
  };
  const xAns = (n) => `$x=${rt(n)}$`;
  const chkRoot = (n, val, msg) => chkOk(Math.abs(Math.sqrt(n) - val) < 1e-9, msg);
  /* x² の値 n から x を出す穴うめの行と，枠に入る答えの並び（x² の枠のあと） */
  const rootFill = (n, nm) => {
    const x = nm || 'x';
    if (isSq(n)) return { t: `$${x}=\\sqrt{\\ana}=\\anaw$`, a: [n, Math.sqrt(n)] };
    const [k, s] = sqSimp(n);
    if (k === 1) return { t: `$${x}=\\anaw$`, a: [rt(n)] };
    return { t: `$${x}=\\sqrt{\\ana}$\n$=\\sqrt{\\ana\\times ${s}}=\\ana\\sqrt{${s}}$`, a: [n, k * k, k] };
  };

  /* ---------- 数の組の表 ---------- */
  /* ピタゴラス数 (a, b, c)（(3,4,5) は【例】に使うので，ステップの問題には出さない）。小さい組を中心に，7-24-25 は 1 つだけ */
  const TRI = [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25]];
  /* 斜辺を求める √ の形：2 辺 (a, b)。S は x² が平方因数をもたない（【例】の (1,2)，(2,2) は使わない），R は √ を簡単にする */
  const HS1 = [[1, 3], [2, 3], [1, 4], [2, 5], [3, 5], [4, 5], [3, 7], [5, 6]];
  const HR1 = [[2, 4], [2, 6], [3, 3], [4, 4], [3, 6], [5, 5], [4, 8], [6, 6]];
  /* ほかの辺を求める √ の形：(斜辺 c, 1 辺 b)。（【例】の (5,2)，(4,2) は使わない） */
  const LS1 = [[4, 3], [6, 5], [7, 6], [3, 2], [8, 7], [8, 3], [7, 4], [8, 5]];
  const LR1 = [[3, 1], [6, 2], [6, 3], [6, 4], [7, 2], [7, 3], [8, 4], [8, 6]];
  /* 二等辺三角形 (底辺, 等辺)。I：高さが整数（【例】の (8,5) は使わない），R：√ の形（【例】の (4,6) は使わない） */
  const ISI = [[10, 13], [12, 10], [18, 15], [16, 17], [6, 5]];
  const ISR = [[4, 4], [6, 4], [8, 6], [4, 5], [10, 7], [2, 3], [6, 7]];
  /* 円すい (半径, 母線)：高さが整数 / √ （図の高さが半径の 1.2〜3 倍におさまる組。【例】の (4,5)，(2,3) は使わない） */
  const CI = [[3, 5], [6, 10], [5, 13], [8, 17], [9, 15], [12, 20]];
  const CR = [[2, 4], [3, 6], [3, 7], [2, 6], [4, 8], [5, 9], [2, 5], [4, 7], [3, 8], [5, 8]];
  /* 直角三角形かどうか（【例】の 5-12-13，4-5-6 は使わない） */
  const JY = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [7, 24, 25]];
  const JN = [[3, 4, 6], [5, 6, 8], [6, 7, 9], [2, 3, 4], [5, 8, 9], [7, 8, 10], [4, 6, 8]];
  /* 三角定規の数（【例】の 5，9／6，7，12，14 は使わない） */
  const V45 = [2, 3, 4, 6, 7, 8, 10, 11];
  const V30 = [2, 3, 4, 5, 8, 9, 10, 11];
  /* 座標：2 点の間の横と縦（距離は √）。【例】は (2,3)。 */
  const CS = [[2, 5], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6]];
  /* 直方体 (a, b, c)：対角線は整数 / √。（【例】の (2,3,6) は使わない） */
  const BI = [[1, 2, 2], [2, 4, 4], [4, 4, 7], [6, 6, 7], [2, 6, 9], [4, 8, 8]];
  const BS = [[1, 2, 3], [1, 1, 2], [2, 2, 3], [1, 3, 3], [1, 2, 4], [2, 3, 4]];

  /* ============ 図 ============ */
  /* 辺のそとがわに，長さの文字をおく（文字の大きさ分だけはなす） */
  const side = (objs, ex, P, Q, G, s, pad) => {
    const mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy);
    let nx = -dy / L, ny = dx / L;
    if (nx * (mx - G[0]) + ny * (my - G[1]) < 0) { nx = -nx; ny = -ny; }
    const hw = (s.length * 9) / 2 / 26, hh = 0.32, d = 0.3 + (pad || 0) + Math.abs(nx) * hw + Math.abs(ny) * hh;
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
    if (lb[0]) side(o, ex, C, B, G, lb[0], tk ? 0.5 : 0);
    if (lb[1]) side(o, ex, C, A, G, lb[1], tk ? 0.5 : 0);
    if (lb[2]) side(o, ex, A, B, G, lb[2], 0.2);
    if (an && an[0]) angOut(o, ex, B, C, A, an[0]);
    if (an && an[1]) angOut(o, ex, A, B, C, an[1]);
    return exFit(o, ex, 0.4, 135);
  };
  /* 二等辺三角形：底辺 b，高さ h（比は正しく）。AB=AC に等しい印，高さ AH は点線で直角の印。
     lc=等辺の文字，lb=底辺の文字，lh=高さの文字（高さは三角形の中に書くので短く） */
  const isoFig = (b, h, lc, lb, lh) => {
    const s = Math.max(3.2 / Math.max(b, h), 3.4 / b), W = b * s, H = h * s;
    const B = [0, 0], C = [W, 0], A = [W / 2, H], M = [W / 2, 0], G = [W / 2, H / 3], o = [], ex = [];
    o.push(DK.seg(B, C, { w: 1.7 }), DK.seg(A, B, { w: 1.7, mk: 't1' }), DK.seg(A, C, { w: 1.7, mk: 't1' }), DK.seg(A, M, { w: 1.4, dash: true }), DK.ra(M, A, C));
    side(o, ex, B, A, G, lc, 0.25); side(o, ex, C, A, G, lc, 0.25); side(o, ex, B, C, G, lb);
    const hw = (lh.length * 9) / 2 / 26, c = [W / 2 + 0.12 + hw, Math.max(H * 0.3, 0.85)];
    o.push(DK.txt(c, lh, { sz: 14 })); ex.push([c[0] - hw, c[1] - 0.32], [c[0] + hw, c[1] + 0.32]);
    return exFit(o, ex, 0.4, 118);
  };
  /* 座標の図：方眼の上の 2 点 A，B と，横・たての辺。点の名前と座標を点のそばに書く（図には数字の目もりはかかない）。
     P=(x1,y1)，Q=(x2,y2)（実際の値）。 */
  const coordFig = (P, Q) => {
    const ox = Math.min(P[0], Q[0]) - 1, oy = Math.min(P[1], Q[1]) - 1, lp = [P[0] - ox, P[1] - oy], lq = [Q[0] - ox, Q[1] - oy], R = [lq[0], lp[1]];
    const W = Math.abs(P[0] - Q[0]) + 2, H = Math.abs(P[1] - Q[1]) + 2, u = Math.max(14, Math.min(26, Math.floor(112 / Math.max(W, H))));
    const G = [(lp[0] + lq[0] + R[0]) / 3, (lp[1] + lq[1] + R[1]) / 3], o = [];
    o.push(DK.seg(lp, R, { w: 1.5 }), DK.seg(R, lq, { w: 1.5 }), DK.seg(lp, lq, { w: 1.9 }), DK.ra(R, lp, lq));
    const lab = (p, s) => { let nx = p[0] - G[0], ny = p[1] - G[1]; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
      const hw = (s.length * 7.5) / 2 / u, d = 0.28 + Math.abs(nx) * hw + Math.abs(ny) * 0.4; o.push(DK.pt(p, '', 'auto', { dot: true }), DK.txt([p[0] + nx * d, p[1] + ny * d], s, { sz: 13 })); };
    lab(lp, `A(${P[0]}, ${P[1]})`); lab(lq, `B(${Q[0]}, ${Q[1]})`);
    return DK.fig(W + 1, H, u, o, { grid: true });
  };
  /* 直方体：横 w，奥行 d，高さ h（cm）と対角線 AG。奥行は斜めに 0.45 倍で描く（見取図）。
     頂点の名前は大きさ 15，辺の長さは大きさ 14。D，F は対角線 AG からはなれた側に書く。 */
  const boxFig = (w, d, h) => {
    const s = 4.4 / Math.max(w, h), Wd = Math.max(2.4, w * s), Ht = Math.max(1.9, h * s), D = Math.min(2.8, Math.max(1.6, d * s * 0.45)), th = [20, 30, 40, 50, 60].reduce((b, t) => (Math.abs(Wd * Math.sin(t * Math.PI / 180) - Ht * Math.cos(t * Math.PI / 180)) > Math.abs(Wd * Math.sin(b * Math.PI / 180) - Ht * Math.cos(b * Math.PI / 180)) ? t : b), 40), dx = D * Math.cos(th * Math.PI / 180), dy = D * Math.sin(th * Math.PI / 180);
    const A = [0, 0], B = [Wd, 0], C = [Wd + dx, dy], Dd = [dx, dy], E = [0, Ht], F = [Wd, Ht], G = [Wd + dx, Ht + dy], H = [dx, Ht + dy];
    const o = [], ex = [], dsh = { w: 1.2, dash: true };
    [[A, B], [B, F], [F, E], [E, A], [E, H], [H, G], [G, F], [B, C], [C, G]].forEach(([p, q]) => o.push(DK.seg(p, q, { w: 1.7 })));
    [[A, Dd], [Dd, C], [Dd, H]].forEach(([p, q]) => o.push(DK.seg(p, q, dsh)));
    o.push(DK.seg(A, G, { w: 2.4 }));
    const T = (c, s2, sz, hw) => { o.push(DK.txt(c, s2, { sz })); ex.push([c[0] - hw, c[1] - 0.32], [c[0] + hw, c[1] + 0.32]); };
    /* D，F：AG に垂直な向きで，AG から遠ざかる側 */
    const gx = G[0], gy = G[1], gl = Math.hypot(gx, gy), nx = -gy / gl, ny = gx / gl;
    const away = (p) => { const sg = gx * p[1] - gy * p[0] >= 0 ? 1 : -1; return [p[0] + sg * nx * 0.55, p[1] + sg * ny * 0.55]; };
    T([A[0] - 0.3, A[1] - 0.32], 'A', 15, 0.2); T([B[0] - 0.05, B[1] - 0.4], 'B', 15, 0.2); T([C[0] + 0.32, C[1] - 0.12], 'C', 15, 0.2); T(away(Dd), 'D', 15, 0.2);
    T([E[0] - 0.3, E[1] + 0.18], 'E', 15, 0.2); T(away(F), 'F', 15, 0.2); T([G[0] + 0.3, G[1] + 0.2], 'G', 15, 0.2); T([H[0] - 0.05, H[1] + 0.42], 'H', 15, 0.2);
    const tw = (t) => (t.length * 9) / 2 / 26;
    T([Wd / 2, -0.62], `${w} cm`, 14, tw(`${w} cm`));
    T([-0.72 - tw(`${h} cm`), Ht / 2], `${h} cm`, 14, tw(`${h} cm`));
    /* 奥行：BC の右下がわ */
    { const t = `${d} cm`, nn = Math.hypot(dx, dy), ux = dy / nn, uy = -dx / nn, hw = tw(t), k = 0.45 + Math.abs(ux) * hw + Math.abs(uy) * 0.32; T([Wd + dx / 2 + ux * k, dy / 2 + uy * k], t, 14, hw); }
    return exFit(o, ex, 0.4, 185);
  };

  /* ============ 問題づくり ============ */
  /* 練習は答えの欄のほかに書く場所（sp mm）をとる。穴うめは枠に直接書くので 0 */
  const SP_P = 10, SP_F = 0;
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
    return { f1: () => tail(mk(true)(), 2), p1: () => tail(mk(false)(), 12), p2: () => tail(mk(false)(), 12) };
  };

  /* ---- 2：斜辺（√の形） ---- */
  MK.hyp2 = (r, part) => {
    const ps = half(HS1, part), pr = half(HR1, part), used = new Set();
    const why = '【考え方】$x$ は斜辺。$x^2=a^2+b^2$ を計算して，$x=\\sqrt{\\ }$ の形で答える。√ の中に平方数があれば外に出す。';
    const mk = (fill, pool) => () => {
      const t = draw(r, pool, used), [a, b] = t, L = r.pick([[a, b], [b, a]]), n = a * a + b * b;
      chkRoot(n, Math.hypot(a, b), 'hyp');
      const e = `${why}\n$x^2=${L[0]}^2+${L[1]}^2=${L[0] * L[0]}+${L[1] * L[1]}=${n}$\n${xLine(n)}`;
      const rf = rootFill(n);
      return { q: !fill ? '$x$ の値を求めなさい。' : `$x^2=${L[0]}^2+${L[1]}^2=\\ana$\n${rf.t}`, a: fill ? seq(n, ...rf.a) : xAns(n), e, fig: triFig(r, L, [`${L[0]} cm`, `${L[1]} cm`, '𝑥 cm']), k: `h2,${a},${b}` };
    };
    return { f2: () => tail(mk(true, pr)(), 2), p1: () => tail(mk(false, ps)(), 12), p2: () => tail(mk(false, pr)(), 12) };
  };

  /* ---- 3：ほかの辺（整数 / √） ---- */
  MK.leg = (r, part) => {
    const pi = half(TRI, part), pr = half(LS1.concat(LR1), part), used = new Set();
    const why = '【考え方】斜辺は $c$ cm（直角の向かい側の辺）。$x^2+(\\text{ほかの辺})^2=(\\text{斜辺})^2$ から，$x^2=(\\text{斜辺})^2-(\\text{ほかの辺})^2$。';
    const shape = (c, g, n, fill) => {
      const hor = r.pick([true, false]), L = hor ? [Math.sqrt(n), g] : [g, Math.sqrt(n)], lb = hor ? ['𝑥 cm', `${g} cm`, `${c} cm`] : [`${g} cm`, '𝑥 cm', `${c} cm`];
      const e = `${why}\n$x^2+${g}^2=${c}^2$ より $x^2=${c}^2-${g}^2=${c * c}-${g * g}=${n}$\n${xLine(n)}`;
      const rf = rootFill(n);
      return { q: fill ? `$x^2+${g}^2=${c}^2$\n$x^2=${c}^2-${g}^2=\\ana$\n${rf.t}` : '$x$ の値を求めなさい。', a: fill ? seq(n, ...rf.a) : xAns(n), e, fig: triFig(r, L, lb), k: `l,${c},${g}` };
    };
    const ints = (fill) => () => { const [a, b, c] = draw(r, pi, used), sw = r.pick([0, 1]), g = sw ? a : b, x = sw ? b : a; chkEq(g * g + x * x, c * c, 'triple'); return shape(c, g, x * x, fill); };
    const roots = () => { const [c, g] = draw(r, pr, used), n = c * c - g * g; chkRoot(n, Math.sqrt(c * c - g * g), 'leg'); return shape(c, g, n, false); };
    return { f1: () => tail(ints(true)(), 3), p1: () => tail(ints(false)(), 12), p2: () => tail(roots(), 12) };
  };

  /* ---- 4：直角三角形かどうか ---- */
  MK.judge = (r, part) => {
    const yes = half(JY, part), no = half(JN, part), uy = new Set(), un = new Set();
    const why = '【考え方】いちばん長い辺を $c$，ほかの 2 辺を $a$，$b$ とする。$a^2+b^2=c^2$ が成り立てば，直角三角形。';
    const ev = (t, ok) => { const [a, b, c] = t; chkOk((a * a + b * b === c * c) === ok, 'judge');
      return `${why}\n$${a}^2+${b}^2=${a * a}+${b * b}=${a * a + b * b}$，$${c}^2=${c * c}$\n${ok ? `$${a * a + b * b}=${c * c}$ で等しいから，直角三角形である。` : `$${a * a + b * b}$ と $${c * c}$ は等しくないから，直角三角形ではない。`}`; };
    const fill = (ok) => () => { const t = draw(r, ok ? yes : no, ok ? uy : un), [a, b, c] = t;
      return tail({ q: `3 辺が $${a}$ cm，$${b}$ cm，$${c}$ cm の三角形\n$${a}^2+${b}^2=\\ana$，$${c}^2=\\ana$\n直角三角形に（なる・ならない）\n$\\anaw$`, a: `順に $${a * a + b * b}$，$${c * c}$，${ok ? 'なる' : 'ならない'}`, e: ev(t, ok), k: `j,${a},${b},${c}` }, 3); };
    const prac = (ok) => () => { const t = draw(r, ok ? yes : no, ok ? uy : un), s = r.shuffle(t.slice());
      return Object.assign(tail({ q: `3 辺が $${s[0]}$ cm，$${s[1]}$ cm，$${s[2]}$ cm の三角形は，直角三角形ですか。`, a: ok ? '直角三角形である（なる・はい でもよい）' : '直角三角形ではない（ならない・いいえ でもよい）', e: ev(t, ok), k: `j,${t.join(',')}` }, 12), { sp: 14 }); };
    const first = r.pick([true, false]);
    return { f1: fill(true), f2: fill(false), p1: prac(first), p2: prac(!first) };
  };

  /* ---- 5：三角定規（45°，45°，90°） ---- */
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

  /* ---- 6：三角定規（30°，60°，90°） ---- */
  MK.set30 = (r, part) => {
    const pool = half(V30, part), used = new Set();
    const why = '【考え方】辺の比は（短い辺）：（斜辺）：（長い辺）＝ $1:2:\\sqrt{3}$。短い辺は $30°$ の向かい側。';
    /* B が 30° なら たての辺が短い。短い辺 sh，長い辺 sh√3 */
    const fig = (sh, lShort, lLong, lHyp) => { const b30 = r.pick([true, false]);
      const L = b30 ? [sh * Math.sqrt(3), sh] : [sh, sh * Math.sqrt(3)];
      const lb = b30 ? [lLong, lShort, lHyp] : [lShort, lLong, lHyp];
      return triFig(r, L, lb, b30 ? ['30°', '60°'] : ['60°', '30°']); };
    const hyp = (fill) => () => { const a = draw(r, pool, used);
      return { q: fill ? `$x=${a}\\times\\ana=\\ana$` : '$x$ の値を求めなさい。', a: fill ? seq(2, 2 * a) : `$x=${2 * a}$`,
        e: `${why}\n斜辺：短い辺 ＝ $2:1$ だから $x=${a}\\times 2=${2 * a}$`, fig: fig(a, `${a} cm`, '', '𝑥 cm'), k: `s30h,${a}` }; };
    const lng = (fill) => () => { const a = draw(r, pool, used);
      return { q: fill ? `$x=${a}\\times\\anaw=\\anaw$` : '$x$ の値を求めなさい。', a: fill ? seq('\\sqrt{3}', `${a}\\sqrt{3}`) : `$x=${a}\\sqrt{3}$`,
        e: `${why}\n長い辺：短い辺 ＝ $\\sqrt{3}:1$ だから $x=${a}\\times\\sqrt{3}=${a}\\sqrt{3}$`, fig: fig(a, `${a} cm`, '𝑥 cm', ''), k: `s30l,${a}` }; };
    const sht = () => { const a = draw(r, pool, used);
      return { q: '$x$ の値を求めなさい。', a: `$x=${a}$`, e: `${why}\n短い辺：斜辺 ＝ $1:2$。斜辺が $${2 * a}$ cm だから，短い辺は $x=${2 * a}\\div 2=${a}$`, fig: fig(a, '𝑥 cm', '', `${2 * a} cm`), k: `s30s,${a}` }; };
    const p1 = () => (r.pick([true, false]) ? lng(false)() : hyp(false)());
    return { f1: () => tail(hyp(true)(), 2), f2: () => tail(lng(true)(), 2), p1: () => tail(p1(), 12), p2: () => tail(sht(), 12) };
  };

  /* ---- 7：二等辺三角形の高さ ---- */
  MK.iso = (r, part) => {
    const pi = half(ISI, part), pr = half(ISR, part), used = new Set();
    const why = '【考え方】頂点から底辺にひいた垂線は，底辺を $2$ 等分する。底辺の半分と等辺を 2 辺とする直角三角形で，$x^2=(\\text{等辺})^2-(\\text{底辺の半分})^2$。';
    const mk = (fill, pool) => () => {
      const [b, c] = draw(r, pool, used), m = b / 2, n = c * c - m * m;
      chkOk(n > 0 && Number.isInteger(m), 'iso'); chkEq(m * m + n, c * c, 'iso'); chkRoot(n, Math.sqrt(c * c - m * m), 'iso');
      const e = `${why}\n底辺の半分は $${b}\\div 2=${m}$\n$x^2=${c}^2-${m}^2=${c * c}-${m * m}=${n}$\n${xLine(n)}`;
      const rf = rootFill(n);
      return { q: fill ? `底辺の半分 $${b}\\div 2=\\ana$\n$x^2=${c}^2-\\ana^2=\\ana$\n${rf.t}` : '高さ $x$ の値を求めなさい。', a: fill ? seq(m, m, n, ...rf.a) : xAns(n), e, fig: isoFig(b, Math.sqrt(n), `${c} cm`, `${b} cm`, '𝑥'), k: `i,${b},${c}` };
    };
    const sp6 = (it) => Object.assign(it, { sp: 3 });
    return { f1: () => tail(mk(true, pi)(), 3), p1: () => sp6(tail(mk(false, pi)(), 12)), p2: () => sp6(tail(mk(false, pr)(), 12)) };
  };

  /* ---- 8：座標平面上の 2 点間の距離 ---- */
  MK.coord = (r, part) => {
    const usedP = new Set();
    const why = '【考え方】2 点を斜辺の両はしとする直角三角形をつくる。横の辺は $x$ 座標の差，たての辺は $y$ 座標の差。';
    const pts = (a, b) => { const sx = r.pick([1, 2, 3]), sy = r.pick([1, 2, 3]), fx = r.pick([true, false]), fy = r.pick([true, false]);
      const P = [fx ? sx : sx + a, fy ? sy : sy + b], Q = [fx ? sx + a : sx, fy ? sy + b : sy];
      return [P, Q]; };
    const mk = (fill, ab) => () => { const [a, b] = ab(), [P, Q] = pts(a, b), n = a * a + b * b;
      chkRoot(n, Math.hypot(P[0] - Q[0], P[1] - Q[1]), 'coord');
      const hx = Math.max(P[0], Q[0]), lx = Math.min(P[0], Q[0]), hy = Math.max(P[1], Q[1]), ly = Math.min(P[1], Q[1]);
      const e = `${why}\n横：$${hx}-${lx}=${a}$，たて：$${hy}-${ly}=${b}$\n$AB^2=${a}^2+${b}^2=${a * a}+${b * b}=${n}$\n${xLine(n, 'AB')}`;
      const q = fill ? '$AB^2=(\\text{横})^2+(\\text{たて})^2$\n$=\\ana^2+\\ana^2=\\ana$\n$AB=\\anaw$' : 'AB の長さを求めなさい。';
      return { q, a: fill ? seq(a, b, n, rt(n)) : `$AB=${rt(n)}$`, e, fig: coordFig(P, Q), k: `c,${a},${b},${P},${Q}` }; };
    const iA = () => draw(r, [[3, 4], [6, 8], [9, 12]], usedP);
    const sq = () => draw(r, half(CS, part), usedP);
    const sp7 = (it) => Object.assign(it, { sp: 3 });
    return { f2: () => tail(mk(true, sq)(), 4), p1: () => sp7(tail(mk(false, iA)(), 14)), p2: () => sp7(tail(mk(false, sq)(), 14)) };
  };

  /* ---- 9：直方体の対角線 ---- */
  MK.box = (r, part) => {
    const pi = half(BI, part), ps = half(BS, part), used = new Set();
    const why = '【考え方】直方体の対角線の 2 乗は，たて・よこ・高さの $2$ 乗の和。';
    const mk = (fill, pool) => () => { const t = draw(r, pool, used), s = r.shuffle(t.slice()), n = s[0] * s[0] + s[1] * s[1] + s[2] * s[2];
      chkRoot(n, Math.sqrt(s[0] * s[0] + s[1] * s[1] + s[2] * s[2]), 'box');
      const e = `${why}\n$AG^2=${s[0]}^2+${s[1]}^2+${s[2]}^2=${s[0] * s[0]}+${s[1] * s[1]}+${s[2] * s[2]}=${n}$\n$AG>0$ だから $AG=${isSq(n) ? Math.sqrt(n) : sqSimp(n)[0] === 1 ? `\\sqrt{${n}}` : `\\sqrt{${n}}=${rt(n)}`}$`;
      return { q: fill ? `$AG^2=${s[0]}^2+${s[1]}^2+${s[2]}^2=\\ana$\n$AG=\\anaw$` : 'AG の長さを求めなさい。', a: fill ? seq(n, rt(n)) : `$AG=${rt(n)}$`, e, fig: boxFig(s[0], s[1], s[2]), k: `b,${t.join(',')}` }; };
    return { f1: () => tail(mk(true, pi)(), 2), p1: () => tail(mk(false, pi)(), 12), p2: () => tail(mk(false, ps)(), 12) };
  };

  /* ---- 10：円すいの高さ ---- */
  MK.cone = (r, part) => {
    const pi = half(CI, part), pr = half(CR, part), used = new Set();
    const why = '【考え方】円すいの高さ・底面の半径・母線は直角三角形をつくる（母線が斜辺）。$x^2+(\\text{半径})^2=(\\text{母線})^2$。';
    const mk = (fill, pool) => () => {
      const [rr, l] = draw(r, pool, used), n = l * l - rr * rr;
      chkOk(n > 0, 'cone'); chkRoot(n, Math.sqrt(l * l - rr * rr), 'cone');
      const e = `${why}\n$x^2+${rr}^2=${l}^2$ より $x^2=${l}^2-${rr}^2=${l * l}-${rr * rr}=${n}$\n${xLine(n)}`;
      const rf = rootFill(n);
      return { q: fill ? `$x^2=${l}^2-${rr}^2=\\ana$\n${rf.t}` : '高さ $x$ の値を求めなさい。', a: fill ? seq(n, ...rf.a) : xAns(n), e, fig: { t: 'cone', p: { r: rr, h: Math.sqrt(n), rl: `${rr} cm`, hl: '𝑥 cm', ll: `${l} cm` }, sc: 0.75 }, k: `k,${rr},${l}` };
    };
    return { f1: () => tail(mk(true, pi)(), 2), p1: () => tail(mk(false, pi)(), 12), p2: () => tail(mk(false, pr)(), 12) };
  };

  /* ============ ステップ（大問） ============ */
  /* 図つきの問題は 1 問が大きいので，1 ステップは 3 問（穴うめ 1 ＋ 練習 2）を 3 列に並べて，1 ページに 2 ステップ入れる。
     √ の形のステップは，穴うめを「√ を簡単にする（むずかしいほうの）場合」にする。 */
  const uniq = (makers) => { const out = []; makers.forEach((m) => out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k)))); return out; };
  const step = (id, name, kw, h, mkf, ord, grid) => T({ id: `kiso3_sanhei_${id}`, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kw,
    gen(r) { const m = mkf(r, -1); return { instr: h, grid: grid || 3, items: uniq((ord || ['f1', 'p1', 'p2']).map((k) => m[k])) }; } });

  step('hyp1', '直角三角形の斜辺を求める（答えが整数）', '斜辺 三平方の定理 直角三角形',
    head('次の図で，直角三角形の斜辺 $x$ の長さを求めましょう。', '斜辺（直角の向かい側の辺）の $2$ 乗は，ほかの $2$ 辺の $2$ 乗の和になる。\n$x^2=a^2+b^2$ を計算して，$2$ 乗して $x^2$ になる正の数を $x$ とする。',
      '直角をはさむ辺が $3$ cm，$4$ cm のとき　$x^2=3^2+4^2=9+16=25$　$x>0$ だから $x=5$ cm'), MK.hyp1);
  step('hyp2', '直角三角形の斜辺を求める（答えが √ の形）', '斜辺 平方根 √ 簡単にする',
    head('次の図で，直角三角形の斜辺 $x$ の長さを求めましょう。答えは √ を使って表します。', '$x^2$ が $4$，$9$，$16$ … のような数（平方数）にならないときは，$x^2=5$ なら $x=\\sqrt{5}$ と答える。\n√ の中に平方数があれば，$\\sqrt{8}=2\\sqrt{2}$ のように外に出して簡単にする。',
      '$1$ cm，$2$ cm のとき　$x^2=1^2+2^2=5$，$x=\\sqrt{5}$ cm\n$2$ cm，$2$ cm のとき　$x^2=2^2+2^2=8$，$x=\\sqrt{8}=2\\sqrt{2}$ cm'), MK.hyp2, ['f2', 'p1', 'p2']);
  step('leg', '直角三角形のほかの辺を求める', 'ほかの辺 斜辺 平方根 √ 簡単にする',
    head('次の図で，$x$ の値を求めましょう。斜辺がどの辺かを先に見つけます。', '斜辺 $c$ がわかっているときは，$x^2+(\\text{ほかの辺})^2=c^2$ から $x^2=c^2-(\\text{ほかの辺})^2$。\n$x^2$ が $4$，$9$，$16$ … のような数（平方数）にならないときは，$x^2=5$ なら $x=\\sqrt{5}$ と答える。',
      '斜辺 $5$ cm，ほかの辺 $3$ cm のとき　$x^2=5^2-3^2=25-9=16$　$x>0$ だから $x=4$ cm\n斜辺 $5$ cm，ほかの辺 $2$ cm のとき　$x^2=5^2-2^2=21$，$x=\\sqrt{21}$ cm'), MK.leg);
  step('judge', '直角三角形になるかどうか', '三平方の定理の逆 直角三角形 判定',
    head('3 辺の長さから，直角三角形になるかどうかを調べましょう。', 'いちばん長い辺を $c$，ほかの 2 辺を $a$，$b$ とする。\n$a^2+b^2=c^2$ が成り立てば直角三角形。成り立たなければ直角三角形ではない。',
      '$5$ cm，$12$ cm，$13$ cm　→　$5^2+12^2=25+144=169$，$13^2=169$ で等しい　→　直角三角形になる\n$4$ cm，$5$ cm，$6$ cm　→　$4^2+5^2=41$，$6^2=36$ で等しくない　→　ならない'), MK.judge, ['f1', 'f2', 'p1', 'p2'], 2);
  step('set45', '三角定規の形（45°，45°，90°）', '三角定規 直角二等辺三角形 1:1:√2 45°',
    head('直角二等辺三角形の辺の長さを，辺の比を使って求めましょう。', '$45°$，$45°$，$90°$ の直角三角形の 3 辺の比は，（直角をはさむ辺）：（直角をはさむ辺）：（斜辺）＝ $1:1:\\sqrt{2}$。',
      '直角をはさむ辺が $5$ cm　$x:5=\\sqrt{2}:1$　$x=5\\sqrt{2}$ cm\n斜辺が $9\\sqrt{2}$ cm　$x:9\\sqrt{2}=1:\\sqrt{2}$　$x=9$ cm'), MK.set45);
  step('set30', '三角定規の形（30°，60°，90°）', '三角定規 1:2:√3 30° 60°',
    head('$30°$，$60°$，$90°$ の直角三角形の辺の長さを，辺の比を使って求めましょう。', '3 辺の比は，（短い辺）：（斜辺）：（長い辺）＝ $1:2:\\sqrt{3}$。短い辺は $30°$ の向かい側の辺。',
      '短い辺が $6$ cm　斜辺 $6\\times 2=12$ cm，長い辺 $6\\sqrt{3}$ cm\n斜辺が $14$ cm　短い辺 $14\\div 2=7$ cm'), MK.set30);
  step('iso', '二等辺三角形の高さ', '二等辺三角形 高さ 底辺 垂線 直角三角形',
    head('次の二等辺三角形の高さ $x$ の長さを求めましょう。同じ印の辺は長さが等しい辺です。', '頂点から底辺にひいた垂線（高さ）は，底辺を $2$ 等分する。\n底辺の半分と等辺を 2 辺とする直角三角形で，$x^2=(\\text{等辺})^2-(\\text{底辺の半分})^2$。',
      '底辺 $8$ cm，等辺 $5$ cm のとき　底辺の半分は $4$ cm　$x^2=5^2-4^2=25-16=9$　$x=3$ cm\n底辺 $4$ cm，等辺 $6$ cm のとき　半分は $2$ cm　$x^2=6^2-2^2=32$，$x=\\sqrt{32}=4\\sqrt{2}$ cm'), MK.iso);
  step('coord', '座標平面上の 2 点間の距離', '座標 2点間の距離 格子 直角三角形',
    head('図の 2 点 A，B の間の距離 AB を求めましょう。2 点を斜辺の両はしとする直角三角形をつくります。', '横の辺は $x$ 座標の差，たての辺は $y$ 座標の差。\n三平方の定理で $AB^2=(\\text{横})^2+(\\text{たて})^2$。',
      '$A(1,\\ 1)$ と $B(3,\\ 4)$ のとき　横 $3-1=2$，たて $4-1=3$　$AB^2=2^2+3^2=13$，$AB=\\sqrt{13}$'), MK.coord, ['f2', 'p1', 'p2']);
  step('box', '直方体の対角線の長さ', '直方体 対角線 空間 三平方の定理',
    head('次の直方体の対角線 AG の長さを求めましょう。', '直方体の対角線の $2$ 乗は，たて・よこ・高さの $2$ 乗の和。\n$AG^2=a^2+b^2+c^2$',
      'たて $2$ cm，よこ $3$ cm，高さ $6$ cm のとき　$AG^2=2^2+3^2+6^2=4+9+36=49$　$AG=7$ cm'), MK.box);
  step('cone', '円すいの高さ', '円すい 高さ 母線 半径 空間 三平方の定理',
    head('次の円すいの高さ $x$ の長さを求めましょう。母線と半径と高さで直角三角形ができます。', '母線は斜辺にあたる。$x^2+(\\text{半径})^2=(\\text{母線})^2$ から $x^2=(\\text{母線})^2-(\\text{半径})^2$。\n$x^2$ が $4$，$9$，$16$ … のような数（平方数）にならないときは，$x^2=5$ なら $x=\\sqrt{5}$ と答える。',
      '半径 $4$ cm，母線 $5$ cm のとき　$x^2=5^2-4^2=9$　$x=3$ cm\n半径 $2$ cm，母線 $3$ cm のとき　$x^2=3^2-2^2=5$，$x=\\sqrt{5}$ cm'), MK.cone);
})();
