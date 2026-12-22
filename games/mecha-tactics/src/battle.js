'use strict';
/* ============================================================
   battle.js — 戦闘シーン（カットイン → 横から見た戦闘 → 結果）
   攻撃が決着したあとで呼ばれ、「もう決まっている結果」を見せるだけ（ルールには関わらない）。
     playBattleScene(spec) … 1回ぶんの攻撃を見せる。終わるかスキップされたら解決する Promise を返す
     endBattleScene()      … シーンを閉じる（何度呼んでもよい）
   spec = { att, tgt, w, res:{miss,crit,dmg,heal,supply,killed}, reaction:{type}, before:{attHp,attEn,tgtHp,tgtEn},
            isCounter, hold }　hold=true なら、終わってもシーンを開いたまま待つ（このあと反撃が続くとき）
   ・機体は、カードと同じ絵（art.js）をそのまま立たせて動かす：ふみこむ・のけぞる・ふっとぶ・白く光る・爆発する。
     絵は1枚なので、体の「かたむき・のびちぢみ・ゆれ・残像」で動きを出す。光や火花は、すべてここで描いている（画像は使わない）。
     基地と、絵がまだ読みこめていないときだけ、タイプごとのシルエット（paintMech・paintBase）で描く。
   ・時間は「等速でのミリ秒」で書いてあり、実際の進み方は G.speed 倍（テストの早回し）。
   ・画面は 800×480 の決まった広さとして描き、ステージの大きさに合わせて拡大縮小する。
   ============================================================ */
const SCENE_W = 800, SCENE_H = 480, SCENE_GROUND = 398;
const SCENE_HOME = [205, 595];                       // 左（青軍）・右（赤軍）の立ち位置
const BS = {
  el: null, cv: null, ctx: null, scale: 1, dpr: 1,
  active: false, idle: false, skip: false, spec: null, plan: null, t0: 0, raf: 0, resolve: null, cueI: 0,
  count: 0, skipped: 0, calm: false, spr: [null, null], rim: new Map(), tinted: new Map(), cutSpr: null, bg: null, battleId: 0,
};

/* ---------- 武器の動きの種類 ---------- */
const ANIM_TIME = {   // [動きの長さ, 当たる瞬間, 撃つ瞬間]（ミリ秒）
  slash: [950, 430, 0], punch: [900, 400, 0], claw: [1000, 430, 0], lance: [900, 400, 0], hammer: [1100, 560, 0],
  beam: [900, 400, 300], bullets: [1150, 820, 300], cannon: [1250, 660, 480], rail: [880, 440, 420], missile: [1350, 920, 220], wave: [1000, 540, 300],
  repair: [1000, 480, 280], supply: [1000, 480, 280],
};
const ANIM_MELEE = { slash: 1, punch: 1, claw: 1, lance: 1, hammer: 1 };
// 武器 w の動き。w.anim があればそれ。なければ種類（と、名前の手がかり）から決める
function weaponAnim(w) {
  if (w.anim) return ANIM_TIME[w.anim] ? w.anim : 'beam';
  const n = w.name || '';
  if (w.kind === 'support') return w.effect === 'supply' ? 'supply' : 'repair';
  if (w.kind === 'melee') {
    if (/ハンマー/.test(n)) return 'hammer';
    if (/ランス|ハルバード|パイル/.test(n)) return 'lance';
    if (/パンチ|ナックル|クラッシュ|バッシュ|ロッド|スパナ/.test(n)) return 'punch';
    if (/クロー|ウイング/.test(n)) return 'claw';
    return 'slash';
  }
  if (w.indirect) return 'missile';
  if (w.blast) return 'cannon';
  if (/マシンガン|バルカン|ガトリング|ニードル/.test(n)) return 'bullets';
  if (/キャノン|砲/.test(n)) return 'cannon';
  if (!w.afterMove && w.max >= 400) return 'rail';
  return 'beam';
}

/* ---------- 流れの組み立て ---------- */
function scenePlan(spec) {
  const anim = spec.att.isBase ? 'cannon' : weaponAnim(spec.w), T = ANIM_TIME[anim];
  const melee = !!ANIM_MELEE[anim], support = spec.w.kind === 'support';
  const res = spec.res || {}, hit = !res.miss;
  const guard = hit && !!spec.reaction && spec.reaction.type === 'guard';
  const ko = !!(res.killed && res.killed.indexOf(spec.tgt) >= 0);
  const calm = BS.calm;
  const cut = calm ? 300 : spec.isCounter ? 430 : 640;
  const hs = hit && !support && !calm ? (res.crit ? 120 : melee || anim === 'cannon' ? 60 : 0) : 0;   // 当たった瞬間に時間を止める長さ
  const act = T[0] + hs, hold = (calm ? 420 : 620) + (ko ? 380 : 0), out = spec.hold ? 0 : 180;
  const attLeft = spec.att.side === 0;                // 攻撃側が左に立つか（青軍は左、赤軍は右）
  const rnd = makeRng(1 + BS.count * 7919);
  const r = []; for (let i = 0; i < 96; i++) r.push(rnd());
  const p = { anim, melee, support, hit, guard, ko, calm, cut, ti: T[1], tf: T[2], hs, act, hold, out, total: cut + act + hold + out, attLeft, r, cues: [] };
  // 効果音：いつ・どの音を鳴らすか
  const cue = (t, name) => p.cues.push([t, name]);
  cue(0, spec.isCounter ? 'sc_cutin2' : 'sc_cutin');
  const a0 = cut, tHit = a0 + p.ti;
  if (melee) cue(a0 + 200, 'sc_dash');
  else if (anim === 'cannon' || anim === 'rail') cue(a0 + 40, 'sc_charge');
  if (anim === 'beam') cue(a0 + p.tf, 'sc_beam');
  if (anim === 'bullets') for (let i = 0; i < 6; i++) cue(a0 + p.tf + i * 85, 'sc_bullet');
  if (anim === 'cannon') cue(a0 + p.tf, 'sc_cannon');
  if (anim === 'rail') cue(a0 + p.tf, 'sc_rail');
  if (anim === 'missile') cue(a0 + p.tf, 'sc_missile');
  if (anim === 'wave') cue(a0 + p.tf, 'sc_wave');
  if (support) cue(tHit, 'sc_heal');
  else if (!hit) cue(tHit - 60, 'sc_miss');
  else {
    if (melee) cue(tHit, 'sc_' + anim);
    if (anim === 'cannon' || anim === 'missile') cue(tHit, 'sc_explode');
    cue(tHit + 10, res.crit ? 'sc_crit' : guard ? 'sc_guard' : 'sc_hit');
    if (ko) cue(tHit + p.hs + 300, 'sc_ko');
  }
  p.cues.sort((x, y) => x[0] - y[0]);
  return p;
}

/* ---------- 開く・閉じる・進める ---------- */
function sceneOpen() {
  if (!BS.el) {
    BS.el = document.getElementById('scene');
    BS.cv = document.getElementById('sceneCv');
    BS.ctx = BS.cv.getContext('2d');
    BS.el.addEventListener('pointerdown', (e) => { e.preventDefault(); sceneSkip(); });
  }
  BS.calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  BS.el.hidden = false;
  sceneFit();
}
/* ステージに収まるいちばん大きい 5:3 の枠にする。
   パネルが出ているとき（反撃のメーターを止めるあいだ）は、パネルにかくれない側の、いちばん広いところに収める */
function sceneFit() {
  if (!BS.el || BS.el.hidden) return;
  const st = document.getElementById('stage'), aw = st.clientWidth, ah = st.clientHeight;
  if (aw < 20 || ah < 20) return;
  let pad = [0, 0, 0, 0], fw = aw, fh = ah;              // 上・右・下・左にあける幅
  const pn = document.getElementById('panel');
  if (pn && !pn.hidden) {
    const sr = st.getBoundingClientRect(), r = pn.getBoundingClientRect(), g = 6;
    const l = r.left - sr.left, t = r.top - sr.top, rr = sr.right - r.right, b = sr.bottom - r.bottom;
    let best = -1;
    for (const c of [[0, aw - l + g, 0, 0], [0, 0, 0, aw - rr + g], [0, 0, ah - t + g, 0], [ah - b + g, 0, 0, 0]]) {   // パネルの左・右・上・下
      const w = aw - c[1] - c[3], h = ah - c[0] - c[2], k = Math.min(w / SCENE_W, h / SCENE_H);
      if (k > best) { best = k; pad = c; fw = w; fh = h; }
    }
  }
  const padCss = pad.map((v) => Math.max(0, Math.round(v)) + 'px').join(' ');
  if (BS.el.style.padding !== padCss) BS.el.style.padding = padCss;
  const s = Math.max(0.2, Math.min(fw / SCENE_W, fh / SCENE_H, 1.15));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.floor(SCENE_W * s), h = Math.floor(SCENE_H * s);
  if (BS.scale === s && BS.dpr === dpr && BS.cv.width === Math.round(w * dpr)) return;
  BS.scale = s; BS.dpr = dpr;
  BS.cv.style.width = w + 'px'; BS.cv.style.height = h + 'px';
  BS.cv.width = Math.round(w * dpr); BS.cv.height = Math.round(h * dpr);
}
function sceneClose() {
  BS.active = false; BS.idle = false; BS.spec = null; BS.plan = null;
  if (BS.el) BS.el.hidden = true;
}
function endBattleScene() {
  const r = BS.resolve;
  BS.resolve = null;
  sceneClose();
  if (r) r();
}
// タップでスキップ：残りを飛ばして、結果だけ出す
function sceneSkip() {
  if (!BS.active || BS.skip) return;
  if (performance.now() - BS.t0 < 140) return;        // 開いた直後の押しまちがいは無視
  BS.skip = true; BS.skipped++;
}
function playBattleScene(spec) {
  return new Promise((resolve) => {
    const cont = BS.idle;                              // 前の攻撃のシーンが開いたまま（反撃）
    sceneOpen();
    if (BS.resolve) { const r = BS.resolve; BS.resolve = null; r(); }
    BS.count++;
    BS.spec = spec; BS.plan = scenePlan(spec); BS.plan.cont = cont;
    BS.t0 = performance.now(); BS.cueI = 0; BS.skip = false; BS.active = true; BS.idle = false; BS.resolve = resolve;
    BS.battleId = G.battleId;
    if (!BS.raf) BS.raf = requestAnimationFrame(sceneLoop);
  });
}
function sceneLoop(now) {
  BS.raf = 0;
  if (!BS.el || BS.el.hidden) return;
  if (BS.battleId !== G.battleId) { endBattleScene(); return; }      // 対戦が打ち切られた（タイトルにもどった等）
  sceneFit();
  if (BS.active) {
    const p = BS.plan;
    let t = (now - BS.t0) * G.speed;
    if (BS.skip) t = p.total;
    while (BS.cueI < p.cues.length && p.cues[BS.cueI][0] <= t) { if (!BS.skip) Snd.play(p.cues[BS.cueI][1]); BS.cueI++; }
    sceneFrame(BS.spec, p, Math.min(t, p.total), now);
    if (t >= p.total) {
      const r = BS.resolve;
      BS.resolve = null; BS.active = false;
      if (BS.spec.hold) BS.idle = true; else sceneClose();
      if (r) r();
    }
  } else if (BS.idle && BS.spec) sceneFrame(BS.spec, BS.plan, BS.plan.cut + BS.plan.act + BS.plan.hold, now);
  if (!BS.el.hidden) BS.raf = requestAnimationFrame(sceneLoop);
}
// 画面の確認用：決まった時刻の1コマだけ描く（テストやスクリーンショットから呼ぶ）
function sceneDebug(spec, t) {
  sceneOpen();
  BS.count++;
  BS.spec = spec; BS.plan = scenePlan(spec); BS.active = false; BS.idle = false;
  sceneFrame(spec, BS.plan, t === undefined ? BS.plan.total : t, 1000);
  return BS.plan;
}

/* ---------- 小さな道具 ---------- */
const eOut = (k) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const eIn = (k) => Math.pow(clamp(k, 0, 1), 3);
const eIO = (k) => { k = clamp(k, 0, 1); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);       // t が a→b のどこにいるか（0〜1）
const fpx = (v, minPx) => Math.max(v, minPx / BS.scale);          // 文字の大きさ：小さい画面でも minPx は下回らない
function rarityTrim(def, t) {
  const r = def && def.rarity;
  if (r === 'UR') return 'hsl(' + ((t / 6) % 360) + ',95%,72%)';
  return r === 'SR' ? '#ffcf4a' : r === 'R' ? '#7fd0ff' : '#aab3c8';
}
// 2つの色をまぜる（'#rrggbb' を返す。mixHex は 'rgb()' を返すので、透明度をつけたいときはこちら）
function mixH(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  let o = 0;
  for (const sh of [16, 8, 0]) o |= Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t) << sh;
  return '#' + o.toString(16).padStart(6, '0');
}
// font は「書体」か「太さ 書体」（例：'700 ' + FONT_UI）
function sceneText(c, text, x, y, size, fill, stroke, align, font) {
  const f = font || FONT_BIG, m = /^(\d{3})\s+(.*)$/.exec(f);
  c.font = (m ? m[1] + ' ' : '') + size + 'px ' + (m ? m[2] : f);
  c.textAlign = align || 'center'; c.textBaseline = 'middle';
  if (stroke) { c.lineJoin = 'round'; c.lineWidth = Math.max(3, size * 0.16); c.strokeStyle = stroke; c.strokeText(text, x, y); }
  c.fillStyle = fill; c.fillText(text, x, y);
}

