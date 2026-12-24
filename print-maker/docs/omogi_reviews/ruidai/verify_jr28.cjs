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

// 問4: (n-1)! を整数のまま計算して n^2 で割れるか調べる
{
  let c = 0, f = 1n;
  for (let n = 2; n <= 100; n++) { f *= BigInt(n - 1); if (f % BigInt(n * n) !== 0n) c++; }
  chk('問4', c, 42);
}


// 問5
{
  let s = 0;
  for (let m = 0; m < 1024; m++) for (const run of m.toString(2).padStart(10, '0').split('0')) s += run.length ** 2;
  chk('問5', s, 13314);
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

// 問6
{
  const got = (function () {
    const x = (64 + 100 - 144) / 20, A = [x, Math.sqrt(64 - x * x)], B = [0, 0], C3 = [10, 0];
    const ang = (P, Q) => { const u = [P[0] - A[0], P[1] - A[1]], v = [Q[0] - A[0], Q[1] - A[1]]; return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]); };
    const target = ang(B, [2, 0]); let lo = 0, hi = 10; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (ang(C3, [m, 0]) > target) lo = m; else hi = m; }
    return Math.round(lo * 1e9) / 1e9; })();
  chk('問6', got, 32 / 5, 1e-8);
}
// 問8
{
  const got = (function () {
    const W = (i, j) => { const d = Math.min((i - j + 12) % 12, (j - i + 12) % 12); return d >= 1 && d <= 3 ? 1 : 0; };
    let best = 0; for (let m = 1; m < 4096; m++) { const S = []; for (let i = 0; i < 12; i++) if ((m >> i) & 1) S.push(i); const k = S.length;
      // stationary point on the face: sum_j W x_j = lambda, sum x = 12
      const M = S.map(i => [...S.map(j => W(i, j)), -1, 0]); M.push([...S.map(() => 1), 0, 12]); let ok = true;
      for (let c = 0; c <= k; c++) { let p = c; for (let i = c + 1; i <= k; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < 1e-9) { ok = false; break; } [M[c], M[p]] = [M[p], M[c]];
        for (let i = 0; i <= k; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let j = c; j <= k + 1; j++) M[i][j] -= f * M[c][j]; } }
      if (!ok) continue; const x = S.map((_, i) => M[i][k + 1] / M[i][i]); if (x.some(v => v < -1e-9)) continue;
      let val = 0; for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) val += W(S[i], S[j]) * x[i] * x[j]; best = Math.max(best, val); }
    return Math.round(best * 1e8) / 1e8; })();
  chk('問8', got, 54, 1e-9);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr28.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問4': '$42$ 個',
    '問6': '$\\frac{32}{5}$',
    '問8': '$54$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(bad ? `NG ${bad}` : 'ALL OK');
