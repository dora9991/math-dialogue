/* ================================================================
   x_olym_baai.js — 数学オリンピックに挑戦：場合の数（補習・得意な人向け）
   すべてオリジナル（数学オリンピック予選などによく出る「考え方の型」を参考にした自作）。
   答えは gen の中で，すべての場合を作って数える方法（全数調べ）で検算し，解説の式の値と比べる。
   書き方は docs/HOSHU_TASK.md。
   ================================================================ */
(() => {
  'use strict';
  const U = 'olym', SUB = 'baai';
  const I = '次の問いに答えなさい。';
  const KW = '数学オリンピック 難問 挑戦 場合の数 ';

  /* ---------- このファイルの道具 ---------- */
  const C = (n, k) => { if (k < 0 || k > n) return 0; let v = 1; for (let i = 1; i <= k; i++) v = (v * (n - k + i)) / i; return Math.round(v); };
  /* nCk の計算の TeX（\frac{5\times 4}{2\times 1}=10）。問題文で「k か所を選ぶ」と書いた k のまま書く
     （5 か所から 3 か所なら \frac{5\times 4\times 3}{3\times 2\times 1}）。k が 0・1・n のときは値だけ */
  const cTx = (n, k) => {
    if (k <= 1 || k >= n) return String(C(n, k));
    const nu = [], de = [];
    for (let i = 0; i < k; i++) { nu.push(n - i); de.push(k - i); }
    return `\\frac{${nu.join('\\times ')}}{${de.join('\\times ')}}=${C(n, k)}`;
  };
  const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
  const factTx = (n) => Array.from({ length: n }, (_, i) => n - i).join('\\times ') + '=' + fact(n);
  const sum = (xs) => xs.reduce((s, v) => s + v, 0);
  const prod = (xs) => xs.reduce((s, v) => s * v, 1);
  const pairTx = (ps) => ps.map(([x, y]) => `(${x},\\ ${y})`).join('，');
  const jl = (xs) => xs.join('，');
  const ABC = ['A', 'B', 'C', 'D', 'E', 'F'];
  /* 0〜n−1 の並べ方をすべて */
  const perms = (n) => {
    const out = [], cur = [], used = Array(n).fill(false);
    const go = () => { if (cur.length === n) { out.push(cur.slice()); return; } for (let i = 0; i < n; i++) if (!used[i]) { used[i] = true; cur.push(i); go(); cur.pop(); used[i] = false; } };
    go(); return out;
  };

  /* ---- ごばんの目の道：A(0,0) から B(W,H) までの最短の道順をすべて作る（通る点の列） ---- */
  const allPaths = (W, H) => {
    const out = [], n = W + H;
    for (let m = 0; m < 1 << n; m++) {
      let c = 0; for (let i = 0; i < n; i++) if ((m >> i) & 1) c++;
      if (c !== W) continue;
      const pts = [[0, 0]]; let x = 0, y = 0;
      for (let i = 0; i < n; i++) { if ((m >> i) & 1) x++; else y++; pts.push([x, y]); }
      out.push(pts);
    }
    return out;
  };
  const hasPt = (ps, p) => ps.some((q) => q[0] === p[0] && q[1] === p[1]);
  const hasSeg = (ps, a, b) => ps.some((q, i) => i > 0 && ps[i - 1][0] === a[0] && ps[i - 1][1] === a[1] && q[0] === b[0] && q[1] === b[1]);
  /* 道の一部分（p から q まで）：（→ 3 個，↑ 2 個）と，その道順の数の計算 */
  const leg = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1]; return { v: C(dx + dy, dy), s: `（→ ${dx} 個，↑ ${dy} 個）`, t: cTx(dx + dy, Math.min(dx, dy)) }; };
  const ARROW = '右へ 1 区画を →，上へ 1 区画を ↑ と書くと，道順は → と ↑ の並べ方。→ が $a$ 個，↑ が $b$ 個なら，$(a+b)$ か所から → の $a$ か所（または ↑ の $b$ か所）を選ぶ選び方の数。';
  const gridFig = (W, H, marks) => {
    const o = [];
    for (let x = 0; x <= W; x++) o.push(DK.seg([x, 0], [x, H], { w: 1.4 }));
    for (let y = 0; y <= H; y++) o.push(DK.seg([0, y], [W, y], { w: 1.4 }));
    o.push(DK.pt([0, 0], 'A', 'sw'), DK.pt([W, H], 'B', 'ne'));
    return exFit(o.concat(marks), [], 0.5, 160);
  };
  const ROAD = '右の図のような，ごばんの目の道があります。';

  /* ---- ごばんの目の道：必ず通る点 ---- */
  T({ id: 'olym_baai_path_via', unit: U, sub: SUB, level: 2, name: 'ごばんの目の道の最短の道順（必ず通る点）', kw: KW + '最短の道順 ごばんの目 積の法則 組み合わせ 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const W = r.int(4, 6), H = r.int(3, 4), two = r.chance(0.35);
      const ip = () => [r.int(1, W - 1), r.int(1, H - 1)];
      const via = two ? tryUntil(() => [ip(), ip()], ([p, q]) => q[0] > p[0] && q[1] > p[1]) : [ip()];
      const stops = [[0, 0], ...via, [W, H]], names = ['A', ...(two ? ['P', 'Q'] : ['P']), 'B'];
      const legs = stops.slice(1).map((q, i) => leg(stops[i], q)), ans = prod(legs.map((l) => l.v));
      /* 検算：道順をすべて作り，通る点を調べて数える */
      chkEq(allPaths(W, H).filter((ps) => via.every((p) => hasPt(ps, p))).length, ans, 'path via');
      const lines = [two ? '【考え方】P，Q を通る道順の数は，（A から P）（P から Q）（Q から B）の道順の数の積になる（積の法則）。'
        : '【考え方】P を通る道順の数は，（A から P までの道順の数）×（P から B までの道順の数）になる（積の法則）。', ARROW];
      legs.forEach((l, i) => lines.push(`${names[i]} から ${names[i + 1]} まで${l.s}：$${l.t}$（通り）`));
      lines.push(`よって $${legs.map((l) => l.v).join('\\times ')}=${ans}$（通り）`);
      const marks = via.map((p, i) => DK.pt(p, names[i + 1], 'ne', { dot: true }));
      return { q: `${ROAD}A 地点から B 地点まで遠回りをしないで行くとき，${two ? 'P 地点と Q 地点の両方' : 'P 地点'}を通る道順は何通りありますか。`,
        a: `${ans} 通り`, e: lines.join('\n'), fig: gridFig(W, H, marks) };
    } });

  /* ---- ごばんの目の道：通れない地点・道（全体からひく） ---- */
  T({ id: 'olym_baai_path_avoid', unit: U, sub: SUB, level: 3, name: 'ごばんの目の道の最短の道順（通れない地点・道）', kw: KW + '最短の道順 ごばんの目 通れない 全体からひく 余事象 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const W = r.int(4, 6), H = r.int(3, 4), v = r.pick(['pt', 'pt', 'seg', 'via']);
      const A = [0, 0], B = [W, H], ip = () => [r.int(1, W - 1), r.int(1, H - 1)];
      const all = allPaths(W, H), tot = leg(A, B), X_ = (p) => [DK.seg([p[0] - 0.2, p[1] - 0.2], [p[0] + 0.2, p[1] + 0.2], { w: 3.6 }), DK.seg([p[0] - 0.2, p[1] + 0.2], [p[0] + 0.2, p[1] - 0.2], { w: 3.6 })];
      const L = [], go = 'A 地点から B 地点まで遠回りをしないで行く道順は何通りありますか。';
      let q, ans, bf, marks;
      if (v === 'pt') {
        const X = ip(), l1 = leg(A, X), l2 = leg(X, B), vx = l1.v * l2.v;
        ans = tot.v - vx; bf = all.filter((ps) => !hasPt(ps, X)).length; marks = X_(X);
        q = `${ROAD}× 印の地点は通れません。${go}`;
        L.push('【考え方】「全部の道順」から「× 印の地点を通る道順」をひく。', ARROW,
          `全部：A から B まで${tot.s}：$${tot.t}$（通り）`,
          `A から × の地点まで${l1.s}：$${l1.t}$（通り）`, `× の地点から B まで${l2.s}：$${l2.t}$（通り）`,
          `× の地点を通る道順は $${l1.v}\\times ${l2.v}=${vx}$（通り）`, `よって $${tot.v}-${vx}=${ans}$（通り）`);
      } else if (v === 'seg') {
        const hz = r.chance(0.5), S1 = hz ? [r.int(1, W - 2), r.int(1, H - 1)] : [r.int(1, W - 1), r.int(1, H - 2)], S2 = hz ? [S1[0] + 1, S1[1]] : [S1[0], S1[1] + 1];
        const l1 = leg(A, S1), l2 = leg(S2, B), vs = l1.v * l2.v, e1 = hz ? '左のはし' : '下のはし', e2 = hz ? '右のはし' : '上のはし';
        ans = tot.v - vs; bf = all.filter((ps) => !hasSeg(ps, S1, S2)).length; marks = X_(G2.mid(S1, S2));
        q = `${ROAD}× 印のついた道は通れません。${go}`;
        L.push('【考え方】「全部の道順」から「× 印の道を通る道順」をひく。', ARROW,
          `全部：A から B まで${tot.s}：$${tot.t}$（通り）`,
          `A から × の道の${e1}まで${l1.s}：$${l1.t}$（通り）`, `× の道の${e2}から B まで${l2.s}：$${l2.t}$（通り）`,
          `× の道を通る道順は $${l1.v}\\times ${l2.v}=${vs}$（通り）`, `よって $${tot.v}-${vs}=${ans}$（通り）`);
      } else {
        const [P, X] = tryUntil(() => [ip(), ip()], ([p, x]) => (x[0] < p[0] && x[1] < p[1]) || (x[0] > p[0] && x[1] > p[1]));
        const before = X[0] < P[0], lAP = leg(A, P), lPB = leg(P, B), vp = lAP.v * lPB.v;
        const seq = before ? [A, X, P, B] : [A, P, X, B], sn = before ? ['A', '×', 'P', 'B'] : ['A', 'P', '×', 'B'];
        const ls = seq.slice(1).map((p, i) => leg(seq[i], p)), both = prod(ls.map((l) => l.v));
        ans = vp - both; bf = all.filter((ps) => hasPt(ps, P) && !hasPt(ps, X)).length;
        marks = [DK.pt(P, 'P', 'ne', { dot: true })].concat(X_(X));
        q = `${ROAD}A 地点から B 地点まで遠回りをしないで行くとき，P 地点は必ず通り，× 印の地点は通らない道順は何通りありますか。`;
        const nm = (s) => (s === '×' ? '× の地点' : s + ' ');
        L.push('【考え方】「P を通る道順」から「P と × 印の地点の両方を通る道順」をひく。', ARROW,
          `P を通る：A から P まで${lAP.s} $${lAP.t}$ 通り，P から B まで${lPB.s} $${lPB.t}$ 通りで，$${lAP.v}\\times ${lPB.v}=${vp}$（通り）`,
          `P と × の地点の両方を通るのは ${sn.join(' → ')} の順に進むとき。` + ls.map((l, i) => `${nm(sn[i])}から ${nm(sn[i + 1])}まで${l.s} $${l.t}$ 通り`).join('，') + `で，$${ls.map((l) => l.v).join('\\times ')}=${both}$（通り）`,
          `よって $${vp}-${both}=${ans}$（通り）`);
      }
      chkEq(bf, ans, 'path avoid ' + v);
      return { q, a: `${ans} 通り`, e: L.join('\n'), fig: gridFig(W, H, marks) };
    } });

  /* ---- 階段ののぼり方（前の段までの数をたす） ---- */
  T({ id: 'olym_baai_stairs', unit: U, sub: SUB, level: 2, name: '階段ののぼり方（前の段までの数をたしていく）', kw: KW + '階段 のぼり方 前の 2 つの和 フィボナッチ数列 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['12', '12', '13', '123', 'brk']);
      /* 検算用：のぼり方を 1 つずつたどって数える（bad 段目はふめない） */
      const walk = (n, steps, bad) => { let c = 0; const go = (h) => { if (h === n) { c++; return; } steps.forEach((s) => { const h2 = h + s; if (h2 <= n && h2 !== bad) go(h2); }); }; go(0); return c; };
      const tab = (steps, N) => { const f = [1]; for (let i = 1; i <= N; i++) f.push(sum(steps.map((s) => (i - s >= 0 ? f[i - s] : 0)))); return f; };
      let q, ans, L;
      if (v === 'brk') {
        const n = r.int(8, 12), k = r.int(3, n - 3), f = tab([1, 2], n), M = Math.max(k - 1, n - k - 1);
        ans = f[k - 1] * f[n - k - 1];
        chkEq(walk(n, [1, 2], k), ans, 'stairs brk');
        q = `${n} 段の階段を，1 回に 1 段か 2 段ずつのぼります。下から ${k} 段目はこわれていてふむことができないとき，のぼり方は全部で何通りありますか。`;
        L = [`【考え方】${k} 段目はふめないから，${k - 1} 段目から 2 段で ${k + 1} 段目へ進むしかない。（${k - 1} 段目までののぼり方）×（${k + 1} 段目から ${n} 段目までののぼり方）を求める。`,
          `1 段か 2 段ずつのぼるとき，ある段に着く直前は 1 段下か 2 段下にいるから，前の 2 つの数をたしていく。1 段，2 段，3 段，… のぼるときののぼり方は順に ${jl(f.slice(1, M + 1))}（通り）`,
          `${k - 1} 段目まで：${f[k - 1]} 通り`, `${k + 1} 段目から ${n} 段目まで（${n - k - 1} 段分）：${f[n - k - 1]} 通り`,
          `よって $${f[k - 1]}\\times ${f[n - k - 1]}=${ans}$（通り）`];
      } else {
        const steps = v.split('').map(Number), n = v === '12' ? r.int(7, 14) : v === '13' ? r.int(8, 14) : r.int(6, 10);
        const f = tab(steps, n); ans = f[n];
        chkEq(walk(n, steps, -1), ans, 'stairs ' + v);
        const how = v === '12' ? '1 段か 2 段' : v === '13' ? '1 段か 3 段' : '1 段か 2 段か 3 段';
        q = `${n} 段の階段を，1 回に ${how}ずつのぼります。のぼり方は全部で何通りありますか。`;
        if (v === '12') L = ['【考え方】ある段に着く直前は，1 段下か 2 段下にいる。だから（その段までののぼり方）＝（1 段下までののぼり方）＋（2 段下までののぼり方）。',
          '1 段目までは 1 通り，2 段目までは 2 通り（1 段＋1 段，2 段）', '3 段目からは前の 2 つの数をたしていくと，1 段目から順に'];
        else if (v === '13') L = ['【考え方】ある段に着く直前は，1 段下か 3 段下にいる。だから（その段までののぼり方）＝（1 段下までののぼり方）＋（3 段下までののぼり方）。',
          '1 段目までは 1 通り，2 段目までは 1 通り（1 段＋1 段），3 段目までは 2 通り（1 段＋1 段＋1 段，3 段）', '4 段目からは「1 つ前」と「3 つ前」の数をたしていくと，1 段目から順に'];
        else L = ['【考え方】ある段に着く直前は，1 段下か 2 段下か 3 段下にいる。だから（その段までののぼり方）は，1 段下・2 段下・3 段下までののぼり方の和。',
          '1 段目までは 1 通り，2 段目までは 2 通り（1＋1，2），3 段目までは 4 通り（1＋1＋1，1＋2，2＋1，3）', '4 段目からは前の 3 つの数をたしていくと，1 段目から順に'];
        L.push(`${jl(f.slice(1, n + 1))}`, `よって ${n} 段目までののぼり方は ${ans} 通り`);
      }
      return { q, a: `${ans} 通り`, e: L.join('\n') };
    } });

  /* ---- 各位の数の和が決まった 3 けたの整数の個数 ---- */
  T({ id: 'olym_baai_digit_sum', unit: U, sub: SUB, level: 2, name: '各位の数の和が決まった 3 けたの整数の個数', kw: KW + '各位の数の和 3 けたの整数 百の位で場合分け 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const S = r.int(4, 25);
      const g = (t) => (t < 0 || t > 18 ? 0 : t <= 9 ? t + 1 : 19 - t);
      const as = []; for (let a = 1; a <= 9; a++) if (g(S - a) > 0) as.push(a);
      const ts = as.map((a) => S - a), cs = ts.map(g), ans = sum(cs);
      let bf = 0; for (let x = 100; x <= 999; x++) if (sum(String(x).split('').map(Number)) === S) bf++;
      chkEq(bf, ans, 'digit sum');
      const L = ['【考え方】百の位の数を決めると，十の位と一の位の数の和が決まる。0〜9 の 2 つの数を十の位・一の位として並べて，和が $t$ になる並べ方は，$t\\leqq 9$ なら $(t+1)$ 通り，$t\\geqq 10$ なら $(19-t)$ 通り。'];
      if (as[0] > 1) L.push(`十の位と一の位の和は 18 以下だから，百の位は ${as[0]} 以上`);
      if (as[as.length - 1] < 9) L.push(`十の位と一の位の和は 0 以上だから，百の位は ${as[as.length - 1]} 以下`);
      L.push(`百の位が ${jl(as)} のとき，十の位と一の位の和は順に ${jl(ts)}`, `その並べ方は順に ${jl(cs)}（通り）`, `よって $${cs.join('+')}=${ans}$（個）`);
      return { q: `各位の数の和が ${S} になる 3 けたの整数は何個ありますか。`, a: `${ans} 個`, e: L.join('\n') };
    } });

  /* ---- 方眼の中の長方形・正方形の個数 ---- */
  T({ id: 'olym_baai_rect', unit: U, sub: SUB, level: 2, name: '方眼の中の長方形・正方形の個数', kw: KW + '方眼 長方形の個数 正方形の個数 線を 2 本ずつ選ぶ 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const m = r.int(3, 6), n = r.int(2, Math.min(5, m)), v = r.pick(['rect', 'rect', 'sq', 'nonsq']);
      const nr = C(m + 1, 2) * C(n + 1, 2), sz = Array.from({ length: n }, (_, i) => i + 1), sqs = sz.map((k) => (m - k + 1) * (n - k + 1)), ns = sum(sqs);
      /* 検算：左下と右上の頂点の組をすべて調べる */
      let br = 0, bs = 0;
      for (let x1 = 0; x1 <= m; x1++) for (let x2 = x1 + 1; x2 <= m; x2++) for (let y1 = 0; y1 <= n; y1++) for (let y2 = y1 + 1; y2 <= n; y2++) { br++; if (x2 - x1 === y2 - y1) bs++; }
      chkEq(br, nr, 'rect'); chkEq(bs, ns, 'sq');
      const ans = v === 'rect' ? nr : v === 'sq' ? ns : nr - ns;
      const q0 = `右の図は，たて ${n} ます，横 ${m} ますの方眼です。方眼の線を辺とする`;
      const q = q0 + (v === 'rect' ? '長方形（正方形もふくむ）は全部で何個ありますか。' : v === 'sq' ? '正方形（大きさのちがうものもふくむ）は全部で何個ありますか。' : '長方形のうち，正方形でないものは何個ありますか。');
      const rl = [`たての線は ${m + 1} 本あるから，2 本の選び方は $${cTx(m + 1, 2)}$（通り）`, `横の線は ${n + 1} 本あるから，2 本の選び方は $${cTx(n + 1, 2)}$（通り）`];
      let L;
      if (v === 'rect') L = ['【考え方】長方形は，たての線から 2 本，横の線から 2 本を選ぶと 1 つに決まる。', ...rl, `よって $${C(m + 1, 2)}\\times ${C(n + 1, 2)}=${nr}$（個）`];
      else if (v === 'sq') L = [`【考え方】正方形を 1 辺の長さ（何ます分か）で分けて数える。1 辺が $k$ ますの正方形は，横に $(${m}-k+1)$ 通り，たてに $(${n}-k+1)$ 通りの置き場所がある。`,
        ...sz.map((k) => `1 辺 ${k} ます：$${m - k + 1}\\times ${n - k + 1}=${sqs[k - 1]}$（個）`), `よって $${sqs.join('+')}=${ns}$（個）`];
      else L = ['【考え方】長方形（正方形もふくむ）の個数から，正方形の個数をひく。長方形は，たての線から 2 本，横の線から 2 本を選ぶと 1 つに決まる。', ...rl,
        `長方形（正方形もふくむ）は $${C(m + 1, 2)}\\times ${C(n + 1, 2)}=${nr}$（個）`,
        `正方形は，1 辺 ${jl(sz)} ますのものが順に ${sz.map((k) => `$${m - k + 1}\\times ${n - k + 1}$`).join('，')} 個で，$${sqs.join('+')}=${ns}$（個）`,
        `よって $${nr}-${ns}=${ans}$（個）`];
      const o = [];
      for (let x = 0; x <= m; x++) o.push(DK.seg([x, 0], [x, n], { w: 1.4 }));
      for (let y = 0; y <= n; y++) o.push(DK.seg([0, y], [m, y], { w: 1.4 }));
      return { q, a: `${ans} 個`, e: L.join('\n'), fig: exFit(o, [], 0.3, 130) };
    } });

  /* ---- 必ず〜になるには少なくとも何個（はとの巣の原理） ---- */
  T({ id: 'olym_baai_pigeon', unit: U, sub: SUB, level: 2, name: '必ず〜になるには少なくとも何個（いちばん運の悪い場合）', kw: KW + 'はとの巣の原理 鳩の巣 少なくとも 最悪の場合 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['color', 'lim', 'sum']);
      let q, ans, L;
      if (v === 'color') {
        const c = r.int(3, 5), k = r.int(2, 4), cols = ['赤', '青', '黄', '緑', '白'].slice(0, c);
        ans = c * (k - 1) + 1;
        /* 検算：各色の個数（0〜k）の組をすべて調べ，どの色も k 個未満になる最大の個数を求める */
        let mx = 0; const go = (i, t, ok) => { if (i === c) { if (ok) mx = Math.max(mx, t); return; } for (let x = 0; x <= k; x++) go(i + 1, t + x, ok && x < k); }; go(0, 0, true);
        chkEq(mx + 1, ans, 'pigeon color');
        q = `袋の中に，${cols.join('・')}の ${c} 色の玉が 10 個ずつ入っています。中を見ないで玉を取り出すとき，同じ色の玉が必ず ${k} 個以上ふくまれるようにするには，少なくとも何個の玉を取り出せばよいですか。`;
        L = [`【考え方】いちばん運の悪い場合（同じ色の玉がなかなか ${k} 個にならない場合）を考える（はとの巣の原理）。`,
          `どの色も ${k - 1} 個ずつなら，$${c}\\times ${k - 1}=${c * (k - 1)}$（個）取り出しても，同じ色の玉は ${k} 個にならない`,
          `しかし，もう 1 個取り出すと，その玉は ${c} 色のどれかで，その色の ${k} 個目になる`,
          `よって $${c * (k - 1)}+1=${ans}$（個）`];
      } else if (v === 'lim') {
        const [R, Wh, Bl] = tryUntil(() => [r.int(3, 12), r.int(3, 12), r.int(3, 12)], (z) => new Set(z).size === 3);
        const cnt = { 赤: R, 白: Wh, 青: Bl }, head = `袋の中に，赤玉が ${R} 個，白玉が ${Wh} 個，青玉が ${Bl} 個入っています。中を見ないで 1 個ずつ玉を取り出すとき，`;
        /* 検算：取り出す玉の色ごとの個数の組をすべて調べる（ok が成り立たない最大の個数 ＋ 1） */
        const worst = (ok) => { let mx = 0; for (let a = 0; a <= R; a++) for (let b = 0; b <= Wh; b++) for (let c = 0; c <= Bl; c++) if (!ok(a, b, c)) mx = Math.max(mx, a + b + c); return mx + 1; };
        if (r.chance(0.5)) {
          const m = r.int(2, Math.min(4, R)), s = Wh + Bl;
          ans = s + m; chkEq(worst((a) => a >= m), ans, 'pigeon red');
          q = `${head}赤玉が必ず ${m} 個以上ふくまれるようにするには，少なくとも何個取り出せばよいですか。`;
          L = ['【考え方】いちばん運の悪い場合を考える。赤玉でない玉を先に全部取り出してしまう場合が，いちばん運が悪い。',
            `白玉と青玉を全部（$${Wh}+${Bl}=${s}$ 個）取り出し，さらに赤玉を ${m - 1} 個取り出すと，$${s}+${m - 1}=${s + m - 1}$（個）取り出しても赤玉は ${m - 1} 個しかない`,
            `もう 1 個取り出すと，残っているのは赤玉だけだから，赤玉が ${m} 個になる`, `よって $${s + m - 1}+1=${ans}$（個）`];
        } else {
          const so = Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x]), s = cnt[so[0]] + cnt[so[1]];
          ans = s + 1; chkEq(worst((a, b, c) => a > 0 && b > 0 && c > 0), ans, 'pigeon 3 colors');
          q = `${head}3 色すべての玉が必ずふくまれるようにするには，少なくとも何個取り出せばよいですか。`;
          L = ['【考え方】いちばん運の悪い場合を考える。個数の多い 2 色の玉を先に全部取り出してしまう場合が，いちばん運が悪い。',
            `多い 2 色は${so[0]}玉と${so[1]}玉で，合わせて $${cnt[so[0]]}+${cnt[so[1]]}=${s}$（個）。この ${s} 個を取り出しても，まだ 2 色しかない`,
            `もう 1 個取り出すと，残っているのは${so[2]}玉だけだから，3 色そろう`, `よって $${s}+1=${ans}$（個）`];
        }
      } else {
        const N = r.int(10, 16), h = Math.floor(N / 2), odd = N % 2 === 1;
        ans = odd ? h + 2 : h + 1;
        /* 検算：1〜N の数の選び方をすべて調べ，和が N+1 の 2 数をふくまない選び方の最大の個数を求める */
        let mx = 0;
        for (let s = 0; s < 1 << N; s++) {
          let bad = false, c = 0;
          for (let i = 1; i <= N && !bad; i++) if ((s >> (i - 1)) & 1) { c++; const j = N + 1 - i; if (j > i && (s >> (j - 1)) & 1) bad = true; }
          if (!bad) mx = Math.max(mx, c);
        }
        chkEq(mx + 1, ans, 'pigeon sum');
        q = `1 から ${N} までの ${N} 個の整数の中から，いくつかの数を選びます。どのように選んでも，和が ${N + 1} になる 2 つの数が必ずふくまれるようにするには，少なくとも何個の数を選べばよいですか。`;
        const pr = `$(1,\\ ${N})，(2,\\ ${N - 1})，\\ldots，(${h},\\ ${N + 1 - h})$`;
        L = [`【考え方】和が ${N + 1} になる 2 つの数を組にして考える（はとの巣の原理）。`];
        if (!odd) L.push(`和が ${N + 1} になる 2 つの数の組は ${pr} の ${h} 組で，1 から ${N} までのどの数も，どれか 1 つの組に入る`,
          `各組から 1 個ずつ（たとえば 1 から ${h} まで）選ぶと，${h} 個選んでも和が ${N + 1} になる 2 つの数はない`,
          `${h + 1} 個選ぶと，組は ${h} 組しかないから，どれかの組から 2 個とも選ぶことになり，その 2 つの数の和が ${N + 1} になる`,
          `よって ${ans} 個`);
        else L.push(`和が ${N + 1} になる 2 つの数の組は ${pr} の ${h} 組。${h + 1} だけは相手がない（同じ数を 2 回は選べない）`,
          `1 から ${h + 1} までの ${h + 1} 個を選ぶと，いちばん大きい和でも $${h}+${h + 1}=${N}$ だから，和が ${N + 1} になる 2 つの数はない`,
          `${h + 2} 個選ぶと，${h + 1} 以外の数を少なくとも ${h + 1} 個選ぶ。組は ${h} 組しかないから，どれかの組から 2 個とも選ぶことになる`,
          `よって ${ans} 個`);
      }
      return { q, a: `${ans} 個`, e: L.join('\n') };
    } });

  /* ---------- 地図のぬり分け：図形（軸に平行な辺の多角形）からとなり合いを調べる ---------- */
  const RC = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const edgesOf = (p) => p.map((a, i) => [a, p[(i + 1) % p.length]]);
  const EPS = 1e-9;
  /* 2 つの部分が共有する境界線の長さ */
  const shared = (p1, p2) => {
    let s = 0;
    edgesOf(p1).forEach(([a, b]) => edgesOf(p2).forEach(([c, d]) => {
      if (Math.abs(a[1] - b[1]) < EPS && Math.abs(c[1] - d[1]) < EPS && Math.abs(a[1] - c[1]) < EPS) s += Math.max(0, Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])) - Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])));
      if (Math.abs(a[0] - b[0]) < EPS && Math.abs(c[0] - d[0]) < EPS && Math.abs(a[0] - c[0]) < EPS) s += Math.max(0, Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])) - Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])));
    }));
    return s;
  };
  const onEdge = (v, [c, d]) => Math.abs((d[0] - c[0]) * (v[1] - c[1]) - (d[1] - c[1]) * (v[0] - c[0])) < EPS && v[0] >= Math.min(c[0], d[0]) - EPS && v[0] <= Math.max(c[0], d[0]) + EPS && v[1] >= Math.min(c[1], d[1]) - EPS && v[1] <= Math.max(c[1], d[1]) + EPS;
  const touch = (p1, p2) => p1.some((v) => edgesOf(p2).some((e) => onEdge(v, e))) || p2.some((v) => edgesOf(p1).some((e) => onEdge(v, e)));
  /* 地図を作る：左右の反転，文字（行・左から順），となり合い（境界を共有），点だけで接する部分がないことの確認 */
  const mkMap = (M, mir) => {
    const fx = (p) => (mir ? [M.W - p[0], p[1]] : p.slice());
    const rs = M.rs.map((g) => ({ p: g.p.map(fx), l: fx(g.l), row: g.row })).sort((a, b) => a.row - b.row || a.l[0] - b.l[0]);
    chkEq(Math.round(sum(rs.map((g) => Math.abs(G2.area(g.p)))) * 100), Math.round(M.W * M.H * 100), 'しきつめ');
    const n = rs.length, adj = rs.map(() => Array(n).fill(false));
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const s = shared(rs[i].p, rs[j].p);
      chkOk(s > EPS || !touch(rs[i].p, rs[j].p), '点だけで接する部分がある');
      adj[i][j] = adj[j][i] = s > EPS;
    }
    return { rs, adj, n };
  };
  /* k 色でぬり分ける方法をすべて数える（cond は追加の条件） */
  const colorings = (mp, k, cond) => {
    let c = 0; const col = Array(mp.n).fill(-1);
    const go = (i) => { if (i === mp.n) { if (!cond || cond(col)) c++; return; } for (let x = 0; x < k; x++) { let ok = true; for (let j = 0; j < i; j++) if (mp.adj[i][j] && col[j] === x) ok = false; if (ok) { col[i] = x; go(i + 1); } } col[i] = -1; };
    go(0); return c;
  };
  const mapFig = (mp, names) => {
    const o = mp.rs.map((g) => DK.poly(g.p, [], 'none', { w: 1.6 }));
    mp.rs.forEach((g, i) => o.push(DK.txt(g.l, names[i], { sz: 16 })));
    return exFit(o, [], 0.3, 150);
  };
  const COLS = ['赤', '青', '黄', '緑', '茶'];

  const MAPS = [
    { W: 6, H: 4, rs: [{ p: RC(0, 2, 3, 4), l: [1.5, 3], row: 0 }, { p: RC(3, 2, 6, 4), l: [4.5, 3], row: 0 }, { p: RC(0, 0, 2, 2), l: [1, 1], row: 1 }, { p: RC(2, 0, 4, 2), l: [3, 1], row: 1 }, { p: RC(4, 0, 6, 2), l: [5, 1], row: 1 }] },
    { W: 6, H: 4, rs: [{ p: RC(0, 2, 2, 4), l: [1, 3], row: 0 }, { p: RC(2, 2, 4, 4), l: [3, 3], row: 0 }, { p: RC(4, 2, 6, 4), l: [5, 3], row: 0 }, { p: RC(0, 0, 3, 2), l: [1.5, 1], row: 1 }, { p: RC(3, 0, 6, 2), l: [4.5, 1], row: 1 }] },
    { W: 6, H: 4.4, k4: true, rs: [{ p: RC(0, 3.4, 6, 4.4), l: [3, 3.9], row: 0 },
      { p: [[0, 1], [3, 1], [3, 2.2], [2, 2.2], [2, 3.4], [0, 3.4]], l: [1, 2.2], row: 1 }, { p: RC(2, 2.2, 4, 3.4), l: [3, 2.8], row: 1 },
      { p: [[3, 1], [6, 1], [6, 3.4], [4, 3.4], [4, 2.2], [3, 2.2]], l: [5, 2.2], row: 1 }, { p: RC(0, 0, 6, 1), l: [3, 0.5], row: 2 }] },
    { W: 7, H: 4.5, rs: [{ p: RC(0, 2.5, 7, 4.5), l: [3.5, 3.5], row: 0 }, { p: RC(0, 0, 2.5, 2.5), l: [1.25, 1.25], row: 1 }, { p: RC(2.5, 0, 4.5, 2.5), l: [3.5, 1.25], row: 1 },
      { p: [[4.5, 0], [5.5, 0], [5.5, 1.2], [7, 1.2], [7, 2.5], [4.5, 2.5]], l: [5, 1.85], row: 1 }, { p: RC(5.5, 0, 7, 1.2), l: [6.25, 0.6], row: 1 }] },
  ];

  /* ---- 地図のぬり分け（となり合う部分が多いところから順に，積の法則） ---- */
  T({ id: 'olym_baai_map', unit: U, sub: SUB, level: 3, name: '地図のぬり分け（となりはちがう色・積の法則）', kw: KW + '地図のぬり分け 色のぬり方 積の法則 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const M = r.pick(MAPS), k = M.k4 ? r.pick([4, 5]) : r.pick([3, 4, 4, 5]), mp = mkMap(M, r.chance(0.5)), n = mp.n, nm = ABC.slice(0, n);
      /* ぬる順番：となり合う部分が多いところから（すでにぬった部分ととなり合う数が多い順） */
      const deg = (i) => mp.adj[i].filter((x) => x).length, ord = [], done = Array(n).fill(false);
      while (ord.length < n) {
        let best = -1, bk = null;
        for (let i = 0; i < n; i++) {
          if (done[i]) continue;
          const key = [ord.filter((j) => mp.adj[i][j]).length, deg(i), -i];
          if (!bk || key[0] > bk[0] || (key[0] === bk[0] && (key[1] > bk[1] || (key[1] === bk[1] && key[2] > bk[2])))) { bk = key; best = i; }
        }
        ord.push(best); done[best] = true;
      }
      const L = ['【考え方】となり合う部分が多いところから順に色を決め，それぞれ何通りの色が選べるかをかけ合わせる（積の法則）。'], fs = [];
      ord.forEach((i, t) => {
        const pv = ord.slice(0, t).filter((j) => mp.adj[i][j]).sort((a, b) => a - b);
        /* すでにぬった となりの部分どうしは，たがいにとなり合っている（だから色はすべてちがう） */
        pv.forEach((a) => pv.forEach((b) => { if (a !== b) chkOk(mp.adj[a][b], 'となりの部分がたがいにとなり合う'); }));
        const f = k - pv.length, ps = pv.map((j) => nm[j]).join('，');
        const npv = ord.slice(0, t).filter((j) => !mp.adj[i][j]).sort((a, b) => a - b).map((j) => nm[j]).join('，');
        const nadj = npv ? `（${npv} とはとなり合わない）` : '';
        fs.push(f);
        if (!pv.length) L.push(`${nm[i]}：${k} 色のどれでもよいから ${k} 通り`);
        else if (pv.length === 1) L.push(`${nm[i]}：${ps} ととなり合う${nadj}から，${ps} 以外の ${f} 通り`);
        else L.push(`${nm[i]}：${ps} ととなり合い${nadj}，${ps} はたがいにちがう色だから ${f} 通り`);
      });
      const ans = prod(fs);
      chkEq(colorings(mp, k), ans, 'map');
      L.push(`よって $${fs.join('\\times ')}=${ans}$（通り）`);
      return { q: `右の図の ${nm[0]}〜${nm[n - 1]} の ${n} つの部分を，となり合う部分がちがう色になるように，${COLS.slice(0, k).join('・')}の ${k} 色でぬり分けます（使わない色があってもよい）。ぬり方は全部で何通りありますか。`,
        a: `${ans} 通り`, e: L.join('\n'), fig: mapFig(mp, nm) };
    } });

  /* ---- 地図のぬり分け（まわりが輪になる：向かい合う部分が同じ色か，ちがう色かで分ける） ---- */
  const RING = { W: 6, H: 4.4, rs: [{ p: RC(0, 3.1, 4, 4.4), l: [2, 3.75], row: 0 }, { p: RC(4, 1.3, 6, 4.4), l: [5, 2.85], row: 0 }, { p: RC(2, 0, 6, 1.3), l: [4, 0.65], row: 0 }, { p: RC(0, 0, 2, 3.1), l: [1, 1.55], row: 0 }, { p: RC(2, 1.3, 4, 3.1), l: [3, 2.2], row: 1 }] };
  T({ id: 'olym_baai_map_ring', unit: U, sub: SUB, level: 4, name: '地図のぬり分け（まわりが輪になる・場合分け）', kw: KW + '地図のぬり分け 場合分け 向かい合う部分 同じ色 中1から',
    instr: I, grid: 1, sp: 36, pts: 10, fixed: true,
    gen(r) {
      const v = r.pick(['k3', 'k4', 'k5', 'all4', 'same4', 'same5']), k = Number(v[v.length - 1]), mp = mkMap(RING, r.chance(0.5));
      /* 名前：まん中を E，まわりは上から時計回りに A，B，C，D */
      const ctr = mp.rs.findIndex((g) => g.row === 1), nm = Array(5).fill(''), rg = [0, 1, 2, 3, 4].filter((i) => i !== ctr);
      const by = (f) => rg.reduce((b, i) => (f(mp.rs[i].l) > f(mp.rs[b].l) ? i : b), rg[0]);
      nm[ctr] = 'E'; nm[by((l) => l[1])] = 'A'; nm[by((l) => l[0])] = 'B'; nm[by((l) => -l[1])] = 'C'; nm[by((l) => -l[0])] = 'D';
      chkOk(new Set(nm).size === 5, '名前');
      const ix = (s) => nm.indexOf(s);
      /* 図の確認：E はまわりの 4 つすべてと，まわりは輪の順にとなり合い，向かい合う A と C，B と D はとなり合わない */
      ['A', 'B', 'C', 'D'].forEach((s, t) => { chkOk(mp.adj[ix(s)][ix('E')], 'E ととなり合う'); chkOk(mp.adj[ix(s)][ix('ABCD'[(t + 1) % 4])], '輪'); });
      chkOk(!mp.adj[ix('A')][ix('C')] && !mp.adj[ix('B')][ix('D')], '向かい合う部分');
      const m = k - 1, cols = COLS.slice(0, k).join('・');
      const q0 = `右の図の A〜E の 5 つの部分を，となり合う部分がちがう色になるように，${cols}の ${k} 色でぬり分けます`;
      let q, ans, L, bf;
      if (v === 'all4') {
        ans = 4 * (3 * 2 + 3 * 2);
        bf = colorings(mp, 4, (col) => new Set(col).size === 4);
        q = `${q0}。4 色すべてを使うぬり方は何通りありますか。`;
        L = ['【考え方】まん中の E を先にぬる。まわりの A，B，C，D は輪のようにつながっているから，向かい合う A と C が同じ色か，ちがう色かで場合を分ける。',
          'E：4 通り。A，B，C，D は，E 以外の 3 色をすべて使ってぬる',
          'A と C が同じ色のとき：A（と C）は 3 通り。B と D は残りの 2 色をちがう色でぬるから 2 通りで，$3\\times 2=6$（通り）',
          'A と C がちがう色のとき：A は 3 通り，C は 2 通り。B と D はどちらも A，C とちがう残りの 1 色で，$3\\times 2\\times 1\\times 1=6$（通り）',
          'E の色 1 つについて $6+6=12$（通り）', 'よって $4\\times 12=48$（通り）'];
      } else if (v === 'same4' || v === 'same5') {
        const s = m * (m - 1) * (m - 1); ans = k * s;
        bf = colorings(mp, k, (col) => col[ix('A')] === col[ix('C')]);
        q = `${q0}（使わない色があってもよい）。A と C が同じ色になるぬり方は何通りありますか。`;
        L = ['【考え方】まん中の E から順に，ぬれる色の数をかけ合わせる。A と C は同じ色だから，2 つまとめて 1 回で色を決める。',
          `E：${k} 通り`, `A（と C）：E とちがう色で ${m} 通り`,
          `B：A，C，E ととなり合う。A と C は同じ色だから，E と A の色以外の ${m - 1} 通り`, `D：B と同じように ${m - 1} 通り（B と D はとなり合わない）`,
          `よって $${k}\\times ${m}\\times ${m - 1}\\times ${m - 1}=${ans}$（通り）`];
      } else {
        const s = m * (m - 1) * (m - 1), d = m * (m - 1) * (m - 2) * (m - 2), ring = s + d; ans = k * ring;
        bf = colorings(mp, k);
        q = `${q0}（使わない色があってもよい）。ぬり方は全部で何通りありますか。`;
        L = ['【考え方】まん中の E を先にぬる。まわりの A，B，C，D は輪のようにつながっているから，向かい合う A と C が同じ色か，ちがう色かで場合を分ける。',
          `E：${k} 通り。A，B，C，D は E 以外の ${m} 色でぬる`,
          `A と C が同じ色のとき：A（と C）は ${m} 通り，B と D は A の色以外の ${m - 1} 通りずつで，$${m}\\times ${m - 1}\\times ${m - 1}=${s}$（通り）`,
          k === 3 ? 'A と C がちがう色のとき：E 以外は 2 色しかないので，B に A，C のどちらともちがう色をぬれない。0 通り'
            : `A と C がちがう色のとき：A は ${m} 通り，C は ${m - 1} 通り，B と D は A，C 以外の ${m - 2} 通りずつで，$${m}\\times ${m - 1}\\times ${m - 2}\\times ${m - 2}=${d}$（通り）`,
          `E の色 1 つについて $${s}+${d}=${ring}$（通り）`, `よって $${k}\\times ${ring}=${ans}$（通り）`];
      }
      chkEq(bf, ans, 'map ring ' + v);
      return { q, a: `${ans} 通り`, e: L.join('\n'), fig: mapFig(mp, nm) };
    } });

  /* ---------- 正多角形・円周上の点 ---------- */
  const KN = { 5: '五', 6: '六', 7: '七', 8: '八', 9: '九', 10: '十', 11: '十一', 12: '十二' };
  const ringPts = (n, R) => Array.from({ length: n }, (_, i) => G2.pr([0, 0], R, 90 - (360 * i) / n));
  const triples = (n) => { const t = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) t.push([a, b, c]); return t; };

  /* ---- 正 n 角形の頂点を結ぶ二等辺三角形 ---- */
  T({ id: 'olym_baai_poly_iso', unit: U, sub: SUB, level: 3, name: '正多角形の頂点を結んでできる二等辺三角形の個数', kw: KW + '正多角形 頂点 三角形の個数 二等辺三角形 線対称 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const n = r.int(5, 12), v = r.pick(['all', 'all', 'neq']), V = ringPts(n, 3), pr = Math.floor((n - 1) / 2), e3 = n % 3 === 0 ? n / 3 : 0;
      const raw = n * pr, ans = v === 'all' ? raw - 2 * e3 : raw - 3 * e3;
      /* 検算：3 つの頂点の選び方をすべて調べ，辺の長さ（座標から）で分類する */
      let iso = 0, eq = 0;
      triples(n).forEach(([a, b, c]) => {
        const d = [G2.dist(V[a], V[b]), G2.dist(V[b], V[c]), G2.dist(V[c], V[a])], s = (x, y) => Math.abs(x - y) < 1e-9;
        const ne = (s(d[0], d[1]) ? 1 : 0) + (s(d[1], d[2]) ? 1 : 0) + (s(d[2], d[0]) ? 1 : 0);
        if (ne === 3) eq++; else if (ne >= 1) iso++;
      });
      chkEq(eq, e3, 'equilateral'); chkEq(v === 'all' ? iso + eq : iso, ans, 'isosceles');
      const kj = `正${KN[n]}角形`;
      const L = ['【考え方】二等辺三角形を，等しい 2 辺がはさむ角の頂点（頂角の頂点）で分けて数える。正多角形は，1 つの頂点と中心を通る直線を軸として線対称になる。'];
      L.push(n % 2 ? `頂角の頂点を 1 つ決めると，ほかの ${n - 1} 個の頂点は，その軸について対称な 2 個ずつの ${pr} 組に分かれ，どの組を選んでも二等辺三角形になる`
        : `頂角の頂点を 1 つ決めると，ほかの ${n - 1} 個の頂点のうち，向かい合う 1 個は軸の上にあり，残りの ${n - 2} 個が軸について対称な 2 個ずつの ${pr} 組に分かれる。どの組を選んでも二等辺三角形になる`);
      L.push(`頂角の頂点の選び方は ${n} 通りだから $${n}\\times ${pr}=${raw}$（個）`);
      L.push('正三角形でない二等辺三角形は，頂角の頂点が 1 つだけなので，1 回ずつ数えている');
      if (e3) {
        L.push(`正三角形は，頂点を ${e3} 個ずつ進んだ 3 点を結んだもので $${n}\\div 3=${e3}$（個）。正三角形は，3 つの頂点のどれを頂角の頂点としても数えているから，3 回ずつ数えている`);
        L.push(v === 'all' ? `正三角形を 1 回ずつにするため，1 個につき 2 回分をひいて $${raw}-${e3}\\times 2=${ans}$（個）` : `正三角形は 3 回ずつ数えているので，その分をすべてひいて $${raw}-${e3}\\times 3=${ans}$（個）`);
      } else {
        L.push(`${n} は 3 でわり切れないから，正三角形はできない（3 辺が等しいなら，頂点を同じ個数ずつ進んで 3 回でちょうど 1 周するはず）`);
        L.push(v === 'all' ? `よって ${ans} 個` : `二等辺三角形はすべて正三角形でないから，${ans} 個`);
      }
      const o = [DK.poly(V, [], 'none', { w: 1.5 })].concat(V.map((p) => DK.pt(p, '', 'n', { dot: true })));
      return { q: `右の図の${kj}の ${n} 個の頂点から 3 個を選んで三角形をつくります。${v === 'all' ? '二等辺三角形（正三角形もふくむ）' : '正三角形でない二等辺三角形'}は何個できますか。`,
        a: `${ans} 個`, e: L.join('\n'), fig: exFit(o, [], 0.4, 126) };
    } });

  /* ---- 円周を n 等分する点でつくる直角・鈍角・鋭角三角形（円周角） ---- */
  T({ id: 'olym_baai_poly_angle', unit: U, sub: SUB, level: 4, name: '円周を等分する点でつくる直角・鈍角・鋭角三角形の個数', kw: KW + '円周角の定理 直径 直角三角形 鈍角三角形 鋭角三角形 半円 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['right', 'obtuse', 'acute']), n = v === 'right' ? r.pick([6, 8, 10, 12]) : r.int(6, 12), V = ringPts(n, 3);
      const ev = n % 2 === 0, h = n / 2, m = ev ? h - 1 : (n - 1) / 2;
      const nRt = ev ? h * (n - 2) : 0, nOb = n * C(m, 2), nAll = C(n, 3), nAc = nAll - nRt - nOb;
      /* 検算：3 点の選び方をすべて調べ，座標から 3 つの角を測って分類する */
      let bR = 0, bO = 0, bA = 0;
      triples(n).forEach(([a, b, c]) => {
        const mx = Math.max(G2.ang(V[a], V[b], V[c]), G2.ang(V[b], V[a], V[c]), G2.ang(V[c], V[a], V[b]));
        if (Math.abs(mx - 90) < 1e-6) bR++; else if (mx > 90) bO++; else bA++;
      });
      chkEq(bR, nRt, 'right'); chkEq(bO, nOb, 'obtuse'); chkEq(bA, nAc, 'acute');
      const nm = { right: '直角三角形', obtuse: '鈍角三角形', acute: '鋭角三角形' }[v];
      let L, ans;
      if (v === 'right') {
        ans = nRt;
        L = ['【考え方】円周角の定理より，直径に対する円周角は 90°。逆に，円に内接する三角形に 90° の角があれば，その角と向かい合う辺は円の直径になる。',
          `${n} 個の点は円周を等分しているから，直径の両はしになる 2 点の組（直径）は $${n}\\div 2=${h}$（本）`,
          `直径 1 本に対して，残りの ${n - 2} 個の点のどれを 3 つ目の頂点にしても直角三角形になる`, `よって $${h}\\times ${n - 2}=${ans}$（個）`];
      } else if (v === 'obtuse') {
        ans = nOb;
        L = ['【考え方】円周角は，それに対する弧の中心角の半分。ある角が鈍角 ⇔ その角と向かい合う弧（その頂点をふくまない方）が半円より大きい ⇔ 3 つの頂点が半円より小さい弧の上に集まる。',
          `3 つの頂点をその弧の上で時計回りに見て，最初の点を P とすると，ほかの 2 点は P から時計回りに半周より手前にある。それは P の 1 個先から ${m} 個先までの ${m} 個の点（${m + 1} 個先は${ev ? 'ちょうど半周' : '半周をこえる'}）`,
          `その ${m} 個から 2 個を選ぶ選び方は $${cTx(m, 2)}$（通り），P の選び方は ${n} 通り`, `よって $${n}\\times ${C(m, 2)}=${ans}$（個）`];
      } else {
        ans = nAc;
        L = ['【考え方】（全部の三角形）−（直角三角形）−（鈍角三角形）で求める。円周角は弧の中心角の半分だから，直径に対する角は直角，半円より大きい弧に対する角は鈍角になる。',
          `全部の三角形：${n} 個から 3 個を選んで $${cTx(n, 3)}$（個）`,
          `直角三角形：` + (ev ? `直径（向かい合う 2 点の組）は ${h} 本で，それぞれ残りの ${n - 2} 個のどれを選んでもよいから $${h}\\times ${n - 2}=${nRt}$（個）` : `${n} は奇数だから，直径の両はしになる 2 点の組がなく 0 個`),
          `鈍角三角形：3 つの頂点が半円より小さい弧の上にあるとき。時計回りに最初の点 P を決めると，ほかの 2 点は P の 1 個先から ${m} 個先までの ${m} 個から 2 個を選ぶので $${cTx(m, 2)}$（通り）`,
          `P の選び方は ${n} 通りだから，鈍角三角形は $${n}\\times ${C(m, 2)}=${nOb}$（個）`,
          ev ? `よって $${nAll}-${nRt}-${nOb}=${ans}$（個）` : `よって $${nAll}-${nOb}=${ans}$（個）`];
      }
      const o = [DK.circ([0, 0], 3, { w: 1.4 })].concat(V.map((p) => DK.pt(p, '', 'n', { dot: true })));
      return { q: `右の図のように，円周を ${n} 等分する ${n} 個の点があります。このうちの 3 個を頂点とする三角形のうち，${nm}は何個ありますか。`,
        a: `${ans} 個`, e: L.join('\n'), fig: exFit(o, [], 0.4, 126) };
    } });

  /* ---- さいころ 2〜3 個（積が倍数・和が決まった数） ---- */
  T({ id: 'olym_baai_dice', unit: U, sub: SUB, level: 3, name: 'さいころ 2〜3 個の目の積が倍数・和が決まった数になる場合', kw: KW + 'さいころ 積が倍数 余事象 重なりをひく 目の和 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['p2', 'p3', 'p3', 's3']), D6 = [1, 2, 3, 4, 5, 6];
      const all = (d) => { let o = [[]]; for (let i = 0; i < d; i++) o = [].concat(...o.map((t) => D6.map((x) => t.concat([x])))); return o; };
      let q, ans, L, bf;
      if (v === 's3') {
        const S = r.int(5, 16), t2 = (t) => (t < 2 || t > 12 ? 0 : t <= 7 ? t - 1 : 13 - t);
        const as = D6.filter((a) => t2(S - a) > 0), ts = as.map((a) => S - a), cs = ts.map(t2); ans = sum(cs);
        bf = all(3).filter((t) => sum(t) === S).length;
        q = `大・中・小の 3 つのさいころを同時に投げるとき，出た目の和が ${S} になる場合は何通りありますか。`;
        L = ['【考え方】大のさいころの目で場合を分け，中と小の目の和が決まった数になる場合を数える。2 つのさいころの目の和が $t$ になるのは，$t\\leqq 7$ なら $(t-1)$ 通り，$t\\geqq 7$ なら $(13-t)$ 通り。'];
        if (as.length < 6) L.push(`中と小の目の和は 2 以上 12 以下だから，大の目は ${as[0]} 以上 ${as[as.length - 1]} 以下`);
        L.push(`大の目が ${jl(as)} のとき，中と小の目の和は順に ${jl(ts)}`, `その場合の数は順に ${jl(cs)}（通り）`, `よって $${cs.join('+')}=${ans}$（通り）`);
      } else {
        const d = v === 'p2' ? 2 : 3, k = d === 2 ? r.pick([4, 6, 10]) : r.pick([3, 4, 6, 9, 10, 15]), tot = 6 ** d;
        bf = all(d).filter((t) => prod(t) % k === 0).length;
        const pw = (c) => `${Array(d).fill(c).join('\\times ')}=${c ** d}`, who = d === 2 ? '大小 2 つのさいころ' : '大・中・小の 3 つのさいころ';
        const noP = (p) => D6.filter((x) => x % p !== 0);
        q = `${who}を同時に投げるとき，出た目の積が ${k} の倍数になる場合は何通りありますか。`;
        L = [`【考え方】「積が ${k} の倍数にならない」場合を数えて，全部の場合 $${pw(6)}$（通り）からひく。`];
        if (k === 3) {
          ans = tot - 4 ** d;
          L[0] += '積が 3 の倍数にならないのは，どの目も 3 の倍数でないとき。';
          L.push(`1 つのさいころで 3 の倍数でない目は ${jl(noP(3))} の 4 通り`,
            `${d === 2 ? '2 つ' : '3 つ'}とも 3 の倍数でない目が出るのは $${pw(4)}$（通り）`, `よって $${tot}-${4 ** d}=${ans}$（通り）`);
        } else if (k === 4) {
          const a1 = 3 ** d, a2 = d * 2 * 3 ** (d - 1); ans = tot - a1 - a2;
          L[0] += '目を「奇数（1，3，5）」「2 で 1 回だけわり切れる数（2，6）」「4」に分けると，積が 4 の倍数にならないのは，積の素因数 2 が 1 個以下のとき。';
          L.push(`すべて奇数：$${pw(3)}$（通り）`,
            `1 つだけが 2 か 6 で，ほかは奇数：どのさいころが 2 か 6 かで ${d} 通りあるから $${d}\\times 2\\times ${Array(d - 1).fill(3).join('\\times ')}=${a2}$（通り）`,
            `4 の倍数にならないのは $${a1}+${a2}=${a1 + a2}$（通り）`, `よって $${tot}-${a1 + a2}=${ans}$（通り）`);
        } else if (k === 9) {
          const a1 = 4 ** d, a2 = d * 2 * 4 ** (d - 1); ans = tot - a1 - a2;
          L[0] += '3 の倍数の目（3，6）は素因数 3 を 1 個だけもつから，積が 9 の倍数にならないのは，3 か 6 の目が 1 個以下のとき。';
          L.push(`3 も 6 も出ない（どの目も 1，2，4，5）：$${pw(4)}$（通り）`,
            `1 つだけが 3 か 6：どのさいころが 3 か 6 かで ${d} 通りあるから $${d}\\times 2\\times ${Array(d - 1).fill(4).join('\\times ')}=${a2}$（通り）`,
            `9 の倍数にならないのは $${a1}+${a2}=${a1 + a2}$（通り）`, `よって $${tot}-${a1 + a2}=${ans}$（通り）`);
        } else {
          const [p, p2] = { 6: [2, 3], 10: [2, 5], 15: [3, 5] }[k], n1 = noP(p), n2 = noP(p2), n12 = D6.filter((x) => x % p && x % p2);
          const a = n1.length ** d, b = n2.length ** d, c = n12.length ** d, s = a + b - c; ans = tot - s;
          L[0] += `積が ${k} の倍数 ⇔ 積が ${p} の倍数でも ${p2} の倍数でもある。`;
          L.push(`${p} の倍数にならない（どの目も ${jl(n1)}）：$${pw(n1.length)}$（通り）`, `${p2} の倍数にならない（どの目も ${jl(n2)}）：$${pw(n2.length)}$（通り）`,
            `その両方（どの目も ${jl(n12)}）：$${pw(n12.length)}$（通り）`, `${k} の倍数にならないのは，重なりをひいて $${a}+${b}-${c}=${s}$（通り）`, `よって $${tot}-${s}=${ans}$（通り）`);
        }
      }
      chkEq(bf, ans, 'dice ' + v);
      return { q, a: `${ans} 通り`, e: L.join('\n') };
    } });

  /* ---- 1〜N で 2・3・5 のどれでもわり切れない数（重なりをひく） ---- */
  T({ id: 'olym_baai_not_div', unit: U, sub: SUB, level: 3, name: 'どれでもわり切れない数の個数（重なりをひく・ベン図）', kw: KW + '倍数の個数 ベン図 包除原理 重なりをひく わり切れない数 中1から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const [a, b, c] = r.pick([[2, 3, 5], [2, 3, 5], [2, 3, 5], [2, 3, 7], [3, 4, 5]]), v = r.pick(['none', 'none', 'any', 'range']);
      const fl = (N, d) => Math.floor(N / d), ab = a * b, ac = a * c, bc = b * c, abc = a * b * c;
      const uni = (N) => fl(N, a) + fl(N, b) + fl(N, c) - fl(N, ab) - fl(N, ac) - fl(N, bc) + fl(N, abc);
      const bfc = (lo, hi, want) => { let k = 0; for (let x = lo; x <= hi; x++) { const any = x % a === 0 || x % b === 0 || x % c === 0; if (any === want) k++; } return k; };
      const head = `【考え方】${a}，${b}，${c} の少なくとも 1 つでわり切れる数を，重なりに注意して数え（2 つの重なりをひき，ひきすぎた 3 つの重なりをたしもどす），全体からひく。`;
      const unTx = (N) => `${fl(N, a)}+${fl(N, b)}+${fl(N, c)}-(${fl(N, ab)}+${fl(N, ac)}+${fl(N, bc)})+${fl(N, abc)}`;
      let q, ans, L;
      if (v === 'range') {
        const M = r.pick([51, 101, 151, 201]), N = M + r.int(150, 300), u1 = uni(N), u0 = uni(M - 1), f1 = N - u1, f0 = M - 1 - u0;
        ans = f1 - f0; chkEq(bfc(M, N, false), ans, 'not div range');
        q = `${M} から ${N} までの整数のうち，${a} でも ${b} でも ${c} でもわり切れない数は何個ありますか。`;
        const one = (X) => `1 から ${X} まで：${a}，${b}，${c} の倍数は順に ${fl(X, a)}，${fl(X, b)}，${fl(X, c)} 個，${ab}，${ac}，${bc} の倍数は順に ${fl(X, ab)}，${fl(X, ac)}，${fl(X, bc)} 個，${abc} の倍数は ${fl(X, abc)} 個`;
        L = [`【考え方】（1 から ${N} までの個数）−（1 から ${M - 1} までの個数）で求める。それぞれ，${a}，${b}，${c} の少なくとも 1 つでわり切れる数を重なりに注意して数え（2 つの重なりをひき，3 つの重なりをたしもどす），全体からひく。`,
          one(N), `わり切れない数は $${N}-(${unTx(N)})=${f1}$（個）`, one(M - 1), `わり切れない数は $${M - 1}-(${unTx(M - 1)})=${f0}$（個）`, `よって $${f1}-${f0}=${ans}$（個）`];
      } else {
        const N = r.int(120, 480), un = uni(N);
        ans = v === 'any' ? un : N - un; chkEq(bfc(1, N, v === 'any'), ans, 'not div');
        q = v === 'any' ? `1 から ${N} までの整数のうち，${a}，${b}，${c} の少なくとも 1 つでわり切れる数は何個ありますか。` : `1 から ${N} までの整数のうち，${a} でも ${b} でも ${c} でもわり切れない数は何個ありますか。`;
        L = [v === 'any' ? `【考え方】${a}，${b}，${c} の倍数の個数をたし，2 回数えた「2 つの重なり」をひき，ひきすぎた「3 つの重なり」をたしもどす（ベン図で考える）。` : head,
          `1 から ${N} までに，${a} の倍数は ${fl(N, a)} 個，${b} の倍数は ${fl(N, b)} 個，${c} の倍数は ${fl(N, c)} 個（$${N}\\div ${a}$ などの商）`,
          `${a} と ${b} の両方でわり切れるのは ${ab} の倍数で ${fl(N, ab)} 個，同じように ${ac} の倍数は ${fl(N, ac)} 個，${bc} の倍数は ${fl(N, bc)} 個`,
          `3 つともでわり切れるのは ${abc} の倍数で ${fl(N, abc)} 個`];
        if (v === 'any') L.push(`よって $${unTx(N)}=${un}$（個）`);
        else L.push(`少なくとも 1 つでわり切れる数は $${unTx(N)}=${un}$（個）`, `よって $${N}-${un}=${ans}$（個）`);
      }
      return { q, a: `${ans} 個`, e: L.join('\n') };
    } });

  /* ---- 同じものを何人かに分ける（しきりを入れる考え） ---- */
  T({ id: 'olym_baai_bars', unit: U, sub: SUB, level: 3, name: '同じものを何人かに分ける（しきりの考え）', kw: KW + 'しきり 重複組み合わせ 分け方 正の整数解の個数 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['pos', 'pos', 'zero', 'two', 'eq']), k = v === 'eq' ? 3 : r.pick([3, 3, 4]), ps = ABC.slice(0, k), who = jl(ps);
      const rng = { pos: k === 3 ? [6, 14] : [7, 12], zero: k === 3 ? [4, 10] : [3, 7], two: k === 3 ? [8, 15] : [9, 14], eq: [8, 20] }[v];
      const N = r.int(rng[0], rng[1]), lo = v === 'zero' ? 0 : v === 'two' ? 2 : 1;
      /* 検算：k 人がもらう個数の組をすべて調べる */
      let bf = 0; const go = (i, left) => { if (i === k - 1) { if (left >= lo) bf++; return; } for (let x = lo; x <= left; x++) go(i + 1, left - x); }; go(0, N);
      const M = v === 'zero' ? N + k : v === 'two' ? N - k : N, ans = C(M - 1, k - 1);
      chkEq(bf, ans, 'bars ' + v);
      const bar = `${k - 1} 本`;
      let q, L;
      if (v === 'eq') {
        q = `$x+y+z=${N}$ をみたす正の整数の組 $(x,\\ y,\\ z)$ は何組ありますか。`;
        L = [`【考え方】${N} 個の ○ を 1 列に並べ，○ と ○ の間に「しきり」を 2 本入れて 3 つに分けると，左から順に $x$，$y$，$z$ の値が 1 組決まる（しきりの考え）。`,
          `${N} 個の ○ を並べると，○ と ○ の間は ${N - 1} か所ある`,
          `$x$，$y$，$z$ は 1 以上だから，しきりは両はしや同じ所には入れられない。${N - 1} か所のうち，ちがう 2 か所に入れる`,
          `よって，しきりの入れ方は ${N - 1} か所から 2 か所を選ぶ選び方で $${cTx(N - 1, 2)}$（組）`];
      } else {
        q = `同じ種類のあめ ${N} 個を，${who} の ${k} 人に分けます。` + (v === 'pos' ? 'どの人も少なくとも 1 個はもらうとき，' : v === 'zero' ? '1 個ももらわない人がいてもよいとき，' : 'どの人も少なくとも 2 個はもらうとき，') + '分け方は何通りありますか。';
        const base = `【考え方】あめを 1 列に並べ，あめとあめの間に「しきり」を ${bar}入れると，左から順に ${who} がもらう個数が決まる（しきりの考え）。`;
        if (v === 'pos') L = [base, `${N} 個のあめを並べると，あめとあめの間は ${N - 1} か所ある`,
          `どの人も 1 個以上もらうから，しきりは両はしや同じ所には入れられない。${N - 1} か所のうち，ちがう ${k - 1} か所に入れる`,
          `よって，しきりの入れ方は ${N - 1} か所から ${k - 1} か所を選ぶ選び方で $${cTx(N - 1, k - 1)}$（通り）`];
        else if (v === 'two') L = [base + `先に 1 人 1 個ずつ配っておけば，残りを「どの人も 1 個以上」で分ければよい。`,
          `先に ${k} 人に 1 個ずつ配ると，残りは $${N}-${k}=${M}$（個）`,
          `残りの ${M} 個を，どの人も 1 個以上もらうように分ければ，先に配った 1 個と合わせて，どの人も 2 個以上になる`,
          `よって，${M} 個のあめの間の ${M - 1} か所から，しきりを入れるちがう ${k - 1} か所を選んで $${cTx(M - 1, k - 1)}$（通り）`];
        else L = [base + `0 個の人がいてもよいので，1 人 1 個ずつ多く持たせて「どの人も 1 個以上」の場合に直す。`,
          `${who} がもらう個数をそれぞれ 1 個ずつ増やすと，合わせて $${N}+${k}=${M}$（個）を，どの人も 1 個以上もらうように分けることになる`,
          `逆に，そこから 1 人 1 個ずつ返せばもとの分け方にもどるから，2 つの分け方の数は同じ`,
          `よって，${M} 個のあめの間の ${M - 1} か所から，しきりを入れるちがう ${k - 1} か所を選んで $${cTx(M - 1, k - 1)}$（通り）`];
      }
      return { q, a: v === 'eq' ? `${ans} 組` : `${ans} 通り`, e: L.join('\n') };
    } });

  /* ---- さいころの目と平方根・2 次方程式 ---- */
  T({ id: 'olym_baai_dice_sqrt', unit: U, sub: SUB, level: 3, name: 'さいころの目でつくる式が平方数・2 次方程式が整数の解をもつ場合', kw: KW + 'さいころ 平方根 平方数 2 次方程式 整数の解 因数分解 中3から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['kab', 'kab', 'sum', 'lin', 'lin', 'ten', 'quad', 'quad']), D6 = [1, 2, 3, 4, 5, 6];
      const PR = []; D6.forEach((a) => D6.forEach((b) => PR.push([a, b])));
      const isSq = (x) => { const s = Math.round(Math.sqrt(x)); return s * s === x; };
      const head = '大小 2 つのさいころを同時に投げ，大のさいころの出た目を $a$，小のさいころの出た目を $b$ とします。';
      let q, ans, L;
      if (v === 'quad') {
        const two = r.chance(0.5);
        /* 検算：解の公式で解が整数かを調べる（√ の中が平方数で，分子が偶数） */
        const ok = ([a, b]) => { const D = a * a - 4 * b; if (D < 0 || !isSq(D)) return false; const s = Math.round(Math.sqrt(D)); return (a + s) % 2 === 0 && (!two || s > 0); };
        const bf = PR.filter(ok);
        const pq = []; for (let p = 1; p <= 6; p++) for (let qq = p; qq <= 6; qq++) if (p + qq <= 6 && p * qq <= 6 && (!two || p !== qq)) pq.push([p, qq]);
        ans = pq.length; chkEq(bf.length, ans, 'quad');
        chkSame(pq.map(([p, qq]) => [p + qq, p * qq]).sort((x, y) => x[0] - y[0] || x[1] - y[1]), bf.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1]), 'quad pairs');
        q = `${head}$x$ についての 2 次方程式 $x^2-ax+b=0$ が${two ? '異なる 2 つの整数の解' : '整数の解'}をもつ場合は何通りありますか。`;
        L = [`【考え方】解が整数になるのは，左辺が $(x-p)(x-q)$（$p$，$q$ は整数${two ? '，$p\\neq q$' : ''}）の形に因数分解できるとき。展開して比べると $p+q=a$，$pq=b$。`,
          '$pq=b$ と $p+q=a$ はどちらも正だから，$p$，$q$ はどちらも正の整数',
          `$p\\leqq q$ として，$p+q\\leqq 6$，$pq\\leqq 6$ となる組を調べると $(p,\\ q)=${pairTx(pq)}$`,
          `それぞれ $(a,\\ b)=${pairTx(pq.map(([p, qq]) => [p + qq, p * qq]))}$`, `よって ${ans} 通り`];
      } else if (v === 'ten') {
        const sq = [16, 25, 36, 49, 64], ok = sq.filter((s) => s % 10 >= 1 && s % 10 <= 6 && Math.floor(s / 10) <= 6), ps = ok.map((s) => [Math.floor(s / 10), s % 10]);
        ans = ps.length; chkEq(PR.filter(([a, b]) => isSq(10 * a + b)).length, ans, 'ten');
        q = `${head}$\\sqrt{10a+b}$ が整数になる場合は何通りありますか。`;
        L = ['【考え方】$\\sqrt{10a+b}$ が整数になるのは，$10a+b$ が整数の 2 乗（平方数）になるとき。$10a+b$ は，十の位が $a$，一の位が $b$ の 2 けたの整数。',
          `$10a+b$ は 11 以上 66 以下だから，平方数は ${jl(sq)}`, `このうち十の位と一の位がどちらも 1〜6 の数になるのは ${jl(ok)}（49 は一の位が 9 なのでだめ）`,
          `$(a,\\ b)=${pairTx(ps)}$ だから，${ans} 通り`];
      } else {
        let ex, f, lo, hi, kk = 0;
        if (v === 'kab') { kk = r.pick([2, 3, 5, 6]); ex = `${kk}ab`; f = ([a, b]) => kk * a * b; lo = kk; hi = 36 * kk; }
        else if (v === 'sum') { ex = 'a+b'; f = ([a, b]) => a + b; lo = 2; hi = 12; }
        else { const [p, pp] = r.pick([[2, 1], [1, 2], [3, 1], [1, 3]]); ex = `${p === 1 ? '' : p}a+${pp === 1 ? '' : pp}b`; f = ([a, b]) => p * a + pp * b; lo = p + pp; hi = 6 * (p + pp); }
        const sqs = []; for (let s = 1; s * s <= hi; s++) if (s * s >= lo && (!kk || (s * s) % kk === 0)) sqs.push(s * s);
        const cases = sqs.map((s) => ({ s, ps: PR.filter((t) => f(t) === s) }));
        ans = sum(cases.map((c) => c.ps.length));
        chkEq(PR.filter((t) => isSq(f(t))).length, ans, 'sqrt ' + v);
        q = `${head}$\\sqrt{${ex}}$ が整数になる場合は何通りありますか。`;
        L = [`【考え方】$\\sqrt{${ex}}$ が整数になるのは，$${ex}$ が整数の 2 乗（平方数）になるとき。$${ex}$ のとりうる範囲の平方数を調べる。`,
          kk ? `$ab$ は 1 以上 36 以下だから，$${ex}$ は ${lo} 以上 ${hi} 以下の ${kk} の倍数。そのような平方数は ${jl(sqs)}` : `$${ex}$ は ${lo} 以上 ${hi} 以下だから，平方数は ${jl(sqs)}`];
        cases.forEach((c) => L.push(`$${ex}=${c.s}$ のとき${kk ? `（$ab=${c.s / kk}$）` : ''}：` + (c.ps.length ? `$(a,\\ b)=${pairTx(c.ps)}$` : 'ない')));
        L.push(`よって $${cases.filter((c) => c.ps.length).map((c) => c.ps.length).join('+')}=${ans}$（通り）`);
      }
      return { q, a: `${ans} 通り`, e: L.join('\n') };
    } });

  /* ---- プレゼント交換（だれも自分のものを受け取らない） ---- */
  T({ id: 'olym_baai_derange', unit: U, sub: SUB, level: 4, name: 'プレゼント交換（自分のものに当たらない受け取り方）', kw: KW + 'プレゼント交換 完全順列 かく乱順列 樹形図 場合分け 中2から',
    instr: I, grid: 1, sp: 36, pts: 10, fixed: true,
    gen(r) {
      const v = r.pick(['d4', 'd5', 'e41', 'e51', 'e52']), n = Number(v[1]), fx = v[0] === 'd' ? 0 : Number(v[2]), ps = ABC.slice(0, n), gs = ps.map((s) => s.toLowerCase());
      const D = [1, 0, 1, 2, 9, 44], ans = C(n, fx) * D[n - fx];
      chkEq(perms(n).filter((p) => p.filter((x, i) => x === i).length === fx).length, ans, 'derange ' + v);
      const q0 = `${jl(ps)} の ${n} 人が，それぞれプレゼントを 1 つずつ持ってきて，プレゼント交換をします。${n} つのプレゼントを 1 人 1 つずつ受け取るとき，`;
      const q = q0 + (fx === 0 ? `${n} 人とも自分の持ってきたプレゼントを受け取らない受け取り方は何通りありますか。` : `自分の持ってきたプレゼントを受け取る人がちょうど ${fx} 人である受け取り方は何通りありますか。`);
      const nm = `${jl(ps)} が持ってきたプレゼントを，それぞれ ${jl(gs)} とする。`;
      const d3 = '3 人（たとえば B，C，D）がだれも自分のものを受け取らないのは，（B，C，D）＝（c，d，b），（d，b，c）の 2 通り';
      let L;
      if (v === 'd4') L = ['【考え方】A が受け取るプレゼントで場合を分け，残りの受け取り方を樹形図で数える。', nm,
        'A が b を受け取るとき，B，C，D が受け取るものは（a，d，c），（c，d，a），（d，a，c）の 3 通り（C は c 以外，D は d 以外）',
        'B が a，c，d のどれを受け取るかで分けると，B が a のとき（C，D）＝（d，c），B が c のとき（d，a），B が d のとき（a，c）の 3 通りだけ（ほかの場合は C か D が自分のものを受け取ってしまう）',
        'A が c，d を受け取るときも，同じように 3 通りずつある', 'よって $3\\times 3=9$（通り）'];
      else if (v === 'd5') L = ['【考え方】A が受け取るプレゼントで場合を分け，さらに「A のプレゼントを受け取るのがだれか」で分けると，人数の少ない場合の数が使える。', nm,
        'だれも自分のものを受け取らない受け取り方は，3 人なら 2 通り，4 人なら 9 通り（4 人のときは，1 人目が受け取るもので 3 通りに分かれ，それぞれ樹形図をかくと 3 通りずつ）',
        'A が b を受け取るとき，B が a を受け取るなら，残りの C，D，E がだれも自分のものを受け取らない場合で 2 通り',
        'B が a を受け取らないなら，B，C，D，E が a，c，d，e を受け取り，B は a 以外，C，D，E は自分のもの以外。a を B のものと考えれば 4 人の場合と同じで 9 通り',
        'A が b を受け取るのは $2+9=11$（通り）。A が c，d，e を受け取るときも同じように 11 通りずつ', 'よって $11\\times 4=44$（通り）'];
      else if (v === 'e41') L = ['【考え方】自分のプレゼントを受け取る 1 人を決め，残りの 3 人がだれも自分のものを受け取らない受け取り方を数えてかける。', nm,
        '自分のものを受け取る 1 人の選び方は 4 通り', `残りの ${d3}（ほかの 3 人のときも同じ）`, 'よって $4\\times 2=8$（通り）'];
      else if (v === 'e51') L = ['【考え方】自分のプレゼントを受け取る 1 人を決め，残りの 4 人がだれも自分のものを受け取らない受け取り方を数えてかける。', nm,
        '自分のものを受け取る 1 人の選び方は 5 通り', '残りの 4 人（たとえば A，B，C，D）がだれも自分のものを受け取らないのは，A が b を受け取るなら（B，C，D）＝（a，d，c），（c，d，a），（d，a，c）の 3 通り',
        'A が c，d を受け取るときも 3 通りずつで $3\\times 3=9$（通り）（ほかの 4 人のときも同じ）', 'よって $5\\times 9=45$（通り）'];
      else L = ['【考え方】自分のプレゼントを受け取る 2 人を決め，残りの 3 人がだれも自分のものを受け取らない受け取り方を数えてかける。', nm,
        `自分のものを受け取る 2 人の選び方は，5 人から 2 人を選んで $${cTx(5, 2)}$（通り）`, `残りの ${d3}（ほかの 3 人のときも同じ）`, 'よって $10\\times 2=20$（通り）'];
      return { q, a: `${ans} 通り`, e: L.join('\n') };
    } });

  /* ---- となり合わない並べ方（すき間に入れる考え） ---- */
  T({ id: 'olym_baai_nonadj', unit: U, sub: SUB, level: 4, name: 'となり合わない並べ方・選び方（すき間に入れる）', kw: KW + 'となり合わない 並べ方 すき間に入れる 連続しない 選び方 中2から',
    instr: I, grid: 1, sp: 36, pts: 10,
    gen(r) {
      const v = r.pick(['girls', 'nums', 'nums', 'seats', 'ab']);
      let q, ans, L, bf;
      if (v === 'girls') {
        const [m, f] = r.pick([[3, 2], [3, 3], [4, 2], [4, 3]]);
        ans = fact(m) * C(m + 1, f) * fact(f);
        bf = perms(m + f).filter((p) => p.every((x, i) => i === 0 || !(x >= m && p[i - 1] >= m))).length;
        q = `男子 ${m} 人と女子 ${f} 人が 1 列に並びます。女子どうしがとなり合わない並び方は何通りありますか。`;
        L = ['【考え方】先に男子を並べ，男子と男子の間と両はしに女子を 1 人ずつ入れれば，女子どうしはとなり合わない（すき間に入れる考え）。',
          `男子 ${m} 人の並び方：$${factTx(m)}$（通り）`,
          `男子の間と両はしは ${m + 1} か所。そのうち ${f} か所に女子 ${f} 人を 1 人ずつ並べて入れる：$${Array.from({ length: f }, (_, i) => m + 1 - i).join('\\times ')}=${C(m + 1, f) * fact(f)}$（通り）`,
          `よって $${fact(m)}\\times ${C(m + 1, f) * fact(f)}=${ans}$（通り）`];
      } else if (v === 'nums') {
        const [n, k] = tryUntil(() => [r.int(8, 14), r.int(2, 4)], ([n2, k2]) => n2 - k2 + 1 >= k2 + 2 && C(n2 - k2 + 1, k2) <= 330);
        ans = C(n - k + 1, k);
        bf = 0; for (let s = 0; s < 1 << n; s++) { let c = 0, ok = true; for (let i = 0; i < n; i++) if ((s >> i) & 1) { c++; if (i > 0 && (s >> (i - 1)) & 1) ok = false; } if (ok && c === k) bf++; }
        q = `1 から ${n} までの ${n} 個の整数の中から，ちがう ${k} 個の数を選びます。${k === 2 ? '選んだ 2 つの数が' : '選んだ数のどの 2 つも'}連続しない（差が 1 でない）ような選び方は何通りありますか。`;
        L = ['【考え方】選ばない数を先に並べ，そのすき間に選ぶ数を入れると考える（すき間に入れる考え）。',
          `1 から ${n} までを小さい順に 1 列に並べ，選ぶ数を ●，選ばない数を ○ で表すと，● ${k} 個と ○ ${n - k} 個の並びで，● どうしがとなり合わないものを数えればよい`,
          `○ ${n - k} 個を並べると，○ の間と両はしは ${n - k + 1} か所。そのうちちがう ${k} か所に ● を 1 個ずつ入れればよい`,
          `${n - k + 1} か所から ${k} か所を選んで $${cTx(n - k + 1, k)}$（通り）`];
      } else if (v === 'seats') {
        const [n, k] = r.pick([[6, 2], [7, 2], [8, 2], [6, 3], [7, 3], [8, 3], [9, 3]]), ps = ABC.slice(0, k);
        ans = C(n - k + 1, k) * fact(k);
        /* 検算：k 人の座る席（番号）の組をすべて調べる */
        bf = 0; const go = (i, used) => { if (i === k) { const s = used.slice().sort((x, y) => x - y); if (s.every((x, j) => j === 0 || x - s[j - 1] >= 2)) bf++; return; } for (let x = 0; x < n; x++) if (!used.includes(x)) go(i + 1, used.concat([x])); }; go(0, []);
        q = `1 列に並んだ ${n} 個の席に，${jl(ps)} の ${k} 人が座ります。${k === 2 ? '2 人が' : 'どの 2 人も'}となり合わないように座る座り方は何通りありますか。`;
        L = ['【考え方】空いている席を先に並べ，そのすき間に人の座る席を入れると考える（すき間に入れる考え）。',
          `空いている席は ${n - k} 個。その間と両はしの ${n - k + 1} か所から，人の座る席を入れるちがう ${k} か所を選ぶ：$${cTx(n - k + 1, k)}$（通り）`,
          `選んだ ${k} 個の席に ${k} 人が座る座り方：$${factTx(k)}$（通り）`, `よって $${C(n - k + 1, k)}\\times ${fact(k)}=${ans}$（通り）`];
      } else {
        const n = r.pick([5, 6]);
        ans = fact(n) - 2 * fact(n - 1);
        bf = perms(n).filter((p) => Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1).length;
        q = `A，B をふくむ ${n} 人が 1 列に並びます。A と B がとなり合わない並び方は何通りありますか。`;
        L = ['【考え方】全部の並び方から，A と B がとなり合う並び方をひく。',
          `全部：$${factTx(n)}$（通り）`,
          `A と B がとなり合う：A と B をひとまとめにして ${n - 1} つのものを並べると $${factTx(n - 1)}$（通り）。まとめた中の並びが AB と BA の 2 通りあるから $${fact(n - 1)}\\times 2=${2 * fact(n - 1)}$（通り）`,
          `よって $${fact(n)}-${2 * fact(n - 1)}=${ans}$（通り）`];
      }
      chkEq(bf, ans, 'nonadj ' + v);
      return { q, a: `${ans} 通り`, e: L.join('\n') };
    } });
})();
