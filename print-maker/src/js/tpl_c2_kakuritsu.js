/* ================================================================
   中2　確率
   すべて「同様に確からしい」場合を数えて求める。答えは約分した分数
   ================================================================ */
'use strict';
const C2PROB = '次の確率を求めなさい。';
const cFr = (n, d) => `\\frac{${n}}{${d}}`;
/* 「全部で N 通り，そのうち k 通り → k/N＝約分」の文 */
const cPr = (k, N) => { const f = F(k, N); return `$${cFr(k, N)}${f.n === k && f.d === N ? '' : '=' + tx(f)}$`; };
const cAn = (k, N) => `$${tx(F(k, N))}$`;
const cCount = (arr, f) => arr.filter(f).length;
const cDice2 = () => { const o = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) o.push([a, b]); return o; };
const cPairs = (list) => { const o = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) o.push([list[i], list[j]]); return o; };
const cIsPrime = (n) => n > 1 && [...Array(n).keys()].slice(2).every((d) => n % d);

/* ---- さいころ 1 個 ---- */
T({ id: 'kakuritsu_dice1', unit: 'kakuritsu', name: 'さいころ 1 個の確率', level: 1, instr: '1 つのさいころを投げるとき，次の確率を求めなさい。', grid: 2, sp: 10, pts: 3, rep: 2, kw: '確率 さいころ 1個 偶数 倍数 以上 約数',
  gen(r) {
    const ev = r.pick([
      ['偶数の目が出る', (x) => x % 2 === 0], ['奇数の目が出る', (x) => x % 2 === 1], ['3 の倍数の目が出る', (x) => x % 3 === 0], ['素数の目が出る', cIsPrime],
      ['5 以上の目が出る', (x) => x >= 5], ['4 以下の目が出る', (x) => x <= 4], ['6 の約数の目が出る', (x) => 6 % x === 0], ['7 の目が出る', () => false], ['6 以下の目が出る', () => true],
    ]);
    const k = cCount([1, 2, 3, 4, 5, 6], ev[1]);
    const hit = [1, 2, 3, 4, 5, 6].filter(ev[1]);
    return { q: `${ev[0]}確率`, a: k === 0 ? '0' : k === 6 ? '1' : cAn(k, 6),
      e: `【考え方】（あることがらの起こる場合の数）÷（起こりうるすべての場合の数）で求める。\nさいころの目の出方は 1，2，3，4，5，6 の 6 通りで，どれも同様に確からしい。\n` + (k === 0 ? `7 の目は出ないから，起こる場合は 0 通り。\nよって 0` : k === 6 ? `どの目が出ても条件にあうから，6 通りすべてである。\nよって 1` : `${ev[0]}のは ${hit.join('，')} の ${k} 通り。\nよって ${cPr(k, 6)}`) };
  } });

/* ---- 硬貨 ---- */
T({ id: 'kakuritsu_coin', unit: 'kakuritsu', name: '硬貨を投げたときの確率', level: 1, instr: C2PROB, grid: 1, sp: 12, pts: 3, rep: 2, kw: '確率 硬貨 表 裏 2枚 3枚 樹形図 少なくとも',
  gen(r) {
    const n = r.pick([2, 3]), all = []; for (let m = 0; m < 2 ** n; m++) all.push([...Array(n).keys()].map((i) => ((m >> i) & 1 ? '表' : '裏')));
    const hs = (o) => o.filter((x) => x === '表').length;
    const ev = r.pick(n === 2
      ? [['2 枚とも表が出る', (o) => hs(o) === 2], ['表と裏が 1 枚ずつ出る', (o) => hs(o) === 1], ['少なくとも 1 枚は表が出る', (o) => hs(o) >= 1]]
      : [['3 枚とも表が出る', (o) => hs(o) === 3], ['表が 2 枚，裏が 1 枚出る', (o) => hs(o) === 2], ['少なくとも 1 枚は裏が出る', (o) => hs(o) < 3], ['表が 1 枚だけ出る', (o) => hs(o) === 1]]);
    const k = cCount(all, ev[1]);
    const N = 2 ** n, lst = (f) => all.filter(f).map((o) => o.join('')).join('，'), least = ev[0].startsWith('少なくとも'), c = N - k, cw = n === 2 ? '表' : '裏';
    return { q: `${n} 枚の硬貨を同時に投げるとき，${ev[0]}確率`, a: cAn(k, N),
      e: `【考え方】樹形図（または書き出し）で，表と裏の出方をもれなく数える。\n${n} 枚の硬貨の表と裏の出方は全部で $2^{${n}}=${N}$（通り）で，どれも同様に確からしい。\n`
        + (least ? `「少なくとも 1 枚は${cw}」の反対は「すべて${n === 2 ? '裏' : '表'}」で，${c} 通り（${lst((o) => !ev[1](o))}）。\nよって $1-${cFr(c, N)}=${cFr(k, N)}${F(k, N).d === N ? '' : '=' + tx(F(k, N))}$` : `${ev[0]}のは ${lst(ev[1])} の ${k} 通り。\nよって ${cPr(k, N)}`) };
  } });

