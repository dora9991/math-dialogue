// jr28 の答えの独立検算（総当たり・数値計算）
let bad = 0;
function chk(no, got, want, eps = 1e-9) {
  const ok = Math.abs(got - want) <= eps;
  if (!ok) bad++;
  console.log(`${no}: ${got} / ${want} ${ok ? 'OK' : 'NG'}`);
}
const d2 = (X, Y) => X.reduce((s, x, i) => s + (x - Y[i]) ** 2, 0);

// 問1
{
  let n = 1;
  while (37 * n % 1000 !== 1) n++;
  chk('問1', n, 973);
}

// 問2
{
  const t = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) t.push([a, b]);
  let c = 0;
  for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) if (!t[i].some(x => t[j].includes(x))) c++;
  chk('問2', t.length === 28 ? c : -1, 231);
}

// 問3: A=原点，AM を x 軸にとる。角の条件をみたす θ を二分法で求め，B, C を作って確かめる
{
  // B=6(cos2θ, sin2θ), C=10(cosθ, -sinθ) の中点が x 軸上
  const g = t => 6 * Math.sin(2 * t) - 10 * Math.sin(t);
  let lo = 0.01, hi = 1.5, roots = 0;
  for (let t = 0.001; t < Math.PI / 3; t += 0.001) if (g(t) * g(t + 0.001) < 0) roots++;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
  if (roots !== 1) { bad++; console.log('問3: roots', roots); }
  chk('問3', (6 * Math.cos(2 * lo) + 10 * Math.cos(lo)) / 2, 16 / 3, 1e-9);
}

// 問4
{
  let s = 0;
  for (let x = 1; x <= 60; x++) for (let y = x; y <= 200; y++) for (let z = y; z <= 1000; z++) if (x * y * z === 5 * (x + y + z)) s += z;
  chk('問4', s, 128);
}

// 問5
{
  let s = 0;
  for (let m = 0; m < 1024; m++) for (const run of m.toString(2).padStart(10, '0').split('0')) s += run.length ** 2;
  chk('問5', s, 13314);
}

// 問6: 三角形を接線の半平面で順に切り，靴ひも公式
{
  const B = [0, 0], C = [8, 0];
  const ax = (49 - 81 + 64) / 16, A = [ax, Math.sqrt(49 - ax * ax)];
  const a = 8, b = 9, c = 7, per = a + b + c;
  const I = [0, 1].map(i => (a * A[i] + b * B[i] + c * C[i]) / per);
  const area = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const r = 2 * area([A, B, C]) / per;
  let poly = [A, B, C];
  for (const [V, X, Y] of [[A, B, C], [B, C, A], [C, A, B]]) {
    let n = [-(Y[1] - X[1]), Y[0] - X[0]];
    const len = Math.hypot(...n);
    n = n.map(t => t / len);
    if (n[0] * (V[0] - X[0]) + n[1] * (V[1] - X[1]) < 0) n = n.map(t => -t);
    const f = p => n[0] * (p[0] - I[0]) + n[1] * (p[1] - I[1]) - r; // >0 なら切り落とす
    const out = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      if (f(p) <= 1e-12) out.push(p);
      if (f(p) * f(q) < -1e-18) { const t = f(p) / (f(p) - f(q)); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
    });
    poly = out;
  }
  chk('問6', poly.length === 6 ? area(poly) : -1, 47 * Math.sqrt(5) / 6, 1e-9);
}

// 問7: 10! 通りの列を，条件を破った所で打ち切りながら総当たり
{
  let count = 0;
  (function rec(k, used, mn, mx) {
    if (k === 10) { count++; return; }
    for (let v = 1; v <= 10; v++) {
      if (used >> v & 1) continue;
      const a = Math.min(mn, v), b = Math.max(mx, v);
      if (b - a <= k + 1) rec(k + 1, used | 1 << v, a, b);
    }
  })(0, 0, 99, -99);
  chk('問7', count, 31520);
}

// 問8: 乱数の出発点から，和を保って 2 数ずつ最適化する（1 変数は区間を細かく調べる）
{
  let seed = 1, best = -1e9;
  const rnd = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  for (let trial = 0; trial < 300; trial++) {
    const x = Array(10).fill(0);
    for (let it = 0; it < 100; it++) {
      const i = Math.floor(rnd() * 10), j = (i + 1 + Math.floor(rnd() * 9)) % 10;
      const t = rnd() * 2;
      const hi = Math.min(2 - x[i], t);
      const lo = Math.max(x[j] - 2, -t);
      const d = lo + rnd() * (hi - lo);
      x[i] += d; x[j] -= d;
    }
    for (let sweep = 0; sweep < 60; sweep++) {
      let moved = false;
      for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) {
        const s = x[i] + x[j], f = a => a ** 3 + (s - a) ** 3;
        // x[i]=a, x[j]=s-a, どちらも 2 以下。最大は端点か a=s/2
        let a = x[i];
        for (const c of [s - 2, 2, s / 2]) if (c <= 2 + 1e-12 && s - c <= 2 + 1e-12 && f(c) > f(a) + 1e-12) a = c;
        if (a !== x[i]) { x[i] = a; x[j] = s - a; moved = true; }
      }
      if (!moved) break;
    }
    if (x.some(v => v > 2 + 1e-9) || Math.abs(x.reduce((s, v) => s + v, 0)) > 1e-9) { bad++; console.log('問8: constraint'); break; }
    best = Math.max(best, x.reduce((s, v) => s + v ** 3, 0));
  }
  chk('問8', best, 960 / 49, 1e-6);
}

