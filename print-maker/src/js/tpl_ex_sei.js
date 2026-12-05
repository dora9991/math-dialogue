/* ================================================================
   正負の数（入試レベル）
   すべてオリジナル。返り値の spec は検算（test/verify3.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const exSg = (v) => (v > 0 ? '+' + v : String(v)); /* 符号つき（0 はそのまま） */
const exPar = (v) => (F(v).n < 0 ? `(${tx(v)})` : tx(v)); /* 負の数は（ ）でくくる */
const EX_FRS = [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 2], [4, 3], [5, 6], [3, 5], [5, 4]];
const EX_DEC = [['0.5', F(1, 2)], ['0.2', F(1, 5)], ['0.4', F(2, 5)], ['1.5', F(3, 2)], ['0.25', F(1, 4)], ['0.75', F(3, 4)]];

/* ---- 累乗・中かっこ・小数と分数が混じった計算 ---- */
T({ id: 'sei_ex_calc', unit: 'sei', name: '累乗・中かっこ・小数をふくむ複雑な計算', level: 4, instr: '次の計算をしなさい。', grid: 1, sp: 24, pts: 6, rep: 2, kw: '入試 計算 累乗 中かっこ 分数 小数 四則 符号 -3の2乗',
  gen(r) {
    const form = r.int(1, 4);
    const o = tryUntil(() => {
      if (form === 1) {
        const p = r.pick([2, 3]), [q, d] = r.pick(EX_FRS), s = r.pick([2, 3]), t = r.pick([2, 3, 4, 6, 9]);
        const a1 = F(-p * p * q * q, d * d), a2 = F(s ** 3, t);
        return { tex: `-${p}^{2}\\times \\left(-\\frac{${q}}{${d}}\\right)^{2}-(-${s})^{3}\\div ${t}`, v: a1.add(a2),
          ex: `累乗を先に計算する。$-${p}^{2}=-${p * p}$，$\\left(-\\frac{${q}}{${d}}\\right)^{2}=\\frac{${q * q}}{${d * d}}$，$(-${s})^{3}=-${s ** 3}$\n$=-${p * p}\\times \\frac{${q * q}}{${d * d}}-(-${s ** 3})\\div ${t}$\n$=${tx(a1)}+${tx(a2)}$（乗除を先に，ひく数の符号を変える）\n$=${tx(a1.add(a2))}$` };
      }
      if (form === 2) {
        const [p, q] = r.sample([2, 3, 4, 5], 2), dd = q * q - p * p, rr = r.pick(divisors(Math.abs(dd)).filter((x) => x >= 2 && x <= 9)), s = r.int(2, 4), t = r.int(1, 9);
        if (!rr) return null;
        const m1 = dd / -rr;
        return { tex: `\\{-${p}^{2}+(-${q})^{2}\\}\\div (-${rr})\\times ${s}-(-${t})`, v: F(dd).div(-rr).mul(s).add(t),
          ex: `中かっこの中の累乗を先に計算する。$-${p}^{2}=-${p * p}$，$(-${q})^{2}=${q * q}$\n$=\\{-${p * p}+${q * q}\\}\\div (-${rr})\\times ${s}-(-${t})=${dd}\\div (-${rr})\\times ${s}+${t}$\n左から順に，$=${m1}\\times ${s}+${t}=${m1 * s}+${t}$\n$=${m1 * s + t}$` };
      }
      if (form === 3) {
        const [a, b] = r.pick(EX_FRS), [c, d] = r.pick(EX_FRS), e = r.int(2, 9);
        const v3 = F(-(a ** 3), b ** 3).div(F(c * c, d * d)).mul(-e);
        return { tex: `\\left(-\\frac{${a}}{${b}}\\right)^{3}\\div \\left(-\\frac{${c}}{${d}}\\right)^{2}\\times (-${e})`, v: v3,
          ex: `累乗を先に計算する。$\\left(-\\frac{${a}}{${b}}\\right)^{3}=-\\frac{${a ** 3}}{${b ** 3}}$，$\\left(-\\frac{${c}}{${d}}\\right)^{2}=\\frac{${c * c}}{${d * d}}$\n$=-\\frac{${a ** 3}}{${b ** 3}}\\div \\frac{${c * c}}{${d * d}}\\times (-${e})$\n逆数をかけ，負の数が 2 個だから積は正になる。\n$=\\frac{${a ** 3}}{${b ** 3}}\\times \\frac{${d * d}}{${c * c}}\\times ${e}=${tx(v3)}$` };
      }
      const [s1, f1] = r.pick(EX_DEC), [s2, f2] = r.pick(EX_DEC), m = r.pick([4, 8, 12, 20, 16]), [n1, d1] = r.pick(EX_FRS);
      const A = f1.mul(f1).mul(m), B = F(n1, d1).div(f2), v4 = A.neg().add(B);
      return { tex: `-${s1}^{2}\\times ${m}-\\left(-\\frac{${n1}}{${d1}}\\right)\\div ${s2}`, v: v4,
        ex: `累乗を先に計算する。$-${s1}^{2}=-${decStr(f1.mul(f1))}$。小数は分数になおすと，$${s2}=${tx(f2)}$\n$=-${decStr(f1.mul(f1))}\\times ${m}+\\frac{${n1}}{${d1}}\\div ${tx(f2)}$\n$=-${tx(A)}+${tx(B)}$（わり算は逆数をかける）\n$=${tx(v4)}$` };
    }, (z) => z && z.v.d <= 12 && Math.abs(z.v.v) <= 60 && z.v.n !== 0, 3000);
    return { q: `$${o.tex}$`, a: `$${tx(o.v)}$`, spec: { v: [o.v.n, o.v.d] },
      e: `【考え方】計算の順序は，累乗・かっこの中 → 乗法・除法 → 加法・減法。$-a^{2}$ は $a^{2}$ に − をつけたもの，$(-a)^{2}$ は $-a$ を 2 回かけたものである。\n${o.ex}` };
  } });

