/* ================================================================
   中2　三角形と四角形（二等辺三角形・平行四辺形・証明）
   ================================================================ */
'use strict';
const cTick = (a, b, n) => DK.seg(a, b, { w: 1.6, mk: 't' + (n || 1) });
const cNames = (M, list, pos) => list.map((n) => DK.pt(M[n], n, (pos && pos[n]) || 'auto'));

/* ---- 二等辺三角形の角 ---- */
T({ id: 'shoumei_iso_angle', unit: 'shoumei', name: '二等辺三角形の角', level: 1, instr: '次の問いに答えなさい。', grid: 2, sp: 12, pts: 3, rep: 2, kw: '二等辺三角形 底角 頂角 角度',
  gen(r) {
    const a = 2 * r.int(12, 55), bb = (180 - a) / 2, [A, B, C] = cTriByAngles([0, 0], [5, 0], bb, bb), apex = r.chance(0.5);
    const objs = [cTick(A, B, 1), cTick(A, C, 1), DK.seg(B, C, { w: 1.6 }), DK.pt(A, 'A', 'n'), DK.pt(B, 'B', 'sw'), DK.pt(C, 'C', 'se')];
    if (apex) { objs.push(cAng(A, B, C, `${a}°`, 0.8), cAng(B, A, C, 'x', 0.8)); return { q: '右の図の △ABC で，AB＝AC のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${bb}°$`, e: `【考え方】二等辺三角形の底角は等しい。三角形の内角の和が 180° であることを使う。\n$\\angle B=\\angle C=\\angle x$ だから，$\\angle x\\times 2=180°-${a}°=${180 - a}°$\n$\\angle x=${180 - a}°\\div 2=${bb}°$`, fig: exFit(objs, [], 0.9, 190) }; }
    objs.push(cAng(C, A, B, `${bb}°`, 0.8), cAng(A, B, C, 'x', 0.8));
    return { q: '右の図の △ABC で，AB＝AC のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${a}°$`, e: `【考え方】二等辺三角形の底角は等しい。三角形の内角の和が 180° であることを使う。\n底角は等しいから $\\angle B=\\angle C=${bb}°$\n$\\angle x=180°-(${bb}°+${bb}°)=180°-${2 * bb}°=${a}°$`, fig: exFit(objs, [], 0.9, 190) };
  } });

/* ---- 平行四辺形の性質 ---- */
T({ id: 'shoumei_para_prop', unit: 'shoumei', name: '平行四辺形の辺・角・対角線', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '平行四辺形 性質 対辺 対角 対角線 中点',
  gen(r) {
    const ab = r.int(4, 7), bc = r.int(6, 10), b = r.int(55, 80), sk = G2.dir(b), B = [0, 0], C = [bc, 0], A = G2.mul(sk, ab), D = G2.add(A, [bc, 0]), M = { A, B, C, D };
    const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), ...cNames(M, ['A', 'B', 'C', 'D'], { A: 'nw', B: 'sw', C: 'se', D: 'ne' }),
      DK.dim(B, C, `${bc} cm`, 0.8), DK.dim(A, B, `${ab} cm`, 0.8), cAng(B, A, C, `${b}°`, 0.8)];
    return { q: `右の平行四辺形 ABCD で，次の辺の長さや角の大きさを求めなさい。\n(ア) 辺 AD　(イ) 辺 CD　(ウ) $\\angle ADC$　(エ) $\\angle BAD$`,
      a: `(ア) ${bc} cm　(イ) ${ab} cm　(ウ) ${b}°　(エ) ${180 - b}°`,
      e: `【考え方】平行四辺形の 2 組の対辺はそれぞれ等しく，2 組の対角もそれぞれ等しい。\n(ア) AD＝BC だから ${bc} cm\n(イ) CD＝AB だから ${ab} cm\n(ウ) $\\angle ADC$ は $\\angle ABC$ の対角だから ${b}°\n(エ) $\\angle BAD$ と $\\angle ABC$ は，AD∥BC より同側内角で，和が 180° になる。\n$180°-${b}°=${180 - b}°$`, fig: exFit(objs, [], 1.1, 240) };
  } });

/* ---- 平行四辺形になるための条件 ---- */
const C2_PCOND = [
  ['AB∥DC，AD∥BC', true, '2 組の対辺がそれぞれ平行だから，平行四辺形'], ['AB＝DC，AD＝BC', true, '2 組の対辺がそれぞれ等しいから，平行四辺形'], ['∠A＝∠C，∠B＝∠D', true, '2 組の対角がそれぞれ等しいから，平行四辺形'], ['AB∥DC，AB＝DC', true, '1 組の対辺が平行でその長さが等しいから，平行四辺形'], ['AO＝CO，BO＝DO（O は対角線の交点）', true, '対角線がそれぞれの中点で交わるから，平行四辺形'],
  ['AB∥DC，AD＝BC', false, '1 組の対辺が平行で，もう 1 組の対辺が等しいだけ。等脚台形になることがある'], ['AB＝AD，CB＝CD', false, 'たこ形（となり合う 2 辺が等しい）になることがある'], ['∠A＝∠B，∠C＝∠D', false, '等脚台形になることがある'], ['AC＝BD', false, '対角線の長さが等しい等脚台形になることがある'], ['AB∥DC，∠A＝∠B', false, '等脚台形になることがある'],
];
T({ id: 'shoumei_para_cond', unit: 'shoumei', name: '平行四辺形になるための条件', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '平行四辺形 条件 必ず 選ぶ 対辺 対角 対角線',
  gen(r) {
    const L = ['ア', 'イ', 'ウ', 'エ', 'オ'], pick = tryUntil(() => r.sample(C2_PCOND, 5), (s) => s.filter((z) => z[1]).length >= 2 && s.some((z) => !z[1]));
    return { q: `四角形 ABCD が，必ず平行四辺形になるものを，次のア〜オからすべて選びなさい。\n${pick.map((z, i) => `${L[i]}　${z[0]}`).join('\n')}`,
      a: `${pick.map((z, i) => (z[1] ? L[i] : null)).filter(Boolean).join('，')}`,
      e: `【考え方】平行四辺形になるための条件のどれかにあてはまるか，ア〜オを 1 つずつ調べる。\n${pick.map((z, i) => `${L[i]}　${z[2]}${z[1] ? '（○）' : '（×）'}`).join('\n')}\nよって ${pick.map((z, i) => (z[1] ? L[i] : null)).filter(Boolean).join('，')}` };
  } });

/* ---- 二等辺三角形がつながった図の角 ---- */
T({ id: 'shoumei_iso_multi', unit: 'shoumei', name: '二等辺三角形が 2 つある図の角', level: 2, instr: '次の問いに答えなさい。', grid: 2, sp: 16, pts: 5, kw: '二等辺三角形 底角 角度 組み合わせ 外角',
  gen(r) {
    const a = 2 * r.int(9, 20), bb = (180 - a) / 2, [A, B, C] = cTriByAngles([0, 0], [4, 0], bb, bb);
    /* AC 上の点 D で BD＝BC：D は C を B のまわりに回した点のうち AC 上のもの */
    const D = G2.rot(C, B, 180 - 2 * bb), M = { A, B, C, D };
    const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), cTick(A, B, 1), cTick(A, C, 1), DK.seg(B, D, { w: 1.4, mk: 't2' }), cTick(B, C, 2), ...cNames(M, ['A', 'B', 'C', 'D'], { A: 'n', B: 'sw', C: 'se', D: 'e' }),
      cAng(A, B, C, `${a}°`, 0.8), cAng(B, A, D, 'x', 1.1)];
    return { q: '右の図で，AB＝AC，BD＝BC のとき，$\\angle x$ の大きさを求めなさい。', a: `$\\angle x=${bb - (180 - 2 * bb)}°$`, e: `【考え方】二等辺三角形の底角は等しいことを 2 回使い，$\\angle ABC$ から $\\angle DBC$ をひく。\n△ABC は AB＝AC だから $\\angle ABC=\\angle C=(180°-${a}°)\\div 2=${bb}°$\n△BCD は BD＝BC だから $\\angle BDC=\\angle C=${bb}°$\n$\\angle DBC=180°-${bb}°\\times 2=${180 - 2 * bb}°$\n$\\angle x=\\angle ABC-\\angle DBC=${bb}°-${180 - 2 * bb}°=${bb - (180 - 2 * bb)}°$`, fig: exFit(objs, [], 1, 200) };
  } });

