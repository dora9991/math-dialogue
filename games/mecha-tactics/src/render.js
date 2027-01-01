'use strict';
/* ============================================================
   render.js — 戦場の描画
   ワールド座標（1200×800）を画面に合わせて拡大縮小する。
   たて長の画面では戦場を90度回して、自軍（青）が下・敵（赤）が上になる。
   ============================================================ */
const V = { cv: null, ctx: null, w: 0, h: 0, s: 1, portrait: false, dpr: 1, ox: 0, oy: 0 };   // ox,oy: ステージの中での、戦場の左上の位置
const HUD_H = 50, PANEL_W = 336;          // 上の表示の高さ／横長の画面で右に出るパネルの幅（戦場を置く位置を決めるのに使う）
const TEAM_COL = [
  { main: '#2f74ea', dark: '#1b3f85', light: '#a9cdff' },
  { main: '#e5492f', dark: '#84271a', light: '#ffbbad' },
];
const RING_COL = ['#ff9a3c', '#3fe3ff', '#dba4ff'];   // 武器1・2・3の射程リングの色
const FONT_UI = '"Zen Kaku Gothic New","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';
const FONT_BIG = '"Dela Gothic One","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans JP",sans-serif';
const TAU = Math.PI * 2;

function toS(v, x, y) { return v.portrait ? [y * v.s, (WORLD_W - x) * v.s] : [x * v.s, y * v.s]; }
function w2s(x, y) { return toS(V, x, y); }
function s2w(px, py) { return V.portrait ? [WORLD_W - py / V.s, px / V.s] : [px / V.s, py / V.s]; }
function setWorld(ctx, v) {
  const k = v.s * v.dpr;
  if (v.portrait) ctx.setTransform(0, -k, k, 0, 0, WORLD_W * k); else ctx.setTransform(k, 0, 0, k, 0, 0);
}
function setScreen(ctx, v) { ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0); }

let terrainCache = null;
/* 戦場を、画面（#stage＝画面ぜんぶ）に収まるいちばん大きいサイズにする。横向き・たて向きの得なほうを選ぶ。
   あまった所の使い方： たて方向にあまるなら、上の表示のぶんだけ下げて、残りは下（パネルと「ターン終了」が出る側）に回す。
   横長の画面で横にあまるなら、右（パネルが出る側）に回す。あまりがなければ、表示は戦場の上に重なる。 */
function fitView() {
  const stage = document.getElementById('stage');
  const aw = stage.clientWidth, ah = stage.clientHeight;
  if (aw < 20 || ah < 20) return;
  const side = aw >= 700 && aw > ah;      // 横長の画面：パネルは右から出る
  document.getElementById('app').classList.toggle('side', side);
  const sl = Math.min(aw / WORLD_W, ah / WORLD_H), sp = Math.min(aw / WORLD_H, ah / WORLD_W);
  V.portrait = sp > sl * 1.04;
  V.s = V.portrait ? sp : sl;
  V.w = Math.floor((V.portrait ? WORLD_H : WORLD_W) * V.s);
  V.h = Math.floor((V.portrait ? WORLD_W : WORLD_H) * V.s);
  V.dpr = Math.min(window.devicePixelRatio || 1, 2);
  const lx = aw - V.w, ly = ah - V.h;
  V.ox = side ? Math.max(0, Math.floor((lx - PANEL_W) / 2)) : Math.floor(lx / 2);
  V.oy = Math.min(ly, HUD_H);
  V.cv.style.left = V.ox + 'px'; V.cv.style.top = V.oy + 'px';
  V.cv.style.width = V.w + 'px'; V.cv.style.height = V.h + 'px';
  V.cv.width = Math.round(V.w * V.dpr); V.cv.height = Math.round(V.h * V.dpr);
  terrainCache = null;
  if (typeof layoutDock === 'function') layoutDock();
}

function shapePath(ctx, s, grow) {
  const g = grow || 0;
  ctx.beginPath();
  if (s.cx !== undefined) ctx.arc(s.cx, s.cy, Math.max(1, s.r + g), 0, TAU);
  else ctx.rect(s.x - g, s.y - g, s.w + g * 2, s.h + g * 2);
}

