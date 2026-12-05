/* ================================================================
   x_kiso1_k1kukan.js — 基礎がため 中1：空間図形（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head } = HS;
  const U = 'kiso1', SUB = 'kukan';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 空間図形 ';
  const KAKU = ['', '', '', '三', '四', '五', '六', '七', '八'];
  const M = (s) => `$${s}$`;
  const sq = (x) => x * x;
  /* 順に A，B（穴うめの答え。文字・語はそのまま書く） */
  const sq2 = (...xs) => (xs.length > 1 ? '順に ' : '') + xs.join('，');
  /* 同じ問題（文・数・図）が 1 つの大問に 2 回出ないように作り直す */
  const T2 = (o) => {
    const g = o.gen;
    o.gen = (r) => tryUntil(() => g(r), (res) => new Set(res.items.map((i) => i.q + JSON.stringify(i.fig ? i.fig.p : ''))).size === res.items.length, 80);
    T(o);
  };
  const PIQ = '円周率は $\\pi$ とします。';

  /* ---------------- 直方体の辺・面（位置関係のステップで使う） ---------------- */
  const V3 = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
  const EDGES = ['AB', 'BC', 'CD', 'AD', 'EF', 'FG', 'GH', 'EH', 'AE', 'BF', 'CG', 'DH'];
  const FACES = [['ABCD', 2], ['EFGH', 2], ['ABFE', 1], ['DCGH', 1], ['ADHE', 0], ['BCGF', 0]];
  const eAxis = (e) => { const p = V3[e[0]], q = V3[e[1]]; for (let i = 0; i < 3; i++) if (p[i] !== q[i]) return i; return -1; };
  const has = (s, ch) => s.indexOf(ch) >= 0;
  /* 辺と辺：平行 / 垂直 / ねじれ（座標から判定） */
  const relEE = (e, f) => (eAxis(e) === eAxis(f) ? '平行' : (has(f, e[0]) || has(f, e[1]) ? '垂直' : 'ねじれ'));
  const edgesOf = (e, rel) => EDGES.filter((x) => x !== e && relEE(e, x) === rel);
  /* 辺と面：ふくまれる / 平行 / 垂直 */
  const relEF = (e, f) => (has(f[0], e[0]) && has(f[0], e[1]) ? 'ふくまれる' : (eAxis(e) === f[1] ? '垂直' : '平行'));
  const nm = (xs, w) => xs.map((x) => w + ' ' + x).join('，');
  const cubFig = { t: 'cuboid', p: { a: 6, b: 4, c: 3, vl: '1' }, sc: 0.62 };
  const pickDistinct = (r, arr, n) => { const s = []; while (s.length < n) { const v = r.pick(arr); if (s.indexOf(v) < 0) s.push(v); } return s; };

  /* ---- ステップ 1：立体の名前 ---- */
  T2({ id: 'kiso1_kukan_name', unit: U, sub: SUB, level: 1, kind: 'block', fixed: true, name: '立体の名前（底面と側面の形）', kw: KW + '角柱 角すい 円柱 円すい 球 名前',
    gen(r) {
      const sc = 0.42;
      const S = {
        cuboid: { fig: { t: 'cuboid', p: { a: 6, b: 4, c: 3 }, sc }, base: '四角', side: '長方形', nm: '四角柱（直方体）' },
        triprism: { fig: { t: 'triprism', p: { a: 4, b: 3 }, sc }, base: '三角', side: '長方形', nm: '三角柱' },
        pyramid: { fig: { t: 'pyramid', p: { a: 6, h: 6 }, sc }, base: '四角', side: '三角形', nm: '四角すい' },
        cylinder: { fig: { t: 'cylinder', p: { r: 3, h: 5 }, sc }, nm: '円柱', e: '2 つの底面が平行で合同な円だから，柱。底面が円の柱だから 円柱。' },
        cone: { fig: { t: 'cone', p: { r: 3, h: 6 }, sc }, nm: '円すい', e: '底面が円で，先がとがっているから，すい。底面が円のすいだから 円すい。' },
        sphere: { fig: { t: 'sphere', p: {}, sc }, nm: '球', e: 'どこから見ても円に見える，ボールの形の立体は 球。（柱でもすいでもない）' },
      };
      const fl = r.shuffle(['cuboid', 'triprism', 'pyramid']);
      const fills = fl.slice(0, 2), left = fl[2];
      const fillItem = (k) => {
        const s = S[k], pyr = k === 'pyramid';
        return { q: `底面は $\\ana$ 形で，${pyr ? '先がとがっている' : '平行で合同な底面が 2 つある'}。だから，名前は $\\ana$`, a: sq2(s.base, s.nm), fig: s.fig,
          e: `【考え方】まず 2 つの底面が平行で合同なら 柱，先がとがっているなら すい。そのあと底面の形を名前の頭につける。\n${pyr ? '先がとがっているから，すい。' : '2 つの底面が平行で合同だから，柱。'}底面は${s.base}形だから ${s.nm}`, sp: 2, pts: 2 };
      };
      const prac = (k) => {
        const s = S[k];
        return { q: '右の立体の名前を答えなさい。', a: s.nm, fig: s.fig,
          e: `【考え方】2 つの底面が平行で合同なら 柱，先がとがっているなら すい。\n${s.e || `${k === 'pyramid' ? '先がとがっているから，すい。' : '2 つの底面が平行で合同だから，柱。'}底面は${s.base}形だから ${s.nm}`}`, sp: 2, pts: 2 };
      };
      return {
        instr: head('立体の名前を答えましょう。', '2 つの底面が平行で合同 → 柱（角柱・円柱）。先がとがっている → すい（角すい・円すい）。\nどこから見ても円に見える，ボールの形 → 球。底面の形が名前の頭につく。',
          '底面が三角形の柱は 三角柱　　底面が円で，先がとがっている立体は 円すい　　ボールの形の立体は 球'),
        grid: 2, items: fills.map(fillItem).concat([prac(left), prac(r.pick(['cylinder', 'cone', 'sphere']))]),
      };
    } });

  /* ---- ステップ 2：面・頂点・辺の数 ---- */
  T2({ id: 'kiso1_kukan_count', unit: U, sub: SUB, level: 1, kind: 'block', name: '角柱・角すいの面・頂点・辺の数', kw: KW + '面 頂点 辺 角柱 角すい 数',
    gen(r) {
      const K = (n) => KAKU[n];
      /* 種類 kind（p：角柱，y：角すい），数えるもの what（f：面，v：頂点，e：辺） */
      const calc = (kind, what, n) => ({ pf: n + 2, pv: n * 2, pe: n * 3, yf: n + 1, yv: n + 1, ye: n * 2 }[kind + what]);
      const expr = (kind, what, n) => ({ pf: `${n}+2`, pv: `${n}\\times 2`, pe: `${n}\\times 3`, yf: `${n}+1`, yv: `${n}+1`, ye: `${n}\\times 2` }[kind + what]);
      const WH = { f: '面', v: '頂点', e: '辺' };
      const why = (kind, what, n) => ({
        pf: `角柱の面は，側面が ${n} 個と，底面が 2 個。`, pv: `角柱の頂点は，底面が 2 つあり，それぞれに ${n} 個ずつある。`, pe: `角柱の辺は，底面の辺が ${n} 本ずつ 2 つ分と，側面をつくる辺が ${n} 本。$${n}+${n}+${n}$ で $${n}\\times 3$。`,
        yf: `角すいの面は，側面が ${n} 個と，底面が 1 個。`, yv: `角すいの頂点は，底面に ${n} 個と，てっぺんに 1 個。`, ye: `角すいの辺は，底面の辺が ${n} 本と，てっぺんから底面へのびる辺が ${n} 本。$${n}+${n}$ で $${n}\\times 2$。` }[kind + what]);
      const full = (kind, what, n) => { const v = calc(kind, what, n); return `【考え方】${why(kind, what, n)}\n$${expr(kind, what, n)}=${v}$`; };
      const nameOf = (kind, n) => `${K(n)}角${kind === 'p' ? '柱' : 'すい'}`;
      const fill = (kind, what, n) => {
        const ex = expr(kind, what, n), op = ex.replace(String(n), '\\ana');
        return { q: `${nameOf(kind, n)}の${WH[what]}の数は $${op}=\\ana$`, a: sq2(n, calc(kind, what, n)), e: full(kind, what, n), sp: 2, pts: 2 };
      };
      const prac = (kind, what, n) => ({ q: `${nameOf(kind, n)}の${WH[what]}の数を答えなさい。`, a: `$${calc(kind, what, n)}$`, e: full(kind, what, n) + `\nよって $${calc(kind, what, n)}$`, sp: 6, pts: 2 });
      const ns = r.shuffle([3, 4, 5, 6, 7, 8]);
      const pc = r.shuffle([['p', 'v'], ['p', 'e'], ['y', 'f'], ['y', 'v']]);
      return {
        instr: head('角柱・角すいの面・頂点・辺の数を求めましょう。', '角柱の面の数 ＝ 側面 $n$ こ ＋ 底面 2 こ。頂点は 底面 2 つ分，辺は 底面の辺 2 つ分と 側面の辺。\n角すいの面の数 ＝ 側面 $n$ こ ＋ 底面 1 こ。頂点は 底面の $n$ こ ＋ てっぺん 1 こ。\n（底面が $n$ 角形のとき）短く書くと　角柱：面 $n+2$，頂点 $n\\times 2$，辺 $n\\times 3$　　角すい：面 $n+1$，頂点 $n+1$，辺 $n\\times 2$',
          '五角柱の面の数は $5+2=7$　　六角すいの辺の数は $6\\times 2=12$'),
        grid: 2, items: [fill('p', 'f', ns[0]), fill('y', 'e', ns[1])].concat(pc.slice(0, 2).map((z, i) => prac(z[0], z[1], ns[2 + i]))),
      };
    } });

  /* ---- ステップ 3：辺と辺の位置関係 ---- */
  T2({ id: 'kiso1_kukan_pos_ee', unit: U, sub: SUB, level: 1, kind: 'block', name: '辺と辺の位置関係（平行・垂直・ねじれ）', kw: KW + '平行 垂直 ねじれの位置 辺 直方体',
    gen(r) {
      const en = (e) => `辺 ${e}`;
      const exp = { 平行: '同じ向きの辺どうしは平行。', 垂直: '1 つの頂点で直角に交わる辺どうしは垂直。', ねじれ: '平行でなく，交わらない辺どうしは ねじれの位置。' };
      const [e1, e2, e3, e4, e5, e6] = pickDistinct(r, EDGES, 6);
      /* 穴うめ 1：平行な辺（3 本のうち最後の 1 本をうめる） */
      const par = edgesOf(e1, '平行');
      const f1 = { q: `辺 ${e1} に平行な辺は，${nm(par.slice(0, 2), '辺')}，辺 $\\ana$`, a: par[2],
        e: `【考え方】辺 ${e1} と同じ向きの辺をさがす。同じ向きの辺は 4 本ずつあるので，${e1} 以外の 3 本が平行。\n平行な辺は ${nm(par, '辺')}`, sp: 2, pts: 2 };
      /* 穴うめ 2：ねじれの位置 */
      const sk = r.pick(edgesOf(e2, 'ねじれ'));
      const f2 = { q: `辺 ${e2} と辺 ${sk} は，平行でなく，交わらない。だから $\\anaw$ の位置にある。`, a: 'ねじれ',
        e: `【考え方】平行でなく，交わらない 2 つの辺は ねじれの位置。\n辺 ${e2} と辺 ${sk} は平行でなく，交わらない。\nよって ねじれ（の位置）` , sp: 2, pts: 2 };
      const list = (e, rel, label) => { const xs = edgesOf(e, rel); return { q: `辺 ${e} ${label}辺をすべて答えなさい。`, a: nm(xs, '辺'), e: `【考え方】${exp[rel]}\n辺 ${e} と${rel === 'ねじれ' ? 'ねじれの位置にある' : rel === '平行' ? '平行な' : '垂直に交わる'}辺は ${nm(xs, '辺')}`, sp: 4, pts: 2 }; };
      const g = list(e3, '垂直', 'と垂直に交わる'), s = list(e4, 'ねじれ', 'とねじれの位置にある');
      const pairs = tryUntil(() => [e5, e6].map((x, i) => { const y = r.pick(EDGES.filter((z) => z !== x)); return [x, y]; }), (z) => z[0][0] + z[0][1] !== z[1][0] + z[1][1]);
      const rel = (x, y) => { const re = relEE(x, y); return { q: `辺 ${x} と辺 ${y} の位置関係を，平行・垂直・ねじれのうちから選んで答えなさい。`, a: re === '垂直' ? '垂直' : re, e: `【考え方】${exp[re]}\n辺 ${x} と辺 ${y} は ${re === 'ねじれ' ? 'ねじれの位置' : re === '平行' ? '平行' : '垂直に交わる'}。`, sp: 4, pts: 2 }; };
      return {
        instr: head('右の直方体で，辺と辺の位置関係を答えましょう。', '平行：同じ向きで，交わらない。　垂直：直角に交わる。\nねじれの位置：平行でなく，交わらない（同じ平面にない）。',
          '辺 AB と辺 CD は平行　　辺 AB と辺 AD は垂直　　辺 AB と辺 CG はねじれの位置'),
        grid: 2, fig: cubFig, items: [f1, f2, list(e5, '平行', 'に平行な'), g, s, rel(pairs[1][0], pairs[1][1])],
      };
    } });

  /* ---- ステップ 4：辺と面・面と面の位置関係 ---- */
  T2({ id: 'kiso1_kukan_pos_ef', unit: U, sub: SUB, level: 1, kind: 'block', name: '辺と面・面と面の位置関係', kw: KW + '平行 垂直 面 辺 直方体',
    gen(r) {
      const fn = (xs) => xs.map((x) => '面 ' + x[0]).join('，');
      const par = (f) => FACES.filter((z) => z[1] === f[1] && z[0] !== f[0]);
      const perp = (f) => FACES.filter((z) => z[1] !== f[1]);
      const eF = (e, rel) => FACES.filter((z) => relEF(e, z) === rel);
      const fE = (f, rel) => EDGES.filter((x) => relEF(x, f) === rel);
      const [fa, fb, fc, fd] = r.shuffle(FACES), [e1, e2, e3, e4] = pickDistinct(r, EDGES, 4);
      const ffRel = { q: `面 ${fa[0]} に平行な面は，面 $\\anaw$`, a: par(fa)[0][0],
        e: `【考え方】直方体では，向かい合う面が平行。\n面 ${fa[0]} と向かい合う面は 面 ${par(fa)[0][0]}`, sp: 2, pts: 2 };
      const e0 = r.pick(EDGES.filter((x) => relEF(x, fb) === '平行'));
      const efRel = { q: `辺 ${e0} は面 ${fb[0]} と交わらない。だから 辺 ${e0} と面 ${fb[0]} は $\\anaw$ である。`, a: '平行',
        e: `【考え方】辺と面が交わらないとき，その辺と面は平行。\n辺 ${e0} は面 ${fb[0]} と交わらないから 平行`, sp: 2, pts: 2 };
      const p1 = { q: `面 ${fc[0]} に垂直な面をすべて答えなさい。`, a: fn(perp(fc)), e: `【考え方】直方体では，となり合う面が垂直。面 ${fc[0]} と，向かい合う面（平行）以外の 4 つの面が垂直。\n${fn(perp(fc))}`, sp: 4, pts: 2 };
      const p2 = { q: `面 ${fd[0]} に平行な辺をすべて答えなさい。`, a: nm(fE(fd, '平行'), '辺'), e: `【考え方】面 ${fd[0]} と向かい合う面の 4 本の辺は，面 ${fd[0]} と交わらないので平行。\n${nm(fE(fd, '平行'), '辺')}`, sp: 4, pts: 2 };
      const p3 = { q: `辺 ${e1} に垂直な面をすべて答えなさい。`, a: fn(eF(e1, '垂直')), e: `【考え方】辺 ${e1} のどちらかのはしの点をふくみ，辺 ${e1} をふくまない面が，辺 ${e1} に垂直。\n${fn(eF(e1, '垂直'))}`, sp: 4, pts: 2 };
      const p4 = { q: `辺 ${e2} に平行な面をすべて答えなさい。`, a: fn(eF(e2, '平行')), e: `【考え方】辺 ${e2} をふくむ 2 つの面と，辺 ${e2} に垂直な 2 つの面をのぞいた 2 つの面が平行。\n${fn(eF(e2, '平行'))}`, sp: 4, pts: 2 };
      void e3; void e4;
      return {
        instr: head('右の直方体で，辺と面，面と面の位置関係を答えましょう。', '向かい合う面は平行，となり合う面は垂直。辺が面に直角に交わるとき垂直，交わらないとき平行。',
          '面 ABCD と面 EFGH は平行　　面 ABCD と面 ABFE は垂直　　辺 AE と面 ABCD は垂直　　辺 EF と面 ABCD は平行'),
        grid: 2, fig: cubFig, items: [ffRel, efRel, p1, p2, p3, p4],
      };
    } });

  /* ---- ステップ 5：柱の体積 ---- */
  T2({ id: 'kiso1_kukan_vol_prism', unit: U, sub: SUB, level: 1, kind: 'block', name: '柱の体積（底面積×高さ）', kw: KW + '体積 角柱 円柱 底面積',
    gen(r) {
      const sc = 0.62;
      const [a1, b1] = [r.int(3, 7), r.int(3, 7)], c1 = r.int(2, 8);
      const cubFill = { q: `縦 ${a1} cm，横 ${b1} cm，高さ ${c1} cm の直方体。底面積 $${a1}\\times ${b1}=\\ana$ cm²，体積 $\\ana\\times ${c1}=\\ana$ cm³`, a: sq2(a1 * b1, a1 * b1, a1 * b1 * c1),
        e: `【考え方】柱の体積は 底面積×高さ。直方体の底面は 縦×横 の長方形。\n底面積：$${a1}\\times ${b1}=${a1 * b1}$\n体積：$${a1 * b1}\\times ${c1}=${a1 * b1 * c1}$`, sp: 2, pts: 2 };
      const r2 = r.int(2, 6), h2 = r.int(2, 9);
      const cylFill = { q: `底面の半径 ${r2} cm，高さ ${h2} cm の円柱。底面積 $\\pi\\times ${r2}^{2}=\\ana\\pi$ cm²，体積 $\\ana\\pi\\times ${h2}=\\ana\\pi$ cm³`, a: sq2(sq(r2), sq(r2), sq(r2) * h2),
        e: `【考え方】柱の体積は 底面積×高さ。円柱の底面は半径 ${r2} cm の円。\n底面積：$\\pi\\times ${r2}^{2}=${sq(r2)}\\pi$\n体積：$${sq(r2)}\\pi\\times ${h2}=${sq(r2) * h2}\\pi$`, sp: 2, pts: 2 };
      const S = r.pick([8, 12, 15, 18, 20, 24]), h3 = r.int(3, 9);
      const given = { q: `底面積が $${S}$ cm²，高さが $${h3}$ cm の角柱の体積を求めなさい。`, a: `$${S * h3}$ cm³`, e: `【考え方】柱の体積は 底面積×高さ。\n$${S}\\times ${h3}=${S * h3}$\nよって $${S * h3}$ cm³`, sp: 6, pts: 2 };
      const [a4, b4] = [r.int(3, 9), r.int(3, 9)], c4 = r.int(2, 9);
      const cub = { q: '右の直方体の体積を求めなさい。', a: `$${a4 * b4 * c4}$ cm³`, fig: { t: 'cuboid', p: { a: a4, b: b4, c: c4, la: a4 + 'cm', lb: b4 + 'cm', lc: c4 + 'cm' }, sc },
        e: `【考え方】柱の体積は 底面積×高さ。底面積は $${a4}\\times ${b4}=${a4 * b4}$\n体積：$${a4 * b4}\\times ${c4}=${a4 * b4 * c4}$\nよって $${a4 * b4 * c4}$ cm³`, sp: 2, pts: 2 };
      const r5 = r.int(2, 9), h5 = r.int(2, 10);
      const cyl = { q: '右の円柱の体積を求めなさい。', a: `$${sq(r5) * h5}\\pi$ cm³`, fig: { t: 'cylinder', p: { r: r5, h: h5, rl: r5 + 'cm', hl: h5 + 'cm' }, sc },
        e: `【考え方】柱の体積は 底面積×高さ。底面積は $\\pi\\times ${r5}^{2}=${sq(r5)}\\pi$\n体積：$${sq(r5)}\\pi\\times ${h5}=${sq(r5) * h5}\\pi$\nよって $${sq(r5) * h5}\\pi$ cm³`, sp: 2, pts: 2 };
      const [a6, b6] = tryUntil(() => [r.int(3, 9), r.int(3, 9)], (z) => z[0] !== z[1] && (z[0] * z[1]) % 2 === 0), h6 = r.int(3, 10);
      const tri = { q: '右の三角柱の体積を求めなさい。底面は直角三角形です。', a: `$${tx(F(a6 * b6 * h6, 2))}$ cm³`, fig: { t: 'triprism', p: { a: a6, b: b6, la: a6 + 'cm', lb: b6 + 'cm', lh: h6 + 'cm' }, sc },
        e: `【考え方】柱の体積は 底面積×高さ。底面は直角三角形で，直角をはさむ辺が ${a6} cm と ${b6} cm。\n底面積：$${a6}\\times ${b6}\\div 2=${tx(F(a6 * b6, 2))}$\n体積：$${tx(F(a6 * b6, 2))}\\times ${h6}=${tx(F(a6 * b6 * h6, 2))}$\nよって $${tx(F(a6 * b6 * h6, 2))}$ cm³`, sp: 2, pts: 2 };
      chkEq(F(a6 * b6, 2).mul(h6), F(a6 * b6 * h6, 2), '三角柱の体積');
      return {
        instr: head('柱の体積を求めましょう。' + PIQ, '柱の体積 ＝ 底面積 × 高さ',
          '底面積が $12$ cm²，高さが $5$ cm の柱の体積は $12\\times 5=60$ cm³'),
        grid: 2, items: [cubFill, cylFill, given, tri],
      };
    } });

  /* ---- ステップ 6：すいの体積 ---- */
  T2({ id: 'kiso1_kukan_vol_cone', unit: U, sub: SUB, level: 1, kind: 'block', name: 'すいの体積（1/3×底面積×高さ）', kw: KW + '体積 角すい 円すい 三分の一',
    gen(r) {
      const sc = 0.42;
      const pyr = () => { const [a, h] = tryUntil(() => [r.int(3, 9), r.int(3, 9)], (z) => (sq(z[0]) * z[1]) % 3 === 0 && z[1] !== 3); return [a, h]; };
      const con = () => { const [a, h] = tryUntil(() => [r.int(2, 6), r.int(3, 9)], (z) => (sq(z[0]) * z[1]) % 3 === 0 && z[1] !== 3); return [a, h]; };
      const pFig = (a, h) => ({ t: 'pyramid', p: { a, h, la: a + 'cm', lh: h + 'cm' }, sc });
      const cFig = (r0, h) => ({ t: 'cone', p: { r: r0, h, rl: r0 + 'cm', hl: h + 'cm' }, sc });
      const [a1, h1] = pyr(), [r2, h2] = con();
      const pyrFill = { q: `底面が 1 辺 ${a1} cm の正方形で，高さ ${h1} cm の正四角すい。底面積 $${a1}\\times ${a1}=\\ana$ cm²，体積 $\\frac{1}{3}\\times\\ana\\times ${h1}=\\ana$ cm³`, a: sq2(sq(a1), sq(a1), sq(a1) * h1 / 3),
        e: `【考え方】すいの体積は $\\frac{1}{3}$×底面積×高さ。底面は 1 辺 ${a1} cm の正方形。\n底面積：$${a1}\\times ${a1}=${sq(a1)}$\n体積：$\\frac{1}{3}\\times ${sq(a1)}\\times ${h1}=${sq(a1) * h1 / 3}$`, sp: 2, pts: 2 };
      const conFill = { q: `底面の半径 ${r2} cm，高さ ${h2} cm の円すい。底面積 $\\pi\\times ${r2}^{2}=\\ana\\pi$ cm²，体積 $\\frac{1}{3}\\times\\ana\\pi\\times ${h2}=\\ana\\pi$ cm³`, a: sq2(sq(r2), sq(r2), sq(r2) * h2 / 3),
        e: `【考え方】すいの体積は $\\frac{1}{3}$×底面積×高さ。底面は半径 ${r2} cm の円。\n底面積：$\\pi\\times ${r2}^{2}=${sq(r2)}\\pi$\n体積：$\\frac{1}{3}\\times ${sq(r2)}\\pi\\times ${h2}=${sq(r2) * h2 / 3}\\pi$`, sp: 2, pts: 2 };
      const [S, h3] = r.pick([[6, 5], [9, 4], [15, 4], [18, 5], [24, 4], [6, 8], [9, 7], [12, 7]]);
      const given = { q: `底面積が $${S}$ cm²，高さが $${h3}$ cm の角すいの体積を求めなさい。`, a: `$${S * h3 / 3}$ cm³`, e: `【考え方】すいの体積は $\\frac{1}{3}$×底面積×高さ。\n$\\frac{1}{3}\\times ${S}\\times ${h3}=${S * h3 / 3}$\nよって $${S * h3 / 3}$ cm³`, sp: 6, pts: 2 };
      const [r4, h4] = con(), [a5, h5] = pyr();
      const cone = { q: `底面の半径が ${r4} cm，高さが ${h4} cm の円すいの体積を求めなさい。`, a: `$${sq(r4) * h4 / 3}\\pi$ cm³`, e: `【考え方】すいの体積は $\\frac{1}{3}$×底面積×高さ。底面積は $\\pi\\times ${r4}^{2}=${sq(r4)}\\pi$\n体積：$\\frac{1}{3}\\times ${sq(r4)}\\pi\\times ${h4}=${sq(r4) * h4 / 3}\\pi$\nよって $${sq(r4) * h4 / 3}\\pi$ cm³`, sp: 2, pts: 2 };
      const pm = { q: `底面が 1 辺 ${a5} cm の正方形で，高さが ${h5} cm の正四角すいの体積を求めなさい。`, a: `$${sq(a5) * h5 / 3}$ cm³`, e: `【考え方】すいの体積は $\\frac{1}{3}$×底面積×高さ。底面積は $${a5}\\times ${a5}=${sq(a5)}$\n体積：$\\frac{1}{3}\\times ${sq(a5)}\\times ${h5}=${sq(a5) * h5 / 3}$\nよって $${sq(a5) * h5 / 3}$ cm³`, sp: 2, pts: 2 };
      return {
        instr: head('すいの体積を求めましょう。' + PIQ, 'すいの体積 ＝ $\\frac{1}{3}$ × 底面積 × 高さ（柱の体積の $\\frac{1}{3}$）',
          '底面積が $12$ cm²，高さが $5$ cm のすいの体積は $\\frac{1}{3}\\times 12\\times 5=20$ cm³'),
        grid: 2, items: [pyrFill, conFill, given, r.chance(0.5) ? cone : pm],
      };
    } });

  /* ---- ステップ 7：円柱の展開図と側面積 ---- */
  T2({ id: 'kiso1_kukan_cyl_side', unit: U, sub: SUB, level: 1, kind: 'block', name: '円柱の側面積（展開図の長方形）', kw: KW + '円柱 展開図 側面積 円周 長方形',
    gen(r) {
      const sc = 0.5;
      const cF = (r0, h) => ({ t: 'cylinder', p: { r: r0, h, rl: r0 + 'cm', hl: h + 'cm' }, sc });
      /* 例（半径 3，高さ 5）と同じ値の問題は出さない */
      const [r1, r2, r3, r4, r5] = tryUntil(() => [r.int(2, 6), r.int(2, 6), r.int(2, 8), r.int(2, 8), r.int(2, 9)], (z) => new Set(z).size >= 4 && z[0] !== 3 && z[2] !== 3);
      const [h2, h3, h4, h5] = tryUntil(() => [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(2, 9)], (z) => !(r2 === 3 && z[0] === 5) && !(r4 === 3 && z[2] === 5) && !(r5 === 3 && z[3] === 5));
      const circ = (r0) => `$2\\times\\pi\\times ${r0}=${2 * r0}\\pi$`;
      const f1 = { q: `底面の半径 ${r1} cm の円柱。側面の横の長さは，円周 $2\\times\\pi\\times ${r1}=\\ana\\pi$ cm`, a: `$${2 * r1}$`,
        e: `【考え方】展開図の側面の横は，底面の円周と同じ長さ。円周は $2\\times\\pi\\times$半径。\n$2\\times\\pi\\times ${r1}=${2 * r1}\\pi$`, sp: 2, pts: 2 };
      const f2 = { q: `底面の半径 ${r2} cm，高さ ${h2} cm の円柱。横 $2\\times\\pi\\times ${r2}=\\ana\\pi$ cm，側面積 $\\ana\\pi\\times ${h2}=\\ana\\pi$ cm²`, a: sq2(2 * r2, 2 * r2, 2 * r2 * h2),
        e: `【考え方】側面は 縦が高さ，横が円周の長方形。側面積 ＝ 横×縦。\n横：$2\\times\\pi\\times ${r2}=${2 * r2}\\pi$\n側面積：$${2 * r2}\\pi\\times ${h2}=${2 * r2 * h2}\\pi$`, sp: 2, pts: 2 };
      const p1 = { q: '右の円柱の側面の，横の長さ（円周）を求めなさい。', a: `$${2 * r3}\\pi$ cm`, fig: cF(r3, h3), e: `【考え方】側面の横は，底面の円周と同じ。円周は $2\\times\\pi\\times$半径。\n円周：${circ(r3)}\nよって $${2 * r3}\\pi$ cm`, sp: 2, pts: 2 };
      const p2 = { q: `底面の半径が ${r4} cm，高さが ${h4} cm の円柱の側面積を求めなさい。`, a: `$${2 * r4 * h4}\\pi$ cm²`, e: `【考え方】側面は 縦が高さ，横が円周の長方形。側面積 ＝ 円周×高さ。\n円周：${circ(r4)}\n側面積：$${2 * r4}\\pi\\times ${h4}=${2 * r4 * h4}\\pi$\nよって $${2 * r4 * h4}\\pi$ cm²`, sp: 2, pts: 2 };
      const p3 = { q: `底面の半径が $${r5}$ cm，高さが $${h5}$ cm の円柱の側面積を求めなさい。`, a: `$${2 * r5 * h5}\\pi$ cm²`, e: `【考え方】側面積 ＝ 円周×高さ。円周は $2\\times\\pi\\times$半径。\n円周：${circ(r5)}\n側面積：$${2 * r5}\\pi\\times ${h5}=${2 * r5 * h5}\\pi$\nよって $${2 * r5 * h5}\\pi$ cm²`, sp: 8, pts: 2 };
      return {
        instr: head('円柱の側面積を求めましょう。' + PIQ, '円柱の側面は，開くと長方形。縦 ＝ 高さ，横 ＝ 底面の円周 $2\\times\\pi\\times$半径。\n側面積 ＝ 横 × 縦',
          '半径 $3$ cm，高さ $5$ cm の円柱は，横 $2\\times\\pi\\times 3=6\\pi$，側面積 $6\\pi\\times 5=30\\pi$ cm²'),
        grid: 2, items: [f1, f2, p2, p3],
      };
    } });

  /* ---- ステップ 8：柱の表面積 ---- */
  T2({ id: 'kiso1_kukan_surf', unit: U, sub: SUB, level: 1, kind: 'block', name: '柱の表面積（側面積＋底面積×2）', kw: KW + '表面積 側面積 底面積 円柱 角柱',
    gen(r) {
      const sc = 0.7;
      const cF = (r0, h) => ({ t: 'cylinder', p: { r: r0, h, rl: r0 + 'cm', hl: h + 'cm' }, sc });
      const r1 = r.int(2, 5), h1 = r.int(2, 8);
      const f1 = { q: `底面の半径 ${r1} cm，高さ ${h1} cm の円柱。側面積 $2\\pi\\times ${r1}\\times ${h1}=\\ana\\pi$，底面積 $\\pi\\times ${r1}^{2}=\\ana\\pi$，表面積 $\\ana\\pi$ cm²`, a: sq2(2 * r1 * h1, sq(r1), 2 * r1 * h1 + 2 * sq(r1)),
        e: `【考え方】表面積 ＝ 側面積 ＋ 底面積×2。\n側面積：$2\\pi\\times ${r1}\\times ${h1}=${2 * r1 * h1}\\pi$\n底面積：$\\pi\\times ${r1}^{2}=${sq(r1)}\\pi$\n表面積：$${2 * r1 * h1}\\pi+${sq(r1)}\\pi\\times 2=${2 * r1 * h1 + 2 * sq(r1)}\\pi$`, sp: 2, pts: 2 };
      const [a2, b2] = [r.int(3, 6), r.int(2, 5)], c2 = r.int(2, 6);
      const f2 = { q: `縦 ${b2} cm，横 ${a2} cm，高さ ${c2} cm の直方体。側面積 $(${a2}+${b2})\\times 2\\times ${c2}=\\ana$，底面積 $${a2}\\times ${b2}=\\ana$，表面積 $\\ana$ cm²`, a: sq2((a2 + b2) * 2 * c2, a2 * b2, (a2 + b2) * 2 * c2 + 2 * a2 * b2),
        e: `【考え方】表面積 ＝ 側面積 ＋ 底面積×2。側面積は（底面の周の長さ）×高さ。\n側面積：$(${a2}+${b2})\\times 2\\times ${c2}=${(a2 + b2) * 2 * c2}$\n底面積：$${a2}\\times ${b2}=${a2 * b2}$\n表面積：$${(a2 + b2) * 2 * c2}+${a2 * b2}\\times 2=${(a2 + b2) * 2 * c2 + 2 * a2 * b2}$`, sp: 2, pts: 2 };
      const [r3, h3] = [r.int(2, 6), r.int(2, 9)];
      const p1 = { q: '右の円柱の表面積を求めなさい。', a: `$${2 * r3 * h3 + 2 * sq(r3)}\\pi$ cm²`, fig: cF(r3, h3), e: `【考え方】表面積 ＝ 側面積 ＋ 底面積×2。\n側面積：$2\\pi\\times ${r3}\\times ${h3}=${2 * r3 * h3}\\pi$\n底面積：$\\pi\\times ${r3}^{2}=${sq(r3)}\\pi$\n表面積：$${2 * r3 * h3}\\pi+${sq(r3)}\\pi\\times 2=${2 * r3 * h3 + 2 * sq(r3)}\\pi$\nよって $${2 * r3 * h3 + 2 * sq(r3)}\\pi$ cm²`, sp: 2, pts: 2 };
      const [r4, h4] = tryUntil(() => [r.int(2, 8), r.int(3, 10)], (z) => z[0] !== r3 || z[1] !== h3);
      const p2 = { q: `底面の半径が $${r4}$ cm，高さが $${h4}$ cm の円柱の表面積を求めなさい。`, a: `$${2 * r4 * h4 + 2 * sq(r4)}\\pi$ cm²`, e: `【考え方】表面積 ＝ 側面積 ＋ 底面積×2。\n側面積：$2\\pi\\times ${r4}\\times ${h4}=${2 * r4 * h4}\\pi$\n底面積：$\\pi\\times ${r4}^{2}=${sq(r4)}\\pi$\n表面積：$${2 * r4 * h4}\\pi+${sq(r4)}\\pi\\times 2=${2 * r4 * h4 + 2 * sq(r4)}\\pi$\nよって $${2 * r4 * h4 + 2 * sq(r4)}\\pi$ cm²`, sp: 8, pts: 2 };
      const [a5, b5, c5] = tryUntil(() => [r.int(3, 9), r.int(3, 9), r.int(2, 8)], (z) => z[0] !== a2 || z[1] !== b2 || z[2] !== c2);
      const p3 = { q: '右の直方体の表面積を求めなさい。', a: `$${2 * (a5 * b5 + b5 * c5 + c5 * a5)}$ cm²`, fig: { t: 'cuboid', p: { a: a5, b: b5, c: c5, la: a5 + 'cm', lb: b5 + 'cm', lc: c5 + 'cm' }, sc },
        e: `【考え方】表面積 ＝ 側面積 ＋ 底面積×2。底面は 縦 ${b5} cm，横 ${a5} cm の長方形，高さは ${c5} cm。\n側面積：$(${a5}+${b5})\\times 2\\times ${c5}=${(a5 + b5) * 2 * c5}$\n底面積：$${a5}\\times ${b5}=${a5 * b5}$\n表面積：$${(a5 + b5) * 2 * c5}+${a5 * b5}\\times 2=${2 * (a5 * b5 + b5 * c5 + c5 * a5)}$\nよって $${2 * (a5 * b5 + b5 * c5 + c5 * a5)}$ cm²`, sp: 2, pts: 2 };
      chkEq((a5 + b5) * 2 * c5 + 2 * a5 * b5, 2 * (a5 * b5 + b5 * c5 + c5 * a5), '直方体の表面積');
      return {
        instr: head('柱の表面積を求めましょう。' + PIQ, '表面積 ＝ 側面積 ＋ 底面積 × 2\n側面積 ＝ 底面のまわりの長さ × 高さ',
          '半径 $2$ cm，高さ $5$ cm の円柱：側面積 $2\\pi\\times 2\\times 5=20\\pi$，底面積 $\\pi\\times 2^{2}=4\\pi$，表面積 $20\\pi+4\\pi\\times 2=28\\pi$ cm²'),
        grid: 2, items: [f1, f2, p3, p2],
      };
    } });

  /* ---- ステップ 9：円すいの側面積・表面積 ---- */
  T2({ id: 'kiso1_kukan_cone_surf', unit: U, sub: SUB, level: 1, kind: 'block', name: '円すいの側面積・表面積', kw: KW + '円すい 側面積 表面積 母線 展開図',
    gen(r) {
      const sc = 0.62;
      const pool = [[2, 5], [2, 6], [2, 8], [3, 5], [3, 7], [3, 9], [4, 6], [4, 8], [5, 8], [5, 10], [6, 9], [3, 8]];
      const [z1, z2, z3, z4, z5] = r.shuffle(pool);
      const cF = (r0, l) => ({ t: 'cone', p: { r: r0, h: Math.sqrt(sq(l) - sq(r0)), rl: r0 + 'cm', ll: '母線 ' + l + 'cm' }, sc });
      const side = ([r0, l]) => l * r0, base = ([r0]) => sq(r0), surf = (z) => side(z) + base(z);
      const wh = '円すいの側面積 ＝ 母線 × 半径 × $\\pi$';
      const f1 = { q: `母線 ${z1[1]} cm，底面の半径 ${z1[0]} cm の円すい。側面積 $${z1[1]}\\times ${z1[0]}\\times\\pi=\\ana\\pi$ cm²`, a: `$${side(z1)}$`,
        e: `【考え方】${wh}。母線は ${z1[1]} cm，半径は ${z1[0]} cm。\n$${z1[1]}\\times ${z1[0]}\\times\\pi=${side(z1)}\\pi$`, sp: 2, pts: 2 };
      const f2 = { q: `母線 ${z2[1]} cm，底面の半径 ${z2[0]} cm の円すい。側面積 $\\ana\\pi$，底面積 $${z2[0]}\\times ${z2[0]}\\times\\pi=\\ana\\pi$，表面積 $\\ana\\pi$ cm²`, a: sq2(side(z2), base(z2), surf(z2)),
        e: `【考え方】表面積 ＝ 側面積 ＋ 底面積。${wh}。\n側面積：$${z2[1]}\\times ${z2[0]}\\times\\pi=${side(z2)}\\pi$\n底面積：$${z2[0]}\\times ${z2[0]}\\times\\pi=${base(z2)}\\pi$\n表面積：$${side(z2)}\\pi+${base(z2)}\\pi=${surf(z2)}\\pi$`, sp: 2, pts: 2 };
      const p1 = { q: '右の円すいの側面積を求めなさい。', a: `$${side(z3)}\\pi$ cm²`, fig: cF(...z3), e: `【考え方】${wh}。母線は ${z3[1]} cm，半径は ${z3[0]} cm。\n$${z3[1]}\\times ${z3[0]}\\times\\pi=${side(z3)}\\pi$\nよって $${side(z3)}\\pi$ cm²`, sp: 2, pts: 2 };
      const p2 = { q: '右の円すいの表面積を求めなさい。', a: `$${surf(z4)}\\pi$ cm²`, fig: cF(...z4), e: `【考え方】表面積 ＝ 側面積 ＋ 底面積。\n側面積：$${z4[1]}\\times ${z4[0]}\\times\\pi=${side(z4)}\\pi$\n底面積：$${z4[0]}\\times ${z4[0]}\\times\\pi=${base(z4)}\\pi$\n表面積：$${side(z4)}\\pi+${base(z4)}\\pi=${surf(z4)}\\pi$\nよって $${surf(z4)}\\pi$ cm²`, sp: 2, pts: 2 };
      const p3 = { q: `底面の半径が $${z5[0]}$ cm，母線の長さが $${z5[1]}$ cm の円すいの表面積を求めなさい。`, a: `$${surf(z5)}\\pi$ cm²`, e: `【考え方】表面積 ＝ 側面積 ＋ 底面積。\n側面積：$${z5[1]}\\times ${z5[0]}\\times\\pi=${side(z5)}\\pi$\n底面積：$${z5[0]}\\times ${z5[0]}\\times\\pi=${base(z5)}\\pi$\n表面積：$${side(z5)}\\pi+${base(z5)}\\pi=${surf(z5)}\\pi$\nよって $${surf(z5)}\\pi$ cm²`, sp: 8, pts: 2 };
      return {
        instr: head('円すいの側面積・表面積を求めましょう。' + PIQ, '側面積 ＝ 母線 × 半径 × $\\pi$（母線は，頂点から底面の円周までの長さ）。\n表面積 ＝ 側面積 ＋ 底面積',
          '母線 $6$ cm，半径 $2$ cm：側面積 $6\\times 2\\times\\pi=12\\pi$，底面積 $2\\times 2\\times\\pi=4\\pi$，表面積 $12\\pi+4\\pi=16\\pi$ cm²'),
        grid: 2, items: [f1, f2, p2, p3],
      };
    } });

  /* ---- ステップ 10：球の体積と表面積 ---- */
  T2({ id: 'kiso1_kukan_sphere', unit: U, sub: SUB, level: 1, kind: 'block', name: '球の体積と表面積', kw: KW + '球 体積 表面積 半径',
    gen(r) {
      const sc = 0.62;
      const sF = (r0) => ({ t: 'sphere', p: { rl: r0 + 'cm' }, sc });
      /* 例は半径 3 の体積・半径 2 の表面積。同じ値は出さない */
      const vr = r.shuffle([6, 9]), sr = r.shuffle([3, 4, 5, 6, 7, 8, 9]);
      const V = (x) => 4 * x * x * x / 3, S = (x) => 4 * x * x;
      const f1 = { q: `半径 ${vr[0]} cm の球。体積 $\\frac{4}{3}\\pi\\times ${vr[0]}^{3}=\\frac{4}{3}\\pi\\times\\ana=\\ana\\pi$ cm³`, a: sq2(vr[0] ** 3, V(vr[0])),
        e: `【考え方】球の体積は $\\frac{4}{3}\\pi\\times$半径の 3 乗。半径は ${vr[0]} cm。\n$${vr[0]}^{3}=${vr[0]}\\times ${vr[0]}\\times ${vr[0]}=${vr[0] ** 3}$\n$\\frac{4}{3}\\pi\\times ${vr[0] ** 3}=${V(vr[0])}\\pi$`, sp: 2, pts: 2 };
      const f2 = { q: `半径 ${sr[0]} cm の球。表面積 $4\\pi\\times ${sr[0]}^{2}=4\\pi\\times\\ana=\\ana\\pi$ cm²`, a: sq2(sq(sr[0]), S(sr[0])),
        e: `【考え方】球の表面積は $4\\pi\\times$半径の 2 乗。半径は ${sr[0]} cm。\n$${sr[0]}^{2}=${sr[0]}\\times ${sr[0]}=${sq(sr[0])}$\n$4\\pi\\times ${sq(sr[0])}=${S(sr[0])}\\pi$`, sp: 2, pts: 2 };
      const p1 = { q: '右の球の体積を求めなさい。', a: `$${V(vr[1])}\\pi$ cm³`, fig: sF(vr[1]),
        e: `【考え方】球の体積は $\\frac{4}{3}\\pi\\times$半径の 3 乗。半径は ${vr[1]} cm。\n$${vr[1]}^{3}=${vr[1] ** 3}$\n$\\frac{4}{3}\\pi\\times ${vr[1] ** 3}=${V(vr[1])}\\pi$\nよって $${V(vr[1])}\\pi$ cm³`, sp: 2, pts: 2 };
      const p2 = { q: '右の球の表面積を求めなさい。', a: `$${S(sr[1])}\\pi$ cm²`, fig: sF(sr[1]),
        e: `【考え方】球の表面積は $4\\pi\\times$半径の 2 乗。半径は ${sr[1]} cm。\n$${sr[1]}^{2}=${sq(sr[1])}$\n$4\\pi\\times ${sq(sr[1])}=${S(sr[1])}\\pi$\nよって $${S(sr[1])}\\pi$ cm²`, sp: 2, pts: 2 };
      const p3 = { q: `半径が $${sr[2]}$ cm の球の表面積を求めなさい。`, a: `$${S(sr[2])}\\pi$ cm²`, e: `【考え方】球の表面積は $4\\pi\\times$半径の 2 乗。\n$${sr[2]}^{2}=${sq(sr[2])}$\n$4\\pi\\times ${sq(sr[2])}=${S(sr[2])}\\pi$\nよって $${S(sr[2])}\\pi$ cm²`, sp: 8, pts: 2 };
      const d = 2 * sr[3];
      const p4 = { q: `直径が $${d}$ cm の球の表面積を求めなさい。`, a: `$${S(sr[3])}\\pi$ cm²`, e: `【考え方】半径は直径の半分。$${d}\\div 2=${sr[3]}$ だから半径は ${sr[3]} cm。球の表面積は $4\\pi\\times$半径の 2 乗。\n$4\\pi\\times ${sr[3]}^{2}=4\\pi\\times ${sq(sr[3])}=${S(sr[3])}\\pi$\nよって $${S(sr[3])}\\pi$ cm²`, sp: 8, pts: 2 };
      return {
        instr: head('球の体積と表面積を求めましょう。' + PIQ, '球の体積 ＝ $\\frac{4}{3}\\pi\\times$半径の 3 乗　　球の表面積 ＝ $4\\pi\\times$半径の 2 乗',
          '半径 $3$ cm の球の体積は $\\frac{4}{3}\\pi\\times 3^{3}=36\\pi$ cm³　　半径 $2$ cm の球の表面積は $4\\pi\\times 2^{2}=16\\pi$ cm²'),
        grid: 2, items: [f1, f2, p1, p3],
      };
    } });
})();
