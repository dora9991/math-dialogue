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
  const dv = (a) => (F(a).eq(1) ? ' より ' : `，両辺を $${tx(a)}$ でわって `);   /* 「両辺を a でわって」（a=1 は「より」） */
  /* 「k=ax² より x²=…」（a=1 は変形がないので「x²=…」だけ） */
  const solX2 = (k, a, rhs) => (F(a).eq(1) ? `$x^{2}=${rhs}$` : `$${k}=${cx2(a)}$${dv(a)}$x^{2}=${rhs}$`);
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
      let best = d.off ? { C: [P[0] + d.off[0], P[1] + d.off[1]] } : null;
      if (!d.off) [12, 15, 19, 24, 30].forEach((r) => {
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
        a: `${ans.join('，')}`,
        e: '【考え方】それぞれ $y$ を $x$ の式で表し，$y=ax^{2}$ の形になるものを選ぶ。\n' + all.map((s, i) => `${KANA[i]}　$${s.e}$　` + (s.ok ? '$ax^{2}$ の形だから ○' : '× ' + (s.e.includes('frac') ? '（$x$ に反比例）' : s.e.includes('x^{3}') ? '（$x$ の 3 乗に比例）' : s.e.includes('x(x+') ? '（展開すると $x^{2}+bx$ で，$ax^{2}$ の形ではない）' : '（$x$ の 1 次式）'))).join('\n') };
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
        a: `${A.s}：${L(res[0])}　${B.s}：${L(res[1])}`,
        e: '【考え方】$y=ax^{2}$ のグラフは，$a>0$ なら上に開き，$a<0$ なら下に開く。$a$ の絶対値が大きいほど開き方は小さい。\n'
          + `比例定数 $a$ は，` + as.map((a, i) => `${KANA[i]} $${tx(a)}$`).join('，') + '\n'
          + keys.map((k, i) => ({
            down: `下に開くのは $a<0$ のもの：${L(res[i])}`,
            inc: `$x>0$ で $x$ が増加すると $y$ も増加するのは，上に開く（$a>0$）もの：${L(res[i])}`,
            incneg: `$x<0$ で $x$ が増加すると $y$ も増加するのは，下に開く（$a<0$）もの：${L(res[i])}`,
            sym: `$x$ 軸について対称なのは，$a$ の符号だけがちがう（$a$ と $-a$）2 つ：${L(res[i])}`,
            narrow: `開き方がもっとも小さいのは，$a$ の絶対値がもっとも大きい ${L(res[i])}`,
            wide: `開き方がもっとも大きいのは，$a$ の絶対値がもっとも小さい ${L(res[i])}`,
          }[k])).join('\n') + (keys.some((k) => k === 'narrow' || k === 'wide') ? '\n【注意】開き方は $a$ の絶対値で比べる。符号ではなく，分数は大きさをよく比べる。' : '') };
    } });

  /* ---- y の値から x の値を求める（2 つある） ---- */
  T({ id: 'kansu2_x_find_x', unit: 'kansu2', level: 1, sub: 'shiki', name: 'y の値から x の値を求める（正と負の 2 つ）',
    kw: '関数 y=ax^2 x の値 2つ プラスマイナス 平方根 対応', instr: Q, grid: 1, sp: 10, pts: 4, rep: 2,
    gen(r) {
      if (r.chance(0.3)) {
        const a = r.pick([F(1), F(2), F(3), F(-2), F(-3), F(1, 2), F(-1, 2)]), s = r.pick([2, 3, 5, 6, 7, 8, 12]), k = a.mul(s);
        if (!k.isInt) return this.gen(r);
        chkEq(a.mul(s), k, 'find_x sqrt');
        return { q: `関数 $${yx2(a)}$ で，$y=${tx(k)}$ となる $x$ の値を求めなさい。`, a: `$x=\\pm ${sqTx(s)}$`,
          e: `【考え方】$y$ の値を式に代入して $x^{2}$ の値を求め，平方根を考える。$x$ は正と負の 2 つある。\n${solX2(tx(k), a, s)}\nよって $x=\\pm ${sqTx(s) === `\\sqrt{${s}}` ? sqTx(s) : `\\sqrt{${s}}=\\pm ${sqTx(s)}`}$\n【注意】$x$ は正の数だけでなく，負の数もある。` };
      }
      const z = tryUntil(() => ({ a: r.pick([F(1), F(2), F(3), F(-1), F(-2), F(1, 2), F(-1, 2), F(1, 3), F(1, 4), F(-1, 3)]), x: r.int(2, 6) }), (v) => v.a.mul(v.x * v.x).isInt && Math.abs(v.a.mul(v.x * v.x).v) <= 75);
      const k = z.a.mul(z.x * z.x);
      chkEq(z.a.mul(z.x * z.x), k, 'find_x');
      return { q: `関数 $${yx2(z.a)}$ で，$y=${tx(k)}$ となる $x$ の値を求めなさい。`, a: `$x=\\pm ${z.x}$`,
        e: `【考え方】$y$ の値を式に代入して $x^{2}$ の値を求め，平方根を考える。$x$ は正と負の 2 つある。\n${solX2(tx(k), z.a, z.x * z.x)}\nよって $x=\\pm ${z.x}$\n【注意】$x$ は正の数だけでなく，負の数もある。` };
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
      return { q: `関数 $y=ax^{2}$ で，$x$ の値が $${p}$ から $${q}$ まで増加するとき，${cond}。$a$ の値を求めなさい。`,
        a: `$a=${tx(a)}$`,
        e: `【考え方】変化の割合 $=\\frac{y\\text{ の増加量}}{x\\text{ の増加量}}$ を $a$ で表し，$${tx(R)}$ に等しいとおく。\n` + (lin === null ? '' : `一次関数の変化の割合は一定で，傾きの $${tx(R)}$ に等しい。\n`)
          + `$x=${p}$ のとき $y=${polyTx([[p * p, 'a']])}$，$x=${q}$ のとき $y=${polyTx([[q * q, 'a']])}$ だから，変化の割合は $\\frac{${polyTx([[q * q, 'a']])}-${polyTx([[p * p, 'a']])}}{${q}-${txp(F(p))}}=${polyTx([[p + q, 'a']])}$\n`
          + `${p + q === 1 ? `$a=${tx(a)}$` : `$${polyTx([[p + q, 'a']])}=${tx(R)}$ より $a=${tx(a)}$`}` };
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
      return { q: `右の図のように，関数 $${yx2(a)}$ のグラフ上に 2 点 A，B があり，A の $x$ 座標は $${p}$，B の $x$ 座標は $${q}$ です。2 点 A，B を通る直線の式を求めなさい。`,
        a: `$${yLin(L.m, L.k)}$`,
        e: `【考え方】放物線の式から A，B の座標を求め，傾き，切片の順に直線の式を求める。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(yp)}$，B：$y=${tx(a)}\\times ${txp(F(q))}^{2}=${tx(yq)}$ より A$${ptx(p, yp)}$，B$${ptx(q, yq)}$\n傾きは $\\frac{${tx(yq)}-${txp(yp)}}{${q}-${txp(F(p))}}=${tx(L.m)}$\n$y=${polyTx([[L.m, 'x']])}+b$ に A の座標を代入して $${tx(yp)}=${tx(L.m)}\\times ${txp(F(p))}+b$ より $b=${tx(L.k)}$\nよって $y=${polyTx([[L.m, 'x']], L.k)}$`, fig };
    } });

  /* ---- 階段状のグラフ（料金） ---- */
  const STAIR = [
    { U: 30, c0s: [100, 200, 300], d: 100, yc: 100, xu: '分', what: 'ある駐車場の駐車時間', x: '駐車時間', xn: '分' },
    { U: 20, c0s: [100, 200], d: 100, yc: 100, xu: '分', what: 'ある駐車場の駐車時間', x: '駐車時間', xn: '分' },
    { U: 2, c0s: [600, 800], d: 200, yc: 200, xu: 'kg', what: 'ある宅配便で荷物を送るときの，荷物の重さ', x: '荷物の重さ', xn: 'kg ' },
  ];
  T({ id: 'kansu2_x_stair', unit: 'kansu2', level: 2, sub: 'riyo', name: '階段状のグラフ（料金）を読む',
    kw: '関数 いろいろな関数 階段 料金 駐車場 宅配便 グラフ ふくむ ふくまない', instr: Q, grid: 1, sp: 10, pts: 5,
    gen(r) {
      const S = r.pick(STAIR), c0 = r.pick(S.c0s), d = S.d, U = S.U, n = 4;
      const fee = (x) => c0 + d * (Math.ceil(x / U - 1e-9) - 1);
      const t1 = r.chance(0.5) ? U * r.int(1, 3) : r.pick(S.U === 2 ? [1, 3, 5, 7] : [U * 1.5, U * 2.5, U * 3.5, U * 0.5 + 5, U * 2 + 5].map(Math.round)), y1 = fee(t1);
      const j = r.int(1, 3), Y = c0 + j * d;
      if (Y === y1) return this.gen(r);
      chkEq(fee(j * U), Y - d, 'stair 境目'); chkEq(fee(j * U + 0.5), Y, 'stair 境目の次'); chkEq(fee((j + 1) * U), Y, 'stair');
      /* 図 */
      const X0 = 1.7, Y0 = 1.1, hx = 2, sy = 1 / S.yc, top = Y0 + (c0 + (n - 1) * d) * sy, W = X0 + n * hx + 3.6, H = top + 1.8, objs = [];
      objs.push(DK.seg([X0 - 0.4, Y0], [X0 + n * hx + 1.0, Y0], { arrow: 'end', w: 1.3 }), DK.seg([X0, Y0 - 0.4], [X0, top + 1.1], { arrow: 'end', w: 1.3 }));
      objs.push(DK.txt([X0 + n * hx + 2.4, Y0], `x（${S.xu}）`, { sz: 13 }), DK.txt([X0 + 1.6, top + 1.1], 'y（円）', { sz: 13 }), DK.txt([X0 - 0.35, Y0 - 0.45], 'O', { sz: 13 }));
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
      return { q: `右のグラフは，${S.what} $x$ ${S.xn}と料金 $y$ 円の関係を表したものです。グラフで，● はその点をふくみ，○ はふくまないことを表します。${S.x}が ${t1} ${S.xn}のときの料金を求めなさい。また，料金が ${Y} 円になるのは，${S.x}が何${S.xn === 'kg ' ? ' kg ' : '分'}をこえて何${S.xn === 'kg ' ? ' kg ' : '分'}以下のときですか。`,
        a: `${t1} ${S.xn}のとき ${y1} 円。${Y} 円になるのは ${j * U} ${S.xn}をこえて ${(j + 1) * U} ${S.xn}以下のとき`,
        e: `【考え方】グラフの ● はその点をふくみ，○ はふくまない。横軸の値の真上にある線の高さが料金。\n${t1} ${S.xn}は ${(Math.ceil(t1 / U - 1e-9) - 1) * U} ${S.xn}をこえて ${Math.ceil(t1 / U - 1e-9) * U} ${S.xn}以下の区間にあり，` + (t1 % U === 0 ? `右はしの ● の点だから，料金は ${y1} 円\n` : `その区間の料金は ${y1} 円\n`)
          + `料金が ${Y} 円になる区間は，高さ ${Y} 円の線で，左はしが ○，右はしが ● の線分。\nその線分の左はしは ${j * U} ${S.xn.trim()}，右はしは ${(j + 1) * U} ${S.xn}だから，${j * U} ${S.xn}をこえて ${(j + 1) * U} ${S.xn}以下\n【注意】○ の ${j * U} ${S.xn}はふくまず，● の ${(j + 1) * U} ${S.xn}はふくむ。`, fig };
    } });

  /* ================================================================
     応用（level 3）：小問
     ================================================================ */

  /* ---- ふりこの長さと 1 往復の時間 ---- */
  /* 長さの単位（m なら a=1/4，cm なら a=25）・最初のデータ・たずね方を変える */
  T({ id: 'kansu2_x_pendulum', unit: 'kansu2', level: 2, sub: 'riyo', name: 'y=ax² の利用（ふりこの長さと 1 往復の時間）',
    kw: '関数 y=ax^2 利用 ふりこ 振り子 周期 1往復 長さ 何倍', instr: Q, grid: 1, sp: 24, pts: 5,
    gen(r) {
      const U = r.pick([{ u: 'm', a: F(1, 4) }, { u: 'cm', a: F(25) }]), a = U.a, T0 = r.int(1, 4), L0 = a.mul(T0 * T0);
      const k = r.pick([1, 2, 3, 4, 5, 6, 8].filter((v) => v !== T0)), M = a.mul(k * k);
      chkEq(L0.div(T0 * T0), a, 'pendulum a'); chkEq(M.div(a), k * k, 'pendulum x');
      const mode = r.pick(['t2l', 'l2t', 'half']), m = r.pick([2, 3]);
      let ask, ans;
      if (mode === 't2l') { chkEq(a.mul(m * m * k * k).div(M), m * m, 'pendulum 倍'); ask = `1 往復するのにかかる時間を ${m} 倍にするには，ふりこの長さを何倍にすればよいですか。`; ans = `$x$ を ${m} 倍にすると $y$ は $${m}^{2}=${m * m}$（倍）になるから，長さを ${m * m} 倍にする`; }
      else if (mode === 'l2t') { ask = `ふりこの長さを ${m * m} 倍にすると，1 往復するのにかかる時間は何倍になりますか。`; ans = `$y$ が $${m * m}=${m}^{2}$（倍）になるのは，$x$ が ${m} 倍になるときだから，${m} 倍`; }
      else { ask = 'ふりこの長さを $\\frac{1}{4}$ にすると，1 往復するのにかかる時間は何倍になりますか。'; ans = '$y$ が $\\frac{1}{4}=(\\frac{1}{2})^{2}$（倍）になるのは，$x$ が $\\frac{1}{2}$ 倍になるときだから，$\\frac{1}{2}$ 倍'; }
      return { q: `ふりこが 1 往復するのにかかる時間を $x$ 秒，ふりこの長さを $y$ ${U.u} とすると，$y$ は $x$ の 2 乗に比例します。1 往復するのに ${T0} 秒かかるふりこの長さは ${dec(L0)} ${U.u} です。長さが ${dec(M)} ${U.u} のふりこは，1 往復するのに何秒かかりますか。また，${ask}`,
        a: `${k} 秒，${mode === 't2l' ? m * m + ' 倍' : mode === 'l2t' ? m + ' 倍' : '$\\frac{1}{2}$ 倍'}`,
        e: `【考え方】$y=ax^{2}$（$x$ は 1 往復の時間，$y$ は長さ）に 1 組の値を代入して $a$ を求め，式をつくる。\n$${dec(L0)}=a\\times ${T0}^{2}$ より $a=${tx(a)}$ だから，$y=${cx2(a)}$\n$y=${dec(M)}$ を代入して ${solX2(dec(M), a, k * k)}，$x>0$ だから $x=${k}$（${k} 秒）\n${ans}` };
    } });

  /* ---- 2 つの放物線と y 軸に平行な直線（線分 PQ の長さ） ---- */
  T({ id: 'kansu2_x_vline', unit: 'kansu2', level: 3, sub: 'riyo', name: '2 つの放物線と y 軸に平行な線分の長さ',
    kw: '関数 y=ax^2 2つの放物線 y軸に平行 線分の長さ 座標 t 方程式', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(2), F(1, 4), F(1, 3)]), b = r.pick([F(-1), F(-1, 2), F(-1, 4), F(-1, 3), F(-2)]), d = a.sub(b);
        const mode = r.chance(0.5) ? 'len' : 'sym';
        const t = mode === 'len' ? F(r.int(1, 4)) : F(2).div(d);
        return { a, b, d, mode, t, L: d.mul(t.mul(t)) };
      }, (v) => (v.mode === 'len' ? v.L.isInt && v.L.v >= 2 && v.L.v <= 30 : v.t.v >= 1 && v.t.v <= 4 && v.t.d <= 3) && v.a.mul(v.t.mul(v.t)).v <= 9 && v.b.mul(v.t.mul(v.t)).v >= -9);
      const { a, b, d, mode, t, L } = z;
      chkEq(a.mul(t.mul(t)).sub(b.mul(t.mul(t))), L, 'vline PQ');
      if (mode === 'sym') chkEq(L, t.mul(2), 'vline PQ=PR');
      /* 図の P は，答えとちがう位置にかく */
      const tf = [1.5, 2.5, 2, 3, 1].find((v) => Math.abs(v - t.v) > 0.4 && a.v * v * v <= 8 && -b.v * v * v <= 8);
      const ya = a.v * tf * tf, yb = b.v * tf * tf, xm = Math.max(tf + 1.5, 3.5), y1 = Math.max(ya + 2, 4), y0 = Math.min(yb - 2, -4);
      const [c, cy] = cellFor(2 * xm, y1 - y0, 200, 200);
      const xa = -Math.min(xm - 0.6, Math.sqrt((0.8 * y1) / a.v)), xb = -Math.min(xm - 0.6, Math.sqrt((0.8 * -y0) / -b.v));
      const dots = [{ x: tf, y: ya, l: 'P' }, { x: tf, y: yb, l: 'Q' }, { x: xa, y: a.v * xa * xa, l: 'ア', nodot: true }, { x: xb, y: b.v * xb * xb, l: 'イ', nodot: true }];
      if (mode === 'sym') dots.push({ x: -tf, y: ya, l: 'R' });
      const fig = cfig({ xmin: -xm, xmax: xm, ymin: y0, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: paraF(b), e: feP(b) }],
        segs: [{ a: [tf, ya], b: [tf, yb], dash: true }].concat(mode === 'sym' ? [{ a: [-tf, ya], b: [tf, ya], dash: true }] : []), dots });
      const head = `右の図で，放物線アは関数 $${yx2(a)}$，放物線イは関数 $${yx2(b)}$ のグラフです。放物線ア上に点 P，放物線イ上に点 Q を，P，Q の $x$ 座標がどちらも $t$（$t>0$）となるようにとります。`;
      const PQ = `P$(t,\\ ${polyTx([[a, 't^{2}']])})$，Q$(t,\\ ${polyTx([[b, 't^{2}']])})$ だから，PQ $=${polyTx([[a, 't^{2}']])}-(${polyTx([[b, 't^{2}']])})=${polyTx([[d, 't^{2}']])}$。`;
      if (mode === 'len') {
        return { q: head + `線分 PQ の長さが ${tx(L)} になるときの $t$ の値を求めなさい。`, fig,
          a: `$t=${tx(t)}$`,
          e: `【考え方】P，Q の $y$ 座標を $t$ で表し，PQ の長さを $t$ の式にする。\n` + PQ.replace('。', '\n') + `PQ $=${tx(L)}$ だから ` + (d.eq(1) ? '' : `$${polyTx([[d, 't^{2}']])}=${tx(L)}$\n両辺を $${tx(d)}$ でわって `) + `$t^{2}=${tx(t.mul(t))}$\n$t>0$ だから $t=${tx(t)}$` };
      }
      return { q: head + `また，P と $y$ 軸について対称な点を R とします。PQ＝PR となるときの $t$ の値を求めなさい。`, fig,
        a: `$t=${tx(t)}$`,
        e: `【考え方】P，Q の $y$ 座標を $t$ で表して PQ を求め，PR は $y$ 軸について対称な点との距離として求める。\n` + PQ.replace('。', '\n') + `R$(-t,\\ ${polyTx([[a, 't^{2}']])})$ だから，PR $=t-(-t)=2t$\nPQ＝PR より $${polyTx([[d, 't^{2}']])}=2t$\n$t>0$ だから両辺を $t$ でわって ${d.eq(1) ? '' : `$${polyTx([[d, 't']])}=2$，`}$t=${tx(t)}$` };
    } });

  /* ---- 2 つの放物線と x 軸に平行な直線（長さの比から b） ---- */
  T({ id: 'kansu2_x_hline', unit: 'kansu2', level: 3, sub: 'shiki', name: '2 つの放物線と x 軸に平行な直線（長さの関係から比例定数）',
    kw: '関数 y=ax^2 2つの放物線 x軸に平行 交点 長さ 何倍 比例定数 開き方', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(2), F(3), F(1, 2)]), p = r.int(1, 3), n = r.pick([2, 3]);
        return { a, p, n, k: a.mul(p * p), b: a.div(n * n) };
      }, (v) => v.k.isInt && v.k.v >= 2 && v.k.v <= 12 && v.n * v.p <= 6);
      const { a, p, n, k, b } = z, X = n * p;
      onPara(a, [p, k], 'hline B'); onPara(b, [X, k], 'hline D');
      chkEq(2 * X, n * 2 * p, 'CD=n AB');
      const xm = X + 1.3, y1 = k.v + Math.max(2, k.v * 0.4), [c, cy] = cellFor(2 * xm, y1 + 1, 250, 200);
      const xa = -Math.min(xm - 0.5, Math.sqrt((0.92 * y1) / a.v)), xb = -Math.min(xm - 0.5, Math.sqrt((0.92 * y1) / b.v));
      const fig = cfig({ xmin: -xm, xmax: xm, ymin: -1, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: paraF(b), e: feP(b) }, { f: () => k.v, e: `${k.v}` }],
        dots: [{ x: -X, y: k.v, l: 'C' }, { x: -p, y: k.v, l: 'A' }, { x: p, y: k.v, l: 'B' }, { x: X, y: k.v, l: 'D' },
          { x: xa, y: a.v * xa * xa, l: 'ア', nodot: true }, { x: xb, y: b.v * xb * xb, l: 'イ', nodot: true }] });
      return { q: `右の図で，放物線アは関数 $${yx2(a)}$，放物線イは関数 $y=bx^{2}$（$0<b<${tx(a)}$）のグラフです。直線 $y=${k.v}$ と放物線アとの交点を A，B，放物線イとの交点を C，D とします。CD の長さが AB の長さの ${n} 倍であるとき，$b$ の値を求めなさい。`, fig,
        a: `$b=${tx(b)}$`,
        e: `【考え方】まず放物線アと直線 $y=${k.v}$ の交点から AB の長さを求め，CD の長さから D の座標を求める。\n${a.eq(1) ? '' : `$${k.v}=${cx2(a)}$${dv(a)}`}$x^{2}=${p * p}$ より $x=\\pm ${p}$ だから，AB $=${p}-(-${p})=${2 * p}$\nCD は AB の ${n} 倍だから CD $=${2 * p}\\times ${n}=${2 * X}$\nC，D は $y$ 軸について対称だから，D の $x$ 座標は $${2 * X}\\div 2=${X}$ で，D$(${X},\\ ${k.v})$\nD は放物線イ上の点だから $${k.v}=b\\times ${X}^{2}$ より $b=${tx(b)}$` };
    } });

  /* ---- 交点の x 座標から a ともう 1 つの交点 ---- */
  T({ id: 'kansu2_x_inter_a', unit: 'kansu2', level: 3, sub: 'riyo', name: '放物線と直線の交点から a ともう 1 つの交点を求める',
    kw: '関数 y=ax^2 放物線 直線 交点 比例定数 二次方程式 因数分解 座標', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(2), F(1, 4), F(1, 3)]), p = r.nz(-4, 4), q = r.nz(-4, 4);
        return { a, p, q, m: a.mul(p + q), n: a.mul(-p * q) };
      }, (v) => v.p !== v.q && v.p + v.q !== 0 && v.m.isInt && v.n.isInt && v.n.n !== 0 && v.a.mul(v.p * v.p).isInt && v.a.mul(v.q * v.q).isInt && v.a.mul(v.p * v.p).v <= 16 && v.a.mul(v.q * v.q).v <= 16 && v.a.mul(v.p * v.p).v >= 1);
      const { a, p, q, m, n } = z, Ay = m.mul(p).add(n), By = a.mul(q * q);
      onPara(a, [p, Ay], 'inter A'); onPara(a, [q, By], 'inter B'); onLine(m, n, [q, By], 'inter B line');
      const xs = [p, q, 0], x0 = Math.min(...xs) - 1.5, x1 = Math.max(...xs) + 1.5, y1 = Math.max(Ay.v, By.v, n.v, 0) + 1.5, y0 = Math.min(0, n.v) - 1.5;
      const [c, cy] = cellFor(x1 - x0, y1 - y0, 230, 220);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: y0, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(m, n), e: feL(m, n) }],
        dots: [{ x: p, y: Ay.v, l: 'A' }, { x: q, y: By.v, l: 'B' }] });
      return { q: `右の図のように，関数 $y=ax^{2}$ のグラフと直線 $${yLin(m, n)}$ が 2 点 A，B で交わっています。点 A の $x$ 座標が $${p}$ のとき，$a$ の値と点 B の座標を求めなさい。`, fig,
        a: `$a=${tx(a)}$，B$${ptx(q, By)}$`,
        e: `【考え方】A は直線上の点だから，直線の式で A の $y$ 座標を求め，$y=ax^{2}$ に代入して $a$ を求める。B は放物線と直線の交点。\n$x=${p}$ を $${yLin(m, n)}$ に代入して $y=${tx(m)}\\times ${txp(F(p))}${sgn(n)}=${tx(Ay)}$ だから A$${ptx(p, Ay)}$\nA は $y=ax^{2}$ 上にあるから $${tx(Ay)}=a\\times ${txp(F(p))}^{2}$ より $a=${tx(a)}$\n交点の $x$ 座標は $${cx2(a)}=${polyTx([[m, 'x']], n)}$ の解。移項して${a.eq(1) ? '' : `両辺を $${tx(a)}$ でわると`} $${polyTx([[1, 'x^{2}'], [-(p + q), 'x']], p * q)}=0$，$${fac(p)}${fac(q)}=0$ より $x=${p},\\ ${q}$\nA の $x$ 座標が $${p}$ だから，B の $x$ 座標は $${q}$。$y=${tx(a)}\\times ${txp(F(q))}^{2}=${tx(By)}$ より B$${ptx(q, By)}$` };
    } });

  /* ---- 斜面を転がるボールと平均の速さ（区間を求める） ---- */
  T({ id: 'kansu2_x_slope_avg', unit: 'kansu2', level: 3, sub: 'henka', name: '平均の速さから時間を求める（斜面を転がるボール）',
    kw: '関数 y=ax^2 利用 平均の速さ 変化の割合 斜面 ボール 転がる 区間', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1, 2), F(1), F(2), F(3), F(3, 2)]), T0 = r.int(2, 4), w = r.int(1, 3), t = r.int(1, 5);
        return { a, T0, w, t, D0: a.mul(T0 * T0), V: a.mul(2 * t + w) };
      }, (v) => decStr(v.D0) !== null && decStr(v.V) !== null && v.D0.v <= 50);
      const { a, T0, w, t, D0, V } = z;
      chkEq(a.mul((t + w) * (t + w)).sub(a.mul(t * t)).div(w), V, 'slope_avg');
      const dist = polyTx([[a.mul(2 * w), 't']], a.mul(w * w)), sp = polyTx([[a.mul(2), 't']], a.mul(w));
      return { q: `斜面にそってボールを転がします。ボールが転がりはじめてから $x$ 秒間に転がる距離を $y$ m とすると，$y$ は $x$ の 2 乗に比例し，このボールは転がりはじめてから ${T0} 秒間に ${dec(D0)} m 転がりました。転がりはじめて $t$ 秒後から $(t+${w})$ 秒後までの平均の速さが秒速 ${dec(V)} m であるとき，$t$ の値を求めなさい。`,
        a: `$t=${t}$`,
        e: `【考え方】$y=ax^{2}$ に 1 組の値を代入して $a$ を求め，平均の速さ ＝ 転がった距離 ÷ かかった時間 を $t$ で表す。\n$${dec(D0)}=a\\times ${T0}^{2}$ より $a=${tx(a)}$ だから，$y=${cx2(a)}$\n$t$ 秒後から $(t+${w})$ 秒後までに転がる距離は $${cf(a)}(t+${w})^{2}-${cf(a)}t^{2}=${dist}$（m）\n` + (w === 1 ? `かかった時間は 1 秒だから，平均の速さは秒速 $(${dist})$ m` : `かかった時間は ${w} 秒だから，平均の速さは $\\frac{${dist}}{${w}}=${sp}$（m/秒）`)
          + `\n$${sp}=${dec(V)}$ より ` + (a.mul(2).eq(1) ? `$t=${t}$` : `$${polyTx([[a.mul(2), 't']])}=${dec(V.sub(a.mul(w)))}$ だから $t=${t}$`) };
    } });

  /* ================================================================
     応用（level 3）：大問
     ================================================================ */

  /* ---- グラフから式・変域・変化の割合 ---- */
  T({ id: 'kansu2_x_b_graph_rate', kind: 'block', unit: 'kansu2', level: 3, sub: 'henka', name: 'グラフから式を求め，変域・変化の割合を考える',
    kw: '関数 y=ax^2 グラフ 式 変域 0をふくむ 変化の割合 t 方程式',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(2), F(1, 2), F(1, 3), F(1, 4), F(-1), F(-2), F(-1, 2), F(-1, 4)]), xA = r.nz(-4, 4);
        const r1 = -r.int(1, 4), r2 = r.int(1, 4), t = r.int(-4, 3), w = r.int(1, 3);
        return { a, xA, yA: a.mul(xA * xA), r1, r2, t, w, R: a.mul(2 * t + w) };
      }, (v) => v.yA.isInt && Math.abs(v.yA.v) >= 2 && Math.abs(v.yA.v) <= 9 && v.r1 !== -v.r2 && v.a.mul(v.r1 * v.r1).d <= 2 && v.a.mul(v.r2 * v.r2).d <= 2 && v.R.n !== 0 && v.R.d <= 2 && Math.abs(v.R.v) <= 12 && v.r1 !== v.t);
      const { a, xA, yA, r1, r2, t, w, R } = z, y1 = a.mul(r1 * r1), y2 = a.mul(r2 * r2), pos = a.n > 0;
      const lo = pos ? F(0) : (y1.cmp(y2) < 0 ? y1 : y2), hi = pos ? (y1.cmp(y2) > 0 ? y1 : y2) : F(0);
      onPara(a, [xA, yA], 'graph_rate A');
      chkEq(a.mul((t + w) * (t + w)).sub(a.mul(t * t)).div(w), R, 'graph_rate rate');
      /* 目もりの数字は自分で置く：x の数字は放物線と反対の側，O は右，y の数字は放物線にかからないものだけ */
      const sg = pos ? 1 : -1, ticks = [{ x: 0, y: 0, l: 'O', nodot: true, off: [10, 12 * sg] }];
      for (let k = -5; k <= 5; k++) if (k !== 0 && k !== 1) ticks.push({ x: k, y: 0, l: nm(k), nodot: true, off: [0, 12 * sg] });
      for (let k = 1; k <= 10; k++) { const yk = sg * k; if (Math.sqrt(k / Math.abs(a.v)) * 18 >= 24) ticks.push({ x: 0, y: yk, l: nm(yk), nodot: true, off: [-8 - TW(nm(yk), 14) / 2, 0] }); }
      const fig = cfig({ xmin: -5, xmax: 5, ymin: pos ? -0.6 : -10, ymax: pos ? 10 : 1.5, cell: 18, cellY: 17, grid: true, ticks: false, ol: false, sc: 0.95,
        curves: [{ f: paraF(a), e: feP(a) }], dots: ticks.concat([{ x: xA, y: yA.v, l: 'A' }]) });
      return {
        instr: `右の図の放物線は，関数 $y=ax^{2}$ のグラフで，点 A を通ります。`, fig,
        items: [
          { q: '$a$ の値を求めなさい。', a: `$a=${tx(a)}$`, sp: 8, pts: 3, lv: 1,
            e: `【考え方】グラフが通る点 A の座標を $y=ax^{2}$ に代入して $a$ を求める。\nA$${ptx(xA, yA)}$ を通るから $${tx(yA)}=a\\times ${txp(F(xA))}^{2}$ ${xA * xA === 1 ? '' : `より $${polyTx([[xA * xA, 'a']])}=${tx(yA)}$`}\nよって $a=${tx(a)}$` },
          { q: `$x$ の変域が $${r1}\\leqq x\\leqq ${r2}$ のとき，$y$ の変域を求めなさい。`, a: `$${tx(lo)}\\leqq y\\leqq ${tx(hi)}$`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】$x$ の変域の両端の値を代入し，変域が 0 をふくむことに注意する。\n$x=${r1}$ のとき $y=${tx(y1)}$，$x=${r2}$ のとき $y=${tx(y2)}$\n変域に $x=0$ がふくまれ，$x=0$ のとき $y=0$ で，これが $y$ の${pos ? '最小値' : '最大値'}になる。\n${pos ? '最大値' : '最小値'}は両端の値のうち${pos ? '大きい' : '小さい'}方の $${tx(pos ? hi : lo)}$\nよって $${tx(lo)}\\leqq y\\leqq ${tx(hi)}$\n【注意】両端の値だけで $${tx(y1.cmp(y2) < 0 ? y1 : y2)}\\leqq y\\leqq ${tx(y1.cmp(y2) > 0 ? y1 : y2)}$ としてはいけない。` },
          { q: `$x$ の値が $t$ から $t+${w}$ まで増加するときの変化の割合が $${tx(R)}$ であるとき，$t$ の値を求めなさい。`, a: `$t=${t}$`, sp: 16, pts: 5, lv: 3,
            e: `【考え方】変化の割合 $=\\frac{y\\text{ の増加量}}{x\\text{ の増加量}}$ を $t$ で表す。\n$x$ の増加量は $${w}$，$y$ の増加量は $${cf(a)}(t+${w})^{2}-${a.n < 0 ? `(${polyTx([[a, 't^{2}']])})` : polyTx([[a, 't^{2}']])}=${polyTx([[a.mul(2 * w), 't']], a.mul(w * w))}$\nだから変化の割合は ` + (w === 1 ? `$${polyTx([[a.mul(2), 't']], a.mul(w))}$` : `$\\frac{${polyTx([[a.mul(2 * w), 't']], a.mul(w * w))}}{${w}}=${polyTx([[a.mul(2), 't']], a.mul(w))}$`) + `\n$${polyTx([[a.mul(2), 't']], a.mul(w))}=${tx(R)}$ より ` + (a.mul(2).eq(1) ? `$t=${t}$` : `$${polyTx([[a.mul(2), 't']])}=${tx(R.sub(a.mul(w)))}$ だから $t=${t}$`) },
        ],
      };
    } });

  /* ---- 放物線と直線・y 軸上の点で面積が k 倍 ---- */
  T({ id: 'kansu2_x_b_yaxis_pt', kind: 'block', unit: 'kansu2', level: 3, sub: 'riyo', name: '放物線と直線・y 軸上の点と三角形の面積',
    kw: '関数 y=ax^2 放物線 直線 交点 三角形 面積 y軸上の点 等積 何倍',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(1, 4), F(2), F(1, 3)]), p = -r.int(1, 4), q = r.int(1, 5), k = r.pick([1, 2, 3]);
        return { a, p, q, k, yp: a.mul(p * p), yq: a.mul(q * q), n: a.mul(-p * q), m: a.mul(p + q) };
      }, (v) => v.p !== -v.q && v.yp.isInt && v.yq.isInt && v.n.isInt && v.yp.v <= 16 && v.yq.v <= 16 && v.n.v * (v.k + 1) <= 18 && v.m.d <= 2);
      const { a, p, q, k, yp, yq, n, m } = z, A = [p, yp], B = [q, yq], O = [0, 0], L = line2(A, B), S = n.mul(q - p).div(2), Py = n.mul(k + 1);
      chkEq(L.m, m, 'yaxis m'); chkEq(L.k, n, 'yaxis n'); onPara(a, A); onPara(a, B);
      chkEq(areaF([O, A, B]), S, 'yaxis △OAB');
      chkEq(areaF([[0, Py], A, B]), S.mul(k), 'yaxis △PAB');
      if (k === 1) chkEq(areaF([[0, n.mul(1 - k)], A, B]), S, 'yaxis k=1 の他方は O');
      const x0 = p - 1.4, x1 = q + 1.4, y1 = Math.max(yp.v, yq.v, Py.v) + 1.5, [c, cy] = cellFor(x1 - x0, y1 + 1.5, 200, 200);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: -1.5, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(m, n), e: feL(m, n) }],
        polys: [{ p: [O, [p, yp.v], [q, yq.v]] }, { p: [[0, Py.v], [p, yp.v], [q, yq.v]], ans: true, f: 'none', dash: true }],
        dots: [{ x: p, y: yp.v, l: 'A' }, { x: q, y: yq.v, l: 'B' }, { x: 0, y: n.v, l: 'C' }, { x: x1 - 0.6, y: m.v * (x1 - 0.6) + n.v, l: 'ℓ', nodot: true }, { x: 0, y: Py.v, l: 'P', ans: true }] });
      const q3 = k === 1 ? '$y$ 軸上に，O と異なる点 P を，△PAB の面積が △OAB の面積と等しくなるようにとります。点 P の座標を求めなさい。'
        : `$y$ 軸上の $y$ 座標が正の部分に点 P を，△PAB の面積が △OAB の面積の ${k} 倍になるようにとります。点 P の座標を求めなさい。`;
      return {
        instr: `右の図のように，関数 $${yx2(a)}$ のグラフと直線 $\\ell$ が 2 点 A，B で交わっています。A，B の $x$ 座標はそれぞれ $${p}$，$${q}$ で，直線 $\\ell$ と $y$ 軸との交点を C とします。O は原点で，座標の 1 目もりを 1 cm とします。`, fig,
        items: [
          { q: '直線 $\\ell$ の式を求めなさい。', a: `$${yLin(m, n)}$`, sp: 14, pts: 4, lv: 2,
            e: `【考え方】A，B の座標を求め，傾き，切片の順に直線の式を求める。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(yp)}$，B：$y=${tx(a)}\\times ${q}^{2}=${tx(yq)}$ だから A$${ptx(p, yp)}$，B$${ptx(q, yq)}$\n傾きは $\\frac{${tx(yq)}-${txp(yp)}}{${q}-${txp(F(p))}}=${tx(m)}$\n$y=${polyTx([[m, 'x']])}+b$ に A の座標を代入して $${tx(yp)}=${tx(m)}\\times ${txp(F(p))}+b$ より $b=${tx(n)}$\nよって $y=${polyTx([[m, 'x']], n)}$` },
          { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, sp: 14, pts: 5, lv: 3,
            e: `【考え方】$y$ 軸で △OAB を △OAC と △OBC に分け，OC を底辺として面積を求める。\n直線 $\\ell$ の切片より C$(0,\\ ${tx(n)})$ で，OC $=${tx(n)}$ cm\n高さは，△OAC が ${-p} cm（A の $x$ 座標の絶対値），△OBC が ${q} cm\n△OAB＝△OAC＋△OBC $=\\frac{1}{2}\\times ${tx(n)}\\times ${-p}+\\frac{1}{2}\\times ${tx(n)}\\times ${q}=${tx(S)}$` },
          { q: q3, a: `P$(0,\\ ${tx(Py)})$`, sp: 18, pts: 6, lv: 3,
            e: `【考え方】PC を底辺とすると，△PAB は △PAC と △PBC に分かれ，高さは △OAB のときと同じ ${-p} cm と ${q} cm。だから面積の比は PC：OC に等しい。\n△PAB＝△PAC＋△PBC $=\\frac{1}{2}\\times \\mathrm{PC}\\times (${-p}+${q})$，△OAB $=\\frac{1}{2}\\times \\mathrm{OC}\\times (${-p}+${q})$\n${k === 1 ? '面積が等しいから' : `面積が ${k} 倍だから`} PC $=${k === 1 ? '' : k}\\mathrm{OC}=${tx(n.mul(k))}$（OC $=${tx(n)}$）\n${k === 1 ? 'P は O と異なるから，P は C より上にあり' : 'P の $y$ 座標は正だから，P は C より上にあり'}，P の $y$ 座標は $${tx(n)}+${tx(n.mul(k))}=${tx(Py)}$\nよって P$(0,\\ ${tx(Py)})$` },
        ],
      };
    } });

  /* ---- 正方形の辺上を動く 2 点と三角形の面積（y=ax² と一次関数） ---- */
  const MOVE = [{ v1: 1, v2: 2, ss: [6, 8, 10, 12] }, { v1: 2, v2: 3, ss: [6, 12] }];
  T({ id: 'kansu2_x_b_move_pq', kind: 'block', unit: 'kansu2', level: 3, sub: 'riyo', name: '正方形の辺上を動く 2 点と三角形の面積（y=ax² と一次関数）',
    kw: '関数 y=ax^2 利用 動点 正方形 三角形 面積 変域 一次関数 場合分け',
    gen(r) {
      const M = r.pick(MOVE), s = r.pick(M.ss), { v1, v2 } = M, t1 = F(s, v2), tE = F(s, v1);
      const c1 = F(v1 * v2, 2), c2 = F(v1 * s, 2);
      const yOf = (x) => (F(x).cmp(t1) <= 0 ? c1.mul(F(x).mul(x)) : c2.mul(x));
      /* 面積を座標で検算（B を原点，BC を x 軸，BA を y 軸） */
      const area = (x) => { x = F(x); const P = [0, x.mul(v1)], Qp = x.cmp(t1) <= 0 ? [x.mul(v2), 0] : [s, x.mul(v2).sub(s)]; return areaF([[0, 0], P, Qp]); };
      [F(1, 2), t1.div(2), t1, t1.add(tE).div(2), tE].forEach((x) => chkEq(area(x), yOf(x), 'move_pq 面積'));
      if (F(v2).mul(tE).cmp(2 * s) > 0) throw new Error('Q が D をこえる');
      const cand = [];
      for (let h = 1; h < tE.v * 2; h++) { const x = F(h, 2); if (x.eq(t1)) continue; const K = yOf(x); if (K.isInt && K.v >= 4) cand.push(x); }
      const x0 = r.pick(cand), K = yOf(x0), ph1 = x0.cmp(t1) < 0;
      /* 図：Q が辺 BC 上にあるときのようす */
      const u = 6 / s, B = [1, 1], A = [1, 1 + 6], C = [7, 1], D = [7, 7], xf = t1.v * 0.62, P = [1, 1 + v1 * xf * u], Qq = [1 + v2 * xf * u, 1];
      const objs = [DK.poly([B, P, Qq], [], 'soft', { w: 1.2 }), DK.poly([A, B, C, D], ['A', 'B', 'C', 'D']), DK.pt(P, 'P', 'w'), DK.pt(Qq, 'Q', 's'), DK.dim(C, D, `${s} cm`, 0.8)];
      const fig = DK.fig(8.6, 8, 19, objs);
      const tv1 = v1 === 1 ? 'x' : `${v1}x`;
      const yT1 = yOf(t1);
      return {
        instr: `右の図のような 1 辺 ${s} cm の正方形 ABCD があります。点 P は B を出発して，辺 BA 上を A まで毎秒 ${v1} cm の速さで動きます。点 Q は P と同時に B を出発して，辺 BC，CD 上を毎秒 ${v2} cm の速さで動きます。P が A に着いたとき，2 点とも止まります。2 点が B を出発してから $x$ 秒後の △BPQ の面積を $y$ cm² とします。`, fig,
        items: [
          { q: '点 Q が辺 BC 上にあるとき，$y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。', a: `$y=${cx2(c1)}$，$0\\leqq x\\leqq ${tx(t1)}$`, sp: 14, pts: 4, lv: 2,
            e: `【考え方】$x$ 秒後の BP，BQ の長さを $x$ で表し，直角三角形 BPQ の面積を式にする。\nBP $=${v1}\\times x=${tv1}$ cm，BQ $=${v2}\\times x=${v2}x$ cm で，∠B＝90° だから $y=\\frac{1}{2}\\times ${tv1}\\times ${v2}x=${cx2(c1)}$\nQ が C に着くのは BC $=${s}$ cm を毎秒 ${v2} cm で進むときで，$${s}\\div ${v2}=${tx(t1)}$（秒後）だから，変域は $0\\leqq x\\leqq ${tx(t1)}$` },
          { q: '点 Q が辺 CD 上にあるとき，$y$ を $x$ の式で表しなさい。', a: `$y=${polyTx([[c2, 'x']])}$（$${tx(t1)}\\leqq x\\leqq ${tx(tE)}$）`, sp: 14, pts: 5, lv: 3,
            e: `【考え方】Q が辺 CD 上にあるときは，BP を底辺とすると高さが一定になる。\nBP $=${tv1}$ cm。Q は辺 CD 上にあるから，Q から直線 AB までの高さは BC $=${s}$ cm で変わらない。\nよって $y=\\frac{1}{2}\\times ${tv1}\\times ${s}=${polyTx([[c2, 'x']])}$\nP が A に着くのは $${s}\\div ${v1}=${tx(tE)}$（秒後）だから，$${tx(t1)}\\leqq x\\leqq ${tx(tE)}$` },
          { q: `△BPQ の面積が ${tx(K)} cm² になるのは，2 点が出発してから何秒後ですか。`, a: `${dec(x0)} 秒後`, sp: 18, pts: 5, lv: 3,
            e: `【考え方】Q が辺 BC 上か辺 CD 上かで式がちがうので，先にどちらか調べる。\nQ が C に着くのは ${tx(t1)} 秒後で，そのとき $y=${cx2(c1)}$ に $x=${tx(t1)}$ を代入して $y=${tx(yT1)}$\n${tx(K)} は ${tx(yT1)} より${ph1 ? '小さいから，Q は辺 BC 上にあり，$y=' + cx2(c1) + '$ を使う。' : '大きいから，Q は辺 CD 上にあり，$y=' + polyTx([[c2, 'x']]) + '$ を使う。'}\n` + (ph1 ? `$${cx2(c1)}=${tx(K)}$ より ${c1.eq(1) ? '' : `$x^{2}=${tx(x0.mul(x0))}$，`}$x>0$ だから $x=${tx(x0)}$` : `$${polyTx([[c2, 'x']])}=${tx(K)}$ より $x=${tx(x0)}$`) + `\nこれは ${ph1 ? '$0\\leqq x\\leqq ' + tx(t1) + '$' : '$' + tx(t1) + '\\leqq x\\leqq ' + tx(tE) + '$'} の範囲にあるから，${dec(x0)} 秒後` },
        ],
      };
    } });

  /* ================================================================
     入試（level 4）：小問
     ================================================================ */

  /* ---- x の変域の左端 t を求める（答えが 2 つ） ---- */
  T({ id: 'kansu2_x_ex_window', unit: 'kansu2', level: 4, sub: 'nyushi', name: 'y の変域から x の変域の端を求める（答えが 2 つ）',
    kw: '入試 関数 y=ax^2 変域 0をふくむ 場合分け すべて求める 端', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(2), F(1, 2), F(-1), F(-2), F(-1, 2), F(1, 3), F(3)]), m = r.int(2, 4), w = r.int(m + 1, 2 * m - 1);
        return { a, m, w, M: a.mul(m * m) };
      }, (v) => v.M.isInt && Math.abs(v.M.v) <= 50);
      const { a, m, w, M } = z, pos = a.n > 0;
      /* 範囲 [t, t+w] での y の最小値・最大値 */
      const rng = (t) => { const ys = [a.mul(t.mul(t)), a.mul(t.add(w).mul(t.add(w)))]; if (t.cmp(0) <= 0 && t.add(w).cmp(0) >= 0) ys.push(F(0)); return [ys.reduce((u, v) => (v.cmp(u) < 0 ? v : u)), ys.reduce((u, v) => (v.cmp(u) > 0 ? v : u))]; };
      const want = pos ? [F(0), M] : [M, F(0)], sols = [];
      for (let h = -8 * m; h <= 4 * m; h++) { const t = F(h, 4), [lo, hi] = rng(t); if (lo.eq(want[0]) && hi.eq(want[1])) sols.push(t); }
      chkEq(sols.length, 2, 'window 解は 2 つ'); chkEq(sols[0], -m, 'window t1'); chkEq(sols[1], m - w, 'window t2');
      const yr = pos ? `0\\leqq y\\leqq ${M.v}` : `${M.v}\\leqq y\\leqq 0`;
      return { q: `関数 $${yx2(a)}$ について，$x$ の変域が $t\\leqq x\\leqq t+${w}$ のとき，$y$ の変域は $${yr}$ になりました。$t$ の値をすべて求めなさい。`,
        a: `$t=-${m}$，$${m - w}$`,
        e: `【考え方】$y$ の${pos ? '最小値' : '最大値'}が 0 だから，$x$ の変域は 0 をふくむ。もう一方の端の値 $y=${M.v}$ をとる $x$ が，変域の端になる。\n${solX2(M.v, a, m * m)} より $x=\\pm ${m}$\n(ア) 左はし $t=-${m}$ のとき，変域は $-${m}\\leqq x\\leqq ${w - m}$ で，0 をふくみ，$x=-${m}$ で $y=${M.v}$ だから条件に合う。\n(イ) 右はし $t+${w}=${m}$ より $t=${m - w}$ のとき，変域は $${m - w}\\leqq x\\leqq ${m}$ で，0 をふくみ，$x=${m}$ で $y=${M.v}$ だから条件に合う。\n【注意】左はしが $-${m}$ の場合だけでなく，右はしが $${m}$ の場合も忘れない。` };
    } });

  /* ---- 放物線と直線で囲まれた部分の格子点 ---- */
  T({ id: 'kansu2_x_lattice', unit: 'kansu2', level: 3, sub: 'riyo', name: '放物線と直線で囲まれた部分にある格子点の個数',
    kw: '関数 y=ax^2 放物線 直線 囲まれた部分 整数 格子点 個数 数える', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1), F(1, 2), F(2)]), p = -r.int(1, 4), q = r.int(1, 5);
        return { a, p, q, m: a.mul(p + q), n: a.mul(-p * q) };
      }, (v) => v.p + v.q !== 0 && v.m.isInt && v.n.isInt && v.a.mul(v.p * v.p).isInt && v.a.mul(v.q * v.q).isInt && v.a.mul(v.q * v.q).v <= 16 && v.a.mul(v.p * v.p).v <= 16 && (() => { let t = 0; for (let x = v.p; x <= v.q; x++) t += Math.floor(v.m.mul(x).add(v.n).v + 1e-9) - Math.ceil(v.a.mul(x * x).v - 1e-9) + 1; return t >= 8 && t <= 45; })());
      const { a, p, q, m, n } = z, rows = [];
      let tot = 0;
      for (let x = p; x <= q; x++) {
        let c = 0, lo = null, hi = null;
        for (let y = -2; y <= 40; y++) if (a.mul(x * x).cmp(y) <= 0 && m.mul(x).add(n).cmp(y) >= 0) { c++; if (lo === null) lo = y; hi = y; }
        chkEq(c, Math.floor(m.mul(x).add(n).v + 1e-9) - Math.ceil(a.mul(x * x).v - 1e-9) + 1, 'lattice 列');
        rows.push({ x, c, lo, hi }); tot += c;
      }
      if (tot > 45 || tot < 8) throw new Error('数が合わない');
      onPara(a, [p, m.mul(p).add(n)], 'lattice A'); onPara(a, [q, m.mul(q).add(n)], 'lattice B');
      const ytop = a.mul(q * q).v, x0 = p - 1.2, x1 = q + 1.2, y1 = Math.max(ytop, n.v) + 1.5, [c, cy] = cellFor(x1 - x0, y1 + 1, 220, 220);
      const reg = []; for (let i = 0; i <= 40; i++) { const x = p + ((q - p) * i) / 40; reg.push([x, a.v * x * x]); }
      const fig = cfig({ xmin: x0, xmax: x1, ymin: -1, ymax: y1, cell: c, cellY: cy,
        polys: [{ p: reg }], curves: [{ f: paraF(a), e: feP(a) }, { f: linF(m, n), e: feL(m, n) }] });
      return { q: `右の図のように，関数 $${yx2(a)}$ のグラフと直線 $${yLin(m, n)}$ が 2 点で交わっています。放物線と直線で囲まれた部分（周上の点もふくむ）にある点のうち，$x$ 座標と $y$ 座標がどちらも整数である点は，全部で何個ありますか。`, fig,
        a: `${tot} 個`,
        e: `【考え方】交点の $x$ 座標を求め，その間の整数の $x$ ごとに，放物線と直線の間にある整数の $y$ を数える。\n交点の $x$ 座標は $${cx2(a)}=${polyTx([[m, 'x']], n)}$ の解。移項して${a.eq(1) ? '' : `両辺を $${tx(a)}$ でわると`} $${polyTx([[1, 'x^{2}'], [-(p + q), 'x']], p * q)}=0$，$${fac(p)}${fac(q)}=0$ より $x=${p},\\ ${q}$\n$x=${p}$ から $x=${q}$ までの整数 $x$ について，$${cx2(a)}\\leqq y\\leqq ${polyTx([[m, 'x']], n)}$ をみたす整数 $y$ を数える（周上の点もふくむ）。\n`
          + rows.map((w) => `$x=${w.x}$：$${tx(a.mul(w.x * w.x))}\\leqq y\\leqq ${tx(m.mul(w.x).add(n))}$ で ${w.c} 個`).reduce((s, t, i) => s + (i % 2 ? '　　' : (i ? '\n' : '')) + t, '')
          + `\n全部で $${rows.map((w) => w.c).join('+')}=${tot}$（個）` };
    } });

  /* ================================================================
     入試（level 4）：大問
     ================================================================ */

  /* ---- 坂を転がるボールと自転車（追いつく・差が d m） ---- */
  T({ id: 'kansu2_x_b_chase', kind: 'block', unit: 'kansu2', level: 3, sub: 'riyo', name: '坂を転がるボールと自転車（追いつく時間・差が d m になる時間）',
    kw: '関数 y=ax^2 利用 ボール 自転車 追いつく グラフ 一次関数 二次方程式 速さ',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1, 2), F(1), F(2)]), Tc = r.int(3, 6), b = a.mul(Tc), mode = r.chance(0.5) ? 'before' : 'after';
        const r1 = r.int(1, Tc - 1), rA = Tc + r.int(1, 3);
        const D = mode === 'before' ? a.mul(r1 * (Tc - r1)) : a.mul(rA * (rA - Tc));
        const xmax = Tc + 2, sy = [1, 2, 5, 10, 20].find((s) => (b.v * xmax) / s <= 11), ymax = (Math.floor((b.v * xmax) / sy) + 1) * sy;
        const x0s = []; for (let x = 1; x < Tc; x++) { const y = a.mul(x * x); if (y.isInt && y.v % sy === 0 && y.v > 0) x0s.push(x); }
        return { a, Tc, b, mode, r1, r2: Tc - r1, rA, D, xmax, sy, ymax, x0: x0s.length ? r.pick(x0s) : null };
      }, (v) => v.b.isInt && v.D.isInt && v.x0 !== null && (v.mode === 'after' || v.r1 < v.r2));
      const { a, Tc, b, mode, r1, r2, rA, D, xmax, sy, ymax, x0 } = z, y0 = a.mul(x0 * x0);
      chkEq(a.mul(Tc * Tc), b.mul(Tc), 'chase 追いつく');
      if (mode === 'before') { chkEq(b.mul(r1).sub(a.mul(r1 * r1)), D, 'chase r1'); chkEq(b.mul(r2).sub(a.mul(r2 * r2)), D, 'chase r2'); }
      else chkEq(a.mul(rA * rA).sub(b.mul(rA)), D, 'chase rA');
      const xb = Math.min(xmax - 0.4, Math.sqrt((0.8 * ymax) / a.v)), xl = xmax - 0.6;
      const fig = cfig({ xmin: 0, xmax, ymin: 0, ymax, cell: Math.min(22, Math.floor(190 / xmax)), cellY: Math.floor(160 / (ymax / sy)), sy, grid: true, ticks: true, xl: 'x（秒）', yl: 'y（m）',
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(b, 0), e: feL(b, 0) }],
        dots: [{ x: x0, y: y0.v, l: '' }, { x: xb, y: a.v * xb * xb, l: 'ボール', nodot: true, pref: 180 }, { x: xl, y: b.v * xl, l: 'B さん', nodot: true, pref: 330 }] });
      const q3 = mode === 'before' ? { q: `B さんがボールより ${D.v} m 先にいるのは，ボールが転がりはじめてから何秒後ですか。すべて求めなさい。`,
        a: `${r1} 秒後と ${r2} 秒後`,
        e: `【考え方】$x$ 秒後の B さんの距離 $${b.v}x$ からボールの距離 $${cx2(a)}$ をひいた差が ${D.v} m になる。\n$${b.v}x-${cx2(a)}=${D.v}$ を移項して${a.eq(1) ? '' : `，両辺を $${tx(a)}$ でわって`}整理すると $${polyTx([[1, 'x^{2}'], [-Tc, 'x']], r1 * r2)}=0$\n$${fac(r1)}${fac(r2)}=0$ より $x=${r1},\\ ${r2}$\n追いつく前（$0<x<${Tc}$）の問題で，どちらもこの範囲にあるから，${r1} 秒後と ${r2} 秒後` }
        : { q: `ボールが B さんに追いついたあと，ボールが B さんより ${D.v} m 先に進んでいるのは，ボールが転がりはじめてから何秒後ですか。`,
          a: `${rA} 秒後`,
          e: `【考え方】追いついたあとは，ボールの距離 $${cx2(a)}$ から B さんの距離 $${b.v}x$ をひいた差が ${D.v} m になる。\n$${cx2(a)}-${b.v}x=${D.v}$ を移項して${a.eq(1) ? '' : `，両辺を $${tx(a)}$ でわって`}整理すると $${polyTx([[1, 'x^{2}'], [-Tc, 'x']], -rA * (rA - Tc))}=0$\n$${fac(rA)}${fac(Tc - rA)}=0$ より $x=${rA},\\ ${Tc - rA}$\n追いついたあと（$x>${Tc}$）だから，$x=${Tc - rA}$ は問題に合わず，${rA} 秒後` };
      return {
        instr: `長い下り坂の上の地点 P で，ボールを静かに転がしはじめました。それと同時に，自転車に乗った B さんが P を通過し，秒速 ${b.v} m で坂を下っていきました。ボールが転がりはじめてから $x$ 秒間に進む距離を $y$ m とすると，ボールについては $y=ax^{2}$ の関係があります。右の図は，ボールと B さんのそれぞれについて，$x$ と $y$ の関係をグラフに表したものです。`, fig,
        items: [
          { q: '$a$ の値を求めなさい。', a: `$a=${tx(a)}$`, sp: 8, pts: 3, lv: 2,
            e: `【考え方】ボールのグラフが通る点の座標を $y=ax^{2}$ に代入して $a$ を求める。\nグラフは点 $(${x0},\\ ${y0.v})$ を通るから $${y0.v}=a\\times ${x0}^{2}$ ${x0 === 1 ? '' : `より $${polyTx([[x0 * x0, 'a']])}=${y0.v}$`}\nよって $a=${tx(a)}$` },
          { q: 'ボールが B さんに追いつくのは，ボールが転がりはじめてから何秒後ですか。また，それは P から何 m の地点ですか。', a: `${Tc} 秒後，P から ${b.v * Tc} m の地点`, sp: 14, pts: 5, lv: 3,
            e: `【考え方】追いつくのは，同じ時間に進んだ距離が等しくなるとき（2 つのグラフの交点）。\nB さんは秒速 ${b.v} m で進むから $y=${b.v}x$。ボールは $y=${cx2(a)}$\n$${cx2(a)}=${b.v}x$ を移項して${a.eq(1) ? '' : `，両辺を $${tx(a)}$ でわって`}整理すると $x^{2}-${Tc}x=0$，$x(x-${Tc})=0$\n$x>0$ だから $x=${Tc}$。このとき $y=${b.v}\\times ${Tc}=${b.v * Tc}$\nよって ${Tc} 秒後に，P から ${b.v * Tc} m の地点` },
          Object.assign(q3, { sp: 24, pts: 5, lv: 3 }),
        ],
      };
    } });

  /* ---- 放物線上の 2 点と平行四辺形（面積を 2 等分する直線） ---- */
  T({ id: 'kansu2_x_ex_b_pgram', kind: 'block', unit: 'kansu2', level: 4, sub: 'nyushi', name: '放物線上の 2 点と平行四辺形・面積を 2 等分する直線',
    kw: '入試 関数 y=ax^2 平行四辺形 頂点 座標 面積 2等分 対角線の交点 中点 直線の式',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(1, 4), F(1, 3), F(2)]), p = -r.int(1, 4), q = r.int(1, 4), d = r.nz(-3, 4);
        const A = [F(p), a.mul(p * p)], B = [F(q), a.mul(q * q)], C = [A[0].add(B[0]), A[1].add(B[1])], M = [C[0].div(2), C[1].div(2)];
        return { a, p, q, d, A, B, C, M, s: M[1].sub(d).div(M[0]) };
      }, (v) => v.p + v.q !== 0 && v.A[1].isInt && v.B[1].isInt && v.C[1].v <= 16 && v.s.d <= 3 && Math.abs(v.s.v) <= 8 && !v.s.eq(0) && !v.M[1].eq(v.d)
        && !F(v.d).eq(v.a.mul(-v.p * v.q)));
      const { a, p, q, d, A, B, C, M, s } = z, O = [F(0), F(0)], n = a.mul(-p * q), L = line2(A, B), S = n.mul(q - p);
      onPara(a, A); onPara(a, B); chkEq(L.k, n, 'pgram n');
      chkEq(C[0].sub(B[0]), A[0], 'OA と BC'); chkEq(C[1].sub(B[1]), A[1], 'OA と BC y');
      chkEq(areaF([O, A, C, B]), S, 'pgram 面積');
      onLine(s, d, M, 'pgram M');
      /* 2 等分の確認：直線と平行四辺形の辺との交点で分けた片方の面積 */
      const cut = (() => {
        const V = [O, A, C, B], f = (P) => F(P[1]).sub(s.mul(P[0])).sub(d), pts = [];
        for (let i = 0; i < 4; i++) {
          const P1 = V[i], P2 = V[(i + 1) % 4], f1 = f(P1), f2 = f(P2);
          if (f1.n >= 0) pts.push(P1);
          if ((f1.n > 0 && f2.n < 0) || (f1.n < 0 && f2.n > 0)) { const t = f1.div(f1.sub(f2)); pts.push([F(P1[0]).add(F(P2[0]).sub(P1[0]).mul(t)), F(P1[1]).add(F(P2[1]).sub(P1[1]).mul(t))]); }
        }
        return areaF(pts);
      })();
      chkEq(cut, S.div(2), 'pgram 2 等分');
      const xs = [p, q, C[0].v, 0], x0 = Math.min(...xs) - 1.4, x1 = Math.max(...xs) + 1.4, y0 = Math.min(0, d) - 1.4, y1 = Math.max(C[1].v, B[1].v, A[1].v, d) + 1.5;
      const [c, cy] = cellFor(x1 - x0, y1 - y0, 200, 200);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: y0, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(s, d), e: feL(s, d), ans: true, dash: true }],
        polys: [{ p: [[0, 0], [p, A[1].v], [C[0].v, C[1].v], [q, B[1].v]] }],
        dots: [{ x: p, y: A[1].v, l: 'A' }, { x: q, y: B[1].v, l: 'B' }, { x: C[0].v, y: C[1].v, l: 'C' }, { x: 0, y: d, l: 'D' }, { x: M[0].v, y: M[1].v, l: 'M', ans: true }] });
      return {
        instr: `右の図のように，関数 $${yx2(a)}$ のグラフ上に 2 点 A，B があり，A，B の $x$ 座標はそれぞれ $${p}$，$${q}$ です。四角形 OACB が平行四辺形となるように点 C をとります。また，点 D の座標は $(0,\\ ${d})$ です。O は原点で，座標の 1 目もりを 1 cm とします。`, fig,
        items: [
          { q: '点 C の座標を求めなさい。', a: `C$${ptx(C[0], C[1])}$`, sp: 14, pts: 4, lv: 2,
            e: `【考え方】平行四辺形では，向かい合う辺 OA と BC は平行で長さが等しい。B から C へは，O から A へと同じだけ移る。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(A[1])}$，B：$y=${tx(a)}\\times ${q}^{2}=${tx(B[1])}$ より A$${ptx(p, A[1])}$，B$${ptx(q, B[1])}$\nO から A へは $x$ 方向に $${p}$，$y$ 方向に $${tx(A[1])}$ 移るから，B から C へも同じ。\nC の座標は $(${q}+${txp(F(p))},\\ ${tx(B[1])}+${tx(A[1])})$ より C$${ptx(C[0], C[1])}$` },
          { q: '平行四辺形 OACB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, sp: 16, pts: 5, lv: 3,
            e: `【考え方】対角線 AB で 2 つに分けると，平行四辺形 OACB は △OAB と合同な三角形 2 つ分。直線 AB と $y$ 軸の交点を使って △OAB の面積を求める。\n直線 AB は $${yLin(L.m, L.k)}$（傾き $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(L.m)}$）で，$y$ 軸との交点は $(0,\\ ${tx(n)})$\n△OAB $=\\frac{1}{2}\\times ${tx(n)}\\times (${-p}+${q})=${tx(S.div(2))}$\n平行四辺形 OACB の面積は △OAB の 2 倍だから $${tx(S.div(2))}\\times 2=${tx(S)}$` },
          { q: '点 D を通り，平行四辺形 OACB の面積を 2 等分する直線の式を求めなさい。', a: `$${yLin(s, d)}$`, sp: 24, pts: 6, lv: 4,
            e: `【考え方】平行四辺形の対角線の交点を通る直線は，平行四辺形の面積を 2 等分する。\n対角線の交点 M は OC の中点で，O$(0,\\ 0)$，C$${ptx(C[0], C[1])}$ より M$${ptx(M[0], M[1])}$\n直線は D$(0,\\ ${d})$ を通るから，切片は $${d}$\n傾きは $(${tx(M[1])}-${txp(F(d))})\\div ${txp(M[0])}=${tx(s)}$\nよって $y=${polyTx([[s, 'x']], d)}$` },
        ],
      };
    } });

  /* ---- 放物線と直線の間の縦の線分（PQ＝QR となる点） ---- */
  const VSEG = (() => {
    const out = [];
    [F(1), F(1, 2), F(1, 4), F(1, 3), F(2)].forEach((a) => {
      for (let p = -5; p <= -1; p++) for (let q = 1; q <= 6; q++) for (const k of [1, 2]) {
        if (p + q === 0) continue;
        const m = a.mul(p + q), n = a.mul(-p * q);
        if (m.d > 2 || n.d > 2 || !a.mul(p * p).isInt || !a.mul(q * q).isInt || a.mul(q * q).v > 16 || a.mul(p * p).v > 16) continue;
        /* PQ＝k·QR：(k+1)a t² - m t - n = 0 の正の解（有理数） */
        const A2 = a.mul(k + 1), disc = m.mul(m).add(A2.mul(n).mul(4));
        const sq = (f) => { const rn = Math.round(Math.sqrt(f.n)), rd = Math.round(Math.sqrt(f.d)); return rn * rn === f.n && rd * rd === f.d ? F(rn, rd) : null; };
        const sd = sq(disc);
        if (!sd) continue;
        const t0 = m.add(sd).div(A2.mul(2)), t1 = m.sub(sd).div(A2.mul(2));
        if (t0.cmp(0) <= 0 || t0.cmp(q) >= 0 || t0.d > 3) continue;
        let free = 0; for (let t = p + 1; t < q; t++) if (t !== 0 && !t0.eq(t)) free++;
        if (!free) continue;
        out.push({ a, p, q, m, n, t0, t1, k });
      }
    });
    return out;
  })();
  T({ id: 'kansu2_x_b_vseg', kind: 'block', unit: 'kansu2', level: 3, sub: 'riyo', name: '放物線と直線の間の縦の線分（PQ＝QR，PQ＝2QR となる点）',
    kw: '関数 y=ax^2 放物線 直線 y軸に平行 線分の長さ 等しい 二次方程式 点の座標',
    gen(r) {
      const z = r.pick(VSEG), { a, p, q, m, n, t0, t1, k } = z;
      const A = [p, a.mul(p * p)], B = [q, a.mul(q * q)], L = line2(A, B);
      chkEq(L.m, m, 'vseg m'); chkEq(L.k, n, 'vseg n'); onPara(a, A); onPara(a, B);
      const PQ = (t) => m.mul(t).add(n).sub(a.mul(F(t).mul(t)));
      chkEq(PQ(t0), a.mul(t0.mul(t0)).mul(k), 'vseg PQ=kQR');
      const tq = tryUntil(() => r.int(p + 1, q - 1), (t) => t !== 0 && !F(t).eq(t0), 50);
      const L2 = PQ(tq);
      /* 2a t² - m t - n = 0 を整数の係数に */
      const K = [a.mul(k + 1), m, n].reduce((u, v) => lcm(u, v.d), 1), e2 = a.mul((k + 1) * K), e1 = m.mul(-K), e0 = n.mul(-K), g = gcd(gcd(Math.abs(e2.n), Math.abs(e1.n)), Math.abs(e0.n)) || 1;
      const eq = `${polyTx([[e2.div(g), 't^{2}'], [e1.div(g), 't']], e0.div(g))}=0`;
      chkEq(e2.div(g).mul(t0.mul(t0)).add(e1.div(g).mul(t0)).add(e0.div(g)), 0, 'vseg 整数係数');
      /* 図の P は答えと別の位置に */
      const x0 = p - 1.3, x1 = q + 1.3, y1 = Math.max(A[1].v, B[1].v, n.v) + 1.5, [c, cy] = cellFor(x1 - x0, y1 + 1.5, 200, 200);
      /* PQ と QR がどちらも十分に長く見える位置（答えの位置・y 軸の近くはさける） */
      let tf = q / 2, best = -1;
      for (let v = p + 0.5; v <= q - 0.5 + 1e-9; v += 0.25) {
        if (Math.abs(v) < 0.6 || Math.abs(v - t0.v) < 0.3) continue;
        const sc = Math.min((m.v * v + n.v - a.v * v * v) * cy, a.v * v * v * cy) + (v > 0 ? 4 : 0);
        if (sc > best) { best = sc; tf = v; }
      }
      const yP = m.v * tf + n.v, yQ = a.v * tf * tf;
      const fig = cfig({ xmin: x0, xmax: x1, ymin: -1.5, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(m, n), e: feL(m, n) }],
        segs: [{ a: [tf, yP], b: [tf, 0], dash: true }],
        dots: [{ x: p, y: A[1].v, l: 'A' }, { x: q, y: B[1].v, l: 'B' }, { x: tf, y: yP, l: 'P' }, { x: tf, y: yQ, l: 'Q' }, { x: tf, y: 0, l: 'R' }, { x: x1 - 0.5, y: m.v * (x1 - 0.5) + n.v, l: 'ℓ', nodot: true }] });
      return {
        instr: `右の図のように，関数 $${yx2(a)}$ のグラフと直線 $\\ell$ が 2 点 A，B で交わっていて，A，B の $x$ 座標はそれぞれ $${p}$，$${q}$ です。線分 AB 上に点 P をとり，P を通り $y$ 軸に平行な直線と，関数 $${yx2(a)}$ のグラフとの交点を Q，$x$ 軸との交点を R とします。座標の 1 目もりを 1 cm とします。`, fig,
        items: [
          { q: '直線 $\\ell$ の式を求めなさい。', a: `$${yLin(m, n)}$`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】放物線の式から A，B の座標を求め，傾き，切片の順に直線の式を求める。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(A[1])}$，B：$y=${tx(a)}\\times ${q}^{2}=${tx(B[1])}$ より A$${ptx(p, A[1])}$，B$${ptx(q, B[1])}$\n傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(m)}$\n$y=${polyTx([[m, 'x']])}+b$ に A の座標を代入して $${tx(A[1])}=${tx(m)}\\times ${txp(F(p))}+b$ より $b=${tx(n)}$\nよって $y=${polyTx([[m, 'x']], n)}$` },
          { q: `点 P の $x$ 座標が $${tq}$ のとき，線分 PQ の長さを求めなさい。`, a: `$${tx(L2)}$ cm`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】P は直線 $\\ell$ 上，Q は放物線上の点で，$x$ 座標が同じだから，$y$ 座標の差が PQ の長さ。\nP の $y$ 座標は $y=${polyTx([[m, 'x']], n)}$ に $x=${tq}$ を代入して $${tx(m.mul(tq).add(n))}$，Q の $y$ 座標は $y=${tx(a)}\\times ${txp(F(tq))}^{2}=${tx(a.mul(tq * tq))}$\nよって PQ $=${tx(m.mul(tq).add(n))}-${txp(a.mul(tq * tq))}=${tx(L2)}$` },
          { q: `${k === 1 ? 'PQ＝QR ' : `PQ の長さが QR の長さの ${k} 倍`}となるときの，点 P の $x$ 座標を求めなさい。ただし，点 P の $x$ 座標は正とします。`, a: `$${tx(t0)}$`, sp: 26, pts: 6, lv: 3,
            e: `【考え方】P の $x$ 座標を $t$ とおいて，PQ と QR を $t$ の式で表し，方程式をつくる。\nP$(t,\\ ${polyTx([[m, 't']], n)})$，Q$(t,\\ ${cx2(a).replace('x', 't')})$，R$(t,\\ 0)$ だから，PQ $=${polyTx([[m, 't']], n)}-${cx2(a).replace('x', 't')}$，QR $=${cx2(a).replace('x', 't')}$\n${k === 1 ? 'PQ＝QR' : `PQ＝${k}QR`} より $${polyTx([[m, 't']], n)}-${cx2(a).replace('x', 't')}=${k === 1 ? '' : k + '\\times '}${cx2(a).replace('x', 't')}$ で，整理して $${eq}$\nこれを解いて $t=${tx(t0)},\\ ${tx(t1)}$\nP は線分 AB 上の $x$ 座標が正の点だから，$t>0$ より $t=${tx(t0)}$` },
        ],
      };
    } });

  /* ---- AP＋PB が最小となる軸上の点 ---- */
  T({ id: 'kansu2_x_ex_b_minpath', kind: 'block', unit: 'kansu2', level: 4, sub: 'nyushi', name: '放物線上の 2 点と，AP＋PB が最小になる軸上の点',
    kw: '入試 関数 y=ax^2 最短 AP+PB 最小 対称な点 折れ線 直線の式 軸上の点',
    gen(r) {
      const axis = r.chance(0.5) ? 'y' : 'x';
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(1, 4), F(1, 3)]), p = axis === 'y' ? r.int(1, 3) : r.nz(-3, 3), q = r.int(Math.max(p + 1, 1), 4);
        const A = [F(p), a.mul(p * p)], B = [F(q), a.mul(q * q)];
        const R = axis === 'y' ? [A[0].neg(), A[1]] : [B[0], B[1].neg()], other = axis === 'y' ? B : A, L = line2(R, other);
        const P = axis === 'y' ? [F(0), L.k] : [L.k.neg().div(L.m), F(0)];
        return { a, p, q, A, B, R, L, P, AB: line2(A, B) };
      }, (v) => v.p !== v.q && v.p + v.q !== 0 && v.A[1].isInt && v.B[1].isInt && v.B[1].v <= 12 && v.A[1].v <= 12 && v.P[axis === 'y' ? 1 : 0].d <= 6 && !v.AB.m.eq(0));
      const { a, p, q, A, B, R, L, P, AB } = z;
      onPara(a, A); onPara(a, B); onLine(L.m, L.k, R, 'minpath R'); onLine(L.m, L.k, P, 'minpath P');
      onLine(AB.m, AB.k, A); onLine(AB.m, AB.k, B);
      if (axis === 'y') chkEq(P[1], a.mul(p * q), 'minpath y'); else chkEq(P[0], F(p * q * (p + q), p * p + q * q), 'minpath x');
      /* 最小の確認：軸上のほかの点では AP＋PB が大きい（数値） */
      const dist = (U, V) => Math.hypot(F(U[0]).v - F(V[0]).v, F(U[1]).v - F(V[1]).v), tot = (X) => dist(A, X) + dist(X, B), base = tot(P);
      [-0.3, -0.1, 0.1, 0.3].forEach((h) => { const X = axis === 'y' ? [F(0), F(P[1]).add(F(Math.round(h * 10), 10))] : [F(P[0]).add(F(Math.round(h * 10), 10)), F(0)]; if (tot(X) < base - 1e-9) throw new Error('minpath 最小でない'); });
      const xs = [p, q, F(R[0]).v, 0], x0 = Math.min(...xs) - 1.4, x1 = Math.max(...xs) + 1.4, y0 = Math.min(0, F(R[1]).v) - 1.4, y1 = Math.max(A[1].v, B[1].v) + 1.5;
      const [c, cy] = cellFor(x1 - x0, y1 - y0, 200, 200);
      const other = axis === 'y' ? B : A, Rn = axis === 'y' ? 'A′' : 'B′';
      const fig = cfig({ xmin: x0, xmax: x1, ymin: y0, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }],
        segs: [{ a: [p, A[1].v], b: [q, B[1].v] }, { a: [F(R[0]).v, F(R[1]).v], b: [F(other[0]).v, F(other[1]).v], ans: true, dash: true }],
        dots: [{ x: p, y: A[1].v, l: 'A' }, { x: q, y: B[1].v, l: 'B' }, { x: F(R[0]).v, y: F(R[1]).v, l: Rn, ans: true }, { x: F(P[0]).v, y: F(P[1]).v, l: 'P', ans: true }] });
      const ref = axis === 'y' ? `A と $y$ 軸について対称な点を A′ とすると，A′$${ptx(R[0], R[1])}$ で，AP＝A′P だから，AP＋PB＝A′P＋PB。これが最も短くなるのは，P が線分 A′B 上にあるときである。直線 A′B の式は $${yLin(L.m, L.k)}$ だから，答え P$${ptx(P[0], P[1])}$`
        : `B と $x$ 軸について対称な点を B′ とすると，B′$${ptx(R[0], R[1])}$ で，PB＝PB′ だから，AP＋PB＝AP＋PB′。これが最も短くなるのは，P が線分 AB′ 上にあるときである。直線 AB′ の式は $${yLin(L.m, L.k)}$ で，$y=0$ とすると $x=${tx(P[0])}$。答え P$${ptx(P[0], P[1])}$`;
      return {
        instr: `右の図のように，関数 $${yx2(a)}$ のグラフ上に 2 点 A，B があり，A，B の $x$ 座標はそれぞれ $${p}$，$${q}$ です。`, fig,
        items: [
          { q: '直線 AB の式を求めなさい。', a: `$${yLin(AB.m, AB.k)}$`, sp: 14, pts: 5, lv: 2,
            e: `【考え方】放物線の式から A，B の座標を求め，傾き，切片の順に直線の式を求める。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(A[1])}$，B：$y=${tx(a)}\\times ${q}^{2}=${tx(B[1])}$ より A$${ptx(p, A[1])}$，B$${ptx(q, B[1])}$\n傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(AB.m)}$\n$y=${polyTx([[AB.m, 'x']])}+b$ に A の座標を代入して $${tx(A[1])}=${tx(AB.m)}\\times ${txp(F(p))}+b$ より $b=${tx(AB.k)}$\nよって $y=${polyTx([[AB.m, 'x']], AB.k)}$` },
          { q: `$${axis}$ 軸上に点 P をとり，AP＋PB の長さが最も短くなるようにします。このときの点 P の座標を求めなさい。`, a: `P$${ptx(P[0], P[1])}$`, sp: 26, pts: 7, lv: 4,
            e: axis === 'y'
              ? `【考え方】$y$ 軸について A と対称な点 A′ をとると，AP＝A′P だから AP＋PB＝A′P＋PB。これが最も短いのは，P が線分 A′B 上にあるとき。\nA$${ptx(p, A[1])}$ と $y$ 軸について対称な点は A′$${ptx(R[0], R[1])}$\n直線 A′B の傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(R[0]))}}=${tx(L.m)}$。B を通るから $y=${polyTx([[L.m, 'x']], L.k)}$\nP は $y$ 軸上の点だから $x=0$ を代入して $y=${tx(L.k)}$\nよって P$${ptx(P[0], P[1])}$`
              : `【考え方】$x$ 軸について B と対称な点 B′ をとると，PB＝PB′ だから AP＋PB＝AP＋PB′。これが最も短いのは，P が線分 AB′ 上にあるとき。\nB$${ptx(q, B[1])}$ と $x$ 軸について対称な点は B′$${ptx(R[0], R[1])}$\n直線 AB′ の傾きは $\\frac{${tx(R[1])}-${txp(A[1])}}{${tx(R[0])}-${txp(F(p))}}=${tx(L.m)}$。A を通るから $y=${polyTx([[L.m, 'x']], L.k)}$\nP は $x$ 軸上の点だから $y=0$ を代入して $0=${polyTx([[L.m, 'x']], L.k)}$ より $x=${tx(P[0])}$\nよって P$${ptx(P[0], P[1])}$` },
        ],
      };
    } });

  /* ---- 原点を通り，△OAB の面積を m:n に分ける直線 ----
     直線 AB 上の 2 点 U，V と O でできる三角形の面積は ½×OC×(U，V の x 座標の差)（C は AB と y 軸の交点）。
     相似を使わずに，面積の比を x 座標の差の比にできる */
  T({ id: 'kansu2_x_ex_ratio_line', unit: 'kansu2', level: 4, sub: 'nyushi', name: '原点を通り，△OAB の面積を m：n に分ける直線',
    kw: '入試 関数 y=ax^2 三角形 面積 比 分ける 原点を通る直線 x座標の差', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(1, 4), F(2), F(1, 3)]), p = -r.int(1, 4), q = r.int(1, 5), [mm, nn] = r.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2]]);
        const m = a.mul(p + q), n = a.mul(-p * q), xD = F(p).add(F(q - p).mul(mm).div(mm + nn)), yD = m.mul(xD).add(n);
        return { a, p, q, mm, nn, m, n, xD, yD, s: xD.n === 0 ? null : yD.div(xD) };
      }, (v) => v.p + v.q !== 0 && v.a.mul(v.p * v.p).isInt && v.a.mul(v.q * v.q).isInt && v.a.mul(v.q * v.q).v <= 16 && v.a.mul(v.p * v.p).v <= 16 && v.n.isInt && v.m.d <= 2 && v.s !== null && v.s.d <= 3 && Math.abs(v.s.v) <= 8 && v.xD.d <= 3, 3000);
      const { a, p, q, mm, nn, m, n, xD, yD, s } = z, A = [F(p), a.mul(p * p)], B = [F(q), a.mul(q * q)], D = [xD, yD], O = [F(0), F(0)];
      onPara(a, A); onPara(a, B); onLine(m, n, A); onLine(m, n, B); onLine(m, n, D, 'ratio D'); onLine(s, 0, D, 'ratio OD');
      chkEq(areaF([O, A, D]).mul(nn), areaF([O, D, B]).mul(mm), 'ratio 面積の比');
      if (xD.cmp(p) <= 0 || xD.cmp(q) >= 0) throw new Error('D が線分 AB 上にない');
      const x0 = p - 1.4, x1 = q + 1.4, y1 = Math.max(A[1].v, B[1].v) + 1.5, [c, cy] = cellFor(x1 - x0, y1 + 1.4, 200, 200);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: -1.4, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(m, n), e: feL(m, n) }, { f: linF(s, 0), e: feL(s, 0), ans: true, dash: true }],
        polys: [{ p: [[0, 0], [p, A[1].v], [q, B[1].v]] }],
        dots: [{ x: p, y: A[1].v, l: 'A' }, { x: q, y: B[1].v, l: 'B' }, { x: xD.v, y: yD.v, l: 'D', ans: true }] });
      return { q: `右の図のように，関数 $${yx2(a)}$ のグラフ上に 2 点 A，B があり，A，B の $x$ 座標はそれぞれ $${p}$，$${q}$ です。原点 O を通る直線が線分 AB と点 D で交わり，△OAD と △ODB の面積の比が ${mm}：${nn} になるとき，直線 OD の式を求めなさい。`, fig,
        a: `$${yLin(s, 0)}$`,
        e: `【考え方】△OAD と △ODB は，O から直線 AB までの高さが共通だから，面積の比は底辺 AD：DB に等しい。D は AB 上の点だから，AD：DB は $x$ 座標の差の比。\nA の $x$ 座標は $${p}$，B の $x$ 座標は $${q}$。D の $x$ 座標を $t$ とすると $(t-${txp(F(p))}):(${q}-t)=${mm}:${nn}$\n$${nn === 1 ? '' : nn}(t-${txp(F(p))})=${mm === 1 ? '' : mm}(${q}-t)$ より $t=${tx(xD)}$\n直線 AB は $${yLin(m, n)}$ だから，D の $y$ 座標は $${tx(m)}\\times ${txp(xD)}${sgn(n)}=${tx(yD)}$ で D$${ptx(xD, yD)}$\n直線 OD は原点を通るから $y=sx$ とおくと，$${tx(yD)}=s\\times ${txp(xD)}$ より $s=${tx(s)}$\nよって $y=${polyTx([[s, 'x']])}$` };
    } });

  /* ---- △OAP の面積が S になる放物線上の点 P（場合分けで 2 つまたは 4 つ） ---- */
  /* |p|＝P，外側の解 rr（整数），g＝rr(rr−P)。内側の t² − P t + g＝0 は P²＞4g のときだけ解をもつ（無理数のこともある） */
  const AREAPTS = (() => {
    const out = [];
    for (let P = 2; P <= 7; P++) for (let rr = P + 1; rr <= P + 3; rr++) out.push({ P, rr, g: rr * (rr - P), inner: P * P > 4 * rr * (rr - P) });
    return out;
  })();
  T({ id: 'kansu2_x_ex_area_pts', unit: 'kansu2', level: 4, sub: 'nyushi', name: '△OAP の面積が決まった値になる放物線上の点 P（場合分け）',
    kw: '入試 関数 y=ax^2 三角形 面積 放物線上の点 すべて 場合分け y軸に平行な線分 二次方程式', instr: Q, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const four = r.chance(0.5);
      const z = tryUntil(() => {
        const c = r.pick(AREAPTS.filter((v) => v.inner === four)), sg = r.sign(), a = r.pick([F(1), F(1, 2), F(1, 3), F(1, 4), F(2)]);
        return Object.assign({ a, sg, p: sg * c.P, S: a.mul(c.P * c.g).div(2) }, c);
      }, (v) => v.S.isInt && v.a.mul(v.rr * v.rr).v <= 20 && v.a.mul(v.p * v.p).isInt, 2000);
      const { a, p, S, g, P, rr, inner } = z, sg = z.sg;
      /* 解：t² − p t − g＝0（直線 OA の上側。整数），t² − p t ＋ g＝0（下側。O と A の間。inner のときだけ） */
      const outs = [sg * rr, p - sg * rr].sort((u, v) => u - v), IN = inner ? rootsTx(p, g) : null;
      outs.forEach((t) => chkEq(t * t - p * t, g, 'area_pts 外'));
      const A = [p, a.mul(p * p)], area = (t) => Math.abs(p * a.v * t * t - t * A[1].v) / 2;
      const allv = outs.concat(IN ? IN.v : []);
      allv.forEach((t) => { if (Math.abs(area(t) - S.v) > 1e-9) throw new Error('area_pts 面積'); });
      outs.forEach((t) => chkEq(areaF([[0, 0], A, [t, a.mul(t * t)]]), S, 'area_pts 外 面積'));
      /* ほかに解がないこと：△OAP は t の区間ごとに単調なので，細かく調べて S をまたぐ所の数を数える */
      let cross = 0;
      for (let i = -4000; i < 4000; i++) { const t0 = i / 200 + 1e-7, t1 = (i + 1) / 200 + 1e-7; if ((area(t0) - S.v) * (area(t1) - S.v) < 0) cross++; }
      chkEq(cross, allv.length, 'area_pts 解の個数');
      if (!inner && p * p - 4 * g >= 0) throw new Error('内側に解がある');
      const sols = allv.slice().sort((u, v) => u - v);
      const solTx = [...outs.map((t) => ({ v: t, t: String(t) })), ...(IN ? IN.v.map((v, i) => ({ v, t: IN.tx[i] })) : [])].sort((u, w) => u.v - w.v).map((u) => u.t);
      const xs = sols.concat([p, 0]), x0 = Math.min(...xs) - 1.2, x1 = Math.max(...xs) + 1.2, y1 = Math.max(...sols.map((t) => a.v * t * t), A[1].v) + 1.5;
      const [c, cy] = cellFor(x1 - x0, y1 + 1.2, 220, 200);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: -1.2, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }], segs: [{ a: [0, 0], b: [p, A[1].v] }],
        dots: [{ x: p, y: A[1].v, l: 'A' }].concat(sols.map((t) => ({ x: t, y: a.v * t * t, l: '', ans: true }))) });
      const pa = a.mul(p);
      return { q: `右の図のように，関数 $${yx2(a)}$ のグラフ上に点 A があり，A の $x$ 座標は $${p}$ です。このグラフ上に，O，A と異なる点 P をとり，△OAP の面積が ${tx(S)} cm² になるようにします。点 P の $x$ 座標をすべて求めなさい。ただし，座標の 1 目もりを 1 cm とします。`, fig,
        a: `$${solTx.join('$，$')}$`,
        e: `【考え方】P$(t,\\ ${polyTx([[a, 't^{2}']])})$ とおく。P を通り $y$ 軸に平行な直線と直線 OA の交点を Q とし，PQ を底辺として △OAP の面積を $t$ の式で表す。\n直線 OA は $${yLin(pa, 0)}$ だから Q$(t,\\ ${polyTx([[pa, 't']])})$。O と A の $x$ 座標の差 ${P} を高さとみて △OAP $=\\frac{1}{2}\\times \\mathrm{PQ}\\times ${P}=${tx(S)}$ より PQ $=${tx(S.mul(2).div(P))}$\n`
          + `(ア) P が直線 OA より上にあるとき，PQ $=${polyTx([[a, 't^{2}'], [pa.neg(), 't']])}$ だから $${polyTx([[a, 't^{2}'], [pa.neg(), 't']])}=${tx(S.mul(2).div(P))}$，整理して $${polyTx([[1, 't^{2}'], [-p, 't']], -g)}=0$ より $t=${outs.join(',\\ ')}$\n`
          + `(イ) P が直線 OA より下にあるとき，PQ $=${polyTx([[pa, 't'], [a.neg(), 't^{2}']])}$ だから $${polyTx([[pa, 't'], [a.neg(), 't^{2}']])}=${tx(S.mul(2).div(P))}$，整理して $${polyTx([[1, 't^{2}'], [-p, 't']], g)}=0$` + (IN ? `\n解の公式で解いて $t=${IN.tx.join(',\\ ')}$（どちらも O と A の間にあり，条件に合う）` : `\nこの式は，解の公式の根号の中が $${p * p}-${4 * g}=${p * p - 4 * g}<0$ となるので解がない`)
          + `\n(ア)，(イ) をあわせて $${solTx.join('$，$')}$` };
    } });

  /* ---- △PAB＝△OAB となる放物線上の点 P をすべて（等積変形・平行線は 2 本） ---- */
  /* x² - S x + Pq = 0 の解（S，Pq は整数）の TeX と値 */
  const rootsTx = (S, Pq) => {
    const D = S * S - 4 * Pq; if (D <= 0) throw new Error('解が 2 つない');
    const [k, m] = sqSimp(D);
    if (m === 1) { const u = F(S - k, 2), v = F(S + k, 2); return { tx: [tx(u), tx(v)], v: [u.v, v.v], rat: [u, v] }; }
    const val = [(S - Math.sqrt(D)) / 2, (S + Math.sqrt(D)) / 2];
    const sq = (k === 1 ? '' : k) + `\\sqrt{${m}}`;
    if (S % 2 === 0 && k % 2 === 0) { const h = S / 2, kk = k / 2, s2 = (kk === 1 ? '' : kk) + `\\sqrt{${m}}`; return { tx: [h === 0 ? `-${s2}` : `${h}-${s2}`, h === 0 ? s2 : `${h}+${s2}`], v: val }; }
    return { tx: [`\\frac{${S === 0 ? '' : S}-${sq}}{2}`, `\\frac{${S === 0 ? '' : S}+${sq}}{2}`], v: val };
  };
  T({ id: 'kansu2_x_ex_b_allpts', kind: 'block', unit: 'kansu2', level: 4, sub: 'nyushi', name: '△PAB＝△OAB となる放物線上の点をすべて求める（平行線 2 本）',
    kw: '入試 関数 y=ax^2 等積変形 平行線 三角形 面積 等しい 放物線上の点 すべて 解の公式',
    gen(r) {
      const z = tryUntil(() => {
        const a = r.pick([F(1), F(1, 2), F(1, 4), F(1, 3)]), p = -r.int(1, 4), q = r.int(1, 4);
        const R = rootsTx(p + q, 2 * p * q);
        return { a, p, q, m: a.mul(p + q), n: a.mul(-p * q), R };
      }, (v) => v.p + v.q !== 0 && v.a.mul(v.p * v.p).isInt && v.a.mul(v.q * v.q).isInt && v.n.isInt && v.m.d <= 2 && v.a.mul(v.q * v.q).v <= 12 && v.a.mul(v.p * v.p).v <= 12
        && v.R.v.every((x) => Math.abs(x) <= 6.2 && v.a.v * x * x <= 16) && Math.abs(v.p + v.q) <= 4, 3000);
      const { a, p, q, m, n, R } = z, A = [F(p), a.mul(p * p)], B = [F(q), a.mul(q * q)], O = [F(0), F(0)], S = areaF([O, A, B]), xO = p + q;
      onPara(a, A); onPara(a, B); onLine(m, n, A); onLine(m, n, B);
      chkEq(S, n.mul(q - p).div(2), 'allpts △OAB');
      /* O を通る平行線上の点：x = p+q */
      const P1 = [F(xO), a.mul(xO * xO)]; onLine(m, 0, P1, 'allpts P1'); chkEq(areaF([P1, A, B]), S, 'allpts △P1AB');
      /* y = mx + 2n との交点：a x² = m x + 2n ⇔ x² - (p+q)x + 2pq = 0 */
      chkEq(m.div(a), p + q, 'allpts 係数1'); chkEq(n.mul(2).div(a).neg(), 2 * p * q, 'allpts 係数2');
      const Sv = S.v;
      R.v.forEach((x) => { const y = a.v * x * x; if (Math.abs(y - (m.v * x + 2 * n.v)) > 1e-9) throw new Error('allpts 直線上でない'); const ar = Math.abs((A[0].v - x) * (B[1].v - y) - (B[0].v - x) * (A[1].v - y)) / 2; if (Math.abs(ar - Sv) > 1e-9) throw new Error('allpts 面積'); });
      if (R.rat) R.rat.forEach((x) => chkEq(areaF([[x, a.mul(x.mul(x))], A, B]), S, 'allpts △PAB 有理数'));
      const allx = [xO].concat(R.v), x0 = Math.min(p, ...allx, 0) - 1.2, x1 = Math.max(q, ...allx, 0) + 1.2, y1 = Math.max(A[1].v, B[1].v, ...allx.map((x) => a.v * x * x), 2 * n.v) + 1.5;
      const [c, cy] = cellFor(x1 - x0, y1 + 1.2, 220, 220);
      const fig = cfig({ xmin: x0, xmax: x1, ymin: -1.2, ymax: y1, cell: c, cellY: cy,
        curves: [{ f: paraF(a), e: feP(a) }, { f: linF(m, n), e: feL(m, n) }, { f: linF(m, 0), e: feL(m, 0), ans: true, dash: true }, { f: linF(m, n.mul(2)), e: feL(m, n.mul(2)), ans: true, dash: true }],
        polys: [{ p: [[0, 0], [p, A[1].v], [q, B[1].v]] }],
        dots: [{ x: p, y: A[1].v, l: 'A' }, { x: q, y: B[1].v, l: 'B' }, { x: 0, y: n.v, l: 'C' }].concat(allx.map((x) => ({ x, y: a.v * x * x, l: '', ans: true }))) });
      const xsT = [{ v: xO, t: String(xO) }, { v: R.v[0], t: R.tx[0] }, { v: R.v[1], t: R.tx[1] }].sort((u, w) => u.v - w.v).map((u) => u.t);
      return {
        instr: `右の図のように，関数 $${yx2(a)}$ のグラフ上に 2 点 A，B があり，A，B の $x$ 座標はそれぞれ $${p}$，$${q}$ です。直線 AB と $y$ 軸との交点を C とします。O は原点で，座標の 1 目もりを 1 cm とします。`, fig,
        items: [
          { q: '直線 AB の式を求めなさい。', a: `$${yLin(m, n)}$`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】放物線の式から A，B の座標を求め，傾き，切片の順に直線の式を求める。\nA：$y=${tx(a)}\\times ${txp(F(p))}^{2}=${tx(A[1])}$，B：$y=${tx(a)}\\times ${q}^{2}=${tx(B[1])}$ より A$${ptx(p, A[1])}$，B$${ptx(q, B[1])}$\n傾きは $\\frac{${tx(B[1])}-${txp(A[1])}}{${q}-${txp(F(p))}}=${tx(m)}$\n$y=${polyTx([[m, 'x']])}+b$ に A の座標を代入して $${tx(A[1])}=${tx(m)}\\times ${txp(F(p))}+b$ より $b=${tx(n)}$\nよって $y=${polyTx([[m, 'x']], n)}$` },
          { q: '△OAB の面積を求めなさい。', a: `$${tx(S)}$ cm²`, sp: 14, pts: 4, lv: 3,
            e: `【考え方】$y$ 軸で △OAB を △OAC と △OBC に分け，OC を底辺として面積を求める。\n直線 AB の切片より C$(0,\\ ${tx(n)})$ で，OC $=${tx(n)}$ cm\n高さは，△OAC が ${-p} cm（A の $x$ 座標の絶対値），△OBC が ${q} cm\n△OAB＝△OAC＋△OBC $=\\frac{1}{2}\\times ${tx(n)}\\times ${-p}+\\frac{1}{2}\\times ${tx(n)}\\times ${q}=${tx(S)}$` },
          { q: 'グラフ上に O と異なる点 P をとり，△PAB の面積が △OAB の面積と等しくなるようにします。このような点 P の $x$ 座標をすべて求めなさい。', a: `$${xsT.join('$，$')}$`, sp: 30, pts: 6, lv: 4,
            e: `【考え方】AB を共通の底辺とみると，P が O と AB から等しい距離にある，AB に平行な直線上にあればよい。そのような直線は 2 本ある。\n(ア) O を通り AB に平行な直線 $${yLin(m, 0)}$\n(イ) AB について (ア) と反対側で，AB からの距離が等しい直線。C$(0,\\ ${tx(n)})$ から OC と同じ長さだけ上の点 E$(0,\\ ${tx(n.mul(2))})$ を通る直線 $${yLin(m, n.mul(2))}$\n(ア) と放物線：$${cx2(a)}=${polyTx([[m, 'x']])}$${a.eq(1) ? '' : `${dv(a)}$x^{2}=${polyTx([[p + q, 'x']])}$`}，$x(${polyTx([[1, 'x']], -(p + q))})=0$ で $x=0,\\ ${xO}$。$x=0$ は O だから $x=${xO}$\n(イ) と放物線：$${cx2(a)}=${polyTx([[m, 'x']], n.mul(2))}$ を整理して $${polyTx([[1, 'x^{2}'], [-(p + q), 'x']], 2 * p * q)}=0$，${R.rat ? 'これを解いて' : '解の公式より'} $x=${R.tx[0]},\\ ${R.tx[1]}$\n以上 3 つの $x$ 座標が答え。` },
        ],
      };
    } });
})();
