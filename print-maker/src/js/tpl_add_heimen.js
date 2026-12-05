/* ================================================================
   平面図形（追加）：図つきの問題・応用
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   図は DK（tpl_base.js）で FIG.draw を組み立てる。長さの単位は 1 cm = 1 目もり。
   ================================================================ */
'use strict';
const r2 = (v) => Math.round(v * 100) / 100;
const uFit = (w, cap) => Math.max(10, Math.min(cap || 26, Math.floor(210 / w)));
/* 円の中にかく半径 a–b（a が中心側）の長さ：円が大きい（半径 38px 以上）ときは半径の上の弧，小さいときは半径のすぐ下に小さな文字 */
const radLab = (a, b, s, u) => (Math.hypot(b[0] - a[0], b[1] - a[1]) * u >= 38 ? DK.dimTo(a, b, s, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 1]) : DK.txt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7 / u], String(s).replace(' ', ''), { sz: 11 }));
const OM = ['A', 'B', 'C', 'D'];

/* ---- おうぎ形のまわりの長さと面積 ---- */
T({ id: 'heimen_sector_perim', unit: 'heimen', name: 'おうぎ形のまわりの長さと面積', level: 2, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 14, pts: 5, kw: 'おうぎ形 まわりの長さ 弧 半径 面積 中心角',
  gen(r) {
    const [r0, d, arc, area] = r.pick(SEC1.filter((z) => z[0] >= 3 && z[1] !== 360));
    return { q: `半径が ${r0} cm，中心角が ${d}° のおうぎ形の，まわりの長さと面積を求めなさい。`,
      a: `まわりの長さ：$${2 * r0}+${piTx(arc)}$ cm，面積：$${piTx(area)}$ cm²`,
      e: `【考え方】おうぎ形のまわりの長さは，弧の長さに半径 2 本分をたしたもの。中心角 ${d}° は円の $\\frac{${d}}{360}$ にあたる。\n弧の長さ：$2\\pi\\times ${r0}\\times \\frac{${d}}{360}=${piTx(arc)}$（cm）\n半径 2 本分は $${r0}\\times 2=${2 * r0}$（cm）だから，まわりの長さは $${2 * r0}+${piTx(arc)}$（cm）\n面積：$\\pi\\times ${r0}^{2}\\times \\frac{${d}}{360}=${piTx(area)}$（cm²）`,
      fig: { t: 'sector', p: { deg: d, rl: r0 + 'cm', dl: d + '°' }, sc: 0.85 }, spec: { r: r0, d } };
  } });

/* ---- 弓形の面積 ---- */
T({ id: 'heimen_segment', unit: 'heimen', name: '弓形の面積（おうぎ形から三角形をひく）', level: 3, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 20, pts: 6, kw: '弓形 おうぎ形 三角形 面積 色のついた部分 入試',
  gen(r) {
    const R = r.pick([2, 4, 6, 8, 10, 12, 14]), u = uFit(R + 2.4, 28), O = [0.9, 0.9], A = [0.9 + R, 0.9], B = [0.9, 0.9 + R];
    const fig = DK.fig(R + 2, R + 2, u, [
      DK.poly(DK.arcPts(O, R, 0, 90, 36), [], 'gray', { w: 1.2 }),
      DK.seg(O, A), DK.seg(O, B), DK.arc(O, R, 0, 90),
      DK.ang(O, A, B, '90°', { r: 0.9 }),
      DK.pt(O, 'O', 'sw'), DK.pt(A, 'A', 'se'), DK.pt(B, 'B', 'nw'),
      DK.dim(O, A, `${R} cm`, 0.7),
    ]);
    return { q: `右の図は，半径 ${R} cm，中心角 $90°$ のおうぎ形 OAB です。色をつけた部分の面積を求めなさい。`,
      a: `$${R === 2 ? '' : R * R / 4}\\pi-${R * R / 2}$ cm²`,
      e: `【考え方】色をつけた部分（弓形）は，（おうぎ形 OAB）−（三角形 OAB）で求める。\nおうぎ形 OAB：$\\pi\\times ${R}^{2}\\times \\frac{1}{4}=${R === 2 ? '' : R * R / 4}\\pi$\n三角形 OAB は，OA＝OB＝${R} cm の直角二等辺三角形だから $\\frac{1}{2}\\times ${R}\\times ${R}=${R * R / 2}$\nよって $${R === 2 ? '' : R * R / 4}\\pi-${R * R / 2}$（cm²）`, fig, spec: { R } };
  } });

/* ---- 正方形と 4 つの半円（花びら） ---- */
T({ id: 'heimen_petals', kind: 'block', unit: 'heimen', name: '色のついた部分（正方形と 4 つの半円）', level: 3, kw: '面積 周 半円 正方形 花びら 入試 色のついた部分',
  gen(r) {
    const a = r.pick([2, 4, 6, 8, 10, 12, 14, 16]), h = a / 2, u = uFit(a + 1.8, 24), o = 0.9, P = (x, y) => [x + o, y + o];
    const arcs = [[P(h, 0), 0, 180], [P(a, h), 90, 270], [P(h, a), 180, 360], [P(0, h), 270, 450]];
    const pet = (c1, s1, e1, c2, s2, e2) => DK.poly(DK.arcPts(c1, h, s1, e1, 24).concat(DK.arcPts(c2, h, s2, e2, 24)), [], 'gray', { w: 1 });
    const fig = DK.fig(a + 1.8, a + 2.2, u, [
      pet(P(h, 0), 0, 90, P(a, h), 180, 270), pet(P(a, h), 90, 180, P(h, a), 270, 360),
      pet(P(h, a), 180, 270, P(0, h), 0, 90), pet(P(0, h), 270, 360, P(h, 0), 90, 180),
      DK.poly([P(0, 0), P(a, 0), P(a, a), P(0, a)], OM, 'none'),
      ...arcs.map(([c, s, e]) => DK.arc(c, h, s, e)),
      DK.dim(P(0, 0), P(a, 0), `${a} cm`, 0.75),
    ]);
    return {
      instr: `右の図は，1 辺の長さが ${a} cm の正方形 ABCD の 4 つの辺をそれぞれ直径として，正方形の内側に半円をかいたものです。色をつけた部分について，次の問いに答えなさい。円周率は $\\pi$ とします。`, fig,
      items: [
        { q: '面積を求めなさい。', a: `$${a * a / 2}\\pi-${a * a}$ cm²`, sp: 20, pts: 6,
          e: `【考え方】4 つの半円で正方形全体がおおわれ，となり合う半円が重なった部分が色をつけた部分（花びら）になる。だから（半円 4 つ）−（正方形）で求める。\n半円 4 つ：$4\\times \\frac{1}{2}\\pi\\times ${h}^{2}=${a * a / 2}\\pi$\n正方形：$${a}^{2}=${a * a}$\nよって $${a * a / 2}\\pi-${a * a}$（cm²）` },
        { q: 'まわりの長さを求めなさい。', a: `$${2 * a}\\pi$ cm`, sp: 16, pts: 5,
          e: `【考え方】花びら 1 枚のまわりは，半径 ${h} cm，中心角 $90°$ の弧 2 本。花びらは 4 枚あるから，弧は全部で 8 本分。\n$2\\pi\\times ${h}\\times \\frac{1}{4}\\times 8$\n$=${2 * a}\\pi$（cm）` },
      ], spec: { a } };
  } });