// 問9: 4 個目の球の中心と半径をニュートン法で求める
{
  const s3 = Math.sqrt(3), H = 15, R = H / s3; // 側面: sqrt(3)ρ + z = H
  const balls = [0, 1, 2].map(k => { const th = 2 * Math.PI * k / 3; return [2 * s3 * Math.cos(th), 2 * s3 * Math.sin(th), 3]; });
  const coneDist = P => (H - P[2] - s3 * Math.hypot(P[0], P[1])) / 2;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(coneDist(balls[i]) - 3) > 1e-9) { bad++; console.log('問9: ball not tangent to cone'); }
    for (let j = i + 1; j < 3; j++) if (Math.abs(d2(balls[i], balls[j]) - 36) > 1e-9) { bad++; console.log('問9: balls not tangent'); }
  }
  const F = v => { const P = v.slice(0, 3), t = v[3]; return [...balls.map(b => Math.sqrt(d2(P, b)) - 3 - t), coneDist(P) - t]; };
  let v = [0.05, -0.03, 9, 2];
  for (let it = 0; it < 60; it++) {
    const f = F(v), h = 1e-7;
    const J = f.map((_, i) => [0, 0, 0, 0, -f[i]]);
    for (let j = 0; j < 4; j++) {
      const w = v.slice(); w[j] += h;
      const u = v.slice(); u[j] -= h;
      const a = F(w), b = F(u);
      for (let i = 0; i < 4; i++) J[i][j] = (a[i] - b[i]) / (2 * h);
    }
    for (let c = 0; c < 4; c++) {
      let p = c;
      for (let r = c + 1; r < 4; r++) if (Math.abs(J[r][c]) > Math.abs(J[p][c])) p = r;
      [J[c], J[p]] = [J[p], J[c]];
      for (let r = 0; r < 4; r++) if (r !== c) { const m = J[r][c] / J[c][c]; for (let k = c; k < 5; k++) J[r][k] -= m * J[c][k]; }
    }
    v = v.map((x, i) => x + J[i][4] / J[i][i]);
  }
  const P = v.slice(0, 3);
  const [a, b, c] = [balls[0], balls[1], balls[2]].map(q => q.map((x, i) => x - P[i]));
  const det = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  if (!(v[3] > 0 && v[3] < 9 && v[2] - v[3] > 0 && R > 0)) { bad++; console.log('問9: bad solution', v); }
  chk('問9', Math.abs(det) / 6, 24 * Math.sqrt(6) - 18 * Math.sqrt(3), 1e-7);
}

// 問10: 1024 通りの硬貨の出方をすべてたどる
{
  let s = 0;
  for (let m = 0; m < 1024; m++) {
    let p = 0;
    const seen = new Set([0]);
    for (let i = 0; i < 10; i++) { p += m >> i & 1 ? 1 : -1; seen.add(p); }
    s += seen.size;
  }
  chk('問10', s / 1024, 1323 / 256, 1e-12);
}

// 問11
{
  let S = 0, t = 0;
  for (let n = 1; n <= 1000; n++) {
    let r = 0;
    while ((r + 1) * (r + 1) <= n) r++;
    S += r;
    if (S % n === 0) t += n;
  }
  chk('問11', t, 1616);
}

// 問12: 3 次方程式の根を二分法で求める
{
  const f = x => x ** 3 - 6 * x * x + 3 * x + 1;
  const roots = [];
  for (let i = -1000; i < 1000; i++) {
    let lo = i / 100 + 0.0001234, hi = lo + 0.01;
    if ((f(lo) < 0) === (f(hi) < 0)) continue;
    const neg = f(lo) < 0;
    for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if ((f(m) < 0) === neg) lo = m; else hi = m; }
    roots.push(lo);
  }
  if (roots.length !== 3) { bad++; console.log('問12: roots', roots.length); }
  chk('問12', roots.reduce((s, x) => s + Math.cbrt(x), 0) ** 3, 9, 1e-9);
}

console.log(bad ? `NG ${bad}` : 'ALL OK');
