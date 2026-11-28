/* ================================================================
   中2　データの分布（四分位数・箱ひげ図）
   四分位数は教科書の方法：データを小さい順に並べて半分に分け（データの個数が奇数のときは中央値を除く），
   前半の中央値を第 1 四分位数，後半の中央値を第 3 四分位数とする
   ================================================================ */
'use strict';
const cMed = (s) => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
function cQuart(xs) {
  const s = xs.slice().sort((a, b) => a - b), n = s.length, h = Math.floor(n / 2);
  return { s, min: s[0], q1: cMed(s.slice(0, h)), q2: cMed(s), q3: cMed(s.slice(n - h)), max: s[n - 1] };
}
const cV = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100));
const cFive = (q) => [q.min, q.q1, q.q2, q.q3, q.max];
/* 分布の形を決めてデータを作る（skew: -1 左に長い，0 対称，1 右に長い） */
function cData(r, n, lo, hi, skew) {
  return [...Array(n).keys()].map(() => { let u = (r() + r() + r()) / 3; if (skew > 0) u = u * u; if (skew < 0) u = 1 - (1 - u) * (1 - u); return Math.round(lo + (hi - lo) * u); });
}
const cBoxFig = (rows, o) => ({ t: 'boxplot', p: Object.assign({ min: 0, max: 100, step: 10, rows }, o || {}) });

/* ---- 四分位数 ---- */
T({ id: 'hakohige_quartile', unit: 'hakohige', name: '四分位数を求める', level: 1, instr: '次のデータの四分位数を求めなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '四分位数 第1四分位数 第2四分位数 第3四分位数 中央値 データ',
  gen(r) {
    const n = r.int(7, 12), xs = cData(r, n, 1, 30, r.int(-1, 1)), q = cQuart(xs);
    return { q: `$${xs.join(',\\ ')}$`, a: `小さい順に並べると $${q.s.join(',\\ ')}$。第 1 四分位数 ${cV(q.q1)}，第 2 四分位数（中央値）${cV(q.q2)}，第 3 四分位数 ${cV(q.q3)}` };
  } });

/* ---- 範囲と四分位範囲 ---- */
T({ id: 'hakohige_iqr', unit: 'hakohige', name: '範囲と四分位範囲', level: 1, instr: '次のデータの範囲と四分位範囲を求めなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '範囲 四分位範囲 四分位数 データ 最大値 最小値',
  gen(r) {
    const n = r.int(8, 12), xs = cData(r, n, 10, 60, r.int(-1, 1)), q = cQuart(xs);
    return { q: `$${xs.join(',\\ ')}$`, a: `小さい順に並べると $${q.s.join(',\\ ')}$。範囲は $${q.max}-${q.min}=${q.max - q.min}$，四分位範囲は $${cV(q.q3)}-${cV(q.q1)}=${cV(q.q3 - q.q1)}$` };
  } });

/* ---- 箱ひげ図を読む ---- */
T({ id: 'hakohige_read', kind: 'block', unit: 'hakohige', name: '箱ひげ図を読みとる', level: 2, kw: '箱ひげ図 読みとる 最小値 最大値 中央値 四分位範囲 範囲',
  gen(r) {
    const xs = cData(r, r.pick([20, 25, 30, 31]), 20, 95, r.int(-1, 1)), q = cQuart(xs), f = cFive(q);
    return {
      instr: '右の図は，ある学級の生徒の数学のテストの得点を箱ひげ図に表したものです。',
      fig: cBoxFig([{ l: '', v: f }], { min: 0, max: 100, step: 5, lstep: 10, xl: '（点）' }),
      items: [
        { q: '最小値と最大値を答えなさい。', a: `最小値 ${cV(q.min)} 点，最大値 ${cV(q.max)} 点`, sp: 8, pts: 3 },
        { q: '中央値を答えなさい。', a: `箱の中の線の位置だから，${cV(q.q2)} 点`, sp: 8, pts: 3 },
        { q: '四分位範囲を求めなさい。', a: `$${cV(q.q3)}-${cV(q.q1)}=${cV(q.q3 - q.q1)}$（点）`, sp: 10, pts: 4 },
        { q: '範囲を求めなさい。', a: `$${cV(q.max)}-${cV(q.min)}=${cV(q.max - q.min)}$（点）`, sp: 10, pts: 3 },
      ],
    };
  } });

