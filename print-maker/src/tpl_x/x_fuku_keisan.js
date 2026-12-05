/* ================================================================
   x_fuku_keisan.js — 小学校の復習：整数・小数の計算（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'fuku', SUB = 'keisan';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 小学校 復習 整数 小数 計算 ';
  const SQ = '\\square';
  const uniq = (keys) => new Set(keys).size === keys.length;
  /* 10^-p を単位にした整数 n を小数の文字列にする（D：終わりの 0 は消す，pad：p けたそろえる） */
  const D = (n, p) => decStr(F(n, Math.pow(10, p)));
  const pad = (n, p) => {
    if (p === 0) return String(n);
    const s = String(Math.abs(n)).padStart(p + 1, '0');
    return (n < 0 ? '-' : '') + s.slice(0, -p) + '.' + s.slice(-p);
  };

  /* ---- ステップ：あまりのあるわり算 ---- */
  T({ id: 'fuku_keisan_amari', unit: U, sub: SUB, level: 1, kind: 'block', name: 'あまりのあるわり算（九九を使う）', kw: KW + 'わり算 あまり 九九 商',
    gen(r) {
      const mk = () => tryUntil(() => { const b = r.int(3, 9), q = r.int(2, 9), m = r.int(1, b - 1); return { b, q, m, N: b * q + m }; }, (z) => z.N >= 10 && z.N < 100);
      const line = (z) => `$${z.N}\\div ${z.b}$ は，$${z.b}\\times ${z.q}=${z.b * z.q}$，$${z.N}-${z.b * z.q}=${z.m}$ だから，$${z.N}\\div ${z.b}=${z.q}$ あまり $${z.m}$`;
      const why = (z) => `${z.N} に近い九九の答えをさがす。${z.b} のだんで ${z.N} をこえない一番大きい答えは ${z.b * z.q}。あまりはわる数 ${z.b} より小さくなる。`;
      const chk = (z) => { chkEq(z.b * z.q + z.m, z.N, 'amari'); chkOk(z.m < z.b && Math.floor(z.N / z.b) === z.q, 'amari q'); };
      const fill = (z) => { chk(z); return { q: `$${z.N}\\div ${z.b}$ は，$${z.b}\\times\\ana=${z.b * z.q}$，$${z.N}-${z.b * z.q}=\\ana$`, a: seq(z.q, z.m),
        e: `【考え方】${why(z)}\n${line(z)}\n【たしかめ】$${z.b}\\times ${z.q}+${z.m}=${z.N}$`, sp: 4, pts: 3 }; };
      const prac = (z) => { chk(z); return { q: `$${z.N}\\div ${z.b}=\\ana$ あまり $\\ana$`, a: seq(z.q, z.m),
        e: `【考え方】${why(z)}\n${line(z)}`, sp: 12, pts: 2 }; };
      const key = (z) => z.N + '/' + z.b;
      const all = tryUntil(() => [mk(), mk(), mk(), mk(), mk(), mk()], (v) => uniq(v.map(key).concat(['23/4'])) && v[0].b !== v[1].b);
      return {
        instr: head('あまりのあるわり算をしましょう。', 'わる数のだんの九九で，わられる数をこえない一番大きい答えをさがし，その答えをひいて，あまりを出す。あまりは，わる数より小さい。', '$23\\div 4$ は，$4\\times 5=20$，$23-20=3$ だから，$23\\div 4=5$ あまり $3$'),
        grid: 2,
        items: [fill(all[0]), fill(all[1])].concat(all.slice(2).map(prac)),
      };
    } });

  /* ---- ステップ：2 けたのかけ算 ---- */
  T({ id: 'fuku_keisan_kake', unit: U, sub: SUB, level: 1, kind: 'block', name: '2 けたのかけ算（位に分けて計算）', kw: KW + 'かけ算 乗法 2けた 筆算 位に分ける',
    gen(r) {
      /* 2 けた×1 けた */
      const mk1 = () => tryUntil(() => ({ a: r.int(12, 89), b: r.int(2, 9) }), (z) => z.a % 10 !== 0);
      /* 2 けた×2 けた（かける数は 12〜39 の 10 の倍数でない数） */
      const mk2 = () => tryUntil(() => ({ a: r.int(12, 29), t: r.int(1, 2), u: r.int(2, 9) }), (z) => z.a % 10 !== 0);
      const line1 = (z) => { const t = Math.floor(z.a / 10) * 10, u = z.a % 10;
        return `$${z.a}\\times ${z.b}=${t}\\times ${z.b}+${u}\\times ${z.b}=${t * z.b}+${u * z.b}=${z.a * z.b}$`; };
      const line2 = (z) => `$${z.a}\\times ${z.t * 10 + z.u}=${z.a}\\times ${z.t * 10}+${z.a}\\times ${z.u}=${z.a * z.t * 10}+${z.a * z.u}=${z.a * (z.t * 10 + z.u)}$`;
      const why1 = (z) => `${z.a} を ${Math.floor(z.a / 10) * 10} と ${z.a % 10} に分けて，それぞれに ${z.b} をかけてから，たす。`;
      const why2 = (z) => `${z.t * 10 + z.u} を ${z.t * 10} と ${z.u} に分けて，${z.a} に，それぞれをかけてから，たす。`;
      const fill1 = (z) => { const t = Math.floor(z.a / 10) * 10, u = z.a % 10;
        return { q: `$${z.a}\\times ${z.b}=${t}\\times ${z.b}+${u}\\times ${z.b}=\\ana+\\ana=\\ana$`, a: seq(t * z.b, u * z.b, z.a * z.b), e: `【考え方】${why1(z)}\n${line1(z)}`, sp: 2, pts: 3 }; };
      const fill2 = (z) => ({ q: `$${z.a}\\times ${z.t * 10 + z.u}=${z.a}\\times ${z.t * 10}+${z.a}\\times ${z.u}=\\ana+\\ana=\\anaw$`, a: seq(z.a * z.t * 10, z.a * z.u, z.a * (z.t * 10 + z.u)), e: `【考え方】${why2(z)}\n${line2(z)}`, sp: 2, pts: 3 });
      const prac1 = (z) => ({ q: `$${z.a}\\times ${z.b}$`, a: `$${z.a * z.b}$`, e: `【考え方】${why1(z)}\n${line1(z)}`, sp: 14, pts: 2 });
      const prac2 = (z) => ({ q: `$${z.a}\\times ${z.t * 10 + z.u}$`, a: `$${z.a * (z.t * 10 + z.u)}$`, e: `【考え方】${why2(z)}\n${line2(z)}`, sp: 18, pts: 2 });
      const k1 = (z) => [z.a, z.b].sort((x, y) => x - y).join('x'), k2 = (z) => [z.a, z.t * 10 + z.u].sort((x, y) => x - y).join('x');
      const s = tryUntil(() => ({ f1: mk1(), f2: mk2(), p1: mk1(), p2: mk1(), p3: mk2(), p4: mk2() }),
        (v) => uniq([k1(v.f1), k2(v.f2), k1(v.p1), k1(v.p2), k2(v.p3), k2(v.p4), '6x34', '23x24']) && v.p1.b !== v.p2.b && v.p3.t !== v.p4.t);
      [s.f1, s.p1, s.p2].forEach((z) => chkEq(z.a * z.b, (Math.floor(z.a / 10) * 10) * z.b + (z.a % 10) * z.b, 'kake1'));
      [s.f2, s.p3, s.p4].forEach((z) => chkEq(z.a * (z.t * 10 + z.u), z.a * z.t * 10 + z.a * z.u, 'kake2'));
      return {
        instr: head('かけ算をしましょう。', 'かける数やかけられる数を，十の位と一の位に分けて計算し，あとでたす。', '$34\\times 6=30\\times 6+4\\times 6=180+24=204$　　$23\\times 24=23\\times 20+23\\times 4=460+92=552$'),
        grid: 2,
        items: [fill1(s.f1), fill2(s.f2), prac1(s.p1), prac1(s.p2), prac2(s.p3), prac2(s.p4)],
      };
    } });

  /* ---- ステップ：わり算（わる数が 1 けた，商が 2 けた） ---- */
  T({ id: 'fuku_keisan_wari', unit: U, sub: SUB, level: 1, kind: 'block', name: 'わり算（わる数が 1 けた，商が 2 けた）', kw: KW + 'わり算 除法 筆算 商 2けた わりきれる',
    gen(r) {
      const mk = () => tryUntil(() => { const b = r.int(3, 8), t = r.int(1, 4), u = r.int(1, 9), q = t * 10 + u; return { b, t, u, q, N: b * q, B: b * t * 10, V: b * u }; }, (z) => z.N <= 300);
      const line = (z) => `$${z.N}\\div ${z.b}=(${z.B}+${z.V})\\div ${z.b}=${z.t * 10}+${z.u}=${z.q}$`;
      const why = (z) => `${z.N} を，${z.b}×${z.t * 10}＝${z.B} と，のこりの ${z.V} に分ける。それぞれを ${z.b} でわって，たす。`;
      const fill1 = (z) => ({ q: `$${z.N}\\div ${z.b}=(${z.B}+\\ana)\\div ${z.b}=${z.t * 10}+\\ana=\\ana$`, a: seq(z.V, z.u, z.q),
        e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const fill2 = (z) => ({ q: `$${z.N}\\div ${z.b}=(\\ana+\\ana)\\div ${z.b}=${z.t * 10}+${z.u}=\\ana$`, a: seq(z.B, z.V, z.q),
        e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${z.N}\\div ${z.b}$`, a: `$${z.q}$`, e: `【考え方】${why(z)}\n${line(z)}`, sp: 16, pts: 2 });
      const key = (z) => z.N + '/' + z.b;
      const all = tryUntil(() => [mk(), mk(), mk(), mk(), mk(), mk()], (v) => uniq(v.map(key).concat(['156/6'])) && v[2].b !== v[3].b && v[4].b !== v[5].b);
      all.forEach((z) => { chkEq(z.N / z.b, z.q, 'wari q'); chkEq(z.B + z.V, z.N, 'wari split'); });
      return {
        instr: head('わり算をしましょう。', 'わられる数を，「わる数の 10 倍，20 倍，…」のうち，わられる数をこえない一番大きいものと，のこりの部分に分けて，それぞれをわってからたす。', '$156\\div 6=(120+36)\\div 6=20+6=26$　（$6\\times 20=120$，$156-120=36$）'),
        grid: 2,
        items: [fill1(all[0]), fill2(all[1])].concat(all.slice(2).map(prac)),
      };
    } });

  /* ---- ステップ：小数のたし算・ひき算 ---- */
  T({ id: 'fuku_keisan_tashi', unit: U, sub: SUB, level: 1, kind: 'block', name: '小数のたし算・ひき算（小数点をそろえる）', kw: KW + 'たし算 ひき算 小数点 位をそろえる 加法 減法',
    gen(r) {
      const num = (p) => tryUntil(() => (p === 1 ? r.int(11, 89) : r.int(111, 899)), (n) => n % 10 !== 0);
      const mk = (op, p1, p2) => tryUntil(() => {
        const A = num(p1), B = num(p2), x = A * Math.pow(10, 2 - p1), y = B * Math.pow(10, 2 - p2);
        return { op, p1, p2, A, B, x, y, res: op === '+' ? x + y : x - y, sa: pad(A, p1), sb: pad(B, p2) };
      }, (z) => z.res % 100 !== 0 && z.res % 10 !== 0 && (z.op === '+' || z.x > z.y + 50));
      const mid = (z) => (z.p1 < z.p2 ? `${pad(z.x, 2)}${z.op}${z.sb}` : z.p2 < z.p1 ? `${z.sa}${z.op}${pad(z.y, 2)}` : null);
      const line = (z) => `$${z.sa}${z.op}${z.sb}=${mid(z) ? mid(z) + '=' : ''}${D(z.res, 2)}$`;
      const why = (z) => `小数点の位置をそろえて，位ごとに${z.op === '+' ? 'たす' : 'ひく'}。` + (z.p1 !== z.p2 ? `けたが足りない ${z.p1 < z.p2 ? z.sa : z.sb} は，右に 0 をつけて ${z.p1 < z.p2 ? pad(z.x, 2) : pad(z.y, 2)} と考える。` : '');
      const fill = (z) => ({ q: `$${z.sa}${z.op}${z.sb}=\\ana${z.op}${z.sb}=\\anaw$`, a: seq(pad(z.x, 2), D(z.res, 2)), e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${z.sa}${z.op}${z.sb}$`, a: `$${D(z.res, 2)}$`, e: `【考え方】${why(z)}\n${line(z)}`, sp: 16, pts: 2 });
      const key = (z) => (z.op === '+' ? [z.sa, z.sb].sort().join('+') : z.sa + '-' + z.sb);
      const s = tryUntil(() => [mk('+', 1, 2), mk('-', 1, 2), mk('+', 2, 1), mk('+', 2, 2), mk('-', 2, 1), mk('-', 2, 2)],
        (v) => uniq(v.map(key).concat(['2.85+3.4', '5.3-1.25'])));
      s.forEach((z) => chkEq(z.op === '+' ? F(z.A, Math.pow(10, z.p1)).add(F(z.B, Math.pow(10, z.p2))) : F(z.A, Math.pow(10, z.p1)).sub(F(z.B, Math.pow(10, z.p2))), F(z.res, 100), 'tashi'));
      return {
        instr: head('小数のたし算・ひき算をしましょう。', '小数点の位置をそろえて，位ごとに計算する。けたが足りないところには，右に 0 をつけて考える。', '$3.4+2.85=3.40+2.85=6.25$　　$5.3-1.25=5.30-1.25=4.05$'),
        grid: 2,
        items: [fill(s[0]), fill(s[1]), prac(s[2]), prac(s[3]), prac(s[4]), prac(s[5])],
      };
    } });

  /* ---- ステップ：小数点の移動（×10，÷100 など） ---- */
  T({ id: 'fuku_keisan_idou', unit: U, sub: SUB, level: 1, kind: 'block', name: '小数点の移動（×10，×100，÷10，÷100）', kw: KW + '小数点 移動 10倍 100倍 10分の1 かけ算 わり算',
    gen(r) {
      const dn = (p, small) => tryUntil(() => r.int(small ? 2 : 11, p === 0 ? 99 : 89), (n) => n % 10 !== 0);
      /* z = { n, p（n は 10^-p を単位にした整数），mul（かけるなら true），s（ずらすけた数），src，res } */
      const mk = (mul, s, p, big, small) => { const n = big ? tryUntil(() => r.int(111, 899), (m) => m % 10 !== 0) : dn(p, small);
        const f = F(n, Math.pow(10, p));
        return { n, p, mul, s, src: D(n, p), res: decStr(mul ? f.mul(Math.pow(10, s)) : f.div(Math.pow(10, s))), k: Math.pow(10, s) }; };
      const sym = (z) => (z.mul ? '\\times' : '\\div');
      const dir = (z) => (z.mul ? '右' : '左');
      const line = (z) => `$${z.src}${sym(z)} ${z.k}=${z.res}$`;
      const why = (z) => `${z.mul ? '×' : '÷'}${z.k} は，小数点を${dir(z)}へ ${z.s} けた動かす。` + (z.mul ? (z.res.length > z.src.replace('.', '').length ? '足りない位には 0 を書く。' : '') : (z.res.startsWith('0.0') ? '足りない位には 0 を書く。' : ''));
      const fill = (z) => ({ q: `$${z.src}${sym(z)} ${z.k}$　${dir(z)}へ $\\ana$ けた　答え $\\ana$`, a: seq(z.s, z.res), e: `【考え方】${why(z)}\n${line(z)}`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${z.src}${sym(z)} ${z.k}$`, a: `$${z.res}$`, e: `【考え方】${why(z)}\n${line(z)}`, sp: 11, pts: 2 });
      /* 穴うめ：2.35×100（右へ 2）と 63÷10（左へ 1）。練習：×10，×100（0 を書く），÷10，÷100（0 を書く） */
      const s = tryUntil(() => ({ f1: mk(true, 2, 2, true), f2: mk(false, 1, 0, false), p1: mk(true, 1, 1, false), p2: mk(true, 2, 1, false), p3: mk(false, 1, 1, false),
        p4: mk(false, 2, 0, false, true) }),
        (v) => uniq([v.f1, v.f2, v.p1, v.p2, v.p3, v.p4].map((z) => z.src + sym(z) + z.k).concat(['3.7\\times 100', '45\\div 100'])) && [v.p1.src, v.p2.src, v.p3.src, v.p4.src, v.f1.src, v.f2.src].every((t) => t !== '3.7' && t !== '45'));
      [s.f1, s.f2, s.p1, s.p2, s.p3, s.p4].forEach((z) => chkOk(Math.abs(Number(z.res) - (z.mul ? (z.n / Math.pow(10, z.p)) * z.k : (z.n / Math.pow(10, z.p)) / z.k)) < 1e-9, 'idou'));
      return {
        instr: head('小数点を動かして，計算しましょう。', '10 倍すると小数点は右へ 1 けた，100 倍すると右へ 2 けた動く。10 でわると左へ 1 けた，100 でわると左へ 2 けた動く。足りない位には 0 を書く。', '$3.7\\times 100=370$　　$45\\div 100=0.45$'),
        grid: 2,
        items: [fill(s.f1), fill(s.f2), prac(s.p1), prac(s.p2), prac(s.p3), prac(s.p4)],
      };
    } });

  /* ---- ステップ：小数×整数・小数÷整数 ---- */
  T({ id: 'fuku_keisan_shosu', unit: U, sub: SUB, level: 1, kind: 'block', name: '小数×整数・小数÷整数', kw: KW + 'かけ算 わり算 小数 整数 10倍 10分の1',
    gen(r) {
      const mkM = () => tryUntil(() => { const A = r.int(11, 49), k = r.int(2, 9); return { A, k, P: A * k, mul: true }; }, (z) => z.A % 10 !== 0 && z.P % 10 !== 0);
      const mkQ = () => tryUntil(() => { const m = r.int(11, 99), k = r.int(2, 9); return { m, k, A: m * k, mul: false }; }, (z) => z.m % 10 !== 0 && z.A % 10 !== 0 && z.A <= 400);
      const q = (z) => (z.mul ? `${D(z.A, 1)}\\times ${z.k}` : `${D(z.A, 1)}\\div ${z.k}`);
      const lineM = (z) => `$${q(z)}=(${z.A}\\times ${z.k})\\div 10=${z.P}\\div 10=${D(z.P, 1)}$`;
      const lineQ = (z) => `$${q(z)}=(${z.A}\\div ${z.k})\\div 10=${z.m}\\div 10=${D(z.m, 1)}$`;
      const whyM = (z) => `${D(z.A, 1)} を 10 倍した ${z.A} に ${z.k} をかけて，最後に 10 でわる（小数点を左へ 1 けた）。`;
      const whyQ = (z) => `${D(z.A, 1)} を 10 倍した ${z.A} を ${z.k} でわって，最後に 10 でわる（小数点を左へ 1 けた）。`;
      const fillM = (z) => ({ q: `$${q(z)}=(${z.A}\\times ${z.k})\\div 10=\\ana\\div 10=\\ana$`, a: seq(z.P, D(z.P, 1)), e: `【考え方】${whyM(z)}\n${lineM(z)}`, sp: 2, pts: 3 });
      const fillQ = (z) => ({ q: `$${q(z)}=(${z.A}\\div ${z.k})\\div 10=\\ana\\div 10=\\ana$`, a: seq(z.m, D(z.m, 1)), e: `【考え方】${whyQ(z)}\n${lineQ(z)}`, sp: 2, pts: 3 });
      const pracM = (z) => ({ q: `$${q(z)}$`, a: `$${D(z.P, 1)}$`, e: `【考え方】${whyM(z)}\n${lineM(z)}`, sp: 14, pts: 2 });
      const pracQ = (z) => ({ q: `$${q(z)}$`, a: `$${D(z.m, 1)}$`, e: `【考え方】${whyQ(z)}\n${lineQ(z)}`, sp: 14, pts: 2 });
      const s = tryUntil(() => ({ f1: mkM(), f2: mkQ(), p1: mkM(), p2: mkM(), p3: mkQ(), p4: mkQ() }),
        (v) => uniq([v.f1, v.f2, v.p1, v.p2, v.p3, v.p4].map(q).concat(['1.2\\times 4', '7.5\\div 3'])) && v.p1.k !== v.p2.k && v.p3.k !== v.p4.k);
      [s.f1, s.p1, s.p2].forEach((z) => chkEq(F(z.A, 10).mul(z.k), F(z.P, 10), 'shosu M'));
      [s.f2, s.p3, s.p4].forEach((z) => chkEq(F(z.A, 10).div(z.k), F(z.m, 10), 'shosu Q'));
      return {
        instr: head('小数×整数，小数÷整数の計算をしましょう。', '小数を 10 倍して整数にして計算し，答えを 10 でわる（小数点を左へ 1 けた動かす）。', '$1.2\\times 4=(12\\times 4)\\div 10=48\\div 10=4.8$　　$7.5\\div 3=(75\\div 3)\\div 10=25\\div 10=2.5$'),
        grid: 2,
        items: [fillM(s.f1), fillQ(s.f2), pracM(s.p1), pracM(s.p2), pracQ(s.p3), pracQ(s.p4)],
      };
    } });

  /* ---- ステップ：計算の順序 ---- */
  T({ id: 'fuku_keisan_junjo', unit: U, sub: SUB, level: 1, kind: 'block', name: '計算の順序（×÷が先・かっこが先）', kw: KW + '計算の順序 かっこ 四則 かけ算 わり算 先に計算',
    gen(r) {
      const MD = '×，÷ は，＋，− より先に計算する。', KK = 'かっこの中を先に計算する。';
      const mkJ = (t) => tryUntil(() => {
        const a = r.int(2, 30), b = r.int(2, 9), c = r.int(2, 9), m = r.int(2, 9);
        if (t === 'A') return { t, a, b, c, q: `${a}+${b}\\times ${c}`, v: a + b * c, w: MD, line: `${a}+${b}\\times ${c}=${a}+${b * c}=${a + b * c}`, fill: `${a}+${b}\\times ${c}=${a}+\\ana=\\ana`, ans: [b * c, a + b * c] };
        if (t === 'B') { const a2 = r.int(20, 60); return { t, q: `${a2}-${b}\\times ${c}`, v: a2 - b * c, w: MD, line: `${a2}-${b}\\times ${c}=${a2}-${b * c}=${a2 - b * c}`, fill: `${a2}-${b}\\times ${c}=${a2}-\\ana=\\ana`, ans: [b * c, a2 - b * c] }; }
        if (t === 'C') { const b2 = c * m; return { t, q: `${a + m}-${b2}\\div ${c}`, v: a, w: MD, line: `${a + m}-${b2}\\div ${c}=${a + m}-${m}=${a}`, fill: '', ans: [] }; }
        if (t === 'D') { const d = r.int(2, 30); return { t, q: `${b}\\times ${c}+${d}`, v: b * c + d, w: MD, line: `${b}\\times ${c}+${d}=${b * c}+${d}=${b * c + d}`, fill: '', ans: [] }; }
        if (t === 'E') return { t, q: `(${a}+${b})\\times ${c}`, v: (a + b) * c, w: KK, line: `(${a}+${b})\\times ${c}=${a + b}\\times ${c}=${(a + b) * c}`, fill: `(${a}+${b})\\times ${c}=\\ana\\times ${c}=\\ana`, ans: [a + b, (a + b) * c] };
        if (t === 'F') { const b2 = r.int(2, 15), d = c * m; return { t, q: `(${b2 + d}-${b2})\\div ${c}`, v: m, w: KK, line: `(${b2 + d}-${b2})\\div ${c}=${d}\\div ${c}=${m}`, fill: `(${b2 + d}-${b2})\\div ${c}=\\ana\\div ${c}=\\ana`, ans: [d, m] }; }
        const s = c * m, a2 = r.int(2, s - 2); /* G */
        return { t, same: 2 * a2 === s, q: `(${a2}+${s - a2})\\div ${c}`, v: m, w: KK, line: `(${a2}+${s - a2})\\div ${c}=${s}\\div ${c}=${m}`, fill: '', ans: [] };
      }, (z) => z.v > 1 && z.v <= 100 && !z.same);
      const fill = (z) => ({ q: `$${z.fill}$`, a: seq(...z.ans), e: `【考え方】${z.w}\n$${z.line}$`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: `$${z.q}$`, a: `$${z.v}$`, e: `【考え方】${z.w}\n$${z.line}$`, sp: 11, pts: 2 });
      const s = tryUntil(() => ({ f1: mkJ('B'), f2: mkJ('F'), p1: mkJ('A'), p2: mkJ(r.pick(['C', 'D'])), p3: mkJ('E'), p4: mkJ(r.pick(['F', 'G'])) }),
        (v) => uniq([v.f1, v.f2, v.p1, v.p2, v.p3, v.p4].map((z) => z.q).concat(['20-6\\div 2', '(3+4)\\times 5'])));
      /* 答えは，式を JavaScript で計算した値と照合する */
      [s.f1, s.f2, s.p1, s.p2, s.p3, s.p4].forEach((z) => chkEq(Function('return ' + z.q.replace(/\\times /g, '*').replace(/\\div /g, '/'))(), z.v, 'junjo ' + z.q));
      return {
        instr: head('計算をしましょう。', '＋，− と ×，÷ がまざった式は，×，÷ を先に計算する。かっこのある式は，かっこの中を先に計算する。', '$20-6\\div 2=20-3=17$　　$(3+4)\\times 5=7\\times 5=35$'),
        grid: 2,
        items: [fill(s.f1), fill(s.f2), prac(s.p1), prac(s.p2), prac(s.p3), prac(s.p4)],
      };
    } });

  /* ---- ステップ：□を求める（逆算） ---- */
  T({ id: 'fuku_keisan_gyaku', unit: U, sub: SUB, level: 1, kind: 'block', name: '□を求める計算（逆算）', kw: KW + '逆算 □ 求める 文字 たし算 ひき算 かけ算 わり算',
    gen(r) {
      const mk = (op) => tryUntil(() => {
        if (op === '+') { const x = r.int(6, 40), a = r.int(4, 19); return { op, x, a, b: x + a }; }
        if (op === '-') { const x = r.int(12, 50), a = r.int(3, 19); return { op, x, a, b: x - a }; }
        if (op === '*') { const x = r.int(3, 12), a = r.int(3, 9); return { op, x, a, b: x * a }; }
        const a = r.int(2, 9), b = r.int(3, 9); return { op, x: a * b, a, b };
      }, (z) => z.b > 2);
      const SYM = { '+': '+', '-': '-', '*': '\\times ', '/': '\\div ' };
      const eq = (z) => `${SQ}${SYM[z.op]}${z.a}=${z.b}`;
      const back = (z) => (z.op === '+' ? `${z.b}-${z.a}` : z.op === '-' ? `${z.b}+${z.a}` : z.op === '*' ? `${z.b}\\div ${z.a}` : `${z.b}\\times ${z.a}`);
      const rule = { '+': 'たし算は，ひき算でもどす。', '-': 'ひき算は，たし算でもどす。', '*': 'かけ算は，わり算でもどす。', '/': 'わり算は，かけ算でもどす。' };
      const line = (z) => `$${eq(z)}$ だから，$${SQ}=${back(z)}=${z.x}$`;
      const fill = (z) => { const sy = z.op === '-' ? '+' : '\\times '; return { q: `$${eq(z)}$　　$${SQ}=${z.b}${sy}\\ana=\\ana$`, a: seq(z.a, z.x), e: `【考え方】${rule[z.op]}\n${line(z)}`, sp: 2, pts: 3 }; };
      const prac = (z) => ({ q: `$${eq(z)}$`, a: `$${z.x}$`, e: `【考え方】${rule[z.op]}\n${line(z)}`, sp: 12, pts: 2 });
      const s = tryUntil(() => ({ f1: mk('-'), f2: mk('/'), p1: mk('+'), p2: mk('-'), p3: mk('*'), p4: mk('/') }),
        (v) => uniq([v.f1, v.f2, v.p1, v.p2, v.p3, v.p4].map(eq).concat([`${SQ}+8=15`, `${SQ}\\times 4=28`])));
      [s.f1, s.f2, s.p1, s.p2, s.p3, s.p4].forEach((z) => chkEq(z.op === '+' ? z.x + z.a : z.op === '-' ? z.x - z.a : z.op === '*' ? z.x * z.a : z.x / z.a, z.b, 'gyaku'));
      return {
        instr: head('□にあてはまる数を求めましょう。', '□をふくむ式は，式を逆にたどって求める。たし算はひき算，ひき算はたし算，かけ算はわり算，わり算はかけ算で，もとにもどす。', '$\\square+8=15$ だから，$\\square=15-8=7$　　$\\square\\times 4=28$ だから，$\\square=28\\div 4=7$'),
        grid: 2,
        items: [fill(s.f1), fill(s.f2), prac(s.p1), prac(s.p2), prac(s.p3), prac(s.p4)],
      };
    } });
})();
