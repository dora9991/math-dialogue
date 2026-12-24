/* ================================================================
   中3　相似な図形
   （図は長さ・角どおりにかく。検算は図を測って答えと照らす）
   ================================================================ */
'use strict';
/* 辺の長さ（両はしをむすぶ点線の弧と文字）。inside の点と反対側へふくらませる */
function cLab(a, b, s, inside, off) {
  const dx = b[0] - a[0], dy = b[1] - a[1], m = G2.mid(a, b), nr = [dy, -dx];
  const sg = inside && (inside[0] - m[0]) * nr[0] + (inside[1] - m[1]) * nr[1] > 0 ? -1 : 1;
  return DK.dim(a, b, s, sg * (off || 0.12));
}
const cCen = (P) => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
/* 3 辺 a=BC，b=CA，c=AB の三角形 [A,B,C]（B は原点，C は x 軸上，A は上） */
function cTriSides(a, b, c) { const x = (a * a + c * c - b * b) / (2 * a); return [[x, Math.sqrt(Math.max(0, c * c - x * x))], [0, 0], [a, 0]]; }
/* 点の組をまとめて k 倍・平行移動 */
const cMap = (M, f) => { const o = {}; Object.keys(M).forEach((k) => { o[k] = f(M[k]); }); return o; };
/* 図の大きさをそろえる：いちばん長い向きが size になるよう全体を拡大・縮小 */
function cNorm(M, size) {
  const ps = Object.values(M), w = Math.max(...ps.map((p) => p[0])) - Math.min(...ps.map((p) => p[0])), h = Math.max(...ps.map((p) => p[1])) - Math.min(...ps.map((p) => p[1]));
  const k = (size || 6) / Math.max(w, h * 1.1); return { M: cMap(M, (p) => G2.mul(p, k)), k };
}
const cRat = (a, b) => { const f = F(a).div(F(b)); return `${f.n}：${f.d}`; };
const cNum = (v) => { const f = F(v); return decStr(f) && f.d <= 10 ? decStr(f) : tx(f); };
const cTri3 = (T) => T.join('');
/* ×（分数）。分母が 1 なら整数で書く */
const cTimes = (n, d) => (d === 1 ? `\\times ${n}` : `\\times \\frac{${n}}{${d}}`);
/* 線分 a–b の長さを，左（side=-1）か右（side=1）の側へふくらむ弧で表す（平行線にはさまれた線分など，置く側を左右で決めたいとき） */
function cHLab(a, b, s, side) { return DK.dim(a, b, s, ((b[1] - a[1]) * side > 0 ? 1 : -1) * 0.7, { hz: true }); }
/* 三角形の 3 つの角がすべて lo°〜hi° か（図が見やすい形か） */
const cAngOK = (P, lo, hi) => [0, 1, 2].every((i) => { const a = G2.ang(P[i], P[(i + 1) % 3], P[(i + 2) % 3]); return a >= lo && a <= (hi || 180); });
const C3_SIMC = { sss: '3 組の辺の比がすべて等しい', sas: '2 組の辺の比とその間の角がそれぞれ等しい', aa: '2 組の角がそれぞれ等しい' };

/* ---- 相似比と辺・角 ---- */
T({ id: 'soji_ratio', kind: 'block', unit: 'soji', name: '相似な三角形の相似比・辺・角', level: 1, kw: '相似 相似比 対応する辺 対応する角 記号 ∽',
  gen(r) {
    const [m, n] = r.pick([[2, 3], [3, 4], [3, 5], [4, 5], [5, 4], [4, 3], [3, 2], [5, 3]]), flip = r.chance(0.4);
    let M, objs, items;
    const place = (A, B, C, D, E, Fp, gap, size) => {
      /* △DEF は右にならべる（ときどき左右を反転） */
      const w1 = Math.max(A[0], B[0], C[0]) - Math.min(A[0], B[0], C[0]), w2 = Math.max(D[0], E[0], Fp[0]) - Math.min(D[0], E[0], Fp[0]), sh = Math.max(A[0], B[0], C[0]) + (gap || 0.8) * Math.max(w1, w2) - Math.min(D[0], E[0], Fp[0]);
      const lo2 = Math.min(D[0], E[0], Fp[0]), hi2 = Math.max(D[0], E[0], Fp[0]), mv = (p) => [flip ? sh + lo2 + hi2 - p[0] : sh + p[0], p[1]];
      return cNorm({ A, B, C, D: mv(D), E: mv(E), F: mv(Fp) }, size || 8.5).M;
    };
    if (r.chance(0.5)) {
      const t = tryUntil(() => [r.int(2, 5), r.int(2, 5), r.int(2, 5)], (v) => new Set(v).size >= 2 && v[0] < v[1] + v[2] - 0.9 && v[1] < v[0] + v[2] - 0.9 && v[2] < v[0] + v[1] - 0.9 && cAngOK(cTriSides(v[0], v[1], v[2]), 28));
      const [ta, tb, tc] = t, [A, B, C] = cTriSides(m * ta, m * tb, m * tc), [D, E, Fp] = cTriSides(n * ta, n * tb, n * tc);
      M = place(A, B, C, D, E, Fp);
      const c1 = cCen([M.A, M.B, M.C]), c2 = cCen([M.D, M.E, M.F]);
      objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.poly([M.D, M.E, M.F], ['D', 'E', 'F'], 'soft', { w: 1.6 }),
        cLab(M.A, M.B, `${m * tc} cm`, c1), cLab(M.B, M.C, `${m * ta} cm`, c1), cLab(M.C, M.A, `${m * tb} cm`, c1), cLab(M.E, M.F, `${n * ta} cm`, c2), cLab(M.D, M.E, 'x cm', c2), cLab(M.F, M.D, 'y cm', c2)];
      items = [
        { q: '△ABC と △DEF の相似比を求めなさい。', a: `${m}：${n}`, sp: 8, pts: 3,
          e: `【考え方】相似比は，対応する辺の長さの比である。長さがわかっている辺どうしの比をとる。\n△ABC∽△DEF だから，辺 BC に対応する辺は辺 EF\nBC：EF＝${m * ta}：${n * ta}＝${m}：${n}\nよって ${m}：${n}` },
        { q: '$x$ の値を求めなさい。', a: `$x=${n * tc}$`, sp: 10, pts: 3,
          e: `【考え方】対応する辺の比は，すべて相似比に等しい。\n辺 AB に対応する辺は辺 DE で，相似比は ${m}：${n}\nAB：DE＝${m}：${n} より ${m * tc}：$x$＝${m}：${n}\n$${m}x=${m * tc}\\times ${n}$ より $x=${m * tc}\\times \\frac{${n}}{${m}}=${n * tc}$\nよって $x=${n * tc}$` },
        { q: '$y$ の値を求めなさい。', a: `$y=${n * tb}$`, sp: 10, pts: 3,
          e: `【考え方】対応する辺の比は，すべて相似比に等しい。\n辺 CA に対応する辺は辺 FD で，相似比は ${m}：${n}\nCA：FD＝${m}：${n} より ${m * tb}：$y$＝${m}：${n}\n$y=${m * tb}\\times \\frac{${n}}{${m}}=${n * tb}$\nよって $y=${n * tb}$` },
      ];
    } else {
      const o = tryUntil(() => ({ al: r.int(40, 85), be: r.int(35, 75) }), (z) => 180 - z.al - z.be >= 38 && Math.abs(z.al - z.be) >= 6 && Math.abs(180 - z.al - 2 * z.be) >= 6 && Math.abs(180 - 2 * z.al - z.be) >= 6);
      const { al, be } = o, ga = 180 - al - be, t = r.int(2, 4), [A, B, C] = cTriByAngles([0, 0], [m * t, 0], be, ga), [D, E, Fp] = cTriByAngles([0, 0], [n * t, 0], be, ga);
      M = place(A, B, C, D, E, Fp, 0.4, 10);   /* 角だけの図は三角形を大きくして，角の数が角の中に入るようにする */
      const c1 = cCen([M.A, M.B, M.C]), c2 = cCen([M.D, M.E, M.F]);
      /* 角の印は大きい方の三角形につけ，もう一方の三角形の角をたずねる */
      const big = m >= n, [P1, P2, P3, Q2, Q3] = big ? ['A', 'B', 'C', 'E', 'F'] : ['D', 'E', 'F', 'B', 'C'];
      objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.poly([M.D, M.E, M.F], ['D', 'E', 'F'], 'soft', { w: 1.6 }),
        cLab(M.B, M.C, `${m * t} cm`, c1), cLab(M.E, M.F, `${n * t} cm`, c2), cAng(M[P1], M[P2], M[P3], `${al}°`, 0.7), cAng(M[P2], M[P1], M[P3], `${be}°`, 0.7)];
      items = [
        { q: '△ABC と △DEF の相似比を求めなさい。', a: `${m}：${n}`, sp: 8, pts: 3,
          e: `【考え方】相似比は，対応する辺の長さの比である。長さがわかっている辺どうしの比をとる。\n△ABC∽△DEF だから，辺 BC に対応する辺は辺 EF\nBC：EF＝${m * t}：${n * t}＝${m}：${n}\nよって ${m}：${n}` },
        { q: `$\\angle ${Q2}$ の大きさを求めなさい。`, a: `$${be}°$`, sp: 8, pts: 3,
          e: `【考え方】相似な図形では，対応する角の大きさは等しい。\n△ABC∽△DEF だから，$\\angle ${Q2}$ に対応する角は $\\angle ${P2}$\n$\\angle ${P2}=${be}°$ だから $\\angle ${Q2}=\\angle ${P2}=${be}°$\nよって $${be}°$` },
        { q: `$\\angle ${Q3}$ の大きさを求めなさい。`, a: `$${ga}°$`, sp: 10, pts: 3,
          e: `【考え方】対応する角は等しい。$\\angle ${P3}$ は，三角形の内角の和が $180°$ であることを使って求める。\n△ABC∽△DEF だから，$\\angle ${Q3}$ に対応する角は $\\angle ${P3}$\n$\\angle ${P3}=180°-(${al}°+${be}°)=${ga}°$\nよって $\\angle ${Q3}=\\angle ${P3}=${ga}°$` },
      ];
    }
    return { instr: '右の図で，△ABC∽△DEF です。', fig: exFit(objs, [], 0.8, 330), items };
  } });

