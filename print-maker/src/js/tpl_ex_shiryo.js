/* ================================================================
   資料の活用（入試レベル）：相対度数での比較・累積相対度数・未知数をふくむデータ・
   階級のとり方と最頻値・読めない度数・正誤の判断・相対度数と確率
   すべてオリジナル。返り値の spec は検算（test/verify3.mjs）用で，画面には出ない。
   ================================================================ */
'use strict';
const exRelS = (a, b) => decStr(F(a, b)) || tx(F(a, b));
const exCls = (cx, k) => `${cx.start + k * cx.w} 以上 ${cx.start + (k + 1) * cx.w} 未満`;
/* 単位つきの階級（70 点以上 80 点未満／10 m 以上 15 m 未満） */
const exU = (v, cx) => `${v} ${cx.unit}` + (/^[A-Za-z]/.test(cx.unit) ? ' ' : '');
const exClsU = (cx, k) => `${exU(cx.start + k * cx.w, cx)}以上 ${exU(cx.start + (k + 1) * cx.w, cx)}未満`;
const exMidV = (cx, k) => cx.start + k * cx.w + cx.w / 2;
const exSum = (a) => a.reduce((s, v) => s + v, 0);
const exMedPos = (N) => (N % 2 ? `${(N + 1) / 2} 番目` : `${N / 2} 番目と ${N / 2 + 1} 番目`);
/* 解説用：累積度数と，ある順位が入る階級の説明文 */
const exCumL = (f) => f.map((v, i) => exSum(f.slice(0, i + 1)));
const exInCls = (cx, f, k, posTxt) => { const c = exCumL(f); return `度数を小さい階級から順にたすと ${c.slice(0, k + 1).join('，')} 人。${k > 0 ? `${c[k - 1]} 人目までは前の階級で，${c[k]} 人目までがこの階級だから，` : `${c[k]} 人目までがこの階級だから，`}${posTxt}は ${exClsU(cx, k)}の階級に入る。`; };

/* ---- 人数のちがう 2 つの組を相対度数でくらべる ---- */
T({ id: 'shiryo_ex_two_class', kind: 'block', unit: 'shiryo', name: '人数のちがう 2 つの組を相対度数でくらべる', level: 4, kw: '入試 度数分布表 相対度数 比較 中央値 階級 最頻値 2つの集団 割合',
  gen(r) {
    const cx = r.pick(CTX), nc = r.pick([5, 6]);
    const o = tryUntil(() => {
      const N1 = r.pick([20, 25, 40]), N2 = r.pick([20, 25, 40, 50].filter((v) => v !== N1)), f1 = makeFreq(r, N1, nc), f2 = makeFreq(r, N2, nc), k = r.int(2, nc - 2);
      return { N1, N2, f1, f2, k, c1: exSum(f1.slice(k)), c2: exSum(f2.slice(k)) };
    }, (z) => medClass(z.f1, z.N1) >= 0 && z.c1 !== z.c2 && (z.c1 - z.c2) * (z.c1 * z.N2 - z.c2 * z.N1) < 0, 4000);
    const { N1, N2, f1, f2, k, c1, c2 } = o, thr = cx.start + k * cx.w, mc = medClass(f1, N1), m2 = f2.indexOf(Math.max(...f2));
    const win = c1 * N2 > c2 * N1 ? '1組' : '2組', more = c1 > c2 ? '1組' : '2組';
    const rows = [[`階級（${cx.unit}）`, '1組（人）', '2組（人）']].concat(f1.map((v, i) => [exCls(cx, i), String(v), String(f2[i])]), [['合計', String(N1), String(N2)]]);
    return {
      instr: `右の表は，ある中学校の 1組と 2組の${cx.name}を，度数分布表に整理したものです。次の問いに答えなさい。`,
      fig: { t: 'table', p: { rows } },
      items: [
        { q: '1組の中央値がふくまれる階級を答えなさい。', a: `${exClsU(cx, mc)}`,
          e: `【考え方】中央値は，記録を小さい順に並べたときの真ん中の値。度数を小さい階級からたして，その順位がどの階級に入るかを調べる。\n1組は ${N1} 人だから，中央値は小さい方から ${exMedPos(N1)}の記録。\n${exInCls(cx, f1, mc, exMedPos(N1))}`, sp: 14, pts: 5 },
        { q: `${cx.name}が ${exU(thr, cx)}以上の生徒の割合が大きいのは，どちらの組ですか。相対度数を使って答えなさい。`, a: `${win}`,
          e: `【考え方】2 つの組の人数がちがうので，人数ではなく相対度数（度数÷度数の合計）でくらべる。\n${exU(thr, cx)}以上の人数は 1組 $${f1.slice(k).join('+')}=${c1}$（人），2組 $${f2.slice(k).join('+')}=${c2}$（人）。\n1組の相対度数 $${c1}\\div ${N1}=${exRelS(c1, N1)}$，2組の相対度数 $${c2}\\div ${N2}=${exRelS(c2, N2)}$\n$${exRelS(c1, N1)}${c1 * N2 > c2 * N1 ? '>' : '<'}${exRelS(c2, N2)}$ だから，割合が大きいのは ${win}。\n【注意】人数（${more}の方が多い）だけでくらべない。` , sp: 20, pts: 6 },
        { q: '2組の最頻値を求めなさい。', a: `${exMidV(cx, m2)} ${cx.unit}`,
          e: `【考え方】度数分布表の最頻値は，度数がもっとも多い階級の階級値。\n2組で度数がもっとも多いのは ${exClsU(cx, m2)}の階級（${f2[m2]} 人）。\n階級値は $(${cx.start + m2 * cx.w}+${cx.start + (m2 + 1) * cx.w})\\div 2=${exMidV(cx, m2)}$（${cx.unit}）`, sp: 10, pts: 4 },
      ], spec: { N1, N2, f1, f2, k },
    };
  } });

