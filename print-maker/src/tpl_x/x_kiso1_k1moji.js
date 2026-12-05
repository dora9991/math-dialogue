/* ================================================================
   x_kiso1_k1moji.js — 基礎がため 中1：文字と式（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso1', SUB = 'moji';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 文字と式 ';
  const abs = Math.abs;
  const LET = ['x', 'a', 'y', 'b', 't'];

  /* 項（符号つき）：term(5,'x') → '+5x'，term(-1,'x') → '-x'，first=true なら先頭の + を省く */
  const term = (c, v, first) => {
    if (c === 0) return '';
    const m = v ? (abs(c) === 1 ? v : abs(c) + v) : String(abs(c));
    return (c < 0 ? '-' : first ? '' : '+') + m;
  };
  /* 一次式 a v + b */
  const lin = (a, b, v) => (a === 0 ? term(b, '', true) : term(a, v, true) + term(b, '', false));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  /* ---- ステップ：積の表し方（× をはぶく） ---- */
  T({ id: 'kiso1_moji_mul', unit: U, sub: SUB, level: 1, kind: 'block', name: '文字式の表し方（× をはぶく）', kw: KW + '積 かけ算 省略 表し方',
    gen(r) {
      const two = () => { const [v, w] = r.sample(['a', 'b', 'x', 'y', 'm', 'n'], 2).sort(); return [v, w]; };
      const num = (lo, hi) => r.int(lo, hi);
      const f1 = () => { const v = r.pick(LET), n = num(2, 9);
        return { q: `$${v}\\times ${n}=\\ana ${v}$`, a: seq(n),
          e: `【考え方】× の記号をはぶいて，数を文字の前に書く。\n$${v}\\times ${n}=${n}${v}$`, sp: 2, pts: 2 }; };
      const f2 = () => { const [v, w] = two(), n = num(2, 9);
        return { q: `$${v}\\times ${w}\\times ${n}=\\ana ${v}${w}$`, a: seq(n),
          e: `【考え方】× の記号をはぶいて，数を先に，文字は ${v}，${w} の順（アルファベット順）に書く。\n$${v}\\times ${w}\\times ${n}=${n}${v}${w}$`, sp: 2, pts: 2 }; };
      const p1 = () => { const v = r.pick(LET), n = num(2, 9);
        return { q: `$${v}\\times ${n}$`, a: `$${n}${v}$`, e: `【考え方】× の記号をはぶいて，数を文字の前に書く。\n$${v}\\times ${n}=${n}${v}$`, sp: 6, pts: 2 }; };
      const p2 = () => { const v = r.pick(LET), n = num(2, 9);
        return { q: `$${n}\\times ${v}$`, a: `$${n}${v}$`, e: `【考え方】× の記号をはぶいて，数を文字の前に書く。\n$${n}\\times ${v}=${n}${v}$`, sp: 6, pts: 2 }; };
      const p3 = () => { const [v, w] = two(), n = num(2, 9);
        return { q: `$${w}\\times ${v}\\times ${n}$`, a: `$${n}${v}${w}$`, e: `【考え方】× の記号をはぶいて，数を先に，文字はアルファベット順に書く。\n$${w}\\times ${v}\\times ${n}=${n}${v}${w}$`, sp: 6, pts: 2 }; };
      const p4 = () => { const [v, w] = two(), n = num(2, 9);
        return { q: `$${n}\\times ${w}\\times ${v}$`, a: `$${n}${v}${w}$`, e: `【考え方】× の記号をはぶいて，数を先に，文字はアルファベット順に書く。\n$${n}\\times ${w}\\times ${v}=${n}${v}${w}$`, sp: 6, pts: 2 }; };
      return {
        instr: head('× の記号をはぶいて，文字式の表し方で書きましょう。', '× の記号ははぶく。数は文字の前に書き，文字はアルファベット順に書く。', '$b\\times 4=4b$　　$y\\times x\\times 3=3xy$'),
        grid: 2, items: [f1(), f2(), p1(), p2(), p3(), p4()],
      };
    } });

  /* ---- ステップ：商の表し方（÷ は分数） ---- */
  T({ id: 'kiso1_moji_div', unit: U, sub: SUB, level: 1, kind: 'block', name: '文字式の表し方（÷ は分数で書く）', kw: KW + '商 わり算 分数 省略 表し方',
    gen(r) {
      const sayD = '÷ の記号は使わず，分数の形で書く。わられる数が分子，わる数が分母になる。';
      const f1 = () => { const v = r.pick(LET), n = r.int(2, 9);
        return { q: `$${v}\\div ${n}=\\frac{${v}}{\\ana}$`, a: seq(n),
          e: `【考え方】${sayD}\n$${v}\\div ${n}=\\frac{${v}}{${n}}$`, sp: 2, pts: 2 }; };
      const f2 = () => { const v = r.pick(LET), n = r.int(2, 9);
        return { q: `$${v}\\div ${n}=\\frac{\\ana}{${n}}$`, a: seq(v),
          e: `【考え方】${sayD}\n$${v}\\div ${n}=\\frac{${v}}{${n}}$`, sp: 2, pts: 2 }; };
      const p1 = () => { const v = r.pick(LET), n = r.int(2, 9);
        return { q: `$${v}\\div ${n}$`, a: `$\\frac{${v}}{${n}}$`, e: `【考え方】わられる数 $${v}$ が分子，わる数 ${n} が分母。\n$${v}\\div ${n}=\\frac{${v}}{${n}}$`, sp: 6, pts: 2 }; };
      const p2 = () => { const v = r.pick(LET), n = r.int(2, 9);
        return { q: `$${v}\\div ${n}$`, a: `$\\frac{${v}}{${n}}$`, e: `【考え方】わられる数 $${v}$ が分子，わる数 ${n} が分母。\n$${v}\\div ${n}=\\frac{${v}}{${n}}$`, sp: 6, pts: 2 }; };
      const p3 = () => { const v = r.pick(LET); const [c, n] = tryUntil(() => [r.int(2, 9), r.int(2, 9)], ([c0, n0]) => gcd(c0, n0) === 1);
        return { q: `$${c}${v}\\div ${n}$`, a: `$\\frac{${c}${v}}{${n}}$`, e: `【考え方】わられる数 $${c}${v}$ が分子，わる数 ${n} が分母。\n$${c}${v}\\div ${n}=\\frac{${c}${v}}{${n}}$`, sp: 6, pts: 2 }; };
      const p4 = () => { const v = r.pick(LET), k = r.int(1, 9), n = r.int(2, 9);
        return { q: `$(${v}+${k})\\div ${n}$`, a: `$\\frac{${v}+${k}}{${n}}$`, e: `【考え方】わられる数 $${v}+${k}$ が分子，わる数 ${n} が分母。分子は式のまま書く。\n$(${v}+${k})\\div ${n}=\\frac{${v}+${k}}{${n}}$`, sp: 6, pts: 2 }; };
      return {
        instr: head('÷ の記号を使わずに，文字式の表し方で書きましょう。', '÷ の記号は使わず，分数で書く。わられる数が分子，わる数が分母。', '$x\\div 5=\\frac{x}{5}$　　$3a\\div 4=\\frac{3a}{4}$'),
        grid: 2, items: [f1(), f2(), p1(), p2(), p3(), p4()],
      };
    } });

  /* ---- ステップ：式の値（代入） ---- */
  T({ id: 'kiso1_moji_subst', unit: U, sub: SUB, level: 1, kind: 'block', name: '式の値を求める（代入）', kw: KW + '式の値 代入',
    gen(r) {
      const say = (v, n) => `$${v}$ に $${n}$ を代入する。`;
      const par = (n) => (n < 0 ? `(${n})` : String(n));
      const f1 = () => { const v = r.pick(LET), a = r.int(2, 5), b = r.int(1, 9), n = r.int(2, 6);
        return { q: `$${v}=${n}$ のとき，$${a}${v}+${b}=${a}\\times\\ana+${b}=\\ana$`, a: seq(n, a * n + b),
          e: `【考え方】${say(v, n)}かけ算を先に計算する。\n$${a}${v}+${b}=${a}\\times ${n}+${b}=${a * n}+${b}=${a * n + b}$`, sp: 2, pts: 2 }; };
      const f2 = () => { const v = r.pick(LET), a = r.int(2, 5), n = r.int(3, 7), b = r.int(1, a * n - 1);
        return { q: `$${v}=${n}$ のとき，$${a}${v}-${b}=${a}\\times\\ana-${b}=\\ana$`, a: seq(n, a * n - b),
          e: `【考え方】${say(v, n)}かけ算を先に計算する。\n$${a}${v}-${b}=${a}\\times ${n}-${b}=${a * n}-${b}=${a * n - b}$`, sp: 2, pts: 2 }; };
      const p1 = () => { const v = r.pick(LET), a = r.int(2, 6), b = r.int(1, 9), n = r.int(2, 7);
        return { q: `$${v}=${n}$ のとき，$${a}${v}+${b}$ の値を求めなさい。`, a: `$${a * n + b}$`,
          e: `【考え方】${say(v, n)}\n$${a}${v}+${b}=${a}\\times ${n}+${b}=${a * n}+${b}=${a * n + b}$`, sp: 6, pts: 2 }; };
      const p2 = () => { const v = r.pick(LET), a = r.int(2, 6), n = r.int(3, 8), b = r.int(1, a * n - 1);
        return { q: `$${v}=${n}$ のとき，$${a}${v}-${b}$ の値を求めなさい。`, a: `$${a * n - b}$`,
          e: `【考え方】${say(v, n)}\n$${a}${v}-${b}=${a}\\times ${n}-${b}=${a * n}-${b}=${a * n - b}$`, sp: 6, pts: 2 }; };
      const p3 = () => { const v = r.pick(LET), a = r.int(2, 4), n = r.int(2, 4), b = r.int(a * n + 1, a * n + 9);
        return { q: `$${v}=${n}$ のとき，$${b}-${a}${v}$ の値を求めなさい。`, a: `$${b - a * n}$`,
          e: `【考え方】${say(v, n)}かけ算を先に計算する。\n$${b}-${a}${v}=${b}-${a}\\times ${n}=${b}-${a * n}=${b - a * n}$`, sp: 6, pts: 2 }; };
      const p4 = () => { const v = r.pick(LET), a = r.int(2, 5), n = -r.int(1, 5), b = r.int(1, 9);
        return { q: `$${v}=${n}$ のとき，$${a}${v}+${b}$ の値を求めなさい。`, a: `$${a * n + b}$`,
          e: `【考え方】${say(v, n)}負の数を代入するときは，かっこをつける。\n$${a}${v}+${b}=${a}\\times ${par(n)}+${b}=${a * n}+${b}=${a * n + b}$`, sp: 6, pts: 2 }; };
      return {
        instr: head('式の値を求めましょう。', '式の値は，文字に数を代入して（おきかえて）計算する。', '$x=3$ のとき，$2x+1=2\\times 3+1=6+1=7$'),
        grid: 2, items: [f1(), f2(), p1(), p2(), p3(), p4()],
      };
    } });

  /* ---- ステップ：同じ文字の項をまとめる ---- */
  T({ id: 'kiso1_moji_like', unit: U, sub: SUB, level: 1, kind: 'block', name: '同じ文字の項をまとめる（同類項）', kw: KW + '同類項 項 係数 まとめる 加法 減法',
    gen(r) {
      const f1 = () => { const v = r.pick(LET), a = r.int(2, 8), b = r.int(2, 8);
        return { q: `$${a}${v}+${b}${v}=(${a}+\\ana)${v}=\\ana ${v}$`, a: seq(b, a + b),
          e: `【考え方】文字の部分が同じ項は，係数をたして 1 つにまとめる。\n$${a}${v}+${b}${v}=(${a}+${b})${v}=${a + b}${v}$`, sp: 2, pts: 2 }; };
      const f2 = () => { const v = r.pick(LET), b = r.int(2, 6), a = b + r.int(2, 6);
        return { q: `$${a}${v}-${b}${v}=(${a}-\\ana)${v}=\\ana ${v}$`, a: seq(b, a - b),
          e: `【考え方】文字の部分が同じ項は，係数をひいて 1 つにまとめる。\n$${a}${v}-${b}${v}=(${a}-${b})${v}=${a - b}${v}$`, sp: 2, pts: 2 }; };
      const p1 = () => { const v = r.pick(LET), a = r.int(2, 9), b = r.int(2, 9);
        return { q: `$${a}${v}+${b}${v}$`, a: `$${a + b}${v}$`, e: `【考え方】文字の部分が同じだから，係数をたす。\n$${a}${v}+${b}${v}=(${a}+${b})${v}=${a + b}${v}$`, sp: 6, pts: 2 }; };
      const p2 = () => { const v = r.pick(LET), b = r.int(2, 7), a = b + r.int(2, 6);
        return { q: `$${a}${v}-${b}${v}$`, a: `$${a - b}${v}$`, e: `【考え方】文字の部分が同じだから，係数をひく。\n$${a}${v}-${b}${v}=(${a}-${b})${v}=${a - b}${v}$`, sp: 6, pts: 2 }; };
      const p3 = () => { const v = r.pick(LET), c = r.int(2, 5), a = r.int(2, 6), b = r.int(c - a + 2 > 2 ? c - a + 2 : 2, 8);
        const s = a + b - c;
        return { q: `$${a}${v}+${b}${v}-${c}${v}$`, a: `$${s}${v}$`, e: `【考え方】文字の部分が同じだから，係数だけを左から順に計算する。\n$${a}${v}+${b}${v}-${c}${v}=(${a}+${b}-${c})${v}=${s}${v}$`, sp: 6, pts: 2 }; };
      const p4 = () => { const v = r.pick(LET), a = r.int(2, 7), c = r.int(2, 7), b = r.int(1, 8);
        const [d] = tryUntil(() => [r.nz(-8, 8)], (z) => b + z[0] !== 0 && z[0] !== 0);
        const k = b + d;
        return { q: `$${a}${v}+${b}${term(c, v)}${term(d, '')}$`, a: `$${lin(a + c, k, v)}$`,
          e: `【考え方】文字の項どうし，数の項どうしを，それぞれまとめる。\n$${v}$ の項：$${a}+${c}=${a + c}$ より $${a + c}${v}$\n数の項：$${b}${d < 0 ? `+(${d})` : `+${d}`}=${k}$\nよって $${lin(a + c, k, v)}$`, sp: 8, pts: 2 }; };
      /* p4 の式は「ax + b + cx + d」の順に並べる */
      const p4b = () => { const v = r.pick(LET), a = r.int(2, 7), c = r.int(2, 7), b = r.int(1, 8);
        const d = tryUntil(() => r.nz(-8, 8), (z) => b + z !== 0);
        const k = b + d;
        return { q: `$${a}${v}${term(b, '', false)}${term(c, v)}${term(d, '')}$`, a: `$${lin(a + c, k, v)}$`,
          e: `【考え方】文字の項どうし，数の項どうしを，それぞれまとめる。\n$${v}$ の項：$${a}+${c}=${a + c}$ より $${a + c}${v}$\n数の項：$${b}${d < 0 ? `+(${d})` : `+${d}`}=${k}$\nよって $${lin(a + c, k, v)}$`, sp: 8, pts: 2 }; };
      void p4;
      return {
        instr: head('同じ文字の項をまとめて，式を簡単にしましょう。', '文字の部分が同じ項は，係数どうしをたしたりひいたりして，1 つの項にまとめる。', '$3x+5x=(3+5)x=8x$　　$7x-2x=(7-2)x=5x$'),
        grid: 2, items: [f1(), f2(), p1(), p2(), p3(), p4b()],
      };
    } });

  /* ---- ステップ：かっこをはずす（加法・減法） ---- */
  const parenStep = (id, name, minusMode) => T({ id, unit: U, sub: SUB, level: 1, kind: 'block', name, kw: KW + 'かっこ 加法 減法 一次式',
    gen(r) {
      const v = 'x';
      const kPlus = '＋( ) のかっこは，そのままはずす。';
      const kMinus = '−( ) のかっこは，中の項の符号をすべて変えてはずす。';
      const plusLine = (a1, b1, a2, b2) => `$(${lin(a1, b1, v)})+(${lin(a2, b2, v)})=${lin(a1, b1, v)}${term(a2, v)}${term(b2, '')}$`;
      const minusLine = (a1, b1, a2, b2) => `$(${lin(a1, b1, v)})-(${lin(a2, b2, v)})=${lin(a1, b1, v)}${term(-a2, v)}${term(-b2, '')}$`;
      const fin = (a, b) => `$${a < 0 ? '' : ''}x$ の項：計算して $${term(a, v, true)}$，数の項：$${b}$`;
      void fin;
      const collect = (a1, b1, a2, b2, minus) => {
        const A = minus ? a1 - a2 : a1 + a2, B = minus ? b1 - b2 : b1 + b2;
        const aStr = minus ? `${a1}-${a2}` : `${a1}+${a2}`;
        const bStr = minus ? (b2 < 0 ? `${b1}-(${b2})` : `${b1}-${b2}`) : (b2 < 0 ? `${b1}+(${b2})` : `${b1}+${b2}`);
        return `$x$ の項：$${aStr}=${A}$，数の項：$${bStr}=${B}$\nよって $${lin(A, B, v)}$`;
      };
      /* 答えの x の係数 ≥ 1，数の項 ≠ 0 になる組 */
      const mkP = (negConst) => tryUntil(() => [r.int(2, 6), negConst ? r.nz(-7, 7) : r.int(1, 8), r.int(2, 6), negConst ? r.nz(-7, 7) : r.int(1, 8)],
        ([a1, b1, a2, b2]) => b1 + b2 !== 0 && (!negConst || b1 < 0 || b2 < 0));
      const mkM = (negConst) => tryUntil(() => [r.int(3, 9), negConst ? r.nz(-7, 7) : r.int(2, 9), r.int(2, 6), negConst ? r.nz(-7, 7) : r.int(1, 8)],
        ([a1, b1, a2, b2]) => a1 - a2 >= 2 && b1 - b2 !== 0 && (negConst ? b1 < 0 || b2 < 0 : b1 > b2));
      const fP = () => { const [a1, b1, a2, b2] = mkP(false);
        return { q: `$(${lin(a1, b1, v)})+(${lin(a2, b2, v)})=${lin(a1, b1, v)}+${a2 === 1 ? '' : a2}${v}+\\ana=\\anaw$`, a: seq(b2, lin(a1 + a2, b1 + b2, v)),
          e: `【考え方】${kPlus}はずしたあと，$x$ の項どうし，数の項どうしをまとめる。\n${plusLine(a1, b1, a2, b2)}\n${collect(a1, b1, a2, b2, false)}`, sp: 2, pts: 2 }; };
      const fM = () => { const [a1, b1, a2, b2] = mkM(false);
        return { q: `$(${lin(a1, b1, v)})-(${lin(a2, b2, v)})=${lin(a1, b1, v)}-${a2}${v}-\\ana=\\anaw$`, a: seq(b2, lin(a1 - a2, b1 - b2, v)),
          e: `【考え方】${kMinus}はずしたあと，$x$ の項どうし，数の項どうしをまとめる。\n${minusLine(a1, b1, a2, b2)}\n${collect(a1, b1, a2, b2, true)}`, sp: 2, pts: 2 }; };
      const pP = (negConst) => () => { const [a1, b1, a2, b2] = mkP(negConst);
        return { q: `$(${lin(a1, b1, v)})+(${lin(a2, b2, v)})$`, a: `$${lin(a1 + a2, b1 + b2, v)}$`,
          e: `【考え方】${kPlus}\n${plusLine(a1, b1, a2, b2)}\n${collect(a1, b1, a2, b2, false)}`, sp: 8, pts: 2 }; };
      const pM = (negConst) => () => { const [a1, b1, a2, b2] = mkM(negConst);
        return { q: `$(${lin(a1, b1, v)})-(${lin(a2, b2, v)})$`, a: `$${lin(a1 - a2, b1 - b2, v)}$`,
          e: `【考え方】${kMinus}\n${minusLine(a1, b1, a2, b2)}\n${collect(a1, b1, a2, b2, true)}`, sp: 8, pts: 2 }; };
      return minusMode ? {
        instr: head('−( ) のかっこをはずして，式を簡単にしましょう。', '−( ) は，かっこの中の項の符号をすべて変えてはずす。', '$(5x+3)-(2x+1)=5x+3-2x-1=3x+2$'),
        grid: 2, items: [fM(), fM(), pM(false)(), pM(false)(), pM(true)(), pM(true)()],
      } : {
        instr: head('＋( ) のかっこをはずして，式を簡単にしましょう。', '＋( ) は，そのままかっこをはずす。はずしたら，同じ文字の項，数の項をそれぞれまとめる。', '$(3x+2)+(x+4)=3x+2+x+4=4x+6$'),
        grid: 2, items: [fP(), fP(), pP(false)(), pP(false)(), pP(true)(), pP(true)()],
      };
    } });
  parenStep('kiso1_moji_paren_p', 'かっこをはずす（＋( ) のとき）', false);
  parenStep('kiso1_moji_paren_m', 'かっこをはずす（−( ) のとき）', true);

  /* ---- ステップ：数 × 式 ---- */
  T({ id: 'kiso1_moji_nummul', unit: U, sub: SUB, level: 1, kind: 'block', name: '数 × 式（かっこの外の数をかける）', kw: KW + '分配法則 かっこ 一次式 乗法',
    gen(r) {
      const v = 'x';
      const say = 'かっこの外の数を，かっこの中のすべての項にかける。';
      const mk = (minus) => { const n = r.int(2, 6), a = r.int(1, 5), b = r.int(2, 8); return [n, a, b, minus]; };
      const inner = (a, b, minus) => `${a === 1 ? '' : a}${v}${minus ? '-' : '+'}${b}`;
      const mid = (n, a, b, minus) => `${n}\\times ${a === 1 ? '' : a}${v}${minus ? '-' : '+'}${n}\\times ${b}`;
      const res = (n, a, b, minus) => `${n * a === 1 ? '' : n * a}${v}${minus ? '-' : '+'}${n * b}`;
      const fill = (n, a, b, minus) => ({ q: `$${n}(${inner(a, b, minus)})=${mid(n, a, b, minus)}=\\ana ${v}${minus ? '-' : '+'}\\ana$`, a: seq(n * a, n * b),
        e: `【考え方】${say}\n$${n}(${inner(a, b, minus)})=${mid(n, a, b, minus)}=${res(n, a, b, minus)}$`, sp: 2, pts: 2 });
      const prac = (n, a, b, minus) => ({ q: `$${n}(${inner(a, b, minus)})$`, a: `$${res(n, a, b, minus)}$`,
        e: `【考え方】${say}\n$${n}(${inner(a, b, minus)})=${mid(n, a, b, minus)}=${res(n, a, b, minus)}$`, sp: 6, pts: 2 });
      const f1 = mk(false), f2 = mk(true);
      return {
        instr: head('かっこをはずして，式を簡単にしましょう。', 'かっこの外の数を，かっこの中のすべての項にかける。', '$2(3x+4)=2\\times 3x+2\\times 4=6x+8$'),
        grid: 2, items: [fill(...f1), fill(...f2), prac(...mk(false)), prac(...mk(false)), prac(...mk(true)), prac(...mk(true))],
      };
    } });

  /* ---- ステップ：式 ÷ 数 ---- */
  T({ id: 'kiso1_moji_numdiv', unit: U, sub: SUB, level: 1, kind: 'block', name: '式 ÷ 数（かっこの中の項をわる）', kw: KW + 'わり算 かっこ 一次式 除法',
    gen(r) {
      const v = 'x';
      const say = 'かっこの中のすべての項を，その数でわる。';
      const mk = (minus) => { const d = r.int(2, 6), a = r.int(2, 6), b = r.int(1, 6); return [d, a, b, minus]; };
      const sg = (m) => (m ? '-' : '+');
      const q0 = (d, a, b, m) => `(${a * d}${v}${sg(m)}${b * d})\\div ${d}`;
      const mid = (d, a, b, m) => `${a * d}${v}\\div ${d}${sg(m)}${b * d}\\div ${d}`;
      const res = (d, a, b, m) => `${a}${v}${sg(m)}${b}`;
      const fill = (d, a, b, m) => ({ q: `$${q0(d, a, b, m)}=${mid(d, a, b, m)}=\\ana ${v}${sg(m)}\\ana$`, a: seq(a, b),
        e: `【考え方】${say}\n$${q0(d, a, b, m)}=${mid(d, a, b, m)}=${res(d, a, b, m)}$`, sp: 2, pts: 2 });
      const prac = (d, a, b, m) => ({ q: `$${q0(d, a, b, m)}$`, a: `$${res(d, a, b, m)}$`,
        e: `【考え方】${say}\n$${q0(d, a, b, m)}=${mid(d, a, b, m)}=${res(d, a, b, m)}$`, sp: 6, pts: 2 });
      return {
        instr: head('かっこの中の式を数でわって，簡単にしましょう。', 'かっこの中のすべての項を，その数でわる。', '$(6x+9)\\div 3=6x\\div 3+9\\div 3=2x+3$'),
        grid: 2, items: [fill(...mk(false)), fill(...mk(true)), prac(...mk(false)), prac(...mk(false)), prac(...mk(true)), prac(...mk(true))],
      };
    } });

  /* ---- ステップ：数量を文字式で表す ---- */
  T({ id: 'kiso1_moji_express', unit: U, sub: SUB, level: 1, kind: 'block', name: '数量を文字を使った式で表す', kw: KW + '数量 代金 速さ 割合 文章',
    gen(r) {
      const f1 = () => { const p = r.pick([80, 90, 120, 150, 200]), it = r.pick(['パン', 'りんご', 'みかん', 'ノート']);
        return { q: `1 個 ${p} 円の${it === 'ノート' ? '' : ''}${it}を $x$ 個買ったときの代金\n式：$${p}\\times\\ana=\\anaw$（円）`, a: seq('x', `${p}x`),
          e: `【考え方】代金 ＝ 1 個の値段 × 個数 で求める。個数は $x$ 個。\n$${p}\\times x=${p}x$（円）`, sp: 10, pts: 2 }; };
      const f2 = () => { const n = r.int(2, 6);
        return { q: `時速 $x$ km で ${n} 時間歩いたときの道のり\n式：$x\\times\\ana=\\anaw$（km）`, a: seq(n, `${n}x`),
          e: `【考え方】道のり ＝ 速さ × 時間 で求める。時間は ${n} 時間。\n$x\\times ${n}=${n}x$（km）`, sp: 10, pts: 2 }; };
      const p1 = () => { const k = r.int(2, 6), m = r.pick([50, 80, 90, 100, 120]);
        return { q: `1 冊 $x$ 円のノートを ${k} 冊と，${m} 円のペンを 1 本買ったときの代金の合計`, a: `$${k}x+${m}$（円）`,
          e: `【考え方】代金の合計 ＝ ノートの代金 ＋ ペンの代金。\nノートの代金は $x\\times ${k}=${k}x$（円）\n合計は $${k}x+${m}$（円）`, sp: 10, pts: 2 }; };
      const p2 = () => { const n = r.int(2, 8);
        return r.chance(0.5)
          ? { q: `長さ $x$ m のひもを ${n} 等分したときの，1 本分の長さ`, a: `$\\frac{x}{${n}}$（m）`,
              e: `【考え方】1 本分 ＝ 全体の長さ ÷ 等分する数 で求める。\n$x\\div ${n}=\\frac{x}{${n}}$（m）`, sp: 10, pts: 2 }
          : { q: `$x$ km の道のりを ${n} 時間で歩いたときの，時速`, a: `$\\frac{x}{${n}}$（km）`,
              e: `【考え方】速さ ＝ 道のり ÷ 時間 で求める。\n$x\\div ${n}=\\frac{x}{${n}}$（km）`, sp: 10, pts: 2 }; };
      const p3 = () => {
        if (r.chance(0.5)) { const p = r.pick([10, 20, 25, 30, 40, 50]), d = p / 100;
          return { q: `$x$ 円の ${p} ％にあたる金額`, a: `$${d}x$（円）`,
            e: `【考え方】${p} ％ ＝ $\\frac{${p}}{100}$ ＝ $${d}$ だから，$x$ に $${d}$ をかける。\n$x\\times ${d}=${d}x$（円）`, sp: 10, pts: 2 }; }
        const w = r.int(1, 4), d = (10 - w) / 10;
        return { q: `定価 $x$ 円の品物を ${w} 割引きで買ったときの代金`, a: `$${d}x$（円）`,
          e: `【考え方】${w} 割引き ＝ 定価の $\\frac{${w}}{10}=${w / 10}$ をひく。代金は定価の $(1-${w / 10})$ 倍。\n$x\\times ${d}=${d}x$（円）`, sp: 10, pts: 2 }; };
      return {
        instr: head('次の数量を，文字 $x$ を使った式で表しましょう。', 'ことばの式（代金 ＝ 1 個の値段 × 個数 など）を考えて，わからない数を文字におきかえる。', '1 個 80 円のみかんを $x$ 個買ったときの代金は，$80\\times x=80x$（円）'),
        grid: 1, items: [f1(), f2(), p1(), p2(), p3()],
      };
    } });

  /* ---- ステップ：数量の関係を等式・不等式で表す ---- */
  T({ id: 'kiso1_moji_ineq', unit: U, sub: SUB, level: 1, kind: 'block', name: '数量の関係を等式・不等式で表す', kw: KW + '等式 不等式 以上 以下 未満',
    gen(r) {
      const REL = [
        { s: '以下である', t: '\\leqq' }, { s: '以上である', t: '\\geqq' }, { s: 'より小さい', t: '<' }, { s: 'より大きい', t: '>' },
      ];
      const relWord = { '\\leqq': '以下', '\\geqq': '以上', '<': 'より小さい', '>': 'より大きい' };
      const f1 = () => { const p = r.pick([90, 120, 150, 200]), n = r.pick([700, 800, 1000, 1500]), R = r.pick(REL.slice(0, 2));
        return { q: `1 個 ${p} 円のりんごを $x$ 個買ったときの代金が，${n} 円${R.s}。\n代金は $\\anaw$ 円だから，$\\anaw$`, a: seq(`${p}x`, `${p}x${R.t}${n}`),
          e: `【考え方】まず代金を式にする。代金 ＝ 1 個の値段 × 個数。\n$${p}\\times x=${p}x$（円）\n「${n} 円${relWord[R.t]}」は $${R.t}$ を使って，$${p}x${R.t}${n}$`, sp: 12, pts: 2 }; };
      const f2 = () => { const p = r.pick([60, 80, 90, 110]), n = r.pick([500, 600, 900]), R = r.pick(REL.slice(2));
        return { q: `1 本 ${p} 円のえんぴつを $x$ 本買ったときの代金が，${n} 円${R.s}。\n代金は $\\anaw$ 円だから，$\\anaw$`, a: seq(`${p}x`, `${p}x${R.t}${n}`),
          e: `【考え方】まず代金を式にする。代金 ＝ 1 本の値段 × 本数。\n$${p}\\times x=${p}x$（円）\n「${n} 円${relWord[R.t]}」は $${R.t}$ を使って，$${p}x${R.t}${n}$`, sp: 12, pts: 2 }; };
      const p1 = () => { const R = r.pick(REL), k = r.int(2, 9), n = r.int(3, 9) * 10;
        return { q: `1 辺が $x$ cm の正方形のまわりの長さが，${n} cm ${R.s}。`, a: `$4x${R.t}${n}$`,
          e: `【考え方】正方形のまわりの長さ ＝ 1 辺 × 4。\n$x\\times 4=4x$（cm）\n「${n} cm ${relWord[R.t]}」は $${R.t}$ を使って，$4x${R.t}${n}$`, sp: 12, pts: 2 }; };
      const p2 = () => { const pay = r.pick([500, 1000]), c = pay === 500 ? r.pick([50, 120, 150]) : r.pick([120, 150, 250, 300]);
        return { q: `${pay} 円を出して，$x$ 円の品物を買ったら，おつりが ${c} 円だった。`, a: `$${pay}-x=${c}$（$x+${c}=${pay}$ でもよい）`,
          e: `【考え方】おつり ＝ 出したお金 − 品物の値段。\nおつりは $${pay}-x$（円）で，これが ${c} 円に等しいから $${pay}-x=${c}$\n（品物の値段とおつりをたすと ${pay} 円になるので $x+${c}=${pay}$ でもよい）`, sp: 12, pts: 2 }; };
      const p3 = () => { const R = r.pick(REL), k = r.int(2, 9), n = r.int(3, 9) * 10;
        return { q: `$x$ 人の生徒に，1 人 ${k} 枚ずつカードを配るのに必要なカードの枚数が，${n} 枚${R.s}。`, a: `$${k}x${R.t}${n}$`,
          e: `【考え方】必要な枚数 ＝ 1 人ぶんの枚数 × 人数。\n$${k}\\times x=${k}x$（枚）\n「${n} 枚${relWord[R.t]}」は $${R.t}$ を使って，$${k}x${R.t}${n}$`, sp: 12, pts: 2 }; };
      return {
        instr: head('次の数量の関係を，等式や不等式で表しましょう。', '「以下」は $\\leqq$，「以上」は $\\geqq$，「より小さい」は $<$，「より大きい」は $>$，「等しい」は $=$ で表す。', '1 個 80 円のみかんを $x$ 個買って，代金が 500 円以下 → $80x\\leqq 500$'),
        grid: 1, items: [f1(), f2(), p1(), p2(), p3()],
      };
    } });
})();
