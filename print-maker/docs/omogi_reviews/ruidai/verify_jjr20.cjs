'use strict';
// Independent brute-force / numeric check of every answer in x_omogi_jjr20.js
const path = require('path');
let set = null;
global.GK = { reg: (x) => { set = x; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr20.js'));
const items = set.blocks[0].items;
let ok = items.length === 12;
function report(k, computed, asString, extra) {
  if ([9, 10].includes(k)) { console.log('問' + k + ': レビューで差し替え（検証は review_*.cjs）'); return; }
  const good = items[k - 1].a === asString && extra !== false;
  if (!good) ok = false;
  console.log('問' + k + ': ' + computed + ' / ' + items[k - 1].a + (good ? ' OK' : ' NG'));
}
const near = (a, b, eps) => Math.abs(a - b) < (eps || 1e-9);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const mul = (a, k) => a.map((v) => v * k);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dist = (a, b) => Math.sqrt(dot(sub(a, b), sub(a, b)));
const shoelace = (P) => Math.abs(P.reduce((s, p, i) => s + cross(p, P[(i + 1) % P.length]), 0)) / 2;
const bisect = (f, lo, hi) => { for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const rootsOf = (f, lo, hi, steps) => {
  const out = [];
  let px = lo, pv = f(lo);
  for (let i = 1; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps, v = f(x);
    if (pv * v <= 0) out.push(bisect(f, px, x));
    px = x; pv = v;
  }
  return out;
};

// 1: triangular prism
(() => {
  const E = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]];
  let c = 0;
  for (let m = 0; m < 3 ** 6; m++) {
    const s = []; let v = m;
    for (let i = 0; i < 6; i++) { s.push(v % 3); v = (v - (v % 3)) / 3; }
    if (E.every(([a, b]) => s[a] !== s[b])) c++;
  }
  report(1, c, '$' + c + '$ 通り');
})();

// 2: all prime rectangles up to 20000, total perimeter
(() => {
  const P = [];
  for (let n = 2; n < 20000; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) P.push(n); }
  let sum = 0; const found = [];
  for (let i = 0; i < P.length; i++) for (let j = i; j < P.length; j++) {
    if (((P[i] + 21) * (P[j] + 21)) % (P[i] * P[j]) === 0) { sum += 2 * (P[i] + P[j]); found.push(P[i] + 'x' + P[j]); }
  }
  console.log('  rectangles: ' + found.join(' '));
  report(2, sum, '$' + sum + '$ cm');
})();

// 3: solve |X-P| equal for the five points
(() => {
  const A = [0, 0, 0], B = [8, 0, 0], C = [8, 6, 0], D = [0, 6, 0];
  const H = mul(add(A, C), 0.5), h = Math.sqrt(13 * 13 - dot(sub(A, H), sub(A, H)));
  const O = [H[0], H[1], h];
  // 2 (P - A).X = |P|^2 - |A|^2 for P = B, D, O
  const M = [B, D, O].map((P) => [...mul(sub(P, A), 2), dot(P, P) - dot(A, A)]);
  for (let i = 0; i < 3; i++) {
    const p = M.slice(i).findIndex((r) => Math.abs(r[i]) > 1e-12) + i; [M[i], M[p]] = [M[p], M[i]];
    for (let j = 0; j < 3; j++) if (j !== i) { const f = M[j][i] / M[i][i]; M[j] = sub(M[j], mul(M[i], f)); }
  }
  const X = M.map((r, i) => r[3] / r[i]);
  const rs = [A, B, C, D, O].map((P) => dist(P, X));
  const good = rs.every((r) => near(r, rs[0])) && [A, B, C, D].every((P) => near(dist(P, O), 13)) && near(2 * rs[0], 169 / 12);
  report(3, (2 * rs[0]).toFixed(9), '$\\frac{169}{12}$', good);
})();

