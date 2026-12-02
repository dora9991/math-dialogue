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
/* 解説用：リストの並べ方・中央値の求め方を文にする */
const cHkL = (s) => `$${s.join(',\\ ')}$`;
const cHkMed = (s) => { const k = s.length; return k % 2 ? `${(k + 1) / 2} 番目の ${cV(s[(k - 1) / 2])}` : `${k / 2} 番目と ${k / 2 + 1} 番目の平均 $(${s[k / 2 - 1]}+${s[k / 2]})\\div 2=${cV(cMed(s))}$`; };
const cHkHalf = (q) => { const n = q.s.length, h = Math.floor(n / 2); return { n, h, L: q.s.slice(0, h), R: q.s.slice(n - h) }; };
/* 分布の形を決めてデータを作る（skew: -1 左に長い，0 対称，1 右に長い） */
function cData(r, n, lo, hi, skew) {
  return [...Array(n).keys()].map(() => { let u = (r() + r() + r()) / 3; if (skew > 0) u = u * u; if (skew < 0) u = 1 - (1 - u) * (1 - u); return Math.round(lo + (hi - lo) * u); });
}
const cBoxFig = (rows, o) => ({ t: 'boxplot', p: Object.assign({ min: 0, max: 100, step: 10, rows }, o || {}) });

/* ---- 四分位数 ---- */
T({ id: 'hakohige_quartile', unit: 'hakohige', name: '四分位数を求める', level: 1, instr: '次のデータの四分位数を求めなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '四分位数 第1四分位数 第2四分位数 第3四分位数 中央値 データ',
  gen(r) {
    const n = r.int(7, 12), xs = cData(r, n, 1, 30, r.int(-1, 1)), q = cQuart(xs);
    const { h, L, R } = cHkHalf(q), odd = n % 2 === 1;
    return { q: `$${xs.join(',\\ ')}$`, a: `第 1 四分位数 ${cV(q.q1)}，第 2 四分位数（中央値）${cV(q.q2)}，第 3 四分位数 ${cV(q.q3)}`,
      e: `【考え方】小さい順に並べ，中央値で前半と後半に分けて，それぞれの中央値を求める。\n小さい順に並べると ${cHkL(q.s)}\n${n} 個（${odd ? '奇数' : '偶数'}）だから，中央値（第 2 四分位数）は ${cHkMed(q.s)}${odd ? '。これを除いて前半・後半に分ける' : '。前半・後半に分ける'}\n前半 ${cHkL(L)} の中央値が第 1 四分位数で，${cHkMed(L)}\n後半 ${cHkL(R)} の中央値が第 3 四分位数で，${cHkMed(R)}\nよって 第 1 四分位数 ${cV(q.q1)}，第 2 四分位数 ${cV(q.q2)}，第 3 四分位数 ${cV(q.q3)}` };
  } });

/* ---- 範囲と四分位範囲 ---- */
T({ id: 'hakohige_iqr', unit: 'hakohige', name: '範囲と四分位範囲', level: 1, instr: '次のデータの範囲と四分位範囲を求めなさい。', grid: 1, sp: 14, pts: 4, rep: 2, kw: '範囲 四分位範囲 四分位数 データ 最大値 最小値',
  gen(r) {
    const n = r.int(8, 12), xs = cData(r, n, 10, 60, r.int(-1, 1)), q = cQuart(xs);
    const { L, R } = cHkHalf(q), odd = n % 2 === 1;
    return { q: `$${xs.join(',\\ ')}$`, a: `範囲 ${q.max - q.min}，四分位範囲 ${cV(q.q3 - q.q1)}`,
      e: `【考え方】範囲＝最大値−最小値。四分位範囲＝第 3 四分位数−第 1 四分位数。\n小さい順に並べると ${cHkL(q.s)}\n範囲は $${q.max}-${q.min}=${q.max - q.min}$\n${odd ? `${n} 個は奇数だから，中央値 ${cV(q.q2)} を除いて分ける。` : `${n} 個だから，前半と後半に分ける。`}\n前半 ${cHkL(L)} の中央値（第 1 四分位数）は ${cHkMed(L)}\n後半 ${cHkL(R)} の中央値（第 3 四分位数）は ${cHkMed(R)}\nよって 範囲 ${q.max - q.min}，四分位範囲は $${cV(q.q3)}-${cV(q.q1)}=${cV(q.q3 - q.q1)}$` };
  } });

