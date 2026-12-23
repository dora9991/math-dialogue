// jr23 の答えの独立検算
const path = require('path');
let data = null;
global.GK = { reg: (o) => { data = o; } };
require(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr23.js'));
const items = data.blocks[0].items;
let allOk = true;
function report(k, computed, expected, str, ok) {
  const good = ok && items[k - 1].a === str;
  if (!good) allOk = false;
  console.log(`問${k}: ${computed} / ${expected} ${good ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const near = (x, y, e) => Math.abs(x - y) < (e || 1e-9);
const angleAt = (P, Q, R) => {
  const u = [Q[0] - P[0], Q[1] - P[1]], v = [R[0] - P[0], R[1] - P[1]];
  return Math.atan2(Math.abs(u[0] * v[1] - u[1] * v[0]), u[0] * v[0] + u[1] * v[1]);
};
// 区間内の符号変化をすべて二分法で拾う
function roots(f, lo, hi, steps) {
  const res = []; const h = (hi - lo) / steps;
  for (let i = 0; i < steps; i++) {
    let a = lo + i * h, b = a + h; const fa = f(a), fb = f(b);
    if (!(fa * fb < 0)) continue;
    for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (f(m) * fa > 0) a = m; else b = m; }
    if (Math.abs(f(a)) < 1e-6) res.push(a);
  }
  return res;
}

// 問2: n-d >= n/2 なので n <= 4020 で十分（余裕をみて 10000 まで）
{
  const res = [];
  for (let n = 2; n <= 10000; n++) {
    let d = 1;
    for (let k = n - 1; k > 1; k--) if (n % k === 0) { d = k; break; }
    if (n - d === 2010) res.push(n);
  }
  const s = '2011,2077,3015,4020';
  report(2, res.join(), s, '$2011,\\ 2077,\\ 3015,\\ 4020$', res.join() === s);
}
// 問3: 鋭角 t で AC=c cos t, BC=c sin t とおき，AE:BD=8:9 を解く
{
  const r = roots((t) => 9 * (1 - Math.sin(t)) - 8 * (1 - Math.cos(t)), 1e-6, Math.PI / 2 - 1e-6, 2000);
  const c = 8 / (1 - Math.sin(r[0]));
  report(3, c, 29, '$29$', r.length === 1 && near(c, 29, 1e-7) && near(c * (1 - Math.cos(r[0])), 9, 1e-7));
}
// 問4
{
  const f = (x) => x * x + (81 * x * x) / (x + 9) ** 2 - 40;
  const r = [...roots(f, -200, -9.000001, 200000), ...roots(f, -8.999999, 200, 200000)];
  const e = [1 - Math.sqrt(19), 1 + Math.sqrt(19)];
  report(4, r.map((v) => v.toFixed(6)).join(), '1±sqrt19', '$1\\pm\\sqrt{19}$', r.length === 2 && near(r[0], e[0], 1e-7) && near(r[1], e[1], 1e-7));
}
// 問6
{
  let cnt = 0;
  for (let code = 0; code < 3 ** 9; code++) {
    let x = code; const s = [[], [], []];
    for (let i = 1; i <= 9; i++) { s[x % 3].push(i); x = Math.floor(x / 3); }
    if (s.some((t) => t.length < 2)) continue;
    const mn = s.map((t) => t[0]), mx = s.map((t) => t[t.length - 1]);
    if (mn[0] < mn[1] && mn[1] < mn[2] && mx[0] < mx[1] && mx[1] < mx[2]) cnt++;
  }
  report(6, cnt, 418, '$418$ 通り', cnt === 418);
}
// 問9
{
  let c = 1n, cnt = 0;
  for (let k = 0n; k <= 2026n; k++) {
    if (c % 4n !== 0n) cnt++;
    c = (c * (2026n - k)) / (k + 1n);
  }
  report(9, cnt, 640, '$640$ 個', cnt === 640);
}
// 問10
{
  let S = 0, cnt = 0;
  for (let n = 1; n <= 200; n++) {
    for (let a = 1; a < n; a++) if (gcd(a, n) === 1) S += a;
    if (S % 2 === 1) cnt++;
  }
  report(10, cnt, 97, '$97$ 個', cnt === 97);
}
// 問11: さいころ 24 通りの向きで全数え上げ
{
  // 面の順: +x,-x,+y,-y,+z,-z
  const rotX = (d) => [d[0], d[1], d[5], d[4], d[2], d[3]];
  const rotZ = (d) => [d[3], d[2], d[0], d[1], d[4], d[5]];
  const seen = new Map(); const queue = [[1, 6, 2, 5, 3, 4]];
  while (queue.length) {
    const d = queue.pop(); const key = d.join('');
    if (seen.has(key)) continue;
    seen.set(key, d); queue.push(rotX(d), rotZ(d));
  }
  const dice = [...seen.values()];
  function count(H) {
    const pos = [];
    for (let z = 0; z < H; z++) for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) pos.push([x, y, z]);
    const grid = new Array(4 * H); let total = 0;
    (function rec(i) {
      if (i === 4 * H) { total++; return; }
      const [x, y, z] = pos[i];
      for (const d of dice) {
        if (x === 1 && grid[i - 1][0] !== d[1]) continue;
        if (y === 1 && grid[i - 2][2] !== d[3]) continue;
        if (z > 0 && grid[i - 4][4] !== d[5]) continue;
        grid[i] = d; rec(i + 1);
      }
    })(0);
    return total;
  }
  const c2 = count(2), c5 = count(5);
  report(11, c5, 27648, '$27648$ 通り', dice.length === 24 && c2 === 768 && c5 === 27648);
}
// 問12: x=tan α 等（鋭角三角形の角）とおき，条件を確かめながら数値的に最大化
{
  const val = (a, b) => {
    const g = Math.PI - a - b;
    if (!(a > 0 && b > 0 && g > 0 && a < Math.PI / 2 && b < Math.PI / 2 && g < Math.PI / 2)) return -Infinity;
    const x = Math.tan(a), y = Math.tan(b), z = Math.tan(g);
    return 15 / Math.hypot(1, x) + 12 / Math.hypot(1, y) + 10 / Math.hypot(1, z);
  };
  let a = 1, b = 1, h = 0.3, ok = true;
  while (h > 1e-9) {
    let moved = false;
    for (let i = 0; i < 16; i++) {
      const na = a + h * Math.cos((i * Math.PI) / 8), nb = b + h * Math.sin((i * Math.PI) / 8);
      if (val(na, nb) > val(a, b) + 1e-14) { a = na; b = nb; moved = true; }
    }
    if (!moved) h /= 2;
  }
  // 正の x,y を広く取り z を条件から決めても超えない
  for (let i = 1; i <= 600; i++) for (let j = 1; j <= 600; j++) {
    const x = Math.tan((i * Math.PI) / 1202), y = Math.tan((j * Math.PI) / 1202);
    if (x * y <= 1) continue;
    const z = (x + y) / (x * y - 1);
    if (15 / Math.hypot(1, x) + 12 / Math.hypot(1, y) + 10 / Math.hypot(1, z) > 77 / 4 + 1e-9) ok = false;
  }
  report(12, val(a, b), 77 / 4, '$\\frac{77}{4}$', ok && near(val(a, b), 77 / 4, 1e-7));
}
// 問1
{
  const got = (function () {
    let c = 0; for (let n = 2; n <= 1000; n++) { let m = n, s = 0; for (let p = 2; m > 1; p++) if (m % p === 0) { s += p; while (m % p === 0) m /= p; } if (s === 10) c++; } return c; })();
  report(1, got, 25, '$25$ 個', Math.abs(got - 25) < 1e-9);
}
// 問5
{
  const got = (function () {
    const f = b => { const c = 9, a = 10, x = (c * c + a * a - b * b) / (2 * a), y = Math.sqrt(c * c - x * x), k = (x * x + y * y - a * x) / (2 * y), R = Math.hypot(a / 2, k), t = y / (R + y - k);
      return { t, D: x + (a / 2 - x) * t, x, y }; };
    const sols = []; let p = f(1.001).t - 5 / 9; for (let i = 1; i <= 20000; i++) { const b = 1.001 + 17.99 * i / 20000, q = f(b).t - 5 / 9;
      if (p * q <= 0) { let lo = b - 17.99 / 20000, hi = b; for (let j = 0; j < 60; j++) { const m = (lo + hi) / 2; if ((f(lo).t - 5 / 9) * (f(m).t - 5 / 9) <= 0) hi = m; else lo = m; } sols.push(lo); } p = q; }
    if (sols.length !== 1 || Math.abs(sols[0] - 6) > 1e-8) return NaN; const s = f(sols[0]); return Math.round(Math.hypot(s.D - s.x, s.y) * 1e9) / 1e9 === Math.round(Math.sqrt(30) * 1e9) / 1e9 ? Math.sqrt(30) : NaN; })();
  report(5, got, Math.sqrt(30), '$\\sqrt{30}$', Math.abs(got - Math.sqrt(30)) < 1e-9);
}
// 問7
{
  const got = (function () {
    let n = 0; const rec = (x, y, side, k) => { if (x === 7 && y === 7) { if (k === 2) n++; return; }
      for (const [dx, dy] of [[1, 0], [0, 1]]) { const X = x + dx, Y = y + dy; if (X > 7 || Y > 7) continue; const s = Math.sign(Y - X); rec(X, Y, s || side, k + (s && side && s !== side ? 1 : 0)); } };
    rec(0, 0, 0, 0); return n; })();
  report(7, got, 858, '$858$ 本', Math.abs(got - 858) < 1e-9);
}
// 問8
{
  const got = (function () {
    // unknowns: M = (0,0), B = (-a,0), C = (a,0), A = (p,q); H = (p, (a*a - p*p)/q)
    const F = ([a, p, q]) => { const hy = (a * a - p * p) / q, k = (p * p + q * q - a * a) / (2 * q), R2 = a * a + k * k, m = Math.hypot(p, hy), ux = p / m, uy = hy / m, t = uy * k + Math.sqrt(uy * uy * k * k + R2 - k * k);
      return [m - 4, t - m - 5, q - hy - 10]; };
    let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647; const areas = [];
    for (let it = 0; it < 400; it++) { let v = [3 + 12 * rnd(), -8 + 16 * rnd(), 5 + 15 * rnd()];
      for (let s = 0; s < 60; s++) { const r = F(v); const J = [0, 1, 2].map(j => { const w = [...v]; w[j] += 1e-7; return F(w).map((x, i) => (x - r[i]) / 1e-7); });
        const M = [0, 1, 2].map(i => [J[0][i], J[1][i], J[2][i], -r[i]]); for (let c = 0; c < 3; c++) { let piv = c; for (let i = c + 1; i < 3; i++) if (Math.abs(M[i][c]) > Math.abs(M[piv][c])) piv = i; [M[c], M[piv]] = [M[piv], M[c]];
          for (let i = 0; i < 3; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let j = c; j < 4; j++) M[i][j] -= f * M[c][j]; } }
        v = v.map((x, i) => x + M[i][3] / M[i][i]); if (!v.every(Number.isFinite)) break; }
      const [a, p, q] = v; if (v.every(Number.isFinite) && a > 0 && q > 0 && Math.abs(p) < a && p * p + q * q > a * a && F(v).every(x => Math.abs(x) < 1e-8)) areas.push(a * q); }
    return areas.length && areas.every(x => Math.abs(x - 72) < 1e-6) ? 72 : NaN; })();
  report(8, got, 72, '$72$', Math.abs(got - 72) < 1e-9);
}
// replaced items: the answers written in the problem file must be the ones checked here
{
  const fs = require('fs'), path = require('path'); const found = {};
  new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jr23.js'), 'utf8'))({ reg: o => o.blocks.forEach(b => (b.items || []).forEach(it => { found[it.no] = it.a; })) });
  const expect = {
    '問1': '$25$ 個',
    '問5': '$\\sqrt{30}$',
    '問7': '$858$ 本',
    '問8': '$72$',
  };
  for (const no in expect) if (found[no] !== expect[no]) { console.log(`${no}: answer in file ${found[no]} / ${expect[no]} NG`); process.exitCode = 1; }
}
console.log(allOk && items.length === 12 ? 'ALL OK' : 'NG');
