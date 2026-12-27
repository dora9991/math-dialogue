/* ================================================================
   x_kiso3_k3soji.js — 基礎がため 中3：相似な図形（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   図は長さ・角どおりにかく。相似な 2 つの三角形は対応する頂点を同じ向きにならべる。
   【例】に使った数・文字は，その大問の問題には使わない（PQR・STU など）。
   比の書き方：地の文は全角「：」「＝」，数式の中は半角。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'soji';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 相似 ';
  const MK = {};

  const g2 = (a, b) => (b ? g2(b, a % b) : a);
  /* 作り方の関数のリストから，同じ問題（k が同じ）が出ないように 1 問ずつ作る */
  const uniq = (makers) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (z) => !out.some((o) => o.k === z.k || (o.q === z.q && o.a === z.a)), 400)); });
    out.forEach((o) => { delete o.k; });
    return out;
  };
  /* 比 m：n を k 倍して並べ，向きをランダムに入れかえる */
  const flip = (r, p) => (r.chance(0.5) ? [p[1], p[0]] : p);

  /* ============ 図の道具 ============ */
  /* 3 辺 a=BC，b=CA，c=AB の三角形 [A, B, C]（B は原点，C は x 軸上，A は上） */
  const triSides = (a, b, c) => { const x = (a * a + c * c - b * b) / (2 * a); return [[x, Math.sqrt(Math.max(0, c * c - x * x))], [0, 0], [a, 0]]; };
  const cenOf = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  const degOf = (a, b) => ((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI + 360) % 360;
  const minAng = (P) => Math.min(...[0, 1, 2].map((i) => G2.ang(P[i], P[(i + 1) % 3], P[(i + 2) % 3])));
  /* 頂点の名前：重心から見て外側に置く */
  const vlab = (P, name, c, pd) => DK.pt(P, name, degOf(c, P), { pd: pd || 15 });
  /* 辺の長さ：inside の点と反対側に，ほぼ辺にそって文字を書く */
  const sideLab = (a, b, s, inside, off) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], m = G2.mid(a, b), nr = [dy, -dx];
    const sg = inside && (inside[0] - m[0]) * nr[0] + (inside[1] - m[1]) * nr[1] > 0 ? -1 : 1;
    return DK.dim(a, b, s, sg * (off || 0.12));
  };
  const angL = (v, a, b, s, rr) => DK.ang(v, a, b, s, { r: rr });
  const FIT = (objs, px, mg) => exFit(objs, [], mg || 0.9, px);
  /* T2 を T1 の右にならべる（隙間 gap） */
  const sideBySide = (T1, T2, gap) => {
    const dx = Math.max(...T1.map((p) => p[0])) - Math.min(...T2.map((p) => p[0])) + gap;
    return T2.map((p) => [p[0] + dx, p[1]]);
  };

  /* ============ 比例式の道具 ============ */
  /* v=[a,b,c,d]（a：b＝c：d），pos=x の位置。外側どうしの積＝内側どうしの積 */
  const cross = (v, pos) => {
    const t = v.map((x, i) => (i === pos ? 'x' : String(x)));
    const leftX = pos === 0 || pos === 3;
    let q, P;
    if (pos === 0) { q = v[3]; P = v[1] * v[2]; } else if (pos === 3) { q = v[0]; P = v[1] * v[2]; } else if (pos === 1) { q = v[2]; P = v[0] * v[3]; } else { q = v[1]; P = v[0] * v[3]; }
    const ans = P / q;
    chkEq(ans, v[pos], '比例式の解');
    chkEq(v[0] * v[3], v[1] * v[2], '比例式');
    return {
      txt: `${t[0]}：${t[1]}＝${t[2]}：${t[3]}`.replace(/x/g, '$x$'),
      outer: [t[0], t[3]], inner: [t[1], t[2]],
      l1: `${t[0]}\\times ${t[3]}=${t[1]}\\times ${t[2]}`,
      l1fill: leftX ? `${t[0]}\\times ${t[3]}=${t[1]}\\times\\ana` : `${t[0]}\\times\\ana=${t[1]}\\times ${t[2]}`,
      boxVal: leftX ? v[2] : v[3],
      l2: leftX ? `${q}x=${P}` : `${P}=${q}x`,
      l2fill: leftX ? `${q}x=\\ana` : `\\ana=${q}x`,
      l3: `x=${P}\\div ${q}=${ans}`,
      q, P, ans, leftX,
    };
  };
  /* 相似比 m：n がわかったあと，もう 1 組（uk と x）の辺から x を求める部分。xi=1 は「uk：x」，xi=0 は「x：uk」 */
  const rcross = (m, n, uk, xi) => {
    const ans = xi === 1 ? (uk * n) / m : (uk * m) / n;
    chkOk(Number.isInteger(ans), '整数にならない');
    return {
      ans,
      fill: xi === 1 ? `${uk}\\times\\ana=x\\times\\ana` : `x\\times\\ana=${uk}\\times\\ana`,
      l1: xi === 1 ? `${uk}\\times ${n}=x\\times ${m}` : `x\\times ${n}=${uk}\\times ${m}`,
      l2: xi === 1 ? `${m}x=${uk * n}` : `${n}x=${uk * m}`,
      txt: xi === 1 ? `${uk}：$x$` : `$x$：${uk}`,
    };
  };

  const SN1 = ['AB', 'BC', 'AC'], SN2 = ['DE', 'EF', 'DF'];
  const alt2 = (s) => s[1] + s[0];

  /* ================================================================
     1　対応する頂点・辺・角
     ================================================================ */
  const corrFig = (r, ang, shown) => {
    const sc = r.pick([0.75, 1.25]), len = 4;
    const T1 = cTriByAngles([0, 0], [len, 0], ang.B, ang.C);
    const T2 = sideBySide(T1, cTriByAngles([0, 0], [len * sc, 0], ang.B, ang.C), 2.3);
    const c1 = cenOf(T1), c2 = cenOf(T2), [A, B, C] = T1, [D, E, F] = T2, V = { A: [B, C], B: [A, C], C: [A, B] }, P = { A, B, C };
    /* C と E は向かい合うので，ななめ下にはなして書く（文字がくっつかない） */
    const o = [DK.poly(T1, [], 'none', { w: 1.6 }), DK.poly(T2, [], 'soft', { w: 1.6 }),
      vlab(A, 'A', c1), vlab(B, 'B', c1), DK.pt(C, 'C', 288, { pd: 15 }), vlab(D, 'D', c2), DK.pt(E, 'E', 252, { pd: 15 }), vlab(F, 'F', c2)];
    shown.forEach((v) => o.push(angL(P[v], V[v][0], V[v][1], `${ang[v]}°`, 0.7)));
    return FIT(o, 215, 0.5);
  };
  MK.corr = (r) => {
    const V1 = ['A', 'B', 'C'], V2 = ['D', 'E', 'F'];
    const mv = (v) => V2[V1.indexOf(v)], iv = (v) => V1[V2.indexOf(v)];
    const ang = tryUntil(() => ({ B: r.int(45, 80), C: r.int(40, 75) }), (z) => {
      const A = 180 - z.B - z.C;
      return A >= 35 && A <= 85 && [A, z.B, z.C].every((p, i, ar) => ar.every((q, j) => i === j || Math.abs(p - q) >= 8)) && ![A, z.B, z.C].includes(65);
    });
    ang.A = 180 - ang.B - ang.C;
    chkEq(ang.A + ang.B + ang.C, 180, '内角の和');
    const why = '【考え方】∽ の記号は，対応する頂点を同じ順にならべて書く。△ABC∽△DEF では，A と D，B と E，C と F が対応する。';
    const vs = r.shuffle(V1.slice()), ss = r.shuffle([0, 1, 2]);
    const fv = () => { const v = vs[0];
      return { q: `頂点 ${v} に対応する頂点は $\\ana$`, a: `$${mv(v)}$`, e: `${why}\n頂点 ${v} に対応する頂点は ${mv(v)}`, sp: 2, pts: 2, k: 'fv' }; };
    const fs = () => { const i = ss[0], s1 = SN1[i], s2 = SN2[i];
      return { q: `辺 ${s1} に対応する辺は辺 $\\anaw$`, a: `$${s2}$（$${alt2(s2)}$ でもよい）`,
        e: `${why}\n辺 ${s1} は ${s1[0]} と ${s1[1]} を結ぶ辺。${s1[0]}→${s2[0]}，${s1[1]}→${s2[1]} だから，辺 ${s1} に対応する辺は辺 ${s2}`, sp: 2, pts: 2, k: 'fs' }; };
    const pa = () => { const v = vs[1], rev = r.chance(0.5), from = rev ? mv(v) : v, to = rev ? v : mv(v);
      return { q: `$\\angle ${from}$ に対応する角を答えなさい。`, a: `$\\angle ${to}$`,
        e: `${why}\n頂点 ${from} に対応する頂点は ${to} だから，$\\angle ${from}$ に対応する角は $\\angle ${to}$`, sp: 8, pts: 2, k: 'pa' }; };
    const ps = () => { const i = ss[1], rev = r.chance(0.5), s1 = rev ? SN2[i] : SN1[i], s2 = rev ? SN1[i] : SN2[i];
      return { q: `辺 ${s1} に対応する辺を答えなさい。`, a: `辺 ${s2}（辺 ${alt2(s2)} でもよい）`,
        e: `${why}\n辺 ${s1} は ${s1[0]} と ${s1[1]} を結ぶ辺。${s1[0]}→${s2[0]}，${s1[1]}→${s2[1]} だから，辺 ${s1} に対応する辺は辺 ${s2}`, sp: 8, pts: 2, k: 'ps' }; };
    /* 図には，大きいほうの 2 つの角だけ数を書く（小さい角に数を書くと，弧の中に入らない） */
    const vv = r.shuffle(V1.slice().sort((p, q) => ang[q] - ang[p]).slice(0, 2));
    const pv = (v, key) => () => { const w = mv(v);
      return { q: `$\\angle ${w}$ の大きさを求めなさい。`, a: `$\\angle ${w}=${ang[v]}°$`,
        e: `${why}\n$\\angle ${w}$ に対応する角は $\\angle ${v}$（${v}→${w}）\n対応する角は等しいから $\\angle ${w}=\\angle ${v}=${ang[v]}°$`, sp: 8, pts: 2, k: key + v }; };
    return { fig: corrFig(r, ang, vv), f1: fv, f2: fs, p1: pa, p2: ps, p3: pv(vv[0], 'v'), p4: pv(vv[1], 'v') };
  };

  /* ================================================================
     2　相似比
     ================================================================ */
  MK.ratio = (r) => {
    const SETS = r.shuffle([['ABC', 'DEF'], ['GHI', 'JKL'], ['XYZ', 'UVW'], ['KLM', 'NOP'], ['EFG', 'HIJ'], ['LMN', 'OPQ']]);
    let setNo = 0;
    const IDX = [[0, 1], [1, 2], [0, 2]];
    const LA = [[3, 4], [2, 5]], LB = [[3, 5], [4, 5]];
    const LC = [[1, 2], [1, 3], [2, 3], [2, 3], [2, 5], [3, 4], [3, 5], [4, 5]];
    const why = '【考え方】相似比は，対応する辺の長さの比。∽ の記号の順から，対応する辺を見つける。';
    const draw = (list) => () => {
      const z = tryUntil(() => { const [m, n] = flip(r, r.pick(list)); return { m, n, s: r.int(2, 6), set: SETS[setNo++ % SETS.length], ix: r.pick(IDX) }; },
        (q) => Math.max(q.m, q.n) * q.s <= 30 && !((q.m * q.s === 4 && q.n * q.s === 6) || (q.m * q.s === 6 && q.n * q.s === 4)));
      const t1 = z.set[0], t2 = z.set[1], a = t1[z.ix[0]] + t1[z.ix[1]], b = t2[z.ix[0]] + t2[z.ix[1]];
      return Object.assign(z, { t1, t2, a, b, L1: z.m * z.s, L2: z.n * z.s, k: `${Math.min(z.m, z.n)}/${Math.max(z.m, z.n)}` });
    };
    const ex = (z) => `${why}\n△${z.t1}∽△${z.t2} だから，辺 ${z.a} に対応する辺は辺 ${z.b}\n${z.a}：${z.b}＝${z.L1}：${z.L2}＝${z.m}：${z.n}（${z.L1} と ${z.L2} を ${z.s} でわる）`;
    const f = (list) => () => { const z = draw(list)();
      return { q: `△${z.t1}∽△${z.t2} で，${z.a}＝${z.L1} cm，${z.b}＝${z.L2} cm のとき\n${z.a}：${z.b}＝${z.L1}：${z.L2}＝$\\ana$：$\\ana$`, a: seq(z.m, z.n), e: ex(z), sp: 2, pts: 2, k: z.k }; };
    const p = () => { const z = draw(LC)();
      return { q: `△${z.t1}∽△${z.t2} で，${z.a}＝${z.L1} cm，${z.b}＝${z.L2} cm のとき，相似比を求めなさい。`, a: `${z.m}：${z.n}`, e: `${ex(z)}\nよって 相似比は ${z.m}：${z.n}`, sp: 9, pts: 2, k: z.k }; };
    return { f1: f(LA), f2: f(LB), p1: p, p2: p, p3: p, p4: p };
  };

  /* ================================================================
     3　比例式
     ================================================================ */
  MK.prop = (r) => {
    const RT = [[1, 2], [1, 3], [2, 3], [2, 5], [3, 5], [1, 4], [4, 5]];
    const posL = r.shuffle([0, 1, 2, 3]);
    const why = '【考え方】比例式は，外側どうしの積＝内側どうしの積 を使って解く。';
    const draw = (pos) => () => {
      const z = tryUntil(() => { const [m, n] = flip(r, r.pick(RT)), s = r.int(2, 7), t = r.int(2, 7); return { v: [m * s, n * s, m * t, n * t], m, n, s, t }; },
        (q) => q.s !== q.t && new Set(q.v).size === 4 && Math.max(...q.v) <= 30);
      return Object.assign(z, { pos, k: `${z.v.join(',')}/${pos}` });
    };
    const ex = (z) => { const c = cross(z.v, z.pos);
      return `${why}\n外側は ${c.outer.join(' と ').replace(/x/, '$x$')}，内側は ${c.inner.join(' と ').replace(/x/, '$x$')}\n$${c.l1}$ より $${c.l2}$\n$${c.l3}$`; };
    const f = (poss) => () => { const z = draw(r.pick(poss))(), c = cross(z.v, z.pos);
      return { q: `${c.txt} のとき\n$${c.l1fill}$\n$${c.l2fill}$，$x=\\ana$`, a: seq(c.boxVal, c.P, c.ans), e: ex(z), sp: 2, pts: 2, k: z.k }; };
    const p = (i) => () => { const z = draw(posL[i])(), c = cross(z.v, z.pos);
      return { q: c.txt, a: `$x=${c.ans}$`, e: ex(z), sp: 8, pts: 2, k: z.k }; };
    return { f1: f([3]), f2: f([0, 1, 2]), p1: p(0), p2: p(1), p3: p(2), p4: p(3) };
  };

  /* ================================================================
     4　相似な図形の辺の長さ（図あり）
     ================================================================ */
  const BASE3 = [[3, 4, 5], [4, 5, 6], [3, 5, 6], [4, 5, 7], [5, 6, 7]];
  const perms = (a) => [[a[0], a[1], a[2]], [a[0], a[2], a[1]], [a[1], a[0], a[2]], [a[1], a[2], a[0]], [a[2], a[0], a[1]], [a[2], a[1], a[0]]];
  const lenFig = (z) => {
    const [ab, bc, ca] = z.sh, ku = z.m * z.u, nu = z.n * z.u;
    /* 実際の長さ（cm）ではなく，大きいほうの BC を 6.2 とした縮尺でかく（相似比はそのまま）。図を小さく・文字を原寸に保つ */
    const fk = 6.2 / (bc * Math.max(ku, nu));
    const T1 = triSides(bc * ku * fk, ca * ku * fk, ab * ku * fk), T2 = sideBySide(T1, triSides(bc * nu * fk, ca * nu * fk, ab * nu * fk), 2.3);
    const L1 = [ab * ku, bc * ku, ca * ku], L2 = [ab * nu, bc * nu, ca * nu];
    const side = (T, k) => [[T[0], T[1]], [T[1], T[2]], [T[2], T[0]]][k];
    [0, 1, 2].forEach((k) => {
      chkOk(Math.abs(G2.dist(...side(T1, k)) - L1[k] * fk) < 1e-6 && Math.abs(G2.dist(...side(T2, k)) - L2[k] * fk) < 1e-6, '図の辺の長さ');
    });
    const c1 = cenOf(T1), c2 = cenOf(T2), [A, B, C] = T1, [D, E, F] = T2, objs = [DK.poly(T1, [], 'none', { w: 1.6 }), DK.poly(T2, [], 'soft', { w: 1.6 }),
      vlab(A, 'A', c1), vlab(B, 'B', c1), DK.pt(C, 'C', 288, { pd: 15 }), vlab(D, 'D', c2), DK.pt(E, 'E', 252, { pd: 15 }), vlab(F, 'F', c2)];
    [z.j, z.i].forEach((k) => {
      objs.push(sideLab(...side(T1, k), k === z.i && z.inABC ? 'x' : String(L1[k]), c1), sideLab(...side(T2, k), k === z.i && !z.inABC ? 'x' : String(L2[k]), c2));
    });
    return FIT(objs, 180, 0.4);
  };
  MK.len = (r) => {
    /* 穴うめ（RA）と練習（RP）。1 つの大問の中で，同じ比（向きちがいも同じ）は 2 回使わない（uniq の k） */
    const RA = [[2, 3], [3, 2], [3, 4], [4, 3], [3, 5], [5, 3]], RP = [[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3], [3, 5], [5, 3], [4, 5], [5, 4]];
    const why = '【考え方】まず，相似比を求める。対応する辺の比は，どれも相似比に等しい。';
    const draw = (list, inABC) => () => {
      const z = tryUntil(() => { const [m, n] = r.pick(list), sh = r.pick(perms(r.pick(BASE3))), u = r.pick([1, 1, 2]), i = r.int(0, 2), j = r.pick([0, 1, 2].filter((q) => q !== i));
        return { m, n, sh, u, i, j, inABC: inABC === undefined ? r.chance(0.5) : inABC }; },
      (q) => Math.max(q.m, q.n) * q.u * Math.max(...q.sh) <= 30 && q.sh[1] >= Math.max(q.sh[0], q.sh[2]));
      const k1 = z.m * z.u, k2 = z.n * z.u;
      z.L1 = z.sh.map((v) => v * k1); z.L2 = z.sh.map((v) => v * k2);
      z.uk = z.inABC ? z.L2[z.i] : z.L1[z.i];
      z.xi = z.inABC ? 0 : 1;
      z.rc = rcross(z.m, z.n, z.uk, z.xi);
      chkEq(z.rc.ans, z.inABC ? z.L1[z.i] : z.L2[z.i], '辺の長さ');
      z.k = `${Math.min(z.m, z.n)}/${Math.max(z.m, z.n)}`;
      return z;
    };
    const ex = (z) => { const j = z.j, i = z.i;
      return `${why}\n辺 ${SN1[j]} に対応する辺は辺 ${SN2[j]} だから，相似比は ${SN1[j]}：${SN2[j]}＝${z.L1[j]}：${z.L2[j]}＝${z.m}：${z.n}\n${SN1[i]}：${SN2[i]}＝${z.rc.txt}＝${z.m}：${z.n} より\n$${z.rc.l1}$，$${z.rc.l2}$，$x=${z.rc.ans}$`; };
    const f = (list, inABC) => () => { const z = draw(list, inABC)(), j = z.j, i = z.i;
      return { q: `${SN1[j]}：${SN2[j]}＝${z.L1[j]}：${z.L2[j]}＝$\\ana$：$\\ana$\n${SN1[i]}：${SN2[i]}＝${z.rc.txt} だから，$${z.rc.fill}$，$x=\\ana$`,
        a: seq(z.m, z.n, z.n, z.m, z.rc.ans), e: ex(z), fig: lenFig(z), sp: 2, pts: 2, k: z.k }; };
    const p = () => { const z = draw(RP)();
      return { q: '$x=\\anaw$', a: `$x=${z.rc.ans}$`, e: `${ex(z)}\nよって $x=${z.rc.ans}$`, fig: lenFig(z), sp: 3, pts: 2, k: z.k }; };
    return { f1: f(RA, false), f2: f(RA, true), p1: p, p2: p, p3: p, p4: p };
  };

  /* ================================================================
     5　三角形の相似条件
     ================================================================ */
  MK.cond = (r) => {
    const NM = { S: '3 組の辺の比がすべて等しい', K: '2 組の辺の比とその間の角がそれぞれ等しい', A: '2 組の角がそれぞれ等しい' };
    const NO = { S: '①', K: '②', A: '③' };
    const RT = [[2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3], [1, 2], [2, 1]];
    const VX = { A: ['AB：DE', 'AC：DF', 'A', 'D'], B: ['AB：DE', 'BC：EF', 'B', 'E'], C: ['AC：DF', 'BC：EF', 'C', 'F'] };
    const sides = (t) => r.pick(RT);
    const draw = (t) => () => {
      if (t === 'S') { const [m, n] = sides(); return { t, k: `S${m}${n}`, cond: `AB：DE＝BC：EF＝AC：DF＝${m}：${n}`, ratios: [m, n],
        why: `AB：DE＝BC：EF＝AC：DF＝${m}：${n} で，3 組の辺の比がすべて等しい。` }; }
      if (t === 'K') { const [m, n] = sides(), v = r.pick(['A', 'B', 'C']), al = tryUntil(() => r.int(35, 110), (x) => x !== 40 && x !== 80), [s1, s2, p, q] = VX[v];
        return { t, k: `K${m}${n}${v}${al}`, cond: `${s1}＝${s2}＝${m}：${n}，$\\angle ${p}=\\angle ${q}=${al}°$`, ratios: [m, n],
          why: `${s1}＝${s2}＝${m}：${n} で，2 組の辺の比が等しい。$\\angle ${p}$ はその 2 辺の間の角で，$\\angle ${p}=\\angle ${q}=${al}°$。` }; }
      const [v1, v2] = r.shuffle(['A', 'B', 'C']).slice(0, 2).sort(), M = { A: 'D', B: 'E', C: 'F' };
      const a1 = r.int(35, 85), a2 = tryUntil(() => r.int(35, 85), (x) => x !== a1 && 180 - a1 - x >= 20 && ![a1, x].includes(40) && ![a1, x].includes(80));
      return { t, k: `A${v1}${v2}${a1}${a2}`, cond: `$\\angle ${v1}=\\angle ${M[v1]}=${a1}°$，$\\angle ${v2}=\\angle ${M[v2]}=${a2}°$`,
        why: `$\\angle ${v1}=\\angle ${M[v1]}=${a1}°$ と $\\angle ${v2}=\\angle ${M[v2]}=${a2}°$ で，2 組の角がそれぞれ等しい。` };
    };
    const why = (z) => `【考え方】等しいものが，辺の比か，辺の比とその間の角か，角かを見て，3 つの条件のどれにあたるかを調べる。\n${z.why}\nよって ${NO[z.t]}（${NM[z.t]}）`;
    const f1 = () => { const z = draw('S')();
      return { q: `${z.cond}\n等しい辺の比は $\\ana$ 組 → 条件は $\\ana$`, a: `順に 3，${NO.S}`, e: why(z), sp: 2, pts: 2, k: z.k }; };
    const f2 = () => { const z = draw('K')();
      return { q: `${z.cond}\n辺の比は $\\ana$ 組＋間の角 → 条件は $\\ana$`, a: `順に 2，${NO.K}`, e: why(z), sp: 2, pts: 2, k: z.k }; };
    const types = r.shuffle(['S', 'K', 'A', r.pick(['S', 'K', 'A'])]);
    const p = (i) => () => { const z = draw(types[i])();
      return { q: `${z.cond}\n相似条件は $\\ana$（①〜③）`, a: `${NO[z.t]}（${NM[z.t]}）`, e: why(z), sp: 4, pts: 2, k: z.k }; };
    return { f1, f2, p1: p(0), p2: p(1), p3: p(2), p4: p(3) };
  };

  /* ================================================================
     6　平行線と線分の比（三角形，DE∥BC）（図あり）
     ================================================================ */
  const triFig6 = (z) => {
    const { m, n, k, j, l } = z, s = m + n, fk = 6.2 / (s * l); /* 図は BC＝6.4 の縮尺（比はそのまま）。小さくして文字を原寸に保つ */
    const [A, B, C] = triSides(s * l * fk, s * j * fk, s * k * fk);
    const D = G2.lerp(A, B, m / s), E = G2.lerp(A, C, m / s), c = cenOf([A, B, C]);
    chkOk(Math.abs(G2.dist(A, D) - m * k * fk) < 1e-6 && Math.abs(G2.dist(D, B) - n * k * fk) < 1e-6 && Math.abs(G2.dist(A, E) - m * j * fk) < 1e-6 && Math.abs(G2.dist(E, C) - n * j * fk) < 1e-6 && Math.abs(G2.dist(D, E) - m * l * fk) < 1e-6, '図の長さ');
    const LB = { AD: m * k, DB: n * k, AE: m * j, EC: n * j, DE: m * l, BC: s * l };
    const bis = (P, X, Y) => { const u = G2.sub(X, P), w = G2.sub(Y, P), a = G2.len(u), b = G2.len(w); return degOf([0, 0], [u[0] / a + w[0] / b, u[1] / a + w[1] / b]); };
    const lab = (key) => (key === z.xk ? 'x' : String(LB[key]));
    /* DE を先頭に置く：三角形 ABC は形が決まっているので，先頭が ABC だと同じ問題の見分け（図のデータの先頭 90 字）がつかない */
    const o = [DK.seg(D, E, { w: 1.5, mk: 'p1' }), DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.seg(B, C, { w: 0.01, mk: 'p1' }),
      vlab(A, 'A', c), vlab(B, 'B', c), vlab(C, 'C', c), DK.pt(D, 'D', bis(D, E, B), { pd: 13 }), DK.pt(E, 'E', bis(E, D, C), { pd: 13 })];
    z.show.forEach((key) => {
      if (key === 'AD') o.push(sideLab(A, D, lab(key), c)); else if (key === 'DB') o.push(sideLab(D, B, lab(key), c));
      else if (key === 'AE') o.push(sideLab(A, E, lab(key), c)); else if (key === 'EC') o.push(sideLab(E, C, lab(key), c));
      else if (key === 'DE') o.push(DK.dimTo(D, E, lab(key), B, 0.5)); else if (key === 'BC') o.push(DK.dim(B, C, lab(key), 0.7));
    });
    return { fig: FIT(o, 150, 0.3), LB };
  };
  MK.par_tri = (r) => {
    /* AD：DB は 2：3 か 3：2（D，E が頂点 A に近すぎない）。例（AD：DB＝1：2）の比は使わない。k，j，l は AB，AC，BC の長さの比（3 つともちがう数） */
    const RT = [[2, 3], [3, 2], [3, 4], [4, 3], [3, 5], [5, 3]], KJL = [[3, 4, 5], [4, 3, 5]]; /* AB，AC，BC の比（3：4：5 の直角三角形。∠A＝90°） */
    const draw = (kind, xk) => () => {
      const z = tryUntil(() => { const [m, n] = r.pick(RT), [k, j, l] = r.pick(KJL); return { m, n, k, j, l }; },
        (q) => { const T = triSides(5 * q.l, 5 * q.j, 5 * q.k); return T[0][1] <= 0.95 * 5 * q.l && minAng(T) >= 28 && T[0][0] >= 0.12 * 5 * q.l && T[0][0] <= 0.88 * 5 * q.l && (q.m + q.n) * Math.max(q.k, q.j, q.l) <= 40; });
      const s = z.m + z.n, v = { AD: z.m * z.k, DB: z.n * z.k, AE: z.m * z.j, EC: z.n * z.j, DE: z.m * z.l, BC: s * z.l, AB: s * z.k };
      if (kind === 'P1') {
        const ord = ['AD', 'DB', 'AE', 'EC'], key = xk || r.pick(ord);
        z.kind = 'P1'; z.xk = key; z.show = ord; z.pos = ord.indexOf(key); z.vals = ord.map((o) => v[o]); z.rel = 'AD：DB＝AE：EC';
        z.ordNames = ord;
      } else {
        const ord = ['AD', 'AB', 'DE', 'BC'], key = xk || r.pick(['DE', 'BC']);
        z.kind = 'P2'; z.xk = key; z.show = ['AD', 'DB', 'DE', 'BC']; z.pos = ord.indexOf(key); z.vals = ord.map((o) => v[o]); z.rel = 'AD：AB＝DE：BC';
        z.ordNames = ord;
      }
      z.v = v;
      z.key = `${z.m}/${z.n}`; /* 大問の中で，同じ AD：DB（向きもそろう）は 2 回使わない */
      return z;
    };
    const ex = (z) => {
      const c = cross(z.vals, z.pos), nm = z.ordNames, pr = nm.map((o, i) => (i === z.pos ? '$x$' : z.v[o]));
      if (z.kind === 'P1') return `【考え方】DE∥BC だから，AD：DB＝AE：EC が成り立つ。\nAD：DB＝AE：EC より ${pr[0]}：${pr[1]}＝${pr[2]}：${pr[3]}\n$${c.l1}$，$${c.l2}$，$${c.l3}$`;
      return `【考え方】DE∥BC だから，AD：AB＝DE：BC が成り立つ。まず AB＝AD+DB を求める。\nAB＝${z.v.AD}+${z.v.DB}＝${z.v.AB}\nAD：AB＝DE：BC より ${pr[0]}：${pr[1]}＝${pr[2]}：${pr[3]}\n$${c.l1}$，$${c.l2}$，$${c.l3}$`;
    };
    const mkItem = (kind, xk, fill) => () => {
      const z = draw(kind, xk)(), f = triFig6(z), c = cross(z.vals, z.pos), ins = z.vals.map((x, i) => (i === z.pos ? '$x$' : x));
      let q, a;
      if (fill && kind === 'P1') { q = `AD：DB＝AE：EC だから ${ins[0]}：${ins[1]}＝${ins[2]}：${ins[3]}\n$${c.l1fill}$\n$${c.l2fill}$，$x=\\ana$`; a = seq(c.boxVal, c.P, c.ans); }
      else if (fill) { q = `AB＝AD+DB＝${z.v.AD}+${z.v.DB}＝$\\ana$\nAD：AB＝DE：BC より $x=\\ana$`; a = seq(z.v.AB, c.ans); }
      else { q = '$x=\\anaw$'; a = `$x=${c.ans}$`; }
      return { q, a, e: fill ? ex(z) : `${ex(z)}\nよって $x=${c.ans}$`, fig: f.fig, sp: 1, pts: 2, k: z.key };
    };
    return { f1: mkItem('P1', 'EC', true), f2: mkItem('P2', null, true), p1: mkItem('P1', null, false), p2: mkItem('P2', null, false) };
  };

  /* ================================================================
     7　平行線と線分の比（3 本の平行線）（図あり）
     ================================================================ */
  const hLab = (a, b, s, side) => DK.dim(a, b, s, ((b[1] - a[1]) * side > 0 ? 1 : -1) * 0.7, { hz: true });
  const linesFig = (z) => {
    const { a, b, c, d } = z, L1 = a + b, L2 = c + d, sn = (x) => Math.sin((x * Math.PI) / 180), cot = (x) => 1 / Math.tan((x * Math.PI) / 180);
    const th = z.th, th2 = (Math.asin((sn(th) * L1) / L2) * 180) / Math.PI, H = L1 * sn(th);
    chkOk(Math.abs(L2 * sn(th2) - H) < 1e-6, '平行線の幅');
    const P1 = [0, H], P3 = [H * cot(th), 0], P2 = G2.lerp(P1, P3, a / L1), gx = P3[0] + 0.45 * H + (z.left ? H * cot(th2) : 0);
    const Q1 = [gx, H], Q3 = [gx + (z.left ? -1 : 1) * H * cot(th2), 0], Q2 = G2.lerp(Q1, Q3, c / L2), k = 4.1 / H;
    const M = {}; Object.entries({ P1, P2, P3, Q1, Q2, Q3 }).forEach(([key, p]) => { M[key] = G2.mul(p, k); });
    chkOk(Math.abs(G2.dist(P1, P2) - a) < 1e-6 && Math.abs(G2.dist(P2, P3) - b) < 1e-6 && Math.abs(G2.dist(Q1, Q2) - c) < 1e-6 && Math.abs(G2.dist(Q2, Q3) - d) < 1e-6 && Math.abs(P2[1] - Q2[1]) < 1e-6, '平行線の図');
    const x0 = -0.5, x1 = Math.max(M.Q1[0], M.Q3[0]) + 1.5;
    const o = [[M.P1[1], 'ℓ'], [M.P2[1], 'm'], [M.Q3[1], 'n']].flatMap(([y, nm]) => [DK.seg([x0, y], [x1, y], { w: 1.3 }), DK.txt([x1 + 0.45, y + 0.05], nm, { sz: 16 })]);
    const lb = (i, v) => (i === z.pos ? 'x' : String(v));
    o.push(DK.seg(M.P1, M.P3, { w: 1.6 }), DK.seg(M.Q1, M.Q3, { w: 1.6 }), hLab(M.P1, M.P2, lb(0, a), -1), hLab(M.P2, M.P3, lb(1, b), -1), hLab(M.Q1, M.Q2, lb(2, c), 1), hLab(M.Q2, M.Q3, lb(3, d), 1));
    return FIT(o, 165, 0.4);
  };
  MK.par_lines = (r) => {
    /* 比の候補（【例】の 4：6＝10：15 と同じ比 2：3 は使わない）。1 つの大問の中で同じ比は 2 回使わない（uniq の k） */
    const RA = [[1, 2], [3, 4], [3, 5], [4, 5]], RP = RA;
    const why = '【考え方】平行な 3 本の直線が 2 つの直線と交わるとき，対応する線分の比は等しい。（左の比）＝（右の比）。';
    const draw = (list, pos) => () => {
      /* 左の線分の全体 a+b と右の全体 c+d を同じ縮尺でかくため，右の傾き th2 から左の傾き th を決める（sin th × (a+b) ＝ sin th2 × (c+d)） */
      const z = tryUntil(() => { const [m, n] = flip(r, r.pick(list)), s = r.int(1, 5), t = r.int(1, 5), th2 = r.int(42, 80);
        return { m, n, s, t, a: m * s, b: n * s, c: m * t, d: n * t, th2, sth: (Math.sin((th2 * Math.PI) / 180) * (m + n) * t) / ((m + n) * s), left: r.chance(0.4) }; },
      (q) => q.s !== q.t && (q.m + q.n) * Math.max(q.s, q.t) <= 30 && Math.max(q.a, q.b, q.c, q.d) <= 20 && new Set([q.a, q.b, q.c, q.d]).size === 4
        && ![q.a, q.b, q.c, q.d].every((x) => [4, 6, 10, 15].includes(x)) && q.sth <= 0.96 && q.sth >= 0.55, 3000);
      z.th = (Math.asin(z.sth) * 180) / Math.PI;
      z.v = [z.a, z.b, z.c, z.d]; z.pos = pos === undefined ? r.int(0, 3) : pos;
      z.k = `${Math.min(z.m, z.n)}/${Math.max(z.m, z.n)}`;
      return z;
    };
    const part = (z) => { /* 比がわかっている組と，x のある組 */
      const left = z.pos >= 2, kn = left ? [z.a, z.b] : [z.c, z.d], un = left ? [z.c, z.d] : [z.a, z.b], xi = (left ? z.pos - 2 : z.pos), uk = un[1 - xi];
      return { kn, un, xi, uk, rc: rcross(z.m, z.n, uk, xi), knName: left ? '左' : '右', unName: left ? '右' : '左' };
    };
    const ex = (z) => { const p = part(z);
      return `${why}\n${p.knName}の比は ${p.kn[0]}：${p.kn[1]}＝${z.m}：${z.n}\n${p.unName}の比も ${z.m}：${z.n} だから ${p.rc.txt}＝${z.m}：${z.n}\n$${p.rc.l1}$，$${p.rc.l2}$，$x=${p.rc.ans}$`; };
    const f = (pos) => () => { const z = draw(RA, pos)(), p = part(z);
      /* 1 行目の □ の答え（簡単な比）を 2 行目に書かない：2 行目も □ にする */
      return { q: `${p.knName}の比は ${p.kn[0]}：${p.kn[1]}＝$\\ana$：$\\ana$\n${p.unName}の比も同じだから ${p.rc.txt}＝$\\ana$：$\\ana$\n$${p.rc.fill}$，$x=\\ana$`,
        a: seq(z.m, z.n, z.m, z.n, z.n, z.m, p.rc.ans), e: ex(z), fig: linesFig(z), sp: 2, pts: 2, k: z.k }; };
    const pr = (pos) => () => { const z = draw(RP, pos)(), p = part(z);
      return { q: '$x=\\anaw$', a: `$x=${p.rc.ans}$`, e: `${ex(z)}\nよって $x=${p.rc.ans}$`, fig: linesFig(z), sp: 1, pts: 2, k: z.k }; };
    return { f1: f(undefined), p1: pr(undefined), p2: pr(undefined) };
  };

  /* ================================================================
     8　中点連結定理
     ================================================================ */
  const midFig = (r) => {
    const w = 6, be = r.int(52, 72), ga = r.int(50, 68), [A, B, C] = cTriByAngles([0, 0], [w, 0], be, ga), M = G2.mid(A, B), N = G2.mid(A, C), c = cenOf([A, B, C]);
    return FIT([DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.seg(M, N, { w: 1.5 }), DK.seg(A, M, { w: 0.01, mk: 't1' }), DK.seg(M, B, { w: 0.01, mk: 't1' }), DK.seg(A, N, { w: 0.01, mk: 't2' }), DK.seg(N, C, { w: 0.01, mk: 't2' }),
      vlab(A, 'A', c), vlab(B, 'B', c), vlab(C, 'C', c), vlab(M, 'M', c, 14), vlab(N, 'N', c, 14)], 108, 0.4);
  };
  MK.mid = (r) => {
    const nu = {};
    const pick = (key, g, ban) => { nu[key] = nu[key] || ban.slice(); const v = tryUntil(g, (x) => !nu[key].includes(x), 400); nu[key].push(v); return v; };
    const why = '【考え方】M，N は AB，AC の中点だから，中点連結定理 MN∥BC，MN＝$\\frac{1}{2}$BC が使える。';
    const mn = () => pick('mn', () => r.int(2, 10), [5, 4]);
    const f1 = () => { const bc = 2 * mn();
      return { q: `BC＝${bc} cm のとき\nMN＝$${bc}\\div\\ana=\\ana$ cm`, a: seq(2, bc / 2), e: `${why}\nMN は BC の半分だから，MN＝${bc}÷2＝${bc / 2} cm`, sp: 2, pts: 2, k: `bc${bc}` }; };
    const f2 = () => { const m = mn();
      return { q: `MN＝${m} cm のとき\nBC＝$${m}\\times\\ana=\\ana$ cm`, a: seq(2, 2 * m), e: `${why}\nBC は MN の 2 倍だから，BC＝${m}×2＝${2 * m} cm`, sp: 2, pts: 2, k: `mn${m}` }; };
    const p1 = () => { const bc = 2 * mn();
      return { q: `BC＝${bc} cm のとき　MN＝$\\anaw$ cm`, a: `${bc / 2} cm`, e: `${why}\nMN は BC の半分だから，MN＝${bc}÷2＝${bc / 2} cm`, sp: 2, pts: 2, k: `bc${bc}` }; };
    const p2 = () => { const m = mn();
      return { q: `MN＝${m} cm のとき　BC＝$\\anaw$ cm`, a: `${2 * m} cm`, e: `${why}\nBC は MN の 2 倍だから，BC＝${m}×2＝${2 * m} cm`, sp: 2, pts: 2, k: `mn${m}` }; };
    const angs = r.shuffle([['B', 'AMN'], ['C', 'ANM']]);
    const pa = (i) => () => { const [v, w] = angs[i], x = pick('ang', () => r.int(40, 80), [55]);
      return { q: `$\\angle ${v}=${x}°$ のとき　$\\angle ${w}=\\anaw$`, a: `$\\angle ${w}=${x}°$`,
        e: `【考え方】MN∥BC だから，同位角は等しい。\n$\\angle ${w}$ と $\\angle ${v}$ は，MN∥BC の同位角だから $\\angle ${w}=\\angle ${v}=${x}°$`, sp: 2, pts: 2, k: `ang${v}${x}` }; };
    return { fig: midFig(r), f1, f2, p1, p2, p3: pa(0), p4: pa(1) };
  };

  /* ================================================================
     9・10　面積比・体積比（相似比の 2 乗・3 乗）
     ================================================================ */
  const powStep = (pw) => (r) => {
    const unitC = pw === 2 ? 'cm²' : 'cm³', nameR = pw === 2 ? '面積' : '体積', pwTx = pw === 2 ? '2 乗' : '3 乗', sq = (x) => x ** pw;
    /* LA：穴うめ（面積比・体積比だけ），LB：穴うめ（面積・体積を求める），LP：練習で面積・体積を求める，LC：比だけ（1 をふくむ）。【例】の比（3：4，5：6／1：2，4：5）は使わない */
    const LA = pw === 2 ? [[2, 5], [3, 5]] : [[2, 3], [2, 5]], LB = pw === 2 ? [[2, 3], [4, 5]] : [[3, 4], [3, 5]];
    const LP = pw === 2 ? [[2, 3], [2, 5], [3, 5], [4, 5]] : [[2, 3], [2, 5], [3, 4], [3, 5]];
    const LC = pw === 2 ? [[1, 2], [1, 3], [1, 4], [2, 3], [2, 5], [3, 5], [4, 5]] : [[1, 3], [1, 4], [2, 3], [2, 5], [3, 4], [3, 5]];
    const why = `【考え方】${nameR}比は，相似比の ${pwTx}。`;
    const exp = (x) => `$${x}^{${pw}}$`;
    const maxV = pw === 2 ? 120 : 400;
    const drawRatio = (list, ban) => () => tryUntil(() => flip(r, r.pick(list)), (p) => !ban.some((b) => (b[0] === p[0] && b[1] === p[1]) || (b[0] === p[1] && b[1] === p[0])));
    const BAN = pw === 2 ? [[3, 4], [5, 6]] : [[1, 2], [4, 5]];
    const keyR = (p) => `${Math.min(...p)}/${Math.max(...p)}`;
    const f1 = () => { const [m, n] = drawRatio(LA, BAN)();
      return { q: `相似比が ${m}：${n} のとき\n${nameR}比は ${exp(m)}：${exp(n)}＝$\\ana$：$\\ana$`, a: seq(sq(m), sq(n)), e: `${why}\n${exp(m)}：${exp(n)}＝${sq(m)}：${sq(n)}`, sp: 2, pts: 2, k: keyR([m, n]) }; };
    /* 面積（体積）を求める問題：T1 の面積が m²·s，T2 が n²·s。どちらかが与えられ，もう一方を x とする */
    const prob = (list, fill) => () => {
      const [m, n] = drawRatio(list, BAN)(), s = tryUntil(() => r.int(1, pw === 2 ? 4 : 2), (x) => sq(Math.max(m, n)) * x <= maxV), unk1 = r.chance(0.5);
      const S1 = sq(m) * s, S2 = sq(n) * s, X = unk1 ? S1 : S2, K = unk1 ? S2 : S1, rc = rcross(sq(m), sq(n), K, unk1 ? 0 : 1);
      chkEq(rc.ans, X, `${nameR}の求め方`);
      const T1 = pw === 2 ? '△ABC' : '立体 P', T2 = pw === 2 ? '△DEF' : '立体 Q', op = pw === 2 ? `${T1}∽${T2} で` : '相似な 2 つの立体 P，Q で';
      const given = unk1 ? T2 : T1, ask = unk1 ? T1 : T2;
      const e = `${why}\n${nameR}比＝${exp(m)}：${exp(n)}＝${sq(m)}：${sq(n)}\n${ask} の${nameR}を $x$ ${unitC} とすると ${rc.txt}＝${sq(m)}：${sq(n)}\n$${rc.l1}$，$${rc.l2}$，$x=${rc.ans}$`;
      const q0 = `${op}，相似比は ${m}：${n}，${given} の${nameR}は ${K} ${unitC}`;
      if (fill) return { q: `${q0}\n${nameR}比は ${exp(m)}：${exp(n)}＝$\\ana$：$\\ana$\n${ask} の${nameR}を $x$ とすると　${rc.txt}＝${nameR}比\n$${rc.fill}$，$x=\\ana$`,
        a: seq(sq(m), sq(n), sq(n), sq(m), rc.ans), e, sp: 2, pts: 2, k: keyR([m, n]) };
      return { q: `${q0}。\n${ask} の${nameR}を求めなさい。`, a: `$${rc.ans}$ ${unitC}`, e: `${e}\nよって ${rc.ans} ${unitC}`, sp: 10, pts: 2, k: keyR([m, n]) };
    };
    const p1 = () => { const [m, n] = drawRatio(LC, BAN)();
      return { q: `相似比が ${m}：${n} のとき，${nameR}比を求めなさい。`, a: `${sq(m)}：${sq(n)}`, e: `${why}\n${exp(m)}：${exp(n)}＝${sq(m)}：${sq(n)}`, sp: 10, pts: 2, k: keyR([m, n]) }; };
    const p3 = () => { const [m, n] = drawRatio(LC, BAN)();
      const ws = pw === 2 ? `${m}×${m}＝${sq(m)}，${n}×${n}＝${sq(n)}` : `${m}×${m}×${m}＝${sq(m)}，${n}×${n}×${n}＝${sq(n)}`;
      return { q: `相似な 2 つの${pw === 2 ? '図形' : '立体'}の${nameR}比が ${sq(m)}：${sq(n)} のとき，相似比を求めなさい。`, a: `${m}：${n}`, e: `${why}\nだから，${pwTx}して ${sq(m)} と ${sq(n)} になる数を探す。\n${ws} だから，相似比は ${m}：${n}`, sp: 10, pts: 2, k: keyR([m, n]) }; };
    return { f1, f2: prob(LB, true), p1, p2: prob(LP, false), p3, p4: prob(LP, false) };
  };
  MK.area = powStep(2);
  MK.vol = powStep(3);

  /* ============ ステップ（大問） ============ */
  const ORD = ['f1', 'f2', 'p1', 'p2', 'p3', 'p4'];
  const step = (id, name, kw, h, key, ord) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kw,
    gen(r) {
      const m = MK[key](r), res = { instr: h, grid: 2, items: uniq((ord || ORD).map((o) => m[o])) };
      if (m.fig) res.fig = m.fig;
      return res;
    } });

  step('kiso3_soji_corr', '相似な図形の対応する頂点・辺・角', '相似 ∽ 対応する頂点 対応する辺 対応する角',
    head('右の図で，△ABC∽△DEF です。対応する頂点・辺・角を答えましょう。',
      '∽ の記号は，対応する頂点を同じ順にならべて書く。対応する角は等しい。',
      '△PQR∽△STU のとき　P→S，Q→T，R→U\n辺 PQ に対応する辺は辺 ST\n$\\angle P=65°$ のとき　$\\angle S=65°$'),
    'corr');

  step('kiso3_soji_ratio', '相似比を求める', '相似比 対応する辺 比',
    head('相似比を求めましょう。',
      '相似比は，対応する辺の長さの比。できるだけ簡単な整数の比に直す。',
      '△PQR∽△STU で，PQ＝4 cm，ST＝6 cm のとき\n相似比は PQ：ST＝4：6＝2：3'),
    'ratio');

  step('kiso3_soji_prop', '比例式を解く', '比例式 外側 内側 x',
    head('比例式を解きましょう。',
      '比例式 $a$：$b$＝$c$：$d$ では，外側どうしの積＝内側どうしの積（$a\\times d=b\\times c$）。\n$x$ を求めるには，この式をつくって解く。',
      '3：4＝9：$x$ のとき　$3\\times x=4\\times 9$，$3x=36$，$x=12$'),
    'prop', ['f1', 'f2', 'p1', 'p3']);

  step('kiso3_soji_len', '相似な図形の辺の長さを求める', '相似 辺の長さ 相似比 比例式 x',
    head('右の図で，△ABC∽△DEF です。長さの単位は cm です。$x$ の値を求めましょう。',
      '相似比を求め，対応する辺の比が相似比に等しいことを使って，比例式で $x$ を求める。',
      '△PQR∽△STU で，PQ＝6，ST＝9，QR＝8，TU＝$x$ のとき\n6：9＝2：3 だから 8：$x$＝2：3，$8\\times 3=x\\times 2$，$x=12$'),
    'len', ['f1', 'f2', 'p1', 'p2']);

  step('kiso3_soji_cond', '三角形の相似条件', '相似条件 3組の辺の比 2組の辺の比とその間の角 2組の角',
    head('△ABC と △DEF について，相似になる条件を使いましょう。答えは ①〜③ の番号で書きます。',
      '相似条件は 3 つ。どれか 1 つで相似。①　3 組の辺の比がすべて等しい\n②　2 組の辺の比とその間の角がそれぞれ等しい　③　2 組の角がそれぞれ等しい',
      '△PQR と △STU で，$\\angle P=\\angle S=40°$，$\\angle Q=\\angle T=80°$ → 2 組の角が等しいから ③'),
    'cond', ['f1', 'f2', 'p1', 'p2']);

  step('kiso3_soji_par_tri', '三角形と線分の比（DE∥BC）', '平行線と線分の比 三角形 DE∥BC',
    head('右の図で，DE∥BC です。長さの単位は cm です。$x$ の値を求めましょう。',
      'DE∥BC ならば，AD：DB＝AE：EC，AD：AB＝DE：BC。AB は AD と DB の和。',
      'AD＝3，DB＝6，AE＝2 のとき　3：6＝2：EC より EC＝4\nAD＝3，DB＝6，BC＝12 のとき　AB＝3+6＝9，3：9＝DE：12 より DE＝4'),
    'par_tri', ['f1', 'f2', 'p1', 'p2']);

  step('kiso3_soji_par_lines', '平行線と線分の比（3 本の平行線）', '平行線と線分の比 3本の平行線 ℓ∥m∥n',
    head('右の図で，$\\ell$∥$m$∥$n$ です。長さの単位は cm です。$x$ の値を求めましょう。',
      '平行な 3 本の直線が 2 つの直線と交わるとき，対応する線分の比は等しい。',
      '左が 4 と 6，右が 10 と $x$ のとき　4：6＝10：$x$ より $4\\times x=6\\times 10$，$x=15$'),
    'par_lines', ['f1', 'p1', 'p2']);

  step('kiso3_soji_mid', '中点連結定理', '中点連結定理 中点 平行 半分',
    head('M，N は辺 AB，AC の中点です。長さや角を求めましょう。',
      'MN∥BC，MN＝$\\frac{1}{2}$BC。平行線の同位角は等しい。',
      '△PQR で，S，T が PQ，PR の中点　$\\angle Q=55°$ なら $\\angle PST=55°$\nQR＝10 cm なら ST＝5 cm，ST＝4 cm なら QR＝8 cm'),
    'mid', ['f1', 'f2', 'p1', 'p3']);

  step('kiso3_soji_area', '相似な図形の面積比', '相似 面積比 相似比 2乗',
    head('相似比と面積比の関係を使いましょう。',
      '相似比が $m$：$n$ のとき，面積比は $m^{2}$：$n^{2}$（相似比の 2 乗）。',
      '相似比 3：4 のとき　面積比は $3^{2}$：$4^{2}$＝9：16\n面積比 9：16 で小さい方が 18 cm² のとき　18：$x$＝9：16，$x=32$ cm²\n面積比 25：36 のとき　$5^{2}=25$，$6^{2}=36$ だから 相似比は 5：6'),
    'area', ['f1', 'f2', 'p2', 'p3']);

  step('kiso3_soji_vol', '相似な立体の体積比', '相似 体積比 相似比 3乗',
    head('相似比と体積比の関係を使いましょう。',
      '相似比が $m$：$n$ のとき，体積比は $m^{3}$：$n^{3}$（相似比の 3 乗）。',
      '相似比 1：2 のとき　体積比は $1^{3}$：$2^{3}$＝1：8\n体積比 1：8 で小さい方が 5 cm³ のとき　5：$x$＝1：8，$x=40$ cm³\n体積比 64：125 のとき　$4^{3}=64$，$5^{3}=125$ だから 相似比は 4：5'),
    'vol', ['f1', 'f2', 'p2', 'p3']);
})();
