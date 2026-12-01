/* ================================================================
   平面図形
   ================================================================ */
'use strict';
const piTx = (f) => { f = F(f); return f.eq(1) ? '\\pi' : tx(f) + '\\pi'; };
const SUB = ['', '₁', '₂', '₃'];

T({ id: 'heimen_circle', unit: 'heimen', name: '円の周の長さと面積', level: 1, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 12, pts: 4, kw: '円周 面積 半径 直径',
  gen(r) {
    const useD = r.chance(0.4), v = useD ? r.int(2, 9) * 2 : r.int(2, 12), R = useD ? v / 2 : v;
    return { q: `${useD ? '直径' : '半径'}が ${v} cm の円の周の長さと面積を求めなさい。`, a: `周の長さ：$${2 * R}\\pi$ cm，面積：$${R * R}\\pi$ cm²`,
      e: `【考え方】円周は $2\\pi r$，面積は $\\pi r^{2}$（$r$ は半径）で求める。${useD ? `\n半径は直径の半分だから ${v}÷2=${R}（cm）` : ''}\n周の長さ：$2\\pi\\times ${R}=${2 * R}\\pi$（cm）\n面積：$\\pi\\times ${R}^{2}=${R * R}\\pi$（cm²）`,
      fig: { t: 'circle', p: { rl: v + 'cm', dm: useD ? '1' : '' }, sc: 0.8 } };
  } });

const sectorCands = (intOnly) => {
  const o = [];
  for (let r0 = 2; r0 <= 12; r0++) for (const d of [45, 60, 90, 120, 135, 150, 180, 240, 270, 300]) {
    const arc = F(r0 * d, 180), area = F(r0 * r0 * d, 360);
    if (intOnly ? (arc.isInt && area.isInt) : (!(arc.isInt && area.isInt) && arc.d <= 4 && area.d <= 4)) o.push([r0, d, arc, area]);
  }
  return o;
};
const SEC1 = sectorCands(true), SEC2 = sectorCands(false);
T({ id: 'heimen_sector', unit: 'heimen', name: 'おうぎ形の弧の長さと面積（基本）', level: 1, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 14, pts: 5, kw: 'おうぎ形 弧 面積 中心角',
  gen(r) {
    const [r0, d, arc, area] = r.pick(SEC1);
    return { q: `半径が ${r0} cm，中心角が ${d}° のおうぎ形の，弧の長さと面積を求めなさい。`, a: `弧の長さ：$${piTx(arc)}$ cm，面積：$${piTx(area)}$ cm²`,
      e: `【考え方】中心角 ${d}° のおうぎ形は，同じ半径の円の $\\frac{${d}}{360}$ にあたる。弧の長さも面積も，円の値に $\\frac{${d}}{360}$ をかける。\n弧の長さ：$2\\pi\\times ${r0}\\times \\frac{${d}}{360}=${piTx(arc)}$（cm）\n面積：$\\pi\\times ${r0}^{2}\\times \\frac{${d}}{360}=${piTx(area)}$（cm²）`,
      fig: { t: 'sector', p: { deg: d, rl: r0 + 'cm', dl: d + '°' }, sc: 0.85 } };
  } });
T({ id: 'heimen_sector2', unit: 'heimen', name: 'おうぎ形の弧の長さと面積（分数になる）', level: 2, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 14, pts: 5, kw: 'おうぎ形 弧 面積 中心角',
  gen(r) {
    const [r0, d, arc, area] = r.pick(SEC2);
    return { q: `半径が ${r0} cm，中心角が ${d}° のおうぎ形の，弧の長さと面積を求めなさい。`, a: `弧の長さ：$${piTx(arc)}$ cm，面積：$${piTx(area)}$ cm²`,
      e: `【考え方】中心角 ${d}° のおうぎ形は，同じ半径の円の $\\frac{${d}}{360}$ にあたる。弧の長さも面積も，円の値に $\\frac{${d}}{360}$ をかける。\n弧の長さ：$2\\pi\\times ${r0}\\times \\frac{${d}}{360}=${piTx(arc)}$（cm）\n面積：$\\pi\\times ${r0}^{2}\\times \\frac{${d}}{360}=${piTx(area)}$（cm²）\n【注意】分数は約分して答える。`,
      fig: { t: 'sector', p: { deg: d, rl: r0 + 'cm', dl: d + '°' }, sc: 0.85 } };
  } });

