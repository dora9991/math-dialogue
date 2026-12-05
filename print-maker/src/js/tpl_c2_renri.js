/* ================================================================
   中2　連立方程式
   ================================================================ */
'use strict';
const C2SOLVE = '次の連立方程式を解きなさい。';
/* ax+by=c の TeX */
const c2Eq = (a, b, c) => `${pTx(pAdd(pm(a, 'x'), pm(b, 'y')))}=${tx(c)}`;
const c2Ans = (x, y) => `$x=${tx(x)}$，$y=${tx(y)}$`;
const c2Sys = (e1, e2) => `\\sys{${e1}}{${e2}}`;
/* ---- 解説用の道具 ---- */
const c2Pr = (v) => (v < 0 ? `(${v})` : `${v}`);
const c2Co = (k, v) => (k === 1 ? v : k === -1 ? '-' + v : `${k}${v}`);
const c2Sg = (k) => (k === 0 ? '' : k > 0 ? `+${k}` : `${k}`);
/* ax+by=c（文字は lx，ly の順に並べる。係数は 0 でないこと） */
const c2Lin = (a, b, c, lx, ly) => `${c2Co(a, lx || 'x')}${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b)}${ly || 'y'}=${c}`;
/* 係数 k に数 v をかけた形（先頭の項 / 2 番目以降の項） */
const c2Nl = (k, v) => (k === 1 ? `${v}` : k === -1 ? `-${c2Pr(v)}` : `${k}\\times ${c2Pr(v)}`);
const c2Nm = (k, v) => (k < 0 ? '-' : '+') + (Math.abs(k) === 1 ? c2Pr(v) : `${Math.abs(k)}\\times ${c2Pr(v)}`);
const c2Num = (a, b, A, B) => `${c2Nl(a, A)}${c2Nm(b, B)}`;
/* 「k u = R より u = U」 */
const c2Fin = (k, u, R, U) => (k === 1 ? `$${u}=${U}$` : `$${c2Co(k, u)}=${R}$ より $${u}=${U}$`);
/* 加減法の解説（上の式 a1·lx+b1·ly=c1，下の式 a2·lx+b2·ly=c2，解は lx=X，ly=Y。係数は 0 でないこと） */
function c2Solve(a1, b1, c1, a2, b2, c2, X, Y, lx, ly) {
  lx = lx || 'x'; ly = ly || 'y';
  if (a1 * X + b1 * Y !== c1 || a2 * X + b2 * Y !== c2) throw new Error('c2Solve: 解が合わない');
  const ab = Math.abs, pre = [];
  /* 各式の係数と右辺に共通の約数があれば，先に両辺をわって簡単にする */
  const g1 = gcd(gcd(ab(a1), ab(b1)), ab(c1)), g2 = gcd(gcd(ab(a2), ab(b2)), ab(c2));
  const pl = (p1, p2) => { const L = lcm(ab(p1), ab(p2)), m1 = L / ab(p1), m2 = L / ab(p2); return { m1, m2, sub: p1 * m1 === p2 * m2 }; };
  const cost = (p, q, r, s) => { const u = pl(p, r), v = pl(q, s); return Math.min(u.m1 + u.m2, v.m1 + v.m2); };
  const lead = [];
  /* 約分すると消去が楽になるときだけ，先にわる */
  if ((g1 > 1 || g2 > 1) && cost(a1 / g1, b1 / g1, a2 / g2, b2 / g2) < cost(a1, b1, a2, b2)) {
    if (g1 > 1) { lead.push(`上の式の両辺を ${g1} で`); a1 /= g1; b1 /= g1; c1 /= g1; }
    if (g2 > 1) { lead.push(`下の式の両辺を ${g2} で`); a2 /= g2; b2 /= g2; c2 /= g2; }
    pre.push(`${lead.join('，')}わると $${c2Sys(c2Lin(a1, b1, c1, lx, ly), c2Lin(a2, b2, c2, lx, ly))}$`);
  }
  const px = pl(a1, a2), py = pl(b1, b2), elimY = py.m1 + py.m2 <= px.m1 + px.m2;
  const P = elimY ? py : px, el = elimY ? ly : lx, kp = elimY ? lx : ly, multi = P.m1 > 1 || P.m2 > 1;
  const A1 = P.m1 * a1, B1 = P.m1 * b1, C1 = P.m1 * c1, A2 = P.m2 * a2, B2 = P.m2 * b2, C2 = P.m2 * c2, out = pre;
  if (multi) {
    const w = []; if (P.m1 > 1) w.push(`上の式を ${P.m1} 倍`); if (P.m2 > 1) w.push(`下の式を ${P.m2} 倍`);
    out.push(`${w.join('，')}して，$${el}$ の係数の絶対値をそろえる。`);
    out.push(`$${c2Sys(c2Lin(A1, B1, C1, lx, ly), c2Lin(A2, B2, C2, lx, ly))}$`);
  }
  const ck1 = elimY ? A1 : B1, ck2 = elimY ? A2 : B2;
  let k = P.sub ? ck1 - ck2 : ck1 + ck2, R = P.sub ? C1 - C2 : C1 + C2, word = '2 つの式をたして';
  if (P.sub) { if (k < 0) { k = -k; R = -R; word = '下の式から上の式をひいて'; } else word = '上の式から下の式をひいて'; }
  const K = elimY ? X : Y, U = elimY ? Y : X;
  if (k === 0 || k * K !== R) throw new Error('c2Solve: 消去が合わない');
  out.push(`${multi ? '' : `$${el}$ の係数の絶対値が等しいから，`}${word} $${el}$ を消すと，${c2Fin(k, kp, R, K)}`);
  let eqs, cu, Rr, u;
  if (kp === lx) { eqs = `${c2Nl(a1, X)}${b1 < 0 ? '-' : '+'}${ab(b1) === 1 ? '' : ab(b1)}${ly}=${c1}`; cu = b1; Rr = c1 - a1 * X; u = ly; }
  else { eqs = `${c2Co(a1, lx)}${c2Nm(b1, Y)}=${c1}`; cu = a1; Rr = c1 - b1 * Y; u = lx; }
  out.push(`$${kp}=${K}$ を上の式に代入すると，$${eqs}$，${c2Fin(cu, u, Rr, U)}`);
  return out.join('\n');
}
/* 整数の解 (x0,y0) をもつ連立方程式 */
function c2SysGen(r, kind) {
  return tryUntil(() => {
    const x = r.nz(-6, 6), y = r.nz(-6, 6);
    let a1 = r.nz(-5, 5), b1 = r.nz(-5, 5), a2, b2;
    if (kind === 'same') { a2 = r.nz(-5, 5); b2 = r.pick([b1, -b1]); }
    else if (kind === 'mult') { a2 = r.nz(-6, 6); b2 = b1 * r.pick([2, 3, -2, -3]); }
    else { a2 = r.nz(-6, 6); b2 = r.nz(-6, 6); }
    return { x, y, a1, b1, a2, b2, c1: a1 * x + b1 * y, c2: a2 * x + b2 * y };
  }, (z) => z.a1 * z.b2 - z.a2 * z.b1 !== 0 && Math.abs(z.a1) !== Math.abs(z.a2) && (kind !== 'hard' || (Math.abs(z.a1) > 1 && Math.abs(z.b1) > 1 && Math.abs(z.a2) > 1 && Math.abs(z.b2) > 1 && gcd(z.a1, z.a2) === 1 && gcd(z.b1, z.b2) === 1)));
}

