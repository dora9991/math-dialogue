/* ================================================================
   x_kiso3_k3enshu.js — 基礎がため 中3：円（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ぜんぶの問題に図がつく（図は実際の角度で描く）。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso3', SUB = 'enshu';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 円 円周角 中心角 ';
  const R = 3;
  const MK = {};
  const Q_X = '$\\angle x$ を求めよ。';

  /* ---- 同じ問題が出ないように，各問の数の組 k で比べて 1 問ずつ作る ---- */
  const uniq = (makers) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k), 800)); });
    return out;
  };
  const near = (x, y) => Math.abs(x - y) < 1e-6;
  const FIT = (objs, px) => Object.assign(exFit(objs, [], 0.8, px || 145), { al: 'c' });
  /* 円周上の点 P（向き pd）から A，B への弦が，中心 O のすぐそばを通らない（O の字や線とかさならない） */
  const awayO = (pd, ...ts) => ts.every((t) => Math.abs(R * Math.cos(((pd - t) * Math.PI) / 360)) > 0.8);
  /* 図の向き：ふつうは上下，ときどき左右や逆さ */
  const rotOf = (r) => r.int(-25, 25) + r.pick([0, 0, 0, 90, 180, 270]);
  const cp = (d) => G2.pr([0, 0], R, d);
  const nd = (d) => Math.round((((d % 360) + 360) % 360));

  /* ---- 円の図 ----
     o.pts: { 名前: 円周上の点の向き(度) }，o.O: 中心 O を描く，o.segs: [[点, 点, mk]]，o.angs: [[頂点, 点, 点, 文字, 半径]]，
     o.Odir: O の名前を置く向き（省略すると，O から出る線のいちばん広いすきま） */
  /* 点 p から線分 ab までの距離 */
  const dseg = (p, a, b) => {
    const ab = G2.sub(b, a), L2 = ab[0] * ab[0] + ab[1] * ab[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L2));
    return G2.dist(p, [a[0] + ab[0] * t, a[1] + ab[1] * t]);
  };
  /* 角の文字を，角の内がわ（二等分線の上）で，線・円・O・ほかの文字からいちばん遠い所に置く。置けなければ null（図を引きなおす） */
  const retry = (f) => tryUntil(f, (x) => !!x, 250);
  const circFig = (o) => {
    const P = {};
    Object.keys(o.pts).forEach((n) => { P[n] = cp(o.pts[n]); });
    if (o.O) P.O = [0, 0];
    /* o.arc: [a0, a1]（円全体ではなく，この弧だけをかく。図が大きくなるので，字の場所は小さくてよい） */
    const objs = [o.arc ? DK.arc([0, 0], R, o.arc[0], o.arc[1], { w: 1.6 }) : DK.circ([0, 0], R, { w: 1.6 })];
    const hs = o.arc ? 0.7 : 1;
    const sp = (o.segs || []).map((s) => [P[s[0]], P[s[1]]]);
    sp.forEach((s, i) => objs.push(DK.seg(s[0], s[1], o.segs[i][2] ? { w: 1.5, mk: o.segs[i][2] } : { w: 1.5 })));
    let Opos = null;
    if (o.O) {
      let dir = o.Odir;
      if (dir === undefined) {
        const ds = (o.segs || []).filter((s) => s[0] === 'O' || s[1] === 'O').map((s) => G2.deg([0, 0], P[s[0] === 'O' ? s[1] : s[0]])).sort((x, y) => x - y);
        let best = -1;
        ds.forEach((d, i) => { const nx = i + 1 < ds.length ? ds[i + 1] : ds[0] + 360, gap = nx - d; if (gap > best) { best = gap; dir = d + gap / 2; } });
      }
      Opos = G2.add([0, 0], G2.mul(G2.dir(dir), 0.95));
      objs.push(DK.pt([0, 0], 'O', nd(dir), { pd: 13, dot: true }));
    }
    const placed = [], nameDir = {};
    for (const g of (o.angs || [])) {
      const V = P[g[0]], A = P[g[1]], B = P[g[2]], rr = g[4] || 0.7, hw = (0.18 * g[3].length + 0.08) * hs;
      const u1 = G2.mul(G2.sub(A, V), 1 / G2.dist(A, V)), u2 = G2.mul(G2.sub(B, V), 1 / G2.dist(B, V)), bs = G2.add(u1, u2), bl = G2.len(bs);
      const bis = G2.mul(bs, 1 / bl), maxd = 0.9 * Math.min(G2.dist(A, V), G2.dist(B, V));
      void bis; void maxd;
      /* 角の内がわの点を方眼で調べ，線・円・O・ほかの文字から hw 以上はなれた点のうち，頂点にいちばん近いものを選ぶ */
      let best = null, bd = 1e9;
      const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
      for (let x = V[0] - 3.4; x <= V[0] + 3.4; x += 0.17) {
        for (let y = V[1] - 3.4; y <= V[1] + 3.4; y += 0.17) {
          const pos = [x, y], w = G2.sub(pos, V), dv = G2.len(w);
          if (dv < rr + 0.35 * hs || dv > 3.4 || G2.len(pos) > R - 0.2) continue;
          if (cross(u1, w) * cross(u1, u2) <= 0 || cross(u2, w) * cross(u2, u1) <= 0) continue;
          let c = o.arc ? 9 : R - G2.len(pos);
          sp.forEach((s) => { c = Math.min(c, dseg(pos, s[0], s[1])); });
          if (g[0] !== 'O' && o.O) c = Math.min(c, G2.len(pos) - 0.25);
          if (Opos) c = Math.min(c, G2.dist(pos, Opos) - 0.3);
          placed.forEach((q) => { c = Math.min(c, G2.dist(pos, q) - 0.4); });
          if (c >= hw + 0.1 * hs && dv < bd) { bd = dv; best = pos; }
        }
      }
      if (!best) return null;
      placed.push(best);
      objs.push(DK.ang(V, A, B, '', { r: rr, w: 1.8 }), DK.txt(best, g[3], { sz: 14 }));
    }
    Object.keys(o.pts).forEach((n) => objs.push(DK.pt(P[n], n, nd(nameDir[n] !== undefined ? nameDir[n] : o.pts[n]), { pd: 15 })));
    (o.ans || []).forEach((a) => objs.push(DK.ans(a)));
    return FIT(objs, o.px);
  };
  /* 円周上の点 P から見た弦 AB の円周角を座標でたしかめる */
  const angAt = (v, a, b) => G2.ang(cp(v), cp(a), cp(b));

  /* ================= ステップ 1：中心角 → 円周角 ================= */
  MK.cen2ins = (r) => {
    const why = '【考え方】同じ弧 AB に対する円周角は，中心角の半分。';
    const C_ALL = []; for (let c = 60; c <= 160; c += 4) if (c !== 80) C_ALL.push(c);
    const draw = (c) => retry(() => draw0(c));
    const draw0 = (c) => {
      const a = c / 2, rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, dm = Math.min(55, 142 - a), Pd = tryUntil(() => 90 + rot + r.int(-dm, dm), (z) => awayO(z, A, B));
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), c) && near(angAt(Pd, A, B), a), '図の角');
      return circFig({ pts: { A, B, P: Pd }, O: true, segs: [['O', 'A'], ['O', 'B'], ['P', 'A'], ['P', 'B']],
        angs: [['O', 'A', 'B', `${c}°`, 0.6], ['P', 'A', 'B', 'x', 0.7]] });
    };
    const say = (c) => `${why}\n$\\angle x=\\angle AOB\\div 2=${c}°\\div 2=${c / 2}°$`;
    const f = (lo, hi) => () => { const c = r.pick(C_ALL.filter((v) => v >= lo && v <= hi));
      return { q: `$\\angle AOB=${c}°$\n$\\angle x=${c}°\\div 2=\\ana°$`, a: seq(c / 2), fig: draw(c), e: say(c), sp: 2, pts: 2, k: `${c}` }; };
    const p = () => { const c = r.pick(C_ALL);
      return { q: `$\\angle AOB=${c}°$\n${Q_X}`, a: `$\\angle x=${c / 2}°$`, fig: draw(c), e: `${say(c)}\nよって $\\angle x=${c / 2}°$`, sp: 4, pts: 2, k: `${c}` }; };
    return { f1: f(60, 100), f2: f(120, 160), p1: p, p2: p, p3: p, p4: p };
  };

  /* ================= ステップ 2：円周角 → 中心角 ================= */
  MK.ins2cen = (r) => {
    const why = '【考え方】同じ弧 AB に対する中心角は，円周角の 2 倍。';
    const A_ALL = []; for (let a = 31; a <= 79; a += 2) if (a !== 35) A_ALL.push(a);
    const draw = (a) => retry(() => draw0(a));
    const draw0 = (a) => {
      const rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, dm = Math.min(55, 142 - a), Pd = tryUntil(() => 90 + rot + r.int(-dm, dm), (z) => awayO(z, A, B));
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), 2 * a) && near(angAt(Pd, A, B), a), '図の角');
      return circFig({ pts: { A, B, P: Pd }, O: true, segs: [['O', 'A'], ['O', 'B'], ['P', 'A'], ['P', 'B']],
        angs: [['O', 'A', 'B', 'x', 0.6], ['P', 'A', 'B', `${a}°`, 0.7]] });
    };
    const say = (a) => `${why}\n$\\angle x=\\angle APB\\times 2=${a}°\\times 2=${2 * a}°$`;
    const f = (lo, hi) => () => { const a = r.pick(A_ALL.filter((v) => v >= lo && v <= hi));
      return { q: `$\\angle APB=${a}°$\n$\\angle x=${a}°\\times 2=\\ana°$`, a: seq(2 * a), fig: draw(a), e: say(a), sp: 2, pts: 2, k: `${a}` }; };
    const p = () => { const a = r.pick(A_ALL);
      return { q: `$\\angle APB=${a}°$\n${Q_X}`, a: `$\\angle x=${2 * a}°$`, fig: draw(a), e: `${say(a)}\nよって $\\angle x=${2 * a}°$`, sp: 4, pts: 2, k: `${a}` }; };
    return { f1: f(31, 45), f2: f(61, 79), p1: p, p2: p, p3: p, p4: p };
  };

  /* ================= ステップ 3：同じ弧に対する円周角は等しい ================= */
  MK.same = (r) => {
    const why = '【考え方】弧 AB に対する円周角は，同じ側にある点ならどこから見ても等しい。';
    const draw = (a, atP) => retry(() => draw0(a, atP));
    const draw0 = (a, atP) => {
      const rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, lo = 270 + a + 42 + rot, hi = 630 - a - 42 + rot;
      const [tp, tq] = tryUntil(() => [r.int(lo, hi), r.int(lo, hi)], (z) => Math.abs(z[0] - z[1]) >= 45);
      chkOk(near(angAt(tp, A, B), a) && near(angAt(tq, A, B), a), '図の角');
      return circFig({ pts: { A, B, P: tp, Q: tq }, segs: [['P', 'A'], ['P', 'B'], ['Q', 'A'], ['Q', 'B']],
        angs: [['P', 'A', 'B', atP ? `${a}°` : 'x', 0.8], ['Q', 'A', 'B', atP ? 'x' : `${a}°`, 0.8]] });
    };
    const item = (fill, lo, hi) => () => { const a = tryUntil(() => r.int(lo, hi), (z) => z !== 50), atP = r.chance(0.5), g = atP ? 'P' : 'Q', h = atP ? 'Q' : 'P';
      const body = `$\\angle x=\\angle A${g}B=${a}°$`;
      return { q: `$\\angle A${g}B=${a}°$\n${fill ? `$\\angle x=\\angle A${g}B=\\ana°$` : Q_X}`, a: fill ? seq(a) : `$\\angle x=${a}°$`, fig: draw(a, atP),
        e: `${why}\n$\\angle x$ と $\\angle A${g}B$ は，どちらも弧 AB に対する円周角で，${g}，${h} は弦 AB の同じ側にある。\n${body}`, sp: fill ? 2 : 4, pts: 2, k: `${a}` }; };
    const mkP = (lo, hi) => item(false, lo, hi);
    return { f1: item(true, 30, 48), f2: item(true, 55, 80), p1: mkP(30, 80), p2: mkP(30, 80), p3: mkP(30, 80), p4: mkP(30, 80) };
  };

  /* ================= ステップ 4：直径と円周角（90°） ================= */
  MK.dia = (r) => {
    const why = '【考え方】直径 AB に対する円周角 $\\angle APB$ は $90°$。三角形の内角の和は $180°$。';
    const G_ALL = []; for (let g = 28; g <= 62; g++) if (g !== 35 && g !== 55) G_ALL.push(g);
    /* g を図にあたえる角（A か B のどちらか），x はもう一方 */
    const draw = (g, atA, up) => retry(() => draw0(g, atA, up));
    const draw0 = (g, atA, up) => {
      const rot = r.pick([0, 0, 90]) + r.int(-20, 20), sgn = up ? 1 : -1;
      const Ad = 180 + rot, Bd = rot, t = atA ? 2 * g : 2 * (90 - g);   /* 角 PAB = t/2 のとき P は B から t だけ回った所 */
      const Pd = Bd + sgn * t;
      const pa = G2.ang(cp(Ad), cp(Bd), cp(Pd)), pb = G2.ang(cp(Bd), cp(Ad), cp(Pd));
      chkOk(near(angAt(Pd, Ad, Bd), 90) && near(atA ? pa : pb, g) && near(atA ? pb : pa, 90 - g), '図の角');
      const Odir = Pd > Bd ? Bd + 270 : Bd + 90;   /* P と反対側 */
      const ang = [['A', 'B', 'P', atA ? `${g}°` : 'x', 0.85], ['B', 'A', 'P', atA ? 'x' : `${g}°`, 0.85]];
      return circFig({ pts: { A: Ad, B: Bd, P: Pd }, O: true, Odir: Odir + (sgn > 0 ? 0 : 0), segs: [['A', 'B'], ['P', 'A'], ['P', 'B']], angs: ang,
        ans: [DK.ra(cp(Pd), cp(Ad), cp(Bd), { w: 1.6 })] });
    };
    const item = (fill, lo, hi) => () => { const g = r.pick(G_ALL.filter((v) => v >= lo && v <= hi)), atA = r.chance(0.5), up = r.chance(0.5), gv = atA ? 'PAB' : 'PBA';
      const x = atA ? 'PBA' : 'PAB';
      const body = `AB は直径だから $\\angle APB=90°$\n$\\angle x=180°-90°-${g}°=${90 - g}°$`;
      return { q: `$\\angle ${gv}=${g}°$\n${fill ? `$\\angle APB=\\ana°$\n$\\angle x=180°-90°-${g}°=\\ana°$` : Q_X}`, a: fill ? seq(90, 90 - g) : `$\\angle x=${90 - g}°$`, fig: draw(g, atA, up),
        e: `${why}\n${body}${fill ? '' : `\nよって $\\angle x=${90 - g}°$`}`.replace('$\\angle x$', '$\\angle x$') + `\n（図の $\\angle ${gv}=${g}°$ と $\\angle ${x}=\\angle x$ のこと）`, sp: fill ? 2 : 4, pts: 2, k: `${g}` }; };
    return { f1: item(true, 28, 45), f2: item(true, 56, 62), p1: item(false, 28, 62), p2: item(false, 28, 62), p3: item(false, 28, 62), p4: item(false, 28, 62) };
  };

  /* ================= ステップ 5：弧の長さと円周角 ================= */
  MK.arcr = (r) => {
    const why = '【考え方】円周角は弧の長さに比例する。';
    const LIM = { eq: [34, 60], dbl: [28, 45], tpl: [28, 36] };
    const draw = (g, n) => retry(() => draw0(g, n));
    const draw0 = (g, n) => {
      const rot = rotOf(r), A = 200 + rot, B = A + 2 * g, C = B + 2 * g * n, gap = 360 - 2 * g - 2 * g * n, D = C + gap / 2;
      chkOk(near(angAt(D, A, B), g) && near(angAt(D, B, C), g * n) && gap >= 70, '図の角');
      return circFig({ pts: { A, B, C, D }, segs: [['D', 'A'], ['D', 'B'], ['D', 'C']], angs: [['D', 'A', 'B', `${g}°`, 1.0], ['D', 'B', 'C', 'x', 0.7]] });
    };
    const TXT = { 1: '弧 AB＝弧 BC', 2: '弧 BC は弧 AB の 2 倍', 3: '弧 BC は弧 AB の 3 倍' };
    const WHY = { 1: (g) => `弧 AB と弧 BC は長さが等しいから，円周角も等しい。\n$\\angle x=\\angle ADB=${g}°$`, 2: (g) => `弧 BC は弧 AB の $2$ 倍だから，円周角も $2$ 倍。\n$\\angle x=${g}°\\times 2=${2 * g}°$`, 3: (g) => `弧 BC は弧 AB の $3$ 倍だから，円周角も $3$ 倍。\n$\\angle x=${g}°\\times 3=${3 * g}°$` };
    const item = (fill, n) => () => { const [lo, hi] = LIM[n === 1 ? 'eq' : n === 2 ? 'dbl' : 'tpl'], g = tryUntil(() => r.int(lo, hi), (z) => z !== 30 && z !== 25);
      const blank = n === 1 ? '$\\angle x=\\angle ADB=\\ana°$' : `$\\angle x=${g}°\\times ${n}=\\ana°$`;
      return { q: `${TXT[n]}\n$\\angle ADB=${g}°$\n${fill ? blank : Q_X}`, a: fill ? seq(n * g) : `$\\angle x=${n * g}°$`, fig: draw(g, n),
        e: `${why}\n$\\angle ADB$ は弧 AB，$\\angle x$ は弧 BC の円周角。\n${WHY[n](g)}${fill ? '' : `\nよって $\\angle x=${n * g}°$`}`, sp: fill ? 2 : 4, pts: 2, k: `${g}` }; };
    const order = r.shuffle([1, 2, 3]);
    return { f1: item(true, 1), f2: item(true, 2), p1: item(false, 3), p2: item(false, order[0] === 3 ? 1 : order[0]), p3: item(false, 2), p4: item(false, 1) };
  };

  /* ================= ステップ 6：円周角の定理の逆（4 点が同じ円周上） ================= */
  MK.conv = (r) => {
    /* A=(-2,0)，B=(2,0)，P，Q は AB の上側。∠APB=a，∠AQB=b になるように，それぞれの角の円周上にとる */
    const D = 2;
    const onC = (th, phi) => { const R2 = D / Math.sin((th * Math.PI) / 180), cy = D / Math.tan((th * Math.PI) / 180), p = (phi * Math.PI) / 180; return [R2 * Math.cos(p), cy + R2 * Math.sin(p)]; };
    const draw = (a, b) => {
      let pP = onC(a, r.int(110, 150)), pQ = onC(b, r.int(30, 70));
      const flip = r.chance(0.5);   /* P が左か右か */
      const A = [-D, 0], B = [D, 0], rot = r.int(-8, 8);
      const T = (p) => G2.rot(flip ? [-p[0], p[1]] : p, [0, 0], rot);
      const ptsT = { A: T(A), B: T(B), P: T(pP), Q: T(pQ) };
      const ang = (v, x, y) => G2.ang(ptsT[v], ptsT[x], ptsT[y]);
      chkOk(near(ang('P', 'A', 'B'), a) && near(ang('Q', 'A', 'B'), b), '図の角');
      const cen = [0, 1].map((i) => (ptsT.A[i] + ptsT.B[i] + ptsT.P[i] + ptsT.Q[i]) / 4);
      const objs = [DK.seg(ptsT.A, ptsT.B, { w: 1.5 }), DK.seg(ptsT.P, ptsT.A, { w: 1.5 }), DK.seg(ptsT.P, ptsT.B, { w: 1.5 }), DK.seg(ptsT.Q, ptsT.A, { w: 1.5 }), DK.seg(ptsT.Q, ptsT.B, { w: 1.5 }),
        DK.ang(ptsT.P, ptsT.A, ptsT.B, `${a}°`, { r: 0.8, w: 1.8 }), DK.ang(ptsT.Q, ptsT.A, ptsT.B, `${b}°`, { r: 0.8, w: 1.8 })];
      ['A', 'B', 'P', 'Q'].forEach((n) => objs.push(DK.pt(ptsT[n], n, nd(G2.deg(cen, ptsT[n])), { pd: 14 })));
      return FIT(objs);
    };
    const kinds = tryUntil(() => [r.chance(0.5), r.chance(0.5)], (z) => z[0] !== z[1]);   /* 練習 2 問は ○ と × が 1 つずつ */
    const pair = (yes) => { const a = tryUntil(() => r.int(40, 80), (z) => z !== 60);
      const b = yes ? a : tryUntil(() => a + r.pick([-1, 1]) * r.int(10, 20), (z) => z >= 28 && z <= 85 && z !== 50);
      return [a, b]; };
    const MARK = (y) => (y ? '○' : '×');
    const why = '【考え方】$\\angle APB$ と $\\angle AQB$ が等しいかを調べる。';
    const say = (a, b, y) => (y ? `$${a}°$ と $${b}°$ は等しいから，4 点は同じ円周上にある。答えは ○`
      : `$${a}°$ と $${b}°$ は等しくないから，4 点は同じ円周上にない。答えは ×`);
    const fill = (yes) => () => { const [a, b] = pair(yes);
      return { q: `$${a}°$ と $${b}°$ は\n等しいか　　→ $\\ana$\n同じ円周上か → $\\ana$`, a: seq(MARK(yes), MARK(yes)), fig: draw(a, b),
        e: `${why}\n${say(a, b, yes)}`, sp: 2, pts: 2, k: `${a},${b}` }; };
    const prac = () => { const yes = kinds.shift(), [a, b] = pair(yes);
      return { q: `$${a}°$ と $${b}°$ のとき\n同じ円周上か`, a: MARK(yes), fig: draw(a, b), e: `${why}\n${say(a, b, yes)}`, sp: 3, pts: 2, k: `${a},${b}` }; };
    const f2k = [true, false]; void f2k;
    return { f1: fill(true), f2: fill(false), p1: prac, p2: prac, p3: prac, p4: prac };
  };

  /* ================= ステップ 7：円と二等辺三角形（半径） ================= */
  MK.iso = (r) => {
    const why = '【考え方】$OA$，$OB$ は円の半径だから $OA=OB$。△OAB は二等辺三角形で，底角は等しい。';
    const C_ALL = []; for (let c = 64; c <= 120; c += 2) if (c !== 100) C_ALL.push(c);
    /* fwd：中心角 c をあたえて底角を求める，bwd：底角をあたえて中心角を求める */
    const draw = (c, fwd, atA) => retry(() => draw0(c, fwd, atA));
    const draw0 = (c, fwd, atA) => {
      const rot = rotOf(r), A = 270 - c / 2 + rot, B = 270 + c / 2 + rot;
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), c), '中心角');
      const b = (180 - c) / 2, Op = [0, 0];
      chkOk(near(G2.ang(cp(A), Op, cp(B)), b) && near(G2.ang(cp(B), Op, cp(A)), b), '図の角');
      const angs = [['O', 'A', 'B', fwd ? `${c}°` : 'x', 0.45]];
      angs.push(atA ? ['A', 'O', 'B', fwd ? 'x' : `${b}°`, 0.6] : ['B', 'O', 'A', fwd ? 'x' : `${b}°`, 0.6]);
      return circFig({ pts: { A, B }, O: true, segs: [['O', 'A', 't1'], ['O', 'B', 't1'], ['A', 'B']], angs, px: 140, arc: [A, B] });
    };
    const item = (fill, fwd) => () => { const c = r.pick(C_ALL), b = (180 - c) / 2, atA = r.chance(0.5), v = atA ? 'A' : 'B';
      const fq = fwd ? `$\\angle x=\\angle O${v}B$` : '';
      void fq;
      let q, a, e;
      if (fwd) {
        const bd = `$\\angle O${v}${atA ? 'B' : 'A'}=(180°-${c}°)\\div 2=${180 - c}°\\div 2=${b}°$`;
        q = `$\\angle AOB=${c}°$\n${fill ? `$\\angle x=(180°-${c}°)\\div 2$\n$=\\ana°\\div 2=\\ana°$` : Q_X}`;
        a = fill ? seq(180 - c, b) : `$\\angle x=${b}°$`;
        e = `${why}\n頂角は $\\angle AOB=${c}°$ で，$\\angle x$ は底角。\n$\\angle x=(180°-${c}°)\\div 2=${180 - c}°\\div 2=${b}°$` + (fill ? '' : `\nよって $\\angle x=${b}°$`);
        void bd;
      } else {
        q = `$\\angle O${v}${atA ? 'B' : 'A'}=${b}°$\n${fill ? `$\\angle x=180°-${b}°\\times 2$\n$=180°-\\ana°=\\ana°$` : Q_X}`;
        a = fill ? seq(2 * b, c) : `$\\angle x=${c}°$`;
        e = `${why}\n底角は $\\angle O${v}${atA ? 'B' : 'A'}=${b}°$ で，もう 1 つの底角も $${b}°$。\n$\\angle x=180°-${b}°\\times 2=180°-${2 * b}°=${c}°$` + (fill ? '' : `\nよって $\\angle x=${c}°$`);
      }
      return { q, a, fig: draw(c, fwd, atA), e, sp: fill ? 2 : 4, pts: 2, k: `${c}` }; };
    return { f1: item(true, true), f2: item(true, false), p1: item(false, true), p2: item(false, false), p3: item(false, true), p4: item(false, false) };
  };

  /* ================= ステップ 8：円周角から △OAB の角へ ================= */
  MK.comb = (r) => {
    const why = '【考え方】円周角 ×2 ＝ 中心角。$OA=OB$ だから △OAB は二等辺三角形で，底角は等しい。';
    const A_ALL = []; for (let a = 28; a <= 62; a++) if (a !== 25) A_ALL.push(a);
    const draw = (a, fwd) => retry(() => draw0(a, fwd));
    const draw0 = (a, fwd) => {
      const rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, dm = Math.min(50, 142 - a), Pd = tryUntil(() => 90 + rot + r.int(-dm, dm), (z) => awayO(z, A, B));
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), 2 * a) && near(angAt(Pd, A, B), a) && near(G2.ang(cp(A), [0, 0], cp(B)), 90 - a), '図の角');
      return circFig({ pts: { A, B, P: Pd }, O: true, Odir: 90 + rot, segs: [['O', 'A'], ['O', 'B'], ['A', 'B'], ['P', 'A'], ['P', 'B']],
        angs: [['P', 'A', 'B', fwd ? `${a}°` : 'x', 0.65], ['A', 'O', 'B', fwd ? 'x' : `${90 - a}°`, 0.9]] });
    };
    const item = (fill, fwd) => () => { const a = r.pick(A_ALL), b = 90 - a;
      let q, ans, e;
      if (fwd) {
        q = `$\\angle APB=${a}°$\n${fill ? `$\\angle AOB=${a}°\\times 2=\\ana°$\n$\\angle x=(180°-\\ana°)\\div 2=\\ana°$` : Q_X}`;
        ans = fill ? seq(2 * a, 2 * a, b) : `$\\angle x=${b}°$`;
        e = `${why}\n$\\angle x=\\angle OAB$ の大きさを求める。\n$\\angle AOB=\\angle APB\\times 2=${a}°\\times 2=${2 * a}°$\n$\\angle x=(180°-${2 * a}°)\\div 2=${b}°$` + (fill ? '' : `\nよって $\\angle x=${b}°$`);
      } else {
        q = `$\\angle OAB=${b}°$\n${fill ? `$\\angle AOB=180°-${b}°\\times 2=\\ana°$\n$\\angle x=\\ana°\\div 2=\\ana°$` : Q_X}`;
        ans = fill ? seq(2 * a, 2 * a, a) : `$\\angle x=${a}°$`;
        e = `${why}\n$\\angle OAB=${b}°$ をもとに $\\angle x=\\angle APB$ を求める。\n$\\angle AOB=180°-${b}°\\times 2=180°-${2 * b}°=${2 * a}°$\n$\\angle x=\\angle AOB\\div 2=${2 * a}°\\div 2=${a}°$` + (fill ? '' : `\nよって $\\angle x=${a}°$`);
      }
      return { q, a: ans, fig: draw(a, fwd), e, sp: fill ? 2 : 4, pts: 2, k: `${a}` }; };
    return { f1: item(true, true), f2: item(true, false), p1: item(false, true), p2: item(false, false), p3: item(false, true), p4: item(false, false) };
  };

  /* ============ ステップ（大問） ============ */
  const ORD = ['f1', 'f2', 'p1'];
  const step = (id, name, kw, h, mkf, order) => T({ id: `kiso3_enshu_${id}`, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kw,
    gen(r) { const m = mkf(r); return { instr: h, grid: 3, items: uniq((order || ORD).map((k) => m[k])) }; } });

  step('cen2ins', '中心角から円周角を求める', '中心角 円周角 半分',
    head('$O$ は円の中心です。中心角から，円周角 $\\angle x$ を求めましょう。', '同じ弧に対する円周角は，中心角の半分。\n（中心角は中心 O から，円周角は円周上の点から見た角）',
      '弧 AB に対する中心角 $\\angle AOB=80°$ のとき，円周角は $\\angle APB=80°\\div 2=40°$'), (r) => MK.cen2ins(r));
  step('ins2cen', '円周角から中心角を求める', '中心角 円周角 2倍',
    head('$O$ は円の中心です。円周角から，中心角 $\\angle x$ を求めましょう。', '同じ弧に対する中心角は，円周角の 2 倍。',
      '弧 AB に対する円周角 $\\angle APB=35°$ のとき，中心角は $\\angle AOB=35°\\times 2=70°$'), (r) => MK.ins2cen(r));
  step('same_arc', '同じ弧に対する円周角', '円周角 同じ弧 等しい',
    head('同じ弧に対する円周角を使って，$\\angle x$ を求めましょう。', '同じ弧に対する円周角は，どれも等しい。\n（弧の同じ側の点から見た角のとき）',
      '弧 AB に対する円周角で $\\angle APB=50°$ のとき，同じ弧に対する $\\angle AQB=50°$'), (r) => MK.same(r));
  step('diameter', '直径と円周角（90°）', '直径 半円 90° 円周角',
    head('AB が円の直径のとき，$\\angle x$ を求めましょう。', '直径に対する円周角は $90°$。三角形の内角の和は $180°$。',
      '$\\angle PAB=35°$ のとき　$\\angle APB=90°$，$\\angle PBA=180°-90°-35°=55°$'), (r) => MK.dia(r));
  step('arc_ratio', '弧の長さと円周角', '弧の長さ 円周角 比例 等しい弧',
    head('弧の長さと円周角の関係を使って，$\\angle x$ を求めましょう。', '弧の長さが 2 倍，3 倍になると，円周角も 2 倍，3 倍。弧の長さが等しければ，円周角も等しい。',
      '弧 AB＝弧 BC で $\\angle ADB=30°$ のとき $\\angle BDC=30°$\n弧 BC が弧 AB の 2 倍で $\\angle ADB=25°$ のとき $\\angle BDC=25°\\times 2=50°$'), (r) => MK.arcr(r));
  step('converse', '4 点が同じ円周上にあるか', '円周角の定理の逆 同じ円周上',
    head('4 点 A，B，P，Q が同じ円周上にあるか，○か × で答えましょう。', '直線 AB の同じ側の 2 点 P，Q で $\\angle APB=\\angle AQB$ ならば，4 点は同じ円周上にある。\n等しくなければ，同じ円周上にない。',
      '$\\angle APB=60°$，$\\angle AQB=60°$ → 等しいので，同じ円周上にある（○）\n$\\angle APB=60°$，$\\angle AQB=50°$ → 等しくないので，ない（×）'), (r) => MK.conv(r));
  step('iso_radius', '円の半径と二等辺三角形', '半径 二等辺三角形 底角 中心角',
    head('$O$ は円の中心です。半径が等しいことを使って，$\\angle x$ を求めましょう。', '$OA=OB$（半径）だから，△OAB は二等辺三角形。底角は等しい。',
      '$\\angle AOB=100°$ のとき $\\angle OAB=(180°-100°)\\div 2=40°$\n$\\angle OAB=35°$ のとき $\\angle AOB=180°-35°\\times 2=110°$'), (r) => MK.iso(r));
  step('combine', '円周角から三角形の角へ', '円周角 中心角 二等辺三角形 半径',
    head('$O$ は円の中心です。円周角と半径を使って，$\\angle x$ を求めましょう。', '円周角 ×2 ＝ 中心角。△OAB は $OA=OB$ の二等辺三角形。',
      '$\\angle APB=25°$ のとき　$\\angle AOB=25°\\times 2=50°$，$\\angle OAB=(180°-50°)\\div 2=65°$\n$\\angle OAB=65°$ のとき　$\\angle AOB=180°-65°\\times 2=50°$，$\\angle APB=50°\\div 2=25°$'), (r) => MK.comb(r));
})();