/* ---- 袋から 1 個 ---- */
T({ id: 'kakuritsu_bag1', unit: 'kakuritsu', name: '袋から玉を 1 個取り出す確率', level: 1, instr: C2PROB, grid: 1, sp: 10, pts: 3, rep: 2, kw: '確率 袋 玉 赤 白 青 1個 取り出す でない',
  gen(r) {
    const a = r.int(1, 6), b = r.int(1, 6), c = r.int(0, 4), N = a + b + c, not = r.chance(0.4);
    const bag = `赤玉が ${a} 個，白玉が ${b} 個${c ? `，青玉が ${c} 個` : ''}入っている袋`;
    if (not) return { q: `${bag}から玉を 1 個取り出すとき，赤玉でない玉が出る確率`, a: cAn(N - a, N),
      e: `【考え方】どの玉が出ることも同様に確からしいから，（求める玉の数）÷（玉の総数）で求める。\n玉は全部で $${a}+${b}${c ? `+${c}` : ''}=${N}$（個）で，取り出し方は ${N} 通り。\n赤玉でない玉は ${c ? `白玉と青玉で $${b}+${c}=${N - a}$（個）` : `白玉の ${N - a} 個`}だから，${N - a} 通り。\n（赤玉が出る確率 $${cFr(a, N)}$ を 1 からひいて，$1-${cFr(a, N)}$ と求めてもよい。）\nよって ${cPr(N - a, N)}` };
    return { q: `${bag}から玉を 1 個取り出すとき，白玉が出る確率`, a: cAn(b, N),
      e: `【考え方】どの玉が出ることも同様に確からしいから，（白玉の数）÷（玉の総数）で求める。\n玉は全部で $${a}+${b}${c ? `+${c}` : ''}=${N}$（個）で，取り出し方は ${N} 通り。\n白玉は ${b} 個だから，${b} 通り。\nよって ${cPr(b, N)}` };
  } });

/* ---- さいころ 2 個 ---- */
const C2_DICE2 = [
  (s) => [`出る目の数の和が ${s} になる`, ([a, b]) => a + b === s, 'sum'],
  (s) => [`出る目の数の和が ${s} 以下になる`, ([a, b]) => a + b <= s, 'sumle'],
  () => ['出る目の数の積が奇数になる', ([a, b]) => (a * b) % 2 === 1, 'odd'],
  () => ['同じ目が出る', ([a, b]) => a === b, 'same'],
  (s) => [`出る目の数の差が ${s % 5 + 1} になる`, ([a, b]) => Math.abs(a - b) === (s % 5) + 1, 'diff'],
  () => ['出る目の数の和が 3 の倍数になる', ([a, b]) => (a + b) % 3 === 0, 'm3'],
  () => ['出る目の数の積が 12 の約数になる', ([a, b]) => 12 % (a * b) === 0, 'div12'],
];
T({ id: 'kakuritsu_dice2', unit: 'kakuritsu', name: '2 つのさいころの確率（和・積・差）', level: 2, instr: '大小 2 つのさいころを同時に投げるとき，次の確率を求めなさい。', grid: 2, sp: 14, pts: 4, rep: 2, kw: '確率 さいころ 2つ 和 積 差 36通り 表',
  gen(r) {
    const s = r.int(3, 11), [txt, f] = r.pick(C2_DICE2)(s), all = cDice2(), hit = all.filter(f), k = hit.length;
    const per = [1, 2, 3, 4, 5, 6].map((a) => hit.filter((p) => p[0] === a).length);
    return { q: `${txt}確率`, a: cAn(k, 36),
      e: `【考え方】大小 2 つのさいころの目の出方を，6×6 の表（(大の目，小の目) の組）にして数える。\n目の出方は全部で $6\\times 6=36$（通り）で，どれも同様に確からしい。\n`
        + (k <= 6 ? `${txt}のは ${hit.map(([a, b]) => `(${a}，${b})`).join('，')} の ${k} 通り。` : `${txt}ものを大きいさいころの目が 1，2，3，4，5，6 のときに分けて数えると，${per.join('，')} 通りで，合わせて ${k} 通り。`)
        + `\nよって ${cPr(k, 36)}` };
  } });

