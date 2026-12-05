/* ================================================================
   中2　確率（追加分）
   すべて自作。どの答えも，同様に確からしい場合を「全部ならべて数えて」求める（樹形図・表と同じ考え）。
   式でも求められるものは，数えた結果と chkEq で照らし合わせる。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('kakuritsu_ex_move', [3, 3, 4]);
  setLvs('kakuritsu_ex_dice_area', [3, 3, 2]);
  setLvs('kakuritsu_ex_box', [2, 2, 3]);

  /* ---- 道具 ---- */
  const U = 'kakuritsu';
  const PROB = '次の確率を求めなさい。';
  const ASK = '次の問いに答えなさい。';
  const DICE_AB = '大小 2 つのさいころを同時に投げ，大きいさいころの出た目の数を $a$，小さいさいころの出た目の数を $b$ とします。';
  const range = (lo, hi) => { const o = []; for (let i = lo; i <= hi; i++) o.push(i); return o; };
  const perms = (arr, k) => { if (k === 0) return [[]]; const o = []; arr.forEach((x, i) => { perms(arr.filter((_, j) => j !== i), k - 1).forEach((p) => o.push([x].concat(p))); }); return o; };
  const combs = (arr, k) => { if (k === 0) return [[]]; if (arr.length < k) return []; const h = arr[0], t = arr.slice(1); return combs(t, k - 1).map((c) => [h].concat(c)).concat(combs(t, k)); };
  const prod = (...ls) => ls.reduce((acc, l) => { const o = []; acc.forEach((a) => l.forEach((x) => o.push(a.concat([x])))); return o; }, [[]]);
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  const dice2 = () => prod(range(1, 6), range(1, 6));
  const kana = ['ア', 'イ', 'ウ', 'エ', 'オ'];
  const ab = (o) => `(${o[0]}，${o[1]})`;
  /* 「全部で N 通り。そのうち k 通り」の答え */
  const ans = (head, k, N, list) => `${head}\nそのうち${list ? ` ${list} の` : ''} ${k} 通り。\nよって ${cPr(k, N)}`;
  /* 数字で始まる語の前にすき間を入れる（「数が 15 の約数」） */
  const sp = (w) => (/^[0-9$]/.test(w) ? ' ' + w : w);
  const people = (n) => 'ABCDEF'.slice(0, n).split('');
  const pj = (arr) => arr.join('，');
  /* 条件に合わない数値のときは作り直す（検算NG だけは作り直さずにそのまま例外にする） */
  const retry = (f) => function (r) { for (let i = 0; i < 400; i++) { try { return f(r); } catch (e) { if (String(e && e.message).indexOf('検算NG') === 0) throw e; } } throw new Error('作り直しても条件に合う数値が見つからない'); };

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 場合の数（全部で何通り） ---- */
  T({ id: 'kakuritsu_x_count', unit: U, level: 1, sub: 'kihon', name: '場合の数（並び方・選び方・出方は全部で何通りか）', kw: '場合の数 樹形図 何通り 並び方 選び方 硬貨 表 裏 2けたの整数',
    instr: ASK, sp: 10, pts: 3,
    gen: retry((r) => {
      const kind = r.pick(['line', 'officer', 'pair', 'coin', 'num', 'coindice']);
      if (kind === 'line') {
        const n = r.pick([3, 4]), ps = people(n), all = perms(ps, n); chkEq(all.length, fact(n), 'line');
        return { q: `${pj(ps)} の ${n} 人が 1 列に並ぶとき，並び方は全部で何通りありますか。`, a: `${all.length} 通り`,
          e: `【考え方】先頭から順に，並べ方が何通りあるかをかけ算で求める（樹形図で考える）。\n先頭は ${n} 通り，2 番目は残りの ${n - 1} 人で ${n - 1} 通り${n === 4 ? '，3 番目は残りの 2 人で 2 通り，最後は 1 通り' : '，最後は 1 通り'}。\n$${range(1, n).reverse().join('\\times ')}=${all.length}$\nよって ${all.length} 通り` };
      }
      if (kind === 'officer') {
        const n = r.pick([4, 5, 6]), ps = people(n), all = perms(ps, 2); chkEq(all.length, n * (n - 1), 'officer');
        const [x, y] = r.pick([['委員長', '副委員長'], ['班長', '副班長'], ['部長', '副部長']]);
        return { q: `${pj(ps)} の ${n} 人の中から，${x}と${y}を 1 人ずつ選ぶとき，選び方は全部で何通りありますか。`, a: `${all.length} 通り`,
          e: `【考え方】${x}→${y}の順に決めると考えて，かけ算で求める（樹形図で考える）。\n${x}の選び方は ${n} 通り。そのそれぞれについて，${y}は残りの ${n - 1} 人から選ぶので ${n - 1} 通り。\n$${n}\\times ${n - 1}=${all.length}$\nよって ${all.length} 通り\n【注意】${x}と${y}は役がちがうので，（A，B）と（B，A）は別の選び方として数える。` };
      }
      if (kind === 'pair') {
        const n = r.pick([4, 5, 6]), ps = people(n), all = combs(ps, 2); chkEq(all.length, (n * (n - 1)) / 2, 'pair');
        return { q: `${pj(ps)} の ${n} 人の中から，2 人の代表を選ぶとき，選び方は全部で何通りありますか。`, a: `${all.length} 通り`,
          e: `【考え方】2 人の組をもれなく書き出す。代表は順序に関係ないので，AB と BA は同じ組である。\nA をふくむ組から順に書くと，${all.map((p) => p.join('')).join('，')}\nよって ${all.length} 通り` };
      }
      if (kind === 'coin') {
        const n = r.pick([3, 4]), cs = ['A', 'B', 'C', 'D'].slice(0, n), all = prod(...cs.map(() => ['表', '裏'])); chkEq(all.length, 2 ** n, 'coin');
        return { q: `${pj(cs)} の ${n} 枚の硬貨を同時に投げるとき，表と裏の出方は全部で何通りありますか。`, a: `${all.length} 通り`,
          e: `【考え方】1 枚ごとに表と裏の 2 通りで，枚数ぶんだけ 2 をかける（樹形図で考える）。\n$${cs.map(() => 2).join('\\times ')}=2^{${n}}=${all.length}$\nよって ${all.length} 通り` };
      }
      if (kind === 'num') {
        const n = r.pick([4, 5]), d = n === 4 ? r.pick([2, 3]) : 2, ds = range(1, n), all = perms(ds, d).map((p) => Number(p.join(''))); chkEq(all.length, d === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), 'num');
        return { q: `${pj(ds)} の数字を 1 つずつ書いた ${n} 枚のカードがあります。このうち ${d} 枚を並べて ${d} けたの整数をつくるとき，整数は全部で何個できますか。`, a: `${all.length} 個`,
          e: `【考え方】上の位から順に，使えるカードの枚数をかけ算で求める（樹形図で考える）。\n${d === 2 ? `十の位は ${n} 通り，一の位は残りの ${n - 1} 枚で ${n - 1} 通り。` : `百の位は ${n} 通り，十の位は残りの ${n - 1} 枚で ${n - 1} 通り，一の位は残りの ${n - 2} 枚で ${n - 2} 通り。`}\n$${d === 2 ? `${n}\\times ${n - 1}` : `${n}\\times ${n - 1}\\times ${n - 2}`}=${all.length}$\nよって ${all.length} 個` };
      }
      const all = prod(['表', '裏'], range(1, 6)); chkEq(all.length, 12, 'coindice');
      return { q: '1 枚の硬貨と 1 つのさいころを同時に投げるとき，硬貨の表・裏とさいころの目の出方は全部で何通りありますか。', a: `${all.length} 通り`,
        e: '【考え方】硬貨の出方それぞれについて，さいころの目の出方を考え，かけ算で求める。\n硬貨は表・裏の 2 通り。そのそれぞれについて，さいころの目は 1〜6 の 6 通り。\n$2\\times 6=12$\nよって 12 通り' };
    }) });

  /* ---- 1 枚のカード・トランプ ---- */
  T({ id: 'kakuritsu_x_card1', unit: U, level: 1, sub: 'kihon', name: 'カード・トランプを 1 枚引く確率', kw: '確率 カード トランプ 1枚 引く 倍数 素数 約数 ハート 絵札',
    instr: PROB, sp: 10, pts: 3,
    gen: retry((r) => {
      if (r.chance(0.5)) {
        const N = r.pick([10, 12, 15, 20]), deck = range(1, N);
        const ev = r.pick([['3 の倍数', (x) => x % 3 === 0], ['4 の倍数', (x) => x % 4 === 0], ['素数', cIsPrime], [`${N} の約数`, (x) => N % x === 0], ['2 けたの数', (x) => x >= 10], ['5 の倍数でない数', (x) => x % 5 !== 0], ['奇数', (x) => x % 2 === 1]]);
        const hit = deck.filter(ev[1]), k = hit.length;
        return { q: `1 から ${N} までの整数を 1 つずつ書いた ${N} 枚のカードがあります。このカードをよくきって 1 枚引くとき，そのカードに書かれた数が${sp(ev[0])}である確率`,
          a: cAn(k, N),
          e: `【考え方】（条件にあうカードの枚数）÷（カードの全部の枚数）で求める。\n引き方は全部で ${N} 通りで，どのカードが引かれることも同様に確からしい。\n${ev[0]}は ${k > 8 ? '' : pj(hit) + ' の '}${k} 枚で，${k} 通り。\nよって ${cPr(k, N)}` };
      }
      const S = ['ハート', 'ダイヤ', 'クラブ', 'スペード'], deck = prod(S, range(1, 13));
      const ev = r.pick([['ハートのカードである', (c) => c[0] === 'ハート'], ['絵札である', (c) => c[1] >= 11], ['ハートの絵札である', (c) => c[0] === 'ハート' && c[1] >= 11], [`${r.int(1, 13)} のカードである`, null], ['スペード以外のカードである', (c) => c[0] !== 'スペード'], ['10 以上のカードである', (c) => c[1] >= 10], ['絵札でないカードである', (c) => c[1] < 11]]);
      if (!ev[1]) { const v = Number(ev[0].split(' ')[0]); ev[1] = (c) => c[1] === v; }
      const k = cCount(deck, ev[1]);
      return { q: `ジョーカーを除く 52 枚のトランプ（ハート，ダイヤ，クラブ，スペードが 1 から 13 まで 1 枚ずつ。11，12，13 を絵札という）をよくきって 1 枚引くとき，${ev[0]}確率`,
        a: cAn(k, 52),
        e: `【考え方】トランプは 4 つのマークが 13 枚ずつで 52 枚。（条件にあうカードの枚数）÷ 52 で求める。\n引き方は全部で 52 通りで，どのカードが引かれることも同様に確からしい。\n${ev[0].replace(/である$/, '')}は ${k} 枚${/^ハートのカード/.test(ev[0]) ? '（ハートは 1〜13 の 13 枚）' : /^絵札である/.test(ev[0]) ? '（11，12，13 の 3 つの数が 4 つのマークにあるから $3\\times 4$）' : /^ハートの絵札/.test(ev[0]) ? '（ハートの 11，12，13 の 3 枚）' : /^スペード以外/.test(ev[0]) ? '（全体からスペード 13 枚をひく）' : /^10 以上/.test(ev[0]) ? '（10，11，12，13 の 4 つの数が 4 つのマークにあるから $4\\times 4$）' : /^絵札でない/.test(ev[0]) ? '（全体から絵札 12 枚をひく）' : '（4 つのマークに 1 枚ずつあるから 4 枚）'}で，${k} 通り。\nよって ${cPr(k, 52)}` };
    }) });

  /* ---- 確率の意味・性質（記号で選ぶ） ---- */
  T({ id: 'kakuritsu_x_meaning', unit: U, level: 1, sub: 'kihon', name: '確率の意味・確率が 0 や 1 になる事がら（選ぶ）', kw: '確率の意味 多数回 割合 近づく 必ず起こる 起こらない 0 1 性質 選択',
    instr: ASK, sp: 6, pts: 4,
    gen: retry((r) => {
      if (r.chance(0.5)) {
        const obj = r.pick(['dice', 'coin', 'bag']);
        let all, f, ev, trial, intro, again;
        if (obj === 'dice') { const v = r.int(1, 6); all = range(1, 6); f = (x) => x === v; ev = `${v} の目が出る`; intro = '1 つのさいころを投げるとき'; trial = 'さいころを'; again = '投げる'; }
        else if (obj === 'coin') { all = ['表', '裏']; f = (x) => x === '表'; ev = '表が出る'; intro = '1 枚の硬貨を投げるとき'; trial = '硬貨を'; again = '投げる'; }
        else { const w = r.int(2, 4); all = ['赤'].concat(range(1, w).map((i) => '白' + i)); f = (x) => x === '赤'; ev = '赤玉が出る'; intro = `赤玉 1 個と白玉 ${w} 個が入った袋から玉を 1 個取り出し，色を調べてから袋にもどすとき`; trial = 'この取り出し方を'; again = 'くり返す'; }
        const p = F(cCount(all, f), all.length); chkEq(p.n, 1, 'meaning'); const d = p.d;
        const many = obj === 'bag' ? 'この取り出し方を多数回くり返すと' : `${trial}投げる回数を多くしていくと`;
        const opts = r.shuffle([
          [true, `${many}，${ev.replace('が出る', 'が出る回数')}の割合は $\\frac{1}{${d}}$ に近づいていく。`, '回数を多くすると割合が確率に近づく，というのが確率の意味だから正しい。'],
          [false, `${trial} ${d} 回${again}と，そのうち 1 回は必ず${ev}。`, `確率 $\\frac{1}{${d}}$ は，${d} 回に 1 回起こると決まっているという意味ではなく，1 回も起こらないことも 2 回以上起こることもある。`],
          [false, `${trial} ${d * 100} 回${again}と，${ev.replace('が出る', 'はちょうど 100 回出る')}。`, `ちょうど 100 回になるとは限らず，100 回に近い回数になると考えられるだけである。`],
          [false, obj === 'dice' ? `さいころを ${d - 1} 回投げて一度も ${ev.replace('が出る', 'が出なかった')}ら，次に投げると必ず${ev}。` : obj === 'coin' ? '硬貨を投げて 3 回続けて裏が出たら，次に投げると必ず表が出る。' : `この取り出し方で ${d - 1} 回続けて白玉が出たら，次は必ず赤玉が出る。`, '1 回ごとの結果は前の結果に関係しないから，次に必ずそうなるとはいえない。'],
        ]);
        const k = opts.findIndex((o) => o[0]);
        return { q: `${intro}，${ev}確率は $\\frac{1}{${d}}$ です。このことの意味として正しいものを，次のア〜エから 1 つ選び，記号で答えなさい。\n${opts.map((o, i) => `${kana[i]}　${o[1]}`).join('\n')}`,
          a: kana[k],
          e: `【考え方】確率は，同じことを多数回くり返したときに，${ev}割合が近づいていく値のことである。\n${opts.map((o, i) => `${kana[i]}：${o[2]}`).join('\n')}\nよって ${kana[k]}` };
      }
      const two = r.chance(0.5), target = r.pick([0, 1]);
      const all = two ? dice2() : range(1, 6), intro = two ? '大小 2 つのさいころを同時に投げるとき' : '1 つのさいころを投げるとき';
      const pool = two
        ? [['出る目の数の和が 13 以上になる', (o) => o[0] + o[1] >= 13], ['出る目の数の和が 2 以上になる', (o) => o[0] + o[1] >= 2], ['出る目の数の積が 36 以下になる', (o) => o[0] * o[1] <= 36], ['大きい方の目の数から小さい方の目の数をひいた差が 6 になる', (o) => Math.abs(o[0] - o[1]) === 6], ['出る目の数の和が 12 以下になる', (o) => o[0] + o[1] <= 12], ['出る目の数の和が 1 になる', (o) => o[0] + o[1] === 1],
          ['出る目の数の和が 7 になる', (o) => o[0] + o[1] === 7], ['同じ目が出る', (o) => o[0] === o[1]], ['出る目の数の積が偶数になる', (o) => (o[0] * o[1]) % 2 === 0], ['出る目の数の和が 10 以上になる', (o) => o[0] + o[1] >= 10], ['大きい方の目の数から小さい方の目の数をひいた差が 1 になる', (o) => Math.abs(o[0] - o[1]) === 1], ['出る目の数の和が 12 になる', (o) => o[0] + o[1] === 12]]
        : [['7 の目が出る', (x) => x === 7], ['0 の目が出る', (x) => x === 0], ['6 以下の目が出る', (x) => x <= 6], ['1 以上の目が出る', (x) => x >= 1], ['1 から 6 までのどれかの目が出る', () => true], ['10 以上の目が出る', (x) => x >= 10],
          ['偶数の目が出る', (x) => x % 2 === 0], ['3 の倍数の目が出る', (x) => x % 3 === 0], ['5 以下の目が出る', (x) => x <= 5], ['素数の目が出る', cIsPrime], ['6 の約数の目が出る', (x) => 6 % x === 0], ['2 以上の目が出る', (x) => x >= 2]];
      const pr = pool.map(([s, f]) => [s, F(cCount(all, f), all.length)]);
      const right = r.pick(pr.filter((x) => x[1].eq(target))), mids = r.sample(pr.filter((x) => x[1].n > 0 && x[1].cmp(1) < 0), 3);
      const opts = r.shuffle([right].concat(mids)), k = opts.indexOf(right);
      chkEq(opts.filter((x) => x[1].eq(target)).length, 1, 'unique');
      return { q: `${intro}，次のア〜エのうち，起こる確率が ${target} であるものを 1 つ選び，記号で答えなさい。\n${opts.map((o, i) => `${kana[i]}　${o[0]}`).join('\n')}`,
        a: kana[k],
        e: `【考え方】${target === 0 ? '決して起こらない事がらの確率は 0' : '必ず起こる事がらの確率は 1'}。それぞれの確率を求めて，${target} になるものを選ぶ。\n${two ? '2 つのさいころの目の出方は全部で $6\\times 6=36$（通り）' : 'さいころの目の出方は全部で 6 通り'}で，どれも同様に確からしい。\n${opts.map((o, i) => `${kana[i]}：確率は $${tx(o[1])}$${o[1].eq(target) ? (target === 0 ? '（起こる場合が 0 通り）' : '（すべての場合で起こる）') : ''}`).join('\n')}\nよって ${kana[k]}` };
    }) });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 1 列に並ぶ順番 ---- */
  T({ id: 'kakuritsu_x_line', unit: U, level: 2, sub: 'iroiro', name: 'くじで順番を決めて 1 列に並ぶ確率', kw: '確率 並び方 1列 順番 先頭 となり合う 両端 樹形図',
    instr: PROB, sp: 14, pts: 4,
    gen: retry((r) => {
      const n = r.pick([3, 4]), ps = people(n), all = perms(ps, n), N = all.length; chkEq(N, fact(n), 'perm');
      const pos = (p, x) => p.indexOf(x);
      const ev = r.pick([
        ['A が先頭になる', (p) => p[0] === 'A'], ['A と B がとなり合う', (p) => Math.abs(pos(p, 'A') - pos(p, 'B')) === 1], ['A が両端のどちらかになる', (p) => p[0] === 'A' || p[n - 1] === 'A'],
        ['A が B より前になる', (p) => pos(p, 'A') < pos(p, 'B')], ['A が先頭で，B が最後になる', (p) => p[0] === 'A' && p[n - 1] === 'B'], ['A と B がとなり合わない', (p) => Math.abs(pos(p, 'A') - pos(p, 'B')) !== 1],
      ].filter((e) => n === 4 || e[0] !== 'A と B がとなり合わない'));
      const hit = all.filter(ev[1]);
      const f1 = fact(n - 1), f2 = fact(n - 2), k = hit.length;
      const how = {
        'A が先頭になる': `A が先頭のとき，残りの ${n - 1} 人の並べ方だから $${f1}$ 通り。`,
        'A と B がとなり合う': `A，B を 1 組と考えると，並べ方は $${f1}$ 通りで，組の中で A，B の順が 2 通りあるから $${f1}\\times 2=${f1 * 2}$（通り）。`,
        'A が両端のどちらかになる': `A が先頭になるのが $${f1}$ 通り，最後になるのも $${f1}$ 通りだから，$${f1}\\times 2=${f1 * 2}$（通り）。`,
        'A が B より前になる': `A が前のときと B が前のときは同じ数だけあるから，$${N}\\div 2=${N / 2}$（通り）。`,
        'A が先頭で，B が最後になる': `残りの ${n - 2} 人の並べ方だから $${f2}$ 通り。`,
        'A と B がとなり合わない': `全体から，となり合う $${f1}\\times 2=${f1 * 2}$（通り）をひいて，$${N}-${f1 * 2}=${k}$（通り）。`,
      }[ev[0]];
      return { q: `${pj(ps)} の ${n} 人が，くじで順番を決めて 1 列に並ぶとき，${ev[0]}確率`, a: cAn(k, N),
        e: `【考え方】並び方を樹形図で数える。全体の並び方は $${range(1, n).reverse().join('\\times ')}=${N}$（通り）で，どれも同様に確からしい。\n${ev[0]}のは，${how}${k <= 8 ? `\n書き出すと ${hit.map((p) => p.join('')).join('，')} の ${k} 通り。` : ''}\nよって ${cPr(k, N)}` };
    }) });

  /* ---- 2 つの袋・箱から 1 個ずつ ---- */
  T({ id: 'kakuritsu_x_two_bags', unit: U, level: 2, sub: 'iroiro', name: '2 つの袋（箱）から 1 個ずつ取り出す確率', kw: '確率 2つの袋 箱 1個ずつ 赤玉 白玉 同じ色 カード 和 積',
    instr: PROB, sp: 14, pts: 4,
    gen: retry((r) => {
      if (r.chance(0.55)) {
        const a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 3), d = r.int(1, 3);
        const bag = (rr, ww, p) => range(1, rr).map((i) => p + '赤' + i).concat(range(1, ww).map((i) => p + '白' + i));
        const A = bag(a, b, 'A'), B = bag(c, d, 'B'), all = prod(A, B), N = all.length, col = (x) => x[1];
        const ev = r.pick([['2 個とも赤玉である', (o) => col(o[0]) === '赤' && col(o[1]) === '赤'], ['2 個が同じ色である', (o) => col(o[0]) === col(o[1])], ['少なくとも 1 個は白玉である', (o) => col(o[0]) === '白' || col(o[1]) === '白'], ['2 個の色がちがう', (o) => col(o[0]) !== col(o[1])]]);
        const k = cCount(all, ev[1]);
        return { q: `袋 A には赤玉が ${a} 個と白玉が ${b} 個，袋 B には赤玉が ${c} 個と白玉が ${d} 個入っています。袋 A，B から玉をそれぞれ 1 個ずつ取り出すとき，${ev[0]}確率`,
          a: cAn(k, N),
          e: `【考え方】袋 A の取り出し方と袋 B の取り出し方の組を数える。玉に番号をつけて区別して考える。\n袋 A は ${a + b} 通り，袋 B は ${c + d} 通りだから，取り出し方は全部で $${a + b}\\times ${c + d}=${N}$（通り）で，どれも同様に確からしい。\n` + ({
            '2 個とも赤玉である': `2 個とも赤玉になるのは，袋 A の赤玉 ${a} 通り×袋 B の赤玉 ${c} 通り$=${k}$ で ${k} 通り。\nよって ${cPr(k, N)}`,
            '2 個が同じ色である': `2 個とも赤玉が $${a}\\times ${c}=${a * c}$（通り），2 個とも白玉が $${b}\\times ${d}=${b * d}$（通り）だから，合わせて ${k} 通り。\nよって ${cPr(k, N)}`,
            '少なくとも 1 個は白玉である': `「少なくとも 1 個は白玉」の反対は「2 個とも赤玉」で，$${a}\\times ${c}=${a * c}$（通り）だから，${N - a * c} 通り。\nよって $1-${cFr(a * c, N)}=${cFr(k, N)}${F(k, N).d === N ? '' : '=' + tx(F(k, N))}$`,
            '2 個の色がちがう': `赤玉と白玉の組は，（A が赤，B が白）$${a}\\times ${d}=${a * d}$（通り）と（A が白，B が赤）$${b}\\times ${c}=${b * c}$（通り）で，合わせて ${k} 通り。\nよって ${cPr(k, N)}`,
          })[ev[0]] };
      }
      const A = range(1, r.pick([3, 4])), B = r.pick([range(1, 3), range(1, 4), range(2, 5), [2, 4, 6], [1, 3, 5, 7]]), all = prod(A, B), N = all.length;
      const ev = r.pick([['2 つの数の和が偶数になる', (o) => (o[0] + o[1]) % 2 === 0], ['2 つの数の積が奇数になる', (o) => (o[0] * o[1]) % 2 === 1], ['箱 A のカードの数が箱 B のカードの数より大きくなる', (o) => o[0] > o[1]], ['2 つの数の和が 5 になる', (o) => o[0] + o[1] === 5], ['2 つの数の積が 6 以上になる', (o) => o[0] * o[1] >= 6]]);
      const hit = all.filter(ev[1]);
      if (hit.length === 0 || hit.length === N) throw new Error('trivial');
      return { q: `箱 A には ${pj(A)} の数字を 1 つずつ書いた ${A.length} 枚のカードが，箱 B には ${pj(B)} の数字を 1 つずつ書いた ${B.length} 枚のカードが入っています。箱 A，B からカードをそれぞれ 1 枚ずつ取り出すとき，${ev[0]}確率`,
        a: cAn(hit.length, N),
        e: `【考え方】（箱 A の数，箱 B の数）の組を，表や樹形図でもれなく数える。\n取り出し方は全部で $${A.length}\\times ${B.length}=${N}$（通り）で，どれも同様に確からしい。\n${hit.length <= 8 ? `（A の数，B の数）で表すと，${ev[0]}のは ${hit.map(ab).join('，')} の ${hit.length} 通り。` : `あてはまらない方を数えるほうが楽である。（A の数，B の数）で表すと，あてはまらないのは ${all.filter((o) => !ev[1](o)).map(ab).join('，')} の ${N - hit.length} 通りだから，$${N}-${N - hit.length}=${hit.length}$（通り）。`}\nよって ${cPr(hit.length, N)}` };
    }) });

  /* ---- どちらが起こりやすいか ---- */
  T({ id: 'kakuritsu_x_compare', unit: U, level: 2, sub: 'iroiro', name: '起こりやすさを確率で比べる', kw: '確率 比べる 起こりやすい 硬貨 さいころ 和 同様に確からしい 説明',
    instr: ASK, sp: 16, pts: 5,
    gen: retry((r) => {
      const kind = r.pick(['coin2', 'coin3', 'dice', 'dice']);
      let all, intro, e1, e2;
      if (kind === 'coin2') { all = prod(['表', '裏'], ['表', '裏']); intro = '2 枚の硬貨を同時に投げるとき'; e1 = ['2 枚とも表が出る', (o) => o[0] === '表' && o[1] === '表']; e2 = ['表と裏が 1 枚ずつ出る', (o) => o[0] !== o[1]]; }
      else if (kind === 'coin3') {
        all = prod(['表', '裏'], ['表', '裏'], ['表', '裏']); intro = '3 枚の硬貨を同時に投げるとき'; const hs = (o) => o.filter((x) => x === '表').length;
        [e1, e2] = r.sample([['3 枚とも同じ面が出る', (o) => hs(o) % 3 === 0], ['表がちょうど 2 枚出る', (o) => hs(o) === 2], ['表がちょうど 1 枚出る', (o) => hs(o) === 1]], 2);
      } else {
        all = dice2(); intro = '大小 2 つのさいころを同時に投げるとき';
        const s1 = r.int(3, 11); let s2; do { s2 = r.int(3, 11); } while (s2 === s1);
        [e1, e2] = r.sample([[`出る目の数の和が ${s1} になる`, (o) => o[0] + o[1] === s1], [`出る目の数の和が ${s2} になる`, (o) => o[0] + o[1] === s2], ['出る目の数の和が偶数になる', (o) => (o[0] + o[1]) % 2 === 0], ['出る目の数の積が偶数になる', (o) => (o[0] * o[1]) % 2 === 0],
          ['同じ目が出る', (o) => o[0] === o[1]], ['大きい方の目の数から小さい方の目の数をひいた差が 2 になる', (o) => Math.abs(o[0] - o[1]) === 2], ['出る目の数の積が 12 以上になる', (o) => o[0] * o[1] >= 12], ['出る目の数の和が 9 以上になる', (o) => o[0] + o[1] >= 9]], 2);
      }
      const k1 = cCount(all, e1[1]), k2 = cCount(all, e2[1]), N = all.length, c = k1 - k2;
      const res = c === 0 ? 'どちらも同じ確率だから，起こりやすさは同じ' : `「${(c > 0 ? e1 : e2)[0]}」方が起こりやすい`;
      return { q: `${intro}，「${e1[0]}」ことと「${e2[0]}」ことでは，どちらが起こりやすいですか。それぞれの確率を求めて答えなさい。ただし，起こりやすさが同じ場合は「同じ」と答えなさい。`,
        a: `${kind === 'dice' ? '目の出方は全部で 36 通り' : `硬貨を区別して考えると，表と裏の出方は全部で ${N} 通り`}。「${e1[0]}」確率は ${cPr(k1, N)}，「${e2[0]}」確率は ${cPr(k2, N)}。${res}`,
        e: `【考え方】それぞれの確率を求めて，大きさを比べる。確率が大きい方が起こりやすい。\n${kind === 'dice' ? '大小 2 つのさいころの目の出方は全部で 36 通り' : `硬貨を区別して考えると，表と裏の出方は全部で ${N} 通り`}で，どれも同様に確からしい。\n「${e1[0]}」のは ${k1} 通りだから，確率は ${cPr(k1, N)}\n「${e2[0]}」のは ${k2} 通りだから，確率は ${cPr(k2, N)}\n${c === 0 ? '2 つの確率は等しい。' : `$${tx(F(Math.max(k1, k2), N))}$ の方が大きい。`}\nよって，${c === 0 ? '起こりやすさは同じ' : `「${(c > 0 ? e1 : e2)[0]}」方が起こりやすい`}${kind === 'coin2' ? '\n【注意】「表と裏が 1 枚ずつ」は（表，裏）と（裏，表）の 2 通りあるので，硬貨を区別して数える。' : ''}` };
    }) });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- 0 をふくむカードで整数をつくる ---- */
  T({ id: 'kakuritsu_x_cards0', unit: U, level: 3, sub: 'ouyou', name: '0 をふくむカードで整数をつくる確率', kw: '確率 カード 0 2けた 3けた 整数 十の位 偶数 倍数 もどさない',
    instr: PROB, sp: 16, pts: 5,
    gen: retry((r) => {
      const n = r.pick([4, 5]), d = n === 4 && r.chance(0.4) ? 3 : 2, ds = range(0, n - 1), all = perms(ds, d), N = all.length;
      chkEq(N, d === 2 ? n * (n - 1) : n * (n - 1) * (n - 2), 'N');
      const val = (p) => Number(p.join('')), ok = (p) => p[0] !== 0;
      const top = d === 2 ? r.pick([20, 30]) : r.pick([200, 300]);
      const ev = r.pick([[`${d} けたの偶数ができる`, (x) => x % 2 === 0], [`${d} けたの奇数ができる`, (x) => x % 2 === 1], [`${d} けたの 3 の倍数ができる`, (x) => x % 3 === 0], [`${d} けたの 5 の倍数ができる`, (x) => x % 5 === 0], [`${top} 以上の ${d} けたの整数ができる`, (x) => x >= top]]);
      const hit = all.filter((p) => ok(p) && ev[1](val(p))).map(val);
      if (!hit.length) throw new Error('none');
      const pl = d === 2 ? '1 枚目を十の位，2 枚目を一の位' : '1 枚目を百の位，2 枚目を十の位，3 枚目を一の位';
      return { q: `${pj(ds)} の数字を 1 つずつ書いた ${n} 枚のカードがあります。このカードをよくきって 1 枚ずつ続けて ${d} 回取り出し，${pl}の数として整数をつくります。ただし，取り出したカードはもとにもどさず，1 枚目に 0 のカードを取り出したときは整数をつくらないものとします。また，1 枚目に 0 を取り出す場合もふくめ，カードの取り出し方はすべて同様に確からしいものとします。${ev[0]}確率`,
        a: cAn(hit.length, N),
        e: `【考え方】取り出し方を樹形図で数える。1 枚目が 0 のときは整数にならないので，条件にあうものからのぞく。\n${ans(`カードの取り出し方は，1 枚目が 0 の場合もふくめて全部で $${d === 2 ? `${n}\\times ${n - 1}` : `${n}\\times ${n - 1}\\times ${n - 2}`}=${N}$（通り）で，どれも同様に確からしい。${hit.length <= 12 ? '' : `\n1 枚目が ${range(1, n - 1).join('，')} のときに分けて数えると，条件にあるものはそれぞれ ${range(1, n - 1).map((f) => hit.filter((v) => Math.floor(v / 10 ** (d - 1)) === f).length).join('，')} 通り。`}`, hit.length, N, hit.length <= 12 ? pj(hit) : '')}` };
    }) });

  /* ---- さいころの目と方程式・一次関数 ---- */
  T({ id: 'kakuritsu_x_dice_eq', unit: U, level: 3, sub: 'ouyou', name: 'さいころの目を係数とする方程式・一次関数', kw: '確率 さいころ 連立方程式 解 整数 一次関数 グラフ 通る 交点 a b',
    instr: DICE_AB + '次の確率を求めなさい。', sp: 16, pts: 5,
    gen: retry((r) => {
      const all = dice2(), kind = r.pick(['sys1', 'sys2', 'sys3', 'lin', 'cross', 'pass']);
      let txt, f;
      const par = {};
      const isI = (v) => F(v).isInt;
      if (kind === 'sys1') { txt = '連立方程式 $\\sys{x+y=a}{x-y=b}$ の解が，$x$，$y$ ともに整数になる'; f = ([a, b]) => { const x = F(a + b, 2), y = F(a - b, 2); chkEq(x.add(y), a); chkEq(x.sub(y), b); return isI(x) && isI(y); }; }
      else if (kind === 'sys2') { txt = '連立方程式 $\\sys{x+y=a}{2x-y=b}$ の解が，$x$，$y$ ともに整数になる'; f = ([a, b]) => { const x = F(a + b, 3), y = F(a).sub(x); chkEq(x.add(y), a); chkEq(x.mul(2).sub(y), b); return isI(x) && isI(y); }; }
      else if (kind === 'sys3') { txt = '連立方程式 $\\sys{x+2y=a}{x-y=b}$ の解が，$x$，$y$ ともに整数になる'; f = ([a, b]) => { const y = F(a - b, 3), x = y.add(b); chkEq(x.add(y.mul(2)), a); chkEq(x.sub(y), b); return isI(x) && isI(y); }; }
      else if (kind === 'lin') { const c = r.int(0, 4); par.c = c; txt = `$x$ についての方程式 $ax-b=${c}$ の解が整数になる`; f = ([a, b]) => { const x = F(b + c, a); chkEq(x.mul(a).sub(b), c); return isI(x); }; }
      else if (kind === 'cross') { const k = r.pick([1, 2]); par.k = k; txt = `2 直線 $y=ax$，$y=-${k === 1 ? '' : k}x+b$ の交点の $x$ 座標が整数になる`; f = ([a, b]) => { const x = F(b, a + k); chkEq(x.mul(a), x.mul(-k).add(b)); return isI(x); }; }
      else { const p = r.pick([1, 2, 3]), q = r.int(p + 3, 6 * p + 3); par.p = p; par.q = q; txt = `一次関数 $y=ax+b$ のグラフが点 $(${p},\\ ${q})$ を通る`; f = ([a, b]) => a * p + b === q; }
      const hit = all.filter(f);
      if (hit.length < 2 || hit.length > 30) throw new Error('range');
      const cond = { sys1: '2 式をたすと $2x=a+b$，ひくと $2y=a-b$ だから，$x=\\frac{a+b}{2}$，$y=\\frac{a-b}{2}$。$a+b$ が偶数（$a$，$b$ の偶奇が同じ）のとき整数になる。',
        sys2: '2 式をたすと $3x=a+b$ だから $x=\\frac{a+b}{3}$，$y=a-x$。$a+b$ が 3 の倍数のとき，$x$，$y$ ともに整数になる。',
        sys3: '1 式目から 2 式目をひくと $3y=a-b$ だから $y=\\frac{a-b}{3}$，$x=y+b$。$a-b$ が 3 の倍数のとき，$x$，$y$ ともに整数になる。',
        lin: `$ax=b${par.c ? `+${par.c}` : ''}$ より $x=\\frac{b${par.c ? `+${par.c}` : ''}}{a}$。これが整数になる組を調べる。`,
        cross: `$ax=-${par.k === 1 ? '' : par.k}x+b$ より $(a+${par.k})x=b$ だから $x=\\frac{b}{a+${par.k}}$。これが整数になる組を調べる。`,
        pass: `点を通るから，$x=${par.p}$，$y=${par.q}$ を代入して $${par.p === 1 ? '' : par.p}a+b=${par.q}$。この式が成り立つ $(a,\\ b)$ を調べる。` }[kind];
      const perA = [1, 2, 3, 4, 5, 6].map((a) => hit.filter((o) => o[0] === a).length);
      return { q: `${txt}確率`, a: cAn(hit.length, 36),
        e: `【考え方】条件を $a$，$b$ の式で表し，あてはまる $(a,\\ b)$ の組を数える。\n${cond}\n$(a,\\ b)$ の組は全部で 36 通りで，どれも同様に確からしい。\n` + (hit.length <= 10 ? `条件にあうのは ${hit.map(ab).join('，')} の ${hit.length} 通り。` : `条件にあうものを $a=1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6$ のときに分けて数えると，${perA.join('，')} 通りで，合わせて ${hit.length} 通り。`) + `\nよって ${cPr(hit.length, 36)}` };
    }) });

  /* ---- 四角形の頂点と対角線の交点から 3 点 ---- */
  T({ id: 'kakuritsu_x_square_pts', unit: U, level: 3, sub: 'ouyou', name: '四角形の頂点と対角線の交点から 3 点を選んでできる三角形', kw: '確率 図形 正方形 長方形 ひし形 対角線 交点 3点 三角形 二等辺 直角 面積 カード',
    instr: ASK, sp: 16, pts: 5,
    gen: retry((r) => {
      const shape = r.pick(['sq', 'rect', 'rh']);
      let V, desc, unitA = null;
      if (shape === 'sq') { const s = r.pick([4, 6]); V = { A: [0, s], B: [0, 0], C: [s, 0], D: [s, s], O: [s / 2, s / 2] }; desc = `1 辺が ${s}cm の正方形 ABCD `; unitA = s; }
      else if (shape === 'rect') { const [w, h] = r.pick([[6, 4], [8, 4]]); V = { A: [0, h], B: [0, 0], C: [w, 0], D: [w, h], O: [w / 2, h / 2] }; desc = `縦 ${h}cm，横 ${w}cm の長方形 ABCD `; unitA = 1; }
      else { V = { A: [0, 3], B: [-4, 0], C: [0, -3], D: [4, 0], O: [0, 0] }; desc = '対角線 AC が 6cm，BD が 8cm のひし形 ABCD '; }
      const all = combs(['A', 'B', 'C', 'D', 'O'], 3), N = all.length; chkEq(N, 10, 'N');
      const d2 = (p, q) => (V[p][0] - V[q][0]) ** 2 + (V[p][1] - V[q][1]) ** 2;
      const cr = ([p, q, s]) => (V[q][0] - V[p][0]) * (V[s][1] - V[p][1]) - (V[q][1] - V[p][1]) * (V[s][0] - V[p][0]);
      const tri = (t) => cr(t) !== 0;
      const iso = (t) => tri(t) && new Set([d2(t[0], t[1]), d2(t[1], t[2]), d2(t[0], t[2])]).size < 3;
      const right = (t) => tri(t) && [0, 1, 2].some((i) => { const v = t[i], a = t[(i + 1) % 3], b = t[(i + 2) % 3]; return (V[a][0] - V[v][0]) * (V[b][0] - V[v][0]) + (V[a][1] - V[v][1]) * (V[b][1] - V[v][1]) === 0; });
      const area = (t) => F(Math.abs(cr(t)), 2);
      const evs = [['三角形ができる', tri], ['二等辺三角形ができる', iso], ['直角三角形ができる', right], ['点 O を頂点とする三角形ができる', (t) => tri(t) && t.includes('O')]];
      if (unitA) { const ar = [...new Set(all.filter(tri).map((t) => area(t).v))]; const X = r.pick(ar); evs.push([`面積が $${tx(F(X))}$ cm² の三角形ができる`, (t) => tri(t) && area(t).eq(X)]); }
      const ev = r.pick(evs.filter((e) => { const k = cCount(all, e[1]); return k > 0 && k < N; }));
      const hit = all.filter(ev[1]);
      const P = ['A', 'B', 'C', 'D'].map((k) => V[k]);
      const objs = [DK.poly(P, ['A', 'B', 'C', 'D'], 'soft', { w: 1.7 }), DK.seg(V.A, V.C, { w: 1.1 }), DK.seg(V.B, V.D, { w: 1.1 }), Object.assign(cPtG(V.O, 'O', [V.A, V.B, V.C, V.D]), { dot: true })];
      const s3 = (t) => t.join('');
      return { q: `右の図のように，${desc}の 4 つの頂点 A，B，C，D と，対角線の交点 O があります。A，B，C，D，O の文字を 1 つずつ書いた 5 枚のカードから同時に 3 枚を取り出し，取り出したカードに書かれた文字の 3 つの点を結ぶとき，${ev[0]}確率を求めなさい。`,
        a: cAn(hit.length, N),
        e: `【考え方】3 点の選び方（組）をすべて書き出して，条件にあうものを数える。同時に取り出すので順序は区別しない。\n3 点の組は ${pj(all.map(s3))} の全部で ${N} 通りで，どれも同様に確からしい。ただし，A，O，C と B，O，D は一直線上にあり，三角形はできない。\n${ev[0].includes('面積') ? '各三角形の面積を（底辺）×（高さ）÷ 2 で求めて調べる。\n' : ev[0].includes('直角') || ev[0].includes('二等辺') ? '各三角形の辺の長さや角を調べる。\n' : ''}${ans('', hit.length, N, pj(hit.map(s3))).replace(/^\n/, '')}`,
        fig: exFit(objs, [], 0.9, 160) };
    }) });

  /* ---- 硬貨の金額 ---- */
  T({ id: 'kakuritsu_x_coin_money', unit: U, level: 3, sub: 'ouyou', name: '表が出た硬貨の金額の合計', kw: '確率 硬貨 500円 100円 50円 10円 金額 合計 以上 樹形図',
    instr: PROB, sp: 16, pts: 5,
    gen: retry((r) => {
      const coins = r.pick([[500, 100, 50, 10], [100, 50, 10, 5], [500, 100, 10, 5], [500, 50, 10, 5]]), n = coins.length;
      const all = prod(...coins.map(() => [1, 0])), N = all.length; chkEq(N, 2 ** n, 'N');
      const sum = (o) => o.reduce((s, h, i) => s + h * coins[i], 0), sums = [...new Set(all.map(sum))].sort((x, y) => x - y);
      const ge = r.chance(0.6), X = r.pick(sums.slice(2, -2)), f = ge ? (o) => sum(o) >= X : (o) => sum(o) <= X;
      const hit = all.filter(f);
      return { q: `${coins.map((c) => c + ' 円').join('，')}の硬貨が 1 枚ずつあります。この ${n} 枚の硬貨を同時に投げるとき，表が出た硬貨の金額の合計が ${X} 円${ge ? '以上' : '以下'}になる確率（表が 1 枚も出ないときは 0 円とする）`,
        a: cAn(hit.length, N),
        e: `【考え方】どの硬貨が表になるかで金額が決まる。表の出方を樹形図で数える。\n表と裏の出方は全部で $${coins.map(() => 2).join('\\times ')}=${N}$（通り）で，どれも同様に確からしい。\n${hit.length <= 8 ? `合計が ${X} 円${ge ? '以上' : '以下'}になるのは，合計が ${hit.map((o) => sum(o) + ' 円').join('，')} になる ${hit.length} 通り。` : `反対の「${X} 円${ge ? '未満' : 'より大きい'}」になるのは，合計が ${all.filter((o) => !f(o)).map((o) => sum(o) + ' 円').join('，')} になる ${N - hit.length} 通りだから，$${N}-${N - hit.length}=${hit.length}$（通り）。`}\nよって ${cPr(hit.length, N)}` };
    }) });

  /* ---- プレゼント交換・席がえ ---- */
  T({ id: 'kakuritsu_x_present', unit: U, level: 3, sub: 'ouyou', name: 'プレゼント交換・席がえ（自分のものに当たらない）', kw: '確率 プレゼント交換 席がえ 自分 樹形図 だれも 1人だけ 並べ方',
    instr: PROB, sp: 18, pts: 5,
    gen: retry((r) => {
      const n = r.pick([3, 4]), ps = people(n), all = perms(range(0, n - 1), n), N = all.length; chkEq(N, fact(n), 'N');
      const own = (p) => p.filter((x, i) => x === i).length;
      const ctx = r.pick(['present', 'seat']);
      const evs = ctx === 'present'
        ? [['だれも自分が持ってきたプレゼントを受け取らない', (p) => own(p) === 0], ['自分が持ってきたプレゼントを受け取る人がちょうど 1 人である', (p) => own(p) === 1], ['少なくとも 1 人は自分が持ってきたプレゼントを受け取る', (p) => own(p) >= 1]]
        : [[`${n} 人ともそれまでとちがう席になる`, (p) => own(p) === 0], ['それまでと同じ席になる人がちょうど 1 人である', (p) => own(p) === 1], ['A さんだけがそれまでと同じ席になる', (p) => own(p) === 1 && p[0] === 0]];
      const ev = r.pick(evs), k = cCount(all, ev[1]);
      const intro = ctx === 'present'
        ? `${pj(ps.map((x) => x + ' さん'))}の ${n} 人が，プレゼントを 1 つずつ持ってきて交換会をします。${n} つのプレゼントを，くじで 1 人 1 つずつ受け取ることにするとき，`
        : `${pj(ps.map((x) => x + ' さん'))}の ${n} 人が，${n} つの席にそれぞれすわっています。くじで ${n} 人の席を決め直すとき，`;
      const nm = (p) => p.map((x) => ps[x]).join('');
      return { q: `${intro}${ev[0]}確率`, a: cAn(k, N),
        e: `【考え方】樹形図をかいて，A さん，B さん，… の順に，${ctx === 'present' ? '受け取るプレゼント' : 'すわる席'}をもれなく数える。${ctx === 'present' ? 'A さんが B さんのプレゼントを受け取る，のように' : 'A さんが B さんの席にすわる，のように'}文字で表し，たとえば ${ps.slice(1).concat(ps[0]).join('')} は，${pj(ps)} の順に ${pj(ps.slice(1).concat(ps[0]))} の${ctx === 'present' ? '持ってきたプレゼント' : '席'}になることを表す。\n${ctx === 'present' ? '受け取り方' : '席の決まり方'}は全部で $${range(1, n).reverse().join('\\times ')}=${N}$（通り）で，どれも同様に確からしい。\n${ev[0]}のは ${all.filter(ev[1]).map(nm).join('，')} の ${k} 通り。\nよって ${cPr(k, N)}` };
    }) });

  /* ---- 硬貨とさいころで得点 ---- */
  T({ id: 'kakuritsu_x_coin_dice', unit: U, level: 2, sub: 'iroiro', name: '硬貨とさいころを同時に投げて得点を決める', kw: '確率 硬貨 さいころ 同時 得点 表 裏 2倍 規則',
    instr: PROB, sp: 16, pts: 5,
    gen: retry((r) => {
      const H = r.pick([['出た目の数の 2 倍', (v) => 2 * v], ['出た目の数に 3 をたした数', (v) => v + 3], ['出た目の数に 6 をたした数', (v) => v + 6]]);
      const Tl = r.pick([['出た目の数', (v) => v], ['出た目の数に 1 をたした数', (v) => v + 1]]);
      const all = prod(['表', '裏'], range(1, 6)), sc = (o) => (o[0] === '表' ? H[1](o[1]) : Tl[1](o[1]));
      const X = r.int(4, 9);
      const ev = r.pick([[`${X} 以上になる`, (o) => sc(o) >= X], ['偶数になる', (o) => sc(o) % 2 === 0], ['3 の倍数になる', (o) => sc(o) % 3 === 0], [`ちょうど ${X} になる`, (o) => sc(o) === X]]);
      const hit = all.filter(ev[1]);
      if (hit.length === 0 || hit.length === 12) throw new Error('trivial');
      return { q: `1 枚の硬貨と 1 つのさいころを同時に投げ，硬貨が表のときは${H[0]}を，裏のときは${Tl[0]}を得点とします。得点が${sp(ev[0])}確率`,
        a: cAn(hit.length, 12),
        e: `【考え方】（硬貨，さいころの目）の組ごとに得点を求めて，条件にあうものを数える。\n硬貨の表・裏とさいころの目の出方は全部で $2\\times 6=12$（通り）で，どれも同様に確からしい。\n表のとき，目が 1〜6 で得点は ${range(1, 6).map(H[1]).join('，')}。裏のとき，目が 1〜6 で得点は ${range(1, 6).map(Tl[1]).join('，')}。\n得点が${sp(ev[0])}のは ${hit.map((o) => `(${o[0]}，${o[1]})`).join('，')} の ${hit.length} 通り。\nよって ${cPr(hit.length, 12)}` };
    }) });

  /* ---- 同時に 3 枚のカード ---- */
  T({ id: 'kakuritsu_x_cards3', unit: U, level: 3, sub: 'ouyou', name: 'カードを同時に 3 枚取り出す確率', kw: '確率 カード 同時に 3枚 和 積 偶数 倍数 連続 組み合わせ',
    instr: PROB, sp: 16, pts: 5,
    gen: retry((r) => {
      const n = r.pick([5, 6]), ds = range(1, n), all = combs(ds, 3), N = all.length; chkEq(N, (n * (n - 1) * (n - 2)) / 6, 'N');
      const S = (c) => c[0] + c[1] + c[2], X = r.int(9, 3 * n - 4);
      const ev = r.pick([['3 つの数の和が偶数になる', (c) => S(c) % 2 === 0], ['3 つの数の和が 3 の倍数になる', (c) => S(c) % 3 === 0], [`3 つの数の和が ${X} 以上になる`, (c) => S(c) >= X], ['3 つの数の積が偶数になる', (c) => (c[0] * c[1] * c[2]) % 2 === 0], ['3 つの数が連続する 3 つの整数になる', (c) => c[1] === c[0] + 1 && c[2] === c[1] + 1], ['3 つの数の積が 3 の倍数になる', (c) => (c[0] * c[1] * c[2]) % 3 === 0]]);
      const hit = all.filter(ev[1]);
      if (hit.length === 0 || hit.length === N) throw new Error('trivial');
      return { q: `${pj(ds)} の数字を 1 つずつ書いた ${n} 枚のカードがあります。このカードをよくきって，同時に 3 枚取り出すとき，${ev[0]}確率`,
        a: cAn(hit.length, N),
        e: `【考え方】同時に取り出すから，順序は区別せず，3 つの数の組をもれなく書き出して数える。\n3 枚の取り出し方は全部で ${N} 通りで，どれも同様に確からしい。\n${hit.length <= 10 ? `${ev[0]}のは ${hit.map((c) => `(${c.join('，')})`).join('，')} の ${hit.length} 通り。` : `起こらない方（${ev[0].replace(/なる$/, 'ならない')}）を数える方が楽である。ならないのは ${all.filter((c) => !ev[1](c)).map((c) => `(${c.join('，')})`).join('，')} の ${N - hit.length} 通りだから，$${N}-${N - hit.length}=${hit.length}$（通り）。`}\nよって ${cPr(hit.length, N)}` };
    }) });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- ゲームの公平さ ---- */
  T({ id: 'kakuritsu_x_big_game', kind: 'block', unit: U, level: 3, sub: 'ouyou', name: 'さいころゲームは公平か（勝つ確率を比べる）', kw: '確率 ゲーム 公平 有利 勝つ 引き分け さいころ ルール 説明',
    gen: retry((r) => {
      if (r.chance(0.5)) {
        const all = dice2(), N = 36, kA = cCount(all, ([a, b]) => a > b), kD = cCount(all, ([a, b]) => a === b);
        const rule = r.pick(['plus', 'draw', 'one']);
        let q3, a3, e3;
        const perA = (f) => range(1, 6).map((a) => range(1, 6).filter((b) => f([a, b])).length).join('，');
        const mk3 = (x, y, wA, wB, fx, fy) => `【考え方】新しいルールで，A さんが勝つ $(a,\\ b)$ と B さんが勝つ $(a,\\ b)$ を $a=1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6$ のときに分けて数え，確率を比べる。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\nA さんが勝つのは ${wA} のとき。$a=1\\sim 6$ で ${perA(fx)} 通りずつで，合わせて ${x} 通り。\nB さんが勝つのは ${wB} のとき。$a=1\\sim 6$ で ${perA(fy)} 通りずつで，合わせて ${y} 通り。\nA さんが勝つ確率は ${cPr(x, N)}，B さんが勝つ確率は ${cPr(y, N)}。\nよって，${x > y ? 'A' : 'B'} さんの方が勝ちやすい`;
        if (rule === 'plus') { const fx = ([a, b]) => a > b + 1, fy = ([a, b]) => b + 1 > a, x = cCount(all, fx), y = cCount(all, fy); q3 = 'B さんだけ，出た目の数に 1 を加えた数で比べることにします。このとき，A さんと B さんのどちらが勝ちやすいですか。それぞれが勝つ確率を求めて答えなさい。'; a3 = `A さん ${cPr(x, N)}，B さん ${cPr(y, N)}。${x > y ? 'A' : 'B'} さんの方が勝ちやすい`; e3 = mk3(x, y, '$a>b+1$', '$b+1>a$', fx, fy); }
        else if (rule === 'draw') { const fx = ([a, b]) => a > b, fy = ([a, b]) => a <= b, x = kA, y = N - kA; q3 = '同じ目が出たときは B さんの勝ちとするルールに変えます。このとき，A さんと B さんのどちらが勝ちやすいですか。それぞれが勝つ確率を求めて答えなさい。'; a3 = `A さん ${cPr(x, N)}，B さん ${cPr(y, N)}。${x > y ? 'A' : 'B'} さんの方が勝ちやすい`; e3 = mk3(x, y, '$a>b$', '$a\\leqq b$（同じ目をふくむ）', fx, fy); }
        else { const v = (z) => (z === 1 ? 7 : z), fx = ([a, b]) => v(a) > b, fy = ([a, b]) => b > v(a), x = cCount(all, fx), y = cCount(all, fy); q3 = 'A さんだけ，1 の目が出たときは 7 として比べることにします。このとき，A さんと B さんのどちらが勝ちやすいですか。それぞれが勝つ確率を求めて答えなさい。'; a3 = `A さん ${cPr(x, N)}，B さん ${cPr(y, N)}。${x > y ? 'A' : 'B'} さんの方が勝ちやすい`; e3 = mk3(x, y, 'A さんの数（1 のときは 7）が $b$ より大きい', '$b$ が A さんの数（1 のときは 7）より大きい', fx, fy); }
        return {
          instr: 'A さんと B さんが，それぞれ 1 つずつさいころを投げ，出た目の数が大きい方を勝ちとするゲームをします。同じ目が出たときは引き分けとします。A さんの出た目の数を $a$，B さんの出た目の数を $b$ として，次の問いに答えなさい。',
          items: [
            { q: 'A さんが勝つ確率を求めなさい。', a: cAn(kA, N), sp: 14, pts: 4, lv: 2,
              e: `【考え方】$(a,\\ b)$ の組を表にして，$a>b$ となる組を数える。\n目の出方は全部で $6\\times 6=36$（通り）で，どれも同様に確からしい。\n$a=1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6$ のとき，$a>b$ となる $b$ は ${range(1, 6).map((a) => a - 1).join('，')} 通りで，合わせて ${kA} 通り。\nよって ${cPr(kA, N)}` },
            { q: '引き分けになる確率を求めなさい。', a: cAn(kD, N), sp: 12, pts: 4, lv: 2,
              e: `【考え方】引き分けは同じ目が出るとき，つまり $a=b$ のとき。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\n同じ目が出るのは (1，1)，(2，2)，(3，3)，(4，4)，(5，5)，(6，6) の ${kD} 通り。\nよって ${cPr(kD, N)}` },
            { q: q3, a: a3, sp: 18, pts: 6, lv: 3, e: e3 },
          ],
        };
      }
      const all = dice2(), N = 36;
      const s = r.int(4, 9), kS = cCount(all, ([a, b]) => a + b <= s);
      const fair = r.pick([['出た目の数の和が偶数', ([a, b]) => (a + b) % 2 === 0, '和が奇数'], ['出た目の数の積が偶数', ([a, b]) => (a * b) % 2 === 0, '積が奇数'], ['出た目の数の和が 3 の倍数', ([a, b]) => (a + b) % 3 === 0, 'それ以外'], ['大きい方の目の数から小さい方の目の数をひいた差が 2 以下', ([a, b]) => Math.abs(a - b) <= 2, 'その差が 3 以上']]);
      const kF = cCount(all, fair[1]), cmp = kF * 2 - N;
      const kind = r.pick(['sum', 'prod', 'diff']), val = { sum: ([a, b]) => a + b, prod: ([a, b]) => a * b, diff: ([a, b]) => Math.abs(a - b) }[kind], nm2 = { sum: '和', prod: '積', diff: '差' }[kind], nmq = kind === 'diff' ? '大きい方の目の数から小さい方の目の数をひいた差（同じ目のときは 0）' : `出た目の数の${nm2}`;
      const cand = [...new Set(all.map(val))].sort((x, y) => x - y), tmin = cand.find((t) => cCount(all, (o) => val(o) <= t) * 2 > N), kt = cCount(all, (o) => val(o) <= tmin);
      const prev = cand[cand.indexOf(tmin) - 1], kp = prev === undefined ? 0 : cCount(all, (o) => val(o) <= prev);
      return {
        instr: '大小 2 つのさいころを同時に 1 回投げ，出た目の数によって A さんと B さんの勝ち負けを決めるゲームをします。',
        items: [
          { q: `出た目の数の和が ${s} 以下なら A さんの勝ち，そうでなければ B さんの勝ちとします。A さんが勝つ確率を求めなさい。`, a: cAn(kS, N), sp: 14, pts: 4, lv: 2,
            e: `【考え方】大小 2 つのさいころの目の和ごとに，目の出方が何通りあるかを表で数えて，たしあわせる。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\n和が ${range(2, s).join('，')} になるのは，それぞれ ${range(2, s).map((t) => 6 - Math.abs(t - 7)).join('，')} 通り。\n合わせて ${kS} 通り。\nよって ${cPr(kS, N)}` },
          { q: `${fair[0]}なら A さんの勝ち，${fair[2]}なら B さんの勝ちとします。このゲームは A さんと B さんにとって公平であるといえますか。確率を使って説明しなさい。`, a: `A さんが勝つ確率は ${cPr(kF, N)}，B さんが勝つ確率は ${cPr(N - kF, N)}。${cmp === 0 ? '2 人の勝つ確率が等しいから，公平であるといえる' : `${cmp > 0 ? 'A' : 'B'} さんの勝つ確率の方が大きいから，公平であるとはいえない`}`, sp: 16, pts: 5, lv: 2,
            e: `【考え方】公平とは，A さんと B さんが勝つ確率が等しいこと。それぞれの確率を求めて比べる。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\nA さんが勝つ（${fair[0]}）のは，大きいさいころの目が 1〜6 のときにそれぞれ ${range(1, 6).map((a) => range(1, 6).filter((b) => fair[1]([a, b])).length).join('，')} 通りで，合わせて ${kF} 通り。確率は ${cPr(kF, N)}\nB さんが勝つのは $36-${kF}=${N - kF}$（通り）で，確率は ${cPr(N - kF, N)}\n${cmp === 0 ? 'よって，2 人の勝つ確率が等しいから，公平であるといえる' : `よって，${cmp > 0 ? 'A' : 'B'} さんの勝つ確率の方が大きいから，公平であるとはいえない`}` },
          { q: `${nmq}が $t$ 以下なら A さんの勝ち，そうでなければ B さんの勝ちとします。A さんが勝つ確率が B さんが勝つ確率より大きくなるような $t$ のうち，もっとも小さい整数を求めなさい。`, a: `$t=${tmin}$`, sp: 16, pts: 6, lv: 3,
            e: `【考え方】A さんが勝つ確率が B さんより大きいのは，A さんが勝つ場合が 36 通りの半分の 18 通りより多いとき。$t$ を小さい方から順に調べる。\n${nm2}は全部で 36 通りのうち，${cand.slice(0, cand.indexOf(tmin) + 1).map((t) => `${t} 以下が ${cCount(all, (o) => val(o) <= t)} 通り`).join('，')}。\n${prev === undefined ? '' : `$t=${prev}$ では ${kp} 通りで 18 通り以下だから，A さんの方が大きくならない。\n`}$t=${tmin}$ で ${kt} 通りとなり，18 通りより多くなる。\nよって $t=${tmin}$` },
        ],
      };
    }) });

  /* ---- 3 人がくじを引く ---- */
  T({ id: 'kakuritsu_x_big_kuji3', kind: 'block', unit: U, level: 3, sub: 'ouyou', name: '3 人が順にくじを引く（引く順番と当たりやすさ）', kw: '確率 くじ 3人 順番 当たり はずれ もどさない 先に引く 有利 樹形図',
    gen: retry((r) => {
      const n = r.pick([4, 5]), k = r.int(1, n === 4 ? 2 : 3), tk = range(1, n), win = (x) => x <= k, all = perms(tk, 3), N = all.length; chkEq(N, n * (n - 1) * (n - 2), 'N');
      const kA = cCount(all, (o) => win(o[0])), kC = cCount(all, (o) => win(o[2])); chkEq(F(kA, N), F(k, n), 'A'); chkEq(F(kC, N), F(k, n), 'C');
      const nw = (o) => o.filter(win).length;
      const ev = r.pick([['3 人のうち 1 人だけが当たる', (o) => nw(o) === 1], ['少なくとも 1 人が当たる', (o) => nw(o) >= 1], ['A さんがはずれて，C さんが当たる', (o) => !win(o[0]) && win(o[2])], ['3 人ともはずれる', (o) => nw(o) === 0], ['A さんと B さんの 2 人がはずれる', (o) => !win(o[0]) && !win(o[1])]]);
      const k3 = cCount(all, ev[1]);
      if (k3 === 0 || k3 === N) throw new Error('trivial');
      const lab = `当たりくじを ${range(1, k).map((i) => '当' + i).join('，')}，はずれくじを ${range(1, n - k).map((i) => 'は' + i).join('，')} と区別すると，3 人の引き方は全部で $${n}\\times ${n - 1}\\times ${n - 2}=${N}$（通り）。`;
      return {
        instr: `${n} 本のうち，当たりが ${k} 本入っているくじがあります。このくじを，A さん，B さん，C さんの 3 人がこの順に 1 本ずつ引きます。ただし，引いたくじはもとにもどさないものとします。`,
        items: [
          { q: 'A さんが当たる確率を求めなさい。', a: cAn(k, n), sp: 12, pts: 4, lv: 2,
            e: `【考え方】A さんは最初に引くから，${n} 本のくじから 1 本を引くと考える。\nA さんの引き方は ${n} 通りで，どれも同様に確からしい。\nそのうち当たりは ${k} 通り。\nよって ${cPr(k, n)}` },
          { q: 'C さんが当たる確率を求めなさい。', a: cAn(kC, N), sp: 24, pts: 5, lv: 3,
            e: `【考え方】くじに番号をつけて区別し，（A さん，B さん，C さん）の引き方を数える。\n${lab}\nC さんが当たりを引くのは ${k} 通り。A さん，B さんは，残りの ${n - 1} 本，${n - 2} 本から順に引くから $${k}\\times ${n - 1}\\times ${n - 2}=${kC}$（通り）。\n${cPr(kC, N)} は A さんが当たる確率 ${cAn(k, n)} と同じで，当たりやすさは引く順番によらない。\nよって ${cPr(kC, N)}` },
          { q: `${ev[0]}確率を求めなさい。`, a: cAn(k3, N), sp: 22, pts: 5, lv: 3,
            e: `【考え方】くじに番号をつけて区別し，3 人の引き方（全部で $${n}\\times ${n - 1}\\times ${n - 2}=${N}$（通り））のうち，条件にあうものを数える。\n当たりが ${k} 本，はずれが ${n - k} 本。\n${{
              '3 人のうち 1 人だけが当たる': `当たる人が A，B，C の 3 通りで，そのそれぞれについて，当たりの引き方が ${k} 通り，残り 2 人のはずれの引き方が $${n - k}\\times ${n - k - 1}$ 通りだから，$3\\times ${k}\\times ${(n - k) * (n - k - 1)}=${k3}$（通り）。`,
              '少なくとも 1 人が当たる': `「3 人ともはずれる」の反対だから，3 人ともはずれる場合は $${n - k}\\times ${n - k - 1}\\times ${n - k - 2}=${N - k3}$（通り）で，$${N}-${N - k3}=${k3}$（通り）。`,
              'A さんがはずれて，C さんが当たる': `A さんのはずれ ${n - k} 通り，C さんの当たり ${k} 通り，B さんは残りの ${n - 2} 本から引くから ${n - 2} 通りで，$${n - k}\\times ${k}\\times ${n - 2}=${k3}$（通り）。`,
              '3 人ともはずれる': `はずれは ${n - k} 本だから，$${n - k}\\times ${n - k - 1}\\times ${n - k - 2}=${k3}$（通り）。`,
              'A さんと B さんの 2 人がはずれる': `A さんのはずれ ${n - k} 通り，B さんのはずれ ${n - k - 1} 通り，C さんは残りの ${n - 2} 本から引くから ${n - 2} 通りで，$${n - k}\\times ${n - k - 1}\\times ${n - 2}=${k3}$（通り）。`,
            }[ev[0]]}\nよって ${cPr(k3, N)}` },
        ],
      };
    }) });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- 玉を加えて確率を決める ---- */
  T({ id: 'kakuritsu_x_add_balls', unit: U, level: 4, sub: 'nyushi', name: '確率が決まった値になるように玉を加える', kw: '入試 確率 袋 玉 加える 何個 同時に 2個 逆に求める',
    instr: ASK, sp: 26, pts: 6,
    gen: retry((r) => {
      const a = r.int(1, 3), b = r.int(1, 3), addW = r.chance(0.5), X = addW ? '白' : '赤';
      const ev = r.pick([['2 個とも白玉', (c1, c2) => c1 === '白' && c2 === '白'], ['赤玉と白玉が 1 個ずつ', (c1, c2) => c1 !== c2], ['2 個とも赤玉', (c1, c2) => c1 === '赤' && c2 === '赤'], ['少なくとも 1 個は赤玉', (c1, c2) => c1 === '赤' || c2 === '赤']]);
      const balls = (m) => range(1, a + (addW ? 0 : m)).map((i) => '赤' + i).concat(range(1, b + (addW ? m : 0)).map((i) => '白' + i));
      const enumP = (m) => { const all = cPairs(balls(m)); return [cCount(all, (p) => ev[1](p[0][0], p[1][0])), all.length]; };
      /* 式（色ごとの組の数）でも求め，30 個までは数えた値と照らし合わせる */
      const formP = (m) => { const R = a + (addW ? 0 : m), W = b + (addW ? m : 0), t = R + W, N = (t * (t - 1)) / 2, rr = (R * (R - 1)) / 2, ww = (W * (W - 1)) / 2, rw = R * W; const k = { '2 個とも白玉': ww, '赤玉と白玉が 1 個ずつ': rw, '2 個とも赤玉': rr, '少なくとも 1 個は赤玉': rr + rw }[ev[0]]; return F(k, N); };
      const m = r.int(1, 7), [k, N] = enumP(m), target = F(k, N);
      for (let j = 0; j <= 30; j++) { const [kj, Nj] = enumP(j); chkEq(F(kj, Nj), formP(j), 'form'); if (j !== m && F(kj, Nj).eq(target)) throw new Error('not unique'); }
      for (let j = 31; j <= 400; j++) if (formP(j).eq(target)) throw new Error('not unique (big)');
      if (target.n === 0 || target.d > 21) throw new Error('ugly');
      const R = a + (addW ? 0 : m), W = b + (addW ? m : 0), tt = R + W;
      const pc = (n) => `$${n}\\times ${n - 1}\\div 2=${(n * (n - 1)) / 2}$`, rwTx = `$${R}\\times ${W}=${R * W}$`;
      const how = { '2 個とも白玉': `${pc(W)} 通り`, '2 個とも赤玉': `${pc(R)} 通り`, '赤玉と白玉が 1 個ずつ': `${rwTx} 通り`, '少なくとも 1 個は赤玉': `（2 個とも赤玉 ${pc(R)} 通り）＋（赤玉と白玉が 1 個ずつ ${rwTx} 通り）で ${k} 通り` }[ev[0]];
      return { q: `袋の中に，赤玉が ${a} 個，白玉が ${b} 個入っています。この袋に${X}玉を何個か加えてよくかき混ぜ，同時に 2 個の玉を取り出すとき，${ev[0]}である確率が $${tx(target)}$ になるようにしたい。${X}玉を何個加えればよいか求めなさい。`,
        a: `${m} 個`,
        e: `【考え方】加える${X}玉の個数を 1 個，2 個，… と順に変えて，${ev[0]}である確率を求め，$${tx(target)}$ になる個数を見つける。\n玉が $t$ 個のとき，同時に 2 個取り出す取り出し方は $t\\times(t-1)\\div 2$ 通り（同じ組を 2 回数えているので 2 でわる）。\n${m > 1 ? `${range(1, m - 1).map((j) => { const [kj, Nj] = enumP(j); return `${j} 個加えると $${tx(F(kj, Nj))}$`; }).join('，')} で，$${tx(target)}$ にならない。\n` : ''}${m} 個加えると，赤玉 ${R} 個，白玉 ${W} 個で合計 ${tt} 個。取り出し方は全部で $${tt}\\times ${tt - 1}\\div 2=${N}$ 通り。\n${ev[0]}であるのは ${how}\nだから，確率は ${cPr(k, N)}\nよって ${m} 個` };
    }) });

  /* ---- 正方形の辺上を動く 2 点と三角形の面積 ---- */
  T({ id: 'kakuritsu_x_square_area', unit: U, level: 4, sub: 'nyushi', name: '正方形の辺上を動く 2 点と三角形（さいころ）', kw: '入試 確率 さいころ 正方形 辺上 動点 三角形 面積 二等辺三角形 cm',
    instr: ASK, sp: 26, pts: 6,
    gen: retry((r) => {
      const s = 3, all = dice2();
      const Pp = (a) => (a <= s ? [0, s - a] : [a - s, 0]), Qp = (b) => (b <= s ? [b, s] : [s, 2 * s - b]), A = [0, s];
      const cr = (o) => { const P = Pp(o[0]), Q = Qp(o[1]); return (P[0] - A[0]) * (Q[1] - A[1]) - (P[1] - A[1]) * (Q[0] - A[0]); };
      const area = (o) => F(Math.abs(cr(o)), 2), d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
      const iso = (o) => { if (cr(o) === 0) return false; const P = Pp(o[0]), Q = Qp(o[1]); return new Set([d2(A, P), d2(A, Q), d2(P, Q)]).size < 3; };
      const X = r.pick([2, 3, 4, F(9, 2)]);
      const ev = r.pick([[`△APQ の面積が $${tx(F(X))}$ cm² 以上になる`, (o) => area(o).cmp(X) >= 0], [`△APQ の面積が $${tx(F(X))}$ cm² になる`, (o) => area(o).eq(X)], ['△APQ が二等辺三角形になる', iso], ['△APQ の面積が正方形 ABCD の面積の $\\frac{1}{2}$ になる', (o) => area(o).eq(F(9, 2))]]);
      const hit = all.filter(ev[1]);
      if (hit.length < 2 || hit.length > 30) throw new Error('range');
      const Bq = [0, 0], C = [s, 0], D = [s, s];
      const objs = [DK.poly([A, Bq, C, D], ['A', 'B', 'C', 'D'], 'soft', { w: 1.7 }), DK.dimAway(Bq, C, `${s}cm`, A, 0.6),
        DK.seg([-0.55, 2.6], [-0.55, 1.2], { arrow: 'end', w: 1.2 }), DK.txt([-1.0, 1.9], 'P', { sz: 13 }), DK.seg([0.4, 3.55], [1.8, 3.55], { arrow: 'end', w: 1.2 }), DK.txt([1.1, 3.95], 'Q', { sz: 13 })];
      return { q: `右の図のような 1 辺が ${s}cm の正方形 ABCD があり，2 点 P，Q は頂点 A にあります。${DICE_AB}点 P は正方形の辺上を A→B→C の向きに $a$ cm，点 Q は辺上を A→D→C の向きに $b$ cm 動きます。このとき，${ev[0]}確率を求めなさい。ただし，2 点 P，Q が同じ点にあるときは，三角形はできないものとします。`,
        a: cAn(hit.length, 36),
        e: `【考え方】$a$，$b$ から点 P，Q の位置を求め，条件にあう $(a,\\ b)$ の組を数える。\n点 P は，$a\\leqq 3$ のとき辺 AB 上（A から $a$ cm），$a>3$ のとき辺 BC 上（B から $a-3$ cm）。点 Q は，$b\\leqq 3$ のとき辺 AD 上（A から $b$ cm），$b>3$ のとき辺 DC 上（D から $b-3$ cm）。\n$(a,\\ b)$ の組は全部で 36 通りで，どれも同様に確からしい。${hit.length <= 12 ? '' : `\n$a=1,\\ 2,\\ 3,\\ 4,\\ 5,\\ 6$ のときに分けて数えると，${range(1, 6).map((a) => hit.filter((o) => o[0] === a).length).join('，')} 通り。`}\n${ev[0]}のは ${hit.length <= 12 ? hit.map(ab).join('，') + ' の ' : ''}${hit.length} 通り。\nよって ${cPr(hit.length, 36)}`,
        fig: exFit(objs, [], 0.8, 170) };
    }) });

  /* ---- カードを裏返す ---- */
  T({ id: 'kakuritsu_x_flip_cards', unit: U, level: 4, sub: 'nyushi', name: 'さいころの目の約数（倍数）のカードを裏返す', kw: '入試 確率 カード 裏返す 約数 倍数 さいころ 2回 操作',
    instr: ASK, sp: 26, pts: 6,
    gen: retry((r) => {
      const div = r.chance(0.6), rel = div ? '約数' : '倍数', cards = range(1, 6), all = dice2();
      const hits = (v, c) => (div ? v % c === 0 : c % v === 0);
      const up = ([a, b]) => cards.filter((c) => !hits(a, c) === !hits(b, c));
      const nums = [...new Set(all.map((o) => up(o).length))], k0 = r.pick(nums), S = r.int(6, 18), c0 = r.int(1, 6);
      const ev = r.pick([[`数字の書かれた面が上になっているカードがちょうど ${k0} 枚になる`, (o) => up(o).length === k0], [`数字の書かれた面が上になっているカードの数の和が ${S} 以上になる`, (o) => up(o).reduce((x, y) => x + y, 0) >= S], [`${c0} のカードが，数字の書かれた面を下にしている`, (o) => !up(o).includes(c0)]]);
      const hit = all.filter(ev[1]);
      if (hit.length < 2 || hit.length > 30) throw new Error('range');
      return { q: `1 から 6 までの数字を 1 つずつ書いた 6 枚のカードが，数字の書かれた面を上にして並べてあります。大小 2 つのさいころを同時に 1 回投げ，まず，大きいさいころの出た目の数の${rel}が書かれたカードをすべて裏返し，次に，小さいさいころの出た目の数の${rel}が書かれたカードをすべて裏返します。このとき，${ev[0]}確率を求めなさい。ただし，2 回裏返したカードは，数字の書かれた面が上にもどるものとします。`,
        a: cAn(hit.length, 36),
        e: `【考え方】カードは，大の目の${rel}と小の目の${rel}の「どちらか一方だけ」にあてはまるとき下向きになり，両方か，どちらにもあてはまらないときは上向きのままである。（大，小）の目ごとに上向きのカードを調べる。\n目の出方は全部で 36 通りで，どれも同様に確からしい。${hit.length <= 12 ? '' : `\n大の目が 1〜6 のときに分けて数えると，${range(1, 6).map((a) => hit.filter((o) => o[0] === a).length).join('，')} 通り。`}\n${ev[0]}のは ${hit.length <= 12 ? hit.map(ab).join('，') + ' の ' : ''}${hit.length} 通り。\nよって ${cPr(hit.length, 36)}` };
    }) });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 座標平面の三角形と格子点 ---- */
  T({ id: 'kakuritsu_x_ex_lattice', kind: 'block', unit: U, level: 4, sub: 'nyushi', name: 'さいころで決まる直角三角形と格子点', kw: '入試 確率 さいころ 座標 直線 傾き 通る 三角形 面積 格子点 内部',
    gen: retry((r) => {
      const all = dice2(), N = 36;
      const k1kind = r.pick(['slope', 'area']), X = r.pick([3, 4, 6, 9]);
      const e1 = k1kind === 'slope' ? ['直線 AB の傾きが $-1$ になる', ([a, b]) => a === b] : [`△OAB の面積が ${X} になる`, ([a, b]) => F(a * b, 2).eq(X)];
      const pq = r.pick([[2, 2], [1, 2], [2, 1], [2, 3], [3, 2], [1, 3], [3, 1], [3, 3]]);
      const on = ([a, b]) => b * pq[0] + a * pq[1] === a * b;
      const inside = ([a, b]) => { let c = 0; for (let x = 1; x < a; x++) for (let y = 1; y < b; y++) if (b * x + a * y < a * b) c++; return c; };
      const k1 = cCount(all, e1[1]), k2 = cCount(all, on);
      if (k1 < 2 || k2 < 2) throw new Error('few');
      const vals = [...new Set(all.map(inside))].filter((v) => { const c = cCount(all, (o) => inside(o) === v); return v >= 1 && c >= 2 && c <= 10; });
      const L = r.pick(vals), geq = r.chance(0.35) && L >= 2, f3 = geq ? (o) => inside(o) >= L : (o) => inside(o) === L, hit3 = all.filter(f3);
      return {
        instr: `${DICE_AB}右の図のような座標平面上に，2 点 A$(a,\\ 0)$，B$(0,\\ b)$ をとります。O は原点とし，座標の 1 目もりを 1 とします。`,
        fig: { t: 'coord', p: { xmin: -0.5, xmax: 7, ymin: -0.5, ymax: 7, cell: 20, pts: [], apts: [] } },
        items: [
          { q: `${e1[0]}確率を求めなさい。`, a: cAn(k1, N), sp: 12, pts: 4, lv: 2,
            e: `【考え方】${k1kind === 'slope' ? '傾きは（$y$ の増加量）÷（$x$ の増加量）で表す。' : '三角形 OAB は直角三角形で，OA を底辺，OB を高さとして面積を求める。'}\n${k1kind === 'slope' ? '2 点 A$(a,\\ 0)$，B$(0,\\ b)$ を通る直線の傾きは $\\frac{b-0}{0-a}=-\\frac{b}{a}$。これが $-1$ になるのは $a=b$ のとき。' : `△OAB の面積は $\\frac{1}{2}\\times a\\times b$ で，これが ${X} になるのは $ab=${2 * X}$ のとき。`}\n${ans('$(a,\\ b)$ の組は全部で 36 通りで，どれも同様に確からしい。', k1, N, all.filter(e1[1]).map(ab).join('，'))}` },
          { q: `直線 AB が点 $(${pq[0]},\\ ${pq[1]})$ を通る確率を求めなさい。`, a: cAn(k2, N), sp: 16, pts: 5, lv: 3,
            e: `【考え方】直線 AB の式を $a$，$b$ で表し，点の座標を代入して成り立つ組を調べる。\n直線 AB は $x$ 切片が $a$，$y$ 切片が $b$ だから，$\\frac{x}{a}+\\frac{y}{b}=1$，つまり $bx+ay=ab$ と表せる。\n$x=${pq[0]}$，$y=${pq[1]}$ を代入すると $${pq[0] === 1 ? '' : pq[0]}b+${pq[1] === 1 ? '' : pq[1]}a=ab$ で，これが成り立つ $(a,\\ b)$ は ${all.filter(on).map(ab).join('，')} の ${k2} 通り。\n全部で 36 通りで，どれも同様に確からしい。\nよって ${cPr(k2, N)}` },
          { q: `△OAB の内部にあり，$x$ 座標，$y$ 座標がともに整数である点が${geq ? ` ${L} 個以上` : `ちょうど ${L} 個`}になる確率を求めなさい。ただし，三角形の辺上の点はふくめないものとします。`,
            a: cAn(hit3.length, N), sp: 20, pts: 6, lv: 4,
            e: `【考え方】$(a,\\ b)$ のそれぞれについて，$x=1,\\ 2,\\ \\cdots$ ごとに，三角形の内部（直線 AB の下側）にある整数の $y$ の個数を数える。内部の点は $x\\geqq 1$，$y\\geqq 1$，$bx+ay<ab$ をみたす。\n${hit3.length <= 8 ? hit3.map(([a, b]) => `$(a,\\ b)=(${a},\\ ${b})$ のとき ${inside([a, b])} 個`).join('，') + '。' : `内部の点の個数が条件にあう $(a,\\ b)$ は ${hit3.map(ab).join('，')}。`}\n${(() => { const [ea, eb] = hit3[0], xs = range(1, ea - 1); return `個数の数え方は，例えば $(a,\\ b)=(${ea},\\ ${eb})$ では $x=${xs.join(',\\ ')}$ のとき $y<\\frac{${eb}(${ea}-x)}{${ea}}$ をみたす整数 $y$ が ${xs.map((x) => { let c = 0; for (let y = 1; eb * x + ea * y < ea * eb; y++) c++; return c; }).join('，')} 個で，合計 ${inside([ea, eb])} 個。`; })()}\n全部で 36 通りで，どれも同様に確からしい。条件にあうのは ${hit3.length} 通り。\nよって ${cPr(hit3.length, N)}` },
        ],
      };
    }) });

  /* ---- 硬貨で階段を上がる ---- */
  T({ id: 'kakuritsu_x_ex_stairs', kind: 'block', unit: U, level: 4, sub: 'nyushi', name: '硬貨の表裏で階段を上がる', kw: '入試 確率 硬貨 階段 表 裏 段 樹形図 止まる 4回',
    gen: retry((r) => {
      const [h, t] = r.pick([[2, 1], [3, 1], [3, 2]]), step = (o) => (o === '表' ? h : t);
      const seq = (n) => prod(...range(1, n).map(() => ['表', '裏'])), pos = (s) => s.reduce((x, o) => x + step(o), 0);
      const all3 = seq(3), all4 = seq(4);
      const xs = [...new Set(all3.map(pos))].filter((v) => cCount(all3, (s) => pos(s) === v) >= 2), x = r.pick(xs), k1 = cCount(all3, (s) => pos(s) === x);
      const ys = [...new Set(all4.map(pos))].filter((v) => { const c = cCount(all4, (s) => pos(s) >= v); return c >= 3 && c <= 13; }), y = r.pick(ys), k2 = cCount(all4, (s) => pos(s) >= y);
      const stops = (s) => { const o = []; let p = 0; s.forEach((c) => { p += step(c); o.push(p); }); return o; };
      const zs = range(3, 4 * h).filter((v) => { const c = cCount(all4, (s) => stops(s).includes(v)); return c >= 3 && c <= 14 && v !== 4 * t && v !== 4 * h; }), z = r.pick(zs), hit3 = all4.filter((s) => stops(s).includes(z)), k3 = hit3.length;
      const top = Math.max(x, y, z) + 1, objs = [];
      const pts = [[0, 0]]; for (let i = 1; i <= top; i++) { pts.push([i - 1, i * 0.6]); pts.push([i, i * 0.6]); }
      objs.push(DK.poly([[-1.2, 0]].concat(pts, [[top, 0]]), [], 'soft', { w: 1.5 }));
      for (let i = 1; i <= top; i++) objs.push(DK.txt([i - 0.5, i * 0.6 + 0.35], String(i), { sz: 10 }));
      objs.push(DK.txt([-0.6, 0.35], '0', { sz: 10 }));
      return {
        instr: `階段の下（0 段目）に A さんがいます。硬貨を 1 枚投げて，表が出たら ${h} 段上がり，裏が出たら ${t} 段上がることにします。右の図の数は，何段目かを表しています（階段はさらに上までつづいています）。`,
        fig: exFit(objs, [], 0.4, 300),
        items: [
          { q: `硬貨を 3 回投げたとき，A さんがちょうど ${x} 段目にいる確率を求めなさい。`, a: cAn(k1, 8), sp: 20, pts: 4, lv: 2,
            e: `【考え方】表が出た回数がわかれば，上がった段数が決まる。樹形図で，表と裏の出方を数える。\n表と裏の出方は全部で $2^{3}=8$（通り）で，どれも同様に確からしい。\n表が $i$ 回，裏が $3-i$ 回のとき，上がる段数は $${h}i+${t === 1 ? '' : t}(3-i)$。${x} 段目になるのは，$i=${range(0, 3).filter((i) => i * h + (3 - i) * t === x).join(',\\ ')}$ のとき。\nそれは ${all3.filter((s) => pos(s) === x).map((s) => s.join('')).join('，')} の ${k1} 通り。\nよって ${cPr(k1, 8)}` },
          { q: `硬貨を 4 回投げたとき，A さんが ${y} 段目以上にいる確率を求めなさい。`, a: cAn(k2, 16), sp: 22, pts: 5, lv: 3,
            e: `【考え方】表が出た回数 $i$ ごとに，いる段を調べる。表と裏の出方は全部で $2^{4}=16$（通り）で，どれも同様に確からしい。\n表が $i$ 回のときにいる段は，${range(0, 4).map((i) => `$i=${i}$ で ${i * h + (4 - i) * t} 段目（${cCount(all4, (s) => s.filter((o) => o === '表').length === i)} 通り）`).join('，')}。\n${y} 段目以上になるのは $i=${range(0, 4).filter((i) => i * h + (4 - i) * t >= y).join(',\\ ')}$ のとき。\n通り数を合わせて ${k2} 通り。\nよって ${cPr(k2, 16)}` },
          { q: `硬貨を 4 回投げる間に，A さんが ${z} 段目に止まることがある確率を求めなさい。ただし，4 回投げ終わったときに ${z} 段目にいる場合もふくめます。`, a: cAn(k3, 16), sp: 20, pts: 6, lv: 4,
            e: `【考え方】1 回投げるごとに，いる段をたどって，${z} 段目を通るかどうかを調べる。\n表と裏の出方は全部で 16 通りで，どれも同様に確からしい。\n${z} 段目に止まることがあるのは，${hit3.map((s) => `${s.join('')}（${stops(s).join('→')}）`).join('，')} の ${k3} 通り。\nよって ${cPr(k3, 16)}` },
        ],
      };
    }) });

  /* ---- 正六角形の頂点を動く 2 点 ---- */
  T({ id: 'kakuritsu_x_ex_hex_move', kind: 'block', unit: U, level: 4, sub: 'nyushi', name: '正六角形の頂点を動く 2 点と三角形', kw: '入試 確率 さいころ 正六角形 頂点 移動 時計回り 三角形 直角三角形 二等辺 正三角形',
    gen: retry((r) => {
      const n = 6, V = 'ABCDEF'.split(''), cw = r.chance(0.6), all = dice2(), N = 36;
      const P = ([a]) => a % n, Q = ([, b]) => (cw ? ((-b % n) + n) % n : b % n);
      const xy = (i) => G2.pr([0, 0], 1, 90 + 60 * i), d2 = (i, j) => { const p = xy(i), q = xy(j); return (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2; };
      const tri = (o) => P(o) !== 0 && Q(o) !== 0 && P(o) !== Q(o);
      const sides = (o) => [d2(0, P(o)), d2(0, Q(o)), d2(P(o), Q(o))].sort((x, y) => x - y);
      const eq = (x, y) => Math.abs(x - y) < 1e-9;
      const right = (o) => { if (!tri(o)) return false; const s = sides(o); return eq(s[0] + s[1], s[2]); };
      const iso = (o) => { if (!tri(o)) return false; const s = sides(o); return eq(s[0], s[1]) || eq(s[1], s[2]); };
      const equi = (o) => { if (!tri(o)) return false; const s = sides(o); return eq(s[0], s[2]); };
      const e1 = r.pick([['2 点 P，Q が同じ頂点にある', (o) => P(o) === Q(o)], ['線分 PQ が正六角形の辺になる', (o) => (P(o) - Q(o) + n) % n === 1 || (Q(o) - P(o) + n) % n === 1]]);
      const e3 = r.pick([['直角三角形', right], ['二等辺三角形（正三角形もふくむ）', iso], ['正三角形', equi]]);
      const k1 = cCount(all, e1[1]), h2 = all.filter(tri), h3 = all.filter(e3[1]);
      if (k1 < 1 || h3.length < 2) throw new Error('few');
      const Pt = V.map((_, i) => xy(i).map((v) => v * 2.4));
      const objs = [DK.poly(Pt, V, 'soft', { w: 1.6 }), DK.pt(Pt[0], '', 'n', { dot: true })];
      const dir = cw ? '時計回り（A→F→E→…）' : '反時計回り（A→B→C→…）';
      return {
        instr: `右の図のように，正六角形 ABCDEF があり，2 点 P，Q は頂点 A にあります。大小 2 つのさいころを同時に 1 回投げ，点 P は大きいさいころの出た目の数だけ反時計回り（A→B→C→…）に，点 Q は小さいさいころの出た目の数だけ${dir}に，それぞれ頂点から頂点へ移動させます。`,
        fig: exFit(objs, [], 1, 170),
        items: [
          { q: `${e1[0]}確率を求めなさい。`, a: cAn(k1, N), sp: 14, pts: 4, lv: 2,
            e: `【考え方】大の目の数 $a$ だけ P が，小の目の数 $b$ だけ Q が動くから，（大，小）の目ごとに P，Q の位置を調べる。\n頂点は 6 個で，6 進むと A にもどる。P は $a$ を 6 でわった余りで決まり（余り 0 は A，1 は B，…），Q も $b$ を 6 でわった余りで，${cw ? 'A→F→E→… の向き' : 'A→B→C→… の向き'}に決まる。\n${ans('目の出方は全部で 36 通りで，どれも同様に確からしい。', k1, N, '（大，小）の目で表すと ' + all.filter(e1[1]).map(ab).join('，'))}` },
          { q: '3 点 A，P，Q を結んで三角形ができる確率を求めなさい。', a: cAn(h2.length, N), sp: 14, pts: 5, lv: 3,
            e: `【考え方】3 点が A と異なり，P と Q も異なる点のとき三角形ができる。できない場合を数えて，全体からひく。\n目の出方は全部で 36 通りで，どれも同様に確からしい。\nP が A にある（大の目が 6）か，Q が A にある（小の目が 6）のは，$6+6-1=11$（通り）。\nそれ以外で P と Q が同じ頂点にあるのは ${cCount(all, (o) => P(o) === Q(o) && P(o) !== 0)} 通り。\n三角形ができないのは合わせて ${N - h2.length} 通りだから，三角形ができるのは $${N}-${N - h2.length}=${h2.length}$（通り）。\nよって ${cPr(h2.length, N)}` },
          { q: `3 点 A，P，Q を結んでできる三角形が${e3[0]}になる確率を求めなさい。`, a: cAn(h3.length, N), sp: 20, pts: 6, lv: 4,
            e: `【考え方】正六角形の頂点の位置から，三角形の辺の長さや角を調べて，形ごとに分ける。\n${ans('目の出方は全部で 36 通りで，どれも同様に確からしい。三角形ができる P，Q の位置ごとに形を調べる。', h3.length, N, '（大，小）の目で表すと ' + h3.map(ab).join('，'))}` },
        ],
      };
    }) });
})();

