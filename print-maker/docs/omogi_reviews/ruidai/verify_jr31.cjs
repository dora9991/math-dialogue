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

{ // centroid region = convex hull of centroids of side end points
  const B = [0, 0], C = [14, 0], A = [5, 12];
  const pts = [];
  for (const p of [B, C]) for (const q of [C, A]) for (const r of [A, B]) pts.push(mul(add(add(p, q), r), 1 / 3));
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = list => { const h = []; for (const p of list) { while (h.length > 1 && cr(sub(h[h.length - 1], h[h.length - 2]), sub(p, h[h.length - 2])) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
  const hull = half(pts).concat(half(pts.slice().reverse()));
  let s = 0; for (let i = 0; i < hull.length; i++) s += cr(hull[i], hull[(i + 1) % hull.length]);
  ok(3, s / 2, 56); }

{ let c = 0; for (let n = 4; n <= 100000; n++) { let p = 0; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = d; break; } if (p && p + n / p === 100) c++; } ok(4, c, 8); }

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

{ let best = 0;
  for (let n = 1; n <= 30000 && !best; n++) {
    let s = 0, c = 0;
    for (let d = 1; d <= n; d++) if (n % d === 0) { const q = Math.round(Math.sqrt(d)); if (q * q === d) s++; const r = Math.round(Math.cbrt(d)); if (r * r * r === d) c++; }
    if (s === 12 && c === 8) best = n;
  }
  ok(6, best, 27648); }

{ // exact volume of the intersection of two cubes (12 half spaces)
  const axis = mul([1, 1, 1], 1 / Math.sqrt(3));
  const rot = (v, th) => { const k = axis; const x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
    return add(add(mul(v, Math.cos(th)), mul(x, Math.sin(th))), mul(k, dot(k, v) * (1 - Math.cos(th)))); };
  const planes = [];
  for (const th of [0, Math.PI / 3]) for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const e = [0, 0, 0]; e[i] = s; planes.push({ n: rot(e, th), d: 3 }); }
  const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  const V = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    const M = [planes[i], planes[j], planes[k]];
    const D = det(M[0].n, M[1].n, M[2].n); if (Math.abs(D) < 1e-9) continue;
    const p = [0, 1, 2].map(c => { const R = M.map(m => m.n.map((v, t) => (t === c ? m.d : v))); return det(R[0], R[1], R[2]) / D; });
    if (planes.every(q => dot(q.n, p) <= q.d + 1e-9) && !V.some(v => len(sub(v, p)) < 1e-7)) V.push(p);
  }
  let vol = 0;
  for (const pl of planes) {
    const F = V.filter(v => Math.abs(dot(pl.n, v) - pl.d) < 1e-7); if (F.length < 3) continue;
    const c = mul(F.reduce(add, [0, 0, 0]), 1 / F.length);
    const u = mul(sub(F[0], c), 1 / len(sub(F[0], c)));
    const w = [pl.n[1] * u[2] - pl.n[2] * u[1], pl.n[2] * u[0] - pl.n[0] * u[2], pl.n[0] * u[1] - pl.n[1] * u[0]];
    F.sort((a, b) => Math.atan2(dot(sub(a, c), w), dot(sub(a, c), u)) - Math.atan2(dot(sub(b, c), w), dot(sub(b, c), u)));
    let area = 0; for (let i = 0; i < F.length; i++) { const a = [dot(sub(F[i], c), u), dot(sub(F[i], c), w)], b0 = F[(i + 1) % F.length], b = [dot(sub(b0, c), u), dot(sub(b0, c), w)]; area += cr(a, b) / 2; }
    vol += area * pl.d / 3;
  }
  ok(7, Math.round(vol * 1e8) / 1e8, 162); }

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

console.log(all ? 'ALL OK' : 'SOMETHING FAILED');