/* ---- 相似条件 ---- */
T({ id: 'soji_cond', unit: 'soji', name: '三角形の相似条件', level: 1, instr: '△ABC と △DEF が次の条件をみたすとき，2 つの三角形は相似であるといえますか。いえるときは，記号 ∽ を使って表し，そのときの相似条件を答えなさい。', grid: 1, sp: 12, pts: 4, rep: 2, kw: '相似条件 3組の辺の比 2組の辺の比とその間の角 2組の角 ∽',
  gen(r) {
    const perm = r.shuffle(['D', 'E', 'F']), s = { A: perm[0], B: perm[1], C: perm[2] }, [m, n] = r.pick([[1, 2], [2, 3], [3, 2], [2, 1], [3, 4], [2, 5], [4, 3]]), ok = r.chance(0.72), kind = r.pick(['sss', 'sas', 'aa']);
    const seg = (p, q) => [p, q].sort().join(''), ans = ok ? `いえる。△ABC∽△${s.A}${s.B}${s.C}（${C3_SIMC[kind]}）` : 'いえない';
    if (kind === 'sss') {
      const t = tryUntil(() => [r.int(2, 6), r.int(2, 6), r.int(2, 6)], (v) => new Set(v).size === 3 && v[0] < v[1] + v[2] - 0.9 && v[1] < v[0] + v[2] - 0.9 && v[2] < v[0] + v[1] - 0.9);
      const L = { AB: m * t[2], BC: m * t[0], CA: m * t[1] }, D2 = {};
      [['A', 'B', t[2]], ['B', 'C', t[0]], ['C', 'A', t[1]]].forEach(([p, q, v]) => { D2[seg(s[p], s[q])] = n * v; });
      if (!ok) { const k = r.pick(['DE', 'EF', 'DF']); D2[k] += r.pick([-1, 1]); }
      const prs = [['A', 'B', L.AB], ['B', 'C', L.BC], ['C', 'A', L.CA]].map(([p, q2, v]) => { const k2 = seg(s[p], s[q2]); return { t: `${p}${q2}：${s[p]}${s[q2]}＝${v}：${D2[k2]}＝${cRat(v, D2[k2])}`, rt: cRat(v, D2[k2]) }; });
      const same = prs.every((z) => z.rt === prs[0].rt);
      return { q: `AB＝${L.AB} cm，BC＝${L.BC} cm，CA＝${L.CA} cm，DE＝${D2.DE} cm，EF＝${D2.EF} cm，FD＝${D2.DF} cm`, a: ans,
        e: `【考え方】対応する 3 組の辺の比がすべて等しいかどうかを調べる。\n△ABC と △${s.A}${s.B}${s.C} で，対応する辺の比を求めると\n${prs[0].t}\n${prs[1].t}\n${prs[2].t}\n` + (same ? `3 組の辺の比がすべて等しいから，△ABC∽△${s.A}${s.B}${s.C}` : '3 組の辺の比が等しくないから，相似であるとはいえない') };
    }
    if (kind === 'sas') {
      const p = r.int(2, 6), q = tryUntil(() => r.int(2, 6), (v) => v !== p), al = r.int(35, 110), bad = r.chance(0.5);
      const e1 = seg(s.A, s.B), e2 = seg(s.A, s.C); let v1 = n * p, v2 = n * q, a2 = al;
      if (!ok) { if (bad) a2 = al + r.pick([-15, -10, 10, 15]); else v2 += r.pick([-1, 1]); }
      const r1 = cRat(m * p, v1), r2 = cRat(m * q, v2), eqR = r1 === r2, eqA = al === a2;
      return { q: `AB＝${m * p} cm，AC＝${m * q} cm，$\\angle A=${al}°$，${e1}＝${v1} cm，${e2}＝${v2} cm，$\\angle ${s.A}=${a2}°$`, a: ans,
        e: `【考え方】2 組の辺の比と，その間の角が等しいかどうかを調べる。対応する頂点は A→${s.A}，B→${s.B}，C→${s.C}。\nAB：${s.A}${s.B}＝${m * p}：${v1}＝${r1}\nAC：${s.A}${s.C}＝${m * q}：${v2}＝${r2}\n間の角は $\\angle A=${al}°$，$\\angle ${s.A}=${a2}°$\n` + (eqR && eqA ? `2 組の辺の比が等しく，その間の角も等しいから，△ABC∽△${s.A}${s.B}${s.C}` : eqR ? '辺の比は等しいが，間の角が等しくないから，相似であるとはいえない' : '辺の比が等しくないから，相似であるとはいえない') };
    }
    const al = r.int(35, 80), be = tryUntil(() => r.int(30, 80), (v) => v !== al && 180 - al - v >= 25 && 180 - al - v !== al && 180 - al - v !== v), ga = 180 - al - be;
    /* △DEF は，A に対応する頂点と C に対応する頂点の角を示す（1 つは計算してくらべる） */
    let g2 = ga; if (!ok) g2 = ga + r.pick([-10, -5, 5, 10]);
    const pair = [[s.A, al], [s.C, g2]].sort((x, y) => (x[0] < y[0] ? -1 : 1));
    return { q: `$\\angle A=${al}°$，$\\angle B=${be}°$，$\\angle ${pair[0][0]}=${pair[0][1]}°$，$\\angle ${pair[1][0]}=${pair[1][1]}°$`, a: ans,
      e: `【考え方】△ABC の 3 つめの角を求め，対応する 2 組の角がそれぞれ等しいかどうかを調べる。対応する頂点は A→${s.A}，B→${s.B}，C→${s.C}。\n$\\angle C=180°-(${al}°+${be}°)=${ga}°$\n$\\angle A=${al}°$ と $\\angle ${s.A}=${al}°$，$\\angle C=${ga}°$ と $\\angle ${s.C}=${g2}°$\n` + (ok ? `2 組の角がそれぞれ等しいから，△ABC∽△${s.A}${s.B}${s.C}` : '$\\angle C$ と対応する角が等しくないから，2 組の角が等しいとはいえず，相似であるとはいえない') };
  } });

/* ---- 三角形と比（DE∥BC） ---- */
T({ id: 'soji_parallel_tri', unit: 'soji', name: '三角形と比（DE∥BC）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '平行線と線分の比 三角形 DE∥BC 比 長さ',
  gen(r) {
    const o = tryUntil(() => ({ m: r.int(1, 4), n: r.int(1, 4), k: r.int(1, 3), j: r.int(1, 3), l: r.int(1, 3) }), (z) => gcd(z.m, z.n) === 1 && z.m !== z.n && z.k !== z.j && z.m / (z.m + z.n) >= 0.3 && z.m / (z.m + z.n) <= 0.7 && z.k < z.j + z.l && z.j < z.k + z.l && z.l < z.j + z.k && (z.m + z.n) * Math.max(z.k, z.j, z.l) <= 15 && cAngOK(cTriSides(z.l, z.j, z.k), 35));
    const { m, n, k, j, l } = o, s = m + n, [A, B, C] = cTriSides(s * l, s * j, s * k), t = m / s, D = G2.lerp(A, B, t), E = G2.lerp(A, C, t), { M } = cNorm({ A, B, C, D, E }, 6), c = cCen([M.A, M.B, M.C]);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.D, M.E, { w: 1.5, mk: 'p1' }), DK.seg(M.B, M.C, { w: 0.01, mk: 'p1' }), /* 2 つの辺の外側は長さの弧でうまるので，D，E の名前は台形 DBCE の中に，DE の長さは △ADE の中に置く */
      cPtIn(M.D, 'D', M.E, M.B), cPtIn(M.E, 'E', M.D, M.C),
      cLab(M.A, M.D, `${m * k} cm`, c), cLab(M.D, M.B, `${n * k} cm`, c), cLab(M.A, M.E, `${m * j} cm`, c), cLab(M.E, M.C, 'x cm', c), DK.dimTo(M.D, M.E, 'y cm', M.A), DK.dim(M.B, M.C, `${s * l} cm`, 0.7)];
    return { q: '右の図で，DE∥BC のとき，$x$，$y$ の値を求めなさい。',
      a: `$x=${n * j}$，$y=${m * l}$`, fig: exFit(objs, [], 0.8, 230),
      e: `【考え方】DE∥BC だから，三角形と比の定理 AD：AB＝AE：AC＝DE：BC，AD：DB＝AE：EC を使う。\nAD：DB＝AE：EC より ${m * k}：${n * k}＝${m * j}：$x$\n${m * k}：${n * k}＝${m}：${n} だから $x=${m * j}${cTimes(n, m)}=${n * j}$\nAB＝${m * k}+${n * k}＝${s * k}（cm）だから，AD：AB＝DE：BC より ${m * k}：${s * k}＝$y$：${s * l}\n${m}：${s}＝$y$：${s * l} だから $y=${s * l}\\times \\frac{${m}}{${s}}=${m * l}$\nよって $x=${n * j}$，$y=${m * l}$` };
  } });

/* ---- 平行線と線分の比（X 形） ---- */
T({ id: 'soji_parallel_x', unit: 'soji', name: '平行線と線分の比（交わる 2 直線）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '平行線と線分の比 AB∥CD 交点 比 長さ X形',
  gen(r) {
    const o = tryUntil(() => ({ m: r.int(2, 5), n: r.int(2, 5), k: r.int(1, 3), j: r.int(1, 3), l: r.int(1, 3) }), (z) => gcd(z.m, z.n) === 1 && z.m !== z.n && z.k !== z.j && Math.max(z.m, z.n) <= 2 * Math.min(z.m, z.n) && z.k < z.j + z.l && z.j < z.k + z.l && z.l < z.j + z.k && Math.max(z.m, z.n) * Math.max(z.k, z.j, z.l) <= 12 && cAngOK(cTriSides(z.l, z.j, z.k), 30) && G2.ang(...cTriSides(z.l, z.j, z.k)) >= 60);
    const { m, n, k, j, l } = o, [O0, A0, B0] = cTriSides(m * l, m * j, m * k);
    /* △OAB（OA=mk，OB=mj，AB=ml）を AB が上にくるよう置き，O を中心に -n/m 倍して C，D をとる */
    const O = [O0[0], -O0[1]], A = A0, B = B0, C = G2.add(O, G2.mul(G2.sub(B, O), -n / m)), D = G2.add(O, G2.mul(G2.sub(A, O), -n / m)), { M } = cNorm({ A, B, C, D, O }, 6);
    const c1 = cCen([M.O, M.A, M.B]), c2 = cCen([M.O, M.C, M.D]);
    const objs = [DK.seg(M.A, M.B, { w: 1.6, mk: 'p1' }), DK.seg(M.C, M.D, { w: 1.6, mk: 'p1' }), DK.seg(M.A, M.D, { w: 1.6 }), DK.seg(M.B, M.C, { w: 1.6 }),
      DK.pt(M.A, 'A', 'nw'), DK.pt(M.B, 'B', 'ne'), DK.pt(M.C, 'C', 'sw'), DK.pt(M.D, 'D', 'se'), DK.pt(M.O, '', 'n'), DK.txt(G2.add(M.O, [0, m >= n ? 0.72 : -0.72]), 'O', { sz: 16 }),
      cLab(M.O, M.A, `${m * k} cm`, c1), cLab(M.O, M.B, `${m * j} cm`, c1), cLab(M.A, M.B, `${m * l} cm`, c1), cLab(M.O, M.D, `${n * k} cm`, c2), cLab(M.O, M.C, 'x cm', c2), cLab(M.C, M.D, 'y cm', c2)];
    return { q: '右の図で，AB∥CD のとき，$x$，$y$ の値を求めなさい。',
      a: `$x=${n * j}$，$y=${n * l}$`, fig: exFit(objs, [], 0.8, 230),
      e: `【考え方】AB∥CD より △OAB∽△ODC になることを使い，対応する辺の比で $x$，$y$ を求める。\nAB∥CD で錯角は等しいから $\\angle OAB=\\angle ODC$，$\\angle OBA=\\angle OCD$\n2 組の角がそれぞれ等しいから △OAB∽△ODC\n相似比は OA：OD＝${m * k}：${n * k}＝${m}：${n}\nOB：OC＝${m}：${n} より $x=${m * j}${cTimes(n, m)}=${n * j}$\nAB：DC＝${m}：${n} より $y=${m * l}${cTimes(n, m)}=${n * l}$\nよって $x=${n * j}$，$y=${n * l}$` };
  } });