/* ---- 解の確かめ ---- */
T({ id: 'renri_check', unit: 'renri', name: '連立方程式の解を選ぶ', level: 1, instr: '次の問いに答えなさい。', grid: 1, sp: 12, pts: 3, kw: '連立方程式 解 確かめ 代入 選ぶ 2元1次方程式',
  gen(r) {
    const z = c2SysGen(r, 'free'), L = ['ア', 'イ', 'ウ', 'エ'];
    const c1 = [], c2 = [], sat = (p) => [z.a1 * p[0] + z.b1 * p[1] === z.c1, z.a2 * p[0] + z.b2 * p[1] === z.c2];
    for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) { const s = sat([x, y]); if (s[0] && !s[1]) c1.push([x, y]); if (!s[0] && s[1]) c2.push([x, y]); }
    const wrong = r.shuffle(c1).slice(0, 2).concat(r.shuffle(c2).slice(0, 1)), has = (p) => wrong.some((w) => w[0] === p[0] && w[1] === p[1]) || (p[0] === z.x && p[1] === z.y);
    for (let d = 1; wrong.length < 3; d++) { const p = [z.x + (d % 3) - 1, z.y + Math.ceil(d / 3) * (d % 2 ? 1 : -1)]; if (!has(p)) wrong.push(p); }
    const opts = r.shuffle([[z.x, z.y]].concat(wrong)), k = opts.findIndex((p) => p[0] === z.x && p[1] === z.y);
    return { q: `連立方程式 $${c2Sys(c2Eq(z.a1, z.b1, z.c1), c2Eq(z.a2, z.b2, z.c2))}$ の解を，次のア〜エから選びなさい。\n${opts.map((p, i) => `${L[i]}　$x=${p[0]}$，$y=${p[1]}$`).join('　　')}`,
      a: L[k],
      e: `【考え方】それぞれの $x$，$y$ の値を 2 つの式に代入して，左辺が右辺と等しければ ○，ちがえば × とする。両方とも ○ のものが解。\n${opts.map((p, i) => { const l1 = z.a1 * p[0] + z.b1 * p[1], l2 = z.a2 * p[0] + z.b2 * p[1]; return `${L[i]}：上の式 $${c2Num(z.a1, z.b1, p[0], p[1])}=${l1}$ ${l1 === z.c1 ? '○' : '×'}，下の式 $${c2Num(z.a2, z.b2, p[0], p[1])}=${l2}$ ${l2 === z.c2 ? '○' : '×'}`; }).join('\n')}\nよって ${L[k]}\n【注意】片方の式だけが成り立つものは解ではない。2 つの式の両方で確かめる。` };
  } });

/* ---- 加減法 ---- */
T({ id: 'renri_kagen', unit: 'renri', name: '連立方程式を解く（加減法）', level: 1, instr: C2SOLVE, grid: 2, sp: 22, pts: 4, rep: 3, kw: '加減法 連立方程式 消去 たす ひく 何倍',
  gen(r) {
    const z = c2SysGen(r, r.pick(['same', 'mult', 'mult', 'hard']));
    return { q: `$${c2Sys(c2Eq(z.a1, z.b1, z.c1), c2Eq(z.a2, z.b2, z.c2))}$`, a: c2Ans(z.x, z.y),
      e: `【考え方】加減法で，どちらかの文字の係数の絶対値をそろえて，その文字を消去する。\n${c2Solve(z.a1, z.b1, z.c1, z.a2, z.b2, z.c2, z.x, z.y)}\nよって ${c2Ans(z.x, z.y)}` };
  } });