/* ---- 累積度数・累積相対度数 ---- */
T({ id: 'shiryo_ex_cumrel', kind: 'block', unit: 'shiryo', name: '累積度数・累積相対度数の表を読む', level: 4, kw: '入試 累積度数 累積相対度数 相対度数 度数分布表 割合 何番目 階級',
  gen(r) {
    const cx = r.pick(CTX), nc = r.pick([5, 6]), N = r.pick([20, 25, 40, 50]), f = makeFreq(r, N, nc), cum = [];
    f.forEach((v, i) => cum.push((i ? cum[i - 1] : 0) + v));
    const [i1, i3] = r.sample([...Array(nc).keys()].slice(1, nc - 1), 2), j = r.int(1, nc - 2), m = r.int(Math.ceil(N * 0.2), Math.floor(N * 0.6));
    const pos = N - m + 1, mcl = cum.findIndex((c) => c >= pos);
    const rows = [[`階級（${cx.unit}）`, '度数（人）', '相対度数', '累積度数（人）', '累積相対度数']];
    f.forEach((v, i) => rows.push([exCls(cx, i), i === i1 ? 'ア' : String(v), i === i1 ? 'イ' : exRelS(v, N), String(cum[i]), i === i3 ? 'ウ' : exRelS(cum[i], N)]));
    rows.push(['合計', String(N), '1', '', '']);
    const X = cx.start + (j + 1) * cx.w;
    return {
      instr: `右の表は，ある中学校の 1 年生 ${N} 人の${cx.name}を整理したものです。次の問いに答えなさい。`,
      fig: { t: 'table', p: { rows } },
      items: [
        { q: 'ア〜ウにあてはまる数を求めなさい。', a: `ア ${f[i1]}，イ ${exRelS(f[i1], N)}，ウ ${exRelS(cum[i3], N)}`,
          e: `【考え方】累積度数は上の階級からの度数の和，相対度数は（度数）÷（度数の合計），累積相対度数は（累積度数）÷（度数の合計）。\nア：その階級の度数は，累積度数の差で $${cum[i1]}-${cum[i1 - 1]}=${f[i1]}$（人）\nイ：$${f[i1]}\\div ${N}=${exRelS(f[i1], N)}$\nウ：$${cum[i3]}\\div ${N}=${exRelS(cum[i3], N)}$`, sp: 16, pts: 6 },
        { q: `${cx.name}が ${exU(X, cx)}未満の生徒は，全体の何％ですか。`, a: `${decStr(F(cum[j] * 100, N))}％`,
          e: `【考え方】ある階級までの累積相対度数は，その階級の上の端の値未満の人の割合を表す。\n${exU(X, cx)}未満は，${exClsU(cx, j)}の階級までだから，累積度数は ${cum[j]} 人。\n$${cum[j]}\\div ${N}=${exRelS(cum[j], N)}$ で，$${exRelS(cum[j], N)}\\times 100=${decStr(F(cum[j] * 100, N))}$（％）`, sp: 10, pts: 4 },
        { q: `${cx.name}を大きい方から順に並べたとき，大きい方から数えて ${m} 番目の生徒は，どの階級に入っていますか。`, a: `${exClsU(cx, mcl)}`,
          e: `【考え方】大きい方から数えた順位を，小さい方から数えた順位になおし，累積度数でどの階級に入るかを調べる。\n大きい方から ${m} 番目は，小さい方から $${N}-${m}+1=${pos}$（番目）。\n累積度数は ${cum.join('，')} 人で，累積度数がはじめて ${pos} 以上になるのは ${exClsU(cx, mcl)}の階級。`, sp: 14, pts: 5 },
      ], spec: { N, f, i1, i3, j, m },
    };
  } });

