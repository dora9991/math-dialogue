/* ================================================================
   中1　方程式 — 追加の問題（基本・標準・入試）
   すべてオリジナル（教科書・入試によく出る「型」を参考にした自作）。
   どの問題も，答えを先に決めてから問題を組み立て，代入・全数調べなど別の計算で検算する。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('hou_ex_late', [3, 2, 2]);        /* 道のり（遅刻と早着の立式）→ 家を出た時刻 → ちょうどの速さ */
  setLvs('hou_ex_trains', [3, 3]);         /* すれちがい（長さの和）→ 追いこし（速さの差） */
  setLvs('hou_ex_salt_swap', [3, 4]);      /* 混ぜる量 → もどしたあとの A の濃度（食塩の出入りを追う） */
  setLvs('hou_ex_students', [3, 3]);       /* 増減だけで立式 → 今年の人数 */
  setLvs('hou_ex_river', [3, 2, 2]);       /* 静水での速さ → 道のり → 流れだけで下る時間 */
  setLvs('hou_ex_avg', [2, 2]);            /* 合計点で立式 → 解く */
  setLvs('hou_ex_swap', [3, 2]);           /* 個数を逆にした代金の差 → 予定の代金 */

  const Q = '次の問いに答えなさい。';
  const SOLVE = '次の方程式を解きなさい。';
  const ln = (a, b) => polyTx([[a, 'x']], b);           /* ax+b の TeX */
  const ax = (x) => M$('x=' + tx(F(x)));
  const dec = (n, d) => decStr(F(n, d));                /* n/d を小数の文字列に */
  const LB = ['ア', 'イ', 'ウ', 'エ'];

  /* ================================================================
     基本（level 1）
     ================================================================ */

  /* ---- 等式の性質を使った変形の穴うめ ---- */
  T({ id: 'hou_x_property', unit: 'hou', level: 1, sub: 'toki', name: '等式の性質を使った解き方の穴うめ',
    kw: '等式の性質 両辺に加える 両辺からひく 両辺にかける 両辺をわる 穴うめ', instr: Q, grid: 1, sp: 8, pts: 4, aw: 50,
    gen(r) {
      const x0 = r.nz(-9, 9), b = r.nz(-9, 9);
      if (r.chance(0.6)) {
        /* ax+b=c → ax=c-b → x=x0 */
        const a = r.sign() * tryUntil(() => r.int(2, 9), (v) => v !== Math.abs(b)), c = a * x0 + b, m = c - b;
        chkEq(F(m, a), x0, 'property 1');
        const s1 = b > 0 ? `両辺から（ア）をひくと` : `両辺に（ア）を加えると`;
        return { q: `方程式 $${ln(a, b)}=${c}$ を，等式の性質を使って次のように解きました。（ア），（イ）にあてはまる数を答えなさい。\n　$${ln(a, b)}=${c}$\n　${s1}　$${ln(a, 0)}=${m}$\n　両辺を（イ）でわると　$x=${x0}$`,
          a: `ア ${M$(String(Math.abs(b)))}，イ ${M$(String(a))}` };
      }
      /* x/a+b=c → x/a=c-b → x=a(c-b) */
      const a = tryUntil(() => r.int(2, 6), (v) => v !== Math.abs(b)), y = r.nz(-5, 5), c = y + b, X = a * y;
      chkEq(F(X, a).add(b), c, 'property 2');
      const s1 = b > 0 ? `両辺から（ア）をひくと` : `両辺に（ア）を加えると`;
      return { q: `方程式 $\\frac{x}{${a}}${b > 0 ? '+' : '-'}${Math.abs(b)}=${c}$ を，等式の性質を使って次のように解きました。（ア），（イ）にあてはまる数を答えなさい。\n　$\\frac{x}{${a}}${b > 0 ? '+' : '-'}${Math.abs(b)}=${c}$\n　${s1}　$\\frac{x}{${a}}=${y}$\n　両辺に（イ）をかけると　$x=${X}$`,
        a: `ア ${M$(String(Math.abs(b)))}，イ ${M$(String(a))}` };
    } });

  /* ---- x=k が解であるものを選ぶ（代入して確かめる） ---- */
  /* 方程式を {tx, L(x), R(x)} で作る。解 t をもつように組み立てる */
  const mkEq = (r, kind, t) => {
    if (kind === 0) { const a = r.sign() * r.int(2, 6), b = r.nz(-9, 9), c = a * t + b; return { tx: `${ln(a, b)}=${c}`, L: (x) => F(a).mul(x).add(b), R: () => F(c) }; }
    if (kind === 1) {
      const a = r.nz(-5, 5), c = tryUntil(() => r.nz(-5, 5), (v) => v !== a), b = r.nz(-9, 9), d = (a - c) * t + b;
      return { tx: `${ln(a, b)}=${ln(c, d)}`, L: (x) => F(a).mul(x).add(b), R: (x) => F(c).mul(x).add(d) };
    }
    const a = r.int(2, 5), b = r.nz(-6, 6), c = a * (t + b);
    return { tx: `${a}(${ln(1, b)})=${c}`, L: (x) => F(x).add(b).mul(a), R: () => F(c) };
  };
  T({ id: 'hou_x_check', unit: 'hou', level: 1, sub: 'toki', name: '代入して解であるかを確かめる（あてはまる方程式をすべて選ぶ）',
    kw: '方程式の解 代入 確かめる 左辺 右辺 すべて選ぶ', instr: Q, grid: 1, sp: 12, pts: 4,
    gen(r) {
      const k = r.nz(-4, 4), nOk = r.chance(0.5) ? 1 : 2;
      const z = tryUntil(() => {
        const kinds = r.shuffle([0, 1, 2, r.int(0, 2)]), good = r.sample([0, 1, 2, 3], nOk);
        const eqs = kinds.map((kd, i) => {
          if (good.includes(i)) return mkEq(r, kd, k);
          const t = r.chance(0.4) ? -k : k + r.nz(-3, 3);
          return mkEq(r, kd, t);
        });
        return { eqs, good };
      }, (z) => {
        const ok = z.eqs.map((e) => e.L(k).eq(e.R(k)));
        const texts = new Set(z.eqs.map((e) => e.tx));
        return texts.size === 4 && ok.filter(Boolean).length === nOk && z.eqs.every((e) => e.tx.length <= 22);
      });
      /* 検算：全部の方程式に x=k を代入して，等しいものを数え直す */
      const ok = z.eqs.map((e) => e.L(k).eq(e.R(k)));
      ok.forEach((v, i) => { if (v !== z.good.includes(i)) throw new Error('検算NG check'); });
      const opts = z.eqs.map((e, i) => `${LB[i]}　$${e.tx}$`);
      const detail = z.eqs.map((e, i) => `${LB[i]} 左辺 $${tx(e.L(k))}$，右辺 $${tx(e.R(k))}$`).join('　');
      return { q: `次のア〜エの方程式のうち，$x=${k}$ が解であるものをすべて選び，記号で答えなさい。\n${opts[0]}　　　${opts[1]}\n${opts[2]}　　　${opts[3]}`,
        a: `${LB.filter((_, i) => ok[i]).join('，')}（$x=${k}$ を代入すると，${detail}）` };
    } });

  /* ---- 移項の基本（係数が正の数の 3 項・4 項） ---- */
  T({ id: 'hou_x_iko', unit: 'hou', level: 1, sub: 'toki', name: '方程式（移項の基本・x の項を左辺に集める）',
    kw: '移項 一次方程式 両辺にx 基本', instr: SOLVE, grid: 2, sp: 14, pts: 3, rep: 3,
    gen(r) {
      const kind = r.int(0, 3);
      if (kind === 0) {                     /* ax=cx+d */
        const [a, c] = tryUntil(() => [r.int(2, 9), r.int(1, 8)], ([a, c]) => a !== c);
        const x0 = r.nz(-6, 6), d = (a - c) * x0;
        chkEq(a * x0, c * x0 + d, 'iko 0');
        return { q: M$(`${a}x=${ln(c, d)}`), a: ax(x0) };
      }
      if (kind === 1) {                     /* ax+b=cx */
        const [a, c] = tryUntil(() => [r.int(1, 8), r.int(2, 9)], ([a, c]) => a !== c);
        const x0 = r.nz(-6, 6), b = (c - a) * x0;
        chkEq(a * x0 + b, c * x0, 'iko 1');
        return { q: M$(`${ln(a, b)}=${c}x`), a: ax(x0) };
      }
      if (kind === 2) {                     /* ax=b-cx（右辺の x の項が負） */
        const a = r.int(1, 7), c = r.int(1, 6), x0 = r.int(1, 6), b = (a + c) * x0;
        chkEq(a * x0, b - c * x0, 'iko 2');
        return { q: M$(`${a === 1 ? '' : a}x=${b}-${c === 1 ? '' : c}x`), a: ax(x0) };
      }
      /* ax+b=cx+d（係数・定数はすべて正，a>c） */
      const o = tryUntil(() => { const c = r.int(1, 6), a = c + r.int(1, 4), x0 = r.int(1, 9), b = r.int(1, 9); return { a, c, x0, b, d: (a - c) * x0 + b }; }, (o) => o.d <= 40);
      chkEq(o.a * o.x0 + o.b, o.c * o.x0 + o.d, 'iko 3');
      return { q: M$(`${ln(o.a, o.b)}=${ln(o.c, o.d)}`), a: ax(o.x0) };
    } });

  /* ---- 数量の関係を方程式に表す（立式だけ） ---- */
  T({ id: 'hou_x_tateru', unit: 'hou', level: 1, sub: 'riyo', name: '数量の関係を方程式に表す（立式）',
    kw: '方程式 立式 数量の関係 表す 文章題 つくる', instr: Q, grid: 1, sp: 10, pts: 4, aw: 55,
    gen(r) {
      const kind = r.int(0, 4), note = '（同じ関係を表していれば，式の形がちがっていてもよい）';
      if (kind === 0) {
        const x0 = r.int(3, 15), a = r.int(2, 6), b = r.int(1, 9), c = a * x0 - b;
        chkEq(a * x0 - b, c, 'tateru 0');
        return { q: `ある数 $x$ の ${a} 倍から ${b} をひくと，${c} になります。この数量の関係を，方程式に表しなさい。`, a: `$${a}x-${b}=${c}$${note}` };
      }
      if (kind === 1) {
        const x0 = r.int(6, 15) * 10, a = r.int(2, 6), p = r.int(10, 25) * 10, b = r.int(2, 3), T0 = a * x0 + p * b;
        chkEq(a * x0 + p * b, T0, 'tateru 1');
        return { q: `1 本 $x$ 円のボールペン ${a} 本と，1 冊 ${p} 円のノート ${b} 冊を買ったところ，代金の合計は ${T0} 円でした。この数量の関係を，方程式に表しなさい。`, a: `$${a}x+${p * b}=${T0}$（$${a}x+${p}\\times ${b}=${T0}$ でもよい）${note}` };
      }
      if (kind === 2) {
        const x0 = r.int(5, 30), a = r.int(3, 8), b = r.int(1, a - 1), N0 = a * x0 + b;
        chkEq(a * x0 + b, N0, 'tateru 2');
        return { q: `${N0} 枚の色紙を，$x$ 人の子どもに 1 人 ${a} 枚ずつ配ったところ，${b} 枚余りました。この数量の関係を，方程式に表しなさい。`, a: `$${a}x+${b}=${N0}$${note}` };
      }
      if (kind === 3) {
        const x0 = r.int(8, 25) * 10, a = r.int(2, 5), pay = Math.ceil((a * x0 + 1) / 500) * 500 + (r.chance(0.5) ? 500 : 0), c = pay - a * x0;
        chkEq(pay - a * x0, c, 'tateru 3');
        return { q: `1 個 $x$ 円のパンを ${a} 個買い，${pay} 円を出したところ，おつりは ${c} 円でした。この数量の関係を，方程式に表しなさい。`, a: `$${pay}-${a}x=${c}$${note}` };
      }
      const x0 = r.int(6, 25), a = r.int(2, 5), L = Math.ceil((a * x0 + 5) / 10) * 10 + r.int(0, 3) * 10, c = L - a * x0;
      chkEq(L - a * x0, c, 'tateru 4');
      return { q: `長さ ${L} cm のリボンから，長さ $x$ cm のリボンを ${a} 本切り取ったところ，残りの長さは ${c} cm になりました。この数量の関係を，方程式に表しなさい。`, a: `$${L}-${a}x=${c}$${note}` };
    } });

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 分数のひき算・かっこと小数をふくむ方程式 ---- */
  T({ id: 'hou_x_frac2', unit: 'hou', level: 2, sub: 'iroiro', name: '方程式（分数のひき算・かっこと小数をふくむ）',
    kw: '分数 分母をはらう ひき算 かっこ 符号 小数 一次方程式', instr: SOLVE, grid: 2, sp: 22, pts: 4,
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        /* (m1 x+a)/p-(m2 x+b)/q=c */
        const o = tryUntil(() => {
          const p = r.int(2, 6), q = r.int(2, 6), m1 = r.int(1, 3), m2 = r.int(1, 2), a = r.nz(-5, 5), b = r.nz(-5, 5), x0 = r.nz(-9, 9);
          const c = F(m1 * x0 + a, p).sub(F(m2 * x0 + b, q));
          return { p, q, m1, m2, a, b, x0, c };
        }, (o) => o.p !== o.q && lcm(o.p, o.q) <= 12 && gcd(o.m1, o.p) === 1 && gcd(o.m2, o.q) === 1 && !F(o.m1, o.p).eq(F(o.m2, o.q)) && o.c.isInt && o.c.n !== 0 && Math.abs(o.c.n) <= 6, 2000);
        const { p, q, m1, m2, a, b, x0, c } = o;
        /* 検算：分母をはらった式 (L/p)·(m1x+a)-(L/q)·(m2x+b)=Lc を x0 で確かめ，x の係数から解き直す */
        const L = lcm(p, q), co = (L / p) * m1 - (L / q) * m2, k = L * c.n - (L / p) * a + (L / q) * b;
        chkEq(F(k, co), x0, 'frac2 0');
        return { q: M$(`\\frac{${ln(m1, a)}}{${p}}-\\frac{${ln(m2, b)}}{${q}}=${c.n}`), a: ax(x0) };
      }
      if (kind === 1) {
        /* x-(mx+a)/p=c */
        const o = tryUntil(() => {
          const p = r.int(2, 6), m = r.int(1, 3), a = r.nz(-6, 6), x0 = r.nz(-9, 9);
          return { p, m, a, x0, c: F(x0).sub(F(m * x0 + a, p)) };
        }, (o) => o.m !== o.p && gcd(o.m, o.p) === 1 && o.c.isInt && o.c.n !== 0 && Math.abs(o.c.n) <= 9, 2000);
        const { p, m, a, x0, c } = o;
        chkEq(F(p * c.n + a, p - m), x0, 'frac2 1');
        return { q: M$(`x-\\frac{${ln(m, a)}}{${p}}=${c.n}`), a: ax(x0) };
      }
      /* 0.k(x+m)=0.j x+n（n は小数第 1 位まで） */
      const o = tryUntil(() => {
        const k = r.int(1, 9), j = r.int(1, 9), m = r.nz(-6, 6), x0 = r.nz(-9, 9);
        return { k, j, m, x0, n10: k * (x0 + m) - j * x0 };      /* 10 倍した値 */
      }, (o) => o.k !== o.j && o.n10 !== 0 && Math.abs(o.n10) <= 40);
      const { k, j, m, x0, n10 } = o;
      chkEq(F(n10 - k * m, k - j), x0, 'frac2 2');
      const nT = n10 % 10 === 0 ? String(n10 / 10) : dec(n10, 10);
      return { q: M$(`${dec(k, 10)}(${ln(1, m)})=${dec(j, 10)}x${n10 > 0 ? '+' : ''}${nT}`), a: ax(x0) };
    } });

  /* ---- 比例式の利用 ---- */
  const MIX = [['酢', 'サラダ油', 'ドレッシング'], ['牛乳', '小麦粉', 'ホットケーキの生地'], ['砂糖', '小麦粉', 'クッキーの生地'], ['コーヒー', '牛乳', 'コーヒー牛乳']];
  T({ id: 'hou_x_hireiword', unit: 'hou', level: 2, sub: 'hirei', name: '比例式の利用（混ぜる割合・長方形・かげ・分ける）',
    kw: '比例式 利用 比 文章題 割合 混ぜる かげ 分ける', instr: Q, grid: 1, sp: 22, pts: 5,
    gen(r) {
      const kind = r.int(0, 3);
      const coprime = () => tryUntil(() => [r.int(1, 7), r.int(2, 9)], ([a, b]) => a !== b && gcd(a, b) === 1);
      if (kind === 0) {
        const [s1, s2, what] = r.pick(MIX), [a, b] = coprime(), k = r.int(2, 12) * 5, Y = b * k, x0 = a * k;
        chkEq(F(x0, Y), F(a, b), 'hireiword 0');
        return { q: `${s1}と${s2}を，重さの比が $${a}:${b}$ になるように混ぜて${what}をつくります。${s2}を ${Y} g 使うとき，${s1}は何 g 必要ですか。`,
          a: `${s1}を $x$ g とすると，$x:${Y}=${a}:${b}$ より $${b}x=${a * Y}$，$x=${x0}$（${x0} g）` };
      }
      if (kind === 1) {
        const [a, b] = coprime(), k = r.int(3, 15), Y = b * k, x0 = a * k;
        chkEq(F(x0, Y), F(a, b), 'hireiword 1');
        return { q: `縦と横の長さの比が $${a}:${b}$ の長方形の旗をつくります。横の長さを ${Y} cm にするとき，縦の長さは何 cm にすればよいですか。`,
          a: `縦を $x$ cm とすると，$x:${Y}=${a}:${b}$ より $${b}x=${a * Y}$，$x=${x0}$（${x0} cm）` };
      }
      if (kind === 2) {
        /* 棒の高さ h cm・かげ s cm，木のかげ S m → 木の高さ x m */
        const o = tryUntil(() => { const h = r.int(5, 15) * 10, s = r.int(4, 20) * 10, x0 = r.int(3, 15); return { h, s, x0, S: F(s * x0, h) }; },
          (o) => o.h !== o.s && o.S.isInt && o.S.n >= 2 && o.S.n <= 30);
        const { h, s, x0, S } = o;
        chkEq(F(x0).mul(s), S.mul(h), 'hireiword 2');
        return { q: `ある時刻に，地面にまっすぐ立てた長さ ${h} cm の棒のかげの長さは ${s} cm でした。同じ時刻に，木のかげの長さは ${S.n} m でした。木の高さは何 m ですか。`,
          a: `木の高さを $x$ m とすると，$x:${S.n}=${h}:${s}$ より $${s}x=${h * S.n}$，$x=${x0}$（${x0} m）` };
      }
      const [a, b] = coprime(), k = tryUntil(() => r.int(3, 12) * (r.chance(0.5) ? 1 : 5), (v) => (a + b) * v <= 120), N0 = (a + b) * k, x0 = a * k;
      chkEq(F(x0, N0 - x0), F(a, b), 'hireiword 3');
      return { q: `${N0} 枚のカードを，兄と弟の枚数の比が $${a}:${b}$ になるように分けます。兄の枚数は何枚になりますか。`,
        a: `兄の枚数を $x$ 枚とすると，弟は $(${N0}-x)$ 枚だから，$x:(${N0}-x)=${a}:${b}$。$${b}x=${a === 1 ? '' : a}(${N0}-x)$ より $x=${x0}$（${x0} 枚）` };
    } });

  /* ---- 速さ：途中から速さを変える ---- */
  T({ id: 'hou_x_walkrun', unit: 'hou', level: 2, sub: 'riyo', name: '方程式の利用（途中から走る・道のりと時間）',
    kw: '文章題 速さ 道のり 時間 途中から 歩く 走る 自転車', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const bike = r.chance(0.4);
      const o = tryUntil(() => {
        const a = r.pick([50, 60, 70, 80]), b = bike ? r.pick([180, 200, 240, 250, 300]) : r.pick([120, 140, 150, 160, 180]);
        const Tt = r.int(10, 30), x0 = r.int(3, Tt - 3);
        return { a, b, Tt, x0, L: a * x0 + b * (Tt - x0) };
      }, (o) => o.L % 100 === 0 && o.L <= 6000);
      const { a, b, Tt, x0, L } = o;
      chkEq(F(b * Tt - L, b - a), x0, 'walkrun');
      const mv = bike ? '自転車で進んだ' : '走った', askWalk = r.chance(0.5);
      const ans = askWalk ? `歩いた道のりは $${a}\\times ${x0}=${a * x0}$（m）` : `${mv}道のりは $${b}\\times ${Tt - x0}=${b * (Tt - x0)}$（m）`;
      return { q: `家から ${L} m はなれた駅まで行くのに，はじめは分速 ${a} m で歩き，途中から${bike ? `自転車に乗って分速 ${b} m で進んだ` : `分速 ${b} m で走った`}ところ，全体で ${Tt} 分かかりました。歩いた時間を $x$ 分として方程式をつくり，${askWalk ? '歩いた' : mv}道のりを求めなさい。`,
        a: `歩いた時間を $x$ 分とすると，${bike ? '自転車で進んだ' : '走った'}時間は $(${Tt}-x)$ 分だから，$${a}x+${b}(${Tt}-x)=${L}$ より $x=${x0}$（$0<x<${Tt}$ で問題に合う）。${ans}`, aw: 70 };
    } });

  /* ================================================================
     入試（level 4）— 小問
     ================================================================ */

  /* ---- 解が自然数になる条件 ---- */
  T({ id: 'hou_x_ex_natural', unit: 'hou', level: 4, sub: 'nyushi', name: '解が自然数になるような文字の値（約数の利用）',
    kw: '方程式の解 自然数 条件 約数 文字の値 すべて 入試', instr: Q, grid: 1, sp: 26, pts: 5,
    gen(r) {
      if (r.chance(0.5)) {
        /* ax-N=bx（a は自然数）の解が自然数 ⇔ a-b が N の正の約数 */
        const o = tryUntil(() => {
          const N0 = r.pick([6, 8, 10, 12, 15, 16, 18, 20, 24]), b = r.int(1, 5);
          const as = [];
          for (let a = 1; a <= N0 + b + 5; a++) { if (a === b) continue; const x = F(N0, a - b); if (x.isInt && x.n >= 1) as.push(a); }
          return { N0, b, as };
        }, (o) => o.as.length >= 4 && o.as.length <= 8);
        const { N0, b, as } = o;
        const divs = []; for (let d = 1; d <= N0; d++) if (N0 % d === 0) divs.push(d);
        chkEq(divs.length, as.length, 'natural 1');
        divs.forEach((d, i) => chkEq(d + b, as[i], 'natural 1b'));
        return { q: `$a$ を自然数とします。$x$ についての方程式 $ax-${N0}=${b === 1 ? '' : b}x$ の解が自然数となるような $a$ の値を，すべて求めなさい。`,
          a: `移項して $(a-${b})x=${N0}$。解が自然数になるのは，$a-${b}$ が ${N0} の正の約数 ${divs.join('，')} のときだから，$a=${as.join(',\\ ')}$`, aw: 70 };
      }
      /* N-ax=bx（a は自然数）の解が自然数 ⇔ a+b が N の約数で，a≧1 より a+b≧b+1（小さい約数は使えない） */
      const o = tryUntil(() => {
        const N0 = r.pick([12, 18, 20, 24, 28, 30, 36, 40]), b = r.int(2, 6);
        const as = [];
        for (let a = 1; a <= N0 + 5; a++) { const x = F(N0, a + b); if (x.isInt && x.n >= 1) as.push(a); }   /* 全数調べ */
        return { N0, b, as };
      }, (o) => o.as.length >= 3 && o.as.length <= 7);
      const { N0, b, as } = o;
      const divs = [], ng = [];
      for (let d = 1; d <= N0; d++) if (N0 % d === 0) (d >= b + 1 ? divs : ng).push(d);
      chkEq(divs.length, as.length, 'natural 2');
      divs.forEach((d, i) => chkEq(d - b, as[i], 'natural 2b'));
      if (!ng.length) throw new Error('検算NG natural 2c');
      return { q: `$a$ を自然数とします。$x$ についての方程式 $${N0}-ax=${b}x$ の解が自然数となるような $a$ の値を，すべて求めなさい。`,
        a: `移項して $(a+${b})x=${N0}$。解が自然数になるのは，$a+${b}$ が ${N0} の正の約数のときである。$a$ は自然数だから $a+${b}\\geqq ${b + 1}$ で，約数 ${ng.join('，')} は使えない。よって $a+${b}=${divs.join(',\\ ')}$ より，$a=${as.join(',\\ ')}$`, aw: 70 };
    } });

  /* ---- カレンダーで囲んだ数の和（解が問題に合うかを確かめる） ---- */
  const WD = ['日', '月', '火', '水', '木', '金', '土'];
  const SHAPE = {
    sq: { text: '縦 2 つ，横 2 つの 4 つの数を正方形で囲みます', who: '左上の数', cells: [[0, 0], [0, 1], [1, 0], [1, 1]], n: 4, ofs: 16, e: '$x+(x+1)+(x+7)+(x+8)=4x+16$' },
    cross: { text: '十字の形に並んだ 5 つの数を囲みます', who: '中央の数', cells: [[-1, 0], [0, -1], [0, 0], [0, 1], [1, 0]], n: 5, ofs: 0, e: '$(x-7)+(x-1)+x+(x+1)+(x+7)=5x$' },
    col3: { text: '縦に並んだ 3 つの数を囲みます', who: 'いちばん上の数', cells: [[0, 0], [1, 0], [2, 0]], n: 3, ofs: 21, e: '$x+(x+7)+(x+14)=3x+21$' },
  };
  T({ id: 'hou_x_ex_calendar', unit: 'hou', level: 4, sub: 'nyushi', name: 'カレンダーで囲んだ数の和（解が問題に合うかを確かめる）',
    kw: 'カレンダー 数の和 囲む 解の吟味 問題に合う 入試 規則', instr: Q, grid: 1, sp: 30, pts: 5, aw: 90,
    gen(r) {
      const key = r.pick(Object.keys(SHAPE)), S = SHAPE[key];
      const o = tryUntil(() => {
        const st = r.int(0, 6), D = r.pick([30, 31]);
        const pos = (d) => { const i = st + d - 1; return [Math.floor(i / 7), i % 7]; };    /* [週, 曜日] */
        const at = (w, c) => { const d = w * 7 + c - st + 1; return c >= 0 && c <= 6 && d >= 1 && d <= D ? d : 0; };
        /* 全数調べ：置ける場所ごとの基準の数と和 */
        const ok = new Map();
        for (let d = 1; d <= D; d++) {
          const [w, c] = pos(d), ds = S.cells.map(([dw, dc]) => at(w + dw, c + dc));
          if (ds.every((v) => v > 0)) ok.set(ds.reduce((s, v) => s + v, 0), d);
        }
        /* 式の上では基準の数が 1〜D の整数になるのに，カレンダーでは囲めない和 */
        const bad = [];
        for (let d = 1; d <= D; d++) { const s = S.n * d + S.ofs; if (!ok.has(s)) bad.push([s, d]); }
        const okL = [...ok.entries()];
        /* 「端の列にある」「月の外に出る」のどちらかがはっきりわかるもの（1 日・末日のすぐ近くは避ける） */
        const cand = bad.filter(([, d]) => d >= 3 && d <= D - 2);
        const good = r.pick(okL), b = cand.length ? r.pick(cand) : null;
        return { st, D, pos, at, ok, good, b };
      }, (o) => o.b && o.good && Math.abs(o.good[0] - o.b[0]) >= 8);
      const { st, D, pos, at, ok, good, b } = o;
      /* 表（カレンダー） */
      const weeks = Math.ceil((st + D) / 7), rows = [WD.slice()];
      for (let w = 0; w < weeks; w++) rows.push(WD.map((_, c) => { const d = at(w, c); return d ? String(d) : ''; }));
      /* 例として囲める場所を 1 つ示す（答えの場所とはちがうもの） */
      const ex = tryUntil(() => r.pick([...ok.values()]), (d) => d !== good[1]);
      const exDs = S.cells.map(([dw, dc]) => ex + dw * 7 + dc);
      /* 検算：式から求めた基準の数 */
      chkEq(F(good[0] - S.ofs, S.n), good[1], 'calendar good');
      chkEq(F(b[0] - S.ofs, S.n), b[1], 'calendar bad');
      if (ok.has(b[0])) throw new Error('検算NG calendar');
      const bd = b[1], [bw, bc] = pos(bd);
      const bds = S.cells.map(([dw, dc]) => bd + dw * 7 + dc);
      let why;
      if (S.cells.some(([, dc]) => dc > 0) && bc === 6) why = `${bd} は${WD[6]}曜日の列にあり，右どなりの数がないから`;
      else if (S.cells.some(([, dc]) => dc < 0) && bc === 0) why = `${bd} は${WD[0]}曜日の列にあり，左どなりの数がないから`;
      else if (bds.some((v) => v > D)) why = `囲む数に ${bds.filter((v) => v > D)[0]} がふくまれることになり，この月は ${D} 日までしかないから`;
      else if (bds.some((v) => v < 1)) why = `${bd} の上の数がないから`;
      else throw new Error('理由が決まらない');
      void bw;
      const sums = r.shuffle([good[0], b[0]]);
      return {
        q: `右のカレンダーで，${S.text}（例：${exDs.join('，')}）。囲んだ数の和が ${sums[0]} になる場合と ${sums[1]} になる場合のそれぞれについて，${S.who}を求めなさい。ただし，そのような囲み方がない場合は「ない」と答え，その理由を書きなさい。`,
        a: `${S.who}を $x$ とすると，和は ${S.e}。和が ${good[0]} のとき $x=${good[1]}$ で，囲むことができる。答え ${good[1]}。和が ${b[0]} のとき $x=${bd}$ となる。しかし，${why}，そのような囲み方はない。答え ない`,
        fig: { t: 'table', p: { rows, head: true, fcol: false }, al: 'right', sc: 0.85 },
      };
    } });

  /* ---- じゃんけんで階段を上り下り（2 人の位置の差） ---- */
  T({ id: 'hou_x_ex_janken', unit: 'hou', level: 4, sub: 'nyushi', name: 'じゃんけんで階段を上り下りする（2 人の位置の差）',
    kw: 'じゃんけん 階段 勝ち 負け 段 差 文章題 入試', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const p = r.int(2, 5), q = r.int(1, 3), n = r.int(12, 30), m = r.chance(0.6) ? r.int(2, 6) : 0, x0 = r.int(1, n - m - 1);
        const w = n - m, d = (p + q) * (2 * x0 - w);
        return { p, q, n, m, x0, w, d };
      }, (o) => o.p !== o.q && o.d > 0 && o.d <= 60);
      const { p, q, n, m, x0, w, d } = o;
      /* 検算：1 回ずつ動かしてみる（A が先に x0 回勝ち，残りは負け） */
      let A = 0, B = 0;
      for (let i = 0; i < w; i++) { if (i < x0) { A += p; B -= q; } else { A -= q; B += p; } }
      chkEq(A - B, d, 'janken');
      const Afin = A;
      const t = (c, v) => (c === 1 ? v : `${c}${v}`);
      const aiko = m ? `そのうち ${m} 回はあいこで，あいこのときは 2 人とも動きません。` : 'あいこは 1 回もありませんでした。';
      const mv = Afin > 0 ? `${Afin} 段上` : Afin < 0 ? `${-Afin} 段下` : 'はじめと同じ段';
      return { q: `A さんと B さんが，階段の同じ段に立ってじゃんけんを ${n} 回しました。勝った人は ${p} 段上がり，負けた人は ${q} 段下がります。${aiko}${n} 回が終わったとき，A さんは B さんより ${d} 段上にいました。A さんが勝った回数を求めなさい。また，A さんは，はじめの段から見て何段上または何段下にいますか。`,
        a: `勝負がついたのは ${w} 回。A さんが $x$ 回勝ったとすると，B さんは $(${w}-x)$ 回勝った。A さんは $${p}x-${t(q, `(${w}-x)`)}$ 段，B さんは $${p}(${w}-x)-${t(q, 'x')}$ 段上がったから，$\\{${p}x-${t(q, `(${w}-x)`)}\\}-\\{${p}(${w}-x)-${t(q, 'x')}\\}=${d}$。これを解いて $x=${x0}$。A さんの位置は $${p}\\times ${x0}-${q}\\times ${w - x0}=${Afin}$ より，答え 勝った回数 ${x0} 回，${mv}`, aw: 75 };
    } });

  /* ================================================================
     入試（level 4）— 大問（最後の小問が入試レベル）
     ================================================================ */

  /* ---- 追いこしたあと，折り返して出会う ---- */
  T({ id: 'hou_x_ex_b_meet', unit: 'hou', level: 4, kind: 'block', sub: 'nyushi', name: '追いついたあと，折り返してまた出会う（速さ）',
    kw: '速さ 追いつく 折り返す 出会う 道のりの和 文章題 入試',
    gen(r) {
      const o = tryUntil(() => {
        /* 歩く A は分速 60〜80 m，走る B は分速 120〜200 m */
        const a = r.pick([60, 70, 80]), b = r.pick([140, 150, 160, 180, 200]), t = r.int(3, 12);
        const x0 = F(a * t, b - a);
        if (!x0.isInt) return null;
        const Ls = [];
        for (let L = 1000; L <= 4000; L += 100) {
          const y = F(2 * L - a * t, a + b);
          if (y.isInt && b * x0.n < L - 200 && y.n * b > L && a * (y.n + t) < L - 100) Ls.push([L, y.n]);
        }
        return Ls.length ? { a, b, t, x: x0.n, LY: r.pick(Ls) } : null;
      }, (o) => o && o.x >= 2);
      const { a, b, t, x } = o, [L, y] = o.LY;
      /* 検算：時刻ごとの位置（P からの道のり）を直接計算する */
      const posA = (s) => a * (s + t);                                   /* s は B が出発してからの時間 */
      const posB = (s) => (b * s <= L ? b * s : 2 * L - b * s);
      if (a < 60 || a > 80 || b < 120 || b > 200) throw new Error('検算NG meet speed');
      chkEq(posA(x), posB(x), 'meet 1');
      chkEq(posA(y), posB(y), 'meet 2');
      if (!(b * y > L) || posA(y) >= L) throw new Error('検算NG meet');
      const back = L - posA(y);
      return {
        instr: `P 地点と，そこから ${L} m はなれた Q 地点があります。A さんは P 地点を出発して，分速 ${a} m で Q 地点に向かって歩きました。B さんは，A さんが出発してから ${t} 分後に P 地点を出発して，分速 ${b} m で同じ道を Q 地点に向かって走り，Q 地点に着くとすぐに同じ速さで P 地点に向かって引き返しました。次の問いに答えなさい。`,
        items: [
          { q: 'B さんが A さんに追いつくのは，B さんが出発してから何分後ですか。', sp: 24, pts: 5, lv: 3,
            a: `B さんが出発して $x$ 分後に追いつくとすると，$${b}x=${a}(x+${t})$ より $x=${x}$。B さんが Q 地点に着くのは出発して $${L}\\div ${b}=${tx(F(L, b))}$（分後）で，$${x}<${tx(F(L, b))}$ だから，Q 地点に着く前に追いついていて問題に合う。答え ${x} 分後` },
          { q: 'B さんが A さんに追いついた地点は，P 地点から何 m の所ですか。', sp: 10, pts: 3, lv: 2,
            a: `$${b}\\times ${x}=${b * x}$（m）` },
          { q: '引き返した B さんが A さんと出会うのは，B さんが出発してから何分後ですか。また，それは Q 地点から何 m の所ですか。', sp: 30, pts: 6, lv: 4, aw: 70,
            a: `B さんが出発して $y$ 分後に出会うとする。出会うまでに A さんと B さんが進んだ道のりの和は，PQ の道のりの 2 倍になるから，$${a}(y+${t})+${b}y=2\\times ${L}$ より $y=${y}$。B さんが Q 地点に着くのは出発して $${L}\\div ${b}=${tx(F(L, b))}$（分後）で，$${y}>${tx(F(L, b))}$，A さんは P 地点から $${a}\\times ${y + t}=${posA(y)}$（m）でまだ Q 地点に着いていないから問題に合う。答え ${y} 分後，Q 地点から ${back} m の所` },
        ],
      };
    } });

  /* ---- 父と 2 人の子の年齢（解が負になる＝何年前） ---- */
  T({ id: 'hou_x_ex_b_age', unit: 'hou', level: 4, kind: 'block', sub: 'nyushi', name: '父と 2 人の子の年齢（解が負のときは何年前）',
    kw: '年齢 何年後 何年前 解の吟味 負の解 文章題 入試',
    gen(r) {
      const o = tryUntil(() => {
        const c1 = r.int(7, 15), c2 = r.int(3, c1 - 2), F0 = r.int(c1 + 24, 50), k = r.pick([2, 3]);
        const x0 = F0 - c1 - c2, y = F(F0 - k * (c1 + c2), 2 * k - 1);
        return { c1, c2, F0, k, x0, y };
      }, (o) => o.x0 >= 5 && o.x0 <= 30 && o.F0 + o.x0 <= 65 && o.y.isInt && o.y.n < 0 && o.c2 + o.y.n >= 1, 5000);
      const { c1, c2, F0, k, x0, y } = o, m = -y.n;
      chkEq(F0 + x0, c1 + c2 + 2 * x0, 'age 1');
      chkEq(F0 - m, k * (c1 - m + c2 - m), 'age 2');
      /* 現在・x0 年後・m 年前のどの時点でも，父は 65 歳以下で兄より 24 歳以上年上，弟は 1 歳以上 */
      if (F0 + x0 > 65 || F0 - c1 < 24 || c2 - m < 1) throw new Error('検算NG age range');
      return {
        instr: `現在，父は ${F0} 歳，兄は ${c1} 歳，弟は ${c2} 歳です。次の問いに答えなさい。`,
        items: [
          { q: '今から $x$ 年後の，兄と弟の年齢の和を，$x$ を使った式で表しなさい。', sp: 8, pts: 3, lv: 1,
            a: `$(${c1}+x)+(${c2}+x)=${ln(2, c1 + c2)}$（歳）` },
          { q: '父の年齢が，兄と弟の年齢の和と等しくなるのは，今から何年後ですか。', sp: 20, pts: 4, lv: 2,
            a: `$x$ 年後とすると，$${F0}+x=${ln(2, c1 + c2)}$ より $x=${x0}$。${x0} 年後，父は ${F0 + x0} 歳，兄と弟の年齢の和は $${c1 + x0}+${c2 + x0}=${c1 + c2 + 2 * x0}$（歳）で，問題に合う。答え ${x0} 年後` },
          { q: `父の年齢が，兄と弟の年齢の和の ${k} 倍になる（または，なった）のは，いつですか。「○年後」または「○年前」の形で答えなさい。`, sp: 28, pts: 6, lv: 4,
            a: `$x$ 年後とすると，$${F0}+x=${k}(${ln(2, c1 + c2)})$ より $${2 * k - 1}x=${F0 - k * (c1 + c2)}$，$x=${y.n}$。「$${y.n}$ 年後」は ${m} 年前のことで，そのとき兄は ${c1 - m} 歳，弟は ${c2 - m} 歳，父は ${F0 - m} 歳で，$${F0 - m}=${k}\\times ${c1 + c2 - 2 * m}$ だから問題に合う。答え ${m} 年前` },
        ],
      };
    } });
})();