T({ id: 'heimen_sector_inv', unit: 'heimen', name: 'おうぎ形の中心角・半径を求める', level: 2, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 14, pts: 5, kw: 'おうぎ形 中心角 半径 逆算',
  gen(r) {
    const [r0, d, arc, area] = r.pick(SEC1.filter((z) => z[0] >= 3));
    const t = r.int(1, 3);
    if (t === 1) return { q: `半径が ${r0} cm，弧の長さが $${piTx(arc)}$ cm のおうぎ形の中心角を求めなさい。`, a: `${d}°`,
      e: `【考え方】弧の長さの式 $2\\pi r\\times \\frac{x}{360}$ に，わかっている値を入れて，中心角 $x°$ を求める。\n中心角を $x°$ とすると $2\\pi\\times ${r0}\\times \\frac{x}{360}=${piTx(arc)}$\n両辺を $\\pi$ でわって $\\frac{${r0}x}{180}=${tx(arc)}$\n$x=${tx(arc)}\\times 180\\div ${r0}=${d}$\nよって ${d}°` };
    if (t === 2) return { q: `半径が ${r0} cm，面積が $${piTx(area)}$ cm² のおうぎ形の中心角を求めなさい。`, a: `${d}°`,
      e: `【考え方】面積の式 $\\pi r^{2}\\times \\frac{x}{360}$ に，わかっている値を入れて，中心角 $x°$ を求める。\n中心角を $x°$ とすると $\\pi\\times ${r0}^{2}\\times \\frac{x}{360}=${piTx(area)}$\n両辺を $\\pi$ でわって $\\frac{${r0 * r0}x}{360}=${tx(area)}$\n$x=${tx(area)}\\times 360\\div ${r0 * r0}=${d}$\nよって ${d}°` };
    return { q: `中心角が ${d}°，弧の長さが $${piTx(arc)}$ cm のおうぎ形の半径を求めなさい。`, a: `${r0} cm`,
      e: `【考え方】弧の長さの式 $2\\pi r\\times \\frac{${d}}{360}$ に，わかっている値を入れて，半径 $r$ を求める。\n半径を $r$ cm とすると $2\\pi r\\times \\frac{${d}}{360}=${piTx(arc)}$\n両辺を $\\pi$ でわって $\\frac{${d}r}{180}=${tx(arc)}$\n$r=${tx(arc)}\\times 180\\div ${d}=${r0}$\nよって ${r0} cm` };
  } });

T({ id: 'heimen_sector_formula', unit: 'heimen', name: 'おうぎ形の面積（弧の長さを利用）', level: 3, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 16, pts: 6, kw: 'おうぎ形 面積 弧の長さ 公式 入試',
  gen(r) {
    const r0 = r.int(4, 12), l = r.int(2, 2 * r0 - 1);
    const S = F(r0 * l, 2);
    if (r.chance(0.6)) return { q: `半径が ${r0} cm，弧の長さが $${l}\\pi$ cm のおうぎ形の面積を求めなさい。`, a: `$${piTx(S)}$ cm²`,
      e: `【考え方】おうぎ形の面積は，弧の長さ $\\ell$ と半径 $r$ を使って $S=\\frac{1}{2}\\ell r$ と表せる。\n$S=\\frac{1}{2}\\times ${l}\\pi\\times ${r0}$\n$=${piTx(S)}$（cm²）` };
    return { q: `面積が $${piTx(S)}$ cm²，半径が ${r0} cm のおうぎ形の弧の長さを求めなさい。`, a: `$${piTx(l)}$ cm`,
      e: `【考え方】おうぎ形の面積は，弧の長さ $\\ell$ と半径 $r$ を使って $S=\\frac{1}{2}\\ell r$ と表せる。\n$\\frac{1}{2}\\times \\ell\\times ${r0}=${piTx(S)}$\n両辺に 2 をかけ，${r0} でわって $\\ell=${piTx(S)}\\times 2\\div ${r0}$\nよって $${piTx(l)}$ cm` };
  } });

