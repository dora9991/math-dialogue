// 向聴数と受け入れ。色ごとの分解結果をキャッシュして高速化する。
const cache = new Map();

// best[head*5+m] = 面子m個のときの最大ターツ数（-1は不可能）
function suitTable(c, honor, noKotsu) {
  let key = 0;
  for (let i = 0; i < c.length; i++) key = key * 5 + c[i];
  key = key * 4 + (honor ? 2 : 0) + (noKotsu ? 1 : 0);
  const hit = cache.get(key);
  if (hit) return hit;
  const best = new Array(10).fill(-1);
  const a = c.slice();
  const n = a.length;
  const seen = new Set();
  (function rec(i, m, p, h) {
    while (i < n && a[i] === 0) i++;
    if (i >= n) {
      const k = h * 5 + Math.min(m, 4);
      if (p > best[k]) best[k] = p;
      return;
    }
    let sk = 0;
    for (let j = i; j < n; j++) sk = sk * 5 + a[j];
    sk = (((sk * 16 + i) * 5 + m) * 8 + p) * 2 + h;
    if (seen.has(sk)) return;
    seen.add(sk);
    const seq = !honor && i + 2 < n;
    if (a[i] >= 3 && !noKotsu) { a[i] -= 3; rec(i, m + 1, p, h); a[i] += 3; }
    if (seq && a[i + 1] && a[i + 2]) {
      a[i]--; a[i + 1]--; a[i + 2]--; rec(i, m + 1, p, h); a[i]++; a[i + 1]++; a[i + 2]++;
    }
    if (a[i] >= 2) {
      a[i] -= 2;
      if (!h) rec(i, m, p, 1);
      if (!noKotsu) rec(i, m, Math.min(p + 1, 7), h);
      a[i] += 2;
    }
    if (!honor && i + 1 < n && a[i + 1]) {
      a[i]--; a[i + 1]--; rec(i, m, Math.min(p + 1, 7), h); a[i]++; a[i + 1]++;
    }
    if (!honor && i + 2 < n && a[i + 2]) {
      a[i]--; a[i + 2]--; rec(i, m, Math.min(p + 1, 7), h); a[i]++; a[i + 2]++;
    }
    a[i]--; rec(i, m, p, h); a[i]++;
  })(0, 0, 0, 0);
  cache.set(key, best);
  return best;
}

export function standardShanten(c, meldCount = 0, noKotsu = false) {
  let acc = new Array(10).fill(-1);
  acc[0] = 0;
  for (let s = 0; s < 4; s++) {
    const tab = suitTable(c.slice(s * 9, s === 3 ? 34 : s * 9 + 9), s === 3, noKotsu);
    const next = new Array(10).fill(-1);
    for (let k1 = 0; k1 < 10; k1++) {
      if (acc[k1] < 0) continue;
      for (let k2 = 0; k2 < 10; k2++) {
        if (tab[k2] < 0) continue;
        const h = ((k1 / 5) | 0) + ((k2 / 5) | 0);
        const m = (k1 % 5) + (k2 % 5);
        if (h > 1 || m > 4) continue;
        const k = h * 5 + m;
        const p = acc[k1] + tab[k2];
        if (p > next[k]) next[k] = p;
      }
    }
    acc = next;
  }
  let best = 8;
  for (let k = 0; k < 10; k++) {
    if (acc[k] < 0) continue;
    const h = (k / 5) | 0;
    const m = (k % 5) + meldCount;
    if (m > 4) continue;
    const s = 8 - 2 * m - Math.min(acc[k], 4 - m) - h;
    if (s < best) best = s;
  }
  return best;
}

export function chiitoiShanten(c) {
  let pairs = 0, kinds = 0;
  for (let t = 0; t < 34; t++) { if (c[t] >= 1) kinds++; if (c[t] >= 2) pairs++; }
  return 6 - pairs + Math.max(0, 7 - kinds);
}

export function kokushiShanten(c) {
  let kinds = 0, pair = 0;
  for (const t of [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33]) {
    if (c[t]) kinds++;
    if (c[t] >= 2) pair = 1;
  }
  return 13 - kinds - pair;
}

export function shanten(c, meldCount = 0) {
  let s = standardShanten(c, meldCount);
  if (meldCount === 0) s = Math.min(s, chiitoiShanten(c), kokushiShanten(c));
  return s;
}

// c は打牌後の形（3n+1）。visible は自分から見えている枚数（手牌込み）
export function ukeire(c, meldCount, visible) {
  const s = shanten(c, meldCount);
  const tiles = [];
  let total = 0;
  for (let t = 0; t < 34; t++) {
    if (c[t] >= 4) continue;
    c[t]++;
    if (shanten(c, meldCount) < s) {
      const n = Math.max(0, 4 - visible[t]);
      tiles.push({ t, n });
      total += n;
    }
    c[t]--;
  }
  return { shanten: s, tiles, total };
}