/* ---- 円が長方形の外側を 1 周転がる ---- */
T({ id: 'heimen_roll', kind: 'block', unit: 'heimen', name: '円が長方形のまわりを転がる', level: 3, kw: '円 転がる 中心 動いた長さ 通った部分 面積 長方形 入試',
  gen(r) {
    const a = r.pick([6, 8, 10]), b = r.pick([4, 6]), rr = r.pick([1, 2]), pad = rr + 0.9, u = uFit(a + 2 * rr + 1.8, 22);
    const P = (x, y) => [x + pad, y + pad], W = a + 2 * pad, H = b + 2 * pad;
    const dsh = { dash: true, w: 1.2 };
    const fig = DK.fig(W, H, u, [
      DK.poly([P(0, 0), P(a, 0), P(a, b), P(0, b)], [], 'gray'),
      DK.seg(P(0, -rr), P(a, -rr), dsh), DK.seg(P(a + rr, 0), P(a + rr, b), dsh), DK.seg(P(a, b + rr), P(0, b + rr), dsh), DK.seg(P(-rr, b), P(-rr, 0), dsh),
      DK.arc(P(a, 0), rr, 270, 360, dsh), DK.arc(P(a, b), rr, 0, 90, dsh), DK.arc(P(0, b), rr, 90, 180, dsh), DK.arc(P(0, 0), rr, 180, 270, dsh),
      DK.circ(P(a / 2, -rr), rr, { fill: 'white' }), rr * u >= 30 ? DK.pt(P(a / 2, -rr), 'O', 'n') : DK.pt(P(a / 2, -rr), 'O', 270, { pd: Math.round(rr * u + 12) }),
      DK.txt(P(a / 2, b / 2 + 0.6), `横 ${a} cm`), DK.txt(P(a / 2, b / 2 - 0.6), `縦 ${b} cm`),
    ]);
    return {
      instr: `右の図のように，半径 ${rr} cm の円 O が，縦 ${b} cm，横 ${a} cm の長方形の外側にそって，長方形にふれながらすべらずに 1 周して，もとの位置にもどります。次の問いに答えなさい。円周率は $\\pi$ とします。`, fig,
      items: [
        { q: '円の中心 O が動いた長さを求めなさい。', a: `$${2 * (a + b)}+${2 * rr}\\pi$ cm`, sp: 20, pts: 6,
          e: `【考え方】O は，長方形の辺から ${rr} cm はなれたところを動く。まっすぐな部分と，かどの弧に分ける。\nまっすぐな部分は，長方形のまわりの長さと同じで $2\\times(${a}+${b})=${2 * (a + b)}$（cm）\nかどの 4 つの弧は，半径 ${rr} cm，中心角 $90°$ で，あわせて円周 1 つ分だから $2\\pi\\times ${rr}=${2 * rr}\\pi$（cm）\nよって $${2 * (a + b)}+${2 * rr}\\pi$（cm）` },
        { q: '円が通った部分（長方形の外側）の面積を求めなさい。', a: `$${4 * rr * (a + b)}+${4 * rr * rr}\\pi$ cm²`, sp: 24, pts: 7,
          e: `【考え方】円が通った部分は，長方形のまわりの幅 ${2 * rr} cm（円の直径）の帯。辺にそった長方形 4 つと，かどの四分円 4 つに分ける。\n長方形 4 つ：$${2 * rr}\\times ${2 * (a + b)}=${4 * rr * (a + b)}$\nかどの四分円（半径 ${2 * rr} cm）4 つは，あわせて円 1 つ分：$\\pi\\times ${2 * rr}^{2}=${4 * rr * rr}\\pi$\nよって $${4 * rr * (a + b)}+${4 * rr * rr}\\pi$（cm²）` },
      ], spec: { a, b, r: rr } };
  } });

/* ---- 線対称・点対称 ---- */
const regPoly = (n, R, cx, cy) => { const o = []; for (let i = 0; i < n; i++) { const t = Math.PI / 2 + (2 * Math.PI * i) / n; o.push([Math.round((cx + R * Math.cos(t)) * 1e6) / 1e6, Math.round((cy + R * Math.sin(t)) * 1e6) / 1e6]); } return o; };
const SYMSH = {
  eqtri: { n: '正三角形', pts: [[0, 0], [2.4, 0], [1.2, Math.round(2.4 * Math.sqrt(3) / 2 * 1e6) / 1e6]], line: 3, point: false },
  isos: { n: '二等辺三角形', pts: [[0, 0], [2.2, 0], [1.1, 2.6]], line: 1, point: false },
  rtri: { n: '直角三角形', pts: [[0, 0], [2.6, 0], [0, 1.5]], line: 0, point: false },
  rect: { n: '長方形', pts: [[0, 0], [2.8, 0], [2.8, 1.6], [0, 1.6]], line: 2, point: true },
  square: { n: '正方形', pts: [[0, 0], [2, 0], [2, 2], [0, 2]], line: 4, point: true },
  rhombus: { n: 'ひし形', pts: [[1.4, 0], [2.8, 1], [1.4, 2], [0, 1]], line: 2, point: true },
  para: { n: '平行四辺形', pts: [[0, 0], [2.2, 0], [3, 1.6], [0.8, 1.6]], line: 0, point: true },
  trap: { n: '等脚台形', pts: [[0, 0], [3, 0], [2.4, 1.6], [0.6, 1.6]], line: 1, point: false },
  pent: { n: '正五角形', pts: regPoly(5, 1.4, 1.4, 1.3), line: 5, point: false },
  hex: { n: '正六角形', pts: regPoly(6, 1.4, 1.4, 1.4), line: 6, point: true },
  kite: { n: 'たこ形', pts: [[1.3, 0], [2.4, 0.9], [1.3, 2.8], [0.2, 0.9]], line: 1, point: false },
};
T({ id: 'heimen_symmetry', unit: 'heimen', name: '線対称・点対称な図形', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 4, kw: '線対称 点対称 対称の軸 対称の中心 図形 正多角形',
  gen(r) {
    const keys = Object.keys(SYMSH), kind = r.int(1, 4);
    const test = (k) => (kind === 1 ? SYMSH[k].point : kind === 2 ? SYMSH[k].line >= 1 : kind === 3 ? SYMSH[k].line >= 1 && SYMSH[k].point : true);
    const pick = tryUntil(() => r.sample(keys, 4), (l) => {
      if (kind === 4) { const m = Math.max.apply(null, l.map((k) => SYMSH[k].line)); return l.filter((k) => SYMSH[k].line === m).length === 1 && m >= 2; }
      const c = l.filter(test).length; return c >= 1 && c <= 3;
    });
    const cellW = 3.6, cellH = 3.8, W = 2 * cellW + 0.6, H = 2 * cellH + 0.4, objs = [];
    pick.forEach((k, i) => {
      const cx = 0.3 + (i % 2) * cellW + 0.3, cy = 0.3 + (1 - Math.floor(i / 2)) * cellH + 0.75;
      objs.push(DK.poly(SYMSH[k].pts.map((p) => [p[0] + cx, p[1] + cy]), [], 'soft'));
      objs.push(DK.txt([cx + 1.4, cy - 0.5], HLAB[i], { sz: 16 }));
    });
    const L = pick.map((k, i) => ({ l: HLAB[i], k })), sel = L.filter((z) => test(z.k)).map((z) => z.l);
    const qs = ['点対称な図形', '線対称な図形', '線対称であり，点対称でもある図形'][kind - 1];
    let q, a;
    if (kind === 4) { const m = Math.max.apply(null, pick.map((k) => SYMSH[k].line)), z = L.find((y) => SYMSH[y.k].line === m); q = '右のア〜エの図形のうち，対称の軸の本数がいちばん多いものを選び，その本数を答えなさい。'; a = `${z.l}（${SYMSH[z.k].n}）：${m} 本`; }
    else { q = `右のア〜エの図形のうち，${qs}をすべて選びなさい。`; a = sel.join('，'); }
    const chk = L.map((z) => { const s = SYMSH[z.k]; return `${z.l}　${s.n}：${s.line > 0 ? `線対称（対称の軸 ${s.line} 本）` : '線対称でない'}，${s.point ? '点対称' : '点対称でない'}`; }).join('\n');
    const e = `【考え方】線対称は，ある直線で折ると重なる図形。点対称は，ある点を中心に $180°$ 回すと重なる図形。1 つずつ調べる。\n${chk}\nよって ${kind === 4 ? a : sel.join('，')}`;
    return { q, a: kind === 4 ? a : sel.join('，'), e, fig: DK.fig(W, H, 22, objs), spec: { kind, keys: pick } };
  } });