/* 地形を描く（動かないもの）。マップえらびの小さい絵にも使う */
function drawTerrain(ctx, map, v) {
  const P = map.pal, rnd = makeRng(map.seed);
  setWorld(ctx, v);
  ctx.fillStyle = P.ground; ctx.fillRect(0, 0, WORLD_W, WORLD_H);
  ctx.fillStyle = P.speck;
  for (let i = 0; i < 240; i++) {
    const x = rnd() * WORLD_W, y = rnd() * WORLD_H, r = 2 + rnd() * 4;
    ctx.globalAlpha = 0.2 + rnd() * 0.3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // 基地のそば（回復する範囲）
  for (let s = 0; s < 2; s++) {
    const b = map.bases[s];
    ctx.strokeStyle = TEAM_COL[s].light; ctx.globalAlpha = 0.5; ctx.lineWidth = 2.5; ctx.setLineDash([12, 10]);
    ctx.beginPath(); ctx.arc(b.x, b.y, BASE_HEAL_R, 0, TAU); ctx.stroke();
    ctx.fillStyle = TEAM_COL[s].main; ctx.globalAlpha = 0.07; ctx.fill();
  }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  // 水
  for (const w of map.waters) {
    ctx.fillStyle = P.water; shapePath(ctx, w); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    const n = Math.floor((w.w * w.h) / 2600);
    for (let i = 0; i < n; i++) {
      const x = w.x + 8 + rnd() * (w.w - 34), y = w.y + 6 + rnd() * (w.h - 12);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 9, y - 5, x + 18, y); ctx.stroke();
    }
  }
  // 橋
  for (const b of map.bridges) {
    ctx.fillStyle = '#a07a4c'; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#6f5231'; ctx.lineWidth = 2;
    for (let x = b.x + 12; x < b.x + b.w; x += 14) { ctx.beginPath(); ctx.moveTo(x, b.y); ctx.lineTo(x, b.y + b.h); ctx.stroke(); }
    ctx.fillStyle = '#5a4126'; ctx.fillRect(b.x, b.y - 4, b.w, 6); ctx.fillRect(b.x, b.y + b.h - 2, b.w, 6);
  }
  // 森
  for (const f of map.forests) {
    ctx.fillStyle = P.forest; ctx.globalAlpha = 0.6; shapePath(ctx, f); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = P.tree; ctx.lineWidth = 2; ctx.setLineDash([3, 6]); shapePath(ctx, f); ctx.stroke(); ctx.setLineDash([]);
    const n = Math.floor((f.r * f.r) / 260);
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, d = Math.sqrt(rnd()) * (f.r - 12), r = 7 + rnd() * 6;
      const x = f.cx + Math.cos(a) * d, y = f.cy + Math.sin(a) * d;
      ctx.fillStyle = P.tree; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.5, 0, TAU); ctx.fill();
    }
  }
  // 制圧ポイント（土台だけ。どちらが押さえているかの色は、毎フレーム上から描く）
  for (const p of map.points) {
    ctx.fillStyle = 'rgba(20,30,50,0.3)'; ctx.beginPath(); ctx.arc(p.x, p.y, POINT_R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3; ctx.setLineDash([14, 8]); ctx.beginPath(); ctx.arc(p.x, p.y, POINT_R - 2, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  // 補給ポッド（持ち主の色。相手の陣地の中にある）
  for (const sp of map.supplies) {
    const col = TEAM_COL[sp.side];
    ctx.fillStyle = 'rgba(20,30,50,0.5)'; ctx.beginPath(); ctx.arc(sp.x, sp.y, SUPPLY_R, 0, TAU); ctx.fill();
    ctx.strokeStyle = col.main; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sp.x, sp.y, SUPPLY_R - 2.5, 0, TAU); ctx.stroke();
    ctx.strokeStyle = col.light; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(sp.x, sp.y, SUPPLY_R - 11, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  // 岩・建物
  for (const r of map.rocks) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; shapePath(ctx, r, 4); ctx.fill();
    ctx.fillStyle = P.rock; shapePath(ctx, r); ctx.fill();
    ctx.fillStyle = P.rockHi; shapePath(ctx, r, -8); ctx.fill();
    ctx.strokeStyle = P.rock; ctx.lineWidth = 2;
    if (r.cx !== undefined) {
      for (let i = 0; i < 3; i++) { const a = rnd() * TAU; ctx.beginPath(); ctx.moveTo(r.cx, r.cy); ctx.lineTo(r.cx + Math.cos(a) * (r.r - 9), r.cy + Math.sin(a) * (r.r - 9)); ctx.stroke(); }
    } else {
      const n = Math.max(1, Math.floor(r.w / 44));
      for (let i = 1; i <= n; i++) { const x = r.x + (r.w * i) / (n + 1); ctx.beginPath(); ctx.moveTo(x, r.y + 8); ctx.lineTo(x, r.y + r.h - 8); ctx.stroke(); }
      const m = Math.max(1, Math.floor(r.h / 44));
      for (let i = 1; i <= m; i++) { const y = r.y + (r.h * i) / (m + 1); ctx.beginPath(); ctx.moveTo(r.x + 8, y); ctx.lineTo(r.x + r.w - 8, y); ctx.stroke(); }
    }
  }
  // 文字は回さずに描く
  setScreen(ctx, v);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const sp of map.supplies) {
    const p = toS(v, sp.x, sp.y);
    ctx.font = '700 ' + Math.max(7, 15 * v.s) + 'px ' + FONT_UI;
    ctx.fillStyle = TEAM_COL[sp.side].light; ctx.fillText('EN', p[0], p[1]);
  }
}
// 制圧ポイントの今のようす：押さえている軍の色でぬり、旗を立てる
function drawPoints(ctx, st, now) {
  for (const p of st.map.points) {
    const h = pointHolder(st, p), q = w2s(p.x, p.y), r = POINT_R * V.s;
    let both = false;
    if (h < 0) { let a = 0, b = 0; for (const u of st.units) if (u.alive && dist(u.x, u.y, p.x, p.y) <= POINT_R) { if (u.side) b++; else a++; } both = a > 0 && b > 0; }
    if (h >= 0) {
      ctx.fillStyle = TEAM_COL[h].main; ctx.globalAlpha = 0.2 + 0.06 * Math.sin(now / 320);
      ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.95; ctx.strokeStyle = TEAM_COL[h].light; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(q[0], q[1], r - 2 * V.s, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 旗（まん中）
    const fh = Math.max(12, 30 * V.s), fw = fh * 0.62, fx = q[0], fy = q[1] + fh * 0.45;
    ctx.strokeStyle = '#0a0e1c'; ctx.lineWidth = Math.max(2, 3.4 * V.s) + 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - fh); ctx.stroke();
    ctx.strokeStyle = '#eef1f9'; ctx.lineWidth = Math.max(2, 3.4 * V.s);
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - fh); ctx.stroke();
    ctx.fillStyle = h >= 0 ? TEAM_COL[h].main : both ? '#ffcf4a' : '#8a93ad'; ctx.strokeStyle = '#0a0e1c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(fx, fy - fh); ctx.lineTo(fx + fw, fy - fh * 0.76); ctx.lineTo(fx, fy - fh * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'butt';
  }
}
function buildTerrainCache(map) {
  const c = document.createElement('canvas');
  c.width = V.cv.width; c.height = V.cv.height;
  drawTerrain(c.getContext('2d'), map, V);
  terrainCache = { cv: c, map };
}

/* タイプの印。機体の絵が読みこめるまでの「仮のコマ」と、カードの仮の絵に使う。r は画面上の半径。
   印はタイプで決まる： 剣＝格闘型／照準＝射撃型／砲弾＝砲撃型／つばさ＝機動型／盾＝防御型／十字＝支援型／いなずま＝妨害型／矢じり＝突撃型 */
function drawGlyph(ctx, kind, r) {
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath();
  if (kind === 'blade') {
    ctx.moveTo(0, -0.66 * r); ctx.lineTo(0.15 * r, -0.2 * r); ctx.lineTo(0.15 * r, 0.16 * r); ctx.lineTo(-0.15 * r, 0.16 * r); ctx.lineTo(-0.15 * r, -0.2 * r); ctx.closePath();
    ctx.rect(-0.4 * r, 0.16 * r, 0.8 * r, 0.13 * r);
    ctx.rect(-0.08 * r, 0.29 * r, 0.16 * r, 0.3 * r);
    ctx.fill();
  } else if (kind === 'scope') {
    ctx.lineWidth = 0.13 * r; ctx.arc(0, 0, 0.4 * r, 0, TAU);
    ctx.moveTo(0, -0.66 * r); ctx.lineTo(0, -0.14 * r); ctx.moveTo(0, 0.14 * r); ctx.lineTo(0, 0.66 * r);
    ctx.moveTo(-0.66 * r, 0); ctx.lineTo(-0.14 * r, 0); ctx.moveTo(0.14 * r, 0); ctx.lineTo(0.66 * r, 0);
    ctx.stroke();
  } else if (kind === 'shell') {
    for (const p of [[0, -0.34], [-0.36, 0.26], [0.36, 0.26]]) { ctx.moveTo(p[0] * r + 0.2 * r, p[1] * r); ctx.arc(p[0] * r, p[1] * r, 0.2 * r, 0, TAU); }
    ctx.fill();
  } else if (kind === 'wing') {
    ctx.moveTo(0, -0.62 * r); ctx.lineTo(0.64 * r, 0.48 * r); ctx.lineTo(0, 0.18 * r); ctx.lineTo(-0.64 * r, 0.48 * r); ctx.closePath(); ctx.fill();
  } else if (kind === 'cross') {   // 支援型：十字
    ctx.rect(-0.17 * r, -0.6 * r, 0.34 * r, 1.2 * r); ctx.rect(-0.6 * r, -0.17 * r, 1.2 * r, 0.34 * r); ctx.fill();
  } else if (kind === 'bolt') {    // 妨害型：いなずま
    ctx.moveTo(0.2 * r, -0.68 * r); ctx.lineTo(-0.42 * r, 0.1 * r); ctx.lineTo(-0.04 * r, 0.1 * r); ctx.lineTo(-0.22 * r, 0.68 * r);
    ctx.lineTo(0.44 * r, -0.14 * r); ctx.lineTo(0.06 * r, -0.14 * r); ctx.closePath(); ctx.fill();
  } else if (kind === 'ram') {     // 突撃型：二重の矢じり
    for (const oy of [-0.34, 0.2]) {
      ctx.moveTo(0, (oy - 0.3) * r); ctx.lineTo(0.58 * r, (oy + 0.28) * r); ctx.lineTo(0.3 * r, (oy + 0.28) * r);
      ctx.lineTo(0, (oy - 0.02) * r); ctx.lineTo(-0.3 * r, (oy + 0.28) * r); ctx.lineTo(-0.58 * r, (oy + 0.28) * r); ctx.closePath();
    }
    ctx.fill();
  } else {   // shield
    ctx.moveTo(-0.46 * r, -0.5 * r); ctx.lineTo(0.46 * r, -0.5 * r); ctx.lineTo(0.46 * r, 0.02 * r);
    ctx.quadraticCurveTo(0.42 * r, 0.46 * r, 0, 0.64 * r); ctx.quadraticCurveTo(-0.42 * r, 0.46 * r, -0.46 * r, 0.02 * r);
    ctx.closePath(); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';      // 盾のまん中に、たての線を1本ぬく
    ctx.beginPath(); ctx.rect(-0.06 * r, -0.34 * r, 0.12 * r, 0.7 * r); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
}
const RARITY_GOLD = '#ffcf4a';
/* コマを描く。機体の絵を丸く切りぬいたもの（cards.js の tokenArt）を、軍の色の輪でかこむ。
   レアリティはふちで表す： N・R＝軍の色の輪だけ／SR＝内がわに金の線／UR＝金の線＋外がわにもう1本
   絵がまだ読みこめていない間は、タイプの印のコマ（仮）を出す */
function drawToken(ctx, px, py, r, def, side, o) {
  o = o || {};
  const col = TEAM_COL[side], rar = def.rarity;
  const gold = rar === 'SR' || rar === 'UR';
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  const base = ctx.globalAlpha;
  const lift = def.fly ? r * 0.3 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(px + r * 0.12, py + r * 0.2 + lift * 0.6, r * (def.fly ? 0.8 : 1), r * (def.fly ? 0.62 : 0.9), 0, 0, TAU); ctx.fill();
  ctx.translate(px, py - lift);
  if (rar === 'UR') {
    ctx.strokeStyle = RARITY_GOLD; ctx.lineWidth = Math.max(1.5, r * 0.1); ctx.globalAlpha = base * (o.done ? 0.45 : 1);
    ctx.beginPath(); ctx.arc(0, 0, r + Math.max(2.5, r * 0.17), 0, TAU); ctx.stroke(); ctx.globalAlpha = base;
  }
  ctx.fillStyle = o.done ? col.dark : col.main; ctx.strokeStyle = '#0a0e1c'; ctx.lineWidth = Math.max(1.5, r * 0.12);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.stroke();
  const art = typeof tokenArt === 'function' ? tokenArt(def, side, !!o.done) : null;
  if (art) {
    const ri = r * 0.82;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(art, -ri, -ri, ri * 2, ri * 2);
    ctx.strokeStyle = gold ? RARITY_GOLD : '#0a0e1c'; ctx.globalAlpha = base * (gold ? (o.done ? 0.5 : 1) : 0.55);
    ctx.lineWidth = Math.max(1, r * (gold ? 0.09 : 0.05));
    ctx.beginPath(); ctx.arc(0, 0, ri, 0, TAU); ctx.stroke();
    ctx.globalAlpha = base;
    if (o.flash > 0) { ctx.globalAlpha = o.flash; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    ctx.restore();
    return;
  }
  ctx.strokeStyle = gold ? RARITY_GOLD : col.light; ctx.globalAlpha = base * (o.done ? 0.45 : 1);
  ctx.lineWidth = Math.max(1, r * (rar === 'N' ? 0.06 : 0.11));
  ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.globalAlpha = base * (o.done ? 0.6 : 1);
  // 印は別のキャンバスに描いてから重ねる（盾の「ぬき」が、下のコマまで消さないように）
  ctx.drawImage(glyphSprite(TYPE_GLYPH[def.type], r), -r, -r, r * 2, r * 2);
  if (o.flash > 0) { ctx.globalAlpha = o.flash; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const glyphCache = {};
function glyphSprite(kind, r) {
  const q = Math.max(4, Math.ceil(r)), key = kind + q;
  if (glyphCache[key]) return glyphCache[key];
  const k = 2, cv = document.createElement('canvas');
  cv.width = cv.height = q * 2 * k;
  const c = cv.getContext('2d');
  c.scale(k, k); c.translate(q, q);
  c.fillStyle = '#fff'; c.strokeStyle = '#fff';
  drawGlyph(c, kind, q);
  return (glyphCache[key] = cv);
}
function drawBars(ctx, px, py, r, u) {
  const w = Math.max(r * 2.2, 26), x = px - w / 2, y = py - r - (u.fly ? r * 0.3 : 0) - 11;
  ctx.fillStyle = '#0a0e1c'; ctx.fillRect(x - 1, y - 1, w + 2, 9.5);
  const hf = clamp(u.hp / u.maxHp, 0, 1);
  ctx.fillStyle = hf > 0.5 ? '#5fd68b' : hf > 0.25 ? '#ffcf4a' : '#ff5d6c';
  ctx.fillRect(x, y, w * hf, 4.5);
  if (!u.isBase) { ctx.fillStyle = '#45d3ea'; ctx.fillRect(x, y + 5.5, w * clamp(u.en / u.maxEn, 0, 1), 2.5); }
  // 状態異常：バーの上に、色つきの小さな札をならべる（足＝足止め／妨＝照準妨害／破＝装甲破り）
  if (u.status) {
    let k = 0;
    for (const key of STATUS_ORDER) {
      if (!u.status[key]) continue;
      const bx = x + k * 14, by = y - 14;
      ctx.fillStyle = '#0a0e1c'; ctx.fillRect(bx - 1, by - 1, 14, 13);
      ctx.fillStyle = STATUS_COLOR[key]; ctx.fillRect(bx, by, 12, 11);
      ctx.fillStyle = '#0a0e1c'; ctx.font = '700 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(STATUS_MARK[key], bx + 6, by + 6);
      k++;
    }
  }
}
function drawBase(ctx, b) {
  const p = w2s(b.x, b.y), r = b.r * V.s, col = TEAM_COL[b.side];
  ctx.save(); ctx.translate(p[0], p[1]);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(r * 0.08, r * 0.12, r * 1.02, 0, TAU); ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath();
  ctx.fillStyle = col.dark; ctx.fill(); ctx.strokeStyle = '#0a0e1c'; ctx.lineWidth = Math.max(2, r * 0.08); ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68); }
  ctx.closePath(); ctx.fillStyle = col.main; ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 ' + Math.max(8, r * 0.44) + 'px ' + FONT_UI; ctx.fillText('基地', 0, 0);
  if (b.flashT) { const k = 1 - (performance.now() - b.flashT) / 260; if (k > 0) { ctx.globalAlpha = k * 0.8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); } }
  ctx.restore();
  drawBars(ctx, p[0], p[1], r, b);
}
const ux = (u) => (u.ax !== undefined ? u.ax : u.x) + (u.fx || 0);
const uy = (u) => (u.ay !== undefined ? u.ay : u.y) + (u.fy || 0);

// 見えない目盛りの集まりを、丸を重ねた「なめらかな面」として描く（マス目っぽく見せない）
// layers: [{ test(i)→bool, rgb, alpha }]　下から順に重ねる。
// 1枚ずつ「べた塗り」で作ってから半透明で重ねる（丸の重なりにムラを出さないため）
function blobOverlay(layers) {
  const K = 0.5, R = CELL * 0.9 * K;
  const mk = () => { const c = document.createElement('canvas'); c.width = WORLD_W * K; c.height = WORLD_H * K; return c; };
  const out = mk(), tmp = mk(), ox = out.getContext('2d'), tx = tmp.getContext('2d');
  for (const L of layers) {
    tx.clearRect(0, 0, tmp.width, tmp.height);
    tx.fillStyle = L.rgb;
    for (let i = 0; i < GW * GH; i++) {
      if (!L.test(i)) continue;
      const cx = ((i % GW) + 0.5) * CELL * K, cy = (((i / GW) | 0) + 0.5) * CELL * K;
      tx.beginPath(); tx.arc(cx, cy, R, 0, TAU); tx.fill();
    }
    ox.globalAlpha = L.alpha;
    ox.drawImage(tmp, 0, 0);
  }
  return out;
}
function drawOverlay(ctx, c) {
  setWorld(ctx, V);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, 0, 0, WORLD_W, WORLD_H);
  setScreen(ctx, V);
}
function reachOverlay(reach, own) {
  if (!reach._ov) reach._ov = blobOverlay([{ test: (i) => reach.g[i] <= reach.max, rgb: own ? '#d2ebff' : '#ff9682', alpha: own ? 0.42 : 0.38 }]);
  return reach._ov;
}

// 射程リング。使えない武器（EN不足・移動後×）はうすい点線
function drawRings(ctx, u, x, y, moved, alpha) {
  const p = w2s(x, y);
  u.def.weapons.forEach((w, i) => {
    const okW = weaponState(u, w, moved) === 'ok';
    ctx.strokeStyle = RING_COL[i]; ctx.globalAlpha = okW ? alpha : alpha * 0.3;
    ctx.lineWidth = okW ? 2 : 1.5; ctx.setLineDash(okW ? [] : [4, 7]);
    ctx.beginPath(); ctx.arc(p[0], p[1], w.max * V.s, 0, TAU); ctx.stroke();
    if (okW) { ctx.fillStyle = RING_COL[i]; ctx.globalAlpha = alpha * 0.05; ctx.fill(); ctx.globalAlpha = alpha; }
    if (w.min > 0) { ctx.lineWidth = 1.5; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(p[0], p[1], w.min * V.s, 0, TAU); ctx.stroke(); }
  });
  ctx.setLineDash([]); ctx.globalAlpha = 1;
}
function drawReticle(ctx, t, now, color) {
  const p = w2s(ux(t), uy(t)), r = (t.r + 9) * V.s + 2, a0 = (now / 900) % TAU;
  ctx.strokeStyle = color; ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(p[0], p[1], r, a0 + i * (TAU / 4), a0 + i * (TAU / 4) + 0.9); ctx.stroke(); }
}