/* ---- じゃんけんで数直線上を動く ---- */
T({ id: 'sei_ex_janken', kind: 'block', unit: 'sei', name: 'じゃんけんで数直線上を動くゲーム', level: 4, kw: '入試 正負の数 数直線 じゃんけん ゲーム 位置 距離 勝った回数 利用',
  gen(r) {
    const o = tryUntil(() => { const n = r.pick([10, 12, 15, 20]), a = r.int(2, 5), b = r.int(1, 3), w1 = r.int(1, n - 1), w3 = r.int(1, n - 1); return { n, a, b, w1, w3 }; },
      (z) => z.a !== z.b && 2 * z.w1 !== z.n && z.w3 !== z.w1 && z.a * z.w3 - z.b * (z.n - z.w3) !== 0);
    const { n, a, b, w1, w3 } = o, pA = a * w1 - b * (n - w1), pB = a * (n - w1) - b * w1, p3 = a * w3 - b * (n - w3), hi = Math.max(pA, pB), lo = Math.min(pA, pB);
    return {
      instr: `A さんと B さんは，数直線上の原点に立って，じゃんけんをして動くゲームをします。じゃんけんで勝った人は正の方向に ${a}，負けた人は負の方向に ${b} だけ進みます。あいこはないものとし，2 人は ${n} 回じゃんけんをしました。`,
      items: [
        { q: `A さんが ${w1} 回勝ったとき，A さんのいる位置を表す数を求めなさい。`, a: `$${exSg(pA)}$`,
          e: `【考え方】勝つと正の方向に ${a}，負けると負の方向に ${b} だけ進むから，位置は（勝った回数）$\\times (+${a})$ ＋（負けた回数）$\\times (-${b})$ で求められる。\n${n} 回のうち，勝ちが ${w1} 回，負けが $${n}-${w1}=${n - w1}$（回）\n$(+${a})\\times ${w1}+(-${b})\\times ${n - w1}=${a * w1}+(${-b * (n - w1)})=${exSg(pA)}$` , sp: 14, pts: 5 },
        { q: `A さんが ${w1} 回勝ったとき，A さんと B さんの間の距離を求めなさい。`, a: `$${hi - lo}$`,
          e: `【考え方】あいこはないので，A さんが勝てば B さんは負ける。2 人の位置を求め，大きいほうから小さいほうをひいて距離を求める。\nA さんは勝ちが ${w1} 回，負けが ${n - w1} 回だから，$(+${a})\\times ${w1}+(-${b})\\times ${n - w1}=${exSg(pA)}$\nB さんは勝ちが ${n - w1} 回，負けが ${w1} 回だから，$(+${a})\\times ${n - w1}+(-${b})\\times ${w1}=${exSg(pB)}$\n距離は $${hi}-${exPar(lo)}=${hi - lo}$` , sp: 16, pts: 5 },
        { q: `${n} 回じゃんけんをしたあと，A さんのいる位置を表す数は $${exSg(p3)}$ でした。A さんは何回勝ちましたか。`, a: `$${w3}$ 回`,
          e: `【考え方】全部負けた位置から，勝ちの回数がふえるごとに位置がどれだけ大きくなるかを考える。\n全部負けると $(-${b})\\times ${n}=${-b * n}$\n負けが勝ちに 1 回かわると，位置は $${a}-(-${b})=${a + b}$ ずつ大きくなる。\n全部負けた位置から $${exPar(p3)}$ までは $${exPar(p3)}-(${-b * n})=${p3 + b * n}$ だけ大きくなるから，$${p3 + b * n}\\div ${a + b}=${w3}$（回）` , sp: 18, pts: 6 },
      ], spec: { n, a, b, w1, w3 },
    };
  } });