/* ---- 図形の移動（どの移動か） ---- */
const triOK = (t) => {
  const d = [Math.hypot(t[0][0] - t[1][0], t[0][1] - t[1][1]), Math.hypot(t[1][0] - t[2][0], t[1][1] - t[2][1]), Math.hypot(t[2][0] - t[0][0], t[2][1] - t[0][1])];
  const cr = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]);
  return Math.abs(cr) >= 4 && Math.abs(d[0] - d[1]) > 0.05 && Math.abs(d[1] - d[2]) > 0.05 && Math.abs(d[0] - d[2]) > 0.05;
};
const bbox = (t) => ({ x0: Math.min(...t.map((p) => p[0])), x1: Math.max(...t.map((p) => p[0])), y0: Math.min(...t.map((p) => p[1])), y1: Math.max(...t.map((p) => p[1])) });
const bbDisjoint = (s, t) => { const p = bbox(s), q = bbox(t); return p.x1 < q.x0 || q.x1 < p.x0 || p.y1 < q.y0 || q.y1 < p.y0; };
const rot = (p, c, k) => { let x = p[0] - c[0], y = p[1] - c[1]; for (let i = 0; i < ((k % 4) + 4) % 4; i++) { const t = x; x = -y; y = t; } return [c[0] + x, c[1] + y]; };
const smallTri = (r) => { const bx = r.int(1, 8), by = r.int(1, 5); return [[bx + r.int(0, 4), by + r.int(0, 4)], [bx + r.int(0, 4), by + r.int(0, 4)], [bx + r.int(0, 4), by + r.int(0, 4)]]; };
const inBox = (t, w, h) => t.every((p) => p[0] >= 1 && p[0] <= w - 1 && p[1] >= 1 && p[1] <= h - 1);
T({ id: 'heimen_move_identify', unit: 'heimen', name: '図形の移動（どの移動か答える）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 5, kw: '平行移動 対称移動 回転移動 図形の移動 方眼 対称の軸 回転の中心',
  gen(r) {
    const W = 12, H = 9, kind = r.pick(['tr', 'tr', 'sx', 'sy', 'r180', 'r90']);
    const o = tryUntil(() => {
      const T0 = smallTri(r);
      let T1, info;
      if (kind === 'tr') { const p = r.nz(-6, 6), q = r.nz(-5, 5); T1 = T0.map((t) => [t[0] + p, t[1] + q]); info = { p, q }; }
      else if (kind === 'sx') { const k = r.int(2, 10); T1 = T0.map((t) => [2 * k - t[0], t[1]]); info = { k }; }
      else if (kind === 'sy') { const k = r.int(2, 7); T1 = T0.map((t) => [t[0], 2 * k - t[1]]); info = { k }; }
      else if (kind === 'r180') { const c = [r.int(2, 10), r.int(2, 7)]; T1 = T0.map((t) => rot(t, c, 2)); info = { c }; }
      else { const c = [r.int(2, 10), r.int(2, 7)], q = r.pick([1, 3]); T1 = T0.map((t) => rot(t, c, q)); info = { c, ccw: q === 1 }; }
      return { T0, T1, info };
    }, (v) => triOK(v.T0) && inBox(v.T0, W, H) && inBox(v.T1, W, H) && bbDisjoint(v.T0, v.T1), 6000);
    const { T0, T1, info } = o, S1 = ['A′', 'B′', 'C′'];
    const objs = [DK.poly(T0, OM.slice(0, 3), 'soft'), DK.poly(T1, S1, 'gray')];
    let a;
    const mvt = kind === 'tr' ? `${info.p > 0 ? '右へ ' + info.p : '左へ ' + -info.p}，${info.q > 0 ? '上へ ' + info.q : '下へ ' + -info.q}` : '';
    if (kind === 'tr') a = `平行移動：${mvt} だけ動かした`;
    else if (kind === 'sx') { a = `対称移動：直線 $x=${info.k}$（縦の直線）を対称の軸とした`; objs.push(DK.ans(DK.seg([info.k, 0.3], [info.k, H - 0.3], { dash: true })), DK.ans(DK.txt([info.k + 0.6, H - 0.5], 'ℓ'))); }
    else if (kind === 'sy') { a = `対称移動：直線 $y=${info.k}$（横の直線）を対称の軸とした`; objs.push(DK.ans(DK.seg([0.3, info.k], [W - 0.3, info.k], { dash: true })), DK.ans(DK.txt([W - 0.5, info.k + 0.6], 'ℓ'))); }
    else if (kind === 'r180') { a = `回転移動：点 $(${info.c[0]},${info.c[1]})$ を中心に $180°$ 回転した（点対称な移動）`; objs.push(DK.ans(DK.pt(info.c, 'O', 'ne'))); }
    else { a = `回転移動：点 $(${info.c[0]},${info.c[1]})$ を中心に，${info.ccw ? '反時計回りに' : '時計回りに'} $90°$ 回転した`; objs.push(DK.ans(DK.pt(info.c, 'O', 'ne'))); }
    const A0 = T0[0], A1 = T1[0], B0 = T0[1], B1 = T1[1], pt = (P) => `$(${P[0]},${P[1]})$`;
    let e;
    if (kind === 'tr') e = `【考え方】平行移動では，すべての点が同じ向きに同じ長さだけ動く。対応する頂点 A と A′ を調べる。\nA${pt(A0)} → A′${pt(A1)} だから，${mvt} だけ動いている。\nB${pt(B0)} → B′${pt(B1)} も同じ動きだから，平行移動である。\nよって ${a}`;
    else if (kind === 'sx') e = `【考え方】対称移動では，対応する点を結ぶ線分は対称の軸に垂直で，軸はその線分の中点を通る。\nA${pt(A0)} と A′${pt(A1)} は $y$ 座標が同じで，線分 AA′ は横向き。\n中点の $x$ 座標は $(${A0[0]}+${A1[0]})\\div 2=${info.k}$ だから，軸は縦の直線 $x=${info.k}$\nよって ${a}`;
    else if (kind === 'sy') e = `【考え方】対称移動では，対応する点を結ぶ線分は対称の軸に垂直で，軸はその線分の中点を通る。\nA${pt(A0)} と A′${pt(A1)} は $x$ 座標が同じで，線分 AA′ は縦向き。\n中点の $y$ 座標は $(${A0[1]}+${A1[1]})\\div 2=${info.k}$ だから，軸は横の直線 $y=${info.k}$\nよって ${a}`;
    else if (kind === 'r180') e = `【考え方】$180°$ の回転では，対応する点を結ぶ線分の中点が回転の中心になる。\nA${pt(A0)} と A′${pt(A1)} の中点は $(${(A0[0] + A1[0]) / 2},${(A0[1] + A1[1]) / 2})$\nB${pt(B0)} と B′${pt(B1)} の中点も同じ点になる。\nよって ${a}`;
    else e = `【考え方】回転移動では，回転の中心 O から対応する 2 点までの距離は等しい。だから，AA′ の垂直二等分線と BB′ の垂直二等分線の交点が O になる。\nA${pt(A0)}，A′${pt(A1)} で，AA′ の垂直二等分線と BB′ の垂直二等分線（B${pt(B0)}，B′${pt(B1)}）を方眼にかくと，交点は $(${info.c[0]},${info.c[1]})$ だから O$(${info.c[0]},${info.c[1]})$\nO から A へは $(${A0[0] - info.c[0]},\\ ${A0[1] - info.c[1]})$，O から A′ へは $(${A1[0] - info.c[0]},\\ ${A1[1] - info.c[1]})$ 進む（$x$ 方向，$y$ 方向の順）ので，OA と OA′ は直角をなし，A から A′ へは ${info.ccw ? '反時計回り' : '時計回り'}に動いている。\nよって ${a}`;
    return { q: '右の図で，△ABC を移動して △A′B′C′ に重ねました。どのような移動ですか。平行移動・対称移動・回転移動のうちどれかを答え，移動のしかた（動かした向きと長さ／対称の軸／回転の中心と角度）も答えなさい。ただし，1 目もりを 1 とします。',
      a, e, fig: DK.fig(W, H, 22, objs, { grid: true }), spec: { kind, T0, T1, info } };
  } });