/* ---- 平行線と線分の比（3 本の平行線） ---- */
T({ id: 'soji_parallel_lines', unit: 'soji', name: '平行線と線分の比（3 本の平行線）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '平行線と線分の比 3本の平行線 ℓ∥m∥n 比 長さ',
  gen(r) {
    /* 1 本目の直線の傾き th1，2 本目は長さの比 s2/s1 から決まる（sin th2 = sin th1 × s1/s2） */
    const sn = (d) => Math.sin((d * Math.PI) / 180), [pq, ss] = tryUntil(() => [r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [3, 4], [4, 3]]), r.pick([[3, 4], [4, 5], [4, 3], [5, 4], [5, 6], [6, 5]])], (v) => (v[0][0] + v[0][1]) * Math.max(...v[1]) <= 24);
    const o = tryUntil(() => { const z = { s1: ss[0], s2: ss[1], th: r.int(45, 84), left: r.chance(0.4) }; z.th2 = (Math.asin(Math.min(1, (sn(z.th) * z.s1) / z.s2)) * 180) / Math.PI; return z; }, (z) => (sn(z.th) * z.s1) / z.s2 < 0.998 && z.th2 >= 42 && z.th2 <= 86, 2000);
    const { s1, s2, th, th2, left } = o, [p, q] = pq, a = p * s1, b = q * s1, c = p * s2, x = q * s2, top = (a + b) * sn(th), cot = (d) => 1 / Math.tan((d * Math.PI) / 180);
    const P1 = [0, top], P3 = [top * cot(th), 0], P2 = G2.lerp(P1, P3, a / (a + b)), gx = P3[0] + 0.45 * top + (left ? top * cot(th2) : 0);
    const Q1 = [gx, top], Q3 = [gx + (left ? -1 : 1) * top * cot(th2), 0], Q2 = G2.lerp(Q1, Q3, c / (c + x)), k = 4.2 / top;
    const M = cMap({ P1, P2, P3, Q1, Q2, Q3 }, (v) => G2.mul(v, k)), x0 = -0.5, x1 = Math.max(M.Q1[0], M.Q3[0]) + 0.9, mid = G2.mid(M.P2, M.Q2);
    const objs = [[M.P1[1], 'ℓ'], [M.P2[1], 'm'], [M.Q3[1], 'n']].flatMap(([y, nm]) => [DK.seg([x0, y], [x1, y], { w: 1.3 }), DK.txt([x1 + 0.45, y + 0.05], nm, { sz: 16 })]);
    objs.push(DK.seg(M.P1, M.P3, { w: 1.6 }), DK.seg(M.Q1, M.Q3, { w: 1.6 }), cHLab(M.P1, M.P2, `${a} cm`, -1), cHLab(M.P2, M.P3, `${b} cm`, -1));
    const sum = r.chance(0.4);
    if (sum) {
      const lr = (P, Q) => [G2.add(P, [-1, 0]), G2.add(P, [1, 0]), Q];
      objs.push(cPtG(M.Q1, 'P', lr(M.Q1, M.Q2)), cPtG(M.Q2, 'Q', lr(M.Q2, M.Q1).concat([M.Q3])), cPtG(M.Q3, 'R', lr(M.Q3, M.Q2)), cHLab(M.Q2, M.Q3, 'x cm', 1));
      return { q: `右の図で，$\\ell$∥$m$∥$n$，PR＝${c + x} cm のとき，$x$ の値を求めなさい。`, a: `$x=${x}$`, fig: exFit(objs, [], 0.8, 240),
        e: `【考え方】平行な 3 直線が 2 つの直線と交わるとき，対応する線分の比は等しい。\n左の直線上の比は ${a}：${b}＝${p}：${q} だから，右の直線でも PQ：QR＝${p}：${q}\nQR は PR の $\\frac{${q}}{${p + q}}$ にあたるから\n$x=${c + x}\\times \\frac{${q}}{${p + q}}=${x}$\nよって $x=${x}$` };
    }
    objs.push(cHLab(M.Q1, M.Q2, `${c} cm`, 1), cHLab(M.Q2, M.Q3, 'x cm', 1));
    return { q: '右の図で，$\\ell$∥$m$∥$n$ のとき，$x$ の値を求めなさい。', a: `$x=${x}$`, fig: exFit(objs, [], 0.8, 240),
      e: `【考え方】平行な 3 直線が 2 つの直線と交わるとき，対応する線分の比は等しい。\n左の直線上の比 ${a}：${b} が，右の直線上の比 ${c}：$x$ に等しいから\n${a}：${b}＝${c}：$x$\n$${a}x=${b}\\times ${c}$ より $x=${c}\\times \\frac{${b}}{${a}}=${x}$\nよって $x=${x}$` };
  } });

/* ---- 中点連結定理 ---- */
T({ id: 'soji_midpoint', unit: 'soji', name: '中点連結定理', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '中点連結定理 中点 平行 半分 四角形 周の長さ',
  gen(r) {
    if (r.chance(0.55)) {
      const bc = 2 * r.int(3, 8), be = r.int(48, 72), ga = r.int(45, 70), [A, B, C] = cTriByAngles([0, 0], [bc, 0], be, ga), Mm = G2.mid(A, B), Nn = G2.mid(A, C), { M } = cNorm({ A, B, C, Mm, Nn }, 6), c = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.Mm, M.Nn, { w: 1.5 }), DK.seg(M.A, M.Mm, { w: 0.01, mk: 't1' }), DK.seg(M.Mm, M.B, { w: 0.01, mk: 't1' }), DK.seg(M.A, M.Nn, { w: 0.01, mk: 't2' }), DK.seg(M.Nn, M.C, { w: 0.01, mk: 't2' }),
        DK.pt(M.Mm, 'M', 'w'), DK.pt(M.Nn, 'N', 'e'), DK.dim(M.B, M.C, `${bc} cm`, 0.7), cLab(M.Mm, M.Nn, 'x cm', M.A, 0.12), cAng(M.B, M.A, M.C, `${be}°`, 0.8), cAng(M.Mm, M.A, M.Nn, 'y', 0.6)];
      return { q: '右の図の △ABC で，点 M，N はそれぞれ辺 AB，AC の中点です。$x$ の値と $\\angle y$ の大きさを求めなさい。',
        a: `$x=${bc / 2}$，$\\angle y=${be}°$`, fig: exFit(objs, [], 0.8, 220),
        e: `【考え方】M，N は AB，AC の中点だから，中点連結定理（MN∥BC，MN＝$\\frac{1}{2}$BC）を使う。\nMN＝$\\frac{1}{2}$BC だから $x=${bc}\\div 2=${bc / 2}$\nMN∥BC だから，同位角は等しく $\\angle AMN=\\angle ABC$\n$\\angle ABC=${be}°$ だから $\\angle y=${be}°$\nよって $x=${bc / 2}$，$\\angle y=${be}°$` };
    }
    const d1 = 2 * r.int(3, 7), d2 = 2 * r.int(3, 7), t = r.int(35, 65) / 100, u = r.int(30, 70) / 100, th = r.int(55, 85);
    /* 対角線 AC（横）と BD（th°）が点 X で交わる四角形 */
    const A = [0, 0], C = [d1, 0], X = G2.lerp(A, C, t), dv = G2.dir(th), B = G2.add(X, G2.mul(dv, -d2 * u)), D = G2.add(X, G2.mul(dv, d2 * (1 - u)));
    const P = G2.mid(A, B), Q = G2.mid(B, C), R2 = G2.mid(C, D), S = G2.mid(D, A), { M } = cNorm({ A, B, C, D, P, Q, R: R2, S }, 6);
    const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(M.A, M.C, { dash: true, w: 1 }), DK.seg(M.B, M.D, { dash: true, w: 1 }), DK.poly([M.P, M.Q, M.R, M.S], [], 'soft', { w: 1.4 }),
      DK.pt(M.P, 'P', 'auto'), DK.pt(M.Q, 'Q', 'auto'), DK.pt(M.R, 'R', 'auto'), DK.pt(M.S, 'S', 'auto')];
    return { q: `右の四角形 ABCD で，点 P，Q，R，S はそれぞれ辺 AB，BC，CD，DA の中点です。対角線 AC＝${d1} cm，BD＝${d2} cm のとき，四角形 PQRS の周の長さを求めなさい。`,
      a: `${d1 + d2} cm`, fig: exFit(objs, [], 1, 220),
      e: `【考え方】対角線 AC，BD で四角形を三角形に分け，それぞれで中点連結定理を使う。\n△ABC で，P，Q は AB，BC の中点だから PQ＝$\\frac{1}{2}$AC＝${d1 / 2} cm。△CDA でも SR＝$\\frac{1}{2}$AC＝${d1 / 2} cm\n△ABD で，P，S は AB，DA の中点だから PS＝$\\frac{1}{2}$BD＝${d2 / 2} cm。△CBD でも QR＝${d2 / 2} cm\n周の長さは $(${d1 / 2}+${d2 / 2})\\times 2=${d1 + d2}$（cm）\nよって ${d1 + d2} cm` };
  } });

