/* ================================================================
   x_nzukei_en.js — 中学入試の図形：円・おうぎ形（面積・まわりの長さ）
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   どの問題も，図の座標から細かい多角形の面積（またはまわりの長さ）と，点の判定による数値積分を出し，
   円周率を本当の π にした正しい値と照らしてから返す（図・問題文・答えが食いちがわないように）。
   ================================================================ */
(() => {
  'use strict';
  const { I_PI, num, pv, piNote, region, TH } = NZ;

  /* ---------- 図と検算の道具 ---------- */
  const AP = (c, rr, a0, a1, n) => DK.arcPts(c, rr, a0, a1, n || 28);
  const shoe = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  const perim = (P) => { let s = 0; for (let i = 0; i < P.length; i++) s += G2.dist(P[i], P[(i + 1) % P.length]); return s; };
  const inD = (c, rr) => (x, y) => (x - c[0]) * (x - c[0]) + (y - c[1]) * (y - c[1]) < rr * rr;
  const inP = (P) => (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const dSeg = (p, a, b) => { const v = G2.sub(b, a), w = G2.sub(p, a), t = Math.max(0, Math.min(1, (v[0] * w[0] + v[1] * w[1]) / (v[0] * v[0] + v[1] * v[1]))); return G2.dist(p, G2.add(a, G2.mul(v, t))); };
  const gridA = (pred, box, n) => { n = n || 260; const [x0, y0, x1, y1] = box, hx = (x1 - x0) / n, hy = (y1 - y0) / n; let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (pred(x0 + (i + 0.5) * hx, y0 + (j + 0.5) * hy)) c++; return c * hx * hy; };
  const near = (v, ex, tol, msg) => chkOk(Math.abs(v - ex) <= tol * Math.abs(ex) + 1e-9, `${msg}（${v} と ${ex}）`);
  /* 小数第 2 位までで書ける数か */
  const ok2 = (f) => { const d = decStr(F(f)); return d !== null && (d.split('.')[1] || '').length <= 2; };
  /* a×π＋b の本当の値 */
  const exv = (a, b) => F(a).v * Math.PI + F(b || 0).v;
  /* 面積の検算：多角形（polys の和 − holes）と，点の判定 pred の数値積分の 2 通りで ex（cm²）と比べる。k2 は（cm／目もり）² */
  const chkArea = (polys, holes, pred, box, k2, ex, msg) => {
    const A1 = (polys.reduce((s, P) => s + shoe(P), 0) - (holes || []).reduce((s, P) => s + shoe(P), 0)) * k2;
    near(A1, ex, 0.004, msg + '・多角形');
    near(gridA(pred, box) * k2, ex, 0.02, msg + '・数値積分');
  };
  const cm2 = (f) => `$${num(f)}$ cm²`;
  const FP = 138;
  /* 円周率を π とした式の 1 行。a が負で b が正なら「100−25π」の順に書く */
  /* 係数は 12.5π のように小数で書く（分数の TeX にしない） */
  const pc = (a) => a.eq(1) ? '\\pi' : a.eq(-1) ? '-\\pi' : `${num(a)}\\pi`;
  const pn = (a, b, unit) => {
    a = F(a); b = F(b || 0);
    const pa = pc(a.abs()), s = a.n < 0 && b.n > 0 ? `${num(b)}-${pa}` : b.n === 0 ? pc(a) : `${pc(a)}${b.n > 0 ? '+' : '-'}${num(b.abs())}`;
    return `（円周率を $\\pi$ とすると $${s}$ ${unit}）`;
  };   // 正方形に近い図の大きさ（px）。1 枚に 4 問入るように
  /* 多角形の重心（ア・イの文字を置く場所） */
  const cen = (P) => { let A = 0, cx = 0, cy = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; } return [cx / (3 * A), cy / (3 * A)]; };

  /* ---- 葉っぱ形：正方形の中の 2 つの四分円の重なり ---- */
  T({ id: 'nzukei_en_leaf', unit: 'nzukei', sub: 'en', level: 2, name: '葉っぱ形（正方形と 2 つの四分円）', kw: '中学入試 葉っぱ形 レンズ形 四分円 正方形 0.57 面積 円',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const s = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 20]);
      const A = [0, 0], B = [5, 0], C = [5, 5], D = [0, 5];
      const leaf = DK.arcPts(A, 5, 0, 90, 20).concat(DK.arcPts(C, 5, 180, 270, 20));
      const objs = [region(leaf), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.arc(A, 5, 0, 90), DK.arc(C, 5, 180, 270), DK.dim(A, B, `${s} cm`, 0.7)];
      const q2 = pv(F(s * s, 2), 0), ans = pv(F(s * s, 2), -s * s);
      return { q: `右の図は，1 辺が ${s} cm の正方形 ABCD の中に，頂点 A，C を中心とする半径 ${s} cm の四分円（円の $\\frac{1}{4}$）をかいたものです。色のついた部分の面積を求めなさい。`,
        a: `$${num(ans)}$ cm²`,
        e: `【考え方】四分円 2 つを重ねると，正方形より「色のついた部分（葉っぱ形）」の分だけ多くなる。\n四分円 2 つ分の面積は，半径 ${s} cm の円の半分と同じだから $${s}\\times ${s}\\times 3.14\\div 2=${num(q2)}$（cm²）\n葉っぱ形 ＝ 四分円 × 2 − 正方形 だから\n$${num(q2)}-${s}\\times ${s}=${num(ans)}$（cm²）\n${pn(F(s * s, 2), -s * s, 'cm²')}`,
        fig: exFit(objs, [], 0.8, 170) };
    } });

  /* ---- 正方形 − 四分円，正方形とぴったり入った円のすき間 ---- */
  T({ id: 'nzukei_en_sq_gap', unit: 'nzukei', sub: 'en', level: 2, name: '正方形と四分円・円のすき間', kw: '中学入試 正方形 四分円 内接円 すき間 面積 円 ぴったり入った円',
    instr: I_PI, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const v = r.pick(['corner', 'corner2', 'in4', 'in1']);
      const s = r.pick(v === 'in1' ? [4, 8, 12, 16, 20] : [4, 6, 8, 10, 12, 16, 20]);
      const L = 5, A = [0, 0], B = [L, 0], C = [L, L], D = [0, L], O = [L / 2, L / 2], h = L / 2, k = s / L, S = s * s;
      let mk, pred, arcs, q, e, a, b;
      if (v === 'corner') {
        mk = (n) => [[B, C, D].concat(AP(A, L, 90, 0, n))];
        pred = (x, y) => !inD(A, L)(x, y);
        arcs = [DK.arc(A, L, 0, 90)];
        a = F(-S, 4); b = F(S);
        const q4 = pv(F(S, 4));
        q = `右の図は，1 辺が ${s} cm の正方形 ABCD と，頂点 A を中心とする半径 ${s} cm の四分円を組み合わせたものです。色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ 正方形 − 四分円 で求める。\n正方形の面積は $${s}\\times ${s}=${S}$（cm²）\n四分円の面積は $${s}\\times ${s}\\times 3.14\\div 4=${num(q4)}$（cm²）\nよって $${S}-${num(q4)}=${num(pv(a, b))}$（cm²）`;
      } else if (v === 'corner2') {
        mk = (n) => [[D, A, B].concat(AP(C, L, 270, 180, n)), [B, C, D].concat(AP(A, L, 90, 0, n))];
        pred = (x, y) => inD(A, L)(x, y) !== inD(C, L)(x, y);
        arcs = [DK.arc(A, L, 0, 90), DK.arc(C, L, 180, 270)];
        a = F(-S, 2); b = F(2 * S);
        const q4 = pv(F(S, 4)), one = pv(F(-S, 4), S);
        q = `右の図は，1 辺が ${s} cm の正方形 ABCD の中に，頂点 A，C を中心とする半径 ${s} cm の四分円を 2 つかいたものです。色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた 2 つの部分は，どちらも「正方形 − 四分円」と同じ形。\n四分円 1 つの面積は $${s}\\times ${s}\\times 3.14\\div 4=${num(q4)}$（cm²）\n正方形 − 四分円 ＝ $${S}-${num(q4)}=${num(one)}$（cm²）\nこれが 2 つ分だから $${num(one)}\\times 2=${num(pv(a, b))}$（cm²）`;
      } else {
        const corners = [[A, 270, 180], [B, 360, 270], [C, 90, 0], [D, 180, 90]];
        const pickC = v === 'in1' ? r.int(0, 3) : -1;
        const use = pickC < 0 ? corners : [corners[pickC]];
        mk = (n) => use.map(([P, a0, a1]) => [P].concat(AP(O, h, a0, a1, n)));
        const sg = pickC < 0 ? null : use[0][0];
        pred = (x, y) => !inD(O, h)(x, y) && (!sg || ((x > h) === (sg[0] > h) && (y > h) === (sg[1] > h)));
        arcs = [DK.circ(O, h)];
        const R = F(s, 2), cir = pv(R.mul(R)), gap = pv(R.mul(R).neg(), S);
        const lead = `1 辺が ${s} cm の正方形 ABCD の中に，円がぴったり入っています（円は正方形の 4 つの辺にくっついています）。`;
        const st = `【考え方】すき間 ＝ 正方形 − 円。円の直径は正方形の 1 辺と同じ長さ。\n円の半径は $${s}\\div 2=${num(R)}$（cm）だから，円の面積は\n$${num(R)}\\times ${num(R)}\\times 3.14=${num(cir)}$（cm²）\n正方形 − 円 ＝ $${S}-${num(cir)}=${num(gap)}$（cm²）`;
        if (v === 'in4') {
          a = R.mul(R).neg(); b = F(S);
          q = `右の図のように，${lead}色のついた部分の面積を求めなさい。`;
          e = st;
        } else {
          a = R.mul(R).neg().div(4); b = F(S, 4);
          q = `右の図のように，${lead}色のついた部分（正方形の角の 1 か所のすき間）の面積を求めなさい。`;
          e = `${st}\n4 か所のすき間は同じ形だから $${num(gap)}\\div 4=${num(pv(a, b))}$（cm²）`;
        }
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'sq_gap 小数');
      chkArea(mk(400), [], pred, [0, 0, L, L], k * k, exv(a, b), 'sq_gap ' + v);
      const objs = mk(28).map((P) => region(P)).concat([DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none')], arcs, [DK.dim(A, B, `${s} cm`, 0.7)]);
      return { q, a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- 大きい半円の中の小さい半円（まわりの長さ・面積） ---- */
  T({ id: 'nzukei_en_semis', unit: 'nzukei', sub: 'en', level: 2, name: '大きい半円の中の小さい半円', kw: '中学入試 半円 まわりの長さ 弧の長さ 直径の和 面積 アルベロス',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const v = r.pick(['peri', 'peri3', 'area', 'wave']);
      const ds = v === 'peri3' ? r.sample([2, 3, 4, 5, 6, 7, 8], 3) : v === 'peri' ? r.sample([2, 3, 4, 5, 6, 7, 8, 9, 10], 2) : r.sample([2, 4, 6, 8, 10, 12], 2);
      const AB = ds.reduce((s, x) => s + x, 0), W = 8, k = AB / W, M = [W / 2, 0], R = W / 2;
      const xs = [0]; ds.forEach((d) => xs.push(xs[xs.length - 1] + (d * W) / AB));
      const sm = ds.map((d, i) => ({ c: [(xs[i] + xs[i + 1]) / 2, 0], rr: (xs[i + 1] - xs[i]) / 2 }));
      const nm = ['A', 'C', 'D', 'B'].filter((x, i) => i === 0 || i === 3 || i < ds.length), names = ds.length === 2 ? ['A', 'C', 'B'] : nm;
      const P = xs.map((x) => [x, 0]);
      const low = v === 'wave';
      const mk = (n) => [AP(M, R, 0, 180, n).concat(...sm.map((c, i) => AP(c.c, c.rr, 180, low && i === 0 ? 360 : 0, n)))];
      const segName = (i) => names[i] + names[i + 1];
      const lens = ds.map((d, i) => `${segName(i)}＝${d} cm`).join('，');
      let q, e, a, b = F(0), ans;
      const Xb = pv(F(AB, 2));
      if (v === 'peri' || v === 'peri3') {
        a = F(AB); ans = pv(a);
        near(perim(mk(600)[0]) * k, exv(a), 0.003, 'semis peri');
        const list = ds.join('+');
        q = `右の図は，AB を直径とする半円の中に，${ds.map((d, i) => segName(i)).join('，')} をそれぞれ直径とする半円をかいたものです。${lens} のとき，色のついた部分のまわりの長さを求めなさい。`;
        e = `【考え方】半円の弧の長さは 直径 × 3.14 ÷ 2。小さい半円の弧はまとめて計算する。\n大きい半円の弧は $${AB}\\times 3.14\\div 2=${num(Xb)}$（cm）\n小さい半円の弧の和は $(${list})\\times 3.14\\div 2$\n$=${AB}\\times 3.14\\div 2=${num(Xb)}$（cm）で，大きい半円の弧と同じ長さ。\nまわりの長さは $${num(Xb)}\\times 2=${num(ans)}$（cm）\n${pn(a, 0, 'cm')}`;
        return { q, a: `$${num(ans)}$ cm`, e, fig: this.fig(mk, P, names, sm, ds, low, M, R) };
      }
      const Rc = F(AB, 2), r1 = F(ds[0], 2), r2 = F(ds[1], 2), sq = (f) => f.mul(f);
      const inner = low ? sq(Rc).sub(sq(r2)).add(sq(r1)) : sq(Rc).sub(sq(r1)).sub(sq(r2));
      a = inner.div(2); ans = pv(a);
      const pred = low ? (x, y) => (y > 0 && inD(M, R)(x, y) && !inD(sm[1].c, sm[1].rr)(x, y)) || (y < 0 && inD(sm[0].c, sm[0].rr)(x, y))
        : (x, y) => y > 0 && inD(M, R)(x, y) && !inD(sm[0].c, sm[0].rr)(x, y) && !inD(sm[1].c, sm[1].rr)(x, y);
      chkArea(mk(400), [], pred, [0, -R, W, R], k * k, exv(a), 'semis ' + v);
      const RR = `${num(Rc)}\\times ${num(Rc)}`, A1 = `${num(r1)}\\times ${num(r1)}`, A2 = `${num(r2)}\\times ${num(r2)}`;
      if (!low) {
        q = `右の図は，AB を直径とする半円の中に，AC，CB をそれぞれ直径とする半円をかいたものです。${lens} のとき，色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ 大きい半円 − 小さい半円 2 つ。\n半径は順に $${num(Rc)}$ cm，$${num(r1)}$ cm，$${num(r2)}$ cm。どれも「半径×半径×3.14÷2」なので，3.14÷2 をまとめる。\n$(${RR}-${A1}-${A2})\\times 3.14\\div 2$\n$=${num(inner)}\\times 3.14\\div 2=${num(ans)}$（cm²）`;
      } else {
        q = `右の図は，AB を直径とする半円と，AC，CB をそれぞれ直径とする半円を組み合わせたものです。AC を直径とする半円は AB の下側に，CB を直径とする半円は上側にあります。${lens} のとき，色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ 大きい半円 − 半円 CB ＋ 半円 AC。\n半径は順に $${num(Rc)}$ cm，$${num(r2)}$ cm，$${num(r1)}$ cm。どれも「半径×半径×3.14÷2」なので，3.14÷2 をまとめる。\n$(${RR}-${A2}+${A1})\\times 3.14\\div 2$\n$=${num(inner)}\\times 3.14\\div 2=${num(ans)}$（cm²）`;
      }
      return { q, a: cm2(ans), e: `${e}\n${pn(a, 0, 'cm²')}`, fig: this.fig(mk, P, names, sm, ds, low, M, R) };
    },
    fig(mk, P, names, sm, ds, low, M, R) {
      const W = P[P.length - 1][0];
      const objs = [region(mk(30)[0]), TH(P[0], P[P.length - 1]), DK.arc(M, R, 0, 180)];
      sm.forEach((c, i) => objs.push(DK.arc(c.c, c.rr, low && i === 0 ? 180 : 0, low && i === 0 ? 360 : 180)));
      P.forEach((p, i) => objs.push(DK.pt(p, names[i], i === 0 ? 'w' : i === P.length - 1 ? 'e' : low ? 'se' : 's', { dot: false })));
      const lowY = low ? sm[0].rr + 0.45 : 1.05;
      ds.forEach((d, i) => objs.push(DK.txt([(P[i][0] + P[i + 1][0]) / 2, low && i === 0 ? -lowY : -1.05], `${d} cm`, { sz: 13 })));
      return exFit(objs, [[0, -lowY - 0.3], [W, R]], 0.6, 180);
    } });

  /* ---- 円を束ねるひもの長さ・ひもで囲まれた部分の面積 ---- */
  T({ id: 'nzukei_en_string', unit: 'nzukei', sub: 'en', level: 2, name: '円を束ねるひもの長さ', kw: '中学入試 ひも 円 束ねる 接する 円周 直線部分 曲線部分 面積',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const v = r.pick(['row2', 'row3', 'row4', 'tri3', 'sq4', 'tri6', 'hex7', 'arow2', 'arow3', 'asq4']);
      const rad = r.pick([2, 3, 4, 5, 6, 10]), d = 2 * rad, s3 = Math.sqrt(3), isA = v[0] === 'a', lay = isA ? v.slice(1) : v;
      let cs, V;
      if (lay.startsWith('row')) { const n = Number(lay[3]); cs = Array.from({ length: n }, (x, i) => [2 * i, 0]); V = [cs[0], cs[n - 1]]; }
      else if (lay === 'tri3') { cs = [[0, 0], [2, 0], [1, s3]]; V = cs; }
      else if (lay === 'sq4') { cs = [[0, 0], [2, 0], [2, 2], [0, 2]]; V = cs; }
      else if (lay === 'tri6') { cs = [[0, 0], [2, 0], [4, 0], [1, s3], [3, s3], [2, 2 * s3]]; V = [[0, 0], [4, 0], [2, 2 * s3]]; }
      else { cs = [[0, 0]].concat([0, 60, 120, 180, 240, 300].map((t) => G2.pr([0, 0], 2, t))); V = cs.slice(1); }
      const N = cs.length, m = V.length, nr = V.map((P, i) => G2.deg(P, V[(i + 1) % m]) - 90);
      const band = (n) => { let pts = []; for (let i = 0; i < m; i++) { const Q = V[(i + 1) % m], a0 = nr[i]; let a1 = nr[(i + 1) % m]; while (a1 <= a0) a1 += 360; pts = pts.concat(AP(Q, 1, a0, a1, n)); } return pts; };
      const edges = V.reduce((s, P, i) => s + G2.dist(P, V[(i + 1) % m]), 0);   // 目もり（直径 2）
      const cnt = Math.round(edges / 2);                                       // まっすぐな部分は直径の何本分か
      const strObjs = [];
      for (let i = 0; i < m; i++) {
        const P = V[i], Q = V[(i + 1) % m], a0 = nr[i]; let a1 = nr[(i + 1) % m]; while (a1 <= a0) a1 += 360;
        strObjs.push(DK.seg(G2.pr(P, 1, a0), G2.pr(Q, 1, a0), { w: 2.2 }), DK.arc(Q, 1, a0, a1, { w: 2.2 }));
      }
      const c0 = lay === 'hex7' ? cs[1] : cs[0], gc = [cs.reduce((s, p) => s + p[0], 0) / N, cs.reduce((s, p) => s + p[1], 0) / N];
      const odir = G2.deg(gc, c0), rp = G2.pr(c0, 1, odir);
      const objs = [];
      const how = { row2: '横に 1 列に', row3: '横に 1 列に', row4: '横に 1 列に', tri3: '三角形の形に', sq4: '2 個ずつ 2 段の正方形の形に', tri6: '上から 1 個，2 個，3 個の三角形の形に', hex7: '1 個のまわりに 6 個がとり囲む形に' }[lay];
      const lead = `右の図のように，半径 ${rad} cm の円 ${N} 個が，${how}となりどうしぴったりくっつくように並んでいます。`;
      let q, e, a, b, ans;
      if (!isA) {
        a = F(d); b = F(d * cnt); ans = pv(a, b);
        near(perim(band(400)) * rad, exv(a, b), 0.003, 'string 長さ');
        q = `${lead}そのまわりにひもを 1 周，たるまないようにかけました。ひもの長さを求めなさい。ただし，ひもの太さと結び目は考えません。`;
        const C = pv(d);
        e = `【考え方】ひもを「まっすぐな部分」と「円にそって曲がる部分」に分ける。\nまっすぐな部分は，となりの円の中心を結ぶ長さ（直径 ${d} cm）の ${cnt} 本分で $${d}\\times ${cnt}=${d * cnt}$（cm）\n曲がる部分の中心角をすべて合わせると 360° になるので，曲がる部分の和は円 1 つの円周と同じで\n$${d}\\times 3.14=${num(C)}$（cm）\nよって $${d * cnt}+${num(C)}=${num(ans)}$（cm）\n${pn(a, b, 'cm')}`;
      } else {
        const hullA = m > 2 ? shoe(V) : 0;
        a = F(rad * rad); b = F(Math.round((hullA + edges) * rad * rad)); ans = pv(a, b);
        const pred = (x, y) => (m > 2 && inP(V)(x, y)) || V.some((P, i) => dSeg([x, y], P, V[(i + 1) % m]) < 1);
        const bx = [Math.min(...V.map((p) => p[0])) - 1, Math.min(...V.map((p) => p[1])) - 1, Math.max(...V.map((p) => p[0])) + 1, Math.max(...V.map((p) => p[1])) + 1];
        chkArea([band(400)], [], pred, bx, rad * rad, exv(a, b), 'string 面積');
        objs.push(region(band(30)));
        q = `${lead}そのまわりにひもを 1 周，たるまないようにかけました。ひもで囲まれた部分（色のついた部分。円の部分もふくむ）の面積を求めなさい。`;
        const Cr = pv(rad * rad);
        if (lay === 'sq4') {
          e = `【考え方】ひもで囲まれた部分を，まん中の正方形，まわりの長方形 4 つ，角の四分円 4 つに分ける。\nまん中の正方形（1 辺 ${d} cm）は $${d}\\times ${d}=${d * d}$（cm²）\n長方形 4 つ（たて ${rad} cm，横 ${d} cm）は $${rad}\\times ${d}\\times 4=${4 * rad * d}$（cm²）\n四分円 4 つで円 1 つ分だから $${rad}\\times ${rad}\\times 3.14=${num(Cr)}$（cm²）\nよって $${d * d}+${4 * rad * d}+${num(Cr)}=${num(ans)}$（cm²）`;
        } else {
          const n = N, Lr = d * (n - 1);
          e = `【考え方】ひもで囲まれた部分を，まん中の長方形と両はしの半円 2 つに分ける。\n長方形は たて ${d} cm，横 $${d}\\times ${n - 1}=${Lr}$（cm）で $${d}\\times ${Lr}=${d * Lr}$（cm²）\n半円 2 つで円 1 つ分だから $${rad}\\times ${rad}\\times 3.14=${num(Cr)}$（cm²）\nよって $${d * Lr}+${num(Cr)}=${num(ans)}$（cm²）`;
        }
        e += `\n${pn(a, b, 'cm²')}`;
      }
      cs.forEach((c) => objs.push(DK.circ(c, 1, { w: 1.1 })));
      const tp = G2.pr(c0, 1.75 + 0.55 * Math.abs(Math.cos((odir * Math.PI) / 180)), odir);
      objs.push(...strObjs, TH(c0, rp, { w: 1 }), DK.pt(c0, '', 'auto', { dot: true }), DK.txt(tp, `${rad} cm`, { sz: 13 }));
      return { q, a: isA ? cm2(ans) : `$${num(ans)}$ cm`, e, fig: exFit(objs, [], 0.6, lay.startsWith('row') ? 165 : 140) };
    } });

  /* ---- 三角形・四角形の角に集まるおうぎ形（角の和 → 合わせると半円・円） ---- */
  T({ id: 'nzukei_en_kado', unit: 'nzukei', sub: 'en', level: 2, name: '角に集まるおうぎ形（内角の和）', kw: '中学入試 おうぎ形 内角の和 180° 360° 半円 合わせる 三角形 四角形 面積',
    instr: I_PI, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const v = r.pick(['tri3', 'tri3r', 'rt2', 'quad4']);
      let V, rho, k, a, b, q, e, mkR, mkH = () => [], pred, bx, names;
      const secs = (Vs, rr, n) => Vs.map((P, i) => { const nx = Vs[(i + 1) % Vs.length], pr = Vs[(i + Vs.length - 1) % Vs.length]; let a0 = G2.deg(P, nx), a1 = G2.deg(P, pr); while (a1 <= a0) a1 += 360; return { P, a0, a1, pts: [P].concat(AP(P, rr, a0, a1, n)) }; });
      if (v === 'tri3' || v === 'tri3r') {
        const o = tryUntil(() => { const bse = r.pick([6, 8, 10, 12]), hh = r.pick([4, 5, 6, 7, 8]), x = r.int(2, bse - 2), rr = r.pick([1, 2]); return { bse, hh, x, rr }; },
          (z) => { const A = [z.x, z.hh], B = [0, 0], C = [z.bse, 0]; const mn = Math.min(G2.dist(A, B), G2.dist(B, C), G2.dist(C, A)); return z.rr * 2.2 <= mn && G2.ang(A, B, C) < 105 && z.hh / z.bse >= 0.5 && z.hh / z.bse <= 1 && (v === 'tri3' || (z.bse * z.hh) % 2 === 0); });
        const A = [o.x, o.hh], B = [0, 0], C = [o.bse, 0]; V = [B, C, A]; rho = o.rr; k = 1; names = ['B', 'C', 'A'];
        if (v === 'tri3') {
          /* 三角形の辺の長さは問題に出さないので，図はおうぎ形が見やすい大きさにして，半径（cm）だけを変える */
          const rc = r.pick([2, 3, 4, 5, 6, 10]); rho = 0.34 * Math.min(G2.dist(A, B), G2.dist(B, C), G2.dist(C, A)); k = rc / rho;
          const half = pv(F(rc * rc, 2));
          a = F(rc * rc, 2); b = F(0);
          mkR = (n) => secs(V, rho, n).map((s) => s.pts);
          pred = (x, y) => V.some((P) => inD(P, rho)(x, y)) && inP(V)(x, y);
          q = `右の図は，三角形 ABC の 3 つの頂点 A，B，C を中心として，三角形の内側に半径 ${rc} cm のおうぎ形を 3 つかいたものです。色のついた部分の面積の和を求めなさい。`;
          e = `【考え方】3 つのおうぎ形の中心角の和は，三角形の 3 つの角の和で 180°。\nだから 3 つのおうぎ形を集めると，半径 ${rc} cm の半円になる。\n$${rc}\\times ${rc}\\times 3.14\\div 2=${num(half)}$（cm²）`;
        } else {
          const half = pv(F(rho * rho, 2));
          a = F(-rho * rho, 2); b = F(o.bse * o.hh, 2);
          mkR = () => [V]; mkH = (n) => secs(V, rho, n).map((s) => s.pts);
          pred = (x, y) => !V.some((P) => inD(P, rho)(x, y)) && inP(V)(x, y);
          q = `右の図の三角形 ABC は，BC＝${o.bse} cm，高さ（A から BC にひいた垂線の長さ）が ${o.hh} cm です。3 つの頂点 A，B，C を中心として，半径 ${rho} cm のおうぎ形を 3 つかきました。色のついた部分の面積を求めなさい。`;
          e = `【考え方】色のついた部分 ＝ 三角形 − おうぎ形 3 つ。おうぎ形の中心角の和は 180° だから，3 つ合わせて半円。\n三角形 ABC は $${o.bse}\\times ${o.hh}\\div 2=${o.bse * o.hh / 2}$（cm²）\nおうぎ形 3 つは $${rho}\\times ${rho}\\times 3.14\\div 2=${num(half)}$（cm²）\nよって $${o.bse * o.hh / 2}-${num(half)}=${num(pv(a, b))}$（cm²）`;
        }
        bx = [0, 0, o.bse, o.hh];
      } else if (v === 'rt2') {
        const o = tryUntil(() => ({ ca: r.pick([6, 8, 10, 12]), cb: r.pick([6, 8, 10, 12]), rr: r.pick([2, 4]) }), (z) => z.ca !== z.cb && z.rr * 2 < Math.min(z.ca, z.cb) && Math.max(z.ca, z.cb) / Math.min(z.ca, z.cb) <= 1.7);
        const C = [0, 0], A = [o.ca, 0], B = [0, o.cb]; V = [C, A, B]; rho = o.rr; k = 1; names = ['C', 'A', 'B'];
        a = F(-rho * rho, 4); b = F(o.ca * o.cb, 2);
        mkR = () => [V]; mkH = (n) => secs(V, rho, n).slice(1).map((s) => s.pts);
        pred = (x, y) => inP(V)(x, y) && !inD(A, rho)(x, y) && !inD(B, rho)(x, y);
        const qq = pv(F(rho * rho, 4));
        q = `右の図の三角形 ABC は，角 C が直角で，CA＝${o.ca} cm，CB＝${o.cb} cm の直角三角形です。頂点 A，B を中心として半径 ${rho} cm のおうぎ形を 2 つかきました。色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ 直角三角形 − おうぎ形 2 つ。角 A と角 B の和は $180°-90°=90°$ だから，2 つのおうぎ形を合わせると四分円。\n直角三角形は $${o.ca}\\times ${o.cb}\\div 2=${o.ca * o.cb / 2}$（cm²）\nおうぎ形 2 つは $${rho}\\times ${rho}\\times 3.14\\div 4=${num(qq)}$（cm²）\nよって $${o.ca * o.cb / 2}-${num(qq)}=${num(pv(a, b))}$（cm²）`;
        bx = [0, 0, o.ca, o.cb];
      } else {
        const o = tryUntil(() => ({ p: [[0, 0], [r.int(6, 8), r.int(-1, 0)], [r.int(7, 9), r.int(4, 6)], [r.int(0, 3), r.int(3, 6)]], rr: r.pick([2, 3, 4, 5, 6]) }),
          (z) => { const P = z.p; for (let i = 0; i < 4; i++) { const A = P[i], B = P[(i + 1) % 4], C = P[(i + 2) % 4]; if ((B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]) <= 0) return false; if (G2.dist(A, B) < 4) return false; } return true; });
        V = o.p; rho = 0.3 * Math.min(...V.map((P, i) => G2.dist(P, V[(i + 1) % 4]))); k = o.rr / rho; names = ['A', 'B', 'C', 'D'];
        a = F(o.rr * o.rr); b = F(0);
        mkR = (n) => secs(V, rho, n).map((s) => s.pts);
        pred = (x, y) => V.some((P) => inD(P, rho)(x, y)) && inP(V)(x, y);
        q = `右の図は，四角形 ABCD の 4 つの頂点を中心として，四角形の内側に半径 ${o.rr} cm のおうぎ形を 4 つかいたものです。色のついた部分の面積の和を求めなさい。`;
        e = `【考え方】4 つのおうぎ形の中心角の和は，四角形の 4 つの角の和で 360°。\nだから 4 つのおうぎ形を集めると，半径 ${o.rr} cm の円になる。\n$${o.rr}\\times ${o.rr}\\times 3.14=${num(pv(a))}$（cm²）`;
        bx = [-0.5, -1.5, 9.5, 6.5];
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'kado 小数');
      chkArea(mkR(400), mkH(400), pred, bx, k * k, exv(a, b), 'kado ' + v);
      const objs = mkR(30).map((P) => region(P)).concat(mkH(30).map((P) => region(P, 'white')));
      const nmOrd = v === 'quad4' ? names : V.map((P, i) => names[i]);
      objs.push(DK.poly(V, nmOrd, 'none'));
      secs(V, rho, 30).forEach((s, i) => { if (!(v === 'rt2' && i === 0)) objs.push(DK.arc(s.P, rho, s.a0, s.a1, { w: 1.2 })); });
      if (v === 'rt2') objs.push(DK.ra(V[0], V[1], V[2]), DK.dim(V[0], V[1], `${V[1][0]} cm`, 0.7), DK.dim(V[2], V[0], `${V[2][1]} cm`, 0.7));
      if (v === 'tri3r') { const H = [V[2][0], 0]; objs.push(TH(V[2], H, { dash: true }), DK.ra(H, V[1], V[2], { w: 1 }), DK.dim(V[0], V[1], `${V[1][0]} cm`, 0.7), DK.dim(H, V[2], `${V[2][1]} cm`, 0.5, { hz: true })); }
      return { q, a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- 花びら形（正方形の中の 4 つの半円の重なり） ---- */
  T({ id: 'nzukei_en_petal', unit: 'nzukei', sub: 'en', level: 3, name: '花びら形（正方形の中の 4 つの半円）', kw: '中学入試 花びら形 半円 正方形 葉っぱ形 重なり 0.57 面積',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['all4', 'one', 'white']);
      const s = r.pick([4, 6, 8, 10, 12, 20]), hc = s / 2, L = 6, h = 3, k = s / L, S = s * s;
      const A = [0, 0], B = [L, 0], C = [L, L], D = [0, L];
      const Mab = [h, 0], Mbc = [L, h], Mcd = [h, L], Mda = [0, h];
      const pet = (n) => [AP(Mda, h, 270, 360, n).concat(AP(Mab, h, 90, 180, n)), AP(Mab, h, 0, 90, n).concat(AP(Mbc, h, 180, 270, n)),
        AP(Mbc, h, 90, 180, n).concat(AP(Mcd, h, 270, 360, n)), AP(Mcd, h, 180, 270, n).concat(AP(Mda, h, 0, 90, n))];
      const cntIn = (x, y) => [Mab, Mbc, Mcd, Mda].filter((M) => inD(M, h)(x, y)).length;
      const pi = r.int(0, 3), cn = ['A', 'B', 'C', 'D'][pi];
      const H2 = hc * hc, leaf = pv(F(H2, 2), -H2), q2 = pv(F(H2, 2));
      let a, b, mkR, mkH = () => [], pred, q, e;
      const lead = `右の図は，1 辺が ${s} cm の正方形 ABCD の中に，4 つの辺をそれぞれ直径とする半円を 4 つかいたものです。`;
      const st = `【考え方】花びら 1 枚は，1 辺 ${num(F(hc))} cm の正方形の中の葉っぱ形（半径 ${num(F(hc))} cm の四分円 2 つの重なり）。\n花びら 1 枚 ＝ 四分円 × 2 − 小さい正方形\n四分円 2 つは $${num(F(hc))}\\times ${num(F(hc))}\\times 3.14\\div 2=${num(q2)}$（cm²）だから\n花びら 1 枚は $${num(q2)}-${num(F(hc))}\\times ${num(F(hc))}=${num(leaf)}$（cm²）`;
      if (v === 'all4') {
        a = F(2 * H2); b = F(-4 * H2); mkR = pet; pred = (x, y) => cntIn(x, y) >= 2;
        q = `${lead}色のついた部分（4 枚の花びらの形）の面積の和を求めなさい。`;
        e = `${st}\n4 枚で $${num(leaf)}\\times 4=${num(pv(a, b))}$（cm²）`;
      } else if (v === 'one') {
        a = F(H2, 2); b = F(-H2); mkR = (n) => [pet(n)[pi]];
        pred = (x, y) => cntIn(x, y) >= 2 && (x > h) === ([A, B, C, D][pi][0] > h) && (y > h) === ([A, B, C, D][pi][1] > h);
        q = `${lead}色のついた部分（頂点 ${cn} に向かってのびる花びら 1 枚）の面積を求めなさい。`;
        e = st;
      } else {
        a = F(-2 * H2); b = F(S + 4 * H2); mkR = () => [[A, B, C, D]]; mkH = pet; pred = (x, y) => cntIn(x, y) < 2;
        const all = pv(F(2 * H2), -4 * H2);
        q = `${lead}色のついた部分の面積を求めなさい。`;
        e = `${st}\n花びら 4 枚で $${num(leaf)}\\times 4=${num(all)}$（cm²）\n色のついた部分 ＝ 正方形 − 花びら 4 枚 ＝ $${S}-${num(all)}=${num(pv(a, b))}$（cm²）`;
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'petal 小数');
      chkArea(mkR(400), mkH(400), pred, [0, 0, L, L], k * k, exv(a, b), 'petal ' + v);
      const objs = mkR(30).map((P) => region(P)).concat(mkH(30).map((P) => region(P, 'white')), [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'),
        DK.arc(Mab, h, 0, 180, { w: 1.3 }), DK.arc(Mbc, h, 90, 270, { w: 1.3 }), DK.arc(Mcd, h, 180, 360, { w: 1.3 }), DK.arc(Mda, h, 270, 450, { w: 1.3 }), DK.dim(A, B, `${s} cm`, 0.7)]);
      return { q, a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- 半径がわからない円（半径×半径 がわかる） ---- */
  T({ id: 'nzukei_en_rr', unit: 'nzukei', sub: 'en', level: 3, name: '半径がわからない円（半径×半径を求める）', kw: '中学入試 半径×半径 正方形 対角線 円 四分円 面積 半径がわからない',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['circ_sq', 'q_sq', 'ring']);
      const aa = r.pick(v === 'ring' ? [2, 4, 6, 8, 10, 12] : [2, 3, 4, 5, 6, 8, 10, 12]), A2 = aa * aa;
      let a, b, mkR, mkH = () => [], pred, bx, k, objs = [], q, e;
      if (v === 'circ_sq' || v === 'ring') {
        const O = [0, 0], R = 3, side = R * Math.SQRT2; k = aa / side;
        const [Pa, Pb, Pc, Pd] = [135, 225, 315, 45].map((t) => G2.pr(O, R, t));
        if (v === 'circ_sq') {
          a = F(A2, 2); b = F(-A2);
          mkR = (n) => [45, 135, 225, 315].map((t) => AP(O, R, t, t + 90, n));
          pred = (x, y) => inD(O, R)(x, y) && !(Math.abs(x) < side / 2 && Math.abs(y) < side / 2);
          q = `右の図のように，1 辺が ${aa} cm の正方形 ABCD の 4 つの頂点が，円の周上にあります。色のついた部分の面積を求めなさい。`;
          const C = pv(F(A2, 2));
          e = `【考え方】円の半径はわからないが，「半径×半径」は正方形の面積からわかる。\n正方形の対角線 AC は円の直径。正方形の面積 ＝ 対角線×対角線÷2 ＝（半径×2）×（半径×2）÷2 ＝ 半径×半径×2\n正方形の面積は $${aa}\\times ${aa}=${A2}$ だから，半径×半径 ＝ $${A2}\\div 2=${num(F(A2, 2))}$\n円の面積は $${num(F(A2, 2))}\\times 3.14=${num(C)}$（cm²）\n色のついた部分 ＝ 円 − 正方形 ＝ $${num(C)}-${A2}=${num(pv(a, b))}$（cm²）`;
          objs.push(...mkR(30).map((P) => region(P)), DK.circ(O, R), DK.pt(O, 'O', 'n', { dot: true }), DK.ans(TH(Pa, Pc, { dash: true })));
        } else {
          const r2 = side / 2;
          a = F(A2, 4); b = F(0);
          mkR = (n) => [AP(O, R, 0, 360, 4 * n)]; mkH = (n) => [AP(O, r2, 0, 360, 4 * n)];
          pred = (x, y) => inD(O, R)(x, y) && !inD(O, r2)(x, y);
          const big = pv(F(A2, 2)), sml = pv(F(A2, 4));
          q = `右の図は，円の中に 1 辺 ${aa} cm の正方形 ABCD がぴったり入り（4 つの頂点が大きい円の周上にある），その正方形の中に小さい円がぴったり入ったものです。色のついた部分の面積を求めなさい。`;
          e = `【考え方】大きい円は半径がわからないが，「半径×半径」は正方形の面積からわかる。\n正方形の面積 ＝ 対角線×対角線÷2 ＝ 大きい円の 半径×半径×2 だから，半径×半径 ＝ $${aa}\\times ${aa}\\div 2=${num(F(A2, 2))}$\n大きい円は $${num(F(A2, 2))}\\times 3.14=${num(big)}$（cm²）\n小さい円の半径は $${aa}\\div 2=${num(F(aa, 2))}$（cm）で，$${num(F(aa, 2))}\\times ${num(F(aa, 2))}\\times 3.14=${num(sml)}$（cm²）\nよって $${num(big)}-${num(sml)}=${num(pv(a, b))}$（cm²）`;
          objs.push(region(mkR(30)[0]), region(mkH(30)[0], 'white'), DK.circ(O, R), DK.circ(O, r2), DK.ans(TH(Pa, Pc, { dash: true })));
        }
        bx = [-R, -R, R, R];
        objs.push(DK.poly([Pa, Pb, Pc, Pd], ['A', 'B', 'C', 'D'], 'none'), DK.dim(Pa, Pd, `${aa} cm`, -(R - side / 2 + 0.5), { fix: true }));
      } else {
        const O = [0, 0], R = 5, s = R / Math.SQRT2; k = aa / s;
        const A = [s, 0], B = [s, s], C = [0, s], E1 = [R, 0], E2 = [0, R];
        a = F(A2, 2); b = F(-A2);
        mkR = (n) => [[A, E1].concat(AP(O, R, 0, 90, n), [C, B])];
        pred = (x, y) => inD(O, R)(x, y) && !(x < s && y < s);
        const Q = pv(F(A2, 2));
        q = `右の図は，半径のわからない四分円（中心角 90° のおうぎ形）と，1 辺が ${aa} cm の正方形 OABC を組み合わせたものです。点 B は弧の上にあります。色のついた部分の面積を求めなさい。`;
        e = `【考え方】正方形の対角線 OB は四分円の半径。「半径×半径」は正方形の面積からわかる。\n正方形の面積 ＝ 対角線×対角線÷2 ＝ 半径×半径÷2\n正方形の面積は $${aa}\\times ${aa}=${A2}$ だから，半径×半径 ＝ $${A2}\\times 2=${2 * A2}$\n四分円は $${2 * A2}\\times 3.14\\div 4=${num(Q)}$（cm²）\nよって $${num(Q)}-${A2}=${num(pv(a, b))}$（cm²）`;
        objs.push(region(mkR(30)[0]), DK.seg(O, E1), DK.seg(O, E2), DK.arc(O, R, 0, 90), DK.poly([O, A, B, C], ['O', 'A', 'B', 'C'], 'none'), DK.ans(TH(O, B, { dash: true })), DK.dim(O, A, `${aa} cm`, 0.7));
        bx = [0, 0, R, R];
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'rr 小数');
      chkArea(mkR(400), mkH(400), pred, bx, k * k, exv(a, b), 'rr ' + v);
      return { q, a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- 中心角 45° のおうぎ形 − 直角二等辺三角形 ---- */
  T({ id: 'nzukei_en_sec45', unit: 'nzukei', sub: 'en', level: 3, name: '中心角 45° のおうぎ形と直角二等辺三角形', kw: '中学入試 45° おうぎ形 直角二等辺三角形 半径×半径 斜辺 面積',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['leg', 'hyp']);
      const c = r.pick([2, 4, 6, 8, 10, 12]), U = 4, A = [0, 0], C = [U, 0], B = [U, U], ABu = U * Math.SQRT2, D = [ABu, 0];
      const k = v === 'leg' ? c / U : c / ABu;
      let a, b, q, e;
      const lead = '右の図の三角形 ABC は，角 C が直角の直角二等辺三角形です。点 D は辺 AC を C の方にのばした直線上にあり，弧 BD は点 A を中心とする円の一部です。';
      if (v === 'leg') {
        a = F(c * c, 4); b = F(-c * c, 2);
        const sec = pv(a);
        q = `${lead}AC＝BC＝${c} cm のとき，色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ おうぎ形 ABD − 三角形 ABC。半径 AB の長さはわからないが，AB×AB はわかる。\n直角二等辺三角形だから ∠BAC＝45° で，おうぎ形の中心角は 45°。\nAB は 1 辺 ${c} cm の正方形の対角線だから，AB×AB÷2＝$${c}\\times ${c}$ より AB×AB＝$${2 * c * c}$\nおうぎ形 ABD は $${2 * c * c}\\times 3.14\\times\\frac{45}{360}=${num(sec)}$（cm²）\n三角形 ABC は $${c}\\times ${c}\\div 2=${c * c / 2}$（cm²）\nよって $${num(sec)}-${c * c / 2}=${num(pv(a, b))}$（cm²）`;
      } else {
        a = F(c * c, 8); b = F(-c * c, 4);
        const sec = pv(a);
        q = `${lead}AB＝${c} cm のとき，色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ おうぎ形 ABD − 三角形 ABC。\n直角二等辺三角形だから ∠BAC＝45° で，おうぎ形 ABD は半径 ${c} cm，中心角 45°。\nおうぎ形は $${c}\\times ${c}\\times 3.14\\times\\frac{45}{360}=${num(sec)}$（cm²）\n三角形 ABC は，斜辺 AB を底辺とみると高さは AB の半分の $${num(F(c, 2))}$ cm だから\n$${c}\\times ${num(F(c, 2))}\\div 2=${num(F(c * c, 4))}$（cm²）\nよって $${num(sec)}-${num(F(c * c, 4))}=${num(pv(a, b))}$（cm²）`;
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'sec45 小数');
      const mk = (n) => [[B, C].concat(AP(A, ABu, 0, 45, n))];
      chkArea(mk(400), [], (x, y) => inD(A, ABu)(x, y) && x > U && y > 0, [0, 0, ABu, U], k * k, exv(a, b), 'sec45 ' + v);
      const objs = [region(mk(30)[0]), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.seg(C, D), DK.arc(A, ABu, 0, 45), DK.pt(D, 'D', 's', { dot: false }), DK.ra(C, A, B)];
      if (v === 'leg') objs.push(DK.dim(A, C, `${c} cm`, 0.7), DK.seg(A, C, { mk: 't1', w: 0.01 }), DK.seg(C, B, { mk: 't1', w: 0.01 }));
      else objs.push(DK.dimAway(A, B, `${c} cm`, C, 0.6), DK.seg(A, C, { mk: 't1', w: 0.01 }), DK.seg(C, B, { mk: 't1', w: 0.01 }));
      return { q, a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- ヒポクラテスの月（直角三角形の 3 辺を直径とする半円） ---- */
  T({ id: 'nzukei_en_hippo', unit: 'nzukei', sub: 'en', level: 3, name: 'ヒポクラテスの月', kw: '中学入試 ヒポクラテスの月 月形 直角三角形 半円 半径×半径 面積',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const T3 = [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [5, 12, 13], [10, 24, 26], [8, 15, 17], [20, 21, 29], [15, 20, 25]];
      const t = r.pick(T3), sw = r.chance(0.5), BC = sw ? t[1] : t[0], CA = sw ? t[0] : t[1], AB = t[2];
      const W = 8, k = AB / W, A = [0, 0], B = [W, 0], O = [W / 2, 0], R = W / 2;
      const C = [(CA * CA / AB) / k, (CA * BC / AB) / k];
      const semi = (P, Q, away) => { const M = G2.mid(P, Q), rr = G2.dist(P, Q) / 2, side = (p) => (Q[0] - P[0]) * (p[1] - P[1]) - (Q[1] - P[1]) * (p[0] - P[0]); let a0 = G2.deg(M, P); if (side(G2.pr(M, rr, a0 + 90)) * side(away) > 0) a0 = G2.deg(M, Q); return { M, rr, a0, a1: a0 + 180 }; };
      const s1 = semi(A, C, B), s2 = semi(C, B, A);
      const lune = (s, n) => { const S = G2.pr(s.M, s.rr, s.a0), E = G2.pr(s.M, s.rr, s.a1); return AP(s.M, s.rr, s.a0, s.a1, n).concat(AP(O, R, G2.deg(O, E), G2.deg(O, S), n)); };
      const mk = (n) => [lune(s1, n), lune(s2, n)];
      const ans = F(BC * CA, 2);
      chkArea(mk(400), [], (x, y) => (inD(s1.M, s1.rr)(x, y) || inD(s2.M, s2.rr)(x, y)) && !inD(O, R)(x, y), [-2, -1, W + 2, R + 2], k * k, ans.v, 'hippo');
      const ra = F(BC, 2), rb = F(CA, 2), rc = F(AB, 2), sq = (f) => num(f.mul(f));
      const objs = mk(30).map((P) => region(P)).concat([DK.arc(O, R, 0, 180), DK.arc(s1.M, s1.rr, s1.a0, s1.a1), DK.arc(s2.M, s2.rr, s2.a0, s2.a1),
        DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.ra(C, A, B), DK.dim(A, B, `${AB} cm`, 0.7), DK.dimTo(C, A, `${CA} cm`, B, 0.35), DK.dimTo(B, C, `${BC} cm`, A, 0.35)]);
      return { q: `右の図は，角 C が直角の直角三角形 ABC の 3 つの辺を，それぞれ直径とする半円をかいたものです。AB＝${AB} cm，BC＝${BC} cm，CA＝${CA} cm のとき，色のついた部分（2 つの月形）の面積の和を求めなさい。`,
        a: `$${num(ans)}$ cm²`,
        e: `【考え方】色のついた部分 ＝ 半円 BC ＋ 半円 CA ＋ 三角形 ABC − 半円 AB。\n半円の面積は 半径×半径×3.14÷2 だから，「半径×半径」をくらべる。\n半円 BC と半円 CA：$${num(ra)}\\times ${num(ra)}+${num(rb)}\\times ${num(rb)}$\n$=${sq(ra)}+${sq(rb)}=${sq(rc)}$\n半円 AB：$${num(rc)}\\times ${num(rc)}=${sq(rc)}$\nだから 半円 BC ＋ 半円 CA ＝ 半円 AB で，色のついた部分 ＝ 三角形 ABC\n$${BC}\\times ${CA}\\div 2=${num(ans)}$（cm²）`,
        fig: exFit(objs, [], 0.7, 190) };
    } });

  /* ---- ルーローの三角形（まわりの長さ・面積） ---- */
  T({ id: 'nzukei_en_reuleaux', unit: 'nzukei', sub: 'en', level: 3, name: 'ルーローの三角形', kw: '中学入試 ルーローの三角形 正三角形 おうぎ形 60° まわりの長さ 弧 弓形 面積',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const v = r.pick(['peri', 'area', 'seg3']);
      const aa = v === 'peri' ? r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]) : r.pick([4, 6, 8, 10, 12, 20]);
      const L = 6, k = aa / L, A = [0, 0], B = [L, 0], C = [L / 2, (L * Math.sqrt(3)) / 2];
      const arcsP = (n) => [AP(A, L, 0, 60, n), AP(B, L, 120, 180, n), AP(C, L, 240, 300, n)];
      const mk = (n) => [arcsP(n).reduce((s, p) => s.concat(p), [])];
      const inR = (x, y) => inD(A, L + 1e-9)(x, y) && inD(B, L + 1e-9)(x, y) && inD(C, L + 1e-9)(x, y);
      const Tt = F(Math.round((aa * aa * Math.sqrt(3) / 4) * 100), 100), sec3 = pv(F(aa * aa, 2));
      let a, b, q, e, ans, objs;
      const lead = `右の図は，1 辺が ${aa} cm の正三角形 ABC の 3 つの頂点を中心として，残りの 2 つの頂点を結ぶ弧をかいたものです（ルーローの三角形）。`;
      if (v === 'peri') {
        a = F(aa); b = F(0); ans = pv(a);
        near(perim(mk(600)[0]) * k, exv(a), 0.003, 'reuleaux 周');
        q = `${lead}色のついた図形のまわりの長さを求めなさい。`;
        const one = pv(F(aa, 3));
        e = `【考え方】まわりは，半径 ${aa} cm・中心角 60° の弧 3 つでできている（正三角形の 1 つの角は 60°）。\n3 つの弧をまとめると，中心角の和は $60°\\times 3=180°$ だから\n$${aa}\\times 2\\times 3.14\\times\\frac{180}{360}=${num(ans)}$（cm）\n${pn(a, 0, 'cm')}`;
        objs = [region(mk(30)[0])];
      } else if (v === 'area') {
        a = F(aa * aa, 2); b = Tt.mul(-2); ans = pv(a, b);
        chkArea(mk(400), [], inR, [0, -1, L, L], k * k, (aa * aa * Math.PI) / 2 - 2 * (aa * aa * Math.sqrt(3)) / 4, 'reuleaux 面積');
        q = `${lead}1 辺が ${aa} cm の正三角形の面積を ${num(Tt)} cm² として，色のついた図形の面積を求めなさい。`;
        e = `【考え方】中心角 60° のおうぎ形 3 つを重ねると，まん中の正三角形だけが 3 回重なる。\nだから ルーローの三角形 ＝ おうぎ形 3 つ − 正三角形 2 つ\nおうぎ形 3 つは，中心角の和が 180° だから $${aa}\\times ${aa}\\times 3.14\\div 2=${num(sec3)}$（cm²）\n$${num(sec3)}-${num(Tt)}\\times 2=${num(ans)}$（cm²）`;
        objs = [region(mk(30)[0])];
      } else {
        a = F(aa * aa, 2); b = Tt.mul(-3); ans = pv(a, b);
        chkArea(arcsP(400), [], (x, y) => inR(x, y) && !inP([A, B, C])(x, y), [0, -1, L, L], k * k, (aa * aa * Math.PI) / 2 - 3 * (aa * aa * Math.sqrt(3)) / 4, 'reuleaux 弓形');
        q = `${lead}1 辺が ${aa} cm の正三角形の面積を ${num(Tt)} cm² として，色のついた部分（3 つの弓形）の面積の和を求めなさい。`;
        e = `【考え方】弓形 1 つ ＝ 中心角 60° のおうぎ形 − 正三角形。3 つまとめて計算する。\nおうぎ形 3 つは，中心角の和が 180° だから $${aa}\\times ${aa}\\times 3.14\\div 2=${num(sec3)}$（cm²）\n弓形 3 つ ＝ おうぎ形 3 つ − 正三角形 3 つ\n$${num(sec3)}-${num(Tt)}\\times 3=${num(ans)}$（cm²）`;
        objs = arcsP(30).map((P) => region(P));
      }
      chkOk(ok2(ans), 'reuleaux 小数');
      objs.push(DK.poly([A, B, C], ['A', 'B', 'C'], 'none', v === 'peri' ? { w: 1 } : {}), DK.arc(A, L, 0, 60), DK.arc(B, L, 120, 180), DK.arc(C, L, 240, 300), DK.dimTo(A, B, `${aa} cm`, C, 0.6));
      return { q, a: v === 'peri' ? `$${num(ans)}$ cm` : cm2(ans), e, fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- 等積変形・等積移動（半円の弧を分ける点，正方形の中の 2 つの半円） ---- */
  T({ id: 'nzukei_en_touseki', unit: 'nzukei', sub: 'en', level: 3, name: '等積変形・等積移動（半円・正方形）', kw: '中学入試 等積変形 等積移動 平行 弧の比 おうぎ形 半円 弓形 面積',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['div', 'div', 'cres1', 'cres2']);
      if (v === 'div') {
        const o = tryUntil(() => ({ km: r.pick([[1, 1], [1, 2], [1, 4], [2, 1], [1, 3], [3, 2]]), rad: r.int(2, 16) }), (z) => ok2(pv(F(z.rad * z.rad * 180 * z.km[1], 360 * (2 * z.km[0] + z.km[1])))));
        const [kk, mm] = o.km, rad = o.rad, ang = (180 * mm) / (2 * kk + mm), R = 4, k = rad / R;
        const O = [0, 0], A = [-R, 0], B = [R, 0], thD = (180 * kk) / (2 * kk + mm), D = G2.pr(O, R, thD), C = G2.pr(O, R, 180 - thD);
        const a = F(rad * rad * ang, 360), ans = pv(a);
        const mk = (n) => [[A, C].concat(AP(O, R, 180 - thD, thD, n))];
        chkArea(mk(400), [], (x, y) => (inD(O, R)(x, y) && y > C[1]) || inP([A, C, D])(x, y), [-R, 0, R, R], k * k, exv(a), 'touseki div');
        chkOk(ok2(ans), 'touseki 小数');
        const fr = F(ang, 360);
        const objs = [region(mk(30)[0]), DK.arc(O, R, 0, 180), DK.seg(A, B), TH(A, C), TH(A, D), DK.pt(A, 'A', 'w', { dot: false }), DK.pt(B, 'B', 'e', { dot: false }),
          DK.pt(C, 'C', 180 - thD, { dot: false, pd: 13 }), DK.pt(D, 'D', thD, { dot: false, pd: 13 }), DK.pt(O, 'O', 's', { dot: true }), DK.ans(TH(O, C, { dash: true })), DK.ans(TH(O, D, { dash: true })), DK.dim(A, B, `${2 * rad} cm`, 1.0)];
        return { q: `右の図は，AB を直径とする半円で，点 O は AB のまん中の点です。点 C，D は弧 AB 上にあって，弧 AC，弧 CD，弧 DB の長さの比は ${kk}：${mm}：${kk} です。AB＝${2 * rad} cm のとき，色のついた部分の面積を求めなさい。`,
          a: cm2(ans),
          e: `【考え方】三角形 ACD を，面積を変えずに三角形 OCD に移す（等積変形）。\n弧 AC と弧 DB の長さが等しいから，CD と AB は平行。\nだから △ACD と △OCD は，底辺 CD が共通で高さも等しく，面積が等しい。\n色のついた部分 ＝ △OCD ＋（弦 CD と弧 CD の間の部分）＝ おうぎ形 OCD\n∠COD $=180°\\times\\frac{${mm}}{${2 * kk + mm}}=${ang}°$ だから\n$${rad}\\times ${rad}\\times 3.14\\times\\frac{${ang}}{360}=${num(ans)}$（cm²）\n${pn(a, 0, 'cm²')}`,
          fig: exFit(objs, [], 0.7, 185) };
      }
      const s = r.pick([4, 6, 8, 10, 12, 14, 16, 20]), L = 6, h = 3, k = s / L, A = [0, 0], B = [L, 0], C = [L, L], D = [0, L], O = [h, h], M1 = [h, 0], M2 = [L, h];
      const two = v === 'cres2';
      const mk = (n) => [[A, B].concat(AP(M2, h, 270, 180, n), AP(M1, h, 90, 180, n))].concat(two ? [[B, C].concat(AP(M2, h, 90, 180, n), AP(M1, h, 90, 0, n))] : []);
      const ans = F(two ? s * s : s * s, two ? 2 : 4);
      chkArea(mk(400), [], (x, y) => { const p = y >= 0 && inD(M1, h)(x, y), q2 = x <= L && inD(M2, h)(x, y); return two ? p !== q2 : p && !q2; }, [0, 0, L, L], k * k, ans.v, 'touseki cres');
      const objs = mk(30).map((P) => region(P)).concat([DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.arc(M1, h, 0, 180), DK.arc(M2, h, 90, 270), DK.dim(A, B, `${s} cm`, 0.7),
        DK.ans(TH(A, O, { dash: true })), DK.ans(TH(O, B, { dash: true })), DK.ans(DK.pt(O, 'O', 'n', { dot: true }))].concat(two ? [DK.ans(TH(O, C, { dash: true }))] : []));
      const hs = num(F(s, 2)), tri = F(s * s, 4);
      return { q: `右の図は，1 辺が ${s} cm の正方形 ABCD の中に，辺 AB，辺 BC をそれぞれ直径とする半円をかいたものです。${two ? '色のついた部分（どちらか一方の半円だけに入っている部分）の面積の和' : '色のついた部分（辺 AB を直径とする半円のうち，もう一方の半円と重ならない部分）の面積'}を求めなさい。`,
        a: `$${num(ans)}$ cm²`,
        e: `【考え方】出っぱった弓形を，へこんだ弓形に移しかえる（等積移動）。\n正方形の対角線の交点を O とすると，2 つの半円はどちらも O を通る（半径はどちらも ${hs} cm）。\n線分 AO の外側にふくらむ弓形と，線分 BO から内側にへこむ弓形は，どちらも半径 ${hs} cm・中心角 90° の弓形で面積が等しい。\nだから${two ? '，それぞれの色のついた部分は △ABO，△BCO と同じ面積になる。' : '，色のついた部分の面積は △ABO と等しい。'}\n△ABO $=${s}\\times ${hs}\\div 2=${num(tri)}$（cm²）${two ? `\n2 つ分で $${num(tri)}\\times 2=${num(ans)}$（cm²）` : ''}`,
        fig: exFit(objs, [], 0.8, FP) };
    } });

  /* ---- 正三角形を見つける（半径と弦が等しい → 60°，30°。15° の角と高さ） ---- */
  T({ id: 'nzukei_en_eq60', unit: 'nzukei', sub: 'en', level: 4, name: '正三角形・30° を見つけるおうぎ形', kw: '中学入試 正三角形 60° 30° 15° おうぎ形 弧 まわりの長さ 高さは半分 面積 弓形',
    instr: I_PI, grid: 1, sp: 36, pts: 5,
    gen(r) {
      const v = r.pick(['qperi', 'sqperi', 's15a', 's15b']);
      if (v === 'qperi' || v === 'sqperi') {
        const L = 5, rad = v === 'qperi' ? r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]) : r.pick([3, 6, 9, 12, 15, 18]), k = rad / L;
        let mk, objs, q, e, a, b;
        if (v === 'qperi') {
          const O = [0, 0], A = [L, 0], B = [0, L], P = G2.pr(O, L, 60);
          mk = (n) => AP(A, L, 180, 120, n).concat(AP(O, L, 60, 90, n));
          a = F(rad, 2); b = F(rad);
          objs = [region(mk(30)), DK.seg(O, A), DK.seg(O, B), DK.arc(O, L, 0, 90), DK.arc(A, L, 120, 180), DK.pt(O, 'O', 'sw', { dot: false }), DK.pt(A, 'A', 's', { dot: false }), DK.pt(B, 'B', 'w', { dot: false }), DK.pt(P, 'P', 'ne', { dot: false }),
            DK.ans(TH(O, P, { dash: true })), DK.ans(TH(A, P, { dash: true })), DK.dim(O, A, `${rad} cm`, 0.7)];
          const arcs = pv(F(rad, 2));
          q = `右の図は，半径 ${rad} cm，中心角 90° のおうぎ形 OAB と，点 A を中心とする半径 ${rad} cm の円の一部（弧 OP）を組み合わせたものです。点 P は弧 AB 上にあります。色のついた部分のまわりの長さを求めなさい。`;
          e = `【考え方】補助線 OP，AP をひくと，OA＝OP＝AP（どれも半径）だから三角形 OAP は正三角形。\n∠OAP＝60°，∠AOP＝60° だから ∠POB＝$90°-60°=30°$\n弧 OP（中心 A，60°）と弧 PB（中心 O，30°）は半径が同じなので，まとめて\n$${rad}\\times 2\\times 3.14\\times\\frac{60+30}{360}=${num(arcs)}$（cm）\nこれに OB＝${rad} cm をたして $${num(arcs)}+${rad}=${num(pv(a, b))}$（cm）`;
        } else {
          const A = [0, 0], B = [L, 0], C = [L, L], D = [0, L], P = G2.pr(A, L, 60);
          mk = (n) => [D, C].concat(AP(B, L, 90, 120, n), AP(A, L, 60, 90, n));
          a = F(rad, 3); b = F(rad);
          objs = [region(mk(30)), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.arc(A, L, 0, 90), DK.arc(B, L, 90, 180), DK.pt(P, 'P', 's', { dot: false, pd: 15 }),
            DK.ans(TH(A, P, { dash: true })), DK.ans(TH(B, P, { dash: true })), DK.dim(A, B, `${rad} cm`, 0.7)];
          const arcs = pv(F(rad, 3));
          q = `右の図は，1 辺が ${rad} cm の正方形 ABCD の中に，頂点 A，B を中心とする半径 ${rad} cm の四分円をかいたもので，2 つの弧は点 P で交わっています。色のついた部分のまわりの長さを求めなさい。`;
          e = `【考え方】補助線 AP，BP をひくと，AB＝AP＝BP（どれも ${rad} cm）だから三角形 ABP は正三角形。\n∠PAB＝60° だから ∠DAP＝$90°-60°=30°$，同じように ∠PBC＝30°\n弧 DP と弧 PC は，どちらも半径 ${rad} cm・中心角 30° だから，合わせて\n$${rad}\\times 2\\times 3.14\\times\\frac{30}{360}\\times 2=${num(arcs)}$（cm）\nこれに DC＝${rad} cm をたして $${num(arcs)}+${rad}=${num(pv(a, b))}$（cm）`;
        }
        const ans = pv(a, b);
        chkOk(ok2(ans), 'eq60 小数');
        near(perim(mk(600)) * k, exv(a, b), 0.003, 'eq60 周');
        return { q, a: `$${num(ans)}$ cm`, e: `${e}\n${pn(a, b, 'cm')}`, fig: exFit(objs, [], 0.8, FP) };
      }
      const rad = r.pick([6, 12, 18, 24, 30]), R = 4.5, k = rad / R, O = [0, 0], A = [-R, 0], B = [R, 0], P = G2.pr(O, R, 30), H = [P[0], 0];
      const tri = F(rad * rad, 4), sA = v === 's15a';
      const a = sA ? F(rad * rad, 12) : F(5 * rad * rad, 12), b = sA ? tri : tri.neg(), ans = pv(a, b);
      chkOk(ok2(ans), 'eq60 15 小数');
      const mk = (n) => (sA ? [[A].concat(AP(O, R, 30, 0, n))] : [AP(O, R, 30, 180, n)]);
      const lineAP = (x, y) => (P[0] - A[0]) * (y - A[1]) - (P[1] - A[1]) * (x - A[0]);
      chkArea(mk(400), [], (x, y) => inD(O, R)(x, y) && y > 0 && (sA ? lineAP(x, y) < 0 : lineAP(x, y) > 0), [-R, 0, R, R], k * k, exv(a, b), 'eq60 15');
      const objs = [region(mk(30)[0]), DK.arc(O, R, 0, 180), DK.seg(A, B), TH(A, P), DK.pt(A, 'A', 'w', { dot: false }), DK.pt(B, 'B', 'e', { dot: false }), DK.pt(P, 'P', 'ne', { dot: false }), DK.pt(O, 'O', 's', { dot: true }),
        DK.ang(A, B, P, '15°', { r: 2.2 }), DK.ans(TH(O, P, { dash: true })), DK.ans(TH(P, H, { dash: true })), DK.ans(DK.pt(H, 'H', 's', { dot: false })), DK.dim(A, B, `${2 * rad} cm`, 1.0)];
      const hh = num(F(rad, 2)), sec = pv(sA ? F(rad * rad, 12) : F(5 * rad * rad, 12));
      const common = `【考え方】補助線 OP をひく。15° から 30° の角を見つけ，「30° の直角三角形の高さは斜辺の半分」を使う。\nOA＝OP だから三角形 OAP は二等辺三角形で，∠OPA＝15°。外角より ∠POB＝$15°+15°=30°$\nP から AB に垂線 PH をひくと，三角形 OPH は 30° をもつ直角三角形（正三角形の半分）だから PH＝OP÷2＝$${hh}$ cm\n△OAP は，底辺 OA，高さ PH で $${rad}\\times ${hh}\\div 2=${num(tri)}$（cm²）`;
      const e = sA ? `${common}\n色のついた部分 ＝ △OAP ＋ おうぎ形 OPB（中心角 30°）\nおうぎ形は $${rad}\\times ${rad}\\times 3.14\\times\\frac{30}{360}=${num(sec)}$（cm²）\nよって $${num(tri)}+${num(sec)}=${num(ans)}$（cm²）`
        : `${common}\n色のついた部分 ＝ おうぎ形 OAP（中心角 $180°-30°=150°$）− △OAP\nおうぎ形は $${rad}\\times ${rad}\\times 3.14\\times\\frac{150}{360}=${num(sec)}$（cm²）\nよって $${num(sec)}-${num(tri)}=${num(ans)}$（cm²）`;
      return { q: `右の図は，AB を直径とする半円で，点 O は AB のまん中の点です。点 P は弧 AB 上にあり，角 PAB は 15° です。AB＝${2 * rad} cm のとき，${sA ? '色のついた部分（線分 AP，弧 PB，線分 BA で囲まれた部分）' : '色のついた部分（線分 AP と弧 AP で囲まれた部分）'}の面積を求めなさい。`,
        a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.7, 185) };
    } });

  /* ---- 四分円の中の半円（ア＝イ），四分円と弦の上の半円（月形） ---- */
  /* q_semi（ア＝イ）と q_chord（弦の上の半円）は同じ道具で作る。プリントごとに型を決められるよう別の ID にしてある */
  const qSemiGen = (v) => function (r) {
      const R = 5, O = [0, 0], A = [R, 0], B = [0, R];
      if (v === 'two') {
        const rad = r.pick([4, 6, 8, 10, 12, 14, 16, 18, 20, 24]), hc = rad / 2, h = R / 2, k = rad / R, M1 = [h, 0], M2 = [0, h];
        const a = F(hc * hc, 2), b = F(-hc * hc), ans = pv(a, b);
        const mk = (n) => [AP(O, R, 0, 90, n).concat(AP(M2, h, 90, 0, n), AP(M1, h, 90, 0, n))];
        chkArea(mk(400), [], (x, y) => inD(O, R)(x, y) && !inD(M1, h)(x, y) && !inD(M2, h)(x, y), [0, 0, R, R], k * k, exv(a, b), 'q_semi two');
        const lens = AP(M1, h, 90, 180, 30).concat(AP(M2, h, 270, 360, 30));
        const objs = [region(mk(30)[0]), DK.seg(O, A), DK.seg(O, B), DK.arc(O, R, 0, 90), DK.arc(M1, h, 0, 180), DK.arc(M2, h, 270, 450), DK.poly(lens, [], 'none', { w: 0.01 }),
          DK.pt(O, 'O', 'sw', { dot: false }), DK.pt(A, 'A', 's', { dot: false }), DK.pt(B, 'B', 'w', { dot: false }), DK.txt(G2.pr(O, 0.86 * R, 45), 'ア'), DK.txt(G2.pr(O, 0.36 * R, 45), 'イ'), DK.dim(O, A, `${rad} cm`, 0.7)];
        const H = num(F(hc)), q2 = pv(F(hc * hc, 2)), semi2 = pv(F(hc * hc));
        return { q: `右の図は，半径 ${rad} cm，中心角 90° のおうぎ形 OAB の中に，OA，OB をそれぞれ直径とする半円をかいたものです。2 つの半円が重なった部分をイとします。どちらの半円にも入らない部分（色のついた部分ア）の面積を求めなさい。`,
          a: cm2(ans),
          e: `【考え方】半円 2 つの面積の和と，おうぎ形の面積をくらべる。\n半円 2 つは $${H}\\times ${H}\\times 3.14\\div 2\\times 2=${num(semi2)}$（cm²）\nおうぎ形は $${rad}\\times ${rad}\\times 3.14\\div 4=${num(semi2)}$（cm²）で，同じ面積。\nおうぎ形 ＝ 半円 ＋ 半円 − イ ＋ ア だから ア＝イ\nイは 1 辺 ${H} cm の正方形の中の葉っぱ形（半径 ${H} cm の四分円 2 つ − 正方形）で\n$${H}\\times ${H}\\times 3.14\\div 2-${H}\\times ${H}=${num(q2)}-${hc * hc}=${num(ans)}$（cm²）\n${pn(a, b, 'cm²')}`,
          fig: exFit(objs, [], 0.8, FP) };
      }
      const rad = r.int(2, 12), k = rad / R, M = [R / 2, R / 2], rho = R / Math.SQRT2;
      const ans = F(rad * rad, 2);
      const mk = (n) => [AP(M, rho, -45, 135, n).concat(AP(O, R, 90, 0, n))];
      chkArea(mk(400), [], (x, y) => inD(M, rho)(x, y) && !inD(O, R)(x, y), [0, 0, R + 1.2, R + 1.2], k * k, ans.v, 'q_semi chord');
      const objs = [region(mk(30)[0]), DK.seg(O, A), DK.seg(O, B), DK.arc(O, R, 0, 90), TH(A, B), DK.arc(M, rho, -45, 135), DK.pt(O, 'O', 'sw', { dot: false }), DK.pt(A, 'A', 's', { dot: false }), DK.pt(B, 'B', 'w', { dot: false }), DK.ra(O, A, B), DK.dim(O, A, `${rad} cm`, 0.7)];
      const S2 = 2 * rad * rad;
      return { q: `右の図は，半径 ${rad} cm，中心角 90° のおうぎ形 OAB と，弦 AB を直径とする半円を組み合わせたものです。色のついた部分（2 つの弧で囲まれた部分）の面積を求めなさい。`,
        a: `$${num(ans)}$ cm²`,
        e: `【考え方】色のついた部分 ＝ 半円 AB ＋ △OAB − おうぎ形 OAB。AB の長さはわからないが，AB×AB はわかる。\nAB は 1 辺 ${rad} cm の正方形の対角線だから，AB×AB÷2＝$${rad}\\times ${rad}$ より AB×AB＝$${S2}$\n半円 AB は（AB÷2）×（AB÷2）×3.14÷2 ＝ AB×AB×3.14÷8 だから\n$${S2}\\times 3.14\\div 8=${rad}\\times ${rad}\\times 3.14\\div 4$\nこれは半径 ${rad} cm の四分円，つまりおうぎ形 OAB の面積と同じ。\nだから 色のついた部分 ＝ △OAB ＝ $${rad}\\times ${rad}\\div 2=${num(ans)}$（cm²）`,
        fig: exFit(objs, [], 0.8, FP) };
  };
  T({ id: 'nzukei_en_q_semi', unit: 'nzukei', sub: 'en', level: 4, name: '四分円の中の半円（ア＝イ）', kw: '中学入試 四分円 半円 ア＝イ 葉っぱ形 重なった部分 半径×半径 面積 くらべる',
    instr: I_PI, grid: 1, sp: 36, pts: 5, gen: qSemiGen('two') });
  T({ id: 'nzukei_en_q_chord', unit: 'nzukei', sub: 'en', level: 4, name: '四分円と弦の上の半円（月形）', kw: '中学入試 四分円 弦 半円 月形 半径×半径 面積 くらべる',
    instr: I_PI, grid: 1, sp: 36, pts: 5, gen: qSemiGen('chord') });

  /* ---- 共通部分の考え方の図（ア・イ）を組み立てる ---- */
  const AI = (cfg, n) => {
    /* 返り値：{ pa: アの多角形の列, pi: イの多角形の列, pa_pred, pi_pred, box } */
    const { t, R, H } = cfg;
    if (t === 'rect') {   // A を中心とする四分円（半径 R）と長方形（横 R，たて H）
      const A = [0, 0], F1 = [Math.sqrt(R * R - H * H), H], th = G2.deg(A, F1);
      return { pa: [[[0, H], [0, R]].concat(AP(A, R, 90, th, n))], pi: [[[R, H], [R, 0]].concat(AP(A, R, 0, th, n))],
        aP: (x, y) => inD(A, R)(x, y) && y > H, iP: (x, y) => x < R && y < H && !inD(A, R)(x, y), box: [0, 0, R, R] };
    }
    if (t === 'tri') {    // AB を直径とする半円（直径 R）と直角三角形（AB＝R，BC＝H，角 B が直角）
      const M = [R / 2, 0], rr = R / 2, phi = Math.atan2(H, R), ch = R * Math.cos(phi), G = [ch * Math.cos(phi), ch * Math.sin(phi)], th = G2.deg(M, G);
      const line = (x, y) => y * R - H * x;
      return { pa: [AP(M, rr, th, 180, n)], pi: [[G, [R, H]].concat(AP(M, rr, 0, th, n))],
        aP: (x, y) => y > 0 && inD(M, rr)(x, y) && line(x, y) > 0, iP: (x, y) => line(x, y) < 0 && x < R && y > 0 && !inD(M, rr)(x, y), box: [0, 0, R, Math.max(H, rr)] };
    }
    // 'semirect'：AB を直径とする半円（直径 R）と長方形（横 R，たて H）
    const M = [R / 2, 0], rr = R / 2, dx = Math.sqrt(rr * rr - H * H), F1 = [M[0] + dx, H], F2 = [M[0] - dx, H], t1 = G2.deg(M, F1), t2 = G2.deg(M, F2);
    return { pa: [AP(M, rr, t1, t2, n)], pi: [[F1, [R, H]].concat(AP(M, rr, 0, t1, n)), [F2, [0, H]].concat(AP(M, rr, 180, t2, n))],
      aP: (x, y) => y > H && inD(M, rr)(x, y), iP: (x, y) => y > 0 && y < H && x > 0 && x < R && !inD(M, rr)(x, y), box: [0, 0, R, rr] };
  };
  const aiObjs = (cfg, z, lbl) => {
    const { t, R, H } = cfg, o = z.pa.map((P) => region(P)).concat(z.pi.map((P) => region(P)));
    if (t === 'rect') {
      const A = [0, 0], B = [R, 0], C = [R, H], D = [0, H];
      o.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.seg(D, [0, R]), DK.arc(A, R, 0, 90), DK.txt([R * 0.12, (H + Math.sqrt(R * R - R * R * 0.0144)) / 2], 'ア'), DK.txt([(Math.sqrt(R * R - H * H * 0.7744) + R) / 2, H * 0.88], 'イ'), DK.dim(A, B, lbl, 0.7));
    } else if (t === 'tri') {
      const A = [0, 0], B = [R, 0], C = [R, H];
      o.push(DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.arc([R / 2, 0], R / 2, 0, 180), DK.ra(B, A, C), DK.txt([R * 0.3, R * 0.33], 'ア'), DK.txt([R * 0.87, H * 0.8], 'イ'), DK.dim(A, B, lbl, 0.7));
    } else {
      const A = [0, 0], B = [R, 0], C = [R, H], D = [0, H];
      o.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.arc([R / 2, 0], R / 2, 0, 180), TH([R / 2, R / 2 + 0.3], [R / 2, (H + R / 2) / 2]), DK.txt([R / 2, R / 2 + 0.7], 'ア'),
        TH([-0.75, H * 0.58], [0.3, H * 0.78]), DK.txt([-1.3, H * 0.5], 'イ'), TH([R + 0.75, H * 0.58], [R - 0.3, H * 0.78]), DK.txt([R + 1.3, H * 0.5], 'イ'), DK.dim(A, B, lbl, 0.7));
    }
    return o;
  };

  /* ---- 2 つの部分の面積が等しい → 長さを求める ---- */
  T({ id: 'nzukei_en_equal', unit: 'nzukei', sub: 'en', level: 3, name: '2 つの部分の面積が等しい → 長さを求める', kw: '中学入試 ア＝イ 面積が等しい 共通部分 長さを求める 四分円 半円 長方形 直角三角形',
    instr: I_PI, grid: 1, sp: 34, pts: 5,
    gen(r) {
      const t = r.pick(['rect', 'tri', 'semirect']);
      const L = t === 'semirect' ? r.pick([4, 8, 12, 16, 20]) : r.pick([2, 4, 6, 8, 10, 12, 16, 20]);
      const U = 6, k = L / U, Ht = t === 'semirect' ? (U * Math.PI) / 8 : (U * Math.PI) / 4;   // 本当の π で図をかく
      const cfg = { t, R: U, H: Ht }, z = AI(cfg, 400);
      const sa = z.pa.reduce((s, P) => s + shoe(P), 0), si = z.pi.reduce((s, P) => s + shoe(P), 0);
      near(sa, si, 0.004, 'equal ア＝イ（多角形）');
      near(gridA(z.aP, z.box), gridA(z.iP, z.box), 0.03, 'equal ア＝イ（数値積分）');
      const hA = t === 'semirect' ? pv(F(L, 8)) : pv(F(L, 4));
      near(hA.v / k, Ht, 0.001, 'equal 長さ');
      chkOk(ok2(hA), 'equal 小数');
      const objs = aiObjs(cfg, AI(cfg, 30), `${L} cm`);
      let q, e;
      if (t === 'rect') {
        const Q = pv(F(L * L, 4));
        q = `右の図のように，長方形 ABCD と，点 A を中心とし AB を半径とするおうぎ形（中心角 90°）が重なっています。AB＝${L} cm です。アとイの部分の面積が等しいとき，辺 AD の長さを求めなさい。`;
        e = `【考え方】アとイの両方に，重なっている部分（白い部分）をたしてくらべる。\nア ＋ 白い部分 ＝ おうぎ形，イ ＋ 白い部分 ＝ 長方形 で，ア＝イ だから おうぎ形 ＝ 長方形\nおうぎ形は $${L}\\times ${L}\\times 3.14\\div 4=${num(Q)}$（cm²）\n長方形 ABCD も ${num(Q)} cm² だから AD ＝ $${num(Q)}\\div ${L}=${num(hA)}$（cm）`;
      } else if (t === 'tri') {
        const S = pv(F(L * L, 8));
        q = `右の図のように，AB を直径とする半円と，角 B が直角の直角三角形 ABC が重なっています。AB＝${L} cm です。アとイの部分の面積が等しいとき，辺 BC の長さを求めなさい。`;
        e = `【考え方】アとイの両方に，重なっている部分（白い部分）をたしてくらべる。\nア ＋ 白い部分 ＝ 半円，イ ＋ 白い部分 ＝ 三角形 ABC で，ア＝イ だから 半円 ＝ 三角形 ABC\n半円は $${num(F(L, 2))}\\times ${num(F(L, 2))}\\times 3.14\\div 2=${num(S)}$（cm²）\n三角形 ABC ＝ AB × BC ÷ 2 だから BC ＝ $${num(S)}\\times 2\\div ${L}=${num(hA)}$（cm）`;
      } else {
        const S = pv(F(L * L, 8));
        q = `右の図のように，長方形 ABCD と，AB を直径とする半円が重なっています。AB＝${L} cm です。アの部分の面積と，イの 2 つの部分の面積の和が等しいとき，辺 AD の長さを求めなさい。`;
        e = `【考え方】アとイの両方に，重なっている部分（白い部分）をたしてくらべる。\nア ＋ 白い部分 ＝ 半円，イ（2 つ）＋ 白い部分 ＝ 長方形 だから 半円 ＝ 長方形\n半円は $${num(F(L, 2))}\\times ${num(F(L, 2))}\\times 3.14\\div 2=${num(S)}$（cm²）\n長方形 ABCD も ${num(S)} cm² だから AD ＝ $${num(S)}\\div ${L}=${num(hA)}$（cm）`;
      }
      const fa = t === 'semirect' ? F(L, 8) : F(L, 4);
      return { q, a: `$${num(hA)}$ cm`, e: `${e}\n${pn(fa, 0, 'cm')}`, fig: exFit(objs, [], 0.8, t === 'semirect' ? 190 : FP) };
    } });

  /* ---- 2 つの部分の面積の差（共通部分をたす） ---- */
  T({ id: 'nzukei_en_diff', unit: 'nzukei', sub: 'en', level: 4, name: '2 つの部分の面積の差（共通部分をたす）', kw: '中学入試 面積の差 ア−イ 共通部分 おうぎ形 正方形 円 直角三角形',
    instr: I_PI, grid: 1, sp: 34, pts: 5,
    gen(r) {
      const v = r.pick(['qtri', 'qsq', 'csq']);
      let q, e, a, b, ans, objs, mkA, mkI, pA, pI, box, k;
      if (v === 'qtri') {
        // 四分円（中心 A，半径 AB＝rad）と直角三角形 ABC（角 B＝90°，BC＝c）
        const o = tryUntil(() => ({ rad: r.pick([4, 6, 8, 10, 12]), c: r.int(2, 14) }), (z) => z.c !== z.rad && z.c >= z.rad * 0.5 && z.c <= z.rad * 1.6 && Math.abs(z.rad * z.rad * 0.785 - z.rad * z.c / 2) > 1 && ok2(pv(F(z.rad * z.rad, 4), F(-z.rad * z.c, 2))));
        const U = 5; k = o.rad / U; const A = [0, 0], B = [U, 0], C = [U, (o.c / o.rad) * U], E = [0, U];
        const phi = G2.deg(A, C), G = G2.pr(A, U, phi), line = (x, y) => y * C[0] - C[1] * x;
        mkA = (n) => [[A].concat(AP(A, U, phi, 90, n))]; mkI = (n) => [[G, C].concat(AP(A, U, 0, phi, n))];
        pA = (x, y) => inD(A, U)(x, y) && line(x, y) > 0 && x > 0; pI = (x, y) => line(x, y) < 0 && x < U && y > 0 && !inD(A, U)(x, y);
        box = [0, 0, U, Math.max(U, C[1])];
        a = F(o.rad * o.rad, 4); b = F(-o.rad * o.c, 2);
        const Q = pv(a), Tr = F(o.rad * o.c, 2);
        objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.seg(A, E), DK.arc(A, U, 0, 90), DK.ra(B, A, C), DK.txt(G2.pr(A, U * 0.7, (phi + 90) / 2), 'ア'), ...((c0) => { const yy = c0[1], cI = [(Math.max(Math.sqrt(Math.max(U * U - yy * yy, 0)), (yy * U) / C[1]) + U) / 2, yy], an = G2.deg(A, cI), lp = G2.pr(A, 0.66 * U, an * 0.55), ld = G2.sub(cI, lp), ln = Math.hypot(ld[0], ld[1]); return [TH(G2.add(lp, G2.mul(ld, 0.5 / ln)), cI), DK.txt(lp, 'イ')]; })(cen(mkI(30)[0])), DK.dim(A, B, `${o.rad} cm`, 0.7), DK.dimAway(B, C, `${o.c} cm`, A, 0.6)];
        q = `右の図のように，点 A を中心とし AB を半径とするおうぎ形（中心角 90°）と，角 B が直角の直角三角形 ABC が重なっています。AB＝${o.rad} cm，BC＝${o.c} cm です。`;
        const big = Q.cmp(Tr) > 0;
        q += big ? 'アの部分の面積からイの部分の面積をひいた差を求めなさい。' : 'イの部分の面積からアの部分の面積をひいた差を求めなさい。';
        if (!big) { a = a.neg(); b = b.neg(); }
        ans = pv(a, b);
        e = `【考え方】アとイの両方に，重なっている部分（白い部分）をたしても差は変わらない。\nア ＋ 白い部分 ＝ おうぎ形，イ ＋ 白い部分 ＝ 三角形 ABC\nおうぎ形は $${o.rad}\\times ${o.rad}\\times 3.14\\div 4=${num(Q)}$（cm²）\n三角形 ABC は $${o.rad}\\times ${o.c}\\div 2=${num(Tr)}$（cm²）\n差は ${big ? `$${num(Q)}-${num(Tr)}` : `$${num(Tr)}-${num(Q)}`}=${num(ans)}$（cm²）`;
      } else if (v === 'qsq') {
        // 四分円（中心 A，半径 rad）と正方形 ABCD（1 辺 s，s < rad < s×1.41）
        const o = tryUntil(() => ({ s: r.pick([4, 6, 8, 10]), rad: r.int(5, 14) }), (z) => z.rad > z.s * 1.12 && z.rad < z.s * 1.3 && ok2(pv(F(z.rad * z.rad, 4), -z.s * z.s)) && Math.abs(z.rad * z.rad * 0.785 - z.s * z.s) > 1);
        const U = 4.6; k = o.s / U; const Ru = (o.rad / o.s) * U, A = [0, 0], B = [U, 0], C = [U, U], D = [0, U];
        const yb = Math.sqrt(Ru * Ru - U * U), t1 = G2.deg(A, [U, yb]), t2 = G2.deg(A, [yb, U]);
        mkA = (n) => [[B, [Ru, 0]].concat(AP(A, Ru, 0, t1, n)), [D, [yb, U]].concat(AP(A, Ru, t2, 90, n))]; mkI = (n) => [[C, [yb, U]].concat(AP(A, Ru, t2, t1, n))];
        pA = (x, y) => inD(A, Ru)(x, y) && (x > U || y > U); pI = (x, y) => x < U && y < U && !inD(A, Ru)(x, y);
        box = [0, 0, Ru, Ru];
        a = F(o.rad * o.rad, 4); b = F(-o.s * o.s);
        const Q = pv(a), big = Q.cmp(F(o.s * o.s)) > 0;
        const tq = G2.pr(A, (Ru + U * Math.SQRT2) / 2, 45);   // イ（正方形の角 C のそば）の中の点
        objs = [DK.poly([A, B, C, D], [], 'none'), DK.seg(B, [Ru, 0]), DK.seg(D, [0, Ru]), DK.arc(A, Ru, 0, 90), DK.txt([(U + Math.sqrt(Ru * Ru - 0.09 * yb * yb)) / 2, 0.3 * yb], 'ア'), DK.txt([0.3 * yb, (U + Math.sqrt(Ru * Ru - 0.09 * yb * yb)) / 2], 'ア'),
          TH([U - 0.9, U - 1.15], [tq[0] - 0.1, tq[1] - 0.1]), DK.txt([U - 1.25, U - 1.5], 'イ'),
          DK.pt(A, 'A', 'w', { dot: false }), DK.pt(B, 'B', 'nw', { dot: false }), DK.pt(C, 'C', 'ne', { dot: false }), DK.pt(D, 'D', 'nw', { dot: false }),
          DK.dim(A, B, `${o.s} cm`, 0.7), DK.dim(A, [Ru, 0], `${o.rad} cm`, 1.9)];
        q = `右の図のように，1 辺 ${o.s} cm の正方形 ABCD と，点 A を中心とする半径 ${o.rad} cm のおうぎ形（中心角 90°）が重なっています。`;
        q += big ? 'アの 2 つの部分の面積の和から，イの部分の面積をひいた差を求めなさい。' : 'イの部分の面積から，アの 2 つの部分の面積の和をひいた差を求めなさい。';
        if (!big) { a = a.neg(); b = b.neg(); }
        ans = pv(a, b);
        e = `【考え方】アとイの両方に，重なっている部分（白い部分）をたしても差は変わらない。\nア（2 つ）＋ 白い部分 ＝ おうぎ形，イ ＋ 白い部分 ＝ 正方形\nおうぎ形は $${o.rad}\\times ${o.rad}\\times 3.14\\div 4=${num(Q)}$（cm²）\n正方形は $${o.s}\\times ${o.s}=${o.s * o.s}$（cm²）\n差は ${big ? `$${num(Q)}-${o.s * o.s}` : `$${o.s * o.s}-${num(Q)}`}=${num(ans)}$（cm²）`;
      } else {
        // 円（中心 O，半径 rad）と正方形（1 辺 s，中心 O）
        const o = tryUntil(() => ({ s: r.pick([4, 6, 8, 10, 12]), rad: r.int(3, 8) }), (z) => z.rad * 2 > z.s * 1.08 && z.rad * 2 < z.s * 1.33 && ok2(pv(z.rad * z.rad, -z.s * z.s)) && Math.abs(z.rad * z.rad * 3.14 - z.s * z.s) > 1);
        const U = 4.4; k = o.s / U; const h = U / 2, Ru = (o.rad / o.s) * U, O = [0, 0], w = Math.sqrt(Ru * Ru - h * h), gm = G2.deg(O, [h, w]);   // (h, w) は円と辺 x＝h の交点
        const sqP = [[-h, -h], [h, -h], [h, h], [-h, h]];
        mkA = (n) => [0, 90, 180, 270].map((t) => AP(O, Ru, t - gm, t + gm, n));
        mkI = (n) => [45, 135, 225, 315].map((t) => [[Math.sign(Math.cos((t * Math.PI) / 180)) * h, Math.sign(Math.sin((t * Math.PI) / 180)) * h]].concat(AP(O, Ru, t - 45 + gm, t + 45 - gm, n)));
        pA = (x, y) => inD(O, Ru)(x, y) && (Math.abs(x) > h || Math.abs(y) > h); pI = (x, y) => Math.abs(x) < h && Math.abs(y) < h && !inD(O, Ru)(x, y);
        box = [-Ru, -Ru, Ru, Ru];
        a = F(o.rad * o.rad); b = F(-o.s * o.s);
        const Cc = pv(a), big = Cc.cmp(F(o.s * o.s)) > 0;
        const rt = Ru + (h * Math.SQRT2 - Ru) * 0.45, ls = 0.5 * Ru;   // イ（4 つの角のうち右下）の中の点と，イの文字を置く位置（円の内側）
        objs = [DK.poly(sqP, ['A', 'B', 'C', 'D'], 'none'), DK.circ(O, Ru), DK.pt(O, 'O', 'sw', { dot: true }), TH([Ru + 0.65, 0.3], [h + (Ru - h) * 0.5, 0]), DK.txt([Ru + 1.0, 0.45], 'ア'), TH(G2.pr(O, ls + 0.5, -45), G2.pr(O, rt, -45)), DK.txt(G2.pr(O, ls, -45), 'イ'),
          TH(O, [-Ru, 0]), DK.txt([-Ru - 1.2, 0], `${o.rad} cm`), DK.dim(sqP[0], sqP[1], `${o.s} cm`, (Ru - h) + 0.55, { fix: true })];
        q = `右の図のように，1 辺 ${o.s} cm の正方形 ABCD と，正方形の対角線の交点 O を中心とする半径 ${o.rad} cm の円が重なっています。円のうち正方形の外に出ている 4 つの部分を「ア」，正方形のうち円の外にある 4 つの角の部分を「イ」とします。`;
        q += big ? 'アの面積の和から，イの面積の和をひいた差を求めなさい。' : 'イの面積の和から，アの面積の和をひいた差を求めなさい。';
        if (!big) { a = a.neg(); b = b.neg(); }
        ans = pv(a, b);
        e = `【考え方】アとイの両方に，重なっている部分（白い部分）をたしても差は変わらない。\nア（4 つ）＋ 白い部分 ＝ 円，イ（4 つ）＋ 白い部分 ＝ 正方形\n円は $${o.rad}\\times ${o.rad}\\times 3.14=${num(Cc)}$（cm²）\n正方形は $${o.s}\\times ${o.s}=${o.s * o.s}$（cm²）\n差は ${big ? `$${num(Cc)}-${o.s * o.s}` : `$${o.s * o.s}-${num(Cc)}`}=${num(ans)}$（cm²）`;
      }
      chkOk(ok2(ans) && ans.v > 0, 'diff 小数');
      const sA = mkA(400).reduce((s, P) => s + shoe(P), 0), sI = mkI(400).reduce((s, P) => s + shoe(P), 0);
      near(Math.abs(sA - sI) * k * k, Math.abs(exv(a, b)), 0.01, 'diff 多角形');
      near(Math.abs(gridA(pA, box) - gridA(pI, box)) * k * k, Math.abs(exv(a, b)), 0.06, 'diff 数値積分');
      near(gridA(pA, box), sA, 0.02, 'diff ア'); near(gridA(pI, box), sI, 0.03, 'diff イ');
      objs = mkA(30).map((P) => region(P)).concat(mkI(30).map((P) => region(P)), objs);
      return { q, a: cm2(ans), e: `${e}\n${pn(a, b, 'cm²')}`, fig: exFit(objs, [], 0.8, v === 'csq' ? 190 : FP) };
    } });
})();
