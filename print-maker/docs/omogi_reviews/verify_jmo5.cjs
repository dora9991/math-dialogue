'use strict';
// verify_jmo5: independent brute-force / numeric checks of the 12 answers of omogi jmo5
let allOk = true;
function rep(k, computed, expected, tol) {
  const ok = tol ? Math.abs(computed - expected) < tol : String(computed) === String(expected);
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${ok ? 'OK' : 'MISMATCH'}`);
}

// 問1: all arrangements of 0,1,2,3,4 (no leading 0) that are multiples of 4
{
  let c = 0;
  (function perm(arr, used) {
    if (arr.length === 5) { if (arr[0] !== 0 && (arr[3] * 10 + arr[4]) % 4 === 0 && Number(arr.join('')) % 4 === 0) c++; return; }
    for (let d = 0; d < 5; d++) if (!used[d]) { used[d] = true; perm([...arr, d], used); used[d] = false; }
  })([], []);
  rep(1, c, 30);
}

// 問2: polynomial multiplication of (x^2 + 2 x^-1)^9 with exponent map; constant term
{
  let poly = new Map([[0, 1]]);
  for (let i = 0; i < 9; i++) {
    const nx = new Map();
    for (const [e, c] of poly) {
      nx.set(e + 2, (nx.get(e + 2) || 0) + c);
      nx.set(e - 1, (nx.get(e - 1) || 0) + 2 * c);
    }
    poly = nx;
  }
  rep(2, poly.get(0) || 0, 5376);
}

// 問3: choose 3 of 1..15, sum multiple of 3
{
  let c = 0;
  for (let a = 1; a <= 15; a++) for (let b = a + 1; b <= 15; b++) for (let d = b + 1; d <= 15; d++) if ((a + b + d) % 3 === 0) c++;
  rep(3, c, 155);
}

// 問4: AB=AC=2, D on BC with DA=DB and CD=CA ; unknown BC=c, scan; check D on segment BC
{
  const sols = [];
  for (let i = 1; i < 4000000; i++) {
    const c = (i / 4000000) * 4; // BC in (0,4)
    const h2 = 4 - c * c / 4; // AB=AC=2
    const d = c - 2; // CD = CA = 2 with D between B and C
    if (d <= 0 || d >= c) continue;
    const DA2 = (c / 2 - d) ** 2 + h2;
    sols.push([c, DA2 - d * d]);
  }
  const roots = [];
  for (let i = 1; i < sols.length; i++) if (sols[i - 1][1] * sols[i][1] <= 0) roots.push(sols[i][0]);
  console.log('   問4 roots of DA=DB over all valid BC:', roots.map((r) => r.toFixed(5)).join(' '));
  rep(4, roots.length === 1 ? roots[0] : -1, 1 + Math.sqrt(5), 1e-5);
}

// 問5: 7^(7^7) mod 1000 with BigInt square-and-multiply
{
  const N = 7n ** 7n;
  let r = 1n, b = 7n, e = N;
  while (e > 0n) { if (e & 1n) r = (r * b) % 1000n; b = (b * b) % 1000n; e >>= 1n; }
  // also verify via naive loop of the exponent (823543 multiplications)
  let r2 = 1n; for (let i = 0n; i < N; i++) r2 = (r2 * 7n) % 1000n;
  rep(5, r === r2 ? r.toString() : 'bad', '343');
}

// 問6: a_1=3, difference d (all integers -2000..2000 and half-integers), a2,a4,a9 geometric, d != 0
{
  const sols = [];
  for (let k = -40000; k <= 40000; k++) {
    const d = k / 20;
    if (d === 0) continue;
    const a2 = 3 + d, a4 = 3 + 3 * d, a9 = 3 + 8 * d;
    if (Math.abs(a4 * a4 - a2 * a9) < 1e-9) sols.push(d);
  }
  console.log('   問6 d solutions:', sols.join(','));
  rep(6, sols.length === 1 ? 3 + 19 * sols[0] : -1, 174);
}

// 問7: 8 seats in a knockout bracket, smaller number = stronger always wins; count seatings where player 3 is runner-up
{
  let c = 0;
  (function perm(arr, used) {
    if (arr.length === 8) {
      let cur = arr.slice();
      while (cur.length > 2) { const nx = []; for (let i = 0; i < cur.length; i += 2) nx.push(Math.min(cur[i], cur[i + 1])); cur = nx; }
      const runnerUp = Math.max(cur[0], cur[1]);
      if (runnerUp === 3) c++;
      return;
    }
    for (let d = 1; d <= 8; d++) if (!used[d]) { used[d] = true; perm([...arr, d], used); used[d] = false; }
  })([], []);
  rep(7, c, 11520);
}

// 問8: coordinates, area(ABC)=455 with A=(0,0), B=(35,0), C=(0,26)
{
  const A = [0, 0], B = [35, 0], C = [0, 26];
  const D = [B[0] + 2 / 5 * (C[0] - B[0]), B[1] + 2 / 5 * (C[1] - B[1])]; // BD:DC = 2:3
  const E = [C[0] + 3 / 7 * (A[0] - C[0]), C[1] + 3 / 7 * (A[1] - C[1])]; // CE:EA = 3:4
  const u = [D[0] - A[0], D[1] - A[1]], v = [E[0] - B[0], E[1] - B[1]];
  const det = u[0] * -v[1] - u[1] * -v[0];
  const s = ((B[0] - A[0]) * -v[1] - (B[1] - A[1]) * -v[0]) / det;
  const P = [A[0] + s * u[0], A[1] + s * u[1]];
  const poly = [P, D, C, E];
  let ar = 0; for (let i = 0; i < 4; i++) { const p = poly[i], q = poly[(i + 1) % 4]; ar += p[0] * q[1] - q[0] * p[1]; }
  const tri = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
  console.log('   問8 area(ABC) =', tri);
  rep(8, Math.abs(ar) / 2, 153, 1e-9);
}

// 問9: positive integer solutions of xy+2x+3y=2026 (x up to 5000; y must be positive)
{
  const sols = [];
  for (let x = 1; x <= 5000; x++) { const num = 2026 - 2 * x, den = x + 3; if (num > 0 && num % den === 0) sols.push(`(${x},${num / den})`); }
  console.log('   問9 solutions:', sols.join(' '));
  rep(9, sols.length, 6);
}

// 問10: game DP, moves {2,3,7}; count n in 1..2026 where the first player loses
{
  const win = [false];
  for (let n = 1; n <= 2026; n++) win[n] = [2, 3, 7].some((m) => n >= m && !win[n - m]);
  let c = 0; for (let n = 1; n <= 2026; n++) if (!win[n]) c++;
  rep(10, c, 811);
}

// 問11: f(f(n))=n+2, f(0)=5 on integers. f determined by f(n+2)=f(n)+2 and f(1)=b; test all b in -300..300 on n in -200..200
{
  const good = [];
  for (let b = -300; b <= 300; b++) {
    const f = (n) => { // f(0)=5, f(1)=b, f(n+2)=f(n)+2
      const base = ((n % 2) + 2) % 2 === 0 ? 5 : b;
      const k0 = ((n % 2) + 2) % 2;
      return base + (n - k0);
    };
    let ok = f(0) === 5;
    for (let n = -200; n <= 200 && ok; n++) if (f(f(n)) !== n + 2) ok = false;
    if (ok) good.push(b);
  }
  console.log('   問11 admissible f(1):', good.join(','));
  const b = good[0];
  const f = (n) => { const k0 = ((n % 2) + 2) % 2; return (k0 === 0 ? 5 : b) + (n - k0); };
  rep(11, good.length === 1 ? f(2025) : -1, 2022);
}

// 問12: square side 12, semicircle on AB (centre (6,0), r=6, upper half). circle tangent to BC (x=12), CD (y=12), inside square, tangent to semicircle
{
  const roots = [];
  let prev = null;
  const g = (r, sign) => Math.hypot(6 - (12 - r), 0 - (12 - r)) - (6 + sign * r); // sign=+1 external, -1 internal (|6-r| handled below)
  for (let i = 1; i < 6000000; i++) {
    const r = (i / 6000000) * 6; // inside the square needs r <= 6
    const ext = Math.hypot(6 - (12 - r), 12 - r) - (6 + r);
    const int1 = Math.hypot(6 - (12 - r), 12 - r) - Math.abs(6 - r);
    if (prev) {
      if (prev.ext * ext <= 0) roots.push(['ext', r]);
      if (prev.int1 * int1 <= 0) roots.push(['int', r]);
    }
    prev = { ext, int1 };
  }
  console.log('   問12 tangency roots (type, r) with r<=6:', roots.map((x) => x[0] + ':' + x[1].toFixed(5)).join(' '));
  const ext = roots.filter((x) => x[0] === 'ext');
  rep(12, ext.length === 1 ? ext[0][1] : -1, 24 - 12 * Math.sqrt(3), 1e-5);
}

console.log(allOk ? 'ALL OK' : 'SOME MISMATCH');
