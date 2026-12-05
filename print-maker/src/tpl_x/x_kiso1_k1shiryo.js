/* ================================================================
   x_kiso1_k1shiryo.js — 基礎がため 中1：データの活用（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso1', SUB = 'shiryo';
  const KW = '基礎 補習 苦手 ステップ 穴うめ データの活用 ';
  const M = (s) => `$${s}$`;
  const lst = (a) => a.join(',\\ ');
  /* 同じ問題が 1 つの大問に 2 回出ないように，作り直す */
  const T2 = (o) => {
    const g = o.gen;
    o.gen = (r) => tryUntil(() => g(r), (res) => new Set(res.items.map((i) => i.q)).size === res.items.length, 60);
    T(o);
  };

  /* ---- 度数分布表の場面 ---- */
  const CTX = [
    { n: '身長', unit: 'cm', start: 130, ws: [5, 10] },
    { n: '体重', unit: 'kg', start: 30, ws: [5, 10] },
    { n: '数学のテストの得点', unit: '点', start: 40, ws: [10] },
    { n: '通学にかかる時間', unit: '分', start: 0, ws: [5, 10] },
    { n: '読書時間', unit: '分', start: 0, ws: [10] },
  ];
  /* 合計 N を nc 個の階級に分ける（中央がふくらんだ分布。度数はどれも 2 以上。いちばん多い階級は 1 つ） */
  const makeF = (r, N, nc) => tryUntil(() => {
    const mid = (nc - 1) / 2, base = [];
    for (let i = 0; i < nc; i++) base.push(Math.max(0.6, 3 - Math.abs(i - mid) * 1.1 + r() * 1.6));
    const sum = base.reduce((a, b) => a + b, 0);
    const f = base.map((v) => Math.max(2, Math.round((N * v) / sum)));
    let d = N - f.reduce((a, b) => a + b, 0), guard = 0;
    while (d !== 0 && guard++ < 80) { const i = r.int(0, nc - 1); if (d > 0) { f[i]++; d--; } else if (f[i] > 2) { f[i]--; d++; } }
    return f;
  }, (f) => {
    const mx = Math.max.apply(null, f), mn = Math.min.apply(null, f);
    return f.reduce((a, b) => a + b, 0) === N && f.filter((v) => v === mx).length === 1 && f.filter((v) => v === mn).length === 1 && mx <= N * 0.4;
  });
  const setup = (r, o) => {
    const cx = r.pick(CTX), w = o.w ? o.w : r.pick(cx.ws), N = o.N, nc = o.nc || 6;
    const f = o.f ? o.f(r, N, nc) : makeF(r, N, nc);
    const lo = (i) => cx.start + i * w;
    return { cx, w, N, nc, f, lo, hi: (i) => lo(i) + w,
      cl: (i) => `${lo(i)} ${cx.unit}以上 ${lo(i) + w} ${cx.unit}未満`,
      range: (i) => `${lo(i)} ${cx.unit}以上 ${lo(i) + w} ${cx.unit}未満`,
      head: `${cx.n}（${cx.unit}）` };
  };
  const tb = (S, name, vals, tot) => [[S.head].concat(S.f.map((_, i) => classCell(S, i)), tot ? ['合計'] : []), [name].concat(vals, tot ? [tot] : [])];
  const classCell = (S, i) => `${S.lo(i)}以上\n${S.hi(i)}未満`;
  /* 階級の順番をシャッフルし，度数のちがう階級が先頭に来るようにする（答えがかさならないように） */
  const distinctOrd = (r, f) => {
    const sh = r.shuffle ? r.shuffle(f.map((_, i) => i)) : f.map((_, i) => i);
    const seen = new Set(), first = [], rest = [];
    sh.forEach((i) => { if (!seen.has(f[i])) { seen.add(f[i]); first.push(i); } else rest.push(i); });
    return first.concat(rest);
  };

  /* ---- ステップ：階級・度数・階級の幅を読む ---- */
  T2({ id: 'kiso1_shiryo_read', unit: U, sub: SUB, level: 1, kind: 'block', name: '度数分布表を読む（階級・度数・階級の幅）', kw: KW + '度数分布表 階級 度数 階級の幅',
    gen(r) {
      const S = setup(r, { N: r.pick([20, 24, 25, 30, 36, 40]) });
      const { f, cl } = S;
      const rows = tb(S, '度数（人）', f.map(String));
      const mxI = f.indexOf(Math.max.apply(null, f)), mnI = f.indexOf(Math.min.apply(null, f));
      /* (2) は「度数がいちばん多い階級」を聞く問いの答えを先に言ってしまわないよう，その階級をさける */
      const ord = (r.shuffle ? r.shuffle([0, 1, 2, 3, 4, 5]) : [3, 1, 4, 0, 5, 2]).filter((i) => i !== mxI);
      const [i1, i2, i3] = ord;
      const total = f.reduce((a, b) => a + b, 0);
      chkEq(total, S.N, '度数の合計');
      const items = [
        { q: `階級の幅は $${S.hi(i1)}-${S.lo(i1)}=\\ana$ ${S.cx.unit}`, a: M(S.w),
          e: `【考え方】階級の幅は，階級の両はしの数の差（大きいほう − 小さいほう）。\n${cl(i1)}の階級だと $${S.hi(i1)}-${S.lo(i1)}=${S.w}$（${S.cx.unit}）`, sp: 2, pts: 2 },
        { q: `${cl(i2)}の階級の度数は $\\ana$ 人`, a: M(f[i2]),
          e: `【考え方】度数は，その階級に入っている人数。表の ${cl(i2)} の列を下に見る。\n度数は $${f[i2]}$ 人`, sp: 2, pts: 2 },
        { q: `${cl(i3)}の階級の度数を答えなさい。`, a: `$${f[i3]}$ 人`,
          e: `【考え方】表の ${cl(i3)} の列を下に見る。\n度数は $${f[i3]}$ 人`, sp: 6, pts: 2 },
        { q: '度数がいちばん多い階級はどれですか。', a: cl(mxI),
          e: `【考え方】度数の列でいちばん大きい数をさがす。\nいちばん大きい度数は $${f[mxI]}$ 人。その階級は ${cl(mxI)}`, sp: 6, pts: 2 },
        { q: '度数がいちばん少ない階級はどれですか。', a: cl(mnI),
          e: `【考え方】度数の列でいちばん小さい数をさがす。\nいちばん小さい度数は $${f[mnI]}$ 人。その階級は ${cl(mnI)}`, sp: 6, pts: 2 },
        { q: '度数の合計（調べた人数の全部）は何人ですか。', a: `$${total}$ 人`,
          e: `【考え方】すべての階級の度数をたす。\n$${f.join('+')}=${total}$（人）`, sp: 6, pts: 2 },
      ];
      return {
        instr: head('表を見て，答えましょう。', '「階級」はデータをくぎった区間，「度数」はその階級のデータの数。', '$150$ 以上 $160$ 未満 → 階級の幅は $160-150=10$'),
        grid: 2, fig: { t: 'table', p: { rows } }, items: [items[0], items[1], items[3], items[5]],
      };
    } });

  /* ---- ステップ：階級値 ---- */
  T2({ id: 'kiso1_shiryo_mid', unit: U, sub: SUB, level: 1, kind: 'block', name: '階級値（階級のまん中の値）', kw: KW + '階級値 度数分布表',
    gen(r) {
      const S = setup(r, { N: r.pick([20, 24, 25, 30, 36, 40]), w: 10 });
      const { f, cl } = S;
      const rows = tb(S, '度数（人）', f.map(String));
      const mid = (i) => (S.lo(i) + S.hi(i)) / 2;
      const mxI = f.indexOf(Math.max.apply(null, f));
      /* 「度数がいちばん多い階級」の問いと同じ階級を，ほかの問いで聞かない */
      const [i1, i2, i3] = (r.shuffle ? r.shuffle([0, 1, 2, 3, 4, 5]) : [2, 4, 0, 5, 1]).filter((i) => i !== mxI);
      const fill = (i) => ({ q: `${cl(i)}の階級値は $(${S.lo(i)}+${S.hi(i)})\\div 2=\\ana\\div 2=\\ana$`, a: seq(S.lo(i) + S.hi(i), mid(i)),
        e: `【考え方】階級値は，階級の両はしの数の平均（まん中の値）。\n$(${S.lo(i)}+${S.hi(i)})\\div 2=${S.lo(i) + S.hi(i)}\\div 2=${mid(i)}$`, sp: 2, pts: 2 });
      const prac = (i) => ({ q: `${cl(i)}の階級の階級値を答えなさい。`, a: `$${mid(i)}$ ${S.cx.unit}`,
        e: `【考え方】階級の両はしの数の平均を求める。\n$(${S.lo(i)}+${S.hi(i)})\\div 2=${S.lo(i) + S.hi(i)}\\div 2=${mid(i)}$（${S.cx.unit}）`, sp: 6, pts: 2 });
      return {
        instr: head('階級値を求めましょう。', '階級値は，階級のまん中の値。階級の両はしの数をたして $2$ でわる。', '$150$ 以上 $160$ 未満の階級値 → $(150+160)\\div 2=155$'),
        grid: 2, fig: { t: 'table', p: { rows } },
        items: [fill(i1), fill(i2), prac(i3),
          { q: '度数がいちばん多い階級の階級値を答えなさい。', a: `$${mid(mxI)}$ ${S.cx.unit}`,
            e: `【考え方】まず度数がいちばん多い階級をさがす。度数 $${f[mxI]}$ 人の ${cl(mxI)} の階級。\nその階級値は $(${S.lo(mxI)}+${S.hi(mxI)})\\div 2=${S.lo(mxI) + S.hi(mxI)}\\div 2=${mid(mxI)}$（${S.cx.unit}）`, sp: 6, pts: 2 }],
      };
    } });

  /* ---- ステップ：相対度数を求める ---- */
  T2({ id: 'kiso1_shiryo_rel', unit: U, sub: SUB, level: 1, kind: 'block', name: '相対度数を求める（度数÷度数の合計）', kw: KW + '相対度数 度数分布表',
    gen(r) {
      const N = r.pick([20, 25, 50]);
      const S = setup(r, { N });
      const { f, cl } = S;
      const rows = tb(S, '度数（人）', f.map(String), String(N));
      const ord = distinctOrd(r, f);
      const rel = (i) => decStr(F(f[i], N));
      const fill = (i) => ({ q: `${cl(i)}の階級の相対度数は $\\ana\\div ${N}=\\ana$`, a: seq(f[i], rel(i)),
        e: `【考え方】相対度数は（その階級の度数）÷（度数の合計）。度数の合計は $${N}$ 人。\n度数は $${f[i]}$ 人だから $${f[i]}\\div ${N}=${rel(i)}$`, sp: 2, pts: 2 });
      const prac = (i) => ({ q: `${cl(i)}の階級の相対度数を求めなさい。`, a: M(rel(i)),
        e: `【考え方】（度数）÷（度数の合計）。度数は $${f[i]}$ 人，度数の合計は $${N}$ 人。\n$${f[i]}\\div ${N}=${rel(i)}$`, sp: 6, pts: 2 });
      return {
        instr: head('相対度数を求めましょう。', '相対度数は，（度数）÷（度数の合計）で求める。', '度数 $6$，合計 $20$ → $6\\div 20=0.3$'),
        grid: 2, fig: { t: 'table', p: { rows } },
        items: [fill(ord[0]), fill(ord[1]), prac(ord[2]), prac(ord[3])],
      };
    } });

  /* ---- ステップ：相対度数から度数を求める ---- */
  T2({ id: 'kiso1_shiryo_rel_back', unit: U, sub: SUB, level: 1, kind: 'block', name: '相対度数から度数を求める（合計×相対度数）', kw: KW + '相対度数 度数 逆算',
    gen(r) {
      const N = r.pick([20, 25, 50]);
      const S = setup(r, { N });
      const { f, cl } = S;
      const rel = (i) => decStr(F(f[i], N));
      const rows = tb(S, '相対度数', f.map((v, i) => rel(i)), '1');
      const ord = distinctOrd(r, f);
      const fill = (i) => ({ q: `${cl(i)}の階級の度数は $\\ana\\times ${rel(i)}=\\ana$ 人`, a: seq(N, f[i]),
        e: `【考え方】（度数）＝（度数の合計）×（相対度数）。度数の合計は $${N}$ 人。\n$${N}\\times ${rel(i)}=${f[i]}$（人）`, sp: 2, pts: 2 });
      const prac = (i) => ({ q: `${cl(i)}の階級の度数は何人ですか。`, a: `$${f[i]}$ 人`,
        e: `【考え方】（度数の合計）×（相対度数）。度数の合計は $${N}$ 人。\n$${N}\\times ${rel(i)}=${f[i]}$（人）`, sp: 6, pts: 2 });
      return {
        instr: head(`度数の合計が $${N}$ 人の度数分布表があります。相対度数から度数を求めましょう。`, '（度数）＝（度数の合計）×（相対度数）で求める。', '合計 $20$，相対度数 $0.3$ → $20\\times 0.3=6$（人）'),
        grid: 2, fig: { t: 'table', p: { rows } },
        items: [fill(ord[0]), fill(ord[1]), prac(ord[2]), prac(ord[3])],
      };
    } });

  /* ---- ステップ：累積度数 ---- */
  T2({ id: 'kiso1_shiryo_cum', unit: U, sub: SUB, level: 1, kind: 'block', name: '累積度数（小さい階級からの度数の和）', kw: KW + '累積度数 度数分布表',
    gen(r) {
      const S = setup(r, { N: r.pick([20, 24, 25, 30, 36, 40]) });
      const { f, cl } = S;
      const rows = tb(S, '度数（人）', f.map(String));
      const cum = (k) => f.slice(0, k + 1).reduce((a, b) => a + b, 0);
      const parts = (k) => f.slice(0, k + 1).join('+');
      const fill = (k, hole) => ({ q: `${S.hi(k)} ${S.cx.unit}未満の人の数 ＝ 累積度数は $${f.slice(0, k + 1).map((v, j) => (j === hole ? '\\ana' : String(v))).join('+')}=\\ana$（人）`, a: seq(f[hole], cum(k)),
        e: `【考え方】累積度数は，いちばん小さい階級から，その階級までの度数をたした合計。\n${cl(k)}の階級までの累積度数は $${parts(k)}=${cum(k)}$（人）`, sp: 2, pts: 2 });
      const prac = (k) => ({ q: `${cl(k)}の階級の累積度数を求めなさい。`, a: `$${cum(k)}$ 人`,
        e: `【考え方】いちばん小さい階級から，この階級までの度数をたす。\n$${parts(k)}=${cum(k)}$（人）`, sp: 6, pts: 2 });
      return {
        instr: head('累積度数を求めましょう。', `累積度数は，いちばん小さい階級から，その階級までの度数をたした合計。${S.hi(2)} ${S.cx.unit}未満の人数 ＝ ${cl(2)}の階級までの累積度数。`, '度数が $3,\\ 5,\\ 8$ のとき → 累積度数は $3,\\ 3+5=8,\\ 3+5+8=16$'),
        grid: 2, fig: { t: 'table', p: { rows } },
        items: [fill(2, 1), fill(3, 2), prac(1), prac(5)],
      };
    } });

  /* ---- ステップ：累積相対度数 ---- */
  T2({ id: 'kiso1_shiryo_cumrel', unit: U, sub: SUB, level: 1, kind: 'block', name: '累積相対度数（相対度数の和）', kw: KW + '累積相対度数 相対度数',
    gen(r) {
      const N = r.pick([20, 25, 50]);
      const S = setup(r, { N });
      const { f, cl } = S;
      const rel = (i) => decStr(F(f[i], N));
      const rows = tb(S, '相対度数', f.map((v, i) => rel(i)));
      const cumf = (k) => f.slice(0, k + 1).reduce((a, b) => a + b, 0);
      const cum = (k) => decStr(F(cumf(k), N));
      const parts = (k) => f.slice(0, k + 1).map((v, i) => rel(i)).join('+');
      const fill = (k, hole) => ({ q: `${cl(k)}の階級の累積相対度数は $${f.slice(0, k + 1).map((v, j) => (j === hole ? '\\ana' : rel(j))).join('+')}=\\ana$`, a: seq(rel(hole), cum(k)),
        e: `【考え方】累積相対度数は，いちばん小さい階級から，その階級までの相対度数をたした合計。\n$${parts(k)}=${cum(k)}$`, sp: 2, pts: 2 });
      const prac = (k) => ({ q: `${cl(k)}の階級の累積相対度数を求めなさい。`, a: M(cum(k)),
        e: `【考え方】いちばん小さい階級から，この階級までの相対度数をたす。\n$${parts(k)}=${cum(k)}$` + (k === f.length - 2 ? '\n【注意】いちばん大きい階級まで全部たすと，累積相対度数は，いつも $1$ になる。' : ''), sp: 6, pts: 2 });
      return {
        instr: head('累積相対度数を求めましょう。', '累積相対度数は，いちばん小さい階級から，その階級までの相対度数をたした合計。いちばん大きい階級では $1$ になる。', '相対度数が $0.1,\\ 0.3,\\ 0.6$ のとき → 累積相対度数は $0.1,\\ 0.1+0.3=0.4,\\ 0.4+0.6=1$'),
        grid: 2, fig: { t: 'table', p: { rows } },
        items: [fill(2, 1), fill(3, 2), prac(1), prac(4)],
      };
    } });

  /* ---- ステップ：平均値 ---- */
  T2({ id: 'kiso1_shiryo_mean', unit: U, sub: SUB, level: 1, kind: 'block', name: '平均値（合計÷個数）', kw: KW + '平均値 平均 代表値',
    gen(r) {
      /* n 個のデータ（平均が整数。すべて同じ値ではない） */
      const mk = (n, lo, hi) => tryUntil(() => Array.from({ length: n }, () => r.int(lo, hi)),
        (d) => { const s = d.reduce((a, b) => a + b, 0); return s % n === 0 && s / n >= 3 && new Set(d).size > 1; });
      const sum = (d) => d.reduce((a, b) => a + b, 0);
      const fill = (d) => { const s = sum(d), n = d.length; chkEq(s / n * n, s, '平均値'); return { q: `$${lst(d)}$ の平均値は $(${d.join('+')})\\div ${n}=\\ana\\div ${n}=\\ana$`, a: seq(s, s / n),
        e: `【考え方】平均値は（データの合計）÷（データの個数）。個数は $${n}$ 個。\n合計は $${d.join('+')}=${s}$ だから $${s}\\div ${n}=${s / n}$`, sp: 2, pts: 2 }; };
      const prac = (d) => { const s = sum(d), n = d.length; return { q: `次のデータの平均値を求めなさい。\n$${lst(d)}$`, a: M(s / n),
        e: `【考え方】（データの合計）÷（データの個数）。個数は $${n}$ 個。\n合計は $${d.join('+')}=${s}$ だから $${s}\\div ${n}=${s / n}$`, sp: 6, pts: 2 }; };
      return {
        instr: head('平均値を求めましょう。', '平均値は，データの合計を，データの個数でわった値。', '$2,\\ 5,\\ 8$ の平均値 → $(2+5+8)\\div 3=15\\div 3=5$'),
        grid: 2,
        items: [fill(mk(4, 2, 9)), fill(mk(4, 2, 9)), prac(mk(5, 3, 12)), prac(mk(5, 4, 15)), prac(mk(6, 5, 20)), prac(mk(6, 10, 30))],
      };
    } });

  /* ---- ステップ：中央値 ---- */
  T2({ id: 'kiso1_shiryo_median', unit: U, sub: SUB, level: 1, kind: 'block', name: '中央値（小さい順に並べて真ん中）', kw: KW + '中央値 代表値 並べかえ',
    gen(r) {
      /* n 個の異なる値（偶数個のときは，真ん中の 2 つの和が偶数） */
      const mk = (n, lo, hi) => tryUntil(() => r.sample(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i), n),
        (d) => { const s = d.slice().sort((a, b) => a - b); return n % 2 === 1 || (s[n / 2 - 1] + s[n / 2]) % 2 === 0; });
      const srt = (d) => d.slice().sort((a, b) => a - b);
      const med = (d) => { const s = srt(d), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
      const how = (d) => { const s = srt(d), n = s.length;
        return n % 2 ? `個数は $${n}$ 個（奇数）だから，$${(n + 1) / 2}$ 番目の $${s[(n - 1) / 2]}$ が中央値。`
          : `個数は $${n}$ 個（偶数）だから，$${n / 2}$ 番目の $${s[n / 2 - 1]}$ と $${n / 2 + 1}$ 番目の $${s[n / 2]}$ の平均。\n$(${s[n / 2 - 1]}+${s[n / 2]})\\div 2=${med(d)}$`; };
      /* 小さい順に並べた数を書く欄：数 1 つにつき 1 つの小さい四角 */
      const bx = (n) => Array.from({ length: n }, () => '\\ana').join(',\\ ');
      const fillOdd = (d) => ({ q: `$${lst(d)}$ を小さい順に並べると\n$${bx(d.length)}$ だから，中央値は $\\ana$`, a: seq(lst(srt(d)), med(d)),
        e: `【考え方】小さい順に並べて，真ん中の値をさがす。\n小さい順に $${lst(srt(d))}$\n${how(d)}`, sp: 2, pts: 2 });
      /* 偶数個：「□ 番目と □ 番目の平均」で，真ん中の 2 つの場所を先に決める */
      const fillPos = (d) => { const s = srt(d), n = s.length; return { q: `次のデータの中央値を求めなさい。\n$${lst(d)}$\n個数は $${n}$ 個（偶数）だから，$\\ana$ 番目と $\\ana$ 番目の平均。中央値は $\\ana$`, a: seq(n / 2, n / 2 + 1, med(d)),
        e: `【考え方】偶数個なら，小さい順に並べて，真ん中の 2 つの値の平均を求める。\n小さい順に $${lst(s)}$\n${how(d)}`, sp: 6, pts: 2 }; };
      const fillEven = (d) => { const s = srt(d), n = s.length; return { q: `$${lst(d)}$ を小さい順に並べると\n$${bx(n)}$ だから，中央値は $(${s[n / 2 - 1]}+${s[n / 2]})\\div 2=\\ana$`, a: seq(lst(s), med(d)),
        e: `【考え方】小さい順に並べて，真ん中の 2 つの値の平均を求める。\n小さい順に $${lst(s)}$\n${how(d)}`, sp: 2, pts: 2 }; };
      const prac = (d) => ({ q: `次のデータの中央値を求めなさい。\n$${lst(d)}$`, a: M(med(d)),
        e: `【考え方】小さい順に並べて，真ん中の値をさがす。\n小さい順に $${lst(srt(d))}$\n${how(d)}`, sp: 6, pts: 2 });
      return {
        instr: head('中央値を求めましょう。', '小さい順に並べる。奇数個なら真ん中の値，偶数個なら真ん中の 2 つの平均。',
          '$3,\\ 9,\\ 5$ → $3,\\ 5,\\ 9$ だから $5$　　$2,\\ 8,\\ 4,\\ 6$ → $2,\\ 4,\\ 6,\\ 8$ だから $(4+6)\\div 2=5$'),
        grid: 2,
        items: [fillOdd(mk(5, 1, 15)), fillEven(mk(4, 1, 15)), fillPos(mk(6, 1, 20)), prac(mk(4, 2, 20)), prac(mk(5, 2, 20)), prac(mk(7, 1, 20))],
      };
    } });

  /* ---- ステップ：最頻値と範囲 ---- */
  T2({ id: 'kiso1_shiryo_mode_range', unit: U, sub: SUB, level: 1, kind: 'block', name: '最頻値と範囲', kw: KW + '最頻値 範囲 代表値 ちらばり',
    gen(r) {
      const cnt = (d) => { const c = {}; d.forEach((v) => { c[v] = (c[v] || 0) + 1; }); return c; };
      /* 最頻値がただ 1 つ（2 回以上）の n 個のデータ */
      const mkMode = (n, lo, hi) => tryUntil(() => Array.from({ length: n }, () => r.int(lo, hi)), (d) => {
        const c = cnt(d), mx = Math.max.apply(null, Object.values(c));
        return mx >= 2 && Object.keys(c).filter((k) => c[k] === mx).length === 1;
      });
      const mkRange = (n, lo, hi) => tryUntil(() => Array.from({ length: n }, () => r.int(lo, hi)), (d) => Math.max.apply(null, d) - Math.min.apply(null, d) >= 5 && new Set(d).size === n);
      const modeOf = (d) => { const c = cnt(d), mx = Math.max.apply(null, Object.values(c)); return [Object.keys(c).find((k) => c[k] === mx), mx]; };
      const fillMode = (d) => { const [m, k] = modeOf(d); return { q: `$${lst(d)}$ の最頻値は，$\\ana$ が $\\ana$ 回出てくるから $\\ana$`, a: seq(m, k, m),
        e: `【考え方】最頻値は，いちばん多く出てくる値。同じ数を数える。\n$${m}$ が $${k}$ 回で，いちばん多い。最頻値は $${m}$`, sp: 2, pts: 2 }; };
      const fillRange = (d) => { const mx = Math.max.apply(null, d), mn = Math.min.apply(null, d); return { q: `$${lst(d)}$ の範囲は $\\ana-\\ana=\\ana$`, a: seq(mx, mn, mx - mn),
        e: `【考え方】範囲は（最大値）−（最小値）。いちばん大きい数と，いちばん小さい数をさがす。\n最大値は $${mx}$，最小値は $${mn}$ だから $${mx}-${mn}=${mx - mn}$`, sp: 2, pts: 2 }; };
      const pracMode = (d) => { const [m, k] = modeOf(d); return { q: `次のデータの最頻値を求めなさい。\n$${lst(d)}$`, a: M(m),
        e: `【考え方】いちばん多く出てくる値をさがす。\n$${m}$ が $${k}$ 回で，いちばん多い。最頻値は $${m}$`, sp: 6, pts: 2 }; };
      const pracRange = (d) => { const mx = Math.max.apply(null, d), mn = Math.min.apply(null, d); return { q: `次のデータの範囲を求めなさい。\n$${lst(d)}$`, a: M(mx - mn),
        e: `【考え方】（最大値）−（最小値）。\n最大値は $${mx}$，最小値は $${mn}$ だから $${mx}-${mn}=${mx - mn}$`, sp: 6, pts: 2 }; };
      return {
        instr: head('最頻値と範囲を求めましょう。', '最頻値は，いちばん多く出てくる値。範囲は，（最大値）−（最小値）。', '$3,\\ 5,\\ 5,\\ 8,\\ 5$ → 最頻値は $5$　　$3,\\ 9,\\ 6$ → 範囲は $9-3=6$'),
        grid: 2,
        items: [fillMode(mkMode(7, 2, 9)), fillRange(mkRange(5, 2, 20)), pracMode(mkMode(8, 1, 9)), pracRange(mkRange(6, 5, 30))],
      };
    } });

  /* ---- ステップ：ことがらの起こりやすさ（相対度数と確率） ---- */
  T2({ id: 'kiso1_shiryo_prob', unit: U, sub: SUB, level: 1, kind: 'block', name: 'ことがらの起こりやすさ（相対度数と確率）', kw: KW + '確率 相対度数 実験 画びょう',
    gen(r) {
      const p = r.pick([0.35, 0.4, 0.45, 0.55, 0.6, 0.65, 0.7]), ns = [100, 500, 1000, 2000];
      const dl = [r.pick([-0.04, -0.03, 0.03, 0.04]), r.pick([-0.02, 0.02]), r.pick([-0.01, 0.01]), 0];
      const rel100 = dl.map((d) => Math.round((p + d) * 100));      /* 相対度数（100 倍） */
      const cs = ns.map((n, i) => (n * rel100[i]) / 100);
      cs.forEach((c, i) => chkEq(Number.isInteger(c), true, '回数が整数'));
      const rel = (i) => decStr(F(rel100[i], 100));
      chkEq(rel(3), String(p), '2000 回の相対度数 ＝ 確率');
      const rows = [['投げた回数（回）'].concat(ns.map(String)), ['上向きの回数（回）'].concat(cs.map(String))];
      const line = (i) => `$${cs[i]}\\div ${ns[i]}=${rel(i)}$`;
      const fill = (i) => ({ q: `${ns[i]} 回投げたときの相対度数は $\\ana\\div ${ns[i]}=\\ana$`, a: seq(cs[i], rel(i)),
        e: `【考え方】相対度数は（上向きの回数）÷（投げた回数）。表で ${ns[i]} 回のところを見る。\n上向きは $${cs[i]}$ 回だから ${line(i)}`, sp: 2, pts: 2 });
      const prac = (i) => ({ q: `${ns[i]} 回投げたときの，針が上向きになった相対度数を求めなさい。`, a: M(rel(i)),
        e: `【考え方】（上向きの回数）÷（投げた回数）。\n上向きは $${cs[i]}$ 回だから ${line(i)}`, sp: 6, pts: 2 });
      const big = 4000;
      return {
        instr: head('画びょうを何回も投げて，針が上向きになる回数を調べ，表にまとめました。',
          '投げる回数を多くすると，相対度数は一定の値に近づく。その値を，上向きになる確率とみる。',
          '回数が増えるにつれて相対度数が $0.3$ に近づく → 上向きになる確率は $0.3$ くらい'),
        grid: 2, fig: { t: 'table', p: { rows } },
        items: [fill(0), fill(1), prac(2), prac(3),
          { q: '回数を多くしたときの相対度数から，針が上向きになる確率はおよそいくつと考えられますか。', a: `およそ $${rel(3)}$`,
            e: `【考え方】投げた回数がいちばん多い ${ns[3]} 回の相対度数を見る。\n相対度数は $${rel(0)},\\ ${rel(1)},\\ ${rel(2)},\\ ${rel(3)}$ と $${rel(3)}$ に近づいているから，確率はおよそ $${rel(3)}$`, sp: 6, pts: 2 },
          { q: `この画びょうを ${big} 回投げると，針が上向きになるのは，およそ何回ですか。`, a: `およそ $${Math.round(big * p)}$ 回`,
            e: `【考え方】確率はおよそ $${rel(3)}$。（投げた回数）×（確率）で回数を見積もる。\n$${big}\\times ${rel(3)}=${Math.round(big * p)}$（回）`, sp: 6, pts: 2 }],
      };
    } });
})();
