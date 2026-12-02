/* ================================================================
   平面図形（入試レベル）：回転・転がり・作図・求積の工夫
   すべてオリジナル。返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   図は DK（tpl_base.js）で組み立て，exFit で余白を整えて大きさを決める。
   ================================================================ */
'use strict';
const exSD = (d) => Math.sin((d * Math.PI) / 180), exCD = (d) => Math.cos((d * Math.PI) / 180);
const exPR = (c, r, a) => [c[0] + r * exCD(a), c[1] + r * exSD(a)];
/* 図の部品の広がりを調べて，左下に余白をとって平行移動し，図の大きさ（1 目もりの px）を決める */
function exFit(objs, extra, margin, maxPx) {
  const P = [], add = (q) => { if (Array.isArray(q) && q.length === 2 && typeof q[0] === 'number') P.push(q); };
  objs.forEach((o) => {
    if (o.pts) o.pts.forEach(add);
    ['a', 'b', 'p', 'v'].forEach((k) => add(o[k]));
    if (o.c && typeof o.r === 'number') { const a0 = o.t === 'circle' ? 0 : o.a0; let a1 = o.t === 'circle' ? 360 : o.a1; if (a1 <= a0) a1 += 360; DK.arcPts(o.c, o.r, a0, a1, 36).forEach(add); if (o.t === 'sector') add(o.c); }
  });
  (extra || []).forEach(add);
  const m = margin === undefined ? 1 : margin, uOf = (w2, h2) => Math.max(6, Math.min(28, Math.floor((maxPx || 240) / Math.max(w2, h2 * 1.15))));
  let x0 = Math.min(...P.map((q) => q[0])) - m, y0 = Math.min(...P.map((q) => q[1])) - m, x1 = Math.max(...P.map((q) => q[0])) + m, y1 = Math.max(...P.map((q) => q[1])) + m;
  const moved = (sx, sy) => objs.map((o) => { const c = Object.assign({}, o), sh = (q) => [q[0] - sx, q[1] - sy]; if (c.pts) c.pts = c.pts.map(sh); ['a', 'b', 'p', 'v', 'c'].forEach((k) => { if (Array.isArray(c[k]) && c[k].length === 2 && typeof c[k][0] === 'number') c[k] = sh(c[k]); }); return c; });
  /* 文字（点の名前・長さ・角度）と長さの弧の位置は px で決まるので，いったん決めた大きさで実際に置いてみて，
     図のふち（余白 30px のうち 8px を残す）をこえる分だけ枠を広げる（落ち着くまで 3 回まで） */
  for (let pass = 0; pass < 3; pass++) {
    const w = x1 - x0, h = y1 - y0, pp = { w, h, u: uOf(w, h), objs: moved(x0, y0) }, g = drawGeom(pp), nt = drawNotes(pp, true, g, true), keep = 8;
    let ch = false; const ext = nt.boxes.concat(nt.marks.map((q) => [q[0], q[1], q[0], q[1]]));
    ext.forEach((bx) => {
      if (bx[0] < keep) { x0 -= (keep - bx[0]) / g.u; ch = true; }
      if (bx[2] > g.W - keep) { x1 += (bx[2] - (g.W - keep)) / g.u; ch = true; }
      if (bx[1] < keep) { y1 += (keep - bx[1]) / g.u; ch = true; }
      if (bx[3] > g.H - keep) { y0 -= (bx[3] - (g.H - keep)) / g.u; ch = true; }
    });
    if (!ch) break;
  }
  const w = x1 - x0, h = y1 - y0, sh = (q) => [q[0] - x0, q[1] - y0];
  objs.forEach((o) => { if (o.pts) o.pts = o.pts.map(sh); if (o.on) o.on = o.on.map(sh); ['a', 'b', 'p', 'v', 'c'].forEach((k) => { if (Array.isArray(o[k]) && o[k].length === 2 && typeof o[k][0] === 'number') o[k] = sh(o[k]); }); });
  return DK.fig(w, h, uOf(w, h), objs);
}
const EX_TRIPLE = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [12, 9, 15]];

/* ---- 半円を回転させた図形 ---- */
T({ id: 'heimen_ex_semi_rot', kind: 'block', unit: 'heimen', name: '半円を回転させてできる図形', level: 4, kw: '入試 半円 回転 おうぎ形 面積 まわりの長さ 色のついた部分 等積',
  gen(r) {
    const d = r.pick([6, 8, 10, 12, 16, 20]), th = r.pick([30, 45, 60, 90]), Dd = 8, A = [0, 0], B = [Dd, 0], B2 = exPR(A, Dd, th), M = [Dd / 2, 0], M2 = exPR(A, Dd / 2, th);
    const region = DK.arcPts(A, Dd, 0, th, 40).concat(DK.arcPts(M2, Dd / 2, th, th + 180, 60).slice(1), DK.arcPts(M, Dd / 2, 180, 0, 60).slice(1, -1));
    const objs = [DK.poly(region, [], 'gray', { w: 0.6 }), DK.arc(A, Dd, 0, th), DK.arc(M, Dd / 2, 0, 180), DK.arc(M2, Dd / 2, th, th + 180), DK.seg(A, B), DK.seg(A, B2),
      DK.ang(A, B, B2, `${th}°`, { r: 1.2 }), DK.pt(A, 'A', 'sw'), DK.pt(B, 'B', 'se'), DK.pt(B2, 'B′', th >= 80 ? 'nw' : 'ne'), DK.dim(A, B, `${d} cm`, 0.7)];
    const S = F(d * d * th, 360), Lp = F(d * th, 180).add(d);
    return {
      instr: `右の図は，AB を直径とする半円を，点 A を中心として ${th}° 回転させたものです。点 B が移った点を B′ とします。AB $=${d}$ cm のとき，色のついた部分について，次の問いに答えなさい。円周率は $\\pi$ とします。`,
      fig: exFit(objs, [], 1.1, 250),
      items: [
        { q: '面積を求めなさい。', a: `$${piTx(S)}$ cm²`, sp: 22, pts: 6,
          e: `【考え方】（色のついた部分）＝（おうぎ形 ABB′）＋（半円 AB′）−（半円 AB）と考える。\n2 つの半円は合同だから，たして引くと消え，おうぎ形 ABB′ だけが残る。\nおうぎ形 ABB′ は，半径 AB＝${d} cm，中心角 ${th}°\n$\\pi\\times ${d}^{2}\\times \\frac{${th}}{360}=${piTx(S)}$（cm²）` },
        { q: 'まわりの長さを求めなさい。', a: `$${piTx(Lp)}$ cm`, sp: 18, pts: 6,
          e: `【考え方】まわりは，弧 BB′ と，直径 ${d} cm の半円の弧 2 つでできている。\n弧 BB′：$2\\pi\\times ${d}\\times \\frac{${th}}{360}=${piTx(F(d * th, 180))}$\n半円の弧 2 つ：$\\pi\\times ${d}\\times \\frac{1}{2}\\times 2=${d}\\pi$\nよって $${piTx(Lp)}$（cm）` },
      ], spec: { d, th },
    };
  } });