/* ---- カードで 2 けたの整数 ---- */
T({ id: 'kakuritsu_cards2', unit: 'kakuritsu', name: 'カードを並べて 2 けたの整数をつくる確率', level: 2, instr: C2PROB, grid: 1, sp: 14, pts: 4, kw: '確率 カード 2けた 整数 並べる 偶数 倍数 樹形図',
  gen(r) {
    const n = r.pick([4, 5]), ds = [...Array(n).keys()].map((i) => i + 1), all = []; ds.forEach((a) => ds.forEach((b) => { if (a !== b) all.push(10 * a + b); }));
    const ev = r.pick([['偶数', (x) => x % 2 === 0], ['3 の倍数', (x) => x % 3 === 0], [`${n * 5 + 5} 以上`, (x) => x >= n * 5 + 5], ['奇数', (x) => x % 2 === 1], ['4 の倍数', (x) => x % 4 === 0]]);
    const hit = all.filter(ev[1]);
    return { q: `${ds.join('，')} の数字を 1 つずつ書いた ${n} 枚のカードがあります。このカードをよくきって 1 枚ずつ 2 回続けて取り出し，1 枚目を十の位，2 枚目を一の位の数として 2 けたの整数をつくるとき，その整数が${/^\d/.test(ev[0]) ? ' ' : ''}${ev[0]}になる確率`,
      a: cAn(hit.length, all.length),
      e: `【考え方】十の位，一の位の順に樹形図で考えて，できる整数をもれなく数える。\n十の位は ${n} 通り，一の位は残りの ${n - 1} 枚から選ぶので ${n - 1} 通り。できる整数は全部で $${n}\\times ${n - 1}=${all.length}$（通り）で，どれも同様に確からしい。\n${ev[0]}になるのは ${hit.join('，')} の ${hit.length} 通り。\nよって ${cPr(hit.length, all.length)}` };
  } });

/* ---- 同時に 2 個取り出す ---- */
T({ id: 'kakuritsu_draw2', unit: 'kakuritsu', name: '袋から 2 個を同時に取り出す確率', level: 2, instr: C2PROB, grid: 1, sp: 16, pts: 4, kw: '確率 袋 同時に 2個 取り出す 赤 白 少なくとも 組み合わせ',
  gen(r) {
    const a = r.int(2, 4), b = r.int(1, 3), balls = [...Array(a).keys()].map((i) => `赤${i + 1}`).concat([...Array(b).keys()].map((i) => `白${i + 1}`)), all = cPairs(balls);
    const isR = (x) => x[0] === '赤';
    const ev = r.pick([['2 個とも赤玉である', (p) => isR(p[0]) && isR(p[1])], ['赤玉と白玉が 1 個ずつである', (p) => isR(p[0]) !== isR(p[1])], ['少なくとも 1 個は白玉である', (p) => !isR(p[0]) || !isR(p[1])]]);
    const k = cCount(all, ev[1]);
    return { q: `赤玉が ${a} 個，白玉が ${b} 個入っている袋から，同時に 2 個の玉を取り出すとき，${ev[0]}確率`,
      a: cAn(k, all.length),
      e: (() => {
        const nm = (p) => p.join(''), N = all.length, bothR = all.filter((p) => isR(p[0]) && isR(p[1]));
        let step;
        if (ev[0].startsWith('2 個とも')) step = `2 個とも赤玉の組は ${bothR.map(nm).join('，')} の ${k} 通り。\nよって ${cPr(k, N)}`;
        else if (ev[0].startsWith('赤玉と')) step = `赤玉 1 個と白玉 1 個の組は，赤玉 ${a} 通り×白玉 ${b} 通り$=${k}$ で ${k} 通り。\nよって ${cPr(k, N)}`;
        else step = `「少なくとも 1 個は白玉」の反対は「2 個とも赤玉」で，${bothR.map(nm).join('，')} の ${bothR.length} 通り。\nよって $1-${cFr(bothR.length, N)}=${cFr(k, N)}${F(k, N).d === N ? '' : '=' + tx(F(k, N))}$`;
        return `【考え方】玉に番号をつけて区別し，同時に取り出す組をもれなく数える。\n赤玉を ${[...Array(a).keys()].map((i) => `赤${i + 1}`).join('，')}，白玉を ${[...Array(b).keys()].map((i) => `白${i + 1}`).join('，')} と区別する。同時に取り出すので順序は区別せず，赤1 と 赤2 の組は 1 通りと数えると，取り出し方は全部で ${N} 通り。\n${step}`;
      })() };
  } });