/* ---------- 機体の絵（仮）：タイプごとのシルエット ----------
   足もとを原点、右向きで描く。arm は武器を持つ腕の角度（0＝まっすぐ前）。 */
const MECH_SHAPE = {
  melee: { torso: 17, hip: 11, leg: 9, sh: 11, head: 9, h: 100, weapon: 'sword', len: 100, crest: 'fin' },
  shoot: { torso: 16, hip: 11, leg: 9, sh: 10, head: 9, h: 100, weapon: 'rifle', len: 82, crest: 'antenna' },
  arty: { torso: 21, hip: 14, leg: 12, sh: 13, head: 8, h: 92, weapon: 'cannon', len: 92, crest: 'flat', stance: 1.3 },
  mobile: { torso: 13, hip: 9, leg: 7, sh: 9, head: 8, h: 98, weapon: 'claw', len: 50, crest: 'vfin', wings: 1, hover: 30 },
  guard: { torso: 24, hip: 16, leg: 13, sh: 16, head: 9, h: 94, weapon: 'shield', len: 48, crest: 'flat', stance: 1.25 },
  support: { torso: 17, hip: 12, leg: 9, sh: 10, head: 10, h: 96, weapon: 'tool', len: 46, crest: 'dish', pack: 1 },
  jammer: { torso: 15, hip: 10, leg: 8, sh: 12, head: 9, h: 100, weapon: 'orb', len: 44, crest: 'horns', cape: 1 },
  assault: { torso: 19, hip: 12, leg: 10, sh: 14, head: 9, h: 100, weapon: 'lance', len: 112, crest: 'spike', booster: 1 },
};
const mechShape = (def) => MECH_SHAPE[def && def.type] || MECH_SHAPE.shoot;
function mechScale(def) {
  if (!def || !def.rarity) return 1;
  return ({ N: 0.92, R: 1, SR: 1.07, UR: 1.15 }[def.rarity] || 1) * (0.84 + (def.r || 26) / 165);
}
function paintMech(c, def, side, arm, t) {
  const S = mechShape(def), col = TEAM_COL[side], acc = TYPE_COLOR[def.type] || '#aab3c8';
  const gold = def.rarity === 'SR' || def.rarity === 'UR', trim = gold ? '#ffcf4a' : col.light, ink = '#0a0e1c';
  const hipY = -44, shY = -S.h + 24, st = S.stance || 1;
  c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 2.4; c.strokeStyle = ink;
  const P = (pts, fill, noStroke) => {
    c.beginPath();
    for (let i = 0; i < pts.length; i++) c[i ? 'lineTo' : 'moveTo'](pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
    if (!noStroke) c.stroke();
  };
  const flick = 0.8 + 0.2 * Math.sin(t / 37);
  // 背中のもの
  if (S.wings) {
    P([[-6, shY + 2], [-78, shY - 44], [-64, shY - 8], [-30, shY + 18]], col.dark);
    P([[-6, shY + 14], [-64, shY + 2], [-52, shY + 24], [-22, shY + 32]], col.dark);
    P([[-30, shY - 8], [-66, shY - 32], [-58, shY - 14]], trim, true);
  }
  if (S.pack) {
    P([[-S.torso - 16, shY - 4], [-S.torso + 4, shY - 4], [-S.torso + 4, hipY - 2], [-S.torso - 16, hipY - 10]], col.dark);
    c.beginPath(); c.moveTo(-S.torso - 8, shY - 4); c.lineTo(-S.torso - 14, shY - 34); c.stroke();
    c.beginPath(); c.arc(-S.torso - 14, shY - 38, 9, Math.PI * 0.15, Math.PI * 1.15); c.fillStyle = trim; c.fill(); c.stroke();
  }
  if (S.cape) P([[-S.torso + 4, shY + 2], [-S.torso - 26, hipY + 30], [-S.torso - 6, hipY + 36], [-2, hipY + 4]], acc);
  if (S.booster) {
    P([[-S.torso - 20, shY + 2], [-S.torso + 2, shY - 2], [-S.torso + 2, hipY + 2], [-S.torso - 16, hipY - 4]], col.dark);
    P([[-S.torso - 18, shY + 12], [-S.torso - 18 - 34 * flick, shY + 21], [-S.torso - 16, hipY - 8]], '#ffb23e', true);
    P([[-S.torso - 18, shY + 16], [-S.torso - 18 - 18 * flick, shY + 21], [-S.torso - 16, hipY - 12]], '#fff3c2', true);
  }
  if (S.hover) {   // 足もとの噴射
    P([[-10, -6], [-4, 14 + 16 * flick], [4, -6]], '#7fe6ff', true);
    P([[8, -6], [14, 10 + 12 * flick], [20, -6]], '#7fe6ff', true);
  }
  // うしろの脚・腕
  const leg = (hx, fx, fill) => {
    const L = S.leg;
    P([[hx - L, hipY - 2], [hx + L, hipY - 2], [hx + fx + L + 1, -10], [hx + fx + L + 9, 0], [hx + fx - L - 3, 0], [hx + fx - L + 1, -12]], fill);
    P([[hx + fx - L + 1, -24], [hx + fx + L + 1, -24], [hx + fx + L + 1, -17], [hx + fx - L + 1, -17]], trim, true);
  };
  leg(-S.hip * 0.6 * st, S.hover ? -10 : -6 * st, col.dark);
  P([[-S.torso + 2, shY + 6], [-S.torso - 8, shY + 30], [-S.torso - 2, shY + 44], [-S.torso + 8, shY + 30]], col.dark);
  // 胴・腰
  P([[-S.torso, shY], [S.torso, shY - 2], [S.torso - 2, hipY - 8], [S.hip, hipY + 3], [-S.hip, hipY + 3], [-S.torso + 3, hipY - 10]], col.main);
  P([[1, shY + 5], [S.torso - 4, shY + 4], [S.torso - 6, shY + 21], [3, shY + 26]], acc, true);
  P([[-S.torso + 2, hipY - 12], [S.torso - 3, hipY - 10], [S.torso - 3, hipY - 6], [-S.torso + 3, hipY - 8]], trim, true);
  // まえの脚
  leg(S.hip * 0.6 * st, S.hover ? -4 : 7 * st, col.main);
  // 頭
  const hy = shY - 4, H = S.head;
  P([[-H + 2, hy], [H, hy], [H + 4, hy - 10], [H - 1, hy - 20], [-H, hy - 18]], col.main);
  c.beginPath(); c.moveTo(1, hy - 10); c.lineTo(H + 3, hy - 10); c.strokeStyle = '#c8f6ff'; c.lineWidth = 3.4; c.stroke();
  c.strokeStyle = ink; c.lineWidth = 2.4;
  if (S.crest === 'fin') P([[-2, hy - 18], [4, hy - 40], [10, hy - 19]], trim);
  else if (S.crest === 'vfin') { P([[2, hy - 18], [22, hy - 38], [10, hy - 19]], trim); P([[-2, hy - 18], [-20, hy - 34], [4, hy - 19]], trim); }
  else if (S.crest === 'antenna') { c.beginPath(); c.moveTo(-3, hy - 18); c.lineTo(-9, hy - 42); c.stroke(); P([[-12, hy - 46], [-6, hy - 46], [-6, hy - 40], [-12, hy - 40]], trim); }
  else if (S.crest === 'horns') { P([[-H, hy - 16], [-H - 10, hy - 36], [-H + 6, hy - 19]], trim); P([[H - 6, hy - 19], [H + 12, hy - 36], [H, hy - 14]], trim); }
  else if (S.crest === 'spike') P([[-4, hy - 18], [H + 20, hy - 26], [H - 2, hy - 14]], trim);
  else if (S.crest === 'dish') { c.beginPath(); c.arc(-2, hy - 24, 8, Math.PI, 0); c.fillStyle = trim; c.fill(); c.stroke(); }
  else P([[-H + 1, hy - 18], [H - 2, hy - 20], [H - 4, hy - 25], [-H + 3, hy - 23]], trim);
  // 肩
  P([[-5, shY - 7], [S.sh + 8, shY - 9], [S.sh + 13, shY + 7], [-3, shY + 11]], col.main);
  P([[-3, shY - 5], [S.sh + 7, shY - 7], [S.sh + 8, shY - 3], [-3, shY - 1]], trim, true);
  // 武器を持つ腕（肩のつけ根を中心に回る）
  c.save();
  c.translate(8, shY + 4); c.rotate(arm);
  if (S.weapon !== 'cannon') P([[0, -6], [28, -5], [28, 6], [0, 7]], col.dark);
  if (S.weapon === 'sword') {
    P([[22, -8], [30, -8], [30, 8], [22, 8]], trim);
    P([[30, -5], [88, -3], [100, 0], [88, 3], [30, 5]], '#eef4ff');
    c.beginPath(); c.moveTo(34, 0); c.lineTo(92, 0); c.strokeStyle = acc; c.lineWidth = 2; c.stroke();
  } else if (S.weapon === 'rifle') {
    P([[14, -8], [52, -8], [52, 5], [30, 5], [26, 14], [18, 14], [18, 5], [14, 5]], '#3a4258');
    P([[52, -5], [82, -5], [82, 1], [52, 1]], '#6f7a96');
    P([[30, -13], [46, -13], [46, -8], [30, -8]], trim);
  } else if (S.weapon === 'cannon') {
    P([[-16, -12], [58, -11], [58, 9], [-16, 12]], '#3a4258');
    P([[58, -8], [92, -8], [92, 6], [58, 6]], '#6f7a96');
    P([[84, -11], [94, -11], [94, 9], [84, 9]], trim);
    P([[-2, -16], [20, -16], [20, -11], [-2, -11]], acc, true);
  } else if (S.weapon === 'claw') {
    for (const a of [-0.34, 0, 0.34]) { c.save(); c.rotate(a); P([[26, -3], [50, 0], [26, 3]], '#eef4ff'); c.restore(); }
  } else if (S.weapon === 'shield') {
    P([[24, -8], [42, -8], [44, 8], [24, 8]], '#3a4258');
    P([[18, -40], [40, -36], [48, 4], [34, 38], [16, 30]], col.main);
    P([[23, -30], [37, -27], [42, 3], [32, 27], [22, 22]], trim, true);
    P([[27, -20], [34, -18], [37, 2], [31, 16], [27, 12]], col.dark, true);
  } else if (S.weapon === 'tool') {
    c.beginPath(); c.arc(38, 0, 10, 0, TAU); c.fillStyle = '#3a4258'; c.fill(); c.stroke();
    c.beginPath(); c.arc(38, 0, 5, 0, TAU); c.fillStyle = acc; c.fill();
  } else if (S.weapon === 'orb') {
    c.beginPath(); c.arc(36, 0, 9, 0, TAU); c.fillStyle = acc; c.fill(); c.stroke();
    c.beginPath(); c.arc(36, 0, 14 + 2 * flick, 0, TAU); c.strokeStyle = acc; c.lineWidth = 1.6; c.stroke();
  } else {   // lance
    P([[14, -11], [26, -11], [26, 11], [14, 11]], trim);
    P([[26, -9], [112, 0], [26, 9]], '#eef4ff');
    c.beginPath(); c.moveTo(30, 0); c.lineTo(104, 0); c.strokeStyle = acc; c.lineWidth = 2; c.stroke();
  }
  c.restore();
}
// 基地（建物）
function paintBase(c, side, arm) {
  const col = TEAM_COL[side], ink = '#0a0e1c';
  c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = ink;
  const P = (pts, fill) => { c.beginPath(); for (let i = 0; i < pts.length; i++) c[i ? 'lineTo' : 'moveTo'](pts[i][0], pts[i][1]); c.closePath(); c.fillStyle = fill; c.fill(); c.stroke(); };
  P([[-96, 0], [-82, -58], [-40, -84], [44, -84], [84, -58], [96, 0]], col.dark);
  P([[-70, 0], [-60, -46], [-30, -64], [34, -64], [62, -46], [70, 0]], col.main);
  P([[-26, -84], [-18, -124], [22, -124], [28, -84]], col.dark);
  for (let i = -2; i <= 2; i++) { c.fillStyle = '#ffe9a6'; c.fillRect(i * 22 - 5, -40, 10, 12); }
  c.fillStyle = col.light; c.fillRect(-12, -116, 26, 8);
  c.save(); c.translate(6, -104); c.rotate(arm);
  P([[0, -7], [70, -6], [70, 6], [0, 7]], '#6f7a96');
  P([[62, -9], [74, -9], [74, 9], [62, 9]], '#ffcf4a');
  c.restore();
}
/* ---------- 機体の絵（art.js）を立たせる ----------
   actorBox … 絵の大きさと、足もと・体のまん中・武器の先の場所（シーンの広さでの値）。絵がなければ null */
const ACTOR_RIM = 8;                                   // ふちの光のぶんの余白（絵の画素）
function actorBox(unit) {
  const def = unit.def, r = unit.isBase ? null : artOf(def);
  if (!r) return null;
  const pad = UNIT_ART.pad, d = UNIT_ART.disc[def.id], tp = UNIT_ART.tip[def.id];
  const rar = { N: 0.92, R: 1, SR: 1.07, UR: 1.14 }[def.rarity] || 1;
  const k = Math.min(1.3 * rar, 300 / (r[2] - pad * 2), 236 / (r[3] - pad * 2));   // 絵の1画素が、シーンでいくつぶんか
  return {
    r, k, nat: UNIT_ART.face[def.id], ax: d[0], foot: r[3] - pad, cy: d[1], tx: tp[0], ty: tp[1],
    w: (r[2] - pad * 2) * k, h: (r[3] - pad * 2) * k, hover: def.fly ? 26 : 0,
  };
}
// ふちが軍の色に光る絵（機体・軍ごとに1回だけ作る）
function actorRim(unit, B) {
  const key = unit.def.id + unit.side;
  let cv = BS.rim.get(key);
  if (cv) return cv;
  if (BS.rim.size > 14) BS.rim.clear();
  const G = ACTOR_RIM, r = B.r;
  cv = document.createElement('canvas'); cv.width = r[2] + G * 2; cv.height = r[3] + G * 2;
  const x = cv.getContext('2d');
  x.shadowColor = TEAM_COL[unit.side].light; x.shadowBlur = 5;
  for (let i = 0; i < 2; i++) x.drawImage(ART.img, r[0], r[1], r[2], r[3], G, G, r[2], r[3]);
  x.shadowColor = 'transparent'; x.shadowBlur = 0;
  x.drawImage(ART.img, r[0], r[1], r[2], r[3], G, G, r[2], r[3]);
  BS.rim.set(key, cv);
  return cv;
}
/* 1体ぶんを、決まった姿勢で画面に描く。
   o: { x, y（足もと）, face（1=右向き,-1=左向き）, lean（前へのかたむき）, sx, sy（のびちぢみ）, alpha,
        flash（色をかぶせる強さ）, tint（その色）, arm（シルエットのときの腕の角度）, big（カットイン用：影をつけない） } */
function drawActor(c, unit, o, t, slot) {
  const B = actorBox(unit);
  if (!B) return drawActorShape(c, unit, o, t, slot);
  let img = actorRim(unit, B);
  if (o.flash > 0 && o.keep) {                           // 残像：同じ色を何度も使うので、1回作って取っておく
    const key = unit.def.id + unit.side + o.tint + o.flash;
    let tm = BS.tinted.get(key);
    if (!tm) {
      if (BS.tinted.size > 5) BS.tinted.clear();
      tm = document.createElement('canvas'); tm.width = img.width; tm.height = img.height;
      const x = tm.getContext('2d');
      x.drawImage(img, 0, 0);
      x.globalCompositeOperation = 'source-atop'; x.globalAlpha = Math.min(1, o.flash); x.fillStyle = o.tint || '#fff';
      x.fillRect(0, 0, tm.width, tm.height);
      BS.tinted.set(key, tm);
    }
    img = tm;
  } else if (o.flash > 0) {                              // 色をかぶせる（当たった・回復した）
    let tm = BS.spr[slot];
    if (!tm || tm.art !== true) { tm = BS.spr[slot] = document.createElement('canvas'); tm.art = true; }
    if (tm.width !== img.width || tm.height !== img.height) { tm.width = img.width; tm.height = img.height; }
    const x = tm.getContext('2d');
    x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = Math.min(1, o.flash); x.fillStyle = o.tint || '#fff';
    x.fillRect(0, 0, tm.width, tm.height);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    img = tm;
  }
  const hover = B.hover ? B.hover + Math.sin(t / 260) * 4 : 0, G = ACTOR_RIM;
  c.save();
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
  if (!o.big) {                                          // 影（飛んでいる機体は、小さくうすい）
    const lift = clamp((SCENE_GROUND - o.y + hover) / 120, 0, 1);
    c.fillStyle = 'rgba(0,0,0,' + (0.38 - 0.16 * lift) + ')';
    c.beginPath(); c.ellipse(o.x, SCENE_GROUND + 5, B.w * (0.36 - 0.1 * lift), 9 - 3 * lift, 0, 0, TAU); c.fill();
  }
  c.translate(o.x, o.y - hover);
  c.rotate((o.lean || 0) * o.face);
  c.scale(o.face * B.nat * B.k * (o.sx || 1), B.k * (o.sy || 1));
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = o.keep ? 'low' : 'high';
  c.drawImage(img, -B.ax - G, -B.foot - G);
  c.restore();
}
// 絵がないとき：基地と、タイプごとのシルエット
function drawActorShape(c, unit, o, t, slot) {
  const def = unit.def, base = !!unit.isBase, S = base ? null : mechShape(def), k = base ? 1 : mechScale(def);
  let spr = BS.spr[slot];
  if (!spr || spr.art) { spr = BS.spr[slot] = document.createElement('canvas'); spr.width = 640; spr.height = 560; }
  const sc = spr.getContext('2d');
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, 640, 560);
  sc.setTransform(2, 0, 0, 2, 320, 460);                 // スプライトの中の原点（足もと）
  if (base) paintBase(sc, unit.side, o.arm || 0); else paintMech(sc, def, unit.side, o.arm === undefined ? 1.05 : o.arm, t);
  if (o.flash > 0) {
    sc.setTransform(1, 0, 0, 1, 0, 0);
    sc.globalCompositeOperation = 'source-atop'; sc.globalAlpha = Math.min(1, o.flash); sc.fillStyle = o.tint || '#fff';
    sc.fillRect(0, 0, 640, 560);
    sc.globalCompositeOperation = 'source-over'; sc.globalAlpha = 1;
  }
  const hover = S && S.hover ? S.hover + Math.sin(t / 260) * 3 : 0;
  c.save();
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
  if (!o.big) {
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.beginPath(); c.ellipse(o.x, SCENE_GROUND + 4, (base ? 96 : 34 * k) * (hover ? 0.75 : 1), base ? 12 : 8, 0, 0, TAU); c.fill();
  }
  c.translate(o.x, o.y - hover);
  c.rotate((o.lean || 0) * o.face);
  c.scale(o.face * k * (o.sx || 1), k * (o.sy || 1));
  c.drawImage(spr, -160, -230, 320, 280);
  c.restore();
}
// 絵の中の点（絵の向きのまま）が、画面のどこに来るか
function actorPoint(B, o, t, px, py) {
  const hover = B.hover ? B.hover + Math.sin(t / 260) * 4 : 0, a = (o.lean || 0) * o.face;
  const x = (px - B.ax) * B.nat * o.face * B.k * (o.sx || 1), y = (py - B.foot) * B.k * (o.sy || 1);
  return [o.x + x * Math.cos(a) - y * Math.sin(a), o.y - hover + x * Math.sin(a) + y * Math.cos(a)];
}
// 武器の先（撃つときの光や弾の出どころ）が、画面のどこにあるか
function actorTip(unit, o, t) {
  const B = actorBox(unit);
  if (B) {
    // 絵の「いちばん前の点」が体のまん中から上下に遠い（下げた剣の先・前足など）ときは、体の前の、まん中の高さから撃つ
    const pad = UNIT_ART.pad, hN = B.r[3] - pad * 2, fN = B.nat > 0 ? B.r[2] - pad - B.ax : B.ax - pad;
    if (Math.abs(B.ty - B.cy) > hN * 0.24) return actorPoint(B, o, t, B.ax + B.nat * fN * 0.62, B.cy - hN * 0.04);
    return actorPoint(B, o, t, B.tx, B.ty);
  }
  if (unit.isBase) { const a = o.arm || 0; return [o.x + o.face * (6 + Math.cos(a) * 74), o.y - 104 + Math.sin(a) * 74]; }
  const S = mechShape(unit.def), k = mechScale(unit.def), shY = -S.h + 24;
  const lx = 8 + Math.cos(o.arm) * S.len, ly = shY + 4 + Math.sin(o.arm) * S.len;
  const hover = S.hover ? S.hover + Math.sin(t / 260) * 3 : 0, a = (o.lean || 0) * o.face;
  const px = lx * k * o.face, py = ly * k;
  return [o.x + px * Math.cos(a) - py * Math.sin(a), o.y - hover + px * Math.sin(a) + py * Math.cos(a)];
}
// 胴のまん中（当たる場所）
function actorCore(unit, o) {
  const B = actorBox(unit);
  if (B) return [o.x, o.y - B.hover - (B.foot - B.cy) * B.k];
  if (unit.isBase) return [o.x, o.y - 60];
  const S = mechShape(unit.def), k = mechScale(unit.def);
  return [o.x, o.y - (S.hover || 0) - 62 * k];
}
// 体の前のはし・後ろのはしまでの長さ（格闘で、どこまで近づくか）
function actorFront(unit) {
  const B = actorBox(unit);
  if (!B) return unit.isBase ? 92 : 40;
  const pad = UNIT_ART.pad, l = (B.ax - pad) * B.k, r = (B.r[2] - pad - B.ax) * B.k;
  return B.nat > 0 ? r : l;
}

