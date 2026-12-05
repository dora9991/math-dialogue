'use strict';
/* ============================================================
   cards.js — 機体カード（格納庫・ガチャで見せるカード）
   ・カードの枠はレアリティ（N=鋼／R=青／SR=金／UR=虹のホロ）、色はタイプで決まる。
   ・絵は art.js（tools/make-art.py が、絵のシートから作る）。<canvas data-art> に、明るい台と機体の絵を描く（drawUnitArt）。
     同じ絵を、戦場のコマ（tokenArt）と、戦闘シーン（battle.js）でも使う。
     絵が読みこめるまで・絵のない機体は、仮の絵（その機体の「射程リング」とタイプの印）を出す。
   ・大きいカード（.card.is-full）と、一覧用の小さいカード（.card.is-mini）は、同じ作りで大きさだけちがう。
     文字や余白はカードの幅を基準（cqw）にしているので、幅を変えれば全体が同じ比率で変わる。
   ============================================================ */

// カードの番号（data.js の UNIT_NO_ORDER の順）
function unitNo(d) { return d.no; }
// カードの絵（仮）の乱数の種。「タイプ × レアリティ」のマスごとに決め、同じマスの2体目からはずらす（はじめの32体の絵は、前のまま）
const ART_SEED = {};
{
  const seen = {};
  for (const d of UNIT_DEFS) {
    const cell = RARITY_ORDER.indexOf(d.rarity) * TYPE_ORDER.length + TYPE_ORDER.indexOf(d.type) + 1;
    seen[cell] = (seen[cell] || 0) + 1;
    ART_SEED[d.id] = (cell + 32 * (seen[cell] - 1)) * 977 + 13;
  }
}
// 格納庫でならべる順：タイプ → コスト（＝レアリティの順にもなる） → 番号（カードを前後に送るときも、この順）
const UNITS_SHELF = UNIT_DEFS.slice().sort((a, b) => TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) || a.cost - b.cost || unitNo(a) - unitNo(b));

// 能力のレーダー図：それぞれ「全機体の中でどのあたりか」に直して描く（[いちばん内側の値, いちばん外側の値]）
const STAT_RANGE = { hp: [60, 275], move: [120, 365], mob: [-4, 48], armor: [-0.04, 0.28], en: [40, 175] };
function radarSVG(d) {
  const ax = [['hp', d.hp], ['move', d.move], ['mob', d.mob], ['armor', d.armor], ['en', d.en]];
  const xy = (k, r) => { const a = ((-90 + k * 72) * Math.PI) / 180; return [(50 + Math.cos(a) * r).toFixed(1), (50 + Math.sin(a) * r).toFixed(1)]; };
  const ring = (r) => ax.map((_, k) => xy(k, r).join(',')).join(' ');
  const val = ax.map((a, k) => { const lim = STAT_RANGE[a[0]]; return xy(k, 44 * (0.16 + 0.84 * clamp((a[1] - lim[0]) / (lim[1] - lim[0]), 0, 1))).join(','); }).join(' ');
  const spokes = ax.map((_, k) => { const p = xy(k, 44); return `<line class="g" x1="50" y1="50" x2="${p[0]}" y2="${p[1]}"/>`; }).join('');
  const names = ['HP', '移動', '回避', '装甲', 'EN'], at = [[50, -1], [107, 39], [86, 101], [14, 101], [-7, 39]];
  const labels = names.map((t, k) => `<text x="${at[k][0]}" y="${at[k][1]}">${t}</text>`).join('');
  return `<svg class="c-radar" viewBox="-20 -11 140 118" aria-hidden="true"><polygon class="g" points="${ring(44)}"/><polygon class="g" points="${ring(29.5)}"/><polygon class="g" points="${ring(15)}"/>${spokes}<polygon class="v" points="${val}"/>${labels}</svg>`;
}