/* ---- 箱ひげ図をかく ---- */
T({ id: 'hakohige_draw', unit: 'hakohige', name: 'データから箱ひげ図をかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 6, kw: '箱ひげ図 かく 四分位数 最小値 最大値 データ',
  gen(r) {
    const n = r.int(9, 12), xs = cData(r, n, 2, 28, r.int(-1, 1)), q = cQuart(xs);
    return { q: `次のデータは，${n} 人の生徒の 1 か月の読書時間（時間）です。このデータの箱ひげ図を，右の図にかきなさい。\n$${xs.join(',\\ ')}$`,
      a: `（図の赤い箱ひげ図）最小値 ${cV(q.min)}，第 1 四分位数 ${cV(q.q1)}，中央値 ${cV(q.q2)}，第 3 四分位数 ${cV(q.q3)}，最大値 ${cV(q.max)}`,
      fig: cBoxFig([], { min: 0, max: 30, step: 1, lstep: 5, slots: 1, arows: [{ l: '', v: cFive(q) }], xl: '（時間）' }) };
  } });

/* ---- 3 つの箱ひげ図をくらべる ---- */
T({ id: 'hakohige_compare', kind: 'block', unit: 'hakohige', name: '複数の箱ひげ図をくらべる', level: 2, kw: '箱ひげ図 比較 中央値 範囲 四分位範囲 組',
  gen(r) {
    const o = tryUntil(() => { const qs = [0, 1, 2].map(() => cQuart(cData(r, 30, r.int(10, 30), r.int(75, 98), r.int(-1, 1)))); return qs; }, (qs) => {
      const u = (f) => new Set(qs.map(f).map((v) => v.toFixed(3))).size === 3; return u((q) => q.q2) && u((q) => q.max - q.min) && u((q) => q.q3 - q.q1);
    });
    const L = ['1組', '2組', '3組'], by = (f, pickMax) => { const v = o.map(f), t = pickMax ? Math.max(...v) : Math.min(...v); return L[v.indexOf(t)]; };
    return {
      instr: '右の図は，ある中学校の 2 年 1 組，2 組，3 組（各 30 人）の数学のテストの得点を，箱ひげ図に表したものです。',
      fig: cBoxFig(o.map((q, i) => ({ l: L[i], v: cFive(q) })), { min: 0, max: 100, step: 5, lstep: 10, xl: '（点）' }),
      items: [
        { q: '中央値がもっとも大きいのはどの組ですか。', a: by((q) => q.q2, true), sp: 8, pts: 3 },
        { q: '範囲がもっとも小さいのはどの組ですか。', a: by((q) => q.max - q.min, false), sp: 8, pts: 3 },
        { q: '四分位範囲がもっとも大きいのはどの組ですか。', a: by((q) => q.q3 - q.q1, true), sp: 8, pts: 3 },
      ],
    };
  } });

/* ---- ヒストグラムと箱ひげ図の対応 ---- */
T({ id: 'hakohige_hist_match', kind: 'block', unit: 'hakohige', name: 'ヒストグラムと箱ひげ図を対応させる', level: 3, kw: '箱ひげ図 ヒストグラム 対応 分布 かたより 形',
  gen(r) {
    /* 分布の形を 3 種類（左に山・まん中に山・右に山）にして，階級ごとの度数からデータを作る */
    const mk = (f) => { const xs = []; f.forEach((c, i) => { for (let k = 0; k < c; k++) xs.push(20 + i * 10 + Math.round(((k + 0.5) / c) * 9)); }); return xs; };
    /* ヒストグラムから読める範囲（各階級の幅）で，ほかの箱ひげ図とまちがえないものだけを使う */
    const fits = (f, v) => { const N = f.reduce((s, x) => s + x, 0), h = Math.floor(N / 2), cls = (p) => { let c = 0; for (let i = 0; i < f.length; i++) { c += f[i]; if (c >= p) return i; } return -1; };
      const mp = (o, len) => (len % 2 ? [o + (len + 1) / 2, o + (len + 1) / 2] : [o + len / 2, o + len / 2 + 1]), rg = (p1, p2) => [20 + 10 * cls(p1), 30 + 10 * cls(p2)];
      const w = [rg(1, 1), rg(...mp(0, h)), rg(...mp(0, N)), rg(...mp(N - h, h)), rg(N, N)]; return v.every((x, i) => x >= w[i][0] && x <= w[i][1]); };
    const { shapes, qs } = tryUntil(() => {
      const sh = [[1, 4, 7, 8, 5, 3, 2, 0], [0, 2, 4, 8, 8, 4, 2, 2], [0, 1, 2, 4, 6, 8, 6, 3]].map((f) => f.map((v) => Math.max(0, v + r.int(-1, 1))));
      return { shapes: sh, qs: sh.map(mk).map(cQuart) };
    }, (z) => z.shapes.every((f, i) => z.qs.filter((q) => fits(f, cFive(q))).length === 1 && fits(f, cFive(z.qs[i]))), 2000);
    const order = r.shuffle([0, 1, 2]), L = ['ア', 'イ', 'ウ'];
    return {
      instr: '次の ①〜③ のヒストグラムは，3 つの班のテストの得点を表したもので，右の図のア〜ウは，それぞれのどれかを箱ひげ図に表したものです。',
      fig: cBoxFig(order.map((k, i) => ({ l: L[i], v: cFive(qs[k]) })), { min: 20, max: 100, step: 5, lstep: 10, xl: '（点）' }),
      items: [0, 1, 2].map((k) => ({ q: `${'①②③'[k]} のヒストグラムに対応する箱ひげ図を，ア〜ウから選びなさい。`, a: `${L[order.indexOf(k)]}（中央値 ${cV(qs[k].q2)} 点の位置と，データの集まり方が一致する）`, sp: 6, pts: 3,
        fig: { t: 'hist', p: { edges: [20, 30, 40, 50, 60, 70, 80, 90, 100], freq: shapes[k], xl: '（点）', yl: '（人）' }, sc: 0.62 } })),
    };
  } });

