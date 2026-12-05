/* ================================================================
   x_nzukei_hi.js — 中学入試の図形：辺の比と面積の比
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { I, TH } = NZ;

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
})();