/* ---- 図形の移動（移動した図をかく） ---- */
T({ id: 'heimen_move_draw', unit: 'heimen', name: '図形の移動（移動した図形をかく）', level: 2, instr: '次の作図をしなさい。', grid: 1, sp: 0, pts: 5, kw: '平行移動 対称移動 回転移動 作図 方眼 移動した図形をかく',
  gen(r) {
    const W = 12, H = 9, kind = r.pick(['tr', 'sx', 'sy', 'r90', 'r180']);
    const o = tryUntil(() => {
      const T0 = smallTri(r);
      let T1, info;
      if (kind === 'tr') { const P0 = [r.int(1, 5), r.int(1, 8)], dx = r.nz(-6, 6), dy = r.nz(-4, 4), Q0 = [P0[0] + dx, P0[1] + dy]; T1 = T0.map((t) => [t[0] + dx, t[1] + dy]); info = { P0, Q0, dx, dy }; }
      else if (kind === 'sx') { const k = r.int(2, 10); T1 = T0.map((t) => [2 * k - t[0], t[1]]); info = { k }; }
      else if (kind === 'sy') { const k = r.int(2, 7); T1 = T0.map((t) => [t[0], 2 * k - t[1]]); info = { k }; }
      else if (kind === 'r180') { const c = [r.int(2, 10), r.int(2, 7)]; T1 = T0.map((t) => rot(t, c, 2)); info = { c }; }
      else { const c = [r.int(2, 10), r.int(2, 7)], q = r.pick([1, 3]); T1 = T0.map((t) => rot(t, c, q)); info = { c, ccw: q === 1 }; }
      return { T0, T1, info };
    }, (v) => triOK(v.T0) && inBox(v.T0, W, H) && inBox(v.T1, W, H) && (kind !== 'tr' || (inBox([v.info.P0, v.info.Q0], W, H))) && (kind !== 'sx' || v.T0.every((t) => Math.abs(t[0] - v.info.k) >= 1) && (v.T0.every((t) => t[0] < v.info.k) || v.T0.every((t) => t[0] > v.info.k))) && (kind !== 'sy' || v.T0.every((t) => Math.abs(t[1] - v.info.k) >= 1) && (v.T0.every((t) => t[1] < v.info.k) || v.T0.every((t) => t[1] > v.info.k))), 8000);
    const { T0, T1, info } = o, objs = [DK.poly(T0, OM.slice(0, 3), 'soft')];
    let q;
    if (kind === 'tr') { objs.push(DK.seg(info.P0, info.Q0, { arrow: 'end', w: 1.6 }), DK.pt(info.P0, 'P', 'sw'), DK.pt(info.Q0, 'Q', 'ne')); q = '右の図の △ABC を，矢印 PQ の向きに，PQ の長さだけ平行移動した △A′B′C′ をかきなさい。'; }
    else if (kind === 'sx') { objs.push(DK.seg([info.k, 0.3], [info.k, H - 0.3], { w: 1.6 }), DK.txt([info.k + 0.6, H - 0.5], 'ℓ', { sz: 17 })); q = '右の図の △ABC を，直線 ℓ を対称の軸として対称移動した △A′B′C′ をかきなさい。'; }
    else if (kind === 'sy') { objs.push(DK.seg([0.3, info.k], [W - 0.3, info.k], { w: 1.6 }), DK.txt([W - 0.5, info.k + 0.6], 'ℓ', { sz: 17 })); q = '右の図の △ABC を，直線 ℓ を対称の軸として対称移動した △A′B′C′ をかきなさい。'; }
    else if (kind === 'r180') { objs.push(DK.pt(info.c, 'O', 'ne', { dot: true })); q = '右の図の △ABC を，点 O を中心として $180°$ 回転移動した △A′B′C′ をかきなさい。'; }
    else { objs.push(DK.pt(info.c, 'O', 'ne', { dot: true })); q = `右の図の △ABC を，点 O を中心として，${info.ccw ? '反時計回り' : '時計回り'}に $90°$ 回転移動した △A′B′C′ をかきなさい。`; }
    objs.push(DK.ans(DK.poly(T1, ['A′', 'B′', 'C′'], 'gray')));
    const lst = T0.map((t, i) => `${OM[i]}$(${t[0]},${t[1]})$ → ${OM[i]}′$(${T1[i][0]},${T1[i][1]})$`).join('\n');
    return { q, a: '（図の赤い三角形）' + { tr: '各頂点を，矢印 PQ と同じ向き・同じ長さだけ動かす。', sx: '各頂点から直線 ℓ に垂線をひき，ℓ からの距離が等しい反対側の点をとる。', sy: '各頂点から直線 ℓ に垂線をひき，ℓ からの距離が等しい反対側の点をとる。', r180: '各頂点と O を結び，O について反対側の同じ長さの点をとる。', r90: '各頂点と O を結んだ線分を，O を中心に $90°$ 回転させた点をとる。' }[kind],
      e: { tr: `【考え方】平行移動では，すべての点が同じ向きに同じ長さだけ動く。\n矢印 PQ は，P から Q へ ${info.dx > 0 ? '右へ ' + info.dx : '左へ ' + -info.dx}，${info.dy > 0 ? '上へ ' + info.dy : '下へ ' + -info.dy} 進む。各頂点を同じだけ動かす。\n${lst}\nA′，B′，C′ を結んで △A′B′C′ になる。`,
        sx: `【考え方】対称移動では，対応する点を結ぶ線分は軸 ℓ に垂直で，ℓ はその線分の中点を通る。\n各頂点から ℓ に垂線をひき，ℓ からの距離が等しい反対側の点をとる。\n${lst}\nA′，B′，C′ を結んで △A′B′C′ になる。`,
        sy: `【考え方】対称移動では，対応する点を結ぶ線分は軸 ℓ に垂直で，ℓ はその線分の中点を通る。\n各頂点から ℓ に垂線をひき，ℓ からの距離が等しい反対側の点をとる。\n${lst}\nA′，B′，C′ を結んで △A′B′C′ になる。`,
        r180: `【考え方】$180°$ の回転では，各点は O について反対側の，O から同じ距離の点に移る。\n各頂点と O を結び，O をこえて同じ長さだけのばした点をとる。\n${lst}\nA′，B′，C′ を結んで △A′B′C′ になる。`,
        r90: `【考え方】回転移動では，各点は O からの距離を変えずに，O のまわりを $90°$ 回る。\nOA の長さを半径とする円で，OA を O を中心に${info.ccw ? '反時計回り' : '時計回り'}に $90°$ 回した位置に A′ をとる。B，C も同じ。\n${lst}\nA′，B′，C′ を結んで △A′B′C′ になる。` }[kind],
      fig: DK.fig(W, H, 22, objs, { grid: true }), spec: { kind, T0, T1, info } };
  } });

