// independent review checks for jmo2 (plain node)
const R = [];
const out = (k, v) => { R.push([k, v]); console.log('問' + k + ': ' + v); };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
// 1: roots of |x^2-4x|=3 numerically by sign changes on fine grid + bisection
{
  const g = x => Math.abs(x * x - 4 * x) - 3; let s = 0, cnt = 0;
  for (let x = -10; x < 10; x += 1e-3) {
    const a = g(x), b = g(x + 1e-3);
    if (a === 0) { s += x; cnt++; continue; }
    if (a * b < 0) { let l = x, r = x + 1e-3; for (let i = 0; i < 60; i++) { const m = (l + r) / 2; (g(l) * g(m) <= 0) ? r = m : l = m; } s += l; cnt++; }
  }
  out(1, s.toFixed(9) + ' (' + cnt + ' roots)');
}
// 2
{ let c = 0; for (let n = 1; n <= 2026; n++) { if (String(n).split('').reduce((a, d) => a + +d, 0) === 10) c++; } out(2, c); }
// 3: proper 3-colorings of hexagon using all colors, up to rotation
{
  const seen = new Set(); let c = 0;
  for (let m = 0; m < 729; m++) {
    const v = []; let t = m; for (let i = 0; i < 6; i++) { v.push(t % 3); t = (t / 3) | 0; }
    if (new Set(v).size < 3) continue; let ok = true;
    for (let i = 0; i < 6; i++) if (v[i] === v[(i + 1) % 6]) ok = false;
    if (!ok) continue;
    let key = null; for (let r = 0; r < 6; r++) { const s = v.slice(r).concat(v.slice(0, r)).join(''); if (key === null || s < key) key = s; }
    if (!seen.has(key)) { seen.add(key); c++; }
  }
  out(3, c);
}
// 4: coordinates
{
  const n = 12, P = []; for (let i = 0; i < n; i++) P.push([Math.cos(2 * Math.PI * i / n), Math.sin(2 * Math.PI * i / n)]);
  const dir = (i, j) => [P[j][0] - P[i][0], P[j][1] - P[i][1]];
  const par = (u, v) => Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-9;
  let c = 0;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    let ok = false; for (let k = 0; k < n; k++) if (par(dir(i, j), dir(k, (k + 1) % n))) ok = true;
    if (ok) c++;
  }
  out(4, c);
}
// 5
{
  const D = []; for (let d = 1; d <= 360; d++) if (360 % d === 0) D.push(d);
  let c = 0; const lcm = (a, b) => a / gcd(a, b) * b;
  for (const a of D) for (const b of D) for (const cc of D) if (gcd(gcd(a, b), cc) === 1 && lcm(lcm(a, b), cc) === 360) c++;
  out(5, c);
}
// 6 exact rational sum with BigInt
{
  let N = 0n, Dn = 1n; const bg = (a, b) => b ? bg(b, a % b) : a;
  for (let k = 1n; k <= 99n; k++) {
    const num = k * k, den = 2n * k * k - 200n * k + 10000n; // x=k/100 scaled by 10000
    N = N * den + num * Dn; Dn = Dn * den; const g = bg(N, Dn); N /= g; Dn /= g;
  }
  out(6, N + '/' + Dn);
}
// 7: brute force tilings of 2x10 by cells
{
  const W = 10; const grid = Array.from({ length: 2 }, () => Array(W).fill(0));
  let c = 0;
  const rec = () => {
    let r = -1, col = -1;
    outer: for (let j = 0; j < W; j++) for (let i = 0; i < 2; i++) if (!grid[i][j]) { r = i; col = j; break outer; }
    if (r < 0) { c++; return; }
    const shapes = [[[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]]];
    for (const s of shapes) {
      const cells = s.map(([a, b]) => [r + a, col + b]);
      if (cells.every(([a, b]) => a < 2 && b < W && !grid[a][b])) { cells.forEach(([a, b]) => grid[a][b] = 1); rec(); cells.forEach(([a, b]) => grid[a][b] = 0); }
    }
  };
  rec(); out(7, c);
}
// 8 (new): hypotenuse 12, square on hypotenuse has side 3 -> area of square at C. Coordinates C(0,0) B(a,0) A(0,b).
{
  const sq = (a, b) => { // square P: line parallel to AB at distance x toward C; chord between CA and CB must equal x
    const c = Math.hypot(a, b), h = a * b / c, nx = b / c, ny = a / c; // unit normal of AB (pointing away from C)
    const chord = x => { // line nx*X+ny*Y = h - x ; meets X=0 at Y=(h-x)/ny and Y=0 at X=(h-x)/nx
      const S = [0, (h - x) / ny], R = [(h - x) / nx, 0]; return Math.hypot(S[0] - R[0], S[1] - R[1]);
    };
    let l = 0, r = h; for (let i = 0; i < 200; i++) { const m = (l + r) / 2; chord(m) > m ? l = m : r = m; } return l;
  };
  const sqC = (a, b) => { let l = 0, r = Math.min(a, b); for (let i = 0; i < 200; i++) { const m = (l + r) / 2; (m / a + m / b < 1) ? l = m : r = m; } return l; };
  const res = []; const N = 200000;
  const f = a => sq(a, Math.sqrt(144 - a * a)) - 3;
  for (let i = 1; i < N; i++) {
    const a0 = 12 * i / N, a1 = 12 * (i + 1) / N; if (a1 >= 12) break;
    if (f(a0) * f(a1) < 0) { let l = a0, r = a1; for (let k = 0; k < 100; k++) { const m = (l + r) / 2; f(l) * f(m) <= 0 ? r = m : l = m; } const b = Math.sqrt(144 - l * l); res.push((sqC(l, b) ** 2).toFixed(10) + '@a=' + l.toFixed(4)); }
  }
  out(8, res.join(' ') + ' (48/5=' + (48 / 5).toFixed(10) + ')');
}
// 9
{
  let c = 0; const pr = p => { for (let d = 2; d * d <= p; d++) if (p % d === 0) return false; return p > 1; };
  for (let p = 2; p < 100; p++) if (pr(p)) { let ok = false; for (let n = 0; n < p; n++) if ((n * n + 2) % p === 0) ok = true; if (ok) c++; }
  out(9, c);
}
// 10: find tournaments with score sequence 1,2,3,3,4,4,5,6 by backtracking; count 3-cycles for many
{
  const target = [1, 2, 3, 3, 4, 4, 5, 6], n = 8; const W = Array.from({ length: n }, () => Array(n).fill(0));
  const pairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j]);
  const wins = Array(n).fill(0), rem = Array(n).fill(n - 1); const res = new Set(); let found = 0;
  const rec = k => {
    if (found > 20000) return;
    if (k === pairs.length) {
      found++; let cyc = 0;
      for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) {
        if ((W[a][b] && W[b][c] && W[c][a]) || (W[b][a] && W[c][b] && W[a][c])) cyc++;
      }
      res.add(cyc); return;
    }
    const [i, j] = pairs[k]; rem[i]--; rem[j]--;
    for (const iw of [1, 0]) {
      const w = iw ? i : j, l = iw ? j : i; W[w][l] = 1; wins[w]++;
      if (wins[i] <= target[i] && wins[j] <= target[j] && wins[i] + rem[i] >= target[i] && wins[j] + rem[j] >= target[j]) rec(k + 1);
      W[w][l] = 0; wins[w]--;
    }
    rem[i]++; rem[j]++;
  };
  rec(0); out(10, [...res].join(',') + ' (tournaments found ' + found + ')');
}
// 11
{
  let p = [1n]; for (let k = 0; k < 8; k++) { const q = Array(p.length + 2).fill(0n); p.forEach((c, i) => { q[i] += c; q[i + 1] += c; q[i + 2] += c; }); p = q; }
  let s = 0n; for (let i = 0; i < p.length; i += 4) s += p[i]; out(11, s);
}
// 12: coordinates
{
  const B = [0, 0], C = [14, 0], A = [9, 12];
  const d = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const a = d(B, C), b = d(C, A), c = d(A, B);
  const I = [(a * A[0] + b * B[0] + c * C[0]) / (a + b + c), (a * A[1] + b * B[1] + c * C[1]) / (a + b + c)];
  const ox = 7, oy = (d(A, [7, 0]) ** 2 - 49) / (2 * 12) ; // solve |O-A|=|O-B| with x=7: 49+y^2 = (2)^2+(12-y)^2
  const O = [7, (4 + 144 - 49) / 24];
  // intersect line O->I with line A->B
  const ux = I[0] - O[0], uy = I[1] - O[1], vx = A[0] - B[0], vy = A[1] - B[1];
  const det = ux * (-vy) - uy * (-vx);
  const t = ((B[0] - O[0]) * (-vy) - (B[1] - O[1]) * (-vx)) / det;
  const D = [O[0] + t * ux, O[1] + t * uy];
  out(12, d(A, D).toFixed(12) + ' vs 65/7=' + (65 / 7).toFixed(12) + ' R check ' + (d(O, A) - d(O, B)).toExponential(1));
}