/* ---- 代入法 ---- */
T({ id: 'renri_dainyu', unit: 'renri', name: '連立方程式を解く（代入法）', level: 1, instr: C2SOLVE, grid: 2, sp: 22, pts: 4, rep: 2, kw: '代入法 連立方程式 y= x= 代入',
  gen(r) {
    const o = tryUntil(() => ({ x: r.nz(-6, 6), y: r.nz(-6, 6), m: r.nz(-4, 4), a: r.nz(-5, 5), b: r.nz(-5, 5), s: r.chance(0.5) }), (z) => (z.s ? z.a + z.b * z.m : z.a * z.m + z.b) !== 0);
    const { x, y, m, a, b, s } = o, c = a * x + b * y;
    /* u = m v + k を，もう 1 つの式の u に代入する（s: y=mx+k，そうでなければ x=my+k） */
    const u = s ? 'y' : 'x', v = s ? 'x' : 'y', U = s ? y : x, V = s ? x : y, k = U - m * V, cu = s ? b : a, cv = s ? a : b, T = cv + cu * m, expr = polyTx([[m, v]], k);
    const sub = s ? `${c2Co(a, 'x')}${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b)}(${expr})=${c}` : `${a < 0 ? '-' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}(${expr})${b < 0 ? '-' : '+'}${c2Co(Math.abs(b), 'y')}=${c}`;
    const rest = cu * k === 0 ? c2Fin(T, v, c, V) : `移項して ${c2Fin(T, v, c - cu * k, V)}`;
    const e = `【考え方】上の式 $${u}=${expr}$ を，下の式の $${u}$ に代入して，$${v}$ だけの方程式にする。\n下の式の $${u}$ に $(${expr})$ を代入すると，$${sub}$\nかっこをはずして整理すると $${polyTx([[T, v]], cu * k)}=${c}$\n${rest}\n$${v}=${V}$ を上の式に代入すると，$${u}=${c2Nl(m, V)}${c2Sg(k)}=${U}$\nよって ${c2Ans(x, y)}`;
    return { q: `$${c2Sys(`${u}=${expr}`, c2Eq(a, b, c))}$`, a: c2Ans(x, y), e };
  } });

/* ---- かっこをふくむ ---- */
T({ id: 'renri_paren', unit: 'renri', name: 'かっこをふくむ連立方程式', level: 2, instr: C2SOLVE, grid: 2, sp: 24, pts: 5, rep: 2, kw: 'かっこ 連立方程式 分配法則 整理',
  gen(r) {
    const o = tryUntil(() => {
      const x = r.nz(-5, 5), y = r.nz(-5, 5), k = r.pick([2, 3, -2]), p = r.nz(-3, 3), q = r.nz(-3, 3), m = r.nz(-4, 4), a2 = r.nz(-5, 5), b2 = r.nz(-5, 5), v2 = r.chance(0.5);
      /* k(px+qy)+my = c1 は (kp)x+(kq+m)y = c1。2 つめの式は ax+by=c か a2x-(x-b2y)=c（(a2-1)x+b2y=c） */
      return { x, y, k, p, q, m, a2, b2, v2, A1: k * p, B1: k * q + m, A2: v2 ? a2 - 1 : a2 };
    }, (z) => z.B1 !== 0 && z.A2 !== 0 && (!z.v2 || z.a2 !== 1) && z.A1 * z.b2 - z.A2 * z.B1 !== 0);
    const { x, y, k, p, q, m, a2, b2, v2, A1, B1 } = o, c1 = A1 * x + B1 * y;
    const e1 = `${k}(${pTx(pAdd(pm(p, 'x'), pm(q, 'y')))})${m > 0 ? '+' : '-'}${Math.abs(m) === 1 ? '' : Math.abs(m)}y=${c1}`;
    const e2 = !v2 ? c2Eq(a2, b2, a2 * x + b2 * y) : `${pTx(pm(a2, 'x'))}-(${pTx(pAdd(pm(1, 'x'), pm(-b2, 'y')))})=${(a2 - 1) * x + b2 * y}`;
    const A2 = o.A2, c2v = A2 * x + b2 * y;
    return { q: `$${c2Sys(e1, e2)}$`, a: c2Ans(x, y),
      e: `【考え方】かっこをはずして $ax+by=c$ の形に整理してから，加減法で解く。\nかっこをはずして整理すると $${c2Sys(c2Eq(A1, B1, c1), c2Eq(A2, b2, c2v))}$\n${c2Solve(A1, B1, c1, A2, b2, c2v, x, y)}\nよって ${c2Ans(x, y)}${k < 0 || v2 ? '\n【注意】かっこの前が負の数や「$-$」のときは，かっこの中のすべての項の符号が変わる。' : ''}` };
  } });

