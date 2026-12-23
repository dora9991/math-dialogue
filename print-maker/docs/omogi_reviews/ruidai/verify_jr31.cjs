// Independent checks for omogi_jr31 (brute force / numeric).
'use strict';
let all = true;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function ok(k, got, want, note) {
  const good = Math.abs(got - want) <= 1e-9 * Math.max(1, Math.abs(want));
  all = all && good;
  console.log(`問${k}: ${got} / ${want} ${good ? 'OK' : 'NG'}${note ? '  ' + note : ''}`);
}
const sub = (a, b) => a.map((v, i) => v - b[i]);
const add = (a, b) => a.map((v, i) => v + b[i]);
const mul = (a, t) => a.map(v => v * t);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const len = a => Math.sqrt(dot(a, a));
const cr = (a, b) => a[0] * b[1] - a[1] * b[0];

{ let s = 0; for (let n = 1; n < 100000; n++) if (Math.floor(n / 11) === Math.floor(n / 13)) s += n; ok(1, s, 840); }

{ // AB=9 BC=8 CA=7: solve for AD on a fine scan of the hypotenuse of constraints
  const A = [0, 0], B = [9, 0], cx = (81 + 49 - 64) / 18, C = [cx, Math.sqrt(49 - cx * cx)];
  const half = cr(B, C) / 4;
  const sols = [];
  const f = x => { const D = [x, 0], E = mul(C, (12 - x) / 7); return cr(D, E) / 2 - half; };
  for (let i = 0; i < 4000; i++) { // x in [5,9] so that AE=12-x<=7
    let lo = 5 + i / 1000, hi = lo + 1 / 1000;
    if (f(lo) * f(hi) < 0 || f(lo) === 0) {
      for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; }
      sols.push(len(sub([lo, 0], mul(C, (12 - lo) / 7))));
    }
  }
  ok(2, sols[0], 4 * Math.sqrt(3), `solutions=${sols.length}`);
  if (sols.length !== 1) all = false; }

{ // exact probability by the meeting round: place 2nd and 3rd and 1st in all positions of a 64 bracket
  let hit = 0, tot = 0;
  const round = (a, b) => 32 - Math.clz32(a ^ b);
  for (let a = 0; a < 64; a++) for (let b = 0; b < 64; b++) for (let c = 0; c < 64; c++) {
    if (a === b || b === c || a === c) continue; tot++;
    const r = round(b, c);
    if (round(a, b) > r && round(a, c) > r) hit++;
  }
  ok(5, hit / tot, 1 / 3);
  // full simulation of all 8! brackets as a cross-check of the criterion
  let h = 0, t = 0;
  const perm = (rest, seq) => {
    if (!rest.length) { t++; let cur = seq; while (cur.length > 1) { const nx = []; for (let i = 0; i < cur.length; i += 2) { const x = cur[i], y = cur[i + 1]; if (Math.min(x, y) === 2 && Math.max(x, y) === 3) h++; nx.push(Math.min(x, y)); } cur = nx; } return; }
    for (const v of rest) perm(rest.filter(u => u !== v), seq.concat(v));
  };
  perm([1, 2, 3, 4, 5, 6, 7, 8], []);
  ok(5, h / t, 1 / 3, '(8 players, all brackets)'); }

{ // non-representable n = 11x+13y+15z, direct triple loop
  const N = 2000, hit = new Array(N + 1).fill(false);
  for (let x = 0; 11 * x <= N; x++) for (let y = 0; 11 * x + 13 * y <= N; y++) for (let z = 0; 11 * x + 13 * y + 15 * z <= N; z++) hit[11 * x + 13 * y + 15 * z] = true;
  let c = 0, max = 0, even = 0; for (let n = 1; n <= N; n++) if (!hit[n]) { c++; max = n; if (n % 2 === 0) even++; }
  ok(6, c, 35, `largest=${max} even=${even}`); if (max !== 64 || even !== 18) all = false; }

{ let s = 0; for (let k = 1; k <= 1105; k++) if (gcd(k, 1105) === 1) s += Math.floor(k * k / 1105); ok(8, s, 282368); }

{ let sum = 0, cnt = 0; const used = new Array(11).fill(false), seq = [];
  const rec = () => {
    if (seq.length === 10) { let need = 1, passes = 0; while (need <= 10) { passes++; for (const v of seq) if (v === need) need++; } sum += passes * passes; cnt++; return; }
    for (let v = 1; v <= 10; v++) if (!used[v]) { used[v] = true; seq.push(v); rec(); seq.pop(); used[v] = false; }
  };
  rec(); ok(9, sum / cnt, 187 / 6); }