// 4: circle through C tangent to AB at (f,0); P, Q = second points on CB, CA; scan f for concyclic A,B,P,Q
(() => {
  const A = [0, 0], B = [14, 0], C = [5, 12];
  const ok3 = near(dist(B, C), 15) && near(dist(C, A), 13);
  const points = (f) => {
    // centre (f, r) with (f-5)^2 + (r-12)^2 = r^2
    const r = ((f - 5) ** 2 + 144) / 24, O = [f, r];
    const second = (X) => { const d = sub(X, C), t = (2 * dot(d, sub(O, C))) / dot(d, d); return { pt: add(C, mul(d, t)), t }; };
    return { P: second(B), Q: second(A) };
  };
  // power of C with respect to circle ABPQ: CP*CB = CQ*CA
  const g = (f) => { const { P, Q } = points(f); return P.t * 15 * 15 - Q.t * 13 * 13; };
  const roots = rootsOf(g, 0.001, 13.999, 4000).filter((f) => { const { P, Q } = points(f); return P.t > 0 && P.t < 1 && Q.t > 0 && Q.t < 1; });
  const vals = roots.map((f) => { const { P, Q } = points(f); return dist(P.pt, Q.pt); });
  const good = ok3 && vals.length === 1 && near(vals[0], 672 / 65, 1e-7);
  report(4, vals.map((v) => v.toFixed(9)).join(','), '$\\frac{672}{65}$', good);
})();

// 5: 125 disjoint cubes of side 8 exist; 64 removed cells meet every cube of side 9
(() => {
  const L = 40, k = 100;
  const disjoint = (n) => Math.floor(L / n) ** 3;
  const blockers = (n) => {
    const t = []; for (let x = n - 1; x < L; x += n) t.push(x);
    const cells = []; for (const x of t) for (const y of t) for (const z of t) cells.push([x, y, z]);
    return cells;
  };
  const hitsAll = (n, cells) => {
    for (let x = 0; x + n <= L; x++) for (let y = 0; y + n <= L; y++) for (let z = 0; z + n <= L; z++)
      if (!cells.some(([a, b, c]) => a >= x && a < x + n && b >= y && b < y + n && c >= z && c < z + n)) return false;
    return true;
  };
  let n = 1;
  while (disjoint(n + 1) > k) n++;
  const cells = blockers(n + 1);
  const good = disjoint(n) > k && cells.length <= k && hitsAll(n + 1, cells);
  report(5, n + ' (disjoint ' + disjoint(n) + ', blockers for ' + (n + 1) + ': ' + cells.length + ')', '$' + n + '$', good);
})();

// 6: coordinates; for each D find E with angle DAE = 60 deg, then impose the area
(() => {
  const B = [0, 0], C = [24, 0], A = [12, 12 * Math.tan(Math.PI / 6)];
  const angle = (u, v) => Math.acos(dot(u, v) / Math.sqrt(dot(u, u) * dot(v, v)));
  const ok3 = near(dist(A, B), dist(A, C)) && near(angle(sub(B, A), sub(C, A)), (2 * Math.PI) / 3);
  const open = (x, e) => angle(sub([x, 0], A), sub([e, 0], A)) - Math.PI / 3;
  const Eof = (x) => (open(x, 24) < 0 ? null : bisect((e) => open(x, e), x, 24));
  // largest D for which E still lies on BC
  const xmax = bisect((x) => open(x, 24), 0, 23);
  const g = (x) => { const e = x >= xmax ? 24 : Eof(x); return shoelace([A, [x, 0], [e, 0]]) - 20 * Math.sqrt(3); };
  const sols = rootsOf(g, 0, xmax - 1e-9, 2000).map((x) => ({ BD: x, EC: 24 - Eof(x) })).filter((s) => s.BD > s.EC + 1e-9);
  const good = ok3 && sols.length === 1 && near(sols[0].BD, 7 + Math.sqrt(17), 1e-6);
  report(6, sols.map((s) => s.BD.toFixed(9)).join(','), '$7+\\sqrt{17}$', good);
})();

// 7
(() => {
  const three = (x) => x >= 100 && x <= 999;
  let c = 0;
  for (let a = 0; a <= 2500; a++) for (let b = 0; a + b <= 2500; b++) {
    const z = 2500 - a - b;
    if (!three(a + b) && !three(b + z) && !three(z + a)) c++;
  }
  report(7, c, '$' + c + '$ 個');
})();

