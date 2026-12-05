/* ================================================================
   x_kiso2_k2shoumei.js — 基礎がため 中2：三角形と四角形（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   各ステップの問題づくり（MK.*）は、しあげ（kiso2_shoumei_shiage1〜5）でも同じものを使う。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'shoumei';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 三角形と四角形 ';
  const MK = {};

  /* 同じ種類の数がかぶらないように引く：nu(キー, 引き方, 使わない値) */
  const mkNu = () => { const u = {}; return (k, g, ban) => { u[k] = u[k] || (ban || []).slice(); const v = tryUntil(g, (x) => !u[k].includes(x), 800); u[k].push(v); return v; }; };
  /* 問題のリストを 1 問ずつ作り，q が同じものが出ないようにする */
  const uniq = (makers) => { const out = []; makers.forEach((m) => out.push(tryUntil(() => m(), (it) => !out.some((o) => o.q === it.q)))); return out; };
  const FIT = (objs, px) => exFit(objs, [], 0.9, px);
  const P2 = (P, n, pos, o) => DK.pt(P, n, pos, o);
  const ang = (v, a, b, s, r) => DK.ang(v, a, b, s, { r });

  /* ============ 図 ============ */
  /* 二等辺三角形 ABC（AB=AC）。bis なら頂角の二等分線 AD と，等しい角の印 */
  const isoFig = (r, bis) => {
    const w = r.pick([2.2, 2.5, 2.8]), h = r.pick([3, 3.4, 3.8]);
    const A = [w, h], B = [0, 0], C = [2 * w, 0], D = [w, 0];
    const o = [DK.seg(A, B, { mk: 't1', w: 1.6 }), DK.seg(A, C, { mk: 't1', w: 1.6 }), DK.seg(B, C, { w: 1.6 })];
    if (bis) o.push(DK.seg(A, D, { w: 1.4 }), ang(A, B, D, '●', 1.3), ang(A, D, C, '●', 1.7), DK.ra(D, A, C));
    o.push(P2(A, 'A', 'n'), P2(B, 'B', 'sw'), P2(C, 'C', 'se'));
    if (bis) o.push(P2(D, 'D', 's'));
    return FIT(o, 150);
  };
  /* 正三角形 ABC */
  const eqFig = () => {
    const A = [2.4, 4.157], B = [0, 0], C = [4.8, 0];
    return FIT([DK.seg(A, B, { mk: 't1', w: 1.6 }), DK.seg(A, C, { mk: 't1', w: 1.6 }), DK.seg(B, C, { mk: 't1', w: 1.6 }),
      P2(A, 'A', 'n'), P2(B, 'B', 'sw'), P2(C, 'C', 'se')], 140);
  };
  /* 直角三角形 ABC と DEF（直角は C と F） */
  const rtFig = () => {
    const mk = (ox, n3) => {
      const C = [ox, 0], B = [ox + 3.4, 0], A = [ox, 2.6];
      return [DK.seg(A, B, { w: 1.6 }), DK.seg(B, C, { w: 1.6 }), DK.seg(C, A, { w: 1.6 }), DK.ra(C, A, B),
        P2(A, n3[0], 'nw'), P2(B, n3[1], 'se'), P2(C, n3[2], 'sw')];
    };
    return FIT(mk(0, ['A', 'B', 'C']).concat(mk(7, ['D', 'E', 'F'])), 270);
  };
  /* 平行四辺形 ABCD（A が左上，B が左下）。diag なら対角線と交点 O */
  const paraFig = (r, diag) => {
    const w = r.pick([4.4, 4.8, 5.2]), h = r.pick([2.6, 3, 3.2]), s = h / Math.tan((r.int(64, 72) * Math.PI) / 180);
    const B = [0, 0], C = [w, 0], D = [w + s, h], A = [s, h], O = [(A[0] + C[0]) / 2, h / 2];
    const o = [DK.seg(A, B, { w: 1.6 }), DK.seg(B, C, { w: 1.6 }), DK.seg(C, D, { w: 1.6 }), DK.seg(D, A, { w: 1.6 })];
    if (diag) o.push(DK.seg(A, C, { w: 1.3 }), DK.seg(B, D, { w: 1.3 }), P2(O, 'O', 'n', { dot: true }));
    o.push(P2(A, 'A', 'nw'), P2(B, 'B', 'sw'), P2(C, 'C', 'se'), P2(D, 'D', 'ne'));
    return FIT(o, 165);
  };
  /* 長方形・ひし形・正方形（対角線と交点 O，直角と等しい辺の印） */
  const shapesFig = () => {
    const o = [];
    const shape = (Q, name, tick, right, cx) => {
      const [A, B, C, D] = Q, O = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
      [[A, B], [B, C], [C, D], [D, A]].forEach(([p, q]) => o.push(DK.seg(p, q, tick ? { mk: 't1', w: 1.6 } : { w: 1.6 })));
      o.push(DK.seg(A, C, { w: 1.2 }), DK.seg(B, D, { w: 1.2 }), P2(O, 'O', 90, { dot: true, pd: 15 }));
      if (right) o.push(DK.ra(A, B, D), DK.ra(B, A, C), DK.ra(C, B, D), DK.ra(D, A, C));
      o.push(P2(A, 'A', 'nw'), P2(B, 'B', 'sw'), P2(C, 'C', 'se'), P2(D, 'D', 'ne'), DK.txt([cx, -1.15], name, { sz: 14 }));
    };
    const sh = 3 * Math.cos((70 * Math.PI) / 180), hh = 3 * Math.sin((70 * Math.PI) / 180);
    const mkq = (ox, w, h, s) => [[ox + s, h], [ox, 0], [ox + w, 0], [ox + w + s, h]];
    shape(mkq(0, 4.4, 2.8, 0), '長方形', false, true, 2.2);
    shape(mkq(8.8, 3, hh, sh), 'ひし形', true, false, 10.8);
    return FIT(o, 280);
  };
  /* AD∥BC の台形 ABCD，対角線，交点 O，A と D から BC への高さ（点線） */
  const trapFig = (r) => {
    const w = r.pick([6, 6.4]), a = r.pick([1, 1.4]), d = r.pick([3.8, 4.2]);
    const B = [0, 0], C = [w, 0], A = [a, 3], D = [a + d, 3];
    const O = G2.inter(A, C, B, D);
    return FIT([DK.seg(A, B, { w: 1.6 }), DK.seg(B, C, { w: 1.6, mk: 'p1' }), DK.seg(C, D, { w: 1.6 }), DK.seg(A, D, { w: 1.6, mk: 'p1' }),
      DK.seg(A, C, { w: 1.3 }), DK.seg(B, D, { w: 1.3 }), DK.seg(A, [A[0], 0], { w: 1, dash: true }), DK.seg(D, [D[0], 0], { w: 1, dash: true }),
      P2(O, 'O', 's', { dot: true }), P2(A, 'A', 'nw'), P2(D, 'D', 'ne'), P2(B, 'B', 'sw'), P2(C, 'C', 'se')], 195);
  };

  /* ============ 問題づくり ============ */
  /* ---- 1：二等辺三角形の底角（頂角から） ---- */
  MK.iso1 = (r) => {
    const nu = mkNu();
    const why = '【考え方】二等辺三角形の底角は等しい。三角形の内角の和は $180°$ だから，頂角をひいて $2$ でわる。';
    const body = (A) => (chkEq(A + 2 * ((180 - A) / 2), 180, '内角の和'), `$\\angle B=\\angle C=(180°-${A}°)\\div 2=${180 - A}°\\div 2=${(180 - A) / 2}°$`);
    const f = () => { const A = nu('A', () => 2 * r.int(15, 44), [40]);
      return { q: `$AB=AC$，$\\angle A=${A}°$ のとき\n$\\angle B=(180°-${A}°)\\div 2=\\ana°\\div 2=\\ana°$`, a: seq(180 - A, (180 - A) / 2), e: `${why}\n${body(A)}`, sp: 2, pts: 2 }; };
    const p = () => { const A = nu('A', () => 2 * r.int(15, 44), [40]), v = r.pick(['B', 'C']);
      return { q: `二等辺三角形 ABC で，$AB=AC$，$\\angle A=${A}°$ のとき，$\\angle ${v}$ の大きさを求めなさい。`, a: `$\\angle ${v}=${(180 - A) / 2}°$`, e: `${why}\n${body(A)}\nよって $\\angle ${v}=${(180 - A) / 2}°$`, sp: 7, pts: 2 }; };
    return { f1: f, f2: f, p1: p, p2: p, p3: p, p4: p };
  };
  /* ---- 2：二等辺三角形の頂角（底角から） ---- */
  MK.iso2 = (r) => {
    const nu = mkNu();
    const why = '【考え方】二等辺三角形の底角は等しい。頂角は，$180°$ から 2 つの底角をひいて求める。';
    const body = (B) => (chkEq(B * 2 + (180 - 2 * B), 180, '内角の和'), `$\\angle B=\\angle C=${B}°$ だから\n$\\angle A=180°-${B}°\\times 2=180°-${2 * B}°=${180 - 2 * B}°$`);
    const f = () => { const B = nu('B', () => r.int(46, 75), [70]);
      return { q: `$AB=AC$，$\\angle B=${B}°$ のとき\n$\\angle C=\\ana°$\n$\\angle A=180°-${B}°\\times 2=180°-\\ana°=\\ana°$`, a: seq(B, 2 * B, 180 - 2 * B),
        e: `${why}\n$\\angle C=\\angle B=${B}°$\n$\\angle A=180°-${B}°\\times 2=180°-${2 * B}°=${180 - 2 * B}°$`, sp: 2, pts: 2 }; };
    const p = () => { const B = nu('B', () => r.int(46, 75), [70]), v = r.pick(['B', 'C']), w = v === 'B' ? 'C' : 'B';
      return { q: `二等辺三角形 ABC で，$AB=AC$，$\\angle ${v}=${B}°$ のとき，$\\angle A$ の大きさを求めなさい。`, a: `$\\angle A=${180 - 2 * B}°$`,
        e: `${why}\n$\\angle ${w}=\\angle ${v}=${B}°$ だから\n$\\angle A=180°-${B}°\\times 2=180°-${2 * B}°=${180 - 2 * B}°$`, sp: 7, pts: 2 }; };
    return { f1: f, f2: f, p1: p, p2: p, p3: p, p4: p };
  };
  /* ---- 3：頂角の二等分線 ---- */
  const CTX3 = '$AB=AC$ の二等辺三角形 ABC で，$\\angle A$ の二等分線が底辺 BC と交わる点を D とする。';
  MK.bis = (r, full) => {
    const nu = mkNu(), pre = full ? CTX3 : '';
    const why = '【考え方】二等辺三角形の頂角の二等分線は，頂角を $2$ 等分し，底辺を垂直に $2$ 等分する。';
    /* BC と BD の数は，ぜんぶ「半分の長さ h」を共通にして引く（BC=2h → BD=h と BD=h → BC=2h が同じ紙に出ない。例の 5，4 も使わない） */
    const hh = () => nu('h', () => r.int(3, 10), [4, 5]);
    const f1 = () => { const bc = 2 * hh();
      return { q: `${pre}$BC=${bc}$ cm のとき\n$BD=${bc}\\div 2=\\ana$ cm`, a: seq(bc / 2), e: `${why}\nBD は BC の半分だから $BD=${bc}\\div 2=${bc / 2}$ cm`, sp: 2, pts: 2 }; };
    const f2 = () => { const A = nu('A', () => 2 * r.int(15, 44), [50]);
      return { q: `${pre}$\\angle A=${A}°$ のとき\n$\\angle BAD=${A}°\\div 2=\\ana°$`, a: seq(A / 2), e: `${why}\n$\\angle BAD$ は $\\angle A$ の半分だから $\\angle BAD=${A}°\\div 2=${A / 2}°$`, sp: 2, pts: 2 }; };
    const p1 = () => { const d = hh();
      return { q: `${pre}$BD=${d}$ cm のとき，BC の長さを求めなさい。`, a: `$BC=${2 * d}$ cm`, e: `${why}\nBD＝DC だから，BC は BD の $2$ 倍。$BC=${d}\\times 2=${2 * d}$ cm`, sp: 7, pts: 2 }; };
    const p2 = () => { const A = nu('A', () => 2 * r.int(15, 44), [50]);
      return { q: `${pre}$\\angle A=${A}°$ のとき，$\\angle CAD$ の大きさを求めなさい。`, a: `$\\angle CAD=${A / 2}°$`, e: `${why}\n$\\angle CAD$ は $\\angle A$ の半分だから $\\angle CAD=${A}°\\div 2=${A / 2}°$`, sp: 7, pts: 2 }; };
    const p3 = () => { const bc = 2 * hh();
      return { q: `${pre}$BC=${bc}$ cm のとき，DC の長さを求めなさい。`, a: `$DC=${bc / 2}$ cm`, e: `${why}\nDC は BC の半分だから $DC=${bc}\\div 2=${bc / 2}$ cm`, sp: 7, pts: 2 }; };
    const p4 = () => { const v = r.pick(['B', 'C']);
      return { q: `${pre}$\\angle AD${v}$ の大きさを求めなさい。`, a: `$\\angle AD${v}=90°$`, e: `${why}\nAD は底辺 BC を垂直に $2$ 等分するから $\\angle AD${v}=90°$`, sp: 7, pts: 2 }; };
    return { f1, f2, p1, p2, p3, p4 };
  };
  /* ---- 4：正三角形 ---- */
  MK.equi = (r) => {
    const nu = mkNu();
    const why = '【考え方】正三角形は，3 つの辺が等しく，3 つの角も等しい（どの角も $60°$）。';
    /* 1 辺の長さは 4 問ぜんぶちがう数にする（AB=7 → 周 21 と 周 21 → AB=7 が同じ紙に出ない。例の 5，8 も使わない） */
    const side = () => nu('v', () => r.int(3, 12), [5, 8]);
    const f1 = () => { const a = side();
      return { q: `正三角形 ABC で，$AB=${a}$ cm のとき\n周の長さは $${a}\\times 3=\\ana$ cm`, a: seq(3 * a), e: `${why}\n3 つの辺がすべて ${a} cm だから，周の長さは $${a}\\times 3=${3 * a}$ cm`, sp: 2, pts: 2 }; };
    const f2 = () => { const k = side();
      return { q: `正三角形 ABC の周の長さが $${3 * k}$ cm のとき\n$AB=${3 * k}\\div 3=\\ana$ cm`, a: seq(k), e: `${why}\n3 つの辺は同じ長さだから，$AB=${3 * k}\\div 3=${k}$ cm`, sp: 2, pts: 2 }; };
    const p1 = () => { const a = side();
      return { q: `正三角形 ABC で，$AB=${a}$ cm のとき，周の長さを求めなさい。`, a: `$${3 * a}$ cm`, e: `${why}\n周の長さは $${a}\\times 3=${3 * a}$ cm`, sp: 7, pts: 2 }; };
    const p2 = () => { const k = side();
      return { q: `周の長さが $${3 * k}$ cm の正三角形 ABC の 1 辺の長さを求めなさい。`, a: `$${k}$ cm`, e: `${why}\n1 辺は $${3 * k}\\div 3=${k}$ cm`, sp: 7, pts: 2 }; };
    const p3 = () => { const a = side(), v = r.pick(['BC', 'CA']);
      return { q: `正三角形 ABC で，$AB=${a}$ cm のとき，${v} の長さを求めなさい。`, a: `$${a}$ cm`, e: `${why}\n$${v}=AB$ だから ${a} cm`, sp: 7, pts: 2 }; };
    const p4 = () => { const v = r.pick(['A', 'B', 'C']);
      return { q: `正三角形 ABC で，$\\angle ${v}$ の大きさを求めなさい。`, a: `$\\angle ${v}=60°$`, e: `${why}\n3 つの角は等しく，和が $180°$ だから，$180°\\div 3=60°$`, sp: 7, pts: 2 }; };
    return { f1, f2, p1, p2, p3, p4 };
  };
  /* ---- 5：直角三角形の合同条件 ---- */
  MK.rt = (r) => {
    const why = '【考え方】直角三角形では，斜辺（直角の向かい側の辺）と，もう 1 組の何が等しいかを見る。';
    const TRI = r.shuffle(['XYZ', 'KLM', 'GHI', 'LMN']);
    const CD = r.shuffle([
      { t: '$AC=DF$', ans: 'ア', why: '$AC$ と $DF$ は斜辺以外の辺' },
      { t: '$BC=EF$', ans: 'ア', why: '$BC$ と $EF$ は斜辺以外の辺' },
      { t: '$\\angle A=\\angle D$', ans: 'イ', why: '$\\angle A$ と $\\angle D$ は直角以外の角（鋭角）' },
      { t: '$\\angle B=\\angle E$', ans: 'イ', why: '$\\angle B$ と $\\angle E$ は直角以外の角（鋭角）' }]);
    let ti = 0;
    const NAME = { ア: 'ア（斜辺と他の 1 辺がそれぞれ等しい）', イ: 'イ（斜辺と 1 つの鋭角がそれぞれ等しい）' };
    const hyp = (fill) => () => {
      const tri = TRI[ti++], k = r.int(0, 2), v = tri[k], o = [0, 1, 2].filter((i) => i !== k), h = tri[o[0]] + tri[o[1]], h2 = tri[o[1]] + tri[o[0]];
      const e = `【考え方】斜辺は，直角の向かい側にある辺。\n直角は $\\angle ${v}$ だから，向かい側の辺は $${h}$（$${h2}$ でもよい）`;
      return { q: fill ? `△${tri} で，$\\angle ${v}=90°$ のとき\n斜辺は辺 $\\anaw$` : `△${tri} で，$\\angle ${v}=90°$ のとき，斜辺はどの辺ですか。`,
        a: `$${h}$（$${h2}$ でもよい）`, e, sp: fill ? 2 : 7, pts: 2 };
    };
    const cond = (fill) => () => {
      const c = CD.pop();
      const e = `${why}\n$\\angle C=\\angle F=90°$ で，斜辺 $AB=DE$。さらに ${c.t}（${c.why}）\nだから合同条件は ${NAME[c.ans]}。よって △ABC ≡ △DEF`;
      return { q: fill ? `△ABC と △DEF で，$\\angle C=\\angle F=90°$，$AB=DE$，${c.t}\n合同条件は $\\ana$（ア・イ），△ABC ≡ △$\\anaw$` : `△ABC と △DEF で，$\\angle C=\\angle F=90°$，$AB=DE$，${c.t} のとき，直角三角形の合同条件はア・イのどちらですか。`,
        a: fill ? `順に ${c.ans}，$DEF$` : NAME[c.ans], e, sp: fill ? 2 : 7, pts: 2 };
    };
    return { f1: hyp(true), f2: cond(true), p1: hyp(false), p2: cond(false), p3: cond(false), p4: cond(false) };
  };
  /* ---- 6：平行四辺形の辺と対角線 ---- */
  const CTX6 = '平行四辺形 ABCD の対角線の交点を O とする。';
  MK.parSide = (r, full) => {
    const nu = mkNu(), pre = full ? CTX6 : '';
    const why = '【考え方】平行四辺形では，向かい合う辺（対辺）は等しく，対角線はそれぞれの中点で交わる。';
    const SD = r.shuffle([['AB', 'DC'], ['DC', 'AB'], ['AD', 'BC'], ['BC', 'AD']]);
    const side = (fill) => () => { const [x, y] = SD.pop(), a = nu('s', () => r.int(3, 12), [5]);
      return { q: fill ? `$${x}=${a}$ cm のとき\n$${y}=\\ana$ cm` : `${pre}$${x}=${a}$ cm のとき，${y} は何 cm ですか。`, a: fill ? seq(a) : `$${y}=${a}$ cm`,
        e: `${why}\n辺 ${x} と辺 ${y} は向かい合う辺（対辺）だから，$${y}=${x}=${a}$ cm`, sp: fill ? 2 : 7, pts: 2 }; };
    const f2 = () => { const o = r.pick([['A', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'B']]), x = nu('h', () => r.int(2, 8), [3]), w = [...o].sort().join('');
      return { q: `$${o[0]}O=${x}$ cm のとき\n$${o[1]}O=\\ana$ cm，$${w}=${x}\\times 2=\\ana$ cm`, a: seq(x, 2 * x),
        e: `${why}\n$O$ は ${w} の中点だから $${o[1]}O=${o[0]}O=${x}$ cm\n$${w}=${x}\\times 2=${2 * x}$ cm`, sp: 2, pts: 2 }; };
    const p2 = () => { const d = nu('d', () => 2 * r.int(2, 8), [8]), o = r.pick([['AC', 'A', 'C'], ['BD', 'B', 'D']]), h = r.pick([o[1], o[2]]);
      return { q: `${pre}$${o[0]}=${d}$ cm のとき，${h}O は何 cm ですか。`, a: `$${h}O=${d / 2}$ cm`,
        e: `${why}\n$O$ は ${o[0]} の中点だから $${h}O=${o[0]}\\div 2=${d}\\div 2=${d / 2}$ cm`, sp: 7, pts: 2 }; };
    const p4 = () => { const x = nu('h', () => r.int(2, 8), [3]), o = r.pick([['A', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'B']]);
      return { q: `${pre}$${o[0]}O=${x}$ cm のとき，${o[1]}O の長さを求めなさい。`, a: `$${o[1]}O=${x}$ cm`,
        e: `${why}\n$O$ は対角線の中点だから，$${o[1]}O=${o[0]}O=${x}$ cm`, sp: 7, pts: 2 }; };
    return { f1: side(true), f2, p1: side(false), p2, p3: side(false), p4 };
  };
  /* ---- 7：平行四辺形の角 ---- */
  MK.parAng = (r) => {
    const nu = mkNu();
    const why = '【考え方】平行四辺形では，向かい合う角（対角）は等しく，となり合う角の和は $180°$。';
    const pre = '平行四辺形 ABCD で，';
    const f1 = () => { const b = nu('b', () => r.int(50, 80), [70]);
      return { q: `$\\angle B=${b}°$ のとき\n$\\angle D=\\ana°$`, a: seq(b), e: `${why}\n$\\angle B$ と $\\angle D$ は向かい合う角だから $\\angle D=\\angle B=${b}°$`, sp: 2, pts: 2 }; };
    const f2 = () => { const b = nu('b', () => r.int(50, 80), [70]);
      return { q: `$\\angle B=${b}°$ のとき\n$\\angle A=180°-${b}°=\\ana°$`, a: seq(180 - b), e: `${why}\n$\\angle B$ と $\\angle A$ はとなり合う角だから，和が $180°$。$\\angle A=180°-${b}°=${180 - b}°$`, sp: 2, pts: 2 }; };
    const p1 = () => { const d = nu('b', () => r.int(50, 80), [70]);
      return { q: `${pre}$\\angle D=${d}°$ のとき，$\\angle B$ の大きさを求めなさい。`, a: `$\\angle B=${d}°$`, e: `${why}\n$\\angle D$ と $\\angle B$ は向かい合う角だから $\\angle B=\\angle D=${d}°$`, sp: 7, pts: 2 }; };
    const p2 = () => { const a = nu('a', () => r.int(100, 130), []);
      return { q: `${pre}$\\angle A=${a}°$ のとき，$\\angle C$ の大きさを求めなさい。`, a: `$\\angle C=${a}°$`, e: `${why}\n$\\angle A$ と $\\angle C$ は向かい合う角だから $\\angle C=\\angle A=${a}°$`, sp: 7, pts: 2 }; };
    const p3 = () => { const b = nu('b', () => r.int(50, 80), [70]), g = r.pick(['B', 'D']), t = r.pick([['B', 'C'], ['D', 'A'], ['D', 'C']].filter((z) => z[0] === g));
      return { q: `${pre}$\\angle ${t[0]}=${b}°$ のとき，$\\angle ${t[1]}$ の大きさを求めなさい。`, a: `$\\angle ${t[1]}=${180 - b}°$`,
        e: `${why}\n$\\angle ${t[0]}$ と $\\angle ${t[1]}$ はとなり合う角だから，和が $180°$。\n$\\angle ${t[1]}=180°-${b}°=${180 - b}°$`, sp: 7, pts: 2 }; };
    const p4 = () => { const a = nu('a', () => r.int(100, 130), []), t = r.pick([['A', 'B'], ['A', 'D'], ['C', 'B'], ['C', 'D']]);
      return { q: `${pre}$\\angle ${t[0]}=${a}°$ のとき，$\\angle ${t[1]}$ の大きさを求めなさい。`, a: `$\\angle ${t[1]}=${180 - a}°$`,
        e: `${why}\n$\\angle ${t[0]}$ と $\\angle ${t[1]}$ はとなり合う角だから，和が $180°$。\n$\\angle ${t[1]}=180°-${a}°=${180 - a}°$`, sp: 7, pts: 2 }; };
    return { f1, f2, p1, p2, p3, p4 };
  };
  /* ---- 8：平行四辺形になる条件 ---- */
  MK.cond = (r) => {
    const POS = r.shuffle([
      { t: '$AB=DC$，$AD=BC$', blank: (b) => `2 組の${b}がそれぞれ等しい`, w: '対辺', why: '2 組の対辺がそれぞれ等しい' },
      { t: '$\\angle A=\\angle C$，$\\angle B=\\angle D$', blank: (b) => `2 組の${b}がそれぞれ等しい`, w: '対角', why: '2 組の対角がそれぞれ等しい' },
      { t: '$AO=CO$，$BO=DO$（O は対角線の交点）', blank: (b) => `対角線がそれぞれの${b}で交わる`, w: '中点', why: '対角線がそれぞれの中点で交わる' },
      { t: '$AB\\parallel DC$，$AB=DC$', blank: (b) => `1 組の${b}が平行で長さが等しい`, w: '対辺', why: '1 組の対辺が平行で長さが等しい' }]);
    const NEG = r.shuffle([
      { t: '$AC=BD$', why: '対角線の長さが等しいだけでは，平行四辺形とは限らない（等脚台形になることがある）' },
      { t: '$AB=AD$，$CB=CD$', why: 'となり合う 2 辺が等しいだけでは，平行四辺形とは限らない（たこ形になることがある）' },
      { t: '$\\angle A=\\angle B$，$\\angle C=\\angle D$', why: 'となり合う角が等しいだけでは，平行四辺形とは限らない（等脚台形になることがある）' }]);
    const fill = () => { const c = POS.pop();
      return { q: `四角形 ABCD で，${c.t} ならば\n${c.blank('$\\anaw$')}ので，平行四辺形になる。`, a: `${c.w}`,
        e: `【考え方】式を，平行四辺形になる条件のことばになおして読む。\n${c.t} は「${c.why}」ことを表すから，平行四辺形になる。`, sp: 2, pts: 2 }; };
    /* ○ × のならびはランダム（○○，××，○×，×○ のどれもある）。f2 は ○× をえらぶだけの穴うめ（練習へのつなぎ） */
    const kinds = tryUntil(() => [r.pick([true, false]), r.pick([true, false]), r.pick([true, false])], (z) => z.includes(true) && z.includes(false));
    const mark = () => { const pos = kinds.shift(), c = pos ? POS.pop() : NEG.pop();
      return { q: `四角形 ABCD で，${c.t} は，平行四辺形になる条件の\nどれかにあてはまる。→ $\\ana$（○・×）`, a: pos ? '○' : '×',
        e: pos ? `【考え方】式を，平行四辺形になる条件のことばになおして読む。\n${c.t} は「${c.why}」ことを表すから，条件にあてはまる。答えは ○`
          : `【考え方】式を，平行四辺形になる条件のことばになおして読む。\n${c.t} は，平行四辺形になる条件にあてはまらない。${c.why}。答えは ×`, sp: 2, pts: 2 }; };
    const prac = () => { const pos = kinds.shift(), c = pos ? POS.pop() : NEG.pop();
      return { q: `四角形 ABCD で，${c.t} ならば，必ず平行四辺形になる。○か × か。`, a: pos ? '○' : '×',
        e: pos ? `【考え方】平行四辺形になる条件のどれかにあてはまるかを調べる。\n${c.t} は「${c.why}」だから，必ず平行四辺形になる。答えは ○`
          : `【考え方】平行四辺形になる条件のどれかにあてはまるかを調べる。\n${c.t} は，平行四辺形になる条件にあてはまらない。${c.why}。答えは ×`, sp: 3, pts: 2 }; };
    return { f1: fill, f2: mark, p1: prac, p2: prac, p3: prac, p4: prac };
  };
  /* ---- 9：長方形・ひし形・正方形 ---- */
  MK.special = (r) => {
    const nu = mkNu();
    const why = '【考え方】長方形は 4 つの角が $90°$ で対角線の長さが等しい。ひし形は 4 つの辺が等しく対角線が垂直に交わる。正方形はその両方。';
    const s1 = r.pick(['長方形', '正方形']), s2 = r.pick(['ひし形', '正方形']);
    const f1 = () => { const a = nu('a', () => r.int(4, 12), [7]);
      return { q: `${s1} ABCD で，$AC=${a}$ cm のとき\n$BD=\\ana$ cm`, a: seq(a), e: `${why}\n${s1}の対角線の長さは等しいから $BD=AC=${a}$ cm`, sp: 2, pts: 2 }; };
    const f2 = () => { const a = nu('b', () => r.int(4, 11), [3]);
      return { q: `${s2} ABCD で，$AB=${a}$ cm のとき\n周の長さは $${a}\\times 4=\\ana$ cm`, a: seq(4 * a), e: `${why}\n${s2}の 4 つの辺は等しいから，周の長さは $${a}\\times 4=${4 * a}$ cm`, sp: 2, pts: 2 }; };
    /* (3)：性質をたずねる 3 通り（∠AOB=90° は聞かない） */
    const p1 = () => { const t = r.pick(['perp', 'equal', 'peri']);
      if (t === 'perp') return { q: '対角線が垂直に交わるのは，長方形とひし形のどちらですか。', a: 'ひし形', e: `${why}\n垂直に交わるのは，ひし形の対角線。長方形の対角線は長さが等しい。`, sp: 7, pts: 2 };
      if (t === 'equal') return { q: '対角線の長さが等しいのは，長方形とひし形のどちらですか。', a: '長方形', e: `${why}\n長さが等しいのは，長方形の対角線。ひし形の対角線は垂直に交わる。`, sp: 7, pts: 2 };
      const b = nu('b', () => r.int(4, 11), [3]);
      return { q: `正方形 ABCD の周の長さが $${4 * b}$ cm のとき，AB の長さを求めなさい。`, a: `$AB=${b}$ cm`, e: `${why}\n正方形の 4 つの辺は等しいから，$AB=${4 * b}\\div 4=${b}$ cm`, sp: 7, pts: 2 }; };
    const p2 = () => { const a = nu('a', () => r.int(4, 12), [7]);
      return { q: `正方形 ABCD で，$AC=${a}$ cm のとき，BD の長さを求めなさい。`, a: `$BD=${a}$ cm`, e: `${why}\n正方形は長方形でもあるから，対角線の長さは等しい。$BD=AC=${a}$ cm`, sp: 7, pts: 2 }; };
    const p3 = () => { const b = nu('b', () => r.int(4, 11), [3]), v = r.pick(['BC', 'CD', 'DA']);
      return { q: `ひし形 ABCD で，$AB=${b}$ cm のとき，${v} の長さを求めなさい。`, a: `$${v}=${b}$ cm`, e: `${why}\nひし形の 4 つの辺は等しいから $${v}=AB=${b}$ cm`, sp: 7, pts: 2 }; };
    const p4 = () => { const b = nu('b', () => r.int(4, 11), [3]), v = r.pick(['BC', 'CD', 'DA']);
      return { q: `ひし形 ABCD で，$AB=${b}$ cm のとき，${v} の長さを求めなさい。`, a: `$${v}=${b}$ cm`, e: `${why}\nひし形の 4 つの辺は等しいから $${v}=AB=${b}$ cm`, sp: 7, pts: 2 }; };
    return { f1, f2, p1, p2, p3, p4 };
  };
  /* ---- 10：平行線と面積 ---- */
  const CTX10 = '$AD\\parallel BC$ の台形 ABCD で，対角線の交点を O とする。';
  MK.area = (r, full) => {
    const nu = mkNu(), pre = full ? CTX10 : '';
    const why = '【考え方】底辺が共通で，平行線の間にある（高さが等しい）三角形は，面積が等しい。';
    /* 使う組：△ABD＝△ACD（底辺 AD）と △ABO＝△DCO。例の △ABC＝△DBC は問題にしない。
       答えが別の問題の文に出ないよう，f1 は底辺だけ，f2 は共通部分だけをたずね，p1 で △DCO，p2 で面積の数をたずねる */
    const pr = r.shuffle(['ABD', 'ACD']);
    const f1 = () => ({ q: `△${pr[0]} と △${pr[1]} は，底辺 $\\anaw$ が共通で，面積が等しい。`, a: '$AD$',
      e: `${why}\n△ABD と △ACD は，どちらも AD を底辺とみることができる。$AD\\parallel BC$ だから高さも等しい。\nよって △ABD＝△ACD`, sp: 2, pts: 2 });
    const f2 = () => ({ q: `△ABC と △DBC は面積が等しい。\nどちらにもふくまれる共通の部分は，△$\\anaw$ である。`, a: '$OBC$（頂点の順がちがってもよい）',
      e: `${why}\n△ABC は △ABO と △OBC に，△DBC は △DCO と △OBC に分けられる。共通の部分は △OBC。\n△ABC＝△DBC から △OBC をのぞくと，△ABO＝△DCO`, sp: 2, pts: 2 });
    const p1 = () => ({ q: `${pre}△ABO と面積が等しい三角形を答えなさい。`, a: '△DCO',
      e: `${why}\n△ABC＝△DBC で，どちらからも共通の △OBC をのぞくと，△ABO＝△DCO`, sp: 7, pts: 2 });
    const p2 = () => { const a = nu('n', () => r.int(6, 30), []), [x, y] = r.shuffle(['ABD', 'ACD']);
      return { q: `${pre}△${x} の面積が $${a}$ cm² のとき，△${y} の面積を求めなさい。`, a: `$${a}$ cm²`,
        e: `${why}\n△${x} と △${y} は，底辺 AD が共通で，$AD\\parallel BC$ だから高さも等しい。\nよって △${y} の面積は △${x} と同じ $${a}$ cm²`, sp: 7, pts: 2 }; };
    return { f1, f2, p1, p2, p3: p2, p4: p2 };
  };

  /* ============ ステップ（大問） ============ */
  /* 1 ページに 2 ステップ（＋しあげ）がおさまるよう，1 ステップは 穴うめ 2 問 ＋ 練習 2 問 */
  const ORDERS = { kiso2_shoumei_para_angle: ['f1', 'f2', 'p2', 'p3'], kiso2_shoumei_special: ['f1', 'f2', 'p1', 'p3'] };
  /* 練習の問題は，1 ページの 85〜94% が うまるように，書く場所（sp）を広めにとる */
  const MORE = { kiso2_shoumei_iso_base: 8, kiso2_shoumei_iso_apex: 8, kiso2_shoumei_bisector: 1.5, kiso2_shoumei_equilateral: 1.5 };
  const step = (id, name, kw, h, mkf, figf, grid) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + kw,
    gen(r) {
      const m = mkf(r);
      const items = uniq((ORDERS[id] || ['f1', 'f2', 'p1', 'p2']).map((k) => m[k]));
      items.forEach((it) => { if (it.sp === 7 && MORE[id]) it.sp += MORE[id]; });
      const res = { instr: h, grid, items };
      if (figf) res.fig = figf(r);
      return res;
    } });
  const ORD = ['f1', 'f2', 'p1', 'p2', 'p3', 'p4'];

  step('kiso2_shoumei_iso_base', '二等辺三角形の底角（頂角から求める）', '二等辺三角形 底角 頂角 内角の和',
    head('二等辺三角形の頂角から，底角を求めましょう。', '二等辺三角形の底角（底辺の両はしの角）は等しい。三角形の内角の和は $180°$。',
      '$AB=AC$，$\\angle A=40°$ のとき　$\\angle B=\\angle C=(180°-40°)\\div 2=140°\\div 2=70°$'),
    (r) => MK.iso1(r), (r) => isoFig(r, false), 2, ORD);
  step('kiso2_shoumei_iso_apex', '二等辺三角形の頂角（底角から求める）', '二等辺三角形 底角 頂角 内角の和',
    head('二等辺三角形の底角から，頂角を求めましょう。', '二等辺三角形の底角（底辺の両はしの角）は等しい。頂角は，$180°$ から 2 つの底角をひいて求める。',
      '$AB=AC$，$\\angle B=70°$ のとき　$\\angle C=70°$，$\\angle A=180°-70°\\times 2=180°-140°=40°$'),
    (r) => MK.iso2(r), (r) => isoFig(r, false), 2, ORD);
  step('kiso2_shoumei_bisector', '二等辺三角形の頂角の二等分線', '二等辺三角形 頂角の二等分線 垂直 中点',
    head('右の図で，$AB=AC$，AD は $\\angle A$ の二等分線です。長さや角を求めましょう。', '二等辺三角形の頂角の二等分線は，頂角を $2$ 等分し，底辺を垂直に $2$ 等分する。',
      '$BC=10$ cm のとき $BD=DC=10\\div 2=5$ cm\n$BD=4$ cm のとき $BC=4\\times 2=8$ cm\n$\\angle A=50°$ のとき $\\angle BAD=\\angle CAD=50°\\div 2=25°$\n$\\angle ADB=\\angle ADC=90°$'),
    (r) => MK.bis(r, false), (r) => isoFig(r, true), 2, ORD);
  step('kiso2_shoumei_equilateral', '正三角形の辺と周の長さ', '正三角形 辺 角 60° 周',
    head('正三角形の辺の長さや周の長さを求めましょう。', '正三角形は，3 つの辺が等しく，3 つの角も等しい（どの角も $60°$）。',
      '$AB=5$ cm のとき 周の長さは $5\\times 3=15$ cm\n周の長さが $24$ cm のとき $AB=24\\div 3=8$ cm'),
    (r) => MK.equi(r), () => eqFig(), 2, ORD);
  step('kiso2_shoumei_right_congr', '直角三角形の合同条件', '直角三角形 合同条件 斜辺 鋭角',
    head('直角三角形の合同条件を使いましょう。', '斜辺は直角の向かい側の辺。直角三角形は，ア 斜辺と他の 1 辺，イ 斜辺と 1 つの鋭角 が，それぞれ等しければ合同。',
      '△PQR で $\\angle Q=90°$ → 斜辺は $PR$\n△PQR と △STU で $\\angle Q=\\angle T=90°$，$PR=SU$，$PQ=ST$ → ア\nだから △PQR ≡ △STU'),
    (r) => MK.rt(r), () => rtFig(), 2);
  step('kiso2_shoumei_para_side', '平行四辺形の辺と対角線', '平行四辺形 対辺 対角線 中点',
    head('右の平行四辺形 ABCD で，対角線の交点を O とします。辺や対角線の長さを求めましょう。', '平行四辺形では，向かい合う辺（対辺）は等しい。対角線はそれぞれの中点で交わる。',
      '$AB=5$ cm のとき $DC=5$ cm\n$AO=3$ cm のとき $CO=3$ cm，$AC=3\\times 2=6$ cm　　$BD=8$ cm のとき $BO=8\\div 2=4$ cm'),
    (r) => MK.parSide(r, false), (r) => paraFig(r, true), 2, ORD);
  step('kiso2_shoumei_para_angle', '平行四辺形の角', '平行四辺形 対角 同側内角 和 180°',
    head('右の平行四辺形 ABCD で，角の大きさを求めましょう。', '平行四辺形では，向かい合う角（対角）は等しい。となり合う角の和は $180°$。',
      '$\\angle B=70°$ のとき　$\\angle D=70°$，$\\angle A=180°-70°=110°$'),
    (r) => MK.parAng(r), (r) => paraFig(r, false), 2, ORD);
  step('kiso2_shoumei_para_cond', '平行四辺形になる条件', '平行四辺形 条件 対辺 対角 対角線',
    head('四角形が平行四辺形になるための条件を使いましょう。', '四角形は，下の ①〜⑤ のどれか 1 つが成り立てば，平行四辺形になる。\nあてはまらないものは，平行四辺形とは限らない。',
      '①　2 組の対辺が，それぞれ平行\n②　2 組の対辺が，それぞれ等しい\n③　2 組の対角が，それぞれ等しい\n④　対角線が，それぞれの中点で交わる\n⑤　1 組の対辺が，平行で長さが等しい\n$AB\\parallel DC$，$AD\\parallel BC$ → ○（①）　$AB=DC$，$AD\\parallel BC$ → ×'),
    (r) => MK.cond(r), null, 2);
  step('kiso2_shoumei_special', '長方形・ひし形・正方形', '長方形 ひし形 正方形 対角線 辺 角',
    head('長方形・ひし形・正方形の性質を使いましょう。', '長方形は，対角線の長さが等しい。\nひし形は，4 辺が等しく，対角線が垂直。正方形は両方。',
      '長方形 ABCD で $AC=7$ cm のとき $BD=7$ cm\nひし形 ABCD で $AB=3$ cm のとき 周の長さは $3\\times 4=12$ cm'),
    (r) => MK.special(r), () => shapesFig(), 2, ORD);  step('kiso2_shoumei_area', '平行線と面積', '平行線 面積 等積変形 台形 底辺',
    head('右の台形 ABCD（$AD\\parallel BC$）で，対角線の交点を O とします。面積が等しい三角形を見つけましょう。', '底辺が共通で，平行線の間にある（高さが等しい）三角形は，面積が等しい。',
      '△ABC と △DBC は，底辺 BC が共通。$AD\\parallel BC$ だから高さも等しい。→ △ABC＝△DBC'),
    (r) => MK.area(r, false), (r) => trapFig(r), 2, ORD);

})();