T({ id: 'heimen_composite', kind: 'block', unit: 'heimen', name: '色のついた部分の面積・周（円と正方形）', level: 3, kw: '面積 周 おうぎ形 正方形 半円 入試 葉形',
  gen(r) {
    const kind = r.pick(['leaf', 'quarter', 'semis']);
    if (kind === 'leaf') {
      const a = r.pick([4, 6, 8, 10, 12]);
      return { instr: `右の図は，1 辺の長さが ${a} cm の正方形 ABCD で，点 A，点 C をそれぞれ中心として，半径 ${a} cm のおうぎ形をかいたものです。色をつけた部分について，次の問いに答えなさい。円周率は $\\pi$ とします。`,
        fig: { t: 'composite', p: { kind: 'leaf', label: a + 'cm' }, sc: 0.95 },
        items: [{ q: '面積を求めなさい。', a: `$${a * a / 2}\\pi-${a * a}$ cm²`, sp: 20, pts: 6,
          e: `【考え方】2 つのおうぎ形の面積の和は，正方形と色をつけた部分を合わせた面積になる。だから（おうぎ形）×2−（正方形）で求める。\nおうぎ形 1 つ：$\\pi\\times ${a}^{2}\\times \\frac{1}{4}=${a * a / 4}\\pi$\n$${a * a / 4}\\pi\\times 2-${a}^{2}=${a * a / 2}\\pi-${a * a}$（cm²）` },
          { q: 'まわりの長さを求めなさい。', a: `$${a}\\pi$ cm`, sp: 16, pts: 5,
            e: `【考え方】色をつけた部分のまわりは，半径 ${a} cm，中心角 $90°$ の弧 2 本分。\n$2\\pi\\times ${a}\\times \\frac{1}{4}\\times 2$\n$=${a}\\pi$（cm）` }] };
    }
    if (kind === 'quarter') {
      const a = r.pick([4, 6, 8, 10, 12]);
      return { instr: `右の図は，1 辺の長さが ${a} cm の正方形 ABCD の内側に，点 A を中心とする半径 ${a} cm のおうぎ形をかいたものです。色をつけた部分について，次の問いに答えなさい。円周率は $\\pi$ とします。`,
        fig: { t: 'composite', p: { kind: 'quarter', label: a + 'cm' }, sc: 0.95 },
        items: [{ q: '面積を求めなさい。', a: `$${a * a}-${a * a / 4}\\pi$ cm²`, sp: 18, pts: 6,
          e: `【考え方】色をつけた部分は，正方形からおうぎ形をのぞいた部分だから，（正方形）−（おうぎ形）で求める。\n正方形：$${a}^{2}=${a * a}$\nおうぎ形：$\\pi\\times ${a}^{2}\\times \\frac{1}{4}=${a * a / 4}\\pi$\n$${a * a}-${a * a / 4}\\pi$（cm²）` },
          { q: 'まわりの長さを求めなさい。', a: `$${2 * a}+${a / 2}\\pi$ cm`, sp: 16, pts: 5,
            e: `【考え方】色をつけた部分のまわりは，正方形の 2 辺（BC，CD）と，おうぎ形の弧 BD。\n2 辺：$${a}+${a}=${2 * a}$\n弧 BD：$2\\pi\\times ${a}\\times \\frac{1}{4}=${a / 2}\\pi$\n$${2 * a}+${a / 2}\\pi$（cm）` }] };
    }
    const d = r.pick([8, 12, 16, 20]);
    return { instr: `右の図は，AB を直径とする半円の内側に，AB の中点 M を使って，AM，MB をそれぞれ直径とする 2 つの半円をかいたものです。AB $=${d}$ cm のとき，色をつけた部分について，次の問いに答えなさい。円周率は $\\pi$ とします。`,
      fig: { t: 'composite', p: { kind: 'semis', label: d + 'cm' }, sc: 0.95 },
      items: [{ q: '面積を求めなさい。', a: `$${d * d / 16}\\pi$ cm²`, sp: 20, pts: 6,
        e: `【考え方】色をつけた部分は，大きい半円から小さい半円 2 つをのぞいた部分だから，（大きい半円）−（小さい半円 2 つ）で求める。\n大きい半円（半径 ${d / 2} cm）：$\\frac{1}{2}\\pi\\times ${d / 2}^{2}=${d * d / 8}\\pi$\n小さい半円 2 つ（半径 ${d / 4} cm）：$2\\times \\frac{1}{2}\\pi\\times ${d / 4}^{2}=${d * d / 16}\\pi$\n$${d * d / 8}\\pi-${d * d / 16}\\pi=${d * d / 16}\\pi$（cm²）` },
        { q: 'まわりの長さを求めなさい。', a: `$${d}\\pi$ cm`, sp: 16, pts: 5,
          e: `【考え方】色をつけた部分のまわりは，大きい半円の弧と，小さい半円 2 つの弧をあわせたもの。\n大きい半円の弧：$\\frac{1}{2}\\times 2\\pi\\times ${d / 2}=${d / 2}\\pi$\n小さい半円の弧 2 つ：$2\\times(\\frac{1}{2}\\times 2\\pi\\times ${d / 4})=${d / 2}\\pi$\n$${d / 2}\\pi+${d / 2}\\pi=${d}\\pi$（cm）` }] };
  } });

