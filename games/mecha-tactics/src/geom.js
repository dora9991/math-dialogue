'use strict';
/* ============================================================
   geom.js — 地形の当たり判定・射線・移動範囲
   マス目はない。移動できる範囲は「道のり（まわり道こみ）の長さ」で決まり、
   どの点でも止まれる。内部では細かい見えない目盛り（CELL）の上で道のりを計算している。
   ============================================================ */

// 点から形（円 or 長方形）までの距離。形の中なら 0
function shapeDist(s, x, y) {
  if (s.cx !== undefined) return Math.max(0, Math.hypot(x - s.cx, y - s.cy) - s.r);
  const dx = Math.max(s.x - x, 0, x - (s.x + s.w));
  const dy = Math.max(s.y - y, 0, y - (s.y + s.h));
  return Math.hypot(dx, dy);
}
function inShape(s, x, y) { return shapeDist(s, x, y) === 0; }

// 線分が形にぶつかるか
function segHitsShape(s, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  if (s.cx !== undefined) {
    const l2 = dx * dx + dy * dy;
    const t = l2 ? clamp(((s.cx - ax) * dx + (s.cy - ay) * dy) / l2, 0, 1) : 0;
    return Math.hypot(ax + dx * t - s.cx, ay + dy * t - s.cy) < s.r;
  }
  let t0 = 0, t1 = 1;
  const ax2 = [[ax, dx, s.x, s.x + s.w], [ay, dy, s.y, s.y + s.h]];
  for (let k = 0; k < 2; k++) {
    const p = ax2[k][0], d = ax2[k][1], lo = ax2[k][2], hi = ax2[k][3];
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return false; continue; }
    let a = (lo - p) / d, b = (hi - p) / d;
    if (a > b) { const t = a; a = b; b = t; }
    if (a > t0) t0 = a;
    if (b < t1) t1 = b;
    if (t0 > t1) return false;
  }
  return true;
}

// 射線：岩・建物にさえぎられないか（森・水・機体はさえぎらない）
function losClear(map, ax, ay, bx, by) {
  for (const r of map.rocks) if (segHitsShape(r, ax, ay, bx, by)) return false;
  return true;
}
function inForest(map, x, y) {
  for (const f of map.forests) if (inShape(f, x, y)) return true;
  return false;
}
// (x,y) が side 軍の補給ポッドの上か（ポッドは自軍専用。相手のポッドの上にいても回復しない）
function supplyAt(map, x, y, side) {
  for (const s of map.supplies) if (s.side === side && dist(x, y, s.x, s.y) <= SUPPLY_R) return s;
  return null;
}
// (x,y) が制圧ポイントの中か
function pointAt(map, x, y) {
  for (const p of map.points) if (dist(x, y, p.x, p.y) <= POINT_R) return p;
  return null;
}

/* 地形だけの当たり判定（機体の大きさ r と、飛行かどうかで変わる）。4px刻みで作っておく。
   0=立てない  1=ふつう  2=森（移動が重い） */
function staticMask(map, r, fly) {
  const key = r + (fly ? 'f' : 'g');
  if (!map._masks) map._masks = {};
  if (map._masks[key]) return map._masks[key];
  const m = new Uint8Array(MW * MH);
  for (let iy = 0; iy < MH; iy++) {
    for (let ix = 0; ix < MW; ix++) {
      const x = (ix + 0.5) * MASK_RES, y = (iy + 0.5) * MASK_RES;
      let v = 1;
      if (x < r || x > WORLD_W - r || y < r || y > WORLD_H - r) v = 0;
      if (v) for (const s of map.rocks) if (shapeDist(s, x, y) < r) { v = 0; break; }
      if (v && !fly) {
        for (const s of map.waters) if (shapeDist(s, x, y) < r * 0.5) { v = 0; break; }
        if (v && inForest(map, x, y)) v = 2;
      }
      m[iy * MW + ix] = v;
    }
  }
  map._masks[key] = m;
  return m;
}
function maskAt(m, x, y) {
  if (x < 0 || y < 0 || x >= WORLD_W || y >= WORLD_H) return 0;
  return m[((y / MASK_RES) | 0) * MW + ((x / MASK_RES) | 0)];
}

// 通り道をふさぐもの：敵機と基地（飛行機体は頭上をこえられる）。味方はすり抜けられる
function pathBlockers(st, u) {
  if (u.fly) return [];
  const out = [];
  for (const o of st.units) if (o.alive && o.side !== u.side) out.push({ x: o.x, y: o.y, R: u.r + o.r + 1 });
  for (const b of st.bases) out.push({ x: b.x, y: b.y, R: u.r + b.r + 1 });
  return out;
}

function cellOf(x, y) {
  return clamp((y / CELL) | 0, 0, GH - 1) * GW + clamp((x / CELL) | 0, 0, GW - 1);
}

/* 移動範囲：機体 u が今の位置から「道のり max 以内」で行ける場所を調べる。
   まっすぐ行ける所はまっすぐの距離で測る（＝ひらけた場所ではきれいな円になる）。
   岩や敵のむこうは、角を回りこむ道のりで測る。
   返り値： g[セル]=道のり, costAt(x,y)=その点までの道のり(行けなければnull), pathTo(x,y)=通る点の列 */