/* ---- 基準との差・前日との差の表 ---- */
T({ id: 'sei_ex_table', kind: 'block', unit: 'sei', name: '基準・前日との差の表と平均', level: 4, kw: '入試 正負の数 基準 差 表 平均 前日 利用 仮平均',
  gen(r) {
    if (r.chance(0.5)) {
      const o = tryUntil(() => { const d = [0].concat(r.sample([-12, -10, -9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], 4)), M = r.int(60, 85), s = d.reduce((p, q) => p + q, 0); return { d, M, s }; },
        (z) => z.s % 5 === 0 && z.M - z.s / 5 + Math.max(...z.d) <= 100 && z.M - z.s / 5 + Math.min(...z.d) >= 30);
      const { d, M, s } = o, A = M - s / 5, nm0 = ['A', 'B', 'C', 'D', 'E'], k = r.int(1, 4);
      const rows = [['生徒'].concat(nm0), ['A との差（点）'].concat(d.map((v) => `$${exSg(v)}$`))];
      return {
        instr: '次の表は，A，B，C，D，E の 5 人の数学のテストの得点について，A の得点を基準にして，A との差を正の数・負の数で表したものです。次の問いに答えなさい。',
        fig: { t: 'table', p: { rows } },
        items: [
          { q: '得点がもっとも高い人ともっとも低い人の得点の差は何点ですか。', a: `$${Math.max(...d) - Math.min(...d)}$ 点`,
            e: `【考え方】A との差が最も大きい人が最高点，最も小さい人が最低点。\nA との差の最大は $${exSg(Math.max(...d))}$，最小は $${exSg(Math.min(...d))}$\n得点の差は $${Math.max(...d)}-${exPar(Math.min(...d))}=${Math.max(...d) - Math.min(...d)}$（点）`, sp: 10, pts: 4 },
          { q: `5 人の得点の平均が ${M} 点のとき，A の得点を求めなさい。`, a: `$${A}$ 点`,
            e: `【考え方】5 人の得点の平均は，A の得点に A との差の平均をたしたもの。\nA との差の平均は $(${d.map(exPar).join('+')})\\div 5=${s}\\div 5=${exSg(s / 5)}$\nA の得点を $x$ 点とすると $x+(${exSg(s / 5)})=${M}$ だから，$x=${M}-${exPar(s / 5)}=${A}$（点）`, sp: 18, pts: 6 },
          { q: `5 人の得点の平均が ${M} 点のとき，${nm0[k]} の得点を求めなさい。`, a: `$${A + d[k]}$ 点`,
            e: `【考え方】${nm0[k]} の得点は，A の得点に，A との差をたせばよい。\nA との差の平均は $${exSg(s / 5)}$ だから，平均が ${M} 点のとき，A の得点は $${M}-${exPar(s / 5)}=${A}$（点）。${nm0[k]} の A との差は $${exSg(d[k])}$\n$${A}+${exPar(d[k])}=${A + d[k]}$（点）`, sp: 8, pts: 4 },
        ], spec: { kind: 'base', d, M },
      };
    }
    const o = tryUntil(() => { const V = r.int(10, 20) * 10, dd = [0, 0, 0, 0].map(() => r.nz(-25, 30)); const v = [V]; dd.forEach((x) => v.push(v[v.length - 1] + x)); return { V, dd, v }; },
      (z) => z.v.every((x) => x > 30) && z.v.filter((x) => x === Math.max(...z.v)).length === 1);
    const { V, dd, v } = o, days = ['月', '火', '水', '木', '金'], mi = v.indexOf(Math.max(...v)), sum = v.reduce((p, q) => p + q, 0);
    const rows = [['曜日'].concat(days), ['前日との差（人）', '—'].concat(dd.map((x) => `$${exSg(x)}$`))];
    return {
      instr: `次の表は，ある店の月曜日から金曜日までの来店者数について，前日の来店者数との差を正の数・負の数で表したものです。月曜日の来店者数は ${V} 人でした。次の問いに答えなさい。`,
      fig: { t: 'table', p: { rows } },
      items: [
        { q: '木曜日の来店者数は何人ですか。', a: `$${v[3]}$ 人`,
          e: `【考え方】前日との差を，月曜日の来店者数に順にたしていく。\n火曜日は $${V}+${exPar(dd[0])}=${v[1]}$，水曜日は $${v[1]}+${exPar(dd[1])}=${v[2]}$\n木曜日は $${v[2]}+${exPar(dd[2])}=${v[3]}$（人）`, sp: 12, pts: 4 },
        { q: '来店者数がもっとも多かったのは何曜日ですか。また，その人数を答えなさい。', a: `${days[mi]}曜日で ${v[mi]} 人`,
          e: `【考え方】月曜日から順に，前日との差をたして各曜日の来店者数を求め，くらべる。\n$${V}$，$${V}+${exPar(dd[0])}=${v[1]}$，$${v[1]}+${exPar(dd[1])}=${v[2]}$，$${v[2]}+${exPar(dd[2])}=${v[3]}$，$${v[3]}+${exPar(dd[3])}=${v[4]}$\n${days.map((w, i) => `${w} ${v[i]} 人`).join('，')} だから，${days[mi]}曜日で ${v[mi]} 人`, sp: 16, pts: 5 },
        { q: '5 日間の来店者数の平均は何人ですか。', a: `$${decStr(F(sum, 5)) || tx(F(sum, 5))}$ 人`,
          e: `【考え方】平均は，合計を日数でわって求める。\n各曜日の来店者数は ${v.map((x) => `$${x}$`).join('，')}（人）\n$(${v.join('+')})\\div 5=${sum}\\div 5=${decStr(F(sum, 5)) || tx(F(sum, 5))}$（人）`, sp: 12, pts: 5 },
      ], spec: { kind: 'prev', V, dd },
    };
  } });

