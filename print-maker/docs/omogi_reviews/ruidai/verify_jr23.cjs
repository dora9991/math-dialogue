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

// 問1
{
  let cnt = 0, p = 1;
  for (let n = 1; n <= 1000; n++) { p = (p * 2) % 35; if ((n * p + 1) % 35 === 0) cnt++; }
  report(1, cnt, 27, '$27$ 個', cnt === 27);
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
// 問5: ∠A を動かして ∠BAM = 2∠CAM となる三角形を作る
{
  const make = (t) => {
    const A = [0, 0], B = [6, 0], C = [9 * Math.cos(t), 9 * Math.sin(t)];
    const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
    return { d: angleAt(A, B, M) - 2 * angleAt(A, C, M), am: Math.hypot(M[0], M[1]) };
  };
  const r = roots((t) => make(t).d, 0.01, Math.PI - 0.01, 3000);
  const am = make(r[0]).am;
  report(5, am, 15 / 4, '$\\frac{15}{4}$', r.length === 1 && near(am, 15 / 4, 1e-7));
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
// 問7: 2^15 通りを全部調べる
{
  const E = [];
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) E.push([a, b]);
  let best = 0, cnt = 0;
  for (let m = 0; m < 1 << 15; m++) {
    const w = Array.from({ length: 6 }, () => new Array(6).fill(false));
    E.forEach(([a, b], i) => { if ((m >> i) & 1) w[a][b] = true; else w[b][a] = true; });
    let c = 0;
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let d = b + 1; d < 6; d++)
      if ((w[a][b] && w[b][d] && w[d][a]) || (w[b][a] && w[d][b] && w[a][d])) c++;
    if (c > best) { best = c; cnt = 0; }
    if (c === best) cnt++;
  }
  report(7, cnt, 2640, '$2640$ 通り', best === 8 && cnt === 2640);
}
// 問8: BC を動かし，座標で内心 I・外心 O を作って ∠AIO=90° を解く
{
  const make = (a) => {
    const c = 9, b = 11;
    const x = (c * c + b * b - a * a) / (2 * c), y = Math.sqrt(b * b - x * x);
    const A = [0, 0], B = [c, 0], C = [x, y];
    const I = [0, 1].map((k) => (a * A[k] + b * B[k] + c * C[k]) / (a + b + c));
    const O = [c / 2, (b * b - x * c) / (2 * y)];
    return { d: (A[0] - I[0]) * (O[0] - I[0]) + (A[1] - I[1]) * (O[1] - I[1]), area: (c * y) / 2 };
  };
  const r = roots((a) => make(a).d, 2.001, 19.999, 20000);
  const S = make(r[0]).area, e = 30 * Math.SQRT2;
  report(8, S, e, '$30\\sqrt{2}$', r.length === 1 && near(r[0], 10, 1e-7) && near(S, e, 1e-6));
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
console.log(allOk && items.length === 12 ? 'ALL OK' : 'NG');
