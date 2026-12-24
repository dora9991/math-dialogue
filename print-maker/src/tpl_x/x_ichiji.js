/* ================================================================
   中2　一次関数 — 追加の問題（基本・標準・応用・入試）
   すべてオリジナル。答えは作るときに別の計算で検算する（chkEq／throw → tryUntil が作り直す）。
   ================================================================ */
(() => {
  'use strict';
  const U = 'ichiji';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('ichiji_graph_read', [2, 2, 2]);
  setLvs('ichiji_triangle', [2, 2, 3]);
  setLvs('ichiji_water', [2, 3, 2, 2]);
  setLvs('ichiji_spring', [2, 2, 2]);
  setLvs('ichiji_walk', [2, 3, 3]);
  setLvs('ichiji_ex_move', [3, 4, 4, 3]);
  setLvs('ichiji_ex_equal_area', [2, 3, 4]);
  setLvs('ichiji_ex_fee', [2, 3, 4]);
  setLvs('ichiji_ex_bus', [2, 2, 3, 4]);

  /* ---- 小さな道具 ---- */
  const ytx = (a, b) => c2Ytx(F(a), F(b));
  const fe = (a, b) => c2Fe(F(a), F(b));
  const pt = (x, y) => c2Pt(F(x), F(y));
  const val = (a, b, x) => F(a).mul(F(x)).add(F(b));
  /* 2 点を通る直線 {a, b} */
  const line2 = (P, Q) => { const a = F(Q[1]).sub(F(P[1])).div(F(Q[0]).sub(F(P[0]))); return { a, b: F(P[1]).sub(a.mul(F(P[0]))) }; };
  /* 「ax+3」のような，文字をふくむ係数の式 */
  const ltx = (v, k) => polyTx([[F(1), v]], F(k));
  /* 座標平面の点の名前を，向き（度・数学の向き）を決めて置く：長さがほぼ 0 の折れ線の端に名前を付ける */
  /* k：名前をさらに遠ざける量（目もり）。名前のまん中は点から（11px＋k 目もり）の位置 */
  const labAt = (x, y, n, ang, k, sx, sy) => {
    const e = 0.004, dx = Math.cos((ang * Math.PI) / 180), dy = Math.sin((ang * Math.PI) / 180), X0 = x + (k || 0) * dx * (sx || 1), Y0 = y + (k || 0) * dy * (sy || 1);
    return { p: [[X0, Y0], [X0 - e * dx * (sx || 1), Y0 - e * dy * (sy || 1)]], open: true, n: [n, ''] };
  };
  /* 点から出る線の向き（ベクトル）のうち，いちばん広いすきまのまん中の向き（度） */
  const gapAng = (vecs) => {
    const angs = vecs.map((v) => ((Math.atan2(v[1], v[0]) * 180) / Math.PI + 360) % 360).sort((p, q) => p - q);
    let best = -1, bis = 45;
    angs.forEach((a, i) => { const b = i + 1 < angs.length ? angs[i + 1] : angs[0] + 360, g = b - a; if (g > best) { best = g; bis = (a + g / 2) % 360; } });
    return bis;
  };
  /* 直線 y=ax+b の両向き */
  const both = (a) => [[1, F(a).v], [-1, -F(a).v]];
  const absTx = (v) => tx(F(v).abs());
  const dec = (v) => decStr(F(v)) || tx(v);

  /* =================================================================
     基本（level 1）
     ================================================================= */

  /* ---- 表の空らんをうめる ---- */
  T({ id: 'ichiji_x_table', unit: U, level: 1, sub: 'kansu', name: '一次関数の表の空らんをうめる', kw: '一次関数 表 空らん 対応 x y 代入 値', instr: '次の問いに答えなさい。', sp: 14, pts: 4,
    gen(r) {
      const a = r.nz(-4, 4), b = r.nz(-6, 6), xs = r.pick([[-3, -1, 0, 2, 4], [-2, 0, 1, 3, 5], [-4, -2, 0, 1, 3], [-3, -2, 0, 2, 3], [-1, 0, 2, 3, 6], [-4, -1, 0, 1, 4]]);
      const ys = xs.map((x) => a * x + b), [i1, i2, ix] = r.sample([0, 1, 2, 3, 4], 3), KANA = ['ア', 'イ', 'ウ'];
      const xr = ['$x$'], yr = ['$y$'], ans = [], how = [];
      let k = 0;
      xs.forEach((x, i) => {
        if (i === ix) {
          const L = KANA[k++]; xr.push(L); yr.push(`$${ys[i]}$`);
          const xx = F(ys[i] - b, a); chkEq(xx, x, 'table x');
          ans.push(`${L} $${x}$`); how.push(`${L}：$y=${ys[i]}$ だから，$${ys[i]}=${polyTx([[a, 'x']], b)}$ を解いて $x=${x}$`);
        } else if (i === i1 || i === i2) {
          const L = KANA[k++]; xr.push(`$${x}$`); yr.push(L); ans.push(`${L} $${a * x + b}$`); how.push(`${L}：$x=${x}$ を代入して $y=${txp(a)}\\times ${txp(x)}${b < 0 ? '' : '+'}${b}=${a * x + b}$`);
        } else { xr.push(`$${x}$`); yr.push(`$${ys[i]}$`); }
      });
      return { q: `一次関数 $${ytx(a, b)}$ について，$x$ と $y$ の値の関係を次の表に表しました。表のア〜ウにあてはまる数を求めなさい。`,
        fig: { t: 'table', p: { rows: [xr, yr] } },
        a: `${ans.join('，')}`,
        e: `【考え方】表の $x$ と $y$ の組は，どれも $${ytx(a, b)}$ をみたす。$y$ の空らんは $x$ の値を式に代入し，$x$ の空らんは $y$ の値を代入して方程式を解く。\n${how.join('\n')}\nよって ${ans.join('，')}` };
    } });

  /* ---- 傾き・切片・平行移動から式を書く ---- */
  T({ id: 'ichiji_x_basic_eq', unit: U, level: 1, sub: 'shiki', name: '傾きと切片・平行移動から式を書く', kw: '一次関数 式 傾き 切片 平行移動 y=ax 変化の割合', instr: '次の問いに答えなさい。', sp: 8, pts: 3,
    gen(r) {
      const a = r.chance(0.7) ? F(r.nz(-5, 5)) : F(r.sign() * r.pick([1, 2, 3, 5]), r.pick([2, 3, 4]));
      const b = F(r.nz(-8, 8)), kind = r.int(1, 4), ans = `$${ytx(a, b)}$`;
      if (a.isInt && Math.abs(a.v) === 0) throw new Error('a');
      if (kind === 1) return { q: `傾きが $${tx(a)}$，切片が $${tx(b)}$ である直線の式を求めなさい。`, a: ans, e: `【考え方】$y=ax+b$ では，$a$ が傾き，$b$ が切片である。\n傾きが $${tx(a)}$，切片が $${tx(b)}$ だから\n$${ytx(a, b)}$` };
      if (kind === 2) return { q: `$y=${polyTx([[a, 'x']])}$ のグラフを，$y$ 軸の${b.n > 0 ? '正' : '負'}の向きに ${absTx(b)} だけ平行移動したグラフの式を求めなさい。`, a: ans, e: `【考え方】$y$ 軸の向きに平行移動しても傾きは変わらず，切片だけが移動した分だけ変わる。\n$y=${polyTx([[a, 'x']])}$ の切片は 0 で，$y$ 軸の${b.n > 0 ? '正' : '負'}の向きに ${absTx(b)} 動かすから，切片は $${tx(b)}$\n傾きは $${tx(a)}$ のままだから\n$${ytx(a, b)}$` };
      if (kind === 3) return { q: `変化の割合が $${tx(a)}$ で，$x=0$ のとき $y=${tx(b)}$ である一次関数の式を求めなさい。`, a: ans, e: `【考え方】一次関数 $y=ax+b$ では，変化の割合は $a$ に等しく，$x=0$ のときの $y$ の値が $b$ である。\n変化の割合が $${tx(a)}$ だから $a=${tx(a)}$\n$x=0$ のとき $y=${tx(b)}$ だから $b=${tx(b)}$\nよって ${ans}` };
      return { q: `グラフが点 $${pt(0, b)}$ を通り，傾きが $${tx(a)}$ である直線の式を求めなさい。`, a: ans, e: `【考え方】$y$ 軸上の点を通るとき，その点の $y$ 座標が切片になる。\n点 $${pt(0, b)}$ は $y$ 軸上の点だから，切片は $${tx(b)}$\n傾きが $${tx(a)}$ だから\n$${ytx(a, b)}$` };
    } });

  /* ---- グラフ上の点の座標 ---- */
  T({ id: 'ichiji_x_point_on', unit: U, level: 1, sub: 'kansu', name: 'グラフ上の点の座標を求める', kw: '一次関数 グラフ 点 座標 代入 通る', instr: '次の問いに答えなさい。', sp: 12, pts: 4,
    gen(r) {
      const o = tryUntil(() => {
        const d = r.pick([1, 1, 1, 2]), a = F(r.nz(-4, 4), d), b = r.nz(-7, 7), p = d * r.nz(-4, 4), t = d * r.nz(-5, 5);
        return { a, b, p, t, s: val(a, b, p), q: val(a, b, t) };
      }, (z) => z.p !== z.t && !z.a.eq(0) && Math.abs(z.s.v) <= 20 && Math.abs(z.q.v) <= 20);
      const { a, b, p, t, s, q } = o;
      chkEq(F(q).sub(b).div(a), t, 'point_on');
      return { q: `一次関数 $${ytx(a, b)}$ のグラフ上に，2 点 A$(${p},\\ s)$，B$(t,\\ ${tx(q)})$ があります。$s$，$t$ の値を求めなさい。`,
        a: `$s=${tx(s)}$，$t=${t}$`,
        e: `【考え方】グラフ上の点の座標は，直線の式をみたす。$x$ の値から $y$，$y$ の値から $x$ を求める。\n点 A は $x=${p}$ だから，$y=${polyTx([[a, 'x']], b)}$ に代入して $s=${tx(s)}$\n点 B は $y=${tx(q)}$ だから，$${tx(q)}=${polyTx([[a, 'x']], b)}$ を解いて $t=${t}$\nよって $s=${tx(s)}$，$t=${t}$` };
    } });

  /* =================================================================
     標準（level 2）
     ================================================================= */

  /* ---- 切片・軸との交点から式を求める ---- */
  T({ id: 'ichiji_x_eq_axes', unit: U, level: 2, sub: 'shiki', name: '切片や軸との交点から直線の式を求める', kw: '一次関数 式を求める 切片 x軸 y軸 交点 通る', instr: '次の問いに答えなさい。', sp: 16, pts: 4,
    gen(r) {
      const kind = r.int(1, 4);
      const o = tryUntil(() => {
        const a = F(r.nz(-4, 4), r.pick([1, 1, 2, 3])), b = F(r.nz(-6, 6)), c = b.neg().div(a), p = a.d * r.nz(-3, 3);
        return { a, b, c, p, q: val(a, b, p) };
      }, (z) => (kind === 2 || kind === 4 ? z.c.isInt && Math.abs(z.c.v) <= 8 : true) && Math.abs(z.q.v) <= 12);
      const { a, b, c, p, q } = o, ans = `$${ytx(a, b)}$`, ax = polyTx([[a, 'x']]);
      if (kind === 1) {
        chkEq(q.sub(b).div(p), a, 'k1');
        return { q: `切片が $${tx(b)}$ で，点 $${pt(p, q)}$ を通る直線の式を求めなさい。`, a: ans, e: `【考え方】切片がわかっているから $y=ax+b$ の $b$ に入れ，通る点の座標を代入して $a$ を求める。\n切片が $${tx(b)}$ だから，$y=ax${b.n < 0 ? '' : '+'}${tx(b)}$ とおける。\n点 $${pt(p, q)}$ を通るから，$x=${p}$，$y=${tx(q)}$ を代入して\n$${tx(q)}=${polyTx([[F(p), 'a']], b)}$ より $a=${tx(a)}$\nよって ${ans}` };
      }
      if (kind === 2) {
        chkEq(F(0).sub(b).div(c), a, 'k2');
        return { q: `$x$ 軸と点 $${pt(c, 0)}$ で交わり，$y$ 軸と点 $${pt(0, b)}$ で交わる直線の式を求めなさい。`, a: ans, e: `【考え方】$y$ 軸との交点の $y$ 座標が切片。傾きは 2 点 $${pt(0, b)}$，$${pt(c, 0)}$ の座標から求める。\n切片は $${tx(b)}$\n傾きは $\\frac{0-${txp(b)}}{${tx(c)}-0}=${tx(a)}$\nよって ${ans}` };
      }
      if (kind === 3) {
        const m = tryUntil(() => F(r.nz(-4, 4)), (v) => !v.eq(a));
        return { q: `点 $${pt(p, q)}$ を通り，直線 $${ytx(m, b)}$ と $y$ 軸上で交わる直線の式を求めなさい。`, a: ans, e: `【考え方】$y$ 軸上で交わるから，2 つの直線の切片は等しい。直線 $${ytx(m, b)}$ の切片は $${tx(b)}$ だから，求める直線の切片も $${tx(b)}$。\n$y=ax${b.n < 0 ? '' : '+'}${tx(b)}$ に点 $${pt(p, q)}$ の座標 $x=${p}$，$y=${tx(q)}$ を代入して\n$${tx(q)}=${polyTx([[F(p), 'a']], b)}$ より $a=${tx(a)}$\nよって ${ans}` };
      }
      const m = tryUntil(() => F(r.nz(-3, 3)), (v) => !v.eq(a) && Math.abs(v.mul(c).v) <= 12), k = m.mul(c).neg();
      if (k.eq(0)) throw new Error('k');
      chkEq(val(m, k, c), 0, 'k4');
      return { q: `傾きが $${tx(a)}$ で，直線 $${ytx(m, k)}$ と $x$ 軸上で交わる直線の式を求めなさい。`, a: ans, e: `【考え方】$x$ 軸上で交わる点の $y$ 座標は 0。直線 $${ytx(m, k)}$ で $y=0$ として，$x$ 座標を求める。\n$0=${polyTx([[m, 'x']], k)}$ より $x=${tx(c)}$ だから，交点は $${pt(c, 0)}$\n$y=${ax}+b$ がこの点を通るから，$x=${tx(c)}$，$y=0$ を代入して $b=${tx(b)}$\nよって ${ans}` };
    } });

  /* ---- グラフから y=k，x=h，y=ax+b を読む ---- */
  T({ id: 'ichiji_x_eq_hv', unit: U, level: 2, sub: 'graph', name: 'グラフから式を読む（x 軸・y 軸に平行な直線をふくむ）', kw: '二元一次方程式 グラフ y=k x=h 軸に平行 式 読みとる', instr: '次の問いに答えなさい。', sp: 12, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ k: r.nz(-5, 5), h: r.nz(-5, 5), L: c2LatLine(r) }), (z) => z.L.b !== z.k && Math.abs(z.L.a.v * z.h + z.L.b - z.k) > 0.5);
      const { k, h, L } = o;
      /* 名前は自分の直線のすぐそばに：ほかの直線・目もりの数字（軸の下と左）・ほかの名前からいちばん遠い場所を選ぶ */
      const lines = [{ t: 'h', v: k }, { t: 'v', v: h }, { t: 's', a: L.a.v, b: L.b }];
      const dl = (P, M) => (M.t === 'h' ? Math.abs(P[1] - M.v) : M.t === 'v' ? Math.abs(P[0] - M.v) : Math.abs(M.a * P[0] - P[1] + M.b) / Math.hypot(M.a, 1));
      const band = (v, lo, hi) => (v < lo ? lo - v : v > hi ? v - hi : 0);
      const used = [], labs = [];
      lines.forEach((M, i2) => {
        let best = null;
        for (let t = -5.5; t <= 5.5; t += 0.25) {
          const base = M.t === 'h' ? [t, M.v] : M.t === 'v' ? [M.v, t] : [t, M.a * t + M.b];
          if (Math.abs(base[1]) > 5.6) continue;
          const nn = M.t === 'h' ? [0, 1] : M.t === 'v' ? [1, 0] : [-M.a / Math.hypot(M.a, 1), 1 / Math.hypot(M.a, 1)];
          [1, -1].forEach((sg) => {
            const C = [base[0] + sg * nn[0] * 0.85, base[1] + sg * nn[1] * 0.85];
            if (Math.abs(C[0]) > 5.5 || Math.abs(C[1]) > 5.5) return;
            const sc = Math.min(...lines.filter((_, j2) => j2 !== i2).map((Q) => dl(C, Q)), band(C[1], -1.2, 0.35), band(C[0], -1.3, 0.35), ...used.map((Q) => Math.hypot(C[0] - Q[0], C[1] - Q[1]) / 1.3));
            if (!best || sc > best.sc + 1e-9) best = { sc, base, ang: (Math.atan2(sg * nn[1], sg * nn[0]) * 180) / Math.PI, C };
          });
        }
        used.push(best.C); labs.push(best);
      });
      if (labs.some((z) => z.sc < 0.55)) throw new Error('hv label');
      const NM = ['①', '②', '③'];
      return { q: '右の図の直線 ①，②，③ の式を，それぞれ求めなさい。',
        fig: { t: 'coord', p: c2Plane({ fns: [{ l: '', e: `${k}` }, { l: '', e: `x=${h}` }, { l: '', e: fe(L.a, L.b) }], polys: labs.map((z, i2) => labAt(z.base[0], z.base[1], NM[i2], z.ang, 0.3)) }) },
        a: `① $y=${k}$，② $x=${h}$，③ $${ytx(L.a, L.b)}$`,
        e: `【考え方】$x$ 軸に平行な直線は $y=k$，$y$ 軸に平行な直線は $x=h$ の形。ふつうの斜めの直線は，切片と傾きを読みとって $y=ax+b$ にする。\n1 つ目：$x$ 軸に平行で，$y$ 軸と点 $${pt(0, k)}$ で交わる（$y$ 座標がつねに $${k}$）から $y=${k}$\n2 つ目：$y$ 軸に平行で，$x$ 軸と点 $${pt(h, 0)}$ で交わる（$x$ 座標がつねに $${h}$）から $x=${h}$\n3 つ目：$y$ 軸との交点が $${pt(0, L.b)}$ で切片は $${L.b}$。右へ ${L.d} 進むと${L.n > 0 ? '上' : '下'}へ ${Math.abs(L.n)} 進むから，傾きは $${tx(L.a)}$ で $${ytx(L.a, L.b)}$\nよって 1 つ目 $y=${k}$，2 つ目 $x=${h}$，3 つ目 $${ytx(L.a, L.b)}$` };
    } });

  /* ---- 交点の条件から係数を求める ---- */
  T({ id: 'ichiji_x_param', unit: U, level: 2, sub: 'graph', name: '2 直線の交点の条件から係数を求める', kw: '一次関数 交点 係数 a の値 2直線 x軸上で交わる', instr: '次の問いに答えなさい。', sp: 16, pts: 5,
    gen(r) {
      const kind = r.int(1, 3);
      const o = tryUntil(() => {
        const m = F(r.nz(-3, 3), r.pick([1, 1, 2])), n = r.nz(-6, 6), p = kind === 3 ? F(-n).div(m) : F(m.d * r.nz(-3, 3));
        const k = val(m, n, p), b1 = r.nz(-6, 6), a = k.sub(b1).div(p), s = F(r.nz(-3, 3)), c = k.sub(s.mul(p));
        return { m, n, p: F(p), k, b1, a, s, c };
      }, (z) => !z.p.eq(0) && z.p.isInt && Math.abs(z.p.v) <= 6 && Math.abs(z.k.v) <= 12 && !z.a.eq(0) && !z.a.eq(z.m) && z.a.d <= 3 && Math.abs(z.a.v) <= 6 && !z.s.eq(z.m) && !z.c.eq(0) && Math.abs(z.c.v) <= 12 && (kind !== 3 || z.k.eq(0)));
      const { m, n, p, k, b1, a, s, c } = o, l2 = `$${ytx(m, n)}$`;
      if (kind === 1) {
        chkEq(val(a, b1, p), val(m, n, p), 'p1');
        return { q: `2 直線 $y=${ltx('ax', b1)}$，${l2} が点 $(${tx(p)},\\ k)$ で交わるとき，$a$，$k$ の値を求めなさい。`,
          a: `$a=${tx(a)}$，$k=${tx(k)}$`,
          e: `【考え方】交点は 2 直線の両方の上にある。係数がわかっている直線に $x$ の値を代入して $k$ を求め，その点の座標をもう一方の式に代入して $a$ を求める。\n点 $(${tx(p)},\\ k)$ は ${l2} 上にあるから，$x=${tx(p)}$ を代入して $k=${tx(k)}$\n交点は $(${tx(p)},\\ ${tx(k)})$ だから，$y=${ltx('ax', b1)}$ に $x=${tx(p)}$，$y=${tx(k)}$ を代入して\n$${tx(k)}=${polyTx([[p, 'a']], b1)}$ より $a=${tx(a)}$\nよって $a=${tx(a)}$，$k=${tx(k)}$` };
      }
      if (kind === 2) {
        chkEq(val(s, c, p), val(m, n, p), 'p2');
        return { q: `2 直線 $y=${polyTx([[s, 'x']])}+b$，${l2} が点 $(${tx(p)},\\ k)$ で交わるとき，$b$，$k$ の値を求めなさい。`,
          a: `$b=${tx(c)}$，$k=${tx(k)}$`,
          e: `【考え方】交点は 2 直線の両方の上にある。係数がわかっている直線に $x$ の値を代入して $k$ を求め，その点の座標をもう一方の式に代入して $b$ を求める。\n点 $(${tx(p)},\\ k)$ は ${l2} 上にあるから，$x=${tx(p)}$ を代入して $k=${tx(k)}$\n交点は $(${tx(p)},\\ ${tx(k)})$ だから，$y=${polyTx([[s, 'x']])}+b$ に $x=${tx(p)}$，$y=${tx(k)}$ を代入して\n$${tx(k)}=${tx(s.mul(p))}+b$ より $b=${tx(c)}$\nよって $b=${tx(c)}$，$k=${tx(k)}$` };
      }
      chkEq(val(a, b1, p), 0, 'p3');
      return { q: `2 直線 $y=${ltx('ax', b1)}$，${l2} が $x$ 軸上で交わるとき，$a$ の値を求めなさい。`,
        a: `$a=${tx(a)}$`,
        e: `【考え方】$x$ 軸上の点は $y=0$。まず ${l2} と $x$ 軸の交点を求め，その点を $y=${ltx('ax', b1)}$ も通ることから $a$ を求める。\n${l2} で $y=0$ とすると $0=${polyTx([[m, 'x']], n)}$ より $x=${tx(p)}$ だから，交点は $${pt(p, 0)}$\n$y=${ltx('ax', b1)}$ に $x=${tx(p)}$，$y=0$ を代入して\n$0=${polyTx([[p, 'a']], b1)}$ より $a=${tx(a)}$\nよって $a=${tx(a)}$` };
    } });

  /* =================================================================
     応用（level 3）：小問
     ================================================================= */

  /* ---- 3 点が一直線上にある ---- */
  T({ id: 'ichiji_x_collinear', unit: U, level: 3, sub: 'shiki', name: '3 点が一直線上にあるときの値', kw: '一次関数 3点 一直線上 傾き 等しい 文字', instr: '次の問いに答えなさい。', sp: 20, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const dd = r.pick([1, 1, 2]), m = F(r.nz(-3, 3), dd), x1 = r.int(-4, 0), x2 = x1 + dd * r.int(1, 2), x3 = x2 + dd * r.int(1, 3), y2 = r.int(-4, 6);
        const a = F(y2).sub(m.mul(x2 - x1)), k = r.pick([2, 3, -1, -2]), y3 = F(y2).add(m.mul(x3 - x2)), c = y3.sub(a.mul(k));
        return { m, x1, x2, x3, y2, a, k, c };
      }, (z) => z.a.isInt && !z.a.eq(0) && Math.abs(z.a.v) <= 8 && z.c.isInt && Math.abs(z.c.v) <= 12 && -(z.x3 - z.x2) - z.k * (z.x2 - z.x1) !== 0 && z.x1 !== 0);
      const { x1, x2, x3, y2, a, k, c } = o, d1 = x2 - x1, d2 = x3 - x2, cy = polyTx([[F(k), 'a']], c);
      /* 検算：(y2-a)·d2 = (ka+c-y2)·d1 を a について解く */
      const coef = -d2 - k * d1, rhs = c.sub(y2).mul(d1).sub(F(y2).mul(d2));
      chkEq(rhs.div(coef), a, 'collinear');
      return { q: `3 点 A$(${x1},\\ a)$，B$(${x2},\\ ${y2})$，C$(${x3},\\ ${cy})$ が一直線上にあるとき，$a$ の値を求めなさい。`,
        a: `$a=${tx(a)}$`,
        e: `【考え方】3 点が一直線上にあるとき，直線 AB の傾きと直線 BC の傾きは等しい。\n直線 AB の傾きは $\\frac{${y2}-a}{${d1}}$，直線 BC の傾きは $\\frac{(${cy})-${txp(y2)}}{${d2}}$\n$\\frac{${y2}-a}{${d1}}=\\frac{(${cy})-${txp(y2)}}{${d2}}$\n${d1 * d2 === 1 ? '' : `両辺に ${d1 * d2} をかけて `}$${d2 === 1 ? `${y2}-a` : `${d2}(${y2}-a)`}=${d1 === 1 ? `${cy}-${txp(y2)}` : `${d1}(${cy}-${txp(y2)})`}$\n整理すると $${polyTx([[F(coef), 'a']])}=${tx(rhs)}$${coef === 1 ? '' : ` より $a=${tx(a)}$`}` };
    } });

  /* ---- 変域から a，b を求める ---- */
  T({ id: 'ichiji_x_range_coef', unit: U, level: 3, sub: 'shiki', name: '変域の条件から a，b の値を求める', kw: '一次関数 変域 a b 求める 傾き 正 負 逆', instr: '次の問いに答えなさい。', sp: 20, pts: 5,
    gen(r) {
      const kind = r.int(1, 2);
      const o = tryUntil(() => {
        const d = r.pick([1, 1, 2]), a = F(r.nz(-3, 3), d), b = F(r.nz(-6, 6)), p = d * r.int(-3, 0), q = p + d * r.int(2, 4);
        return { a, b, p, q, yp: val(a, b, p), yq: val(a, b, q) };
      }, (z) => z.p !== 0 && Math.abs(z.yp.v) <= 15 && Math.abs(z.yq.v) <= 15 && (kind === 1 || (z.a.n < 0 && z.p < 0 && z.q > 0)));
      const { a, b, p, q, yp, yq } = o, lo = a.n > 0 ? yp : yq, hi = a.n > 0 ? yq : yp, pos = a.n > 0;
      if (kind === 1) {
        const ln = line2(pos ? [p, lo] : [p, hi], pos ? [q, hi] : [q, lo]);
        chkEq(ln.a, a, 'rc a'); chkEq(ln.b, b, 'rc b');
        return { q: `一次関数 $y=ax+b$ で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域は $${tx(lo)}\\leqq y\\leqq ${tx(hi)}$ です。$a${pos ? '>' : '<'}0$ のとき，$a$，$b$ の値を求めなさい。`,
          a: `$a=${tx(a)}$，$b=${tx(b)}$`,
          e: `【考え方】$a${pos ? '>' : '<'}0$ のとき，$x$ が増えると $y$ は${pos ? '増える' : '減る'}。$x$ の変域の両端と $y$ の変域の両端の対応から，グラフが通る 2 点がわかる。\n$a${pos ? '>' : '<'}0$ だから，$x=${p}$ のとき $y=${tx(pos ? lo : hi)}$，$x=${q}$ のとき $y=${tx(pos ? hi : lo)}$\n2 点 $${pt(p, pos ? lo : hi)}$，$${pt(q, pos ? hi : lo)}$ を通るから，傾きは $\\frac{${tx(pos ? hi : lo)}-${txp(pos ? lo : hi)}}{${q}-${txp(p)}}=${tx(a)}$\n$y=${polyTx([[a, 'x']])}+b$ に $x=${q}$，$y=${tx(pos ? hi : lo)}$ を代入して $b=${tx(b)}$\nよって $a=${tx(a)}$，$b=${tx(b)}$` };
      }
      /* b はわかっていて a<0：x=q で最小値 */
      chkEq(yq.sub(b).div(q), a, 'rc2');
      return { q: `一次関数 $y=${ltx('ax', b)}$（$a<0$）で，$x$ の変域が $${p}\\leqq x\\leqq ${q}$ のとき，$y$ の変域は $${tx(yq)}\\leqq y\\leqq c$ です。$a$，$c$ の値を求めなさい。`,
        a: `$a=${tx(a)}$，$c=${tx(yp)}$`,
        e: `【考え方】$a<0$ のとき，$x$ が増えると $y$ は減る。だから $x$ が最大の $${q}$ のとき $y$ は最小，$x$ が最小の $${p}$ のとき $y$ は最大になる。\n$x=${q}$ のとき $y=${tx(yq)}$ だから，$${tx(yq)}=${polyTx([[F(q), 'a']], b)}$ より $a=${tx(a)}$\n$x=${p}$ のとき $y$ は最大の $c$ になるから，$c=${tx(a)}\\times ${txp(p)}${b.n < 0 ? '' : '+'}${tx(b)}=${tx(yp)}$\nよって $a=${tx(a)}$，$c=${tx(yp)}$` };
    } });

  /* ---- 3 直線が 1 点で交わる ---- */
  T({ id: 'ichiji_x_three_lines', unit: U, level: 3, sub: 'graph', name: '3 直線が 1 点で交わるときの値', kw: '一次関数 3直線 1点で交わる 交点 連立方程式 a の値', instr: '次の問いに答えなさい。', sp: 18, pts: 5,
    gen(r) {
      const kind = r.int(1, 2);
      const o = tryUntil(() => {
        const X = r.nz(-4, 4), Y = r.int(-6, 6), m1 = r.nz(-3, 3), m2 = r.nz(-3, 3), n1 = Y - m1 * X, n2 = Y - m2 * X;
        const c = r.nz(-6, 6), a = F(Y - c, X), m3 = r.nz(-4, 4), b3 = Y - m3 * X;
        return { X, Y, m1, m2, n1, n2, c, a, m3, b3 };
      }, (z) => z.m1 !== z.m2 && z.n1 !== 0 && z.n2 !== 0 && Math.abs(z.n1) <= 10 && Math.abs(z.n2) <= 10 && (kind === 1 ? !z.a.eq(0) && z.a.d <= 4 && !z.a.eq(z.m1) && !z.a.eq(z.m2) && z.c !== z.n1 && z.c !== z.n2 : z.m3 !== z.m1 && z.m3 !== z.m2 && z.b3 !== 0 && Math.abs(z.b3) <= 12));
      const { X, Y, m1, m2, n1, n2, c, a, m3, b3 } = o, L1 = ytx(m1, n1), L2 = ytx(m2, n2), sys = `$${c2Sys(L1, L2)}$ を解くと $x=${X}$，$y=${Y}$`;
      if (kind === 1) {
        chkEq(val(a, c, X), Y, 'tl1');
        return { q: `3 直線 $${L1}$，$${L2}$，$y=${ltx('ax', c)}$ が 1 点で交わるとき，$a$ の値を求めなさい。`, a: `$a=${tx(a)}$`, e: `【考え方】3 直線が 1 点で交わるとき，その点は 3 本の直線すべての上にある。まず係数がわかっている 2 直線の交点を求め，その点を 3 本目の直線が通ることから $a$ を求める。\n${sys}\n3 本目の直線 $y=${ltx('ax', c)}$ が点 $${pt(X, Y)}$ を通るから，$x=${X}$，$y=${Y}$ を代入して\n$${Y}=${polyTx([[F(X), 'a']], c)}$ より $a=${tx(a)}$` };
      }
      chkEq(val(m3, b3, X), Y, 'tl2');
      return { q: `3 直線 $${L1}$，$${L2}$，$y=${polyTx([[F(m3), 'x']])}+a$ が 1 点で交わるとき，$a$ の値を求めなさい。`, a: `$a=${b3}$`, e: `【考え方】3 直線が 1 点で交わるとき，その点は 3 本の直線すべての上にある。まず係数がわかっている 2 直線の交点を求め，その点を 3 本目の直線が通ることから $a$ を求める。\n${sys}\n3 本目の直線 $y=${polyTx([[F(m3), 'x']])}+a$ が点 $${pt(X, Y)}$ を通るから，$x=${X}$，$y=${Y}$ を代入して\n$${Y}=${m3 * X}+a$ より $a=${b3}$` };
    } });

  /* ---- 2 直線と y 軸で囲まれた三角形 ---- */
  T({ id: 'ichiji_x_tri_yaxis', unit: U, level: 3, sub: 'riyo', name: '2 直線と y 軸で囲まれた三角形の面積', kw: '一次関数 三角形 面積 y軸 切片 交点 底辺 高さ', instr: '次の問いに答えなさい。', sp: 20, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const X = r.nz(-4, 4), Y = r.int(-4, 4), a1 = F(r.nz(-3, 3), r.pick([1, 1, 2])), a2 = F(r.nz(-3, 3), r.pick([1, 1, 2]));
        return { X, Y, a1, a2, b1: F(Y).sub(a1.mul(X)), b2: F(Y).sub(a2.mul(X)) };
      }, (z) => Math.abs(z.a1.v - z.a2.v) >= 1 && z.b1.isInt && z.b2.isInt && Math.abs(z.b1.v) <= 5 && Math.abs(z.b2.v) <= 5 && Math.abs(z.b1.v - z.b2.v) >= 2 && Math.abs(z.b1.v) >= 2 && Math.abs(z.b2.v) >= 2 && Math.abs(z.X) >= 2 && Math.abs(z.Y) >= 1);
      const { X, Y, a1, a2 } = o, [hiL, loL] = o.b1.v > o.b2.v ? [[a1, o.b1], [a2, o.b2]] : [[a2, o.b2], [a1, o.b1]];
      const bA = hiL[1], bB = loL[1], S = bA.sub(bB).mul(Math.abs(X)).div(2);
      /* 検算：3 頂点の座標から（くつひもの式） */
      chkEq(F(Math.abs((0 * (bB.v - Y) + 0 * (Y - bA.v) + X * (bA.v - bB.v)))).div(2), S, 'area');
      const P = [X, Y], angA = gapAng([[0, 1], [0, -1]].concat(both(hiL[0]))), angB = gapAng([[0, 1], [0, -1]].concat(both(loL[0])));
      const pAng = gapAng([[-X, bA.v - Y], [-X, bB.v - Y], [Math.sign(X), Math.sign(X) * hiL[0].v], [Math.sign(X), Math.sign(X) * loL[0].v]]);
      return { q: `右の図のように，2 直線 $\\ell：${ytx(hiL[0], bA)}$，$m：${ytx(loL[0], bB)}$ があります。2 直線の交点を P，$\\ell$，$m$ と $y$ 軸との交点をそれぞれ A，B とします。長さの単位を cm として，△PAB の面積を求めなさい。`,
        fig: { t: 'coord', p: c2Plane({ grid: false, ticks: false, polys: [{ p: [[0, bA.v], [0, bB.v], P] }, labAt(0, bA.v, 'A', angA, 0.3), labAt(0, bB.v, 'B', angB, 0.3), labAt(X, Y, 'P', pAng, 0.35)], fns: [{ l: 'ℓ', e: fe(hiL[0], bA) }, { l: 'm', e: fe(loL[0], bB) }], pts: [{ l: '', x: 0, y: bA.v }, { l: '', x: 0, y: bB.v }, { l: '', x: X, y: Y }] }) },
        a: `$${tx(S)}$ cm²`,
        e: `【考え方】AB は $y$ 軸上にあるから，AB を底辺とし，高さを P の $x$ 座標の絶対値としてとらえる。\n切片から A$${pt(0, bA)}$，B$${pt(0, bB)}$ だから AB $=${tx(bA)}-${txp(bB)}=${tx(bA.sub(bB))}$\n2 直線の式を連立方程式として解くと P$${pt(X, Y)}$ だから，高さは P と $y$ 軸のきょりで ${Math.abs(X)}\n$\\frac{1}{2}\\times ${tx(bA.sub(bB))}\\times ${Math.abs(X)}=${tx(S)}$\nよって $${tx(S)}$ cm²` };
    } });

  /* ---- 直線の対称移動 ---- */
  T({ id: 'ichiji_x_reflect', unit: U, level: 3, sub: 'graph', name: 'x 軸・y 軸について対称な直線の式', kw: '一次関数 対称移動 x軸 y軸 線対称 直線の式', instr: '次の問いに答えなさい。', sp: 18, pts: 5,
    gen(r) {
      const L = c2LatLine(r), kind = r.int(1, 2), a = L.a, b = F(L.b), P = [L.d, L.b + L.n];
      if (kind === 1) {
        const A2 = line2([0, -L.b], [P[0], -P[1]]);
        chkEq(A2.a, a.neg(), 'rx'); chkEq(A2.b, b.neg(), 'rx2');
        return { q: `直線 $${ytx(a, b)}$ を，$x$ 軸を対称の軸として対称移動した直線の式を求めなさい。`,
          a: `$${ytx(A2.a, A2.b)}$`,
          e: `【考え方】直線上の 2 点を $x$ 軸について対称な点に移し，その 2 点を通る直線を求める。（$x$ 軸について対称な点は，$x$ 座標が同じで $y$ 座標の符号が逆。）\nもとの直線上の 2 点 $${pt(0, b)}$，$${pt(P[0], P[1])}$ は，$${pt(0, b.neg())}$，$${pt(P[0], -P[1])}$ に移る。\n切片が $${tx(b.neg())}$ で，傾きは $\\frac{${-P[1]}-${txp(b.neg())}}{${P[0]}-0}=${tx(A2.a)}$\nよって $${ytx(A2.a, A2.b)}$\n【注意】対称移動すると，傾きと切片の符号がともに変わる。` };
      }
      const A2 = line2([0, L.b], [-P[0], P[1]]);
      chkEq(A2.a, a.neg(), 'ry'); chkEq(A2.b, b, 'ry2');
      return { q: `直線 $${ytx(a, b)}$ を，$y$ 軸を対称の軸として対称移動した直線の式を求めなさい。`,
        a: `$${ytx(A2.a, A2.b)}$`,
        e: `【考え方】直線上の 2 点を $y$ 軸について対称な点に移し，その 2 点を通る直線を求める。（$y$ 軸について対称な点は，$y$ 座標が同じで $x$ 座標の符号が逆。）\nもとの直線上の 2 点 $${pt(0, b)}$，$${pt(P[0], P[1])}$ は，$${pt(0, b)}$，$${pt(-P[0], P[1])}$ に移る。\n$y$ 軸上の点は動かないから切片は $${tx(b)}$ のまま。傾きは $\\frac{${P[1]}-${txp(b)}}{${-P[0]}-0}=${tx(A2.a)}$\nよって $${ytx(A2.a, A2.b)}$\n【注意】$y$ 軸について対称移動すると，切片は変わらず，傾きの符号だけが変わる。` };
    } });

  /* ---- 2 つのデータから一次関数を作る文章題 ---- */
  T({ id: 'ichiji_x_word_data', unit: U, level: 2, sub: 'riyo', name: '2 組の値から式を作る文章題（ろうそく・気温・水そう・ばね）', kw: '一次関数 利用 文章題 ろうそく 気温 高さ 水そう ばね 2点 式', instr: '次の問いに答えなさい。', sp: 22, pts: 6,
    gen(r) {
      const kind = r.pick(['candle', 'temp', 'tank', 'spring']);
      if (kind === 'candle') {
        const o = tryUntil(() => { const per = F(r.pick([1, 2, 3, 4, 5]), r.pick([1, 2, 2, 4])), L0 = r.pick([15, 18, 20, 24, 25, 30]), t1 = r.int(2, 6), t2 = t1 + r.int(3, 8); return { per, L0, t1, t2, y1: F(L0).sub(per.mul(t1)), y2: F(L0).sub(per.mul(t2)), T: F(L0).div(per) }; },
          (z) => z.per.v <= 2 && decStr(z.y1) && decStr(z.y2) && z.T.isInt && z.T.v > z.t2 + 2 && z.T.v <= 60 && decStr(z.per));
        const { per, L0, t1, t2, y1, y2, T: T0 } = o, ln = line2([t1, y1], [t2, y2]);
        chkEq(ln.a, per.neg(), 'c1'); chkEq(ln.b, L0, 'c2');
        return { q: `ろうそくに火をつけると，一定の割合で短くなっていきます。火をつけてから ${t1} 分後のろうそくの長さは ${dec(y1)} cm，${t2} 分後の長さは ${dec(y2)} cm でした。火をつける前のろうそくの長さを求めなさい。また，ろうそくが燃えつきるのは，火をつけてから何分後ですか。`,
          a: `${L0} cm，${T0.v} 分後`,
          e: `【考え方】一定の割合で短くなるから，$x$ 分後の長さ $y$ cm は一次関数。2 つの時刻の長さから 1 分間に短くなる長さ（変化の割合）を求め，式をつくる。\n${t2 - t1} 分間で ${dec(y1.sub(y2))} cm 短くなるから，1 分間に ${dec(per)} cm 短くなる。\n火をつけてから $x$ 分後の長さを $y$ cm とすると，$y=-${per.eq(1) ? '' : dec(per)}x+b$\n$x=${t1}$，$y=${dec(y1)}$ を代入して $b=${L0}$ より $y=-${per.eq(1) ? '' : dec(per)}x+${L0}$\n火をつける前は $x=0$ のときだから ${L0} cm。燃えつきるのは $y=0$ のときで，$0=-${per.eq(1) ? '' : dec(per)}x+${L0}$ より $x=${T0.v}$\nよって ${L0} cm，${T0.v} 分後` };
      }
      if (kind === 'temp') {
        const o = tryUntil(() => { const g = r.pick([24, 26, 28, 30, 21, 18]), h1 = r.pick([500, 1000, 1500]), h2 = h1 + r.pick([500, 1000, 1500, 2000]), T3 = r.pick([0, 3, 6, -3]); return { g, h1, h2, T3, t1: F(g).sub(F(6, 1000).mul(h1)), t2: F(g).sub(F(6, 1000).mul(h2)), hx: F(g - T3).div(F(6, 1000)) }; },
          (z) => z.t1.isInt && z.t2.isInt && z.hx.isInt && z.hx.v > z.h2 && z.hx.v <= 3500, 2000);
        const { g, h1, h2, T3, t1, t2, hx } = o, ln = line2([h1, t1], [h2, t2]);
        chkEq(ln.a, F(-6, 1000), 't1'); chkEq(ln.b, g, 't2');
        return { q: `ある山で，高さが ${h1} m の地点の気温は ${tx(t1)}℃，高さが ${h2} m の地点の気温は ${tx(t2)}℃ でした。高さが $x$ m の地点の気温を $y$℃ とすると，$y$ は $x$ の一次関数であるとします。気温が ${T3}℃ になるのは，高さが何 m の地点ですか。`,
          a: `${hx.v} m`,
          e: `【考え方】$y$ は $x$ の一次関数だから，2 組の値から式をつくり，$y=${T3}$ を代入して $x$ を求める。\n変化の割合は $\\frac{${tx(t2)}-${txp(t1)}}{${h2}-${h1}}=-\\frac{3}{500}$（100 m 高くなるごとに 0.6℃ 下がる）\n$y=-\\frac{3}{500}x+b$ に $x=${h1}$，$y=${tx(t1)}$ を代入して $b=${g}$ より $y=-\\frac{3}{500}x+${g}$\n$${T3}=-\\frac{3}{500}x+${g}$ より $\\frac{3}{500}x=${g - T3}$，$x=${hx.v}$\nよって ${hx.v} m` };
      }
      if (kind === 'tank') {
        const o = tryUntil(() => { const v = r.pick([3, 4, 5, 6, 8]), b = r.pick([5, 8, 10, 12, 15, 20]), t1 = r.int(2, 5), t2 = t1 + r.int(3, 6), cap = r.pick([60, 80, 90, 100, 120]); return { v, b, t1, t2, cap, y1: b + v * t1, y2: b + v * t2, T: F(cap - b, v) }; },
          (z) => z.T.isInt && z.T.v > z.t2 + 1 && z.T.v <= 40);
        const { v, b, t1, t2, cap, y1, y2, T: T0 } = o, ln = line2([t1, y1], [t2, y2]);
        chkEq(ln.a, v, 'w1'); chkEq(ln.b, b, 'w2');
        return { q: `水がいくらか入っている水そうに，一定の割合で水を入れます。水を入れはじめてから ${t1} 分後の水の量は ${y1} L，${t2} 分後の水の量は ${y2} L でした。この水そうの容積が ${cap} L のとき，満水になるのは水を入れはじめてから何分後ですか。`,
          a: `${T0.v} 分後`,
          e: `【考え方】一定の割合で入れるから，$x$ 分後の水の量 $y$ L は一次関数。2 つの時刻の水の量から 1 分間に入る水の量（変化の割合）を求め，式をつくる。\n${t2 - t1} 分間で ${y2 - y1} L 増えるから，1 分間に ${v} L 入る。\n$x$ 分後の水の量を $y$ L とすると $y=${v}x+b$ で，$x=${t1}$，$y=${y1}$ を代入して $b=${b}$\n満水は $y=${cap}$ のときだから，$${cap}=${v}x+${b}$ より $${v}x=${cap - b}$，$x=${T0.v}$\nよって ${T0.v} 分後` };
      }
      const o = tryUntil(() => { const per = F(r.pick([1, 1, 3, 2]), r.pick([5, 10, 20, 4])), L0 = r.int(8, 16), w1 = r.pick([20, 30, 40, 50]), w2 = w1 + r.pick([20, 30, 40, 60]), Lt = r.int(L0 + 4, L0 + 30); return { per, L0, w1, w2, Lt, y1: per.mul(w1).add(L0), y2: per.mul(w2).add(L0), W: F(Lt - L0).div(per) }; },
        (z) => z.per.v < 1 && decStr(z.per) && decStr(z.y1) && decStr(z.y2) && z.W.isInt && z.W.v > z.w2 && z.W.v <= 200 && z.W.v % 10 === 0);
      const { per, L0, w1, w2, Lt, y1, y2, W } = o, ln = line2([w1, y1], [w2, y2]);
      chkEq(ln.a, per, 's1'); chkEq(ln.b, L0, 's2');
      return { q: `あるばねに ${w1} g のおもりをつるすとばねの長さは ${dec(y1)} cm，${w2} g のおもりをつるすと ${dec(y2)} cm になりました。ばねの長さは，おもりの重さの一次関数であるとします（おもりは 200 g までとします）。ばねの長さが ${Lt} cm になるのは，何 g のおもりをつるしたときですか。`,
        a: `${W.v} g`,
        e: `【考え方】ばねの長さ $y$ cm はおもりの重さ $x$ g の一次関数。2 組の値から 1 g あたりののびる長さ（変化の割合）を求め，式をつくる。\nおもりが ${w2 - w1} g 増えると ${dec(y2.sub(y1))} cm のびるから，1 g あたり ${dec(per)} cm のびる。\n$y=${dec(per)}x+b$ に $x=${w1}$，$y=${dec(y1)}$ を代入して $b=${L0}$ より $y=${dec(per)}x+${L0}$\n$${Lt}=${dec(per)}x+${L0}$ より $${dec(per)}x=${Lt - L0}$，$x=${W.v}$\n$x$ は 200 以下だから問題に合う。\nよって ${W.v} g` };
    } });

  /* =================================================================
     応用（level 3）：大問
     ================================================================= */

  /* ---- 座標平面上の平行四辺形 ---- */
  T({ id: 'ichiji_x_parallelogram', kind: 'block', unit: U, level: 3, sub: 'riyo', name: '座標平面上の平行四辺形（頂点・面積を 2 等分する直線）', kw: '一次関数 平行四辺形 座標 頂点 面積 2等分 対角線 中点 直線の式',
    gen(r) {
      const o = tryUntil(() => {
        const B = [r.int(2, 3), r.int(1, 3)], u = [r.int(3, 6), r.pick([-1, 1, 2])], v = [r.int(0, 3), r.int(3, 5)];
        const A = [B[0] + v[0], B[1] + v[1]], C = [B[0] + u[0], B[1] + u[1]], D = [A[0] + u[0], A[1] + u[1]];
        const useO = r.chance(0.5), e = useO ? 0 : r.pick([-2, -3, 2]), M = [F(A[0] + C[0], 2), F(A[1] + C[1], 2)], BC = line2(B, C);
        const s = M[1].sub(e).div(M[0]);
        return { A, B, C, D, u, v, useO, e, M, BC, s };
      }, (z) => z.BC.b.d <= 3 && !z.BC.a.eq(0) && z.s.d <= 4 && Math.abs(z.s.v) <= 4 && Math.max(z.D[0], z.C[0]) <= 10 && z.D[1] <= 10 && z.C[1] >= 0 && ![z.A, z.B, z.C, z.D].some((V) => val(z.s, z.e, V[0]).eq(V[1])) && (z.useO || z.e < 0 || z.e < z.B[1] - 1));
      const { A, B, C, D, u, useO, e, M, BC, s } = o, E = useO ? 'O' : 'E';
      chkEq(F(D[0] - A[0]), C[0] - B[0], 'pg'); chkEq(F(D[1] - C[1]), A[1] - B[1], 'pg2');
      const xm = Math.max(C[0], D[0]) + 2, ym = Math.max(A[1], D[1]) + 2, ymin = Math.min(-2, e - 1);
      const sp = gapAng([[1, s.v], [-1, -s.v], [0, 1], [0, -1]]);
      return {
        instr: `右の図のように，座標平面上に 3 点 A$${pt(A[0], A[1])}$，B$${pt(B[0], B[1])}$，C$${pt(C[0], C[1])}$ があり，四角形 ABCD は平行四辺形です。${useO ? '' : `また，点 E の座標は $${pt(0, e)}$ です。`}次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: -2, xmax: xm, ymin, ymax: ym, cell: Math.max(15, Math.min(20, Math.floor(260 / (xm + 2)))), grid: false, ticks: false, polys: [{ p: [A, B, C, D], n: ['A', 'B', 'C', 'D'] }].concat(useO ? [] : [labAt(0, e, 'E', 180, 0.2)]), pts: useO ? [] : [{ l: '', x: 0, y: e }], afns: [{ l: '', e: fe(s, e), dash: true }], apts: [{ l: '', x: M[0].v, y: M[1].v }] } },
        items: [
          { q: '直線 BC の式を求めなさい。', a: `$${ytx(BC.a, BC.b)}$`, e: `【考え方】2 点 B，C の座標から傾きを求め，B の座標を代入して切片を求める。\n傾きは $\\frac{${C[1]}-${txp(B[1])}}{${C[0]}-${B[0]}}=${tx(BC.a)}$ だから $y=${polyTx([[BC.a, 'x']])}+b$\nB$${pt(B[0], B[1])}$ を通るから，$x=${B[0]}$，$y=${B[1]}$ を代入して $b=${tx(BC.b)}$\nよって $${ytx(BC.a, BC.b)}$`, sp: 12, pts: 4, lv: 2 },
          { q: '点 D の座標を求めなさい。', a: `D$${pt(D[0], D[1])}$`, e: `【考え方】平行四辺形の向かいあう辺は平行で長さが等しい。AD と BC は同じ向き・同じ長さだから，B から C へ進むのと同じだけ，A から D へ進む。\nB$${pt(B[0], B[1])}$ から C$${pt(C[0], C[1])}$ へは，右へ ${u[0]}，${u[1] >= 0 ? '上' : '下'}へ ${Math.abs(u[1])} 進む。\nA$${pt(A[0], A[1])}$ から同じだけ進むと，$x$ 座標は $${A[0]}+${u[0]}=${D[0]}$，$y$ 座標は $${A[1]}${u[1] >= 0 ? '+' : '-'}${Math.abs(u[1])}=${D[1]}$\nよって D$${pt(D[0], D[1])}$`, sp: 12, pts: 4, lv: 3 },
          { q: `点 ${E} を通り，平行四辺形 ABCD の面積を 2 等分する直線の式を求めなさい。`, a: `$${ytx(s, e)}$`, e: `【考え方】平行四辺形は対角線の交点 M について点対称だから，M を通る直線は面積を 2 等分する。\nM は対角線 AC の中点だから，$x$ 座標は $\\frac{${A[0]}+${C[0]}}{2}=${tx(M[0])}$，$y$ 座標は $\\frac{${A[1]}+${C[1]}}{2}=${tx(M[1])}$ で，M$${pt(M[0], M[1])}$\n2 点 ${E}$${pt(0, e)}$，M を通る直線の傾きは $\\frac{${tx(M[1])}-${txp(e)}}{${tx(M[0])}-0}=${tx(s)}$\n切片は ${E} の $y$ 座標 $${e}$ だから $${ytx(s, e)}$`, sp: 16, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 2 つの水そう ---- */
  T({ id: 'ichiji_x_two_tanks', kind: 'block', unit: U, level: 3, sub: 'riyo', name: '2 つの水そうの水の量（グラフと等しくなる時刻）', kw: '一次関数 利用 水そう 2つ 水を抜く 入れる グラフ 等しくなる 交点',
    gen(r) {
      const o = tryUntil(() => {
        const c = r.pick([4, 5, 6, 8, 10]), a0 = r.pick([60, 80, 90, 100, 120]), T0 = a0 / c, b0 = r.pick([0, 10, 20]), t0 = r.int(1, 4), d = r.pick([2, 4, 5, 6, 8, 10]);
        const X = F(a0 - b0 + d * t0, c + d), Y = F(a0).sub(X.mul(c)), k = 10 / gcd(10, d);
        return { c, a0, T0, b0, t0, d, X, Y, k };
      }, (z) => Number.isInteger(z.T0) && z.T0 <= 20 && z.T0 >= 8 && z.X.isInt && z.X.v > z.t0 + 1 && z.X.v < z.T0 && z.Y.isInt && z.Y.v % 10 !== 0 && z.Y.v > z.b0 && z.b0 + z.d * (z.T0 + 1 - z.t0) <= z.a0 + 10 && z.t0 + z.k <= z.T0);
      const { c, a0, T0, b0, t0, d, X, Y, k } = o, xm = T0 + 1, ym = a0 + 10, bEnd = b0 + d * (xm - t0), Bb = b0 - d * t0;
      chkEq(F(-c).mul(X).add(a0), F(d).mul(X).add(Bb), 'tanks');
      return {
        instr: `${b0 ? `水そう A には ${a0} L，水そう B には ${b0} L の水が入っています。` : `水そう A には ${a0} L の水が入っていて，水そう B は空です。`}A からは一定の割合で水を抜き，B には，A から水を抜きはじめてから ${t0} 分後に，一定の割合で水を入れはじめます。右のグラフは，A から水を抜きはじめてから $x$ 分後の水の量を $y$ L として，2 つの水そうの水の量を表したものです。`,
        fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: ym, sx: 1, sy: 10, cell: Math.max(13, Math.min(18, Math.floor(280 / xm))), cellY: 15, tkx: 2, xl: '（分）', yl: '（L）', polys: [{ p: [[0, a0], [T0, 0]], open: true }, labAt(2, a0 - 2 * c, 'A', 45, 0.5, 1, 10), { p: [[0, b0], [t0, b0], [xm, bEnd]], open: true, n: ['', '', 'B'] }] } },
        items: [
          { q: '水そう A について，$y$ を $x$ の式で表しなさい。', a: `$${ytx(-c, a0)}$`, e: `【考え方】グラフから，はじめの水の量（切片）と 1 分間に減る水の量（傾き）を読みとる。\nグラフは点 $(0,\\ ${a0})$ と点 $(${T0},\\ 0)$ を通る。$x=0$ のとき $y=${a0}$ だから切片は ${a0}\n${T0} 分で ${a0} L 減るから，傾き（変化の割合）は $\\frac{-${a0}}{${T0}}=${-c}$（毎分 ${c} L ずつ減る）\nよって $${ytx(-c, a0)}$`, sp: 10, pts: 4, lv: 2 },
          { q: `水そう B について，$x\\geqq ${t0}$ のとき，$y$ を $x$ の式で表しなさい。`, a: `$${ytx(d, Bb)}$`, e: `【考え方】グラフが通る 2 点の座標から傾きを求め，そのうち 1 点の座標を代入して切片を求める。\nグラフは 2 点 $${pt(t0, b0)}$，$${pt(t0 + k, b0 + d * k)}$ を通るから，傾きは $\\frac{${b0 + d * k}-${txp(b0)}}{${t0 + k}-${t0}}=${d}$（毎分 ${d} L ずつ増える）\n$y=${d}x+b$ に $x=${t0}$，$y=${b0}$ を代入して $b=${Bb}$\nよって $${ytx(d, Bb)}$`, sp: 14, pts: 4, lv: 2 },
          { q: '2 つの水そうの水の量が等しくなるのは，A から水を抜きはじめてから何分後ですか。また，そのときの水の量を求めなさい。', a: `${X.v} 分後，${Y.v} L`, e: `【考え方】水の量が等しいのは 2 つのグラフが交わるときだから，A，B の式を連立方程式として解く。\n$${c2Sys(ytx(-c, a0), ytx(d, Bb))}$\n$y$ を消すと $${polyTx([[F(-c), 'x']], a0)}=${polyTx([[F(d), 'x']], Bb)}$ より $x=${X.v}$\n$y=${polyTx([[F(-c), 'x']], a0)}$ に代入して $y=${Y.v}$\n$${t0}\\leqq ${X.v}\\leqq ${T0}$ だから，B に水を入れている間で，A も空になる前だから問題に合う。\nよって ${X.v} 分後，${Y.v} L`, sp: 16, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 直線上の点 P と三角形の面積 ---- */
  T({ id: 'ichiji_x_point_area', kind: 'block', unit: U, level: 3, sub: 'riyo', name: '直線上を動く点 P と三角形の面積（文字で表す）', kw: '一次関数 直線 点 P 三角形 面積 文字 t 座標 x軸 y軸',
    gen(r) {
      const kind = r.int(1, 2);
      const o = tryUntil(() => {
        const a = r.pick([4, 6, 8, 9, 10, 12]), b = r.pick([4, 6, 8, 9, 10, 12]), t = r.int(1, a - 1), k = r.pick([2, 3, 1]);
        const m = F(-b, a), yP = val(m, b, t), SA = F(a).mul(yP).div(2), SB = F(b * t, 2), SO = F(a * b, 2);
        return { a, b, t, k, m, yP, SA, SB, SO };
      }, (z) => z.a !== z.b && z.yP.d <= 2 && z.m.d <= 3 && (kind === 1 ? z.SA.eq(z.SB.mul(z.k)) : z.SA.isInt && z.SA.v * 3 <= z.SO.v * 2 && !z.SA.eq(z.SO.div(2))));
      const { a, b, t, k, m, yP, SA, SB, SO } = o, cS = F(b, 2), K = F(a * b, 2);
      const cond = kind === 1 ? (k === 1 ? '△OAP の面積と △OBP の面積が等しくなる' : `△OAP の面積が △OBP の面積の ${k} 倍になる`) : `△OAP の面積が ${tx(SA)} cm² になる`;
      const tt = kind === 1 ? F(a, k + 1) : K.sub(SA).div(cS);
      chkEq(tt, t, 'pa t'); if (kind === 1) chkEq(SA, SB.mul(k), 'pa k');
      const xm = a + 2, ym = b + 2;
      /* 図の P は答えの位置にしない（格子点でもない位置）。△OAP もそこにかく */
      const tD = t <= a / 2 ? Math.min(a - 0.6, t + 1.35) : Math.max(0.6, t - 1.35), yD = m.v * tD + b;
      return {
        instr: `右の図で，直線 $\\ell$ は $${ytx(m, b)}$ のグラフで，$\\ell$ と $x$ 軸，$y$ 軸との交点をそれぞれ A，B とします。点 P は線分 AB 上を A から B まで動きます。O は原点で，長さの単位は cm とします。次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: -1, xmax: xm, ymin: -1, ymax: ym, cell: Math.max(14, Math.min(20, Math.floor(250 / (Math.max(xm, ym) + 1)))), grid: false, ticks: false, fns: [{ l: 'ℓ', e: fe(m, b) }], polys: [{ p: [[0, 0], [a, 0], [tD, yD]], f: 'none', dash: true }, labAt(a, 0, 'A', 240, 0.2), labAt(0, b, 'B', 180), labAt(tD, yD, 'P', gapAng([[1, m.v], [-1, -m.v], [-tD, -yD]]), 0.3)], pts: [{ l: '', x: a, y: 0 }, { l: '', x: 0, y: b }, { l: '', x: tD, y: yD }] } },
        items: [
          { q: '点 A，B の座標を求めなさい。', a: `A$${pt(a, 0)}$，B$${pt(0, b)}$`, e: `【考え方】$x$ 軸との交点は $y=0$，$y$ 軸との交点は $x=0$ を代入して求める。\n$y=0$ とすると $0=${polyTx([[m, 'x']], b)}$ より $x=${a}$ だから A$${pt(a, 0)}$\n$x=0$ とすると $y=${b}$ だから B$${pt(0, b)}$`, sp: 10, pts: 4, lv: 2 },
          { q: '点 P の $x$ 座標を $t$ とするとき，△OAP の面積を $t$ を使って表しなさい。', a: `$${polyTx([[cS.neg(), 't']], K)}$ cm²`, e: `【考え方】OA を底辺，P の $y$ 座標を高さとして面積を表す。P は直線 $\\ell$ 上の点だから，$y$ 座標を $t$ で表す。\nP の $x$ 座標が $t$ だから，$y$ 座標は $${polyTx([[m, 't']], b)}$\nOA $=${a}$ cm を底辺とすると，高さは P の $y$ 座標だから\n$\\frac{1}{2}\\times ${a}\\times (${polyTx([[m, 't']], b)})=${polyTx([[cS.neg(), 't']], K)}$\nよって $${polyTx([[cS.neg(), 't']], K)}$ cm²`, sp: 14, pts: 4, lv: 3 },
          { q: `${cond}ときの，点 P の座標を求めなさい。`, a: `P$${pt(t, yP)}$`, e: kind === 1
            ? `【考え方】△OAP と △OBP の面積をそれぞれ $t$ で表し，条件を方程式にする。\n△OAP の面積は $${polyTx([[cS.neg(), 't']], K)}$\n△OBP は OB $=${b}$ を底辺とすると，高さは P の $x$ 座標 $t$ だから，面積は $\\frac{1}{2}\\times ${b}\\times t=${polyTx([[cS, 't']])}$\n${k === 1 ? '2 つの面積が等しいから' : `△OAP が △OBP の ${k} 倍だから`}，$${polyTx([[cS.neg(), 't']], K)}=${k === 1 ? '' : `${k}(`}${polyTx([[cS, 't']])}${k === 1 ? '' : ')'}$ より $t=${t}$\n$y$ 座標は $${polyTx([[m, 't']], b)}$ に $t=${t}$ を代入して $${tx(yP)}$\nよって P$${pt(t, yP)}$`
            : `【考え方】△OAP の面積は $${polyTx([[cS.neg(), 't']], K)}$ cm² だから，これが ${tx(SA)} cm² に等しいとおいて，$t$ を求める。\n$${polyTx([[cS.neg(), 't']], K)}=${tx(SA)}$ より $t=${t}$\n$y$ 座標は $${polyTx([[m, 't']], b)}$ に $t=${t}$ を代入して $${tx(yP)}$\nよって P$${pt(t, yP)}$`, sp: 16, pts: 5, lv: 3 },
        ],
      };
    } });

  /* =================================================================
     入試（level 4）：小問
     ================================================================= */

  /* ---- 三角形の内部の格子点 ---- */
  T({ id: 'ichiji_x_ex_lattice', unit: U, level: 4, sub: 'nyushi', name: '直線と座標軸で囲まれた三角形の中の格子点の個数', kw: '入試 一次関数 格子点 整数 座標 三角形 内部 数える', instr: '次の問いに答えなさい。', sp: 26, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ p: r.int(3, 8), q: r.int(3, 8), incl: r.chance(0.5) }), (z) => z.p !== z.q && gcd(z.p, z.q) < Math.min(z.p, z.q));
      const { p, q, incl } = o, m = F(-q, p);
      /* 数える：x を決めるごとに，0 ≦ y ≦ q - qx/p をみたす整数 y の個数 */
      const per = [];
      let tot = 0;
      for (let x = incl ? 0 : 1; x <= (incl ? p : p - 1); x++) {
        const top = val(m, q, x);
        let n = 0;
        for (let y = incl ? 0 : 1; y <= q; y++) { const c = F(y).cmp(top); if (incl ? c <= 0 : c < 0) n++; }
        per.push([x, n, top]); tot += n;
      }
      /* 検算：ピックの定理（I = S - B/2 + 1） */
      const Bd = p + q + gcd(p, q), I = F(p * q, 2).sub(F(Bd, 2)).add(1);
      chkEq(incl ? I.add(Bd) : I, tot, 'pick');
      const list = per.map(([x, n, top]) => `$x=${x}$ のとき ${n} 個${top.isInt ? '' : `（$y=${tx(top)}$ まで）`}`).join('，');
      return { q: `直線 $${ytx(m, q)}$ と $x$ 軸，$y$ 軸で囲まれた三角形があります。この三角形の${incl ? '周上および内部' : '内部'}にあり，$x$ 座標と $y$ 座標がともに整数である点は何個ありますか。${incl ? '' : 'ただし，三角形の周上の点はふくめないものとします。'}`,
        fig: { t: 'coord', p: { xmin: -1, xmax: p + 2, ymin: -1, ymax: q + 2, cell: 20, grid: false, ticks: false, fns: [{ l: '', e: fe(m, q) }], polys: [{ p: [[0, 0], [p, 0], [0, q]] }] } },
        a: `${tot} 個`,
        e: `【考え方】$x$ 座標が整数の値ごとに分け，その $x$ のときの直線の $y$ 座標 $${polyTx([[m, 'x']], q)}$ を求めて，条件に合う整数の $y$ の個数を数え，合計する。\n三角形の${incl ? '周上および内部' : '内部'}の点は，$x$ ごとに ${incl ? '$0\\leqq y\\leqq ' : '$0<y<'}${polyTx([[m, 'x']], q)}$ をみたす整数 $y$ の個数。\n${per.map(([x, n, top]) => `$x=${x}$ のとき ${n} 個${top.isInt ? '' : `（$y=${tx(top)}$ まで）`}`).reduce((acc, s, i) => acc + (i % 3 === 0 ? (i ? '\n' : '') : '，') + s, '')}\n合計は $${per.map((z) => z[1]).join('+')}=${tot}$\nよって ${tot} 個` };
    } });

  /* ---- 線対称を使って AP+PB を最小にする ---- */
  T({ id: 'ichiji_x_ex_shortest', unit: U, level: 4, sub: 'nyushi', name: 'AP+PB が最小になる軸上の点 P（線対称）', kw: '入試 一次関数 最短 線対称 対称な点 AP+PB 最小 x軸 y軸', instr: '次の問いに答えなさい。', sp: 26, pts: 5,
    gen(r) {
      const onX = r.chance(0.5);
      const o = tryUntil(() => ({ xa: r.int(-3, 2), ya: r.int(1, 6), xb: r.int(1, 6), yb: r.int(1, 6) }), (z) => {
        if (z.xb - z.xa < 2) return false;
        const xP = F(z.xa).add(F(z.ya * (z.xb - z.xa), z.ya + z.yb));
        return xP.d <= 3 && z.ya !== z.yb;
      });
      /* x 軸上なら (x, y) のまま，y 軸上なら x と y を入れかえた図で考える */
      const sw = (P) => (onX ? P : [P[1], P[0]]);
      const A = sw([o.xa, o.ya]), B = sw([o.xb, o.yb]), Bp = onX ? [B[0], -B[1]] : [-B[0], B[1]], L = line2(A, Bp);
      let P;
      if (onX) { P = [L.b.neg().div(L.a), F(0)]; } else { P = [F(0), L.b]; }
      /* 検算：別の向きから（AP+PB を x の関数として，P の前後で値が大きくなる） */
      const dist = (Q) => Math.hypot(A[0] - Q[0], A[1] - Q[1]) + Math.hypot(B[0] - Q[0], B[1] - Q[1]);
      const P0 = [P[0].v, P[1].v], dv = onX ? [0.01, 0] : [0, 0.01];
      if (!(dist(P0) < dist([P0[0] + dv[0], P0[1] + dv[1]]) && dist(P0) < dist([P0[0] - dv[0], P0[1] - dv[1]]))) throw new Error('min');
      chkEq(onX ? P[0] : P[1], F(o.xa).add(F(o.ya * (o.xb - o.xa), o.ya + o.yb)), 'shortest');
      const ax = onX ? '$x$ 軸' : '$y$ 軸', BpN = 'B′';
      const xs = [A[0], B[0], Bp[0], 0], ys = [A[1], B[1], Bp[1], 0];
      const xmin = Math.min(...xs) - 1, xmax = Math.max(...xs) + 1, ymin = Math.min(...ys) - 1, ymax = Math.max(...ys) + 1;
      return { q: `2 点 A$${pt(A[0], A[1])}$，B$${pt(B[0], B[1])}$ があります。${ax}上に点 P をとり，AP$+$PB が最も小さくなるようにします。このときの点 P の座標を求めなさい。`,
        fig: { t: 'coord', p: { xmin, xmax, ymin, ymax, cell: Math.max(14, Math.min(20, Math.floor(250 / Math.max(xmax - xmin, ymax - ymin)))), pts: [{ l: 'A', x: A[0], y: A[1] }, { l: 'B', x: B[0], y: B[1] }],
          apolys: [{ p: [A, Bp], open: true, dash: true }, { p: [P0, B], open: true, dash: true }], apts: [{ l: BpN, x: Bp[0], y: Bp[1] }, { l: 'P', x: P0[0], y: P0[1] }] } },
        a: `P$${pt(P[0], P[1])}$`,
        e: `【考え方】${ax}について B と対称な点 B′ をとると，P は ${ax}上にあるから PB $=$ PB′。よって AP$+$PB $=$ AP$+$PB′ で，これは 3 点 A，P，B′ が一直線にならぶとき最小になる。\nB と対称な点は B′$${pt(Bp[0], Bp[1])}$\n直線 AB′ の傾きは $\\frac{${tx(Bp[1])}-${txp(A[1])}}{${tx(Bp[0])}-${txp(A[0])}}=${tx(L.a)}$ で，A$${pt(A[0], A[1])}$ を通るから $${ytx(L.a, L.b)}$\nP は ${ax}上の点だから，この式で ${onX ? '$y=0$' : '$x=0$'} とおくと，P$${pt(P[0], P[1])}$\nよって P$${pt(P[0], P[1])}$` };
    } });

  /* ---- 直線が線分と交わる条件 ---- */
  function segGen(r, kind) {
      const o = tryUntil(() => {
        const A = [r.int(1, 3), r.int(2, 7)], B = [r.int(4, 7), r.int(-2, 6)], c = r.int(-3, 2), m = F(r.nz(-2, 2));
        return { A, B, c, m, sA: F(A[1] - c, A[0]), sB: F(B[1] - c, B[0]), bA: val(m.neg(), A[1], A[0]), bB: val(m.neg(), B[1], B[0]) };
      }, (z) => (kind === 1 ? !z.sA.eq(z.sB) && z.sA.d <= 3 && z.sB.d <= 3 : !z.bA.eq(z.bB) && Math.abs(z.bA.v) <= 14 && Math.abs(z.bB.v) <= 14) && Math.abs(z.A[1] - z.B[1]) >= 2);
      const { A, B, c, m, sA, sB, bA, bB } = o;
      const xmin = -1, xmax = 8, ymin = Math.min(-3, c - 1), ymax = 8;
      const fig = { t: 'coord', p: { xmin, xmax, ymin, ymax, cell: 19, polys: [{ p: [A, B], open: true }], pts: [{ l: 'A', x: A[0], y: A[1] }, { l: 'B', x: B[0], y: B[1] }] } };
      if (kind === 1) {
        const [lo, hi] = sA.cmp(sB) < 0 ? [sA, sB] : [sB, sA];
        /* 検算：傾きのまん中の値の直線は線分と交わり，範囲の外では交わらない */
        const hits = (s) => { const f = (P) => P[1] - (s.v * P[0] + c); return f(A) * f(B) <= 1e-12; };
        if (!hits(lo.add(hi).div(2)) || hits(hi.add(F(1, 10))) || hits(lo.sub(F(1, 10)))) throw new Error('seg');
        fig.p.apts = [{ l: '', x: 0, y: c }];
        /* 切片が 0 のときは原点そのもの（C と書くと原点の O と重なる） */
        fig.p.apolys = c === 0 ? [] : [labAt(0, c, 'C', gapAng([[0, 1], [0, -1], [-1, 0]].concat(both(sA), both(sB))), 0.25)];
        fig.p.afns = [{ l: '', e: fe(sA, c), dash: true }, { l: '', e: fe(sB, c), dash: true }];
        return { q: `2 点 A$${pt(A[0], A[1])}$，B$${pt(B[0], B[1])}$ を結ぶ線分 AB があります。直線 $y=${ltx('ax', c)}$ が線分 AB と交わるとき，$a$ の値の範囲を求めなさい。ただし，線分 AB は両端の点 A，B をふくむものとします。`,
          fig, a: `$${tx(lo)}\\leqq a\\leqq ${tx(hi)}$`,
          e: `【考え方】直線 $y=${ltx('ax', c)}$ は，$a$ の値にかかわらず${c === 0 ? '原点 O を通る。O' : `点 C$${pt(0, c)}$ を通る。C`} を中心に直線を回して，線分 AB の両端 A，B を通るときの $a$ の値を求める。\n点 A$${pt(A[0], A[1])}$ を通るとき $${A[1]}=${polyTx([[F(A[0]), 'a']], c)}$ より $a=${tx(sA)}$\n点 B$${pt(B[0], B[1])}$ を通るとき $${B[1]}=${polyTx([[F(B[0]), 'a']], c)}$ より $a=${tx(sB)}$\n傾き $a$ がこの 2 つの値の間にあるとき直線は線分 AB と交わる（両端をふくむ）から，$${tx(lo)}\\leqq a\\leqq ${tx(hi)}$` };
      }
      const [lo, hi] = bA.cmp(bB) < 0 ? [bA, bB] : [bB, bA];
      const hits = (b) => { const f = (P) => P[1] - (m.v * P[0] + b.v); return f(A) * f(B) <= 1e-12; };
      if (!hits(lo.add(hi).div(2)) || hits(hi.add(F(1, 10))) || hits(lo.sub(F(1, 10)))) throw new Error('seg2');
      fig.p.afns = [{ l: '', e: fe(m, bA), dash: true }, { l: '', e: fe(m, bB), dash: true }];
      return { q: `2 点 A$${pt(A[0], A[1])}$，B$${pt(B[0], B[1])}$ を結ぶ線分 AB があります。直線 $y=${polyTx([[m, 'x']])}+b$ が線分 AB と交わるとき，$b$ の値の範囲を求めなさい。ただし，線分 AB は両端の点 A，B をふくむものとします。`,
        fig, a: `$${tx(lo)}\\leqq b\\leqq ${tx(hi)}$`,
        e: `【考え方】傾きが $${tx(m)}$ の直線を平行に上下に動かして，線分 AB の両端 A，B を通るときの $b$ の値を求める。\n点 A$${pt(A[0], A[1])}$ を通るとき $${A[1]}=${tx(m.mul(A[0]))}+b$ より $b=${tx(bA)}$\n点 B$${pt(B[0], B[1])}$ を通るとき $${B[1]}=${tx(m.mul(B[0]))}+b$ より $b=${tx(bB)}$\n$b$ がこの 2 つの値の間にあるとき直線は線分 AB と交わる（両端をふくむ）から，$${tx(lo)}\\leqq b\\leqq ${tx(hi)}$` };
  }
  T({ id: 'ichiji_x_ex_segment', unit: U, level: 4, sub: 'nyushi', name: '点を中心に回る直線が線分と交わるときの傾きの範囲', kw: '入試 一次関数 線分 交わる 範囲 傾き 定点 回転 端点 不等式', instr: '次の問いに答えなさい。', sp: 30, pts: 5,
    gen(r) { return segGen(r, 1); } });
  T({ id: 'ichiji_x_segment_b', unit: U, level: 3, sub: 'graph', name: '平行に動く直線が線分と交わるときの切片の範囲', kw: '一次関数 線分 交わる 範囲 切片 平行移動 端点 不等式', instr: '次の問いに答えなさい。', sp: 22, pts: 5,
    gen(r) { return segGen(r, 2); } });

  /* =================================================================
     入試（level 4）：大問（最後の小問が入試レベル）
     ================================================================= */

  /* ---- 2 本の給水管 ---- */
  T({ id: 'ichiji_x_pipes', kind: 'block', unit: U, level: 3, sub: 'riyo', name: '2 本の給水管で水を入れる（折れ線のグラフ・入れ方を変える）', kw: '一次関数 利用 水そう 給水管 2本 折れ線 グラフ 満水 時間',
    gen(r) {
      const o = tryUntil(() => {
        const a = r.pick([2, 3, 4, 5, 6]), b = r.pick([2, 3, 4, 5, 6, 8]), t1 = r.pick([4, 5, 6, 8, 10]), V = r.pick([60, 80, 90, 100, 120, 150]);
        const T2 = F(V - a * t1, a + b).add(t1), s = r.int(2, 12), T3 = F(V + a * s, a + b);
        return { a, b, t1, V, T2, s, T3 };
      }, (z) => z.a !== z.b && z.T2.isInt && z.T2.v <= 24 && z.T2.v - z.t1 >= 3 && (z.a * z.t1) % 10 === 0 && z.V % 10 === 0 && z.T3.isInt && z.s < z.T3.v && z.b * z.s < z.V && z.T3.v !== z.T2.v && z.s !== z.t1, 5000);
      const { a, b, t1, V, T2, s, T3 } = o, y1 = a * t1, T0 = T2.v, xm = T0 + 2, sy = V > 100 ? 20 : 10, ab = a + b;
      /* 検算：別の日の入れ方で満水になる */
      chkEq(F(b * s + ab * (T3.v - s)), V, 'pipes');
      chkEq(F(V - y1).div(T0 - t1), ab, 'pipes2');
      return {
        instr: `容積が ${V} L の空の水そうに，はじめは給水管 A だけで水を入れ，途中から給水管 A と給水管 B の両方で水を入れたところ，満水になりました。右のグラフは，水を入れはじめてから $x$ 分後の水の量を $y$ L として，$x$ と $y$ の関係を表したものです。A，B からは，それぞれ一定の割合で水が出るものとします。次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: V + sy, sx: 1, sy, cell: Math.max(12, Math.min(18, Math.floor(280 / xm))), cellY: Math.max(14, Math.min(20, Math.floor(200 / ((V + sy) / sy)))), tkx: 2, xl: '（分）', yl: '（L）', polys: [{ p: [[0, 0], [t1, y1], [T0, V]], open: true }], pts: [{ l: '', x: t1, y: y1, g: true }, { l: '', x: T0, y: V, g: true }] } },
        items: [
          { q: '給水管 A からは，毎分何 L の水が出ますか。', a: `毎分 ${a} L`, e: `【考え方】はじめは A だけで入れているから，グラフの最初の部分の傾きが A の毎分の水の量を表す。\n${t1} 分で ${y1} L 入っているから，$${y1}\\div ${t1}=${a}$\nよって 毎分 ${a} L`, sp: 8, pts: 4, lv: 2 },
          { q: `A と B の両方で水を入れているときの $y$ を $x$ の式で表しなさい。また，そのときの $x$ の変域を答えなさい。`, a: `$${ytx(ab, y1 - ab * t1)}$（$${t1}\\leqq x\\leqq ${T0}$）`, e: `【考え方】グラフの折れ曲がった後の部分の 2 点（A，B の両方で入れはじめた点と満水になる点）から，傾きと切片を求める。\nグラフは 2 点 $${pt(t1, y1)}$，$${pt(T0, V)}$ を通るから，傾きは $\\frac{${V}-${y1}}{${T0}-${t1}}=${ab}$\n$y=${ab}x+c$ に $x=${t1}$，$y=${y1}$ を代入して $c=${y1 - ab * t1}$\n両方で入れるのは $x=${t1}$ から満水の $x=${T0}$ までだから，変域は $${t1}\\leqq x\\leqq ${T0}$\nよって $${ytx(ab, y1 - ab * t1)}$（$${t1}\\leqq x\\leqq ${T0}$）`, sp: 16, pts: 5, lv: 3 },
          { q: `別の日に，この空の水そうに，はじめは給水管 B だけで水を入れ，途中から A と B の両方で水を入れたところ，水を入れはじめてから ${T3.v} 分後に満水になりました。B だけで水を入れていたのは何分間ですか。`, a: `${s} 分間`, e: `【考え方】A，B それぞれが毎分入れる水の量を求め，B だけで入れていた時間を $t$ 分として，水の量の合計が ${V} L になる方程式をつくる。\nA は毎分 ${a} L，両方で入れると毎分 ${ab} L（式 $${ytx(ab, y1 - ab * t1)}$ の傾き）だから，B は毎分 $${ab}-${a}=${b}$（L）\nB だけで入れていた時間を $t$ 分とすると，そのあと A と B の両方で $(${T3.v}-t)$ 分入れるから\n$${b}t+${ab}(${T3.v}-t)=${V}$\n$${ab * T3.v}-${a}t=${V}$ より $${a}t=${ab * T3.v - V}$，$t=${s}$\nよって ${s} 分間`, sp: 22, pts: 6, lv: 3 },
        ],
      };
    } });

  /* ---- 図形の重なり（正方形が段のある図形を通りすぎる） ---- */
  /* 区間ごとの式 [x0, x1, 傾き, 切片] と，y=k となる x（増える部分・減る部分） */
  const ovPieces = (h1, h2, w1, w2, s) => { const W = w1 + w2, A0 = h1 * w1 + h2 * w2; return [[0, w1, F(h1), F(0)], [w1, W, F(h2), F(h1 * w1 - h2 * w1)], [W, s, F(0), F(A0)], [s, s + w1, F(-h1), F(A0 + h1 * s)], [s + w1, s + W, F(-h2), F(h2 * (s + W))]]; };
  const ovSols = (h1, h2, w1, w2, s, k) => { const sols = []; ovPieces(h1, h2, w1, w2, s).forEach(([x0, x1, p, q]) => { if (p.n === 0) return; const x = k.sub(q).div(p); if (x.cmp(x0) >= 0 && x.cmp(x1) <= 0 && !sols.some((z) => z.eq(x))) sols.push(x); }); return sols; };
  T({ id: 'ichiji_x_ex_overlap', kind: 'block', unit: U, level: 4, sub: 'nyushi', name: '正方形が図形を通りすぎるときの重なる部分の面積', kw: '入試 一次関数 図形 重なり 面積 動く 正方形 場合分け 変域',
    gen(r) {
      const o = tryUntil(() => {
        const h1 = r.int(2, 3), h2 = h1 + r.int(2, 3), w1 = r.int(2, 4), w2 = r.int(2, 4), s = r.int(Math.max(w1 + w2 + 1, h2), 8);
        const W = w1 + w2, A0 = h1 * w1 + h2 * w2, tg = F(r.int(h1 * w1 + 1, A0 - 1));
        return { h1, h2, w1, w2, s, c: r.int(1, w1 - 1), tg, sols: ovSols(h1, h2, w1, w2, s, tg) };
      }, (z) => z.w1 + z.w2 < z.s && z.h2 <= z.s && z.h1 * z.w1 !== z.h2 * z.w2 && z.sols.length === 2 && z.sols.every((x) => x.d <= 2), 3000);
      const { h1, h2, w1, w2, s, c } = o, W = w1 + w2, A0 = h1 * w1 + h2 * w2;
      /* 重なり：正方形が [x-s, x] にあるとき */
      const area = (x) => { const lo = F(Math.max(0, x.v - s)), hi = F(Math.min(x.v, W)); if (hi.cmp(lo) <= 0) return F(0); const cut = (p, q, h) => { const L = (q.cmp(hi) < 0 ? q : hi), R = (p.cmp(lo) > 0 ? p : lo); return L.cmp(R) > 0 ? L.sub(R).mul(h) : F(0); }; return cut(F(0), F(w1), h1).add(cut(F(w1), F(W), h2)); };
      /* 区間ごとの式 y = px + q */
      const pieces = ovPieces(h1, h2, w1, w2, s);
      pieces.forEach(([x0, x1, p, q]) => { [x0, x1, F(x0 + x1, 2)].forEach((x) => chkEq(val(p, q, x), area(F(x)), 'piece')); });
      const tgt = o.tg, sols = o.sols;
      sols.forEach((x) => chkEq(area(x), tgt, 'tgt'));
      const [x1s, x2s] = sols, fall = x2s.cmp(s + w1) <= 0 ? pieces[3] : pieces[4];
      /* 図：左に正方形 PQRS，右に図形 ABCDEF（A が左下） */
      const g = 2.6, x0 = 0.4, y0 = 0.9, fx0 = x0 + s + g, Pp = [x0, y0], Q = [x0 + s, y0], R = [x0 + s, y0 + s], Sq = [x0, y0 + s];
      const Ap = [fx0, y0], Bp = [fx0 + W, y0], Cp = [fx0 + W, y0 + h2], Dp = [fx0 + w1, y0 + h2], Ep = [fx0 + w1, y0 + h1], Fp = [fx0, y0 + h1], wid = fx0 + W + 0.6;
      const objs = [DK.seg([0, y0], [wid, y0], { w: 1.2 }), DK.txt([x0 + s / 2, y0 - 0.6], 'ℓ'),
        DK.poly([Pp, Q, R, Sq], ['P', 'Q', 'R', 'S'], 'soft'), DK.poly([Ap, Bp, Cp, Dp, Ep, Fp], ['A', 'B', 'C', 'D', 'E', 'F'], 'gray'),
        DK.seg([x0 + s * 0.3, y0 + s * 0.5], [x0 + s * 0.7, y0 + s * 0.5], { arrow: 'end', w: 1.4 }),
        DK.dimAway(Sq, R, `${s} cm`, Q, 0.7), DK.dimAway(Ap, Fp, `${h1} cm`, Bp, 0.7), DK.dimAway(Fp, Ep, `${w1} cm`, Ap, 0.6), DK.dimAway(Dp, Cp, `${w2} cm`, Ap, 0.6), DK.dimAway(Bp, Cp, `${h2} cm`, Ap, 0.7)];
      const fig = exFit(objs, [[0, 0], [wid, y0 + s + 1.2]], 0.3, 300);
      const ys = [0, w1, W, s, s + w1, s + W].map((x) => area(F(x)).v);
      return {
        instr: `右の図のように，直線 $\\ell$ 上に，1 辺が ${s} cm の正方形 PQRS と，2 つの長方形を組み合わせた図形 ABCDEF があります。正方形を $\\ell$ にそって矢印の向きに毎秒 1 cm の速さで動かします。点 Q が点 A に重なってから $x$ 秒後の，2 つの図形が重なっている部分の面積を $y$ cm² とします。正方形が図形 ABCDEF を通りすぎるまでを考えます。次の問いに答えなさい。`,
        fig,
        items: [
          { q: `$x=${c}$ のときの $y$ の値を求めなさい。`, a: `$y=${h1 * c}$`, e: `【考え方】正方形が ${c} cm 進んだとき，図形 ABCDEF と重なっている部分の形を考える。\n$x=${c}$ のとき，正方形の右はしは A から ${c} cm 進んだ位置にあり，$${c}\\leqq ${w1}$ だから，重なっているのは図形の左の部分だけ。\n重なっている部分は縦 ${h1} cm，横 ${c} cm の長方形だから，$y=${h1}\\times ${c}=${h1 * c}$`, sp: 10, pts: 4, lv: 2 },
          { q: `$${w1}\\leqq x\\leqq ${W}$ のとき，$y$ を $x$ の式で表しなさい。`, a: `$${ytx(h2, h1 * w1 - h2 * w1)}$`, e: `【考え方】重なっている部分を，図形の左の部分（縦 ${h1} cm）と右の部分（縦 ${h2} cm）に分けて考える。\n左の部分はすべて重なっているから，$${h1}\\times ${w1}=${h1 * w1}$（cm²）\n右の部分は，横が $(x-${w1})$ cm，縦が ${h2} cm の長方形が重なっているから，$${h2}(x-${w1})$（cm²）\n$y=${h1 * w1}+${h2}(x-${w1})$ より $${ytx(h2, h1 * w1 - h2 * w1)}$`, sp: 14, pts: 5, lv: 3 },
          { q: `$y=${tx(tgt)}$ となる $x$ の値を，すべて求めなさい。`, a: `$x=${tx(x1s)},\\ ${tx(x2s)}$`, e: `【考え方】$y$ は，増えていく → 一定 → 減っていく と変わる。$y=${tx(tgt)}$ になるのは，増えるときと減るときの 2 回だから，それぞれの区間の式で調べる。\n$0\\leqq x\\leqq ${W}$ で $y$ は ${ys[0]} から ${A0} まで増え，$${W}\\leqq x\\leqq ${s}$ では ${A0} のまま，そのあと減って $x=${s + W}$ で 0 になる。\n増えるとき：$${w1}\\leqq x\\leqq ${W}$ の式 $y=${polyTx([[F(h2), 'x']], F(h1 * w1 - h2 * w1))}$ に $y=${tx(tgt)}$ を代入して $x=${tx(x1s)}$\n減るとき：${fall === pieces[3] ? `正方形の左はしが図形の左の部分にある（$${s}\\leqq x\\leqq ${s + w1}$）から，$y=${A0}-${h1}(x-${s})$ に $y=${tx(tgt)}$ を代入して` : `正方形の左はしが図形の右の部分にある（$${s + w1}\\leqq x\\leqq ${s + W}$）から，$y=${h2}(${s + W}-x)$ に $y=${tx(tgt)}$ を代入して`} $x=${tx(x2s)}$\nよって $x=${tx(x1s)},\\ ${tx(x2s)}$`, sp: 32, pts: 6, lv: 4 },
        ],
      };
    } });

  /* ---- 四角形の面積を 2 等分する直線 ---- */
  T({ id: 'ichiji_x_ex_quad_bisect', kind: 'block', unit: U, level: 4, sub: 'nyushi', name: '四角形の面積を 2 等分する直線（頂点を通る）', kw: '入試 一次関数 四角形 面積 2等分 直線 座標 頂点 対角線',
    gen(r) {
      const o = tryUntil(() => {
        const a = r.int(3, 8), c = r.int(3, 8), p = r.int(1, 8), q = r.int(2, 8), V = r.pick(['A', 'B', 'B']);
        const S = F(a * q + p * c, 2), ab = line2([a, 0], [p, q]);
        let P = null, side = '', how = '';
        if (V === 'A') {
          const t = S.div(a); /* △OAP = a·t/2 = S/2 */
          if (t.cmp(0) > 0 && t.cmp(c) < 0) { P = [F(0), t]; side = 'OC'; }
        } else {
          const t1 = F(a).sub(S.div(q)), t2 = F(c).sub(S.div(p)); /* △PAB = (a−t)q/2，△PBC = (c−t)p/2 */
          if (t1.cmp(0) > 0) { P = [t1, F(0)]; side = 'OA'; } else if (t2.cmp(0) > 0) { P = [F(0), t2]; side = 'OC'; }
        }
        return { a, c, p, q, V, S, ab, P, side, how };
      }, (z) => {
        if (z.p === z.a || !z.P) return false;
        if (z.q * z.a + z.c * z.p <= z.a * z.c) return false; /* 凸な四角形（B が直線 AC より上） */
        const Vp = z.V === 'A' ? [z.a, 0] : [z.p, z.q];
        if (z.P[0].eq(Vp[0])) return false;
        const L = line2(Vp, z.P);
        return z.P[0].d <= 2 && z.P[1].d <= 2 && L.a.d <= 4 && L.b.d <= 4 && z.ab.b.d <= 3 && !(z.P[0].eq(0) && z.P[1].eq(0));
      }, 3000);
      const { a, c, p, q, V, S, ab, P, side } = o, Vp = V === 'A' ? [a, 0] : [p, q], L = line2(Vp, P), half = S.div(2);
      /* 検算：くつひもの式で，分けた片方の面積が半分 */
      const shoe = (pts) => { let s2 = F(0); pts.forEach((u, i) => { const w = pts[(i + 1) % pts.length]; s2 = s2.add(F(u[0]).mul(F(w[1])).sub(F(w[0]).mul(F(u[1])))); }); return s2.abs().div(2); };
      chkEq(shoe([[0, 0], [a, 0], [p, q], [0, c]]), S, 'quadS');
      const part = V === 'A' ? shoe([[0, 0], [a, 0], P]) : side === 'OA' ? shoe([P, [a, 0], [p, q]]) : shoe([P, [p, q], [0, c]]);
      chkEq(part, half, 'quad half');
      const xm = Math.max(a, p) + 2, ym = Math.max(c, q) + 2;
      let expl;
      if (V === 'A') expl = `対角線 AC で分けると △OAC $=\\frac{1}{2}\\times ${a}\\times ${c}=${tx(F(a * c, 2))}$ で，面積の半分 $${tx(half)}$ より大きいから，直線は辺 OC と交わる。その点を P$(0,\\ t)$ とすると，△OAP $=\\frac{1}{2}\\times ${a}\\times t=${tx(half)}$ より $t=${tx(P[1])}$。2 点 A，P を通る直線だから，$${ytx(L.a, L.b)}$`;
      else if (side === 'OA') expl = `対角線 OB で分けると △OAB $=\\frac{1}{2}\\times ${a}\\times ${q}=${tx(F(a * q, 2))}$ で，面積の半分 $${tx(half)}$ より大きいから，直線は辺 OA と交わる。その点を P$(t,\\ 0)$ とすると，△PAB $=\\frac{1}{2}\\times (${a}-t)\\times ${q}=${tx(half)}$ より $t=${tx(P[0])}$。2 点 B，P を通る直線だから，$${ytx(L.a, L.b)}$`;
      else expl = `対角線 OB で分けると △OBC $=\\frac{1}{2}\\times ${c}\\times ${p}=${tx(F(c * p, 2))}$ で，面積の半分 $${tx(half)}$ より大きいから，直線は辺 OC と交わる。その点を P$(0,\\ t)$ とすると，△PBC $=\\frac{1}{2}\\times (${c}-t)\\times ${p}=${tx(half)}$ より $t=${tx(P[1])}$。2 点 B，P を通る直線だから，$${ytx(L.a, L.b)}$`;
      return {
        instr: `右の図のように，座標平面上に 4 点 O$(0,\\ 0)$，A$${pt(a, 0)}$，B$${pt(p, q)}$，C$${pt(0, c)}$ があります。座標の 1 目もりを 1 cm として，次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: -1, xmax: xm, ymin: -1, ymax: ym, cell: Math.max(15, Math.min(20, Math.floor(240 / Math.max(xm, ym)))), ticks: false, polys: [{ p: [[0, 0], [a, 0], [p, q], [0, c]], n: ['', 'A', 'B', 'C'] }], apolys: [{ p: [Vp, [P[0].v, P[1].v]], open: true, dash: true }], apts: [{ l: 'P', x: P[0].v, y: P[1].v }] } },
        items: [
          { q: '直線 AB の式を求めなさい。', a: `$${ytx(ab.a, ab.b)}$`, e: `【考え方】2 点 A，B の座標から傾きを求め，A の座標を代入して切片を求める。\n傾きは $\\frac{${q}-0}{${p}-${a}}=${tx(ab.a)}$ だから $y=${polyTx([[ab.a, 'x']])}+b$\nA$${pt(a, 0)}$ を通るから，$x=${a}$，$y=0$ を代入して $b=${tx(ab.b)}$\nよって $${ytx(ab.a, ab.b)}$`, sp: 12, pts: 4, lv: 2 },
          { q: '四角形 OABC の面積を求めなさい。', a: `$${tx(S)}$ cm²`, e: `【考え方】対角線 OB で 2 つの三角形 △OAB と △OBC に分け，面積の和を求める。\n△OAB は OA $=${a}$ を底辺，B の $y$ 座標 ${q} を高さとして $\\frac{1}{2}\\times ${a}\\times ${q}=${tx(F(a * q, 2))}$\n△OBC は OC $=${c}$ を底辺，B の $x$ 座標 ${p} を高さとして $\\frac{1}{2}\\times ${c}\\times ${p}=${tx(F(c * p, 2))}$\n合計は $${tx(F(a * q, 2))}+${tx(F(c * p, 2))}=${tx(S)}$\nよって $${tx(S)}$ cm²`, sp: 14, pts: 5, lv: 3 },
          { q: `点 ${V} を通り，四角形 OABC の面積を 2 等分する直線の式を求めなさい。`, a: `$${ytx(L.a, L.b)}$`, e: `【考え方】面積の半分は $${tx(half)}$ cm²。頂点 ${V} を通る直線が，どの辺と交わるかを対角線の三角形の面積と比べて決め，その交点 P を文字で表して面積の式をつくる。\n${expl.split('。').join('。\n')}`, sp: 32, pts: 6, lv: 4 },
        ],
      };
    } });

  /* ---- 2 人の間の道のり ---- */
  /* [D, A の速さ, B の速さ, B が出発する時刻]：出会う時刻・着く時刻が整数で，A が着く時刻は 5 の倍数（グラフで読める） */
  const EXD = (() => {
    const out = [];
    [2000, 2400, 3000, 3600, 4000].forEach((D) => [50, 60, 75, 80, 100].forEach((vA) => [150, 200, 240, 250, 300].forEach((vB) => { for (let t0 = 3; t0 <= 12; t0++) {
      const TA = F(D, vA), TB = F(D, vB).add(t0), m = F(D + vB * t0, vA + vB);
      if (!(TA.isInt && TA.v % 5 === 0 && TA.v <= 50 && TB.isInt && TB.cmp(TA) < 0 && m.isInt)) continue;
      const ds = [];
      for (let d = 200; d <= 1400; d += 100) {
        const s1 = F(D - d + vB * t0, vA + vB), s2 = F(D + d + vB * t0, vA + vB);
        if (s1.isInt && s2.isInt && s1.cmp(t0) > 0 && s2.cmp(TB) < 0 && D - vA * t0 > d && d < vA * TB.v) ds.push(d);
      }
      if (ds.length) out.push([D, vA, vB, t0, ds]);
    } })));
    return out;
  })();
  T({ id: 'ichiji_x_ex_distance', kind: 'block', unit: U, level: 4, sub: 'nyushi', name: '向かいあって進む 2 人の間の道のり（グラフ）', kw: '入試 一次関数 利用 グラフ 速さ ダイヤグラム 出会う 2人の間 道のり 何分後',
    gen(r) {
      const [D, vA, vB, t0, ds] = r.pick(EXD), d = r.pick(ds), TA = D / vA, TB = D / vB + t0, m = (D + vB * t0) / (vA + vB);
      const s1 = (D - d + vB * t0) / (vA + vB), s2 = (D + d + vB * t0) / (vA + vB);
      /* 2 人の間の道のり（区間ごと） */
      const gap = (x) => { const xa = F(vA).mul(x), xb = F(x).cmp(t0) <= 0 ? F(D) : F(x).cmp(TB) >= 0 ? F(0) : F(D).sub(F(vB).mul(F(x).sub(t0))); return xa.sub(xb).abs(); };
      chkEq(gap(s1), d, 'd1'); chkEq(gap(s2), d, 'd2'); chkEq(gap(m), 0, 'meet');
      /* ほかに解がないこと：1 分きざみ＋区間のはしで確かめる（増減は区間ごとに一定） */
      let n = 0; for (let x = 0; x < TA; x++) { const g0 = gap(F(x)).sub(d).v, g1 = gap(F(x + 1)).sub(d).v; if (g0 === 0) n++; else if (g0 * g1 < 0) n++; }
      if (n !== 2) throw new Error('dist n');
      const sy = [500, 400, 600].find((v) => D % v === 0 && D / v <= 8), xm = TA + 5;
      return {
        instr: `P 町と Q 町は ${D} m はなれています。A さんは P 町から Q 町へ歩いて向かいました。B さんは，A さんが出発してから ${t0} 分後に Q 町を自転車で出発し，分速 ${vB} m で P 町へ向かいました。右のグラフは，A さんが出発してから $x$ 分後の，P 町からの道のりを $y$ m として，2 人の進むようすを表したものです。2 人はそれぞれ一定の速さで進むものとします。次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: D + sy, sx: 5, sy, cell: Math.max(20, Math.min(30, Math.floor(300 / (xm / 5)))), cellY: 22, xl: '（分）', yl: '（m）', polys: [{ p: [[0, 0], [TA, D]], open: true, n: ['', 'A'] }, { p: [[t0, D], [TB, 0]], open: true, n: ['B', ''] }], pts: [{ l: '', x: TA, y: D, g: true }] } },
        items: [
          { q: 'A さんの歩く速さは分速何 m ですか。', a: `分速 ${vA} m`, e: `【考え方】速さ＝道のり÷時間。グラフで，A さんが目的地に着くまでの時間を読みとる。\nグラフより，A さんは ${TA} 分で ${D} m 進むから，$${D}\\div ${TA}=${vA}$\nよって 分速 ${vA} m`, sp: 10, pts: 4, lv: 2 },
          { q: '2 人が出会うのは，A さんが出発してから何分後ですか。', a: `${m} 分後`, e: `【考え方】出会うのは 2 つのグラフが交わるときだから，A さんと B さんの式をつくり，連立方程式として解く。\nA さんは原点を通り傾きが ${vA} だから $y=${vA}x$\nB さんは $x=${t0}$ のとき $y=${D}$ で，1 分間に ${vB} m ずつ減るから $y=-${vB}x+b$ に代入して $b=${D + vB * t0}$ より $y=-${vB}x+${D + vB * t0}$\n$${vA}x=-${vB}x+${D + vB * t0}$ より $x=${m}$\nよって ${m} 分後`, sp: 16, pts: 5, lv: 3 },
          { q: `2 人の間の道のりが ${d} m になるのは，A さんが出発してから何分後と何分後ですか。`, a: `${s1} 分後と ${s2} 分後`, e: `【考え方】2 人の間の道のりは，B さんの式と A さんの式の $y$ の差。出会う前と出会ったあとの 2 回，差が ${d} m になる。\n出会う前は B さんのグラフが A さんのグラフの上にあるから，$(-${vB}x+${D + vB * t0})-${vA}x=${d}$ より $x=${s1}$\n出会ったあとは A さんのグラフが B さんのグラフの上にあるから，$${vA}x-(-${vB}x+${D + vB * t0})=${d}$ より $x=${s2}$\n$x=${s2}$ は B さんが着く ${TB} 分後より前だから，式が使える範囲にあり，問題に合う。\nよって ${s1} 分後と ${s2} 分後`, sp: 32, pts: 6, lv: 4 },
        ],
      };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：一次関数・変化の割合） ---- */
(() => {
  'use strict';
  const U = 'ichiji';
  const ytx = (a, b) => c2Ytx(F(a), F(b));                 /* 'y=ax+b' */
  const lin = (a, b, x) => F(a).mul(F(x)).add(F(b));
  const rateOf = (x1, y1, x2, y2) => F(y2).sub(F(y1)).div(F(x2).sub(F(x1)));
  const num = (v) => { const f = F(v); return decStr(f) || tx(f); };   /* 小数で書けるなら小数 */
  const hyp = (a) => (a < 0 ? `-\\frac{${-a}}{x}` : `\\frac{${a}}{x}`);
  const KANA = ['ア', 'イ', 'ウ', 'エ'];
  const isArith = (xs) => xs.every((x, i) => i < 2 || x - xs[i - 1] === xs[1] - xs[0]);
  /* 等間隔でない 4 つの x の値 */
  const irr = (r, pool) => tryUntil(() => r.sample(pool, 4).sort((u, v) => u - v), (xs) => !isArith(xs));
  const range = (lo, hi, st) => { const o = []; for (let v = lo; v <= hi; v += (st || 1)) o.push(v); return o; };
  /* 「y の値が s だけ増える／減る」 */
  const chg = (v) => { const f = F(v); return f.cmp(0) > 0 ? `${num(f)} 増える` : `${num(f.neg())} 減る`; };

  /* =================================================================
     応用（level 3）
     ================================================================= */

  /* ---- 式が分からない一次関数の表の空らん（変化の割合が一定であることを使う） ---- */
  T({ id: 'ichiji_x_g_table_fill', unit: U, level: 2, sub: 'kansu', name: '変化の割合が一定であることから表の空らんをうめる（式なし）', kw: '一次関数 表 空らん 変化の割合 一定 増加量 応用', instr: '次の問いに答えなさい。', sp: 22, pts: 6, aw: 60,
    gen(r) {
      const o = tryUntil(() => {
        const d = r.pick([1, 1, 2]), a = d === 2 ? F(r.pick([-5, -3, -1, 1, 3, 5]), 2) : F(r.nz(-4, 4)), b = r.nz(-9, 9);
        const xs = r.sample(d === 2 ? range(-8, 12, 2) : range(-6, 9), 5).sort((u, v) => u - v), ys = xs.map((x) => lin(a, b, x));
        const [i, j] = r.sample([0, 1, 2, 3, 4], 2).sort((u, v) => u - v), blanks = [0, 1, 2, 3, 4].filter((k) => k !== i && k !== j), xb = r.pick(blanks);
        return { a, b, xs, ys, i, j, blanks, xb };
      }, (z) => z.j - z.i >= 2 && !isArith(z.xs) && z.ys.every((y) => y.isInt && Math.abs(y.v) <= 30)
        && !(z.xs[z.i] === 0 || z.xs[z.j] === 0));
      const { xs, ys, i, j, blanks, xb } = o;
      /* 検算：知っている 2 組だけから変化の割合を求め，空らんを別に計算する */
      const rt = rateOf(xs[i], ys[i], xs[j], ys[j]);
      chkEq(rt, o.a, 'rate');
      const xr = ['$x$'], yr = ['$y$'], ans = [], how = [];
      let k = 0;
      xs.forEach((x, c) => {
        if (!blanks.includes(c)) { xr.push(`$${x}$`); yr.push(`$${tx(ys[c])}$`); return; }
        const L = KANA[k++];
        if (c === xb) {
          const xx = F(xs[i]).add(ys[c].sub(ys[i]).div(rt)); chkEq(xx, x, 'xblank');
          xr.push(L); yr.push(`$${tx(ys[c])}$`); ans.push(`${L} $${tx(xx)}$`);
          how.push(`${L}：$y$ の増加量は $${tx(ys[c])}-${txp(ys[i])}=${tx(ys[c].sub(ys[i]))}$ だから，$x$ の増加量は $${tx(ys[c].sub(ys[i]))}\\div ${txp(rt)}=${tx(xx.sub(xs[i]))}$ で，$x=${xs[i]}+${txp(xx.sub(xs[i]))}=${tx(xx)}$`);
        } else {
          const yy = ys[i].add(rt.mul(x - xs[i])); chkEq(yy, ys[c], 'yblank');
          xr.push(`$${x}$`); yr.push(L); ans.push(`${L} $${tx(yy)}$`);
          how.push(`${L}：$x$ の増加量は $${x}-${txp(xs[i])}=${x - xs[i]}$ だから，$y$ の増加量は $${txp(rt)}\\times ${txp(x - xs[i])}=${tx(rt.mul(x - xs[i]))}$ で，$y=${tx(ys[i])}+${txp(rt.mul(x - xs[i]))}=${tx(yy)}$`);
        }
      });
      return {
        q: '次の表は，$y$ が $x$ の一次関数であるときの，$x$ と $y$ の値の対応を表したものです。表のア〜ウにあてはまる数を求めなさい。',
        fig: { t: 'table', p: { rows: [xr, yr] } },
        a: `${ans.join('，')}`,
        e: `【考え方】一次関数では変化の割合が一定で，（$y$ の増加量）＝（変化の割合）×（$x$ の増加量）。表の 2 組の値から変化の割合を求めて使う。\n$x=${xs[i]}$，$x=${xs[j]}$ のとき $y$ の値が表にあるから，変化の割合は $\\frac{${tx(ys[j])}-${txp(ys[i])}}{${xs[j]}-${txp(xs[i])}}=${tx(rt)}$\n${how.join('\n')}\nよって ${ans.join('，')}`,
      };
    } });

  /* ---- 表から，一次関数と考えられるものを選び，x が 1 増えたときの y の変化を答える ---- */
  const CTX = {
    tank: (r) => { const m = r.int(2, 5), c = r.int(4, 15); return { s: '水そうに水を入れ始めてから $x$ 分後の水面の高さ $y$ cm', xs: irr(r, range(0, 10)), f: (x) => F(m * x + c), lin: true, rate: F(m) }; },
    spring: (r) => { const k = r.int(1, 4), L = r.int(8, 14); return { s: 'ばねにつるすおもりの重さ $x$ g と，そのときのばねの長さ $y$ cm', xs: irr(r, range(0, 60, 10)), f: (x) => F(10 * L + k * x, 10), lin: true, rate: F(k, 10) }; },
    senkou: (r) => { const m = r.pick([F(-1), F(-1, 2), F(-3, 2)]), L = r.int(19, 24); return { s: '線香に火をつけてから $x$ 分後の線香の長さ $y$ cm', xs: irr(r, range(0, 12, 2)), f: (x) => m.mul(x).add(L), lin: true, rate: m }; },
    drain: (r) => { const m = r.int(2, 6), c = r.int(60, 90); return { s: '水そうから水をぬき始めてから $x$ 分後の水そうの水の量 $y$ L', xs: irr(r, range(0, 10)), f: (x) => F(c - m * x), lin: true, rate: F(-m) }; },
    note: (r) => { const p = r.pick([80, 90, 110, 120, 150]); return { s: '同じノートを $x$ 冊買ったときの代金 $y$ 円', xs: irr(r, range(1, 10)), f: (x) => F(p * x), lin: true, rate: F(p) }; },
    perim: (r) => ({ s: '1 辺が $x$ cm の正方形の周の長さ $y$ cm', xs: irr(r, range(1, 10)), f: (x) => F(4 * x), lin: true, rate: F(4) }),
    plant: (r) => { const k = r.int(2, 5), c = r.int(3, 10), xs = irr(r, range(1, 12)); return { s: 'ある植物の芽が出てから $x$ 日後の高さ $y$ cm', xs, f: (x) => F(c + k * xs.indexOf(x)), lin: false }; },
    snow: (r) => { const k = r.int(2, 4), c = r.int(1, 5), xs = irr(r, range(1, 8)); return { s: '雪がふり始めてから $x$ 時間後の積雪の深さ $y$ cm', xs, f: (x) => F(c + k * xs.indexOf(x)), lin: false }; },
    inverse: (r) => { const S = r.pick([24, 36, 48, 60]), dv = range(1, 20).filter((k) => S % k === 0); return { s: `${S} km の道のりを時速 $x$ km で進むときにかかる時間 $y$ 時間`, xs: r.sample(dv, 4).sort((u, v) => u - v), f: (x) => F(S, x), lin: false }; },
    area: (r) => ({ s: '1 辺が $x$ cm の正方形の面積 $y$ cm²', xs: r.sample(range(1, 8), 4).sort((u, v) => u - v), f: (x) => F(x * x), lin: false }),
  };
  T({ id: 'ichiji_x_g_which_table', unit: U, level: 2, sub: 'kansu', name: '表から一次関数と考えられるものを選ぶ（x が 1 増えたときの y の変化）', kw: '一次関数 表 判断 変化の割合 一定 身のまわり 水そう ばね 線香 選ぶ 応用', instr: '次の問いに答えなさい。', sp: 20, pts: 6, aw: 90,
    gen(r) {
      const nL = r.pick([1, 2, 2, 3]);
      const keys = r.shuffle(r.sample(['tank', 'spring', 'senkou', 'drain', 'note', 'perim'], nL).concat(r.sample(['plant', 'snow', 'inverse', 'area'], 4 - nL)));
      const tabs = keys.map((k) => { const c = CTX[k](r); return Object.assign(c, { ys: c.xs.map(c.f) }); });
      const rows = [], why = [], pick = [];
      tabs.forEach((t, i) => {
        const L = KANA[i], rs = t.xs.slice(1).map((x, c) => rateOf(t.xs[c], t.ys[c], x, t.ys[c + 1]));
        const isLin = rs.every((v) => v.eq(rs[0]));
        if (isLin !== t.lin) throw new Error('検算NG lin');
        if (t.ys.some((y) => y.cmp(0) <= 0 || !(decStr(y)))) throw new Error('値');
        /* 表は 2 つずつ横に並べる（ア・イ が上，ウ・エ が下） */
        const rx = [`${L}　$x$`].concat(t.xs.map((x) => `$${x}$`)), ry = ['　　$y$'].concat(t.ys.map((y) => `$${num(y)}$`));
        if (i % 2 === 0) rows.push(rx, ry); else { rows[rows.length - 2].push(...rx); rows[rows.length - 1].push(...ry); }
        if (isLin) {
          chkEq(rs[0], t.rate, 'rate');
          chkEq(t.f(t.xs[0] + 1).sub(t.f(t.xs[0])), t.rate, 'plus1');
          why.push(`${L} は $${num(rs[0])}$ で一定`); pick.push(`${L}（$y$ は ${chg(rs[0])}）`);
        } else why.push(`${L} は ${rs.map((v) => `$${num(v)}$`).join('，')} で一定でない`);
      });
      if (!pick.length || pick.length === 4) throw new Error('数');
      return {
        q: `次のア〜エは，2 つの数量 $x$，$y$ の関係を調べ，その一部を表にまとめたものです。$y$ が $x$ の一次関数であると考えられるものをすべて選びなさい。また，選んだものについて，$x$ が 1 増えると $y$ はどれだけ変わるか答えなさい。\n${tabs.map((t, i) => `${KANA[i]}　${t.s}`).join('\n')}`,
        fig: { t: 'table', p: { rows, head: false } },
        a: `${pick.join('，')}`,
        e: `【考え方】一次関数では変化の割合（$y$ の増加量 ÷ $x$ の増加量）が一定。表のとなりあう値どうしで変化の割合を調べる。\n${why.join('\n')}\n変化の割合が一定のものが一次関数だから（比例 $y=ax$ も，$b=0$ の一次関数），選んだものは $x$ が 1 増えるときの $y$ の変化が変化の割合に等しい。\nよって ${pick.join('，')}`,
      };
    } });

  /* ---- 反比例と一次関数の変化の割合をくらべる（大問） ---- */
  T({ id: 'ichiji_x_g_hanpi', kind: 'block', unit: U, level: 3, sub: 'kansu', name: '反比例と一次関数の変化の割合をくらべる', kw: '一次関数 反比例 変化の割合 一定 くらべる 説明 応用',
    gen(r) {
      const o = tryUntil(() => {
        const A = r.pick([6, 8, 12, 18, 24, 36]), a = r.chance(0.75) ? A : -A, dv = range(1, 12).filter((k) => A % k === 0);
        const [p, q, s] = r.sample(dv, 3).sort((u, v) => u - v);
        const sg = r.chance(0.3) ? -1 : 1, [p2, q2] = r.sample(dv, 2).map((k) => sg * k).sort((u, v) => u - v);
        const r3 = F(-a, p2 * q2), u = r.nz(-4, 4), n3 = r.nz(-8, 8), v = r3.mul(u).add(n3);
        return { a, p, q, s, p2, q2, r3, u, n3, v, m: r.nz(-5, 5), n: r.nz(-9, 9) };
      }, (z) => z.r3.d <= 2 && z.v.isInt && Math.abs(z.v.v) <= 15 && Math.abs(z.r3.v) <= 12 && !(z.p2 === z.p && z.q2 === z.q) && !(z.p2 === z.q && z.q2 === z.s), 2000);
      const { a, p, q, s, p2, q2, r3, u, n3, v, m, n } = o;
      const Y = (x) => F(a, x), r1 = rateOf(p, Y(p), q, Y(q)), r2 = rateOf(q, Y(q), s, Y(s)), r3c = rateOf(p2, Y(p2), q2, Y(q2));
      chkEq(r1, F(-a, p * q), 'r1'); chkEq(r2, F(-a, q * s), 'r2'); chkEq(r3c, r3, 'r3');
      if (r1.eq(r2)) throw new Error('検算NG r1=r2');
      chkEq(lin(r3, n3, u), v, 'pass');
      return {
        instr: `関数 $y=${hyp(a)}$ について，次の問いに答えなさい。`,
        items: [
          { q: `$x$ の値が $${p}$ から $${q}$ まで増加するときと，$${q}$ から $${s}$ まで増加するときの変化の割合を，それぞれ求めなさい。`,
            a: `$${p}$ から $${q}$ まで $${tx(r1)}$，$${q}$ から $${s}$ まで $${tx(r2)}$`,
            e: `【考え方】変化の割合＝（$y$ の増加量）÷（$x$ の増加量）。それぞれの $x$ の値に対する $y$ の値を求めてから計算する。\n$x=${p}$，$${q}$，$${s}$ のとき，$y=${tx(Y(p))}$，$${tx(Y(q))}$，$${tx(Y(s))}$\n$${p}$ から $${q}$ まで：$\\frac{${tx(Y(q))}-${txp(Y(p))}}{${q}-${txp(p)}}=${tx(r1)}$\n$${q}$ から $${s}$ まで：$\\frac{${tx(Y(s))}-${txp(Y(q))}}{${s}-${txp(q)}}=${tx(r2)}$\nよって $${p}$ から $${q}$ まで $${tx(r1)}$，$${q}$ から $${s}$ まで $${tx(r2)}$`, sp: 22, pts: 4, lv: 2, aw: 70 },
          { q: `一次関数 $${ytx(m, n)}$ の変化の割合とくらべて，関数 $y=${hyp(a)}$ の変化の割合にはどのようなちがいがありますか。説明しなさい。`,
            a: `一次関数 $${ytx(m, n)}$ の変化の割合は，$x$ の値がどの範囲で増加しても $${m}$ で一定である。関数 $y=${hyp(a)}$ の変化の割合は，たとえば $x$ の値が $${p}$ から $${q}$ まで増加するときは $${tx(r1)}$，$${q}$ から $${s}$ まで増加するときは $${tx(r2)}$ のように，$x$ の値の範囲によって変わり，一定ではない。`,
            e: `【考え方】一次関数の変化の割合は $x$ の係数に等しくつねに一定。反比例は，$x$ の範囲を変えて変化の割合を計算し，値がちがうことを示す。\n一次関数 $${ytx(m, n)}$ の変化の割合は，$x$ の係数の $${m}$ で一定\n$y=${hyp(a)}$ は，$${p}$ から $${q}$ までで $${tx(r1)}$，$${q}$ から $${s}$ までで $${tx(r2)}$ と，$x$ の範囲によって値が変わる。\nこのように「変化の割合が一定かどうか」がちがいである。`, sp: 30, pts: 4, lv: 2 },
          { q: `ある一次関数の変化の割合は，関数 $y=${hyp(a)}$ で $x$ の値が $${p2}$ から $${q2}$ まで増加するときの変化の割合と等しく，そのグラフは点 $(${u},\\ ${tx(v)})$ を通ります。この一次関数の式を求めなさい。`,
            a: `$${ytx(r3, n3)}$`,
            e: `【考え方】まず $y=${hyp(a)}$ で $x$ が $${p2}$ から $${q2}$ まで増加するときの変化の割合を求める。一次関数の変化の割合は傾きに等しいから，あとは通る点の座標を代入して $b$ を求める。\n$x=${p2}$ のとき $y=${tx(Y(p2))}$，$x=${q2}$ のとき $y=${tx(Y(q2))}$ だから，変化の割合は $\\frac{${tx(Y(q2))}-${txp(Y(p2))}}{${q2}-${txp(p2)}}=${tx(r3)}$\n一次関数の傾きが $${tx(r3)}$ だから，$y=${polyTx([[r3, 'x']])}+b$\n点 $(${u},\\ ${tx(v)})$ を通るから，$x=${u}$，$y=${tx(v)}$ を代入して $b=${n3}$\nよって $${ytx(r3, n3)}$`, sp: 26, pts: 5, lv: 3 },
        ],
      };
    } });

  /* =================================================================
     入試（level 4）
     ================================================================= */

  /* ---- 文字をふくむ表と条件（和・何倍）から一次関数の式を決める ---- */
  T({ id: 'ichiji_x_exg_table_letter', unit: U, level: 3, sub: 'kansu', name: '文字をふくむ表と条件（和・何倍）から一次関数の式を決める', kw: '入試 一次関数 表 文字 条件 和 倍 連立方程式 式 変化の割合', instr: '次の問いに答えなさい。', sp: 30, pts: 6, aw: 70,
    gen(r) {
      const kind = r.int(1, 2);
      const o = tryUntil(() => {
        const a = r.chance(0.75) ? F(r.nz(-4, 4)) : F(r.pick([-3, -1, 1, 3]), 2), b = r.nz(-8, 8);
        const xs = r.sample(range(-4, 6), 3).sort((u, v) => u - v), kk = r.int(0, 2), ys = xs.map((x) => lin(a, b, x));
        const [i1, i2] = [0, 1, 2].filter((i) => i !== kk);
        const P = ys[i1], Q = ys[i2], k = P.eq(0) ? null : Q.div(P);
        return { a, b, xs, kk, ys, i1, i2, P, Q, k };
      }, (z) => {
        if (!z.ys.every((y) => y.isInt && Math.abs(y.v) <= 20) || z.P.eq(0) || z.Q.eq(0)) return false;
        const x0 = z.xs[z.kk], x1 = z.xs[z.i1], x2 = z.xs[z.i2];
        if (kind === 1) return 2 * x0 - (x1 + x2) !== 0 && !z.P.add(z.Q).eq(0);
        if (!z.k || !z.k.isInt || Math.abs(z.k.v) < 2 || Math.abs(z.k.v) > 5) return false;
        const k = z.k.v; return x0 * (1 - k) - (x2 - k * x1) !== 0;
      }, 4000);
      const { a, b, xs, kk, ys, i1, i2, P, Q } = o, x0 = xs[kk], y0 = ys[kk], x1 = xs[i1], x2 = xs[i2];
      /* 検算：2 つの式を連立方程式としてクラメルの公式で解き，もとの a，b と比べる */
      let c1, d1, e1, cond, eq2;
      if (kind === 1) {
        const S = P.add(Q); c1 = F(x1 + x2); d1 = F(2); e1 = S; cond = `$p+q=${tx(S)}$`;
        eq2 = `$p+q=${tx(S)}$ より $${polyTx([[c1, 'a'], [d1, 'b']])}=${tx(S)}$`;
      } else {
        const k = o.k.v, inner = polyTx([[x1, 'a'], [1, 'b']]), wrap = x1 === 0 ? inner : `(${inner})`;
        c1 = F(x2 - k * x1); d1 = F(1 - k); e1 = F(0); cond = `$q=${k}p$`;
        eq2 = `$q=${k}p$ より $${polyTx([[x2, 'a'], [1, 'b']])}=${k}${wrap}$，整理すると $${polyTx([[c1, 'a'], [d1, 'b']])}=0$`;
      }
      const det = F(x0).mul(d1).sub(c1);
      if (det.eq(0)) throw new Error('det');
      const aa = y0.mul(d1).sub(e1).div(det), bb = F(x0).mul(e1).sub(c1.mul(y0)).div(det);
      chkEq(aa, a, 'a'); chkEq(bb, b, 'b');
      chkEq(lin(aa, bb, x1), P, 'p'); chkEq(lin(aa, bb, x2), Q, 'q');
      const yr = ['$y$'];
      xs.forEach((x, c) => yr.push(c === kk ? `$${tx(y0)}$` : c === i1 ? '$p$' : '$q$'));
      return {
        q: `次の表は，$y$ が $x$ の一次関数であるときの，$x$ と $y$ の値の対応の一部を表したものです。${cond} であるとき，この一次関数の式を求めなさい。また，$p$，$q$ の値を求めなさい。`,
        fig: { t: 'table', p: { rows: [['$x$'].concat(xs.map((x) => `$${x}$`)), yr] } },
        a: `$${ytx(a, b)}$，$p=${tx(P)}$，$q=${tx(Q)}$`,
        e: `【考え方】式を $y=ax+b$ とおき，表の値と条件から $a$，$b$ についての連立方程式をつくって解く。\n$x=${x0}$ のとき $y=${tx(y0)}$ だから $${polyTx([[x0, 'a'], [1, 'b']])}=${tx(y0)}$\n$p=${polyTx([[x1, 'a'], [1, 'b']])}$，$q=${polyTx([[x2, 'a'], [1, 'b']])}$ で，${eq2}\nこれらを連立方程式として解くと $a=${tx(a)}$，$b=${b}$ だから $${ytx(a, b)}$\n$p$，$q$ は $x=${x1}$，$x=${x2}$ を代入して $p=${tx(P)}$，$q=${tx(Q)}$\nよって $${ytx(a, b)}$，$p=${tx(P)}$，$q=${tx(Q)}$`,
      };
    } });

  /* ---- 反比例と一次関数の変化の割合・増加量の条件 ---- */
  /* a/k を文字式で：a/2，-a/3，a */
  const aOver = (k) => (k === 1 ? 'a' : k === -1 ? '-a' : k < 0 ? `-\\frac{a}{${-k}}` : `\\frac{a}{${k}}`);
  T({ id: 'ichiji_x_exg_hanpi_a', unit: U, level: 3, sub: 'kansu', name: '反比例 y＝a/x と一次関数の変化の割合・増加量の条件から a を求める', kw: '入試 一次関数 反比例 変化の割合 増加量 比例定数 等しい', instr: '次の問いに答えなさい。', sp: 28, pts: 6,
    gen(r) {
      const kind = r.int(1, 3);
      const o = tryUntil(() => {
        const a = r.nz(-6, 6) * r.pick([1, 2, 3, 4, 6]), sg = r.chance(0.25) ? -1 : 1;
        const [p, q, s] = r.sample([1, 2, 3, 4, 5, 6, 8], 3).map((k) => k * sg).sort((u, v) => u - v);
        const rt = F(-a, p * q), D = F(a, q).sub(F(a, p));
        let m = null, s0 = 0, u0 = 0;
        if (kind === 2 && D.isInt && !D.eq(0)) {
          const ms = range(1, 12).filter((k) => D.v % k === 0 && Math.abs(D.v) / k <= 6 && Math.abs(D.v) / k >= 2).map((k) => (D.v > 0 ? k : -k));
          if (ms.length) { m = r.pick(ms); s0 = r.int(-4, 3); u0 = s0 + D.v / m; }
        }
        return { a, p, q, s, rt, D, m, s0, u0, n: r.nz(-9, 9) };
      }, (z) => Math.abs(z.a) >= 4 && (kind === 2 ? z.m !== null : z.rt.d <= 3 && Math.abs(z.rt.n) <= 12), 3000);
      const { a, p, q, s, rt, D, m, s0, u0, n } = o;
      const c1 = F(1, q).sub(F(1, p)), rc = c1.div(q - p), ca = (c) => polyTx([[c, 'a']]);
      chkEq(F(a, q).sub(F(a, p)).div(q - p), rt, 'rate');
      chkEq(c1.mul(a), D, 'inc');
      const sub = p < 0 ? `(${aOver(p)})` : aOver(p);
      const head = `$x=${p}$ のとき $y=${aOver(p)}$，$x=${q}$ のとき $y=${aOver(q)}$ だから，$y$ の増加量は $${aOver(q)}-${sub}=${ca(c1)}$`;
      const rateTx = q - p === 1 ? `変化の割合も $${ca(rc)}$` : `変化の割合は $${ca(c1)}\\div ${q - p}=${ca(rc)}$`;
      if (kind === 1) {
        chkEq(rt.div(rc), a, 'k1');
        return { q: `関数 $y=\\frac{a}{x}$ について，$x$ の値が $${p}$ から $${q}$ まで増加するときの変化の割合は，一次関数 $${ytx(rt, n)}$ の変化の割合と等しくなります。$a$ の値を求めなさい。`,
          a: `$a=${a}$`,
          e: `【考え方】反比例の式に $x=${p}$，$x=${q}$ を代入して $y$ の増加量を $a$ で表し，変化の割合を求める。一次関数の変化の割合は $x$ の係数に等しいことを使う。\n${head}\n${rateTx}\n一次関数 $${ytx(rt, n)}$ の変化の割合は $${tx(rt)}$ だから，$${ca(rc)}=${tx(rt)}$\nよって $a=${a}$` };
      }
      if (kind === 2) {
        const L = F(m * (u0 - s0));
        chkEq(L.div(c1), a, 'k2'); chkEq(lin(m, n, u0).sub(lin(m, n, s0)), D, 'k2inc');
        return { q: `関数 $y=\\frac{a}{x}$ で $x$ の値が $${p}$ から $${q}$ まで増加するときの $y$ の増加量と，一次関数 $${ytx(m, n)}$ で $x$ の値が $${s0}$ から $${u0}$ まで増加するときの $y$ の増加量は等しくなります。$a$ の値を求めなさい。`,
          a: `$a=${a}$`,
          e: `【考え方】2 つの関数の $y$ の増加量をそれぞれ表して等しいとおく。一次関数の増加量は（変化の割合）×（$x$ の増加量）。\n${head}\n一次関数 $${ytx(m, n)}$ の変化の割合は $${m}$ だから，$y$ の増加量は $${m}\\times (${u0}-${txp(s0)})=${tx(L)}$\n増加量が等しいから $${ca(c1)}=${tx(L)}$\nよって $a=${a}$` };
      }
      const r2 = rateOf(q, F(a, q), s, F(a, s));
      chkEq(rt.div(rc), a, 'k3'); chkEq(r2, F(-a, q * s), 'k3r2');
      return { q: `関数 $y=\\frac{a}{x}$ について，$x$ の値が $${p}$ から $${q}$ まで増加するときの変化の割合は $${tx(rt)}$ です。$x$ の値が $${q}$ から $${s}$ まで増加するときの変化の割合を求めなさい。`,
        a: `$${tx(r2)}$`,
        e: `【考え方】与えられた変化の割合から $a$ の値を求め，$y=\\frac{a}{x}$ の式を決めてから，$${q}$ から $${s}$ までの変化の割合を計算する。\n${head}\n${rateTx}\n$${ca(rc)}=${tx(rt)}$ より $a=${a}$ だから $y=${hyp(a)}$\n$x=${q}$ のとき $y=${tx(F(a, q))}$，$x=${s}$ のとき $y=${tx(F(a, s))}$ だから，変化の割合は $\\frac{${tx(F(a, s))}-${txp(F(a, q))}}{${s}-${txp(q)}}=${tx(r2)}$\nよって $${tx(r2)}$` };
    } });
})();