/* ---- 平行四辺形と角の二等分線 ---- */
T({ id: 'shoumei_para_angle', unit: 'shoumei', name: '平行四辺形と角の二等分線', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '平行四辺形 角の二等分線 二等辺三角形 錯角 長さ 角度',
  gen(r) {
    const o = tryUntil(() => ({ b: 2 * r.int(28, 40), ab: r.int(4, 6), bc: r.int(8, 11) }), (z) => z.bc > z.ab + 1);
    const { b, ab, bc } = o, B = [0, 0], C = [bc, 0], A = G2.mul(G2.dir(b), ab), D = G2.add(A, [bc, 0]), E = [ab, 0], M = { A, B, C, D, E };
    const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.seg(A, E, { w: 1.4 }), ...cNames(M, ['A', 'B', 'C', 'D', 'E'], { A: 'nw', B: 'sw', C: 'se', D: 'ne', E: 's' }),
      cAng(B, A, C, `${b}°`, 0.8), cAng(A, B, E, '●', 0.9), cAng(A, E, D, '●', 0.9), cAng(E, A, B, 'x', 0.7), DK.dim(A, B, `${ab} cm`, 0.8), DK.dim([0, -0.1], [bc, -0.1], `${bc} cm`, 1.3)];
    return { q: `右の平行四辺形 ABCD で，$\\angle A$ の二等分線と辺 BC の交点を E とします。(1) $\\angle x$（$\\angle AEB$）の大きさ　(2) 線分 EC の長さ を求めなさい。`,
      a: `(1) ${(180 - b) / 2}°　(2) ${bc - ab} cm`,
      e: `【考え方】AD∥BC の錯角と角の二等分線から，△ABE が二等辺三角形になることを使う。\n(1) $\\angle ABC=${b}°$ だから，平行四辺形の隣り合う角の和より $\\angle BAD=180°-${b}°=${180 - b}°$\nAE は $\\angle A$ の二等分線だから $\\angle DAE=\\angle BAE=${180 - b}°\\div 2=${(180 - b) / 2}°$\nAD∥BC より，錯角は等しいから $\\angle x=\\angle DAE=${(180 - b) / 2}°$\n(2) $\\angle BAE=\\angle BEA=${(180 - b) / 2}°$ だから，△ABE は BA＝BE の二等辺三角形。BE＝AB＝${ab} cm\nBC＝AD＝${bc} cm だから EC＝BC－BE＝$${bc}-${ab}=${bc - ab}$（cm）`, fig: exFit(objs, [], 1.1, 240) };
  } });

