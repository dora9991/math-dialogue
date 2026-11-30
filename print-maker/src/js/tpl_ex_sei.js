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
        return { tex: `-${p}^{2}\\times \\left(-\\frac{${q}}{${d}}\\right)^{2}-(-${s})^{3}\\div ${t}`, v: F(-p * p * q * q, d * d).add(F(s ** 3, t)) };
      }
      if (form === 2) {
        const [p, q] = r.sample([2, 3, 4, 5], 2), dd = q * q - p * p, rr = r.pick(divisors(Math.abs(dd)).filter((x) => x >= 2 && x <= 9)), s = r.int(2, 4), t = r.int(1, 9);
        if (!rr) return null;
        return { tex: `\\{-${p}^{2}+(-${q})^{2}\\}\\div (-${rr})\\times ${s}-(-${t})`, v: F(dd).div(-rr).mul(s).add(t) };
      }
      if (form === 3) {
        const [a, b] = r.pick(EX_FRS), [c, d] = r.pick(EX_FRS), e = r.int(2, 9);
        return { tex: `\\left(-\\frac{${a}}{${b}}\\right)^{3}\\div \\left(-\\frac{${c}}{${d}}\\right)^{2}\\times (-${e})`, v: F(-(a ** 3), b ** 3).div(F(c * c, d * d)).mul(-e) };
      }
      const [s1, f1] = r.pick(EX_DEC), [s2, f2] = r.pick(EX_DEC), m = r.pick([4, 8, 12, 20, 16]), [n1, d1] = r.pick(EX_FRS);
      return { tex: `-${s1}^{2}\\times ${m}-\\left(-\\frac{${n1}}{${d1}}\\right)\\div ${s2}`, v: f1.mul(f1).mul(-m).add(F(n1, d1).div(f2)) };
    }, (z) => z && z.v.d <= 12 && Math.abs(z.v.v) <= 60 && z.v.n !== 0, 3000);
    return { q: `$${o.tex}$`, a: `$${tx(o.v)}$`, spec: { v: [o.v.n, o.v.d] } };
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
        { q: `A さんが ${w1} 回勝ったとき，A さんのいる位置を表す数を求めなさい。`, a: `勝ちが ${w1} 回，負けが ${n - w1} 回だから，$(+${a})\\times ${w1}+(-${b})\\times ${n - w1}=${exSg(pA)}$`, sp: 14, pts: 5 },
        { q: `A さんが ${w1} 回勝ったとき，A さんと B さんの間の距離を求めなさい。`, a: `A さんの位置は $(+${a})\\times ${w1}+(-${b})\\times ${n - w1}=${exSg(pA)}$。B さんは勝ちが ${n - w1} 回，負けが ${w1} 回だから，位置は $(+${a})\\times ${n - w1}+(-${b})\\times ${w1}=${exSg(pB)}$。距離は $${hi}-${exPar(lo)}=${hi - lo}$`, sp: 16, pts: 5 },
        { q: `${n} 回じゃんけんをしたあと，A さんのいる位置を表す数は $${exSg(p3)}$ でした。A さんは何回勝ちましたか。`, a: `全部負けると $(-${b})\\times ${n}=${-b * n}$。勝ちが 1 回ふえるごとに，位置は $${a}+${b}=${a + b}$ ずつ大きくなるから，$\\{${exPar(p3)}-(${-b * n})\\}\\div ${a + b}=${w3}$（回）`, sp: 18, pts: 6 },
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
          { q: '得点がもっとも高い人ともっとも低い人の得点の差は何点ですか。', a: `$${Math.max(...d)}-${exPar(Math.min(...d))}=${Math.max(...d) - Math.min(...d)}$（点）`, sp: 10, pts: 4 },
          { q: `5 人の得点の平均が ${M} 点のとき，A の得点を求めなさい。`, a: `A との差の平均は $(${d.map(exPar).join('+')})\\div 5=${exSg(s / 5)}$ だから，A の得点は $${M}-${exPar(s / 5)}=${A}$（点）`, sp: 18, pts: 6 },
          { q: `5 人の得点の平均が ${M} 点のとき，${nm0[k]} の得点を求めなさい。`, a: `$${A}+${exPar(d[k])}=${A + d[k]}$（点）`, sp: 8, pts: 4 },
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
        { q: '木曜日の来店者数は何人ですか。', a: `$${V}+${exPar(dd[0])}+${exPar(dd[1])}+${exPar(dd[2])}=${v[3]}$（人）`, sp: 12, pts: 4 },
        { q: '来店者数がもっとも多かったのは何曜日ですか。また，その人数を答えなさい。', a: `各曜日の来店者数は，${days.map((w, i) => `${w} ${v[i]} 人`).join('，')} だから，${days[mi]}曜日で ${v[mi]} 人`, sp: 16, pts: 5 },
        { q: '5 日間の来店者数の平均は何人ですか。', a: `$(${v.join('+')})\\div 5=${decStr(F(sum, 5)) || tx(F(sum, 5))}$（人）`, sp: 12, pts: 5 },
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
        { q: `${n0} を素因数分解しなさい。`, a: `$${n0}=${fac}$`, sp: 12, pts: 4 },
        { q: `${n0} の約数は全部で何個ありますか。`, a: `約数は ${used.map(([p]) => `$${p}$`).join('，')} をそれぞれ ${used.map(([p, x]) => `0〜${x} 個`).join('，')} かけ合わせた数だから，$${used.map(([, x]) => `(${x}+1)`).join('\\times ')}=${nd}$（個）`, sp: 16, pts: 5 },
        { q: `${n0} をできるだけ小さい自然数でわって，その商がある自然数の 2 乗になるようにします。どんな数でわればよいですか。また，その商は何の 2 乗になりますか。`, a: `$${n0}=${fac}$ で，指数が奇数の素因数 ${used.filter(([, x]) => x % 2).map(([p]) => p).join('，')} を 1 つずつのぞけばよいから，${dv} でわる。商は $${n0 / dv}=${k}^{2}$ で，${k} の 2 乗`, sp: 20, pts: 6 },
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
      a: `$${E.order.join('<')}$（たとえば $a=${tx(E.ex)}$ とすると，${E.order.map((z) => `$${z}=${tx(ev[z])}$`).join('，')}）`, spec: { cond: E.cond } };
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
          { q: `${m} 番目の数を求めなさい。`, a: `絶対値は $1$ から ${c} ずつ大きくなるので，${m} 番目の絶対値は $1+${c}\\times ${m - 1}=${c * m - (c - 1)}$。${m % 2 ? '奇数番目は正の数' : '偶数番目は負の数'}だから $${val0(m)}$`, sp: 12, pts: 4 },
          { q: `1 番目から ${n2} 番目までの数の和を求めなさい。`, a: `$(${val0(1)}${exSg(val0(2))})+(${val0(3)}${exSg(val0(4))})+\\cdots$ と 2 つずつ組にすると，どの組の和も $${-c}$ で，組は ${n2 / 2} 組あるから，$${-c}\\times ${n2 / 2}=${sum(n2)}$`, sp: 16, pts: 5 },
          { q: `1 番目から順に数をたしていくとき，和がはじめて $${X}$ 以上になるのは，何番目までたしたときですか。`, a: `偶数番目までの和は，2 つずつ組にできるので負の数になる。奇数番目までの和は，1 番目までが $1$，3 番目までが $${c + 1}$，5 番目までが $${2 * c + 1}$，…と，${c} ずつ大きくなる。$${X}$ 以上になるのは，$1+${c}\\times ${j}=${c * j + 1}$ のときがはじめてで，それは $1+2\\times ${j}=${nF}$（番目）までたしたとき。答え ${nF} 番目`, sp: 22, pts: 6 },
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
        { q: `${m} 番目の数を求めなさい。`, a: r1 ? `$${m}\\div ${L}=${q1}$ あまり ${r1} だから，くり返しの ${r1} 番目の数で $${at(m)}$` : `$${m}\\div ${L}=${q1}$ でわりきれるから，くり返しの最後（${L} 番目）の数で $${at(m)}$`, sp: 10, pts: 4 },
        { q: `1 番目から ${n2} 番目までの数の和を求めなさい。`, a: `${L} 個の和は $${p.map(exPar).join('+')}=${s}$。$${n2}\\div ${L}=${q2}$ あまり ${r2} だから，$${s}\\times ${q2}${r2 ? '+' + '(' + p.slice(0, r2).map(exPar).join('+') + ')' : ''}=${part(n2)}$`, sp: 16, pts: 5 },
        { q: `1 番目から順に数をたしていくとき，和がはじめて $${-X}$ 以下になるのは，何番目までたしたときですか。`, a: (() => {
            const qf = Math.floor((first - 1) / L), n0 = L * Math.max(0, qf - 1), list = [];
            for (let n = n0 + 1; n <= first; n++) list.push(part(n));
            return `${L} 個ごとに和は $${s}$ ずつ変わる。${n0 > 0 ? `${n0} 番目までの和は $${exPar(s)}\\times ${n0 / L}=${part(n0)}$。そのあと` : '1 番目から'} 1 個ずつたしていくと，和は ${list.map((v) => `$${v}$`).join('，')} となり，${first} 番目までたしたとき，はじめて $${-X}$ 以下になる（それより前の和は，どれも $${-X}$ より大きい）。答え ${first} 番目`;
          })(), sp: 22, pts: 6 },
      ], spec: { kind: 'cyc', p, m, n2, X, first },
    };
  } });

