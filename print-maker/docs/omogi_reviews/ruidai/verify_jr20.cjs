// Independent checks for jr20 (node docs/omogi_reviews/ruidai/verify_jr20.cjs)
let allOk = true;
const report = (k, got, exp, ok) => {
  if (ok === undefined) ok = String(got) === String(exp);
  if (!ok) allOk = false;
  console.log(`問${k}: ${got} / ${exp} ${ok ? 'OK' : 'NG'}`);
};
const close = (a, b, e = 1e-8) => Math.abs(a - b) < e;
const perms = (arr, fn) => {
  const a = arr.slice();
  const rec = k => {
    if (k === a.length) { fn(a); return; }
    for (let i = k; i < a.length; i++) { [a[k], a[i]] = [a[i], a[k]]; rec(k + 1); [a[k], a[i]] = [a[i], a[k]]; }
  };
  rec(0);
};
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const digitSum = n => String(n).split('').reduce((a, c) => a + +c, 0);
const rad = d => d * Math.PI / 180;
const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
const len = v => Math.hypot(v[0], v[1]);
const angle = (P, Q, R) => { const u = sub(Q, P), v = sub(R, P); return Math.acos((u[0] * v[0] + u[1] * v[1]) / len(u) / len(v)) * 180 / Math.PI; };
const cross = (O, P, Q) => (P[0] - O[0]) * (Q[1] - O[1]) - (P[1] - O[1]) * (Q[0] - O[0]);
const meet = (P, r, Q, s) => { // both intersection points of two circles
  const d = len(sub(Q, P)), a = (r * r - s * s + d * d) / (2 * d), h = Math.sqrt(r * r - a * a);
  const u = [(Q[0] - P[0]) / d, (Q[1] - P[1]) / d], m = [P[0] + a * u[0], P[1] + a * u[1]];
  return [[m[0] - h * u[1], m[1] + h * u[0]], [m[0] + h * u[1], m[1] - h * u[0]]];
};