T({ id: 'heimen_move', kind: 'block', unit: 'heimen', name: '図形の移動（平行・対称・回転）', level: 2, kw: '平行移動 対称移動 回転移動 座標',
  gen(r) {
    const tri = tryUntil(() => [[r.int(1, 4), r.int(1, 4)], [r.int(1, 4), r.int(1, 4)], [r.int(1, 4), r.int(1, 4)]],
      (t) => { const c = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]); return c !== 0 && Math.abs(c) >= 3; });
    const [p, q] = tryUntil(() => [r.pick([-5, -4, -3, -2, 1, 2]), r.pick([-5, -4, -3, -2, 1, 2])], (v) => tri.every((t) => Math.abs(t[0] + v[0]) <= 6 && Math.abs(t[1] + v[1]) <= 6));
    const ax = r.pick(['x', 'y']);
    const rot = r.pick([180, 90]);
    const P1 = tri.map((t) => [t[0] + p, t[1] + q]);
    const P2 = tri.map((t) => (ax === 'x' ? [t[0], -t[1]] : [-t[0], t[1]]));
    const P3 = tri.map((t) => (rot === 180 ? [-t[0], -t[1]] : [-t[1], t[0]]));
    const nmz = ['A', 'B', 'C'];
    const ptxt = (P, k) => nmz.map((n, i) => `${n}${SUB[k]}$(${P[i][0]},${P[i][1]})$`).join('，');
    const dir = `${p > 0 ? '右へ ' + p : '左へ ' + -p}，${q > 0 ? '上へ ' + q : '下へ ' + -q}`;
    const fromTo = (P, k) => nmz.map((n, i) => `${n}$(${tri[i][0]},${tri[i][1]})$ → ${n}${SUB[k]}$(${P[i][0]},${P[i][1]})$`).join('\n');
    return {
      instr: '右の図の △ABC について，次の移動をしたときにできる三角形の頂点の座標を，それぞれ答えなさい。ただし，1 目もりを 1 とします。',
      fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 22, polys: [{ p: tri, n: nmz }],
        apolys: [{ p: P1, n: nmz.map((n) => n + SUB[1]), c: '①' }, { p: P2, n: nmz.map((n) => n + SUB[2]), c: '②' }, { p: P3, n: nmz.map((n) => n + SUB[3]), c: '③' }] } },
      items: [
        { q: `${dir} だけ平行移動した △A₁B₁C₁ の頂点 A₁，B₁，C₁`, a: ptxt(P1, 1), sp: 8, pts: 4,
          e: `【考え方】平行移動では，すべての頂点が同じ向きに同じ長さだけ動く。\n${dir} だけ動くから，$x$ 座標に $${p}$，$y$ 座標に $${q}$ をたす。\n${fromTo(P1, 1)}` },
        { q: `${ax} 軸について対称移動した △A₂B₂C₂ の頂点 A₂，B₂，C₂`, a: ptxt(P2, 2), sp: 8, pts: 4,
          e: `【考え方】${ax} 軸について対称移動すると，${ax === 'x' ? '$x$ 座標はそのままで，$y$ 座標の符号が変わる。$(x,\\ y)\\to(x,\\ -y)$' : '$y$ 座標はそのままで，$x$ 座標の符号が変わる。$(x,\\ y)\\to(-x,\\ y)$'}\n${fromTo(P2, 2)}` },
        { q: `原点 O を中心として ${rot === 180 ? '180°' : '反時計回りに 90°'} 回転移動した △A₃B₃C₃ の頂点 A₃，B₃，C₃`, a: ptxt(P3, 3), sp: 8, pts: 4,
          e: `【考え方】${rot === 180 ? '原点を中心に $180°$ 回転すると，$x$ 座標，$y$ 座標の符号がどちらも変わる。$(x,\\ y)\\to(-x,\\ -y)$' : '原点を中心に反時計回りに $90°$ 回転すると，$(x,\\ y)\\to(-y,\\ x)$ に移る。'}\n${fromTo(P3, 3)}` },
      ],
    };
  } });

