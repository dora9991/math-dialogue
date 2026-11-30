/* ================================================================
   方程式（入試レベル）
   すべてオリジナル（入試によく出る「型」を参考にした自作）。
   返り値の spec は検算（test/verify2.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const EXQ = '次の問いに答えなさい。';
/* 帯分数の TeX（正の数）：180/11 → 16\frac{4}{11} */
const exMix = (f) => { f = F(f); if (f.d === 1) return String(f.n); const q = Math.floor(f.n / f.d), r0 = f.n - q * f.d; return (q ? q : '') + '\\frac{' + r0 + '}{' + f.d + '}'; };
/* 係数つきの文字（1 → x，-1 → -x） */
const exCo = (k, v) => (k === 1 ? v : k === -1 ? '-' + v : k + v);
const exDec = (f) => decStr(F(f)) || tx(F(f));

/* ---- 長いすに座る（過不足） ---- */
T({ id: 'hou_ex_bench', unit: 'hou', name: '長いすに座る（過不足）', level: 4, instr: EXQ, grid: 1, sp: 32, pts: 8, kw: '入試 過不足 長いす 文章題 余る 座れない',
  gen(r) {
    const o = tryUntil(() => {
      const a = r.int(3, 5), c = a + r.int(1, 2), x = r.int(8, 22), e = r.int(1, 3), d = r.int(1, c - 1);
      const N0 = c * (x - e - 1) + d;
      return { a, c, x, e, d, N0, b: N0 - a * x };
    }, (v) => v.b >= 2 && v.b <= 30);
    const { a, b, c, d, e, x, N0 } = o;
    return { q: `何人かの生徒が長いすに座ります。1 脚に ${a} 人ずつ座ると，${b} 人が座れませんでした。そこで，1 脚に ${c} 人ずつ座ることにしたところ，最後の長いすには ${d} 人だけが座り，長いすが ${e} 脚余りました。長いすの数と生徒の人数を求めなさい。`,
      a: `長いすの数を $x$ 脚とする。${c} 人ずつ座ったとき，人が座った長いすは $(x-${e})$ 脚で，そのうち満員の長いすは $(x-${e + 1})$ 脚だから，$${a}x+${b}=${c}(x-${e + 1})+${d}$。これを解いて $x=${x}$。生徒は $${a}\\times ${x}+${b}=${N0}$（人）で，この解は問題に合っている。答え 長いす ${x} 脚，生徒 ${N0} 人`, aw: 70,
      spec: { a, b, c, d, e, x, N0 } };
  } });

/* ---- 時計算 ---- */
T({ id: 'hou_ex_clock', unit: 'hou', name: '時計の長針と短針（時計算）', level: 4, instr: EXQ, grid: 1, sp: 34, pts: 8, kw: '入試 時計算 長針 短針 重なる 一直線 反対 直角 分数',
  gen(r) {
    const kind = r.pick(['over', 'over', 'opp', 'right']);
    const a = kind === 'over' ? r.int(1, 10) : kind === 'opp' ? r.pick([1, 2, 3, 4, 7, 8, 9, 10, 11]) : r.int(4, 7);
    const Ds = kind === 'over' ? [0] : kind === 'opp' ? [a < 6 ? 180 : -180] : [-90, 90];
    /* 長針 6x°，短針 (30a + x/2)°。その差が D°（長針が先なら +） → x = 2(30a + D)/11 */
    const sols = Ds.map((D) => ({ D, t: F(2 * (30 * a + D), 11) })).sort((p, q) => p.t.v - q.t.v);
    sols.forEach((z) => { if (!(z.t.v > 0 && z.t.v < 60)) throw new Error('時刻が範囲外'); });
    const eq = (D) => (D === 0 ? `6x=${30 * a}+\\frac{1}{2}x` : D > 0 ? `6x-(${30 * a}+\\frac{1}{2}x)=${D}` : `(${30 * a}+\\frac{1}{2}x)-6x=${-D}`);
    const what = { over: '長針と短針がぴったり重なる', opp: '長針と短針が一直線になる（反対向きになる）', right: '長針と短針のつくる角が $90°$ になる' }[kind];
    return { q: `${a} 時と ${a + 1} 時の間で，時計の${what}時刻を${kind === 'right' ? ' 2 つとも' : ''}求めなさい。（長針は 1 分間に $6°$，短針は 1 分間に $\\frac{1}{2}°$ 進みます。）`,
      a: `${a} 時 $x$ 分とすると，12 の位置から，長針は $6x$ 度，短針は $(${30 * a}+\\frac{1}{2}x)$ 度 回っている。` + sols.map((z) => `$${eq(z.D)}$ より $x=${exMix(z.t)}$`).join('，') + `。${sols.length > 1 ? 'どちらも' : 'この解は'} $0<x<60$ だから，問題に合っている。答え ` + sols.map((z) => `${a} 時 $${exMix(z.t)}$ 分`).join('，'), aw: kind === 'right' ? 80 : 50,
      spec: { kind, a, ts: sols.map((z) => [z.t.n, z.t.d]) } };
  } });