/* ---- 未知数をふくむデータと代表値 ---- */
T({ id: 'shiryo_ex_unknown', kind: 'block', unit: 'shiryo', name: '未知数をふくむデータと中央値・平均値', level: 4, kw: '入試 中央値 平均値 範囲 未知数 データ 小さい順 代表値 変わらない',
  gen(r) {
    const cx = r.pick([['ゲームの得点', '点'], ['1 週間の家庭学習の時間', '時間'], ['1 か月に読んだ本の冊数', '冊']]);
    const o = tryUntil(() => {
      const xs = []; for (let i = 0; i < 9; i++) xs.push(r.int(1, 30)); xs.sort((a, b) => a - b);
      const k = r.pick([4, 5]), lo = xs[k - 1], hi = xs[k], a1 = r.int(lo, hi), a2 = r.int(lo, hi);
      return { xs, k, lo, hi, a1, a2 };
    }, (z) => z.hi - z.lo >= 3 && z.a1 !== z.a2 && new Set(z.xs).size >= 8 && (exSum(z.xs) + z.a2) % 5 === 0);
    const { xs, k, a1, a2 } = o, full = (a) => xs.slice(0, k).concat([a], xs.slice(k)), other = xs[4];
    const med1 = F(a1 + other, 2), M = F(exSum(xs) + a2, 10);
    const show = full('a').join(',\\ ');
    return {
      instr: `次のデータは，ある班の 10 人の${/^[0-9]/.test(cx[0]) ? ' ' : ''}${cx[0]}を，少ない順に並べたものです。$a$ は整数です。\n$${show}$\n次の問いに答えなさい。`,
      items: [
        { q: `中央値が $${decStr(med1)}$ ${cx[1]}のとき，$a$ の値を求めなさい。`, a: `$a=${a1}$`,
          e: `【考え方】10 人（偶数）の中央値は，5 番目と 6 番目の平均。\n${k === 4 ? `5 番目が $a$，6 番目が ${other}` : `5 番目が ${other}，6 番目が $a$`} だから，$\\frac{a+${other}}{2}=${decStr(med1)}$\n両辺に 2 をかけて $a+${other}=${a1 + other}$\nよって $a=${a1}$`, sp: 14, pts: 5 },
        { q: `平均値が $${decStr(M)}$ ${cx[1]}のとき，$a$ の値を求めなさい。`, a: `$a=${a2}$`,
          e: `【考え方】（平均値）×（人数）＝（合計）を使う。\n10 人の合計は $${decStr(M)}\\times 10=${M.mul(10).v}$\n$a$ 以外の 9 人の合計は ${exSum(xs)} だから，$a=${M.mul(10).v}-${exSum(xs)}=${a2}$`, sp: 14, pts: 5 },
        { q: '$a$ の値がいくつであっても変わらないものを，次のア〜ウからすべて選びなさい。\nア　平均値　　イ　中央値　　ウ　範囲', a: 'ウ',
          e: `【考え方】$a$ が変わると，合計や真ん中の順位の値がどうなるかを考える。\n$a$ は最小値 ${xs[0]} と最大値 ${xs[8]} の間の値だから，範囲 $${xs[8]}-${xs[0]}=${xs[8] - xs[0]}$ は変わらない（ウ）。\n平均値は合計が変わるので変わり，中央値も $a$ が真ん中の 5 番目か 6 番目なので変わる。`, sp: 14, pts: 5 },
      ], spec: { xs, k, a1, a2 },
    };
  } });

