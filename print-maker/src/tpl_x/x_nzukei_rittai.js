/* ================================================================
   x_nzukei_rittai.js — 中学入試の図形：立体（積み木・水の深さ・回転体・展開図・切断）
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   見取図は 斜めから見た図（奥行きは右上へ）。かくれた辺は，光線を立体に当てて調べて破線にする。
   どの問題も，答えを別の方法（小さい立方体を 1 個ずつ数える・座標から体積や面積を出す・展開図を
   実際に組み立てる）で計算し直して照らしてから返す。
   ================================================================ */
(() => {
  'use strict';
  const { I, I_PI, num, pv } = NZ;
  const U = 'nzukei', SUB = 'rittai';
  const TT = (o) => T(Object.assign({ unit: U, sub: SUB, grid: 1, pts: 5 }, o));
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const ok2 = (f) => { const d = decStr(F(f)); return d !== null && (d.split('.')[1] || '').length <= 2; };
  const ok1 = (f) => { const d = decStr(F(f)); return d !== null && (d.split('.')[1] || '').length <= 1; };
  const near = (x, y, m) => chkOk(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)), `${m}（${x} と ${y}）`);
  const fit = (objs, px, mg) => exFit(objs, [], mg === undefined ? 0.7 : mg, px || 160);
  const fs = (v) => num(F(v));   // 小数のまま書く（わり切れる数だけに使う）
  /* 円周率を π とした式（係数は小数で書く） */
  const piF = (k) => { k = F(k); return k.eq(1) ? '\\pi' : `${num(k)}\\pi`; };
  const pn = (k, unit) => `（円周率を $\\pi$ とすると $${piF(k)}$ ${unit}）`;
  const IU = ['ア', 'イ', 'ウ', 'エ', 'オ', 'カ'];

  /* ---------------- 見取図の道具 ----------------
     立体の点 [横 x, 奥 y, 高さ z] → 図の点。視点は 右・手前・上。 */
  const KA = 0.5, KB = 0.36;
  const VW = (() => { const v = [KA, -1, KB], l = Math.hypot(...v); return v.map((c) => c / l); })();
  const P2 = (p) => [p[0] + KA * p[1], p[2] + KB * p[1]];
  /* 直方体 b = [x0, y0, z0, x1, y1, z1] の中を，点 p から視点へ向かう光線が通る区間 */
  const rayIn = (p, b) => {
    let t0 = 1e-7, t1 = Infinity;
    for (let i = 0; i < 3; i++) {
      let u = (b[i] - p[i]) / VW[i], w = (b[i + 3] - p[i]) / VW[i];
      if (u > w) [u, w] = [w, u];
      if (u > t0) t0 = u;
      if (w < t1) t1 = w;
    }
    return t1 > t0 ? [t0, t1] : null;
  };
  /* 立体 S = { add: [直方体…], sub: [くりぬく直方体…] } にかくれている点か */
  const hidden = (p, S) => {
    let iv = S.add.map((b) => rayIn(p, b)).filter(Boolean);
    (S.sub || []).map((b) => rayIn(p, b)).filter(Boolean).forEach((s) => {
      const out = [];
      iv.forEach(([a, b]) => {
        if (s[1] <= a || s[0] >= b) out.push([a, b]);
        else { if (s[0] > a) out.push([a, s[0]]); if (s[1] < b) out.push([s[1], b]); }
      });
      iv = out;
    });
    return iv.some(([a, b]) => b - a > 1e-6);
  };
  /* 線分 a-b（立体の点）を，見える部分は実線，かくれた部分は破線でひく。k は図の倍率 */
  const ln3 = (a, b, S, o) => {
    o = o || {};
    const k = o.k || 1;
    const at = (t) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t), vis = (t) => !hidden(at(t), S);
    const N = 36, ts = [], vs = [];
    for (let i = 0; i < N; i++) { ts.push((i + 0.5) / N); vs.push(vis((i + 0.5) / N)); }
    const cut = [0], kind = [vs[0]];
    for (let i = 1; i < N; i++) {
      if (vs[i] === vs[i - 1]) continue;
      let lo = ts[i - 1], hi = ts[i];
      for (let j = 0; j < 26; j++) { const m = (lo + hi) / 2; if (vis(m) === vs[i - 1]) lo = m; else hi = m; }
      cut.push((lo + hi) / 2); kind.push(vs[i]);
    }
    cut.push(1);
    const out = [], sc = (q) => [q[0] * k, q[1] * k];
    for (let i = 0; i < kind.length; i++) {
      if (cut[i + 1] - cut[i] < 1e-4) continue;
      const pa = sc(P2(at(cut[i]))), pb = sc(P2(at(cut[i + 1])));
      if (kind[i]) out.push(DK.seg(pa, pb, { w: o.w || 1.7 }));
      else if (!o.noHid) out.push(DK.seg(pa, pb, { dash: true, w: o.wh || 1.1 }));
    }
    return out;
  };
  /* 直方体の頂点 A〜H（ABCD が底面，E〜H がその真上） */
  const BOXN = 'ABCDEFGH';
  const boxV = (b) => {
    const [x0, y0, z0, x1, y1, z1] = b;
    return { A: [x0, y0, z0], B: [x1, y0, z0], C: [x1, y1, z0], D: [x0, y1, z0], E: [x0, y0, z1], F: [x1, y0, z1], G: [x1, y1, z1], H: [x0, y1, z1] };
  };
  const BOXE = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
  const boxLines = (b, S, o) => { const V = boxV(b); return [].concat(...BOXE.map((e) => ln3(V[e[0]], V[e[1]], S, o))); };
  const sc2 = (k) => (p) => { const q = P2(p); return [q[0] * k, q[1] * k]; };
  /* 頂点の名前（線のすきまに置く） */
  const vNames = (V, names, edges, k, extraSegs) => {
    const Q = sc2(k), segs = edges.map((e) => [Q(V[e[0]]), Q(V[e[1]])]).concat(extraSegs || []);
    return names.map((n) => cPtG(Q(V[n]), n, edges.filter((e) => e.includes(n)).map((e) => Q(V[e[0] === n ? e[1] : e[0]])), segs));
  };

  /* 2D の道具：多角形を有向直線 a→b の左側で切る */
  const clipL = (poly, a, b) => {
    const ins = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-9, out = [];
    for (let j = 0; j < poly.length; j++) {
      const P = poly[j], Q = poly[(j + 1) % poly.length];
      if (ins(P)) out.push(P);
      if (ins(P) !== ins(Q)) out.push(G2.inter(P, Q, a, b));
    }
    return out;
  };
  const below = (poly, y) => clipL(poly, [1, y], [0, y]);   // y より下の部分
  const ar = (p) => Math.abs(G2.area(p));

  /* ================= 標準（level 2） ================= */

  /* ---- 立方体を積んだ立体の表面積（6 方向から見る） ---- */
  TT({ id: 'nzukei_rittai_tsumiki', level: 2, name: '立方体を積んだ立体の表面積（6 方向から見る）', kw: '中学入試 立体 積み木 立方体 表面積 上下 前後 左右 見える面', instr: I, sp: 26,
    gen(r) {
      const { nx, ny, H } = tryUntil(() => {
        const nx = r.int(2, 4), ny = r.int(2, 3), H = [];
        for (let x = 0; x < nx; x++) { H.push([]); for (let y = 0; y < ny; y++) H[x].push(r.int(0, 4)); H[x].sort((p, q) => p - q); }
        for (let y = 0; y < ny; y++) H.map((c) => c[y]).sort((p, q) => q - p).forEach((v, x) => { H[x][y] = v; });
        return { nx, ny, H };
      }, (z) => {
        const N = sum(z.H.map(sum));
        return N >= 7 && N <= 18 && z.H.every((c) => c[z.ny - 1] > 0) && z.H[0].every((v) => v > 0) && new Set([].concat(...z.H)).size >= 3;
      });
      const e = r.pick([1, 2, 2, 3]), N = sum(H.map(sum));
      /* 検算：立方体の面を 1 つずつ調べて，となりに立方体のない面を数える */
      const has = (x, y, k) => x >= 0 && y >= 0 && x < nx && y < ny && k >= 0 && k < H[x][y];
      let faces = 0;
      for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) for (let k = 0; k < H[x][y]; k++) {
        [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([a, b, c]) => { if (!has(x + a, y + b, k + c)) faces++; });
      }
      const top = sum(H.map((c) => c.filter((v) => v > 0).length)), front = sum(H.map((c) => c[ny - 1])), side = sum(H[0]), Uq = 2 * (top + front + side);
      chkEq(faces, Uq, 'tsumiki 面の数');
      /* 図：奥の列から，左から，下から順に立方体をかく（手前のものが上にかさなる） */
      const objs = [];
      for (let y = ny - 1; y >= 0; y--) for (let x = 0; x < nx; x++) for (let k = 0; k < H[x][y]; k++) {
        const q = (a, b, c) => P2([x + a, y + b, k + c]);
        objs.push(DK.poly([q(0, 0, 0), q(1, 0, 0), q(1, 0, 1), q(0, 0, 1)], [], 'white', { w: 1.2 }));
        objs.push(DK.poly([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], [], 'soft', { w: 1.2 }));
        objs.push(DK.poly([q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), q(1, 0, 1)], [], 'white', { w: 1.2 }));
      }
      const L = ['【考え方】上下・前後・左右の 6 つの方向から見える正方形の数を数える。この立体にはへこみがないので，反対の方向から見ても同じ数になる。',
        `上から見ると ${top} 個，前から見ると ${front} 個，右から見ると ${side} 個の正方形が見える。`,
        `表面の正方形は $(${top}+${front}+${side})\\times 2=${Uq}$（個）`];
      if (e === 1) L.push(`正方形 1 つの面積は 1 cm² だから，表面積は $${Uq}$ cm²`);
      else L.push(`正方形 1 つの面積は $${e}\\times ${e}=${e * e}$（cm²）だから`, `$${e * e}\\times ${Uq}=${e * e * Uq}$（cm²）`);
      return { q: `右の図は，1 辺が ${e} cm の立方体 ${N} 個を，すき間なく積み重ねてつくった立体です（見えないところにも立方体がつまっています）。この立体の表面積を求めなさい。ただし，床についている面もふくめます。`,
        a: `$${e * e * Uq}$ cm²`, e: L.join('\n'), fig: fit(objs, 150, 0.5) };
    } });

  /* ---- 色をぬった立方体（直方体）を小さく切る ---- */
  TT({ id: 'nzukei_rittai_nuri', level: 2, name: '色をぬった立方体を小さく切る（3 面・2 面・1 面・0 面）', kw: '中学入試 立体 立方体 色をぬる 切り分ける 個数 かど 辺 面 内部', instr: I, sp: 26,
    gen(r) {
      const v = r.pick(['cube', 'cube', 'cuboid']);
      const [a, b, c] = v === 'cube' ? (() => { const n = r.int(3, 8); return [n, n, n]; })()
        : tryUntil(() => [r.int(3, 8), r.int(3, 6), r.int(3, 6)], (d) => new Set(d).size >= 2 && d[0] * d[1] * d[2] <= 240);
      const cnt = [0, 0, 0, 0, 0, 0, 0];
      for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) cnt[(x === 0) + (x === a - 1) + (y === 0) + (y === b - 1) + (z === 0) + (z === c - 1)]++;
      const A = a - 2, B = b - 2, C = c - 2;
      const fm = [C * A * B, 2 * (A * B + B * C + C * A), 4 * (A + B + C), 8];
      [0, 1, 2, 3].forEach((k) => chkEq(cnt[k], fm[k], 'nuri ' + k));
      const ks = r.sample(v === 'cube' ? [3, 2, 1, 0] : [2, 1, 0], 2).sort((p, q) => q - p);
      const lab = (k) => (k === 0 ? '色のぬられた面がないもの' : `色のぬられた面が ${k} 面だけのもの`);
      const sh = (k) => (k === 0 ? '0 面' : `${k} 面`);
      const lead = v === 'cube' ? `1 辺が ${a} cm の立方体の表面全体に色をぬってから，1 辺が 1 cm の立方体 ${a * b * c} 個に切り分けました。`
        : `横 ${a} cm，奥行き ${b} cm，高さ ${c} cm の直方体の表面全体に色をぬってから，1 辺が 1 cm の立方体 ${a * b * c} 個に切り分けました。`;
      const L = ['【考え方】小さい立方体のある場所で，色のぬられた面の数が決まる。かど → 3 面，辺の上（かどをのぞく）→ 2 面，面の内側 → 1 面，外から見えない内部 → 0 面。'];
      ks.forEach((k) => {
        if (k === 3) L.push('3 面：かどは 8 か所あるので 8 個');
        if (k === 2) L.push(v === 'cube' ? `2 面：1 本の辺に，両はしのかどをのぞいて $${a}-2=${A}$（個）。辺は 12 本あるので $${A}\\times 12=${fm[2]}$（個）`
          : `2 面：1 本の辺に，両はしのかどをのぞいて 横の辺は ${A} 個，奥行きの辺は ${B} 個，高さの辺は ${C} 個。それぞれ 4 本ずつあるので $(${A}+${B}+${C})\\times 4=${fm[2]}$（個）`);
        if (k === 1) L.push(v === 'cube' ? `1 面：1 つの面の内側に $${A}\\times ${A}=${A * A}$（個）。面は 6 つあるので $${A * A}\\times 6=${fm[1]}$（個）`
          : `1 面：面の内側に，上下の面は $${A}\\times ${B}$ 個，前後の面は $${A}\\times ${C}$ 個，左右の面は $${B}\\times ${C}$ 個。それぞれ 2 つずつあるので`, ...(v === 'cube' ? [] : [`$(${A * B}+${A * C}+${B * C})\\times 2=${fm[1]}$（個）`]));
        if (k === 0) L.push(`0 面：内部の，横 ${A} 個，奥行き ${B} 個，高さ ${C} 個の部分だから $${A}\\times ${B}\\times ${C}=${fm[0]}$（個）`);
      });
      /* 図：見える 3 つの面に 1 cm ごとの線，見える面は色つき */
      const S = { add: [[0, 0, 0, a, b, c]] }, kk = 7 / Math.max(a + 0.5 * b, c + 0.36 * b), Q = sc2(kk), V = boxV([0, 0, 0, a, b, c]);
      const objs = [['A', 'B', 'F', 'E'], ['E', 'F', 'G', 'H'], ['B', 'C', 'G', 'F']].map((f) => DK.poly(f.map((n) => Q(V[n])), [], 'soft', { w: 0.5 }));
      const g = (p, q2) => objs.push(DK.seg(Q(p), Q(q2), { w: 0.7 }));
      for (let i = 1; i < a; i++) { g([i, 0, 0], [i, 0, c]); g([i, 0, c], [i, b, c]); }
      for (let i = 1; i < b; i++) { g([0, i, c], [a, i, c]); g([a, i, 0], [a, i, c]); }
      for (let i = 1; i < c; i++) { g([0, 0, i], [a, 0, i]); g([a, 0, i], [a, b, i]); }
      objs.push(...boxLines([0, 0, 0, a, b, c], S, { k: kk }));
      return { q: `右の図のように，${lead}このうち，${lab(ks[0])}と，${lab(ks[1])}は，それぞれ何個ありますか。`,
        a: `${sh(ks[0])}：$${cnt[ks[0]]}$ 個，${sh(ks[1])}：$${cnt[ks[1]]}$ 個`, e: L.join('\n'), fig: fit(objs, 135, 0.4) };
    } });

  /* ---- 水そうにおもりを入れる ---- */
  TT({ id: 'nzukei_rittai_omori', level: 2, name: '水そうにおもりを入れたときの水の深さ', kw: '中学入試 立体 水そう 水の深さ おもり 底面積 あふれる 体積', instr: I, sp: 28,
    gen(r) {
      const v = r.pick(['sink', 'tall', 'afure']);
      const z = tryUntil(() => {
        const W = r.pick([20, 24, 25, 30, 40]), D = r.pick([10, 12, 15, 20, 25]), Hc = r.int(15, 30), s = r.pick([4, 5, 6, 8, 10]);
        const o = { W, D, Hc, s, h: r.int(5, Hc - 3) };
        if (v === 'tall') { o.p = r.pick([5, 6, 8, 10, 12]); o.q = r.pick([5, 6, 8, 10]); o.c = r.int(10, Hc + 4); }
        if (v === 'afure') o.h = Hc - r.int(1, 3);
        return o;
      }, (o) => {
        const S = o.W * o.D;
        if (v === 'sink') { const up = F(o.s ** 3, S), nd = up.add(o.h); return ok1(up) && up.v >= 0.4 && nd.v >= o.s + 1 && nd.v <= o.Hc - 1; }
        if (v === 'tall') { const nd = F(o.h * S, S - o.p * o.q); return o.p * o.q * 4 <= S && ok1(nd) && nd.v < o.c - 1 && nd.v <= o.Hc - 1 && nd.v - o.h >= 1 && o.p <= o.W / 2 && o.q < o.D; }
        const V = o.s ** 3, E = S * (o.Hc - o.h); return V > E + 50 && o.s <= o.Hc - 2 && o.s < o.D && o.s * 2 <= o.W && V - E <= 3000;
      });
      const { W, D, Hc, s, h } = z, S = W * D;
      let q, a, L;
      const lead = `右の図のように，横 ${W} cm，奥行き ${D} cm，高さ ${Hc} cm の直方体の形をした水そうに，深さ ${h} cm まで水が入っています。`;
      if (v === 'sink') {
        const up = F(s ** 3, S), nd = up.add(h);
        q = `${lead}この水そうに，1 辺が ${s} cm の立方体のおもりを入れて底に置くと，水の深さは何 cm になりますか。`;
        a = `$${num(nd)}$ cm`;
        L = ['【考え方】おもりが全部水にしずむと，おもりの体積の分だけ水面が上がる。', `おもりの体積：$${s}\\times ${s}\\times ${s}=${s ** 3}$（cm³）`,
          `上がる高さ：$${s ** 3}\\div (${W}\\times ${D})=${s ** 3}\\div ${S}=${num(up)}$（cm）`,
          `水の深さは $${h}+${num(up)}=${num(nd)}$（cm）で，おもりの高さ ${s} cm より高いから，おもりは全部しずんでいる。`, `よって $${num(nd)}$ cm`];
        chkEq(nd.mul(S), F(h * S + s ** 3), 'omori sink');
      } else if (v === 'tall') {
        const { p, q: qq, c } = z, nd = F(h * S, S - p * qq);
        q = `${lead}この水そうに，底面が横 ${p} cm，奥行き ${qq} cm の長方形で，高さが ${c} cm の直方体のおもりを，底面を下にして入れて底に置くと，水の深さは何 cm になりますか。`;
        a = `$${num(nd)}$ cm`;
        L = ['【考え方】水の量は変わらない。おもりを置くと，水の入る部分の底面積が，おもりの底面積の分だけせまくなる。', `水の体積：$${W}\\times ${D}\\times ${h}=${h * S}$（cm³）`,
          `水の入る部分の底面積：$${W}\\times ${D}-${p}\\times ${qq}=${S - p * qq}$（cm²）`,
          `水の深さは $${h * S}\\div ${S - p * qq}=${num(nd)}$（cm）で，おもりの高さ ${c} cm より低いから，おもりの上の部分は水から出ている。`, `よって $${num(nd)}$ cm`];
        chkEq(nd.mul(S).sub(nd.mul(p * qq)), F(h * S), 'omori tall');
      } else {
        const Vo = s ** 3, E = S * (Hc - h);
        q = `${lead}この水そうに，1 辺が ${s} cm の立方体のおもりを入れて底に置くと，水が何 cm³ かあふれました。あふれた水は何 cm³ ですか。`;
        a = `$${Vo - E}$ cm³`;
        L = ['【考え方】おもりの体積のうち，水そうのあいている部分に入りきらない分があふれる。', `おもりの体積：$${s}\\times ${s}\\times ${s}=${Vo}$（cm³）`,
          `水そうのあいている部分：$${W}\\times ${D}\\times (${Hc}-${h})=${E}$（cm³）`, `水そうはいっぱいになり，おもり（高さ ${s} cm）は全部しずむから，あふれた水は`, `$${Vo}-${E}=${Vo - E}$（cm³）`];
        chkEq(F(h * S + Vo - (Vo - E)), F(Hc * S), 'omori afure');
      }
      /* 図：水そうの見取図（水はうすい色）と，右にならべたおもりの見取図 */
      const ow = v === 'tall' ? z.p : s, od = v === 'tall' ? z.q : s, oh = v === 'tall' ? z.c : s, gap = Math.max(9, W * 0.4) + 0.5 * D;
      const kk = 8.4 / (W + gap + ow + 0.5 * Math.max(D, od)), Q = sc2(kk), Sb = { add: [[0, 0, 0, W, D, Hc]] }, x0 = W + gap;
      const wf = (pts) => DK.poly(pts.map(Q), [], 'soft', { w: 0.6 });
      const objs = [wf([[0, 0, 0], [W, 0, 0], [W, 0, h], [0, 0, h]]), wf([[W, 0, 0], [W, D, 0], [W, D, h], [W, 0, h]]), wf([[0, 0, h], [W, 0, h], [W, D, h], [0, D, h]])];
      objs.push(...boxLines([0, 0, 0, W, D, Hc], Sb, { k: kk }));
      const ob = [x0, 0, 0, x0 + ow, od, oh];
      objs.push(...boxLines(ob, { add: [ob] }, { k: kk }));
      const cc = Q([W / 2, D / 2, Hc / 2]), co = Q([x0 + ow / 2, od / 2, oh / 2]);
      const xh = W * 0.12;
      objs.push(DK.dimAway(Q([0, 0, 0]), Q([W, 0, 0]), `${W} cm`, cc, 0.25), DK.dimAway(Q([W, 0, 0]), Q([W, D, 0]), `${D} cm`, cc, 0.3),
        DK.dim(Q([xh, 0, 0]), Q([xh, 0, h]), `${h} cm`, 0.2), DK.dimAway(Q([0, 0, 0]), Q([0, 0, Hc]), `${Hc} cm`, cc, 0.25));
      if (v === 'tall') objs.push(DK.dimAway(Q([x0, 0, 0]), Q([x0 + ow, 0, 0]), `${ow} cm`, co, 0.4), DK.dimAway(Q([x0 + ow, 0, 0]), Q([x0 + ow, od, 0]), `${od} cm`, co, 0.4), DK.dimAway(Q([x0, 0, 0]), Q([x0, 0, oh]), `${oh} cm`, co, 0.25));
      else objs.push(DK.dimAway(Q([x0, 0, 0]), Q([x0 + ow, 0, 0]), `${s} cm`, co, 0.4));
      return { q, a, e: L.join('\n'), fig: fit(objs, 200, 0.5) };
    } });

  /* ---- 回転体の体積 ---- */
  const axisObjs = (ytop, k) => [DK.seg([0, -0.7], [0, ytop * k + 0.8], { dash: true, w: 1 }), DK.txt([-0.45, ytop * k + 0.55], 'ℓ', { sz: 14 })];
  TT({ id: 'nzukei_rittai_kaiten', level: 2, name: '回転体の体積（階段形・すき間のある長方形・円すいとの組み合わせ）', kw: '中学入試 立体 回転体 1 回転 体積 円柱 円すい くりぬく', instr: I_PI, sp: 28,
    gen(r) {
      const v = r.pick(['kaidan', 'donut', 'conecyl', 'hollow']);
      let poly, dims, K, L, Ht, Wd;
      if (v === 'kaidan') {
        const [R1, R2] = tryUntil(() => [r.int(3, 8), r.int(1, 6)], (p) => p[1] < p[0] && p[0] - p[1] >= 2);
        const h1 = r.int(2, 6), h2 = r.int(2, 6);
        Ht = h1 + h2; Wd = R1; K = R1 * R1 * h1 + R2 * R2 * h2;
        poly = [[0, 0], [R1, 0], [R1, h1], [R2, h1], [R2, Ht], [0, Ht]];
        dims = [[0, 1, R1], [1, 2, h1], [4, 5, R2], [3, 4, h2]];
        L = ['【考え方】できる立体は，2 つの円柱を重ねた形。3.14 は最後にまとめてかける。', `下の円柱は半径 ${R1} cm，高さ ${h1} cm，上の円柱は半径 ${R2} cm，高さ ${h2} cm。`,
          `$(${R1}\\times ${R1}\\times ${h1}+${R2}\\times ${R2}\\times ${h2})\\times 3.14$`, `$=(${R1 * R1 * h1}+${R2 * R2 * h2})\\times 3.14=${K}\\times 3.14$`];
      } else if (v === 'donut') {
        const g = r.int(1, 4), w = r.int(2, 5), h = r.int(3, 8), R = g + w;
        Ht = h; Wd = R; K = (R * R - g * g) * h;
        poly = [[g, 0], [R, 0], [R, h], [g, h]];
        dims = [['o', g, g], [0, 1, w], [1, 2, h]];
        L = ['【考え方】できる立体は，大きい円柱から，まん中の小さい円柱をくりぬいた形。', `大きい円柱は半径 $${g}+${w}=${R}$（cm），くりぬく円柱は半径 ${g} cm で，高さはどちらも ${h} cm。`,
          `$(${R}\\times ${R}-${g}\\times ${g})\\times ${h}\\times 3.14$`, `$=${R * R - g * g}\\times ${h}\\times 3.14=${K}\\times 3.14$`];
      } else if (v === 'conecyl') {
        const { R, h, k } = tryUntil(() => ({ R: r.int(2, 6), h: r.int(2, 6), k: r.int(2, 6) }), (o) => (o.R * o.R * o.k) % 3 === 0);
        Ht = h + k; Wd = R; K = R * R * h + (R * R * k) / 3;
        poly = [[0, 0], [R, 0], [R, h], [0, Ht]];
        dims = [[0, 1, R], [1, 2, h], ['L', Ht]];
        L = ['【考え方】できる立体は，円柱の上に円すいをのせた形。円すいの高さは 全体の高さ − 円柱の高さ。', `円すいの高さ：$${Ht}-${h}=${k}$（cm）`,
          `$(${R}\\times ${R}\\times ${h}+${R}\\times ${R}\\times ${k}\\div 3)\\times 3.14$`, `$=(${R * R * h}+${(R * R * k) / 3})\\times 3.14=${K}\\times 3.14$`];
      } else {
        const { R, h } = tryUntil(() => ({ R: r.int(2, 7), h: r.int(3, 9) }), (o) => (o.R * o.R * o.h) % 3 === 0);
        Ht = h; Wd = R; K = (R * R * h * 2) / 3;
        poly = [[0, 0], [R, 0], [R, h]];
        dims = [[0, 1, R], [1, 2, h]];
        L = ['【考え方】できる立体は，円柱から，底面の中心に頂点がある円すいをくりぬいた形。円すいの体積は円柱の $\\frac{1}{3}$ だから，残りは円柱の $\\frac{2}{3}$。',
          `円柱は半径 ${R} cm，高さ ${h} cm だから`, `$${R}\\times ${R}\\times ${h}\\times 3.14\\times \\frac{2}{3}=${R * R * h}\\times \\frac{2}{3}\\times 3.14=${K}\\times 3.14$`];
      }
      /* 検算：図形を細かい横の帯に分け，帯を回した円板（穴あき）の体積をたす */
      let Vn = 0;
      const n = 2000;
      for (let i = 0; i < n; i++) {
        const y = ((i + 0.5) / n) * Ht, xs = [];
        for (let j = 0; j < poly.length; j++) { const P = poly[j], Qp = poly[(j + 1) % poly.length]; if ((P[1] > y) !== (Qp[1] > y)) xs.push(P[0] + ((y - P[1]) * (Qp[0] - P[0])) / (Qp[1] - P[1])); }
        xs.sort((p, q) => p - q);
        for (let j = 0; j + 1 < xs.length; j += 2) Vn += (xs[j + 1] ** 2 - xs[j] ** 2) * (Ht / n);
      }
      chkOk(Math.abs(Vn - K) < 1e-3 * K, 'kaiten 体積 ' + Vn + ' ' + K);
      const val = pv(K);
      L.push(`$=${num(val)}$（cm³）`, pn(K, 'cm³'));
      const kk = 5.5 / Math.max(Ht, Wd), Qs = (p) => [p[0] * kk, p[1] * kk], cen = Qs([Wd / 2, Ht / 2]);
      const objs = [DK.poly(poly.map(Qs), [], 'soft', { w: 1.8 })].concat(axisObjs(Ht, kk));
      dims.forEach((d) => {
        if (d[0] === 'o') objs.push(DK.dim(Qs([0, 0]), Qs([d[1], 0]), `${d[2]} cm`, 0.5));
        else if (d[0] === 'L') objs.push(DK.dim(Qs([0, Ht]), Qs([0, 0]), `${d[1]} cm`, 0.9));
        else objs.push(DK.dimAway(Qs(poly[d[0]]), Qs(poly[d[1]]), `${d[2]} cm`, cen, 0.6));
      });
      return { q: `右の図の図形を，直線 ℓ を軸として 1 回転させてできる立体の体積を求めなさい。`, a: `$${num(val)}$ cm³`, e: L.join('\n'), fig: fit(objs, 150, 0.6) };
    } });

  /* ---------------- 立方体の展開図：組み立てて調べる ----------------
     ます目 (x, y) の上でさいころを転がし，下の面になった面をそのますの面とする（＝展開図を組み立てる）。 */
  const ROLL = { '1,0': [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], '-1,0': [[0, 0, -1], [0, 1, 0], [1, 0, 0]], '0,1': [[1, 0, 0], [0, 0, 1], [0, -1, 0]], '0,-1': [[1, 0, 0], [0, 0, -1], [0, 1, 0]] };
  const mm = (A, B) => A.map((row) => [0, 1, 2].map((j) => row[0] * B[0][j] + row[1] * B[1][j] + row[2] * B[2][j]));
  const mtv = (M, w) => [0, 1, 2].map((j) => M[0][j] * w[0] + M[1][j] * w[1] + M[2][j] * w[2]);   // M の転置 × w
  const fold = (cells) => {
    const has = (x, y) => cells.findIndex((c) => c[0] === x && c[1] === y);
    if (cells.some(([x, y]) => has(x + 1, y) >= 0 && has(x, y + 1) >= 0 && has(x + 1, y + 1) >= 0)) return null;
    const M = [], face = [], vmap = new Map();
    M[0] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const queue = [0];
    while (queue.length) {
      const i = queue.shift(), [x, y] = cells[i];
      Object.keys(ROLL).forEach((dk) => {
        const [dx, dy] = dk.split(',').map(Number), j = has(x + dx, y + dy);
        if (j >= 0 && !M[j]) { M[j] = mm(ROLL[dk], M[i]); queue.push(j); }
      });
    }
    for (let i = 0; i < cells.length; i++) {
      face[i] = mtv(M[i], [0, 0, -1]).join(',');
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        const g = `${cells[i][0] + (sx + 1) / 2},${cells[i][1] + (sy + 1) / 2}`, lv = mtv(M[i], [sx, sy, -1]).join(',');
        if (vmap.has(g) && vmap.get(g) !== lv) return null;
        vmap.set(g, lv);
      }
    }
    if (new Set(face).size !== 6) return null;
    return { cells, face, vmap };
  };
  let NETS = null;
  const netList = () => {
    if (NETS) return NETS;
    const norm = (cells) => { const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])); return cells.map(([x, y]) => [x - mx, y - my]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); };
    const key = (cells) => cells.map((c) => c.join(',')).join(';');
    let cur = new Map([['0,0', [[0, 0]]]]);
    for (let n = 2; n <= 6; n++) {
      const nxt = new Map();
      cur.forEach((cells) => cells.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        if (cells.some((q) => q[0] === x + dx && q[1] === y + dy)) return;
        const nc = norm(cells.concat([[x + dx, y + dy]]));
        nxt.set(key(nc), nc);
      })));
      cur = nxt;
    }
    NETS = [];
    cur.forEach((cells) => { const f = fold(cells); if (f) NETS.push(f); });
    return NETS;
  };
  const opp = (net, i) => net.face.findIndex((f) => f === net.face[i].split(',').map((v) => String(-Number(v) + 0)).join(','));
  /* 向かい合う面の見つけ方（1 つとばしの一直線／Z の字の両はし）。どちらでもなければ null */
  const oppRule = (net, i, j) => {
    const [x1, y1] = net.cells[i], [x2, y2] = net.cells[j], has = (x, y) => net.cells.findIndex((c) => c[0] === x && c[1] === y);
    if (y1 === y2 && Math.abs(x1 - x2) === 2 && has((x1 + x2) / 2, y1) >= 0) return { t: 'line', m: [has((x1 + x2) / 2, y1)] };
    if (x1 === x2 && Math.abs(y1 - y2) === 2 && has(x1, (y1 + y2) / 2) >= 0) return { t: 'line', m: [has(x1, (y1 + y2) / 2)] };
    const dx = x2 - x1, dy = y2 - y1;
    if (Math.abs(dx) === 2 && Math.abs(dy) === 1) { const sx = dx / 2, a = has(x1 + sx, y1), b = has(x1 + sx, y2); if (a >= 0 && b >= 0) return { t: 'z', m: [a, b] }; }
    if (Math.abs(dy) === 2 && Math.abs(dx) === 1) { const sy = dy / 2, a = has(x1, y1 + sy), b = has(x2, y1 + sy); if (a >= 0 && b >= 0) return { t: 'z', m: [a, b] }; }
    return null;
  };
  const netFig = (net, labels, px, extra) => {
    const objs = net.cells.map(([x, y]) => DK.poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], [], 'white', { w: 1.6 }));
    labels.forEach((s, i) => { if (s) objs.push(DK.txt([net.cells[i][0] + 0.5, net.cells[i][1] + 0.5], s, { sz: 16 })); });
    return fit(objs.concat(extra || []), px || 130, 0.5);
  };

  /* ---- 立方体の展開図：向かい合う面・さいころの目 ---- */
  TT({ id: 'nzukei_rittai_tenkai_men', level: 2, name: '立方体の展開図（向かい合う面・さいころの目）', kw: '中学入試 立体 展開図 立方体 向かい合う面 さいころ 7', instr: I, sp: 22,
    gen(r) {
      const v = r.pick(['opp', 'dice']), nets = netList();
      chkOk(nets.length >= 11, 'tenkai 展開図の数');
      if (v === 'opp') {
        const { net, lab, X, Y } = tryUntil(() => {
          const net = r.pick(nets), lab = r.shuffle(IU), [X, Y] = r.sample([0, 1, 2, 3, 4, 5], 2);
          return { net, lab, X, Y };
        }, (o) => opp(o.net, o.X) !== o.Y && oppRule(o.net, o.X, opp(o.net, o.X)) && oppRule(o.net, o.Y, opp(o.net, o.Y)));
        const why = (i) => {
          const j = opp(net, i), ru = oppRule(net, i, j);
          return ru.t === 'line' ? `面${lab[i]}と面${lab[j]}は，面${lab[ru.m[0]]}を 1 つはさんで一直線にならんでいるので向かい合う。`
            : `面${lab[i]}と面${lab[j]}は，面${lab[ru.m[0]]}・面${lab[ru.m[1]]}をはさんだ Z の字の形の両はしにあるので向かい合う。`;
        };
        return { q: `右の図は立方体の展開図です。これを組み立てたとき，面${lab[X]}と向かい合う面，面${lab[Y]}と向かい合う面は，それぞれどれですか。`,
          a: `面${lab[X]}：面${lab[opp(net, X)]}，面${lab[Y]}：面${lab[opp(net, Y)]}`,
          e: ['【考え方】展開図で，1 つの面をはさんで一直線にならぶ 2 つの面や，Z の字の形の両はしの 2 つの面は，組み立てると向かい合う。', why(X), why(Y)].join('\n'),
          fig: netFig(net, lab) };
      }
      const { net, shown } = tryUntil(() => {
        const net = r.pick(nets), seen = new Set(), shown = [];
        r.shuffle([0, 1, 2, 3, 4, 5]).forEach((i) => { if (!seen.has(i)) { seen.add(i); seen.add(opp(net, i)); shown.push(i); } });
        return { net, shown };
      }, (o) => o.shown.every((i) => oppRule(o.net, i, opp(o.net, i))));
      const val = [], pairs = r.shuffle([[1, 6], [2, 5], [3, 4]]);
      shown.forEach((i, k) => { const p = r.chance(0.5) ? pairs[k] : [pairs[k][1], pairs[k][0]]; val[i] = p[0]; val[opp(net, i)] = p[1]; });
      chkSame(val.slice().sort(), [1, 2, 3, 4, 5, 6], 'dice');
      const blanks = [0, 1, 2, 3, 4, 5].filter((i) => !shown.includes(i)).sort((p, q) => net.cells[p][1] !== net.cells[q][1] ? net.cells[q][1] - net.cells[p][1] : net.cells[p][0] - net.cells[q][0]);
      const lab = [];
      shown.forEach((i) => { lab[i] = String(val[i]); });
      blanks.forEach((i, k) => { lab[i] = IU[k]; });
      const L = ['【考え方】向かい合う面の目の和が 7。展開図で，1 つの面をはさんで一直線にならぶ 2 つの面や，Z の字の形の両はしの 2 つの面が向かい合う。'];
      blanks.forEach((i) => {
        const j = opp(net, i), ru = oppRule(net, i, j);
        const how = ru.t === 'line' ? `${lab[ru.m[0]]}の面を 1 つはさんで一直線にならぶ` : `Z の字の形の両はしにある`;
        L.push(`${lab[i]}は，${val[j]} の面と${how}ので向かい合う。$7-${val[j]}=${val[i]}$`);
      });
      return { q: `右の図は，さいころの展開図です。さいころは，向かい合う面の目の数の和が 7 になっています。ア，イ，ウの面の目の数を答えなさい。`,
        a: blanks.map((i) => `${lab[i]}：$${val[i]}$`).join('，'), e: L.join('\n'), fig: netFig(net, lab) };
    } });
})();