/* ---- 作図の応用（最短・円の中心・等しい距離・接線） ---- */
T({ id: 'heimen_construct2', unit: 'heimen', name: '作図の応用（最短・円の中心・接線）', level: 3, instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', grid: 1, sp: 0, pts: 7, kw: '作図 最短 対称 円の中心 垂直二等分線 接線 入試 折れ線 距離',
  gen(r) {
    const kind = r.pick(['short', 'center', 'equi', 'tangent']), W = 12, H = 8.6;
    const ext = (P, Q, e0, e1) => [[P[0] + (P[0] - Q[0]) * e0, P[1] + (P[1] - Q[1]) * e0], [Q[0] + (Q[0] - P[0]) * e1, Q[1] + (Q[1] - P[1]) * e1]];
    if (kind === 'short') {
      const yl = 3.4, A = [r.pick([1.5, 2, 2.5, 3]), r.pick([5.5, 6, 6.5, 7])], B = [r.pick([7, 8, 9, 10]), r.pick([4.5, 5, 5.5, 6])];
      const B2 = [B[0], 2 * yl - B[1]], t = (A[1] - yl) / (A[1] - B2[1]), P = [A[0] + (B2[0] - A[0]) * t, yl];
      return { q: '右の図で，直線 ℓ 上に点 P をとり，AP＋PB がもっとも短くなるようにします。点 P を作図によって求めなさい。',
        a: '点 B と直線 ℓ について対称な点 B′ を作図し，線分 AB′ と ℓ の交点を P とする。（AP＋PB＝AP＋PB′ で，A，P，B′ が一直線上のとき最短になる）',
        e: '【考え方】B を ℓ について対称移動した点 B′ を使う。ℓ 上のどの点 P でも PB＝PB′ だから，AP＋PB＝AP＋PB′ になる。\nAP＋PB′ がもっとも短くなるのは，A，P，B′ が一直線上にならぶとき。\nB から ℓ に垂線をひき，ℓ からの距離が等しい反対側の点 B′ をとる。\nよって，線分 AB′ と ℓ の交点が P になる。',
        fig: DK.fig(W, H, 24, [DK.seg([0.4, yl], [11.6, yl], { w: 1.8 }), DK.txt([11.5, yl + 0.6], 'ℓ', { sz: 17 }), DK.pt(A, 'A', 'nw'), DK.pt(B, 'B', 'ne'),
          DK.ans(DK.seg(B, B2, { dash: true })), DK.ans(DK.pt(B2, 'B′', 'se')), DK.ans(DK.seg(A, B2)), DK.ans(DK.pt(P, 'P', 'ne')), DK.ans(DK.ra([B[0], yl], B, [B[0] + 1, yl]))]), spec: { kind, A, B, yl, P } };
    }
    if (kind === 'center') {
      const C0 = [5.6, 4.3], R = 3.3, an = tryUntil(() => { const a1 = r.int(-40, 20), a2 = a1 + r.int(60, 100), a3 = a2 + r.int(60, 100); return [a1, a2, a3]; }, (v) => v[2] - v[0] <= 240);
      const pp = an.map((d) => [C0[0] + R * Math.cos(rad(d)), C0[1] + R * Math.sin(rad(d))]), M1 = [(pp[0][0] + pp[1][0]) / 2, (pp[0][1] + pp[1][1]) / 2], M2 = [(pp[1][0] + pp[2][0]) / 2, (pp[1][1] + pp[2][1]) / 2];
      const [s1, e1] = ext(M1, C0, 0.35, 0.5), [s2, e2] = ext(M2, C0, 0.35, 0.5);
      return { q: '右の図の円周の一部（弧）の上に 3 点 A，B，C があります。この弧をふくむ円の中心 O を，作図によって求めなさい。',
        a: '弦 AB，弦 BC のそれぞれの垂直二等分線を作図し，その交点を O とする。（円の中心は，弦の垂直二等分線の上にある）',
        e: '【考え方】円の中心 O から円周上の点までの距離は，どこでも半径で等しい。だから OA＝OB で，O は線分 AB の垂直二等分線上にある。\n同じように OB＝OC だから，O は線分 BC の垂直二等分線上にもある。\n弦 AB，弦 BC の垂直二等分線を作図すると，その交点が円の中心 O になる。',
        fig: DK.fig(W, H, 24, [DK.arc(C0, R, an[0] - 14, an[2] + 14, { w: 1.8 }), DK.pt(pp[0], 'A', 'auto'), DK.pt(pp[1], 'B', 'auto'), DK.pt(pp[2], 'C', 'auto'),
          DK.ans(DK.seg(s1, e1)), DK.ans(DK.seg(s2, e2)), DK.ans(DK.pt(C0, 'O', 'ne'))]), spec: { kind, C0, R, an } };
    }
    if (kind === 'equi') {
      const yl = 2.2, o = tryUntil(() => ({ A: [r.pick([1.5, 2, 2.5, 3, 3.5]), r.pick([4.5, 5, 5.5, 6, 6.5])], B: [r.pick([6, 7, 8, 9]), r.pick([4, 4.5, 5, 5.5, 6])] }), (v) => {
        const M = [(v.A[0] + v.B[0]) / 2, (v.A[1] + v.B[1]) / 2], n = [-(v.B[1] - v.A[1]), v.B[0] - v.A[0]];
        const px = M[0] + ((yl - M[1]) / n[1]) * n[0]; return Math.abs(n[1]) > 0.4 && px > 1.8 && px < 10.2 && Math.abs(v.B[1] - v.A[1]) >= 0.5;
      });
      const { A, B } = o, M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], n = [-(B[1] - A[1]), B[0] - A[0]], sP = (yl - M[1]) / n[1], P = [M[0] + sP * n[0], yl];
      const [s0, e0] = ext(M, P, 0.35, 0.12);
      return { q: '右の図で，2 点 A，B から等しい距離にある，直線 ℓ 上の点 P を作図によって求めなさい。',
        a: '線分 AB の垂直二等分線を作図し，ℓ との交点を P とする。（垂直二等分線上の点は，2 点 A，B から等しい距離にある）',
        e: '【考え方】2 点 A，B から等しい距離にある点は，線分 AB の垂直二等分線の上にある。\nA，B を中心に等しい半径の円をかき，その 2 つの交点を通る直線（線分 AB の垂直二等分線）をひく。\nこの直線と ℓ の交点が，ℓ 上にあって A，B から等しい距離にある点 P になる。',
        fig: DK.fig(W, H, 24, [DK.seg([0.4, yl], [11.6, yl], { w: 1.8 }), DK.txt([11.5, yl + 0.6], 'ℓ', { sz: 17 }), DK.pt(A, 'A', 'nw'), DK.pt(B, 'B', 'ne'),
          DK.ans(DK.seg(s0, e0)), DK.ans(DK.pt(M, '', 'n')), DK.ans(DK.pt(P, 'P', 'se'))]), spec: { kind, A, B, yl, P } };
    }
    const O = [5.2, 4.5], R = 2.9, t = r.pick([25, 40, 55, 70, 110, 125, 140, 155, 200, 215, 250, 290, 320, 335]), P = [O[0] + R * Math.cos(rad(t)), O[1] + R * Math.sin(rad(t))];
    const un = [-Math.sin(rad(t)), Math.cos(rad(t))], T1 = [P[0] + un[0] * 2.7, P[1] + un[1] * 2.7], T2 = [P[0] - un[0] * 2.7, P[1] - un[1] * 2.7];
    return { q: '右の図で，円 O の周上の点 P を通る，円 O の接線を作図によって求めなさい。',
      a: '半径 OP に垂直な直線を，点 P を通るように作図する。（円の接線は，接点を通る半径に垂直）',
      e: '【考え方】円の接線は，接点を通る半径に垂直である。\n半径 OP をひく。P を中心とする円で，直線 OP との交点 C，D をとる。\nC，D を中心に等しい半径の円をかき，その交点を結ぶ直線（CD の垂直二等分線）をひく。\nこの直線は P を通り OP に垂直だから，求める接線になる。',
      fig: DK.fig(11, 9, 24, [DK.circ(O, R, { w: 1.8 }), DK.pt(O, 'O', 'sw'), DK.pt(P, 'P', 'auto'), DK.ans(DK.seg(O, P, { dash: true })), DK.ans(DK.seg(T1, T2)), DK.ans(DK.ra(P, O, T1))]), spec: { kind, O, R, P, T1, T2 } };
  } });

