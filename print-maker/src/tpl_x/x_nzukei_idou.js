/* ================================================================
   x_nzukei_idou.js — 中学入試の図形：図形の移動
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   転がる図形は「右はしの頂点を中心に回す」ことを実際に座標でくり返して位置と動いたあとの線を作り，
   線の長さ（細かい折れ線）・面積（多角形・格子点の数え上げ）を，解説の式の値と照らしてから返す。
   ================================================================ */
(() => {
  'use strict';
  const { I, I_PI, num, pv, TH, region } = NZ;

  /* ---------- 検算と図の道具 ---------- */
  const shoe = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  const plen = (P, closed) => { let s = 0; for (let i = 0; i + 1 < P.length; i++) s += G2.dist(P[i], P[i + 1]); if (closed) s += G2.dist(P[P.length - 1], P[0]); return s; };
  const inP = (P) => (x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const dSeg = (p, a, b) => { const v = G2.sub(b, a), w = G2.sub(p, a), L2 = v[0] * v[0] + v[1] * v[1], t = L2 ? Math.max(0, Math.min(1, (v[0] * w[0] + v[1] * w[1]) / L2)) : 0; return G2.dist(p, G2.add(a, G2.mul(v, t))); };
  const dPoly = (p, P) => Math.min(...P.map((a, i) => dSeg(p, a, P[(i + 1) % P.length])));
  const gridA = (pred, box, n) => { n = n || 200; const [x0, y0, x1, y1] = box, hx = (x1 - x0) / n, hy = (y1 - y0) / n; let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (pred(x0 + (i + 0.5) * hx, y0 + (j + 0.5) * hy)) c++; return c * hx * hy; };
  const near = (v, ex, tol, msg) => chkOk(Math.abs(v - ex) <= tol * Math.abs(ex) + 1e-9, `${msg}（${v} と ${ex}）`);
  const ok2 = (f) => { const d = decStr(F(f)); return d !== null && (d.split('.')[1] || '').length <= 2; };
  const exv = (a, b) => F(a).v * Math.PI + F(b || 0).v;
  /* 円周率を π とした 1 行（係数は小数で：12.5π） */
  const pn = (a, b, unit) => {
    a = F(a); b = F(b || 0);
    const pf = (x) => (x.eq(1) ? '\\pi' : num(x) + '\\pi');
    const s = b.n === 0 ? pf(a) : a.n < 0 ? `${num(b)}-${pf(a.abs())}` : `${pf(a)}${b.n > 0 ? '+' : '-'}${num(b.abs())}`;
    return `（円周率を $\\pi$ とすると $${s}$ ${unit}）`;
  };
  const cen = (P) => { let A = 0, cx = 0, cy = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; } return [cx / (3 * A), cy / (3 * A)]; };
  const arcS = (c, rr, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => G2.pr(c, rr, a0 + ((a1 - a0) * i) / n));
  const arcD = (c, rr, a0, a1, o) => (a0 <= a1 ? DK.arc(c, rr, a0, a1, o) : DK.arc(c, rr, a1, a0, o));
  const cmL = (f) => `$${num(f)}$ cm`, cm2 = (f) => `$${num(f)}$ cm²`;
  const muki = (cw) => (cw ? '時計の針と同じ向き' : '時計の針と反対の向き');
  /* 中心角 th° のおうぎ形の割合：÷4，÷6 など（360 をわり切れないときは ×th/360） */
  const byA = (th) => (360 % th === 0 ? `\\div ${360 / th}` : `\\times \\frac{${th}}{360}`);
  const arw = (a, b) => DK.seg(a, b, { arrow: 'end', w: 1.2 });
  /* 左右の折り返し（時計の針と反対の向きの図を，同じ向きの図にする） */
  const MP = { e: 'w', w: 'e', ne: 'nw', nw: 'ne', se: 'sw', sw: 'se', n: 'n', s: 's', auto: 'auto' };
  const mirObjs = (objs) => objs.map((o) => {
    const c = Object.assign({}, o), m = (p) => [-p[0], p[1]];
    if (c.pts) c.pts = c.pts.map(m);
    ['a', 'b', 'p', 'v', 'c'].forEach((k) => { if (Array.isArray(c[k]) && typeof c[k][0] === 'number') c[k] = m(c[k]); });
    if (c.t === 'arc' || c.t === 'sector') { const a0 = c.a0, a1 = c.a1; c.a0 = 180 - a1; c.a1 = 180 - a0; }
    if (c.t === 'dim' && typeof c.off === 'number') c.off = -c.off;
    if (c.t === 'pt') c.pos = typeof c.pos === 'number' ? 180 - c.pos : MP[c.pos] || c.pos;
    return c;
  });

  /* ---------- 直線 ℓ（y＝0）の上を右へ転がす ----------
     右はしの頂点を中心に時計回りに，次の辺が ℓ にのるまで回すことを n 回くり返す */
  const roll = (V0, n) => {
    let cur = V0.map((p) => p.slice());
    const states = [cur], steps = [];
    for (let k = 0; k < n; k++) {
      let pi = -1;
      cur.forEach((p, i) => { if (Math.abs(p[1]) < 1e-6 && (pi < 0 || p[0] > cur[pi][0])) pi = i; });
      const P = cur[pi];
      let best = Infinity;
      cur.forEach((q, i) => { if (i === pi) return; const d = G2.deg(P, q); if (d > 1e-6 && d < 180 - 1e-6) best = Math.min(best, d); });
      chkOk(Math.abs(best - Math.round(best)) < 1e-6, 'roll 角');
      best = Math.round(best);
      const nx = cur.map((q) => { const z = G2.rot(q, P, -best); return [z[0], Math.abs(z[1]) < 1e-7 ? 0 : z[1]]; });
      chkOk(nx.every((q) => q[1] > -1e-6), 'roll ℓ の下に出る');
      steps.push({ pi, P, ang: best, from: cur });
      cur = nx; states.push(cur);
    }
    return { states, steps };
  };
  /* 頂点 t がえがく弧：中心 c，半径 rr，向き a1 から時計回りに ang° */
  const track = (st, t) => st.steps.map((s) => ({ c: s.P, rr: G2.dist(s.P, s.from[t]), a1: G2.deg(s.P, s.from[t]), ang: s.ang, pi: s.pi }));
  const pathPts = (arcs, n) => [].concat(...arcs.filter((a) => a.rr > 1e-9).map((a) => arcS(a.c, a.rr, a.a1, a.a1 - a.ang, n)));
  /* 転がる図：はじめ（ア・名前つき），途中（破線），おわり（イ） */
  const rollFig = (st, names, o) => {
    const S = st.states, last = S.length - 1, all = [].concat(...S), objs = [];
    const x0 = Math.min(...all.map((p) => p[0])) - 0.8, x1 = Math.max(...all.map((p) => p[0])) + 0.8;
    if (o.fill) objs.push(region(o.fill));
    objs.push(DK.seg([x0, 0], [x1, 0], { w: 1.4 }), DK.pt([x1, 0], 'ℓ', 'ne', { dot: false }));
    S.forEach((P, i) => { if (i > 0 && i < last) objs.push(DK.poly(P, [], 'none', { dash: true, w: 0.9 })); });
    /* ℓ より上の頂点の名前は左上に置く（右どなりの点線の位置と重ならないように） */
    objs.push(DK.poly(S[0], names.map((n, i) => (S[0][i][1] > 1e-9 ? '' : n)), 'none'), DK.poly(S[last], [], 'none', { w: 1.4 }));
    names.forEach((n, i) => { if (n && S[0][i][1] > 1e-9) objs.push(DK.pt(S[0][i], n, o.lp || 'nw', { dot: false })); });
    if (!o.noAI) objs.push(DK.txt(cen(S[0]), 'ア', { sz: 13 }), DK.txt(cen(S[last]), 'イ', { sz: 13 }));
    (o.arcs || []).forEach((a) => { if (a.rr > 1e-9) { const ob = DK.arc(a.c, a.rr, a.a1 - a.ang, a.a1, { w: 2 }); objs.push(o.ansPath ? DK.ans(ob) : ob); } });
    return objs;
  };
  /* 右に置く横長の図（転がる図形）：幅 px まで，高さはおよそ 80px まで */
  /* exFit は 1 目もりを 6px より小さくしないので，大きな座標の図は先に縮めておく（縦横の広がりが lim 目もりくらいに） */
  const scaleTo = (objs, lim) => {
    const xs = [], ys = [];
    objs.forEach((o) => { (o.pts || []).forEach((p) => { xs.push(p[0]); ys.push(p[1]); }); ['a', 'b', 'p', 'v', 'c'].forEach((k) => { if (Array.isArray(o[k])) { xs.push(o[k][0]); ys.push(o[k][1]); } }); });
    const k = lim / Math.max(1e-9, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    if (k >= 1) return objs;
    return objs.map((o) => {
      const c = Object.assign({}, o), sc = (p) => [p[0] * k, p[1] * k];
      if (c.pts) c.pts = c.pts.map(sc);
      ['a', 'b', 'p', 'v', 'c'].forEach((kk) => { if (Array.isArray(c[kk]) && typeof c[kk][0] === 'number') c[kk] = sc(c[kk]); });
      if (typeof c.r === 'number') c.r *= k;
      if (c.t === 'dim' && typeof c.off === 'number' && Math.abs(c.off) > 1) c.off *= k;
      return c;
    });
  };
  const fit = (objs, m, px) => exFit(scaleTo(objs, 16), [], m, px);
  const cFig = (objs, m, px) => {
    objs = scaleTo(objs, 24);
    let f = exFit(objs, [], m, px);
    const H = f.p.h * f.p.u;
    if (H > 72) f = exFit(objs, [], m, Math.floor((px * 72) / H));
    return f;
  };
  /* 図を下に置いたときは「右の図」を「下の図」に */
  const withFig = (o) => (o.fig && o.fig.al === 'c' ? Object.assign(o, { q: o.q.replace('右の図', '下の図') }) : o);
  const FP = 128, FW = 185;   // 右に置く図・下に置く横長の図の大きさ（px）。1 枚に 4 問入るように

  /* ---------- 多角形（反時計回り）のまわりを外側から回る円の中心の線 ---------- */
  const offPath = (V, rr, n) => {
    const m = V.length, nrm = (i) => { const a = V[i], b = V[(i + 1) % m], d = G2.dist(a, b); return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
    return V.map((P, i) => {
      const i0 = (i + m - 1) % m, n0 = nrm(i0), n1 = nrm(i), cr = n0[0] * n1[1] - n0[1] * n1[0];
      if (cr > 1e-9) { const a0 = G2.deg([0, 0], n0); let a1 = G2.deg([0, 0], n1); while (a1 <= a0) a1 += 360; return { P, cv: true, a0, a1, pts: arcS(P, rr, a0, a1, n) }; }
      const q = G2.inter(G2.add(V[i0], G2.mul(n0, rr)), G2.add(P, G2.mul(n0, rr)), G2.add(P, G2.mul(n1, rr)), G2.add(V[(i + 1) % m], G2.mul(n1, rr)));
      return { P, cv: false, pts: [q] };
    });
  };
  const offObjs = (path, rr) => {
    const out = [];
    path.forEach((c, i) => {
      const nx = path[(i + 1) % path.length];
      if (c.cv) out.push(DK.arc(c.P, rr, c.a0, c.a1, { w: 1.8 }));
      out.push(DK.seg(c.pts[c.pts.length - 1], nx.pts[0], { w: 1.8 }));
    });
    return out;
  };

  const TRIP = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [9, 12, 15], [12, 9, 15], [12, 16, 20], [16, 12, 20], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]];
  const S3 = Math.sqrt(3);

  /* =========================== level 2 =========================== */

  /* ---- 長方形を直線の上で転がす（頂点の動いた長さ） ---- */
  T({ id: 'nzukei_idou_rect_roll', unit: 'nzukei', sub: 'idou', level: 2, name: '長方形を転がす（頂点の動いた長さ）', kw: '中学入試 図形の移動 転がる 長方形 頂点 動いたあとの線 おうぎ形 弧の長さ 90°',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const [w, h, d] = r.pick(TRIP.slice(0, 10)), n = r.pick([2, 3, 3, 4]), NM = ['A', 'B', 'C', 'D'];
      const st = roll([[0, 0], [w, 0], [w, h], [0, h]], n);
      const cand = [0, 1, 2, 3].filter((t) => track(st, t).filter((a) => a.rr > 1e-9).length >= 2);
      const t = r.pick(cand), X = NM[t], arcs = track(st, t), rad = arcs.map((a) => Math.round(a.rr));
      arcs.forEach((a, i) => { near(a.rr, rad[i], 1e-9, 'rect_roll 半径'); chkOk([0, w, h, d].includes(rad[i]), 'rect_roll 半径の種類'); chkOk(a.ang === 90, 'rect_roll 90°'); });
      const mv = rad.filter((x) => x > 0), sum = mv.reduce((s, x) => s + x, 0), ans = pv(F(sum, 2));
      chkOk(ok2(ans), 'rect_roll 小数');
      near(plen(pathPts(arcs, 200)), (sum * Math.PI) / 2, 1e-4, 'rect_roll 長さ');
      const step = arcs.map((a, i) => (rad[i] === 0 ? `${i + 1} 回目は ${X} が中心で動かない` : `${i + 1} 回目は中心 ${NM[a.pi]}，半径 ${NM[a.pi]}${X}＝${rad[i]} cm`));
      const rows = []; for (let i = 0; i < step.length; i += 2) rows.push(step.slice(i, i + 2).join('，'));
      const q = `右の図のように，AB＝${w} cm，BC＝${h} cm，対角線の長さが ${d} cm の長方形 ABCD を，直線 ℓ の上をすべらないように右へ転がして，アの位置からイの位置まで動かしました（右はしの頂点を中心に 90° ずつ ${n} 回まわしました）。頂点 ${X} が動いたあとの線の長さを求めなさい。`;
      const e = `【考え方】1 回転がるごとに，頂点 ${X} は中心角 90° のおうぎ形の弧をえがく（${X} が中心のときは動かない）。\n${rows.join('\n')}\n弧の長さの和は $(${mv.join('+')})\\times 2\\times 3.14\\div 4$\n$=${sum}\\times 3.14\\div 2=${num(ans)}$（cm）\n${pn(F(sum, 2), 0, 'cm')}`;
      return withFig({ q, a: cmL(ans), e, fig: cFig(rollFig(st, NM, { arcs, ansPath: true }), 0.6, FW) });
    } });

  /* ---- 正三角形を直線の上で転がす ---- */
  T({ id: 'nzukei_idou_tri_roll', unit: 'nzukei', sub: 'idou', level: 2, name: '正三角形を転がす（頂点の動いた長さ）', kw: '中学入試 図形の移動 転がる 正三角形 120° 頂点 動いたあとの線 弧の長さ',
    instr: I_PI, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const a = r.pick([3, 6, 9, 12, 15]), n = r.pick([2, 3, 4]), NM = ['B', 'C', 'A'];
      const st = roll([[0, 0], [a, 0], [a / 2, (a * S3) / 2]], n);
      const cand = [0, 1, 2].filter((t) => track(st, t).filter((x) => x.rr > 1e-9).length >= 2);
      const t = r.pick(cand), X = NM[t], arcs = track(st, t), k = arcs.filter((x) => x.rr > 1e-9).length;
      arcs.forEach((x) => { chkOk(x.ang === 120, 'tri_roll 120°'); chkOk(x.rr < 1e-9 || Math.abs(x.rr - a) < 1e-9, 'tri_roll 半径'); });
      const m = (2 * a) / 3, one = pv(m), ans = pv(m * k);
      near(plen(pathPts(arcs, 200)), (a * 2 * Math.PI * k) / 3, 1e-4, 'tri_roll 長さ');
      const stay = n - k ? `${n} 回のうち，${X} が中心になる ${n - k} 回は ${X} は動かないので，` : '';
      const q = `右の図のように，1 辺が ${a} cm の正三角形 ABC を，直線 ℓ の上をすべらないように右へ転がして，アの位置からイの位置まで動かしました（右はしの頂点を中心に ${n} 回まわしました）。頂点 ${X} が動いたあとの線の長さを求めなさい。`;
      const e = `【考え方】正三角形の 1 つの角は 60° だから，1 回に $180°-60°=120°$ ずつ回転する。\n${stay}${X} は半径 ${a} cm，中心角 120° のおうぎ形の弧を ${k} 本えがく。\n弧 1 本の長さは $${a}\\times 2\\times 3.14\\div 3=${num(one)}$（cm）\nよって $${num(one)}\\times ${k}=${num(ans)}$（cm）\n${pn(m * k, 0, 'cm')}`;
      return withFig({ q, a: cmL(ans), e, fig: cFig(rollFig(st, NM, { arcs, ansPath: true }), 0.6, FW) });
    } });

  /* ---- 直角三角形・長方形を 90° 回転（頂点の動いた長さ） ---- */
  T({ id: 'nzukei_idou_rot90', unit: 'nzukei', sub: 'idou', level: 2, name: '図形を 90° 回転させる（頂点の動いた長さ）', kw: '中学入試 図形の移動 回転 90° 直角三角形 長方形 頂点 動いた長さ 四分円',
    instr: I_PI, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const v = r.pick(['tri1', 'tri2', 'rect1']), cw = r.chance(0.5);
      let objs, q, e, sum, plenNum;
      /* 時計の針と同じ向き（−90°）で作り，反対の向きなら最後に左右を折り返す */
      const R9 = (z, c) => G2.rot(z, c, -90);
      const ql = (c, z) => plen(arcS(c, G2.dist(c, z), G2.deg(c, z), G2.deg(c, z) - 90, 200));
      const qa = (c, z) => DK.ans(DK.arc(c, G2.dist(c, z), G2.deg(c, z) - 90, G2.deg(c, z), { w: 1.8 }));
      if (v === 'rect1') {
        const [w, h, d] = r.pick(TRIP.slice(0, 8));
        const A = [-w, 0], B = [0, 0], C = [0, h], D = [-w, h];
        const [A2, C2, D2] = [A, C, D].map((z) => R9(z, B));
        near(G2.dist(B, D), d, 1e-9, 'rot90 対角線');
        sum = w + h + d;
        plenNum = [A, C, D].reduce((s, z) => s + ql(B, z), 0);
        /* C はイの辺 BA′ の上にくるので，名前はアの内側（弧のとおらないすみ）に置く */
        objs = [DK.poly([A, B, C, D], ['A', 'B', '', 'D'], 'none'), DK.pt(C, 'C', 'nw', { dot: false }), DK.poly([B, C2, D2, A2], [], 'none', { w: 1.3 }),
          DK.pt(A2, 'A′', 'ne'), DK.pt(C2, 'C′', 'auto'), DK.pt(D2, 'D′', 'auto'),
          DK.txt([-w * 0.6, h * 0.4], 'ア', { sz: 13 }), DK.txt(cen([B, C2, D2, A2]), 'イ', { sz: 13 })];
        [A, C, D].forEach((z) => objs.push(qa(B, z)));
        q = `右の図のように，AB＝${w} cm，BC＝${h} cm，対角線の長さが ${d} cm の長方形 ABCD を，頂点 B を中心に${muki(cw)}に 90° 回転させて，アの位置からイの位置まで動かしました。頂点 A，C，D が動いたあとの線の長さの和を求めなさい。`;
        e = `【考え方】3 つの頂点は，どれも B を中心とする中心角 90° のおうぎ形の弧をえがく。半径は BA，BC，BD。\n半径は ${w} cm，${h} cm，${d} cm（BD は対角線）だから，弧の長さの和は\n$(${w}+${h}+${d})\\times 2\\times 3.14\\div 4$\n$=${sum}\\times 3.14\\div 2=${num(pv(F(sum, 2)))}$（cm）`;
      } else {
        const [p, qq, h] = r.pick(TRIP.slice(0, 8));   // CA＝p，CB＝qq，AB＝h
        const C = [0, 0], A = [0, p], B = [-qq, 0];
        const [A1, B1] = [A, B].map((z) => R9(z, C));
        near(G2.dist(A, B), h, 1e-9, 'rot90 斜辺');
        if (v === 'tri1') {
          sum = p + qq;
          plenNum = ql(C, A) + ql(C, B);
          objs = [DK.poly([A, B, C], ['', 'B', 'C'], 'none'), DK.pt(A, 'A', 'nw', { dot: false }), DK.poly([A1, B1, C], ['A′', 'B′', ''], 'none', { w: 1.3 }), DK.ra(C, A, B),
            DK.txt(cen([A, B, C]), 'ア', { sz: 13 }), DK.txt(cen([A1, B1, C]), 'イ', { sz: 13 })];
          objs.push(qa(C, A), qa(C, B));
          q = `右の図のように，角 C が直角で，CA＝${p} cm，CB＝${qq} cm，AB＝${h} cm の直角三角形 ABC を，頂点 C を中心に${muki(cw)}に 90° 回転させて，アの位置からイの位置まで動かしました。頂点 A と頂点 B が動いたあとの線の長さの和を求めなさい。`;
          e = `【考え方】A と B は，どちらも C を中心とする中心角 90° のおうぎ形の弧をえがく。半径は CA と CB。\n弧の長さの和は $(${p}+${qq})\\times 2\\times 3.14\\div 4$\n$=${sum}\\times 3.14\\div 2=${num(pv(F(sum, 2)))}$（cm）`;
        } else {
          /* C を中心に 90°（アからイ），続けてイの位置の頂点 A（点 P）を中心に 90°（イからウ） */
          const [B2, C2] = [B1, C].map((z) => R9(z, A1));
          sum = qq + h;
          plenNum = ql(C, B) + ql(A1, B1);
          objs = [DK.poly([A, B, C], ['', 'B', 'C'], 'none'), DK.pt(A, 'A', 'nw', { dot: false }), DK.poly([A1, B1, C], [], 'none', { dash: true, w: 1 }), DK.poly([A1, B2, C2], [], 'none', { w: 1.3 }),
            DK.ra(C, A, B), DK.pt(A1, 'P', 'auto', { dot: true }),
            DK.txt(cen([A, B, C]), 'ア', { sz: 13 }), DK.txt(cen([A1, B1, C]), 'イ', { sz: 13 }), DK.txt(cen([A1, B2, C2]), 'ウ', { sz: 13 }),
            qa(C, B), qa(A1, B1)];
          q = `右の図のように，角 C が直角で，CA＝${p} cm，CB＝${qq} cm，AB＝${h} cm の直角三角形 ABC を，頂点 C を中心に${muki(cw)}に 90° 回転させてアの位置からイの位置へ動かし，続けて，イの位置での頂点 A（図の点 P）を中心に同じ向きに 90° 回転させてウの位置まで動かしました。頂点 B が動いたあとの線の長さを求めなさい。`;
          e = `【考え方】1 回目は C を中心に半径 CB，2 回目は P（動いたあとの A）を中心に半径 AB の，中心角 90° のおうぎ形の弧をえがく。\n半径は ${qq} cm と ${h} cm だから，弧の長さの和は\n$(${qq}+${h})\\times 2\\times 3.14\\div 4$\n$=${sum}\\times 3.14\\div 2=${num(pv(F(sum, 2)))}$（cm）`;
        }
      }
      const ans = pv(F(sum, 2));
      chkOk(ok2(ans), 'rot90 小数');
      near(plenNum, (sum * Math.PI) / 2, 1e-4, 'rot90 長さ');
      e += `\n${pn(F(sum, 2), 0, 'cm')}`;
      if (!cw) objs = mirObjs(objs);
      return { q, a: cmL(ans), e, fig: fit(objs,0.7, FP - 8) };
    } });

  /* ---- 円が多角形の外側を 1 周する ---- */
  T({ id: 'nzukei_idou_circ_out', unit: 'nzukei', sub: 'idou', level: 2, name: '円が図形の外側を 1 周する', kw: '中学入試 図形の移動 円 1 周 外側 中心が動いた長さ 通った部分の面積 長方形 三角形',
    instr: I_PI, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const shp = r.pick(['rect', 'rect', 'tri']), ask = r.pick(['len', 'area']);
      let V, P, lead, dims, cpos, nrm;
      const rr = r.pick([1, 2, 3]);
      if (shp === 'rect') {
        const o = tryUntil(() => ({ w: r.int(4, 12), h: r.int(3, 9) }), (z) => z.w !== z.h && z.w / z.h <= 2.2 && z.h / z.w <= 1 && Math.min(z.w, z.h) >= 2 * rr);
        V = [[0, 0], [o.w, 0], [o.w, o.h], [0, o.h]]; P = 2 * (o.w + o.h);
        lead = `たて ${o.h} cm，横 ${o.w} cm の長方形`;
        dims = [DK.dim(V[0], V[1], `${o.w} cm`, rr + 0.8), DK.dim(V[3], V[0], `${o.h} cm`, rr + 0.8)];
        cpos = [o.w / 2, o.h + rr]; nrm = [0, 1];
      } else {
        const [p, q, h] = r.pick([[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 9, 15], [9, 12, 15]]);
        const s = rr >= 2 && p <= 4 ? 2 : 1, pp = p * s, qq = q * s, hh = h * s;
        V = [[0, 0], [pp, 0], [pp, qq]]; P = pp + qq + hh;
        lead = `3 辺の長さが ${pp} cm，${qq} cm，${hh} cm の直角三角形`;
        dims = [DK.dim(V[0], V[1], `${pp} cm`, rr + 0.8), DK.dim(V[1], V[2], `${qq} cm`, rr + 0.8)];
        const mid = G2.mid(V[2], V[0]), nr = G2.mul(G2.sub([-(V[2][1] - V[0][1]), V[2][0] - V[0][0]], [0, 0]), 1 / hh);
        cpos = G2.add(mid, G2.mul(nr, rr)); nrm = [0, 1];
        near(dPoly(cpos, V), rr, 1e-9, 'circ_out 円の位置');
      }
      const path = offPath(V, rr, 60), pts = [].concat(...path.map((c) => c.pts));
      pts.forEach((p) => near(dPoly(p, V), rr, 1e-6, 'circ_out 中心の線'));
      const nm = V.length === 4 ? '長方形' : '三角形';
      let q, e, a, b;
      const C2 = pv(2 * rr);
      if (ask === 'len') {
        a = F(2 * rr); b = F(P);
        near(plen(pts, true), exv(a, b), 1e-4, 'circ_out 長さ');
        q = `右の図のように，${lead}のまわりを，半径 ${rr} cm の円が${nm}からはなれないように 1 周します。円の中心が動いたあとの線の長さを求めなさい。`;
        const why = V.length === 4 ? 'かどの弧は 4 つとも中心角 90° で，合わせると 360°' : 'かどの弧の中心角は 180° −（三角形の角）だから，3 つの和は $180°\\times 3-180°=360°$';
        e = `【考え方】中心の線は，辺にそったまっすぐな部分と，かどの弧に分かれる。${why} になる。\nまっすぐな部分の和は${nm}のまわりの長さと同じで ${P} cm\nかどの弧を合わせると半径 ${rr} cm の円周になるので $${rr}\\times 2\\times 3.14=${num(C2)}$（cm）\nよって $${P}+${num(C2)}=${num(pv(a, b))}$（cm）`;
      } else {
        a = F(4 * rr * rr); b = F(2 * rr * P);
        const box = [-2 * rr - 0.2, -2 * rr - 0.2, Math.max(...V.map((p) => p[0])) + 2 * rr + 0.2, Math.max(...V.map((p) => p[1])) + 2 * rr + 0.2];
        near(gridA((x, y) => !inP(V)(x, y) && dPoly([x, y], V) <= 2 * rr, box, 220), exv(a, b), 0.02, 'circ_out 面積');
        const D = 2 * rr, Cd = pv(D * D);
        q = `右の図のように，${lead}のまわりを，半径 ${rr} cm の円が${nm}からはなれないように 1 周します。円が通った部分の面積を求めなさい。`;
        e = `【考え方】円が通った部分は，辺にそった長方形の帯と，かどのおうぎ形（半径は円の直径 ${D} cm）に分かれる。かどのおうぎ形を集めると，ちょうど 1 つの円になる。\n帯は，はば ${D} cm で，長さの和は${nm}のまわりの長さ ${P} cm だから $${P}\\times ${D}=${P * D}$（cm²）\nかどのおうぎ形を合わせて $${D}\\times ${D}\\times 3.14=${num(Cd)}$（cm²）\nよって $${P * D}+${num(Cd)}=${num(pv(a, b))}$（cm²）`;
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'circ_out 小数');
      e += `\n${pn(a, b, ask === 'len' ? 'cm' : 'cm²')}`;
      const rp = G2.add(cpos, G2.mul(nrm, rr)), ext = Math.max(...V.map((z) => z[0]), ...V.map((z) => z[1])) / 12;
      const objs = [DK.poly(V, [], 'soft'), ...dims, DK.circ(cpos, rr, { w: 1.2 }), DK.pt(cpos, '', 'auto', { dot: true }), TH(cpos, rp, { w: 1 }),
        DK.txt(G2.add(rp, G2.mul(nrm, 0.7 + ext)), `半径 ${rr} cm`, { sz: 12 }), ...offObjs(path, rr).map((o) => DK.ans(o))];
      return { q, a: ask === 'len' ? cmL(ans) : cm2(ans), e, fig: fit(objs,0.6, FP) };
    } });

  /* ---- 辺の上を動く点と三角形の面積 ---- */
  T({ id: 'nzukei_idou_ten_tri', unit: 'nzukei', sub: 'idou', level: 2, name: '辺の上を動く点と三角形の面積', kw: '中学入試 図形の移動 動く点 長方形 三角形の面積 何秒後 速さ',
    instr: I, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const v = r.pick(['bc', 'cd', 'when', 'when']);
      const o = tryUntil(() => ({ sp: r.pick([1, 2, 3]), h: r.int(3, 9), w: r.int(4, 12) }), (z) => z.h % z.sp === 0 && z.w % z.sp === 0 && z.w !== z.h && z.w / z.h <= 2.2 && z.h / z.w <= 1.3 && z.h >= 2 * z.sp);
      const { sp, h, w } = o, A = [0, h], B = [0, 0], C = [w, 0], D = [w, h];
      const Pat = (t) => { const s = sp * t; if (s <= h) return [0, h - s]; if (s <= h + w) return [s - h, 0]; return [w, s - h - w]; };
      const area = (t) => G2.area([A, Pat(t), D]);
      const lead = `右の図のように，長方形 ABCD があり，AB＝${h} cm，BC＝${w} cm です。点 P は頂点 A を出発して，辺の上を A → B → C → D の順に毎秒 ${sp} cm の速さで D まで動きます。`;
      let q, e, a;
      if (v === 'bc' || v === 'cd') {
        const t = tryUntil(() => r.int(1, (2 * h + w) / sp - 1), (tt) => { const s = sp * tt; return v === 'bc' ? s > h && s < h + w : s > h + w && s < 2 * h + w; });
        const s = sp * t, S = area(t);
        a = F(Math.round(S * 2), 2);
        near(S, a.v, 1e-9, 'ten_tri 面積');
        q = `${lead}P が出発してから ${t} 秒後の三角形 APD の面積を求めなさい。`;
        if (v === 'bc') {
          e = `【考え方】${t} 秒後に P がどの辺の上にあるかを調べ，AD を底辺として高さを考える。\n${t} 秒で P は $${sp}\\times ${t}=${s}$（cm）進む。AB＝${h} cm，AB＋BC＝${h + w} cm だから，P は辺 BC の上にある。\nP が辺 BC の上にあるとき，底辺を AD とすると高さは AB と同じ ${h} cm\nよって $${w}\\times ${h}\\div 2=${num(a)}$（cm²）`;
        } else {
          const cp = s - h - w, pd = h - cp;
          e = `【考え方】${t} 秒後に P がどの辺の上にあるかを調べ，AD を底辺として高さを考える。\n${t} 秒で P は $${sp}\\times ${t}=${s}$（cm）進む。AB＋BC＝${h + w} cm だから，P は辺 CD の上で，C から $${s}-${h + w}=${cp}$（cm）のところにある。\n底辺を AD とすると高さは PD で $${h}-${cp}=${pd}$（cm）\nよって $${w}\\times ${pd}\\div 2=${num(a)}$（cm²）`;
        }
        a = cm2(a);
      } else {
        const k = r.int(1, h - 1), S = F(w * k, 2), t1 = F(k, sp), t2 = F(2 * h + w - k, sp);
        chkOk(ok2(t1) && ok2(t2), 'ten_tri 時間');
        near(area(t1.v), S.v, 1e-9, 'ten_tri t1'); near(area(t2.v), S.v, 1e-9, 'ten_tri t2');
        /* 面積が S になる時刻はこの 2 つだけ（細かく調べて，S をまたぐ回数を数える） */
        let cross = 0; const T1 = (2 * h + w) / sp, N = 4000;
        for (let i = 0; i < N; i++) { const f0 = area((T1 * i) / N) - S.v, f1 = area((T1 * (i + 1)) / N) - S.v; if ((f0 < 0) !== (f1 < 0)) cross++; }
        chkOk(cross === 2, 'ten_tri 2 回');
        q = `${lead}三角形 APD の面積が ${num(S)} cm² になるのは，P が出発してから何秒後と何秒後ですか。`;
        e = `【考え方】AD を底辺とすると，面積が ${num(S)} cm² になるのは高さが $${num(S)}\\times 2\\div ${w}=${k}$（cm）のとき。\nP が辺 AB の上のとき，高さは AP。AP＝${k} cm になるのは $${k}\\div ${sp}=${num(t1)}$（秒後）\nP が辺 BC の上のときは，高さはずっと ${h} cm で変わらない。\nP が辺 CD の上のとき，高さは PD。PD＝${k} cm のとき P が進んだ長さは $${h}+${w}+${h - k}=${2 * h + w - k}$（cm）だから $${2 * h + w - k}\\div ${sp}=${num(t2)}$（秒後）\nよって ${num(t1)} 秒後と ${num(t2)} 秒後`;
        a = `${num(t1)} 秒後と ${num(t2)} 秒後`;
      }
      /* 「t 秒後」の形は P の本当の位置と本当の三角形をかく。「何秒後と何秒後」の形は P も三角形もかかない */
      const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), arw([-0.55, h * 0.95], [-0.55, h * 0.62]), DK.dim(B, C, `${w} cm`, 0.7), DK.dim(C, D, `${h} cm`, 0.7)];
      if (v === 'bc' || v === 'cd') {
        const tt = +q.match(/(\d+) 秒後/)[1], P1 = Pat(tt);
        objs.unshift(DK.poly([A, P1, D], [], 'soft', { w: 1 }));
        objs.push(DK.pt(P1, 'P', v === 'bc' ? 'sw' : 'e', { dot: true }));
      }
      return { q, a, e, fig: fit(objs,0.6, FP) };
    } });

  /* =========================== level 3 =========================== */

  /* ---- 転がした頂点の線と直線で囲まれた面積 ---- */
  T({ id: 'nzukei_idou_roll_area', unit: 'nzukei', sub: 'idou', level: 3, name: '転がした頂点の線と直線で囲まれた面積', kw: '中学入試 図形の移動 転がる 長方形 正三角形 頂点 動いたあとの線 囲まれた部分 面積 おうぎ形',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['rect', 'rect', 'tri']);
      let st, arcs, names, q, e, a, b, X, Sa0 = 0;
      if (v === 'rect') {
        const [w, h, d] = r.pick(TRIP.slice(0, 10));
        names = ['A', 'B', 'C', 'D']; st = roll([[0, 0], [w, 0], [w, h], [0, h]], 3); arcs = track(st, 0); X = 'A';
        chkSame(arcs.map((x) => Math.round(x.rr)), [w, d, h], 'roll_area 半径');
        const S = w * w + d * d + h * h, sec = pv(F(S, 4));
        a = F(S, 4); b = F(w * h);
        q = `右の図のように，AB＝${w} cm，BC＝${h} cm，対角線の長さが ${d} cm の長方形 ABCD を，直線 ℓ の上をすべらないように右へ転がして，頂点 A がふたたび ℓ の上にくるまで（90° ずつ 3 回）動かしました。頂点 A が動いたあとの線（太線）と直線 ℓ で囲まれた部分（色のついた部分）の面積を求めなさい。`;
        e = `【考え方】回転の中心になった頂点と A を結ぶ線で区切ると，色のついた部分は，中心角 90° のおうぎ形 3 つと直角三角形 2 つに分かれる。\nおうぎ形の半径は ${w} cm，${d} cm，${h} cm だから\n$(${w}\\times ${w}+${d}\\times ${d}+${h}\\times ${h})\\times 3.14\\div 4$\n$=${S}\\times 3.14\\div 4=${num(sec)}$（cm²）\n直角三角形 2 つは，長方形を対角線で分けた半分 2 つで，長方形 1 つ分の $${w}\\times ${h}=${w * h}$（cm²）\nよって $${num(sec)}+${w * h}=${num(pv(a, b))}$（cm²）`;
      } else {
        const s = r.pick([3, 6, 9, 12]), Sa = Math.round(((s * s * S3) / 4) * 100);
        names = ['B', 'C', 'A']; st = roll([[0, 0], [s, 0], [s / 2, (s * S3) / 2]], 2); arcs = track(st, 0); X = 'B';
        a = F(2 * s * s, 3); b = F(Sa, 100); Sa0 = Sa;
        const sec = pv(a);
        q = `右の図のように，1 辺が ${s} cm の正三角形 ABC を，直線 ℓ の上をすべらないように右へ転がして，頂点 B がふたたび ℓ の上にくるまで動かしました。頂点 B が動いたあとの線（太線）と直線 ℓ で囲まれた部分（色のついた部分）の面積を求めなさい。ただし，1 辺が ${s} cm の正三角形の面積は ${(Sa / 100).toFixed(2)} cm² とします。`;
        e = `【考え方】回転の中心になった頂点と B を結ぶ線で区切ると，色のついた部分は，おうぎ形 2 つと正三角形 1 つに分かれる。\nおうぎ形は半径 ${s} cm，中心角 $180°-60°=120°$ だから，2 つで\n$${s}\\times ${s}\\times 3.14\\div 3\\times 2=${num(sec)}$（cm²）\nまん中の三角形は 3 辺とも ${s} cm の正三角形で ${(Sa / 100).toFixed(2)} cm²\nよって $${num(sec)}+${(Sa / 100).toFixed(2)}=${num(pv(a, b))}$（cm²）`;
      }
      const pts = pathPts(arcs, 120), reg = pts.slice();
      near(shoe(reg), exv(a, b), v === 'tri' ? 0.002 : 1e-4, 'roll_area 面積');
      const ans = pv(a, b);
      chkOk(ok2(ans) && ok2(pv(a)), 'roll_area 小数');
      e += `\n${v === 'tri' ? pn(a, b, 'cm²').replace('（円周率を $\\pi$ とすると', `（円周率を $\\pi$ とし，正三角形の面積を ${(Sa0 / 100).toFixed(2)} cm² とすると`) : pn(a, b, 'cm²')}`;
      const objs = rollFig(st, names, { fill: pathPts(arcs, 30), arcs, noAI: true });
      return withFig({ q, a: cm2(ans), e, fig: cFig(objs, 0.6, FW) });
    } });

  /* ---- 円が長方形の内側を 1 周する ---- */
  T({ id: 'nzukei_idou_circ_in', unit: 'nzukei', sub: 'idou', level: 3, name: '円が長方形の内側を 1 周する', kw: '中学入試 図形の移動 円 内側 1 周 通らない部分 通った部分 面積 すみ',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const ask = r.pick(['not', 'not', 'pass']);
      const o = tryUntil(() => { const rr = r.pick([1, 2, 3]); return { rr, w: 4 * rr + r.int(2, 4 * rr + 4), h: 4 * rr + r.int(1, 3 * rr + 2) }; },
        (z) => z.w > z.h && z.w / z.h <= 1.8);
      const { rr, w, h } = o, D = 2 * rr, mw = w - 2 * D, mh = h - 2 * D;
      const V = [[0, 0], [w, 0], [w, h], [0, h]], In = [[rr, rr], [w - rr, rr], [w - rr, h - rr], [rr, h - rr]];
      const passed = (x, y) => dPoly([x, y], In) <= rr;
      const notA = gridA((x, y) => !passed(x, y), [0, 0, w, h], 240);
      const c4 = pv(-rr * rr, 4 * rr * rr);
      let a = F(-rr * rr), b = F(mw * mh + 4 * rr * rr);
      near(notA, exv(a, b), 0.03, 'circ_in 通らない部分');
      const notV = pv(a, b);
      const lead = `右の図のように，たて ${h} cm，横 ${w} cm の長方形の内側を，半径 ${rr} cm の円が，長方形の辺からはなれないように 1 周します。`;
      const st = `円の直径は ${D} cm だから，まん中の通らない部分は たて $${h}-${D}\\times 2=${mh}$（cm），横 $${w}-${D}\\times 2=${mw}$（cm）の長方形で $${mw}\\times ${mh}=${mw * mh}$（cm²）\n四すみの通らない部分は，1 か所が「1 辺 ${rr} cm の正方形 − 半径 ${rr} cm の四分円」。4 か所を集めると「1 辺 ${D} cm の正方形 − 半径 ${rr} cm の円」になるので\n$${D}\\times ${D}-${rr}\\times ${rr}\\times 3.14=${num(c4)}$（cm²）`;
      let q, e;
      if (ask === 'not') {
        q = `${lead}長方形の内側で，円が通らない部分の面積を求めなさい。`;
        e = `【考え方】円が通らないのは，まん中の長方形と，四すみの小さな部分。\n${st}\nよって $${mw * mh}+${num(c4)}=${num(notV)}$（cm²）`;
      } else {
        a = a.neg(); b = F(w * h).sub(b);
        near(w * h - notA, exv(a, b), 0.03, 'circ_in 通った部分');
        q = `${lead}円が通った部分の面積を求めなさい。`;
        e = `【考え方】通った部分 ＝ 長方形 − 通らない部分。通らないのは，まん中の長方形と，四すみの小さな部分。\n${st}\n通らない部分は $${mw * mh}+${num(c4)}=${num(notV)}$（cm²）\nよって $${w}\\times ${h}-${num(notV)}=${num(pv(a, b))}$（cm²）`;
      }
      chkOk(ok2(c4) && ok2(pv(a, b)), 'circ_in 小数');
      e += `\n${pn(a, b, 'cm²')}`;
      const cc = [w * 0.5, h - rr], rp = G2.add(cc, [0, -rr]);
      const objs = [DK.poly(V, [], 'none', { w: 1.6 }), DK.circ(cc, rr, { w: 1.2 }), DK.pt(cc, '', 'auto', { dot: true }), TH(cc, rp, { w: 1 }),
        DK.txt(G2.add(rp, [0, -0.9 - h / 30]), `半径 ${rr} cm`, { sz: 12 }), DK.dim(V[0], V[1], `${w} cm`, 0.7), DK.dim(V[3], V[0], `${h} cm`, 0.7),
        DK.ans(DK.poly(In, [], 'none', { w: 1.6 }))];
      return { q, a: cm2(pv(a, b)), e, fig: fit(objs,0.6, FP) };
    } });

  /* ---- かどにつながれた犬が動ける範囲 ---- */
  /* 長方形の小屋 [0,a]×[0,b] の外で，点 T から長さ L のロープ（かどで折れる）が届く範囲かどうか */
  const reach = (a, b, Tp, L) => {
    const e = 1e-7, X0 = e, X1 = a - e, Y0 = e, Y1 = b - e;
    const blocked = (p, q) => {   // 線分 pq が小屋の内部を通るか（Liang–Barsky）
      let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
      const cl = (pp, qq) => { if (Math.abs(pp) < 1e-12) return qq >= 0; const t = qq / pp; if (pp < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; } return true; };
      return cl(-dx, p[0] - X0) && cl(dx, X1 - p[0]) && cl(-dy, p[1] - Y0) && cl(dy, Y1 - p[1]) && t1 - t0 > 1e-9;
    };
    const K = [[0, 0], [a, 0], [a, b], [0, b]], Dn = K.map((c) => (blocked(Tp, c) ? Infinity : G2.dist(Tp, c)));
    for (let it = 0; it < 4; it++) K.forEach((c, i) => K.forEach((c2, j) => { if (i !== j && !blocked(c, c2)) Dn[j] = Math.min(Dn[j], Dn[i] + G2.dist(c, c2)); }));
    return (x, y) => {
      if (x > 0 && x < a && y > 0 && y < b) return false;
      const X = [x, y];
      if (!blocked(Tp, X) && G2.dist(Tp, X) <= L) return true;
      return K.some((c, i) => Dn[i] < Infinity && !blocked(c, X) && Dn[i] + G2.dist(c, X) <= L);
    };
  };
  T({ id: 'nzukei_idou_dog', unit: 'nzukei', sub: 'idou', level: 3, name: 'つながれた犬が動ける範囲', kw: '中学入試 図形の移動 犬 ロープ 小屋 動ける範囲 おうぎ形 面積',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['corner', 'corner', 'side']);
      let o, Tp, Qs, parts;
      if (v === 'corner') {
        o = tryUntil(() => ({ a: r.int(3, 8), b: r.int(2, 6), L: r.int(3, 12) }), (z) => z.a > z.b && z.L > z.b && z.L <= z.a + z.b && z.L !== z.a && ok2(pv(F(3 * z.L * z.L + Math.max(0, z.L - z.a) ** 2 + (z.L - z.b) ** 2, 4))));
        Tp = [0, 0];
        parts = [[o.L, 3, 'A', '270°']].concat(o.L > o.a ? [[o.L - o.a, 1, 'B', '90°']] : [], [[o.L - o.b, 1, 'D', '90°']]);
      } else {
        o = tryUntil(() => { const a = r.int(4, 10), p = r.int(1, a - 1); return { a, b: r.int(2, 6), p, L: r.int(Math.max(p, a - p) + 1, Math.max(p, a - p) + 5) }; },
          (z) => z.L - z.p <= z.b && z.L - (z.a - z.p) <= z.b && z.p !== z.a - z.p && z.a > z.b && ok2(pv(F(2 * z.L * z.L + (z.L - z.p) ** 2 + (z.L - z.a + z.p) ** 2, 4))));
        Tp = [o.p, 0];
        parts = [[o.L, 2, 'P', '180°'], [o.L - o.p, 1, 'A', '90°'], [o.L - (o.a - o.p), 1, 'B', '90°']];
      }
      const { a, b, L } = o;
      const Q = parts.reduce((s, x) => s + x[0] * x[0] * x[1], 0), ans = pv(F(Q, 4));
      chkOk(ok2(ans), 'dog 小数');
      near(gridA(reach(a, b, Tp, L), [-L - 0.5, -L - 0.5, a + L + 0.5, b + L + 0.5], 240), exv(F(Q, 4)), 0.02, 'dog 面積');
      const A = [0, 0], B = [a, 0], C = [a, b], D = [0, b];
      const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'hatch'), DK.dim(C, D, `${a} m`, 0.5), DK.dim(B, C, `${b} m`, v === 'side' ? -0.5 : 0.5)];
      if (v === 'side') objs.push(DK.pt(Tp, 'P', 's', { dot: true }), DK.dim(A, Tp, `${o.p} m`, 0.6));
      const ra = v === 'corner' ? 225 : 300, rope = G2.pr(Tp, L, ra), lp = G2.add(G2.lerp(Tp, rope, 0.55), G2.mul(G2.dir(v === 'corner' ? ra + 90 : ra - 90), 0.5 + 0.12 * (L + a)));
      objs.push(TH(Tp, rope, { w: 1 }), DK.txt(lp, `${L} m`, { sz: 12 }));
      /* 解答：動ける範囲のふち */
      if (v === 'corner') {
        objs.push(DK.ans(DK.arc(A, L, 90, 360, { w: 1.8 })));
        if (L > a) objs.push(DK.ans(DK.arc(B, L - a, 0, 90, { w: 1.8 })));
        objs.push(DK.ans(DK.arc(D, L - b, 0, 90, { w: 1.8 })));
      } else {
        objs.push(DK.ans(DK.arc(Tp, L, 180, 360, { w: 1.8 })), DK.ans(DK.arc(A, L - o.p, 90, 180, { w: 1.8 })), DK.ans(DK.arc(B, L - (a - o.p), 0, 90, { w: 1.8 })));
      }
      const where = v === 'corner' ? '頂点 A ' : `辺 AB 上の点 P（AP＝${o.p} m）`;
      const q = `右の図のように，AB＝${a} m，BC＝${b} m の長方形の小屋 ABCD があります。${where}に，長さ ${L} m のロープで犬がつながれています。犬が小屋の外で動ける範囲の面積を求めなさい。ただし，犬は小屋の中に入れず，犬の大きさやロープの太さは考えません。`;
      const lines = parts.map(([rd, k, c, ang], i) => (i === 0 ? `${c} を中心に，半径 ${rd} m，中心角 ${ang} のおうぎ形` : `かど ${c} を回ると，残りのロープは ${rd} m で，${c} を中心に半径 ${rd} m の四分円`));
      const expr = parts.map(([rd, k]) => `${rd}\\times ${rd}${k > 1 ? `\\times ${k}` : ''}`).join('+');
      const e = `【考え方】ロープは小屋のかどで折れ曲がる。かどを回ったあとは，残りのロープの長さを半径とするおうぎ形になる。\n${lines.join('\n')}\nどれも「半径×半径×3.14÷4」の何こ分かなので，まとめて計算する。\n$(${expr})\\times 3.14\\div 4$\n$=${Q}\\times 3.14\\div 4=${num(ans)}$（m²）\n${pn(F(Q, 4), 0, 'm²')}`;
      return { q, a: `$${num(ans)}$ m²`, e, fig: fit(objs,0.5, FP) };
    } });

  /* ---- おうぎ形を直線の上で転がす（中心の動いた長さ・面積） ---- */
  T({ id: 'nzukei_idou_sector_roll', unit: 'nzukei', sub: 'idou', level: 3, name: 'おうぎ形を転がす（中心の動き）', kw: '中学入試 図形の移動 おうぎ形 転がる 中心 動いたあとの線 弧の長さ まっすぐ 面積',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const ask = r.pick(['len', 'len', 'area']);
      const o = tryUntil(() => ({ rr: r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12]), th: r.pick([45, 60, 90, 120, 135]) }), (z) => {
        const arc = pv(F(2 * z.rr * z.th, 360));
        return ok2(arc) && ok2(pv(F(z.rr * z.rr, 2))) && ok2(pv(F(2 * z.rr * z.rr * z.th, 360))) && (z.th <= 90 || z.rr <= 6);
      });
      const { rr, th } = o, s = (rr * th * Math.PI) / 180;
      /* 位置：ア（OA が ℓ 上），A を中心に 90°，弧が転がる，B を中心に 90°（イ） */
      const pos = [{ c: [0, 0], a0: 0 }, { c: [rr, rr], a0: -90 }, { c: [rr + s, rr], a0: -90 - th }, { c: [2 * rr + s, 0], a0: -180 - th }];
      /* 検算：各位置でおうぎ形が ℓ の下に出ないこと，転がりの途中も弧が ℓ にふれていること */
      const secP = (p) => [p.c].concat(arcS(p.c, rr, p.a0, p.a0 + th, 40));
      pos.forEach((p) => chkOk(secP(p).every((z) => z[1] > -1e-9), 'sector_roll ℓ の下'));
      for (let u = 0; u <= th; u += th / 20) { const c = [rr + (rr * u * Math.PI) / 180, rr]; chkOk(secP({ c, a0: -90 - u }).every((z) => z[1] > -1e-9), 'sector_roll 転がり'); }
      const path = arcS([rr, 0], rr, 180, 90, 100).concat(arcS([rr + s, 0], rr, 90, 0, 100));
      const arc = pv(F(2 * rr * th, 360)), qt = pv(rr);
      let a, b, q, e;
      const head = `右の図のように，半径 ${rr} cm，中心角 ${th}° のおうぎ形 OAB を，直線 ℓ の上をすべらないように右へ転がして，アの位置からイの位置まで動かしました（A を中心に 90° 回り，弧 AB が ℓ の上を転がり，B を中心に 90° 回ります）。`;
      const k1 = `【考え方】中心 O は，A を中心に 90° 回る → 弧 AB が ℓ の上を転がる間は ℓ から ${rr} cm の高さをまっすぐ進む → B を中心に 90° 回る，と動く。まっすぐ進む長さは弧 AB の長さと同じ。`;
      const arcL = `弧 AB の長さは $${rr}\\times 2\\times 3.14${byA(th)}=${num(arc)}$（cm）`;
      if (ask === 'len') {
        a = F(rr).add(F(2 * rr * th, 360)); b = F(0);
        near(plen(path), exv(a), 1e-4, 'sector_roll 長さ');
        q = `${head}中心 O が動いたあとの線の長さを求めなさい。`;
        e = `${k1}\n四分円の弧 2 本で $${rr}\\times 2\\times 3.14\\div 4\\times 2=${num(qt)}$（cm）\n${arcL}\nよって $${num(qt)}+${num(arc)}=${num(pv(a))}$（cm）`;
      } else {
        a = F(rr * rr, 2).add(F(2 * rr * rr * th, 360)); b = F(0);
        near(shoe(path), exv(a), 1e-3, 'sector_roll 面積');
        const q2 = pv(F(rr * rr, 2)), rc = pv(F(2 * rr * rr * th, 360));
        q = `${head}中心 O が動いたあとの線（太線）と直線 ℓ で囲まれた部分（色のついた部分）の面積を求めなさい。`;
        e = `${k1}\n色のついた部分は，両はしの四分円 2 つと，まん中の長方形に分かれる。\n四分円 2 つで $${rr}\\times ${rr}\\times 3.14\\div 4\\times 2=${num(q2)}$（cm²）\n${arcL}\n長方形は たて ${rr} cm，横 ${num(arc)} cm で $${rr}\\times ${num(arc)}=${num(rc)}$（cm²）\nよって $${num(q2)}+${num(rc)}=${num(pv(a))}$（cm²）`;
      }
      chkOk(ok2(pv(a)), 'sector_roll 小数');
      e += `\n${pn(a, 0, ask === 'len' ? 'cm' : 'cm²')}`;
      const x1 = 2 * rr + s + rr * 0.9, objs = [];
      if (ask === 'area') objs.push(region(path.concat([[0, 0]])));
      objs.push(DK.seg([-rr * 0.6, 0], [x1, 0], { w: 1.4 }), DK.pt([x1, 0], 'ℓ', 'ne', { dot: false }));
      pos.forEach((p, i) => {
        if (i === 2 && s < 1.02 * rr) return;   // 弧が短いときは途中の位置を 1 つだけかく（重なって見にくいので）
        const o2 = i === 0 || i === 3 ? { w: i === 3 ? 1.4 : 1.7 } : { dash: true, w: 0.9 };
        objs.push(DK.sect(p.c, rr, p.a0, p.a0 + th, Object.assign({ fill: 'none' }, o2)));
      });
      const P0 = pos[0], Bp = G2.pr(P0.c, rr, th);
      objs.push(DK.pt(P0.c, 'O', 'sw', { dot: false }), DK.pt([rr, 0], 'A', 's', { dot: false }), DK.pt(Bp, 'B', th > 90 ? 'w' : 'n', { dot: false }));
      objs.push(DK.txt(G2.pr(P0.c, rr * 0.55, th / 2), 'ア', { sz: 13 }), DK.txt(G2.pr(pos[3].c, rr * 0.55, pos[3].a0 + th / 2), 'イ', { sz: 13 }));
      const pth = [DK.arc([rr, 0], rr, 90, 180, { w: 2 }), DK.seg([rr, rr], [rr + s, rr], { w: 2 }), DK.arc([rr + s, 0], rr, 0, 90, { w: 2 })];
      objs.push(...(ask === 'area' ? pth : pth.map((x) => DK.ans(x))));
      return withFig({ q, a: ask === 'len' ? cmL(pv(a)) : cm2(pv(a)), e, fig: cFig(objs, 0.6, FW) });
    } });

  /* ---- 線分・三角形を回転させたときに通る部分 ---- */
  T({ id: 'nzukei_idou_rot_seg', unit: 'nzukei', sub: 'idou', level: 3, name: '回転させた辺・三角形が通る部分の面積', kw: '中学入試 図形の移動 回転 直角三角形 辺が通る部分 おうぎ形 ひく 面積',
    instr: I_PI, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['seg', 'seg', 'tri']), cw = r.chance(0.5);
      const o = tryUntil(() => ({ t: r.pick(TRIP.slice(0, 10)), th: r.pick([45, 60, 90, 120]) }), (z) => {
        const [p, q, h] = z.t, aA = (Math.atan2(q, p) * 180) / Math.PI;
        return aA + z.th <= 170 && ok2(pv(F((h * h - p * p) * z.th, 360))) && ok2(pv(F(h * h * z.th, 360))) && ok2(pv(F(p * p * z.th, 360)));
      });
      const [p, qq, h] = o.t, th = o.th, aA = (Math.atan2(qq, p) * 180) / Math.PI;
      const C = [0, 0], B = [p, 0], A = [p, qq], A1 = G2.rot(A, C, th), B1 = G2.rot(B, C, th);
      let a, b, reg, pred;
      if (v === 'seg') {
        a = F((h * h - p * p) * th, 360); b = F(0);
        reg = [A].concat(arcS(C, h, aA, aA + th, 80), [B1], arcS(C, p, th, 0, 60));
        pred = (x, y) => { const rho = Math.hypot(x, y); if (rho < p || rho > h) return false; const psi = (Math.atan2(Math.sqrt(rho * rho - p * p), p) * 180) / Math.PI, ph = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360; return ph >= psi && ph <= psi + th; };
      } else {
        a = F(h * h * th, 360); b = F(p * qq, 2);
        reg = [C, B].concat(arcS(C, h, aA, aA + th, 80));
        pred = (x, y) => { const rho = Math.hypot(x, y); if (rho > h) return false; const lo = rho <= p ? 0 : (Math.acos(p / rho) * 180) / Math.PI, ph = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360; return ph >= lo && ph <= aA + th; };
      }
      near(shoe(reg), exv(a, b), 1e-3, 'rot_seg 多角形');
      near(gridA(pred, [-h, -0.1, h, h], 240), exv(a, b), 0.02, 'rot_seg 数値積分');
      const ans = pv(a, b);
      chkOk(ok2(ans), 'rot_seg 小数');
      let objs = [region(reg), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.poly([A1, B1, C], ['A′', 'B′', ''], 'none'), DK.ra(B, C, A), DK.ra(B1, C, A1),
        DK.arc(C, h, aA, aA + th, { w: 1.2, dash: v === 'tri' }), DK.ang(C, B, B1, `${th}°`, { r: Math.min(1.6, p * 0.45) })];
      if (v === 'seg') objs.push(DK.arc(C, p, 0, th, { w: 1.2 }));
      if (cw) objs = mirObjs(objs);
      const lead = `右の図は，角 B が直角で，CB＝${p} cm，BA＝${qq} cm，CA＝${h} cm の直角三角形 ABC を，頂点 C を中心に${muki(cw)}に ${th}° 回転させたもので，A，B が移った点を A′，B′ とします。`;
      let q, e;
      if (v === 'seg') {
        const S = h * h - p * p;
        q = `${lead}辺 AB が通った部分（色のついた部分）の面積を求めなさい。`;
        e = `【考え方】三角形 ABC と三角形 A′B′C は合同で面積が等しいので，色のついた部分 ＝ おうぎ形 CAA′ − おうぎ形 CBB′ になる。\n2 つのおうぎ形は中心角が同じ ${th}° なので，まとめて計算する。\n$(${h}\\times ${h}-${p}\\times ${p})\\times 3.14${byA(th)}$\n$=${S}\\times 3.14${byA(th)}=${num(ans)}$（cm²）`;
      } else {
        const sec = pv(a);
        q = `${lead}三角形 ABC が通った部分（色のついた部分）の面積を求めなさい。`;
        e = `【考え方】C からいちばん遠い点は A。色のついた部分 ＝ 三角形 ABC ＋ おうぎ形 CAA′（半径 CA，中心角 ${th}°）。\n三角形 ABC は $${p}\\times ${qq}\\div 2=${num(b)}$（cm²）\nおうぎ形 CAA′ は $${h}\\times ${h}\\times 3.14${byA(th)}=${num(sec)}$（cm²）\nよって $${num(b)}+${num(sec)}=${num(ans)}$（cm²）`;
      }
      e += `\n${pn(a, b, 'cm²')}`;
      return { q, a: cm2(ans), e, fig: fit(objs,0.7, FP) };
    } });

  /* ---- 2 つの点が動く ---- */
  T({ id: 'nzukei_idou_two_pt', unit: 'nzukei', sub: 'idou', level: 3, name: '2 つの動く点（出会う・平行・面積）', kw: '中学入試 図形の移動 動く点 2 点 出会う 追いつく 平行 台形 何秒後 速さ',
    instr: I, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const v = r.pick(['meet', 'catch', 'para', 'trap']);
      let o, q, e, ans;
      const pick = (ok) => tryUntil(() => ({ w: r.int(6, 20), h: r.int(4, 14), p: r.int(1, 5), s: r.int(1, 5) }), (z) => z.w > z.h && z.w / z.h <= 2.2 && ok(z), 3000);
      if (v === 'meet') o = pick((z) => (4 * (z.w + z.h)) % (z.p + z.s) === 0 && z.p !== z.s);
      else if (v === 'catch') o = pick((z) => z.p > z.s && (z.w + z.h) % (z.p - z.s) === 0);
      else if (v === 'para') o = tryUntil(() => { const p = r.int(1, 4), s = r.int(1, 4), k = r.pick([2, 3, 4]); return { w: k * (p + s), h: r.int(4, 14), p, s }; }, (z) => z.w >= 6 && z.w <= 20 && z.w > z.h && z.w / z.h <= 2.2 && z.p !== z.s, 3000);
      else o = pick((z) => z.p !== z.s && Math.floor(Math.min(z.w / z.p, z.w / z.s)) >= 2);
      const { w, h, p, s } = o, Per = 2 * (w + h);
      const A = [0, h], B = [0, 0], C = [w, 0], D = [w, h];
      /* 周の上の位置（A から A→B→C→D→A の向きに測った長さ） */
      const at = (u) => { u = ((u % Per) + Per) % Per; if (u <= h) return [0, h - u]; if (u <= h + w) return [u - h, 0]; if (u <= 2 * h + w) return [w, u - h - w]; return [w - (u - 2 * h - w), h]; };
      /* t0 までに 2 点が重なるのは列挙した時刻だけか（2 点の距離は毎秒 p+s cm より速くは変わらない） */
      const onlyAt = (fP, fQ, t0, times) => { const dt = 0.002; for (let t = dt; t < t0; t += dt) { if (times.some((x) => Math.abs(t - x) < 3 * dt)) continue; chkOk(G2.dist(fP(t), fQ(t)) > (p + s) * dt, 'two_pt ほかの時刻'); } times.forEach((x) => chkOk(G2.dist(fP(x), fQ(x)) < 1e-9, 'two_pt 重なる')); };
      let objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.dim(B, C, `${w} cm`, 0.7), DK.dim(C, D, `${h} cm`, 0.7)];
      const lead = `右の図のように，AB＝${h} cm，BC＝${w} cm の長方形 ABCD があります。`;
      if (v === 'meet') {
        const t1 = F(Per, p + s), t2 = t1.mul(2);
        onlyAt((t) => at(p * t), (t) => at(-s * t), t2.v + 1e-9, [0, t1.v, t2.v]);
        q = `${lead}点 P は A を出発して辺の上を A → B → C → D → A の向きに毎秒 ${p} cm，点 Q は P と同時に A を出発して A → D → C → B → A の向きに毎秒 ${s} cm の速さで，それぞれ長方形のまわりを回り続けます。P と Q が 2 回目に出会うのは，出発してから何秒後ですか。`;
        e = `【考え方】反対の向きに回る 2 点が出会うまでに進む長さの和は，長方形のまわり 1 周分。\nまわりの長さは $(${h}+${w})\\times 2=${Per}$（cm），2 点は 1 秒間に合わせて $${p}+${s}=${p + s}$（cm）進む。\n1 回目に出会うのは $${Per}\\div ${p + s}=${num(t1)}$（秒後）\n1 回目に出会ってから 2 回目に出会うまでも，進む長さの和は 1 周分だから\n$${num(t1)}\\times 2=${num(t2)}$（秒後）`;
        ans = t2;
        objs.push(DK.pt(A, 'P，Q', 'nw', { dot: true }), arw([-0.6, h - 0.3], [-0.6, h - Math.min(3, h * 0.4)]), arw([0.3, h + 0.6], [Math.min(4, w * 0.3), h + 0.6]));
      } else if (v === 'catch') {
        const t = F(w + h, p - s);
        onlyAt((x) => at(p * x), (x) => at(h + w + s * x), t.v + 1e-9, [t.v]);
        q = `${lead}点 P は A を，点 Q は C を同時に出発して，どちらも辺の上を A → B → C → D → A の向きに，P は毎秒 ${p} cm，Q は毎秒 ${s} cm の速さで長方形のまわりを回り続けます。P がはじめて Q に追いつくのは，出発してから何秒後ですか。`;
        e = `【考え方】同じ向きに進むとき，2 点の間の長さは 1 秒間に速さの差だけちぢまる。\nはじめ，Q は P より AB＋BC ＝ $${h}+${w}=${h + w}$（cm）先にいる。\n1 秒間に $${p}-${s}=${p - s}$（cm）ずつちぢまるので\n$${h + w}\\div ${p - s}=${num(t)}$（秒後）`;
        ans = t;
        objs.push(DK.pt(A, 'P', 'nw', { dot: true }), DK.pt(C, 'Q', 'se', { dot: true }), arw([-0.6, h - 0.3], [-0.6, h - Math.min(3, h * 0.4)]), arw([w + 0.6, 0.3], [w + 0.6, Math.min(3, h * 0.4)]));
      } else {
        const fP = (t) => [p * t, h], fQ = (t) => [w - s * t, 0];
        if (v === 'para') {
          const t = F(w, p + s);
          chkOk(Math.abs(fP(t.v)[0] - fQ(t.v)[0]) < 1e-9 && t.v <= w / p && t.v <= w / s, 'two_pt 平行');
          q = `${lead}点 P は A を出発して辺 AD の上を D まで毎秒 ${p} cm，点 Q は P と同時に C を出発して辺 CB の上を B まで毎秒 ${s} cm の速さで動きます。PQ と AB が平行になるのは，出発してから何秒後ですか。`;
          e = `【考え方】PQ と AB が平行になるのは，四角形 ABQP が長方形になるとき，つまり AP＝BQ のとき。\nAP と CQ の和が BC（＝AD）と同じ ${w} cm になればよい（AP＋CQ＝BQ＋CQ）。\nAP＋CQ は 1 秒間に $${p}+${s}=${p + s}$（cm）ずつ増えるので\n$${w}\\div ${p + s}=${num(t)}$（秒後）`;
          ans = t;
        } else {
          const tmax = Math.floor(Math.min(w / p, w / s)), t = r.int(1, tmax), K = w + (p - s) * t, S = F(K * h, 2);
          near(G2.area([A, B, fQ(t), fP(t)]), S.v, 1e-9, 'two_pt 台形');
          q = `${lead}点 P は A を出発して辺 AD の上を D まで毎秒 ${p} cm，点 Q は P と同時に C を出発して辺 CB の上を B まで毎秒 ${s} cm の速さで動きます。台形 ABQP の面積が ${num(S)} cm² になるのは，出発してから何秒後ですか。`;
          const inc = p > s ? `増える` : `減る`;
          e = `【考え方】台形 ABQP は上底 AP，下底 BQ，高さ AB（${h} cm）の台形。AP＋BQ の長さの変わり方を考える。\n面積が ${num(S)} cm² のとき，$(AP+BQ)\\times ${h}\\div 2=${num(S)}$ だから AP＋BQ $=${num(S)}\\times 2\\div ${h}=${K}$（cm）\nはじめは AP＝0 cm，BQ＝${w} cm で，AP＋BQ＝${w} cm\n1 秒ごとに AP は ${p} cm 増え，BQ は ${s} cm 減るので，AP＋BQ は ${Math.abs(p - s)} cm ずつ${inc}。\nよって $(${Math.max(K, w)}-${Math.min(K, w)})\\div ${Math.abs(p - s)}=${t}$（秒後）`;
          ans = F(t);
          chkOk(K !== w, 'two_pt 変化');
        }
        const P0 = fP(1), Q0 = fQ(1);
        objs.push(TH(P0, Q0, { dash: true }), DK.pt(P0, 'P', 'n', { dot: true }), DK.pt(Q0, 'Q', 's', { dot: true }), arw([P0[0] + 0.4, h + 0.55], [P0[0] + Math.min(3, w * 0.25), h + 0.55]), arw([Q0[0] - 0.4, -0.55], [Q0[0] - Math.min(3, w * 0.25), -0.55]));
        /* 上下の辺には P，Q と矢印があるので，横の長さ（BC）は問題文だけで示す */
        objs = objs.filter((x) => !(x.t === 'dim' && x.s === `${w} cm`));
      }
      chkOk(ok2(ans), 'two_pt 時間');
      return { q, a: `${num(ans)} 秒後`, e, fig: fit(objs,0.6, FP) };
    } });

  /* ---- 平行移動する正方形と三角形の重なり ---- */
  /* 凸多角形どうしの共通部分（Sutherland–Hodgman） */
  const clip = (P, Cp) => {
    let out = P;
    for (let i = 0; i < Cp.length && out.length; i++) {
      const a = Cp[i], b = Cp[(i + 1) % Cp.length], inside = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-12;
      const inp = out; out = [];
      inp.forEach((p, j) => { const q = inp[(j + 1) % inp.length]; if (inside(q)) { if (!inside(p)) out.push(G2.inter(a, b, p, q)); out.push(q); } else if (inside(p)) out.push(G2.inter(a, b, p, q)); });
    }
    return out;
  };
  T({ id: 'nzukei_idou_slide', unit: 'nzukei', sub: 'idou', level: 3, name: '平行移動する図形の重なり', kw: '中学入試 図形の移動 平行移動 重なり 正方形 直角二等辺三角形 何秒後 面積',
    instr: I, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const v = r.pick(['at1', 'at2', 'when', 'full']);
      const o = tryUntil(() => { const s = r.pick([4, 6, 8]); return { s, L: 2 * s + r.pick([0, 2, 4]), d: r.int(2, 6), sp: r.pick([1, 2]) }; }, (z) => (v !== 'full' || z.L > 2 * z.s) && (z.sp === 1 || z.d % 2 === 0));
      const { s, L, d, sp } = o, X0 = s + d;
      const Tr = [[X0, 0], [X0 + L, 0], [X0 + L, L]];
      const sq = (x) => [[x - s, 0], [x, 0], [x, s], [x - s, s]];   // 右はしが x の正方形
      const ov = (t) => { const P = clip(sq(s + sp * t), Tr); return P.length >= 3 ? shoe(P) : 0; };
      const lead = `右の図のように，直線 ℓ の上に，1 辺が ${s} cm の正方形と，直角をはさむ 2 辺がどちらも ${L} cm の直角二等辺三角形があり，その間は ${d} cm はなれています。正方形を ℓ にそって毎秒 ${sp} cm の速さで右へ動かします。`;
      let q, e, a;
      if (v === 'at1' || v === 'at2') {
        const x = v === 'at1' ? r.int(1, s - 1) : r.int(s + 1, 2 * s - 1), t = F(d + x, sp);
        const A1 = v === 'at1' ? F(x * x, 2) : F(s * s).sub(F((2 * s - x) * (2 * s - x), 2));
        near(ov(t.v), A1.v, 1e-9, 'slide 重なり');
        q = `${lead}動かし始めてから ${num(t)} 秒後に，正方形と三角形が重なっている部分の面積を求めなさい。`;
        const mvd = `${num(t)} 秒で正方形は $${sp}\\times ${num(t)}=${d + x}$（cm）動くので，正方形の右の辺は三角形の左のはしから $${d + x}-${d}=${x}$（cm）入りこんでいる。`;
        if (v === 'at1') e = `【考え方】重なった部分の形を，正方形がどれだけ入りこんだかで考える。\n${mvd}\n重なった部分は，直角をはさむ 2 辺が ${x} cm の直角二等辺三角形だから\n$${x}\\times ${x}\\div 2=${num(A1)}$（cm²）`;
        else e = `【考え方】入りこんだ長さが ${s} cm をこえると，正方形の左上の部分だけが三角形の外に出る。\n${mvd}\n三角形の外に出ているのは，直角をはさむ 2 辺が $${s}\\times 2-${x}=${2 * s - x}$（cm）の直角二等辺三角形\nよって $${s}\\times ${s}-${2 * s - x}\\times ${2 * s - x}\\div 2=${num(A1)}$（cm²）`;
        a = cm2(A1);
      } else if (v === 'when') {
        const k = tryUntil(() => r.int(1, s - 1), (kk) => ok2(F(d + kk, sp))), S = F(k * k, 2), t = F(d + k, sp);
        near(ov(t.v), S.v, 1e-9, 'slide when');
        for (let i = 1; i < 400; i++) { const tt = (t.v * i) / 400; chkOk(ov(tt) < S.v - 1e-9, 'slide はじめて'); }
        q = `${lead}正方形と三角形が重なっている部分の面積が，はじめて ${num(S)} cm² になるのは，動かし始めてから何秒後ですか。`;
        e = `【考え方】入りこみ始めは，重なった部分は直角二等辺三角形になる。\n直角をはさむ辺が □ cm のとき面積は □×□÷2。□×□＝$${num(S)}\\times 2=${k * k}$ だから □＝${k}\n正方形が三角形に ${k} cm 入りこむのは，$${d}+${k}=${d + k}$（cm）動いたとき\nよって $${d + k}\\div ${sp}=${num(t)}$（秒後）`;
        a = `${num(t)} 秒後`;
      } else {
        const t1 = F(d + 2 * s, sp), t2 = F(d + L, sp);
        near(ov(t1.v), s * s, 1e-9, 'slide full1'); near(ov(t2.v), s * s, 1e-9, 'slide full2');
        chkOk(ov(t1.v - 0.01) < s * s - 1e-6 && ov(t2.v + 0.01) < s * s - 1e-6, 'slide full はし');
        q = `${lead}正方形全体が三角形と重なっている（正方形が三角形の中にすっぽり入っている）のは，動かし始めてから何秒後から何秒後までですか。`;
        e = `【考え方】正方形の左上の頂点が三角形の斜めの辺の上にくるときから，正方形の右の辺が三角形の右の辺に重なるときまで。\n三角形の左のはしから右へ □ cm のところの高さは □ cm。正方形の左の辺の位置の高さが ${s} cm 以上になるには，左の辺が ${s} cm 入りこめばよく，そのとき右の辺は $${s}\\times 2=${2 * s}$（cm）入りこんでいる。\n正方形が $${d}+${2 * s}=${d + 2 * s}$（cm）動いたときで $${d + 2 * s}\\div ${sp}=${num(t1)}$（秒後）\n右の辺が三角形の右の辺に重なるのは $${d}+${L}=${d + L}$（cm）動いたときで $${d + L}\\div ${sp}=${num(t2)}$（秒後）\nよって ${num(t1)} 秒後から ${num(t2)} 秒後まで`;
        a = `${num(t1)} 秒後から ${num(t2)} 秒後まで`;
      }
      const objs = [DK.seg([-1.5, 0], [X0 + L + 3, 0], { w: 1.4 }), DK.pt([-1.5, 0], 'ℓ', 'nw', { dot: false }), DK.poly(sq(s), [], 'soft'), DK.poly(Tr, [], 'none'), DK.ra([X0 + L, 0], [X0, 0], [X0 + L, L]),
        DK.dim([0, s], [s, s], `${s} cm`, -0.6), DK.dim([s, 0], [X0, 0], `${d} cm`, 0.7), DK.dim([X0, 0], [X0 + L, 0], `${L} cm`, 0.7), DK.dim([X0 + L, 0], [X0 + L, L], `${L} cm`, 0.7),
        arw([s * 0.2, s * 0.45], [s * 0.8, s * 0.45])];
      return { q, a, e, fig: fit(objs,0.6, FP + 12) };
    } });

  /* =========================== level 4 =========================== */

  /* ---- 三角定規の形の三角形を転がす ---- */
  T({ id: 'nzukei_idou_roll_jogi', unit: 'nzukei', sub: 'idou', level: 4, name: '直角三角形（三角定規）を転がす', kw: '中学入試 図形の移動 転がる 三角定規 30° 60° 直角二等辺三角形 頂点 動いたあとの線 回転の角',
    instr: I_PI, grid: 1, sp: 34, pts: 5,
    gen(r) {
      const v = r.pick(['3060', '3060', '45']), n = r.pick([2, 3, 3]);
      let a, base, NM, t, desc;
      if (v === '3060') { a = r.pick([3, 6, 9, 12]); base = [[0, 0], [a, 0], [0, a * S3]]; NM = ['B', 'C', 'A']; t = 1; desc = `角 A＝30°，角 B＝90°，角 C＝60°，BC＝${a} cm，CA＝${2 * a} cm の直角三角形 ABC（三角定規の形）`; }
      else { a = r.pick([2, 4, 6, 8, 10]); base = [[0, 0], [a, 0], [0, a]]; NM = ['B', 'C', 'A']; t = 0; desc = `角 B＝90°，AB＝BC＝${a} cm の直角二等辺三角形 ABC`; }
      const INT = { A: v === '3060' ? 30 : 45, B: 90, C: v === '3060' ? 60 : 45 };
      /* はじめに ℓ の上にある辺を選ぶ */
      const ed = r.int(0, 2), P0 = base[ed], ang = G2.deg(P0, base[(ed + 1) % 3]);
      const V = base.map((z) => { const y = G2.rot(z, P0, -ang); return [y[0] - P0[0] + 0, y[1] - P0[1]]; }).map((z) => [Math.abs(z[0]) < 1e-9 ? 0 : z[0], Math.abs(z[1]) < 1e-9 ? 0 : z[1]]);
      const st = roll(V, n), arcs = track(st, t), X = NM[t];
      if (arcs.filter((x) => x.rr > 1e-9).length < 2) return this.gen(r);
      const lines = [], parts = [];
      let tot = F(0);
      arcs.forEach((x, i) => {
        const c = NM[x.pi], rot = 180 - INT[c];
        chkOk(x.ang === rot, 'roll_jogi 回転の角');
        if (x.rr < 1e-9) { lines.push(`${i + 1} 回目：中心は ${X}（角 ${INT[c]}°）。${X} は動かない`); return; }
        const R = Math.round(x.rr); near(x.rr, R, 1e-9, 'roll_jogi 半径');
        const L = F(2 * R * rot, 360); tot = tot.add(L);
        chkOk(ok2(pv(L)), 'roll_jogi 弧');
        parts.push(num(pv(L)));
        lines.push(`${i + 1} 回目：中心は ${c}（角 ${INT[c]}°）で ${rot}° 回転。半径 ${c}${X}＝${R} cm の弧で $${R}\\times 2\\times 3.14${byA(rot)}=${num(pv(L))}$（cm）`);
      });
      near(plen(pathPts(arcs, 200)), tot.v * Math.PI, 1e-4, 'roll_jogi 長さ');
      const ans = pv(tot);
      chkOk(ok2(ans), 'roll_jogi 小数');
      const q = `右の図の三角形は，${desc}です。この三角形を，直線 ℓ の上をすべらないように右へ転がして，アの位置からイの位置まで動かしました（右はしの頂点を中心に ${n} 回まわしました）。頂点 ${X} が動いたあとの線の長さを求めなさい。`;
      const e = `【考え方】三角形は，中心になる頂点のところで，180° −（その頂点の角）だけ回転する。頂点 ${X} はそのたびに，中心からの長さを半径とするおうぎ形の弧をえがく。\n${lines.join('\n')}\nよって $${parts.join('+')}=${num(ans)}$（cm）\n${pn(tot, 0, 'cm')}`;
      return withFig({ q, a: cmL(ans), e, fig: cFig(rollFig(st, NM, { arcs, ansPath: true, lp: 'w' }), 0.6, FW) });
    } });

  /* ---- 円が L 字形のまわりを 1 周する ---- */
  T({ id: 'nzukei_idou_circ_lji', unit: 'nzukei', sub: 'idou', level: 4, name: '円が L 字形のまわりを 1 周する', kw: '中学入試 図形の移動 円 1 周 L 字形 へこんだかど 中心が動いた長さ 通った部分の面積',
    instr: I_PI, grid: 1, sp: 36, pts: 5,
    gen(r) {
      const ask = r.pick(['len', 'area']), rr = ask === 'area' ? 2 : r.pick([1, 2]);
      const o = tryUntil(() => ({ w: r.int(4, 8) * rr, h: r.int(3, 6) * rr, nw: r.int(2, 4) * rr, nh: r.int(2, 3) * rr }), (z) => z.w - z.nw >= 2 * rr && z.h - z.nh >= 2 * rr && z.w > z.h && z.w <= 16 && z.h <= 12);
      const { w, h, nw, nh } = o, P = 2 * (w + h);
      const V = [[0, 0], [w, 0], [w, h - nh], [w - nw, h - nh], [w - nw, h], [0, h]];
      const path = offPath(V, rr, 40), pts = [].concat(...path.map((c) => c.pts));
      chkOk(path.filter((c) => c.cv).length === 5, 'circ_L かど');
      pts.forEach((z) => { near(dPoly(z, V), rr, 1e-6, 'circ_L 中心の線'); chkOk(!inP(V)(z[0], z[1]), 'circ_L 外側'); });
      let a, b, q, e;
      const lead = `右の図のように，かどがすべて直角の L 字形の図形があります。この図形のまわりを，半径 ${rr} cm の円が図形からはなれないように 1 周します。`;
      const per = `L 字形のまわりの長さは，たて ${h} cm，横 ${w} cm の長方形のまわりと同じで $(${w}+${h})\\times 2=${P}$（cm）`;
      if (ask === 'len') {
        a = F(5 * rr, 2); b = F(P - 2 * rr);
        near(plen(pts, true), exv(a, b), 1e-4, 'circ_L 長さ');
        const arc5 = pv(a);
        q = `${lead}円の中心が動いたあとの線の長さを求めなさい。`;
        e = `【考え方】出っぱったかど（5 か所）では，中心は半径 ${rr} cm の四分円の弧をえがく。へこんだかど（1 か所）では弧をえがかず，そのかどをはさむ 2 辺の上では，中心はかどの ${rr} cm 手前で向きを変える。\n${per}\nまっすぐな部分は $${P}-${rr}\\times 2=${P - 2 * rr}$（cm）\n弧の部分は $${rr}\\times 2\\times 3.14\\div 4\\times 5=${num(arc5)}$（cm）\nよって $${P - 2 * rr}+${num(arc5)}=${num(pv(a, b))}$（cm）`;
      } else {
        a = F(21 * rr * rr, 4); b = F(2 * rr * P - 5 * rr * rr);
        const box = [-2 * rr - 0.3, -2 * rr - 0.3, w + 2 * rr + 0.3, h + 2 * rr + 0.3];
        const segs = pts.map((z, i) => [z, pts[(i + 1) % pts.length]]);
        near(gridA((x, y) => segs.some(([p1, p2]) => dSeg([x, y], p1, p2) <= rr), box, 170), exv(a, b), 0.025, 'circ_L 面積');
        const D = 2 * rr, k5 = pv(5 * rr * rr), cn = pv(F(-rr * rr, 4), rr * rr);
        q = `${lead}円が通った部分の面積を求めなさい。`;
        e = `【考え方】辺にそった帯（はば ${D} cm）と，出っぱったかど 5 か所のおうぎ形に分ける。へこんだかどでは 2 本の帯が重なり，そのすみには円がとどかない部分がある。\n${per}\n帯の面積の和は $${P}\\times ${D}=${P * D}$（cm²）\nかどのおうぎ形は半径 ${D} cm の四分円 5 つで $${D}\\times ${D}\\times 3.14\\div 4\\times 5=${num(k5)}$（cm²）\nへこんだかどで 2 本の帯が 1 辺 ${D} cm の正方形の分だけ重なっているので ${D * D} cm² ひく。そのすみの「1 辺 ${rr} cm の正方形 − 半径 ${rr} cm の四分円」$=${num(cn)}$（cm²）も通らないのでひく。\nよって $${P * D}+${num(k5)}-${D * D}-${num(cn)}=${num(pv(a, b))}$（cm²）`;
        chkOk(ok2(cn), 'circ_L 小数');
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'circ_L 答の小数');
      e += `\n${pn(a, b, ask === 'len' ? 'cm' : 'cm²')}`;
      const cc = [w - nw + rr, h - nh + rr], rp = G2.pr(cc, rr, 45);
      /* 寸法は答の図の中心の線（辺から rr）より外に置く */
      const of = rr + 0.8;
      const objs = [DK.poly(V, [], 'soft'), DK.dim(V[0], V[1], `${w} cm`, of), DK.dim(V[5], V[0], `${h} cm`, of), DK.dim(V[4], V[5], `${w - nw} cm`, of), DK.dim(V[1], V[2], `${h - nh} cm`, of),
        DK.circ(cc, rr, { w: 1.2 }), DK.pt(cc, '', 'auto', { dot: true }), TH(cc, rp, { w: 1 }), DK.txt(G2.pr(cc, rr + 2.2, 45), `半径 ${rr} cm`, { sz: 12 }),
        ...offObjs(path, rr).map((x) => DK.ans(x))];
      return { q, a: ask === 'len' ? cmL(ans) : cm2(ans), e, fig: fit(objs,0.6, FP + 8) };
    } });

  /* ---- 半円・正方形を回転させたときの面積（等積） ---- */
  T({ id: 'nzukei_idou_rot_semi', unit: 'nzukei', sub: 'idou', level: 4, name: '半円・正方形を回転させてできる部分の面積', kw: '中学入試 図形の移動 回転 半円 正方形 対角線 おうぎ形 等積 面積',
    instr: I_PI, grid: 1, sp: 34, pts: 5,
    gen(r) {
      const v = r.pick(['semi', 'semi', 'sq']), cw = r.chance(0.5);
      let objs, q, e, a, b;
      if (v === 'semi') {
        const o = tryUntil(() => ({ d: r.pick([4, 6, 8, 10, 12, 14]), th: r.pick([30, 45, 60, 90]) }), (z) => ok2(pv(F(z.d * z.d * z.th, 360))));
        const { d, th } = o, A = [0, 0], B = [d, 0], M = [d / 2, 0], B1 = G2.rot(B, A, th), M1 = G2.rot(M, A, th);
        a = F(d * d * th, 360); b = F(0);
        const reg = arcS(A, d, 0, th, 80).concat(arcS(M1, d / 2, th, th + 180, 80), arcS(M, d / 2, 180, 0, 80));
        near(shoe(reg), exv(a), 1e-3, 'rot_semi 多角形');
        const inD = (c, rd) => (x, y) => (x - c[0]) ** 2 + (y - c[1]) ** 2 <= rd * rd;
        const semiIn = (c, dir) => (x, y) => inD(c, d / 2)(x, y) && ((x - c[0]) * -Math.sin((dir * Math.PI) / 180) + (y - c[1]) * Math.cos((dir * Math.PI) / 180)) >= 0;
        const pred = (x, y) => { const ph = (Math.atan2(y, x) * 180) / Math.PI; const inSec = inD(A, d)(x, y) && ph >= 0 && ph <= th; return (inSec || semiIn(M1, th)(x, y)) && !semiIn(M, 0)(x, y); };
        near(gridA(pred, [-d, -0.1, d, d], 240), exv(a), 0.025, 'rot_semi 数値積分');
        objs = [region(reg), DK.seg(A, B), DK.arc(M, d / 2, 0, 180), DK.seg(A, B1), DK.arc(M1, d / 2, th, th + 180), DK.arc(A, d, 0, th, { w: 1.2 }),
          DK.pt(A, 'A', 's', { dot: false }), DK.pt(B, 'B', 's', { dot: false }), DK.pt(B1, 'B′', th >= 60 ? 'e' : 'ne', { dot: false }), DK.dim(A, B, `${d} cm`, 0.7)];
        objs.push(DK.ang(A, B, B1, `${th}°`, { r: d * 0.16 }));
        q = `右の図は，AB を直径とする半円を，点 A を中心に${muki(cw)}に ${th}° 回転させたもので，点 B が移った点を B′ とします。AB＝${d} cm のとき，色のついた部分の面積を求めなさい。`;
        e = `【考え方】色のついた部分 ＝ 回転したあとの半円 ＋ おうぎ形 ABB′ − 回転する前の半円。2 つの半円は面積が等しいので，色のついた部分の面積はおうぎ形 ABB′ と同じになる。\nおうぎ形 ABB′ は半径 ${d} cm，中心角 ${th}° だから\n$${d}\\times ${d}\\times 3.14${byA(th)}=${num(pv(a))}$（cm²）`;
      } else {
        const o = tryUntil(() => ({ s: r.int(2, 10), th: r.pick([30, 45, 60]) }), (z) => ok2(pv(F(2 * z.s * z.s * z.th, 360))));
        const { s, th } = o, A = [0, 0], B = [s, 0], C = [s, s], D = [0, s], R = (z) => G2.rot(z, A, th), [B1, C1, D1] = [B, C, D].map(R), dg = s * Math.SQRT2;
        a = F(2 * s * s * th, 360); b = F(s * s);
        const reg = [A, B].concat(arcS(A, dg, 45, 45 + th, 80), [D1]);
        near(shoe(reg), exv(a, b), 1e-3, 'rot_semi 正方形・多角形');
        const pred = (x, y) => {
          const rho = Math.hypot(x, y), ph = (Math.atan2(y, x) * 180) / Math.PI;
          if (rho > dg) return false;
          const lo = rho <= s ? 0 : (Math.acos(s / rho) * 180) / Math.PI, hi = rho <= s ? 90 : (Math.asin(s / rho) * 180) / Math.PI;
          return ph >= lo && ph - th <= hi;
        };
        near(gridA(pred, [-dg, -0.1, dg, dg], 240), exv(a, b), 0.02, 'rot_semi 正方形・数値積分');
        objs = [region(reg), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.poly([A, B1, C1, D1], [], 'none', { w: 1.2 }), DK.pt(C1, 'C′', 'auto'),
          DK.arc(A, dg, 45, 45 + th, { w: 1.2 }), DK.dim(A, B, `${s} cm`, 0.7)];
        q = `右の図のように，1 辺が ${s} cm の正方形 ABCD を，頂点 A を中心に${muki(cw)}に ${th}° 回転させました。点 C が移った点を C′ とします。正方形が通った部分（色のついた部分）の面積を求めなさい。`;
        const sec = pv(a);
        e = `【考え方】A からいちばん遠い頂点 C は，半径 AC のおうぎ形の弧をえがく。通った部分 ＝ 正方形 ＋ おうぎ形 ACC′（中心角 ${th}°）。\n半径 AC の長さはわからないが，正方形の面積 ＝ 対角線 × 対角線 ÷ 2 だから，AC × AC ＝ $${s}\\times ${s}\\times 2=${2 * s * s}$\nおうぎ形 ACC′ は $${2 * s * s}\\times 3.14${byA(th)}=${num(sec)}$（cm²）\nよって $${s * s}+${num(sec)}=${num(pv(a, b))}$（cm²）`;
      }
      const ans = pv(a, b);
      chkOk(ok2(ans), 'rot_semi 小数');
      e += `\n${pn(a, b, 'cm²')}`;
      if (cw) objs = mirObjs(objs);
      return { q, a: cm2(ans), e, fig: fit(objs,0.7, FP) };
    } });
})();
