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
          a: `ア ${M$(String(Math.abs(b)))}，イ ${M$(String(a))}`,
          e: `【考え方】等式の性質（両辺に同じ数を加える・ひく，両辺を同じ数でわる）を使って，$x=$ の形にする。\n左辺の数の項 ${b} を消すために，両辺${b > 0 ? 'から' : 'に'} ${Math.abs(b)} を${b > 0 ? 'ひく' : '加える'}。ア は ${Math.abs(b)}\n$${ln(a, 0)}=${m}$ の両辺を $x$ の係数 ${a} でわると $x=${x0}$。イ は ${a}\nよって ア ${Math.abs(b)}，イ ${a}` };
      }
      /* x/a+b=c → x/a=c-b → x=a(c-b) */
      const a = tryUntil(() => r.int(2, 6), (v) => v !== Math.abs(b)), y = r.nz(-5, 5), c = y + b, X = a * y;
      chkEq(F(X, a).add(b), c, 'property 2');
      const s1 = b > 0 ? `両辺から（ア）をひくと` : `両辺に（ア）を加えると`;
      return { q: `方程式 $\\frac{x}{${a}}${b > 0 ? '+' : '-'}${Math.abs(b)}=${c}$ を，等式の性質を使って次のように解きました。（ア），（イ）にあてはまる数を答えなさい。\n　$\\frac{x}{${a}}${b > 0 ? '+' : '-'}${Math.abs(b)}=${c}$\n　${s1}　$\\frac{x}{${a}}=${y}$\n　両辺に（イ）をかけると　$x=${X}$`,
        a: `ア ${M$(String(Math.abs(b)))}，イ ${M$(String(a))}`,
        e: `【考え方】等式の性質（両辺に同じ数を加える・ひく，両辺に同じ数をかける）を使って，$x=$ の形にする。\n左辺の数の項 ${b} を消すために，両辺${b > 0 ? 'から' : 'に'} ${Math.abs(b)} を${b > 0 ? 'ひく' : '加える'}。ア は ${Math.abs(b)}\n$\\frac{x}{${a}}=${y}$ の両辺に分母の ${a} をかけると $x=${X}$。イ は ${a}\nよって ア ${Math.abs(b)}，イ ${a}` };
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
        a: `${LB.filter((_, i) => ok[i]).join('，')}`,
        e: `【考え方】それぞれの方程式の $x$ に ${k} を代入して，左辺と右辺が等しくなるものを選ぶ。\n` + [0, 2].map((i) => [i, i + 1].map((j) => `${LB[j]} 左辺 $${tx(z.eqs[j].L(k))}$，右辺 $${tx(z.eqs[j].R(k))}$ より${ok[j] ? '等しい' : '等しくない'}`).join('　')).join('\n') + `\nよって ${LB.filter((_, i) => ok[i]).join('，')}` };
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
        return { q: M$(`${a}x=${ln(c, d)}`), a: ax(x0),
          e: `【考え方】右辺の $x$ の項を左辺に移項して，$x$ の項を集める。\n移項すると $${ln(a, 0)}${hhAx(c)}=${d}$\n${hhDiv(a - c, d, x0)}` };
      }
      if (kind === 1) {                     /* ax+b=cx */
        const [a, c] = tryUntil(() => [r.int(1, 8), r.int(2, 9)], ([a, c]) => a !== c);
        const x0 = r.nz(-6, 6), b = (c - a) * x0;
        chkEq(a * x0 + b, c * x0, 'iko 1');
        return { q: M$(`${ln(a, b)}=${c}x`), a: ax(x0),
          e: `【考え方】右辺の $x$ の項を左辺に，数の項を右辺に移項して集める。\n移項すると $${ln(a, 0)}${hhAx(c)}=${-b}$\n${hhDiv(a - c, -b, x0)}` };
      }
      if (kind === 2) {                     /* ax=b-cx（右辺の x の項が負） */
        const a = r.int(1, 7), c = r.int(1, 6), x0 = r.int(1, 6), b = (a + c) * x0;
        chkEq(a * x0, b - c * x0, 'iko 2');
        return { q: M$(`${a === 1 ? '' : a}x=${b}-${c === 1 ? '' : c}x`), a: ax(x0),
          e: `【考え方】右辺の $-${c === 1 ? '' : c}x$ を左辺に移項して，$x$ の項を集める。\n移項すると $${ln(a, 0)}+${c === 1 ? '' : c}x=${b}$\n$${ln(a + c, 0)}=${b}$` + (a + c === 1 ? '' : `\n両辺を ${a + c} でわって $x=${x0}$`) };
      }
      /* ax+b=cx+d（係数・定数はすべて正，a>c） */
      const o = tryUntil(() => { const c = r.int(1, 6), a = c + r.int(1, 4), x0 = r.int(1, 9), b = r.int(1, 9); return { a, c, x0, b, d: (a - c) * x0 + b }; }, (o) => o.d <= 40);
      chkEq(o.a * o.x0 + o.b, o.c * o.x0 + o.d, 'iko 3');
      return { q: M$(`${ln(o.a, o.b)}=${ln(o.c, o.d)}`), a: ax(o.x0),
        e: `【考え方】$x$ の項を左辺に，数の項を右辺に移項して集める。\n移項すると $${ln(o.a, 0)}${hhAx(o.c)}=${o.d}${sg(-o.b)}$\n${hhDiv(o.a - o.c, o.d - o.b, o.x0)}` };
    } });

  /* ---- 数量の関係を方程式に表す（立式だけ） ---- */
  T({ id: 'hou_x_tateru', unit: 'hou', level: 1, sub: 'riyo', name: '数量の関係を方程式に表す（立式）',
    kw: '方程式 立式 数量の関係 表す 文章題 つくる', instr: Q, grid: 1, sp: 10, pts: 4, aw: 55,
    gen(r) {
      const kind = r.int(0, 4), note = '（同じ関係を表していれば，式の形がちがっていてもよい）';
      if (kind === 0) {
        const x0 = r.int(3, 15), a = r.int(2, 6), b = r.int(1, 9), c = a * x0 - b;
        chkEq(a * x0 - b, c, 'tateru 0');
        return { q: `ある数 $x$ の ${a} 倍から ${b} をひくと，${c} になります。この数量の関係を，方程式に表しなさい。`, a: `$${a}x-${b}=${c}$${note}`,
          e: `【考え方】文章を，等しい関係にある 2 つの数量に分けて，$x$ を使って式に表す。\n$x$ の ${a} 倍は $${a}x$\nこれから ${b} をひくと，$${a}x-${b}$\nこれが ${c} に等しいから $${a}x-${b}=${c}$` };
      }
      if (kind === 1) {
        const x0 = r.int(6, 15) * 10, a = r.int(2, 6), p = r.int(10, 25) * 10, b = r.int(2, 3), T0 = a * x0 + p * b;
        chkEq(a * x0 + p * b, T0, 'tateru 1');
        return { q: `1 本 $x$ 円のボールペン ${a} 本と，1 冊 ${p} 円のノート ${b} 冊を買ったところ，代金の合計は ${T0} 円でした。この数量の関係を，方程式に表しなさい。`, a: `$${a}x+${p * b}=${T0}$（$${a}x+${p}\\times ${b}=${T0}$ でもよい）${note}`,
          e: `【考え方】代金の合計＝ボールペンの代金＋ノートの代金 の関係を式にする。\nボールペン ${a} 本の代金は $${a}x$ 円\nノート ${b} 冊の代金は $${p}\\times ${b}=${p * b}$（円）\n合計が ${T0} 円だから $${a}x+${p * b}=${T0}$` };
      }
      if (kind === 2) {
        const x0 = r.int(5, 30), a = r.int(3, 8), b = r.int(1, a - 1), N0 = a * x0 + b;
        chkEq(a * x0 + b, N0, 'tateru 2');
        return { q: `${N0} 枚の色紙を，$x$ 人の子どもに 1 人 ${a} 枚ずつ配ったところ，${b} 枚余りました。この数量の関係を，方程式に表しなさい。`, a: `$${a}x+${b}=${N0}$${note}`,
          e: `【考え方】配った色紙の枚数＋余った枚数＝全部の枚数 の関係を式にする。\n1 人 ${a} 枚ずつ $x$ 人に配った枚数は $${a}x$ 枚\n余りが ${b} 枚で，全部が ${N0} 枚だから $${a}x+${b}=${N0}$` };
      }
      if (kind === 3) {
        const x0 = r.int(8, 25) * 10, a = r.int(2, 5), pay = Math.ceil((a * x0 + 1) / 500) * 500 + (r.chance(0.5) ? 500 : 0), c = pay - a * x0;
        chkEq(pay - a * x0, c, 'tateru 3');
        return { q: `1 個 $x$ 円のパンを ${a} 個買い，${pay} 円を出したところ，おつりは ${c} 円でした。この数量の関係を，方程式に表しなさい。`, a: `$${pay}-${a}x=${c}$${note}`,
          e: `【考え方】出した金額－代金＝おつり の関係を式にする。\nパン ${a} 個の代金は $${a}x$ 円\n${pay} 円を出して，おつりが ${c} 円だから $${pay}-${a}x=${c}$` };
      }
      const x0 = r.int(6, 25), a = r.int(2, 5), L = Math.ceil((a * x0 + 5) / 10) * 10 + r.int(0, 3) * 10, c = L - a * x0;
      chkEq(L - a * x0, c, 'tateru 4');
      return { q: `長さ ${L} cm のリボンから，長さ $x$ cm のリボンを ${a} 本切り取ったところ，残りの長さは ${c} cm になりました。この数量の関係を，方程式に表しなさい。`, a: `$${L}-${a}x=${c}$${note}`,
        e: `【考え方】はじめの長さ－切り取った長さ＝残りの長さ の関係を式にする。\n切り取ったリボンの長さの合計は $${a}x$ cm\n${L} cm から切り取って，残りが ${c} cm だから $${L}-${a}x=${c}$` };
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
        const Lp = L / p, Lq = L / q;
        return { q: M$(`\\frac{${ln(m1, a)}}{${p}}-\\frac{${ln(m2, b)}}{${q}}=${c.n}`), a: ax(x0),
          e: `【考え方】両辺に分母 ${p} と ${q} の最小公倍数 ${L} をかけて，分母をはらう。\n両辺に ${L} をかけると $${hhK(Lp, ln(m1, a))}-${Lq === 1 ? '' : Lq}(${ln(m2, b)})=${L * c.n}$\nかっこをはずすと $${ln(m1 * Lp, a * Lp)}-${m2 * Lq === 1 ? '' : m2 * Lq}x${sg(-b * Lq)}=${L * c.n}$\n整理すると $${ln(co, a * Lp - b * Lq)}=${L * c.n}$\n${hhDiv(co, k, x0)}\n【注意】ひく式のかっこをはずすときは，かっこの中の全部の符号を変える。` };
      }
      if (kind === 1) {
        /* x-(mx+a)/p=c */
        const o = tryUntil(() => {
          const p = r.int(2, 6), m = r.int(1, 3), a = r.nz(-6, 6), x0 = r.nz(-9, 9);
          return { p, m, a, x0, c: F(x0).sub(F(m * x0 + a, p)) };
        }, (o) => o.m !== o.p && gcd(o.m, o.p) === 1 && o.c.isInt && o.c.n !== 0 && Math.abs(o.c.n) <= 9, 2000);
        const { p, m, a, x0, c } = o;
        chkEq(F(p * c.n + a, p - m), x0, 'frac2 1');
        return { q: M$(`x-\\frac{${ln(m, a)}}{${p}}=${c.n}`), a: ax(x0),
          e: `【考え方】両辺に分母の ${p} をかけて，分母をはらう。\n両辺に ${p} をかけると $${p}x-(${ln(m, a)})=${p * c.n}$\nかっこをはずすと $${p}x-${m === 1 ? '' : m}x${sg(-a)}=${p * c.n}$\n整理すると $${ln(p - m, -a)}=${p * c.n}$\n${hhDiv(p - m, p * c.n + a, x0)}\n【注意】$x$ にも ${p} をかけること。ひく式のかっこをはずすときは，符号に注意する。` };
      }
      /* 0.k(x+m)=0.j x+n（n は小数第 1 位まで） */
      const o = tryUntil(() => {
        const k = r.int(1, 9), j = r.int(1, 9), m = r.nz(-6, 6), x0 = r.nz(-9, 9);
        return { k, j, m, x0, n10: k * (x0 + m) - j * x0 };      /* 10 倍した値 */
      }, (o) => o.k !== o.j && o.n10 !== 0 && Math.abs(o.n10) <= 40);
      const { k, j, m, x0, n10 } = o;
      chkEq(F(n10 - k * m, k - j), x0, 'frac2 2');
      const nT = n10 % 10 === 0 ? String(n10 / 10) : dec(n10, 10);
      return { q: M$(`${dec(k, 10)}(${ln(1, m)})=${dec(j, 10)}x${n10 > 0 ? '+' : ''}${nT}`), a: ax(x0),
        e: `【考え方】両辺を 10 倍して，係数を整数になおす。\n両辺を 10 倍すると $${k}(${ln(1, m)})=${ln(j, n10)}$\nかっこをはずすと $${ln(k, k * m)}=${ln(j, n10)}$\n移項すると $${ln(k, 0)}${hhAx(j)}=${n10}${sg(-k * m)}$\n${hhDiv(k - j, n10 - k * m, x0)}` };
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
          a: `${x0} g`,
          e: `【考え方】混ぜる重さの比が $${a}:${b}$ だから，${s1}と${s2}の重さの比も $${a}:${b}$ になる。比例式をつくって，外項の積＝内項の積 を使う。\n${s1}を $x$ g とすると $x:${Y}=${a}:${b}$\n$x\\times ${b}=${Y}\\times ${a}$ より $${b}x=${a * Y}$\n両辺を ${b} でわって $x=${x0}$\nよって ${x0} g` };
      }
      if (kind === 1) {
        const [a, b] = coprime(), k = r.int(3, 15), Y = b * k, x0 = a * k;
        chkEq(F(x0, Y), F(a, b), 'hireiword 1');
        return { q: `縦と横の長さの比が $${a}:${b}$ の長方形の旗をつくります。横の長さを ${Y} cm にするとき，縦の長さは何 cm にすればよいですか。`,
          a: `${x0} cm`,
          e: `【考え方】縦と横の長さの比が $${a}:${b}$ だから，比例式をつくって，外項の積＝内項の積 を使う。\n縦を $x$ cm とすると $x:${Y}=${a}:${b}$\n$x\\times ${b}=${Y}\\times ${a}$ より $${b}x=${a * Y}$\n両辺を ${b} でわって $x=${x0}$\nよって ${x0} cm` };
      }
      if (kind === 2) {
        /* 棒の高さ h cm・かげ s cm，木のかげ S m → 木の高さ x m */
        const o = tryUntil(() => { const h = r.int(5, 15) * 10, s = r.int(4, 20) * 10, x0 = r.int(3, 15); return { h, s, x0, S: F(s * x0, h) }; },
          (o) => o.h !== o.s && o.S.isInt && o.S.n >= 2 && o.S.n <= 30);
        const { h, s, x0, S } = o;
        chkEq(F(x0).mul(s), S.mul(h), 'hireiword 2');
        return { q: `ある時刻に，地面にまっすぐ立てた長さ ${h} cm の棒のかげの長さは ${s} cm でした。同じ時刻に，木のかげの長さは ${S.n} m でした。木の高さは何 m ですか。`,
          a: `${x0} m`,
          e: `【考え方】同じ時刻には，ものの高さとかげの長さの比は等しい。棒と木で比例式をつくる。\n木の高さを $x$ m とすると，高さ：かげの長さ が等しいから $x:${S.n}=${h}:${s}$\n$x\\times ${s}=${S.n}\\times ${h}$ より $${s}x=${h * S.n}$\n両辺を ${s} でわって $x=${x0}$\nよって ${x0} m` };
      }
      const [a, b] = coprime(), k = tryUntil(() => r.int(3, 12) * (r.chance(0.5) ? 1 : 5), (v) => (a + b) * v <= 120), N0 = (a + b) * k, x0 = a * k;
      chkEq(F(x0, N0 - x0), F(a, b), 'hireiword 3');
      return { q: `${N0} 枚のカードを，兄と弟の枚数の比が $${a}:${b}$ になるように分けます。兄の枚数は何枚になりますか。`,
        a: `${x0} 枚`,
        e: `【考え方】兄の枚数を $x$ 枚とすると，弟は全体から兄をひいた枚数。比例式をつくって，外項の積＝内項の積 を使う。\n弟は $(${N0}-x)$ 枚だから $x:(${N0}-x)=${a}:${b}$\n$x\\times ${b}=(${N0}-x)\\times ${a}$ より $${b}x=${a === 1 ? '' : a}(${N0}-x)$\n$${b}x=${a * N0}-${a === 1 ? '' : a}x$ より $${a + b}x=${a * N0}$\n両辺を ${a + b} でわって $x=${x0}$\nよって ${x0} 枚` };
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
      const ans = askWalk ? `歩いた道のりは $${a}\\times ${x0}=${a * x0}$（m）` : `${mv}時間は $${Tt}-${x0}=${Tt - x0}$（分）\n${mv}道のりは $${b}\\times ${Tt - x0}=${b * (Tt - x0)}$（m）`;
      return { q: `家から ${L} m はなれた駅まで行くのに，はじめは分速 ${a} m で歩き，途中から${bike ? `自転車に乗って分速 ${b} m で進んだ` : `分速 ${b} m で走った`}ところ，全体で ${Tt} 分かかりました。歩いた時間を $x$ 分として方程式をつくり，${askWalk ? '歩いた' : mv}道のりを求めなさい。`,
        a: askWalk ? `${a * x0} m` : `${b * (Tt - x0)} m`, aw: 70,
        e: `【考え方】道のり＝速さ×時間。歩いた道のりと${bike ? '自転車で進んだ' : '走った'}道のりの和が，全体の道のり ${L} m になる。\n歩いた時間を $x$ 分とすると，${bike ? '自転車で進んだ' : '走った'}時間は $(${Tt}-x)$ 分\n$${a}x+${b}(${Tt}-x)=${L}$\n$${a}x+${b * Tt}-${b}x=${L}$\n${hhDiv(a - b, L - b * Tt, x0)}\n$0<x<${Tt}$ だから問題に合う。\n${ans}\nよって ${askWalk ? a * x0 : b * (Tt - x0)} m` };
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
          a: `$a=${as.join(',\\ ')}$`, aw: 70,
          e: `【考え方】$x$ について解き，解が自然数になるための $a$ の条件を，約数を使って考える。\n移項して $(a-${b})x=${N0}$ より $x=\\frac{${N0}}{a-${b}}$\n$x$ が自然数になるのは，$a-${b}$ が ${N0} の正の約数のときである。\n${N0} の正の約数は ${divs.join('，')} だから $a-${b}=${divs.join(',\\ ')}$\nよって $a=${as.join(',\\ ')}$` };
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
        a: `$a=${as.join(',\\ ')}$`, aw: 70,
        e: `【考え方】$x$ について解き，解が自然数になるための $a$ の条件を，約数を使って考える。\n移項して $(a+${b})x=${N0}$ より $x=\\frac{${N0}}{a+${b}}$\n$x$ が自然数になるのは，$a+${b}$ が ${N0} の正の約数のときである。\n$a$ は自然数だから $a+${b}\\geqq ${b + 1}$ で，約数 ${ng.join('，')} は使えない。\n$a+${b}=${divs.join(',\\ ')}$ より $a=${as.join(',\\ ')}$` };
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
        e: `【考え方】${S.who}を $x$ として囲んだ数の和を式に表し，$x$ を求めてから，その位置でカレンダーに囲めるかを確かめる。\n${S.who}を $x$ とすると，和は ${S.e}\n和が ${good[0]} のとき $${S.ofs ? `${S.n}x+${S.ofs}` : `${S.n}x`}=${good[0]}$ より $x=${good[1]}$。カレンダーで囲める位置があるから問題に合う。\n和が ${b[0]} のとき $${S.ofs ? `${S.n}x+${S.ofs}` : `${S.n}x`}=${b[0]}$ より $x=${bd}$。しかし，${why}，囲めない。\nよって 和が ${sums[0]} のとき ${sums[0] === good[0] ? good[1] : 'ない'}，和が ${sums[1]} のとき ${sums[1] === good[0] ? good[1] : 'ない'}`,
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
        a: `勝った回数 ${x0} 回，${mv}`, aw: 75,
        e: `【考え方】勝負がついた回数を使い，A さんの勝った回数を $x$ として，2 人の位置の差を式にする。\n${m ? `あいこは ${m} 回で動かないから，勝負がついたのは $${n}-${m}=${w}$（回）。` : `あいこがないから，勝負がついたのは ${w} 回。`}A さんが $x$ 回勝つと，B さんは $(${w}-x)$ 回勝つ。\n勝つと ${p} 段上がり，負けると ${q} 段下がるから，A さんは $${p}x-${t(q, `(${w}-x)`)}$ 段，B さんは $${p}(${w}-x)-${t(q, 'x')}$ 段上がる。\nA さんのほうが ${d} 段上だから\n$\\{${p}x-${t(q, `(${w}-x)`)}\\}-\\{${p}(${w}-x)-${t(q, 'x')}\\}=${d}$\nかっこをはずすと $${p === 1 ? '' : p}x-${q * w}+${q === 1 ? '' : q}x-${p * w}+${p === 1 ? '' : p}x+${q === 1 ? '' : q}x=${d}$\n整理すると $${p + q}(2x-${w})=${d}$\n両辺を ${p + q} でわって $2x-${w}=${d / (p + q)}$，$2x=${2 * x0}$ より $x=${x0}$\nA さんは $${p}\\times ${x0}-${q}\\times ${w - x0}=${Afin}$（段）だから，${mv}にいる。\nよって 勝った回数 ${x0} 回，${mv}` };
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
            a: `${x} 分後`,
            e: `【考え方】追いつくとき，A さんと B さんは P 地点から同じ道のりを進んでいる。道のり＝速さ×時間 で式をつくる。\nB さんが出発して $x$ 分後に追いつくとすると，A さんは ${t} 分先に出発しているから，歩いた時間は $(x+${t})$ 分\n$${b}x=${a}(x+${t})$\n$${b}x=${a}x+${a * t}$\n${hhDiv(b - a, a * t, x)}\nB さんが Q 地点に着くのは出発して $${L}\\div ${b}=${tx(F(L, b))}$（分後）で，$${x}<${tx(F(L, b))}$ だから，Q 地点に着く前に追いついていて問題に合う。\nよって ${x} 分後` },
          { q: 'B さんが A さんに追いついた地点は，P 地点から何 m の所ですか。', sp: 10, pts: 3, lv: 2,
            a: `${b * x} m`,
            e: `【考え方】道のり＝速さ×時間。B さんは分速 ${b} m で ${x} 分間走って追いついた。\n$${b}\\times ${x}=${b * x}$（m）\nよって P 地点から ${b * x} m の所` },
          { q: '引き返した B さんが A さんと出会うのは，B さんが出発してから何分後ですか。また，それは Q 地点から何 m の所ですか。', sp: 30, pts: 6, lv: 4, aw: 70,
            a: `${y} 分後，Q 地点から ${back} m の所`,
            e: `【考え方】B さんが折り返して A さんと出会うまでに，2 人が進んだ道のりの和は PQ の道のりの 2 倍になる。\nB さんが出発して $y$ 分後に出会うとする。A さんは $(y+${t})$ 分歩いているから\n$${a}(y+${t})+${b}y=2\\times ${L}$\n$${a}y+${a * t}+${b}y=${2 * L}$\n${hhDiv(a + b, 2 * L - a * t, y).replace('x', 'y').replace('x', 'y')}\n$${y}>${tx(F(L, b))}$（B さんが Q 地点に着く出発後 $${tx(F(L, b))}$ 分より後）で，A さんは P 地点から $${a}\\times ${y + t}=${posA(y)}$（m）の所にいて，まだ Q 地点に着いていないから問題に合う。\nQ 地点から $${L}-${posA(y)}=${back}$（m）\nよって ${y} 分後，Q 地点から ${back} m の所` },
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
            a: `$(${c1}+x)+(${c2}+x)=${ln(2, c1 + c2)}$（歳）`,
            e: `【考え方】今から $x$ 年後には，兄も弟も $x$ 歳ずつ年をとる。\n$x$ 年後，兄は $(${c1}+x)$ 歳，弟は $(${c2}+x)$ 歳\nその和は $(${c1}+x)+(${c2}+x)=${ln(2, c1 + c2)}$（歳）` },
          { q: '父の年齢が，兄と弟の年齢の和と等しくなるのは，今から何年後ですか。', sp: 20, pts: 4, lv: 2,
            a: `${x0} 年後`,
            e: `【考え方】$x$ 年後の父の年齢と，兄と弟の年齢の和が等しいとおく。\n$x$ 年後，父は $(${F0}+x)$ 歳，兄と弟の年齢の和は $(${ln(2, c1 + c2)})$ 歳だから\n$${F0}+x=${ln(2, c1 + c2)}$\n移項して $${F0}-${c1 + c2}=2x-x$ より $x=${x0}$\n${x0} 年後，父は ${F0 + x0} 歳，兄と弟の年齢の和は $${c1 + x0}+${c2 + x0}=${c1 + c2 + 2 * x0}$（歳）で，問題に合う。\nよって ${x0} 年後` },
          { q: `父の年齢が，兄と弟の年齢の和の ${k} 倍になる（または，なった）のは，いつですか。「○年後」または「○年前」の形で答えなさい。`, sp: 28, pts: 6, lv: 4,
            a: `${m} 年前`,
            e: `【考え方】$x$ 年後として式をつくり，$x$ が負の数になったら，「$-x$ 年前」と読みかえる。\n$x$ 年後，父は $(${F0}+x)$ 歳，兄と弟の年齢の和は $(${ln(2, c1 + c2)})$ 歳\n$${F0}+x=${k}(${ln(2, c1 + c2)})$\n$${F0}+x=${2 * k}x+${k * (c1 + c2)}$\n移項して整理すると\n${hhDiv(2 * k - 1, F0 - k * (c1 + c2), y.n)}\n$x=${y.n}$ は，${m} 年後ではなく ${m} 年前を表す。\nそのとき，兄は ${c1 - m} 歳，弟は ${c2 - m} 歳，父は ${F0 - m} 歳で，$${F0 - m}=${k}\\times ${c1 + c2 - 2 * m}$ だから問題に合う。\nよって ${m} 年前` },
        ],
      };
    } });
})();