/* ---- 特別な平行四辺形 ---- */
const C2_SPECIAL = [['$AC=BD$', '長方形', '対角線の長さが等しい平行四辺形は，長方形になる。'], ['$AC\\perp BD$', 'ひし形', '対角線が垂直に交わる平行四辺形は，ひし形になる。'], ['$\\angle A=90°$', '長方形', '1 つの角が直角な平行四辺形は，4 つの角がすべて直角になるから，長方形になる。'], ['$AB=BC$', 'ひし形', 'となり合う 2 辺が等しい平行四辺形は，4 つの辺がすべて等しくなるから，ひし形になる。'], ['$AC=BD$，$AC\\perp BD$', '正方形', '対角線の長さが等しいから長方形，対角線が垂直だからひし形。両方の性質をもつから，正方形になる。'], ['$\\angle A=90°$，$AB=BC$', '正方形', '角が直角だから長方形，となり合う辺が等しいからひし形。両方の性質をもつから，正方形になる。']];
T({ id: 'shoumei_special', unit: 'shoumei', name: '特別な平行四辺形（長方形・ひし形・正方形）', level: 2, instr: '平行四辺形 ABCD に，次の条件を加えると，どんな四角形になりますか。', grid: 2, sp: 8, pts: 3, rep: 2, kw: '長方形 ひし形 正方形 平行四辺形 対角線 条件',
  gen(r) { const [c, s, w] = r.pick(C2_SPECIAL); return { q: c, a: s, e: `【考え方】平行四辺形に条件を加えると，長方形・ひし形・正方形のどれになるかを考える。\n${w}\nよって ${s}` }; } });

/* ---- 直角三角形の合同 ---- */
T({ id: 'shoumei_right_congr', unit: 'shoumei', name: '直角三角形の合同条件', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '直角三角形 合同条件 斜辺 鋭角 他の1辺 角の二等分線 垂線',
  gen(r) {
    if (r.chance(0.5)) {
      const t = r.int(20, 32), O = [0, 0], X = G2.pr(O, 7, -t), Y = G2.pr(O, 7, t), P = [r.int(40, 55) / 10, 0], A = G2.foot(P, O, X), B = G2.foot(P, O, Y), M = { O, P, A, B };
      const objs = [DK.seg(O, X, { w: 1.6 }), DK.seg(O, Y, { w: 1.6 }), DK.seg(O, P, { w: 1.3 }), DK.seg(P, A, { w: 1.3 }), DK.seg(P, B, { w: 1.3 }), DK.ra(A, O, P), DK.ra(B, O, P), cAng(O, P, X, '●', 1.3), cAng(O, P, Y, '●', 1.3), ...cNames(M, ['O', 'P', 'A', 'B'], { O: 'w', P: 'e', A: 's', B: 'n' })];
      return { q: '右の図のように，$\\angle XOY$ の二等分線上の点 P から，辺 OX，OY に垂線 PA，PB をひきました。合同な三角形の組を記号 ≡ を使って表し，そのときに使った合同条件を答えなさい。',
        a: '△POA ≡ △POB。合同条件：直角三角形の斜辺と 1 つの鋭角がそれぞれ等しい',
        e: '【考え方】2 つの直角三角形 POA，POB で，等しい辺と角を見つける。\n垂線だから $\\angle PAO=\\angle PBO=90°$\n斜辺 PO は共通\nOP は $\\angle XOY$ の二等分線だから $\\angle POA=\\angle POB$\n直角三角形で，斜辺と 1 つの鋭角がそれぞれ等しいから △POA ≡ △POB', fig: exFit(objs, [], 1, 230) };
    }
    const h = r.int(35, 50) / 10, w = r.int(18, 30) / 10, A = [0, h], B = [-w, 0], C = [w, 0], D = [0, 0], M = { A, B, C, D };
    const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), cTick(A, B, 1), cTick(A, C, 1), DK.seg(A, D, { w: 1.3 }), DK.ra(D, A, C), ...cNames(M, ['A', 'B', 'C', 'D'], { A: 'n', B: 'sw', C: 'se', D: 's' })];
    return { q: '右の図の △ABC は AB＝AC の二等辺三角形で，AD⊥BC です。合同な三角形の組を記号 ≡ を使って表し，そのときに使った合同条件を答えなさい。',
      a: '△ABD ≡ △ACD。合同条件：直角三角形の斜辺と他の 1 辺がそれぞれ等しい',
      e: '【考え方】2 つの直角三角形 ABD，ACD で，等しい辺を見つける。\nAD⊥BC だから $\\angle ADB=\\angle ADC=90°$\n斜辺 AB＝AC（仮定）\nAD は共通\n直角三角形で，斜辺と他の 1 辺がそれぞれ等しいから △ABD ≡ △ACD', fig: exFit(objs, [], 1, 200) };
  } });

