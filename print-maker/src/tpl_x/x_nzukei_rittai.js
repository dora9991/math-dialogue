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
  /* 直方体の頂点の名前は，決まった向き（立体の外側。D だけは底面の内側）に置く */
  const VPOS = { A: 225, B: 315, C: 0, D: 40, E: 180, F: 320, G: 45, H: 110 };
  const vNames = (V, names, edges, k) => { const Q = sc2(k); return names.map((n) => DK.pt(Q(V[n]), n, VPOS[n], { pd: 13 })); };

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
  /* 多角形の重心（長さの文字を外側へ出す向きを決める） */
  const pCen = (P) => { let A = 0, cx = 0, cy = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; A += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; } return [cx / (3 * A), cy / (3 * A)]; };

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
      const ow = v === 'tall' ? z.p : s, od = v === 'tall' ? z.q : s, oh = v === 'tall' ? z.c : s, gap = W * 0.5 + 0.5 * D + 12;
      const kk = 20 / (W + gap + ow + 0.5 * Math.max(D, od)), Q = sc2(kk), Sb = { add: [[0, 0, 0, W, D, Hc]] }, x0 = W + gap;
      const wf = (pts) => DK.poly(pts.map(Q), [], 'soft', { w: 0.6 });
      const objs = [wf([[0, 0, 0], [W, 0, 0], [W, 0, h], [0, 0, h]]), wf([[W, 0, 0], [W, D, 0], [W, D, h], [W, 0, h]]), wf([[0, 0, h], [W, 0, h], [W, D, h], [0, D, h]])];
      objs.push(...boxLines([0, 0, 0, W, D, Hc], Sb, { k: kk }));
      const ob = [x0, 0, 0, x0 + ow, od, oh];
      objs.push(...boxLines(ob, { add: [ob] }, { k: kk }));
      const cc = Q([W / 2, D / 2, Hc / 2]), co = Q([x0 + ow / 2, od / 2, oh / 2]);
      const xh = W * 0.5, OF = 1.3;
      objs.push(DK.dimAway(Q([0, 0, 0]), Q([W, 0, 0]), `${W} cm`, cc, OF), DK.dimAway(Q([W, 0, 0]), Q([W, D, 0]), `${D} cm`, cc, OF),
        DK.dimAway(Q([0, 0, 0]), Q([0, 0, h]), `${h} cm`, cc, OF), DK.dimAway(Q([W, D, 0]), Q([W, D, Hc]), `${Hc} cm`, cc, OF));
      /* おもり：横は手前の上の辺，奥行きは右の下の辺，高さは右うしろのたての辺 */
      if (v === 'tall') objs.push(DK.dimAway(Q([x0, 0, oh]), Q([x0 + ow, 0, oh]), `${ow} cm`, co, OF), DK.dimAway(Q([x0 + ow, 0, 0]), Q([x0 + ow, od, 0]), `${od} cm`, co, OF), DK.dimAway(Q([x0 + ow, od, 0]), Q([x0 + ow, od, oh]), `${oh} cm`, co, OF));
      else objs.push(DK.dimAway(Q([x0, 0, 0]), Q([x0 + ow, 0, 0]), `${s} cm`, co, OF));
      return { q, a, e: L.join('\n'), fig: fit(objs, 200, 1) };
    } });

  /* ---- 回転体の体積 ---- */
  /* 回転の軸 ℓ（名前は下のはしに置く。上には長さの文字が来ることがあるので） */
  const axisObjs = (ytop, k) => [DK.seg([0, -1.6], [0, ytop * k + 2], { dash: true, w: 1 }), DK.txt([-1.3, ytop * k + 1.6], 'ℓ', { sz: 14 })];
  /* 図形の辺の長さ：たての辺（下から上へ）は右側へ，ほかは図形の外側へふくらませる */
  const polyDim = (a, b, s, cen) => (Math.abs(a[0] - b[0]) < 1e-9 && b[1] > a[1] ? DK.dim(a, b, s, 1.3) : DK.dimAway(a, b, s, cen, 1.3));
  TT({ id: 'nzukei_rittai_kaiten', level: 2, name: '回転体の体積（階段形・すき間のある長方形・円すいとの組み合わせ）', kw: '中学入試 立体 回転体 1 回転 体積 円柱 円すい くりぬく', instr: I_PI, sp: 28,
    gen(r) {
      const v = r.pick(['kaidan', 'donut', 'conecyl', 'hollow']);
      let poly, dims, K, L, Ht, Wd;
      if (v === 'kaidan') {
        const [R1, R2] = tryUntil(() => [r.int(4, 9), r.int(2, 7)], (p) => p[1] < p[0] && p[0] - p[1] >= 2 && p[0] <= 2.5 * p[1]);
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
      const kk = 12 / Math.max(Ht, Wd), Qs = (p) => [p[0] * kk, p[1] * kk], cen = Qs(pCen(poly));
      const objs = [DK.poly(poly.map(Qs), [], 'soft', { w: 1.8 })].concat(axisObjs(Ht, kk));
      dims.forEach((d) => {
        if (d[0] === 'o') objs.push(DK.dim(Qs([0, 0]), Qs([d[1], 0]), `${d[2]} cm`, 1.3));
        else if (d[0] === 'L') objs.push(DK.dim(Qs([0, Ht]), Qs([0, 0]), `${d[1]} cm`, 1.3));
        else objs.push(polyDim(Qs(poly[d[0]]), Qs(poly[d[1]]), `${d[2]} cm`, cen));
      });
      return { q: `右の図の図形を，直線 ℓ を軸として 1 回転させてできる立体の体積を求めなさい。`, a: `$${num(val)}$ cm³`, e: L.join('\n'), fig: fit(objs, 140, 1) };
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
        const how = ru.t === 'line' ? `${lab[ru.m[0]]} の面を 1 つはさんで一直線にならぶ` : `${lab[ru.m[0]]}・${lab[ru.m[1]]} の面をはさんだ Z の字の形の両はしにある`;
        L.push(`${lab[i]} と ${val[j]} の面は，${how}ので向かい合う。${lab[i]}：$7-${val[j]}=${val[i]}$`);
      });
      return { q: `右の図は，さいころの展開図です。さいころは，向かい合う面の目の数の和が 7 になっています。ア，イ，ウの面の目の数を答えなさい。`,
        a: blanks.map((i) => `${lab[i]}：$${val[i]}$`).join('，'), e: L.join('\n'), fig: netFig(net, lab) };
    } });

  /* ================= 応用（level 3） ================= */

  /* ---- 円すいの見取図（頂点 O，底面の中心 C） ---- */
  const coneObjs = (r0, L0, rad) => {
    const h0 = Math.sqrt(L0 * L0 - r0 * r0), k = 14 / Math.max(2 * r0, h0), R = r0 * k, h = h0 * k, ee = 0.3;
    const O = [0, h], C = [0, 0], A = [R, 0], B = [-R, 0];
    const ell = (a0, a1) => { const pts = []; for (let i = 0; i <= 40; i++) { const t = ((a0 + ((a1 - a0) * i) / 40) * Math.PI) / 180; pts.push([R * Math.cos(t), ee * R * Math.sin(t)]); } return pts; };
    const objs = [DK.poly(ell(180, 360), [], 'none', { open: true }), DK.poly(ell(0, 180), [], 'none', { open: true, dash: true, w: 1.1 }), DK.seg(O, A), DK.seg(O, B), DK.pt(O, 'O', 'n')];
    if (rad) objs.push(DK.seg(C, A, { dash: true, w: 1.1 }), DK.dim(C, A, `${r0} cm`, ee * R + 1.1));
    objs.push(DK.dimAway(O, A, `${L0} cm`, C, 1.4));
    return objs;
  };
  TT({ id: 'nzukei_rittai_ensui', level: 3, name: '円すいの展開図（中心角・表面積・転がす）', kw: '中学入試 立体 円すい 展開図 おうぎ形 中心角 側面積 母線 表面積 転がす', instr: I_PI, sp: 30,
    gen(r) {
      const v = r.pick(['angle', 'area', 'roll']);
      if (v === 'angle') {
        const { rr, L } = tryUntil(() => ({ rr: r.int(1, 12), L: r.int(4, 20) }), (o) => o.rr < o.L && (360 * o.rr) % o.L === 0 && (360 * o.rr) / o.L >= 60 && (360 * o.rr) / o.L <= 300 && o.L / o.rr <= 5);
        const ang = (360 * rr) / L, fr = F(rr, L);
        chkEq(F(L * 2).mul(ang).div(360), rr * 2, 'ensui 弧の長さ');
        return { q: `右の図のような，母線の長さが ${L} cm，底面の半径が ${rr} cm の円すいがあります。この円すいの展開図をかくと，側面はおうぎ形になります。このおうぎ形の中心角を求めなさい。`,
          a: `$${ang}°$`,
          e: ['【考え方】側面のおうぎ形の弧の長さは，底面の円周と等しい。', `底面の円周は $${rr}\\times 2\\times 3.14$（cm），おうぎ形を切りとる前の円（半径 ${L} cm）の円周は $${L}\\times 2\\times 3.14$（cm）`,
            `弧の長さは，半径 ${L} cm の円の円周の $\\frac{${rr}}{${L}}${fr.d !== L ? `=${tx(fr)}` : ''}$ だから，中心角も 360° の $${tx(fr)}$`, `$360\\times ${tx(fr)}=${ang}$（度）`].join('\n'),
          fig: fit(coneObjs(rr, L, true), 135, 0.6) };
      }
      const { rr, L, n } = v === 'area' ? tryUntil(() => ({ rr: r.int(2, 10), L: r.int(5, 20) }), (o) => o.rr < o.L && o.L / o.rr <= 5 && o.L / o.rr >= 1.3)
        : tryUntil(() => { const n = r.int(2, 5), rr = r.int(2, 6); return { n, rr, L: n * rr }; }, (o) => o.L <= 20);
      const K = rr * rr + L * rr, val = pv(K);
      chkEq(F(L * L).mul(F(rr, L)), L * rr, 'ensui 側面積');
      const L2 = [`底面積：$${rr}\\times ${rr}\\times 3.14$，側面積：$${L}\\times ${rr}\\times 3.14$`, `表面積：$(${rr}\\times ${rr}+${L}\\times ${rr})\\times 3.14=${K}\\times 3.14$`, `$=${num(val)}$（cm²）`, pn(K, 'cm²')];
      if (v === 'area') {
        return { q: `右の図のような，母線の長さが ${L} cm，底面の半径が ${rr} cm の円すいの表面積を求めなさい。`, a: `$${num(val)}$ cm²`,
          e: ['【考え方】側面のおうぎ形は，半径 ${L} cm の円の $\\frac{\\text{底面の半径}}{\\text{母線}}$ にあたるので，側面積 ＝ 母線 × 底面の半径 × 3.14 で求められる。'.replace('${L}', String(L))].concat(L2).join('\n'),
          fig: fit(coneObjs(rr, L, true), 135, 0.6) };
      }
      return { q: `右の図の円すいは，母線の長さが ${L} cm です。この円すいを，平らな床の上で，頂点 O を中心としてすべらないように転がしたところ，ちょうど ${n} 回転してもとの位置にもどりました。この円すいの表面積を求めなさい。`,
        a: `$${num(val)}$ cm²`,
        e: ['【考え方】円すいが 1 周する間に，底面の円周が，O を中心とする半径 ${L} cm の円の周の上を ${n} 回分転がる。'.replace('${L}', String(L)).replace('${n}', String(n)),
          `$${L}\\times 2\\times 3.14$ が，底面の円周 ${n} 回分にあたるから，底面の半径は $${L}\\div ${n}=${rr}$（cm）`,
          '側面積 ＝ 母線 × 底面の半径 × 3.14 だから'].concat(L2).join('\n'),
        fig: fit(coneObjs(rr, L, false), 135, 0.6) };
    } });

  /* ---- 回転体の表面積 ---- */
  TT({ id: 'nzukei_rittai_kaiten_hyomen', level: 3, name: '回転体の表面積（階段形・直角三角形・組み合わせ）', kw: '中学入試 立体 回転体 1 回転 表面積 円柱 円すい 側面積 上下から見る', instr: I_PI, sp: 30,
    gen(r) {
      const v = r.pick(['kaidan', 'cone', 'pencil', 'donut']);
      const TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 6, 10], [4, 3, 5], [12, 9, 15], [12, 5, 13], [8, 15, 17]];
      let poly, dims, K, L, Ht, Wd;
      if (v === 'kaidan') {
        const n = r.pick([2, 3]);
        const Rs = tryUntil(() => r.sample([2, 3, 4, 5, 6, 7, 8, 9], n).sort((p, q) => q - p), (a) => a.every((x, i) => i === 0 || a[i - 1] - x >= 2));
        const hs = Rs.map(() => r.int(2, 5));
        poly = [[0, 0], [Rs[0], 0]]; let y = 0;
        Rs.forEach((R, i) => { y += hs[i]; poly.push([R, y]); poly.push(i + 1 < n ? [Rs[i + 1], y] : [0, y]); });
        Ht = y; Wd = Rs[0];
        dims = [[0, 1, Rs[0]]];
        Rs.forEach((R, i) => { dims.push([1 + 2 * i, 2 + 2 * i, hs[i]]); });
        Rs.slice(1).forEach((R, i) => dims.push(['top', 4 + 2 * i, R]));
        const top = 2 * Rs[0] * Rs[0], sides = sum(Rs.map((R, i) => 2 * R * hs[i]));
        K = top + sides;
        L = ['【考え方】上から見える面（段の上の面）を合わせると，いちばん下の円と同じ半径 ' + Rs[0] + ' cm の円になる。側面は，円柱の側面（直径 × 3.14 × 高さ）の和。3.14 は最後にまとめてかける。',
          `上下の面：$${Rs[0]}\\times ${Rs[0]}\\times 2=${top}$`,
          `側面：$${Rs.map((R, i) => `${2 * R}\\times ${hs[i]}`).join('+')}=${sides}$`, `表面積：$(${top}+${sides})\\times 3.14=${K}\\times 3.14$`];
      } else if (v === 'cone' || v === 'pencil') {
        const [rr, k, Ls] = r.pick(TRI), h1 = v === 'pencil' ? r.int(2, 8) : 0;
        Ht = h1 + k; Wd = rr;
        poly = v === 'cone' ? [[0, 0], [rr, 0], [0, k]] : [[0, 0], [rr, 0], [rr, h1], [0, Ht]];
        dims = v === 'cone' ? [[0, 1, rr], [1, 2, Ls], ['L', k, 0]] : [[0, 1, rr], [1, 2, h1], [2, 3, Ls]];
        K = rr * rr + 2 * rr * h1 + Ls * rr;
        L = v === 'cone' ? ['【考え方】できる立体は円すい。底面は半径 ' + rr + ' cm の円，側面積は 母線 × 底面の半径 × 3.14。', `$${rr}\\times ${rr}\\times 3.14+${Ls}\\times ${rr}\\times 3.14$`, `$=(${rr * rr}+${Ls * rr})\\times 3.14=${K}\\times 3.14$`]
          : ['【考え方】できる立体は，円柱の上に円すいをのせた形。表面は 底面の円 ＋ 円柱の側面 ＋ 円すいの側面（母線 × 底面の半径 × 3.14）。',
            `底面：$${rr}\\times ${rr}=${rr * rr}$，円柱の側面：$${2 * rr}\\times ${h1}=${2 * rr * h1}$，円すいの側面：$${Ls}\\times ${rr}=${Ls * rr}$（どれも × 3.14 は後で）`,
            `$(${rr * rr}+${2 * rr * h1}+${Ls * rr})\\times 3.14=${K}\\times 3.14$`];
      } else {
        const g = r.int(1, 4), w = r.int(2, 5), h = r.int(2, 7), R = g + w;
        Ht = h; Wd = R; poly = [[g, 0], [R, 0], [R, h], [g, h]];
        dims = [['o', g, g], [0, 1, w], [1, 2, h]];
        const ring = 2 * (R * R - g * g), out = 2 * R * h, inn = 2 * g * h;
        K = ring + out + inn;
        L = ['【考え方】できる立体は，円柱からまん中の円柱をくりぬいた形。表面は 上下のドーナツ形の面 ＋ 外側の側面 ＋ 内側の側面。', `大きい円の半径は $${g}+${w}=${R}$（cm）`,
          `上下の面：$(${R}\\times ${R}-${g}\\times ${g})\\times 2=${ring}$，外側：$${2 * R}\\times ${h}=${out}$，内側：$${2 * g}\\times ${h}=${inn}$（どれも × 3.14 は後で）`,
          `$(${ring}+${out}+${inn})\\times 3.14=${K}\\times 3.14$`];
      }
      /* 検算：辺を 1 本ずつ回してできる面の面積（π ×（両はしの半径の和）× 辺の長さ）をたす */
      let Sn = 0;
      poly.forEach((P, i) => { const Q = poly[(i + 1) % poly.length]; if (P[0] === 0 && Q[0] === 0) return; Sn += (P[0] + Q[0]) * G2.dist(P, Q); });
      chkOk(Math.abs(Sn - K) < 1e-6 * K, 'kaiten_hyomen ' + Sn + ' ' + K);
      const val = pv(K);
      L.push(`$=${num(val)}$（cm²）`, pn(K, 'cm²'));
      const kk = 12 / Math.max(Ht, Wd), Qs = (p) => [p[0] * kk, p[1] * kk], cen = Qs(pCen(poly));
      const objs = [DK.poly(poly.map(Qs), [], 'soft', { w: 1.8 })].concat(axisObjs(Ht, kk));
      dims.forEach((d) => {
        if (d[0] === 'o') objs.push(DK.dim(Qs([0, 0]), Qs([d[1], 0]), `${d[2]} cm`, 1.3));
        else if (d[0] === 'L') objs.push(DK.dim(Qs([0, d[1]]), Qs([0, 0]), `${d[1]} cm`, 1.3));
        else if (d[0] === 'top') objs.push(d[1] < poly.length - 2 ? DK.dim(Qs(poly[d[1]]), Qs([0, poly[d[1]][1]]), `${d[2]} cm`, -1.1) : DK.dimAway(Qs(poly[d[1]]), Qs([0, poly[d[1]][1]]), `${d[2]} cm`, cen, 1.2));
        else objs.push(polyDim(Qs(poly[d[0]]), Qs(poly[d[1]]), `${d[2]} cm`, cen));
      });
      return { q: '右の図の図形を，直線 ℓ を軸として 1 回転させてできる立体の表面積を求めなさい。', a: `$${num(val)}$ cm²`, e: L.join('\n'), fig: fit(objs, 150, 1) };
    } });

  /* ---- 水そうに棒を入れる・引き上げる（正面から見た図） ---- */
  TT({ id: 'nzukei_rittai_bou', level: 3, name: '水そうに棒を入れる・引き上げる', kw: '中学入試 立体 水そう 棒 水の深さ 引き上げる 底面積 体積', instr: I, sp: 30,
    gen(r) {
      const v = r.pick(['lift', 'liftinv', 'reverse']);
      const z = tryUntil(() => {
        const W = r.pick([15, 20, 24, 25, 30]), D = r.pick([10, 12, 15, 20]), s = r.pick([3, 4, 5, 6, 8]), Hc = r.int(18, 30);
        return { W, D, s, Hc, d: r.int(8, Hc - 4), t: r.int(2, 8), h: r.int(6, Hc - 6) };
      }, (o) => {
        const S = o.W * o.D, Y = S - o.s * o.s;
        if (o.s * o.s * 5 > S || o.s > o.W / 3) return false;
        if (v === 'reverse') { const d = F(o.h * S, Y); return ok1(d) && d.v <= o.Hc - 2 && d.v - o.h >= 0.5; }
        const x = F(o.s * o.s * o.t, Y);
        return ok1(x) && x.v >= 0.2 && o.d - x.v > o.t + 1;
      });
      const { W, D, s, Hc, t } = z, S = W * D, Y = S - s * s;
      let q, a, L, dShow;
      if (v === 'reverse') {
        const d = F(z.h * S, Y); dShow = d;
        q = `右の図は，横 ${W} cm，奥行き ${D} cm，高さ ${Hc} cm の直方体の形をした水そうを正面から見た図です。深さ ${z.h} cm まで水が入っていたこの水そうに，底面が正方形の四角柱の棒をまっすぐ立てて底まで入れたところ，水の深さは ${num(d)} cm になりました（棒は水面から出ています）。この棒の底面積を求めなさい。`;
        a = `$${s * s}$ cm²`;
        L = ['【考え方】水の量は変わらない。棒を入れたあとは，水そうの底面から棒の底面をのぞいた部分に水がある。', `水の体積：$${W}\\times ${D}\\times ${z.h}=${z.h * S}$（cm³）`,
          `棒を入れたあと，水の入っている部分の底面積は $${z.h * S}\\div ${num(d)}=${Y}$（cm²）`, `棒の底面積：$${W}\\times ${D}-${Y}=${s * s}$（cm²）`];
        chkEq(d.mul(Y), z.h * S, 'bou reverse');
      } else {
        const d = z.d, x = F(s * s * t, Y); dShow = F(d);
        const lead = `右の図は，横 ${W} cm，奥行き ${D} cm，高さ ${Hc} cm の直方体の形をした水そうを正面から見た図です。水そうには，底面が 1 辺 ${s} cm の正方形の四角柱の棒がまっすぐ立てて底まで入っていて，水の深さは ${d} cm です（棒は水面から出ています）。`;
        /* 検算：引き上げたあとの水の体積が変わらないこと */
        const nd = F(d).sub(x);
        chkEq(nd.mul(S).sub(nd.sub(t).mul(s * s)), d * Y, 'bou lift');
        if (v === 'lift') {
          q = `${lead}この棒をまっすぐ ${t} cm 引き上げると，水面は何 cm 下がりますか。`;
          a = `$${num(x)}$ cm`;
          L = ['【考え方】棒を引き上げると，棒の下にできたすき間に水が流れこむので，その分だけ水面が下がる（棒の下はしは水の中にある）。', `すき間の体積：$${s}\\times ${s}\\times ${t}=${s * s * t}$（cm³）`,
            `水面のうち棒をのぞいた部分の面積：$${W}\\times ${D}-${s}\\times ${s}=${Y}$（cm²）`, `下がる高さ：$${s * s * t}\\div ${Y}=${num(x)}$（cm）`];
        } else {
          q = `${lead}この棒をまっすぐ引き上げたところ，棒の下はしは水の中にあり，水面は ${num(x)} cm 下がりました。棒を何 cm 引き上げましたか。`;
          a = `$${t}$ cm`;
          L = ['【考え方】棒を引き上げると，棒の下にできたすき間に水が流れこむので，その分だけ水面が下がる。すき間の体積 ＝ 水面が下がった部分の体積。', `水面のうち棒をのぞいた部分の面積：$${W}\\times ${D}-${s}\\times ${s}=${Y}$（cm²）`,
            `すき間の体積：$${Y}\\times ${num(x)}=${s * s * t}$（cm³）`, `引き上げた長さ：$${s * s * t}\\div (${s}\\times ${s})=${t}$（cm）`];
        }
      }
      /* 図：正面から見た図（水はうすい色，棒は灰色） */
      const k = 14 / Math.max(W, Hc + 6), Qs = (x0, y0) => [x0 * k, y0 * k], bx = W * 0.3, top = Hc + 5;
      const objs = [DK.poly([Qs(0, 0), Qs(W, 0), Qs(W, dShow.v), Qs(0, dShow.v)], [], 'soft', { w: 0.6 }),
        DK.poly([Qs(bx, 0), Qs(bx + s, 0), Qs(bx + s, top), Qs(bx, top)], [], 'gray', { w: 1.3 }),
        DK.poly([Qs(0, Hc), Qs(0, 0), Qs(W, 0), Qs(W, Hc)], [], 'none', { open: true, w: 1.9 }),
        DK.dim(Qs(0, 0), Qs(W, 0), `${W} cm`, 1.3), DK.dim(Qs(W, 0), Qs(W, Hc), `${Hc} cm`, -1.3), DK.dim(Qs(0, dShow.v), Qs(0, 0), `${num(dShow)} cm`, 1.3)];
      if (v !== 'reverse') objs.push(DK.dim(Qs(bx, top), Qs(bx + s, top), `${s} cm`, -1.1));
      return { q, a, e: L.join('\n'), fig: fit(objs, 150, 0.8) };
    } });

  /* ---- 直方体の容器をかたむける（正面から見た図） ---- */
  TT({ id: 'nzukei_rittai_katamuke', level: 3, name: '直方体の容器をかたむける（水面の位置・こぼれた水）', kw: '中学入試 立体 容器 かたむける 水面 台形 三角形 こぼれる 深さ', instr: I, sp: 32,
    gen(r) {
      const v = r.pick(['trap', 'tri', 'kobore']);
      const z = tryUntil(() => ({ a: r.pick([10, 12, 15, 16, 18, 20, 24, 25, 30]), b: r.pick([8, 10, 12, 15]), c: r.pick([10, 12, 15, 16, 18, 20, 24]), h: r.int(2, 22), p: r.int(1, 15) }), (o) => {
        if (o.h >= o.c - 1) return false;
        let lft, ang;
        if (v === 'trap') { if (2 * o.h - o.c < 0.25 * o.c) return false; lft = [0, 2 * o.h - o.c]; }
        else if (v === 'tri') { if (2 * o.h >= o.c - 1) return false; const y = F(2 * o.a * o.h, o.c); if (!ok1(y) || y.v >= 0.8 * o.a || y.v < 0.25 * o.a) return false; lft = [o.a - y.v, 0]; }
        else { if (o.p < 0.25 * o.c || o.p >= 2 * o.h - o.c || o.p >= o.c - 1 || (o.p + o.c) % 2 !== 0 || 2 * o.h - o.c - o.p < 2) return false; lft = [0, o.p]; }
        ang = (Math.atan2(o.c - lft[1], o.a - lft[0]) * 180) / Math.PI;
        return ang >= 18 && ang <= 58 && o.a / o.c <= 2.2 && o.c / o.a <= 1.6;
      });
      const { a, b, c, h, p } = z;
      const A = [0, 0], B = [a, 0], C = [a, c], D = [0, c];
      let Pn, Pp, water, q, ans, L;
      const lead = `横 ${a} cm，奥行き ${b} cm，高さ ${c} cm の直方体の形をした，ふたのない容器に，深さ ${h} cm まで水が入っています。右の図は，この容器を正面から見た四角形 ABCD で，頂点 B を床につけたまま，水面がちょうど C にとどくまでかたむけたようすです。`;
      const S = a * h;
      if (v === 'trap') {
        const x = 2 * h - c; Pp = [0, x]; Pn = 'P'; water = [A, B, C, Pp];
        q = `${lead}このとき，水面は辺 AD と点 P で交わっています。AP の長さを求めなさい。`; ans = `$${x}$ cm`;
        L = ['【考え方】奥行きはどこも同じなので，正面から見た水の部分の面積で考える。かたむけても水の量は変わらない。', `正面から見た水の部分の面積：$${a}\\times ${h}=${S}$（cm²）`,
          `かたむけたあとの水の部分は，AP と BC が平行な台形 ABCP で，面積は ${S} cm²。`, `(AP ＋ BC) × AB ÷ 2 ＝ ${S} だから，AP ＋ BC ＝ $${S}\\times 2\\div ${a}=${2 * h}$（cm）`, `AP ＝ $${2 * h}-${c}=${x}$（cm）`];
        chkEq(F(x + c, 2).mul(a), S, 'katamuke trap');
      } else if (v === 'tri') {
        const y = F(2 * a * h, c); Pp = [a - y.v, 0]; Pn = 'Q'; water = [Pp, B, C];
        q = `${lead}このとき，水面は辺 AB と点 Q で交わっています。BQ の長さを求めなさい。`; ans = `$${num(y)}$ cm`;
        L = ['【考え方】奥行きはどこも同じなので，正面から見た水の部分の面積で考える。かたむけても水の量は変わらない。', `正面から見た水の部分の面積：$${a}\\times ${h}=${S}$（cm²）`,
          `かたむけたあとの水の部分は，直角三角形 QBC で，面積は ${S} cm²。`, `BQ × BC ÷ 2 ＝ ${S} だから，BQ ＝ $${S}\\times 2\\div ${c}=${num(y)}$（cm）`];
        chkEq(y.mul(c).div(2), S, 'katamuke tri');
      } else {
        Pp = [0, p]; Pn = 'P'; water = [A, B, C, Pp];
        const rest = F((p + c) * a, 2), nd = F(p + c, 2), spill = F(S).sub(rest).mul(b);
        const askD = r.chance(0.5);
        q = `${lead}水はこぼれて，水面は辺 AD 上の AP ＝ ${p} cm の点 P を通っています。${askD ? 'このあと容器をもとにもどすと，水の深さは何 cm になりますか。' : 'こぼれた水は何 cm³ ですか。'}`;
        ans = askD ? `$${num(nd)}$ cm` : `$${num(spill)}$ cm³`;
        L = ['【考え方】残った水は，正面から見ると台形 ABCP の形。奥行きはどこも同じなので，正面の面積で考える。', `台形 ABCP の面積：$(${p}+${c})\\times ${a}\\div 2=${num(rest)}$（cm²）`];
        if (askD) L.push(`もとにもどすと，横 ${a} cm の長方形になるから，深さは $${num(rest)}\\div ${a}=${num(nd)}$（cm）`);
        else L.push(`はじめの水の部分の面積は $${a}\\times ${h}=${S}$（cm²）だから，こぼれた部分は $${S}-${num(rest)}=${num(F(S).sub(rest))}$（cm²）`, `こぼれた水：$${num(F(S).sub(rest))}\\times ${b}=${num(spill)}$（cm³）`);
        chkOk(spill.v > 0, 'katamuke spill');
      }
      /* 図：B を中心に回して，P（Q）と C を同じ高さにする */
      const phi = Math.atan2(C[1] - Pp[1], C[0] - Pp[0]), kk = 14 / Math.max(a, c);
      const rot = (P) => { const x = (P[0] - a) * kk, y = P[1] * kk, cs = Math.cos(-phi), sn = Math.sin(-phi); return [x * cs - y * sn, x * sn + y * cs]; };
      const RA = rot(A), RB = rot(B), RC = rot(C), RD = rot(D), RP = rot(Pp), W2 = water.map(rot);
      near(RP[1], RC[1], 'katamuke 水面が水平');
      chkOk(RA[1] < RC[1] - 1e-6 && RB[1] < RC[1], 'katamuke 水が下');
      near(ar(W2) / (kk * kk), ar(water), 'katamuke 面積');
      const cen = G2.mid(RA, RC);
      const objs = [DK.poly(W2, [], 'soft', { w: 0.6 }), DK.poly([RD, RA, RB, RC], [], 'none', { open: true, w: 1.9 }), DK.seg(RP, RC, { w: 1.1 }),
        DK.seg([RB[0] - 0.75 * a * kk, 0], [RB[0] + 0.25 * a * kk, 0], { w: 1.2 }),
        DK.dimAway(RA, RB, `${a} cm`, cen, 1.3), DK.dimAway(RB, RC, `${c} cm`, cen, 1.3)];
      if (v === 'kobore') objs.push(DK.dimTo(RA, RP, `${p} cm`, RB, 1.2));
      objs.push(cPtG(RA, 'A', [RB, RD], []), cPtG(RB, 'B', [RA, RC], []), cPtG(RC, 'C', [RB, RD, RP], []), cPtG(RD, 'D', [RA, RC], []), cPtG(RP, Pn, v === 'tri' ? [RA, RB, RC] : [RA, RD, RC], []));
      return { q, a: ans, e: L.join('\n'), fig: fit(objs, 140, 0.8) };
    } });

  /* ---- くりぬいた立体（穴のあいた直方体の表面積／くりぬいた立方体の個数） ---- */
  TT({ id: 'nzukei_rittai_ana', level: 3, name: '立体のくりぬき（穴のあいた直方体の表面積・くりぬいた立方体の個数）', kw: '中学入試 立体 くりぬく 穴 表面積 体積 立方体 個数 段ごとに数える', instr: I, sp: 32,
    gen(r) {
      const v = r.pick(['hole', 'count', 'count']);
      if (v === 'hole') {
        const z = tryUntil(() => ({ a: r.int(6, 14), b: r.int(4, 12), c: r.int(5, 12), p: r.int(2, 6), q: r.int(2, 6) }), (o) => o.p <= o.a - 5 && o.q <= o.c - 4 && o.a * 0.9 >= o.c * 0.7 && o.p * 4 >= o.a && o.q * 3 >= o.c);
        const { a, b, c, p, q } = z, x0 = (a - p) / 2, z0 = (c - q) / 2;
        const out = 2 * (a * b + b * c + c * a), inn = 2 * (p + q) * b, Sa = out - 2 * p * q + inn, Vv = a * b * c - p * q * b;
        /* 検算：1 cm × 1 cm（半分の目もり）のます目で表面を数え直す */
        const g = 2, inside = (x, y, w) => x >= 0 && x < a * g && y >= 0 && y < b * g && w >= 0 && w < c * g && !(x >= x0 * g && x < (x0 + p) * g && w >= z0 * g && w < (z0 + q) * g);
        let cntF = 0, cntV = 0;
        for (let x = 0; x < a * g; x++) for (let y = 0; y < b * g; y++) for (let w = 0; w < c * g; w++) {
          if (!inside(x, y, w)) continue;
          cntV++;
          [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([dx, dy, dz]) => { if (!inside(x + dx, y + dy, w + dz)) cntF++; });
        }
        chkEq(F(cntF, g * g), Sa, 'ana 表面積'); chkEq(F(cntV, g * g * g), Vv, 'ana 体積');
        const S = { add: [[0, 0, 0, a, b, c]], sub: [[x0, -1, z0, x0 + p, b + 1, z0 + q]] }, kk = 20 / Math.max(a + 0.5 * b, c + 0.36 * b), Q = sc2(kk);
        const objs = boxLines([0, 0, 0, a, b, c], S, { k: kk }).concat(boxLines([x0, 0, z0, x0 + p, b, z0 + q], S, { k: kk, w: 1.4 }));
        const cc = Q([a / 2, b / 2, c / 2]);
        objs.push(DK.dimAway(Q([0, 0, 0]), Q([a, 0, 0]), `${a} cm`, cc, 1.3), DK.dimAway(Q([a, 0, 0]), Q([a, b, 0]), `${b} cm`, cc, 1.3), DK.dimAway(Q([0, 0, 0]), Q([0, 0, c]), `${c} cm`, cc, 1.3));
        /* 穴の大きさは文で示す（図の中は点線が多く，長さの文字がかさなるため） */
        return { q: `右の図は，横 ${a} cm，奥行き ${b} cm，高さ ${c} cm の直方体から，横 ${p} cm，高さ ${q} cm の長方形の穴を，前の面から後ろの面まで，まっすぐにくりぬいた立体です。この立体の体積と表面積を求めなさい。`,
          a: `体積 $${Vv}$ cm³，表面積 $${Sa}$ cm²`,
          e: ['【考え方】表面積は，外側の面（穴の分をのぞく）と，穴の内側の 4 つの面（横 ' + p + ' cm と高さ ' + q + ' cm の長方形の筒）を合わせる。',
            `体積：$${a}\\times ${b}\\times ${c}-${p}\\times ${q}\\times ${b}=${a * b * c}-${p * q * b}=${Vv}$（cm³）`,
            `外側：$(${a}\\times ${b}+${b}\\times ${c}+${c}\\times ${a})\\times 2-${p}\\times ${q}\\times 2=${out - 2 * p * q}$（cm²）`,
            `穴の内側：$(${p}+${q})\\times 2\\times ${b}=${inn}$（cm²）`, `表面積：$${out - 2 * p * q}+${inn}=${Sa}$（cm²）`].join('\n'),
          fig: fit(objs, 130, 1) };
      }
      /* 1 辺 1 cm の立方体を n×n×n 個積んだ立方体を，正面・真上・右から反対側までくりぬく */
      const n = r.pick([4, 5, 5]);
      const PAT = n === 5 ? [[[2, 2]], [[1, 2], [2, 2], [3, 2]], [[2, 1], [2, 2], [2, 3]], [[2, 2], [1, 2], [3, 2], [2, 1], [2, 3]], [[1, 1], [3, 3]], [[1, 3], [3, 1]], [[1, 1], [3, 1], [1, 3], [3, 3]]]
        : [[[1, 1]], [[1, 1], [2, 2]], [[1, 2], [2, 1]], [[1, 1], [2, 1]], [[1, 1], [1, 2]], [[2, 2]]];
      const { hf, ht, hr, rest, lay } = tryUntil(() => ({ hf: r.pick(PAT), ht: r.pick(PAT), hr: r.pick(PAT) }), (o) => {
        const inS = (s, u, w) => s.some((c) => c[0] === u && c[1] === w);
        let rest = 0; const lay = [];
        for (let z = n - 1; z >= 0; z--) { let m = 0; for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (inS(o.hf, x, z) || inS(o.ht, x, y) || inS(o.hr, y, z)) m++; lay.push(m); rest += n * n - m; }
        o.rest = rest; o.lay = lay;
        return new Set(lay).size >= 2 && o.hf.length + o.ht.length + o.hr.length >= 4;
      });
      /* 検算：ちがう数え方（全体 − 3 方向のあなの和 ＋ 重なり）を brute force で */
      let removed = 0;
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let w = 0; w < n; w++) {
        const a1 = hf.some((c) => c[0] === x && c[1] === w), a2 = ht.some((c) => c[0] === x && c[1] === y), a3 = hr.some((c) => c[0] === y && c[1] === w);
        if (a1 || a2 || a3) removed++;
      }
      chkEq(n ** 3 - removed, rest, 'ana count');
      const kk = 12 / (n * 1.5), Q = sc2(kk), S = { add: [[0, 0, 0, n, n, n]] };
      const objs = [];
      const sq = (pts) => objs.push(DK.poly(pts.map(Q), [], 'dark', { w: 0.5 }));
      hf.forEach(([x, w]) => sq([[x, 0, w], [x + 1, 0, w], [x + 1, 0, w + 1], [x, 0, w + 1]]));
      ht.forEach(([x, y]) => sq([[x, y, n], [x + 1, y, n], [x + 1, y + 1, n], [x, y + 1, n]]));
      hr.forEach(([y, w]) => sq([[n, y, w], [n, y + 1, w], [n, y + 1, w + 1], [n, y, w + 1]]));
      const g = (p, q2) => objs.push(DK.seg(Q(p), Q(q2), { w: 0.7 }));
      for (let i = 1; i < n; i++) { g([i, 0, 0], [i, 0, n]); g([i, 0, n], [i, n, n]); g([0, i, n], [n, i, n]); g([n, i, 0], [n, i, n]); g([0, 0, i], [n, 0, i]); g([n, 0, i], [n, n, i]); }
      objs.push(...boxLines([0, 0, 0, n, n, n], S, { k: kk }));
      const L = ['【考え方】1 段ずつ，真上から見た図にくりぬかれる立方体をかいて数える。真上からのあなは，どの段でも同じ場所をくりぬく。'];
      lay.forEach((m, i) => L.push(`上から ${i + 1} 段目：くりぬかれるのは ${m} 個，残りは $${n * n}-${m}=${n * n - m}$`));
      L.push(`合わせて $${lay.map((m) => n * n - m).join('+')}=${rest}$（個）`);
      return { q: `右の図は，1 辺が 1 cm の立方体を ${n ** 3} 個積んでつくった大きな立方体です。黒くぬったところから，反対側の面まで，まっすぐにくりぬきます（正面・真上・右の面にある黒い正方形から，それぞれ後ろ・下・左の面まで）。残った立体は，1 辺が 1 cm の立方体何個でできていますか。`,
        a: `$${rest}$ 個`, e: L.join('\n'), fig: fit(objs, 115, 0.5) };
    } });

  /* ---- 立方体の展開図：重なる点・重なる辺 ---- */
  TT({ id: 'nzukei_rittai_tenkai_ten', level: 3, name: '立方体の展開図（組み立てたときに重なる点・辺）', kw: '中学入試 立体 展開図 立方体 組み立てる 重なる点 重なる辺 頂点', instr: I, sp: 32,
    gen(r) {
      const nets = netList();
      const res = tryUntil(() => {
        const net = r.pick(nets), K = (x, y) => `${x},${y}`;
        const cnt = new Map(), edgeCnt = new Map();
        net.cells.forEach(([x, y]) => {
          [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].forEach(([u, w]) => cnt.set(K(u, w), (cnt.get(K(u, w)) || 0) + 1));
          [[[x, y], [x + 1, y]], [[x + 1, y], [x + 1, y + 1]], [[x, y + 1], [x + 1, y + 1]], [[x, y], [x, y + 1]]].forEach(([p1, p2]) => { const k = K(...p1) + '|' + K(...p2); edgeCnt.set(k, (edgeCnt.get(k) || 0) + 1); });
        });
        const bE = [...edgeCnt.keys()].filter((k) => edgeCnt.get(k) === 1).map((k) => k.split('|'));
        /* 外まわりを時計回りにたどって A, B, C, … と名前をつける（左上の点から） */
        const pts = [...cnt.keys()], st = pts.slice().sort((p, q) => { const [x1, y1] = p.split(',').map(Number), [x2, y2] = q.split(',').map(Number); return y2 - y1 || x1 - x2; })[0];
        const nb = (p) => bE.filter((e) => e.includes(p)).map((e) => (e[0] === p ? e[1] : e[0]));
        chkOk(pts.every((p) => nb(p).length === 2), 'tenkai_ten 外まわり');
        const [sx, sy] = st.split(',').map(Number), order = [st];
        let prev = st, cur = nb(st).find((p) => p === K(sx + 1, sy));
        while (cur !== st) { order.push(cur); const nx = nb(cur).find((p) => p !== prev); prev = cur; cur = nx; }
        chkOk(order.length === 14 && pts.length === 14, 'tenkai_ten 14 点');
        const nm = new Map(order.map((p, i) => [p, String.fromCharCode(65 + i)]));
        const vm = (p) => net.vmap.get(p);
        /* 重なる辺の組（組み立てた立方体で同じ辺になるもの） */
        const pairs = [];
        bE.forEach((e1, i) => bE.forEach((e2, j) => { if (j > i && [vm(e1[0]), vm(e1[1])].sort().join() === [vm(e2[0]), vm(e2[1])].sort().join()) pairs.push([e1, e2]); }));
        chkOk(pairs.length === 7, 'tenkai_ten 7 組');
        /* 「すき間をはさむ辺から順に重なる」で，重なる辺を見つけていく */
        const par = new Map(pts.map((p) => [p, p])), fd = (p) => (par.get(p) === p ? p : fd(par.get(p)));
        const gSteps = new Map(pts.map((p) => [p, []])), gCnt = (g) => sum(pts.filter((p) => fd(p) === g).map((p) => cnt.get(p)));
        const steps = [], done = new Set();
        let prog = true;
        while (prog) {
          prog = false;
          pairs.forEach(([e1, e2], pi) => {
            if (done.has(pi)) return;
            for (const a0 of e1) for (const b0 of e2) {
              if (done.has(pi) || vm(a0) !== vm(b0)) continue;
              const notch = a0 === b0;
              if (notch ? cnt.get(a0) !== 3 : !(fd(a0) === fd(b0) && gCnt(fd(a0)) === 3)) continue;
              const c0 = e1[0] === a0 ? e1[1] : e1[0], d0 = e2[0] === b0 ? e2[1] : e2[0];
              const deps = notch ? [] : gSteps.get(fd(a0)).slice();
              const si = steps.length;
              steps.push({ a0, b0, c0, d0, notch, deps });
              const gc = fd(c0), gd = fd(d0);
              if (gc !== gd) { par.set(gc, gd); gSteps.set(gd, gSteps.get(gd).concat(gSteps.get(gc), [si])); } else gSteps.set(gd, gSteps.get(gd).concat([si]));
              done.add(pi); prog = true;
            }
          });
        }
        chkOk(done.size === 7, 'tenkai_ten すべて見つかる');
        const need = (ids) => { const s = new Set(); const add = (i) => { if (s.has(i)) return; s.add(i); steps[i].deps.forEach(add); }; ids.forEach(add); return [...s].sort((p, q) => p - q); };
        const kind = r.pick(['pt', 'pt', 'edge']);
        if (kind === 'pt') {
          const X = r.pick(pts.filter((p) => pts.some((q) => q !== p && vm(q) === vm(p))));
          const partners = order.filter((q) => q !== X && vm(q) === vm(X));
          return { net, nm, cnt, steps, kind, X, partners, use: need(gSteps.get(fd(X))) };
        }
        const pi = r.int(0, steps.length - 1), st2 = steps[pi];
        return { net, nm, cnt, steps, kind, st2, use: need([pi]) };
      }, (o) => o.use.length >= 1 && o.use.length <= 3 && (o.kind !== 'edge' || o.use.length >= 2));
      const { net, nm, steps, kind, use } = res, N = (p) => nm.get(p);
      const L = ['【考え方】展開図で，すき間（90°）をはさんでとなり合う 2 辺は，組み立てると重なる。重なった点に面が 3 つ集まると，そこから出る 2 辺も重なる。これをくり返す。'];
      use.forEach((i) => {
        const s = steps[i];
        if (s.notch) L.push(`点 ${N(s.a0)} のすき間をはさむ辺 ${N(s.c0)}${N(s.a0)} と辺 ${N(s.d0)}${N(s.b0)} が重なるので，点 ${N(s.c0)} と点 ${N(s.d0)} も重なる。`);
        else L.push(`点 ${N(s.a0)} と点 ${N(s.b0)} が重なったところに面が 3 つ集まるので，辺 ${N(s.a0)}${N(s.c0)} と辺 ${N(s.b0)}${N(s.d0)} が重なり，点 ${N(s.c0)} と点 ${N(s.d0)} も重なる。`);
      });
      let q, a;
      if (kind === 'pt') {
        const ps = res.partners.map((p) => '点 ' + N(p)).join('，');
        q = `右の図は立方体の展開図です。これを組み立てて立方体をつくったとき，点 ${N(res.X)} と重なる点をすべて答えなさい。`;
        a = ps; L.push(`よって，点 ${N(res.X)} と重なるのは ${ps}`);
      } else {
        const s = res.st2;
        q = `右の図は立方体の展開図です。これを組み立てて立方体をつくったとき，辺 ${N(s.a0)}${N(s.c0)} と重なる辺を答えなさい。`;
        a = `辺 ${N(s.b0)}${N(s.d0)}`; L.push(`よって，辺 ${N(s.a0)}${N(s.c0)} と重なるのは 辺 ${N(s.b0)}${N(s.d0)}`);
      }
      /* 図：ます目と点の名前 */
      const P = (k) => k.split(',').map(Number), segs = [], objs = [];
      net.cells.forEach(([x, y]) => { objs.push(DK.poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], [], 'white', { w: 1.6 })); segs.push([[x, y], [x + 1, y]], [[x + 1, y], [x + 1, y + 1]], [[x, y + 1], [x + 1, y + 1]], [[x, y], [x, y + 1]]); });
      /* 点の名前は，その点に集まるますの反対側（展開図の外側）に置く */
      [...nm.keys()].forEach((k) => {
        const p = P(k), cs = net.cells.filter(([x, y]) => p[0] >= x && p[0] <= x + 1 && p[1] >= y && p[1] <= y + 1);
        const dx = -sum(cs.map(([x]) => x + 0.5 - p[0])), dy = -sum(cs.map(([, y]) => y + 0.5 - p[1]));
        objs.push(DK.pt(p, nm.get(k), Math.round((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360, { pd: cs.length === 3 ? 15.5 : cs.length === 1 ? 13 : 11 }));
      });
      return { q, a, e: L.join('\n'), fig: fit(objs, 135, 0.6) };
    } });

  /* ---- 立方体の切断（切り口の形・切り落とした三角すいの体積） ---- */
  const CS = 6, CV = boxV([0, 0, 0, CS, CS, CS]);
  let CUTS = null;
  const cutPoly = (p, q, rr) => {
    const sb = (u, w) => [u[0] - w[0], u[1] - w[1], u[2] - w[2]], cr = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], dt = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
    const nrm = cr(sb(q, p), sb(rr, p));
    if (dt(nrm, nrm) < 1e-9) return null;
    const f = (u) => dt(nrm, sb(u, p)), out = [];
    const addP = (u) => { if (!out.some((w) => Math.hypot(...sb(u, w)) < 1e-7)) out.push(u); };
    BOXE.forEach((e) => {
      const u = CV[e[0]], w = CV[e[1]], fu = f(u), fw = f(w);
      if (Math.abs(fu) < 1e-9) addP(u);
      if (Math.abs(fw) < 1e-9) addP(w);
      if (fu * fw < -1e-12) addP(u.map((x, i) => x + ((w[i] - x) * fu) / (fu - fw)));
    });
    if (out.length < 3) return null;
    const c = [0, 1, 2].map((i) => sum(out.map((u) => u[i])) / out.length), e1 = sb(out[0], c), e2 = cr(nrm, e1);
    out.sort((u, w) => Math.atan2(dt(sb(u, c), e2), dt(sb(u, c), e1)) - Math.atan2(dt(sb(w, c), e2), dt(sb(w, c), e1)));
    return out;
  };
  /* 辺がのっている面（軸 i が 0 か 6 で同じ）と，面の上の 2 方向の長さ（直角をはさむ 2 辺） */
  const sideInfo = (u, w) => {
    for (let i = 0; i < 3; i++) if (Math.abs(u[i] - w[i]) < 1e-9 && (Math.abs(u[i]) < 1e-9 || Math.abs(u[i] - CS) < 1e-9)) {
      const legs = [0, 1, 2].filter((j) => j !== i).map((j) => Math.round(Math.abs(u[j] - w[j]) * 1000) / 1000).sort((p, q) => p - q);
      return { ax: i, val: u[i], legs };
    }
    return null;
  };
  const cutList = () => {
    if (CUTS) return CUTS;
    const pool = [];
    BOXN.split('').forEach((n) => pool.push({ n, p: CV[n] }));
    BOXE.forEach((e) => pool.push({ e, p: [0, 1, 2].map((i) => (CV[e[0]][i] + CV[e[1]][i]) / 2) }));
    CUTS = {};
    const onFace = (ps) => [0, 1, 2].some((i) => [0, CS].some((v) => ps.every((p) => Math.abs(p[i] - v) < 1e-9)));
    for (let i = 0; i < pool.length; i++) for (let j = i + 1; j < pool.length; j++) for (let k = j + 1; k < pool.length; k++) {
      const T3 = [pool[i], pool[j], pool[k]];
      if (onFace(T3.map((t) => t.p))) continue;
      const poly = cutPoly(T3[0].p, T3[1].p, T3[2].p);
      if (!poly || poly.length < 3) continue;
      const sides = poly.map((u, m) => sideInfo(u, poly[(m + 1) % poly.length]));
      if (sides.some((s) => !s)) continue;
      const len2 = sides.map((s) => s.legs[0] ** 2 + s.legs[1] ** 2), lk = sides.map((s) => s.legs.join(','));
      /* 長さが等しい辺は，直角をはさむ 2 辺も同じ（三平方の定理を使わずに説明できる） */
      let bad = false;
      for (let m = 0; m < len2.length; m++) for (let l = 0; l < len2.length; l++) if (Math.abs(len2[m] - len2[l]) < 1e-6 && lk[m] !== lk[l]) bad = true;
      if (bad) continue;
      const vec = (m) => [0, 1, 2].map((d) => poly[(m + 1) % poly.length][d] - poly[m][d]);
      const par = (m, l) => { const u = vec(m), w = vec(l), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; return Math.hypot(...c) < 1e-6; };
      const n = poly.length, eqAll = new Set(lk).size === 1;
      let cls = null, info = {};
      if (n === 3) cls = eqAll ? '正三角形' : new Set(lk).size === 2 ? '二等辺三角形' : null;
      else if (n === 4) {
        const p1 = par(0, 2), p2 = par(1, 3);
        if (p1 && p2) {
          const dot = (() => { const u = vec(0), w = vec(1); return u[0] * w[0] + u[1] * w[1] + u[2] * w[2]; })();
          if (Math.abs(dot) < 1e-6 && !eqAll) {
            /* 長方形：辺の 1 本が立方体の辺と平行で，となりの辺はその向きに垂直な面の上 */
            const m = sides.findIndex((s) => s.legs[0] === 0);
            if (m >= 0) { const ax = [0, 1, 2].find((d) => Math.abs(vec(m)[d]) > 1e-9), nx = sides[(m + 1) % 4]; if (nx.ax === ax) { cls = '長方形'; info = { m }; } }
          } else if (Math.abs(dot) > 1e-6 && eqAll) cls = 'ひし形';
        } else if (p1 !== p2) {
          const m = p1 ? 0 : 1;
          if (sides[m].ax === sides[m + 2].ax && sides[m].val !== sides[m + 2].val) { cls = '台形'; info = { m, iso: lk[m + 1] === lk[(m + 3) % 4] }; }
        }
      } else if (n === 5) cls = '五角形';
      else if (n === 6 && eqAll) cls = '正六角形';
      if (!cls) continue;
      (CUTS[cls] = CUTS[cls] || []).push({ T3, poly, sides, info });
    }
    return CUTS;
  };
  TT({ id: 'nzukei_rittai_setsudan', level: 3, name: '立方体の切断（切り口の形・切り落とした三角すいの体積）', kw: '中学入試 立体 立方体 切断 切り口 正三角形 正六角形 台形 ひし形 三角すい 体積', instr: I, sp: 32,
    gen(r) {
      const v = r.pick(['shape', 'shape', 'vol']);
      const kk = 2, Q = sc2(kk), S = { add: [[0, 0, 0, CS, CS, CS]] }, cen = Q([3, 3, 3]);
      const vlab = (extra) => vNames(CV, BOXN.split(''), BOXE, kk, extra);
      if (v === 'vol') {
        const s = r.pick([6, 6, 8, 9, 10, 12]);
        const { fp, fq, fr } = tryUntil(() => ({ fp: r.int(2, s - 1), fq: r.int(2, s - 1), fr: r.int(2, s - 1) }), (o) => (o.fp * o.fq * o.fr) % 6 === 0 && new Set([o.fp, o.fq, o.fr]).size >= 2 && Math.min(o.fp, o.fq, o.fr) * 3 >= s);
        const tet = (fp * fq * fr) / 6, big = s ** 3 - tet, askBig = r.chance(0.5);
        const V = boxV([0, 0, 0, s, s, s]), Fv = V.F, P = [s - fp, 0, s], Qp = [s, fq, s], R = [s, 0, s - fr];
        /* 検算：4 点の座標から三角すいの体積（行列式 ÷ 6） */
        const d3 = (u, w, x) => u[0] * (w[1] * x[2] - w[2] * x[1]) - u[1] * (w[0] * x[2] - w[2] * x[0]) + u[2] * (w[0] * x[1] - w[1] * x[0]);
        const sb = (u) => u.map((x, i) => x - Fv[i]);
        near(Math.abs(d3(sb(P), sb(Qp), sb(R))) / 6, tet, 'setsudan vol');
        const k2 = 18 / s, Q2 = sc2(k2), S2 = { add: [[0, 0, 0, s, s, s]] };
        /* 切り口の色は先にぬり，F から P，Q，R への辺（切り落とす三角すいの辺）が色の上に見えるようにする */
        const objs = [DK.poly([P, Qp, R].map(Q2), [], 'soft', { w: 0.4 })].concat(boxLines([0, 0, 0, s, s, s], S2, { k: k2 }), ln3(P, Qp, S2, { k: k2, w: 1.9 }), ln3(Qp, R, S2, { k: k2, w: 1.9 }), ln3(R, P, S2, { k: k2, w: 1.9 }));
        const segs = [[P, Qp], [Qp, R], [R, P]].map(([u, w]) => [Q2(u), Q2(w)]);
        objs.push(...vNames(V, BOXN.split(''), BOXE, k2, segs), cPtG(Q2(P), 'P', [Q2(V.E), Q2(Fv), Q2(Qp), Q2(R)], segs), cPtG(Q2(Qp), 'Q', [Q2(V.G), Q2(Fv), Q2(P), Q2(R)], segs), cPtG(Q2(R), 'R', [Q2(V.B), Q2(Fv), Q2(P), Q2(Qp)], segs));
        objs.push(DK.dimAway(Q2(V.A), Q2(V.B), `${s} cm`, Q2([s / 2, s / 2, s / 2]), 1.3));
        const L = ['【考え方】切り落とした立体は三角すい F-PQR。底面を直角三角形 PFQ とすると，高さは FR になる（FR は面 EFGH に垂直）。',
          `三角すい F-PQR：$${fp}\\times ${fq}\\div 2\\times ${fr}\\div 3=${tet}$（cm³）`];
        if (askBig) L.push(`立方体の体積は $${s}\\times ${s}\\times ${s}=${s ** 3}$（cm³）だから，大きいほうの立体は`, `$${s ** 3}-${tet}=${big}$（cm³）`);
        return { q: `右の図のように，1 辺が ${s} cm の立方体 ABCD-EFGH の辺 FE，FG，FB 上に，FP ＝ ${fp} cm，FQ ＝ ${fq} cm，FR ＝ ${fr} cm となる点 P，Q，R をとり，3 点 P，Q，R を通る平面で立方体を切ります（図の三角形 PQR が切り口です）。2 つに分かれた立体のうち，${askBig ? '大きいほうの立体' : '頂点 F をふくむほうの立体'}の体積を求めなさい。`,
          a: `$${askBig ? big : tet}$ cm³`, e: L.join('\n'), fig: fit(objs, 110, 0.6) };
      }
      const cuts = cutList(), cls = r.pick(Object.keys(cuts)), { T3, poly, sides, info } = r.pick(cuts[cls]);
      /* 点の名前：頂点はそのまま，辺の真ん中の点は P，Q，R */
      let mi = 0;
      const given = T3.map((t) => (t.n ? { nm: t.n, p: t.p } : { nm: 'PQR'[mi++], p: t.p, e: t.e }));
      const same = (u, w) => Math.hypot(u[0] - w[0], u[1] - w[1], u[2] - w[2]) < 1e-7;
      const descr = (u) => {
        const g = given.find((x) => same(x.p, u));
        if (g) return g.nm;
        const vn = BOXN.split('').find((n) => same(CV[n], u));
        if (vn) return '頂点 ' + vn;
        const e = BOXE.find((ed) => { const a0 = CV[ed[0]], b0 = CV[ed[1]], d = [0, 1, 2].filter((i) => a0[i] !== b0[i])[0]; return [0, 1, 2].every((i) => i === d || Math.abs(u[i] - a0[i]) < 1e-9); });
        const dd = G2.dist([0, 0], [0, Math.hypot(u[0] - CV[e[0]][0], u[1] - CV[e[0]][1], u[2] - CV[e[0]][2])])
        return Math.abs(dd - CS / 2) < 1e-9 ? `辺 ${e} の真ん中の点` : `辺 ${e} 上で ${e[0]} から ${num(F(Math.round(dd * 6), 6))} cm の点`;
      };
      const plist = given.map((g) => g.nm).join('，');
      const mids = given.filter((g) => g.e).map((g) => `辺 ${g.e} の真ん中の点を ${g.nm} `).join('，');
      const nmPoly = poly.map(descr), extra = nmPoly.filter((d) => !given.some((g) => g.nm === d));
      const legTx = (s) => (s.legs[0] === 0 ? `長さ ${num(F(Math.round(s.legs[1] * 6), 6))} cm の，立方体の辺と平行な線` : `直角をはさむ 2 辺が ${num(F(Math.round(s.legs[0] * 6), 6))} cm と ${num(F(Math.round(s.legs[1] * 6), 6))} cm の直角三角形の斜辺`);
      const nShape = { 3: '三角形', 4: '四角形', 5: '五角形', 6: '六角形' }[poly.length];
      const L = ['【考え方】同じ面の上にある 2 点は直線で結ぶ。向かい合う 2 つの面にできる切り口の線は平行になる。',
        `切り口は，${plist}${extra.length ? ' と，' + extra.join('，') : ''}を頂点とする${nShape}。`];
      if (cls === '正三角形' || cls === 'ひし形' || cls === '正六角形') L.push(`どの辺も，${legTx(sides[0])}で，長さが等しい。${cls === '正六角形' ? '6 つの角も等しい（どの角も同じ形の折れ目にできる）。' : ''}`);
      if (cls === '二等辺三角形') { const m = sides.findIndex((s, i) => sides.filter((t) => t.legs.join() === s.legs.join()).length === 2); const o2 = sides.find((s) => s.legs.join() !== sides[m].legs.join()); L.push(`2 つの辺は，${legTx(sides[m])}で等しいが，残りの辺は${legTx(o2)}で長さがちがう。`); }
      if (cls === '長方形') L.push(`向かい合う辺は，向かい合う面の上にあるので平行。また，${legTx(sides[info.m])}は，となりの辺がのっている面に垂直なので，角は直角。`);
      if (cls === '台形') L.push(`${nmPoly[info.m]}-${nmPoly[(info.m + 1) % 4]} と ${nmPoly[(info.m + 2) % 4]}-${nmPoly[(info.m + 3) % 4]} は向かい合う面の上にあるので平行。残りの 2 辺は平行ではない${info.iso ? '（この 2 辺は長さが等しく，等脚台形になる）' : ''}。`);
      if (cls === '五角形') L.push('切り口の辺が 5 つの面の上にできるので，五角形になる。');
      L.push(`よって ${cls}`);
      const objs = boxLines([0, 0, 0, CS, CS, CS], S, { k: kk });
      const pseg = poly.map((u, m) => [Q(u), Q(poly[(m + 1) % poly.length])]);
      poly.forEach((u, m) => ln3(u, poly[(m + 1) % poly.length], S, { k: kk, w: 2 }).forEach((o) => objs.push(DK.ans(o))));
      objs.push(...vlab());
      given.filter((g) => g.e).forEach((g) => objs.push(cPtG(Q(g.p), g.nm, [Q(CV[g.e[0]]), Q(CV[g.e[1]])], BOXE.map((e) => [Q(CV[e[0]]), Q(CV[e[1]])])), DK.pt(Q(g.p), '', 'n', { dot: true })));
      chkOk(pseg.length === poly.length && cen, 'setsudan');
      return { q: `右の図の 1 辺が 6 cm の立方体 ABCD-EFGH ${mids ? 'で，' + mids + 'とします。' : 'があります。'}3 点 ${plist} を通る平面でこの立方体を切ったとき，切り口はどんな図形ですか。名前を答えなさい。`,
        a: cls, e: L.join('\n'), fig: fit(objs, 112, 0.6) };
    } });

  /* ================= 難関校レベル（level 4） ================= */

  /* ---- 正面・真上・横から見た図から，立方体の個数の最大・最小 ---- */
  TT({ id: 'nzukei_rittai_views', level: 4, name: '3 方向から見た図と立方体の個数（いちばん多い・少ない）', kw: '中学入試 立体 積み木 正面 真上 横から見た図 投影図 個数 最大 最小', instr: I, sp: 34,
    gen(r) {
      const z = tryUntil(() => ({ f: [r.int(1, 3), r.int(1, 3), r.int(1, 3)], s: [r.int(1, 3), r.int(1, 3), r.int(1, 3)] }), (o) => {
        if (Math.max(...o.f) !== Math.max(...o.s) || Math.max(...o.f) < 2) return false;
        /* すべての積み方を調べる（どこにも 1 個以上） */
        let mn = 99, mx = 0;
        const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        const rec = (c) => {
          if (c === 9) {
            for (let i = 0; i < 3; i++) { if (Math.max(...H[i]) !== o.f[i] || Math.max(H[0][i], H[1][i], H[2][i]) !== o.s[i]) return; }
            const t = sum(H.map(sum)); mn = Math.min(mn, t); mx = Math.max(mx, t); return;
          }
          const x = c % 3, y = (c - x) / 3;
          for (let h = 1; h <= Math.min(o.f[x], o.s[y]); h++) { H[x][y] = h; rec(c + 1); }
        };
        rec(0);
        o.mn = mn; o.mx = mx;
        return mx - mn >= 3;
      });
      const { f, s, mn, mx } = z;
      /* 最も多いとき：それぞれの場所に min(列, 行) */
      const Hx = [0, 1, 2].map((x) => [0, 1, 2].map((y) => Math.min(f[x], s[y])));
      chkEq(sum(Hx.map(sum)), mx, 'views max');
      /* 最も少ないとき：同じ高さの列と行は 1 か所でまとめ，ほかは 1 個 */
      const Hn = [0, 1, 2].map(() => [1, 1, 1]);
      for (let h = 3; h >= 2; h--) {
        const C = [0, 1, 2].filter((x) => f[x] === h), R = [0, 1, 2].filter((y) => s[y] === h), m = Math.min(C.length, R.length);
        for (let i = 0; i < m; i++) Hn[C[i]][R[i]] = h;
        C.slice(m).forEach((x) => { Hn[x][[0, 1, 2].find((y) => s[y] >= h)] = h; });
        R.slice(m).forEach((y) => { Hn[[0, 1, 2].find((x) => f[x] >= h)][y] = h; });
      }
      for (let i = 0; i < 3; i++) { chkEq(Math.max(...Hn[i]), f[i], 'views min col'); chkEq(Math.max(Hn[0][i], Hn[1][i], Hn[2][i]), s[i], 'views min row'); }
      chkEq(sum(Hn.map(sum)), mn, 'views min');
      const tbl = (H) => [2, 1, 0].map((y) => [0, 1, 2].map((x) => H[x][y]).join('，')).join(' ／ ');
      /* 図：正面（左上）・右横（右上）・真上（左下） */
      const objs = [], sq = (x, y) => objs.push(DK.poly([[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]], [], 'white', { w: 1.4 }));
      const by = 4.6, sx = 4.4;
      f.forEach((hh, x) => { for (let k = 0; k < hh; k++) sq(x, by + k); });
      s.forEach((hh, y) => { for (let k = 0; k < hh; k++) sq(sx + y, by + k); });
      for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) sq(x, y);
      objs.push(DK.txt([1.5, by - 0.55], '正面', { sz: 12 }), DK.txt([sx + 1.5, by - 0.55], '右横', { sz: 12 }), DK.txt([1.5, -0.6], '真上', { sz: 12 }));
      return { q: '1 辺が 1 cm の立方体をいくつか積み重ねて立体をつくりました。右の図は，この立体を正面・右横・真上から見た図です（右横から見た図は，左が正面の側，真上から見た図は，下が正面の側です）。この立体に使われている立方体の個数として，考えられるいちばん多い個数といちばん少ない個数を答えなさい。',
        a: `いちばん多い $${mx}$ 個，いちばん少ない $${mn}$ 個`,
        e: ['【考え方】正面の図から左・中・右の列の，右横の図から手前・中・奥の行の，いちばん高い段の数がわかる。真上の図から，9 か所すべてに 1 個以上ある。',
          `列の高さは左から ${f.join('，')}，行の高さは手前から ${s.join('，')}。`,
          `いちばん多いとき：どの場所にも，その列と行の高さの小さいほうの数だけ積む。真上から見た図に個数を書くと（奥の行から）${tbl(Hx)} で，${mx} 個`,
          `いちばん少ないとき：同じ高さの列と行は 1 か所でまとめて高くし，ほかは 1 個ずつにする。たとえば（奥の行から）${tbl(Hn)} で，${mn} 個`].join('\n'),
        fig: fit(objs, 150, 0.5) };
    } });

  /* ---- 直方体を切った立体（三角すい台）の体積 ---- */
  TT({ id: 'nzukei_rittai_setsudan_dai', level: 4, name: '直方体の切断（三角すい台の体積）', kw: '中学入試 立体 切断 三角すい台 相似 のばして三角すい 体積 直方体', instr: I, sp: 34,
    gen(r) {
      const z = tryUntil(() => {
        const [pp, qq] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), a = r.int(4, 12), b = r.int(4, 12), c = r.int(4, 12);
        return { pp, qq, a, b, c };
      }, (o) => {
        const { pp, qq, a, b, c } = o;
        if ((a * pp) % qq || (b * pp) % qq || (c * pp) % (qq - pp)) return false;
        const OA = (c * pp) / (qq - pp), OE = OA + c, big = F(a * b * OE, 6), small = F(((a * pp) / qq) * ((b * pp) / qq) * OA, 6);
        return big.isInt && small.isInt && a / c <= 2 && c / a <= 1.6 && b <= 1.4 * a;
      });
      const { pp, qq, a, b, c } = z, ap = (a * pp) / qq, aq = (b * pp) / qq, OA = (c * pp) / (qq - pp), OE = OA + c;
      const big = (a * b * OE) / 6, small = (ap * aq * OA) / 6, V = big - small, askA = r.chance(0.55);
      chkEq(F(V), F(a * b * c * (qq * qq + pp * qq + pp * pp), 6 * qq * qq), 'dai 公式');
      const Vb = boxV([0, 0, 0, a, b, c]), P = [ap, 0, 0], Qp = [0, aq, 0];
      /* 検算：直方体の中の細かい点が，切る平面の A の側にあるかを数える */
      const nrm = (() => { const u = [Vb.F[0] - P[0], Vb.F[1] - P[1], Vb.F[2] - P[2]], w = [Qp[0] - P[0], Qp[1] - P[1], Qp[2] - P[2]]; return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; })();
      const side = (u) => nrm[0] * (u[0] - P[0]) + nrm[1] * (u[1] - P[1]) + nrm[2] * (u[2] - P[2]);
      near(side(Vb.H), 0, 'dai H が平面上');
      const sA = Math.sign(side(Vb.A)), M = 48;
      let cntA = 0;
      for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) for (let k = 0; k < M; k++) if (Math.sign(side([(a * (i + 0.5)) / M, (b * (j + 0.5)) / M, (c * (k + 0.5)) / M])) === sA) cntA++;
      chkOk(Math.abs((cntA / M ** 3) * a * b * c - V) < 0.02 * a * b * c, 'dai 数値積分');
      const kk = 18 / Math.max(a + 0.5 * b, c + 0.36 * b), Q = sc2(kk), S = { add: [[0, 0, 0, a, b, c]] };
      const cut = [P, Vb.F, Vb.H, Qp];
      const objs = [DK.poly(cut.map(Q), [], 'soft', { w: 0.4 })].concat(boxLines([0, 0, 0, a, b, c], S, { k: kk }));
      cut.forEach((u, m) => objs.push(...ln3(u, cut[(m + 1) % 4], S, { k: kk, w: 1.9 })));
      const segs = cut.map((u, m) => [Q(u), Q(cut[(m + 1) % 4])]);
      objs.push(...vNames(Vb, BOXN.split(''), BOXE, kk, segs), cPtG(Q(P), 'P', [Q(Vb.A), Q(Vb.B), Q(Vb.F), Q(Qp)], segs), cPtG(Q(Qp), 'Q', [Q(Vb.A), Q(Vb.D), Q(Vb.H), Q(P)], segs));
      const cc = Q([a / 2, b / 2, c / 2]);
      objs.push(DK.dimAway(Q(P), Q(Vb.B), `${a - ap} cm`, cc, 1.2), DK.dimAway(Q(Vb.E), Q(Vb.A), `${c} cm`, cc, 1.3));
      const fr = `${pp}：${qq}`;
      const L = ['【考え方】辺 FP，HQ，EA をのばすと 1 点で交わる（その点を O とする）。頂点 A をふくむ立体は，三角すい O-EFH から三角すい O-APQ を取りのぞいた形（三角すい台）。',
        `AP：EF ＝ $${ap}:${a}$ ＝ ${fr}，AQ：EH ＝ $${aq}:${b}$ ＝ ${fr} だから，三角形 APQ は三角形 EFH を縮めた形で，OA：OE ＝ ${fr}。`,
        `AE ＝ ${c} cm が ${qq}−${pp} ＝ ${qq - pp} にあたるので，OA ＝ $${c}\\div ${qq - pp}\\times ${pp}=${OA}$（cm），OE ＝ $${OA}+${c}=${OE}$（cm）`,
        `三角すい O-EFH：$${a}\\times ${b}\\div 2\\times ${OE}\\div 3=${big}$（cm³）`, `三角すい O-APQ：$${ap}\\times ${aq}\\div 2\\times ${OA}\\div 3=${small}$（cm³）`,
        `A をふくむ立体：$${big}-${small}=${V}$（cm³）`];
      if (!askA) L.push(`C をふくむ立体：$${a}\\times ${b}\\times ${c}-${V}=${a * b * c - V}$（cm³）`);
      return { q: `右の図の直方体 ABCD-EFGH で，AB ＝ ${a} cm，BC ＝ ${b} cm，AE ＝ ${c} cm です。辺 AB 上に AP ＝ ${ap} cm の点 P，辺 AD 上に AQ ＝ ${aq} cm の点 Q をとり，4 点 P，F，H，Q を通る平面でこの直方体を切ります（図の四角形 PFHQ が切り口です）。2 つに分かれた立体のうち，頂点 ${askA ? 'A' : 'C'} をふくむほうの体積を求めなさい。`,
        a: `$${askA ? V : a * b * c - V}$ cm³`, e: L.join('\n'), fig: fit(objs, 145, 0.6) };
    } });

  /* ---- 直方体の表面にかけたひも（展開図で直線にする） ---- */
  TT({ id: 'nzukei_rittai_himo', level: 4, name: '直方体の表面にかけたいちばん短いひも', kw: '中学入試 立体 ひも 最短 展開図 直線 相似 比 直方体', instr: I, sp: 32,
    gen(r) {
      const v = r.pick(['two', 'three', 'four']);
      const z = tryUntil(() => ({ a: r.int(3, 12), b: r.int(3, 12), c: r.int(4, 12) }), (o) => {
        const tot = v === 'two' ? o.a + o.b : v === 'three' ? 2 * o.a + o.b : 2 * (o.a + o.b);
        const ps = v === 'two' ? [o.a] : v === 'three' ? [o.a, o.a + o.b] : [o.a, o.a + o.b, 2 * o.a + o.b];
        return ps.every((s) => ok1(F(o.c * s, tot))) && o.a !== o.b && o.a / o.c <= 2.2 && o.c / o.a <= 1.8 && o.b <= 1.6 * o.a;
      });
      const { a, b, c } = z, tot = v === 'two' ? a + b : v === 'three' ? 2 * a + b : 2 * (a + b);
      const ss = v === 'two' ? [a] : v === 'three' ? [a, a + b] : [a, a + b, 2 * a + b], hs = ss.map((s) => F(c * s, tot));
      const V = boxV([0, 0, 0, a, b, c]);
      const mids = [[a, 0], [a, b], [0, b]].slice(0, ss.length).map(([x, y], i) => [x, y, hs[i].v]);
      const end = v === 'two' ? V.G : v === 'three' ? V.H : V.E, path = [V.A].concat(mids, [end]);
      /* 検算：ひもの長さが，とちゅうの点を動かしたどの場合よりも短いこと（座標で長さを計算） */
      const len = (zs) => { let s = 0, prev = V.A; mids.forEach((m, i) => { const p = [m[0], m[1], zs[i]]; s += Math.hypot(p[0] - prev[0], p[1] - prev[1], p[2] - prev[2]); prev = p; }); return s + Math.hypot(end[0] - prev[0], end[1] - prev[1], end[2] - prev[2]); };
      const L0 = len(hs.map((h) => h.v));
      near(L0, Math.hypot(tot, c), 'himo 展開図の対角線');
      for (let i = 0; i < hs.length; i++) for (const d of [-0.05, 0.05]) { const zs = hs.map((h) => h.v); zs[i] += d; chkOk(len(zs) > L0, 'himo 最短'); }
      const kk = 18 / Math.max(a + 0.5 * b, c + 0.36 * b), Q = sc2(kk), S = { add: [[0, 0, 0, a, b, c]] };
      const objs = boxLines([0, 0, 0, a, b, c], S, { k: kk });
      path.forEach((p, i) => { if (i + 1 < path.length) objs.push(...ln3(p, path[i + 1], S, { k: kk, w: 2.4, wh: 1.6 })); });
      const segs = path.slice(1).map((p, i) => [Q(path[i]), Q(p)]), pn2 = ['P', 'Q', 'R'];
      objs.push(...vNames(V, BOXN.split(''), BOXE, kk, segs));
      const edgeOf = ['BF', 'CG', 'DH'];
      mids.forEach((m, i) => objs.push(cPtG(Q(m), pn2[i], [Q(V[edgeOf[i][0]]), Q(V[edgeOf[i][1]]), Q(path[i]), Q(path[i + 2])], segs), DK.pt(Q(m), '', 'n', { dot: true })));
      const cc = Q([a / 2, b / 2, c / 2]);
      objs.push(DK.dimAway(Q(V.A), Q(V.B), `${a} cm`, cc, 1.3), DK.dimAway(Q(V.B), Q(V.C), `${b} cm`, cc, 1.3), DK.dimAway(Q(V.E), Q(V.A), `${c} cm`, cc, 1.3));
      const route = v === 'two' ? '面 ABFE，BCGF の順に通り，辺 BF 上の点 P を通って頂点 G まで' : v === 'three' ? '面 ABFE，BCGF，CDHG の順に通り，辺 BF 上の点 P，辺 CG 上の点 Q を通って頂点 H まで' : '側面（面 ABFE，BCGF，CDHG，DAEH）だけを通り，辺 BF，CG，DH 上の点 P，Q，R を通って，1 周して頂点 E まで';
      const faces = v === 'two' ? '面 ABFE，BCGF' : v === 'three' ? '面 ABFE，BCGF，CDHG' : '面 ABFE，BCGF，CDHG，DAEH';
      const ask = v === 'two' ? [0] : v === 'three' ? [0, 1] : r.pick([[0, 2], [1, 2], [0, 1]]);
      const nmL = (i) => `${edgeOf[i][0]}${pn2[i]}`;
      const L = ['【考え方】ひもがかかる面を展開図にすると，いちばん短いひもは直線になる。',
        `${faces} を横にならべた展開図は，横 $${ss.length === 1 ? `${a}+${b}` : v === 'three' ? `${a}+${b}+${a}` : `(${a}+${b})\\times 2`}=${tot}$（cm），縦 ${c} cm の長方形で，ひもはその対角線になる。`,
        `ひもの高さは，A からの横の長さに比例する（同じ形の直角三角形）。`];
      ask.forEach((i) => L.push(`${nmL(i)} ＝ $${c}\\times ${ss[i]}\\div ${tot}=${num(hs[i])}$（cm）（A から横に ${ss[i]} cm）`));
      return { q: `右の図のように，AB ＝ ${a} cm，BC ＝ ${b} cm，AE ＝ ${c} cm の直方体 ABCD-EFGH の表面に，頂点 A から，${route}，ひもをかけます。この面の上で，ひもの長さがいちばん短くなるようにかけたとき，${ask.map((i) => nmL(i)).join('，')} の長さを${ask.length > 1 ? 'それぞれ' : ''}求めなさい。`,
        a: ask.map((i) => `${nmL(i)} ＝ $${num(hs[i])}$ cm`).join('，'), e: L.join('\n'), fig: fit(objs, 145, 0.6) };
    } });

  /* ---- 段のある容器（ふたつき）の向きを変える ---- */
  TT({ id: 'nzukei_rittai_dan', level: 4, name: '段のある容器の向きを変えたときの水の深さ', kw: '中学入試 立体 容器 段 L 字 逆さ 横に倒す 水の深さ 面積', instr: I, sp: 34,
    gen(r) {
      const v = r.pick(['flip', 'side']);
      const z = tryUntil(() => ({ W: r.int(8, 20), w: r.int(3, 10), h1: r.int(4, 12), h2: r.int(3, 12), d: r.int(2, 20) }), (o) => {
        const { W, w, h1, h2, d } = o, H = h1 + h2;
        if (w > W - 3 || d >= H - 1 || d === h1) return false;
        const A0 = d <= h1 ? W * d : W * h1 + w * (d - h1);
        const lay = v === 'flip' ? [[h2, w], [h1, W]] : [[w, H], [W - w, h1]];
        const nd = A0 <= lay[0][0] * lay[0][1] ? F(A0, lay[0][1]) : F(A0 - lay[0][0] * lay[0][1], lay[1][1]).add(lay[0][0]);
        o.A0 = A0; o.lay = lay; o.nd = nd;
        return ok1(nd) && Math.abs(nd.v - d) >= 1 && nd.v < lay[0][0] + lay[1][0] - 0.5 && W / H <= 1.8 && H / W <= 1.8 && Math.abs(nd.v - lay[0][0]) >= 0.5;
      });
      const { W, w, h1, h2, d, A0, lay, nd } = z, H = h1 + h2;
      /* 検算：向きを変えた図形を水平に切って，水の部分の面積が同じになる高さを二分法で求める */
      const shape = [[0, 0], [W, 0], [W, h1], [w, h1], [w, H], [0, H]];
      near(ar(below(shape, d)), A0, 'dan 水の面積');
      const moved = v === 'flip' ? shape.map(([x, y]) => [x, H - y]) : shape.map(([x, y]) => [y, x]);
      let lo = 0, hi = 30;
      for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ar(below(moved, m)) < A0) lo = m; else hi = m; }
      near(lo, nd.v, 'dan 深さ');
      const L = ['【考え方】容器の向きを変えても水の量は変わらない。奥行きはどこも同じなので，正面から見た水の部分の面積で考える。',
        d <= h1 ? `水の部分の面積：$${W}\\times ${d}=${A0}$（cm²）` : `水の部分の面積：$${W}\\times ${h1}+${w}\\times (${d}-${h1})=${A0}$（cm²）`];
      const how = v === 'flip' ? '逆さにすると，下は横 ' + w + ' cm，高さ ' + h2 + ' cm の部分，その上が横 ' + W + ' cm の部分になる。'
        : '左の面を下にすると，下は横 ' + H + ' cm，高さ ' + w + ' cm の部分，その上が横 ' + h1 + ' cm，高さ ' + (W - w) + ' cm の部分になる。';
      L.push(how);
      const [l0, l1] = lay, X = l0[0] * l0[1];
      if (A0 <= X) L.push(`下の部分には $${l0[1]}\\times ${l0[0]}=${X}$（cm²）まで入るので，水は下の部分だけにある。`, `水の深さ：$${A0}\\div ${l0[1]}=${num(nd)}$（cm）`);
      else {
        const up = F(A0 - X, l1[1]);
        L.push(`下の部分に $${l0[1]}\\times ${l0[0]}=${X}$（cm²）入り，残り $${A0}-${X}=${A0 - X}$（cm²）が上の部分に入る。`, `上の部分の水の高さ：$${A0 - X}\\div ${l1[1]}=${num(up)}$（cm）`, `水の深さ：$${l0[0]}+${num(up)}=${num(nd)}$（cm）`);
      }
      const k = 14 / Math.max(W, H), Qs = (p) => [p[0] * k, p[1] * k], cen = Qs([W / 2, H / 2]);
      const objs = [DK.poly(below(shape, d).map(Qs), [], 'soft', { w: 0.6 }), DK.poly(shape.map(Qs), [], 'none', { w: 1.9 }), DK.seg(Qs([0, d]), Qs([d <= h1 ? W : w, d]), { w: 1.1 }),
        DK.dimAway(Qs(shape[0]), Qs(shape[1]), `${W} cm`, cen, 1.3), DK.dimAway(Qs(shape[1]), Qs(shape[2]), `${h1} cm`, cen, 1.3), DK.dim(Qs(shape[3]), Qs(shape[4]), `${h2} cm`, 1.2),
        DK.dimAway(Qs(shape[4]), Qs(shape[5]), `${w} cm`, cen, 1.2), DK.dim(Qs([0, d]), Qs([0, 0]), `${d} cm`, 1.3)];
      return { q: `右の図は，ふたのついた容器を正面から見た図で，正面から見ると段のある形をしています。容器の奥行きはどこも同じで，深さ ${d} cm まで水が入っています。この容器を${v === 'flip' ? '上下逆さまにして置く' : '左の面を下にして置く'}と，水の深さは何 cm になりますか。ただし，容器の板の厚さは考えません。`,
        a: `$${num(nd)}$ cm`, e: L.join('\n'), fig: fit(objs, 135, 0.8) };
    } });
})();