/* ---- 応用・入試プリント用の追加（小単元：比例式） ---- */
(() => {
  'use strict';
  const Q = '次の問いに答えなさい。';
  const ln = (a, b) => polyTx([[a, 'x']], b);                 /* ax+b の TeX */
  const dec = (n10) => decStr(F(n10, 10));                    /* 10 倍した整数 → 小数の文字列 */
  const co = (k, s) => (k === 1 ? s : `${k}${s}`);            /* 係数 1 を省く */
  const cp = (r, lo, hi) => tryUntil(() => [r.int(lo, hi), r.int(lo, hi)], ([a, b]) => a !== b && gcd(a, b) === 1);

  /* 比例式 p:q=r:s の各項を x の一次式 {c, k}（cx+k）で表し，「外側の積＝内側の積」から解く（x の 2 次の項は出ない形だけ） */
  const Lx = (c, k) => ({ c: F(c), k: F(k) });
  const val = (e, x) => e.c.mul(x).add(e.k);
  const mulL = (u, v) => {
    if (!u.c.eq(0) && !v.c.eq(0)) throw new Error('2 次になる');
    return { c: u.c.mul(v.k).add(v.c.mul(u.k)), k: u.k.mul(v.k) };
  };
  const solveProp = (p, q, r, s) => {
    const A = mulL(p, s), B = mulL(q, r), c = A.c.sub(B.c), k = B.k.sub(A.k);
    if (c.eq(0)) throw new Error('解が決まらない');
    return k.div(c);
  };
  /* x0 で 4 つの項がすべて正，かつ p:q=r:s が成り立つか */
  const chkProp = (p, q, r, s, x0, msg) => {
    if (![p, q, r, s].every((e) => val(e, x0).v > 0)) throw new Error('検算NG 項が正でない ' + msg);
    chkEq(val(p, x0).mul(val(s, x0)), val(q, x0).mul(val(r, x0)), msg);
    chkEq(solveProp(p, q, r, s), x0, msg + ' solve');
  };

  /* ================================================================
     応用（level 3）
     ================================================================ */

  /* ---- 項に式・分数・小数をふくむ比例式 ---- */
  T({ id: 'hou_x_g_expr', unit: 'hou', level: 3, sub: 'hirei', name: '比例式（項に式・分数・小数をふくむ）',
    kw: '比例式 かっこ 分数の比 小数の比 外側の積 内側の積 応用', instr: Q, grid: 1, sp: 22, pts: 5,
    gen(r) {
      const kind = r.int(0, 2);
      if (kind === 0) {
        /* (x+a):b=(cx+d):e */
        const o = tryUntil(() => {
          const x0 = r.int(1, 12), [b, e] = cp(r, 2, 9), c = r.int(1, 3), a = r.nz(-6, 6);
          return { x0, b, e, c, a, d: F(e * (x0 + a), b).sub(c * x0) };
        }, (o) => o.d.isInt && o.d.n !== 0 && Math.abs(o.d.n) <= 12 && o.x0 + o.a > 0 && o.c * o.x0 + o.d.n > 0 && o.e !== o.b * o.c, 3000);
        const { x0, b, e, c, a } = o, d = o.d.n;
        chkProp(Lx(1, a), Lx(0, b), Lx(c, d), Lx(0, e), x0, 'expr 0');
        return { q: `比例式 $(${ln(1, a)}):${b}=(${ln(c, d)}):${e}$ を解きなさい。`,
          a: `$x=${x0}$`,
          e: `【考え方】$a:b=c:d$ ならば $ad=bc$（外項の積＝内項の積）を使う。\n$${e}(${ln(1, a)})=${b}(${ln(c, d)})$\nかっこをはずすと $${ln(e, e * a)}=${ln(b * c, b * d)}$\n移項して整理すると\n${hhDiv(e - b * c, b * d - e * a, x0)}` };
      }
      if (kind === 1) {
        if (r.chance(0.5)) {
          /* x/m:b=(x+a):c */
          const o = tryUntil(() => {
            const x0 = r.int(1, 15), m = r.int(2, 5), [b, c] = cp(r, 1, 9);
            return { x0, m, b, c, a: F(c * x0, b * m).sub(x0) };
          }, (o) => o.c >= 2 && o.a.isInt && o.a.n !== 0 && Math.abs(o.a.n) <= 9 && o.x0 + o.a.n > 0, 3000);
          const { x0, m, b, c } = o, a = o.a.n;
          chkProp(Lx(F(1, m), 0), Lx(0, b), Lx(1, a), Lx(0, c), x0, 'expr 1a');
          return { q: `比例式 $\\frac{x}{${m}}:${b}=(${ln(1, a)}):${c}$ を解きなさい。`,
            a: `$x=${x0}$`,
            e: `【考え方】$a:b=c:d$ ならば $ad=bc$（外項の積＝内項の積）を使う。\n$\\frac{x}{${m}}\\times ${c}=${b}(${ln(1, a)})$\n両辺に ${m} をかけて $${c}x=${co(b * m, `(${ln(1, a)})`)}$\nかっこをはずすと $${c}x=${ln(b * m, b * m * a)}$\n移項して整理すると\n${hhDiv(c - b * m, b * m * a, x0)}` };
        }
        /* u1/p1:u2/p2=x:(x+a) */
        const o = tryUntil(() => {
          const p1 = r.int(2, 9), p2 = r.int(2, 9), u1 = r.int(1, p1 - 1), u2 = r.int(1, p2 - 1);
          const f1 = F(u1, p1), f2 = F(u2, p2), R = f1.div(f2), t = r.int(1, 4);
          return { f1, f2, R, t, x0: R.n * t, a: (R.d - R.n) * t };
        }, (o) => o.f1.n !== 0 && !o.R.eq(1) && o.f1.d !== o.f2.d && o.a !== 0 && Math.abs(o.a) <= 12 && o.x0 <= 20, 3000);
        const { f1, f2, x0, a } = o, Lc = lcm(f1.d, f2.d), k1 = f1.n * Lc / f1.d, k2 = f2.n * Lc / f2.d;
        chkProp(Lx(0, f1), Lx(0, f2), Lx(1, 0), Lx(1, a), x0, 'expr 1b');
        return { q: `比例式 $${tx(f1)}:${tx(f2)}=x:(${ln(1, a)})$ を解きなさい。`,
          a: `$x=${x0}$`,
          e: `【考え方】$a:b=c:d$ ならば $ad=bc$（外項の積＝内項の積）を使う。\n$${tx(f1)}(${ln(1, a)})=${tx(f2)}x$\n両辺に分母の最小公倍数 ${Lc} をかけて $${co(k1, `(${ln(1, a)})`)}=${co(k2, 'x')}$\nかっこをはずすと $${ln(k1, k1 * a)}=${co(k2, 'x')}$\n移項して整理すると\n${hhDiv(k2 - k1, k1 * a, x0)}` };
      }
      /* u:(x+a)=v:x（u・v は小数） */
      const o = tryUntil(() => {
        const x0 = r.int(1, 12), a = r.nz(-6, 9), g = gcd(Math.abs(x0 + a), x0), m = r.int(1, 12);
        return { x0, a, u10: (x0 + a) / g * m, v10: x0 / g * m };
      }, (o) => o.x0 + o.a > 0 && o.u10 <= 60 && o.v10 <= 60 && (o.u10 % 10 !== 0 || o.v10 % 10 !== 0) && o.u10 !== o.v10, 3000);
      const { x0, a, u10, v10 } = o, u = F(u10, 10), v = F(v10, 10);
      chkProp(Lx(0, u), Lx(1, a), Lx(0, v), Lx(1, 0), x0, 'expr 2');
      const tex = r.chance(0.5) ? `${dec(u10)}:(${ln(1, a)})=${dec(v10)}:x` : `x:${dec(v10)}=(${ln(1, a)}):${dec(u10)}`;
      return { q: `比例式 $${tex}$ を解きなさい。`,
        a: `$x=${x0}$`,
        e: `【考え方】$a:b=c:d$ ならば $ad=bc$（外項の積＝内項の積）を使う。\n$${u10 === 10 ? '' : dec(u10)}x=${v10 === 10 ? '' : dec(v10)}(${ln(1, a)})$\n両辺に 10 をかけて $${co(u10, 'x')}=${co(v10, `(${ln(1, a)})`)}$\nかっこをはずすと $${co(u10, 'x')}=${ln(v10, v10 * a)}$\n移項して整理すると\n${hhDiv(u10 - v10, v10 * a, x0)}` };
    } });

  /* ---- 比が変わる前と後（1 つの文字でおく） ---- */
  const PAIR = [['兄', '弟'], ['姉', '妹'], ['A さん', 'B さん']];
  T({ id: 'hou_x_g_change', unit: 'hou', level: 3, sub: 'hirei', name: '比例式の利用（使う・もらうと比が変わる）',
    kw: '比例式 比が変わる 所持金 使う もらう 同じ数ずつ 文章題 応用', instr: Q, grid: 1, sp: 30, pts: 6,
    gen(r) {
      const kind = r.int(0, 2), [P1, P2] = r.pick(PAIR);
      const o = tryUntil(() => {
        const [a, b] = cp(r, 1, 9), [c, d] = cp(r, 1, 9);
        if (a <= b) return null;
        if (kind === 1) {                    /* 2 人とも m ずつもらう：1 < c/d < a/b */
          const k = r.int(2, 20), m = F(k * (a * d - b * c), c - d);
          return { a, b, c, d, k, m, A1: a * k + (m.isInt ? m.n : 0), B1: b * k + (m.isInt ? m.n : 0) };
        }
        const k = 10 * r.int(2, 60);
        if (kind === 0) {                    /* P1 だけが m 使う：c/d < a/b */
          const m = F(k * (a * d - b * c), d);
          return { a, b, c, d, k, m, A1: a * k - (m.isInt ? m.n : 0), B1: b * k };
        }
        /* 2 人とも m ずつ使う：c/d > a/b */
        const m = F(k * (b * c - a * d), c - d);
        return { a, b, c, d, k, m, A1: a * k - (m.isInt ? m.n : 0), B1: b * k - (m.isInt ? m.n : 0) };
      }, (o) => {
        if (!o || !o.m.isInt || o.m.n <= 0 || o.A1 <= 0 || o.B1 <= 0) return false;
        if (kind === 1) return o.c > o.d && o.m.n <= 60 && o.a * o.k <= 150;
        return o.m.n % 10 === 0 && o.a * o.k <= 5000 && o.m.n <= (kind === 2 ? 1500 : 2000);
      }, 5000);
      const { a, b, c, d, k } = o, m = o.m.n;
      /* 検算：金額・枚数を直接計算して比を確かめる */
      const A0 = a * k, B0 = b * k, A1 = kind === 1 ? A0 + m : A0 - m, B1 = kind === 0 ? B0 : kind === 1 ? B0 + m : B0 - m;
      chkEq(F(A0, B0), F(a, b), 'change 0');
      chkEq(F(A1, B1), F(c, d), 'change 1');
      const askFirst = r.chance(0.6), who = askFirst ? P1 : P2, ansV = askFirst ? A0 : B0;
      const w = (s) => (/^[A-Z]/.test(s) ? ` ${s}` : s);           /* 「と」「の」のあとの A さん・B さんの前に空白 */
      const cpar = (k, s) => (k === 1 ? s : `${k}(${s})`);
      const unit = kind === 1 ? '枚' : '円';
      const set = `はじめの${kind === 1 ? '枚数' : '所持金'}を${w(P1)} $${a}x$ ${unit}，${P2} $${co(b, 'x')}$ ${unit}とすると，`;
      const fin = `$x=${k}$ だから，はじめの${w(who)}の${kind === 1 ? '枚数' : '所持金'}は $${askFirst ? a : b}\\times ${k}=${ansV}$（${unit}）`;
      if (kind === 0) {
        return { q: `${P1}と${w(P2)}の所持金の比は $${a}:${b}$ でした。${P1}が ${m} 円使ったので，${P1}と${w(P2)}の所持金の比は $${c}:${d}$ になりました。はじめの${w(who)}の所持金は何円でしたか。`,
          a: `${ansV} ${unit}`,
          e: `【考え方】はじめの${kind === 1 ? '枚数' : '所持金'}の比に合わせて $x$ でおき，あとの比を比例式にする。外項の積＝内項の積 を使う。\n${set.replace(/とすると，$/, 'とおく。')}\n${P1}が ${m} 円使うと，$(${a}x-${m})$ 円になるから $(${a}x-${m}):${co(b, 'x')}=${c}:${d}$\n$${cpar(d, `${a}x-${m}`)}=${co(c * b, 'x')}$\nかっこをはずすと $${d * a}x-${d * m}=${co(c * b, 'x')}$\n移項して整理すると\n${hhDiv(d * a - c * b, d * m, k)}\n${fin}\nよって ${ansV} ${unit}` };
      }
      if (kind === 1) {
        return { q: `${P1}と${w(P2)}が持っているシールの枚数の比は $${a}:${b}$ でした。2 人とも ${m} 枚ずつもらったので，${P1}と${w(P2)}の枚数の比は $${c}:${d}$ になりました。はじめに${w(who)}が持っていたシールは何枚ですか。`,
          a: `${ansV} ${unit}`,
          e: `【考え方】はじめの枚数の比に合わせて $x$ でおき，あとの比を比例式にする。外項の積＝内項の積 を使う。\n${set.replace(/とすると，$/, 'とおく。')}\n2 人とも ${m} 枚ずつもらうと $(${a}x+${m})$ 枚，$(${co(b, 'x')}+${m})$ 枚になるから $(${a}x+${m}):(${co(b, 'x')}+${m})=${c}:${d}$\n$${cpar(d, `${a}x+${m}`)}=${cpar(c, `${co(b, 'x')}+${m}`)}$\nかっこをはずすと $${d * a}x+${d * m}=${c * b}x+${c * m}$\n移項して整理すると\n${hhDiv(d * a - c * b, (c - d) * m, k)}\n${fin}\nよって ${ansV} ${unit}` };
      }
      return { q: `${P1}と${w(P2)}の所持金の比は $${a}:${b}$ でした。2 人とも ${m} 円の本を 1 冊ずつ買ったので，${P1}と${w(P2)}の所持金の比は $${c}:${d}$ になりました。はじめの${w(who)}の所持金は何円でしたか。`,
        a: `${ansV} ${unit}`,
        e: `【考え方】はじめの所持金の比に合わせて $x$ でおき，あとの比を比例式にする。外項の積＝内項の積 を使う。\n${set.replace(/とすると，$/, 'とおく。')}\n2 人とも ${m} 円ずつ使うと $(${a}x-${m})$ 円，$(${co(b, 'x')}-${m})$ 円になるから $(${a}x-${m}):(${co(b, 'x')}-${m})=${c}:${d}$\n$${cpar(d, `${a}x-${m}`)}=${cpar(c, `${co(b, 'x')}-${m}`)}$\nかっこをはずすと $${d * a}x-${d * m}=${c * b}x-${c * m}$\n移項して整理すると\n${hhDiv(d * a - c * b, (d - c) * m, k)}\n${fin}\nよって ${ansV} ${unit}` };
    } });

  /* ---- 大問：同じ割合で混ぜる（必要な量・全体の量・あとから加える量） ---- */
  const MIX2 = [
    { s1: '酢', s2: 'サラダ油', w: 'ドレッシング', u: 'mL', by: '体積' },
    { s1: 'コーヒー', s2: '牛乳', w: 'コーヒー牛乳', u: 'mL', by: '体積' },
    { s1: 'ジュースの原液', s2: '水', w: 'ジュース', u: 'mL', by: '体積' },
    { s1: '赤の絵の具', s2: '白の絵の具', w: 'ピンクの絵の具', u: 'g', by: '重さ' },
  ];
  T({ id: 'hou_x_g_b_mix', unit: 'hou', level: 3, kind: 'block', sub: 'hirei', name: '比例式の利用（同じ割合で混ぜる・全体の量・あとから加える量）',
    kw: '比例式 混ぜる 割合 全体 加える どちらを 文章題 応用',
    gen(r) {
      const S = r.pick(MIX2), { s1, s2, u } = S;
      const [a, b] = cp(r, 1, 7);
      /* (1) s2 を P 使うとき s1 は？ */
      const k1 = 10 * r.int(1, 8), P = b * k1, ans1 = a * k1;
      chkEq(F(ans1, P), F(a, b), 'mix 1');
      /* (2) 全体で T つくるとき，s1（または s2）は？ */
      const k2 = tryUntil(() => 10 * r.int(2, 12), (v) => v !== k1 && (a + b) * v <= 1000), Tt = (a + b) * k2, ask1 = r.chance(0.6);
      const ans2 = ask1 ? a * k2 : b * k2;
      chkEq(F(a * k2, Tt - a * k2), F(a, b), 'mix 2');
      /* (3) u0:v0 と混ぜてしまった。どちらか一方を加えて a:b にする */
      const o = tryUntil(() => {
        const k3 = 10 * r.int(2, 10), add2 = r.chance(0.5), x = 10 * r.int(1, 8);
        return add2 ? { k3, add2, x, u0: a * k3, v0: b * k3 - x } : { k3, add2, x, u0: a * k3 - x, v0: b * k3 };
      }, (o) => o.u0 > 0 && o.v0 > 0 && o.k3 !== k1 && o.k3 !== k2 && o.u0 + o.v0 <= 1000);
      const { add2, x, u0, v0 } = o;
      /* 検算：加えたあとの比，加えないほうが足りていること */
      if (add2) { chkEq(F(u0, v0 + x), F(a, b), 'mix 3'); if (!(F(u0, v0).cmp(F(a, b)) > 0)) throw new Error('検算NG mix 3b'); }
      else { chkEq(F(u0 + x, v0), F(a, b), 'mix 3'); if (!(F(u0, v0).cmp(F(a, b)) < 0)) throw new Error('検算NG mix 3b'); }
      const need = add2 ? v0 + x : u0 + x;
      const a3 = add2
        ? `${s1} ${u0} ${u} に合う${s2}を $y$ ${u} とすると，$${u0}:y=${a}:${b}$ より $y=${need}$。${s2}は ${v0} ${u} しかないから，${s2}を加える。加える量を $x$ ${u} とすると，$${u0}:(${v0}+x)=${a}:${b}$ より $x=${x}$。答え ${s2}を ${x} ${u}`
        : `${s2} ${v0} ${u} に合う${s1}を $y$ ${u} とすると，$y:${v0}=${a}:${b}$ より $y=${need}$。${s1}は ${u0} ${u} しかないから，${s1}を加える。加える量を $x$ ${u} とすると，$(${u0}+x):${v0}=${a}:${b}$ より $x=${x}$。答え ${s1}を ${x} ${u}`;
      return {
        instr: `${s1}と${s2}を，${S.by}の比が $${a}:${b}$ になるように混ぜて，${S.w}をつくります。次の問いに答えなさい。`,
        items: [
          { q: `${s2}を ${P} ${u} 使うとき，${s1}は何 ${u} 必要ですか。`, sp: 16, pts: 4, lv: 2,
            a: `${ans1} ${u}`,
            e: `【考え方】${s1}と${s2}の${S.by}の比が $${a}:${b}$ だから，比例式をつくって，外項の積＝内項の積 を使う。\n${s1}を $x$ ${u} とすると $x:${P}=${a}:${b}$\n$x\\times ${b}=${P}\\times ${a}$ より $${co(b, 'x')}=${a * P}$\n${b === 1 ? `よって ${ans1} ${u}` : `両辺を ${b} でわって $x=${ans1}$\nよって ${ans1} ${u}`}` },
          { q: `${S.w}を全部で ${Tt} ${u} つくるとき，${ask1 ? s1 : s2}は何 ${u} 必要ですか。`, sp: 24, pts: 5, lv: 3,
            a: `${ans2} ${u}`,
            e: ask1
              ? `【考え方】${s1}を $x$ ${u} とおくと，${s2}は全体から $x$ をひいた量になる。比例式をつくって，外項の積＝内項の積 を使う。\n${s2}は $(${Tt}-x)$ ${u} だから $x:(${Tt}-x)=${a}:${b}$\n$${co(b, 'x')}=${co(a, `(${Tt}-x)`)}$\n$${co(b, 'x')}=${a * Tt}-${co(a, 'x')}$ より $${a + b}x=${a * Tt}$\n両辺を ${a + b} でわって $x=${ans2}$\nよって ${ans2} ${u}`
              : `【考え方】${s2}を $x$ ${u} とおくと，${s1}は全体から $x$ をひいた量になる。比例式をつくって，外項の積＝内項の積 を使う。\n${s1}は $(${Tt}-x)$ ${u} だから $(${Tt}-x):x=${a}:${b}$\n$${co(b, `(${Tt}-x)`)}=${co(a, 'x')}$\n$${b * Tt}-${co(b, 'x')}=${co(a, 'x')}$ より $${a + b}x=${b * Tt}$\n両辺を ${a + b} でわって $x=${ans2}$\nよって ${ans2} ${u}` },
          { q: `まちがえて，${s1}を ${u0} ${u} と${s2}を ${v0} ${u} 混ぜてしまいました。${s1}と${s2}のどちらか一方だけを加えて，${S.by}の比を $${a}:${b}$ にするには，どちらを何 ${u} 加えればよいですか。`, sp: 30, pts: 6, lv: 3, aw: 60,
            a: add2 ? `${s2}を ${x} ${u}` : `${s1}を ${x} ${u}`,
            e: add2
              ? `【考え方】${s1} ${u0} ${u} に合う${s2}の量を求め，足りない分を加える。\n${s1} ${u0} ${u} に合う${s2}を $y$ ${u} とすると $${u0}:y=${a}:${b}$ より $y=${need}$\n${s2}は ${v0} ${u} しかなく ${need} ${u} 必要だから，$${need}-${v0}=${x}$（${u}）加えればよい。\nよって ${s2}を ${x} ${u}`
              : `【考え方】${s2} ${v0} ${u} に合う${s1}の量を求め，足りない分を加える。\n${s2} ${v0} ${u} に合う${s1}を $y$ ${u} とすると $y:${v0}=${a}:${b}$ より $y=${need}$\n${s1}は ${u0} ${u} しかなく ${need} ${u} 必要だから，$${need}-${u0}=${x}$（${u}）加えればよい。\nよって ${s1}を ${x} ${u}` },
        ],
      };
    } });

  /* ================================================================
     入試（level 4）
     ================================================================ */

  /* ---- 比例式の解と文字の値 ---- */
  T({ id: 'hou_x_exg_param', unit: 'hou', level: 4, sub: 'nyushi', name: '比例式の解と文字の値（2 つの比例式の解が等しい）',
    kw: '比例式 解 文字の値 解が等しい 代入 入試', instr: Q, grid: 1, sp: 28, pts: 6,
    gen(r) {
      /* 1 つの比例式に解を代入するだけの形（下の else）は，入試レベルではないので出さない */
      if (r.chance(1)) {
        /* (x+p):q=(x+s0):s の解 x0 を，a をふくむ比例式に代入する */
        const o = tryUntil(() => {
          const x0 = r.int(2, 15), [q, s] = cp(r, 2, 9), p = r.nz(-6, 6), rr = F(s * (x0 + p), q).sub(x0);
          const form = r.int(0, 2), [m, n] = cp(r, 1, 9);
          let A;
          if (form === 0) A = F(x0 * (n - m), m);            /* x:(x+a)=m:n */
          else if (form === 1) A = F(x0 * (n - m), n + m);   /* (x-a):m=(x+a):n */
          else A = F(n * (x0 + m), x0);                      /* a:(x+m)=n:x */
          return { x0, q, s, p, rr, form, m, n, A };
        }, (o) => o.rr.isInt && o.rr.n !== 0 && o.rr.n !== o.p && Math.abs(o.rr.n) <= 12 && o.x0 + o.p > 0 && o.x0 + o.rr.n > 0
          && o.A.isInt && o.A.n !== 0 && Math.abs(o.A.n) <= 20 && (o.form !== 0 || o.x0 + o.A.n > 0) && (o.form !== 1 || Math.abs(o.A.n) < o.x0) && (o.form !== 2 || o.A.n > 0), 5000);
        const { x0, q, s, p, form, m, n } = o, rv = o.rr.n, A = o.A.n;
        chkProp(Lx(1, p), Lx(0, q), Lx(1, rv), Lx(0, s), x0, 'param first');
        /* 求めた a を入れた比例式を，あらためて解いても x0 になるか */
        let tex2, sub2, eq2;
        if (form === 0) {
          chkProp(Lx(1, 0), Lx(1, A), Lx(0, m), Lx(0, n), x0, 'param f0');
          tex2 = `x:(x+a)=${m}:${n}`; sub2 = `${x0}:(${x0}+a)=${m}:${n}`; eq2 = `${co(m, `(${x0}+a)`)}=${n * x0}`;
        } else if (form === 1) {
          chkProp(Lx(1, -A), Lx(0, m), Lx(1, A), Lx(0, n), x0, 'param f1');
          tex2 = `(x-a):${m}=(x+a):${n}`; sub2 = `(${x0}-a):${m}=(${x0}+a):${n}`; eq2 = `${co(n, `(${x0}-a)`)}=${co(m, `(${x0}+a)`)}`;
        } else {
          chkProp(Lx(0, A), Lx(1, m), Lx(0, n), Lx(1, 0), x0, 'param f2');
          tex2 = `a:(x+${m})=${n}:x`; sub2 = `a:${x0 + m}=${n}:${x0}`; eq2 = `${x0}a=${n * (x0 + m)}`;
        }
        return { q: `$x$ についての 2 つの比例式 $(${ln(1, p)}):${q}=(${ln(1, rv)}):${s}$，$${tex2}$ の解が等しいとき，$a$ の値を求めなさい。`,
          a: `$a=${A}$`, aw: 40,
          e: `【考え方】先に，$a$ をふくまない比例式を解いて $x$ の値を求め，それをもう一方の比例式に代入して $a$ を求める。\n$(${ln(1, p)}):${q}=(${ln(1, rv)}):${s}$ より $${s}(${ln(1, p)})=${q}(${ln(1, rv)})$\nかっこをはずすと $${ln(s, s * p)}=${ln(q, q * rv)}$\n移項して整理すると\n${hhDiv(s - q, q * rv - s * p, x0)}\nこれを $${tex2}$ に代入して $${sub2}$\n外項の積＝内項の積 より $${eq2}$\n` + (form === 0 ? `かっこをはずすと $${m * x0}+${co(m, 'a')}=${n * x0}$\n移項して $${co(m, 'a')}=${(n - m) * x0}$` + (m === 1 ? '' : `\n両辺を ${m} でわって $a=${A}$`)
            : form === 1 ? `かっこをはずすと $${n * x0}-${co(n, 'a')}=${m * x0}+${co(m, 'a')}$\n移項して整理すると $${m + n}a=${(n - m) * x0}$\n両辺を ${m + n} でわって $a=${A}$`
              : `両辺を ${x0} でわって $a=${A}$`) };
      }
      /* (x+a):(cx-a)=m:n の解が x=x0 */
      const o = tryUntil(() => {
        const x0 = r.int(2, 12), c = r.int(2, 3), [m, n] = cp(r, 1, 9);
        return { x0, c, m, n, A: F(x0 * (m * c - n), m + n) };
      }, (o) => o.A.isInt && o.A.n !== 0 && Math.abs(o.A.n) <= 15 && o.x0 + o.A.n > 0 && o.c * o.x0 - o.A.n > 0, 3000);
      const { x0, c, m, n } = o, A = o.A.n;
      chkProp(Lx(1, A), Lx(c, -A), Lx(0, m), Lx(0, n), x0, 'param k1');
      return { q: `$x$ についての比例式 $(x+a):(${c}x-a)=${m}:${n}$ の解が $x=${x0}$ であるとき，$a$ の値を求めなさい。`,
        a: `$x=${x0}$ を代入して $(${x0}+a):(${c * x0}-a)=${m}:${n}$。$${co(n, `(${x0}+a)`)}=${co(m, `(${c * x0}-a)`)}$ より $${m + n}a=${(m + n) * A}$，$a=${A}$`, aw: 40 };
    } });

  /* ---- 2 つの時刻のかげの長さの差（和）から木の高さ ---- */
  const TIMES = [['正午', '午後 3 時'], ['午前 11 時', '午後 3 時'], ['午前 9 時', '午前 11 時'], ['午前 8 時', '正午']];
  T({ id: 'hou_x_exg_shadow', unit: 'hou', level: 4, sub: 'nyushi', name: '2 つの時刻のかげの長さの和・差から木の高さを求める（比例式）',
    kw: 'かげ 影 高さ 棒 木 比例式 時刻 差 入試', instr: Q, grid: 1, sp: 32, pts: 6,
    gen(r) {
      const o = tryUntil(() => {
        const h = r.pick([80, 100, 120, 150, 160, 200]), s1 = 10 * r.int(3, 25), s2 = 10 * r.int(3, 25);
        const x2 = r.int(6, 30), x0 = F(x2, 2);       /* 木の高さ（0.5 m きざみ） */
        const y1 = x0.mul(F(s1, h)), y2 = x0.mul(F(s2, h)), sum = r.chance(0.3);
        const D = sum ? y1.add(y2) : y2.sub(y1).abs();
        return { h, s1, s2, x0, y1, y2, sum, D, tm: r.pick(TIMES) };
      }, (o) => o.s1 !== o.s2 && o.s1 !== o.h && o.s2 !== o.h && Math.abs(o.s1 - o.s2) >= 30
        && Math.min(o.s1, o.s2) < o.h && Math.max(o.s1, o.s2) <= 2.5 * o.h          /* 太陽が高い時刻のかげは棒より短く，低い時刻も長すぎない */
        && [o.y1, o.y2, o.D].every((v) => v.mul(10).isInt) && o.D.v >= 1 && o.D.v <= 20
        && (o.tm[0] === '午前 9 時' || o.tm[0] === '午前 8 時' ? o.s1 > o.s2 : o.s1 < o.s2), 5000);
      const { h, s1, s2, x0, y1, y2, sum, D, tm } = o;
      /* 検算：木の高さを x として立てた式を解き直す */
      const k1 = F(s1, h), k2 = F(s2, h), cx = sum ? k1.add(k2) : k2.sub(k1).abs();
      chkEq(D.div(cx), x0, 'shadow');
      chkEq(y1.div(x0), F(s1, h), 'shadow y1');
      const m = (f) => decStr(f);
      const longer = s2 > s1;
      const rel = sum ? `の，${tm[0]}のかげと${tm[1]}のかげの長さの和は ${m(D)} m でした。`
        : `のかげの長さは，${tm[1]}のほうが${tm[0]}より ${m(D)} m ${longer ? '長く' : '短く'}なりました。`;
      const askH = r.chance(0.65);
      const ask = askH ? '木の高さは何 m ですか。' : `${tm[0]}の木のかげの長さは何 m ですか。`;
      const eq = sum ? `${tx(k1)}x+${tx(k2)}x=${m(D)}` : longer ? `${tx(k2)}x-${tx(k1)}x=${m(D)}` : `${tx(k1)}x-${tx(k2)}x=${m(D)}`;
      return { q: `ある日の${tm[0]}に，地面に垂直に立てた長さ ${h} cm の棒のかげの長さは ${s1} cm でした。同じ日の${tm[1]}には，この棒のかげの長さは ${s2} cm でした。また，同じ平らな地面にまっすぐ立っている木${rel}${ask}ただし，同じ時刻には，ものの高さとかげの長さの比はどれも等しいものとします。`,
        a: askH ? `${m(x0)} m` : `${m(y1)} m`, aw: 50,
        e: `【考え方】同じ時刻には，ものの高さとかげの長さの比が等しい。木のかげの長さを，木の高さ $x$ で表して式をつくる。\n木の高さを $x$ m とする。${tm[0]}の木のかげを $y$ m とすると，棒と同じ比だから $x:y=${h}:${s1}$\n$${h}y=${s1}x$ より $y=${tx(k1)}x$（m）\n同じように，${tm[1]}の木のかげは $${tx(k2)}x$ m\nかげの長さの${sum ? '和' : '差'}が ${m(D)} m だから $${eq}$\n$${cx.eq(1) ? '' : tx(cx)}x=${m(D)}$${cx.eq(1) ? '' : ` より $x=${m(D)}\\div ${txp(cx)}=${m(x0)}$`}\n` + (askH ? `よって ${m(x0)} m` : `${tm[0]}の木のかげは $${tx(k1)}\\times ${m(x0)}=${m(y1)}$（m）\nよって ${m(y1)} m`) };
    } });

  /* ---- 割合のちがう 2 つの混合液を混ぜる ---- */
  const BLEND = [
    { c1: 'りんごジュース', c2: 'オレンジジュース', w: 'ミックスジュース', u: 'mL', by: '体積' },
    { c1: '赤の絵の具', c2: '白の絵の具', w: '絵の具', u: 'g', by: '重さ' },
    { c1: 'コーヒー', c2: '牛乳', w: 'コーヒー牛乳', u: 'mL', by: '体積' },
  ];
  T({ id: 'hou_x_exg_blend', unit: 'hou', level: 4, sub: 'nyushi', name: '割合のちがう 2 つの混ぜものを混ぜて比をそろえる（比例式）',
    kw: '比例式 混ぜる 割合 ミックスジュース 2 つの容器 入試', instr: Q, grid: 1, sp: 34, pts: 7,
    gen(r) {
      const S = r.pick(BLEND), { c1, c2, u } = S;
      const o = tryUntil(() => {
        const [p1, q1] = cp(r, 1, 7), [p2, q2] = cp(r, 1, 7), [c, d] = cp(r, 1, 5);
        const s1 = p1 + q1, s2 = p2 + q2;
        const A = lcm(s1, 10) * r.int(1, 6);
        const num = A * s2 * (c * q1 - d * p1), den = s1 * (d * p2 - c * q2);
        if (den === 0) return null;
        return { p1, q1, p2, q2, c, d, s1, s2, A, X: F(num, den) };
      }, (o) => o && F(o.p2, o.q2).cmp(F(o.c, o.d)) < 0 && F(o.c, o.d).cmp(F(o.p1, o.q1)) < 0 && o.A <= 600
        && o.X.isInt && o.X.n > 0 && o.X.n % 10 === 0 && o.X.n % o.s2 === 0 && o.X.n <= 900 && o.X.n !== o.A, 5000);
      const { p1, q1, p2, q2, c, d, s1, s2, A } = o, X = o.X.n;
      /* 検算：それぞれの量を直接計算して比を確かめる */
      const a1 = A * p1 / s1, a2 = A * q1 / s1, b1 = X * p2 / s2, b2 = X * q2 / s2;
      chkEq(F(a1 + b1, a2 + b2), F(c, d), 'blend');
      chkEq(F(a1, a2), F(p1, q1), 'blend A');
      chkEq(F(b1, b2), F(p2, q2), 'blend B');
      const askTotal = r.chance(0.35);
      const f1 = tx(F(p2, s2)), f2 = tx(F(q2, s2)), cof = (f) => (f.v === 1 ? '' : tx(f)), c1x = (k) => (k === 1 ? '' : k);
      return { q: `容器 A には，${c1}と${c2}を${S.by}の比 $${p1}:${q1}$ で混ぜた${S.w}が，容器 B には，${c1}と${c2}を${S.by}の比 $${p2}:${q2}$ で混ぜた${S.w}が入っています。A から ${A} ${u}，B から何 ${u} かを取り出して混ぜたところ，${c1}と${c2}の${S.by}の比が $${c}:${d}$ になりました。${askTotal ? `できた${S.w}は全部で何 ${u} ですか。` : `B から取り出した${S.w}は何 ${u} ですか。`}`,
        a: askTotal ? `${A + X} ${u}` : `${X} ${u}`, aw: 50,
        e: `【考え方】A から取り出した分と B から取り出した分で，${c1}と${c2}の量をそれぞれ表し，混ぜたあとの比を比例式にする。\nA の ${A} ${u} には，${c1}が $${A}\\times \\frac{${p1}}{${s1}}=${a1}$（${u}），${c2}が ${a2} ${u} ふくまれる。\nB から $x$ ${u} 取り出すと，${c1}が $${f1}x$ ${u}，${c2}が $${f2}x$ ${u} ふくまれる。\n混ぜたあとの比が $${c}:${d}$ だから $(${a1}+${f1}x):(${a2}+${f2}x)=${c}:${d}$\n外項の積＝内項の積 より $${hhK(d, `${a1}+${f1}x`)}=${hhK(c, `${a2}+${f2}x`)}$\nかっこをはずすと $${d * a1}+${cof(F(d * p2, s2))}x=${c * a2}+${cof(F(c * q2, s2))}x$\n両辺に ${s2} をかけると $${d * a1 * s2}+${c1x(d * p2)}x=${c * a2 * s2}+${c1x(c * q2)}x$\n移項して整理すると\n${hhDiv(d * p2 - c * q2, c * a2 * s2 - d * a1 * s2, X)}\n` + (askTotal ? `全部で $${A}+${X}=${A + X}$（${u}）\nよって ${A + X} ${u}` : `よって ${X} ${u}`) };
    } });
})();
