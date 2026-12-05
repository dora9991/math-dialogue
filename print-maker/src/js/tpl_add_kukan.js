/* ================================================================
   空間図形（追加）：投影図・立方体の切断・展開図・位置関係・回転体・応用
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const VOLP = '次の問いに答えなさい。円周率は $\\pi$ とします。';

/* ---- 投影図（立面図・平面図）から立体の名前 ---- */
/* 立面図を上，平面図を下に描く。長さは 1 cm = 1 目もり（左下が原点） */
function toeiObjs(kind, m, u) {
  /* m = {W,H,D,...} 立面図の幅 W・高さ H・平面図の奥行 D。返り値: {objs, w, h} */
  const W = m.W, H = m.H, D = m.D, gap = m.gap || 1.7, x0 = 1.9, yP = 0.9, yE = yP + D + gap;
  const cx = x0 + W / 2, objs = [];
  const base = DK.seg([x0 - 0.9, yE], [x0 + W + 0.9, yE], { w: 1.2 });
  const rectE = () => DK.poly([[x0, yE], [x0 + W, yE], [x0 + W, yE + H], [x0, yE + H]], [], 'soft');
  const triE = () => DK.poly([[x0, yE], [x0 + W, yE], [cx, yE + H]], [], 'soft');
  const circP = () => DK.circ([cx, yP + D / 2], D / 2, { fill: 'soft' });
  if (kind === 'cylinder') objs.push(rectE(), circP());
  else if (kind === 'cone') objs.push(triE(), circP(), DK.pt([cx, yP + D / 2], '', 'n'));
  else if (kind === 'sphere') objs.push(DK.circ([cx, yE + H / 2], H / 2, { fill: 'soft' }), circP());
  else if (kind === 'cuboid') objs.push(rectE(), DK.poly([[x0, yP], [x0 + W, yP], [x0 + W, yP + D], [x0, yP + D]], [], 'soft'));
  else if (kind === 'triprism') objs.push(rectE(), DK.poly([[x0, yP], [x0 + W, yP], [x0, yP + D]], [], 'soft'));
  else if (kind === 'pyramid4') objs.push(triE(), DK.poly([[x0, yP], [x0 + W, yP], [x0 + W, yP + D], [x0, yP + D]], [], 'soft'), DK.seg([x0, yP], [x0 + W, yP + D]), DK.seg([x0 + W, yP], [x0, yP + D]));
  else if (kind === 'pyramid3') {
    const T = [[x0, yP], [x0 + W, yP], [cx, yP + D]], g = [(T[0][0] + T[1][0] + T[2][0]) / 3, (T[0][1] + T[1][1] + T[2][1]) / 3];
    objs.push(triE(), DK.poly(T, [], 'soft'), DK.seg(T[0], g), DK.seg(T[1], g), DK.seg(T[2], g));
  }
  objs.push(base, DK.txt([0.75, yE + H + 0.55], '立面図', { sz: 14 }), DK.txt([0.75, yP + D + 0.55], '平面図', { sz: 14 }));
  return { objs, x0, yE, yP };
}
const TOEI = [
  ['cylinder', '円柱', { W: 3, H: 2.8, D: 3 }], ['cone', '円すい', { W: 3, H: 3, D: 3 }], ['sphere', '球', { W: 3, H: 3, D: 3 }],
  ['cuboid', '直方体（四角柱）', { W: 3.6, H: 2.4, D: 2.2 }], ['triprism', '三角柱', { W: 3, H: 2.6, D: 2.6 }],
  ['pyramid4', '四角すい', { W: 3, H: 2.8, D: 3 }], ['pyramid3', '三角すい', { W: 3, H: 2.8, D: 2.6 }],
];
T({ id: 'kukan_toei_name', unit: 'kukan', name: '投影図から立体の名前', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 6, pts: 3, kw: '投影図 立面図 平面図 立体 名前 見取図',
  gen(r) {
    const [kind, name, m] = r.pick(TOEI), u = 22, g = toeiObjs(kind, m, u);
    const w = m.W + 3.6, h = m.H + m.D + 3.6;
    const TD = { cylinder: '立面図が長方形，平面図が円', cone: '立面図が三角形，平面図が円（中心に点がある）', sphere: '立面図も平面図も円', cuboid: '立面図も平面図も長方形', triprism: '立面図が長方形，平面図が三角形', pyramid4: '立面図が三角形，平面図が四角形（対角線がかいてある）', pyramid3: '立面図が三角形，平面図が三角形（中に頂点から出る線がある）' };
    return { q: '右の投影図（上が立面図，下が平面図）で表される立体の名前を答えなさい。', a: name, e: `【考え方】立面図（正面から見た図）と平面図（真上から見た図）の形から立体を考える。\n${TD[kind]}だから，${name}である。\nよって ${name}`, fig: DK.fig(w, h, u, g.objs), spec: { kind } };
  } });

/* ---- 投影図（寸法つき）から体積 ---- */
T({ id: 'kukan_toei_vol', unit: 'kukan', name: '投影図から体積を求める', level: 2, instr: VOLP, grid: 1, sp: 14, pts: 5, kw: '投影図 立面図 平面図 体積 円柱 円すい 角すい 三角柱',
  gen(r) {
    const kind = r.pick(['cylinder', 'cone', 'pyramid4', 'triprism']);
    let m, ans, dims = [], formula, ex;
    if (kind === 'cylinder') { const R = r.pick([2, 3]), h = r.pick([3, 4, 5]); m = { W: 2 * R, H: h, D: 2 * R }; ans = `$${R * R * h}\\pi$ cm³`; formula = ['円柱', R, h];
      ex = `立面図が長方形，平面図が円だから円柱。\n平面図の円の直径は ${2 * R} cm だから，半径は ${R} cm。高さは ${h} cm。\n$\\pi\\times ${R}^{2}\\times ${h}=${R * R * h}\\pi$`; }
    else if (kind === 'cone') { const [R, h] = r.pick([[2, 3], [2, 6], [3, 3], [3, 4], [3, 5], [3, 6]]); m = { W: 2 * R, H: h, D: 2 * R }; ans = `$${R * R * h / 3}\\pi$ cm³`; formula = ['円すい', R, h];
      ex = `立面図が三角形，平面図が円だから円すい。\n立面図の底辺 ${2 * R} cm が底面の直径だから，半径は ${R} cm。高さは ${h} cm。\n$\\frac{1}{3}\\times\\pi\\times ${R}^{2}\\times ${h}=${R * R * h / 3}\\pi$`; }
    else if (kind === 'pyramid4') { const [a, h] = r.pick([[3, 3], [3, 4], [3, 5], [4, 3], [4, 6], [6, 3], [6, 4]]); m = { W: a, H: h, D: a }; ans = `$${a * a * h / 3}$ cm³`; formula = ['四角すい', a, h];
      ex = `立面図が三角形，平面図が正方形だから四角すい。\n底面は 1 辺 ${a} cm の正方形，高さは ${h} cm。\n$\\frac{1}{3}\\times ${a}\\times ${a}\\times ${h}=${a * a * h / 3}$`; }
    else { const [p, q] = r.pick([[3, 4], [4, 3], [4, 6], [6, 4], [3, 6], [6, 3]]), h = r.pick([3, 4, 5]); m = { W: p, H: h, D: q }; ans = `$${p * q * h / 2}$ cm³`; formula = ['三角柱', p, q, h];
      ex = `立面図が長方形，平面図が直角三角形だから三角柱。\n底面積は $\\frac{1}{2}\\times ${p}\\times ${q}=${p * q / 2}$，高さは ${h} cm。\n$${p * q / 2}\\times ${h}=${p * q * h / 2}$`; }
    m.gap = 2.6;
    const u = Math.max(12, Math.min(20, Math.floor(280 / (m.H + m.D + 4.5)))), g = toeiObjs(kind, m, u), objs = g.objs, tri = kind === 'cone' || kind === 'pyramid4';
    /* 幅：立面図の底辺の下の弧。高さ：右の弧（立面図が三角形のときは，頂点の高さを細い破線で右へのばして示す） */
    objs.push(DK.dim([g.x0, g.yE], [g.x0 + m.W, g.yE], `${m.W} cm`, 0.7));
    const xr = g.x0 + m.W + (tri ? 0.5 : 0);
    if (tri) objs.push(DK.seg([g.x0 + m.W / 2, g.yE + m.H], [xr + 0.15, g.yE + m.H], { dash: true, w: 0.8 }));
    objs.push(DK.dim([xr, g.yE], [xr, g.yE + m.H], `${m.H} cm`, 0.7));
    if (kind === 'triprism') objs.push(DK.dim([g.x0, g.yP], [g.x0, g.yP + m.D], `${m.D} cm`, -0.7));
    const w = m.W + 4.9, h = m.H + m.D + 4.5;
    return { q: `右の投影図（上が立面図，下が平面図）で表される立体の体積を求めなさい。${kind === 'triprism' ? '（平面図は直角三角形です。）' : ''}`, a: ans, e: `【考え方】立面図と平面図から立体の名前と底面・高さを読みとり，体積の公式にあてはめる。\n${ex}\nよって ${ans}`, fig: DK.fig(w, h, u, objs), spec: { kind, m } };
  } });

