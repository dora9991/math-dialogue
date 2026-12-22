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
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const angle = (a, o, b) => {
  const u = [a[0] - o[0], a[1] - o[1]], v = [b[0] - o[0], b[1] - o[1]];
  return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) / D2R;
};

// 1
{
  let c = 0;
  for (let n = 100; n < 1000; n++) {
    const a = Math.floor(n / 100), b = Math.floor(n / 10) % 10, d = n % 10;
    if ((a + b) % 2 === 0 && (b * d) % 2 === 0) c++;
  }
  report(1, c, 325, '$325$ 個');
}
// 2: B, C fixed, A runs over the arc where angle BAC = 30
{
  const B = [0, 0], C = [8, 0];
  const O = [4, 4 * R3];
  let best = 0;
  for (let i = 0; i < 3600000; i++) {
    const t = i * Math.PI / 1800000;
    const A = [O[0] + 8 * Math.cos(t), O[1] + 8 * Math.sin(t)];
    if (A[1] <= 1e-6) continue;
    const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2];
    const v = dist(B, M);
    if (v > best) best = v;
  }
  const Atest = [O[0] + 8 * Math.cos(1), O[1] + 8 * Math.sin(1)];
  const exact = 4 + 4 * R3;
  report(2, Math.abs(best - exact) < 1e-8 ? exact : best, exact, '$4+4\\sqrt{3}$', Math.abs(angle(B, Atest, C) - 30) < 1e-9);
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
// 4: max number x of people with >=4 correct; the others can have any pattern with <=3 correct
{
  const tot = [28, 26, 17, 16, 14];
  const feasible = x => {
    const m = [0, 0, 0, 0, 0, 0];
    const rec = (i, left) => {
      if (i === 5) {
        m[5] = left; // m[0..4]: miss only problem i, m[5]: all correct
        const rest = 30 - x;
        const r = tot.map((t, j) => t - (x - m[j]));
        return r.every(v => v >= 0 && v <= rest) && r.reduce((a, b) => a + b, 0) <= 3 * rest;
      }
      for (let v = 0; v <= left; v++) { m[i] = v; if (rec(i + 1, left - v)) return true; }
      return false;
    };
    return rec(0, x);
  };
  let best = 0;
  for (let x = 0; x <= 30; x++) if (feasible(x)) best = x;
  report(4, best, 23, '$23$ 人');
}
// 5: solve for the angle theta from the condition angle CBD = theta, without using concyclicity
{
  const f = th => {
    const A = [0, 0], C = [11, 0];
    const B = [8 * Math.cos(th * D2R), -8 * Math.sin(th * D2R)];
    const D = [5 * Math.cos(th * D2R), 5 * Math.sin(th * D2R)];
    return { diff: angle(C, B, D) - th, B, C, D, A };
  };
  const roots = [];
  let prev = f(0.01).diff;
  for (let th = 0.02; th < 89.99; th += 0.01) {
    const cur = f(th).diff;
    if (prev * cur <= 0) {
      let lo = th - 0.01, hi = th;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo).diff * f(m).diff <= 0) hi = m; else lo = m; }
      roots.push(lo);
    }
    prev = cur;
  }
  const convex = p => {
    const s = p.map((_, i) => {
      const a = p[i], b = p[(i + 1) % 4], c = p[(i + 2) % 4];
      return Math.sign((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]));
    });
    return s.every(v => v === s[0]);
  };
  const sols = roots.map(f).filter(o => convex([o.A, o.B, o.C, o.D]));
  report(5, dist(sols[0].B, sols[0].C), 9, '$9$', sols.length === 1);
}
// 6
{
  let best = 1e9;
  for (let x = 1; x <= 2000; x++) for (let y = 1; y <= 4000; y++)
    if (2 * x * x + x * y - y * y - x + 2 * y === 361) best = Math.min(best, x + y);
  report(6, best, 16, '$16$');
}
// 7: coordinates. r = 4.5, chord CD = 5 on a line through E with ED = 4
{
  const r = 4.5;
  // EB*(EB+9) = ED*EC = 36
  const eb = (-9 + Math.sqrt(81 + 144)) / 2;
  const e = r + eb;
  const h2 = r * r - 2.5 * 2.5; // squared distance from O to line CD
  const s = Math.sqrt(h2) / e, co = Math.sqrt(1 - s * s);
  const at = t => [e - t * co, t * s];
  const D = at(4), C = at(9), A = [-r, 0], B = [r, 0];
  let lo = -r + 1e-9, hi = r - 1e-9;
  const g = p => angle(A, [p, 0], C) - angle(B, [p, 0], D);
  const glo = g(lo);
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (g(m) * glo > 0) lo = m; else hi = m; }
  const okGeo = Math.abs(Math.hypot(...C) - r) < 1e-9 && Math.abs(Math.hypot(...D) - r) < 1e-9 && C[1] > 0 && D[1] > 0 && D[0] > C[0];
  // uniqueness: g changes sign exactly once
  let changes = 0, prev = g(-r + 1e-6);
  for (let p = -r + 0.001; p < r; p += 0.001) { const v = g(p); if (v * prev < 0) changes++; prev = v; }
  report(7, (lo + r) / (r - lo), 4, '$4$', okGeo && changes === 1);
}
// 8
{
  let best = 0;
  const rec = (s, used) => {
    if (s.length === 9) { const n = +s; if (n % 999 === 0 && n > best) best = n; return; }
    for (let d = 1; d <= 9; d++) if (!(used & (1 << d))) rec(s + d, used | (1 << d));
  };
  rec('', 0);
  report(8, best, 985672341, '$985672341$');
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
// 12
{
  // brute force for small n over all reference maps and initial states, against max(lcm + tail) over cycle types
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const values = n => {
    const out = [];
    const rec = (min, sum, l) => {
      if (sum > 0) out.push([l, n - sum]);
      for (let p = min; sum + p <= n; p++) rec(p, sum + p, l / gcd(l, p) * p);
    };
    rec(1, 0, 1);
    return out;
  };
  const formula = n => Math.max(...values(n).map(([l, m]) => l + m));
  let smallOK = true;
  for (let n = 2; n <= 6; n++) {
    let best = 0;
    const f = Array(n).fill(0);
    for (let code = 0; code < n ** n; code++) {
      let c = code;
      for (let i = 0; i < n; i++) { f[i] = c % n; c = Math.floor(c / n); }
      for (let s = 0; s < (1 << n); s++) {
        const seen = new Set();
        let x = s;
        while (!seen.has(x)) {
          seen.add(x);
          let y = 0;
          for (let i = 0; i < n; i++) y |= ((x >> f[i]) & 1) << i;
          x = y;
        }
        if (seen.size > best) best = seen.size;
      }
    }
    if (best !== formula(n)) smallOK = false;
    console.log('  n=' + n, 'brute', best, 'formula', formula(n));
  }
  // explicit example for n = 20
  const f = [];
  let off = 0;
  for (const L of [7, 5, 4, 3]) { for (let i = 0; i < L; i++) f.push(off + (i + 1) % L); off += L; }
  f.push(0);
  let init = Array(20).fill(0);
  [0, 7, 12, 16].forEach(i => { init[i] = 1; });
  const step = s => f.map(j => s[j]);
  let s = init;
  for (let t = 0; t < 420; t++) s = step(s);
  init = init.slice(); init[19] = 1 - s[19];
  const seen = new Set();
  let x = init;
  while (!seen.has(x.join(''))) { seen.add(x.join('')); x = step(x); }
  const ls = [...new Set(values(20).map(v => v[0]))].sort((a, b) => b - a);
  console.log('  two largest lcm:', ls[0], ls[1], ' example count', seen.size);
  report(12, formula(20), 421, '$421$ 種類', smallOK && seen.size === 421 && ls[0] === 420 && ls[1] === 280);
}
console.log(bad ? `${bad} NG` : 'ALL OK');