/* ---- 分数・小数をふくむ ---- */
T({ id: 'renri_frac', unit: 'renri', name: '分数・小数をふくむ連立方程式', level: 2, instr: C2SOLVE, grid: 2, sp: 24, pts: 5, rep: 2, kw: '分数 小数 連立方程式 係数を整数に 両辺に かける',
  gen(r) {
    const o = tryUntil(() => {
      const x = r.nz(-6, 6), y = r.nz(-6, 6), p = r.pick([2, 3, 4]), q = r.pick([2, 3, 4, 6].filter((v) => v !== p)), s1 = r.pick([1, -1]), a = r.pick([1, 2, 3, 4, 5]), b = r.nz(-4, 4);
      return { x, y, p, q, s1, a, b, c1: F(x, p).add(F(s1 * y, q)), c2: F(a * x + b * y, 10) };
    }, (z) => z.c1.isInt && z.a * z.s1 * z.p - z.b * z.q !== 0 && Math.abs(z.b) !== 0);
    const { x, y, p, q, s1, a, b, c1, c2 } = o;
    const e1 = `\\frac{x}{${p}}${s1 > 0 ? '+' : '-'}\\frac{y}{${q}}=${tx(c1)}`;
    const e2 = `${decStr(F(a, 10))}x${b > 0 ? '+' : '-'}${decStr(F(Math.abs(b), 10))}y=${decStr(c2)}`;
    const Lc = lcm(p, q), t1 = (Lc / p) * x + s1 * (Lc / q) * y, t2 = a * x + b * y;
    return { q: `$${c2Sys(e1, e2)}$`, a: c2Ans(x, y),
      e: `【考え方】分数と小数を整数の係数になおしてから，加減法で解く。上の式は ${p} と ${q} の最小公倍数 ${Lc} を，下の式は 10 を両辺にかける。\n$${c2Sys(c2Eq(Lc / p, s1 * (Lc / q), t1), c2Eq(a, b, t2))}$\n${c2Solve(Lc / p, s1 * (Lc / q), t1, a, b, t2, x, y)}\nよって ${c2Ans(x, y)}\n【注意】右辺にも同じ数をかけるのを忘れない。` };
  } });

/* ---- A=B=C の形 ---- */
T({ id: 'renri_abc', unit: 'renri', name: 'A=B=C の形の方程式', level: 2, instr: C2SOLVE, grid: 2, sp: 22, pts: 5, rep: 2, kw: 'A=B=C 連立方程式 2つに分ける',
  gen(r) {
    const o = tryUntil(() => ({ x: r.nz(-5, 5), y: r.nz(-5, 5), a1: r.nz(-4, 4), b1: r.nz(-4, 4), a2: r.nz(-4, 4), b2: r.nz(-4, 4), d: r.nz(-9, 9) }), (z) => z.a1 * z.b2 - z.a2 * z.b1 !== 0);
    const { x, y, a1, b1, a2, b2, d } = o, C = a1 * x + b1 * y, E2 = pAdd(pAdd(pm(a2, 'x'), pm(b2, 'y')), pm(C - (a2 * x + b2 * y), ''));
    const kc = C - (a2 * x + b2 * y), c2v = a2 * x + b2 * y, A = pTx(pAdd(pm(a1, 'x'), pm(b1, 'y'))), B = pTx(E2);
    return { q: `$${A}=${B}=${C}$`, a: c2Ans(x, y),
      e: `【考え方】$A=B=C$ の形は，$A=C$，$B=C$ のように 2 つの等式に分けて，連立方程式として解く。\n$${c2Sys(`${A}=${C}`, `${B}=${C}`)}$${kc === 0 ? '' : `\n下の式の定数項を右辺に移項して整理すると $${c2Sys(c2Eq(a1, b1, C), c2Eq(a2, b2, c2v))}$`}\n${c2Solve(a1, b1, C, a2, b2, c2v, x, y)}\nよって ${c2Ans(x, y)}` };
  } });

/* ---- 解から係数を求める ---- */
T({ id: 'renri_param', unit: 'renri', name: '連立方程式の解から係数を求める', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 5, kw: '連立方程式 解 係数 a b 求める 代入',
  gen(r) {
    const o = tryUntil(() => ({ x: r.nz(-4, 4), y: r.nz(-4, 4), a: r.nz(-5, 5), b: r.nz(-5, 5) }), (z) => z.x * z.x !== z.y * z.y && z.a !== z.b);
    const { x, y, a, b } = o, c1 = a * x + b * y, c2 = b * x + a * y;
    return { q: `連立方程式 $${c2Sys(`ax+by=${c1}`, `bx+ay=${c2}`)}$ の解が $x=${x}$，$y=${y}$ のとき，$a$，$b$ の値を求めなさい。`,
      a: `$a=${a}$，$b=${b}$`,
      e: `【考え方】解を 2 つの式に代入すると，$a$，$b$ についての連立方程式ができる。\n$x=${x}$，$y=${y}$ を代入すると $${c2Sys(c2Lin(x, y, c1, 'a', 'b'), c2Lin(y, x, c2, 'a', 'b'))}$\n${c2Solve(x, y, c1, y, x, c2, a, b, 'a', 'b')}\nよって $a=${a}$，$b=${b}$` };
  } });

/* ---- 文章題：代金 ---- */
T({ id: 'renri_word_price', unit: 'renri', name: '連立方程式の利用（個数と代金）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 24, pts: 6, kw: '連立方程式 文章題 代金 個数 合わせて',
  gen(r) {
    const it = r.pick([['りんご', 'なし', '個'], ['ノート', '消しゴム', '個'], ['おとなの入場券', '子どもの入場券', '枚'], ['鉛筆', 'ボールペン', '本']]);
    const o = tryUntil(() => ({ p: r.int(6, 25) * 10, q: r.int(6, 25) * 10, x: r.int(2, 12), y: r.int(2, 12) }), (z) => z.p !== z.q && z.x !== z.y);
    const { p, q, x, y } = o, n = x + y, Tt = p * x + q * y;
    return { q: `1 ${it[2]} ${p} 円の${it[0]}と，1 ${it[2]} ${q} 円の${it[1]}を合わせて ${n} ${it[2]}買ったところ，代金の合計は ${Tt} 円でした。${it[0]}と${it[1]}を，それぞれ何${it[2]}買いましたか。`,
      a: `${it[0]} ${x} ${it[2]}，${it[1]} ${y} ${it[2]}`,
      e: `【考え方】求める個数を文字でおいて，個数の関係と代金の関係から 2 つの式をつくる。\n${it[0]}を $x$ ${it[2]}，${it[1]}を $y$ ${it[2]}買ったとする。\n個数の関係：$x+y=${n}$　代金の関係：$${p}x+${q}y=${Tt}$ だから，$${c2Sys(`x+y=${n}`, `${p}x+${q}y=${Tt}`)}$\n${c2Solve(1, 1, n, p, q, Tt, x, y)}\n$x=${x}$，$y=${y}$ は，どちらも 0 以上の整数で合計が ${n} ${it[2]}だから，問題に合う。\nよって ${it[0]} ${x} ${it[2]}，${it[1]} ${y} ${it[2]}` };
  } });