/* ---------- 背景 ----------
   マップごとの背景の絵（bg.js。tools/make-bg.py が作る）。機体と光が目立つように、少し暗くして出す。
   絵が読みこめるまで・絵のないマップでは、その下の「描いた背景」（空・遠くの地形・地面）を出す。 */
const BG_IMG = {};                                     // マップid → { im, ok }
const BG_PAN = 14;                                     // ふみこみに合わせて、背景が横に動く幅（そのぶん大きめに描く）
function sceneBgImage(id) {
  if (typeof SCENE_BG === 'undefined' || !SCENE_BG.src[id]) return null;
  let e = BG_IMG[id];
  if (!e) { e = BG_IMG[id] = { im: new Image(), ok: false }; e.im.onload = () => { e.ok = true; }; e.im.src = SCENE_BG.src[id]; }
  return e.ok ? e.im : null;
}
// 対戦が始まるときに、そのマップの背景を読みこんでおく（はじめの戦闘シーンに間に合わせる）
function scenePreload(mapId) { sceneBgImage(mapId); }
/* 暗くした背景を、画面の画素数に合わせて作っておく（毎コマは、それを貼るだけ）。
   作り直すのは、マップが変わったときと、シーンが前より大きくなったときだけ（反撃のあいだ小さくなるときは、そのまま使う）。
   少し大きめ（左右に BG_PAN ずつ）にしてあり、地面のおくのはし（SCENE_BG.edge）の高さは動かさない */
function sceneBgLayer(id, im) {
  const dk = BS.scale * BS.dpr;
  if (BS.bg && BS.bg.id === id && BS.bg.dk >= dk * 0.98) return BS.bg;
  const cv = (BS.bg && BS.bg.cv) || document.createElement('canvas');
  cv.width = Math.ceil((SCENE_W + BG_PAN * 2) * dk); cv.height = Math.ceil(SCENE_H * dk);
  const x = cv.getContext('2d'), z = (SCENE_W + BG_PAN * 2) / SCENE_W, e = SCENE_BG.edge;
  x.setTransform(dk, 0, 0, dk, 0, 0);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(im, 0, e - e * z, SCENE_W * z, SCENE_H * z);
  // 暗くする：上（HPの表示のうしろ）は濃く、機体の立つあたりは軽く。地面は少し沈める
  const g = x.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, 'rgba(8,10,26,0.62)'); g.addColorStop(0.3, 'rgba(8,10,26,0.34)'); g.addColorStop(e / SCENE_H, 'rgba(8,10,26,0.26)');
  g.addColorStop(Math.min(1, e / SCENE_H + 0.01), 'rgba(8,10,26,0.36)'); g.addColorStop(1, 'rgba(8,10,26,0.52)');
  x.fillStyle = g; x.fillRect(0, 0, SCENE_W * z, SCENE_H);
  const v = x.createRadialGradient(SCENE_W * z / 2, SCENE_H * 0.62, SCENE_H * 0.5, SCENE_W * z / 2, SCENE_H * 0.62, SCENE_W * 0.7);
  v.addColorStop(0, 'rgba(8,10,26,0)'); v.addColorStop(1, 'rgba(8,10,26,0.3)');
  x.fillStyle = v; x.fillRect(0, 0, SCENE_W * z, SCENE_H);
  return (BS.bg = { id, dk, cv });
}
// 攻撃のあいだの、横に流れる線
function sceneSpeedLines(c, p, t, drive) {
  if (drive === 0 || p.calm) return;
  const dir = drive > 0 ? 1 : -1;
  c.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const y = 40 + p.r[i] * (SCENE_GROUND - 80), len = 90 + p.r[i + 16] * 200, sp = 1.2 + p.r[i + 32] * 1.6;
    const x = ((p.r[i + 48] * SCENE_W + t * sp * dir) % (SCENE_W + len) + SCENE_W + len) % (SCENE_W + len) - len;
    c.strokeStyle = 'rgba(255,255,255,' + (0.05 + p.r[i] * 0.1) * Math.min(1, Math.abs(drive)) + ')';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
  }
}
// pan … 背景を横にずらす量（-1〜1。格闘のふみこみに合わせる）
function sceneBackdrop(c, st, p, t, drive, pan) {
  const mapId = st && st.map && st.map.id, im = mapId ? sceneBgImage(mapId) : null;
  if (im) {
    const L = sceneBgLayer(mapId, im);
    c.drawImage(L.cv, -BG_PAN - clamp(pan || 0, -1, 1) * BG_PAN * (p.calm ? 0 : 1), 0, SCENE_W + BG_PAN * 2, SCENE_H);
    sceneSpeedLines(c, p, t, drive);
    return;
  }
  const pal = (st && st.map && st.map.pal) || { ground: '#8e939b', rock: '#474b55' };
  const sky = c.createLinearGradient(0, 0, 0, SCENE_GROUND);
  sky.addColorStop(0, '#070a16'); sky.addColorStop(0.62, '#16203a'); sky.addColorStop(1, mixHex(pal.ground, '#16203a', 0.45));
  c.fillStyle = sky; c.fillRect(0, 0, SCENE_W, SCENE_GROUND);
  // 遠くの地形（マップごとに形が決まる）
  const rnd = makeRng(((st && st.map && st.map.seed) || 7) * 31 + 5);
  c.fillStyle = mixHex(pal.rock || '#474b55', '#0b1020', 0.55);
  c.beginPath(); c.moveTo(0, SCENE_GROUND);
  for (let x = 0; x <= SCENE_W; x += 40) c.lineTo(x, SCENE_GROUND - 26 - rnd() * 70 * (0.4 + 0.6 * Math.abs(Math.sin(x / 130))));
  c.lineTo(SCENE_W, SCENE_GROUND); c.closePath(); c.fill();
  // 地面
  const gr = c.createLinearGradient(0, SCENE_GROUND, 0, SCENE_H);
  gr.addColorStop(0, mixHex(pal.ground, '#0b1020', 0.25)); gr.addColorStop(1, mixHex(pal.ground, '#0b1020', 0.7));
  c.fillStyle = gr; c.fillRect(0, SCENE_GROUND, SCENE_W, SCENE_H - SCENE_GROUND);
  c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = SCENE_GROUND + 8 + i * i * 2.2, off = ((t * 0.02 * drive * (1 + i * 0.4)) % 120);
    for (let x = -120 + off; x < SCENE_W; x += 120) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 46, y); c.stroke(); }
  }
  sceneSpeedLines(c, p, t, drive);                     // 動きの線（攻撃のあいだだけ）
}