/* ---- 平行線と面積 ---- */
T({ id: 'shoumei_area_equal', unit: 'shoumei', name: '平行線と面積（面積が等しい三角形）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 4, kw: '平行線 面積 等しい 三角形 台形 対角線 等積変形',
  gen(r) {
    const H = r.int(26, 34) / 10, ad = r.int(25, 40) / 10, bc = r.int(55, 75) / 10, sx = r.int(5, 20) / 10, B = [0, 0], C = [bc, 0], A = [sx, H], D = [sx + ad, H], O = G2.inter(A, C, B, D), M = { A, B, C, D, O };
    const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.seg(A, D, { w: 1.6, mk: 'p1' }), DK.seg(B, C, { w: 1.6, mk: 'p1' }), DK.seg(A, C, { w: 1.2 }), DK.seg(B, D, { w: 1.2 }), ...cNames(M, ['A', 'B', 'C', 'D', 'O'], { A: 'nw', B: 'sw', C: 'se', D: 'ne', O: 's' })];
    const kind = r.int(1, 3);
    const q = kind === 1 ? '△ABC と面積が等しい三角形' : kind === 2 ? '△ABD と面積が等しい三角形' : '△ABO と面積が等しい三角形';
    const a = kind === 1 ? '△DBC' : kind === 2 ? '△ACD' : '△DCO';
    const e = kind === 1 ? '【考え方】平行線の間にあって，底辺が共通な三角形は面積が等しい（等積変形）。\n△ABC と △DBC は底辺 BC が共通\nAD∥BC だから，A，D から BC までの高さは等しい\nよって △ABC＝△DBC'
      : kind === 2 ? '【考え方】平行線の間にあって，底辺が共通な三角形は面積が等しい（等積変形）。\n△ABD と △ACD は底辺 AD が共通\nAD∥BC だから，B，C から AD までの高さは等しい\nよって △ABD＝△ACD'
        : '【考え方】まず △ABC＝△DBC を示し，両方から共通な △OBC をひく。\n△ABC と △DBC は底辺 BC が共通で，AD∥BC だから高さが等しく，△ABC＝△DBC\n△ABC＝△ABO＋△OBC，△DBC＝△DCO＋△OBC\n共通な △OBC をひくと △ABO＝△DCO';
    return { q: `右の図の四角形 ABCD は AD∥BC の台形で，対角線の交点を O とします。${q}を答えなさい。`, a, e, fig: exFit(objs, [], 1, 230) };
  } });

/* ---- 証明（穴うめ）：二等辺三角形 ---- */
T({ id: 'shoumei_proof_iso', kind: 'block', unit: 'shoumei', name: '二等辺三角形の証明（穴うめ）', level: 3, kw: '証明 二等辺三角形 合同 穴うめ 底角 共通',
  gen(r) {
    const h = r.int(40, 55) / 10, w = r.int(20, 28) / 10, A = [0, h], B = [-w, 0], C = [w, 0], t = r.int(35, 60) / 100, D = G2.lerp(A, B, t), E = G2.lerp(A, C, t), M = { A, B, C, D, E };
    const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.seg(B, E, { w: 1.3 }), DK.seg(C, D, { w: 1.3 }), DK.seg(A, D, { w: 0.01, mk: 't1' }), DK.seg(A, E, { w: 0.01, mk: 't1' }), ...cNames(M, ['A', 'B', 'C', 'D', 'E'], { A: 'n', B: 'sw', C: 'se', D: 'w', E: 'e' })];
    const proof = '（証明）△ABE と △ACD において，\n仮定から，AB＝（ア）　…①\nAE＝AD　…②\n（イ）は共通　…③\n①，②，③より，（ウ）がそれぞれ等しいから，△ABE ≡ △ACD\n合同な図形の対応する辺は等しいから，BE＝（エ）';
    return {
      instr: `右の図のように，AB＝AC の二等辺三角形 ABC の辺 AB，AC 上に，AD＝AE となる点 D，E をとります。このとき，BE＝CD であることを，次のように証明しました。\n${proof}`,
      fig: exFit(objs, [], 1, 200),
      items: [{ q: 'ア〜エにあてはまるものを答えなさい。', a: 'ア AC，イ ∠A，ウ 2 組の辺とその間の角，エ CD', e: '【考え方】BE，CD を辺にもつ △ABE と △ACD の合同を示す。\nAB＝AC（二等辺三角形の 2 辺）だから，（ア）は AC\nAE＝AD は仮定，∠A は 2 つの三角形に共通（イ）\n等しい 2 辺とその間の角だから，合同条件は 2 組の辺とその間の角（ウ）\n合同な図形の対応する辺は等しいから，BE に対応する辺は CD（エ）', sp: 12, pts: 8 }],
    };
  } });