/* ---- 文章題：速さ ---- */
T({ id: 'renri_word_speed', unit: 'renri', name: '連立方程式の利用（道のり・速さ・時間）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 6, kw: '連立方程式 文章題 速さ 道のり 時間 歩く 走る',
  gen(r) {
    const o = tryUntil(() => { const v1 = r.pick([60, 70, 75, 80]), v2 = r.pick([150, 160, 180, 200, 240]), t1 = r.int(4, 15), t2 = r.int(3, 12); return { v1, v2, x: v1 * t1, y: v2 * t2, T: t1 + t2 }; }, (z) => z.x !== z.y);
    const { v1, v2, x, y, T: Tm } = o, D = x + y;
    return { q: `家から駅までの ${D} m の道のりを，はじめは分速 ${v1} m で歩き，途中から分速 ${v2} m で走ったところ，全体で ${Tm} 分かかりました。歩いた道のりと走った道のりは，それぞれ何 m ですか。`,
      a: `歩いた道のり ${x} m，走った道のり ${y} m`,
      e: `【考え方】道のりの関係と時間の関係から 2 つの式をつくる。時間＝道のり÷速さ を使う。\n歩いた道のりを $x$ m，走った道のりを $y$ m とすると，道のりの関係から $x+y=${D}$，時間の関係から $\\frac{x}{${v1}}+\\frac{y}{${v2}}=${Tm}$\n下の式の両辺に ${v1} と ${v2} の最小公倍数 ${lcm(v1, v2)} をかけて分母をはらうと $${c2Sys(`x+y=${D}`, c2Lin(lcm(v1, v2) / v1, lcm(v1, v2) / v2, lcm(v1, v2) * Tm))}$\n${c2Solve(1, 1, D, lcm(v1, v2) / v1, lcm(v1, v2) / v2, lcm(v1, v2) * Tm, x, y)}\n$x$，$y$ はどちらも正で，$x+y=${D}$ だから問題に合う。\nよって 歩いた道のり ${x} m，走った道のり ${y} m` };
  } });

/* ---- 文章題：割合（増減） ---- */
T({ id: 'renri_word_percent', unit: 'renri', name: '連立方程式の利用（割合の増減）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 28, pts: 7, kw: '連立方程式 文章題 割合 増えた 減った 昨年 今年 百分率',
  gen(r) {
    const o = tryUntil(() => { const p = r.pick([5, 10, 15, 20]), q = r.pick([4, 5, 8, 10, 20]), x = r.int(8, 30) * 20, y = r.int(8, 30) * 25; return { p, q, x, y, d: (p * x - q * y) / 100 }; },
      (z) => Number.isInteger(z.d) && z.d !== 0 && (z.p * z.x) % 100 === 0 && (z.q * z.y) % 100 === 0 && z.x !== z.y);
    const { p, q, x, y, d } = o, N0 = x + y, X1 = x + (p * x) / 100, Y1 = y - (q * y) / 100;
    return { q: `ある中学校の昨年の生徒数は，男子と女子を合わせて ${N0} 人でした。今年は，昨年とくらべて男子が ${p}％ 増え，女子が ${q}％ 減ったので，全体では ${Math.abs(d)} 人${d > 0 ? '増え' : '減り'}ました。今年の男子と女子の生徒数を，それぞれ求めなさい。`,
      a: `男子 ${X1} 人，女子 ${Y1} 人`,
      e: `【考え方】昨年の男子を $x$ 人，女子を $y$ 人として，人数の関係と増減の関係から 2 つの式をつくる。\n昨年の人数の関係：$x+y=${N0}$\n増減の関係：男子は ${p}％ 増えたから $\\frac{${p}}{100}x$ 人増え，女子は ${q}％ 減ったから $\\frac{${q}}{100}y$ 人減り，全体で ${Math.abs(d)} 人${d > 0 ? '増えた' : '減った'}から $\\frac{${p}}{100}x-\\frac{${q}}{100}y=${d}$\n下の式の両辺に 100 をかけて整理すると $${c2Sys(`x+y=${N0}`, c2Lin(p, -q, 100 * d))}$\n${c2Solve(1, 1, N0, p, -q, 100 * d, x, y)}\n昨年は男子 ${x} 人，女子 ${y} 人。今年の男子は $${x}\\times ${decStr(F(100 + p, 100))}=${X1}$（人），女子は $${y}\\times ${decStr(F(100 - q, 100))}=${Y1}$（人）\nよって 男子 ${X1} 人，女子 ${Y1} 人` };
  } });

