/* ================================================================
   中3　二次方程式
   ================================================================ */
'use strict';
const C3SOLVE = '次の方程式を解きなさい。';
/* ax²+bx+c の TeX（= 0 はつけない） */
const cQtx = (a, b, c) => pTx(pSum(pm(a, 'x2'), pm(b, 'x'), pm(c, '')));
/* x-p（p が負なら x+|p|）と，その因数 (x-p) */
const nijiXm = (p) => `x${p > 0 ? '-' : '+'}${Math.abs(p)}`;
/* 解の公式に代入した行と，根号の中の計算の行（解説用） */
const nijiDiscSub = (a, b, c) => { const bp = b < 0 ? `(${b})` : `${b}`, cp = c < 0 ? `(${c})` : `${c}`; return `${bp}^{2}-4\\times ${a}\\times ${cp}`; };
const nijiDiscCalc = (a, b, c) => { const t = 4 * a * c, D = b * b - t; return `${nijiDiscSub(a, b, c)}=${b * b}${t < 0 ? '+' : '-'}${Math.abs(t)}=${D}`; };
const nijiSubstLine = (a, b, c) => `x=\\frac{${b === 0 ? '' : -b}\\pm \\sqrt{${nijiDiscSub(a, b, c)}}}{${2 * a}}`;
/* x²+bx+c=0（D>0）を解く手順の行（因数分解できれば因数分解，できなければ解の公式） */
function nijiSolve(b, c) {
  const R = cRoots(1, b, c);
  if (R.rational) {
    const rs = R.vals.map(Math.round).sort((u, v) => (u === 0 ? -1 : v === 0 ? 1 : 0)), fac = (v) => (v === 0 ? 'x' : `(${nijiXm(v)})`);
    return `$${fac(rs[0])}${fac(rs[1])}=0$\nよって $${R.tex}$`;
  }
  const D = b * b - 4 * c, sqD = sqTx(D);
  const nb = b === 0 ? '' : -b, l1 = `x=\\frac{${nb}\\pm \\sqrt{${D}}}{2}`, l2 = `x=\\frac{${nb}\\pm ${sqD}}{2}`, last = sqD === `\\sqrt{${D}}` ? l1 : l2;
  return `解の公式より $${nijiSubstLine(1, b, c)}$\n$${nijiDiscCalc(1, b, c)}$ だから $${l1}$${last === l1 ? '' : `\n$${l2}$`}${last === R.tex ? '' : `\n約分して $${R.tex}$`}`;
}
/* 解の公式の結果を TeX に（有理数なら並べる，無理数なら ± の形に約分して） */
function cRoots(a, b, c) {
  const D = b * b - 4 * a * c;
  if (D < 0) return null;
  const [k, m] = sqSimp(D);
  if (m === 1) { const r1 = F(-b + k, 2 * a), r2 = F(-b - k, 2 * a); return { tex: D === 0 ? `x=${tx(r1)}` : `x=${[r1, r2].sort((p, q) => q.cmp(p)).map(tx).join(',\\ ')}`, vals: D === 0 ? [r1.v] : [r1.v, r2.v], rational: true }; }
  let p = -b, q = k, d = 2 * a; if (d < 0) { p = -p; d = -d; }
  const g = gcd(gcd(Math.abs(p), q), d); p /= g; q /= g; d /= g;
  const rad = `${q === 1 ? '' : q}\\sqrt{${m}}`, num = p === 0 ? `\\pm ${rad}` : `${p}\\pm ${rad}`;
  return { tex: d === 1 ? `x=${num}` : `x=\\frac{${num}}{${d}}`, vals: [(p + q * Math.sqrt(m)) / d, (p - q * Math.sqrt(m)) / d], rational: false };
}

/* ---- 平方根の考え ---- */
T({ id: 'niji_sqrt', unit: 'niji', name: '平方根の考えを使って解く', level: 1, instr: C3SOLVE, grid: 2, sp: 12, pts: 3, rep: 3, kw: '二次方程式 平方根 x^2=k (x+m)^2=k',
  gen(r) {
    const kind = r.int(1, 4);
    if (kind === 1) { const m = r.pick([5, 6, 7, 10, 11, 13]); return { q: `$x^{2}=${m}$`, a: `$x=\\pm \\sqrt{${m}}$`, e: `【考え方】$x^{2}=${m}$ は，$x$ が ${m} の平方根であることを表す。\n${m} の平方根は $\\pm \\sqrt{${m}}$ だから\n$x=\\pm \\sqrt{${m}}$` }; }
    if (kind === 2) { const a = r.pick([2, 3, 4, 5]), k = r.int(2, 6); return { q: `$${a}x^{2}=${a * k * k}$`, a: `$x=\\pm ${k}$`, e: `【考え方】両辺を $x^{2}$ の係数でわって $x^{2}=k$ の形にし，平方根の考えを使う。\n両辺を ${a} でわって $x^{2}=${k * k}$\n${k * k} の平方根は $\\pm ${k}$ だから\n$x=\\pm ${k}$` }; }
    if (kind === 3) { const h = r.nz(-6, 6), m = r.pick([2, 3, 5, 6, 7]); return { q: `$(x${h > 0 ? '-' : '+'}${Math.abs(h)})^{2}=${m}$`, a: `$x=${h}\\pm \\sqrt{${m}}$`, e: `【考え方】$x${h > 0 ? '-' : '+'}${Math.abs(h)}$ を 1 つのかたまりと考えて，平方根の考えを使う。\n$x${h > 0 ? '-' : '+'}${Math.abs(h)}=\\pm \\sqrt{${m}}$\n${h > 0 ? `${h} を移項して` : `${-h} を移項して`}\n$x=${h}\\pm \\sqrt{${m}}$` }; }
    const h = r.nz(-5, 5), k = r.int(1, 6), hs = `x${h > 0 ? '+' : '-'}${Math.abs(h)}`, xs = [-h + k, -h - k].sort((p, q) => q - p); return { q: `$(x${h > 0 ? '+' : '-'}${Math.abs(h)})^{2}-${k * k}=0$`, a: `$x=${xs.join(',\\ ')}$`, e: `【考え方】${k * k} を移項して $(x+m)^{2}=k$ の形にし，平方根の考えを使う。\n$(${hs})^{2}=${k * k}$\n$${hs}=\\pm ${k}$\n$${hs}=${k}$ のとき $x=${-h + k}$，$${hs}=-${k}$ のとき $x=${-h - k}$\nよって $x=${xs.join(',\\ ')}$` };
  } });