/* ---- 未知の値と四分位数 ---- */
T({ id: 'hakohige_missing', unit: 'hakohige', name: '四分位数の条件から未知の値を求める', level: 3, instr: '次の問いに答えなさい。', grid: 1, sp: 16, pts: 5, kw: '四分位数 未知数 データ 条件 第3四分位数 中央値',
  gen(r) {
    /* a は第 3 四分位数を決める位置におく：8 個なら 6 番目か 7 番目（その 2 つの平均），10 個なら 8 番目（後半 5 個の中央） */
    const o = tryUntil(() => {
      const n = r.pick([8, 10]), xs = cData(r, n - 1, 1, 30, 0).sort((a, b) => a - b), k = n === 8 ? r.pick([6, 7]) : 8;
      const lo = xs[k - 2], hi = xs[k - 1], a = r.int(lo, hi), full = xs.slice(0, k - 1).concat([a], xs.slice(k - 1));
      return { n, xs, k, lo, hi, a, full, q: cQuart(full) };
    }, (z) => z.hi - z.lo >= 2 && new Set(z.full).size >= z.n - 1);
    const { n, full, k, a, q } = o, show = full.map((v, i) => (i === k - 1 ? 'a' : v)), other = n === 8 ? full[k === 6 ? 6 : 5] : null;
    return { q: `次のデータは，${n} 人の生徒の小テストの得点を小さい順に並べたものです。第 3 四分位数が ${cV(q.q3)} 点のとき，$a$ の値を求めなさい。\n$${show.join(',\\ ')}$`,
      a: n === 8 ? `後半の 4 個 $${show.slice(4).join(',\\ ')}$ の中央値が第 3 四分位数だから，$\\frac{a+${other}}{2}=${cV(q.q3)}$ より $a=${a}$` : `後半の 5 個 $${show.slice(5).join(',\\ ')}$ の中央値（まん中の値）が第 3 四分位数だから，$a=${a}$` };
  } });

