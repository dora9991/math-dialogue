// independent checks for omogi jjr05
let allOk = true;
function report(k, got, ans, extra = true) {
  const ok = extra && Math.abs(got - ans) < 1e-6;
  allOk = allOk && ok;
  console.log(`問${k}: ${got} / ${ans} ${ok ? 'OK' : 'NG'}`);
}
const rnd = (() => { let s = 12345; return () => (s = (s * 48271) % 2147483647) / 2147483647; })();
const gcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d); return [n / g, d / g]; };
const add = (x, y) => Q(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
const sub = (x, y) => add(x, [-y[0], y[1]]);
const mul = (x, y) => Q(x[0] * y[0], x[1] * y[1]);
const div = (x, y) => Q(x[0] * y[1], x[1] * y[0]);

{ // 1: undo the roots from the outside in exact integers (floating-point bisection is useless here)
  let v = 5n, exact = true;
  for (let m = 3n; m <= 99n; m += 2n) {
    if ((v * v - 4n) % m !== 0n || v <= 0n) exact = false;
    v = (v * v - 4n) / m;
  }
  // forward check: the integer square roots must come out exactly
  const root = n => { let r = BigInt(Math.round(Math.sqrt(Number(n)))); if (r * r !== n) exact = false; return r; };
  let w = root(4n + 99n * v);
  for (let m = 97n; m >= 3n; m -= 2n) w = root(4n + m * w);
  report(1, Number(v), 103, exact && w === 5n);
}
{ // 2: coordinates, bisection on x
  const B = [0, 0], C = [7, 0];
  const Ax = (81 - 64 + 49) / 14, A = [Ax, Math.sqrt(81 - Ax * Ax)];
  const unit = (P, R) => { const dx = R[0] - P[0], dy = R[1] - P[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
  const u = unit(C, A), w = unit(A, B);
  const g = x => {
    const E = [C[0] + u[0] * x, C[1] + u[1] * x];
    const py = E[1] - u[0] * (x - E[0]) / u[1]; // P on x = BD, (P-E).u = 0
    const P = [x, py];
    return [((P[0] - A[0]) * w[0] + (P[1] - A[1]) * w[1]) - x, P];
  };
  let lo = 0, hi = 7;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(lo)[0] * g(m)[0] <= 0) hi = m; else lo = m; }
  const P = g(lo)[1];
  const side = (X, Y) => (Y[0] - X[0]) * (P[1] - X[1]) - (Y[1] - X[1]) * (P[0] - X[0]);
  const inside = side(B, C) > 0 && side(C, A) > 0 && side(A, B) > 0;
  report(2, lo, 97 / 24, inside);
}
{ // 3: brute force
  let c = 0;
  for (let n = 1; n <= 100000; n++) if (Math.floor(n / 2) + Math.floor(n / 3) + Math.floor(n / 5) <= n) c++;
  report(3, c, 44);
}
{ // 4: (a-b), (b-c), |a+b+c| all divide 90, so |a|,|b|,|c| <= 150
  const sols = [];
  for (let a = -150; a <= 150; a++) for (let p = 1; p <= 90; p++) for (let q = 1; q <= 90; q++) {
    const b = a - p, c = b - q;
    if (a ** 3 * (b - c) + b ** 3 * (c - a) + c ** 3 * (a - b) === 90) sols.push(a);
  }
  report(4, sols.reduce((x, y) => x + y, 0), 20, sols.length === 2);
}
{ // 5: upper bound by a vertex-weight certificate, lower bound by an explicit matching
  const y = v => (v >= 61 ? 1 : 0) + (v >= 91 ? 1 : 0);
  const w = (a, b) => (a + b >= 121 ? 1 : 0) + (Math.abs(a - b) >= 60 ? 1 : 0);
  let cert = true, bound = 0;
  for (let a = 1; a <= 100; a++) { bound += y(a); for (let b = a + 1; b <= 100; b++) if (w(a, b) > y(a) + y(b)) cert = false; }
  const pairs = [];
  for (let i = 0; i < 10; i++) pairs.push([31 + i, 91 + i]);
  for (let i = 1; i <= 30; i++) pairs.push([i, 60 + i]);
  for (let i = 41; i < 60; i += 2) pairs.push([i, i + 1]);
  const used = new Set(pairs.flat());
  const score = pairs.reduce((s, [a, b]) => s + w(a, b), 0);
  report(5, score, 50, cert && bound === score && used.size === 100 && pairs.length === 50);
}
{ // 6: build quadrilaterals with AD = BC = d by coordinates and use the shoelace formula
  const vals = [];
  let tried = 0;
  for (let t = 1; t < 90; t += 0.5) {
    const a = 17 * Math.cos(t * Math.PI / 180), b = 17 * Math.sin(t * Math.PI / 180);
    const disc = (a + b) ** 2 - 4 * (17 * 17 - 7 * 7) / 2;
    if (disc < 0) continue;
    const d = (a + b - Math.sqrt(disc)) / 2;
    if (!(d > 0 && d < Math.min(a, b))) continue;
    const V = [[a, 0], [0, b], [0, b - d], [a - d, 0]];
    if (Math.abs(Math.hypot(V[2][0] - V[3][0], V[2][1] - V[3][1]) - 7) > 1e-9) vals.push(NaN);
    let area = 0;
    for (let i = 0; i < 4; i++) area += V[i][0] * V[(i + 1) % 4][1] - V[(i + 1) % 4][0] * V[i][1];
    vals.push(Math.abs(area) / 2); tried++;
  }
  report(6, vals[0], 60, tried > 5 && vals.every(v => Math.abs(v - 60) < 1e-9));
}
{ // 7: scan both rotation directions
  let best = Infinity;
  for (const sign of [1, -1]) for (let i = 0; i < 2000000; i++) {
    const t = 2 * Math.PI * i / 2000000, x = 5 * Math.cos(t), y = 5 * Math.sin(t);
    const v = Math.hypot(x - 14, y - 4) + Math.hypot(-sign * y - 1, sign * x - 2);
    if (v < best) best = v;
  }
  report(7, Math.round(best * 1e6) / 1e6, 13, best > 13 - 1e-9);
}
{ // 8: brute force over all b dividing a^2
  let c = 0;
  for (let a = 1; a <= 100; a++) for (let b = 1; b <= a * a; b++) if ((a * a) % b === 0 && (b * b) % (a ** 3) === 0) c++;
  report(8, c, 153);
}
{ // 9: BFS from the sorted pile for n<=8 (operations are invertible as a relation)
  let patternOk = true;
  for (let n = 2; n <= 8; n++) {
    const perms = [];
    const gen = (p, rest) => { if (!rest.length) perms.push(p); else for (let i = 0; i < rest.length; i++) gen(p + rest[i], rest.slice(0, i) + rest.slice(i + 1)); };
    const sorted = '12345678'.slice(0, n);
    gen('', sorted);
    const next = p => {
      const out = [];
      for (let m = 1; m < 1 << n; m++) { let a = '', b = ''; for (let i = 0; i < n; i++) if (m >> i & 1) a += p[i]; else b += p[i]; out.push(a + b); }
      return out;
    };
    const rev = new Map(perms.map(p => [p, []]));
    for (const p of perms) for (const q of next(p)) rev.get(q).push(p);
    const dist = new Map([[sorted, 0]]);
    let frontier = [sorted], d = 0;
    while (frontier.length) { d++; const nf = []; for (const q of frontier) for (const p of rev.get(q)) if (!dist.has(p)) { dist.set(p, d); nf.push(p); } frontier = nf; }
    const worst = Math.max(...dist.values());
    if (dist.size !== perms.length || worst !== Math.ceil(Math.log2(n))) patternOk = false;
  }
  // radix procedure sorts random piles of 100 in 7 moves
  for (let t = 0; t < 200; t++) {
    let p = Array.from({ length: 100 }, (_, i) => i + 1);
    for (let i = 99; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let bit = 0; bit < 7; bit++) p = [...p.filter(v => !((v - 1) >> bit & 1)), ...p.filter(v => (v - 1) >> bit & 1)];
    if (!p.every((v, i) => v === i + 1)) patternOk = false;
  }
  report(9, Math.ceil(Math.log2(100)), 7, patternOk);
}
{ // explanation steps of 3 and 4
  const d = n => Math.floor(n / 2) + Math.floor(n / 3) + Math.floor(n / 5) - n;
  let sum = 0, ok = true;
  for (let r = 0; r < 30; r++) { sum += d(r); ok = ok && d(r) <= 0 && d(r + 30) === d(r) + 1; }
  report('3の解説', sum, -15, ok);
  let id = true;
  for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) for (let c = -6; c <= 6; c++) {
    const lhs = a ** 3 * (b - c) + b ** 3 * (c - a) + c ** 3 * (a - b);
    const inner = a ** 3 - (b * b + b * c + c * c) * a + b * c * (b + c);
    if (lhs !== (b - c) * inner || inner !== (c - a) * (b * b + b * c - a * c - a * a) || inner !== (a - b) * (a - c) * (a + b + c)) id = false;
  }
  const pq = [];
  for (let p = 1; p <= 90; p++) for (let q = 1; q <= 90; q++) if (90 % (p * q * (p + q)) === 0) pq.push([p, q]);
  const list = [[1, 1], [1, 2], [2, 3], [1, 5], [1, 9]];
  report('4の解説', pq.length, 9, id && pq.every(([p, q]) => list.some(([x, y]) => x === Math.min(p, q) && y === Math.max(p, q))));
}
console.log(allOk ? 'ALL OK' : 'FAILED');