/* ---- 因数分解で解く ---- */
T({ id: 'niji_factor', unit: 'niji', name: '因数分解を使って解く', level: 1, instr: C3SOLVE, grid: 2, sp: 12, pts: 3, rep: 3, kw: '二次方程式 因数分解 AB=0 解',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const o = tryUntil(() => [r.nz(-9, 9), r.nz(-9, 9)], ([p, q]) => p !== q && p + q !== 0); const [p, q] = o; return { q: `$${cQtx(1, -(p + q), p * q)}=0$`, a: `$x=${[p, q].sort((s, t) => t - s).join(',\\ ')}$`, e: `【考え方】左辺を因数分解して，$AB=0$ ならば $A=0$ または $B=0$ を使う。\nかけて ${p * q}，たして ${-(p + q)} になる 2 数は ${-p} と ${-q} だから\n$(${nijiXm(p)})(${nijiXm(q)})=0$\n$${nijiXm(p)}=0$ または $${nijiXm(q)}=0$\nよって $x=${[p, q].sort((s, t) => t - s).join(',\\ ')}$` }; }
    if (kind === 2) { const p = r.nz(-9, 9); return { q: `$${cQtx(1, -p, 0)}=0$`, a: `$x=${[0, p].sort((s, t) => t - s).join(',\\ ')}$`, e: `【考え方】共通因数 $x$ をくくり出して，$AB=0$ ならば $A=0$ または $B=0$ を使う。\n$x(${nijiXm(p)})=0$\n$x=0$ または $${nijiXm(p)}=0$\nよって $x=${[0, p].sort((s, t) => t - s).join(',\\ ')}$\n【注意】両辺を $x$ でわると，解 $x=0$ を落としてしまう。` }; }
    const p = r.nz(-7, 7); return { q: `$${cQtx(1, -2 * p, p * p)}=0$`, a: `$x=${p}$`, e: `【考え方】左辺は $(x+m)^{2}$ の形に因数分解できる。\n$(${nijiXm(p)})^{2}=0$\n$${nijiXm(p)}=0$\nよって $x=${p}$（解は 1 つだけ）` };
  } });

/* ---- 解の公式 ---- */
T({ id: 'niji_formula', unit: 'niji', name: '解の公式を使って解く', level: 1, instr: C3SOLVE, grid: 2, sp: 14, pts: 4, rep: 3, kw: '二次方程式 解の公式 平方根 約分',
  gen(r) {
    const o = tryUntil(() => ({ a: r.int(1, 4), b: r.nz(-7, 7), c: r.nz(-6, 6) }), (z) => { const D = z.b * z.b - 4 * z.a * z.c; return D > 0 && !(sqSimp(D)[1] === 1 && z.a === 1) && D <= 80; });
    const { a, b, c } = o, R = cRoots(a, b, c);
    const D = b * b - 4 * a * c, sqD = sqTx(D), step3 = sqD === `\\sqrt{${D}}` ? '' : `\n$x=\\frac{${-b}\\pm ${sqD}}{${2 * a}}$`;
    return { q: `$${cQtx(a, b, c)}=0$`, a: `$${R.tex}$`, e: `【考え方】解の公式 $x=\\frac{-b\\pm \\sqrt{b^{2}-4ac}}{2a}$ に，$a=${a}$，$b=${b}$，$c=${c}$ を代入する。\n$x=\\frac{${-b}\\pm \\sqrt{${b < 0 ? `(${b})` : b}^{2}-4\\times ${a}\\times ${c < 0 ? `(${c})` : c}}}{${2 * a}}$\n$${nijiDiscCalc(a, b, c)}$ だから $x=\\frac{${-b}\\pm \\sqrt{${D}}}{${2 * a}}$${step3}${R.rational ? `\n計算して $${R.tex}$` : gcd(gcd(Math.abs(b), sqSimp(D)[0]), 2 * a) > 1 ? `\n分子と分母を共通の数でわって約分すると $${R.tex}$` : ''}` };
  } });

