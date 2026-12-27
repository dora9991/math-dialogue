// jr29 の答えの独立検算（総当たり・数値計算）
let bad = 0;
function chk(no, got, want, eps = 1e-9) {
  const ok = Math.abs(got - want) <= eps;
  if (!ok) bad++;
  console.log(`${no}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}

// 問1: 最大の真の約数が 385（n=385p, p<=385 なので 200000 で十分）
{
  let s = 0;
  for (let n = 2; n <= 200000; n++) {
    let d = 1;
    for (let p = 2; p * p <= n; p++) if (n % p === 0) { d = n / p; break; }
    if (d === 385) s += n;
  }
  chk('問1', s, 3850);
}

// 問2
{
  const steps = n => { let c = 0; while (n > 0) { const m = Math.floor(Math.sqrt(n)); n -= m * m; c++; } return c; };
  let n = 1;
  while (steps(n) !== 7) n++;
  chk('問2', n, 7223);
}

// 問3: 白10・黒8
{
  let diff = 0;
  for (let mask = 0; mask < (1 << 18); mask++) {
    let w = 0, N = 0, b = 0;
    for (let i = 0; i < 18; i++) if (mask >> i & 1) w++; else { b++; N += w; }
    if (w === 10 && b === 8) diff += N % 2 === 0 ? 1 : -1;
  }
  chk('問3', diff, 126);
}

// 問4: 半空間の共通部分の体積を頂点列挙で計算し，包除
{
  const sub = (a, b) => a.map((x, i) => x - b[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const A = [0, 0, 0], B = [4, 0, 0], C = [1, 3, 0], v = [1, 1, 5];
  const add = (a, b) => a.map((x, i) => x + b[i]);
  const D = add(A, v), E = add(B, v), F = add(C, v);
  const halves = T => T.map((_, k) => {
    const f = T.filter((__, i) => i !== k);
    let n = cross(sub(f[1], f[0]), sub(f[2], f[0]));
    if (dot(n, sub(T[k], f[0])) > 0) n = n.map(x => -x);
    const len = Math.hypot(...n);
    n = n.map(x => x / len);
    return { n, c: dot(n, f[0]) };
  });
  function volume(H) {
    const uniq = [];
    for (const h of H) if (!uniq.some(g => Math.hypot(...sub(g.n, h.n)) < 1e-9 && Math.abs(g.c - h.c) < 1e-9)) uniq.push(h);
    const V = [];
    for (let i = 0; i < uniq.length; i++) for (let j = i + 1; j < uniq.length; j++) for (let k = j + 1; k < uniq.length; k++) {
      const [p, q, r] = [uniq[i], uniq[j], uniq[k]];
      const det = dot(p.n, cross(q.n, r.n));
      if (Math.abs(det) < 1e-9) continue;
      const x = [0, 1, 2].map(t => (p.c * cross(q.n, r.n)[t] + q.c * cross(r.n, p.n)[t] + r.c * cross(p.n, q.n)[t]) / det);
      if (uniq.every(h => dot(h.n, x) <= h.c + 1e-7) && !V.some(y => Math.hypot(...sub(x, y)) < 1e-7)) V.push(x);
    }
    if (V.length < 4) return 0;
    const g = [0, 1, 2].map(t => V.reduce((s, x) => s + x[t], 0) / V.length);
    let vol = 0;
    for (const h of uniq) {
      const f = V.filter(x => Math.abs(dot(h.n, x) - h.c) < 1e-7);
      if (f.length < 3) continue;
      const m = [0, 1, 2].map(t => f.reduce((s, x) => s + x[t], 0) / f.length);
      const e1 = sub(f[0], m), e2 = cross(h.n, e1);
      f.sort((a, b) => Math.atan2(dot(sub(a, m), e2), dot(sub(a, m), e1)) - Math.atan2(dot(sub(b, m), e2), dot(sub(b, m), e1)));
      for (let i = 1; i + 1 < f.length; i++) vol += Math.abs(dot(sub(f[0], g), cross(sub(f[i], g), sub(f[i + 1], g)))) / 6;
    }
    return vol;
  }
  const t = [D, E, F].map(X => halves([A, B, C, X]));
  const prism = Math.abs(dot(v, cross(sub(B, A), sub(C, A)))) / 2;
  let u = 0;
  for (let m = 1; m < 8; m++) {
    const sel = t.filter((_, i) => m >> i & 1);
    u += (sel.length % 2 ? 1 : -1) * volume(sel.flat());
  }
  chk('問4', u * 90 / prism, 55, 1e-6);
}

// 問5: b 進法の長除法
{
  let s = 0;
  for (let b = 2; b <= 100; b++) {
    let r = 1, per = 0;
    for (let k = 1; k <= 40; k++) { r = r * b % 37; if (r === 1) { per = k; break; } if (r === 0) break; }
    if (per === 3) s += b;
  }
  chk('問5', s, 330);
}

// 問6: 21 本から 17 本を残す全ての方法を調べる
{
  const edges = [];
  let nv = 6;
  let hex = [0, 1, 2, 3, 4, 5];
  for (let i = 0; i < 6; i++) edges.push([hex[i], hex[(i + 1) % 6]]);
  for (let k = 1; k < 4; k++) {
    // 辺 (hex[2], hex[3]) の向かい側に次の六角形をつける
    const u = hex[2], w = hex[3];
    const nw = [u, nv, nv + 1, nv + 2, nv + 3, w];
    nv += 4;
    for (let i = 0; i < 5; i++) edges.push([nw[i], nw[i + 1]]);
    // 新しい六角形で (u,w) の向かいの辺は nw[2]-nw[3]
    hex = [w, u, nw[2], nw[3]];
  }
  let count = 0;
  const E = edges.length;
  for (let a = 0; a < E; a++) for (let b = a + 1; b < E; b++) for (let c = b + 1; c < E; c++) for (let d = c + 1; d < E; d++) {
    const par = [...Array(nv).keys()];
    const find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
    let ok = true;
    for (let e = 0; e < E && ok; e++) {
      if (e === a || e === b || e === c || e === d) continue;
      const x = find(edges[e][0]), y = find(edges[e][1]);
      if (x === y) ok = false; else par[x] = y;
    }
    if (ok) count++;
  }
  if (nv !== 18 || E !== 21) { bad++; console.log('問6: graph size NG', nv, E); }
  chk('問6', count, 1189);
}

// 問7: LP の頂点（有効な制約 4 本）を全部調べて最小の M を求める
{
  const rows = [];
  for (let k = 0; k <= 4; k++) for (const s of [1, -1]) rows.push([s * k * k, s * k, s, 1, s * 3 ** k]); // s*q(k)+M >= s*f(k)
  function solve(S) {
    const m = S.map(r => r.slice());
    for (let c = 0; c < 4; c++) {
      let p = c;
      for (let r = c + 1; r < 4; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
      if (Math.abs(m[p][c]) < 1e-9) return null;
      [m[c], m[p]] = [m[p], m[c]];
      for (let r = 0; r < 4; r++) if (r !== c) { const f = m[r][c] / m[c][c]; for (let t = c; t < 5; t++) m[r][t] -= f * m[c][t]; }
    }
    return m.map((r, i) => r[4] / r[i]);
  }
  let best = Infinity;
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) for (let k = j + 1; k < 10; k++) for (let l = k + 1; l < 10; l++) {
    const x = solve([rows[i], rows[j], rows[k], rows[l]]);
    if (!x) continue;
    if (rows.every(r => r[0] * x[0] + r[1] * x[1] + r[2] * x[2] + r[3] * x[3] >= r[4] - 1e-7)) best = Math.min(best, x[3]);
  }
  chk('問7', best, 16 / 3, 1e-7);
}

// 問8: 座標で内接円の半径が等しくなる点を二分法で求める
{
  const ax = (121 - 81 + 144) / 24, ay = Math.sqrt(121 - ax * ax);
  const inr = (P, Q, R) => {
    const d = (X, Y) => Math.hypot(X[0] - Y[0], X[1] - Y[1]);
    const area = Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])) / 2;
    return 2 * area / (d(P, Q) + d(Q, R) + d(R, P));
  };
  const A = [ax, ay], B = [0, 0], C = [12, 0];
  const f = x => inr(A, B, [x, 0]) - inr(A, [x, 0], C);
  let changes = 0;
  for (let i = 1; i < 1200; i++) if ((f(i / 100) < 0) !== (f((i + 1) / 100) < 0) && i < 1199) changes++;
  let lo = 0.01, hi = 11.99;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; }
  if (changes !== 1) { bad++; console.log('問8: not unique', changes); }
  chk('問8', lo / (12 - lo), 19 / 17, 1e-9);
}

// 問9: 8! 通りすべて
{
  let good = 0, total = 0;
  const p = [], used = Array(8).fill(false);
  (function rec() {
    if (p.length === 8) {
      total++;
      const seen = Array(8).fill(false);
      for (let i = 0; i < 8; i++) {
        if (seen[i]) continue;
        let len = 0;
        for (let j = i; !seen[j]; j = p[j]) { seen[j] = true; len++; }
        if (len % 2) return;
      }
      good++;
      return;
    }
    for (let v = 0; v < 8; v++) if (!used[v]) { used[v] = true; p.push(v); rec(); p.pop(); used[v] = false; }
  })();
  chk('問9', good / total, 35 / 128);
}

// 問10: R を AB 上で動かし，Q が CA 上にのる P を求めて最小化（両方の向き）
{
  const A = [5, 12], B = [0, 0], C = [14, 0];
  const d = (X, Y) => Math.hypot(X[0] - Y[0], X[1] - Y[1]);
  if (Math.abs(d(A, B) - 13) > 1e-12 || Math.abs(d(A, C) - 15) > 1e-12) bad++;
  const area = t => {
    let best = Infinity;
    const R = [B[0] + t * (A[0] - B[0]), B[1] + t * (A[1] - B[1])];
    for (const s of [1, -1]) {
      // Q(p) = P + rot_s(R-P) は p の 1 次式。直線 CA との符号付き面積が 0 となる p を解く
      const Q = p => [p - s * R[1], s * (R[0] - p)];
      const g = p => { const q = Q(p); return (A[0] - C[0]) * (q[1] - C[1]) - (A[1] - C[1]) * (q[0] - C[0]); };
      const slope = g(1) - g(0);
      if (Math.abs(slope) < 1e-9) continue;
      const p = -g(0) / slope, q = Q(p);
      const u = (q[0] - C[0]) / (A[0] - C[0]);
      if (p >= 0 && p <= 14 && u >= 0 && u <= 1) best = Math.min(best, ((R[0] - p) ** 2 + R[1] ** 2) / 2);
    }
    return best;
  };
  let bt = 0, bv = Infinity;
  for (let i = 0; i <= 100000; i++) { const v = area(i / 100000); if (v < bv) { bv = v; bt = i / 100000; } }
  let lo = bt - 1e-5, hi = bt + 1e-5;
  for (let i = 0; i < 100; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (area(a) < area(b)) hi = b; else lo = a; }
  chk('問10', area(lo), 7056 / 365, 1e-8);
}

// 問11
{
  let s = 0;
  for (let x = 1; x <= 1000; x++) for (let y = x; y <= 1000; y++) if ((x * x + y * y + x + y) % (x * y) === 0) s += y;
  chk('問11', s, 1388);
}

// 問12: 根を二分法で求める
{
  const f = x => { let a = 1, b = x; for (let n = 1; n < 10; n++) [a, b] = [b, x * b - a]; return b; };
  const roots = [];
  const N = 100001;
  for (let i = 0; i < N; i++) {
    let lo = -2.5 + 5 * i / N, hi = -2.5 + 5 * (i + 1) / N;
    if ((f(lo) < 0) === (f(hi) < 0)) continue;
    const neg = f(lo) < 0;
    for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if ((f(m) < 0) === neg) lo = m; else hi = m; }
    roots.push(lo);
  }
  if (roots.length !== 10) { bad++; console.log('問12: roots', roots.length); }
  chk('問12', roots.reduce((s, r) => s + 1 / (2 - r) ** 2, 0), 166, 1e-7);
}

console.log(bad ? `NG ${bad}` : 'ALL OK');