/* ---------- 上の表示（名前とHP・EN） ---------- */
function sceneHud(c, unit, left, hp, hpFrom, en, t, role) {
  const x0 = left ? 18 : SCENE_W - 18 - 300, w = 300, col = TEAM_COL[unit.side];
  const nameSize = fpx(20, 12), numSize = fpx(13, 9.5), barH = Math.max(13, numSize + 3);
  c.fillStyle = 'rgba(8,11,23,0.78)';
  c.beginPath();
  if (left) { c.moveTo(x0 - 18, 0); c.lineTo(x0 + w + 26, 0); c.lineTo(x0 + w, nameSize + barH + 34); c.lineTo(x0 - 18, nameSize + barH + 34); }
  else { c.moveTo(x0 - 26, 0); c.lineTo(x0 + w + 18, 0); c.lineTo(x0 + w + 18, nameSize + barH + 34); c.lineTo(x0, nameSize + barH + 34); }
  c.closePath(); c.fill();
  const name = unit.isBase ? unit.name : unit.name, tag = TEAM_NAME[unit.side].charAt(0);
  const ny = 8 + nameSize / 2;
  sceneText(c, tag + '・' + name, left ? x0 : x0 + w, ny, nameSize, col.light, '#0a0e1c', left ? 'left' : 'right');
  if (role) sceneText(c, role, left ? x0 + w : x0, ny, fpx(12, 9), role === '攻撃' || role === '反撃' ? '#ffcf4a' : '#a3adc9', null, left ? 'right' : 'left', FONT_UI);
  // HP
  const by = 14 + nameSize, f = clamp(hp / unit.maxHp, 0, 1), f0 = clamp(hpFrom / unit.maxHp, 0, 1);
  c.fillStyle = '#0a0e1c'; c.fillRect(x0 - 2, by - 2, w + 4, barH + 4);
  c.fillStyle = '#2a3145'; c.fillRect(x0, by, w, barH);
  const seg = (a, b, fill) => { const xa = left ? x0 + w * a : x0 + w * (1 - b); c.fillStyle = fill; c.fillRect(xa, by, w * (b - a), barH); };
  if (f0 > f) seg(f, f0, '#ffffff');                                  // 減ったぶん（白く残して、あとから消える）
  if (f > f0) seg(f0, f, '#b6ffd3');
  seg(0, Math.min(f, f0 > f ? f : f0 > 0 ? Math.max(f0, 0) : f), f > 0.5 ? '#5fd68b' : f > 0.25 ? '#ffcf4a' : '#ff5d6c');
  if (f > f0) seg(0, f0, f > 0.5 ? '#5fd68b' : f > 0.25 ? '#ffcf4a' : '#ff5d6c');
  sceneText(c, 'HP ' + Math.round(hp) + ' / ' + unit.maxHp, left ? x0 + 6 : x0 + w - 6, by + barH / 2 + 0.5, numSize, '#fff', '#0a0e1c', left ? 'left' : 'right', '700 ' + FONT_UI.replace(/^/, ''));
  // EN
  if (!unit.isBase) {
    const ey = by + barH + 5, ef = clamp(en / unit.maxEn, 0, 1);
    c.fillStyle = '#0a0e1c'; c.fillRect(x0 - 2, ey - 1, w + 4, 8);
    c.fillStyle = '#45d3ea'; c.fillRect(left ? x0 : x0 + w * (1 - ef), ey, w * ef, 6);
  }
}

/* ---------- 効果（光・火花・破片・けむり。画像は使わず、すべてここで描く） ----------
   k は 0〜1 の進みぐあい（0以下・1以上なら何も描かない）。「光を足す」描き方（lighter）で、重なるほど明るくなる。
   ばらつきは p.r（シーンごとに決まる乱数の表）から取るので、同じ時刻なら同じ絵になる。 */