/* ---- 相似な三角形を見つける ---- */
T({ id: 'soji_find_tri', kind: 'block', unit: 'soji', name: '相似な三角形を見つけて長さを求める', level: 2, kw: '相似 相似な三角形 相似条件 2組の角 長さ 直角三角形 垂線',
  gen(r) {
    if (r.chance(0.5)) {
      /* ∠ADE＝∠ACB（●）：△ADE∽△ACB */
      const o = tryUntil(() => { const [u, v] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5]]); return { u, v, b1: r.int(2, 5), c1: r.int(2, 5), A0: r.int(50, 80) }; }, (z) => z.v * z.c1 - z.u * z.b1 >= 1 && z.v * z.b1 - z.u * z.c1 >= 1 && z.b1 !== z.c1 && z.v * Math.max(z.b1, z.c1) <= 16 && [(z.u * z.b1) / (z.v * z.c1), (z.u * z.c1) / (z.v * z.b1)].every((t) => t >= 0.3 && t <= 0.65));
      const { u, v, b1, c1, A0 } = o, AC = v * b1, AB = v * c1, AD = u * b1, AE = u * c1, A = [0, 0], B = G2.pr(A, AB, -90 - A0 / 2 - 8), C = G2.pr(A, AC, -90 + A0 / 2 - 8), D = G2.lerp(A, B, AD / AB), E = G2.lerp(A, C, AE / AC);
      const { M } = cNorm({ A, B, C, D, E }, 6), c = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.D, M.E, { w: 1.5 }), cPtG(M.D, 'D', [M.A, M.B, M.E]), cPtG(M.E, 'E', [M.A, M.C, M.D]), cAng(M.D, M.A, M.E, '●', 0.6), cAng(M.C, M.A, M.B, '●', 0.7),
        cLab(M.A, M.D, `${AD} cm`, c), cLab(M.D, M.B, 'x cm', c), cLab(M.A, M.E, `${AE} cm`, c), cLab(M.E, M.C, `${AC - AE} cm`, c)];
      return { instr: '右の図で，$\\angle ADE=\\angle ACB$ です。', fig: exFit(objs, [], 0.8, 230),
        items: [
          { q: '相似な三角形の組を，記号 ∽ を使って表しなさい。また，そのときの相似条件を答えなさい。', a: `△ADE∽△ACB（${C3_SIMC.aa}）`, sp: 10, pts: 4,
            e: `【考え方】等しい角を見つけて，2 組の角がそれぞれ等しい三角形を探す。\n△ADE と △ACB で，仮定から $\\angle ADE=\\angle ACB$\n$\\angle A$ は共通\n2 組の角がそれぞれ等しいから △ADE∽△ACB\n（対応する頂点は A→A，D→C，E→B の順）` },
          { q: '$x$ の値を求めなさい。', a: `$x=${AB - AD}$`, sp: 14, pts: 5,
            e: `【考え方】△ADE∽△ACB の対応する辺の比から AB を求め，$x$＝AB－AD とする。\nAC＝AE＋EC＝${AE}＋${AC - AE}＝${AC}（cm）\nAD：AC＝AE：AB より ${AD}：${AC}＝${AE}：AB\n${AD}：${AC}＝${u}：${v} だから $AB=${AE}${cTimes(v, u)}=${AB}$（cm）\nDB＝AB－AD だから $x=${AB}-${AD}=${AB - AD}$\nよって $x=${AB - AD}$` },
        ] };
    }
    /* 直角三角形と垂線：△ABC∽△HBA */
    const [c0, p0] = r.pick([[6, 4], [4, 2], [6, 3], [8, 4], [12, 9], [12, 8], [10, 5], [15, 9], [12, 6], [20, 16]]), bc = (c0 * c0) / p0;
    const B = [0, 0], C = [bc, 0], H = [p0, 0], A = [p0, Math.sqrt(p0 * (bc - p0))], { M } = cNorm({ A, B, C, H }, 6), c = cCen([M.A, M.B, M.C]);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.A, M.H, { w: 1.4 }), DK.pt(M.H, 'H', 'ne'), DK.ra(M.A, M.B, M.C), DK.ra(M.H, M.A, M.B),
      cLab(M.A, M.B, `${c0} cm`, c), cLab(M.B, M.H, `${p0} cm`, M.A),
      /* BC は矢印の寸法線にする（点線の弧だと BH の長さの文字を横切る） */
      DK.seg(M.B, [M.B[0], -1.6], { dash: true, w: 0.8 }), DK.seg(M.C, [M.C[0], -1.6], { dash: true, w: 0.8 }), DK.seg([M.B[0], -1.4], [M.C[0], -1.4], { w: 1, arrow: 'both' }), DK.txt([(M.B[0] + M.C[0]) / 2, -1.85], 'x cm', { sz: 14 })];
    return { instr: '右の図の △ABC は $\\angle BAC=90°$ の直角三角形で，AH⊥BC です。', fig: exFit(objs, [], 0.8, 230),
      items: [
        { q: '△ABC と相似な三角形のうち，頂点 B をふくむものを，記号 ∽ を使って表しなさい。また，そのときの相似条件を答えなさい。', a: `△ABC∽△HBA（${C3_SIMC.aa}）`, sp: 10, pts: 4,
          e: `【考え方】頂点 B をふくみ，直角と共通な角をもつ三角形を探す。\n△ABC と △HBA で，$\\angle BAC=\\angle BHA=90°$\n$\\angle B$ は共通\n2 組の角がそれぞれ等しいから △ABC∽△HBA` },
        { q: '$x$ の値を求めなさい。', a: `$x=${bc}$`, sp: 14, pts: 5,
          e: `【考え方】△ABC∽△HBA の対応する辺の比を使う。BC に対応する辺は BA，AB に対応する辺は HB。\nAB：HB＝BC：BA より ${c0}：${p0}＝$x$：${c0}\n$${p0}x=${c0}\\times ${c0}$ より $x=${c0 * c0}\\div ${p0}=${bc}$\nよって $x=${bc}$` },
      ] };
  } });

/* ---- 面積比・体積比 ---- */
T({ id: 'soji_area_vol', unit: 'soji', name: '相似な図形の面積比・体積比', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, rep: 2, kw: '相似 面積比 体積比 相似比 2乗 3乗 表面積',
  gen(r) {
    const [m, n] = r.pick([[1, 2], [2, 3], [3, 2], [2, 5], [3, 4], [4, 3], [3, 5], [1, 3]]), kind = r.int(1, 5);
    if (kind === 1) { const A = m * m * r.int(2, 6); return { q: `相似な 2 つの図形 P，Q があり，相似比は ${m}：${n} です。P の面積が ${A} cm² のとき，Q の面積を求めなさい。`, a: `$${(A * n * n) / (m * m)}$ cm²`,
      e: `【考え方】相似な図形の面積比は，相似比の 2 乗に等しい。\n相似比 ${m}：${n} だから，面積比は $${m}^{2}:${n}^{2}$＝${m * m}：${n * n}\nQ の面積を $S$ cm² とすると ${A}：$S$＝${m * m}：${n * n}\n$S=${A}${cTimes(n * n, m * m)}=${(A * n * n) / (m * m)}$\nよって ${(A * n * n) / (m * m)} cm²` }; }
    if (kind === 2) { const V = m * m * m * r.int(1, 4); return { q: `相似な 2 つの立体 P，Q があり，相似比は ${m}：${n} です。P の体積が ${V} cm³ のとき，Q の体積を求めなさい。`, a: `$${(V * n ** 3) / m ** 3}$ cm³`,
      e: `【考え方】相似な立体の体積比は，相似比の 3 乗に等しい。\n相似比 ${m}：${n} だから，体積比は $${m}^{3}:${n}^{3}$＝${m ** 3}：${n ** 3}\nQ の体積を $V$ cm³ とすると ${V}：$V$＝${m ** 3}：${n ** 3}\n$V=${V}${cTimes(n ** 3, m ** 3)}=${(V * n ** 3) / m ** 3}$\nよって ${(V * n ** 3) / m ** 3} cm³` }; }
    if (kind === 3) return { q: `相似な 2 つの三角形の面積の比が ${m * m}：${n * n} のとき，相似比を求めなさい。`, a: `${m}：${n}`,
      e: `【考え方】相似な図形の面積比は相似比の 2 乗だから，面積比の各項を 2 乗の形に直して相似比を求める。\n${m * m}＝${m}²，${n * n}＝${n}² だから，面積比は $${m}^{2}:${n}^{2}$\nよって 相似比は ${m}：${n}` };
    if (kind === 4) return { q: `相似な 2 つの立体 P，Q の表面積の比が ${m * m}：${n * n} のとき，P と Q の体積の比を求めなさい。`, a: `${m ** 3}：${n ** 3}`,
      e: `【考え方】表面積の比は相似比の 2 乗，体積比は相似比の 3 乗。まず相似比を求める。\n${m * m}＝${m}²，${n * n}＝${n}² だから，相似比は ${m}：${n}\n体積比は $${m}^{3}:${n}^{3}$＝${m ** 3}：${n ** 3}\nよって ${m ** 3}：${n ** 3}` };
    const h1 = m * r.int(2, 4), h2 = (h1 / m) * n, V = m ** 3 * r.int(1, 3);
    return { q: `相似な 2 つの円錐 P，Q の高さは，それぞれ ${h1} cm，${h2} cm です。P の体積が $${V}\\pi$ cm³ のとき，Q の体積を求めなさい。`, a: `$${(V * n ** 3) / m ** 3}\\pi$ cm³`,
      e: `【考え方】相似な立体では，高さの比が相似比。体積比は相似比の 3 乗に等しい。\n相似比は高さの比 ${h1}：${h2}＝${m}：${n}\n体積比は $${m}^{3}:${n}^{3}$＝${m ** 3}：${n ** 3}\nQ の体積を $V$ cm³ とすると $V=${V}\\pi ${cTimes(n ** 3, m ** 3)}=${(V * n ** 3) / m ** 3}\\pi$\nよって $${(V * n ** 3) / m ** 3}\\pi$ cm³` };
  } });