/* ---- 1 人加わったときの平均値と中央値 ---- */
T({ id: 'shiryo_ex_join', kind: 'block', unit: 'shiryo', name: '1 人加わったときの平均値・中央値の変化', level: 4, kw: '入試 平均値 中央値 1人加わる 変化 合計 代表値 データ',
  gen(r) {
    const cx = r.pick([['1 か月に読んだ本の冊数', '冊'], ['1 週間の運動時間', '時間'], ['漢字テストの得点', '点']]);
    const o = tryUntil(() => { const xs = []; for (let i = 0; i < 9; i++) xs.push(r.int(1, 15)); const d = r.pick([F(1, 2), F(1)]); const m0 = exSum(xs) / 9; return { xs, d, m0, v: m0 + d.mul(10).v }; },
      (z) => Number.isInteger(z.m0) && z.v <= 25 && new Set(z.xs).size >= 6);
    const { xs, d, m0, v } = o, s = xs.slice().sort((a, b) => a - b), s2 = s.concat([v]).sort((a, b) => a - b), med2 = F(s2[4] + s2[5], 2);
    return {
      instr: `次のデータは，ある班の 9 人の${/^[0-9]/.test(cx[0]) ? ' ' : ''}${cx[0]}です。\n$${xs.join(',\\ ')}$\n次の問いに答えなさい。`,
      items: [
        { q: '9 人の中央値を求めなさい。', a: `${s[4]} ${cx[1]}`,
          e: `【考え方】中央値は，小さい順に並べたときの真ん中の値。9 人（奇数）だから 5 番目の値。\n小さい順に並べると $${s.join(',\\ ')}$\n5 番目は ${s[4]} ${cx[1]}`, sp: 12, pts: 4 },
        { q: `この班に 1 人加わって 10 人になったところ，平均値がちょうど ${decStr(d)} ${cx[1]}上がりました。加わった人の記録を求めなさい。`, a: `${v} ${cx[1]}`,
          e: `【考え方】（平均値）×（人数）＝（合計）で，合計の差から加わった人の記録を求める。\n9 人の合計は $${exSum(xs)}$ で，平均値は $${exSum(xs)}\\div 9=${m0}$\n10 人の平均値は $${m0}+${decStr(d)}=${decStr(d.add(m0))}$ だから，合計は $${decStr(d.add(m0))}\\times 10=${d.add(m0).mul(10).v}$\n加わった人の記録は $${d.add(m0).mul(10).v}-${exSum(xs)}=${v}$（${cx[1]}）`, sp: 18, pts: 6 },
        { q: '1 人加わったあとの，10 人の中央値を求めなさい。', a: `${decStr(med2)} ${cx[1]}`,
          e: `【考え方】10 人（偶数）の中央値は，5 番目と 6 番目の平均。加わった人の記録 ${v} ${cx[1]}をふくめて並べる。\n小さい順に並べると $${s2.join(',\\ ')}$\n5 番目は ${s2[4]}，6 番目は ${s2[5]} だから $(${s2[4]}+${s2[5]})\\div 2=${decStr(med2)}$（${cx[1]}）`, sp: 12, pts: 5 },
      ], spec: { xs, d: [d.n, d.d] },
    };
  } });