function computeReach(st, u, maxCost) {
  const max = maxCost === undefined ? u.move : maxCost;
  const mask = staticMask(st.map, u.r, u.fly);
  const blk = pathBlockers(st, u);
  const N = GW * GH;
  const g = new Float32Array(N).fill(Infinity);
  const par = new Int32Array(N).fill(-1);
  const sx = u.x, sy = u.y;
  const sIdx = cellOf(sx, sy);
  const nx = (i) => (i === sIdx ? sx : ((i % GW) + 0.5) * CELL);
  const ny = (i) => (i === sIdx ? sy : (((i / GW) | 0) + 0.5) * CELL);

  function ok(x, y) {
    const m = maskAt(mask, x, y);
    if (!m) return 0;
    for (let k = 0; k < blk.length; k++) {
      const b = blk[k], dx = x - b.x, dy = y - b.y;
      if (dx * dx + dy * dy < b.R * b.R) return 0;
    }
    return m;
  }
  // a→b をまっすぐ進む道のり（森は重い）。途中に通れない所があれば Infinity
  function lineCost(ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
    if (d < 1e-6) return 0;
    const n = Math.max(1, Math.ceil(d / 6)), step = d / n;
    let c = 0;
    for (let i = 1; i <= n; i++) {
      const t = i / n, m = ok(ax + dx * t, ay + dy * t);
      if (!m) return Infinity;
      c += m === 2 ? step * FOREST_COST : step;
    }
    return c;
  }

  const heap = new Heap();
  g[sIdx] = 0; par[sIdx] = sIdx;
  heap.push(0, sIdx);
  while (heap.size) {
    const top = heap.pop(), c = top[0], i = top[1];
    if (c > g[i] + 1e-3) continue;
    const cx = i % GW, cy = (i / GW) | 0;
    const p = par[i];
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (!ox && !oy) continue;
        const jx = cx + ox, jy = cy + oy;
        if (jx < 0 || jy < 0 || jx >= GW || jy >= GH) continue;
        const j = jy * GW + jx;
        if (j === sIdx) continue;
        const x = (jx + 0.5) * CELL, y = (jy + 0.5) * CELL;
        if (!ok(x, y)) continue;
        // まっすぐの距離は「これ以上は短くならない」目安。今の記録を更新できない道は、調べる前に捨てる（計算の節約）
        const lim = Math.min(g[j], max + 1e-3) - 1e-3;
        let best = Infinity, bp = -1;
        const ix = nx(i), iy = ny(i);
        if (g[i] + Math.hypot(x - ix, y - iy) < lim) { best = g[i] + lineCost(ix, iy, x, y); bp = i; }
        if (p !== i) {   // 親から直接まっすぐ行けるなら、そのほうが短い（角を斜めに切る）
          const px = nx(p), py = ny(p);
          if (g[p] + Math.hypot(x - px, y - py) < Math.min(lim, best)) {
            const c1 = g[p] + lineCost(px, py, x, y);
            if (c1 < best) { best = c1; bp = p; }
          }
        }
        if (best < lim) { g[j] = best; par[j] = bp; heap.push(best, j); }
      }
    }
  }

  function costAt(x, y) {
    if (!ok(x, y)) return null;
    let best = lineCost(sx, sy, x, y), via = sIdx;
    const cx = (x / CELL) | 0, cy = (y / CELL) | 0;
    for (let jy = cy - 1; jy <= cy + 1; jy++) {
      for (let jx = cx - 1; jx <= cx + 1; jx++) {
        if (jx < 0 || jy < 0 || jx >= GW || jy >= GH) continue;
        const k = jy * GW + jx;
        if (g[k] === Infinity) continue;
        const c = g[k] + lineCost(nx(k), ny(k), x, y);
        if (c < best) { best = c; via = k; }
        const p = par[k];
        if (p !== k && p >= 0) {
          const c2 = g[p] + lineCost(nx(p), ny(p), x, y);
          if (c2 < best) { best = c2; via = p; }
        }
      }
    }
    return best <= max + 1e-3 ? { cost: best, via } : null;
  }
  function pathTo(x, y) {
    const r = costAt(x, y);
    if (!r) return null;
    const pts = [[x, y]];
    let k = r.via, guard = 0;
    while (guard++ < N) {
      pts.push([nx(k), ny(k)]);
      if (k === sIdx) break;
      k = par[k];
    }
    return pts.reverse();
  }
  return { g, par, max, sIdx, sx, sy, nx, ny, ok, costAt, pathTo };
}

/* CPU用：目標地点からの「道のりの地図」（地形だけ考える。機体はふさがない）。
   遠回りが必要なマップで、CPUがどっちへ進めば近づけるかを知るために使う。 */
function distField(st, u, tx, ty, seedR) {
  const mask = staticMask(st.map, u.r, u.fly);
  const N = GW * GH;
  const g = new Float32Array(N).fill(Infinity);
  const heap = new Heap();
  const cellV = (i) => maskAt(mask, ((i % GW) + 0.5) * CELL, (((i / GW) | 0) + 0.5) * CELL);
  for (let i = 0; i < N; i++) {
    const x = ((i % GW) + 0.5) * CELL, y = (((i / GW) | 0) + 0.5) * CELL;
    const d = dist(x, y, tx, ty);
    if (d <= seedR && cellV(i)) { g[i] = d; heap.push(d, i); }
  }
  while (heap.size) {
    const top = heap.pop(), c = top[0], i = top[1];
    if (c > g[i] + 1e-3) continue;
    const cx = i % GW, cy = (i / GW) | 0;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        if (!ox && !oy) continue;
        const jx = cx + ox, jy = cy + oy;
        if (jx < 0 || jy < 0 || jx >= GW || jy >= GH) continue;
        const j = jy * GW + jx;
        const v = cellV(j);
        if (!v) continue;
        if (ox && oy && (!cellV(cy * GW + jx) || !cellV(jy * GW + cx))) continue;   // 角をすり抜けない
        const nc = c + (ox && oy ? 1.4142 : 1) * CELL * (v === 2 ? FOREST_COST : 1);
        if (nc < g[j] - 1e-3) { g[j] = nc; heap.push(nc, j); }
      }
    }
  }
  return g;
}
