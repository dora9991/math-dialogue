// independent review checks for jjmo5
const R = {};
// 1
{ const x = 2 + Math.sqrt(3); R[1] = x ** 4 + x ** -4; }
// 2
{ let s = 0; for (let n = 1; n <= 300; n++) { let d = 0; for (let k = 1; k <= n; k++) if (n % k === 0) d++; if (d % 2) s += n; } R[2] = s; }
// 3
{ let c = 0; for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) for (let d = b + 1; d <= 10; d++) { if (b - a === 1 || d - b === 1) continue; if ((a + b + d) % 2 === 0) c++; } R[3] = c; }
// 4 coordinates: build chain, take the "other" intersection each time
{
  const t = 12 * Math.PI / 180; const ux = [1, 0], uy = [Math.cos(t), Math.sin(t)];
  const P = [[0, 0]]; let r = 1; P.push([1, 0]); // P1 on OX, OP1=1
  // next point on ray u at distance 1 from prev, different from point before prev
  function next(prev, u, avoid) {
    // |s u - prev| = 1 : s^2 - 2 s (u.prev) + |prev|^2 - 1 = 0
    const b = u[0] * prev[0] + u[1] * prev[1], c = prev[0] ** 2 + prev[1] ** 2 - 1;
    const D = b * b - c; const sols = [b + Math.sqrt(D), b - Math.sqrt(D)].filter(s => s > 1e-9);
    const pts = sols.map(s => [s * u[0], s * u[1]]).filter(p => Math.hypot(p[0] - avoid[0], p[1] - avoid[1]) > 1e-6);
    return pts;
  }
  const P2 = next(P[1], uy, [0, 0]); const P3 = next(P2[0], ux, P[1]); const P4 = next(P3[0], uy, P2[0]); const P5 = next(P4[0], ux, P3[0]);
  const a = P3[0], b = P4[0], c = P5[0];
  const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
  R[4] = Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / Math.hypot(...v1) / Math.hypot(...v2)) * 180 / Math.PI;
  R['4n'] = [P2.length, P3.length, P4.length, P5.length].join(',');
}
// 5 search fine
{ let best = null; for (let k = 0; k <= 6000000; k++) { const x = k / 100000; const m = 6 * x, h = 120 + x / 2; if (Math.abs(((m + h) % 360)) < 1e-4 || Math.abs((m + h) - 360) < 1e-4) best = x; } R[5] = best; }
// 6 Monte Carlo-free: grid integration
{ const N = 4000; let cnt = 0; const C = [[0, 0], [6, 0], [6, 6], [0, 6]];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) * 6 / N, y = (j + 0.5) * 6 / N; if (C.every(c => (x - c[0]) ** 2 + (y - c[1]) ** 2 < 36)) cnt++; }
  R[6] = cnt * 36 / N / N; }
// 7
{ let c = 0; for (let m = 0; m < 4096; m++) { const s = m.toString(2).padStart(12, '0'); if ([...s].filter(z => z === '1').length !== 6) continue; const runs = s.split(/0+/).filter(z => z).length; if (runs === 3) c++; } R[7] = c; }
// 8
{ let a = 2n, b = 5n; for (let n = 3; n <= 2026; n++) { [a, b] = [b, a + b]; } R[8] = Number(b % 9n); }
// 9
{ const n = [1, 1, -1]; R[9] = Math.abs(0 - 6) / Math.sqrt(3); const B = [6, 0, 0], D = [0, 6, 0], G = [6, 6, 6]; R['9chk'] = [B, D, G].map(p => p[0] + p[1] - p[2]).join(','); }
// 10
{ let c = 0; for (let n = 1000; n <= 9999; n++) { const p = [...String(n)].reduce((s, d) => s * +d, 1); if (p === 360) c++; } R[10] = c; }
// 11 brute force all graphs on 8 vertices? 2^28 too many; check triangle-free max via search on 6,7 and Turan formula, plus greedy proof check small
{
  function maxTF(n) { const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) E.push([i, j]);
    let best = 0; const adj = Array.from({ length: n }, () => new Array(n).fill(false));
    function rec(k, cnt) { if (cnt + (E.length - k) <= best) return; if (k === E.length) { best = Math.max(best, cnt); return; }
      const [i, j] = E[k]; let ok = true; for (let w = 0; w < n; w++) if (adj[i][w] && adj[j][w]) { ok = false; break; }
      if (ok) { adj[i][j] = adj[j][i] = true; rec(k + 1, cnt + 1); adj[i][j] = adj[j][i] = false; }
      rec(k + 1, cnt); }
    rec(0, 0); return best; }
  R['11max'] = maxTF(8);
  // new 問11: number of triangle-free graphs on 8 labelled vertices with the maximum number of edges
  function countMax(n, M) { const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) E.push([i, j]);
    const adj = Array.from({ length: n }, () => new Array(n).fill(false)); let c = 0;
    function rec(k, cnt) { if (cnt + (E.length - k) < M) return; if (cnt === M) { c++; return; }
      const [i, j] = E[k]; let ok = true; for (let w = 0; w < n; w++) if (adj[i][w] && adj[j][w]) { ok = false; break; }
      if (ok) { adj[i][j] = adj[j][i] = true; rec(k + 1, cnt + 1); adj[i][j] = adj[j][i] = false; }
      rec(k + 1, cnt); }
    rec(0, 0); return c; }
  R[11] = countMax(8, R['11max']);
}
// 12
{ const W = [false]; const mv = [2, 5, 6]; for (let n = 1; n <= 100; n++) { W[n] = mv.some(m => m <= n && !W[n - m]); }
  let c = 0; for (let n = 1; n <= 100; n++) if (!W[n]) c++; R[12] = c; }
// answers in the file (after review fixes)
const exp = {1:194,2:1785,3:28,4:84,5:480/13,6:36+12*Math.PI-36*Math.sqrt(3),7:350,8:5,9:2*Math.sqrt(3),10:96,11:35,12:37};
const tol = {5: 1e-4, 6: 2e-3}; let all = true;
for (const k of Object.keys(R)) { if (exp[k] === undefined) { console.log('  (' + k + ': ' + R[k] + ')'); continue; }
  const ok = Math.abs(R[k] - exp[k]) < (tol[k] || 1e-9); if (!ok) all = false;
  console.log('問' + k + ': ' + R[k] + ' / ' + exp[k] + (ok ? ' OK' : ' NG')); }
console.log(all ? 'ALL AGREE' : 'DISAGREE');