// 8: octahedron, vertices 0..5 (pairs 01, 23, 45 opposite), faces 6..13
(() => {
  const groups = Array.from({ length: 6 }, (_, v) => [v]);
  let f = 6;
  for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) { for (const v of [x, y, z]) groups[v].push(f); f++; }
  const inG = Array.from({ length: 14 }, (_, p) => groups.map((g, i) => (g.includes(p) ? i : -1)).filter((i) => i >= 0));
  const used = new Array(6).fill(0);
  let total = 0;
  const rec = (p) => {
    if (p === 14) { total++; return; }
    let mask = 0; for (const g of inG[p]) mask |= used[g];
    for (let c = 0; c < 5; c++) {
      if ((mask >> c) & 1) continue;
      for (const g of inG[p]) used[g] |= 1 << c;
      rec(p + 1);
      for (const g of inG[p]) used[g] &= ~(1 << c);
    }
  };
  rec(0);
  report(8, total, '$' + total + '$ 通り', groups.every((g) => g.length === 5));
})();

// 9: BFS over remainders: a multiple with exactly one digit 0 and all other digits in D
(() => {
  const has = (n, D) => {
    const seen = new Uint8Array(2 * n);
    let fr = [];
    const push = (r, z, out) => { if (!seen[r * 2 + z]) { seen[r * 2 + z] = 1; out.push([r, z]); } };
    for (const d of D) push(d % n, 0, fr);
    while (fr.length) {
      const nx = [];
      for (const [r, z] of fr) {
        if (r === 0 && z === 1) return true;
        for (const d of D) push((r * 10 + d) % n, z, nx);
        if (!z) push((r * 10) % n, 1, nx);
      }
      fr = nx;
    }
    return false;
  };
  let c = 0;
  for (let n = 1; n <= 2025; n++) if (has(n, [4, 8]) && !has(n, [4])) c++;
  report(9, c, '$' + c + '$ 個');
})();

// 10
(() => {
  // retrograde analysis of one game (A moves first from 0)
  const solver = (N) => {
    const W = new Uint8Array(N), queue = new Int32Array(N);
    return (a, b, c, d, e) => {
      W.fill(0);
      const T = N - 1;
      let head = 0, tail = 0;
      const good = (y) => y === T || W[y] === 1;
      const reply = (y) => good((y + c) % N) || good((y + d) % N) || good((y + e) % N);
      const expand = (w) => {
        for (const s of [a, b]) for (const t of [c, d, e]) {
          let x = (w - s - t) % N; if (x < 0) x += N;
          if (!W[x] && reply((x + a) % N) && reply((x + b) % N)) { W[x] = 1; queue[tail++] = x; }
        }
      };
      expand(T);
      while (head < tail) expand(queue[head++]);
      return W[0] === 1;
    };
  };
  const criterion = (p, a, b, c, d, e) => {
    for (let k = 1; k < p; k++) {
      const u = (k - a + p) % p, v = (k - b + p) % p;
      if ((u === c || u === d || u === e) && (v === c || v === d || v === e)) return true;
    }
    return false;
  };
  const choose2 = (n) => (n * (n - 1)) / 2;
  const formula = (p) => choose2(p - 1) * ((p - 3) * (p - 3) - (p - 5)) - (p - 1);
  // (i) every game for small primes: retrograde = criterion, count = formula
  let small = true;
  for (const p of [7, 11, 13, 17, 19]) {
    const win = solver(p);
    let count = 0;
    for (let a = 1; a < p; a++) for (let b = a + 1; b < p; b++)
      for (let c = 1; c < p; c++) for (let d = c + 1; d < p; d++) for (let e = d + 1; e < p; e++) {
        const w = win(a, b, c, d, e);
        if (w !== criterion(p, a, b, c, d, e)) small = false;
        if (w) count++;
      }
    if (count !== formula(p)) small = false;
  }
  // (ii) p = 101: exact count of triples meeting the criterion, for every pair (a, b)
  const p = 101, mark = new Int32Array(p * p * p);
  let stamp = 0, total = 0;
  const perPair = {};
  for (let a = 1; a < p; a++) for (let b = a + 1; b < p; b++) {
    stamp++;
    let n = 0;
    for (let k = 1; k < p; k++) {
      const u = (k - a + p) % p, v = (k - b + p) % p;
      if (!u || !v) continue;
      for (let w = 1; w < p; w++) {
        if (w === u || w === v) continue;
        let x = u, y = v, z = w, t;
        if (x > y) { t = x; x = y; y = t; }
        if (y > z) { t = y; y = z; z = t; }
        if (x > y) { t = x; x = y; y = t; }
        const id = x * p * p + y * p + z;
        if (mark[id] !== stamp) { mark[id] = stamp; n++; }
      }
    }
    perPair[a + ',' + b] = n;
    total += n;
  }
  // (iii) p = 101: full retrograde over all triples for a few pairs, including "double" pairs
  const win = solver(p);
  let sample = true;
  for (const [a, b] of [[1, 2], [1, 51], [3, 10], [37, 99], [50, 100]]) {
    let n = 0;
    for (let c = 1; c < p; c++) for (let d = c + 1; d < p; d++) for (let e = d + 1; e < p; e++) if (win(a, b, c, d, e)) n++;
    if (n !== perPair[a + ',' + b]) sample = false;
  }
  console.log('  small primes ' + (small ? 'match' : 'MISMATCH') + ', sampled pairs mod 101 ' + (sample ? 'match' : 'MISMATCH') + ', formula ' + formula(101));
  report(10, total, '$' + total + '$ 個', small && sample && total === formula(101));
})();

