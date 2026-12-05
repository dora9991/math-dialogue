/* ================================================================
   x_kiso2_k2ichiji.js — 基礎がため 中2：一次関数（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は，しあげ（kiso2_ichiji_shiage1〜5）でも同じものを使う。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'ichiji';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 一次関数 ';
  const abs = Math.abs;

  /* 係数 a と x：cx(2) → 2x，cx(1) → x，cx(-1) → -x */
  const cx = (a) => (a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`);
  /* 一次式 ax+b（b が 0 なら ax だけ） */
  const lin = (a, b) => cx(a) + (b > 0 ? `+${b}` : b < 0 ? `${b}` : '');
  /* 負の数はかっこをつける */
  const pr = (v) => (v < 0 ? `(${v})` : `${v}`);
  /* 同じ問題（q と図が同じ）が出ないように，作り方の関数のリストから 1 問ずつ作る */
  const key = (it) => it.q + JSON.stringify(it.fig || '');
  const uniq = (makers) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => key(o) === key(it)))); });
    return out;
  };
  const tbl = (xs, ys) => ({ t: 'table', p: { rows: [['$x$'].concat(xs.map((v) => `$${v}$`)), ['$y$'].concat(ys.map((v) => `$${v}$`))] } });

  /* ---- 座標平面（自作）：O は左下，目もりの数字は 0 以外のすべて，直線は y=ax+b（枠の中だけ）----
     範囲 −R〜R，1 目もり u px。lines:[{a,b}]，pts:[{x,y}]（点だけ）。数字・O は線や点にかからない側を選ぶ。置けないときは ok:false。 */
  const clip = (a, b, R) => {
    const x1 = (-R - b) / a, x2 = (R - b) / a;
    const xl = Math.max(-R, Math.min(x1, x2)), xh = Math.min(R, Math.max(x1, x2));
    return [[xl, a * xl + b], [xh, a * xh + b]];
  };
  const bx = (cx0, cy0, hw, hh) => [cx0 - hw, cy0 - hh, cx0 + hw, cy0 + hh];
  const ovl = (p, q) => p[0] < q[2] + 0.05 && p[2] > q[0] - 0.05 && p[1] < q[3] + 0.05 && p[3] > q[1] - 0.05;
  const hitSeg = (b, s) => { for (let i = 0; i <= 120; i++) { const t = i / 120, x = s[0][0] + (s[1][0] - s[0][0]) * t, y = s[0][1] + (s[1][1] - s[0][1]) * t; if (x > b[0] - 0.05 && x < b[2] + 0.05 && y > b[1] - 0.05 && y < b[3] + 0.05) return true; } return false; };
  const plane = (R, u, o) => {
    const C = (x, y) => [x + R, y + R];
    const lines = o.lines || [], pts = o.pts || [];
    const segs = lines.map((L) => clip(L.a, L.b, R));
    const fixed = [bx(R + 1.3, -0.55, 0.4, 0.4), bx(0.55, R + 1.15, 0.4, 0.4)];
    pts.forEach((p) => fixed.push(bx(p.x, p.y, 0.36, 0.36)));
    const placed = [];
    const free = (b) => !segs.some((s) => hitSeg(b, s)) && !fixed.some((f) => ovl(b, f)) && !placed.some((q) => ovl(b, q));
    const place = (cands, hw, hh) => { for (const [cx0, cy0] of cands) { const b = bx(cx0, cy0, hw, hh); if (free(b)) { placed.push(b); return [cx0, cy0]; } } return null; };
    let ok = true;
    const why = [];
    const objs = [];
    segs.forEach((e) => objs.push(DK.seg(C(e[0][0], e[0][1]), C(e[1][0], e[1][1]), { w: 1.9, k: 'q' })));
    objs.push(DK.seg(C(-R - 0.4, 0), C(R + 0.8, 0), { w: 1.5, arrow: 'end' }), DK.seg(C(0, -R - 0.4), C(0, R + 0.8), { w: 1.5, arrow: 'end' }));
    objs.push(DK.txt(C(R + 1.3, -0.55), '𝑥', { sz: 15 }), DK.txt(C(0.55, R + 1.15), '𝑦', { sz: 15 }));
    for (let k = -R; k <= R; k++) {
      if (k === 0) continue;
      const s = (k < 0 ? '−' : '') + abs(k), hw = (6 * String(abs(k)).length + (k < 0 ? 7 : 0)) / u / 2 + 0.03;
      const px = place([[k, -0.72], [k, 0.72]], hw, 0.28), py = place([[-(0.42 + hw), k], [0.42 + hw, k]], hw, 0.28);
      if (!px || !py) { ok = false; why.push((px ? '' : 'x') + (py ? '' : 'y') + k + JSON.stringify([[-(0.42 + hw), k], [0.42 + hw, k]].map(([qx, qy]) => { const b = bx(qx, qy, hw, 0.28); return [segs.some((s) => hitSeg(b, s)), fixed.findIndex((f) => ovl(b, f)), placed.findIndex((q) => ovl(b, q))]; }))); }
      if (px) objs.push(DK.txt(C(px[0], px[1]), s, { sz: 12 }));
      if (py) objs.push(DK.txt(C(py[0], py[1]), s, { sz: 12 }));
    }
    pts.forEach((p) => objs.push(DK.pt(C(p.x, p.y), '', 'auto', { dot: true, k: 'q' })));
    return { ok, why, fig: DK.fig(2 * R, 2 * R, u, objs, { grid: true }) };
  };

  const MK = {};

  /* ---------------- ステップ1：一次関数の式をつくる ---------------- */
  MK.word = (r) => {
    const WT = [
      { gen: () => ({ a: r.int(2, 5), b: r.int(3, 9) }),
        q: (a, b) => `水が $${b}$ L 入っている水そうに，毎分 $${a}$ L ずつ水を入れる。$x$ 分後の水の量を $y$ L とする。`,
        f: (a, b) => `最初の水の量は $${b}$ L。$1$ 分ごとにふえる水の量は $${a}$ L`, t: (a) => `$x$ 分でふえる水の量は $${a}\\times x=${a}x$（L）` },
      { gen: () => ({ a: r.pick([20, 30, 40, 50, 60, 80]), b: r.pick([100, 200, 300, 400, 500]) }),
        q: (a, b) => `$${b}$ 円入っている貯金箱に，毎週 $${a}$ 円ずつ入れていく。$x$ 週間後の貯金箱の金額を $y$ 円とする。`,
        f: (a, b) => `最初の金額は $${b}$ 円。$1$ 週間ごとにふえる金額は $${a}$ 円`, t: (a) => `$x$ 週間でふえる金額は $${a}\\times x=${a}x$（円）` },
      { gen: () => ({ a: r.pick([50, 60, 70, 80, 90]), b: r.pick([300, 400, 500, 600, 700]) }),
        q: (a, b) => `基本料金が $${b}$ 円で，$1$ km 走るごとに $${a}$ 円ずつ加わるタクシーに，$x$ km 乗ったときの料金を $y$ 円とする。`,
        f: (a, b) => `最初の料金（基本料金）は $${b}$ 円。$1$ km ごとにふえる料金は $${a}$ 円`, t: (a) => `$x$ km でふえる料金は $${a}\\times x=${a}x$（円）` },
      { gen: () => ({ a: r.int(2, 5), b: r.int(8, 20) }),
        q: (a, b) => `おもりをつるさないとき $${b}$ cm のばねに，おもりを $1$ g つるすごとに $${a}$ cm ずつのびる。$x$ g のおもりをつるしたときのばねの長さを $y$ cm とする。`,
        f: (a, b) => `最初のばねの長さは $${b}$ cm。$1$ g ごとにのびる長さは $${a}$ cm`, t: (a) => `$x$ g でのびる長さは $${a}\\times x=${a}x$（cm）` },
      { gen: () => ({ a: r.int(3, 9), b: r.int(8, 20) }),
        q: (a, b) => `いま高さが $${b}$ cm のひまわりが，$1$ 週間に $${a}$ cm ずつ育つ。$x$ 週間後のひまわりの高さを $y$ cm とする。`,
        f: (a, b) => `最初の高さは $${b}$ cm。$1$ 週間ごとにふえる高さは $${a}$ cm`, t: (a) => `$x$ 週間でふえる高さは $${a}\\times x=${a}x$（cm）` },
    ];
    const draw = (i) => tryUntil(WT[i].gen, (v) => !(i === 0 && v.a === 3 && v.b === 4));
    const why = (i, a, b) => `【考え方】$y=ax+b$ の形。$b$ は最初の量，$a$ は $1$ あたりにふえる量。\n${WT[i].f(a, b)}\n${WT[i].t(a)}\nよって $y=${a}x+${b}$`;
    const f = (i) => () => { const { a, b } = draw(i);
      return { q: `${WT[i].q(a, b)}\n$y=\\ana x+\\ana$`, a: seq(a, b), e: why(i, a, b), sp: 2, pts: 2 }; };
    const p = (i) => () => { const { a, b } = draw(i);
      return { q: `${WT[i].q(a, b)}\n$y$ を $x$ の式で表しなさい。`, a: `$y=${a}x+${b}$（$y=${b}+${a}x$ でもよい）`, e: why(i, a, b), sp: 5, pts: 2 }; };
    return { f, p, n: WT.length };
  };

  /* ---------------- ステップ2：x の値から y の値 ---------------- */
  MK.val = (r) => {
    const say = '【考え方】式の $x$ に数を入れて，$y$ の値を求める。かけ算を先に計算する。';
    const plus = (a, b, x) => `$y=${lin(a, b)}$ に $x=${x}$ を代入すると　$y=${a}\\times ${x}+${b}=${a * x}+${b}=${a * x + b}$`;
    const minus = (a, b, x) => `$y=${lin(a, -b)}$ に $x=${x}$ を代入すると　$y=${a}\\times ${x}-${b}=${a * x}-${b}=${a * x - b}$`;
    const dP = (aL, aH, xL, xH) => () => tryUntil(() => ({ a: r.int(aL, aH), b: r.int(1, 9), x: r.int(xL, xH) }), (v) => !(v.a === 2 && v.b === 3 && v.x === 4));
    const dM = (aL, aH, xL, xH) => () => tryUntil(() => { const a = r.int(aL, aH), x = r.int(xL, xH); return { a, x, b: r.int(1, a * x - 1) }; }, (v) => !(v.a === 2 && v.b === 1 && v.x === 3));
    const f = () => { const { a, b, x } = dP(2, 5, 1, 6)();
      return { q: `$y=${lin(a, b)}$ で，$x=${x}$ のとき　$y=${a}\\times\\ana+${b}=\\ana$`, a: seq(x, a * x + b), e: `${say}\n${plus(a, b, x)}`, sp: 2, pts: 2 }; };
    const pp = (d) => () => { const { a, b, x } = d();
      return { q: `$y=${lin(a, b)}$ で，$x=${x}$ のとき，$y$ の値を求めなさい。`, a: `$y=${a * x + b}$`, e: `${say}\n${plus(a, b, x)}`, sp: 5, pts: 2 }; };
    const pm = (d) => () => { const { a, b, x } = d();
      return { q: `$y=${lin(a, -b)}$ で，$x=${x}$ のとき，$y$ の値を求めなさい。`, a: `$y=${a * x - b}$`, e: `${say}\n${minus(a, b, x)}`, sp: 5, pts: 2 }; };
    return { f, p: [pp(dP(2, 5, 2, 7)), pp(dP(3, 6, 3, 8)), pm(dM(2, 5, 2, 7)), pm(dM(3, 7, 3, 8))] };
  };

  /* ---------------- ステップ3：y の値から x の値 ---------------- */
  MK.inv = (r) => {
    const say = '【考え方】$y$ の値を式に入れて，$x$ についての方程式として解く。';
    const d = (aL, aH, xL, xH) => () => tryUntil(() => { const a = r.int(aL, aH), x = r.int(xL, xH), b = r.int(1, 9); return { a, x, b, y: a * x + b }; }, (v) => !(v.a === 2 && v.b === 3 && v.y === 11));
    const body = (v) => `$${v.y}=${lin(v.a, v.b)}$ より $${v.a}x=${v.y}-${v.b}=${v.a * v.x}$\n$x=${v.a * v.x}\\div ${v.a}=${v.x}$`;
    const f = () => { const v = d(2, 5, 2, 7)(); chkEq(v.a * v.x + v.b, v.y, 'y=ax+b');
      return { q: `$y=${lin(v.a, v.b)}$ で，$y=${v.y}$ のとき\n$${v.y}=${lin(v.a, v.b)}$ より　$${v.a}x=${v.y}-\\ana=\\ana$\n$x=\\ana\\div ${v.a}=\\ana$`, a: seq(v.b, v.a * v.x, v.a * v.x, v.x), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (dd) => () => { const v = dd();
      return { q: `$y=${lin(v.a, v.b)}$ で，$y=${v.y}$ のとき，$x$ の値を求めなさい。`, a: `$x=${v.x}$`, e: `${say}\n${body(v)}`, sp: 6, pts: 2 }; };
    return { f, p: [p(d(2, 4, 2, 6)), p(d(2, 5, 3, 7)), p(d(3, 6, 2, 8)), p(d(4, 9, 3, 9))] };
  };

  /* ---------------- ステップ4：表から変化の割合 ---------------- */
  MK.rate = (r) => {
    const say = '【考え方】変化の割合 ＝ $y$ の増加量 ÷ $x$ の増加量。表の 2 つの値から，増加量をそれぞれ求める。';
    const d = (neg) => () => tryUntil(() => {
      const a = (neg ? -1 : 1) * r.int(2, 5), dx = r.int(2, 3), p = r.int(1, 4);
      const yl = r.int(1, 6), y1 = neg ? yl - a * dx : yl, y2 = neg ? yl : yl + a * dx;
      return { a, dx, p, q: p + dx, y1, y2 };
    }, (v) => !(v.p === 1 && v.dx === 2 && (v.y1 === 2 || v.y1 === 7)));
    const body = (v) => `$x$ の増加量は $${v.q}-${v.p}=${v.dx}$\n$y$ の増加量は $${v.y2}-${v.y1}=${v.y2 - v.y1}$\n変化の割合は $${v.y2 - v.y1}\\div ${v.dx}=${v.a}$`;
    const f = () => { const v = d(false)(); chkEq((v.y2 - v.y1) / v.dx, v.a, '変化の割合');
      return { q: `表で，$x$ が $${v.p}$ から $${v.q}$ まで増えるとき\n$x$ の増加量　$${v.q}-${v.p}=\\ana$\n$y$ の増加量　$${v.y2}-${v.y1}=\\ana$\n変化の割合　$\\ana\\div\\ana=\\ana$`,
        a: seq(v.dx, v.y2 - v.y1, v.y2 - v.y1, v.dx, v.a), fig: tbl([v.p, v.q], [v.y1, v.y2]), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (neg) => () => { const v = d(neg)();
      return { q: `表で，$x$ が $${v.p}$ から $${v.q}$ まで増えるとき，変化の割合を求めなさい。`, a: `$${v.a}$`, fig: tbl([v.p, v.q], [v.y1, v.y2]), e: `${say}\n${body(v)}`, sp: 5, pts: 2 }; };
    return { f, p: [p(false), p(false), p(true), p(true)] };
  };

  /* ---------------- ステップ5：変化の割合は x の係数，y の増加量 ---------------- */
  MK.coef = (r) => {
    const say = '【考え方】一次関数の変化の割合は，$x$ の係数 $a$ に等しい。$y$ の増加量 ＝ 変化の割合 × $x$ の増加量。';
    const d = (neg) => () => tryUntil(() => ({ a: (neg ? -1 : 1) * r.int(2, 5), b: neg ? r.pick([-6, -4, -3, -2, 1, 2, 3, 5, 7]) : r.int(1, 9), d: r.int(2, 5) }),
      (v) => !(v.a === 2 && v.b === 5 && v.d === 3) && !(v.a === -3 && v.b === 1 && v.d === 2));
    const body = (v) => `変化の割合は $x$ の係数の $${v.a}$\n$y$ の増加量は $${pr(v.a)}\\times ${v.d}=${v.a * v.d}$`;
    const f = () => { const v = d(false)();
      return { q: `$y=${lin(v.a, v.b)}$ で，$x$ の増加量が $${v.d}$ のとき\n変化の割合は $\\ana$，$y$ の増加量は $\\ana\\times ${v.d}=\\ana$`, a: seq(v.a, v.a, v.a * v.d), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (neg) => () => { const v = d(neg)();
      return { q: `$y=${lin(v.a, v.b)}$ で，$x$ の増加量が $${v.d}$ のとき，変化の割合と $y$ の増加量を求めなさい。`, a: `変化の割合 $${v.a}$，$y$ の増加量 $${v.a * v.d}$`, e: `${say}\n${body(v)}`, sp: 5, pts: 2 }; };
    return { f, p: [p(false), p(false), p(true), p(true)] };
  };

  /* ---------------- ステップ6：式から傾きと切片 ---------------- */
  MK.sl = (r) => {
    const say = '【考え方】$y=ax+b$ の $x$ の係数 $a$ が傾き，定数項 $b$ が切片。';
    const d = (sa, sb) => () => tryUntil(() => ({ a: sa * r.int(2, 5), b: sb * r.int(1, 9) }), (v) => !(v.a === 2 && v.b === 3) && !(v.a === -4 && v.b === -1));
    const body = (v) => `$y=${lin(v.a, v.b)}$ の傾きは $${v.a}$，切片は $${v.b}$` + (v.b < 0 ? `（$y=${cx(v.a)}+(${v.b})$ と考える）` : '') + (v.a > 0 ? '\n傾きが正の数だから，右上がり' : '\n傾きが負の数だから，右下がり');
    const f = (sa, sb) => () => { const v = d(sa, sb)();
      return { q: `$y=${lin(v.a, v.b)}$ の傾きは $\\ana$，切片は $\\ana$`, a: seq(v.a, v.b), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (sa, sb) => () => { const v = d(sa, sb)();
      return { q: `$y=${lin(v.a, v.b)}$ の傾きと切片を答えなさい。また，グラフは右上がりか右下がりか答えなさい。`, a: `傾き $${v.a}$，切片 $${v.b}$，${v.a > 0 ? '右上がり' : '右下がり'}`, e: `${say}\n${body(v)}`, sp: 5, pts: 2 }; };
    return { f1: f(1, 1), f2: f(-1, -1), p: [p(1, -1), p(-1, 1), p(-1, -1), p(1, 1)] };
  };

  /* ---------------- ステップ7：グラフから式 ---------------- */
  MK.gread = (r) => {
    const say = '【考え方】$y$ 軸と交わる点の $y$ 座標が切片 $b$。$x$ が $1$ 増えるときの $y$ の増加量が傾き $a$。';
    const pl = (v) => plane(5, 17, { lines: [{ a: v.a, b: v.b }], pts: [{ x: 0, y: v.b }, { x: 1, y: v.b + v.a }] });
    const d = (sa, sb) => () => tryUntil(() => ({ a: sa * r.int(2, 3), b: sb * r.int(1, 3) }),
      (v) => abs(v.a + v.b) <= 4 && !(v.a === 3 && v.b === 2) && !(v.a === -2 && v.b === -1) && pl(v).ok);
    const mk = (v) => pl(v).fig;
    if (true) throw new Error(JSON.stringify([[2, 1], [-3, 2], [3, -1], [-2, -2], [2, 3], [-2, 1]].map(([a, b]) => pl({ a, b }).why)));
    const body = (v) => `直線は点 $(0,\\ ${v.b})$ と点 $(1,\\ ${v.a + v.b})$ を通る。切片は $${v.b}$\n$x$ が $0$ から $1$ に増えると，$y$ は $${v.b}$ から $${v.a + v.b}$ に変わる。\n$y$ の増加量は $${v.a + v.b}-${pr(v.b)}=${v.a}$ だから，傾きは $${v.a}$\nよって $y=${lin(v.a, v.b)}$`;
    const f = (sa) => () => { const v = d(sa, 1)();
      return { q: `$y$ 軸と交わる点は $(0,\\ \\ana)$ だから，切片は $\\ana$\n$x$ が $1$ 増えるとき，$y$ の増加量は $\\ana$ だから，傾きは $\\ana$\n$y=\\ana x+\\ana$`, a: seq(v.b, v.b, v.a, v.a, v.a, v.b), fig: mk(v), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (sa, sb) => () => { const v = d(sa, sb)();
      return { q: '図の直線の式を求めなさい。', a: `$y=${lin(v.a, v.b)}$`, fig: mk(v), e: `${say}\n${body(v)}`, sp: 3, pts: 3 }; };
    return { f1: f(1), f2: f(-1), p: [p(1, -1), p(-1, -1), p(1, 1), p(-1, 1)] };
  };

  /* ---------------- ステップ8：傾きと 1 点から式 ---------------- */
  MK.pt1 = (r) => {
    const say = '【考え方】$y=ax+b$ に，傾き $a$ と，通る点の $x$，$y$ を代入して，$b$ を求める。';
    const d = (neg, bs) => () => tryUntil(() => {
      const a = (neg ? -1 : 1) * r.int(2, 5), p = r.int(1, 4), b = bs * r.int(1, neg ? 9 : 6);
      return { a, p, b, q: a * p + b };
    }, (v) => !(v.a === 3 && v.p === 2 && v.b === 5) && !(v.a === -2 && v.p === 1 && v.b === 7) && v.q >= -10);
    const body = (v) => `$y=${cx(v.a)}+b$ に $x=${v.p}$，$y=${v.q}$ を代入すると　$${v.q}=${pr(v.a)}\\times ${v.p}+b$\n$b=${v.q}-${pr(v.a * v.p)}=${v.b}$\nよって $y=${lin(v.a, v.b)}$`;
    const f = () => { const v = d(false, 1)(); chkEq(v.a * v.p + v.b, v.q, '通る点');
      return { q: `傾きが $${v.a}$ で，点 $(${v.p},\\ ${v.q})$ を通る直線\n$y=${cx(v.a)}+b$ に $x=${v.p}$，$y=${v.q}$ を代入して　$${v.q}=${v.a}\\times ${v.p}+b=\\ana+b$\n$b=${v.q}-\\ana=\\ana$，よって $y=${cx(v.a)}+\\ana$`, a: seq(v.a * v.p, v.a * v.p, v.b, v.b), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (neg, bs) => () => { const v = d(neg, bs)();
      return { q: `傾きが $${v.a}$ で，点 $(${v.p},\\ ${v.q})$ を通る直線の式を求めなさい。`, a: `$y=${lin(v.a, v.b)}$`, e: `${say}\n${body(v)}`, sp: 7, pts: 2 }; };
    return { f, p: [p(false, 1), p(false, 1), p(true, 1), p(false, -1)] };
  };

  /* ---------------- ステップ9：2 点から式 ---------------- */
  MK.pt2 = (r) => {
    const say = '【考え方】傾き $a$ ＝ $y$ の増加量 ÷ $x$ の増加量 を求め，1 つの点の $x$，$y$ を代入して $b$ を求める。';
    const d = (neg, bs) => () => tryUntil(() => {
      const a = (neg ? -1 : 1) * r.int(2, 4), x1 = r.int(1, 3), dx = r.int(1, 3), b = bs * r.int(1, 6);
      return { a, b, x1, x2: x1 + dx, dx, y1: a * x1 + b, y2: a * (x1 + dx) + b };
    }, (v) => !(v.a === 3 && v.b === 2) && !(v.a === -3 && v.b === 8) && abs(v.y1) <= 12 && abs(v.y2) <= 14);
    const body = (v) => `$a=\\frac{${v.y2}-${pr(v.y1)}}{${v.x2}-${v.x1}}=\\frac{${v.y2 - v.y1}}{${v.dx}}=${v.a}$\n点 $(${v.x1},\\ ${v.y1})$ を $y=${cx(v.a)}+b$ に代入すると　$${v.y1}=${pr(v.a)}\\times ${v.x1}+b$ より $b=${v.y1}-${pr(v.a * v.x1)}=${v.b}$\nよって $y=${lin(v.a, v.b)}$`;
    const f = () => { const v = d(false, 1)(); chkEq((v.y2 - v.y1) / v.dx, v.a, '傾き');
      return { q: `$2$ 点 $(${v.x1},\\ ${v.y1})$，$(${v.x2},\\ ${v.y2})$ を通る直線\n傾き $a=\\frac{${v.y2}-${v.y1}}{${v.x2}-${v.x1}}=\\frac{\\ana}{\\ana}=\\ana$\n点 $(${v.x1},\\ ${v.y1})$ を $y=ax+b$ に代入すると　$${v.y1}=\\ana\\times ${v.x1}+b$ より $b=\\ana$\nよって $y=\\ana x+\\ana$`,
        a: seq(v.y2 - v.y1, v.dx, v.a, v.a, v.b, v.a, v.b), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (neg, bs) => () => { const v = d(neg, bs)();
      return { q: `$2$ 点 $(${v.x1},\\ ${v.y1})$，$(${v.x2},\\ ${v.y2})$ を通る直線の式を求めなさい。`, a: `$y=${lin(v.a, v.b)}$`, e: `${say}\n${body(v)}`, sp: 9, pts: 3 }; };
    return { f, p: [p(false, 1), p(false, -1), p(true, 1), p(true, -1)] };
  };

  /* ---------------- ステップ10：2 直線の交点 ---------------- */
  MK.cross = (r) => {
    const say = '【考え方】2 つの式の右辺を等しいとおいて $x$ を求め，その $x$ をどちらかの式に入れて $y$ を求める。';
    const d = (neg, bs) => () => tryUntil(() => {
      const x0 = r.int(1, 4), C = neg ? -r.int(1, 3) : r.int(1, 3), A = neg ? r.int(2, 4) : C + r.int(2, 3);
      const B = bs * r.int(1, 5), D = B + (A - C) * x0;
      return { x0, A, B, C, D, y0: A * x0 + B };
    }, (v) => v.D <= 15 && v.D >= 1 && !(v.A === 3 && v.B === 1 && v.C === 1) && !(v.A === 2 && v.B === 1 && v.C === -1));
    const mv = (v) => `${cx(v.A)}${v.C > 0 ? '-' : '+'}${abs(v.C) === 1 ? '' : abs(v.C)}x=${v.D}-${pr(v.B)}`;
    const body = (v) => { chkEq(v.C * v.x0 + v.D, v.y0, '交点'); return `$${lin(v.A, v.B)}=${lin(v.C, v.D)}$ より $${mv(v)}$，$${v.A - v.C}x=${v.D - v.B}$，$x=${v.x0}$\n$y=${v.A}\\times ${v.x0}${v.B > 0 ? '+' : ''}${v.B}=${v.y0}$\nよって交点は $(${v.x0},\\ ${v.y0})$`; };
    const f = () => { const v = d(false, 1)();
      return { q: `$y=${lin(v.A, v.B)}$ と $y=${lin(v.C, v.D)}$ の交点\n$${lin(v.A, v.B)}=${lin(v.C, v.D)}$ より　$\\ana x=\\ana$，$x=\\ana$\n$y=${v.A}\\times\\ana${v.B > 0 ? '+' : ''}${v.B}=\\ana$\n交点は $(\\ana,\\ \\ana)$`, a: seq(v.A - v.C, v.D - v.B, v.x0, v.x0, v.y0, v.x0, v.y0), e: `${say}\n${body(v)}`, sp: 2, pts: 2 }; };
    const p = (neg, bs) => () => { const v = d(neg, bs)();
      return { q: `$2$ 直線 $y=${lin(v.A, v.B)}$，$y=${lin(v.C, v.D)}$ の交点の座標を求めなさい。`, a: `$(${v.x0},\\ ${v.y0})$`, e: `${say}\n${body(v)}`, sp: 9, pts: 3 }; };
    return { f, p: [p(false, 1), p(false, 1), p(true, 1), p(true, -1)] };
  };

  /* ================= ステップ（大問） ================= */
  T({ id: 'kiso2_ichiji_word', unit: U, sub: SUB, level: 1, kind: 'block', name: '一次関数の式をつくる', kw: KW + '式 文章題 y=ax+b',
    gen(r) {
      const m = MK.word(r), o = r.shuffle([0, 1, 2, 3, 4]);
      return {
        instr: head('文章を読んで，一次関数の式 $y=ax+b$ をつくりましょう。', '$y=ax+b$ の $b$ は最初の量，$a$ は $1$ ふえるごとにふえる量。', '水が $4$ L 入った水そうに，毎分 $3$ L ずつ水を入れる。$x$ 分後の水の量 $y$ L は　$y=3x+4$'),
        grid: 1, items: uniq([m.f(o[0]), m.f(o[1]), m.p(o[2]), m.p(o[3]), m.p(o[4])]),
      };
    } });

  T({ id: 'kiso2_ichiji_val', unit: U, sub: SUB, level: 1, kind: 'block', name: '式に x を入れて y を求める', kw: KW + '代入 x から y',
    gen(r) {
      const m = MK.val(r);
      return {
        instr: head('一次関数の式に $x$ の値を入れて，$y$ の値を求めましょう。', '式の $x$ に数を入れる。かけ算を先に計算してから，たし算・ひき算をする。', '$y=2x+3$ で $x=4$ のとき $y=2\\times 4+3=11$　　$y=2x-1$ で $x=3$ のとき $y=2\\times 3-1=5$'),
        grid: 2, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  T({ id: 'kiso2_ichiji_inv', unit: U, sub: SUB, level: 1, kind: 'block', name: 'y の値から x を求める', kw: KW + '代入 y から x 方程式',
    gen(r) {
      const m = MK.inv(r);
      return {
        instr: head('一次関数の式に $y$ の値を入れて，$x$ の値を求めましょう。', '$y$ に数を入れて方程式をつくる。$b$ を右にうつして $ax=$（数）の形にし，$a$ でわる。', '$y=2x+3$ で $y=11$ のとき　$11=2x+3$ より $2x=11-3=8$，$x=8\\div 2=4$'),
        grid: 2, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  T({ id: 'kiso2_ichiji_rate', unit: U, sub: SUB, level: 1, kind: 'block', name: '表から変化の割合を求める', kw: KW + '変化の割合 表 増加量',
    gen(r) {
      const m = MK.rate(r);
      return {
        instr: head('表を見て，変化の割合を求めましょう。', '変化の割合 ＝ $y$ の増加量 ÷ $x$ の増加量。$y$ がへるときの増加量は負の数になる。', '$x$ が $1$ から $3$，$y$ が $2$ から $8$ → $8-2=6$，$6\\div 2=3$　　$x$ が $1$ から $3$，$y$ が $7$ から $1$ → $1-7=-6$，$-6\\div 2=-3$'),
        grid: 2, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  T({ id: 'kiso2_ichiji_coef', unit: U, sub: SUB, level: 1, kind: 'block', name: '変化の割合は x の係数・y の増加量', kw: KW + '変化の割合 係数 増加量',
    gen(r) {
      const m = MK.coef(r);
      return {
        instr: head('式から変化の割合を読みとり，$y$ の増加量を求めましょう。', '$y=ax+b$ の変化の割合は $x$ の係数 $a$。$y$ の増加量 ＝ $a\\times$（$x$ の増加量）。', '$y=2x+5$ で $x$ の増加量が $3$ のとき　変化の割合 $2$，$y$ の増加量 $2\\times 3=6$\n$y=-3x+1$ で $x$ の増加量が $2$ のとき　変化の割合 $-3$，$y$ の増加量 $(-3)\\times 2=-6$'),
        grid: 2, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  T({ id: 'kiso2_ichiji_sl', unit: U, sub: SUB, level: 1, kind: 'block', name: '式から傾きと切片を読む', kw: KW + '傾き 切片 右上がり 右下がり',
    gen(r) {
      const m = MK.sl(r);
      return {
        instr: head('一次関数の式から，グラフの傾きと切片を読みとりましょう。', '$y=ax+b$ のグラフは，傾きが $a$，切片が $b$ の直線。$a$ が正なら右上がり，負なら右下がり。', '$y=2x+3$ → 傾き $2$，切片 $3$，右上がり　　$y=-4x-1$ → 傾き $-4$，切片 $-1$，右下がり'),
        grid: 2, items: uniq([m.f1, m.f2].concat(m.p)),
      };
    } });

  T({ id: 'kiso2_ichiji_gread', unit: U, sub: SUB, level: 1, kind: 'block', name: 'グラフから直線の式を求める', kw: KW + 'グラフ 直線 式 傾き 切片 読み取り',
    gen(r) {
      const m = MK.gread(r);
      return {
        instr: head('図の直線の式 $y=ax+b$ を求めましょう。', '$y$ 軸と交わる点の $y$ 座標が切片 $b$。$x$ が $1$ 増えるときの $y$ の増加量が傾き $a$。', '点 $(0,2)$ と点 $(1,5)$ を通る → 切片 $2$，傾き $5-2=3$ → $y=3x+2$\n点 $(0,-1)$ と点 $(1,-3)$ を通る → 切片 $-1$，傾き $-3-(-1)=-2$ → $y=-2x-1$'),
        grid: 2, items: uniq([m.f1, m.f2, m.p[0], m.p[1]]),
      };
    } });

  T({ id: 'kiso2_ichiji_pt1', unit: U, sub: SUB, level: 1, kind: 'block', name: '傾きと 1 点から式を求める', kw: KW + '傾き 通る点 式 代入',
    gen(r) {
      const m = MK.pt1(r);
      return {
        instr: head('傾きと通る点がわかっている直線の式を求めましょう。', '$y=ax+b$ に，傾き $a$ と，通る点の $x$，$y$ を代入して，$b$ を求める。', '傾き $3$，点 $(2,11)$ → $11=3\\times 2+b$ より $b=11-6=5$ → $y=3x+5$\n傾き $-2$，点 $(1,5)$ → $5=(-2)\\times 1+b$ より $b=5-(-2)=7$ → $y=-2x+7$'),
        grid: 2, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  T({ id: 'kiso2_ichiji_pt2', unit: U, sub: SUB, level: 1, kind: 'block', name: '2 点から式を求める', kw: KW + '2点 傾き 式 変化の割合',
    gen(r) {
      const m = MK.pt2(r);
      return {
        instr: head('通る $2$ 点がわかっている直線の式を求めましょう。', '傾き $a$ ＝ $y$ の増加量 ÷ $x$ の増加量。次に，1 つの点の $x$，$y$ を代入して $b$ を求める。', '$(1,5)$，$(3,11)$：$a=\\frac{11-5}{3-1}=3$，$5=3\\times 1+b$ より $b=2$ → $y=3x+2$\n$(1,5)$，$(3,-1)$：$a=\\frac{-1-5}{3-1}=-3$，$5=(-3)\\times 1+b$ より $b=8$ → $y=-3x+8$'),
        grid: 1, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  T({ id: 'kiso2_ichiji_cross', unit: U, sub: SUB, level: 1, kind: 'block', name: '2 直線の交点を求める', kw: KW + '交点 連立方程式 2直線',
    gen(r) {
      const m = MK.cross(r);
      return {
        instr: head('$2$ 直線の交点の座標を求めましょう。', '交点は $2$ つの式をどちらも成り立たせる点。右辺を等しいとおいて $x$ を求め，$y$ を求める。', '$y=3x+1$，$y=x+5$：$3x+1=x+5$ より $2x=4$，$x=2$，$y=3\\times 2+1=7$ → $(2,7)$\n$y=2x+1$，$y=-x+7$：$2x+x=7-1$ より $3x=6$，$x=2$，$y=2\\times 2+1=5$ → $(2,5)$'),
        grid: 2, items: uniq([m.f, m.f, m.p[0], m.p[1], m.p[2], m.p[3]]),
      };
    } });

  /* ================= しあげ（ステップと同じ問題づくりから 4 問，まぜて出す） ================= */
  const shiage = (id, name, title, picks) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'しあげ まぜて練習',
    gen(r) { return { instr: title, grid: 2, items: uniq(r.shuffle(picks(r))) }; } });
  const SH = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  shiage('kiso2_ichiji_shiage1', 'しあげ①（式をつくる・x から y）', SH, (r) => {
    const a = MK.word(r), b = MK.val(r), o = r.sample([0, 1, 2, 3, 4], 2);
    return [a.p(o[0]), a.p(o[1]), r.pick([b.p[0], b.p[1]]), r.pick([b.p[2], b.p[3]])];
  });
  shiage('kiso2_ichiji_shiage2', 'しあげ②（y から x・変化の割合）', SH, (r) => {
    const a = MK.inv(r), b = MK.rate(r);
    return [r.pick([a.p[0], a.p[1]]), r.pick([a.p[2], a.p[3]]), r.pick([b.p[0], b.p[1]]), r.pick([b.p[2], b.p[3]])];
  });
  shiage('kiso2_ichiji_shiage3', 'しあげ③（変化の割合・傾きと切片）', SH, (r) => {
    const a = MK.coef(r), b = MK.sl(r);
    return [r.pick([a.p[0], a.p[1]]), r.pick([a.p[2], a.p[3]]), r.pick([b.p[0], b.p[3]]), r.pick([b.p[1], b.p[2]])];
  });
  shiage('kiso2_ichiji_shiage4', 'しあげ④（グラフから式・傾きと 1 点）', SH, (r) => {
    const a = MK.gread(r), b = MK.pt1(r);
    return [r.pick([a.p[0], a.p[2]]), r.pick([a.p[1], a.p[3]]), r.pick([b.p[0], b.p[1]]), r.pick([b.p[2], b.p[3]])];
  });
  shiage('kiso2_ichiji_shiage5', 'しあげ⑤（2 点から式・交点）', SH, (r) => {
    const a = MK.pt2(r), b = MK.cross(r);
    return [r.pick([a.p[0], a.p[1]]), r.pick([a.p[2], a.p[3]]), r.pick([b.p[0], b.p[1]]), r.pick([b.p[2], b.p[3]])];
  });
})();