/* ---- 階級の幅を変えると最頻値が変わる ---- */
T({ id: 'shiryo_ex_bins', kind: 'block', unit: 'shiryo', name: '階級の幅を変えたときの最頻値', level: 4, kw: '入試 最頻値 階級の幅 度数分布表 中央値 データ 階級値 とり方',
  gen(r) {
    const o = tryUntil(() => {
      const xs = []; for (let i = 0; i < 20; i++) xs.push(r.int(0, 39));
      const b5 = Array(8).fill(0), b10 = Array(4).fill(0); xs.forEach((v) => { b5[Math.floor(v / 5)]++; b10[Math.floor(v / 10)]++; });
      const m5 = Math.max(...b5), m10 = Math.max(...b10), i5 = b5.indexOf(m5), i10 = b10.indexOf(m10);
      return { xs, b5, b10, i5, i10, ok: b5.filter((v) => v === m5).length === 1 && b10.filter((v) => v === m10).length === 1 && Math.floor(i5 / 2) !== i10 };
    }, (z) => z.ok, 20000);
    const { xs, b5, b10, i5, i10 } = o, s = xs.slice().sort((a, b) => a - b), med = F(s[9] + s[10], 2);
    const rows = []; for (let i = 0; i < 4; i++) rows.push(xs.slice(i * 5, i * 5 + 5).map(String));
    return {
      instr: '右の表は，ある学級の 20 人の通学時間（分）を調べたものです。次の問いに答えなさい。',
      fig: { t: 'table', p: { rows, head: false, fcol: false } },
      items: [
        { q: '0 分以上 5 分未満，5 分以上 10 分未満，…のように，階級の幅を 5 分とした度数分布表をつくるとき，最頻値を求めなさい。', a: `${i5 * 5 + 2.5} 分`,
          e: `【考え方】データを階級に分けて度数を数え，度数がもっとも多い階級の階級値を答える。\n幅 5 分の階級で数えると，度数は 0 分以上から順に ${b5.join('，')}（人）。\nもっとも多いのは ${i5 * 5} 分以上 ${i5 * 5 + 5} 分未満の階級（${b5[i5]} 人）。\n階級値は $(${i5 * 5}+${i5 * 5 + 5})\\div 2=${i5 * 5 + 2.5}$（分）`, sp: 14, pts: 5 },
        { q: '0 分以上 10 分未満，10 分以上 20 分未満，…のように，階級の幅を 10 分としたときの最頻値を求めなさい。', a: `${i10 * 10 + 5} 分`,
          e: `【考え方】階級の幅を変えて，もう一度度数を数える。\n幅 10 分の階級で数えると，度数は 0 分以上から順に ${b10.join('，')}（人）。\nもっとも多いのは ${i10 * 10} 分以上 ${i10 * 10 + 10} 分未満の階級（${b10[i10]} 人）。\n階級値は $(${i10 * 10}+${i10 * 10 + 10})\\div 2=${i10 * 10 + 5}$（分）\n階級の幅のとり方で，最頻値は変わることがある。`, sp: 14, pts: 5 },
        { q: '20 人の通学時間の中央値を求めなさい。', a: `${decStr(med)} 分`,
          e: `【考え方】20 人（偶数）の中央値は，小さい順に並べたときの 10 番目と 11 番目の平均。もとのデータで求める（階級値ではない）。\n小さい順に並べると $${s.join(',\\ ')}$\n10 番目は ${s[9]}，11 番目は ${s[10]} だから $(${s[9]}+${s[10]})\\div 2=${decStr(med)}$（分）`, sp: 12, pts: 4 },
      ], spec: { xs },
    };
  } });