// まるい光
function fxGlow(c, x, y, r, color, a) {
  if (a <= 0 || r <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, hexA(color, Math.min(1, a))); g.addColorStop(0.4, hexA(color, Math.min(1, a) * 0.42)); g.addColorStop(1, hexA(color, 0));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
// 十字の光（強い光が、たて・横にのびる）
function fxFlare(c, x, y, len, w, color, a, rot) {
  if (a <= 0 || len <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(rot || 0); c.globalAlpha = Math.min(1, a);
  for (let i = 0; i < 2; i++) {
    const L = i ? len * 0.5 : len, g = c.createLinearGradient(-L, 0, L, 0);
    g.addColorStop(0, hexA(color, 0)); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, hexA(color, 0));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(-L, 0); c.lineTo(0, -w); c.lineTo(L, 0); c.lineTo(0, w); c.closePath(); c.fill();
    c.rotate(Math.PI / 2);
  }
  c.restore();
  fxGlow(c, x, y, len * 0.55, color, a * 0.85);
}
// 集中線：画面のふちから、当たった所へ向かう線
function fxLines(c, x, y, k, p, seed, n, color, inner) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalAlpha = (1 - k) * 0.85; c.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const a = ((i + p.r[(seed + i) % 96]) / n) * TAU, wd = 0.008 + p.r[(seed + i * 5 + 3) % 96] * 0.026;
    const r0 = inner * (0.75 + p.r[(seed + i * 7 + 1) % 96] * 0.9) * (1 + k * 0.7);
    c.beginPath();
    c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    c.lineTo(x + Math.cos(a - wd) * 1000, y + Math.sin(a - wd) * 1000);
    c.lineTo(x + Math.cos(a + wd) * 1000, y + Math.sin(a + wd) * 1000);
    c.closePath(); c.fill();
  }
  c.restore();
}
// 衝撃の輪（sq でたてにつぶすと、地面を走る輪になる）
function fxShock(c, x, y, k, r, color, w, sq) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(1, sq || 1);
  c.beginPath(); c.arc(0, 0, r * eOut(k), 0, TAU);
  c.globalAlpha = (1 - k) * 0.45; c.strokeStyle = color; c.lineWidth = (w || 8) * 2.6 * (1 - k) + 2; c.stroke();
  c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = (w || 8) * 0.55 * (1 - k) + 1; c.stroke();
  c.restore();
}
function fxRing(c, x, y, k, r, color, w) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalAlpha = 1 - k; c.strokeStyle = color; c.lineWidth = (w || 6) * (1 - k) + 1;
  c.beginPath(); c.arc(x, y, r * eOut(k), 0, TAU); c.stroke(); c.restore();
}
// とげとげの光（当たった瞬間）
function fxStar(c, x, y, k, r, color, n) {
  if (k <= 0 || k >= 1) return;
  const N = n || 8, rr = r * (0.35 + 0.65 * eOut(k));
  const star = (q, s) => { c.beginPath(); for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * TAU + 0.2, d = (i % 2 ? rr * 0.3 : rr) * s; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fillStyle = q; c.fill(); };
  c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - k) * 0.55; star(color, 1.18);
  c.globalAlpha = 1 - k; star('#ffffff', 0.86);
  c.restore();
  fxGlow(c, x, y, r * 1.2, color, (1 - k) * 0.7);
}
// 火花：線になって飛びちり、落ちていく
function fxSparks(c, x, y, k, p, seed, n, len, color, dirX) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = p.r[(seed + i) % 96] * TAU, v = (0.4 + p.r[(seed + i * 3 + 7) % 96] * 0.6) * len;
    const d0 = v * eOut(k) * 0.5, d1 = v * eOut(k);
    const ox = (dirX || 0) * d1 * 0.5, gy = 70 * k * k;
    const x0 = x + Math.cos(a) * d0 + ox * 0.6, y0 = y + Math.sin(a) * d0 + gy * 0.6, x1 = x + Math.cos(a) * d1 + ox, y1 = y + Math.sin(a) * d1 + gy;
    c.globalAlpha = (1 - k) * 0.55; c.strokeStyle = color; c.lineWidth = 5 * (1 - k) + 1.5;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 1.8 * (1 - k) + 0.6; c.stroke();
  }
  c.restore();
}
// 破片：回りながら飛びちり、落ちる
function fxDebris(c, x, y, k, p, seed, n, speed, colors, dirX) {
  if (k <= 0.04 || k >= 1) return;                       // 出はじめ（まだ1点に固まっている）は描かない
  for (let i = 0; i < n; i++) {
    const q = p.r[(seed + i) % 96], q2 = p.r[(seed + i * 3 + 11) % 96], q3 = p.r[(seed + i * 7 + 5) % 96];
    const a = -Math.PI * (0.12 + q * 0.76), v = (0.45 + q2 * 0.55) * speed;
    const px = x + Math.cos(a) * 22 + (Math.cos(a) * v + (dirX || 0) * speed * 0.55) * k, py = y + Math.sin(a) * 22 + Math.sin(a) * v * k + 560 * k * k * (0.6 + q3 * 0.5);
    if (py > SCENE_GROUND + 16) continue;
    const sz = 3 + q3 * 6;
    c.save(); c.translate(px, py); c.rotate(k * (6 + q * 14) * (q2 > 0.5 ? 1 : -1));
    c.globalAlpha = Math.min(1, (1 - k) * 2.4);
    c.fillStyle = colors[i % colors.length]; c.strokeStyle = '#0a0e1c'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-sz, -sz * 0.6); c.lineTo(sz, -sz * 0.3); c.lineTo(sz * 0.4, sz * 0.8); c.lineTo(-sz * 0.7, sz * 0.5); c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
}
// けむり：ふくらみながら、のぼって消える（dark＝黒いけむり）
function fxSmoke(c, x, y, k, p, seed, n, r, spread, dark) {
  if (k <= 0 || k >= 1) return;
  c.save();
  const col = dark ? '44,40,46' : '222,216,206';
  for (let i = 0; i < n; i++) {
    const q = p.r[(seed + i) % 96], q2 = p.r[(seed + i * 5 + 2) % 96];
    const kk = clamp(k * 1.3 - q * 0.3, 0, 1);
    if (kk <= 0 || kk >= 1) continue;
    const px = x + (q2 - 0.5) * spread * (0.5 + kk), py = y - kk * (36 + q * 70) + (q - 0.5) * spread * 0.35;
    const rr = r * (0.4 + q2 * 0.5) * (0.5 + eOut(kk) * 0.9), al = (dark ? 0.6 : 0.42) * (1 - kk);
    const g = c.createRadialGradient(px, py, 0, px, py, rr);
    g.addColorStop(0, 'rgba(' + col + ',' + al + ')'); g.addColorStop(0.55, 'rgba(' + col + ',' + al * 0.65 + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
    c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
  }
  c.restore();
}
// いなずま：ぎざぎざの光の線（seed を時刻で変えると、ばちばち動く）
function fxBolt(c, x0, y0, x1, y1, p, seed, amp, w, color, a) {
  if (a <= 0) return;
  const n = 7, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [[x0, y0]];
  for (let i = 1; i < n; i++) { const q = i / n, j = (p.r[(seed + i * 5) % 96] - 0.5) * 2 * amp * Math.sin(q * Math.PI); pts.push([x0 + dx * q + nx * j, y0 + dy * q + ny * j]); }
  pts.push([x1, y1]);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1]));
  c.globalAlpha = Math.min(1, a) * 0.5; c.strokeStyle = color; c.lineWidth = w * 3.2; c.stroke();
  c.globalAlpha = Math.min(1, a); c.strokeStyle = '#fff'; c.lineWidth = w; c.stroke();
  c.restore();
}
// 斬りの弧：三日月（色のふち＋白い芯）。rot で向きを変える
function fxSlash(c, x, y, k, face, r, color, rot) {
  if (k <= 0 || k >= 1) return;
  const a0 = -2.05, a1 = a0 + 3.0 * eOut(Math.min(1, k * 2.4)), fade = 1 - eIn(k);
  const moon = (rr, off) => { c.beginPath(); c.arc(0, 0, rr, a0, a1); c.arc(-rr * off, rr * off * 0.42, rr * (1 - off * 0.6), a1, a0, true); c.closePath(); };
  c.save(); c.translate(x, y); c.scale(face, 1); c.rotate(rot || 0); c.globalCompositeOperation = 'lighter';
  c.globalAlpha = fade * 0.55; c.fillStyle = color; moon(r * 1.1, 0.2); c.fill();
  c.globalAlpha = fade; c.fillStyle = '#fff'; moon(r, 0.3); c.fill();
  c.restore();
  fxGlow(c, x + face * Math.cos(a1 + (rot || 0)) * r, y + Math.sin(a1 + (rot || 0)) * r, r * 0.45, color, fade * 0.8);
}
// 斬ったあとの線：まっすぐな光がさっとのびて、細くなって消える
function fxCut(c, x, y, k, len, ang, color) {
  if (k <= 0 || k >= 1) return;
  const g = eOut(Math.min(1, k * 4.5)), w = (1 - k) * 9;
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.rotate(ang);
  const dia = (ww) => { c.beginPath(); c.moveTo(-len * g, 0); c.lineTo(0, -ww); c.lineTo(len * g, 0); c.lineTo(0, ww); c.closePath(); c.fill(); };
  c.globalAlpha = 0.6 * (1 - k); c.fillStyle = color; dia(w * 2);
  c.globalAlpha = 1 - k * k; c.fillStyle = '#fff'; dia(w * 0.6);
  c.restore();
}
// 光の線（ビーム・弾の尾）：外の光・色の帯・白い芯の重ね。now を渡すと、太さがゆらぐ
function fxBeamLine(c, x0, y0, x1, y1, w, glow, alpha, now) {
  if (alpha <= 0 || w <= 0) return;
  const fl = now === undefined ? 1 : 1 + 0.14 * Math.sin(now / 21) + 0.07 * Math.sin(now / 9);
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1);
  c.strokeStyle = glow;
  c.globalAlpha = alpha * 0.16; c.lineWidth = w * 4.4 * fl; c.stroke();
  c.globalAlpha = alpha * 0.4; c.lineWidth = w * 2.5 * fl; c.stroke();
  c.globalAlpha = alpha * 0.9; c.lineWidth = w * 1.4; c.stroke();
  c.globalAlpha = alpha; c.strokeStyle = '#fff'; c.lineWidth = w * 0.58; c.stroke();
  c.restore();
}
// 砲口の光：前へのびる炎＋十字の光
function fxMuzzle(c, x, y, k, face, size, color) {
  if (k <= 0 || k >= 1) return;
  const a = 1 - k, L = size * (0.6 + 0.9 * eOut(k));
  c.save(); c.globalCompositeOperation = 'lighter'; c.translate(x, y); c.scale(face, 1); c.globalAlpha = a;
  const g = c.createLinearGradient(0, 0, L, 0);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, color); g.addColorStop(1, hexA(color, 0));
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-4, 0); c.quadraticCurveTo(L * 0.25, -size * 0.32, L, 0); c.quadraticCurveTo(L * 0.25, size * 0.32, -4, 0); c.fill();
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(L * 0.22, s * size * 0.2, L * 0.5, s * size * 0.52); c.quadraticCurveTo(L * 0.12, s * size * 0.08, 0, 0); c.fill(); }
  c.restore();
  fxFlare(c, x, y, size * 0.85, size * 0.1, color, a, 0.35);
}
// ため：光のつぶが集まって、玉がふくらむ
function fxCharge(c, x, y, ch, p, seed, r, color, now) {
  if (ch <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = color;
  for (let i = 0; i < 12; i++) {
    const a = p.r[(seed + i) % 96] * TAU, q = 1 - ((ch * 2.4 + p.r[(seed + i * 3 + 20) % 96]) % 1), d = q * r * 3.2;
    c.globalAlpha = 0.8 * ch * (1 - q);
    c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.2 + 2 * (1 - q), 0, TAU); c.fill();
  }
  c.restore();
  const pulse = 1 + 0.12 * Math.sin(now / 28);
  fxGlow(c, x, y, r * (0.8 + 1.4 * ch) * pulse, color, 0.9 * ch);
  fxGlow(c, x, y, r * (0.3 + 0.5 * ch) * pulse, '#ffffff', ch);
  fxFlare(c, x, y, r * 2.6 * ch, r * 0.14, color, ch * 0.8, now / 400);
}
// 爆発：白い芯 → 火の玉（いくつものこぶ）→ 黒いけむり。まわりに衝撃の輪
function fxBlast(c, x, y, k, r, p, seed, small) {
  if (k <= 0 || k >= 1) return;
  const grow = eOut(Math.min(1, k * 1.6)), fade = 1 - eIn(k);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (small ? 4 : 6); i++) {
    const a = p.r[(seed + i) % 96] * TAU, d = i ? r * 0.44 * grow : 0;
    const rr = r * (i ? 0.4 + p.r[(seed + i * 3 + 1) % 96] * 0.26 : 0.82) * (0.3 + 0.7 * grow);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8 - k * r * 0.2;
    const g = c.createRadialGradient(px, py, 0, px, py, rr);
    g.addColorStop(0, 'rgba(255,255,235,' + fade + ')'); g.addColorStop(0.3, 'rgba(255,214,110,' + fade * 0.9 + ')');
    g.addColorStop(0.65, 'rgba(255,110,40,' + fade * 0.6 + ')'); g.addColorStop(1, 'rgba(120,30,10,0)');
    c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
  }
  c.restore();
  fxShock(c, x, y, Math.min(1, k * 1.35), r * 1.55, '#ffd9a0', 8);
  if (k > 0.22) fxSmoke(c, x, y - r * 0.1, (k - 0.22) / 0.78, p, seed + 9, small ? 3 : 7, r * 0.72, r * 1.1, true);
}
// 守りの壁：六角の光の板（当たると、波が広がる）
function fxBarrier(c, x, y, gk, face, th, now) {
  if (gk <= 0) return;
  c.save(); c.translate(x, y); c.scale(face, 1); c.globalCompositeOperation = 'lighter';
  const hex = (rx, ry) => { c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rx, Math.sin(a) * ry); } c.closePath(); };
  const g = c.createLinearGradient(-34, 0, 34, 0);
  g.addColorStop(0, 'rgba(127,208,255,' + 0.1 * gk + ')'); g.addColorStop(1, 'rgba(191,230,255,' + 0.42 * gk + ')');
  hex(34, 78); c.fillStyle = g; c.fill();
  c.globalAlpha = gk; c.strokeStyle = '#bfe6ff'; c.lineWidth = 4; c.stroke();
  c.globalAlpha = gk * 0.5; c.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(-30, i * 26 + ((now / 40) % 26)); c.lineTo(30, i * 26 - 14 + ((now / 40) % 26)); c.stroke(); }
  if (th >= 0 && th < 420) { const q = th / 420; c.globalAlpha = (1 - q) * gk; c.lineWidth = 5 * (1 - q) + 1; hex(34 + q * 30, 78 + q * 50); c.stroke(); }
  c.restore();
}
// 傷ついた機体から立つ、黒いけむりと火花（HPが少ないあいだ、ずっと出る）
function fxHurt(c, x, y, p, now, amt) {
  for (let i = 0; i < 4; i++) {
    const q = ((now / 1300 + i / 4) % 1), px = x + (p.r[i + 60] - 0.5) * 50 + Math.sin(q * 5 + i) * 8, py = y - 14 - q * 90, rr = 10 + q * 22;
    const g = c.createRadialGradient(px, py, 0, px, py, rr), al = 0.5 * amt * (1 - q) * Math.min(1, q * 6);
    g.addColorStop(0, 'rgba(40,36,42,' + al + ')'); g.addColorStop(1, 'rgba(40,36,42,0)');
    c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
  }
  const f = Math.floor(now / 70);
  if (f % 5 === 0) { const s = f % 13; fxBolt(c, x + (p.r[s] - 0.5) * 70, y + (p.r[s + 20] - 0.5) * 70, x + (p.r[s + 40] - 0.5) * 70, y + (p.r[s + 50] - 0.5) * 70, p, s, 10, 1.6, '#bfe6ff', 0.9 * amt); }
}

/* ---------- カットイン ---------- */
function sceneCutin(c, spec, p, t) {
  const att = spec.att, def = att.def, base = !!att.isBase;
  const inK = eOut(span(t, 0, p.cut * 0.3)), outK = eIn(span(t, p.cut * 0.78, p.cut));
  if (outK >= 1) return;
  const dir = p.attLeft ? 1 : -1, acc = base ? TEAM_COL[att.side].main : (TYPE_COLOR[def.type] || '#aab3c8');
  const yc = 238, hh = 104 * (1 - outK), skew = 54;
  const slide = (1 - inK) * -SCENE_W * 1.1 * dir;
  c.save();
  // うしろを暗く
  c.fillStyle = 'rgba(5,7,16,' + 0.62 * inK * (1 - outK) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H);
  c.translate(slide, 0);
  const band = () => { c.beginPath(); c.moveTo(-60, yc - hh + skew * 0.5); c.lineTo(SCENE_W + 60, yc - hh - skew * 0.5); c.lineTo(SCENE_W + 60, yc + hh - skew * 0.5); c.lineTo(-60, yc + hh + skew * 0.5); c.closePath(); };
  c.save();
  band(); c.clip();
  // 帯の中：タイプの色 → 機体のうしろの光 → 放射の線 → 動きの線 → 機体の絵を大きく
  const mx = p.attLeft ? 200 + (1 - inK) * -70 : SCENE_W - 200 + (1 - inK) * 70, my = yc - (mx - 400) * skew / SCENE_W;
  const g = c.createLinearGradient(p.attLeft ? 0 : SCENE_W, 0, p.attLeft ? SCENE_W : 0, 0);
  g.addColorStop(0, mixHex(acc, '#0a0e1c', 0.35)); g.addColorStop(0.5, mixHex(acc, '#0a0e1c', 0.7)); g.addColorStop(1, '#0a0e1c');
  c.fillStyle = g; c.fillRect(0, 0, SCENE_W, SCENE_H);
  const rg = c.createRadialGradient(mx, my, 0, mx, my, 300);
  rg.addColorStop(0, 'rgba(255,255,255,0.95)'); rg.addColorStop(0.3, hexA(mixH(acc, '#ffffff', 0.45), 0.8)); rg.addColorStop(1, hexA(acc, 0));
  c.fillStyle = rg; c.fillRect(0, 0, SCENE_W, SCENE_H);
  if (!p.calm) {
    c.save(); c.translate(mx, my); c.rotate(t / 2600 * dir); c.fillStyle = 'rgba(255,255,255,0.13)';
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 900, Math.sin(a) * 900); c.lineTo(Math.cos(a + 0.11) * 900, Math.sin(a + 0.11) * 900); c.closePath(); c.fill(); }
    c.restore();
    c.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      const y = yc - 110 + p.r[i + 20] * 220, len = 140 + p.r[i] * 260;
      const x = ((p.r[i + 40] * 1200 + t * (2.4 + p.r[i + 60] * 2.4) * dir) % 1200 + 1200) % 1200 - 200;
      c.strokeStyle = 'rgba(255,255,255,' + (0.10 + p.r[i] * 0.2) + ')';
      c.beginPath(); c.moveTo(x, y - (x - 400) * skew / SCENE_W); c.lineTo(x + len, y - (x + len - 400) * skew / SCENE_W); c.stroke();
    }
  }
  const B = actorBox(att), dk = BS.scale * BS.dpr;
  c.save();
  if (B) {                                               // 絵を大きく（頭から腰のあたりが、帯に入る）。ゆっくり寄る
    // 大きな絵（影つき）は、はじめの1回だけ作って、あとはそれを貼る
    const pad = UNIT_ART.pad, hN = B.r[3] - pad * 2, z0 = Math.min(266 / B.h, 400 / B.w), M = 26;
    const key = def.id + att.side + dir + '|' + dk.toFixed(3);
    let cs = BS.cutSpr;
    if (!cs || cs.key !== key) {
      const half = Math.max(B.ax - pad, B.r[2] - pad - B.ax) * B.k * z0 + M, top = hN * 0.45 * B.k * z0 + M;
      const cv = (cs && cs.cv) || document.createElement('canvas');
      cv.width = Math.ceil(half * 2 * dk); cv.height = Math.ceil((B.h * z0 + M * 2) * dk);
      const x = cv.getContext('2d');
      x.setTransform(dk, 0, 0, dk, half * dk, top * dk);
      x.shadowColor = 'rgba(5,7,16,0.5)'; x.shadowOffsetX = -dir * 14 * dk; x.shadowOffsetY = 9 * dk; x.shadowBlur = 0;
      x.scale(z0, z0);
      drawActor(x, att, { x: 0, y: (B.foot - pad - hN * 0.45) * B.k + B.hover, face: dir, lean: 0.03, big: true }, 0, 0);
      cs = BS.cutSpr = { key, cv, ox: half * dk, oy: top * dk };
    }
    const z = (1 + 0.06 * span(t, 0, p.cut)) / dk;
    c.translate(mx, my); c.scale(z, z);
    c.drawImage(cs.cv, -cs.ox, -cs.oy);
  } else {
    c.translate(p.attLeft ? 170 + (1 - inK) * -60 : SCENE_W - 170 + (1 - inK) * 60, yc + 196); c.scale(2.5, 2.5);
    drawActor(c, att, { x: 0, y: 0, face: dir, lean: 0.06, arm: base ? -0.1 : -0.5 + 0.25 * Math.sin(t / 130), big: true }, t, 0);
  }
  c.restore();
  // 文字の側を少し暗く（読みやすく）
  const tg = c.createLinearGradient(p.attLeft ? SCENE_W : 0, 0, p.attLeft ? 330 : SCENE_W - 330, 0);
  tg.addColorStop(0, 'rgba(8,11,23,0.72)'); tg.addColorStop(1, 'rgba(8,11,23,0)');
  c.fillStyle = tg; c.fillRect(0, 0, SCENE_W, SCENE_H);
  c.restore();
  // 帯のふち（レアリティの色）
  const trim = base ? TEAM_COL[att.side].light : rarityTrim(def, t);
  c.strokeStyle = trim; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-60, yc - hh + skew * 0.5); c.lineTo(SCENE_W + 60, yc - hh - skew * 0.5); c.stroke();
  c.beginPath(); c.moveTo(-60, yc + hh + skew * 0.5); c.lineTo(SCENE_W + 60, yc + hh - skew * 0.5); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-60, yc - hh + skew * 0.5 + 9); c.lineTo(SCENE_W + 60, yc - hh - skew * 0.5 + 9); c.stroke();
  // 名前と武器名
  if (hh > 60) {
    const tx = p.attLeft ? SCENE_W - 40 : 40, al = p.attLeft ? 'right' : 'left';
    const ty = yc - (tx - 400) * skew / SCENE_W;
    c.save();
    c.translate(tx, ty); c.rotate(-Math.atan2(skew, SCENE_W));
    const pop = 1 + 0.5 * (1 - eOut(span(t, p.cut * 0.18, p.cut * 0.42)));
    const who = (spec.isCounter ? '反撃　' : '') + att.name;
    sceneText(c, who, 0, -40, fpx(24, 13), '#fff', '#0a0e1c', al);
    if (!base && def.rarity) sceneText(c, def.rarity + '・' + (TYPE_NAME[def.type] || ''), 0, -40 - fpx(24, 13) * 0.98, fpx(15, 10), trim, '#0a0e1c', al, '700 ' + FONT_UI);
    c.scale(pop, pop);
    const wn = spec.w.name, ws = Math.min(fpx(54, 24), 420 / Math.max(1, wn.length) * 1.02);
    sceneText(c, wn, 0, 16, ws, '#fff', mixHex(acc, '#0a0e1c', 0.35), al);
    c.restore();
  }
  c.restore();
  // はじめの光
  const fl = 1 - span(t, 0, 140);
  if (fl > 0 && !p.calm) { c.fillStyle = 'rgba(255,255,255,' + fl * 0.75 + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
}