/* ---- 証明（穴うめ）：平行四辺形 ---- */
T({ id: 'shoumei_proof_para', kind: 'block', unit: 'shoumei', name: '平行四辺形の証明（穴うめ）', level: 3, kw: '証明 平行四辺形 合同 錯角 穴うめ 対角線',
  gen(r) {
    const ab = r.int(40, 55) / 10, bc = r.int(65, 85) / 10, b = r.int(58, 75), B = [0, 0], C = [bc, 0], A = G2.mul(G2.dir(b), ab), D = G2.add(A, [bc, 0]), t = r.int(18, 32) / 100;
    const E = G2.lerp(B, D, t), Fp = G2.lerp(D, B, t), M = { A, B, C, D, E, F: Fp };
    const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.seg(B, D, { w: 1.3 }), DK.seg(A, E, { w: 1.3 }), DK.seg(C, Fp, { w: 1.3 }), DK.seg(B, E, { w: 0.01, mk: 't1' }), DK.seg(D, Fp, { w: 0.01, mk: 't1' }), ...cNames(M, ['A', 'B', 'C', 'D', 'E', 'F'], { A: 'nw', B: 'sw', C: 'se', D: 'ne', E: 's', F: 'n' })];
    const proof = '（証明）△ABE と △CDF において，\n平行四辺形の対辺は等しいから，AB＝（ア）　…①\n仮定から，BE＝DF　…②\nAB∥DC より，（イ）は等しいから，∠ABE＝∠（ウ）　…③\n①，②，③より，2 組の辺とその間の角がそれぞれ等しいから，△ABE ≡ △CDF\nよって，AE＝（エ）';
    return {
      instr: `右の平行四辺形 ABCD の対角線 BD 上に，BE＝DF となる点 E，F をとります。このとき，AE＝CF であることを，次のように証明しました。\n${proof}`,
      fig: exFit(objs, [], 1, 240),
      items: [{ q: 'ア〜エにあてはまるものを答えなさい。', a: 'ア CD，イ 錯角，ウ CDF，エ CF', e: '【考え方】AE，CF を辺にもつ △ABE と △CDF の合同を示す。\n平行四辺形の対辺は等しいから AB＝CD（ア）\nBE＝DF は仮定\nAB∥DC より，錯角は等しい（イ）から $\\angle ABE=\\angle CDF$（ウ）\n2 組の辺とその間の角がそれぞれ等しいから合同。対応する辺 AE＝CF（エ）', sp: 12, pts: 8 }],
    };
  } });

/* ---- 証明：2 つの正三角形 ---- */
T({ id: 'shoumei_equilateral', kind: 'block', unit: 'shoumei', name: '2 つの正三角形と合同（AD＝BE）', level: 3, kw: '証明 正三角形 合同 2組の辺とその間の角 60度 角度',
  gen(r) {
    const s1 = r.int(35, 50) / 10, s2 = r.int(22, 34) / 10, B = [0, 0], C = [s1, 0], Dp = [s1 + s2, 0], A = G2.pr(B, s1, 60), E = G2.pr(C, s2, 60), Fp = G2.inter(A, Dp, B, E), M = { A, B, C, D: Dp, E, F: Fp };
    const objs = [DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.poly([E, C, Dp], [], 'none', { w: 1.6 }), DK.seg(A, Dp, { w: 1.3 }), DK.seg(B, E, { w: 1.3 }), ...cNames(M, ['A', 'B', 'C', 'D', 'E', 'F'], { A: 'n', B: 'sw', C: 's', D: 'se', E: 'ne', F: 'n' })];
    return {
      instr: '右の図のように，線分 BD 上の点 C をとり，BC，CD をそれぞれ 1 辺とする正三角形 ABC，ECD を同じ側につくります。AD と BE の交点を F とします。',
      fig: exFit(objs, [], 1, 250),
      items: [
        { q: '△ACD ≡ △BCE を証明しなさい。', a: '△ACD と △BCE において，正三角形の辺だから AC＝BC …①，CD＝CE …②。∠ACD＝60°＋∠ACE，∠BCE＝60°＋∠ACE より ∠ACD＝∠BCE …③。①，②，③より，2 組の辺とその間の角がそれぞれ等しいから，△ACD ≡ △BCE', e: '【考え方】△ACD と △BCE を合同な三角形として示す。\nAC＝BC（正三角形 ABC の辺），CD＝CE（正三角形 ECD の辺）\n$\\angle ACD=\\angle BCE$ は，どちらも 60° に $\\angle ACE$ をたした角だから\n2 組の辺とその間の角がそれぞれ等しいことから合同がいえる。', sp: 26, pts: 8 },
        { q: '$\\angle AFB$ の大きさを求めなさい。', a: '$\\angle AFB=60°$', e: '【考え方】合同な三角形の対応する角が等しいことを使い，△ABF の内角の和から求める。\n△ACD ≡ △BCE より $\\angle CAD=\\angle CBE$\n$\\angle BAF=60°+\\angle CAD$，$\\angle ABF=60°-\\angle CBE$ だから\n$\\angle BAF+\\angle ABF=120°+(\\angle CAD-\\angle CBE)=120°$\n△ABF の内角の和より $\\angle AFB=180°-120°=60°$', sp: 16, pts: 6 },
      ],
    };
  } });