/* ---- おうぎ形が直線上を転がる ---- */
T({ id: 'heimen_ex_sector_roll', kind: 'block', unit: 'heimen', name: 'おうぎ形が直線上を転がるとき中心が動いたあと', level: 4, kw: '入試 おうぎ形 転がる 回転 中心 動いたあと 長さ 面積 直線',
  gen(r) {
    const R = r.pick([3, 4, 6, 8, 9, 12]), th = r.pick([45, 60, 90, 120]), Rd = 2.4, Ld = (Rd * th * Math.PI) / 180, O = [0, 0], Bp = [Rd, 0];
    const Of = [2 * Rd + Ld, 0], Af = [Rd + Ld, 0], Bf = exPR(Of, Rd, 180 - th);
    const path = DK.arcPts(Bp, Rd, 180, 90, 20).concat([[Rd + Ld, Rd]], DK.arcPts(Af, Rd, 90, 0, 20));
    const objs = [DK.seg([-0.8, 0], [Of[0] + 1.3, 0], { w: 1.8 }), DK.txt([Of[0] + 1.75, 0.05], 'ℓ', { sz: 16 }),
      DK.sect(O, Rd, 0, th, { fill: 'soft' }), DK.pt(O, 'O', 'sw'), DK.pt(Bp, 'B', 's'), DK.pt(exPR(O, Rd, th), 'A', 'nw'), DK.ang(O, Bp, exPR(O, Rd, th), `${th}°`, { r: 0.7 }),
      DK.sect(Of, Rd, 180 - th, 180, { dash: true }), DK.seg([Rd + 0.6, Rd + 1.1], [Rd + 2.4, Rd + 1.1], { arrow: 'end', w: 1.4 }),
      DK.ans(DK.poly(path, [], 'none', { open: true, w: 2.2 })), DK.ans(DK.pt(Of, 'O′', 's'))];
    const Lx = F(R).add(F(R * th, 180)), Sx = F(R * R, 2).add(F(R * R * th, 180));
    return {
      instr: `右の図のように，半径 ${R} cm，中心角 ${th}° のおうぎ形 OAB が，半径 OB を直線 $\\ell$ にぴったりつけて置いてあります。このおうぎ形を，直線 $\\ell$ 上をすべらないように矢印の向きに転がし，半径 OA が $\\ell$ にぴったりつくまで動かします。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [[0, Rd + 1.6]], 0.9, 280),
      items: [
        { q: '点 O が動いたあとにできる線の長さを求めなさい。', a: `$${piTx(Lx)}$ cm`, sp: 26, pts: 7,
          e: `【考え方】O の動きを 3 つに分けて考える。\n1 つ目：B を中心に $90°$ 回転する間，O は半径 ${R} cm の四分円の弧をかく。\n2 つ目：弧 AB が $\\ell$ にふれながら転がる間，O は $\\ell$ から ${R} cm の高さを，弧 AB の長さだけまっすぐ進む。\n3 つ目：A を中心に $90°$ 回転する間，1 つ目と同じ四分円の弧をかく。\n四分円の弧 2 つ：$2\\pi\\times ${R}\\times \\frac{1}{4}\\times 2=${R}\\pi$\n弧 AB の長さ：$2\\pi\\times ${R}\\times \\frac{${th}}{360}=${piTx(F(R * th, 180))}$\nよって $${R}\\pi+${piTx(F(R * th, 180))}=${piTx(Lx)}$（cm）` },
        { q: '点 O が動いたあとにできる線と，直線 $\\ell$ とで囲まれた部分の面積を求めなさい。', a: `$${piTx(Sx)}$ cm²`, sp: 22, pts: 7,
          e: `【考え方】囲まれた部分を，2 つの四分円と，縦 ${R} cm，横（弧 AB の長さ）$${piTx(F(R * th, 180))}$ cm の長方形に分ける。\n四分円 2 つ：$\\pi\\times ${R}^{2}\\times \\frac{1}{4}\\times 2=${piTx(F(R * R, 2))}$\n長方形：$${R}\\times ${piTx(F(R * th, 180))}=${piTx(F(R * R * th, 180))}$\nよって $${piTx(F(R * R, 2))}+${piTx(F(R * R * th, 180))}=${piTx(Sx)}$（cm²）` },
      ], spec: { R, th },
    };
  } });

/* ---- 長方形が直線上を転がる（頂点の動いたあと） ---- */
T({ id: 'heimen_ex_rect_roll', kind: 'block', unit: 'heimen', name: '長方形が転がるときの頂点が動いたあと', level: 4, kw: '入試 長方形 転がる 回転 頂点 動いたあと おうぎ形 長さ 面積 対角線',
  gen(r) {
    const [a, b, c] = r.pick(EX_TRIPLE), A = [0, 0], B = [a, 0], C = [a, b], D = [0, b];
    const path = DK.arcPts(B, a, 180, 90, 18).concat(DK.arcPts([a + b, 0], c, 180 - (Math.atan2(a, b) * 180) / Math.PI, 90 - (Math.atan2(a, b) * 180) / Math.PI, 24).slice(1), DK.arcPts([2 * a + b, 0], b, 90, 0, 18).slice(1));
    const objs = [DK.seg([-0.6, 0], [2 * a + 2 * b + 0.8, 0], { w: 1.8 }), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'soft'), DK.seg(A, C, { dash: true, w: 1 }),
      DK.seg([a * 0.6, -1.1], [a * 0.6 + Math.max(2.5, (a + b) * 0.35), -1.1], { arrow: 'end', w: 1.4 }), DK.ans(DK.poly(path, [], 'none', { open: true, w: 2.2 })), DK.ans(DK.pt([2 * a + 2 * b, 0], 'A′', 's'))];
    const Lx = F(a + b + c, 2), Sx = F(a * a + b * b + c * c, 4);
    return {
      instr: `右の図のように，AB $=${a}$ cm，BC $=${b}$ cm，対角線 AC $=${c}$ cm の長方形 ABCD を，直線 $\\ell$ 上をすべらないように，B，C，D，A の順にその頂点を中心として 90° ずつ回転させ，はじめて辺 AB がもう一度 $\\ell$ 上にくるまで転がします。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [[0, c + 0.6]], 1, 300),
      items: [
        { q: '頂点 A が動いたあとにできる線の長さを求めなさい。', a: `$${piTx(Lx)}$ cm`, sp: 24, pts: 7,
          e: `【考え方】A は，B，C，D を順に中心として $90°$ ずつ回る。回転の中心から A までの距離が，弧の半径になる。\nB を中心：半径 AB＝${a} cm\nC を中心：半径 AC＝${c} cm（対角線）\nD を中心：半径 AD＝${b} cm\n最後は A 自身が中心だから，A は動かない。\n$2\\pi\\times (${a}+${c}+${b})\\times \\frac{1}{4}=${piTx(Lx)}$（cm）` },
        { q: '頂点 A が動いたあとにできる線と，直線 $\\ell$ とで囲まれた部分の面積を求めなさい。', a: `$${piTx(Sx)}+${a * b}$ cm²`, sp: 24, pts: 7,
          e: `【考え方】囲まれた部分を，半径 ${a} cm，${c} cm，${b} cm の四分円 3 つと，直角をはさむ辺が ${a} cm，${b} cm の直角三角形 2 つに分ける。\n四分円 3 つ：$\\pi\\times (${a}^{2}+${c}^{2}+${b}^{2})\\times \\frac{1}{4}=${piTx(Sx)}$\n直角三角形 2 つ：$\\frac{1}{2}\\times ${a}\\times ${b}\\times 2=${a * b}$\nよって $${piTx(Sx)}+${a * b}$（cm²）` },
      ], spec: { a, b, c },
    };
  } });