/* ---- 整理してから解く ---- */
T({ id: 'niji_mixed', unit: 'niji', name: '整理してから解く二次方程式', level: 2, instr: C3SOLVE, grid: 2, sp: 16, pts: 4, rep: 2, kw: '二次方程式 整理 移項 展開 ax^2+bx+c=0',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const o = tryUntil(() => [r.nz(-7, 7), r.nz(-7, 7)], ([p, q]) => p !== q && p + q !== 0); const [p, q] = o, s = p + q, t = p * q; /* x(x-s)=-t の形 */ return { q: `$x(x${-s > 0 ? '+' : '-'}${Math.abs(s)})=${-t}$`, a: `$x=${[p, q].sort((m, n) => n - m).join(',\\ ')}$`, e: `【考え方】かっこをはずして $ax^{2}+bx+c=0$ の形に整理してから，左辺を因数分解する。\n左辺を展開して $${cQtx(1, -s, 0)}=${-t}$\n右辺を移項して $${cQtx(1, -s, t)}=0$\n$(${nijiXm(p)})(${nijiXm(q)})=0$\nよって $x=${[p, q].sort((m, n) => n - m).join(',\\ ')}$` }; }
    if (kind === 2) { const o = tryUntil(() => ({ p: r.nz(-5, 5), q: r.nz(-5, 5), k: r.nz(-4, 4) }), (z) => { const b = -(z.p + z.q) - z.k, c = z.p * z.q, D = b * b - 4 * c; return D > 0 && Math.abs(b) > 0; });
      const { p, q, k } = o, b = -(p + q) - k, c = p * q, R = cRoots(1, b, c); return { q: `$(x${p > 0 ? '-' : '+'}${Math.abs(p)})(x${q > 0 ? '-' : '+'}${Math.abs(q)})=${k === 1 ? '' : k === -1 ? '-' : k}x$`, a: `$${R.tex}$`, e: `【考え方】左辺を展開し，右辺の項を移項して $ax^{2}+bx+c=0$ の形に整理してから解く。\n左辺を展開して $${cQtx(1, -(p + q), p * q)}=${k === 1 ? '' : k === -1 ? '-' : k}x$\n右辺を移項して $${cQtx(1, b, c)}=0$\n${nijiSolve(b, c)}` }; }
    const o = tryUntil(() => ({ h: r.nz(-4, 4), m: r.int(1, 6), n: r.int(-5, 8) }), (z) => { const b = -2 * z.h - z.m, c = z.h * z.h - z.n, D = b * b - 4 * c; return D > 0; });
    const { h, m, n } = o, b = -2 * h - m, c = h * h - n, R = cRoots(1, b, c);
    return { q: `$(x${h > 0 ? '-' : '+'}${Math.abs(h)})^{2}=${m === 1 ? '' : m}x${n >= 0 ? '+' : '-'}${Math.abs(n)}$`.replace('x+0$', 'x$'), a: `$${R.tex}$`, e: `【考え方】左辺を展開し，右辺の項を移項して $ax^{2}+bx+c=0$ の形に整理してから解く。\n左辺を展開して $${cQtx(1, -2 * h, h * h)}=${pTx(pSum(pm(m, 'x'), pm(n, '')))}$\n右辺を移項して $${cQtx(1, b, c)}=0$\n${nijiSolve(b, c)}` };
  } });

/* ---- 解から係数を求める ---- */
T({ id: 'niji_param', unit: 'niji', name: '1 つの解がわかっている二次方程式', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '二次方程式 解 係数 a を求める もう1つの解 代入',
  gen(r) {
    const o = tryUntil(() => ({ s: r.nz(-6, 6), t: r.nz(-6, 6) }), (z) => z.s !== z.t && z.s + z.t !== 0 && Math.abs(z.s) >= 2);
    const { s, t } = o, P = s * t, A = -(s + t);
    if (r.chance(0.5)) return { q: `二次方程式 $x^{2}+ax${P > 0 ? '+' : '-'}${Math.abs(P)}=0$ の解の 1 つが $${s}$ のとき，$a$ の値ともう 1 つの解を求めなさい。`, a: `$a=${A}$，もう 1 つの解は $x=${t}$`, e: `【考え方】$x=${s}$ が解だから，方程式に代入すると等式が成り立つ。\n$x=${s}$ を代入すると $${s * s}${s < 0 ? '-' : '+'}${Math.abs(s)}a${P > 0 ? '+' : '-'}${Math.abs(P)}=0$\n$${s}a=${-(s * s + P)}$ より $a=${A}$\nこのとき方程式は $${cQtx(1, A, P)}=0$ だから\n$(${nijiXm(s)})(${nijiXm(t)})=0$ より $x=${s},\\ ${t}$\nよって，もう 1 つの解は $x=${t}$` };
    return { q: `二次方程式 $x^{2}${A > 0 ? '+' : '-'}${Math.abs(A) === 1 ? '' : Math.abs(A)}x+b=0$ の解の 1 つが $${s}$ のとき，$b$ の値ともう 1 つの解を求めなさい。`, a: `$b=${P}$，もう 1 つの解は $x=${t}$`, e: `【考え方】$x=${s}$ が解だから，方程式に代入すると等式が成り立つ。\n$x=${s}$ を代入すると $${s * s}${A * s >= 0 ? '+' : '-'}${Math.abs(A * s)}+b=0$\nよって $b=${P}$\nこのとき方程式は $${cQtx(1, A, P)}=0$ だから\n$(${nijiXm(s)})(${nijiXm(t)})=0$ より $x=${s},\\ ${t}$\nよって，もう 1 つの解は $x=${t}$` };
  } });