/* ---- 立方体の切断（切り口の形） ---- */
const CV = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const CEDGES = ['AB', 'BC', 'CD', 'AD', 'EF', 'FG', 'GH', 'EH', 'AE', 'BF', 'CG', 'DH'];
const cvName = (p) => Object.keys(CV).find((k) => CV[k][0] === p[0] && CV[k][1] === p[1] && CV[k][2] === p[2]);
const cvEdgeName = (p) => { const k = p.findIndex((v) => v === 0.5), a = p.slice(), b = p.slice(); a[k] = 0; b[k] = 1; const x = cvName(a), y = cvName(b); return CEDGES.find((e) => (e[0] === x && e[1] === y) || (e[0] === y && e[1] === x)); };
const cvSym = (r) => { const perm = r.shuffle([0, 1, 2]), flip = [r.chance(0.5), r.chance(0.5), r.chance(0.5)]; return (p) => perm.map((i) => p[i]).map((v, k) => (flip[k] ? 1 - v : v)); };
const CUTFAM = [
  { id: 'tri', given: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], poly: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], ans: '正三角形', why: '切り口の 3 辺は，どれも正方形の面の対角線だから，長さが等しい' },
  { id: 'rect', given: [[0, 0, 0], [1, 1, 0], [1, 1, 1]], poly: [[0, 0, 0], [1, 1, 0], [1, 1, 1], [0, 0, 1]], ans: '長方形', why: '向かいあう辺は平行で長さが等しく，1 つの角が直角' },
  { id: 'hex', given: [[0.5, 0, 0], [1, 0.5, 0], [1, 1, 0.5]], poly: [[0.5, 0, 0], [1, 0.5, 0], [1, 1, 0.5], [0.5, 1, 1], [0, 0.5, 1], [0, 0, 0.5]], ans: '正六角形', why: '6 つの辺はどれも，面の対角線の半分の長さで等しい' },
  { id: 'smalltri', given: [[0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5]], poly: [[0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5]], ans: '正三角形', why: '3 辺はどれも，面の対角線の半分の長さで等しい' },
  { id: 'square', given: [[0.5, 0, 0], [0.5, 1, 0], [0.5, 1, 1]], poly: [[0.5, 0, 0], [0.5, 1, 0], [0.5, 1, 1], [0.5, 0, 1]], ans: '正方形', why: '面に平行な平面で切るので，切り口は 1 つの面と合同な正方形になる' },
];
T({ id: 'kukan_cut_cube', unit: 'kukan', name: '立方体を切ったときの切り口の形', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: '立方体 切断 切り口 平面 正三角形 正六角形 長方形 入試',
  gen(r) {
    const fam = r.pick(CUTFAM), g = cvSym(r), P = fam.poly.map(g), G = fam.given.map(g), a = r.pick([4, 6, 8, 10]);
    const mid = P.map((p) => (p.some((v) => v === 0.5) ? p : null)), isMid = fam.given[0].some((v) => v === 0.5);
    const names = ['M', 'N', 'L'];
    const cut = P.map((p) => { if (!isMid) return cvName(p); const gi = G.findIndex((q) => q[0] === p[0] && q[1] === p[1] && q[2] === p[2]); return { p, n: gi >= 0 ? names[gi] : '', dx: 9, dy: -6 }; });
    let q;
    if (!isMid) q = `右の図の立方体（1 辺 ${a} cm）を，3 点 ${G.map(cvName).join('，')} を通る平面で切ります。切り口の形は何ですか。`;
    else q = `右の図の立方体（1 辺 ${a} cm）で，辺 ${cvEdgeName(G[0])}，辺 ${cvEdgeName(G[1])}，辺 ${cvEdgeName(G[2])} の中点をそれぞれ M，N，L とします。この 3 点を通る平面で立方体を切ったとき，切り口の形は何ですか。`;
    const ex = fam.id === 'tri' ? `3 点 ${G.map(cvName).join('，')} のどの 2 点も，立方体の同じ面の上にあり，その面の対角線で結ばれる。\n${fam.why}。` : fam.id === 'rect' ? (() => { const [p0, p1, p2, p3] = P.map(cvName); return `辺 ${p1}${p2} と辺 ${p0}${p3} は，立方体の平行な辺。\n平面は 辺 ${p1}${p2} と点 ${p0} で決まるから，点 ${p0} を通り辺 ${p1}${p2} に平行な辺 ${p0}${p3} もふくむ。\nよって，3 点 ${G.map(cvName).join('，')} を通る平面は点 ${p3} も通る。\n切り口は四角形 ${p0}${p1}${p2}${p3} で，辺 ${p0}${p3} と辺 ${p1}${p2} は平行で長さが等しい。\n辺 ${p0}${p3} は ${p0}${p1} をふくむ面に垂直だから $\\angle ${p3}${p0}${p1}=90°$ で，長方形。\n辺 ${p1}${p2} は ${a} cm，辺 ${p0}${p1} は面の対角線で $${a}\\sqrt{2}$ cm。長さがちがうので，正方形ではない。`; })() : fam.id === 'square' ? (() => { const ax = [0, 1, 2].find((i) => G.every((p) => p[i] === 0.5)), fc = ['ABCD', 'EFGH', 'ABFE', 'DCGH', 'ADHE', 'BCGF'].find((s) => s.split('').every((ch) => CV[ch][ax] === 0)); return `3 点 ${names.join('，')} は，どれも辺の中点で，面 ${fc} から同じ高さ（${a / 2} cm）にある。\nだから，この 3 点を通る平面は 面 ${fc} に平行で，切り口は面と合同な 1 辺 ${a} cm の正方形になる。`; })() : `切り口の頂点は，辺 ${P.map(cvEdgeName).join('，')} の中点 ${P.length} つ。\nとなり合う頂点を結ぶ線は，各面の上にあって，その面の対角線の半分（$${a / 2}\\sqrt{2}$ cm）にあたる。\n${fam.why}。`;
    return { q, a: fam.ans, e: `【考え方】切り口の辺の長さと向きを調べて，どんな形かを考える。\n${ex}\nよって ${fam.ans}`, fig: { t: 'cuboid', p: { a: 6, b: 6, c: 6, vl: '1', cut }, sc: 0.95 }, spec: { fam: fam.id, given: G, a } };
  } });