/* ---- 仕事算（水そうに水を入れる） ---- */
const EX_PIPE = (() => {
  const o = { fill: [], drain: [] }, nice = [6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45];
  for (const p of nice) for (const q of nice) for (let s = 1; s < p; s++) {
    if (q !== p) { const T0 = F(p * (q + s), p + q); if (T0.isInt && T0.v > s + 1) o.fill.push([p, q, s, T0.v]); }
    if (q > p) { const T1 = F((p - s) * q, q - p).add(s); if (T1.isInt && T1.v <= 90) o.drain.push([p, q, s, T1.v]); }
  }
  return o;
})();
T({ id: 'hou_ex_pipe', unit: 'hou', name: '水そうに水を入れる（仕事算）', level: 4, instr: EXQ, grid: 1, sp: 32, pts: 8, kw: '入試 仕事算 水そう 給水管 排水管 満水 分数 文章題',
  gen(r) {
    const drain = r.chance(0.4), [p, q, s, T0] = r.pick(drain ? EX_PIPE.drain : EX_PIPE.fill), L = lcm(p, q), c1 = L / p === 1 ? '' : L / p, c2 = L / q === 1 ? '' : L / q;
    if (!drain) return { q: `ある水そうを満水にするのに，A 管だけで水を入れると ${p} 分，B 管だけで水を入れると ${q} 分かかります。空の水そうに，はじめ A 管だけで ${s} 分間水を入れ，そのあと A 管と B 管の両方で水を入れました。水を入れはじめてから満水になるまでに，全部で何分かかりましたか。`,
      a: `水そうの容積を 1 とすると，1 分間に入る水の量は A 管が $\\frac{1}{${p}}$，B 管が $\\frac{1}{${q}}$。全部で $x$ 分かかったとすると，A 管は $x$ 分間，B 管は $(x-${s})$ 分間水を入れたから，$\\frac{x}{${p}}+\\frac{x-${s}}{${q}}=1$。両辺に ${L} をかけて $${c1}x+${c2}(x-${s})=${L}$ より $x=${T0}$。$x>${s}$ だから，この解は問題に合っている。答え ${T0} 分`,
      spec: { drain, p, q, s, T0 } };
    return { q: `給水管 A だけを使うと，空の水そうが ${p} 分で満水になります。また，排水管 C だけを開けると，満水の水そうが ${q} 分で空になります。空の水そうに，はじめ A 管だけで ${s} 分間水を入れ，そのあと A 管で水を入れたまま C 管も開けました。水を入れはじめてから満水になるまでに，全部で何分かかりましたか。`,
      a: `水そうの容積を 1 とすると，1 分間に A 管は $\\frac{1}{${p}}$ 入れ，C 管は $\\frac{1}{${q}}$ 出す。全部で $x$ 分かかったとすると，C 管を開けていたのは $(x-${s})$ 分間だから，$\\frac{x}{${p}}-\\frac{x-${s}}{${q}}=1$。両辺に ${L} をかけて $${c1}x-${c2}(x-${s})=${L}$ より $x=${T0}$。$x>${s}$ だから，この解は問題に合っている。答え ${T0} 分`,
      spec: { drain, p, q, s, T0 } };
  } });

