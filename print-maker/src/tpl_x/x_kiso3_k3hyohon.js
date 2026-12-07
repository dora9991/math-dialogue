/* ================================================================
   x_kiso3_k3hyohon.js — 基礎がため 中3：標本調査（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ステップ：① 全数調査と標本調査 ② 母集団・標本・標本の大きさ ③ 標本の割合から全体を推定 ④ 印をつけてもどす（池の魚）
   しあげ（kiso3_hyohon_shiage1・2）は，ステップが使わない「予備」の題材（x:true）から出す。
   ================================================================ */
(() => {
  'use strict';
  const { head } = HS;
  const U = 'kiso3', SUB = 'hyohon';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 標本調査 ';
  const BOX = '$\\anaw$', NUM = '$\\ana$';

  /* 作り方の関数のリストから，同じ問題（k が同じ）が出ないように 1 問ずつ作る。ban：【例】と同じ問題の k */
  const uniq = (makers, ban) => {
    const out = [];
    makers.forEach((m) => { out.push(tryUntil(() => m(), (it) => !out.some((o) => o.k === it.k) && !(ban || []).includes(it.k))); });
    out.forEach((o) => { delete o.k; });
    return out;
  };

  const MK = {};

  /* ---- ① 全数調査と標本調査 ---- */
  MK.kind = (r) => {
    /* t: 全 = 全数調査，標 = 標本調査。why：理由（「ので」の前）。x：しあげだけで使う予備 */
    const POOL = [
      { n: '国勢調査', t: '全', why: '日本に住んでいるすべての人を調べる必要がある' },
      { n: '高校の入学試験', t: '全', why: '受験者全員を調べる必要がある' },
      { n: '運転免許の学科試験', t: '全', why: '受験者全員を調べる必要がある' },
      { n: '学校で行う体力テスト', t: '全', why: '生徒全員を調べる必要がある' },
      { n: '学校で行う視力検査', t: '全', why: '生徒全員を調べる必要がある', x: true },
      { n: 'ある班の 5 人の身長の測定', t: '全', why: '人数が少なく，全員を調べられる', x: true },
      { n: '工場で作った電球の寿命の検査', t: '標', why: '全部調べると使えなくなってしまう', bl: `全部調べると，売る物が${BOX}ので`, bk: 'なくなる' },
      { n: '選挙の出口調査', t: '標', why: '全員に聞くには時間や費用がかかりすぎる', bl: `全員に聞くと${BOX}がかかりすぎるので`, bk: '時間や費用' },
      { n: 'テレビ番組の視聴率の調査', t: '標', why: '全世帯を調べるには時間や費用がかかりすぎる', bl: `全部の世帯に聞くと${BOX}がかかりすぎるので`, bk: '時間や費用' },
      { n: 'ある湖の水質調査', t: '標', why: '湖の水すべてを調べることはできない', x: true },
      { n: '花火の火のつき具合の検査', t: '標', why: '全部調べると使えなくなってしまう', bl: `全部調べると，売る物が${BOX}ので`, bk: 'なくなる' },
      { n: '米の収穫量の予想', t: '標', why: '全部の田を調べるには時間や費用がかかりすぎる', x: true },
      { n: 'ジュースの味の検査', t: '標', why: '全部調べると売る分がなくなってしまう', x: true },
    ];
    const NAME = (it) => (it.t === '全' ? '全数調査' : '標本調査');
    const E = (it) => `【考え方】全部を調べる必要があるなら全数調査。全部調べるとこまる（なくなる・時間や費用がかかりすぎる）なら標本調査。\n${it.n}は，${it.why}ので，${NAME(it)}`;
    const pool = (t, x) => POOL.filter((p) => p.t === t && !!p.x === !!x);
    const mk = (it, kind) => {
      if (kind === 'f1') return { q: `${it.n}は，${it.why}ので，${BOX} 調査。`, a: it.t === '全' ? '全数（全数調査でもよい）' : '標本（標本調査でもよい）', e: E(it), sp: 2, pts: 2, k: it.n };
      if (kind === 'f2') return { q: `${it.n}は，${it.bl}，${BOX} 調査。`, a: `順に ${it.bk}，${it.t === '全' ? '全数' : '標本'}（同じ意味ならよい。「${it.t === '全' ? '全数調査' : '標本調査'}」でもよい）`, e: E(it), sp: 3, pts: 2, k: it.n };
      return { q: `${it.n}は，全数調査と標本調査のどちらで行いますか。`, a: NAME(it), e: E(it), sp: 6, pts: 2, k: it.n };
    };
    /* ステップ：穴うめ① は全数調査，穴うめ② は標本調査（理由も書く）。練習は 2 つずつをまぜる */
    const step = () => {
      const all = r.sample(pool('全', false), 3), smp = r.sample(pool('標', false), 3);
      const order = r.shuffle([all[1], smp[1]]);
      return [mk(all[0], 'f1'), mk(smp[0], 'f2')].concat(order.map((it) => mk(it, 'p')));
    };
    /* しあげ用：予備の題材 */
    const shiage = (n) => { // n 問（全数・標本を同じ数ずつ，まぜる）
      const all = r.sample(pool('全', true), 2), smp = r.sample(pool('標', true), 2);
      return r.shuffle(all.concat(smp)).slice(0, n).map((it) => mk(it, 'p'));
    };
    return { step, shiage };
  };

  /* ---- ② 母集団・標本・標本の大きさ ---- */
  MK.terms = (r) => {
    const SC = [
      { s: 'ある畑でとれたじゃがいも', sh: 'じゃがいも', u: '個' }, { s: 'ある図書館の本', sh: '本', u: '冊' }, { s: 'ある工場で 1 日に作った製品', sh: '製品', u: '個' },
      { s: 'ある町の有権者', sh: '有権者', u: '人' }, { s: 'ある農園のみかん', sh: 'みかん', u: '個' }, { s: 'ある店で売っている卵', sh: '卵', u: '個' },
      { s: 'ある農園のトマト', sh: 'トマト', u: '個', x: true }, { s: 'ある市の中学生', sh: '中学生', u: '人', x: true },
    ];
    /* かたよりのない選び方（good）と，かたよる選び方（bad） */
    const SEL = [
      { sub: '全校生徒の 1 日の読書時間', good: '生徒名簿の番号を，くじびきで選ぶ', bad: '図書委員の生徒だけを選ぶ' },
      { sub: '町の人の好きなスポーツ', good: '住民の名簿から，くじびきで選ぶ', bad: 'サッカー場にいる人だけに聞く' },
      { sub: '全校生徒の通学時間', good: '全校生徒の名簿から，くじびきで選ぶ', bad: '1 年生の生徒だけを選ぶ' },
      { sub: '町の人の 1 年間の読書量', good: '住民の名簿から，くじびきで選ぶ', bad: '図書館にいる人だけに聞く', x: true },
      { sub: '全校生徒の睡眠時間', good: '生徒名簿の番号を，くじびきで選ぶ', bad: '運動部の生徒だけを選ぶ', x: true },
    ];
    const NS = [300, 400, 500, 600, 800, 1000, 1200, 1500, 2000], ns = [20, 25, 30, 50, 60, 80, 100];
    const draw = (sc) => ({ sc, N: r.pick(NS), n: r.pick(ns) });
    const pop = (g) => `${g.sc.s} ${g.N} ${g.sc.u}`;
    const smp = (g) => `選んだ ${g.n} ${g.sc.u}`;
    const sent = (g) => `${pop(g)}の中から，${g.n} ${g.sc.u}を無作為に選んで調べました。`;
    const E = (g, what) => `【考え方】調べたい全体が母集団。その中から選んで調べたものが標本。標本にふくまれる個数が標本の大きさ（単位はつけない）。\n調べたい全体は ${pop(g)} だから，これが母集団。\n${what === 'pop' ? '' : `選んで調べた ${g.n} ${g.sc.u}が標本。標本の大きさは ${g.n}。`}`.replace(/\n$/, '');
    const fill = (g) => ({ q: `${sent(g)}\n母集団は，${BOX}。標本の大きさは，${NUM}。`, a: `順に ${g.sc.sh} ${g.N} ${g.sc.u}（${pop(g)} でもよい），${g.n}`, e: E(g), sp: 3, pts: 2, k: g.sc.s });
    const fill3 = (g) => ({ q: `${sent(g)}\n母集団は，${BOX}。標本は，選んだ ${BOX}。標本の大きさは，${NUM}。`, a: `順に ${g.sc.sh} ${g.N} ${g.sc.u}（${pop(g)} でもよい），${g.n} ${g.sc.u}，${g.n}`, e: E(g), sp: 3, pts: 2, k: g.sc.s });
    const pPop = (g) => ({ q: `${sent(g)}\nこの調査の母集団は何ですか。`, a: `${pop(g)}（${g.sc.sh} ${g.N} ${g.sc.u} でもよい）`, e: E(g, 'pop'), sp: 6, pts: 2, k: g.sc.s });
    const pSize = (g) => ({ q: `${sent(g)}\nこの調査の標本の大きさは何ですか。`, a: String(g.n), e: E(g), sp: 6, pts: 2, k: g.sc.s });
    const pAll = (g) => ({ q: `${sent(g)}\n母集団：${BOX}\n標本：${BOX}\n標本の大きさ：${NUM}`, a: `順に ${g.sc.sh} ${g.N} ${g.sc.u}（${pop(g)} でもよい），${g.n} ${g.sc.u}（${smp(g)} でもよい），${g.n}`, e: E(g), sp: 3, pts: 2, k: g.sc.s });
    const pSel = (s) => () => {
      const left = r.chance(0.5);
      const A = left ? s.good : s.bad, B = left ? s.bad : s.good, ans = left ? 'ア' : 'イ';
      return { q: `${s.sub}を，標本調査で調べます。標本の選び方として適切なものを，ア，イから選びなさい。\nア　${A}\nイ　${B}`, a: ans,
        e: `【考え方】標本は，かたよりが出ないように無作為に選ぶ。\n「${s.good}」は，だれが選ばれるかが決まっていないので，かたよりがない。\n「${s.bad}」は，かたよりが出る。\nよって ${ans}`, sp: 5, pts: 2, k: s.sub };
    };
    const step = () => {
      const g = r.sample(SC.filter((z) => !z.x), 3).map(draw);
      const sel = r.pick(SEL.filter((z) => !z.x));
      return [fill(g[0]), fill3(g[1]), pAll(g[2]), pSel(sel)()];
    };
    const shiage = () => {
      const g = r.sample(SC.filter((z) => z.x), 2).map(draw);
      return [r.pick([pPop, pSize])(g[0]), pAll(g[1]), pSel(r.pick(SEL.filter((z) => z.x)))()];
    };
    return { step, shiage };
  };

  /* ---- ③ 標本の割合から全体を推定（比例式） ---- */
  MK.ratio = (r) => {
    const SC = [
      { th: '黒い碁石', u: '個', q: (N, n, m) => `袋に白と黒の碁石が合わせて ${N} 個。${n} 個取り出すと，黒が ${m} 個。黒い碁石は，およそ何個ですか。` },
      { th: '赤いビーズ', u: '個', q: (N, n, m) => `箱に赤と青のビーズが合わせて ${N} 個。${n} 個取り出すと，赤が ${m} 個。赤いビーズは，およそ何個ですか。` },
      { th: '当たりくじ', u: '本', q: (N, n, m) => `くじが ${N} 本。${n} 本ひくと，当たりが ${m} 本。当たりくじは，およそ何本ですか。` },
      { th: 'いたんだみかん', u: '個', q: (N, n, m) => `みかん ${N} 個の箱から ${n} 個取り出すと，いたんだものが ${m} 個。いたんだみかんは，およそ何個ですか。` },
    ];
    const draw = (sc) => tryUntil(() => {
      const n = r.pick([20, 25, 30, 40, 50, 60]), m = r.int(2, 12), N = r.pick([300, 400, 500, 800, 1000, 1200, 1500, 2000]);
      return { sc, n, m, N, x: (N * m) / n };
    }, (g) => Number.isInteger(g.x) && g.m * 5 <= g.n * 2 && g.x * 2 <= g.N && g.N !== 600);
    const E = (g) => { chkEq(g.n * g.x, g.m * g.N, '比例式'); return `【考え方】標本での割合と全体での割合はほぼ同じと考えて，比例式をつくる。\n全体の${g.sc.th}を $x$ ${g.sc.u}とすると，$${g.n}：${g.m}＝${g.N}：x$\n$${g.n}x=${g.m}\\times ${g.N}=${g.m * g.N}$\n$x=${g.m * g.N}\\div ${g.n}=${g.x}$\nよって およそ ${g.x} ${g.sc.u}`; };
    const ans = (g) => `およそ ${g.x} ${g.sc.u}`;
    const f1 = (g) => ({ q: `${g.sc.q(g.N, g.n, g.m)}\n$${g.n}：${g.m}＝${g.N}：x$ より，$${g.n}x=${g.m}\\times\\ana=\\ana$，$x=\\ana$`, a: `順に ${g.N}，${g.m * g.N}，${g.x}`, e: E(g), sp: 3, pts: 2, k: String(g.x) });
    const f2 = (g) => ({ q: `${g.sc.q(g.N, g.n, g.m)}\n$\\ana：\\ana＝${g.N}：x$ より，$\\ana x=\\ana$，$x=\\ana$`, a: `順に ${g.n}，${g.m}，${g.n}，${g.m * g.N}，${g.x}`, e: E(g), sp: 3, pts: 2, k: String(g.x) });
    const p = (g) => ({ q: g.sc.q(g.N, g.n, g.m), a: ans(g), e: E(g), sp: 15, pts: 2, k: String(g.x) });
    const make = (fs) => { const sc = r.sample(SC, 4); const out = [];
      fs.forEach((f, i) => { out.push(tryUntil(() => f(draw(sc[i % 4])), (it) => !out.some((o) => o.k === it.k) && it.k !== '80')); });
      out.forEach((o) => { delete o.k; }); return out; };
    return { step: () => make([f1, f2, p, p]), shiage: () => make([p]) };
  };

  /* ---- ④ 印をつけてもどす（池の魚） ---- */
  MK.fish = (r) => {
    const PL = [{ p: '池', f: '魚' }, { p: '沼', f: 'コイ' }, { p: '湖', f: '魚' }];
    const draw = () => { const pl = r.pick(PL); return tryUntil(() => {
      const a = r.pick([20, 30, 50, 60, 80, 100, 120]), n = r.pick([20, 25, 30, 40, 50, 60]), m = r.int(2, 12);
      return { pl, a, n, m, x: (a * n) / m };
    }, (g) => Number.isInteger(g.x) && g.m * 5 <= g.n * 2 && g.x >= 100 && g.x <= 1500); };
    const sent = (g) => `${g.pl.p}で ${g.a} 匹に印をつけてもどした。数日後 ${g.n} 匹つかまえると，印つきが ${g.m} 匹。${g.pl.p}の${g.pl.f}はおよそ何匹ですか。`;
    const E = (g) => { chkEq(g.m * g.x, g.a * g.n, '比例式'); return `【考え方】印のついた${g.pl.f}の割合は，つかまえた${g.pl.f}の中でも，${g.pl.p}全体でもほぼ同じと考えて，比例式をつくる。\n${g.pl.p}の${g.pl.f}を $x$ 匹とすると，$${g.n}：${g.m}＝x：${g.a}$\n$${g.m}x=${g.n}\\times ${g.a}=${g.a * g.n}$\n$x=${g.a * g.n}\\div ${g.m}=${g.x}$\nよって およそ ${g.x} 匹`; };
    const f1 = (g) => ({ q: `${sent(g)}\n$${g.n}：${g.m}＝x：${g.a}$ より，$${g.m}x=${g.n}\\times ${g.a}=\\ana$，$x=\\ana$`, a: `順に ${g.a * g.n}，${g.x}`, e: E(g), sp: 3, pts: 2, k: String(g.x) });
    const f2 = (g) => ({ q: `${sent(g)}\n$\\ana：\\ana＝x：${g.a}$ より，$\\ana x=\\ana$，$x=\\ana$`, a: `順に ${g.n}，${g.m}，${g.m}，${g.a * g.n}，${g.x}`, e: E(g), sp: 3, pts: 2, k: String(g.x) });
    const p = (g) => ({ q: sent(g), a: `およそ ${g.x} 匹`, e: E(g), sp: 15, pts: 2, k: String(g.x) });
    const make = (fs) => { const out = [];
      fs.forEach((f) => { out.push(tryUntil(() => f(draw()), (it) => !out.some((o) => o.k === it.k) && it.k !== '200')); });
      out.forEach((o) => { delete o.k; }); return out; };
    return { step: () => make([f1, f2, p, p]), shiage: () => make([p]) };
  };

  /* ================= ステップ ================= */
  T({ id: 'kiso3_hyohon_kind', unit: U, sub: SUB, level: 1, kind: 'block', name: '全数調査と標本調査', kw: KW + '全数調査 標本調査',
    gen(r) {
      return {
        instr: head('調査は，全数調査と標本調査のどちらで行うのがよいか答えましょう。', '全部を調べる必要があるときは全数調査。全部調べるとこまる（なくなる・時間や費用がかかりすぎる）ときは標本調査。',
          '学校の健康診断は，全員を調べる必要があるので，全数調査。\n缶づめの中身の品質検査は，全部調べると売る缶づめがなくなってしまうので，標本調査。'),
        grid: 2, items: MK.kind(r).step(),
      };
    } });

  T({ id: 'kiso3_hyohon_terms', unit: U, sub: SUB, level: 1, kind: 'block', name: '母集団・標本・標本の大きさ', kw: KW + '母集団 標本 標本の大きさ 無作為',
    gen(r) {
      return {
        instr: head('母集団・標本・標本の大きさを答えましょう。', '調べたい全体が母集団。その中から選んで調べたものが標本。標本の個数が標本の大きさ。\nかたよりが出ないように選ぶことを，無作為に選ぶという。',
          'ある町の中学生 900 人の中から，40 人を無作為に選んで調べる。\n母集団：ある町の中学生 900 人　標本：選んだ 40 人　標本の大きさ：40（単位はつけない）\n町の名簿の番号をくじびきで選ぶのは，かたよりがないので適切。野球部の生徒だけを選ぶのは，かたよりが出る。'),
        grid: 2, items: MK.terms(r).step(),
      };
    } });

  T({ id: 'kiso3_hyohon_ratio', unit: U, sub: SUB, level: 1, kind: 'block', name: '標本の割合から全体を推定する', kw: KW + '推定 比例式 割合',
    gen(r) {
      return {
        instr: head('標本の割合から，全体の中の数をおよそ求めましょう。', '標本の割合と全体の割合はほぼ同じ。\n（取り出した数）：（その中の数）＝（全体の数）：（全体の中の数 $x$）をつくる。',
          '袋に白と黒の碁石が合わせて 600 個。30 個取り出すと，黒が 4 個。黒い碁石は，およそ何個か。\n$30：4＝600：x$　$30x=4\\times 600=2400$　$x=2400\\div 30=80$　およそ 80 個'),
        grid: 2, items: MK.ratio(r).step(),
      };
    } });

  T({ id: 'kiso3_hyohon_fish', unit: U, sub: SUB, level: 1, kind: 'block', name: '印をつけてもどす（池の魚の数）', kw: KW + '推定 比例式 印 魚 池',
    gen(r) {
      return {
        instr: head('印をつけてもどす方法で，池の魚の数をおよそ求めましょう。', '印のついた魚の割合は，つかまえた魚の中でも，池全体でもほぼ同じ。\n（つかまえた数）：（その中の印の数）＝ $x$ ：（印をつけた数）をつくる。',
          '池で 40 匹に印をつけてもどした。数日後 30 匹つかまえると，印つきが 6 匹。およそ何匹か。\n$30：6＝x：40$　$6x=30\\times 40=1200$　$x=1200\\div 6=200$　およそ 200 匹'),
        grid: 2, items: MK.fish(r).step(),
      };
    } });

  /* 1 ページにステップ 2 つ（しあげは入らない）。 */
})();