/* ---- 立方体・直方体のかどを切り取る（三角すいの体積） ---- */
T({ id: 'kukan_cut_vol', kind: 'block', unit: 'kukan', name: 'かどを切り取った三角すいの体積', level: 3, kw: '立方体 直方体 切断 三角すい 体積 かど 切り口 入試',
  gen(r) {
    const cube = r.chance(0.55), Vt = r.pick(Object.keys(CV)), vp = CV[Vt];
    const nb = [0, 1, 2].map((k) => { const q = vp.slice(); q[k] = 1 - q[k]; return q; });
    const dims = cube ? (() => { const a = r.pick([4, 6, 8, 12]); return [a, a, a]; })() : r.shuffle(r.pick([[6, 4, 3], [6, 4, 2], [8, 6, 3], [6, 5, 4], [4, 3, 2], [10, 6, 3]]));
    const [a, b, c] = dims, Vtot = a * b * c, tet = F(Vtot, 6), rest = F(Vtot).sub(tet);
    const names = nb.map(cvName);
    const fig = { t: 'cuboid', p: cube ? { a: 6, b: 6, c: 6, vl: '1', cut: names, la: a + 'cm' } : { a: dims[0], b: dims[1], c: dims[2], vl: '1', cut: names, la: a + 'cm', lb: b + 'cm', lc: c + 'cm' }, sc: 0.95 };
    return {
      instr: `右の図の${cube ? `立方体（1 辺 ${a} cm）` : '直方体'}を，3 点 ${names.join('，')} を通る平面で切って，頂点 ${Vt} をふくむ立体を切り取ります。次の問いに答えなさい。`,
      fig,
      items: [
        { q: '切り口の形を答えなさい。', a: cube ? '正三角形' : '三角形',
          e: cube ? `【考え方】切り口の 3 辺の長さを比べる。\n切り口の 3 辺 ${names[0]}${names[1]}，${names[1]}${names[2]}，${names[2]}${names[0]} は，どれも立方体の面の対角線である。\n立方体の面は合同な正方形だから，対角線の長さは等しい。\nよって 正三角形` : `【考え方】切り口の 3 辺の長さを比べる。\n切り口の 3 辺は，それぞれ長さのちがう長方形の面の対角線である。\n3 辺の長さがすべてちがうので，正三角形ではない。\nよって 三角形`, sp: 8, pts: 4 },
        { q: `切り取られる立体（頂点 ${Vt} をふくむ三角すい）の体積を求めなさい。`, a: `$${tx(tet)}$ cm³`, e: `【考え方】頂点 ${Vt} から出る 3 辺は，たがいに垂直で，長さは ${a} cm，${b} cm，${c} cm。\n底面を直角三角形とみて，三角すいの体積 $\\frac{1}{3}\\times$ 底面積 $\\times$ 高さ を求める。\n底面積は $\\frac{1}{2}\\times ${a}\\times ${b}=${tx(F(a * b, 2))}$，高さは ${c} cm だから\n$\\frac{1}{3}\\times ${tx(F(a * b, 2))}\\times ${c}=${tx(tet)}$\nよって $${tx(tet)}$ cm³`, sp: 16, pts: 6 },
        { q: '残りの立体の体積を求めなさい。', a: `$${tx(rest)}$ cm³`, e: `【考え方】残りの立体の体積は，全体の体積から切り取った三角すいの体積をひく。\n全体は $${a}\\times ${b}\\times ${c}=${a * b * c}$\n切り取った三角すいは $${tx(tet)}$\n$${a * b * c}-${tx(tet)}=${tx(rest)}$\nよって $${tx(rest)}$ cm³`, sp: 14, pts: 5 },
      ],
      spec: { cube, dims, Vt, names },
    };
  } });

/* ---- 立方体の展開図 ---- */
const netKey = (cells) => cells.map((c) => c.join(',')).sort().join(';');
const netNorm = (cells) => { const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])); return cells.map((c) => [c[0] - mx, c[1] - my]); };
const netSyms = (cells) => { const out = []; let cur = cells; for (let f = 0; f < 2; f++) { for (let k = 0; k < 4; k++) { cur = cur.map(([x, y]) => [-y, x]); out.push(netNorm(cur)); } cur = cur.map(([x, y]) => [-x, y]); } return out; };
const netCanon = (cells) => netSyms(cells).map(netKey).sort()[0];
/* さいころを展開図の上で転がして，各マスに触れる面（0〜5）を調べる。0-1，2-3，4-5 が向かい合う面 */
function netFaces(cells) {
  const key = (c) => c[0] + ',' + c[1], pos = new Map(cells.map((c, i) => [key(c), i])), face = new Array(cells.length).fill(-1);
  const roll = (s, dx, dy) => {
    const n = { b: s.b, t: s.t, n: s.n, s: s.s, e: s.e, w: s.w };
    if (dx === 1) { n.b = s.e; n.e = s.t; n.t = s.w; n.w = s.b; } else if (dx === -1) { n.b = s.w; n.w = s.t; n.t = s.e; n.e = s.b; }
    else if (dy === 1) { n.b = s.n; n.n = s.t; n.t = s.s; n.s = s.b; } else { n.b = s.s; n.s = s.t; n.t = s.n; n.n = s.b; }
    return n;
  };
  const st = { b: 0, t: 1, n: 2, s: 3, e: 4, w: 5 }, q = [[0, st]]; face[0] = 0;
  while (q.length) {
    const [i, s] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const j = pos.get(key([cells[i][0] + dx, cells[i][1] + dy]));
      if (j === undefined || face[j] >= 0) continue;
      const ns = roll(s, dx, dy); face[j] = ns.b; q.push([j, ns]);
    }
  }
  return face;
}
const netIsCube = (cells) => { const f = netFaces(cells); return f.every((v) => v >= 0) && new Set(f).size === 6; };
const netOpp = (a, b) => (a >> 1) === (b >> 1) && a !== b;
function netRandom(r) {
  const cells = [[0, 0]], has = (c) => cells.some((d) => d[0] === c[0] && d[1] === c[1]);
  while (cells.length < 6) { const b = r.pick(cells), d = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), c = [b[0] + d[0], b[1] + d[1]]; if (!has(c)) cells.push(c); }
  return netNorm(cells);
}
const netRandSym = (r, cells) => r.pick(netSyms(cells));
T({ id: 'kukan_net_cube', unit: 'kukan', name: '立方体の展開図', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 5, kw: '立方体 展開図 組み立てる 向かい合う面 平行な面',
  gen(r) {
    if (r.chance(0.55)) {
      const nets = tryUntil(() => {
        const l = [], seen = new Set();
        let guard = 0; while (l.length < 4 && guard++ < 400) { const c = netRandom(r), k = netCanon(c); if (seen.has(k)) continue; const w = Math.max(...c.map((p) => p[0])), h = Math.max(...c.map((p) => p[1])); if (w > 3 || h > 3) continue; seen.add(k); l.push(c); }
        return l;
      }, (l) => l.length === 4 && l.filter(netIsCube).length >= 1 && l.filter(netIsCube).length <= 3);
      const disp = nets.map((c) => netRandSym(r, c)), objs = [], cw = 5.0, ch = 5.0;
      disp.forEach((c, i) => {
        const ox = 0.6 + (i % 2) * cw, oy = 0.5 + (1 - Math.floor(i / 2)) * ch + 0.7;
        c.forEach(([x, y]) => objs.push(DK.poly([[ox + x, oy + y], [ox + x + 1, oy + y], [ox + x + 1, oy + y + 1], [ox + x, oy + y + 1]], [], 'soft')));
        objs.push(DK.txt([ox + 1.9, oy - 0.65], HLAB[i], { sz: 16 }));
      });
      const ok = disp.map((c, i) => (netIsCube(c) ? HLAB[i] : null)).filter(Boolean);
      const why = (c) => {
        const has = (x, y) => c.some((p) => p[0] === x && p[1] === y), Hm = Math.max(...c.map((p) => p[1])) + 1;
        if (c.some(([x, y]) => [0, 1, 2, 3, 4].every((d) => has(x + d, y)) || [0, 1, 2, 3, 4].every((d) => has(x, y + d)))) return '5 つの正方形が 1 列にならんでいる。4 つの面で 1 まわりするので，5 つ目が 1 つ目に重なって';
        if (c.some(([x, y]) => has(x + 1, y) && has(x, y + 1) && has(x + 1, y + 1))) return '4 つの正方形が 2×2 に集まり（頂点に面が 4 つ。立方体は 3 つ），4 つ目が 1 つ目に重なって';
        const f = netFaces(c);
        for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) if (f[i] === f[j]) { const nm = (p) => `左から ${p[0] + 1} 列め，上から ${Hm - p[1]} 行めのます`; return `${nm(c[i])}と${nm(c[j])}は，折りたたむと立方体の同じ面にきて重なって`; }
        return '同じ位置に面が重なって';
      };
      const lines = disp.map((c, i) => (netIsCube(c) ? `${HLAB[i]}：6 つの面がちょうど 1 つずつ重ならずに折りたためるので，立方体になる。` : `${HLAB[i]}：${why(c)}，立方体にならない。`));
      return { q: '次のア〜エの展開図のうち，組み立てると立方体になるものをすべて選びなさい。', a: ok.join('，'), e: `【考え方】展開図を折りたたんで，6 つの面が重ならずに立方体の 6 つの面になるかを調べる。\n${lines.join('\n')}\nよって ${ok.join('，')}`, fig: DK.fig(2 * cw + 0.4, 2 * ch + 0.8, 21, objs), spec: { nets: disp, ok } };
    }
    const base = tryUntil(() => netRandom(r), (c) => netIsCube(c) && Math.max(...c.map((p) => p[0])) <= 3 && Math.max(...c.map((p) => p[1])) <= 3);
    const c = netRandSym(r, base), f = netFaces(c), lab = r.shuffle(['ア', 'イ', 'ウ', 'エ', 'オ', 'カ']), objs = [];
    const W = Math.max(...c.map((p) => p[0])) + 1, H = Math.max(...c.map((p) => p[1])) + 1, ox = 0.9, oy = 0.9;
    c.forEach(([x, y], i) => { objs.push(DK.poly([[ox + x, oy + y], [ox + x + 1, oy + y], [ox + x + 1, oy + y + 1], [ox + x, oy + y + 1]], [], 'soft')); objs.push(DK.txt([ox + x + 0.5, oy + y + 0.3], lab[i], { sz: 16 })); });
    const k = r.int(0, 5), opp = f.findIndex((v) => netOpp(v, f[k]));
    const has = (x, y) => c.findIndex((p) => p[0] === x && p[1] === y), dxk = c[opp][0] - c[k][0], dyk = c[opp][1] - c[k][1];
    const mid = (Math.abs(dxk) === 2 && dyk === 0) ? has(c[k][0] + dxk / 2, c[k][1]) : (Math.abs(dyk) === 2 && dxk === 0) ? has(c[k][0], c[k][1] + dyk / 2) : -1;
    const adj = c.map((p, j) => (j !== k && Math.abs(p[0] - c[k][0]) + Math.abs(p[1] - c[k][1]) === 1 ? lab[j] : null)).filter(Boolean);
    const perp = c.map((p, j) => (j !== k && j !== opp ? lab[j] : null)).filter(Boolean);
    const prev = new Map([[k, -1]]), bq = [k]; while (bq.length) { const u = bq.shift(); c.forEach((p, j) => { if (!prev.has(j) && Math.abs(p[0] - c[u][0]) + Math.abs(p[1] - c[u][1]) === 1) { prev.set(j, u); bq.push(j); } }); }
    const path = []; for (let u = opp; u !== -1; u = prev.get(u)) path.unshift(u);
    const ex = mid >= 0 ? `面${lab[k]}，面${lab[mid]}，面${lab[opp]} は一直線にならんでいる。\n一直線にならぶ 3 つの面では，両はしの面が向かい合う。` : `面${lab[k]}を底にして折りたたむと，面${lab[k]}に辺でつながる ${adj.join('，')} は立ち上がって側面になる。\n${path.slice(2, -1).map((j, i) => `面${lab[j]}は 面${lab[path[i + 1]]} につながり，横にまわりこんで側面になる。\n`).join('')}面${lab[opp]}は 側面の 面${lab[path[path.length - 2]]} の上のふちにつながるから，まわりの 4 つの側面（${perp.join('，')}）の上にくるふたになる。\n面${lab[k]}が底，面${lab[opp]}がふた。`;
    return { q: `右の展開図を組み立てて立方体をつくるとき，面${lab[k]}と向かい合う面（平行な面）はどれですか。`, a: `面${lab[opp]}`, e: `【考え方】展開図を折りたたんで，どの面とどの面が向かい合うかを調べる。\n${ex}\nよって 面${lab[opp]}`, fig: DK.fig(W + 1.8, H + 1.8, Math.floor(200 / (W + 1.8)), objs), spec: { cells: c, lab, k, opp } };
  } });