/* ---- 素因数分解の利用（約数の個数・わって 2 乗） ---- */
T({ id: 'sei_ex_prime', kind: 'block', unit: 'sei', name: '素因数分解の利用（約数の個数・2 乗にする）', level: 4, kw: '入試 素因数分解 約数 個数 2乗 平方数 わる 自然数',
  gen(r) {
    const o = tryUntil(() => { const e = [r.int(0, 4), r.int(0, 3), r.int(0, 2), r.int(0, 1)]; return { e, n0: 2 ** e[0] * 3 ** e[1] * 5 ** e[2] * 7 ** e[3] }; },
      (z) => z.n0 >= 60 && z.n0 <= 2000 && z.e.filter((x) => x > 0).length >= 2 && z.e.some((x) => x % 2 === 1) && z.e.reduce((s, x) => s + x, 0) >= 4);
    const { e, n0 } = o, P = [2, 3, 5, 7], used = P.map((p, i) => [p, e[i]]).filter((z) => z[1] > 0);
    const fac = used.map(([p, x]) => (x > 1 ? `${p}^{${x}}` : `${p}`)).join('\\times '), nd = e.reduce((s, x) => s * (x + 1), 1), dv = used.reduce((s, [p, x]) => s * (x % 2 ? p : 1), 1), k = Math.round(Math.sqrt(n0 / dv));
    return {
      instr: `自然数 ${n0} について，次の問いに答えなさい。`,
      items: [
        { q: `${n0} を素因数分解しなさい。`, a: `$${n0}=${fac}$`,
          e: `【考え方】2，3，5，7 と小さい素数から順にわっていき，商が素数になるまで続ける。\n${seiDivChain(n0)}\n最後の商も素数だから，$${n0}=${fac}$`, sp: 12, pts: 4 },
        { q: `${n0} の約数は全部で何個ありますか。`, a: `$${nd}$ 個`,
          e: `【考え方】約数は，素因数 ${used.map(([p]) => `$${p}$`).join('，')} をそれぞれ ${used.map(([p, x]) => `$0$ 〜 $${x}$ 個`).join('，')} かけ合わせてできる数。\n${used.map(([p, x]) => `$${p}$ の選び方は $0$ 個から $${x}$ 個の $${x}+1$ 通り`).join('，')}\n$${used.map(([, x]) => `(${x}+1)`).join('\\times ')}=${nd}$（個）`, sp: 16, pts: 5 },
        { q: `${n0} をできるだけ小さい自然数でわって，その商がある自然数の 2 乗になるようにします。どんな数でわればよいですか。また，その商は何の 2 乗になりますか。`, a: `$${dv}$ でわる。商は $${k}$ の 2 乗`,
          e: `【考え方】2 乗になる数は，素因数分解したとき，すべての素数の指数が偶数になる。\n$${n0}=${fac}$ で，指数が奇数の素因数は ${used.filter(([, x]) => x % 2).map(([p]) => `$${p}$`).join('，')}\nこれらを 1 つずつのぞけばよいから，$${used.filter(([, x]) => x % 2).length > 1 ? used.filter(([, x]) => x % 2).map(([p]) => p).join('\\times ') + '=' : ''}${dv}$ でわる。\n商は $${n0}\\div ${dv}=${n0 / dv}=${seiFzTx(seiFz(n0 / dv)) === `${k}^{2}` ? '' : seiFzTx(seiFz(n0 / dv)) + '='}${k}^{2}$ だから，${k} の 2 乗`, sp: 20, pts: 6 },
      ], spec: { n0, nd, dv, k },
    };
  } });

/* ---- 文字の値の範囲と式の大小 ---- */
const EX_ORD = [
  { cond: '-1<a<0', ex: F(-1, 2), order: ['\\frac{1}{a}', 'a', 'a^{3}', 'a^{2}', '-a'] },
  { cond: '0<a<1', ex: F(1, 2), order: ['-a', 'a^{3}', 'a^{2}', 'a', '\\frac{1}{a}'] },
  { cond: 'a<-1', ex: F(-2), order: ['a^{3}', 'a', '\\frac{1}{a}', '-a', 'a^{2}'] },
  { cond: 'a>1', ex: F(2), order: ['-a', '\\frac{1}{a}', 'a', 'a^{2}', 'a^{3}'] },
];
T({ id: 'sei_ex_order', unit: 'sei', name: '文字の値の範囲と式の値の大小', level: 4, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 6, kw: '入試 大小 累乗 逆数 負の数 範囲 文字 並べる 符号',
  gen(r) {
    const E = r.pick(EX_ORD), show = r.shuffle(E.order.slice()), ev = { a: E.ex, '-a': E.ex.neg(), 'a^{2}': E.ex.mul(E.ex), 'a^{3}': E.ex.pow(3), '\\frac{1}{a}': F(1).div(E.ex) };
    return { q: `$${E.cond}$ のとき，次の 5 つの式の値を，小さい順に左から並べなさい。\n${show.map((z) => `$${z}$`).join('，')}`,
      a: `$${E.order.join('<')}$`, spec: { cond: E.cond },
      e: `【考え方】条件にあてはまる数を 1 つ決めて，各式の値を求めてくらべる。\n$${E.cond}$ をみたす数として $a=${tx(E.ex)}$ とすると\n${E.order.map((z) => `$${z}=${tx(ev[z])}$`).join('，')}\n小さい順に並べると $${E.order.join('<')}$` };
  } });