/* ---- くじ引き ---- */
T({ id: 'kakuritsu_kuji', unit: 'kakuritsu', name: 'くじを順に引くときの確率', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 18, pts: 5, kw: '確率 くじ 当たり 順に引く 戻さない 先に引く 後に引く 有利',
  gen(r) {
    const n = r.int(4, 6), k = r.int(1, 2), tk = [...Array(n).keys()].map((i) => (i < k ? '当' + (i + 1) : 'は' + (i - k + 1))), all = []; tk.forEach((x) => tk.forEach((y) => { if (x !== y) all.push([x, y]); }));
    const win = (x) => x[0] === '当', A = cCount(all, (p) => win(p[0])), B = cCount(all, (p) => win(p[1])), AB = cCount(all, (p) => win(p[0]) && win(p[1]));
    const kind = k === 2 && r.chance(0.5) ? 'both' : 'ab';
    if (kind === 'both') return { q: `${n} 本のうち当たりが 2 本入っているくじがあります。A さん，B さんの順に 1 本ずつ引くとき，2 人とも当たる確率を求めなさい。ただし，引いたくじはもとにもどさないものとします。`, a: cAn(AB, all.length),
      e: `【考え方】くじに番号をつけて区別し，（A さんの引き方，B さんの引き方）の組を数える。\nA さんは ${n} 通り，B さんは残り ${n - 1} 本から引くので ${n - 1} 通り。引き方は全部で $${n}\\times ${n - 1}=${all.length}$（通り）で，どれも同様に確からしい。\n2 人とも当たるのは，A さんが当たり 2 本のどちらか（2 通り），B さんが残りの当たり 1 本（1 通り）で $2\\times 1=${AB}$（通り）。\nよって ${cPr(AB, all.length)}` };
    return { q: `${n} 本のうち当たりが ${k} 本入っているくじがあります。A さん，B さんの順に 1 本ずつ引くとき，A さんが当たる確率と，B さんが当たる確率をそれぞれ求めなさい。ただし，引いたくじはもとにもどさないものとします。`,
      a: `A さん ${cAn(A, all.length)}，B さん ${cAn(B, all.length)}`,
      e: `【考え方】くじに番号をつけて区別し，（A さんの引き方，B さんの引き方）の組を数える。\nA さんは ${n} 通り，B さんは残り ${n - 1} 本から引くので ${n - 1} 通り。引き方は全部で $${n}\\times ${n - 1}=${all.length}$（通り）で，どれも同様に確からしい。\nA さんが当たるのは，当たり ${k} 本のどれかを引いて，B さんは残り ${n - 1} 本から引くので $${k}\\times ${n - 1}=${A}$（通り）。\nB さんが当たるのは，A さんが当たりのとき $${k}\\times ${k - 1}=${k * (k - 1)}$（通り），はずれのとき $${n - k}\\times ${k}=${(n - k) * k}$（通り）で，合わせて ${B} 通り。\n${A === B ? 'A さんと B さんで当たる通りの数は同じ（くじは先に引いても後に引いても，当たる確率は同じ）。\n' : ''}よって A さん ${cPr(A, all.length)}，B さん ${cPr(B, all.length)}` };
  } });

/* ---- 起こらない確率 ---- */
T({ id: 'kakuritsu_not', unit: 'kakuritsu', name: '起こらない確率（1 からひく）', level: 2, instr: C2PROB, grid: 2, sp: 14, pts: 4, kw: '確率 起こらない 少なくとも 1からひく さいころ 硬貨',
  gen(r) {
    const all = cDice2(), kind = r.int(1, 3);
    if (kind === 1) { const k = cCount(all, ([a, b]) => a !== b); return { q: '2 つのさいころを同時に投げるとき，ちがう目が出る確率', a: cAn(k, 36), e: `【考え方】「ちがう目が出る」の反対は「同じ目が出る」。「起こらない確率」を 1 からひく。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\n同じ目が出るのは (1，1)，(2，2)，(3，3)，(4，4)，(5，5)，(6，6) の 6 通りだから，その確率は $${cFr(6, 36)}=\\frac{1}{6}$\nよって，ちがう目が出る確率は $1-\\frac{1}{6}=${tx(F(k, 36))}$` }; }
    if (kind === 2) { const k = cCount(all, ([a, b]) => a === 6 || b === 6); return { q: '2 つのさいころを同時に投げるとき，少なくとも 1 つは 6 の目が出る確率', a: cAn(k, 36), e: `【考え方】「少なくとも 1 つは 6」の反対は「どちらも 6 以外」。「起こらない確率」を 1 からひく。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\nどちらも 6 以外の目が出るのは $5\\times 5=25$（通り）だから，その確率は $${cFr(25, 36)}$\nよって，少なくとも 1 つは 6 の目が出る確率は $1-${cFr(25, 36)}=${tx(F(k, 36))}$` }; }
    const k = cCount(all, ([a, b]) => a + b !== 7); return { q: '2 つのさいころを同時に投げるとき，出る目の数の和が 7 にならない確率', a: cAn(k, 36), e: `【考え方】「和が 7 にならない」の反対は「和が 7 になる」。「起こらない確率」を 1 からひく。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\n和が 7 になるのは (1，6)，(2，5)，(3，4)，(4，3)，(5，2)，(6，1) の 6 通りだから，その確率は $${cFr(6, 36)}=\\frac{1}{6}$\nよって，和が 7 にならない確率は $1-\\frac{1}{6}=${tx(F(k, 36))}$` };
  } });