/* ---------- 演出 ---------- */
const FX = { items: [] };
// dur ミリ秒のあいだ、毎フレーム draw(ctx, k) を呼ぶ（k: 0→1）。終わったら解決するPromiseを返す
function fxAdd(dur, draw, delay) {
  return new Promise((resolve) => { FX.items.push({ t0: performance.now() + (delay || 0) / G.speed, dur: dur / G.speed, draw, resolve }); });
}
function fxDraw(ctx, now) {
  const keep = [];
  for (const it of FX.items) {
    const k = (now - it.t0) / it.dur;
    if (k < 0) { keep.push(it); continue; }
    ctx.save();
    it.draw(ctx, Math.min(1, k));
    ctx.restore();
    if (k >= 1) it.resolve(); else keep.push(it);
  }
  FX.items = keep;
}
// up: 画面上でどれだけ上にずらすか（px）。小さい画面でも文字どうしが重ならないように、画面の単位で指定する
function fxText(x, y, text, color, size, delay, up) {
  return fxAdd(950, (ctx, k) => {
    const p = w2s(x, y), fs = Math.max(11, size * Math.max(0.7, V.s));
    ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    ctx.font = fs + 'px ' + FONT_BIG; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const yy = p[1] - 14 - (up || 0) - 26 * (1 - Math.pow(1 - k, 3));
    ctx.lineWidth = 4; ctx.strokeStyle = '#0a0e1c'; ctx.strokeText(text, p[0], yy);
    ctx.fillStyle = color; ctx.fillText(text, p[0], yy);
  }, delay);
}
function fxBurst(x, y, radius, color, dur, delay) {
  return fxAdd(dur || 420, (ctx, k) => {
    const p = w2s(x, y), r = radius * V.s * (0.25 + 0.75 * Math.pow(k, 0.5));
    ctx.globalAlpha = (1 - k) * 0.85;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.stroke();
  }, delay);
}
const easeIO = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
// 機体を道すじに沿って動かす（見た目だけ。位置そのものは呼ぶ側が先に書きかえておく）
function fxMove(u, pts) {
  const seg = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = dist(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]); seg.push(d); total += d; }
  if (total < 1) return Promise.resolve();
  u.ax = pts[0][0]; u.ay = pts[0][1];
  return fxAdd(clamp(total / 0.6, 160, 900), (ctx, k) => {
    if (k >= 1) { u.ax = u.ay = undefined; return; }
    let d = easeIO(k) * total;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i] || i === seg.length - 1) {
        const t = seg[i] ? Math.min(1, d / seg[i]) : 1;
        u.ax = lerp(pts[i][0], pts[i + 1][0], t); u.ay = lerp(pts[i][1], pts[i + 1][1], t);
        break;
      }
      d -= seg[i];
    }
  });
}

