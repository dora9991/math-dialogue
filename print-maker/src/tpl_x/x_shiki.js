/* ================================================================
   中2　式の計算 — 追加の問題（基本・標準・応用・入試）
   すべて自作。答えは作るときに検算する（総当たり・別の計算と照合）。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('shiki_ex_calendar', [2, 3, 2, 3]);
  setLvs('shiki_ex_track', [2, 3, 3, 2]);
  setLvs('shiki_ex_surface', [2, 4, 2]);
  setLvs('shiki_ex_digits', [3, 3, 3]);

  const Q = '次の問いに答えなさい。';
  const md = (v, m) => ((v % m) + m) % m;
  /* 係数つきの文字：cf(1,'p') → p，cf(3,'p') → 3p */
  const cf = (c, v) => (c === 1 ? '' : c === -1 ? '-' : String(c)) + v;
  /* 多項式の TeX（正の項を先頭に：-4a+1000 → 1000-4a） */
  const xNum = (N) => {
    const ts = pTerms(N), i = ts.findIndex(([, c]) => c.n > 0);
    if (i > 0) ts.unshift(ts.splice(i, 1)[0]);
    return ts.map(([k, c], j) => (c.n < 0 ? '-' : j ? '+' : '') + cCoefTx(c.abs(), k)).join('') || '0';
  };
  /* N/D（D は整数）を，わり切れれば多項式，そうでなければ 1 つの分数で */
  const xSolve = (N, D) => {
    D = F(D); if (D.n < 0) { N = pNeg(N); D = D.neg(); }
    if (D.eq(1)) return xNum(N);
    if ([...N.values()].every((c) => c.div(D).isInt)) return xNum(pSc(N, F(1).div(D)));
    return `\\frac{${xNum(N)}}{${tx(D)}}`;
  };
  /* 係数（π などの前）：1 → ''，4/3 → \frac{4}{3} */
  const cTx = (c) => { c = F(c); return c.eq(1) ? '' : c.d === 1 ? String(c.n) : `\\frac{${c.n}}{${c.d}}`; };
  /* 単項式の前の倍数：2 → 2r，1/2 → \frac{1}{2}r */
  const kv = (k, v) => `${cTx(k)}${v}`;

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 単項式の係数と次数 ---- */
  T({ id: 'shiki_x_mono_deg', unit: 'shiki', level: 1, sub: 'takoushiki', name: '単項式の係数と次数', kw: '単項式 係数 次数 分数の係数 マイナス1',
    instr: '次の単項式の係数と次数を答えなさい。', grid: 2, sp: 8, pts: 2, rep: 2,
    gen(r) {
      const [u, v] = c2Vars(r);
      const key = r.pick([u + v, u + '2', u + '2' + v, u + v + '2', u + '3', u + '2' + v + '2', u + '3' + v, v + '2']);
      const kind = r.pick(['int', 'int', 'one', 'frac', 'frac2']);
      let c, t;
      if (kind === 'int') { c = F(r.pick([2, 3, 4, 5, 6, 7, 8, 9]) * r.sign()); t = pTx(pm(c, key)); }
      else if (kind === 'one') { c = F(-1); t = pTx(pm(c, key)); }
      else {
        const d = r.pick([2, 3, 4, 5, 7]), n = r.pick([1, 2, 3, 4, 5].filter((x) => gcd(x, d) === 1 && x < d * 2)), s = r.sign();
        c = F(s * n, d);
        t = kind === 'frac' ? pTx(pm(c, key)) : `${s < 0 ? '-' : ''}\\frac{${n === 1 ? '' : n}${cMonoTx(key)}}{${d}}`;
      }
      const ex = Object.values(cMonoParse(key));
      return { q: `$${t}$`, a: `係数 $${tx(c)}$，次数 ${cMonoDeg(key)}`,
        e: `【考え方】単項式で，文字にかけてある数が係数，かけ合わされている文字の個数が次数。\n係数は $${tx(c)}$\n次数は ${ex.length > 1 ? `文字の指数の和で $${ex.join('+')}=${cMonoDeg(key)}$` : `文字の指数で ${cMonoDeg(key)}`}${kind === 'one' ? '\n【注意】$-' + cMonoTx(key) + '$ の係数は $-1$（1 は書かないだけ）。' : ''}` };
    } });

  /* ---- 式の値（そのまま代入） ---- */
  T({ id: 'shiki_x_atai1', unit: 'shiki', level: 1, sub: 'atai', name: '式の値（2 つの文字に代入する）', kw: '式の値 代入 負の数 累乗 2つの文字',
    instr: Q, sp: 10, pts: 3, rep: 2,
    gen(r) {
      const o = tryUntil(() => {
        const vals = { x: F(r.nz(-4, 4)), y: F(r.nz(-4, 4)) }, kind = r.int(1, 3);
        let P;
        if (kind === 1) P = pm(r.nz(-5, 5), r.pick(['x2y', 'xy2', 'xy', 'x2', 'y2']));
        else if (kind === 2) P = c2Sum([[r.nz(-6, 6), 'x'], [r.nz(-6, 6), 'y']]);
        else P = c2Sum([[r.pick([1, -1, 2, -2]), r.pick(['x2', 'y2'])], [r.nz(-5, 5), r.pick(['x', 'y'])]]);
        return { vals, P, v: pEval(P, vals) };
      }, (z) => z.P.size >= 1 && z.vals.x.n !== z.vals.y.n && Math.abs(z.v.n) <= 60 && (z.vals.x.n < 0 || z.vals.y.n < 0));
      return { q: `$x=${tx(o.vals.x)}$，$y=${tx(o.vals.y)}$ のとき，$${pTx(o.P)}$ の値を求めなさい。`, a: `$${tx(o.v)}$`,
        e: `【考え方】式の文字に，その値を代入して計算する。負の数は（　）をつけて代入する。\n$${pTx(o.P)}$ に $x=${tx(o.vals.x)}$，$y=${tx(o.vals.y)}$ を代入して\n$${c2SubTx(o.P, o.vals)}=${tx(o.v)}$${pTerms(o.P).some(([k]) => /\d/.test(k)) ? '\n【注意】負の数の 2 乗は，$(-2)^{2}=4$ のように（　）をつけて計算する。$-2^{2}$ は $-4$ になってしまう。' : ''}` };
    } });

  /* ---- 数を文字で表す（説明の準備） ---- */
  T({ id: 'shiki_x_hyouji', unit: 'shiki', level: 1, sub: 'riyo', name: '整数を文字で表す（偶数・奇数・倍数・位の数）', kw: '文字で表す 偶数 奇数 倍数 余り 連続する整数 2けた 3けた 位',
    instr: Q, sp: 8, pts: 3, rep: 2,
    gen(r) {
      const kind = r.int(1, 8);
      if (kind === 1) return { q: '十の位の数が $a$，一の位の数が $b$ である 2 けたの自然数を，$a$，$b$ を使って表しなさい。', a: '$10a+b$', e: '【考え方】各位の数に，その位の大きさ（十の位は 10，一の位は 1）をかけてたす。\n十の位が $a$ だから $10a$，一の位が $b$ だから $b$\nよって $10a+b$' };
      if (kind === 2) return { q: '十の位の数が $a$，一の位の数が $b$ である 2 けたの自然数の，十の位の数と一の位の数を入れかえてできる数を，$a$，$b$ を使って表しなさい。', a: '$10b+a$', e: '【考え方】入れかえると，十の位が $b$，一の位が $a$ の数になる。\n十の位が $b$ だから $10b$，一の位が $a$ だから $a$\nよって $10b+a$' };
      if (kind === 3) return { q: '百の位の数が $a$，十の位の数が $b$，一の位の数が $c$ である 3 けたの自然数を，$a$，$b$，$c$ を使って表しなさい。', a: '$100a+10b+c$', e: '【考え方】各位の数に，その位の大きさ（百の位は 100，十の位は 10，一の位は 1）をかけてたす。\n百の位 $100a$，十の位 $10b$，一の位 $c$\nよって $100a+10b+c$' };
      if (kind === 4) { const k = r.int(3, 9), rr = r.int(1, k - 1); return { q: `$n$ を整数とするとき，${k} でわると ${rr} 余る整数を，$n$ を使って表しなさい。`, a: `$${k}n+${rr}$`, e: `【考え方】わられる数＝わる数×商＋余り の関係を使う。\n${k} でわったときの商を $n$ とすると，余りが ${rr} だから\n$${k}\\times n+${rr}=${k}n+${rr}$` }; }
      if (kind === 5) { const k = r.int(3, 9); return { q: `$n$ を整数とするとき，${k} の倍数を，$n$ を使って表しなさい。`, a: `$${k}n$`, e: `【考え方】${k} の倍数は，${k} に整数をかけた数である。\n整数 $n$ を使うと，${k} の倍数は $${k}\\times n=${k}n$` }; }
      if (kind === 6) {
        const w = r.pick(['small', 'mid', 'large']);
        const nm2 = { small: 'いちばん小さい数', mid: 'まん中の数', large: 'いちばん大きい数' }[w], ans = { small: '$n+1$，$n+2$', mid: '$n-1$，$n+1$', large: '$n-2$，$n-1$' }[w];
        return { q: `連続する 3 つの整数のうち，${nm2}を $n$ とするとき，ほかの 2 つの数を $n$ を使って表しなさい。`, a: ans,
          e: `【考え方】連続する整数は，となり合う数との差が 1 である。\n${{ small: 'いちばん小さい数が $n$ だから，つぎの数は $n+1$，その次の数は $n+2$', mid: 'まん中の数が $n$ だから，1 小さい数は $n-1$，1 大きい数は $n+1$', large: 'いちばん大きい数が $n$ だから，1 小さい数は $n-1$，2 小さい数は $n-2$' }[w]}` };
      }
      if (kind === 7) return { q: '$n$ を整数とするとき，連続する 2 つの奇数を，$n$ を使って表しなさい。', a: '$2n+1$，$2n+3$（$2n-1$，$2n+1$ などでもよい）', e: '【考え方】奇数は 2 でわると 1 余る数だから $2n+1$ と表せる。連続する奇数は，2 ずつちがう。\n$2n+1$ のつぎの奇数は $2n+1+2=2n+3$\nよって $2n+1$，$2n+3$' };
      return { q: '$n$ を整数とするとき，偶数と奇数を，それぞれ $n$ を使って表しなさい。', a: '偶数 $2n$，奇数 $2n+1$（奇数は $2n-1$ でもよい）', e: '【考え方】偶数は 2 の倍数，奇数は 2 の倍数より 1 大きい（または 1 小さい）数である。\n偶数は $2\\times n=2n$\n奇数は偶数に 1 をたして $2n+1$（1 をひいて $2n-1$ でもよい）' };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- A，B を使った式の計算 ---- */
  T({ id: 'shiki_x_two_poly', unit: 'shiki', level: 2, sub: 'takoushiki', name: '2 つの多項式 A，B を使った式の計算（2A−3B など）', kw: '多項式 A B 代入 かっこ 加減 2A-3B',
    instr: Q, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const [u, v] = c2Vars(r);
      const o = tryUntil(() => {
        const three = r.chance(0.35);
        const A = c2Sum([[r.nz(-6, 6), u], [r.nz(-6, 6), v]].concat(three ? [[r.nz(-6, 6), '']] : []));
        const B = c2Sum([[r.nz(-6, 6), u], [r.nz(-6, 6), v]].concat(three ? [[r.nz(-6, 6), '']] : []));
        const m = r.pick([1, 2, 3, 4, -1, -2, -3]), n = r.pick([2, 3, 4, 5, -2, -3, -4, -1]);
        return { A, B, m, n, R: pAdd(pSc(A, m), pSc(B, n)) };
      }, (z) => z.R.size >= 2 && !(Math.abs(z.m) === 1 && Math.abs(z.n) === 1) && [...z.R.values()].every((c) => Math.abs(c.n) <= 40));
      const { A, B, m, n, R } = o;
      const E = `${cf(m, 'A')}${n > 0 ? '+' : '-'}${cf(Math.abs(n), 'B')}`;
      const S = `${m === 1 ? '' : m === -1 ? '-' : m}(${pTx(A)})${n > 0 ? '+' : '-'}${Math.abs(n) === 1 ? '' : Math.abs(n)}(${pTx(B)})`;
      chkEq(pEval(R, { [u]: 3, [v]: -2 }), pEval(A, { [u]: 3, [v]: -2 }).mul(m).add(pEval(B, { [u]: 3, [v]: -2 }).mul(n)), 'two_poly');
      return { q: `$A=${pTx(A)}$，$B=${pTx(B)}$ のとき，$${E}$ を計算しなさい。`, a: `$${pTx(R)}$`,
        e: `【考え方】$A$，$B$ を式でおきかえてから，かっこをはずして同類項をまとめる。\n$${E}=${S}$\n$=${c2Join(pTx(pSc(A, m)), pTx(pSc(B, n)))}$\n$=${pTx(R)}$${m < 0 || n < 0 ? '\n【注意】負の数をかけるときは，かっこの中のすべての項の符号が変わる。' : ''}` };
    } });

  /* ---- 数量の関係を等式に表し，〜について解く ---- */
  T({ id: 'shiki_x_eq_word', unit: 'shiki', level: 2, sub: 'atai', name: '数量の関係を等式に表して，〜について解く', kw: '等式 数量の関係 について解く 代金 道のり 平均 配る 文章',
    instr: Q, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const kind = r.int(1, 5);
      let txt, L, Rt, t, eqTx, vb;
      if (kind === 1) {
        const [p, q] = r.pick([[3, 2], [4, 3], [2, 5], [5, 2], [3, 4], [6, 5], [4, 6]]), T0 = r.pick([800, 900, 1000, 1200, 1500]);
        t = r.pick(['a', 'b']);
        txt = `1 個 $a$ 円のパンを ${p} 個と，1 本 $b$ 円のジュースを ${q} 本買ったところ，代金の合計は ${T0} 円でした。`;
        L = c2Sum([[p, 'a'], [q, 'b']]); Rt = pm(T0, ''); eqTx = `${p}a+${q}b=${T0}`; vb = '（パンの代金）+（ジュースの代金）＝（代金の合計）';
      } else if (kind === 2) {
        const [p, q] = r.pick([[4, 3], [5, 3], [3, 2], [4, 5], [6, 4]]);
        t = r.pick(['x', 'y']);
        txt = `$a$ km の道のりを，はじめは時速 ${p} km で $x$ 時間歩き，残りを時速 ${q} km で $y$ 時間歩いたところ，ちょうど歩き終えました。`;
        L = c2Sum([[p, 'x'], [q, 'y']]); Rt = pm(1, 'a'); eqTx = `${p}x+${q}y=a`; vb = '道のり＝速さ×時間 だから，2 つの道のりの和が $a$ km';
      } else if (kind === 3) {
        const p = r.int(3, 8); t = 'a';
        txt = `$x$ 円持って買い物に行き，1 冊 $a$ 円のノートを ${p} 冊買ったところ，$y$ 円残りました。`;
        L = c2Sum([[1, 'x'], [-p, 'a']]); Rt = pm(1, 'y'); eqTx = `x-${p}a=y`; vb = '（持っていた金額）−（代金）＝（残りの金額）';
      } else if (kind === 4) {
        const p = r.int(3, 8), s = r.int(2, 9); t = 'a';
        txt = `何人かの生徒に鉛筆を配ります。1 人に ${p} 本ずつ配ると ${s} 本たりません。生徒の人数を $a$ 人，鉛筆の本数を $b$ 本とします。`;
        L = pm(1, 'b'); Rt = c2Sum([[p, 'a'], [-s, '']]); eqTx = `b=${p}a-${s}`; vb = `${p} 本ずつ配るのに必要な本数は $${p}a$ 本で，${s} 本たりないから，鉛筆の本数 $b$ は $${p}a$ より ${s} 少ない`;
      } else {
        t = r.pick(['a', 'c']);
        txt = '3 回の数学の小テストの得点が，それぞれ $a$ 点，$b$ 点，$c$ 点で，その平均点は $m$ 点でした。';
        L = pm(1, 'm'); Rt = c2Sum([[F(1, 3), 'a'], [F(1, 3), 'b'], [F(1, 3), 'c']]); eqTx = 'm=\\frac{a+b+c}{3}'; vb = '平均点＝（合計）÷（回数）';
      }
      /* L = Rt を t について解く：(L-Rt) の t の係数を ct として，t = -(L-Rt から t の項を除いたもの)/ct */
      const Df = pSub(L, Rt), ct = Df.get(t), rest = pSub(Df, pm(ct, t));
      let N = pNeg(rest), D = ct;
      if (D.d > 1 || [...N.values()].some((c) => c.d > 1)) { let l = D.d; N.forEach((c) => { l = lcm(l, c.d); }); N = pSc(N, l); D = D.mul(l); }
      const sol = xSolve(N, D.n);
      /* 検算：ほかの文字に数を入れ，t の値を求めてもとの等式に戻す */
      const vals = { a: F(7), b: F(-3), c: F(11), m: F(5), x: F(2), y: F(13) };
      vals[t] = pEval(N, vals).div(D);
      chkEq(pEval(L, vals), pEval(Rt, vals), 'eq_word');
      /* 解説：t が右辺にあれば左右を入れかえ，分数をはらい，t 以外の項を移項し，係数でわる */
      const onL = L.has(t), lhs0 = onL ? L : Rt, rhs0 = onL ? Rt : L;
      let lcmD = 1; lhs0.forEach((c) => { lcmD = lcm(lcmD, c.d); });
      const lhs1 = pSc(lhs0, lcmD), rhs1 = pSc(rhs0, lcmD), ct1 = lhs1.get(t), oth = pSub(lhs1, pm(ct1, t)), mv = pSub(rhs1, oth);
      const ln = [`【考え方】数量の関係を等式に表し，$${t}$ だけが左辺に残るように変形する。`, `${vb}。等式は $${eqTx}$`];
      if (!onL) ln.push(`左辺と右辺を入れかえて $${eqTx.split('=').reverse().join('=')}$`);
      if (lcmD > 1) ln.push(`両辺に ${lcmD} をかけて $${pTx(lhs1)}=${pTx(rhs1)}$`);
      if (oth.size) ln.push(`$${t}$ 以外の項を移項して $${pTx(pm(ct1, t))}=${xNum(mv)}$`);
      if (!ct1.eq(1)) ln.push(`両辺を ${ct1.n < 0 ? `(${ct1.n})` : ct1.n} でわって $${t}=${sol}$`);
      return { q: `${txt}この数量の関係を等式に表し，$${t}$ について解きなさい。`, a: `$${eqTx}$，$${t}=${sol}$`, e: ln.join('\n') };
    } });

  /* ---- 単項式の乗除の図形への利用 ---- */
  T({ id: 'shiki_x_mono_area', unit: 'shiki', level: 2, sub: 'tankou', name: '面積・体積から辺の長さ・高さを求める（単項式の除法）', kw: '単項式 乗法 除法 面積 体積 長方形 三角形 直方体 辺の長さ 高さ',
    instr: Q, sp: 12, pts: 4, rep: 2,
    gen(r) {
      const [u, v] = c2Vars(r), kind = r.int(1, 6);
      const mono = (c, k) => pm(c, k), T_ = pTx;
      if (kind === 1) {
        const X = mono(r.int(2, 6), u), Y = mono(r.int(2, 7), r.pick([v, u + v])), S = pMul(X, Y);
        return { q: `面積が $${T_(S)}$ cm²，縦が $${T_(X)}$ cm の長方形があります。この長方形の横の長さを求めなさい。`, a: `$${T_(Y)}$ cm`,
          e: `【考え方】長方形の面積＝縦×横 だから，横の長さ＝面積÷縦。\n$${T_(S)}\\div ${T_(X)}$ を，係数どうし，文字どうしでわる。\n$${T_(S)}\\div ${T_(X)}=${T_(Y)}$（cm）` };
      }
      if (kind === 2) {
        const B = mono(r.int(1, 4) * 2, r.pick([u, u + v])), H = mono(r.int(2, 7), v), S = pSc(pMul(B, H), F(1, 2));
        return { q: `面積が $${T_(S)}$ cm²，底辺が $${T_(B)}$ cm の三角形があります。この三角形の高さを求めなさい。`, a: `$${T_(H)}$ cm`,
          e: `【考え方】三角形の面積＝底辺×高さ÷2 だから，高さ＝面積×2÷底辺。\n高さを $h$ cm とすると $\\frac{1}{2}\\times ${T_(B)}\\times h=${T_(S)}$\n$h=${T_(S)}\\times 2\\div ${T_(B)}=${T_(pSc(S, 2))}\\div ${T_(B)}=${T_(H)}$（cm）` };
      }
      if (kind === 3) {
        const H = mono(r.int(2, 6), u), B = mono(r.int(2, 7), r.pick([u + v, v + '2', v])), S = pMul(B, H);
        return { q: `面積が $${T_(S)}$ cm²，高さが $${T_(H)}$ cm の平行四辺形があります。この平行四辺形の底辺の長さを求めなさい。`, a: `$${T_(B)}$ cm`,
          e: `【考え方】平行四辺形の面積＝底辺×高さ だから，底辺＝面積÷高さ。\n$${T_(S)}\\div ${T_(H)}$ を，係数どうし，文字どうしでわる。\n$${T_(S)}\\div ${T_(H)}=${T_(B)}$（cm）` };
      }
      if (kind === 4) {
        const Bs = mono(r.int(2, 9), r.pick([u + v, u + '2', u])), H = mono(r.int(2, 6), r.pick([v, u])), V = pMul(Bs, H);
        return { q: `体積が $${T_(V)}$ cm³，底面積が $${T_(Bs)}$ cm² の角柱があります。この角柱の高さを求めなさい。`, a: `$${T_(H)}$ cm`,
          e: `【考え方】角柱の体積＝底面積×高さ だから，高さ＝体積÷底面積。\n$${T_(V)}\\div ${T_(Bs)}$ を，係数どうし，文字どうしでわる。\n$${T_(V)}\\div ${T_(Bs)}=${T_(H)}$（cm）` };
      }
      if (kind === 5) {
        const X = mono(r.int(2, 5), u), Y = mono(r.int(2, 5), v), Z = mono(r.int(2, 6), r.pick([u, v, u + v])), V = pMul(pMul(X, Y), Z), XY = pMul(X, Y);
        return { q: `体積が $${T_(V)}$ cm³，縦が $${T_(X)}$ cm，横が $${T_(Y)}$ cm の直方体があります。この直方体の高さを求めなさい。`, a: `$${T_(Z)}$ cm`,
          e: `【考え方】直方体の体積＝底面積×高さ。底面積は 縦×横 で求める。\n底面積は $${T_(X)}\\times ${T_(Y)}=${T_(XY)}$（cm²）\n高さは $${T_(V)}\\div ${T_(XY)}=${T_(Z)}$（cm）` };
      }
      const H = mono(r.int(1, 4) * 2, r.pick([u, u + v])), B = mono(r.int(2, 7), v), S = pSc(pMul(B, H), F(1, 2));
      return { q: `面積が $${T_(S)}$ cm²，高さが $${T_(H)}$ cm の三角形があります。この三角形の底辺の長さを求めなさい。`, a: `$${T_(B)}$ cm`,
        e: `【考え方】三角形の面積＝底辺×高さ÷2 だから，底辺＝面積×2÷高さ。\n$\\frac{1}{2}\\times(底辺)\\times ${T_(H)}=${T_(S)}$ だから\n底辺 $=${T_(S)}\\times 2\\div ${T_(H)}=${T_(pSc(S, 2))}\\div ${T_(H)}=${T_(B)}$（cm）` };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 余りのある数の和 ---- */
  T({ id: 'shiki_x_amari', unit: 'shiki', level: 3, sub: 'riyo', name: '余りのある自然数の和の余り（説明）', kw: '余り わる 自然数 説明 文字式 倍数 余りを求める',
    instr: Q, sp: 28, pts: 6,
    gen(r) {
      const o = tryUntil(() => {
        const m = r.int(3, 9), r1 = r.int(1, m - 1), r2 = r.int(1, m - 1), [c1, c2] = r.pick([[1, 1], [1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [2, 3], [3, 2]]);
        const S = c1 * r1 + c2 * r2, R = S % m, K = (S - R) / m;
        return { m, r1, r2, c1, c2, S, R, K };
      }, (z) => z.R !== 0 && (z.K >= 1 || r.chance(0.25)));
      const { m, r1, r2, c1, c2, S, R, K } = o;
      /* 総当たりで確かめる */
      for (let p = 0; p < 6; p++) for (let q = 0; q < 6; q++) chkEq(md(c1 * (m * p + r1) + c2 * (m * q + r2), m), R, 'amari');
      const E = `${cf(c1, 'a')}+${cf(c2, 'b')}`;
      const part = (c, rr, w) => (c === 1 ? `(${m}${w}+${rr})` : `${c}(${m}${w}+${rr})`);
      const inner = `${cf(c1, 'p')}+${cf(c2, 'q')}${K ? '+' + K : ''}`;
      return {
        q: `自然数 $a$ を ${m} でわると ${r1} 余り，自然数 $b$ を ${m} でわると ${r2} 余ります。$${E}$ を ${m} でわったときの余りを求めなさい。また，そのわけを説明しなさい。`,
        a: `余りは ${R}。（説明）$p$，$q$ を 0 以上の整数とすると，$a=${m}p+${r1}$，$b=${m}q+${r2}$ と表せる。このとき，$${E}=${part(c1, r1, 'p')}+${part(c2, r2, 'q')}=${cf(m * c1, 'p')}+${cf(m * c2, 'q')}+${S}=${m}(${inner})+${R}$。$${inner}$ は整数だから，$${E}$ を ${m} でわると ${R} 余る。`,
        e: `【考え方】わられる数＝わる数×商＋余り を使って，$a$，$b$ を文字で表す。\n$p$，$q$ を 0 以上の整数として $a=${m}p+${r1}$，$b=${m}q+${r2}$\n$${E}$ に代入して整理すると $${cf(m * c1, 'p')}+${cf(m * c2, 'q')}+${S}$\n${m} の倍数の部分を ${m} でくくり，$${m}(${inner})+${R}$ の形にする。${K ? `（${S}＝${m}×${K}＋${R} と分ける）` : ''}\n$${inner}$ は整数だから，余りは ${R}` };
    } });

  /* ---- 位の数を使った説明 ---- */
  const DIG2 = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) DIG2.push([a, b]);
  const DIG3 = []; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) DIG3.push([a, b, c]);
  T({ id: 'shiki_x_digits_prop', unit: 'shiki', level: 3, sub: 'riyo', name: '位の数を文字で表して説明する（9・11・37・101 の倍数）', kw: '説明 位 2けた 3けた 4けた 9の倍数 3の倍数 11の倍数 37 101 各位の数の和',
    instr: Q, sp: 26, pts: 6,
    gen(r) {
      const kind = r.int(1, 6);
      if (kind === 1) {
        DIG2.forEach(([a, b]) => chkEq(md(10 * a + b - (a + b), 9), 0, 'd1'));
        return { q: '2 けたの自然数から，その数の十の位の数と一の位の数の和をひいた差は，9 の倍数になります。このことを，十の位の数を $a$，一の位の数を $b$ として説明しなさい。',
          a: '2 けたの自然数は $10a+b$，十の位の数と一の位の数の和は $a+b$ と表せる。その差は $(10a+b)-(a+b)=9a$。$a$ は整数だから，$9a$ は 9 の倍数である。',
          e: '【考え方】2 けたの自然数を $10a+b$，各位の数の和を $a+b$ と表し，差を 9×（整数）の形にする。\n差は $(10a+b)-(a+b)=10a+b-a-b=9a$\n$a$ は整数だから，$9a$ は 9 の倍数になる。' };
      }
      if (kind === 2) {
        DIG3.forEach(([a, b, c]) => chkEq(md(100 * a + 10 * b + c - (a + b + c), 9), 0, 'd2'));
        return { q: '3 けたの自然数から，その数の各位の数の和をひいた差は，9 の倍数になります。このことを，百の位の数を $a$，十の位の数を $b$，一の位の数を $c$ として説明しなさい。',
          a: '3 けたの自然数は $100a+10b+c$，各位の数の和は $a+b+c$ と表せる。その差は $(100a+10b+c)-(a+b+c)=99a+9b=9(11a+b)$。$11a+b$ は整数だから，$9(11a+b)$ は 9 の倍数である。',
          e: '【考え方】3 けたの自然数を $100a+10b+c$，各位の数の和を $a+b+c$ と表し，差を 9×（整数）の形にする。\n差は $(100a+10b+c)-(a+b+c)=99a+9b$\n9 でくくって $9(11a+b)$\n$11a+b$ は整数だから，9 の倍数になる。' };
      }
      if (kind === 3) {
        const s = r.pick([3, 6, 9, 9, 12, 15]), d = s === 9 ? 9 : 3;
        DIG2.filter(([a, b]) => a + b === s).forEach(([a, b]) => chkEq(md(10 * a + b, d), 0, 'd3'));
        const ex = DIG2.filter(([a, b]) => a + b === s).map(([a, b]) => 10 * a + b).slice(0, 2).join('，');
        const a = s === 9 ? `十の位の数を $a$ とすると，一の位の数は $9-a$ だから，この 2 けたの自然数は $10a+(9-a)=9a+9=9(a+1)$ と表せる。$a+1$ は整数だから，$9(a+1)$ は 9 の倍数である。`
          : `十の位の数を $a$ とすると，一の位の数は $${s}-a$ だから，この 2 けたの自然数は $10a+(${s}-a)=9a+${s}=3(3a+${s / 3})$ と表せる。$3a+${s / 3}$ は整数だから，$3(3a+${s / 3})$ は 3 の倍数である。`;
        return { q: `十の位の数と一の位の数の和が ${s} である 2 けたの自然数（${ex} など）は，${d} の倍数になります。このことを，十の位の数を $a$ として説明しなさい。`, a,
          e: `【考え方】十の位を $a$ とすると，和が ${s} だから一の位は $${s}-a$。この数を $a$ だけで表し，${d}×（整数）の形にする。\n$10a+(${s}-a)=9a+${s}$\n${d} でくくると $${s === 9 ? '9(a+1)' : `3(3a+${s / 3})`}$\n$${s === 9 ? 'a+1' : `3a+${s / 3}`}$ は整数だから，${d} の倍数になる。` };
      }
      if (kind === 4) {
        const d = r.int(1, 4);
        DIG2.filter(([a, b]) => a - b === d).forEach(([a, b]) => chkEq(md(10 * a + b - 10 * d, 11), 0, 'd4'));
        const ex = DIG2.filter(([a, b]) => a - b === d && b > 0).map(([a, b]) => 10 * a + b).slice(0, 2).join('，');
        return { q: `十の位の数が一の位の数より ${d} 大きい 2 けたの自然数（${ex} など）から ${10 * d} をひいた差は，11 の倍数になります。このことを，一の位の数を $b$ として説明しなさい。`,
          a: `一の位の数を $b$ とすると，十の位の数は $b+${d}$ だから，この自然数は $10(b+${d})+b=11b+${10 * d}$ と表せる。これから ${10 * d} をひくと $11b+${10 * d}-${10 * d}=11b$。$b$ は整数だから，$11b$ は 11 の倍数である。`,
          e: `【考え方】一の位を $b$ とすると，十の位は $b+${d}$。この数を $b$ だけで表し，差を 11×（整数）の形にする。\n$10(b+${d})+b=11b+${10 * d}$\n${10 * d} をひいて $11b+${10 * d}-${10 * d}=11b$\n$b$ は整数だから，$11b$ は 11 の倍数になる。` };
      }
      if (kind === 5) {
        for (let a = 1; a <= 9; a++) chkEq(md(111 * a, 37), 0, 'd5');
        return { q: '3 つの位の数がすべて同じである 3 けたの自然数（111，222，… など）は，37 の倍数になります。このことを，各位の数を $a$ として説明しなさい。',
          a: 'この 3 けたの自然数は $100a+10a+a=111a=37\\times 3a$ と表せる。$3a$ は整数だから，$37\\times 3a$ は 37 の倍数である。',
          e: '【考え方】各位の数がすべて $a$ の 3 けたの数は $100a+10a+a$。$111=37\\times 3$ を使って，37×（整数）の形にする。\n$100a+10a+a=111a$\n$111=37\\times 3$ だから $111a=37\\times 3a$\n$3a$ は整数だから，37 の倍数になる。' };
      }
      DIG2.forEach(([a, b]) => chkEq(md(1010 * a + 101 * b, 101), 0, 'd6'));
      return { q: '千の位の数と十の位の数が等しく，百の位の数と一の位の数が等しい 4 けたの自然数（3838，5050 など）は，101 の倍数になります。このことを，千の位の数を $a$，百の位の数を $b$ として説明しなさい。',
        a: 'この 4 けたの自然数は $1000a+100b+10a+b=1010a+101b=101(10a+b)$ と表せる。$10a+b$ は整数だから，$101(10a+b)$ は 101 の倍数である。',
        e: '【考え方】千・百・十・一の位が $a$，$b$，$a$，$b$ の数を，$a$，$b$ で表し，101×（整数）の形にする。\n$1000a+100b+10a+b=1010a+101b$\n$1010=101\\times 10$ だから，101 でくくって $101(10a+b)$\n$10a+b$ は整数だから，101 の倍数になる。' };
    } });

  /* ---- 半円の弧の長さ（図） ---- */
  T({ id: 'shiki_x_semicircle', unit: 'shiki', level: 3, sub: 'riyo', name: '直径の上の半円の弧の長さ（図形と説明）', kw: '半円 弧の長さ 直径 説明 図形 π 周の長さ 文字式',
    instr: Q, sp: 24, pts: 6,
    gen(r) {
      const n = r.pick([2, 2, 3]), side = r.pick(['same', 'opp']), ask = r.pick(['eq', 'eq', 'peri']);
      const L = 8, cuts = n === 2 ? [r.pick([2.8, 3.2, 4.8, 5.2])] : r.pick([[2.2, 5], [3, 5.6], [2.6, 4.6], [3.4, 6]]);
      const xs = [0].concat(cuts, [L]), nmP = n === 2 ? ['A', 'C', 'B'] : ['A', 'C', 'D', 'B'], lt = ['a', 'b', 'c'].slice(0, n);
      const segs = nmP.slice(0, -1).map((p, i) => p + nmP[i + 1]);
      const objs = [];
      const big = [L / 2, 0], smalls = xs.slice(0, -1).map((x, i) => ({ c: [(x + xs[i + 1]) / 2, 0], r: (xs[i + 1] - x) / 2 }));
      if (ask === 'peri') {
        let pts;
        if (side === 'same') { pts = DK.arcPts(big, L / 2, 180, 0, 40); smalls.slice().reverse().forEach((s) => { pts = pts.concat(DK.arcPts(s.c, s.r, 0, 180, 24).slice(1)); }); }
        else { pts = DK.arcPts(big, L / 2, 0, 180, 40); smalls.forEach((s) => { pts = pts.concat(DK.arcPts(s.c, s.r, 180, 360, 24).slice(1)); }); }
        objs.push(DK.poly(pts, [], 'soft', { w: 0.01 }));
      }
      objs.push(DK.arc(big, L / 2, 0, 180, { w: 1.7 }));
      smalls.forEach((s) => objs.push(side === 'same' ? DK.arc(s.c, s.r, 0, 180, { w: 1.7 }) : DK.arc(s.c, s.r, 180, 360, { w: 1.7 })));
      objs.push(DK.seg([0, 0], [L, 0], ask === 'peri' ? { dash: true, w: 1 } : { w: 1.2 }));
      xs.forEach((x, i) => objs.push(DK.pt([x, 0], nmP[i], i === 0 ? 'w' : i === xs.length - 1 ? 'e' : side === 'same' ? 's' : 'n')));
      const sideTx = side === 'same' ? `${['AB'].concat(segs).join('，')} を直径とする半円を，すべて線分 AB の上側にかきます。` : `AB を直径とする半円を線分 AB の上側に，${segs.join('，')} を直径とする半円を下側にかきます。`;
      const lens = segs.map((s, i) => `${s}＝$2${lt[i]}$ cm`).join('，');
      const sumL = lt.join('+'), piSum = lt.map((x) => `\\pi ${x}`).join('+');
      const head = `右の図のように，線分 AB 上に点 ${nmP.slice(1, -1).join('，')} をとり，${sideTx}${lens} とします。`;
      const arcs = `AB＝$${lt.map((x) => '2' + x).join('+')}$（cm）だから，AB を直径とする半円の弧の長さは $\\pi \\times (${lt.map((x) => '2' + x).join('+')})\\div 2=${piSum}$（cm）。${segs.join('，')} を直径とする半円の弧の長さは，それぞれ ${lt.map((x) => `$\\pi ${x}$ cm`).join('，')} である。`;
      /* 検算：数値で弧の長さを比べる */
      chkEq(F(Math.round(smalls.reduce((s, z) => s + z.r, 0) * 1000)), F(Math.round((L / 2) * 1000)), 'semi');
      const fig = exFit(objs, [], 0.6, 250);
      if (ask === 'eq') {
        return { q: `${head}AB を直径とする半円の弧の長さは，${segs.join('，')} を直径とする ${n} つの半円の弧の長さの和に等しくなります。このことを説明しなさい。`,
          a: `${arcs}その和は $${piSum}$（cm）だから，AB を直径とする半円の弧の長さに等しい。`, fig,
          e: `【考え方】半円の弧の長さは 直径×π÷2。直径が $2a$ cm なら弧の長さは $\\pi a$ cm になる。\nAB は $${lt.map((x) => '2' + x).join('+')}$ cm だから，AB を直径とする半円の弧は $\\pi (${lt.join('+')})$ cm\n小さい半円の弧の和は $${piSum}=\\pi (${lt.join('+')})$ cm\nよって，2 つの長さは等しい。` };
      }
      return { q: `${head}図の色のついた部分のまわりの長さを，$${lt.join('$，$')}$ を使って表しなさい。`,
        a: `$${lt.map((x) => `2\\pi ${x}`).join('+')}$（cm）`, fig, sp: 18,
        e: `【考え方】色のついた部分のまわりは，大きい半円の弧と，小さい半円の弧をすべて合わせたもの。半円の弧の長さは 直径×π÷2。\nAB を直径とする半円の弧は $\\pi (${lt.join('+')})=${piSum}$ cm\n小さい半円の弧の和は $${piSum}$ cm\nたして $(${piSum})+(${piSum})=${lt.map((x) => `2\\pi ${x}`).join('+')}$（cm）` };
    } });

  /* ---- 体積が等しくなる高さ ---- */
  const VSH = {
    cyl: { nm: '円柱', base: (x) => `底面の半径が $${x}$ cm`, co: F(1), b: (x) => `\\pi ${x}^{2}`, bb: (x) => `\\pi (${x})^{2}`, round: true },
    cone: { nm: '円すい', base: (x) => `底面の半径が $${x}$ cm`, co: F(1, 3), b: (x) => `\\pi ${x}^{2}`, bb: (x) => `\\pi (${x})^{2}`, round: true },
    prism: { nm: '正四角柱', base: (x) => `底面の 1 辺が $${x}$ cm`, co: F(1), b: (x) => `${x}^{2}`, bb: (x) => `(${x})^{2}`, round: false },
    pyr: { nm: '正四角すい', base: (x) => `底面の 1 辺が $${x}$ cm`, co: F(1, 3), b: (x) => `${x}^{2}`, bb: (x) => `(${x})^{2}`, round: false },
  };
  T({ id: 'shiki_x_samevol', unit: 'shiki', level: 3, sub: 'riyo', name: '体積が等しくなる立体の高さ（文字式・等式の変形）', kw: '体積 等しい 高さ 円柱 円すい 角柱 角すい 文字式 半径 何倍',
    instr: Q, sp: 20, pts: 6,
    gen(r) {
      const [A, B] = r.pick([['cyl', 'cone'], ['cone', 'cyl'], ['cyl', 'cyl'], ['cone', 'cone'], ['prism', 'pyr'], ['pyr', 'prism'], ['cyl', 'cone']]);
      const k = r.pick([F(2), F(3), F(1, 2), F(3, 2), F(2)]), SA = VSH[A], SB = VSH[B], v = SA.round ? 'r' : 'a';
      const kx = kv(k, v), coefB = SB.co.mul(k).mul(k), H = SA.co.div(coefB);
      chkEq(SB.co.mul(k.mul(k)).mul(H), SA.co, 'samevol');
      if (H.eq(1)) throw new Error('same');
      const ct = (c) => cTx(c);
      return {
        q: `${SA.base(v)}，高さが $h$ cm の${SA.nm} A と，${SB.base(kx)} の${SB.nm} B があります。B の体積が A の体積と等しくなるのは，B の高さが何 cm のときですか。$h$ を使って表しなさい。`,
        a: `$${pTx(pm(H, 'h'))}$ cm`,
        e: `【考え方】2 つの立体の体積を式にして，等しいとおき，B の高さ $x$ について解く。\nA の体積は $${ct(SA.co)}${SA.b(v)}h$，B の体積は $${ct(SB.co)}${SB.bb(kx)}\\times x$（B の高さを $x$ cm とする）\n等しいから $${ct(SB.co)}${SB.bb(kx)}\\times x=${ct(SA.co)}${SA.b(v)}h$\nかっこをはずして整理すると $${ct(coefB)}${SB.b(v)}x=${ct(SA.co)}${SA.b(v)}h$\n両辺を $${ct(coefB)}${SB.b(v)}$ でわって $x=${pTx(pm(H, 'h'))}$`,
      };
    } });

  /* ---- 平均の式と等式の変形 ---- */
  T({ id: 'shiki_x_heikin', unit: 'shiki', level: 3, sub: 'atai', name: '全体の平均を式に表して，〜について解く', kw: '平均 平均点 全体 等式の変形 について解く 男子 女子 組',
    instr: Q, sp: 22, pts: 6,
    gen(r) {
      const o = tryUntil(() => { const g = r.int(2, 8), p = r.int(1, 4), q = r.int(1, 4); return { g, p, q, m: g * p, n: g * q }; },
        (z) => z.p !== z.q && gcd(z.p, z.q) === 1 && z.m + z.n <= 40 && z.m + z.n >= 15 && z.p + z.q <= 7);
      const { g, p, q, m, n } = o, t = r.pick(['a', 'b']);
      const sc = r.pick([
        { s: `あるクラスで数学のテストを行ったところ，男子 ${m} 人の平均点は $a$ 点，女子 ${n} 人の平均点は $b$ 点，クラス全体の平均点は $c$ 点でした。`, u: '点' },
        { s: `A 組 ${m} 人と B 組 ${n} 人が同じテストを受けたところ，A 組の平均点は $a$ 点，B 組の平均点は $b$ 点，2 つの組を合わせた全体の平均点は $c$ 点でした。`, u: '点' },
        { s: `ハンドボール投げで，1 班 ${m} 人の記録の平均は $a$ m，2 班 ${n} 人の記録の平均は $b$ m，両方の班を合わせた全員の記録の平均は $c$ m でした。`, u: 'm' },
      ]);
      const cP = `\\frac{${m}a+${n}b}{${m + n}}`, cS = g > 1 ? `=\\frac{${cf(p, 'a')}+${cf(q, 'b')}}{${p + q}}` : '';
      /* (p+q)c = pa+qb を t について解く */
      const ct = t === 'a' ? p : q, N = t === 'a' ? c2Sum([[p + q, 'c'], [-q, 'b']]) : c2Sum([[p + q, 'c'], [-p, 'a']]), sol = xSolve(N, ct);
      const vals = { a: F(62), b: F(71), c: F(62 * p + 71 * q, p + q) };
      chkEq(pEval(N, vals).div(ct), vals[t], 'heikin');
      chkEq(vals.c, F(62 * m + 71 * n, m + n), 'heikin2');
      const other = t === 'a' ? `${cf(q, 'b')}` : `${cf(p, 'a')}`;
      return {
        q: `${sc.s}$c$ を $a$，$b$ を使った式で表しなさい。また，その等式を $${t}$ について解きなさい。`,
        a: `$c=${cP}${cS}$，$${t}=${sol}$`,
        e: `【考え方】平均＝（合計）÷（人数）。全体の合計は，それぞれの合計をたしたもの。\n合計は $${m}a+${n}b$（${sc.u}），人数は ${m}+${n}＝${m + n}（人）だから $c=${cP}$${g > 1 ? `\n分子と分母を ${g} でわって約分して $c${cS}$` : ''}\n両辺に ${p + q} をかけて $${p + q}c=${cf(p, 'a')}+${cf(q, 'b')}$\n$${other}$ を移項して $${cf(ct, t)}=${xNum(N)}$${ct === 1 ? '' : `\n両辺を ${ct} でわって $${t}=${sol}$`}`,
      };
    } });

  /* ---- 数表の数の性質（図） ---- */
  const KZ = {
    cross: { g: (k) => `上の数は $n-${k}$，下の数は $n+${k}$，左の数は $n-1$，右の数は $n+1$。和を計算して $5n$ の形にする。`, cells: [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], d: '十字の形に並んだ 5 つの数', st: '囲んだ 5 つの数の和は，まん中の数の 5 倍になります。', who: 'まん中の数',
      chk: (v) => v.reduce((s, x) => s + x, 0) === 5 * v[0],
      a: (k) => `まん中の数を $n$ とすると，上の数は $n-${k}$，下の数は $n+${k}$，左の数は $n-1$，右の数は $n+1$ と表せる。5 つの数の和は $(n-${k})+(n-1)+n+(n+1)+(n+${k})=5n$ だから，まん中の数の 5 倍である。` },
    x: { g: (k) => `左上の数は $n-${k + 1}$（上へ 1 段で $-${k}$，左へ 1 で $-1$），右上は $n-${k - 1}$，左下は $n+${k - 1}$，右下は $n+${k + 1}$。和を計算して $5n$ の形にする。`, cells: [[0, 0], [-1, -1], [-1, 1], [1, -1], [1, 1]], d: '×の形に並んだ 5 つの数', st: '囲んだ 5 つの数の和は，まん中の数の 5 倍になります。', who: 'まん中の数',
      chk: (v) => v.reduce((s, x) => s + x, 0) === 5 * v[0],
      a: (k) => `まん中の数を $n$ とすると，左上の数は $n-${k + 1}$，右上の数は $n-${k - 1}$，左下の数は $n+${k - 1}$，右下の数は $n+${k + 1}$ と表せる。5 つの数の和は $(n-${k + 1})+(n-${k - 1})+n+(n+${k - 1})+(n+${k + 1})=5n$ だから，まん中の数の 5 倍である。` },
    sq: { g: (k) => `右上の数は $n+1$，左下は $n+${k}$，右下は $n+${k + 1}$。「左上＋右下」と「右上＋左下」をそれぞれ $n$ の式で表して比べる。`, cells: [[0, 0], [0, 1], [1, 0], [1, 1]], d: '正方形の形に並んだ 4 つの数', st: '左上の数と右下の数の和は，右上の数と左下の数の和に等しくなります。', who: '左上の数',
      chk: (v) => v[0] + v[3] === v[1] + v[2],
      a: (k) => `左上の数を $n$ とすると，右上の数は $n+1$，左下の数は $n+${k}$，右下の数は $n+${k + 1}$ と表せる。左上と右下の数の和は $n+(n+${k + 1})=2n+${k + 1}$，右上と左下の数の和は $(n+1)+(n+${k})=2n+${k + 1}$ だから，等しい。` },
    diag: { g: (k) => `左上の数は $n-${k + 1}$（上へ 1 段で $-${k}$，左へ 1 で $-1$），右下の数は $n+${k + 1}$。和を計算して $3n$ の形にする。`, cells: [[0, 0], [-1, -1], [1, 1]], d: '左上から右下へななめに並んだ 3 つの数', st: '囲んだ 3 つの数の和は，まん中の数の 3 倍になります。', who: 'まん中の数',
      chk: (v) => v[0] + v[1] + v[2] === 3 * v[0],
      a: (k) => `まん中の数を $n$ とすると，左上の数は $n-${k + 1}$，右下の数は $n+${k + 1}$ と表せる。3 つの数の和は $(n-${k + 1})+n+(n+${k + 1})=3n$ だから，まん中の数の 3 倍である。` },
    rect: { g: (k) => `上の段は $n$，$n+1$，$n+2$，1 段下の段は $n+${k}$，$n+${k + 1}$，$n+${k + 2}$。和を計算して $3\\times$（整数）の形にする。`, cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], d: '横に 3 つ，縦に 2 つ並んだ 6 つの数', st: '囲んだ 6 つの数の和は，3 の倍数になります。', who: '左上の数',
      chk: (v) => v.reduce((s, x) => s + x, 0) % 3 === 0,
      a: (k) => `左上の数を $n$ とすると，上の段の数は $n$，$n+1$，$n+2$，下の段の数は $n+${k}$，$n+${k + 1}$，$n+${k + 2}$ と表せる。6 つの数の和は $6n+${3 * k + 6}=3(2n+${k + 2})$。$2n+${k + 2}$ は整数だから，3 の倍数である。` },
  };
  T({ id: 'shiki_x_kazuhyo', unit: 'shiki', level: 3, sub: 'riyo', name: '数表で囲んだ数の性質（十字・×・正方形・ななめ）', kw: '数表 自然数 並べる 囲む 和 説明 十字 規則 文字式',
    instr: Q, sp: 24, pts: 6,
    gen(r) {
      const k = r.pick([5, 6, 8, 9]), R = 5, sh = KZ[r.pick(Object.keys(KZ))];
      const ws = sh.cells.map((c) => c[0]), cs = sh.cells.map((c) => c[1]);
      const w0 = r.int(-Math.min(...ws), R - 1 - Math.max(...ws)), c0 = r.int(-Math.min(...cs), k - 1 - Math.max(...cs));
      const num = (w, c) => w * k + c + 1;
      /* 表のどこで囲んでも成り立つか，総当たりで確かめる */
      for (let w = -Math.min(...ws); w <= 30; w++) for (let c = -Math.min(...cs); c <= k - 1 - Math.max(...cs); c++) if (!sh.chk(sh.cells.map(([dw, dc]) => num(w + dw, c + dc)))) throw new Error('kazuhyo');
      const on = new Set(sh.cells.map(([dw, dc]) => `${w0 + dw},${c0 + dc}`)), objs = [], Y = (w) => R - w;
      for (let w = 0; w < R; w++) for (let c = 0; c < k; c++) objs.push(DK.poly([[c, Y(w) - 1], [c + 1, Y(w) - 1], [c + 1, Y(w)], [c, Y(w)]], [], on.has(`${w},${c}`) ? 'soft' : 'none', { w: 0.8 }));
      for (let w = 0; w < R; w++) for (let c = 0; c < k; c++) objs.push(DK.txt([c + 0.5, Y(w) - 0.5], String(num(w, c)), { sz: 12 }));
      on.forEach((s) => {
        const [w, c] = s.split(',').map(Number);
        if (!on.has(`${w - 1},${c}`)) objs.push(DK.seg([c, Y(w)], [c + 1, Y(w)], { w: 2.6 }));
        if (!on.has(`${w + 1},${c}`)) objs.push(DK.seg([c, Y(w) - 1], [c + 1, Y(w) - 1], { w: 2.6 }));
        if (!on.has(`${w},${c - 1}`)) objs.push(DK.seg([c, Y(w) - 1], [c, Y(w)], { w: 2.6 }));
        if (!on.has(`${w},${c + 1}`)) objs.push(DK.seg([c + 1, Y(w) - 1], [c + 1, Y(w)], { w: 2.6 }));
      });
      objs.push(DK.txt([k / 2, -0.55], '⋮', { sz: 13 }));
      return {
        q: `右の表は，自然数を 1 から順に，1 段に ${k} 個ずつ並べたものです。この表の中で，図の太線のように${sh.d}を囲みます。どこを囲んでも，${sh.st}このことを，${sh.who}を $n$ として説明しなさい。`,
        a: sh.a(k), e: `【考え方】この表では，右どなりの数は $+1$，1 段下の数は $+${k}$ になる。${sh.who}を $n$ とおいて，囲んだ数を $n$ で表す。\n${sh.g(k)}`, fig: DK.fig(k, R + 1, 24, objs.map((o) => { const c = Object.assign({}, o), up = (q) => [q[0], q[1] + 1]; if (c.pts) c.pts = c.pts.map(up); if (c.a) c.a = up(c.a); if (c.b) c.b = up(c.b); if (c.p) c.p = up(c.p); return c; })),
      };
    } });

  /* ---- 式の値（式を 1 つのまとまりとみる） ---- */
  T({ id: 'shiki_x_atai_kufu', unit: 'shiki', level: 3, sub: 'atai', name: '式の値（2x−y=3 のとき…，式をまとまりとみる）', kw: '式の値 工夫 まとまり 代入 簡単にする 文字の値がわからない',
    instr: Q, sp: 16, pts: 5,
    gen(r) {
      const [u, v] = ['x', 'y'];
      const o = tryUntil(() => {
        const p = r.int(1, 3), q = r.nz(-3, 3), Lz = c2Sum([[p, u], [q, v]]), c = r.nz(-6, 6), k = r.pick([2, 3, 4, -2, -3, 5]), d = r.pick([0, 0, r.nz(-5, 5)]);
        const m = r.int(2, 5), n = r.int(2, 4), P = c2Sum([[r.nz(-5, 5), u], [r.nz(-5, 5), v], [d ? r.nz(-4, 4) : 0, '']]);
        const target = pAdd(pSc(Lz, k), pm(d, '')), Qn = pSc(pSub(pSc(P, m), target), F(1, n));
        return { p, q, Lz, c, k, d, m, n, P, Qn, target };
      }, (z) => gcd(z.p, Math.abs(z.q)) === 1 && Math.abs(z.p) !== Math.abs(z.q) && [...z.Qn.values()].every((x) => x.isInt && Math.abs(x.n) <= 9) && z.Qn.get('x') && z.Qn.get('y') && z.P.size >= 2
        && pSub(z.P, pSc(z.Lz, z.P.get('x') ? z.P.get('x').div(z.p) : 1)).size > 0, 6000);
      const { Lz, c, k, d, m, n, P, Qn, target } = o;
      chkEq(pEval(pSub(pSc(P, m), pSc(Qn, n)), { x: 5, y: -7 }), pEval(target, { x: 5, y: -7 }), 'kufu');
      const E = `${m}(${pTx(P)})-${n}(${pTx(Qn)})`, val = k * c + d;
      return {
        q: `$${pTx(Lz)}=${c}$ のとき，$${E}$ の値を求めなさい。`,
        a: `$${val}$`,
        e: `【考え方】$x$，$y$ の値はわからないので，式を簡単にして，$${pTx(Lz)}$ をふくむ形をつくる。\n$${E}=${c2Join(pTx(pSc(P, m)), pTx(pSc(Qn, -n)))}$\n$=${pTx(target)}$\n$${pTx(target)}=${k}(${pTx(Lz)})${d ? (d > 0 ? '+' : '') + d : ''}$ と，$${pTx(Lz)}$ をひとまとまりにして表せる。\n$${pTx(Lz)}=${c}$ を代入して $${k}\\times ${txp(c)}${d ? (d > 0 ? '+' : '') + d : ''}=${val}$`,
      };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- 数当て ---- */
  T({ id: 'shiki_x_big_trick', kind: 'block', unit: 'shiki', level: 3, sub: 'riyo', name: '数当てのしくみ（2 けたの自然数・大問）', kw: '数当て 2けた 十の位 一の位 しくみ 説明 文字式 手順',
    gen(r) {
      const [p, q] = r.pick([[2, 5], [5, 2]]), s = r.int(3, 9), qs = q * s;
      const N = r.int(12, 98), a = Math.floor(N / 10), b = N % 10, res = q * (p * a + s) + b;
      const N2 = tryUntil(() => r.int(13, 97), (x) => x !== N && x % 10 !== 0), R2 = q * (p * Math.floor(N2 / 10) + s) + (N2 % 10);
      chkEq(res - qs, N, 'trick'); chkEq(R2 - qs, N2, 'trick2');
      return {
        instr: `A さんは，次のような数当てをしました。\n① 2 けたの自然数を 1 つ思いうかべる。\n② その数の十の位の数を ${p} 倍し，${s} をたす。\n③ ②の結果を ${q} 倍し，思いうかべた数の一の位の数をたす。\n③の結果を聞くと，A さんは，思いうかべた数を当てることができます。次の問いに答えなさい。`,
        items: [
          { q: `思いうかべた数が ${N} のとき，③の結果を求めなさい。`, a: `${res}`, e: `【考え方】手順のとおりに，順に計算する。\n十の位の数は ${a}，一の位の数は ${b}\n十の位の数を ${p} 倍して ${s} をたすと $${a}\\times ${p}+${s}=${p * a + s}$\nそれを ${q} 倍して一の位の数をたすと $${p * a + s}\\times ${q}+${b}=${res}$`, sp: 8, pts: 3, lv: 1 },
          { q: '思いうかべた数の十の位の数を $a$，一の位の数を $b$ として，③の結果を $a$，$b$ を使った式で表しなさい。', a: `$${q}(${p}a+${s})+b=10a+b+${qs}$`, e: `【考え方】手順を，$a$，$b$ を使って順に式にする。\n十の位の数を ${p} 倍して ${s} をたすから $${p}a+${s}$\nそれを ${q} 倍して，一の位の数 $b$ をたすから $${q}(${p}a+${s})+b$\nかっこをはずして $${q * p}a+${qs}+b=10a+b+${qs}$`, sp: 10, pts: 4, lv: 2 },
          { q: `③の結果が ${R2} のとき，思いうかべた数を求めなさい。`, a: `${N2}`, e: `【考え方】最後の結果は，$a$，$b$ を使って $10a+b+${qs}$ と表せる。これが ${R2} に等しい。\n$10a+b+${qs}=${R2}$\n${qs} を移項して $10a+b=${R2 - qs}$\n$10a+b$ は，十の位が $a$，一の位が $b$ の数だから，思いうかべた数は ${N2}`, sp: 10, pts: 4, lv: 2 },
          { q: `③の結果から ${qs} をひくと，いつも思いうかべた数になります。そのわけを説明しなさい。`, a: `(2) より，③の結果は $10a+b+${qs}$ と表せる。これから ${qs} をひくと $10a+b$ となり，これは十の位の数が $a$，一の位の数が $b$ の 2 けたの自然数，つまり思いうかべた数である。`, e: `【考え方】最後の結果を $a$，$b$ の式で表すと $10a+b+${qs}$ になる。${qs} をひくと $10a+b$ だけが残ることを示す。\n$10a+b$ は，十の位が $a$，一の位が $b$ の 2 けたの自然数，つまり思いうかべた数を表す。\nだから，最後の結果から ${qs} をひけば，思いうかべた数がわかる。`, sp: 26, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 長方形を回転させた円柱（図） ---- */
  T({ id: 'shiki_x_big_rotate', kind: 'block', unit: 'shiki', level: 3, sub: 'riyo', name: '長方形を回転させてできる 2 つの円柱（大問）', kw: '回転体 円柱 長方形 体積 側面積 何倍 単項式の除法 説明',
    gen(r) {
      const [a, b] = r.pick([['a', 'b'], ['x', 'y']]), ax2 = r.pick(['BC', 'AD']), dir = r.pick(['PQ', 'QP']);
      const W = r.pick([4, 4.5, 5, 6]), H = r.pick([2.4, 2.8, 3.2]);
      const A = [0, H], B = [0, 0], C = [W, 0], D = [W, H], ctr = [W / 2, H / 2];
      const objs = [DK.poly([A, B, C, D], [], 'soft'), DK.pt(A, 'A', 'nw'), DK.pt(B, 'B', 'sw'), DK.pt(C, 'C', 'se'), DK.pt(D, 'D', 'ne'),
        DK.dimAway(A, B, `${a} cm`, ctr, 0.6), DK.dimAway(B, C, `${b} cm`, ctr, 0.6)];
      const VP = `\\pi ${a}${b}^{2}`, VQ = `\\pi ${a}^{2}${b}`;
      const ratio = dir === 'PQ' ? `\\frac{${b}}{${a}}` : `\\frac{${a}}{${b}}`;
      /* 検算：a=2，b=5 として比べる */
      chkEq(F(2 * 25).div(F(4 * 5)), F(5, 2), 'rot');
      return {
        instr: `右の図のような，縦 $${a}$ cm，横 $${b}$ cm の長方形 ABCD があります。この長方形を，辺 AB を軸として 1 回転させてできる立体を P，辺 ${ax2} を軸として 1 回転させてできる立体を Q とします。次の問いに答えなさい。`,
        fig: exFit(objs, [], 0.8, 200),
        items: [
          { q: `P，Q の体積を，それぞれ $${a}$，$${b}$ を使って表しなさい。`, a: `P＝$${VP}$（cm³），Q＝$${VQ}$（cm³）`, e: `【考え方】円柱の体積＝底面積×高さ＝$\\pi \\times$（半径）$^{2}\\times$（高さ）。回転の軸にした辺が高さ，軸と垂直な辺が半径になる。\nP は辺 AB（$${a}$ cm）が軸だから，高さ $${a}$ cm，半径 $${b}$ cm。$\\pi \\times ${b}^{2}\\times ${a}=${VP}$（cm³）\nQ は辺 ${ax2}（$${b}$ cm）が軸だから，高さ $${b}$ cm，半径 $${a}$ cm。$\\pi \\times ${a}^{2}\\times ${b}=${VQ}$（cm³）`, sp: 12, pts: 4, lv: 2 },
          { q: `${dir === 'PQ' ? 'P' : 'Q'} の体積は，${dir === 'PQ' ? 'Q' : 'P'} の体積の何倍ですか。$${a}$，$${b}$ を使って表しなさい。`, a: `$${ratio}$ 倍`, e: `【考え方】体積の比は，体積の式をわり算にして約分して求める。\n$${dir === 'PQ' ? VP : VQ}\\div ${dir === 'PQ' ? VQ : VP}=\\frac{${dir === 'PQ' ? VP : VQ}}{${dir === 'PQ' ? VQ : VP}}$\n$\\pi$ と，共通の文字を約分して $${ratio}$（倍）`, sp: 10, pts: 4, lv: 3 },
          { q: 'P の側面積と Q の側面積は等しくなります。そのわけを説明しなさい。', a: `P の側面を展開すると，縦 $${a}$ cm，横 $2\\pi ${b}$ cm の長方形になるから，側面積は $${a}\\times 2\\pi ${b}=2\\pi ${a}${b}$（cm²）。Q の側面は，縦 $${b}$ cm，横 $2\\pi ${a}$ cm の長方形になるから，側面積は $${b}\\times 2\\pi ${a}=2\\pi ${a}${b}$（cm²）。よって，等しい。`, e: `【考え方】円柱の側面を展開すると長方形になる。縦は円柱の高さ，横は底面の円周 $2\\pi \\times$（半径）。P，Q それぞれの側面積を $${a}$，$${b}$ で表して比べる。\nP は縦 $${a}$ cm，横 $2\\pi ${b}$ cm だから $2\\pi ${a}${b}$\nQ は縦 $${b}$ cm，横 $2\\pi ${a}$ cm だから $2\\pi ${a}${b}$\n同じ式になるから，側面積は等しい。`, sp: 26, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 2 けたの数の入れかえ（共通） ---- */
  const SWAP = []; for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) SWAP.push({ a, b, A: 10 * a + b, B: 10 * b + a });
  const isSq = (x) => x > 0 && Number.isInteger(Math.sqrt(x));
  const SW_HEAD = '2 けたの自然数 A があり，A の十の位の数と一の位の数を入れかえてできる 2 けたの自然数を B とします。ただし，A の一の位の数は 0 ではないものとします。';
  const SW_SET = 'A の十の位の数を $a$，一の位の数を $b$ とすると，$A=10a+b$，$B=10b+a$（$a$，$b$ は 1 から 9 までの整数）。';
  const abList = (L) => L.map((z) => `$(a,b)=(${z.a},${z.b})$`).join('，');

  /* ---- 応用：和・差が決まった値・倍数になる A ---- */
  T({ id: 'shiki_x_digit_swap', unit: 'shiki', level: 3, sub: 'riyo', name: '入れかえた 2 けたの数の和・差から，もとの数を求める', kw: '2けた 入れかえ 和 差 11の倍数 9の倍数 すべて求める 何個',
    instr: Q, sp: 22, pts: 5,
    gen(r) {
      const kind = r.pick(['d', 's', 'm']);
      if (kind === 'd') {
        const d = r.int(2, 7), L = SWAP.filter((z) => z.A - z.B === 9 * d);
        chkEq(L.length, 9 - d, 'swap d');
        return { q: `${SW_HEAD}A−B＝${9 * d} となるような A をすべて求めなさい。`,
          a: `${L.map((z) => z.A).join('，')}`,
          e: `【考え方】$A-B$ を $a$，$b$ で表すと 9×（整数）の形になることを使い，$a$，$b$ の関係を求める。\n${SW_SET}\n$A-B=(10a+b)-(10b+a)=9(a-b)$ だから，$9(a-b)=${9 * d}$ より $a-b=${d}$\n$b$ は 1 以上，$a$ は 9 以下だから，${abList(L)}\nよって A は ${L.map((z) => z.A).join('，')}` };
      }
      if (kind === 's') {
        const k = r.int(4, 16), L = SWAP.filter((z) => z.A + z.B === 11 * k);
        chkEq(L.length, SWAP.filter((z) => z.a + z.b === k).length, 'swap s');
        return { q: `${SW_HEAD}A+B＝${11 * k} となるような A をすべて求めなさい。`,
          a: `${L.map((z) => z.A).join('，')}`,
          e: `【考え方】$A+B$ を $a$，$b$ で表すと 11×（整数）の形になることを使い，$a$，$b$ の関係を求める。\n${SW_SET}\n$A+B=(10a+b)+(10b+a)=11(a+b)$ だから，$11(a+b)=${11 * k}$ より $a+b=${k}$\n$a$，$b$ は 1 から 9 までの整数だから，${abList(L)}\nよって A は ${L.map((z) => z.A).join('，')}` };
      }
      const t = r.pick([2, 3, 4]), L = SWAP.filter((z) => z.A > z.B && (z.A - z.B) % (9 * t) === 0);
      const ds = [1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x % t === 0), cs = ds.map((x) => SWAP.filter((z) => z.a - z.b === x).length);
      chkEq(cs.reduce((s, x) => s + x, 0), L.length, 'swap m');
      return { q: `${SW_HEAD}A が B より大きく，A−B が ${9 * t} の倍数になるような A は全部で何個ありますか。`,
        a: `${L.length} 個`,
        e: `【考え方】$A-B=9(a-b)$ だから，$A-B$ が ${9 * t} の倍数になるのは，$a-b$ が ${t} の倍数のとき。$a-b$ の値で場合を分けて，A の個数を数える。\n${SW_SET}\n$A>B$ だから $a>b$ で，$a-b$ は 1 以上 8 以下。${t} の倍数は ${ds.map((x) => `$a-b=${x}$`).join('，')}\nそれぞれ A は ${cs.map((x) => x + ' 個').join('，')}\nよって ${cs.join('+')}＝${L.length}（個）` };
    } });

  /* ---- 入試：和・差が自然数の 2 乗になる A ---- */
  T({ id: 'shiki_x_digit_cond', unit: 'shiki', level: 4, sub: 'nyushi', name: '入れかえた 2 けたの数の和・差が自然数の 2 乗になる数（入試）', kw: '入試 2けた 入れかえ 和 差 2乗 平方数 すべて求める 何個 条件',
    instr: Q, sp: 26, pts: 5,
    gen(r) {
      const kind = r.pick(['sq', 'sqgt', 'sqdiff', 'dsq', 'dsqmm', 'dsqt', 'dsqt']);
      const SQ = SWAP.filter((z) => isSq(z.A + z.B)), DSQ = SWAP.filter((z) => isSq(z.A - z.B));
      chkEq(SQ.length, 8, 'sq'); SQ.forEach((z) => chkEq(z.a + z.b, 11, 'sq11'));
      DSQ.forEach((z) => chkEq(z.a - z.b === 1 || z.a - z.b === 4 ? 1 : 0, 1, 'dsq14'));
      const why11 = '$A+B=11a+11b=11(a+b)$。$11(a+b)$ がある自然数の 2 乗になるには，$a+b$ が 11 の倍数でなければならない。$a+b$ は 2 以上 18 以下だから $a+b=11$ で，このとき $A+B=121=11^{2}$ となる。';
      const why14 = '$A-B=9(a-b)=3^{2}(a-b)$ だから，$a-b$ がある自然数の 2 乗になればよい。$a-b$ は 1 以上 8 以下だから，$a-b=1$ または $a-b=4$ である。';
      const e11 = '$A+B=(10a+b)+(10b+a)=11(a+b)$\n$11(a+b)$ が自然数の 2 乗になるには，$a+b$ が 11 の倍数でなければならない。\n$a+b$ は 2 以上 18 以下だから $a+b=11$（このとき $A+B=121=11^{2}$）';
      const e14 = '$A-B=(10a+b)-(10b+a)=9(a-b)=3^{2}(a-b)$ だから，$a-b$ が自然数の 2 乗になればよい。\n$a-b$ は 1 以上 8 以下だから，$a-b=1$ または $a-b=4$';
      const eh = '【考え方】$A$，$B$ を $a$，$b$ で表し，和や差を 11 や 9 の倍数の形にして，2 乗になる条件を考える。\n' + SW_SET + '\n';
      if (kind === 'sq') return { q: `${SW_HEAD}A+B が，ある自然数の 2 乗になるような A をすべて求めなさい。`, a: `${SQ.map((z) => z.A).join('，')}`, e: `${eh}${e11}\nよって ${abList(SQ)}\nA は ${SQ.map((z) => z.A).join('，')}` };
      if (kind === 'sqgt') { const L = SQ.filter((z) => z.A > z.B); return { q: `${SW_HEAD}A が B より大きく，A+B が，ある自然数の 2 乗になるような A をすべて求めなさい。`, a: `${L.map((z) => z.A).join('，')}`, e: `${eh}${e11}\nさらに $a>b$ だから，${abList(L)}\nA は ${L.map((z) => z.A).join('，')}` }; }
      if (kind === 'sqdiff') {
        const mx = Math.max(...SQ.map((z) => z.A - z.B)), z0 = SQ.find((z) => z.A - z.B === mx);
        return { q: `${SW_HEAD}A+B が，ある自然数の 2 乗になるとき，A−B の値のうち，もっとも大きいものを求めなさい。`, a: `${mx}`, e: `${eh}${e11}\n$A-B=9(a-b)$ だから，$a-b$ がもっとも大きいときを考える。$a+b=11$ で $a$ が最大の 9 のとき $b=2$ だから $a-b=${z0.a - z0.b}$\nよって $9\\times ${z0.a - z0.b}=${mx}$` };
      }
      const c1 = SWAP.filter((z) => z.a - z.b === 1), c4 = SWAP.filter((z) => z.a - z.b === 4);
      if (kind === 'dsq') { chkEq(DSQ.length, c1.length + c4.length, 'dsq'); return { q: `${SW_HEAD}A−B が，ある自然数の 2 乗になるような A は全部で何個ありますか。`, a: `${DSQ.length} 個`, e: `${eh}${e14}\n$a-b=1$ のとき ${c1.length} 個，$a-b=4$ のとき ${c4.length} 個あるから，全部で ${c1.length}+${c4.length}＝${DSQ.length}（個）` }; }
      if (kind === 'dsqmm') {
        const mx = Math.max(...DSQ.map((z) => z.A)), mn = Math.min(...DSQ.map((z) => z.A));
        return { q: `${SW_HEAD}A−B が，ある自然数の 2 乗になるような A のうち，もっとも大きい数ともっとも小さい数を求めなさい。`, a: `もっとも大きい数 ${mx}，もっとも小さい数 ${mn}`, e: `${eh}${e14}\n$a-b=1$ のとき A は 21，32，…，98，$a-b=4$ のとき A は 51，62，…，95\nよって，もっとも大きい数は ${mx}，もっとも小さい数は ${mn}` };
      }
      const t = r.pick([3, 4, 5]), L = DSQ.filter((z) => (z.A + z.B) % t === 0).sort((x, y) => x.A - y.A);
      const L1 = L.filter((z) => z.a - z.b === 1), L4 = L.filter((z) => z.a - z.b === 4);
      L.forEach((z) => chkEq((z.a + z.b) % t, 0, 'dsqt'));
      const part = (LL, d) => (LL.length ? `$a-b=${d}$ のとき ${abList(LL)}` : `$a-b=${d}$ のときはない`);
      return { q: `${SW_HEAD}A−B が，ある自然数の 2 乗になり，さらに A+B が ${t} の倍数になるような A をすべて求めなさい。`,
        a: `${L.map((z) => z.A).join('，')}`,
        e: `${eh}${e14}\nまた，$A+B=11(a+b)$ が ${t} の倍数になるのは，$a+b$ が ${t} の倍数のとき\n${part(L1, 1)}，${part(L4, 4)}\nよって A は ${L.map((z) => z.A).join('，')}` };
    } });

  /* ---- 入試：百の位の数字を一の位に移した数 ---- */
  T({ id: 'shiki_x_digit_move', unit: 'shiki', level: 4, sub: 'nyushi', name: '百の位の数字を一の位に移した 3 けたの数との差（入試）', kw: '入試 3けた 位を移す 差 9の倍数 すべて求める 2けたの数とみる 場合分け',
    instr: Q, sp: 30, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const dir = r.pick(['NM', 'MN']), k = r.int(5, 80), sols = [];
        for (let N = 100; N <= 999; N++) { const a = Math.floor(N / 100), b = Math.floor(N / 10) % 10, c = N % 10; if (b === 0) continue; const M = 100 * b + 10 * c + a; if ((dir === 'NM' ? N - M : M - N) === 9 * k) sols.push({ N, a, t: 10 * b + c }); }
        return { dir, k, sols };
      }, (z) => z.sols.length >= 2 && z.sols.length <= 5);
      const { dir, k, sols } = o, K = 9 * k;
      /* 別の計算：10b+c＝11a∓k が 10 以上 99 以下 */
      sols.forEach((z) => chkEq(z.t, dir === 'NM' ? 11 * z.a - k : 11 * z.a + k, 'move'));
      const rel = dir === 'NM' ? `11a-${k}` : `11a+${k}`;
      return {
        q: `3 けたの自然数 N の百の位の数字を一の位に移してできる 3 けたの自然数を M とします。たとえば，N＝258 のとき M＝582 です。ただし，N の十の位の数は 0 ではないものとします。${dir === 'NM' ? 'N−M' : 'M−N'}＝${K} となるような N をすべて求めなさい。`,
        a: `${sols.map((z) => z.N).join('，')}`,
        e: `【考え方】N，M を各位の数で表し，差を 9×（整数）の形にして，$10b+c$ が 2 けたの数になる条件で調べる。\nN の百の位を $a$，十の位を $b$，一の位を $c$ とすると，N＝$100a+10b+c$，M＝$100b+10c+a$\n${dir === 'NM' ? `N−M＝$99a-90b-9c=9(11a-10b-c)$` : `M−N＝$90b+9c-99a=9(10b+c-11a)$`} が ${K} だから $10b+c=${rel}$\n$10b+c$ は十の位が $b$（1 以上）の 2 けたの数だから，10 以上 99 以下。$a$ を 1 から 9 まで調べると，${sols.map((z) => `$a=${z.a}$ のとき $10b+c=${z.t}$`).join('，')}\nよって N は ${sols.map((z) => z.N).join('，')}`,
      };
    } });

  /* ---- 入試：ある式が倍数ならば別の式も倍数 ---- */
  T({ id: 'shiki_x_cond_mult', unit: 'shiki', level: 4, sub: 'nyushi', name: 'ある式が倍数ならば別の式も倍数になる（説明・入試）', kw: '入試 説明 倍数 ならば 条件 代入 整数 m n 文字式',
    instr: Q, sp: 30, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const d = r.pick([3, 5, 7, 7, 11]), p = r.pick([1, 2, 3, -1, -2, -3]), al = r.int(2, 5), ga = r.pick([-2, -1, 1, 2]);
        return { d, p, al, ga, be: al * p + d * ga };
      }, (z) => z.al % z.d !== 0 && z.be !== 0 && Math.abs(z.be) <= 12 && Math.abs(z.p) < z.d && Math.abs(z.be) !== 1 * z.d);
      const { d, p, al, ga, be } = o;
      const L1 = pTx(c2Sum([[1, 'm'], [p, 'n']])), L2 = pTx(c2Sum([[al, 'm'], [be, 'n']]));
      for (let m = -12; m <= 12; m++) for (let n = -12; n <= 12; n++) if (md(m + p * n, d) === 0) chkEq(md(al * m + be * n, d), 0, 'cond');
      const mTx = pTx(c2Sum([[d, 'k'], [-p, 'n']])), ex = pTx(c2Sum([[al * d, 'k'], [be - al * p, 'n']])), fac = pTx(c2Sum([[al, 'k'], [ga, 'n']]));
      chkEq(be - al * p, d * ga, 'cond2');
      return {
        q: `$m$，$n$ を整数とします。$${L1}$ が ${d} の倍数であるとき，$${L2}$ も ${d} の倍数になります。このことを説明しなさい。`,
        a: `$${L1}$ は ${d} の倍数だから，整数 $k$ を使って $${L1}=${d}k$ と表せる。これより $m=${mTx}$。これを $${L2}$ に代入すると，$${L2}=${al}(${mTx})${be > 0 ? '+' : '-'}${Math.abs(be) === 1 ? '' : Math.abs(be)}n=${ex}=${d}(${fac})$。$${fac}$ は整数だから，$${L2}$ は ${d} の倍数である。`,
        e: `【考え方】$${L1}$ が ${d} の倍数だから，整数 $k$ を使って $${L1}=${d}k$ とおき，$m$ を $n$，$k$ で表す。\n$m=${mTx}$ を $${L2}$ に代入して，$n$，$k$ の式にする。\n$${L2}=${ex}$ を ${d} でくくって $${d}(${fac})$ の形にする。\n$${fac}$ は整数だから，${d} の倍数になる。`,
      };
    } });

  /* ---- 半径・高さを % 変えたときの体積 ---- */
  T({ id: 'shiki_x_pct_vol', unit: 'shiki', level: 3, sub: 'riyo', name: '半径・高さを % 変えたときの体積の増減', kw: '割合 パーセント 増える 減る 円柱 円すい 正四角柱 体積 文字式',
    instr: Q, sp: 22, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const p = r.pick([10, 20, 25, 30, 40, 50]), q = r.pick([10, 20, 25, 30, 40, 50, 60]), sp = r.pick([1, 1, -1]), sq = -sp;
        const fr = F(100 + sp * p, 100), fh = F(100 + sq * q, 100), f = fr.mul(fr).mul(fh);
        return { p, q, sp, sq, fr, fh, f, pc: f.sub(1).mul(100) };
      }, (z) => z.pc.isInt && z.pc.n !== 0 && Math.abs(z.pc.n) <= 60);
      const { p, q, sp, fr, fh, f, pc } = o, sh = r.pick(['cyl', 'cone', 'prism']);
      const d = (x) => decStr(x), nm2 = { cyl: '円柱', cone: '円すい', prism: '正四角柱' }[sh];
      const rr = sh === 'prism' ? '底面の 1 辺' : '底面の半径', v = sh === 'prism' ? 'a' : 'r';
      const V0 = sh === 'cyl' ? `\\pi ${v}^{2}h` : sh === 'cone' ? `\\frac{1}{3}\\pi ${v}^{2}h` : `${v}^{2}h`;
      const V1 = sh === 'cyl' ? `\\pi \\times (${d(fr)}${v})^{2}\\times ${d(fh)}h=${d(f)}\\pi ${v}^{2}h` : sh === 'cone' ? `\\frac{1}{3}\\pi \\times (${d(fr)}${v})^{2}\\times ${d(fh)}h=${d(f)}\\times \\frac{1}{3}\\pi ${v}^{2}h` : `(${d(fr)}${v})^{2}\\times ${d(fh)}h=${d(f)}${v}^{2}h`;
      chkEq(F(Math.round(fr.v * fr.v * fh.v * 1e6)), F(Math.round(f.v * 1e6)), 'pct');
      return {
        q: `${nm2}の${rr}を ${p}% ${sp > 0 ? '長く' : '短く'}し，高さを ${q}% ${sp > 0 ? '短く' : '長く'}すると，体積はもとの体積と比べて何% 増えますか，または減りますか。`,
        a: `${Math.abs(pc.n)}% ${pc.n > 0 ? '増える' : '減る'}`,
        e: `【考え方】もとの${rr}と高さを文字で表し，変えたあとの体積がもとの体積の何倍になるかを求める。\nもとの${rr}を $${v}$ cm，高さを $h$ cm とすると，もとの体積は $${V0}$（cm³）\n変えたあとの${rr}は $${d(fr)}${v}$ cm，高さは $${d(fh)}h$ cm だから，体積は $${V1}$（cm³）\n$${d(fr)}^{2}=${d(fr.mul(fr))}$，$${d(fr.mul(fr))}\\times ${d(fh)}=${d(f)}$\nもとの体積の ${d(f)} 倍だから，${Math.abs(pc.n)}% ${pc.n > 0 ? '増える' : '減る'}`,
      };
    } });

  /* ---- いつも偶数・奇数・3 の倍数になる式を選ぶ ---- */
  const ALW = {
    '偶数': { ok: (v) => md(v, 2) === 0, T: [
      ['2m+4n', (m, n) => 2 * m + 4 * n, '$2m+4n=2(m+2n)$ で，$m+2n$ は整数だから，いつも偶数'],
      ['(2m+1)+(2n+1)', (m, n) => 2 * m + 2 * n + 2, '$(2m+1)+(2n+1)=2(m+n+1)$ で，$m+n+1$ は整数だから，いつも偶数'],
      ['m(m+1)', (m) => m * (m + 1), '$m$ と $m+1$ は連続する 2 つの整数で，どちらか一方は偶数だから，その積はいつも偶数'],
      ['3(m+n)+(m-3n)', (m) => 4 * m, '$3(m+n)+(m-3n)=4m=2\\times 2m$ で，$2m$ は整数だから，いつも偶数'],
      ['(m+1)+(m-1)', (m) => 2 * m, '$(m+1)+(m-1)=2m$ だから，いつも偶数']],
      F: ['m+n', 'm+3n', '2(m+n)+1', 'mn', '3m+1'] },
    '奇数': { ok: (v) => md(v, 2) === 1, T: [
      ['2(m+n)+3', (m, n) => 2 * m + 2 * n + 3, '$2(m+n)+3=2(m+n+1)+1$ で，$m+n+1$ は整数だから，いつも奇数'],
      ['m(m+1)+1', (m) => m * (m + 1) + 1, '$m(m+1)$ は連続する 2 つの整数の積で偶数だから，それに 1 をたした数はいつも奇数'],
      ['(2m+1)+2n', (m, n) => 2 * m + 1 + 2 * n, '$(2m+1)+2n=2(m+n)+1$ で，$m+n$ は整数だから，いつも奇数'],
      ['4m-2n+5', (m, n) => 4 * m - 2 * n + 5, '$4m-2n+5=2(2m-n+2)+1$ で，$2m-n+2$ は整数だから，いつも奇数']],
      F: ['m+n+1', '(2m+1)+(2n+1)', '3m+1', 'm+2n', '2mn'] },
    '3 の倍数': { ok: (v) => md(v, 3) === 0, T: [
      ['3m+6n', (m, n) => 3 * m + 6 * n, '$3m+6n=3(m+2n)$ で，$m+2n$ は整数だから，いつも 3 の倍数'],
      ['(m-1)+m+(m+1)', (m) => 3 * m, '$(m-1)+m+(m+1)=3m$ だから，いつも 3 の倍数'],
      ['2(m+n)+(m-2n)', (m) => 3 * m, '$2(m+n)+(m-2n)=3m$ だから，いつも 3 の倍数'],
      ['m(m+1)(m+2)', (m) => m * (m + 1) * (m + 2), '連続する 3 つの整数の積で，どれか 1 つは 3 の倍数だから，その積はいつも 3 の倍数']],
      F: ['m+2n', '3m+1', '3(m+n)-2n', 'm+n+3', '2m+4n'] },
  };
  /* F の式の値（m，n の式を数で計算する） */
  const ALWF = {
    'm+n': (m, n) => m + n, 'm+3n': (m, n) => m + 3 * n, '2(m+n)+1': (m, n) => 2 * (m + n) + 1, mn: (m, n) => m * n, '3m+1': (m) => 3 * m + 1,
    'm+n+1': (m, n) => m + n + 1, '(2m+1)+(2n+1)': (m, n) => 2 * m + 2 * n + 2, 'm+2n': (m, n) => m + 2 * n, '2mn': (m, n) => 2 * m * n,
    '3(m+n)-2n': (m, n) => 3 * m + n, 'm+n+3': (m, n) => m + n + 3, '2m+4n': (m, n) => 2 * m + 4 * n,
  };
  T({ id: 'shiki_x_always', unit: 'shiki', level: 3, sub: 'riyo', name: 'いつも偶数（奇数・3 の倍数）になる式を選ぶ', kw: '偶数 奇数 3の倍数 いつも 選ぶ 反例 連続する整数の積 整数',
    instr: Q, sp: 24, pts: 5,
    gen(r) {
      const tg = r.pick(Object.keys(ALW)), P = ALW[tg], nT = r.pick([1, 2, 2, 3]);
      const opts = r.shuffle(r.sample(P.T, nT).map((x) => ({ t: x[0], f: x[1], why: x[2], ok: true })).concat(r.sample(P.F, 4 - nT).map((t) => ({ t, f: ALWF[t], ok: false }))));
      const L = ['ア', 'イ', 'ウ', 'エ'], order = [1, 2, 0, 3, -1, -2, 4];
      opts.forEach((o) => {
        let bad = null;
        for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (!P.ok(o.f(i, j)) && !bad) bad = [i, j];
        if (o.ok !== !bad) throw new Error('always');
        if (!o.ok) {
          let ce = null; const usesN = /n/.test(o.t);
          order.forEach((m) => order.forEach((n) => { if (!ce && !P.ok(o.f(m, n)) && (usesN || n === 1)) ce = [m, n]; }));
          o.why = `$${usesN ? `m=${ce[0]}$，$n=${ce[1]}` : `m=${ce[0]}`}$ のとき $${o.f(ce[0], ce[1])}$ で，${tg}ではない`;
        }
      });
      const ans = opts.map((o, i) => (o.ok ? L[i] : null)).filter(Boolean);
      return {
        q: `$m$，$n$ を整数とするとき，次のア〜エの式のうち，その値がいつも${/^\d/.test(tg) ? ' ' : ''}${tg}になるものをすべて選び，記号で答えなさい。\n${opts.map((o, i) => `${L[i]}　$${o.t}$`).join('　　　')}`,
        a: `${ans.join('，')}`,
        e: `【考え方】式を変形して，${tg === '偶数' ? '2×（整数）' : tg === '奇数' ? '2×（整数）+1' : '3×（整数）'}の形にできるかを調べる。できなければ，$m$，$n$ に数を入れて，${tg}にならない例（反例）を 1 つ見つける。\n${opts.map((o, i) => `${L[i]}：${o.why}`).join('\n')}`,
      };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 3 枚のカードでつくる 3 けたの数 ---- */
  T({ id: 'shiki_x_ex_cards', kind: 'block', unit: 'shiki', level: 4, sub: 'nyushi', name: '3 枚のカードでつくるいちばん大きい数と小さい数の差（入試・大問）', kw: '入試 カード 3けた いちばん大きい数 いちばん小さい数 差 99の倍数 何通り 説明',
    gen(r) {
      const tri = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), s = tri.slice().sort((x, y) => y - x), Pn = 100 * s[0] + 10 * s[1] + s[2], Qn = 100 * s[2] + 10 * s[1] + s[0];
      const d = r.int(2, 7);
      let cnt = 0; for (let a = 1; a <= 9; a++) for (let b = 1; b < a; b++) for (let c = 1; c < b; c++) if (a - c === d) cnt++;
      chkEq(cnt, (9 - d) * (d - 1), 'cards'); chkEq(Pn - Qn, 99 * (s[0] - s[2]), 'cards2');
      const pairs = []; for (let c = 1; c + d <= 9; c++) pairs.push(`(${c + d},${c})`);
      return {
        instr: '1 から 9 までの数字が 1 つずつ書かれた 9 枚のカードから 3 枚を取り出し，3 枚のカードを並べて 3 けたの自然数をつくります。取り出した 3 枚のカードの数を $a$，$b$，$c$（$a>b>c$）とし，つくることのできる 3 けたの自然数のうち，いちばん大きい数を P，いちばん小さい数を Q とします。次の問いに答えなさい。',
        items: [
          { q: `取り出したカードが ${tri.join('，')} のとき，P−Q を求めなさい。`, a: `${Pn - Qn}`, e: `【考え方】いちばん大きい数 P は大きい数から順に，いちばん小さい数 Q は小さい数から順に並べる。\nP は ${s.join('，')} の順に並べて ${Pn}，Q は ${s.slice().reverse().join('，')} の順に並べて ${Qn}\n$${Pn}-${Qn}=${Pn - Qn}$`, sp: 8, pts: 3, lv: 1 },
          { q: 'P，Q を，それぞれ $a$，$b$，$c$ を使って表しなさい。', a: 'P＝$100a+10b+c$，Q＝$100c+10b+a$', e: '【考え方】$a>b>c$ だから，P は大きい順に $a$，$b$，$c$，Q は小さい順に $c$，$b$，$a$ と並べた数。\nP は百の位が $a$，十の位が $b$，一の位が $c$ だから $100a+10b+c$\nQ は百の位が $c$，十の位が $b$，一の位が $a$ だから $100c+10b+a$', sp: 8, pts: 3, lv: 2 },
          { q: 'P−Q は，いつも 99 の倍数になります。そのわけを説明しなさい。', a: 'P−Q＝$(100a+10b+c)-(100c+10b+a)=99a-99c=99(a-c)$。$a-c$ は整数だから，$99(a-c)$ は 99 の倍数である。', e: '【考え方】P，Q を $a$，$b$，$c$ で表した式の差をつくる。$b$ の項は消えて，99×（整数）の形になる。\nP−Q＝$(100a+10b+c)-(100c+10b+a)=99a-99c$\n99 でくくって $99(a-c)$\n$a-c$ は整数だから，99 の倍数になる。', sp: 24, pts: 4, lv: 3 },
          { q: `P−Q＝${99 * d} となるような 3 枚のカードの取り出し方は，全部で何通りありますか。`, a: `${cnt} 通り`, e: `【考え方】P−Q＝$99(a-c)$ だから，$a-c$ の値が決まる。$(a,c)$ の組と，その間にある $b$ の数を数える。\n$99(a-c)=${99 * d}$ より $a-c=${d}$\n$(a,c)$ は $${pairs.join('，')}$ の ${9 - d} 組\nそれぞれ，$c<b<a$ となる $b$ が ${d - 1} 通りあるから，$${9 - d}\\times ${d - 1}=${cnt}$（通り）`, sp: 22, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 2 つの円柱の容器と水（図） ---- */
  T({ id: 'shiki_x_ex_water', kind: 'block', unit: 'shiki', level: 4, sub: 'nyushi', name: '底面の半径がちがう 2 つの円柱の容器と水の深さ（入試・大問）', kw: '入試 円柱 容器 水 深さ 移す 底面積 何倍 文字式 等しくする',
    gen(r) {
      const k = r.pick([F(2), F(3)]), k2 = k.mul(k), den = k2.add(1);
      const k2n = k2.n, t = r.pick([1, 2, 2, 3]);
      const wo = tryUntil(() => { const q = r.int(2, 6), y = r.int(q + 1, q + 6); return { q, y, p: y * (t + k2n) - k2n * q }; }, (z) => z.p <= 60 && z.p > t * z.y);
      const { q: qd, y: yd, p } = wo;
      chkEq(p + k2n * qd, (t + k2n) * yd, 'water'); chkEq(den.n, k2n + 1, 'water2');
      const kTx = kv(k, 'r'), hb = pTx(pm(F(1).div(k2), 'h'));
      /* 図：2 つの円柱（正面から見た図） */
      const objs = [], ell = (cx, cy, rx, ry, a0, a1) => { const o = []; for (let i = 0; i <= 36; i++) { const t = ((a0 + ((a1 - a0) * i) / 36) * Math.PI) / 180; o.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return o; };
      const cyl = (cx, R, H, name, lab) => {
        const ry = 0.28 * R;
        objs.push(DK.seg([cx - R, 0], [cx - R, H]), DK.seg([cx + R, 0], [cx + R, H]));
        objs.push(DK.poly(ell(cx, H, R, ry, 0, 360), [], 'soft', { w: 1.5 }));
        objs.push(DK.poly(ell(cx, 0, R, ry, 180, 360), [], 'none', { open: true, w: 1.5 }), DK.poly(ell(cx, 0, R, ry, 0, 180), [], 'none', { open: true, dash: true, w: 1 }));
        objs.push(DK.seg([cx, H], [cx + R, H], { dash: true, w: 1 }), DK.pt([cx, H], '', 'auto', { dot: true }), DK.txt([cx + R / 2, H + ry + 0.42], lab, { sz: 13 }), DK.txt([cx, -ry - 0.75], name, { sz: 14 }));
      };
      const RA = 1.3, RB = 1.3 * k.v, Hc = 3.6;
      cyl(RA, RA, Hc, '容器 A', 'r cm'); cyl(2 * RA + 1.2 + RB, RB, Hc, '容器 B', `${k.n}r cm`);
      return {
        instr: `右の図のように，底面の半径が $r$ cm の円柱の形をした容器 A と，底面の半径が $${kTx}$ cm の円柱の形をした容器 B があります。容器の厚さは考えず，容器は十分な高さがあるものとします。次の問いに答えなさい。`,
        fig: exFit(objs, [], 0.5, 240),
        items: [
          { q: '容器 B の底面積は，容器 A の底面積の何倍ですか。', a: `$${tx(k2)}$ 倍`, e: `【考え方】円柱の底面積は $\\pi \\times$（半径）$^{2}$。A，B の底面積を比べる。\nA は $\\pi r^{2}$，B は $\\pi (${kTx})^{2}=${tx(k2)}\\pi r^{2}$\nよって $${tx(k2)}$ 倍`, sp: 8, pts: 3, lv: 2 },
          { q: '容器 A に深さ $h$ cm まで入れた水を，すべて容器 B に移すと，容器 B の水の深さは何 cm になりますか。$h$ を使って表しなさい。', a: `$${hb}$ cm`, e: `【考え方】水を移しても水の体積は変わらない。水の深さ＝水の体積÷底面積 を使う。\n水の体積は $\\pi r^{2}h$ cm³\nB の底面積は $\\pi (${kTx})^{2}$ cm² だから，深さは $\\pi r^{2}h\\div \\pi (${kTx})^{2}=${hb}$（cm）`, sp: 12, pts: 4, lv: 3 },
          { q: `容器 A に深さ ${p} cm，容器 B に深さ ${qd} cm まで水が入っています。A の水の一部を B に移したところ，A の水の深さが B の水の深さ${t === 1 ? 'と等しく' : `の ${t} 倍に`}なりました。このとき，A の水の深さは何 cm になりましたか。`, a: `${t * yd} cm`, e: `【考え方】水を移しても，A と B の水の体積の合計は変わらない。移したあとの深さを文字でおいて，体積の合計の式をつくる。\n移したあとの B の水の深さを $y$ cm とすると，A の水の深さは $${cf(t, 'y')}$ cm\n$\\pi r^{2}\\times ${p}+\\pi (${kTx})^{2}\\times ${qd}=\\pi r^{2}\\times ${cf(t, 'y')}+\\pi (${kTx})^{2}y$\n両辺を $\\pi r^{2}$ でわると $${p}+${k2n * qd}=${cf(t, 'y')}+${k2n}y$\n$${t + k2n}y=${p + k2n * qd}$ より $y=${yd}$\nA の水の深さは ${t === 1 ? `B と等しく ${yd}` : `$${t}\\times ${yd}=${t * yd}$`} cm`, sp: 24, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 長方形を切り取った図形の周の長さ（図） ---- */
  T({ id: 'shiki_x_ex_peri', kind: 'block', unit: 'shiki', level: 4, sub: 'nyushi', name: '長方形を切り取った図形の周の長さ（入試・大問）', kw: '入試 周の長さ 階段 切り取る 長方形 場合分け 切り取る位置 文字式',
    gen(r) {
      const o = tryUntil(() => { const a = r.int(6, 10), b = r.int(8, 14), c = r.int(2, a - 2), d = r.int(2, b - 3); return { a, b, c, d }; }, (z) => z.a !== z.b && z.c !== z.d);
      const { a, b, c, d } = o, base = 2 * a + 2 * b;
      /* 総当たり：a×b のます目から c×d を切り取るすべての置き方で，周の長さ（ます目の辺の数）を数える */
      const got = new Set();
      for (let y = 0; y <= a - c; y++) for (let x = 0; x <= b - d; x++) {
        if (!(x === 0 || y === 0 || x === b - d || y === a - c)) continue;
        const inS = (i, j) => i >= 0 && i < a && j >= 0 && j < b && !(i >= y && i < y + c && j >= x && j < x + d);
        let per = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) if (inS(i, j)) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { if (!inS(i + di, j + dj)) per++; });
        got.add(per);
      }
      const vals = [base, base + 2 * c, base + 2 * d].sort((u, v) => u - v);
      chkEq(got.size, 3, 'peri'); vals.forEach((v) => chkEq(got.has(v) ? 1 : 0, 1, 'peri2'));
      /* 図1：右上を階段の形に切り取る　図2：上の辺の途中を切り取る */
      const W = 5.2, H = 3.6, objs = [], X2 = W + 2.4;
      const st = r.pick([[[3.6, 2.6], [2.4, 1.6]], [[4, 2.8], [2.8, 1.8], [1.8, 0.9]], [[3.2, 2.2], [1.6, 1.2]]]);
      /* 階段：右から順に，x の位置で 1 段ずつ上がる */
      const xsS = st.map((z) => z[0]).sort((u, v) => v - u), y0 = 1.2, stepH = (H - y0) / xsS.length, p1 = [[0, 0], [W, 0], [W, y0]];
      xsS.forEach((xx, i) => { p1.push([xx, y0 + stepH * i], [xx, y0 + stepH * (i + 1)]); });
      p1.push([0, H]);
      objs.push(DK.poly(p1, [], 'soft'), DK.dimAway([0, H], [0, 0], 'a cm', [1, 1], 0.6), DK.dimAway([0, 0], [W, 0], 'b cm', [1, 1], 0.6), DK.txt([W / 2, -1.5], '図1', { sz: 14 }));
      const n1 = X2 + r.pick([1.3, 1.6, 1.9]), nw = 2, nd = 1.5;
      const p2 = [[X2, 0], [X2 + W, 0], [X2 + W, H], [n1 + nw, H], [n1 + nw, H - nd], [n1, H - nd], [n1, H], [X2, H]];
      objs.push(DK.poly(p2, [], 'soft'), DK.dimAway([X2, H], [X2, 0], 'a cm', [X2 + 1, 1], 0.6), DK.dimAway([X2, 0], [X2 + W, 0], 'b cm', [X2 + 1, 1], 0.6),
        DK.dimAway([n1 + nw, H], [n1 + nw, H - nd], 'c cm', [n1, H - nd / 2], 0.7), DK.dimAway([n1, H - nd], [n1 + nw, H - nd], 'd cm', [n1 + nw / 2, H], 0.65), DK.txt([X2 + W / 2, -1.5], '図2', { sz: 14 }));
      return {
        instr: '図1は，縦 $a$ cm，横 $b$ cm の長方形の右上の部分を，階段の形に切り取った図形です。図2は，同じ長方形の上の辺の途中から，縦 $c$ cm，横 $d$ cm の長方形を切り取った図形です。どちらの図形も，となり合う辺はすべて垂直に交わっています。次の問いに答えなさい。',
        fig: exFit(objs, [], 0.5, 330),
        items: [
          { q: '図1の図形の周の長さを，$a$，$b$ を使って表しなさい。', a: '$2a+2b$（cm）', e: '【考え方】階段の形の辺を，横向きの辺と縦向きの辺に分け，平行に移して長方形の周と比べる。\n横向きの辺は，上下に移して合わせると，長さの和が $b$ cm の辺 2 本分で $2b$ cm\n縦向きの辺は，左右に移して合わせると，長さの和が $a$ cm の辺 2 本分で $2a$ cm\nよって $2a+2b$（cm）で，もとの長方形の周の長さと等しい。', sp: 22, pts: 4, lv: 3 },
          { q: '図2の図形の周の長さを，文字を使った式で表しなさい。', a: '$2a+2b+2c$（cm）', e: '【考え方】切り取った部分で，増える辺と減る辺を，もとの長方形と比べる。\n切り取りの底の辺（$d$ cm）は，もとの上の辺のうち切り取られた部分（$d$ cm）のかわりになるから，長さは変わらない。\n増えるのは，切り取りの縦の辺 2 本分の $2c$ cm\nよって $2a+2b+2c$（cm）', sp: 20, pts: 4, lv: 3 },
          { q: `縦 ${a} cm，横 ${b} cm の長方形の紙から，縦 ${c} cm，横 ${d} cm の長方形を 1 つ切り取ります。切り取る長方形は，向きを変えずに，少なくとも 1 つの辺が，もとの長方形の辺の上にあるように切り取るものとします（角をふくむように切り取ってもよい）。切り取ったあとに残った図形の周の長さとして考えられる値を，すべて求めなさい。`, a: `${vals.join(' cm，')} cm`, e: `【考え方】切り取る位置で場合を分け，もとの長方形の周の長さ $2\\times ${a}+2\\times ${b}=${base}$（cm）と比べる。\n（ア）もとの長方形の角をふくむように切り取るとき，図 1 と同じように考えて，周の長さは変わらず ${base} cm\n（イ）上または下の辺の途中から切り取るとき，図 2 と同じように，縦 ${c} cm の辺 2 本分長くなって $${base}+2\\times ${c}=${base + 2 * c}$（cm）\n（ウ）左または右の辺の途中から切り取るとき，横 ${d} cm の辺 2 本分長くなって $${base}+2\\times ${d}=${base + 2 * d}$（cm）\nよって ${vals.join(' cm，')} cm`, sp: 26, pts: 5, lv: 4 },
        ],
      };
    } });
})();
