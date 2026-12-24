/* ================================================================
   中3　三平方の定理 — 追加の問題（すべて自作）
   平面の図は座標から長さ・角どおりにかく。立体は見取図（cuboid / cone / 自前の斜投影）で，検算は 3 次元の座標で行う。
   答えは根号をふくむ数（tpl_c_base.js の rq・rMul…）で正確に求め，2 乗した値（有理数）と，図の座標から測った小数の両方で照らす。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('sanhei_iso_height', [1, 2]);       // 高さ（教科書の例）→ 根号をふくむ面積
  setLvs('sanhei_cone', [1, 2]);             // 高さ → 体積
  setLvs('sanhei_pyramid', [2, 2, 3]);
  setLvs('sanhei_trapezoid', [2, 2]);
  setLvs('sanhei_fold', [2, 1, 3]);
  setLvs('sanhei_shortest', [3, 3]);
  setLvs('sanhei_ex_cube_cut', [2, 2, 4]);
  setLvs('sanhei_ex_tetra', [2, 3, 3]);
  setLvs('sanhei_ex_fold', [3, 3, 2]);

  const QI = '次の問いに答えなさい。';
  const QP = '次の問いに答えなさい。円周率は $\\pi$ とします。';
  const QC = '次の問いに答えなさい。座標の 1 目もりを 1 cm とします。';
  const XI = '次の図で，$x$ の値を求めなさい。';

  /* ---- 検算 ---- */
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6 * Math.max(1, Math.abs(exp)))) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  /* 根号をふくむ数（Map）が有理数ならその値 */
  const rRat = (p) => { if (!rIsRat(p)) throw new Error('有理数でない'); return p.get(1) || F(0); };
  /* √(分数)：√(n/d)＝√(nd)/d */
  const sqrtF = (f) => { f = F(f); if (f.n < 0) throw new Error('負の数の平方根'); return f.n === 0 ? new Map() : rq(F(1, f.d), f.n * f.d); };
  /* p ÷ q（q は 1 項 c√m。分母を有理化した形になる） */
  const rDiv = (p, q) => { if (q.size !== 1) throw new Error('rDiv'); const [[m, c]] = [...q]; return rMul(p, rq(F(1).div(c.mul(m)), m)); };
  /* 1 項の数 p について，p² が sq（分数）に等しいか，小数の値が val に等しいかを調べる */
  const ckR = (p, sq, val, msg) => {
    if (sq !== undefined && !rRat(rMul(p, p)).eq(F(sq))) throw new Error('検算NG（2 乗）' + (msg || ''));
    if (val !== undefined) ck(rVal(p), val, msg);
  };
  const RT = rTx;
  /* 図の中の文字（TeX でない）：2\sqrt{3} → 2√3，\frac{2\sqrt{3}}{3} → 2√3/3 */
  const plain = (p) => RT(p).replace(/\\sqrt\{(\d+)\}/g, '√$1').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2');
  /* √N を簡単にする式（簡単にならないときは √N だけ） */
  const sqChain = (N) => (sqTx(N) === `\\sqrt{${N}}` ? `\\sqrt{${N}}` : `\\sqrt{${N}}=${sqTx(N)}`);
  /* 係数（分数可）× √m の TeX */
  const RQ = (c, m) => RT(rq(c, m));
  /* 分数 f の 2 乗の TeX（整数なら 5^{2}，分数なら (\frac{1}{2})^{2}） */
  const sq2 = (f) => { f = F(f); return f.isInt && f.n >= 0 ? `${f.n}^{2}` : `(${tx(f)})^{2}`; };

  /* ---- 図の部品 ---- */
  const SG = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.6 }, o || {}));
  const TH = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.2 }, o || {}));
  const DS = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.1, dash: true }, o || {}));
  const LB = (M, n, nb, segs) => cPtG(M[n], n, nb.map((k) => M[k]), (segs || []).map(([p, q]) => [M[p], M[q]]));
  const mapM = (M, f) => { const o = {}; Object.keys(M).forEach((k) => { o[k] = f(M[k]); }); return o; };
  /* 斜投影の見取図（x：横，y：奥行き，z：高さ） */
  const P3 = (p) => [p[0] + 0.42 * p[1], p[2] + 0.3 * p[1]];
  const V3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mid: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2] };
  V3.len = (a) => Math.sqrt(V3.dot(a, a)); V3.dist = (a, b) => V3.len(V3.sub(a, b));

  /* ピタゴラス数（a²＋b²＝c²，c ≦ 50。a，b の順は両方） */
  const TRIP = [];
  for (let m = 2; m < 8; m++) for (let n = 1; n < m; n++) if ((m - n) % 2 && gcd(m, n) === 1) for (let k = 1; k * (m * m + n * n) <= 50; k++) { const a = k * (m * m - n * n), b = k * 2 * m * n, c = k * (m * m + n * n); TRIP.push([a, b, c], [b, a, c]); }

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 長方形・正方形の対角線と辺 ---- */
  T({ id: 'sanhei_x_rect_diag', unit: 'sanhei', sub: 'teiri', level: 1, name: '長方形・正方形の対角線と辺の長さ', kw: '三平方の定理 長方形 正方形 対角線 辺の長さ 1:1:√2', instr: QI, grid: 2, sp: 12, pts: 4, rep: 2,
    gen(r) {
      const kind = r.pick(['rect', 'rect', 'sq', 'sqinv', 'rectinv']);
      let w, h, q, a, e, ans, diag = null, askSide = false;
      if (kind === 'rect') {
        [w, h] = tryUntil(() => [r.int(3, 12), r.int(2, 9)], ([x, y]) => x > y && x <= 2.2 * y);
        const N = w * w + h * h; ans = rq(1, N); ckR(ans, N, Math.hypot(w, h), 'AC');
        q = '右の図の長方形 ABCD で，対角線 AC の長さを求めなさい。';
        a = `$AC=${sqTx(N)}$ cm`;
        e = `【考え方】長方形の対角線 AC を斜辺とする直角三角形 ABC で，三平方の定理を使う。\n△ABC は ∠B＝90° で，AB＝${h} cm，BC＝${w} cm\n$AC^{2}=${w}^{2}+${h}^{2}=${w * w}+${h * h}=${N}$\n$AC>0$ だから $AC=${sqTx(N)}$（cm）`;
      } else if (kind === 'sq') {
        w = h = r.int(2, 12); const N = 2 * w * w; ans = rq(1, N); ckR(ans, N, w * Math.SQRT2, 'AC');
        q = '右の図の正方形 ABCD で，対角線 AC の長さを求めなさい。';
        a = `$AC=${sqTx(N)}$ cm`;
        e = `【考え方】正方形の対角線 AC を斜辺とする直角二等辺三角形 ABC で，三平方の定理を使う。\n△ABC は ∠B＝90° で，AB＝BC＝${w} cm\n$AC^{2}=${w}^{2}+${w}^{2}=${N}$\n$AC>0$ だから $AC=${sqTx(N)}$（cm）`;
      } else if (kind === 'sqinv') {
        const d = r.int(2, 12); w = h = d / Math.SQRT2; diag = d; askSide = true; ans = rq(F(d, 2), 2); ckR(ans, F(d * d, 2), d / Math.SQRT2, 'AB');
        q = `右の図の正方形 ABCD で，対角線 AC の長さは ${d} cm です。この正方形の 1 辺の長さを求めなさい。`;
        a = `$${RT(ans)}$ cm`;
        e = `【考え方】1 辺を $x$ cm とすると，対角線 AC を斜辺とする直角二等辺三角形 ABC で三平方の定理が使える。\n△ABC は ∠B＝90° で，AB＝BC＝$x$ cm，AC＝${d} cm だから $x^{2}+x^{2}=${d}^{2}$\n$2x^{2}=${d * d}$ より $x^{2}=${tx(F(d * d, 2))}$\n$x>0$ だから $x=\\frac{${d}}{\\sqrt{2}}=${RT(ans)}$（cm）`;
      } else {
        const t = tryUntil(() => ({ c: r.int(4, 15), w: r.int(2, 13) }), (z) => z.w < z.c && z.c * z.c - z.w * z.w >= 4 && Math.sqrt(z.c * z.c - z.w * z.w) <= z.w && Math.sqrt(z.c * z.c - z.w * z.w) >= 0.45 * z.w);
        w = t.w; const N = t.c * t.c - w * w; h = Math.sqrt(N); diag = t.c; askSide = true; ans = rq(1, N); ckR(ans, N, Math.sqrt(t.c * t.c - w * w), 'AB');
        q = '右の図の長方形 ABCD で，辺 AB の長さを求めなさい。';
        a = `$AB=${sqTx(N)}$ cm`;
        e = `【考え方】対角線 AC（${t.c} cm）を斜辺とする直角三角形 ABC で，三平方の定理を使う。\n△ABC は ∠B＝90° で，BC＝${w} cm だから $AB^{2}+${w}^{2}=${t.c}^{2}$\n$AB^{2}=${t.c * t.c}-${w * w}=${N}$\n$AB>0$ だから $AB=${sqTx(N)}$（cm）`;
      }
      /* A 左上，B 左下，C 右下，D 右上 */
      const k = 5 / Math.max(w, h), B = [0, 0], C = [w * k, 0], D = [w * k, h * k], A = [0, h * k];
      const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'soft', { w: 1.6 }), DK.ra(B, C, A), DK.ra(D, A, C), TH(A, C)];
      if (kind !== 'sqinv') objs.push(DK.dim(B, C, `${w} cm`, 0.8));
      if (kind === 'rect') objs.push(DK.dim(A, B, `${h} cm`, 0.8));
      if (diag) objs.push(DK.dimTo(A, C, `${diag} cm`, D, 0.8));
      objs.push(askSide ? DK.ans(DK.dim(A, B, `${plain(ans)} cm`, 0.8)) : DK.ans(DK.dimTo(A, C, `${plain(ans)} cm`, D, 0.8)));
      return { q, a, e, fig: exFit(objs, [], 0.8, 150) };
    } });

  /* ---- 方眼の上の正方形（面積と 1 辺） ---- */
  T({ id: 'sanhei_x_grid_square', unit: 'sanhei', sub: 'teiri', level: 1, name: '方眼の上の正方形の面積と 1 辺の長さ', kw: '三平方の定理 方眼 正方形 面積 1辺 平方根 格子点', instr: QI, grid: 1, sp: 14, pts: 4,
    gen(r) {
      const [p, q] = tryUntil(() => [r.int(1, 4), r.int(1, 4)], ([x, y]) => x + y >= 3), n = p + q, mir = r.chance(0.5);
      let M = { A: [1 + q, 1], B: [1 + q + p, 1 + q], C: [1 + p, 1 + q + p], D: [1, 1 + p] };
      if (mir) M = mapM(M, (z) => [n + 2 - z[0], z[1]]);
      const S = p * p + q * q;
      ck(G2.area([M.A, M.B, M.C, M.D]), S, '面積'); ['AB', 'BC', 'CD', 'DA'].forEach((s) => ck(G2.dist(M[s[0]], M[s[1]]), Math.sqrt(S), s)); ck(G2.ang(M.B, M.A, M.C), 90, '∠B');
      const objs = [DK.poly([M.A, M.B, M.C, M.D], [], 'soft', { w: 1.8 }), LB(M, 'A', ['B', 'D']), LB(M, 'B', ['A', 'C']), LB(M, 'C', ['B', 'D']), LB(M, 'D', ['A', 'C']),
        DK.ans(DK.poly([[1, 1], [n + 1, 1], [n + 1, n + 1], [1, n + 1]], [], 'none', { dash: true, w: 1.2 }))];
      const tri = p === q ? `直角をはさむ 2 辺が ${p} cm の直角二等辺三角形` : `直角をはさむ 2 辺が ${Math.min(p, q)} cm，${Math.max(p, q)} cm の直角三角形`;
      return { q: '右の図は，1 目もりが 1 cm の方眼に，4 つの頂点が方眼の線の交点にある正方形 ABCD をかいたものです。この正方形の面積と，1 辺の長さを求めなさい。',
        a: `面積 $${S}$ cm²，1 辺 $${sqTx(S)}$ cm`,
        e: `【考え方】正方形のまわりに大きな正方形（図の点線）をつくり，すみの 4 つの直角三角形の面積をひく。1 辺は，面積が $x^{2}$ であることから求める。\n点線の正方形は 1 辺 ${p}+${q}＝${n} cm\nすみの 4 つの三角形は，${tri}で，面積は $\\frac{1}{2}\\times ${p}\\times ${q}\\times 4=${2 * p * q}$（cm²）\n面積は $${n}^{2}-${2 * p * q}=${S}$（cm²）\n1 辺を $x$ cm とすると $x^{2}=${S}$，$x>0$ だから $x=${sqTx(S)}$（cm）`,
        fig: DK.fig(n + 2, n + 2, 20, objs, { grid: true }) };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 高さを共有する 2 つの直角三角形 ---- */
  T({ id: 'sanhei_x_two_tri', unit: 'sanhei', sub: 'teiri', level: 2, name: '高さを共有する 2 つの直角三角形', kw: '三平方の定理 直角三角形 垂線 高さ 2回使う 辺の長さ', instr: XI, grid: 2, sp: 16, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ c: r.int(4, 15), m: r.int(1, 12), b: r.int(3, 16) }), (z) => {
        const h2 = z.c * z.c - z.m * z.m, x2 = z.b * z.b - h2; if (h2 <= 0 || x2 <= 0) return false;
        const h = Math.sqrt(h2), x = Math.sqrt(x2);
        return z.b !== z.c && x2 <= 90 && z.m >= 0.35 * h && x >= 0.35 * h && z.m <= 2 * h && x <= 2 * h && (z.m + x) <= 3.2 * h;
      });
      const { c, m, b } = o, h2 = c * c - m * m, x2 = b * b - h2, x = Math.sqrt(x2), h = Math.sqrt(h2);
      const M = { B: [0, 0], D: [m, 0], C: [m + x, 0], A: [m, h] };
      ck(G2.dist(M.A, M.B), c, 'AB'); ck(G2.dist(M.A, M.C), b, 'AC'); ckR(rq(1, x2), x2, G2.dist(M.D, M.C), 'x');
      const ce = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M.A, M.D), DK.ra(M.D, M.A, M.C), DK.pt(M.D, 'D', 's'),
        cLab(M.A, M.B, `${c} cm`, ce), cLab(M.A, M.C, `${b} cm`, ce), DK.dim(M.B, M.D, `${m} cm`, 0.6), DK.dim(M.D, M.C, 'x cm', 0.6)];
      return { q: 'AD⊥BC の △ABC', a: `$x=${sqTx(x2)}$`, e: `【考え方】共通の辺 AD を，△ABD と △ADC の 2 つの直角三角形で順に使う。\n△ABD で ∠ADB＝90° だから $AD^{2}+${m}^{2}=${c}^{2}$\n$AD^{2}=${c * c}-${m * m}=${h2}$\n△ADC で ∠ADC＝90° だから $x^{2}+AD^{2}=${b}^{2}$\n$x^{2}=${b * b}-${h2}=${x2}$，$x>0$ だから $x=${sqTx(x2)}$`, fig: exFit(objs, [], 0.8, 170) };
    } });

  /* ---- 直角三角形の斜辺への垂線（面積を 2 通りに） ---- */
  T({ id: 'sanhei_x_hyp_height', unit: 'sanhei', sub: 'teiri', level: 2, name: '直角三角形の斜辺にひいた垂線の長さ', kw: '三平方の定理 直角三角形 斜辺 垂線 高さ 面積 2通り 有理化', instr: XI, grid: 2, sp: 16, pts: 5,
    gen(r) {
      const [b, c] = tryUntil(() => [r.int(2, 12), r.int(2, 12)], ([u, v]) => u !== v && Math.max(u, v) <= 1.5 * Math.min(u, v) && (sqSimp(u * u + v * v)[0] >= 2 || sqSimp(u * u + v * v)[1] === 1));
      const s = b * b + c * c, L = Math.sqrt(s), BC = rq(1, s), AH = rq(F(b * c, s), s);
      /* B(0,0)，C(L,0)，A は BH＝c²/L，AH＝bc/L の点 */
      const M = { B: [0, 0], C: [L, 0], A: [(c * c) / L, (b * c) / L], H: [(c * c) / L, 0] };
      ck(G2.dist(M.A, M.B), c, 'AB'); ck(G2.dist(M.A, M.C), b, 'AC'); ck(G2.ang(M.A, M.B, M.C), 90, '∠A'); ckR(AH, F(b * b * c * c, s), G2.dist(M.A, M.H), 'AH');
      const ce = cCen([M.A, M.B, M.C]), left = M.H[0] < L / 2;
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M.A, M.H), DK.ra(M.H, M.A, left ? M.C : M.B), DK.ra(M.A, M.B, M.C), DK.pt(M.H, 'H', 's'),
        cLab(M.A, M.B, `${c} cm`, ce), cLab(M.A, M.C, `${b} cm`, ce), DK.dim(M.A, M.H, 'x cm', left ? 0.12 : -0.12)];
      return { q: '$\\angle BAC=90°$，AH⊥BC の △ABC',
        a: `$x=${RT(AH)}$`,
        e: `【考え方】斜辺 BC を三平方の定理で求め，△ABC の面積を 2 通りに表して $x$ を求める。\n△ABC は ∠A＝90° だから $BC^{2}=${c}^{2}+${b}^{2}=${s}$，$BC=${sqTx(s)}$\nAB，AC を底辺・高さと見ると，面積は $\\frac{1}{2}\\times ${c}\\times ${b}$\nBC を底辺，AH を高さと見ると，面積は $\\frac{1}{2}\\times ${RT(BC)}\\times x$\n$\\frac{1}{2}\\times ${RT(BC)}\\times x=\\frac{1}{2}\\times ${c}\\times ${b}$\nよって $x=\\frac{${b * c}}{${RT(BC)}}${rIsRat(BC) ? (gcd(b * c, Math.round(L)) > 1 ? `=${RT(AH)}$` : '$') : `$\n分母を有理化して $x=${RT(AH)}$`}`, fig: exFit(objs, [], 0.8, 185) };
    } });

  /* ---- 円すいの母線と表面積 ---- */
  const CONE_T = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [6, 8, 10], [2, 3, null]];
  T({ id: 'sanhei_x_cone_surface', unit: 'sanhei', sub: 'kukan', level: 2, name: '円すいの母線の長さと表面積', kw: '三平方の定理 円すい 母線 高さ 表面積 側面積 おうぎ形 空間図形', instr: QP, grid: 2, sp: 18, pts: 5,
    gen(r) {
      const [rr, h, l] = tryUntil(() => r.pick(CONE_T), (t) => t[2] !== null), giveR = r.chance(0.55), side = r.chance(0.35);
      chkEq(rr * rr + h * h, l * l, '三平方');
      const lat = F(rr * l), tot = F(rr * l + rr * rr);
      const first = giveR ? `母線の長さは $\\sqrt{${rr}^{2}+${h}^{2}}=${l}$（cm）` : `底面の半径は $\\sqrt{${l}^{2}-${h}^{2}}=${rr}$（cm）`;
      const latS = `側面のおうぎ形の弧の長さは底面の円周 $${2 * rr}\\pi$ cm に等しいから，側面積は $\\pi \\times ${l}^{2}\\times \\frac{${2 * rr}\\pi}{${2 * l}\\pi}=${piTx(lat)}$（cm²）`;
      return { q: giveR ? `底面の半径が ${rr} cm，高さが ${h} cm の円すいの${side ? '側面積' : '表面積'}を求めなさい。` : `母線の長さが ${l} cm，高さが ${h} cm の円すいの${side ? '側面積' : '表面積'}を求めなさい。`,
        a: `$${piTx(side ? lat : tot)}$ cm²`,
        e: `【考え方】円すいの高さ・底面の半径・母線は直角三角形をつくる。側面のおうぎ形の弧の長さは，底面の円周に等しい。\n${giveR ? `母線は $l^{2}=${rr}^{2}+${h}^{2}=${l * l}$ より $l=${l}$（cm）` : `底面の半径は $r^{2}=${l}^{2}-${h}^{2}=${rr * rr}$ より $r=${rr}$（cm）`}\n側面のおうぎ形の弧の長さは底面の円周 $2\\pi \\times ${rr}=${2 * rr}\\pi$（cm）\n側面積は $\\frac{1}{2}\\times ${l}\\times ${2 * rr}\\pi=${piTx(lat)}$（cm²）${side ? '' : `\n底面積は $\\pi \\times ${rr}^{2}=${rr * rr}\\pi$（cm²）\n表面積は $${piTx(lat)}+${rr * rr}\\pi=${piTx(tot)}$（cm²）`}`,
        fig: { t: 'cone', p: giveR ? { r: rr, h, rl: `${rr} cm`, hl: `${h} cm` } : { r: rr, h, hl: `${h} cm`, ll: `${l} cm` }, sc: 0.75 } };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 3 辺の長さから三角形の高さと面積 ---- */
  const LEGS = {};
  TRIP.forEach(([p, q, c]) => { if (c <= 40) (LEGS[p] = LEGS[p] || []).push([q, c]); });
  const HCAND = Object.keys(LEGS).map(Number).filter((h) => LEGS[h].length >= 1);
  T({ id: 'sanhei_x_tri_3sides', unit: 'sanhei', sub: 'heimen', level: 3, name: '3 辺の長さがわかる三角形の高さと面積（方程式）', kw: '三平方の定理 三角形 3辺 高さ 面積 方程式 垂線', instr: QI, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const o = tryUntil(() => { const h = r.pick(HCAND), [m, c] = r.pick(LEGS[h]), [n, b] = r.pick(LEGS[h]); return { h, m, c, n, b }; },
        (z) => z.m !== z.n && z.m + z.n <= 40 && cAngOK([[z.m, z.h], [0, 0], [z.m + z.n, 0]], 28) && z.h <= 1.1 * (z.m + z.n) && z.h >= 0.35 * (z.m + z.n));
      const { h, m, c, n, b } = o, a = m + n, x = F(a * a + c * c - b * b, 2 * a), S = F(a * h, 2);
      chkEq(x, m, 'BH'); chkEq(c * c - m * m, h * h, 'AH');
      const M = { B: [0, 0], C: [a, 0], A: [m, h], H: [m, 0] }, k = 6 / a, Ms = mapM(M, (p) => G2.mul(p, k)), ce = cCen([Ms.A, Ms.B, Ms.C]);
      ck(G2.dist(M.A, M.C), b, 'AC'); ck(G2.dist(M.A, M.B), c, 'AB');
      const objs = [DK.poly([Ms.A, Ms.B, Ms.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(Ms.A, Ms.H), DK.ra(Ms.H, Ms.A, Ms.C), DK.pt(Ms.H, 'H', 's'),
        cLab(Ms.A, Ms.B, `${c} cm`, ce), cLab(Ms.A, Ms.C, `${b} cm`, ce), DK.dim(Ms.B, Ms.C, `${a} cm`, 1.0)];
      return { q: `右の図の △ABC で，AB＝${c} cm，BC＝${a} cm，CA＝${b} cm です。頂点 A から辺 BC に垂線 AH をひくとき，AH の長さと △ABC の面積を求めなさい。`,
        a: `AH＝${h} cm，面積 $${tx(S)}$ cm²`,
        e: `【考え方】共通の辺 AH について，△ABH と △ACH の 2 つの直角三角形で $AH^{2}$ を 2 通りに表し，BH を $x$ として方程式をつくる。\nBH＝$x$ cm とすると HC＝$(${a}-x)$ cm\n△ABH で $AH^{2}=${c}^{2}-x^{2}$，△ACH で $AH^{2}=${b}^{2}-(${a}-x)^{2}$\n$${c}^{2}-x^{2}=${b}^{2}-(${a}-x)^{2}$ を展開して整理すると $${2 * a}x=${a * a + c * c - b * b}$ より $x=${m}$\n△ABH で $AH^{2}=${c}^{2}-${m}^{2}=${h * h}$，$AH>0$ だから $AH=${h}$（cm）\n△ABC＝$\\frac{1}{2}\\times ${a}\\times ${h}=${tx(S)}$（cm²）`,
        fig: exFit(objs, [], 0.8, 200) };
    } });

  /* ---- 直角三角形の内接円 ---- */
  const INC = TRIP.filter(([p, q, c]) => c <= 30 && Math.max(p, q) <= 2.4 * Math.min(p, q));
  T({ id: 'sanhei_x_incircle', unit: 'sanhei', sub: 'heimen', level: 3, name: '直角三角形の内接円の半径と中心までの距離', kw: '三平方の定理 内接円 半径 接線 直角三角形 面積 中心', instr: QI, grid: 1, sp: 22, pts: 6,
    gen(r) {
      const [a, b, c] = r.pick(INC), giveBC = r.chance(0.5), toA = r.chance(0.5), rad = (a + b - c) / 2;
      /* BC＝a，CA＝b，AB＝c，∠C＝90°。C(0,0)，B(a,0)，A(0,b)，中心 O(r,r) */
      const S = F(a * b, 2), rr = S.mul(2).div(a + b + c);
      chkEq(rr, rad, '内接円の半径');
      const M = { C: [0, 0], B: [a, 0], A: [0, b], O: [rad, rad] };
      ['AB', 'BC', 'CA'].forEach((s) => { const f = G2.foot(M.O, M[s[0]], M[s[1]]); ck(G2.dist(M.O, f), rad, '接する ' + s); });
      const tv = toA ? b - rad : a - rad, D2 = rad * rad + tv * tv, OX = rq(1, D2);
      ckR(OX, D2, G2.dist(M.O, toA ? M.A : M.B), 'O までの距離');
      const k = 8 / Math.max(a, b), Ms = mapM(M, (p) => G2.mul(p, k)), ce = cCen([Ms.A, Ms.B, Ms.C]), X = toA ? 'A' : 'B';
      const objs = [DK.poly([Ms.A, Ms.B, Ms.C], [], 'none', { w: 1.6 }), DK.circ(Ms.O, rad * k, { w: 1.4 }), DK.ra(Ms.C, Ms.A, Ms.B), TH(Ms.O, Ms[X], { dash: true }), DK.pt(Ms.O, 'O', 'w'),
        LB(Ms, 'A', ['B', 'C', 'O']), LB(Ms, 'B', ['A', 'C', 'O']), LB(Ms, 'C', ['A', 'B']), cLab(Ms.A, Ms.B, `${c} cm`, ce), giveBC ? DK.dim(Ms.C, Ms.B, `${a} cm`, 0.8) : DK.dim(Ms.A, Ms.C, `${b} cm`, 0.8)];
      const other = giveBC ? `CA＝$\\sqrt{${c}^{2}-${a}^{2}}=${b}$（cm）` : `BC＝$\\sqrt{${c}^{2}-${b}^{2}}=${a}$（cm）`;
      const P = toA ? 'Q' : 'P', sideN = toA ? 'CA' : 'BC', sideL = toA ? b : a;
      return { q: `右の図のように，$\\angle C=90°$ の直角三角形 ABC に円 O が内接しています。AB＝${c} cm，${giveBC ? `BC＝${a}` : `CA＝${b}`} cm のとき，円 O の半径と，線分 O${X} の長さを求めなさい。`,
        a: `半径 ${rad} cm，O${X}＝$${sqTx(D2)}$ cm`,
        e: `【考え方】三平方の定理で残りの辺を求め，△ABC の面積を 3 つの三角形に分けて半径を出す。つぎに，接点をとって直角三角形 O${X}${P} をつくる。\n${other}\n内接円の半径を $r$ cm とすると，△ABC＝△OBC＋△OCA＋△OAB より $\\frac{1}{2}\\times ${a}\\times ${b}=\\frac{1}{2}r(${a}+${b}+${c})$\n$${a * b}=${a + b + c}r$ より $r=${rad}$（cm）\n円 O と辺 ${sideN} の接点を ${P} とすると，O${P}⊥${sideN}，O${P}＝${rad} cm。∠C＝90° だから C，O と 2 つの接点でできる四角形は 1 辺 ${rad} cm の正方形で，C${P}＝${rad} cm\n${X}${P}＝$${sideL}-${rad}=${tv}$（cm）\n△O${X}${P} で $O${X}^{2}=${rad}^{2}+${tv}^{2}=${D2}$，$O${X}>0$ だから $O${X}=${sqTx(D2)}$（cm）`,
        fig: exFit(objs, [], 0.8, 240) };
    } });

  /* ---- 座標平面上の三角形の形と面積 ---- */
  T({ id: 'sanhei_x_coord_tri', unit: 'sanhei', sub: 'heimen', level: 3, name: '座標平面上の三角形の形（三平方の定理の逆）と面積', kw: '三平方の定理の逆 座標 2点間の距離 直角三角形 二等辺三角形 面積', instr: QC, grid: 1, sp: 22, pts: 6,
    gen(r) {
      /* 答えの形（二等辺・直角・直角二等辺）が同じくらい出るように，先に形を決める */
      const kind0 = r.pick(['riso', 'right', 'iso']);
      const o = tryUntil(() => {
        const kind = kind0;
        let V, P, Q; // V：直角または頂角の頂点
        if (kind === 'iso') {
          const Mm = [r.int(-4, 4), r.int(-4, 4)], u = [r.nz(-2, 2), r.nz(-2, 2)], t = r.pick([2, 3]);
          P = [Mm[0] - u[0], Mm[1] - u[1]]; Q = [Mm[0] + u[0], Mm[1] + u[1]]; V = [Mm[0] - t * u[1], Mm[1] + t * u[0]];
        } else if (kind === 'riso') {
          V = [r.int(-5, 5), r.int(-5, 5)]; const v = [r.nz(-4, 4), r.nz(-4, 4)];
          P = [V[0] + v[0], V[1] + v[1]]; Q = [V[0] - v[1], V[1] + v[0]];
        } else {
          /* 直角をはさむ 2 辺の比が 1：2 か 1：3（二等辺にならない） */
          V = [r.int(-5, 5), r.int(-5, 5)]; const v = [r.nz(-3, 3), r.nz(-3, 3)], g = gcd(Math.abs(v[0]), Math.abs(v[1])), w = [-v[1] / g, v[0] / g], t = r.pick([2, 3]) * (r.chance(0.5) ? 1 : -1);
          P = [V[0] + v[0], V[1] + v[1]]; Q = [V[0] + t * w[0], V[1] + t * w[1]];
        }
        return { kind, V, P, Q };
      }, (z) => (z.kind !== 'right' || G2.dist(z.V, z.P) !== G2.dist(z.V, z.Q)) && [z.V, z.P, z.Q].every((p) => Math.abs(p[0]) <= 5 && Math.abs(p[1]) <= 5 && p[0] !== 0 && p[0] !== -1 && p[1] !== 0 && p[1] !== -1 && !(Math.abs(p[0]) <= 1 && Math.abs(p[1]) <= 1)) && cAngOK([z.V, z.P, z.Q], 25)
        && [[z.V, z.P], [z.P, z.Q], [z.Q, z.V]].every(([p, q]) => G2.dist(p, q) >= 2.2) && G2.area([z.V, z.P, z.Q]) >= 4 && [[z.V, z.P], [z.P, z.Q], [z.Q, z.V]].filter(([p, q]) => p[0] !== q[0] && p[1] !== q[1]).length >= 2, 6000);
      const { kind } = o, names = r.shuffle(['A', 'B', 'C']), M = { [names[0]]: o.V, [names[1]]: o.P, [names[2]]: o.Q };
      const d2 = (p, q) => (M[p][0] - M[q][0]) ** 2 + (M[p][1] - M[q][1]) ** 2;
      const sides = ['AB', 'BC', 'CA'], s2 = {}; sides.forEach((s) => { s2[s] = d2(s[0], s[1]); });
      /* 総当たりで形を判定（作るときの kind と照らす） */
      const srt = sides.slice().sort((x, y) => s2[x] - s2[y]), isRight = s2[srt[0]] + s2[srt[1]] === s2[srt[2]], eqPair = sides.filter((x, i) => sides.some((y, j) => j !== i && s2[x] === s2[y]));
      const isIso = eqPair.length >= 2;
      if ((kind === 'riso') !== (isRight && isIso) || (kind === 'right') !== (isRight && !isIso) || (kind === 'iso') !== (!isRight && isIso)) throw new Error('検算NG 形');
      const S = F(Math.abs((M.B[0] - M.A[0]) * (M.C[1] - M.A[1]) - (M.C[0] - M.A[0]) * (M.B[1] - M.A[1])), 2);
      const V = names[0], other = names.slice(1).sort(), sideV = [V + other[0], V + other[1]].map((s) => sides.find((x) => x === s || x === s[1] + s[0]));
      const len = (s) => `$${s}^{2}=${Math.abs(M[s[0]][0] - M[s[1]][0])}^{2}+${Math.abs(M[s[0]][1] - M[s[1]][1])}^{2}=${s2[s]}$`;
      const headE = sides.map(len).join('\n');
      let typ, eb;
      if (kind !== 'iso') {
        const hyp = srt[2], legs = [srt[0], srt[1]].sort();
        ck(Math.sqrt(s2[legs[0]] * s2[legs[1]]) / 2, S.v, '面積');
        typ = `$\\angle ${V}=90°$ の直角${kind === 'riso' ? '二等辺' : ''}三角形`;
        const area = `面積は $\\frac{1}{2}\\times ${sqTx(s2[legs[0]])}\\times ${sqTx(s2[legs[1]])}=${tx(S)}$（cm²）`;
        eb = `最も長い辺は ${hyp}。$${s2[legs[0]]}+${s2[legs[1]]}=${s2[hyp]}$ だから $${legs[0]}^{2}+${legs[1]}^{2}=${hyp}^{2}$ で，三平方の定理の逆より $\\angle ${V}=90°$${kind === 'riso' ? `\n$${legs[0]}^{2}=${legs[1]}^{2}=${s2[legs[0]]}$ だから ${legs[0]}＝${legs[1]}` : ''}\n直角をはさむ 2 辺は ${legs[0]}＝$${sqTx(s2[legs[0]])}$ cm，${legs[1]}＝$${sqTx(s2[legs[1]])}$ cm だから\n${area}`;
      } else {
        const base = sides.find((s) => !s.includes(V)), Mm = [(M[base[0]][0] + M[base[1]][0]) / 2, (M[base[0]][1] + M[base[1]][1]) / 2];
        const am2 = (M[V][0] - Mm[0]) ** 2 + (M[V][1] - Mm[1]) ** 2, area = rSc(rMul(rq(1, s2[base]), rq(1, am2)), F(1, 2));
        chkEq(rRat(area), S, '面積');
        typ = `${sideV[0]}＝${sideV[1]} の二等辺三角形`;
        eb = `${sideV[0]}＝${sideV[1]} だから二等辺三角形。最も長い辺の 2 乗は ${s2[srt[2]]}，ほかの 2 辺の 2 乗の和は $${s2[srt[0]]}+${s2[srt[1]]}=${s2[srt[0]] + s2[srt[1]]}$ で等しくないから，直角三角形ではない\n辺 ${base} の中点を M とすると M$(${Mm[0]},\\ ${Mm[1]})$\n${sideV[0]}＝${sideV[1]} の二等辺三角形だから，中点 M と結ぶと ${V}M⊥${base}\n$${V}M^{2}=${Math.abs(M[V][0] - Mm[0])}^{2}+${Math.abs(M[V][1] - Mm[1])}^{2}=${am2}$ だから $${V}M=${sqTx(am2)}$（cm）\n$${base}=\\sqrt{${s2[base]}}${'\\sqrt{' + s2[base] + '}' === sqTx(s2[base]) ? '' : '=' + sqTx(s2[base])}$（cm）\n面積は $\\frac{1}{2}\\times ${sqTx(s2[base])}\\times ${sqTx(am2)}=${tx(S)}$（cm²）`;
      }
      const pt = (n) => `${n}$(${M[n][0]},\\ ${M[n][1]})$`;
      return { q: `3 点 ${pt('A')}，${pt('B')}，${pt('C')} を頂点とする △ABC は，どんな三角形ですか。また，△ABC の面積を求めなさい。`,
        a: `${typ}，面積 $${tx(S)}$ cm²`,
        e: `【考え方】3 辺の長さの 2 乗を求め，三平方の定理の逆で三角形の形を調べる。面積はその長さを使って求める。\n${headE}\n${eb}`,
        fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 14, pts: ['A', 'B', 'C'].map((n) => ({ x: M[n][0], y: M[n][1] })), polys: [{ p: [M.A, M.B, M.C], f: 'soft', n: ['A', 'B', 'C'] }] } } };   /* 頂点の名前は三角形の外側に */
    } });

  /* ---- 球の切り口 ---- */
  T({ id: 'sanhei_x_sphere_cut', unit: 'sanhei', sub: 'kukan', level: 3, name: '球を平面で切った切り口（中心からの距離・球の表面積と体積）', kw: '三平方の定理 球 切り口 円 中心からの距離 表面積 体積 空間図形', instr: QP, grid: 1, sp: 20, pts: 6,
    gen(r) {
      const kind = r.pick(['dist', 'dist', 'surf', 'vol']);
      let R, d, rho2, q, a, e, dSh;
      if (kind === 'dist') {
        R = r.int(3, 10); rho2 = tryUntil(() => r.int(2, R * R - 2), (v) => v >= 0.25 * R * R && v <= 0.85 * R * R); const d2 = R * R - rho2; d = Math.sqrt(d2);
        ckR(rq(1, d2), d2, Math.sqrt(R * R - rho2), 'OH');
        q = `右の図のように，半径 ${R} cm の球を，中心 O から離れた平面で切ったところ，切り口は面積が $${rho2}\\pi$ cm² の円になりました。切り口の円の中心を H，円周上の 1 点を A とするとき，線分 OH の長さを求めなさい。`;
        a = `$OH=${sqTx(d2)}$ cm`;
        e = `【考え方】球を平面で切った切り口は円。中心 O から切り口の円の中心 H に垂線 OH をひくと，△OHA が直角三角形になる。\n切り口の円の半径を $x$ cm とすると，面積は $\\pi x^{2}=${rho2}\\pi$ より $x^{2}=${rho2}$\n△OHA で ∠OHA＝90°，OA＝${R} cm（球の半径）だから $OH^{2}+HA^{2}=OA^{2}$\n$OH^{2}=${R}^{2}-${rho2}=${d2}$\n$OH>0$ だから $OH=${sqTx(d2)}$（cm）`;
      } else if (kind === 'surf') {
        const rho = r.int(2, 8); d = tryUntil(() => r.int(1, 8), (v) => v >= 0.3 * rho && v <= 1.6 * rho); rho2 = rho * rho; R = Math.sqrt(rho2 + d * d);
        const R2 = rho2 + d * d;
        q = `右の図のように，球を，中心 O からの距離が ${d} cm の平面で切ったところ，切り口は周の長さが $${2 * rho}\\pi$ cm の円になりました。切り口の円の中心を H，円周上の 1 点を A とします。この球の表面積を求めなさい。`;
        a = `$${piTx(F(4 * R2))}$ cm²`;
        e = `【考え方】切り口の円の半径と，中心 O からの距離 OH から，球の半径 OA を三平方の定理で求める。\n切り口の円周が $${2 * rho}\\pi$ cm だから，半径を $x$ cm とすると $2\\pi x=${2 * rho}\\pi$ より $x=${rho}$\n△OHA で ∠OHA＝90°，OH＝${d} cm，HA＝${rho} cm だから $OA^{2}=${d}^{2}+${rho}^{2}=${R2}$\n球の表面積は $4\\pi \\times OA^{2}=4\\pi \\times ${R2}=${piTx(F(4 * R2))}$（cm²）`;
      } else {
        const [p0, q0, R0] = r.pick(TRIP.filter((t) => t[2] <= 15 && t[1] / t[2] >= 0.2 && t[1] / t[2] <= 0.85)); rho2 = p0 * p0; d = q0; R = R0; const rho = p0;
        q = `右の図のように，球を，中心 O からの距離が ${d} cm の平面で切ったところ，切り口は周の長さが $${2 * rho}\\pi$ cm の円になりました。切り口の円の中心を H，円周上の 1 点を A とします。この球の体積を求めなさい。`;
        a = `$${piTx(F(4 * R * R * R, 3))}$ cm³`;
        e = `【考え方】切り口の円の半径と，中心 O からの距離 OH から，球の半径 OA を三平方の定理で求める。\n切り口の円周が $${2 * rho}\\pi$ cm だから，半径を $x$ cm とすると $2\\pi x=${2 * rho}\\pi$ より $x=${rho}$\n△OHA で ∠OHA＝90°，OH＝${d} cm，HA＝${rho} cm だから $OA^{2}=${d}^{2}+${rho}^{2}=${d * d + rho * rho}$，$OA=${R}$（cm）\n球の体積は $\\frac{4}{3}\\pi \\times ${R}^{3}=${piTx(F(4 * R * R * R, 3))}$（cm³）`;
      }
      ck(rho2 + d * d, R * R, '三平方');
      /* 図：半径 3 の円。切り口は中心から dSh 上の水平な楕円（前は実線，うしろは破線） */
      dSh = (3 * d) / R; const rS = Math.sqrt(9 - dSh * dSh), O = [0, 0], H = [0, dSh], A = [rS, dSh];
      if (dSh < 0.5 || dSh > 2.6) throw new Error('形');
      const ell = (a0, a1) => { const pts = []; for (let i = 0; i <= 24; i++) { const t = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180; pts.push([rS * Math.cos(t), dSh + 0.3 * rS * Math.sin(t)]); } return pts; };
      const objs = [DK.circ(O, 3, { w: 1.6 }), DK.poly(ell(180, 360), [], 'none', { open: true, w: 1.4 }), DK.poly(ell(0, 180), [], 'none', { open: true, dash: true, w: 1.1 }),
        TH(O, H, { dash: true }), TH(H, A), TH(O, A), DK.ra(H, O, A), DK.pt(O, 'O', 'w'), DK.pt(H, 'H', 'nw'), DK.pt(A, 'A', 'e')];
      return { q, a, e, fig: exFit(objs, [], 0.6, 160) };
    } });

  /* ---- 半円に内接する正方形 ---- */
  T({ id: 'sanhei_x_semicircle_sq', unit: 'sanhei', sub: 'heimen', level: 3, name: '半円に内接する正方形（1 辺・面積）', kw: '三平方の定理 半円 正方形 内接 半径 面積 有理化', instr: QP, grid: 1, sp: 20, pts: 6,
    gen(r) {
      const kind = r.pick(['side', 'side', 'shade']);
      let rad, s, q, a, e;
      if (kind === 'side') {
        rad = r.int(2, 10); s = (2 * rad) / Math.sqrt(5);
        const side = rq(F(2 * rad, 5), 5), area = F(4 * rad * rad, 5);
        ckR(side, area, s, '1 辺'); chkEq(area.mul(5).div(4), rad * rad, '三平方');
        q = `右の図のように，半径 ${rad} cm の半円の中に，辺 AB が直径の上にあり，頂点 C，D が弧の上にある正方形 ABCD があります。この正方形の 1 辺の長さと面積を求めなさい。`;
        a = `1 辺 $${RT(side)}$ cm，面積 $${tx(area)}$ cm²`;
        e = `【考え方】半円の中心 O と頂点 C を結ぶと，OC は半径。直角三角形 OBC で三平方の定理を使う。\n正方形の 1 辺を $2x$ cm とする。正方形は半円の中心 O について対称だから，O は AB の中点で OB＝$x$ cm\nBC＝$2x$ cm，OC＝${rad} cm（半径）\n△OBC で ∠OBC＝90° だから $x^{2}+(2x)^{2}=${rad}^{2}$\n$5x^{2}=${rad * rad}$ より $x^{2}=${tx(F(rad * rad, 5))}$，$x>0$ だから $x=${RQ(F(rad, 5), 5)}$\n1 辺は $2x=${RT(side)}$（cm），面積は $(2x)^{2}=4x^{2}=${tx(area)}$（cm²）`;
      } else {
        const hs = r.int(1, 6); s = 2 * hs; rad = hs * Math.sqrt(5);
        const semi = F(5 * hs * hs, 2), sq = 4 * hs * hs;
        ck(Math.PI * rad * rad / 2 - s * s, semi.v * Math.PI - sq, '面積');
        q = `右の図のように，半円の中に，辺 AB が直径の上にあり，頂点 C，D が弧の上にある 1 辺 ${s} cm の正方形 ABCD があります。半円から正方形をのぞいた部分の面積を求めなさい。`;
        a = `$${piTx(semi)}-${sq}$ cm²`;
        e = `【考え方】半円の面積から正方形の面積をひく。半径 OC は三平方の定理で求める。\n半円の中心を O とすると，O は AB の中点だから OB＝${s}÷2＝${hs}（cm），BC＝${s} cm\n△OBC で ∠OBC＝90° だから $OC^{2}=${hs}^{2}+${s}^{2}=${5 * hs * hs}$\n半円の面積は $\\pi \\times OC^{2}\\times \\frac{1}{2}=\\pi \\times ${5 * hs * hs}\\times \\frac{1}{2}=${piTx(semi)}$（cm²）\n正方形の面積は $${s}^{2}=${sq}$（cm²）\nよって，求める面積は $${piTx(semi)}-${sq}$（cm²）`;
      }
      /* 図：半径 4 の半円 */
      const k = 4 / rad, h = s * k, O = [0, 0], M = { A: [-h / 2, 0], B: [h / 2, 0], C: [h / 2, h], D: [-h / 2, h], O };
      ck(G2.dist(O, M.C), 4, 'C は弧の上');
      const objs = [DK.arc(O, 4, 0, 180, { w: 1.6 }), SG([-4, 0], [4, 0]), DK.poly([M.A, M.B, M.C, M.D], [], kind === 'shade' ? 'white' : 'soft', { w: 1.5 }), DK.ra(M.B, M.C, [4, 0]), DK.pt(O, 'O', 's'),
        DK.pt(M.A, 'A', 's'), DK.pt(M.B, 'B', 's'), DK.pt(M.C, 'C', 'ne'), DK.pt(M.D, 'D', 'nw')];
      if (kind === 'shade') objs.unshift(DK.sect(O, 4, 0, 180, { fill: 'soft', w: 0.01 }));
      else objs.push(DK.ans(TH(O, M.C, { dash: true })));
      return { q, a, e, fig: exFit(objs, [], 0.7, 180) };
    } });

  /* ---- 正六角形の対角線と面積 ---- */
  T({ id: 'sanhei_x_hexagon', unit: 'sanhei', sub: 'heimen', level: 3, name: '正六角形の対角線と面積', kw: '三平方の定理 正六角形 対角線 正三角形 面積 30度 60度', instr: QI, grid: 1, sp: 20, pts: 6,
    gen(r) {
      const kind = r.pick(['hex', 'ace', 'acdf', 'fromAC']);
      const a = r.int(2, 10), V = {}; 'ABCDEF'.split('').forEach((n, i) => { V[n] = G2.pr([0, 0], 3, 120 + 60 * i); });
      /* A 左上から反時計回り（A，B，C …） */
      const k = 3 / a, AC = rq(a, 3);
      ckR(AC, 3 * a * a, G2.dist(V.A, V.C) / k, 'AC');
      let q, ans, ex, shade = null;
      const why = `B から AC に垂線 BM をひくと，$\\angle ABM=60°$ だから $AM=${tx(F(a, 2))}\\times \\sqrt{3}$，$AC=2AM=${RT(AC)}$（cm）`;
      /* AC の求め方（行ごと） */
      const whyE = `B から AC に垂線 BM をひく。正六角形の 1 つの内角は 120° だから，△ABC は AB＝BC で ∠B＝120° の二等辺三角形。M は AC の中点で $\\angle ABM=60°$\n△ABM は 30°，60°，90° の直角三角形で，辺の比は $1:\\sqrt{3}:2$。AB＝${a} cm だから $AM=${tx(F(a, 2))}\\times \\sqrt{3}$\n$AC=2AM=${RT(AC)}$（cm）`;
      if (kind === 'hex') {
        const S = rq(F(3 * a * a, 2), 3); ck(rVal(S), G2.area(Object.values(V)) / (k * k), '面積');
        q = `右の図は 1 辺 ${a} cm の正六角形 ABCDEF です。対角線 AC の長さと，正六角形の面積を求めなさい。`;
        ans = `AC＝$${RT(AC)}$ cm，面積 $${RT(S)}$ cm²`;
        ex = `【考え方】対角線 AC は，頂角 120° の二等辺三角形 ABC の底辺。面積は，正六角形を 1 辺 ${a} cm の正三角形 6 つに分けて求める。\n${whyE}\n正三角形の高さは 1 辺の $\\frac{\\sqrt{3}}{2}$ 倍で $${RQ(F(a, 2), 3)}$ cm\n面積は $\\frac{1}{2}\\times ${a}\\times ${RQ(F(a, 2), 3)}\\times 6=${RT(S)}$（cm²）`;
      } else if (kind === 'ace') {
        const S = rq(F(3 * a * a, 4), 3); ck(rVal(S), G2.area([V.A, V.C, V.E]) / (k * k), '面積'); shade = ['A', 'C', 'E'];
        q = `右の図は 1 辺 ${a} cm の正六角形 ABCDEF です。3 つの頂点 A，C，E を結んでできる △ACE の面積を求めなさい。`;
        ans = `$${RT(S)}$ cm²`;
        ex = `【考え方】△ACE は正三角形。まず 1 辺 AC の長さを求め，高さを出して面積を計算する。\n${whyE}\n正六角形の対称性から AC＝CE＝EA だから，△ACE は 1 辺 $${RT(AC)}$ cm の正三角形\n高さは $${RT(AC)}\\times \\frac{\\sqrt{3}}{2}=${tx(F(3 * a, 2))}$（cm）\n面積は $\\frac{1}{2}\\times ${RT(AC)}\\times ${tx(F(3 * a, 2))}=${RT(S)}$（cm²）`;
      } else if (kind === 'acdf') {
        const S = rq(a * a, 3); ck(rVal(S), G2.area([V.A, V.C, V.D, V.F]) / (k * k), '面積'); shade = ['A', 'C', 'D', 'F'];
        q = `右の図は 1 辺 ${a} cm の正六角形 ABCDEF です。四角形 ACDF の面積を求めなさい。`;
        ans = `$${RT(S)}$ cm²`;
        ex = `【考え方】四角形 ACDF は長方形。AC の長さを求めて，たて×横で面積を計算する。\n正六角形の 1 つの角は 120° で，△ABC は AB＝BC，∠B＝120° の二等辺三角形だから $\\angle BCA=30°$\n$\\angle ACD=120°-30°=90°$。同じように四角形 ACDF の 4 つの角はすべて 90° だから長方形\n${whyE}\n長方形 ACDF は AC＝$${RT(AC)}$ cm，CD＝${a} cm だから，面積は $${RT(AC)}\\times ${a}=${RT(S)}$（cm²）`;
      } else {
        const c = 3 * r.int(1, 4), side = rq(F(c, 3), 3), S = rq(F(c * c, 2), 3);
        ckR(side, F(c * c, 3)); ck(rVal(S), (3 * Math.sqrt(3) / 2) * (c * c) / 3, '面積');
        q = `右の図の正六角形 ABCDEF で，対角線 AC の長さは ${c} cm です。この正六角形の 1 辺の長さと面積を求めなさい。`;
        ans = `1 辺 $${RT(side)}$ cm，面積 $${RT(S)}$ cm²`;
        ex = `【考え方】対角線 AC を 1 辺 $x$ cm で表して，$x$ を求める。面積は，正六角形を正三角形 6 つに分けて求める。\n1 辺を $x$ cm とする。正六角形の 1 つの内角は 120° だから，△ABC は AB＝BC で ∠B＝120° の二等辺三角形\nB から AC に垂線 BM をひくと，M は AC の中点で $\\angle ABM=60°$\n△ABM は 30°，60°，90° の直角三角形だから $AM=\\frac{\\sqrt{3}}{2}x$，$AC=2AM=\\sqrt{3}x$\n$\\sqrt{3}x=${c}$ より $x=\\frac{${c}}{\\sqrt{3}}=${RT(side)}$（cm）\n正三角形の高さは $${RT(side)}\\times \\frac{\\sqrt{3}}{2}=${tx(F(c, 2))}$（cm）\n面積は $\\frac{1}{2}\\times ${RT(side)}\\times ${tx(F(c, 2))}\\times 6=${RT(S)}$（cm²）`;
      }
      const pts = 'ABCDEF'.split('').map((n) => V[n]);
      const objs = [DK.poly(pts, [], 'none', { w: 1.6 })];
      if (shade) objs.push(DK.poly(shade.map((n) => V[n]), [], 'soft', { w: 1.3 }));
      else objs.push(TH(V.A, V.C));
      'ABCDEF'.split('').forEach((n) => objs.push(DK.pt(V[n], n, Math.round(G2.deg([0, 0], V[n])), { pd: 14 })));
      if (kind !== 'fromAC') objs.push(DK.dimAway(V.A, V.B, `${a} cm`, [0, 0], 0.6));
      return { q, a: ans, e: ex, fig: exFit(objs, [], 0.7, 170) };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- y＝ax² のグラフと距離・面積（原点から直線までの距離） ---- */
  const PARA = [];
  [[F(1), [1, 2, 3]], [F(1, 2), [2, 4]], [F(1, 4), [2, 4, 6]], [F(2), [1, 2]]].forEach(([a, xs]) => xs.forEach((p) => xs.forEach((q) => { if (p !== q) PARA.push([a, p, q]); })));
  const fA = (a) => (a.d === 1 ? `${a.n}` : `(${a.n}/${a.d})`);
  const kTx = (a) => (a.eq(1) ? '' : a.eq(-1) ? '-' : tx(a));
  T({ id: 'sanhei_x_parabola_dist', kind: 'block', unit: 'sanhei', sub: 'heimen', level: 3, name: '関数 y＝ax² のグラフ上の 2 点（線分の長さ・面積・原点から直線までの距離）', kw: '三平方の定理 関数 y=ax^2 放物線 座標 2点間の距離 面積 原点 直線までの距離',
    gen(r) {
      const [a0, p, q] = r.pick(PARA), sg = r.chance(0.3) ? -1 : 1, a = a0.mul(sg);
      const A = [-p, a.mul(p * p)], B = [q, a.mul(q * q)], m = a.mul(q - p), b0 = a.mul(p * q);
      chkEq(m.mul(-p).add(b0), A[1], 'A は直線上'); chkEq(m.mul(q).add(b0), B[1], 'B は直線上');
      const one = m.mul(m).add(1), AB2 = one.mul((p + q) * (p + q)), AB = rMul(rq(p + q), sqrtF(one)), S = b0.abs().mul(p + q).div(2), dist = rDiv(rq(S.mul(2)), AB);
      ckR(AB, AB2, Math.hypot(p + q, B[1].v - A[1].v), 'AB');
      const Af = [A[0], A[1].v], Bf = [B[0], B[1].v], foot = G2.foot([0, 0], Af, Bf);
      ck(G2.area([[0, 0], Af, Bf]), S.v, '面積'); ckR(dist, S.mul(2).pow(2).div(AB2), G2.len(foot), '距離');
      const yA = tx(A[1]), yB = tx(B[1]), up = sg > 0;
      const aTx = kTx(a), eq = `y=${aTx}x^{2}`;
      return {
        instr: `右の図のように，関数 $${eq}$ のグラフ上に，$x$ 座標がそれぞれ $${-p}$，$${q}$ である 2 点 A，B があります。O は原点で，座標の 1 目もりを 1 cm とします。`,
        fig: { t: 'coord', p: { xmin: -7, xmax: 7, ymin: up ? -2 : -10, ymax: up ? 10 : 2, cell: 14, tk: 2, fns: [{ e: `y=${a.n < 0 ? '-' : ''}${fA(a.abs())}*x^2` }], pts: [{ l: 'A', x: A[0], y: A[1].v }, { l: 'B', x: B[0], y: B[1].v }],
          polys: [{ p: [[0, 0], Af, Bf], f: 'soft' }], apts: [{ l: 'H', x: foot[0], y: foot[1] }], apolys: [{ p: [[0, 0], foot], open: true, dash: true }] } },
        items: [
          { q: '線分 AB の長さを求めなさい。', a: `$${RT(AB)}$ cm`, e: `【考え方】A，B の座標を求め，AB を斜辺とする直角三角形（辺が座標軸に平行）で三平方の定理を使う。\n$y=${aTx}x^{2}$ に $x=${-p}$，$x=${q}$ を代入して A$(${-p},\\ ${yA})$，B$(${q},\\ ${yB})$\n$x$ 座標の差は ${p}+${q}＝${p + q}，$y$ 座標の差は $${tx(B[1].sub(A[1]).abs())}$\n$AB^{2}=${p + q}^{2}+${sq2(B[1].sub(A[1]).abs())}=${tx(AB2)}$\n$AB>0$ だから $AB=${RT(AB)}$（cm）`, sp: 14, pts: 4, lv: 2 },
          { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, e: `【考え方】直線 AB と $y$ 軸の交点 C をとり，OC を底辺として △OAB を △OAC と △OBC に分ける。\n直線 AB の傾きは $\\frac{${yB}-${yA[0] === '-' ? `(${yA})` : yA}}{${q}-(${-p})}=${tx(m)}$\n$y=${kTx(m)}x+b$ に B$(${q},\\ ${yB})$ を代入すると $b=${tx(b0)}$ だから，直線 AB は $y=${polyTx([[m, 'x']], b0)}$\n$y$ 軸との交点は C$(0,\\ ${tx(b0)})$ で，OC＝${tx(b0.abs())} cm\nA，B の $x$ 座標の絶対値は ${p}，${q} だから，OC を底辺とすると高さは ${p} cm，${q} cm\n$\\frac{1}{2}\\times ${tx(b0.abs())}\\times (${p}+${q})=${tx(S)}$（cm²）`, sp: 16, pts: 5, lv: 2 },
          { q: '原点 O から直線 AB にひいた垂線の長さを求めなさい。', a: `$${RT(dist)}$ cm`, e: `【考え方】△OAB の面積を，AB を底辺，OH を高さとして表し，前の問いの面積と等しいとおく。\n前の問いより △OAB＝$${tx(S)}$ cm²，AB＝$${RT(AB)}$ cm\n$\\frac{1}{2}\\times ${RT(AB)}\\times OH=${tx(S)}$ より $OH=\\frac{${tx(S.mul(2))}}{${RT(AB)}}$\n分母を有理化して $OH=${RT(dist)}$（cm）`, sp: 20, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ---- 正四角柱（立方体）を 2 辺の中点と底面の対角線を通る平面で切る ---- */
  const CUT_T = {
    /* 手前の右上の頂点 F のまわりで切る（E のまわりだと，見取図で切り口が細く見える） */
    F: { m: ['F', 'E'], n: ['F', 'G'], p: 'A', q: 'C' },
  };
  const CUB = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
  T({ id: 'sanhei_x_prism_cut', kind: 'block', unit: 'sanhei', sub: 'kukan', level: 3, name: '正四角柱を辺の中点を通る平面で切った切り口（台形）', kw: '三平方の定理 立方体 正四角柱 切断 切り口 台形 中点 面積 空間図形',
    gen(r) {
      const key = r.pick(Object.keys(CUT_T)), T0 = CUT_T[key], a = r.pick([2, 4, 6, 8, 4, 6]), cube = r.chance(0.4);
      const c = cube ? a : tryUntil(() => r.int(2, 10), (v) => v !== a && v >= 0.6 * a && v <= 1.6 * a);
      const S3 = (n) => [CUB[n][0] * a, CUB[n][1] * a, CUB[n][2] * c];
      const M3 = V3.mid(S3(T0.m[0]), S3(T0.m[1])), N3 = V3.mid(S3(T0.n[0]), S3(T0.n[1])), P3_ = S3(T0.p), Q3 = S3(T0.q);
      /* 正確な値 */
      const MN = rq(F(a, 2), 2), PQ = rq(a, 2), PM2 = c * c + (a * a) / 4, PM = sqrtF(F(4 * c * c + a * a, 4)), h2 = F(8 * c * c + a * a, 8), hgt = sqrtF(h2), S = rMul(rq(F(3 * a, 4), 2), hgt);
      /* 3 次元の座標で照らす（長さ・台形の高さ・面積。面積は対角線の外積） */
      ckR(MN, F(a * a, 2), V3.dist(M3, N3), 'MN'); ckR(PM, F(4 * c * c + a * a, 4), V3.dist(P3_, M3), 'BM'); ck(V3.dist(Q3, N3), Math.sqrt(PM2), 'DN');
      const d1 = V3.sub(N3, P3_), d2 = V3.sub(M3, Q3), area = V3.len(V3.cross(d1, d2)) / 2;
      ckR(S, F(9 * a * a, 8).mul(h2), area, '台形の面積');
      ck(Math.abs(V3.dot(V3.cross(V3.sub(Q3, P3_), V3.sub(M3, P3_)), V3.sub(N3, P3_))), 0, '4 点が同じ平面');
      const mN = `${T0.m[0]}${T0.m[1]}`, nN = `${T0.n[0]}${T0.n[1]}`, quad = `${T0.p}${T0.q}NM`;
      const u = (v) => [v[0] / a, v[1] / a, v[2] / c];
      const halfDiff = rq(F(a, 4), 2);
      return {
        instr: `右の図の${cube ? `立方体 ABCD-EFGH の 1 辺は ${a} cm` : `正四角柱 ABCD-EFGH は，底面が 1 辺 ${a} cm の正方形で，高さが ${c} cm`} です。辺 ${mN}，${nN} の中点をそれぞれ M，N とし，4 点 ${T0.p}，${T0.q}，N，M を通る平面で切ると，切り口は MN∥${T0.p}${T0.q} の台形 ${quad} になります。`,
        fig: { t: 'cuboid', p: { a, b: a, c, la: `${a} cm`, lb: `${a} cm`, lc: `${c} cm`, vl: 1, cut: [T0.p, T0.q, { p: u(N3), n: 'N' }, { p: u(M3), n: 'M' }] } },
        items: [
          { q: '線分 MN の長さを求めなさい。', a: `$${RT(MN)}$ cm`, e: `【考え方】M，N は辺 ${mN}，${nN} の中点だから，△${T0.m[0]}MN は直角二等辺三角形。三平方の定理を使う。\n${T0.m[0]}M＝${T0.m[0]}N＝${tx(F(a, 2))} cm，$\\angle M${T0.m[0]}N=90°$\n$MN^{2}=${sq2(F(a, 2))}+${sq2(F(a, 2))}=${tx(F(a * a, 2))}$\n$MN>0$ だから $MN=${RT(MN)}$（cm）`, sp: 12, pts: 4, lv: 2 },
          { q: `線分 ${T0.p}M の長さを求めなさい。`, a: `$${RT(PM)}$ cm`, e: `【考え方】△${T0.p}${T0.m[1]}M が直角三角形になることに注目して，三平方の定理を使う。\n△${T0.p}${T0.m[1]}M で $\\angle ${T0.p}${T0.m[1]}M=90°$，${T0.p}${T0.m[1]}＝${c} cm，${T0.m[1]}M＝${tx(F(a, 2))} cm（M は辺 ${mN} の中点）\n$${T0.p}M^{2}=${c}^{2}+${sq2(F(a, 2))}=${tx(F(4 * c * c + a * a, 4))}$\n$${T0.p}M>0$ だから $${T0.p}M=${RT(PM)}$（cm）`, sp: 12, pts: 4, lv: 2 },
          { q: `台形 ${quad} の面積を求めなさい。`, a: `$${RT(S)}$ cm²`, e: `【考え方】切り口の台形 ${quad} は MN∥${T0.p}${T0.q}。脚 ${T0.p}M と ${T0.q}N の長さを比べて，高さを三平方の定理で求めて面積を計算する。\n${T0.p}${T0.q} は底面の正方形の対角線だから $${T0.p}${T0.q}=${RT(PQ)}$ cm，MN＝$${RT(MN)}$ cm（前の問い）\n△${T0.q}${T0.n[1]}N と △${T0.p}${T0.m[1]}M は，${T0.q}${T0.n[1]}＝${T0.p}${T0.m[1]}＝${c} cm，${T0.n[1]}N＝${T0.m[1]}M＝${tx(F(a, 2))} cm，$\\angle ${T0.q}${T0.n[1]}N=\\angle ${T0.p}${T0.m[1]}M=90°$ で合同（2 辺とその間の角）だから ${T0.q}N＝${T0.p}M＝$${RT(PM)}$ cm\n脚の長さが等しいから等脚台形。M から ${T0.p}${T0.q} に垂線 MI をひくと，$${T0.p}I=(${RT(PQ)}-${RT(MN)})\\div 2=${RT(halfDiff)}$（cm）\n△${T0.p}IM で $MI^{2}=${T0.p}M^{2}-${T0.p}I^{2}=${tx(F(4 * c * c + a * a, 4))}-${tx(F(a * a, 8))}=${tx(h2)}$\n$MI>0$ だから $MI=${RT(hgt)}$（cm）\n$\\frac{1}{2}\\times (${RT(MN)}+${RT(PQ)})\\times ${RT(hgt)}=${RT(S)}$（cm²）`, sp: 24, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ---- 45°・30°・60° をふくむ三角形（高さ・面積・もう 1 本の垂線） ---- */
  const TRIG = { 30: { cot: rq(1, 3), csc: rq(2), sin: rq(F(1, 2)) }, 45: { cot: rq(1), csc: rq(1, 2), sin: rq(F(1, 2), 2) }, 60: { cot: rq(F(1, 3), 3), csc: rq(F(2, 3), 3), sin: rq(F(1, 2), 3) } };
  T({ id: 'sanhei_x_tri_45_30', kind: 'block', unit: 'sanhei', sub: 'heimen', level: 3, name: '45°・30°・60° をふくむ三角形（高さ・面積・垂線）', kw: '三平方の定理 特別な直角三角形 45度 30度 60度 三角定規 高さ 面積 垂線',
    gen(r) {
      const [bB, bC] = r.pick([[45, 30], [30, 45], [45, 60], [60, 45]]), giveAB = r.chance(0.5), g = r.int(2, 6) * 2;
      const gv = giveAB ? bB : bC, h = rSc(TRIG[gv].sin, g), BH = rMul(h, TRIG[bB].cot), HC = rMul(h, TRIG[bC].cot), BC = rAdd(BH, HC), S = rSc(rMul(BC, h), F(1, 2)), K = rSc(rMul(BC, h), F(1, g));
      /* 座標で照らす */
      const [A, B, C] = cTriByAngles([0, 0], [rVal(BC), 0], bB, bC), H = [A[0], 0];
      ck(G2.dist(giveAB ? A : A, giveAB ? B : C), g, '与えた辺'); ck(rVal(h), A[1], 'AH'); ck(rVal(S), G2.area([A, B, C]), '面積');
      const X = giveAB ? 'C' : 'B', Kp = giveAB ? G2.foot(C, A, B) : G2.foot(B, A, C); ck(rVal(K), G2.dist(giveAB ? C : B, Kp), '垂線');
      ckR(h, F(g * g).mul(rRat(rMul(TRIG[gv].sin, TRIG[gv].sin))));
      const k = 6.5 / rVal(BC), M = mapM({ A, B, C, H, K: Kp }, (p) => G2.mul(p, k)), ce = cCen([M.A, M.B, M.C]);
      const objs = [DK.poly([M.A, M.B, M.C], ['A', 'B', 'C'], 'none', { w: 1.6 }), TH(M.A, M.H, { dash: true }), DK.ra(M.H, M.A, M.C), DK.pt(M.H, 'H', 's'), cAng(M.B, M.A, M.C, `${bB}°`, 0.8), cAng(M.C, M.A, M.B, `${bC}°`, 0.9),
        giveAB ? cLab(M.A, M.B, `${g} cm`, ce) : cLab(M.A, M.C, `${g} cm`, ce), DK.ans(TH(M[X], M.K, { dash: true })), DK.ans(DK.pt(M.K, 'K', giveAB ? 'nw' : 'ne'))];
      const sideG = giveAB ? 'AB' : 'AC', vG = giveAB ? 'B' : 'C';
      const ahW = gv === 45 ? `△A${giveAB ? 'B' : 'C'}H は直角二等辺三角形だから，$AH=${g}\\div \\sqrt{2}=${RT(h)}$（cm）` : gv === 30 ? `△A${vG}H は 30°，60°，90° の直角三角形で，$\\angle ${vG}=30°$ だから，$AH=${g}\\div 2=${RT(h)}$（cm）` : `△A${vG}H は 30°，60°，90° の直角三角形で，$\\angle ${vG}=60°$ だから，$AH=${g}\\times \\frac{\\sqrt{3}}{2}=${RT(h)}$（cm）`;
      const part = (v, ang, len) => (ang === 45 ? `$${v}H=AH=${RT(len)}$` : ang === 30 ? `$${v}H=\\sqrt{3}AH=${RT(len)}$` : `$${v}H=AH\\div \\sqrt{3}=${RT(len)}$`);
      return {
        instr: `右の図の △ABC で，$\\angle B=${bB}°$，$\\angle C=${bC}°$，${sideG}＝${g} cm です。頂点 A から辺 BC に垂線 AH をひきます。`,
        fig: exFit(objs, [], 0.8, 215),
        items: [
          { q: '線分 AH の長さを求めなさい。', a: `$${RT(h)}$ cm`, e: `【考え方】${sideG}＝${g} cm を斜辺とする直角三角形 △A${vG}H で，${gv}° の直角三角形の辺の比を使う。\n${gv === 45 ? `△A${vG}H は 45°，45°，90° の直角三角形で，辺の比は $1:1:\\sqrt{2}$\n$AH=${g}\\div \\sqrt{2}=\\frac{${g}}{\\sqrt{2}}$\n分母を有理化して $AH=${RT(h)}$（cm）` : gv === 30 ? `△A${vG}H は 30°，60°，90° の直角三角形で，辺の比は $1:\\sqrt{3}:2$。AH は 30° の向かいの辺だから\n$AH=${g}\\div 2=${RT(h)}$（cm）` : `△A${vG}H は 30°，60°，90° の直角三角形で，辺の比は $1:\\sqrt{3}:2$。AH は 60° の向かいの辺だから\n$AH=${g}\\times \\frac{\\sqrt{3}}{2}=${RT(h)}$（cm）`}`, sp: 12, pts: 4, lv: 2 },
          { q: '△ABC の面積を求めなさい。', a: `$${RT(S)}$ cm²`, e: `【考え方】BC＝BH＋HC を，△ABH と △ACH の辺の比から求めて，底辺 BC，高さ AH の面積の公式を使う。\n前の問いより $AH=${RT(h)}$ cm\n$\\angle B=${bB}°$ だから ${part('B', bB, BH)}\n$\\angle C=${bC}°$ だから ${part('C', bC, HC)}\n$BC=BH+HC=${RT(BC)}$（cm）\n$\\frac{1}{2}\\times (${RT(BC)})\\times ${RT(h)}$\n$=${RT(S)}$（cm²）`, sp: 16, pts: 5, lv: 2 },
          { q: `頂点 ${X} から辺 ${sideG} にひいた垂線の長さを求めなさい。`, a: `$${RT(K)}$ cm`, e: `【考え方】△ABC の面積を，${sideG} を底辺としたときの高さ ${X}K で表し，前の問いの面積と等しいとおく。\n垂線を ${X}K とすると，△ABC の面積は $\\frac{1}{2}\\times ${sideG}\\times ${X}K$ とも表せる\n前の問いより △ABC＝$${RT(S)}$ cm²，${sideG}＝${g} cm だから $\\frac{1}{2}\\times ${g}\\times ${X}K=${RT(S)}$\n$${X}K=(${RT(S)})\\times 2\\div ${g}$\n$=${RT(K)}$（cm）`, sp: 20, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 円すいの側面を 1 周する最短の糸 ---- */
  T({ id: 'sanhei_x_ex_cone_path', unit: 'sanhei', sub: 'nyushi', level: 4, name: '円すいの側面にかけた糸の最短の長さ（展開図）', kw: '入試 三平方の定理 円すい 展開図 おうぎ形 中心角 最短 糸 1周', instr: QI, grid: 1, sp: 24, pts: 5,
    gen(r) {
      /* 半分以上は「中心角 120°・OA の中点 M まで」（垂線をひいて 30°・60°・90° を使う型） */
      const [toM, n] = r.chance(0.55) ? [true, 3] : r.pick([[true, 4], [true, 6], [false, 3], [false, 4]]), rr =tryUntil(() => r.int(1, 6), (v) => v * n <= 24 && v * n >= 6), l = rr * n, th = 360 / n;
      /* 展開図：O(0,0)，A は角 0°，A′ は角 th（長さ l），M は OA′ の中点 */
      const A = [l, 0], A1 = G2.pr([0, 0], l, th), Mp = G2.pr([0, 0], l / 2, th), tgt = toM ? Mp : A1;
      const ans = toM ? { 3: rq(F(l, 2), 7), 4: rq(F(l, 2), 5), 6: rq(F(l, 2), 3) }[n] : { 3: rq(l, 3), 4: rq(l, 2), 6: rq(l) }[n];
      ck(rVal(ans), G2.dist(A, tgt), '最短'); ck((2 * Math.PI * l * th) / 360, 2 * Math.PI * rr, '弧＝底面の円周');
      const thTx = `$360°\\times \\frac{${rr}}{${l}}=${th}°$`;
      const half = tx(F(l, 2));
      const path = toM
        ? { 3: `直線 A′O を O の側にのばし，A からその直線に垂線 AK をひく\n$\\angle AOK=180°-120°=60°$ だから，△AOK は 30°，60°，90° の直角三角形で $OK=${half}$，$AK=${RQ(F(l, 2), 3)}$\nKM＝$${half}+${half}=${l}$ だから，△AKM で $AM^{2}=${l}^{2}+(${RQ(F(l, 2), 3)})^{2}=${l * l}+${tx(F(3 * l * l, 4))}=${tx(F(7 * l * l, 4))}$\n$AM=${RT(ans)}$（cm）`,
          4: `$\\angle AOM=90°$，OM＝${half} cm だから，△AOM で $AM^{2}=${l}^{2}+${sq2(F(l, 2))}=${l * l}+${tx(F(l * l, 4))}=${tx(F(5 * l * l, 4))}$\n$AM=${RT(ans)}$（cm）`,
          6: `△OAA′ は OA＝OA′，∠AOA′＝60° の正三角形で，M は辺 OA′ の中点だから AM⊥OA′\n△AOM は 30°，60°，90° の直角三角形だから $AM=${l}\\times \\frac{\\sqrt{3}}{2}=${RT(ans)}$（cm）` }[n]
        : { 3: `O から AA′ に垂線 OK をひくと，OA＝OA′ だから K は AA′ の中点で $\\angle AOK=60°$\n△AOK は 30°，60°，90° の直角三角形だから $AK=${l}\\times \\frac{\\sqrt{3}}{2}=${RQ(F(l, 2), 3)}$\n$AA′=2AK=${RT(ans)}$（cm）`,
          4: `△OAA′ は OA＝OA′，∠AOA′＝90° の直角二等辺三角形だから，$AA′=${l}\\times \\sqrt{2}=${RT(ans)}$（cm）`,
          6: `△OAA′ は OA＝OA′，∠AOA′＝60° の正三角形だから，$AA′=${l}$（cm）` }[n];
      return { q: toM
        ? `右の図のように，底面の半径が ${rr} cm，母線の長さが ${l} cm の円すいがあります。円すいの頂点を O とし，底面の円周上の点 A から，側面にそって 1 周して，母線 OA の中点 M まで糸をかけます。糸の長さがもっとも短くなるときの長さを求めなさい。`
        : `右の図のように，底面の半径が ${rr} cm，母線の長さが ${l} cm の円すいがあります。円すいの頂点を O とし，底面の円周上の点 A から，側面にそって 1 周して A までもどるように糸をかけます。糸の長さがもっとも短くなるときの長さを求めなさい。`,
      a: `$${RT(ans)}$ cm`,
      e: `【考え方】円すいの側面を展開図（おうぎ形）にひらくと，糸は直線になる。展開図で最短の線分の長さを求める。\n側面の展開図は半径 ${l} cm のおうぎ形。弧の長さは底面の円周 $${2 * rr}\\pi$ cm に等しいから，中心角は ${thTx}\n展開図で A が移る点を A′ とすると，糸がもっとも短くなるのは，展開図で${toM ? ' A と M（OA′ の中点）' : ' A と A′'}を結ぶ線分のとき\n${path}`,
      fig: coneFig(rr, l, toM) };
    } });

  /* 円すいの見取図（頂点 O，底面の円周上の点 A，OA の中点 M）。底面は楕円（前は実線，うしろは破線） */
  function coneFig(rr, l, withM) {
    const h = Math.sqrt(l * l - rr * rr), k = Math.min(4.4 / h, 2.2 / rr), rx = rr * k, ry = 0.3 * rx, C0 = [0, 0], O = [0, h * k];
    const ell = (a0, a1) => { const pts = []; for (let i = 0; i <= 24; i++) { const t = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180; pts.push([rx * Math.cos(t), ry * Math.sin(t)]); } return pts; };
    const tA = (235 * Math.PI) / 180, A = [rx * Math.cos(tA), ry * Math.sin(tA)], Mp = G2.mid(O, A), Rp = [rx, 0], Lp = [-rx, 0];
    ck(G2.dist(C0, [rx, 0]) / k, rr, '半径'); ck(G2.dist(O, Rp) / k, l, '母線');
    const objs = [SG(O, Lp), SG(O, Rp), DK.poly(ell(180, 360), [], 'none', { open: true, w: 1.6 }), DK.poly(ell(0, 180), [], 'none', { open: true, dash: true, w: 1.1 }),
      DS(O, C0, { w: 0.9 }), DS(C0, Rp, { w: 0.9 }), TH(O, A),
      DK.pt(O, 'O', 'n'), DK.pt(A, 'A', 'sw'), DK.dimAway(O, Rp, `${l} cm`, C0, 0.6), DK.dimAway(C0, Rp, `${rr} cm`, O, 1.05 + ry)];
    if (withM) objs.push(DK.pt(Mp, 'M', 'w', { dot: true }));
    return exFit(objs, [], 0.7, 210);
  }

  /* ---- 正三角形の折り返し（方程式） ---- */
  T({ id: 'sanhei_x_ex_tri_fold', unit: 'sanhei', sub: 'nyushi', level: 4, name: '正三角形を折り返したときの線分の長さ（方程式）', kw: '入試 三平方の定理 折り返し 正三角形 60度 方程式 垂線', instr: QI, grid: 1, sp: 24, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ a: r.int(4, 12), d: r.int(1, 11), askE: r.chance(0.5) }), (z) => {
        if (z.d >= z.a || 2 * z.d === z.a) return false; const e = z.askE ? z.d : z.a - z.d, x = F(z.a * z.a - z.a * e + e * e, 2 * z.a - e);
        return x.d <= 12 && !x.isInt === (r() < 0.75) && z.d >= 0.2 * z.a && z.d <= 0.8 * z.a;
      }, 3000);
      const { a, d, askE } = o, e = askE ? d : a - d, x = F(a * a - a * e + e * e, 2 * a - e);
      /* 座標：B(0,0)，C(a,0)，A(a/2, a√3/2)，D(d,0)。折り目は AD の垂直二等分線 */
      const s3 = Math.sqrt(3), A = [a / 2, (a * s3) / 2], B = [0, 0], C = [a, 0], D = [d, 0], mid = G2.mid(A, D), dir = G2.add(mid, [-(D[1] - A[1]), D[0] - A[0]]);
      const E = G2.inter(mid, dir, A, B), Fp = G2.inter(mid, dir, A, C);
      ck(G2.dist(A, askE ? E : Fp), x.v, askE ? 'AE' : 'AF'); ck(G2.dist(E, D), G2.dist(E, A), 'ED＝EA'); ck(G2.dist(Fp, D), G2.dist(Fp, A), 'FD＝FA');
      /* 方程式で照らす：x² ＝ (a − x − e/2)² ＋ 3e²/4 */
      chkEq(x.mul(x), F(a).sub(x).sub(F(e, 2)).pow(2).add(F(3 * e * e, 4)), '方程式');
      const k = 6 / a, M = mapM({ A, B, C, D, E, F: Fp }, (p) => G2.mul(p, k));
      const objs = [DK.poly([M.E, M.B, M.C, M.F], [], 'none', { w: 1.6 }), DK.poly([M.E, M.D, M.F], [], 'soft', { w: 1.6 }), DS(M.E, M.A), DS(M.A, M.F),
        LB(M, 'A', ['E', 'F']), LB(M, 'B', ['C', 'E']), LB(M, 'C', ['B', 'F']), LB(M, 'D', ['B', 'C', 'E', 'F']), LB(M, 'E', ['A', 'B', 'D', 'F']), LB(M, 'F', ['A', 'C', 'D', 'E']),
        DK.dim(M.B, M.D, `${d} cm`, 0.7)];
      const V = askE ? 'B' : 'C', P = askE ? 'E' : 'F', side = askE ? 'AB' : 'AC', e2 = tx(F(e, 2));
      return { q: `右の図は，1 辺 ${a} cm の正三角形 ABC を，頂点 A が辺 BC 上の点 D に重なるように，線分 EF を折り目として折り返したものです。点 E は辺 AB 上，点 F は辺 AC 上にあります。BD＝${d} cm のとき，線分 A${P} の長さを求めなさい。`,
        a: `$${tx(x)}$ cm`,
        e: `【考え方】折り返しで等しい長さを $x$ で表す。D から辺 ${side} に垂線をひき，30°，60°，90° の直角三角形をつくって，三平方の定理を使う。\n${askE ? '' : `CD＝$${a}-${d}=${e}$（cm）\n`}A${P}＝$x$ cm とすると，折り返しより ${P}D＝A${P}＝$x$ cm，${V}${P}＝$(${a}-x)$ cm\nD から辺 ${side} に垂線 DK をひく。△${V}DK は ∠${V}＝60° の直角三角形で ${V}D＝${e} cm だから\n${V}K＝$${e2}$ cm，$DK=${e2}\\times \\sqrt{3}=${RQ(F(e, 2), 3)}$ cm\n${P}K＝${V}${P}−${V}K＝$(${a}-x)-${e2}$ cm だから，△${P}DK で $x^{2}=(${a}-x-${e2})^{2}+(${RQ(F(e, 2), 3)})^{2}$\n展開すると $x^{2}$ が消えて $${2 * a - e}x=${a * a - a * e + e * e}$\nよって $x=${tx(x)}$（cm）`,
        fig: exFit(objs, [], 0.8, 190) };
    } });

  /* ---- 正方形の中の円（接する円の半径） ---- */
  T({ id: 'sanhei_x_ex_sq_circle', unit: 'sanhei', sub: 'nyushi', level: 4, name: '正方形の中で弧と辺に接する円の半径', kw: '入試 三平方の定理 正方形 円 接する 四分円 半円 半径 二次方程式', instr: QI, grid: 1, sp: 24, pts: 5,
    gen(r) {
      const kind = r.pick(['semi', 'low', 'top']);
      const a = kind === 'semi' ? r.int(2, 12) : kind === 'low' ? r.pick([4, 6, 8, 10, 12, 16]) : r.pick([4, 8, 12, 16, 6, 10]);
      /* B(0,0) 左下，C(a,0)，D(a,a)，A(0,a) */
      let cen, rad, ans, q, aTx, eTx;
      if (kind === 'semi') {
        ans = rAdd(rq(2 * a), rq(-a, 3)); rad = rVal(ans); cen = [rad, a - rad];
        ck(G2.dist(cen, [a / 2, 0]), a / 2 + rad, '半円と外接');
        q = `右の図のように，1 辺 ${a} cm の正方形 ABCD の中に，辺 BC を直径とする半円があります。辺 AB，AD と半円の弧に接する円の半径を求めなさい。`;
        aTx = `$${RT(ans)}$ cm`;
        eTx = `【考え方】円の中心から辺に垂線をひいて直角三角形をつくり，三平方の定理を使う。外側で接する 2 つの円では，中心間の距離が半径の和になる。\n円の半径を $r$ cm，その中心を P，半円の中心（BC の中点）を O とする。P から BC に垂線 PH をひくと\n円は AB，AD に接するので，P から AB，AD までの距離は $r$ cm。よって BH＝$r$，PH＝$${a}-r$\nOB＝$${tx(F(a, 2))}$ cm だから $OH=${tx(F(a, 2))}-r$。OP＝$${tx(F(a, 2))}+r$（半径の和）\n△OPH で $(${tx(F(a, 2))}-r)^{2}+(${a}-r)^{2}=(${tx(F(a, 2))}+r)^{2}$\n展開すると $${tx(F(a * a, 4))}-${a}r+r^{2}+${a * a}-${2 * a}r+r^{2}$\n$=${tx(F(a * a, 4))}+${a}r+r^{2}$\n整理すると $r^{2}-${4 * a}r+${a * a}=0$\n解の公式より $r=${RT(rq(2 * a))}\\pm ${RQ(a, 3)}$\n$0<r<${a}$ だから $r=${RT(ans)}$（cm）`;
        /* r² − 4ar + a² ＝ 0 を正確に照らす */
        const lhs = rAdd(rAdd(rMul(ans, ans), rSc(ans, -4 * a)), rq(a * a)); if (lhs.size) throw new Error('検算NG 二次方程式');
      } else if (kind === 'low') {
        const R0 = F(3 * a, 8); ans = rq(R0); rad = R0.v; cen = [a / 2, rad];
        ck(G2.dist(cen, [0, 0]), a - rad, 'B 中心の弧と内接'); ck(G2.dist(cen, [a, 0]), a - rad, 'C 中心の弧と内接');
        q = `右の図のように，1 辺 ${a} cm の正方形 ABCD の中に，B，C をそれぞれ中心とする半径 ${a} cm の 2 つの四分円の弧があります。辺 BC と 2 つの弧に接する円の半径を求めなさい。`;
        aTx = `$${tx(R0)}$ cm`;
        eTx = `【考え方】円の中心から辺に垂線をひいて直角三角形をつくり，三平方の定理を使う。円の内側で接する 2 つの円では，中心間の距離が半径の差になる。\n円の半径を $r$ cm，中心を P とすると，P は BC の垂直二等分線上にある。P から BC に垂線 PH をひくと\nBH＝${tx(F(a, 2))} cm，PH＝$r$ cm（円が辺 BC に接するので，P から BC までの距離は $r$），BP＝$(${a}-r)$ cm（B を中心とする半径 ${a} cm の円の内側で接する）\n△PBH で $${sq2(F(a, 2))}+r^{2}=(${a}-r)^{2}$\n展開すると $r^{2}$ が消えて $${2 * a}r=${tx(F(3 * a * a, 4))}$\nよって $r=${tx(R0)}$（cm）`;
        chkEq(F(a * a, 4).add(R0.pow(2)), F(a).sub(R0).pow(2), '方程式');
      } else {
        const R0 = F(a, 16); ans = rq(R0); rad = R0.v; cen = [a / 2, a - rad];
        ck(G2.dist(cen, [0, 0]), a + rad, 'B 中心の弧と外接'); ck(G2.dist(cen, [a, 0]), a + rad, 'C 中心の弧と外接');
        q = `右の図のように，1 辺 ${a} cm の正方形 ABCD の中に，B，C をそれぞれ中心とする半径 ${a} cm の 2 つの四分円の弧があります。辺 AD と 2 つの弧に接する円の半径を求めなさい。`;
        aTx = `$${tx(R0)}$ cm`;
        eTx = `【考え方】円の中心から辺に垂線をひいて直角三角形をつくり，三平方の定理を使う。外側で接する 2 つの円では，中心間の距離が半径の和になる。\n円の半径を $r$ cm，中心を P とすると，P は BC の垂直二等分線上にある。P から BC に垂線 PH をひくと\nBH＝${tx(F(a, 2))} cm，PH＝$(${a}-r)$ cm（円が辺 AD に接するので，P から AD までの距離は $r$），BP＝$(${a}+r)$ cm（B を中心とする半径 ${a} cm の円と外側で接する）\n△PBH で $${sq2(F(a, 2))}+(${a}-r)^{2}=(${a}+r)^{2}$\n展開して整理すると $${4 * a}r=${tx(F(a * a, 4))}$\nよって $r=${tx(R0)}$（cm）`;
        chkEq(F(a * a, 4).add(F(a).sub(R0).pow(2)), F(a).add(R0).pow(2), '方程式');
      }
      const k = 6 / a, M = mapM({ B: [0, 0], C: [a, 0], D: [a, a], A: [0, a], P: cen }, (p) => G2.mul(p, k));
      const objs = [DK.poly([M.A, M.B, M.C, M.D], [], 'none', { w: 1.6 }), DK.circ(M.P, rad * k, { fill: 'soft', w: 1.4 }),
        DK.pt(M.A, 'A', 'nw'), DK.pt(M.B, 'B', 'sw'), DK.pt(M.C, 'C', 'se'), DK.pt(M.D, 'D', 'ne'), DK.dim(M.B, M.C, `${a} cm`, 0.8)];
      if (kind === 'semi') objs.push(DK.arc(G2.mid(M.B, M.C), 3, 0, 180, { w: 1.4 }));
      else objs.push(DK.arc(M.B, 6, 0, 90, { w: 1.4 }), DK.arc(M.C, 6, 90, 180, { w: 1.4 }));
      return { q, a: aTx, e: eTx, fig: exFit(objs, [], 0.8, 170) };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- y＝ax² のグラフと，軸上の点を通る折れ線の最短 ---- */
  const PMIN = [[F(1, 2), 2, 4], [F(1), 1, 2], [F(1), 1, 3], [F(1), 2, 3], [F(1, 4), 2, 4], [F(1, 4), 2, 6], [F(1, 4), 4, 6], [F(2), 1, 2]];
  T({ id: 'sanhei_x_ex_parabola_min', kind: 'block', unit: 'sanhei', sub: 'nyushi', level: 4, name: '関数 y＝ax² のグラフと，軸上の点を通る折れ線の最短の長さ', kw: '入試 三平方の定理 関数 y=ax^2 放物線 最短 対称な点 折れ線 座標',
    gen(r) {
      const [a, p, q] = r.pick(PMIN), yAx = r.chance(0.5), yA = a.mul(p * p), yB = a.mul(q * q);
      /* B(q, aq²) を通ることから a を求める。A は x 座標 p の点。P は y 軸上（または x 軸上） */
      const A = [p, yA.v], B = [q, yB.v], A1 = yAx ? [-p, yA.v] : [p, -yA.v];
      const dy = yB.sub(yA), AB = rMul(rq(q - p), sqrtF(F(1).add(a.mul(p + q).pow(2))));
      ckR(AB, F((q - p) * (q - p)).add(dy.pow(2)), G2.dist(A, B), 'AB');
      let Pc, mn, mn2, how;
      if (yAx) {
        Pc = [F(0), a.mul(p * q)]; mn2 = F((p + q) * (p + q)).add(dy.pow(2));
        how = `$y$ 軸について A と対称な点を A′ とすると A′$(${-p},\\ ${tx(yA)})$ で，AP＝A′P。AP＋PB＝A′P＋PB は，P が線分 A′B 上にあるとき最小。$A′B=\\sqrt{${p + q}^{2}+${sq2(dy)}}`;
      } else {
        Pc = [F(p * q * (p + q), p * p + q * q), F(0)]; mn2 = F((q - p) * (q - p)).add(yB.add(yA).pow(2));
        how = `$x$ 軸について A と対称な点を A′ とすると A′$(${p},\\ ${tx(yA.neg())})$ で，AP＝A′P。AP＋PB＝A′P＋PB は，P が線分 A′B 上にあるとき最小。$A′B=\\sqrt{${q - p}^{2}+${sq2(yB.add(yA))}}`;
      }
      const mnR = sqrtF(mn2); mn = rVal(mnR);
      const Pf = [Pc[0].v, Pc[1].v]; ck(G2.dist(A, Pf) + G2.dist(Pf, B), mn, '最小値'); ck(G2.dist(A1, Pf) + G2.dist(Pf, B), G2.dist(A1, B), 'P は A′B 上');
      /* P を少し動かすと長くなる（最小であることの確かめ） */
      [-0.3, 0.3].forEach((t) => { const Q = yAx ? [0, Pf[1] + t] : [Pf[0] + t, 0]; if (!(G2.dist(A, Q) + G2.dist(Q, B) > mn)) throw new Error('検算NG 最小でない'); });
      /* 直線 A′B の式 */
      const m = F(B[1] * 1e0 === B[1] ? 0 : 0); // 使わない（形だけ）
      void m;
      const sl = yB.sub(yAx ? yA : yA.neg()).div(q - (yAx ? -p : p)), ic = yB.sub(sl.mul(q));
      if (yAx) chkEq(ic, Pc[1], 'P の y 座標'); else chkEq(ic.neg().div(sl), Pc[0], 'P の x 座標');
      const eqT = `y=${kTx(a)}x^{2}`;
      const Pt = yAx ? `(0,\\ ${tx(Pc[1])})` : `(${tx(Pc[0])},\\ 0)`;
      /* 解説：A′ の座標，A′B の 2 乗，直線 A′B */
      const A1x = yAx ? -p : p, A1y = yAx ? yA : yA.neg(), hx = yAx ? p + q : q - p, vy = yAx ? dy : yB.add(yA), axN = yAx ? '$y$' : '$x$';
      chkEq(F(hx * hx).add(vy.mul(vy)), mn2, 'A′B²');
      return {
        instr: `右の図のように，関数 $y=ax^{2}$ のグラフ上に 2 点 A，B があり，A の $x$ 座標は $${p}$，B の座標は $(${q},\\ ${tx(yB)})$ です。座標の 1 目もりを 1 cm とします。`,
        fig: { t: 'coord', p: { xmin: yAx ? -7 : -2, xmax: 7, ymin: yAx ? -1 : -5, ymax: 10, cell: 14, tk: 2, fns: [{ e: `y=${fA(a)}*x^2` }], pts: [{ l: 'A', x: A[0], y: A[1] }, { l: 'B', x: B[0], y: B[1] }],
          apts: [{ l: 'P', x: Pf[0], y: Pf[1] }, { l: 'A′', x: A1[0], y: A1[1] }], apolys: [{ p: [A, Pf, B], open: true }, { p: [A1, Pf], open: true, dash: true }] } },
        items: [
          { q: '$a$ の値を求めなさい。', a: `$a=${tx(a)}$`, e: `【考え方】グラフ上の点 B の座標を $y=ax^{2}$ に代入して $a$ を求める。\n$y=ax^{2}$ に $x=${q}$，$y=${tx(yB)}$ を代入すると $${tx(yB)}=a\\times ${q}^{2}$\n$${q * q}a=${tx(yB)}$ より $a=${tx(a)}$`, sp: 8, pts: 3, lv: 1 },
          { q: '線分 AB の長さを求めなさい。', a: `$${RT(AB)}$ cm`, e: `【考え方】A の座標を求め，AB を斜辺とする直角三角形（辺が座標軸に平行）で三平方の定理を使う。\n前の問いより $y=${kTx(a)}x^{2}$ だから，A の $y$ 座標は $${tx(a)}\\times ${p}^{2}=${tx(yA)}$ で A$(${p},\\ ${tx(yA)})$，B$(${q},\\ ${tx(yB)})$\n$x$ 座標の差は ${q}-${p}＝${q - p}，$y$ 座標の差は $${tx(dy)}$\n$AB^{2}=${q - p}^{2}+${sq2(dy)}=${tx(F((q - p) * (q - p)).add(dy.pow(2)))}$\n$AB>0$ だから $AB=${RT(AB)}$（cm）`, sp: 12, pts: 4, lv: 2 },
          { q: `${yAx ? '$y$' : '$x$'} 軸上に点 P をとります。AP＋PB の長さがもっとも短くなるときの，点 P の座標と AP＋PB の長さを求めなさい。`,
            a: `P$${Pt}$，AP＋PB＝$${RT(mnR)}$ cm`,
            e: `【考え方】${axN} 軸について A と対称な点 A′ をとると AP＝A′P。AP＋PB＝A′P＋PB は，P が線分 A′B 上にあるとき最小になる。\nA′$(${A1x},\\ ${tx(A1y)})$，B$(${q},\\ ${tx(yB)})$ で，A′B は，$x$ 座標の差 ${hx}，$y$ 座標の差 $${tx(vy)}$ の直角三角形の斜辺\n$A′B^{2}=${hx}^{2}+${sq2(vy)}=${tx(mn2)}$，$A′B=${RT(mnR)}$\n直線 A′B の傾きは $\\frac{${tx(yB)}-${A1y.n < 0 ? `(${tx(A1y)})` : tx(A1y)}}{${q}-${A1x < 0 ? `(${A1x})` : A1x}}=${tx(sl)}$ で，B を通るから $y=${polyTx([[sl, 'x']], ic)}$\n${yAx ? '$x=0$' : '$y=0$'} とすると，P$${Pt}$\nよって P$${Pt}$，AP＋PB の最小値は $${RT(mnR)}$ cm`, sp: 26, pts: 6, lv: 4 },
        ],
        spec: { eqT },
      };
    } });

  /* ---- 正四角すいを切った三角形と，点から平面までの距離 ---- */
  T({ id: 'sanhei_x_ex_pyramid_dist', kind: 'block', unit: 'sanhei', sub: 'nyushi', level: 4, name: '正四角すいの中の三角形と，点から平面までの距離（体積を 2 通りに）', kw: '入試 三平方の定理 正四角すい 中点 切断 面積 体積 点と平面の距離 中点連結定理 空間図形',
    gen(r) {
      const o = tryUntil(() => ({ a: r.pick([4, 6, 8, 10]), e: r.int(3, 15) }), (z) => { const h2 = z.e * z.e - (z.a * z.a) / 2; return h2 > 0 && Math.sqrt(h2) >= 0.7 * z.a && Math.sqrt(h2) <= 1.5 * z.a && sqSimp(h2)[0] >= 2 && (z.e === z.a || r.chance(0.6)); }, 2000);
      const { a, e } = o, h2 = F(e * e - (a * a) / 2), OH = sqrtF(h2), h = rVal(OH);
      const area = rq(F(a * e, 4), 2), V = rSc(OH, F(a * a, 12)), dist = rMul(OH, rq(F(a, 2 * e), 2));
      /* 3 次元の座標：A(0,0,0)，B(a,0,0)，C(a,a,0)，D(0,a,0)，O(a/2,a/2,h)，M は OC の中点 */
      const P = { A: [0, 0, 0], B: [a, 0, 0], C: [a, a, 0], D: [0, a, 0], O: [a / 2, a / 2, h], H: [a / 2, a / 2, 0] }; P.M = V3.mid(P.O, P.C);
      ck(V3.dist(P.O, P.A), e, 'OA'); ckR(OH, h2, V3.dist(P.O, P.H), 'OH');
      const nrm = V3.cross(V3.sub(P.B, P.M), V3.sub(P.D, P.M)), ar = V3.len(nrm) / 2, dd = Math.abs(V3.dot(nrm, V3.sub(P.C, P.M))) / V3.len(nrm);
      ckR(area, F(a * a * e * e, 8), ar, '△MBD'); ckR(dist, h2.mul(a * a).div(2 * e * e), dd, '距離'); ck(rVal(V), (a * a * h) / 12, '体積');
      ck(V3.dist(P.M, P.H), e / 2, 'MH＝OA/2'); ck(V3.dot(V3.sub(P.M, P.H), V3.sub(P.D, P.B)), 0, 'MH⊥BD');
      const Q = mapM(P, P3);
      const objs = [DK.poly([Q.M, Q.B, Q.D], [], 'soft', { w: 0.01 }), SG(Q.O, Q.A), SG(Q.O, Q.B), SG(Q.O, Q.C), SG(Q.A, Q.B), SG(Q.B, Q.C), DS(Q.O, Q.D), DS(Q.A, Q.D), DS(Q.D, Q.C),
        DS(Q.B, Q.D), TH(Q.M, Q.B), DS(Q.M, Q.D), DS(Q.O, Q.H, { w: 0.9 }), DK.pt(Q.H, 'H', 's', { dot: true }),
        LB(Q, 'O', ['A', 'B', 'C', 'D']), LB(Q, 'A', ['B', 'D', 'O']), LB(Q, 'B', ['A', 'C', 'O', 'D', 'M']), LB(Q, 'C', ['B', 'D', 'O']), LB(Q, 'D', ['A', 'C', 'O', 'B', 'M']), LB(Q, 'M', ['O', 'C', 'B', 'D'])];
      const reg = e === a;
      return {
        instr: `右の図の正四角すい O-ABCD は，底面が 1 辺 ${a} cm の正方形で，${reg ? 'すべての辺の長さが' : '側面の辺の長さがすべて'} ${e} cm です。H は底面の対角線の交点，M は辺 OC の中点です。`,
        fig: exFit(objs, [], 0.8, 210),
        items: [
          { q: '線分 OH の長さを求めなさい。', a: `$${RT(OH)}$ cm`, e: `【考え方】底面の対角線の長さから AH を求め，直角三角形 OAH で三平方の定理を使う。\n底面は正方形だから $AC=${RQ(a, 2)}$ cm，H は AC の中点だから $AH=${RQ(F(a, 2), 2)}$ cm\nOH⊥底面だから，△OAH は ∠OHA＝90° の直角三角形で OA＝${e} cm\n$OH^{2}=${e}^{2}-(${RQ(F(a, 2), 2)})^{2}=${tx(h2)}$\n$OH>0$ だから $OH=${RT(OH)}$（cm）`, sp: 14, pts: 4, lv: 2 },
          { q: '△MBD の面積を求めなさい。', a: `$${RT(area)}$ cm²`, e: `【考え方】BD⊥MH を示して，BD を底辺，MH を高さとして面積を求める。\n△OAC で，H，M はそれぞれ AC，OC の中点だから，中点連結定理より $MH=\\frac{1}{2}OA=${tx(F(e, 2))}$（cm）\nBD⊥AC，BD⊥OH だから BD は平面 OAC に垂直で，平面 OAC の上にある MH について MH⊥BD\n$BD=${RQ(a, 2)}$ cm だから，△MBD＝$\\frac{1}{2}\\times ${RQ(a, 2)}\\times ${tx(F(e, 2))}=${RT(area)}$（cm²）`, sp: 18, pts: 5, lv: 3 },
          { q: '頂点 C から平面 MBD にひいた垂線の長さを求めなさい。', a: `$${RT(dist)}$ cm`, e: `【考え方】三角すい M-BCD の体積を，底面の取り方を変えて 2 通りに表す。\nM は OC の中点で OH⊥底面だから，底面 △BCD から M までの高さは $\\frac{1}{2}OH=${RT(rSc(OH, F(1, 2)))}$ cm\n△BCD は正方形の半分で面積 $\\frac{1}{2}\\times ${a}^{2}$ cm² だから，体積は $\\frac{1}{3}\\times \\frac{1}{2}\\times ${a}^{2}\\times ${RT(rSc(OH, F(1, 2)))}=${RT(V)}$（cm³）\n底面を △MBD とみて，C から平面 MBD までの距離を $x$ cm とすると $\\frac{1}{3}\\times ${RT(area)}\\times x=${RT(V)}$\n$x=${RT(V)}\\times 3\\div (${RT(area)})=${RT(dist)}$（cm）`, sp: 26, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 円の 2 本の接線と，もう 1 本の接線 ---- */
  const TAN_T = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 9, 15], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [10, 24, 26], [4, 3, 5], [16, 12, 20]];
  T({ id: 'sanhei_x_ex_tangent_pair', kind: 'block', unit: 'sanhei', sub: 'nyushi', level: 4, name: '円外の点からひいた 2 本の接線と，もう 1 本の接線', kw: '入試 三平方の定理 円 接線 接線の長さ 弦 相似 面積 2通り',
    gen(r) {
      const [R, t, d] = tryUntil(() => r.pick(TAN_T), (z) => (z[2] - z[0]) >= 0.3 * z[0] && z[1] >= 0.6 * z[0]);
      chkEq(R * R + t * t, d * d, '接線');
      const AB = F(2 * t * R, d), DC = F((d - R) * R, t), DE = DC.mul(2), y = F(t * t - (d - R) * (d - R), 2 * t);
      chkEq(y, DC, 'DA＝DC');
      /* 座標：O(0,0)，P(d,0)，A は上の接点，C(R,0) */
      const O = [0, 0], P = [d, 0], A = [(R * R) / d, (R * t) / d], B = [(R * R) / d, -(R * t) / d], C = [R, 0], D = G2.inter(C, [R, 1], P, A), E = G2.inter(C, [R, 1], P, B);
      ck(G2.dist(P, A), t, 'PA'); ck(G2.ang(A, O, P), 90, '接線⊥半径'); ck(G2.dist(A, B), AB.v, 'AB'); ck(G2.dist(D, E), DE.v, 'DE'); ck(G2.dist(D, A), G2.dist(D, C), 'DA＝DC');
      const k = 6.5 / (d + R), M = mapM({ O, P, A, B, C, D, E }, (p) => G2.mul(p, k));
      const objs = [DK.circ(M.O, R * k, { w: 1.6 }), SG(M.P, M.A), SG(M.P, M.B), TH(M.O, M.P), TH(M.O, M.A), DS(M.A, M.B), SG(M.D, M.E), DK.ra(M.A, M.O, M.P), DK.pt(M.O, 'O', 'w', { dot: true }),
        LB(M, 'P', ['A', 'B', 'O']), LB(M, 'A', ['O', 'P', 'B'], [['O', 'P']]), LB(M, 'B', ['O', 'P', 'A']), DK.pt(M.C, 'C', 'sw'), LB(M, 'D', ['A', 'P', 'C']), LB(M, 'E', ['B', 'P', 'C'])];
      return {
        instr: `右の図のように，半径 ${R} cm の円 O の外にある点 P から円 O に 2 本の接線をひき，接点を A，B とします。OP＝${d} cm で，線分 OP と円 O の交点を C とし，C を通る円 O の接線と PA，PB との交点をそれぞれ D，E とします。`,
        fig: exFit(objs, [], 0.8, 215),
        items: [
          { q: '線分 PA の長さを求めなさい。', a: `${t} cm`, e: `【考え方】接線は接点を通る半径に垂直だから $\\angle OAP=90°$。△OAP で三平方の定理を使う。\n△OAP の斜辺は OP＝${d} cm，OA＝${R} cm だから $PA^{2}+${R}^{2}=${d}^{2}$\n$PA^{2}=${d * d}-${R * R}=${t * t}$\n$PA>0$ だから $PA=${t}$（cm）`, sp: 10, pts: 4, lv: 2 },
          { q: '線分 AB の長さを求めなさい。', a: `$${tx(AB)}$ cm`, e: `【考え方】OP は AB を垂直に 2 等分する。△OAP の面積を 2 通りに表して AK を求める。\n円外の点からひいた接線の長さは等しいから PA＝PB。OA＝OB だから，OP は AB の垂直二等分線になる。AB と OP の交点を K とする\n△OAP の面積は，OP を底辺とすると $\\frac{1}{2}\\times ${d}\\times AK$，OA，AP を底辺・高さとすると $\\frac{1}{2}\\times ${R}\\times ${t}$（前の問いより PA＝${t} cm）\n$\\frac{1}{2}\\times ${d}\\times AK=\\frac{1}{2}\\times ${R}\\times ${t}$ より $AK=${tx(F(R * t, d))}$\n$AB=2AK=${tx(AB)}$（cm）`, sp: 16, pts: 5, lv: 3 },
          { q: '線分 DE の長さを求めなさい。', a: `$${tx(DE)}$ cm`, e: `【考え方】D から円にひいた 2 本の接線の長さが等しいことを使い，△PDC で三平方の定理を使う。\nPC＝OP−OC＝$${d}-${R}=${d - R}$（cm）。C を通る接線 DE は半径 OC に垂直だから，DE⊥OP\nDA，DC はどちらも D からひいた接線だから DA＝DC。DC＝$y$ cm とすると PD＝PA−DA＝$(${t}-y)$ cm\n△PDC で ∠PCD＝90° だから $(${t}-y)^{2}=y^{2}+${d - R}^{2}$\n展開すると $y^{2}$ が消えて $${t * t}-${2 * t}y=${(d - R) ** 2}$ より $y=${tx(y)}$\nDE は OP について対称だから DE＝2DC＝$${tx(DE)}$（cm）`, sp: 24, pts: 6, lv: 4 },
        ],
      };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：三平方の定理とその逆） ---- */
(() => {
  'use strict';
  const QI = '次の問いに答えなさい。';
  const ck = (val, exp, msg) => { if (!(Math.abs(val - exp) < 1e-6 * Math.max(1, Math.abs(exp)))) throw new Error('検算NG ' + (msg || '') + ' ' + val + '≠' + exp); };
  const isSq = (n) => n >= 0 && Math.round(Math.sqrt(n)) ** 2 === n;
  const S = (n) => sqTx(n);                                                     /* √n を簡単にした TeX */
  const SC = (n) => (sqTx(n) === `\\sqrt{${n}}` ? `\\sqrt{${n}}` : `\\sqrt{${n}}=${sqTx(n)}`);   /* √n＝… の式 */
  const Q2 = (n) => (isSq(n) ? `${Math.round(Math.sqrt(n))}^{2}` : `(${sqTx(n)})^{2}`);      /* (√n)² の書き方 */
  const SP = (n) => { const [k, s] = sqSimp(n); return s === 1 ? String(k) : (k === 1 ? '' : String(k)) + '√' + s; };   /* 図の文字 */
  /* x²＋Bx＋C＝0 の 2 つの解（整数のときだけ。小さい順） */
  const roots2 = (B, C) => { const D = B * B - 4 * C; if (!isSq(D)) throw new Error('解が整数でない'); const d = Math.round(Math.sqrt(D)); if ((B + d) % 2) throw new Error('解が整数でない'); return [(-B - d) / 2, (-B + d) / 2]; };
  const fac = (v) => (v === 0 ? 'x' : `(x${v > 0 ? '-' + v : '+' + -v})`);   /* 解 v に対する因数 */
  const facs = (u, v) => (v === 0 ? fac(v) + fac(u) : fac(u) + fac(v));
  const lst = (a) => a.join(',\\ ');
  /* ピタゴラス数 a＜b＜c（c ≦ 41） */
  const TRI = [];
  for (let c = 5; c <= 41; c++) for (let a = 3; a < c; a++) for (let b = a + 1; b < c; b++) if (a * a + b * b === c * c) TRI.push([a, b, c]);
  const SUBD = '₀₁₂₃₄₅₆₇₈₉', subN = (n) => String(n).split('').map((d) => SUBD[+d]).join('');

  /* ================================================================
     応用（level 3）
     ================================================================ */

  /* ---- 辺の長さを文字で表した直角三角形（方程式） ---- */
  T({ id: 'sanhei_x_g_eqside', unit: 'sanhei', sub: 'teiri', level: 3, name: '辺の長さを文字で表した直角三角形（方程式をつくって解く）',
    kw: '三平方の定理 二次方程式 直角三角形 斜辺 辺の長さ 文字式 面積 解の吟味 応用', instr: QI, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const kind = r.pick(['hyp', 'arith', 'arith', 'sum', 'area']);
      if (kind === 'hyp') {
        /* ∠C＝90°，BC＝b，AB＝AC＋d */
        const [l1, b, c] = tryUntil(() => { const t = r.pick(TRI); return r.chance(0.5) ? t : [t[1], t[0], t[2]]; }, (t) => t[2] - t[0] <= 9 && t[1] <= 24);
        const d = c - l1;
        chkEq(F(b * b - d * d, 2 * d), l1, 'AC'); chkEq(l1 * l1 + b * b, c * c, '三平方');
        return { q: `$\\angle C=90°$ の直角三角形 ABC で，BC＝${b} cm です。斜辺 AB が辺 AC より ${d} cm 長いとき，斜辺 AB の長さを求めなさい。`,
          a: `${c} cm`,
          e: `【考え方】AC＝$x$ cm とおき，斜辺 AB を $x$ で表して，三平方の定理から方程式をつくる。\nAC＝$x$ cm とすると，AB＝$(x+${d})$ cm（斜辺）\n$AC^{2}+BC^{2}=AB^{2}$ より $x^{2}+${b}^{2}=(x+${d})^{2}$\n展開して $x^{2}+${b * b}=x^{2}+${2 * d}x+${d * d}$\n$x^{2}$ が消えて $${2 * d}x=${b * b - d * d}$ より $x=${l1}$\nAB＝$${l1}+${d}=${c}$（cm）` };
      }
      if (kind === 'arith') {
        const t = tryUntil(() => r.pick(TRI), (z) => z[2] <= 30);
        const [a, b, c] = t;
        if (r.chance(0.5)) {
          /* x，x＋p，x＋q（x が最も短い辺） */
          const p = b - a, q = c - a, [u, v] = roots2(2 * (p - q), p * p - q * q);
          if (v !== a || u >= 0) throw new Error('検算NG arith');
          ck(a * a + (a + p) ** 2, (a + q) ** 2, '三平方');
          return { q: `3 辺の長さが $x$ cm，$(x+${p})$ cm，$(x+${q})$ cm の直角三角形があります。$x$ の値を求めなさい。`,
            a: `$x=${a}$`,
            e: `【考え方】最も長い辺が斜辺。斜辺がどれかを確かめてから，三平方の定理で方程式をつくる。\n最も長い辺は $(x+${q})$ cm だから，これが斜辺\n$x^{2}+(x+${p})^{2}=(x+${q})^{2}$\n展開して $x^{2}+x^{2}+${2 * p}x+${p * p}=x^{2}+${2 * q}x+${q * q}$\n整理すると $${polyTx([[1, 'x^{2}'], [2 * (p - q), 'x']], p * p - q * q)}=0$\n因数分解して $${facs(u, v)}=0$ より $x=${u}$，$${v}$\n$x>0$ だから $x=${a}$` };
        }
        /* x－p，x，x＋q（x がまん中の辺） */
        const p = b - a, q = c - b, [u, v] = roots2(-2 * (p + q), p * p - q * q);
        const other = u === b ? v : u;
        if ((u !== b && v !== b) || other > p) throw new Error('検算NG arith2');
        ck((b - p) ** 2 + b * b, (b + q) ** 2, '三平方');
        return { q: `3 辺の長さが $(x-${p})$ cm，$x$ cm，$(x+${q})$ cm の直角三角形があります。$x$ の値を求めなさい。`,
          a: `$x=${b}$`,
          e: `【考え方】最も長い辺が斜辺。斜辺がどれかを確かめてから，三平方の定理で方程式をつくる。\n最も長い辺は $(x+${q})$ cm だから，これが斜辺\n$(x-${p})^{2}+x^{2}=(x+${q})^{2}$\n展開して $x^{2}-${2 * p}x+${p * p}+x^{2}=x^{2}+${2 * q}x+${q * q}$\n整理すると $${polyTx([[1, 'x^{2}'], [-2 * (p + q), 'x']], p * p - q * q)}=0$\n因数分解して $${facs(u, v)}=0$ より $x=${u}$，$${v}$\n辺の長さ $x-${p}$ は正だから $x>${p}$ で，$x=${b}$` };
      }
      if (kind === 'sum') {
        const [a, b] = tryUntil(() => [r.int(1, 9), r.int(2, 12)], ([x, y]) => x < y && y <= 3 * x + 1);
        const N = a * a + b * b, s = a + b, [u, v] = roots2(-s, a * b);
        if (u !== a || v !== b) throw new Error('検算NG sum');
        ck(Math.hypot(a, b), Math.sqrt(N), '斜辺');
        return { q: `直角三角形で，斜辺の長さが $${S(N)}$ cm，直角をはさむ 2 辺の長さの和が ${s} cm です。直角をはさむ 2 辺の長さを求めなさい。`,
          a: `${a} cm，${b} cm`,
          e: `【考え方】直角をはさむ 1 辺を $x$ cm とし，もう 1 辺を $x$ で表して，斜辺について三平方の定理で方程式をつくる。\n1 辺を $x$ cm とすると，もう 1 辺は $(${s}-x)$ cm\n$x^{2}+(${s}-x)^{2}=${Q2(N)}=${N}$\n整理すると $2x^{2}-${2 * s}x+${2 * a * b}=0$，両辺を 2 でわって $x^{2}-${s}x+${a * b}=0$\n因数分解して $${facs(a, b)}=0$ より $x=${a}$，$${b}$\nどちらのときも，2 辺は ${a} cm と ${b} cm` };
      }
      /* 面積と 2 辺の差から斜辺 */
      const [x0, d] = tryUntil(() => [r.int(2, 10), r.int(1, 6)], ([x, y]) => (x * (x + y)) % 2 === 0);
      const Sa = (x0 * (x0 + d)) / 2, N = x0 * x0 + (x0 + d) ** 2, [u, v] = roots2(d, -2 * Sa);
      if (v !== x0 || u !== -(x0 + d)) throw new Error('検算NG area');
      chkEq(N, d * d + 4 * Sa, '(b−a)²＋4S');
      return { q: `直角三角形で，直角をはさむ 2 辺の長さの差が ${d} cm，面積が ${Sa} cm² です。この直角三角形の斜辺の長さを求めなさい。`,
        a: `$${S(N)}$ cm`,
        e: `【考え方】短いほうの辺を $x$ cm とおき，面積から方程式をつくって 2 辺を求める。斜辺は三平方の定理で求める。\n短いほうの辺を $x$ cm とすると，長いほうの辺は $(x+${d})$ cm\n面積について $\\frac{1}{2}x(x+${d})=${Sa}$，$x^{2}+${d === 1 ? '' : d}x-${2 * Sa}=0$\n因数分解して $${facs(u, v)}=0$ より $x=${u}$，$${v}$\n$x>0$ だから $x=${x0}$。2 辺は ${x0} cm と ${x0 + d} cm\n斜辺は $\\sqrt{${x0}^{2}+${x0 + d}^{2}}=${SC(N)}$（cm）` };
    } });

  /* ---- 直角三角形になるように残りの辺を決める（どの辺が斜辺か） ---- */
  T({ id: 'sanhei_x_g_which', unit: 'sanhei', sub: 'teiri', level: 3, name: '直角三角形になるような残りの辺の長さ（斜辺で場合分け）',
    kw: '三平方の定理 逆 直角三角形 斜辺 場合分け 根号 辺の長さ すべて求める 応用', instr: QI, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const pk = (hi) => (r.chance(0.45) ? r.int(1, 8) ** 2 : r.int(2, hi));
      const [A, B] = tryUntil(() => [pk(30), pk(64)], ([x, y]) => x < y && y <= 64 && y - x >= 2 && !(isSq(x) && isSq(y) && isSq(x + y) && isSq(y - x)));
      const h1 = A + B, h2 = B - A;
      ck(Math.hypot(Math.sqrt(A), Math.sqrt(B)), rVal(rq(1, h1)), '斜辺 x'); ck(Math.sqrt(B * 1 - A), rVal(rq(1, h2)), '斜辺 b');
      const a = `$${S(A)}$`, b = `$${S(B)}$`;
      if (r.chance(0.5)) {
        const list = r.shuffle([`${a} cm`, `${b} cm`, '$x$ cm']).join('，');
        return { q: `3 辺の長さが ${list} の三角形が直角三角形になるとき，$x$ の値をすべて求めなさい。`,
          a: `$x=${S(h2)}$，$${S(h1)}$`,
          e: `【考え方】直角三角形の斜辺は最も長い辺。どの辺が斜辺になるかで場合分けして，三平方の定理を使う。\n$${S(A)}<${S(B)}$ だから，${a} cm は斜辺にならない。斜辺になるのは $x$ cm か ${b} cm\n(i) $x$ cm が斜辺のとき：$x^{2}=${Q2(A)}+${Q2(B)}=${A}+${B}=${h1}$，$x>0$ だから $x=${S(h1)}$\n(ii) ${b} cm が斜辺のとき：$x^{2}+${Q2(A)}=${Q2(B)}$，$x^{2}=${B}-${A}=${h2}$，$x>0$ だから $x=${S(h2)}$\nよって $x=${S(h2)}$，$${S(h1)}$` };
      }
      return { q: `△ABC で，AB＝${a} cm，BC＝${b} cm です。△ABC が直角三角形になるとき，辺 CA の長さとして考えられるものをすべて求めなさい。`,
        a: `$${S(h2)}$ cm，$${S(h1)}$ cm`,
        e: `【考え方】直角の向かいの辺が斜辺。どの角が直角かで場合分けして，三平方の定理を使う。\nAB＜BC だから，AB は斜辺にならない。直角になるのは $\\angle B$ か $\\angle A$\n(i) $\\angle B=90°$ のとき，斜辺は CA：$CA^{2}=${Q2(A)}+${Q2(B)}=${A}+${B}=${h1}$，$CA=${S(h1)}$\n(ii) $\\angle A=90°$ のとき，斜辺は BC：$CA^{2}=${Q2(B)}-${Q2(A)}=${B}-${A}=${h2}$，$CA=${S(h2)}$\nよって CA＝$${S(h2)}$ cm，$${S(h1)}$ cm` };
    } });

  /* ---- 三平方の定理の証明（正方形と 4 つの合同な直角三角形） ---- */
  T({ id: 'sanhei_x_g_proof', kind: 'block', unit: 'sanhei', sub: 'teiri', level: 3, name: '三平方の定理の証明（正方形と 4 つの合同な直角三角形・面積）',
    kw: '三平方の定理 証明 説明 穴うめ 正方形 合同な直角三角形 面積 展開 応用',
    gen(r) {
      const out = r.chance(0.5), u = 6;
      const objs = [];
      const txIn = (p, q, cen, s) => { const m = G2.mid(p, q), dv = G2.sub(cen, m), L = G2.len(dv); return DK.txt(G2.add(m, G2.mul(dv, 0.42 / L)), s, { sz: 14 }); };
      if (out) {
        const [a, b] = tryUntil(() => [r.int(1, 6), r.int(2, 9)], ([x, y]) => x < y && x + y <= 12 && y <= 3 * x);
        const s = a + b, Tq = a * a + b * b, [x1, x2] = roots2(-s, (s * s - Tq) / 2);
        if (x1 !== a || x2 !== b) throw new Error('検算NG out');
        const k = u / s, M = { A: [0, s], B: [0, 0], C: [s, 0], D: [s, s], E: [0, s - a], F: [a, 0], G: [s, a], H: [s - a, s] };
        Object.keys(M).forEach((n) => { M[n] = G2.mul(M[n], k); });
        ['EF', 'FG', 'GH', 'HE'].forEach((e) => ck(G2.dist(M[e[0]], M[e[1]]) / k, Math.sqrt(Tq), e));
        ck(G2.ang(M.E, M.H, M.F), 90, '∠HEF'); ck(G2.dist(M.A, M.H) / k, b, 'AH');
        objs.push(DK.poly([M.A, M.B, M.C, M.D], [], 'none', { w: 1.6 }), DK.poly([M.E, M.F, M.G, M.H], [], 'soft', { w: 1.4 }),
          DK.ra(M.A, M.E, M.H), DK.ra(M.B, M.F, M.E), DK.ra(M.C, M.G, M.F), DK.ra(M.D, M.H, M.G),
          DK.pt(M.A, 'A', 'nw'), DK.pt(M.B, 'B', 'sw'), DK.pt(M.C, 'C', 'se'), DK.pt(M.D, 'D', 'ne'), DK.pt(M.E, 'E', 'w'), DK.pt(M.F, 'F', 's'), DK.pt(M.G, 'G', 'e'), DK.pt(M.H, 'H', 'n'),
          txIn(M.B, M.F, M.E, 'a'), txIn(M.B, M.E, M.F, 'b'), txIn(M.E, M.F, [u / 2, u / 2], 'c'));
        return {
          instr: '右の図のように，1 辺が $a+b$ の正方形 ABCD の辺上に，AE＝BF＝CG＝DH＝$a$ となる点 E，F，G，H をとります。△AEH，△BFE，△CGF，△DHG は，直角をはさむ 2 辺が $a$，$b$ の合同な直角三角形で，その斜辺を $c$ とします。このとき，$a^{2}+b^{2}=c^{2}$ が成り立つことを，次のように説明しました。\n（説明）△AEH≡△BFE だから，∠AHE＝∠BEF\n∠AEH＋∠BEF＝∠AEH＋∠AHE＝（ア）° だから，∠HEF＝（ア）°\n同じようにして，四角形 EFGH の 4 つの角はすべて（ア）° で，4 つの辺はどれも $c$ だから，四角形 EFGH は 1 辺が $c$ の正方形である。\n正方形 ABCD の面積は，正方形 EFGH と 4 つの直角三角形の面積の和だから，\n$(a+b)^{2}=$（イ）$+4\\times$（ウ）\n左辺を展開すると，$a^{2}+$（エ）$+b^{2}=$（イ）$+$（エ）\nよって，$a^{2}+b^{2}=c^{2}$',
          fig: exFit(objs, [], 0.8, 190),
          items: [
            { q: '（ア）〜（エ）にあてはまる数や式を答えなさい。', a: 'ア $90$，イ $c^{2}$，ウ $\\frac{1}{2}ab$，エ $2ab$', e: '【考え方】直角三角形の 2 つの鋭角の和が 90° であることと，面積の関係を使う。\n△AEH で ∠AEH＋∠AHE＝90° だから ∠AEH＋∠BEF＝90°，∠HEF＝180°−90°＝90°（ア）\n正方形 EFGH の 1 辺は $c$ だから面積は $c^{2}$（イ），直角三角形 1 つの面積は $\\frac{1}{2}ab$（ウ）\n$(a+b)^{2}=a^{2}+2ab+b^{2}$ だから，左辺を展開した $2ab$ が（エ）', sp: 12, pts: 6, lv: 2, aw: 75 },
            { q: `正方形 ABCD の 1 辺が ${s} cm，正方形 EFGH の面積が ${Tq} cm² のとき，線分 AE の長さを求めなさい。ただし，AE＜EB とします。`,
              a: `${a} cm`, e: `【考え方】AE を $x$ cm とおき，直角三角形 AEH で三平方の定理を使って方程式をつくる。\nAE＝$x$ cm とすると，△AEH≡△BFE より AH＝EB＝$(${s}-x)$ cm\n△AEH で，EH² は正方形 EFGH の面積に等しいから $x^{2}+(${s}-x)^{2}=${Tq}$\n展開して整理すると $2x^{2}-${2 * s}x+${s * s - Tq}=0$，両辺を 2 でわって $x^{2}-${s}x+${a * b}=0$\n因数分解して $${facs(a, b)}=0$ より $x=${a}$，$${b}$\nAE＜EB だから $x=${a}$（$x=${b}$ のとき EB＝${a} cm で AE＞EB になる）`, sp: 26, pts: 6, lv: 3 },
          ],
        };
      }
      const [a, b] = tryUntil(() => [r.int(1, 7), r.int(2, 9)], ([x, y]) => x < y && y <= 3 * x + 1 && y - x >= 0.25 * Math.hypot(x, y));
      const Sq = a * a + b * b, Tq = (b - a) ** 2, c = Math.sqrt(Sq), k = u / c;
      chkEq((b - a) ** 2 + 2 * a * b, Sq, '面積'); chkEq(2 * Sq - Tq, (a + b) ** 2, '(a+b)²');
      const P = [[0, c], [0, 0], [c, 0], [c, c]].map((p) => G2.mul(p, k)), Q = [];
      for (let i = 0; i < 4; i++) {
        const P0 = P[i], P1 = P[(i + 1) % 4], e = G2.mul(G2.sub(P1, P0), 1 / (c * k)), n = [-e[1], e[0]];
        Q.push(G2.add(P0, G2.add(G2.mul(e, (b * b * k) / c), G2.mul(n, (a * b * k) / c))));
      }
      for (let i = 0; i < 4; i++) {
        ck(G2.dist(P[i], Q[i]) / k, b, 'PQ＝b'); ck(G2.dist(Q[i], P[(i + 1) % 4]) / k, a, 'QP＝a'); ck(G2.dist(Q[i], Q[(i + 1) % 4]) / k, b - a, '内側の辺');
        ck(G2.dist(P[i], Q[(i + 3) % 4]) / k, a, '一直線'); ck(G2.dist(Q[(i + 3) % 4], Q[i]) / k + a, b, '一直線 2');
      }
      const [A, B, C, D] = P, [E, Fp, G, H] = Q;
      objs.push(DK.poly([E, Fp, G, H], [], 'soft', { w: 1.4 }), DK.poly([A, B, C, D], [], 'none', { w: 1.6 }));
      for (let i = 0; i < 4; i++) objs.push(DK.seg(P[i], Q[i], { w: 1.4 }), DK.seg(Q[i], P[(i + 1) % 4], { w: 1.4 }), DK.ra(Q[i], P[i], P[(i + 1) % 4]));
      const ctr = cCen([A, B, E]);
      objs.push(DK.pt(A, 'A', 'nw'), DK.pt(B, 'B', 'sw'), DK.pt(C, 'C', 'se'), DK.pt(D, 'D', 'ne'),
        cPtIn(E, 'E', Fp, H), cPtIn(Fp, 'F', G, E), cPtIn(G, 'G', H, Fp), cPtIn(H, 'H', E, G),
        DK.dim(A, B, 'c', 0.5), txIn(B, E, ctr, 'a'), txIn(A, E, ctr, 'b'));
      return {
        instr: '右の図のように，1 辺が $c$ の正方形 ABCD の中に，斜辺が $c$，直角をはさむ 2 辺が $a$，$b$（$a<b$）の合同な直角三角形 △ABE，△BCF，△CDG，△DAH を並べると，内側に正方形 EFGH ができます。このとき，$a^{2}+b^{2}=c^{2}$ が成り立つことを，次のように説明しました。\n（説明）AE＝$b$，AH＝$a$ だから，正方形 EFGH の 1 辺の長さは（ア）である。\n正方形 ABCD の面積は，正方形 EFGH と 4 つの直角三角形の面積の和だから，\n$c^{2}=$（ア）²$+4\\times$（イ）\n　$=a^{2}-$（ウ）$+b^{2}+$（ウ）\n　$=a^{2}+b^{2}$',
        fig: exFit(objs, [], 0.8, 190),
        items: [
          { q: '（ア）〜（ウ）にあてはまる式を答えなさい。', a: 'ア $b-a$，イ $\\frac{1}{2}ab$，ウ $2ab$', e: '【考え方】内側の正方形の 1 辺は，直角三角形の 2 辺の差になる。面積を式にして比べる。\nAE＝$b$，AH＝$a$ で，H は線分 AE 上にあるから，内側の正方形 EFGH の 1 辺は EH＝AE−AH＝$b-a$（ア）\n直角三角形 1 つの面積は $\\frac{1}{2}ab$（イ）\n$(b-a)^{2}=b^{2}-2ab+a^{2}$ だから，$a^{2}-$（ウ）$+b^{2}$ の（ウ）は $2ab$', sp: 12, pts: 6, lv: 2, aw: 75 },
          { q: `正方形 ABCD の面積が ${Sq} cm²，正方形 EFGH の面積が ${Tq} cm² のとき，直角三角形の直角をはさむ 2 辺の長さ $a$，$b$ を求めなさい。`,
            a: `$a=${a}$，$b=${b}$（cm）`, e: `【考え方】内側の正方形の 1 辺 $b-a$ と，4 つの直角三角形の面積の和から，$b-a$ と $a+b$ を求めて連立する。\n正方形 EFGH の面積が ${Tq} cm² だから $(b-a)^{2}=${Tq}$，$b-a>0$ より $b-a=${b - a}$\n4 つの直角三角形の面積の和は $${Sq}-${Tq}=${Sq - Tq}$（cm²）だから $4\\times \\frac{1}{2}ab=${Sq - Tq}$，$2ab=${Sq - Tq}$\n$(a+b)^{2}=a^{2}+b^{2}+2ab=c^{2}+2ab=${Sq}+${Sq - Tq}=${(a + b) ** 2}$ だから，$a+b>0$ より $a+b=${a + b}$\n$b-a=${b - a}$ と $a+b=${a + b}$ から $a=${a}$，$b=${b}$（cm）`, sp: 28, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（level 4）
     ================================================================ */

  /* ---- 鋭角三角形・鈍角三角形になる整数の辺 ---- */
  T({ id: 'sanhei_x_exg_obtuse', unit: 'sanhei', sub: 'nyushi', level: 4, name: '鋭角三角形・鈍角三角形になるような整数の辺（最も長い辺で場合分け）',
    kw: '入試 三平方の定理 逆 鋭角三角形 鈍角三角形 最も長い辺 場合分け 三角形の成立条件 整数', instr: QI, grid: 1, sp: 34, pts: 8,
    gen(r) {
      const don = r.chance(0.6);
      const o = tryUntil(() => {
        const a = r.int(2, 8), b = r.int(a + 1, 12), xs = [];
        for (let x = b - a + 1; x <= a + b - 1; x++) xs.push(x);
        /* 総当たり：3 辺を並べて，最も長い辺で判定 */
        const cls = (x) => { const t = [a, b, x].sort((p, q) => p - q), v = t[0] * t[0] + t[1] * t[1] - t[2] * t[2]; return v < 0 ? 'don' : v > 0 ? 'ei' : 'choku'; };
        const ans = xs.filter((x) => cls(x) === (don ? 'don' : 'ei'));
        const lo = don ? xs.filter((x) => x <= b && x * x < b * b - a * a) : xs.filter((x) => x <= b && x * x > b * b - a * a);
        const hi = don ? xs.filter((x) => x > b && x * x > a * a + b * b) : xs.filter((x) => x > b && x * x < a * a + b * b);
        if (lo.concat(hi).join() !== ans.join()) throw new Error('検算NG 判定');
        return { a, b, ans, lo, hi };
      }, (z) => z.ans.length >= 2 && z.ans.length <= 7 && (!don || (z.lo.length >= 1 && z.hi.length >= 1)) && (don || z.hi.length >= 1));
      const { a, b, ans, lo, hi } = o, nm = don ? '鈍角' : '鋭角';
      const rule = '三角形の最も長い辺の長さを $c$，ほかの 2 辺の長さを $a$，$b$ とすると，$a^{2}+b^{2}>c^{2}$ のとき鋭角三角形，$a^{2}+b^{2}=c^{2}$ のとき直角三角形，$a^{2}+b^{2}<c^{2}$ のとき鈍角三角形になります。また，三角形ができるのは，最も長い辺の長さが，ほかの 2 辺の長さの和より小さいときです。\n';
      const sL = lo.length ? `$x=${lst(lo)}$` : 'ない', sH = hi.length ? `$x=${lst(hi)}$` : 'ない';
      const c1 = don ? `$x^{2}+${a}^{2}<${b}^{2}$ より $x^{2}<${b * b - a * a}$。あてはまるのは ${sL}` : `$x^{2}+${a}^{2}>${b}^{2}$ より $x^{2}>${b * b - a * a}$。あてはまるのは ${sL}`;
      const c2 = don ? `$${a}^{2}+${b}^{2}<x^{2}$ より $x^{2}>${a * a + b * b}$。あてはまるのは ${sH}` : `$${a}^{2}+${b}^{2}>x^{2}$ より $x^{2}<${a * a + b * b}$。あてはまるのは ${sH}`;
      return { q: `${rule}3 辺の長さが ${a} cm，${b} cm，$x$ cm の三角形が${nm}三角形になるような整数 $x$ を，すべて求めなさい。`,
        a: `$x=${lst(ans)}$`,
        e: `【考え方】最も長い辺で場合分けして，その 2 乗と，ほかの 2 辺の 2 乗の和をくらべる。まず三角形ができる条件を確かめる。\n三角形ができるのは，最も長い辺が，ほかの 2 辺の和より小さいときだから $${b - a}<x<${a + b}$\n(i) $${b - a}<x\\leqq ${b}$ のとき，最も長い辺は ${b} cm：${c1}\n(ii) $${b}<x<${a + b}$ のとき，最も長い辺は $x$ cm：${c2}\n(i)，(ii) より $x=${lst(ans)}$` };
    } });

  /* ---- 方眼の上の直角三角形（3 点の判定・直角三角形になる点の個数） ---- */
  T({ id: 'sanhei_x_exg_grid', kind: 'block', unit: 'sanhei', sub: 'nyushi', level: 4, name: '方眼の上の直角三角形（3 辺の判定・直角三角形になる点の個数）',
    kw: '入試 三平方の定理 逆 方眼 格子点 線分の長さ 直角三角形 個数 場合分け',
    gen(r) {
      const W = 6, H = 5, inG = (p) => p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H;
      const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2, dot = (v, p, q) => (p[0] - v[0]) * (q[0] - v[0]) + (p[1] - v[1]) * (q[1] - v[1]);
      const cross = (A, B, P) => (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]);
      const want = r.pick(['A', 'B', 'C', 'C']);
      const o = tryUntil(() => {
        const A = [r.int(0, W), r.int(0, H)], B = [A[0] + r.nz(-4, 4), A[1] + r.nz(-3, 3)], C = [r.int(0, W), r.int(0, H)];
        return { A, B, C };
      }, (z) => {
        const { A, B, C } = z;
        if (!inG(B) || d2(A, B) > 20 || isSq(d2(A, B)) || cross(A, B, C) === 0) return false;
        const rt = dot(A, B, C) === 0 ? 'A' : dot(B, A, C) === 0 ? 'B' : dot(C, A, B) === 0 ? 'C' : '';
        if (rt !== want) return false;
        const obl = [[A, B], [B, C], [C, A]].filter(([p, q]) => p[0] !== q[0] && p[1] !== q[1]).length;
        if (obl < 3 || Math.abs(cross(A, B, C)) < 6) return false;
        let k1 = 0, k2 = 0, k3 = 0;
        for (let x = 0; x <= W; x++) for (let y = 0; y <= H; y++) {
          const P = [x, y]; if (cross(A, B, P) === 0) continue;
          if (dot(A, B, P) === 0) k1++; if (dot(B, A, P) === 0) k2++; if (dot(P, A, B) === 0) k3++;
        }
        z.k = [k1, k2, k3];
        return k1 + k2 + k3 >= 4 && k1 + k2 + k3 <= 10 && k3 >= 1 && k1 + k2 >= 1;
      }, 8000);
      const { A, B, C, k } = o, N = k[0] + k[1] + k[2];
      /* 別の方法（長さの 2 乗の関係）で数え直す */
      const ps = [];
      for (let x = 0; x <= W; x++) for (let y = 0; y <= H; y++) {
        const P = [x, y], a2 = d2(P, A), b2 = d2(P, B), c2 = d2(A, B);
        if (a2 === 0 || b2 === 0) continue;
        if (a2 + c2 === b2 || b2 + c2 === a2 || a2 + b2 === c2) ps.push(P);
      }
      chkEq(ps.length, N, '点の個数');
      if (!ps.some((p) => p[0] === C[0] && p[1] === C[1])) throw new Error('検算NG C');
      const M = { A, B, C }, sd = (s) => { const p = M[s[0]], q = M[s[1]], dx = Math.abs(p[0] - q[0]), dy = Math.abs(p[1] - q[1]); return `$${s}^{2}=${dx}^{2}+${dy}^{2}=${dx * dx + dy * dy}$`; };
      const s2 = { AB: d2(A, B), BC: d2(B, C), CA: d2(C, A) };
      const rv = want, legs = rv === 'A' ? ['AB', 'CA'] : rv === 'B' ? ['AB', 'BC'] : ['BC', 'CA'], hyp = ['AB', 'BC', 'CA'].find((s) => !legs.includes(s));
      chkEq(s2[legs[0]] + s2[legs[1]], s2[hyp], '直角');
      const iso = s2[legs[0]] === s2[legs[1]], typ = `$\\angle ${rv}=90°$ の直角${iso ? '二等辺' : ''}三角形`;
      const objs = [DK.poly([A, B, C], [], 'soft', { w: 1.7 })];
      ['A', 'B', 'C'].forEach((n) => { const p = cPtG(M[n], n, ['A', 'B', 'C'].filter((m) => m !== n).map((m) => M[m])); p.dot = true; objs.push(p); });
      ps.filter((p) => !(p[0] === C[0] && p[1] === C[1])).forEach((p) => objs.push(DK.ans(DK.circ(p, 0.13, { fill: 'dark', w: 1 }))));
      const dx = Math.abs(A[0] - B[0]), dy = Math.abs(A[1] - B[1]);
      const lst = [[], [], []];
      for (let x = 0; x <= W; x++) for (let y = 0; y <= H; y++) {
        const P = [x, y]; if (cross(A, B, P) === 0) continue;
        if (dot(A, B, P) === 0) lst[0].push(P); if (dot(B, A, P) === 0) lst[1].push(P); if (dot(P, A, B) === 0) lst[2].push(P);
      }
      const ptl = (L) => L.map((p) => `$(${p[0]},\\ ${p[1]})$`).join('，');
      chkEq(lst[0].length + lst[1].length + lst[2].length, N, '一覧の個数');
      return {
        instr: '右の図は，1 目もりが 1 cm の方眼で，3 点 A，B，C は方眼の線の交点にあります。',
        fig: DK.fig(W, H, 30, objs, { grid: true }),
        items: [
          { q: '線分 AB の長さを求めなさい。', a: `$${S(dx * dx + dy * dy)}$ cm`, e: `【考え方】AB を斜辺とし，ほかの 2 辺が方眼の線に平行な直角三角形をつくって，三平方の定理を使う。\nAB は，横 ${dx} cm，たて ${dy} cm の直角三角形の斜辺だから\n$AB^{2}=${dx}^{2}+${dy}^{2}=${dx * dx + dy * dy}$\n$AB>0$ だから $AB=${S(dx * dx + dy * dy)}$（cm）`, sp: 14, pts: 4, lv: 2 },
          { q: '△ABC はどんな三角形ですか。3 辺の長さの 2 乗を調べて答えなさい。', a: typ, e: `【考え方】3 辺の長さの 2 乗を求め，最も長い辺で三平方の定理の逆を使う。\n${['AB', 'BC', 'CA'].map(sd).join('\n')}\n最も長い辺は ${hyp} で，$${s2[legs[0]]}+${s2[legs[1]]}=${s2[hyp]}$ だから $${legs[0]}^{2}+${legs[1]}^{2}=${hyp}^{2}$\n三平方の定理の逆より，${typ}${iso ? `（${legs[0]}＝${legs[1]}）` : ''}`, sp: 22, pts: 5, lv: 3, aw: 75 },
          { q: '方眼の線の交点（図の範囲で，周上もふくむ）に点 P をとります。△ABP が直角三角形になるような点 P は，点 C もふくめて何個ありますか。', a: `${N} 個`, e: `【考え方】直角になる頂点が A，B，P のどれかで場合分けして，方眼の上の点を数える。\n$\\angle PAB=90°$ になる点（A を通り AB に垂直な直線上の交点）が ${k[0]} 個：${ptl(lst[0])}\n$\\angle PBA=90°$ になる点（B を通り AB に垂直な直線上の交点）が ${k[1]} 個：${ptl(lst[1])}\n$\\angle APB=90°$ になる点（$PA^{2}+PB^{2}=AB^{2}=${s2.AB}$ となる交点）が ${k[2]} 個：${ptl(lst[2])}\n点 C もこのどれかにふくまれる（解答の図の C と赤い点）\n合わせて $${k[0]}+${k[1]}+${k[2]}=${N}$（個）`, sp: 30, pts: 6, lv: 4 },
        ],
      };
    } });

  /* ---- 直角三角形をつぎつぎにつくる（OAₙ の長さ） ---- */
  T({ id: 'sanhei_x_exg_spiral', kind: 'block', unit: 'sanhei', sub: 'nyushi', level: 4, name: '直角三角形をつぎつぎにつないでできる線分の長さ（規則性）',
    kw: '入試 三平方の定理 直角三角形 つなぐ 規則性 平方根 整数 面積 共通の辺',
    gen(r) {
      const [m, l] = r.pick([[1, 1], [1, 1], [2, 1], [3, 1], [2, 2], [3, 3], [4, 2]]), L2 = l * l, M2 = m * m;
      const o2 = (n) => M2 + (n - 1) * L2;                         /* OAₙ² */
      /* 図：O(0,0)，A₁(m,0)，Aₙ₊₁＝Aₙ＋（OAₙ に垂直，左回り）l */
      const K = 8, Ap = [null, [m, 0]];
      for (let n = 1; n <= K; n++) { const p = Ap[n], d = G2.len(p); Ap.push(G2.add(p, [(-p[1] * l) / d, (p[0] * l) / d])); }
      for (let n = 1; n <= K + 1; n++) ck(G2.len(Ap[n]) ** 2, o2(n), 'OA' + n);
      const tot = G2.deg([0, 0], Ap[K + 1]);
      const sc = 5 / Math.sqrt(o2(K + 1)), Q = Ap.map((p) => (p ? G2.mul(p, sc) : p)), O = [0, 0];
      const objs = [];
      for (let n = 1; n <= K; n++) objs.push(DK.seg(O, Q[n], { w: 1.1 }), DK.seg(Q[n], Q[n + 1], { w: 1.6 }), DK.ra(Q[n], O, Q[n + 1]));
      objs.push(DK.seg(O, Q[K + 1], { w: 1.1 }));
      for (let n = 1; n <= K + 1; n++) objs.push(DK.pt(Q[n], 'A' + subN(n), Math.round(G2.deg(O, Q[n])), { pd: 13 }));
      const gap = ((tot < 1 ? 360 : tot) + 360) / 2;
      objs.push(DK.pt(O, 'O', Math.round(gap), { pd: 12 }));
      /* (1) */
      const k1 = r.int(4, 9), v1 = o2(k1);
      /* (2) */
      const n2 = tryUntil(() => r.int(10, 70), (n) => o2(n) <= 300 && n !== k1), v2 = o2(n2);
      const polyN = polyTx([[L2, 'n']], M2 - L2);
      chkEq(F(v2 - M2 + L2, L2), n2, 'n');
      const why = `$OA_{1}^{2}=${M2}$\n直角三角形 $OA_{n}A_{n+1}$ で，$OA_{n+1}^{2}=OA_{n}^{2}+${l}^{2}$ だから，$OA_{n}^{2}$ は ${L2} ずつ増える\n$OA_{n}^{2}=${M2}+${L2 === 1 ? '' : L2}(n-1)${polyN === `${M2}+(n-1)` ? '' : `=${polyN}`}$`;
      let q3, a3, e3;
      if (r.chance(0.5)) {
        const N = tryUntil(() => r.int(20, 80), (x) => { const c = []; for (let n = 1; n <= x; n++) if (isSq(o2(n))) c.push(n); return c.length >= 3 && c.length <= 9; });
        const ns = [], vs = [];
        for (let n = 1; n <= N; n++) if (isSq(o2(n))) { ns.push(n); vs.push(o2(n)); }
        /* 別の数え方：平方数 j² で，j² ≡ m²（mod l²）かつ m² ≦ j² ≦ OA_N² のもの */
        let cnt = 0; for (let j = 1; j * j <= o2(N); j++) if (j * j >= M2 && (j * j - M2) % L2 === 0) cnt++;
        chkEq(cnt, ns.length, '整数の本数');
        const rng = L2 === 1 ? `$${M2}$ 以上 $${o2(N)}$ 以下のすべての整数` : `$${M2}$ 以上 $${o2(N)}$ 以下の${M2 % L2 === 0 ? ` ${L2} の倍数` : `，${L2} でわると ${M2 % L2} 余る整数`}`;
        q3 = `線分 $OA_{1}$，$OA_{2}$，$OA_{3}$，…，$OA_{${N}}$ のうち，長さが整数（cm）になるものは何本ありますか。`;
        a3 = `${ns.length} 本`;
        e3 = `【考え方】$OA_{n}^{2}$ が平方数（整数の 2 乗）になる $n$ をさがす。\n$OA_{n}^{2}=${polyN}$ は，$n=1$，2，…，${N} のとき，${rng}になる\nこのうち平方数は $${lst(vs)}$（$n=${lst(ns)}$）\nよって，長さが整数になるのは ${ns.length} 本`;
      } else {
        const cands = [];
        for (let S2 = 1; S2 <= 30; S2++) {
          const th = F(2 * S2, l).pow(2); if (!th.isInt) continue;
          let n0 = 1; while (F(o2(n0)).cmp(th) < 0) n0++;
          if (n0 >= 6 && n0 <= 70) cands.push([S2, th.n, n0]);
        }
        const [S2, th, n0] = r.pick(cands);
        ck(l * Math.sqrt(o2(n0)) / 2 >= S2 - 1e-9 ? 1 : 0, 1, '面積 n0'); ck(l * Math.sqrt(o2(n0 - 1)) / 2 < S2 ? 1 : 0, 1, '面積 n0−1');
        const nb = F(th - M2 + L2, L2);
        q3 = `$\\triangle OA_{n}A_{n+1}$ の面積がはじめて ${S2} cm² 以上になるのは，$n$ がいくつのときですか。`;
        a3 = `$n=${n0}$`;
        e3 = `【考え方】△$OA_{n}A_{n+1}$ の面積を $OA_{n}$ で表して，不等式をつくる。\n$\\angle OA_{n}A_{n+1}=90°$ だから，面積は $\\frac{1}{2}\\times OA_{n}\\times ${l}$\n${l === 2 ? `$OA_{n}\\geqq ${S2}$` : `$${F(l, 2).isInt ? l / 2 : `\\frac{${l}}{2}`}OA_{n}\\geqq ${S2}$ より $OA_{n}\\geqq ${tx(F(2 * S2, l))}$`}，$OA_{n}^{2}\\geqq ${th}$\n${polyN === 'n' ? `$n\\geqq ${th}$` : `$${polyN}\\geqq ${th}$ より $n\\geqq ${tx(nb)}$`}\n$n$ は整数だから，はじめて条件をみたすのは $n=${n0}$`;
      }
      return {
        instr: `右の図のように，$OA_{1}=${m}$ cm，$A_{1}A_{2}=${l}$ cm，$\\angle OA_{1}A_{2}=90°$ の直角三角形 $OA_{1}A_{2}$ をかき，続けて $A_{2}A_{3}=${l}$ cm，$\\angle OA_{2}A_{3}=90°$ の直角三角形 $OA_{2}A_{3}$ をかきます。このように，$A_{n}A_{n+1}=${l}$ cm，$\\angle OA_{n}A_{n+1}=90°$ の直角三角形 $OA_{n}A_{n+1}$ を，同じ向きにつぎつぎにかいていきます。`,
        fig: exFit(objs, [], 0.9, 210),
        items: [
          { q: `線分 $OA_{${k1}}$ の長さを求めなさい。`, a: `$${S(v1)}$ cm`, e: `【考え方】直角三角形 $OA_{n}A_{n+1}$ に三平方の定理を使って，$OA_{n}^{2}$ の規則を見つける。\n${why}\n$n=${k1}$ のとき $OA_{${k1}}^{2}=${v1}$\n$OA_{${k1}}>0$ だから $OA_{${k1}}=${SC(v1)}$（cm）`, sp: 18, pts: 4, lv: 2 },
          { q: `線分 $OA_{n}$ の長さが $${S(v2)}$ cm になるのは，$n$ がいくつのときですか。`, a: `$n=${n2}$`, e: `【考え方】$OA_{n}^{2}$ の式を使って，$OA_{n}^{2}=${Q2(v2)}$ となる $n$ を求める。\n$OA_{n}^{2}=${polyN}$ で，$OA_{n}=${S(v2)}$ のとき $OA_{n}^{2}=${Q2(v2)}=${v2}$\n${polyN === 'n' ? '' : `$${polyN}=${v2}$\n`}${L2 === 1 || M2 === L2 ? `$n=${n2}$` : `$${L2}n=${v2 - M2 + L2}$ より $n=${n2}$`}`, sp: 20, pts: 5, lv: 3 },
          { q: q3, a: a3, e: e3, sp: 28, pts: 6, lv: 4 },
        ],
      };
    } });
})();