/* ---- 箱ひげ図を読む ---- */
T({ id: 'hakohige_read', kind: 'block', unit: 'hakohige', name: '箱ひげ図を読みとる', level: 2, kw: '箱ひげ図 読みとる 最小値 最大値 中央値 四分位範囲 範囲',
  gen(r) {
    const xs = cData(r, r.pick([20, 25, 30, 31]), 20, 95, r.int(-1, 1)), q = cQuart(xs), f = cFive(q);
    return {
      instr: '右の図は，ある学級の生徒の数学のテストの得点を箱ひげ図に表したものです。',
      fig: cBoxFig([{ l: '', v: f }], { min: 0, max: 100, step: 5, lstep: 10, xl: '（点）' }),
      items: [
        { q: '最小値と最大値を答えなさい。', a: `最小値 ${cV(q.min)} 点，最大値 ${cV(q.max)} 点`, sp: 8, pts: 3,
          e: `【考え方】左のひげの左はしが最小値，右のひげの右はしが最大値。\n図で，左はしの目もりは ${cV(q.min)}，右はしの目もりは ${cV(q.max)}\nよって 最小値 ${cV(q.min)} 点，最大値 ${cV(q.max)} 点` },
        { q: '中央値を答えなさい。', a: `${cV(q.q2)} 点`, sp: 8, pts: 3,
          e: `【考え方】箱の中の太い線の位置が中央値。\n図で，箱の中の線の目もりは ${cV(q.q2)}\nよって 中央値は ${cV(q.q2)} 点` },
        { q: '四分位範囲を求めなさい。', a: `${cV(q.q3 - q.q1)} 点`, sp: 10, pts: 4,
          e: `【考え方】箱の左はしが第 1 四分位数，右はしが第 3 四分位数。四分位範囲＝第 3 四分位数−第 1 四分位数。\n図で，第 1 四分位数は ${cV(q.q1)} 点，第 3 四分位数は ${cV(q.q3)} 点\n$${cV(q.q3)}-${cV(q.q1)}=${cV(q.q3 - q.q1)}$ より ${cV(q.q3 - q.q1)} 点` },
        { q: '範囲を求めなさい。', a: `${cV(q.max - q.min)} 点`, sp: 10, pts: 3,
          e: `【考え方】範囲＝最大値−最小値。\n図で，最大値は ${cV(q.max)} 点，最小値は ${cV(q.min)} 点\n$${cV(q.max)}-${cV(q.min)}=${cV(q.max - q.min)}$ より ${cV(q.max - q.min)} 点\n【注意】箱の長さは範囲ではなく四分位範囲。範囲はひげの先まで全体の長さ。` },
      ],
    };
  } });