/* ---- 数の問題 ---- */
T({ id: 'niji_word_num', unit: 'niji', name: '二次方程式の利用（数）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 5, kw: '二次方程式 文章題 連続する整数 積 2乗 解の吟味',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const n = r.int(5, 15); return { q: `連続する 2 つの正の整数があり，その積は ${n * (n + 1)} です。この 2 つの整数を求めなさい。`, a: `${n} と ${n + 1}`, e: `【考え方】小さい方の整数を $x$ とおき，「積が ${n * (n + 1)}」を式に表す。\n小さい方を $x$ とすると，大きい方は $x+1$ だから\n$x(x+1)=${n * (n + 1)}$\n$x^{2}+x-${n * (n + 1)}=0$\n$(x-${n})(x+${n + 1})=0$ より $x=${n},\\ ${-(n + 1)}$\n$x$ は正の整数だから，$x=${-(n + 1)}$ は問題に合わない。$x=${n}$ のとき，大きい方は ${n + 1}\nよって ${n} と ${n + 1}` }; }
    if (kind === 2) { const k = r.int(2, 5), n = r.int(k + 1, 12), c = n * n - k * n; return { q: `ある正の数を 2 乗すると，もとの数の ${k} 倍より ${c} 大きくなります。この数を求めなさい。`, a: `${n}`, e: `【考え方】もとの数を $x$ とおき，「2 乗すると，もとの数の ${k} 倍より ${c} 大きい」を式に表す。\n$x^{2}=${k}x+${c}$\n$x^{2}-${k}x-${c}=0$\n$(x-${n})(x+${c / n})=0$ より $x=${n},\\ ${-c / n}$\n$x$ は正の数だから，$x=${-c / n}$ は問題に合わない。\nよって ${n}` }; }
    const n = 2 * r.int(1, 5) + 1, S = n * n + (n + 2) ** 2; return { q: `連続する 2 つの正の奇数があり，それぞれの 2 乗の和は ${S} です。この 2 つの奇数を求めなさい。`, a: `${n} と ${n + 2}`, e: `【考え方】小さい方の奇数を $x$ とおくと，次の奇数は $x+2$。2 乗の和を式に表す。\n$x^{2}+(x+2)^{2}=${S}$\n$2x^{2}+4x+4=${S}$ より，両辺を 2 でわって整理すると\n$x^{2}+2x-${(S - 4) / 2}=0$\n$(x-${n})(x+${n + 2})=0$ より $x=${n},\\ ${-(n + 2)}$\n$x$ は正の奇数だから，$x=${-(n + 2)}$ は問題に合わない。$x=${n}$ のとき，次の奇数は ${n + 2}\nよって ${n} と ${n + 2}` };
  } });

/* ---- 図形の問題（長方形・道幅） ---- */
T({ id: 'niji_word_rect', unit: 'niji', name: '二次方程式の利用（長方形・道幅）', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 20, pts: 5, kw: '二次方程式 文章題 長方形 面積 道幅 土地',
  gen(r) {
    if (r.chance(0.5)) { const x = r.int(3, 12), d = r.int(2, 6), S = x * (x + d); return { q: `縦の長さが横の長さより ${d} cm 長い長方形があり，面積は ${S} cm² です。この長方形の横の長さを求めなさい。`, a: `${x} cm`, e: `【考え方】横の長さを $x$ cm とおき，縦を $x$ で表して，面積（縦×横）の式をつくる。\n横を $x$ cm とすると，縦は $(x+${d})$ cm だから\n$x(x+${d})=${S}$\n$x^{2}+${d}x-${S}=0$\n$(x-${x})(x+${x + d})=0$ より $x=${x},\\ ${-(x + d)}$\n$x>0$ だから，$x=${-(x + d)}$ は問題に合わない。\nよって ${x} cm` }; }
    const W = r.pick([20, 24, 30, 36]), H = r.pick([12, 15, 16, 18, 20]), w = r.int(1, 4), A = (W - w) * (H - w);
    const sc = 7 / W, ww = w * sc, Ws = W * sc, Hs = H * sc, cx = Ws * 0.45, cy = Hs * 0.55;
    const objs = [DK.poly([[0, 0], [Ws, 0], [Ws, Hs], [0, Hs]], [], 'soft', { w: 1.6 }), DK.poly([[cx, 0], [cx + ww, 0], [cx + ww, Hs], [cx, Hs]], [], 'white', { w: 1.2 }), DK.poly([[0, cy], [Ws, cy], [Ws, cy + ww], [0, cy + ww]], [], 'white', { w: 1.2 }),
      DK.dim([0, Hs], [Ws, Hs], `${W} m`, -0.6), DK.dim([Ws, 0], [Ws, Hs], `${H} m`, 0.6)];
    return { q: `縦 ${H} m，横 ${W} m の長方形の土地に，右の図のように，縦と横に同じ幅の道をつくりました。道をのぞいた部分の面積が ${A} m² のとき，道の幅を求めなさい。`,
      a: `${w} m`, e: `【考え方】道を土地のはしに寄せて考えると，道をのぞいた部分は 1 つの長方形になる。\n道の幅を $x$ m とすると，道をのぞいた部分は縦 $(${H}-x)$ m，横 $(${W}-x)$ m の長方形だから\n$(${W}-x)(${H}-x)=${A}$\n$x^{2}-${W + H}x+${W * H - A}=0$\n$(x-${w})(x-${W + H - w})=0$ より $x=${w},\\ ${W + H - w}$\n道の幅は土地の縦 ${H} m より短いから $0<x<${H}$ で，$x=${W + H - w}$ は問題に合わない。\nよって ${w} m`, fig: exFit(objs, [], 0.9, 230) };
  } });

