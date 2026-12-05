/* ================================================================
   x_kiso2_k2hakohige.js — 基礎がため 中2：データの分布（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   四分位数は教科書の方法：小さい順にならべ，中央値で前半・後半に分け（個数が奇数のときは中央値をのぞく），
   それぞれの中央値を第 1・第 3 四分位数とする。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'kiso2', SUB = 'hakohige';
  const KW = '基礎 補習 苦手 ステップ 穴うめ データの分布 箱ひげ図 ';
  const M = (s) => `$${s}$`;
  const lst = (a) => a.join(',\\ ');
  const srt = (d) => d.slice().sort((x, y) => x - y);
  const key = (d) => srt(d).join(',');
  /* 小さい順にならんだ配列の中央値 */
  const med = (s) => { const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
  const quart = (d) => {
    const s = srt(d), n = s.length, h = Math.floor(n / 2), L = s.slice(0, h), R = s.slice(n - h);
    return { s, n, h, L, R, min: s[0], max: s[n - 1], q1: med(L), q2: med(s), q3: med(R) };
  };
  /* 数 1 つにつき 1 つの小さい四角 */
  const bx = (n) => Array.from({ length: n }, () => '\\ana').join(',\\ ');
  const rng1 = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  /* ちがう値の n 個のデータ（並びはばらばら）。【例】のデータと同じにならないようにする */
  const draw = (r, n, lo, hi, ok, exs) => tryUntil(() => r.sample(rng1(lo, hi), n), (d) => (!ok || ok(d)) && !(exs || []).includes(key(d)), 1500);
  const midEven = (d) => { const s = srt(d), n = s.length; return n % 2 === 1 || (s[n / 2 - 1] + s[n / 2]) % 2 === 0; };
  /* 四分位数がすべて整数（2 つの平均が出てくるところはその和が偶数） */
  const allInt = (d) => { const q = quart(d); return Number.isInteger(q.q1) && Number.isInteger(q.q2) && Number.isInteger(q.q3); };
  /* 同じ問題が 1 つの大問に 2 回出ないように，作り直す */
  const T2 = (o) => {
    const g = o.gen;
    o.gen = (r) => tryUntil(() => g(r), (res) => new Set(res.items.map((i) => i.q)).size === res.items.length, 80);
    T(o);
  };
  const SHIAGE = 'しあげ　ここまでの問題をまぜて練習しましょう。';
  const mixed = (r, a) => r.shuffle(a);

  /* ---- 中央値の説明文（小さい順にならんだ配列 s） ---- */
  const medLine = (s) => {
    const k = s.length;
    return k % 2 ? `${k} 個（奇数）だから，$${(k + 1) / 2}$ 番目の $${s[(k - 1) / 2]}$ が中央値。`
      : `${k} 個（偶数）だから，$${k / 2}$ 番目の $${s[k / 2 - 1]}$ と $${k / 2 + 1}$ 番目の $${s[k / 2]}$ の平均。\n$(${s[k / 2 - 1]}+${s[k / 2]})\\div 2=${med(s)}$`;
  };
  const medThink = (s) => (s.length % 2 ? '小さい順にならべて，まん中の値をさがす。' : '小さい順にならべて，まん中の 2 つの値の平均を求める。');

  /* ================= ステップ 1・2：中央値 ================= */
  const mFillOdd = (d) => { const s = srt(d); chkEq(med(s), s[(s.length - 1) / 2], '中央値');
    return { q: `$${lst(d)}$ を小さい順に並べると\n$${bx(d.length)}$ だから，中央値は $\\ana$`, a: seq(lst(s), med(s)),
      e: `【考え方】${medThink(s)}\n小さい順に $${lst(s)}$\n${medLine(s)}`, sp: 2, pts: 2 }; };
  const mFillEven1 = (d) => { const s = srt(d), n = s.length;
    return { q: `$${lst(d)}$ を小さい順に並べると\n$${bx(n)}$ だから，中央値は $(${s[n / 2 - 1]}+${s[n / 2]})\\div 2=\\ana$`, a: seq(lst(s), med(s)),
      e: `【考え方】${medThink(s)}\n小さい順に $${lst(s)}$\n${medLine(s)}`, sp: 2, pts: 2 }; };
  const mFillEven2 = (d) => { const s = srt(d), n = s.length;
    return { q: `$${lst(d)}$ を小さい順に並べると\n$${bx(n)}$ だから，中央値は $(\\ana+\\ana)\\div 2=\\ana$`, a: seq(lst(s), s[n / 2 - 1], s[n / 2], med(s)),
      e: `【考え方】${medThink(s)}\n小さい順に $${lst(s)}$\n${medLine(s)}`, sp: 2, pts: 2 }; };
  const mPrac = (d) => { const s = srt(d);
    return { q: `次のデータの中央値を求めなさい。\n$${lst(d)}$`, a: M(med(s)),
      e: `【考え方】${medThink(s)}\n小さい順に $${lst(s)}$\n${medLine(s)}`, sp: 6, pts: 2 }; };

  T2({ id: 'kiso2_hakohige_med_odd', unit: U, sub: SUB, level: 1, kind: 'block', name: '中央値（データの個数が奇数）', kw: KW + '中央値 奇数 小さい順',
    gen(r) {
      const ex = ['2,4,5,7,9'];
      const mk = (n) => draw(r, n, 1, 30, null, ex);
      return {
        instr: head('中央値を求めましょう（データの個数が奇数のとき）。', 'データを小さい順にならべて，まん中の値が中央値。', '$7,\\ 2,\\ 9,\\ 5,\\ 4$ → 小さい順に $2,\\ 4,\\ 5,\\ 7,\\ 9$ だから，中央値は $5$'),
        grid: 2,
        items: [mFillOdd(mk(5)), mFillOdd(mk(7)), mPrac(mk(5)), mPrac(mk(7)), mPrac(mk(7)), mPrac(mk(9))],
      };
    } });

  T2({ id: 'kiso2_hakohige_med_even', unit: U, sub: SUB, level: 1, kind: 'block', name: '中央値（データの個数が偶数）', kw: KW + '中央値 偶数 平均',
    gen(r) {
      const ex = ['2,4,6,8'];
      const mk = (n, even) => draw(r, n, 1, 30, (d) => (even ? midEven(d) : !midEven(d)), ex);
      return {
        instr: head('中央値を求めましょう（データの個数が偶数のとき）。', 'データを小さい順にならべて，まん中の 2 つの値の平均が中央値。', '$6,\\ 2,\\ 8,\\ 4$ → $2,\\ 4,\\ 6,\\ 8$ だから $(4+6)\\div 2=5$\n$3$ と $4$ がまん中なら $(3+4)\\div 2=3.5$ のように，小数になることもある。'),
        grid: 2,
        items: [mFillEven1(mk(4, true)), mFillEven2(mk(6, true)), mPrac(mk(4, true)), mPrac(mk(6, true)), mPrac(mk(6, false)), mPrac(mk(8, true))],
      };
    } });

  T2({ id: 'kiso2_hakohige_shiage1', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（中央値）', kw: KW + '中央値',
    gen(r) {
      const ex = ['2,4,5,7,9', '2,4,6,8'];
      const items = mixed(r, [mPrac(draw(r, 5, 1, 30, null, ex)), mPrac(draw(r, 4, 1, 30, midEven, ex)), mPrac(draw(r, 7, 1, 30, null, ex)), mPrac(draw(r, 6, 1, 30, null, ex))]);
      return { instr: SHIAGE, grid: 2, items };
    } });

  /* ================= ステップ 3：前半と後半に分ける ================= */
  const split = (s) => { const n = s.length, h = Math.floor(n / 2); return { n, h, L: s.slice(0, h), R: s.slice(n - h), m: n % 2 ? s[h] : null }; };
  const sThink = (z) => (z.m === null ? `${z.n} 個（偶数）だから，半分の ${z.h} 個ずつに分ける。`
    : `${z.n} 個（奇数）だから，まん中（${(z.n + 1) / 2} 番目）の $${z.m}$ をのぞいて，${z.h} 個ずつに分ける。`);
  const sFill = (s) => { const z = split(s);
    return z.m === null
      ? { q: `$${lst(s)}$ → 前半 $${bx(z.h)}$，後半 $${bx(z.h)}$`, a: seq(lst(z.L), lst(z.R)),
        e: `【考え方】${sThink(z)}\n前半 $${lst(z.L)}$，後半 $${lst(z.R)}$`, sp: 2, pts: 2 }
      : { q: `$${lst(s)}$ → 前半 $${bx(z.h)}$，まん中の値 $\\ana$ はのぞく，後半 $${bx(z.h)}$`, a: seq(lst(z.L), z.m, lst(z.R)),
        e: `【考え方】${sThink(z)}\n前半 $${lst(z.L)}$，後半 $${lst(z.R)}$` , sp: 2, pts: 2 }; };
  const sPrac = (s) => { const z = split(s);
    return { q: `次のデータ（小さい順）を，前半と後半に分けなさい。\n$${lst(s)}$`,
      a: z.m === null ? `前半 $${lst(z.L)}$，後半 $${lst(z.R)}$` : `前半 $${lst(z.L)}$，後半 $${lst(z.R)}$（まん中の値 $${z.m}$ はのぞく）`,
      e: `【考え方】${sThink(z)}\n前半 $${lst(z.L)}$，後半 $${lst(z.R)}$`, sp: 6, pts: 2 }; };

  T2({ id: 'kiso2_hakohige_split', unit: U, sub: SUB, level: 1, kind: 'block', name: 'データを前半と後半に分ける', kw: KW + '前半 後半 分ける 四分位数',
    gen(r) {
      const ex = ['1,3,5,8,9,12', '2,4,6,7,9'];
      const mk = (n) => srt(draw(r, n, 1, 30, null, ex));
      return {
        instr: head('小さい順にならんだデータを，前半と後半に分けましょう。', '個数が偶数なら，半分ずつに分ける。個数が奇数なら，まん中の値をのぞいて，半分ずつに分ける。',
          '$1,\\ 3,\\ 5,\\ 8,\\ 9,\\ 12$ → 前半 $1,\\ 3,\\ 5$，後半 $8,\\ 9,\\ 12$\n$2,\\ 4,\\ 6,\\ 7,\\ 9$ → 前半 $2,\\ 4$，後半 $7,\\ 9$（まん中の値 $6$ はのぞく）'),
        grid: 2,
        items: [sFill(mk(6)), sFill(mk(7)), sPrac(mk(8)), sPrac(mk(7)), sPrac(mk(10)), sPrac(mk(9))],
      };
    } });

  /* ================= ステップ 4・5：四分位数 ================= */
  const qAns = (k) => `第 1 四分位数 $${k.q1}$，第 2 四分位数 $${k.q2}$，第 3 四分位数 $${k.q3}$`;
  /* 解説：s は小さい順の配列，raw はならべかえる前のデータ（あれば並べかえた行を足す） */
  const qExp = (s, raw) => { const k = quart(s), odd = s.length % 2 === 1;
    return `【考え方】前半と後半に分けて，それぞれの中央値を求める。\n${raw ? `小さい順に $${lst(s)}$\n` : ''}全体の中央値（第 2 四分位数）は，${medLine(s)}\n${odd ? 'この値をのぞいて，前半と後半に分ける。' : '前半と後半に分ける。'}\n前半 $${lst(k.L)}$ の中央値（第 1 四分位数）は，${medLine(k.L)}\n後半 $${lst(k.R)}$ の中央値（第 3 四分位数）は，${medLine(k.R)}\nよって ${qAns(k)}`; };
  const qPrac = (s, raw) => { const k = quart(s);
    return { q: `次のデータ${raw ? '' : '（小さい順）'}の四分位数を求めなさい。\n$${lst(raw || s)}$`, a: qAns(k), e: qExp(s, raw), sp: 8, pts: 2 }; };

  /* 偶数個：n = 6（前半・後半は 3 個）と n = 8（前半・後半は 4 個） */
  const q4Fill6 = (s) => { const k = quart(s);
    return { q: `$${lst(s)}$（小さい順）\n前半 $${lst(k.L)}$ の中央値 → 第 1 四分位数 $\\ana$\n全体の中央値 → 第 2 四分位数 $(${s[2]}+${s[3]})\\div 2=\\ana$\n後半 $${lst(k.R)}$ の中央値 → 第 3 四分位数 $\\ana$`,
      a: seq(k.q1, k.q2, k.q3), e: qExp(s), sp: 2, pts: 2 }; };
  const q4Fill8 = (s) => { const k = quart(s);
    return { q: `$${lst(s)}$（小さい順）\n前半 $${lst(k.L)}$ の中央値 → 第 1 四分位数 $(${s[1]}+${s[2]})\\div 2=\\ana$\n全体の中央値 → 第 2 四分位数 $(${s[3]}+${s[4]})\\div 2=\\ana$\n後半 $${lst(k.R)}$ の中央値 → 第 3 四分位数 $(${s[5]}+${s[6]})\\div 2=\\ana$`,
      a: seq(k.q1, k.q2, k.q3), e: qExp(s), sp: 2, pts: 2 }; };

  T2({ id: 'kiso2_hakohige_quart_even', unit: U, sub: SUB, level: 1, kind: 'block', name: '四分位数を求める（データの個数が偶数）', kw: KW + '四分位数 偶数 第1四分位数 第3四分位数',
    gen(r) {
      const ex = ['2,4,5,7,8,10'];
      const mk = (n, integ) => srt(draw(r, n, 1, 30, integ ? allInt : null, ex));
      return {
        instr: head('四分位数を求めましょう（データの個数が偶数のとき）。', '小さい順にならんだデータを，前半と後半に分ける。前半の中央値が第 1 四分位数，全体の中央値が第 2 四分位数，後半の中央値が第 3 四分位数。',
          '$2,\\ 4,\\ 5,\\ 7,\\ 8,\\ 10$ → 前半 $2,\\ 4,\\ 5$ の中央値 $4$，全体の中央値 $(5+7)\\div 2=6$，後半 $7,\\ 8,\\ 10$ の中央値 $8$\nだから 第 1 四分位数 $4$，第 2 四分位数 $6$，第 3 四分位数 $8$'),
        grid: 2,
        items: [q4Fill6(mk(6, true)), q4Fill8(mk(8, true)), qPrac(mk(6, true)), qPrac(mk(6, true)), qPrac(mk(8, true)), qPrac(mk(8, false))],
      };
    } });

  /* 奇数個：n = 7（前半・後半は 3 個）と n = 5（前半・後半は 2 個） */
  const q5Fill7 = (s) => { const k = quart(s);
    return { q: `$${lst(s)}$（小さい順）\n全体の中央値 → 第 2 四分位数 $\\ana$（この値はのぞく）\n前半 $${lst(k.L)}$ の中央値 → 第 1 四分位数 $\\ana$\n後半 $${lst(k.R)}$ の中央値 → 第 3 四分位数 $\\ana$`,
      a: seq(k.q2, k.q1, k.q3), e: qExp(s), sp: 2, pts: 2 }; };
  const q5Fill5 = (s) => { const k = quart(s);
    return { q: `$${lst(s)}$（小さい順）\n全体の中央値 → 第 2 四分位数 $\\ana$（この値はのぞく）\n前半 $${lst(k.L)}$ の中央値 → 第 1 四分位数 $(${s[0]}+${s[1]})\\div 2=\\ana$\n後半 $${lst(k.R)}$ の中央値 → 第 3 四分位数 $(${s[3]}+${s[4]})\\div 2=\\ana$`,
      a: seq(k.q2, k.q1, k.q3), e: qExp(s), sp: 2, pts: 2 }; };

  T2({ id: 'kiso2_hakohige_quart_odd', unit: U, sub: SUB, level: 1, kind: 'block', name: '四分位数を求める（データの個数が奇数）', kw: KW + '四分位数 奇数 中央値をのぞく',
    gen(r) {
      const ex = ['2,3,4,5,7,8,9'];
      const mk = (n, integ) => draw(r, n, 1, 30, integ ? allInt : null, ex);
      return {
        instr: head('四分位数を求めましょう（データの個数が奇数のとき）。', '小さい順にならべ，まん中の値（中央値）をのぞいて，前半と後半に分ける。そのあとは，個数が偶数のときと同じ。',
          '$7,\\ 2,\\ 9,\\ 4,\\ 5,\\ 8,\\ 3$ → $2,\\ 3,\\ 4,\\ 5,\\ 7,\\ 8,\\ 9$　中央値 $5$ はのぞく\n前半 $2,\\ 3,\\ 4$ の中央値 $3$，後半 $7,\\ 8,\\ 9$ の中央値 $8$ だから 第 1 四分位数 $3$，第 3 四分位数 $8$'),
        grid: 2,
        items: [q5Fill7(srt(mk(7, true))), q5Fill5(srt(mk(5, true))), qPrac(srt(mk(7, true))), qPrac(srt(mk(9, true))),
          (() => { const d = mk(7, true); return qPrac(srt(d), d); })(), (() => { const d = mk(9, false); return qPrac(srt(d), d); })()],
      };
    } });

  T2({ id: 'kiso2_hakohige_shiage2', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（前半・後半と四分位数）', kw: KW + '四分位数',
    gen(r) {
      const ex = ['1,3,5,8,9,12', '2,4,6,7,9', '2,4,5,7,8,10'];
      const mk = (n, integ) => srt(draw(r, n, 1, 30, integ ? allInt : null, ex));
      return { instr: SHIAGE, grid: 2, items: mixed(r, [sPrac(mk(8)), sPrac(mk(7)), qPrac(mk(6, true)), qPrac(mk(8, true))]) };
    } });

  T2({ id: 'kiso2_hakohige_shiage3', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（四分位数と範囲）', kw: KW + '四分位数 範囲 四分位範囲',
    gen(r) {
      const ex = ['2,4,5,7,8,10', '2,3,4,5,7,8,9', '2,4,5,7,8,10,14'];
      const mk = (n, integ) => srt(draw(r, n, 1, 30, integ ? allInt : null, ex));
      return { instr: SHIAGE, grid: 2, items: mixed(r, [qPrac(mk(7, true)), qPrac(mk(8, true)), rangePrac(mk(8, false)), iqrPrac(mk(9, false))]) };
    } });

  /* ================= ステップ 6：範囲と四分位範囲 ================= */
  const rangeFill = (s) => { const k = quart(s);
    return { q: `$${lst(s)}$ の範囲は $\\ana-\\ana=\\ana$`, a: seq(k.max, k.min, k.max - k.min),
      e: `【考え方】範囲＝最大値−最小値。小さい順にならんでいるから，最小値は左はし，最大値は右はし。\n最大値は $${k.max}$，最小値は $${k.min}$ だから $${k.max}-${k.min}=${k.max - k.min}$`, sp: 2, pts: 2 }; };
  const iqrQ = (s) => { const k = quart(s); return `$${lst(s)}$\n第 1 四分位数は $${k.q1}$，第 3 四分位数は $${k.q3}$`; };
  const iqrE = (s) => { const k = quart(s);
    return `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数。\n第 3 四分位数は $${k.q3}$，第 1 四分位数は $${k.q1}$ だから $${k.q3}-${k.q1}=${k.q3 - k.q1}$`; };
  const iqrFill = (s) => { const k = quart(s);
    return { q: `${iqrQ(s)}\nのとき，四分位範囲は $\\ana-\\ana=\\ana$`, a: seq(k.q3, k.q1, k.q3 - k.q1), e: iqrE(s), sp: 2, pts: 2 }; };
  const rangePrac = (s) => { const k = quart(s);
    return { q: `次のデータ（小さい順）の範囲を求めなさい。\n$${lst(s)}$`, a: M(k.max - k.min),
      e: `【考え方】範囲＝最大値−最小値。小さい順にならんでいるから，最小値は左はし，最大値は右はし。\n最大値は $${k.max}$，最小値は $${k.min}$ だから $${k.max}-${k.min}=${k.max - k.min}$`, sp: 6, pts: 2 }; };
  const iqrPrac = (s) => { const k = quart(s);
    return { q: `次のデータ（小さい順）の四分位範囲を求めなさい。\n${iqrQ(s)}`, a: M(k.q3 - k.q1), e: iqrE(s), sp: 8, pts: 2 }; };

  T2({ id: 'kiso2_hakohige_range_iqr', unit: U, sub: SUB, level: 1, kind: 'block', name: '範囲と四分位範囲', kw: KW + '範囲 四分位範囲 最大値 最小値',
    gen(r) {
      const ex = ['2,4,5,7,8,10,14'];
      const mk = (n) => srt(draw(r, n, 1, 40, null, ex));
      return {
        instr: head('範囲と四分位範囲を求めましょう。', '範囲＝最大値−最小値　　四分位範囲＝第 3 四分位数−第 1 四分位数',
          '$2,\\ 4,\\ 5,\\ 7,\\ 8,\\ 10,\\ 14$（第 1 四分位数 $4$，第 3 四分位数 $10$）\n範囲は $14-2=12$　四分位範囲は $10-4=6$'),
        grid: 2,
        items: [rangeFill(mk(7)), iqrFill(mk(8)), rangePrac(mk(8)), iqrPrac(mk(9)), rangePrac(mk(10)), iqrPrac(mk(10))],
      };
    } });

  /* ================= ステップ 7〜9：箱ひげ図 ================= */
  const CX = [
    { t: '小テスト（50 点満点）の得点', u: '点' },
    { t: '通学にかかる時間', u: '分' },
    { t: '反復横とびの回数', u: '回' },
  ];
  const GR = rng1(1, 10).map((v) => v * 5);
  const NM = ['1 組', '2 組', '3 組'];
  const ST = ['最小値', '第 1 四分位数', '中央値', '第 3 四分位数', '最大値'];
  const WH = ['ひげの左はし', '箱の左はし', '箱の中の線', '箱の右はし', 'ひげの右はし'];
  /* 目もりの数（5 の倍数）で 5 つの値をもつ箱ひげ図の行 */
  const mkRows = (r, k, ok) => tryUntil(() => Array.from({ length: k }, () => srt(r.sample(GR, 5))),
    (rs) => new Set(rs.map((v) => v.join())).size === k && (!ok || ok(rs)), 800);
  const boxFig = (rows, cx) => ({ t: 'boxplot', p: { min: 0, max: 50, step: 5, lstep: 5, rows: rows.map((v, i) => ({ l: NM[i], v })), xl: `（${cx.u}）` }, al: 'c' });
  const rg = (v) => v[4] - v[0], iq = (v) => v[3] - v[1];
  const FIGHEAD = (cx) => `箱ひげ図（${cx.t}）から，値を読みとりましょう。`;

  /* ステップ 7：5 つの値を読む */
  const rdFill1 = (rows, cx, i) => { const v = rows[i];
    return { q: `${NM[i]}の最小値は $\\ana$ ${cx.u}，最大値は $\\ana$ ${cx.u}`, a: seq(v[0], v[4]),
      e: `【考え方】ひげの左はしの目もりが最小値，ひげの右はしの目もりが最大値。\n${NM[i]}の左はしは $${v[0]}$，右はしは $${v[4]}$\nよって 最小値 $${v[0]}$ ${cx.u}，最大値 $${v[4]}$ ${cx.u}`, sp: 2, pts: 2 }; };
  const rdFill2 = (rows, cx, i) => { const v = rows[i];
    return { q: `${NM[i]}の第 1 四分位数は $\\ana$ ${cx.u}，第 3 四分位数は $\\ana$ ${cx.u}`, a: seq(v[1], v[3]),
      e: `【考え方】箱の左はしの目もりが第 1 四分位数，箱の右はしの目もりが第 3 四分位数。\n${NM[i]}の箱の左はしは $${v[1]}$，右はしは $${v[3]}$\nよって 第 1 四分位数 $${v[1]}$ ${cx.u}，第 3 四分位数 $${v[3]}$ ${cx.u}`, sp: 2, pts: 2 }; };
  const rdPrac = (rows, cx, i, s) => { const v = rows[i];
    return { q: `${NM[i]}の${ST[s]}を答えなさい。`, a: `$${v[s]}$ ${cx.u}`,
      e: `【考え方】${WH[s]}の目もりを読む。\n${NM[i]}の${WH[s]}の目もりは $${v[s]}$\nよって ${ST[s]}は $${v[s]}$ ${cx.u}`, sp: 6, pts: 2 }; };
  /* (行, 値) の組から，【穴うめ】で使うものをのぞいて 4 つ（中央値を 1 つふくむ） */
  const rdPicks = (r, fills) => {
    const all = []; for (let i = 0; i < 3; i++) for (let s = 0; s < 5; s++) all.push([i, s]);
    const rest = all.filter(([i, s]) => !fills.some(([a, b]) => a === i && b === s));
    return tryUntil(() => r.sample(rest, 4), (p) => p.some(([, s]) => s === 2) && new Set(p.map(([, s]) => s)).size >= 3, 200);
  };

  const readBlock = (r, shiage) => {
    const cx = r.pick(CX), rows = mkRows(r, 3, (rs) => rs.every((v) => iq(v) >= 10));
    const a = r.int(0, 2), b = (a + r.int(1, 2)) % 3;
    const picks = rdPicks(r, [[a, 0], [a, 4], [b, 1], [b, 3]]);
    if (shiage) {
      /* しあげ：読みとりと範囲・四分位範囲をまぜる */
      const pk = rdPicks(r, []).slice(0, 2), rest = [];
      for (let i = 0; i < 3; i++) { rest.push([i, 'r']); rest.push([i, 'q']); }
      const rr = r.sample(rest, 2);
      return { instr: SHIAGE, grid: 2, fig: boxFig(rows, cx),
        items: mixed(r, pk.map(([i, s]) => rdPrac(rows, cx, i, s)).concat(rr.map(([i, k]) => (k === 'r' ? rgPrac(rows, cx, i) : iqPrac(rows, cx, i))))) };
    }
    return {
      instr: head(FIGHEAD(cx), 'ひげの左はしが最小値，箱の左はしが第 1 四分位数，箱の中の線が中央値，\n箱の右はしが第 3 四分位数，ひげの右はしが最大値。',
        'ひげの左はしの目もりが $10$ → 最小値は $10$　　箱の中の線の目もりが $30$ → 中央値は $30$\n箱の右はしの目もりが $35$ → 第 3 四分位数は $35$'),
      grid: 2, fig: boxFig(rows, cx),
      items: [rdFill1(rows, cx, a), rdFill2(rows, cx, b)].concat(picks.map(([i, s]) => rdPrac(rows, cx, i, s))),
    };
  };

  /* ステップ 8：範囲と四分位範囲を図から求める */
  const rgFill = (rows, cx, i) => { const v = rows[i];
    return { q: `${NM[i]}の範囲は $\\ana-\\ana=\\ana$ ${cx.u}`, a: seq(v[4], v[0], rg(v)),
      e: `【考え方】範囲＝最大値−最小値。ひげの右はしと左はしの目もりを読む。\n${NM[i]}の最大値は $${v[4]}$，最小値は $${v[0]}$ だから $${v[4]}-${v[0]}=${rg(v)}$（${cx.u}）`, sp: 2, pts: 2 }; };
  const iqFill = (rows, cx, i) => { const v = rows[i];
    return { q: `${NM[i]}の四分位範囲は $\\ana-\\ana=\\ana$ ${cx.u}`, a: seq(v[3], v[1], iq(v)),
      e: `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数。箱の右はしと左はしの目もりを読む。\n${NM[i]}の第 3 四分位数は $${v[3]}$，第 1 四分位数は $${v[1]}$ だから $${v[3]}-${v[1]}=${iq(v)}$（${cx.u}）`, sp: 2, pts: 2 }; };
  const rgPrac = (rows, cx, i) => { const v = rows[i];
    return { q: `${NM[i]}の範囲を求めなさい。`, a: `$${rg(v)}$ ${cx.u}`,
      e: `【考え方】範囲＝最大値−最小値。ひげの右はしと左はしの目もりを読む。\n${NM[i]}の最大値は $${v[4]}$，最小値は $${v[0]}$ だから $${v[4]}-${v[0]}=${rg(v)}$（${cx.u}）`, sp: 6, pts: 2 }; };
  const iqPrac = (rows, cx, i) => { const v = rows[i];
    return { q: `${NM[i]}の四分位範囲を求めなさい。`, a: `$${iq(v)}$ ${cx.u}`,
      e: `【考え方】四分位範囲＝第 3 四分位数−第 1 四分位数。箱の右はしと左はしの目もりを読む。\n${NM[i]}の第 3 四分位数は $${v[3]}$，第 1 四分位数は $${v[1]}$ だから $${v[3]}-${v[1]}=${iq(v)}$（${cx.u}）`, sp: 6, pts: 2 }; };

  T2({ id: 'kiso2_hakohige_read', unit: U, sub: SUB, level: 1, kind: 'block', name: '箱ひげ図を読む（最小値・四分位数・中央値・最大値）', kw: KW + '箱ひげ図 読む 最小値 最大値 中央値',
    gen(r) { return readBlock(r, false); } });

  T2({ id: 'kiso2_hakohige_read_range', unit: U, sub: SUB, level: 1, kind: 'block', name: '箱ひげ図から範囲と四分位範囲を求める', kw: KW + '箱ひげ図 範囲 四分位範囲',
    gen(r) {
      const cx = r.pick(CX), rows = mkRows(r, 3, (rs) => rs.every((v) => iq(v) >= 10));
      const a = r.int(0, 2), b = (a + r.int(1, 2)) % 3;
      const rest = [];
      for (let i = 0; i < 3; i++) for (const k of ['r', 'q']) if (!((i === a && k === 'r') || (i === b && k === 'q'))) rest.push([i, k]);
      return {
        instr: head(`箱ひげ図（${cx.t}）から，範囲と四分位範囲を求めましょう。`, '範囲＝最大値−最小値（ひげ全体の長さ）\n四分位範囲＝第 3 四分位数−第 1 四分位数（箱の長さ）',
          '最小値 $10$，第 1 四分位数 $20$，第 3 四分位数 $35$，最大値 $45$ → 範囲 $45-10=35$，四分位範囲 $35-20=15$'),
        grid: 2, fig: boxFig(rows, cx),
        items: [rgFill(rows, cx, a), iqFill(rows, cx, b)].concat(r.shuffle(rest).map(([i, k]) => (k === 'r' ? rgPrac(rows, cx, i) : iqPrac(rows, cx, i)))),
      };
    } });

  T2({ id: 'kiso2_hakohige_shiage4', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（箱ひげ図を読む）', kw: KW + '箱ひげ図',
    gen(r) { return readBlock(r, true); } });

  /* ステップ 9：2 つの箱ひげ図をくらべる */
  const CMP = [
    { s: '中央値', f: (v) => v[2], big: true }, { s: '範囲', f: rg, big: true }, { s: '四分位範囲', f: iq, big: true },
    { s: '最大値', f: (v) => v[4], big: true }, { s: '最小値', f: (v) => v[0], big: false }, { s: '範囲', f: rg, big: false },
    { s: '四分位範囲', f: iq, big: false }, { s: '中央値', f: (v) => v[2], big: false },
  ];
  const cmpWhat = (c) => {
    const how = { 中央値: '箱の中の線の目もり', 範囲: '最大値−最小値', 四分位範囲: '第 3 四分位数−第 1 四分位数（箱の長さ）', 最大値: 'ひげの右はしの目もり', 最小値: 'ひげの左はしの目もり' };
    return how[c.s];
  };
  const cmpVals = (rows, c) => {
    const v = rows.map(c.f);
    if (c.s === '範囲') return `1 組 $${rows[0][4]}-${rows[0][0]}=${v[0]}$，2 組 $${rows[1][4]}-${rows[1][0]}=${v[1]}$`;
    if (c.s === '四分位範囲') return `1 組 $${rows[0][3]}-${rows[0][1]}=${v[0]}$，2 組 $${rows[1][3]}-${rows[1][1]}=${v[1]}$`;
    return `1 組 $${v[0]}$，2 組 $${v[1]}$`;
  };
  const cmpWho = (rows, c) => { const v = rows.map(c.f); return (c.big ? v[0] > v[1] : v[0] < v[1]) ? 1 : 2; };
  const cmpPrac = (rows, c) => { const w = cmpWho(rows, c);
    return { q: `${c.s}が${c.big ? '大きい' : '小さい'}のは，1 組と 2 組のどちらですか。`, a: `${w} 組`,
      e: `【考え方】${c.s}は，${cmpWhat(c)}。1 組と 2 組の値を読んで，くらべる。\n${cmpVals(rows, c)}\nよって ${c.s}が${c.big ? '大きい' : '小さい'}のは ${w} 組`, sp: 6, pts: 2 }; };
  const cmpFillMed = (rows, cx) => { const w = cmpWho(rows, CMP[0]);
    return { q: `1 組の中央値は $\\ana$ ${cx.u}，2 組の中央値は $\\ana$ ${cx.u}\nだから，中央値が大きいのは $\\ana$ 組`, a: seq(rows[0][2], rows[1][2], w),
      e: `【考え方】箱の中の線の目もりが中央値。1 組と 2 組の線の目もりを読んでくらべる。\n1 組は $${rows[0][2]}$，2 組は $${rows[1][2]}$\nよって 中央値が大きいのは ${w} 組`, sp: 2, pts: 2 }; };
  const cmpFillRg = (rows, cx) => { const w = cmpWho(rows, CMP[1]), [x, y] = rows;
    return { q: `1 組の範囲は $\\ana-\\ana=\\ana$ ${cx.u}\n2 組の範囲は $\\ana-\\ana=\\ana$ ${cx.u}\nだから，範囲が大きいのは $\\ana$ 組`, a: seq(x[4], x[0], rg(x), y[4], y[0], rg(y), w),
      e: `【考え方】範囲＝最大値−最小値。1 組と 2 組の範囲を求めてくらべる。\n1 組は $${x[4]}-${x[0]}=${rg(x)}$，2 組は $${y[4]}-${y[0]}=${rg(y)}$（${cx.u}）\nよって 範囲が大きいのは ${w} 組`, sp: 2, pts: 2 }; };
  const cmpRows = (r) => mkRows(r, 2, (rs) => CMP.every((c) => c.f(rs[0]) !== c.f(rs[1])) && rs.every((v) => iq(v) >= 10));

  T2({ id: 'kiso2_hakohige_compare', unit: U, sub: SUB, level: 1, kind: 'block', name: '2 つの箱ひげ図をくらべる', kw: KW + '箱ひげ図 くらべる 比較 中央値 範囲 四分位範囲',
    gen(r) {
      const cx = r.pick(CX), rows = cmpRows(r);
      const picks = tryUntil(() => r.sample(CMP.slice(2), 4), (p) => p.some((c) => c.s === '四分位範囲'), 200);
      return {
        instr: head(`箱ひげ図（${cx.t}）を見て，1 組と 2 組をくらべましょう。`, 'くらべたい値（中央値・範囲・四分位範囲など）を，それぞれ読みとって，数をくらべる。',
          '1 組の中央値が $20$，2 組の中央値が $25$ → 中央値が大きいのは 2 組'),
        grid: 2, fig: boxFig(rows, cx),
        items: [cmpFillMed(rows, cx), cmpFillRg(rows, cx)].concat(picks.map((c) => cmpPrac(rows, c))),
      };
    } });

  /* ================= ステップ 10：ヒストグラムと箱ひげ図 ================= */
  const EDG = [50, 60, 70, 80, 90, 100];
  const clsTx = (i) => `$${EDG[i]}$ 点以上 $${EDG[i + 1]}$ 点未満`;
  const clsPlain = (i) => `${EDG[i]} 点以上 ${EDG[i + 1]} 点未満`;
  const clsOf = (x) => Math.min(4, Math.floor((x - 50) / 10));
  const histBlock = (r) => {
    const z = tryUntil(() => { const f = Array.from({ length: 5 }, () => r.int(1, 9)); return { f, N: f.reduce((a, b) => a + b, 0) }; },
      (o) => o.N % 2 === 1 && o.N >= 17 && o.N <= 31 && o.f.join() !== '2,5,7,4,3' && new Set(o.f).size >= 4, 500);
    const { f, N } = z, m = (N + 1) / 2, cum = f.map((_, i) => f.slice(0, i + 1).reduce((a, b) => a + b, 0)), cs = cum.findIndex((c) => c >= m);
    /* 度数から作ったデータ（階級の境目の値は使わない） */
    const data = []; f.forEach((c, i) => { for (let k = 0; k < c; k++) data.push(EDG[i] + 1 + Math.floor(((k + 0.5) / c) * 8.99)); });
    const k5 = quart(data), five = [k5.min, k5.q1, k5.q2, k5.q3, k5.max];
    chkEq(clsOf(five[2]), cs, '中央値の階級');
    chkEq(data.length, N, '度数の合計');
    const dec = () => tryUntil(() => {
      const c = r.pick([0, 1, 2, 3, 4].filter((i) => i !== cs)), x = EDG[c] + r.int(1, 9);
      return [five[0], Math.floor((five[0] + x) / 2), x, Math.ceil((x + five[4]) / 2), five[4]];
    }, (v) => v[0] < v[1] && v[1] < v[2] && v[2] < v[3] && v[3] < v[4] && clsOf(v[2]) !== cs, 300);
    const d1 = dec(), d2 = tryUntil(dec, (v) => v[2] !== d1[2], 100);
    const order = r.shuffle([five, d1, d2]), LB = ['ア', 'イ', 'ウ'], ans = LB[order.indexOf(five)];
    const cumTx = cum.map((c, i) => (i ? `${cum[i - 1]}+${f[i]}=${c}` : String(f[0]))).join(',\\ ');
    const box = { t: 'boxplot', p: { min: 50, max: 100, step: 5, lstep: 10, rows: order.map((v, i) => ({ l: LB[i], v })), xl: '（点）' }, al: 'c', sc: 0.8 };
    const why = order.map((v, i) => `${LB[i]}の中央値は $${v[2]}$ 点で，${clsPlain(clsOf(v[2]))}の階級`).join('，');
    return {
      instr: head('右のヒストグラムは，ある学級の数学のテストの得点を表したものです。中央値がふくまれる階級を調べましょう。',
        '度数の合計が奇数のとき，中央値は，小さい方から（合計＋1）÷ 2 番目の値。累積度数で，その番目がふくまれる階級をさがす。',
        '度数が $2,\\ 5,\\ 7,\\ 4,\\ 3$（合計 $21$）→ 中央値は $(21+1)\\div 2=11$ 番目\n累積度数は $2,\\ 7,\\ 14,\\ 18,\\ 21$ だから，$11$ 番目をふくむのは 3 番目の階級'),
      grid: 1, fig: { t: 'hist', p: { edges: EDG, freq: f, xl: '（点）', yl: '（人）' }, sc: 0.85 },
      items: [
        { q: `度数の合計は $\\ana$ 人。中央値は，小さい方から $(\\ana+1)\\div 2=\\ana$ 番目の値`, a: seq(N, N, m),
          e: `【考え方】度数を全部たして人数を求め，（合計＋1）÷ 2 で何番目かを求める。\n度数は $${f.join(',\\ ')}$ だから，合計は $${f.join('+')}=${N}$（人）\n中央値は $(${N}+1)\\div 2=${m}$ 番目の値`, sp: 2, pts: 2 },
        { q: `累積度数は，左の階級から順に $\\ana,\\ \\ana,\\ \\ana,\\ \\ana,\\ \\ana$（人）`, a: seq(lst(cum)),
          e: `【考え方】累積度数は，左の階級から順に，度数をたしていった合計。\n$${cumTx}$（人）`, sp: 2, pts: 2 },
        { q: `中央値が ${m} 番目の値のとき，中央値がふくまれる階級は，何点以上何点未満ですか。`, a: clsPlain(cs),
          e: `【考え方】累積度数が ${m} 以上になる，いちばん左の階級をさがす。\n累積度数は $${lst(cum)}$ で，${m} 以上になるのは ${cs + 1} 番目の階級\nよって ${clsPlain(cs)}`, sp: 6, pts: 2 },
        { q: `中央値が，上で求めた階級に入っている箱ひげ図を，ア〜ウから選びなさい。`, a: ans, fig: box,
          e: `【考え方】箱の中の線（中央値）が，求めた階級 ${clsPlain(cs)} の中にある箱ひげ図をさがす。\n${why}\nよって ${ans}`, sp: 6, pts: 2 },
      ],
    };
  };
  T2({ id: 'kiso2_hakohige_hist', unit: U, sub: SUB, level: 1, kind: 'block', name: 'ヒストグラムと箱ひげ図（中央値のある階級）', kw: KW + 'ヒストグラム 箱ひげ図 中央値 累積度数 階級',
    gen(r) { return histBlock(r); } });

  T2({ id: 'kiso2_hakohige_shiage5', unit: U, sub: SUB, level: 1, kind: 'block', name: 'しあげ（箱ひげ図のくらべ方）', kw: KW + '箱ひげ図 くらべる',
    gen(r) {
      const cx = r.pick(CX), rows = cmpRows(r);
      const picks = tryUntil(() => r.sample(CMP, 4), (p) => new Set(p.map((c) => c.s + c.big)).size === 4 && p.filter((c) => c.s === '四分位範囲').length <= 1, 200);
      return { instr: SHIAGE, grid: 2, fig: boxFig(rows, cx), items: picks.map((c) => cmpPrac(rows, c)) };
    } });
})();