{ // 1
  let c = 0;
  for (let n = 100000; n <= 999999; n++) {
    const d = String(n).split('').map(Number);
    if (d.includes(0) || new Set(d).size !== 6) continue;
    if (d[0] + d[5] === 10 && d[1] + d[4] === 10 && d[2] + d[3] === 10) c++;
  }
  report(1, c, 192);
}
{ // 2
  let tot = 0, cnt = 0;
  perms([1, 2, 3, 4, 5, 6, 7, 8, 9], a => {
    cnt++;
    for (let i = 0; i < 9; i++) if ((i === 0 || a[i] > a[i - 1]) && (i === 8 || a[i] > a[i + 1])) tot += a[i];
  });
  report(2, `${tot}/${cnt}`, '145/6', tot * 6 === cnt * 145);
}
{ // 3
  let mx = 0;
  for (let a = 1; a <= 1500; a++) for (let b = 1; b <= 1500; b++) if (gcd(a, b) === 1) mx = Math.max(mx, gcd(a * a + 23 * b * b, 23 * a * a + b * b));
  report(3, mx, 48);
}
{ // 4: chord AB of length 13 on the line y = h; find all points P with |OP| = 9 or 13
  const h = Math.sqrt(121 - 6.5 * 6.5), A = -6.5, vals = new Set();
  for (const op of [11 - 2, 11 + 2]) {
    const x = Math.sqrt(op * op - h * h);
    for (const px of [x, -x]) vals.add(Math.round(Math.abs(px - A) * 1e8) / 1e8);
  }
  const s = [...vals].sort((a, b) => a - b).join(',');
  report(4, s, '3,5,8,16');
}
{ // 5
  const n = 140;
  let c = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const x = j - i, y = k - j, z = n - k + i;
    if (x === 2 * y || x === 2 * z || y === 2 * x || y === 2 * z || z === 2 * x || z === 2 * y) c++;
  }
  report(5, c, 12320);
}
{ // 6
  let c = 0;
  for (let m = 0; m < 1 << 20; m++) if ((m & (m >> 3)) === 0) c++;
  report(6, c, 24276);
}
{ // 7
  let best = 0;
  for (let n = 1; n <= 3000; n++) {
    let a = n, ok = true;
    for (let k = 2; k <= 400; k++) { a = Math.ceil(a / k) * k; if (k >= 300 && a !== 15 * k) { ok = false; break; } }
    if (ok) best = n;
  }
  report(7, best, 206);
}
{ // 8: A at origin, AB = 3t, AD = 5t with angle 120; unknown t, C found by the distances to A and B
  const solve = t => {
    const A = [0, 0], B = [3 * t, 0], D = [5 * t * Math.cos(rad(120)), 5 * t * Math.sin(rad(120))];
    const C = meet(A, 15, B, 24).find(p => p[1] > 0);
    return { A, B, D, C };
  };
  const roots = [];
  let prev = null;
  for (let t = 3.01; t < 12.99; t += 0.001) {
    const { C, D } = solve(t);
    const v = len(sub(C, D)) - 25;
    if (prev !== null && Number.isFinite(v) && Number.isFinite(prev) && (v < 0) !== (prev < 0)) {
      let lo = t - 0.001, hi = t;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, s = solve(m), w = len(sub(s.C, s.D)) - 25; if ((w < 0) === (prev < 0)) lo = m; else hi = m; }
      roots.push(lo);
    }
    prev = v;
  }
  const inside = roots.filter(t => { const { A, B, D, C } = solve(t); return cross(A, B, C) > 0 && cross(B, D, C) > 0 && cross(D, A, C) > 0; });
  const areas = inside.map(t => 15 * t * t * Math.sin(rad(120)) / 2);
  const e = 735 * Math.sqrt(3) / 4;
  report(8, `${areas.join(',')} (all t: ${roots.map(x => x.toFixed(4))})`, e, areas.length === 1 && close(areas[0], e, 1e-6));
}
{ // 9
  let c = 0;
  const left = [5, 4, 4];
  const rec = (k, inv, placed) => {
    if (k === 13) { if (inv % 2 === 0) c++; return; }
    for (let x = 0; x < 3; x++) if (left[x]) {
      let add = 0; for (let y = x + 1; y < 3; y++) add += placed[y];
      left[x]--; placed[x]++; rec(k + 1, inv + add, placed); left[x]++; placed[x]--;
    }
  };
  rec(0, 0, [0, 0, 0]);
  report(9, c, 45090);
}
{ // 10: trailing zeros do not change the digit sum, so n = a*10^p + b (p up to 60, BigInt)
  let mx = 0;
  for (let p = 1; p <= 60; p++) for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) {
    if (a === b) continue;
    const n = BigInt(a) * 10n ** BigInt(p) + BigInt(b);
    mx = Math.max(mx, digitSum(n ** 3n));
  }
  report(10, mx, 63);
}
{ // 11: B=(0,0), D=(1,0), A above, C below with BC:CD = AB:AD and angle BCD = 38
  const sn = x => Math.sin(rad(x));
  const AB = sn(180 - 74 - 61) / sn(74), AD = sn(61) / sn(74);
  const B = [0, 0], D = [1, 0], A = [AB * Math.cos(rad(61)), AB * Math.sin(rad(61))];
  const k = AB / AD, CD = 1 / Math.sqrt(k * k + 1 - 2 * k * Math.cos(rad(38)));
  const C = meet(B, k * CD, D, CD).find(p => p[1] < 0);
  const got = angle(C, A, D);
  const convex = [cross(A, B, C), cross(B, C, D), cross(C, D, A), cross(D, A, B)];
  const ok = close(len(sub(A, B)) * len(sub(C, D)), len(sub(A, D)) * len(sub(B, C))) && close(angle(A, B, D), 74) && close(angle(C, B, D), 38) && close(angle(B, A, D), 61)
    && (convex.every(v => v > 0) || convex.every(v => v < 0));
  report(11, got, 27, ok && close(got, 27));
}
{ // 12: every 2-regular graph on 22 people is a disjoint union of cycles of length >= 3
  const count = parts => {
    const adj = []; let s = 0;
    for (const m of parts) { for (let i = 0; i < m; i++) adj[s + i] = (1 << (s + (i + 1) % m)) | (1 << (s + (i + m - 1) % m)); s += m; }
    let c = 0;
    const rec = (i, chosen, excluded) => {
      if (i === s) {
        for (let v = 0; v < s; v++) if (!(chosen >> v & 1) && !(adj[v] & chosen)) return;
        c++; return;
      }
      if (!(adj[i] & chosen)) rec(i + 1, chosen | (1 << i), excluded);
      // prune: if i is left out, it must still be able to get a chosen neighbour
      if ((adj[i] & chosen) || (adj[i] >> (i + 1))) rec(i + 1, chosen, excluded | (1 << i));
    };
    rec(0, 0, 0);
    return c;
  };
  let best = 0, arg;
  const part = (rem, min, parts) => {
    if (!rem) { const v = count(parts); if (v > best) { best = v; arg = parts.join('+'); } return; }
    for (let m = min; m <= rem; m++) part(rem - m, m, [...parts, m]);
  };
  part(22, 3, []);
  report(12, `${best} (${arg})`, 2025, best === 2025);
}
console.log(allOk ? 'ALL OK' : 'SOME NG');