/* ---------- 1コマ描く ---------- */
function sceneFrame(spec, p, t, now) {
  const c = BS.ctx, k = BS.scale * BS.dpr, res = spec.res || {}, st = G.st;
  const att = spec.att, tgt = spec.tgt, attBase = !!att.isBase, tgtBase = !!tgt.isBase;
  const aLeft = p.attLeft, af = aLeft ? 1 : -1;                    // 攻撃側の向き
  const ax0 = SCENE_HOME[aLeft ? 0 : 1], tx0 = SCENE_HOME[aLeft ? 1 : 0];
  // 時間：カットインのあと、動き。当たった瞬間は、体の動きだけ少し止める（hs）。光や火花は止めない
  const ta = t - p.cut;                                            // 動きが始まってからの時間
  const tw = ta < p.ti ? ta : ta < p.ti + p.hs ? p.ti : ta - p.hs; // 止めをのぞいた時間（体の動き）
  const th = tw - p.ti;                                            // 当たってからの時間（体の動き。負なら当たる前）
  const tr = ta - p.ti;                                            // 当たってからの、止めをふくむ時間（光・火花）
  const tEnd = p.cut + p.act + p.hold;
  const hit = p.hit, crit = !!res.crit, big = p.anim === 'cannon' || p.anim === 'missile' || p.anim === 'hammer';
  const mo = p.calm ? 0 : 1;                                       // 動きをひかえる設定：のびちぢみ・ゆれ・ちらつきをしない
  const idleBob = Math.sin(now / 420) * 1.5;

  /* --- 攻撃側の姿勢（時刻 w での姿勢。残像にも使う） --- */
  const reach = clamp(actorFront(att) * 0.8 + actorFront(tgt) * 0.62, 96, 250), cx = tx0 - af * reach;
  const poseA = (w) => {
    const o = { x: ax0, y: SCENE_GROUND, face: af, lean: 0, arm: attBase ? -0.08 : 1.05, sx: 1, sy: 1, flash: 0 };
    if (w < 0) return o;
    if (p.support) {                                               // 支援：一歩出て、手をかざす
      const up = eOut(span(w, 0, 220)) * (1 - span(w, p.act - 220, p.act));
      o.arm = lerp(1.05, -0.2, up); o.lean = 0.07 * up; o.x += af * 10 * up; o.y -= Math.sin(span(w, 0, 320) * Math.PI) * 14 * mo;
    } else if (p.melee) {                                          // 格闘：ためる → ふみこむ → ふりぬく → 飛びのく
      const wind = eOut(span(w, 0, 200)), dash = eIn(span(w, 200, p.ti)), back = eIO(span(w, p.ti + 190, p.ti + 500));
      const strike = span(w, p.ti - 80, p.ti), after = span(w, p.ti, p.ti + 240);
      o.x = ax0 - af * 22 * wind * (1 - dash) + (cx - ax0) * dash * (1 - back) + af * 14 * strike * (1 - after);
      o.y = SCENE_GROUND - Math.sin(back * Math.PI) * 40;
      if (p.anim === 'hammer') o.y -= Math.sin(span(w, 200, p.ti) * Math.PI) * 78;      // 飛び上がって、たたきつける
      o.lean = -0.17 * wind * (1 - strike) + 0.34 * strike * (1 - after);
      const run = dash * (1 - strike);
      o.sx = 1 + mo * (-0.06 * wind * (1 - dash) + 0.13 * run + 0.07 * strike * (1 - after));
      o.sy = 1 + mo * (0.05 * wind * (1 - dash) - 0.08 * run - 0.04 * strike * (1 - after));
      const sw = span(w, p.ti - 90, p.ti + 20);                    // （シルエットのときの腕）
      const up = p.anim === 'lance' ? 0.15 : p.anim === 'punch' ? -0.9 : -2.1, dn = p.anim === 'lance' ? 0 : p.anim === 'punch' ? 0.05 : 0.75;
      o.arm = lerp(1.05, up, wind) * (1 - sw) + dn * sw;
      if (w > p.ti + 260) o.arm = lerp(dn, 1.05, span(w, p.ti + 260, p.ti + 480));
    } else {                                                       // 射撃：かまえる → 撃った反動でのけぞる
      const aim = eOut(span(w, 0, Math.max(120, p.tf - 60)));
      const rc = w >= p.tf ? 1 - eOut(span(w, p.tf, p.tf + (big ? 460 : 280))) : 0;
      const burst = p.anim === 'bullets' && w >= p.tf && w < p.tf + 520;
      const kick = (burst ? 6 * Math.abs(Math.sin(w / 27)) : rc * (big ? 40 : p.anim === 'rail' ? 28 : 18)) * (attBase ? 0.2 : 1);
      o.x = ax0 + af * (attBase ? 0 : 8) * aim * (1 - rc) - af * kick;
      o.lean = attBase ? 0 : (p.anim === 'missile' ? -0.08 : 0.05) * aim - rc * (big ? 0.17 : 0.09) - (burst ? 0.03 : 0);
      if (!attBase) { o.sx = 1 - mo * rc * 0.06; o.sy = 1 + mo * rc * 0.05; }
      const up = p.anim === 'missile' ? -0.95 : p.anim === 'wave' ? -0.35 : 0;
      o.arm = attBase ? lerp(-0.08, up * 0.6, aim) : lerp(1.05, up, aim);
      if (w > p.act - 240) o.arm = lerp(o.arm, attBase ? -0.08 : 1.05, span(w, p.act - 240, p.act));
    }
    return o;
  };
  const A = poseA(tw);
  if (ta < 0 || tw > p.ti + 520) A.y += idleBob;
  let drive = 0, dust = 0;
  if (ta >= 0 && !p.support) {
    if (p.melee) { const dash = eIn(span(tw, 200, p.ti)), back = eIO(span(tw, p.ti + 190, p.ti + 500)); drive = af * dash * (1 - back) * 1.4; dust = dash * (1 - span(tw, p.ti, p.ti + 60)); }
    else drive = tw >= p.tf && tw < p.ti + 200 ? af * 0.5 : 0;
  }

  /* --- 相手の姿勢 --- */
  const D = { x: tx0, y: SCENE_GROUND + idleBob * 0.8, face: -af, lean: 0, arm: tgtBase ? -0.08 : 1.05, sx: 1, sy: 1, flash: 0, alpha: 1 };
  const ghosts = [];
  if (p.support) {
    if (th >= 0) { D.flash = 0.6 * (1 - span(th, 0, 560)); D.tint = spec.w.effect === 'supply' ? '#7fe6ff' : '#8dffb5'; D.y -= Math.sin(span(th, 0, 360) * Math.PI) * 8 * mo; }
  } else if (th >= -220 && !hit && !tgtBase) {         // よける：うしろへ飛びのき、残像を残す
    const j = span(th, -160, 140), b = eIO(span(th, 300, 620));
    const hop = eOut(j) * (1 - b);
    D.x = tx0 + af * 84 * hop; D.y -= Math.sin(clamp(j, 0, 1) * Math.PI) * 54 * (1 - b);
    D.lean = -0.2 * hop;
    for (let i = 1; i <= 3; i++) { const h2 = eOut(span(th - i * 46, -160, 140)) * (1 - b); if (h2 < hop - 0.02) ghosts.push({ x: tx0 + af * 84 * h2, a: 0.34 - i * 0.08 }); }
  } else if (hit && th >= 0) {                         // 当たった：白く光る → 赤くそまる。のけぞって下がり、ふるえる
    const pushed = !!res.push && !p.ko;                              // ふっとばし：大きく下がって、もどらない
    const kb = (p.guard ? 12 : pushed ? 104 : crit ? 50 : 30) * (tgtBase ? 0.15 : 1) * (p.calm ? 0.3 : 1);
    const rec = pushed ? 1 - 0.25 * eOut(span(th, 200, 620)) : 1 - eOut(span(th, 0, 440));
    const jit = mo && !tgtBase && tr < 300 ? Math.sin(tr / 8) * 6 * (1 - tr / 300) : 0;
    D.x = tx0 + af * kb * (th < p.hs ? 0.6 : rec + (1 - rec) * (p.ko ? 1.2 : 0)) + jit;
    D.lean = -(p.guard ? 0.05 : 0.22) * (p.ko ? 1 + span(th, 200, 700) * 2.2 : rec);
    const sq = mo * (1 - span(th, 0, 220)) * (p.guard ? 0.4 : 1) * (tgtBase ? 0.3 : 1);
    D.sx = 1 - 0.1 * sq; D.sy = 1 + 0.07 * sq;
    const wf = Math.max(0, 1 - th / (crit ? 260 : 170)), rf = (p.guard ? 0.22 : 0.46) * (1 - span(th, 140, 640));
    if (wf >= rf) { D.flash = wf; D.tint = crit ? '#ffe9a6' : '#fff'; } else { D.flash = rf; D.tint = p.guard ? '#7fd0ff' : '#ff3d4f'; }
    if (p.ko) {                                        // 倒れる：ちかちか光りながら、くずれて消える
      const fall = span(th, 260, 760);
      D.alpha = 1 - eIn(fall); D.y += fall * 18;
      D.flash = Math.max(wf, 0.5 + 0.5 * Math.sin(th / 28)) * (1 - fall);
      D.tint = wf > 0.4 ? '#fff' : '#ff7a3c';
      D.x += mo * Math.sin(th / 11) * 4 * (1 - fall);
    }
  }
  if (p.guard && th > -260) {
    D.lean += 0.1 * eOut(span(th, -260, -40)) * (1 - span(th, 300, 520));
    if (!tgtBase) D.arm = lerp(1.05, -0.25, eOut(span(th, -260, -60))) * (1 - span(th, 320, 560)) + 1.05 * span(th, 320, 560);
  }

  /* --- 描く --- */
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, SCENE_W, SCENE_H);
  c.save();
  c.beginPath(); c.rect(0, 0, SCENE_W, SCENE_H); c.clip();
  // ゆれ・ズーム（当たった瞬間）
  const core = actorCore(tgt, { x: tx0, y: SCENE_GROUND }), coreA = actorCore(att, A);
  c.save();
  if (hit && tr >= 0 && !p.support && !p.calm) {
    const amp = (p.guard ? 4 : crit ? 15 : 8) + (big ? 6 : 0), u = span(tr, 0, crit ? 460 : 320);
    c.translate(Math.sin(tr / 13) * amp * (1 - u), Math.cos(tr / 17) * amp * 0.7 * (1 - u));
    if (crit) { const z = 1 + 0.08 * (1 - eOut(span(tr, 0, 420))); c.translate(core[0], core[1]); c.scale(z, z); c.translate(-core[0], -core[1]); }
  }
  sceneBackdrop(c, st, p, now, ta >= 0 && ta < p.act ? drive : 0, p.melee && ta >= 0 && ta < p.act ? drive / 1.4 : 0);
  // 足もとの光（軍の色）
  for (const [u, x] of [[att, ax0], [tgt, tx0]]) { c.save(); c.translate(x, SCENE_GROUND + 6); c.scale(1, 0.2); fxGlow(c, 0, 0, 150, TEAM_COL[u.side].main, 0.42); c.restore(); }
  // 踏みこみの土けむり
  if (dust > 0.05 && !p.calm) {
    for (let i = 0; i < 7; i++) {
      const px = A.x - af * (30 + i * 24), py = SCENE_GROUND - 6 - p.r[i] * 12, rr = 12 + i * 4;
      const g = c.createRadialGradient(px, py, 0, px, py, rr);
      g.addColorStop(0, 'rgba(226,216,196,' + 0.4 * dust * (1 - i / 7) + ')'); g.addColorStop(1, 'rgba(226,216,196,0)');
      c.fillStyle = g; c.beginPath(); c.arc(px, py, rr, 0, TAU); c.fill();
    }
  }
  const glow = TEAM_COL[att.side].light, beamC = mixH(TEAM_COL[att.side].main, glow, 0.35);
  const acc = attBase ? '#ffcf4a' : (TYPE_COLOR[att.def.type] || glow);
  // 相手（残像 → 本体）
  for (const g of ghosts) drawActor(c, tgt, Object.assign({}, D, { x: g.x, alpha: g.a, flash: 0.6, tint: '#bfe6ff', keep: true }), now, 1);
  if (D.alpha > 0.01) drawActor(c, tgt, D, now, 1);
  const tHpShow = th < 0 ? spec.before.tgtHp : tgt.hp;
  if (!tgtBase && !p.ko && tHpShow > 0 && tHpShow / tgt.maxHp <= 0.35) fxHurt(c, D.x, core[1], p, now, mo ? 1 : 0.6);
  // 守りの壁
  if (p.guard && th > -220 && th < 520) fxBarrier(c, D.x - af * (actorFront(tgt) * 0.55 + 14), core[1], eOut(span(th, -220, -40)) * (1 - span(th, 300, 520)), -af, tr, now);
  // 攻撃側（ふみこみの残像 → 本体）
  if (p.melee && mo && tw > 210 && tw < p.ti + 90) {
    for (let i = 3; i >= 1; i--) drawActor(c, att, Object.assign(poseA(tw - i * 34), { alpha: 0.3 - i * 0.07, flash: 0.8, tint: glow, keep: true }), now, 0);
  }
  if (p.melee && ta >= 0 && tw < p.ti) fxGlow(c, coreA[0], coreA[1], 120, beamC, 0.5 * eOut(span(tw, 0, 200)) * (1 - span(tw, p.ti - 120, p.ti)));
  drawActor(c, att, A, now, 0);
  if (!attBase && att.hp > 0 && att.hp / att.maxHp <= 0.35) fxHurt(c, A.x, coreA[1], p, now + 500, mo ? 1 : 0.6);
  const tip = actorTip(att, A, now);
  const hitX = hit ? core[0] - af * 18 : core[0], hitY = core[1];
  const hot = p.guard ? '#bfe6ff' : crit ? '#ffe27a' : '#fff3c2';                       // 当たった所の光の色
  const shards = [TEAM_COL[tgt.side].main, TEAM_COL[tgt.side].dark, '#dfe6f7', '#3a4258'];   // 飛びちる破片の色
  // 当たった所の、共通の光（とげの光・十字の光・衝撃の輪・火花・破片）
  const impact = (size) => {
    fxStar(c, hitX, hitY, span(tr, 0, 300 + p.hs), size, hot, 8);
    fxFlare(c, hitX, hitY, size * 2, size * 0.07, hot, 1 - span(tr, 0, 280 + p.hs), 0.5);
    fxShock(c, hitX, hitY, span(tr, 30, 460), size * 1.15, p.guard ? '#7fd0ff' : beamC, 7);
    fxSparks(c, hitX, hitY, span(tr, 0, 540), p, 3, crit ? 18 : 11, size * 1.45, p.guard ? '#bfe6ff' : '#ffd27a', af);
    if (!p.guard) fxDebris(c, hitX, hitY, span(tr, 0, 780), p, 40, crit ? 12 : 7, crit ? 250 : 180, shards, af);
  };
  // たてに立った輪（ビームのまわりなど）
  const hoop = (x, y, r, a, col, w) => { if (a <= 0) return; c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a); c.strokeStyle = col; c.lineWidth = w || 2.5; c.beginPath(); c.ellipse(x, y, r * 0.36, r, 0, 0, TAU); c.stroke(); c.restore(); };

  /* --- 武器ごとの効果 --- */
  if (ta >= 0) {
    if (p.melee) {
      const sx = tx0 - af * 40, sy = core[1];
      if (p.anim === 'slash') {
        fxSlash(c, sx, sy, span(tw, p.ti - 80, p.ti + 270), af, crit ? 150 : 124, beamC, 0);
        if (crit && hit) fxSlash(c, sx, sy, span(tr, 40, 360), af, 118, '#ffe27a', 2.3);       // 返す刀
        if (hit) fxCut(c, hitX, hitY, span(tr, 0, 440), 200, af * -0.62, hot);
      } else if (p.anim === 'claw') {
        for (let i = 0; i < 3; i++) fxCut(c, sx + af * (i - 1) * 6, sy + (i - 1) * 32, span(tw, p.ti - 50 + i * 45, p.ti + 290 + i * 45), 128, af * 0.55, i === 1 ? '#ffffff' : beamC);
      } else if (p.anim === 'lance') {
        const lk = span(tw, p.ti - 70, p.ti + 260);
        if (lk > 0 && lk < 1) fxBeamLine(c, sx - af * 250 * (1 - lk * 0.5), sy, sx + af * (40 + 170 * eOut(lk)), sy, 9 * (1 - lk), beamC, 1 - lk);
        if (hit) for (let i = 0; i < 3; i++) { const q = span(tr, i * 55, 380 + i * 55); if (q > 0 && q < 1) hoop(hitX + af * (16 + i * 44 + q * 30), hitY, (60 - i * 12) * eOut(q), 1 - q, i ? beamC : '#ffffff', 4 * (1 - q) + 1); }
      } else if (p.anim === 'punch') {
        if (hit) { fxShock(c, hitX, hitY, span(tr, 0, 300), 76, '#ffffff', 10); fxShock(c, hitX, hitY, span(tr, 90, 480), 128, beamC, 7); }
      } else if (p.anim === 'hammer' && th >= 0) {                  // たたきつけ：地面を走る輪・土けむり・石
        fxShock(c, hitX, SCENE_GROUND + 2, span(tr, 0, 600), 240, '#ffd9a0', 11, 0.2);
        fxSmoke(c, hitX, SCENE_GROUND - 4, span(tr, 0, 900), p, 30, 9, 50, 240, false);
        fxDebris(c, hitX, SCENE_GROUND - 6, span(tr, 0, 820), p, 60, 10, 270, ['#6b5a48', '#8e7a62', '#3a3530'], 0);
      }
      if (hit && th >= 0) impact(p.anim === 'hammer' ? 150 : crit ? 136 : 104);
    } else if (p.anim === 'beam') {
      if (tw < p.tf) fxCharge(c, tip[0], tip[1], span(tw, p.tf - 270, p.tf), p, 30, 9, beamC, now);
      if (tw >= p.tf) {
        const grow = eOut(span(tw, p.tf, p.tf + 90)), fade = 1 - eIn(span(tw, p.tf + 180, p.tf + 470));
        const ex = hit ? hitX : tx0 + af * 420, ey = hit ? hitY : core[1] - 6;
        const bx = lerp(tip[0], ex, grow), by = lerp(tip[1], ey, grow);
        fxBeamLine(c, tip[0], tip[1], bx, by, (crit ? 17 : 12) * fade, beamC, fade, mo ? now : undefined);
        for (let i = 0; i < 4; i++) { const q = (((tw - p.tf) / 260 + i / 4) % 1); hoop(lerp(tip[0], bx, q), lerp(tip[1], by, q), 16 + 10 * q, fade * (1 - q) * 0.9, beamC); }
        fxMuzzle(c, tip[0], tip[1], span(tw, p.tf, p.tf + 230), af, 74, beamC);
        fxGlow(c, tip[0], tip[1], 42, beamC, fade * 0.8);
        if (hit && grow >= 1) fxGlow(c, hitX, hitY, 74, beamC, fade);
      }
      if (hit && th >= 0) impact(crit ? 130 : 98);
    } else if (p.anim === 'bullets') {
      for (let i = 0; i < 6; i++) {
        const t0 = p.tf + i * 85, bk = span(tw, t0, t0 + 110), jy = (p.r[i + 4] - 0.5) * 38;
        const ex = hit ? hitX : tx0 + af * 420, ey = hitY + jy, b0 = Math.max(0, bk - 0.26);
        if (bk > 0 && bk < 1) fxBeamLine(c, lerp(tip[0], ex, b0), lerp(tip[1], ey, b0), lerp(tip[0], ex, bk), lerp(tip[1], ey, bk), 4.5, '#ffb23e', 1);
        fxMuzzle(c, tip[0], tip[1], span(tw, t0, t0 + 80), af, 40, '#ffd27a');
        if (hit) {
          const hx = hitX + (p.r[i + 10] - 0.5) * 34;
          fxStar(c, hx, ey, span(tw, t0 + 110, t0 + 270), 30, i === 5 && crit ? '#ffe27a' : '#fff3c2', 5);
          fxSparks(c, hx, ey, span(tw, t0 + 110, t0 + 340), p, i * 7, 4, 64, '#ffd27a', af * 0.6);
        }
      }
      if (hit && th >= 0) impact(crit ? 112 : 72);
    } else if (p.anim === 'cannon') {
      if (tw < p.tf) fxCharge(c, tip[0], tip[1], span(tw, 30, p.tf), p, 30, 12, '#ffb23e', now);
      if (tw >= p.tf) {
        fxMuzzle(c, tip[0], tip[1], span(tw, p.tf, p.tf + 320), af, 136, '#ffb23e');
        fxShock(c, tip[0], tip[1], span(tw, p.tf, p.tf + 340), 92, '#ffd9a0', 7);
        fxSmoke(c, tip[0] + af * 10, tip[1], span(tw, p.tf + 60, p.tf + 760), p, 50, 5, 30, 66, false);
        const fk = span(tw, p.tf, p.ti), ex = hit ? hitX : tx0 + af * 420;
        if (fk < 1) { const x = lerp(tip[0], ex, fk), y = lerp(tip[1], hitY, fk); fxBeamLine(c, x - af * 74, y, x, y, 12, '#ffb23e', 1, mo ? now : undefined); fxGlow(c, x, y, 36, '#ffe27a', 1); }
      }
      if (th >= 0 && hit) {
        fxBlast(c, hitX, hitY, span(tr, 0, 660 + p.hs), crit ? 176 : 142, p, 21);
        fxFlare(c, hitX, hitY, 320, 11, '#ffe27a', 1 - span(tr, 0, 260 + p.hs), 0.3);
        fxSparks(c, hitX, hitY, span(tr, 0, 600), p, 21, 16, 200, '#ffd27a', af * 0.6);
        fxDebris(c, hitX, hitY, span(tr, 0, 860), p, 40, crit ? 14 : 10, 270, shards, af * 0.6);
      }
    } else if (p.anim === 'rail') {
      const ch = span(tw, 40, p.tf);
      if (ch > 0 && tw < p.tf) {
        c.save(); c.globalAlpha = 0.55 * ch; c.strokeStyle = '#ff5d6c'; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] + af * 900, tip[1] + (hitY - tip[1]) * 1.2); c.stroke(); c.restore();
        fxCharge(c, tip[0], tip[1], ch, p, 30, 7, '#8fe9ff', now);
      }
      if (tw >= p.tf) {
        const fade = 1 - eIn(span(tw, p.tf + 60, p.tf + 420));
        const ex = hit ? hitX : tip[0] + af * 900, ey = hit ? hitY : tip[1] + (hitY - tip[1]) * 1.2 - 16;
        fxBeamLine(c, tip[0], tip[1], ex, ey, (crit ? 15 : 10) * fade, '#8fe9ff', fade, mo ? now : undefined);
        if (mo) for (let i = 0; i < 2; i++) fxBolt(c, tip[0], tip[1], ex, ey, p, 10 + i * 17 + (Math.floor(now / 50) % 9), 24, 1.6, '#b6f1ff', fade * 0.9);
        for (let i = 1; i <= 4; i++) { const q = span(tw, p.tf + i * 14, p.tf + 320 + i * 14); if (q > 0 && q < 1) hoop(lerp(tip[0], ex, i / 5), lerp(tip[1], ey, i / 5), 14 + 34 * eOut(q), 1 - q, '#b6f1ff', 3); }
        fxMuzzle(c, tip[0], tip[1], span(tw, p.tf, p.tf + 250), af, 112, '#8fe9ff');
        if (hit) fxBeamLine(c, hitX, hitY, hitX + af * 260, hitY + (hitY - tip[1]) * 0.3, 5 * fade, '#8fe9ff', fade * 0.8);      // つきぬける光
      }
      if (hit && th >= 0) impact(crit ? 150 : 115);
    } else if (p.anim === 'missile') {
      // 3発が、高さのちがう山なりで飛ぶ。最後の1発が当たる瞬間が p.ti
      const apex = [-150, -230, -190], off = [[-26, 18], [24, -16], [0, 0]];
      const hy0 = hit ? hitY : SCENE_GROUND - 20;
      fxMuzzle(c, tip[0], tip[1], span(tw, p.tf, p.tf + 220), af, 60, '#ffd27a');
      fxSmoke(c, tip[0], tip[1], span(tw, p.tf, p.tf + 700), p, 52, 5, 26, 60, false);
      for (let m = 0; m < 3; m++) {
        const t0 = p.tf + m * 70, t1 = p.ti - (2 - m) * 60, fk = span(tw, t0, t1);
        const ex = hitX + off[m][0], ey = hy0 + off[m][1], mxx = (tip[0] + ex) / 2;
        const bz = (q) => { const u = 1 - q; return [u * u * tip[0] + 2 * u * q * mxx + q * q * ex, u * u * tip[1] + 2 * u * q * apex[m] + q * q * ey]; };
        if (tw >= t0) {
          for (let i = 0; i < 12; i++) {     // 煙の尾
            const q = fk - i * 0.036; if (q <= 0 || q >= 1) continue;
            const b = bz(q); c.fillStyle = 'rgba(232,226,214,' + 0.36 * (1 - i / 12) * (1 - span(tw, t1, t1 + 320)) + ')';
            c.beginPath(); c.arc(b[0], b[1], 4 + i * 1.3, 0, TAU); c.fill();
          }
          if (fk < 1) { const b = bz(fk), b2 = bz(Math.max(0, fk - 0.035)); fxBeamLine(c, b2[0], b2[1], b[0], b[1], 7, '#ffb23e', 1); fxGlow(c, b[0], b[1], 22, '#ffe27a', 1); }
        }
        if (m < 2 && tw >= t1) { fxBlast(c, ex, ey, span(tw, t1, t1 + 460), hit ? 84 : 70, p, 31 + m * 9, true); fxSparks(c, ex, ey, span(tw, t1, t1 + 420), p, 27 + m * 5, 8, 120, '#ffd27a', 0); }
      }
      if (th >= 0) {
        fxBlast(c, hitX, hy0, span(tr, 0, 680 + p.hs), hit ? (crit ? 186 : 152) : 112, p, 27);
        fxSparks(c, hitX, hy0, span(tr, 0, 640), p, 27, 16, 210, '#ffd27a', 0);
        if (hit) { fxFlare(c, hitX, hitY, 320, 11, '#ffe27a', 1 - span(tr, 0, 260 + p.hs), 0.3); fxDebris(c, hitX, hitY, span(tr, 0, 880), p, 40, crit ? 14 : 10, 280, shards, af * 0.4); }
      }
    } else if (p.anim === 'wave') {
      if (tw < p.tf) fxCharge(c, tip[0], tip[1], span(tw, 60, p.tf), p, 30, 8, acc, now);
      for (let i = 0; i < 5; i++) {
        const wk = span(tw, p.tf + i * 60, p.ti + i * 60 + 80);
        if (wk <= 0 || wk >= 1) continue;
        const x = lerp(tip[0], hit ? hitX : tx0 + af * 300, wk), a0 = af > 0 ? -0.95 : Math.PI - 0.95, rr = 28 + wk * 50;
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        c.beginPath(); c.arc(x - af * 40, hitY, rr, a0, a0 + 1.9);
        c.globalAlpha = 0.4 * (1 - wk * 0.6); c.strokeStyle = acc; c.lineWidth = 13; c.stroke();
        c.globalAlpha = 0.95 * (1 - wk * 0.6); c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.stroke();
        c.restore();
      }
      if (hit && th >= 0) {
        fxShock(c, hitX, hitY, span(tr, 0, 500), 124, acc, 8);
        fxSparks(c, hitX, hitY, span(tr, 0, 480), p, 12, 12, 130, acc, 0);
        fxFlare(c, hitX, hitY, 190, 7, acc, 1 - span(tr, 0, 260), 0.5);
        if (mo) for (let i = 0; i < 3; i++) { const bxx = hitX + (p.r[i + 33] - 0.5) * 130; fxBolt(c, bxx, hitY - 84, bxx + (p.r[i + 36] - 0.5) * 60, hitY + 84, p, 5 + i * 11 + (Math.floor(now / 55) % 7), 24, 1.8, acc, 1 - span(tr, 0, 600)); }
      }
    } else if (p.support) {
      const colS = spec.w.effect === 'supply' || p.anim === 'supply' ? '#7fe6ff' : '#8dffb5';
      const plus = (x, y, s, a) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = colS; c.fillRect(x - s, y - s / 3, s * 2, s * 2 / 3); c.fillRect(x - s / 3, y - s, s * 2 / 3, s * 2); c.restore(); };
      if (tw < p.tf + 300) fxGlow(c, tip[0], tip[1], 46, colS, 0.8 * eOut(span(tw, 0, p.tf)) * (1 - span(tw, p.tf + 100, p.tf + 300)));
      for (let i = 0; i < 14; i++) {
        const q = span(tw, p.tf + i * 34, p.tf + 300 + i * 34);
        if (q <= 0 || q >= 1) continue;
        const x = lerp(tip[0], core[0], q), y = lerp(tip[1], core[1], q) - Math.sin(q * Math.PI) * (30 + p.r[i] * 40);
        plus(x, y, 6, 0.95); fxGlow(c, x, y, 16, colS, 0.5);
      }
      if (th >= 0) {
        const pk = span(th, 0, 700), pa = Math.sin(pk * Math.PI);         // 光の柱
        if (pa > 0) {
          c.save(); c.globalCompositeOperation = 'lighter';
          const g = c.createLinearGradient(0, SCENE_GROUND, 0, SCENE_GROUND - 300);
          g.addColorStop(0, hexA(colS, 0.55 * pa)); g.addColorStop(1, hexA(colS, 0));
          c.fillStyle = g; c.fillRect(core[0] - 62 * (0.6 + 0.4 * pa), SCENE_GROUND - 300, 124 * (0.6 + 0.4 * pa), 300);
          c.restore();
        }
        fxShock(c, core[0], SCENE_GROUND + 2, span(th, 0, 620), 130, colS, 8, 0.22);
        fxShock(c, core[0], core[1], span(th, 60, 640), 110, colS, 6);
        for (let i = 0; i < 9; i++) { const q = span(th, i * 50, 540 + i * 50); if (q > 0 && q < 1) plus(core[0] + (p.r[i + 8] - 0.5) * 120, core[1] + 56 - q * 130, 7, 1 - q); }
      }
    }
    // 倒したときの爆発：小さな爆発が続いたあと、大きく爆発する
    if (p.ko && th > 180) {
      for (let i = 0; i < 4; i++) fxBlast(c, D.x + (p.r[i + 70] - 0.5) * 120, core[1] + (p.r[i + 76] - 0.5) * 110, span(th, 200 + i * 110, 690 + i * 110), 78 + p.r[i + 80] * 50, p, 64 + i * 5, true);
      fxBlast(c, D.x, core[1], span(th, 560, 1160), 226, p, 12);
      if (th >= 560) fxFlare(c, D.x, core[1], 540, 17, '#ffe27a', 1 - span(th, 560, 900), 0.3);
      fxSparks(c, D.x, core[1], span(th, 560, 1240), p, 17, 20, 270, '#ffd27a', 0);
      fxDebris(c, D.x, core[1], span(th, 560, 1560), p, 33, 16, 340, shards, 0);
    }
    // クリティカル：集中線。当たった瞬間だけ、色を反転（ほんの一瞬）
    if (hit && crit && tr >= 0 && mo && !p.support) {
      fxLines(c, hitX, hitY, span(tr, 0, 400 + p.hs), p, 5, 28, '#ffffff', 170);
      if (tr < 45) { c.save(); c.globalCompositeOperation = 'difference'; c.fillStyle = '#ffffff'; c.fillRect(-40, -40, SCENE_W + 80, SCENE_H + 80); c.restore(); }
    }
  }
  c.restore();   // ゆれ・ズームはここまで

  /* --- 数字と文字 --- */
  if (ta >= 0 && th >= 0) {
    const pop = 1 + 0.9 * (1 - eOut(span(tr, 0, 170))), rise = eOut(span(tr, 0, 700)) * 34;
    const nx = clamp(core[0] + af * (hit ? 30 : -30), 110, SCENE_W - 110), ny = Math.max(fpx(132, 96), core[1] - 96 - rise);
    const fadeT = 1 - span(t, tEnd - 60, tEnd + 120);
    c.save(); c.globalAlpha = fadeT; c.translate(nx, ny); c.scale(pop, pop);
    if (p.support) {
      const sup = spec.w.effect === 'supply';
      sceneText(c, sup ? 'EN +' + (res.supply || 0) : '+' + (res.heal || 0), 0, 0, fpx(58, 26), sup ? '#7fe6ff' : '#8dffb5', '#0a0e1c');
      if (res.cleared && res.cleared.length) sceneText(c, '状態回復', 0, fpx(44, 22), fpx(20, 12), '#ffffff', '#0a0e1c', 'center', FONT_UI);
    } else if (!hit) {
      c.rotate(-0.08); sceneText(c, 'MISS', 0, 0, fpx(58, 26), '#dfe6f7', '#0a0e1c');
    } else {
      sceneText(c, '-' + res.dmg, 0, 0, fpx(crit ? 82 : 62, crit ? 34 : 28), crit ? '#ffcf4a' : '#fff', '#0a0e1c');
      if (crit) { c.rotate(-0.07); sceneText(c, 'CRITICAL!', 0, -fpx(64, 28), fpx(30, 15), '#fff3c2', '#7a4a00'); }
      else if (p.guard) sceneText(c, 'GUARD', 0, -fpx(50, 24), fpx(24, 13), '#bfe6ff', '#0a0e1c');
      // とくべつな効果（状態異常・ふっとばし・EN吸収）
      const tags = [];
      if (res.pincer) tags.push(['挟み撃ち！ ×' + PINCER_DMG, '#ffcf4a']);
      if (res.push) tags.push([res.push.blocked ? 'ふっとばし → 激突 -' + res.push.slam : 'ふっとばし！', '#ffcf4a']);
      if (res.status && res.statusOn && res.statusOn.indexOf(spec.tgt) >= 0) tags.push([STATUS_NAME[res.status] + '！', STATUS_COLOR[res.status]]);
      if (res.drain) tags.push(['EN -' + res.drain, '#7fe6ff']);
      if (crit) c.rotate(0.07);
      tags.forEach((tg, i) => sceneText(c, tg[0], 0, fpx(46, 24) + i * fpx(26, 15), fpx(22, 13), tg[1], '#0a0e1c', 'center', FONT_UI));
    }
    c.restore();
  }

  /* --- 上の表示 --- */
  const hk = eOut(span(th, 0, 460)), wk = span(th, 240, 900);
  const tHpNow = th < 0 ? spec.before.tgtHp : lerp(spec.before.tgtHp, tgt.hp, hk);
  const tHpGhost = th < 0 ? spec.before.tgtHp : lerp(spec.before.tgtHp, tgt.hp, eOut(wk));
  const fireT = p.melee ? p.ti : p.tf || p.ti;
  const aEn = lerp(spec.before.attEn, att.en, eOut(span(tw, fireT, fireT + 300)));
  const tEn = th < 0 ? spec.before.tgtEn : lerp(spec.before.tgtEn, tgt.en, hk);
  const roleA = spec.isCounter ? '反撃' : p.support ? '支援' : '攻撃';
  sceneHud(c, att, aLeft, att.hp, att.hp, attBase ? 0 : aEn, now, roleA);
  sceneHud(c, tgt, !aLeft, tHpNow, tHpGhost, tgtBase ? 0 : tEn, now, '');

  /* --- カットイン・光・スキップの案内 --- */
  if (t < p.cut) sceneCutin(c, spec, p, t);
  if (hit && tr >= 0 && !p.support && !p.calm) {
    const fl = 1 - span(tr, 0, crit ? 240 : 130);
    if (fl > 0) { c.fillStyle = (crit ? 'rgba(255,225,130,' : 'rgba(255,255,255,') + fl * (crit ? 0.5 : 0.34) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
  }
  if (p.ko && !p.calm && th >= 560) { const fl = 1 - span(th, 560, 760); if (fl > 0) { c.fillStyle = 'rgba(255,240,200,' + fl * 0.5 + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); } }
  if (!p.cont && t < 120) { c.fillStyle = 'rgba(6,8,18,' + (1 - t / 120) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
  if (p.out && t > tEnd) { c.fillStyle = 'rgba(6,8,18,' + span(t, tEnd, tEnd + p.out) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
  if (BS.active && t < tEnd - 200) sceneText(c, 'タップでスキップ', SCENE_W - 14, SCENE_H - fpx(12, 9), fpx(12, 9), 'rgba(255,255,255,0.55)', null, 'right', FONT_UI);
  c.restore();
}