/* ---- 逆 ---- */
const C2_CONV = [
  ['$x=3$ ならば $x^{2}=9$', '$x^{2}=9$ ならば $x=3$', '正しくない（反例：$x=-3$）'],
  ['△ABC ≡ △DEF ならば AB＝DE', 'AB＝DE ならば △ABC ≡ △DEF', '正しくない（反例：AB＝DE でも，ほかの辺の長さがちがう三角形）'],
  ['$a$，$b$ が偶数ならば $a+b$ は偶数', '$a+b$ が偶数ならば $a$，$b$ は偶数', '正しくない（反例：$a=1$，$b=3$）'],
  ['2 直線が平行ならば，錯角は等しい', '錯角が等しいならば，2 直線は平行', '正しい'],
  ['△ABC で AB＝AC ならば ∠B＝∠C', '△ABC で ∠B＝∠C ならば AB＝AC', '正しい'],
  ['四角形 ABCD が正方形ならば，4 つの辺が等しい', '四角形 ABCD の 4 つの辺が等しいならば，正方形である', '正しくない（反例：ひし形）'],
  ['$x>2$ ならば $x>1$', '$x>1$ ならば $x>2$', '正しくない（反例：$x=1.5$）'],
];
T({ id: 'shoumei_converse', unit: 'shoumei', name: 'ことがらの逆と反例', level: 3, instr: '次のことがらの逆を答えなさい。また，逆が正しいかどうかを答え，正しくない場合は反例を 1 つ示しなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '逆 反例 仮定 結論 正しい 正しくない',
  gen(r) { const [p, c, t] = r.pick(C2_CONV); const ok = t === '正しい'; return { q: p, a: `逆：${c}。${t}`, e: `【考え方】「逆」は，もとのことがらの仮定と結論を入れかえたもの。\n仮定と結論を入れかえると\n逆：${c}\n${ok ? 'この逆は，いつでも成り立つから正しい。' : `仮定にあてはまるのに結論が成り立たない例（反例）が 1 つでもあれば，正しくない。\n${t}`}` }; } });