/* ---- 読めない 2 つの度数 ---- */
T({ id: 'shiryo_ex_missing2', kind: 'block', unit: 'shiryo', name: '読めない 2 つの度数を平均値から求める', level: 4, kw: '入試 度数分布表 平均値 階級値 方程式 未知数 中央値 読めない',
  gen(r) {
    const cx = r.pick(CTX), nc = 5, N = r.pick([20, 25, 40, 50]);
    const o = tryUntil(() => { const f = makeFreq(r, N, nc), [i, j] = r.sample([0, 1, 2, 3, 4], 2).sort((a, b) => a - b); return { f, i, j }; },
      (z) => z.f[z.i] !== z.f[z.j] && medClass(z.f, N) >= 0 && decStr(F(z.f.reduce((s, v, k) => s + v * exMidV(cx, k) * 2, 0), 2 * N)) !== null);
    const { f, i, j } = o, K = f[i] + f[j], tot = f.reduce((s, v, k) => s + v * exMidV(cx, k), 0), M = F(tot * 2, 2 * N), mc = medClass(f, N);
    const known = f.reduce((s, v, k) => s + (k === i || k === j ? 0 : v * exMidV(cx, k)), 0);
    const rows = [[`階級（${cx.unit}）`, '階級値', '度数（人）']].concat(f.map((v, k) => [exCls(cx, k), String(exMidV(cx, k)), k === i ? '$x$' : k === j ? '$y$' : String(v)]), [['合計', '', String(N)]]);
    const mi = exMidV(cx, i), mj = exMidV(cx, j);
    return {
      instr: `右の表は，ある学年の ${N} 人の${cx.name}を度数分布表に整理したものですが，2 か所が読めなくなっています。読めない度数を $x$，$y$ とします。次の問いに答えなさい。`,
      fig: { t: 'table', p: { rows } },
      items: [
        { q: '$x+y$ の値を求めなさい。', a: `$x+y=${K}$`,
          e: `【考え方】度数の合計が ${N} 人であることを使う。\n読める度数の和は ${N - K} 人だから，$x+y=${N}-${N - K}=${K}$`, sp: 10, pts: 4 },
        { q: `階級値を使って求めた平均値は $${decStr(M)}$ ${cx.unit}でした。$x$，$y$ の値を求めなさい。`, a: `$x=${f[i]}$，$y=${f[j]}$`,
          e: `【考え方】（平均値）＝（階級値×度数の合計）÷（度数の合計）。(階級値)×(度数) の合計を $x$，$y$ の式で表す。\n(階級値)×(度数) の合計は $${decStr(M)}\\times ${N}=${tot}$\n読める階級の分の和は ${known} だから，$${mi}x+${mj}y=${tot}-${known}=${tot - known}$\n$y=${K}-x$ を代入すると $${mi}x+${mj}(${K}-x)=${tot - known}$\nこれを解いて $x=${f[i]}$，$y=${K}-${f[i]}=${f[j]}$`, sp: 22, pts: 6 },
        { q: 'このとき，中央値がふくまれる階級を答えなさい。', a: `${exClsU(cx, mc)}`,
          e: `【考え方】度数を小さい階級からたして，真ん中の順位がどの階級に入るかを調べる。$x=${f[i]}$，$y=${f[j]}$ だから度数は ${f.join('，')}（人）。\n中央値は小さい方から ${exMedPos(N)}の記録。\n${exInCls(cx, f, mc, exMedPos(N))}`, sp: 12, pts: 4 },
      ], spec: { N, f, i, j },
    };
  } });