/* ---- 文章題：2 けたの自然数 ---- */
T({ id: 'renri_word_digits', unit: 'renri', name: '連立方程式の利用（2 けたの自然数）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 24, pts: 6, kw: '連立方程式 文章題 2けた 自然数 十の位 一の位 入れかえる',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(1, 9), b: r.int(1, 9) }), (z) => z.a !== z.b);
    const { a, b } = o, S = a + b, D = (10 * b + a) - (10 * a + b);
    return { q: `2 けたの自然数があります。十の位の数と一の位の数の和は ${S} です。また，十の位の数と一の位の数を入れかえてできる数は，もとの数より ${Math.abs(D)} ${D > 0 ? '大きく' : '小さく'}なります。もとの自然数を求めなさい。`,
      a: `${10 * a + b}`,
      e: `【考え方】十の位の数を $x$，一の位の数を $y$ とすると，もとの数は $10x+y$，入れかえた数は $10y+x$ と表せる。\n和の関係と入れかえた数の関係から $${c2Sys(`x+y=${S}`, `(10y+x)-(10x+y)=${D}`)}$\n下の式を整理すると $9y-9x=${D}$ だから，両辺を 9 でわって $${c2Lin(-1, 1, D / 9)}$\n${c2Solve(1, 1, S, -1, 1, D / 9, a, b)}\n$x=${a}$，$y=${b}$ は 1 けたの数（$x$ は 1 以上）で問題に合う。\nよって もとの自然数は ${10 * a + b}` };
  } });

/* ---- 文章題：食塩水 ---- */
T({ id: 'renri_word_salt', unit: 'renri', name: '連立方程式の利用（食塩水を混ぜる）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 26, pts: 6, kw: '連立方程式 文章題 食塩水 濃度 混ぜる 割合',
  gen(r) {
    const o = tryUntil(() => { const a = r.pick([3, 4, 5, 6]), b = r.pick([8, 10, 12, 15]), x = r.int(2, 12) * 50, y = r.int(2, 12) * 50; const c = F(a * x + b * y, x + y); return { a, b, x, y, c }; }, (z) => z.c.isInt && z.x !== z.y);
    const { a, b, x, y, c } = o, T0 = x + y;
    return { q: `${a}％ の食塩水と ${b}％ の食塩水を混ぜて，${c.v}％ の食塩水を ${T0} g つくります。それぞれ何 g 混ぜればよいですか。`,
      a: `${a}％ の食塩水 ${x} g，${b}％ の食塩水 ${y} g`,
      e: `【考え方】食塩水の重さの関係と，食塩の量の関係から 2 つの式をつくる。食塩の量＝食塩水の重さ×濃度 を使う。\n${a}％ の食塩水を $x$ g，${b}％ の食塩水を $y$ g とすると，$${c2Sys(`x+y=${T0}`, `\\frac{${a}}{100}x+\\frac{${b}}{100}y=\\frac{${c.v}}{100}\\times ${T0}`)}$\n下の式の両辺に 100 をかけると $${c2Sys(`x+y=${T0}`, c2Lin(a, b, c.v * T0))}$\n${c2Solve(1, 1, T0, a, b, c.v * T0, x, y)}\nどちらも正の数で，合わせて ${T0} g だから問題に合う。\nよって ${a}％ の食塩水 ${x} g，${b}％ の食塩水 ${y} g` };
  } });

/* ---- 入試：鉄橋とトンネル ---- */
T({ id: 'renri_ex_train', kind: 'block', unit: 'renri', name: '鉄橋とトンネルを通過する列車', level: 4, kw: '入試 連立方程式 列車 鉄橋 トンネル 長さ 速さ 通過 かくれている',
  gen(r) {
    const o = tryUntil(() => { const x = r.int(8, 30) * 10, y = r.int(12, 30), t1 = r.int(20, 50), t2 = r.int(40, 90), t3 = r.int(20, 60); return { x, y, t1, t2, t3, L1: y * t1 - x, L2: y * t2 - x, L3: x + y * t3 }; }, (z) => z.L1 >= 200 && z.L2 > z.L1 + 100);
    const { x, y, t1, t2, t3, L1, L2, L3 } = o;
    return {
      instr: `一定の速さで走る列車が，長さ ${L1} m の鉄橋を渡り始めてから渡り終わるまでに ${t1} 秒かかりました。また，この列車が，長さ ${L2} m のトンネルに入り始めてから完全に出るまでに ${t2} 秒かかりました。列車の長さを $x$ m，速さを秒速 $y$ m とします。次の問いに答えなさい。`,
      items: [
        { q: '$x$，$y$ についての連立方程式をつくりなさい。', a: `$${c2Sys(`${L1}+x=${t1}y`, `${L2}+x=${t2}y`)}$`, sp: 16, pts: 5,
          e: `【考え方】橋やトンネルを通過するとき，列車が進む道のりは（橋・トンネルの長さ）＋（列車の長さ）。道のり＝速さ×時間 を使う。\n鉄橋：${L1}＋$x$ の道のりを秒速 $y$ m で ${t1} 秒かけて進むから $${L1}+x=${t1}y$\nトンネル：${L2}＋$x$ の道のりを ${t2} 秒かけて進むから $${L2}+x=${t2}y$\nよって $${c2Sys(`${L1}+x=${t1}y`, `${L2}+x=${t2}y`)}$` },
        { q: '列車の長さと速さを求めなさい。', a: `長さ ${x} m，秒速 ${y} m`, sp: 14, pts: 5,
          e: `【考え方】$x$，$y$ を左辺に整理して，$x$ を消去する。\n整理すると $${c2Sys(c2Lin(1, -t1, -L1), c2Lin(1, -t2, -L2))}$\n${c2Solve(1, -t1, -L1, 1, -t2, -L2, x, y)}\nよって 列車の長さ ${x} m，速さ 秒速 ${y} m` },
        { q: `この列車が，長さ ${L3} m の別のトンネルを通るとき，列車全体がトンネルの中にかくれている時間は何秒ですか。`, a: `${t3} 秒`, sp: 16, pts: 5,
          e: `【考え方】列車全体がかくれているのは，列車の最後がトンネルに入ってから，先頭が出口に着くまで。\n前の問いより，列車の長さは ${x} m，速さは秒速 ${y} m。\nそのあいだに進む道のりは（トンネルの長さ）−（列車の長さ）だから，$${L3}-${x}=${L3 - x}$（m）\n時間＝道のり÷速さ だから，$${L3 - x}\\div ${y}=${t3}$（秒）\nよって ${t3} 秒` },
      ],
    };
  } });