/* ---- 規則的に並んだ数の和 ---- */
T({ id: 'sei_ex_seq', kind: 'block', unit: 'sei', name: '規則的に並んだ正負の数と和', level: 4, kw: '入試 正負の数 数の並び 規則 和 くり返し 周期 工夫',
  gen(r) {
    if (r.chance(0.5)) {
      const c = r.pick([2, 3, 4]), val0 = (k) => (k % 2 ? 1 : -1) * (c * k - (c - 1)), m = r.int(15, 40), n2 = 2 * r.int(15, 40), sum = (n) => { let s = 0; for (let k = 1; k <= n; k++) s += val0(k); return s; };
      const shown = [1, 2, 3, 4, 5].map(val0);
      /* 奇数番目までの和は 1，c+1，2c+1，… と c ずつ大きくなる（偶数番目までの和は負）。はじめて X 以上になるのは (2j+1) 番目 */
      const j = r.int(8, 20), X = c * j + 1 - r.int(0, c - 1), nF = 2 * j + 1;
      { let t = 0, f = -1; for (let k = 1; k <= 200 && f < 0; k++) { t += val0(k); if (t >= X) f = k; } if (f !== nF || sum(nF) !== c * j + 1) throw new Error('sei_ex_seq: 検算が合わない'); }
      return {
        instr: `次のように，ある規則にしたがって数が並んでいます。\n$${shown.join(',\\ ')},\\ \\cdots$\n次の問いに答えなさい。`,
        items: [
          { q: `${m} 番目の数を求めなさい。`, a: `$${val0(m)}$`,
            e: `【考え方】数の絶対値の並び方と，符号が正負交互になることに注目する。\n絶対値は $1$ から ${c} ずつ大きくなるので，${m} 番目の絶対値は $1+${c}\\times ${m - 1}=${c * m - (c - 1)}$\n${m % 2 ? '奇数番目は正の数' : '偶数番目は負の数'}だから $${val0(m)}$`, sp: 12, pts: 4 },
          { q: `1 番目から ${n2} 番目までの数の和を求めなさい。`, a: `$${sum(n2)}$`,
            e: `【考え方】となり合う 2 つの数を組にして，組の和を考える。\n$(${val0(1)}${exSg(val0(2))})+(${val0(3)}${exSg(val0(4))})+\\cdots$ と 2 つずつ組にすると，どの組の和も $${-c}$\n組は ${n2 / 2} 組あるから，$${-c}\\times ${n2 / 2}=${sum(n2)}$`, sp: 16, pts: 5 },
          { q: `1 番目から順に数をたしていくとき，和がはじめて $${X}$ 以上になるのは，何番目までたしたときですか。`, a: `${nF} 番目`,
            e: `【考え方】偶数番目までの和と，奇数番目までの和に分けて，和の変化を調べる。\n偶数番目までの和は，2 つずつ組にできるので負の数になる。\n奇数番目までの和は，1 番目までが $1$，3 番目までが $${c + 1}$，5 番目までが $${2 * c + 1}$，…と，${c} ずつ大きくなる。\n$${X}$ 以上になるのは，$1+${c}\\times ${j}=${c * j + 1}$ のときで，その前は $1+${c}\\times ${j - 1}=${c * (j - 1) + 1}<${X}$ だからこれがはじめて。\nそれは $1+2\\times ${j}=${nF}$（番目）までたしたとき`, sp: 22, pts: 6 },
        ], spec: { kind: 'alt', c, X, nF },
      };
    }
    const o = tryUntil(() => { const L = r.pick([3, 4]), p = [r.int(2, 7)]; while (p.length < L) p.push(r.nz(-7, 6)); const s = p.reduce((a, b) => a + b, 0); return { L, p, s }; },
      (z) => z.s <= -1 && z.s >= -4 && new Set(z.p).size === z.L);
    const { L, p, s } = o, at = (k) => p[(k - 1) % L], part = (n) => { let t = 0; for (let k = 1; k <= n; k++) t += at(k); return t; };
    const m = r.int(20, 60), n2 = r.int(30, 70), X = r.int(10, 25), first = (() => { for (let n = 1; n < 10000; n++) if (part(n) <= -X) return n; return -1; })();
    const q1 = Math.floor(m / L), r1 = m % L, q2 = Math.floor(n2 / L), r2 = n2 % L;
    return {
      instr: `次のように，${L} つの数 ${p.map((x) => `$${x}$`).join('，')} がこの順にくり返し並んでいます。\n$${p.concat(p).join(',\\ ')},\\ \\cdots$\n次の問いに答えなさい。`,
      items: [
        { q: `${m} 番目の数を求めなさい。`, a: `$${at(m)}$`,
          e: `【考え方】${L} 個の数がくり返されているので，番号を ${L} でわったあまりに注目する。\n${r1 ? `$${m}\\div ${L}=${q1}$ あまり ${r1} だから，くり返しの ${r1} 番目の数で $${at(m)}$` : `$${m}\\div ${L}=${q1}$ でわりきれるから，くり返しの最後（${L} 番目）の数で $${at(m)}$`}`, sp: 10, pts: 4 },
        { q: `1 番目から ${n2} 番目までの数の和を求めなさい。`, a: `$${part(n2)}$`,
          e: `【考え方】くり返しの ${L} 個ずつを 1 組にして，組の和を使う。\n${L} 個の和は $${p.map(exPar).join('+')}=${s}$\n$${n2}\\div ${L}=${q2}$ あまり ${r2} だから，$${s}\\times ${q2}${r2 ? '+' + '(' + p.slice(0, r2).map(exPar).join('+') + ')' : ''}=${part(n2)}$`, sp: 16, pts: 5 },
        { q: `1 番目から順に数をたしていくとき，和がはじめて $${-X}$ 以下になるのは，何番目までたしたときですか。`, a: `${first} 番目`,
          e: (() => {
            const qf = Math.floor((first - 1) / L), n0 = L * Math.max(0, qf - 1), list = [];
            for (let n = n0 + 1; n <= first; n++) list.push(part(n));
            return `【考え方】${L} 個ごとに和がどれだけ変わるかを調べ，近くまで一気に進んでから，1 個ずつたして確かめる。\n${L} 個ごとに和は $${s}$ ずつ変わる。\n${n0 > 0 ? `${n0} 番目までの和は $${exPar(s)}\\times ${n0 / L}=${part(n0)}$。そのあと` : '1 番目から'} 1 個ずつたしていくと，和は ${list.map((v) => `$${v}$`).join('，')} となる。\n${first} 番目までたしたとき，はじめて $${-X}$ 以下になる（それより前の和は，どれも $${-X}$ より大きい）。`;
          })(), sp: 22, pts: 6 },
      ], spec: { kind: 'cyc', p, m, n2, X, first },
    };
  } });