/* ---- 円すいの展開図（側面のおうぎ形から底面の半径・表面積） ---- */
const CONENET = [[12, 120, 4], [12, 90, 3], [12, 60, 2], [9, 120, 3], [8, 90, 2], [6, 120, 2], [6, 180, 3], [16, 90, 4], [8, 180, 4], [12, 150, 5], [12, 180, 6], [15, 120, 5], [9, 240, 6], [10, 144, 4], [10, 72, 2]];
T({ id: 'kukan_net_cone', kind: 'block', unit: 'kukan', name: '円すいの展開図（側面のおうぎ形から）', level: 3, kw: '円すい 展開図 おうぎ形 中心角 底面の半径 側面積 表面積 母線 入試',
  gen(r) {
    const [l, th, rr] = r.pick(CONENET), Rd = 4, rd = Rd * th / 360, x0 = Rd + 1, yc = Rd + 0.9;
    const cx = x0 + Rd + rd + 0.6, W = cx + rd + 0.9, Hh = 2 * Rd + 1.8, half = th / 2;
    const fig = DK.fig(W, Hh, Math.max(11, Math.floor(215 / W)), [
      DK.sect([x0, yc], Rd, -half, half, { fill: 'soft' }), DK.pt([x0, yc], th > 180 ? '' : 'O', 'w'),
      DK.circ([cx, yc], rd, { fill: 'soft' }), DK.txt([cx, yc], '底面', { sz: 13 }),
      DK.dim([x0, yc], [x0 + Rd * Math.cos(rad(half)), yc + Rd * Math.sin(rad(half))], `${l} cm`, -0.7), DK.txt([x0 + 1.7, yc + 0.05], `${th}°`, { sz: 14 }),
    ]);
    return {
      instr: `右の図は，円すいの展開図です。側面になるおうぎ形の半径は ${l} cm，中心角は $${th}°$ です。次の問いに答えなさい。円周率は $\\pi$ とします。`, fig,
      items: [
        { q: '底面の円の半径を求めなさい。', a: `${rr} cm`, e: `【考え方】底面の円周は，側面のおうぎ形の弧の長さに等しい。\n底面の半径を $r$ cm とすると\n$2\\pi r=2\\pi\\times ${l}\\times\\frac{${th}}{360}$\n両辺を $2\\pi$ でわって $r=${l}\\times\\frac{${th}}{360}=${rr}$\nよって ${rr} cm`, sp: 16, pts: 6 },
        { q: '側面積を求めなさい。', a: `$${piTx(F(l * l * th, 360))}$ cm²`, e: `【考え方】側面はおうぎ形。面積は 円の面積×$\\frac{\\text{中心角}}{360}$ で求める。\n半径 ${l} cm の円の面積は $\\pi\\times ${l}^{2}=${l * l}\\pi$\n$${l * l}\\pi\\times\\frac{${th}}{360}=${piTx(F(l * l * th, 360))}$\n（底面の半径 ${rr} cm を使って $\\pi\\times ${l}\\times ${rr}=${l * rr}\\pi$ としても同じ）\nよって $${piTx(F(l * l * th, 360))}$ cm²`, sp: 14, pts: 5 },
        { q: '表面積を求めなさい。', a: `$${piTx(F(l * l * th, 360).add(rr * rr))}$ cm²`, e: `【考え方】表面積は，側面積＋底面積。\n側面積は前の問いより $${piTx(F(l * l * th, 360))}$ cm²\n底面積は，半径 ${rr} cm の円だから $\\pi\\times ${rr}^{2}=${rr * rr}\\pi$\n$${piTx(F(l * l * th, 360))}+${rr * rr}\\pi=${piTx(F(l * l * th, 360).add(rr * rr))}$\nよって $${piTx(F(l * l * th, 360).add(rr * rr))}$ cm²`, sp: 14, pts: 5 },
      ], spec: { l, th, rr },
    };
  } });