/* ---- 速さ：遅刻と早着 ---- */
const EX_LATE = (() => {
  const o = [], sp = [40, 45, 50, 60, 70, 75, 80, 90, 100, 120];
  for (const a of sp) for (const b of sp) if (a > b) for (let k = 2; k <= 10; k++) for (let m = 2; m <= 10; m++) {
    const D = F((k + m) * a * b, a - b); if (!D.isInt || D.v > 3000 || D.v < 600) continue;
    const ta = D.v / a, tb = D.v / b; if (!Number.isInteger(ta) || !Number.isInteger(tb)) continue;
    const T0 = ta + k, v = D.v / T0; if (!Number.isInteger(v)) continue;
    o.push([a, b, k, m, D.v, T0, v]);
  }
  return o;
})();
T({ id: 'hou_ex_late', kind: 'block', unit: 'hou', name: '速さ（遅刻と早着）', level: 4, kw: '入試 速さ 道のり 遅刻 始業 分速 文章題',
  gen(r) {
    const [a, b, k, m, D, T0, v] = r.pick(EX_LATE), L = lcm(a, b);
    return {
      instr: `A さんは，毎朝，家から学校まで歩いて行きます。分速 ${a} m で歩くと始業時刻の ${k} 分前に着き，分速 ${b} m で歩くと始業時刻に ${m} 分遅れます。次の問いに答えなさい。`,
      items: [
        { q: '家から学校までの道のりは何 m ですか。', a: `道のりを $x$ m とする。かかる時間の差が $${k}+${m}=${k + m}$（分）だから，$\\frac{x}{${b}}-\\frac{x}{${a}}=${k + m}$。両辺に ${L} をかけて $${L / b === 1 ? '' : L / b}x-${L / a === 1 ? '' : L / a}x=${(k + m) * L}$ より $x=${D}$。この解は問題に合っている。答え ${D} m`, sp: 22, pts: 6 },
        { q: 'A さんが家を出たのは，始業時刻の何分前ですか。', a: `分速 ${a} m で $${D}\\div ${a}=${D / a}$（分）かかり，始業の ${k} 分前に着くから，$${D / a}+${k}=${T0}$（分前）`, sp: 12, pts: 4 },
        { q: '始業時刻ちょうどに学校に着くには，分速何 m で歩けばよいですか。', a: `$${D}\\div ${T0}=${v}$ より，分速 ${v} m`, sp: 10, pts: 4 },
      ], spec: { a, b, k, m, D, T0, v },
    };
  } });