/* ---- 計算の誤りを見つける ---- */
T({ id: 'sei_ex_error', unit: 'sei', name: '計算の誤りを見つけて正しく直す', level: 4, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 6, kw: '入試 計算 誤り 見つける 累乗 符号 計算の順序 説明',
  gen(r) {
    const type = r.pick(['sq', 'sub', 'div', 'cube']);
    let expr, steps, err, why, v, fix;
    if (type === 'sq') {
      const p = r.int(2, 4), q = r.int(2, 5), c = r.nz(-9, 9); expr = `-${p}^{2}\\times ${q}${exSg(c)}`; v = F(-p * p * q + c);
      steps = [`=${p * p}\\times ${q}${exSg(c)}`, `=${p * p * q}${exSg(c)}`, `=${p * p * q + c}`]; err = 1; why = `$-${p}^{2}$ は $-(${p}\\times ${p})=-${p * p}$ で，$${p * p}$ ではない`;
      fix = `${expr}=-${p * p}\\times ${q}${exSg(c)}=-${p * p * q}${exSg(c)}=${tx(v)}`;
    } else if (type === 'sub') {
      const a0 = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 6); expr = `${a0}-(-${b})\\times ${c}`; v = F(a0 + b * c);
      steps = [`=${a0}+${b}\\times ${c}`, `=${a0 + b}\\times ${c}`, `=${(a0 + b) * c}`]; err = 2; why = 'たし算よりかけ算を先に計算しなければならない';
      fix = `${expr}=${a0}+${b}\\times ${c}=${a0}+${b * c}=${tx(v)}`;
    } else if (type === 'div') {
      const B = r.int(2, 4), C = r.int(2, 4), A = B * C * r.int(2, 5); expr = `${A}\\div (-${B})\\times ${C}`; v = F(-A * C, B);
      steps = [`=${A}\\div (-${B * C})`, `=-${A / (B * C)}`]; err = 1; why = 'わり算とかけ算だけの式は，左から順に計算しなければならない';
      fix = `${expr}=-${A / B}\\times ${C}=${tx(v)}`;
    } else {
      const p = r.int(2, 3), q = r.int(2, 6), s = r.int(2, 5); expr = `(-${p})^{3}-${q}\\times (-${s})`; v = F(-(p ** 3) + q * s);
      steps = [`=${p ** 3}-${q}\\times (-${s})`, `=${p ** 3}+${q * s}`, `=${p ** 3 + q * s}`]; err = 1; why = `$(-${p})^{3}$ は負の数を 3 回かけるので $-${p ** 3}$ になる`;
      fix = `${expr}=-${p ** 3}-${q}\\times (-${s})=-${p ** 3}+${q * s}=${tx(v)}`;
    }
    const mk = ['①', '②', '③'];
    return { q: `次の計算には，1 か所誤りがあります。誤りのある式の番号を答え，正しい計算の答えを求めなさい。\n$${expr}$\n${steps.map((z, i) => `${mk[i]}　$${z}$`).join('\n')}`,
      a: `${mk[err - 1]}，$${tx(v)}$`, spec: { type, err, v: [v.n, v.d] },
      e: `【考え方】各行が，計算の順序（累乗 → 乗除 → 加減）や符号の規則どおりかを，上から順に調べる。\n誤りは，上から ${err} 番目の式。${why}。\n正しく計算すると $${fix}$` };
  } });