/* ---- 三角柱・正四角すいの辺や面の位置関係（座標で判定） ---- */
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] };
const v3zero = (a) => Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) < 1e-9;
const SOLIDS = {
  prism: { V: { A: [0, 0, 0], B: [2, 0, 0], C: [0, 0, 3], D: [0, 4, 0], E: [2, 4, 0], F: [0, 4, 3] }, E: ['AB', 'BC', 'CA', 'DE', 'EF', 'FD', 'AD', 'BE', 'CF'], F: ['ABC', 'DEF', 'ABED', 'ACFD', 'BCFE'], name: '三角柱', fig: { t: 'triprism', p: { a: 4, b: 3, vl: '1' }, sc: 0.95 } },
  pyramid: { V: { A: [0, 0, 0], B: [2, 0, 0], C: [2, 2, 0], D: [0, 2, 0], P: [1, 1, 2] }, E: ['PA', 'PB', 'PC', 'PD', 'AB', 'BC', 'CD', 'DA'], F: ['ABCD', 'PAB', 'PBC', 'PCD', 'PDA'], name: '正四角すい', fig: { t: 'pyramid', p: { a: 6, h: 6 }, sc: 0.95 } },
};
function relEngine(S) {
  const V = S.V, dir = (e) => v3.sub(V[e[1]], V[e[0]]), pl = (f) => { const n = v3.cross(v3.sub(V[f[1]], V[f[0]]), v3.sub(V[f[2]], V[f[0]])); return { n, p: V[f[0]] }; };
  const share = (e, g) => e[0] === g[0] || e[0] === g[1] || e[1] === g[0] || e[1] === g[1];
  const onPl = (P, pn) => Math.abs(v3.dot(pn.n, v3.sub(P, pn.p))) < 1e-9;
  return {
    par: (e, g) => e !== g && v3zero(v3.cross(dir(e), dir(g))),
    skew: (e, g) => { const c = v3.cross(dir(e), dir(g)); return !v3zero(c) && Math.abs(v3.dot(v3.sub(V[g[0]], V[e[0]]), c)) > 1e-9; },
    perpX: (e, g) => e !== g && share(e, g) && Math.abs(v3.dot(dir(e), dir(g))) < 1e-9,
    epar: (e, f) => { const q = pl(f); return Math.abs(v3.dot(dir(e), q.n)) < 1e-9 && !onPl(V[e[0]], q); },
    eperp: (e, f) => v3zero(v3.cross(dir(e), pl(f).n)),
    fpar: (f, g) => f !== g && v3zero(v3.cross(pl(f).n, pl(g).n)),
    fperp: (f, g) => f !== g && Math.abs(v3.dot(pl(f).n, pl(g).n)) < 1e-9,
  };
}
T({ id: 'kukan_position_solid', unit: 'kukan', name: '三角柱・角すいの辺や面の位置関係', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 8, pts: 4, kw: '平行 垂直 ねじれの位置 辺 面 三角柱 正四角すい 位置関係',
  gen(r) {
    const key = r.pick(['prism', 'prism', 'pyramid']), S = SOLIDS[key], eng = relEngine(S);
    const kinds = key === 'prism' ? ['par', 'skew', 'perp', 'epar', 'eperp', 'fpar', 'fperp'] : ['par', 'skew', 'perp', 'epar'];
    const o = tryUntil(() => {
      const kind = r.pick(kinds), e = r.pick(S.E), f = r.pick(S.F);
      let list, q;
      const E = (l) => l.map((x) => '辺' + x).join('，'), Fc = (l) => l.map((x) => '面' + x).join('，');
      if (kind === 'par') { list = S.E.filter((g) => eng.par(e, g)); q = `辺 ${e} に平行な辺をすべて答えなさい。`; }
      else if (kind === 'skew') { list = S.E.filter((g) => eng.skew(e, g)); q = `辺 ${e} とねじれの位置にある辺をすべて答えなさい。`; }
      else if (kind === 'perp') { list = S.E.filter((g) => eng.perpX(e, g)); q = `辺 ${e} と垂直に交わる辺をすべて答えなさい。`; }
      else if (kind === 'epar') { list = S.F.filter((g) => eng.epar(e, g)); q = `辺 ${e} に平行な面をすべて答えなさい。`; }
      else if (kind === 'eperp') { list = S.F.filter((g) => eng.eperp(e, g)); q = `辺 ${e} に垂直な面をすべて答えなさい。`; }
      else if (kind === 'fpar') { list = S.F.filter((g) => eng.fpar(f, g)); q = `面 ${f} に平行な面を答えなさい。`; }
      else { list = S.F.filter((g) => eng.fperp(f, g)); q = `面 ${f} に垂直な面をすべて答えなさい。`; }
      const isFace = ['epar', 'eperp', 'fpar', 'fperp'].includes(kind);
      return { kind, e, f, list, q, a: isFace ? Fc(list) : E(list) };
    }, (v) => v.list.length >= 1);
    const { kind: kd, e: ee, f: ff, list: lst } = o, Ev = (l) => l.map((x) => '辺' + x).join('，'), has = (g, p) => g.indexOf(p) >= 0;
    const meet = S.E.filter((g) => g !== ee && (has(g, ee[0]) || has(g, ee[1]))), parl = S.E.filter((g) => eng.par(ee, g)), lat = key === 'prism' ? ['AD', 'BE', 'CF'] : ['PA', 'PB', 'PC', 'PD'];
    let ex;
    if (kd === 'par') ex = `【考え方】平行な辺は，同じ向きにのびる辺。\n${key === 'prism' ? (lat.includes(ee) ? '三角柱の 3 本の側面の辺 AD，BE，CF は，底面に垂直で，たがいに平行。' : '2 つの底面は平行で，向かい合う辺（対応する辺）どうしが平行。') : '底面は正方形だから，向かい合う辺が平行。'}`;
    else if (kd === 'skew') ex = `【考え方】ねじれの位置は，平行でなく，交わらない 2 つの辺。\n辺 ${ee} と交わる辺は ${Ev(meet)}。\n${parl.length ? `平行な辺は ${Ev(parl)}。` : `辺 ${ee} に平行な辺はない。`}\nこれらと辺 ${ee} 自身をのぞいた辺が，ねじれの位置にある。`;
    else if (kd === 'perp') {
      const lt = lst.filter((g) => lat.includes(g)), bs = lst.filter((g) => !lat.includes(g)), vx = bs.length ? (has(bs[0], ee[0]) ? ee[0] : ee[1]) : '', parts = [];
      if (key === 'prism' && lat.includes(ee)) parts.push(`辺 ${ee} は底面に垂直（側面は長方形）だから，端点で交わる底面の辺 ${Ev(lst)} と直角に交わる。`);
      else {
        if (lt.length) parts.push(`側面は長方形だから，辺 ${ee} と同じ側面にあって頂点で交わる ${Ev(lt)} は，辺 ${ee} と直角に交わる。`);
        if (bs.length) parts.push(key === 'prism' ? `底面の三角形は，頂点 ${vx} の角が直角だから，頂点 ${vx} で交わる ${Ev(bs)} も，辺 ${ee} と直角に交わる。` : `底面は正方形で，となり合う辺は直角に交わるから，${Ev(bs)} が辺 ${ee} と直角に交わる。`);
      }
      ex = `【考え方】垂直に交わる辺は，端点を共有する辺のうち，直角になるもの。\n辺 ${ee} と交わる辺は ${Ev(meet)}。\n${parts.join('\n')}`;
    }
    else if (kd === 'epar') ex = `【考え方】辺 ${ee} が面とふれず，面と平行な辺をもつなら，辺 ${ee} は面に平行。\n辺 ${ee} の両はしの頂点 ${ee[0]}，${ee[1]} をふくまない面を調べる。\n${lst.map((g) => `面${g}は，辺 ${ee} と平行な辺 ${S.E.filter((x) => x !== ee && eng.par(ee, x) && x.split('').every((p) => has(g, p)))[0] || ''} をふくむ`).join('，')}ので平行。`;
    else if (kd === 'eperp') ex = `【考え方】直線が，平面上の交わる 2 直線に垂直なら，その平面に垂直。\n${lst.map((g) => { const p = has(g, ee[0]) ? ee[0] : ee[1], es = S.E.filter((x) => has(x, p) && x.split('').every((c) => has(g, c))); return `面${g}：頂点 ${p} を通る辺 ${es[0]}，${es[1]} が辺 ${ee} と垂直`; }).join('\n')}`;
    else if (kd === 'fpar') ex = '【考え方】三角柱の 2 つの底面（三角形）は，向かい合っていて平行である。\n側面どうしは，辺で交わるので平行ではない。';
    else ex = `【考え方】面と面が直角に交わるものを探す。\n${ff === 'ABC' || ff === 'DEF' ? '柱体の底面と側面は垂直に交わる。' : (ff === 'ABED' || ff === 'ACFD' ? '側面は 2 つの底面と垂直に交わる。また，底面の ∠A が直角だから，側面 ABED と ACFD も垂直に交わる。' : '側面は 2 つの底面と垂直に交わる。面 BCFE は，ほかの側面とは垂直ではない。')}`;
    return { q: `右の${S.name}について，${o.q}`, a: o.a, e: `${ex}\nよって ${o.a}`, fig: S.fig, spec: { solid: key, kind: o.kind, e: o.e, f: o.f, list: o.list } };
  } });

/* ---- 正四角すいの表面積・体積（斜高つき） ---- */
T({ id: 'kukan_pyramid_surf', kind: 'block', unit: 'kukan', name: '正四角すいの表面積と体積（斜高つき）', level: 2, kw: '正四角すい 表面積 体積 斜高 側面 二等辺三角形',
  gen(r) {
    const [a, h, sl] = r.pick([[6, 4, 5], [8, 3, 5], [12, 8, 10], [10, 12, 13], [16, 6, 10], [18, 12, 15], [24, 5, 13]]);
    return {
      instr: `右の図は，底面が 1 辺 ${a} cm の正方形で，側面がすべて合同な二等辺三角形の正四角すいです。高さは ${h} cm，側面の三角形の底辺 ${a} cm に対する高さ（斜高）は ${sl} cm です。次の問いに答えなさい。`,
      fig: { t: 'pyramid', p: { a, h, la: a + 'cm', lh: h + 'cm', ls: sl + 'cm' }, sc: 0.95 },
      items: [
        { q: '表面積を求めなさい。', a: `$${2 * a * sl + a * a}$ cm²`, e: `【考え方】表面積は 側面積＋底面積。側面は，底辺 ${a} cm，高さ（斜高）${sl} cm の合同な三角形が 4 つ。\n側面積：$\\frac{1}{2}\\times ${a}\\times ${sl}\\times 4=${2 * a * sl}$\n底面積：$${a}\\times ${a}=${a * a}$\n表面積：$${2 * a * sl}+${a * a}=${2 * a * sl + a * a}$\n【注意】三角形の高さは，すい体の高さ ${h} cm ではなく，斜高 ${sl} cm を使う。\nよって $${2 * a * sl + a * a}$ cm²`, sp: 16, pts: 6 },
        { q: '体積を求めなさい。', a: `$${a * a * h / 3}$ cm³`, e: `【考え方】すい体の体積は $\\frac{1}{3}$×底面積×高さ。高さは ${h} cm（斜高 ${sl} cm ではない）。\n底面積は $${a}\\times ${a}=${a * a}$\n$\\frac{1}{3}\\times ${a * a}\\times ${h}=${a * a * h / 3}$\nよって $${a * a * h / 3}$ cm³`, sp: 12, pts: 5 },
      ], spec: { a, h, sl },
    };
  } });

