/* ================================================================
   中1　比例と反比例 — 追加の問題（基本・標準・応用・入試）
   すべて自作。答えを先に決めて問題を組み立て，別の計算（座標から面積を測る・全数調べ）で検算する。
   一次関数（y=ax+b）はまだ習っていないので，2 点を通る一般の直線は使わない。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('hirei_word_prop', [1, 2]);          // 式は教科書の例，逆に x を求めるのは文章題として 2 手
  setLvs('hirei_word_inv', [2, 2]);           // 状況から積（比例定数）を読み取る
  setLvs('hirei_graph_point', [1, 1, 1, 3]);  // 原点と象限をまたぐ三角形の面積（長方形から引く）が応用
  setLvs('hirei_g_read_pts', [1, 1, 2]);      // y から x を求める（分数の比例定数）
  setLvs('hirei_g_inv_rect', [1, 1, 2]);      // 格子点は約数を数える
  setLvs('hirei_g_pq_length', [3, 1, 2, 2]);  // 交点は x²＝k/a を満たす正の数を見つける（中1 では応用）
  setLvs('hirei_g_dynamic', [2, 1, 2, 3]);
  setLvs('hirei_g_diagram', [1, 2, 2, 2]);
  setLvs('hirei_g_water', [2, 1, 2]);
  setLvs('hirei_g_sym', [1, 1, 1]);
  setLvs('hirei_g_range', [1, 2]);
  setLvs('hirei_g_inv_word', [1, 1, 2]);
  setLvs('hirei_g_area_point', [1, 3, 3]);
  setLvs('hirei_ex_trap', [1, 1, 4, 3]);      // 台形に直す考えが入試，そのあとの点 P は面積の式を立てるだけ
  setLvs('hirei_ex_sym', [1, 2, 3, 4]);
  setLvs('hirei_ex_square', [3, 4, 3]);       // a が t によらず決まることに気づく
  setLvs('hirei_ex_lattice', [1, 3, 4]);
  setLvs('hirei_ex_move3', [2, 3, 4, 3]);
  setLvs('hirei_ex_meet', [1, 4, 2, 3]);      // 出会い＝2 人の道のりの和が往復分
  setLvs('hirei_ex_bisect', [3, 4]);
  setLvs('hirei_ex_gear', [2, 3, 4]);
  setLvs('hirei_ex_range', [3, 4]);
  setLvs('hirei_ex_count', [1, 2, 4]);

  const Q = '次の問いに答えなさい。';
  const divs = (n) => { const o = []; for (let d = 1; d <= Math.abs(n); d++) if (n % d === 0) o.push(d); return o; };
  /* y=k/x の TeX（k は整数） */
  const iv = (k) => (k < 0 ? '-' : '') + `\\frac{${Math.abs(k)}}{x}`;
  /* y=ax の右辺（a は Fr） */
  const px = (a) => polyTx([[F(a), 'x']]);
  /* coord の式の文字列 */
  const fe = (a) => `(${F(a).n}/${F(a).d})*x`;
  const ck = (v, e, m) => { if (!(Math.abs(v - e) < 1e-9)) throw new Error('検算NG ' + m + ' ' + v + '≠' + e); };
  /* 一次式 ma+s の TeX（m は 0 でない整数，s は整数） */
  const linA = (m, s) => polyTx([[m, 'a']], s);

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 関数であるものを選ぶ ---- */
  T({ id: 'hirei_x_kansu', unit: 'hirei', level: 1, sub: 'kansu', name: '関数であるものを選ぶ（関数の意味）',
    kw: '関数 意味 ともなって変わる 1つに決まる 選ぶ', instr: Q, grid: 1, sp: 8, pts: 4,
    gen(r) {
      const p = r.pick([60, 80, 90, 120]), L = r.pick([5, 8, 10, 12]), b = r.pick([4, 6, 8, 10]), m = r.pick([3, 4, 5, 7]), w = r.pick([40, 50, 60]);
      const pool = [
        [1, `1 本 ${p} 円の鉛筆を $x$ 本買ったときの代金 $y$ 円`, `$y=${p}x$ で，$x$ を決めると $y$ がただ 1 つに決まる`],
        [1, `${L} m のリボンから $x$ m 切り取ったときの残りの長さ $y$ m`, `$y=${L}-x$ で，$x$ を決めると $y$ がただ 1 つに決まる`],
        [1, `底辺が ${b} cm，高さが $x$ cm の三角形の面積 $y$ cm²`, `$y=${b}\\times x\\div 2=${b / 2}x$ で，$x$ を決めると $y$ がただ 1 つに決まる`],
        [1, `自然数 $x$ を ${m} でわったときの余り $y$`, `$x$ を決めると余りはただ 1 つに決まる`],
        [1, `分速 ${w} m で $x$ 分間歩いたときに進む道のり $y$ m`, `$y=${w}x$ で，$x$ を決めると $y$ がただ 1 つに決まる`],
        [1, `1 辺が $x$ cm の正方形の面積 $y$ cm²`, `$y=x^{2}$ で，$x$ を決めると $y$ がただ 1 つに決まる`],
        [0, `自然数 $x$ の約数 $y$`, `$x=6$ のとき $y$ は 1，2，3，6 の 4 つあり，1 つに決まらない`],
        [0, `絶対値が $x$ である数 $y$`, `$x=3$ のとき $y$ は $3$ と $-3$ の 2 つあり，1 つに決まらない`],
        [0, `身長が $x$ cm の人の体重 $y$ kg`, `同じ身長でも体重は人によってちがい，1 つに決まらない`],
        [0, `周の長さが $x$ cm の長方形の面積 $y$ cm²`, `$x=20$ のとき，縦 5 cm 横 5 cm なら 25，縦 4 cm 横 6 cm なら 24 で，1 つに決まらない`],
        [0, `$x$ より小さい自然数 $y$`, `$x=3$ のとき $y$ は 1 と 2 の 2 つあり，1 つに決まらない`],
      ];
      const pk = tryUntil(() => r.sample(pool, 4), (l) => { const n = l.filter((z) => z[0]).length; return n >= 1 && n <= 3; });
      const lb = ['ア', 'イ', 'ウ', 'エ'], ans = pk.map((z, i) => (z[0] ? lb[i] : '')).filter(Boolean);
      return { q: `次のア〜エのうち，$y$ が $x$ の関数であるものをすべて選びなさい。\n${pk.map((z, i) => `${lb[i]}　${z[1]}`).join('\n')}`,
        a: `${ans.join('，')}`,
        e: `【考え方】$x$ の値を 1 つ決めたとき，それに対応する $y$ の値がただ 1 つに決まるものが，$y$ は $x$ の関数。\n${pk.map((z, i) => `${lb[i]}：${z[2]}`).join('\n')}\nよって，関数であるのは ${ans.join('，')}` };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 重さと枚数（比例の利用） ---- */
  /* 1 つあたりの重さ（g）は，実物に近い値にする */
  const MAISU = [
    { th: '画用紙', u: '枚', c: [F(7, 2), F(9, 2), F(11, 2), F(21, 4), F(27, 4)], a: [10, 20, 40] },
    { th: 'コピー用紙', u: '枚', c: [F(9, 2), F(21, 5), F(19, 5), F(17, 4)], a: [10, 20, 40, 50] },
    { th: 'くぎ', u: '本', c: [F(3, 2), F(5, 2), F(6, 5), F(12, 5), F(9, 4), F(7, 4)], a: [10, 20, 30] },
    { th: 'ねじ', u: '個', c: [F(5, 2), F(7, 2), F(9, 4), F(13, 5)], a: [10, 20, 30] },
  ];
  T({ id: 'hirei_x_maisu', unit: 'hirei', level: 2, sub: 'riyo', name: '重さから枚数を求める（比例の利用）',
    kw: '比例 利用 重さ 枚数 本数 画用紙 くぎ 文章題', instr: Q, grid: 1, sp: 28, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const s = r.pick(MAISU), a = r.pick(s.a), c = r.pick(s.c), N = r.int(8, 60) * 10, box = s.u === '枚' ? 0 : r.pick([0, 0, 60, 80, 120, 150]);
        return { s, a, c, N, box, w: c.mul(a) };
      }, (z) => z.N > 4 * z.a && z.w.isInt && z.c.mul(z.N).isInt && z.N % z.a !== 0);
      const { s, a, c, N, box } = o, w = o.w.v, W = c.mul(N).v + box;
      chkEq(F(W - box).div(c), N, 'maisu');
      chkEq(F((W - box) * a, w), N, 'maisu ratio');
      const unit = s.u, what = s.th;
      const q = box
        ? `同じ種類の${what}が，重さ ${box} g の箱に入っています。${what} ${a} ${unit}の重さをはかると ${w} g，箱ごと全体の重さをはかると ${W} g でした。箱の中の${what}は何${unit}あると考えられますか。`
        : `同じ種類の${what}がたくさんあります。${what} ${a} ${unit}の重さをはかると ${w} g，全部の重さをはかると ${W} g でした。${what}は全部で何${unit}あると考えられますか。`;
      return { q,
        a: `${N} ${unit}`,
        e: `【考え方】全体の重さは枚数（個数）に比例する。${what} $x$ ${unit}の重さを $y$ g として，$y=ax$ の比例定数 $a$（1 ${unit}の重さ）を求める。\n${a} ${unit}で ${w} g だから $${w}=${a}a$ より $a=${tx(c)}$\nよって $y=${px(c)}$\n${box ? `${what}だけの重さは $${W}-${box}=${W - box}$（g）\n` : ''}$y=${W - box}$ を代入すると $${W - box}=${px(c)}$\n$x=${W - box}\\times ${tx(F(1).div(c))}=${N}$\nよって ${N} ${unit}` };
    } });

  /* ---- てんびん（反比例の利用） ---- */
  T({ id: 'hirei_x_tenbin', unit: 'hirei', level: 2, sub: 'riyo', name: 'てんびんのつり合い（反比例の利用）',
    kw: '反比例 利用 てんびん つり合い おもり 支点 距離 文章題', instr: Q, grid: 1, sp: 28, pts: 5, aw: 60,
    gen(r) {
      const o = tryUntil(() => {
        const L = r.pick([6, 8, 10, 12, 15, 18, 20, 24]), w = r.pick([20, 30, 40, 50, 60]), K = L * w;
        const ds = divs(K).filter((d) => d >= 4 && d <= 40 && d !== L && K / d !== w && K / d >= 10 && (K / d) % 5 === 0);
        return { L, w, K, x2: ds.length ? r.pick(ds) : 0 };
      }, (z) => z.x2 > 0);
      const { L, w, K, x2 } = o, w2 = K / x2;
      chkEq(F(K, w2), x2, 'tenbin');
      return { q: `てんびんは，左右それぞれの（支点からの距離）×（おもりの重さ）が等しいときにつり合います。支点から左へ ${L} cm のところに ${w} g のおもりをつるし，支点から右へ $x$ cm のところに $y$ g のおもりをつるすと，てんびんがつり合いました。$y$ を $x$ の式で表しなさい。また，${w2} g のおもりでつり合わせるには，支点から右へ何 cm のところにつるせばよいですか。`,
        a: `$y=\\frac{${K}}{x}$，${x2} cm`,
        e: `【考え方】つり合うとき，左右で（支点からの距離）×（おもりの重さ）が等しい。右の $x\\times y$ が，左の $${L}\\times ${w}$ に等しい。\n左は $${L}\\times ${w}=${K}$ だから，右も $xy=${K}$\nよって $y=\\frac{${K}}{x}$（反比例）\n$y=${w2}$ を代入すると $${w2}=\\frac{${K}}{x}$\n$${w2}x=${K}$ より $x=${x2}$\nよって $y=\\frac{${K}}{x}$，${x2} cm` };
    } });

  /* ================================================================
     応用
     ================================================================ */

  /* ---- 反比例のグラフ上の点と対称な点（面積は点の位置によらない） ---- */
  T({ id: 'hirei_x_sym_rect', unit: 'hirei', level: 3, sub: 'zahyo', name: '反比例のグラフ上の点と対称な点がつくる図形の面積',
    kw: '反比例 グラフ 対称 原点 x軸 y軸 長方形 三角形 面積 比例定数', instr: Q, grid: 1, sp: 18, pts: 6,
    gen(r) {
      const sg = r.chance(0.6) ? 1 : -1, k = r.pick([4, 6, 8, 9, 10, 12, 15, 18]), a = sg * k;
      const shape = r.pick(['rect', 'rect', 'abc', 'abd']), mul = shape === 'rect' ? 4 : 2, S = mul * k;
      const t = r.pick(divs(k).filter((d) => d >= 2 && d <= 5 && k / d >= 2 && k / d <= 6));
      const A = [t, a / t], B = [-t, a / t], C = [-t, -a / t], D = [t, -a / t];
      const poly = shape === 'rect' ? [A, B, C, D] : shape === 'abc' ? [A, B, C] : [A, B, D];
      ck(G2.area(poly), S, 'sym_rect');
      const nm = shape === 'rect' ? ['A', 'B', 'C', 'D'] : shape === 'abc' ? ['A', 'B', 'C'] : ['A', 'B', 'D'];
      const defs = shape === 'rect' ? '点 A と $y$ 軸について対称な点を B，原点について対称な点を C，$x$ 軸について対称な点を D とします'
        : shape === 'abc' ? '点 A と $y$ 軸について対称な点を B，原点について対称な点を C とします'
          : '点 A と $y$ 軸について対称な点を B，$x$ 軸について対称な点を D とします';
      const fig = nm.join('');
      const what = shape === 'rect' ? `長方形 ${fig}` : `△${fig}`;
      const half = shape === 'rect' ? '' : '\\frac{1}{2}\\times ';
      return { q: `右の図のように，曲線 $y=\\frac{a}{x}$（$a${sg > 0 ? '>' : '<'}0$）上に，$x$ 座標が正の点 A があります。${defs}。${what} の面積が ${S} のとき，$a$ の値を求めなさい。`,
        a: `$a=${a}$`,
        e: `【考え方】点 A の座標を $(t,\\frac{a}{t})$ とおいて，対称な点の座標から，${shape === 'rect' ? '縦と横' : '直角をはさむ 2 辺'}の長さを $t$ と $a$ で表す。\n$y$ 軸について対称な点は B$(-t,\\frac{a}{t})$${shape !== 'abd' ? '，原点について対称な点は C$(-t,-\\frac{a}{t})$' : ''}${shape !== 'abc' ? '，$x$ 軸について対称な点は D$(t,-\\frac{a}{t})$' : ''}\n${shape === 'rect' ? '横の長さ AB' : '辺 AB'} は $2t$，${shape === 'rect' ? '縦の長さ' : shape === 'abc' ? '辺 BC ' : '辺 AD '}は $y$ 座標の差で $2\\times \\frac{${sg > 0 ? 'a' : '-a'}}{t}$（$a${sg > 0 ? '>' : '<'}0$ だから${sg > 0 ? '' : '，$-a$ が正'}）\n面積は $${half}2t\\times \\frac{${sg > 0 ? '2a' : '-2a'}}{t}=${sg > 0 ? '' : '-'}${mul}a$（$t$ によらない）\n$${sg > 0 ? '' : '-'}${mul}a=${S}$ より $a=${a}$\nよって $a=${a}$`,
        fig: { t: 'coord', p: { xmin: -7, xmax: 7, ymin: -7, ymax: 7, cell: 13, grid: false, ticks: false, fns: [{ l: '', e: `${a}/x` }],
          polys: [{ p: poly, n: nm }] } } };
    } });

  /* ---- 文字をふくむ値から比例・反比例の式を決める ---- */
  T({ id: 'hirei_x_moji', unit: 'hirei', level: 3, sub: 'shiki', name: '文字をふくむ対応する値（方程式で a を求める）',
    kw: '比例 反比例 文字 方程式 対応 値 比例定数', instr: Q, grid: 1, sp: 28, pts: 6, aw: 60,
    gen(r) {
      const o = tryUntil(() => {
        const inv = r.chance(0.5), x1 = r.nz(-6, 6), x2 = r.nz(-6, 6), a = r.nz(-6, 8), m = r.pick([2, 3, -1, -2]);
        let y1, y2, cf;
        if (inv) { const k = r.sign() * r.pick([6, 8, 12, 18, 24, 30, 36]); if (k % x1 || k % x2) return null; y1 = k / x1; y2 = k / x2; cf = k; }
        else { cf = r.nz(-4, 4); y1 = cf * x1; y2 = cf * x2; }
        const s1 = y1 - a, s2 = y2 - m * a;
        return { inv, x1, x2, a, m, y1, y2, cf, s1, s2 };
      }, (z) => z && z.x1 !== z.x2 && z.x1 !== -z.x2 && z.s1 !== 0 && z.s2 !== 0 && Math.abs(z.s1) <= 12 && Math.abs(z.s2) <= 15 && Math.abs(z.a) >= 2
        && Math.abs(z.x1) >= 2 && Math.abs(z.x2) >= 2 && (z.inv ? z.x1 - z.m * z.x2 : z.x2 - z.m * z.x1) !== 0 && Math.abs(z.cf) !== 1);
      const { inv, x1, x2, a, m, cf, s1, s2 } = o;
      /* 独立に a を解き直す */
      let sol;
      if (inv) sol = F(x2 * s2 - x1 * s1, x1 - m * x2);       /* x1(a+s1)=x2(ma+s2) */
      else sol = F(x1 * s2 - x2 * s1, x2 - m * x1);           /* (a+s1)/x1=(ma+s2)/x2 → x2(a+s1)=x1(ma+s2) */
      chkEq(sol, a, 'moji');
      const e1 = linA(1, s1), e2 = linA(m, s2);
      const par = (v) => (v < 0 ? `(${v})` : String(v));
      const eq = inv ? `$${par(x1)}\\times (${e1})=${par(x2)}\\times (${e2})$` : `$${par(x2)}\\times (${e1})=${par(x1)}\\times (${e2})$`;
      const why = inv ? '反比例では $xy$ の値が一定だから' : '比例では $\\frac{y}{x}$ の値が一定だから，$\\frac{' + e1 + '}{' + par(x1) + '}=\\frac{' + e2 + '}{' + par(x2) + '}$ より';
      const fx = inv ? `y=${iv(cf)}` : `y=${px(cf)}`;
      return { q: `$y$ は $x$ に${inv ? '反比例' : '比例'}し，$x=${x1}$ のとき $y=${e1}$，$x=${x2}$ のとき $y=${e2}$ です。$a$ の値を求めなさい。また，$y$ を $x$ の式で表しなさい。`,
        a: `$a=${a}$，$${fx}$`,
        e: (() => {
          const cL = inv ? x1 : x2, cR = inv ? x2 : x1, kL = cL * s1, kR = cR * s2, coef = cL - cR * m, rhs = kR - kL;
          return `【考え方】2 組の $x$，$y$ の値から，比例定数を表す式を 2 通りつくり，$a$ の方程式にする。\n${why}\n${eq}\n展開すると $${polyTx([[cL, 'a']], kL)}=${polyTx([[cR * m, 'a']], kR)}$\n$a$ の項を左辺，数を右辺に集めて ${coef === 1 ? `$a=${a}$` : `$${polyTx([[coef, 'a']])}=${rhs}$ より $a=${a}$`}\n$x=${x1}$ のとき $y=${a}${s1 < 0 ? '-' : '+'}${Math.abs(s1)}=${a + s1}$ だから，${inv ? `比例定数 $xy=${x1}\\times ${txp(a + s1)}=${cf}$` : `比例定数 $\\frac{${a + s1}}{${x1}}=${tx(cf)}$`}\nよって $a=${a}$，$${fx}$`;
        })() };
    } });

  /* ---- 平行四辺形の 4 つめの頂点と面積 ---- */
  T({ id: 'hirei_x_para_d', unit: 'hirei', level: 3, sub: 'zahyo', name: '座標平面上の平行四辺形（頂点の座標と面積）',
    kw: '座標 平行四辺形 頂点 平行移動 面積 長方形から引く', instr: '次の問いに答えなさい。ただし，座標の 1 目もりを 1 cm とします。', grid: 1, sp: 28, pts: 6, aw: 60,
    gen(r) {
      const o = tryUntil(() => {
        const A = [r.int(-5, 5), r.int(-5, 5)], B = [r.int(-5, 5), r.int(-5, 5)], C = [r.int(-5, 5), r.int(-5, 5)];
        return { A, B, C, D: [A[0] + C[0] - B[0], A[1] + C[1] - B[1]] };
      }, (z) => {
        const { A, B, C, D } = z, P = [A, B, C, D];
        if (P.some((q) => Math.abs(q[0]) > 5 || Math.abs(q[1]) > 5 || (q[0] === 0 && q[1] === 0))) return false;
        const cr = (B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]);
        if (Math.abs(cr) < 10 || Math.abs(cr) > 40) return false;
        /* 辺が座標軸に平行でない（長方形から引く形にする）・4 つの象限にまたがりすぎない */
        const sides = [[A, B], [B, C]];
        if (sides.some(([p, q]) => p[0] === q[0] || p[1] === q[1])) return false;
        if (G2.dist(A, B) < 2.5 || G2.dist(B, C) < 2.5) return false;
        /* △ABC がその外接長方形の 1 つの角に頂点をもち，残りの 2 つが向かいの辺の上にある（長方形から 3 つの直角三角形を引ける） */
        const xs = [A[0], B[0], C[0]], ys = [A[1], B[1], C[1]], W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys);
        const tri = [[A, B], [B, C], [C, A]].reduce((s, [p, q]) => s + Math.abs(p[0] - q[0]) * Math.abs(p[1] - q[1]) / 2, 0);
        return Math.abs(W * H - tri - Math.abs(cr) / 2) < 1e-9;
      });
      const { A, B, C, D } = o, cr = Math.abs((B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]));
      ck(G2.area([A, B, C, D]), cr, 'para area');
      const xs = [A[0], B[0], C[0]], ys = [A[1], B[1], C[1]], W = Math.max(...xs) - Math.min(...xs), H = Math.max(...ys) - Math.min(...ys);
      const tris = [[A, B], [B, C], [C, A]].map(([p, q]) => [Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1])]);
      const dx = C[0] - B[0], dy = C[1] - B[1];
      const mv = (v, pos, neg) => (v > 0 ? `${pos}へ ${v}` : `${neg}へ ${-v}`);
      return { q: `右の図の 3 点 A$(${A[0]},${A[1]})$，B$(${B[0]},${B[1]})$，C$(${C[0]},${C[1]})$ に，点 D を加えて平行四辺形 ABCD をつくります。点 D の座標を求めなさい。また，平行四辺形 ABCD の面積を求めなさい。`,
        a: `D$(${D[0]},${D[1]})$，面積 ${cr} cm²`,
        e: `【考え方】平行四辺形では，B から C への動きと A から D への動きが同じ。面積は △ABC の 2 倍。△ABC は長方形でかこんで，まわりの直角三角形をひいて求める。\nB から C へは${mv(dx, '右', '左')}，${mv(dy, '上', '下')} 進む。A$(${A[0]},${A[1]})$ から同じだけ進んで D$(${D[0]},${D[1]})$\n△ABC をかこむ長方形は縦 ${H} cm，横 ${W} cm で，面積は $${W}\\times ${H}=${W * H}$\nまわりの 3 つの直角三角形の面積の和は $${tris.map(([p, q]) => `\\frac{1}{2}\\times ${p}\\times ${q}`).join('+')}=${tx(F(2 * W * H - cr, 2))}$\n△ABC $=${W * H}-${tx(F(2 * W * H - cr, 2))}=${tx(F(cr, 2))}$（cm²）\n平行四辺形 ABCD は △ABC の 2 倍だから $${tx(F(cr, 2))}\\times 2=${cr}$\nよって D$(${D[0]},${D[1]})$，面積 ${cr} cm²`,
        fig: { t: 'coord', p: { xmin: -6, xmax: 6, ymin: -6, ymax: 6, cell: 16, ticks: false, pts: [{ l: 'A', x: A[0], y: A[1] }, { l: 'B', x: B[0], y: B[1] }, { l: 'C', x: C[0], y: C[1] }],
          polys: [{ p: [A, B, C], open: true }], apts: [{ l: 'D', x: D[0], y: D[1] }], apolys: [{ p: [A, B, C, D] }] } } };
    } });

  /* ---- かみ合う 2 つの歯車の歯数（比例・反比例と方程式） ---- */
  T({ id: 'hirei_x_gear_pair', unit: 'hirei', level: 3, sub: 'riyo', name: 'かみ合う歯車の回転数から歯数を求める',
    kw: '歯車 歯数 回転数 かみ合う 反比例 方程式 利用', instr: Q, grid: 1, sp: 30, pts: 6, aw: 60,
    gen(r) {
      const o = tryUntil(() => {
        const y = r.int(12, 48), x = r.int(16, 72), g = gcd(x, y), kk = r.pick([1, 1, 2]);
        return { x, y, m: (y / g) * kk, n: (x / g) * kk, sum: r.chance(0.4) };
      }, (z) => z.x > z.y && z.x - z.y >= 4 && z.m <= 12 && z.n <= 12 && z.m >= 2 && (z.x % 2 === 0 || z.y % 3 === 0));
      const { x, y, m, n, sum } = o, d = x - y, s = x + y;
      /* 歯数 × 回転数 が等しい（独立に解き直す） */
      chkEq(m * x, n * y, 'gear');
      const yy = sum ? F(m * s, m + n) : F(m * d, n - m);
      chkEq(yy, y, 'gear solve');
      const cond = sum ? `A と B の歯数の和は ${s} ` : `A の歯数は B の歯数より ${d} 多い`;
      const eq2 = sum ? `x+y=${s}` : `x=y+${d}`;
      const sub = sum ? `$${m}(${s}-y)=${n}y$` : `$${m}(y+${d})=${n}y$`;
      return { q: `かみ合っている 2 つの歯車 A，B があり，A が ${m} 回転する間に B は ${n} 回転します。${cond}です。A，B の歯数をそれぞれ求めなさい。`,
        a: `A ${x}，B ${y}`,
        e: `【考え方】かみ合う歯車では，同じ時間に動く歯の数（歯数 $\\times$ 回転数）が等しい。A の歯数を $x$，B の歯数を $y$ とおく。\nA が ${m} 回転する間に B は ${n} 回転するから $${m}x=${n}y$\nまた $${eq2}$ だから，代入して ${sub}\n${sum ? `$${m * s}-${m}y=${n}y$ より $${m + n}y=${m * s}$` : `$${m}y+${m * d}=${n}y$ より $${n - m === 1 ? '' : n - m}y=${m * d}$`}\n$y=${y}$ だから $x=${sum ? `${s}-${y}` : `${y}+${d}`}=${x}$\nよって A ${x}，B ${y}` };
    } });

  /* ---- 比例と反比例のグラフ：縦の線分と等しい面積の三角形（大問） ---- */
  const GR = (() => {
    const o = [];
    for (let p = 1; p <= 4; p++) for (let q = 1; q <= 6; q++) {
      const k = p * q; if (k < 3) continue;
      divs(k).forEach((b) => {
        if (b <= p || b > 9 || (q * b) % p) return;
        const yC = (q * b) / p, yB = k / b;
        if (yC > 10 || 2 * b - p > 11) return;
        o.push({ p, q, k, b, yB, yC });
      });
    }
    return o;
  })();
  T({ id: 'hirei_x_b_graph_tri', kind: 'block', unit: 'hirei', level: 3, sub: 'zahyo', name: '比例と反比例のグラフ：縦の線分と三角形（等しい面積の点）',
    kw: '比例 反比例 グラフ 交点 三角形 面積 等積 x軸上の点 2つ',
    gen(r) {
      const { p, q, k, b, yB, yC } = r.pick(GR), a = F(q, p);
      const BC = yC - yB, h = b - p, S = F(BC * h, 2);
      ck(G2.area([[p, q], [b, yB], [b, yC]]), S.v, 'graph_tri');
      const P2 = 2 * b - p;
      ck(G2.area([[P2, 0], [b, yB], [b, yC]]), S.v, 'graph_tri P2');
      ck(G2.area([[p, 0], [b, yB], [b, yC]]), S.v, 'graph_tri P1');
      const xm = Math.max(b, P2) + 1, ym = Math.max(q, yC) + 1;
      return {
        instr: `右の図で，直線 $\\ell$ は比例のグラフ，曲線 $m$ は反比例のグラフの $x>0$ の部分で，$\\ell$ と $m$ は点 A$(${p},${q})$ で交わっています。曲線 $m$ 上に $x$ 座標が ${b} の点 B をとり，B を通り $y$ 軸に平行な直線と $\\ell$ との交点を C とします。座標の 1 目もりを 1 cm として，次の問いに答えなさい。`,
        fig: { t: 'coord', p: { xmin: 0, xmax: xm, ymin: 0, ymax: ym, cell: Math.max(15, Math.min(20, Math.floor(210 / (xm + 1)))), fns: [{ l: 'ℓ', e: fe(a) }, { l: 'm', e: `${k}/x` }],
          pts: [{ l: 'A', x: p, y: q }, { l: 'B', x: b, y: yB }, { l: 'C', x: b, y: yC }], polys: [{ p: [[p, q], [b, yB], [b, yC]] }],
          apts: [{ l: 'P', x: p, y: 0 }, { l: 'P', x: P2, y: 0 }] } },
        items: [
          { q: '直線 $\\ell$ の式と，曲線 $m$ の式を求めなさい。', a: `$\\ell$：$y=${px(a)}$，$m$：$y=\\frac{${k}}{x}$`, e: `【考え方】$\\ell$ は原点を通る比例，$m$ は反比例のグラフ。どちらも点 A$(${p},${q})$ を通ることから比例定数を求める。\n$\\ell$：$y=ax$ に A を代入すると ${p === 1 ? '' : `$${q}=${p}a$ より `}$a=${tx(a)}$\n$m$：$y=\\frac{b}{x}$ より $b=xy=${p}\\times ${q}=${k}$\nよって $\\ell$：$y=${px(a)}$，$m$：$y=\\frac{${k}}{x}$`, sp: 8, pts: 4, lv: 1, aw: 70 },
          { q: '点 C の座標を求めなさい。', a: `C$(${b},${yC})$`, e: `【考え方】C は直線 $\\ell$ 上の点で，B を通り $y$ 軸に平行な直線上にあるから，$x$ 座標は B と同じ ${b}。\n$y=${px(a)}$ に $x=${b}$ を代入すると $y=${a.eq(1) ? '' : `${tx(a)}\\times ${b}=`}${yC}$\nよって C$(${b},${yC})$`, sp: 8, pts: 4, lv: 2 },
          { q: '△ABC の面積を求めなさい。', a: `$${tx(S)}$ cm²`, e: `【考え方】BC は $y$ 軸に平行だから，BC を底辺とすると，高さは A から直線 BC までの距離。\nB は曲線 $m$ 上の点だから $y=\\frac{${k}}{${b}}=${yB}$ で B$(${b},${yB})$\nBC $=${yC}-${yB}=${BC}$（cm），高さ $=${b}-${p}=${h}$（cm）\n$\\frac{1}{2}\\times ${BC}\\times ${h}=${tx(S)}$\nよって $${tx(S)}$ cm²`, sp: 12, pts: 5, lv: 2 },
          { q: '$x$ 軸上に点 P をとり，△PBC の面積が △ABC の面積と等しくなるようにします。点 P の座標をすべて求めなさい。', a: `P$(${p},0)$，P$(${P2},0)$`, e: `【考え方】△PBC も BC を底辺にすると，底辺が △ABC と共通。面積が等しいなら，P から直線 BC（$x=${b}$）までの距離が，A から直線 BC までの距離 ${h} cm に等しい。\nP の $x$ 座標は，${b} から左右に ${h} はなれた点だから\n$${b}-${h}=${p}$，$${b}+${h}=${P2}$\nよって P$(${p},0)$，P$(${P2},0)$（$x=${p}$ の点は，A の真下の点）`, sp: 16, pts: 6, lv: 3, aw: 70 },
        ],
      };
    } });

  /* ================================================================
     入試（1 問で 5 点ほど）
     ================================================================ */

  /* ---- 比例と反比例の交点：傾きによらず面積が一定 ---- */
  T({ id: 'hirei_x_ex_area_const', unit: 'hirei', level: 4, sub: 'nyushi', name: '比例と反比例の交点がつくる図形の面積（傾きによらない）',
    kw: '入試 比例 反比例 交点 原点 対称 三角形 平行四辺形 面積 一定', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      /* 「b を求める」向きは応用どまりなので，説明して面積を求める向きだけにする（back は常に false） */
      const k = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 24]), kind = r.pick(['ABH', 'ABK', 'AHBG']), back = false;
      const ts = divs(k).filter((d) => d >= 2 && k / d >= 2 && d <= 5 && k / d <= 6);
      const t = r.pick(ts), A = [t, k / t], B = [-t, -k / t], H = [t, 0], K = [0, k / t], G = [-t, 0];
      const poly = kind === 'ABH' ? [A, B, H] : kind === 'ABK' ? [A, B, K] : [A, H, B, G];
      const S = kind === 'AHBG' ? 2 * k : k;
      ck(G2.area(poly), S, 'area_const');
      /* ほかの t でも同じ面積になることを確かめる */
      [1.5, 2.5, 3.7].forEach((u) => { const A2 = [u, k / u], B2 = [-u, -k / u], P2 = kind === 'ABH' ? [A2, B2, [u, 0]] : kind === 'ABK' ? [A2, B2, [0, k / u]] : [A2, [u, 0], B2, [-u, 0]]; ck(G2.area(P2), S, 'area_const t'); });
      const set = kind === 'ABH' ? '点 A から $x$ 軸に垂線 AH をひきます'
        : kind === 'ABK' ? '点 A から $y$ 軸に垂線 AK をひきます' : '点 A，B から $x$ 軸に垂線 AH，BG をひきます';
      const nmz = kind === 'ABH' ? ['A', 'B', 'H'] : kind === 'ABK' ? ['A', 'B', 'K'] : ['A', 'H', 'B', 'G'];
      const what = kind === 'AHBG' ? '四角形 AHBG' : `△${nmz.join('')}`;
      const q = back
        ? `右の図のように，比例 $y=ax$（$a>0$）のグラフと反比例 $y=\\frac{b}{x}$（$b>0$）のグラフが 2 点 A，B で交わっています。点 A の $x$ 座標は正です。${set}。${what} の面積が ${S} のとき，$b$ の値を求めなさい。`
        : `右の図のように，比例 $y=ax$（$a>0$）のグラフと反比例 $y=\\frac{${k}}{x}$ のグラフが 2 点 A，B で交わっています。点 A の $x$ 座標は正です。${set}。${what} の面積は，$a$ の値に関係なく一定であることを説明し，その面積を求めなさい。`;
      const kk = back ? 'b' : String(k);
      const why = kind === 'ABH'
        ? `AH を底辺とすると，AH $=\\frac{${kk}}{t}$，高さは B と直線 AH の距離で $2t$。面積は $\\frac{1}{2}\\times \\frac{${kk}}{t}\\times 2t=${kk}$`
        : kind === 'ABK'
          ? `AK を底辺とすると，AK $=t$，高さは B と直線 AK の距離で $2\\times \\frac{${kk}}{t}$。面積は $\\frac{1}{2}\\times t\\times \\frac{${back ? '2b' : 2 * k}}{t}=${kk}$`
          : `AH $=$ BG $=\\frac{${kk}}{t}$ で，AH と BG は平行だから，四角形 AHBG は平行四辺形。AH を底辺とすると高さは HG $=2t$。面積は $\\frac{${kk}}{t}\\times 2t=${back ? '2b' : 2 * k}$`;
      const tail = back ? `。これが ${S} だから $b=${k}$` : ` となり，$a$ の値（点 A の位置）によらない。答え ${S}`;
      return { q,
        a: `A$(t,\\ \\frac{${kk}}{t})$（$t>0$）とすると，比例と反比例のグラフはどちらも原点について対称だから B$(-t,\\ -\\frac{${kk}}{t})$。${why}${tail}`,
        e: `【考え方】点 A の座標を $(t,\\frac{${k}}{t})$（$t>0$）とおき，$a$ が変わっても $t$ が消えて面積が一定になることを確かめる。\n比例と反比例のグラフはどちらも原点について対称だから，B$(-t,\\ -\\frac{${k}}{t})$\n${why}\n$t$ も $a$ もふくまない値になるから，面積は $a$ の値（点 A の位置）によらず一定。\nよって ${S}`,
        fig: { t: 'coord', p: { xmin: -7, xmax: 7, ymin: -7, ymax: 7, cell: 13, grid: false, ticks: false,
          fns: [{ l: '', e: fe(F(k, t * t)) }, { l: '', e: `${k}/x` }], polys: [{ p: poly }],
          /* 名前は点の外側（右上・左下など）に置き，軸や曲線と重ならないようにする */
          pts: poly.map((P, i) => ({ l: nmz[i], x: P[0], y: P[1] })) } } };
    } });

  /* ---- 反比例のグラフ上の格子点の個数から比例定数を決める ---- */
  T({ id: 'hirei_x_ex_divcount', unit: 'hirei', level: 4, sub: 'nyushi', name: '反比例のグラフ上の格子点の個数と比例定数（約数の個数）',
    kw: '入試 反比例 格子点 整数 個数 約数 比例定数', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const cnt = (a) => 2 * divs(a).length;  /* x>0 と x<0 の両方 */
      /* 全数調べで確かめるため，格子点を実際に数える関数も用意する */
      const brute = (a) => { let n = 0; for (let x = -a; x <= a; x++) if (x !== 0 && a % x === 0) n++; return n; };
      if (r.chance(0.5)) {
        const N = r.pick([8, 10, 12, 16, 18]);
        let a = 1; while (cnt(a) !== N) a++;
        for (let z = 1; z < a; z++) if (brute(z) === N) throw new Error('検算NG divcount min');
        chkEq(brute(a), N, 'divcount');
        return { q: `反比例 $y=\\frac{a}{x}$ のグラフ上の点のうち，$x$ 座標，$y$ 座標がともに整数である点がちょうど ${N} 個あるとします。$a$ が正の整数のとき，このような $a$ のうち，もっとも小さいものを求めなさい。`,
          a: `$a=${a}$`,
          e: `【考え方】$y=\\frac{a}{x}$ で $x$，$y$ がともに整数になるのは，$x$ が $a$ の約数か，約数に $-$ をつけた数のとき。\n点の個数は（$a$ の正の約数の個数）$\\times 2$ だから，${N} 個なら正の約数が ${N / 2} 個\n${({ 4: '約数が 4 個の数は $p^{3}$ か $pq$ の形（$p$，$q$ は異なる素数）で，いちばん小さいのは $2\\times 3=6$', 5: '約数が 5 個の数は $p^{4}$ の形（$p$ は素数）で，いちばん小さいのは $2^{4}=16$', 6: '約数が 6 個の数は $p^{2}q$ か $p^{5}$ の形（$p$，$q$ は異なる素数）で，いちばん小さいのは $2^{2}\\times 3=12$', 8: '約数が 8 個の数は $p^{3}q$，$pqr$，$p^{7}$ の形（$p$，$q$，$r$ は異なる素数）で，いちばん小さいのは $2^{3}\\times 3=24$', 9: '約数が 9 個の数は $p^{2}q^{2}$ か $p^{8}$ の形（$p$，$q$ は異なる素数）で，いちばん小さいのは $2^{2}\\times 3^{2}=36$' })[N / 2].replace('で，いちばん', '\nいちばん')}\n$a=${a}$ の約数は ${divs(a).join('，')} の ${N / 2} 個\nよって $a=${a}$` };
      }
      const o = tryUntil(() => ({ N: r.pick([4, 6, 8]), M: r.pick([20, 25, 30, 40, 50]) }), (z) => { const l = []; for (let a = 1; a <= z.M; a++) if (cnt(a) === z.N) l.push(a); return l.length >= 2 && l.length <= 16; });
      const { N, M } = o, list = [];
      for (let a = 1; a <= M; a++) if (brute(a) === N) list.push(a);
      list.forEach((a) => chkEq(cnt(a), N, 'divcount list'));
      const why = N === 4 ? '素数' : N === 6 ? '素数を 2 回かけた数' : '素数を 3 回かけた数か，異なる 2 つの素数の積';
      return { q: `反比例 $y=\\frac{a}{x}$ のグラフ上の点のうち，$x$ 座標，$y$ 座標がともに整数である点がちょうど ${N} 個あるとします。$a$ が 1 以上 ${M} 以下の整数のとき，このような $a$ は何個ありますか。`,
        a: `${list.length} 個`,
        e: `【考え方】$x$，$y$ がともに整数になるのは，$x$ が $a$ の約数か，約数に $-$ をつけた数のとき。点の個数は（$a$ の正の約数の個数）$\\times 2$。\n${N} 個なら，正の約数がちょうど ${N / 2} 個の数（${why}）\n1 以上 ${M} 以下でさがすと ${list.join('，')}\nよって ${list.length} 個` };
    } });

  /* ---- 2 つの関数の y の変域が一致する（符号で場合を分ける） ---- */
  /* ---- 縦の線分 PQ の長さ（P と Q の上下で場合分け・t は約数にしぼれる） ---- */
  T({ id: 'hirei_x_ex_pq_int', unit: 'hirei', level: 4, sub: 'nyushi', name: '比例と反比例のグラフの間の縦の線分の長さ（場合分けと約数）',
    kw: '入試 比例 反比例 線分 長さ 場合分け 約数 整数 交点', instr: Q, grid: 1, sp: 30, pts: 5, aw: 60,
    gen(r) {
      const len = (a, k, t) => F(a * t).sub(F(k, t)).abs();
      const o = tryUntil(() => {
        const a = r.pick([1, 2, 3]), k = r.pick([12, 18, 20, 24, 30, 36]);
        const ds = divs(k), vals = ds.map((t) => len(a, k, t)).filter((v) => v.n > 0);
        const L = r.pick(vals).v;
        const sol = ds.filter((t) => len(a, k, t).eq(L));
        return { a, k, L, sol, ds };
      }, (z) => z.sol.length >= 2 && z.sol.some((t) => z.a * t * t > z.k) && z.sol.some((t) => z.a * t * t < z.k) && z.L <= 30);
      const { a, k, L, sol, ds } = o;
      /* 全数調べ：t=1〜1000 の正の整数で PQ=L になるものが sol と一致する */
      const all = []; for (let t = 1; t <= 1000; t++) if (len(a, k, t).eq(L)) all.push(t);
      if (all.join(',') !== sol.join(',')) throw new Error('検算NG pq_int');
      const ax = a === 1 ? 'x' : a + 'x', at = a === 1 ? 't' : a + 't';
      const tbl = ds.map((t) => `$t=${t}$ のとき ${len(a, k, t).v}`).join('，');
      return { q: `比例 $y=${ax}$ のグラフと反比例 $y=\\frac{${k}}{x}$ のグラフがあります。$t$ を正の整数とし，直線 $x=t$ とこの 2 つのグラフとの交点をそれぞれ P，Q とします。線分 PQ の長さが ${L} になるような $t$ の値をすべて求めなさい。`,
        a: `$t=${sol.join('，')}$`,
        e: `【考え方】P，Q の $y$ 座標を $t$ で表し，P が Q より上か下かで場合を分けて PQ の式をつくる。$t$ が整数であることから，$t$ の候補をしぼる。\nP$(t,\\ ${at})$，Q$(t,\\ \\frac{${k}}{t})$\nP が Q より上のとき $${at}-\\frac{${k}}{t}=${L}$，下のとき $\\frac{${k}}{t}-${at}=${L}$\nどちらの場合も，$${at}$ と ${L} が整数だから $\\frac{${k}}{t}$ も整数。よって $t$ は ${k} の約数\n約数ごとに PQ を求めると\n${ds.slice(0, 5).map((t) => `$t=${t}$ のとき ${len(a, k, t).v}`).join('，')}\n${ds.slice(5).map((t) => `$t=${t}$ のとき ${len(a, k, t).v}`).join('，')}\nPQ $=${L}$ になるのは $t=${sol.join('，')}$` };
    } });

  /* 与えられた最小値で符号が決まるので，応用（level 3）とする */
  T({ id: 'hirei_x_ex_range2', unit: 'hirei', level: 3, sub: 'kansu', name: '比例と反比例の y の変域が一致する（増え方と符号）',
    kw: '変域 比例 反比例 一致 増加 減少 符号 比例定数', instr: Q, grid: 1, sp: 30, pts: 6, aw: 70,
    gen(r) {
      const o = tryUntil(() => {
        const p = r.int(2, 4), q = r.int(3, 9), m = r.sign() * r.int(1, 12);
        return { p, q, m };
      }, (z) => {
        if (z.q <= z.p) return false;
        const c = z.m > 0 ? F(z.m * z.q, z.p) : F(z.m * z.p, z.q);
        return c.isInt && Math.abs(c.v) <= 36 && Math.abs(c.v) !== Math.abs(z.m) && (z.m > 0 ? F(z.m, z.p) : F(z.m, z.q)).d <= 3;
      });
      const { p, q, m } = o, pos = m > 0;
      const a = pos ? m * q : m * p, b = pos ? F(m, p) : F(m, q), c = pos ? F(m * q, p) : F(m * p, q);
      /* 独立に，両方の関数の y の変域を計算して一致を確かめる */
      const ra = [F(a, p), F(a, q)].sort((u, v) => u.cmp(v)), rb = [b.mul(p), b.mul(q)].sort((u, v) => u.cmp(v));
      chkEq(ra[0], m, 'range a lo'); chkEq(ra[1], c, 'range a hi'); chkEq(rb[0], m, 'range b lo'); chkEq(rb[1], c, 'range b hi');
      const expl = pos
        ? `$y$ の値に正の数 ${m} がふくまれるから $a>0$，$b>0$。$x>0$ では，$y=\\frac{a}{x}$ は $x$ が増えると $y$ が減り，$y=bx$ は $x$ が増えると $y$ が増える。よって，$x=${q}$ のとき $\\frac{a}{${q}}=${m}$ より $a=${a}$，$c=\\frac{${a}}{${p}}=${c.v}$。また $x=${p}$ のとき $${p}b=${m}$ より $b=${tx(b)}$`
        : `$y$ の値に負の数 ${'$' + m + '$'} がふくまれるから $a<0$，$b<0$。$x>0$ では，$y=\\frac{a}{x}$ は $x$ が増えると $y$ も増え，$y=bx$ は $x$ が増えると $y$ が減る。よって，$x=${p}$ のとき $\\frac{a}{${p}}=${m}$ より $a=${a}$，$c=\\frac{${a}}{${q}}=${c.v}$。また $x=${q}$ のとき $${q}b=${m}$ より $b=${tx(b)}$`;
      return { q: `2 つの関数 $y=\\frac{a}{x}$ と $y=bx$ について，$x$ の変域を $${p}\\leqq x\\leqq ${q}$ とすると，$y$ の変域はどちらも $${m}\\leqq y\\leqq c$ になりました。$a$，$b$，$c$ の値を求めなさい。`,
        a: `$a=${a}$，$b=${tx(b)}$，$c=${c.v}$`,
        e: `【考え方】$y$ の変域の最小値 $${m}$ から $a$，$b$ の符号を決め，$x$ が増えると $y$ が増えるか減るかで，最小値 $${m}$ が出る $x$ を考える。\n$y$ の値に${pos ? '正' : '負'}の数 $${m}$ がふくまれ，$x>0$ だから $a${pos ? '>' : '<'}0$，$b${pos ? '>' : '<'}0$\n$y=\\frac{a}{x}$ は $x$ が増えると $y$ が${pos ? '減る' : '増える'}，$y=bx$ は $x$ が増えると $y$ が${pos ? '増える' : '減る'}\n$y=\\frac{a}{x}$：$x=${pos ? q : p}$ のとき $y=${m}$ だから $\\frac{a}{${pos ? q : p}}=${m}$ より $a=${a}$\nこのとき $x=${pos ? p : q}$ で $y=\\frac{${a}}{${pos ? p : q}}=${c.v}$ だから $c=${c.v}$\n$y=bx$：$x=${pos ? p : q}$ のとき $y=${m}$ だから $${pos ? p : q}b=${m}$ より $b=${tx(b)}$\n（$x=${pos ? q : p}$ のとき $y=${tx(b.mul(pos ? q : p))}$ で，$c=${c.v}$ と一致する）\nよって $a=${a}$，$b=${tx(b)}$，$c=${c.v}$` };
    } });
})();