/* ---- □ に演算記号を入れて最大・最小 ---- */
function exOps3(nums) {
  const ops = ['+', '-', '*', '/'], val1 = (a, op, b) => (op === '+' ? a.add(b) : op === '-' ? a.sub(b) : op === '*' ? a.mul(b) : a.div(b)), hi = (op) => op === '*' || op === '/';
  const res = [];
  for (const o1 of ops) for (const o2 of ops) {
    const [a, b, c] = nums.map((x) => F(x));
    const v = hi(o2) && !hi(o1) ? val1(a, o1, val1(b, o2, c)) : val1(val1(a, o1, b), o2, c);
    res.push({ o1, o2, v });
  }
  return res;
}
/* 解説用：□ に入れた記号 z（o1，o2）の式を式木にする */
function exTree(nums, z) {
  const hi = (op) => op === '*' || op === '/', L = (v) => (v < 0 ? Gp(N(v)) : N(v));
  return hi(z.o2) && !hi(z.o1) ? Bo(z.o1, L(nums[0]), Bo(z.o2, L(nums[1]), L(nums[2]))) : Bo(z.o2, Bo(z.o1, L(nums[0]), L(nums[1])), L(nums[2]));
}
/* 解説用：最大（dir=1）・最小（dir=-1）の値のほか，それに次ぐ（ちがう値の）2 つの入れ方を示す 1 行 */
function exOpsNext(nums, show, dir) {
  const res = exOps3(nums).sort((x, y) => dir * y.v.cmp(x.v)), pick = [];
  res.forEach((z) => { if (pick.length < 3 && !pick.some((p) => p.v.eq(z.v))) pick.push(z); });
  return `${dir > 0 ? '大きいほうから' : '小さいほうから'} 2 番目，3 番目は $${show(pick[1])}=${tx(pick[1].v)}$，$${show(pick[2])}=${tx(pick[2].v)}$。\n`;
}
T({ id: 'sei_ex_ops', kind: 'block', unit: 'sei', name: '□ に四則の記号を入れて最大・最小にする', level: 4, kw: '入試 四則 記号 最大 最小 計算の順序 負の数 条件',
  gen(r) {
    const o = tryUntil(() => {
      const nums = [r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)], res = exOps3(nums), mx = res.reduce((p, q) => (q.v.cmp(p.v) > 0 ? q : p)), mn = res.reduce((p, q) => (q.v.cmp(p.v) < 0 ? q : p));
      return { nums, mx, mn, umx: res.filter((z) => z.v.eq(mx.v)).length === 1, umn: res.filter((z) => z.v.eq(mn.v)).length === 1 };
    }, (z) => z.umx && z.umn && z.nums.filter((x) => x < 0).length >= 1 && new Set(z.nums.map(Math.abs)).size === 3 && z.mx.v.d <= 9 && z.mn.v.d <= 9);
    const { nums, mx, mn } = o, sym = { '+': '+', '-': '-', '*': '\\times ', '/': '\\div ' }, show = (z) => `${exPar(nums[0])}${sym[z.o1]}${exPar(nums[1])}${sym[z.o2]}${exPar(nums[2])}`;
    return {
      instr: `次の式の 2 つの □ に，$+$，$-$，$\\times$，$\\div$ のいずれかを 1 つずつ入れて計算します。同じ記号を 2 回使ってもかまいません。\n$${exPar(nums[0])}\\qbox ${exPar(nums[1])}\\qbox ${exPar(nums[2])}$\n次の問いに答えなさい。`,
      items: [
        { q: '計算の結果がもっとも大きくなるときの式と，その値を答えなさい。', a: `$${show(mx)}=${tx(mx.v)}$`,
          e: `【考え方】2 つの □ の入れ方は $4\\times 4=16$ 通り。かけ算・わり算を先に計算することに注意して，すべての値を求めてくらべる。\n${exOpsNext(nums, show, 1)}これらより大きくなるのは，次の入れ方のとき。\n${seiLines(exTree(nums, mx))}`, sp: 18, pts: 6 },
        { q: '計算の結果がもっとも小さくなるときの式と，その値を答えなさい。', a: `$${show(mn)}=${tx(mn.v)}$`,
          e: `【考え方】16 通りの入れ方すべてについて，かけ算・わり算を先に計算して値を求め，くらべる。\n${exOpsNext(nums, show, -1)}これらより小さくなるのは，次の入れ方のとき。\n${seiLines(exTree(nums, mn))}`, sp: 14, pts: 5 },
      ], spec: { nums },
    };
  } });

/* ---- 絶対値と整数の個数 ---- */
T({ id: 'sei_ex_abs', kind: 'block', unit: 'sei', name: '絶対値の条件と整数の個数・和', level: 4, kw: '入試 絶対値 整数 個数 和 組 条件 数直線',
  gen(r) {
    const m = r.int(3, 7), p = r.int(2, 5), q = p + r.int(3, 6), n = r.int(3, 7), sN = -((p + q) * (q - p + 1)) / 2;
    return {
      instr: '次の問いに答えなさい。',
      items: [
        { q: `絶対値が $${m}.5$ より小さい整数は，全部で何個ありますか。また，それらの整数をすべてたすといくつになりますか。`, a: `$${2 * m + 1}$ 個，$0$`,
          e: `【考え方】絶対値が $${m}.5$ より小さい整数は，原点からの距離が $${m}.5$ より小さい整数。\n$-${m}$ から $${m}$ までの整数で，負の数が $${m}$ 個，$0$ が 1 個，正の数が $${m}$ 個だから，$${m}\\times 2+1=${2 * m + 1}$（個）\n$-${m}$ と $${m}$，$-${m - 1}$ と $${m - 1}$，… のように，絶対値が等しい正の数と負の数が打ち消し合うから，和は $0$`, sp: 14, pts: 5 },
        { q: `絶対値が ${p} 以上 ${q} 以下の整数のうち，負の数をすべてたすといくつになりますか。`, a: `$${sN}$`,
          e: `【考え方】負の数は $-${p}$ から $-${q}$ までの整数。連続する整数の和は，（はじめ＋終わり）×（個数）÷ 2 で求められる。\n個数は $${q}-${p}+1=${q - p + 1}$（個）\n$(-${p})+(-${p + 1})+\\cdots+(-${q})=-(${p}+${q})\\times ${q - p + 1}\\div 2=${sN}$`, sp: 16, pts: 5 },
        { q: `2 つの整数 ア，イ があり，ア の絶対値と イ の絶対値の和は ${n} です。このような整数の組（ア，イ）は，全部で何組ありますか。ただし，（1，2）と（2，1）のように，ア と イ を入れかえたものは，別の組として数えます。`, a: `$${4 * n}$ 組`,
          e: `【考え方】ア の絶対値で場合分けして，それぞれ イ が何通りあるかを数える。\nア が 0 のとき，イ は $${n}$ か $-${n}$ で 2 組。ア の絶対値が ${n} のとき（ア は $${n}$ か $-${n}$），イ は 0 で 2 組。\nア の絶対値が 1 から ${n - 1} までのときは，イ の絶対値は「${n} − ア の絶対値」で決まり，ア も イ も正と負の 2 通りずつあるので 4 組ずつ。\n$2+2+4\\times ${n - 1}=${4 * n}$（組）`, sp: 22, pts: 6 },
      ], spec: { m, p, q, n },
    };
  } });

