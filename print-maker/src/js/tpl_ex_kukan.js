/* ================================================================
   空間図形（入試レベル）：切断・展開・投影・水の体積・転がる円すい など
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';

/* ---- 立方体の中の正四面体 ---- */
const EX_TET = {
  BDEG: { v: 'BDEG', cut: [['A', 'BDE'], ['C', 'BDG'], ['F', 'BEG'], ['H', 'DEG']], edges: [['B', 'D', 1], ['B', 'E', 0], ['B', 'G', 0], ['D', 'E', 1], ['D', 'G', 1], ['E', 'G', 0]] },
  ACFH: { v: 'ACFH', cut: [['B', 'ACF'], ['D', 'ACH'], ['E', 'AFH'], ['G', 'CFH']], edges: [['A', 'C', 1], ['A', 'F', 0], ['A', 'H', 1], ['C', 'F', 0], ['C', 'H', 1], ['F', 'H', 0]] },
};
T({ id: 'kukan_ex_tetra', kind: 'block', unit: 'kukan', name: '立方体の中の正四面体の体積', level: 4, kw: '入試 立方体 正四面体 三角すい 体積 切り取る 頂点',
  gen(r) {
    const key = r.pick(Object.keys(EX_TET)), E = EX_TET[key], a = r.pick([3, 6, 9, 12]), V = a * a * a, cor = F(V, 6), tet = F(V, 3), [c0, c1] = E.cut[0];
    return {
      instr: `右の図の立方体 ABCD-EFGH の 1 辺は ${a} cm です。4 つの頂点 ${E.v.split('').join('，')} を結ぶと，すべての辺の長さが等しい三角すい（正四面体）${E.v} ができます。次の問いに答えなさい。`,
      fig: { t: 'cuboid', p: { a: 6, b: 6, c: 6, vl: '1', la: a + 'cm', lines: E.edges.map(([p, q, dsh]) => ({ a: p, b: q, dash: !!dsh, w: dsh ? 1.4 : 2.2 })) }, sc: 0.95 },
      items: [
        { q: `三角すい ${c0}-${c1} の体積を求めなさい。`, a: `$${tx(cor)}$ cm³`, e: `【考え方】立方体の 1 つの頂点 ${c0} から出る 3 辺は，たがいに垂直で長さが ${a} cm。△${c0}${c1[0]}${c1[1]} を底面，${c0}${c1[2]} を高さとみる。\n△${c0}${c1[0]}${c1[1]} は直角をはさむ 2 辺が ${a} cm の直角二等辺三角形だから，面積は $\\frac{1}{2}\\times ${a}\\times ${a}=${tx(F(a * a, 2))}$\n高さは ${c0}${c1[2]}＝${a} cm\n$\\frac{1}{3}\\times ${tx(F(a * a, 2))}\\times ${a}=${tx(cor)}$\nよって $${tx(cor)}$ cm³`, sp: 14, pts: 5 },
        { q: `正四面体 ${E.v} の体積を求めなさい。`, a: `$${tx(tet)}$ cm³`, e: `【考え方】立方体から，正四面体 ${E.v} のまわりの 4 つの三角すいを切り取った残りと考える。\n切り取る三角すいは，頂点 ${E.cut.map((z) => z[0]).join('，')} をふくむ 4 つで，どれも前の問いの三角すいと合同。\n立方体の体積は $${a}^{3}=${V}$，三角すい 1 つは $${tx(cor)}$ だから\n$${V}-${tx(cor)}\\times 4=${tx(tet)}$\nよって $${tx(tet)}$ cm³`, sp: 18, pts: 6 },
        { q: `正四面体 ${E.v} の体積は，立方体の体積の何倍ですか。`, a: '$\\frac{1}{3}$ 倍', e: `【考え方】（正四面体の体積）÷（立方体の体積）を計算する。\n正四面体は $${tx(tet)}$ cm³，立方体は $${V}$ cm³ だから\n$${tx(tet)}\\div ${V}=\\frac{1}{3}$\nよって $\\frac{1}{3}$ 倍`, sp: 10, pts: 4 },
      ], spec: { key, a },
    };
  } });

/* ---- 色をぬった立方体を切り分ける ---- */
T({ id: 'kukan_ex_painted', kind: 'block', unit: 'kukan', name: '表面に色をぬった立方体を切り分ける', level: 4, kw: '入試 立方体 色をぬる 切り分ける 個数 文字式 規則性',
  gen(r) {
    const n = r.int(3, 6), n2 = tryUntil(() => r.int(5, 12), (v) => v !== n), N2 = 12 * (n2 - 2), m = n - 2;
    return {
      instr: `右の図のように，1 辺 ${n} cm の立方体の表面全体に色をぬり，1 辺 1 cm の立方体 ${n * n * n} 個に切り分けました。次の問いに答えなさい。`,
      fig: { t: 'cuboid', p: { a: 6, b: 6, c: 6, grid: n, tint: true }, sc: 0.95 },
      items: [
        { q: '2 つの面だけに色がぬられた立方体は何個ありますか。', a: `${12 * m} 個`, e: `【考え方】2 つの面に色がぬられているのは，もとの立方体の辺にそった部分で，かど（3 つの面に色がある）をのぞいたもの。\n1 本の辺には，両はしのかどをのぞいて $${n}-2=${m}$ 個ある。\n辺は 12 本あるから $${m}\\times 12=${12 * m}$\nよって ${12 * m} 個`, sp: 14, pts: 4 },
        { q: '1 つの面だけに色がぬられた立方体は何個ありますか。', a: `${6 * m * m} 個`, e: `【考え方】1 つの面だけに色がある立方体は，もとの立方体の各面の中で，まわり 1 列をのぞいた部分にある。\n1 つの面に $${n}-2=${m}$ 個ずつ，たて・よこにならぶから $${m}\\times ${m}=${m * m}$ 個\n面は 6 つあるから $${m * m}\\times 6=${6 * m * m}$\nよって ${6 * m * m} 個`, sp: 14, pts: 4 },
        { q: 'どの面にも色がぬられていない立方体は何個ありますか。', a: `${m * m * m} 個`, e: `【考え方】色がぬられていないのは，表面から 1 個分内側にある，まん中の部分。\nこれは 1 辺が $${n}-2=${m}$ 個ぶんの立方体の形になる。\n$${m}\\times ${m}\\times ${m}=${m * m * m}$\nよって ${m * m * m} 個`, sp: 12, pts: 4 },
        { q: `もとの立方体の 1 辺を $x$ cm にして同じように切り分けたところ，2 つの面だけに色がぬられた立方体は ${N2} 個でした。$x$ の値を求めなさい。`, a: `$x=${n2}$`, e: `【考え方】2 つの面だけに色がある立方体の個数を，$x$ を使って表す。\n1 本の辺に $x-2$ 個あり，辺は 12 本だから，全部で $12(x-2)$ 個。\n$12(x-2)=${N2}$\n$x-2=${N2 / 12}$ より $x=${n2}$\nよって $x=${n2}$`, sp: 14, pts: 5 },
      ], spec: { n, n2 },
    };
  } });

