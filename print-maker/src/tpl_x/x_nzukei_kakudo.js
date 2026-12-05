/* ================================================================
   x_nzukei_kakudo.js — 中学入試の図形：角度
   共通の道具は src/js/tpl_hoshu.js の NZ。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { I, TH } = NZ;

  /* ---- 正方形・正五角形と正三角形（辺が等しい → 二等辺三角形を見つける） ---- */
  T({ id: 'nzukei_kakudo_sq_tri', unit: 'nzukei', sub: 'kakudo', level: 2, name: '正方形・正五角形と正三角形でできる角', kw: '中学入試 角度 正方形 正三角形 正五角形 二等辺三角形 15° 75° 150°',
    instr: I, grid: 2, sp: 26, pts: 5,
    gen(r) {
      const v = r.pick(['si1', 'si2', 'si3', 'so1', 'so2', 'pi1', 'pi2', 'pi3']);
      const H = (5 * Math.sqrt(3)) / 2;
      let objs, q, a, e;
      if (v[0] === 's') {
        const inside = v[1] === 'i';
        const A = [0, 5], B = [0, 0], C = [5, 0], D = [5, 5], E = [2.5, inside ? H : -H];
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.poly([E, B, C], ['E', '', ''], 'soft'), TH(A, E), TH(D, E)];
        q = '下の図で，四角形 ABCD は正方形，三角形 EBC は正三角形です。角 $x$ の大きさを求めなさい。';
        const lead = '【考え方】正方形と正三角形の辺はすべて等しい。等しい辺でできる二等辺三角形を見つける。';
        if (inside) {
          const s1 = '∠ABE $=90°-60°=30°$\nAB＝BE だから △ABE は二等辺三角形で，∠BAE＝∠AEB $=(180°-30°)\\div 2=75°$';
          if (v === 'si1') { objs.push(DK.ang(E, A, B, 'x', { r: 0.8 })); a = '$75°$'; e = `${lead}\n${s1}\nよって $x=75°$`; }
          else if (v === 'si2') { objs.push(DK.ang(E, A, D, 'x', { r: 0.6 })); a = '$150°$'; e = `${lead}\n${s1}\n同じように ∠DEC $=75°$。点 E のまわりの角は 360° だから\n$x=360°-(75°+60°+75°)=150°$`; }
          else { objs.push(DK.ang(A, E, D, 'x', { r: 1.3 })); a = '$15°$'; e = `${lead}\n${s1}\n∠BAD＝90° だから $x=90°-75°=15°$`; }
        } else {
          const s1 = '∠ABE $=90°+60°=150°$\nAB＝BE だから △ABE は二等辺三角形で，∠BAE＝∠AEB $=(180°-150°)\\div 2=15°$';
          if (v === 'so1') { objs.push(DK.ang(A, B, E, 'x', { r: 1.4 })); a = '$15°$'; e = `${lead}\n${s1}\nよって $x=15°$`; }
          else { objs.push(DK.ang(E, A, D, 'x', { r: 1.3 })); a = '$30°$'; e = `${lead}\n${s1}\n同じように ∠DEC $=15°$。∠BEC＝60° だから\n$x=60°-15°\\times 2=30°$`; }
        }
      } else {
        const R = 3.2, P5 = [90, 162, 234, 306, 18].map((t) => G2.pr([0, 0], R, t)), [A, B, C, D, E] = P5;
        const side = G2.dist(C, D), P = [0, C[1] + (side * Math.sqrt(3)) / 2];
        objs = [DK.poly(P5, ['A', 'B', 'C', 'D', 'E'], 'none'), DK.poly([P, C, D], ['P', '', ''], 'soft'), TH(B, P), TH(E, P)];
        q = '下の図で，五角形 ABCDE は正五角形，三角形 PCD は正三角形です。角 $x$ の大きさを求めなさい。';
        const lead = '【考え方】正五角形の 1 つの角は $180°\\times 3\\div 5=108°$。正五角形と正三角形の辺はすべて等しいことから，二等辺三角形を見つける。';
        const s1 = '∠BCP $=108°-60°=48°$\nBC＝CP だから △CBP は二等辺三角形で，∠CBP＝∠CPB $=(180°-48°)\\div 2=66°$';
        if (v === 'pi1') { objs.push(DK.ang(B, C, P, 'x', { r: 0.9 })); a = '$66°$'; e = `${lead}\n${s1}\nよって $x=66°$`; }
        else if (v === 'pi2') { objs.push(DK.ang(P, B, E, 'x', { r: 0.5 })); a = '$168°$'; e = `${lead}\n${s1}\n同じように ∠DPE $=66°$。点 P のまわりの角は 360° だから\n$x=360°-(66°+60°+66°)=168°$`; }
        else { objs.push(DK.ang(B, A, P, 'x', { r: 0.9 })); a = '$42°$'; e = `${lead}\n${s1}\n∠ABC＝108° だから $x=108°-66°=42°$`; }
      }
      return { q, a, e, fig: Object.assign(exFit(objs, [], 0.7, 150), { al: 'c' }) };
    } });
})();
