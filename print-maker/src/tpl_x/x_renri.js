/* ================================================================
   中2　連立方程式 — 追加の問題（基本・標準・応用・入試）
   すべてオリジナル（教科書・入試によく出る「型」を参考にした自作）。
   どの問題も，答えを先に決めてから問題を組み立て，別の計算（クラメルの公式・全数調べ）で検算する。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('renri_ex_train', [3, 2, 4]);
  setLvs('renri_ex_mistake', [4, 2]);
  setLvs('renri_ex_profit', [2, 3, 4]);
  setLvs('renri_ex_pond', [3, 2, 3]);

  const Q = '次の問いに答えなさい。';
  const SOLVE = '次の連立方程式を解きなさい。';
  /* a1x+b1y=c1, a2x+b2y=c2 を分数で解く（検算用。係数の行列式が 0 なら例外） */
  const sv2 = (a1, b1, c1, a2, b2, c2) => {
    const D = F(a1).mul(b2).sub(F(a2).mul(b1));
    if (D.n === 0) throw new Error('解が 1 つに決まらない');
    return [F(c1).mul(b2).sub(F(c2).mul(b1)).div(D), F(a1).mul(c2).sub(F(a2).mul(c1)).div(D)];
  };
  const chk2 = (e, x, y, msg) => { const s = sv2(e[0], e[1], e[2], e[3], e[4], e[5]); chkEq(s[0], x, msg); chkEq(s[1], y, msg); };
  const sys = (e1, e2) => `\\sys{${e1}}{${e2}}`;
  const eq = (a, b, c) => c2Eq(a, b, c);
  const dec = (f) => decStr(F(f));
  /* 係数つきの項：co は先頭（1 → y，-1 → -y），sg は 2 項目から（符号つき） */
  const co = (k, v) => (k === 1 ? v : k === -1 ? '-' + v : k + v);
  const sg = (k, v) => (k < 0 ? '-' : '+') + (Math.abs(k) === 1 ? v : Math.abs(k) + v);
  /* 先頭の係数が負なら両辺に -1 をかけて表す */
  const nq = (a, b, c) => (a < 0 || (a === 0 && b < 0) ? eq(-a, -b, -c) : eq(a, b, c));

  /* ================================================================
     基本（level 1）
     ================================================================ */

  /* ---- 2元1次方程式の自然数の解 ---- */
  T({ id: 'renri_x_natsol', unit: 'renri', level: 1, sub: 'toku', name: '2元1次方程式の自然数の解をすべて求める',
    kw: '2元1次方程式 解 自然数 すべて 組 表', instr: Q, grid: 1, sp: 14, pts: 4,
    gen(r) {
      const o = tryUntil(() => {
        const a = r.int(1, 4), b = r.int(1, 5), c = r.int(9, 32), sols = [];
        for (let x = 1; x <= c; x++) for (let y = 1; y <= c; y++) if (a * x + b * y === c) sols.push([x, y]);
        return { a, b, c, sols };
      }, (z) => z.a !== z.b && gcd(z.a, z.b) === 1 && z.sols.length >= 2 && z.sols.length <= 5);
      const { a, b, c, sols } = o;
      sols.forEach(([x, y]) => chkEq(a * x + b * y, c, 'natsol'));
      return { q: `2元1次方程式 $${eq(a, b, c)}$ の解のうち，$x$，$y$ の値がどちらも自然数であるものを，すべて求めなさい。`,
        a: sols.map(([x, y]) => `$x=${x}$，$y=${y}$`).join('　／　') + `（全部で ${sols.length} 組）`,
        e: (() => {
          /* 係数の大きい方の文字に 1，2，3，… を代入する（調べる回数が少なくなる） */
          const byX = a >= b, t = byX ? 'x' : 'y', u = byX ? 'y' : 'x', ct = byX ? a : b, cu = byX ? b : a, items = [];
          for (let v = 1; ct * v < c; v++) { const w = F(c - ct * v, cu); items.push(`$${t}=${v}$ のとき $${u}=${tx(w)}$${w.isInt ? '（○）' : ''}`); }
          const lines = []; for (let i = 0; i < items.length; i += 3) lines.push(items.slice(i, i + 3).join('，'));
          return `【考え方】$${eq(a, b, c)}$ を $${co(cu, u)}=${polyTx([[-ct, t]], c)}$ と変形し，$${t}$ に 1，2，3，… を代入して，$${u}$ も自然数になるものを探す（$${u}$ が 0 以下になる前まで調べる）。\n${lines.join('\n')}\nよって ${sols.map(([x, y]) => `$x=${x}$，$y=${y}$`).join('　／　')}（全部で ${sols.length} 組）` +
            (cu === 1 ? '' : '\n【注意】$' + u + '$ が分数や小数になるものは，自然数ではないので解にならない。');
        })() };
    } });

  /* ---- 数量の関係を連立方程式に表す（立式だけ） ---- */
  const BUY2 = [
    { A: 'パン', ua: '個', B: 'ジュース', ub: '本', lo: 8, hi: 25 },
    { A: 'ノート', ua: '冊', B: 'ボールペン', ub: '本', lo: 8, hi: 25 },
    { A: 'ケーキ', ua: '個', B: 'プリン', ub: '個', lo: 15, hi: 40 },
    { A: 'りんご', ua: '個', B: 'もも', ub: '個', lo: 8, hi: 30 },
  ];
  const SAME = [['ケーキ', 'プリン', '個'], ['りんご', 'なし', '個'], ['鉛筆', 'ボールペン', '本'], ['おにぎり', 'サンドイッチ', '個']];
  T({ id: 'renri_x_siki', unit: 'renri', level: 1, sub: 'riyo', name: '数量の関係を連立方程式に表す（立式）',
    kw: '連立方程式 立式 数量の関係 表す 文章題 つくる', instr: Q, grid: 1, sp: 16, pts: 4,
    gen(r) {
      const kind = r.pick(['buy2', 'total', 'time', 'num']);
      const note = '（同じ関係を表していれば，式の形がちがっていてもよい）';
      if (kind === 'buy2') {
        const it = r.pick(BUY2);
        const z = tryUntil(() => ({ p: r.int(it.lo, it.hi) * 10, q: r.int(it.lo, it.hi) * 10, a1: r.int(1, 5), b1: r.int(1, 5), a2: r.int(1, 5), b2: r.int(1, 5) }),
          (v) => v.p !== v.q && v.a1 * v.b2 !== v.a2 * v.b1 && v.a1 !== v.a2);
        const T1 = z.a1 * z.p + z.b1 * z.q, T2 = z.a2 * z.p + z.b2 * z.q;
        chk2([z.a1, z.b1, T1, z.a2, z.b2, T2], z.p, z.q, 'siki buy2');
        return { q: `${it.A} 1 ${it.ua}の値段を $x$ 円，${it.B} 1 ${it.ub}の値段を $y$ 円とします。${it.A} ${z.a1} ${it.ua}と${it.B} ${z.b1} ${it.ub}の代金の合計は ${T1} 円，${it.A} ${z.a2} ${it.ua}と${it.B} ${z.b2} ${it.ub}の代金の合計は ${T2} 円です。この数量の関係を，$x$，$y$ についての連立方程式に表しなさい。`,
          a: `$${sys(eq(z.a1, z.b1, T1), eq(z.a2, z.b2, T2))}$${note}`,
          e: `【考え方】代金＝値段×個数（本数・冊数）で，2 通りの買い方をそれぞれ式に表す。\n${it.A} ${z.a1} ${it.ua}と${it.B} ${z.b1} ${it.ub}の代金の合計：$${eq(z.a1, z.b1, T1)}$\n${it.A} ${z.a2} ${it.ua}と${it.B} ${z.b2} ${it.ub}の代金の合計：$${eq(z.a2, z.b2, T2)}$\nよって $${sys(eq(z.a1, z.b1, T1), eq(z.a2, z.b2, T2))}$` };
      }
      if (kind === 'total') {
        const it = r.pick(SAME);
        const z = tryUntil(() => ({ p: r.int(8, 25) * 10, q: r.int(8, 25) * 10, x: r.int(2, 12), y: r.int(2, 12) }), (v) => v.p !== v.q);
        const n = z.x + z.y, Tt = z.p * z.x + z.q * z.y;
        chk2([1, 1, n, z.p, z.q, Tt], z.x, z.y, 'siki total');
        return { q: `1 ${it[2]} ${z.p} 円の${it[0]}と 1 ${it[2]} ${z.q} 円の${it[1]}を，合わせて ${n} ${it[2]}買ったところ，代金の合計は ${Tt} 円でした。${it[0]}を $x$ ${it[2]}，${it[1]}を $y$ ${it[2]}買ったとして，この数量の関係を連立方程式に表しなさい。`,
          a: `$${sys(`x+y=${n}`, eq(z.p, z.q, Tt))}$${note}`,
          e: `【考え方】個数の関係と代金の関係を，それぞれ式に表す。\n個数の関係：合わせて ${n} ${it[2]}だから $x+y=${n}$\n代金の関係：（${it[0]}の代金）＋（${it[1]}の代金）＝${Tt} 円で，代金＝値段×個数 だから $${eq(z.p, z.q, Tt)}$\nよって $${sys(`x+y=${n}`, eq(z.p, z.q, Tt))}$` };
      }
      if (kind === 'time') {
        const z = tryUntil(() => ({ a: r.pick([50, 60, 70, 80]), b: r.pick([120, 150, 160, 180, 200]), x: r.int(4, 20), y: r.int(3, 12) }), (v) => v.x !== v.y);
        const t = z.x + z.y, D = z.a * z.x + z.b * z.y;
        chk2([1, 1, t, z.a, z.b, D], z.x, z.y, 'siki time');
        return { q: `家から ${D} m はなれた図書館まで行くのに，はじめは分速 ${z.a} m で歩き，途中から分速 ${z.b} m で走ったところ，全体で ${t} 分かかりました。歩いた時間を $x$ 分，走った時間を $y$ 分として，この数量の関係を連立方程式に表しなさい。`,
          a: `$${sys(`x+y=${t}`, eq(z.a, z.b, D))}$（道のり＝速さ×時間）${note}`,
          e: `【考え方】時間の関係と道のりの関係を，それぞれ式に表す。道のり＝速さ×時間。\n時間の関係：歩いた時間と走った時間の合計が ${t} 分だから $x+y=${t}$\n道のりの関係：歩いた道のりは $${z.a}x$ m，走った道のりは $${z.b}y$ m で，合計が ${D} m だから $${eq(z.a, z.b, D)}$\nよって $${sys(`x+y=${t}`, eq(z.a, z.b, D))}$` };
      }
      const z = tryUntil(() => ({ x: r.int(5, 40), d: r.int(2, 15), m: r.int(2, 5), n: r.int(2, 5) }), (v) => v.m !== v.n && v.x - v.d > 0);
      const y = z.x - z.d, S = z.m * z.x + z.n * y;
      chk2([1, -1, z.d, z.m, z.n, S], z.x, y, 'siki num');
      return { q: `2 つの数 $x$，$y$ があります。$x$ は $y$ より ${z.d} 大きく，$x$ の ${z.m} 倍と $y$ の ${z.n} 倍の和は ${S} です。この数量の関係を連立方程式に表しなさい。`,
        a: `$${sys(`x-y=${z.d}`, eq(z.m, z.n, S))}$${note}`,
        e: `【考え方】2 つの条件を，それぞれ $x$，$y$ の式に表す。\n「$x$ は $y$ より ${z.d} 大きい」から $x-y=${z.d}$ （$x=y+${z.d}$ でもよい）\n「$x$ の ${z.m} 倍と $y$ の ${z.n} 倍の和は ${S}」から $${eq(z.m, z.n, S)}$\nよって $${sys(`x-y=${z.d}`, eq(z.m, z.n, S))}$` };
    } });

  /* ================================================================
     標準（level 2）
     ================================================================ */

  /* ---- 移項して整理してから解く ---- */
  T({ id: 'renri_x_seiri', unit: 'renri', level: 2, sub: 'iroiro', name: '移項して整理してから解く連立方程式',
    kw: '連立方程式 移項 整理 両辺に文字 ax+by=c の形', instr: SOLVE, grid: 2, sp: 24, pts: 5,
    gen(r) {
      const kind = r.pick(['same', 'mult', 'free']);
      let z = null;
      /* 整理した式 αx+βy=γ を，L=R の形に分ける（R に文字の項を必ず入れる） */
      const split = (al, be, ga) => tryUntil(() => {
        const Rx = r.chance(0.6) ? r.nz(-5, 5) : 0, Ry = Rx === 0 || r.chance(0.4) ? r.nz(-5, 5) : 0, Rc = r.chance(0.7) ? ga : r.nz(-9, 9);
        const L = pSum(pm(al + Rx, 'x'), pm(be + Ry, 'y'), pm(-ga + Rc, '')), R = pSum(pm(Rx, 'x'), pm(Ry, 'y'), pm(Rc, ''));
        return { L, R };
      }, (v) => {
        const nv = (p) => (p.has('x') ? 1 : 0) + (p.has('y') ? 1 : 0);
        const big = [v.L, v.R].some((p) => ['x', 'y'].some((k) => p.has(k) && Math.abs(p.get(k).n) > 9) || (p.has('') && Math.abs(p.get('').n) > 40));
        const lead = (p) => [...pTerms(p)][0][1].n > 0;
        return nv(v.L) >= 1 && nv(v.R) >= 1 && v.L.size + v.R.size <= 4 && v.R.size <= 2 && lead(v.L) && lead(v.R) && !big;
      });
      const { s1, s2 } = tryUntil(() => { z = c2SysGen(r, kind); return { s1: split(z.a1, z.b1, z.c1), s2: split(z.a2, z.b2, z.c2) }; }, () => true, 100);
      [s1, s2].forEach((s) => chkEq(pEval(s.L, { x: z.x, y: z.y }), pEval(s.R, { x: z.x, y: z.y }), 'seiri'));
      chk2([z.a1, z.b1, z.c1, z.a2, z.b2, z.c2], z.x, z.y, 'seiri');
      return { q: `$${sys(`${pTx(s1.L)}=${pTx(s1.R)}`, `${pTx(s2.L)}=${pTx(s2.R)}`)}$`,
        a: c2Ans(z.x, z.y),
        e: (() => {
          const fl = (a, b, c) => (a < 0 || (a === 0 && b < 0) ? [-a, -b, -c] : [a, b, c]), n1 = fl(z.a1, z.b1, z.c1), n2 = fl(z.a2, z.b2, z.c2);
          return `【考え方】文字の項を左辺に，数の項を右辺に移項して，$ax+by=c$ の形に整理してから解く。\n移項して整理すると $${sys(eq(...n1), eq(...n2))}$\n${c2Solve(...n1, ...n2, z.x, z.y)}\nよって ${c2Ans(z.x, z.y)}\n【注意】移項するときは，項の符号が変わる。`;
        })() };
    } });

  /* ---- 2 通りの買い方から 1 個の値段を求める ---- */
  const ADULT = { A: '大人', ua: '人', B: '子ども', ub: '人', lo: 20, hi: 120 };
  T({ id: 'renri_x_buy2', unit: 'renri', level: 2, sub: 'riyo', name: '連立方程式の利用（2 通りの買い方と 1 個の値段）',
    kw: '連立方程式 文章題 代金 値段 2通り 買い方 入館料 大人 子ども', instr: Q, grid: 1, sp: 24, pts: 5,
    gen(r) {
      const it = r.chance(0.25) ? ADULT : r.pick(BUY2);
      const z = tryUntil(() => ({ p: r.int(it.lo, it.hi) * 10, q: r.int(it.lo, it.hi) * 10, a1: r.int(1, 5), b1: r.int(1, 5), a2: r.int(1, 5), b2: r.int(1, 5) }),
        (v) => v.p !== v.q && v.a1 * v.b2 !== v.a2 * v.b1 && v.a1 !== v.a2 && v.b1 !== v.b2 && (it !== ADULT || v.p > v.q));
      const T1 = z.a1 * z.p + z.b1 * z.q, T2 = z.a2 * z.p + z.b2 * z.q;
      chk2([z.a1, z.b1, T1, z.a2, z.b2, T2], z.p, z.q, 'buy2');
      const s = (ua, ub) => (it === ADULT
        ? [`ある美術館の入館料は，大人 ${z.a1} 人と子ども ${z.b1} 人では ${T1} 円，大人 ${z.a2} 人と子ども ${z.b2} 人では ${T2} 円です。大人 1 人と子ども 1 人の入館料を，それぞれ求めなさい。`, `大人 1 人の入館料を $x$ 円，子ども 1 人の入館料を $y$ 円`]
        : [`${it.A} ${z.a1} ${ua}と${it.B} ${z.b1} ${ub}を買うと，代金の合計は ${T1} 円です。また，${it.A} ${z.a2} ${ua}と${it.B} ${z.b2} ${ub}を買うと，代金の合計は ${T2} 円です。${it.A} 1 ${ua}と${it.B} 1 ${ub}の値段を，それぞれ求めなさい。`, `${it.A} 1 ${ua}の値段を $x$ 円，${it.B} 1 ${ub}の値段を $y$ 円`]);
      const [qq, def] = s(it.ua, it.ub);
      return { q: qq, a: `${it.A} ${z.p} 円，${it.B} ${z.q} 円`,
        e: `【考え方】求める値段を文字でおいて，2 通りの買い方を代金の関係として式に表す。\n${def}とすると，代金＝値段×個数 だから $${sys(eq(z.a1, z.b1, T1), eq(z.a2, z.b2, T2))}$\n${c2Solve(z.a1, z.b1, T1, z.a2, z.b2, T2, z.p, z.q)}\n値段は正の数だから問題に合う。\nよって ${it.A} ${z.p} 円，${it.B} ${z.q} 円` };
    } });

  /* ---- 大小 2 つの自然数 ---- */
  T({ id: 'renri_x_twonum', unit: 'renri', level: 2, sub: 'riyo', name: '連立方程式の利用（大小 2 つの自然数）',
    kw: '連立方程式 文章題 2つの数 自然数 和 差 何倍', instr: Q, grid: 1, sp: 22, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const y = r.int(3, 30), x = y + r.int(2, 30), m = r.int(2, 4), n = r.int(2, 5), f = r.pick(['f1', 'f2', 'f3']), c1 = r.pick(['sum', 'sum', 'diff']);
        let k, txt, e2;
        if (f === 'f1') { k = m * x - n * y; txt = `大きい方の数の ${m} 倍から小さい方の数の ${n} 倍をひくと，${k} になります`; e2 = [m, -n, k]; }
        else if (f === 'f2') { k = n * y - x; txt = `小さい方の数の ${n} 倍は，大きい方の数より ${k} 大きくなります`; e2 = [-1, n, k]; }
        else { k = n * y - m * x; txt = `大きい方の数の ${m} 倍は，小さい方の数の ${n} 倍より ${k} 小さくなります`; e2 = [-m, n, k]; }
        const e1 = c1 === 'sum' ? [1, 1, x + y] : [1, -1, x - y];
        return { x, y, k, txt, e1, e2, c1 };
      }, (z) => z.k > 0 && z.e1[0] * z.e2[1] - z.e2[0] * z.e1[1] !== 0);
      const { x, y, txt, e1, e2, c1 } = o;
      chk2([...e1, ...e2], x, y, 'twonum');
      const E2 = eq(e2[0], e2[1], e2[2]);
      return { q: `大小 2 つの自然数があります。2 つの数の${c1 === 'sum' ? `和は ${x + y}` : `差は ${x - y}`} で，${txt}。2 つの自然数を求めなさい。`,
        a: `大きい方の数 ${x}，小さい方の数 ${y}`,
        e: `【考え方】大きい方の数を $x$，小さい方の数を $y$ とおいて，2 つの条件を式に表す。\n${c1 === 'sum' ? `和が ${x + y} だから $x+y=${x + y}$` : `差が ${x - y} だから $x-y=${x - y}$`}\nもう 1 つの条件から $${E2}$\nよって $${sys(c1 === 'sum' ? `x+y=${x + y}` : `x-y=${x - y}`, E2)}$\n${c2Solve(e1[0], e1[1], e1[2], e2[0], e2[1], e2[2], x, y)}\n$x$，$y$ は自然数で $x>y$ だから，問題に合う。\nよって 大きい方の数 ${x}，小さい方の数 ${y}` };
    } });

  /* ================================================================
     応用（level 3）：小問
     ================================================================ */

  /* ---- 過不足（長いす・部屋・ボート） ---- */
  const KABU = [
    { who: '生徒', thing: '長いす', u: '脚', intro: '何人かの生徒が長いすに座ります。', v: '座', vn: '座れません', unused: (e) => `${e} 脚の長いすがまったく使われずに残り`, per: '1 脚に' },
    { who: '生徒', thing: '部屋', u: '部屋', intro: '合宿で，何人かの生徒が部屋に分かれて泊まります。', v: '泊ま', vn: '泊まれません', unused: (e) => `だれも泊まらない部屋が ${e} 部屋でき`, per: '1 部屋に' },
    { who: '参加者', thing: 'ボート', u: 'そう', intro: '何人かの参加者が，ボートに分かれて乗ります。', v: '乗', vn: '乗れません', unused: (e) => `だれも乗らないボートが ${e} そうでき`, per: '1 そうに' },
  ];
  T({ id: 'renri_x_kabusoku', unit: 'renri', level: 3, sub: 'riyo', name: '連立方程式の利用（過不足：長いす・部屋に分かれる）',
    kw: '連立方程式 文章題 過不足 長いす 部屋 余る たりない 人数', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const s = r.pick(KABU);
      const o = tryUntil(() => {
        const a = r.int(3, 6), c = a + r.int(1, 2), x = r.int(8, 25), e = r.int(1, 3), b = (c - a) * x - c * e;
        return { a, c, x, e, b, y: a * x + b };
      }, (z) => z.b >= 2 && z.b <= 24 && z.b !== z.a && z.y <= 160);
      const { a, c, x, e, b, y } = o;
      chkEq(c * (x - e), y, 'kabusoku');
      chk2([a, -1, -b, c, -1, c * e], x, y, 'kabusoku');
      const vt = { '座': ['座ると', '座りました'], '泊ま': ['泊まると', '泊まりました'], '乗': ['乗ると', '乗りました'] }[s.v];
      return { q: `${s.intro}${s.per} ${a} 人ずつ${vt[0]}，${b} 人が${s.vn}。また，${s.per} ${c} 人ずつ${vt[0]}，${s.unused(e)}，ほかの${s.thing}にはすべて ${c} 人ずつ${vt[1]}。${s.thing}の数と${s.who}の人数を，それぞれ求めなさい。`,
        a: `${s.thing}の数 ${x} ${s.u}，${s.who}の人数 ${y} 人`,
        e: `【考え方】${s.who}の人数 $y$ を 2 通りに表して，等しいとおく。\n${s.thing}の数を $x$ ${s.u}，${s.who}の人数を $y$ 人とする。\n${a} 人ずつだと ${b} 人があまるから $y=${a}x+${b}$，${c} 人ずつだと ${e} ${s.u}が使われず，使った${s.thing}は $(x-${e})$ ${s.u}だから $y=${c}(x-${e})$\n右辺どうしを等しいとおくと $${a}x+${b}=${c}(x-${e})$ より $${a}x+${b}=${c}x-${c * e}$\n移項して整理すると ${c2Fin(a - c, 'x', -(c * e + b), x)}\n$x=${x}$ を $y=${a}x+${b}$ に代入すると $y=${a}\\times ${x}+${b}=${y}$\n$x-${e}=${x - e}$ は 0 以上で，問題に合う。\nよって ${s.thing}の数 ${x} ${s.u}，${s.who}の人数 ${y} 人` };
    } });

  /* ---- 峠をこえて往復する（上り坂と下り坂） ---- */
  T({ id: 'renri_x_hill', unit: 'renri', level: 3, sub: 'riyo', name: '連立方程式の利用（上り坂と下り坂を往復する）',
    kw: '連立方程式 文章題 速さ 上り坂 下り坂 峠 往復 道のり 時間', instr: Q, grid: 1, sp: 28, pts: 6,
    gen(r) {
      const o = tryUntil(() => {
        const u = r.pick([40, 50, 60]), v = r.pick([60, 70, 75, 80, 90]), x = r.int(6, 36) * 100, y = r.int(6, 36) * 100;
        return { u, v, x, y, t1: F(x, u).add(F(y, v)), t2: F(y, u).add(F(x, v)) };
      }, (z) => z.v > z.u && z.x !== z.y && z.t1.isInt && z.t2.isInt && z.t1.v <= 120 && z.t2.v <= 120, 3000);
      const { u, v, x, y, t1, t2 } = o;
      chk2([F(1, u), F(1, v), t1, F(1, v), F(1, u), t2], x, y, 'hill');
      return { q: `A 町から峠をこえて B 町まで行く道があり，A 町から峠までは上り坂，峠から B 町までは下り坂です。この道を，上り坂は分速 ${u} m，下り坂は分速 ${v} m で歩くと，A 町から B 町まで行くのに ${t1.v} 分，B 町から A 町までもどるのに ${t2.v} 分かかります。A 町から峠までの道のりと，峠から B 町までの道のりを，それぞれ求めなさい。`,
        a: `A 町から峠まで ${x} m，峠から B 町まで ${y} m`,
        e: (() => {
          const Lc = lcm(u, v);
          return `【考え方】時間＝道のり÷速さ で，行きと帰りの時間をそれぞれ式に表す。帰りは上り坂と下り坂が入れかわる。\nA 町から峠までを $x$ m，峠から B 町までを $y$ m とする。\n行き：上り坂 $x$ m，下り坂 $y$ m だから $\\frac{x}{${u}}+\\frac{y}{${v}}=${t1.v}$\n帰り：上り坂 $y$ m，下り坂 $x$ m だから $\\frac{y}{${u}}+\\frac{x}{${v}}=${t2.v}$\n両辺に ${u} と ${v} の最小公倍数 ${Lc} をかけて分母をはらうと $${sys(c2Lin(Lc / u, Lc / v, Lc * t1.v), c2Lin(Lc / v, Lc / u, Lc * t2.v))}$\n${c2Solve(Lc / u, Lc / v, Lc * t1.v, Lc / v, Lc / u, Lc * t2.v, x, y)}\nよって A 町から峠まで ${x} m，峠から B 町まで ${y} m`;
        })() };
    } });

  /* ---- 定価の割引き・利益の見込み ---- */
  const GOODS = [['シャツ', 'ズボン'], ['ぼうし', 'くつ'], ['かばん', 'さいふ'], ['セーター', 'マフラー']];
  T({ id: 'renri_x_teika', unit: 'renri', level: 3, sub: 'riyo', name: '連立方程式の利用（定価の割引き・利益を見込んだ定価）',
    kw: '連立方程式 文章題 定価 割引き 仕入れ値 利益 割 パーセント', instr: Q, grid: 1, sp: 28, pts: 6,
    gen(r) {
      const g = r.pick(GOODS), mode = r.pick(['off', 'off', 'gain']), pct = r.chance(0.5);
      const o = tryUntil(() => ({ x: r.int(10, 60) * 100, y: r.int(10, 60) * 100, a: r.int(1, 4), b: r.int(1, 4) }), (z) => z.x !== z.y && z.a !== z.b);
      const { x, y, a, b } = o;
      const rt = (k) => (pct ? `${k * 10}％` : `${k} 割`);
      if (mode === 'off') {
        const P = x + y, Qv = (x * (10 - a)) / 10 + (y * (10 - b)) / 10;
        chk2([1, 1, P, F(10 - a, 10), F(10 - b, 10), Qv], x, y, 'teika off');
        return { q: `定価の合計が ${P} 円の${g[0]}と${g[1]}を，${g[0]}は定価の ${rt(a)}引き，${g[1]}は定価の ${rt(b)}引きで買ったところ，代金の合計は ${Qv} 円になりました。${g[0]}と${g[1]}の定価を，それぞれ求めなさい。`,
          a: `${g[0]} ${x} 円，${g[1]} ${y} 円`,
          e: `【考え方】定価の合計の関係と，代金の合計の関係から 2 つの式をつくる。${rt(a)}引きで買うと，代金は定価の ${dec(F(10 - a, 10))} 倍になる。\n${g[0]}の定価を $x$ 円，${g[1]}の定価を $y$ 円とすると，$${sys(`x+y=${P}`, `${dec(F(10 - a, 10))}x+${dec(F(10 - b, 10))}y=${Qv}`)}$\n下の式の両辺を 10 倍して小数をなくすと $${sys(`x+y=${P}`, eq(10 - a, 10 - b, 10 * Qv))}$\n${c2Solve(1, 1, P, 10 - a, 10 - b, 10 * Qv, x, y)}\n定価は正の数だから問題に合う。\nよって ${g[0]} ${x} 円，${g[1]} ${y} 円` };
      }
      const C = x + y, R = (x * (10 + a)) / 10 + (y * (10 + b)) / 10;
      chk2([1, 1, C, F(10 + a, 10), F(10 + b, 10), R], x, y, 'teika gain');
      return { q: `ある店で，${g[0]}と${g[1]}を 1 つずつ仕入れました。仕入れ値の合計は ${C} 円でした。${g[0]}には仕入れ値の ${rt(a)}，${g[1]}には仕入れ値の ${rt(b)}の利益を見込んで定価をつけたところ，定価の合計は ${R} 円になりました。${g[0]}と${g[1]}の仕入れ値を，それぞれ求めなさい。`,
        a: `${g[0]} ${x} 円，${g[1]} ${y} 円`,
        e: `【考え方】仕入れ値の合計の関係と，定価の合計の関係から 2 つの式をつくる。${rt(a)}の利益を見込んだ定価は，仕入れ値の ${dec(F(10 + a, 10))} 倍になる。\n${g[0]}の仕入れ値を $x$ 円，${g[1]}の仕入れ値を $y$ 円とすると，$${sys(`x+y=${C}`, `${dec(F(10 + a, 10))}x+${dec(F(10 + b, 10))}y=${R}`)}$\n下の式の両辺を 10 倍して小数をなくすと $${sys(`x+y=${C}`, eq(10 + a, 10 + b, 10 * R))}$\n${c2Solve(1, 1, C, 10 + a, 10 + b, 10 * R, x, y)}\n仕入れ値は正の数だから問題に合う。\nよって ${g[0]} ${x} 円，${g[1]} ${y} 円` };
    } });

  /* ---- じゃんけんで階段を上り下りする ---- */
  T({ id: 'renri_x_janken', unit: 'renri', level: 3, sub: 'riyo', name: '連立方程式の利用（じゃんけんで階段を上り下り）',
    kw: '連立方程式 文章題 じゃんけん 階段 勝つ 負ける 回数 正負', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const o = tryUntil(() => { const a = r.int(2, 5), b = r.int(1, 3), x = r.int(3, 16), y = r.int(3, 16); return { a, b, x, y, PA: a * x - b * y, PB: a * y - b * x }; },
        (z) => z.a > z.b && z.x !== z.y && z.PA !== 0 && z.PB !== 0 && z.x + z.y <= 25);
      const { a, b, x, y, PA, PB } = o;
      chk2([a, -b, PA, -b, a, PB], x, y, 'janken');
      const pos = (P) => (P > 0 ? `${P} 段上` : `${-P} 段下`);
      return { q: `A さんと B さんの 2 人が，階段の同じ段から，たがいに相手とだけじゃんけんをします。じゃんけんに勝った人は ${a} 段上がり，負けた人は ${b} 段下がります（あいこは回数に数えません）。何回かじゃんけんをしたところ，A さんははじめの段より ${pos(PA)}に，B さんははじめの段より ${pos(PB)}にいました。A さんが勝った回数と負けた回数を，それぞれ求めなさい。`,
        a: `勝った回数 ${x} 回，負けた回数 ${y} 回`,
        e: `【考え方】上がる向きを正として，A さん，B さんの動いた段数をそれぞれ式に表す。A さんが勝つと B さんは負け，A さんが負けると B さんは勝つ。\nA さんが勝った回数を $x$ 回，負けた回数を $y$ 回とすると，B さんは $y$ 回勝って $x$ 回負けたことになる。\nA さん：$${a}x$ 段上がり $${b === 1 ? '' : b}y$ 段下がったから $${eq(a, -b, PA)}$\nB さん：$${a}y$ 段上がり $${b === 1 ? '' : b}x$ 段下がったから $${eq(-b, a, PB)}$\n${c2Solve(a, -b, PA, -b, a, PB, x, y)}\n$x$，$y$ は 0 以上の整数だから問題に合う。\nよって 勝った回数 ${x} 回，負けた回数 ${y} 回` };
    } });

  /* ---- わり算の商と余り ---- */
  T({ id: 'renri_x_seisu', unit: 'renri', level: 3, sub: 'riyo', name: '連立方程式の利用（わり算の商と余り）',
    kw: '連立方程式 文章題 整数 自然数 わる 商 余り', instr: Q, grid: 1, sp: 24, pts: 6,
    gen(r) {
      const o = tryUntil(() => { const y = r.int(4, 25), q = r.int(2, 6), rr = r.int(1, 24); return { y, q, rr, x: q * y + rr, kind: r.pick(['sum', 'sum', 'diff']) }; }, (z) => z.rr < z.y && z.x <= 150);
      const { x, y, q, rr, kind } = o;
      const e1 = kind === 'sum' ? [1, 1, x + y] : [1, -1, x - y];
      chk2([...e1, 1, -q, rr], x, y, 'seisu');
      return { q: `大小 2 つの自然数があります。2 つの数の${kind === 'sum' ? `和は ${x + y}` : `差は ${x - y}`} です。また，大きい方の数を小さい方の数でわると，商が ${q} で余りが ${rr} になります。2 つの自然数を求めなさい。`,
        a: `大きい方の数 ${x}，小さい方の数 ${y}`,
        e: `【考え方】（わられる数）＝（わる数）×（商）＋（余り）を式に表す。\n大きい方の数を $x$，小さい方の数を $y$ とすると，$${sys(kind === 'sum' ? `x+y=${x + y}` : `x-y=${x - y}`, `x=${q}y+${rr}`)}$\n下の式を $x$，$y$ を左辺に移項して整理すると $${sys(eq(e1[0], e1[1], e1[2]), eq(1, -q, rr))}$\n${c2Solve(e1[0], e1[1], e1[2], 1, -q, rr, x, y)}\n余り ${rr} は，わる数 $y=${y}$ より小さいから問題に合う。\nよって 大きい方の数 ${x}，小さい方の数 ${y}` };
    } });

  /* ---- 同じ解をもつ 2 つの連立方程式 ---- */
  const PF = {
    'ax+by': (x, y) => [x, y], 'bx+ay': (x, y) => [y, x], 'ax-by': (x, y) => [x, -y], 'bx-ay': (x, y) => [-y, x],
  };
  T({ id: 'renri_x_samesol', unit: 'renri', level: 3, sub: 'iroiro', name: '同じ解をもつ 2 つの連立方程式（係数を求める）',
    kw: '連立方程式 同じ解 係数 a b 求める 組みかえる', instr: Q, grid: 1, sp: 26, pts: 6,
    gen(r) {
      const o = tryUntil(() => {
        const x = r.nz(-5, 5), y = r.nz(-5, 5), a = r.nz(-5, 5), b = r.nz(-5, 5), f = r.sample(Object.keys(PF), 2);
        const n1 = [r.int(1, 4), r.nz(-4, 4)], n2 = [r.int(1, 5), r.nz(-4, 4)], c1 = PF[f[0]](x, y), c2 = PF[f[1]](x, y);
        return { x, y, a, b, f, n1, n2, c1, c2 };
      }, (z) => z.a !== z.b && z.n1[0] * z.n2[1] - z.n2[0] * z.n1[1] !== 0 && z.c1[0] * z.c2[1] - z.c2[0] * z.c1[1] !== 0 && Math.abs(z.n1[0]) !== Math.abs(z.n2[0]));
      const { x, y, a, b, f, n1, n2, c1, c2 } = o;
      const r1 = n1[0] * x + n1[1] * y, r2 = n2[0] * x + n2[1] * y, k1 = c1[0] * a + c1[1] * b, k2 = c2[0] * a + c2[1] * b;
      chk2([n1[0], n1[1], r1, n2[0], n2[1], r2], x, y, 'samesol xy');
      chk2([c1[0], c1[1], k1, c2[0], c2[1], k2], a, b, 'samesol ab');
      const ab = (c, k) => `${pTx(pAdd(pm(c[0], 'a'), pm(c[1], 'b')))}=${k}`;
      return { q: `次の 2 つの連立方程式が同じ解をもつとき，$a$，$b$ の値を求めなさい。\n$${sys(`${f[0]}=${k1}`, eq(n1[0], n1[1], r1))}$　　$${sys(eq(n2[0], n2[1], r2), `${f[1]}=${k2}`)}$`,
        a: `$a=${a}$，$b=${b}$`,
        e: `【考え方】$a$，$b$ をふくまない 2 つの式から，共通の解 $x$，$y$ を求める。それを残りの 2 つの式に代入して，$a$，$b$ を求める。\n$a$，$b$ をふくまない式を組み合わせると $${sys(eq(n1[0], n1[1], r1), eq(n2[0], n2[1], r2))}$\nこれを解くと $x=${x}$，$y=${y}$\nこれを残りの 2 つの式に代入すると $${sys(ab(c1, k1), ab(c2, k2))}$\n${c2Solve(c1[0], c1[1], k1, c2[0], c2[1], k2, a, b, 'a', 'b')}\nよって $a=${a}$，$b=${b}$` };
    } });

  /* ================================================================
     応用（level 3）：大問
     ================================================================ */

  /* ---- 2 つの列車のすれちがいと追いこし ---- */
  T({ id: 'renri_x_b_trains', kind: 'block', unit: 'renri', level: 3, sub: 'riyo', name: '2 つの列車のすれちがいと追いこし',
    kw: '連立方程式 列車 すれちがう 追いこす 通過算 速さ 長さ 鉄橋',
    gen(r) {
      const o = tryUntil(() => {
        const x = r.int(16, 32), y = r.int(10, 26), Lp = r.int(10, 30) * 10, Lq = r.int(10, 30) * 10, M = r.int(20, 90) * 10, S = Lp + Lq;
        return { x, y, Lp, Lq, M, S, t1: S / (x + y), t2: S / (x - y), t3: (M + Lp) / x };
      }, (z) => z.x > z.y + 1 && Number.isInteger(z.t1) && Number.isInteger(z.t2) && Number.isInteger(z.t3) && z.t2 <= 150 && z.t1 >= 5 && z.Lp !== z.Lq, 20000);
      const { x, y, Lp, Lq, M, S, t1, t2, t3 } = o;
      chk2([t1, t1, S, t2, -t2, S], x, y, 'trains');
      chkEq(F(M + Lp, x), t3, 'trains t3');
      return {
        instr: `並んで走る 2 本の線路があり，長さ ${Lp} m の列車 P と，長さ ${Lq} m の列車 Q が，それぞれ一定の速さで走っています。P と Q が反対向きに走るとき，先頭どうしが出会ってから最後尾どうしがはなれるまでに ${t1} 秒かかりました。また，P と Q が同じ向きに走るとき，P の先頭が Q の最後尾に追いついてから，P の最後尾が Q の先頭をはなれるまでに ${t2} 秒かかりました。P の速さを秒速 $x$ m，Q の速さを秒速 $y$ m として，次の問いに答えなさい。`,
        items: [
          { q: 'P と Q が反対向きに走るとき，先頭どうしが出会ってから最後尾どうしがはなれるまでに，P と Q が進む道のりの和は何 m ですか。', a: `${S} m`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】反対向きにすれちがうとき，先頭どうしが出会ってから最後尾どうしがはなれるまでに，P と Q が進む道のりの和は，2 つの列車の長さの和になる。\n$${Lp}+${Lq}=${S}$（m）\nよって ${S} m` },
          { q: '$x$，$y$ についての連立方程式をつくり，P と Q の速さをそれぞれ求めなさい。', a: `$${sys(`${t1}x+${t1}y=${S}`, `${t2}x-${t2}y=${S}`)}$　P 秒速 ${x} m，Q 秒速 ${y} m`, sp: 22, pts: 6, lv: 3,
            e: `【考え方】道のり＝速さ×時間 を使う。反対向きのときは進む道のりの和が ${S} m，同じ向きのときは進む道のりの差が ${S} m になる。\n反対向き：$${t1}x+${t1}y=${S}$，同じ向き：$${t2}x-${t2}y=${S}$ だから $${sys(`${t1}x+${t1}y=${S}`, `${t2}x-${t2}y=${S}`)}$\n上の式の両辺を ${t1} で，下の式の両辺を ${t2} でわると $${sys(`x+y=${x + y}`, `x-y=${x - y}`)}$\n${c2Solve(1, 1, x + y, 1, -1, x - y, x, y)}\nよって P 秒速 ${x} m，Q 秒速 ${y} m` },
          { q: `列車 P が，長さ ${M} m の鉄橋を渡り始めてから渡り終わるまでに，何秒かかりますか。`, a: `${t3} 秒`, sp: 14, pts: 5, lv: 3,
            e: `【考え方】P が鉄橋を渡り始めてから渡り終わるまでに進む道のりは，（鉄橋の長さ）＋（P の長さ）。\n$${M}+${Lp}=${M + Lp}$（m）を，前の問いで求めた秒速 ${x} m で進むから，時間＝道のり÷速さ より $${M + Lp}\\div ${x}=${t3}$（秒）\nよって ${t3} 秒` },
        ],
      };
    } });

  /* ---- 2 本の管で水そうに水を入れる ---- */
  T({ id: 'renri_x_b_tank', kind: 'block', unit: 'renri', level: 3, sub: 'riyo', name: '2 本の管で水そうに水を入れる（仕事）',
    kw: '連立方程式 水そう 管 毎分 満水 仕事 時間 文章題',
    gen(r) {
      const o = tryUntil(() => {
        const x = r.int(4, 25), y = r.int(4, 25), t1 = r.int(8, 30), V = t1 * (x + y), s = r.int(3, 40), u = (V - s * x) / y, w = r.int(3, 40);
        const Tt = w + (V - w * x) / (x + y);
        return { x, y, t1, V, s, u, w, Tt };
      }, (z) => z.x !== z.y && z.V <= 900 && z.V % 10 === 0 && Number.isInteger(z.u) && z.u > 2 && z.s !== z.t1 && z.u !== z.t1 && z.s !== z.u && Number.isInteger(z.Tt) && z.w * z.x < z.V && z.w !== z.s && z.Tt > z.w + 1, 20000);
      const { x, y, t1, V, s, u, w, Tt } = o;
      chk2([t1, t1, V, s, u, V], x, y, 'tank');
      chkEq(w * x + (Tt - w) * (x + y), V, 'tank Tt');
      return {
        instr: `容積が ${V} L の水そうに，A，B 2 本の管で水を入れます。空の水そうに，A 管と B 管を同時に使って水を入れると，${t1} 分で満水になります。また，空の水そうに，はじめに A 管だけで ${s} 分間水を入れ，続けて B 管だけで ${u} 分間水を入れても，ちょうど満水になります。A 管からは毎分 $x$ L，B 管からは毎分 $y$ L の水が出るものとして，次の問いに答えなさい。`,
        items: [
          { q: 'A 管と B 管を同時に使うと，1 分間に何 L の水が入りますか。', a: `${x + y} L`, sp: 10, pts: 4, lv: 2,
            e: `【考え方】（1 分間に入る水の量）＝（水の量）÷（時間）。\nA 管と B 管を同時に使うと，${t1} 分で ${V} L 入るから，$${V}\\div ${t1}=${x + y}$（L）\nよって ${x + y} L` },
          { q: '$x$，$y$ の値を求めなさい。', a: `$x=${x}$，$y=${y}$`, sp: 20, pts: 6, lv: 3,
            e: `【考え方】同時に使う場合と，順に使う場合の水の量から 2 つの式をつくる。水の量＝毎分の水の量×時間。\n同時に使う場合：1 分間に $(x+y)$ L 入るから，前の問いより $x+y=${x + y}$\n順に使う場合：A 管で ${s} 分，B 管で ${u} 分入れて ${V} L だから $${eq(s, u, V)}$\nよって $${sys(`x+y=${x + y}`, eq(s, u, V))}$\n${c2Solve(1, 1, x + y, s, u, V, x, y)}\nよって $x=${x}$，$y=${y}$` },
          { q: `空の水そうに，はじめに A 管だけで ${w} 分間水を入れ，そのあと A 管と B 管の両方で水を入れました。水を入れ始めてから満水になるまでに，全部で何分かかりますか。`, a: `${Tt} 分`, sp: 18, pts: 5, lv: 3,
            e: `【考え方】A 管だけで入れた水の量を引いて，残りを両方の管で入れる時間を求める。\n前の問いより A 管は毎分 ${x} L，B 管は毎分 ${y} L。A 管だけで ${w} 分間に入る水は $${x}\\times ${w}=${x * w}$（L）\n残りは $${V}-${x * w}=${V - x * w}$（L）で，両方の管では毎分 ${x + y} L 入るから，$${V - x * w}\\div ${x + y}=${Tt - w}$（分）\n全部で $${w}+${Tt - w}=${Tt}$（分）\nよって ${Tt} 分` },
        ],
      };
    } });

  /* ================================================================
     入試（level 4）：小問
     ================================================================ */

  /* ---- 3 けたの自然数 ---- */
  const D3REL = [
    { t: '十の位の数は，百の位の数と一の位の数の和に等しくなっています', f: (a, c) => a + c, ex: 'x+y', s: [2, 2, 0], sum: 'x+(x+y)+y', ten: '10(x+y)' },
    { t: '十の位の数は，百の位の数の 2 倍になっています', f: (a) => 2 * a, ex: '2x', s: [3, 1, 0], sum: 'x+2x+y', ten: '20x' },
    { t: '十の位の数は，一の位の数より 1 大きくなっています', f: (a, c) => c + 1, ex: 'y+1', s: [1, 2, 1], sum: 'x+(y+1)+y', ten: '10(y+1)' },
    { t: '十の位の数は，一の位の数の 2 倍になっています', f: (a, c) => 2 * c, ex: '2y', s: [1, 3, 0], sum: 'x+2y+y', ten: '20y' },
  ];
  T({ id: 'renri_x_ex_digits3', unit: 'renri', level: 4, sub: 'nyushi', name: '3 けたの自然数（位の数の関係と入れかえ）',
    kw: '入試 連立方程式 3けた 自然数 百の位 一の位 入れかえる 各位の和', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const rel = r.pick(D3REL);
      const o = tryUntil(() => {
        const a = r.int(1, 9), c = r.int(1, 9), b = rel.f(a, c);
        return { a, b, c, S: a + b + c, D: 99 * (c - a) };
      }, (z) => z.b >= 0 && z.b <= 9 && z.a !== z.c && (() => {
        /* 条件に合う 3 けたの数が 1 つだけか，全部調べる */
        let n = 0;
        for (let A = 1; A <= 9; A++) for (let B = 0; B <= 9; B++) for (let C = 1; C <= 9; C++) if (B === rel.f(A, C) && A + B + C === z.S && 99 * (C - A) === z.D) n++;
        return n === 1;
      })());
      const { a, b, c, S, D } = o, N0 = 100 * a + 10 * b + c;
      const [cx, cy, k0] = rel.s;
      chk2([cx, cy, S - k0, 99, -99, -D], a, c, 'digits3');
      chkEq(cx * a + cy * c + k0, S, 'digits3 sum');
      const swapped = 100 * c + 10 * b + a;
      chkEq(swapped - N0, D, 'digits3 swap');
      return { q: `3 けたの自然数があります。この数の各位の数の和は ${S} で，${rel.t}。また，百の位の数と一の位の数を入れかえてできる 3 けたの数は，もとの数より ${Math.abs(D)} ${D > 0 ? '大きく' : '小さく'}なります。もとの自然数を求めなさい。`,
        a: `${N0}`,
        e: `【考え方】百の位の数を $x$，一の位の数を $y$ とおくと，十の位の数は $${rel.ex}$ と表せる。各位の和と，入れかえた数の関係から 2 つの式をつくる。\nもとの数は $100x+${rel.ten}+y$，入れかえた数は $100y+${rel.ten}+x$\n各位の和：$${rel.sum}=${S}$\n入れかえた数−もとの数：$(100y+x)-(100x+y)=${D}$（十の位の部分は同じだから消える）\n$99y-99x=${D}$ の両辺を $-99$ でわって $x-y=${-D / 99}$\n各位の和の式を整理したものと合わせて $${sys(eq(cx, cy, S - k0), `x-y=${-D / 99}`)}$\n${c2Solve(cx, cy, S - k0, 1, -1, -D / 99, a, c)}\n十の位の数は $${rel.ex}$ に $x=${a}$，$y=${c}$ を代入して ${b}\nよって もとの自然数は ${N0}` };
    } });

  /* ---- 解の条件から定数を求める ---- */
  const COND = [
    { t: (k) => `この連立方程式の解は，$x$ の値が $y$ の値の $${k}$ 倍になっています`, mk: (r) => { const k = r.pick([2, 3]); return { k, h: 0, arg: k, sub: `x=${k}y` }; } },
    { t: (m) => `この連立方程式の解は，$x$ の値と $y$ の値の和が $${m}$ になっています`, mk: (r) => { const m = r.nz(-6, 9); return { k: -1, h: m, arg: m, sub: `x=${m}-y` }; } },
    { t: (d) => `この連立方程式の解は，$y$ の値が $x$ の値より $${d}$ 大きくなっています`, mk: (r) => { const d = r.int(1, 7); return { k: 1, h: -d, arg: d, sub: `x=y-${d}` }; } },
  ];
  T({ id: 'renri_x_ex_cond', unit: 'renri', level: 4, sub: 'nyushi', name: '解の条件から定数 a と解を求める',
    kw: '入試 連立方程式 定数 a 解の条件 何倍 和 代入 3つの式', instr: Q, grid: 1, sp: 30, pts: 5,
    gen(r) {
      const C = r.pick(COND);
      const o = tryUntil(() => {
        const cd = C.mk(r), y = r.nz(-6, 6), x = cd.k * y + cd.h, a = r.nz(-5, 5);
        const p1 = r.int(1, 5), q1 = r.nz(-4, 5), p2 = r.int(1, 5), q2 = r.nz(-4, 5), s1 = r.nz(-3, 3), s2 = r.nz(-3, 3);
        const t1 = p1 * x + q1 * y - s1 * a, t2 = p2 * x + q2 * y - s2 * a;
        /* x=ky+h を代入した y と a の連立方程式 */
        const A1 = p1 * cd.k + q1, A2 = p2 * cd.k + q2, R1 = t1 - p1 * cd.h, R2 = t2 - p2 * cd.h;
        return { cd, x, y, a, p1, q1, p2, q2, s1, s2, t1, t2, A1, A2, R1, R2 };
      }, (z) => z.x !== 0 && z.x !== z.y && z.p1 * z.q2 - z.p2 * z.q1 !== 0 && z.A1 * -z.s2 - z.A2 * -z.s1 !== 0 && z.A1 !== 0 && z.A2 !== 0 && Math.abs(z.t1) <= 30 && Math.abs(z.t2) <= 30);
      const { cd, x, y, a, p1, q1, p2, q2, s1, s2, t1, t2, A1, A2, R1, R2 } = o;
      chk2([A1, -s1, R1, A2, -s2, R2], y, a, 'cond ya');
      chk2([p1, q1, s1 * a + t1, p2, q2, s2 * a + t2], x, y, 'cond xy');
      const rhs = (s, t) => pTx(pAdd(pm(s, 'a'), pm(t, '')));
      const ya = (A, s, R) => { const g = A < 0 ? -1 : 1; return `${co(g * A, 'y')}${sg(-g * s, 'a')}=${g * R}`; };
      return { q: `$x$，$y$ についての連立方程式 $${sys(`${pTx(pAdd(pm(p1, 'x'), pm(q1, 'y')))}=${rhs(s1, t1)}`, `${pTx(pAdd(pm(p2, 'x'), pm(q2, 'y')))}=${rhs(s2, t2)}`)}$ があります。${C.t(cd.arg)}。$a$ の値と，この連立方程式の解を求めなさい。`,
        a: `$a=${a}$，解は $x=${x}$，$y=${y}$`,
        e: (() => {
          const n1 = A1 < 0 ? [-A1, s1, -R1] : [A1, -s1, R1], n2 = A2 < 0 ? [-A2, s2, -R2] : [A2, -s2, R2];
          /* n = [yの係数, aの係数, 右辺]（y の係数が正になるように整理） */
          const f = (n) => c2Lin(n[0], n[1], n[2], 'y', 'a');
          return `【考え方】条件を式に表して $x$ を消去し，$y$ と $a$ についての連立方程式にする。\n条件から $${cd.sub}$\nこれを 2 つの式の $x$ に代入して整理すると $${sys(f(n1), f(n2))}$\n${c2Solve(n1[0], n1[1], n1[2], n2[0], n2[1], n2[2], y, a, 'y', 'a')}\n$y=${y}$ を $${cd.sub}$ に代入して $x=${x}$\nよって $a=${a}$，解は $x=${x}$，$y=${y}$`;
        })() };
    } });

  /* ---- 2 つの容器の食塩水を入れかえる（濃度が未知） ---- */
  T({ id: 'renri_x_ex_saltswap', unit: 'renri', level: 4, sub: 'nyushi', name: '2 つの容器の食塩水を同じ量ずつ入れかえる（濃度を求める）',
    kw: '入試 連立方程式 食塩水 濃度 入れかえる 容器 食塩の量', instr: Q, grid: 1, sp: 32, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const MA = r.pick([200, 300, 400, 500]), MB = r.pick([200, 300, 400, 500, 600]), w = r.pick([50, 100, 150, 200]), x = r.int(2, 16), y = r.int(2, 16);
        return { MA, MB, w, x, y, p1: F((MA - w) * x + w * y, MA), p2: F((MB - w) * y + w * x, MB) };
      }, (z) => z.w < z.MA && z.w < z.MB && z.MA !== z.MB && z.MA * z.MB !== z.w * (z.MA + z.MB) && Math.abs(z.x - z.y) >= 2 && z.p1.isInt && z.p2.isInt && !z.p1.eq(z.x) && !z.p2.eq(z.y), 20000);
      const { MA, MB, w, x, y, p1, p2 } = o;
      chk2([MA - w, w, p1.mul(MA), w, MB - w, p2.mul(MB)], x, y, 'saltswap');
      const g1 = gcd(gcd(MA - w, w), p1.v * MA), g2 = gcd(gcd(w, MB - w), p2.v * MB);
      return { q: `容器 A には $x$％ の食塩水が ${MA} g，容器 B には $y$％ の食塩水が ${MB} g 入っています。A，B からそれぞれ ${w} g ずつ食塩水を取り出し，A から取り出したものを B に，B から取り出したものを A に入れて，よくかき混ぜました。すると，A の食塩水の濃度は ${p1.v}％，B の食塩水の濃度は ${p2.v}％ になりました。$x$，$y$ の値を求めなさい。`,
        a: `$x=${x}$，$y=${y}$`,
        e: `【考え方】入れかえたあとも，A は ${MA} g，B は ${MB} g のまま。食塩の量（＝食塩水の重さ×濃度）に着目して，A，B について式をつくる。\nA：もとの食塩水から ${MA - w} g が残り，B から ${w} g が入るから $\\frac{x}{100}\\times ${MA - w}+\\frac{y}{100}\\times ${w}=\\frac{${p1.v}}{100}\\times ${MA}$\nB：もとの食塩水から ${MB - w} g が残り，A から ${w} g が入るから $\\frac{x}{100}\\times ${w}+\\frac{y}{100}\\times ${MB - w}=\\frac{${p2.v}}{100}\\times ${MB}$\n両辺に 100 をかけると $${sys(eq(MA - w, w, p1.v * MA), eq(w, MB - w, p2.v * MB))}$${g1 > 1 || g2 > 1 ? `\n係数が小さくなるように，${g1 === g2 ? `どちらの式も両辺を ${g1}` : [g1 > 1 ? `上の式の両辺を ${g1}` : '', g2 > 1 ? `下の式の両辺を ${g2}` : ''].filter(Boolean).join('，')} でわると $${sys(eq((MA - w) / g1, w / g1, (p1.v * MA) / g1), eq(w / g2, (MB - w) / g2, (p2.v * MB) / g2))}$` : ''}\n${c2Solve((MA - w) / g1, w / g1, (p1.v * MA) / g1, w / g2, (MB - w) / g2, (p2.v * MB) / g2, x, y)}\nよって $x=${x}$，$y=${y}$` };
    } });

  /* ================================================================
     入試（level 4）：大問（最後の小問が入試レベル）
     ================================================================ */

  /* ---- 始業時刻に間に合うか（予定の時間と道のり） ---- */
  T({ id: 'renri_x_ex_b_late', kind: 'block', unit: 'renri', level: 4, sub: 'nyushi', name: '歩く速さと始業時刻（道のりと時間・途中から走る）',
    kw: '入試 連立方程式 速さ 遅れる 前に着く 始業時刻 途中から走る 道のり',
    gen(r) {
      const o = tryUntil(() => {
        const a = r.pick([60, 70, 75, 80]), b = r.pick([45, 50, 60]), p = r.int(2, 9), q = r.int(2, 9);
        const y = F(a * p + b * q, a - b), D = a * (y.v - p);
        const c = r.pick([120, 150, 160, 180, 200]), rr = r.int(2, 8), s = r.int(1, 4), Tp = y.v - rr - s;
        const v = F(D, a).sub(Tp).mul(a * c).div(c - a);
        return { a, b, p, q, y, D, c, rr, s, Tp, v };
      }, (z) => z.b < z.a && z.y.isInt && z.D >= 900 && z.D <= 3000 && z.D % 10 === 0 && z.v.isInt && z.v.v > 0 && z.v.v < z.D && z.v.v % 10 === 0 && (z.D - z.v.v) % z.a === 0 && z.v.v % z.c === 0 && z.rr + z.s > z.p, 50000);
      const { a, b, p, q, D, c, rr, s, Tp } = o, y = o.y.v, v = o.v.v, uu = D - v;
      chk2([1, -a, -a * p, 1, -b, b * q], D, y, 'late');
      chk2([1, 1, D, F(1, a), F(1, c), Tp], uu, v, 'late run');
      return {
        instr: `A さんは，毎朝同じ時刻に家を出て学校へ行きます。家から学校まで，分速 ${a} m で歩くと始業時刻の ${p} 分前に着き，分速 ${b} m で歩くと始業時刻に ${q} 分遅れます。家から学校までの道のりを $x$ m，家を出てから始業時刻までの時間を $y$ 分として，次の問いに答えなさい。`,
        items: [
          { q: `分速 ${a} m で歩くとき，家を出てから学校に着くまでにかかる時間を，$y$ を使って表しなさい。`, a: `$(y-${p})$ 分`, sp: 10, pts: 3, lv: 2,
            e: `【考え方】家を出てから始業時刻までが $y$ 分。始業時刻の ${p} 分前に着くのだから，かかる時間は $y$ 分より ${p} 分短い。\nよって $(y-${p})$ 分` },
          { q: '$x$，$y$ の値を求めなさい。', a: `$x=${D}$，$y=${y}$`, sp: 22, pts: 6, lv: 3,
            e: `【考え方】道のり＝速さ×時間 で，2 通りの歩き方について道のり $x$ を式に表す。\n分速 ${a} m：かかる時間は $(y-${p})$ 分だから $x=${a}(y-${p})$\n分速 ${b} m：始業時刻に ${q} 分遅れるので，かかる時間は $(y+${q})$ 分だから $x=${b}(y+${q})$\n$x$，$y$ を左辺に整理すると $${sys(eq(1, -a, -a * p), eq(1, -b, b * q))}$\n${c2Solve(1, -a, -a * p, 1, -b, b * q, D, y)}\nよって $x=${D}$，$y=${y}$` },
          { q: `ある朝，A さんはいつもより ${rr} 分遅れて家を出たので，はじめは分速 ${a} m で歩き，途中から分速 ${c} m で走ったところ，始業時刻の ${s} 分前に学校に着きました。走った道のりは何 m ですか。`, a: `${v} m`, sp: 24, pts: 5, lv: 4,
            e: (() => {
              const Lc = lcm(a, c);
              return `【考え方】道のりの関係と時間の関係から 2 つの式をつくる。時間＝道のり÷速さ。\n前の問いより，家を出てから始業時刻までは ${y} 分。${rr} 分遅れて出て，始業時刻の ${s} 分前に着いたから，かかった時間は $${y}-${rr}-${s}=${Tp}$（分）\n歩いた道のりを $u$ m，走った道のりを $v$ m とすると，道のりの関係から $u+v=${D}$，時間の関係から $\\frac{u}{${a}}+\\frac{v}{${c}}=${Tp}$\n下の式の両辺に ${a} と ${c} の最小公倍数 ${Lc} をかけて分母をはらうと $${sys(`u+v=${D}`, c2Lin(Lc / a, Lc / c, Lc * Tp, 'u', 'v'))}$\n${c2Solve(1, 1, D, Lc / a, Lc / c, Lc * Tp, uu, v, 'u', 'v')}\nよって 走った道のりは ${v} m`;
            })() },
        ],
      };
    } });

  /* ---- 団体割引のある入館料 ---- */
  T({ id: 'renri_x_ex_b_group', kind: 'block', unit: 'renri', level: 4, sub: 'nyushi', name: '団体割引のある入館料（大人と子どもの人数）',
    kw: '入試 連立方程式 入館料 団体割引 大人 子ども 人数 割引き 安くなる',
    gen(r) {
      const o = tryUntil(() => {
        const x = r.int(8, 20) * 100, y = r.int(4, 16) * 50, d = r.pick([1, 2]), N0 = r.pick([20, 30]);
        const a1 = r.int(1, 6), c1 = r.int(1, 6), a2 = r.int(1, 6), c2 = r.int(1, 6);
        const G = N0 + r.int(1, 12), A = r.int(2, G - 2), A2 = r.int(2, N0 - 3), C2 = N0 - 1 - A2;
        const k = F(10 - d, 10), T3 = k.mul(x * A + y * (G - A)), Dv = F(x * A2 + y * C2).sub(k.mul(x * A2 + y * (C2 + 1)));
        return { x, y, d, N0, a1, c1, a2, c2, G, A, A2, C2, k, T3, Dv };
      }, (z) => z.x > z.y && z.a1 * z.c2 !== z.a2 * z.c1 && z.a1 !== z.a2 && z.c1 !== z.c2 && z.T3.isInt && z.Dv.isInt && z.Dv.v > 0 && z.Dv.v % 10 === 0, 20000);
      const { x, y, d, N0, a1, c1, a2, c2, G, A, A2, C2, k, T3, Dv } = o;
      const T1 = a1 * x + c1 * y, T2 = a2 * x + c2 * y;
      chk2([a1, c1, T1, a2, c2, T2], x, y, 'group xy');
      chk2([1, 1, G, k.mul(x), k.mul(y), T3], A, G - A, 'group G');
      /* 19 人：(1-k)x·A + (1-k)y·C - k·y = Dv，A + C = N0-1 */
      const one = F(1).sub(k);
      chk2([1, 1, N0 - 1, one.mul(x), one.mul(y), Dv.add(k.mul(y))], A2, C2, 'group 19');
      const kd = dec(k);
      return {
        instr: `ある博物館のふつうの入館料は，大人 ${a1} 人と子ども ${c1} 人では ${T1} 円，大人 ${a2} 人と子ども ${c2} 人では ${T2} 円です。また，この博物館では，${N0} 人以上の団体で入館すると，全員の入館料がふつうの入館料の ${d} 割引きになります。次の問いに答えなさい。`,
        items: [
          { q: '大人 1 人と子ども 1 人のふつうの入館料を，それぞれ求めなさい。', a: `大人 ${x} 円，子ども ${y} 円`, sp: 18, pts: 4, lv: 2,
            e: `【考え方】2 通りの入館料を，それぞれ代金の関係として式に表す。\n大人 1 人を $x$ 円，子ども 1 人を $y$ 円とすると，$${sys(eq(a1, c1, T1), eq(a2, c2, T2))}$\n${c2Solve(a1, c1, T1, a2, c2, T2, x, y)}\nよって 大人 ${x} 円，子ども ${y} 円` },
          { q: `大人と子ども合わせて ${G} 人の団体が入館したところ，入館料の合計は ${T3.v} 円でした。大人と子どもの人数を，それぞれ求めなさい。`, a: `大人 ${A} 人，子ども ${G - A} 人`, sp: 20, pts: 6, lv: 3,
            e: (() => {
              const full = x * A + y * (G - A), g = gcd(gcd(x, y), full);
              return `【考え方】${G} 人は ${N0} 人以上だから，全員の入館料がふつうの ${d} 割引き（${kd} 倍）になる。人数の関係と入館料の関係から 2 つの式をつくる。\n前の問いより，大人は 1 人 ${x} 円，子どもは 1 人 ${y} 円。大人を $a$ 人，子どもを $b$ 人とすると，$${sys(`a+b=${G}`, `${kd}(${x}a+${y}b)=${T3.v}`)}$\n下の式の両辺を ${kd} でわり${g > 1 ? `，さらに ${g} でわる` : ''}と $${sys(`a+b=${G}`, c2Lin(x / g, y / g, full / g, 'a', 'b'))}$\n${c2Solve(1, 1, G, x / g, y / g, full / g, A, G - A, 'a', 'b')}\nよって 大人 ${A} 人，子ども ${G - A} 人`;
            })() },
          { q: `大人と子ども合わせて ${N0 - 1} 人のグループがあります。このグループが，子ども 1 人分の入館料を加えて ${N0} 人の団体として入館料を払うと，${N0 - 1} 人分のふつうの入館料を払うより ${Dv.v} 円安くなります。このグループの大人と子どもの人数を，それぞれ求めなさい。`, a: `大人 ${A2} 人，子ども ${C2} 人`, sp: 24, pts: 5, lv: 4,
            e: (() => {
              const P = one.mul(x).v, Q = one.mul(y).v, R = Dv.add(k.mul(y)).v, g = gcd(gcd(P, Q), R);
              return `【考え方】子どもを 1 人加えた団体の入館料を式に表し，ふつうの入館料との差が ${Dv.v} 円であることから，2 つの式をつくる。\n大人を $a$ 人，子どもを $b$ 人とすると，ふつうの入館料は $(${x}a+${y}b)$ 円。子どもが $(b+1)$ 人の団体の入館料は ${d} 割引きで $${kd}\\{${x}a+${y}(b+1)\\}$ 円\n$${sys(`a+b=${N0 - 1}`, `(${x}a+${y}b)-${kd}\\{${x}a+${y}(b+1)\\}=${Dv.v}`)}$\n下の式のかっこをはずして整理し${g > 1 ? `，両辺を ${g} でわる` : ''}と $${sys(`a+b=${N0 - 1}`, c2Lin(P / g, Q / g, R / g, 'a', 'b'))}$\n${c2Solve(1, 1, N0 - 1, P / g, Q / g, R / g, A2, C2, 'a', 'b')}\nよって 大人 ${A2} 人，子ども ${C2} 人`;
            })() },
        ],
      };
    } });

  /* ---- 同じ長方形の紙を並べる（図） ---- */
  const TILE = [[3, 2], [4, 3], [5, 2], [5, 3], [5, 4]];
  T({ id: 'renri_x_ex_b_tiles', kind: 'block', unit: 'renri', level: 4, sub: 'nyushi', name: '同じ長方形の紙を並べた図（辺の長さと正方形）',
    kw: '入試 連立方程式 長方形 紙 並べる 周の長さ 正方形 最小公倍数 図',
    gen(r) {
      const [m, n] = r.pick(TILE), k = r.int(1, 3), x = n * k, y = m * k;
      const W = m * x, H = x + y, P = 2 * (W + H), L = lcm(x, y), cnt = (L / x) * (L / y);
      chkEq(m * x, n * y, 'tiles width');
      chk2([m, -n, 0, 2 * m + 2, 2, P], x, y, 'tiles P');
      /* 図：下の段に横向きの紙 n 枚，上の段に縦向きの紙 m 枚（1 目もり＝紙の短い辺の 1/n） */
      const o = 0.9, sc = 1 / k, w = W * sc, h = H * sc, objs = [];
      for (let i = 0; i < n; i++) objs.push(DK.poly([[o + i * y * sc, o], [o + (i + 1) * y * sc, o], [o + (i + 1) * y * sc, o + x * sc], [o + i * y * sc, o + x * sc]], [], 'soft'));
      for (let i = 0; i < m; i++) objs.push(DK.poly([[o + i * x * sc, o + x * sc], [o + (i + 1) * x * sc, o + x * sc], [o + (i + 1) * x * sc, o + h], [o + i * x * sc, o + h]], [], 'none'));
      objs.push(DK.dim([o, o + h], [o + x * sc, o + h], 'x cm', -0.6), DK.dim([o + w, o + h], [o + w, o + x * sc], 'y cm', -0.6));
      const u = Math.max(12, Math.min(30, Math.floor(230 / (w + 2.6))));
      const fig = DK.fig(w + 2.6, h + 2.4, u, objs);
      return {
        instr: `右の図のように，同じ大きさの長方形の紙 ${m + n} 枚を，すき間なく，重ならないように並べて，大きな長方形をつくりました。紙 1 枚の短い方の辺の長さを $x$ cm，長い方の辺の長さを $y$ cm として，次の問いに答えなさい。`,
        fig,
        items: [
          { q: '大きな長方形の上側の辺と下側の辺の長さに着目して，$x$ と $y$ の関係を等式で表しなさい。', a: `$${m}x=${n === 1 ? '' : n}y$`, sp: 12, pts: 4, lv: 2,
            e: `【考え方】図で，大きな長方形の上側の辺と下側の辺は同じ長さであることを使う。\n上側の辺：短い辺 $x$ cm の紙が ${m} 枚ならんでいるから $${m}x$ cm\n下側の辺：長い辺 $y$ cm の紙が ${n} 枚ならんでいるから $${n}y$ cm\n2 つの辺の長さは等しいから $${m}x=${n}y$` },
          { q: `大きな長方形の周の長さが ${P} cm のとき，$x$，$y$ の値を求めなさい。`, a: `$x=${x}$，$y=${y}$`, sp: 20, pts: 6, lv: 3,
            e: `【考え方】縦と横の長さを $x$，$y$ で表して周の長さの式をつくり，前の問いの関係式と連立方程式にする。\n図で，大きな長方形の縦は $(x+y)$ cm，横は $${m}x$ cm だから，周の長さは $2(${m}x+x+y)=${P}$\n$${sys(`${m}x=${n}y`, `2(${m}x+x+y)=${P}`)}$\n整理すると $${sys(c2Lin(m, -n, 0), c2Lin(m + 1, 1, P / 2))}$\n${c2Solve(m, -n, 0, m + 1, 1, P / 2, x, y)}\nよって $x=${x}$，$y=${y}$` },
          { q: `大きな長方形の周の長さが ${P} cm のとき，この紙をすべて同じ向きにして，すき間なく，重ならないように並べて正方形をつくります。できるだけ小さい正方形をつくるとき，紙は何枚必要ですか。`, a: `${cnt} 枚`, sp: 18, pts: 5, lv: 4,
            e: `【考え方】紙を同じ向きにしきつめた正方形の 1 辺は，紙の 2 辺 $x$，$y$ の公倍数。いちばん小さい正方形は最小公倍数。\n前の問いより $x=${x}$，$y=${y}$ だから，${x} と ${y} の最小公倍数は ${L}。1 辺は ${L} cm\n長い辺の方向に $${L}\\div ${y}=${L / y}$（枚），短い辺の方向に $${L}\\div ${x}=${L / x}$（枚）ならぶから，$${L / x}\\times ${L / y}=${cnt}$（枚）\nよって ${cnt} 枚` },
        ],
      };
    } });
})();