/* ---- 入試：箱ひげ図から読みとれること ---- */
T({ id: 'hakohige_ex_judge', kind: 'block', unit: 'hakohige', name: '箱ひげ図から正しいといえるか判断する', level: 4, kw: '入試 箱ひげ図 正しい 正しくない わからない 判断 人数 四分位数 平均値',
  gen(r) {
    const N = 40, o = tryUntil(() => [cQuart(cData(r, N, 15, 98, r.int(-1, 1))), cQuart(cData(r, N, 15, 98, r.int(-1, 1)))], (qs) => Math.abs((qs[0].max - qs[0].min) - (qs[1].max - qs[1].min)) >= 2 && Math.abs((qs[0].q3 - qs[0].q1) - (qs[1].q3 - qs[1].q1)) >= 1 && qs[0].q2 !== qs[1].q3);
    const [A, B] = o, S = ['A 中学', 'B 中学'];
    const st = r.shuffle([
      { t: `範囲は，${S[0]}の方が${S[1]}より大きい。`, v: (A.max - A.min) > (B.max - B.min) ? '○' : '×' },
      { t: `四分位範囲は，${S[1]}の方が${S[0]}より大きい。`, v: (B.q3 - B.q1) > (A.q3 - A.q1) ? '○' : '×' },
      { t: `${S[0]}の中央値は，${S[1]}の第 3 四分位数より大きい。`, v: A.q2 > B.q3 ? '○' : '×' },
      { t: `${S[1]}では，得点が ${cV(B.q3)} 点以上の生徒が 10 人以上いる。`, v: '○' },
      { t: `${S[0]}の平均値は ${cV(A.q2)} 点である。`, v: '△' },
      { t: `${S[0]}では，得点が ${cV(A.q2)} 点以下の生徒が 20 人以上いる。`, v: '○' },
    ]).slice(0, 4);
    const L = ['ア', 'イ', 'ウ', 'エ'];
    return {
      instr: `右の図は，A 中学と B 中学の 2 年生それぞれ ${N} 人の数学のテストの得点を，箱ひげ図に表したものです。`,
      fig: cBoxFig([{ l: 'A 中学', v: cFive(A) }, { l: 'B 中学', v: cFive(B) }], { min: 10, max: 100, step: 5, lstep: 10, xl: '（点）' }),
      items: [{ q: `次のア〜エについて，この箱ひげ図から正しいといえるものには ○，正しくないといえるものには ×，この箱ひげ図からはわからないものには △ をつけなさい。\n${st.map((z, i) => `${L[i]}　${z.t}`).join('\n')}`,
        a: `${st.map((z, i) => `${L[i]} ${z.v}`).join('，')}（${N} 人のデータでは，第 3 四分位数は大きい方から 10 番目と 11 番目の平均，中央値は 20 番目と 21 番目の平均。平均値は箱ひげ図からはわからない）`, sp: 26, pts: 10 }],
    };
  } });

/* ---- 入試：データの一部が変わったときの箱ひげ図 ---- */
T({ id: 'hakohige_ex_change', kind: 'block', unit: 'hakohige', name: 'データの値が変わったときの四分位数', level: 4, kw: '入試 箱ひげ図 四分位数 データ 修正 変わる 変わらない 範囲',
  gen(r) {
    const o = tryUntil(() => { const xs = cData(r, 11, 5, 40, 0), i = r.int(0, 10), d = r.pick([-12, -9, -6, 6, 9, 12]); const ys = xs.slice(); ys[i] += d; return { xs, ys, i, d }; },
      (z) => z.ys[z.i] > 0 && z.ys[z.i] <= 50 && new Set(z.xs).size >= 9 && (() => { const a = cFive(cQuart(z.xs)), b = cFive(cQuart(z.ys)); const ch = a.map((v, k) => v !== b[k]); return ch.some(Boolean) && ch.some((c) => !c); })());
    const { xs, ys, i, d } = o, A = cQuart(xs), B = cQuart(ys), nm = ['最小値', '第 1 四分位数', '中央値', '第 3 四分位数', '最大値'], fa = cFive(A), fb = cFive(B);
    const changed = nm.filter((_, k) => fa[k] !== fb[k]);
    return {
      instr: `次のデータは，11 人の生徒の 1 週間の家庭学習の時間（時間）です。\n$${xs.join(',\\ ')}$`,
      items: [
        { q: '四分位数をそれぞれ求めなさい。', a: `小さい順に $${A.s.join(',\\ ')}$。第 1 四分位数 ${cV(A.q1)}，中央値 ${cV(A.q2)}，第 3 四分位数 ${cV(A.q3)}`, sp: 14, pts: 5 },
        { q: `あとで調べ直したところ，${xs[i]} 時間と記録した生徒は，実際には ${ys[i]} 時間でした。正しいデータで箱ひげ図をかき直すとき，最小値・第 1 四分位数・中央値・第 3 四分位数・最大値のうち，値が変わるものをすべて答え，変わったあとの値を求めなさい。`,
          a: `正しいデータを小さい順に並べると $${B.s.join(',\\ ')}$。${changed.map((c) => `${c}が ${cV(fb[nm.indexOf(c)])}`).join('，')} に変わる`, sp: 20, pts: 7 },
        { q: '正しいデータの四分位範囲を求めなさい。', a: `$${cV(B.q3)}-${cV(B.q1)}=${cV(B.q3 - B.q1)}$（時間）`, sp: 10, pts: 4 },
      ],
    };
  } });