/* ---- 時差（正負の数の利用） ---- */
const tzAdj = (s) => (s < 0 ? `，$${s}+24=${s + 24}$ だから前の日の ${s + 24} 時` : s >= 24 ? `，$${s}-24=${s - 24}$ だから次の日の ${s - 24} 時` : '');
T({ id: 'sei_ex_timezone', kind: 'block', unit: 'sei', name: '時差の表と時刻（正負の数の利用）', level: 4, kw: '入試 時差 時刻 表 正負の数 利用 飛行機 日付',
  gen(r) {
    const D = tryUntil(() => r.sample([-17, -16, -14, -13, -9, -8, -7, -6, -1, 1, 2, 3], 4), (l) => l.some((v) => v <= -8) && l.some((v) => v > 0)), cities = ['A 市', 'B 市', 'C 市', 'D 市'];
    const fmt = (abs) => { const d = Math.floor(abs / 24), h = abs - 24 * d; return `10 月 ${d} 日 ${h} 時`; };
    const d1 = r.int(5, 25), h1 = r.int(0, 23), T1 = d1 * 24 + h1, tA = T1 + D[0];
    const d3 = r.int(5, 20), h3 = r.int(0, 23), fl = r.int(8, 15), dep = d3 * 24 + h3, arr = dep - D[3] + fl + D[2];
    const rows = [['都市', '東京'].concat(cities), ['東京との時差（時間）', '$0$'].concat(D.map((v) => `$${exSg(v)}$`))];
    return {
      instr: '次の表は，4 つの都市の時刻が東京の時刻より何時間進んでいるかを，正の数・負の数で表したものです（負の数は遅れていることを表します）。時刻は 0 時から 23 時で表すものとして，次の問いに答えなさい。',
      fig: { t: 'table', p: { rows } },
      items: [
        { q: `東京が ${fmt(T1)} のとき，A 市は何月何日の何時ですか。`, a: fmt(tA),
          e: `【考え方】A 市の時刻は，東京の時刻に時差をたして求める。\n東京の ${h1} 時に，時差 $${exSg(D[0])}$ 時間をたすと，$${h1}+${exPar(D[0])}=${h1 + D[0]}$\n${h1 + D[0] < 0 ? '0 時より前だから，前の日になる。$' + (h1 + D[0]) + '+24=' + (h1 + D[0] + 24) + '$ より，' : h1 + D[0] >= 24 ? '24 時をこえるから，次の日になる。$' + (h1 + D[0]) + '-24=' + (h1 + D[0] - 24) + '$ より，' : 'よって，'}${fmt(tA)}`, sp: 12, pts: 5 },
        { q: 'B 市と C 市の時差は何時間ですか。', a: `$${Math.abs(D[1] - D[2])}$ 時間`,
          e: `【考え方】2 つの都市の時差は，東京との時差の差で求められる。\nB 市は $${exSg(D[1])}$，C 市は $${exSg(D[2])}$ だから，大きいほうから小さいほうをひいて\n$${Math.max(D[1], D[2])}-${exPar(Math.min(D[1], D[2]))}=${Math.abs(D[1] - D[2])}$（時間）`, sp: 10, pts: 4 },
        { q: `D 市を，D 市の時刻で ${fmt(dep)} に出発した飛行機が，${fl} 時間かかって C 市に着きました。着いたのは，C 市の時刻で何月何日の何時ですか。`, a: fmt(arr),
          e: `【考え方】いったん東京の時刻になおして飛行時間をたし，そのあと C 市の時刻にする。\nD 市の時刻から $${exSg(D[3])}$ 時間をひくと，$${h3}-${exPar(D[3])}=${h3 - D[3]}$${tzAdj(h3 - D[3])}。出発したときの東京の時刻は ${fmt(dep - D[3])}\n${fl} 時間後の東京の時刻は，$${(dep - D[3]) % 24}+${fl}=${(dep - D[3]) % 24 + fl}$${tzAdj((dep - D[3]) % 24 + fl)}。${fmt(dep - D[3] + fl)}\nC 市は東京より $${exSg(D[2])}$ 時間だから，$${(dep - D[3] + fl) % 24}+${exPar(D[2])}=${(dep - D[3] + fl) % 24 + D[2]}$${tzAdj((dep - D[3] + fl) % 24 + D[2])}。${fmt(arr)}`, sp: 20, pts: 6 },
      ], spec: { D, T1, dep, fl },
    };
  } });