/* ---- L 字形を底面とする柱（体積・表面積） ---- */
T({ id: 'kukan_prism_L', kind: 'block', unit: 'kukan', name: 'L 字形の底面をもつ柱の体積と表面積', level: 3, kw: '柱体 体積 表面積 L字 底面積 角柱 入試 見取図',
  gen(r) {
    const W = r.pick([6, 8]), Hh = r.pick([6, 8]), t1 = r.pick([2, 3]), t2 = r.pick([2, 3]), dep = r.pick([3, 4, 5]);
    const S = W * Hh - (W - t2) * (Hh - t1), per = 2 * (W + Hh), k = 0.5, dx = k * dep * 0.95, dy = k * dep * 0.62;
    const ox = 1.5, oy = 1.2, P = [[0, 0], [W, 0], [W, t1], [t2, t1], [t2, Hh], [0, Hh]].map((p) => [p[0] + ox, p[1] + oy]), Q = P.map((p) => [p[0] + dx, p[1] + dy]);
    const objs = [DK.poly(P, [], 'soft', { w: 1.8 })];
    const vis = P.map((p, i) => { const q = P[(i + 1) % 6], n = [q[1] - p[1], -(q[0] - p[0])]; return n[0] * dx + n[1] * dy > 1e-9; });
    for (let i = 0; i < 6; i++) { objs.push(DK.seg(Q[i], Q[(i + 1) % 6], vis[i] ? { w: 1.7 } : { dash: true, w: 1.2 })); objs.push(DK.seg(P[i], Q[i], vis[(i + 5) % 6] || vis[i] ? { w: 1.7 } : { dash: true, w: 1.2 })); }
    objs.push(DK.dim(P[0], P[1], `${W} cm`, 0.8), DK.dim(P[0], P[5], `${Hh} cm`, -0.8), DK.dim(Q[1], Q[2], `${t1} cm`, 0.7), DK.dim(Q[5], Q[4], `${t2} cm`, -0.7), DK.dim(P[5], Q[5], `${dep} cm`, -0.55));
    const w = W + dx + 4.2, h = Hh + dy + 3.4, u = Math.max(12, Math.min(22, Math.floor(225 / w)));
    return {
      instr: `右の図は，L 字形を底面とする柱（四角柱を組み合わせた形）の見取図です。次の問いに答えなさい。`, fig: DK.fig(w, h, u, objs),
      items: [
        { q: '底面積を求めなさい。', a: `$${S}$ cm²`, e: `【考え方】L 字形を，縦 ${Hh} cm，横 ${W} cm の大きい長方形から，欠けた長方形をひいたものと考える。\n欠けた部分は，横 $${W}-${t2}=${W - t2}$ cm，縦 $${Hh}-${t1}=${Hh - t1}$ cm の長方形。\n$${W}\\times ${Hh}-${W - t2}\\times ${Hh - t1}=${W * Hh}-${(W - t2) * (Hh - t1)}=${S}$\nよって $${S}$ cm²`, sp: 14, pts: 5 },
        { q: '体積を求めなさい。', a: `$${S * dep}$ cm³`, e: `【考え方】柱体の体積は 底面積×高さ。この柱の高さは ${dep} cm。\n底面積は前の問いより ${S} cm² だから\n$${S}\\times ${dep}=${S * dep}$\nよって $${S * dep}$ cm³`, sp: 10, pts: 4 },
        { q: '表面積を求めなさい。', a: `$${2 * S + per * dep}$ cm²`, e: `【考え方】表面積は 底面積×2＋側面積。側面積は 底面のまわりの長さ×高さ。\nL 字形のまわりの長さは，縦 ${Hh} cm 横 ${W} cm の長方形のまわりの長さと同じで $2\\times(${W}+${Hh})=${per}$ cm\n側面積：$${per}\\times ${dep}=${per * dep}$\n底面積×2：$${S}\\times 2=${2 * S}$\n表面積：$${per * dep}+${2 * S}=${2 * S + per * dep}$\nよって $${2 * S + per * dep}$ cm²`, sp: 18, pts: 6 },
      ], spec: { W, Hh, t1, t2, dep },
    };
  } });

/* ---- 回転体（階段形・長方形から三角形をのぞく） ---- */
T({ id: 'kukan_rotate3', unit: 'kukan', name: '回転体の体積（階段形・くりぬき形）', level: 3, instr: VOLP, grid: 1, sp: 22, pts: 7, kw: '回転体 体積 円柱 円すい 階段 軸 入試 1回転',
  gen(r) {
    const ox = 2.2, oy = 1.1;
    if (r.chance(0.6)) {
      const A = r.pick([3, 4, 5, 6]), B = r.pick([2, 3].filter((v) => v < A)), h1 = r.pick([2, 3, 4]), h2 = r.pick([2, 3, 4]), Ht = h1 + h2;
      const P = [[0, 0], [A, 0], [A, h1], [B, h1], [B, Ht], [0, Ht]].map((p) => [p[0] + ox, p[1] + oy]);
      const objs = [DK.poly(P, [], 'gray', { w: 1.8 }), DK.seg([ox, oy - 0.7], [ox, oy + Ht + 0.9], { dash: true }), DK.txt([ox - 0.7, oy + Ht + 0.7], '軸', { sz: 14 }),
        DK.dim(P[0], P[1], `${A} cm`, 0.7), DK.dim(P[1], P[2], `${h1} cm`, 0.6), DK.dim(P[5], P[4], `${B} cm`, -0.6), DK.dim(P[3], P[4], `${h2} cm`, 0.6)];
      const w = A + ox + 3.4, h = Ht + oy + 2.2, u = Math.max(12, Math.min(24, Math.floor(215 / w)));
      return { q: '右の図の色をつけた図形を，直線（軸）のまわりに 1 回転させてできる立体の体積を求めなさい。', a: `$${A * A * h1 + B * B * h2}\\pi$ cm³`, e: `【考え方】軸のまわりに 1 回転させると，図形の各部分が円柱になる。2 つの円柱を重ねた立体と考える。\n下の円柱：半径 ${A} cm，高さ ${h1} cm だから $\\pi\\times ${A}^{2}\\times ${h1}=${A * A * h1}\\pi$\n上の円柱：半径 ${B} cm，高さ ${h2} cm だから $\\pi\\times ${B}^{2}\\times ${h2}=${B * B * h2}\\pi$\n体積の和は $${A * A * h1}\\pi+${B * B * h2}\\pi=${A * A * h1 + B * B * h2}\\pi$\nよって $${A * A * h1 + B * B * h2}\\pi$ cm³`, fig: DK.fig(w, h, u, objs), spec: { kind: 'step', A, B, h1, h2 } };
    }
    const a = r.pick([2, 3, 4, 5, 6]), h = r.pick([3, 4, 5, 6]), P = [[0, 0], [a, 0], [a, h]].map((p) => [p[0] + ox, p[1] + oy]);
    const objs = [DK.poly(P, ['A', 'B', 'C'], 'gray', { w: 1.8 }), DK.seg([ox, oy - 0.7], [ox, oy + h + 0.9], { dash: true }), DK.txt([ox - 0.7, oy + h + 0.7], '軸', { sz: 14 }), DK.dim(P[0], P[1], `${a} cm`, 0.7), DK.dim(P[1], P[2], `${h} cm`, 0.6)];
    const w = a + ox + 3.4, hh = h + oy + 2.2, u = Math.max(12, Math.min(24, Math.floor(215 / w)));
    return { q: '右の直角三角形 ABC を，頂点 A を通り辺 BC に平行な直線（軸）のまわりに 1 回転させてできる立体の体積を求めなさい。', a: `$${piTx(F(2 * a * a * h, 3))}$ cm³`, e: `【考え方】辺 BC は円柱の側面，辺 AB は円柱の底面になり，辺 AC は円すいの側面になる。\nしたがって，円柱から，A を頂点とする円すいをのぞいた形になる。\n円柱：半径 ${a} cm，高さ ${h} cm だから $\\pi\\times ${a}^{2}\\times ${h}=${a * a * h}\\pi$\nのぞく円すい：頂点 A，底面の半径 ${a} cm，高さ ${h} cm だから $\\frac{1}{3}\\times\\pi\\times ${a}^{2}\\times ${h}=${piTx(F(a * a * h, 3))}$\n$${a * a * h}\\pi-${piTx(F(a * a * h, 3))}=${piTx(F(2 * a * a * h, 3))}$\nよって $${piTx(F(2 * a * a * h, 3))}$ cm³`, fig: DK.fig(w, hh, u, objs), spec: { kind: 'tri', a, h } };
  } });