// 武器の特徴を、短い札にする（カード・命令パネル・格納庫で同じ言葉を使う）
function weaponTags(w) {
  const t = [];
  if (!w.afterMove) t.push('移動後×');
  if (w.indirect) t.push('壁ごし');
  if (w.blast) t.push(w.kind === 'support' ? 'まわりも' : '爆風');
  if (w.powHi > POW_HI) t.push('高出力');
  if (w.status) t.push(STATUS_NAME[w.status]);
  if (w.drain) t.push('EN吸収');
  if (w.push) t.push('ふっとばし');
  if (w.pierce) t.push('貫通');
  if (w.charge) t.push('突進');
  return t;
}
// 武器の「威力」の欄：支援は、なおす量・わたす量
function weaponPowLabel(w) { return w.kind === 'support' ? (w.effect === 'supply' ? '補給 ' : '修理 ') + w.pow : '威力 ' + w.pow; }

/* カード1枚。o: { mini（一覧用の小さいカード）, locked（まだ持っていない） } */
function cardHTML(d, o) {
  o = o || {};
  const cls = `card rar-${d.rarity} type-${d.type} ${o.mini ? 'is-mini' : 'is-full'}${o.locked ? ' locked' : ''}`;
  const head = `<div class="c-head"><span class="c-cost">${d.cost}</span><b class="c-name">${d.name}</b><span class="c-rar">${d.rarity}</span></div>`;
  const art = `<div class="c-art"><canvas data-art="${d.id}" width="${o.mini ? 220 : 600}" height="${o.mini ? 250 : 330}"></canvas>${
    o.mini ? '' : `<span class="c-type">${TYPE_NAME[d.type]}</span><span class="c-no">No.${String(unitNo(d)).padStart(2, '0')}</span>`}${
    o.locked ? '<span class="c-lock">未入手</span>' : ''}</div>`;
  if (o.mini) return `<div class="${cls}"><div class="card-frame"><div class="card-body">${head}${art}</div><i class="c-sheen"></i></div></div>`;
  const nums = [['HP', d.hp], ['EN', d.en], ['装甲', Math.round(d.armor * 100) + '%'], ['回避', d.mob], ['移動', d.move + (d.fly ? '（飛行）' : '')]]
    .map((n) => `<div><dt>${n[0]}</dt><dd>${n[1]}</dd></div>`).join('');
  const weapons = d.weapons.map((w, i) => {
    const tags = weaponTags(w).map((t) => `<i>${t}</i>`).join('');
    return `<li><span class="w-dot" style="background:${RING_COL[i]}"></span><b>${w.name}</b>${tags}<span class="w-num">射程 ${w.min}–${w.max}</span><span class="w-num">${weaponPowLabel(w)}</span></li>`;
  }).join('');
  return `<div class="${cls}"><div class="card-frame"><div class="card-body">
      ${head}${art}
      <div class="c-stats">${radarSVG(d)}<dl class="c-nums">${nums}</dl></div>
      <ul class="c-weapons">${weapons}</ul>
      <p class="c-flavor">${d.blurb}</p>
    </div><i class="c-foil"></i><i class="c-spark"></i><i class="c-sheen"></i><i class="c-glare"></i></div></div>`;
}
// カードの裏（ガチャで、めくる前に見えている面）
function cardBackHTML() {
  return '<div class="card back is-mini"><div class="card-frame"><div class="card-body"><span class="b-mark">MT</span></div></div></div>';
}

/* ---------- 仮の絵：射程リングとタイプの印（機体の絵が読みこめるまで・絵のない機体に出す） ---------- */
function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')';
}
/* ---------- 機体の絵（art.js。tools/make-art.py が作る） ----------
   絵は背景を透明にして持っている。同じ絵を、カード・戦場のコマ（丸く切りぬく）・戦闘シーン（そのまま立たせる）で使う。
   カードでは、明るい台の上に「乗算」で重ねる（うすい光やもやが、台の色になじむ）。
   画像の読みこみが終わるまでは、下の「仮の絵」を出しておき、終わったら出ているカードを描き直す。 */
const ART = { img: null };
if (typeof Image !== 'undefined' && typeof UNIT_ART !== 'undefined') {
  const im = new Image();
  im.onload = () => {
    ART.img = im;
    if (typeof document === 'undefined') return;
    for (const cv of document.querySelectorAll('canvas[data-art]')) delete cv.dataset.done;
    paintCards(document);
    if (document.getElementById('heroArt') && typeof drawHero === 'function') drawHero();
  };
  im.src = UNIT_ART.src;
}
// 機体の絵の場所 [x, y, 幅, 高さ]（まだ読みこめていない・絵のない機体は null）
function artOf(def) { return ART.img && def && UNIT_ART.rects[def.id] ? UNIT_ART.rects[def.id] : null; }
/* 戦場のコマに使う絵：機体の絵を丸く切りぬいたもの（軍の色がにじむ、明るい台の上）。
   青軍は右向き、赤軍は左向きにそろえる。機体・軍・行動済みの組ごとに、1回だけ作る */