/* ---- 入試：係数を見まちがえた ---- */
T({ id: 'renri_ex_mistake', kind: 'block', unit: 'renri', name: '係数を入れかえて解いた連立方程式', level: 4, kw: '入試 連立方程式 係数 まちがえた 入れかえ a b 正しい解',
  gen(r) {
    const o = tryUntil(() => {
      const a = r.nz(-5, 5), b = r.nz(-5, 5), p = r.nz(-4, 4), q = r.nz(-4, 4), c1 = b * p + a * q, c2 = a * p - b * q, D = a * a + b * b;
      return { a, b, p, q, c1, c2, X: F(a * c1 + b * c2, D), Y: F(b * c1 - a * c2, D) };
    }, (z) => z.a !== z.b && z.a !== -z.b && z.X.isInt && z.Y.isInt && !(z.X.v === z.p && z.Y.v === z.q));
    const { a, b, p, q, c1, c2, X, Y } = o;
    return {
      instr: `$a$，$b$ を定数とする連立方程式 $${c2Sys(`ax+by=${c1}`, `bx-ay=${c2}`)}$ を解くのに，$a$ と $b$ を入れかえて解いてしまったため，解は $x=${p}$，$y=${q}$ になりました。次の問いに答えなさい。`,
      items: [
        { q: '$a$，$b$ の値を求めなさい。', a: `$a=${a}$，$b=${b}$`, sp: 18, pts: 6,
          e: `【考え方】$a$ と $b$ を入れかえた連立方程式 $${c2Sys(`bx+ay=${c1}`, `ax-by=${c2}`)}$ が $x=${p}$，$y=${q}$ を解にもつ。これを代入して，$a$，$b$ についての連立方程式をつくる。\n代入すると $${c2Sys(c2Lin(q, p, c1, 'a', 'b'), c2Lin(p, -q, c2, 'a', 'b'))}$\n${c2Solve(q, p, c1, p, -q, c2, a, b, 'a', 'b')}\nよって $a=${a}$，$b=${b}$` },
        { q: 'もとの連立方程式の正しい解を求めなさい。', a: `$x=${X.v}$，$y=${Y.v}$`, sp: 18, pts: 6,
          e: `【考え方】前の問いより $a=${a}$，$b=${b}$ だから，これをもとの連立方程式に代入して解く。\nもとの連立方程式は $${c2Sys(c2Eq(a, b, c1), c2Eq(b, -a, c2))}$\n${c2Solve(a, b, c1, b, -a, c2, X.v, Y.v)}\nよって $x=${X.v}$，$y=${Y.v}$` },
      ],
    };
  } });

