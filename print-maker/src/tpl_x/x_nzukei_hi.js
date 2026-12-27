/* ================================================================
   x_nzukei_hi.js — 中学入試の図形：辺の比と面積の比
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   どの問題も，図の座標（実際の形）から面積・長さを計算し直して答えと照らす。
   解説は算数の書き方（比・「高さが等しい三角形の面積の比は底辺の比」・「形が同じ三角形」）。
   ================================================================ */
(() => {
  'use strict';
  const { I, TH, num } = NZ;

  /* ---- 底辺の比 ＝ 面積の比（高さが等しい三角形）を 2 回使う ---- */
  T({ id: 'nzukei_hi_base2', unit: 'nzukei', sub: 'hi', level: 2, name: '底辺の比と面積の比（2 回使う）', kw: '中学入試 面積比 底辺の比 高さが等しい 三角形 辺の比',
    instr: I, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const m = r.int(1, 4), n = r.int(1, 4), p = r.int(1, 3), q = r.int(1, 3), k = r.int(1, 4);
        return { m, n, p, q, S: k * (m + n) * (p + q), tg: r.pick(['EDC', 'ABE']) };
      }, (z) => z.m !== z.n && gcd(z.m, z.n) === 1 && gcd(z.p, z.q) === 1 && z.S >= 24 && z.S <= 120);
      const { m, n, p, q, S, tg } = o;
      const A = [2.6, 5], B = [0, 0], C = [7, 0], D = G2.lerp(B, C, m / (m + n)), E = G2.lerp(A, D, p / (p + q));
      const big = tg === 'EDC' ? F(S * n, m + n) : F(S * m, m + n), ans = tg === 'EDC' ? big.mul(F(q, p + q)) : big.mul(F(p, p + q));
      const objs = [DK.poly(tg === 'EDC' ? [E, D, C] : [A, B, E], [], 'gray', { w: 0.6 }), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(A, D), tg === 'EDC' ? TH(E, C) : TH(B, E),
        DK.pt(D, 'D', 's'), DK.pt(E, 'E', tg === 'EDC' ? 'w' : 'e')];
      const half = tg === 'EDC' ? `△ADC と △ABC は高さが等しく，底辺の比は DC：BC＝${n}：${m + n} だから\n△ADC $=${S}\\times\\frac{${n}}{${m + n}}=${tx(big)}$（cm²）` : `△ABD と △ABC は高さが等しく，底辺の比は BD：BC＝${m}：${m + n} だから\n△ABD $=${S}\\times\\frac{${m}}{${m + n}}=${tx(big)}$（cm²）`;
      const fin = tg === 'EDC' ? `△EDC と △ADC は，ED，AD を底辺とみると高さが等しく，ED：AD＝${q}：${p + q} だから\n△EDC $=${tx(big)}\\times\\frac{${q}}{${p + q}}=${tx(ans)}$（cm²）` : `△ABE と △ABD は，AE，AD を底辺とみると高さが等しく，AE：AD＝${p}：${p + q} だから\n△ABE $=${tx(big)}\\times\\frac{${p}}{${p + q}}=${tx(ans)}$（cm²）`;
      return { q: `右の図の三角形 ABC の面積は ${S} cm² です。点 D は辺 BC 上にあって BD：DC＝${m}：${n}，点 E は線分 AD 上にあって AE：ED＝${p}：${q} です。色のついた三角形 ${tg} の面積を求めなさい。`,
        a: `$${tx(ans)}$ cm²`,
        e: `【考え方】高さが等しい三角形の面積の比は，底辺の比に等しい。これを 2 回使う。\n${half}\n${fin}`,
        fig: exFit(objs, [], 0.7, 190) };
    } });

  /* ================= ここから追加分の道具 ================= */
  const U = 'nzukei', SUB = 'hi';
  const ar = (p) => Math.abs(G2.area(p));
  const near = (x, y, m) => chkOk(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)), m);
  /* 小数第 2 位までで書ける数か */
  const ok2 = (f) => { const d = decStr(F(f)); return d !== null && (d.split('.')[1] || '').length <= 2; };
  /* 分数 → 小数の文字列（小数第 2 位まで。そうでなければ検算NG） */
  const dec = (f) => { chkOk(ok2(f), '小数第2位まで'); return decStr(F(f)); };
  /* 小数（文字列）→ 分数：'1.25' → 5/4 */
  const fd = (s) => { const [i, d] = String(s).split('.'); const k = d ? d.length : 0; return F(Number(i + (d || '')), 10 ** k); };
  const red = (xs) => { const g = xs.reduce((a, b) => gcd(a, b)); return xs.map((x) => x / g); };
  /* 比の文字列：rt([12, 18]) → 「2：3」，rtr([12, 18]) → 「12：18＝2：3」（約分できないときは 1 つだけ） */
  const rt = (xs) => red(xs).join('：');
  const rtr = (xs) => { const y = red(xs); return y[0] === xs[0] ? xs.join('：') : `${xs.join('：')}＝${y.join('：')}`; };
  /* a × \frac{n}{d} の分数の TeX（約分した形） */
  const fq = (n, d) => tx(F(n, d));
  /* 図の大きさ */
  const fit = (objs, px, mg) => exFit(objs, [], mg || 0.7, px || 165);
  /* 三角形 ABC を実際の長さ AB＝b，AC＝c でつくる（BC が横，A が上）。角 A は 45°〜80° */
  const triBC = (r, b, c) => tryUntil(() => {
    const th = r.int(45, 80), A = [0, 0], B = G2.mul(G2.dir(270 - th / 2), b), C = G2.mul(G2.dir(270 + th / 2), c);
    const rot = -G2.deg(B, C);
    return [A, B, C].map((p) => G2.rot(p, B, rot)).map((p) => [p[0] - B[0], p[1] - B[1]]);
  }, (P) => {
    const [A, B, C] = P, w = C[0] - B[0], h = A[1] - B[1];
    return w > 0 && h > 0 && h / w >= 0.5 && h / w <= 1.05 && A[0] > 0.15 * w && A[0] < 0.75 * w;
  });
  const base = { unit: U, sub: SUB, instr: I, grid: 1, pts: 5 };
  const TT = (o) => T(Object.assign({}, base, o));

  /* ================= 標準（level 2） ================= */

  /* ---- 面積の比から辺の長さを求める（逆算） ---- */
  TT({ id: 'nzukei_hi_base_rev', level: 2, name: '面積の比から辺の長さを求める（逆算）', kw: '中学入試 面積比 底辺の比 高さが等しい 逆算 辺の長さ 三角形', sp: 28,
    gen(r) {
      const v = r.pick(['len', 'len', 'ae']);
      const A = [r.int(22, 34) / 10, 5], B = [0, 0], C = [7, 0], S0 = ar([A, B, C]);
      if (v === 'len') {
        const { m, n, k, t, tot } = tryUntil(() => ({ m: r.int(1, 5), n: r.int(1, 5), k: r.int(2, 9), t: r.int(1, 3), tot: r.chance(0.5) }),
          (z) => z.m !== z.n && gcd(z.m, z.n) === 1 && (z.m + z.n) * z.t >= 6 && (z.m + z.n) * z.t <= 24 && z.k * (z.m + z.n) <= 120 && z.k * (z.m + z.n) >= 20 && Math.min(z.m, z.n) / (z.m + z.n) >= 0.2);
        const s1 = m * k, s2 = n * k, S = s1 + s2, L = (m + n) * t, ans = m * t;
        const D = G2.lerp(B, C, m / (m + n));
        near(ar([A, B, D]) * S / S0, s1, 'base_rev ABD');
        near(ar([A, D, C]) * S / S0, s2, 'base_rev ADC');
        near(G2.dist(B, D) * L / G2.dist(B, C), ans, 'base_rev BD');
        const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(A, D), DK.pt(D, 'D', 's'), DK.dim(B, C, `${L} cm`, 1.4)];
        const given = tot ? `三角形 ABD の面積は ${s1} cm²，三角形 ABC の面積は ${S} cm²` : `三角形 ABD の面積は ${s1} cm²，三角形 ADC の面積は ${s2} cm²`;
        const L0 = ['【考え方】高さが等しい三角形の面積の比は，底辺の比に等しい。逆に，面積の比から底辺の比がわかる。'];
        if (tot) L0.push(`△ADC の面積は $${S}-${s1}=${s2}$（cm²）`);
        L0.push(`△ABD と △ADC は，頂点 A からの高さが等しいから\nBD：DC＝${rtr([s1, s2])}`);
        L0.push(`BD＝$${L}\\times\\frac{${m}}{${m + n}}=${ans}$（cm）`);
        return { q: `右の図で，点 D は三角形 ABC の辺 BC 上にあります。${given}，BC＝${L} cm です。BD の長さを求めなさい。`,
          a: `$${ans}$ cm`, e: L0.join('\n'), fig: fit(objs, 150) };
      }
      const { m, n, p, q, k, t } = tryUntil(() => ({ m: r.int(1, 4), n: r.int(1, 4), p: r.int(1, 4), q: r.int(1, 4), k: r.int(1, 4), t: r.int(1, 3) }),
        (z) => gcd(z.m, z.n) === 1 && gcd(z.p, z.q) === 1 && z.p !== z.q && (z.p + z.q) * z.t >= 5 && (z.p + z.q) * z.t <= 16
          && z.k * (z.m + z.n) * (z.p + z.q) >= 24 && z.k * (z.m + z.n) * (z.p + z.q) <= 160 && z.n / (z.m + z.n) >= 0.3 && z.n / (z.m + z.n) <= 0.75 && z.p / (z.p + z.q) >= 0.3 && z.p / (z.p + z.q) <= 0.75);
      const S = k * (m + n) * (p + q), sABD = k * m * (p + q), sADC = S - sABD, sADE = k * n * p, sDEC = k * n * q, M = (p + q) * t, ans = p * t;
      const D = G2.lerp(B, C, m / (m + n)), E = G2.lerp(A, C, p / (p + q));
      near(ar([A, B, D]) * S / S0, sABD, 'ae ABD');
      near(ar([A, D, E]) * S / S0, sADE, 'ae ADE');
      near(ar([D, C, E]) * S / S0, sDEC, 'ae DEC');
      near(G2.dist(A, E) * M / G2.dist(A, C), ans, 'ae AE');
      const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(A, D), TH(D, E), DK.pt(D, 'D', 's'), DK.pt(E, 'E', 'ne')];
      return { q: `右の図で，点 D は辺 BC 上，点 E は辺 AC 上にあります。三角形 ABC の面積は ${S} cm²，三角形 ABD の面積は ${sABD} cm²，三角形 ADE の面積は ${sADE} cm² で，AC＝${M} cm です。AE の長さを求めなさい。`,
        a: `$${ans}$ cm`,
        e: `【考え方】面積の比から底辺の比を求める。△ADE と △DEC は，頂点 D からの高さが等しい。\n△ADC＝$${S}-${sABD}=${sADC}$（cm²）\n△DEC＝$${sADC}-${sADE}=${sDEC}$（cm²）\nAE：EC＝△ADE：△DEC＝${rtr([sADE, sDEC])}\nAE＝$${M}\\times\\frac{${p}}{${p + q}}=${ans}$（cm）`,
        fig: fit(objs, 150) };
    } });

  /* ---- ピラミッド形（平行線で切った三角形）と面積の比 ---- */
  TT({ id: 'nzukei_hi_pyr', level: 2, name: 'ピラミッド形と面積の比（平行線で切る）', kw: '中学入試 面積比 相似 ピラミッド形 平行線 台形 相似比 形が同じ', sp: 30,
    gen(r) {
      const v = r.pick(['trap', 'rev']);
      const { m, n, k, lens, t } = tryUntil(() => ({ m: r.int(1, 4), n: r.int(1, 3), k: r.int(1, 8), lens: r.chance(0.5), t: r.int(1, 3) }),
        (z) => gcd(z.m, z.n) === 1 && z.m + z.n >= 3 && z.m + z.n <= 5 && z.k * (z.m + z.n) ** 2 >= 24 && z.k * (z.m + z.n) ** 2 <= 200 && z.m / (z.m + z.n) >= 0.3);
      const N = m + n, S = k * N * N, s = k * m * m, tr = S - s;
      const [A, B, C] = triBC(r, 6, 6 + (r.int(-10, 10) / 10));
      const D = G2.lerp(A, B, m / N), E = G2.lerp(A, C, m / N), S0 = ar([A, B, C]);
      near(ar([D, B, C, E]) * S / S0, tr, 'pyr trap');
      near(ar([A, D, E]) * S / S0, s, 'pyr ADE');
      const objs = [DK.poly([D, B, C, E], [], 'gray'), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.seg(D, E, { mk: 'p1' }), DK.seg(B, C, { mk: 'p1' }), DK.pt(D, 'D', 'w'), DK.pt(E, 'E', 'e')];
      const cond = lens ? `AD＝${m * t} cm，DB＝${n * t} cm` : `AD：DB＝${m}：${n}`;
      const L = ['【考え方】DE と BC が平行だから，△ADE と △ABC は形が同じ三角形（ピラミッド形）。形が同じ三角形の面積の比は，辺の比を 2 回かけた比になる。'];
      L.push(lens ? `AD：AB＝${m * t}：${N * t}${t > 1 ? `＝${m}：${N}` : ''}` : `AD：AB＝${m}：(${m}＋${n})＝${m}：${N}`);
      L.push(`△ADE：△ABC＝$(${m}\\times ${m}):(${N}\\times ${N})=${m * m}:${N * N}$`);
      L.push(`四角形 DBCE は，比の $${N * N}-${m * m}=${N * N - m * m}$ にあたる`);
      if (v === 'trap') L.push(`比の 1 にあたる面積は $${S}\\div ${N * N}=${k}$（cm²）`);
      else L.push(m === 1 ? `比の 1 にあたる面積は △ADE の ${s} cm²` : `比の 1 にあたる面積は $${s}\\div ${m * m}=${k}$（cm²）`);
      L.push(`四角形 DBCE＝$${k}\\times ${N * N - m * m}=${tr}$（cm²）`);
      const given = v === 'trap' ? `三角形 ABC の面積が ${S} cm²` : `三角形 ADE の面積が ${s} cm²`;
      return { q: `右の図で，点 D は辺 AB 上，点 E は辺 AC 上にあり，DE と BC は平行です。${cond} で，${given} のとき，色のついた四角形 DBCE の面積を求めなさい。`,
        a: `$${tr}$ cm²`, e: L.join('\n'), fig: fit(objs, 136) };
    } });

  /* ---- ちょうちょ形・ピラミッド形で長さを求める ---- */
  TT({ id: 'nzukei_hi_bfly_len', level: 2, name: 'ちょうちょ形・ピラミッド形で長さを求める', kw: '中学入試 相似 ちょうちょ形 ピラミッド形 平行線 長さ 辺の比 形が同じ', sp: 28,
    gen(r) {
      const v = r.pick(['bfly', 'bfly', 'pyr', 'pyr2']);
      if (v === 'bfly') {
        const o = tryUntil(() => ({ a: r.int(3, 10), b: r.int(3, 10), L: r.int(6, 20), xb: r(), tg: r.pick(['BO', 'OC']) }), (z) => {
          if (z.a === z.b || Math.max(z.a, z.b) > 1.8 * Math.min(z.a, z.b)) return false;
          const x = (z.a + z.b) / 2 + (z.xb - 0.5) * 0.4 * z.b;
          if (z.L <= x) return false;
          const h = Math.sqrt(z.L * z.L - x * x);
          return h >= 0.45 * Math.max(z.a, z.b) && h <= 0.95 * (z.a + z.b) / 1.6 && ok2(F(z.L * z.b, z.a + z.b)) && ok2(F(z.L * z.a, z.a + z.b)) && decStr(F(z.L * z.b, z.a + z.b)).length <= 4;
        });
        const { a, b, L, tg } = o;
        const x = (a + b) / 2 + (o.xb - 0.5) * 0.4 * b, h = Math.sqrt(L * L - x * x);
        const C = [0, 0], D = [b, 0], B = [x, h], A = [x - a, h], O = G2.inter(A, D, B, C);
        const ans = tg === 'BO' ? F(L * a, a + b) : F(L * b, a + b), ra = red([a, b]);
        near(G2.dist(B, C), L, 'bfly BC');
        near(G2.dist(tg === 'BO' ? B : O, tg === 'BO' ? O : C), ans.v, 'bfly ans');
        const objs = [DK.seg(A, B, { mk: 'p1' }), DK.seg(C, D, { mk: 'p1' }), DK.seg(A, D), DK.seg(B, C), DK.pt(A, 'A', 'w'), DK.pt(B, 'B', 'e'), DK.pt(C, 'C', 'w'), DK.pt(D, 'D', 'e'),
          DK.pt(O, 'O', 'e', { dot: true }), DK.dim(B, A, `${a} cm`, 0.6), DK.dim(C, D, `${b} cm`, 0.6)];
        const pr = tg === 'BO' ? ra[0] : ra[1];
        return { q: `右の図で，AB と CD は平行で，AB＝${a} cm，CD＝${b} cm です。AD と BC の交わる点を O とします。BC＝${L} cm のとき，${tg} の長さを求めなさい。`,
          a: `$${num(ans)}$ cm`,
          e: `【考え方】AB と CD が平行だから，△OAB と △ODC は形が同じ三角形（ちょうちょ形）。対応する辺の比は等しい。\nBO と CO が対応するから BO：OC＝AB：DC＝${rtr([a, b])}\n${tg} は BC を ${ra[0]}＋${ra[1]}＝${ra[0] + ra[1]} に分けた ${pr} つ分だから\n${tg}＝$${L}\\times\\frac{${pr}}{${ra[0] + ra[1]}}=${num(ans)}$（cm）`,
          fig: fit(objs, 148) };
      }
      const o = tryUntil(() => ({ p: r.int(2, 9), q: r.int(2, 9), c: r.int(3, 12) }), (z) => {
        const bc = F(z.c * (z.p + z.q), z.p);
        return z.p !== z.q && bc.isInt && bc.v <= 24 && z.p / (z.p + z.q) >= 0.3 && z.p / (z.p + z.q) <= 0.7 && bc.v / (z.p + z.q) >= 0.7 && bc.v / (z.p + z.q) <= 1.4;
      });
      const { p, q, c } = o, bc = c * (p + q) / p, AB = p + q;
      /* 実際の長さ：BC を横にして，AB の長さが p＋q になる位置に A をおく */
      const ang = tryUntil(() => r.int(52, 78), (g) => { const x = AB * Math.cos(g * Math.PI / 180); return x >= 0.15 * bc && x <= 0.7 * bc; });
      const B2 = [0, 0], C2 = [bc, 0], A2 = G2.mul(G2.dir(ang), AB);
      const D = G2.lerp(A2, B2, p / AB), E = G2.lerp(A2, C2, p / AB);
      near(G2.dist(D, E), c, 'pyr DE');
      near(G2.dist(A2, D), p, 'pyr AD');
      const objs = [DK.poly([A2, B2, C2], ['A', 'B', 'C'], 'none'), DK.seg(D, E, { mk: 'p1' }), DK.seg(B2, C2, { mk: 'p1' }), DK.pt(D, 'D', 'w'), DK.pt(E, 'E', 'e'),
        DK.dimAway(A2, D, `${p} cm`, C2, 0.6), DK.dimTo(D, E, `${c} cm`, A2, 0.5)];
      if (v === 'pyr') {
        objs.push(DK.dimAway(D, B2, `${q} cm`, C2, 0.6));
        return { q: `右の図で，点 D は辺 AB 上，点 E は辺 AC 上にあり，DE と BC は平行です。AD＝${p} cm，DB＝${q} cm，DE＝${c} cm のとき，BC の長さを求めなさい。`,
          a: `$${bc}$ cm`,
          e: `【考え方】DE と BC が平行だから，△ADE と △ABC は形が同じ三角形（ピラミッド形）。対応する辺の比は等しい。\nAB＝$${p}+${q}=${AB}$（cm）\nDE：BC＝AD：AB＝${rtr([p, AB])}\nBC＝$${c}\\times\\frac{${red([p, AB])[1]}}{${red([p, AB])[0]}}=${bc}$（cm）`,
          fig: fit(objs, 136) };
      }
      objs.push(DK.dim(B2, C2, `${bc} cm`, 0.6));
      const dbv = F(p * (bc - c), c), rr = red([c, bc]);
      chkOk(ok2(dbv), 'pyr2 clean');
      near(G2.dist(D, B2), dbv.v, 'pyr2 DB');
      return { q: `右の図で，点 D は辺 AB 上，点 E は辺 AC 上にあり，DE と BC は平行です。AD＝${p} cm，DE＝${c} cm，BC＝${bc} cm のとき，DB の長さを求めなさい。`,
        a: `$${num(dbv)}$ cm`,
        e: `【考え方】DE と BC が平行だから，△ADE と △ABC は形が同じ三角形（ピラミッド形）。対応する辺の比は等しい。\nAD：AB＝DE：BC＝${rtr([c, bc])}\nAB＝$${p}\\times\\frac{${rr[1]}}{${rr[0]}}=${num(F(p * rr[1], rr[0]))}$（cm）\nDB＝$${num(F(p * rr[1], rr[0]))}-${p}=${num(dbv)}$（cm）`,
        fig: fit(objs, 136) };
    } });

  /* ---- 台形の対角線でできる 4 つの三角形 ---- */
  const trapFig = (r, a, b, t) => {
    const AD = a * t, BC = b * t, h = BC * (0.42 + 0.14 * r()), p = (BC - AD) * (0.3 + 0.4 * r());
    const B = [0, 0], C = [BC, 0], A = [p, h], D = [p + AD, h];
    return { A, B, C, D, O: G2.inter(A, C, B, D) };
  };
  /* ∠XPY の内側に点の名前 */
  const ptIn = (P, n, X, Y, pd) => {
    const a = G2.deg(P, X); let d = G2.deg(P, Y) - a;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    return DK.pt(P, n, (a + d / 2 + 360) % 360, { pd: pd || 14 });
  };
  const trapRatioLine = (a, b) => `△OAD：△OAB：△OCD：△OBC＝(${a}×${a})：(${a}×${b})：(${a}×${b})：(${b}×${b})＝${a * a}：${a * b}：${a * b}：${b * b}`;

  TT({ id: 'nzukei_hi_trap4', level: 2, name: '台形の対角線でできる 4 つの三角形', kw: '中学入試 面積比 台形 対角線 ちょうちょ形 4 つの三角形 形が同じ', sp: 30,
    gen(r) {
      const v = r.pick(['whole', 'side', 'tot', 'obc']);
      const { a, b, k, t } = tryUntil(() => ({ a: r.int(1, 4), b: r.int(2, 5), k: r.int(1, 6), t: r.int(1, 3) }),
        (z) => z.a < z.b && gcd(z.a, z.b) === 1 && z.a / z.b >= 0.3 && z.a * z.t >= 3 && z.b * z.t >= 6 && z.b * z.t <= 15 && z.k * (z.a + z.b) ** 2 >= 25 && z.k * (z.a + z.b) ** 2 <= 200);
      const { A, B, C, D, O } = trapFig(r, a, b, t);
      const tot = k * (a + b) ** 2, sAD = k * a * a, sAB = k * a * b, sBC = k * b * b, S0 = ar([A, B, C, D]);
      near(ar([O, A, D]) * tot / S0, sAD, 'trap4 OAD'); near(ar([O, A, B]) * tot / S0, sAB, 'trap4 OAB');
      near(ar([O, C, D]) * tot / S0, sAB, 'trap4 OCD'); near(ar([O, B, C]) * tot / S0, sBC, 'trap4 OBC');
      const giv = { whole: ['OAD', sAD, a * a], side: ['OBC', sBC, b * b], tot: ['ABCD', tot, (a + b) ** 2], obc: ['OAB', sAB, a * b] }[v];
      const ask = { whole: ['ABCD', tot, (a + b) ** 2], side: ['OAB', sAB, a * b], tot: ['OCD', sAB, a * b], obc: ['OBC', sBC, b * b] }[v];
      const shade = { ABCD: [A, B, C, D], OAB: [O, A, B], OCD: [O, C, D], OBC: [O, B, C] }[ask[0]];
      const objs = [DK.poly(shade, [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, D), ptIn(O, 'O', A, B, 16),
        DK.dim(D, A, `${a * t} cm`, 0.6), DK.dim(B, C, `${b * t} cm`, 0.6)];
      const nm = (s) => (s === 'ABCD' ? '台形 ABCD' : `三角形 ${s}`);
      const sym = (s) => (s === 'ABCD' ? '台形 ABCD' : `△${s}`);
      const L = ['【考え方】AD と BC が平行だから，△OAD と △OCB は形が同じ三角形（ちょうちょ形）。そこから 4 つの三角形の面積の比を求める。',
        `AO：OC＝DO：OB＝AD：CB＝${rtr([a * t, b * t])}`,
        `高さが等しい三角形の面積の比は底辺の比だから，△OAD：△OAB＝OD：OB＝${a}：${b}，△OAB：△OBC＝OA：OC＝${a}：${b}`,
        trapRatioLine(a, b)];
      if (ask[0] === 'ABCD') L.push(`台形全体は，比の $${a * a}+${a * b}\\times 2+${b * b}=${(a + b) ** 2}$ にあたる`);
      if (giv[0] === 'ABCD') L.push(`台形全体は，比の $${a * a}+${a * b}\\times 2+${b * b}=${(a + b) ** 2}$ にあたる`);
      L.push(giv[2] === 1 ? `比の 1 にあたる面積は ${sym(giv[0])} の ${giv[1]} cm²` : `比の 1 にあたる面積は $${giv[1]}\\div ${giv[2]}=${k}$（cm²）`);
      L.push(`${sym(ask[0])}＝$${k}\\times ${ask[2]}=${ask[1]}$（cm²）`);
      const shown = ask[0] === 'ABCD' ? '色のついた台形 ABCD' : `色のついた三角形 ${ask[0]}`;
      return { q: `右の図の四角形 ABCD は，AD と BC が平行な台形で，AD＝${a * t} cm，BC＝${b * t} cm です。対角線の交わる点を O とします。${nm(giv[0])} の面積が ${giv[1]} cm² のとき，${shown} の面積を求めなさい。`,
        a: `$${ask[1]}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
    } });

  /* ================= 応用（level 3） ================= */

  /* ---- 1 つの角が共通な三角形（はさむ 2 辺の積の比） ---- */
  TT({ id: 'nzukei_hi_share', level: 3, name: '1 つの角が共通な三角形の面積の比', kw: '中学入試 面積比 角が共通 2 辺の積 補助線 高さが等しい 三角形', sp: 30,
    gen(r) {
      const v = r.pick(['ade', 'quad', 'rev']);
      const o = tryUntil(() => ({ p: r.int(1, 4), q: r.int(1, 4), s: r.int(1, 4), t: r.int(1, 4), k: r.int(1, 6), lens: r.chance(0.5), u: r.int(1, 3), w: r.int(1, 3) }),
        (z) => gcd(z.p, z.q) === 1 && gcd(z.s, z.t) === 1 && z.p + z.q >= 3 && z.s + z.t >= 3 && !(z.p === z.s && z.q === z.t)
          && z.k * (z.p + z.q) * (z.s + z.t) >= 30 && z.k * (z.p + z.q) * (z.s + z.t) <= 200
          && z.p / (z.p + z.q) >= 0.3 && z.s / (z.s + z.t) >= 0.3 && z.p / (z.p + z.q) <= 0.8 && z.s / (z.s + z.t) <= 0.8
          && (z.p + z.q) * z.u >= 4 && (z.s + z.t) * z.w >= 4 && (z.p + z.q) * z.u / ((z.s + z.t) * z.w) >= 0.7 && (z.p + z.q) * z.u / ((z.s + z.t) * z.w) <= 1.4);
      const { p, q, s, t, k, lens, u, w } = o;
      const S = k * (p + q) * (s + t), sADE = k * p * s, sABE = k * (p + q) * s;
      const [A, B, C] = triBC(r, (p + q) * u, (s + t) * w);
      const D = G2.lerp(A, B, p / (p + q)), E = G2.lerp(A, C, s / (s + t)), S0 = ar([A, B, C]);
      near(ar([A, D, E]) * S / S0, sADE, 'share ADE'); near(ar([A, B, E]) * S / S0, sABE, 'share ABE');
      if (lens) { near(G2.dist(A, D), p * u, 'share AD'); near(G2.dist(A, E), s * w, 'share AE'); }
      const objs = [];
      if (v === 'ade') objs.push(DK.poly([A, D, E], [], 'gray'));
      if (v === 'quad') objs.push(DK.poly([D, B, C, E], [], 'gray'));
      objs.push(DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(D, E), DK.pt(D, 'D', 'w'), DK.pt(E, 'E', 'e'), DK.ans(TH(B, E, { dash: true })));
      const cond = lens ? `AD＝${p * u} cm，DB＝${q * u} cm，AE＝${s * w} cm，EC＝${t * w} cm` : `AD：DB＝${p}：${q}，AE：EC＝${s}：${t}`;
      const aeac = lens ? rtr([s * w, (s + t) * w]) : `${s}：${s + t}`, adab = lens ? rtr([p * u, (p + q) * u]) : `${p}：${p + q}`;
      const L = ['【考え方】補助線 BE をひいて，「高さが等しい三角形の面積の比は底辺の比」を 2 回使う。', '（まとめると，角 A が共通な三角形の面積の比は，角 A をはさむ 2 辺の積の比）'];
      let q0, ans;
      if (v === 'rev') {
        ans = S;
        L.push(`△ADE と △ABE は高さが等しく，AD：AB＝${adab} だから\n△ABE＝$${sADE}\\times${fq(p + q, p)}=${sABE}$（cm²）`);
        L.push(`△ABE と △ABC は高さが等しく，AE：AC＝${aeac} だから\n△ABC＝$${sABE}\\times${fq(s + t, s)}=${S}$（cm²）`);
        q0 = `三角形 ADE の面積が ${sADE} cm² のとき，三角形 ABC の面積を求めなさい。`;
      } else {
        L.push(`△ABE と △ABC は高さが等しく，AE：AC＝${aeac} だから\n△ABE＝$${S}\\times\\frac{${s}}{${s + t}}=${sABE}$（cm²）`);
        L.push(`△ADE と △ABE は高さが等しく，AD：AB＝${adab} だから\n△ADE＝$${sABE}\\times\\frac{${p}}{${p + q}}=${sADE}$（cm²）`);
        if (v === 'quad') { ans = S - sADE; L.push(`四角形 DBCE＝$${S}-${sADE}=${ans}$（cm²）`); q0 = `三角形 ABC の面積が ${S} cm² のとき，色のついた四角形 DBCE の面積を求めなさい。`; }
        else { ans = sADE; q0 = `三角形 ABC の面積が ${S} cm² のとき，色のついた三角形 ADE の面積を求めなさい。`; }
      }
      return { q: `右の図で，点 D は辺 AB 上，点 E は辺 AC 上にあり，${cond} です。${q0}`, a: `$${ans}$ cm²`, e: L.join('\n'), fig: fit(objs, 148) };
    } });

  /* ---- 平行四辺形の辺上の点と対角線（ちょうちょ形） ---- */
  TT({ id: 'nzukei_hi_para_bfly', level: 3, name: '平行四辺形の対角線とちょうちょ形', kw: '中学入試 面積比 平行四辺形 対角線 ちょうちょ形 形が同じ 辺の比', sp: 32,
    gen(r) {
      const v = r.pick(['bfc', 'abf', 'aef', 'efcd']);
      const { m, n, k } = tryUntil(() => ({ m: r.int(1, 3), n: r.int(1, 3), k: r.int(1, 6) }),
        (z) => gcd(z.m, z.n) === 1 && 2 * z.k * (z.m + z.n) * (2 * z.m + z.n) >= 36 && 2 * z.k * (z.m + z.n) * (2 * z.m + z.n) <= 240);
      const S = 2 * k * (m + n) * (2 * m + n), half = S / 2;
      const sk = r.int(15, 25) / 10, W = 7, H = r.int(36, 44) / 10;
      const B = [0, 0], C = [W, 0], A = [sk, H], D = [sk + W, H], E = G2.lerp(A, D, m / (m + n)), Fp = G2.inter(B, E, A, C), S0 = ar([A, B, C, D]);
      const sBFC = k * (m + n) ** 2, sABF = k * m * (m + n), sAEF = k * m * m, sEFCD = half - sAEF;
      near(ar([Fp, B, C]) * S / S0, sBFC, 'pb BFC'); near(ar([A, B, Fp]) * S / S0, sABF, 'pb ABF');
      near(ar([A, E, Fp]) * S / S0, sAEF, 'pb AEF'); near(ar([E, Fp, C, D]) * S / S0, sEFCD, 'pb EFCD');
      const reg = { bfc: [Fp, B, C], abf: [A, B, Fp], aef: [A, E, Fp], efcd: [E, Fp, C, D] }[v];
      const objs = [DK.poly(reg, [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, E), DK.pt(E, 'E', 'n'), ptIn(Fp, 'F', B, C, 13)];
      const nm = { bfc: '三角形 FBC', abf: '三角形 ABF', aef: '三角形 AEF', efcd: '四角形 EFCD' }[v];
      const cond = m === n ? '点 E は辺 AD の真ん中の点です' : `点 E は辺 AD 上にあって AE：ED＝${m}：${n} です`;
      const L = ['【考え方】AE と BC は平行だから，△FAE と △FCB は形が同じ三角形（ちょうちょ形）。辺の比から面積の比を求める。',
        `CB＝AD だから，AF：FC＝EF：FB＝AE：CB＝${m}：${m + n}`,
        `△ABC は平行四辺形の半分で $${S}\\div 2=${half}$（cm²）`];
      let ans;
      if (v === 'bfc') { ans = sBFC; L.push(`△FBC と △ABC は高さが等しく，FC：AC＝${m + n}：${2 * m + n} だから\n△FBC＝$${half}\\times\\frac{${m + n}}{${2 * m + n}}=${ans}$（cm²）`); }
      else {
        L.push(`△ABF と △ABC は高さが等しく，AF：AC＝${m}：${2 * m + n} だから\n△ABF＝$${half}\\times\\frac{${m}}{${2 * m + n}}=${sABF}$（cm²）`);
        if (v === 'abf') ans = sABF;
        else {
          L.push(`△AEF と △ABF は高さが等しく，EF：FB＝${m}：${m + n} だから\n△AEF＝$${sABF}\\times\\frac{${m}}{${m + n}}=${sAEF}$（cm²）`);
          if (v === 'aef') ans = sAEF;
          else { ans = sEFCD; L.push(`△ACD も平行四辺形の半分で ${half} cm² だから\n四角形 EFCD＝$${half}-${sAEF}=${ans}$（cm²）`); }
        }
      }
      return { q: `右の図の四角形 ABCD は，面積が ${S} cm² の平行四辺形です。${cond}。対角線 AC と線分 BE の交わる点を F とするとき，色のついた${nm} の面積を求めなさい。`,
        a: `$${ans}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
    } });

  /* ---- 長方形・直角三角形の中の形が同じ三角形（長さ） ---- */
  TT({ id: 'nzukei_hi_rect_sim', level: 3, name: '長方形・直角三角形の中の形が同じ三角形（長さ）', kw: '中学入試 相似 直角三角形 長方形 正方形 垂線 形が同じ 長さ', sp: 30,
    gen(r) {
      const v = r.pick(['perp', 'perp', 'sq']);
      if (v === 'perp') {
        const o = tryUntil(() => ({ s: r.int(1, 4), sw: r.chance(0.5), W: r.int(5, 20), tg: r.pick(['DF', 'AF']) }), (z) => {
          const ab = z.sw ? 4 * z.s : 3 * z.s, be = z.sw ? 3 * z.s : 4 * z.s;
          return z.W >= be + 1 && 5 * z.s - z.W * be / (5 * z.s) >= 0.9 * z.s && z.W / ab >= 1.2 && z.W / ab <= 2 && ok2(F(z.W * ab, 5 * z.s)) && ok2(F(z.W * be, 5 * z.s));
        });
        const { s, sw, W, tg } = o, AB = sw ? 4 * s : 3 * s, BE = sw ? 3 * s : 4 * s, AE = 5 * s;
        const A = [0, AB], B = [0, 0], C = [W, 0], D = [W, AB], E = [BE, 0], Fp = G2.foot(D, A, E);
        const dfv = F(W * AB, AE), afv = F(W * BE, AE), ans = tg === 'DF' ? dfv : afv;
        near(G2.dist(A, E), AE, 'perp AE'); near(G2.dist(D, Fp), dfv.v, 'perp DF'); near(G2.dist(A, Fp), afv.v, 'perp AF');
        const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, E), TH(D, Fp), DK.ra(Fp, D, E), DK.pt(E, 'E', 'ne'), DK.pt(Fp, 'F', G2.deg(D, Fp), { pd: 14 }),
          DK.dim(A, B, `${AB} cm`, 0.6), DK.dim(B, E, `${BE} cm`, 0.6), DK.dim(D, A, `${W} cm`, 0.6)];
        const pair = tg === 'DF' ? ['DF', 'AB', AB] : ['AF', 'EB', BE];
        return { q: `右の図の長方形 ABCD で，点 E は辺 BC 上の点です。AB＝${AB} cm，BE＝${BE} cm，AE＝${AE} cm，AD＝${W} cm です。点 D から AE に垂直な線 DF をひくとき，${tg} の長さを求めなさい。`,
          a: `$${num(ans)}$ cm`,
          e: `【考え方】直角三角形 ABE と DFA は，角の大きさがすべて等しいから形が同じ三角形。対応する辺の比を使う。\n∠ABE＝∠DFA＝90°，AD と BC が平行だから ∠AEB＝∠DAF（錯角）\nよって △ABE と △DFA は形が同じで，斜辺 AE と DA，AB と DF，EB と AF が対応する。\n${pair[0]}：DA＝${pair[1]}：AE＝${rtr([pair[2], AE])}\n${pair[0]}＝$${W}\\times\\frac{${red([pair[2], AE])[0]}}{${red([pair[2], AE])[1]}}=${num(ans)}$（cm）`,
          fig: fit(objs, 150) };
      }
      const { a, b } = tryUntil(() => ({ a: r.int(3, 15), b: r.int(3, 15) }), (z) => z.a !== z.b && z.a / z.b >= 0.5 && z.a / z.b <= 1.6 && ok2(F(z.a * z.b, z.a + z.b)) && decStr(F(z.a * z.b, z.a + z.b)).length <= 3);
      const sv = F(a * b, a + b), s = sv.v, rr = red([a, b]);
      const B = [0, 0], A = [0, a], C = [b, 0], D = [0, s], E = [s, s], Fq = [s, 0];
      /* AD が短い（三角形が横長）ときは D を右上に置くすき間がないので，正方形の内がわ（左上のかど）に置く */
      const tight = a / b < 0.65;
      near(G2.inter(A, C, D, [1, s])[0], s, 'sq E on AC');
      const objs = [DK.poly([D, B, Fq, E], [], 'gray'), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.ra(B, C, A), (tight ? DK.pt(D, 'D', 315, { pd: 14 }) : ptIn(D, 'D', A, E, 13)), DK.pt(E, 'E', 'ne'), DK.pt(Fq, 'F', 's'),
        DK.dim(A, B, `${a} cm`, 1.2), DK.dim(B, C, `${b} cm`, 1.4)];
      return { q: `右の図のように，∠B＝90° の直角三角形 ABC の中に，正方形 DBFE がぴったり入っています。点 D は辺 AB 上，点 E は辺 AC 上，点 F は辺 BC 上にあります。AB＝${a} cm，BC＝${b} cm のとき，正方形の 1 辺の長さを求めなさい。`,
        a: `$${num(sv)}$ cm`,
        e: `【考え方】DE と BC は平行だから，△ADE と △ABC は形が同じ三角形（ピラミッド形）。\nAD：DE＝AB：BC＝${rtr([a, b])}\nDE と DB はどちらも正方形の 1 辺で等しいから，AD：DB＝${rr[0]}：${rr[1]}\nDB＝$${a}\\times\\frac{${rr[1]}}{${rr[0] + rr[1]}}=${num(sv)}$（cm）`,
        fig: fit(objs, 140) };
    } });

  /* ---- 影の問題（かべにうつる影・電灯の影） ---- */
  TT({ id: 'nzukei_hi_shadow', level: 3, name: '影の長さ（かべにうつる影・電灯の影）', kw: '中学入試 相似 影 かげ 木 棒 かべ 電灯 形が同じ', sp: 30,
    gen(r) {
      const v = r.pick(['wall', 'wall', 'lamp', 'lamp_h']);
      if (v === 'wall') {
        const o = tryUntil(() => ({ qq: r.pick(['0.8', '1.2', '1.25', '1.5', '1.6', '2', '2.5']), d: r.int(3, 10), h10: r.int(5, 30) }), (z) => {
          const up = F(z.d).div(fd(z.qq)), T = up.add(F(z.h10, 10));
          return ok2(up) && decStr(up).length <= 3 && T.v <= 12 && T.v >= 3 && T.v / z.d >= 0.5 && T.v / z.d <= 1.6 && z.h10 / 10 <= 0.6 * T.v;
        });
        const { qq, d } = o, h = F(o.h10, 10), up = F(d).div(fd(qq)), T = up.add(h);
        const Tv = T.v, hv = h.v, wt = Math.max(hv + 1.5, Tv * 0.75);
        const top = [0, Tv], hit = [d, hv];
        /* 光の線が上の部分のかげに合う（水平な線の上の三角形） */
        near((Tv - hv) / d, fd(qq).v ** -1, 'wall ray');
        const objs = [DK.poly([[d, 0], [d + 0.45, 0], [d + 0.45, wt], [d, wt]], [], 'hatch', { w: 1 }), DK.seg([-1, 0], [d + 0.45, 0], { w: 1.7 }), DK.seg([0, 0], top, { w: 3 }),
          DK.seg(top, hit, { dash: true, w: 1.2 }), DK.seg([d, 0], hit, { w: 3.2 }), DK.txt([-0.7, Tv * 0.55], '木', { sz: 13 }), DK.txt([d + 0.23, wt + 0.45], 'かべ', { sz: 12 }),
          DK.dim([0, 0], [d, 0], `${d} m`, 0.6), DK.dim([d + 0.45, 0], [d + 0.45, hv], `${decStr(h)} m`, 0.6), DK.ans(TH([0, hv], hit, { dash: true }))];
        return { q: `右の図のように，木のかげの一部がかべにうつっています。地面にできたかげの長さは ${d} m，かべにうつったかげの高さは ${decStr(h)} m でした。同じ時刻に，長さ 1 m の棒を地面にまっすぐ立てると，かげの長さは ${qq} m でした。木の高さを求めなさい。ただし，木もかべも地面に垂直です。`,
          a: `$${dec(T)}$ m`,
          e: `【考え方】かべにうつったかげの上のはしから，木に向かって水平な線をひいて，木を 2 つの部分に分けて考える。\n水平な線より下の部分は，かべのかげと同じ ${decStr(h)} m\n水平な線より上の部分は，水平な線の上に長さ ${d} m のかげをつくると考えられる。\n棒の長さ：かげの長さ＝1：${qq} だから，上の部分は $${d}\\div ${qq}=${dec(up)}$（m）\n木の高さは $${dec(up)}+${decStr(h)}=${dec(T)}$（m）`,
          fig: fit(objs, 135) };
      }
      const o = tryUntil(() => ({ H: r.pick(['3', '3.5', '4', '4.5', '5', '6']), h: r.pick(['1.2', '1.5', '1.6', '1.8']), d: r.int(2, 8) }), (z) => {
        const H = fd(z.H), h = fd(z.h), s = h.mul(z.d).div(H.sub(h));
        return ok2(s) && decStr(s).length <= 4 && s.v >= 0.8 && s.v <= 6 && H.v / (z.d + s.v) >= 0.5 && H.v / (z.d + s.v) <= 1.1;
      });
      const H = fd(o.H), h = fd(o.h), d = o.d, s = h.mul(d).div(H.sub(h));
      const ratio = red([h.mul(10).n, H.mul(10).n]), sl = s.v;
      const tip = [d + sl, 0], lamp = [0, H.v], head = [d, h.v];
      near(G2.inter(lamp, tip, [d, 0], [d, 5])[1], h.v, 'lamp ray');
      const objs = [DK.seg([-0.8, 0], [d + sl + 0.8, 0], { w: 1.7 }), DK.seg([0, 0], lamp, { w: 2.6 }), DK.seg([-0.35, H.v], [0, H.v], { w: 2.6 }), DK.seg([d, 0], head, { w: 3.2 }),
        DK.seg(lamp, tip, { dash: true, w: 1.2 }), DK.seg([d, 0], tip, { w: 4 }), DK.txt([0.6 + 0.5 * Math.max(1, (d + sl) / 6), H.v + 0.45 * Math.max(1, (d + sl) / 6)], '電灯', { sz: 12 }), DK.txt([d - 0.35 - 0.6 * Math.max(1, (d + sl) / 6), h.v * 0.6], '人', { sz: 12 }),
        DK.dim([0, 0], [d, 0], `${d} m`, 0.6)];
      if (v === 'lamp') {
        objs.push(DK.dim(lamp, [0, 0], `${o.H} m`, 0.6));
        return { q: `右の図のように，高さ ${o.H} m の電灯の真下から ${d} m はなれたところに，身長 ${o.h} m の人がまっすぐに立っています。このとき，電灯の光によって地面にできる人のかげの長さを求めなさい。`,
          a: `$${dec(s)}$ m`,
          e: `【考え方】電灯の先・電灯の根もと・かげの先でできる大きい三角形と，人の頭・足もと・かげの先でできる小さい三角形は形が同じ（ピラミッド形）。\n身長：電灯の高さ＝${o.h}：${o.H}＝${ratio[0]}：${ratio[1]}\nだから，かげ：（かげ＋電灯から人まで）＝${ratio[0]}：${ratio[1]}\n電灯から人までの ${d} m は，比の $${ratio[1]}-${ratio[0]}=${ratio[1] - ratio[0]}$ にあたる。\nかげの長さは $${d}\\times\\frac{${ratio[0]}}{${ratio[1] - ratio[0]}}=${dec(s)}$（m）`,
          fig: fit(objs, 150) };
      }
      objs.push(DK.dim([d, 0], tip, `${dec(s)} m`, 0.6));
      const sr = s.div(F(d).add(s)), rr = [sr.n, sr.d];
      chkEq(F(rr[0], rr[1]).mul(H), h, 'lamp_h ratio');
      return { q: `右の図のように，電灯の真下から ${d} m はなれたところに，身長 ${o.h} m の人がまっすぐに立つと，電灯の光によって地面にできたかげの長さは ${dec(s)} m でした。電灯の高さを求めなさい。`,
        a: `$${dec(H)}$ m`,
        e: `【考え方】電灯の先・電灯の根もと・かげの先でできる大きい三角形と，人の頭・足もと・かげの先でできる小さい三角形は形が同じ（ピラミッド形）。\nかげ＋電灯から人まで＝$${dec(s)}+${d}=${dec(F(d).add(s))}$（m）\nかげ：（かげ＋電灯から人まで）＝${dec(s)}：${dec(F(d).add(s))}${dec(s) === String(rr[0]) && dec(F(d).add(s)) === String(rr[1]) ? '' : `＝${rr[0]}：${rr[1]}`}\n身長：電灯の高さ も ${rr[0]}：${rr[1]} だから\n電灯の高さは $${o.h}\\times\\frac{${rr[1]}}{${rr[0]}}=${dec(H)}$（m）`,
        fig: fit(objs, 150) };
    } });

  /* ---- 台形の 4 つの三角形（面積から比を見つける） ---- */
  TT({ id: 'nzukei_hi_trap_rev', level: 3, name: '台形の 4 つの三角形（面積から比を見つける）', kw: '中学入試 面積比 台形 対角線 ちょうちょ形 逆算 形が同じ', sp: 32,
    gen(r) {
      const v = r.pick(['total', 'obc', 'ad']);
      const { a, b, k, t } = tryUntil(() => ({ a: r.int(1, 4), b: r.int(2, 5), k: r.int(1, 6), t: r.int(1, 3) }),
        (z) => z.a < z.b && gcd(z.a, z.b) === 1 && z.a / z.b >= 0.3 && z.a * z.t >= 3 && z.b * z.t >= 6 && z.b * z.t <= 15 && z.k * (z.a + z.b) ** 2 <= 200 && z.k * z.a * z.a >= 3 && (v !== 'total' || z.k > 1 || z.a > 1));
      const { A, B, C, D, O } = trapFig(r, a, b, t);
      const tot = k * (a + b) ** 2, sAD = k * a * a, sAB = k * a * b, sBC = k * b * b, S0 = ar([A, B, C, D]);
      near(ar([O, A, D]) * tot / S0, sAD, 'tr OAD'); near(ar([O, A, B]) * tot / S0, sAB, 'tr OAB'); near(ar([O, B, C]) * tot / S0, sBC, 'tr OBC');
      const objs = [];
      if (v === 'total') objs.push(DK.poly([A, B, C, D], [], 'gray'));
      if (v === 'obc') objs.push(DK.poly([O, B, C], [], 'gray'));
      objs.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, D), ptIn(O, 'O', A, B, 16));
      if (v === 'ad') objs.push(DK.dim(B, C, `${b * t} cm`, 0.6));
      const L = [];
      if (v === 'total') {
        L.push('【考え方】△OAD と △OCB は形が同じ三角形（ちょうちょ形）。面積の比が「同じ数を 2 回かけた数」の比になることから，辺の比を見つける。',
          `△OAD：△OBC＝${rtr([sAD, sBC])}＝(${a}×${a})：(${b}×${b})`,
          `形が同じ三角形の面積の比は辺の比を 2 回かけた比だから，OD：OB＝${a}：${b}`,
          `△OAB と △OAD は高さが等しく，底辺の比が OB：OD＝${b}：${a} だから\n△OAB＝$${sAD}\\times${fq(b, a)}=${sAB}$（cm²）`,
          `△OCD も同じように ${sAB} cm²（△ABD＝△ACD から △OAB＝△OCD）`,
          `台形 ABCD＝$${sAD}+${sAB}+${sAB}+${sBC}=${tot}$（cm²）`);
        return { q: `右の図の四角形 ABCD は，AD と BC が平行な台形です。対角線の交わる点を O とすると，三角形 OAD の面積は ${sAD} cm²，三角形 OBC の面積は ${sBC} cm² です。色のついた台形 ABCD の面積を求めなさい。`,
          a: `$${tot}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
      }
      if (v === 'obc') {
        L.push('【考え方】高さが等しい三角形の面積の比から辺の比を求め，ちょうちょ形で反対側の辺の比に移す。',
          `△OAD と △OAB は，底辺を OD，OB とみると高さが等しいから\nOD：OB＝${rtr([sAD, sAB])}`,
          `AD と BC が平行だから，△OAD と △OCB は形が同じ三角形（ちょうちょ形）で，OA：OC＝OD：OB＝${a}：${b}`,
          `△OBC と △OAB は高さが等しく，底辺の比が OC：OA＝${b}：${a} だから\n△OBC＝$${sAB}\\times${fq(b, a)}=${sBC}$（cm²）`);
        return { q: `右の図の四角形 ABCD は，AD と BC が平行な台形です。対角線の交わる点を O とすると，三角形 OAD の面積は ${sAD} cm²，三角形 OAB の面積は ${sAB} cm² です。色のついた三角形 OBC の面積を求めなさい。`,
          a: `$${sBC}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
      }
      const adv = F(a * t);
      L.push('【考え方】高さが等しい三角形の面積の比から辺の比を求め，ちょうちょ形で AD：BC に移す。',
        `△OAB と △OBC は，底辺を OA，OC とみると高さが等しいから\nOA：OC＝${rtr([sAB, sBC])}`,
        `AD と BC が平行だから，△OAD と △OCB は形が同じ三角形（ちょうちょ形）で，AD：CB＝OA：OC＝${a}：${b}`,
        `AD＝$${b * t}\\times\\frac{${a}}{${b}}=${num(adv)}$（cm）`);
      return { q: `右の図の四角形 ABCD は，AD と BC が平行な台形で，BC＝${b * t} cm です。対角線の交わる点を O とすると，三角形 OAB の面積は ${sAB} cm²，三角形 OBC の面積は ${sBC} cm² です。AD の長さを求めなさい。`,
        a: `$${num(adv)}$ cm`, e: L.join('\n'), fig: fit(objs, 150) };
    } });

  /* ---- 比を 2 段階でたどる（面積の比 → 長さ，全体の何倍） ---- */
  TT({ id: 'nzukei_hi_chain', level: 3, name: '比を 2 段階でたどる（面積の比と長さ・全体の何倍）', kw: '中学入試 面積比 底辺の比 2 段階 何倍 平行四辺形 三角形 逆算', sp: 30,
    gen(r) {
      const v = r.pick(['zig', 'para']);
      if (v === 'zig') {
        const o = tryUntil(() => ({ p: r.int(1, 3), q: r.int(1, 3), s: r.int(1, 3), u: r.int(1, 3), w: r.int(1, 4) }),
          (z) => red([z.p, z.q, z.s])[0] === z.p && (z.p + z.q + z.s) * z.u >= 6 && (z.p + z.q + z.s) * z.u <= 16 && (z.q + z.s) * z.w >= 5 && (z.q + z.s) * z.w <= 16
            && (z.p + z.q + z.s) * z.u / ((z.q + z.s) * z.w) >= 0.75 && (z.p + z.q + z.s) * z.u / ((z.q + z.s) * z.w) <= 1.35);
        const { p, q, s, u, w } = o, P = p + q + s, AB = P * u, AC = (q + s) * w, ad = (q + s) * u, ae = s * w;
        const [A, B, C] = triBC(r, AB, AC);
        const D = G2.lerp(B, A, p / P), E = G2.lerp(C, A, q / (q + s)), S0 = ar([A, B, C]);
        near(ar([B, C, D]) / S0, p / P, 'zig BCD'); near(ar([C, D, E]) / S0, q / P, 'zig CDE'); near(ar([D, E, A]) / S0, s / P, 'zig DEA');
        near(G2.dist(A, D), ad, 'zig AD'); near(G2.dist(A, E), ae, 'zig AE');
        const objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(C, D), TH(D, E), DK.pt(D, 'D', 'w'), DK.pt(E, 'E', 'e')];
        const eq = p === q && q === s;
        const cond = eq ? 'この 3 つの三角形の面積はすべて等しくなっています' : `この 3 つの三角形の面積の比は ${p}：${q}：${s} です`;
        return { q: `右の図で，点 D は辺 AB 上，点 E は辺 AC 上にあり，三角形 ABC は 3 つの三角形 BCD，CDE，DEA に分けられています。${cond}。AB＝${AB} cm，AC＝${AC} cm のとき，AD と AE の長さを求めなさい。`,
          a: `AD $${ad}$ cm，AE $${ae}$ cm`,
          e: `【考え方】高さが等しい三角形の面積の比は底辺の比。大きい三角形から順に 2 段階でたどる。\n△BCD と △ABC は頂点 C からの高さが等しく，面積の比は ${p}：(${p}＋${q}＋${s})＝${p}：${P} だから BD：BA＝${p}：${P}\nAD：AB＝${q + s}：${P} だから，AD＝AB×$${fq(q + s, P)}$＝$${AB}\\times${fq(q + s, P)}=${ad}$（cm）\n△CDE と △DEA は頂点 D からの高さが等しいから，CE：EA＝${q}：${s}\nAE＝AC×$${fq(s, q + s)}$＝$${AC}\\times${fq(s, q + s)}=${ae}$（cm）`,
          fig: fit(objs, 148) };
      }
      const { m, n, p, q } = tryUntil(() => ({ m: r.int(1, 4), n: r.int(1, 4), p: r.int(1, 4), q: r.int(1, 4) }),
        (z) => gcd(z.m, z.n) === 1 && gcd(z.p, z.q) === 1 && z.m + z.n >= 3 && z.p + z.q >= 3 && z.n / (z.m + z.n) >= 0.3 && z.q / (z.p + z.q) >= 0.3);
      const sk = r.int(15, 25) / 10, W = 7, H = r.int(36, 44) / 10;
      const B = [0, 0], C = [W, 0], A = [sk, H], D = [sk + W, H], E = G2.lerp(B, C, m / (m + n)), Fp = G2.lerp(D, E, p / (p + q));
      const f1 = F(n, 2 * (m + n)), ans = f1.mul(F(q, p + q));
      near(ar([C, E, Fp]) / ar([A, B, C, D]), ans.v, 'chain para');
      const objs = [DK.poly([C, E, Fp], [], 'gray'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(D, E), DK.pt(E, 'E', 's'), cPtG(Fp, 'F', [D, E, C])];
      return { q: `右の図の四角形 ABCD は平行四辺形です。点 E は辺 BC 上にあって BE：EC＝${m}：${n}，点 F は線分 DE 上にあって DF：FE＝${p}：${q} です。色のついた三角形 CEF の面積は，平行四辺形 ABCD の面積の何倍ですか。`,
        a: `$${tx(ans)}$ 倍`,
        e: `【考え方】高さが等しい三角形の面積の比は底辺の比。平行四辺形 → △DBC → △DEC → △CEF と順にたどる。\n△DBC は平行四辺形の $\\frac{1}{2}$\n△DEC と △DBC は頂点 D からの高さが等しく，EC：BC＝${n}：${m + n} だから\n△DEC は平行四辺形の $\\frac{1}{2}\\times\\frac{${n}}{${m + n}}=${tx(f1)}$\n△CEF と △CED は頂点 C からの高さが等しく，EF：ED＝${q}：${p + q} だから\n△CEF は平行四辺形の $${tx(f1)}\\times\\frac{${q}}{${p + q}}=${tx(ans)}$（倍）`,
        fig: fit(objs, 150) };
    } });

  /* ================= 難関（level 4） ================= */

  /* ---- 3 辺上の点を結んだ中の三角形 ---- */
  TT({ id: 'nzukei_hi_inner', level: 4, name: '3 辺上の点を結んでできる三角形（全体からひく）', kw: '中学入試 面積比 角が共通 2 辺の積 全体からひく 三角形 何倍', sp: 34,
    gen(r) {
      const v = r.pick(['area', 'frac']);
      const o = tryUntil(() => ({ a1: r.int(1, 3), a2: r.int(1, 3), b1: r.int(1, 3), b2: r.int(1, 3), c1: r.int(1, 3), c2: r.int(1, 3), k: r.int(1, 6) }), (z) => {
        if (gcd(z.a1, z.a2) !== 1 || gcd(z.b1, z.b2) !== 1 || gcd(z.c1, z.c2) !== 1) return false;
        const A = z.a1 + z.a2, B = z.b1 + z.b2, C = z.c1 + z.c2;
        if (A < 3 || B < 3 || C < 3) return false;
        const Lc = lcm(lcm(A * C, A * B), B * C), S = Lc * z.k;
        const def = F(1).sub(F(z.a1 * z.c2, A * C)).sub(F(z.a2 * z.b1, A * B)).sub(F(z.b2 * z.c1, B * C));
        return (v === 'frac' ? z.k === 1 : S >= 40 && S <= 300) && def.v >= 0.2;
      });
      const { a1, a2, b1, b2, c1, c2 } = o, nA = a1 + a2, nB = b1 + b2, nC = c1 + c2;
      const fADF = F(a1 * c2, nA * nC), fBED = F(a2 * b1, nA * nB), fCFE = F(b2 * c1, nB * nC), fDEF = F(1).sub(fADF).sub(fBED).sub(fCFE);
      const A = [r.int(22, 34) / 10, 5], B = [0, 0], C = [7, 0];
      const D = G2.lerp(A, B, a1 / nA), E = G2.lerp(B, C, b1 / nB), Fp = G2.lerp(C, A, c1 / nC), S0 = ar([A, B, C]);
      near(ar([D, E, Fp]) / S0, fDEF.v, 'inner DEF');
      const objs = [DK.poly([D, E, Fp], [], 'gray'), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.pt(D, 'D', 'w'), DK.pt(E, 'E', 's'), DK.pt(Fp, 'F', 'ne')];
      const cond = `点 D，E，F はそれぞれ辺 AB，BC，CA 上にあって，AD：DB＝${a1}：${a2}，BE：EC＝${b1}：${b2}，CF：FA＝${c1}：${c2} です。`;
      const parts = [['ADF', `AD：AB＝${a1}：${nA}，AF：AC＝${c2}：${nC}`, [a1, nA], [c2, nC], fADF],
        ['BED', `BE：BC＝${b1}：${nB}，BD：BA＝${a2}：${nA}`, [b1, nB], [a2, nA], fBED],
        ['CFE', `CF：CA＝${c1}：${nC}，CE：CB＝${b2}：${nB}`, [c1, nC], [b2, nB], fCFE]];
      const L = ['【考え方】まわりの 3 つの三角形を求めて，全体からひく。1 つの角が共通な三角形の面積の比は，その角をはさむ 2 辺の積の比。'];
      if (v === 'area') {
        const S = lcm(lcm(nA * nC, nA * nB), nB * nC) * o.k, vals = parts.map((x) => F(S).mul(x[4]));
        vals.forEach((x) => chkOk(x.isInt, 'inner int'));
        parts.forEach((x, i) => L.push(`△${x[0]} は，${x[1]} だから\n$${S}\\times\\frac{${x[2][0]}}{${x[2][1]}}\\times\\frac{${x[3][0]}}{${x[3][1]}}=${tx(vals[i])}$（cm²）`));
        const ans = F(S).mul(fDEF);
        L.push(`△DEF＝$${S}-(${vals.map(tx).join('+')})=${tx(ans)}$（cm²）`);
        return { q: `右の図の三角形 ABC の面積は ${S} cm² です。${cond}色のついた三角形 DEF の面積を求めなさい。`,
          a: `$${tx(ans)}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
      }
      parts.forEach((x) => L.push(`△${x[0]} は，${x[1]} だから，△ABC の $\\frac{${x[2][0]}}{${x[2][1]}}\\times\\frac{${x[3][0]}}{${x[3][1]}}=${tx(x[4])}$`));
      L.push(`△DEF は △ABC の $1-(${tx(fADF)}+${tx(fBED)}+${tx(fCFE)})=${tx(fDEF)}$（倍）`);
      return { q: `右の図で，${cond}色のついた三角形 DEF の面積は，三角形 ABC の面積の何倍ですか。`,
        a: `$${tx(fDEF)}$ 倍`, e: L.join('\n'), fig: fit(objs, 150) };
    } });

  /* ---- 三角形の中の 1 点と 3 本の線（面積の比から辺の比） ---- */
  TT({ id: 'nzukei_hi_ceva', level: 4, name: '三角形の中の 1 点と 3 本の線（面積の比で辺の比）', kw: '中学入試 面積比 辺の比 三角形の内部の点 3 本の線 連比 チェバ', sp: 36,
    gen(r) {
      const v = r.pick(['af', 'ap', 'area']);
      const o = tryUntil(() => ({ m: r.int(1, 4), n: r.int(1, 4), s: r.int(1, 4), t: r.int(1, 4), k: r.int(1, 8) }), (z) => {
        if (gcd(z.m, z.n) !== 1 || gcd(z.s, z.t) !== 1 || (z.m === z.n && z.s === z.t)) return false;
        if (z.m / (z.m + z.n) < 0.2 || z.m / (z.m + z.n) > 0.8 || z.s / (z.s + z.t) < 0.2 || z.s / (z.s + z.t) > 0.7 || z.s / (z.s + z.t) < 0.3) return false;
        const Lm = lcm(z.m, z.t), X = Lm, Y = z.s * Lm / z.t, Z = z.n * Lm / z.m, R = red([X, Y, Z]), Tt = R[0] + R[1] + R[2];
        if (Tt > 30 || Math.min(...R) / Tt < 0.12) return false;
        return v !== 'area' || (z.k * Tt >= 30 && z.k * Tt <= 240);
      });
      const { m, n, s, t, k } = o, Lm = lcm(m, t), R = red([Lm, s * Lm / t, n * Lm / m]), [X, Y, Z] = R, Tt = X + Y + Z;
      const A = [r.int(24, 34) / 10, 5], B = [0, 0], C = [7, 0];
      const D = G2.lerp(B, C, m / (m + n)), E = G2.lerp(C, A, s / (s + t)), P = G2.inter(A, D, B, E), Fp = G2.inter(C, P, A, B), S0 = ar([A, B, C]);
      near(ar([P, A, B]) / S0, X / Tt, 'ceva PAB'); near(ar([P, B, C]) / S0, Y / Tt, 'ceva PBC'); near(ar([P, C, A]) / S0, Z / Tt, 'ceva PCA');
      near(G2.dist(A, Fp) / G2.dist(Fp, B), Z / Y, 'ceva AF'); near(G2.dist(A, P) / G2.dist(P, D), (X + Z) / Y, 'ceva AP');
      const objs = [];
      if (v === 'area') objs.push(DK.poly([P, B, C], [], 'gray'));
      objs.push(DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(A, D), TH(B, E), DK.pt(D, 'D', 's'), DK.pt(E, 'E', 'ne'));
      if (v === 'af') objs.push(TH(C, Fp), DK.pt(Fp, 'F', 'nw'), cPtG(P, 'P', [A, B, C, D, E, Fp]));
      else objs.push(cPtG(P, 'P', [A, B, D, E]));
      const L = ['【考え方】P と頂点を結んでできる △PAB，△PBC，△PCA の面積の比を，辺の比から求める（高さが等しい三角形の面積の比は底辺の比）。',
        `△ABD：△ADC＝${m}：${n}，△PBD：△PDC＝${m}：${n} だから，ひいて △PAB：△PCA＝${m}：${n}`,
        `同じように BE で分けると，△PAB：△PBC＝EA：CE＝${t}：${s}`,
        `△PAB を ${Lm} にそろえると，△PAB：△PBC：△PCA＝${Lm}：${s * Lm / t}：${n * Lm / m}${Lm === X ? '' : `＝${X}：${Y}：${Z}`}`];
      const head = `右の図で，点 D は辺 BC 上，点 E は辺 CA 上にあり，BD：DC＝${m}：${n}，CE：EA＝${s}：${t} です。AD と BE の交わる点を P とします。`;
      if (v === 'af') {
        L.push(`△PCA と △PCB は，PC を共通の底辺とみると，高さの比が AF：FB になるから\nAF：FB＝△PCA：△PBC＝${rtr([Z, Y])}`);
        return { q: `${head}CP をのばした直線と辺 AB の交わる点を F とするとき，AF：FB を，もっとも簡単な整数の比で求めなさい。`,
          a: rt([Z, Y]), e: L.join('\n'), fig: fit(objs, 155) };
      }
      if (v === 'ap') {
        L.push(`△PAB：△PBD＝AP：PD，△PCA：△PCD＝AP：PD だから\nAP：PD＝(△PAB＋△PCA)：(△PBD＋△PCD)＝(${X}＋${Z})：${Y}＝${rt([X + Z, Y])}`);
        return { q: `${head}AP：PD を，もっとも簡単な整数の比で求めなさい。`,
          a: rt([X + Z, Y]), e: L.join('\n'), fig: fit(objs, 155) };
      }
      const S = k * Tt, ans = k * Y;
      near(ar([P, B, C]) * S / S0, ans, 'ceva area');
      L.push(`△PBC は △ABC の $\\frac{${Y}}{${X}+${Y}+${Z}}=${fq(Y, Tt)}$ だから\n△PBC＝$${S}\\times${fq(Y, Tt)}=${ans}$（cm²）`);
      return { q: `${head}三角形 ABC の面積が ${S} cm² のとき，色のついた三角形 PBC の面積を求めなさい。`,
        a: `$${ans}$ cm²`, e: L.join('\n'), fig: fit(objs, 155) };
    } });

  /* ---- 平行四辺形の対角線を分ける比（連比にそろえる） ---- */
  TT({ id: 'nzukei_hi_renhi', level: 4, name: '対角線を 3 つに分ける比（連比にそろえる）', kw: '中学入試 連比 平行四辺形 対角線 ちょうちょ形 線分の比 面積比', sp: 34,
    gen(r) {
      const v = r.pick(['ratio', 'ratio', 'area', 'area2']);
      const { m, n, S } = tryUntil(() => ({ m: r.int(1, 8), n: r.int(1, 8), S: 4 * r.int(6, 60) }), (z) => {
        if (gcd(z.m, z.n) !== 1 || z.m + 2 * z.n > 15 || z.n / (z.m + 2 * z.n) < 0.15 || z.m / (2 * (z.m + 2 * z.n)) < 0.12) return false;
        if (v === 'area') return F(z.S * z.m, 4 * (z.m + 2 * z.n)).isInt && z.S <= 240;
        if (v === 'area2') return F(z.S * z.n, 2 * (z.m + 2 * z.n)).isInt && z.S <= 240;
        return true;
      });
      const sk = r.int(15, 25) / 10, W = 7, H = r.int(44, 52) / 10;
      const B = [0, 0], C = [W, 0], A = [sk, H], D = [sk + W, H], E = G2.lerp(A, D, m / (m + n)), O = G2.mid(A, C), P = G2.inter(C, E, B, D);
      const Lc = lcm(2, m + 2 * n), bo = Lc / 2, pd = Lc * n / (m + 2 * n), op = bo - pd, R = red([bo, op, pd]);
      const BD = G2.dist(B, D);
      near(G2.dist(B, O) / BD, bo / Lc, 'renhi BO'); near(G2.dist(O, P) / BD, op / Lc, 'renhi OP'); near(G2.dist(P, D) / BD, pd / Lc, 'renhi PD');
      const objs = [];
      if (v === 'area') objs.push(DK.poly([C, O, P], [], 'gray'));
      if (v === 'area2') objs.push(DK.poly([C, P, D], [], 'gray'));
      objs.push(DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, D), TH(C, E), DK.pt(E, 'E', 'n'), ptIn(O, 'O', B, C, 13), ptIn(P, 'P', C, D, 13));
      const L = ['【考え方】BD を O，P で分けた長さの比を 2 通りに求め，BD 全体をそろえて（連比）1 つにまとめる。',
        '平行四辺形の対角線はたがいの真ん中で交わるから，BO：OD＝1：1',
        `ED と BC は平行だから，△PED と △PCB は形が同じ三角形（ちょうちょ形）で\nDP：PB＝ED：CB＝${n}：${m + n}（CB＝AD）`,
        `BD を 2 と ${m + 2 * n} の最小公倍数の ${Lc} とすると，BO＝${bo}，PD＝$${Lc}\\times\\frac{${n}}{${m + 2 * n}}=${pd}$`,
        `OP＝$${bo}-${pd}=${op}$ だから，BO：OP：PD＝${bo}：${op}：${pd}${R[0] === bo ? '' : `＝${R.join('：')}`}`];
      const head = `右の図の四角形 ABCD は平行四辺形で，点 E は辺 AD 上にあって AE：ED＝${m}：${n} です。対角線 BD と，対角線 AC，線分 CE との交わる点を，それぞれ O，P とします。`;
      if (v === 'ratio') return { q: `${head}BO：OP：PD を，もっとも簡単な整数の比で求めなさい。`, a: R.join('：'), e: L.join('\n'), fig: fit(objs, 150) };
      if (v === 'area2') {
        const a2 = F(S * n, 2 * (m + 2 * n));
        near(ar([C, P, D]) / ar([A, B, C, D]) * S, a2.v, 'renhi area2');
        L.push(`△CPD と △CBD は高さが等しく，PD：BD＝${rtr([pd, Lc])}。△CBD は平行四辺形の半分の ${S / 2} cm² だから\n△CPD＝$${S / 2}\\times${fq(pd, Lc)}=${tx(a2)}$（cm²）`);
        return { q: `${head}平行四辺形 ABCD の面積が ${S} cm² のとき，色のついた三角形 CPD の面積を求めなさい。`, a: `$${tx(a2)}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
      }
      const ans = F(S * m, 4 * (m + 2 * n));
      near(ar([C, O, P]) / ar([A, B, C, D]) * S, ans.v, 'renhi area');
      L.push(`△COP と △CBD は高さが等しく，OP：BD＝${rtr([op, Lc])}。△CBD は平行四辺形の半分の ${S / 2} cm² だから\n△COP＝$${S / 2}\\times${fq(op, Lc)}=${tx(ans)}$（cm²）`);
      return { q: `${head}平行四辺形 ABCD の面積が ${S} cm² のとき，色のついた三角形 COP の面積を求めなさい。`, a: `$${tx(ans)}$ cm²`, e: L.join('\n'), fig: fit(objs, 150) };
    } });

  /* ---- 平行線にはさまれた線分（2 本の棒とひも・台形の中の平行線） ---- */
  TT({ id: 'nzukei_hi_ef', level: 4, name: '平行線にはさまれた線分の長さ（2 本の棒とひも・台形）', kw: '中学入試 相似 ちょうちょ形 ピラミッド形 平行線 台形 棒 ひも 長さ', sp: 34,
    gen(r) {
      const v = r.pick(['pole', 'trap']);
      if (v === 'pole') {
        const { a, b, w } = tryUntil(() => ({ a: r.int(2, 12), b: r.int(2, 12), w: r.int(4, 16) }),
          (z) => z.a !== z.b && Math.max(z.a, z.b) / Math.min(z.a, z.b) <= 3 && ok2(F(z.a * z.b, z.a + z.b)) && w_ok(z));
        const ef = F(a * b, a + b), rr = red([a, b]);
        const B = [0, 0], A = [0, a], D = [w, 0], C = [w, b], E = G2.inter(A, D, C, B), Fp = [E[0], 0];
        near(E[1], ef.v, 'pole EF');
        const objs = [DK.seg([-1, 0], [w + 1, 0], { w: 1.7 }), DK.seg(B, A, { w: 2.8 }), DK.seg(D, C, { w: 2.8 }), TH(A, D), TH(C, B), TH(E, Fp), DK.ra(Fp, D, E),
          DK.pt(A, 'A', 'n'), DK.pt(B, 'B', 's'), DK.pt(C, 'C', 'n'), DK.pt(D, 'D', 's'), DK.pt(E, 'E', 'n'), DK.pt(Fp, 'F', 's'),
          DK.dim(A, B, `${a} m`, Math.max(0.7, w * 0.08)), DK.dim(D, C, `${b} m`, Math.max(0.7, w * 0.08))];
        return { q: `右の図のように，長さ ${a} m の棒 AB と長さ ${b} m の棒 CD が，地面に垂直に ${w} m はなれて立っています（A，C が上のはし）。A と D，C と B をそれぞれまっすぐなひもで結び，2 本のひもの交わる点を E とします。E から地面に垂直にひいた線 EF の長さを求めなさい。`,
          a: `$${num(ef)}$ m`,
          e: `【考え方】ちょうちょ形で AE：ED を求め，ピラミッド形で EF を求める。\nAB と CD は平行（どちらも地面に垂直）だから，△EAB と △EDC は形が同じ三角形（ちょうちょ形）で\nAE：ED＝AB：DC＝${rtr([a, b])}\nEF と AB は平行だから，△DEF と △DAB は形が同じ三角形（ピラミッド形）で\nEF：AB＝DE：DA＝${rr[1]}：${rr[0] + rr[1]}\nEF＝$${a}\\times\\frac{${rr[1]}}{${rr[0] + rr[1]}}=${num(ef)}$（m）\n【注意】2 本の棒のはなれている長さ ${w} m は，答えに関係しない。`,
          fig: fit(objs, 185) };
      }
      const { a, b } = tryUntil(() => ({ a: r.int(2, 10), b: r.int(4, 16) }), (z) => z.a < z.b && z.a / z.b >= 0.4 && z.a / z.b <= 0.75 && ok2(F(2 * z.a * z.b, z.a + z.b)) && ok2(F(z.a * z.b, z.a + z.b)));
      const rr = red([a, b]), eo = F(a * b, a + b), ef = eo.mul(2);
      const h = b * (0.55 + 0.15 * r()), p = (b - a) * (0.3 + 0.4 * r());
      const B = [0, 0], C = [b, 0], A = [p, h], D = [p + a, h], O = G2.inter(A, C, B, D), E = G2.inter(O, [O[0] + 1, O[1]], A, B), Fp = G2.inter(O, [O[0] + 1, O[1]], D, C);
      near(G2.dist(E, Fp), ef.v, 'trap EF');
      const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), TH(A, C), TH(B, D), DK.seg(E, Fp, { w: 1.4 }), DK.pt(E, 'E', 'w'), DK.pt(Fp, 'F', 'e'), ptIn(O, 'O', B, C, 13),
        DK.dim(D, A, `${a} cm`, 0.6), DK.dim(B, C, `${b} cm`, 0.6)];
      return { q: `右の図の四角形 ABCD は，AD と BC が平行な台形で，AD＝${a} cm，BC＝${b} cm です。対角線の交わる点 O を通り BC に平行な直線が，辺 AB，DC と交わる点を，それぞれ E，F とします。EF の長さを求めなさい。`,
        a: `$${num(ef)}$ cm`,
        e: `【考え方】ちょうちょ形で AO：OC を求め，ピラミッド形で EO，OF を求める。\nAD と BC は平行だから，△OAD と △OCB は形が同じ三角形（ちょうちょ形）で AO：OC＝AD：CB＝${rtr([a, b])}\nEO と BC は平行だから，△AEO と △ABC は形が同じで EO：BC＝AO：AC＝${rr[0]}：${rr[0] + rr[1]}\nEO＝$${b}\\times\\frac{${rr[0]}}{${rr[0] + rr[1]}}=${num(eo)}$（cm）\n同じように △DOF と △DBC から，OF も ${num(eo)} cm\nEF＝$${num(eo)}\\times 2=${num(ef)}$（cm）`,
        fig: fit(objs, 150) };
    } });
  /* 2 本の棒の図の形（横長すぎ・縦長すぎをさける） */
  function w_ok(z) { const hmax = Math.max(z.a, z.b); return z.w / hmax >= 1.1 && z.w / hmax <= 1.7; }
})();