/* ---- 影の長さ（相似の利用） ---- */
T({ id: 'soji_shadow', unit: 'soji', name: '相似の利用（影の長さ・木の高さ）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '相似 利用 影 木の高さ 街灯 棒 縮図',
  gen(r) {
    if (r.chance(0.5)) {
      const [h1, s1] = r.pick([[1, 1.5], [1.2, 1.8], [1.5, 2], [2, 3], [1.5, 2.5], [1, 0.8], [1.2, 1.5]]), k = r.pick([3, 4, 5]), s2 = Math.round(s1 * k * 10) / 10, h2 = Math.round(h1 * k * 10) / 10;
      const sc = 5 / (s1 + s2 + 1.5), g = (x, y) => [x * sc, y * sc], X2 = s1 + 1.5;
      const P = { S0: g(0, 0), S1: g(0, h1), S2: g(s1, 0), T0: g(X2, 0), T1: g(X2, h2), T2: g(X2 + s2, 0) };
      const objs = [DK.seg(g(-0.4, 0), g(X2 + s2 + 0.6, 0), { w: 1.2 }), DK.seg(P.S0, P.S1, { w: 2.2 }), DK.seg(P.T0, P.T1, { w: 2.2 }), DK.seg(P.S1, P.S2, { dash: true, w: 1 }), DK.seg(P.T1, P.T2, { dash: true, w: 1 }),
        DK.ra(P.S0, P.S1, P.S2), DK.ra(P.T0, P.T1, P.T2),
        cLab(P.S0, P.S1, `${h1} m`, P.S2), DK.dim(P.S0, P.S2, `${s1} m`, 0.55), DK.dim(P.T0, P.T2, `${s2} m`, 0.55), DK.dimTo(P.T0, P.T1, 'x m', P.T2), DK.txt(G2.add(P.S1, [0, 0.35]), '棒', { sz: 13 }), DK.txt(G2.add(P.T1, [0, 0.35]), '木', { sz: 13 })];
      return { q: `右の図のように，高さ ${h1} m の棒の影の長さが ${s1} m のとき，同じ時刻に木の影の長さをはかると ${s2} m でした。木の高さ $x$ m を求めなさい。`,
        a: `${h2} m`, fig: exFit(objs, [], 0.8, 240),
        e: `【考え方】同じ時刻の太陽の光は平行だから，棒と影でできる三角形と，木と影でできる三角形は相似になる。\n相似な直角三角形で，（高さ）：（影の長さ）の比が等しいから\n${h1}：${s1}＝$x$：${s2}\n$${s1}x=${h1}\\times ${s2}$ より $x=${h1}\\times ${s2}\\div ${s1}=${h2}$\nよって ${h2} m` };
    }
    const [H, h, d, s] = r.pick([[5, 1.5, 7, 3], [4.5, 1.5, 6, 3], [6, 1.6, 11, 4], [4, 1.6, 3, 2], [4.8, 1.6, 6, 3], [5.4, 1.8, 6, 3], [6, 1.5, 9, 3], [4.2, 1.4, 4, 2]]);
    const sc = 5 / (d + s + 1), g = (x, y) => [x * sc, y * sc], P = { L0: g(0, 0), L1: g(0, H), P0: g(d, 0), P1: g(d, h), E: g(d + s, 0) };
    const objs = [DK.seg(g(-0.6, 0), g(d + s + 0.8, 0), { w: 1.2 }), DK.seg(P.L0, P.L1, { w: 2.2 }), DK.seg(P.P0, P.P1, { w: 2.2 }), DK.seg(P.L1, P.E, { dash: true, w: 1 }), DK.pt(P.L1, '', 'n'),
      DK.txt(G2.add(P.L1, [-0.2, 0.4]), '街灯', { sz: 13 }), DK.txt(G2.add(P.P1, [0, 0.4]), '人', { sz: 13 }), cLab(P.L0, P.L1, `${H} m`, P.P0), cLab(P.P0, P.P1, `${h} m`, P.E), DK.dim(P.L0, P.P0, `${d} m`, 0.55), DK.dim(P.P0, P.E, 'x m', 0.55)];
    return { q: `右の図のように，高さ ${H} m の街灯の真下から ${d} m はなれたところに，身長 ${h} m の人が立っています。このとき，人の影の長さ $x$ m を求めなさい。`,
      a: `${s} m`, fig: exFit(objs, [], 0.8, 240),
      e: ((nm) => `【考え方】街灯・影の先・街灯の真下でできる三角形と，人・影の先・人の足もとでできる三角形は相似。\n影の先から街灯の真下までは $(${d}+x)$ m だから，高さの比と底辺の比が等しく\n${H}：${h}＝(${d}+$x$)：$x$\n$${H}x=${h}(${d}+x)$ より $${nm(H - h)}x=${nm(h * d)}$\n$x=${nm(h * d)}\\div ${nm(H - h)}=${s}$\nよって ${s} m`)((v) => String(Math.round(v * 100) / 100)) };
  } });

/* ---- 角の二等分線と比 ---- */
T({ id: 'soji_bisector', unit: 'soji', name: '角の二等分線と線分の比', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '角の二等分線 線分の比 AB：AC＝BD：DC 三角形',
  gen(r) {
    const o = tryUntil(() => ({ b: r.int(3, 12), c: r.int(3, 12), a: r.int(4, 15) }), (z) => z.b !== z.c && z.c / (z.b + z.c) >= 0.3 && z.c / (z.b + z.c) <= 0.7 && z.a < z.b + z.c - 1 && z.b < z.a + z.c - 1 && z.c < z.a + z.b - 1 && F(z.a * z.c, z.b + z.c).d <= 4 && cAngOK(cTriSides(z.a, z.b, z.c), 30));
    const { a, b, c } = o, x = F(a * c, b + c), [A, B, C] = cTriSides(a, b, c), D = G2.lerp(B, C, c / (b + c)), { M } = cNorm({ A, B, C, D }, 6), cc = cCen([M.A, M.B, M.C]);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.A, M.D, { w: 1.4 }), DK.pt(M.D, 'D', 'se'), cAng(M.A, M.B, M.D, '●', 0.8), cAng(M.A, M.D, M.C, '●', 1.0),
      cLab(M.A, M.B, `${c} cm`, cc), cLab(M.A, M.C, `${b} cm`, cc), cLab(M.B, M.D, 'x cm', M.A), DK.dim(M.B, M.C, `${a} cm`, 1.2)];
    return { q: '右の図の △ABC で，AD は $\\angle A$ の二等分線です。$x$ の値を求めなさい。',
      a: `$x=${tx(x)}$`, fig: exFit(objs, [], 0.8, 230),
      e: `【考え方】三角形の角の二等分線は，向かい合う辺を，となり合う 2 辺の比に分ける。AB：AC＝BD：DC を使う。\nBD＝$x$ cm のとき DC＝$(${a}-x)$ cm だから\n${c}：${b}＝$x$：$(${a}-x)$\n内項の積と外項の積は等しいから $${b}x=${c}(${a}-x)$\n$${b}x=${a * c}-${c}x$ より $${b + c}x=${a * c}$\nよって $x=${tx(x)}$` };
  } });