/* ---- 積み木（正面図・側面図から個数の最大・最小） ---- */
function exBlocksMinMax(f, s) {
  /* 各ますの高さは 1 以上，正面から見た高さ f[j] と横から見た高さ s[i] をこえず，それぞれの最大がちょうど見えるように積む */
  let mn = Infinity, mx = -Infinity, best = null, worst = null; const h = new Array(9).fill(1);
  const rec = (k) => {
    if (k === 9) {
      for (let j = 0; j < 3; j++) if (Math.max(h[j], h[3 + j], h[6 + j]) !== f[j]) return;
      for (let i = 0; i < 3; i++) if (Math.max(h[3 * i], h[3 * i + 1], h[3 * i + 2]) !== s[i]) return;
      const t = h.reduce((p, q) => p + q, 0); if (t < mn) { mn = t; best = h.slice(); } if (t > mx) { mx = t; worst = h.slice(); } return;
    }
    const i = Math.floor(k / 3), j = k % 3; for (let v = 1; v <= Math.min(f[j], s[i]); v++) { h[k] = v; rec(k + 1); }
  };
  rec(0);
  return { mn, mx, best, worst };
}
T({ id: 'kukan_ex_blocks', kind: 'block', unit: 'kukan', name: '投影図から積み木の個数の最大・最小', level: 4, kw: '入試 投影図 正面図 側面図 平面図 積み木 立方体 個数 最大 最小',
  gen(r) {
    const o = tryUntil(() => {
      const hh = Array.from({ length: 9 }, () => r.int(1, 3)), f = [0, 1, 2].map((j) => Math.max(hh[j], hh[3 + j], hh[6 + j])), s = [0, 1, 2].map((i) => Math.max(hh[3 * i], hh[3 * i + 1], hh[3 * i + 2]));
      return Object.assign({ f, s }, exBlocksMinMax(f, s));
    }, (z) => z.mx - z.mn >= 3 && new Set(z.f.concat(z.s)).size >= 2);
    const { f, s, mn, mx, best, worst } = o, objs = [];
    const sq = (x, y, fill) => DK.poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], [], fill || 'soft', { w: 1.3 });
    f.forEach((hj, j) => { for (let k = 0; k < hj; k++) objs.push(sq(j, 4.6 + k)); });
    s.forEach((hi, i) => { for (let k = 0; k < hi; k++) objs.push(sq(4.4 + i, 4.6 + k)); });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) objs.push(sq(j, 0.6 + i, 'none'));
    objs.push(DK.seg([-0.4, 4.6], [3.4, 4.6], { w: 1.8 }), DK.seg([4.0, 4.6], [7.8, 4.6], { w: 1.8 }));
    objs.push(DK.txt([1.5, 8.35], '正面図', { sz: 13 }), DK.txt([5.9, 8.35], '右側面図', { sz: 13 }), DK.txt([1.5, -0.35], '平面図', { sz: 13 }));
    const rows = (h) => [2, 1, 0].map((i) => `「${h.slice(3 * i, 3 * i + 3).join('，')}」`).join('');
    return {
      instr: '同じ大きさの立方体の積み木を，縦 3 列，横 3 列のます目の上に積み上げました。右の図は，それを正面，右横，真上から見た図です。上から見ると，9 つのますのすべてに積み木があります。次の問いに答えなさい。',
      fig: DK.fig(8.2, 8.9, 24, objs.map((z) => { if (z.pts) z.pts = z.pts.map((p) => [p[0] + 0.3, p[1] + 0.3]); if (z.a) { z.a = [z.a[0] + 0.3, z.a[1] + 0.3]; z.b = [z.b[0] + 0.3, z.b[1] + 0.3]; } if (z.p) z.p = [z.p[0] + 0.3, z.p[1] + 0.3]; return z; })),
      items: [
        { q: '積み木の個数が最も多い場合は，何個ですか。', a: `${mx} 個`, e: `【考え方】各ますに積める個数は，そのますを正面から見た高さと横から見た高さの小さいほうまで。すべて最大まで積む。\n正面図の高さは左から ${f.join('，')}，右側面図の高さは手前から ${s.join('，')}。\nますごとの個数を奥の列から書くと ${rows(worst)}\n合計は $${worst.join('+')}=${mx}$\nよって ${mx} 個`, sp: 18, pts: 6 },
        { q: '積み木の個数が最も少ない場合は，何個ですか。', a: `${mn} 個`, e: `【考え方】どのますにも 1 個は積む。正面図・右側面図の高さが見えるように，高い積み木をなるべく共通のますに置く。\n正面図の高さは左から ${f.join('，')}，右側面図の高さは手前から ${s.join('，')}。\n奥の列から ${rows(best)} と積むと，どちらの図とも合う。\n合計は $${best.join('+')}=${mn}$\nよって ${mn} 個`, sp: 18, pts: 6 },
      ], spec: { f, s, mn, mx },
    };
  } });

