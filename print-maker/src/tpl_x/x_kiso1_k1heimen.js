/* ================================================================
   x_kiso1_k1heimen.js — 基礎がため 中1：平面図形（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso1', SUB = 'heimen';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 平面図形 ';
  const rad = (d) => d * Math.PI / 180;
  /* 同じ問題が 1 つの大問に 2 回出ないように，作り直す（問題文と図で比べる） */
  const key = (i) => i.q + JSON.stringify(i.fig || '');
  const T2 = (o) => { const g = o.gen; o.gen = (r) => tryUntil(() => g(r), (res) => new Set(res.items.map(key)).size === res.items.length, 60); T(o); };
  const NAMES2 = [['A', 'B'], ['P', 'Q'], ['C', 'D'], ['M', 'N'], ['X', 'Y'], ['E', 'F']];
  const PAIRS = [['AB', 'CD'], ['PQ', 'RS'], ['EF', 'GH'], ['KL', 'MN'], ['ST', 'UV']];

  /* ---- ステップ：直線・線分・半直線 ---- */
  const LINE = { line: '直線', seg: '線分', ray: '半直線' };
  T2({ id: 'kiso1_heimen_line', unit: U, sub: SUB, level: 1, kind: 'block', name: '直線・線分・半直線の区別', kw: KW + '直線 線分 半直線',
    gen(r) {
      const lineFig = (kind, nm, ray0) => {
        const th = rad(r.int(-6, 6)), u = [Math.cos(th), Math.sin(th)], c = [5, 0.5];
        const at = (t) => [c[0] + u[0] * t, c[1] + u[1] * t];
        const objs = [];
        let pa, pb;
        if (kind === 'line') { objs.push(DK.seg(at(-4.4), at(4.4), { arrow: 'both' })); pa = at(-1.8); pb = at(1.8); }
        else if (kind === 'seg') { objs.push(DK.seg(at(-2.6), at(2.6))); pa = at(-2.6); pb = at(2.6); }
        else if (ray0 === 'left') { objs.push(DK.seg(at(-3.6), at(4.4), { arrow: 'end' })); pa = at(-3.6); pb = at(0.8); }
        else { objs.push(DK.seg(at(3.6), at(-4.4), { arrow: 'end' })); pa = at(3.6); pb = at(-0.8); }
        objs.push(DK.pt(pa, nm[0], 'n', { dot: true }), DK.pt(pb, nm[1], 'n', { dot: true }));
        return DK.fig(10, 1.0, 15, objs, { al: 'c' });
      };
      const desc = (kind, a, b) => (kind === 'line' ? `どちらの向きにもかぎりなくのびている。` : kind === 'seg' ? `${a} から ${b} までで，両はしが止まっている。` : `${a} から ${b} の向きにだけ，かぎりなくのびている。`);
      const why = (kind) => `${kind === 'line' ? '両方の向きにかぎりなくのびる線は「直線」。' : kind === 'seg' ? '両はしが止まっている線は「線分」。' : '一方の点から，一方の向きにだけかぎりなくのびる線は「半直線」。'}`;
      const nms = r.shuffle(NAMES2.slice());
      const mkRay = () => (r.chance(0.5) ? 'left' : 'right');
      const build = (kind, nm) => {
        const dir = kind === 'ray' ? mkRay() : '';
        const nameTx = `${nm[0]}${nm[1]}`;
        return { kind, nm, dir, nameTx, fig: lineFig(kind, nm, dir) };
      };
      const fill = (x) => ({ q: `図の線は，${desc(x.kind, x.nm[0], x.nm[1])}名前は $\\ana$ ${x.nameTx}。`, a: LINE[x.kind], fig: x.fig,
        e: `【考え方】線のはしがどうなっているかを見る。${why(x.kind)}\nよって ${LINE[x.kind]} ${x.nameTx}`, sp: 2, pts: 2 });
      const prac = (x) => ({ q: '図の線の名前を，文字もつけて答えなさい。', a: `${LINE[x.kind]} ${x.nameTx}`, fig: x.fig,
        e: `【考え方】線のはしがどうなっているかを見る。${why(x.kind)}${x.kind === 'ray' ? `はじまりの点 ${x.nm[0]} を先に書く。` : ''}\nよって ${LINE[x.kind]} ${x.nameTx}`, sp: 3, pts: 2 });
      const ks = r.shuffle(['line', 'seg', 'ray']);
      const f = [build(ks[0], nms[0]), build(ks[1], nms[1])];
      const p = [ks[2], ks[0]].map((k, i) => build(k, nms[2 + i]));
      return {
        instr: head('線の名前を答えましょう。', '両方にのびる線は直線，両はしが止まる線は線分，一方にだけのびる線は半直線。\n半直線は，はじまりの点を先に書く。', '直線 $AB$　　線分 $AB$　　半直線 $AB$（$A$ から $B$ の向きにのびる）'),
        grid: 2, items: f.map(fill).concat(p.map(prac)),
      };
    } });

  /* ---- ステップ：平行・垂直・弧を記号で表す ---- */
  T2({ id: 'kiso1_heimen_symbol', unit: U, sub: SUB, level: 1, kind: 'block', name: '平行・垂直・弧を記号で表す', kw: KW + '平行 垂直 弧 記号',
    gen(r) {
      const ps = r.shuffle(PAIRS.slice()), ar = r.shuffle(['AB', 'PQ', 'CD', 'MN', 'EF']);
      const SY = { par: '\\parallel ', per: '\\perp ' };
      const wPar = (p) => `直線 ${p[0]} と直線 ${p[1]} が平行`, wPer = (p) => `直線 ${p[0]} と直線 ${p[1]} が垂直`;
      const fill = (sym, p) => ({ q: `${sym === 'par' ? wPar(p) : wPer(p)}であることを表す。$${p[0]}\\ \\ana\\ ${p[1]}$`, a: sym === 'par' ? '$\\parallel$' : '$\\perp$',
        e: `【考え方】${sym === 'par' ? '平行は記号 ∥ で表す。' : '垂直は記号 ⊥ で表す。'}2 つの直線の名前を，記号の両側に書く。\n$${p[0]}${SY[sym]}${p[1]}$`, sp: 2, pts: 2 });
      const prac1 = (sym, p) => ({ q: `${sym === 'par' ? wPar(p) : wPer(p)}であることを，記号を使って表しなさい。`, a: `$${p[0]}${SY[sym]}${p[1]}$`,
        e: `【考え方】${sym === 'par' ? '平行は記号 ∥ で表す。' : '垂直は記号 ⊥ で表す。'}\n$${p[0]}${SY[sym]}${p[1]}$`, sp: 2, pts: 2 });
      const arcQ = (a) => ({ q: `円周上の 2 点 ${a[0]}，${a[1]} を両はしとする弧を，記号を使って表しなさい。`, a: `$\\arc{${a}}$`,
        e: `【考え方】弧は，両はしの点の文字の上に ⌒ をのせて表す。\n弧 ${a} は ⌒${a} と書く（⌒ は文字の上にのせる）`, sp: 2, pts: 2 });
      const rd = (sym, p) => ({ q: `$${p[0]}${SY[sym]}${p[1]}$ は，${p[0]} と ${p[1]} がどんな関係であることを表していますか。`, a: sym === 'par' ? '平行' : '垂直',
        e: `【考え方】記号 ${sym === 'par' ? '∥ は「平行」' : '⊥ は「垂直」'}を表す。\nよって ${sym === 'par' ? '平行' : '垂直'}`, sp: 2, pts: 2 });
      const order = r.shuffle(['par', 'per']);
      return {
        instr: head('平行・垂直・弧を，記号で表しましょう。', '平行は $\\parallel$，垂直は $\\perp$ で表す。\n弧は，両はしの点の文字の上に ⌒ をのせて表す。', '$AB\\parallel CD$　　$AB\\perp CD$　　弧 $AB$ は ⌒$AB$'),
        grid: 2, items: [fill(order[0], ps[0]), fill(order[1], ps[1]), prac1('par', ps[2]), prac1('per', ps[3]), arcQ(ar[0]), rd(r.pick(['par', 'per']), ps[4])],
      };
    } });
/*@@END@@*/
})();