/* ---- 時計の針がつくる角 ---- */
T({ id: 'heimen_clock', unit: 'heimen', name: '時計の針がつくる角', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 14, pts: 5, kw: '時計 角度 長針 短針 時刻 入試',
  gen(r) {
    const h = r.int(1, 11), m = r.pick([0, 10, 20, 30, 40, 50]);
    const ah = 30 * h + m / 2, am = 6 * m, diff = Math.abs(ah - am), ang = diff > 180 ? 360 - diff : diff;
    const C = [3.6, 3.6], hand = (deg, L, w) => DK.seg(C, [C[0] + L * Math.sin(rad(deg)), C[1] + L * Math.cos(rad(deg))], { w });
    const objs = [DK.circ(C, 3.1, { w: 2 })];
    for (let k = 1; k <= 12; k++) { const d = 30 * k; objs.push(DK.txt([C[0] + 2.45 * Math.sin(rad(d)), C[1] + 2.45 * Math.cos(rad(d)) - 0.22], String(k), { sz: 15 })); objs.push(DK.seg([C[0] + 2.9 * Math.sin(rad(d)), C[1] + 2.9 * Math.cos(rad(d))], [C[0] + 3.1 * Math.sin(rad(d)), C[1] + 3.1 * Math.cos(rad(d))])); }
    objs.push(hand(ah, 1.35, 3.4), hand(am, 1.95, 2), DK.pt(C, '', 'n', { dot: true }));
    return { q: `右の図の時計は，${h} 時${m === 0 ? 'ちょうど' : ' ' + m + ' 分'}を表しています。長針と短針がつくる角のうち，小さい方の角の大きさを求めなさい。（短針は 1 分間に $0.5°$，長針は 1 分間に $6°$ 進みます。）`,
      a: `$${ang}°$`,
      e: `【考え方】12 の位置から長針，短針までの角度をそれぞれ求めて，その差を考える。\n${m === 0 ? `長針は 12 の位置にあるから $0°$` : `長針は 1 分に $6°$ 進むから $6°\\times ${m}=${am}°$`}\n${m === 0 ? `短針は 1 時間に $30°$ 進むから $30°\\times ${h}=${ah}°$` : `短針は 1 時間に $30°$，1 分に $0.5°$ 進むから $30°\\times ${h}+0.5°\\times ${m}=${ah}°$`}\n2 つの針の間の角は $${Math.max(ah, am)}°-${Math.min(ah, am)}°=${diff}°$${diff > 180 ? `\n$180°$ より大きいから，小さい方の角は $360°-${diff}°=${ang}°$` : ''}\nよって $${ang}°$`,
      fig: DK.fig(7.2, 7.2, 26, objs), spec: { h, m, ang } };
  } });