/* ---- 代表を選ぶ ---- */
T({ id: 'kakuritsu_select', unit: 'kakuritsu', name: '代表や係を選ぶ確率', level: 3, instr: C2PROB, grid: 1, sp: 18, pts: 5, kw: '確率 選ぶ 代表 2人 委員長 副委員長 男子 女子 組み合わせ',
  gen(r) {
    const kind = r.int(1, 3);
    if (kind === 1) { const n = r.pick([4, 5, 6]), ps = 'ABCDEF'.slice(0, n).split(''), all = cPairs(ps), k = cCount(all, (p) => p.includes('A')); return { q: `${ps.join('，')} の ${n} 人の中から，くじで 2 人の代表を選ぶとき，A が選ばれる確率`, a: cAn(k, all.length),
      e: `【考え方】2 人の組をもれなく書き出して数える（A と B の組と B と A の組は同じ組）。\n選び方は ${all.map((p) => p.join('')).join('，')} の ${all.length} 通りで，どれも同様に確からしい。\nA がふくまれるのは ${all.filter((p) => p.includes('A')).map((p) => p.join('')).join('，')} の ${k} 通り。\nよって ${cPr(k, all.length)}` }; }
    if (kind === 2) { const m = r.int(2, 3), w = r.int(2, 3), ps = [...Array(m).keys()].map((i) => '男' + (i + 1)).concat([...Array(w).keys()].map((i) => '女' + (i + 1))), all = cPairs(ps), k = cCount(all, (p) => p[0][0] !== p[1][0]); return { q: `男子 ${m} 人，女子 ${w} 人の中から，くじで 2 人を選ぶとき，男子と女子が 1 人ずつ選ばれる確率`, a: cAn(k, all.length),
      e: `【考え方】一人ひとりを区別して，2 人の組を数える。\n男子を ${[...Array(m).keys()].map((i) => '男' + (i + 1)).join('，')}，女子を ${[...Array(w).keys()].map((i) => '女' + (i + 1)).join('，')} とする。${m + w} 人から 2 人を選ぶ組は全部で ${all.length} 通りで，どれも同様に確からしい。\n男子 1 人と女子 1 人の組は，男子 ${m} 通り×女子 ${w} 通り$=${k}$ で ${k} 通り。\nよって ${cPr(k, all.length)}` }; }
    const n = r.pick([4, 5]), ps = 'ABCDE'.slice(0, n).split(''), all = []; ps.forEach((x) => ps.forEach((y) => { if (x !== y) all.push([x, y]); })); const k = cCount(all, (p) => p[0] === 'A' || p[1] === 'B');
    return { q: `${ps.join('，')} の ${n} 人の中から，くじで委員長と副委員長を 1 人ずつ選ぶとき，A が委員長になるか，または B が副委員長になる確率`, a: cAn(k, all.length),
      e: `【考え方】（委員長，副委員長）の組で数える。「または」のときは，重なりを 2 回数えないように注意する。\n委員長は ${n} 通り，副委員長は残り ${n - 1} 人から選ぶので ${n - 1} 通り。選び方は全部で $${n}\\times ${n - 1}=${all.length}$（通り）で，どれも同様に確からしい。\nA が委員長になるのは ${n - 1} 通り，B が副委員長になるのも ${n - 1} 通り。そのうち「A が委員長で B が副委員長」の 1 通りは両方に入っているから，$${n - 1}+${n - 1}-1=${k}$（通り）。\nよって ${cPr(k, all.length)}\n【注意】${n - 1}+${n - 1} とたすだけだと，重なる 1 通りを 2 回数えてしまう。` };
  } });

/* ---- じゃんけん ---- */
T({ id: 'kakuritsu_janken', unit: 'kakuritsu', name: 'じゃんけんの確率', level: 3, instr: C2PROB, grid: 1, sp: 16, pts: 5, kw: '確率 じゃんけん あいこ 勝つ 2人 3人 樹形図',
  gen(r) {
    const n = r.pick([2, 3]), H = ['グー', 'チョキ', 'パー'], beats = (x, y) => (x + 1) % 3 === y, all = []; for (let m = 0; m < 3 ** n; m++) all.push([...Array(n).keys()].map((i) => Math.floor(m / 3 ** i) % 3));
    const aiko = (o) => new Set(o).size !== 2, winners = (o) => { if (aiko(o)) return []; const s = [...new Set(o)], w = beats(s[0], s[1]) ? s[0] : s[1]; return o.map((x, i) => (x === w ? i : -1)).filter((i) => i >= 0); };
    const ev = n === 2 ? r.pick([['あいこになる', aiko], ['A さんが勝つ', (o) => winners(o).includes(0)]]) : r.pick([['あいこになる', aiko], ['A さんだけが勝つ', (o) => winners(o).length === 1 && winners(o)[0] === 0], ['1 人だけが勝つ', (o) => winners(o).length === 1]]);
    const k = cCount(all, ev[1]);
    return { q: `${n === 2 ? 'A さん，B さんの 2 人' : 'A さん，B さん，C さんの 3 人'}が 1 回じゃんけんをするとき，${ev[0]}確率`, a: cAn(k, 3 ** n),
      e: (() => {
        const t = ev[0];
        let c;
        if (n === 2) c = t === 'あいこになる' ? '同じ手を出すのは（グー，グー），（チョキ，チョキ），（パー，パー）の 3 通り。' : 'A さんが勝つのは，（A，B）が（グー，チョキ），（チョキ，パー），（パー，グー）の 3 通り。';
        else if (t === 'あいこになる') c = '3 人とも同じ手は 3 通り，3 人ともちがう手は $3\\times 2\\times 1=6$（通り）で，あいこは合わせて 9 通り。';
        else if (t === 'A さんだけが勝つ') c = 'A さんの手が 3 通りで，そのそれぞれについて，B さんと C さんが A さんに負ける同じ手を出す場合が 1 通りずつだから，$3\\times 1=3$（通り）。';
        else c = '勝つ 1 人が A，B，C の 3 通りで，それぞれ勝つ人の手が 3 通り，ほかの 2 人は負ける同じ手を出す 1 通りだから，$3\\times 3\\times 1=9$（通り）。';
        return `【考え方】それぞれの人の手の出し方は グー・チョキ・パー の 3 通りで，全体の場合の数をかけ算で求める。\n手の出し方は全部で $${Array(n).fill(3).join('\\times ')}=3^{${n}}=${3 ** n}$（通り）で，どれも同様に確からしい。\n${c}\nよって ${t}確率は ${cPr(k, 3 ** n)}`;
      })() };
  } });

