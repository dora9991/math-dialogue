/* ================================================================
   x_fuku_wariai.js — 小学校の復習：割合・比（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'fuku', SUB = 'wariai';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 小学校 復習 割合 比 ';
  /* 百分率 p ％ を小数の文字に（35 → '0.35'） */
  const dc = (p) => decStr(F(p, 100));
  const pc = (p) => `${p}\\%`;
  const M = (s) => `$${s}$`;

  /* ---- ステップ：割合を求める（くらべる量 ÷ もとにする量） ---- */
  T({ id: 'fuku_wariai_kurabe', unit: U, sub: SUB, level: 1, kind: 'block', name: '割合を求める（くらべる量÷もとにする量）', kw: KW + '割合 くらべる量 もとにする量 小数',
    gen(r) {
      const CT = [
        Object.assign((A, B) => `学年の人数は ${M(B)} 人で，そのうち ${M(A)} 人が自転車で通学しています。自転車で通学している人の割合を求めましょう。`, { w: (B) => `学年の ${B} 人が全体なので，もとにする量は ${B} 人。` }),
        Object.assign((A, B) => `${M(B)} 問のテストで，${M(A)} 問正解しました。正解した問題の割合を求めましょう。`, { w: (B) => `テストの ${B} 問が全体なので，もとにする量は ${B} 問。` }),
        Object.assign((A, B) => `シュートを ${M(B)} 本打って，${M(A)} 本入りました。入った本数の割合を求めましょう。`, { w: (B) => `打った ${B} 本が全体なので，もとにする量は ${B} 本。` }),
        Object.assign((A, B) => `${M(B)} 個のあめのうち，${M(A)} 個がレモン味です。レモン味のあめの割合を求めましょう。`, { w: (B) => `あめ全部の ${B} 個が全体なので，もとにする量は ${B} 個。` }),
        Object.assign((A, B) => `${M(B)} 人の学年で，${M(A)} 人がバスで遠足に出かけました。バスで出かけた人の割合を求めましょう。`, { w: (B) => `学年の ${B} 人が全体なので，もとにする量は ${B} 人。` }),
      ];
      const mk = () => tryUntil(() => { const B = r.pick([20, 25, 40, 50, 80, 100, 200]), p = r.int(2, 18) * 5; return { B, p, A: (B * p) / 100 }; },
        (z) => (z.B * z.p) % 100 === 0 && z.A >= 1 && !(z.A === 10 && z.B === 40));
      const e = (z, c) => `【考え方】${c.w(z.B)}くらべる量は ${z.A}。\n割合＝くらべる量÷もとにする量 だから，${M(`${z.A}\\div ${z.B}=${dc(z.p)}`)}`;
      const fill1 = (z, c) => ({ q: `${c(z.A, z.B)}\n式：${M(`${z.A}\\div\\ana=\\ana`)}`, a: seq(z.B, dc(z.p)), e: e(z, c), sp: 2, pts: 3 });
      const fill2 = (z, c) => ({ q: `${c(z.A, z.B)}\n式：${M(`${z.A}\\div ${z.B}=\\ana`)}`, a: seq(dc(z.p)), e: e(z, c), sp: 2, pts: 3 });
      const prac = (z, c) => ({ q: c(z.A, z.B), a: M(dc(z.p)), e: e(z, c), sp: 4, pts: 2 });
      const cs = r.shuffle(CT).slice(0, 5);
      const zs = tryUntil(() => [mk(), mk(), mk(), mk(), mk()], (v) => new Set(v.map((z) => z.A + '/' + z.B)).size === 5 && new Set(v.map((z) => z.p)).size === 5);
      zs.forEach((z) => chkEq(F(z.A, z.B), F(z.p, 100), 'kurabe'));
      return {
        instr: head('割合を求めましょう。答えは小数で書きます。', '割合＝くらべる量÷もとにする量。「〜のうち」「〜の」にあたる全体が，もとにする量。', `$40$ 人のクラスで，めがねの人が $10$ 人。もとにする量は $40$ 人，くらべる量は $10$ 人。　$10\\div 40=0.25$`),
        grid: 1,
        items: [fill2(zs[0], cs[0]), fill1(zs[1], cs[1]), prac(zs[2], cs[2]), prac(zs[3], cs[3]), prac(zs[4], cs[4])],
      };
    } });

  /* ---- ステップ：百分率・歩合と小数 ---- */
  T({ id: 'fuku_wariai_hyaku', unit: U, sub: SUB, level: 1, kind: 'block', name: '百分率・歩合と小数', kw: KW + '百分率 パーセント 歩合 割 分 小数',
    gen(r) {
      const mkP = () => tryUntil(() => r.int(11, 99), (p) => p % 10 !== 0 && p !== 27 && p !== 35);
      const ps = tryUntil(() => [mkP(), mkP(), mkP(), mkP(), mkP()], (v) => new Set(v).size === 5);
      const t = tryUntil(() => r.int(2, 9), (x) => x !== 3);
      const toPc = (p) => ({ q: M(`${dc(p)}=\\ana\\%`), a: M(p), e: `【考え方】割合 ${dc(p)} を百分率にする。小数点を右に 2 つ動かして，％をつける。\n${M(`${dc(p)}=${pc(p)}`)}`, sp: 6, pts: 2 });
      const toDec = (p) => ({ q: M(`${pc(p)}=\\ana`), a: M(dc(p)), e: `【考え方】百分率を割合にする。小数点を左に 2 つ動かして，％をとる。\n${M(`${pc(p)}=${dc(p)}`)}`, sp: 6, pts: 2 });
      const wari = (p) => `${M(dc(p))} は ${Math.floor(p / 10)} 割 ${p % 10} 分`;
      const fillPc = (p) => Object.assign(toPc(p), { sp: 2, pts: 3, a: seq(p) });
      const fillBu = (p) => ({ q: `${M(`${dc(p)}=\\ana`)} 割 ${M('\\ana')} 分`, a: seq(Math.floor(p / 10), p % 10),
        e: `【考え方】小数第 1 位が割，小数第 2 位が分。\n${wari(p)}`, sp: 2, pts: 3 });
      const prWari = (x) => ({ q: `${M(`${dc(x * 10)}=\\ana`)} 割`, a: `$${x}$ 割`, e: `【考え方】0.1 が 1 割。小数第 1 位の数が割になる。\n${M(`${dc(x * 10)}`)} は ${x} 割`, sp: 6, pts: 2 });
      const prBu = (p) => ({ q: `${M(`${dc(p)}=\\ana`)} 割 ${M('\\ana')} 分`, a: `$${Math.floor(p / 10)}$ 割 $${p % 10}$ 分`, e: `【考え方】小数第 1 位が割，小数第 2 位が分。\n${wari(p)}`, sp: 6, pts: 2 });
      return {
        instr: head('割合の表し方をなおしましょう。', '割合 1 を 100％，0.01 を 1％ と表す（小数点を右に 2 つ動かして，％をつける）。％ を小数にするときは左に 2 つ。歩合は，0.1 を 1 割，0.01 を 1 分と表す。', '$0.27=27\\%$　　$45\\%=0.45$　　$0.35=3$ 割 $5$ 分'),
        grid: 2,
        items: [fillPc(ps[0]), fillBu(ps[1]), toPc(ps[2]), toDec(ps[3]), prWari(t), prBu(ps[4])],
      };
    } });

  /* ---- ステップ：○％ の量を求める（くらべる量 ＝ もとにする量 × 割合） ---- */
  T({ id: 'fuku_wariai_ryo', unit: U, sub: SUB, level: 1, kind: 'block', name: '○％の量を求める（くらべる量を求める）', kw: KW + 'くらべる量 百分率 パーセント かけ算 小数',
    gen(r) {
      const CT = [
        { Bs: [200, 400, 500, 600, 800, 1000, 1500, 2000], u: '円', w: (B) => `おこづかい ${B} 円が全体なので，もとにする量は ${B} 円。`, t: (B, p) => `おこづかいが ${M(B)} 円あります。そのうち ${M(pc(p))} を貯金します。貯金する金額は何円ですか。` },
        { Bs: [40, 50, 60, 80, 100], u: '人', w: (B) => `定員 ${B} 人が全体なので，もとにする量は ${B} 人。`, t: (B, p) => `定員 ${M(B)} 人のバスに，定員の ${M(pc(p))} の人が乗っています。乗っている人は何人ですか。` },
        { Bs: [200, 300, 400, 500, 600], u: '人', w: (B) => `生徒 ${B} 人が全体なので，もとにする量は ${B} 人。`, t: (B, p) => `ある学校の生徒 ${M(B)} 人のうち，${M(pc(p))} が電車で通学しています。電車通学の生徒は何人ですか。` },
        { Bs: [20, 40, 50, 80, 100, 200], u: 'L', w: (B) => `水そうの水 ${B} L が全体なので，もとにする量は ${B} L。`, t: (B, p) => `水が ${M(B)} L 入った水そうから，その ${M(pc(p))} の水を使いました。使った水は何 L ですか。` },
        { Bs: [100, 120, 150, 200, 240, 300], u: 'ページ', w: (B) => `本の ${B} ページ全部が全体なので，もとにする量は ${B} ページ。`, t: (B, p) => `${M(B)} ページの本の ${M(pc(p))} を読みました。読んだのは何ページですか。` },
      ];
      const draw = (c) => { const z = tryUntil(() => ({ B: r.pick(c.Bs), p: r.pick([10, 20, 25, 30, 40, 50, 60, 70, 75, 80]) }), (w) => (w.B * w.p) % 100 === 0 && !(w.B === 200 && w.p === 30));
        return Object.assign(z, { A: (z.B * z.p) / 100, c }); };
      const e = (z) => `【考え方】${z.c.w(z.B)}${z.p}％ を小数になおすと ${dc(z.p)}。\nくらべる量＝もとにする量×割合 だから，${M(`${z.B}\\times ${dc(z.p)}=${z.A}`)}（${z.c.u}）`;
      const fill1 = (z) => ({ q: `${z.c.t(z.B, z.p)}\n${M(`${pc(z.p)}=\\ana`)}，式：${M(`${z.B}\\times\\ana=\\ana`)}`, a: seq(dc(z.p), dc(z.p), z.A), e: e(z), sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `${z.c.t(z.B, z.p)}\n式：${M(`${z.B}\\times ${dc(z.p)}=\\ana`)}`, a: seq(z.A), e: e(z), sp: 2, pts: 3 });
      const prac = (z) => ({ q: z.c.t(z.B, z.p), a: `$${z.A}$ ${z.c.u}`, e: e(z), sp: 3, pts: 2 });
      const cs = r.shuffle(CT).slice(0, 5);
      const zs = tryUntil(() => cs.map(draw), (v) => new Set(v.map((z) => z.p)).size === 5);
      zs.forEach((z) => chkEq(F(z.B).mul(F(z.p, 100)), F(z.A), 'ryo'));
      return {
        instr: head('○％ にあたる量を求めましょう。', 'くらべる量＝もとにする量×割合。％ は小数になおして（35％ → 0.35）かける。', `$200$ 円の $30\\%$ は？　もとにする量は $200$ 円。$30\\%=0.3$ だから，$200\\times 0.3=60$（円）`),
        grid: 1,
        items: [fill2(zs[0]), fill1(zs[1]), prac(zs[2]), prac(zs[3])],
      };
    } });

  /* ---- ステップ：もとにする量を求める（もとにする量 ＝ くらべる量 ÷ 割合） ---- */
  T({ id: 'fuku_wariai_moto', unit: U, sub: SUB, level: 1, kind: 'block', name: 'もとにする量を求める', kw: KW + 'もとにする量 百分率 パーセント わり算 小数',
    gen(r) {
      const CT = [
        { Bs: [200, 300, 400, 500, 600], u: '人', t: (A, p) => `ある学校の生徒の ${M(pc(p))} にあたる ${M(A)} 人が，歩いて通学しています。全校の生徒は何人ですか。` },
        { Bs: [500, 800, 1000, 1500, 2000], u: '円', t: (A, p) => `貯金の ${M(pc(p))} にあたる ${M(A)} 円で，本を買いました。はじめの貯金は何円でしたか。` },
        { Bs: [100, 120, 200, 240, 300, 400], u: 'ページ', t: (A, p) => `ある本の ${M(pc(p))} にあたる ${M(A)} ページを読みました。この本は全部で何ページですか。` },
        { Bs: [40, 50, 60, 80, 100], u: '人', t: (A, p) => `バスの定員の ${M(pc(p))} にあたる ${M(A)} 人が乗っています。バスの定員は何人ですか。` },
        { Bs: [20, 40, 50, 80, 100], u: 'L', t: (A, p) => `水そうの水の ${M(pc(p))} にあたる ${M(A)} L を使いました。はじめに水は何 L ありましたか。` },
      ];
      const draw = (c) => { const z = tryUntil(() => ({ B: r.pick(c.Bs), p: r.pick([10, 20, 30, 40, 50, 60, 70, 80]) }), (w) => (w.B * w.p) % 100 === 0 && (w.p !== 60 || ((w.B * w.p) / 100) % 6 === 0) && !(w.B === 300 && w.p === 40));
        return Object.assign(z, { A: (z.B * z.p) / 100, c }); };
      const e = (z) => `【考え方】「〜の ${z.p}％にあたる ${z.A}」の「〜」が，もとにする量。${z.p}％ を小数になおすと ${dc(z.p)}。\nもとにする量＝くらべる量÷割合 だから，${M(`${z.A}\\div ${dc(z.p)}=${z.B}`)}（${z.c.u}）\n【注意】たしかめ：${M(`${z.B}\\times ${dc(z.p)}=${z.A}`)} になる。`;
      const fill1 = (z) => ({ q: `${z.c.t(z.A, z.p)}\n${M(`${pc(z.p)}=\\ana`)}，式：${M(`${z.A}\\div\\ana=\\ana`)}`, a: seq(dc(z.p), dc(z.p), z.B), e: e(z), sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `${z.c.t(z.A, z.p)}\n式：${M(`${z.A}\\div ${dc(z.p)}=\\ana`)}`, a: seq(z.B), e: e(z), sp: 2, pts: 3 });
      const prac = (z) => ({ q: z.c.t(z.A, z.p), a: `$${z.B}$ ${z.c.u}`, e: e(z), sp: 3, pts: 2 });
      const cs = r.shuffle(CT).slice(0, 5);
      const zs = tryUntil(() => cs.map(draw), (v) => new Set(v.map((z) => z.p)).size === 5);
      zs.forEach((z) => chkEq(F(z.A).div(F(z.p, 100)), F(z.B), 'moto'));
      return {
        instr: head('もとにする量を求めましょう。', 'もとにする量＝くらべる量÷割合。％ は小数になおして（40％ → 0.4）わる。', `ある本の $40\\%$ にあたる $120$ ページ。全部（もとにする量）は？　$120\\div 0.4=300$（ページ）`),
        grid: 1,
        items: [fill2(zs[0]), fill1(zs[1]), prac(zs[2]), prac(zs[3])],
      };
    } });

  /* ---- ステップ：○％引き・○％増し ---- */
  T({ id: 'fuku_wariai_hikimashi', unit: U, sub: SUB, level: 1, kind: 'block', name: '○％引き・○％増し', kw: KW + '割引 値引き 増える 百分率 パーセント',
    gen(r) {
      const DOWN = [
        { Bs: [400, 500, 600, 800, 1000, 1200, 2000], u: '円', t: (B, p) => `定価 ${M(B)} 円のくつが，${M(pc(p))} 引きで売られています。代金は何円ですか。` },
        { Bs: [400, 500, 600, 800, 1000, 1200, 2000], u: '円', t: (B, p) => `${M(B)} 円のシャツを，${M(pc(p))} 引きで買いました。代金は何円ですか。` },
        { Bs: [400, 500, 600, 800, 1000], u: '円', t: (B, p) => `${M(B)} 円のお弁当が，閉店前に ${M(pc(p))} 引きになりました。ねだんは何円ですか。` },
      ];
      const UP = [
        { Bs: [200, 400, 500, 800, 1000], u: '人', t: (B, p) => `先月の入場者は ${M(B)} 人でした。今月は先月より ${M(pc(p))} 増えました。今月の入場者は何人ですか。` },
        { Bs: [200, 400, 500, 600, 800], u: '円', t: (B, p) => `${M(B)} 円だったたまごのねだんが，${M(pc(p))} 上がりました。新しいねだんは何円ですか。` },
        { Bs: [200, 400, 500, 800], u: 'g', t: (B, p) => `${M(B)} g の食パンを，${M(pc(p))} 増量して売り出します。増量後は何 g ですか。` },
      ];
      const draw = (c, sg) => { const z = tryUntil(() => ({ B: r.pick(c.Bs), p: r.pick([10, 20, 25, 30, 40, 50]) }), (w) => (w.B * w.p) % 100 === 0 && !(w.B === 500 && w.p === 20));
        const d = (z.B * z.p) / 100; return Object.assign(z, { sg, d, A: sg < 0 ? z.B - d : z.B + d, c, k: sg < 0 ? 100 - z.p : 100 + z.p }); };
      const e = (z) => (z.sg < 0
        ? `【考え方】${z.p}％ 引きなので，もとにする量 ${z.B} の ${100 - z.p}％（$1-${dc(z.p)}$）を払う。\n${M(`${z.B}\\times(1-${dc(z.p)})=${z.B}\\times ${dc(z.k)}=${z.A}`)}（${z.c.u}）`
        : `【考え方】${z.p}％ 増えるので，もとにする量 ${z.B} の ${100 + z.p}％（$1+${dc(z.p)}$）になる。\n${M(`${z.B}\\times(1+${dc(z.p)})=${z.B}\\times ${dc(z.k)}=${z.A}`)}（${z.c.u}）`);
      const fill = (z) => ({ q: `${z.c.t(z.B, z.p)}\n式：${M(`${z.B}\\times(1${z.sg < 0 ? '-' : '+'}${dc(z.p)})=${z.B}\\times\\ana=\\ana`)}`, a: seq(dc(z.k), z.A), e: e(z), sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `${z.c.t(z.B, z.p)}\n式：${M(`${z.B}\\times(1${z.sg < 0 ? '-' : '+'}\\ana)=${z.B}\\times\\ana=\\ana`)}`, a: seq(dc(z.p), dc(z.k), z.A), e: e(z), sp: 2, pts: 3 });
      const prac = (z) => ({ q: z.c.t(z.B, z.p), a: `$${z.A}$ ${z.c.u}`, e: e(z), sp: 4, pts: 2 });
      const ds = r.shuffle(DOWN), us = r.shuffle(UP);
      const zs = tryUntil(() => [draw(ds[0], -1), draw(us[0], 1), draw(ds[1], -1), draw(us[1], 1), draw(ds[2], -1)], (v) => new Set(v.map((z) => z.p)).size === 5);
      zs.forEach((z) => chkEq(F(z.B).mul(F(z.k, 100)), F(z.A), 'hikimashi'));
      return {
        instr: head('○％ 引き，○％ 増しの量を求めましょう。', '○％ 引きは，もとにする量の（1−割合）にあたる量になる。○％ 増しは，（1＋割合）にあたる量になる。％ は小数になおして計算する。', `$500$ 円の $20\\%$ 引き：$500\\times(1-0.2)=500\\times 0.8=400$（円）\n$500$ 円の $20\\%$ 増し：$500\\times(1+0.2)=500\\times 1.2=600$（円）`),
        grid: 1,
        items: [fill(zs[0]), fill2(zs[1]), prac(zs[2]), prac(zs[3]), prac(zs[4])],
      };
    } });

  /* ---- ステップ：比をかんたんにする ---- */
  T({ id: 'fuku_wariai_hikan', unit: U, sub: SUB, level: 1, kind: 'block', name: '比をかんたんにする', kw: KW + '比 簡単にする 最大公約数 約分',
    gen(r) {
      const mk = (glo, ghi) => tryUntil(() => { const p = r.int(1, 9), q = r.int(1, 9), g = r.int(glo, ghi); return { p, q, g, n: p * g, d: q * g }; },
        (z) => z.p !== z.q && gcd(z.p, z.q) === 1 && !(Math.min(z.n, z.d) === 12 && Math.max(z.n, z.d) === 18) && z.d <= 72 && z.n <= 72);
      const line = (z) => M(`${z.n}:${z.d}=(${z.n}\\div ${z.g}):(${z.d}\\div ${z.g})=${z.p}:${z.q}`);
      const why = (z) => `${z.n} と ${z.d} はどちらも ${z.g} でわれる。両方を同じ数 ${z.g} でわっても，比は同じ。`;
      const fill1 = (z) => ({ q: `${M(`${z.n}:${z.d}`)}\n${M(`=(${z.n}\\div\\ana):(${z.d}\\div\\ana)=\\ana:\\ana`)}`, a: seq(z.g, z.g, z.p, z.q), e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: M(`${z.n}:${z.d}=(${z.n}\\div ${z.g}):(${z.d}\\div ${z.g})=\\ana:\\ana`), a: seq(z.p, z.q), e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: M(`${z.n}:${z.d}`), a: M(`${z.p}:${z.q}`), e: `【考え方】${why(z)}\n${line(z)}\n【注意】わったあと，まだ同じ数でわれないか確かめる。`, sp: 6, pts: 2 });
      const zs = tryUntil(() => [mk(2, 4), mk(2, 5), mk(3, 6), mk(4, 8), mk(5, 9), mk(6, 9)],
        (v) => new Set(v.map((z) => Math.min(z.n, z.d) + ':' + Math.max(z.n, z.d))).size === 6 && new Set(v.map((z) => z.p + ':' + z.q)).size === 6);
      zs.forEach((z) => chkEq(F(z.n, z.d), F(z.p, z.q), 'hikan'));
      return {
        instr: head('比をかんたんにしましょう。', '比の両方を，同じ数（共通の約数）でわると，比のねうちは変わらない。これ以上われなくなるまでわる。', '$12:18=(12\\div 6):(18\\div 6)=2:3$'),
        grid: 2,
        items: [fill2(zs[0]), fill1(zs[1])].concat(zs.slice(2).map(prac)),
      };
    } });

  /* ---- ステップ：a：b ＝ c：□ ---- */
  T({ id: 'fuku_wariai_hix', unit: U, sub: SUB, level: 1, kind: 'block', name: '等しい比（a：b＝c：□）', kw: KW + '比 比の値 等しい比 □を求める',
    gen(r) {
      const mk = () => tryUntil(() => { const a = r.int(1, 8), b = r.int(2, 9), k = r.int(2, 9); return { a, b, k, c: a * k, x: b * k }; },
        (z) => z.a !== z.b && gcd(z.a, z.b) === 1 && z.c <= 56 && z.x <= 72 && z.a + ':' + z.b !== '3:5' && !(z.a === 3 && z.c === 12));
      const why = (z) => `${z.a} を ${z.k} 倍すると ${z.c} になる（${z.c}÷${z.a}＝${z.k}）。だから ${z.b} も ${z.k} 倍する。`;
      const line = (z) => `${M(`${z.a}:${z.b}=${z.c}:\\square`)} で，${M(`\\square=${z.b}\\times ${z.k}=${z.x}`)}`;
      const fill1 = (z) => ({ q: `${M(`${z.a}:${z.b}=${z.c}:\\square`)}\n${M(`${z.c}\\div ${z.a}=\\ana`)}（倍）だから，答え＝${M(`${z.b}\\times\\ana=\\ana`)}`, a: seq(z.k, z.k, z.x), e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `${M(`${z.a}:${z.b}=${z.c}:\\square`)}\n${M(`${z.c}\\div ${z.a}=${z.k}`)}（倍）だから，答え＝${M(`${z.b}\\times ${z.k}=\\ana`)}`, a: seq(z.x), e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: M(`${z.a}:${z.b}=${z.c}:\\ana`), a: M(z.x), e: `【考え方】${why(z)}\n${line(z)}`, sp: 6, pts: 2 });
      const zs = tryUntil(() => [mk(), mk(), mk(), mk(), mk(), mk()],
        (v) => new Set(v.map((z) => z.a + ':' + z.b)).size === 6 && v[2].k !== v[3].k);
      zs.forEach((z) => chkEq(F(z.a, z.b), F(z.c, z.x), 'hix'));
      return {
        instr: head('□ にあてはまる数を求めましょう。', '比は，両方に同じ数をかけても同じ。前の数が何倍になったかを調べ，後ろの数にも同じ数をかける。', '$3:5=12:\\square$　$12\\div 3=4$（倍）だから，$\\square=5\\times 4=20$'),
        grid: 2,
        items: [fill2(zs[0]), fill1(zs[1])].concat(zs.slice(2).map(prac)),
      };
    } });

  /* ---- ステップ：単位量あたりの大きさ ---- */
  T({ id: 'fuku_wariai_tani', unit: U, sub: SUB, level: 1, kind: 'block', name: '単位量あたりの大きさ', kw: KW + '単位量あたり 1 あたり わり算 こみぐあい',
    gen(r) {
      const CT = [
        { Ns: [2, 3, 4, 5, 6, 8], Vs: [3, 4, 5, 6, 7, 8, 9], u: '本', t: (T, N) => `面積 ${M(N)} m² の花だんに，花が ${M(T)} 本さいています。1 m² あたり何本さいていますか。` },
        { Ns: [3, 4, 5, 6, 8], Vs: [12, 14, 15, 16, 18, 20], u: 'km', t: (T, N) => `ガソリン ${M(N)} L で ${M(T)} km 走る車があります。1 L あたり何 km 走りますか。` },
        { Ns: [2, 3, 4, 5, 6], Vs: [60, 80, 90, 120, 150], u: '円', t: (T, N) => `${M(N)} m のリボンが ${M(T)} 円で売られています。1 m あたり何円ですか。` },
        { Ns: [3, 4, 5, 6, 8], Vs: [40, 50, 60, 80, 90], u: '円', t: (T, N) => `りんごを ${M(N)} 個買うと，代金は ${M(T)} 円でした。1 個あたり何円ですか。` },
        { Ns: [2, 3, 4, 5, 6], Vs: [4, 6, 8, 9, 12], u: 'L', t: (T, N) => `水そうに ${M(N)} 分間水を入れたら，${M(T)} L たまりました。1 分あたり何 L 入りましたか。` },
        { Ns: [4, 5, 6, 8], Vs: [150, 200, 250, 300, 400], u: '人', t: (T, N) => `面積 ${M(N)} km² の町に，${M(T)} 人が住んでいます。1 km² あたり何人が住んでいますか。` },
      ];
      const draw = (c) => tryUntil(() => { const N = r.pick(c.Ns), v = r.pick(c.Vs); return { N, v, T: N * v, c }; }, (z) => !(z.N === 6 && z.T === 18));
      const e = (z) => `【考え方】全体の量 ${z.T} を，いくつ分の ${z.N} でわると，1 あたりの大きさになる。\n${M(`${z.T}\\div ${z.N}=${z.v}`)}（${z.c.u}）`;
      const fill1 = (z) => ({ q: `${z.c.t(z.T, z.N)}\n式：${M(`${z.T}\\div ${z.N}=\\ana`)} ${z.c.u}`, a: seq(z.v), e: e(z), sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `${z.c.t(z.T, z.N)}\n式：${M(`${z.T}\\div\\ana=\\ana`)} ${z.c.u}`, a: seq(z.N, z.v), e: e(z), sp: 2, pts: 3 });
      const prac = (z) => ({ q: z.c.t(z.T, z.N), a: `$${z.v}$ ${z.c.u}`, e: e(z), sp: 4, pts: 2 });
      const cs = r.shuffle(CT).slice(0, 5);
      const zs = tryUntil(() => cs.map(draw), (v) => new Set(v.map((z) => z.v)).size === 5 && v.every((z) => !(z.N === 6 && z.v === 3 && false)));
      zs.forEach((z) => chkEq(F(z.T, z.N), F(z.v), 'tani'));
      return {
        instr: head('1 あたりの大きさを求めましょう。', '1 あたりの大きさ＝全体の量÷いくつ分。1 m² あたり，1 人あたりのように，1 にあたる量を求めるときは，わり算をする。', '$6$ m² の畑から，いもが $18$ kg とれた。1 m² あたり：$18\\div 6=3$（kg）'),
        grid: 1,
        items: [fill1(zs[0]), fill2(zs[1]), prac(zs[2]), prac(zs[3]), prac(zs[4])],
      };
    } });
})();
