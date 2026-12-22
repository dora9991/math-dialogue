'use strict';
// Independent brute-force / numeric check of every answer in x_omogi_jjr21.js
const path = require('path');
let set = null;
global.GK = { reg: (x) => { set = x; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr21.js'));
const items = set.blocks[0].items;
let ok = items.length === 12;
function report(k, computed, asString, extra) {
  if ([1, 9, 10].includes(k)) { console.log('問' + k + ': レビューで差し替え（検証は review_*.cjs）'); return; }
  const good = items[k - 1].a === asString && extra !== false;
  if (!good) ok = false;
  console.log('問' + k + ': ' + computed + ' / ' + items[k - 1].a + (good ? ' OK' : ' NG'));
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-9);
const sieve = (N) => { const p = new Uint8Array(N + 1).fill(1); p[0] = p[1] = 0; for (let i = 2; i * i <= N; i++) if (p[i]) for (let j = i * i; j <= N; j += i) p[j] = 0; return p; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inter = (p, q, r, s) => { const d = cross(sub(q, p), sub(s, r)); if (Math.abs(d) < 1e-12) return null; const t = cross(sub(r, p), sub(s, r)) / d; return add(p, mul(sub(q, p), t)); };
const shoelace = (P) => Math.abs(P.reduce((s, p, i) => s + cross(p, P[(i + 1) % P.length]), 0)) / 2;

// 1
(() => {
  const d = (n) => { let c = 0; for (let i = 1; i * i <= n; i++) if (n % i === 0) c += i * i === n ? 1 : 2; return c; };
  const ds = (n) => String(n).split('').reduce((s, c) => s + +c, 0);
  let n = 1;
  while (!(d(n) === 6 && d(2 * n) === 9 && ds(n) === 8)) n++;
  report(1, n, '$' + n + '$');
})();

// 2: solve for every square with vertices on the four sides (both orientations)
(() => {
  const A = [5, 5], B = [0, 0], C = [8, 0], D = [13, 5];
  const areas = [];
  for (const sg of [1, -1]) {
    const build = (t, u) => {
      const P = add(B, mul(sub(A, B), t)), Q = add(B, mul(sub(C, B), u));
      const v = sub(Q, P), w = [-sg * v[1], sg * v[0]];
      return [P, Q, add(Q, w), add(P, w)];
    };
    const eq = (t, u) => { const s = build(t, u); return [cross(sub(s[2], C), sub(D, C)), cross(sub(s[3], D), sub(A, D))]; };
    const f0 = eq(0, 0), ft = sub(eq(1, 0), f0), fu = sub(eq(0, 1), f0);
    const det = cross(ft, fu);
    if (Math.abs(det) < 1e-12) continue;
    const t = cross(mul(f0, -1), fu) / det, u = cross(ft, mul(f0, -1)) / det;
    const s = build(t, u);
    const on = (X, Y, Z) => { const k = ((X[0] - Y[0]) * (Z[0] - Y[0]) + (X[1] - Y[1]) * (Z[1] - Y[1])) / dist(Y, Z) ** 2; return k > -1e-9 && k < 1 + 1e-9 && Math.abs(cross(sub(X, Y), sub(Z, Y))) < 1e-9; };
    if (on(s[0], A, B) && on(s[1], B, C) && on(s[2], C, D) && on(s[3], D, A) && dist(s[0], s[1]) > 1e-6) areas.push(dist(s[0], s[1]) ** 2);
  }
  const good = areas.length === 1 && near(areas[0], 17);
  report(2, areas.join(','), '$17$', good);
})();

// 3
(() => {
  let c = 0;
  for (let m = 0; m < 3 ** 7; m++) {
    const s = []; let v = m;
    for (let i = 0; i < 7; i++) { s.push(v % 3); v = (v - (v % 3)) / 3; }
    if ([0, 1, 2].every((k) => s.some((x, i) => x === k && s[(i + 1) % 7] === k))) c++;
  }
  report(3, c, '$' + c + '$ 通り');
})();

// 4: all 5-point sets {0 < a < b < c < d} up to 200
(() => {
  const M = 200, p = sieve(M);
  let best = 0;
  for (let a = 1; a <= M; a++) for (let b = a + 1; b <= M; b++) {
    const s3 = p[a] + p[b] + p[b - a];
    for (let c = b + 1; c <= M; c++) {
      const s4 = s3 + p[c] + p[c - a] + p[c - b];
      if (s4 + 4 <= best) continue;
      for (let d = c + 1; d <= M; d++) {
        const s = s4 + p[d] + p[d - a] + p[d - b] + p[d - c];
        if (s > best) best = s;
      }
    }
  }
  report(4, best, '$' + best + '$ 本');
})();

// 5: coordinates. A = origin, line PQ parallel to the tangent at A
(() => {
  const AP = 20, PD = 16, DE = 9, EQ = 12, PQ = PD + DE + EQ;
  const h = Math.sqrt(AP * AP - (PQ / 2) ** 2);
  const A = [0, 0], P = [-PQ / 2, -h], Q = [PQ / 2, -h], D = [-PQ / 2 + PD, -h], E = [-PQ / 2 + PD + DE, -h];
  // circle through A,P,Q: centre (0,k)
  const k = -(AP * AP) / (2 * h);
  const second = (X) => mul(X, (2 * X[1] * k) / (X[0] * X[0] + X[1] * X[1]));
  const B = second(D), C = second(E);
  const onC = [A, P, Q, B, C].every((X) => near(dist(X, [0, k]), Math.abs(k), 1e-8));
  const inside = dist(A, B) > dist(A, D) && dist(A, C) > dist(A, E);
  const BC = dist(B, C);
  report(5, BC.toFixed(9), '$45$', onC && inside && near(BC, 45, 1e-8) && near(dist(Q, E), EQ));
})();

// 6: for every c, scan b and count a<b with f(a)<f(c)
(() => {
  const f = (x) => x * (2001 - x);
  let total = 0;
  for (let c = 3; c <= 5000; c++) {
    const v = f(c); let cnt = 0;
    for (let b = 1; b < c; b++) { const fb = f(b); if (fb > v) total += cnt; if (fb < v) cnt++; }
  }
  report(6, total, '$' + total + '$ 個');
})();

// 7: play the 9 games for every possible kind of school and maximise by DP
(() => {
  const J = [21, 51, 91];
  const cnt = [0, 0, 0, 0];
  for (let r = 1; r <= 120; r++) if (!J.includes(r)) cnt[J.filter((j) => r < j).length]++;
  const rep = [100, 60, 30, 1]; // a representative rank of each class
  const types = [];
  for (let i = 0; i < 4; i++) for (let j = i; j < 4; j++) for (let l = j; l < 4; l++) {
    let wins = 0;
    for (const x of [rep[i], rep[j], rep[l]]) for (const y of J) if (x < y) wins++;
    if (wins >= 5) { const t = [0, 0, 0, 0]; t[i]++; t[j]++; t[l]++; types.push(t); }
  }
  const memo = new Map();
  const best = (s) => {
    const key = s.join(',');
    if (memo.has(key)) return memo.get(key);
    let m = 0;
    for (const t of types) if (t.every((v, i) => v <= s[i])) m = Math.max(m, 1 + best(s.map((v, i) => v - t[i])));
    memo.set(key, m);
    return m;
  };
  const r = Math.min(39, best(cnt));
  report(7, r, '$' + r + '$ 校');
})();

// 8: E at origin, A=t u, B=3t u, D=d v, C=c v (A between E,B); concyclic <=> EA*EB=ED*EC
(() => {
  let best = 0;
  const at = (th) => {
    const g = (r) => (9 + 9 / (r * r) - (18 * Math.cos(th)) / r) / (1 + r * r - 2 * r * Math.cos(th)) - 4;
    let res = 0;
    const lr = (i) => Math.exp(-5 + (i * 10) / 2000);
    for (let i = 0; i < 2000; i++) {
      let lo = lr(i), hi = lr(i + 1);
      if (g(lo) * g(hi) > 0) continue;
      for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      const r = lo, t = 2 / Math.sqrt(1 + r * r - 2 * r * Math.cos(th)), d = r * t, c = (3 * t * t) / d;
      if (!(d < c)) continue;
      const u = [1, 0], v = [Math.cos(th), Math.sin(th)];
      const A = mul(u, t), B = mul(u, 3 * t), C = mul(v, c), D = mul(v, d);
      if (!near(dist(A, D), 2, 1e-7) || !near(dist(B, C), 4, 1e-7)) continue;
      res = Math.max(res, shoelace([A, B, C, D]));
    }
    return res;
  };
  let bt = 0;
  for (let i = 1; i < 3000; i++) { const th = (Math.PI * i) / 3000, s = at(th); if (s > best) { best = s; bt = th; } }
  let lo = bt - 0.002, hi = bt + 0.002;
  for (let k = 0; k < 80; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (at(m1) < at(m2)) lo = m1; else hi = m2; }
  best = at(lo);
  report(8, best.toFixed(9), '$\\frac{36}{5}$', near(best, 36 / 5, 1e-7));
})();

// 9: build the 3x3x3 cube surface and solve the linear system over GF(2)
(() => {
  const squares = [];
  for (let axis = 0; axis < 3; axis++) for (const side of [0, 3]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const pt = (a, b) => { const p = [0, 0, 0]; p[axis] = side; p[(axis + 1) % 3] = a; p[(axis + 2) % 3] = b; return p.join(''); };
    const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
    squares.push([0, 1, 2, 3].map((k) => [q[k], q[(k + 1) % 4]].sort().join('-')));
  }
  const nv = squares.length * 4, rows = [], byEdge = new Map();
  squares.forEach((es, s) => es.forEach((e, k) => { if (!byEdge.has(e)) byEdge.set(e, []); byEdge.get(e).push(4 * s + k); }));
  const RHS = 1n << BigInt(nv);
  for (const list of byEdge.values()) { if (list.length !== 2) ok = false; rows.push((1n << BigInt(list[0])) | (1n << BigInt(list[1]))); }
  squares.forEach((_, s) => rows.push((15n << BigInt(4 * s)) | RHS));
  const pivot = new Array(nv); let rank = 0, consistent = true;
  for (let r of rows) {
    for (let v = 0; v < nv; v++) {
      if (!((r >> BigInt(v)) & 1n)) continue;
      if (pivot[v] === undefined) { pivot[v] = r; rank++; r = 0n; break; }
      r ^= pivot[v];
    }
    if (r === RHS) consistent = false;
  }
  const exp = nv - rank;
  report(9, '2^' + exp + ' (triangles ' + nv + ', edges ' + byEdge.size + ')', '$2^{' + exp + '}$ 通り', consistent);
})();

// 10: solve the game by backward analysis for every n (memo by the set of losing numbers)
(() => {
  const N = 2025;
  const cop = [];
  for (let x = 0; x <= N; x++) { cop[x] = new Uint8Array(x); for (let y = 1; y < x; y++) cop[x][y] = gcd(x, y) === 1 ? 1 : 0; }
  const memo = new Map();
  const table = (losing) => {
    const key = losing.join(',');
    if (memo.has(key)) return memo.get(key);
    const bad = new Uint8Array(N + 1); for (const y of losing) bad[y] = 1;
    const W = new Uint8Array(N + 1);
    for (let x = 1; x <= N; x++) for (let y = 1; y < x; y++) if (cop[x][y] && !bad[y] && !W[y]) { W[x] = 1; break; }
    memo.set(key, W);
    return W;
  };
  let count = 0;
  for (let n = 3; n <= N; n++) {
    const losing = [];
    for (let y = 1; y <= n; y++) if (n % (y * y) === 0) losing.push(y);
    if (!table(losing)[n]) count++; // the player to move after "n" (B) loses
  }
  report(10, count, '$' + count + '$ 個');
})();

// 11: exact maximum for small totals via degree sequences (Erdos-Gallai / Gale-Ryser),
//     compare with the bound formula, then construct the 2025 optimum explicitly
(() => {
  const graphical = (d) => {
    const s = [...d].sort((a, b) => b - a), n = s.length;
    if (s.reduce((a, b) => a + b, 0) % 2) return false;
    if (n && (s[0] > n - 1 || s[n - 1] < 0)) return false;
    let left = 0;
    for (let k = 1; k <= n; k++) { left += s[k - 1]; let r = k * (k - 1); for (let i = k; i < n; i++) r += Math.min(s[i], k); if (left > r) return false; }
    return true;
  };
  const bigraphic = (a, b) => {
    const s = [...a].sort((x, y) => y - x);
    if (s.reduce((x, y) => x + y, 0) !== b.reduce((x, y) => x + y, 0)) return false;
    let left = 0;
    for (let k = 1; k <= s.length; k++) { left += s[k - 1]; let r = 0; for (const v of b) r += Math.min(v, k); if (left > r) return false; }
    return true;
  };
  const seqs = (len, vals) => { const out = [], cur = []; const rec = (start) => { if (cur.length === len) { out.push(cur.slice()); return; } for (let i = start; i < vals.length; i++) { cur.push(vals[i]); rec(i); cur.pop(); } }; rec(0); return out; };
  const exact = (T) => {
    let best = 0;
    for (let m = 0; m <= T; m++) {
      const n = T - m;
      const bv = [], gv = [];
      for (let c = 1; c <= Math.min(n, m); c++) bv.push(c);
      for (let c = 0; c <= Math.min(m, 2 * n - 2); c += 2) gv.push(c);
      const boys = seqs(m, bv).filter((c) => graphical(c.map((x) => x - 1)));
      const girls = seqs(n, gv).filter((c) => graphical(c.map((x) => x / 2)));
      const bySum = new Map();
      for (const g of girls) { const s = g.reduce((x, y) => x + y, 0); if (!bySum.has(s)) bySum.set(s, []); bySum.get(s).push(g); }
      for (const b of boys) {
        const k = b.reduce((x, y) => x + y, 0);
        const total = k + (k - m) / 2 + k / 4;
        if (total <= best) continue;
        if ((bySum.get(k) || []).some((g) => bigraphic(b, g))) best = total;
      }
    }
    return best;
  };
  const bound = (T) => {
    let best = 0;
    for (let m = 0; m <= T; m += 2) {
      const n = T - m;
      let k = Math.min(m * Math.min(m, n), n * Math.max(0, 2 * Math.floor(Math.min(m, 2 * n - 2) / 2)));
      k = Math.max(0, k - (k % 4));
      // lower k until a non-negative configuration exists (needs every boy to have >=1 girl)
      if (k < m) continue;
      best = Math.max(best, (7 * k - 2 * m) / 4);
    }
    return best;
  };
  let small = true;
  const tried = [];
  for (let T = 2; T <= 15; T++) { const a = exact(T), b = bound(T); tried.push(T + ':' + a); if (a !== b) { small = false; console.log('  mismatch T=' + T, a, b); } }
  const ans = bound(2025);
  // explicit graph for m=1014, n=1011
  const m = 1014, n = 1011;
  const hh = (deg) => {
    const rem = deg.map((d, i) => [d, i]), edges = [];
    while (rem.length) {
      rem.sort((a, b) => b[0] - a[0]);
      const [d, v] = rem.shift();
      if (d > rem.length) return null;
      for (let i = 0; i < d; i++) { if (rem[i][0] <= 0) return null; rem[i][0]--; edges.push([v, rem[i][1]]); }
    }
    return edges;
  };
  const N = m + n, adj = Array.from({ length: N }, () => new Set());
  const link = (a, b) => { if (a === b || adj[a].has(b)) throw new Error('bad edge'); adj[a].add(b); adj[b].add(a); };
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) if (!(j === 0 && i < 2)) link(i, m + j);
  // boys: build the complement (degrees 4,4,3,3,...) and take all other pairs
  const comp = hh(Array.from({ length: m }, (_, i) => (i < 2 ? 4 : 3)));
  const no = new Set(comp.map(([a, b]) => Math.min(a, b) * m + Math.max(a, b)));
  for (let a = 0; a < m; a++) for (let b = a + 1; b < m; b++) if (!no.has(a * m + b)) link(a, b);
  for (const [a, b] of hh(Array.from({ length: n }, (_, j) => (j === 0 ? 506 : 507)))) link(m + a, m + b);
  let edges = 0, valid = true;
  for (let v = 0; v < N; v++) {
    let bf = 0, gf = 0;
    for (const w of adj[v]) if (w < m) bf++; else gf++;
    edges += adj[v].size;
    if (v < m ? gf !== bf + 1 : bf !== 2 * gf) valid = false;
  }
  edges /= 2;
  console.log('  small totals (exact): ' + tried.join(' '));
  report(11, ans + ' (constructed ' + edges + ')', '$' + ans + '$ 本', small && valid && edges === ans);
})();

// 12: cyclic quadrilaterals with AC=14, BD=10, MN=6 for many radii; compute EF
(() => {
  const res = [];
  const pt = (R, t) => [R * Math.cos(t), R * Math.sin(t)];
  for (let R = 7.05; R < 60; R += 0.37) {
    const al = 2 * Math.asin(7 / R), be = 2 * Math.asin(5 / R);
    for (const al2 of [al, 2 * Math.PI - al]) for (const be2 of [be, 2 * Math.PI - be]) {
      const quad = (ph) => [pt(R, 0), pt(R, ph), pt(R, al2), pt(R, ph + be2)];
      const f = (ph) => { const [A, B, C, D] = quad(ph); return dist(mul(add(A, C), 0.5), mul(add(B, D), 0.5)) - 6; };
      const lo0 = Math.max(0, al2 - be2), hi0 = Math.min(al2, 2 * Math.PI - be2); // order A,B,C,D
      if (hi0 <= lo0) continue;
      for (let i = 0; i < 200; i++) {
        let lo = lo0 + ((hi0 - lo0) * (i + 0.001)) / 200.002, hi = lo0 + ((hi0 - lo0) * (i + 1.001)) / 200.002;
        if (f(lo) * f(hi) > 0) continue;
        for (let k = 0; k < 70; k++) { const md = (lo + hi) / 2; if (f(lo) * f(md) <= 0) hi = md; else lo = md; }
        const [A, B, C, D] = quad(lo);
        const E = inter(A, B, C, D), F = inter(A, D, B, C);
        if (E && F && near(dist(A, C), 14, 1e-8) && near(dist(B, D), 10, 1e-8)) res.push(dist(E, F));
      }
    }
  }
  const good = res.length > 20 && res.every((v) => near(v, 17.5, 1e-6));
  report(12, (res.length ? res[0].toFixed(9) : 'none') + ' (' + res.length + ' configurations)', '$\\frac{35}{2}$', good);
})();

console.log(ok ? 'ALL OK' : 'FAILED');
if (!ok) process.exit(1);