/* ---- 円の接線と角度 ---- */
T({ id: 'heimen_tangent_angle', kind: 'block', unit: 'heimen', name: '円の接線と角度', level: 2, kw: '接線 円 接点 角度 半径 垂直 二等辺三角形 内角の和',
  gen(r) {
    const th = r.pick([60, 70, 80, 90, 100, 110, 120]), R = 2.6, half = th / 2, phi = 90 - half, d = R / Math.sin(rad(half));
    const O = [R + 1, 4], P = [O[0] + d, O[1]], A = [O[0] + R * Math.cos(rad(phi)), O[1] + R * Math.sin(rad(phi))], B = [O[0] + R * Math.cos(rad(phi)), O[1] - R * Math.sin(rad(phi))];
    const W = O[0] + d + 2.6;
    const fig = DK.fig(W, 8.2, Math.min(26, Math.floor(215 / W)), [DK.circ(O, R, { w: 1.7 }), DK.seg(P, A), DK.seg(P, B), DK.seg(O, A), DK.seg(O, B), DK.pt(O, 'O', 'w'), DK.pt(A, 'A', 'n'), DK.pt(B, 'B', 's'), DK.pt(P, 'P', 'e'),
      DK.ra(A, O, P), DK.ra(B, O, P), DK.ang(P, A, B, '', { r: 0.8 }), DK.txt([P[0] + 1.1, P[1]], `${th}°`, { sz: 15 })]);
    return { instr: `右の図で，点 P から円 O にひいた 2 本の接線を PA，PB とします（A，B は接点）。∠APB $=${th}°$ のとき，次の角の大きさを求めなさい。`, fig,
      items: [
        { q: '∠AOB', a: `$${180 - th}°$`, sp: 14, pts: 5,
          e: `【考え方】接線は接点を通る半径に垂直だから，四角形 OAPB の内角の和 $360°$ を使う。\n$\\angle OAP=\\angle OBP=90°$\n$\\angle AOB=360°-90°-90°-${th}°$\n$=${180 - th}°$` },
        { q: '∠OAB', a: `$${th / 2}°$`, sp: 14, pts: 5,
          e: `【考え方】OA，OB はどちらも円 O の半径だから，△OAB は OA＝OB の二等辺三角形。\n四角形 OAPB の内角の和より $\\angle AOB=360°-90°-90°-${th}°=${180 - th}°$\n底角は等しいから $\\angle OAB=(180°-${180 - th}°)\\div 2=${th / 2}°$` },
      ], spec: { th } };
  } });

/* ---- おうぎ形の比 ---- */
T({ id: 'heimen_sector_ratio', unit: 'heimen', name: 'おうぎ形の比（中心角・半径と弧・面積）', level: 2, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 12, pts: 5, kw: 'おうぎ形 比 中心角 半径 弧の長さ 面積 比例',
  gen(r) {
    const kind = r.int(1, 3), u = r.int(2, 6);
    if (kind === 1) {
      const [m, n] = r.pick([[1, 3], [2, 5], [3, 4], [2, 3], [1, 2], [3, 5], [3, 2], [5, 2], [4, 3]]);
      return { q: `半径が等しい 2 つのおうぎ形 A，B があります。中心角の比は $${m}:${n}$ で，A の面積は $${m * u}\\pi$ cm² です。B の面積を求めなさい。`, a: `$${n * u}\\pi$ cm²`,
        e: `【考え方】半径が等しいおうぎ形では，面積は中心角に比例する。面積の比は中心角の比 $${m}:${n}$ に等しい。\nB の面積を $x\\pi$ cm² とすると $${m * u}:x=${m}:${n}$\n$x=${m * u}\\times ${n}\\div ${m}=${n * u}$\nよって $${n * u}\\pi$ cm²`, spec: { kind, m, n, u } };
    }
    if (kind === 2) {
      const [m, n] = r.pick([[1, 3], [2, 5], [3, 4], [2, 3], [1, 2], [3, 5], [3, 2], [5, 2], [4, 3]]);
      return { q: `半径が等しい 2 つのおうぎ形 A，B があります。中心角の比は $${m}:${n}$ で，A の弧の長さは $${m * u}\\pi$ cm です。B の弧の長さを求めなさい。`, a: `$${n * u}\\pi$ cm`,
        e: `【考え方】半径が等しいおうぎ形では，弧の長さは中心角に比例する。弧の長さの比は中心角の比 $${m}:${n}$ に等しい。\nB の弧の長さを $x\\pi$ cm とすると $${m * u}:x=${m}:${n}$\n$x=${m * u}\\times ${n}\\div ${m}=${n * u}$\nよって $${n * u}\\pi$ cm` , spec: { kind, m, n, u } };
    }
    const [m, n] = r.pick([[1, 2], [2, 3], [1, 3], [2, 5], [3, 4]]);
    return { q: `中心角が等しい 2 つのおうぎ形 A，B があります。半径の比は $${m}:${n}$ で，A の面積は $${m * m * u}\\pi$ cm² です。B の面積を求めなさい。`, a: `$${n * n * u}\\pi$ cm²`,
      e: `【考え方】中心角が等しいおうぎ形は相似で，面積の比は半径の比の 2 乗の比になる。\n半径の比 $${m}:${n}$ だから，面積の比は $${m}^{2}:${n}^{2}=${m * m}:${n * n}$\nB の面積を $x\\pi$ cm² とすると $${m * m * u}:x=${m * m}:${n * n}$\n$x=${m * m * u}\\times ${n * n}\\div ${m * m}=${n * n * u}$\nよって $${n * n * u}\\pi$ cm²`, spec: { kind, m, n, u } };
  } });