/* ---- 列車のすれちがい・追いこし ---- */
const EX_TRAIN2 = (() => {
  const o = [];
  for (let La = 100; La <= 300; La += 20) for (let Lb = 100; Lb <= 300; Lb += 20) for (const va of [20, 24, 25, 30]) for (const vb of [10, 12, 14, 15, 16, 18, 20]) {
    if (vb >= va) continue; const S = La + Lb;
    if (S % (va + vb) || S % (va - vb)) continue; const t2 = S / (va - vb); if (t2 > 90) continue;
    o.push([La, Lb, va, vb, S / (va + vb), t2]);
  }
  return o;
})();
T({ id: 'hou_ex_trains', kind: 'block', unit: 'hou', name: '列車のすれちがい・追いこし', level: 4, kw: '入試 速さ 列車 すれちがい 追いこし 通過 長さ 秒速 文章題',
  gen(r) {
    const [La, Lb, va, vb, t1, t2] = r.pick(EX_TRAIN2), S = La + Lb;
    return {
      instr: `長さ ${La} m で秒速 ${va} m の列車 A と，長さ ${Lb} m の列車 B が，平行な線路を一定の速さで走っています。次の問いに答えなさい。`,
      items: [
        { q: `A と B が反対方向から来て，出会ってから完全にはなれるまでに ${t1} 秒かかりました。B の秒速は何 m ですか。`, a: `B の秒速を $x$ m とする。2 つの列車は 1 秒間に $(${va}+x)$ m ずつ近づき，出会ってから完全にはなれるまでに，2 つの列車の長さの和 $${La}+${Lb}=${S}$（m）だけ進むから，$(${va}+x)\\times ${t1}=${S}$ より $x=${vb}$。この解は問題に合っている。答え 秒速 ${vb} m`, sp: 22, pts: 6 },
        { q: 'A と B が同じ向きに走っているとき，A が B に後ろから追いついてから，完全に追いこすまでに何秒かかりますか。', a: `A は B に 1 秒間に $${va}-${vb}=${va - vb}$（m）ずつ近づき，長さの和 ${S} m だけ多く進めば追いこすから，$${S}\\div ${va - vb}=${t2}$（秒）`, sp: 14, pts: 5 },
      ], spec: { La, Lb, va, vb, t1, t2 },
    };
  } });

/* ---- 食塩水のやりとり ---- */
const EX_SALT2 = (() => {
  const o = [];
  for (const a of [8, 10, 12, 15, 20]) for (const b of [2, 3, 4, 5, 6]) for (const p of [200, 300, 400, 500]) for (const q of [100, 150, 200, 300]) for (let x = 20; x < p; x += 10) {
    const c = F(q * b + x * a, q + x); if (!c.isInt || c.v <= b || c.v >= a) continue;
    const fin = F((p - x) * a + x * c.v, p), ds = decStr(fin); if (!ds || ds.length > 4) continue;
    o.push([a, b, p, q, x, c.v]);
  }
  return o;
})();
T({ id: 'hou_ex_salt_swap', kind: 'block', unit: 'hou', name: '食塩水のやりとり', level: 4, kw: '入試 食塩水 濃度 移す もどす 混ぜる 割合 文章題',
  gen(r) {
    const [a, b, p, q, x, c] = r.pick(EX_SALT2), fin = F((p - x) * a + x * c, p), sA = F((p - x) * a, 100), sB = F(x * c, 100);
    return {
      instr: `容器 A には ${a}${PCT}の食塩水が ${p} g，容器 B には ${b}${PCT}の食塩水が ${q} g 入っています。A から何 g かの食塩水を取り出して B に入れ，よくかき混ぜたところ，B の食塩水の濃度は ${c}${PCT}になりました。次の問いに答えなさい。`,
      items: [
        { q: 'A から取り出した食塩水は何 g ですか。', a: `取り出した食塩水を $x$ g とする。B にふくまれる食塩の量に着目して，$${q}\\times \\frac{${b}}{100}+x\\times \\frac{${a}}{100}=(${q}+x)\\times \\frac{${c}}{100}$。両辺に 100 をかけて $${q * b}+${a}x=${c}(${q}+x)$ より $x=${x}$。$0<x<${p}$ だから，この解は問題に合っている。答え ${x} g`, sp: 22, pts: 6 },
        { q: 'つづけて，B から，はじめに A から取り出したのと同じ重さの食塩水を取り出して A にもどし，よくかき混ぜました。A の食塩水の濃度は何％になりましたか。', a: `A に残っていた食塩は $${p - x}\\times \\frac{${a}}{100}=${exDec(sA)}$（g），もどした食塩水の食塩は $${x}\\times \\frac{${c}}{100}=${exDec(sB)}$（g）。A の食塩水は ${p} g にもどったから，$(${exDec(sA)}+${exDec(sB)})\\div ${p}\\times 100=${exDec(fin)}$（％）`, sp: 20, pts: 6 },
      ], spec: { a, b, p, q, x, c },
    };
  } });