/* ---- 2 つの班の度数分布表から正しいものを選ぶ ---- */
T({ id: 'shiryo_ex_claims', kind: 'block', unit: 'shiryo', name: '2 つの度数分布表から正しいことを選ぶ', level: 4, kw: '入試 度数分布表 最頻値 中央値 相対度数 正しいもの 判断 比較 選ぶ',
  gen(r) {
    const cx = r.pick(CTX), nc = 5;
    const o = tryUntil(() => {
      const NA = r.pick([20, 25, 40]), NB = r.pick([20, 25, 40]), fA = makeFreq(r, NA, nc), fB = makeFreq(r, NB, nc), k = r.int(2, 3), k2 = r.int(1, 3);
      const mA = fA.indexOf(Math.max(...fA)), mB = fB.indexOf(Math.max(...fB)), cA = medClass(fA, NA), cB = medClass(fB, NB);
      const hA = exSum(fA.slice(k)), hB = exSum(fB.slice(k)), lA = exSum(fA.slice(0, k2)), lB = exSum(fB.slice(0, k2));
      return { NA, NB, fA, fB, k, k2, mA, mB, cA, cB, hA, hB, lA, lB };
    }, (z) => z.mA !== z.mB && z.cA >= 0 && z.cB >= 0 && z.hA * z.NB !== z.hB * z.NA && z.lA !== z.lB, 4000);
    const { NA, NB, fA, fB, k, k2, mA, mB, cA, cB, hA, hB, lA, lB } = o;
    const X = cx.start + k * cx.w, Y = cx.start + k2 * cx.w, L = ['ア', 'イ', 'ウ', 'エ'];
    const pick = () => (r.chance(0.5) ? 'A' : 'B');
    const s1 = pick(), s2 = r.chance(0.5), s3 = pick(), s4 = pick();
    const st = [
      { t: `最頻値は，${s1} 班の方が大きい。`, ok: (s1 === 'A') === (mA > mB), why: `最頻値は A 班 ${exMidV(cx, mA)} ${cx.unit}，B 班 ${exMidV(cx, mB)} ${cx.unit}` },
      { t: `中央値がふくまれる階級は，A 班と B 班で${s2 ? '同じである' : 'ちがう'}。`, ok: s2 === (cA === cB), why: `中央値がふくまれる階級は A 班 ${exClsU(cx, cA)}，B 班 ${exClsU(cx, cB)}` },
      { t: `${cx.name}が ${exU(X, cx)}以上の人の割合は，${s3} 班の方が大きい。`, ok: (s3 === 'A') === (hA * NB > hB * NA), why: `${exU(X, cx)}以上の相対度数は A 班 ${exRelS(hA, NA)}，B 班 ${exRelS(hB, NB)}` },
      { t: `${cx.name}が ${exU(Y, cx)}未満の人数は，${s4} 班の方が多い。`, ok: (s4 === 'A') === (lA > lB), why: `${exU(Y, cx)}未満の人数は A 班 ${lA} 人，B 班 ${lB} 人` },
    ];
    if (st.every((z) => z.ok) || st.every((z) => !z.ok)) { st[3].t = `${cx.name}が ${exU(Y, cx)}未満の人数は，${s4 === 'A' ? 'B' : 'A'} 班の方が多い。`; st[3].ok = !st[3].ok; }
    const rows = [[`階級（${cx.unit}）`, 'A 班（人）', 'B 班（人）']].concat(fA.map((v, i) => [exCls(cx, i), String(v), String(fB[i])]), [['合計', String(NA), String(NB)]]);
    const right = st.map((z, i) => (z.ok ? L[i] : null)).filter(Boolean);
    return {
      instr: `右の表は，A 班と B 班の${cx.name}を度数分布表に整理したものです。`,
      fig: { t: 'table', p: { rows } },
      items: [{ q: `この表から読みとれることとして正しいものを，次のア〜エからすべて選びなさい。\n${st.map((z, i) => `${L[i]}　${z.t}`).join('\n')}`, a: `${right.join('，')}`,
        e: `【考え方】ア〜エを 1 つずつ，表から数や割合を求めて確かめる。割合をくらべるときは，人数ではなく相対度数を使う。\n${st.map((z, i) => `${L[i]}：${z.why}だから，${z.ok ? '正しい' : '誤り'}。`).join('\n')}`, sp: 22, pts: 8 }],
      spec: { fA, fB },
    };
  } });

