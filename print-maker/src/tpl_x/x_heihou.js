/* ================================================================
   中3　平方根 — 追加の問題（基本・標準・応用・入試）
   すべて自作。根号をふくむ数は rq / rAdd / rMul / rTx で正確に計算し，
   答えは作るときに検算する（別の計算との照合・総当たり）。小数は目安の照合だけに使う。
   ================================================================ */
(() => {
  'use strict';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('heihou_ex_subst', [2, 3, 3, 3]);
  setLvs('heihou_ex_count', [3, 4, 3]);
  setLvs('heihou_ex_grid', [3, 2, 4]);

  const Q = '次の問いに答えなさい。';
  const CALC = '次の計算をしなさい。';
  const isqrt = (n) => { let s = Math.floor(Math.sqrt(n)); while (s * s > n) s--; while ((s + 1) * (s + 1) <= n) s++; return s; };
  const isSq = (n) => n >= 0 && isqrt(n) ** 2 === n;
  const sq = (n) => `\\sqrt{${n}}`;
  /* 根号をふくむ数が等しいか（正確に） */
  const rChk = (p, q, msg) => { if (rSub(p, q).size !== 0) throw new Error('検算NG ' + msg); };
  /* 小数での目安の照合（許容誤差つき） */
  const fChk = (x, y, msg) => { if (!(Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(y)))) throw new Error('検算NG(数値) ' + msg); };
  /* 係数（正の整数）つきの √：1 → √m，3 → 3√m */
  const cs = (c, m) => `${c === 1 ? '' : c}\\sqrt{${m}}`;
  /* 図の中の平文の根号：12 → 2√3 */
  const plainSq = (n) => { const [k, s] = sqSimp(n); return s === 1 ? String(k) : (k === 1 ? '' : String(k)) + '√' + s; };
  const KANA = ['ア', 'イ', 'ウ', 'エ', 'オ'];

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 近似値と有効数字 ---- */
  const MEAS = [
    { w: 'ある山の高さ', u: 'm', mx: 3800 }, { w: '2 地点間の距離', u: 'm', mx: 99000 }, { w: 'ある荷物の重さ', u: 'g', mx: 9990 },
    { w: 'ある湖のまわりの長さ', u: 'm', mx: 60000 }, { w: 'ある米袋の重さ', u: 'g', mx: 9990 },
  ];
  /* 有効数字の数字の並び ds（文字列）と 10 の指数 e を，a×10^n の TeX に */
  const sciTx = (ds, e) => `${ds[0]}${ds.length > 1 ? '.' + ds.slice(1) : ''}\\times 10^{${e}}`;
  /* √(分数) を簡単にする行：分数のときは「分母を有理化して」の行に分ける（pre は式の頭，例 'x='） */
  const hhRtJ = (f, pre) => { const s = hhRt(f); if (f.d === 1) return `$${pre}${s}$`; const p = s.split('='); return `$${pre}${p[0]}$\n分母を有理化して $=${p.slice(1).join('=')}$`; };
  const sciChk = (ds, e, X) => { chkEq(F(Number(ds) * 10 ** (e - ds.length + 1)), F(X), 'sci'); };
  T({ id: 'heihou_x_yuko', unit: 'heihou', level: 1, sub: 'riyo', name: '近似値と有効数字（真の値の範囲・a×10ⁿ の形）', kw: '近似値 有効数字 真の値 範囲 四捨五入 測定値 誤差 10の累乗',
    instr: Q, sp: 10, pts: 3, rep: 2,
    gen(r) {
      const kind = r.int(1, 3), st = r.pick(MEAS);
      if (kind !== 1) return tryUntil(() => this.gen2(r, kind, st), (z) => z.X <= st.mx).o;
      {
        if (r.chance(0.4)) {
          const n = tryUntil(() => r.int(12, 98), (x) => x % 10 !== 0), X = decStr(F(n, 10));
          const lo = F(2 * n - 1, 20), hi = F(2 * n + 1, 20);
          chkEq(hi.sub(lo), F(1, 10), 'yuko1');
          return { q: `ある数 $a$ の小数第 2 位を四捨五入した近似値が ${X} です。$a$ の範囲を，不等号を使って表しなさい。`, a: `$${decStr(lo)}\\leqq a<${decStr(hi)}$`,
            e: `【考え方】小数第 2 位を四捨五入して ${X} になる数は，${X} から 0.05 の範囲にある数。\n小さいほうの限界は $${X}-0.05=${decStr(lo)}$（この値をふくむ）\n大きいほうの限界は $${X}+0.05=${decStr(hi)}$（この値はふくまない）\nよって $${decStr(lo)}\\leqq a<${decStr(hi)}$` };
        }
        const u = r.pick([1, 10]), X = r.int(u === 1 ? 120 : 31, u === 1 ? 980 : Math.min(480, Math.floor(st.mx / 10))) * u;
        const lo = F(2 * X - u, 2), hi = F(2 * X + u, 2);
        chkEq(lo.add(hi), F(2 * X), 'yuko1b');
        return { q: `${st.w}を測定し，${u} ${st.u} 未満を四捨五入して，測定値 ${X} ${st.u} を得ました。真の値を $a$ ${st.u} とするとき，$a$ の範囲を，不等号を使って表しなさい。`, a: `$${decStr(lo)}\\leqq a<${decStr(hi)}$`,
          e: `【考え方】${u} ${st.u} 未満を四捨五入しているから，真の値は測定値 ${X} ${st.u} から ${decStr(F(u, 2))} ${st.u} の範囲にある。\n小さいほうの限界は $${X}-${decStr(F(u, 2))}=${decStr(lo)}$（この値をふくむ）\n大きいほうの限界は $${X}+${decStr(F(u, 2))}=${decStr(hi)}$（この値はふくまない）\nよって $${decStr(lo)}\\leqq a<${decStr(hi)}$` };
      }
    },
    /* 有効数字の問題（X が大きすぎないものを選び直す） */
    gen2(r, kind, st) {
      const L = r.pick([2, 3, 3, 4]);
      const ds = tryUntil(() => String(r.int(10 ** (L - 1), 10 ** L - 1)), (s) => (s.slice(-1) !== '0' || r.chance(0.3)));
      if (kind === 2) {
        const z = r.int(1, 3), X = Number(ds) * 10 ** z, e = L - 1 + z;
        sciChk(ds, e, X);
        return { X, o: { q: `測定値 ${X} ${st.u} の有効数字が ${L} けたであるとき，この測定値を，整数部分が 1 けたの数と 10 の累乗の積の形で表しなさい。`, a: `$${sciTx(ds, e)}$（${st.u}）`,
          e: `【考え方】有効数字の ${L} けたの数字 ${ds.split('').join('，')} をそのまま並べ，整数部分が 1 けたになるようにして 10 の累乗をかける。\n$${ds[0]}${L > 1 ? '.' + ds.slice(1) : ''}$ の小数点を右に ${e} けた動かすと ${X} になるから，$10^{${e}}$ をかけて\nよって $${sciTx(ds, e)}$（${st.u}）` } };
      }
      const u = r.pick([10, 100]), X = Number(ds) * u, e = L - 1 + Math.round(Math.log10(u));
      sciChk(ds, e, X);
      return { X, o: { q: `${st.w}を測定し，${u} ${st.u} 未満を四捨五入して，測定値 ${X} ${st.u} を得ました。この測定値の有効数字を答えなさい。また，この測定値を，整数部分が 1 けたの数と 10 の累乗の積の形で表しなさい。`,
        a: `有効数字 ${ds.split('').join('，')}，$${sciTx(ds, e)}$（${st.u}）`, sp: 12,
        e: `【考え方】${u} ${st.u} 未満を四捨五入しているから，${u} ${st.u} の位の数字までが信頼できる有効数字。\n${X} の ${u} ${st.u} の位までの数字は ${ds.split('').join('，')} だから，有効数字は ${ds.split('').join('，')}\n$${ds[0]}${ds.length > 1 ? '.' + ds.slice(1) : ''}$ の小数点を右に ${e} けた動かすと ${X} になるから，$${sciTx(ds, e)}$（${st.u}）` } };
    } });

  /* ---- 数直線上の点と平方根 ---- */
  const NL_CAND = [];
  [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14].forEach((m) => { NL_CAND.push({ t: sq(m), v: Math.sqrt(m) }, { t: '-' + sq(m), v: -Math.sqrt(m) }); });
  [[1, 2], [3, 2], [5, 2]].forEach(([n, d]) => { NL_CAND.push({ t: `-\\frac{${n}}{${d}}`, v: -n / d }); });
  T({ id: 'heihou_x_numline', unit: 'heihou', level: 1, sub: 'imi', name: '数直線上の点が表す平方根', kw: '数直線 平方根 点 対応 およその値 負の数',
    instr: Q, sp: 6, pts: 4,
    gen(r) {
      const pick = tryUntil(() => r.sample(NL_CAND, 4), (s) => {
        const vs = s.map((z) => z.v).sort((a, b) => a - b);
        return vs.every((v) => Math.abs(v) < 3.85 && Math.abs(v - Math.round(v)) >= 0.15) && vs.every((v, i) => i === 0 || v - vs[i - 1] >= 0.6)
          && s.filter((z) => z.v < 0).length >= 1 && s.filter((z) => z.v > 0).length >= 1;
      });
      const byPos = pick.slice().sort((a, b) => a.v - b.v), names = ['A', 'B', 'C', 'D'];
      const opts = r.shuffle(pick);
      /* 検算：点の値が，つぎの整数の間にあること（2 乗で確かめる） */
      byPos.forEach((z) => { const fl = Math.floor(z.v); if (!(fl <= z.v && z.v < fl + 1)) throw new Error('numline'); });
      return {
        q: `次の数直線上の点 A，B，C，D は，下のア〜エのどの数に対応していますか。それぞれ記号で答えなさい。\n${opts.map((z, i) => `${KANA[i]}　$${z.t}$`).join('　　　')}`,
        a: byPos.map((z, i) => `${names[i]} ${KANA[opts.indexOf(z)]}`).join('，'),
        e: `【考え方】それぞれの数が，どの 2 つの整数の間にあるかを，2 乗してたしかめる。負の数は，絶対値の平方根で考える。\n${byPos.map((z, i) => {
          const fl = Math.floor(z.v), ab = Math.abs(z.v), mm = Math.round(ab * ab), kk = Math.floor(ab);
          const why = z.t.includes('frac') ? `$${z.t}=${z.v}$` : `$${kk}^{2}<${mm}<${kk + 1}^{2}$ より $${kk}<\\sqrt{${mm}}<${kk + 1}$${z.v < 0 ? `，$-${kk + 1}<-\\sqrt{${mm}}<-${kk}$` : ''}`;
          return `点 ${names[i]} は $${fl}$ と $${fl + 1}$ の間の点。${why} だから ${KANA[opts.indexOf(z)]}`;
        }).join('\n')}\nよって ${byPos.map((z, i) => `${names[i]} ${KANA[opts.indexOf(z)]}`).join('，')}`,
        fig: { t: 'numline', p: { min: -4, max: 4, pts: byPos.map((z, i) => ({ l: names[i], v: Math.round(z.v * 1000) / 1000 })) } },
      };
    } });

  /* ---- 平方根の性質の正誤 ---- */
  const SEIGO = [
    (r) => { const k = r.int(2, 9); return { s: `$${k * k}$ の平方根は $\\pm ${k}$ である。`, ok: true, w: `2 乗して ${k * k} になる数は $${k}$ と $-${k}$ の 2 つ` }; },
    (r) => { const k = r.int(2, 9); return { s: `$\\sqrt{${k * k}}=\\pm ${k}$ である。`, ok: false, fix: `$\\sqrt{${k * k}}=${k}$ が正しい（根号は正の平方根だけを表す）` }; },
    (r) => { const k = r.int(2, 9); return { s: `$\\sqrt{(-${k})^{2}}=-${k}$ である。`, ok: false, fix: `$\\sqrt{(-${k})^{2}}=\\sqrt{${k * k}}=${k}$ が正しい` }; },
    (r) => { const m = r.pick([2, 3, 5, 6, 7]); return { s: `$(-\\sqrt{${m}})^{2}=${m}$ である。`, ok: true, w: `$(-\\sqrt{${m}})^{2}=(\\sqrt{${m}})^{2}=${m}$` }; },
    (r) => { const m = r.pick([3, 5, 6, 7, 10]); return { s: `$-\\sqrt{${m}}$ は ${m} の平方根の 1 つである。`, ok: true, w: `$(-\\sqrt{${m}})^{2}=${m}$ だから，2 乗して ${m} になる負の平方根` }; },
    (r) => { const [a, b] = r.sample([2, 3, 5, 7], 2); fChk(Math.sqrt(a) + Math.sqrt(b) === Math.sqrt(a + b) ? 0 : 1, 1, 'seigo6'); return { s: `$\\sqrt{${a}}+\\sqrt{${b}}=\\sqrt{${a + b}}$ である。`, ok: false, fix: `$\\sqrt{${a}}+\\sqrt{${b}}$ はこれ以上簡単にできない（$\\sqrt{${a + b}}$ にはならない）` }; },
    (r) => { const [a, b] = r.sample([2, 3, 5, 7], 2); return { s: `$\\sqrt{${a}}\\times \\sqrt{${b}}=\\sqrt{${a * b}}$ である。`, ok: true, w: `$\\sqrt{a}\\times \\sqrt{b}=\\sqrt{ab}$ が成り立つ` }; },
    () => ({ s: '0 の平方根は 0 だけである。', ok: true, w: '$0^{2}=0$ で，2 乗して 0 になる数は 0 だけ' }),
    (r) => { const k = r.int(2, 9); return { s: `$-${k * k}$ の平方根は $\\pm ${k}$ である。`, ok: false, fix: '負の数には平方根はない' }; },
    (r) => { const t = r.pick([2, 3]); return { s: `$\\sqrt{0.${t * t}}=0.${t}$ である。`, ok: false, fix: `$0.${t}^{2}=0.0${t * t}$ だから，$\\sqrt{0.0${t * t}}=0.${t}$ が正しい` }; },
    (r) => { const t = r.int(4, 9); return { s: `$\\sqrt{0.${t * t}}=0.${t}$ である。`, ok: true, w: `$0.${t}^{2}=0.${t * t}$` }; },
    (r) => { const k = r.int(2, 5), m = r.pick([2, 3, 5]); return { s: `$${k}\\sqrt{${m}}=\\sqrt{${k * m}}$ である。`, ok: false, fix: `$${k}\\sqrt{${m}}=\\sqrt{${k * k * m}}$ が正しい（根号の外の数は 2 乗して中に入れる）` }; },
    (r) => { const k = r.int(2, 5), m = r.pick([2, 3, 5]); chkEq(F(k * k * m), F(k).mul(k).mul(m), 'seigo13'); return { s: `$${k}\\sqrt{${m}}=\\sqrt{${k * k * m}}$ である。`, ok: true, w: `$${k}\\sqrt{${m}}=\\sqrt{${k}^{2}\\times ${m}}=\\sqrt{${k * k * m}}$` }; },
    (r) => { const k = r.int(2, 9); return { s: `$\\sqrt{${k * k}}$ は無理数である。`, ok: false, fix: `$\\sqrt{${k * k}}=${k}$ で，有理数` }; },
  ];
  T({ id: 'heihou_x_seigo', unit: 'heihou', level: 1, sub: 'imi', name: '平方根の性質（正しいものを選ぶ）', kw: '平方根 正しい 選ぶ 誤り 根号 ± 負の数 性質',
    instr: Q, sp: 6, pts: 4,
    gen(r) {
      const st = tryUntil(() => r.sample(SEIGO, 4).map((f) => f(r)), (s) => s.some((z) => z.ok) && s.some((z) => !z.ok));
      const okL = st.map((z, i) => (z.ok ? KANA[i] : null)).filter(Boolean);
      return {
        q: `次のア〜エのうち，正しいものをすべて選び，記号で答えなさい。\n${st.map((z, i) => `${KANA[i]}　${z.s}`).join('\n')}`,
        a: okL.join('，'),
        e: `【考え方】平方根の意味と根号の性質にもどって，1 つずつたしかめる。\n${st.map((z, i) => `${KANA[i]}：${z.ok ? `正しい。${z.w}` : `誤り。${z.fix}`}`).join('\n')}\nよって ${okL.join('，')}`,
      };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 乗除の混じった計算 ---- */
  const MD_N = [2, 3, 5, 6, 8, 10, 12, 14, 15, 18, 20, 21, 24, 27, 28, 30, 35, 45, 50];
  T({ id: 'heihou_x_muldiv3', unit: 'heihou', level: 2, sub: 'keisan', name: '根号をふくむ式の乗除の混じった計算（3 つの数）', kw: '平方根 乗法 除法 混じった計算 3つ わり算 かけ算',
    instr: CALC, grid: 2, sp: 14, pts: 4, rep: 2,
    gen(r) {
      const o = tryUntil(() => {
        const A = r.pick(MD_N), B = r.pick(MD_N), C = r.pick(MD_N), c = [r.pick([1, 1, 1, 2, 3]), r.pick([1, 1, 2, -1, -2]), 1], ord = r.int(1, 2);
        /* ord 1：c1√A×c2√B÷c3√C，ord 2：c1√A÷c3√C×c2√B */
        const X = rMul(rMul(rq(c[0], A), rq(c[1], B)), rq(F(1, c[2] * C), C));
        return { A, B, C, c, ord, X };
      }, (z) => z.X.size === 1 && new Set([z.A, z.B, z.C]).size === 3 && [...z.X.values()][0].d <= 3 && Math.abs([...z.X.values()][0].n) <= 24
        && !(rIsRat(z.X) && Math.abs([...z.X.values()][0].n) === 1), 3000);
      const { A, B, C, c, ord, X } = o;
      fChk(rVal(X), c[0] * Math.sqrt(A) * c[1] * Math.sqrt(B) / (c[2] * Math.sqrt(C)), 'muldiv3');
      const f = (k, n, first) => (k < 0 ? (first ? `-${cs(-k, n)}` : `(-${cs(-k, n)})`) : cs(k, n));
      const q = ord === 1 ? `${f(c[0], A, true)}\\times ${f(c[1], B)}\\div ${f(c[2], C)}` : `${f(c[0], A, true)}\\div ${f(c[2], C)}\\times ${f(c[1], B)}`;
      const P = c[0] * c[1], inner = F(A * B, C);
      const noCf = c[0] === 1 && c[1] === 1;
      const lines = [noCf ? `【考え方】乗除だけの式は，根号の中どうしをまとめて，1 つの根号にする。` : `【考え方】乗除だけの式は，係数どうし，根号の中どうしをまとめて，1 つの根号にする。`,
        `${noCf ? '' : `係数は $${c[0]}\\times ${c[1] < 0 ? `(${c[1]})` : c[1]}=${P}$，`}根号の中は $${A}\\times ${B}\\div ${C}=${inner.d === 1 ? inner.n : `\\frac{${inner.n}}{${inner.d}}`}$ だから $${hhCf(P)}\\sqrt{${inner.d === 1 ? inner.n : `\\frac{${inner.n}}{${inner.d}}`}}$`,
        hhRt(inner).includes('=') ? `${inner.d > 1 ? '分母を有理化して ' : ''}$${hhRt(inner)}$` : null,
        `よって $${rTx(X)}$`].filter(Boolean);
      return { q: `$${q}$`, a: `$${rTx(X)}$`, e: lines.join('\n') };
    } });

  /* ---- 分母の有理化をふくむ加減 ---- */
  T({ id: 'heihou_x_addsub_rat', unit: 'heihou', level: 2, sub: 'keisan', name: '分母の有理化や乗法をふくむ加法・減法', kw: '平方根 加法 減法 分母の有理化 a√b 同類項 混じった計算',
    instr: CALC, grid: 2, sp: 16, pts: 4, rep: 2,
    gen(r) {
      const o = tryUntil(() => {
        const m = r.pick([2, 3, 5, 6, 7]), kind = r.int(1, 2), terms = [];
        /* 分数の項 d/√m（d は m の倍数が多い） */
        const d = r.chance(0.75) ? m * r.int(1, 4) : r.pick([2, 4, 6, 8, 10]);
        terms.push({ t: `\\frac{${d}}{\\sqrt{${m}}}`, v: rq(F(d, m), m) });
        const k1 = r.int(2, 5);
        terms.push({ t: sq(k1 * k1 * m), v: rq(k1, m) });
        if (kind === 1) { const k2 = r.int(1, 4) * (r.chance(0.5) ? 1 : 2); terms.push({ t: sq(k2 * k2 * m), v: rq(k2, m) }); }
        else {
          const [a, b] = tryUntil(() => [r.pick([2, 3, 5, 6, 7, 10, 14, 15]), r.pick([2, 3, 5, 6, 7, 10, 14, 15])], ([x, y]) => x !== y && sqSimp(x * y)[1] === m && sqSimp(x * y)[0] > 1);
          terms.push({ t: `${sq(a)}\\times ${sq(b)}`, v: rMul(rq(1, a), rq(1, b)) });
        }
        const sh = r.shuffle(terms), sg = sh.map((z, i) => (i === 0 ? 1 : r.sign()));
        let X = new Map(); sh.forEach((z, i) => { X = rAdd(X, rSc(z.v, sg[i])); });
        return { sh, sg, X, m, fl: sh.reduce((s, z, i) => s + sg[i] * rVal(z.v), 0) };
      }, (z) => z.X.size === 1 && !z.X.has(1) && [...z.X.values()][0].d <= 3 && Math.abs([...z.X.values()][0].n) <= 20);
      fChk(rVal(o.X), o.fl, 'addsub_rat');
      const q = o.sh.map((z, i) => (i === 0 ? '' : o.sg[i] > 0 ? '+' : '-') + z.t).join('');
      const m0 = o.m, coefs = o.sh.map((z) => z.v.get(m0));
      const rw = o.sh.map((z) => {
        const fin = rTx(z.v), parts = [z.t];
        if (z.t.startsWith('\\frac')) { const dd = z.t.match(/\{(\d+)\}/)[1]; parts.push(`\\frac{${dd}\\sqrt{${m0}}}{${m0}}`); }
        else if (z.t.includes('\\times')) { const [pa, pb] = z.t.split('\\times ').map((s) => Number(s.match(/\{(\d+)\}/)[1])); parts.push(`\\sqrt{${pa * pb}}`); }
        if (parts[parts.length - 1] !== fin) parts.push(fin);
        return parts;
      });
      const lines = ['【考え方】それぞれの項を $a\\sqrt{' + m0 + '}$ の形に直し（分母の有理化，かけ算，根号の中を簡単に），同類項をまとめる。'];
      rw.forEach((p) => { if (p.length > 1) lines.push(`$${p.join('=')}$`); });
      lines.push(`$${rw.map((p, i) => (i === 0 ? '' : o.sg[i] > 0 ? '+' : '-') + p[p.length - 1]).join('')}=(${coefs.map((c, i) => (i === 0 ? '' : o.sg[i] > 0 ? '+' : '-') + tx(c)).join('')})\\sqrt{${m0}}$`);
      lines.push(`よって $${rTx(o.X)}$`);
      return { q: `$${q}$`, a: `$${rTx(o.X)}$`, e: lines.join('\n') };
    } });

  /* ---- いくつかの数の大小（小さい順に並べる） ---- */
  T({ id: 'heihou_x_order', unit: 'heihou', level: 2, sub: 'imi', name: '平方根をふくむ 4 つの数を小さい順に並べる', kw: '平方根 大小 並べる 小さい順 2乗 分数 小数 a√b',
    instr: '次の数を，小さい順に左から並べなさい。', sp: 12, pts: 4,
    gen(r) {
      const MK = {
        int: () => { const k = r.int(2, 5); return { t: String(k), s: F(k * k), w: `${k}^{2}=${k * k}` }; },
        root: () => { const n = tryUntil(() => r.int(5, 30), (x) => !isSq(x)); return { t: sq(n), s: F(n), w: `(\\sqrt{${n}})^{2}=${n}` }; },
        coef: () => { const a = r.int(2, 3), m = r.pick([2, 3, 5, 6, 7]); return { t: `${a}\\sqrt{${m}}`, s: F(a * a * m), w: `(${a}\\sqrt{${m}})^{2}=${a}^{2}\\times ${m}=${a * a * m}` }; },
        fr: () => { const d = r.pick([2, 3]), n = tryUntil(() => r.int(17, 99), (x) => sqSimp(x)[0] === 1); return { t: `\\frac{\\sqrt{${n}}}{${d}}`, s: F(n, d * d), w: `(\\frac{\\sqrt{${n}}}{${d}})^{2}=\\frac{${n}}{${d * d}}` }; },
        inv: () => { const m = r.pick([2, 3, 5, 6, 7]), k = tryUntil(() => r.int(3, 9), (x) => x % m !== 0); return { t: `\\frac{${k}}{\\sqrt{${m}}}`, s: F(k * k, m), w: `(\\frac{${k}}{\\sqrt{${m}}})^{2}=\\frac{${k * k}}{${m}}` }; },
        dec: () => { const n = tryUntil(() => r.int(21, 54), (x) => x % 10 !== 0); return { t: decStr(F(n, 10)), s: F(n * n, 100), sd: decStr(F(n * n, 100)), w: `${decStr(F(n, 10))}^{2}=${decStr(F(n * n, 100))}` }; },
      };
      const o = tryUntil(() => {
        const ty = r.sample(Object.keys(MK), 4);
        return ty.map((k) => MK[k]());
      }, (s) => {
        const ss = s.map((z) => z.s).sort((a, b) => a.cmp(b));
        return ss.every((v) => v.cmp(4) > 0 && v.cmp(30) < 0) && ss.every((v, i) => i === 0 || v.div(ss[i - 1]).cmp(F(21, 20)) > 0) && ss[3].div(ss[0]).cmp(3) < 0;
      }, 4000);
      const sorted = o.slice().sort((a, b) => a.s.cmp(b.s));
      sorted.forEach((z, i) => { if (i && !(Math.sqrt(z.s.v) > Math.sqrt(sorted[i - 1].s.v))) throw new Error('order'); });
      return {
        q: o.map((z) => `$${z.t}$`).join('，　'),
        a: `$${sorted.map((z) => z.t).join('<')}$`,
        e: `【考え方】どの数も正の数だから，2 乗してくらべる。\n${o.map((z) => { const fin = z.sd || tx(z.s), tail = z.w.endsWith(`=${fin}`) ? '' : `=${fin}`; return `$${z.w}${tail}$${z.s.d === 1 || z.sd ? '' : `（約 ${z.s.v.toFixed(2)}）`}`; }).join('\n')}\n2 乗した数を小さい順にならべると ${sorted.map((z) => `$${z.sd || tx(z.s)}$`).join('，')} だから\nよって $${sorted.map((z) => z.t).join('<')}$`,
      };
    } });

  /* ================================================================
     応用（小問）
     ================================================================ */

  /* ---- √(N/n) が自然数になる n ---- */
  const DIVN = [48, 72, 75, 98, 108, 112, 150, 162, 180, 200, 242, 252, 288, 300, 360, 450];
  T({ id: 'heihou_x_div_n', unit: 'heihou', level: 3, sub: 'riyo', name: '√N/√n が自然数となる自然数 n', kw: '平方根 自然数 分数 約数 平方数 すべて 最小 個数',
    instr: Q, sp: 24, pts: 5,
    gen(r) {
      const N = r.pick(DIVN), ns = [];
      for (let n = 1; n <= N; n++) if (N % n === 0 && isSq(N / n)) ns.push(n);
      const sqs = ns.map((n) => N / n).sort((a, b) => a - b);
      const ask = ns.length <= 5 ? r.pick(['all', 'all', 'min', 'count']) : r.pick(['min', 'count']);
      const [k, s] = sqSimp(N);
      chkEq(ns[0], s, 'div_n min');
      const base = `$\\frac{${N}}{n}$ が自然数の 2 乗になればよい。$${N}=${k}^{2}\\times ${s}$ だから，$\\frac{${N}}{n}=${sqs.join(',\\ ')}$`;
      const list = ns.join(',\\ ');
      const sqsD = ns.map((n) => N / n).join(',\\ ');
      const eAll = (last) => `【考え方】$\\frac{\\sqrt{${N}}}{\\sqrt{n}}=\\sqrt{\\frac{${N}}{n}}$ だから，$\\frac{${N}}{n}$ が自然数の 2 乗（平方数）になる $n$ を求める。\n$${N}=${hhFactTx(N)}$ だから，${N} の約数のうち平方数は ${sqs.join('，')}\n$\\frac{${N}}{n}=${sqsD}$ のとき，$n=${list}$\n${last}`;
      if (ask === 'all') return { q: `$\\frac{\\sqrt{${N}}}{\\sqrt{n}}$ が自然数となるような自然数 $n$ を，すべて求めなさい。`, a: `$n=${list}$`, e: eAll(`よって $n=${list}$`) };
      if (ask === 'min') return { q: `$\\frac{\\sqrt{${N}}}{\\sqrt{n}}$ が自然数となるような自然数 $n$ のうち，もっとも小さいものを求めなさい。`, a: `$n=${s}$`,
        e: `【考え方】$\\frac{\\sqrt{${N}}}{\\sqrt{n}}=\\sqrt{\\frac{${N}}{n}}$ だから，$\\frac{${N}}{n}$ が平方数になる最小の $n$ は，$\\frac{${N}}{n}$ が最大の平方数のとき。\n$${N}=${hhFactTx(N)}$ だから，${N} の約数で最大の平方数は $${k}^{2}=${k * k}$\n$n=${N}\\div ${k * k}=${s}$ のとき $\\frac{\\sqrt{${N}}}{\\sqrt{${s}}}=\\sqrt{${k * k}}=${k}$ で自然数\nよって $n=${s}$` };
      return { q: `$\\frac{\\sqrt{${N}}}{\\sqrt{n}}$ が自然数となるような自然数 $n$ は，何個ありますか。`, a: `${ns.length} 個`, e: eAll(`よって $n=${list}$ の ${ns.length} 個`) };
    } });

  /* ---- 説明する ---- */
  T({ id: 'heihou_x_explain', unit: 'heihou', level: 3, sub: 'imi', name: '平方根の性質を説明する（積の性質・和の誤り・整数部分）', kw: '説明 平方根 積 √a×√b 誤り √a+√b 整数部分 2乗',
    instr: Q, sp: 28, pts: 6,
    gen(r) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const [a, b] = r.sample([2, 3, 5, 7, 11], 2).sort((x, y) => x - y);
        rChk(rMul(rq(1, a), rq(1, b)), rq(1, a * b), 'explain1');
        return { q: `$\\sqrt{${a}}\\times \\sqrt{${b}}=\\sqrt{${a * b}}$ となることを，$(\\sqrt{${a}}\\times \\sqrt{${b}})^{2}$ を計算して説明しなさい。`,
          a: `$(\\sqrt{${a}}\\times \\sqrt{${b}})^{2}=(\\sqrt{${a}})^{2}\\times (\\sqrt{${b}})^{2}=${a}\\times ${b}=${a * b}$ だから，$\\sqrt{${a}}\\times \\sqrt{${b}}$ は 2 乗すると ${a * b} になる数である。また，$\\sqrt{${a}}\\times \\sqrt{${b}}$ は正の数だから，${a * b} の平方根のうち正のほうで，$\\sqrt{${a * b}}$ に等しい。`,
          e: `【考え方】$\\sqrt{${a * b}}$ は，2 乗すると ${a * b} になる正の数。$\\sqrt{${a}}\\times \\sqrt{${b}}$ がその条件を満たすことを示す。\n$(\\sqrt{${a}}\\times \\sqrt{${b}})^{2}$ を，積の 2 乗は 2 乗の積になることと $(\\sqrt{a})^{2}=a$ を使って計算し，${a * b} になることを導く。\n$\\sqrt{${a}}\\times \\sqrt{${b}}$ が正の数であることにもふれて，${a * b} の正の平方根 $\\sqrt{${a * b}}$ に等しいと結論する。` };
      }
      if (kind === 2) {
        const [a, b] = r.sample([2, 3, 5, 6, 7], 2).sort((x, y) => x - y);
        const L = rMul(rAdd(rq(1, a), rq(1, b)), rAdd(rq(1, a), rq(1, b)));
        rChk(L, rAdd(rq(a + b), rq(2, a * b)), 'explain2');
        if (rIsRat(L)) throw new Error('explain2');
        return { q: `A さんは，$\\sqrt{${a}}+\\sqrt{${b}}=\\sqrt{${a + b}}$ と計算しました。この計算が正しくないことを，両辺をそれぞれ 2 乗して説明しなさい。`,
          a: `左辺を 2 乗すると $(\\sqrt{${a}}+\\sqrt{${b}})^{2}=${a}+2\\sqrt{${a * b}}+${b}=${rTx(L)}$，右辺を 2 乗すると $(\\sqrt{${a + b}})^{2}=${a + b}$ となる。2 乗した数が等しくないから，$\\sqrt{${a}}+\\sqrt{${b}}$ と $\\sqrt{${a + b}}$ は等しくない。`,
          e: `【考え方】正の数どうしは，2 乗した数が等しくなければ，もとの数も等しくない。両辺を 2 乗してくらべる。\n左辺は乗法公式 $(x+y)^{2}=x^{2}+2xy+y^{2}$ で展開すると，$${a}+2\\sqrt{${a * b}}+${b}$ のように根号をふくむ数になる。\n右辺は $(\\sqrt{${a + b}})^{2}=${a + b}$ で，根号をふくまない。この 2 つが等しくないことを示す。` };
      }
      const m = tryUntil(() => r.int(11, 90), (x) => !isSq(x)), k = isqrt(m);
      if (!(k * k < m && m < (k + 1) * (k + 1))) throw new Error('explain3');
      return { q: `$\\sqrt{${m}}$ の整数部分が ${k} であることを説明しなさい。`,
        a: `$${k * k}<${m}<${(k + 1) ** 2}$ だから，$\\sqrt{${k * k}}<\\sqrt{${m}}<\\sqrt{${(k + 1) ** 2}}$，すなわち $${k}<\\sqrt{${m}}<${k + 1}$ である。よって，$\\sqrt{${m}}$ の整数部分は ${k} である。`, sp: 26,
        e: `【考え方】整数部分が ${k} とは，$${k}<\\sqrt{${m}}<${k + 1}$ ということ。${m} をはさむ 2 つの平方数を見つけて示す。\n$${k * k}<${m}<${(k + 1) ** 2}$ で，$${k * k}=${k}^{2}$，$${(k + 1) ** 2}=${k + 1}^{2}$ だから，各辺の平方根をとって $${k}<\\sqrt{${m}}<${k + 1}$ を導く。\n$\\sqrt{${m}}$ は ${k} と ${k + 1} の間にあるから整数部分は ${k}，と結論する。` };
    } });

  /* ---- 正方形を並べた図形の周の長さ（図） ---- */
  T({ id: 'heihou_x_square_side', unit: 'heihou', level: 3, sub: 'riyo', name: '面積がわかっている正方形を並べた図形の周の長さ', kw: '正方形 面積 1辺 並べる 周の長さ 平方根 図形 a√b',
    instr: Q, sp: 18, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const n = r.pick([2, 2, 3]), m = r.pick([2, 3, 5]);
        const ks = r.sample([1, 2, 3, 4], n), mix = n === 2 && r.chance(0.3);
        const As = ks.map((k, i) => (mix && i === 1 ? k * k * r.pick([2, 3, 5].filter((x) => x !== m)) : k * k * m));
        return { n, As };
      }, (z) => { const s = z.As.map(Math.sqrt); return Math.max(...s) / Math.min(...s) <= 2.6 && z.As.every((A) => !isSq(A)) && new Set(z.As).size === z.n; });
      const { n, As } = o;
      const sides = As.map((A) => rq(1, A)), sv = sides.map(rVal);
      let iMax = 0; As.forEach((A, i) => { if (A > As[iMax]) iMax = i; });
      let sum = new Map(); sides.forEach((s) => { sum = rAdd(sum, s); });
      /* たての線：左はし・右はしの 1 辺と，となりどうしの段差。まん中がへこむと「いちばん大きい 1 辺の 2 倍」より長い */
      let vert = rAdd(sides[0], sides[n - 1]);
      for (let i = 0; i + 1 < n; i++) vert = rAdd(vert, sv[i] > sv[i + 1] ? rSub(sides[i], sides[i + 1]) : rSub(sides[i + 1], sides[i]));
      const P = rAdd(rSc(sum, 2), vert);
      let vv = sv[0] + sv[n - 1];
      for (let i = 0; i + 1 < n; i++) vv += Math.abs(sv[i] - sv[i + 1]);
      fChk(rVal(P), 2 * sv.reduce((a, b) => a + b, 0) + vv, 'square_side');
      const dent = Math.abs(vv - 2 * Math.max(...sv)) > 1e-9;
      /* 図：最大の辺が 3.4 目もりになるように縮める */
      const k = 3.4 / Math.max(...sv), objs = [];
      let x = 0;
      sv.forEach((s, i) => {
        const w = s * k, pts = [[x, 0], [x + w, 0], [x + w, w], [x, w]];
        objs.push(DK.poly(pts, [], 'soft'), DK.txt([x + w / 2, w / 2], `${As[i]} cm²`, { sz: w < 1.9 ? 11 : 13 }));
        x += w;
      });
      const fig = exFit(objs, [], 0.5, 240);
      const sTx = sides.map((s) => `$${rTx(s)}$ cm`).join('，');
      const areaTx = As.map((A) => `${A} cm²`).join('，');
      const sumTx = sides.map((s) => rTx(s)).join('+');
      return {
        q: `右の図のように，面積が ${areaTx} の ${n} つの正方形を，下の辺をそろえて，すき間なく横に並べました。この図形の周の長さを求めなさい。`,
        a: `$${rTx(P)}$ cm`,
        e: `【考え方】正方形の 1 辺は面積の平方根。${dent ? '周の長さは，上下の横の線と，たての線（両はしの辺と，となりの正方形との段の差）の長さの和。' : '周の長さは，横の長さの 2 倍と，たての長さ（いちばん大きい正方形の 1 辺）の 2 倍の和。'}\n図で，それぞれの正方形の 1 辺は ${As.map((A, i) => `$\\sqrt{${A}}${rTx(sides[i]) === `\\sqrt{${A}}` ? '' : `=${rTx(sides[i])}`}$ cm`).join('，')}\n${dent ? `上下の横の線は，合わせて $2\\times (${sumTx})$ cm\nたての線は，左はし $${rTx(sides[0])}$ cm，右はし $${rTx(sides[n - 1])}$ cm と，段の差 ${sides.slice(1).map((s, i) => `$${rTx(sv[i] > sv[i + 1] ? rSub(sides[i], s) : rSub(s, sides[i]))}$ cm`).join('，')} で，合わせて $${rTx(vert)}$ cm\n$2\\times (${sumTx})+${rTx(vert)}=${rTx(P)}$（cm）` : `横の長さは $${sumTx}$ cm，たての長さはいちばん大きい正方形の 1 辺 $${rTx(sides[iMax])}$ cm\n$2\\times (${sumTx})+2\\times ${rTx(sides[iMax])}=${rTx(P)}$（cm）`}`,
        fig,
      };
    } });

  /* ---- a/b+b/a などの式の値 ---- */
  const SYM_T1 = [[3, 2], [5, 3], [6, 2], [7, 3], [7, 5], [5, 2], [6, 5], [7, 2], [10, 6], [6, 3]];
  const SYM_T2 = [[2, 3], [3, 7], [3, 5], [4, 15], [3, 10], [4, 17], [4, 13], [5, 23], [2, 5]];
  T({ id: 'heihou_x_sym_frac', unit: 'heihou', level: 3, sub: 'keisan', name: '式の値（a/b＋b/a など，a＋b と ab を使う）', kw: '式の値 平方根 分数 a+b ab 対称式 有理化 工夫',
    instr: Q, sp: 20, pts: 5,
    gen(r) {
      let a, b, aT, bT;
      if (r.chance(0.55)) { const [p, q] = r.pick(SYM_T1); a = rAdd(rq(1, p), rq(1, q)); b = rSub(rq(1, p), rq(1, q)); aT = `\\sqrt{${p}}+\\sqrt{${q}}`; bT = `\\sqrt{${p}}-\\sqrt{${q}}`; }
      else { const [c, m] = r.pick(SYM_T2); a = rAdd(rq(c), rq(1, m)); b = rSub(rq(c), rq(1, m)); aT = `${c}+\\sqrt{${m}}`; bT = `${c}-\\sqrt{${m}}`; }
      const s = rAdd(a, b), p = rMul(a, b);
      if (!rIsRat(p)) throw new Error('sym');
      const pv = p.get(1) || F(0); if (pv.n === 0) throw new Error('sym0');
      const kind = r.pick(['ab', 'ab', 'inv', 'diff']);
      let E, num, numTx, X;
      if (kind === 'ab') {
        E = '\\frac{a}{b}+\\frac{b}{a}'; num = rSub(rMul(s, s), rq(F(2).mul(pv)));
        rChk(num, rAdd(rMul(a, a), rMul(b, b)), 'sym a2b2');
        numTx = `a^{2}+b^{2}=(a+b)^{2}-2ab=${rIsRat(s) ? rTx(s) : `(${rTx(s)})`}^{2}-2\\times ${txp(pv)}=${rTx(num)}`;
        X = rSc(num, F(1).div(pv));
        fChk(rVal(X), rVal(a) / rVal(b) + rVal(b) / rVal(a), 'sym ab');
      } else if (kind === 'inv') {
        E = '\\frac{1}{a}+\\frac{1}{b}'; num = s; numTx = null;
        X = rSc(num, F(1).div(pv));
        fChk(rVal(X), 1 / rVal(a) + 1 / rVal(b), 'sym inv');
      } else {
        E = '\\frac{a}{b}-\\frac{b}{a}'; const d = rSub(a, b); num = rMul(s, d);
        rChk(num, rSub(rMul(a, a), rMul(b, b)), 'sym diff');
        numTx = `a^{2}-b^{2}=(a+b)(a-b)=${rTx(s)}\\times ${rTx(d).indexOf('-') === 0 ? `(${rTx(d)})` : rTx(d)}=${rTx(num)}`;
        X = rSc(num, F(1).div(pv));
        fChk(rVal(X), rVal(a) / rVal(b) - rVal(b) / rVal(a), 'sym diff');
      }
      const head = kind === 'inv' ? `$\\frac{1}{a}+\\frac{1}{b}=\\frac{a+b}{ab}$` : kind === 'ab' ? '$\\frac{a}{b}+\\frac{b}{a}=\\frac{a^{2}+b^{2}}{ab}$' : '$\\frac{a}{b}-\\frac{b}{a}=\\frac{a^{2}-b^{2}}{ab}$';
      return {
        q: `$a=${aT}$，$b=${bT}$ のとき，$${E}$ の値を求めなさい。`,
        a: `$${rTx(X)}$`,
        e: `【考え方】$a$，$b$ をそのまま代入せず，通分して $a+b$ と $ab$ で表してから代入する。\n${head}\n$a+b=(${aT})+(${bT})=${rTx(s)}$，$ab=(${aT})(${bT})=${tx(pv)}$${numTx ? `\n$${numTx}$` : ''}\n$${E}=\\frac{${rTx(num)}}{${tx(pv)}}${`\\frac{${rTx(num)}}{${tx(pv)}}` === rTx(X) ? '' : `=${rTx(X)}`}$`,
      };
    } });

  /* ---- 2 つの整数部分の条件 ---- */
  T({ id: 'heihou_x_two_floor', unit: 'heihou', level: 3, sub: 'riyo', name: '√n と √(cn) の整数部分がともに決まっている自然数 n', kw: '平方根 整数部分 自然数 範囲 不等式 2つの条件 すべて',
    instr: Q, sp: 20, pts: 6,
    gen(r) {
      const o = tryUntil(() => {
        const k = r.int(3, 9), c = r.pick([2, 3, 5]), ls = [];
        for (let n = k * k; n < (k + 1) ** 2; n++) { const l = isqrt(c * n); if (!ls.includes(l)) ls.push(l); }
        const l = r.pick(ls), ns = [];
        for (let n = 1; n <= 200; n++) if (isqrt(n) === k && isqrt(c * n) === l) ns.push(n);
        return { k, c, l, ns };
      }, (z) => z.ns.length >= 1 && z.ns.length <= 5 && z.ns.length < 2 * z.k + 1);
      const { k, c, l, ns } = o;
      return {
        q: `$\\sqrt{n}$ の整数部分が ${k} で，$\\sqrt{${c}n}$ の整数部分が ${l} となるような自然数 $n$ を，すべて求めなさい。`,
        a: `$n=${ns.join(',\\ ')}$`,
        e: `【考え方】整数部分についての 2 つの条件を，それぞれ $n$ の範囲に直して，両方を満たす自然数を求める。\n$${k}\\leqq \\sqrt{n}<${k + 1}$ より，各辺を 2 乗して $${k * k}\\leqq n<${(k + 1) ** 2}$\n$${l}\\leqq \\sqrt{${c}n}<${l + 1}$ より，各辺を 2 乗して $${l * l}\\leqq ${c}n<${(l + 1) ** 2}$，${c} でわって $${tx(F(l * l, c))}\\leqq n<${tx(F((l + 1) ** 2, c))}$\n2 つの範囲に共通する自然数は $n=${ns.join(',\\ ')}$`,
      };
    } });

  /* ---- 少し複雑な計算 ---- */
  T({ id: 'heihou_x_calc_hard', unit: 'heihou', level: 3, sub: 'keisan', name: '乗法公式・有理化を組み合わせた計算', kw: '平方根 計算 乗法公式 展開 有理化 複雑 工夫 2乗の差',
    instr: CALC, grid: 2, sp: 20, pts: 5,
    gen(r) {
      const kind = r.int(1, 4);
      const sqr = (p) => rMul(p, p);
      let q, X, fl, ex;
      if (kind === 1) {
        const [a, b] = r.sample([2, 3, 5, 6, 7], 2).sort((x, y) => y - x);
        const P = rAdd(rq(1, a), rq(1, b)), M = rSub(rq(1, a), rq(1, b));
        X = rSub(sqr(P), sqr(M)); rChk(X, rq(4, a * b), 'hard1');
        q = `(\\sqrt{${a}}+\\sqrt{${b}})^{2}-(\\sqrt{${a}}-\\sqrt{${b}})^{2}`;
        fl = (Math.sqrt(a) + Math.sqrt(b)) ** 2 - (Math.sqrt(a) - Math.sqrt(b)) ** 2;
        ex = `【考え方】2 つの 2 乗を乗法公式で展開してから，ひき算をする。\n$(\\sqrt{${a}}+\\sqrt{${b}})^{2}=${a}+2\\sqrt{${a * b}}+${b}$，$(\\sqrt{${a}}-\\sqrt{${b}})^{2}=${a}-2\\sqrt{${a * b}}+${b}$\n$=(${a + b}+2\\sqrt{${a * b}})-(${a + b}-2\\sqrt{${a * b}})=4\\sqrt{${a * b}}$${sqSimp(a * b)[0] > 1 ? `\n$\\sqrt{${a * b}}=${sqSimp(a * b)[0]}\\sqrt{${sqSimp(a * b)[1]}}$ だから $${rTx(X)}$` : ''}`;
      } else if (kind === 2) {
        const o = tryUntil(() => ({ m: r.pick([2, 3, 5, 6, 7]), c: r.nz(-4, 4), t: r.int(1, 6) }), (z) => 2 * z.c - z.t !== 0);
        const { m, c, t } = o, d = m * t;
        X = rSub(sqr(rAdd(rq(1, m), rq(c))), rq(F(d, m), m));
        rChk(X, rAdd(rq(m + c * c), rq(2 * c - t, m)), 'hard2');
        q = `(\\sqrt{${m}}${c > 0 ? '+' : '-'}${Math.abs(c)})^{2}-\\frac{${d}}{\\sqrt{${m}}}`;
        fl = (Math.sqrt(m) + c) ** 2 - d / Math.sqrt(m);
        ex = `【考え方】前の項は乗法公式で展開し，後ろの項は分母を有理化して，同類項をまとめる。\n$(\\sqrt{${m}}${c > 0 ? '+' : '-'}${Math.abs(c)})^{2}=${m}${c > 0 ? '+' : '-'}2\\times ${hhCf(Math.abs(c))}\\sqrt{${m}}+${c * c}=${hhSum([[m + c * c, ''], [2 * c, `\\sqrt{${m}}`]])}$\n$\\frac{${d}}{\\sqrt{${m}}}=\\frac{${d}\\sqrt{${m}}}{${m}}=${hhCf(t)}\\sqrt{${m}}$\n$${hhSum([[m + c * c, ''], [2 * c, `\\sqrt{${m}}`]])}-${hhCf(t)}\\sqrt{${m}}=${rTx(X)}$`;
      } else if (kind === 3) {
        const o = tryUntil(() => ({ m: r.pick([2, 3, 5]), k: r.int(2, 3), p: r.int(1, 5), s: r.int(2, 5), q: r.int(1, 5) }), (z) => z.p !== z.q);
        const { m, k, p, s } = o, qq = o.q;
        X = rAdd(rMul(rAdd(rq(k, m), rq(p)), rSub(rq(k, m), rq(qq))), rq(1, s * s * m));
        q = `(${k}\\sqrt{${m}}+${p})(${k}\\sqrt{${m}}-${qq})+\\sqrt{${s * s * m}}`;
        fl = (k * Math.sqrt(m) + p) * (k * Math.sqrt(m) - qq) + s * Math.sqrt(m);
        rChk(X, rAdd(rq(k * k * m - p * qq), rq(k * (p - qq) + s, m)), 'hard3');
        ex = `【考え方】前の積は乗法公式で展開し，$\\sqrt{${s * s * m}}$ は簡単にして，同類項をまとめる。\n$(${k}\\sqrt{${m}}+${p})(${k}\\sqrt{${m}}-${qq})=(${k}\\sqrt{${m}})^{2}+(${p}-${qq})\\times ${k}\\sqrt{${m}}+${p}\\times (-${qq})$\n$=${hhSum([[k * k * m, ''], [k * (p - qq), `\\sqrt{${m}}`], [-p * qq, '']])}$\n$\\sqrt{${s * s * m}}=${s}\\sqrt{${m}}$ だから，$${hhSum([[k * k * m - p * qq, ''], [k * (p - qq), `\\sqrt{${m}}`], [s, `\\sqrt{${m}}`]])}=${rTx(X)}$`;
      } else {
        const [a, b] = r.sample([2, 3, 5, 6, 7], 2).sort((x, y) => y - x), s = r.int(2, 4);
        const [kk, mm] = sqSimp(a * b);
        X = rAdd(sqr(rSub(rq(1, a), rq(1, b))), rq(s, a * b));
        rChk(X, rAdd(rq(a + b), rq((s - 2) * kk, mm)), 'hard4');
        q = `(\\sqrt{${a}}-\\sqrt{${b}})^{2}+${sq(s * s * a * b)}`;
        fl = (Math.sqrt(a) - Math.sqrt(b)) ** 2 + s * Math.sqrt(a * b);
        ex = `【考え方】前の項は乗法公式で展開し，$${sq(s * s * a * b)}$ は簡単にして，同類項をまとめる。\n$(\\sqrt{${a}}-\\sqrt{${b}})^{2}=${a}-2\\sqrt{${a * b}}+${b}$，$${sq(s * s * a * b)}=${s}\\sqrt{${a * b}}$\n$=${hhSum([[a + b, ''], [s - 2, `\\sqrt{${a * b}}`]])}$${kk > 1 && s !== 2 ? `\n$\\sqrt{${a * b}}=${kk}\\sqrt{${mm}}$ だから $${rTx(X)}$` : ''}`;
      }
      fChk(rVal(X), fl, 'hard');
      return { q: `$${q}$`, a: `$${rTx(X)}$`, e: ex };
    } });

  /* ---- 面積から長さを求める ---- */
  T({ id: 'heihou_x_area_len', unit: 'heihou', level: 2, sub: 'riyo', name: '面積の和・差・何倍から，円の半径や正方形の 1 辺を求める', kw: '平方根 面積 円 半径 正方形 1辺 和 差 何倍 利用',
    instr: Q, sp: 16, pts: 4,
    gen(r) {
      const kind = r.int(1, 3);
      if (kind === 1) {
        const [r1, r2] = tryUntil(() => r.sample([1, 2, 3, 4, 5, 6], 2).sort((x, y) => x - y), ([x, y]) => !isSq(x * x + y * y));
        const S = r1 * r1 + r2 * r2;
        fChk(rVal(rq(1, S)) ** 2, S, 'area1');
        return { q: `半径 ${r1} cm の円と半径 ${r2} cm の円があります。この 2 つの円の面積の和と等しい面積をもつ円の半径を求めなさい。`,
          a: `$${sqTx(S)}$ cm`,
          e: `【考え方】半径 $r$ の円の面積は $\\pi r^{2}$。求める半径を $x$ cm として，面積の和についての式をつくる。\n$\\pi x^{2}=\\pi \\times ${r1}^{2}+\\pi \\times ${r2}^{2}=${S}\\pi$ だから $x^{2}=${S}$\n$x>0$ より $x=${hhSq(S)}$\nよって $${sqTx(S)}$ cm` };
      }
      if (kind === 2) {
        const [b, a] = tryUntil(() => r.sample([2, 3, 4, 5, 6, 7, 8, 9], 2).sort((x, y) => x - y), ([x, y]) => !isSq(y * y - x * x) && sqSimp(y * y - x * x)[0] > 1);
        const S = a * a - b * b;
        return { q: `1 辺が ${a} cm の正方形の面積から，1 辺が ${b} cm の正方形の面積をひいた差と，面積が等しい正方形をつくります。この正方形の 1 辺の長さを求めなさい。`,
          a: `$${sqTx(S)}$ cm`,
          e: `【考え方】2 つの正方形の面積の差を求め，その正の平方根が 1 辺の長さになる。\n面積は $${a}^{2}-${b}^{2}=${a * a}-${b * b}=${S}$（cm²）\n1 辺を $x$ cm とすると $x^{2}=${S}$，$x>0$ より $x=${hhSq(S)}$\nよって $${sqTx(S)}$ cm` };
      }
      const rr = r.int(2, 9), [kn, kd] = r.pick([[2, 1], [3, 1], [5, 1], [6, 1], [1, 2], [1, 3], [3, 2], [2, 3]]);
      const X = rq(F(rr, kd), kn * kd);  /* r√(kn/kd) = r√(kn·kd)/kd */
      fChk(rVal(X), rr * Math.sqrt(kn / kd), 'area3');
      const kTx = kd === 1 ? `${kn} 倍` : `$\\frac{${kn}}{${kd}}$ 倍`;
      return { q: `半径 ${rr} cm の円があります。面積がこの円の面積の ${kTx}である円の半径を求めなさい。`,
        a: `$${rTx(X)}$ cm`,
        e: `【考え方】半径 $r$ の円の面積は $\\pi r^{2}$。求める半径を $x$ cm として，面積についての式をつくる。\n$\\pi x^{2}=\\pi \\times ${rr}^{2}\\times ${tx(F(kn, kd))}$ だから $x^{2}=${tx(F(rr * rr * kn, kd))}$\n$x>0$ より ${hhRtJ(F(rr * rr * kn, kd), 'x=')}\nよって $${rTx(X)}$ cm` };
    } });

  /* ================================================================
     応用（大問）
     ================================================================ */

  /* ---- 測定値と有効数字 ---- */
  T({ id: 'heihou_x_big_measure', kind: 'block', unit: 'heihou', level: 3, sub: 'riyo', name: '測定値の真の値の範囲・誤差・有効数字（大問）', kw: '近似値 測定値 真の値 誤差 有効数字 10の累乗 精度 0の意味',
    gen(r) {
      const st = r.pick(MEAS), u = st.mx >= 50000 ? r.pick([10, 100]) : 10;
      const ds = tryUntil(() => String(r.int(100, 999)), (s) => (s.slice(-1) !== '0' || r.chance(0.4)) && Number(s) * u <= st.mx);
      const X = Number(ds) * u, e = 2 + Math.round(Math.log10(u)), u2 = u / 10;
      sciChk(ds, e, X); sciChk(ds + '0', e, X);
      const lo = F(2 * X - u, 2), hi = F(2 * X + u, 2);
      chkEq(hi.sub(lo), F(u), 'measure');
      return {
        instr: `${st.w}を測定し，${u} ${st.u} 未満を四捨五入して，測定値 ${X} ${st.u} を得ました。次の問いに答えなさい。`,
        items: [
          { q: `真の値を $a$ ${st.u} とするとき，$a$ の範囲を，不等号を使って表しなさい。`, a: `$${decStr(lo)}\\leqq a<${decStr(hi)}$`, e: `【考え方】${u} ${st.u} 未満を四捨五入しているから，真の値は測定値 ${X} ${st.u} から ${decStr(F(u, 2))} ${st.u} の範囲にある。\n小さいほうの限界は $${X}-${decStr(F(u, 2))}=${decStr(lo)}$（この値をふくむ），大きいほうの限界は $${X}+${decStr(F(u, 2))}=${decStr(hi)}$（この値はふくまない）\nよって $${decStr(lo)}\\leqq a<${decStr(hi)}$`, sp: 8, pts: 3, lv: 1 },
          { q: '誤差の絶対値は，何 ' + st.u + ' 以下と考えられますか。', a: `${decStr(F(u, 2))} ${st.u} 以下`, e: `【考え方】誤差は（測定値）−（真の値）。前の問いの真の値の範囲から，誤差がもっとも大きくなる場合を考える。\n真の値 $a$ は $${decStr(lo)}\\leqq a<${decStr(hi)}$ だから，測定値 ${X} との差は，$${X}-${decStr(lo)}=${decStr(F(u, 2))}$，$${decStr(hi)}-${X}=${decStr(F(u, 2))}$ をこえない\nよって ${decStr(F(u, 2))} ${st.u} 以下`, sp: 8, pts: 3, lv: 2 },
          { q: 'この測定値の有効数字を答えなさい。また，この測定値を，整数部分が 1 けたの数と 10 の累乗の積の形で表しなさい。', a: `有効数字 ${ds.split('').join('，')}，$${sciTx(ds, e)}$（${st.u}）`, e: `【考え方】${u} ${st.u} 未満を四捨五入しているから，${u} ${st.u} の位の数字までが信頼できる有効数字。\n${X} の ${u} ${st.u} の位までの数字は ${ds.split('').join('，')} だから，有効数字は ${ds.split('').join('，')}\n$${ds[0]}.${ds.slice(1)}$ の小数点を右に ${e} けた動かすと ${X} になるから，$${sciTx(ds, e)}$（${st.u}）`, sp: 10, pts: 3, lv: 2 },
          { q: `同じものを，より精密に ${u2} ${st.u} 未満を四捨五入して測定したところ，測定値はやはり ${X} ${st.u} でした。この測定値を，整数部分が 1 けたの数と 10 の累乗の積の形で表しなさい。また，${u} ${st.u} 未満を四捨五入したときの表し方とのちがいを説明しなさい。`,
            a: `$${sciTx(ds + '0', e)}$（${st.u}）。${u2} ${st.u} の位の 0 も測定で得られた信頼できる数字なので有効数字に入り，有効数字が 4 けた（${ds.split('').join('，')}，0）になる。${u} ${st.u} 未満を四捨五入したときは $${sciTx(ds, e)}$ で，有効数字は 3 けたである。`,
            e: `【考え方】${u2} ${st.u} の位まで測定したのだから，その位の 0 も測定で得られた数字で，有効数字にふくまれる。\n有効数字は ${ds.split('').join('，')}，0 の 4 けただから，$${sciTx(ds + '0', e)}$（${st.u}）\n${u} ${st.u} 未満を四捨五入したときは有効数字が ${ds.split('').join('，')} の 3 けたで $${sciTx(ds, e)}$ だった。同じ ${X} ${st.u} でも，$${sciTx(ds + '0', e)}$ のように最後の 0 まで書くと，${u2} ${st.u} の位まで測定したことを表せる。`, sp: 28, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ---- 中点を結んでできる正方形（図） ---- */
  T({ id: 'heihou_x_big_nested', kind: 'block', unit: 'heihou', level: 3, sub: 'riyo', name: '正方形の各辺の中点を結んでできる正方形（大問）', kw: '正方形 中点 面積 1辺 くり返す 平方根 有理化 規則',
    gen(r) {
      const a = r.pick([4, 6, 8, 10, 12]), n = r.pick([3, 4, 5]);
      const S1 = F(a * a, 2), side1 = rq(F(1, 2), 2 * a * a);   /* √(a²/2) = √(2a²)/2 */
      rChk(rMul(side1, side1), rq(S1), 'nested1');
      const sideN = rq(F(a, 2 ** n), 2 ** n);                   /* a√(1/2ⁿ) = a√(2ⁿ)/2ⁿ */
      rChk(rMul(sideN, sideN), rq(F(a * a, 2 ** n)), 'nestedN');
      fChk(rVal(sideN), a / Math.sqrt(2) ** n, 'nestedN f');
      const L = 6, A = [0, L], B = [0, 0], C = [L, 0], D = [L, L];
      const E = G2.mid(A, B), Fp = G2.mid(B, C), G = G2.mid(C, D), H = G2.mid(D, A);
      const objs = [DK.poly([A, B, C, D], ['A', 'B', 'C', 'D'], 'none', { w: 1.8 }), DK.poly([E, Fp, G, H], [], 'soft', { w: 1.6 }),
        DK.pt(E, 'E', 'w'), DK.pt(Fp, 'F', 's'), DK.pt(G, 'G', 'e'), DK.pt(H, 'H', 'n')];
      return {
        instr: `右の図のように，1 辺が ${a} cm の正方形 ABCD の各辺 AB，BC，CD，DA の中点を，それぞれ E，F，G，H とし，これらを結んで正方形 EFGH をつくります。次の問いに答えなさい。`,
        fig: exFit(objs, [], 0.7, 200),
        items: [
          { q: '正方形 EFGH の面積を求めなさい。', a: `$${tx(S1)}$ cm²`, e: `【考え方】正方形 ABCD から，まわりの 4 つの合同な直角三角形をひく。\n図で，E，F，G，H は各辺の中点だから，直角三角形の直角をはさむ 2 辺はどちらも ${a / 2} cm\n$${a}^{2}-\\frac{1}{2}\\times ${a / 2}\\times ${a / 2}\\times 4=${a * a}-${a * a / 2}=${tx(S1)}$（cm²）`, sp: 12, pts: 4, lv: 2 },
          { q: '正方形 EFGH の 1 辺の長さを求めなさい。', a: `$${rTx(side1)}$ cm`, e: `【考え方】正方形の 1 辺の長さは，面積の正の平方根。\n1 辺を $x$ cm とすると，面積が ${tx(S1)} cm² だから $x^{2}=${tx(S1)}$\n$x>0$ より $x=${hhSq(S1.n)}$\nよって $${rTx(side1)}$ cm`, sp: 10, pts: 4, lv: 2 },
          { q: `正方形 EFGH の各辺の中点を結んで正方形をつくり，さらにその正方形の各辺の中点を結んで正方形をつくる，ということをくり返します。正方形 EFGH を 1 番目の正方形とするとき，${n} 番目の正方形の 1 辺の長さを求めなさい。`,
            a: `$${rTx(sideN)}$ cm`,
            e: `【考え方】中点を結んでできる正方形の面積は，もとの正方形の面積の $\\frac{1}{2}$ になることを使う。\n正方形 EFGH（1 番目）の面積は，正方形 ABCD の $\\frac{1}{2}$ で $${a}^{2}\\times \\frac{1}{2}$ cm²。これをくり返すから，${n} 番目の面積は $${a}^{2}\\times (\\frac{1}{2})^{${n}}=${tx(F(a * a, 2 ** n))}$（cm²）\n1 辺を $x$ cm とすると $x^{2}=${tx(F(a * a, 2 ** n))}$，$x>0$ より ${hhRtJ(F(a * a, 2 ** n), 'x=')}\nよって $${rTx(sideN)}$ cm`, sp: 12, pts: 5, lv: 3 },
        ],
      };
    } });

  /* ================================================================
     入試（小問）
     ================================================================ */

  /* ---- √(n²+c) が自然数 ---- */
  const DSQ = [15, 21, 24, 32, 33, 35, 40, 45, 48, 56, 60, 63, 64, 72, 80, 96];
  T({ id: 'heihou_x_ex_diffsq', unit: 'heihou', level: 4, sub: 'nyushi', name: '√(n²＋c) が自然数となる自然数 n（因数分解の利用）', kw: '入試 平方根 自然数 n² 因数分解 平方の差 約数 偶奇',
    instr: Q, sp: 26, pts: 6,
    gen(r) {
      const c = r.pick(DSQ), ns = [];
      for (let n = 1; n <= c; n++) if (isSq(n * n + c)) ns.push(n);
      const prs = [];
      for (let q = 1; q * q < c; q++) if (c % q === 0) { const p = c / q; if ((p - q) % 2 === 0) prs.push([p, q]); }
      const ns2 = prs.map(([p, q]) => (p - q) / 2).sort((x, y) => x - y);
      if (ns.join() !== ns2.join() || !ns.length) throw new Error('検算NG diffsq');
      return {
        q: `$\\sqrt{n^{2}+${c}}$ が自然数となるような自然数 $n$ を，すべて求めなさい。`,
        a: `$n=${ns.join(',\\ ')}$`,
        e: `【考え方】$\\sqrt{n^{2}+${c}}=m$ とおいて，$m^{2}-n^{2}=${c}$ を因数分解し，${c} の約数の組を調べる。\n$m$ は自然数として $m^{2}-n^{2}=${c}$，$(m+n)(m-n)=${c}$\n$m+n>m-n>0$ で，和 $(m+n)+(m-n)=2m$ は偶数だから，2 つは偶数どうしか奇数どうし。かけて ${c} になる 2 数の組のうち，そのようなものは $(m+n,\\ m-n)=${prs.map(([p, q]) => `(${p},\\ ${q})`).join('，')}$\n差 $(m+n)-(m-n)=2n$ より，${prs.map(([p, q]) => `$n=\\frac{${p}-${q}}{2}=${(p - q) / 2}$`).join('，')}\nよって $n=${ns.join(',\\ ')}$`,
      };
    } });

  /* ---- √a+√b=√N ---- */
  T({ id: 'heihou_x_ex_sumroot', unit: 'heihou', level: 4, sub: 'nyushi', name: '√a＋√b＝√N を満たす自然数 a，b の組', kw: '入試 平方根 自然数 組 a√b 和 √a+√b すべて',
    instr: Q, sp: 26, pts: 5,
    gen(r) {
      const o = tryUntil(() => ({ m: r.pick([2, 3, 5, 6, 7]), s: r.int(4, 8) }), (z) => z.s * z.s * z.m <= 400);
      const { m, s } = o, N = s * s * m, prs = [];
      /* 総当たり：√a+√b=√N ⇔ ab=((N-a-b)/2)²，N-a-b≧0 */
      for (let a = 1; a <= N; a++) for (let b = a + 1; a + b <= N; b++) { const t = N - a - b; if (t % 2 === 0 && a * b === (t / 2) ** 2) prs.push([a, b]); }
      const exp = []; for (let i = 1; 2 * i < s; i++) exp.push([i * i * m, (s - i) * (s - i) * m]);
      if (prs.map(String).join() !== exp.map(String).join()) throw new Error('検算NG sumroot');
      prs.forEach(([a, b]) => fChk(Math.sqrt(a) + Math.sqrt(b), Math.sqrt(N), 'sumroot f'));
      const ask = prs.length <= 3 && r.chance(0.7) ? 'all' : 'count';
      const how = `根号の中の数がちがう項（たとえば $\\sqrt{2}$ と $\\sqrt{3}$）は，たしても 1 つの根号の項にまとめられない。$\\sqrt{${N}}=${s}\\sqrt{${m}}$ だから，$\\sqrt{a}=i\\sqrt{${m}}$，$\\sqrt{b}=j\\sqrt{${m}}$（$i$，$j$ は自然数，$i<j$，$i+j=${s}$）となればよい。$(i,\\ j)=${exp.map((_, k) => `(${k + 1},\\ ${s - k - 1})`).join('，')}$ だから，$(a,\\ b)=${prs.map(([a, b]) => `(${a},\\ ${b})`).join('，')}$`;
      const pairTx = prs.map(([a, b]) => `(${a},\\ ${b})`).join('，');
      const eTx = (last) => `【考え方】根号の中の数がちがう項（たとえば $\\sqrt{2}$ と $\\sqrt{3}$）は，たしても 1 つの根号の項にまとめられない。$\\sqrt{${N}}$ を簡単にして，$\\sqrt{a}$，$\\sqrt{b}$ も同じ根号をもつ形で考える。\n$\\sqrt{${N}}=${s}\\sqrt{${m}}$ だから，$\\sqrt{a}=i\\sqrt{${m}}$，$\\sqrt{b}=j\\sqrt{${m}}$（$i$，$j$ は自然数，$i<j$）とおくと $i+j=${s}$\n$(i,\\ j)=${exp.map((_, k) => `(${k + 1},\\ ${s - k - 1})`).join('，')}$\n$a=${m}i^{2}$，$b=${m}j^{2}$ だから，$(a,\\ b)=${pairTx}$${last ? `\n${last}` : ''}`;
      if (ask === 'all') return { q: `$a$，$b$ は自然数で，$a<b$ とします。$\\sqrt{a}+\\sqrt{b}=\\sqrt{${N}}$ となる $a$，$b$ の組 $(a,\\ b)$ を，すべて求めなさい。`, a: `$(a,\\ b)=${pairTx}$`, e: eTx('') };
      return { q: `$a$，$b$ は自然数で，$a<b$ とします。$\\sqrt{a}+\\sqrt{b}=\\sqrt{${N}}$ となる $a$，$b$ の組 $(a,\\ b)$ は，何組ありますか。`, a: `${prs.length} 組`, e: eTx(`よって ${prs.length} 組`) };
    } });

  /* ---- √(an) と √(b−n) がともに自然数（応用） ---- */
  T({ id: 'heihou_x_twocond', unit: 'heihou', level: 3, sub: 'riyo', name: '√(an) と √(b−n) がともに自然数となる n', kw: '平方根 自然数 2つの条件 平方数 ともに すべて',
    instr: Q, sp: 22, pts: 5,
    gen(r) {
      const o = tryUntil(() => {
        const a = r.pick([2, 3, 5, 6, 7]), b = r.int(30, 200), d1 = [], ns = [];
        for (let n = 1; n < b; n++) if (isSq(a * n)) { d1.push(n); if (isSq(b - n)) ns.push(n); }
        return { a, b, d1, ns };
      }, (z) => z.ns.length >= 1 && z.ns.length <= 3 && z.d1.length >= 3 && !isSq(z.b), 3000);
      const { a, b, d1, ns } = o;
      /* 別の数え方：n=a·k² とおいて，b−a·k² が平方数になる k を調べる */
      const ns2 = []; for (let k = 1; a * k * k < b; k++) if (isSq(b - a * k * k)) ns2.push(a * k * k);
      if (ns.join() !== ns2.join()) throw new Error('検算NG twocond');
      const rows = d1.map((n) => `$${b}-${n}=${b - n}$`).join('，');
      return {
        q: `$\\sqrt{${a}n}$ と $\\sqrt{${b}-n}$ が，どちらも自然数となるような自然数 $n$ を，すべて求めなさい。`,
        a: `$n=${ns.join(',\\ ')}$`,
        e: `【考え方】$\\sqrt{${a}n}$ が自然数になる $n$ をまず求め，その中から $\\sqrt{${b}-n}$ も自然数になるものを選ぶ。\n$\\sqrt{${a}n}$ が自然数となるのは，$n=${a}\\times (\\text{自然数})^{2}$ のとき。$${b}-n>0$ だから $n=${d1.join(',\\ ')}$\n${d1.map((n) => `$${b}-${n}=${b - n}$${isSq(b - n) ? `（$=${isqrt(b - n)}^{2}$）` : ''}`).reduce((acc, x, i) => { const L = Math.floor(i / 4); acc[L] = (acc[L] ? acc[L] + '，' : '') + x; return acc; }, []).join('\n')}\n自然数の 2 乗になるのは $n=${ns.join(',\\ ')}$ のとき\nよって $n=${ns.join(',\\ ')}$`,
      };
    } });

  /* ---- √(an) と √(bn) の整数部分が等しい n（不等式で範囲をしぼる） ---- */
  const SAMEF = [[1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [5, 7], [6, 8], [8, 10]];
  T({ id: 'heihou_x_ex_samefloor', unit: 'heihou', level: 4, sub: 'nyushi', name: '√(an) と √(bn) の整数部分が等しくなる自然数 n（範囲をしぼる）', kw: '入試 平方根 整数部分 等しい 自然数 不等式 範囲 しぼる',
    instr: Q, sp: 30, pts: 6,
    gen(r) {
      const [a, b] = r.pick(SAMEF), d = b - a, bound = Math.floor((4 * a) / (d * d));
      /* 総当たり（十分大きな範囲まで）と，範囲をしぼった結果を照らし合わせる */
      const ns = []; for (let n = 1; n <= 2000; n++) if (isqrt(a * n) === isqrt(b * n)) ns.push(n);
      if (!ns.length || ns[ns.length - 1] > bound) throw new Error('検算NG samefloor');
      const nTx = (c) => (c === 1 ? 'n' : `${c}n`);
      /* ③ の式は，両辺を d と 2 の最大公約数でわった形で書く（2n≦2k ではなく n≦k） */
      const g = d % 2 === 0 ? 2 : 1, L = d / g, R = 2 / g;
      if ((L * L * bound) > R * R * a) throw new Error('検算NG samefloor bound');
      return {
        q: `$\\sqrt{${nTx(a)}}$ と $\\sqrt{${nTx(b)}}$ の整数部分が等しくなるような自然数 $n$ を，すべて求めなさい。`,
        a: `$n=${ns.join(',\\ ')}$`,
        e: `【考え方】等しい整数部分を $k$ とおき，$k$ を消して $n$ の範囲をしぼってから，その範囲を順に調べる。\n$k\\leqq \\sqrt{${nTx(a)}}$，$\\sqrt{${nTx(b)}}<k+1$ だから，$k^{2}\\leqq ${nTx(a)}$ …（ア），$${nTx(b)}<(k+1)^{2}$\n$${nTx(b)}$ は整数だから，$${nTx(b)}\\leqq k^{2}+2k$ …（イ）。（ア），（イ）から $k^{2}$ を消すと，$${nTx(b)}\\leqq ${nTx(a)}+2k$，つまり $${nTx(L)}\\leqq ${R === 1 ? '' : R}k$ …（ウ）\nまた $k\\leqq \\sqrt{${nTx(a)}}$ だから，（ウ）より $${nTx(L)}\\leqq ${R === 1 ? '' : R}\\sqrt{${nTx(a)}}$。両辺を 2 乗して $${L * L === 1 ? '' : L * L}n^{2}\\leqq ${R * R * a}n$，$n\\leqq ${tx(F(4 * a, d * d))}$\n$n=1$ から ${bound} までを順に調べると，整数部分が等しくなるのは ${ns.map((n) => `$n=${n}$（どちらも ${isqrt(a * n)}）`).join('，')}\nよって $n=${ns.join(',\\ ')}$`,
      };
    } });

  /* ---- √n を順に並べた数の列（入試・大問） ---- */
  T({ id: 'heihou_x_ex_rootseq', kind: 'block', unit: 'heihou', level: 4, sub: 'nyushi', name: '√1，√2，√3，… と並べた数の列（入試・大問）', kw: '入試 平方根 数の列 規則 何番目 a√b 和 整数',
    gen(r) {
      const N1 = tryUntil(() => r.int(30, 150), (z) => !isSq(z)), m = r.pick([2, 3, 5]), k2 = r.int(3, 7), N = r.int(60, 200);
      let ints = 0; for (let n = 1; n <= N1; n++) if (isSq(n)) ints++;
      chkEq(ints, isqrt(N1), 'rootseq ints');
      let sum = new Map(); const hit = [];
      for (let n = 1; n <= N; n++) { const [k, s0] = sqSimp(n); if (s0 === m) { sum = rAdd(sum, rq(k, m)); hit.push(k); } }
      const K = isqrt(Math.floor(N / m));
      chkEq(hit.length, K, 'rootseq K'); rChk(sum, rq((K * (K + 1)) / 2, m), 'rootseq sum');
      return {
        instr: '次のように，$\\sqrt{1}$，$\\sqrt{2}$，$\\sqrt{3}$，$\\sqrt{4}$，$\\sqrt{5}$，… と，1 から順に自然数の正の平方根を並べていきます。次の問いに答えなさい。',
        items: [
          { q: `1 番目から ${N1} 番目までの数のうち，整数は何個ありますか。`, a: `${isqrt(N1)} 個`, e: `【考え方】$\\sqrt{n}$ が整数になるのは，$n$ が自然数の 2 乗のとき。\n${N1} 以下の自然数の 2 乗は $1^{2},\\ 2^{2},\\ \\cdots,\\ ${isqrt(N1)}^{2}$ で，$${isqrt(N1)}^{2}=${isqrt(N1) ** 2}\\leqq ${N1}<${(isqrt(N1) + 1) ** 2}=${isqrt(N1) + 1}^{2}$\nよって ${isqrt(N1)} 個`, sp: 10, pts: 3, lv: 2 },
          { q: `$${k2}\\sqrt{${m}}$ は何番目の数ですか。`, a: `${k2 * k2 * m} 番目`, e: `【考え方】$\\sqrt{n}$ は $n$ 番目の数だから，$${k2}\\sqrt{${m}}$ を $\\sqrt{\\ }$ の形に直して，根号の中の数を調べる。\n$${k2}\\sqrt{${m}}=\\sqrt{${k2}^{2}\\times ${m}}=\\sqrt{${k2 * k2 * m}}$\nよって ${k2 * k2 * m} 番目`, sp: 8, pts: 3, lv: 2 },
          { q: `1 番目から ${N} 番目までの数のうち，$a\\sqrt{${m}}$（$a$ は自然数）の形に表せる数を，すべてたした和を求めなさい。`,
            a: `$${rTx(sum)}$`, e: `【考え方】$a\\sqrt{${m}}=\\sqrt{${m}a^{2}}$ と直すと，$${m}a^{2}$ 番目の数。$${m}a^{2}\\leqq ${N}$ となる $a$ を調べる。\n$a=${K}$ のとき $${m}\\times ${K}^{2}=${m * K * K}$，$a=${K + 1}$ のとき $${m}\\times ${K + 1}^{2}=${m * (K + 1) ** 2}$ だから $a=1,\\ \\cdots,\\ ${K}$\n和は $(${hit.join('+')})\\sqrt{${m}}=${K * (K + 1) / 2}\\sqrt{${m}}$\nよって $${rTx(sum)}$`, sp: 20, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ================================================================
     入試（大問）
     ================================================================ */

  /* ---- 紙の規格（A 判・B 判） ---- */
  T({ id: 'heihou_x_ex_paper', kind: 'block', unit: 'heihou', level: 4, sub: 'nyushi', name: '紙の規格（A 判・B 判）と辺の長さの比（入試・大問）', kw: '入試 紙 A判 B判 規格 長方形 比 √2 面積 何倍',
    gen(r) {
      const p = r.int(0, 3), q = p + r.int(2, 4), a = r.int(2, 9);
      const t = r.int(3, 5), dt = r.pick([-1, 0, 1, 2]), s = t + dt;
      /* B s 判の面積 ÷ A t 判の面積 = 3/2 × 2^(s 側が小さいほど大) ＝ 3/2 × 2^(t-s) */
      const K = F(3, 2).mul(F(2).pow(Math.max(0, t - s))).div(F(2).pow(Math.max(0, s - t)));
      const ratio = rq(F(1, K.d), K.n * K.d);   /* √(n/d) = √(nd)/d */
      rChk(rMul(ratio, ratio), rq(K), 'paper');
      const long = rq(a, 2);
      fChk(rVal(long) ** 2, 2 * a * a, 'paper long');
      return {
        instr: '紙の大きさの規格である A 判では，A0 判の紙を，長い辺を半分にするように切ったものが A1 判，A1 判を同じように半分に切ったものが A2 判，… となっています。A0 判，A1 判，A2 判，… の紙は，どれも短い辺と長い辺の長さの比が等しい長方形です。次の問いに答えなさい。',
        items: [
          { q: `A${p} 判の紙の面積は，A${q} 判の紙の面積の何倍ですか。`, a: `${2 ** (q - p)} 倍`, e: `【考え方】半分に切るごとに，面積は $\\frac{1}{2}$ になる。\nA${p} 判から A${q} 判までに ${q - p} 回切るから，A${q} 判の面積は A${p} 判の $(\\frac{1}{2})^{${q - p}}$ 倍\nつまり A${p} 判は A${q} 判の $2^{${q - p}}=${2 ** (q - p)}$ 倍`, sp: 8, pts: 3, lv: 2 },
          { q: `ある A 判の紙の短い辺の長さが ${a} cm のとき，長い辺の長さを求めなさい。`,
            a: `$${rTx(long)}$ cm`, e: `【考え方】半分に切った紙も，短い辺と長い辺の比が同じ長方形であることを使って，比例式をつくる。\n長い辺を $x$ cm とする。半分に切った紙の短い辺は $\\frac{x}{2}$ cm，長い辺は ${a} cm で，比が等しいから $${a}:x=\\frac{x}{2}:${a}$\n外項の積と内項の積は等しいから $\\frac{x^{2}}{2}=${a * a}$，$x^{2}=${2 * a * a}$\n$x>0$ より $x=${hhSq(2 * a * a)}$\nよって $${rTx(long)}$ cm`, sp: 16, pts: 4, lv: 3 },
          { q: `B 判の紙も A 判と同じ比の長方形で，B0 判，B1 判，B2 判，… の面積は，それぞれ A0 判，A1 判，A2 判，… の面積の $\\frac{3}{2}$ 倍です。B${s} 判の紙の短い辺の長さは，A${t} 判の紙の短い辺の長さの何倍ですか。`,
            a: `$${rTx(ratio)}$ 倍`, e: `【考え方】同じ比の長方形（相似な長方形）では，面積の比は短い辺の比の 2 乗になる。\n${s === t ? `B${s} 判の面積は A${t} 判の $\\frac{3}{2}$ 倍` : `A${s} 判の面積は A${t} 判の面積の $${tx(F(2).pow(Math.max(0, t - s)).div(F(2).pow(Math.max(0, s - t))))}$ 倍で，B${s} 判の面積は A${s} 判の $\\frac{3}{2}$ 倍だから，B${s} 判の面積は A${t} 判の $${tx(K)}$ 倍`}\n短い辺の長さの比を $k$ 倍とすると，面積の比は $k^{2}$ 倍だから $k^{2}=${tx(K)}$\n$k>0$ より $k=${hhRt(K)}$\nよって $${rTx(ratio)}$ 倍`, sp: 18, pts: 5, lv: 4 },
        ],
      };
    } });

  /* ---- 整数部分を表す記号と和 ---- */
  T({ id: 'heihou_x_ex_floor_seq', kind: 'block', unit: 'heihou', level: 4, sub: 'nyushi', name: '√n の整数部分を表す記号 [n] と，その和（入試・大問）', kw: '入試 平方根 整数部分 記号 和 規則性 個数 2k+1',
    gen(r) {
      const [x, y] = tryUntil(() => [r.int(10, 99), r.int(100, 200)], ([u, v]) => !isSq(u) && !isSq(v));
      const k = r.int(4, 9), N = tryUntil(() => r.int(20, 70), (z) => !isSq(z + 1));
      let cntK = 0; for (let n = 1; n <= 200; n++) if (isqrt(n) === k) cntK++;
      chkEq(cntK, 2 * k + 1, 'floor cnt');
      let S = 0; for (let n = 1; n <= N; n++) S += isqrt(n);
      const K = isqrt(N), parts = [];
      let S2 = 0;
      for (let j = 1; j < K; j++) { parts.push(`${j}\\times ${2 * j + 1}`); S2 += j * (2 * j + 1); }
      parts.push(`${K}\\times ${N - K * K + 1}`); S2 += K * (N - K * K + 1);
      chkEq(S, S2, 'floor sum');
      const grp = [];
      for (let j = 1; j < K; j++) grp.push(`$[n]=${j}$ は ${2 * j + 1} 個`);
      grp.push(`$[n]=${K}$ は ${N - K * K + 1 === 1 ? `$n=${N}$ の 1 個` : `$n=${K * K}$ から ${N} までの ${N - K * K + 1} 個`}`);
      return {
        instr: '自然数 $n$ について，$\\sqrt{n}$ の整数部分を $[n]$ で表すことにします。たとえば，$\\sqrt{5}=2.23\\cdots$ だから $[5]=2$，$\\sqrt{9}=3$ だから $[9]=3$ です。次の問いに答えなさい。',
        items: [
          { q: `$[${x}]+[${y}]$ の値を求めなさい。`, a: `$${isqrt(x) + isqrt(y)}$`, e: `【考え方】$\\sqrt{${x}}$，$\\sqrt{${y}}$ がそれぞれどの 2 つの整数の間にあるかを，平方数ではさんで調べる。\n$${isqrt(x) ** 2}<${x}<${(isqrt(x) + 1) ** 2}$ より $${isqrt(x)}<\\sqrt{${x}}<${isqrt(x) + 1}$ だから $[${x}]=${isqrt(x)}$\n$${isqrt(y) ** 2}<${y}<${(isqrt(y) + 1) ** 2}$ より $${isqrt(y)}<\\sqrt{${y}}<${isqrt(y) + 1}$ だから $[${y}]=${isqrt(y)}$\nよって $${isqrt(x)}+${isqrt(y)}=${isqrt(x) + isqrt(y)}$`, sp: 8, pts: 3, lv: 2 },
          { q: `$[n]=${k}$ となる自然数 $n$ は，何個ありますか。`, a: `${2 * k + 1} 個`, e: `【考え方】$[n]=${k}$ とは $${k}\\leqq \\sqrt{n}<${k + 1}$ ということ。各辺を 2 乗して $n$ の範囲を求める。\n各辺は正だから，2 乗すると $${k * k}\\leqq n<${(k + 1) ** 2}$\n$n=${k * k},\\ \\cdots,\\ ${(k + 1) ** 2 - 1}$ だから，$${(k + 1) ** 2 - 1}-${k * k}+1=${2 * k + 1}$ より ${2 * k + 1} 個`, sp: 12, pts: 4, lv: 3 },
          { q: `$[1]+[2]+[3]+\\cdots +[${N}]$ の値を求めなさい。`, a: `$${S}$`, e: `【考え方】$[n]$ の値が同じになる $n$ の個数を，値ごとに数えて，（値）×（個数）をたす。\n$[n]=j$ となる $n$ は $j^{2}$ から $(j+1)^{2}-1$ までの $2j+1$ 個\n${grp.reduce((acc, x, i) => { const L = Math.floor(i / 3); acc[L] = (acc[L] ? acc[L] + '，' : '') + x; return acc; }, []).join('\n')}\n$${parts.join('+')}=${S}$`, sp: 16, pts: 6, lv: 4 },
        ],
      };
    } });

  /* ---- さいころと平方根（確率） ---- */
  const DICE_E = [
    { t: 'ab', f: (a, b) => a * b, s: (a, b) => `${a}\\times ${b}` }, { t: '2ab', f: (a, b) => 2 * a * b, s: (a, b) => `2\\times ${a}\\times ${b}` }, { t: '3ab', f: (a, b) => 3 * a * b, s: (a, b) => `3\\times ${a}\\times ${b}` },
    { t: 'a+b', f: (a, b) => a + b, s: (a, b) => `${a}+${b}` }, { t: '10a+b', f: (a, b) => 10 * a + b, s: (a, b) => `10\\times ${a}+${b}` }, { t: 'a+2b', f: (a, b) => a + 2 * b, s: (a, b) => `${a}+2\\times ${b}` },
  ];
  T({ id: 'heihou_x_big_dice', kind: 'block', unit: 'heihou', level: 3, sub: 'riyo', name: 'さいころの目と平方根（確率・大問）', kw: 'さいころ 確率 平方根 整数になる a√b 範囲 2乗',
    gen(r) {
      const PAIRS = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) PAIRS.push([a, b]);
      const E = r.pick(DICE_E);
      const ok2 = PAIRS.filter(([a, b]) => isSq(E.f(a, b)));
      const ex1 = r.pick(PAIRS.filter(([a, b]) => { const v = E.f(a, b); return !isSq(v) && sqSimp(v)[0] > 1; }));
      const v1 = E.f(ex1[0], ex1[1]);
      const o = tryUntil(() => ({ L: r.int(3, 8), U: r.int(6, 13), sw: r.chance(0.5) }), (z) => {
        if (z.U - z.L < 2) return false;
        const c = PAIRS.filter(([a, b]) => { const v = z.sw ? b * b * a : a * a * b; return z.L * z.L < v && v < z.U * z.U; }).length;
        return c >= 5 && c <= 16;
      });
      const { L, U, sw } = o;
      const ok3 = PAIRS.filter(([a, b]) => { const v = sw ? b * b * a : a * a * b; return L * L < v && v < U * U; });
      ok3.forEach(([a, b]) => { const v = sw ? b * Math.sqrt(a) : a * Math.sqrt(b); if (!(v > L && v < U)) throw new Error('検算NG dice'); });
      /* a ごとにまとめて書く（長い数式 1 つにしない。折り返せるように） */
      const lst = (ps) => [1, 2, 3, 4, 5, 6].filter((a) => ps.some((z) => z[0] === a)).map((a) => `$a=${a}$ のとき $b=${ps.filter((z) => z[0] === a).map((z) => z[1]).join(',\\ ')}$`).join('，');
      const lstL = (ps) => [1, 2, 3, 4, 5, 6].filter((a) => ps.some((z) => z[0] === a)).map((a) => `$a=${a}$ のとき $b=${ps.filter((z) => z[0] === a).map((z) => z[1]).join(',\\ ')}$`).reduce((acc, x, i) => { const L = Math.floor(i / 3); acc[L] = (acc[L] ? acc[L] + '，' : '') + x; return acc; }, []).join('\n');
      const P2 = F(ok2.length, 36), P3 = F(ok3.length, 36);
      if (P2.n === 0) throw new Error('dice0');
      const t3 = sw ? 'b\\sqrt{a}' : 'a\\sqrt{b}', t3s = sw ? 'b^{2}a' : 'a^{2}b';
      return {
        instr: '大小 2 つのさいころを同時に投げ，大きいさいころの出た目の数を $a$，小さいさいころの出た目の数を $b$ とします。ただし，さいころの 1 から 6 までのどの目が出ることも同様に確からしいものとします。次の問いに答えなさい。',
        items: [
          { q: `$a=${ex1[0]}$，$b=${ex1[1]}$ のとき，$\\sqrt{${E.t}}$ の値を求めなさい。`, a: `$${sqTx(v1)}$`, e: `【考え方】$a$，$b$ の値を式に代入して，根号の中を簡単にする。\n$\\sqrt{${E.t}}=\\sqrt{${E.s(ex1[0], ex1[1])}}=\\sqrt{${v1}}$\n$${hhSq(v1)}$`, sp: 8, pts: 3, lv: 2 },
          { q: `$\\sqrt{${E.t}}$ が整数となる確率を求めなさい。`, a: `$${tx(P2)}$`, e: `【考え方】$\\sqrt{${E.t}}$ が整数になるのは，$${E.t}$ が自然数の 2 乗（平方数）になるとき。大小 2 つのさいころの目の出方は全部で 36 通り。\n$${E.t}$ が平方数になる $(a,\\ b)$ を調べると\n${lstL(ok2)}\nの ${ok2.length} 通りだから，確率は $\\frac{${ok2.length}}{36}${P2.d === 36 ? '' : '=' + tx(P2)}$`, sp: 14, pts: 4, lv: 3 },
          { q: `$${t3}$ が ${L} より大きく ${U} より小さくなる確率を求めなさい。`, a: `$${tx(P3)}$`, e: `【考え方】各辺を 2 乗して根号をなくし，$${t3s}$ の範囲で考える。大小 2 つのさいころの目の出方は全部で 36 通り。\n各辺は正だから，$${L}<${t3}<${U}$ の各辺を 2 乗すると $${L * L}<${t3s}<${U * U}$\nこれを満たす $(a,\\ b)$ は\n${lstL(ok3)}\nの ${ok3.length} 通りだから，確率は $\\frac{${ok3.length}}{36}${P3.d === 36 ? '' : '=' + tx(P3)}$`, sp: 18, pts: 5, lv: 3 },
        ],
      };
    } });
})();