/* ---- 動く点と面積 ---- */
T({ id: 'niji_word_move', kind: 'block', unit: 'niji', name: '動く点と三角形の面積（二次方程式）', level: 3, kw: '二次方程式 動点 直角三角形 面積 何秒後 解の吟味',
  gen(r) {
    const o = tryUntil(() => ({ AB: r.pick([8, 10, 12]), BC: r.pick([12, 16, 18, 20]), v: r.pick([1, 2]), t: r.int(1, 7) }), (z) => z.v * z.t <= z.BC && z.t < z.AB && z.AB - z.t > 0);
    /* 面積の式 (AB-x)·vx/2 = S の 2 つの解は t と AB-t（和が AB）。動ける時間の範囲にあるものだけが答え */
    const { AB, BC, v, t } = o, S = ((AB - t) * v * t) / 2, t2 = AB - t, ok2 = t2 > 0 && t2 <= AB && v * t2 <= BC, sols = [t].concat(ok2 && t2 !== t ? [t2] : []).sort((a, b) => a - b);
    const A = [0, AB], B = [0, 0], C = [BC, 0], sc = 5 / Math.max(AB, BC), As = G2.mul(A, sc), Bs = B, Cs = G2.mul(C, sc), P = G2.mul([0, AB - 2.5], sc), Q = G2.mul([2 * v, 0], sc);
    const objs = [DK.poly([As, Bs, Cs], ['A', 'B', 'C'], 'none', { w: 1.6 }), DK.ra(Bs, As, Cs), DK.poly([P, Bs, Q], [], 'soft', { w: 1.2 }), DK.pt(P, 'P', 'w'), DK.pt(Q, 'Q', 's'), DK.dim(As, Bs, `${AB} cm`, 0.9), DK.dim(Bs, Cs, `${BC} cm`, 1.1)];
    return {
      instr: `右の図の直角三角形 ABC で，点 P は A を出発して辺 AB 上を B まで毎秒 1 cm で，点 Q は P と同時に B を出発して辺 BC 上を C まで毎秒 ${v} cm で動きます。`,
      fig: exFit(objs, [], 1, 220),
      items: [
        { q: '出発してから $x$ 秒後の △PBQ の面積を，$x$ を使って表しなさい。', a: `$${pTx(pSc(pMul(cLin(-1, 'x', AB), pm(v, 'x')), F(1, 2)))}$（cm²）`, e: `【考え方】PB，BQ を $x$ で表し，三角形の面積の公式（底辺×高さ÷2）を使う。\n$x$ 秒後には AP $=x$ cm だから，PB $=${AB}-x$（cm）\nBQ $=${v === 1 ? '' : v}x$（cm）\n△PBQ は ∠B が直角の三角形だから，面積は\n$\\frac{1}{2}(${AB}-x)\\times ${v === 1 ? '' : v}x=${pTx(pSc(pMul(cLin(-1, 'x', AB), pm(v, 'x')), F(1, 2)))}$（cm²）`, sp: 14, pts: 5 },
        { q: `△PBQ の面積が ${S} cm² になるのは，出発してから何秒後ですか。`, a: `${sols.join(' 秒後と ')} 秒後`, e: `【考え方】前の問いで求めた面積の式 $\\frac{1}{2}(${AB}-x)\\times ${v === 1 ? '' : v}x$ が ${S} に等しいとおいて，$x$ の方程式を解く。\n$\\frac{1}{2}(${AB}-x)\\times ${v === 1 ? '' : v}x=${S}$\n両辺を 2 倍して整理すると $${cQtx(1, -AB, (2 * S) / v)}=0$\n${t === AB - t ? `$(x-${t})^{2}=0$ より $x=${t}$` : `$(x-${Math.min(t, AB - t)})(x-${Math.max(t, AB - t)})=0$ より $x=${[t, (AB - t)].sort((a, b) => a - b).join(',\\ ')}$`}\n点 P，Q は辺上を動くから $0\\leqq x\\leqq ${Math.min(AB, BC / v)}$ ${t === AB - t ? 'をみたす。' : sols.length === 2 ? 'で，どちらも問題に合う。' : `で，$x=${[t, AB - t].find((s) => !sols.includes(s))}$ は問題に合わない。`}\nよって ${sols.join(' 秒後と ')} 秒後`, sp: 20, pts: 7 },
      ],
    };
  } });

/* ---- 値上げと売り上げ ---- */
T({ id: 'niji_word_price', unit: 'niji', name: '二次方程式の利用（値上げと売り上げ）', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 22, pts: 6, kw: '二次方程式 文章題 値上げ 売り上げ 個数 利益',
  gen(r) {
    /* 2 つの解が等しくならない（重解にならない）ようにする */
    const o = tryUntil(() => ({ p: r.pick([100, 150, 200, 250]), n: r.pick([200, 300, 400, 500]), d: r.pick([10, 20]), e: r.pick([5, 10, 20]), x1: r.int(1, 8) }), (z) => z.n - z.e * z.x1 > 0 && !F(z.d * z.n - z.p * z.e, z.d * z.e).sub(z.x1).eq(z.x1));
    const { p, n, d, e, x1 } = o, T0 = (p + d * x1) * (n - e * x1), a = d * e, b = -(d * n - p * e), c = T0 - p * n; /* (p+dx)(n-ex)=T0 → dex²-(dn-pe)x+(T0-pn)=0 */
    const X2 = F(d * n - p * e, d * e).sub(x1), x2 = X2.v, sols = [x1, x2].filter((x) => Number.isInteger(x) && x >= 0 && n - e * x > 0).sort((u, v) => u - v), g = gcd(gcd(a, Math.abs(b)), Math.abs(c) || a);
    return { q: `1 個 ${p} 円で売ると 1 日に ${n} 個売れる品物があります。この品物の値段を ${d} 円上げるごとに，売れる個数が ${e} 個ずつ減るものとします。1 日の売り上げが ${T0} 円になるのは，値段を何円にしたときですか。`,
      a: `${sols.map((x) => `${p + d * x} 円`).join('，')}`,
      e: `【考え方】値上げの回数を $x$ とおき，値段と売れる個数を $x$ で表して，売り上げ＝値段×個数 の式をつくる。\n$x$ 回値上げしたとすると，値段は $(${p}+${d}x)$ 円，売れる個数は $(${n}-${e}x)$ 個だから\n$(${p}+${d}x)(${n}-${e}x)=${T0}$\n展開して整理すると $${cQtx(a / g, b / g, c / g)}=0$\nこれを解くと $x=${[F(x1), X2].sort((u, v) => u.cmp(v)).map(tx).join(',\\ ')}$\n${[F(x1), X2].sort((u, v) => u.cmp(v)).map((X) => { const v = X.v; if (sols.includes(v)) return ''; return !X.isInt ? `$x=${tx(X)}$ は整数でないので問題に合わない。\n` : v < 0 ? `$x=${v}$ は 0 以上でないので問題に合わない。\n` : `$x=${v}$ のときは売れる個数が 0 以下になるので問題に合わない。\n`; }).join('')}${sols.length === 2 ? 'どちらも' : `$x=${sols[0]}$ は`} 0 以上の整数で，売れる個数 $${n}-${e}x$ も正だから，問題に合う。\n値段は ${sols.map((x) => `$${p}+${d}\\times ${x}=${p + d * x}$（円）`).join('，')}\nよって ${sols.map((x) => `${p + d * x} 円`).join('，')}` };
  } });

