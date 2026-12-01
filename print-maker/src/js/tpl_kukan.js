/* ================================================================
   空間図形
   ================================================================ */
'use strict';
const KAKU = ['', '', '', '三', '四', '五', '六', '七', '八'];
const VOLQ = '次の問いに答えなさい。円周率は $\\pi$ とします。';

T({ id: 'kukan_name', unit: 'kukan', name: '立体の名前（図から）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 3, kw: '立体 名前 見取図',
  gen(r) {
    const k = r.pick([
      ['cylinder', '円柱', { r: 3, h: 5 }], ['cone', '円すい', { r: 3, h: 6 }], ['sphere', '球', {}],
      ['cuboid', '直方体（四角柱）', { a: 6, b: 4, c: 3 }], ['triprism', '三角柱', { a: 4, b: 3 }], ['pyramid', '四角すい', { a: 6, h: 6 }],
    ]);
    const D = { cylinder: '底面が合同な 2 つの円で，側面が曲面になっている。', cone: '底面が円で，頂点が 1 つあり，側面が曲面になっている。', sphere: 'どこから見ても円に見える。',
      cuboid: '底面が長方形で，側面もすべて長方形になっている。', triprism: '底面が三角形で，側面がすべて長方形になっている。', pyramid: '底面が四角形で，側面がすべて三角形になっている。' };
    return { q: '右の立体の名前を答えなさい。', a: k[1], e: `【考え方】底面の形と側面の形に注目する。\n${D[k[0]]}\nよって ${k[1]}`, fig: { t: k[0], p: k[2], sc: 0.8 } };
  } });

T({ id: 'kukan_name_prop', unit: 'kukan', name: '立体の名前（特徴から）', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 3, kw: '立体 底面 側面 角柱 角すい',
  gen(r) {
    const n = r.int(3, 8);
    return r.pick([
      { q: `底面が${KAKU[n]}角形で，側面がすべて長方形の立体の名前を答えなさい。`, a: `${KAKU[n]}角柱`, e: `【考え方】底面の形と側面の形から，柱体かすい体かを見分ける。\n側面がすべて長方形なのは角柱で，底面が${KAKU[n]}角形である。\nよって ${KAKU[n]}角柱` },
      { q: `底面が${KAKU[n]}角形で，側面がすべて三角形の立体の名前を答えなさい。`, a: `${KAKU[n]}角すい`, e: `【考え方】底面の形と側面の形から，柱体かすい体かを見分ける。\n側面がすべて三角形なのは角すいで，底面が${KAKU[n]}角形である。\nよって ${KAKU[n]}角すい` },
      { q: '2 つの底面が合同な円で，側面が曲面になっている立体の名前を答えなさい。', a: '円柱', e: '【考え方】底面の形と側面の形に注目する。\n底面が合同な 2 つの円で，側面が曲面の立体は円柱である。\nよって 円柱' },
      { q: '底面が円で，頂点が 1 つある立体の名前を答えなさい。', a: '円すい', e: '【考え方】底面の形と頂点の数に注目する。\n底面が 1 つの円で，頂点が 1 つある立体は円すいである。\nよって 円すい' },
      { q: 'どこから見ても円に見える立体の名前を答えなさい。', a: '球', e: '【考え方】どの向きから見ても円になる立体を考える。\n円柱や円すいは，見る向きによって長方形や三角形に見える。\nどこから見ても円に見えるのは球である。\nよって 球' },
    ]);
  } });

T({ id: 'kukan_count', unit: 'kukan', name: '角柱・角すいの面・辺・頂点の数', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 4, kw: '面 辺 頂点 角柱 角すい',
  gen(r) {
    const n = r.int(3, 8), t = r.int(1, 4);
    if (t === 1) return { q: `${KAKU[n]}角柱の，面の数，辺の数，頂点の数を，それぞれ答えなさい。`, a: `面：${n + 2}，辺：${3 * n}，頂点：${2 * n}` };
    if (t === 2) return { q: `${KAKU[n]}角すいの，面の数，辺の数，頂点の数を，それぞれ答えなさい。`, a: `面：${n + 1}，辺：${2 * n}，頂点：${n + 1}` };
    if (t === 3) return { q: `面の数が ${n + 2} である角柱は，何角柱ですか。`, a: `${KAKU[n]}角柱` };
    return { q: `頂点の数が ${n + 1} である角すいは，何角すいですか。`, a: `${KAKU[n]}角すい` };
  } });

