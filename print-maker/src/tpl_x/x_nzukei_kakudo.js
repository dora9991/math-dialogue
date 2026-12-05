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
      const v = r.pick(['si1', 'si2', 'si3', 'so1', 'so2', 'so3', 'so4', 'pi1', 'pi2', 'pi3', 'po1', 'po2']);
      const H = (5 * Math.sqrt(3)) / 2;
      let objs, q, a, e;
      if (v[0] === 's') {
        const inside = v[1] === 'i';
        const A = [0, 5], B = [0, 0], C = [5, 0], D = [5, 5], E = [2.5, inside ? H : -H];
        objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.poly([E, B, C], ['', '', ''], 'soft'), TH(A, E), TH(D, E), DK.pt(E, 'E', 's')];
        q = '下の図で，四角形 ABCD は正方形，三角形 EBC は正三角形です。角 $x$ の大きさを求めなさい。';
        const lead = '【考え方】正方形と正三角形の辺はすべて等しい。等しい辺でできる二等辺三角形を見つける。';
        if (inside) {
          const s1 = '∠ABE $=90°-60°=30°$\nAB＝BE だから △ABE は二等辺三角形で，∠BAE＝∠AEB $=(180°-30°)\\div 2=75°$';
          if (v === 'si1') { objs.push(...aL(E, A, B, 'x', 0.8)); a = '$75°$'; e = `${lead}\n${s1}\nよって $x=75°$`; }
          else if (v === 'si2') { objs.push(...aL(E, A, D, 'x', 0.6)); a = '$150°$'; e = `${lead}\n${s1}\n同じように ∠DEC $=75°$。点 E のまわりの角は 360° だから\n$x=360°-(75°+60°+75°)=150°$`; }
          else { objs.push(...aL(A, E, D, 'x', 1.0, { side: 1, away: B })); a = '$15°$'; e = `${lead}\n${s1}\n∠BAD＝90° だから $x=90°-75°=15°$`; }
        } else {
          const s1 = '∠ABE $=90°+60°=150°$\nAB＝BE だから △ABE は二等辺三角形で，∠BAE＝∠AEB $=(180°-150°)\\div 2=15°$';
          if (v === 'so1') { objs.push(...aL(A, B, E, 'x', 1.4, { side: -1, away: C })); a = '$15°$'; e = `${lead}\n${s1}\nよって $x=15°$`; }
          else if (v === 'so2') { objs.push(...aL(E, A, D, 'x', 1.3)); a = '$30°$'; e = `${lead}\n${s1}\n同じように ∠DEC $=15°$。∠BEC＝60° だから\n$x=60°-15°\\times 2=30°$`; }
          else if (v === 'so3') { objs.push(...aL(A, E, D, 'x', 0.9)); a = '$75°$'; e = `${lead}\n${s1}\n∠BAD＝90° だから $x=90°-15°=75°$`; }
          else { objs.push(...aL(E, A, B, 'x', 1.4, { side: 1, away: D })); a = '$15°$'; e = `${lead}\n${s1}\nよって $x=15°$`; }
        }
      } else {
        const R = 3.2, P5 = [90, 162, 234, 306, 18].map((t) => G2.pr([0, 0], R, t)), [A, B, C, D, E] = P5;
        const out = v[1] === 'o', side = G2.dist(C, D), P = [0, C[1] + ((out ? -1 : 1) * side * Math.sqrt(3)) / 2];
        objs = [DK.poly(P5, ['A', 'B', 'C', 'D', 'E'], 'none'), DK.poly([P, C, D], ['', '', ''], 'soft'), TH(B, P), TH(E, P), DK.pt(P, 'P', 's')];
        q = '下の図で，五角形 ABCDE は正五角形，三角形 PCD は正三角形です。角 $x$ の大きさを求めなさい。';
        const lead = '【考え方】正五角形の 1 つの角は $180°\\times 3\\div 5=108°$。正五角形と正三角形の辺はすべて等しいことから，二等辺三角形を見つける。';
        const s1 = '∠BCP $=108°-60°=48°$\nBC＝CP だから △CBP は二等辺三角形で，∠CBP＝∠CPB $=(180°-48°)\\div 2=66°$';
        if (out) {
          const s2 = '∠BCP $=108°+60°=168°$\nBC＝CP だから △CBP は二等辺三角形で，∠CBP＝∠CPB $=(180°-168°)\\div 2=6°$';
          if (v === 'po1') { objs.push(...aL(B, A, P, 'x', 0.9)); a = '$102°$'; e = `${lead}\n${s2}\n∠ABC＝108° だから $x=108°-6°=102°$`; }
          else { objs.push(...aL(P, B, E, 'x', 1.0)); a = '$48°$'; e = `${lead}\n${s2}\n同じように ∠DPE $=6°$。∠CPD＝60° だから\n$x=60°-6°\\times 2=48°$`; }
        } else if (v === 'pi1') { objs.push(...aL(B, C, P, 'x', 0.9)); a = '$66°$'; e = `${lead}\n${s1}\nよって $x=66°$`; }
        else if (v === 'pi2') { objs.push(...aL(P, B, E, 'x', 0.5)); a = '$168°$'; e = `${lead}\n${s1}\n同じように ∠DPE $=66°$。点 P のまわりの角は 360° だから\n$x=360°-(66°+60°+66°)=168°$`; }
        else { objs.push(...aL(B, A, P, 'x', 0.9)); a = '$42°$'; e = `${lead}\n${s1}\n∠ABC＝108° だから $x=108°-66°=42°$`; }
      }
      return { q, a, e, fig: Object.assign(exFit(objs, [], 0.7, 150), { al: 'c' }) };
    } });

  /* ---------- このファイルの道具 ---------- */
  const RAD = Math.PI / 180;
  const sn = (d) => Math.sin(d * RAD), cs = (d) => Math.cos(d * RAD), tn = (d) => Math.tan(d * RAD);
  /* 図の座標から測った ∠avb が deg° か（図・問題文・答えがそろっていることの検算） */
  const okA = (v, a, b, deg, msg) => { const g = G2.ang(v, a, b); chkOk(Math.abs(g - deg) < 1e-6, `${msg}：${g} ≠ ${deg}`); };
  const near = (x, y, msg) => chkOk(Math.abs(x - y) < 1e-6, `${msg}：${x} ≠ ${y}`);
  /* 点 p が線分 ab の上（両はしを除く）にあるか */
  const onSeg = (p, a, b, msg) => {
    const ab = G2.dist(a, b), t = G2.dist(a, p) / ab;
    chkOk(Math.abs(G2.dist(a, p) + G2.dist(p, b) - ab) < 1e-6 && t > 0.02 && t < 0.98, msg);
  };
  const deg = (n) => `${n}°`;
  const cFig = (objs, m, px) => Object.assign(exFit(objs, [], m, px), { al: 'c' });
  /* 角の弧と文字：弧は ∠avb（180° より小さいほう）。文字は二等分線の上で，弧のすぐ外がわに置く。
     せまい角は，文字がかどにはさまる位置まで弧ごと外へずらす（文字は必ず弧の角の中）。
     o.w＝[p, q] のときは，文字だけを ∠pvq の中に置く（弧は ∠avb のまま，文字は弧の外がわ） */
  const aL = (v, a, b, s, r, o) => {
    o = o || {};
    const un = (p) => G2.mul(G2.sub(p, v), 1 / G2.dist(p, v)), [wa, wb] = o.w || [a, b], ua = un(wa), ub = un(wb), w = G2.add(ua, ub), m = G2.mul(w, 1 / G2.len(w));
    const half = (G2.ang(v, wa, wb) / 2) * RAD, hw = 0.2 + 0.16 * String(s).length, hh = 0.34;
    const sup = (q) => Math.abs(q[0]) * hw + Math.abs(q[1]) * hh, nrm = (u) => [-u[1], u[0]];
    const dFit = (Math.max(sup(nrm(ua)), sup(nrm(ub))) + 0.12) / Math.sin(half), dArc = sup(m) + 0.15;
    let rr = r, d = rr + dArc;
    if (o.pos) {
      /* 文字の位置を座標で指定（ほかの線がこみあう角）：弧の中点と短い線でむすぶ */
      const c = o.pos, p0 = G2.add(v, G2.mul(m, r)), uu = G2.mul(G2.sub(c, p0), 1 / G2.dist(c, p0)), p1 = G2.sub(c, G2.mul(uu, Math.abs(uu[0]) * hw + Math.abs(uu[1]) * hh + 0.05));
      return [DK.ang(v, a, b, '', { r }), DK.seg(p0, p1, { w: 0.8 }), DK.txt(c, s, { sz: 14 })];
    }
    if (o.toY !== undefined || o.at !== undefined) {
      /* 角の中に入らないとき：二等分線の上（高さ toY，または頂点から at 目もり）に文字を置き，弧とは短い線でむすぶ */
      const dd = o.at !== undefined ? o.at : (v[1] - o.toY) / Math.abs(m[1]), c = G2.add(v, G2.mul(m, dd)), p0 = G2.add(v, G2.mul(m, r)), uu = G2.mul(G2.sub(c, p0), 1 / G2.dist(c, p0));
      const p1 = G2.sub(c, G2.mul(uu, Math.abs(uu[0]) * hw + Math.abs(uu[1]) * hh + 0.05));
      return [DK.ang(v, a, b, '', { r }), DK.seg(p0, p1, { w: 0.8 }), DK.txt(c, s, { sz: 14 })];
    }
    if (o.off) {
      /* 角の中に別の線（o.off の向き）が通るとき：文字は弧の外がわで，その線にかからない所へずらし，弧の中点と短い線でむすぶ */
      /* 3 本の線（角の 2 辺と o.off の線）から，文字の箱がはなれる最も近い所を，二等分線に近いほうから探す。弧もその少し内がわまで広げる */
      const ls = [ua, ub, un(o.off)].map((u) => { const n = nrm(u); return { n, need: Math.abs(n[0]) * hw + Math.abs(n[1]) * hh + 0.1 }; }), base = Math.atan2(m[1], m[0]), hd = (half * 180) / Math.PI;
      for (let dd = r + 0.8; dd < 5.2; dd += 0.1) {
        for (let k = 0; k <= 2 * hd; k++) {
          const t = (((k % 2) ? -1 : 1) * Math.ceil(k / 2) * RAD), c = G2.add(v, [dd * Math.cos(base + t), dd * Math.sin(base + t)]);
          if ((!o.avoid || G2.dist(c, o.avoid) > (o.ad || 0.85)) && ls.every((l) =>Math.abs((c[0] - v[0]) * l.n[0] + (c[1] - v[1]) * l.n[1]) >= l.need)) return [DK.ang(v, a, b, '', { r: Math.max(r, dd - 0.6) }), DK.txt(c, s, { sz: 14 })];
        }
      }
    }
    if (dFit > (o.lim !== undefined ? o.lim : d + 0.7) && !o.w) {
      /* せますぎて角の中に入らない：弧は小さいままにして，文字は図のそとがわ（o.side＝1 なら二等分線の左，-1 なら右）に出し，短い線で弧とむすぶ */
      const dd = r + 0.5, put = (sd) => { const nn = G2.mul(nrm(m), sd), t = dd * Math.sin(half) + Math.abs(nn[0]) * hw + Math.abs(nn[1]) * hh + 0.2; return G2.add(G2.add(v, G2.mul(m, dd)), G2.mul(nn, t)); };
      let c = put(o.side || 1);
      if (o.away) { const c2 = put(-(o.side || 1)); if (G2.dist(c2, o.away) > G2.dist(c, o.away)) c = c2; }
      const p0 = G2.add(v, G2.mul(m, r)), uu = G2.mul(G2.sub(c, p0), 1 / G2.dist(c, p0));
      const p1 = G2.sub(c, G2.mul(uu, Math.abs(uu[0]) * hw + Math.abs(uu[1]) * hh + 0.05));
      return [DK.ang(v, a, b, '', { r }), DK.seg(p0, p1, { w: 0.8 }), DK.txt(c, s, { sz: 14 })];
    }
    if (dFit > d) { d = dFit; if (!o.w) rr = d - dArc; }
    return [DK.ang(v, a, b, '', { r: rr }), DK.txt(G2.add(v, G2.mul(m, d)), s, { sz: 14 })];
  };

  /* ---- 三角定規 2 枚を重ねてできる角 ---- */
  T({ id: 'nzukei_kakudo_jogi', unit: 'nzukei', sub: 'kakudo', level: 2, name: '三角定規を重ねてできる角', kw: '中学入試 角度 三角定規 30° 45° 60° 15° 75° 105° 外角 内角の和',
    instr: I, grid: 2, sp: 26, pts: 5, fixed: true,
    gen(r) {
      const cfg = r.pick(['cross', 'share']), al = r.pick([30, 60]), ask = r.pick([0, 1]), mir = r.chance(0.5);
      const mx = (p) => (mir ? [-p[0], p[1]] : p);
      let objs, q, e, ans;
      const k45 = '45°，45°，90°', k30 = '30°，60°，90°';
      if (cfg === 'cross') {
        const B = mx([0, 0]), A = mx([0, 4]), C = mx([4, 0]), F = mx([al === 30 ? 1 : 2.8, 0]), E = mx([6.2, 0]);
        const D = mx([6.2, (al === 30 ? 5.2 : 3.4) * tn(al)]), P = G2.inter(A, C, F, D);
        onSeg(P, A, C, 'P は AC 上'); onSeg(P, F, D, 'P は FD 上');
        okA(F, D, E, al, '∠DFE'); okA(C, A, B, 45, '∠ACB');
        objs = [DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), DK.poly([D, E, F], ['D', 'E', 'F'], 'none'), DK.ra(B, A, C), DK.ra(E, D, F), DK.pt(P, 'P', 'n')];
        q = `下の図は，1 組の三角定規を重ねたものです。三角形 ABC は ${k45} の三角定規，三角形 DEF は ${k30} の三角定規で，4 点 B，F，C，E は一直線上にあります。角 $x$ の大きさを求めなさい。`;
        const tri = `△PFC で，∠PFC＝${al}°，∠PCF＝45°`;
        if (ask === 0) {
          ans = 180 - 45 - al; okA(P, F, C, ans, 'x'); objs.push(...aL(P, F, C, 'x', 0.7, { toY: -0.55 }));
          e = `【考え方】三角定規の角（30°，45°，60°）を使い，三角形の内角の和を考える。\n${tri}\n$x=180°-(${al}°+45°)=${ans}°$`;
        } else {
          ans = 45 + al; okA(P, A, F, ans, 'x'); objs.push(...aL(P, A, F, 'x', 0.6));
          e = `【考え方】三角形の外角は，となりにない 2 つの内角の和に等しい。\n${tri}\nx は △PFC の頂点 P における外角だから\n$x=${al}°+45°=${ans}°$`;
        }
      } else {
        const L4 = al === 60 ? 3.6 : 4.4, B = mx([0, 0]), A = mx([0, L4]), C = mx([L4, 0]), bf = al === 60 ? 2.6 : 6, F = mx([bf, 0]), D = mx([0, bf * tn(al)]), P = G2.inter(A, C, D, F);
        onSeg(P, A, C, 'P は AC 上'); onSeg(P, D, F, 'P は DF 上'); okA(F, B, D, al, '∠BFD');
        const sx = mir ? 'e' : 'w', dUp = D[1] > A[1];
        objs = [DK.poly([A, B, C], ['', 'B', 'C'], 'none'), DK.poly([D, B, F], ['', '', 'F'], 'none'), DK.pt(A, 'A', (dUp ? 's' : 'n') + sx), DK.pt(D, 'D', (dUp ? 'n' : 's') + sx), DK.ra(B, A, C), ask === 0 ? cPtIn(P, 'P', A, F) : cPtIn(P, 'P', F, C)];
        q = `下の図は，1 組の三角定規を，直角の頂点 B が重なるように置いたものです。三角形 ABC は ${k45} の三角定規，三角形 DBF は ${k30} の三角定規で，点 D は直線 AB 上，点 F は直線 BC 上にあります。角 $x$ の大きさを求めなさい。`;
        const s1 = al === 60
          ? '3 点 D，A，B は一直線上にあるから ∠DAP $=180°-45°=135°$\n∠ADP＝30°（三角定規 DBF の角）\n△APD で ∠APD $=180°-(135°+30°)=15°$'
          : '∠DAP＝45°（三角定規 ABC の角）\n3 点 A，D，B は一直線上にあるから ∠ADP $=180°-60°=120°$\n△APD で ∠APD $=180°-(45°+120°)=15°$';
        okA(P, A, D, 15, '∠APD');
        if (ask === 0) {
          ans = 15; objs.push(...aL(P, A, D, 'x', 0.8, { away: B }));
          e =`【考え方】三角定規の角を使い，三角形 APD の内角の和を考える。\n${s1}\nよって $x=15°$`;
        } else {
          ans = 165; okA(P, A, F, ans, 'x'); objs.push(...aL(P, A, F, 'x', 0.4));
          e = `【考え方】三角定規の角を使い，三角形 APD の内角の和を考える。\n${s1}\n3 点 D，P，F は一直線上にあるから $x=180°-15°=165°$`;
        }
      }
      return { q, a: `$${ans}°$`, e, fig: cFig(objs, 0.7, 180) };
    } });

  /* ---- 等しい辺が続く二等辺三角形の連鎖 ---- */
  T({ id: 'nzukei_kakudo_chain', unit: 'nzukei', sub: 'kakudo', level: 3, name: '等しい辺が続く二等辺三角形（OA＝AB＝BC＝…）', kw: '中学入試 角度 二等辺三角形 外角 連鎖 等しい辺',
    instr: I, grid: 2, sp: 30, pts: 5,
    gen(r) {
      const n = r.pick([3, 4]), a = n === 4 ? r.int(12, 22) : r.int(15, 32), ask = r.pick(['last', 'apex', 'rev']);
      const N = ['O', 'A', 'B', 'C', 'D'], L = 2.2, O = [0, 0], dirs = [[1, 0], [cs(a), sn(a)]];
      const P = [O, [L, 0]];
      for (let k = 1; k < n; k++) {
        const w = dirs[(k) % 2], pk = P[k], d = pk[0] * w[0] + pk[1] * w[1], t = d + Math.sqrt(d * d - (pk[0] * pk[0] + pk[1] * pk[1]) + L * L);
        P.push([w[0] * t, w[1] * t]);
      }
      for (let k = 1; k <= n; k++) near(G2.dist(P[k - 1], P[k]), L, '等しい辺');
      const m = (n - 1) * a, Pn = P[n], Pm = P[n - 1];
      okA(Pn, Pm, O, m, '最後の底角');
      /* 半直線（2 本）：それぞれの上のいちばん遠い点より少し先まで */
      const far = (j) => Math.max(...P.filter((p, i) => i > 0 && (i - 1) % 2 === j).map((p) => G2.len(p))) + 1.3;
      const R0 = G2.mul(dirs[0], far(0)), R1 = G2.mul(dirs[1], far(1));
      const objs = [DK.seg(O, R0), DK.seg(O, R1)];
      for (let k = 1; k <= n; k++) objs.push(TH(P[k - 1], P[k], { mk: 't1' }));
      objs.push(DK.pt(O, 'O', 'w'));
      for (let k = 1; k <= n; k++) objs.push(DK.pt(P[k], N[k], k % 2 ? 's' : 'nw'));
      const eqs = N.slice(0, n + 1).map((s, i) => (i ? N[i - 1] + s : '')).filter((s) => s).join('＝');
      const q = `下の図で，${eqs} です。角 $x$ の大きさを求めなさい。`;
      const lines = ['【考え方】二等辺三角形の 2 つの底角は等しい。三角形の外角は，となりにない 2 つの内角の和に等しい。'];
      let ans;
      if (ask !== 'rev') {
        objs.push(...aL(O, P[1], P[2], deg(a), 0.9));
        lines.push(`△OAB は OA＝AB だから ∠ABO＝∠AOB＝${a}°`);
        for (let k = 2; k < n; k++) {
          lines.push(`∠${N[k]}${N[k - 1]}${N[k + 1]} は △O${N[k - 1]}${N[k]} の外角で $${a}°+${(k - 1) * a}°=${k * a}°$`);
          lines.push(`${N[k - 1]}${N[k]}＝${N[k]}${N[k + 1]} だから ∠${N[k]}${N[k + 1]}${N[k - 1]}＝${k * a}°`);
        }
        if (ask === 'last') { ans = m; objs.push(...aL(Pn, Pm, O, 'x', 0.8)); lines.push(`よって $x=${m}°$`); }
        else { ans = 180 - 2 * m; okA(Pm, P[n - 2], Pn, ans, '頂角'); objs.push(...aL(Pm, P[n - 2], Pn, 'x', 0.5)); lines.push(`△${N[n - 2]}${N[n - 1]}${N[n]} で $x=180°-${m}°\\times 2=${ans}°$`); }
      } else {
        const ext = G2.mul(G2.sub(Pn, O), (G2.len(Pn) + 1.1) / G2.len(Pn)), y = 180 - m;
        okA(Pn, Pm, ext, y, '外側の角');
        objs.push(...aL(Pn, Pm, ext, deg(y), 0.6), ...aL(O, P[1], P[2], 'x', 0.9));
        ans = a;
        lines.push('∠AOB を ○ とする。△OAB は OA＝AB だから ∠ABO＝○');
        for (let k = 2; k < n; k++) {
          lines.push(`∠${N[k]}${N[k - 1]}${N[k + 1]} は △O${N[k - 1]}${N[k]} の外角で ○＋${k === 2 ? '○' : `○×${k - 1}`}＝○×${k}`);
          lines.push(`${N[k - 1]}${N[k]}＝${N[k]}${N[k + 1]} だから ∠${N[k]}${N[k + 1]}${N[k - 1]}＝○×${k}`);
        }
        lines.push(`∠${N[n - 1]}${N[n]}O＝$180°-${y}°=${m}°$ だから，○ は $${m}°\\div ${n - 1}=${a}°$`);
        lines.push(`よって $x=${a}°$`);
      }
      return { q, a: `$${ans}°$`, e: lines.join('\n'), fig: cFig(objs, 0.6, 190) };
    } });

  /* ---- 正五角形・正六角形・正八角形の対角線でできる角 ---- */
  T({ id: 'nzukei_kakudo_seita', unit: 'nzukei', sub: 'kakudo', level: 2, name: '正多角形の対角線でできる角', kw: '中学入試 角度 正五角形 正六角形 正八角形 対角線 二等辺三角形 36° 108°',
    instr: I, grid: 2, sp: 26, pts: 5, fixed: true,
    gen(r) {
      const [n, kd, ask] = r.pick([[5, 'ACBD', 'in'], [5, 'ACBD', 'out'], [5, 'ACAD', ''], [5, 'ACBE', ''], [6, 'ACBD', 'in'], [6, 'ACBD', 'out'], [6, 'ACBE', ''], [6, 'ACAD', ''], [8, 'ACBD', 'in'], [8, 'ACBD', 'out']]);
      const st = { 5: 90, 6: 120, 8: 112.5 }[n], O = [0, 0], V = Array.from({ length: n }, (_, k) => G2.pr(O, 3, st + (360 * k) / n));
      const nm = 'ABCDEFGH'.slice(0, n).split(''), I1 = (180 * (n - 2)) / n, b = 180 / n;
      const kj = { 5: '五', 6: '六', 8: '八' }[n];
      okA(V[1], V[0], V[2], I1, '内角'); okA(V[2], V[0], V[1], b, '底角');
      const objs = [DK.poly(V, nm, 'none')];
      const lead = `【考え方】正${kj}角形の 1 つの角は $180°\\times ${n - 2}\\div ${n}=${I1}°$。となりあう 2 辺でできる三角形は二等辺三角形。`;
      const s1 = `△ABC は BA＝BC だから ∠BAC＝∠BCA $=(180°-${I1}°)\\div 2=${b}°$`;
      let ans, e, P, dg = '';
      if (kd === 'ACBD') {
        P = G2.inter(V[0], V[2], V[1], V[3]); objs.push(TH(V[0], V[2]), TH(V[1], V[3]), ask === 'in' ? cPtIn(P, 'P', V[0], V[3]) : cPtIn(P, 'P', V[0], V[1]));
        dg = '対角線 AC，BD をひき，その交わる点を P とします。';
        const s2 = `同じように △BCD で ∠CBD＝${b}°`;
        if (ask === 'in') { ans = 180 - 2 * b; okA(P, V[1], V[2], ans, 'x'); { const hh = (G2.dist(V[1], V[2]) / 2) * tn(b); objs.push(...aL(P, V[1], V[2], 'x', 0.3, hh < 1.1 ? { at: hh + 0.8 } : {})); } e = `${lead}\n${s1}\n${s2}\n△PBC で $x=180°-${b}°\\times 2=${ans}°$`; }
        else { ans = 2 * b; okA(P, V[2], V[3], ans, 'x'); objs.push(...aL(P, V[2], V[3], 'x', 0.4, n === 8 ? { at: (G2.dist(V[2], V[3]) / 2) / tn(b) + 0.85 } : {})); e = `${lead}\n${s1}\n${s2}\nx は △PBC の頂点 P における外角だから\n$x=${b}°+${b}°=${ans}°$`; }
      } else if (kd === 'ACAD') {
        objs.push(TH(V[0], V[2]), TH(V[0], V[3]));
        dg = '対角線 AC，AD をひきます。';
        if (n === 5) { ans = 36; e = `${lead}\n${s1}\n同じように △AED で ∠EAD＝36°\n$x=108°-36°\\times 2=36°$`; }
        else { ans = 30; e = `${lead}\n${s1}\n対角線 AD は正六角形を 2 つに等しく分けるから ∠BAD $=120°\\div 2=60°$\n$x=60°-30°=30°$`; }
        okA(V[0], V[2], V[3], ans, 'x'); objs.push(...aL(V[0], V[2], V[3], 'x', 1.4));
      } else {
        P = G2.inter(V[0], V[2], V[1], V[4]); objs.push(TH(V[0], V[2]), TH(V[1], V[4]), cPtIn(P, 'P', V[2], V[4]));
        dg = '対角線 AC，BE をひき，その交わる点を P とします。';
        if (n === 5) { ans = 108; e = `${lead}\n${s1}\n同じように △ABE は AB＝AE だから ∠ABE＝36°\n△ABP で $x=180°-36°\\times 2=108°$`; }
        else { ans = 90; e = `${lead}\n${s1}\n対角線 BE は正六角形を 2 つに等しく分けるから ∠ABE $=120°\\div 2=60°$\n△ABP で $x=180°-(30°+60°)=90°$`; }
        okA(P, V[0], V[1], ans, 'x'); objs.push(...aL(P, V[0], V[1], 'x', 0.3));
      }
      return { q: `下の図で，${kj === '五' ? '五角形 ABCDE' : kj === '六' ? '六角形 ABCDEF' : '八角形 ABCDEFGH'} は正${kj}角形です。${dg}角 $x$ の大きさを求めなさい。`, a: `$${ans}°$`, e, fig: cFig(objs, 0.6, n === 8 ? 170 : 150) };
    } });

  /* ---- 長方形の紙を折り返してできる角 ---- */
  T({ id: 'nzukei_kakudo_ori_rect', unit: 'nzukei', sub: 'kakudo', level: 3, name: '長方形の紙を折り返してできる角', kw: '中学入試 角度 折り返し 長方形 折り目 合同',
    instr: I, grid: 2, sp: 28, pts: 5,
    gen(r) {
      const a = 2 * r.int(10, 30), ask = r.pick(['E', 'EC', 'rev']);
      const W = 7, H = 4.4, A = [0, 0], B = [W, 0], C = [W, H], D = [0, H], E = [H * tn((90 - a) / 2), H], D2 = [H * cs(a), H * sn(a)];
      near(G2.dist(D2, A), H, 'AD′＝AD'); near(G2.dist(D2, E), G2.dist(D, E), 'ED′＝ED'); okA(D2, A, E, 90, '∠AD′E');
      chkOk(E[0] < W - 0.5 && D2[0] < W - 0.5, '紙の中');
      const half = (90 - a) / 2, aed = 45 + a / 2, dec = 90 - a;
      okA(A, B, D2, a, '∠D′AB'); okA(E, A, D2, aed, '∠AED′'); okA(E, D2, C, dec, '∠D′EC');
      const objs = [DK.poly([A, B, C, E], ['A', 'B', 'C', 'E'], 'none'), DK.poly([A, E, D2], ['', '', 'D′'], 'soft'), DK.seg(E, D, { dash: true, w: 1 }), DK.seg(D, A, { dash: true, w: 1 }), DK.pt(D, 'D', 'nw')];
      const q0 = '下の図は，長方形 ABCD の紙を，頂点 A と辺 DC 上の点 E を結ぶ直線を折り目として折り返したもので，頂点 D が移った点を D′ とします。';
      const lead = '【考え方】折り返した部分ともとの部分は合同だから，折り目の両側の角は等しい。';
      const st = `∠DAE＝∠D′AE だから ∠DAE $=(90°-${a}°)\\div 2=${half}°$\n△AED で ∠AED $=180°-(90°+${half}°)=${aed}°$`;
      let q, ans, e;
      if (ask === 'E') {
        objs.push(...aL(A, B, D2, deg(a), 1.3, { side: -1 }), ...aL(E, A, D2, 'x', 0.5));
        q = `${q0}∠D′AB＝${a}° のとき，角 $x$ の大きさを求めなさい。`; ans = aed;
        e = `${lead}\n${st}\n∠AED′＝∠AED だから $x=${aed}°$`;
      } else if (ask === 'EC') {
        objs.push(...aL(A, B, D2, deg(a), 1.3, { side: -1 }), ...aL(E, D2, C, 'x', 0.6));
        q = `${q0}∠D′AB＝${a}° のとき，角 $x$ の大きさを求めなさい。`; ans = dec;
        e = `${lead}\n${st}\n∠AED′＝∠AED＝${aed}° で，点 E で一直線だから\n$x=180°-${aed}°\\times 2=${dec}°$`;
      } else {
        objs.push(...aL(E, A, D2, deg(aed), 0.45, { lim: 0.6, side: 1, away: D2 }),...aL(A, B, D2, 'x', 1.3, { side: -1 }));
        q = `${q0}∠AED′＝${aed}° のとき，角 $x$ の大きさを求めなさい。`; ans = a;
        e = `${lead}\n∠AED＝∠AED′＝${aed}° だから，△AED で ∠DAE $=180°-(90°+${aed}°)=${half}°$\n∠DAD′＝∠DAE×2 $=${half}°\\times 2=${2 * half}°$\n$x=90°-${2 * half}°=${a}°$`;
      }
      return { q, a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 155) };
    } });

  /* ---- 正三角形の紙を折り返してできる角 ---- */
  T({ id: 'nzukei_kakudo_ori_tri', unit: 'nzukei', sub: 'kakudo', level: 3, name: '正三角形の紙を折り返してできる角', kw: '中学入試 角度 折り返し 正三角形 折り目 合同 一直線',
    instr: I, grid: 2, sp: 30, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const a = 2 * r.int(23, 50), s = 6, B = [0, 0], C = [s, 0], A = [s / 2, (s * Math.sqrt(3)) / 2];
        const d = s / (1 + sn(120 - a) / sn(60)), D = G2.lerp(B, A, (s - d) / s), F = [(d * sn(a)) / sn(60), 0];
        const M = G2.mid(A, F), M2 = G2.add(M, [-(F[1] - A[1]), F[0] - A[0]]);
        const D1 = G2.inter(M, M2, B, A), E = G2.inter(M, M2, A, C);
        return { a, A, B, C, D: D1, E, F, Dc: D };
      }, (z) => z.a !== 60 && z.F[0] > 0.8 && z.F[0] < 5.2 && G2.dist(z.A, z.E) < 5.4 && G2.dist(z.A, z.D) < 5.4, 2000);
      const { a, A, B, C, D, E, F } = o, ask = r.pick(['CEF', 'CEF', 'AED', 'ADE']);
      near(G2.dist(D, o.Dc), 0, 'D の位置'); near(G2.dist(D, A), G2.dist(D, F), 'DA＝DF'); near(G2.dist(E, A), G2.dist(E, F), 'EA＝EF');
      onSeg(D, B, A, 'D は AB 上'); onSeg(E, A, C, 'E は AC 上');
      okA(D, B, F, a, '∠BDF'); okA(F, D, E, 60, '∠DFE');
      const bfd = 120 - a, cef = 120 - a, aef = 60 + a;
      okA(F, B, D, bfd, '∠BFD'); okA(F, E, C, a, '∠EFC'); okA(E, C, F, cef, '∠CEF');
      const objs = [DK.poly([D, B, C, E], ['D', 'B', 'C', 'E'], 'none'), DK.poly([D, F, E], ['', 'F', ''], 'soft'), DK.seg(D, A, { dash: true, w: 1 }), DK.seg(A, E, { dash: true, w: 1 }), DK.pt(A, 'A', 'n'),
        ...aL(D, B, F, deg(a), 0.45)];
      const q = `下の図は，正三角形 ABC の紙を，線分 DE を折り目として折り返し，頂点 A を辺 BC 上の点 F に重ねたものです。∠BDF＝${a}° のとき，角 $x$ の大きさを求めなさい。`;
      const lead = '【考え方】折り返した部分ともとの部分は合同。一直線の角は 180°，三角形の内角の和は 180°。';
      const s1 = `∠DFE＝∠DAE＝60°（正三角形の角）\n△DBF で ∠BFD $=180°-(60°+${a}°)=${bfd}°$\n点 F で一直線だから ∠EFC $=180°-(60°+${bfd}°)=${a}°$`;
      let ans, e;
      if (ask === 'CEF') {
        ans = cef; objs.push(...aL(E, C, F, 'x', 0.6));
        e = `${lead}\n${s1}\n△EFC で $x=180°-(60°+${a}°)=${cef}°$`;
      } else if (ask === 'AED') {
        ans = aef / 2; okA(E, A, D, ans, '∠AED'); objs.push(...aL(E, A, D, 'x', 0.6));
        e = `${lead}\n${s1}\n△EFC で ∠CEF $=180°-(60°+${a}°)=${cef}°$，∠AEF $=180°-${cef}°=${aef}°$\n∠AED＝∠FED だから $x=${aef}°\\div 2=${ans}°$`;
      } else {
        ans = (180 - a) / 2; okA(D, A, E, ans, '∠ADE'); objs.push(...aL(D, A, E, 'x', 0.6));
        e = `${lead}\n点 D で一直線だから ∠ADF $=180°-${a}°=${180 - a}°$\n折り返したので ∠ADE＝∠FDE\n$x=${180 - a}°\\div 2=${ans}°$`;
      }
      return { q, a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 155) };
    } });

  /* ---- 紙テープを折ってできる角 ---- */
  T({ id: 'nzukei_kakudo_tape', unit: 'nzukei', sub: 'kakudo', level: 3, name: '紙テープを折ってできる角', kw: '中学入試 角度 紙テープ 折り返し 平行線 錯角 二等辺三角形',
    instr: I, grid: 2, sp: 28, pts: 5,
    gen(r) {
      const c = r.int(50, 74), ask = r.pick(['Q', 'R', 'P']), H = 2.6, P = [0, 0], Q = [H / tn(c), H], R = [H / tn(2 * c), H];
      const Lx = Math.min(R[0], 0) - 4;
      const refl = (p) => G2.refl(p, P, Q), Lf = 5, b2 = refl([Lf, 0]), t2 = refl([Q[0] + Lf, H]);
      near(G2.dist(G2.inter(P, b2, [0, H], [1, H]), R), 0, 'R は折り返したへりと上のへりの交点');
      const A0 = [Lx, 0], T0 = [Lx, H];
      const y = 180 - 2 * c, g = 180 - c;
      okA(P, A0, R, y, '∠APR'); okA(Q, P, R, c, '∠PQR'); okA(P, Q, R, c, '∠QPR'); okA(R, P, Q, y, '∠PRQ'); okA(Q, P, [Q[0] + 1, H], g, '∠PQ 右');
      const objs = [DK.poly([A0, P, Q, T0], [], 'none', { open: true }), DK.seg(T0, A0, { dash: true, w: 0.8 }), DK.poly([P, b2, t2, Q], [], 'soft'),
        DK.seg(P, [Q[0] + 1.6, 0], { dash: true, w: 1 }), DK.seg(Q, [Q[0] + 1.6, H], { dash: true, w: 1 }),
        DK.pt(P, 'P', 's'), DK.pt(Q, 'Q', 'se'), DK.pt(R, 'R', 'n')];
      const q0 = '下の図のように，はばが一定の紙テープを，線分 PQ を折り目として折りました。点 R は，折り返した部分のへりと，テープの上のへりが交わる点で，破線は折る前のテープのへりです。';
      const lead = '【考え方】折り返した角はもとの角と等しい。テープの 2 つのへりは平行だから錯角が等しい。';
      let q, ans, e;
      if (ask === 'Q') {
        objs.push(...aL(P, A0, R, deg(y), 0.6), ...aL(Q, P, R, 'x', 0.7));
        q = `${q0}図の ${y}° の角を使って，角 $x$ の大きさを求めなさい。`; ans = c;
        e = `${lead}\n折る前の ∠QPR の右どなりの角（折り目と下のへりの角）は，折り返したので ∠QPR と等しい\n点 P で一直線だから ∠QPR $=(180°-${y}°)\\div 2=${c}°$\n上のへりと下のへりは平行だから，錯角で $x=${c}°$`;
      } else if (ask === 'R') {
        objs.push(...aL(Q, P, [Q[0] + 1, H], deg(g), 0.5), ...aL(R, P, Q, 'x', 0.5));
        q = `${q0}図の ${g}° の角を使って，角 $x$ の大きさを求めなさい。`; ans = y;
        e = `${lead}\n点 Q で一直線だから ∠PQR $=180°-${g}°=${c}°$\n錯角で，折り目と下のへりの角も ${c}°。折り返したので ∠QPR＝${c}°\n△PQR で $x=180°-${c}°\\times 2=${y}°$`;
      } else {
        objs.push(...aL(Q, P, [Q[0] + 1, H], deg(g), 0.5), ...aL(P, A0, R, 'x', 0.6));
        q = `${q0}図の ${g}° の角を使って，角 $x$ の大きさを求めなさい。`; ans = y;
        e = `${lead}\n点 Q で一直線だから ∠PQR $=180°-${g}°=${c}°$\n錯角で，折り目と下のへりの角も ${c}°。折り返したので ∠QPR＝${c}°\n点 P で一直線だから $x=180°-${c}°\\times 2=${y}°$`;
      }
      return { q, a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 160) };
    } });

  /* ---- 星形の先の角 ---- */
  T({ id: 'nzukei_kakudo_star', unit: 'nzukei', sub: 'kakudo', level: 3, name: '星形の先の角（5 つの角の和は 180°）', kw: '中学入試 角度 星形 五角形の星 外角 180°',
    instr: I, grid: 2, sp: 30, pts: 5,
    gen(r) {
      const t = tryUntil(() => { const z = [0, 1, 2, 3].map(() => r.int(26, 46)); z.push(180 - z.reduce((s, v) => s + v, 0)); return z; },
        (z) => z[4] >= 26 && z[4] <= 46 && Math.max(...z) - Math.min(...z) >= 8 && new Set(z).size >= 4);
      const th = [90]; for (let j = 0; j < 4; j++) th.push(th[j] + 2 * t[(j + 3) % 5]);
      const V = th.map((d) => G2.pr([0, 0], 3.2, d)), nm = ['A', 'B', 'C', 'D', 'E'];
      for (let i = 0; i < 5; i++) okA(V[i], V[(i + 2) % 5], V[(i + 3) % 5], t[i], '先の角');
      const [A, B, C, D, E] = V, P = G2.inter(A, C, B, E), Q = G2.inter(A, D, B, E);
      okA(P, A, Q, t[2] + t[4], '∠APQ＝∠C＋∠E'); okA(Q, A, P, t[1] + t[3], '∠AQP＝∠B＋∠D');
      const k = r.int(0, 4);
      const objs = [DK.poly([A, C, E, B, D], ['A', 'C', 'E', 'B', 'D'], 'none')];
      for (let i = 0; i < 5; i++) objs.push(DK.ang(V[i], V[(i + 2) % 5], V[(i + 3) % 5], i === k ? 'x' : deg(t[i]), { r: 0.85 }));
      const others = t.filter((v, i) => i !== k);
      const e = ['【考え方】三角形の外角は，となりにない 2 つの内角の和。これを使って 5 つの先の角を 1 つの三角形に集める。',
        'BE と AC，AD の交わる点を P，Q とする。',
        '△PCE の外角だから ∠APQ＝∠C＋∠E，△QBD の外角だから ∠AQP＝∠B＋∠D',
        '△APQ の内角の和から，∠A＋∠B＋∠C＋∠D＋∠E＝180°',
        `$x=180°-(${others.map(deg).join('+')})$`, `$=180°-${180 - t[k]}°=${t[k]}°$`].join('\n');
      return { q: '下の図の星形で，角 $x$ の大きさを求めなさい。', a: `$${t[k]}°$`, e, fig: cFig(objs, 0.6, 190) };
    } });

  /* ---- ブーメラン形（くの字）の角 ---- */
  T({ id: 'nzukei_kakudo_boomerang', unit: 'nzukei', sub: 'kakudo', level: 2, name: 'ブーメラン形（へこんだ四角形）の角', kw: '中学入試 角度 ブーメラン形 くの字 へこんだ四角形 内角の和',
    instr: I, grid: 2, sp: 26, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ a: r.int(40, 80), b: r.int(20, 40), c: r.int(20, 40), p: r.int(22, 50) }),
        (z) => { const qq = 180 - z.a - z.b - z.c - z.p; return z.b !== z.c && z.a + z.b + z.c <= 135 && qq >= 22 && Math.abs(qq - z.p) <= 22; });
      const { a, b, c, p } = o, qq = 180 - a - b - c - p, x = a + b + c, ask = r.pick(['x', 'x', 'c']);
      const B = [0, 0], C = [6, 0], A = cTriByAngles(B, C, b + p, c + qq)[0], D = cTriByAngles(B, C, p, qq)[0];
      okA(A, B, C, a, '∠A'); okA(B, A, D, b, '∠ABD'); okA(C, A, D, c, '∠ACD'); okA(D, B, C, x, '∠BDC');
      const objs = [DK.poly([A, B, D, C], ['A', 'B', 'D', 'C'], 'none'), DK.ang(A, B, C, deg(a), { r: 0.8 }), DK.ang(B, A, D, deg(b), { r: 1.4 })];
      const lead = '【考え方】補助線 BC をひき，三角形 ABC と三角形 DBC の内角の和を比べる。';
      const s1 = `△ABC の内角の和から ∠DBC＋∠DCB＝180°−(∠A＋∠ABD＋∠ACD)\n△DBC で ∠BDC＝180°−(∠DBC＋∠DCB) だから\n∠BDC＝∠A＋∠ABD＋∠ACD`;
      let ans, e;
      if (ask === 'x') {
        objs.push(DK.ang(C, A, D, deg(c), { r: 1.4 }), DK.ang(D, B, C, 'x', { r: 0.6 })); ans = x;
        e = `${lead}\n${s1}\n$x=${a}°+${b}°+${c}°=${x}°$`;
      } else {
        objs.push(DK.ang(C, A, D, 'x', { r: 1.4 }), DK.ang(D, B, C, deg(x), { r: 0.6 })); ans = c;
        e = `${lead}\n${s1}\n$${x}°=${a}°+${b}°+x$ だから $x=${x}°-(${a}°+${b}°)=${c}°$`;
      }
      return { q: '下の図で，角 $x$ の大きさを求めなさい。', a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 160) };
    } });

  /* ---- 平行線と折れ線 ---- */
  T({ id: 'nzukei_kakudo_heikou', unit: 'nzukei', sub: 'kakudo', level: 3, name: '平行線と折れ線（補助の平行線をひく）', kw: '中学入試 角度 平行線 折れ線 錯角 補助線',
    instr: I, grid: 2, sp: 28, pts: 5,
    gen(r) {
      const kd = r.pick(['one', 'one_rev', 'two', 'two_rev']), Hh = 5;
      let objs, e, ans, A, B, P, Q;
      const lead = kd.indexOf('one') === 0 ? '【考え方】点 P を通り，ℓ に平行な直線をひく。平行線の錯角は等しい。' : '【考え方】点 P，Q を通り，ℓ に平行な直線をひく。平行線の錯角は等しい。';
      const lines = (pts) => {
        const xs = pts.map((p) => p[0]), x0 = Math.min(...xs) - 1.6, x1 = Math.max(...xs) + 1.6;
        const xm = x1 + 1.4;
        return { x0, x1, o: [DK.seg([x0, Hh], [xm, Hh]), DK.seg([x0, 0], [xm, 0]), DK.seg([x1 + 0.4, Hh], [xm, Hh], { mk: 'p1' }), DK.seg([x1 + 0.4, 0], [xm, 0], { mk: 'p1' }), DK.txt([x0 - 0.45, Hh], 'ℓ'), DK.txt([x0 - 0.45, 0], 'm')] };
      };
      if (kd === 'one' || kd === 'one_rev') {
        const o = tryUntil(() => ({ a: r.int(25, 65), b: r.int(25, 65) }), (z) => z.a !== z.b && z.a + z.b <= 115);
        const { a, b } = o; A = [0, Hh]; P = [2.5 / tn(a), 2.5]; B = [P[0] - 2.5 / tn(b), 0];
        okA(A, [1, Hh], P, a, '∠A'); okA(B, [B[0] + 1, 0], P, b, '∠B'); okA(P, A, B, a + b, '∠P');
        const L = lines([A, P, B]); objs = L.o.concat([TH(A, P, { w: 1.7 }), TH(P, B, { w: 1.7 }), DK.pt(A, 'A', 'n'), DK.pt(P, 'P', 'e'), DK.pt(B, 'B', 's'), DK.ang(A, [A[0] + 1, Hh], P, deg(a), { r: 0.7 })]);
        const s1 = `P を通る平行線で ∠APB を分けると，上の角は錯角で ${a}°，下の角は錯角で ∠B と等しい`;
        if (kd === 'one') { objs.push(DK.ang(B, [B[0] + 1, 0], P, deg(b), { r: 0.7 }), DK.ang(P, A, B, 'x', { r: 0.6 })); ans = a + b; e = `${lead}\n${s1}\n$x=${a}°+${b}°=${ans}°$`; }
        else { objs.push(DK.ang(B, [B[0] + 1, 0], P, 'x', { r: 0.7 }), DK.ang(P, A, B, deg(a + b), { r: 0.6 })); ans = b; e = `${lead}\nP を通る平行線で ∠APB を分けると，上の角は錯角で ${a}°\n下の角は $${a + b}°-${a}°=${b}°$ で，これは x と錯角だから $x=${b}°$`; }
      } else {
        const o = tryUntil(() => ({ a: r.int(35, 65), p: r.int(20, 40), q: r.int(30, 60) }), (z) => z.a !== z.q);
        const { a, p, q } = o; A = [0, Hh]; P = [1.8 / tn(a), Hh - 1.8]; Q = [P[0] - 1.4 / tn(p), 1.8]; B = [Q[0] + 1.8 / tn(q), 0];
        const x = a + p, y = p + q;
        okA(A, [1, Hh], P, a, '∠A'); okA(P, A, Q, x, '∠P'); okA(Q, P, B, y, '∠Q'); okA(B, [B[0] - 1, 0], Q, q, '∠B');
        const L = lines([A, P, Q, B]); objs = L.o.concat([TH(A, P, { w: 1.7 }), TH(P, Q, { w: 1.7 }), TH(Q, B, { w: 1.7 }), DK.pt(A, 'A', 'n'), DK.pt(P, 'P', 'e'), DK.pt(Q, 'Q', 'w'), DK.pt(B, 'B', 's'),
          DK.ang(A, [A[0] + 1, Hh], P, deg(a), { r: 0.7 }), DK.ang(B, [B[0] - 1, 0], Q, deg(q), { r: 0.7 })]);
        if (kd === 'two') {
          objs.push(DK.ang(Q, P, B, deg(y), { r: 0.6 }), DK.ang(P, A, Q, 'x', { r: 0.6 })); ans = x;
          e = `${lead}\nQ を通る平行線で ∠PQB を分けると，下の角は錯角で ${q}°，上の角は $${y}°-${q}°=${p}°$\nP を通る平行線で ∠APQ を分けると，上の角は錯角で ${a}°，下の角は錯角で ${p}°\n$x=${a}°+${p}°=${x}°$`;
        } else {
          objs.push(DK.ang(P, A, Q, deg(x), { r: 0.6 }), DK.ang(Q, P, B, 'x', { r: 0.6 })); ans = y;
          e = `${lead}\nP を通る平行線で ∠APQ を分けると，上の角は錯角で ${a}°，下の角は $${x}°-${a}°=${p}°$\nQ を通る平行線で ∠PQB を分けると，上の角は錯角で ${p}°，下の角は錯角で ${q}°\n$x=${p}°+${q}°=${y}°$`;
        }
      }
      return { q: '下の図で，直線 ℓ と m は平行です。角 $x$ の大きさを求めなさい。', a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 170) };
    } });

  /* ---- 円の半径で二等辺三角形をつくる ---- */
  T({ id: 'nzukei_kakudo_en_r', unit: 'nzukei', sub: 'kakudo', level: 2, name: '円の半径でできる二等辺三角形', kw: '中学入試 角度 円 半径 中心 二等辺三角形',
    instr: I, grid: 2, sp: 28, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ a: r.int(15, 42), b: r.int(15, 42) }), (z) => Math.abs(z.a - z.b) >= 4 && z.a + z.b <= 72 && z.a + z.b >= 40);
      const { a, b } = o, ask = r.pick(['B', 'C', 'AOC']), O = [0, 0], R = 4;
      const B = G2.pr(O, R, 270), A = G2.pr(O, R, 90 + 2 * a), C = G2.pr(O, R, 90 - 2 * b);
      okA(A, O, B, a, '∠OAB'); okA(C, O, B, b, '∠OCB'); okA(B, A, C, a + b, '∠ABC'); okA(O, A, C, 2 * (a + b), '∠AOC');
      const objs = [DK.circ(O, R), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), TH(O, A), TH(O, B), TH(O, C), DK.pt(O, '', 'n', { dot: true }), ask === 'AOC' ? cPtIn(O, 'O', A, B) : cPtIn(O, 'O', A, C)];
      const lead = '【考え方】円の半径はすべて等しいから，中心と結んだ三角形は二等辺三角形。';
      /* B の角：弧は ∠ABC，文字は OB でわけた広いほうの角の中に置く（OB の線にかからないように） */
      const angB = (s, ad) => aL(B, A, C, s, 0.8, { off: O, avoid: O, ad }), aA = (s) => aL(A, O, B, s, 0.9, { lim: 3, away: C }), aC = (s) => aL(C, O, B, s, 0.9, { lim: 3, away: A });
      let ans, e;
      if (ask === 'B') {
        objs.push(...aA(deg(a)), ...aC(deg(b)), ...angB('x')); ans = a + b;
        e = `${lead}\nOA＝OB だから ∠OBA＝∠OAB＝${a}°\nOC＝OB だから ∠OBC＝∠OCB＝${b}°\n$x=${a}°+${b}°=${ans}°$`;
      } else if (ask === 'C') {
        objs.push(...aA(deg(a)), ...angB(deg(a + b), 1.9), ...aC('x')); ans = b;
        e = `${lead}\nOA＝OB だから ∠OBA＝∠OAB＝${a}°\n∠OBC $=${a + b}°-${a}°=${b}°$\nOC＝OB だから ∠OCB＝∠OBC で，$x=${b}°$`;
      } else {
        objs.push(...aA(deg(a)), ...aC(deg(b)), ...aL(O, A, C, 'x', 0.25)); ans = 2 * (a + b);
        e = `${lead}\nOA＝OB だから ∠AOB $=180°-${a}°\\times 2=${180 - 2 * a}°$\nOC＝OB だから ∠BOC $=180°-${b}°\\times 2=${180 - 2 * b}°$\n点 O のまわりは 360° だから\n$x=360°-(${180 - 2 * a}°+${180 - 2 * b}°)=${ans}°$`;
      }
      return { q: '下の図で，点 O は円の中心で，3 点 A，B，C は円周上にあります。角 $x$ の大きさを求めなさい。', a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 185) };
    } });

  /* ---- 四分円・半円の中の正三角形（半径が等しい） ---- */
  T({ id: 'nzukei_kakudo_quarter_eq', unit: 'nzukei', sub: 'kakudo', level: 4, name: '四分円・半円の中の正三角形（半径が等しい）', kw: '中学入試 角度 おうぎ形 四分円 半円 半径 正三角形 折り返し 補助線',
    instr: I, grid: 1, sp: 34, pts: 5, fixed: true,
    gen(r) {
      const v = r.pick(['apb', 'pbo', 'bcp', 'cpb', 'semi']), R = 4, O = [0, 0];
      let objs, q, e, ans;
      const lead = '【考え方】半径が等しいことから，正三角形と二等辺三角形を見つける。補助線 OP をひく。';
      if (v === 'apb' || v === 'pbo') {
        const A = [R, 0], B = [0, R], P = G2.pr(O, R, 60);
        near(G2.dist(A, P), R, 'AP＝AO');
        objs = [DK.seg(O, A), DK.seg(O, B), DK.arc(O, R, 0, 90), DK.arc(A, R, 120, 180, { w: 1.2 }), DK.ra(O, A, B), DK.pt(O, 'O', 'sw'), DK.pt(A, 'A', 'se'), DK.pt(B, 'B', 'nw'), DK.pt(P, 'P', 'ne'), DK.ans(DK.seg(O, P, { dash: true, w: 1 }))];
        q = '右の図は，点 O を中心とする半径 OA の円の $\\frac{1}{4}$（おうぎ形 OAB）と，点 A を中心とする半径 AO の円の一部をかいたもので，2 つの弧は点 P で交わっています。' + (v === 'apb' ? 'BP，BA をひきます。' : 'BP をひきます。') + '角 $x$ の大きさを求めなさい。';
        const s1 = 'OP＝OA（半径），AP＝AO（もう 1 つの円の半径）だから，△OAP は正三角形\nよって ∠AOP＝∠APO＝60° で，∠POB $=90°-60°=30°$\nOP＝OB だから ∠OPB＝∠OBP $=(180°-30°)\\div 2=75°$';
        if (v === 'apb') { objs.push(TH(A, B), TH(P, B), ...aL(B, A, P, 'x', 1.1)); ans = 30; okA(B, A, P, ans, 'x'); e = `${lead}\n${s1}\n△OAB は OA＝OB の直角二等辺三角形だから ∠OBA＝45°\n$x=75°-45°=30°$`; }
        else { objs.push(TH(P, B), ...aL(B, O, P, 'x', 0.4)); ans = 75; okA(B, O, P, ans, 'x'); e = `${lead}\n${s1}\nよって $x=75°$`; }
      } else if (v === 'bcp' || v === 'cpb') {
        const A = [R, 0], B = [0, R], C = [0, R * tn(30)], P = G2.refl(O, A, C);
        near(G2.dist(P, O), R, 'P は弧の上'); near(G2.dist(P, G2.pr(O, R, 60)), 0, 'P の位置');
        objs = [DK.arc(O, R, 0, 90), DK.seg(B, C), DK.poly([A, P, C], ['A', 'P', 'C'], 'soft'), DK.seg(C, O, { dash: true, w: 1 }), DK.seg(O, A, { dash: true, w: 1 }), DK.pt(O, 'O', 'sw'), DK.pt(B, 'B', 'nw'), DK.ans(DK.seg(O, P, { dash: true, w: 1 }))];
        q = '右の図は，点 O を中心とする中心角 90° のおうぎ形 OAB の紙を，点 A と半径 OB 上の点 C を結ぶ直線を折り目として折り返したもので，点 O は弧 AB 上の点 P に重なりました。' + (v === 'cpb' ? 'BP をひきます。' : '') + '角 $x$ の大きさを求めなさい。';
        const s1 = '折り返したので AP＝AO。P は弧の上にあるので OP＝OA（半径）。O と P を結ぶと，△OAP は正三角形';
        if (v === 'bcp') {
          objs.push(...aL(C, B, P, 'x', 0.6)); ans = 60; okA(C, B, P, ans, 'x');
          e = `【考え方】折り返した図形はもとの図形と合同。半径が等しいことから正三角形を見つける。\n${s1}\n折り目 AC は ∠OAP を 2 等分するから ∠OAC $=60°\\div 2=30°$\n△OAC で ∠OCA $=180°-(90°+30°)=60°$，∠ACP＝∠ACO＝60°\n点 C で一直線だから $x=180°-60°\\times 2=60°$`;
        } else {
          objs.push(TH(P, B), ...aL(P, C, B, 'x', 0.6)); ans = 45; okA(P, C, B, ans, 'x');
          e = `${lead}\n${s1}\n∠AOP＝60° だから ∠POB $=90°-60°=30°$\nOP＝OB だから ∠OPB $=(180°-30°)\\div 2=75°$\n折り返したので CP＝CO，△COP は二等辺三角形で ∠CPO＝∠COP＝30°\n$x=75°-30°=45°$`;
        }
      } else {
        const A = [-R, 0], B = [R, 0], P = G2.pr(O, R, 120);
        near(G2.dist(A, P), R, 'AP＝AO');
        objs = [DK.arc(O, R, 0, 180), DK.seg(A, B), DK.arc(A, R, 0, 60, { w: 1.2 }), TH(A, P), TH(P, B), DK.pt(A, 'A', 'sw'), DK.pt(B, 'B', 'se'), DK.pt(O, 'O', 's', { dot: true }), DK.pt(P, 'P', 'n'), DK.ans(DK.seg(O, P, { dash: true, w: 1 })),
          ...aL(B, A, P, 'x', 1.2)];
        ans = 30; okA(B, A, P, ans, 'x');
        q = '右の図は，AB を直径とする半円で，点 O は AB の中点です。点 A を中心とする半径 AO の円の弧と半円の弧が点 P で交わっています。角 $x$ の大きさを求めなさい。';
        e = `${lead}\nOA＝OP（半円の半径），AP＝AO だから，△AOP は正三角形で ∠AOP＝60°\n∠POB $=180°-60°=120°$\nOP＝OB だから $x=(180°-120°)\\div 2=30°$`;
      }
      return { q, a: `$${ans}°$`, e, fig: exFit(objs, [], 0.6, 160) };
    } });

  /* ---- 時計の長針と短針のつくる角 ---- */
  const MIX = (f) => { f = F(f); if (f.isInt) return String(f.n); const k = Math.floor(f.n / f.d), rr = f.n - k * f.d; return `${k || ''}\\frac{${rr}}{${f.d}}`; };
  T({ id: 'nzukei_kakudo_clock', unit: 'nzukei', sub: 'kakudo', level: 3, name: '時計の長針と短針のつくる角', kw: '中学入試 角度 時計 長針 短針 1 分間に 6° 0.5° 5.5° 旅人算',
    instr: I, grid: 2, sp: 30, pts: 5,
    gen(r) {
      const kd = r.pick(['time', 'time', 'rev']), O = [0, 0], R = 3;
      const hand = (cd, len) => G2.pr(O, len, 90 - cd);
      const LH = R * 0.6, SH = R * 0.42; /* 長針は数字（0.74R）にとどかない長さ */
      const objs = [DK.circ(O, R, { w: 1.6 })];
      for (let k = 0; k < 12; k++) { objs.push(DK.seg(G2.pr(O, R * 0.9, 90 - 30 * k), G2.pr(O, R, 90 - 30 * k), { w: 1.2 })); objs.push(DK.txt(G2.pr(O, R * 0.74, 90 - 30 * k), String(k || 12), { sz: 10 })); }
      const angAt = (h, t) => { let d = Math.abs((30 * h + 0.5 * t) - 6 * t) % 360; return d > 180 ? 360 - d : d; };
      let q, a, e;
      if (kd === 'time') {
        const o = tryUntil(() => ({ h: r.int(1, 11), m: r.int(1, 59) }), (z) => { const d = angAt(z.h, z.m); return d >= 35 && d <= 170 && z.m % 5 !== 0; });
        const { h, m } = o, Ld = 6 * m, Sd = 30 * h + m / 2, th = angAt(h, m), TL = hand(Ld, LH), TS = hand(Sd, SH);
        near(G2.ang(O, TL, TS), th, '針の間の角');
        objs.push(DK.seg(O, TL, { w: 1.6 }), DK.seg(O, TS, { w: 3.2 }), DK.pt(O, '', 'n', { dot: true }), ...aL(O, TL, TS, 'x', 0.6));
        const big = Math.max(Ld, Sd), small = Math.min(Ld, Sd), dd = big - small, fmt = (v) => String(Math.round(v * 10) / 10);
        q = `下の図は，${h} 時 ${m} 分をさしている時計です。長針と短針のつくる角のうち，小さいほうの角 $x$ の大きさを求めなさい。`;
        a = `$${fmt(th)}°$`;
        e = ['【考え方】長針は 1 分間に $360°\\div 60=6°$，短針は 1 分間に $30°\\div 60=0.5°$ 進む。12 の向きからの角で比べる。',
          `長針：$6°\\times ${m}=${fmt(Ld)}°$`, `短針：$30°\\times ${h}+0.5°\\times ${m}=${fmt(Sd)}°$`,
          dd > 180 ? `差は $${fmt(big)}°-${fmt(small)}°=${fmt(dd)}°$ で 180° より大きいから\n$x=360°-${fmt(dd)}°=${fmt(th)}°$` : `$x=${fmt(big)}°-${fmt(small)}°=${fmt(th)}°$`].join('\n');
      } else {
        const o = tryUntil(() => ({ h: r.int(1, 11), th: r.pick([0, 90, 180]) }), (z) => {
          const D = z.th === 0 ? 30 * z.h : 30 * z.h >= z.th ? 30 * z.h - z.th : 30 * z.h + z.th; const M = F(2 * D, 11); return !(z.th === 90 && z.h >= 9) && M.v > 0 && M.v < 60 && !M.isInt; });
        const { h, th } = o, H30 = 30 * h, D = th === 0 ? H30 : H30 >= th ? H30 - th : H30 + th, M = F(2 * D, 11);
        near(angAt(h, M.v), th, '答えの時刻の角');
        for (let t = 0; t < M.v - 0.02; t += 0.01) chkOk(Math.abs(angAt(h, t) - th) > 0.06, 'もっと前に同じ角がある');
        objs.push(DK.seg(O, hand(0, LH), { w: 1.6 }), DK.seg(O, hand(H30, SH), { w: 3.2 }), DK.pt(O, '', 'n', { dot: true }),
          DK.ans(DK.seg(O, hand(6 * M.v, LH), { w: 1.6 })), DK.ans(DK.seg(O, hand(H30 + M.v / 2, SH), { w: 3 })));
        const what = th === 0 ? '長針と短針が重なる' : th === 90 ? '長針と短針のつくる角がはじめて 90° になる' : '長針と短針が反対向きになって一直線になる';
        q = `下の図は ${h} 時ちょうどの時計です。${h} 時と ${h + 1} 時の間で，${what}のは ${h} 時何分ですか。`;
        a = `${h} 時 $${MIX(M)}$ 分`;
        const st = th === 0 ? `重なるのは，長針が ${H30}° 多く進んだとき`
          : H30 >= th ? `角が ${th}° になるのは，長針が $${H30}°-${th}°=${D}°$ 多く進んだとき`
            : `長針は短針に追いつき，さらに ${th}° 先へ進むので，$${H30}°+${th}°=${D}°$ 多く進んだとき`;
        e = ['【考え方】長針は 1 分間に 6°，短針は 0.5° 進むので，長針は短針より 1 分間に $6°-0.5°=5.5°$ 多く進む。',
          `${h} 時ちょうどのとき，長針は短針より $30°\\times ${h}=${H30}°$ 後ろにある`, st,
          `$${D}\\div 5.5=${MIX(M)}$（分）だから ${h} 時 $${MIX(M)}$ 分`].join('\n');
      }
      return { q, a, e, fig: cFig(objs, 0.3, 160) };
    } });

  /* ---- 図形を回転させたときの角 ---- */
  T({ id: 'nzukei_kakudo_kaiten', unit: 'nzukei', sub: 'kakudo', level: 4, name: '正方形・三角形を回転させたときの角', kw: '中学入試 角度 回転 正方形 三角形 二等辺三角形 四角形の内角の和',
    instr: I, grid: 2, sp: 28, pts: 5,
    gen(r) {
      const kd = r.pick(['sq_big', 'sq_small', 'sq_rev', 'tri_rot', 'tri_ApB', 'tri_ACB']);
      let objs, q, e, ans;
      if (kd.indexOf('sq') === 0) {
        const a = r.int(14, 40), s = 4, A = [0, 0], B = [s, 0], C = [s, s], D = [0, s];
        const B2 = G2.rot(B, A, a), C2 = G2.rot(C, A, a), D2 = G2.rot(D, A, a), P = G2.inter(B2, C2, C, D);
        onSeg(P, B2, C2, 'P は B′C′ 上'); onSeg(P, C, D, 'P は CD 上');
        okA(P, D, B2, 90 + a, '∠DPB′'); okA(P, C, B2, 90 - a, '∠CPB′'); okA(A, B, B2, a, '回転角');
        objs = [DK.poly([A, B2, C2, D2], ['', 'B′', 'C′', 'D′'], 'soft'), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none'), DK.pt(P, 'P', 'n')];
        const lead = '【考え方】回転させても正方形の角は 90° のまま。四角形の 4 つの角の和は 360°。';
        const q0 = '下の図は，正方形 ABCD を，点 A を中心として時計の針と反対の向きに回転させ，正方形 AB′C′D′ にしたものです。辺 B′C′ と辺 CD の交わる点を P とします。';
        if (kd === 'sq_rev') {
          objs.push(...aL(P, D, B2, deg(90 + a), 0.5), ...aL(A, B, B2, 'x', 1.3)); ans = a;
          q = `${q0}∠DPB′＝${90 + a}° のとき，回転させた角 $x$ の大きさを求めなさい。`;
          e = `${lead}\n四角形 AB′PD で，∠AB′P＝∠ADP＝90° だから\n∠B′AD $=360°-(90°+90°+${90 + a}°)=${90 - a}°$\n$x=90°-${90 - a}°=${a}°$`;
        } else {
          objs.push(...aL(A, B, B2, deg(a), 2));
          q = `${q0}回転させた角が ${a}° のとき，角 $x$ の大きさを求めなさい。`;
          const s1 = `∠B′AD $=90°-${a}°=${90 - a}°$\n四角形 AB′PD で，∠AB′P＝∠ADP＝90° だから`;
          if (kd === 'sq_big') { objs.push(...aL(P, D, B2, 'x', 0.5)); ans = 90 + a; e = `${lead}\n${s1}\n$x=360°-(${90 - a}°+90°+90°)=${ans}°$`; }
          else { objs.push(...aL(P, C, B2, 'x', 0.6)); ans = 90 - a; e = `${lead}\n${s1}\n∠DPB′ $=360°-(${90 - a}°+90°+90°)=${90 + a}°$\n点 P で一直線だから $x=180°-${90 + a}°=${ans}°$`; }
        }
      } else {
        const o = tryUntil(() => ({ al: r.int(50, 75), be: r.int(25, 60) }), (z) => {
          if (z.be > z.al - 10) return false;
          const C = cTriByAngles([0, 0], [7, 0], z.al, z.be)[0]; return 2 * C[0] < 6.2 && 2 * C[0] > 1.5; });
        const { al, be } = o, A = [0, 0], B = [7, 0], C = cTriByAngles(A, B, al, be)[0], th = 180 - 2 * al, A2 = [2 * C[0], 0], B2 = G2.rot(B, C, th);
        near(G2.dist(G2.rot(A, C, th), A2), 0, 'A′ の位置'); onSeg(A2, A, B, 'A′ は AB 上');
        okA(C, A, A2, th, '回転角'); okA(A2, B, B2, th, '∠BA′B′'); okA(C, A2, B, al - be, '∠A′CB');
        objs = [DK.poly([A2, B2, C], ['A′', 'B′', ''], 'soft'), DK.poly([A, B, C], ['A', 'B', 'C'], 'none'), ...aL(A, B, C, deg(al), 0.7, { pos: [A[0] - 0.9, A[1] + 1.2] })];
        q = '下の図は，三角形 ABC を，点 C を中心として時計の針と反対の向きに回転させ，三角形 A′B′C にしたものです。点 A′ は辺 AB 上にあります。';
        const lead = '【考え方】回転させても，辺の長さと角の大きさは変わらない。CA＝CA′ に目をつける。';
        const s1 = `CA＝CA′ だから △CAA′ は二等辺三角形で，∠CA′A＝∠CAA′＝${al}°`;
        if (kd === 'tri_rot') {
          objs.push(...aL(C, A, A2, 'x', 0.8)); ans = th;
          q += `∠BAC＝${al}° のとき，回転させた角 $x$ の大きさを求めなさい。`;
          e = `${lead}\n${s1}\n$x=180°-${al}°\\times 2=${th}°$`;
        } else if (kd === 'tri_ApB') {
          objs.push(...aL(A2, B, B2, 'x', 0.6)); ans = th;
          q += `∠BAC＝${al}° のとき，角 $x$ の大きさを求めなさい。`;
          e = `${lead}\n${s1}\n回転させても角は変わらないから ∠CA′B′＝∠CAB＝${al}°\n点 A′ で一直線だから $x=180°-${al}°\\times 2=${th}°$`;
        } else {
          objs.push(...aL(B, A, C, deg(be), 0.9, { pos: [B[0] + 0.9, B[1] + 1.0] }), ...aL(C, A2, B, 'x', 0.9)); ans = al - be;
          q += `∠BAC＝${al}°，∠ABC＝${be}° のとき，角 $x$ の大きさを求めなさい。`;
          e = `${lead}\n${s1}\n△CAA′ で ∠ACA′ $=180°-${al}°\\times 2=${th}°$\n△ABC で ∠ACB $=180°-(${al}°+${be}°)=${180 - al - be}°$\n$x=${180 - al - be}°-${th}°=${ans}°$`;
        }
      }
      return { q, a: `$${ans}°$`, e, fig: cFig(objs, 0.6, 165) };
    } });

  /* ---- 平行四辺形の中の 2 つの二等辺三角形 ---- */
  T({ id: 'nzukei_kakudo_para2', unit: 'nzukei', sub: 'kakudo', level: 4, name: '平行四辺形の中の 2 つの二等辺三角形', kw: '中学入試 角度 平行四辺形 二等辺三角形 一直線 逆算',
    instr: I, grid: 1, sp: 34, pts: 5,
    gen(r) {
      const b = 2 * r.int(24, 38), ask = r.pick(['fwd', 'rev', 'bae']), s = 3, x = 180 - (3 * b) / 2;
      const B = [0, 0], BC = s * (1 + 2 * cs(b)), C = [BC, 0], A = G2.pr(B, s, b), D = G2.add(A, [BC, 0]), E = [2 * s * cs(b), 0];
      near(G2.dist(A, E), s, 'AE＝AB'); near(G2.dist(C, E), G2.dist(C, D), 'CE＝CD'); onSeg(E, B, C, 'E は BC 上');
      okA(B, A, C, b, '∠B'); okA(E, A, D, x, '∠AED'); okA(A, B, E, 180 - 2 * b, '∠BAE');
      const objs = [DK.seg(A, B, { mk: 't1' }), DK.seg(B, E), DK.seg(E, C, { mk: 't2' }), DK.seg(C, D, { mk: 't2' }), DK.seg(D, A), TH(A, E, { mk: 't1' }), TH(D, E),
        DK.pt(A, 'A', 'nw'), DK.pt(B, 'B', 'sw'), DK.pt(C, 'C', 'se'), DK.pt(D, 'D', 'ne'), DK.pt(E, 'E', 's')];
      const q0 = '右の図の四角形 ABCD は平行四辺形で，点 E は辺 BC 上にあり，AB＝AE，CD＝CE です。';
      const lead = '【考え方】等しい辺から二等辺三角形を 2 つ見つける。平行四辺形のとなりあう角の和は 180°。';
      let q, e, ans;
      if (ask === 'fwd') {
        objs.push(DK.ang(B, A, C, deg(b), { r: 0.6 }), DK.ang(E, A, D, 'x', { r: 0.6 })); ans = x;
        q = `${q0}∠ABC＝${b}° のとき，角 $x$ の大きさを求めなさい。`;
        e = `${lead}\nAB＝AE だから ∠AEB＝∠ABE＝${b}°\n∠DCE $=180°-${b}°=${180 - b}°$\nCD＝CE だから ∠CED $=(180°-${180 - b}°)\\div 2=${b / 2}°$\n点 E で一直線だから $x=180°-(${b}°+${b / 2}°)=${x}°$`;
      } else {
        objs.push(DK.ang(E, A, D, deg(x), { r: 0.6 }));
        const s1 = `∠ABE を ○ とすると，AB＝AE だから ∠AEB＝○\n∠DCE＝180°−○ で，CD＝CE だから ∠CED＝(180°−∠DCE)÷2＝○÷2\n点 E で一直線だから ○＋○÷2＋${x}°＝180°\n○×1.5 $=180°-${x}°=${180 - x}°$ だから ○ $=${180 - x}\\div 1.5=${b}°$`;
        if (ask === 'rev') { objs.push(DK.ang(B, A, C, 'x', { r: 0.6 })); ans = b; q = `${q0}∠AED＝${x}° のとき，角 $x$ の大きさを求めなさい。`; e = `${lead}\n${s1}\nよって $x=${b}°$`; }
        else { objs.push(DK.ang(A, B, E, 'x', { r: 0.6 })); ans = 180 - 2 * b; q = `${q0}∠AED＝${x}° のとき，角 $x$ の大きさを求めなさい。`; e = `${lead}\n${s1}\n△ABE で $x=180°-${b}°\\times 2=${ans}°$`; }
      }
      return { q, a: `$${ans}°$`, e, fig: exFit(objs, [], 0.6, 180) };
    } });
})();
