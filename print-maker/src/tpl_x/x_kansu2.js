/* ================================================================
   中3　関数 y=ax² — 追加の問題（基本・標準・応用・入試）
   すべてオリジナル（教科書・入試によく出る「型」を参考にした自作）。
   どの問題も，点の座標（整数・かんたんな分数）を先に決めてから問題を組み立て，
   交点が両方のグラフ上にあること・面積（座標から求める公式）などを Fr で検算する。
   座標平面の図は，点や曲線の名前が線や文字に重ならない位置を調べて置く（cfig）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('kansu2_fall', [1, 2, 2]);
  setLvs('kansu2_line_intersect', [1, 2, 3]);
  setLvs('kansu2_ex_bisect', [2, 3, 4]);
  setLvs('kansu2_ex_equal', [3, 4]);
  setLvs('kansu2_ex_square', [2, 3, 3]);
  setLvs('kansu2_ex_move', [2, 1, 3]);

  const Q = '次の問いに答えなさい。';
  const KANA = ['ア', 'イ', 'ウ', 'エ', 'オ'];

  /* ---------- 式の文字列 ---------- */
  const cx2 = (a) => polyTx([[F(a), 'x^{2}']]);                 /* 2x^{2}，-\frac{1}{2}x^{2} */
  const yx2 = (a) => `y=${cx2(a)}`;
  const yLin = (m, k) => `y=${polyTx([[F(m), 'x']], F(k))}`;
  const ptx = (x, y) => `(${tx(F(x))},\\ ${tx(F(y))})`;
  const feP = (a) => { a = F(a); return `(${a.n}/${a.d})*x^2`; };   /* 図の式 */
  const feL = (m, k) => { m = F(m); k = F(k); return `(${m.n}/${m.d})*x+(${k.n}/${k.d})`; };
  const cf = (a) => { a = F(a); return a.eq(1) ? '' : a.eq(-1) ? '-' : tx(a); };   /* 係数（1 は省く） */
  const sgn = (v) => (F(v).n < 0 ? `-${tx(F(v).abs())}` : `+${tx(F(v))}`);     /* 2 項目以降の符号つきの数 */
  const fac = (r) => (F(r).n < 0 ? `(x+${tx(F(r).neg())})` : `(x-${tx(F(r))})`);
  const dec = (v) => decStr(F(v)) || tx(F(v));
  /* 2 点を通る直線（傾き・切片。Fr） */
  const line2 = (A, B) => { const m = F(B[1]).sub(A[1]).div(F(B[0]).sub(A[0])); return { m, k: F(A[1]).sub(m.mul(A[0])) }; };
  /* 多角形の面積（座標から。Fr） */
  const areaF = (P) => { let s = F(0); for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s = s.add(F(p[0]).mul(q[1]).sub(F(q[0]).mul(p[1]))); } return s.abs().div(2); };
  const onPara = (a, P, msg) => chkEq(F(a).mul(F(P[0]).mul(P[0])), P[1], msg || '放物線上');
  const onLine = (m, k, P, msg) => chkEq(F(m).mul(P[0]).add(k), P[1], msg || '直線上');

  /* ---------- 座標平面の図（点・曲線の名前の置き場所を調べる） ----------
     o: { xmin,xmax,ymin,ymax,cell,cellY, grid,ticks, sx,sy,xl,yl,tkx,tky,
          curves:[{f, e, dash, ans, dom:[x0,x1]}], segs:[{a,b,dash,ans}], polys:[{p,ans,f,dash}],
          dots:[{x,y,l,ans,nodot,pref}] }
     名前は，線・目もりの数字・ほかの名前から離れた向きを探して置く。図の上では，
     2 点の open な折れ線（長さ 0）の頂点名として書く（coord の polys の n）。
     問題の名前は問題の要素だけをよけて置く（解答の図でも位置が変わらない）。 */
  const TW = (s, fs) => [...String(s)].reduce((w, ch) => w + (ch.charCodeAt(0) > 255 ? fs : ch === ' ' ? fs * 0.3 : fs * 0.56), 0);
  const bDist = (q, C, hw, hh) => Math.hypot(Math.max(Math.abs(q[0] - C[0]) - hw, 0), Math.max(Math.abs(q[1] - C[1]) - hh, 0));
  const sSeg = (arr, a, b, st) => { const n = Math.max(1, Math.ceil(G2.dist(a, b) / (st || 2.5))); for (let i = 0; i <= n; i++) arr.push(G2.lerp(a, b, i / n)); };
  const sBox = (arr, C, hw, hh) => { const P = [[C[0] - hw, C[1] - hh], [C[0] + hw, C[1] - hh], [C[0] + hw, C[1] + hh], [C[0] - hw, C[1] + hh]]; for (let i = 0; i < 4; i++) sSeg(arr, P[i], P[(i + 1) % 4], 3); arr.push(C); };
  const angDiff = (a, b) => Math.abs(((a - b + 540) % 360) - 180);

  function cfig(o) {
    const p = { xmin: o.xmin, xmax: o.xmax, ymin: o.ymin, ymax: o.ymax, cell: o.cell, cellY: o.cellY || o.cell, grid: !!o.grid, ticks: !!o.ticks, fns: [], pts: [], polys: [], afns: [], apts: [], apolys: [] };
    ['sx', 'sy', 'xl', 'yl', 'tk', 'tkx', 'tky', 'ol'].forEach((k) => { if (o[k] !== undefined) p[k] = o[k]; });
    const g = coordGeom(p), PX = (x, y) => [g.X(x), g.Y(y)];
    const sx = p.sx || 1, sy = p.sy || 1;
    const oq = [], oa = [];
    /* 軸・軸の名前・O・目もりの数字 */
    const hasX = p.ymin <= 0 && p.ymax >= 0, hasY = p.xmin <= 0 && p.xmax >= 0;
    const axY = hasX ? g.Y(0) : g.Y(p.ymin), axX = hasY ? g.X(0) : g.X(p.xmin);
    sSeg(oq, [g.X(p.xmin) - 6, axY], [g.X(p.xmax) + 12, axY]);
    sSeg(oq, [axX, g.Y(p.ymin) + 6], [axX, g.Y(p.ymax) - 12]);
    const xl = p.xl !== undefined ? p.xl : 'x', yl = p.yl !== undefined ? p.yl : 'y';
    if (xl) { if (String(xl).length > 1) sBox(oq, [g.X(p.xmax) + 10 - TW(xl, 14) / 2, axY + 28], TW(xl, 14) / 2, 7); else sBox(oq, [g.X(p.xmax) + 18, axY + 11], 5, 7); }
    if (yl) { if (String(yl).length > 1) sBox(oq, [axX + 10 + TW(yl, 14) / 2, g.Y(p.ymax) - 14], TW(yl, 14) / 2, 7); else sBox(oq, [axX - 12, g.Y(p.ymax) - 13], 5, 7); }
    if (hasX && hasY && p.ol !== false) sBox(oq, [g.X(0) + 9, g.Y(0) + 10], 5, 6);
    if (p.ticks) {
      const tkx = p.tkx || p.tk || ((p.xmax - p.xmin) / sx > 14 ? 2 : 1), tky = p.tky || p.tk || ((p.ymax - p.ymin) / sy > 14 ? 2 : 1);
      for (let k = Math.ceil(p.xmin / sx - 1e-9); k <= Math.floor(p.xmax / sx + 1e-9); k++) if (k !== 0 && k % tkx === 0) sBox(oq, [g.X(k * sx), axY + 11], TW(String(k * sx), 11) / 2, 5);
      for (let k = Math.ceil(p.ymin / sy - 1e-9); k <= Math.floor(p.ymax / sy + 1e-9); k++) if (k !== 0 && k % tky === 0) { const w = TW(String(k * sy), 11); sBox(oq, [axX - 6 - w / 2, g.Y(k * sy)], w / 2, 5); }
    }
    const inY = (y) => y >= p.ymin - 1e-9 && y <= p.ymax + 1e-9;
    /* 曲線・直線 */
    (o.curves || []).forEach((c) => {
      const arr = c.ans ? oa : oq, x0 = c.dom ? c.dom[0] : p.xmin, x1 = c.dom ? c.dom[1] : p.xmax;
      let prev = null;
      for (let px = g.X(x0); px <= g.X(x1) + 1e-9; px += 1) {
        const x = g.ix(px), y = c.f(x);
        if (!isFinite(y) || !inY(y)) { prev = null; continue; }
        const q = [px, g.Y(y)];
        if (prev && G2.dist(prev, q) > 2.5) sSeg(arr, prev, q); else arr.push(q);
        prev = q;
      }
      if (c.dom) {
        const pl = [], n = 80;
        for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = c.f(x); if (inY(y)) pl.push([x, y]); }
        (c.ans ? p.apolys : p.polys).push(Object.assign({ p: pl, open: true }, c.dash ? { dash: true } : {}));
      } else (c.ans ? p.afns : p.fns).push(Object.assign({ l: '', e: c.e }, c.dash ? { dash: true } : {}));
    });
    (o.segs || []).forEach((s) => {
      sSeg(s.ans ? oa : oq, PX(s.a[0], s.a[1]), PX(s.b[0], s.b[1]));
      (s.ans ? p.apolys : p.polys).push(Object.assign({ p: [s.a, s.b], open: true }, s.dash ? { dash: true } : {}));
    });
    (o.polys || []).forEach((s) => {
      const P = s.p.map((q) => PX(q[0], q[1]));
      for (let i = 0; i < P.length; i++) sSeg(s.ans ? oa : oq, P[i], P[(i + 1) % P.length]);
      (s.ans ? p.apolys : p.polys).push(Object.assign({ p: s.p }, s.f ? { f: s.f } : {}, s.dash ? { dash: true } : {}));
    });
    (o.dots || []).forEach((d) => {
      if (d.nodot) return;
      const C = PX(d.x, d.y), arr = d.ans ? oa : oq;
      arr.push(C); for (let k = 0; k < 8; k++) arr.push([C[0] + 4 * Math.cos(k * Math.PI / 4), C[1] + 4 * Math.sin(k * Math.PI / 4)]);
      (d.ans ? p.apts : p.pts).push({ l: '', x: d.x, y: d.y });
    });
    /* 名前の置き場所 */
    const place = (d, arr) => {
      const P = PX(d.x, d.y), hw = TW(d.l, 14) / 2 + 1.5, hh = 7.5;
      let best = null;
      [12, 15, 19, 24, 30].forEach((r) => {
        for (let deg = 0; deg < 360; deg += 15) {
          const t = (deg * Math.PI) / 180, C = [P[0] + r * Math.cos(t), P[1] - r * Math.sin(t)];
          if (C[0] - hw < 2 || C[0] + hw > g.VW - 2 || C[1] - hh < 2 || C[1] + hh > g.VH - 2) continue;
          let clr = 99;
          for (let i = 0; i < arr.length; i++) { const v = bDist(arr[i], C, hw, hh); if (v < clr) { clr = v; if (clr < 0.3) break; } }
          const sc = Math.min(clr, 6) - 0.1 * (r - 12) - (d.pref !== undefined ? 0.006 * angDiff(deg, d.pref) : 0);
          if (!best || sc > best.sc) best = { sc, C };
        }
      });
      if (!best) best = { C: [P[0] + 12, P[1] - 12] };
      const C = best.C, L = G2.dist(C, P), u = [(C[0] - P[0]) / L, (C[1] - P[1]) / L];
      const V = [C[0] - 11 * u[0], C[1] - 11 * u[1]], V2 = [V[0] - 0.02 * u[0], V[1] - 0.02 * u[1]];
      sBox(arr, C, hw - 1.5, hh - 0.5);
      (d.ans ? p.apolys : p.polys).push({ p: [[g.ix(V[0]), g.iy(V[1])], [g.ix(V2[0]), g.iy(V2[1])]], open: true, n: [d.l, ''] });
    };
    const lab = (o.dots || []).filter((d) => d.l);
    lab.filter((d) => !d.ans).forEach((d) => place(d, oq));
    const all = oq.concat(oa);
    lab.filter((d) => d.ans).forEach((d) => place(d, all));
    const fig = { t: 'coord', p };
    if (o.sc) fig.sc = o.sc;
    if (o.al) fig.al = o.al;
    return fig;
  }
  /* 図の 1 目もりの大きさ（横 nx・縦 ny 目もりが，だいたい w×h px に入るように） */
  const cellFor = (nx, ny, w, h) => { const c = Math.max(9, Math.min(22, Math.floor((w || 250) / nx))), cy = Math.max(7, Math.min(c, Math.floor((h || 230) / ny))); return [c, cy]; };
  const paraF = (a) => { const v = F(a).v; return (x) => v * x * x; };
  const linF = (m, k) => { const mv = F(m).v, kv = F(k).v; return (x) => mv * x + kv; };

  /* ================================================================
     基本（level 1）
     ================================================================ */

  /* ---- y が x の 2 乗に比例するものを選ぶ ---- */
  const YES = [
    () => ({ t: '1 辺が $x$ cm の正方形の面積を $y$ cm² とする。', e: 'y=x^{2}' }),
    () => ({ t: '半径が $x$ cm の円の面積を $y$ cm² とする。', e: 'y=\\pi x^{2}' }),
    (r) => { const h = r.int(3, 9); return { t: `底面が 1 辺 $x$ cm の正方形で，高さが ${h} cm の四角柱の体積を $y$ cm³ とする。`, e: `y=${h}x^{2}` }; },
    () => ({ t: '底辺が $x$ cm，高さも $x$ cm の三角形の面積を $y$ cm² とする。', e: 'y=\\frac{1}{2}x^{2}' }),
    (r) => { const k = r.int(2, 5); return { t: `縦の長さが横の長さの ${k} 倍である長方形で，横の長さを $x$ cm，面積を $y$ cm² とする。`, e: `y=${k}x^{2}` }; },
  ];
  const NO = [
    () => ({ t: '1 辺が $x$ cm の正方形の周の長さを $y$ cm とする。', e: 'y=4x' }),
    (r) => { const S = r.pick([12, 18, 20, 24, 30, 36]); return { t: `面積が ${S} cm² の長方形で，縦の長さを $x$ cm，横の長さを $y$ cm とする。`, e: `y=\\frac{${S}}{x}` }; },
    () => ({ t: '半径が $x$ cm の円の周の長さを $y$ cm とする。', e: 'y=2\\pi x' }),
    () => ({ t: '1 辺が $x$ cm の立方体の体積を $y$ cm³ とする。', e: 'y=x^{3}' }),
    (r) => { const b = r.int(2, 6); return { t: `縦の長さが $x$ cm で，横の長さが縦の長さより ${b} cm 長い長方形の面積を $y$ cm² とする。`, e: `y=x(x+${b})` }; },
    (r) => { const L = r.int(5, 20); return { t: `長さ ${L} m のひもから $x$ m 切り取ったときの，残りの長さを $y$ m とする。`, e: `y=${L}-x` }; },
  ];
  T({ id: 'kansu2_x_select', unit: 'kansu2', level: 1, sub: 'shiki', name: 'y が x の 2 乗に比例するものを選ぶ',
    kw: '関数 y=ax^2 2乗に比例 選ぶ 面積 体積 式に表す 比例 反比例', instr: Q, grid: 1, sp: 8, pts: 4,
    gen(r) {
      const nY = r.pick([1, 2, 2, 3]);
      const ys = r.sample(YES, nY).map((f) => Object.assign(f(r), { ok: true })), ns = r.sample(NO, 4 - nY).map((f) => Object.assign(f(r), { ok: false }));
      const all = r.shuffle(ys.concat(ns));
      const ans = all.map((s, i) => (s.ok ? KANA[i] : null)).filter(Boolean);
      chkEq(ans.length, nY, 'select');
      return { q: '次のア〜エのうち，$y$ が $x$ の 2 乗に比例するものをすべて選び，記号で答えなさい。\n' + all.map((s, i) => `${KANA[i]}　${s.t}`).join('\n'),
        a: `${ans.join('，')}（${all.map((s, i) => `${KANA[i]} $${s.e}$`).join('，')}）` };
    } });

  /* ---- グラフの性質（開く向き・開き方・x 軸について対称・増減） ---- */
  const MAGS = [F(1, 4), F(1, 3), F(1, 2), F(1), F(2), F(3)];
  const PROPS = {
    down: { q: 'グラフが下に開いているものをすべて選び', s: '下に開いているもの', f: (as) => as.map((a, i) => (a.n < 0 ? i : -1)).filter((i) => i >= 0) },
    inc: { q: '$x>0$ の範囲で，$x$ の値が増加すると $y$ の値も増加するものをすべて選び', s: '$x>0$ で増加するもの', f: (as) => as.map((a, i) => (a.n > 0 ? i : -1)).filter((i) => i >= 0) },
    incneg: { q: '$x<0$ の範囲で，$x$ の値が増加すると $y$ の値も増加するものをすべて選び', s: '$x<0$ で増加するもの', f: (as) => as.map((a, i) => (a.n < 0 ? i : -1)).filter((i) => i >= 0) },
    sym: { q: 'グラフが $x$ 軸について対称になる 2 つを選び', s: '$x$ 軸について対称な 2 つ', f: (as) => { for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (as[i].add(as[j]).n === 0) return [i, j]; return []; } },
    narrow: { q: 'グラフの開き方がもっとも小さいものを 1 つ選び', s: '開き方がもっとも小さいもの', f: (as) => { const m = Math.max(...as.map((a) => a.abs().v)), ix = as.map((a, i) => (a.abs().v === m ? i : -1)).filter((i) => i >= 0); return ix.length === 1 ? ix : null; } },
    wide: { q: 'グラフの開き方がもっとも大きいものを 1 つ選び', s: '開き方がもっとも大きいもの', f: (as) => { const m = Math.min(...as.map((a) => a.abs().v)), ix = as.map((a, i) => (a.abs().v === m ? i : -1)).filter((i) => i >= 0); return ix.length === 1 ? ix : null; } },
  };
  T({ id: 'kansu2_x_props', unit: 'kansu2', level: 1, sub: 'shiki', name: 'y=ax² のグラフの性質（開く向き・開き方・対称）を選ぶ',
    kw: '関数 y=ax^2 グラフ 性質 上に開く 下に開く 開き方 x軸について対称 増加 減少 比例定数', instr: Q, grid: 1, sp: 6, pts: 4,
    gen(r) {
      const o = tryUntil(() => {
        const ms = r.sample(MAGS, 3), as = r.shuffle([ms[0], ms[0].neg(), r.chance(0.5) ? ms[1] : ms[1].neg(), r.chance(0.5) ? ms[2] : ms[2].neg()]);
        const keys = r.sample(Object.keys(PROPS), 2);
        return { as, keys, res: keys.map((k) => PROPS[k].f(as)) };
      }, (z) => z.res.every((x) => x && x.length) && !(z.keys.includes('down') && z.keys.includes('inc')) && !(z.keys.includes('down') && z.keys.includes('incneg')) && !(z.keys.includes('inc') && z.keys.includes('incneg')) && !(z.keys.includes('narrow') && z.keys.includes('wide')));
      const { as, keys, res } = o;
      const [A, B] = keys.map((k) => PROPS[k]), L = (ix) => ix.map((i) => KANA[i]).join('，');
      return { q: `次のア〜エの関数のうち，${A.q}，記号で答えなさい。また，${B.q}，記号で答えなさい。\n` + as.map((a, i) => `${KANA[i]}　$${yx2(a)}$`).join('　　'),
        a: `${A.s}：${L(res[0])}　${B.s}：${L(res[1])}` };
    } });

  /* ---- y の値から x の値を求める（2 つある） ---- */
  T({ id: 'kansu2_x_find_x', unit: 'kansu2', level: 1, sub: 'shiki', name: 'y の値から x の値を求める（正と負の 2 つ）',
    kw: '関数 y=ax^2 x の値 2つ プラスマイナス 平方根 対応', instr: Q, grid: 1, sp: 10, pts: 4, rep: 2,
    gen(r) {
      if (r.chance(0.3)) {
        const a = r.pick([F(1), F(2), F(3), F(-2), F(-3), F(1, 2), F(-1, 2)]), s = r.pick([2, 3, 5, 6, 7, 8, 12]), k = a.mul(s);
        if (!k.isInt) return this.gen(r);
        chkEq(a.mul(s), k, 'find_x sqrt');
        return { q: `関数 $${yx2(a)}$ で，$y=${tx(k)}$ となる $x$ の値を求めなさい。`, a: `$${tx(k)}=${cx2(a)}$ より $x^{2}=${s}$，$x=\\pm ${sqTx(s)}$` };
      }
      const z = tryUntil(() => ({ a: r.pick([F(1), F(2), F(3), F(-1), F(-2), F(1, 2), F(-1, 2), F(1, 3), F(1, 4), F(-1, 3)]), x: r.int(2, 6) }), (v) => v.a.mul(v.x * v.x).isInt && Math.abs(v.a.mul(v.x * v.x).v) <= 75);
      const k = z.a.mul(z.x * z.x);
      chkEq(z.a.mul(z.x * z.x), k, 'find_x');
      return { q: `関数 $${yx2(z.a)}$ で，$y=${tx(k)}$ となる $x$ の値を求めなさい。`, a: `$${tx(k)}=${cx2(z.a)}$ より $x^{2}=${z.x * z.x}$，$x=\\pm ${z.x}$` };
    } });

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 変化の割合から a を求める ---- */
  T({ id: 'kansu2_x_rate_a', unit: 'kansu2', level: 2, sub: 'henka', name: '変化の割合から比例定数 a を求める',
    kw: '関数 y=ax^2 変化の割合 比例定数 a 求める 一次関数 等しい', instr: Q, grid: 1, sp: 16, pts: 4,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(2), F(3), F(-1), F(-2), F(1, 2), F(-1, 2), F(1, 3), F(1, 4), F(-1, 4)]), p = r.int(-4, 3), q = p + r.int(1, 4);
        return { a, p, q, R: a.mul(p + q) };
      }, (v) => v.p + v.q !== 0 && v.p !== 0 && v.R.d <= 2 && Math.abs(v.R.v) <= 12 && !v.R.eq(0));
      const { a, p, q, R } = z;
      chkEq(a.mul(q * q).sub(a.mul(p * p)).div(q - p), R, 'rate_a');
      const lin = r.chance(0.4) ? r.nz(-5, 5) : null;
      const cond = lin === null ? `変化の割合は $${tx(R)}$ です` : `変化の割合は，一次関数 $${yLin(R, lin)}$ の変化の割合と等しくなります`;
      const pre = lin === null ? '' : `一次関数の変化の割合は一定で $${tx(R)}$。`;
      return { q: `関数 $y=ax^{2}$ で，$x$ の値が ${p} から ${q} まで増加するとき，${cond}。$a$ の値を求めなさい。`,
        a: `${pre}$x=${p}$ のとき $y=${polyTx([[p * p, 'a']])}$，$x=${q}$ のとき $y=${polyTx([[q * q, 'a']])}$ だから，変化の割合は $\\frac{${polyTx([[q * q, 'a']])}-${p * p === 0 ? '0' : polyTx([[p * p, 'a']])}}{${q}-${txp(F(p))}}=${polyTx([[p + q, 'a']])}$。$${polyTx([[p + q, 'a']])}=${tx(R)}$ より $a=${tx(a)}$` };
    } });

  /* ---- 放物線上の 2 点を通る直線の式 ---- */
  T({ id: 'kansu2_x_line2', unit: 'kansu2', level: 2, sub: 'riyo', name: '放物線上の 2 点を通る直線の式',
    kw: '関数 y=ax^2 放物線 直線 2点を通る 式 傾き 切片 座標', instr: Q, grid: 1, sp: 16, pts: 5,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(2), F(1, 4), F(-1, 2), F(-1)]), p = r.int(-4, 3), q = r.int(p + 1, 4);
        return { a, p, q, yp: a.mul(p * p), yq: a.mul(q * q) };
      }, (v) => v.p !== 0 && v.q !== 0 && v.p + v.q !== 0 && v.yp.isInt && v.yq.isInt && Math.abs(v.yp.v) <= 16 && Math.abs(v.yq.v) <= 16 && Math.abs(v.yp.v - v.yq.v) >= 2);
      const { a, p, q, yp, yq } = z, A = [p, yp], B = [q, yq], L = line2(A, B);
      chkEq(L.m, a.mul(p + q), 'line2 m'); chkEq(L.k, a.mul(-p * q), 'line2 k');
      onPara(a, A); onPara(a, B); onLine(L.m, L.k, A); onLine(L.m, L.k, B);
      const ys = [0, yp.v, yq.v], y0 = Math.min(...ys) - 1.5, y1 = Math.max(...ys) + 1.5, x0 = Math.min(p, 0) - 1.5, x1 = Math.max(q, 0) + 1.5;
      const [c, cy] = cellFor(x1 - x0, y1 - y0, 220, 210);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: y0, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(L.m, L.k), e: feL(L.m, L.k) }],
        dots: [{ x: p, y: yp.v, l: 'A' }, { x: q, y: yq.v, l: 'B' }] });
      return { q: `右の図のように，関数 $${yx2(a)}$ のグラフ上に 2 点 A，B があり，A の $x$ 座標は ${p}，B の $x$ 座標は ${q} です。2 点 A，B を通る直線の式を求めなさい。`,
        a: `A$${ptx(p, yp)}$，B$${ptx(q, yq)}$。傾きは $\\frac{${tx(yq)}-${txp(yp)}}{${q}-${txp(F(p))}}=${tx(L.m)}$。$y=${polyTx([[L.m, 'x']])}+b$ に A の座標を代入して $b=${tx(L.k)}$。答え $${yLin(L.m, L.k)}$`, fig };
    } });

  /* ---- 階段状のグラフ（料金） ---- */
  const STAIR = [
    { U: 30, c0s: [100, 200, 300], d: 100, yc: 100, xu: '分', what: 'ある駐車場の駐車時間', x: '駐車時間', xn: '分' },
    { U: 20, c0s: [100, 200], d: 100, yc: 100, xu: '分', what: 'ある駐車場の駐車時間', x: '駐車時間', xn: '分' },
    { U: 2, c0s: [600, 800], d: 200, yc: 200, xu: 'kg', what: 'ある宅配便で荷物を送るときの，荷物の重さ', x: '荷物の重さ', xn: 'kg' },
  ];
  T({ id: 'kansu2_x_stair', unit: 'kansu2', level: 2, sub: 'riyo', name: '階段状のグラフ（料金）を読む',
    kw: '関数 いろいろな関数 階段 料金 駐車場 宅配便 グラフ ふくむ ふくまない', instr: Q, grid: 1, sp: 10, pts: 5,
    gen(r) {
      const S = r.pick(STAIR), c0 = r.pick(S.c0s), d = S.d, U = S.U, n = 4;
      const fee = (x) => c0 + d * (Math.ceil(x / U - 1e-9) - 1);
      const t1 = r.chance(0.5) ? U * r.int(1, 3) : r.pick(S.U === 2 ? [1, 3, 5, 7] : [U * 1.5, U * 2.5, U * 3.5, U * 0.5 + 5, U * 2 + 5].map(Math.round)), y1 = fee(t1);
      const j = r.int(1, 3), Y = c0 + j * d;
      chkEq(fee(j * U), Y - d, 'stair 境目'); chkEq(fee(j * U + 0.5), Y, 'stair 境目の次'); chkEq(fee((j + 1) * U), Y, 'stair');
      /* 図 */
      const X0 = 1.7, Y0 = 1.1, hx = 2, sy = 1 / S.yc, top = Y0 + (c0 + (n - 1) * d) * sy, W = X0 + n * hx + 1.5, H = top + 1.7, objs = [];
      objs.push(DK.seg([X0 - 0.4, Y0], [X0 + n * hx + 1.0, Y0], { arrow: 'end', w: 1.3 }), DK.seg([X0, Y0 - 0.4], [X0, top + 1.1], { arrow: 'end', w: 1.3 }));
      objs.push(DK.txt([X0 + n * hx + 0.6, Y0 - 0.8], `x（${S.xu}）`, { sz: 13 }), DK.txt([X0 + 1.0, top + 1.25], 'y（円）', { sz: 13 }), DK.txt([X0 - 0.35, Y0 - 0.45], 'O', { sz: 13 }));
      for (let k = 1; k <= n; k++) {
        const xk = X0 + k * hx, lv = Y0 + (c0 + (Math.min(k, n - 1)) * d) * sy;
        objs.push(DK.seg([xk, Y0], [xk, k < n ? lv : Y0 + (c0 + (n - 1) * d) * sy], { dash: true, w: 0.7 }), DK.txt([xk, Y0 - 0.5], String(k * U), { sz: 12 }));
      }
      for (let k = 0; k < n; k++) {
        const yk = Y0 + (c0 + k * d) * sy, xa = X0 + k * hx, xb = xa + hx;
        objs.push(DK.seg([X0, yk], [xa, yk], { dash: true, w: 0.7 }), DK.txt([X0 - 0.8, yk], String(c0 + k * d), { sz: 12 }));
        objs.push(DK.seg([xa, yk], [xb, yk], { w: 2.2 }), DK.circ([xa, yk], 0.15, { fill: 'white', w: 1.4 }), DK.circ([xb, yk], 0.15, { fill: 'dark', w: 1.4 }));
      }
      const fig = DK.fig(W, H, 20, objs);
      return { q: `右のグラフは，${S.what} $x$ ${S.xn}と料金 $y$ 円の関係を表したものです。グラフで，● はその点をふくみ，○ はふくまないことを表します。${S.x}が ${t1} ${S.xn}のときの料金を求めなさい。また，料金が ${Y} 円になるのは，${S.x}が何${S.xn}をこえて何${S.xn}以下のときですか。`,
        a: `${t1} ${S.xn}のとき ${y1} 円。${Y} 円になるのは ${j * U} ${S.xn}をこえて ${(j + 1) * U} ${S.xn}以下のとき`, fig };
    } });