/* ---- 長方形の中に円を並べる ---- */
const CIR_IN = [[2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [5, 2]];
T({ id: 'heimen_circles_in_rect', unit: 'heimen', name: '色のついた部分の面積（長方形と円）', level: 2, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 16, pts: 6, kw: '面積 円 長方形 色のついた部分 円を並べる',
  gen(r) {
    const [rr, n] = r.pick(CIR_IN), Wd = 2 * rr * n, o = 0.9, objs = [DK.poly([[o, o], [o + Wd, o], [o + Wd, o + 2 * rr], [o, o + 2 * rr]], [], 'gray')];
    for (let i = 0; i < n; i++) objs.push(DK.circ([o + rr + 2 * rr * i, o + rr], rr, { fill: 'white' }));
    objs.push(DK.seg([o + rr, o + rr], [o + 2 * rr, o + rr]), radLab([o + rr, o + rr], [o + 2 * rr, o + rr], `${rr} cm`, uFit(Wd + 1.8, 26)));
    return { q: `右の図は，半径 ${rr} cm の円 ${n} 個を，長方形の中にすき間なく（円どうしも長方形の辺にもふれるように）並べたものです。色をつけた部分の面積を求めなさい。`,
      a: `$${4 * rr * rr * n}-${n * rr * rr}\\pi$ cm²`,
      e: `【考え方】色をつけた部分は，（長方形）−（円 ${n} 個）で求める。\n円の直径は ${2 * rr} cm で，${n} 個がすき間なく横にならぶから，長方形は縦 ${2 * rr} cm，横 ${2 * rr * n} cm。\n長方形：$${2 * rr}\\times ${2 * rr * n}=${4 * rr * rr * n}$\n円 ${n} 個：$\\pi\\times ${rr}^{2}\\times ${n}=${n * rr * rr}\\pi$\nよって $${4 * rr * rr * n}-${n * rr * rr}\\pi$（cm²）`,
      fig: DK.fig(Wd + 1.8, 2 * rr + 1.8, uFit(Wd + 1.8, 26), objs), spec: { r: rr, n } };
  } });

/* ---- 陸上トラック（長方形と 2 つの半円） ---- */
T({ id: 'heimen_track', kind: 'block', unit: 'heimen', name: 'トラックの周の長さと面積（長方形と半円）', level: 2, kw: '周の長さ 面積 半円 長方形 トラック 運動場',
  gen(r) {
    const rr = r.pick([2, 3, 4]), L = r.pick([4, 6, 8]), o = 0.9;
    const cl = [o + rr, o + rr], cr = [o + rr + L, o + rr];
    const pts = DK.arcPts(cl, rr, 90, 270, 30).concat(DK.arcPts(cr, rr, 270, 450, 30));
    const Wd = L + 2 * rr + 1.8;
    const fig = DK.fig(Wd, 2 * rr + 2.6, uFit(Wd, 24), [DK.poly(pts, [], 'soft', { w: 1.8 }), DK.dim([cl[0], o + 2 * rr], [cr[0], o + 2 * rr], `${L} cm`, -0.6), DK.seg(cl, [cl[0] - rr, cl[1]]), radLab(cl, [cl[0] - rr, cl[1]], `${rr} cm`, uFit(Wd, 24))]);
    return { instr: `右の図は，長方形と 2 つの半円を組み合わせた形（陸上競技のトラックの形）です。次の問いに答えなさい。円周率は $\\pi$ とします。`, fig,
      items: [
        { q: 'まわりの長さを求めなさい。', a: `$${2 * L}+${2 * rr}\\pi$ cm`, sp: 16, pts: 5,
          e: `【考え方】まわりの長さは，まっすぐな部分 2 本と，両はしの半円の弧 2 つ（あわせて円周 1 つ分）をたす。\nまっすぐな部分：$${L}\\times 2=${2 * L}$（cm）\n曲がった部分：$2\\pi\\times ${rr}=${2 * rr}\\pi$（cm）\nよって $${2 * L}+${2 * rr}\\pi$（cm）` },
        { q: '面積を求めなさい。', a: `$${2 * rr * L}+${rr * rr}\\pi$ cm²`, sp: 16, pts: 5,
          e: `【考え方】長方形と，両はしの 2 つの半円（あわせて円 1 つ分）に分けて求める。\n長方形：縦は半円の直径 ${2 * rr} cm だから $${2 * rr}\\times ${L}=${2 * rr * L}$\n円 1 つ分：$\\pi\\times ${rr}^{2}=${rr * rr}\\pi$\nよって $${2 * rr * L}+${rr * rr}\\pi$（cm²）` },
      ], spec: { r: rr, L } };
  } });

/* ---- 犬がつながれている（ロープの届く範囲） ---- */
T({ id: 'heimen_dog_rope', unit: 'heimen', name: 'ロープでつながれた犬が動ける範囲', level: 3, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 22, pts: 7, kw: 'おうぎ形 面積 ロープ 動ける範囲 小屋 入試',
  gen(r) {
    const a = r.pick([3, 4, 5]), l = r.int(a + 1, Math.min(2 * a, 8)), ex = l - a, o = l + 0.9, K = [o, o];
    const area = F(3, 4).mul(l * l).add(F(1, 2).mul(ex * ex));
    const fig = DK.fig(2 * l + 1.8, 2 * l + 1.8, uFit(2 * l + 1.8, 24), [
      DK.sect(K, l, 90, 360, { fill: 'soft' }), DK.sect([K[0] + a, K[1]], ex, 0, 90, { fill: 'soft' }), DK.sect([K[0], K[1] + a], ex, 0, 90, { fill: 'soft' }),
      DK.poly([K, [K[0] + a, K[1]], [K[0] + a, K[1] + a], [K[0], K[1] + a]], ['A', 'B', 'C', 'D'], 'gray', { w: 2 }),
      DK.seg(K, [K[0] - l * Math.SQRT1_2, K[1] - l * Math.SQRT1_2], { dash: true }), DK.dim([K[0] - l * Math.SQRT1_2, K[1] - l * Math.SQRT1_2], K, `${l} m`, -0.7),
    ]);
    return { q: `右の図のように，1 辺 ${a} m の正方形の小屋の角 A に，長さ ${l} m のロープで犬がつながれています。犬が小屋の外側で動ける範囲の面積を求めなさい。ただし，ロープは小屋のかどにそって曲がることができ，犬の大きさやロープの太さは考えないものとします。`,
      a: `$${piTx(area)}$ m²`,
      e: `【考え方】動ける範囲を，A を中心とする大きいおうぎ形と，かどでロープが曲がってできる小さい四分円 2 つに分ける。\n小屋の内側には入れないから，A を中心に動けるのは円の $\\frac{3}{4}$：$\\pi\\times ${l}^{2}\\times \\frac{3}{4}=${piTx(F(3, 4).mul(l * l))}$\nB，D までのびたロープは ${a} m 使うので，のこりは $${l}-${a}=${ex}$（m）。半径 ${ex} m の四分円が 2 つ：$\\pi\\times ${ex}^{2}\\times \\frac{1}{4}\\times 2=${piTx(F(1, 2).mul(ex * ex))}$\nよって $${piTx(area)}$（m²）`,
      fig, spec: { a, l } };
  } });

