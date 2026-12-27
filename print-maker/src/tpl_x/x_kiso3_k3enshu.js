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
  const Q_X = '$\\angle x$ を求めましょう。';

  /* ---- 同じ問題が出ないように，各問の数の組 k で比べて 1 問ずつ作る ---- */
  const uniq = (makers) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k), 800)); });
    return out;
  };
  const near = (x, y) => Math.abs(x - y) < 1e-6;
  const FIT = (objs, px) => Object.assign(exFit(objs, [], 0.8, px || 135), { al: 'c' });
  /* 円周上の点 P（向き pd）から A，B への弦が，中心 O のすぐそばを通らない（O の字や線とかさならない） */
  const awayO = (pd, ...ts) => ts.every((t) => Math.abs(R * Math.cos(((pd - t) * Math.PI) / 360)) > 0.9);
  /* 図の向き：ふつうは上下，ときどき左右や逆さ */
  const rotOf = (r) => r.int(-25, 25) + r.pick([0, 0, 0, 90, 180, 270]);
  /* 優弧 AB 上の点 P（A，B から 38° 以上はなれ，弦 PA，PB が O から 0.9 以上はなれる）。円周角 a のとき，P は A，B の近くにも出る */
  const pOn = (r, a, rot, A, B) => tryUntil(() => r.int(270 + a + 38 + rot, 630 - a - 38 + rot), (z) => awayO(z, A, B), 1500);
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
  /* 角の文字は頂点から一定のきょりに置く。O のそば・線・ほかの文字にかさなるときは例外を投げて，図を引きなおす */
  const retry = (f) => {
    const why = {};
    for (let i = 0; i < 400; i++) { try { const v = f(); if (v) return v; } catch (e) { why[e.message] = (why[e.message] || 0) + 1; } }
    throw new Error('図を引けない ' + JSON.stringify(why));
  };
  /* 文字の大きさ（画面の px で見つもる）：はんぶんの幅と高さ */
  const HH = 9;
  const HW = (s) => 4 + 4.4 * s.length;
  /* 文字の箱（中心 pos）が，線分 ab にかさならない余白（px）。負ならかさなっている */
  const boxGap = (pos, a, b, txt, u) => {
    const ab = G2.sub(b, a), L2 = ab[0] * ab[0] + ab[1] * ab[1], t = Math.max(0, Math.min(1, ((pos[0] - a[0]) * ab[0] + (pos[1] - a[1]) * ab[1]) / L2));
    const w = G2.sub(pos, [a[0] + ab[0] * t, a[1] + ab[1] * t]), L = G2.len(w);
    if (L < 1e-9) return -99;
    return (L - (HW(txt) * Math.abs(w[0] / L) * u + HH * Math.abs(w[1] / L) * u)) / u;
  };
  /* 角 ∠AVB の文字の場所：二等分線の上で，弧の印のすぐ外がわ。角がせまいときは，文字が 2 辺にふれない所まで頂点から遠ざける（56 px まで） */
  const angPos = (V, A, B, rr, u, txt) => {
    const u1 = G2.mul(G2.sub(A, V), 1 / G2.dist(A, V)), u2 = G2.mul(G2.sub(B, V), 1 / G2.dist(B, V)), bs = G2.add(u1, u2);
    const h = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1]))) / 2;
    const sup = (w) => HW(txt) * Math.abs(w[1]) + HH * Math.abs(w[0]) + 6;   /* 辺の法線に対する文字の箱の張り出し */
    const need = Math.max(sup(u1), sup(u2));
    const bu = G2.mul(bs, 1 / G2.len(bs)), past = rr / u + HW(txt) * Math.abs(bu[0]) + HH * Math.abs(bu[1]) + 2;   /* 文字の箱が弧の印と頂点の点にかからない */
    const d = Math.min(72, Math.max(past, need / Math.sin(h))) * u;
    return G2.add(V, G2.mul(bs, d / G2.len(bs)));
  };
  const circFig = (o) => {
    const P = {};
    Object.keys(o.pts).forEach((n) => { P[n] = cp(o.pts[n]); });
    if (o.O) P.O = [0, 0];
    /* o.arc: [a0, a1]（円全体ではなく，この弧だけをかく。図が大きくなるので，字の場所は小さくてよい） */
    const objs = [o.arc ? DK.arc([0, 0], R, o.arc[0], o.arc[1], { w: 1.6 }) : DK.circ([0, 0], R, { w: 1.6 })];
    const hs = o.arc ? 0.7 : 1;
    const sp = (o.segs || []).map((s) => [P[s[0]], P[s[1]]]);
    sp.forEach((s, i) => objs.push(DK.seg(s[0], s[1], o.segs[i][2] ? { w: 1.5, mk: o.segs[i][2] } : { w: 1.5 })));
    const nameDir = {}, u = hs / 26;   /* u：1 px あたりの長さ（図の単位） */
    /* 角の文字の場所（頂点から一定のきょり）を先に決め，線・円・O・ほかの文字にかさなるときは例外を投げて図を引きなおす */
    const labs = (o.angs || []).map((g) => {
      const V = P[g[0]], best = angPos(V, P[g[1]], P[g[2]], g[4] || 0.7, u, g[3]);
      if (g[0] !== 'O' && o.O) {
        chkOk(G2.len(best) >= 1.0 * hs, 'O にちかい文字');
        /* 円周角の数（x 以外）が，自分の頂点より O の近くに来るときは，数を書かずに角の印だけにする。
           数は問題文（∠APB＝55° など）にあるので，∠AOB の数に見えるよりはよい */
        if (g[3] !== 'x' && G2.dist(best, V) > 0.9 * G2.len(best)) g.hide = true;
      }
      if (!o.arc) chkOk(R - G2.len(best) >= (HW(g[3]) * Math.abs(best[0]) + HH * Math.abs(best[1])) / G2.len(best) * u + 3 * u, '円の線');
      sp.forEach((s) => chkOk(boxGap(best, s[0], s[1], g[3], u) >= 4, '線にかさなる文字'));
      return best;
    });
    labs.forEach((p, i) => labs.forEach((q, j) => { if (j > i) chkOk(Math.abs(p[0] - q[0]) >= (HW(o.angs[i][3]) + HW(o.angs[j][3]) + 4) * u || Math.abs(p[1] - q[1]) >= (2 * HH + 4) * u, '文字どうし'); }));
    /* O の字：どの線からも，ほかの文字からも離れた向きに置く。弦で O の点から切りはなされない */
    let Opos = null;
    if (o.O) {
      const OD = 31 * u;   /* O の点から O の字の中心まで */
      const score = (d) => {
        const q = G2.mul(G2.dir(d), OD), q2 = G2.mul(q, 0.5);
        let sc = 99;
        sp.forEach((s) => {
          sc = Math.min(sc, boxGap(q, s[0], s[1], 'O', u));
          if (dseg([0, 0], s[0], s[1]) > 0.01) sc = Math.min(sc, dseg(q2, s[0], s[1]) / u - 2);   /* 点と字の間を弦が通らない */
        });
        labs.forEach((p, i) => { const dx = Math.abs(p[0] - q[0]) / u - HW(o.angs[i][3]) - HW('O'), dy = Math.abs(p[1] - q[1]) / u - 2 * HH; sc = Math.min(sc, Math.max(dx, dy) - 3 - 5); });
        return sc;
      };
      let dir = o.Odir, bs = -99;
      if (dir === undefined) for (let d = 0; d < 360; d += 5) { const sc = score(d); if (sc > bs + 1e-9) { bs = sc; dir = d; } }
      else bs = score(dir);
      chkOk(bs >= 3, 'O の字');
      Opos = G2.mul(G2.dir(dir), OD);
      objs.push(DK.pt([0, 0], 'O', nd(dir), { pd: 13, dot: true }));
    }
    (o.angs || []).forEach((g, i) => objs.push(DK.ang(P[g[0]], P[g[1]], P[g[2]], '', { r: g[4] || 0.7, w: 1.8 }), DK.txt(labs[i], g.hide ? '' : g[3], { sz: 14 })));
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
      const a = c / 2, rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, Pd = pOn(r, a, rot, A, B);
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), c) && near(angAt(Pd, A, B), a), '図の角');
      return circFig({ pts: { A, B, P: Pd }, O: true, segs: [['O', 'A'], ['O', 'B'], ['P', 'A'], ['P', 'B']],
        angs: [['O', 'A', 'B', `${c}°`, 0.6], ['P', 'A', 'B', 'x', 0.7]] });
    };
    const say = (c) => `${why}\n$\\angle x=\\angle AOB\\div 2=${c}°\\div 2=${c / 2}°$`;
    const f = (lo, hi, less) => () => { const c = r.pick(C_ALL.filter((v) => v >= lo && v <= hi));
      return { q: `$\\angle AOB=${c}°$\n${less ? '$\\angle x=\\ana°\\div\\ana$\n$=\\ana°$' : `$\\angle x=${c}°\\div 2=\\ana°$`}`, a: less ? seq(c, 2, c / 2) : seq(c / 2), fig: draw(c), e: say(c), sp: 2, pts: 2, k: `${c}` }; };
    const p = () => { const c = r.pick(C_ALL);
      return { q: `$\\angle AOB=${c}°$\n${Q_X}`, a: `$\\angle x=${c / 2}°$`, fig: draw(c), e: `${say(c)}\nよって $\\angle x=${c / 2}°$`, sp: 4, pts: 2, k: `${c}` }; };
    return { f1: f(60, 100), f2: f(120, 160, true), p1: p, p2: p, p3: p, p4: p };
  };

  /* ================= ステップ 2：円周角 → 中心角 ================= */
  MK.ins2cen = (r) => {
    const why = '【考え方】同じ弧 AB に対する中心角は，円周角の 2 倍。';
    const A_ALL = []; for (let a = 41; a <= 79; a += 2) A_ALL.push(a);
    const draw = (a) => retry(() => draw0(a));
    const draw0 = (a) => {
      const rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, Pd = pOn(r, a, rot, A, B);
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), 2 * a) && near(angAt(Pd, A, B), a), '図の角');
      return circFig({ pts: { A, B, P: Pd }, O: true, segs: [['O', 'A'], ['O', 'B'], ['P', 'A'], ['P', 'B']],
        angs: [['O', 'A', 'B', 'x', 0.6], ['P', 'A', 'B', `${a}°`, 0.7]] });
    };
    const say = (a) => `${why}\n$\\angle x=\\angle APB\\times 2=${a}°\\times 2=${2 * a}°$`;
    const f = (lo, hi, less) => () => { const a = r.pick(A_ALL.filter((v) => v >= lo && v <= hi));
      return { q: `$\\angle APB=${a}°$\n${less ? '$\\angle x=\\ana°\\times\\ana$\n$=\\ana°$' : `$\\angle x=${a}°\\times 2=\\ana°$`}`, a: less ? seq(a, 2, 2 * a) : seq(2 * a), fig: draw(a), e: say(a), sp: 2, pts: 2, k: `${a}` }; };
    const p = () => { const a = r.pick(A_ALL);
      return { q: `$\\angle APB=${a}°$\n${Q_X}`, a: `$\\angle x=${2 * a}°$`, fig: draw(a), e: `${say(a)}\nよって $\\angle x=${2 * a}°$`, sp: 4, pts: 2, k: `${a}` }; };
    return { f1: f(41, 55), f2: f(61, 79, true), p1: p, p2: p, p3: p, p4: p };
  };

  /* ================= ステップ 3：同じ弧に対する円周角は等しい ================= */
  MK.same = (r) => {
    const why = '【考え方】弧 AB に対する円周角は，弦 AB の同じ側の点ならどこから見ても等しい。';
    const draw = (a, atP) => retry(() => draw0(a, atP));
    const draw0 = (a, atP) => {
      const rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, lo = 270 + a + 42 + rot, hi = 630 - a - 42 + rot;
      const [tp, tq] = tryUntil(() => [r.int(lo, hi), r.int(lo, hi)], (z) => Math.abs(z[0] - z[1]) >= 45);
      chkOk(near(angAt(tp, A, B), a) && near(angAt(tq, A, B), a), '図の角');
      return circFig({ pts: { A, B, P: tp, Q: tq }, segs: [['P', 'A'], ['P', 'B'], ['Q', 'A'], ['Q', 'B']],
        angs: [['P', 'A', 'B', atP ? `${a}°` : 'x', 0.8], ['Q', 'A', 'B', atP ? 'x' : `${a}°`, 0.8]] });
    };
    const item = (fill, lo, hi, less) => () => { const a = tryUntil(() => r.int(lo, hi), (z) => z !== 50), atP = r.chance(0.5), g = atP ? 'P' : 'Q', h = atP ? 'Q' : 'P';
      const body = `$\\angle x=\\angle A${g}B=${a}°$`;
      const blank = less ? '$\\angle x=\\ana°$' : `$\\angle x=\\angle A${g}B=\\ana°$`;
      return { q: `$\\angle A${g}B=${a}°$\n${fill ? blank : Q_X}`, a: fill ? seq(a) : `$\\angle x=${a}°$`, fig: draw(a, atP),
        e: `${why}\n$\\angle x$ と $\\angle A${g}B$ は，どちらも弧 AB に対する円周角。\n${g}，${h} は弦 AB の同じ側にあるから\n${body}`, sp: fill ? 2 : 4, pts: 2, k: `${a}` }; };
    const mkP = (lo, hi) => item(false, lo, hi);
    return { f1: item(true, 42, 55), f2: item(true, 60, 80, true), p1: mkP(42, 80), p2: mkP(42, 80), p3: mkP(42, 80), p4: mkP(42, 80) };
  };

  /* ================= ステップ 4：直径と円周角（90°） ================= */
  MK.dia = (r) => {
    const why = '【考え方】直径 AB に対する円周角 $\\angle APB$ は $90°$。三角形の内角の和は $180°$。';
    const G_ALL = []; for (let g = 32; g <= 58; g++) if (g !== 35 && g !== 55 && g !== 45) G_ALL.push(g);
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
    /* 直角三角形の組 {g, 90-g} が，同じ大問の中でかさならないように k は小さいほうの角 */
    const item = (fill, lo, hi, less) => () => { const g = r.pick(G_ALL.filter((v) => v >= lo && v <= hi)), atA = r.chance(0.5), up = r.chance(0.5), gv = atA ? 'PAB' : 'PBA';
      const x = atA ? 'PBA' : 'PAB';
      const body = `$\\angle x$ は $\\angle ${x}$，わかっている角は $\\angle ${gv}=${g}°$。\nAB は直径だから $\\angle APB=90°$\n$\\angle x=180°-90°-${g}°=${90 - g}°$`;
      const blank = less ? '$\\angle x=180°-\\ana°-\\ana°$\n$=\\ana°$' : `$\\angle x=180°-\\ana°-${g}°$\n$=\\ana°$`;
      return { q: `$\\angle ${gv}=${g}°$\n${fill ? blank : Q_X}`, a: fill ? (less ? seq(90, g, 90 - g) : seq(90, 90 - g)) : `$\\angle x=${90 - g}°$`, fig: draw(g, atA, up),
        e: `${why}\n${body}${fill ? '' : `\nよって $\\angle x=${90 - g}°$`}`, sp: fill ? 2 : 4, pts: 2, k: `${Math.min(g, 90 - g)}` }; };
    return { f1: item(true, 32, 44), f2: item(true, 46, 58, true), p1: item(false, 32, 58), p2: item(false, 32, 58), p3: item(false, 32, 58), p4: item(false, 32, 58) };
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
    /* fill：0 ＝ 練習，1 ＝ 穴うめ（式を書く），2 ＝ 穴うめ（式も□） */
    const item = (fill, n) => () => { const [lo, hi] = LIM[n === 1 ? 'eq' : n === 2 ? 'dbl' : 'tpl'], g = tryUntil(() => r.int(lo, hi), (z) => z !== 30 && z !== 25 && z !== 20);
      const blank = n === 1 ? '$\\angle x=\\angle ADB=\\ana°$' : fill === 2 ? `$\\angle x=\\ana°\\times ${n}=\\ana°$` : `$\\angle x=${g}°\\times ${n}=\\ana°$`;
      return { q: `${TXT[n]}\n$\\angle ADB=${g}°$\n${fill ? blank : Q_X}`, a: fill === 2 ? seq(g, n * g) : fill ? seq(n * g) : `$\\angle x=${n * g}°$`, fig: draw(g, n),
        e: `${why}\n$\\angle ADB$ は弧 AB，$\\angle x$ は弧 BC の円周角。\n${WHY[n](g)}${fill ? '' : `\nよって $\\angle x=${n * g}°$`}`, sp: fill ? 2 : 4, pts: 2, k: `${g}` }; };
    /* 穴うめは ×2（式あり）と ×3（式も□），練習は 弧が等しい → ×2 か ×3 */
    const o2 = r.pick([2, 3]);
    return { f1: item(1, 2), f2: item(2, 3), p1: item(0, 1), p2: item(0, o2), p3: item(0, 2), p4: item(0, 3) };
  };

  /* ================= ステップ 6：円周角の定理の逆（4 点が同じ円周上） ================= */
  MK.conv = (r) => {
    /* A=(-2,0)，B=(2,0)，P，Q は AB の上側。∠APB=a，∠AQB=b になるように，それぞれの角の円周上にとる */
    const D = 2;
    const onC = (th, phi) => { const R2 = D / Math.sin((th * Math.PI) / 180), cy = D / Math.tan((th * Math.PI) / 180), p = (phi * Math.PI) / 180; return [R2 * Math.cos(p), cy + R2 * Math.sin(p)]; };
    const draw = (a, b) => retry(() => draw0(a, b));
    const draw0 = (a, b) => {
      let pP = onC(a, r.int(110, 150)), pQ = onC(b, r.int(30, 70));
      const flip = r.chance(0.5);   /* P が左か右か */
      const A = [-D, 0], B = [D, 0], rot = r.int(-8, 8);
      const T = (p) => G2.rot(flip ? [-p[0], p[1]] : p, [0, 0], rot);
      const ptsT = { A: T(A), B: T(B), P: T(pP), Q: T(pQ) };
      const ang = (v, x, y) => G2.ang(ptsT[v], ptsT[x], ptsT[y]);
      chkOk(near(ang('P', 'A', 'B'), a) && near(ang('Q', 'A', 'B'), b), '図の角');
      const cen = [0, 1].map((i) => (ptsT.A[i] + ptsT.B[i] + ptsT.P[i] + ptsT.Q[i]) / 4);
      /* 角の文字は，頂点から一定のきょり（弧の印のすぐ外がわ）の二等分線の上。1 px あたりの長さ u は図の大きさから見つもる */
      const xs = ['A', 'B', 'P', 'Q'].map((n) => ptsT[n][0]), ys = ['A', 'B', 'P', 'Q'].map((n) => ptsT[n][1]);
      const u = 1 / (1.73 * Math.floor(135 / Math.max(Math.max(...xs) - Math.min(...xs) + 1.6, 1.15 * (Math.max(...ys) - Math.min(...ys) + 1.6))));   /* exFit の拡大率（u）から，画面の 1 px あたりの長さ */
      const segs = [['A', 'B'], ['P', 'A'], ['P', 'B'], ['Q', 'A'], ['Q', 'B']];
      const lp = angPos(ptsT.P, ptsT.A, ptsT.B, 0.8, u, `${a}°`), lq = angPos(ptsT.Q, ptsT.A, ptsT.B, 0.8, u, `${b}°`);
      segs.forEach((s) => { chkOk(boxGap(lp, ptsT[s[0]], ptsT[s[1]], `${a}°`, u) >= 4 && boxGap(lq, ptsT[s[0]], ptsT[s[1]], `${b}°`, u) >= 4, '線にかさなる文字'); });
      chkOk(Math.abs(lp[0] - lq[0]) >= 38 * u || Math.abs(lp[1] - lq[1]) >= 22 * u, '文字どうし');
      const objs = segs.map((s) => DK.seg(ptsT[s[0]], ptsT[s[1]], { w: 1.5 }));
      objs.push(DK.ang(ptsT.P, ptsT.A, ptsT.B, '', { r: 0.8, w: 1.8 }), DK.txt(lp, `${a}°`, { sz: 14 }), DK.ang(ptsT.Q, ptsT.A, ptsT.B, '', { r: 0.8, w: 1.8 }), DK.txt(lq, `${b}°`, { sz: 14 }));
      ['A', 'B', 'P', 'Q'].forEach((n) => objs.push(DK.pt(ptsT[n], n, nd(G2.deg(cen, ptsT[n])), { pd: 14 })));
      return FIT(objs);
    };
    const kinds = r.chance(0.5) ? [true, false] : [false, true];   /* 練習 2 問は ○ と × が 1 つずつ（順番はランダム） */
    const f1yes = r.chance(0.5);   /* 穴うめ 2 問も，どちらが「等しい」かはランダム */
    const pair = (yes) => { const a = tryUntil(() => r.int(40, 80), (z) => z !== 60);
      const b = yes ? a : tryUntil(() => a + r.pick([-1, 1]) * r.int(10, 20), (z) => z >= 28 && z <= 85 && z !== 50);
      return [a, b]; };
    const MARK = (y) => (y ? '○' : '×');
    const why = '【考え方】$\\angle APB$ と $\\angle AQB$ が等しいかを調べる。';
    const say = (a, b, y) => (y ? `$${a}°$ と $${b}°$ は等しいから，4 点は同じ円周上にある。答えは ○`
      : `$${a}°$ と $${b}°$ は等しくないから，4 点は同じ円周上にない。答えは ×`);
    const nm = (a, b) => `∠APB＝${a}°，∠AQB＝${b}°`;
    /* 穴うめ 1 問め：「等しいか」→「同じ円周上か」の 2 つ。2 問め：「同じ円周上か」だけ（ヒントを減らす） */
    const fill = (yes, two) => () => { const [a, b] = pair(yes);
      return { q: `${nm(a, b)}\n${two ? '等しいか　　　→ $\\ana$\n' : ''}同じ円周上か　→ $\\ana$`, a: two ? seq(MARK(yes), MARK(yes)) : seq(MARK(yes)), fig: draw(a, b),
        e: `${why}\n${say(a, b, yes)}`, sp: 2, pts: 2, k: `${a},${b}` }; };
    const prac = (i) => () => { const yes = kinds[i % 2], [a, b] = pair(yes);
      return { q: `${nm(a, b)}\n同じ円周上か`, a: MARK(yes), fig: draw(a, b), e: `${why}\n${say(a, b, yes)}`, sp: 3, pts: 2, k: `${a},${b}` }; };
    return { f1: fill(f1yes, true), f2: fill(!f1yes, false), p1: prac(0), p2: prac(1), p3: prac(2), p4: prac(3) };
  };

  /* ================= ステップ 7：円と二等辺三角形（半径） ================= */
  MK.iso = (r) => {
    const why = '【考え方】$OA$，$OB$ は円の半径だから $OA=OB$。△OAB は二等辺三角形で，底角は等しい。';
    /* 【例】の 100°・底角 35°（110°），底角 45°（90°）は使わない */
    const C_ALL = []; for (let c = 64; c <= 112; c += 2) if (c !== 100 && c !== 110 && c !== 90) C_ALL.push(c);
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
    const item = (fill, fwd, less) => () => { const c = r.pick(C_ALL), b = (180 - c) / 2, atA = r.chance(0.5), v = atA ? 'A' : 'B';
      let q, a, e;
      if (fwd) {
        q = `$\\angle AOB=${c}°$\n${fill ? `$\\angle x=(180°-${c}°)\\div 2$\n$=\\ana°\\div 2=\\ana°$` : Q_X}`;
        a = fill ? seq(180 - c, b) : `$\\angle x=${b}°$`;
        e = `${why}\n頂角は $\\angle AOB=${c}°$ で，$\\angle x$ は底角。\n$\\angle x=(180°-${c}°)\\div 2$\n$=${180 - c}°\\div 2=${b}°$` + (fill ? '' : `\nよって $\\angle x=${b}°$`);
      } else {
        q = `$\\angle O${v}${atA ? 'B' : 'A'}=${b}°$\n${fill ? (less ? '$\\angle x=180°-\\ana°\\times 2$\n$=180°-\\ana°=\\ana°$' : `$\\angle x=180°-${b}°\\times 2$\n$=180°-\\ana°=\\ana°$`) : Q_X}`;
        a = fill ? (less ? seq(b, 2 * b, c) : seq(2 * b, c)) : `$\\angle x=${c}°$`;
        e = `${why}\n底角は $\\angle O${v}${atA ? 'B' : 'A'}=${b}°$ で，もう 1 つの底角も $${b}°$。\n$\\angle x=180°-${b}°\\times 2$\n$=180°-${2 * b}°=${c}°$` + (fill ? '' : `\nよって $\\angle x=${c}°$`);
      }
      return { q, a, fig: draw(c, fwd, atA), e, sp: fill ? 2 : 4, pts: 2, k: `${c}` }; };
    return { f1: item(true, true), f2: item(true, false, true), p1: item(false, true), p2: item(false, false), p3: item(false, true), p4: item(false, false) };
  };

  /* ================= ステップ 8：円周角から △OAB の角へ ================= */
  MK.comb = (r) => {
    const why = '【考え方】円周角 ×2 ＝ 中心角。$OA=OB$ だから △OAB は二等辺三角形で，底角は等しい。';
    const A_ALL = []; for (let a = 41; a <= 58; a++) if (a !== 45 && a !== 25) A_ALL.push(a);
    const draw = (a, fwd) => retry(() => draw0(a, fwd));
    const draw0 = (a, fwd) => {
      const rot = rotOf(r), A = 270 - a + rot, B = 270 + a + rot, Pd = pOn(r, a, rot, A, B);
      chkOk(near(G2.ang([0, 0], cp(A), cp(B)), 2 * a) && near(angAt(Pd, A, B), a) && near(G2.ang(cp(A), [0, 0], cp(B)), 90 - a), '図の角');
      return circFig({ pts: { A, B, P: Pd }, O: true, segs: [['O', 'A'], ['O', 'B'], ['A', 'B'], ['P', 'A'], ['P', 'B']],
        angs: [['P', 'A', 'B', fwd ? `${a}°` : 'x', 0.6], ['A', 'O', 'B', fwd ? 'x' : `${90 - a}°`, 0.55]] });
    };
    const item = (fill, fwd, less) => () => { const a = r.pick(A_ALL), b = 90 - a;
      let q, ans, e;
      if (fwd) {
        q = `$\\angle APB=${a}°$\n${fill ? `$\\angle AOB=${a}°\\times 2=\\ana°$\n$\\angle x=(180°-\\ana°)\\div 2$\n$=\\ana°$` : Q_X}`;
        ans = fill ? seq(2 * a, 2 * a, b) : `$\\angle x=${b}°$`;
        e = `${why}\n$\\angle x=\\angle OAB$ の大きさを求める。\n$\\angle AOB=\\angle APB\\times 2$\n$=${a}°\\times 2=${2 * a}°$\n$\\angle x=(180°-${2 * a}°)\\div 2$\n$=${180 - 2 * a}°\\div 2=${b}°$` + (fill ? '' : `\nよって $\\angle x=${b}°$`);
      } else {
        q = `$\\angle OAB=${b}°$\n${fill ? (less ? '$\\angle AOB=\\ana°$\n$\\angle x=\\ana°$' : `$\\angle AOB=180°-${b}°\\times 2=\\ana°$\n$\\angle x=\\ana°\\div 2=\\ana°$`) : Q_X}`;
        ans = fill ? (less ? seq(2 * a, a) : seq(2 * a, 2 * a, a)) : `$\\angle x=${a}°$`;
        e = `${why}\n$\\angle OAB=${b}°$ をもとに $\\angle x=\\angle APB$ を求める。\n$\\angle AOB=180°-${b}°\\times 2$\n$=180°-${2 * b}°=${2 * a}°$\n$\\angle x=\\angle AOB\\div 2$\n$=${2 * a}°\\div 2=${a}°$` + (fill ? '' : `\nよって $\\angle x=${a}°$`);
      }
      return { q, a: ans, fig: draw(a, fwd), e, sp: fill ? 2 : 4, pts: 2, k: `${a}` }; };
    return { f1: item(true, true), f2: item(true, false, true), p1: item(false, true), p2: item(false, false), p3: item(false, true), p4: item(false, false) };
  };

  /* ============ ステップ（大問） ============ */
  /* 3 列の格子に 4 問めを入れると 2 段目にまわって 1 ページに入らないので，穴うめ 2 ＋ 練習 1 */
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
    head('同じ弧に対する円周角を使って，$\\angle x$ を求めましょう。', '同じ弧に対する円周角は，どれも等しい。\n（弦 AB の同じ側の点から見た角のとき）',
      '弧 AB に対する円周角で $\\angle APB=50°$ のとき，同じ弧に対する $\\angle AQB=50°$'), (r) => MK.same(r));
  step('diameter', '直径と円周角（90°）', '直径 半円 90° 円周角',
    head('AB が円の直径のとき，$\\angle x$ を求めましょう。', '直径に対する円周角は $90°$。三角形の内角の和は $180°$。',
      '$\\angle PAB=35°$ のとき　$\\angle APB=90°$，$\\angle PBA=180°-90°-35°=55°$'), (r) => MK.dia(r));
  step('arc_ratio', '弧の長さと円周角', '弧の長さ 円周角 比例 等しい弧',
    head('弧の長さと円周角の関係を使って，$\\angle x$ を求めましょう。', '弧の長さが 2 倍，3 倍になると，円周角も 2 倍，3 倍。弧の長さが等しければ，円周角も等しい。',
      '弧 AB＝弧 BC で $\\angle ADB=30°$ のとき $\\angle BDC=30°$\n弧 BC が弧 AB の 2 倍で $\\angle ADB=25°$ のとき $\\angle BDC=25°\\times 2=50°$'), (r) => MK.arcr(r));
  step('converse', '4 点が同じ円周上にあるか', '円周角の定理の逆 同じ円周上',
    head('4 点 A，B，P，Q が同じ円周上にあるか，○か × で答えましょう。', '直線 AB の同じ側の 2 点 P，Q で $\\angle APB=\\angle AQB$ ならば，4 点は同じ円周上にある。\n等しくなければ，同じ円周上にない。',
      '$\\angle APB=60°$，$\\angle AQB=60°$ → 等しい（○）ので，同じ円周上にある（○）\n$\\angle APB=60°$，$\\angle AQB=50°$ → 等しくない（×）ので，ない（×）'), (r) => MK.conv(r));
  step('iso_radius', '円の半径と二等辺三角形', '半径 二等辺三角形 底角 中心角',
    head('$O$ は円の中心です。半径が等しいことを使って，$\\angle x$ を求めましょう。', '$OA=OB$（半径）だから，△OAB は二等辺三角形。底角は等しい。',
      '$\\angle AOB=100°$ のとき $\\angle OAB=(180°-100°)\\div 2=40°$\n$\\angle OAB=35°$ のとき $\\angle AOB=180°-35°\\times 2=110°$'), (r) => MK.iso(r));
  step('combine', '円周角から三角形の角へ', '円周角 中心角 二等辺三角形 半径',
    head('$O$ は円の中心です。円周角と半径を使って，$\\angle x$ を求めましょう。', '円周角 ×2 ＝ 中心角。△OAB は $OA=OB$ の二等辺三角形。',
      '$\\angle APB=25°$ のとき　$\\angle AOB=25°\\times 2=50°$，$\\angle OAB=(180°-50°)\\div 2=65°$\n$\\angle OAB=65°$ のとき　$\\angle AOB=180°-65°\\times 2=50°$，$\\angle APB=50°\\div 2=25°$'), (r) => MK.comb(r));
})();