/* ---------- 1フレームぶん描く ---------- */
function drawFrame(now) {
  const ctx = V.ctx, st = G.st;
  if (!ctx || !V.w) return;
  setScreen(ctx, V);
  ctx.clearRect(0, 0, V.w, V.h);
  if (!st) return;
  if (!terrainCache || terrainCache.map !== st.map) buildTerrainCache(st.map);
  ctx.drawImage(terrainCache.cv, 0, 0, V.w, V.h);

  drawPoints(ctx, st, now);
  if (G.danger) { const ov = dangerOverlay(); if (ov) drawOverlay(ctx, ov); }
  const stp = G.step;
  if (stp) {   // 回避ステップ：動ける範囲
    drawOverlay(ctx, reachOverlay(stp.reach, true));
    const p = w2s(stp.unit.x, stp.unit.y);
    ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 3; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now / 160);
    ctx.beginPath(); ctx.arc(p[0], p[1], stp.unit.r * V.s + 6, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  const sel = G.sel && G.sel.alive ? G.sel : null;
  const ins = G.inspect && G.inspect.alive && !G.inspect.isBase ? G.inspect : null;
  if (ins && G.inspectReach) drawOverlay(ctx, reachOverlay(G.inspectReach, ins.side === viewSide()));
  if (sel && G.reach && !sel.moved && !G.busy) {
    drawOverlay(ctx, reachOverlay(G.reach, true));
    const p = w2s(sel.x, sel.y);    // 「まっすぐ進めばここまで」の円
    ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5; ctx.setLineDash([2, 6]);
    ctx.beginPath(); ctx.arc(p[0], p[1], sel.move * V.s, 0, TAU); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 1;
  }

  for (const b of st.bases) drawBase(ctx, b);

  const ghost = sel && G.ghost ? G.ghost : null;
  if (ins) drawRings(ctx, ins, ins.x, ins.y, false, 0.6);
  if (sel && !G.busy) {
    if (ghost && ghost.valid) drawRings(ctx, sel, ghost.x, ghost.y, true, 0.9);
    else drawRings(ctx, sel, ux(sel), uy(sel), sel.moved, 0.9);
  }

  const list = st.units.filter((u) => u.alive || u.dying).sort((a, b) => w2s(ux(a), uy(a))[1] - w2s(ux(b), uy(b))[1]);
  for (const u of list) {
    const p = w2s(ux(u), uy(u)), r = u.r * V.s;
    if (u === sel) {
      ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 3; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now / 160);
      ctx.beginPath(); ctx.arc(p[0], p[1] - (u.fly ? r * 0.3 : 0), r + (u.def.rarity === 'UR' ? 9 : 5), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    }
    let flash = 0;
    if (u.flashT) { flash = 1 - (now - u.flashT) / 260; if (flash <= 0) { flash = 0; u.flashT = 0; } }
    drawToken(ctx, p[0], p[1], r, u.def, u.side, { done: u.done && st.side === u.side && st.winner < 0, flash: flash * 0.85 });
    drawBars(ctx, p[0], p[1], r, u);
  }

  if (sel && !G.busy) for (const t of G.hot) drawReticle(ctx, t, now, t.side === sel.side ? '#7ef0a0' : '#ffcf4a');   // 緑＝修理・補給できる味方
  if (G.target) drawReticle(ctx, G.target, now, sel && G.target.side === sel.side ? '#7ef0a0' : '#ff5d6c');
  if (G.target && sel && !G.busy && G.target.side !== sel.side) {   // 挟み撃ちになるなら、はさんでいる味方と線でつなぐ
    const pa = pincerAlly(st, sel, G.target);
    if (pa) {
      const a = w2s(sel.x, sel.y), t = w2s(G.target.x, G.target.y), b = w2s(pa.x, pa.y);
      ctx.strokeStyle = '#ffcf4a'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.85; ctx.setLineDash([3, 5]); ctx.lineDashOffset = -now / 40;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(t[0], t[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
    }
  }
  if (stp && stp.ghost) {
    const p = w2s(stp.ghost.x, stp.ghost.y), a = w2s(stp.unit.x, stp.unit.y);
    ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    drawToken(ctx, p[0], p[1], stp.unit.r * V.s, stp.unit.def, stp.unit.side, { alpha: 0.6 });
  }
  if (ghost && !G.busy) {
    const p = w2s(ghost.x, ghost.y), r = sel.r * V.s;
    if (ghost.valid) {
      const a = w2s(sel.x, sel.y);
      ctx.strokeStyle = '#fff'; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
      drawToken(ctx, p[0], p[1], r, sel.def, sel.side, { alpha: 0.6 });
    } else {
      ctx.strokeStyle = '#ff5d6c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p[0] - 8, p[1] - 8); ctx.lineTo(p[0] + 8, p[1] + 8); ctx.moveTo(p[0] + 8, p[1] - 8); ctx.lineTo(p[0] - 8, p[1] + 8); ctx.stroke();
    }
  }
  if (G.focus) {   // 攻撃の矢印
    const a = w2s(ux(G.focus.att), uy(G.focus.att)), b = w2s(ux(G.focus.tgt), uy(G.focus.tgt));
    ctx.strokeStyle = TEAM_COL[G.focus.att.side].light; ctx.lineWidth = 2; ctx.globalAlpha = 0.8; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -now / 30;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.globalAlpha = 1;
    drawReticle(ctx, G.focus.tgt, now, G.focus.tgt.side === G.focus.att.side ? '#7ef0a0' : '#ff5d6c');
  }
  fxDraw(ctx, now);
}