/* ---- 円が正方形の内側・外側を 1 周する ---- */
T({ id: 'heimen_ex_circle_sq', kind: 'block', unit: 'heimen', name: '円が正方形の辺にそって 1 周する', level: 4, kw: '入試 円 転がる 正方形 1周 中心 通った部分 面積 通らない部分',
  gen(r) {
    const inside = r.chance(0.6), rr = r.pick([1, 2]), a = r.pick(inside ? [8, 10, 12, 14, 16].filter((v) => v > 4 * rr + 1) : [6, 8, 10, 12]);
    const Q = [[0, 0], [a, 0], [a, a], [0, a]], objs = [DK.poly(Q, [], 'none', { w: 2 })];
    if (inside) {
      const s = a - 2 * rr, cp = [[rr, rr], [rr + s, rr], [rr + s, rr + s], [rr, rr + s]];
      objs.push(DK.poly(cp, [], 'none', { dash: true, w: 1.1 }), DK.circ([rr, rr], rr, { fill: 'soft' }), DK.pt([rr, rr], 'O', 'ne'), DK.dim([0, 0], [a, 0], `${a} cm`, 0.9));
      const corner = (cx, cy, a0) => DK.ans(DK.poly([[cx, cy]].concat(DK.arcPts([cx + (cx ? -rr : rr), cy + (cy ? -rr : rr)], rr, a0, a0 - 90, 12)), [], 'hatch', { w: 0.8 }));
      objs.push(corner(0, 0, 270), corner(a, 0, 0), corner(a, a, 90), corner(0, a, 180));
      if (a > 4 * rr) objs.push(DK.ans(DK.poly([[2 * rr, 2 * rr], [a - 2 * rr, 2 * rr], [a - 2 * rr, a - 2 * rr], [2 * rr, a - 2 * rr]], [], 'hatch', { w: 0.8 })));
      const L = 4 * (a - 2 * rr), K = 8 * a * rr - 20 * rr * rr;
      return {
        instr: `右の図のように，1 辺 ${a} cm の正方形の内側に，半径 ${rr} cm の円 O があります。円 O が，正方形の辺にふれながら内側を 1 周してもとの位置にもどります。円周率は $\\pi$ として，次の問いに答えなさい。`,
        fig: exFit(objs, [], 1.2, 230),
        items: [
          { q: '円の中心 O が動いたあとにできる線の長さを求めなさい。', a: `$${L}$ cm`, sp: 14, pts: 5,
            e: `【考え方】円は辺にふれながら動くから，O は正方形の各辺から，半径 ${rr} cm だけ内側を動く。\nO が動く線は，1 辺が $${a}-${rr}\\times 2=${a - 2 * rr}$（cm）の正方形になる。\nよって $${a - 2 * rr}\\times 4=${L}$（cm）` },
          { q: '円が通った部分の面積を求めなさい。', a: `$${K}+${piTx(F(rr * rr))}$ cm²`, sp: 26, pts: 7,
            e: `【考え方】円が通らない部分を，正方形の四すみ 4 つと，中央の正方形に分け，全体の正方形からひく。\n四すみ：1 辺 ${rr} cm の正方形から四分円をのぞいた形が 4 つで $(${rr}^{2}-\\pi\\times ${rr}^{2}\\times \\frac{1}{4})\\times 4=${4 * rr * rr}-${piTx(F(rr * rr))}$\n中央：1 辺 $${a}-${rr}\\times 4=${a - 4 * rr}$（cm）の正方形で $${a - 4 * rr}^{2}=${(a - 4 * rr) ** 2}$\n$${a}^{2}-(${4 * rr * rr}-${piTx(F(rr * rr))})-${(a - 4 * rr) ** 2}$\n$=${K}+${piTx(F(rr * rr))}$（cm²）` },
          { q: '円が通らない部分のうち，正方形の四すみにできる部分の面積の合計を求めなさい。', a: `$${4 * rr * rr}-${piTx(F(rr * rr))}$ cm²`, sp: 14, pts: 5,
            e: `【考え方】四すみの 1 つは，1 辺 ${rr} cm の正方形から，半径 ${rr} cm の四分円をのぞいた形。これが 4 つある。\n$(${rr}^{2}-\\pi\\times ${rr}^{2}\\times \\frac{1}{4})\\times 4$\n$=${4 * rr * rr}-${piTx(F(rr * rr))}$（cm²）` },
        ], spec: { inside, a, r: rr },
      };
    }
    const band = DK.arcPts([a, 0], 2 * rr, 270, 360, 10).concat(DK.arcPts([a, a], 2 * rr, 0, 90, 10), DK.arcPts([0, a], 2 * rr, 90, 180, 10), DK.arcPts([0, 0], 2 * rr, 180, 270, 10));
    const path = DK.arcPts([a, 0], rr, 270, 360, 10).concat(DK.arcPts([a, a], rr, 0, 90, 10), DK.arcPts([0, a], rr, 90, 180, 10), DK.arcPts([0, 0], rr, 180, 270, 10));
    objs.unshift(DK.ans(DK.poly(band, [], 'soft', { w: 0.8 })), DK.ans(DK.poly(Q, [], 'white', { w: 0.1 })));
    objs.push(DK.poly(path, [], 'none', { dash: true, w: 1.1 }), DK.circ([a / 2, -rr], rr, { fill: 'soft' }), DK.pt([a / 2, -rr], 'O', 'e'), DK.dim([0, a], [a, a], `${a} cm`, 0.8));
    return {
      instr: `右の図のように，1 辺 ${a} cm の正方形の外側に，半径 ${rr} cm の円 O があります。円 O が，正方形の辺にふれながら外側を 1 周してもとの位置にもどります。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [[-2 * rr, -2 * rr], [a + 2 * rr, a + 2 * rr]], 1, 230),
      items: [
        { q: '円の中心 O が動いたあとにできる線の長さを求めなさい。', a: `$${4 * a}+${piTx(F(2 * rr))}$ cm`, sp: 16, pts: 6,
          e: `【考え方】O は，正方形の辺から半径 ${rr} cm はなれたところを動く。辺にそった部分と，かどの弧に分ける。\n辺にそった部分：$${a}\\times 4=${4 * a}$（cm）\nかどでは半径 ${rr} cm の四分円の弧をかく。4 つあわせて円周 1 つ分だから $2\\pi\\times ${rr}=${piTx(F(2 * rr))}$（cm）\nよって $${4 * a}+${piTx(F(2 * rr))}$（cm）` },
        { q: '円が通った部分の面積を求めなさい。', a: `$${8 * a * rr}+${piTx(F(4 * rr * rr))}$ cm²`, sp: 22, pts: 7,
          e: `【考え方】円が通った部分は，正方形のまわりの幅 ${2 * rr} cm（円の直径）の帯。辺にそった長方形 4 つと，かどの四分円 4 つに分ける。\n長方形 4 つ：$${a}\\times ${2 * rr}\\times 4=${8 * a * rr}$\nかどの四分円（半径 ${2 * rr} cm）4 つは，あわせて円 1 つ分：$\\pi\\times ${2 * rr}^{2}=${piTx(F(4 * rr * rr))}$\nよって $${8 * a * rr}+${piTx(F(4 * rr * rr))}$（cm²）` },
      ], spec: { inside, a, r: rr },
    };
  } });

/* ---- 2 回の対称移動 ---- */
const EX_REFL = {
  x0: { tx: 'x 軸', e: '0', f: (p) => [p[0], -p[1]] }, y0: { tx: 'y 軸', e: 'x=0', f: (p) => [-p[0], p[1]] },
  yx: { tx: '直線 $y=x$', e: 'x', f: (p) => [p[1], p[0]] }, ymx: { tx: '直線 $y=-x$', e: '-x', f: (p) => [-p[1], -p[0]] },
};
T({ id: 'heimen_ex_two_reflect', kind: 'block', unit: 'heimen', name: '2 回の対称移動と 1 回の移動', level: 4, kw: '入試 対称移動 2回 平行移動 回転移動 対称の軸 座標 移動',
  gen(r) {
    const par = r.chance(0.45);
    const o = tryUntil(() => {
      const bx = r.int(-5, 3), by = r.int(-5, 3), T0 = [[bx + r.int(0, 3), by + r.int(0, 3)], [bx + r.int(0, 3), by + r.int(0, 3)], [bx + r.int(0, 3), by + r.int(0, 3)]];
      let L1, L2, f1, f2, desc;
      if (par) {
        const vert = r.chance(0.5), p = r.int(-3, 2), d = r.int(2, 3), q = p + d;
        f1 = vert ? (P) => [2 * p - P[0], P[1]] : (P) => [P[0], 2 * p - P[1]]; f2 = vert ? (P) => [2 * q - P[0], P[1]] : (P) => [P[0], 2 * q - P[1]];
        L1 = { tx: vert ? `直線 $x=${p}$` : `直線 $y=${p}$`, e: vert ? `x=${p}` : `${p}` }; L2 = { tx: vert ? `直線 $x=${q}$` : `直線 $y=${q}$`, e: vert ? `x=${q}` : `${q}` };
        desc = vert ? `右へ ${2 * d} だけ平行移動` : `上へ ${2 * d} だけ平行移動`;
        return { T0, L1, L2, f1, f2, desc, kind: vert ? 'tx' : 'ty', amt: 2 * d, p, q };
      }
      const pair = r.pick([['x0', 'yx'], ['y0', 'yx'], ['x0', 'y0'], ['yx', 'ymx'], ['yx', 'x0'], ['yx', 'y0'], ['x0', 'ymx']]);
      const R1 = EX_REFL[pair[0]], R2 = EX_REFL[pair[1]]; f1 = R1.f; f2 = R2.f; L1 = R1; L2 = R2;
      const t = [1, 0], g = f2(f1(t)), ang = Math.round((Math.atan2(g[1], g[0]) * 180) / Math.PI);
      desc = ang === 180 || ang === -180 ? '原点 O を中心とする 180° の回転移動（点対称移動）' : ang === 90 ? '原点 O を中心として，反時計回りに 90° 回転移動' : '原点 O を中心として，時計回りに 90° 回転移動';
      return { T0, L1, L2, f1, f2, desc, kind: 'rot', amt: ang, pair };
    }, (z) => {
      const T0 = z.T0, cr = (T0[1][0] - T0[0][0]) * (T0[2][1] - T0[0][1]) - (T0[1][1] - T0[0][1]) * (T0[2][0] - T0[0][0]);
      if (Math.abs(cr) < 5) return false;
      const T1 = T0.map(z.f1), T2 = T1.map(z.f2), all = T0.concat(T1, T2);
      if (!all.every((q) => Math.abs(q[0]) <= 6 && Math.abs(q[1]) <= 6)) return false;
      const key = (q) => q.join(','); if (new Set(all.map(key)).size < 9) return false;
      /* もとの三角形が軸をまたがない（軸から 1 以上はなれる） */
      const sideOK = (fn) => { const s = T0.map((q) => { const m = fn(q); return (m[0] - q[0]) * (m[0] - q[0]) + (m[1] - q[1]) * (m[1] - q[1]); }); return s.every((v) => v >= 4); };
      return sideOK(z.f1) && T1.map(z.f2).every((q, i) => Math.hypot(q[0] - T1[i][0], q[1] - T1[i][1]) >= 2);
    }, 20000);
    const { T0, L1, L2, f1, f2, desc } = o, T1 = T0.map(f1), T2 = T1.map(f2), nm = ['A', 'B', 'C'];
    const pt = (P, k) => nm.map((n, i) => `${n}${SUB[k]}$(${P[i][0]},${P[i][1]})$`).join('，');
    const refl = (c, v) => (c === 0 ? `-${v}` : `${2 * c}-${v}`);
    const rule = (L) => {
      if (L.e === 'x') return '$x$ 座標と $y$ 座標が入れかわる。$(x,\\ y)\\to(y,\\ x)$';
      if (L.e === '-x') return '$(x,\\ y)\\to(-y,\\ -x)$';
      if (L.e.startsWith('x=')) { const c = Number(L.e.slice(2)); return `$y$ 座標は変わらない。$(x,\\ y)\\to(${refl(c, 'x')},\\ y)$`; }
      const c = Number(L.e); return `$x$ 座標は変わらない。$(x,\\ y)\\to(x,\\ ${refl(c, 'y')})$`;
    };
    const lst = (P0, P1, k0, k1) => nm.map((n, i) => `${n}${SUB[k0]}$(${P0[i][0]},${P0[i][1]})$ → ${n}${SUB[k1]}$(${P1[i][0]},${P1[i][1]})$`).join('\n');
    const dirs = { x0: 0, y0: 90, yx: 45, ymx: 135 };
    let e3;
    if (o.kind === 'tx' || o.kind === 'ty') {
      const dd = o.q - o.p;
      e3 = `【考え方】平行な 2 直線について続けて対称移動すると，平行移動になる。移動する長さは，2 直線の間の距離の 2 倍。\n2 直線の間の距離は $${o.q}-${o.p < 0 ? `(${o.p})` : o.p}=${dd}$ だから $${dd}\\times 2=${2 * dd}$\n向きは ℓ から m の向き（${o.kind === 'tx' ? '右' : '上'}）\nよって ${desc}`;
    } else {
      const th = (((dirs[o.pair[1]] - dirs[o.pair[0]]) % 180) + 180) % 180;
      e3 = `【考え方】交わる 2 直線について続けて対称移動すると，交点を中心とする回転移動になる。回転の角は，2 直線のつくる角の 2 倍。\nℓ と m は原点 O で交わり，ℓ から m へ反時計回りに測った角は $${th}°$\n$${th}°\\times 2=${2 * th}°$${th === 135 ? '（反時計回りに $270°$ は，時計回りの $90°$ と同じ）' : ''}\nよって ${desc}`;
    }
    return {
      instr: `右の図の △ABC を，直線 $\\ell$（${L1.tx}）について対称移動した三角形を △A₁B₁C₁，△A₁B₁C₁ を直線 $m$（${L2.tx}）について対称移動した三角形を △A₂B₂C₂ とします。次の問いに答えなさい。`,
      fig: { t: 'coord', p: { xmin: -7, xmax: 7, ymin: -7, ymax: 7, cell: 17, fns: [{ l: 'ℓ', e: L1.e, dash: true }, { l: 'm', e: L2.e, dash: true }], polys: [{ p: T0, n: nm }], apolys: [{ p: T1, n: nm.map((n) => n + SUB[1]) }, { p: T2, n: nm.map((n) => n + SUB[2]) }] } },
      items: [
        { q: '△A₁B₁C₁ の頂点の座標を答えなさい。', a: pt(T1, 1), sp: 8, pts: 4,
          e: `【考え方】△ABC を ${L1.tx} について対称移動する。\n${rule(L1)}\n${lst(T0, T1, 0, 1)}` },
        { q: '△A₂B₂C₂ の頂点の座標を答えなさい。', a: pt(T2, 2), sp: 8, pts: 4,
          e: `【考え方】△A₁B₁C₁ を ${L2.tx} について対称移動する。\n${rule(L2)}\n${lst(T1, T2, 1, 2)}` },
        { q: '△ABC を △A₂B₂C₂ に 1 回の移動で重ねるには，どのような移動をすればよいですか。', a: desc, sp: 14, pts: 6, e: e3 },
      ], spec: { kind: o.kind, amt: o.amt, T0, T1, T2 },
    };
  } });

/* ---- 特別な角の作図 ---- */
const EX_ANG = {
  15: { aux: [60, 30], how: '① 正三角形の作図を使って 60° の半直線をつくる。② その角の二等分線をひいて 30° をつくる。③ さらに 30° の角の二等分線をひくと 15° になる。' },
  30: { aux: [60], how: '① O を中心とする円と，その円と OA の交点を中心とする同じ半径の円をかき，交点を D として正三角形をつくる（∠AOD $=60°$）。② ∠AOD の二等分線をひく。' },
  45: { aux: [90], how: '① 点 O を通る直線 OA の垂線 OC をひく（∠AOC $=90°$）。② ∠AOC の二等分線をひく。' },
  75: { aux: [60, 90], how: '① 正三角形の作図で 60° の半直線 OD をつくり，点 O を通る OA の垂線 OC をひく（90°）。② ∠DOC（30°）の二等分線をひくと，$60°+15°=75°$ になる。' },
  105: { aux: [90, 120], how: '① 点 O を通る OA の垂線 OC（90°）と，60° を 2 回とった半直線 OD（120°）をつくる。② ∠COD（30°）の二等分線をひくと，$90°+15°=105°$ になる。' },
  120: { aux: [60], how: '正三角形の作図を 2 回くり返して，60° を 2 つ続けてとる（$60°+60°=120°$）。' },
  135: { aux: [90, 180], how: '① OA を O の方へ延長した半直線 OE（180°）をひき，点 O を通る OA の垂線 OC（90°）をひく。② ∠COE（90°）の二等分線をひくと，$90°+45°=135°$ になる。' },
  150: { aux: [120, 180], how: '① 60° を 2 回とった半直線 OD（120°）と，OA を O の方へ延長した半直線 OE（180°）をつくる。② ∠DOE（60°）の二等分線をひくと，$120°+30°=150°$ になる。' },
};
const EX_WHY = {
  15: '$15°=60°\\div 2\\div 2$。正三角形の作図で $60°$ の半直線をつくり，その二等分線をひいて $30°$，さらに二等分線をひいて $15°$ にする。',
  30: '$30°=60°\\div 2$。正三角形の作図で $60°$ の半直線をつくり，その二等分線をひく。',
  45: '$45°=90°\\div 2$。垂線の作図で $90°$ をつくり，その二等分線をひく。',
  75: '$75°=60°+15°$。$60°$ と $90°$ の半直線の間の角は $30°$ だから，その二等分線をひくと，$60°$ の半直線から $15°$ だけ進んだ $75°$ の半直線になる。',
  105: '$105°=90°+15°$。$90°$ と $120°$ の半直線の間の角は $30°$ だから，その二等分線をひくと，$90°$ の半直線から $15°$ だけ進んだ $105°$ の半直線になる。',
  120: '$120°=60°+60°$。正三角形の作図を 2 回くり返して，$60°$ を 2 つ続けてとる。',
  135: '$135°=90°+45°$。$90°$ と $180°$ の半直線の間の角は $90°$ だから，その二等分線をひくと，$90°$ の半直線から $45°$ だけ進んだ $135°$ の半直線になる。',
  150: '$150°=120°+30°$。$120°$ と $180°$ の半直線の間の角は $60°$ だから，その二等分線をひくと，$120°$ の半直線から $30°$ だけ進んだ $150°$ の半直線になる。',
};
T({ id: 'heimen_ex_angle', unit: 'heimen', name: '特別な大きさの角の作図', level: 4, instr: '次の作図をしなさい。作図に使った線は消さずに残しておきなさい。', grid: 1, sp: 0, pts: 7, kw: '入試 作図 角 75度 105度 135度 15度 正三角形 垂線 二等分線 コンパス',
  gen(r) {
    const t = Number(r.pick(Object.keys(EX_ANG))), E = EX_ANG[t], Lr = 5.4, O = t > 90 ? [5.6, 0] : [0, 0], A = [O[0] + 6.2, 0];
    const objs = [DK.seg(O, A, { w: 1.8 }), DK.pt(O, 'O', 's'), DK.pt(A, 'A', 's')];
    E.aux.forEach((ag) => { objs.push(DK.ans(DK.seg(O, exPR(O, Lr, ag), { dash: true, w: 1.1 }))); objs.push(DK.ans(DK.arc(O, 1.6, Math.max(0, ag - 12), ag + 12, { w: 1.1 }))); });
    if (E.aux.includes(90) || E.aux.includes(180)) objs.push(DK.ans(DK.seg(O, [O[0] - 1.8, 0], { dash: true, w: 1.1 })));
    const Bq = exPR(O, Lr + 0.6, t);
    objs.push(DK.ans(DK.seg(O, Bq, { w: 2.2 })), DK.ans(DK.pt(Bq, 'B', 'n')), DK.ans(DK.ang(O, A, Bq, `${t}°`, { r: 0.9 })));
    return { q: `右の図の半直線 OA を 1 辺として，∠AOB $=${t}°$ となる半直線 OB を，定規とコンパスを使って作図しなさい。ただし，OB は OA の上側にかくものとします。`,
      a: `（図の赤い線）${E.how}`, e: `【考え方】作図できる角（正三角形の $60°$，垂線の $90°$，二等分線で半分）を組み合わせて，$${t}°$ をつくる。\n${EX_WHY[t]}\nこうしてつくった半直線が，求める半直線 OB である。`, fig: exFit(objs, [[O[0] - 2, 0], [O[0], Lr + 1]], 0.9, 250), spec: { t, aux: E.aux } };
  } });

/* ---- 折り目の作図 ---- */
T({ id: 'heimen_ex_fold', kind: 'block', unit: 'heimen', name: '紙を折ったときの折り目の作図', level: 4, kw: '入試 作図 折り目 折り返し 垂直二等分線 長方形 等しい距離',
  gen(r) {
    const o = tryUntil(() => ({ w: r.int(7, 10), h: r.int(4, 6), p: r.int(1, 5) }), (z) => z.p < z.h && (z.p * z.p + z.h * z.h) / (2 * z.p) <= z.w - 0.5);
    const { w, h, p } = o, A = [0, h], B = [0, 0], C = [w, 0], D = [w, h], P = [p, h];
    /* 線分 BP の垂直二等分線：p x + h y = (p² + h²) / 2 と長方形の辺との交点 */
    const kk = (p * p + h * h) / 2, E1 = [0, kk / h], E2 = [kk / p, 0], M = [p / 2, h / 2];
    const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'soft'), DK.pt(P, 'P', 'n'), DK.ans(DK.seg(B, P, { dash: true, w: 1.1 })), DK.ans(DK.seg(E1, E2, { w: 2.2 })), DK.ans(DK.ra(M, P, E1)), DK.ans(DK.pt(E1, 'E', 'w')), DK.ans(DK.pt(E2, 'F', 's'))];
    return {
      instr: `右の図の長方形 ABCD の紙を，頂点 B が辺 AD 上の点 P に重なるように折ります。次の問いに答えなさい。`,
      fig: exFit(objs, [], 1, 240),
      items: [
        { q: '折り目の線を，定規とコンパスを使って作図しなさい。作図に使った線は消さずに残しておきなさい。', a: '（図の赤い線）線分 BP の垂直二等分線をひく。B と P をそれぞれ中心として同じ半径の円をかき，2 つの交点を結ぶ。', sp: 4, pts: 6,
          e: '【考え方】折ると B が P に重なるから，B と P は折り目について対称な位置にある。\n対称な 2 点を結ぶ線分は，折り目に垂直で，折り目がその中点を通る。\nよって折り目は線分 BP の垂直二等分線で，B，P を中心に等しい半径の円をかき，2 つの交点を結んでひける。' },
        { q: '折り目の線上のどの点も，点 B と点 P から等しい距離にあります。そのわけを説明しなさい。', a: '折り返すと点 B と点 P が重なるので，折り目の線は線分 BP の垂直二等分線になる。垂直二等分線上の点は，線分の両端から等しい距離にあるから。', sp: 28, pts: 5,
          e: '【考え方】折り目が線分 BP の垂直二等分線であることと，垂直二等分線の性質を使う。\n折り返すと B と P が重なるので，折り目は線分 BP の垂直二等分線になる。\n垂直二等分線上の点は，線分の両端 B，P から等しい距離にある。' },
      ], spec: { w, h, p },
    };
  } });

/* ---- 回転の中心の作図 ---- */
T({ id: 'heimen_ex_rot_center', kind: 'block', unit: 'heimen', name: '回転移動の中心の作図', level: 4, kw: '入試 作図 回転移動 回転の中心 垂直二等分線 方眼 角度',
  gen(r) {
    const W = 12, H = 9, q = r.pick([1, 3, 2]);
    const o = tryUntil(() => { const T0 = smallTri(r), c = [r.int(2, 10), r.int(2, 7)]; return { T0, c, T1: T0.map((t) => rot(t, c, q)) }; },
      (z) => triOK(z.T0) && inBox(z.T0, W, H) && inBox(z.T1, W, H) && bbDisjoint(z.T0, z.T1) && z.T0.every((t) => Math.hypot(t[0] - z.c[0], t[1] - z.c[1]) >= 1.5), 8000);
    const { T0, T1, c } = o, S1 = ['A′', 'B′', 'C′'];
    const bis = (P, Q) => { const M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2], n = [-(Q[1] - P[1]), Q[0] - P[0]], L = Math.hypot(n[0], n[1]), u = [n[0] / L, n[1] / L]; let t0 = -30, t1 = 30; const inb = (t) => { const X = [M[0] + u[0] * t, M[1] + u[1] * t]; return X[0] >= 0.2 && X[0] <= W - 0.2 && X[1] >= 0.2 && X[1] <= H - 0.2; }; while (!inb(t0)) t0 += 0.05; while (!inb(t1)) t1 -= 0.05; return DK.ans(DK.seg([M[0] + u[0] * t0, M[1] + u[1] * t0], [M[0] + u[0] * t1, M[1] + u[1] * t1], { w: 1.3 })); };
    const objs = [DK.poly(T0, OM.slice(0, 3), 'soft'), DK.poly(T1, S1, 'gray'), DK.ans(DK.seg(T0[0], T1[0], { dash: true, w: 1 })), DK.ans(DK.seg(T0[1], T1[1], { dash: true, w: 1 })), bis(T0[0], T1[0]), bis(T0[1], T1[1]), DK.ans(DK.pt(c, 'O', 'ne'))];
    const deg = q === 2 ? '180°（点対称移動）' : q === 1 ? '反時計回りに 90°' : '時計回りに 90°';
    return {
      instr: '右の図の △A′B′C′ は，△ABC をある点 O を中心として回転移動させたものです。方眼の 1 目もりを 1 とします。次の問いに答えなさい。',
      fig: DK.fig(W, H, 22, objs, { grid: true }),
      items: [
        { q: '回転の中心 O を，定規とコンパスを使って作図しなさい。作図に使った線は消さずに残しておきなさい。', a: '（図の赤い線）線分 AA′ と線分 BB′ の垂直二等分線をそれぞれひき，その交点を O とする。（回転の中心は，対応する 2 点から等しい距離にある）', sp: 4, pts: 6,
          e: '【考え方】回転の中心 O から，対応する 2 点 A，A′ までの距離は等しい（OA＝OA′）。\nだから O は線分 AA′ の垂直二等分線の上にある。同じように，線分 BB′ の垂直二等分線の上にもある。\nよって，2 本の垂直二等分線の交点が回転の中心 O になる。' },
        { q: '△ABC を何度回転させたものですか。回転の向きもふくめて答えなさい。', a: deg, sp: 8, pts: 4,
          e: `【考え方】回転の中心 O を原点とみたときの A，A′ の位置から，回転の向きと角を調べる。\nO$(${c[0]},${c[1]})$ から見て，A は $(${T0[0][0] - c[0]},\\ ${T0[0][1] - c[1]})$，A′ は $(${T1[0][0] - c[0]},\\ ${T1[0][1] - c[1]})$ にある。\n${q === 1 ? '$(x,\\ y)\\to(-y,\\ x)$ の関係だから，反時計回りに $90°$ 回転している。' : q === 3 ? '$(x,\\ y)\\to(y,\\ -x)$ の関係だから，時計回りに $90°$ 回転している。' : '$(x,\\ y)\\to(-x,\\ -y)$ の関係で，O について反対側にあるから，$180°$ 回転している。'}\nよって ${deg}` },
      ], spec: { T0, T1, c, q },
    };
  } });

/* ---- 回転で辺・三角形が通過した部分 ---- */
T({ id: 'heimen_ex_swept', kind: 'block', unit: 'heimen', name: '三角形を回転させたとき辺が通過した部分', level: 4, kw: '入試 回転 通過した部分 おうぎ形 直角三角形 面積 等積 辺',
  gen(r) {
    const [b, a, c] = r.pick(EX_TRIPLE), th = r.pick([60, 90, 120]), C = [0, 0], B = [b, 0], A = [b, a], phi = (Math.atan2(a, b) * 180) / Math.PI;
    const A2 = exPR(C, c, phi + th), B2 = exPR(C, b, th);
    const region = [A].concat(DK.arcPts(C, c, phi, phi + th, 40).slice(1), [B2], DK.arcPts(C, b, th, 0, 30).slice(1));
    const objs = [DK.poly(region, [], 'gray', { w: 0.6 }), DK.poly([A, B, C], ['A', 'B', 'C'], 'none', { w: 1.8 }), DK.poly([A2, B2, C], ['A′', 'B′', ''], 'none', { dash: true, w: 1.4 }),
      DK.arc(C, c, phi, phi + th, { w: 1.1 }), DK.arc(C, b, 0, th, { w: 1.1 }), DK.ra(B, A, C), DK.ang(C, B, B2, `${th}°`, { r: Math.min(1.2, b * 0.3) })];
    const S1 = F((c * c - b * b) * th, 360), S2 = F(c * c * th, 360);
    return {
      instr: `右の図の直角三角形 ABC（∠B $=90°$）で，AB $=${a}$ cm，BC $=${b}$ cm，CA $=${c}$ cm です。この三角形を，点 C を中心として反時計回りに ${th}° 回転させました。A，B が移った点をそれぞれ A′，B′ とします。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [], 1.2, 250),
      items: [
        { q: '辺 AB が通過した部分（図の色のついた部分）の面積を求めなさい。', a: `$${piTx(S1)}$ cm²`, sp: 26, pts: 7,
          e: `【考え方】（色のついた部分）＝（おうぎ形 CAA′）＋△ABC −△A′B′C −（おうぎ形 CBB′）と考える。\n△ABC と △A′B′C は合同だから，たして引くと消え，（おうぎ形 CAA′）−（おうぎ形 CBB′）が残る。\nおうぎ形 CAA′ は半径 CA＝${c} cm，おうぎ形 CBB′ は半径 CB＝${b} cm で，中心角はどちらも ${th}°\n$\\pi\\times ${c}^{2}\\times \\frac{${th}}{360}-\\pi\\times ${b}^{2}\\times \\frac{${th}}{360}$\n$=${piTx(S1)}$（cm²）` },
        { q: '△ABC が通過した部分全体の面積を求めなさい。', a: `$${(a * b) / 2}+${piTx(S2)}$ cm²`, sp: 20, pts: 7,
          e: `【考え方】△ABC が通過した部分全体は，もとの △ABC と，おうぎ形 CAA′ を合わせた形になる。\n△ABC：$\\frac{1}{2}\\times ${a}\\times ${b}=${(a * b) / 2}$\nおうぎ形 CAA′：$\\pi\\times ${c}^{2}\\times \\frac{${th}}{360}=${piTx(S2)}$\nよって $${(a * b) / 2}+${piTx(S2)}$（cm²）` },
      ], spec: { a, b, c, th },
    };
  } });

