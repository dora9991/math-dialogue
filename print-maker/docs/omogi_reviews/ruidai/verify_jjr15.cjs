// Independent check of jjr15 answers: node docs/omogi_reviews/ruidai/verify_jjr15.cjs
const fs = require('fs');
const path = require('path');
let set;
new Function('GK', fs.readFileSync(path.join(__dirname, '../../../src/tpl_x/x_omogi_jjr15.js'), 'utf8'))({ reg: (s) => { set = s; } });
const items = set.blocks[0].items;
let allOk = items.length === 12;
function check(k, computed, expected, tex) {
  const ok = Math.abs(computed - expected) < 1e-8 && items[k - 1].a === tex;
  if (!ok) allOk = false;
  console.log(`問${k}: ${computed} / ${items[k - 1].a} ${ok ? 'OK' : 'NG'}`);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// 1
{
  let c = 0;
  for (let h = 0; h < 24; h++) for (let m = 0; m < 60; m++) {
    const s = String(h).padStart(2, '0') + String(m).padStart(2, '0');
    if (Number(s) % 11 === 0) c++;
  }
  check(1, c, 131, '$131$ 回');
}
// 2
{
  let s = 0;
  for (let n = 1; n <= 100000; n++) if (n * 72 / gcd(n, 72) === 360) s += n;
  check(2, s, 975, '$975$');
}
// 3: on [n, n+1) the only candidate is sqrt(n^2+100)
{
  let best = null;
  for (let n = 0; n <= 1000 && best === null; n++) {
    const x = Math.sqrt(n * n + 100);
    if (Math.floor(x) === n) best = x;
  }
  check(3, best, 10 * Math.sqrt(26), '$10\\sqrt{26}$');
}
// 4: shoelace
{
  const P = (i) => [6 * Math.cos((i - 1) * Math.PI / 6), 6 * Math.sin((i - 1) * Math.PI / 6)];
  const q = [1, 3, 6, 10].map(P);
  let s = 0;
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; s += a[0] * b[1] - a[1] * b[0]; }
  check(4, Math.abs(s) / 2, 36 + 18 * Math.sqrt(3), '$36+18\\sqrt{3}$');
}
// 5
{
  let c = 0;
  const l = (a, b) => a * b / gcd(a, b);
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) if (l(l(a, b), d) === 12) c++;
  check(5, c / 216, 7 / 36, '$\\frac{7}{36}$');
}
// 6: coordinates; bisect on AB so that BC = 13, then confirm the touch point
{
  const C = (c) => { const b = c + 3; return [b * 0.5, b * Math.sqrt(3) / 2]; };
  const bc = (c) => Math.hypot(C(c)[0] - c, C(c)[1]);
  let lo = 5.0001, hi = 100;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (bc(m) < 13) lo = m; else hi = m; }
  const c = lo, b = c + 3, a = bc(c);
  const BD = (a + c - b) / 2;
  const area = c * C(c)[1] / 2;
  check(6, Math.abs(BD - 5) < 1e-9 ? area : NaN, 40 * Math.sqrt(3), '$40\\sqrt{3}$');
}
// 7: count divisors directly
{
  const d = (x) => {
    let c = 0;
    for (let i = 1; i * i <= x; i++) if (x % i === 0) c += i * i === x ? 1 : 2;
    return c;
  };
  let cnt = 0, n = 0;
  while (cnt < 20) {
    n++;
    if (d(2 * n) - d(n) === 4 && d(3 * n) - d(n) === 6) cnt++;
  }
  check(7, n, 876, '$876$');
}
// 8: half-spaces of the bisector planes, vertex enumeration, face areas
{
  const H = []; // n . p <= d
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const O = [4, 4, 4];
  for (let m = 0; m < 8; m++) {
    const V = [(m & 1) * 8, ((m >> 1) & 1) * 8, ((m >> 2) & 1) * 8];
    // |p-O|^2 <= |p-V|^2
    H.push({ n: sub(V, O).map((v) => 2 * v), d: dot(V, V) - dot(O, O) });
  }
  for (let i = 0; i < 3; i++) {
    const e = [0, 0, 0]; e[i] = 1;
    H.push({ n: e, d: 8 }); H.push({ n: e.map((v) => -v), d: 0 });
  }
  const verts = [];
  for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) for (let k = j + 1; k < H.length; k++) {
    const det = dot(H[i].n, cross(H[j].n, H[k].n));
    if (Math.abs(det) < 1e-9) continue;
    const a = cross(H[j].n, H[k].n), b = cross(H[k].n, H[i].n), c = cross(H[i].n, H[j].n);
    const p = [0, 1, 2].map((t) => (H[i].d * a[t] + H[j].d * b[t] + H[k].d * c[t]) / det);
    if (H.every((h) => dot(h.n, p) <= h.d + 1e-7) && !verts.some((q) => Math.hypot(...sub(p, q)) < 1e-6)) verts.push(p);
  }
  let area = 0;
  for (const h of H) {
    const f = verts.filter((p) => Math.abs(dot(h.n, p) - h.d) < 1e-7);
    if (f.length < 3) continue;
    const c = [0, 1, 2].map((t) => f.reduce((s, p) => s + p[t], 0) / f.length);
    const u = sub(f[0], c), nl = Math.hypot(...h.n), n = h.n.map((v) => v / nl), w = cross(n, u);
    f.sort((p, q) => Math.atan2(dot(sub(p, c), w), dot(sub(p, c), u)) - Math.atan2(dot(sub(q, c), w), dot(sub(q, c), u)));
    let s = [0, 0, 0];
    for (let i = 0; i < f.length; i++) { const x = cross(sub(f[i], c), sub(f[(i + 1) % f.length], c)); s = s.map((v, t) => v + x[t]); }
    area += Math.abs(dot(s, n)) / 2;
  }
  check(8, verts.length === 24 ? area : NaN, 48 + 96 * Math.sqrt(3), '$48+96\\sqrt{3}$');
}
// 9: all split sizes
{
  const f = [0, 0];
  for (let n = 2; n <= 100; n++) {
    let m = 0;
    for (let a = 1; a < n; a++) m = Math.max(m, f[a] + f[n - a] + Math.min(a, n - a));
    f[n] = m;
  }
  check(9, f[100], 316, '$316$');
}
// 10: all 2^16 choices of the two moves of each piece
{
  let good = 0;
  for (let m = 0; m < 1 << 16; m++) {
    let used = 0, ok = true;
    for (let i = 0; i < 8 && ok; i++) {
      const p = (i + ((m >> (2 * i)) & 1 ? 1 : 7) + ((m >> (2 * i + 1)) & 1 ? 1 : 7)) % 8;
      if ((used >> p) & 1) ok = false;
      used |= 1 << p;
    }
    if (ok) good++;
  }
  check(10, good / 65536, 81 / 4096, '$\\frac{81}{4096}$');
}
// 11
{
  let a = 9;
  for (let n = 2; n <= 500; n++) a += gcd(n, a);
  check(11, a, 1070, '$1070$');
}
// 12: each of 11 weights used 0,1,2 times
{
  let c = 0;
  const go = (i, sum) => {
    if (i === 11) { if (sum === 2025) c++; return; }
    for (let t = 0; t <= 2; t++) go(i + 1, sum + t * (1 << i));
  };
  go(0, 0);
  check(12, c, 33, '$33$ 通り');
}
console.log(allOk ? 'ALL OK' : 'NG');