/* ---- 応用・入試プリント用の追加（小単元：確率の求め方） ---- */
(() => {
  'use strict';
  const U = 'kakuritsu', Q = '次の問いに答えなさい。';
  const kana = ['ア', 'イ', 'ウ', 'エ', 'オ'];
  const range = (lo, hi) => { const o = []; for (let i = lo; i <= hi; i++) o.push(i); return o; };
  const pj = (a) => a.join('，');
  const sp = (w) => (/^[0-9$]/.test(w) ? ' ' + w : w);
  const retry = (f) => function (r) { for (let i = 0; i < 600; i++) { try { return f(r); } catch (e) { if (String(e && e.message).indexOf('検算NG') === 0) throw e; } } throw new Error('作り直しても条件に合う数値が見つからない'); };
  const h2 = (h) => (h / 100).toFixed(2);          /* 100 分の h → 「0.40」（表の相対度数） */
  const hd = (h) => decStr(F(h, 100));             /* 100 分の h → 「0.4」（式の中） */
  /* Ax+By=C の 1 本（係数を最大公約数でわる） */
  const linTx = (A, B, C) => { const g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1; return `${polyTx([[A / g, 'x'], [B / g, 'y']])}=${C / g}`; };

  /* ================================================================
     応用（level 3）
     ================================================================ */

  /* ---- 条件の重なりを数える（1 枚のカード） ---- */
  T({ id: 'kakuritsu_x_g_cardcond', unit: U, level: 2, sub: 'kihon', name: 'カードを 1 枚引く確率（条件の重なりを正しく数える）',
    kw: '確率 カード 1枚 倍数 でもない 両方 素数 約数 奇数 重なり 起こらない確率 応用', instr: Q, sp: 26, pts: 5,
    gen: retry((r) => {
      const N = r.pick([20, 24, 25, 30, 36, 40, 50]), deck = range(1, N), M = (a) => Math.floor(N / a);
      const kind = r.pick(['neither', 'neither', 'either', 'butnot', 'butnot', 'oddnp', 'primeor', 'odddiv']);
      let txt, f, k, why;
      if (kind === 'neither' || kind === 'either' || kind === 'butnot') {
        const [a, b] = r.pick(kind === 'butnot' ? [[2, 3], [3, 2], [3, 4], [4, 3], [4, 6], [6, 4], [2, 5], [5, 2], [3, 5], [6, 9], [4, 10]] : [[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [4, 10], [6, 8], [2, 7], [3, 7], [6, 9]]);
        const L = lcm(a, b), A = M(a), B = M(b), C = M(L);
        if (kind === 'neither') {
          txt = `${a} の倍数でも ${b} の倍数でもない`; f = (x) => x % a !== 0 && x % b !== 0; k = N - (A + B - C);
          why = `${a} の倍数は ${A} 枚，${b} の倍数は ${B} 枚，その両方にあてはまる ${L} の倍数は ${C} 枚だから，${a} の倍数か ${b} の倍数であるカードは $${A}+${B}-${C}=${A + B - C}$（枚）。どちらの倍数でもないカードは $${N}-${A + B - C}=${k}$（枚）。`;
        } else if (kind === 'either') {
          txt = `${a} の倍数か ${b} の倍数である`; f = (x) => x % a === 0 || x % b === 0; k = A + B - C;
          why = `${a} の倍数は ${A} 枚，${b} の倍数は ${B} 枚。このうち ${L} の倍数の ${C} 枚は両方に数えているから，$${A}+${B}-${C}=${k}$（枚）。`;
        } else {
          txt = `${a} の倍数であるが，${b} の倍数ではない`; f = (x) => x % a === 0 && x % b !== 0; k = A - C;
          why = `${a} の倍数は ${A} 枚。そのうち ${b} の倍数でもあるもの（${L} の倍数）は ${C} 枚だから，$${A}-${C}=${k}$（枚）。`;
        }
      } else if (kind === 'oddnp') {
        const od = deck.filter((x) => x % 2 === 1), op = od.filter(cIsPrime);
        txt = '奇数であるが，素数ではない'; f = (x) => x % 2 === 1 && !cIsPrime(x); k = od.length - op.length;
        why = `奇数は ${od.length} 枚。そのうち素数は ${pj(op)} の ${op.length} 枚（1 は素数ではない）だから，$${od.length}-${op.length}=${k}$（枚）。`;
      } else if (kind === 'primeor') {
        const a = r.pick([3, 4, 5, 6]), pr = deck.filter(cIsPrime), A = M(a), C = pr.filter((x) => x % a === 0).length;
        txt = `素数か ${a} の倍数である`; f = (x) => cIsPrime(x) || x % a === 0; k = pr.length + A - C;
        why = `素数は ${pj(pr)} の ${pr.length} 枚，${a} の倍数は ${A} 枚。${C ? `両方にあてはまるのは ${a} の 1 枚だから，$${pr.length}+${A}-1=${k}$（枚）。` : `両方にあてはまる数はないから，$${pr.length}+${A}=${k}$（枚）。`}`;
      } else {
        const D = deck.filter((x) => N % x === 0), O = D.filter((x) => x % 2 === 1);
        txt = `奇数で，しかも ${N} の約数である`; f = (x) => x % 2 === 1 && N % x === 0; k = O.length;
        why = `${N} の約数は ${pj(D)} の ${D.length} 枚で，そのうち奇数は ${pj(O)} の ${k} 枚。`;
      }
      chkEq(cCount(deck, f), k, 'cardcond ' + kind);
      if (k <= 0 || k >= N) throw new Error('trivial');
      return { q: `1 から ${N} までの整数を 1 つずつ書いた ${N} 枚のカードがあります。このカードをよくきって 1 枚引くとき，引いたカードに書かれた数が${sp(txt)}確率を求めなさい。`,
        a: cAn(k, N),
        e: `【考え方】条件にあうカードの枚数を，重なりに気をつけて数える。\n引き方は全部で ${N} 通りで，どのカードを引くことも同様に確からしい。\n${why}\nよって ${cPr(k, N)}${kind === 'either' || kind === 'neither' ? '\n【注意】両方にあてはまるカードは 2 回数えてしまうので，1 回分ひく。' : ''}` };
    }) });

  /* ---- 確率の意味・同様に確からしいか（正しいものをすべて選ぶ） ---- */
  T({ id: 'kakuritsu_x_g_truefalse', unit: U, level: 3, sub: 'kihon', name: '確率の意味・同様に確からしいか（正しいものをすべて選ぶ）',
    kw: '確率の意味 同様に確からしい 正誤 すべて選ぶ 必ず 画びょう 王冠 起こらない確率 0 1 応用', instr: Q, sp: 10, pts: 5, aw: 60,
    gen: retry((r) => {
      const v = r.int(1, 6);
      const pool = [
        () => { const m = r.pick([100, 200, 300, 500]); chkEq(F(m, 6 * m), F(1, 6), 'dice'); return ['dice', `1 つのさいころを ${6 * m} 回投げると，${v} の目はおよそ ${m} 回出ると考えられる。`, true, '']; },
        () => ['must', `1 つのさいころを 6 回投げると，${v} の目は必ず 1 回出る。`, false, `${v} の目が 1 回も出ないことや 2 回以上出ることもある`],
        () => { const d = r.int(3, 8); return ['must', `起こる確率が $\\frac{1}{${d}}$ である事がらは，${d} 回くり返すと必ず 1 回起こる。`, false, `${d} 回くり返しても 1 回も起こらないことや 2 回以上起こることもある`]; },
        () => { const k = r.int(3, 5); return ['coin', `1 枚の硬貨を投げたところ ${k} 回続けて表が出たので，次に投げると裏が出る確率は $\\frac{1}{2}$ より大きい。`, false, '前の結果に関係なく，裏が出る確率は $\\frac{1}{2}$']; },
        () => { const [o, c, e] = r.pick([['画びょう', '上向きと下向き', '上向きになる'], ['びんの王冠', '表が上と裏が上', '表が上になる']]); return ['eq', `${o}を投げるとき，止まり方は${c}の 2 通りだから，${e}確率は $\\frac{1}{2}$ である。`, false, `${c}は同様に確からしいとはいえない`]; },
        () => ['fair', '正しく作られたさいころを投げるとき，1 から 6 までのどの目が出ることも同様に確からしい。', true, ''],
        () => { const [a, b] = tryUntil(() => [r.int(2, 7), r.int(2, 7)], ([x, y]) => x !== y); return ['ball', `赤玉 ${a} 個と白玉 ${b} 個が入った袋から玉を 1 個取り出すとき，出る玉の色は赤と白の 2 通りだから，赤玉が出る確率は $\\frac{1}{2}$ である。`, false, `赤玉が出る確率は ${cPr(a, a + b)}`]; },
        () => {
          const [a, b] = tryUntil(() => [r.int(2, 7), r.int(2, 7)], ([x, y]) => x !== y);
          const balls = range(1, a).map(() => '赤').concat(range(1, b).map(() => '白')), right = F(cCount(balls, (c) => c !== '赤'), balls.length);
          const shown = r.chance(0.5) ? right : F(a, a + b), ok = shown.eq(right);
          return ['ball', `赤玉 ${a} 個と白玉 ${b} 個が入った袋から玉を 1 個取り出すとき，赤玉が出ない確率は $${tx(shown)}$ である。`, ok, ok ? '' : `赤玉が出ない確率は $1-${tx(F(a, a + b))}=${tx(right)}$`, `$1-${tx(F(a, a + b))}=${tx(right)}$`];
        },
        () => ['range', 'どんな事がらでも，それが起こる確率を $p$ とすると，$p$ の値の範囲は $0\\leqq p\\leqq 1$ である。', true, ''],
        () => { const N = r.pick([1000, 2000, 4000, 5000]), h = r.pick(range(30, 42).concat(range(58, 70))), c = (h * N) / 100; chkEq(F(c, N), F(h, 100), 'exp'); return ['exp', `ある画びょうを ${N} 回投げたところ，上向きになったのは ${c} 回だった。このことから，この画びょうが上向きになる確率はおよそ ${hd(h)} と考えられる。`, true, '']; },
        () => { const n = r.int(9, 16), ev = cCount(range(1, n), (x) => x % 2 === 0), od = n - ev; return ['card', `1 から ${n} までの整数を 1 つずつ書いた ${n} 枚のカードから 1 枚引くとき，偶数を引く確率と奇数を引く確率は等しい。`, ev === od, ev === od ? '' : `偶数は ${ev} 枚，奇数は ${od} 枚で，確率は等しくない`]; },
        () => {
          const e = r.pick([['3 の倍数の目', (x) => x % 3 === 0], ['5 以上の目', (x) => x >= 5], ['6 の約数の目', (x) => 6 % x === 0], ['1 の目', (x) => x === 1], ['4 以上の目', (x) => x >= 4]]);
          const k = cCount(range(1, 6), e[1]), right = F(6 - k, 6), shown = r.chance(0.5) ? right : F(k, 6), ok = shown.eq(right);
          return ['not', `1 つのさいころを投げるとき，${e[0]}が出ない確率は $${tx(shown)}$ である。`, ok, ok ? '' : `${e[0]}が出ない確率は $1-${tx(F(k, 6))}=${tx(right)}$`, `$1-${tx(F(k, 6))}=${tx(right)}$`];
        },
        () => (r.chance(0.5) ? ['zero', '決して起こらない事がらの確率は 0 である。', true, ''] : ['zero', '必ず起こる事がらの確率は 0 である。', false, '必ず起こる事がらの確率は 1']),
      ];
      const used = new Set(), st = [];
      for (const g of r.shuffle(pool)) { if (st.length >= 5) break; const s = g(); if (used.has(s[0])) continue; used.add(s[0]); st.push(s); }
      const nT = st.filter((s) => s[2]).length;
      if (nT < 1 || nT > 3) throw new Error('mix');
      const tr = st.map((s, i) => (s[2] ? kana[i] : null)).filter(Boolean), fl = st.map((s, i) => (s[2] ? null : `${kana[i]}：${s[3]}`)).filter(Boolean);
      return { q: `確率について述べた次のア〜オのうち，正しいものをすべて選び，記号で答えなさい。\n${st.map((s, i) => `${kana[i]}　${s[1]}`).join('\n')}`,
        a: pj(tr),
        e: `【考え方】確率の意味（多数回くり返したときの割合に近づく値）と，同様に確からしいかどうか，確率の性質（$0\\leqq p\\leqq 1$，起こらない確率は $1-p$）にあてはめて，1 つずつ調べる。\n${st.map((s, i) => `${kana[i]}：${s[2] ? '正しい。' + ({ dice: 'この確率は $\\frac{1}{6}$ だから，回数を多くするとその割合に近づく。', fair: '正しく作られたさいころは，どの目も同様に確からしい。', range: '確率は 0 以上 1 以下の数である。', exp: '多数回の実験の相対度数から，確率がおよそいくつかを見積もることができる。', card: '偶数と奇数は同じ枚数だから，確率は等しい。', not: `起こらない確率は 1 からひいて求められ，${s[4]} で正しい。`, ball: `起こらない確率は 1 からひいて求められ，${s[4]} で正しい。`, zero: '決して起こらない事がらの確率は 0 である。' }[s[0]] || '') : '誤り。' + s[3] + '。'}`).join('\n')}\nよって ${pj(tr)}` };
    }) });

  /* ---- 投げる実験の相対度数と確率（大問） ---- */
  T({ id: 'kakuritsu_x_g_exper', kind: 'block', unit: U, level: 3, sub: 'kihon', name: '投げる実験の相対度数と確率（同様に確からしいか・およその回数）',
    kw: '確率 相対度数 実験 多数回 画びょう 王冠 紙コップ いびつなさいころ 同様に確からしい 説明 およそ何回 応用',
    gen: retry((r) => {
      const S = r.pick([
        { obj: '画びょう', set: 'ある画びょうを投げて，針を上にして止まる（上向きになる）回数を調べる実験をしました。', head: '上向きの回数（回）', ev: '上向きになる', claim: '画びょうの止まり方は上向きと下向きの 2 通りだから', eqT: '上向きと下向きは', base: F(1, 2), ps: range(30, 42).concat(range(58, 70)) },
        { obj: '王冠', set: 'あるびんの王冠を投げて，模様のある面が上になる回数を調べる実験をしました。', head: '模様の面が上の回数（回）', ev: '模様の面が上になる', claim: '王冠の止まり方は模様の面が上か下かの 2 通りだから', eqT: '模様の面が上になることと下になることは', base: F(1, 2), ps: range(30, 42).concat(range(58, 70)) },
        { obj: '紙コップ', set: 'ある紙コップを投げて，横にたおれて止まる（横向きになる）回数を調べる実験をしました。', head: '横向きの回数（回）', ev: '横向きになる', claim: '紙コップの止まり方は上向き・下向き・横向きの 3 通りだから', eqT: '上向き・下向き・横向きの 3 通りの止まり方は', base: F(1, 3), ps: range(55, 75) },
        { obj: 'さいころ', set: '形がいびつなさいころを投げて，1 の目が出る回数を調べる実験をしました。', head: '1 の目の回数（回）', ev: '1 の目が出る', claim: 'さいころの目は 1 から 6 までの 6 通りだから', eqT: '1 から 6 までの目の出方は', base: F(1, 6), ps: range(8, 11).concat(range(22, 30)) },
      ]);
      const ph = r.pick(S.ps), ns = [100, 200, 500, 1000, 2000], sg = () => r.pick([-1, 1]);
      const hs = [ph + sg() * r.int(4, 8), ph + sg() * r.int(2, 4), ph + sg() * r.int(1, 2), ph + sg(), ph];
      const cs = hs.map((h, i) => (h * ns[i]) / 100);
      cs.forEach((c, i) => { if (!Number.isInteger(c) || c <= 0 || c >= ns[i]) throw new Error('bad'); if (i && (c < cs[i - 1] || c - cs[i - 1] > ns[i] - ns[i - 1])) throw new Error('not cumulative'); });
      cs.forEach((c, i) => chkEq(F(c, ns[i]), F(hs[i], 100), 'rel'));
      const rows = [['投げた回数（回）'].concat(ns.map(String)), [S.head].concat(cs.map(String)), ['相対度数'].concat(hs.slice(0, 4).map(h2), ['（ア）'])];
      const M = r.pick([300, 500, 600, 800, 1500, 2500, 3000, 4000]), C = (ph * M) / 100;
      chkEq(F(ph, 100).mul(M), C, 'est');
      if (!Number.isInteger(C)) throw new Error('C');
      const fwd = r.chance(0.5);
      const evP = S.ev.replace(/る$/, 'った').replace(/出った$/, '出た');
      const q3 = fwd ? `この${S.obj}を ${M} 回投げるとき，${S.ev}のはおよそ何回と考えられますか。表の（ア）の値を${sp(S.ev)}確率と考えて求めなさい。`
        : `この${S.obj}を何回か投げたところ，${evP}のは ${C} 回でした。投げた回数はおよそ何回と考えられますか。表の（ア）の値を${sp(S.ev)}確率と考えて求めなさい。`;
      const a3 = fwd ? `およそ ${C} 回` : `およそ ${M} 回`;
      const e3 = fwd ? `【考え方】（ア）の値 ${h2(ph)} を確率と考えて，（投げる回数）×（確率）で，${S.ev}回数を求める。\n$${M}\\times ${hd(ph)}=${C}$\nよって，およそ ${C} 回` : `【考え方】（ア）の値 ${h2(ph)} を確率と考えて，（投げた回数）×（確率）が ${C} 回になることを式にする。\n投げた回数を $x$ 回とすると，$${hd(ph)}x=${C}$\n両辺を ${hd(ph)} でわって $x=${M}$\nよって，およそ ${M} 回`;
      return {
        instr: `${S.set}下の表は，その結果をまとめたものです。表の回数は，それまでに投げた回数の合計です。`,
        fig: { t: 'table', p: { rows }, al: 'c' },
        items: [
          { q: '表の（ア）にあてはまる数を，小数で求めなさい。', a: h2(ph), sp: 12, pts: 4, lv: 2,
            e: `【考え方】相対度数は（${evP}回数）÷（投げた回数）で求める。\n表から，投げた回数が 2000 回のとき，${S.head.replace(/（回）$/, '')}は ${cs[4]} 回。\n$${cs[4]}\\div 2000=${hd(ph)}$\nよって ${h2(ph)}` },
          { q: `A さんは，「${S.claim}，${S.ev}確率は $${tx(S.base)}$ である」と考えました。この考えが正しくない理由を，表の結果をもとに説明しなさい。`,
            e: `【考え方】多数回くり返した実験の相対度数は，確率に近づく。この考えが成り立つには「同様に確からしい」ことが必要なので，それが成り立つかを調べる。\n${S.claim}，${S.ev}確率を $${tx(S.base)}$ としているが，${S.eqT}同様に確からしいとはいえない。\n表では，投げる回数が多くなるにつれて，相対度数が ${h2(ph)} に近づいている。\nだから，${S.ev}確率はおよそ ${h2(ph)} と考えられ，$${tx(S.base)}$ とはいえない。`,
            a: `${S.eqT}同様に確からしいとはいえないから。表から，投げる回数が多くなると${sp(S.ev)}相対度数は ${h2(ph)} に近づいていくので，${S.ev}確率はおよそ ${h2(ph)} と考えられ，$${tx(S.base)}$ とはいえない。`, sp: 34, pts: 5, lv: 3 },
          { q: q3, a: a3, sp: 20, pts: 5, lv: 3, e: e3 },
        ],
      };
    }) });

  /* ================================================================
     入試（level 4）
     ================================================================ */

  /* ---- 2 つの確率の条件から袋の玉の個数を求める ---- */
  T({ id: 'kakuritsu_x_exg_bag2cond', unit: U, level: 4, sub: 'nyushi', name: '2 つの確率の条件から袋の玉の個数を求める（1 個取り出す）',
    kw: '入試 確率 袋 玉 個数 逆に求める 加える 取り除く 青玉 連立方程式 1個', instr: Q, sp: 34, pts: 6,
    gen: retry((r) => {
      const kind = r.pick(['addW', 'addR', 'remR', 'blue']);
      const x = r.int(2, 18), y = r.int(2, 18), k = r.int(1, 12), c = r.int(2, 9);
      const story = (X, Y) => {
        if (kind === 'blue') return [F(X, X + Y + c), F(Y, X + Y + c)];
        const p = F(X, X + Y);
        if (kind === 'addW') return [p, F(X, X + Y + k)];
        if (kind === 'addR') return [p, F(X + k, X + Y + k)];
        if (X - k < 1) return null;
        return [p, F(X - k, X + Y - k)];
      };
      const pq = story(x, y);
      if (!pq) throw new Error('rem');
      const [p, q] = pq;
      if (p.eq(q) || p.d > 12 || q.d > 12) throw new Error('ugly');
      const tot = kind === 'blue' ? x + y + c : x + y;
      if (p.d >= tot) throw new Error('trivial');
      /* 1〜150 個を全部調べて，同じ 2 つの確率になる組がただ 1 つか */
      const sols = [];
      for (let X = 1; X <= 150; X++) for (let Y = 1; Y <= 150; Y++) { const s = story(X, Y); if (s && s[0].eq(p) && s[1].eq(q)) sols.push([X, Y]); }
      if (sols.length !== 1) throw new Error('not unique');
      chkEq(sols[0][0], x, 'x'); chkEq(sols[0][1], y, 'y');
      let e1, e2, L1, L2, txt, ask = 'はじめに袋に入っていた赤玉と白玉の個数を，それぞれ求めなさい。';
      if (kind === 'blue') {
        L1 = [p.d - p.n, -p.n, p.n * c]; L2 = [-q.n, q.d - q.n, q.n * c];
        e1 = `\\frac{x}{x+y+${c}}=${tx(p)}`; e2 = `\\frac{y}{x+y+${c}}=${tx(q)}`;
        txt = `袋の中に赤玉，白玉，青玉が入っていて，青玉は ${c} 個です。この袋から玉を 1 個取り出すとき，赤玉が出る確率は $${tx(p)}$，白玉が出る確率は $${tx(q)}$ です。`;
        ask = '袋に入っている赤玉と白玉の個数を，それぞれ求めなさい。';
      } else {
        L1 = [p.d - p.n, -p.n, 0]; e1 = `\\frac{x}{x+y}=${tx(p)}`;
        const head = `袋の中に赤玉と白玉が入っていて，この袋から玉を 1 個取り出すとき，赤玉が出る確率は $${tx(p)}$ です。`;
        if (kind === 'addW') { L2 = [q.d - q.n, -q.n, q.n * k]; e2 = `\\frac{x}{x+y+${k}}=${tx(q)}`; txt = `${head}この袋に白玉を ${k} 個加えてよくかき混ぜてから玉を 1 個取り出すとき，赤玉が出る確率は $${tx(q)}$ になります。`; }
        else if (kind === 'addR') { L2 = [q.d - q.n, -q.n, (q.n - q.d) * k]; e2 = `\\frac{x+${k}}{x+y+${k}}=${tx(q)}`; txt = `${head}この袋に赤玉を ${k} 個加えてよくかき混ぜてから玉を 1 個取り出すとき，赤玉が出る確率は $${tx(q)}$ になります。`; }
        else { L2 = [q.d - q.n, -q.n, (q.d - q.n) * k]; e2 = `\\frac{x-${k}}{x+y-${k}}=${tx(q)}`; txt = `${head}この袋から赤玉だけを ${k} 個取り除き，残りの玉をよくかき混ぜてから 1 個取り出すとき，赤玉が出る確率は $${tx(q)}$ になります。`; }
      }
      [L1, L2].forEach((L, i) => chkEq(L[0] * x + L[1] * y, L[2], 'eq' + i));
      return { q: `${txt}${ask}`,
        a: `赤玉 ${x} 個，白玉 ${y} 個`,
        e: `【考え方】玉の個数を文字でおき，確率（求める玉の数）÷（玉の総数）を 2 通りに表して，連立方程式をつくる。\n${kind === 'blue' ? '赤玉を $x$ 個，白玉を $y$ 個とすると，玉は全部で $x+y+' + c + '$ 個だから' : '赤玉を $x$ 個，白玉を $y$ 個とすると'}\n$${e1}$，$${e2}$\n分母をはらって整理すると $\\sys{${linTx(...L1)}}{${linTx(...L2)}}$\nこれを解いて $x=${x}$，$y=${y}$\nよって 赤玉 ${x} 個，白玉 ${y} 個` };
    }) });

  /* ---- 確率の値からカードの枚数 n を求める ---- */
  T({ id: 'kakuritsu_x_exg_cardn', unit: U, level: 4, sub: 'nyushi', name: '確率の値からカードの枚数 n をすべて求める（約数・素数）',
    kw: '入試 確率 カード n枚 約数 素数 場合分け すべて求める 逆に求める', instr: Q, sp: 34, pts: 6,
    gen: retry((r) => {
      const isDiv = r.chance(0.6), m = r.pick([12, 16, 18, 20, 24, 28, 30, 36]), UB = r.pick([20, 25, 30]);
      const D = range(1, m).filter((d) => m % d === 0), nD = D.length;
      const cnt = isDiv ? (n) => D.filter((x) => x <= n).length : (n) => range(1, n).filter(cIsPrime).length;
      const NMAX = isDiv ? 400 : UB, map = new Map();
      for (let n = 2; n <= NMAX; n++) { const f = F(cnt(n), n); if (f.n === 0 || f.eq(1)) continue; const key = f.n + '/' + f.d; if (!map.has(key)) map.set(key, [f, []]); map.get(key)[1].push(n); }
      const cands = [...map.values()].filter(([f, ns]) => ns.length <= 3 && f.d <= 15 && Math.max(...ns) <= 100 && Math.min(...ns) >= 5 && (isDiv ? Math.max(...ns) >= m && f.v > nD / NMAX : true));
      const multi = cands.filter(([, ns]) => ns.length >= 2), pool = multi.length && r.chance(0.7) ? multi : cands;
      if (!pool.length) throw new Error('none');
      const [p, sol] = r.pick(pool);
      /* 別の数え方：1 から n までを 1 枚ずつ調べる */
      const brute = []; for (let n = 2; n <= NMAX; n++) { let k = 0; for (let x = 1; x <= n; x++) if (isDiv ? m % x === 0 : cIsPrime(x)) k++; if (F(k, n).eq(p)) brute.push(n); }
      chkEq(brute.length, sol.length, 'cardn count'); brute.forEach((n, i) => chkEq(n, sol[i], 'cardn'));
      const nTx = `$n=${sol.join(',\\ ')}$`, lst = (ns) => ns.map((n) => `$n=${n}$ のとき ${cnt(n)} 枚で $\\frac{${cnt(n)}}{${n}}${n === p.d ? '' : '=' + tx(p)}$`).join('，');
      if (isDiv) {
        /* 約数の枚数が k 枚で一定になる範囲ごとに n=k/p を調べる */
        const rg = range(1, nD).map((k) => { const nk = F(k).div(p), lo = Math.max(D[k - 1], 2), hi = k < nD ? D[k] : Infinity; return { k, nk, lo, hi, ok: nk.d === 1 && nk.n >= lo && nk.n < hi }; });
        { const got = rg.filter((z) => z.ok).map((z) => z.nk.n); chkEq(got.length, sol.length, 'cardn ranges'); got.forEach((v, i) => chkEq(v, sol[i], 'cardn ranges')); }
        const rgTx = (z) => (z.hi === Infinity ? `$n\\geqq ${z.lo}$` : `$${z.lo}\\leqq n<${z.hi}$`);
        return { q: `1 から $n$ までの整数を 1 つずつ書いた $n$ 枚のカードがあります。ただし，$n$ は 2 以上の整数とします。このカードをよくきって 1 枚引くとき，引いたカードに書かれた数が ${m} の約数である確率が $${tx(p)}$ になるような $n$ の値を，すべて求めなさい。`,
          a: nTx,
          e: `【考え方】$n$ が ${m} 以上か未満かで，${m} の約数のカードの枚数がどうなるかを場合分けして考える。\n${m} の約数は ${pj(D)} の ${nD} 個。\n$n$ が約数の値をこえるたびに，約数のカードが 1 枚ずつふえる。約数のカードが $k$ 枚の範囲では $\\frac{k}{n}=${tx(p)}$ より $n=${p.n === 1 ? p.d : `\\frac{${p.d}}{${p.n}}`}k$\n${rg.filter((z) => z.ok).map((z) => `${z.k} 枚（${rgTx(z)}）では $n=${z.nk.n}$`).join('，')}\nほかの $k$ では，$n$ が整数にならないか，その範囲に入らないから適さない。\nよって ${nTx}` };
      }
      const pr = range(1, UB).filter(cIsPrime);
      return { q: `1 から $n$ までの整数を 1 つずつ書いた $n$ 枚のカードがあります。ただし，$n$ は 2 以上 ${UB} 以下の整数とします。このカードをよくきって 1 枚引くとき，引いたカードに書かれた数が素数である確率が $${tx(p)}$ になるような $n$ の値を，すべて求めなさい。`,
        a: nTx,
        e: `【考え方】$n$ 以下の素数の枚数を，$n=2$ から順に調べて，確率が $${tx(p)}$ になる $n$ を見つける。\n${UB} 以下の素数は ${pj(pr)}。\n${lst(sol)}。\nほかの $n$ では，$n$ 以下の素数の枚数と $n$ から求めた確率が $${tx(p)}$ にならない。\nよって ${nTx}` };
    }) });

  /* ---- 面の数字がかたよった 2 種類のさいころ ---- */
  T({ id: 'kakuritsu_x_exg_specdice', unit: U, level: 3, sub: 'kihon', name: '面の数字がかたよったさいころ（どちらを選ぶと勝ちやすいか）',
    kw: '入試 確率 特別なさいころ 面の数字 1回 選ぶ 有利 勝ちやすい k以上 場合分け', instr: Q, sp: 30, pts: 6,
    gen: retry((r) => {
      const mk = () => range(1, 6).map(() => r.int(1, 8)).sort((a, b) => a - b);
      const A = mk(), B = r.chance(0.25) ? range(1, 6) : mk();
      if (A.join() === B.join() || A.join() === '1,2,3,4,5,6' || new Set(A).size < 3 || new Set(B).size < 3) throw new Error('dull');
      const KM = Math.max(...A, ...B), ks = range(2, KM);
      const ge = (dz, k) => cCount(dz, (x) => x >= k), lt = (dz, k) => cCount(dz, (x) => x < k);
      ks.forEach((k) => { chkEq(ge(A, k), 6 - lt(A, k), 'A'); chkEq(ge(B, k), 6 - lt(B, k), 'B'); });
      const aW = ks.filter((k) => ge(A, k) > ge(B, k)), bW = ks.filter((k) => ge(B, k) > ge(A, k)), eqK = ks.filter((k) => ge(A, k) === ge(B, k));
      if (!aW.length || !bW.length) throw new Error('one-sided');
      const kind = r.pick(['A', 'B', 'eq']), ansK = { A: aW, B: bW, eq: eqK }[kind];
      if (!ansK.length || ansK.length > 4) throw new Error('size');
      const ask = kind === 'eq' ? 'A，B のどちらを選んでも勝つ確率が等しくなるような $k$ の値を，すべて求めなさい。'
        : `さいころ ${kind} を選んだほうが，さいころ ${kind === 'A' ? 'B' : 'A'} を選ぶよりも勝つ確率が大きくなるような $k$ の値を，すべて求めなさい。`;
      const nm = (z) => (z.join() === '1,2,3,4,5,6' ? 'ふつうのさいころと同じ 1，2，3，4，5，6' : pj(z));
      return { q: `2 つのさいころ A，B があり，さいころ A の 6 つの面には ${pj(A)}，さいころ B の 6 つの面には ${nm(B)} の数が 1 つずつ書かれています。どちらのさいころも，どの面が出ることも同様に確からしいものとします。A，B のどちらか一方のさいころを選んで 1 回だけ投げ，出た目の数が $k$ 以上であれば勝ちとするゲームをします。ただし，$k$ は 2 以上 ${KM} 以下の整数とします。${ask}`,
        a: `$k=${ansK.join(',\\ ')}$`,
        e: `【考え方】どの面が出ることも同様に確からしいから，勝つ確率は（$k$ 以上の数が書かれた面の数）÷ 6。$k$ ごとに A，B の面の数を数えて比べる。\n${ks.map((k) => `$k=${k}$ のとき A は ${ge(A, k)} 面，B は ${ge(B, k)} 面`).join('，')}。\n${kind === 'eq' ? '面の数が等しい' : `さいころ ${kind} の面の数の方が多い`}のは，$k=${ansK.join(',\\ ')}$ のとき。\nよって $k=${ansK.join(',\\ ')}$` };
    }) });
})();