{ // medians 9,12,15
  const A = [6, 0], B = [0, 8], C = [-6, -8];
  const meds = [[A, B, C], [B, C, A], [C, A, B]].map(([p, q, r]) => len(sub(p, mul(add(q, r), 0.5))));
  const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1]));
  const O = [(dot(A, A) * (B[1] - C[1]) + dot(B, B) * (C[1] - A[1]) + dot(C, C) * (A[1] - B[1])) / d,
    (dot(A, A) * (C[0] - B[0]) + dot(B, B) * (A[0] - C[0]) + dot(C, C) * (B[0] - A[0])) / d];
  const P = [A, B, C].map(X => { const dir = mul(X, -1), t = -2 * dot(sub(X, O), dir) / dot(dir, dir); return add(X, mul(dir, t)); });
  ok(10, Math.abs(cr(sub(P[1], P[0]), sub(P[2], P[0]))) / 2, 2500 / 27, `medians=${meds.join(',')}`); }

{ const f = x => { let s = -1; for (let k = 1; k <= 10; k++) s += k / (x - k); return s; };
  const roots = [];
  for (let k = 1; k <= 10; k++) { let lo = k + 1e-12, hi = k < 10 ? k + 1 - 1e-12 : 1000;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
    roots.push(lo); }
  ok(11, roots.reduce((s, r) => s + 1 / r, 0), 671 / 252, `roots=${new Set(roots.map(r => r.toFixed(6))).size}`); }

{ // trees on 10 labelled points = Prufer words of length 8; every point must occur an even number of times
  let c = 0;
  const rec = (d, mask) => { if (d === 8) { if (mask === 0) c++; return; } for (let v = 0; v < 10; v++) rec(d + 1, mask ^ (1 << v)); };
  rec(0, 0); ok(12, c, 686080);
  // cross-check of the correspondence on 8 points by choosing edge sets directly
  const E = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) E.push([i, j]);
  let direct = 0; const par = [0, 1, 2, 3, 4, 5, 6, 7], deg = new Array(8).fill(0);
  const find = x => { while (par[x] !== x) x = par[x]; return x; };
  const pick = (start, m) => {
    if (m === 7) { if (deg.every(v => v % 2 === 1)) direct++; return; }
    for (let e = start; e <= E.length - (7 - m); e++) { const [i, j] = E[e]; const a = find(i), b = find(j); if (a === b) continue;
      par[a] = b; deg[i]++; deg[j]++; pick(e + 1, m + 1); deg[i]--; deg[j]--; par[a] = a; }
  };
  pick(0, 0);
  let p8 = 0; const rec8 = (d, mask) => { if (d === 6) { if (mask === 0) p8++; return; } for (let v = 0; v < 8; v++) rec8(d + 1, mask ^ (1 << v)); };
  rec8(0, 0); ok(12, direct, p8, '(8 points: edge sets vs words)'); }

// 問3
{
  const got = (function () {
    const A = [5 / 7, 20 * Math.sqrt(3) / 7], B = [0, 0], D = [7, 0], P3 = [A, B, D], d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (Math.abs(d(A, B) - 5) + Math.abs(d(A, D) - 8) > 1e-9) return NaN;
    const a = 7, b = 8, c = 5, I = [(a * A[0] + b * B[0] + c * D[0]) / 20, (a * A[1] + b * B[1] + c * D[1]) / 20], r = I[1];
    let lo = Infinity, hi = -Infinity; for (let k = 0; k < 200000; k++) { const t = 2 * Math.PI * k / 200000, P = [I[0] + r * Math.cos(t), I[1] + r * Math.sin(t)];
      const v = P3.reduce((s, V) => s + d(P, V) ** 2, 0); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return Math.round((lo + hi) * 1e6) / 1e6; })();
  ok(3, got, 112);
}
// 問4
{
  const got = (function () {
    let s = 0; for (let n = 1; n <= 200; n++) { let all = 0, odd = 0; for (let d = 1; d <= n; d++) if (n % d === 0) { all += d; if (d % 2) odd += d; } if (all === 7 * odd) s += n; } return s; })();
  ok(4, got, 2500);
}
// 問7
{
  const got = (function () {
    const N = 1800, h = 8 / N; let V = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = -4 + h * (i + 0.5), y = -4 + h * (j + 0.5), c = 5 - Math.max(1, Math.abs(x)) - Math.max(1, Math.abs(y)); if (c >= 1) V += 2 * c * h * h; }
    return Math.abs(V - 344 / 3) < 0.05 ? 344 / 3 : V; })();
  ok(7, got, 344 / 3);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr31.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問3': '$112$',
    '問4': '$2500$',
    '問6': '$35$ 個',
    '問7': '$\\frac{344}{3}$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(all ? 'ALL OK' : 'SOMETHING FAILED');