T({ id: 'heimen_construct', unit: 'heimen', name: '作図（垂直二等分線・角の二等分線・垂線）', level: 2, instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', grid: 1, sp: 0, pts: 6, kw: '作図 垂直二等分線 角の二等分線 垂線 コンパス 定規',
  gen(r) {
    const kind = r.pick(['perpbis', 'angbis', 'perpfrom', 'perpat']);
    const tilt = r.int(-16, 16);
    const T2 = {
      perpbis: ['線分 AB の垂直二等分線を，定規とコンパスを使って作図しなさい。', '①A，B を中心に，等しい半径（AB の半分より長く）の円をかき，2 つの交点 P，Q をとる。②直線 PQ をひく。',
        '【考え方】垂直二等分線は，線分の両端から等しい距離にある点を通る直線。\nA，B を中心に等しい半径の円をかくと，2 つの交点 P，Q は，どちらも A，B から等しい距離にある。\nよって，P，Q を通る直線 PQ が，線分 AB の垂直二等分線になる。'],
      angbis: ['∠XOY の二等分線を，定規とコンパスを使って作図しなさい。', '①O を中心とする円をかき，半直線 OX，OY との交点 P，Q をとる。②P，Q を中心に等しい半径の円をかき，その交点 R をとる。③半直線 OR をひく。',
        '【考え方】角の二等分線は，角の 2 辺から等しい距離にある点を通る。\nO を中心とする円で OP＝OQ とし，P，Q から等しい半径の円をかいた交点 R で PR＝QR となる。\n△OPR と △OQR は 3 辺が等しく合同だから，∠POR＝∠QOR。よって，半直線 OR が ∠XOY の二等分線になる。'],
      perpfrom: ['直線 $\\ell$ 上にない点 P から，直線 $\\ell$ への垂線を，定規とコンパスを使って作図しなさい。', '①P を中心とする円をかき，$\\ell$ との交点 C，D をとる。②C，D を中心に等しい半径の円をかき，その交点 Q をとる。③直線 PQ をひく。',
        '【考え方】垂線は，線分 CD の垂直二等分線として作図する。\nP を中心とする円で PC＝PD となる C，D を $\\ell$ 上にとる。C，D から等しい半径の円をかいた交点 Q も QC＝QD となる。\nP，Q はどちらも CD の垂直二等分線上にあるから，直線 PQ は P を通り $\\ell$ に垂直な直線になる。'],
      perpat: ['直線 $\\ell$ 上の点 P を通る，$\\ell$ の垂線を，定規とコンパスを使って作図しなさい。', '①P を中心とする円をかき，$\\ell$ との交点 C，D をとる。②C，D を中心に等しい半径の円をかき，その交点 Q1，Q2 をとる。③直線 Q1Q2 をひく。',
        '【考え方】P を中心とする円で PC＝PD となる C，D を $\\ell$ 上にとり，P を線分 CD の中点にする。\nC，D から等しい半径の円をかいた交点 Q1，Q2 は，CD の垂直二等分線上にある。\nCD の垂直二等分線は中点 P を通り $\\ell$ に垂直だから，直線 Q1Q2 が求める垂線になる。'],
    }[kind];
    return { q: T2[0], a: `（図の赤い線）${T2[1]}`, e: T2[2], fig: { t: 'construct', p: { kind, tilt } } };
  } });

