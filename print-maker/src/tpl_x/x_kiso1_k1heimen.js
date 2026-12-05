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
      const prac = (x) => ({ q: '図の線の名前を，文字もつけて答えなさい。', a: x.kind === 'ray' ? `${LINE[x.kind]} ${x.nameTx}` : `${LINE[x.kind]} ${x.nameTx}（${LINE[x.kind]} ${x.nm[1]}${x.nm[0]} でもよい）`, fig: x.fig,
        e: `【考え方】線のはしがどうなっているかを見る。${why(x.kind)}${x.kind === 'ray' ? `はじまりの点 ${x.nm[0]} を先に書く。` : ''}\nよって ${LINE[x.kind]} ${x.nameTx}`, sp: 3, pts: 2 });
      const ks = r.shuffle(['line', 'seg', 'ray']);
      const f = [build(ks[0], nms[0]), build(ks[1], nms[1])];
      const p = [ks[2], ks[0]].map((k, i) => build(k, nms[2 + i]));
      return {
        instr: head('線の名前を答えましょう。', '両方にのびる線は直線，両はしが止まる線は線分，一方にだけのびる線は半直線。\n矢印は，その向きにかぎりなくのびることを表す。半直線は，はじまりの点を先に書く。', '直線 $AB$（両がわに矢印）　線分 $AB$（矢印なし）　半直線 $AB$（$A$ から $B$ の向きに矢印）'),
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
        e: `【考え方】弧は，両はしの点の文字の上に ⌒ をのせて表す。\n弧 ${a} は $\\arc{${a}}$ と書く`, sp: 2, pts: 2 });
      const rd = (sym, p) => ({ q: `$${p[0]}${SY[sym]}${p[1]}$ は，${p[0]} と ${p[1]} がどんな関係であることを表していますか。`, a: sym === 'par' ? '平行' : '垂直',
        e: `【考え方】記号 ${sym === 'par' ? '∥ は「平行」' : '⊥ は「垂直」'}を表す。\nよって ${sym === 'par' ? '平行' : '垂直'}`, sp: 2, pts: 2 });
      const order = r.shuffle(['par', 'per']);
      return {
        instr: head('平行・垂直・弧を，記号で表しましょう。', '平行は $\\parallel$，垂直は $\\perp$ で表す。\n弧は，両はしの点の文字の上に ⌒ をのせて表す。', '$AB\\parallel CD$　　$AB\\perp CD$　　弧 $AB$ は $\\arc{AB}$'),
        grid: 2, items: [fill(order[0], ps[0]), fill(order[1], ps[1]), prac1('par', ps[2]), prac1('per', ps[3]), arcQ(ar[0]), rd(r.pick(['par', 'per']), ps[4])],
      };
    } });

  /* ---- ステップ：角を記号 ∠ で表す ---- */
  /* 例の ∠AOB と同じ名前が問題に出ないように，A・B・O の組は入れない */
  const SETS = [['O', 'K', 'L', 'M'], ['O', 'P', 'Q', 'R'], ['B', 'A', 'C', 'D'], ['O', 'X', 'Y', 'Z'], ['P', 'Q', 'R', 'S'], ['O', 'D', 'E', 'F']];
  const ptAt = (v, deg, len) => [v[0] + len * Math.cos(rad(deg)), v[1] + len * Math.sin(rad(deg))];
  T2({ id: 'kiso1_heimen_angle', unit: U, sub: SUB, level: 1, kind: 'block', name: '角を記号 ∠ で表す（頂点は まん中の文字）', kw: KW + '角 ∠ 頂点 大きさ',
    gen(r) {
      const fig = (set, a0, g1, g2, marks) => {
        const V = [0, 0], deg = [a0, a0 + g1, a0 + g1 + g2], ends = deg.map((d) => ptAt(V, d, 3.4));
        const objs = ends.map((e) => DK.seg(V, e));
        marks.forEach(([i, j, s, rr]) => objs.push(DK.ang(V, ends[i], ends[j], s, { r: rr || 1.4 })));
        objs.push(DK.pt(V, set[0], (a0 + g1 + 180) % 360, { dot: true }));
        ends.forEach((e, i) => objs.push(DK.pt(e, set[1 + i], 'auto')));
        return Object.assign(exFit(objs, [], 0.4, 84), { al: 'c' });
      };
      const ang = (set, i, j) => `∠${set[1 + i]}${set[0]}${set[1 + j]}`;
      const angTx = (set, i, j) => `$\\angle ${set[1 + i]}${set[0]}${set[1 + j]}$`;
      const sets = r.shuffle(SETS.slice());
      const pick = () => r.pick([[0, 1], [1, 2], [0, 2]]);
      const geo = () => ({ a0: r.int(10, 60), g1: r.int(4, 7) * 10, g2: r.int(4, 7) * 10 });
      const fillV = (set) => { const [i, j] = pick(), g = geo();
        return { q: `図の印をつけた角を，記号で表す。$\\angle ${set[1 + i]}\\ \\ana\\ ${set[1 + j]}$`, a: `$${set[0]}$`, fig: fig(set, g.a0, g.g1, g.g2, [[i, j, '']]), sp: 2, pts: 2,
          e: `【考え方】角の記号 ∠ は，頂点を 3 つの文字の「まん中」に書く。\n印をつけた角の頂点は ${set[0]}。${set[1 + i]} と ${set[1 + j]} をはさむので\n${ang(set, i, j)}` }; };
      const fillE = (set) => { const [i, j] = pick(), g = geo();
        return { q: `図の印をつけた角を，記号で表す。$\\angle \\ana\\ ${set[0]}${set[1 + j]}$`, a: `$${set[1 + i]}$`, fig: fig(set, g.a0, g.g1, g.g2, [[i, j, '']]), sp: 2, pts: 2,
          e: `【考え方】角の記号 ∠ は，頂点を 3 つの文字の「まん中」に書く。\n頂点は ${set[0]}。印をつけた角は，${set[1 + i]} と ${set[1 + j]} をはさむので\n${ang(set, i, j)}` }; };
      const nameQ = (set) => { const [i, j] = pick(), g = geo();
        return { q: '図の印をつけた角を，記号を使って表しなさい。', a: angTx(set, i, j), fig: fig(set, g.a0, g.g1, g.g2, [[i, j, '']]), sp: 2, pts: 2,
          e: `【考え方】頂点を 3 つの文字のまん中に書く。\n頂点は ${set[0]}。${set[1 + i]} と ${set[1 + j]} をはさむので\n${ang(set, i, j)}` }; };
      const addQ = (set) => { const x = r.int(2, 7) * 10, y = r.int(2, 7) * 10;
        return { q: `図で，${angTx(set, 0, 1)}$=${x}°$，${angTx(set, 1, 2)}$=${y}°$ のとき，${angTx(set, 0, 2)} の大きさを求めなさい。`, a: `$${x + y}°$`,
          fig: fig(set, r.int(10, 40), x, y, [[0, 1, `${x}°`, 1.2], [1, 2, `${y}°`, 1.2]]), sp: 2, pts: 2,
          e: `【考え方】${angTx(set, 0, 2)} は，${angTx(set, 0, 1)} と ${angTx(set, 1, 2)} を合わせた角。たし算で求める。\n$${x}+${y}=${x + y}$ より $${x + y}°$` }; };
      const vertQ = (set) => ({ q: `${angTx(set, 0, 1)} の頂点は，どの文字ですか。`, a: `$${set[0]}$`, sp: 2, pts: 2,
        e: `【考え方】頂点は，3 つの文字の「まん中」の文字。\n${ang(set, 0, 1)} のまん中の文字は ${set[0]}` });
      const spanQ = (set) => ({ q: `頂点が ${set[0]} で，${set[0]}${set[1]} と ${set[0]}${set[3]} を辺とする角を，記号 $\\angle$ で表しなさい。`, a: `${angTx(set, 0, 2)}（${angTx(set, 2, 0)} でもよい）`, sp: 2, pts: 2,
        e: `【考え方】頂点 ${set[0]} を 3 つの文字のまん中に書く。\n辺は ${set[0]}${set[1]} と ${set[0]}${set[3]} だから，両はしの文字は ${set[1]} と ${set[3]}\n${ang(set, 0, 2)}（両はしの文字の順は，入れかえて ${ang(set, 2, 0)} でもよい）` });
      return {
        instr: head('角を，記号 $\\angle$ を使って表しましょう。', '角は，頂点を 3 つの文字のまん中に書いて，$\\angle AOB$ のように表す。', '$\\angle AOB$ の頂点は $O$（まん中の文字）。$\\angle AOB=30°$ のように大きさも表せる。'),
        grid: 2, items: [fillV(sets[0]), fillE(sets[1]), vertQ(sets[2]), spanQ(sets[3])],
      };
    } });

  /* ---- ステップ：円の用語（弧・弦・中心角） ---- */
  const TERM = { arc: '弧', chord: '弦', cen: '中心角' };
  T2({ id: 'kiso1_heimen_term', unit: U, sub: SUB, level: 1, kind: 'block', name: '円の用語（弧・弦・中心角）', kw: KW + '円 弧 弦 中心角 おうぎ形',
    gen(r) {
      const fig = (kind, nm) => {
        /* 中心角は 60〜100°：弦は中心から遠く（直径に見えない），O の名前は弦・半径の反対側に置く */
        const a0 = r.int(0, 359), span = r.int(6, 10) * 10, a1 = a0 + span, O = [0, 0], A = ptAt(O, a0, 2), B = ptAt(O, a1, 2);
        const oPos = (a0 + span / 2 + 180) % 360;
        const objs = [DK.circ(O, 2), DK.pt(O, 'O', oPos, { dot: true, pd: 13 }), DK.pt(A, nm[0], a0 % 360, { dot: true }), DK.pt(B, nm[1], a1 % 360, { dot: true })];
        if (kind === 'chord') objs.push(DK.seg(A, B, { w: 3.6 }));
        else if (kind === 'arc') objs.push(DK.arc(O, 2, a0, a1, { w: 3.6 }));
        else objs.unshift(DK.sect(O, 2, a0, a1, { fill: 'soft', w: 1.7 })), objs.push(DK.ang(O, A, B, '', { r: 0.6 }));
        return Object.assign(exFit(objs, [], 0.4, 112), { al: 'c' });
      };
      const why = { arc: '円周の一部を「弧」という。', chord: '円周上の 2 点を結ぶ線分を「弦」という。', cen: 'おうぎ形の 2 つの半径がつくる角を「中心角」という。' };
      const nms = r.shuffle(NAMES2.slice());
      const ks = r.shuffle(['arc', 'chord', 'cen']);
      const fill = (k, nm) => ({ q: k === 'arc' ? `図の太い曲線は，円周の一部だから $\\ana$ ${nm[0]}${nm[1]}。` : `図の太い線は，円周上の 2 点を結ぶ線分だから $\\ana$ ${nm[0]}${nm[1]}。`, a: TERM[k], fig: fig(k, nm), sp: 2, pts: 2,
        e: `【考え方】${why[k]}\nよって ${TERM[k]} ${nm[0]}${nm[1]}` });
      /* 練習：中心角は「印をつけた角」，もう 1 つは図の太い部分だけから名前を答える（ポイントの文は写さない） */
      const cenQ = (nm) => ({ q: `色をつけたおうぎ形で，印をつけた角 $\\angle ${nm[0]}O${nm[1]}$ を何といいますか。`, a: TERM.cen, fig: fig('cen', nm), sp: 2, pts: 2,
        e: `【考え方】${why.cen}\n印をつけた角は，おうぎ形の 2 つの半径 O${nm[0]}，O${nm[1]} がつくる角なので\n${TERM.cen}` });
      const figQ = (k, nm) => ({ q: `図の太い${k === 'arc' ? '曲' : ''}線を何といいますか。`, a: TERM[k], fig: fig(k, nm), sp: 2, pts: 2,
        e: `【考え方】${why[k]}\n図の太い${k === 'arc' ? '曲' : ''}線は，${k === 'arc' ? '円周の一部' : `円周上の 2 点 ${nm[0]}，${nm[1]} を結ぶ線分`}なので\n${TERM[k]}` });
      return {
        instr: head('円の部分の名前を答えましょう。', '円周の一部は弧，円周上の 2 点を結ぶ線分は弦。\nおうぎ形の 2 つの半径がつくる角は中心角。', '$\\arc{AB}$ は弧 $AB$，線分 $AB$ は弦 $AB$，$\\angle AOB$ は中心角。'),
        grid: 2, items: [fill('arc', nms[0]), fill('chord', nms[1]), cenQ(nms[2]), figQ(r.pick(['arc', 'chord']), nms[3])],
      };
    } });

  /* ---- ステップ：円周の長さ ---- */
  const dist = (r, lo, hi, n) => { const s = new Set(); while (s.size < n) s.add(r.int(lo, hi)); return Array.from(s); };
  T2({ id: 'kiso1_heimen_circum', unit: U, sub: SUB, level: 1, kind: 'block', name: '円周の長さ（π）', kw: KW + '円周 直径 半径 円周率 π',
    gen(r) {
      const [a, b, c, d, e, f] = dist(r, 2, 12, 6);
      const byR = (v) => ({ q: `半径が $${v}$ cm の円の周の長さを求めなさい。`, a: `$${2 * v}\\pi$ cm`, sp: 3, pts: 2,
        e: `【考え方】円周の長さ ＝ 直径 × $\\pi$。直径は 半径 × 2。\n直径：$${v}\\times2=${2 * v}$（cm）\n周の長さ：$${2 * v}\\times\\pi=${2 * v}\\pi$（cm）` });
      const byD = (v) => ({ q: `直径が $${2 * v}$ cm の円の周の長さを求めなさい。`, a: `$${2 * v}\\pi$ cm`, sp: 3, pts: 2,
        e: `【考え方】円周の長さ ＝ 直径 × $\\pi$。直径がわかっているので，そのまま $\\pi$ をかける。\n周の長さ：$${2 * v}\\times\\pi=${2 * v}\\pi$（cm）` });
      return {
        instr: head('円の周の長さを求めましょう。円周率は $\\pi$ とします。', '円周の長さ ＝ 直径 × $\\pi$（直径 ＝ 半径 × 2）。', '半径 $3$ cm の円：直径 $3\\times2=6$，周の長さ $6\\times\\pi=6\\pi$ cm'),
        grid: 2, items: [
          { q: `半径が $${a}$ cm の円。直径は $${a}\\times2=\\ana$ cm，周の長さは 直径 × $\\pi$ ＝ $\\anaw$ cm`, a: seq(2 * a, `${2 * a}\\pi`), sp: 2, pts: 2,
            e: `【考え方】円周の長さ ＝ 直径 × $\\pi$。直径は 半径 × 2。\n直径：$${a}\\times2=${2 * a}$（cm）\n周の長さ：$${2 * a}\\times\\pi=${2 * a}\\pi$（cm）` },
          { q: `直径が $${2 * b}$ cm の円。周の長さは $${2 * b}\\times\\pi=\\anaw$ cm`, a: `$${2 * b}\\pi$`, sp: 2, pts: 2,
            e: `【考え方】円周の長さ ＝ 直径 × $\\pi$。直径がわかっているので，そのまま $\\pi$ をかける。\n周の長さ：$${2 * b}\\times\\pi=${2 * b}\\pi$（cm）` },
          byR(c), byD(d), byR(e), byD(f)],
      };
    } });

  /* ---- ステップ：円の面積 ---- */
  T2({ id: 'kiso1_heimen_area', unit: U, sub: SUB, level: 1, kind: 'block', name: '円の面積（π）', kw: KW + '円 面積 半径 円周率 π',
    gen(r) {
      const [a, b, c, d, e, f] = dist(r, 2, 12, 6);
      const byR = (v) => ({ q: `半径が $${v}$ cm の円の面積を求めなさい。`, a: `$${v * v}\\pi$ cm²`, sp: 3, pts: 2,
        e: `【考え方】円の面積 ＝ 半径 × 半径 × $\\pi$。\n$${v}\\times${v}\\times\\pi=${v * v}\\pi$（cm²）` });
      const byD = (v) => ({ q: `直径が $${2 * v}$ cm の円の面積を求めなさい。`, a: `$${v * v}\\pi$ cm²`, sp: 3, pts: 2,
        e: `【考え方】面積は半径で計算する。まず半径を出す。\n半径：$${2 * v}\\div2=${v}$（cm）\n面積：$${v}\\times${v}\\times\\pi=${v * v}\\pi$（cm²）` });
      return {
        instr: head('円の面積を求めましょう。円周率は $\\pi$ とします。', '円の面積 ＝ 半径 × 半径 × $\\pi$。\n直径がわかっているときは，まず半径を出す。', '半径 $3$ cm の円：$3\\times3\\times\\pi=9\\pi$ cm²'),
        grid: 2, items: [
          { q: `半径が $${a}$ cm の円の面積は $${a}\\times${a}\\times\\pi=\\anaw$ cm²`, a: `$${a * a}\\pi$`, sp: 2, pts: 2,
            e: `【考え方】円の面積 ＝ 半径 × 半径 × $\\pi$。\n$${a}\\times${a}\\times\\pi=${a * a}\\pi$（cm²）` },
          { q: `直径が $${2 * b}$ cm の円。半径は $${2 * b}\\div2=\\ana$ cm，面積は 半径 × 半径 × $\\pi$ ＝ $\\anaw$ cm²`, a: seq(b, `${b * b}\\pi`), sp: 2, pts: 2,
            e: `【考え方】面積は半径で計算する。まず半径を出す。\n半径：$${2 * b}\\div2=${b}$（cm）\n面積：$${b}\\times${b}\\times\\pi=${b * b}\\pi$（cm²）` },
          byR(c), byD(d), byR(e), byD(f)],
      };
    } });

  /* ---- ステップ：おうぎ形の弧の長さ／面積 ---- */
  const cpi = (n) => (n === 1 ? '\\pi' : `${n}\\pi`);
  const SEC_D = [60, 90, 120, 180, 270];
  const secPick = (r, kind, used) => tryUntil(() => [r.int(3, 12), r.pick(SEC_D)], ([R, D]) => {
    const v = kind === 'arc' ? (R * D) / 180 : (R * R * D) / 360;
    return Number.isInteger(v) && v >= 2 && !used.some((u) => u[0] === R && u[1] === D);
  });
  /* おうぎ形の図：文字は等倍（draw の文字の大きさは固定）。図の半径は長さに比例させず，A・B・O の名前は付けない */
  const secFig = (R, D) => {
    const rr = 2.3, a0 = 90 - D / 2, a1 = 90 + D / 2, O = [0, 0], A = ptAt(O, a0, rr), top = [0, rr];
    const ly = D <= 60 ? 1.55 : D <= 90 ? 1.3 : 1;
    const objs = [DK.sect(O, rr, a0, a1, { fill: 'soft', w: 1.5 }), DK.dimAway(O, A, `${R}cm`, top, 0.45),
      DK.arc(O, 0.5, a0, a1, { w: 1.1 }), DK.txt([0, ly], `${D}°`)];
    return Object.assign(exFit(objs, [], 0.5, 130), { al: 'c' });
  };
  const secStep = (kind) => (r) => {
    const used = [], draw = () => { const z = secPick(r, kind, used); used.push(z); return z; };
    const arcV = (R, D) => (R * D) / 180, areaV = (R, D) => (R * R * D) / 360;
    const val = kind === 'arc' ? arcV : areaV;
    const circ = (R) => (kind === 'arc' ? 2 * R : R * R);
    const eLines = (R, D) => (kind === 'arc'
      ? `円周：$${R}\\times2\\times\\pi=${cpi(2 * R)}$（cm）\n弧の長さ：$${cpi(2 * R)}\\times\\frac{${D}}{360}=${cpi(val(R, D))}$（cm）`
      : `円の面積：$${R}\\times${R}\\times\\pi=${cpi(R * R)}$（cm²）\nおうぎ形の面積：$${cpi(R * R)}\\times\\frac{${D}}{360}=${cpi(val(R, D))}$（cm²）`);
    const why = kind === 'arc' ? '弧の長さは，円周の $\\frac{中心角}{360}$。' : 'おうぎ形の面積は，円の面積の $\\frac{中心角}{360}$。';
    const fill = ([R, D]) => ({ q: kind === 'arc'
      ? `円周は $${R}\\times2\\times\\pi=\\anaw$ cm，弧の長さは 円周 × $\\frac{${D}}{360}=\\anaw$ cm`
      : `円の面積は $${R}\\times${R}\\times\\pi=\\anaw$ cm²，おうぎ形の面積は 円の面積 × $\\frac{${D}}{360}=\\anaw$ cm²`,
    a: seq(cpi(circ(R)), cpi(val(R, D))), fig: secFig(R, D), sp: 2, pts: 2, e: `【考え方】${why}\n${eLines(R, D)}` });
    const prac = ([R, D]) => ({ q: `半径が $${R}$ cm，中心角が $${D}°$ のおうぎ形の${kind === 'arc' ? '弧の長さ' : '面積'}を求めなさい。`, a: `$${cpi(val(R, D))}$ ${kind === 'arc' ? 'cm' : 'cm²'}`, sp: 3, pts: 2,
      e: `【考え方】${why}\n${eLines(R, D)}` });
    const z = [draw(), draw(), draw(), draw()];
    return {
      instr: head(kind === 'arc' ? 'おうぎ形の弧の長さを求めましょう。円周率は $\\pi$ とします。' : 'おうぎ形の面積を求めましょう。円周率は $\\pi$ とします。',
        kind === 'arc' ? '弧の長さ ＝ 円周 × $\\frac{中心角}{360}$。' : 'おうぎ形の面積 ＝ 円の面積 × $\\frac{中心角}{360}$。',
        kind === 'arc' ? '半径 $6$ cm，中心角 $60°$：円周 $6\\times2\\times\\pi=12\\pi$，弧 $12\\pi\\times\\frac{60}{360}=2\\pi$ cm' : '半径 $6$ cm，中心角 $60°$：円 $6\\times6\\times\\pi=36\\pi$，おうぎ形 $36\\pi\\times\\frac{60}{360}=6\\pi$ cm²'),
      grid: 2, items: [fill(z[0]), fill(z[1]), prac(z[2]), prac(z[3])],
    };
  };
  T2({ id: 'kiso1_heimen_sector_arc', unit: U, sub: SUB, level: 1, kind: 'block', name: 'おうぎ形の弧の長さ', kw: KW + 'おうぎ形 弧の長さ 中心角 円周', gen: secStep('arc') });
  T2({ id: 'kiso1_heimen_sector_area', unit: U, sub: SUB, level: 1, kind: 'block', name: 'おうぎ形の面積', kw: KW + 'おうぎ形 面積 中心角', gen: secStep('area') });
})();