/* ---- 水そうに立体を沈める（水面の上がり） ---- */
T({ id: 'kukan_displace', unit: 'kukan', name: '水そうに立体を沈めたときの水面の上がり', level: 3, instr: '次の問いに答えなさい。円周率は $\\pi$ とします。', grid: 1, sp: 20, pts: 7, kw: '体積 球 円すい 水そう 水面 沈める 円柱 入試',
  gen(r) {
    const kind = r.pick(['sphere', 'cone']);
    const cands = [];
    for (const Rw of [3, 4, 5, 6, 8, 9]) {
      if (kind === 'sphere') for (const rr of [2, 3, 4, 5, 6]) { if (rr < Rw) { const up = F(4 * rr ** 3, 3 * Rw * Rw); if (up.d <= 9 && up.v >= 0.5 && up.v <= 12) cands.push([Rw, rr, up]); } }
      else for (const rc of [2, 3, 4, 6]) for (const hc of [3, 4, 6, 9, 12]) { if (rc < Rw) { const up = F(rc * rc * hc, 3 * Rw * Rw); if (up.d <= 9 && up.v >= 0.5 && up.v <= 12) cands.push([Rw, rc, hc, up]); } }
    }
    const c = r.pick(cands), Rw = c[0];
    if (kind === 'sphere') { const [, rr, up] = c; return { q: `底面の半径が ${Rw} cm の円柱の形をした水そうに，水が入っています。この水そうの中に，半径 ${rr} cm の球を静かに沈めたところ，球は完全に水にかくれ，水はあふれませんでした。水面の高さは何 cm 上がりましたか。`, a: `$${tx(up)}$ cm`, e: `【考え方】水面が上がった分の水の体積は，沈めた球の体積に等しい。\n球の体積：$\\frac{4}{3}\\pi\\times ${rr}^{3}=${piTx(F(4 * rr ** 3, 3))}$\n水面が $x$ cm 上がったとすると，上がった部分は底面の半径 ${Rw} cm，高さ $x$ cm の円柱だから\n$\\pi\\times ${Rw}^{2}\\times x=${piTx(F(4 * rr ** 3, 3))}$\n$${Rw * Rw}\\pi x=${piTx(F(4 * rr ** 3, 3))}$ より $x=${tx(up)}$\nよって $${tx(up)}$ cm`, fig: { t: 'cylinder', p: { r: 3, h: 5, rl: Rw + 'cm' }, sc: 0.75 }, spec: { kind, Rw, rr, up: up.v } }; }
    const [, rc, hc, up] = c;
    return { q: `底面の半径が ${Rw} cm の円柱の形をした水そうに，水が入っています。この水そうの中に，底面の半径が ${rc} cm，高さが ${hc} cm の円すいを静かに沈めたところ，円すいは完全に水にかくれ，水はあふれませんでした。水面の高さは何 cm 上がりましたか。`, a: `$${tx(up)}$ cm`, e: `【考え方】水面が上がった分の水の体積は，沈めた円すいの体積に等しい。\n円すいの体積：$\\frac{1}{3}\\times\\pi\\times ${rc}^{2}\\times ${hc}=${piTx(F(rc * rc * hc, 3))}$\n水面が $x$ cm 上がったとすると，上がった部分は底面の半径 ${Rw} cm，高さ $x$ cm の円柱だから\n$\\pi\\times ${Rw}^{2}\\times x=${piTx(F(rc * rc * hc, 3))}$\n$${Rw * Rw}\\pi x=${piTx(F(rc * rc * hc, 3))}$ より $x=${tx(up)}$\nよって $${tx(up)}$ cm`, fig: { t: 'cylinder', p: { r: 3, h: 5, rl: Rw + 'cm' }, sc: 0.75 }, spec: { kind, Rw, rc, hc, up: up.v } };
  } });

/* ---- 円柱にぴったり入った球 3 個 ---- */
T({ id: 'kukan_balls_cyl', kind: 'block', unit: 'kukan', name: '円柱にぴったり入った 3 個の球', level: 3, kw: '球 円柱 体積 表面積 側面積 ぴったり 3個 テニスボール 入試',
  gen(r) {
    const rr = r.pick([1, 2, 3, 4, 5, 6]), u = Math.floor(215 / 8), objs = [DK.poly([[1.4, 0.9], [1.4 + 2, 0.9], [1.4 + 2, 0.9 + 6], [1.4, 0.9 + 6]], [], 'none')];
    for (let i = 0; i < 3; i++) objs.push(DK.circ([2.4, 1.9 + 2 * i], 1, { fill: 'soft' }));
    objs.push(DK.dim([1.4, 0.9], [3.4, 0.9], `${2 * rr} cm`, 0.7), DK.dim([3.4, 0.9], [3.4, 6.9], `${6 * rr} cm`, 0.9));
    return {
      instr: `右の図は，底面の半径が ${rr} cm の円柱の中に，半径 ${rr} cm の球 3 個が，ちょうどはいっている様子を，真横から見たものです。次の問いに答えなさい。円周率は $\\pi$ とします。`,
      fig: DK.fig(6.4, 8.4, 24, objs),
      items: [
        { q: '円柱の体積を求めなさい。', a: `$${6 * rr ** 3}\\pi$ cm³`, e: `【考え方】球 3 個が直径を重ねてならんでいるので，円柱の高さは球の直径 3 個分。\n球の直径は $${rr}\\times 2=${2 * rr}$ cm だから，円柱の高さは $${2 * rr}\\times 3=${6 * rr}$ cm\n底面の半径は ${rr} cm だから\n$\\pi\\times ${rr}^{2}\\times ${6 * rr}=${6 * rr ** 3}\\pi$\nよって $${6 * rr ** 3}\\pi$ cm³`, sp: 12, pts: 4 },
        { q: '球 3 個の体積の合計を求めなさい。', a: `$${4 * rr ** 3}\\pi$ cm³`, e: `【考え方】半径 $r$ の球の体積は $\\frac{4}{3}\\pi r^{3}$。これを 3 倍する。\n球 1 個：$\\frac{4}{3}\\pi\\times ${rr}^{3}=${piTx(F(4 * rr ** 3, 3))}$\n3 個分：$${piTx(F(4 * rr ** 3, 3))}\\times 3=${4 * rr ** 3}\\pi$\nよって $${4 * rr ** 3}\\pi$ cm³`, sp: 12, pts: 5 },
        { q: '円柱の中で，球以外の部分の体積を求めなさい。', a: `$${2 * rr ** 3}\\pi$ cm³`, e: `【考え方】球以外の部分の体積は，円柱の体積から球 3 個の体積をひく。\n円柱は $${6 * rr ** 3}\\pi$，球 3 個は $${4 * rr ** 3}\\pi$ だから\n$${6 * rr ** 3}\\pi-${4 * rr ** 3}\\pi=${2 * rr ** 3}\\pi$\nよって $${2 * rr ** 3}\\pi$ cm³`, sp: 10, pts: 4 },
        { q: '円柱の側面積と，球 3 個の表面積の合計をくらべなさい。', a: `円柱の側面積 $2\\pi\\times ${rr}\\times ${6 * rr}=${12 * rr * rr}\\pi$，球 3 個の表面積 $4\\pi\\times ${rr}^{2}\\times 3=${12 * rr * rr}\\pi$（cm²）。等しい`, e: `【考え方】円柱の側面積 ＝ 底面の円周×高さ，球の表面積 ＝ $4\\pi r^{2}$ を，それぞれ求めて比べる。\n円柱の側面積：$2\\pi\\times ${rr}\\times ${6 * rr}=${12 * rr * rr}\\pi$\n球 3 個の表面積：$4\\pi\\times ${rr}^{2}\\times 3=${12 * rr * rr}\\pi$\nどちらも $${12 * rr * rr}\\pi$ cm² だから，等しい。\nよって 等しい`, sp: 14, pts: 5 },
      ], spec: { rr },
    };
  } });