/* ---- 平方完成 ---- */
T({ id: 'niji_complete', unit: 'niji', name: '(x+p)²＝q の形に変形して解く', level: 3, instr: '次の方程式を，$(x+p)^{2}=q$ の形に変形して解きなさい。', grid: 2, sp: 16, pts: 4, rep: 2, kw: '二次方程式 平方完成 (x+p)^2=q 変形',
  gen(r) {
    const h = r.nz(-5, 5), m = r.pick([2, 3, 5, 6, 7, 10, 11]), c = h * h - m;
    return { q: `$${cQtx(1, 2 * h, c)}=0$`, a: `$x=${-h}\\pm \\sqrt{${m}}$`, e: `【考え方】定数項を右辺に移項し，両辺に「$x$ の係数の半分の 2 乗」をたして，左辺を $(x+p)^{2}$ の形にする。\n定数項を移項して $x^{2}${h > 0 ? '+' : '-'}${Math.abs(2 * h)}x=${-c}$\n$x$ の係数 ${2 * h} の半分は ${h} で，その 2 乗は ${h * h} だから，両辺に ${h * h} をたして\n$x^{2}${h > 0 ? '+' : '-'}${Math.abs(2 * h)}x+${h * h}=${-c}+${h * h}$\n$(x${h > 0 ? '+' : '-'}${Math.abs(h)})^{2}=${m}$\n$x${h > 0 ? '+' : '-'}${Math.abs(h)}=\\pm \\sqrt{${m}}$ より $x=${-h}\\pm \\sqrt{${m}}$` };
  } });

/* ---- 入試：箱をつくる ---- */
T({ id: 'niji_ex_box', kind: 'block', unit: 'niji', name: '紙の四すみを切り取ってつくる箱', level: 4, kw: '入試 二次方程式 箱 容積 正方形 四すみ 切り取る 底面積',
  gen(r) {
    const a = r.pick([2, 3, 4, 5]), x = r.int(2 * a + 3, 2 * a + 12), V = a * (x - 2 * a) ** 2, W = r.int(2, 5), S2 = (x - 2 * a + W) * (x - 2 * a);
    const s = 5, cs = (s * a) / x, objs = [DK.poly([[0, 0], [s, 0], [s, s], [0, s]], [], 'none', { w: 1.6 })];
    [[0, 0], [s - cs, 0], [s - cs, s - cs], [0, s - cs]].forEach(([u, v]) => objs.push(DK.poly([[u, v], [u + cs, v], [u + cs, v + cs], [u, v + cs]], [], 'gray', { w: 1.1 })));
    objs.push(DK.seg([cs, cs], [s - cs, cs], { dash: true, w: 1 }), DK.seg([s - cs, cs], [s - cs, s - cs], { dash: true, w: 1 }), DK.seg([s - cs, s - cs], [cs, s - cs], { dash: true, w: 1 }), DK.seg([cs, s - cs], [cs, cs], { dash: true, w: 1 }), DK.dim([0, s], [s, s], 'x cm', -0.6), DK.dim([s - cs, 0], [s, 0], `${a} cm`, 0.6));
    return {
      instr: `右の図のように，1 辺が $x$ cm の正方形の紙の四すみから，1 辺 ${a} cm の正方形を切り取り，点線で折り曲げてふたのない箱をつくります。`,
      fig: exFit(objs, [], 0.9, 200),
      items: [
        { q: '箱の容積を，$x$ を使って表しなさい。', a: `$${a}(x-${2 * a})^{2}$（cm³）`, e: `【考え方】容積＝底面積×高さ を使う。底面の 1 辺を $x$ で表す。\n四すみから 1 辺 ${a} cm の正方形を切り取るから，底面は 1 辺 $(x-${2 * a})$ cm の正方形，高さは ${a} cm\nよって，容積は $${a}(x-${2 * a})^{2}$（cm³）`, sp: 12, pts: 4 },
        { q: `箱の容積が ${V} cm³ になるときの $x$ の値を求めなさい。`, a: `$x=${x}$`, e: `【考え方】前の問いの容積の式が ${V} になるとして，$(x-${2 * a})$ を 1 つのかたまりと考えて平方根の考えで解く。\n$${a}(x-${2 * a})^{2}=${V}$\n両辺を ${a} でわって $(x-${2 * a})^{2}=${V / a}$\n$x-${2 * a}=\\pm ${x - 2 * a}$ より $x=${x},\\ ${4 * a - x}$\n底面の 1 辺 $x-${2 * a}$ は正だから $x>${2 * a}$ で，$x=${4 * a - x}$ は問題に合わない。\nよって $x=${x}$`, sp: 16, pts: 6 },
        { q: `長方形の紙（横が縦より ${W} cm 長い）で同じように箱をつくったところ，底面積が ${S2} cm² になりました。紙の縦の長さを $y$ cm として，$y$ の値を求めなさい。`, a: (() => {
            const d = W - 2 * a, yo = d === 0 ? 'y' : `(y${d > 0 ? '+' : '-'}${Math.abs(d)})`;
            return `$y=${x}$`;
          })(), e: (() => {
            const d = W - 2 * a, yo = d === 0 ? 'y' : `(y${d > 0 ? '+' : '-'}${Math.abs(d)})`, k2 = x + W - 4 * a, f2 = k2 === 0 ? 'y' : `(y${k2 > 0 ? '+' : '-'}${Math.abs(k2)})`;
            return `【考え方】紙の縦を $y$ cm とすると横は $(y+${W})$ cm。切り取る分を引いて，底面の縦と横を $y$ で表す。\n底面の縦は $(y-${2 * a})$ cm，横は $(y+${W}-${2 * a})$ cm，つまり $${yo}$ cm だから\n$(y-${2 * a})${yo}=${S2}$\n展開して整理すると $${cQtx(1, W - 4 * a, -x * (x + W - 4 * a)).replace(/x/g, 'y')}=0$\n$(y-${x})${f2}=0$ より $y=${x},\\ ${4 * a - W - x}$\n底面の縦 $y-${2 * a}$ は正だから $y>${2 * a}$ で，$y=${4 * a - W - x}$ は問題に合わない。\nよって $y=${x}$`;
          })(), sp: 20, pts: 6 },
      ],
    };
  } });