/* ---- 相対度数を確率と考えてゲームを選ぶ ---- */
T({ id: 'shiryo_ex_cap_game', kind: 'block', unit: 'shiryo', name: '相対度数から確率を見積もってゲームを選ぶ', level: 4, kw: '入試 相対度数 確率 実験 多数回 ペットボトルのキャップ 得点 見積もる 期待',
  gen(r) {
    const o = tryUntil(() => {
      const pA = r.int(52, 72), pB = r.int(30, 50), sA = [r.int(2, 3), 1], sB = [r.int(3, 5), 0];
      return { pA, pB, sA, sB, eA: sA[0] * pA + sA[1] * (100 - pA), eB: sB[0] * pB + sB[1] * (100 - pB) };
    }, (z) => Math.abs(z.eA - z.eB) >= 8);
    const { pA, pB, sA, sB, eA, eB } = o, ns = [200, 400, 600, 800, 1000];
    const wob = (p, n, last) => (last ? p * 10 : Math.round((p / 100 + (r() - 0.5) * 0.08) * n));
    const rows = [['投げた回数', ...ns.map(String)], ['A の表の回数', ...ns.map((n, i) => String(wob(pA, n, i === 4)))], ['B の表の回数', ...ns.map((n, i) => String(wob(pB, n, i === 4)))]];
    const T3 = r.pick([2000, 3000, 5000]);
    return {
      instr: '形のちがう 2 種類のふた A，B を，それぞれ何回も投げて，表が出た回数を調べたところ，右の表のようになりました。',
      fig: { t: 'table', p: { rows } },
      items: [
        { q: 'A，B それぞれについて，表が出る確率を，1000 回投げたときの相対度数を使って小数第 2 位まで求めなさい。', a: `A ${decStr(F(pA, 100))}，B ${decStr(F(pB, 100))}`,
          e: `【考え方】多数回の実験では，相対度数（表が出た回数÷投げた回数）が一定の値に近づく。回数がいちばん多い 1000 回の相対度数を確率とみる。\nA：$${pA * 10}\\div 1000=${decStr(F(pA, 100))}$\nB：$${pB * 10}\\div 1000=${decStr(F(pB, 100))}$`, sp: 12, pts: 4 },
        { q: `A を使うときは，表が出たら ${sA[0]} 点，裏が出たら ${sA[1]} 点，B を使うときは，表が出たら ${sB[0]} 点，裏が出たら${sB[1] ? ` ${sB[1]} 点` : '得点なし'}とします。100 回投げるとき，どちらのふたを使った方が得点が多くなると考えられますか。`, a: `${eA > eB ? 'A' : 'B'}`,
          e: `【考え方】1000 回投げたときの相対度数 ${decStr(F(pA, 100))}，${decStr(F(pB, 100))} を表が出る確率とみて，100 回投げたときの表と裏の回数を見積もり，得点を計算してくらべる。\nA：表は $100\\times ${decStr(F(pA, 100))}=${pA}$（回），裏は ${100 - pA} 回だから $${sA[0]}\\times ${pA}+${sA[1]}\\times ${100 - pA}=${eA}$（点）\nB：表は $100\\times ${decStr(F(pB, 100))}=${pB}$（回）${sB[1] ? `，裏は ${100 - pB} 回だから $${sB[0]}\\times ${pB}+${sB[1]}\\times ${100 - pB}=${eB}$` : `で，裏は得点なしだから $${sB[0]}\\times ${pB}=${eB}$`}（点）\n$${eA}${eA > eB ? '>' : '<'}${eB}$ だから，${eA > eB ? 'A' : 'B'} の方が得点が多くなると考えられる。`, sp: 20, pts: 6 },
        { q: `B を ${T3} 回投げるとき，表はおよそ何回出ると考えられますか。`, a: `およそ ${(T3 * pB) / 100} 回`,
          e: `【考え方】（投げる回数）×（確率）で，表が出る回数を見積もる。\nB の表が出る確率はおよそ $${decStr(F(pB, 100))}$ だから，$${T3}\\times ${decStr(F(pB, 100))}=${(T3 * pB) / 100}$（回）`, sp: 10, pts: 4 },
      ], spec: { pA, pB, sA, sB, T3 },
    };
  } });