/* ---- 正多面体と多面体の性質 ---- */
const REALPOLY = [[5, 6, 9], [6, 8, 12], [7, 10, 15], [8, 12, 18], [5, 5, 8], [6, 6, 10], [7, 7, 12], [9, 14, 21], [10, 16, 24], [14, 24, 36], [14, 12, 24], [8, 6, 12]]; /* 実在する多面体の (面, 頂点, 辺) */
const POLYH = [['正四面体', '正三角形', 4, 6, 4], ['正六面体（立方体）', '正方形', 6, 12, 8], ['正八面体', '正三角形', 8, 12, 6], ['正十二面体', '正五角形', 12, 30, 20], ['正二十面体', '正三角形', 20, 30, 12]];
T({ id: 'kukan_euler', unit: 'kukan', name: '正多面体の面・辺・頂点の数', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 10, pts: 4, kw: '正多面体 面 辺 頂点 オイラー 多面体 正八面体 正十二面体',
  gen(r) {
    const [nm2, sh, f, e, v] = r.pick(POLYH), t = r.int(1, 4);
    const sd = sh === '正三角形' ? 3 : sh === '正方形' ? 4 : 5, mm = e * 2 / v;
    if (t === 1) return { q: `${nm2}の面の形，面の数，辺の数，頂点の数をそれぞれ答えなさい。`, a: `面の形：${sh}，面の数：${f}，辺の数：${e}，頂点の数：${v}`, e: `【考え方】${nm2}は，面の形がすべて合同な${sh}で，どの頂点にも同じ数の面が集まる立体。\n面の数は ${f}（名前の「${nm2.slice(1, 4)}」から）。\n辺：面の辺の数の合計は $${sd}\\times ${f}=${sd * f}$ で，1 つの辺は 2 つの面に共有されるから $${sd * f}\\div 2=${e}$\n頂点：1 つの頂点に ${mm} つの面が集まるから，$${sd * f}\\div ${mm}=${v}$\nよって 面の形：${sh}，面の数：${f}，辺の数：${e}，頂点の数：${v}`, spec: { t, nm2, f, e, v } };
    if (t === 2) return { q: `${nm2}で，(頂点の数)−(辺の数)＋(面の数) の値を求めなさい。`, a: '$2$', e: `【考え方】${nm2}の頂点・辺・面の数をそれぞれ求めて，式にあてはめる。\n頂点の数は ${v}，辺の数は ${e}，面の数は ${f}。\n$${v}-${e}+${f}=2$\nよって $2$（どんな多面体でも 2 になる）`, spec: { t, nm2, f, e, v } };
    if (t === 3) {
      const [ff, vv, ee] = r.pick(REALPOLY), w = r.int(1, 3);
      if (w === 1) return { q: `ある多面体の面の数が ${ff}，頂点の数が ${vv} のとき，辺の数を求めなさい。（(頂点の数)−(辺の数)＋(面の数)$=2$ を使います。）`, a: `${ee} 本`, e: `【考え方】多面体では (頂点の数)−(辺の数)＋(面の数)$=2$ が成り立つ。\n辺の数を $x$ とすると $${vv}-x+${ff}=2$\n$${vv + ff}-x=2$ より $x=${ee}$\nよって ${ee} 本`, spec: { t, w, ff, vv, ee } };
      if (w === 2) return { q: `ある多面体の面の数が ${ff}，辺の数が ${ee} のとき，頂点の数を求めなさい。（(頂点の数)−(辺の数)＋(面の数)$=2$ を使います。）`, a: `${vv} 個`, e: `【考え方】多面体では (頂点の数)−(辺の数)＋(面の数)$=2$ が成り立つ。\n頂点の数を $x$ とすると $x-${ee}+${ff}=2$\n$x-${ee - ff}=2$ より $x=${vv}$\nよって ${vv} 個`, spec: { t, w, ff, vv, ee } };
      return { q: `ある多面体の頂点の数が ${vv}，辺の数が ${ee} のとき，面の数を求めなさい。（(頂点の数)−(辺の数)＋(面の数)$=2$ を使います。）`, a: `${ff} 個`, e: `【考え方】多面体では (頂点の数)−(辺の数)＋(面の数)$=2$ が成り立つ。\n面の数を $x$ とすると $${vv}-${ee}+x=2$\n$${vv - ee}+x=2$ より $x=${ff}$\nよって ${ff} 個`, spec: { t, w, ff, vv, ee } };
    }
    return { q: `面の形がすべて${sh}で，1 つの頂点に集まる面の数が ${e * 2 / v} である正多面体の名前を答えなさい。`, a: nm2, e: `【考え方】正多面体は 5 種類。面の形と，1 つの頂点に集まる面の数で決まる。\n${POLYH.filter((p) => p[1] === sh).length === 1 ? `面が${sh}の正多面体は${nm2}だけ（頂点に ${mm} つの面が集まる）。` : `面が${sh}の正多面体は ${POLYH.filter((p) => p[1] === sh).map((p) => `${p[0]}（頂点に ${p[3] * 2 / p[4]} 面）`).join('，')}。\nこのうち，1 つの頂点に ${mm} つの面が集まるのは ${nm2}`}\nよって ${nm2}`, spec: { t, nm2, f, e, v } };
  } });

/* ---- 円柱の展開図の読み取り ---- */
T({ id: 'kukan_net_read', kind: 'block', unit: 'kukan', name: '円柱の展開図から体積・表面積', level: 2, kw: '円柱 展開図 側面 長方形 底面 半径 体積 表面積 円周',
  gen(r) {
    const rr = r.pick([2, 3, 4, 5]), h = r.pick([3, 4, 5, 6, 8]), Wd = 2 * Math.PI * 1.2, Hd = 3.2, o = 1;
    const cx = o + Wd / 2, objs = [
      DK.poly([[o, o + 2.6], [o + Wd, o + 2.6], [o + Wd, o + 2.6 + Hd], [o, o + 2.6 + Hd]], [], 'soft'),
      DK.circ([cx, o + 1.2], 1.2, { fill: 'soft' }), DK.circ([cx, o + 2.6 + Hd + 1.2], 1.2, { fill: 'soft' }),
      DK.dim([o, o + 2.6 + Hd], [o + Wd, o + 2.6 + Hd], `${2 * rr}π cm`, 0.75), DK.dim([o + Wd, o + 2.6], [o + Wd, o + 2.6 + Hd], `${h} cm`, 0.5),
    ];
    return {
      instr: '右の図は，円柱の展開図です。側面の長方形の横の長さは底面の円周と等しく，縦の長さは円柱の高さです。次の問いに答えなさい。円周率は $\\pi$ とします。',
      fig: DK.fig(Wd + 3.2, Hd + 2 * 2.4 + 2.6 + 0.6, 20, objs),
      items: [
        { q: '底面の円の半径を求めなさい。', a: `${rr} cm`, e: `【考え方】側面の長方形の横の長さは，底面の円周に等しい。\n底面の円周が $${2 * rr}\\pi$ cm だから，半径を $r$ cm とすると\n$2\\pi r=${2 * rr}\\pi$\n両辺を $2\\pi$ でわって $r=${rr}$\nよって ${rr} cm`, sp: 12, pts: 4 },
        { q: '体積を求めなさい。', a: `$${rr * rr * h}\\pi$ cm³`, e: `【考え方】円柱の体積は 底面積×高さ。底面の半径は ${rr} cm，高さは側面の縦の長さ ${h} cm。\n底面積：$\\pi\\times ${rr}^{2}=${rr * rr}\\pi$\n$${rr * rr}\\pi\\times ${h}=${rr * rr * h}\\pi$\nよって $${rr * rr * h}\\pi$ cm³`, sp: 12, pts: 5 },
        { q: '表面積を求めなさい。', a: `$${2 * rr * h + 2 * rr * rr}\\pi$ cm²`, e: `【考え方】表面積は 側面積＋底面積×2。側面は，横 $${2 * rr}\\pi$ cm，縦 ${h} cm の長方形。\n側面積：$${2 * rr}\\pi\\times ${h}=${2 * rr * h}\\pi$\n底面積×2：$\\pi\\times ${rr}^{2}\\times 2=${2 * rr * rr}\\pi$\n表面積：$${2 * rr * h}\\pi+${2 * rr * rr}\\pi=${2 * rr * h + 2 * rr * rr}\\pi$\nよって $${2 * rr * h + 2 * rr * rr}\\pi$ cm²`, sp: 14, pts: 5 },
      ], spec: { rr, h },
    };
  } });