/* ---- 入試：仕入れと利益 ---- */
T({ id: 'renri_ex_profit', kind: 'block', unit: 'renri', name: '仕入れの個数と利益（連立方程式）', level: 4, kw: '入試 連立方程式 仕入れ 定価 利益 割 割引き 文章題',
  gen(r) {
    const o = tryUntil(() => { const p = r.int(8, 30) * 10, q = r.int(8, 30) * 10, x = r.int(10, 60), y = r.int(10, 60), s = r.int(2, 4), t = r.int(2, 4), w = r.pick([1, 2]); return { p, q, x, y, s, t, w }; },
      (z) => z.p !== z.q && z.x !== z.y && (z.p * z.s) % 10 === 0 && (z.q * z.t) % 10 === 0 && (z.q * (10 + z.t) * (10 - z.w)) % 100 === 0);
    const { p, q, x, y, s, t, w } = o, N = x + y, C = p * x + q * y, P1 = (p * s * x) / 10 + (q * t * y) / 10, pa = p * (10 + s) / 10, pb = q * (10 + t) / 10, pb2 = (pb * (10 - w)) / 10, P2 = pa * x + pb2 * y - C;
    return {
      instr: `ある店で，品物 A と品物 B を合わせて ${N} 個仕入れました。仕入れ値は，A が 1 個 ${p} 円，B が 1 個 ${q} 円で，仕入れ値の合計は ${C} 円でした。次の問いに答えなさい。`,
      items: [
        { q: 'A と B を，それぞれ何個仕入れましたか。', a: `A ${x} 個，B ${y} 個`, sp: 18, pts: 6,
          e: `【考え方】個数の関係と仕入れ値の関係から 2 つの式をつくる。\nA を $x$ 個，B を $y$ 個仕入れたとすると，個数の関係から $x+y=${N}$，仕入れ値の関係から $${p}x+${q}y=${C}$\n$${c2Sys(`x+y=${N}`, `${p}x+${q}y=${C}`)}$\n${c2Solve(1, 1, N, p, q, C, x, y)}\nどちらも正の整数で問題に合う。\nよって A ${x} 個，B ${y} 個` },
        { q: `A には仕入れ値の ${s} 割，B には仕入れ値の ${t} 割の利益を見込んで定価をつけたところ，すべて売れました。利益の合計は何円ですか。`, a: `${P1} 円`, sp: 16, pts: 5,
          e: `【考え方】（1 個の利益）＝（仕入れ値）×（利益の割合）で，A，B の 1 個あたりの利益を求める。\nA 1 個の利益は $${p}\\times ${decStr(F(s, 10))}=${(p * s) / 10}$（円），B 1 個の利益は $${q}\\times ${decStr(F(t, 10))}=${(q * t) / 10}$（円）\n前の問いより A は ${x} 個，B は ${y} 個だから，利益の合計は $${(p * s) / 10}\\times ${x}+${(q * t) / 10}\\times ${y}=${P1}$（円）\nよって ${P1} 円` },
        { q: `(2) の定価で，A はすべて定価で売り，B はすべて定価の ${w} 割引きで売ったとすると，利益の合計は何円ですか。`, a: `${P2} 円`, sp: 18, pts: 6,
          e: `【考え方】（利益）＝（売り上げ）−（仕入れ値の合計）。B は定価の ${w} 割引きで売る。\nA の定価は $${p}\\times ${decStr(F(10 + s, 10))}=${pa}$（円），B の定価は $${q}\\times ${decStr(F(10 + t, 10))}=${pb}$（円）\nB の ${w} 割引きの値段は $${pb}\\times ${decStr(F(10 - w, 10))}=${pb2}$（円）\n売り上げは $${pa}\\times ${x}+${pb2}\\times ${y}=${pa * x + pb2 * y}$（円）\n仕入れ値の合計は ${C} 円だから，利益は $${pa * x + pb2 * y}-${C}=${P2}$（円）\nよって ${P2} 円` },
      ],
    };
  } });

/* ---- 入試：池のまわり ---- */
T({ id: 'renri_ex_pond', kind: 'block', unit: 'renri', name: '池のまわりを歩く 2 人（出会い・追いつき）', level: 4, kw: '入試 連立方程式 池のまわり 反対向き 同じ向き 出会う 追いつく 速さ',
  gen(r) {
    const o = tryUntil(() => { const y = r.int(40, 80), x = y + r.pick([10, 12, 15, 16, 20, 24, 25, 30, 40]), t1 = r.int(5, 15); const L = t1 * (x + y); return { x, y, t1, L, t2: L / (x - y) }; },
      (z) => Number.isInteger(z.t2) && z.t2 <= 120 && z.L >= 800, 5000);
    const { x, y, t1, L, t2 } = o, dA = x * t2, laps = Math.floor(dA / L), rem = dA - laps * L;
    return {
      instr: `周囲が ${L} m の池のまわりを，A さんと B さんが同じ地点から同時に出発して，それぞれ一定の速さで歩きます。反対の向きに歩くと ${t1} 分後にはじめて出会い，同じ向きに歩くと ${t2} 分後に A さんが B さんにはじめて追いつきます。A さんの速さを分速 $x$ m，B さんの速さを分速 $y$ m とします。次の問いに答えなさい。`,
      items: [
        { q: '$x$，$y$ についての連立方程式をつくりなさい。', a: `$${c2Sys(`${t1}x+${t1}y=${L}`, `${t2}x-${t2}y=${L}`)}$`, sp: 18, pts: 5,
          e: `【考え方】道のり＝速さ×時間 を使う。反対の向きに歩くと，2 人の歩いた道のりの和が 1 周分，同じ向きに歩くと，2 人の歩いた道のりの差（A さんが多く歩いた分）が 1 周分になる。\n反対の向き：A さんは $${t1}x$ m，B さんは $${t1}y$ m 歩くから $${t1}x+${t1}y=${L}$\n同じ向き：A さんは $${t2}x$ m，B さんは $${t2}y$ m 歩くから $${t2}x-${t2}y=${L}$\nよって $${c2Sys(`${t1}x+${t1}y=${L}`, `${t2}x-${t2}y=${L}`)}$` },
        { q: 'A さんと B さんの速さを求めなさい。', a: `A さん 分速 ${x} m，B さん 分速 ${y} m`, sp: 14, pts: 5,
          e: `【考え方】それぞれの式の両辺を ${t1}，${t2} でわって簡単にしてから，加減法で解く。\n上の式の両辺を ${t1} で，下の式の両辺を ${t2} でわると $${c2Sys(`x+y=${x + y}`, `x-y=${x - y}`)}$\n${c2Solve(1, 1, x + y, 1, -1, x - y, x, y)}\nよって A さん 分速 ${x} m，B さん 分速 ${y} m` },
        { q: '同じ向きに歩くとき，A さんが B さんにはじめて追いつくまでに，A さんは池のまわりを何周と何 m 歩きますか。', a: `${laps} 周と ${rem} m`, sp: 14, pts: 5,
          e: `【考え方】A さんが歩いた道のりを求め，1 周の長さ ${L} m でわって，商を周の数，余りを残りの道のりとする。\n前の問いより A さんの速さは分速 ${x} m だから，${t2} 分間に歩く道のりは $${x}\\times ${t2}=${dA}$（m）\n$${dA}\\div ${L}=${laps}$ あまり ${rem}\nよって ${laps} 周と ${rem} m` },
      ],
    };
  } });