/* ---- 入試：共通の解 ---- */
T({ id: 'niji_ex_common', kind: 'block', unit: 'niji', name: '2 つの二次方程式と共通の解', level: 4, kw: '入試 二次方程式 共通の解 係数 もう1つの解 大きい方',
  gen(r) {
    const o = tryUntil(() => { const p = r.int(1, 6), q = -r.int(1, 6), s = r.nz(-6, 6); return { p, q, s }; }, (z) => z.p !== -z.q && z.s !== z.p && z.p * z.s !== 0);
    const { p, q, s } = o, A1 = -(p + q), B1 = p * q, a = -(p + s), bb = p * s;
    return {
      instr: `二次方程式 $${cQtx(1, A1, B1)}=0$ の 2 つの解のうち，大きい方の解は，二次方程式 $x^{2}+ax${bb > 0 ? '+' : '-'}${Math.abs(bb)}=0$ の解の 1 つになっています。`,
      items: [
        { q: `$${cQtx(1, A1, B1)}=0$ を解きなさい。`, a: `$x=${p},\\ ${q}$`, e: `【考え方】左辺を因数分解して，$AB=0$ ならば $A=0$ または $B=0$ を使う。\n$(${nijiXm(p)})(${nijiXm(q)})=0$\n$${nijiXm(p)}=0$ または $${nijiXm(q)}=0$\nよって $x=${p},\\ ${q}$`, sp: 10, pts: 4 },
        { q: '$a$ の値を求めなさい。', a: `$a=${a}$`, e: `【考え方】前の問いより，大きい方の解は $x=${p}$。これが $x^{2}+ax${bb > 0 ? '+' : '-'}${Math.abs(bb)}=0$ の解でもあるから，代入すると等式が成り立つ。\n$x=${p}$ を代入すると $${p * p}+${p === 1 ? '' : p}a${bb > 0 ? '+' : '-'}${Math.abs(bb)}=0$\n${p === 1 ? `よって $a=${a}$` : `$${p}a=${-(p * p + bb)}$ より $a=${a}$`}`, sp: 12, pts: 5 },
        { q: `$x^{2}+ax${bb > 0 ? '+' : '-'}${Math.abs(bb)}=0$ のもう 1 つの解を求めなさい。`, a: `$x=${s}$`, e: `【考え方】前の問いより $a=${a}$ だから，この方程式を解く。\n$${cQtx(1, a, bb)}=0$\n$(${nijiXm(p)})(${nijiXm(s)})=0$ より $x=${p},\\ ${s}$\nこのうち $x=${p}$ は共通の解だから，もう 1 つの解は $x=${s}$`, sp: 12, pts: 5 },
      ],
    };
  } });