/* ---- 台形と線分の比 ---- */
T({ id: 'soji_trapezoid', kind: 'block', unit: 'soji', name: '台形と平行線（対角線の交点・平行な線分）', level: 3, kw: '台形 平行線と線分の比 対角線 交点 相似 EF 長さ',
  gen(r) {
    if (r.chance(0.5)) {
      const [a, b] = r.pick([[3, 6], [4, 6], [4, 12], [6, 12], [3, 7], [5, 10], [6, 9], [2, 6], [8, 12], [3, 12]]), H = r.int(40, 60) / 10, sk = r.int(-10, 10) / 10, B = [0, 0], C = [b, 0], A = [(b - a) / 2 + sk, H], D = [A[0] + a, H];
      const O = G2.inter(A, C, B, D), E = G2.inter(A, B, O, G2.add(O, [1, 0])), Fp = G2.inter(D, C, O, G2.add(O, [1, 0])), { M } = cNorm({ A, B, C, D, O, E, F: Fp }, 6), c = cCen([M.A, M.B, M.C, M.D]);
      const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(M.A, M.D, { w: 0.01, mk: 'p1' }), DK.seg(M.B, M.C, { w: 0.01, mk: 'p1' }), DK.seg(M.A, M.C, { w: 1.2 }), DK.seg(M.B, M.D, { w: 1.2 }), DK.seg(M.E, M.F, { w: 1.4 }),
        DK.pt(M.O, '', 's'), DK.txt(G2.add(M.O, [0, -0.75]), 'O', { sz: 16 }), DK.pt(M.E, 'E', 'w'), DK.pt(M.F, 'F', 'e'), cLab(M.A, M.D, `${a} cm`, c), cLab(M.B, M.C, `${b} cm`, c)];
      const eo = F(a * b, a + b);
      return { instr: '右の図の四角形 ABCD は AD∥BC の台形で，O は対角線の交点です。O を通り BC に平行な直線と辺 AB，DC との交点を，それぞれ E，F とします。', fig: exFit(objs, [], 0.8, 240),
        items: [
          { q: 'AO：OC を求めなさい。', a: `${cRat(a, b)}`, sp: 10, pts: 3,
            e: `【考え方】AD∥BC だから，△OAD∽△OCB を使う。\nAD∥BC で錯角は等しいから $\\angle OAD=\\angle OCB$，$\\angle ODA=\\angle OBC$\n2 組の角がそれぞれ等しいから △OAD∽△OCB\nAO：OC＝AD：CB＝${a}：${b}${gcd(a, b) > 1 ? `＝${cRat(a, b)}` : ''}\nよって ${cRat(a, b)}` },
          { q: '線分 EO の長さを求めなさい。', a: `$${tx(eo)}$ cm`, sp: 12, pts: 4,
            e: `【考え方】EO∥BC だから △AEO∽△ABC を使う。AO：AC は，AO：OC＝${a}：${b} から求める。\nAO：OC＝${a}：${b} より AO：AC＝${a}：${a + b}${gcd(a, b) > 1 ? `＝${a / gcd(a, b)}：${(a + b) / gcd(a, b)}` : ''}\nEO：BC＝AO：AC だから $EO=${b}\\times \\frac{${a / gcd(a, b)}}{${(a + b) / gcd(a, b)}}=${tx(eo)}$（cm）\nよって $${tx(eo)}$ cm` },
          { q: '線分 EF の長さを求めなさい。', a: `$${tx(eo.mul(2))}$ cm`, sp: 10, pts: 4,
            e: `【考え方】EF＝EO＋OF とし，OF は △DOF∽△DBC から EO と同じように求める。\nDO：DB＝AO：AC＝${a}：${a + b} だから OF＝EO＝$${tx(eo)}$ cm\n$EF=${tx(eo)}\\times 2=${tx(eo.mul(2))}$（cm）\nよって $${tx(eo.mul(2))}$ cm` },
        ] };
    }
    const [m, n] = r.pick([[1, 2], [2, 1], [2, 3], [3, 2], [1, 1]]), o = tryUntil(() => ({ a: r.int(3, 8), b: r.int(8, 14) }), (z) => z.b >= z.a + 3 && (n * z.a + m * z.b) % (m + n) === 0 && (m * z.b) % (m + n) === 0);
    const { a, b } = o, H = r.int(40, 55) / 10, B = [0, 0], C = [b, 0], A = [(b - a) / 2 + r.int(-8, 8) / 10, H], D = [A[0] + a, H], t = m / (m + n), E = G2.lerp(A, B, t), Fp = G2.lerp(D, C, t), G = G2.inter(A, C, E, Fp);
    const { M } = cNorm({ A, B, C, D, E, F: Fp, G }, 6), c = cCen([M.A, M.B, M.C, M.D]);
    const objs = [DK.poly([M.A, M.B, M.C, M.D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(M.E, M.F, { w: 1.5 }), DK.seg(M.A, M.C, { dash: true, w: 1.1 }), DK.pt(M.E, 'E', 'w'), DK.pt(M.F, 'F', 'e'), DK.pt(M.G, 'G', 'n'),
      cLab(M.A, M.D, `${a} cm`, c), cLab(M.B, M.C, `${b} cm`, c)];
    const eg = F(m * b, m + n), gf = F(n * a, m + n);
    return { instr: `右の図の四角形 ABCD は AD∥EF∥BC の台形で，AE：EB＝${m}：${n} です。対角線 AC と EF の交点を G とします。`, fig: exFit(objs, [], 0.8, 240),
      items: [
        { q: '線分 EG の長さを求めなさい。', a: `$${tx(eg)}$ cm`, sp: 12, pts: 4,
          e: `【考え方】△ABC で EG∥BC だから，三角形と比の定理 EG：BC＝AE：AB を使う。\nAE：EB＝${m}：${n} より AE：AB＝${m}：${m + n}\nEG：BC＝${m}：${m + n} だから $EG=${b}\\times \\frac{${m}}{${m + n}}=${tx(eg)}$（cm）\nよって $${tx(eg)}$ cm` },
        { q: '線分 GF の長さを求めなさい。', a: `$${tx(gf)}$ cm`, sp: 12, pts: 4,
          e: `【考え方】△CDA で GF∥AD だから，GF：AD＝CF：CD を使う。CF：CD は，AD∥EF∥BC より DF：FC＝AE：EB から求める。\nDF：FC＝AE：EB＝${m}：${n} だから CF：CD＝${n}：${m + n}\nGF：AD＝${n}：${m + n} だから $GF=${a}\\times \\frac{${n}}{${m + n}}=${tx(gf)}$（cm）\nよって $${tx(gf)}$ cm` },
        { q: '線分 EF の長さを求めなさい。', a: `$${tx(eg.add(gf))}$ cm`, sp: 8, pts: 3,
          e: `【考え方】EF は EG と GF をあわせた長さである。\nEG＝$${tx(eg)}$ cm，GF＝$${tx(gf)}$ cm だから\n$EF=${tx(eg)}+${tx(gf)}=${tx(eg.add(gf))}$（cm）\nよって $${tx(eg.add(gf))}$ cm` },
      ] };
  } });

/* ---- 三角形の面積の比 ---- */
T({ id: 'soji_area_tri', kind: 'block', unit: 'soji', name: '三角形の面積の比（相似・共通な角）', level: 3, kw: '面積比 相似 三角形 共通な角 台形 比',
  gen(r) {
    const b = 7, [A, B, C] = cTriByAngles([0, 0], [b, 0], r.int(52, 70), r.int(48, 64));
    if (r.chance(0.5)) {
      const [m, n] = r.pick([[1, 2], [2, 1], [1, 3], [2, 3], [3, 2], [3, 1], [1, 1]]), s = m + n, S = s * s * r.int(1, 3), D = G2.lerp(A, B, m / s), E = G2.lerp(A, C, m / s), { M } = cNorm({ A, B, C, D, E }, 6);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.poly([M.A, M.D, M.E], [], 'soft', { w: 0.01 }), DK.seg(M.D, M.E, { w: 1.5, mk: 'p1' }), DK.seg(M.B, M.C, { w: 0.01, mk: 'p1' }), DK.pt(M.D, 'D', 'w'), DK.pt(M.E, 'E', 'e')];
      return { instr: `右の図の △ABC で，DE∥BC，AD：DB＝${m}：${n} です。△ABC の面積は ${S} cm² です。`, fig: exFit(objs, [], 0.8, 220),
        items: [
          { q: '△ADE と △ABC の面積の比を求めなさい。', a: `${m * m}：${s * s}`, sp: 10, pts: 3,
            e: `【考え方】DE∥BC だから △ADE∽△ABC。面積の比は相似比の 2 乗になる。\nAD：DB＝${m}：${n} より，相似比は AD：AB＝${m}：(${m}+${n})＝${m}：${s}\n面積の比は $${m}^{2}:${s}^{2}$＝${m * m}：${s * s}\nよって ${m * m}：${s * s}` },
          { q: '△ADE の面積を求めなさい。', a: `$${(S * m * m) / (s * s)}$ cm²`, sp: 8, pts: 3,
            e: `【考え方】△ADE は △ABC の $\\frac{${m * m}}{${s * s}}$ の面積である（面積の比 ${m * m}：${s * s}）。\n$${S}\\times \\frac{${m * m}}{${s * s}}=${(S * m * m) / (s * s)}$（cm²）\nよって $${(S * m * m) / (s * s)}$ cm²` },
          { q: '四角形 DBCE の面積を求めなさい。', a: `$${S - (S * m * m) / (s * s)}$ cm²`, sp: 8, pts: 3,
            e: `【考え方】四角形 DBCE＝△ABC－△ADE と考える。\n△ADE の面積は ${(S * m * m) / (s * s)} cm² だから\n$${S}-${(S * m * m) / (s * s)}=${S - (S * m * m) / (s * s)}$（cm²）\nよって $${S - (S * m * m) / (s * s)}$ cm²` },
        ] };
    }
    const [p, q] = r.pick([[1, 2], [2, 1], [1, 3], [3, 2], [2, 3]]), [u, v] = r.pick([[1, 1], [1, 2], [2, 1], [3, 1], [1, 3], [2, 3]]), den = (p + q) * (u + v), S = den * r.int(1, 3), sa = (S * p * u) / den;
    const D = G2.lerp(A, B, p / (p + q)), E = G2.lerp(A, C, u / (u + v)), { M } = cNorm({ A, B, C, D, E }, 6);
    const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.poly([M.A, M.D, M.E], [], 'soft', { w: 1.4 }), DK.pt(M.D, 'D', 'w'), DK.pt(M.E, 'E', 'e')];
    return { instr: `右の図の △ABC で，点 D，E はそれぞれ辺 AB，AC 上の点で，AD：DB＝${p}：${q}，AE：EC＝${u}：${v} です。△ABC の面積は ${S} cm² です。`, fig: exFit(objs, [], 0.8, 220),
      items: [
        { q: '△ADC の面積を求めなさい。', a: `$${(S * p) / (p + q)}$ cm²`, sp: 10, pts: 3,
          e: `【考え方】高さが等しい三角形の面積の比は，底辺の比に等しい。\n△ADC と △ABC は，頂点 C から辺 AB にひいた垂線が共通の高さ\n底辺の比は AD：AB＝${p}：${p + q} だから，面積の比も ${p}：${p + q}\n$${S}\\times \\frac{${p}}{${p + q}}=${(S * p) / (p + q)}$（cm²）\nよって $${(S * p) / (p + q)}$ cm²` },
        { q: '△ADE の面積を求めなさい。', a: `$${sa}$ cm²`, sp: 10, pts: 4,
          e: `【考え方】高さが等しい三角形の面積の比は底辺の比に等しいことを，△ADC と △ADE に使う。\n△ADC の面積は ${(S * p) / (p + q)} cm²（△ABC の $\\frac{${p}}{${p + q}}$）\n△ADE と △ADC は，頂点 D から辺 AC にひいた垂線が共通の高さで，底辺の比は AE：AC＝${u}：${u + v}\n$${(S * p) / (p + q)}\\times \\frac{${u}}{${u + v}}=${sa}$（cm²）\nよって $${sa}$ cm²` },
        { q: '四角形 DBCE の面積を求めなさい。', a: `$${S - sa}$ cm²`, sp: 8, pts: 3,
          e: `【考え方】四角形 DBCE＝△ABC－△ADE と考える。\n△ADE の面積は ${sa} cm² だから\n$${S}-${sa}=${S - sa}$（cm²）\nよって $${S - sa}$ cm²` },
      ] };
  } });