const TOKEN_ART = {};
function tokenArt(def, side, done) {
  const r = artOf(def);
  if (!r) return null;
  const key = def.id + side + (done ? 'd' : '');
  if (TOKEN_ART[key]) return TOKEN_ART[key];
  const N = 160, cv = document.createElement('canvas');
  cv.width = cv.height = N;
  const c = cv.getContext('2d'), col = TEAM_COL[side], d = UNIT_ART.disc[def.id];
  c.beginPath(); c.arc(N / 2, N / 2, N / 2, 0, TAU); c.clip();
  const g = c.createRadialGradient(N * 0.5, N * 0.4, 0, N * 0.5, N * 0.5, N * 0.58);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, mixHex(col.light, '#ffffff', 0.45)); g.addColorStop(1, mixHex(col.main, '#ffffff', 0.3));
  c.fillStyle = g; c.fillRect(0, 0, N, N);
  const k = (N / 2) / d[2], flip = UNIT_ART.face[def.id] * (side === 0 ? 1 : -1) < 0;
  c.save();
  c.translate(N / 2, N / 2); if (flip) c.scale(-1, 1);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.drawImage(ART.img, r[0], r[1], r[2], r[3], -d[0] * k, -d[1] * k, r[2] * k, r[3] * k);
  c.restore();
  // ふちに、うすい影（丸みが出る）。行動済みは、全体を暗くする
  const sh = c.createRadialGradient(N / 2, N / 2, N * 0.34, N / 2, N / 2, N * 0.52);
  sh.addColorStop(0, 'rgba(10,14,28,0)'); sh.addColorStop(1, 'rgba(10,14,28,0.34)');
  c.fillStyle = sh; c.fillRect(0, 0, N, N);
  if (done) { c.fillStyle = 'rgba(10,14,28,0.52)'; c.fillRect(0, 0, N, N); }
  return (TOKEN_ART[key] = cv);
}
function hexA(hex, a) { const p = parseInt(hex.slice(1), 16); return 'rgba(' + ((p >> 16) & 255) + ',' + ((p >> 8) & 255) + ',' + (p & 255) + ',' + a + ')'; }
// カードの絵：明るい台（タイプの色がふちににじむ）＋ 機体の絵
function drawUnitArt(cv, d, r) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, col = TYPE_COLOR[d.type];
  // 画面に見えている範囲（canvas は object-fit: cover で、はしが切れる）
  let vw = W, vh = H;
  if (cv.clientWidth > 0 && cv.clientHeight > 0) { const a = cv.clientWidth / cv.clientHeight; if (a < W / H) vw = H * a; else vh = W / a; }
  const cx = W / 2, cy = H / 2, R = Math.hypot(vw, vh) / 2;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const bg = c.createRadialGradient(cx, cy * 1.04, 0, cx, cy * 1.04, R * 1.05);
  bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.5, mixHex(col, '#ffffff', 0.86)); bg.addColorStop(0.82, mixHex(col, '#ffffff', 0.56)); bg.addColorStop(1, mixHex(col, '#1a2036', 0.3));
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  // 台の地模様：まん中から広がる光のすじ（タイプの色で、うすく）
  const rnd = makeRng(ART_SEED[d.id]);
  c.save(); c.translate(cx, cy * 1.04); c.fillStyle = hexA(col, 1);
  for (let i = 0; i < 14; i++) {
    const a = rnd() * TAU, wd = 0.03 + rnd() * 0.07;
    c.globalAlpha = 0.05 + rnd() * 0.07;
    c.beginPath(); c.moveTo(Math.cos(a) * R * 0.2, Math.sin(a) * R * 0.2); c.lineTo(Math.cos(a - wd) * R * 1.3, Math.sin(a - wd) * R * 1.3); c.lineTo(Math.cos(a + wd) * R * 1.3, Math.sin(a + wd) * R * 1.3); c.closePath(); c.fill();
  }
  c.restore();
  // 機体：見えている範囲におさめる。小さいカードは、たて長で絵が小さくなりすぎるので、少し大きめに（はしが少し切れてもよい）
  const mini = W < 300;
  let k = Math.min((vw * 0.94) / r[2], (vh * 0.86) / r[3]);
  if (mini) k = Math.min(k * 1.3, (vh * 0.8) / r[3]);
  const dw = r[2] * k, dh = r[3] * k;
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  c.globalCompositeOperation = 'multiply';
  c.drawImage(ART.img, r[0], r[1], r[2], r[3], cx - dw / 2, cy * 1.02 - dh / 2, dw, dh);
  c.globalCompositeOperation = 'source-over';
  // ふちを少し暗く
  const vg = c.createRadialGradient(cx, cy, R * 0.62, cx, cy, R * 1.08);
  vg.addColorStop(0, 'rgba(8,11,23,0)'); vg.addColorStop(1, 'rgba(8,11,23,0.42)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
function drawCardArt(cv, d) {
  const art = ART.img && UNIT_ART.rects[d.id];
  if (art) { drawUnitArt(cv, d, art); return; }
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, col = TYPE_COLOR[d.type];
  const rnd = makeRng(ART_SEED[d.id]), u = Math.min(W, H);
  const cx = W * 0.5, cy = H * 0.56;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, W, H);
  // 背景：タイプの色がにじむ、暗い金属板
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#080b17'); bg.addColorStop(1, mixHex(col, '#080b17', 0.6));
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const glow = c.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.62);
  glow.addColorStop(0, mixHex(col, '#ffffff', 0.15)); glow.addColorStop(0.4, mixHex(col, '#080b17', 0.55)); glow.addColorStop(1, 'rgba(8,11,23,0)');
  c.globalAlpha = 0.75; c.fillStyle = glow; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
  // タイプごとの地模様
  c.save();
  c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = Math.max(1, u / 220); c.lineCap = 'round';
  if (d.type === 'melee') {                 // 斬りつけた跡
    for (let i = 0; i < 9; i++) {
      const x = rnd() * W * 1.2 - W * 0.1, y = rnd() * H, len = u * (0.35 + rnd() * 0.6), wd = u * (0.006 + rnd() * 0.02);
      c.globalAlpha = 0.07 + rnd() * 0.12;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * 0.82, y - len * 0.57 - wd); c.lineTo(x + len * 0.82, y - len * 0.57 + wd); c.closePath(); c.fill();
    }
  } else if (d.type === 'shoot') {          // 照準の目盛り
    c.globalAlpha = 0.09;
    for (let x = cx % (u / 7); x < W; x += u / 7) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = cy % (u / 7); y < H; y += u / 7) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.globalAlpha = 0.2; c.lineWidth = Math.max(1, u / 150);
    c.beginPath(); c.moveTo(0, cy); c.lineTo(W, cy); c.moveTo(cx, 0); c.lineTo(cx, H); c.stroke();
  } else if (d.type === 'arty') {           // 山なりの弾道と着弾
    for (let i = 0; i < 5; i++) {
      const x1 = W * (0.62 + rnd() * 0.36), y1 = H * (0.2 + rnd() * 0.7), top = H * (0.02 + rnd() * 0.25);
      c.globalAlpha = 0.13 + rnd() * 0.1; c.setLineDash([u / 40, u / 30]);
      c.beginPath(); c.moveTo(-W * 0.05, H * 1.02); c.quadraticCurveTo(W * 0.4, top - H * 0.5, x1, y1); c.stroke();
      c.setLineDash([]); c.beginPath(); c.arc(x1, y1, u * 0.035, 0, TAU); c.stroke();
    }
  } else if (d.type === 'mobile') {         // 風を切る線
    for (let i = 0; i < 14; i++) {
      const y = rnd() * H, x = rnd() * W, len = u * (0.3 + rnd() * 0.8);
      const g = c.createLinearGradient(x, 0, x + len, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)');
      c.globalAlpha = 0.1 + rnd() * 0.16; c.strokeStyle = g; c.lineWidth = Math.max(1, u * (0.004 + rnd() * 0.012));
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y - len * 0.18); c.stroke();
    }
  } else {                                  // 装甲板（六角）
    const s = u / 9; c.globalAlpha = 0.1;
    for (let row = -1; row * s * 0.87 < H + s; row++) for (let k = -1; k * s * 1.5 < W + s; k++) {
      const hx = k * s * 1.5 + ((row & 1) ? s * 0.75 : 0), hy = row * s * 0.87;
      c.beginPath();
      for (let a = 0; a < 6; a++) { const t = (a / 6) * TAU; c[a ? 'lineTo' : 'moveTo'](hx + Math.cos(t) * s * 0.5, hy + Math.sin(t) * s * 0.5); }
      c.closePath(); c.stroke();
    }
  }
  c.restore();
  // 大きなタイプの印（うすく）
  c.globalAlpha = 0.1;
  const gr = u * 0.62;
  c.drawImage(glyphSprite(TYPE_GLYPH[d.type], 60), cx - gr, cy - gr, gr * 2, gr * 2);
  c.globalAlpha = 1;
  // この機体の射程リング（全機体で同じ縮尺。狙撃機は絵からはみ出すほど大きく、格闘機は小さい）
  const k = (Math.max(W, H) * 0.56) / 640;
  d.weapons.forEach((w, i) => {
    c.strokeStyle = RING_COL[i]; c.lineWidth = Math.max(1.5, u / 110);
    c.globalAlpha = 0.9; c.setLineDash([]);
    c.beginPath(); c.arc(cx, cy, w.max * k, 0, TAU); c.stroke();
    c.globalAlpha = 0.09; c.fillStyle = RING_COL[i]; c.fill();
    if (w.min > 0) { c.globalAlpha = 0.7; c.lineWidth = Math.max(1, u / 180); c.setLineDash([u / 60, u / 45]); c.beginPath(); c.arc(cx, cy, w.min * k, 0, TAU); c.stroke(); }
  });
  c.setLineDash([]); c.globalAlpha = 1;
  // 機体（仮のコマ）
  drawToken(c, cx, cy, u * 0.15, d, 0);
  // ふちを暗く
  const vg = c.createRadialGradient(cx, cy, u * 0.3, cx, cy, Math.max(W, H) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  c.fillStyle = vg; c.fillRect(0, 0, W, H);
}
function paintCards(root) {
  for (const cv of root.querySelectorAll('canvas[data-art]')) {
    if (cv.dataset.done) continue;
    drawCardArt(cv, UNIT_BY_ID[cv.dataset.art]);
    cv.dataset.done = '1';
  }
}

