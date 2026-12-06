/* ================================================================
   x_olym_zukei.js — 数学オリンピックに挑戦：図形（考える難問）（補習・得意な人向け）
   すべてオリジナル（数学オリンピック予選などによく出る「考え方の型」を参考にした自作）。
   図はすべて本当の座標から作り（縮尺どおり），答えは gen の中で図の座標から測った値と，
   解説の方法で求めた値をくらべて検算する。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'zukei';
  const I = '次の問いに答えなさい。';
  const KW = '数学オリンピック 難問 挑戦 図形 ';

  /* ---------- このファイルの道具 ---------- */
  const RAD = Math.PI / 180;
  const sn = (d) => Math.sin(d * RAD), cs = (d) => Math.cos(d * RAD);
  const near = (x, y, msg) => chkOk(Math.abs(x - y) < 1e-6, `${msg}：${x} ≠ ${y}`);
  const okA = (v, a, b, deg, msg) => near(G2.ang(v, a, b), deg, msg);
  const TH = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.2 }, o || {}));
  const mk1 = (a, b, m) => DK.seg(a, b, { w: 1.6, mk: m || 't1' });
  /* 分数 → 小数（わり切れないときは分数）の TeX */
  const num = (f) => { f = F(f); const d = decStr(f); return d !== null ? d : tx(f); };
  const nice = (f) => decStr(F(f)) !== null && Math.round(F(f).v * 100) === F(f).v * 100;
  /* 比を最も簡単にした文字列「3：2」 */
  const rat = (x, y) => { const g = gcd(x, y); return `${x / g}：${y / g}`; };
  const rat3 = (x, y, z) => { const g = gcd(gcd(x, y), z); return `${x / g}：${y / g}：${z / g}`; };
  /* 3 辺の長さから三角形（B が原点，C が x 軸上，A が上） */
  const triBy = (a, b, c, k) => { const x = (c * c - b * b + a * a) / (2 * a), y = Math.sqrt(c * c - x * x); return [[x * k, y * k], [0, 0], [a * k, 0]]; };
  const angOf = (A, B, C) => [G2.ang(A, B, C), G2.ang(B, A, C), G2.ang(C, A, B)];
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]];
  /* n の中の平方の因数をのぞいた数（√n＝a√m の m） */
  const sqf = (n) => { for (let p = 2; p * p <= n; p++) while (n % (p * p) === 0) n /= p * p; return n; };

  /* 角の弧と文字：弧は ∠avb（180° より小さいほう）。文字は二等分線の上で，弧のすぐ外がわに置く。
     せまい角は，文字を図のそとがわに出して短い線で弧とむすぶ（文字は必ずその角のもの）。
     o.off＝点 … 角の中をその点への線が通るとき，その線にかからない所へ文字をずらす。
     （x_nzukei_kakudo.js の同じ名前の道具を写したもの） */
  const aL = (v, a, b, s, r, o) => {
    o = o || {};
    const un = (p) => G2.mul(G2.sub(p, v), 1 / G2.dist(p, v)), [wa, wb] = o.w || [a, b], ua = un(wa), ub = un(wb), w = G2.add(ua, ub), m = G2.mul(w, 1 / G2.len(w));
    const half = (G2.ang(v, wa, wb) / 2) * RAD, hw = 0.2 + 0.16 * String(s).length, hh = 0.34;
    const sup = (q) => Math.abs(q[0]) * hw + Math.abs(q[1]) * hh, nrm = (u) => [-u[1], u[0]];
    const dFit = (Math.max(sup(nrm(ua)), sup(nrm(ub))) + 0.12) / Math.sin(half), dArc = sup(m) + 0.15;
    let rr = r, d = rr + dArc;
    if (o.off) {
      const ls = [ua, ub, un(o.off)].map((u) => { const n = nrm(u); return { n, need: Math.abs(n[0]) * hw + Math.abs(n[1]) * hh + 0.1 }; }), base = Math.atan2(m[1], m[0]), hd = (half * 180) / Math.PI;
      for (let dd = r + 0.8; dd < 5.2; dd += 0.1) {
        for (let k = 0; k <= 2 * hd; k++) {
          const t = (((k % 2) ? -1 : 1) * Math.ceil(k / 2) * RAD), c = G2.add(v, [dd * Math.cos(base + t), dd * Math.sin(base + t)]);
          if (ls.every((l) => Math.abs((c[0] - v[0]) * l.n[0] + (c[1] - v[1]) * l.n[1]) >= l.need)) return [DK.ang(v, a, b, '', { r: Math.max(r, dd - 0.6) }), DK.txt(c, s, { sz: 14 })];
        }
      }
    }
    if (dFit > (o.lim !== undefined ? o.lim : d + 0.7)) {
      const dd = r + 0.5, put = (sd) => { const nn = G2.mul(nrm(m), sd), t = dd * Math.sin(half) + Math.abs(nn[0]) * hw + Math.abs(nn[1]) * hh + 0.2; return G2.add(G2.add(v, G2.mul(m, dd)), G2.mul(nn, t)); };
      let c = put(o.side || 1);
      if (o.away) { const c2 = put(-(o.side || 1)); if (G2.dist(c2, o.away) > G2.dist(c, o.away)) c = c2; }
      const p0 = G2.add(v, G2.mul(m, r)), uu = G2.mul(G2.sub(c, p0), 1 / G2.dist(c, p0));
      const p1 = G2.sub(c, G2.mul(uu, Math.abs(uu[0]) * hw + Math.abs(uu[1]) * hh + 0.05));
      return [DK.ang(v, a, b, '', { r }), DK.seg(p0, p1, { w: 0.8 }), DK.txt(c, s, { sz: 14 })];
    }
    if (dFit > d) { d = dFit; rr = d - dArc; }
    return [DK.ang(v, a, b, '', { r: rr }), DK.txt(G2.add(v, G2.mul(m, d)), s, { sz: 14 })];
  };
  /* 3 点の内心（角の二等分線の交点） */
  const inc = (P, Q, R) => { const a = G2.dist(Q, R), b = G2.dist(R, P), c = G2.dist(P, Q), s = a + b + c; return [(a * P[0] + b * Q[0] + c * R[0]) / s, (a * P[1] + b * Q[1] + c * R[1]) / s]; };
  /* せまい角の文字を，その角をはさむ小さな三角形 v，p，q（p は va 上，q は vb 上）の内心に置く（内心は v の二等分線の上にある） */
  const aIn = (v, a, b, s, p, q) => { const c = inc(v, p, q); return [DK.ang(v, a, b, '', { r: Math.max(0.35, G2.dist(v, c) - 0.5) }), DK.txt(c, s, { sz: 14 })]; };
  /* 等しい角の印（●，○）：v から a，b の向きに長さ L の小さな三角形の内心に印を置く（必ずその角の中）。
     L は，内接円の半径が 0.3 以上になる長さ（ただし lim まで） */
  const mIn = (v, a, b, s, lim) => {
    const t = (G2.ang(v, a, b) / 2) * RAD, need = (0.3 * (1 + Math.sin(t))) / (Math.sin(t) * Math.cos(t)), L = Math.min(lim, Math.max(1.3, need));
    const p = G2.add(v, G2.mul(G2.sub(a, v), L / G2.dist(v, a))), q = G2.add(v, G2.mul(G2.sub(b, v), L / G2.dist(v, b))), c = inc(v, p, q);
    return [DK.ang(v, a, b, '', { r: Math.max(0.3, G2.dist(v, c) - 0.32) }), DK.txt(c, s, { sz: 12 })];
  };
  const ISO = '【考え方】2 辺が等しい三角形は二等辺三角形で，底角が等しい。また，三角形の外角は，となりにない 2 つの内角の和に等しい。';

  /* ---- 等しい辺から二等辺三角形を見つけて角を求める ---- */
  T({ id: 'olym_zukei_iso_chain', unit: U, sub: SUB, level: 2, name: '等しい辺から二等辺三角形を見つけて角を求める', kw: KW + '二等辺三角形 底角 外角 角度 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['adc', 'adc_rev', 'chain', 'chain_rev', 'bdc']);
      let q, ans, L, objs;
      if (v === 'adc' || v === 'adc_rev') {
        /* 角の文字は，線で分けられていない角（∠BAD，∠ACB）にだけつける */
        const c = r.int(20, 38), X = 180 - 4 * c, D = [0, 0], C = [3, 0], A = G2.pr(D, 3, 180 - 2 * c), B = [2 * A[0], 0];
        near(G2.dist(A, B), 3, 'AB'); near(G2.dist(A, D), 3, 'AD'); okA(C, A, B, c, '∠C'); okA(A, B, D, X, '∠BAD');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), mk1(A, B), mk1(A, D), mk1(D, C), DK.pt(D, 'D', 's')];
        const pre = '右の図の △ABC で，点 D は辺 BC 上にあり，AB＝AD＝DC です。';
        if (v === 'adc') {
          ans = X; objs.push(...aL(C, A, B, `${c}°`, 0.8, { lim: 3.2 }), ...aL(A, B, D, 'x', 0.6, { away: C }));
          q = pre + `∠ACB＝${c}° のとき，∠BAD（図の $x$）の大きさを求めなさい。`;
          L = [ISO, `DA＝DC だから ∠DAC＝∠DCA＝${c}°`, `∠ADB は △ADC の外角だから ∠ADB＝$${c}°+${c}°=${2 * c}°$`,
            `AB＝AD だから ∠ABD＝∠ADB＝${2 * c}°`, `△ABD の内角の和から $x=180°-${2 * c}°\\times 2=${X}°$`];
        } else {
          ans = c; objs.push(...aL(A, B, D, `${X}°`, 0.6, { away: C }), ...aL(C, A, B, 'x', 0.8, { lim: 3 }));
          q = pre + `∠BAD＝${X}° のとき，∠ACB（図の $x$）の大きさを求めなさい。`;
          L = [ISO, 'DA＝DC だから ∠DAC＝∠DCA＝$x$', '∠ADB は △ADC の外角だから ∠ADB＝$x+x=2x$', 'AB＝AD だから ∠ABD＝∠ADB＝$2x$',
            `△ABD の内角の和から $2x+2x+${X}°=180°$`, `$4x=${180 - X}°$ より $x=${c}°$`];
        }
      } else if (v === 'chain' || v === 'chain_rev') {
        const a = r.int(15, 26), Ln = 2.4, A = [0, 0], E = G2.pr(A, Ln, a), D = [2 * E[0], 0], tC = 4 * Ln * cs(a) * cs(a) - Ln, C = G2.pr(A, tC, a), B = [2 * C[0] - D[0], 0];
        near(G2.dist(E, D), Ln, 'ED'); near(G2.dist(D, C), Ln, 'DC'); near(G2.dist(C, B), Ln, 'CB'); chkOk(B[0] > D[0] + 0.3 && tC > Ln + 0.3, '順');
        okA(B, A, C, 3 * a, '∠B'); okA(C, A, B, 180 - 4 * a, '∠C');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), mk1(B, C), mk1(C, D), mk1(D, E), mk1(E, A), TH(D, E), TH(D, C), cPtG(D, 'D', [A, B, E, C]), cPtG(E, 'E', [A, C, D])];
        const pre = '右の図の △ABC で，点 D は辺 AB 上，点 E は辺 AC 上にあり，BC＝CD＝DE＝EA です。';
        const s1 = (g) => [`EA＝ED だから ∠EDA＝∠EAD＝${g(1)}`, `∠DEC は △AED の外角だから ∠DEC＝${g(2, 1)}。DE＝DC だから ∠DCE＝∠DEC＝${g(2)}`,
          `∠BDC は △ADC の外角だから ∠BDC＝${g(3, 2)}。CD＝CB だから ∠CBD＝∠CDB＝${g(3)}`];
        /* 角の文字は，線で分けられていない角（∠BAC，∠ABC，∠BCD）にだけつける。せまい ∠BAC の文字は △ADE の内心に置く */
        okA(C, B, D, 180 - 6 * a, '∠BCD');
        if (v === 'chain') {
          const askB = r.chance(0.5), g = (k, f) => (f ? `$${a}°+${f === 1 ? a : 2 * a}°=${k * a}°$` : `${k * a}°`);
          objs.push(...aIn(A, B, C, `${a}°`, D, E));
          L = [ISO, ...s1(g)];
          /* 小さな △BCD の中の文字は，△BCD の内心に置く（弧でどの角かを示す） */
          if (askB) { ans = 3 * a; objs.push(...aIn(B, A, C, 'x', D, C)); q = pre + `∠BAC＝${a}° のとき，∠ABC（図の $x$）の大きさを求めなさい。`; L.push(`よって $x=${ans}°$`); }
          else { ans = 180 - 6 * a; objs.push(...aIn(C, B, D, 'x', B, D)); q = pre + `∠BAC＝${a}° のとき，∠BCD（図の $x$）の大きさを求めなさい。`; L.push(`△BCD の内角の和から $x=180°-${3 * a}°\\times 2=${ans}°$`); }
        } else {
          const Bg = 3 * a, g = (k, f) => (f ? `$x+${f === 1 ? 'x' : '2x'}=${k}x$` : `$${k === 1 ? '' : k}x$`);
          ans = a; objs.push(...aIn(A, B, C, 'x', D, E), ...aIn(B, A, C, `${Bg}°`, D, C));
          q = pre + `∠ABC＝${Bg}° のとき，∠BAC（図の $x$）の大きさを求めなさい。`;
          L = [ISO, ...s1(g), `∠CBD＝∠ABC だから $3x=${Bg}°$`, `よって $x=${a}°$`];
        }
      } else {
        const a = 2 * r.int(10, 22), bb = 90 - a / 2, Ln = 3, B = [0, 0], C = [Ln, 0], A = [Ln / 2, (Ln / 2) * Math.tan(bb * RAD)];
        const u = G2.mul(G2.sub(A, C), 1 / G2.dist(A, C)), D = G2.add(C, G2.mul(u, 2 * Ln * cs(bb)));
        near(G2.dist(B, D), Ln, 'BD'); chkOk(G2.dist(C, D) < G2.dist(C, A) - 0.3, 'D は AC 上'); okA(A, B, C, a, '∠A');
        ans = 90 - (3 * a) / 2; okA(B, A, D, ans, '∠ABD');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(B, D), mk1(A, B), mk1(A, C), mk1(B, D, 't2'), mk1(B, C, 't2'), cPtG(D, 'D', [A, C, B]),
          ...aL(A, B, C, `${a}°`, 0.9, { away: D }), ...aL(B, A, D, 'x', 0.7, { away: C })];
        q = `右の図の △ABC は AB＝AC の二等辺三角形で，点 D は辺 AC 上にあり，BD＝BC です。∠BAC＝${a}° のとき，∠ABD（図の $x$）の大きさを求めなさい。`;
        L = [ISO, `AB＝AC だから ∠ABC＝∠ACB＝$(180°-${a}°)\\div 2=${bb}°$`, `BD＝BC だから ∠BDC＝∠BCD＝${bb}°`,
          `△BCD の内角の和から ∠DBC＝$180°-${bb}°\\times 2=${a}°$`, `よって $x=${bb}°-${a}°=${ans}°$`];
      }
      return { q, a: `$${ans}°$`, e: L.join('\n'), fig: exFit(objs, [], 0.6, v.indexOf('chain') === 0 ? 235 : 200) };
    } });

  /* ---- 角の二等分線の交点・3 頂点から等しい距離の点と角（内心・傍心・外心） ---- */
  T({ id: 'olym_zukei_center', unit: U, sub: SUB, level: 2, name: '角の二等分線の交点・3 頂点から等しい距離の点と角', kw: KW + '内心 外心 傍心 角の二等分線 外角 二等辺三角形 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['in', 'in_rev', 'ex', 'circ']), B = [0, 0], C = [6, 0];
      let q, ans, L, objs;
      if (v === 'in' || v === 'in_rev') {
        const a = 2 * r.int(20, 45), angB = r.int(38, 142 - a), angC = 180 - a - angB, [A] = cTriByAngles(B, C, angB, angC);
        const Ip = G2.inter(B, G2.add(B, G2.dir(angB / 2)), C, G2.add(C, G2.dir(180 - angC / 2))), t = 90 + a / 2;
        okA(A, B, C, a, '∠A'); okA(Ip, B, C, t, '∠BIC'); okA(B, A, Ip, angB / 2, '二等分 B'); okA(C, A, Ip, angC / 2, '二等分 C');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(B, Ip), TH(C, Ip), DK.pt(Ip, 'I', 'n')];
        const pre = '右の図の △ABC で，∠ABC の二等分線と ∠ACB の二等分線の交点を I とします。';
        const note = '【注意】いつでも ∠BIC＝90°＋∠BAC÷2 が成り立つ。';
        if (v === 'in') {
          ans = t; objs.push(...aL(A, B, C, `${a}°`, 0.7), ...aL(Ip, B, C, 'x', 0.35));
          q = pre + `∠BAC＝${a}° のとき，∠BIC（図の $x$）の大きさを求めなさい。`;
          L = ['【考え方】三角形の内角の和は 180°。∠ABC と ∠ACB の半分ずつを，まとめて考える。', `△ABC で ∠ABC＋∠ACB＝$180°-${a}°=${180 - a}°$`,
            `BI，CI は二等分線だから ∠IBC＋∠ICB＝$${180 - a}°\\div 2=${(180 - a) / 2}°$`, `△IBC の内角の和から $x=180°-${(180 - a) / 2}°=${t}°$`, note];
        } else {
          ans = a; objs.push(...aL(A, B, C, 'x', 0.7), ...aL(Ip, B, C, `${t}°`, 0.3));
          q = pre + `∠BIC＝${t}° のとき，∠BAC（図の $x$）の大きさを求めなさい。`;
          L = ['【考え方】三角形の内角の和は 180°。∠ABC と ∠ACB の半分ずつを，まとめて考える。', `△IBC の内角の和から ∠IBC＋∠ICB＝$180°-${t}°=${180 - t}°$`,
            `BI，CI は二等分線だから ∠ABC＋∠ACB＝$${180 - t}°\\times 2=${2 * (180 - t)}°$`, `△ABC の内角の和から $x=180°-${2 * (180 - t)}°=${a}°$`, note];
        }
      } else if (v === 'ex') {
        const a = 2 * r.int(20, 40), angB = r.int(40, 140 - a), angC = 180 - a - angB, [A] = cTriByAngles(B, C, angB, angC);
        const uu = (p, q2) => G2.mul(G2.sub(q2, p), 1 / G2.dist(p, q2));
        const J = G2.inter(B, G2.add(B, G2.add(uu(B, C), uu(A, B))), C, G2.add(C, G2.add(uu(C, B), uu(A, C))));
        ans = 90 - a / 2; okA(J, B, C, ans, '∠BJC'); chkOk(J[1] < -0.5, 'J は BC の下');
        const ext = 0.8 * Math.max(G2.dist(B, J), G2.dist(C, J)), P = G2.add(B, G2.mul(uu(A, B), ext)), Q = G2.add(C, G2.mul(uu(A, C), ext));
        okA(B, C, J, (180 - angB) / 2, '外角の半分 B'); okA(C, B, J, (180 - angC) / 2, '外角の半分 C'); okA(B, J, P, (180 - angB) / 2, '外角の半分 B2');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(B, P), TH(C, Q), TH(B, J), TH(C, J), DK.pt(J, 'J', 's'),
          ...aL(A, B, C, `${a}°`, 0.7, { lim: 3.2 }), ...aL(J, B, C, 'x', 0.6)];
        q = `右の図の △ABC で，辺 AB を B の方へ，辺 AC を C の方へのばします。頂点 B における外角の二等分線と，頂点 C における外角の二等分線の交点を J とします。∠BAC＝${a}° のとき，∠BJC（図の $x$）の大きさを求めなさい。`;
        L = ['【考え方】B と C の外角の和を考える。外角は 180° から内角をひいたもの。', `∠ABC＋∠ACB＝$180°-${a}°=${180 - a}°$ だから，B と C の外角の和は $360°-${180 - a}°=${180 + a}°$`,
          `BJ，CJ は外角の二等分線だから ∠JBC＋∠JCB＝$${180 + a}°\\div 2=${90 + a / 2}°$`, `△JBC の内角の和から $x=180°-${90 + a / 2}°=${ans}°$`,
          '【注意】いつでも ∠BJC＝90°−∠BAC÷2 が成り立つ。'];
      } else {
        /* 図には OB，OC だけをかく（補助線 OA は解答の図に点線で） */
        const a = r.int(40, 66), angB = r.int(Math.max(36, 92 - a), Math.min(88, 144 - a)), angC = 180 - a - angB, [A] = cTriByAngles(B, C, angB, angC);
        const yO = ((A[0] - 3) ** 2 + A[1] ** 2 - 9) / (2 * A[1]), O = [3, yO];
        near(G2.dist(O, A), G2.dist(O, B), 'OA＝OB'); near(G2.dist(O, C), G2.dist(O, B), 'OC＝OB'); chkOk(angC < 89 && angC > 35 && yO > 0.3, '鋭角');
        ans = 90 - a; okA(B, O, C, ans, '∠OBC'); okA(A, B, O, 90 - angC, '∠OAB'); okA(A, O, C, 90 - angB, '∠OAC');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), DK.seg(O, B, { w: 1.2, mk: 't1' }), DK.seg(O, C, { w: 1.2, mk: 't1' }), DK.pt(O, 'O', 'n'),
          ...aL(A, B, C, `${a}°`, 0.7, { off: O }), ...aIn(B, O, C, 'x', G2.add(B, G2.mul(G2.sub(O, B), 2.6 / G2.dist(B, O))), [2.6, 0]), DK.ans(DK.seg(O, A, { dash: true, w: 1.2 }))];
        q = `右の図の △ABC の内部に，OA＝OB＝OC となる点 O があります（図には線分 OB，OC だけをかいています）。∠BAC＝${a}° のとき，∠OBC（図の $x$）の大きさを求めなさい。`;
        L = ['【考え方】補助線 OA をひく（解答の図の点線）。OA＝OB＝OC だから，△OAB，△OBC，△OCA はどれも二等辺三角形で，底角が等しい。',
          '∠OAB＝∠OBA＝●，∠OAC＝∠OCA＝○，∠OBC＝∠OCB＝$x$ とすると，△ABC の内角の和は（●＋○＋$x$）×2＝180° だから ●＋○＋$x$＝90°',
          `∠BAC＝●＋○＝${a}° だから $x=90°-${a}°=${ans}°$`,
          '【注意】3 つの頂点から等しい距離にある点（外心）では，いつも ∠OBC＝90°−∠BAC が成り立つ。'];
      }
      return { q, a: `$${ans}°$`, e: L.join('\n'), fig: exFit(objs, [], 0.6, 200) };
    } });

  /* ---- 20°・80°・80° の二等辺三角形（正三角形を補助にかいて合同を見つける） ---- */
  T({ id: 'olym_zukei_iso20', unit: U, sub: SUB, level: 4, name: '頂角 20° の二等辺三角形（正三角形をかいて合同を見つける）', kw: KW + '二等辺三角形 20° 80° 補助線 正三角形 合同 角度 中2から',
    instr: I, grid: 1, sp: 36, pts: 10, fixed: true,
    gen(r) {
      const ask = r.pick(['ABD', 'DBC', 'BDC']), mir = r.chance(0.5), Ln = 2.2, f = (p) => (mir ? [Ln - p[0], p[1]] : p);
      const B = f([0, 0]), C = f([Ln, 0]), A = f([Ln / 2, (Ln / 2) * Math.tan(80 * RAD)]), D = G2.add(A, G2.mul(G2.sub(C, A), Ln / G2.dist(A, C))), E = f([Ln / 2, (Ln * Math.sqrt(3)) / 2]);
      okA(A, B, C, 20, '∠A'); near(G2.dist(A, D), G2.dist(B, C), 'AD＝BC'); okA(B, A, D, 10, '∠ABD'); okA(B, D, C, 70, '∠DBC'); okA(D, B, C, 30, '∠BDC'); okA(D, A, B, 150, '∠ADB');
      okA(A, B, E, 10, '∠BAE'); okA(B, A, E, 20, '∠ABE'); near(G2.dist(B, E), Ln, 'BE');
      const ans = { ABD: 10, DBC: 70, BDC: 30, ADB: 150 }[ask];
      /* せまい ∠ABD の文字は，△ABC の外がわ（BA の向こう）に出す（∠DBC の中に置かない） */
      /* せまい ∠BDC の文字は，D から少しはなれた角の中（D をはさむ小さな三角形の内心）に置く（辺 AC の外に出さない） */
      const inBDC = () => { const L2 = 2.0; return aIn(D, B, C, 'x', G2.add(D, G2.mul(G2.sub(B, D), L2 / G2.dist(B, D))), G2.add(D, G2.mul(G2.sub(C, D), L2 / G2.dist(C, D)))); };
      const xs = { ABD: aL(B, A, D, 'x', 1.2, { side: mir ? -1 : 1 }), DBC: aL(B, D, C, 'x', 0.45), BDC: inBDC() }[ask];
      /* 20° の文字は，D と反対の側に出す */
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(B, D), mk1(A, D), mk1(B, C), cPtG(D, 'D', [A, C, B]), ...aL(A, B, C, '20°', 1.2, { side: mir ? 1 : -1 }), ...xs,
        DK.ans(DK.seg(B, E, { dash: true, w: 1.2 })), DK.ans(DK.seg(C, E, { dash: true, w: 1.2 })), DK.ans(DK.seg(A, E, { dash: true, w: 1.2 })), DK.ans(DK.pt(E, 'E', mir ? 'w' : 'e'))];
      const nm = { ABD: '∠ABD', DBC: '∠DBC', BDC: '∠BDC', ADB: '∠ADB' }[ask];
      const last = { ABD: 'よって $x=10°$', DBC: '∠ABC＝80° だから $x=80°-10°=70°$', BDC: '∠BDC は △ABD の外角だから $x=20°+10°=30°$', ADB: '△ABD の内角の和から $x=180°-(20°+10°)=150°$' }[ask];
      const L = ['【考え方】BC を 1 辺とする正三角形 EBC を △ABC の内側にかき（解答の図の点線），合同な三角形を見つける。',
        'AB＝AC だから ∠ABC＝∠ACB＝$(180°-20°)\\div 2=80°$。△EBC は正三角形だから EB＝EC＝BC，∠EBC＝60° で，∠ABE＝$80°-60°=20°$',
        '△ABE と △ACE は，AB＝AC，EB＝EC，AE が共通で，3 辺がそれぞれ等しいから合同。よって ∠BAE＝∠CAE＝$20°\\div 2=10°$',
        '△BAD と △ABE は，BA＝AB（共通），AD＝BC＝BE，∠BAD＝∠ABE＝20° で，2 辺とその間の角がそれぞれ等しいから合同',
        '合同な図形の対応する角は等しいから ∠ABD＝∠BAE＝10°'];
      if (ask !== 'ABD') L.push(last); else L[4] += '。' + last;
      return { q: `右の図の △ABC は AB＝AC，∠BAC＝20° の二等辺三角形です。辺 AC 上に，AD＝BC となる点 D をとります。${nm}（図の $x$）の大きさを求めなさい。`,
        a: `$${ans}°$`, e: L.join('\n'), fig: exFit(objs, [], 0.6, 230) };
    } });

  /* ---------- 2 つの直角三角形を合わせた，辺の長さが整数の三角形（13・14・15 など） ---------- */
  const HER = (() => {
    const out = [];
    for (let h = 3; h <= 40; h++) {
      const ps = [];
      for (let p = 1; p <= 60; p++) { const c = Math.round(Math.sqrt(p * p + h * h)); if (c * c === p * p + h * h) ps.push([p, c]); }
      ps.forEach(([p, c1]) => ps.forEach(([q, c2]) => {
        const a = p + q;
        if (p === q || a > 60 || c1 > 60 || c2 > 60 || p * q === h * h || a === c1 || a === c2 || c1 === c2) return;
        const bA = Math.atan2(h, p) / RAD, cA = Math.atan2(h, q) / RAD;
        if (bA < 28 || cA < 28 || 180 - bA - cA < 28) return;
        out.push({ h, p, q, a, b: c2, c: c1 });
      }));
    }
    return out;
  })();

  /* ---- 3 辺が 13・14・15 のような三角形の高さ・面積（三平方の定理を 2 回） ---- */
  T({ id: 'olym_zukei_heron', unit: U, sub: SUB, level: 3, name: '3 辺の長さがわかる三角形の高さ・面積・内接円の半径（13・14・15 など）', kw: KW + '三平方の定理 高さ 面積 内接円の半径 13 14 15 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const { h, p, a, b, c } = r.pick(HER), ask = r.pick(['h', 'S', 'hb', 'r']), k = Math.min(6.5 / a, 5 / h);
      const B = [0, 0], C = [a * k, 0], A = [p * k, h * k], H = [p * k, 0], S2 = a * h;
      near(G2.dist(A, B), c * k, 'AB'); near(G2.dist(A, C), b * k, 'AC'); near(G2.area([A, B, C]), (S2 / 2) * k * k, '面積');
      chkEq(c * c - b * b + a * a, 2 * a * p, 'BH');
      /* BC の長さの文字は，H で分けた長いほうのまん中に置く（H の文字と重ならないように） */
      const S = F(S2, 2), at = p / a < 0.5 ? (p / a + 1) / 2 : p / a / 2;
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C']), DK.dimAway(B, C, `${a} cm`, A, ask === 'h' ? 1.1 : 0.7, { at }), DK.dimAway(A, B, `${c} cm`, C), DK.dimAway(C, A, `${b} cm`, B)];
      const L = ['【考え方】A から BC に垂線 AH をひくと，2 つの直角三角形 ABH，ACH ができる。三平方の定理で $AH^{2}$ を 2 通りに表す。',
        `BH＝$x$ cm とすると CH＝$(${a}-x)$ cm で，$AH^{2}=${c}^{2}-x^{2}=${b}^{2}-(${a}-x)^{2}$`,
        `$${c * c}-x^{2}=${b * b}-${a * a}+${2 * a}x-x^{2}$ より $${2 * a}x=${2 * a * p}$，$x=${p}$`,
        `$AH=\\sqrt{${c}^{2}-${p}^{2}}=\\sqrt{${h * h}}=${h}$（cm）`];
      const areaL = `△ABC の面積は $\\frac{1}{2}\\times ${a}\\times ${h}=${num(S)}$（cm²）`;
      let q, ans;
      if (ask === 'h') {
        ans = `${h} cm`; objs.push(TH(A, H, { dash: true }), DK.ra(H, A, C), DK.pt(H, 'H', 's'));
        q = '頂点 A から辺 BC に垂線 AH をひきます。AH の長さを求めなさい。';
      } else if (ask === 'S') {
        ans = `$${num(S)}$ cm²`; objs.push(DK.ans(DK.seg(A, H, { dash: true, w: 1.2 })));
        q = '△ABC の面積を求めなさい。'; L.push(areaL);
      } else if (ask === 'hb') {
        const Kp = G2.foot(B, C, A), hb = S.mul(2).div(b);
        near(G2.dist(B, Kp), hb.v * k, 'BK');
        /* K の文字は ∠AKB の中（直角の印のない側。外がわには CA の長さの文字がある） */
        const kd = G2.add(G2.mul(G2.sub(A, Kp), 1 / G2.dist(A, Kp)), G2.mul(G2.sub(B, Kp), 1 / G2.dist(B, Kp)));
        ans = `$${num(hb)}$ cm`; objs.push(TH(B, Kp, { dash: true }), DK.ra(Kp, B, C), DK.pt(Kp, 'K', G2.deg([0, 0], kd)), DK.ans(DK.seg(A, H, { dash: true, w: 1.2 })));
        q = '頂点 B から辺 CA に垂線 BK をひきます。BK の長さを求めなさい。';
        L.push(areaL, `CA を底辺とみると $\\frac{1}{2}\\times ${b}\\times BK=${num(S)}$ だから $BK=${num(S)}\\times 2\\div ${b}=${num(hb)}$（cm）`);
      } else {
        const per = a + b + c, rr = S.mul(2).div(per), Ic = G2.mul(G2.add(G2.add(G2.mul(A, a), G2.mul(B, b)), G2.mul(C, c)), 1 / per);
        near(Ic[1], rr.v * k, '内接円の半径'); near(G2.dist(Ic, G2.foot(Ic, A, B)), rr.v * k, '内接円 AB');
        ans = `$${num(rr)}$ cm`; objs.push(DK.circ(Ic, rr.v * k, { w: 1.3 }), DK.ans(DK.seg(A, H, { dash: true, w: 1.2 })));
        q = '△ABC の 3 辺に接する円（内接円）の半径を求めなさい。';
        L.push(areaL, `内接円の中心を O，半径を $r$ cm とする。△ABC＝△OBC＋△OCA＋△OAB で，どれも高さが $r$ だから $\\frac{1}{2}\\times r\\times(${a}+${b}+${c})=${num(S)}$`,
          `$r=${num(S)}\\times 2\\div ${per}=${num(rr)}$（cm）`);
      }
      return { q: `右の図の △ABC は，AB＝${c} cm，BC＝${a} cm，CA＝${b} cm です。` + q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.7, 205) };
    } });

  /* ---------- 長方形の折り返し ---------- */
  const scaled = (mx) => { const o = []; TRIPLES.forEach(([x, y, z]) => { for (let k = 1; k * z <= mx; k++) { o.push([x * k, y * k, z * k], [y * k, x * k, z * k]); } }); return o; };
  /* 頂点 C を A に重ねる折り返し：AB＝h，BC＝w（整数）で，CE＝(w²＋h²)÷(2w) が小数第 2 位までで書けるもの */
  const FOLD_D = (() => { const o = []; for (let h = 3; h <= 16; h++) for (let w = h + 2; w <= Math.min(30, 3.2 * h); w++) { const X = F(w * w + h * h, 2 * w); if (nice(X) && w - X.v >= 0.15 * w) o.push([h, w]); } return o; })();
  const FOLD_C = scaled(40).filter(([h, b, w]) => w <= 40 && w / h <= 3.2 && nice(F(h * h + (w - b) ** 2, 2 * h)));

  T({ id: 'olym_zukei_fold', unit: U, sub: SUB, level: 3, name: '長方形を折り返したときの長さ・面積（三平方の定理）', kw: KW + '折り返し 長方形 三平方の定理 合同 錯角 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['diag', 'diag', 'corner', 'corner']);
      let q, ans, L, objs;
      if (v === 'diag') {
        /* x＝CE，m＝BE（小数のこともある）。折り目 EF は，3 辺が整数の直角三角形のときだけ聞く */
        const [h, w] = r.pick(FOLD_D), X = F(w * w + h * h, 2 * w), M = F(w).sub(X), x = num(X), m = num(M), k = 7 / w;
        const ask = r.pick(X.isInt && M.isInt ? ['CE', 'BE', 'S', 'EF'] : ['CE', 'BE', 'S']);
        const A = [0, h * k], B = [0, 0], C = [w * k, 0], D = [w * k, h * k], E = [M.v * k, 0], Fp = [X.v * k, h * k], G = G2.refl(D, E, Fp), Ac = G2.refl(C, E, Fp);
        near(Ac[0], A[0], '折り返し x'); near(Ac[1], A[1], '折り返し y'); near(G2.dist(A, E), X.v * k, 'AE'); near(G2.dist(C, E), X.v * k, 'CE'); chkEq(M.mul(M).add(h * h), X.mul(X), '三平方');
        objs = [];
        if (ask === 'S') objs.push(DK.poly([A, E, Fp], [], 'gray', { w: 0.6 }));
        objs.push(DK.poly([A, B, E, Fp]), DK.poly([E, A, G, Fp]), DK.seg(E, C, { dash: true, w: 1.1 }), DK.seg(C, D, { dash: true, w: 1.1 }), DK.seg(D, Fp, { dash: true, w: 1.1 }),
          cPtG(A, 'A', [B, Fp, E, G]), cPtG(B, 'B', [A, E]), cPtG(C, 'C', [E, D]), cPtG(D, 'D', [C, Fp]), cPtG(E, 'E', [B, C, A, Fp]), cPtG(Fp, 'F', [A, D, E, G]), cPtG(G, 'G', [A, Fp]),
          DK.dimAway(B, A, `${h} cm`, C), DK.dimAway(B, C, `${w} cm`, A, 1.6, { at: M.v / w < 0.5 ? 0.75 : 0.25 }));
        q = `右の図のように，長方形 ABCD（AB＝${h} cm，BC＝${w} cm）を，頂点 C が頂点 A に重なるように折りました。折り目を EF（E は辺 BC 上，F は辺 AD 上）とし，頂点 D が移った点を G とします。`;
        L = ['【考え方】折り返した部分は，もとの部分と合同。AE＝CE となることを使い，直角三角形 ABE で三平方の定理を使う。',
          `CE＝$x$ cm とすると，AE＝CE＝$x$ cm，BE＝$(${w}-x)$ cm`, `△ABE で $(${w}-x)^{2}+${h}^{2}=x^{2}$`,
          `$${w * w}-${2 * w}x+x^{2}+${h * h}=x^{2}$ より $${2 * w}x=${w * w + h * h}$，$x=${x}$`];
        const af = 'AD ∥ BC だから ∠AFE＝∠FEC（錯角）。折り返したから ∠FEC＝∠FEA。よって ∠AFE＝∠AEF で，△AEF は二等辺三角形だから AF＝AE＝' + `${x} cm`;
        if (ask === 'CE') { ans = `${x} cm`; q += '線分 CE の長さを求めなさい。'; L.push(`よって CE＝${x} cm`); }
        else if (ask === 'BE') { ans = `${m} cm`; q += '線分 BE の長さを求めなさい。'; L.push(`BE＝$${w}-${x}=${m}$（cm）`); }
        else if (ask === 'S') {
          const S = X.mul(h).div(2); near(G2.area([A, E, Fp]), S.v * k * k, '△AEF');
          ans = `$${num(S)}$ cm²`; q += '重なった部分の △AEF（図の色のついた部分）の面積を求めなさい。';
          L.push(af, `AF を底辺とすると高さは AB＝${h} cm だから，△AEF＝$\\frac{1}{2}\\times ${x}\\times ${h}=${num(S)}$（cm²）`);
        } else {
          const dx = X.v - M.v, e2 = h * h + dx * dx; near(G2.dist(E, Fp), Math.sqrt(e2) * k, 'EF');
          ans = `$${sqTx(e2)}$ cm`; q += '折り目 EF の長さを求めなさい。';
          L.push(af, `F から BC に垂線 FK をひくと FK＝${h} cm，EK＝BK−BE＝AF−BE＝$${x}-${m}=${dx}$（cm）`, `△EFK で $EF=\\sqrt{${h}^{2}+${dx}^{2}}=${sqTx(e2)}$（cm）`);
        }
      } else {
        const [h, b, w] = r.pick(FOLD_C), fc = w - b, Y = F(h * h + fc * fc, 2 * h), EC = F(h).sub(Y), ask = r.pick(['DE', 'EC', 'S']), k = 7 / w;
        const A = [0, h * k], B = [0, 0], C = [w * k, 0], D = [w * k, h * k], Fp = [b * k, 0], E = [w * k, EC.v * k], Dm = G2.refl(D, A, E);
        near(Dm[0], Fp[0], '折り返し x'); near(Dm[1], Fp[1], '折り返し y'); near(G2.dist(A, Fp), w * k, 'AF＝AD'); near(G2.dist(E, Fp), Y.v * k, 'EF＝ED');
        chkEq(h * h + b * b, w * w, '三平方'); chkEq(EC.mul(EC).add(fc * fc), Y.mul(Y), '△ECF'); chkOk(EC.v > 0, 'E は CD 上');
        objs = [];
        if (ask === 'S') objs.push(DK.poly([E, Fp, C], [], 'gray', { w: 0.6 }));
        objs.push(DK.poly([A, B, C, E], [], 'none', { open: true }), DK.poly([A, Fp, E]), DK.seg(A, D, { dash: true, w: 1.1 }), DK.seg(D, E, { dash: true, w: 1.1 }),
          cPtG(A, 'A', [B, D, E, Fp]), cPtG(B, 'B', [A, C]), cPtG(C, 'C', [B, E]), cPtG(D, 'D', [A, E]), cPtG(E, 'E', [C, D, A, Fp]), cPtG(Fp, 'F', [B, C, A, E]),
          DK.dimAway(B, A, `${h} cm`, C), DK.dimAway(A, D, `${w} cm`, B, 1.0));
        q = `右の図のように，長方形 ABCD（AB＝${h} cm，AD＝${w} cm）を，頂点 A を通る線分 AE を折り目として折ったところ，頂点 D が辺 BC 上の点 F に重なりました（E は辺 CD 上の点）。`;
        L = ['【考え方】折り返した部分は，もとの部分と合同だから AF＝AD，EF＝ED。2 つの直角三角形 ABF，ECF で三平方の定理を使う。',
          `AF＝AD＝${w} cm だから，△ABF で $BF=\\sqrt{${w}^{2}-${h}^{2}}=\\sqrt{${b * b}}=${b}$（cm），FC＝$${w}-${b}=${fc}$（cm）`,
          `DE＝$y$ cm とすると EF＝$y$ cm，EC＝$(${h}-y)$ cm。△ECF で $(${h}-y)^{2}+${fc}^{2}=y^{2}$`,
          `$${h * h}-${2 * h}y+y^{2}+${fc * fc}=y^{2}$ より $${2 * h}y=${h * h + fc * fc}$，$y=${num(Y)}$`];
        if (ask === 'DE') { ans = `$${num(Y)}$ cm`; q += '線分 DE の長さを求めなさい。'; L.push(`よって DE＝${num(Y)} cm`); }
        else if (ask === 'EC') { ans = `$${num(EC)}$ cm`; q += '線分 EC の長さを求めなさい。'; L.push(`EC＝$${h}-${num(Y)}=${num(EC)}$（cm）`); }
        else {
          const S = EC.mul(fc).div(2); near(G2.area([E, Fp, C]), S.v * k * k, '△EFC');
          ans = `$${num(S)}$ cm²`; q += '△EFC（図の色のついた部分）の面積を求めなさい。';
          L.push(`EC＝$${h}-${num(Y)}=${num(EC)}$（cm）`, `△EFC＝$\\frac{1}{2}\\times ${fc}\\times ${num(EC)}=${num(S)}$（cm²）`);
        }
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 190) };
    } });

  /* ---- 角の二等分線と辺の比（面積を 2 通りに見る） ---- */
  T({ id: 'olym_zukei_bisector', unit: U, sub: SUB, level: 3, name: '角の二等分線と辺の比（面積の比を 2 通りに見る）', kw: KW + '角の二等分線 辺の比 面積の比 高さが等しい 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['bd', 'bd', 'area', 'ai', 'right']);
      let q, ans, L, objs;
      const lead = '【考え方】角の二等分線上の点は，角の 2 辺から等しい距離にある。△ABD と △ACD の面積の比を 2 通りに表す。';
      const sides = (Dp, c, b) => [`D から AB，AC までの距離は等しいから，AB，AC を底辺とみると △ABD：△ACD＝AB：AC＝${c}：${b}${gcd(c, b) > 1 ? '＝' + rat(c, b) : ''}`];
      /* ∠BAD＝∠DAC の印。X は AD 上で，ほかの線が AD と交わる点（その手前までに印をおさめる） */
      const angM = (A, B, C, Dp, X) => { const l = G2.dist(A, X || Dp); return [...mIn(A, B, Dp, '●', 0.55 * Math.min(G2.dist(A, B), l)), ...mIn(A, Dp, C, '●', 0.55 * Math.min(G2.dist(A, C), l))]; };
      if (v === 'right') {
        const [c, b] = tryUntil(() => [r.int(3, 15), r.int(3, 15)], ([c2, b2]) => c2 !== b2 && Math.max(c2, b2) <= 2.5 * Math.min(c2, b2) && nice(F(b2 * c2, b2 + c2)));
        const t = F(b * c, b + c), k = 6 / Math.max(b, c), A = [0, 0], B = [0, c * k], C = [b * k, 0], Dp = G2.inter(A, [1, 1], B, C);
        near(Dp[0], t.v * k, 'D から AB'); near(Dp[1], t.v * k, 'D から AC');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), DK.ra(A, B, C), TH(A, Dp), cPtG(Dp, 'D', [B, C, A]), ...angM(A, B, C, Dp),
          DK.dimAway(A, B, `${c} cm`, C), DK.dimAway(A, C, `${b} cm`, B),
          DK.ans(DK.seg(Dp, [0, Dp[1]], { dash: true, w: 1.2 })), DK.ans(DK.seg(Dp, [Dp[0], 0], { dash: true, w: 1.2 }))];
        q = `右の図の △ABC は ∠A＝90°，AB＝${c} cm，AC＝${b} cm の直角三角形です。∠A の二等分線と辺 BC の交点を D とするとき，点 D から辺 AB までの距離を求めなさい。`;
        ans = `$${num(t)}$ cm`;
        L = ['【考え方】角の二等分線上の点は，角の 2 辺から等しい距離にある。△ABC を △ABD と △ACD に分けて，面積で考える。',
          'D から AB，AC までの距離はどちらも同じで，これを $t$ cm とする', `△ABD＝$\\frac{1}{2}\\times ${c}\\times t$，△ACD＝$\\frac{1}{2}\\times ${b}\\times t$，△ABC＝$\\frac{1}{2}\\times ${c}\\times ${b}=${num(F(b * c, 2))}$`,
          `△ABD＋△ACD＝△ABC だから $\\frac{1}{2}\\times(${c}+${b})\\times t=${num(F(b * c, 2))}$`, `$t=${num(F(b * c, 2))}\\times 2\\div ${b + c}=${num(t)}$（cm）`];
      } else if (v === 'area') {
        const [c, b] = tryUntil(() => [r.int(4, 14), r.int(4, 14)], ([c2, b2]) => c2 !== b2 && Math.max(c2, b2) <= 2.2 * Math.min(c2, b2));
        const g = gcd(c, b), cc = c / g, bc = b / g, tot = cc + bc, S = tryUntil(() => tot * r.int(1, 40), (s) => s <= (b * c) / 2 && s >= 0.36 * b * c);
        const sinA = (2 * S) / (b * c), angA = r.chance(0.5) ? Math.asin(sinA) / RAD : 180 - Math.asin(sinA) / RAD, k = 6 / Math.max(b, c);
        const A = [0, 0], B = G2.pr(A, c * k, 0), C = G2.pr(A, b * k, angA), Dp = G2.lerp(B, C, cc / tot), res = (S * cc) / tot;
        okA(A, B, Dp, angA / 2, '二等分'); near(G2.area([A, B, C]), S * k * k, '面積'); near(G2.area([A, B, Dp]), res * k * k, '△ABD');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(A, Dp), cPtG(Dp, 'D', [B, C, A]), ...angM(A, B, C, Dp), DK.dimAway(A, B, `${c} cm`, C), DK.dimAway(A, C, `${b} cm`, B)];
        q = `右の図の △ABC は AB＝${c} cm，AC＝${b} cm で，面積は ${S} cm² です。∠A の二等分線と辺 BC の交点を D とするとき，△ABD の面積を求めなさい。`;
        ans = `${res} cm²`;
        L = [lead.replace('2 通りに表す', 'AB：AC で表す'), ...sides(Dp, c, b), `△ABD＋△ACD＝△ABC＝${S} cm² だから，△ABC を ${cc}：${bc} に分けたうちの ${cc} にあたる`,
          `△ABD＝$${S}\\times\\frac{${cc}}{${tot}}=${res}$（cm²）`];
      } else {
        const ai = v === 'ai';
        const [a, b, c] = tryUntil(() => [r.int(5, 15), r.int(4, 14), r.int(4, 14)], ([a2, b2, c2]) => {
          if (b2 === c2 || a2 >= b2 + c2 || b2 >= a2 + c2 || c2 >= a2 + b2) return false;
          const [A2, B2, C2] = triBy(a2, b2, c2, 1), an = angOf(A2, B2, C2); if (Math.min(...an) < 36 || Math.max(...an) > 105) return false;
          const bd = F(a2 * c2, b2 + c2); return ai ? nice(bd) && gcd(b2 + c2, a2) < b2 + c2 : bd.d <= 2;
        });
        const g = gcd(c, b), cc = c / g, bc = b / g, BD = F(a * cc, cc + bc), k = 6.5 / Math.max(a, b, c), [A, B, C] = triBy(a, b, c, k), Dp = G2.lerp(B, C, cc / (cc + bc));
        okA(A, B, Dp, G2.ang(A, Dp, C), '二等分'); near(G2.dist(B, Dp), BD.v * k, 'BD');
        const Ip = G2.inter(A, Dp, B, G2.add(B, G2.dir(G2.ang(B, A, C) / 2)));
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(A, Dp), ...angM(A, B, C, Dp, ai ? Ip : Dp), DK.dimAway(A, B, `${c} cm`, C), DK.dimAway(C, A, `${b} cm`, B), DK.dimAway(B, C, `${a} cm`, A, 0.8)];
        const base = [`D から AB，AC までの距離は等しいから，AB，AC を底辺とみると △ABD：△ACD＝AB：AC`,
          '高さ（A から BC までの距離）が共通だから，BD，DC を底辺とみると △ABD：△ACD＝BD：DC', `よって BD：DC＝AB：AC＝${c}：${b}${g > 1 ? '＝' + rat(c, b) : ''}`];
        if (!ai) {
          objs.push(cPtG(Dp, 'D', [B, C, A]));
          q = `右の図の △ABC は AB＝${c} cm，BC＝${a} cm，CA＝${b} cm です。∠A の二等分線と辺 BC の交点を D とするとき，線分 BD の長さを求めなさい。`;
          ans = `$${num(BD)}$ cm`;
          L = [lead, ...base, `$BD=${a}\\times\\frac{${cc}}{${cc + bc}}=${num(BD)}$（cm）`, '【注意】角の二等分線は，向かい合う辺を，となり合う 2 辺の比に分ける（BD：DC＝AB：AC）。'];
        } else {
          const gg = gcd(b + c, a), dd = BD.d, lb = 0.55 * Math.min(G2.dist(B, Ip), G2.dist(B, Dp));
          near(G2.dist(A, Ip) / G2.dist(Ip, Dp), (b + c) / a, 'AI：ID'); chkSame(rat(c * dd, BD.n), rat(b + c, a), 'BA：BD の整数化');
          objs.push(TH(B, Ip), cPtG(Dp, 'D', [B, C, A]), cPtG(Ip, 'I', [A, Dp, B]), ...mIn(B, A, Ip, '○', lb), ...mIn(B, Ip, C, '○', lb));
          q = `右の図の △ABC は AB＝${c} cm，BC＝${a} cm，CA＝${b} cm です。∠A の二等分線と辺 BC の交点を D，∠B の二等分線と線分 AD の交点を I とするとき，AI：ID を最も簡単な整数の比で表しなさい。`;
          ans = `AI：ID＝${rat(b + c, a)}`;
          L = ['【考え方】角の二等分線は，向かい合う辺を，となり合う 2 辺の比に分ける（角の二等分線上の点は角の 2 辺から等しい距離にあるので，面積の比を 2 通りに見るとわかる）。これを 2 回使う。',
            `∠A の二等分線 AD で BD：DC＝AB：AC＝${c}：${b}${g > 1 ? '＝' + rat(c, b) : ''}`, `$BD=${a}\\times\\frac{${cc}}{${cc + bc}}=${tx(BD)}$（cm）`,
            `△ABD で，BI は ∠ABD の二等分線だから AI：ID＝BA：BD＝$${c}:${tx(BD)}$`,
            (dd > 1 ? `$${c}:${tx(BD)}$ の両方に ${dd} をかけて $${c * dd}:${BD.n}$` : `$${c}:${BD.n}$`) + (gcd(c * dd, BD.n) > 1 ? `＝${rat(b + c, a)}` : '') + `。よって AI：ID＝${rat(b + c, a)}`];
        }
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 185) };
    } });

  /* ---- 三角形の中の 1 点と面積の比（3 つの三角形の面積の比を求める） ---- */
  T({ id: 'olym_zukei_ceva', unit: U, sub: SUB, level: 3, name: '三角形の中の 1 点と面積の比・線分の比', kw: KW + '面積の比 線分の比 高さが等しい三角形 チェバの定理 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['ap', 'bp', 'af', 'area']);
      /* P が辺に近すぎないように，3 つの三角形の面積はどれも全体の 14% 以上 */
      const [m, n, p, q2] = tryUntil(() => [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)], ([a1, a2, a3, a4]) => {
        const t1 = a1 * a4, t2 = a2 * a4, t3 = a1 * a3, s = t1 + t2 + t3;
        return gcd(a1, a2) === 1 && gcd(a3, a4) === 1 && !(a1 === a2 && a3 === a4) && a1 + a2 <= 7 && a3 + a4 <= 7 && Math.min(t1, t2, t3) >= 0.14 * s;
      });
      const B = [0, 0], C = [6, 0], A = [r.int(15, 45) / 10, r.int(42, 52) / 10], Dp = G2.lerp(B, C, m / (m + n)), E = G2.lerp(C, A, p / (p + q2)), P = G2.inter(A, Dp, B, E), Fp = G2.inter(C, P, A, B);
      const u0 = m * q2, v0 = n * q2, w0 = m * p, g = gcd(gcd(u0, v0), w0), u = u0 / g, vv = v0 / g, w = w0 / g, T3 = u + vv + w;
      const sAB = G2.area([A, B, P]), sAC = G2.area([A, C, P]), sBC = G2.area([B, C, P]), tot = G2.area([A, B, C]);
      near(sAB / tot, u / T3, '△ABP'); near(sAC / tot, vv / T3, '△ACP'); near(sBC / tot, w / T3, '△BCP');
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C']), TH(A, Dp), TH(B, E), cPtG(Dp, 'D', [B, C, A]), cPtG(E, 'E', [C, A, B])];
      const pre = `右の図の △ABC で，点 D は辺 BC 上，点 E は辺 CA 上にあり，BD：DC＝${m}：${n}，CE：EA＝${p}：${q2} です。AD と BE の交点を P とします。`;
      const L = ['【考え方】高さが等しい三角形の面積の比は，底辺の比になる。P と頂点を結んでできる △ABP，△BCP，△CAP の面積の比を求める。',
        `BD：DC＝${m}：${n} だから，△ABD：△ACD と △PBD：△PCD はどちらも ${m}：${n}。その差を考えて △ABP：△ACP＝${m}：${n}`,
        `同じように，CE：EA＝${p}：${q2} だから △BCP：△BAP＝${p}：${q2}`,
        `△ABP を $${m}\\times ${q2}=${u0}$ とすると △ACP＝$${n}\\times ${q2}=${v0}$，△BCP＝$${m}\\times ${p}=${w0}$。よって △ABP：△BCP：△CAP＝${rat3(u0, w0, v0)}`];
      let q, ans;
      if (v === 'ap') {
        near(G2.dist(A, P) / G2.dist(P, Dp), (u + vv) / w, 'AP：PD');
        objs.push(cPtG(P, 'P', [A, Dp, B, E]));
        q = 'AP：PD を最も簡単な整数の比で表しなさい。'; ans = `AP：PD＝${rat(u + vv, w)}`;
        L.push(`△ABP：△DBP＝AP：PD，△ACP：△DCP＝AP：PD だから，AP：PD＝（△ABP＋△ACP）：△BCP＝$(${u}+${vv}):${w}$＝${rat(u + vv, w)}`);
      } else if (v === 'bp') {
        near(G2.dist(B, P) / G2.dist(P, E), (u + w) / vv, 'BP：PE');
        objs.push(cPtG(P, 'P', [A, Dp, B, E]));
        q = 'BP：PE を最も簡単な整数の比で表しなさい。'; ans = `BP：PE＝${rat(u + w, vv)}`;
        L.push(`△BAP：△EAP＝BP：PE，△BCP：△ECP＝BP：PE だから，BP：PE＝（△BAP＋△BCP）：△CAP＝$(${u}+${w}):${vv}$＝${rat(u + w, vv)}`);
      } else if (v === 'af') {
        near(G2.dist(A, Fp) / G2.dist(Fp, B), vv / w, 'AF：FB');
        objs.push(TH(C, Fp), cPtG(Fp, 'F', [A, B, C]), cPtG(P, 'P', [A, Dp, B, E, C, Fp]));
        q = '直線 CP と辺 AB の交点を F とするとき，AF：FB を最も簡単な整数の比で表しなさい。'; ans = `AF：FB＝${rat(vv, w)}`;
        L.push(`△CAP と △CBP は辺 CP が共通で，A，B から直線 CF までの距離の比は AF：FB。よって AF：FB＝△CAP：△CBP＝${rat(vv, w)}`);
      } else {
        const S = tryUntil(() => T3 * r.int(1, 30), (s) => s >= 24 && s <= 180, 400), res = (S * w) / T3;
        objs.push(cPtG(P, 'P', [A, Dp, B, E]));
        q = `△ABC の面積が ${S} cm² のとき，△PBC の面積を求めなさい。`; ans = `${res} cm²`;
        L.push(`△PBC は △ABC の $\\frac{${w}}{${u}+${w}+${vv}}=\\frac{${w}}{${T3}}$ だから，$${S}\\times\\frac{${w}}{${T3}}=${res}$（cm²）`);
      }
      return { q: pre + q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.7, 200) };
    } });

  /* ---- 円の接線の長さ（三角形・四角形に接する円） ---- */
  T({ id: 'olym_zukei_tangent_len', unit: U, sub: SUB, level: 2, name: '円の外の点からひいた接線の長さは等しい（内接円）', kw: KW + '接線の長さ 内接円 接点 向かい合う辺の和 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['tri', 'tri', 'right', 'quad']);
      const lead = '【考え方】円の外の 1 点からその円にひいた 2 本の接線の長さは等しい。';
      let q, ans, L, objs;
      if (v === 'tri') {
        const [x, y, z] = tryUntil(() => [r.int(2, 9), r.int(2, 9), r.int(2, 9)], ([x2, y2, z2]) => {
          if (new Set([x2, y2, z2]).size < 3) return false;
          const [A2, B2, C2] = triBy(y2 + z2, z2 + x2, x2 + y2, 1); return Math.min(...angOf(A2, B2, C2)) >= 32;
        });
        const a = y + z, b = z + x, c = x + y, k = 6.5 / Math.max(a, b, c), [A, B, C] = triBy(a, b, c, k), per = a + b + c;
        const Ic = G2.mul(G2.add(G2.add(G2.mul(A, a), G2.mul(B, b)), G2.mul(C, c)), 1 / per), rho = Ic[1];
        const P = G2.lerp(B, C, y / a), Q = G2.lerp(C, A, z / b), R = G2.lerp(A, B, x / c);
        [P, Q, R].forEach((T0, i) => near(G2.dist(Ic, T0), rho, '接点 ' + i));
        near(G2.dist(Ic, G2.foot(Ic, C, A)), rho, '接する CA'); near(G2.dist(Ic, G2.foot(Ic, A, B)), rho, '接する AB');
        const ask = r.pick(['A', 'B', 'C']);
        const cfg = { A: { s: 'AR', t: x, p1: 'AR＝AQ', o1: ['BR＝BP', c], o2: ['CQ＝CP', b], opp: 'BC＝BP＋PC', on: a },
          B: { s: 'BP', t: y, p1: 'BP＝BR', o1: ['CP＝CQ', a], o2: ['AR＝AQ', c], opp: 'CA＝CQ＋QA', on: b },
          C: { s: 'CQ', t: z, p1: 'CQ＝CP', o1: ['AQ＝AR', b], o2: ['BP＝BR', a], opp: 'AB＝AR＋RB', on: c } }[ask];
        /* 接点の名前は円の中心から外向き（辺の外がわ）に置く。辺の長さの文字は接点から遠いほうへずらす */
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), DK.circ(Ic, rho, { w: 1.3 }),
          ...[[P, 'P'], [Q, 'Q'], [R, 'R']].map(([T0, s]) => DK.pt(T0, s, G2.deg(Ic, T0), { dot: true, pd: 12 })),
          DK.dimAway(B, C, `${a} cm`, A, 1.1, { at: y / a < 0.5 ? 0.75 : 0.25 }), DK.dimAway(C, A, `${b} cm`, B, 1.0, { at: z / b < 0.5 ? 0.75 : 0.25 }), DK.dimAway(A, B, `${c} cm`, C, 1.0, { at: x / c < 0.5 ? 0.75 : 0.25 })];
        q = `右の図のように，AB＝${c} cm，BC＝${a} cm，CA＝${b} cm の △ABC の 3 辺 BC，CA，AB に，円がそれぞれ点 P，Q，R で接しています。線分 ${cfg.s} の長さを求めなさい。`;
        ans = `${cfg.t} cm`;
        L = [lead + '（AR＝AQ，BR＝BP，CP＝CQ）', `${cfg.p1}＝$x$ cm とすると，${cfg.o1[0]}＝$(${cfg.o1[1]}-x)$ cm，${cfg.o2[0]}＝$(${cfg.o2[1]}-x)$ cm`,
          `${cfg.opp} だから $(${cfg.o1[1]}-x)+(${cfg.o2[1]}-x)=${cfg.on}$`, `$2x=${cfg.o1[1]}+${cfg.o2[1]}-${cfg.on}=${2 * cfg.t}$ より $x=${cfg.t}$`, `よって ${cfg.s}＝${cfg.t} cm`];
      } else if (v === 'right') {
        const [p, qq, c] = r.pick(scaled(30).filter(([x2, y2, z2]) => z2 >= 5 && Math.max(x2, y2) <= 2.6 * Math.min(x2, y2))), rr = (p + qq - c) / 2, k = 6 / Math.max(p, qq);
        const C = [0, 0], B = [p * k, 0], A = [0, qq * k], O = [rr * k, rr * k];
        near(G2.dist(O, G2.foot(O, A, B)), rr * k, '内接円');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C']), DK.ra(C, A, B), DK.circ(O, rr * k, { w: 1.3 }), DK.dimAway(C, B, `${p} cm`, A), DK.dimAway(A, C, `${qq} cm`, B), DK.dimAway(A, B, `${c} cm`, C),
          DK.ans(DK.seg(O, [rr * k, 0], { w: 1.1 })), DK.ans(DK.seg(O, [0, rr * k], { w: 1.1 }))];
        q = `右の図の △ABC は ∠C＝90° の直角三角形で，AB＝${c} cm，BC＝${p} cm，CA＝${qq} cm です。この三角形の 3 辺に接する円の半径を求めなさい。`;
        ans = `${rr} cm`;
        L = [lead + 'また，接線は接点を通る半径に垂直。', `円の中心を O，BC，CA，AB との接点を P，Q，R，半径を $r$ cm とする。OP⊥BC，OQ⊥CA，∠C＝90°，OP＝OQ だから，四角形 OPCQ は正方形で CP＝CQ＝$r$`,
          `BR＝BP＝$(${p}-r)$ cm，AR＝AQ＝$(${qq}-r)$ cm`, `AB＝BR＋RA だから $(${p}-r)+(${qq}-r)=${c}$`, `$2r=${p}+${qq}-${c}=${2 * rr}$ より $r=${rr}$（cm）`];
      } else {
        const t = tryUntil(() => [r.int(2, 8), r.int(2, 8), r.int(2, 8), r.int(2, 8)], (t2) => {
          let lo = 0.05, hi = 200; const f = (rho) => t2.reduce((s, x) => s + Math.atan(x / rho), 0) - Math.PI;
          for (let i = 0; i < 80; i++) { const md = (lo + hi) / 2; if (f(md) > 0) lo = md; else hi = md; }
          t2.rho = (lo + hi) / 2; return t2.every((x) => { const al = Math.atan(x / t2.rho) / RAD; return al >= 27 && al <= 63; }) && new Set([t2[0] + t2[1], t2[1] + t2[2], t2[2] + t2[3], t2[3] + t2[0]]).size >= 3;
        });
        const rho = t.rho, al = t.map((x) => Math.atan(x / rho) / RAD);
        let ph = 135 - al[0]; const V = [];
        al.forEach((a1, i) => { V.push(G2.pr([0, 0], Math.hypot(rho, t[i]), ph + a1)); ph += 2 * a1; });
        near(ph - (135 - al[0]), 360, '一周');
        const [A, B, C, D] = V, AB = t[0] + t[1], BC = t[1] + t[2], CD = t[2] + t[3], DA = t[3] + t[0];
        [[A, B, AB], [B, C, BC], [C, D, CD], [D, A, DA]].forEach(([p1, p2, s]) => { near(G2.dist(p1, p2), s, '辺'); near(G2.dist([0, 0], G2.foot([0, 0], p1, p2)), rho, '接する'); });
        const per = r.chance(0.35);
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), DK.circ([0, 0], rho, { w: 1.3 }), DK.dimAway(A, B, `${AB} cm`, C), DK.dimAway(C, D, `${CD} cm`, A)];
        L = [lead, '頂点 A，B，C，D から接点までの長さを，それぞれ $a$，$b$，$c$，$d$ cm とすると AB＝$a+b$，BC＝$b+c$，CD＝$c+d$，DA＝$d+a$',
          'だから AB＋CD＝$a+b+c+d$＝DA＋BC（向かい合う辺の長さの和は等しい）'];
        if (per) {
          ans = `${2 * (AB + CD)} cm`;
          q = `右の図のように，四角形 ABCD の 4 つの辺に円が接しています。AB＝${AB} cm，CD＝${CD} cm のとき，四角形 ABCD の周の長さを求めなさい。`;
          L.push(`周の長さは（AB＋CD）＋（DA＋BC）＝（AB＋CD）×2`, `$(${AB}+${CD})\\times 2=${2 * (AB + CD)}$（cm）`);
        } else {
          objs.push(DK.dimAway(B, C, `${BC} cm`, A));
          ans = `${DA} cm`;
          q = `右の図のように，四角形 ABCD の 4 つの辺に円が接しています。AB＝${AB} cm，BC＝${BC} cm，CD＝${CD} cm のとき，辺 DA の長さを求めなさい。`;
          L.push(`DA＝AB＋CD−BC＝$${AB}+${CD}-${BC}=${DA}$（cm）`);
        }
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 185) };
    } });

  /* ---- 円にぴったり入る正十二角形の面積（中心角 30° の二等辺三角形 12 個） ---- */
  T({ id: 'olym_zukei_dodeca', unit: U, sub: SUB, level: 2, name: '円にぴったり入る正十二角形の面積（30° の直角三角形を使う）', kw: KW + '正十二角形 面積 円 半径 中心角 30° 正三角形の半分 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['area', 'part', 'sq', 'diag']), Rf = 2.8, O = [0, 0], NM = 'ABCDEFGHIJKL'.split('');
      const V = NM.map((_, i) => G2.pr(O, Rf, 90 - 30 * i)), Hf = G2.foot(V[1], O, V[0]);
      near(G2.area(V), 3 * Rf * Rf, '正十二角形＝3r²'); near(G2.area([O, V[0], V[1]]), (Rf * Rf) / 4, '△OAB＝r²÷4'); near(G2.dist(V[1], Hf), Rf / 2, 'BH＝r÷2'); okA(O, V[0], V[1], 30, '中心角');
      const lead = '【考え方】中心 O と 12 個の頂点を結ぶと，合同な二等辺三角形が 12 個できる。その 1 つ △OAB の面積を，OA を底辺として求める。';
      const step = (rs, hn, ts) => [`∠AOB＝$360°\\div 12=30°$。B から OA に垂線 BH をひくと，△OBH は 30°，60°，90° の直角三角形（正三角形を半分にした形）だから BH＝OB÷2＝$${hn}$（cm）`,
        `△OAB＝$\\frac{1}{2}\\times ${rs}\\times ${hn}=${ts}$（cm²）`];
      /* 解答の図：12 本の半径と BH（赤） */
      const aux = [...V.map((p) => DK.ans(DK.seg(O, p, { w: 1 }))), DK.ans(DK.seg(V[1], Hf, { dash: true, w: 1.2 })), DK.ans(DK.ra(Hf, V[1], O)), DK.ans(DK.pt(Hf, 'H', 180, { pd: 11 }))];
      let q, ans, L, objs;
      if (v === 'sq') {
        const Q = 2 * r.int(5, 60), r2 = Q / 2, res = F(3 * Q, 2);
        objs = [DK.poly(V), DK.poly([V[0], V[3], V[6], V[9]], [], 'none', { w: 1.3 }), ...V.map((p, i) => DK.pt(p, NM[i], 90 - 30 * i, { pd: 13 })), DK.ans(DK.pt(O, 'O', 'se', { dot: true })), ...aux];
        q = `右の図の正十二角形 ABCDEFGHIJKL で，4 つの頂点 A，D，G，J を結ぶと正方形ができます。この正方形の面積が ${Q} cm² のとき，正十二角形の面積を求めなさい。`;
        ans = `$${num(res)}$ cm²`;
        L = ['【考え方】正十二角形の頂点は，すべて中心 O から同じ距離（半径 $r$ cm とする）にある。正十二角形の面積と正方形の面積を，どちらも $r$ で表す。',
          `正方形 ADGJ の対角線 AG，DJ は，どちらも直径で $2r$ cm。正方形の面積は $2r\\times 2r\\div 2=2\\times r\\times r$ だから $r\\times r=${Q}\\div 2=${r2}$`,
          '中心 O と 12 個の頂点を結ぶと，合同な二等辺三角形が 12 個できる。∠AOB＝$360°\\div 12=30°$',
          'B から OA に垂線 BH をひくと，△OBH は 30°，60°，90° の直角三角形（正三角形を半分にした形）だから BH＝$r\\div 2$。△OAB＝$\\frac{1}{2}\\times r\\times\\frac{r}{2}=r\\times r\\div 4$',
          `正十二角形の面積は $r\\times r\\div 4\\times 12=3\\times r\\times r=3\\times ${r2}=${num(res)}$（cm²）`];
      } else {
        const rr = v === 'diag' ? r.int(2, 12) : r.int(2, 15), tot = 3 * rr * rr, hs = num(F(rr, 2)), ts = num(F(rr * rr, 4));
        objs = [DK.poly(V), DK.pt(O, 'O', v === 'diag' ? 'e' : 's', { dot: true })];
        /* part：正十二角形から正方形 ADGJ を除いた部分（色）＝ 3r²−2r² */
        const SQ = [V[0], V[3], V[6], V[9]];
        if (v === 'part') { near(G2.area(V) - G2.area(SQ), Rf * Rf, '色の部分＝r²'); objs.unshift(DK.circ(O, Rf, { w: 1.2 }), DK.poly(V, [], 'gray', { w: 0.1 }), DK.poly(SQ, [], 'white', { w: 1.4 })); objs.push(...[0, 3, 6, 9].map((i) => DK.pt(V[i], NM[i], 90 - 30 * i, { pd: 13 }))); }
        else if (v === 'area') objs.unshift(DK.circ(O, Rf, { w: 1.2 }));
        if (v === 'diag') {
          objs.push(TH(V[6], V[0]), DK.pt(V[0], 'A', 90, { pd: 13 }), DK.pt(V[6], 'G', 270, { pd: 13 }), DK.dimTo(V[6], V[0], `${2 * rr} cm`, V[9], 0.6), DK.ans(DK.pt(V[1], 'B', 60, { pd: 13 })));
          q = `右の図の正十二角形で，いちばん長い対角線 AG の長さは ${2 * rr} cm です。この正十二角形の面積を求めなさい。`;
          L = [lead, `いちばん長い対角線 AG は，正十二角形がぴったり入る円の直径だから，半径は OA＝$${2 * rr}\\div 2=${rr}$（cm）`];
        } else {
          objs.push(TH(O, V[0]), DK.dimTo(O, V[0], `${rr} cm`, V[11], 0.6));
          if (v === 'area') objs.push(DK.ans(DK.pt(V[0], 'A', 90, { pd: 13 })));
          objs.push(DK.ans(DK.pt(V[1], 'B', 60, { pd: 13 })));
          q = `右の図のように，半径 ${rr} cm の円に，正十二角形がぴったり入っています（頂点がすべて円周上にあります）。`;
          L = [lead, `OA＝OB＝${rr} cm（円の半径）`];
        }
        objs.push(...aux);
        L.push(...step(rr, hs, ts), `正十二角形の面積は $${ts}\\times 12=${tot}$（cm²）`);
        if (v === 'part') {
          q += '正十二角形の頂点を順に A，B，C，…，L とし，4 つの頂点 A，D，G，J を結んで正方形をつくります。正十二角形から正方形を除いた部分（図の色のついた部分）の面積を求めなさい。';
          ans = `${rr * rr} cm²`;
          L.push(`正方形 ADGJ の対角線 AG，DJ はどちらも直径で $${2 * rr}$ cm だから，正方形の面積は $${2 * rr}\\times ${2 * rr}\\div 2=${2 * rr * rr}$（cm²）`, `色のついた部分は $${tot}-${2 * rr * rr}=${rr * rr}$（cm²）`);
        } else {
          if (v === 'area') q += 'この正十二角形の面積を求めなさい。';
          ans = `${tot} cm²`;
          L.push('【注意】半径 $r$ の円にぴったり入る正十二角形の面積は，いつも $3\\times r\\times r$ になる。');
        }
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 200) };
    } });

  /* ---- 方眼の交点を結んだ図形の面積（囲む長方形からまわりの直角三角形をひく） ---- */
  T({ id: 'olym_zukei_pick', unit: U, sub: SUB, level: 2, name: '方眼の交点を結んだ図形の面積（囲む長方形からひく・ピックの定理）', kw: KW + '方眼 格子点 面積 長方形 直角三角形 ピックの定理 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const W = r.int(5, 8), H = r.int(4, 6), kind = r.pick(['quad', 'quad', 'tri']);
      /* 長方形のまわりを左下から反時計まわりに進んだ長さ（頂点の並べかえと，間にある長方形の角を調べるため） */
      const tOf = (p) => (p[1] === 0 ? p[0] : p[0] === W ? W + p[1] : p[1] === H ? 2 * W + H - p[0] : 2 * W + 2 * H - p[1]);
      const CORN = [[0, 0, 0], [W, 0, W], [W, H, W + H], [0, H, 2 * W + H]], PER = 2 * W + 2 * H;
      let P;
      if (kind === 'quad') P = [[r.int(1, W - 1), 0], [W, r.int(1, H - 1)], [r.int(1, W - 1), H], [0, r.int(1, H - 1)]];
      else { const fx = r.chance(0.5), fy = r.chance(0.5); P = [[0, r.int(1, H - 1)], [r.int(1, W - 1), 0], [W, H]].map(([x, y]) => [fx ? W - x : x, fy ? H - y : y]); }
      P.sort((p, q2) => tOf(p) - tOf(q2));
      /* 名前は，いちばん上の辺の左にある頂点から反時計まわり（A は左上のほう） */
      const st = P.reduce((bi, p, i) => (p[1] > P[bi][1] || (p[1] === P[bi][1] && p[0] < P[bi][0]) ? i : bi), 0);
      P = P.slice(st).concat(P.slice(0, st));
      const n = P.length, NMS = 'ABCD'.slice(0, n).split(''), nm = NMS.join('');
      /* まわりの直角三角形（となり合う頂点の間に長方形の角が 1 つ） */
      const tris = [];
      for (let i = 0; i < n; i++) {
        const p = P[i], q2 = P[(i + 1) % n], t1 = tOf(p), t2 = tOf(q2) > t1 ? tOf(q2) : tOf(q2) + PER;
        const cs2 = CORN.filter((c) => (c[2] > t1 && c[2] < t2) || (c[2] + PER > t1 && c[2] + PER < t2));
        chkOk(cs2.length <= 1, '角は 1 つまで');
        if (cs2.length === 1) { const dx = Math.abs(p[0] - q2[0]), dy = Math.abs(p[1] - q2[1]); if (dx * dy > 0) { tris.push([dx, dy]); near(G2.area([p, [cs2[0][0], cs2[0][1]], q2]), (dx * dy) / 2, '直角三角形'); } }
      }
      const S2 = 2 * W * H - tris.reduce((s, [dx, dy]) => s + dx * dy, 0), S = F(S2, 2);
      near(G2.area(P), S.v, '面積（座標）');
      /* ピックの定理で確かめる：内部の点 i，周上の点 b を 1 つずつ数える */
      let ii = 0, bb = 0;
      for (let x = 0; x <= W; x++) for (let y = 0; y <= H; y++) {
        const cr = P.map((p, k) => { const q2 = P[(k + 1) % n]; return (q2[0] - p[0]) * (y - p[1]) - (q2[1] - p[1]) * (x - p[0]); });
        const on = P.some((p, k) => { const q2 = P[(k + 1) % n]; return cr[k] === 0 && x >= Math.min(p[0], q2[0]) && x <= Math.max(p[0], q2[0]) && y >= Math.min(p[1], q2[1]) && y <= Math.max(p[1], q2[1]); });
        if (on) bb++; else if (cr.every((c) => c > 0)) ii++;
      }
      chkEq(F(2 * ii + bb - 2, 2), S, 'ピックの定理'); chkEq(bb, P.reduce((s, p, k) => { const q2 = P[(k + 1) % n]; return s + gcd(Math.abs(q2[0] - p[0]), Math.abs(q2[1] - p[1])); }, 0), '周上の点');
      const shape = n === 3 ? '三角形' : '四角形', triL = tris.map(([dx, dy]) => `$${dx}\\times ${dy}\\div 2=${num(F(dx * dy, 2))}$`).join('，');
      const sumT = tris.reduce((s, [dx, dy]) => s.add(F(dx * dy, 2)), F(0));
      const objs = [DK.poly(P, NMS, 'soft')];
      const q = `右の図は，1 目もりが 1 cm の方眼に，頂点がどれも方眼の線の交点にある${shape} ${nm} をかいたものです。${shape} ${nm} の面積を求めなさい。`;
      const L = ['【考え方】図形をぴったり囲む長方形をかき，その面積から，まわりにできる直角三角形の面積をひく。',
        `囲む長方形の面積は $${W}\\times ${H}=${W * H}$（cm²）`, `まわりの直角三角形は ${triL}（cm²）で，合わせて ${num(sumT)} cm²`,
        `${shape} ${nm} の面積は $${W * H}-${num(sumT)}=${num(S)}$（cm²）`,
        `【注意】図形の内部にある交点の数 $i$ と，辺の上にある交点の数 $b$ から，面積＝$i+b\\div 2-1$ と求めることもできる（ピックの定理）。この図では $${ii}+${bb}\\div 2-1=${num(S)}$`];
      return { q, a: `$${num(S)}$ cm²`, e: L.join('\n'), fig: DK.fig(W, H, Math.min(26, Math.floor(200 / W)), objs, { grid: true }) };
    } });

  /* ---- 四角形を 4 つの三角形に分けたときの面積（平行線と面積・面積の比） ---- */
  T({ id: 'olym_zukei_quad_area', unit: U, sub: SUB, level: 2, name: '四角形を 4 つの三角形に分けたときの面積（平行線と面積・面積の比）', kw: KW + '平行四辺形 台形 対角線 面積 平行線と面積 面積の比 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['para', 'diag', 'trap', 'trap']);
      let q, ans, L, objs;
      if (v === 'para') {
        /* P が平行四辺形のまん中（対角線の交点）から離れるように，面積は半分の 0.25〜0.38 倍か 0.62〜0.75 倍 */
        const T2 = r.int(16, 45), off = (x) => Math.abs(x / T2 - 0.5) >= 0.12 && Math.abs(x / T2 - 0.5) <= 0.25;
        const a = tryUntil(() => r.int(1, T2 - 1), off), b = tryUntil(() => r.int(1, T2 - 1), (x) => off(x) && x !== a && x !== T2 - a);
        const w = 6, h = r.int(30, 38) / 10, s = r.int(12, 22) / 10, B = [0, 0], C = [w, 0], A = [s, h], D = [s + w, h], P = [(b * w + s * a) / T2, (h * a) / T2], S = w * h;
        near(G2.area([P, B, C]), (S * a) / (2 * T2), '△PBC'); near(G2.area([P, A, B]), (S * b) / (2 * T2), '△PAB'); near(G2.area([P, C, D]), (S * (T2 - b)) / (2 * T2), '△PCD'); near(G2.area([P, D, A]), (S * (T2 - a)) / (2 * T2), '△PDA');
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), TH(P, A), TH(P, B), TH(P, C), TH(P, D), cPtG(P, 'P', [A, B, C, D])];
        q = `右の図の平行四辺形 ABCD の内部に点 P があります。△PAB＝${b} cm²，△PBC＝${a} cm²，△PCD＝${T2 - b} cm² のとき，△PDA の面積を求めなさい。`;
        ans = `${T2 - a} cm²`;
        L = ['【考え方】平行四辺形の向かい合う辺は平行だから，P から向かい合う 2 辺までの距離の和は，いつも平行四辺形の高さに等しい。',
          'BC，AD を底辺とみると，△PBC＋△PDA＝$\\frac{1}{2}\\times$BC×（P から BC，AD までの距離の和）＝$\\frac{1}{2}\\times$BC×（高さ）＝（平行四辺形の面積の半分）',
          'AB，DC を底辺とみると，同じように △PAB＋△PCD も平行四辺形の面積の半分',
          `よって △PBC＋△PDA＝△PAB＋△PCD＝$${b}+${T2 - b}=${T2}$（cm²）`, `△PDA＝$${T2}-${a}=${T2 - a}$（cm²）`];
      } else if (v === 'diag') {
        const [a1, b1, c1, d1] = tryUntil(() => [r.int(1, 5), r.int(1, 5), r.int(1, 5), r.int(1, 5)], ([p, q2, s, t]) => p !== q2 && s !== t && gcd(p, q2) === 1 && gcd(s, t) === 1 && Math.max(p, q2) <= 3 * Math.min(p, q2) && Math.max(s, t) <= 3 * Math.min(s, t));
        const m = r.int(1, 4), AOB = m * a1 * c1, BOC = m * b1 * c1, COD = m * b1 * d1, DOA = m * a1 * d1;
        const al = r.int(-10, 10), ga = r.int(-20, 20), La = 3.2 / Math.max(a1, b1), Lb = 2.5 / Math.max(c1, d1), O = [0, 0];
        const A = G2.pr(O, a1 * La, 180 + al), C = G2.pr(O, b1 * La, al), B = G2.pr(O, c1 * Lb, 270 + ga), D = G2.pr(O, d1 * Lb, 90 + ga);
        const s0 = G2.area([A, O, B]) / AOB; near(G2.area([B, O, C]), s0 * BOC, '△BOC'); near(G2.area([C, O, D]), s0 * COD, '△COD'); near(G2.area([D, O, A]), s0 * DOA, '△DOA');
        chkEq(F(BOC * DOA, AOB), COD, '比から');
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), TH(A, C), TH(B, D), cPtG(O, 'O', [A, B, C, D])];
        q = `右の図の四角形 ABCD で，対角線 AC，BD の交点を O とします。△AOB＝${AOB} cm²，△BOC＝${BOC} cm²，△DOA＝${DOA} cm² のとき，△COD の面積を求めなさい。`;
        ans = `${COD} cm²`;
        L = ['【考え方】高さが等しい三角形の面積の比は，底辺の比に等しい。',
          '△AOB と △BOC は，OA，OC を底辺とみると高さ（B から AC までの距離）が等しいから △AOB：△BOC＝OA：OC',
          '△DOA と △COD も同じように，高さ（D から AC までの距離）が等しいから △DOA：△COD＝OA：OC',
          `よって △AOB：△BOC＝△DOA：△COD で，${AOB}：${BOC}＝${DOA}：△COD`, `△COD＝$${BOC}\\times ${DOA}\\div ${AOB}=${COD}$（cm²）`];
      } else {
        const [a1, b1] = tryUntil(() => [r.int(1, 4), r.int(2, 6)], ([p, q2]) => p < q2 && q2 <= 3 * p && gcd(p, q2) === 1), m = r.int(1, 5), AOD = m * a1 * a1, AOB = m * a1 * b1, BOC = m * b1 * b1, all = m * (a1 + b1) * (a1 + b1);
        const w = 6.4, h = r.int(28, 36) / 10, top = (w * a1) / b1, x0 = (w - top) / 2 + r.int(-6, 6) / 10, B = [0, 0], C = [w, 0], A = [x0, h], D = [x0 + top, h], O = G2.inter(A, C, B, D);
        const s0 = G2.area([A, O, D]) / AOD; near(G2.area([A, O, B]), s0 * AOB, '△AOB'); near(G2.area([C, O, D]), s0 * AOB, '△COD'); near(G2.area([B, O, C]), s0 * BOC, '△BOC');
        const askAll = r.chance(0.5);
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), TH(A, C), TH(B, D), cPtG(O, 'O', [A, B, C, D])];
        q = `右の図の四角形 ABCD は AD∥BC の台形で，対角線 AC，BD の交点を O とします。△AOD＝${AOD} cm²，△AOB＝${AOB} cm² のとき，${askAll ? '台形 ABCD' : '△BOC'} の面積を求めなさい。`;
        ans = `${askAll ? all : BOC} cm²`;
        L = ['【考え方】AD∥BC だから，BC を底辺とする △ABC と △DBC は高さが等しく，面積が等しい。また，高さが等しい三角形の面積の比は底辺の比になる。',
          `△ABC と △DBC から，共通な △OBC をひくと △AOB＝△COD＝${AOB} cm²`,
          `△AOD と △COD は，OA，OC を底辺とみると高さが等しいから OA：OC＝△AOD：△COD＝${AOD}：${AOB}＝${rat(AOD, AOB)}`,
          `△AOB と △BOC も OA，OC を底辺とみると高さが等しいから △AOB：△BOC＝${a1}：${b1}。△BOC＝$${AOB}\\times ${b1}\\div ${a1}=${BOC}$（cm²）`];
        if (askAll) L.push(`台形 ABCD＝△AOD＋△AOB＋△COD＋△BOC＝$${AOD}+${AOB}+${AOB}+${BOC}=${all}$（cm²）`);
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.7, 200) };
    } });

  /* ---- 折れ線の長さの最小（対称な点をとって一直線にする） ---- */
  T({ id: 'olym_zukei_reflect', unit: U, sub: SUB, level: 3, name: '折れ線の長さをいちばん短くする（対称な点をとる）', kw: KW + '最短距離 対称な点 折れ線 三平方の定理 特別な直角三角形 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['river', 'river', 'hp', 'angle', 'angle']);
      let q, ans, L, objs;
      if (v === 'river' || v === 'hp') {
        /* A，B は直線 ℓ の同じ側。AH＝a，BK＝b，HK＝d。(a＋b，d) が直角三角形の 2 辺になる組 */
        const [s, d, len] = r.pick(scaled(30).filter(([x, y]) => x >= 4 && x <= 18 && y >= 4 && y <= 24 && y / x <= 2.6 && x / y <= 1.6)), a = tryUntil(() => r.int(1, s - 1), (x) => 2 * x !== s && x >= s / 5 && x <= (4 * s) / 5), b = s - a;
        const k = 6 / Math.max(d, s), H = [0, 0], K = [d * k, 0], A = [0, a * k], B = [d * k, b * k], A2 = [0, -a * k], P = G2.inter(A2, B, H, K);
        near(G2.dist(A2, B), len * k, "A'B"); near(G2.dist(A, P) + G2.dist(P, B), len * k, 'AP＋PB'); near(P[0], ((d * a) / s) * k, 'HP');
        for (let i = -10; i <= 30; i++) { const X = [(i / 20) * d * k, 0]; chkOk(G2.dist(A, X) + G2.dist(X, B) >= len * k - 1e-9, '最小'); }
        objs = [DK.seg([-0.8, 0], [d * k + 2, 0], { w: 1.4 }), DK.txt([d * k + 1.85, -0.4], 'ℓ', { sz: 15 }), DK.pt(A, 'A', 'n', { dot: true }), DK.pt(B, 'B', 'n', { dot: true }),
          DK.seg(A, H, { dash: true, w: 1 }), DK.seg(B, K, { dash: true, w: 1 }), DK.ra(H, A, K), DK.ra(K, B, H), DK.pt(H, 'H', 'sw'), DK.pt(K, 'K', 'se'),
          DK.dimTo(H, A, `${a} cm`, [-3, 0], 0.6), DK.dimTo(K, B, `${b} cm`, [d * k + 3, 0], 0.6), DK.dimAway(H, K, `${d} cm`, A, 1.1, { at: a / s < 0.5 ? 0.72 : 0.28 }),
          DK.ans(DK.pt(A2, 'A′', 'w', { dot: true })), DK.ans(DK.seg(A2, B, { dash: true, w: 1.2 })), DK.ans(DK.seg(A, P, { w: 1.2 })), DK.ans(DK.seg(H, A2, { dash: true, w: 1 })), DK.ans(DK.pt(P, 'P', 'n'))];
        const pre = `右の図のように，直線 ℓ の同じ側に 2 点 A，B があり，A，B から ℓ にひいた垂線を AH，BK とすると AH＝${a} cm，BK＝${b} cm，HK＝${d} cm です。ℓ 上に点 P をとり，AP＋PB がいちばん短くなるようにします。`;
        L = ['【考え方】ℓ について A と対称な点 A′ をとると AP＝A′P。AP＋PB＝A′P＋PB は，A′，P，B が一直線に並ぶときにいちばん短くなる（解答の図）。'];
        if (v === 'river') {
          q = pre + 'そのときの AP＋PB の長さを求めなさい。'; ans = `${len} cm`;
          L.push(`A′ は ℓ の下で HA′＝${a} cm。A′ を通り ℓ に平行な直線と，BK の延長との交点を M とすると，△A′MB は直角三角形`,
            `A′M＝HK＝${d} cm，MB＝MK＋KB＝$${a}+${b}=${s}$（cm）`, `三平方の定理より $A'B=\\sqrt{${d}^{2}+${s}^{2}}=\\sqrt{${d * d + s * s}}=${len}$（cm）`, `よって AP＋PB のいちばん短い長さは ${len} cm`);
        } else {
          const hp = F(d * a, s);
          q = pre + 'そのときの線分 HP の長さを求めなさい。'; ans = `$${num(hp)}$ cm`;
          L.push('A′H と BK はどちらも ℓ に垂直だから平行。∠A′HP＝∠BKP＝90°，∠A′PH＝∠BPK（対頂角）で，△A′HP∽△BKP',
            `相似比は A′H：BK＝${a}：${b} だから HP：PK＝${rat(a, b)}`, `HP＝$${d}\\times\\frac{${a}}{${a}+${b}}=${num(hp)}$（cm）`);
        }
      } else {
        /* ∠XOY＝θ の内部の点 P。OX 上の Q，OY 上の R で，△PQR の周の長さの最小 */
        const th = r.pick([30, 45, 60]), d = r.int(3, 12), k = 3.2 / d, ph = th * r.int(35, 65) / 100, O = [0, 0], P = G2.pr(O, d * k, ph);
        const X0 = [1, 0], Y0 = G2.dir(th), P1 = G2.refl(P, O, X0), P2 = G2.refl(P, O, Y0), Q = G2.inter(P1, P2, O, X0), R = G2.inter(P1, P2, O, Y0);
        const mn = G2.dist(P1, P2), per = (q0, r0) => G2.dist(P, q0) + G2.dist(q0, r0) + G2.dist(r0, P);
        chkOk(Q[0] > 0.3 && G2.len(R) > 0.3 && R[0] * Y0[0] + R[1] * Y0[1] > 0, 'Q，R は半直線の上'); near(per(Q, R), mn, '周＝P1P2'); near(mn, 2 * d * k * sn(th), 'P1P2＝2·OP·sinθ');
        const lq = G2.len(Q), lr = G2.len(R);
        [-0.3, -0.1, 0.1, 0.3].forEach((e1) => [-0.3, 0, 0.3].forEach((e2) => chkOk(per(G2.mul(X0, lq + e1), G2.mul(Y0, lr + e2)) >= mn - 1e-9, '最小')));
        const ex = Math.max(5, lq + 1, lr + 1), X = G2.mul(X0, ex), Y = G2.mul(Y0, ex);
        const res = { 30: [`${d}`, `${d} cm`, '△OP′P″ は 1 つの角が 60° の二等辺三角形，つまり正三角形だから P′P″＝OP′'], 45: [`${d}\\sqrt{2}`, null, '△OP′P″ は直角二等辺三角形だから P′P″＝OP′×$\\sqrt{2}$'], 60: [`${d}\\sqrt{3}`, null, '△OP′P″ は頂角 120° の二等辺三角形。O から P′P″ に垂線 OM をひくと，△OP′M は 30°，60°，90° の直角三角形で P′M＝OP′×$\\frac{\\sqrt{3}}{2}$，P′P″＝P′M×2＝OP′×$\\sqrt{3}$'] }[th];
        objs = [DK.seg(O, X), DK.seg(O, Y), DK.pt(O, 'O', th === 30 ? 's' : 'sw'), DK.pt(X, 'X', 'e'), DK.pt(Y, 'Y', th === 30 ? 'ne' : 'n'), ...aL(O, X, Y, `${th}°`, 0.8), DK.pt(P, 'P', 'n', { dot: true }),
          DK.ans(DK.pt(P1, 'P′', 's', { dot: true })), DK.ans(DK.pt(P2, 'P″', 'w', { dot: true })), DK.ans(DK.seg(P1, P2, { dash: true, w: 1.2 })), DK.ans(DK.poly([P, Q, R], [], 'none', { w: 1.3 })),
          DK.ans(DK.seg(O, P1, { dash: true, w: 1 })), DK.ans(DK.seg(O, P2, { dash: true, w: 1 })), DK.ans(DK.pt(Q, 'Q', 'se')), DK.ans(DK.pt(R, 'R', 'nw'))];
        q = `右の図で ∠XOY＝${th}° で，点 P は ∠XOY の内部にあり，OP＝${d} cm です。半直線 OX 上に点 Q，半直線 OY 上に点 R をとるとき，△PQR の周の長さがいちばん短くなるときの周の長さを求めなさい。`;
        ans = `$${res[0]}$ cm`;
        L = ['【考え方】P と OX，OY について対称な点 P′，P″ をとると PQ＝P′Q，PR＝P″R。周の長さ PQ＋QR＋RP＝P′Q＋QR＋RP″ は，P′，Q，R，P″ が一直線に並ぶときにいちばん短く，P′P″ に等しい（解答の図）。',
          `OP′＝OP″＝OP＝${d} cm。また ∠P′OX＝∠XOP，∠P″OY＝∠YOP だから ∠P′OP″＝∠XOY×2＝${2 * th}°`, res[2], `よって周の長さのいちばん短い値は $${res[0]}$ cm`];
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 210) };
    } });

  /* ---- 2 つの円の共通接線の長さ ---- */
  /* 半径 R＞r（R は r の 3 倍まで），中心の間 d（半径の和の 2.4 倍まで）。ext＝同じ側の接線，int＝反対側の接線。
     接線の長さ a√m の m が 10 以下になる組だけ使う。末尾 i は接線の長さが整数になる組 */
  const CT = (() => {
    const o = { ext: [], exti: [], int: [], inti: [] };
    for (let R = 4; R <= 14; R++) for (let r0 = 2; r0 < R; r0++) {
      if (R > 3 * r0) continue;
      for (let d = R + r0 + 1; d <= 2.4 * (R + r0); d++) { const m = sqf(d * d - (R - r0) ** 2); if (m <= 10) o.ext.push([R, r0, d]); if (m === 1) o.exti.push([R, r0, d]); }
      for (let d = R + r0 + 2; d <= 2.4 * (R + r0); d++) { const m = sqf(d * d - (R + r0) ** 2); if (m <= 10) o.int.push([R, r0, d]); if (m === 1) o.inti.push([R, r0, d]); }
    }
    return o;
  })();
  T({ id: 'olym_zukei_common_tan', unit: U, sub: SUB, level: 3, name: '2 つの円の共通接線の長さ（長方形と直角三角形を作る）', kw: KW + '共通接線 接線 半径 垂直 長方形 三平方の定理 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['ext', 'int', 'touch', 'rev']), tp = v === 'rev' ? r.pick(['ext', 'int']) : v;
      let R, r0, d;
      if (v === 'touch') { [R, r0] = tryUntil(() => [r.int(3, 14), r.int(2, 9)], ([p, q2]) => p > q2 + 1 && p <= 3 * q2 && sqf(p * q2) <= 10); d = R + r0; }
      else [R, r0, d] = r.pick(v === 'rev' || r.chance(0.5) ? CT[tp + 'i'] : CT[tp]);
      const x = tp === 'int' ? R + r0 : R - r0, e2 = d * d - x * x, len = Math.round(Math.sqrt(e2)), sq = len * len === e2;
      chkOk(v !== 'rev' || sq, '逆は整数'); if (v === 'touch') chkEq(e2, 4 * R * r0, '接する 2 円');
      const eq2 = sq ? `\\sqrt{${e2}}=${len}` : sqTx(e2) === `\\sqrt{${e2}}` ? `\\sqrt{${e2}}` : `\\sqrt{${e2}}=${sqTx(e2)}`;
      const sgn = tp === 'int' ? -1 : 1, nx = (R - sgn * r0) / d, ny = Math.sqrt(1 - nx * nx), nv = [nx, ny], k = 7 / (R + d + r0);
      const O = [0, 0], O2 = [d * k, 0], P = G2.mul(nv, R * k), Q = G2.add(O2, G2.mul(nv, sgn * r0 * k));
      near(G2.dist(P, Q), Math.sqrt(e2) * k, 'PQ'); near((Q[0] - P[0]) * P[0] + (Q[1] - P[1]) * P[1], 0, 'OP⊥PQ'); near((Q[0] - P[0]) * (Q[0] - O2[0]) + (Q[1] - P[1]) * (Q[1] - O2[1]), 0, "O'Q⊥PQ");
      chkOk(d > R + r0 - 1e-9, '2 円は重ならない');
      const u = G2.mul(G2.sub(Q, P), 1 / G2.dist(P, Q)), Hh = G2.mul(nv, x * k);
      near(G2.dist(Hh, O2), Math.sqrt(e2) * k, "HO'");
      const objs = [DK.circ(O, R * k, { w: 1.4 }), DK.circ(O2, r0 * k, { w: 1.4 }), DK.seg(G2.sub(P, G2.mul(u, 0.7)), G2.add(Q, G2.mul(u, 0.7)), { w: 1.6 }),
        TH(O, P), TH(O2, Q), TH(O, O2), DK.pt(O, 'O', 's', { dot: true }), DK.pt(O2, 'O′', 's', { dot: true }),
        DK.pt(P, 'P', G2.deg(O, P), { pd: 13 }), DK.pt(Q, 'Q', G2.deg(O2, Q), { pd: 13 }), DK.ra(P, O, Q), DK.ra(Q, O2, P),
        DK.ans(DK.seg(O2, Hh, { dash: true, w: 1.2 })), DK.ans(DK.pt(Hh, 'H', G2.deg(O, Hh) + 25, { pd: 13 }))];
      if (tp === 'int') objs.push(DK.ans(DK.seg(P, Hh, { dash: true, w: 1.2 })));
      const side = tp === 'int' ?'2 つの円は直線 PQ の反対側にあります' : '2 つの円は直線 PQ の同じ側にあります';
      let q, ans;
      const L = ['【考え方】接線は，接点を通る半径に垂直。半径と接線でできる長方形を見つけ，直角三角形をつくって三平方の定理を使う。'];
      if (v === 'touch') {
        q = `右の図のように，半径 ${R} cm の円 O と半径 ${r0} cm の円 O′ がたがいに外側から 1 点で接しています。直線 PQ は 2 つの円に点 P，Q で接しています。線分 PQ の長さを求めなさい。`;
        ans = `$${sqTx(e2)}$ cm`;
        L.push(`2 つの円は接しているから OO′＝$${R}+${r0}=${d}$（cm）`, "O′ から OP に垂線 O′H をひくと，四角形 HPQO′ は長方形で，HO′＝PQ，HP＝O′Q＝" + `${r0} cm`,
          `OH＝$${R}-${r0}=${x}$（cm）。△OHO′ で三平方の定理より $HO'^{2}=${d}^{2}-${x}^{2}=${e2}$`, `PQ＝HO′＝$${eq2}$（cm）`);
      } else {
        const given = v === 'rev' ? `PQ＝${len} cm です` : `中心の間の距離は OO′＝${d} cm です`;
        q = `右の図のように，半径 ${R} cm の円 O と半径 ${r0} cm の円 O′ があり，${given}。直線 PQ は 2 つの円に点 P，Q で接していて，${side}。` + (v === 'rev' ? '中心の間の距離 OO′ を求めなさい。' : '線分 PQ の長さを求めなさい。');
        ans = v === 'rev' ? `${d} cm` : `$${sqTx(e2)}$ cm`;
        if (tp === 'int') L.push("OP を P の方へのばし，O′ からこの延長に垂線 O′H をひくと，四角形 PHO′Q は長方形で，HO′＝PQ，PH＝QO′＝" + `${r0} cm`, `OH＝$${R}+${r0}=${x}$（cm）`);
        else L.push("O′ から OP に垂線 O′H をひくと，四角形 HPQO′ は長方形で，HO′＝PQ，HP＝O′Q＝" + `${r0} cm`, `OH＝$${R}-${r0}=${x}$（cm）`);
        if (v === 'rev') L.push(`△OHO′ で三平方の定理より $OO'^{2}=${x}^{2}+${len}^{2}=${d * d}$`, `OO′＝$\\sqrt{${d * d}}=${d}$（cm）`);
        else L.push(`△OHO′ で三平方の定理より $HO'^{2}=${d}^{2}-${x}^{2}=${e2}$`, `PQ＝HO′＝$${eq2}$（cm）`);
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 215) };
    } });

  /* ---- 平行線と線分の比（相似を 2 回使う・延長して相似をつくる） ---- */
  T({ id: 'olym_zukei_parallel', unit: U, sub: SUB, level: 4, name: '平行線と線分の比（補助線で相似な三角形をつくる）', kw: KW + '平行線と線分の比 相似 平行四辺形 台形 補助線 錯角 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['pc', 'ape', 'ag', 'ag', 'ef']);
      let q, ans, L, objs;
      if (v === 'ef') {
        const [a, b] = tryUntil(() => [r.int(2, 10), r.int(4, 16)], ([p, q2]) => q2 >= p + 2 && q2 <= 3 * p);
        const EF = F(2 * a * b, a + b), eo = F(a * b, a + b), w = 6.4, k = w / b, h = r.int(28, 34) / 10, x0 = (w - a * k) / 2 + r.int(-5, 5) / 10;
        const B = [0, 0], C = [w, 0], A = [x0, h], D = [x0 + a * k, h], O = G2.inter(A, C, B, D), E = G2.inter(O, G2.add(O, [1, 0]), A, B), Fp = G2.inter(O, G2.add(O, [1, 0]), D, C);
        near(G2.dist(E, Fp), EF.v * k, 'EF'); near(G2.dist(E, O), eo.v * k, 'EO'); near(G2.dist(O, Fp), eo.v * k, 'OF'); near(G2.dist(A, O) / G2.dist(O, C), a / b, 'AO：OC');
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), TH(A, C), TH(B, D), DK.seg(E, Fp, { w: 1.4 }), cPtG(E, 'E', [A, B, Fp]), cPtG(Fp, 'F', [D, C, E]), cPtG(O, 'O', [A, B, C, D, E, Fp]),
          DK.dimAway(A, D, `${a} cm`, B, 0.6), DK.dimAway(B, C, `${b} cm`, A, 0.7)];
        q = `右の図の台形 ABCD は AD∥BC，AD＝${a} cm，BC＝${b} cm です。対角線の交点 O を通り BC に平行な直線が，辺 AB，DC と交わる点を E，F とするとき，線分 EF の長さを求めなさい。`;
        ans = `$${num(EF)}$ cm`;
        L = ['【考え方】平行線があると相似な三角形ができる。まず AO：OC を求め，次に EO，OF をそれぞれ BC とくらべる。',
          `AD∥BC だから △OAD∽△OCB で，AO：OC＝AD：CB＝${a}：${b}${gcd(a, b) > 1 ? '＝' + rat(a, b) : ''}`,
          `EO∥BC だから △AEO∽△ABC で，EO：BC＝AO：AC＝${rat(a, a + b)}。EO＝$${b}\\times${tx(F(a, a + b))}=${num(eo)}$（cm）`,
          `同じように DO：DB＝${rat(a, a + b)} で，△DOF∽△DBC だから OF＝$${b}\\times${tx(F(a, a + b))}=${num(eo)}$（cm）`,
          `EF＝EO＋OF＝$${num(eo)}\\times 2=${num(EF)}$（cm）`];
      } else {
        const w = 6, h = r.int(30, 36) / 10, s = r.int(10, 20) / 10, B = [0, 0], C = [w, 0], A = [s, h], D = [w + s, h];
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'])];
        if (v === 'ag') {
          /* E は BC 上（BE：EC＝m：n），F は CD 上（CF：FD＝p：q）。E を通り AB に平行な線と BF の交点 H は，いつも図の中にできる */
          const pts4 = ([a1, a2, a3, a4]) => { const E1 = G2.lerp(B, C, a1 / (a1 + a2)), F1 = G2.lerp(C, D, a3 / (a3 + a4)); return [E1, F1, G2.inter(A, E1, B, F1), G2.inter(E1, G2.add(E1, G2.sub(A, B)), B, F1)]; };
          /* P が E に近すぎたり，P と H がくっついたりしない比だけを使う（文字が重ならない） */
          const [m, n, p, q2] = tryUntil(() => [r.int(1, 4), r.int(1, 4), r.int(1, 4), r.int(1, 4)], (z) => {
            if (gcd(z[0], z[1]) !== 1 || gcd(z[2], z[3]) !== 1 || (z[0] === z[1] && z[2] === z[3])) return false;
            const [E1, F1, P1, H1] = pts4(z); return G2.dist(P1, E1) >= 1.0 && G2.dist(P1, H1) >= 0.9 && G2.dist(F1, C) >= 0.9;
          });
          const [E, Fp, P, H] = pts4([m, n, p, q2]);
          const cd = (m + n) * (p + q2), cf = (m + n) * p, eh = m * p;
          near(G2.dist(E, H) / G2.dist(A, B), eh / cd, 'EH'); near(G2.dist(A, P) / G2.dist(P, E), cd / eh, 'AP：PE');
          chkOk(G2.dist(B, H) < G2.dist(B, Fp) && G2.dist(B, P) < G2.dist(B, H), 'B，P，H，F の順');
          objs.push(TH(A, E), TH(B, Fp), cPtG(E, 'E', [B, C, A]), cPtG(Fp, 'F', [C, D, B]), cPtG(P, 'P', [A, E, B, Fp]),
            DK.ans(DK.seg(E, H, { dash: true, w: 1.2 })), DK.ans(cPtG(H, 'H', [E, B, Fp])));
          q = `右の図の平行四辺形 ABCD で，点 E は辺 BC 上，点 F は辺 CD 上にあり，BE：EC＝${m}：${n}，CF：FD＝${p}：${q2} です。線分 AE と BF の交点を P とするとき，AP：PE を最も簡単な整数の比で表しなさい。`;
          ans = `AP：PE＝${rat(cd, eh)}`;
          L = ['【考え方】E を通り AB に平行な直線をひき，BF との交点を H とする（解答の図）。平行線でできる相似な三角形を 2 組使う。',
            `CD の長さを ${cd} とすると，CF：FD＝${p}：${q2} だから CF＝${cf}。平行四辺形では AB＝CD＝${cd}`,
            `EH∥CF だから △BEH∽△BCF で，EH：CF＝BE：BC＝${m}：${m + n}。EH＝$${cf}\\times ${m}\\div ${m + n}=${eh}$`,
            `AB∥EH だから △PAB∽△PEH（錯角が等しい）で，AP：PE＝AB：EH＝${cd}：${eh}${gcd(cd, eh) > 1 ? '＝' + rat(cd, eh) : ''}`];
        } else {
          const [m, n] = tryUntil(() => [r.int(1, 5), r.int(1, 5)], ([p, q2]) => gcd(p, q2) === 1 && p + q2 <= 7);
          const E = G2.lerp(A, D, m / (m + n)), P = G2.inter(B, E, A, C);
          near(G2.dist(A, P) / G2.dist(P, C), m / (m + n), 'AP：PC'); near(G2.dist(E, P) / G2.dist(P, B), m / (m + n), 'EP：PB');
          if (v === 'ape') objs.unshift(DK.poly([A, P, E], [], 'gray', { w: 0.6 }));
          objs.push(TH(A, C), TH(B, E), cPtG(E, 'E', [A, D, B]), cPtG(P, 'P', [A, C, B, E]));
          L = ['【考え方】AD∥BC だから，△PAE と △PCB は相似（錯角が等しい）。相似比を AE：CB で表す。',
            `AE：ED＝${m}：${n} だから AE：AD＝${m}：${m + n}。平行四辺形では AD＝BC だから AE：CB＝${m}：${m + n}`,
            `∠PAE＝∠PCB，∠PEA＝∠PBC（どちらも AD∥BC の錯角）だから △PAE∽△PCB`];
          if (v === 'pc') {
            q = `右の図の平行四辺形 ABCD で，点 E は辺 AD 上にあり，AE：ED＝${m}：${n} です。線分 BE と対角線 AC の交点を P とするとき，AP：PC を最も簡単な整数の比で表しなさい。`;
            ans = `AP：PC＝${m}：${m + n}`; L.push(`よって AP：PC＝AE：CB＝${m}：${m + n}`);
          } else {
            const den = 2 * (m + n) * (2 * m + n), unit = den / gcd(m * m, den), S = tryUntil(() => unit * r.int(1, 12), (x) => x >= 30 && x <= 400, 300), abe = F(S * m, 2 * (m + n)), res = abe.mul(F(m, 2 * m + n));
            near(G2.area([A, P, E]) / (w * h), res.v / S, '△APE');
            q = `右の図の平行四辺形 ABCD の面積は ${S} cm² です。点 E は辺 AD 上にあり，AE：ED＝${m}：${n} です。線分 BE と対角線 AC の交点を P とするとき，△APE（図の色のついた部分）の面積を求めなさい。`;
            ans = `$${num(res)}$ cm²`;
            L.push(`相似比から EP：PB＝AE：CB＝${m}：${m + n} だから EP：EB＝${m}：${2 * m + n}`,
              `△ABE は底辺 AE が AD の $\\frac{${m}}{${m + n}}$ で，高さは平行四辺形と同じだから △ABE＝$${S}\\times\\frac{1}{2}\\times\\frac{${m}}{${m + n}}=${num(abe)}$（cm²）`,
              `△APE＝△ABE×$\\frac{EP}{EB}=${num(abe)}\\times\\frac{${m}}{${2 * m + n}}=${num(res)}$（cm²）`);
          }
        }
      }
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.7, 210) };
    } });

  /* ---- 三角形の内部の格子点（長方形を対角線で 2 つに分ける） ---- */
  T({ id: 'olym_zukei_lattice_in', unit: U, sub: SUB, level: 4, name: '三角形の内部にある格子点の個数（長方形を対角線で分ける）', kw: KW + '格子点 座標 最大公約数 長方形 対称 数える 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['tri', 'tri', 'ineq', 'with']), wantG = r.chance(0.8);
      const [p, q2] = tryUntil(() => [r.int(6, 30), r.int(6, 30)], ([a, b]) => a !== b && Math.max(a, b) <= 2.5 * Math.min(a, b) && (gcd(a, b) > 1) === wantG);
      const g = gcd(p, q2), N = (p - 1) * (q2 - 1), inn = (N - (g - 1)) / 2, bnd = p + q2 + g;
      /* 1 つずつ数えて確かめる */
      let ci = 0, cb = 0;
      for (let x = 0; x <= p; x++) for (let y = 0; y <= q2; y++) { const s = q2 * x + p * y - p * q2; if (s < 0 && x > 0 && y > 0) ci++; else if (s <= 0) cb++; }
      chkEq(ci, inn, '内部の格子点'); chkEq(cb, bnd, '周上の格子点');
      const k = 5.6 / Math.max(p, q2), O = [0, 0], A = [p * k, 0], B = [0, q2 * k], C = [p * k, q2 * k];
      const ca = q2 / g, cbb = p / g, cc = (p * q2) / g, lin = `${ca === 1 ? '' : ca}x+${cbb === 1 ? '' : cbb}y`;
      const objs = [DK.poly([O, A, B], [], 'soft'), DK.seg([-0.4, 0], [p * k + 1, 0], { arrow: 'end', w: 1.1 }), DK.seg([0, -0.4], [0, q2 * k + 1], { arrow: 'end', w: 1.1 }),
        DK.txt([p * k + 1.25, -0.05], 'x', { sz: 15 }), DK.txt([0.05, q2 * k + 1.3], 'y', { sz: 15 }), DK.pt(O, 'O', 'sw'), DK.pt(A, `A(${p}, 0)`, 's'), DK.pt(B, `B(0, ${q2})`, 'w'),
        DK.ans(DK.seg(A, C, { dash: true, w: 1.1 })), DK.ans(DK.seg(B, C, { dash: true, w: 1.1 })), DK.ans(DK.pt(C, `C(${p}, ${q2})`, 'ne')),
        ...Array.from({ length: g - 1 }, (_, i) => DK.ans(DK.pt([((i + 1) * p * k) / g, q2 * k - ((i + 1) * q2 * k) / g], '', 'n', { dot: true })))];
      const head = `右の図のように，座標平面上に 3 点 O(0, 0)，A(${p}, 0)，B(0, ${q2}) があります。$x$ 座標，$y$ 座標がどちらも整数である点を格子点といいます。`;
      let q, ans;
      const L = [`【考え方】C(${p}, ${q2}) をとって長方形 OACB をつくる（解答の図）。対角線 AB で 2 つに分けると，△OAB と △CBA の内部の格子点の数は等しい（点 $(x,\\ y)$ と点 $(${p}-x,\\ ${q2}-y)$ が組になる）。`];
      if (v === 'ineq') {
        q = `$x$，$y$ がどちらも正の整数で，$${lin}<${cc}$ をみたす組 $(x,\\ y)$ は何組ありますか。右の図の直線 AB は $${lin}=${cc}$ のグラフです。`;
        ans = `${inn} 組`;
        L.unshift(`【考え方】直線 $${lin}=${cc}$ は A(${p}, 0)，B(0, ${q2}) を通る。$x>0$，$y>0$，$${lin}<${cc}$ をみたす点 $(x,\\ y)$ は，△OAB の内部（周上はふくまない）にある格子点だから，その個数を数える。`);
        L[1] = L[1].replace('【考え方】', '');
      } else if (v === 'tri') {
        q = head + '△OAB の内部（周上はふくまない）にある格子点の個数を求めなさい。'; ans = `${inn} 個`;
      } else {
        q = head + '△OAB の周上または内部にある格子点の個数を求めなさい。'; ans = `${inn + bnd} 個`;
      }
      L.push(`長方形 OACB の内部の格子点は，$x$ 座標が 1〜${p - 1}，$y$ 座標が 1〜${q2 - 1} の点で $${p - 1}\\times ${q2 - 1}=${N}$（個）`,
        g > 1 ? `${p} と ${q2} の最大公約数は ${g}。対角線 AB 上の格子点は，A から $x$ 座標が ${p / g} 減るごとに $y$ 座標が ${q2 / g} 増える点で，A，B 以外に ${g - 1} 個` : `${p} と ${q2} の最大公約数は 1 だから，対角線 AB 上には A，B 以外の格子点はない`,
        `△OAB の内部の格子点は $(${N}-${g - 1})\\div 2=${inn}$（個）`);
      if (v === 'with') L.push(`周上の格子点は，OA 上に ${p + 1} 個，OB 上に ${q2 + 1} 個（O は 1 回だけ数える），AB 上に A，B 以外で ${g - 1} 個だから $${p + 1}+${q2 + 1}-1+${g - 1}=${bnd}$（個）`, `合わせて $${inn}+${bnd}=${inn + bnd}$（個）`);
      if (v === 'ineq') L.push(`よって ${inn} 組`);
      return { q, a: ans, e: L.join('\n'), fig: exFit(objs, [], 0.8, 200) };
    } });

  /* ---- 立方体の切り口の面積・点と平面の距離 ---- */
  T({ id: 'olym_zukei_cube_cut', unit: U, sub: SUB, level: 4, name: '立方体の切り口の面積・頂点と切り口の距離', kw: KW + '立方体 切断 切り口 面積 三平方の定理 正三角形 正六角形 ひし形 台形 体積 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      /* 台形は 2 乗の値が小数だらけにならないよう，1 辺を偶数にする */
      const v = r.pick(['tri', 'hex', 'trap', 'rhomb', 'dist']), a = v === 'trap' ? 2 * r.int(1, 6) : r.int(2, 10);
      const CV = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
      const sub3 = (p, q2) => [p[0] - q2[0], p[1] - q2[1], p[2] - q2[2]], cr3 = (p, q2) => [p[1] * q2[2] - p[2] * q2[1], p[2] * q2[0] - p[0] * q2[2], p[0] * q2[1] - p[1] * q2[0]];
      const len3 = (p) => Math.hypot(p[0], p[1], p[2]), dot3 = (p, q2) => p[0] * q2[0] + p[1] * q2[1] + p[2] * q2[2];
      const pt3 = (x) => (typeof x === 'string' ? CV[x] : x).map((t) => t * a);
      const area3 = (P) => { let s = [0, 0, 0]; for (let i = 1; i + 1 < P.length; i++) { const c = cr3(sub3(P[i], P[0]), sub3(P[i + 1], P[0])); s = [s[0] + c[0], s[1] + c[1], s[2] + c[2]]; } return len3(s) / 2; };
      const planar = (P) => { const nv = cr3(sub3(P[1], P[0]), sub3(P[2], P[0])); return P.every((p) => Math.abs(dot3(nv, sub3(p, P[0]))) < 1e-9); };
      /* f×√n の TeX（f は分数） */
      const surd = (f, n) => { f = F(f); const c = f.n === 1 ? '' : String(f.n); return f.d === 1 ? `${c}\\sqrt{${n}}` : `\\frac{${c}\\sqrt{${n}}}{${f.d}}`; };
      const ha = num(F(a, 2)), pre = `1 辺が ${a} cm の立方体 ABCD−EFGH があります。`;
      let cut, q, ans, L, lines = [], val;
      if (v === 'tri' || v === 'dist') {
        cut = ['B', 'E', 'G'];
        const P3 = cut.map(pt3); near(area3(P3), (Math.sqrt(3) / 2) * a * a, '△BEG'); [[0, 1], [1, 2], [2, 0]].forEach(([i, j]) => near(len3(sub3(P3[i], P3[j])), a * Math.SQRT2, '辺'));
        if (v === 'tri') {
          q = pre + '3 点 B，E，G を通る平面で切ったとき，切り口の △BEG の面積を求めなさい。'; val = (Math.sqrt(3) / 2) * a * a; ans = `$${surd(F(a * a, 2), 3)}$ cm²`;
          L = ['【考え方】切り口の三角形の辺は，どれも立方体の面の対角線になっている。',
            `BE，EG，GB は，どれも 1 辺 ${a} cm の正方形の対角線で，長さは $${surd(a, 2)}$ cm。よって △BEG は正三角形`,
            `B から EG に垂線 BM をひくと，M は EG の中点で，△BEM は 30°，60°，90° の直角三角形だから BM＝$${surd(a, 2)}\\times\\frac{\\sqrt{3}}{2}=${surd(F(a, 2), 6)}$（cm）`,
            `△BEG＝$\\frac{1}{2}\\times ${surd(a, 2)}\\times ${surd(F(a, 2), 6)}=${surd(F(a * a, 2), 3)}$（cm²）`];
        } else {
          const nv = cr3(sub3(P3[1], P3[0]), sub3(P3[2], P3[0])), hh = Math.abs(dot3(nv, sub3(pt3('F'), P3[0]))) / len3(nv); val = hh; near(hh, a / Math.sqrt(3), 'F と平面 BEG の距離');
          lines = [{ a: 'F', b: [2 / 3, 1 / 3, 2 / 3], dash: true, k: 'a' }];
          q = pre + '頂点 F から，3 点 B，E，G を通る平面までの距離を求めなさい。'; ans = `$${surd(F(a, 3), 3)}$ cm`;
          L = ['【考え方】三角すい F−BEG の体積を，底面を △BEF とみる場合と △BEG とみる場合の 2 通りで表す。',
            `△BEF を底面とすると高さは FG＝${a} cm で，体積は $\\frac{1}{2}\\times ${a}\\times ${a}\\times ${a}\\times\\frac{1}{3}=${num(F(a * a * a, 6))}$（cm³）`,
            `BE，EG，GB はどれも正方形の対角線で $${surd(a, 2)}$ cm だから，△BEG は正三角形。面積は $\\frac{\\sqrt{3}}{4}\\times(${surd(a, 2)})^{2}=${surd(F(a * a, 2), 3)}$（cm²）`,
            `F から平面 BEG までの距離を $h$ cm とすると $${surd(F(a * a, 2), 3)}\\times h\\times\\frac{1}{3}=${num(F(a * a * a, 6))}$`,
            `$h=${num(F(a * a * a, 6))}\\times 3\\div ${surd(F(a * a, 2), 3)}=\\frac{${a}}{\\sqrt{3}}=${surd(F(a, 3), 3)}$（cm）`];
        }
      } else if (v === 'hex') {
        const M6 = [[0.5, 0, 0], [1, 0.5, 0], [1, 1, 0.5], [0.5, 1, 1], [0, 0.5, 1], [0, 0, 0.5]];
        cut = M6.map((p) => ({ p, n: '' }));
        const P3 = M6.map(pt3); chkOk(planar(P3), '同じ平面'); val = ((3 * Math.sqrt(3)) / 4) * a * a; near(area3(P3), val, '正六角形'); P3.forEach((p, i) => near(len3(sub3(p, P3[(i + 1) % 6])), (a * Math.SQRT2) / 2, '辺'));
        const s = surd(F(a, 2), 2);
        q = pre + '辺 AB，BC，CG，GH，HE，EA の中点を通る平面で切ったとき，切り口の面積を求めなさい。'; ans = `$${surd(F(3 * a * a, 4), 3)}$ cm²`;
        L = ['【考え方】切り口は正六角形。正六角形は，中心と頂点を結ぶと 6 つの合同な正三角形に分けられる。',
          `切り口の 6 つの辺は，どれも直角をはさむ 2 辺が ${ha} cm の直角二等辺三角形の斜辺で，長さは $${s}$ cm。6 辺が等しく，立方体の中心について対称な形で，正六角形になる`,
          `1 辺 $${s}$ cm の正三角形の高さは $${s}\\times\\frac{\\sqrt{3}}{2}=${surd(F(a, 4), 6)}$（cm）だから，面積は $\\frac{1}{2}\\times ${s}\\times ${surd(F(a, 4), 6)}=${surd(F(a * a, 8), 3)}$（cm²）`,
          `切り口の面積は $${surd(F(a * a, 8), 3)}\\times 6=${surd(F(3 * a * a, 4), 3)}$（cm²）`];
      } else if (v === 'trap') {
        const Mp = [0.5, 0, 0], Np = [1, 0.5, 0];
        cut = ['E', { p: Mp, n: 'M', dx: 0, dy: 17 }, { p: Np, n: 'N', dx: 11, dy: 10 }, 'G'];
        const P3 = [pt3('E'), pt3(Mp), pt3(Np), pt3('G')]; chkOk(planar(P3), '同じ平面'); val = (9 * a * a) / 8; near(area3(P3), val, '台形');
        const EG = surd(a, 2), MN = surd(F(a, 2), 2), EI = surd(F(a, 4), 2), MI = surd(F(3 * a, 4), 2);
        near(len3(sub3(P3[0], P3[1])), (a * Math.sqrt(5)) / 2, 'EM');
        q = pre + '辺 AB，BC の中点をそれぞれ M，N とします。3 点 E，G，M を通る平面で切ると，切り口は N も通る四角形 EMNG になります。切り口の面積を求めなさい。'; ans = `$${num(F(9 * a * a, 8))}$ cm²`;
        L = ['【考え方】EG∥MN（どちらも対角線 AC に平行）だから，切り口は EM＝GN の台形。上底・下底・高さを三平方の定理で求める。',
          `EG は正方形の対角線で $${EG}$ cm。MN は直角二等辺三角形 MBN（BM＝BN＝${ha} cm）の斜辺で $${MN}$ cm`,
          `△AEM で $EM^{2}=${a}^{2}+${ha}^{2}=${tx(F(5 * a * a, 4))}$`,
          `M，N から EG に垂線 MI，NJ をひくと IJ＝MN だから EI＝$(${EG}-${MN})\\div 2=${EI}$（cm）`,
          `△EMI で $MI^{2}=EM^{2}-EI^{2}=${tx(F(5 * a * a, 4))}-${tx(F(a * a, 8))}=${tx(F(9 * a * a, 8))}$ だから MI＝$${MI}$（cm）`,
          `切り口の面積は $(${EG}+${MN})\\times ${MI}\\div 2=${num(F(9 * a * a, 8))}$（cm²）`];
      } else {
        const Mp = [1, 0, 0.5], Np = [0, 1, 0.5];
        cut = ['A', { p: Mp, n: 'M', dx: 11, dy: 5 }, 'G', { p: Np, n: 'N', dx: -12, dy: -5 }];
        const P3 = [pt3('A'), pt3(Mp), pt3('G'), pt3(Np)]; chkOk(planar(P3), '同じ平面'); val = (Math.sqrt(6) / 2) * a * a; near(area3(P3), val, 'ひし形');
        P3.forEach((p, i) => near(len3(sub3(p, P3[(i + 1) % 4])), (a * Math.sqrt(5)) / 2, '辺'));
        q = pre + '辺 BF，DH の中点をそれぞれ M，N とします。4 点 A，M，G，N を通る平面で切ったとき，切り口の面積を求めなさい。'; ans = `$${surd(F(a * a, 2), 6)}$ cm²`;
        L = ['【考え方】切り口の 4 つの辺の長さを調べると，ひし形になる。ひし形の面積は（対角線）×（対角線）÷2。',
          `AM，MG，GN，NA は，どれも直角をはさむ 2 辺が ${a} cm と ${ha} cm の直角三角形の斜辺で，長さが等しい（$${surd(F(a, 2), 5)}$ cm）。よって四角形 AMGN はひし形`,
          `対角線 AG は立方体の対角線で $AG=\\sqrt{${a}^{2}+${a}^{2}+${a}^{2}}=${surd(a, 3)}$（cm）`,
          `MB と ND は平行で長さが等しく，四角形 MBDN は長方形だから，対角線 MN＝BD＝$${surd(a, 2)}$（cm）`,
          `切り口の面積は $${surd(a, 3)}\\times ${surd(a, 2)}\\div 2=${surd(F(a * a, 2), 6)}$（cm²）`];
      }
      chkOk(val > 0, '値');
      /* 台形では AB の中点 M に名前をつけるので，長さは辺 AE に書く */
      const lab = v === 'trap' ? { lc: `${a} cm` } : { la: `${a} cm` };
      return { q, a: ans, e: L.join('\n'), fig: { t: 'cuboid', p: Object.assign({ a: 6, b: 6, c: 6, vl: 1, cut, lines }, lab), sc: 0.85 } };
    } });
})();