/* ---- 入試：長方形を対角線で折る ---- */
T({ id: 'shoumei_ex_fold', kind: 'block', unit: 'shoumei', name: '長方形を対角線で折り返した図形の証明', level: 4, kw: '入試 折り返し 長方形 対角線 二等辺三角形 合同 直角三角形 証明',
  gen(r) {
    const th = r.int(20, 34), W = 7, Hh = W * exSD(th) / exCD(th), B = [0, 0], C = [W, 0], D = [W, Hh], A = [0, Hh], C1 = G2.refl(C, B, D), P = G2.inter(A, D, B, C1), M = { A, B, C, D, P, 'C′': C1 };
    const objs = [DK.poly([A, B, D], [], 'soft', { w: 1.6 }), DK.poly([B, C1, D], [], 'gray', { w: 1.6 }), DK.seg(B, C, { dash: true, w: 1 }), DK.seg(C, D, { dash: true, w: 1 }), DK.ra(A, B, D), DK.ra(C1, B, D),
      ...cNames(M, ['A', 'B', 'D', 'P'], { A: 'nw', B: 'sw', D: 'ne', P: 'n' }), DK.pt(C, 'C', 'se'), DK.pt(C1, 'C′', 'n'), cAng(B, D, C, `${th}°`, 1.4)];
    return {
      instr: `右の図は，長方形 ABCD を対角線 BD を折り目として折り返し，点 C が移った点を C′，BC′ と AD の交点を P としたものです。$\\angle DBC=${th}°$ とします。`,
      fig: exFit(objs, [], 1, 270),
      items: [
        { q: '△PBD が二等辺三角形であることを証明しなさい。', a: '折り返した角は等しいから，∠PBD＝∠DBC。AD∥BC より，錯角は等しいから，∠PDB＝∠DBC。よって ∠PBD＝∠PDB となり，2 つの角が等しいから，△PBD は二等辺三角形である。', e: '【考え方】△PBD の 2 つの角 ∠PBD，∠PDB が等しいことを示す。\n折り返したから $\\angle PBD=\\angle DBC$\nAD∥BC で，錯角は等しいから $\\angle PDB=\\angle DBC$\nよって $\\angle PBD=\\angle PDB$ となり，2 つの角が等しいから，△PBD は二等辺三角形である。', sp: 22, pts: 7 },
        { q: '$\\angle ABP$ の大きさを求めなさい。', a: `$\\angle ABP=${90 - 2 * th}°$`, e: `【考え方】$\\angle ABC=90°$ から，折り返した角 $\\angle PBD$ と $\\angle DBC$ をひく。\n折り返したから $\\angle PBD=\\angle DBC=${th}°$\n$\\angle ABP=\\angle ABC-\\angle PBD-\\angle DBC$\n$=90°-${th}°-${th}°=${90 - 2 * th}°$`, sp: 12, pts: 4 },
        { q: '△ABP ≡ △C′DP であることを証明するとき，使う合同条件を答えなさい。', a: '直角三角形の斜辺と 1 つの鋭角がそれぞれ等しい（PB＝PD，∠APB＝∠C′PD（対頂角））', e: '【考え方】2 つの直角三角形 ABP，C′DP で，等しい斜辺と鋭角を探す。\n$\\angle A=\\angle C′=90°$ （長方形の角と，折り返した角）\n△PBD は二等辺三角形（∠PBD＝∠PDB）だから PB＝PD で，これが 2 つの三角形の斜辺\n$\\angle APB=\\angle C′PD$（対頂角）\nよって，直角三角形の斜辺と 1 つの鋭角がそれぞれ等しいという合同条件が使える。', sp: 12, pts: 4 },
      ],
    };
  } });

/* ---- 入試：平行四辺形の中の三角形の面積 ---- */
T({ id: 'shoumei_ex_para_area', kind: 'block', unit: 'shoumei', name: '平行四辺形の中の三角形の面積', level: 4, kw: '入試 平行四辺形 面積 等積変形 中点 底辺 高さ 比',
  gen(r) {
    /* 面積 S を 24 の倍数にして，答えがすべて整数になるようにする */
    const { bc, hgt } = tryUntil(() => ({ bc: r.pick([6, 8, 12]), hgt: r.pick([4, 6, 8]) }), (z) => (z.bc * z.hgt) % 24 === 0), S = bc * hgt, sk = r.int(2, 4) * 0.5, B = [0, 0], C = [bc, 0], A = [sk, hgt], D = [sk + bc, hgt], P = [sk + r.int(2, bc - 2), hgt], E = G2.mid(C, D), k = r.pick([2, 3]), Fp = [bc / k, 0], M = { A, B, C, D, P, E, F: Fp };
    const sc = 5 / Math.max(bc, hgt), Ms = {}; Object.keys(M).forEach((n) => { Ms[n] = G2.mul(M[n], sc); });
    const objs = [DK.poly([Ms.A, Ms.B, Ms.C, Ms.D], [], 'none', { w: 1.6 }), DK.poly([Ms.P, Ms.B, Ms.C], [], 'soft', { w: 1.2 }), DK.seg(Ms.A, Ms.E, { w: 1.2 }), DK.seg(Ms.B, Ms.E, { w: 1.2 }), DK.seg(Ms.A, Ms.F, { w: 1.2, dash: true }), DK.seg(Ms.F, Ms.E, { w: 1.2, dash: true }),
      ...cNames(Ms, ['A', 'B', 'C', 'D', 'P', 'E', 'F'], { A: 'nw', B: 'sw', C: 'se', D: 'ne', P: 'n', E: 'e', F: 's' })];
    /* 面積は分数で正確に：△ABF＝S/(2k)，△FCE＝S(k-1)/(4k)，△AED＝S/4 */
    const fs = (f) => decStr(f) || tx(f), aPBC = F(S, 2), aABE = F(S, 2), aABF = F(S, 2 * k), aFCE = F(S * (k - 1), 4 * k), aAED = F(S, 4), aAFE = F(S).sub(aABF).sub(aFCE).sub(aAED);
    return {
      instr: `右の平行四辺形 ABCD の面積は ${S} cm² です。点 P は辺 AD 上の点，E は辺 CD の中点，F は辺 BC 上の点で，BF：FC＝1：${k - 1} です。`,
      fig: exFit(objs, [], 0.9, 250),
      items: [
        { q: '△PBC の面積を求めなさい。', a: `${fs(aPBC)} cm²`, e: `【考え方】底辺が共通で，平行線の間にある三角形は面積が等しいことから，平行四辺形の半分と考える。\n△PBC は底辺 BC が平行四辺形と共通で，AD∥BC より高さも等しい。\n面積は平行四辺形の $\\frac{1}{2}$ だから $${S}\\times \\frac{1}{2}=${fs(aPBC)}$（cm²）`, sp: 12, pts: 4 },
        { q: '△ABE の面積を求めなさい。', a: `${fs(aABE)} cm²`, e: `【考え方】底辺 AB が共通で，AB∥DC を使い，E を D におきかえて平行四辺形の半分と考える。\n△ABE と △ABD は底辺 AB が共通\nAB∥DC だから，E，D から AB までの高さは等しく，△ABE＝△ABD\n△ABD は平行四辺形の半分だから $${S}\\times \\frac{1}{2}=${fs(aABE)}$（cm²）`, sp: 14, pts: 5 },
        { q: '△AFE の面積を求めなさい。', a: `${fs(aAFE)} cm²`, e: `【考え方】平行四辺形から，まわりの 3 つの三角形 ABF，FCE，AED の面積をひく。\n△ABF は底辺 BF が BC の $\\frac{1}{${k}}$，高さは同じだから $${S}\\times \\frac{1}{2}\\times \\frac{1}{${k}}=${fs(aABF)}$\n△FCE は底辺 FC が BC の $\\frac{${k - 1}}{${k}}$，高さは $\\frac{1}{2}$ だから $${S}\\times \\frac{1}{2}\\times \\frac{${k - 1}}{${k}}\\times \\frac{1}{2}=${fs(aFCE)}$\n△AED は底辺 AD，高さが $\\frac{1}{2}$ だから $${S}\\times \\frac{1}{4}=${fs(aAED)}$\n△AFE＝$${S}-${fs(aABF)}-${fs(aFCE)}-${fs(aAED)}=${fs(aAFE)}$（cm²）`, sp: 20, pts: 7 },
      ],
    };
  } });

