// Independent brute-force / numeric check of the answers in x_omogi_jjr14.js
const fs = require('fs');
const path = require('path');
let SET;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr14.js'), 'utf8'))({ reg: o => { SET = o; } });
const items = SET.blocks[0].items;
let bad = 0;
function report(k, got, expected, inFile, extra) {
  const ok = Math.abs(got - expected) < 1e-7 && items[k - 1].a === inFile && (extra === undefined || extra);
  if (!ok) bad++;
  console.log(`問${k}: ${got} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`);
}
const R3 = Math.sqrt(3);
const D2R = Math.PI / 180;
const angle = (a, o, b) => {
  const u = [a[0] - o[0], a[1] - o[1]], v = [b[0] - o[0], b[1] - o[1]];
  return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) / D2R;
};
const gcd = (a, b) => b ? gcd(b, a % b) : a;

// 1: actual lines y = m x + c; count triples that bound a triangle of positive area
{
  const L = [[0, 0], [0, 1.7], [0, 3.9], [0, 8.3], [1, 0.4], [1, 5.1], [1, 11.9], [-1.3, 2.2], [3.7, -6.1]];
  const X = (p, q) => {
    if (p[0] === q[0]) return null;
    const x = (q[1] - p[1]) / (p[0] - q[0]);
    return [x, p[0] * x + p[1]];
  };
  let c = 0, concurrent = 0;
  for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) for (let k = j + 1; k < 9; k++) {
    const P = X(L[i], L[j]), Q = X(L[j], L[k]), R = X(L[i], L[k]);
    if (!P || !Q || !R) continue;
    const area = Math.abs((Q[0] - P[0]) * (R[1] - P[1]) - (Q[1] - P[1]) * (R[0] - P[0])) / 2;
    if (area > 1e-7) c++; else concurrent++;
  }
  report(1, c, 31, '$31$ 個', concurrent === 0);
}
// 2: A = (0,0), B = (4,0), C on the circle of radius 6, D the third vertex away from A
{
  let best = 0;
  for (let i = 1; i < 2000000; i++) {
    const t = i * Math.PI / 2000000;
    const A = [0, 0], B = [4, 0], C = [6 * Math.cos(t), 6 * Math.sin(t)];
    const vx = C[0] - B[0], vy = C[1] - B[1];
    const D = [B[0] + vx / 2 + vy * R3 / 2, B[1] + vy / 2 - vx * R3 / 2];
    const p = [A, B, D, C];
    const s = Math.abs(p.reduce((q, a, j) => { const b = p[(j + 1) % 4]; return q + a[0] * b[1] - a[1] * b[0]; }, 0)) / 2;
    if (s > best) best = s;
  }
  const exact = 24 + 13 * R3;
  report(2, Math.abs(best - exact) < 1e-7 ? exact : best, exact, '$24+13\\sqrt{3}$');
}
// 3: all perfect matchings of 12 points, invariant under i -> i+6
{
  let c = 0;
  const rec = (rest, pairs) => {
    if (!rest.length) {
      const set = new Set(pairs.map(([a, b]) => [a, b].sort((x, y) => x - y).join('-')));
      if (pairs.every(([a, b]) => set.has([(a + 6) % 12, (b + 6) % 12].sort((x, y) => x - y).join('-')))) c++;
      return;
    }
    const [a, ...r] = rest;
    for (const b of r) rec(r.filter(x => x !== b), pairs.concat([[a, b]]));
  };
  rec([...Array(12).keys()], []);
  report(3, c, 331, '$331$ 通り');
}
// 4: smallest total length of n pieces without any triangle (search over sorted lengths)
{
  const minTotal = n => {
    let best = 1e9;
    const rec = (a, sum) => {
      if (a.length === n) { best = Math.min(best, sum); return; }
      const lo = a.length < 2 ? (a[a.length - 1] || 1) : a[a.length - 1] + a[a.length - 2];
      for (let v = lo; sum + v * (n - a.length) <= Math.min(best, 260); v++) rec(a.concat(v), sum + v);
    };
    rec([], 0);
    return best;
  };
  let m = 0;
  for (let n = 2; n <= 11; n++) if (minTotal(n) <= 200) m = n;
  const ex = [1, 1, 2, 3, 5, 8, 13, 21, 34, 112];
  let free = ex.reduce((p, q) => p + q, 0) === 200;
  for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) for (let k = j + 1; k < 10; k++) if (ex[i] + ex[j] > ex[k]) free = false;
  report(4, m, 10, '$10$ 本', free);
}
// 5: isosceles trapezoid (half-widths a, b, height 2) around the unit circle; volume by numeric integration
{
  const top = a => { // distance from (0,1) to the line (a,0)-(b,2) equals 1
    const dist = b => Math.abs((b - a) * 1 - 2 * (0 - a)) / Math.hypot(b - a, 2);
    let lo = 1e-9, hi = 1;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (dist(m) < 1) lo = m; else hi = m; }
    return lo;
  };
  const vol = a => {
    const b = top(a), N = 2000;
    let s = 0;
    for (let i = 0; i <= N; i++) {
      const r = a + (b - a) * i / N;
      s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * r * r;
    }
    return Math.PI * s * (2 / N) / 3;
  };
  let lo = 1, hi = 10;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (vol(m) < 2 * 4 * Math.PI / 3) lo = m; else hi = m; }
  report(5, lo, (1 + Math.sqrt(5)) / 2, '$\\frac{1+\\sqrt{5}}{2}$', vol(1.2) < vol(1.5) && vol(1.5) < vol(3));
}
// 6: all representations of 3000 as a sum of consecutive positive integers
{
  let most = 0, first = 0;
  for (let a = 1; a < 3000; a++) {
    let s = a, k = 1;
    while (s < 3000) { s += a + k; k++; }
    if (s === 3000 && k >= 2 && k > most) { most = k; first = a; }
  }
  report(6, first, 3, '$3$');
}
// 7: coordinates, D = tB, AE = AD*AB/AC, DE tangent to the incircle
{
  const A = [0, 0], B = [5, 0], C = [8 * (25 + 64 - 49) / 80, 0];
  C[1] = Math.sqrt(64 - C[0] * C[0]);
  const I = [(7 * A[0] + 8 * B[0] + 5 * C[0]) / 20, (7 * A[1] + 8 * B[1] + 5 * C[1]) / 20];
  const r = I[1];
  const g = t => {
    const D = [5 * t, 0], k = (5 * t * 5 / 8) / 8, E = [C[0] * k, C[1] * k];
    return Math.abs((E[0] - D[0]) * (I[1] - D[1]) - (E[1] - D[1]) * (I[0] - D[0])) / Math.hypot(E[0] - D[0], E[1] - D[1]) - r;
  };
  const roots = [];
  let prev = g(1e-6);
  for (let i = 1; i <= 100000; i++) {
    const t = i / 100000, v = g(t);
    if (v * prev < 0) {
      let lo = (i - 1) / 100000, hi = t;
      for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
    prev = v;
  }
  // keep the line that separates A from the incenter (the circle must lie outside triangle ADE)
  const outside = t => {
    const D = [5 * t, 0], k = 25 * t / 64, E = [C[0] * k, C[1] * k];
    const side = P => (E[0] - D[0]) * (P[1] - D[1]) - (E[1] - D[1]) * (P[0] - D[0]);
    return side(A) * side(I) < 0;
  };
  const sol = roots.filter(outside);
  report(7, sol[0] / (1 - sol[0]), 12 / 13, '$\\frac{12}{13}$', sol.length === 1);
}
// 8
{
  const g = (a, b) => b ? g(b, a % b) : a;
  let m = 0n;
  for (let n = 1n; n <= 100000n; n++) { const d = g(n ** 3n + 2n, (n + 1n) ** 3n + 2n); if (d > m) m = d; }
  report(8, Number(m), 109, '$109$');
}
// 9
{
  let c = 0;
  for (let n = 0; n <= 99999; n++) if (/^[02468]+$/.test(String(3 * n))) c++;
  report(9, c, 2084, '$2084$ 個');
}
// 10: build P with three 120-degree angles and check all conditions
{
  const P = [0, 0];
  const pol = (len, deg) => [len * Math.cos(deg * D2R), len * Math.sin(deg * D2R)];
  const PB = Math.sqrt(9 * 4);
  const A = pol(9, 90), B = pol(PB, 210), C = pol(4, 330);
  const conds = Math.abs(angle(A, B, C) - 60) < 1e-9 &&
    Math.abs(angle(P, A, B) - angle(P, B, C)) < 1e-9 &&
    Math.abs(angle(P, B, A) - angle(P, C, B)) < 1e-9;
  // uniqueness: for other values of PB the angle condition fails
  let only = true;
  for (let t = 0.5; t < 40; t += 0.01) {
    const B2 = pol(t, 210);
    const okc = Math.abs(angle(P, A, B2) - angle(P, B2, C)) < 1e-6 && Math.abs(angle(P, B2, A) - angle(P, C, B2)) < 1e-6;
    if (okc && Math.abs(t - 6) > 1e-3) only = false;
  }
  const area = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
  report(10, area, 57 * R3 / 2, '$\\frac{57\\sqrt{3}}{2}$', conds && only);
}
// 11: brute force for 4 and 6 teams (min breaks = n-2), and the construction for 12 teams
{
  const brute = n => {
    const matchings = [];
    const rec = (rest, m) => {
      if (!rest.length) { matchings.push(m); return; }
      const [a, ...r] = rest;
      for (const b of r) rec(r.filter(x => x !== b), m.concat([[a, b]]));
    };
    rec([...Array(n).keys()], []);
    let best = 1e9;
    const days = [];
    const used = new Set();
    const orient = () => {
      const last = Array(n).fill(-1);
      const go = (d, br) => {
        if (br >= best) return;
        if (d === n - 1) { best = br; return; }
        for (let mask = 0; mask < (1 << (n / 2)); mask++) {
          const save = last.slice();
          let b = br;
          days[d].forEach(([x, y], i) => {
            const hx = (mask >> i) & 1;
            if (last[x] === hx) b++;
            if (last[y] === 1 - hx) b++;
            last[x] = hx; last[y] = 1 - hx;
          });
          go(d + 1, b);
          last.splice(0, n, ...save);
        }
      };
      go(0, 0);
    };
    const sched = () => {
      if (days.length === n - 1) { orient(); return; }
      for (const m of matchings) {
        if (m.some(p => used.has(p.join()))) continue;
        m.forEach(p => used.add(p.join())); days.push(m);
        sched();
        days.pop(); m.forEach(p => used.delete(p.join()));
      }
    };
    sched();
    return best;
  };
  const X = 11, home = [...Array(12)].map(() => []);
  const met = new Set();
  let valid = true;
  for (let d = 0; d < 11; d++) {
    const play = (h, a) => { home[h][d] = 1; home[a][d] = 0; met.add([h, a].sort((p, q) => p - q).join()); };
    if (d % 2 === 0) play(X, d); else play(d, X);
    for (let k = 1; k <= 5; k++) {
      const p = (d + k) % 11, m = (d - k + 11) % 11;
      if (k % 2 === 1) play(p, m); else play(m, p);
    }
    for (let t = 0; t < 12; t++) if (home[t][d] === undefined) valid = false;
  }
  let breaks = 0;
  for (let t = 0; t < 12; t++) for (let d = 1; d < 11; d++) if (home[t][d] === home[t][d - 1]) breaks++;
  const b4 = brute(4), b6 = brute(6);
  console.log('  4 teams min', b4, ' 6 teams min', b6, ' construction(12) breaks', breaks);
  report(11, breaks, 10, '$10$', valid && met.size === 66 && b4 === 2 && b6 === 4);
}
// 12: exact maximum binary code of length 9 and minimum distance 5 (one word may be fixed to 0)
{
  const pc = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  let best = 0;
  const rec = (size, cand) => {
    if (size > best) best = size;
    for (let i = 0; i < cand.length; i++) {
      if (size + cand.length - i <= best) return;
      const v = cand[i];
      rec(size + 1, cand.slice(i + 1).filter(w => pc(v ^ w) >= 5));
    }
  };
  rec(1, [...Array(512).keys()].filter(w => pc(w) >= 5));
  // the example written in the explanation
  const ex = items[11].e.match(/\b[01]{9}\b/g).map(s => parseInt(s, 2));
  const okEx = ex.length === 6 && ex.every((a, i) => ex.slice(i + 1).every(b => pc(a ^ b) >= 5));
  report(12, best, 6, '$6$ 人', okEx);
}
console.log(bad ? `${bad} NG` : 'ALL OK');