/* ---------- 大きいカードの動き：なぞると傾き、光の反射が動く。さわっていない間は、ゆっくりゆれる ---------- */
const CardFx = { el: null, hold: false, px: 0, py: 0, tx: 0, ty: 0, calm: false };
function bindBigCard() {
  const el = document.getElementById('bigCard');
  CardFx.el = el; CardFx.hold = false; CardFx.px = CardFx.py = CardFx.tx = CardFx.ty = 0;
  CardFx.calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (!el) return;
  const aim = (e) => {
    const r = el.getBoundingClientRect();
    CardFx.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    CardFx.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  };
  el.addEventListener('pointerdown', (e) => { CardFx.hold = true; try { el.setPointerCapture(e.pointerId); } catch (_) { /* 古いブラウザ */ } aim(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || CardFx.hold) { CardFx.hold = true; aim(e); } });
  const rest = () => { CardFx.hold = false; };
  el.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') rest(); });
  el.addEventListener('pointerleave', rest);
  el.addEventListener('pointercancel', rest);
}
// 毎フレーム呼ぶ（main.js のループから）
function cardTick(now) {
  const el = CardFx.el;
  if (!el || !el.isConnected) { CardFx.el = null; return; }
  if (!CardFx.hold) {           // さわっていない：ゆっくりゆれて、ホロの光り方が見えるように
    CardFx.tx = CardFx.calm ? 0 : Math.sin(now / 1700) * 0.55;
    CardFx.ty = CardFx.calm ? 0 : Math.cos(now / 2300) * 0.4;
  }
  CardFx.px += (CardFx.tx - CardFx.px) * 0.14;
  CardFx.py += (CardFx.ty - CardFx.py) * 0.14;
  el.style.setProperty('--px', CardFx.px.toFixed(3));
  el.style.setProperty('--py', CardFx.py.toFixed(3));
}