T({ id: 'heimen_term', unit: 'heimen', name: '円の用語（弦・弧・接線 ほか）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 3, rep: 2, kw: '円 弦 弧 接線 接点 中心角 おうぎ形 用語',
  gen(r) {
    const L = [
      ['円周上の 2 点を結ぶ線分を何といいますか。', '弦'],
      ['円周上の 2 点をはさむ，円周の一部を何といいますか。', '弧'],
      ['円の 2 つの半径と，その間の弧で囲まれた図形を何といいますか。', 'おうぎ形'],
      ['おうぎ形で，2 つの半径がつくる角を何といいますか。', '中心角'],
      ['円と 1 点だけで交わる直線を何といいますか。', '接線'],
      ['円と接線が接する点を何といいますか。', '接点'],
      ['円の接線は，接点を通る半径と何度で交わりますか。', '$90°$（垂直に交わる）'],
      ['円の中心を通る弦は，その円の何にあたりますか。', '直径'],
    ];
    const EL = {
      '弦': '円周上の 2 点を結ぶ線分を「弦」という。円周の一部は「弧」で，ちがうものである。\nよって 弦',
      '弧': '円周上の 2 点で円周は 2 つに分かれる。その一方の，円周の一部を「弧」という。2 点を結ぶ線分は「弦」である。\nよって 弧',
      'おうぎ形': '2 つの半径と，その間の弧で囲まれた図形を「おうぎ形」という。\nよって おうぎ形',
      '中心角': 'おうぎ形の 2 つの半径がつくる角を「中心角」という。\nよって 中心角',
      '接線': '円と 1 点だけで交わる（接する）直線を「接線」という。\nよって 接線',
      '接点': '円と接線がふれ合う点を「接点」という。\nよって 接点',
      '$90°$（垂直に交わる）': '円の接線は，接点を通る半径に垂直である。垂直とは，$90°$ で交わるということ。\nよって $90°$',
      '直径': '円の中心を通る弦は，円周上の 2 点を結ぶ線分のうちで最も長く，「直径」という。\nよって 直径',
    };
    const [q, a] = r.pick(L);
    return { q, a, e: `【考え方】用語の意味を思い出す。\n${EL[a]}` };
  } });

T({ id: 'heimen_symbol', unit: 'heimen', name: '記号で表す（∥・⊥・弧）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 3, kw: '平行 垂直 記号 弧',
  gen(r) {
    const [a, b] = r.pick([['A', 'B'], ['P', 'Q'], ['C', 'D']]);
    return r.pick([
      { q: '直線 $\\ell$ と直線 $m$ が平行であることを，記号を使って表しなさい。', a: '$\\ell \\parallel m$', e: '【考え方】平行は記号 ∥ で表す。\n2 直線の名前を ∥ の両側に書く。\nよって $\\ell \\parallel m$' },
      { q: '直線 $\\ell$ と直線 $m$ が垂直であることを，記号を使って表しなさい。', a: '$\\ell \\perp m$', e: '【考え方】垂直は記号 ⊥ で表す。\n2 直線の名前を ⊥ の両側に書く。\nよって $\\ell \\perp m$' },
      { q: `線分 AB と線分 CD が垂直であることを，記号を使って表しなさい。`, a: '$AB\\perp CD$', e: '【考え方】垂直は記号 ⊥ で表す。\n線分の名前を ⊥ の両側に書く。\nよって $AB\\perp CD$' },
      { q: `線分 PQ と線分 RS が平行であることを，記号を使って表しなさい。`, a: '$PQ\\parallel RS$', e: '【考え方】平行は記号 ∥ で表す。\n線分の名前を ∥ の両側に書く。\nよって $PQ\\parallel RS$' },
      { q: `円周上の 2 点 ${a}，${b} を両端とする弧を，記号を使って表しなさい。`, a: `$\\arc{${a}${b}}$`, e: `【考え方】弧は，両端の 2 点の文字の上に ⌒ をのせて表す。\nよって $\\arc{${a}${b}}$（「弧 ${a}${b}」と読む）` },
    ]);
  } });