/* ---- 昨年と今年の人数（割合） ---- */
T({ id: 'hou_ex_students', kind: 'block', unit: 'hou', name: '昨年と今年の生徒数（割合の増減）', level: 4, kw: '入試 割合 増える 減る パーセント 生徒数 男子 女子 文章題',
  gen(r) {
    const o = tryUntil(() => {
      const N0 = r.int(30, 80) * 10, p = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]), q = r.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]), cs = [];
      for (let x = Math.ceil(N0 * 0.3); x <= Math.floor(N0 * 0.7); x++) {
        if ((x * p) % 100 || ((N0 - x) * q) % 100) continue;
        const d = (x * p - (N0 - x) * q) / 100; if (d !== 0 && Math.abs(d) <= 40) cs.push([x, d]);
      }
      if (!cs.length) return null;
      const [x, d] = r.pick(cs); return { N0, p, q, x, d };
    }, (v) => v !== null, 3000);
    const { N0, p, q, x, d } = o, boys = (x * (100 + p)) / 100, girls = ((N0 - x) * (100 - q)) / 100;
    return {
      instr: `ある中学校の昨年の生徒数は ${N0} 人でした。今年は，昨年とくらべて男子が ${p}${PCT}増え，女子が ${q}${PCT}減ったので，全体では ${Math.abs(d)} 人${d > 0 ? '増えました' : '減りました'}。次の問いに答えなさい。`,
      items: [
        { q: '昨年の男子の人数を $x$ 人として，方程式をつくりなさい。', a: `$\\frac{${p}}{100}x-\\frac{${q}}{100}(${N0}-x)=${d}$（増えた男子の人数 − 減った女子の人数 ＝ 全体の増減）`, sp: 14, pts: 4 },
        { q: '今年の男子と女子の人数を，それぞれ求めなさい。', a: `昨年の男子の人数を $x$ 人として方程式をつくると，$\\frac{${p}}{100}x-\\frac{${q}}{100}(${N0}-x)=${d}$。両辺に 100 をかけて $${p}x-${q}(${N0}-x)=${100 * d}$ より $x=${x}$。昨年の男子は ${x} 人，女子は ${N0 - x} 人で，この解は問題に合っている。今年の男子は $${x}\\times \\frac{${100 + p}}{100}=${boys}$（人），女子は $${N0 - x}\\times \\frac{${100 - q}}{100}=${girls}$（人）。答え 男子 ${boys} 人，女子 ${girls} 人`, sp: 22, pts: 6, aw: 70 },
      ], spec: { N0, p, q, x, d, boys, girls },
    };
  } });

/* ---- 解の条件（2 つの方程式） ---- */
T({ id: 'hou_ex_param', unit: 'hou', name: '2 つの方程式と文字の値（解の条件）', level: 4, instr: EXQ, grid: 1, sp: 28, pts: 7, kw: '入試 解 代入 文字の値 2つの方程式 条件',
  gen(r) {
    const o = tryUntil(() => {
      const p = r.nz(-6, 6), rr = r.nz(-6, 6); if (p === rr) return null;
      const x1 = r.nz(-6, 6), q = r.int(-9, 9), s = (p - rr) * x1 + q;
      const k = r.pick([-3, -2, -1, 1, 2, 3]), x2 = x1 + k; if (x2 === -1 || x2 === 0) return null;
      const u = r.nz(-5, 5), t = r.nz(-9, 9), aa = F(u * x2 - t, x2 + 1);
      if (!aa.isInt || aa.v === 0 || aa.v === u || Math.abs(aa.v) > 15 || Math.abs(s) > 40) return null;
      return { p, rr, q, s, x1, k, x2, u, t, a: aa.v };
    }, (v) => v !== null, 8000);
    const { p, rr, q, s, x1, k, x2, u, t, a } = o, eq1 = `${lin(p, q)}=${lin(rr, s)}`, tS = t > 0 ? '+' + t : String(t), eq2 = `ax${tS}=${polyTx([[u, 'x']])}-a`;
    return { q: `$x$ についての方程式 $${eq2}$ の解は，方程式 $${eq1}$ の解より ${Math.abs(k)} ${k > 0 ? '大きい' : '小さい'}です。このとき，$a$ の値を求めなさい。`,
      a: `$${eq1}$ を解くと $x=${x1}$。よって，$${eq2}$ の解は $x=${x2}$ だから，これを代入して $${exCo(x2, 'a')}${tS}=${u * x2}-a$。これを解いて $a=${a}$`,
      spec: { p, rr, q, s, u, t, k, a } };
  } });