// 11: circle of radius 1, tangents at angles ±phi, P at angle theta on the minor arc
(() => {
  const geo = (phi, th) => {
    const B = [Math.cos(phi), Math.sin(phi)], C = [Math.cos(phi), -Math.sin(phi)], A = [1 / Math.cos(phi), 0], P = [Math.cos(th), Math.sin(th)];
    return { A, B, C, P, ab: shoelace([P, A, B]), ca: shoelace([P, C, A]), bc: shoelace([P, B, C]) };
  };
  const thetaFor = (phi) => bisect((th) => { const g = geo(phi, th); return g.ab - 25 * g.ca; }, -phi + 1e-9, phi - 1e-9);
  const f = (phi) => { const g = geo(phi, thetaFor(phi)); return g.bc / g.ca - 6; };
  const roots = rootsOf(f, 0.001, 1.57, 1569);
  const vals = roots.map((phi) => { const g = geo(phi, thetaFor(phi)); const r = Math.sqrt(2 / g.ca); return { AB: r * dist(g.A, g.B), ab: r * r * g.ab, bc: r * r * g.bc }; });
  const good = vals.length === 1 && near(vals[0].AB, (20 * Math.sqrt(3)) / 3, 1e-6) && near(vals[0].ab, 50, 1e-6) && near(vals[0].bc, 12, 1e-6);
  report(11, vals.map((v) => v.AB.toFixed(9)).join(','), '$\\frac{20\\sqrt{3}}{3}$', good);
})();

// 12: all sets of passages with at most 2 per node, keep the largest, count orientations
(() => {
  const R = 4, C = 4, V = R * C, E = [];
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) {
    const v = i * C + j;
    if (j + 1 < C) E.push([v, v + 1]);
    if (i + 1 < R) E.push([v, v + C]);
  }
  let n = V;
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (i === 0 || j === 0 || i === R - 1 || j === C - 1) E.push([i * C + j, n++]);
  const deg = new Array(n).fill(0), chosen = [];
  let best = -1, ways = 0, withCycle = 0, subsets = 0;
  const leaf = () => {
    const par = [...Array(n).keys()];
    const find = (x) => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
    let cycles = 0;
    for (const k of chosen) { const x = find(E[k][0]), y = find(E[k][1]); if (x === y) cycles++; else par[x] = y; }
    const comps = new Set();
    for (let v = 0; v < n; v++) if (deg[v]) comps.add(find(v));
    if (chosen.length > best) { best = chosen.length; ways = 0; withCycle = 0; subsets = 0; }
    // every component is a path (2 directions) or a cycle of length >= 4 (2 directions)
    ways += 2 ** comps.size; subsets++; if (cycles) withCycle++;
  };
  const rec = (k) => {
    if (chosen.length + (E.length - k) < best) return;
    if (k === E.length) { leaf(); return; }
    const [a, b] = E[k];
    if (deg[a] < 2 && deg[b] < 2) { deg[a]++; deg[b]++; chosen.push(k); rec(k + 1); chosen.pop(); deg[a]--; deg[b]--; }
    rec(k + 1);
  };
  rec(0);
  report(12, ways + ' (max ' + best + ', passages ' + E.length + ', choices ' + subsets + ', with cycle ' + withCycle + ')', '$' + ways + '$ 通り', E.length === 36);
})();

console.log(ok ? 'ALL OK' : 'FAILED');
if (!ok) process.exit(1);