/* ---- さいころの目と座標 ---- */
T({ id: 'kakuritsu_dice_coord', unit: 'kakuritsu', name: 'さいころの目で決まる点と直線', level: 3, instr: '大小 2 つのさいころを同時に投げ，大きいさいころの出た目の数を $a$，小さいさいころの出た目の数を $b$ とします。次の確率を求めなさい。', grid: 1, sp: 16, pts: 5, kw: '確率 さいころ 座標 点 直線 上にある 整数 a b',
  gen(r) {
    const all = cDice2(), ev = r.pick([
      ['点 $(a,\\ b)$ が直線 $y=x+1$ 上にある', ([a, b]) => b === a + 1], ['点 $(a,\\ b)$ が直線 $y=2x$ 上にある', ([a, b]) => b === 2 * a], ['点 $(a,\\ b)$ が直線 $y=-x+7$ 上にある', ([a, b]) => b === 7 - a],
      ['$\\frac{b}{a}$ が整数になる', ([a, b]) => b % a === 0], ['$a+2b$ が 10 以上になる', ([a, b]) => a + 2 * b >= 10], ['$ab$ が 12 以上になる', ([a, b]) => a * b >= 12], ['点 $(a,\\ b)$ が直線 $y=x$ より上にある', ([a, b]) => b > a],
    ]);
    const k = cCount(all, ev[1]);
    return { q: `${ev[0]}確率`, a: cAn(k, 36),
      e: `【考え方】条件を $a$，$b$ の式にして，$(a,\\ b)$ の組を表で調べる。\n$(a,\\ b)$ の組は全部で $6\\times 6=36$（通り）で，どれも同様に確からしい。\n` + (k <= 8 ? `条件にあうのは ${all.filter(ev[1]).map(([a, b]) => `$(${a},\\ ${b})$`).join('，')} の ${k} 通り。` : `条件にあうものを $a=1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6$ のときに分けて数えると，${[1, 2, 3, 4, 5, 6].map((a) => all.filter((p) => p[0] === a && ev[1](p)).length).join('，')} 通りで，合わせて ${k} 通り。`) + `\nよって ${cPr(k, 36)}` };
  } });

/* ---- 入試：正方形の頂点を移動する点 ---- */
T({ id: 'kakuritsu_ex_move', kind: 'block', unit: 'kakuritsu', name: 'さいころの目の数だけ頂点を移動する点', level: 4, kw: '入試 確率 さいころ 正方形 頂点 移動 反時計回り 時計回り 2回',
  gen(r) {
    const n = r.pick([4, 5]), V = 'ABCDE'.slice(0, n).split(''), all = cDice2(), tgt = r.int(1, n - 1);
    const pos1 = ([a, b]) => (a + b) % n, pos2 = ([a, b]) => (((a - b) % n) + n) % n;
    const k1 = cCount(all, (o) => pos1(o) === tgt), k2 = cCount(all, (o) => pos2(o) === 0), k3 = cCount(all, (o) => pos1(o) === 0);
    const P = [...Array(n).keys()].map((i) => G2.pr([0, 0], 2.6, 90 + (360 * i) / n + (n === 4 ? 45 : 0))), objs = [DK.poly(P, V, 'soft', { w: 1.6 }), DK.pt(P[0], '', 'n', { dot: true })];
    objs.push(DK.arc([0, 0], 1.5, 120, 330, { w: 1.2 }), DK.seg(G2.pr([0, 0], 1.5, 330), G2.add(G2.pr([0, 0], 1.5, 330), G2.mul(G2.dir(60), 0.001)), { arrow: 'end', w: 1.2 }), DK.txt([0, 0], '反時計回り', { sz: 11 }));
    const ways = (s) => 6 - Math.abs(s - 7), sums1 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((s) => s % n === tgt), sums3 = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((s) => s % n === 0);
    const plg = n === 4 ?'正方形 ABCD ' : '正五角形 ABCDE ';
    return {
      instr: `右の図のように，${plg}の頂点 A に点 P があります。大小 2 つのさいころを同時に 1 回投げて，次の規則で点 P を頂点から頂点へ移動させます。`,
      fig: exFit(objs, [], 1, 190),
      items: [
        { q: `規則「出た目の数の和だけ，反時計回り（A→B→C→…）に移動する」のとき，点 P が頂点 ${V[tgt]} にある確率を求めなさい。`, a: cAn(k1, 36), sp: 16, pts: 6,
          e: `【考え方】頂点は ${n} 個なので，${n} 進むともとの頂点にもどる。目の和を ${n} でわった余りで位置が決まる。\n目の出方は全部で $6\\times 6=36$（通り）で，どれも同様に確からしい。\n点 P が頂点 ${V[tgt]} にあるのは，和を ${n} でわった余りが ${tgt} のとき。和は 2〜12 だから，和が ${sums1.join('，')} のとき。\nそれぞれ目の出方は ${sums1.map(ways).join('，')} 通りで，合わせて ${k1} 通り。\nよって ${cPr(k1, 36)}` },
        { q: '(1) と同じ規則のとき，点 P が頂点 A にある確率を求めなさい。', a: cAn(k3, 36), sp: 14, pts: 5,
          e: `【考え方】目の和だけ反時計回りに進む規則で，${n} 進むともとの頂点 A にもどることを使う。\n点 P が頂点 A にあるのは，和が ${n} の倍数のとき。和は 2〜12 だから，和が ${sums3.join('，')} のとき。\nそれぞれ目の出方は ${sums3.map(ways).join('，')} 通りで，合わせて ${k3} 通り。\nよって ${cPr(k3, 36)}` },
        { q: '規則「大きいさいころの目の数だけ反時計回りに移動したあと，小さいさいころの目の数だけ時計回りに移動する」のとき，点 P が頂点 A にある確率を求めなさい。', a: cAn(k2, 36), sp: 18, pts: 6,
          e: `【考え方】反時計回りに（大の目）進み，時計回りに（小の目）もどるから，結局，（大の目）−（小の目）だけ進む。${n} の倍数なら頂点 A にもどる。\n（大の目）−（小の目）は $-5$ 〜 $5$ で，${n} の倍数になるのは 0，$\\pm ${n}$ のとき。\n差が 0 になるのは 6 通り，差が $\\pm ${n}$ になるのは ${6 - n} 通りずつで $${6 - n}\\times 2=${(6 - n) * 2}$（通り）。合わせて ${k2} 通り。\nよって ${cPr(k2, 36)}` },
      ],
    };
  } });