/* ---- 相似の証明（穴うめ） ---- */
T({ id: 'soji_proof', kind: 'block', unit: 'soji', name: '三角形の相似の証明（穴うめ）', level: 3, kw: '証明 相似 相似条件 穴うめ 2組の角 2組の辺の比とその間の角 共通',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) {
      const B = [0, 0], p = r.int(25, 40) / 10, bc = r.int(65, 80) / 10, C = [bc, 0], H = [p, 0], A = [p, Math.sqrt(p * (bc - p))], M = { A, B, C, H };
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(A, H, { w: 1.4 }), DK.pt(H, 'H', 's'), DK.ra(A, B, C), DK.ra(H, A, C)];
      const proof = '（証明）△ABC と △HBA において，\n仮定から，∠BAC＝∠（ア）＝90°　…①\n（イ）は共通　…②\n①，②より，（ウ）がそれぞれ等しいから，△ABC∽△HBA';
      return { instr: `右の図の △ABC は $\\angle BAC=90°$ の直角三角形で，AH⊥BC です。このとき，△ABC∽△HBA であることを，次のように証明しました。\n${proof}`, fig: exFit(objs, [], 1, 220), spec: { M },
        items: [{ q: 'ア〜ウにあてはまるものを答えなさい。', a: 'ア BHA，イ ∠B，ウ 2 組の角', sp: 10, pts: 6,
          e: '【考え方】2 つの直角三角形が，直角のほかにもう 1 つ等しい角（共通な角）をもつことを使う。\n∠BAC＝90° と等しい角は，AH⊥BC より ∠BHA＝90° だから，ア は BHA\n頂点 B の角 ∠B は △ABC と △HBA に共通だから，イ は ∠B\n等しい角が 2 組あるので，ウ は 2 組の角' }] };
    }
    if (kind === 2) {
      const o = tryUntil(() => { const [u, v] = r.pick([[1, 2], [2, 3], [3, 4], [2, 5], [3, 5]]); return { u, v, b1: r.int(2, 5), c1: r.int(2, 5) }; }, (z) => z.b1 !== z.c1 && z.v * z.c1 - z.u * z.b1 >= 1 && z.v * z.b1 - z.u * z.c1 >= 1 && z.v * Math.max(z.b1, z.c1) <= 20 && [(z.u * z.b1) / (z.v * z.c1), (z.u * z.c1) / (z.v * z.b1)].every((t) => t >= 0.3 && t <= 0.72)), { u, v, b1, c1 } = o;
      const AC = v * b1, AB = v * c1, AD = u * b1, AE = u * c1, a0 = r.int(50, 75), A = [0, 0], B = G2.pr(A, AB, -90 - a0 / 2 - 8), C = G2.pr(A, AC, -90 + a0 / 2 - 8), D = G2.lerp(A, B, AD / AB), E = G2.lerp(A, C, AE / AC), { M } = cNorm({ A, B, C, D, E }, 6), c = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(M.D, M.E, { w: 1.5 }), cPtG(M.D, 'D', [M.A, M.B, M.E]), cPtG(M.E, 'E', [M.A, M.C, M.D]), cLab(M.A, M.D, `${AD} cm`, c), cLab(M.D, M.B, `${AB - AD} cm`, c), cLab(M.A, M.E, `${AE} cm`, c), cLab(M.E, M.C, `${AC - AE} cm`, c)];
      const proof = `（証明）△ADE と △ACB において，\nAD：AC＝${AD}：${AC}＝${u}：${v}　…①\nAE：AB＝（ア）＝${u}：${v}　…②\n（イ）は共通　…③\n①，②，③より，（ウ）がそれぞれ等しいから，△ADE∽△ACB`;
      return { instr: `右の図のように，△ABC の辺 AB，AC 上に点 D，E をとります。このとき，△ADE∽△ACB であることを，次のように証明しました。\n${proof}`, fig: exFit(objs, [], 0.8, 230),
        items: [{ q: 'ア〜ウにあてはまるものを答えなさい。', a: `ア ${AE}：${AB}，イ ∠A，ウ 2 組の辺の比とその間の角`, sp: 10, pts: 6,
          e: `【考え方】2 組の辺の比がそれぞれ等しく，その間の角が共通であることを使う。\nAD：AC と AE：AB の比が，どちらも ${u}：${v} になる。ア は AE：AB＝${AE}：${AB}\n2 つの比にはさまれた角は，どちらの三角形にもふくまれる $\\angle A$ だから，イ は ∠A\n2 組の辺の比とその間の角が等しいから，ウ は 2 組の辺の比とその間の角` }] };
    }
    const a = r.int(25, 40) / 10, b = r.int(50, 70) / 10, H = r.int(35, 50) / 10, sk = r.int(-8, 8) / 10, B = [0, 0], C = [b, 0], A = [(b - a) / 2 + sk, H], D = [A[0] + a, H], O = G2.inter(A, C, B, D), M = { A, B, C, D, O };
    const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.seg(A, D, { w: 0.01, mk: 'p1' }), DK.seg(B, C, { w: 0.01, mk: 'p1' }), DK.seg(A, C, { w: 1.3 }), DK.seg(B, D, { w: 1.3 }), DK.pt(O, '', 's'), DK.txt(G2.add(O, [0, -0.75]), 'O', { sz: 16 })];
    const proof = '（証明）△OAD と △OCB において，\nAD∥BC より，錯角は等しいから，∠OAD＝∠（ア）　…①\n同じように，∠ODA＝∠OBC　…②\n①，②より，（イ）がそれぞれ等しいから，△OAD∽△（ウ）';
    return { instr: `右の図の四角形 ABCD は AD∥BC の台形で，対角線の交点を O とします。このとき，△OAD∽△OCB であることを，次のように証明しました。\n${proof}`, fig: exFit(objs, [], 1, 230), spec: { M },
      items: [{ q: 'ア〜ウにあてはまるものを答えなさい。', a: 'ア OCB，イ 2 組の角，ウ OCB', sp: 10, pts: 6,
          e: '【考え方】AD∥BC のとき，錯角が等しいことから 2 組の角が等しいことを示す。\nAD∥BC で，直線 AC についての錯角だから ∠OAD＝∠OCB。ア は OCB\n同じように，直線 BD についての錯角で ∠ODA＝∠OBC\n2 組の角がそれぞれ等しいから，イ は 2 組の角で，△OAD∽△OCB（ウ は OCB）' }] };
  } });

/* ---- 入試：平行四辺形と線分の比・面積 ---- */
T({ id: 'soji_ex_para', kind: 'block', unit: 'soji', name: '平行四辺形の中の相似（線分の比と面積）', level: 4, kw: '入試 平行四辺形 相似 線分の比 面積比 対角線 交点',
  gen(r) {
    const [m, n] = r.pick([[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1]]), S = 2 * (m + n) * (2 * m + n) * r.int(1, 2), sAEF = (S * m * m) / (2 * (m + n) * (2 * m + n));
    const W = 7, Hh = r.int(38, 48) / 10, sk = r.int(12, 22) / 10, B = [0, 0], C = [W, 0], A = [sk, Hh], D = [sk + W, Hh], E = G2.lerp(A, D, m / (m + n)), Fp = G2.inter(B, E, A, C), M = { A, B, C, D, E, F: Fp };
    const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.poly([A, E, Fp], [], 'soft', { w: 0.01 }), DK.seg(B, E, { w: 1.3 }), DK.seg(A, C, { w: 1.3 }), DK.pt(E, 'E', 'n'), cPtG(Fp, 'F', [A, E, B, C])];
    return { instr: `右の図の平行四辺形 ABCD で，点 E は辺 AD 上にあり，AE：ED＝${m}：${n} です。線分 BE と対角線 AC の交点を F とします。平行四辺形 ABCD の面積は ${S} cm² です。`, fig: exFit(objs, [], 1, 250),
      items: [
        { q: 'AF：FC を求めなさい。', a: `${m}：${m + n}`, sp: 12, pts: 4,
          e: `【考え方】AD∥BC を使って △AEF∽△CBF をつくる。\nAE∥CB で錯角は等しく $\\angle EAF=\\angle BCF$，対頂角で $\\angle AFE=\\angle CFB$ だから △AEF∽△CBF\nAF：FC＝AE：CB で，CB＝AD，AE：AD＝${m}：${m + n} だから AE：CB＝${m}：${m + n}\nよって ${m}：${m + n}` },
        { q: '△AEF の面積を求めなさい。', a: `$${sAEF}$ cm²`, sp: 18, pts: 6,
          e: `【考え方】高さが等しい三角形の面積の比は底辺の比に等しいことを，順に使う。\n△ACD＝平行四辺形の半分＝$${S}\\div 2=${S / 2}$（cm²）\n△ACE は △ACD と頂点 C が同じで，底辺の比が AE：AD＝${m}：${m + n} だから $${S / 2}\\times \\frac{${m}}{${m + n}}=${tx(F(S * m, 2 * (m + n)))}$（cm²）\nAF：FC＝${m}：${m + n} より AF：AC＝${m}：${2 * m + n} だから，△AEF＝△ACE$\\times \\frac{${m}}{${2 * m + n}}=${sAEF}$（cm²）\nよって $${sAEF}$ cm²` },
        { q: '四角形 EFCD の面積を求めなさい。', a: `$${S / 2 - sAEF}$ cm²`, sp: 12, pts: 5,
          e: `【考え方】四角形 EFCD＝△ACD－△AEF と考える。\n△ACD＝${S / 2} cm²，△AEF＝${sAEF} cm² だから\n$${S / 2}-${sAEF}=${S / 2 - sAEF}$（cm²）\nよって $${S / 2 - sAEF}$ cm²` },
      ] };
  } });

/* ---- 入試：三角形の中の線分の比 ---- */
T({ id: 'soji_ex_tri_ratio', kind: 'block', unit: 'soji', name: '三角形の中の線分の比（補助線をひく）', level: 4, kw: '入試 線分の比 補助線 平行線 三角形 面積 比',
  gen(r) {
    /* D を通り BF に平行な直線と AC の交点を G とすると，AF：FG：GC＝up：vp：vq */
    const o = tryUntil(() => { const [p, q] = r.pick([[1, 1], [1, 2], [2, 1], [2, 3], [3, 2], [1, 3]]), [u, v] = r.pick([[1, 1], [1, 2], [2, 1], [3, 1], [3, 2], [2, 3]]), L = u * p + v * (p + q), fs = [F(q, p + q), F(q * u, (p + q) * (u + v)), F(q * u * u * p, (p + q) * (u + v) * L)]; return { p, q, u, v, L, fs, S0: fs.reduce((a2, f) => lcm(a2, f.d), 1) }; }, (z) => z.S0 <= 240);
    const { p, q, u, v, L, fs, S0 } = o, S = S0 * (S0 <= 40 ? r.int(2, 3) : S0 <= 80 ? r.int(1, 2) : 1), [aADC, aAEC, aAEF] = fs.map((f) => f.mul(S));
    const af = F(u * p, v * (p + q)), ef = u * q, bf = (p + q) * (u + v);
    const A = [1.4, 4.6], B = [0, 0], C = [7, 0], D = G2.lerp(B, C, p / (p + q)), E = G2.lerp(A, D, u / (u + v)), Fp = G2.inter(B, E, A, C);
    const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.seg(A, D, { w: 1.3 }), DK.seg(B, Fp, { w: 1.3 }), cPtG(D, 'D', [B, C, A]), cPtG(E, 'E', [A, D, B, Fp]), cPtG(Fp, 'F', [A, C, B])];
    const red = (a2, b2) => (gcd(a2, b2) > 1 ? `＝${cRat(a2, b2)}` : '');
    return { instr: `右の図の △ABC で，点 D は辺 BC 上にあって BD：DC＝${p}：${q}，点 E は線分 AD 上にあって AE：ED＝${u}：${v} です。直線 BE と辺 AC の交点を F とします。△ABC の面積は ${S} cm² です。`, fig: exFit(objs, [], 1, 250),
      items: [
        { q: 'AF：FC を求めなさい。', a: `${u * p}：${v * (p + q)}${red(u * p, v * (p + q))}`, sp: 18, pts: 6,
          e: `【考え方】D を通り BF に平行な直線をひき，AC との交点を G として，AC 上の線分の比を連比にそろえる。\n△CBF で DG∥BF だから FG：GC＝BD：DC＝${p}：${q}\n△ADG で EF∥DG だから AF：FG＝AE：ED＝${u}：${v}\nFG をそろえて AF：FG：GC＝${u * p}：${v * p}：${v * q}\nAF：FC＝AF：(FG＋GC)＝${u * p}：${v * (p + q)}${red(u * p, v * (p + q))}\nよって AF：FC＝${u * p}：${v * (p + q)}${red(u * p, v * (p + q))}` },
        { q: 'BE：EF を求めなさい。', a: `${bf - ef}：${ef}${red(bf - ef, ef)}`, sp: 18, pts: 6,
          e: `【考え方】D を通り BF に平行な直線と AC の交点を G とし，EF，BF を DG を使って表す。\n△ADG で EF∥DG だから EF：DG＝AE：AD＝${u}：${u + v}\n△CBF で DG∥BF だから DG：BF＝CD：CB＝${q}：${p + q}\nDG＝${q * (u + v)} とすると EF＝${ef}，BF＝${bf}\nBE＝BF－EF＝${bf}－${ef}＝${bf - ef} だから BE：EF＝${bf - ef}：${ef}${red(bf - ef, ef)}\nよって BE：EF＝${bf - ef}：${ef}${red(bf - ef, ef)}` },
        { q: '△AEF の面積を求めなさい。', a: `$${tx(aAEF)}$ cm²`, sp: 18, pts: 6,
          e: `【考え方】高さが等しい三角形の面積の比は底辺の比に等しいことを，順に使う。\n△ADC は △ABC と頂点 A が同じで，DC：BC＝${q}：${p + q} だから $${S}\\times \\frac{${q}}{${p + q}}=${tx(aADC)}$（cm²）\n△AEC は △ADC と頂点 C が同じで，AE：AD＝${u}：${u + v} だから $${tx(aADC)}\\times \\frac{${u}}{${u + v}}=${tx(aAEC)}$（cm²）\n△AEF は △AEC と頂点 E が同じで，AF：FC＝${af.n}：${af.d} より AF：AC＝${af.n}：${af.n + af.d} だから $${tx(aAEC)}\\times \\frac{${af.n}}{${af.n + af.d}}=${tx(aAEF)}$（cm²）\nよって $${tx(aAEF)}$ cm²` },
      ] };
  } });