/* ---- 直方体の容器を傾ける ---- */
T({ id: 'kukan_ex_tilt', kind: 'block', unit: 'kukan', name: '直方体の容器を傾けたときの水', level: 4, kw: '入試 直方体 容器 傾ける 水 体積 深さ 台形 三角柱',
  gen(r) {
    const W = r.pick([10, 12, 15, 20]), H = r.pick([12, 15, 16, 18, 20]), Dp = r.pick([6, 8, 10, 12]), tri = r.chance(0.4);
    let o;
    if (!tri) o = tryUntil(() => ({ p: r.int(4, H - 2), q: r.int(1, H - 4) }), (z) => z.p - z.q >= 3 && (z.p - z.q) <= 0.8 * W && z.p + z.q <= H - 1 && (z.p + z.q) % 2 === 0);
    else o = tryUntil(() => ({ s: r.int(3, W - 1), q: r.int(3, H - 2) }), (z) => (z.s * z.q * Dp) % 2 === 0);
    /* 容器の正面（長方形 ABFE）を，水面が水平になるように回して描く */
    const Pp = tri ? [W - o.s, 0] : [0, o.p], Qp = tri ? [W, o.q] : [W, o.q], ang = Math.atan2(Qp[1] - Pp[1], Qp[0] - Pp[0]), ca = Math.cos(-ang), sa = Math.sin(-ang);
    const R = (q) => [q[0] * ca - q[1] * sa, q[0] * sa + q[1] * ca], A = R([0, 0]), B = R([W, 0]), Fp = R([W, H]), Ep = R([0, H]), P = R(Pp), Q = R(Qp);
    const water = tri ? [P, B, Q] : [A, B, Q, P], ymin = Math.min(A[1], B[1], Fp[1], Ep[1]), xs = [A, B, Fp, Ep].map((q) => q[0]);
    const lab = (q0, q1, s0) => DK.dimAway(R(q0), R(q1), s0, R([W / 2, H / 2]));
    const objs = [DK.poly(water, [], 'soft', { w: 0.6 }), DK.poly([A, B, Fp, Ep], [], 'none', { w: 2 }), DK.seg(P, Q, { w: 1.6 }), DK.seg([Math.min(...xs) - 1.5, ymin], [Math.max(...xs) + 1.5, ymin], { w: 1.2 }),
      DK.pt(A, 'A', 'sw'), DK.pt(B, 'B', 'se'), DK.pt(Fp, 'F', 'ne'), DK.pt(Ep, 'E', 'nw'), DK.pt(P, 'P', tri ? 's' : 'w'), DK.pt(Q, 'Q', 'e')];
    if (!tri) objs.push(lab([0, 0], [0, o.p], `${o.p}cm`), lab([W, 0], [W, o.q], `${o.q}cm`), lab([0, 0], [W, 0], `${W}cm`));
    else objs.push(lab([W - o.s, 0], [W, 0], `${o.s}cm`), lab([W, 0], [W, o.q], `${o.q}cm`));
    const fig = DK.fig(1, 1, 10, objs), bx = [], by = [];
    objs.forEach((z) => { (z.pts || [z.a, z.b, z.p].filter(Boolean)).forEach((q) => { bx.push(q[0]); by.push(q[1]); }); });
    const x0 = Math.min(...bx) - 1.6, y0 = Math.min(...by) - 1.4, w0 = Math.max(...bx) + 1.6 - x0, h0 = Math.max(...by) + 1.2 - y0;
    objs.forEach((z) => { const sh = (q) => [q[0] - x0, q[1] - y0]; if (z.pts) z.pts = z.pts.map(sh); ['a', 'b', 'p'].forEach((k) => { if (z[k]) z[k] = sh(z[k]); }); });
    Object.assign(fig.p, { w: w0, h: h0, u: Math.max(9, Math.min(18, Math.floor(270 / Math.max(w0, h0)))) });
    const base = `直方体の容器 ABCD-EFGH（AB $=${W}$ cm，AD $=${Dp}$ cm，AE $=${H}$ cm）に水を入れ，`;
    if (!tri) {
      const V = ((o.p + o.q) * W * Dp) / 2, dep = (o.p + o.q) / 2;
      return {
        instr: base + `辺 AD を床につけたまま傾けたところ，右の図（正面から見た図）のように，水面が辺 AE，BF とそれぞれ点 P，Q で交わりました。AP $=${o.p}$ cm，BQ $=${o.q}$ cm です。次の問いに答えなさい。`, fig,
        items: [
          { q: '容器に入っている水の体積を求めなさい。', a: `$${V}$ cm³`, e: `【考え方】水の部分を，台形 ABQP を底面とする四角柱とみる。\n台形 ABQP は，上底 AP $=${o.p}$ cm，下底 BQ $=${o.q}$ cm，高さ AB $=${W}$ cm。\n底面積は $\\frac{1}{2}\\times (${o.p}+${o.q})\\times ${W}=${(o.p + o.q) * W / 2}$\n四角柱の高さは AD $=${Dp}$ cm だから $${(o.p + o.q) * W / 2}\\times ${Dp}=${V}$\nよって $${V}$ cm³`, sp: 16, pts: 5 },
          { q: '容器を水平な床にもどすと，水の深さは何 cm になりますか。', a: `$${dep}$ cm`, e: `【考え方】傾けても水の体積は変わらない。もどしたときの水の部分は，底面が ${W} cm×${Dp} cm の直方体になる。\n水の深さを $x$ cm とすると $${W}\\times ${Dp}\\times x=${V}$\n$${W * Dp}x=${V}$ より $x=${dep}$\nよって $${dep}$ cm`, sp: 10, pts: 4 },
          { q: '容器をさらに傾けて，水面が頂点 B を通るようにしました（水はこぼれません）。水面と辺 AE の交点を R とするとき，AR の長さを求めなさい。', a: `$${o.p + o.q}$ cm`, e: `【考え方】水の体積は変わらない。水の部分は，△ABR を底面とする三角柱になる。\nAR $=x$ cm とすると，底面積は $\\frac{1}{2}\\times ${W}\\times x$，高さは AD $=${Dp}$ cm。\n$\\frac{1}{2}\\times ${W}\\times x\\times ${Dp}=${V}$\n$${W * Dp / 2}x=${V}$ より $x=${o.p + o.q}$\nよって $${o.p + o.q}$ cm`, sp: 16, pts: 6 },
        ], spec: { tri, W, H, Dp, p: o.p, q: o.q, V, dep },
      };
    }
    const V = (o.s * o.q * Dp) / 2, dep = F(o.s * o.q, 2 * W);
    return {
      instr: base + `辺 BC を床につけたまま傾けたところ，右の図（正面から見た図）のように，水面が辺 AB 上の点 P と辺 BF 上の点 Q を通りました。BP $=${o.s}$ cm，BQ $=${o.q}$ cm です。次の問いに答えなさい。`, fig,
      items: [
        { q: '容器に入っている水の体積を求めなさい。', a: `$${V}$ cm³`, e: `【考え方】水の部分を，直角三角形 PBQ を底面とする三角柱とみる。\n底面積は $\\frac{1}{2}\\times ${o.s}\\times ${o.q}=${o.s * o.q / 2}$\n高さは BC $=${Dp}$ cm だから $${o.s * o.q / 2}\\times ${Dp}=${V}$\nよって $${V}$ cm³`, sp: 16, pts: 5 },
        { q: '容器を水平な床にもどすと，水の深さは何 cm になりますか。', a: `$${tx(dep)}$ cm`, e: `【考え方】傾けても水の体積は変わらない。もどしたときの水の部分は，底面が ${W} cm×${Dp} cm の直方体になる。\n水の深さを $x$ cm とすると $${W}\\times ${Dp}\\times x=${V}$\n$${W * Dp}x=${V}$ より $x=${tx(dep)}$\nよって $${tx(dep)}$ cm`, sp: 10, pts: 5 },
      ], spec: { tri, W, H, Dp, s: o.s, q: o.q, V, dep: dep.v },
    };
  } });