/* ---- 入試：さいころと三角形の面積 ---- */
T({ id: 'kakuritsu_ex_dice_area', kind: 'block', unit: 'kakuritsu', name: 'さいころで決まる点と三角形の面積', level: 4, kw: '入試 確率 さいころ 座標 三角形 面積 傾き 点 直線',
  gen(r) {
    const all = cDice2(), A = r.pick([4, 6]), S0 = r.pick([6, 8, 9, 10, 12].filter((v) => v < (A * 6) / 2)), k1 = cCount(all, ([a, b]) => (A * b) / 2 >= S0), m = r.pick([1, 2]);
    const bmin = Math.ceil(S0 / (A / 2)), k2 = cCount(all, ([a, b]) => b > m * a), k3 = cCount(all, ([a, b]) => Math.abs(a - b) <= 1);
    return {
      instr: `大小 2 つのさいころを同時に投げ，大きいさいころの出た目の数を $a$，小さいさいころの出た目の数を $b$ として，座標平面上に点 P$(a,\\ b)$ をとります。O は原点，A は点 $(${A},\\ 0)$ です。`,
      fig: { t: 'coord', p: { xmin: -1, xmax: 7, ymin: -1, ymax: 7, cell: 24, pts: [{ l: 'A', x: A, y: 0 }], apts: [] } },
      items: [
        { q: `△OAP の面積が ${S0} 以上になる確率を求めなさい。`, a: cAn(k1, 36), sp: 16, pts: 6,
          e: `【考え方】OA を底辺と考えると，高さは点 P の $y$ 座標 $b$ だから，面積を $b$ の式で表す。\n$(a,\\ b)$ の組は全部で $6\\times 6=36$（通り）で，どれも同様に確からしい。\n△OAP の面積は $\\frac{1}{2}\\times ${A}\\times b=${A / 2}b$ で，$${A / 2}b\\geqq ${S0}$ より $b\\geqq ${tx(F(S0, A / 2))}$。\n$b$ は整数だから，$b$ は ${bmin} 以上 6 以下の ${7 - bmin} 通りで，$a$ はどの目でもよい（6 通り）から，$${7 - bmin}\\times 6=${k1}$（通り）。\nよって ${cPr(k1, 36)}` },
        { q: `直線 OP の傾きが ${m} より大きくなる確率を求めなさい。`, a: cAn(k2, 36), sp: 16, pts: 6,
          e: `【考え方】直線 OP は原点と点 P$(a,\\ b)$ を通るから，傾きは $\\frac{b}{a}$。これが ${m} より大きい条件を式にする。\n$\\frac{b}{a}>${m}$ より，$a>0$ だから $b>${m === 1 ? '' : m}a$。\n$a=1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6$ のとき，条件にあう $b$ はそれぞれ ${[1, 2, 3, 4, 5, 6].map((a) => [1, 2, 3, 4, 5, 6].filter((b) => b > m * a).length).join('，')} 通りで，合わせて ${k2} 通り。\nよって ${cPr(k2, 36)}` },
        { q: '$a$ と $b$ の差が 1 以下になる確率を求めなさい。', a: cAn(k3, 36), sp: 14, pts: 5,
          e: `【考え方】差が 0 の場合と 1 の場合に分けて数える。\n$(a,\\ b)$ の組は全部で 36 通り。\n差が 0（$a=b$）になるのは 6 通り。差が 1 になるのは，$a=b+1$ または $b=a+1$ で，$5\\times 2=10$（通り）。\n合わせて $6+10=${k3}$（通り）。\nよって ${cPr(k3, 36)}` },
      ],
    };
  } });

