/* ================================================================
   中1　資料の活用（データの分析と活用）— 追加の問題（基本・標準・応用・入試）
   すべてオリジナル。データ（または度数）を乱数で作り，そこから答えを計算する。
   代表値・階級・累積度数などは，2 通りの方法（並べかえ／数え上げ，割り算／足し上げ など）で求めて照らし合わせ，
   合わなければ例外にする（tryUntil が作り直す）。四分位数・箱ひげ図（中2）は使わない。
   ================================================================ */
(() => {
  'use strict';
  const U = 'shiryo', Q = '次の問いに答えなさい。';

  /* ---- もとからある大問の，小問ごとの難しさ ---- */
  setLvs('shiryo_hist_read', [1, 2, 2, 1]);
  setLvs('shiryo_ex_two_class', [2, 3, 1]);
  setLvs('shiryo_ex_cumrel', [2, 2, 3]);
  setLvs('shiryo_ex_unknown', [3, 2, 3]);
  setLvs('shiryo_ex_join', [1, 3, 2]);
  setLvs('shiryo_ex_bins', [2, 2, 2]);
  setLvs('shiryo_ex_missing2', [1, 4, 2]);
  setLvs('shiryo_ex_claims', [3]);
  setLvs('shiryo_ex_cap_game', [2, 3, 2]);

  /* ---------------- 小さな道具 ---------------- */
  const sum = (a) => a.reduce((s, v) => s + v, 0);
  const seq = (a, b) => { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; };
  const dz = (f) => { const s = decStr(F(f)); if (s === null) throw new Error('有限小数にならない'); return s; };
  const d2 = (f) => { const x = F(f); if (!x.mul(100).isInt) throw new Error('小数第 2 位までにならない'); const s = (x.n * 100 / x.d).toFixed(0), neg = s[0] === '-', t = (neg ? s.slice(1) : s).padStart(3, '0'); return (neg ? '-' : '') + t.slice(0, -2) + '.' + t.slice(-2); };
  /* 小数第 2 位までの文字列を分数に戻す（d2 の逆。検算用） */
  const fromD = (s) => { const [i, d = ''] = String(s).split('.'); return F(parseInt(i + d.padEnd(2, '0'), 10), 100); };
  const isLat = (u) => /^[A-Za-z]/.test(u);
  const uT = (v, u) => `${v} ${u}` + (isLat(u) ? ' ' : '');          /* 「以上」「未満」「の」の前（25 m 以上） */
  const nmS = (t) => (/^[0-9]/.test(t) ? ' ' : '') + t;
  const edgesOf = (st, w, nc) => seq(0, nc).map((i) => st + i * w);
  const C = (c, k) => `${uT(c.e[k], c.u)}以上 ${uT(c.e[k + 1], c.u)}未満`;   /* 文の中の階級 */
  const CR = (c, k) => `${c.e[k]}以上\n${c.e[k + 1]}未満`;                   /* 表の中の階級（横向きの表なので 2 行に分ける） */
  const midF = (c, k) => F(2 * c.e[k] + c.w, 2);
  const posT = (N) => (N % 2 ? `${(N + 1) / 2} 番目` : `${N / 2} 番目と ${N / 2 + 1} 番目`);
  const L4 = ['ア', 'イ', 'ウ', 'エ', 'オ'];
  /* 解説用：度数をたしていって，ある順位が入る階級を説明する文（k：その階級の番号） */
  const inCls = (c, f, k, pt) => {
    const cm = []; f.forEach((v, i) => cm.push((i ? cm[i - 1] : 0) + v));
    return `度数を小さい階級から順にたすと ${cm.slice(0, k + 1).join('，')} 人。${k > 0 ? `${cm[k - 1]} 人目までは前の階級で，${cm[k]} 人目までがこの階級だから，` : `${cm[k]} 人目までがこの階級だから，`}${pt}は ${C(c, k)}の階級に入る。`;
  };

  /* ---------------- 代表値（2 通りの求め方） ---------------- */
  function statsA(xs) {
    const s = xs.slice().sort((a, b) => a - b), n = s.length;
    const med = n % 2 ? F(s[(n - 1) / 2]) : F(s[n / 2 - 1] + s[n / 2], 2);
    const c = new Map(); xs.forEach((v) => c.set(v, (c.get(v) || 0) + 1));
    const mx = Math.max(...c.values());
    return { n, s, mean: F(sum(xs), n), med, modes: [...c.keys()].filter((k) => c.get(k) === mx).sort((a, b) => a - b), mxc: mx, range: Math.max(...xs) - Math.min(...xs) };
  }
  function statsB(xs) {
    const n = xs.length;
    let mean = F(0); xs.forEach((v) => { mean = mean.add(F(v, n)); });
    /* 小さい方から k 番目の値：「その値以下の個数が k 以上」になる最小の値（並べかえずに数える） */
    const at = (k) => { let best = null; xs.forEach((v) => { if (xs.filter((x) => x <= v).length >= k && (best === null || v < best)) best = v; }); return best; };
    const med = n % 2 ? F(at((n + 1) / 2)) : F(at(n / 2) + at(n / 2 + 1), 2);
    const s = xs.slice().sort((a, b) => a - b), runs = [];
    for (let i = 0; i < n;) { let j = i; while (j < n && s[j] === s[i]) j++; runs.push([s[i], j - i]); i = j; }
    const mx = Math.max(...runs.map((q) => q[1]));
    let lo = xs[0], hi = xs[0]; xs.forEach((v) => { if (v < lo) lo = v; if (v > hi) hi = v; });
    return { mean, med, modes: runs.filter((q) => q[1] === mx).map((q) => q[0]), range: hi - lo };
  }
  function ST(xs) {
    if (!xs.length || xs.some((v) => !Number.isInteger(v))) throw new Error('データがおかしい');
    const a = statsA(xs), b = statsB(xs);
    chkEq(a.mean, b.mean, '平均値'); chkEq(a.med, b.med, '中央値');
    if (a.modes.join() !== b.modes.join()) throw new Error('検算NG 最頻値');
    if (a.range !== b.range) throw new Error('検算NG 範囲');
    return a;
  }

  /* ---------------- 度数分布（2 通りの求め方） ---------------- */
  const clsA = (c, v) => Math.floor((v - c.st) / c.w);
  const clsB = (c, v) => c.e.findIndex((e, i) => i < c.nc && e <= v && v < c.e[i + 1]);
  function tally(c, xs) {
    const f = Array(c.nc).fill(0);
    xs.forEach((v) => { const a = clsA(c, v), b = clsB(c, v); if (a !== b || a < 0 || a >= c.nc) throw new Error('検算NG 階級'); f[a]++; });
    const g = seq(0, c.nc - 1).map((k) => xs.filter((v) => c.e[k] <= v && v < c.e[k + 1]).length);
    if (f.join() !== g.join() || sum(f) !== xs.length) throw new Error('検算NG 度数');
    return f;
  }
  const expand = (f) => { const L = []; f.forEach((v, k) => { for (let t = 0; t < v; t++) L.push(k); }); return L; };
  const modeClsA = (f) => { const m = Math.max(...f); return f.filter((v) => v === m).length === 1 ? f.indexOf(m) : -1; };
  const modeClsB = (f) => { const o = seq(0, f.length - 1).sort((i, j) => f[j] - f[i] || i - j); return f[o[0]] > f[o[1]] ? o[0] : -1; };
  const modeCls = (f) => { const a = modeClsA(f), b = modeClsB(f); if (a !== b) throw new Error('検算NG 最頻値の階級'); return a; };
  /* 中央値がふくまれる階級（偶数個で，まん中の 2 つが別の階級なら -1） */
  function medClsA(f) {
    const N = sum(f), rk = N % 2 ? [(N + 1) / 2] : [N / 2, N / 2 + 1];
    const at = (p) => { let cum = 0; for (let k = 0; k < f.length; k++) { cum += f[k]; if (cum >= p) return k; } return -1; };
    const ks = rk.map(at); return ks.every((k) => k === ks[0]) ? ks[0] : -1;
  }
  function medClsB(f) { const L = expand(f), n = L.length; if (n % 2) return L[(n - 1) / 2]; return L[n / 2 - 1] === L[n / 2] ? L[n / 2] : -1; }
  const medCls = (f) => { const a = medClsA(f), b = medClsB(f); if (a !== b) throw new Error('検算NG 中央値の階級'); return a; };
  const cumOf = (f) => { const a = []; f.forEach((v, i) => a.push((i ? a[i - 1] : 0) + v)); const L = expand(f); a.forEach((v, i) => { if (L.filter((k) => k <= i).length !== v) throw new Error('検算NG 累積度数'); }); return a; };

  /* 合計 N を nc 個の階級に（山が 1 つ・最頻の階級は 1 つ） */
  function mkFreq(r, N, nc, o = {}) {
    return tryUntil(() => {
      const p = o.pk !== undefined ? o.pk : (nc - 1) / 2 + (r() - 0.5) * 1.6;
      const base = seq(0, nc - 1).map((i) => Math.max(0.35, 3 - Math.abs(i - p) * 1.1 + r() * 1.5));
      const s = sum(base), f = base.map((v) => Math.max(1, Math.round((N * v) / s)));
      let d = N - sum(f), g = 0;
      while (d !== 0 && g++ < 80) { const i = r.int(0, nc - 1); if (d > 0) { f[i]++; d--; } else if (f[i] > 1) { f[i]--; d++; } }
      return f;
    }, (f) => sum(f) === N && f.every((v) => v >= 1) && modeClsA(f) >= 0 && Math.max(...f) <= N * 0.4 && (!o.ok || o.ok(f)), 3000);
  }
  /* lo 以上 hi 以下の整数のデータ（まん中に集まる） */
  const rawData = (r, n, lo, hi) => seq(1, n).map(() => Math.min(hi, Math.max(lo, Math.round(lo - 0.5 + (hi - lo + 1) * (r() + r()) / 2))));

  /* 場面（整数のデータ）。opt は [最初の階級の下端, 階級の幅, 階級の数] の候補。big は「大きいほど…」の言い方 */
  const CC = [
    { nm: 'ハンドボール投げの記録', u: 'm', rw: '記録', big: '記録がよい', opt: [[5, 5, 6], [10, 5, 5], [8, 4, 6]] },
    { nm: '握力の記録', u: 'kg', rw: '記録', big: '記録がよい', opt: [[10, 5, 6], [15, 5, 5], [14, 4, 6]] },
    { nm: '身長', u: 'cm', rw: '身長', big: '身長が高い', opt: [[135, 5, 6], [140, 5, 6], [145, 5, 5]] },
    { nm: '数学のテストの得点', u: '点', rw: '得点', big: '得点が高い', opt: [[30, 10, 6], [40, 10, 5]] },
    { nm: '通学時間', u: '分', rw: '通学時間', opt: [[0, 5, 6], [0, 10, 5]] },
    { nm: '1 日の家庭学習の時間', u: '分', rw: '家庭学習の時間', opt: [[0, 20, 6], [0, 30, 5]] },
  ];
  const pickC = (r, list) => { const x = r.pick(list || CC), [st, w, nc] = r.pick(x.opt); return Object.assign({}, x, { st, w, nc, e: edgesOf(st, w, nc) }); };
  const hist = (c, f, o) => ({ t: 'hist', p: Object.assign({ edges: c.e, freq: f, xl: `（${c.u}）`, yl: '（人）' }, o || {}), sc: 0.72 });
  const who = (N) => `ある中学校の 1 年生 ${N} 人`;
  /* 表を横向きにする（階級を横に並べる。紙面の高さを節約する） */
  const tr = (rows) => rows[0].map((_, j) => rows.map((r) => r[j]));

  /* ================================================================
     基本
     ================================================================ */

  /* ---- 階級の幅・どの階級に入るか・度数 ---- */
  T({ id: 'shiryo_x_class_read', unit: U, sub: 'dosu', level: 1, name: '度数分布表の階級の幅・階級・度数を読む', kw: '度数分布表 階級 階級の幅 度数 以上 未満 読みとる',
    instr: Q, sp: 10, pts: 4,
    gen(r) {
      const c = pickC(r), N = r.pick([20, 24, 25, 30, 32, 35, 40]), f = mkFreq(r, N, c.nc);
      const k = r.int(1, c.nc - 1), v = r.chance(0.5) ? c.e[k] : c.e[k] + r.int(1, c.w - 1);
      if (clsA(c, v) !== k || clsB(c, v) !== k) throw new Error('検算NG 階級');
      chkEq(c.e[c.nc] - c.e[0], c.w * c.nc, '階級の幅');
      const rows = [[`階級（${c.u}）`, '度数（人）']].concat(f.map((x, i) => [CR(c, i), String(x)]), [['合計', String(N)]]);
      return {
        q: `次の度数分布表は，${who(N)}の${nmS(c.nm)}をまとめたものです。この表の階級の幅を答えなさい。また，${c.rw}が ${uT(v, c.u)}の生徒が入っている階級を答え，その階級の度数を答えなさい。`,
        a: `階級の幅 ${c.w} ${c.u}，${C(c, k)}の階級，度数 ${f[k]} 人`,
        e: `【考え方】階級の幅は，1 つの階級の上の端と下の端の差。階級は「以上〜未満」で，上の端の値はその階級にふくまれない。\n階級の幅：$${c.e[1]}-${c.e[0]}=${c.w}$（${c.u}）\n${uT(v, c.u)}は，${v === c.e[k] ? '階級の下の端で，「以上」にふくまれるから，' : ''}${C(c, k)}の階級に入る。\nこの階級の度数は，表より ${f[k]} 人`,
        fig: { t: 'table', p: { rows: tr(rows) } }, spec: { c, f, v, k },
      };
    } });

  /* ---- データを度数分布表に整理する ---- */
  T({ id: 'shiryo_x_tally', unit: U, sub: 'dosu', level: 1, name: 'データを度数分布表に整理する（度数を数える）', kw: '度数分布表 整理 度数 数える 階級 以上 未満 データ',
    instr: Q, sp: 4, pts: 5,
    gen(r) {
      const c = pickC(r), N = r.pick([20, 24, 25]);
      const inner = c.e.slice(1, c.nc);
      const o = tryUntil(() => { const xs = rawData(r, N, c.e[0], c.e[c.nc] - 1); return { xs, f: tally(c, xs) }; },
        (z) => z.f.every((v) => v >= 1) && modeClsA(z.f) >= 0 && z.xs.filter((v) => inner.includes(v)).length >= 2, 3000);
      const { xs, f } = o, lines = [];
      for (let i = 0; i < N; i += 10) lines.push('$' + xs.slice(i, i + 10).join(',\\ ') + '$');
      const rows = [[`階級（${c.u}）`, '度数（人）']].concat(f.map((x, i) => [CR(c, i), { v: String(x), b: 1 }]), [['合計', String(N)]]);
      return {
        q: `次のデータは，ある学級の生徒 ${N} 人の${nmS(c.nm)}を調べたものです（単位は ${c.u}）。このデータを，下の度数分布表に整理しなさい。\n${lines.join('\n')}`,
        a: `（表の赤字）度数は，上の階級から順に ${f.join('，')}（人）`,
        e: `【考え方】データを 1 つずつ見て，どの階級に入るかを分け，個数を数える。「以上〜未満」だから，階級の上の端の値は次の階級に入れる。\n${f.map((x, i) => `${C(c, i)}：$${xs.filter((t) => c.e[i] <= t && t < c.e[i + 1]).sort((p, q) => p - q).join(',\\ ')}$ で ${x} 人`).join('\n')}\n度数の合計は $${f.join('+')}=${N}$（人）で，データの個数と一致する。`,
        fig: { t: 'table', p: { rows: tr(rows) } }, spec: { c, xs, f },
      };
    } });

  /* ---- ヒストグラムから人数を読む ---- */
  T({ id: 'shiryo_x_hist_count', unit: U, sub: 'dosu', level: 1, name: 'ヒストグラムから度数・人数を読みとる', kw: 'ヒストグラム 柱状グラフ 度数 人数 読みとる 未満 合計',
    instr: Q, sp: 12, pts: 5,
    gen(r) {
      const c = pickC(r), N = r.pick([20, 25, 28, 30, 32, 35, 36]), f = mkFreq(r, N, c.nc, { ok: (g) => Math.max(...g) <= 12 });
      const k = r.int(0, c.nc - 1), j = r.int(2, c.nc - 2), below = sum(f.slice(0, j));
      if (expand(f).filter((t) => t < j).length !== below) throw new Error('検算NG 未満の人数');
      return {
        q: `右のヒストグラムは，ある中学校の 1 年生の${nmS(c.nm)}を調べた結果を表したものです。次のア〜ウを答えなさい。\nア　${C(c, k)}の階級の度数\nイ　調べた生徒の人数\nウ　${c.rw}が ${uT(c.e[j], c.u)}未満の生徒の人数`,
        a: `ア ${f[k]} 人　イ ${N} 人　ウ ${below} 人`,
        e: `【考え方】ヒストグラムでは，柱の高さがその階級の度数（人数）を表す。\nア：${C(c, k)}の柱の高さを読んで ${f[k]} 人\nイ：すべての階級の度数をたして $${f.join('+')}=${N}$（人）\nウ：${uT(c.e[j], c.u)}未満は，いちばん小さい階級から ${C(c, j - 1)}の階級までだから $${f.slice(0, j).join('+')}=${below}$（人）`,
        fig: hist(c, f), spec: { c, f, k, j },
      };
    } });

  /* ---- 度数折れ線をかく ----
     ヒストグラムを自由図形でかく。横軸は，両側に度数 0 の階級を 1 つずつ足した範囲まで目もりをつける
     （度数折れ線の両はしを，その階級の中点まで結べるように）。度数折れ線は解答の図にだけ出す。 */
  function polyHistFig(c, f) {
    const nc = c.nc, cw = 1.25, x0 = 1.3, y0 = 1.0, mx = Math.max(...f), ymax = mx + 1, yu = 4.6 / ymax, ys = ymax > 10 ? 2 : 1;
    const X = (k) => x0 + (k + 1) * cw, Y = (v) => y0 + v * yu, xEnd = X(nc + 1), objs = [];   /* k：階級の番号（-1 と nc は足した空の階級） */
    for (let v = 0; v <= ymax; v++) {
      objs.push(DK.seg([x0, Y(v)], [xEnd, Y(v)], v ? { w: 0.4 } : { w: 1.5 }));
      if (v % ys === 0) objs.push(DK.txt([x0 - 0.35, Y(v)], String(v), { sz: 11 }));
    }
    objs.push(DK.seg([x0, y0], [x0, Y(ymax) + 0.2], { w: 1.5 }));
    f.forEach((v, k) => objs.push(DK.poly([[X(k), y0], [X(k + 1), y0], [X(k + 1), Y(v)], [X(k), Y(v)]], [], 'soft', { w: 1.3 })));
    for (let k = -1; k <= nc + 1; k++) { objs.push(DK.seg([X(k), y0], [X(k), y0 - 0.12], { w: 1.1 })); objs.push(DK.txt([X(k), y0 - 0.45], String(c.e[0] + k * c.w), { sz: 11 })); }
    objs.push(DK.txt([xEnd + 0.55 + 0.25 * String(c.e[nc] + c.w).length, y0 - 0.45], `（${c.u}）`, { sz: 11 }));
    objs.push(DK.txt([x0 - 0.1, Y(ymax) + 0.55], '（人）', { sz: 11 }));
    const pts = [[X(-0.5), y0]].concat(f.map((v, k) => [X(k + 0.5), Y(v)]), [[X(nc + 0.5), y0]]);
    objs.push(DK.ans(DK.poly(pts, [], 'none', { open: true, w: 1.8 })));
    pts.forEach((p) => objs.push(DK.ans(DK.circ(p, 0.08, { fill: 'dark', w: 1 }))));
    return DK.fig(xEnd + 2.0, Y(ymax) + 0.9, 24, objs, { sc: 0.85 });
  }
  T({ id: 'shiryo_x_polygon', unit: U, sub: 'dosu', level: 1, name: 'ヒストグラムに度数折れ線をかき，階級値を答える', kw: '度数折れ線 度数分布多角形 ヒストグラム かく 階級値 最頻値',
    instr: Q, sp: 6, pts: 5,
    gen(r) {
      /* 最初の階級が 0 から始まる場面は使わない（左に足す空の階級が負の値になってしまう） */
      const c = pickC(r, CC.filter((x) => x.opt.every((o) => o[0] > 0))), N = r.pick([20, 25, 30, 32, 35]), f = mkFreq(r, N, c.nc, { ok: (g) => Math.max(...g) <= 12 }), m = modeCls(f);
      return {
        q: `右のヒストグラムは，${who(N)}の${nmS(c.nm)}を表したものです。このヒストグラムに，度数折れ線（度数分布多角形）をかき入れなさい。また，度数がもっとも多い階級の階級値を答えなさい。`,
        a: `（図の赤い折れ線）それぞれの長方形の上の辺の中点を順に結び，両はしは度数 0 の階級の中点まで結ぶ。度数がもっとも多い階級は ${C(c, m)}で，階級値は $(${c.e[m]}+${c.e[m + 1]})\\div 2=${dz(midF(c, m))}$（${c.u}）`,
        e: `【考え方】度数折れ線は，各長方形の上の辺の中点を順に結んだ折れ線。階級値は，階級の真ん中の値（両はしの値の平均）。\n各階級の上の辺の中点（階級値の位置で，高さが度数）に点を打つ。\n両はしは，度数 0 の階級を 1 つずつ左右に足し，その中点（横軸上）まで結ぶ。\n度数がもっとも多い階級は ${C(c, m)}（${f[m]} 人）\n階級値は $(${c.e[m]}+${c.e[m + 1]})\\div 2=${dz(midF(c, m))}$（${c.u}）`,
        fig: polyHistFig(c, f), spec: { c, f, m },
      };
    } });

  /* ---- 度数の表から最頻値と範囲 ---- */
  T({ id: 'shiryo_x_mode_range', unit: U, sub: 'daihyo', level: 1, name: '度数の表から最頻値と範囲を求める（くつのサイズ・冊数）', kw: '最頻値 モード 範囲 レンジ 度数 表 くつのサイズ 冊数 代表値',
    instr: Q, sp: 10, pts: 4,
    gen(r) {
      const shoe = r.chance(0.5), nv = shoe ? 9 : r.pick([7, 8, 9]), N = shoe ? r.int(30, 48) : r.pick([25, 28, 30, 32, 35]);
      /* 表の両はしの度数は 0 にしない（範囲が表の両はしの値の差になるように） */
      const f = mkFreq(r, N, nv, { ok: (h) => Math.max(...h) <= 12 && h[0] > 0 && h[nv - 1] > 0 });
      /* くつは 0.5 cm きざみ：データは 2 倍した整数（44 は 22.0 cm） */
      const v0 = shoe ? 44 : 0, vals = seq(0, nv - 1).map((i) => v0 + i), xs = [];
      f.forEach((c, i) => { for (let t = 0; t < c; t++) xs.push(vals[i]); });
      const s = ST(xs);
      if (s.modes.length !== 1 || s.modes[0] !== vals[modeCls(f)]) throw new Error('検算NG 最頻値');
      const lo = Math.min(...xs), hi = Math.max(...xs);
      if (shoe) {
        const sz = (v) => (v / 2).toFixed(1);
        const rows = [['サイズ（cm）'].concat(vals.map(sz)), ['売れた数（足）'].concat(f.map(String))];
        return {
          q: '次の表は，ある店で 1 か月に売れた運動ぐつのサイズと，その数を調べたものです。売れた運動ぐつのサイズの最頻値と範囲を求めなさい。',
          a: `最頻値 ${sz(s.modes[0])} cm，範囲 ${dz(F(s.range, 2))} cm`,
          e: `【考え方】最頻値は，度数（売れた数）がもっとも多い値。範囲は（最大値）−（最小値）で，表に出ているサイズのうち，いちばん大きいものと小さいものの差。\n売れた数がもっとも多いのは ${f[modeCls(f)]} 足の ${sz(s.modes[0])} cm だから，最頻値は ${sz(s.modes[0])} cm\nいちばん大きいサイズは ${sz(hi)} cm，いちばん小さいサイズは ${sz(lo)} cm だから，範囲は $${sz(hi)}-${sz(lo)}=${dz(F(s.range, 2))}$（cm）`,
          fig: { t: 'table', p: { rows } }, spec: { f },
        };
      }
      const rows = [['冊数（冊）'].concat(vals.map(String)), ['人数（人）'].concat(f.map(String))];
      return {
        q: `次の表は，ある学級の生徒 ${N} 人が，1 か月に図書室で借りた本の冊数を調べたものです。冊数の最頻値と範囲を求めなさい。`,
        a: `最頻値 ${s.modes[0]} 冊，範囲 ${s.range} 冊`,
        e: `【考え方】最頻値は，度数（人数）がもっとも多い値。範囲は（最大値）−（最小値）で，表に出ている冊数のうち，いちばん多いものと少ないものの差。\n人数がもっとも多いのは ${f[modeCls(f)]} 人の ${s.modes[0]} 冊だから，最頻値は ${s.modes[0]} 冊\n最大は ${hi} 冊，最小は ${lo} 冊だから，範囲は $${hi}-${lo}=${s.range}$（冊）`,
        fig: { t: 'table', p: { rows } }, spec: { f },
      };
    } });

  /* ---- 累積度数の欄をうめる ---- */
  T({ id: 'shiryo_x_cumfreq', unit: U, sub: 'dosu', level: 1, name: '度数分布表に累積度数を書き入れる', kw: '累積度数 度数分布表 未満 人数 たしていく',
    instr: Q, sp: 6, pts: 5,
    gen(r) {
      const c = pickC(r), N = r.pick([20, 25, 30, 32, 35, 40]), f = mkFreq(r, N, c.nc), cum = cumOf(f), j = r.int(2, c.nc - 1);
      chkEq(cum[c.nc - 1], N, '累積度数の最後');
      const rows = [[`階級（${c.u}）`, '度数（人）', '累積度数（人）']].concat(f.map((x, i) => [CR(c, i), String(x), { v: String(cum[i]), b: 1 }]), [['合計', String(N), '']]);
      return {
        q: `次の度数分布表は，${who(N)}の${nmS(c.nm)}をまとめたものです。表の累積度数の欄をうめなさい。また，${c.rw}が ${uT(c.e[j], c.u)}未満の生徒は何人ですか。`,
        a: `（表の赤字）累積度数は，上から順に ${cum.join('，')}（人）。${uT(c.e[j], c.u)}未満の生徒は ${cum[j - 1]} 人`,
        e: `【考え方】累積度数は，いちばん小さい階級からその階級までの度数をたしていった値。\n上から順に ${f.map((v, i) => (i ? `$${cum[i - 1]}+${v}=${cum[i]}$` : `$${v}$`)).join('，')}（人）\n最後の累積度数 ${cum[c.nc - 1]} は，度数の合計 ${N} と同じになる。\n${uT(c.e[j], c.u)}未満は，${C(c, j - 1)}の階級までだから，その累積度数の ${cum[j - 1]} 人`,
        fig: { t: 'table', p: { rows: tr(rows) } }, spec: { c, f },
      };
    } });

  /* ================================================================
     標準
     ================================================================ */

  /* ---- 中央値がふくまれる階級と最頻値 ---- */
  T({ id: 'shiryo_x_median_class', unit: U, sub: 'daihyo', level: 2, name: '度数分布表から中央値がふくまれる階級と最頻値を求める', kw: '中央値 メジアン 最頻値 階級値 度数分布表 何番目 累積度数',
    instr: Q, sp: 14, pts: 5,
    gen(r) {
      const c = pickC(r), N = r.pick([21, 25, 27, 29, 30, 31, 32, 35, 36, 40]), f = mkFreq(r, N, c.nc, { ok: (g) => medClsA(g) >= 0 });
      const mk = medCls(f), m = modeCls(f), cum = cumOf(f);
      const how = mk === 0 ? `いちばん小さい階級の度数が ${f[0]} 人だから` : `${C(c, mk - 1)}の階級までで ${cum[mk - 1]} 人，${C(c, mk)}の階級までで ${cum[mk]} 人だから`;
      return {
        q: `次の度数分布表は，${who(N)}の${nmS(c.nm)}をまとめたものです。中央値がふくまれる階級を答えなさい。また，最頻値を求めなさい。`,
        a: `中央値がふくまれる階級 ${C(c, mk)}，最頻値 ${dz(midF(c, m))} ${c.u}`,
        e: `【考え方】中央値は小さい順に並べたときの真ん中の値。度数をたして，その順位が入る階級を調べる。最頻値は，度数がもっとも多い階級の階級値。\n${N} 人だから，中央値は小さい方から ${posT(N)}の値。\n${inCls(c, f, mk, posT(N))}\n度数がもっとも多いのは ${C(c, m)}の階級（${f[m]} 人）\n最頻値は階級値 $(${c.e[m]}+${c.e[m + 1]})\\div 2=${dz(midF(c, m))}$（${c.u}）`,
        fig: { t: 'table', p: { rows: tr([[`階級（${c.u}）`, '度数（人）']].concat(f.map((x, i) => [CR(c, i), String(x)]), [['合計', String(N)]])) } }, spec: { c, f },
      };
    } });

  /* ---- 度数の表（とびとびの値）から平均値・中央値・最頻値 ---- */
  const DISC = [
    { nm: '10 点満点の小テストの得点', h: '得点（点）', u: '点', v0: 3, nv: 8 },
    { nm: '1 週間に運動をした日数', h: '日数（日）', u: '日', v0: 0, nv: 8 },
    { nm: '1 か月に読んだ本の冊数', h: '冊数（冊）', u: '冊', v0: 0, nv: 7 },
    { nm: '家族の人数', h: '家族の人数（人）', u: '人', v0: 2, nv: 6 },
  ];
  T({ id: 'shiryo_x_disc_table', unit: U, sub: 'daihyo', level: 2, name: '度数の表から平均値・中央値・最頻値を求める', kw: '平均値 中央値 最頻値 代表値 度数 表 得点 日数 冊数',
    instr: Q, sp: 20, pts: 6,
    gen(r) {
      const cx = r.pick(DISC), N = r.pick([20, 24, 25, 30, 32, 40]), vals = seq(cx.v0, cx.v0 + cx.nv - 1);
      const o = tryUntil(() => {
        const f = mkFreq(r, N, cx.nv, { ok: (g) => Math.max(...g) <= 12 }), xs = [];
        f.forEach((c, i) => { for (let t = 0; t < c; t++) xs.push(vals[i]); });
        return { f, xs, s: ST(xs) };
      }, (z) => z.s.mean.mul(100).isInt && z.s.modes.length === 1 && !z.s.mean.isInt, 3000);
      const { f, xs, s } = o, tot = sum(xs);
      chkEq(F(sum(f.map((c, i) => c * vals[i]))), tot, '（値）×（人数）の合計');
      const rows = [[cx.h].concat(vals.map(String), ['計']), ['人数（人）'].concat(f.map(String), [String(N)])];
      const lb = cx.u === '人' ? '家族の人数' : cx.h.replace(/（.*$/, '');
      return {
        q: `次の表は，ある学級の生徒 ${N} 人の${nmS(cx.nm)}を調べたものです。平均値，中央値，最頻値をそれぞれ求めなさい。`,
        a: `平均値 ${dz(s.mean)} ${cx.u}，中央値 ${dz(s.med)} ${cx.u}，最頻値 ${s.modes[0]} ${cx.u}`,
        e: (() => {
          const cm = []; f.forEach((v, i) => cm.push((i ? cm[i - 1] : 0) + v));
          const at = (p) => vals[cm.findIndex((x) => x >= p)];
          const med = N % 2 ? `小さい方から ${(N + 1) / 2} 番目は ${at((N + 1) / 2)} ${cx.u}だから ${dz(s.med)} ${cx.u}` : `小さい方から ${N / 2} 番目は ${at(N / 2)} ${cx.u}，${N / 2 + 1} 番目は ${at(N / 2 + 1)} ${cx.u}だから $(${at(N / 2)}+${at(N / 2 + 1)})\\div 2=${dz(s.med)}$（${cx.u}）`;
          return `【考え方】平均値は（${lb}）×（人数）の合計を人数の合計でわる。中央値は小さい順に並べた真ん中の値，最頻値は人数がもっとも多い値。\n平均値：$${vals.map((v, i) => `${v}\\times ${f[i]}`).join('+')}=${tot}$ だから $${tot}\\div ${N}=${dz(s.mean)}$（${cx.u}）\n中央値：${N} 人の中央値は小さい方から ${posT(N)}の値。人数を小さい方からたすと ${cm.join('，')} 人。${med}\n最頻値：人数がもっとも多い（${f[f.indexOf(Math.max(...f))]} 人）のは ${s.modes[0]} ${cx.u}`;
        })(),
        fig: { t: 'table', p: { rows } }, spec: { f, N },
      };
    } });

  /* ---- 相対度数の表から度数・人数を求める ---- */
  T({ id: 'shiryo_x_rel_to_freq', unit: U, sub: 'soutai', level: 2, name: '相対度数の表から度数と人数を求める', kw: '相対度数 度数 人数 度数の合計 以上 割合',
    instr: Q, sp: 14, pts: 5,
    gen(r) {
      const c = pickC(r), N = r.pick([20, 25, 50]), f = mkFreq(r, N, c.nc), rel = f.map((v) => d2(F(v, N)));
      const k = r.int(0, c.nc - 1), j = r.int(2, c.nc - 2), cnt = sum(f.slice(j)), R = F(cnt, N);
      chkEq(rel.reduce((s, x) => s.add(fromD(x)), F(0)), 1, '相対度数の合計');
      chkEq(fromD(rel[k]).mul(N), f[k], '度数');
      chkEq(rel.slice(j).reduce((s, x) => s.add(fromD(x)), F(0)).mul(N), cnt, '以上の人数');
      const rows = [[`階級（${c.u}）`, '相対度数']].concat(rel.map((x, i) => [CR(c, i), x]), [['合計', '1.00']]);
      return {
        q: `次の表は，${who(N)}の${nmS(c.nm)}を調べ，各階級の相対度数をまとめたものです。${C(c, k)}の階級の度数を求めなさい。また，${c.rw}が ${uT(c.e[j], c.u)}以上の生徒は何人ですか。`,
        a: `度数 ${f[k]} 人，${uT(c.e[j], c.u)}以上の生徒 ${cnt} 人`,
        e: `【考え方】（度数）＝（度数の合計）×（相対度数）。「以上」の人数は，その階級の相対度数の和に人数をかけて求める。\n${C(c, k)}の階級の度数：$${N}\\times ${rel[k]}=${f[k]}$（人）\n${uT(c.e[j], c.u)}以上の階級の相対度数の和：$${rel.slice(j).join('+')}=${d2(R)}$\n${uT(c.e[j], c.u)}以上の生徒：$${N}\\times ${d2(R)}=${cnt}$（人）`,
        fig: { t: 'table', p: { rows: tr(rows) } }, spec: { c, f },
      };
    } });

  /* ---- 累積相対度数から度数・割合を求める ---- */
  T({ id: 'shiryo_x_cumrel_read', unit: U, sub: 'soutai', level: 2, name: '累積相対度数の表から度数と割合を求める', kw: '累積相対度数 相対度数 度数 割合 パーセント 以上 未満',
    instr: Q, sp: 14, pts: 5,
    gen(r) {
      const c = pickC(r), N = r.pick([20, 25, 50]), f = mkFreq(r, N, c.nc), cum = cumOf(f), cr = cum.map((v) => d2(F(v, N)));
      const k = r.int(1, c.nc - 1), j = r.int(1, c.nc - 1), rel = fromD(cr[k]).sub(fromD(cr[k - 1])), up = F(1).sub(fromD(cr[j - 1]));
      chkEq(rel.mul(N), f[k], '度数');
      chkEq(up.mul(N), sum(f.slice(j)), '以上の人数');
      const rows = [[`階級（${c.u}）`, '累積相対度数']].concat(cr.map((x, i) => [CR(c, i), x]));
      return {
        q: `次の表は，${who(N)}の${nmS(c.nm)}を調べ，各階級の累積相対度数をまとめたものです。${C(c, k)}の階級の度数を求めなさい。また，${c.rw}が ${uT(c.e[j], c.u)}以上の生徒は，全体の何％ですか。`,
        a: `度数 ${f[k]} 人，${dz(up.mul(100))}％`,
        e: `【考え方】ある階級の相対度数は，その階級の累積相対度数から 1 つ下の階級の累積相対度数をひいて求める。「以上」の割合は，（全体 1）−（未満の累積相対度数）。\n${C(c, k)}の階級の相対度数：$${cr[k]}-${cr[k - 1]}=${d2(rel)}$\n度数：$${N}\\times ${d2(rel)}=${f[k]}$（人）\n${uT(c.e[j], c.u)}未満の累積相対度数は ${cr[j - 1]} だから，以上の割合は $1-${cr[j - 1]}=${d2(up)}$ で，${dz(up.mul(100))}％`,
        fig: { t: 'table', p: { rows: tr(rows) } }, spec: { c, f },
      };
    } });

  /* ---- 代表値の使い分け ---- */
  const REP = {
    最頻値: [
      () => 'くつ屋さんが，来月どのサイズの運動ぐつをいちばん多く仕入れるかを，先月売れたくつのサイズのデータから決める。',
      () => 'パン屋さんが，1 回の買い物でパンを何個買う人がいちばん多いかを，レシートのデータから調べる。',
    ],
    中央値: [
      (r) => `ある 9 人の家から駅までの道のりのデータで，1 人だけが ${r.pick([12, 15, 18, 20])} km と，ほかの 8 人（1 km から 3 km まで）にくらべて極端に大きい。このデータを代表する値を 1 つ決める。`,
      () => 'テストで，自分の得点が学級の中で，得点の高い方の半分に入っているかどうかを知る。',
    ],
    平均値: [
      () => '1 週間毎日走った道のりの記録から，全部の道のりを 7 日で等しく分けると 1 日あたり何 km になるかを知る。',
      () => '人数のちがう 2 つの班のペットボトルの回収数を，「班全員の回収数の合計を人数で等しく分けた数」でくらべる。',
    ],
  };
  const REPWHY = { 最頻値: 'いちばん多いものを知りたい', 中央値: '極端な値の影響を受けにくい・真ん中の順位がわかる', 平均値: '合計を等しく分けた値を知りたい' };
  const REPE = { 最頻値: 'いちばん多いものを知りたい', 中央値: '極端な値の影響を受けにくい値，または真ん中の順位を知りたい', 平均値: '全体の合計を等しく分けた値を知りたい' };
  T({ id: 'shiryo_x_which_rep', unit: U, sub: 'daihyo', level: 2, name: '場面に合う代表値を選ぶ（平均値・中央値・最頻値の使い分け）', kw: '代表値 使い分け 平均値 中央値 最頻値 選ぶ 極端な値 場面',
    instr: Q, sp: 8, pts: 4, aw: 70,
    gen(r) {
      const kinds = r.shuffle(['平均値', '中央値', '最頻値']), sc = kinds.map((k) => ({ k, t: r.pick(REP[k])(r) }));
      if (new Set(sc.map((s) => s.k)).size !== 3) throw new Error('検算NG 場面');
      return {
        q: `次のア〜ウの場面で，代表値として平均値，中央値，最頻値のどれを使うのがもっとも適切ですか。それぞれ答えなさい。\n${sc.map((s, i) => `${L4[i]}　${s.t}`).join('\n')}`,
        a: sc.map((s, i) => `${L4[i]} ${s.k}`).join('，'),
        e: `【考え方】それぞれの場面で，何を知りたいのかを考える。\n${sc.map((s, i) => `${L4[i]}：${REPE[s.k]}ので，${s.k}`).join('\n')}\n【注意】極端に大きい（小さい）値があるデータでは，平均値はその値に引っぱられる。`,
      };
    } });

  /* ---- 多数回の実験と確率（正しいものを選ぶ） ---- */
  function probStatements(r) {
    const p100 = r.pick([35, 38, 42, 45, 55, 58, 62, 65]), p = (p100 / 100).toFixed(2), n = r.pick([1000, 2000]), k = (n * p100) / 100;
    const M = r.pick([300, 500, 600, 800]), obj = r.pick(['画びょう', 'ペットボトルのキャップ']), side = '上向き';   /* キャップ・画びょうには表・裏がないので「上向き」 */
    const q100 = r.pick([30, 40, 60, 70]), m10 = r.pick([10, 20]);
    return [
      { t: `${obj}を投げて${side}になる確率が $${p}$ であるとき，この${obj}を 100 回投げると，${side}はかならず ${p100} 回になる。`, ok: false, why: 'かならずそうなるとはいえない' },
      { t: `${obj}を投げる回数を多くしていくと，${side}になる相対度数は，ある一定の値に近づいていく。`, ok: true, why: '多数回の実験では相対度数が一定の値に近づく' },
      { t: `${obj}を ${n} 回投げたところ，${side}が ${k} 回出たので，${side}になる確率はおよそ $${p}$ と考えられる。`, ok: true, why: `$${k}\\div ${n}=${p}$` },
      { t: '1 つのさいころを 6 回投げると，1 の目はかならず 1 回出る。', ok: false, why: '1 回も出ないことも，2 回以上出ることもある' },
      { t: `${side}になる確率が $${p}$ の${obj}を ${M} 回投げると，${side}はおよそ ${(M * p100) / 100} 回になると考えられる。`, ok: true, why: `$${M}\\times ${p}=${(M * p100) / 100}$` },
      { t: `${obj}を ${m10} 回投げたら${side}が ${(m10 * q100) / 100} 回だったので，${side}になる確率は $${(q100 / 100).toFixed(1)}$ であると決まる。`, ok: false, why: '投げた回数が少ないので，確率は決められない' },
    ];
  }
  T({ id: 'shiryo_x_prob_meaning', unit: U, sub: 'soutai', level: 2, name: '多数回の実験と確率の意味（正しいものを選ぶ）', kw: '確率 相対度数 多数回 実験 意味 正しいもの 選ぶ 画びょう さいころ',
    instr: Q, sp: 8, pts: 4, aw: 60,
    gen(r) {
      const st = tryUntil(() => r.sample(probStatements(r), 4), (s) => s.some((z) => z.ok) && s.some((z) => !z.ok));
      const right = st.map((z, i) => (z.ok ? L4[i] : null)).filter(Boolean);
      if (!right.length || right.length === 4) throw new Error('検算NG 選択肢');
      return {
        q: `確率について述べた次のア〜エのうち，正しいものをすべて選びなさい。\n${st.map((z, i) => `${L4[i]}　${z.t}`).join('\n')}`,
        a: `${right.join('，')}`,
        e: `【考え方】確率は，多数回の実験での相対度数が近づく値。1 回ごとの結果や，少ない回数の結果では決まらない。\n${st.map((z, i) => `${L4[i]}：${z.ok ? '正しい' : '誤り'}。${z.why}。`).join('\n')}`,
      };
    } });

  /* ================================================================
     応用
     ================================================================ */

  /* ---- 極端な値があるデータの代表値 ---- */
  const OUT = [
    { nm: '1 か月のこづかい', u: '円', lo: 10, hi: 30, k: 100, olo: 80, ohi: 150 },
    { nm: '家から学校までの通学時間', u: '分', lo: 5, hi: 25, k: 1, olo: 60, ohi: 95 },
    { nm: '1 週間の読書時間', u: '分', lo: 6, hi: 30, k: 10, olo: 50, ohi: 80 },
  ];
  T({ id: 'shiryo_x_outlier_rep', unit: U, sub: 'daihyo', level: 3, name: '極端な値があるデータの平均値・中央値と，適切な代表値', kw: '代表値 平均値 中央値 極端な値 外れ値 影響 適切 理由 説明',
    instr: Q, sp: 28, pts: 7, aw: 80,
    gen(r) {
      const cx = r.pick(OUT);
      const o = tryUntil(() => {
        const n = r.pick([7, 8, 9]);
        const xs = seq(1, n - 1).map(() => r.int(cx.lo, cx.hi) * cx.k).concat([r.int(cx.olo, cx.ohi) * cx.k]);
        const sh = r.shuffle(xs); return { xs: sh, s: ST(sh), out: xs[n - 1] };
      }, (z) => { const n = z.xs.length; return z.s.mean.mul(cx.u === '円' ? 1 : 10).isInt && z.s.med.mul(2).isInt && new Set(z.xs).size >= n - 1 && z.xs.filter((v) => F(v).cmp(z.s.mean) < 0).length === n - 1 && z.s.mean.sub(z.s.med).v >= 4 * cx.k; }, 8000);
      const { xs, s, out } = o, n = xs.length, below = xs.filter((v) => F(v).cmp(s.mean) < 0).length;
      return {
        q: `次のデータは，${n} 人の${nmS(cx.nm)}を調べたものです（単位は ${cx.u}）。\n$${xs.join(',\\ ')}$\nこのデータの平均値と中央値を求めなさい。また，このデータの代表値として，平均値と中央値のどちらを使うのが適切ですか。理由もあわせて答えなさい。`,
        a: `平均値 $${sum(xs)}\\div ${n}=${dz(s.mean)}$（${cx.u}），中央値 ${dz(s.med)} ${cx.u}（小さい順に並べて ${posT(n)}${n % 2 ? 'の値' : 'の平均'}）。適切なのは中央値。${out} ${cx.u}という極端に大きい値が 1 つあり，平均値はその値に大きく影響されて，${n} 人のうち ${below} 人が平均値より小さくなっている。中央値は極端な値の影響を受けにくいから。`,
        e: `【考え方】平均値は合計を人数でわった値，中央値は小さい順に並べた真ん中の値。極端な値が 1 つあるデータでは，平均値がその値に引っぱられる。\n平均値：$${sum(xs)}\\div ${n}=${dz(s.mean)}$（${cx.u}）\n小さい順に並べると $${s.s.join(',\\ ')}$\n中央値：${n % 2 ? `${n} 人だから ${(n + 1) / 2} 番目の ${dz(s.med)}` : `${n} 人だから ${n / 2} 番目 ${s.s[n / 2 - 1]} と ${n / 2 + 1} 番目 ${s.s[n / 2]} の平均で $(${s.s[n / 2 - 1]}+${s.s[n / 2]})\\div 2=${dz(s.med)}$`} ${cx.u}\n${out} ${cx.u}だけが飛びぬけて大きく，平均値 ${dz(s.mean)} ${cx.u}より小さい人が ${n} 人中 ${below} 人もいる。データの中心を表すのは中央値。`,
        spec: { xs },
      };
    } });

  /* ---- 平均値より上でも「上位半分」とはいえない ---- */
  T({ id: 'shiryo_x_above_mean', unit: U, sub: 'daihyo', level: 3, name: '平均値より高い得点でも上位半分とはいえないことを説明する', kw: '平均値 中央値 上位半分 説明 正しくない 理由 代表値 得点',
    instr: Q, sp: 30, pts: 7, aw: 80,
    gen(r) {
      const n = r.pick([9, 11, 13]);
      const o = tryUntil(() => {
        const low = r.int(2, 3), xs = seq(1, low).map(() => r.int(1, 7)).concat(seq(1, n - low).map(() => r.int(11, 20)));
        const s = ST(xs), cand = [...new Set(xs)].filter((v) => F(v).cmp(s.mean) > 0 && F(v).cmp(s.med) < 0);
        return { xs: r.shuffle(xs), s, x: cand.length ? r.pick(cand) : null };
      }, (z) => z.x !== null && z.s.mean.mul(10).isInt, 3000);
      const { xs, s, x } = o, higher = xs.filter((v) => v > x).length;
      if (!(2 * higher > n) || !(F(x).cmp(s.med) < 0)) throw new Error('検算NG 上位半分');
      return {
        q: `次のデータは，ある班の ${n} 人の漢字テスト（20 点満点）の得点です。\n$${xs.join(',\\ ')}$\nこの班の A さんの得点は ${x} 点でした。A さんは「わたしの得点は班の平均値より高いから，班の中で得点の高い方の半分に入っている」と考えました。この考えが正しいかどうかを，平均値と中央値を求めて説明しなさい。`,
        a: `平均値は $${sum(xs)}\\div ${n}=${dz(s.mean)}$（点）で，A さんの ${x} 点は平均値より高い。しかし，中央値は小さい順に並べた ${(n + 1) / 2} 番目の ${dz(s.med)} 点で，A さんの得点は中央値より低い。A さんより得点が高い人は ${higher} 人いて，班の人数の半分より多いから，A さんは得点の高い方の半分に入っていない。答え 正しくない`,
        e: `【考え方】平均値と中央値を求めて，A さんの ${x} 点とくらべる。得点の高い方の半分に入るかどうかは，中央値（真ん中の順位の値）とくらべて決まる。\n平均値：$${sum(xs)}\\div ${n}=${dz(s.mean)}$（点）で，${x} 点は平均値より高い。\n小さい順に並べると $${s.s.join(',\\ ')}$\n中央値は ${(n + 1) / 2} 番目の ${dz(s.med)} 点で，${x} 点は中央値より低い。\nA さんより高い得点の人は ${higher} 人で，半分（${n} 人の半分）より多いから，A さんは高い方の半分に入っていない。`,
        spec: { xs, x },
      };
    } });

  /* ---- 2 つの組を合わせた相対度数 ---- */
  T({ id: 'shiryo_x_rel_merge', unit: U, sub: 'soutai', level: 3, name: '人数のちがう 2 つの組を合わせた相対度数（相対度数の平均ではない）', kw: '相対度数 合わせる 2つの組 人数がちがう 平均 まちがい 理由 度数',
    instr: Q, sp: 28, pts: 6, aw: 80,
    gen(r) {
      const c = pickC(r);
      const o = tryUntil(() => {
        const [n1, n2] = r.sample([20, 25, 40, 50], 2), k1 = r.int(2, Math.floor(n1 * 0.6)), k2 = r.int(2, Math.floor(n2 * 0.6)), j = r.int(1, c.nc - 1);
        return { n1, n2, k1, k2, j, r1: F(k1, n1), r2: F(k2, n2), R: F(k1 + k2, n1 + n2) };
      }, (z) => z.r1.mul(100).isInt && z.r2.mul(100).isInt && z.R.mul(100).isInt && !z.r1.eq(z.r2) && !z.r1.add(z.r2).div(2).eq(z.R) && Math.abs(z.r1.v - z.r2.v) >= 0.1, 4000);
      const { n1, n2, k1, k2, j, r1, r2, R } = o, X = uT(c.e[j], c.u), wrong = r1.add(r2).div(2);
      chkEq(fromD(d2(r1)).mul(n1), k1, '1 組の度数'); chkEq(fromD(d2(r2)).mul(n2), k2, '2 組の度数');
      return {
        q: `ある中学校の 1 組 ${n1} 人と 2 組 ${n2} 人の${nmS(c.nm)}を調べました。${c.rw}が ${X}以上の生徒の相対度数は，1 組が $${d2(r1)}$，2 組が $${d2(r2)}$ でした。B さんは，1 組と 2 組を合わせた ${n1 + n2} 人での ${X}以上の生徒の相対度数を，$(${d2(r1)}+${d2(r2)})\\div 2$ で求めようとしました。この求め方が正しくない理由を説明し，正しい相対度数を求めなさい。`,
        a: `2 つの組の人数がちがうので，相対度数をそのまま平均しても，合わせた全体の相対度数にはならない（B さんの方法では ${dz(wrong)}）。度数は 1 組 $${n1}\\times ${d2(r1)}=${k1}$（人），2 組 $${n2}\\times ${d2(r2)}=${k2}$（人）だから，正しい相対度数は $(${k1}+${k2})\\div ${n1 + n2}=${d2(R)}$`,
        e: `【考え方】相対度数は（度数）÷（人数）。人数がちがう 2 つの組を合わせるときは，相対度数ではなく度数を合計して，合わせた人数でわる。\n1 組の度数：$${n1}\\times ${d2(r1)}=${k1}$（人），2 組の度数：$${n2}\\times ${d2(r2)}=${k2}$（人）\n合わせた度数は $${k1}+${k2}=${k1 + k2}$（人），人数は $${n1}+${n2}=${n1 + n2}$（人）\n$${k1 + k2}\\div ${n1 + n2}=${d2(R)}$\nB さんの方法では $(${d2(r1)}+${d2(r2)})\\div 2=${dz(wrong)}$ となり，$${d2(R)}$ とちがう。人数がちがうと，2 つの相対度数の重みがちがうから。`,
        spec: { n1, n2, k1, k2 },
      };
    } });

  /* ---- 2 人の記録から選手を選ぶ（大問） ---- */
  const SEL = [
    { nm: '走り幅とび', u: 'cm', lo: 340, hi: 460, vb: 'とびました' },
    { nm: 'ハンドボール投げ', u: 'm', lo: 16, hi: 34, vb: '投げました' },
  ];
  T({ id: 'shiryo_x_b_select', kind: 'block', unit: U, sub: 'daihyo', level: 3, name: '2 人の記録の範囲・平均値・相対度数をくらべて選手を選ぶ', kw: '範囲 平均値 相対度数 くらべる 選手 選ぶ 理由 2つの資料 比較 散らばり',
    gen(r) {
      const cx = r.pick(SEL), nA = 10, nB = 8, sp = cx.hi - cx.lo;
      const o = tryUntil(() => {
        const A = seq(1, nA).map(() => r.int(cx.lo, cx.hi)), cB = r.int(cx.lo + Math.round(sp * 0.25), cx.hi - Math.round(sp * 0.25)), B = seq(1, nB).map(() => cB + r.int(-Math.round(sp * 0.18), Math.round(sp * 0.18)));
        const X = Math.round((cx.lo + sp * r.int(55, 75) / 100) / (cx.u === 'cm' ? 10 : 1)) * (cx.u === 'cm' ? 10 : 1);
        const sA = ST(A), sB = ST(B), kA = A.filter((v) => v >= X).length, kB = B.filter((v) => v >= X).length;
        return { A, B, X, sA, sB, kA, kB, rA: F(kA, nA), rB: F(kB, nB) };
      }, (z) => z.sA.mean.mul(10).isInt && z.sB.mean.mul(10).isInt && !z.sA.mean.eq(z.sB.mean) && z.sA.range !== z.sB.range && z.kA > 0 && z.kB > 0 && Math.abs(z.rA.v - z.rB.v) >= 0.1
        && new Set(z.A).size >= 8 && new Set(z.B).size >= 6 && ((z.sA.mean.cmp(z.sB.mean) > 0) !== (z.rA.cmp(z.rB) > 0) || r.chance(0.4)), 4000);
      const { A, B, X, sA, sB, kA, kB, rA, rB } = o, win = rA.cmp(rB) > 0 ? 'A' : 'B';
      const rows = [['A さん'].concat(A.map(String)), ['B さん'].concat(B.map(String), ['', ''])];
      return {
        instr: `次の表は，陸上部の A さんと B さんが，これまでの練習で${cx.nm}をした記録（${cx.u}）です。A さんは ${nA} 回，B さんは ${nB} 回${cx.vb}。次の問いに答えなさい。`,
        fig: { t: 'table', p: { rows, head: false } },
        items: [
          { q: 'A さん，B さんそれぞれの記録の範囲を求めなさい。', a: `A さん ${sA.range} ${cx.u}，B さん ${sB.range} ${cx.u}`,
            e: `【考え方】範囲は（最大値）−（最小値）。散らばりの大きさを表す。\nA さん：最大 ${Math.max(...A)}，最小 ${Math.min(...A)} だから $${Math.max(...A)}-${Math.min(...A)}=${sA.range}$（${cx.u}）\nB さん：最大 ${Math.max(...B)}，最小 ${Math.min(...B)} だから $${Math.max(...B)}-${Math.min(...B)}=${sB.range}$（${cx.u}）`, sp: 10, pts: 4, lv: 1 },
          { q: 'A さん，B さんそれぞれの記録の平均値を求めなさい。', a: `A さん ${dz(sA.mean)} ${cx.u}，B さん ${dz(sB.mean)} ${cx.u}`,
            e: `【考え方】平均値は（記録の合計）÷（回数）。\nA さん：合計は ${sum(A)} で ${nA} 回だから $${sum(A)}\\div ${nA}=${dz(sA.mean)}$（${cx.u}）\nB さん：合計は ${sum(B)} で ${nB} 回だから $${sum(B)}\\div ${nB}=${dz(sB.mean)}$（${cx.u}）`, sp: 14, pts: 4, lv: 2 },
          { q: `大会では，${uT(X, cx.u)}以上の記録を出すと決勝に進めます。これまでの記録で ${uT(X, cx.u)}以上を出した回数の相対度数をもとにすると，A さんと B さんのどちらを大会に出すのがよいと考えられますか。相対度数を求めて答えなさい。`,
            a: `${win} さん（相対度数は A さん ${dz(rA)}，B さん ${dz(rB)}）`,
            e: `【考え方】決勝に進める記録（${uT(X, cx.u)}以上）を出す割合を，回数がちがう 2 人で公平にくらべるため，相対度数（${uT(X, cx.u)}以上の回数÷全体の回数）を使う。\nA さん：${uT(X, cx.u)}以上は ${kA} 回で $${kA}\\div ${nA}=${dz(rA)}$\nB さん：${uT(X, cx.u)}以上は ${kB} 回で $${kB}\\div ${nB}=${dz(rB)}$\n${win} さんの方が相対度数が大きく，${uT(X, cx.u)}以上を出しやすいと考えられるから，${win} さん。${(sA.mean.cmp(sB.mean) > 0) !== (win === 'A') ? '\n【注意】平均値が大きい方を選ぶとはかぎらない。目標の記録を出す割合でくらべる。' : ''}`, sp: 26, pts: 6, lv: 3, aw: 80 },
        ],
        spec: { A, B, X },
      };
    } });

  /* ---- 2 つの学年の相対度数の度数折れ線（大問） ---- */
  function relPolyFig(c, g1, g2) {
    const nc = c.nc, cw = 1.45, x0 = 2.0, y0 = 1.2, ys = 0.55;
    const X = (v) => x0 + ((v - (c.e[0] - c.w)) / c.w) * cw, Y = (rel) => y0 + (rel / 0.05) * ys, objs = [];
    const xEnd = X(c.e[nc] + c.w);
    for (let t = 0; t <= 8; t++) {
      const y = Y(t * 0.05);
      objs.push(DK.seg([x0, y], [xEnd, y], t ? { dash: true, w: 0.5 } : { w: 1.5 }));
      objs.push(DK.txt([x0 - 0.62, y], t ? (t * 0.05).toFixed(2) : '0', { sz: 11 }));
    }
    objs.push(DK.seg([x0, y0], [x0, Y(0.4) + 0.3], { w: 1.5 }));
    for (let k = -1; k <= nc + 1; k++) { const v = c.e[0] + k * c.w, x = X(v); objs.push(DK.seg([x, y0], [x, y0 - 0.14], { w: 1.1 })); objs.push(DK.txt([x, y0 - 0.5], String(v), { sz: 11 })); }
    objs.push(DK.txt([xEnd + 0.6 + 0.3 * String(c.e[nc] + c.w).length, y0 - 0.5], `（${c.u}）`, { sz: 11 }));
    objs.push(DK.txt([x0 + 0.2, Y(0.4) + 0.75], '（相対度数）', { sz: 11 }));
    const ptsOf = (g) => [[X(c.e[0] - c.w / 2), Y(0)]].concat(g.map((v, k) => [X(c.e[k] + c.w / 2), Y(v / 20)]), [[X(c.e[nc] + c.w / 2), Y(0)]]);
    const p1 = ptsOf(g1), p2 = ptsOf(g2);
    objs.push(DK.poly(p1, [], 'none', { open: true, w: 1.8 }));
    objs.push(DK.poly(p2, [], 'none', { open: true, w: 1.8, dash: true }));
    p1.forEach((p) => objs.push(DK.circ(p, 0.09, { fill: 'dark', w: 1 })));
    p2.forEach((p) => objs.push(DK.circ(p, 0.1, { fill: 'white', w: 1.2 })));
    const ly = Y(0.4) + 0.75, lx = xEnd - 4.2;
    objs.push(DK.seg([lx, ly], [lx + 0.9, ly], { w: 1.8 }), DK.circ([lx + 0.45, ly], 0.09, { fill: 'dark', w: 1 }), DK.txt([lx + 1.65, ly], '1 年生', { sz: 11 }));
    objs.push(DK.seg([lx + 2.5, ly], [lx + 3.4, ly], { w: 1.8, dash: true }), DK.circ([lx + 2.95, ly], 0.1, { fill: 'white', w: 1.2 }), DK.txt([lx + 4.15, ly], '2 年生', { sz: 11 }));
    return DK.fig(xEnd + 2.4, ly + 0.5, 25, objs, { al: 'c', sc: 0.95 });
  }
  T({ id: 'shiryo_x_b_relpoly', kind: 'block', unit: U, sub: 'soutai', level: 3, name: '2 つの学年の相対度数の度数折れ線をくらべる', kw: '相対度数 度数折れ線 度数分布多角形 くらべる 2つの資料 比較 傾向 説明 最頻値',
    gen(r) {
      const c = pickC(r, CC.filter((x) => x.big)), [N1, N2] = r.pick([[40, 20], [20, 40], [60, 40], [40, 60], [20, 60]]);
      const o = tryUntil(() => {
        const p1 = r.int(1, c.nc - 3) + (r() - 0.5) * 0.6, g1 = mkFreq(r, 20, c.nc, { pk: p1 }), g2 = mkFreq(r, 20, c.nc, { pk: p1 + 1 + r() * 0.8 });
        const j = r.int(Math.ceil(c.nc / 2), c.nc - 1), m1 = modeCls(g1), m2 = modeCls(g2);
        return { g1, g2, j, m1, m2 };
      }, (z) => Math.max(...z.g1, ...z.g2) <= 8 && z.m2 > z.m1 && sum(z.g2.slice(z.j)) > sum(z.g1.slice(z.j)) && sum(z.g2.slice(z.j)) > 0 && z.g1.join() !== z.g2.join()
        && seq(1, c.nc - 1).every((k) => sum(z.g2.slice(k)) >= sum(z.g1.slice(k))), 4000);
      const { g1, g2, j, m1, m2 } = o, f2 = g2.map((v) => (v * N2) / 20), cnt = sum(f2.slice(j)), rels = g2.slice(j).map((v) => d2(F(v, 20)));
      chkEq(fromD(rels.reduce((s, x) => s.add(fromD(x)), F(0)).v.toFixed(2)).mul(N2), cnt, '以上の人数');
      const R = d2(F(sum(g2.slice(j)), 20)), R1 = d2(F(sum(g1.slice(j)), 20));
      return {
        instr: `次の図は，ある中学校の 1 年生 ${N1} 人と 2 年生 ${N2} 人の${nmS(c.nm)}について，それぞれの相対度数を度数折れ線（度数分布多角形）に表し，1 つの図にまとめたものです。次の問いに答えなさい。`,
        fig: relPolyFig(c, g1, g2),
        items: [
          { q: '1 年生の最頻値を求めなさい。', a: `${dz(midF(c, m1))} ${c.u}`,
            e: `【考え方】最頻値は，度数（相対度数）がもっとも大きい階級の階級値。折れ線でいちばん高い点を探す。\n1 年生の折れ線がいちばん高いのは ${C(c, m1)}の階級。\n階級値は $(${c.e[m1]}+${c.e[m1 + 1]})\\div 2=${dz(midF(c, m1))}$（${c.u}）`, sp: 8, pts: 4, lv: 1 },
          { q: `2 年生 ${N2} 人のうち，${c.rw}が ${uT(c.e[j], c.u)}以上の生徒は何人ですか。`, a: `${cnt} 人`,
            e: `【考え方】（度数）＝（人数）×（相対度数）。「以上」の階級の相対度数を図から読み，その和を人数にかける。\n2 年生で，${uT(c.e[j], c.u)}以上の階級の相対度数${rels.length === 1 ? `は ${R}` : `は ${rels.join('，')}（和は $${rels.join('+')}=${R}$）`}\n$${N2}\\times ${R}=${cnt}$（人）`, sp: 14, pts: 5, lv: 2 },
          { q: `「2 年生の方が 1 年生より${c.big}傾向にある」といえます。そのように判断できる理由を，図から読みとれることをもとに説明しなさい。`,
            a: `（例）2 年生の度数折れ線は，1 年生の度数折れ線より全体的に右（${c.rw}が大きい方）にある。たとえば，最頻値は 1 年生が ${dz(midF(c, m1))} ${c.u}，2 年生が ${uT(dz(midF(c, m2)), c.u)}で 2 年生の方が大きく，${uT(c.e[j], c.u)}以上の相対度数も 1 年生 ${R1}，2 年生 ${R} で 2 年生の方が大きい。人数がちがうので，度数ではなく相対度数でくらべている。`,
            e: `【考え方】2 つの折れ線の位置・最頻値・ある値以上の割合など，図から読みとれる具体的なことがらをくらべて理由にする。人数がちがうので，度数ではなく相対度数でくらべる。\n折れ線の位置：2 年生の折れ線は 1 年生より右（${c.rw}が大きい方）にある。\n最頻値：1 年生 ${dz(midF(c, m1))} ${c.u}，2 年生 ${dz(midF(c, m2))} ${c.u}\n${uT(c.e[j], c.u)}以上の相対度数：1 年生 ${R1}，2 年生 ${R}`, sp: 28, pts: 6, lv: 3, aw: 90 },
        ],
        spec: { c, g1, g2, N1, N2 },
      };
    } });

  /* ================================================================
     入試
     ================================================================ */

  /* ---- 最頻値と中央値の条件から，読めない度数を求める ---- */
  const setTx = (s) => {
    if (!s.length) return '1 つもない';
    const iv = s[s.length - 1] - s[0] === s.length - 1;
    if (s.length === 1) return `$x=${s[0]}$`;
    return iv ? `$${s[0]}\\leqq x\\leqq ${s[s.length - 1]}$` : `$x=${s.join(',\\ ')}$`;
  };
  T({ id: 'shiryo_x_ex_freq_unknown', unit: U, sub: 'nyushi', level: 4, name: '最頻値と中央値の条件から，度数分布表の 2 つの度数を考える', kw: '入試 度数分布表 最頻値 中央値 未知数 条件 すべて求める 場合分け 度数',
    instr: Q, sp: 28, pts: 5, aw: 70,
    gen(r) {
      const c = pickC(r), N = r.pick([25, 27, 29, 31, 33, 35]);
      const o = tryUntil(() => {
        const f = mkFreq(r, N, c.nc), [i, j] = r.sample(seq(0, c.nc - 1), 2).sort((a, b) => a - b), K = f[i] + f[j], cM = modeCls(f), d = medCls(f);
        const S = [], Sm = [], Sd = [];
        for (let x = 0; x <= K; x++) {
          const g = f.slice(); g[i] = x; g[j] = K - x;
          const m = modeCls(g) === cM, md = medCls(g) === d;
          if (m) Sm.push(x); if (md) Sd.push(x); if (m && md) S.push(x);
        }
        return { f, i, j, K, cM, d, S, Sm, Sd };
      }, (z) => z.S.length >= 2 && z.S.length <= 4 && z.Sm.length > z.S.length && z.Sd.length > z.S.length && z.S.includes(z.f[z.i]) && z.K >= 6, 4000);
      const { f, i, j, K, cM, d, S, Sm, Sd } = o, mid = dz(midF(c, cM));
      const rows = [[`階級（${c.u}）`, '度数（人）']].concat(f.map((x, k) => [CR(c, k), k === i ? '$x$' : k === j ? '$y$' : String(x)]), [['合計', String(N)]]);
      /* 条件を x の不等式にする（x の範囲 [lo, hi]。検算で S と合わなければ式は書かない） */
      const mfix = Math.max(...f.filter((v, k) => k !== i && k !== j)), mpos = (N + 1) / 2, ivs = (lo, hi) => { const z = []; for (let x = Math.max(0, lo); x <= Math.min(K, hi); x++) z.push(x); return z; };
      let modeIq, mlo = 0, mhi = K;
      if (cM !== i && cM !== j) { const F = f[cM]; modeIq = `$x<${F}$ かつ $y=${K}-x<${F}$ より $${K - F}<x<${F}$`; mlo = K - F + 1; mhi = F - 1; }
      else if (cM === i) { modeIq = `$x>${mfix}$ かつ $x>y$。$y=${K}-x$ だから $2x>${K}$`; mlo = Math.max(mfix + 1, Math.floor(K / 2) + 1); }
      else { modeIq = `$y>${mfix}$ より $${K}-x>${mfix}$ で $x<${K - mfix}$。また $y>x$ より $2x<${K}$`; mhi = Math.min(K - mfix - 1, Math.ceil(K / 2) - 1); }
      let A = { p: 0, s: 0 }, B;
      const addc = (o, k) => { if (k === i) o.s += 1; else if (k === j) { o.p += K; o.s -= 1; } else o.p += f[k]; };
      for (let k = 0; k < d; k++) addc(A, k);
      B = { p: A.p, s: A.s }; addc(B, d);
      const lin = (o) => (o.s === 0 ? `${o.p}` : o.s === 1 ? (o.p ? `${o.p}+x` : 'x') : (o.p ? `${o.p}-x` : '-x'));
      let dlo = 0, dhi = K; const medT = [];
      const upT = (e, b) => { dhi = Math.min(dhi, b); medT.push(b >= K ? `$${e}$ はいつでも成り立つ` : `$${e}$ より $x\\leqq ${b}$`); }, loT = (e, b) => { dlo = Math.max(dlo, b); medT.push(b <= 0 ? `$${e}$ はいつでも成り立つ` : `$${e}$ より $x\\geqq ${b}$`); };
      if (A.s === 1) upT(`${lin(A)}<${mpos}`, mpos - A.p - 1); else if (A.s === -1) loT(`${lin(A)}<${mpos}`, A.p - mpos + 1);
      if (B.s === 1) loT(`${lin(B)}\\geqq ${mpos}`, mpos - B.p); else if (B.s === -1) upT(`${lin(B)}\\geqq ${mpos}`, B.p - mpos);
      const okM = ivs(mlo, mhi).join() === Sm.join(), okD = ivs(dlo, dhi).join() === Sd.join();
      const medLine = okD ? `中央値は小さい方から ${mpos} 番目の値で，これが ${C(c, d)}の階級に入るには，この階級より下の度数の和 $${lin(A)}$ が ${mpos} 未満，この階級までの和 $${lin(B)}$ が ${mpos} 以上であればよい。\n${medT.length ? medT.join('，') + '。' : ''}これを満たすのは ${setTx(Sd)} のとき。` : `中央値は小さい方から ${mpos} 番目の値で，これが ${C(c, d)}の階級に入るのは ${setTx(Sd)} のとき。`;
      const modeLine = okM ? `最頻値が ${uT(mid, c.u)}だから，${C(c, cM)}の階級の度数がほかのどの階級の度数よりも大きい。\n${modeIq}。これを満たすのは ${setTx(Sm)} のとき。` : `最頻値が ${uT(mid, c.u)}だから，${C(c, cM)}の階級の度数がほかのどの階級の度数よりも大きい。これを満たすのは ${setTx(Sm)} のとき。`;
      return {
        q: `次の度数分布表は，${who(N)}の${nmS(c.nm)}をまとめたものですが，2 つの階級の度数が $x$，$y$ になっています。この度数分布表から求めた最頻値は ${uT(mid, c.u)}で（度数がもっとも多い階級は 1 つだけでした），中央値は ${C(c, d)}の階級にふくまれていました。$x$ にあてはまる数をすべて求めなさい。`,
        a: `$x=${S.join(',\\ ')}$`,
        e: `【考え方】度数の合計から $x+y$ を求め，最頻値の条件と中央値の条件を，それぞれ $x$ の範囲にして，共通する値を調べる。\n読める度数の和は ${N - K} 人だから，$x+y=${N}-${N - K}=${K}$。$y=${K}-x$ で，度数は 0 以上だから $0\\leqq x\\leqq ${K}$\n${modeLine}\n${medLine}\n両方を満たすのは $x=${S.join(',\\ ')}$`,
        fig: { t: 'table', p: { rows: tr(rows) } }, spec: { c, f, i, j },
      };
    } });

  /* ---- 平均値・中央値などから 2 つの値を決める ---- */
  T({ id: 'shiryo_x_ex_two_values', unit: U, sub: 'nyushi', level: 4, name: '平均値・中央値などの条件から，データの 2 つの値を決める', kw: '入試 平均値 中央値 最頻値 範囲 未知数 2つ 場合分け データ 決める',
    instr: Q, sp: 30, pts: 5, aw: 70,
    gen(r) {
      const MX = 20, nmw = r.pick(['ゲームの得点', 'クイズの得点', '的当ての得点']);
      const o = tryUntil(() => {
        const ks = seq(1, 6).map(() => r.int(2, 19)), a = r.int(0, 19), b = r.int(a + 1, MX), all = ks.concat([a, b]);
        if (sum(all) % 4 !== 0) throw new Error('平均値が小数第 1 位までにならない');
        const st = ST(all), S = a + b, known = sum(ks);
        const cand = []; for (let x = Math.max(0, S - MX); 2 * x < S; x++) cand.push([x, S - x]);
        if (cand.length > 8 || cand.length < 3) throw new Error('候補が多すぎる／少なすぎる');
        /* すべての (a, b)（0≦a<b≦20）を調べて，条件で 1 組に決まるかを確かめる */
        const all2 = []; for (let x = 0; x <= MX; x++) for (let y = x + 1; y <= MX; y++) all2.push({ x, y, s: ST(ks.concat([x, y])) });
        const cd = { mean: (s) => s.mean.eq(st.mean), med: (s) => s.med.eq(st.med), mode: (s) => s.modes.length === 1 && s.modes[0] === st.modes[0], range: (s) => s.range === st.range };
        const sets = [['mean', 'med'], ['mean', 'med', 'mode'], ['mean', 'med', 'range']];
        for (const cs of sets) {
          if (cs.includes('mode') && st.modes.length !== 1) continue;
          const sl = all2.filter((p) => cs.every((k) => cd[k](p.s)));
          if (sl.length === 1 && sl[0].x === a && sl[0].y === b) {
            const mm = cand.filter(([x, y]) => cd.med(ST(ks.concat([x, y]))));
            return { ks, a, b, st, cs, cand, mm, known, S };
          }
        }
        throw new Error('1 組に決まらない');
      }, (z) => z.mm.length >= (z.cs.length === 2 ? 1 : 2) && new Set(z.ks).size >= 5, 6000);
      const { ks, a, b, st, cs, cand, mm, known, S } = o, M = dz(st.mean), Md = dz(st.med);
      const pos = r.sample(seq(0, 7), 2).sort((p, q) => p - q), show = [], rest = ks.slice();
      for (let t = 0; t < 8; t++) show.push(t === pos[0] ? 'a' : t === pos[1] ? 'b' : String(rest.shift()));
      const extra = cs[2] === 'mode' ? `，最頻値は ${st.modes[0]} 点だけ` : cs[2] === 'range' ? `，範囲は ${st.range} 点` : '';
      const pr = (p) => `$(${p[0]},\\ ${p[1]})$`;
      const after = cs.length === 2 ? `このうち中央値が ${Md} 点になるのは ${pr([a, b])} だけ。`
        : `このうち中央値が ${Md} 点になるのは ${mm.map(pr).join('，')}。さらに${cs[2] === 'mode' ? `最頻値が ${st.modes[0]} 点だけ` : `範囲が ${st.range} 点`}になるのは ${pr([a, b])} だけ。`;
      return {
        q: `次のデータは，8 人の${nmw}を調べたものです。ただし，$a$，$b$ は 0 以上 ${MX} 以下の整数で，$a<b$ とします。\n$${show.join(',\\ ')}$\nこのデータの平均値は ${M} 点，中央値は ${Md} 点${extra}でした。$a$，$b$ の値を求めなさい。`,
        a: `$a=${a}$，$b=${b}$`,
        e: `【考え方】平均値から $a+b$ を求め，$a<b$ の組を書き出して，中央値などの条件で 1 組に絞る。\n合計は $${M}\\times 8=${sum(ks) + S}$（点）。$a$，$b$ 以外の 6 人の合計は ${known} 点だから，$a+b=${sum(ks) + S}-${known}=${S}$\n$a<b$ で $a+b=${S}$ を満たす $(a,\\ b)$ は ${cand.map(pr).join('，')} の ${cand.length} 組。\n8 個の中央値は 4 番目と 5 番目の平均。各組の中央値は ${cand.map((p) => `${pr(p)} で ${dz(ST(ks.concat(p)).med)} 点`).join('，')}\n${after}\n小さい順に並べると $${st.s.join(',\\ ')}$ で，中央値は 4 番目と 5 番目の平均 ${Md} 点。よって $a=${a}$，$b=${b}$`,
        spec: { ks, a, b, cs },
      };
    } });

  /* ---- 1 人加えたとき，最頻値と中央値が等しくなる値 ---- */
  T({ id: 'shiryo_x_ex_mode_median', unit: U, sub: 'daihyo', level: 3, name: '1 人の得点を加えたとき，最頻値と中央値が等しくなる得点を求める', kw: '最頻値 中央値 等しい 1人加える 場合分け 小テスト 応用',
    instr: Q, sp: 28, pts: 5, aw: 80,
    gen(r) {
      const o = tryUntil(() => {
        const ks = seq(1, 7).map(() => r.int(2, 10)), res = [];
        for (let x = 0; x <= 10; x++) { const s = ST(ks.concat([x])); res.push({ x, s, ok: s.modes.length === 1 && s.med.eq(s.modes[0]) }); }
        return { ks, res, S: res.filter((z) => z.ok).map((z) => z.x), uni: res.filter((z) => z.s.modes.length === 1) };
      }, (z) => z.S.length === 1 && z.uni.length >= 2 && z.uni.length <= 4 && z.uni.length > z.S.length && new Set(z.ks).size >= 4 && ST(z.ks).modes.length >= 2, 6000);
      const { ks, S, uni } = o, ks2 = r.shuffle(ks);
      const one = (z) => `$x=${z.x}$ のとき最頻値 ${z.s.modes[0]} 点・中央値 ${dz(z.s.med)} 点`;
      return {
        q: `次のデータは，7 人が受けた 10 点満点の小テストの得点です。\n$${ks2.join(',\\ ')}$\nここに，あとから受けた 1 人の得点 $x$ 点を加えて 8 人のデータにしたところ，最頻値がただ 1 つに決まり，その最頻値と中央値が等しくなりました。$x$ の値を求めなさい。ただし，$x$ は 0 以上 10 以下の整数とします。`,
        a: `$x=${S[0]}$`,
        e: `【考え方】7 人の最頻値が 2 つ以上あるので，$x$ を加えて最頻値がただ 1 つに決まる場合を調べ，そのときの中央値とくらべる。\n7 人のデータを小さい順に並べると $${ks.slice().sort((p, q) => p - q).join(',\\ ')}$ で，最頻値は ${ST(ks).modes.join(' 点と ')} 点の ${ST(ks).modes.length} つある。\n8 人の最頻値がただ 1 つに決まるのは，$x$ がこのどれかと等しいときだけ（加えた値の度数が 1 つ多くなる）。\n8 人の中央値は 4 番目と 5 番目の平均。\n${uni.map(one).join('\n')}\n最頻値と中央値が等しいのは $x=${S[0]}$`,
        spec: { ks },
      };
    } });

  /* ---- 誤っていた記録を直したときの平均値・中央値（大問） ---- */
  T({ id: 'shiryo_x_exb_misrecord', kind: 'block', unit: U, sub: 'nyushi', level: 4, name: '誤っていた得点を直したときの平均値と中央値（誤っていた得点をすべて求める）', kw: '入試 平均値 中央値 誤り 訂正 記録のまちがい 変わらない すべて求める 場合分け',
    gen(r) {
      const o = tryUntil(() => {
        const xs = seq(1, 10).map(() => r.int(15, 48)), inc = r.pick([5, 10, 15, 20]), s0 = ST(xs), ok = new Set(), bad = new Set();
        xs.forEach((v, i) => { const ys = xs.slice(); ys[i] = v + inc; if (v + inc > 50) return; const s1 = ST(ys); chkEq(s1.mean.sub(s0.mean), F(inc, 10), '平均値の増え方'); (s1.med.eq(s0.med) ? ok : bad).add(v); });
        return { xs, inc, s0, ok: [...ok].filter((v) => !bad.has(v)).sort((p, q) => p - q), amb: [...ok].filter((v) => bad.has(v)), bad: [...bad].filter((v) => !ok.has(v)).sort((p, q) => p - q), over: [...new Set(xs.filter((v) => v + inc > 50))].sort((p, q) => p - q) };
      }, (z) => z.ok.length >= 2 && z.ok.length <= 5 && z.bad.length >= 1 && z.amb.length === 0 && new Set(z.xs).size >= 9 && z.s0.mean.mul(10).isInt, 6000);
      const { xs, inc, s0, ok, bad, over } = o, s = s0.s;
      return {
        instr: `次のデータは，ある班の 10 人が受けた漢字テスト（50 点満点）の得点です。\n$${xs.join(',\\ ')}$\n次の問いに答えなさい。`,
        items: [
          { q: '10 人の得点の平均値を求めなさい。', a: `${dz(s0.mean)} 点`,
            e: `【考え方】平均値は（得点の合計）÷（人数）。\n合計は $${xs.join('+')}=${sum(xs)}$\n$${sum(xs)}\\div 10=${dz(s0.mean)}$（点）`, sp: 10, pts: 3, lv: 1 },
          { q: '10 人の得点の中央値を求めなさい。', a: `${dz(s0.med)} 点`,
            e: `【考え方】10 人（偶数）の中央値は，小さい順に並べたときの 5 番目と 6 番目の平均。\n小さい順に並べると $${s.join(',\\ ')}$\n5 番目は ${s[4]}，6 番目は ${s[5]} だから $(${s[4]}+${s[5]})\\div 2=${dz(s0.med)}$（点）`, sp: 12, pts: 3, lv: 1 },
          { q: `あとで，10 人のうち 1 人の得点が誤っていたことがわかりました。その得点を正しく直すと，平均値は ${dz(F(inc, 10))} 点高くなり，中央値は変わりませんでした。誤っていた得点として考えられるものをすべて求めなさい。`, aw: 80,
            a: `${ok.join('，')} 点`,
            e: (() => {
              const cs = [...new Set(xs)].filter((v) => v + inc <= 50).sort((p, q) => p - q).map((v) => { const ys = xs.slice(); ys[ys.indexOf(v)] = v + inc; return `${v} 点のとき ${dz(ST(ys).med)} 点`; });
              const rows3 = []; for (let i = 0; i < cs.length; i += 3) rows3.push(cs.slice(i, i + 3).join('，'));
              return `【考え方】平均値の増え方から，直した得点の増えた分がわかる。そのうえで，誤っていた得点を 1 つずつ直してみて，中央値が変わるかどうかを調べる。\n平均値が ${dz(F(inc, 10))} 点高くなったので，合計は $${dz(F(inc, 10))}\\times 10=${inc}$（点）増えた。つまり，正しい得点は誤っていた得点に ${inc} 点を加えたもの。${over.length ? `${over.join('，')} 点は ${inc} 点を加えると 50 点をこえるので除く。` : ''}\nもとの中央値は ${dz(s0.med)} 点（5 番目 ${s[4]} 点と 6 番目 ${s[5]} 点の平均）。誤っていた得点が次のときの，直したあとの中央値は\n${rows3.join('\n')}\nもとの中央値 ${dz(s0.med)} 点のままなのは ${ok.join('，')} 点のとき。`;
            })(),
            sp: 30, pts: 6, lv: 4 },
        ],
        spec: { xs, inc },
      };
    } });

  /* ---- 1 人加わったときの中央値と平均値から，その人の記録をすべて求める（大問） ---- */
  T({ id: 'shiryo_x_exb_join_all', kind: 'block', unit: U, sub: 'nyushi', level: 4, name: '1 人加わったときの中央値と平均値の条件から，加わった人の得点をすべて求める', kw: '入試 中央値 平均値 1人加わる 範囲 すべて求める 場合分け 得点',
    gen(r) {
      const MX = 30;
      const o = tryUntil(() => {
        const xs = seq(1, 9).map(() => r.int(3, 28)), s0 = ST(xs), res = [];
        for (let x = 0; x <= MX; x++) res.push({ x, s: ST(xs.concat([x])) });
        const meds = [...new Set(res.map((z) => dz(z.s.med)))].map((md) => {
          const Sm = res.filter((z) => dz(z.s.med) === md).map((z) => z.x), S = Sm.filter((x) => F(x).cmp(s0.mean) > 0);
          return { md, Sm, S };
        }).filter((z) => z.S.length >= 2 && z.S.length <= 6 && z.Sm.length > z.S.length);
        if (!meds.length) throw new Error('条件に合う中央値がない');
        return Object.assign({ xs, s0 }, r.pick(meds));
      }, (z) => new Set(z.xs).size >= 8 && z.s0.mean.mul(10).isInt, 6000);
      const { xs, s0, md, Sm, S } = o, s = s0.s;
      const iv = (A) => (A[A.length - 1] - A[0] === A.length - 1 && A.length > 2 ? `${A[0]} 以上 ${A[A.length - 1]} 以下の整数の` : A.join('，') + ' の');
      return {
        instr: `次のデータは，ある班の 9 人の的当てゲームの得点です。\n$${xs.join(',\\ ')}$\n次の問いに答えなさい。`,
        items: [
          { q: '9 人の得点の範囲を求めなさい。', a: `${s0.range} 点`,
            e: `【考え方】範囲は（最大値）−（最小値）。\n最大は ${s[8]} 点，最小は ${s[0]} 点だから $${s[8]}-${s[0]}=${s0.range}$（点）`, sp: 8, pts: 3, lv: 1 },
          { q: '9 人の得点の中央値と平均値を求めなさい。', a: `中央値 ${s[4]} 点，平均値 ${dz(s0.mean)} 点`,
            e: `【考え方】中央値は小さい順に並べた真ん中の値，平均値は（合計）÷（人数）。\n小さい順に並べると $${s.join(',\\ ')}$ で，9 人（奇数）だから中央値は 5 番目の ${s[4]} 点\n合計は ${sum(xs)} だから，平均値は $${sum(xs)}\\div 9=${dz(s0.mean)}$（点）`, sp: 14, pts: 4, lv: 2 },
          { q: `この班に 1 人が加わって 10 人になったところ，10 人の中央値は ${md} 点になり，10 人の平均値は 9 人の平均値より高くなりました。加わった人の得点として考えられるものをすべて求めなさい。ただし，得点は 0 以上 ${MX} 以下の整数とします。`, aw: 80,
            a: `${S.join('，')} 点`,
            e: `【考え方】加わった人の得点を $x$ 点とし，$x$ の大きさで 5 番目と 6 番目の値がどう変わるかを場合分けして，中央値の条件を調べる。\n9 人を小さい順に並べると $${s.join(',\\ ')}$。10 人の中央値は 5 番目と 6 番目の平均。\n$x\\leqq ${s[3]}$ のとき $(${s[3]}+${s[4]})\\div 2=${dz(F(s[3] + s[4], 2))}$，$${s[3]}\\leqq x\\leqq ${s[5]}$ のとき $(x+${s[4]})\\div 2$，$x\\geqq ${s[5]}$ のとき $(${s[4]}+${s[5]})\\div 2=${dz(F(s[4] + s[5], 2))}$（点）\n中央値が ${md} 点になるのは $x$ が ${iv(Sm)}とき。\n平均値が高くなるのは，$x$ が 9 人の平均値 ${dz(s0.mean)} 点より大きいとき。\n両方を満たすのは ${S.join('，')} 点`,
            sp: 30, pts: 6, lv: 4 },
        ],
        spec: { xs, md },
      };
    } });
})();