/* ---- 3 けたの自然数 ---- */
T({ id: 'hou_ex_digits3', unit: 'hou', name: '3 けたの自然数（位の数の入れかえ）', level: 4, instr: EXQ, grid: 1, sp: 30, pts: 7, kw: '入試 3けた 自然数 百の位 一の位 入れかえる 文字式 整数',
  gen(r) {
    const o = tryUntil(() => ({ h: r.int(1, 4), al: r.int(1, 3), be: r.int(2, 4) }), (v) => v.h + v.al <= 9 && v.be * v.h <= 9);
    const { h, al, be } = o, D = 99 * (be - 1) * h, n0 = 100 * h + 10 * (h + al) + be * h;
    return { q: `3 けたの自然数があります。十の位の数は百の位の数より ${al} 大きく，一の位の数は百の位の数の ${be} 倍です。また，百の位の数と一の位の数を入れかえてできる数は，もとの数より ${D} 大きくなります。もとの自然数を求めなさい。`,
      a: `百の位の数を $x$ とすると，十の位は $x+${al}$，一の位は $${be}x$。もとの数は $100x+10(x+${al})+${be}x=${110 + be}x+${10 * al}$，入れかえた数は $${100 * be}x+10(x+${al})+x=${100 * be + 11}x+${10 * al}$。$(${100 * be + 11}x+${10 * al})-(${110 + be}x+${10 * al})=${D}$ より $${99 * (be - 1)}x=${D}$，$x=${h}$。十の位は ${h + al}，一の位は ${be * h} で，どれも 0 から 9 までの整数だから，この解は問題に合っている。答え ${n0}`,
      spec: { h, al, be, D, n0 } };
  } });

/* ---- 流水算 ---- */
const EX_RIVER = (() => {
  const o = [];
  for (let w = 1; w <= 4; w++) for (let t1 = 2; t1 <= 8; t1++) for (let t2 = 1; t2 < t1; t2++) {
    const x = F(w * (t1 + t2), t1 - t2); if (!x.isInt || x.v <= w + 1 || x.v > 30) continue;
    const D = (x.v + w) * t2; if (D > 120) continue; o.push([w, t1, t2, x.v, D]);
  }
  return o;
})();
T({ id: 'hou_ex_river', kind: 'block', unit: 'hou', name: '川を上り下りする船（流水算）', level: 4, kw: '入試 速さ 流水算 上り 下り 静水 川の流れ 文章題',
  gen(r) {
    const [w, t1, t2, x, D] = r.pick(EX_RIVER), tf = F(D, w);
    return {
      instr: `川の上流にある A 地点と，下流にある B 地点の間を，船で往復しました。川の流れの速さは時速 ${w} km で，A から B へ下るのに ${t2} 時間，B から A へ上るのに ${t1} 時間かかりました。船の静水での速さは一定とします。次の問いに答えなさい。`,
      items: [
        { q: '船の静水での速さは時速何 km ですか。', a: `静水での速さを時速 $x$ km とすると，下りの速さは時速 $(x+${w})$ km，上りの速さは時速 $(x-${w})$ km。道のりは同じだから $(x+${w})\\times ${t2}=(x-${w})\\times ${t1}$ より $x=${x}$。$x>${w}$ だから，この解は問題に合っている。答え 時速 ${x} km`, sp: 20, pts: 6 },
        { q: 'A 地点と B 地点の間の道のりは何 km ですか。', a: `$(${x}+${w})\\times ${t2}=${D}$（km）`, sp: 10, pts: 4 },
        { q: 'エンジンを止めて，川の流れだけで A 地点から B 地点まで下ると，何時間かかりますか。', a: `$${D}\\div ${w}=${tx(tf)}$（時間）`, sp: 10, pts: 4 },
      ], spec: { w, t1, t2, x, D },
    };
  } });