/* ---- 円すいを転がす ---- */
T({ id: 'kukan_ex_cone_roll', kind: 'block', unit: 'kukan', name: '円すいを平面上で転がす', level: 4, kw: '入試 円すい 転がす 回転 母線 底面 中心角 表面積 展開図',
  gen(r) {
    const o = tryUntil(() => ({ n: r.int(2, 6), rr: r.int(1, 5) }), (z) => z.n * z.rr <= 24 && z.n * z.rr >= 6), { n, rr } = o, l = n * rr;
    const Rd = 4, rd = (Rd * rr) / l, al = (Math.asin(rr / l) * 180) / Math.PI, ax = 25, O = [0, 0], Cb = exPR(O, Rd * Math.cos((al * Math.PI) / 180), ax), P1 = exPR(O, Rd, ax - al), P2 = exPR(O, Rd, ax + al);
    const ell = []; for (let k = 0; k <= 36; k++) { const t = (k / 36) * 2 * Math.PI, u = [Math.cos(((ax + 90) * Math.PI) / 180), Math.sin(((ax + 90) * Math.PI) / 180)], v = [Math.cos((ax * Math.PI) / 180), Math.sin((ax * Math.PI) / 180)]; ell.push([Cb[0] + rd * Math.cos(t) * u[0] + rd * 0.35 * Math.sin(t) * v[0], Cb[1] + rd * Math.cos(t) * u[1] + rd * 0.35 * Math.sin(t) * v[1]]); }
    const objs = [DK.circ(O, Rd, { dash: true, w: 1.1 }), DK.poly([O, P1, P2], [], 'soft', { w: 1.6 }), DK.poly(ell, [], 'soft', { w: 1.4 }), DK.pt(O, 'O', 'w'), DK.dimAway(O, P1, `${l}cm`, P2)];
    return {
      instr: `右の図のように，母線の長さが ${l} cm の円すいを，頂点 O を中心として平面上ですべらないように転がしたところ，点線の円の上を 1 周してもとの位置にもどるまでに，ちょうど ${n} 回転しました。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [], 0.8, 200),
      items: [
        { q: '円すいの底面の半径を求めなさい。', a: `${rr} cm`, e: `【考え方】円すいが 1 回転すると，底面の円周と同じ長さだけ転がる。点線の円の周は，底面の円周の ${n} 倍。\n底面の半径を $r$ cm とすると，点線の円は半径 ${l} cm の円だから\n$2\\pi r\\times ${n}=2\\pi\\times ${l}$\n両辺を $2\\pi\\times ${n}$ でわって $r=${l}\\div ${n}=${rr}$\nよって ${rr} cm`, sp: 20, pts: 6 },
        { q: '円すいの展開図で，側面になるおうぎ形の中心角を求めなさい。', a: `$${360 / n}°$`, e: `【考え方】中心角は $360°\\times\\frac{\\text{底面の半径}}{\\text{母線}}$ で求める。\n底面の半径は ${rr} cm，母線は ${l} cm だから\n$360°\\times\\frac{${rr}}{${l}}=${360 / n}°$\nよって $${360 / n}°$`, sp: 10, pts: 4 },
        { q: '円すいの表面積を求めなさい。', a: `$${piTx(F(l * rr + rr * rr))}$ cm²`, e: `【考え方】表面積は，側面積＋底面積。側面積は $\\pi\\times$母線$\\times$底面の半径 で求める。\n側面積：$\\pi\\times ${l}\\times ${rr}=${l * rr}\\pi$\n底面積：$\\pi\\times ${rr}^{2}=${piTx(F(rr * rr))}$\n表面積：$${l * rr}\\pi+${piTx(F(rr * rr))}=${piTx(F(l * rr + rr * rr))}$\nよって $${piTx(F(l * rr + rr * rr))}$ cm²`, sp: 14, pts: 5 },
      ], spec: { n, rr, l },
    };
  } });

/* ---- 円すいの側面に糸をかける ---- */
T({ id: 'kukan_ex_cone_string', kind: 'block', unit: 'kukan', name: '円すいの側面に 1 周かけた糸の最短の長さ', level: 4, kw: '入試 円すい 展開図 おうぎ形 中心角 最短 糸 正三角形 側面積',
  gen(r) {
    const rr = r.int(1, 5), l = 6 * rr, Rd = 5, O = [0, 0], A = exPR(O, Rd, 60), A2 = exPR(O, Rd, 120);
    const net = exFit([DK.sect(O, Rd, 60, 120, { fill: 'soft' }), DK.pt(O, 'O', 's'), DK.pt(A, 'A', 'e'), DK.pt(A2, 'A′', 'w'), DK.ans(DK.seg(A, A2, { w: 2.2 })), DK.dimAway(O, A, `${l}cm`, A2)], [], 0.9, 170);
    return {
      instr: `右の図の円すいは，底面の半径が ${rr} cm，母線の長さが ${l} cm です。底面の円周上の点 A から，側面にそって糸を 1 周かけ，A までもどします。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: (() => {
        /* 円すいの見取図（底面の円周上の点 A に名前をつける）。母線の長さは右の辺にそってかく */
        const Rb = 2.8, ry = 0.85, Hc = Math.min(6.5, Rb * Math.sqrt(l * l - rr * rr) / rr), Ot = [0, Hc];
        const ell = (a0, a1) => { const o = []; for (let i = 0; i <= 24; i++) { const t = (a0 + ((a1 - a0) * i) / 24) * Math.PI / 180; o.push([Rb * Math.cos(t), ry * Math.sin(t)]); } return o; };
        const Ap = [Rb * Math.cos(235 * Math.PI / 180), ry * Math.sin(235 * Math.PI / 180)];
        return exFit([DK.poly(ell(180, 360), [], 'none', { open: true, w: 1.6 }), DK.poly(ell(0, 180), [], 'none', { open: true, dash: true, w: 1.1 }),
          DK.seg(Ot, [-Rb, 0], { w: 1.6 }), DK.seg(Ot, [Rb, 0], { w: 1.6 }), DK.seg([0, 0], [Rb, 0], { dash: true, w: 1 }), DK.seg(Ot, [0, 0], { dash: true, w: 1 }),
          DK.pt([0, 0], '', 'n', { dot: true }), DK.pt(Ap, 'A', 's', { dot: true }), DK.pt(Ot, 'O', 'n'),
          DK.txt([Rb / 2, 0.32], `${rr}cm`, { sz: 12 }), DK.dim(Ot, [Rb, 0], `${l}cm`, -0.8)], [], 0.8, 145);
      })(),
      items: [
        { q: '円すいの展開図で，側面になるおうぎ形の中心角を求めなさい。', a: '$60°$', e: `【考え方】中心角は $360°\\times\\frac{\\text{底面の半径}}{\\text{母線}}$ で求める（おうぎ形の弧の長さが底面の円周に等しい）。\n底面の半径は ${rr} cm，母線は ${l} cm だから\n$360°\\times\\frac{${rr}}{${l}}=60°$\nよって $60°$`, sp: 12, pts: 4 },
        { q: '糸の長さがもっとも短くなるとき，その長さを求めなさい。右の図は側面の展開図です（A′ は A と重なる点）。', a: `${l} cm`, e: `【考え方】側面を展開図にひらくと，糸が最短になるのは，A と A′ を結ぶ線分のとき。\n△OAA′ は OA $=$ OA′ $=${l}$ cm で，∠AOA′ $=60°$ の二等辺三角形。\n頂角が $60°$ だから，底角は $(180°-60°)\\div 2=60°$ で，3 つの角がすべて等しい正三角形。\nよって AA′ $=${l}$ cm`, fig: net, sp: 18, pts: 6 },
        { q: '円すいの側面積を求めなさい。', a: `$${l * rr}\\pi$ cm²`, e: `【考え方】側面は，半径 ${l} cm，中心角 $60°$ のおうぎ形。面積は 円の面積×$\\frac{\\text{中心角}}{360}$。\n$\\pi\\times ${l}^{2}\\times\\frac{60}{360}=${l * l}\\pi\\times\\frac{1}{6}=${l * rr}\\pi$\nよって $${l * rr}\\pi$ cm²`, sp: 10, pts: 4 },
      ], spec: { rr, l },
    };
  } });