/* ---- 計算の誤りを見つける ---- */
T({ id: 'sei_ex_error', unit: 'sei', name: '計算の誤りを見つけて正しく直す', level: 4, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 6, kw: '入試 計算 誤り 見つける 累乗 符号 計算の順序 説明',
  gen(r) {
    const type = r.pick(['sq', 'sub', 'div', 'cube']);
    let expr, steps, err, why, v;
    if (type === 'sq') {
      const p = r.int(2, 4), q = r.int(2, 5), c = r.nz(-9, 9); expr = `-${p}^{2}\\times ${q}${exSg(c)}`; v = F(-p * p * q + c);
      steps = [`=${p * p}\\times ${q}${exSg(c)}`, `=${p * p * q}${exSg(c)}`, `=${p * p * q + c}`]; err = 1; why = `$-${p}^{2}$ は $-(${p}\\times ${p})=-${p * p}$ で，$${p * p}$ ではない`;
    } else if (type === 'sub') {
      const a0 = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 6); expr = `${a0}-(-${b})\\times ${c}`; v = F(a0 + b * c);
      steps = [`=${a0}+${b}\\times ${c}`, `=${a0 + b}\\times ${c}`, `=${(a0 + b) * c}`]; err = 2; why = 'たし算よりかけ算を先に計算しなければならない';
    } else if (type === 'div') {
      const B = r.int(2, 4), C = r.int(2, 4), A = B * C * r.int(2, 5); expr = `${A}\\div (-${B})\\times ${C}`; v = F(-A * C, B);
      steps = [`=${A}\\div (-${B * C})`, `=-${A / (B * C)}`]; err = 1; why = 'わり算とかけ算だけの式は，左から順に計算しなければならない';
    } else {
      const p = r.int(2, 3), q = r.int(2, 6), s = r.int(2, 5); expr = `(-${p})^{3}-${q}\\times (-${s})`; v = F(-(p ** 3) + q * s);
      steps = [`=${p ** 3}-${q}\\times (-${s})`, `=${p ** 3}+${q * s}`, `=${p ** 3 + q * s}`]; err = 1; why = `$(-${p})^{3}$ は負の数を 3 回かけるので $-${p ** 3}$ になる`;
    }
    const mk = ['①', '②', '③'];
    return { q: `次の計算には，1 か所誤りがあります。誤りのある式の番号を答え，正しい計算の答えを求めなさい。\n$${expr}$\n${steps.map((z, i) => `${mk[i]}　$${z}$`).join('\n')}`,
      a: `誤りは ${mk[err - 1]}（${why}）。正しい答えは $${tx(v)}$`, spec: { type, err, v: [v.n, v.d] } };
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
        { q: '計算の結果がもっとも大きくなるときの式と，その値を答えなさい。', a: `$${show(mx)}=${tx(mx.v)}$（16 通りの入れ方を，かけ算・わり算を先に計算することに注意して調べる）`, sp: 18, pts: 6 },
        { q: '計算の結果がもっとも小さくなるときの式と，その値を答えなさい。', a: `$${show(mn)}=${tx(mn.v)}$`, sp: 14, pts: 5 },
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
        { q: `絶対値が $${m}.5$ より小さい整数は，全部で何個ありますか。また，それらの整数をすべてたすといくつになりますか。`, a: `$-${m}$ から $${m}$ までの整数だから，$${m}\\times 2+1=${2 * m + 1}$（個）。正の数と負の数が打ち消し合うから，和は 0`, sp: 14, pts: 5 },
        { q: `絶対値が ${p} 以上 ${q} 以下の整数のうち，負の数をすべてたすといくつになりますか。`, a: `$-${p}$ から $-${q}$ までの整数の和だから，$(-${p})+(-${p + 1})+\\cdots+(-${q})=-(${p}+${q})\\times ${q - p + 1}\\div 2=${sN}$`, sp: 16, pts: 5 },
        { q: `2 つの整数 ア，イ があり，ア の絶対値と イ の絶対値の和は ${n} です。このような整数の組（ア，イ）は，全部で何組ありますか。ただし，（1，2）と（2，1）のように，ア と イ を入れかえたものは，別の組として数えます。`, a: `ア が 0 のとき，イ は $${n}$ か $-${n}$ で 2 組。ア の絶対値が ${n} のとき（ア は $${n}$ か $-${n}$），イ は 0 で 2 組。ア の絶対値が 1 から ${n - 1} までのときは，ア も イ も正と負の 2 通りずつあるので 4 組ずつ。$2+2+4\\times ${n - 1}=${4 * n}$（組）`, sp: 22, pts: 6 },
      ], spec: { m, p, q, n },
    };
  } });

/* ---- 時差（正負の数の利用） ---- */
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
        { q: `東京が ${fmt(T1)} のとき，A 市は何月何日の何時ですか。`, a: `$${h1}+${exPar(D[0])}=${h1 + D[0]}$ だから，${fmt(tA)}${h1 + D[0] < 0 ? '（前の日になる）' : h1 + D[0] >= 24 ? '（次の日になる）' : ''}`, sp: 12, pts: 5 },
        { q: 'B 市と C 市の時差は何時間ですか。', a: `$${Math.max(D[1], D[2])}-${exPar(Math.min(D[1], D[2]))}=${Math.abs(D[1] - D[2])}$（時間）`, sp: 10, pts: 4 },
        { q: `D 市を，D 市の時刻で ${fmt(dep)} に出発した飛行機が，${fl} 時間かかって C 市に着きました。着いたのは，C 市の時刻で何月何日の何時ですか。`, a: `出発したときの東京の時刻は ${fmt(dep - D[3])}。${fl} 時間後の東京の時刻は ${fmt(dep - D[3] + fl)} で，C 市はそれより $${exSg(D[2])}$ 時間だから，${fmt(arr)}`, sp: 20, pts: 6 },
      ], spec: { D, T1, dep, fl },
    };
  } });