/* ---- 入試：連続する整数 ---- */
T({ id: 'niji_ex_consec', kind: 'block', unit: 'niji', name: '連続する 3 つの整数と二次方程式', level: 4, kw: '入試 二次方程式 連続する整数 まん中 積 解の吟味',
  gen(r) {
    /* もう 1 つの解 k-n がまん中の数（2 以上の整数）にならないようにする */
    const o = tryUntil(() => ({ n: r.int(4, 15), k: r.int(2, 6) }), (z) => z.n * z.n - 1 - z.k * z.n > 0 && z.k - z.n < 2);
    const { n, k } = o, c = n * n - 1 - k * n, other = k - n;
    return {
      instr: `連続する 3 つの正の整数があります。いちばん小さい数といちばん大きい数の積は，まん中の数の ${k} 倍より ${c} 大きくなります。`,
      items: [
        { q: 'まん中の数を $x$ として，方程式をつくりなさい。', a: `$(x-1)(x+1)=${k}x+${c}$`, e: `【考え方】連続する 3 つの整数は，まん中の数を $x$ とすると，$x-1$，$x$，$x+1$ と表せる。\nいちばん小さい数は $x-1$，いちばん大きい数は $x+1$ だから，その積は $(x-1)(x+1)$\nこれが，まん中の数の ${k} 倍より ${c} 大きいから\n$(x-1)(x+1)=${k}x+${c}$`, sp: 10, pts: 4 },
        { q: '3 つの整数を求めなさい。', a: `${n - 1}，${n}，${n + 1}`, e: `【考え方】まん中の数を $x$ として，方程式 $(x-1)(x+1)=${k}x+${c}$ を解く。\n左辺を展開して $x^{2}-1=${k}x+${c}$\n整理すると $x^{2}-${k}x-${c + 1}=0$\n$(${nijiXm(n)})(${nijiXm(other)})=0$ より $x=${n},\\ ${other}$\n3 つの数は正の整数だから $x-1\\geqq 1$，つまり $x$ は 2 以上の整数。$x=${other}$ は問題に合わない。\n$x=${n}$ のとき，3 つの数は ${n - 1}，${n}，${n + 1}`, sp: 16, pts: 6 },
      ],
    };
  } });

/* ---- 入試：正方形の辺上を動く 2 点 ---- */
T({ id: 'niji_ex_move2', kind: 'block', unit: 'niji', name: '正方形の辺上を動く 2 点と面積', level: 4, kw: '入試 二次方程式 動点 正方形 面積 何秒後 三角形',
  gen(r) {
    const L = r.pick([8, 10, 12]), t = tryUntil(() => r.int(1, L - 1), (x) => { const S = L * L - (x * L) / 2 - ((L - x) * L) / 2 - (x * (L - x)) / 2; return Number.isInteger(S * 2); });
    const S = L * L - (t * L) / 2 - ((L - t) * L) / 2 - (t * (L - t)) / 2, u = L - t;
    const sc = 5 / L, A = [0, L * sc], B = [0, 0], C = [L * sc, 0], D = [L * sc, L * sc], P = [0, (L - 3) * sc], Q = [3 * sc, 0];
    const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.6 }), DK.poly([D, P, Q], [], 'soft', { w: 1.3 }), DK.pt(P, 'P', 'w'), DK.pt(Q, 'Q', 's'), DK.dim(B, C, `${L} cm`, 1.0)];
    return {
      instr: `右の図の 1 辺 ${L} cm の正方形 ABCD で，点 P は A を出発して辺 AB 上を B まで，点 Q は P と同時に B を出発して辺 BC 上を C まで，どちらも毎秒 1 cm で動きます。`,
      fig: exFit(objs, [], 1, 210),
      items: [
        { q: '出発してから $x$ 秒後の △DPQ の面積を，$x$ を使って表しなさい。', a: `$\\frac{1}{2}x^{2}-${L / 2}x+${(L * L) / 2}$（cm²）`, e: `【考え方】△DPQ の面積は，正方形 ABCD の面積から，まわりの 3 つの直角三角形 △DAP，△PBQ，△QCD の面積をひいて求める。\n$x$ 秒後には AP $=x$ cm，PB $=${L}-x$（cm），BQ $=x$ cm，QC $=${L}-x$（cm）\n△DAP $=\\frac{1}{2}\\times ${L}\\times x$，△PBQ $=\\frac{1}{2}x(${L}-x)$，△QCD $=\\frac{1}{2}\\times ${L}\\times (${L}-x)$\n$${L * L}-\\frac{1}{2}\\times ${L}x-\\frac{1}{2}x(${L}-x)-\\frac{1}{2}\\times ${L}(${L}-x)=\\frac{1}{2}x^{2}-${L / 2}x+${(L * L) / 2}$（cm²）`, sp: 18, pts: 6 },
        { q: `△DPQ の面積が $${tx(F(Math.round(S * 2), 2))}$ cm² になるのは，出発してから何秒後ですか。`, a: `${t === u ? `${t} 秒後` : `${Math.min(t, u)} 秒後と ${Math.max(t, u)} 秒後`}`, e: `【考え方】前の問いで求めた面積の式 $\\frac{1}{2}x^{2}-${L / 2}x+${(L * L) / 2}$ が $${tx(F(Math.round(S * 2), 2))}$ に等しいとおいて，$x$ の方程式を解く。\n$\\frac{1}{2}x^{2}-${L / 2}x+${(L * L) / 2}=${tx(F(Math.round(S * 2), 2))}$\n両辺を 2 倍して整理すると $${cQtx(1, -L, L * L - Math.round(2 * S))}=0$\n${t === u ? `$(x-${t})^{2}=0$ より $x=${t}$` : `$(x-${Math.min(t, u)})(x-${Math.max(t, u)})=0$ より $x=${Math.min(t, u)},\\ ${Math.max(t, u)}$`}\n点 P，Q は辺上を動くから $0\\leqq x\\leqq ${L}$ で，${t === u ? 'この解は問題に合う。' : 'どちらの解も問題に合う。'}\nよって ${t === u ? `${t} 秒後` : `${Math.min(t, u)} 秒後と ${Math.max(t, u)} 秒後`}`, sp: 20, pts: 7 },
      ],
    };
  } });