/* ---- 入試：カードを取り出してもどす・もどさない ---- */
T({ id: 'kakuritsu_ex_box', kind: 'block', unit: 'kakuritsu', name: 'カードをもどす・もどさない（2 回取り出す）', level: 4, kw: '入試 確率 カード もどす もどさない 2回 大きい 和 比べる 起こりやすい',
  gen(r) {
    const n = r.pick([4, 5]), ds = [...Array(n).keys()].map((i) => i + 1), back = []; ds.forEach((a) => ds.forEach((b) => back.push([a, b]))); const noback = back.filter(([a, b]) => a !== b);
    const S = r.int(n + 1, 2 * n - 1), bigger = ([a, b]) => b > a, sumS = ([a, b]) => a + b >= S;
    const k1 = cCount(back, bigger), k2 = cCount(noback, bigger), k3a = cCount(back, sumS), k3b = cCount(noback, sumS), cmp = F(k3a, back.length).cmp(F(k3b, noback.length));
    return {
      instr: `箱の中に，${ds.join('，')} の数字を 1 つずつ書いた ${n} 枚のカードが入っています。この箱からカードを 1 枚取り出し，数字を調べてから，もう 1 枚取り出します。1 回目の数を $a$，2 回目の数を $b$ とします。`,
      items: [
        { q: '1 回目に取り出したカードを箱にもどしてから 2 回目を取り出すとき，$b>a$ となる確率を求めなさい。', a: cAn(k1, back.length), sp: 16, pts: 5,
          e: `【考え方】もどすので，1 回目も 2 回目も ${n} 通り。$(a,\\ b)$ の組を数える。\n取り出し方は全部で $${n}\\times ${n}=${back.length}$（通り）で，どれも同様に確からしい。\n$a=${ds.join(',\\ ')}$ のとき，$b>a$ となる $b$ はそれぞれ ${ds.map((a) => n - a).join('，')} 通りで，合わせて ${k1} 通り。\nよって ${cPr(k1, back.length)}` },
        { q: '1 回目に取り出したカードを箱にもどさないで 2 回目を取り出すとき，$b>a$ となる確率を求めなさい。', a: cAn(k2, noback.length), sp: 16, pts: 5,
          e: `【考え方】もどさないので，2 回目は残りの ${n - 1} 枚から取り出す。同じ数の組 $(a,\\ a)$ はできない。\n取り出し方は全部で $${n}\\times ${n - 1}=${noback.length}$（通り）で，どれも同様に確からしい。\n$a=${ds.join(',\\ ')}$ のとき，$b>a$ となる $b$ はそれぞれ ${ds.map((a) => n - a).join('，')} 通りで，合わせて ${k2} 通り。\nよって ${cPr(k2, noback.length)}` },
        { q: `$a+b\\geqq ${S}$ となるのは，カードをもどす場合ともどさない場合のどちらが起こりやすいですか。確率を使って説明しなさい。`, a: `もどす場合 ${cPr(k3a, back.length)}，もどさない場合 ${cPr(k3b, noback.length)}。${cmp === 0 ? 'どちらも同じ' : cmp > 0 ? 'もどす場合の方が起こりやすい' : 'もどさない場合の方が起こりやすい'}`, sp: 20, pts: 7,
          e: `【考え方】それぞれの場合で $a+b\\geqq ${S}$ となる組を数え，確率を求めて大きさを比べる。\nもどす場合：全部で ${back.length} 通り。$a=${ds.join(',\\ ')}$ のとき，条件にあう $b$ はそれぞれ ${ds.map((a) => ds.filter((b) => a + b >= S).length).join('，')} 通りで，合わせて ${k3a} 通り。確率は ${cPr(k3a, back.length)}\nもどさない場合：全部で ${noback.length} 通り。もどす場合から，$a=b$ の組で条件にあうもの ${k3a - k3b} 通りをのぞいて ${k3b} 通り。確率は ${cPr(k3b, noback.length)}\n${cmp === 0 ? '2 つの確率は等しいから，どちらも同じ起こりやすさである。' : `$${tx(F(k3a, back.length))}$ と $${tx(F(k3b, noback.length))}$ を比べると，${cmp > 0 ? 'もどす場合の方が大きい' : 'もどさない場合の方が大きい'}。\nよって，${cmp > 0 ? 'もどす場合' : 'もどさない場合'}の方が起こりやすい`}` },
      ],
    };
  } });