T({ id: 'kukan_volume_prism', unit: 'kukan', name: '角柱の体積（図つき）', level: 1, instr: VOLQ, grid: 1, sp: 12, pts: 4, kw: '体積 直方体 三角柱',
  gen(r) {
    if (r.chance(0.5)) {
      const a = r.int(3, 9), b = r.int(3, 9), c = r.int(2, 8);
      return { q: '右の直方体の体積を求めなさい。', a: `$${a}\\times ${b}\\times ${c}=${a * b * c}$（cm³）`, fig: { t: 'cuboid', p: { a, b, c, la: a + 'cm', lb: b + 'cm', lc: c + 'cm' }, sc: 0.85 } };
    }
    const [a, b] = tryUntil(() => [r.int(3, 9), r.int(3, 9)], (p) => p[0] !== p[1]), h = r.int(3, 10);
    const V0 = F(a * b * h, 2);
    return { q: '右の三角柱の体積を求めなさい。底面は直角三角形です。', a: `$\\frac{1}{2}\\times ${a}\\times ${b}\\times ${h}=${tx(V0)}$（cm³）`, fig: { t: 'triprism', p: { a, b, la: a + 'cm', lb: b + 'cm', lh: h + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_surface_prism', unit: 'kukan', name: '角柱の体積と表面積', level: 2, instr: VOLQ, grid: 1, sp: 16, pts: 5, kw: '表面積 体積 直方体 三角柱',
  gen(r) {
    if (r.chance(0.5)) {
      const a = r.int(3, 9), b = r.int(3, 9), c = r.int(2, 8);
      return { q: '右の直方体の体積と表面積を求めなさい。', a: `体積：$${a * b * c}$ cm³，表面積：$2(${a}\\times ${b}+${b}\\times ${c}+${c}\\times ${a})=${2 * (a * b + b * c + c * a)}$ cm²`, fig: { t: 'cuboid', p: { a, b, c, la: a + 'cm', lb: b + 'cm', lc: c + 'cm' }, sc: 0.85 } };
    }
    const [a, b, c] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13]]), h = r.int(3, 9);
    return { q: `右の三角柱の体積と表面積を求めなさい。底面は直角三角形で，斜辺の長さは ${c} cm です。`, a: `体積：$\\frac{1}{2}\\times ${a}\\times ${b}\\times ${h}=${a * b * h / 2}$ cm³，表面積：$\\frac{1}{2}\\times ${a}\\times ${b}\\times 2+(${a}+${b}+${c})\\times ${h}=${a * b + (a + b + c) * h}$ cm²`,
      fig: { t: 'triprism', p: { a, b, la: a + 'cm', lb: b + 'cm', lh: h + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_cyl', unit: 'kukan', name: '円柱の体積', level: 1, instr: VOLQ, grid: 1, sp: 12, pts: 4, kw: '円柱 体積',
  gen(r) {
    const r0 = r.int(2, 9), h = r.int(2, 12);
    return { q: '右の円柱の体積を求めなさい。', a: `$\\pi\\times ${r0}^{2}\\times ${h}=${r0 * r0 * h}\\pi$（cm³）`, fig: { t: 'cylinder', p: { r: r0, h, rl: r0 + 'cm', hl: h + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_cyl_surf', unit: 'kukan', name: '円柱の体積と表面積', level: 2, instr: VOLQ, grid: 1, sp: 16, pts: 5, kw: '円柱 表面積 体積 展開図',
  gen(r) {
    const r0 = r.int(2, 8), h = r.int(3, 12);
    return { q: '右の円柱の体積と表面積を求めなさい。', a: `体積：$${r0 * r0 * h}\\pi$ cm³，表面積：$2\\pi\\times ${r0}^{2}+2\\pi\\times ${r0}\\times ${h}=${2 * r0 * r0 + 2 * r0 * h}\\pi$ cm²`, fig: { t: 'cylinder', p: { r: r0, h, rl: r0 + 'cm', hl: h + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_net', unit: 'kukan', name: '円柱の展開図', level: 2, instr: VOLQ, grid: 1, sp: 10, pts: 4, kw: '展開図 円柱 側面 長方形',
  gen(r) {
    const r0 = r.int(2, 9), h = r.int(3, 12);
    return { q: `底面の半径が ${r0} cm，高さが ${h} cm の円柱の展開図をかくとき，側面になる長方形の縦の長さと横の長さを求めなさい。`, a: `縦：${h} cm，横：$2\\pi\\times ${r0}=${2 * r0}\\pi$ cm` };
  } });

T({ id: 'kukan_cone_vol', unit: 'kukan', name: '円すいの体積', level: 2, instr: VOLQ, grid: 1, sp: 12, pts: 5, kw: '円すい 体積',
  gen(r) {
    const [r0, h] = tryUntil(() => [r.int(2, 9), r.int(3, 12)], (p) => (p[0] * p[0] * p[1]) % 3 === 0);
    return { q: '右の円すいの体積を求めなさい。', a: `$\\frac{1}{3}\\times \\pi\\times ${r0}^{2}\\times ${h}=${r0 * r0 * h / 3}\\pi$（cm³）`, fig: { t: 'cone', p: { r: r0, h, rl: r0 + 'cm', hl: h + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_cone_surf', unit: 'kukan', name: '円すいの側面積・表面積・中心角', level: 2, instr: VOLQ, grid: 1, sp: 18, pts: 6, kw: '円すい 側面積 表面積 展開図 中心角 母線',
  gen(r) {
    const [r0, l] = r.pick([[2, 6], [2, 8], [3, 9], [3, 12], [4, 12], [5, 10], [3, 6], [4, 8], [6, 9], [4, 6], [5, 20], [6, 12]]);
    const ang = F(360 * r0, l);
    return { q: `底面の半径が ${r0} cm，母線の長さが ${l} cm の円すいがあります。この円すいの側面積，表面積，および展開図の側面になるおうぎ形の中心角を求めなさい。`,
      a: `側面積：$\\pi\\times ${l}\\times ${r0}=${r0 * l}\\pi$ cm²，表面積：$${r0 * l}\\pi+\\pi\\times ${r0}^{2}=${r0 * l + r0 * r0}\\pi$ cm²，中心角：$360°\\times \\frac{${r0}}{${l}}=${tx(ang)}°$`,
      fig: { t: 'cone', p: { r: r0, h: Math.sqrt(l * l - r0 * r0), rl: r0 + 'cm', ll: l + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_pyramid', unit: 'kukan', name: '角すいの体積', level: 2, instr: VOLQ, grid: 1, sp: 12, pts: 5, kw: '角すい 体積 正四角すい',
  gen(r) {
    const [a, h] = tryUntil(() => [r.int(3, 10), r.int(3, 12)], (p) => (p[0] * p[0] * p[1]) % 3 === 0);
    return { q: '右の正四角すいの体積を求めなさい。底面は 1 辺の長さが等しい正方形です。', a: `$\\frac{1}{3}\\times ${a}\\times ${a}\\times ${h}=${a * a * h / 3}$（cm³）`, fig: { t: 'pyramid', p: { a, h, la: a + 'cm', lh: h + 'cm' }, sc: 0.85 } };
  } });

T({ id: 'kukan_sphere', unit: 'kukan', name: '球・半球の体積と表面積', level: 2, instr: VOLQ, grid: 1, sp: 14, pts: 5, kw: '球 半球 体積 表面積',
  gen(r) {
    const r0 = r.pick([2, 3, 4, 5, 6]);
    if (r.chance(0.6)) return { q: `半径が ${r0} cm の球の体積と表面積を求めなさい。`, a: `体積：$\\frac{4}{3}\\pi\\times ${r0}^{3}=${piTx(F(4 * r0 ** 3, 3))}$ cm³，表面積：$4\\pi\\times ${r0}^{2}=${4 * r0 * r0}\\pi$ cm²`, fig: { t: 'sphere', p: { rl: r0 + 'cm' }, sc: 0.8 } };
    return { q: `半径が ${r0} cm の半球の体積と表面積を求めなさい。（表面積は底面の円もふくめます。）`, a: `体積：$\\frac{4}{3}\\pi\\times ${r0}^{3}\\times \\frac{1}{2}=${piTx(F(2 * r0 ** 3, 3))}$ cm³，表面積：$4\\pi\\times ${r0}^{2}\\times \\frac{1}{2}+\\pi\\times ${r0}^{2}=${3 * r0 * r0}\\pi$ cm²` };
  } });

T({ id: 'kukan_rotate', unit: 'kukan', name: '回転体（三角形・長方形を回転）', level: 2, instr: VOLQ, grid: 1, sp: 16, pts: 6, kw: '回転体 円すい 円柱 体積 軸',
  gen(r) {
    if (r.chance(0.55)) {
      const [a, b] = tryUntil(() => [r.int(3, 12), r.int(2, 9)], (p) => (p[1] * p[1] * p[0]) % 3 === 0);
      return { q: `右の直角三角形 ABC を，辺 AB を軸として 1 回転させてできる立体の名前を答え，その体積を求めなさい。（AB $=${a}$ cm，BC $=${b}$ cm，∠B $=90°$）`, a: `円すい。$\\frac{1}{3}\\times \\pi\\times ${b}^{2}\\times ${a}=${b * b * a / 3}\\pi$（cm³）`, fig: { t: 'rotate', p: { kind: 'tri', a, b, hl: a + 'cm', wl: b + 'cm' }, sc: 0.9 } };
    }
    const a = r.int(3, 10), b = r.int(2, 8);
    return { q: `右の長方形 ABCD を，辺 AB を軸として 1 回転させてできる立体の名前を答え，その体積を求めなさい。（AB $=${a}$ cm，BC $=${b}$ cm）`, a: `円柱。$\\pi\\times ${b}^{2}\\times ${a}=${b * b * a}\\pi$（cm³）`, fig: { t: 'rotate', p: { kind: 'rect', a, b, hl: a + 'cm', wl: b + 'cm' }, sc: 0.9 } };
  } });

T({ id: 'kukan_rotate2', unit: 'kukan', name: '回転体（台形を回転・円すい台）', level: 3, instr: VOLQ, grid: 1, sp: 24, pts: 7, kw: '回転体 円すい台 台形 体積 入試',
  gen(r) {
    const R = r.pick([4, 6, 8]), rr = R / 2, h = r.pick([3, 4, 6]);
    const big = F(R * R * 2 * h, 3), small = F(rr * rr * h, 3), V0 = big.sub(small);
    const chk = F(h, 3).mul(R * R + R * rr + rr * rr);
    assertEq(V0, chk);
    /* 図：直線 BA と直線 CD の交点 P まで，辺の延長を破線でかく（PA の長さは問題で与える。相似を使わずに解けるように） */
    const k = 6 / Math.max(2 * h, R), B = [0, 0], A = [0, h * k], C = [R * k, 0], D = [rr * k, h * k], P = [0, 2 * h * k];
    /* 検算：P，D，C が一直線上（図が正しい） */
    if (Math.abs((D[0] - P[0]) * (C[1] - P[1]) - (D[1] - P[1]) * (C[0] - P[0])) > 1e-9) throw new Error('検算NG P');
    const objs = [DK.seg([0, -0.8], [0, P[1] + 0.9], { dash: true, w: 1.2 }), DK.txt([-0.55, P[1] + 0.75], '軸', { sz: 13 }),
      DK.poly([A, B, C, D], [], 'gray', { w: 1.8 }), DK.seg(D, P, { dash: true, w: 1.1 }), DK.ra(B, C, A), DK.ra(A, B, D),
      DK.pt(A, 'A', 'w'), DK.pt(B, 'B', 'sw'), DK.pt(C, 'C', 'se'), DK.pt(D, 'D', 'ne'), DK.pt(P, 'P', 'w'),
      DK.dim(A, B, `${h}cm`, 1.2), DK.dim(P, A, `${h}cm`, 1.2), DK.dim(B, C, `${R}cm`, 0.8), DK.dim(D, A, `${rr}cm`, 0.6)];
    return { q: `右の台形 ABCD（AD // BC，∠A $=$ ∠B $=90°$）を，直線 AB を軸として 1 回転させてできる立体の体積を求めなさい。AB $=${h}$ cm，AD $=${rr}$ cm，BC $=${R}$ cm で，直線 BA と直線 CD の交点を P とすると，PA $=${h}$ cm です。`,
      a: `底面の半径が BC＝${R} cm，高さが PB $=${h}+${h}=${2 * h}$（cm）の円すいから，底面の半径が AD＝${rr} cm，高さが PA＝${h} cm の円すいをのぞいた立体になる。$\\frac{1}{3}\\pi\\times ${R}^{2}\\times ${2 * h}-\\frac{1}{3}\\pi\\times ${rr}^{2}\\times ${h}=${piTx(V0)}$（cm³）`,
      fig: exFit(objs, [], 0.8, 210) };
  } });

/* ---- 直方体の辺・面の位置関係（座標で自動判定） ---- */
const V3 = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const EDGES = ['AB', 'BC', 'CD', 'AD', 'EF', 'FG', 'GH', 'EH', 'AE', 'BF', 'CG', 'DH'];
const FACES = [['ABCD', 2], ['EFGH', 2], ['ABFE', 1], ['DCGH', 1], ['ADHE', 0], ['BCGF', 0]];
const eAxis = (e) => { const p = V3[e[0]], q = V3[e[1]]; for (let i = 0; i < 3; i++) if (p[i] !== q[i]) return i; return -1; };
const fHas = (f, ch) => f.indexOf(ch) >= 0;
T({ id: 'kukan_position', unit: 'kukan', name: '直方体の辺・面の位置関係', level: 2, instr: '右の直方体について，次の問いに答えなさい。', grid: 1, sp: 6, pts: 4, kw: '平行 垂直 ねじれの位置 辺 面 直方体',
  gen(r) {
    const e = r.pick(EDGES), f = r.pick(FACES), t = r.int(1, 8);
    const ea = eAxis(e), en = (s) => s.map((x) => '辺' + x).join('，');
    const fn = (s) => s.map((x) => '面' + x).join('，');
    let q, a;
    if (t === 1) { q = `辺 ${e} に平行な辺をすべて答えなさい。`; a = en(EDGES.filter((x) => x !== e && eAxis(x) === ea)); }
    else if (t === 2) { q = `辺 ${e} とねじれの位置にある辺をすべて答えなさい。`; a = en(EDGES.filter((x) => eAxis(x) !== ea && !(fHas(x, e[0]) || fHas(x, e[1])))); }
    else if (t === 3) { q = `辺 ${e} と垂直に交わる辺をすべて答えなさい。`; a = en(EDGES.filter((x) => eAxis(x) !== ea && (fHas(x, e[0]) || fHas(x, e[1])))); }
    else if (t === 4) { q = `辺 ${e} に平行な面をすべて答えなさい。`; a = fn(FACES.filter((z) => z[1] !== ea && !(fHas(z[0], e[0]) && fHas(z[0], e[1]))).map((z) => z[0])); }
    else if (t === 5) { q = `辺 ${e} に垂直な面をすべて答えなさい。`; a = fn(FACES.filter((z) => z[1] === ea).map((z) => z[0])); }
    else if (t === 6) { q = `面 ${f[0]} に平行な面を答えなさい。`; a = fn(FACES.filter((z) => z[1] === f[1] && z[0] !== f[0]).map((z) => z[0])); }
    else if (t === 7) { q = `面 ${f[0]} に垂直な面をすべて答えなさい。`; a = fn(FACES.filter((z) => z[1] !== f[1]).map((z) => z[0])); }
    else { q = `面 ${f[0]} に平行な辺をすべて答えなさい。`; a = en(EDGES.filter((x) => eAxis(x) !== f[1] && !(fHas(f[0], x[0]) && fHas(f[0], x[1])))); }
    return { q, a, fig: { t: 'cuboid', p: { a: 6, b: 4, c: 3, vl: '1' }, sc: 0.85 } };
  } });

T({ id: 'kukan_hollow', unit: 'kukan', name: '円柱をくりぬいた立体の体積・表面積', level: 3, instr: VOLQ, grid: 1, sp: 24, pts: 7, kw: '円柱 くりぬく 筒 体積 表面積 入試',
  gen(r) {
    const R = r.pick([4, 5, 6, 8]), rr = r.pick([1, 2, 3]), h = r.pick([3, 5, 6, 10]);
    if (rr >= R) return this.gen(r);
    return { q: `底面の半径が ${R} cm，高さが ${h} cm の円柱から，底面の半径が ${rr} cm の円柱を，高さいっぱいにまっすぐくりぬいてできた立体（筒の形）があります。この立体の体積と表面積を求めなさい。（表面積は，内側の面もふくめます。）`,
      a: `体積：$\\pi\\times ${R}^{2}\\times ${h}-\\pi\\times ${rr}^{2}\\times ${h}=${(R * R - rr * rr) * h}\\pi$ cm³，表面積：$2\\pi(${R}^{2}-${rr}^{2})+2\\pi\\times ${R}\\times ${h}+2\\pi\\times ${rr}\\times ${h}=${2 * (R * R - rr * rr) + 2 * R * h + 2 * rr * h}\\pi$ cm²` };
  } });