/* ---- 箱ひげ図をかく ---- */
T({ id: 'hakohige_draw', unit: 'hakohige', name: 'データから箱ひげ図をかく', level: 2, instr: '次の問いに答えなさい。', grid: 1, sp: 4, pts: 6, kw: '箱ひげ図 かく 四分位数 最小値 最大値 データ',
  gen(r) {
    const n = r.int(9, 12), xs = cData(r, n, 2, 28, r.int(-1, 1)), q = cQuart(xs);
    return { q: `次のデータは，${n} 人の生徒の 1 か月の読書時間（時間）です。このデータの箱ひげ図を，右の図にかきなさい。\n$${xs.join(',\\ ')}$`,
      a: `（図の赤い箱ひげ図）最小値 ${cV(q.min)}，第 1 四分位数 ${cV(q.q1)}，中央値 ${cV(q.q2)}，第 3 四分位数 ${cV(q.q3)}，最大値 ${cV(q.max)}`,
      fig: cBoxFig([], { min: 0, max: 30, step: 1, lstep: 5, slots: 1, arows: [{ l: '', v: cFive(q) }], xl: '（時間）' }),
      e: (() => { const { h, L, R } = cHkHalf(q), odd = n % 2 === 1;
        return `【考え方】小さい順に並べ，最小値・第 1 四分位数・中央値・第 3 四分位数・最大値の 5 つの値を求めてかく。\n小さい順に並べると ${cHkL(q.s)}\n最小値 ${cV(q.min)}，最大値 ${cV(q.max)}。${n} 個の中央値は ${cHkMed(q.s)}\n${odd ? '中央値を除いて，' : ''}前半 ${cHkL(L)} の中央値（第 1 四分位数）は ${cHkMed(L)}\n後半 ${cHkL(R)} の中央値（第 3 四分位数）は ${cHkMed(R)}\nよって 5 つの値を目もりにとり，${cV(q.q1)} から ${cV(q.q3)} までを箱，中央値 ${cV(q.q2)} に線，最小値・最大値までひげをかく`; })() };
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
        { q: '中央値がもっとも大きいのはどの組ですか。', a: by((q) => q.q2, true), sp: 8, pts: 3,
          e: `【考え方】箱の中の線が中央値。3 つの組の線の位置をくらべる。\n中央値は ${o.map((q, i) => `${L[i]} ${cV(q.q2)} 点`).join('，')}\nよって もっとも大きいのは ${by((q) => q.q2, true)}` },
        { q: '範囲がもっとも小さいのはどの組ですか。', a: by((q) => q.max - q.min, false), sp: 8, pts: 3,
          e: `【考え方】範囲＝最大値−最小値。ひげの両はしの間の長さをくらべる。\n${o.map((q, i) => `${L[i]} $${cV(q.max)}-${cV(q.min)}=${cV(q.max - q.min)}$`).join('，')}（点）\nよって もっとも小さいのは ${by((q) => q.max - q.min, false)}` },
        { q: '四分位範囲がもっとも大きいのはどの組ですか。', a: by((q) => q.q3 - q.q1, true), sp: 8, pts: 3,
          e: `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数。箱の横の長さをくらべる。\n${o.map((q, i) => `${L[i]} $${cV(q.q3)}-${cV(q.q1)}=${cV(q.q3 - q.q1)}$`).join('，')}（点）\nよって もっとも大きいのは ${by((q) => q.q3 - q.q1, true)}` },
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
      items: [0, 1, 2].map((k) => ({ q: `${'①②③'[k]} のヒストグラムに対応する箱ひげ図を，ア〜ウから選びなさい。`, a: L[order.indexOf(k)], sp: 6, pts: 3,
        e: (() => {
          const f = shapes[k], N = f.reduce((s, x) => s + x, 0), cum = []; f.forEach((c, i) => cum.push((i ? cum[i - 1] : 0) + c));
          const cls = (p) => cum.findIndex((c) => c >= p), p = N % 2 ? [(N + 1) / 2] : [N / 2, N / 2 + 1], c1 = cls(p[0]), c2 = cls(p[p.length - 1]);
          const h = Math.floor(N / 2), mp = (o, len) => (len % 2 ? [o + (len + 1) / 2, o + (len + 1) / 2] : [o + len / 2, o + len / 2 + 1]), ps = [[1, 1], mp(0, h), mp(0, N), mp(N - h, h), [N, N]];
          const rg = ps.map(([a, b]) => [20 + 10 * cls(a), 30 + 10 * cls(b)]), nm = ['最小値', '第 1 四分位数', '中央値', '第 3 四分位数', '最大値'];
          const why = [0, 1, 2].filter((j) => j !== k).map((j) => { const v = cFive(qs[j]), i = v.findIndex((x, t) => x < rg[t][0] || x > rg[t][1]); return `${L[order.indexOf(j)]}は${nm[i]}が ${cV(v[i])} 点で，${rg[i][0]} 点以上 ${rg[i][1]} 点未満の範囲にない`; });
          const rngTx = c1 === c2 ? `累積度数が ${p[0]} 以上になる最初の階級は ${20 + 10 * c1} 点以上 ${30 + 10 * c1} 点未満` : `累積度数が ${p[0]} 以上になるのは ${20 + 10 * c1} 点以上 ${30 + 10 * c1} 点未満の階級，${p[p.length - 1]} 以上になるのは ${20 + 10 * c2} 点以上 ${30 + 10 * c2} 点未満の階級`;
          return `【考え方】ヒストグラムから中央値がふくまれる階級を調べ，箱ひげ図の中央値の位置とくらべる。\n度数は 20 点から順に ${f.join('，')}（人）で，合計 ${N} 人\n累積度数は ${cum.join('，')}（人）\n中央値は小さい方から ${p.length === 1 ? `${p[0]} 番目` : `${p[0]} 番目と ${p[1]} 番目の平均`}。${rngTx}だから，中央値は ${20 + 10 * c1} 点以上 ${30 + 10 * c2} 点未満の範囲にある\n${L[order.indexOf(k)]}の中央値は ${cV(qs[k].q2)} 点で，この範囲に入る。最小値 ${cV(qs[k].min)} 点・最大値 ${cV(qs[k].max)} 点も度数がある階級の中にあり，ヒストグラムと合う\nほかの箱ひげ図は合わない：${why.join('。')}\nよって ${L[order.indexOf(k)]}`;
        })(),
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
      a: `$a=${a}$`,
      e: n === 8
        ? `【考え方】8 個だから後半は 4 個。後半の中央値が第 3 四分位数になる。\n後半 $${show.slice(4).join(',\\ ')}$ の中央値は 2 番目と 3 番目の平均で $\\frac{a+${other}}{2}$\nこれが ${cV(q.q3)} だから $\\frac{a+${other}}{2}=${cV(q.q3)}$\n両辺を 2 倍して $a+${other}=${cV(2 * q.q3)}$\nよって $a=${cV(2 * q.q3)}-${other}=${a}$`
        : `【考え方】10 個だから後半は 5 個。後半の中央値（3 番目の値）が第 3 四分位数になる。\n後半 $${show.slice(5).join(',\\ ')}$ の中央値は 3 番目の値で，それが $a$\nこの値が第 3 四分位数 ${cV(q.q3)} 点に等しいから\nよって $a=${a}$` };
  } });

/* ---- 入試：箱ひげ図から読みとれること ---- */
T({ id: 'hakohige_ex_judge', kind: 'block', unit: 'hakohige', name: '箱ひげ図から正しいといえるか判断する', level: 4, kw: '入試 箱ひげ図 正しい 正しくない わからない 判断 人数 四分位数 平均値',
  gen(r) {
    const N = 40, o = tryUntil(() => [cQuart(cData(r, N, 15, 98, r.int(-1, 1))), cQuart(cData(r, N, 15, 98, r.int(-1, 1)))], (qs) => Math.abs((qs[0].max - qs[0].min) - (qs[1].max - qs[1].min)) >= 2 && Math.abs((qs[0].q3 - qs[0].q1) - (qs[1].q3 - qs[1].q1)) >= 1 && qs[0].q2 !== qs[1].q3);
    const [A, B] = o, S = ['A 中学', 'B 中学'];
    const rg = (q) => `$${q.max}-${q.min}=${q.max - q.min}$`, ir = (q) => `$${cV(q.q3)}-${cV(q.q1)}=${cV(q.q3 - q.q1)}$`;
    const st = r.shuffle([
      { t: `範囲は，${S[0]}の方が${S[1]}より大きい。`, v: (A.max - A.min) > (B.max - B.min) ? '○' : '×',
        w: `範囲は ${S[0]} ${rg(A)}，${S[1]} ${rg(B)}（点）で，${(A.max - A.min) > (B.max - B.min) ? S[0] : S[1]}の方が大きい` },
      { t: `四分位範囲は，${S[1]}の方が${S[0]}より大きい。`, v: (B.q3 - B.q1) > (A.q3 - A.q1) ? '○' : '×',
        w: `四分位範囲は ${S[0]} ${ir(A)}，${S[1]} ${ir(B)}（点）で，${(B.q3 - B.q1) > (A.q3 - A.q1) ? S[1] : S[0]}の方が大きい` },
      { t: `${S[0]}の中央値は，${S[1]}の第 3 四分位数より大きい。`, v: A.q2 > B.q3 ? '○' : '×',
        w: `${S[0]}の中央値は ${cV(A.q2)} 点，${S[1]}の第 3 四分位数は ${cV(B.q3)} 点で，${A.q2 > B.q3 ? '大きい' : '大きくない'}` },
      { t: `${S[1]}では，得点が ${cV(B.q3)} 点以上の生徒が 10 人以上いる。`, v: '○',
        w: `第 3 四分位数 ${cV(B.q3)} 点は大きい方から 10 番目と 11 番目の平均だから，10 番目の値は ${cV(B.q3)} 点以上。よって ${cV(B.q3)} 点以上は 10 人以上いる` },
      { t: `${S[0]}の平均値は ${cV(A.q2)} 点である。`, v: '△',
        w: `平均値は箱ひげ図からはわからない（中央値と平均値は同じとは限らない）` },
      { t: `${S[0]}では，得点が ${cV(A.q2)} 点以下の生徒が 20 人以上いる。`, v: '○',
        w: `中央値 ${cV(A.q2)} 点は 20 番目と 21 番目の平均だから，20 番目の値は ${cV(A.q2)} 点以下。よって ${cV(A.q2)} 点以下は 20 人以上いる` },
    ]).slice(0, 4);
    const L = ['ア', 'イ', 'ウ', 'エ'];
    return {
      instr: `右の図は，A 中学と B 中学の 2 年生それぞれ ${N} 人の数学のテストの得点を，箱ひげ図に表したものです。`,
      fig: cBoxFig([{ l: 'A 中学', v: cFive(A) }, { l: 'B 中学', v: cFive(B) }], { min: 10, max: 100, step: 5, lstep: 10, xl: '（点）' }),
      items: [{ q: `次のア〜エについて，この箱ひげ図から正しいといえるものには ○，正しくないといえるものには ×，この箱ひげ図からはわからないものには △ をつけなさい。\n${st.map((z, i) => `${L[i]}　${z.t}`).join('\n')}`,
        a: st.map((z, i) => `${L[i]} ${z.v}`).join('，'), sp: 26, pts: 10,
        e: `【考え方】箱ひげ図から読みとれるのは 5 つの値と，その順位。平均値は読みとれない。\n${N} 人だから，中央値は 20 番目と 21 番目の平均，第 3 四分位数は大きい方から 10 番目と 11 番目の平均\n${st.map((z, i) => `${L[i]} ${z.v}：${z.w}`).join('\n')}` }],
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
        { q: '四分位数をそれぞれ求めなさい。', a: `第 1 四分位数 ${cV(A.q1)}，中央値 ${cV(A.q2)}，第 3 四分位数 ${cV(A.q3)}`, sp: 14, pts: 5,
          e: `【考え方】小さい順に並べ，中央値を除いた前半 5 個・後半 5 個の中央値を求める。\n小さい順に並べると ${cHkL(A.s)}\n11 個の中央値は ${cHkMed(A.s)}\n前半 ${cHkL(A.s.slice(0, 5))} の中央値（第 1 四分位数）は ${cHkMed(A.s.slice(0, 5))}\n後半 ${cHkL(A.s.slice(6))} の中央値（第 3 四分位数）は ${cHkMed(A.s.slice(6))}\nよって 第 1 四分位数 ${cV(A.q1)}，中央値 ${cV(A.q2)}，第 3 四分位数 ${cV(A.q3)}` },
        { q: `あとで調べ直したところ，${xs[i]} 時間と記録した生徒は，実際には ${ys[i]} 時間でした。正しいデータで箱ひげ図をかき直すとき，最小値・第 1 四分位数・中央値・第 3 四分位数・最大値のうち，値が変わるものをすべて答え，変わったあとの値を求めなさい。`,
          a: `${changed.map((c) => `${c}が ${cV(fb[nm.indexOf(c)])}`).join('，')} に変わる`, sp: 20, pts: 7,
          e: `【考え方】${xs[i]} 時間を ${ys[i]} 時間に直したデータを小さい順に並べ直し，5 つの値をもとの値とくらべる。\n正しいデータを小さい順に並べると ${cHkL(B.s)}\n5 つの値は，最小値 ${cV(fb[0])}，第 1 四分位数 ${cV(fb[1])}，中央値 ${cV(fb[2])}，第 3 四分位数 ${cV(fb[3])}，最大値 ${cV(fb[4])}\nもとのデータでは，${nm.map((n, k) => `${n} ${cV(fa[k])}`).join('，')}\nくらべると，変わるのは ${changed.map((c) => `${c}（${cV(fa[nm.indexOf(c)])} → ${cV(fb[nm.indexOf(c)])}）`).join('，')}\nよって ${changed.map((c) => `${c}が ${cV(fb[nm.indexOf(c)])}`).join('，')} に変わる` },
        { q: '正しいデータの四分位範囲を求めなさい。', a: `${cV(B.q3 - B.q1)} 時間`, sp: 10, pts: 4,
          e: `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数。正しいデータの値を使う。\n正しいデータの第 1 四分位数は ${cV(B.q1)}，第 3 四分位数は ${cV(B.q3)}\n$${cV(B.q3)}-${cV(B.q1)}=${cV(B.q3 - B.q1)}$ より ${cV(B.q3 - B.q1)} 時間` },
      ],
    };
  } });