/* ---- 円柱（円）をひもで束ねる ---- */
function exHull(centers, rr) {
  /* 円の中心の凸包（反時計回り）のまわりに，半径 rr だけ外へふくらませた線（ひも）の点列 */
  const P = centers.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; P.forEach((p) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
  P.slice().reverse().forEach((p) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); });
  const H = lo.slice(0, -1).concat(up.slice(0, -1)), n = H.length, out = [];
  for (let i = 0; i < n; i++) {
    const pv = H[(i - 1 + n) % n], cu = H[i], nx = H[(i + 1) % n];
    const a0 = (Math.atan2(cu[1] - pv[1], cu[0] - pv[0]) * 180) / Math.PI - 90, a1 = (Math.atan2(nx[1] - cu[1], nx[0] - cu[0]) * 180) / Math.PI - 90;
    let e = a1; while (e < a0) e += 360;
    DK.arcPts(cu, rr, a0, e, 14).forEach((q) => out.push(q));
  }
  return out;
}
T({ id: 'heimen_ex_string', kind: 'block', unit: 'heimen', name: '円柱をひもで束ねる（ひもの長さと面積）', level: 4, kw: '入試 円 円柱 ひも 束ねる 長さ 面積 すきま おうぎ形',
  gen(r) {
    const kind = r.pick(['tri3', 'row', 'sq4', 'rect6']), rr = r.pick([1, 2, 3, 4, 5]), d = 2 * rr;
    let cs, items, what;
    if (kind === 'tri3') {
      cs = [[0, 0], [2, 0], [1, Math.sqrt(3)]]; what = '3 本を，どの 2 本もぴったりくっつくように';
      items = [
        { q: 'ひもの長さを求めなさい。ただし，ひもの結び目は考えないものとします。', a: `$${3 * d}+${piTx(F(d))}$ cm`, sp: 22, pts: 6,
          e: `【考え方】ひもを，まっすぐな部分と，円にそった曲がった部分に分ける。\nまっすぐな部分は，となり合う円の中心を結ぶ線分と同じ長さで，円の直径 3 つ分：$${d}\\times 3=${3 * d}$（cm）\n曲がった部分は，3 つの弧（中心角はそれぞれ $120°$）を合わせると円周 1 つ分：$2\\pi\\times ${rr}=${piTx(F(d))}$（cm）\nよって $${3 * d}+${piTx(F(d))}$（cm）` },
        { q: '同じ円柱 4 本を，縦 2 本，横 2 本の正方形の形にぴったり並べて束ねると，ひもの長さは 3 本のときより何 cm 長くなりますか。', a: `${d} cm`, sp: 18, pts: 6,
          e: `【考え方】曲がった部分は，どちらも合わせて円周 1 つ分で変わらない。まっすぐな部分だけをくらべる。\n4 本のとき：円の直径 4 つ分で $${d}\\times 4=${4 * d}$（cm）\n3 本のとき：円の直径 3 つ分で $${d}\\times 3=${3 * d}$（cm）\nよって $${4 * d}-${3 * d}=${d}$ だから，${d} cm 長くなる` },
      ];
      return { instr: `底面の半径が ${rr} cm の円柱の缶 ${what}並べ，右の図のように（真上から見た図），まわりにひもを 1 周かけてしめました。円周率は $\\pi$ として，次の問いに答えなさい。`,
        fig: exFit(cs.map((c0) => DK.circ(c0, 1, { fill: 'soft' })).concat([DK.poly(exHull(cs, 1), [], 'none', { w: 2.2 }), DK.seg(cs[0], [cs[0][0] - 1, 0]), DK.txt([cs[0][0] - 0.5, -0.3], `${rr}cm`, { sz: 11 })]), [], 0.6, 190), items, spec: { kind, rr } };
    }
    const n = kind === 'row' ? r.int(3, 5) : kind === 'sq4' ? 4 : 6;
    if (kind === 'row') cs = Array.from({ length: n }, (_, i) => [2 * i, 0]);
    else if (kind === 'sq4') cs = [[0, 0], [2, 0], [2, 2], [0, 2]];
    else cs = [[0, 0], [2, 0], [4, 0], [4, 2], [2, 2], [0, 2]];
    const per = kind === 'row' ? 4 * rr * (n - 1) : kind === 'sq4' ? 8 * rr : 12 * rr, area = kind === 'row' ? 4 * rr * rr * (n - 1) : kind === 'sq4' ? 12 * rr * rr : 20 * rr * rr;
    what = kind === 'row' ? `${n} 本を 1 列に` : kind === 'sq4' ? '4 本を縦 2 本，横 2 本の正方形の形に' : '6 本を縦 2 本，横 3 本の長方形の形に';
    items = [
      { q: 'ひもの長さを求めなさい。ただし，ひもの結び目は考えないものとします。', a: `$${per}+${piTx(F(d))}$ cm`, sp: 20, pts: 6,
        e: `【考え方】ひもを，まっすぐな部分と，円にそった曲がった部分に分ける。\nまっすぐな部分は，となり合う円の中心を結ぶ線分と同じ長さで，円の直径 ${per / d} つ分：$${d}\\times ${per / d}=${per}$（cm）\n曲がった部分は，弧を合わせると円周 1 つ分：$2\\pi\\times ${rr}=${piTx(F(d))}$（cm）\nよって $${per}+${piTx(F(d))}$（cm）` },
      { q: 'ひもで囲まれた部分の面積を求めなさい。', a: `$${area}+${piTx(F(rr * rr))}$ cm²`, sp: 22, pts: 6,
        e: kind === 'row' ? `【考え方】囲まれた部分を，円の中心を結んだ線分の両側の長方形 2 つと，両はしの半円 2 つに分ける。\n長方形 2 つ：長さ $${d * (n - 1)}$ cm，幅 ${rr} cm だから $${d * (n - 1)}\\times ${rr}\\times 2=${area}$\n半円 2 つは，あわせて円 1 つ分：$\\pi\\times ${rr}^{2}=${piTx(F(rr * rr))}$\nよって $${area}+${piTx(F(rr * rr))}$（cm²）`
          : `【考え方】囲まれた部分を，円の中心を結んだ${kind === 'sq4' ? '正方形' : '長方形'}と，そのまわりの幅 ${rr} cm の長方形，かどのおうぎ形に分ける。\n中心を結んだ${kind === 'sq4' ? '正方形' : '長方形'}：$${kind === 'sq4' ? `${d}\\times ${d}=${d * d}` : `${2 * d}\\times ${d}=${2 * d * d}`}$\nまわりの長方形：$${per}\\times ${rr}=${per * rr}$\nかどのおうぎ形は，あわせて円 1 つ分：$\\pi\\times ${rr}^{2}=${piTx(F(rr * rr))}$\nよって $${area}+${piTx(F(rr * rr))}$（cm²）` },
    ];
    if (kind !== 'row') items.push({ q: `円柱と円柱の間にできるすきま（図の${kind === 'sq4' ? '中央' : '2 か所'}の部分）の面積の合計を求めなさい。`, a: `$${(kind === 'sq4' ? 1 : 2) * d * d}-${piTx(F((kind === 'sq4' ? 1 : 2) * rr * rr))}$ cm²`, sp: 18, pts: 5,
      e: `【考え方】すきま 1 つは，4 つの円の中心を結んだ 1 辺 ${d} cm の正方形から，四分円 4 つ（あわせて円 1 つ分）をのぞいた形。\n1 か所：$${d}^{2}-\\pi\\times ${rr}^{2}=${d * d}-${piTx(F(rr * rr))}$\n${kind === 'sq4' ? `すきまは 1 か所だから $${d * d}-${piTx(F(rr * rr))}$（cm²）` : `すきまは 2 か所だから，2 倍して $${2 * d * d}-${piTx(F(2 * rr * rr))}$（cm²）`}` });
    return { instr: `底面の半径が ${rr} cm の円柱の缶 ${what}ぴったり並べ，右の図のように（真上から見た図），まわりにひもを 1 周かけてしめました。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(cs.map((c0) => DK.circ(c0, 1, { fill: 'soft' })).concat([DK.poly(exHull(cs, 1), [], 'none', { w: 2.2 }), DK.seg(cs[0], [cs[0][0] - 1, 0]), DK.txt([cs[0][0] - 0.5, -0.3], `${rr}cm`, { sz: 11 })]), [], 0.6, kind === 'row' ? 260 : 210), items, spec: { kind, rr, n } };
  } });

/* ---- 円と正方形の入れ子 ---- */
T({ id: 'heimen_ex_nested', kind: 'block', unit: 'heimen', name: '円に内接する正方形と，その内側の円', level: 4, kw: '入試 円 正方形 内接 対角線 ひし形 面積 色のついた部分',
  gen(r) {
    const R = r.pick([2, 3, 4, 5, 6, 8, 10]), Rd = 4, O = [0, 0], sq = [45, 135, 225, 315].map((a) => exPR(O, Rd, a)), ri = Rd * Math.SQRT1_2;
    const objs = [DK.circ(O, Rd, { fill: 'gray' }), DK.poly(sq, ['A', 'B', 'C', 'D'], 'white', { w: 1.8 }), DK.circ(O, ri, { w: 1.3 }), DK.pt(O, 'O', 's'), DK.seg(O, sq[0], { dash: true, w: 1 }), DK.dim(O, sq[0], `${R}cm`, 0.7, { sz: 12 })];
    return {
      instr: `右の図で，円 O の半径は ${R} cm です。正方形 ABCD の 4 つの頂点は円 O の周上にあり，正方形 ABCD の 4 つの辺は，内側の小さな円にそれぞれ 1 点でふれています。円周率は $\\pi$ として，次の問いに答えなさい。`,
      fig: exFit(objs, [], 0.8, 200),
      items: [
        { q: '正方形 ABCD の面積を求めなさい。', a: `$${2 * R * R}$ cm²`, sp: 14, pts: 5,
          e: `【考え方】正方形はひし形でもあるから，（対角線）×（対角線）÷ 2 で求められる。\n対角線 AC，BD は円 O の直径だから，どちらも ${2 * R} cm\n$${2 * R}\\times ${2 * R}\\div 2=${2 * R * R}$（cm²）` },
        { q: '図の色のついた部分の面積を求めなさい。', a: `$${piTx(F(R * R))}-${2 * R * R}$ cm²`, sp: 12, pts: 5,
          e: `【考え方】色のついた部分は，円 O から正方形 ABCD をのぞいた部分だから，（円 O）−（正方形）で求める。\n円 O：$\\pi\\times ${R}^{2}=${piTx(F(R * R))}$\n正方形：対角線 ${2 * R} cm より $${2 * R}\\times ${2 * R}\\div 2=${2 * R * R}$\nよって $${piTx(F(R * R))}-${2 * R * R}$（cm²）` },
        { q: '内側の小さな円の面積を求めなさい。', a: `$${piTx(F(R * R, 2))}$ cm²`, sp: 20, pts: 6,
          e: `【考え方】小さな円は正方形の 4 辺にふれているから，正方形の 1 辺は小さな円の直径に等しい。\n小さな円の半径を $x$ cm とすると，正方形の 1 辺は $2x$ cm で，面積は $2x\\times 2x=4x^{2}$\n正方形の面積は，対角線 ${2 * R} cm より $${2 * R * R}$ cm² だから $4x^{2}=${2 * R * R}$ より $x^{2}=${tx(F(R * R, 2))}$\n円の面積は $\\pi\\times x^{2}=${piTx(F(R * R, 2))}$（cm²）` },
      ], spec: { R },
    };
  } });

/* ---- 三日月形（ヒポクラテスの月） ---- */
T({ id: 'heimen_ex_lune', kind: 'block', unit: 'heimen', name: '直角三角形と 3 つの半円（三日月形の面積）', level: 4, kw: '入試 半円 直角三角形 三日月 面積 まわりの長さ 色のついた部分',
  gen(r) {
    const [b, c, a] = r.pick(EX_TRIPLE), A = [0, 0], B = [0, b], C = [c, 0], M = [c / 2, b / 2], ph = (Math.atan2(b, c) * 180) / Math.PI;
    const l1 = DK.arcPts([0, b / 2], b / 2, 90, 270, 40).concat(DK.arcPts(M, a / 2, 180 + ph, 180 - ph, 40).slice(1, -1));
    const l2 = DK.arcPts([c / 2, 0], c / 2, 180, 360, 40).concat(DK.arcPts(M, a / 2, 360 - ph, 180 + ph, 40).slice(1, -1));
    const objs = [DK.poly(l1, [], 'gray', { w: 0.6 }), DK.poly(l2, [], 'gray', { w: 0.6 }), DK.poly([A, B, C], [], 'none', { w: 1.6 }), DK.arc([0, b / 2], b / 2, 90, 270), DK.arc([c / 2, 0], c / 2, 180, 360), DK.arc(M, a / 2, 180 - ph, 360 - ph),
      DK.ra(A, B, C), DK.pt(A, 'A', 'ne'), DK.pt(B, 'B', 'n'), DK.pt(C, 'C', 'e')];
    const hs = (x) => F(x * x, 8);
    return {
      instr: `右の図は，∠A $=90°$ の直角三角形 ABC（AB $=${b}$ cm，AC $=${c}$ cm，BC $=${a}$ cm）の 3 つの辺を，それぞれ直径とする半円をかいたものです。円周率は $\\pi$ として，色のついた部分（2 つの三日月形）について，次の問いに答えなさい。`,
      fig: exFit(objs, [], 1, 230),
      items: [
        { q: '面積の合計を求めなさい。', a: `${(b * c) / 2} cm²`, sp: 24, pts: 8,
          e: `【考え方】（色のついた部分）＝（半円 AB）＋（半円 AC）＋△ABC −（半円 BC）と考える。\n直径 $d$ cm の半円の面積は $\\frac{1}{2}\\pi\\times (\\frac{d}{2})^{2}=\\frac{d^{2}}{8}\\pi$ だから，AB，AC，BC の半円は $${piTx(hs(b))}$，$${piTx(hs(c))}$，$${piTx(hs(a))}$\n$\\pi$ の部分は $${tx(hs(b))}+${tx(hs(c))}-${tx(hs(a))}=0$ となって消える。\n残るのは △ABC の面積 $\\frac{1}{2}\\times ${b}\\times ${c}=${(b * c) / 2}$\nよって ${(b * c) / 2} cm²` },
        { q: 'まわりの長さの合計を求めなさい。', a: `$${piTx(F(a + b + c, 2))}$ cm`, sp: 14, pts: 5,
          e: `【考え方】まわりの長さの合計は，3 つの半円の弧の長さの和。直径 $d$ cm の半円の弧は $\\pi\\times d\\times \\frac{1}{2}$。\n$\\pi\\times (${b}+${c}+${a})\\times \\frac{1}{2}$\n$=${piTx(F(a + b + c, 2))}$（cm）` },
      ], spec: { a, b, c },
    };
  } });