/* ---- 入試：正三角形の折り返し ---- */
T({ id: 'soji_ex_fold', kind: 'block', unit: 'soji', name: '正三角形の折り返しと相似', level: 4, kw: '入試 折り返し 正三角形 相似 証明 相似比 周の長さ',
  gen(r) {
    const o = tryUntil(() => ({ s: r.pick([6, 8, 9, 10, 12]), d: r.int(1, 11) }), (z) => z.d < z.s && 2 * z.d !== z.s);
    const { s, d } = o, k = F(s + d, 2 * s - d), be = k.mul(s - d), ae = F(s).sub(be), cf = F(d).div(k);
    const B = [0, 0], C = [s, 0], A = [s / 2, (s * Math.sqrt(3)) / 2], D = [d, 0], E = G2.lerp(B, A, be.v / s), Fp = G2.lerp(C, A, cf.v / s), { M } = cNorm({ A, B, C, D, E, F: Fp }, 6);
    const objs = [DK.poly([M.E, M.B, M.C, M.F], ['', 'B', 'C', ''], 'none', { w: 1.6, open: true }), DK.seg(M.E, M.A, { dash: true, w: 1 }), DK.seg(M.A, M.F, { dash: true, w: 1 }), DK.seg(M.E, M.F, { w: 1.3 }), DK.poly([M.D, M.E, M.F], [], 'soft', { w: 1.6 }),
      DK.pt(M.A, 'A', 'n'), DK.pt(M.D, 'D', 's'), cPtG(M.E, 'E', [M.A, M.B, M.D, M.F]), cPtG(M.F, 'F', [M.A, M.C, M.D, M.E])];
    const red = (a2, b2) => (gcd(a2, b2) > 1 ? `＝${cRat(a2, b2)}` : '');
    return { instr: `右の図のように，1 辺 ${s} cm の正三角形 ABC を，頂点 A が辺 BC 上の点 D に重なるように折りました。折り目を EF とし，BD＝${d} cm です。`, fig: exFit(objs, [], 1, 250),
      items: [
        { q: '△BDE∽△CFD であることを証明しなさい。', a: '△BDE と △CFD において，正三角形の角だから，∠EBD＝∠DCF＝60°　…①。折り返した角だから ∠EDF＝∠EAF＝60°。∠BDE＝180°－60°－∠CDF＝120°－∠CDF，△CFD で ∠CFD＝180°－60°－∠CDF＝120°－∠CDF だから，∠BDE＝∠CFD　…②。①，②より，2 組の角がそれぞれ等しいから，△BDE∽△CFD', sp: 26, pts: 8,
          e: '【考え方】2 組の角がそれぞれ等しいことを示して，相似条件「2 組の角」を使う。\n1 組目：正三角形の角だから ∠EBD＝∠FCD＝60°\n2 組目：折り返したので ∠EDF＝∠EAF＝60°。B，D，C は一直線上だから ∠BDE＋∠CDF＝180°－60°＝120°\n△CFD で ∠CFD＋∠CDF＝180°－60°＝120° だから，∠BDE＝∠CFD' },
        { q: '△BDE と △CFD の相似比を求めなさい。', a: `${s + d}：${2 * s - d}${red(s + d, 2 * s - d)}`, sp: 18, pts: 6,
          e: `【考え方】相似な図形の周の長さの比は相似比に等しい。折り返しの性質 DE＝AE，DF＝AF を使って，2 つの三角形の周の長さを求める。\n△BDE の周の長さは BD＋DE＋EB＝BD＋AE＋EB＝BD＋AB＝${d}＋${s}＝${s + d}（cm）\n△CFD の周の長さは CD＋DF＋FC＝CD＋AF＋FC＝CD＋AC＝${s - d}＋${s}＝${2 * s - d}（cm）\n周の長さの比が相似比だから ${s + d}：${2 * s - d}${red(s + d, 2 * s - d)}` },
        { q: '線分 AE の長さを求めなさい。', a: `$${tx(ae)}$ cm`, sp: 14, pts: 6,
          e: `【考え方】相似比を使って EB を求め，AE＝AB－EB とする。\n△BDE∽△CFD で，EB に対応する辺は DC。相似比は ${s + d}：${2 * s - d}${red(s + d, 2 * s - d)}\nDC＝${s}－${d}＝${s - d}（cm）だから $EB=${s - d}\\times \\frac{${k.n}}{${k.d}}=${tx(be)}$（cm）\n$AE=${s}-${tx(be)}=${tx(ae)}$（cm）\nよって $${tx(ae)}$ cm` },
      ] };
  } });

/* ---- 入試：円錐の容器と水 ---- */
T({ id: 'soji_ex_cone', kind: 'block', unit: 'soji', name: '円錐の容器と水（相似な立体の体積）', level: 4, kw: '入試 円錐 容器 水 体積比 相似 深さ 満水',
  gen(r) {
    const o = tryUntil(() => { const [R, H] = r.pick([[6, 12], [9, 12], [6, 9], [8, 12], [9, 15], [10, 15], [12, 18], [6, 8], [12, 16]]), [a, b] = r.pick([[1, 3], [1, 2], [2, 3], [2, 5], [3, 5]]); return { R, H, a, b, h: (H * a) / b }; }, (z) => Number.isInteger(z.h) && Number.isInteger((z.R * z.a) / z.b));
    const { R, H, a, b, h } = o, rr = (R * a) / b, Vw = F(rr * rr * h, 3), Vf = F(R * R * H, 3), ey = 0.34;
    const sc = 6 / Math.max(2 * R, H * 1.1), Rs = R * sc, Hs = H * sc, hs = h * sc, rs = rr * sc;
    const ell = (cy, rx, a0, a1, n) => { const out = []; for (let i = 0; i <= n; i++) { const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; out.push([rx * Math.cos(t), cy + rx * ey * Math.sin(t)]); } return out; };
    const objs = [DK.poly([[0, 0]].concat(ell(hs, rs, 180, 360, 30)), [], 'soft', { w: 0.01 }), DK.poly(ell(hs, rs, 0, 360, 48), [], 'gray', { w: 1.2 }), DK.seg([0, 0], [-Rs, Hs], { w: 1.6 }), DK.seg([0, 0], [Rs, Hs], { w: 1.6 }), DK.poly(ell(Hs, Rs, 0, 360, 60), [], 'none', { w: 1.6 }),
      DK.seg([0, Hs], [Rs, Hs], { dash: true, w: 1 }), DK.pt([0, Hs], '', 'n'), DK.txt([Rs * 0.45, Hs + 0.4], `${R} cm`, { sz: 14 }), DK.seg([0, 0], [0, Hs], { dash: true, w: 0.8 }),
      DK.seg([0, 0], [Rs + 0.7, 0], { dash: true, w: 0.8 }), DK.dim([Rs + 0.5, 0], [Rs + 0.5, Hs], `${H} cm`, 0.01), DK.seg([0, 0], [-Rs - 0.7, 0], { dash: true, w: 0.8 }), DK.seg([-rs, hs], [-Rs - 0.7, hs], { dash: true, w: 0.8 }), DK.dim([-Rs - 0.5, hs], [-Rs - 0.5, 0], `${h} cm`, 0.01)];
    return { instr: `右の図のように，底面の半径が ${R} cm，高さが ${H} cm の円錐の形をした容器を，頂点を下にして置き，深さ ${h} cm まで水を入れました。円周率は $\\pi$ とします。`, fig: exFit(objs, [], 0.9, 240),
      items: [
        { q: '水面の円の半径を求めなさい。', a: `$${rr}$ cm`, sp: 12, pts: 4,
          e: `【考え方】水の部分の円錐と容器の円錐は相似。相似比は深さの比に等しい。\n相似比は ${h}：${H}＝${a}：${b}\n水面の円の半径は，容器の底面の半径 ${R} cm の $\\frac{${a}}{${b}}$ だから\n$${R}\\times \\frac{${a}}{${b}}=${rr}$（cm）\nよって $${rr}$ cm` },
        { q: '水の体積を求めなさい。', a: `$${piTx(Vw)}$ cm³`, sp: 12, pts: 5,
          e: `【考え方】水の部分は，底面の半径 ${rr} cm，高さ ${h} cm の円錐。円錐の体積＝$\\frac{1}{3}\\times$（底面積）$\\times$（高さ）を使う。\n$\\frac{1}{3}\\times \\pi \\times ${rr}^{2}\\times ${h}=${piTx(Vw)}$（cm³）\nよって $${piTx(Vw)}$ cm³` },
        { q: '容器を満水にするには，あと何 cm³ の水が必要ですか。', a: `$${piTx(Vf.sub(Vw))}$ cm³`, sp: 14, pts: 6,
          e: `【考え方】あと必要な水の体積＝（容器の容積）－（今の水の体積）。\n容器の容積は $\\frac{1}{3}\\times \\pi \\times ${R}^{2}\\times ${H}=${piTx(Vf)}$（cm³）\n水の体積は $${piTx(Vw)}$ cm³ だから\n$${piTx(Vf)}-${piTx(Vw)}=${piTx(Vf.sub(Vw))}$（cm³）\nよって $${piTx(Vf.sub(Vw))}$ cm³` },
      ] };
  } });