/* ---- 入試：2 つの正方形 ---- */
T({ id: 'shoumei_ex_square', kind: 'block', unit: 'shoumei', name: '2 つの正方形と合同（BE＝DG・垂直）', level: 4, kw: '入試 正方形 合同 証明 回転 垂直 90度 2組の辺とその間の角',
  gen(r) {
    const s1 = r.int(40, 52) / 10, s2 = r.int(22, 32) / 10, rot = r.int(15, 40), C = [0, 0], B = [-s1, 0], D = [0, s1], A = [-s1, s1];
    /* 正方形 ECGF は C のまわりに B→D と同じ向き（-90°）に回すと E→G。E を右上にとると BE と DG が線分どうしで交わる */
    const E = G2.pr(C, s2, rot), G = G2.pr(C, s2, rot - 90), F = G2.add(E, G2.sub(G, C)), H = G2.inter(B, E, D, G), M = { A, B, C, D, E, F, G, H };
    const objs = [DK.poly([A, B, C, D], [], 'none', { w: 1.6 }), DK.poly([E, C, G, F], [], 'soft', { w: 1.6 }), DK.seg(B, E, { w: 1.3 }), DK.seg(D, G, { w: 1.3 }), ...cNames(M, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'], { A: 'nw', B: 'sw', C: 'sw', D: 'ne', E: 'ne', F: 'e', G: 's', H: 'n' })];
    return {
      instr: '右の図のように，正方形 ABCD と正方形 ECGF が頂点 C を共有しています。線分 BE と DG の交点を H とします。',
      fig: exFit(objs, [], 1, 250),
      items: [
        { q: '△BCE ≡ △DCG を証明しなさい。', a: '△BCE と △DCG において，正方形の辺だから BC＝DC …①，CE＝CG …②。∠BCE＝90°＋∠DCE，∠DCG＝90°＋∠DCE より ∠BCE＝∠DCG …③。①，②，③より，2 組の辺とその間の角がそれぞれ等しいから，△BCE ≡ △DCG', e: '【考え方】△BCE と △DCG で，等しい 2 辺とその間の角を見つける。\nBC＝DC（正方形 ABCD の辺），CE＝CG（正方形 ECGF の辺）\n$\\angle BCE=\\angle DCG$ は，どちらも 90° に $\\angle DCE$ をたした角だから等しい。\n2 組の辺とその間の角がそれぞれ等しいことから合同がいえる。', sp: 26, pts: 8 },
        { q: '$\\angle BHD$ の大きさを求めなさい。', a: '90°', e: '【考え方】合同な三角形の等しい角と，対頂角を使って，△BCI と △DHI の角を比べる。\n△BCE ≡ △DCG より $\\angle CBE=\\angle CDG$\nBH と CD の交点を I とする。△BCI と △DHI で，$\\angle CBI=\\angle HDI$，$\\angle BIC=\\angle DIH$（対頂角）\n三角形の内角の和は 180° だから，残りの角も等しく $\\angle DHI=\\angle BCI=90°$\nよって $\\angle BHD=90°$', sp: 18, pts: 6 },
      ],
    };
  } });