/* ---- 平均点 ---- */
T({ id: 'hou_ex_avg', kind: 'block', unit: 'hou', name: '男子と女子の平均点', level: 4, kw: '入試 平均点 男子 女子 クラス 合計 文章題',
  gen(r) {
    const o = tryUntil(() => ({ m: r.int(12, 22), f: r.int(12, 22), d: r.int(2, 12), c: r.int(55, 80) }), (v) => (v.m * v.d) % (v.m + v.f) === 0);
    const { m, f, d, c } = o, x = c - (m * d) / (m + f);
    return {
      instr: `男子 ${m} 人，女子 ${f} 人のクラスで数学のテストをしました。男子の平均点は女子の平均点より ${d} 点高く，クラス全体の平均点は ${c} 点でした。次の問いに答えなさい。`,
      items: [
        { q: '女子の平均点を $x$ 点として，方程式をつくりなさい。', a: `$${m}(x+${d})+${f}x=${m + f}\\times ${c}$（男子の合計点 ＋ 女子の合計点 ＝ クラスの合計点）`, sp: 12, pts: 4 },
        { q: '女子の平均点と男子の平均点を，それぞれ求めなさい。', a: `女子の平均点を $x$ 点として方程式をつくると，$${m}(x+${d})+${f}x=${m + f}\\times ${c}$。整理して $${m + f}x+${m * d}=${(m + f) * c}$，$x=${x}$。男子の平均点は $${x}+${d}=${x + d}$（点）で，この解は問題に合っている。答え 女子 ${x} 点，男子 ${x + d} 点`, sp: 18, pts: 6, aw: 70 },
      ], spec: { m, f, d, c, x },
    };
  } });

/* ---- 個数を逆にして買った ---- */
T({ id: 'hou_ex_swap', kind: 'block', unit: 'hou', name: '個数を逆にして買った代金', level: 4, kw: '入試 代金 個数 逆 予定 文章題',
  gen(r) {
    const o = tryUntil(() => { const a = r.pick([80, 100, 120, 150, 160, 180, 200]), b = r.pick([30, 40, 50, 60, 70]), n = r.int(10, 24), x = r.int(2, Math.floor((n - 1) / 2)); return { a, b, n, x, d: (a - b) * (n - 2 * x) }; }, (v) => v.a > v.b && v.d > 0);
    const { a, b, n, x, d } = o, plan = a * x + b * (n - x);
    return {
      instr: `1 個 ${a} 円のりんごと 1 個 ${b} 円のみかんを，合わせて ${n} 個買う予定でした。ところが，りんごとみかんの個数を逆にして買ってしまったため，代金は予定より ${d} 円高くなりました。次の問いに答えなさい。`,
      items: [
        { q: 'はじめに買う予定だったりんごの個数を求めなさい。', a: `予定のりんごを $x$ 個とすると，予定の代金は $${a}x+${b}(${n}-x)$ 円，実際の代金は $${a}(${n}-x)+${b}x$ 円。$${a}(${n}-x)+${b}x-\\{${a}x+${b}(${n}-x)\\}=${d}$ より $x=${x}$。みかんは ${n - x} 個となり，この解は問題に合っている。答え ${x} 個`, sp: 24, pts: 6 },
        { q: 'はじめに予定していた代金は何円ですか。', a: `$${a}\\times ${x}+${b}\\times ${n - x}=${plan}$（円）`, sp: 10, pts: 4 },
      ], spec: { a, b, n, x, d, plan },
    };
  } });