/* ---- 円柱を斜めに切った立体 ---- */
T({ id: 'kukan_ex_slant_cyl', kind: 'block', unit: 'kukan', name: '円柱を斜めに切った立体の体積', level: 4, kw: '入試 円柱 切断 斜め 体積 側面積 2つ合わせる 工夫',
  gen(r) {
    const rr = r.int(2, 6), H1 = r.int(8, 14), H2 = r.int(3, H1 - 3), Rx = 2.2, Ry = 1.0, k = 5 / H1, hof = (t) => (H1 + H2) / 2 - ((H1 - H2) / 2) * Math.cos(t);
    const pts = (a0, a1, top) => { const o = []; for (let i = 0; i <= 30; i++) { const t = a0 + ((a1 - a0) * i) / 30; o.push([Rx * Math.cos(t), Ry * Math.sin(t) + (top ? k * hof(t) : 0)]); } return o; };
    const objs = [DK.poly(pts(0, 2 * Math.PI, true), [], 'soft', { w: 1.6 }), DK.poly(pts(Math.PI, 2 * Math.PI, false), [], 'none', { open: true, w: 1.6 }), DK.poly(pts(0, Math.PI, false), [], 'none', { open: true, dash: true, w: 1.1 }),
      DK.seg([-Rx, 0], [-Rx, k * H1], { w: 1.6 }), DK.seg([Rx, 0], [Rx, k * H2], { w: 1.6 }), DK.seg([0, 0], [Rx, 0], { dash: true, w: 1 }), DK.pt([0, 0], '', 'n', { dot: true }), DK.txt([Rx * 0.36, -0.42], `${rr}cm`, { sz: 12 }),
      DK.dim([-Rx, 0], [-Rx, k * H1], `${H1}cm`, -0.7), DK.dim([Rx, k * H2], [Rx, 0], `${H2}cm`, -0.7)];
    return {
      instr: `右の図は，底面の半径が ${rr} cm の円柱を，底面に平行でない平面で切った立体です。いちばん高いところは ${H1} cm，いちばん低いところは ${H2} cm です。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [], 1, 190),
      items: [
        { q: 'この立体と同じものをもう 1 つ用意し，一方を逆さまにして切り口どうしをぴったり合わせると，円柱ができます。その円柱の高さを求めなさい。', a: `${H1 + H2} cm`, e: `【考え方】一方を逆さまにして合わせると，いちばん高いところといちばん低いところがかさなる。\nどの場所でも，高さの合計は同じになる。\n$${H1}+${H2}=${H1 + H2}$\nよって ${H1 + H2} cm`, sp: 12, pts: 4 },
        { q: 'この立体の体積を求めなさい。', a: `$${piTx(F(rr * rr * (H1 + H2), 2))}$ cm³`, e: `【考え方】同じ立体 2 つで，底面の半径 ${rr} cm，高さ ${H1 + H2} cm の円柱ができる。この立体の体積は，その円柱の半分。\n円柱の体積は $\\pi\\times ${rr}^{2}\\times ${H1 + H2}=${rr * rr * (H1 + H2)}\\pi$\n$${rr * rr * (H1 + H2)}\\pi\\div 2=${piTx(F(rr * rr * (H1 + H2), 2))}$\nよって $${piTx(F(rr * rr * (H1 + H2), 2))}$ cm³`, sp: 14, pts: 5 },
        { q: 'この立体の側面積（底面と切り口をのぞいた曲面の面積）を求めなさい。', a: `$${piTx(F(rr * (H1 + H2)))}$ cm²`, e: `【考え方】体積と同じように，側面積も，高さ ${H1 + H2} cm の円柱の側面積の半分。\n円柱の側面積は $2\\pi\\times ${rr}\\times ${H1 + H2}=${2 * rr * (H1 + H2)}\\pi$\n$${2 * rr * (H1 + H2)}\\pi\\div 2=${piTx(F(rr * (H1 + H2)))}$\nよって $${piTx(F(rr * (H1 + H2)))}$ cm²`, sp: 14, pts: 5 },
      ], spec: { rr, H1, H2 },
    };
  } });

/* ---- 立方体の展開図：重なる頂点・辺 ---- */
function exNetVertexMap(cells) {
  /* さいころを展開図の上で転がして，展開図の格子点（ます目の角）が立方体のどの頂点になるかを調べる */
  const inNet = new Set(cells.map((c) => c.join(','))), vmap = new Map(), seen = new Set();
  const init = []; for (let id = 0; id < 8; id++) init.push([cells[0][0] + (id & 1), cells[0][1] + ((id >> 1) & 1), (id >> 2) & 1]);
  const roll = (pos, c, d) => pos.map(([x, y, z]) => {
    if (d === 'R') { const e = c[0] + 1; return [e + z, y, e - x]; }
    if (d === 'L') { const e = c[0]; return [e - z, y, x - e]; }
    if (d === 'U') { const e = c[1] + 1; return [x, e + z, e - y]; }
    const e = c[1]; return [x, e - z, y - e];
  });
  const visit = (c, pos) => {
    seen.add(c.join(','));
    for (const dx of [0, 1]) for (const dy of [0, 1]) { const id = pos.findIndex((p) => p[0] === c[0] + dx && p[1] === c[1] + dy && p[2] === 0); vmap.set(`${c[0] + dx},${c[1] + dy}`, id); }
    for (const [d, n] of [['R', [c[0] + 1, c[1]]], ['L', [c[0] - 1, c[1]]], ['U', [c[0], c[1] + 1]], ['D', [c[0], c[1] - 1]]]) if (inNet.has(n.join(',')) && !seen.has(n.join(','))) visit(n, roll(pos, c, d));
  };
  visit(cells[0], init);
  return vmap;
}
T({ id: 'kukan_ex_net_vertex', kind: 'block', unit: 'kukan', name: '立方体の展開図で重なる頂点と辺', level: 4, kw: '入試 立方体 展開図 組み立てる 重なる 頂点 辺',
  gen(r) {
    const o = tryUntil(() => {
      const base = netRandom(r); if (!netIsCube(base)) return null;
      const cells = netRandSym(r, base), W = Math.max(...cells.map((c) => c[0])) + 1, Hh = Math.max(...cells.map((c) => c[1])) + 1; if (W > 5 || Hh > 4) return null;
      const vmap = exNetVertexMap(cells), keys = [...vmap.keys()].map((k) => k.split(',').map(Number)).sort((p, q) => q[1] - p[1] || p[0] - q[0]);
      const letter = new Map(keys.map((k, i) => [k.join(','), String.fromCharCode(65 + i)]));
      const groups = new Map(); keys.forEach((k) => { const id = vmap.get(k.join(',')); if (!groups.has(id)) groups.set(id, []); groups.get(id).push(letter.get(k.join(','))); });
      /* 外まわりの辺（1 つのますにしかふくまれない辺） */
      const cnt = new Map(), E2 = (p, q) => [p, q].map((z) => z.join(',')).sort().join('|');
      cells.forEach(([x, y]) => [[[x, y], [x + 1, y]], [[x + 1, y], [x + 1, y + 1]], [[x, y + 1], [x + 1, y + 1]], [[x, y], [x, y + 1]]].forEach(([p, q]) => { const k = E2(p, q); cnt.set(k, (cnt.get(k) || 0) + 1); }));
      const bd = [...cnt.entries()].filter(([, v]) => v === 1).map(([k]) => k.split('|'));
      return { cells, W, Hh, vmap, keys, letter, groups, bd };
    }, (z) => z !== null, 3000);
    const { cells, W, Hh, vmap, keys, letter, groups } = o;
    const multi = [...groups.values()].filter((g) => g.length >= 2), g0 = r.pick(multi.filter((g) => g.length === 3).length && r.chance(0.5) ? multi.filter((g) => g.length === 3) : multi), X = r.pick(g0), others = g0.filter((v) => v !== X).sort();
    const e0 = r.pick(o.bd), idOf = (k) => vmap.get(k), pair = [idOf(e0[0]), idOf(e0[1])].sort().join('-');
    const e1 = o.bd.find((e) => e !== e0 && [idOf(e[0]), idOf(e[1])].sort().join('-') === pair && !(e[0] === e0[0] && e[1] === e0[1]));
    const L0 = e0.map((k) => letter.get(k)), L1 = [e1[0], e1[1]].sort((p, q) => (idOf(p) === idOf(e0[0]) ? -1 : 1)).map((k) => letter.get(k));
    const keyOf = (L) => [...letter.entries()].find((z) => z[1] === L)[0], grpOf = (L) => groups.get(vmap.get(keyOf(L))).filter((v) => v !== L);
    const cellsAt = (k) => { const [gx, gy] = k.split(',').map(Number); return cells.filter(([x, y]) => gx >= x && gx <= x + 1 && gy >= y && gy <= y + 1).map(([x, y]) => 'ます目 ' + [`${x},${y}`, `${x + 1},${y}`, `${x},${y + 1}`, `${x + 1},${y + 1}`].map((z) => letter.get(z)).sort().join('')); };
    const objs = cells.map(([x, y]) => DK.poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], [], 'soft', { w: 1.6 }));
    keys.forEach(([gx, gy]) => { let vx = 0, vy = 0; cells.forEach(([x, y]) => { if (gx >= x && gx <= x + 1 && gy >= y && gy <= y + 1) { vx += gx - (x + 0.5); vy += gy - (y + 0.5); } }); const L = Math.hypot(vx, vy) || 1; objs.push(DK.txt([gx + (vx / L) * 0.3, gy + (vy / L) * 0.3 - 0.12], letter.get(`${gx},${gy}`), { sz: 14 })); });
    return {
      instr: '右の図は立方体の展開図で，ます目の角に A から N までの記号をつけています。この展開図を組み立てて立方体をつくります。次の問いに答えなさい。',
      fig: exFit(objs, [[-0.2, -0.2], [W + 0.2, Hh + 0.2]], 0.4, 230),
      items: [
        { q: `点 ${X} と重なる点を，すべて答えなさい。`, a: `点 ${others.join('，点 ')}`, e: `【考え方】組み立てると，立方体の 1 つの頂点には 3 つの面が集まる。その頂点にあたる，3 つの面の角が重なる。\n点 ${X} をふくむます目は ${cellsAt(keyOf(X)).join('，')}。\nとなりあう面の辺どうしがつながるように，面を順に折り曲げていく。\nすると，点 ${others.join('，点 ')} が点 ${X} に重なる。\nよって 点 ${others.join('，点 ')}`, sp: 12, pts: 6 },
        { q: `辺 ${L0.join('')} と重なる辺を答えなさい。`, a: `辺 ${L1.join('')}`, e: `【考え方】辺が重なるとき，辺の両はしの点もそれぞれ重なる。まず，辺 ${L0.join('')} の両はしの点と重なる点を調べる。\n${[0, 1].map((i) => (grpOf(L0[i]).length ? `点 ${L0[i]} と重なる点は ${grpOf(L0[i]).join('，')}` : `点 ${L0[i]} はほかのどの点とも重ならない`)).join('。')}。\n展開図の外まわりの辺で，これらの点を両はしにもつ辺をさがす。\n${[0, 1].map((i) => (L1[i] === L0[i] ? `点 ${L0[i]} はそのまま${i ? 'だから' : 'で'}` : `点 ${L1[i]} は点 ${L0[i]} と重なる${i ? 'から' : 'し'}`)).join('，')}，辺 ${L1.join('')} が辺 ${L0.join('')} と重なる。\nよって 辺 ${L1.join('')}`, sp: 12, pts: 6 },
      ], spec: { cells, X, others, L0, L1 },
    };
  } });

/* ---- 水そうにおもりを入れる ---- */
const EX_WBLOCK = (() => {
  const o = [];
  for (const a of [20, 24, 30, 40]) for (const b of [15, 20, 24, 30]) for (const p of [6, 8, 10, 12]) for (const q of [5, 6, 8, 10]) for (let h = 6; h <= 15; h++) {
    const A = a * b, pq = p * q; if (pq * 3 > A) continue;
    const x1 = F(A * h, A - pq); if (!decStr(x1) || decStr(x1).length > 4) continue;
    for (let t2 = 3; t2 < x1.v - 1; t2++) { const x2 = F(h).add(F(pq * t2, A)); if (decStr(x2) && decStr(x2).length <= 4) o.push([a, b, p, q, h, t2]); }
  }
  return o;
})();
T({ id: 'kukan_ex_water_block', kind: 'block', unit: 'kukan', name: '水そうにおもりを入れたときの水の深さ', level: 4, kw: '入試 水そう 直方体 おもり 水の深さ 体積 底面積 場合分け',
  gen(r) {
    const [a, b, p, q, h, t2] = r.pick(EX_WBLOCK), A = a * b, pq = p * q, x1 = F(A * h, A - pq), t1 = Math.ceil(x1.v) + r.int(2, 5), x2 = F(h).add(F(pq * t2, A)), Ht = Math.ceil(Math.max(t1, x1.v)) + 4;
    const z = h / Ht, dec = (f) => decStr(f) || tx(f);
    return {
      instr: `右の図のような，底面が縦 ${b} cm，横 ${a} cm の長方形で，高さ ${Ht} cm の直方体の水そうに，深さ ${h} cm まで水が入っています。底面が縦 ${q} cm，横 ${p} cm の長方形である直方体のおもりを，底面が水そうの底にぴったりつくように入れます。次の問いに答えなさい。`,
      fig: { t: 'cuboid', p: { a, b, c: Ht, la: a + 'cm', lb: b + 'cm', lc: Ht + 'cm', lines: [{ a: [0, 0, z], b: [1, 0, z], w: 1.3 }, { a: [1, 0, z], b: [1, 1, z], w: 1.3 }, { a: [0, 0, z], b: [0, 1, z], dash: true, w: 1 }, { a: [0, 1, z], b: [1, 1, z], dash: true, w: 1 }] }, sc: 0.9 },
      items: [
        { q: `高さが ${t1} cm のおもりを入れたとき，水の深さは何 cm になりますか。`, a: `${dec(x1)} cm`, e: `【考え方】おもりが水面から出ると考え，水が入っている部分の底面積と，水の体積は変わらないことを使う。\nおもりの底面積は $${p}\\times ${q}=${pq}$，水そうの底面積は $${a}\\times ${b}=${A}$ だから，水が入る部分の底面積は $${A}-${pq}=${A - pq}$\n水の体積は $${A}\\times ${h}=${A * h}$ で変わらない。深さを $x$ cm とすると\n$${A - pq}x=${A * h}$ より $x=${dec(x1)}$\nこれはおもりの高さ ${t1} cm より低いので，水面からおもりが出ていて，考え方は正しい。\nよって ${dec(x1)} cm`, sp: 22, pts: 6 },
        { q: `(1) のおもりのかわりに，高さが ${t2} cm のおもりを入れたとき，水の深さは何 cm になりますか。`, a: `${dec(x2)} cm`, e: `【考え方】おもりが水面から出るか，完全にしずむかで場合分けする。\nおもりが水面から出ると考えると，水が入る部分の底面積は $${A}-${pq}=${A - pq}$ で，深さ $x$ は $${A - pq}x=${A * h}$ より $x=${dec(x1)}$\nこれはおもりの高さ ${t2} cm より深いので，このおもりは完全に水にしずむ。\nしずむときは，水とおもりの体積の和が，底面積 ${A} cm² で深さ $x$ cm の部分にはいる。\n水とおもりの体積の和は $${A * h}+${pq}\\times ${t2}=${A * h + pq * t2}$\n$${A}x=${A * h + pq * t2}$ より $x=${dec(x2)}$\nよって ${dec(x2)} cm`, sp: 22, pts: 7 },
      ], spec: { a, b, p, q, h, t1, t2 },
    };
  } });

/* ---- 直方体の辺上を動く点と三角すいの体積 ---- */
T({ id: 'kukan_ex_point_volume', kind: 'block', unit: 'kukan', name: '辺上を動く点と三角すいの体積', level: 4, kw: '入試 動点 直方体 三角すい 体積 比例 変域 場合分け',
  gen(r) {
    const [a, b] = r.pick([[4, 6], [6, 4], [6, 6], [4, 9], [6, 8], [8, 6], [3, 8], [6, 12]]), c = r.pick([4, 6, 8, 9, 10, 12]), k = F(a * b, 6), z1 = r.int(1, c - 1), Y = k.mul(z1), t3 = 2 * c + b;
    return {
      instr: `右の図の直方体で，AB $=${a}$ cm，AD $=${b}$ cm，AE $=${c}$ cm です。点 P は A を出発して，辺 AE，EH，HD 上を D まで，毎秒 1 cm の速さで動きます。P が A を出発してから $x$ 秒後の三角すい P-ABC の体積を $y$ cm³ とします。次の問いに答えなさい。`,
      fig: { t: 'cuboid', p: { a, b, c, vl: '1', la: a + 'cm', lb: b + 'cm', lc: c + 'cm', lines: [{ a: [0, 0, 0.55], b: 'B', w: 1.6 }, { a: [0, 0, 0.55], b: 'C', dash: true, w: 1.3 }, { a: 'A', b: 'C', dash: true, w: 1.3 }], marks: [{ p: [0, 0, 0.55], n: 'P', dx: 7, dy: -7 }] }, sc: 0.95 },
      items: [
        { q: 'P が辺 AE 上にあるとき，$y$ を $x$ の式で表しなさい。また，$x$ の変域を答えなさい。', a: `$y=${polyTx([[k, 'x']])}$（$0\\leqq x\\leqq ${c}$）`, e: `【考え方】三角すい P-ABC の底面を △ABC，高さを AP とみて，$\\frac{1}{3}$×底面積×高さ に $x$ を使って表す。\n△ABC は直角三角形で，面積は $\\frac{1}{2}\\times ${a}\\times ${b}=${(a * b) / 2}$\nP は毎秒 1 cm で AE 上を進むから，AP $=x$ cm で，これが高さになる。\n$y=\\frac{1}{3}\\times ${(a * b) / 2}\\times x=${polyTx([[k, 'x']])}$\nP が辺 AE 上にあるのは，AE $=${c}$ cm だから $0\\leqq x\\leqq ${c}$\nよって $y=${polyTx([[k, 'x']])}$，$0\\leqq x\\leqq ${c}$`, sp: 16, pts: 5 },
        { q: 'P が辺 EH 上にあるとき，$y$ の値を求めなさい。', a: `$y=${tx(k.mul(c))}$`, e: `【考え方】P が辺 EH 上にあると，P と底面 ABCD の距離（三角すいの高さ）は，いつも AE と同じ。\n高さは AE $=${c}$ cm で一定だから，体積も一定になる。\n$y=\\frac{1}{3}\\times ${(a * b) / 2}\\times ${c}=${tx(k.mul(c))}$\n（このとき $${c}\\leqq x\\leqq ${c + b}$）\nよって $y=${tx(k.mul(c))}$`, sp: 12, pts: 4 },
        { q: `$y=${tx(Y)}$ となる $x$ の値を，すべて求めなさい。`, a: `$x=${z1}，${t3 - z1}$`, e: `【考え方】$y=${tx(Y)}$ になる高さを求め，P がその高さになる位置を，辺 AE 上と辺 HD 上の両方で考える。\n高さを $h$ cm とすると，$\\frac{1}{3}\\times ${(a * b) / 2}\\times h=${tx(Y)}$ より $h=${z1}$（高さは ${z1} cm）。\n辺 EH 上では高さが ${c} cm で一定（$y=${tx(k.mul(c))}$）だから，あてはまらない。\n辺 AE 上：AP $=${z1}$ cm だから $x=${z1}$\n辺 HD 上：PD $=${z1}$ cm のとき高さが ${z1} cm。A から P までの道のりは $${c}+${b}+(${c}-${z1})=${t3 - z1}$ cm で，$x=${t3 - z1}$\nよって $x=${z1}，${t3 - z1}$`, sp: 20, pts: 6 },
      ], spec: { a, b, c, z1, Y: Y.v },
    };
  } });

/* ---- 軸からはなれた長方形の回転体 ---- */
T({ id: 'kukan_ex_donut', kind: 'block', unit: 'kukan', name: '軸からはなれた長方形を回転させた立体', level: 4, kw: '入試 回転体 円柱 くりぬく 体積 表面積 軸 長方形',
  gen(r) {
    const d = r.int(1, 4), w = r.int(2, 5), h = r.int(3, 8), R = d + w, V = (R * R - d * d) * h, S = 2 * R * h + 2 * d * h + 2 * (R * R - d * d);
    const objs = [DK.seg([0, -0.8], [0, h + 1], { dash: true, w: 1.3 }), DK.txt([-0.6, h + 0.7], '軸', { sz: 13 }), DK.poly([[d, 0], [R, 0], [R, h], [d, h]], ['A', 'B', 'C', 'D'], 'gray', { w: 1.8 }),
      DK.dim([0, 0], [d, 0], `${d}cm`, 0.9), DK.dim([d, 0], [R, 0], `${w}cm`, 0.9), DK.dim([R, 0], [R, h], `${h}cm`, 0.9)];
    return {
      instr: `右の図の長方形 ABCD を，直線（軸）のまわりに 1 回転させてできる立体について，次の問いに答えなさい。辺 AD と軸は平行で，AD と軸の間は ${d} cm はなれています。円周率は $\\pi$ とします。`,
      fig: exFit(objs, [], 1.2, 200),
      items: [
        { q: 'この立体の体積を求めなさい。', a: `$${piTx(F(V))}$ cm³`, e: `【考え方】長方形を回転させると，軸からはなれているため，まん中に穴があいた筒の形になる。\n外側の円柱：半径 ${R} cm（${d}＋${w}），高さ ${h} cm。くりぬく円柱：半径 ${d} cm，高さ ${h} cm。\n$\\pi\\times ${R}^{2}\\times ${h}-\\pi\\times ${d}^{2}\\times ${h}=${R * R * h}\\pi-${d * d * h}\\pi=${piTx(F(V))}$\nよって $${piTx(F(V))}$ cm³`, sp: 16, pts: 5 },
        { q: 'この立体の表面積を求めなさい。', a: `$${piTx(F(S))}$ cm²`, e: `【考え方】表面積は，外側の側面，内側の側面，上下の面（ドーナツ形）の和。\n外側の側面：$2\\pi\\times ${R}\\times ${h}=${piTx(F(2 * R * h))}$\n内側の側面：$2\\pi\\times ${d}\\times ${h}=${piTx(F(2 * d * h))}$\n上下の面：$(\\pi\\times ${R}^{2}-\\pi\\times ${d}^{2})\\times 2=${piTx(F(2 * (R * R - d * d)))}$\n$${piTx(F(2 * R * h))}+${piTx(F(2 * d * h))}+${piTx(F(2 * (R * R - d * d)))}=${piTx(F(S))}$\nよって $${piTx(F(S))}$ cm²`, sp: 22, pts: 7 },
      ], spec: { d, w, h },
    };
  } });

/* ---- 直方体の側面にかけた糸の最短の長さ（展開図と比例） ---- */
T({ id: 'kukan_ex_shortest', kind: 'block', unit: 'kukan', name: '直方体の側面にかけた糸（展開図と比例）', level: 4, kw: '入試 直方体 展開図 最短 糸 比例 三角すい 体積',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(3, 10), b: r.int(3, 10), c: r.int(3, 12) }), (z) => z.a !== z.b && (z.c * z.a) % (z.a + z.b) === 0 && (z.c * z.a) / (z.a + z.b) < z.c);
    const { a, b, c } = o, BP = (c * a) / (a + b), V = F(a * b * BP, 6), t = BP / c;
    return {
      instr: `右の図の直方体で，AB $=${a}$ cm，BC $=${b}$ cm，BF $=${c}$ cm です。頂点 A から，辺 BF 上の点 P を通って頂点 G まで，糸を面 ABFE と面 BCGF の上にかけます。糸の長さがもっとも短くなるとき，次の問いに答えなさい。`,
      fig: { t: 'cuboid', p: { a, b, c, vl: '1', la: a + 'cm', lb: b + 'cm', lc: c + 'cm', lines: [{ a: 'A', b: [1, 0, t], w: 2.2 }, { a: [1, 0, t], b: 'G', w: 2.2 }], marks: [{ p: [1, 0, t], n: 'P', dx: -16, dy: 4 }] }, sc: 0.95 },
      items: [
        { q: 'BP の長さを求めなさい。', a: `${BP} cm`, e: `【考え方】2 つの面を 1 つの長方形にひらくと，もっとも短い糸は A と G を結ぶ線分になる。\n展開図では，横の長さは $${a}+${b}=${a + b}$ cm，縦の長さは ${c} cm。A から G までの線分は，横に進んだ長さに比例して上がる。\nB までは横に ${a} cm 進むから，P の高さ BP は全体の高さ ${c} cm の $\\frac{${a}}{${a + b}}$ 倍。\n$${c}\\times\\frac{${a}}{${a + b}}=${BP}$\nよって ${BP} cm`, sp: 22, pts: 7 },
        { q: '三角すい P-ABC の体積を求めなさい。', a: `$${tx(V)}$ cm³`, e: `【考え方】△ABC を底面，BP を高さとみて，$\\frac{1}{3}$×底面積×高さ を求める。\n△ABC は，AB $=${a}$ cm，BC $=${b}$ cm の直角三角形で，面積は $\\frac{1}{2}\\times ${a}\\times ${b}=${(a * b) / 2}$\n高さは BP $=${BP}$ cm（BP は面 ABC に垂直）だから\n$\\frac{1}{3}\\times ${(a * b) / 2}\\times ${BP}=${tx(V)}$\nよって $${tx(V)}$ cm³`, sp: 14, pts: 5 },
      ], spec: { a, b, c, BP },
    };
  } });

