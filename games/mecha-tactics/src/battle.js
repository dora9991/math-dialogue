'use strict';
/* ============================================================
   battle.js — 戦闘シーン（カットイン → 横から見た戦闘 → 結果）
   攻撃が決着したあとで呼ばれ、「もう決まっている結果」を見せるだけ（ルールには関わらない）。
     playBattleScene(spec) … 1回ぶんの攻撃を見せる。終わるかスキップされたら解決する Promise を返す
     endBattleScene()      … シーンを閉じる（何度呼んでもよい）
   spec = { att, tgt, w, res:{miss,crit,dmg,heal,supply,killed}, reaction:{type}, before:{attHp,attEn,tgtHp,tgtEn},
            isCounter, hold }　hold=true なら、終わってもシーンを開いたまま待つ（このあと反撃が続くとき）
   ・絵は仮：機体はタイプごとのシルエット（paintMech）。キャラクターの絵ができたら、ここを差しかえる。
   ・時間は「等速でのミリ秒」で書いてあり、実際の進み方は G.speed 倍（テストの早回し）。
   ・画面は 800×480 の決まった広さとして描き、ステージの大きさに合わせて拡大縮小する。
   ============================================================ */
const SCENE_W = 800, SCENE_H = 480, SCENE_GROUND = 398;
const SCENE_HOME = [205, 595];                       // 左（青軍）・右（赤軍）の立ち位置
const BS = {
  el: null, cv: null, ctx: null, scale: 1, dpr: 1,
  active: false, idle: false, skip: false, spec: null, plan: null, t0: 0, raf: 0, resolve: null, cueI: 0,
  count: 0, skipped: 0, calm: false, art: {}, spr: [null, null], battleId: 0,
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
// ステージに収まるいちばん大きい 5:3 の枠にする
function sceneFit() {
  if (!BS.el || BS.el.hidden) return;
  const st = document.getElementById('stage'), aw = st.clientWidth, ah = st.clientHeight;
  if (aw < 20 || ah < 20) return;
  const s = Math.min(aw / SCENE_W, ah / SCENE_H, 1.15);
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
function sceneText(c, text, x, y, size, fill, stroke, align, font) {
  c.font = size + 'px ' + (font || FONT_BIG);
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
/* 1体ぶんを、決まった姿勢で画面に描く。
   o: { x, y（足もと）, face（1=右向き,-1=左向き）, lean, arm, alpha, flash（白くする強さ）, tint（その色） } */
function drawActor(c, unit, o, t, slot) {
  const def = unit.def, base = !!unit.isBase, S = base ? null : mechShape(def), k = base ? 1 : mechScale(def);
  let spr = BS.spr[slot];
  if (!spr) { spr = BS.spr[slot] = document.createElement('canvas'); spr.width = 640; spr.height = 560; }
  const sc = spr.getContext('2d');
  sc.setTransform(1, 0, 0, 1, 0, 0); sc.clearRect(0, 0, 640, 560);
  sc.setTransform(2, 0, 0, 2, 320, 460);                 // スプライトの中の原点（足もと）
  if (base) paintBase(sc, unit.side, o.arm || 0); else paintMech(sc, def, unit.side, o.arm, t);
  if (o.flash > 0) {
    sc.setTransform(1, 0, 0, 1, 0, 0);
    sc.globalCompositeOperation = 'source-atop'; sc.globalAlpha = Math.min(1, o.flash); sc.fillStyle = o.tint || '#fff';
    sc.fillRect(0, 0, 640, 560);
    sc.globalCompositeOperation = 'source-over'; sc.globalAlpha = 1;
  }
  const hover = S && S.hover ? S.hover + Math.sin(t / 260) * 3 : 0;
  c.save();
  if (o.alpha !== undefined) c.globalAlpha *= o.alpha;
  // 影
  c.fillStyle = 'rgba(0,0,0,0.35)';
  c.beginPath(); c.ellipse(o.x, SCENE_GROUND + 4, (base ? 96 : 34 * k) * (hover ? 0.75 : 1), base ? 12 : 8, 0, 0, TAU); c.fill();
  c.translate(o.x, o.y - hover);
  c.rotate((o.lean || 0) * o.face);
  c.scale(o.face * k, k);
  c.drawImage(spr, -160, -230, 320, 280);
  c.restore();
}
// 武器の先（撃つときの光や弾の出どころ）が、画面のどこにあるか
function actorTip(unit, o, t) {
  if (unit.isBase) { const a = o.arm || 0; return [o.x + o.face * (6 + Math.cos(a) * 74), o.y - 104 + Math.sin(a) * 74]; }
  const S = mechShape(unit.def), k = mechScale(unit.def), shY = -S.h + 24;
  const lx = 8 + Math.cos(o.arm) * S.len, ly = shY + 4 + Math.sin(o.arm) * S.len;
  const hover = S.hover ? S.hover + Math.sin(t / 260) * 3 : 0, a = (o.lean || 0) * o.face;
  const px = lx * k * o.face, py = ly * k;
  return [o.x + px * Math.cos(a) - py * Math.sin(a), o.y - hover + px * Math.sin(a) + py * Math.cos(a)];
}
// 胴のまん中（当たる場所）
function actorCore(unit, o) {
  if (unit.isBase) return [o.x, o.y - 60];
  const S = mechShape(unit.def), k = mechScale(unit.def);
  return [o.x, o.y - (S.hover || 0) - 62 * k];
}

/* ---------- 背景 ---------- */
function sceneBackdrop(c, st, p, t, drive) {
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
  // 動きの線（攻撃のあいだだけ）
  if (drive !== 0 && !p.calm) {
    const dir = drive > 0 ? 1 : -1;
    c.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const y = 40 + p.r[i] * (SCENE_GROUND - 80), len = 90 + p.r[i + 16] * 200, sp = 1.2 + p.r[i + 32] * 1.6;
      const x = ((p.r[i + 48] * SCENE_W + t * sp * dir) % (SCENE_W + len) + SCENE_W + len) % (SCENE_W + len) - len;
      c.strokeStyle = 'rgba(255,255,255,' + (0.05 + p.r[i] * 0.1) * Math.min(1, Math.abs(drive)) + ')';
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y); c.stroke();
    }
  }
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

/* ---------- 効果 ---------- */
function fxSlashArc(c, x, y, k, face, big, color) {
  if (k <= 0 || k >= 1) return;
  const r = big ? 120 : 92, a0 = -1.9, a1 = a0 + 2.6 * eOut(k * 1.6);
  c.save(); c.translate(x, y); c.scale(face, 1);
  c.globalAlpha = 1 - eIn(k);
  c.beginPath(); c.arc(0, 0, r, a0, a1); c.arc(-r * 0.24, r * 0.1, r * 0.82, a1, a0, true); c.closePath();
  c.fillStyle = color || '#fff'; c.fill();
  c.restore();
}
function fxStar(c, x, y, k, r, color, n) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.translate(x, y);
  c.globalAlpha = 1 - k;
  c.fillStyle = color;
  const N = n || 8, rr = r * (0.35 + 0.65 * eOut(k));
  c.beginPath();
  for (let i = 0; i < N * 2; i++) { const a = (i / (N * 2)) * TAU + 0.2, q = i % 2 ? rr * 0.34 : rr; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  c.closePath(); c.fill();
  c.restore();
}
function fxRing(c, x, y, k, r, color, w) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.globalAlpha = 1 - k; c.strokeStyle = color; c.lineWidth = (w || 6) * (1 - k) + 1;
  c.beginPath(); c.arc(x, y, r * eOut(k), 0, TAU); c.stroke(); c.restore();
}
function fxSparks(c, x, y, k, p, seed, n, len, color, dirX) {
  if (k <= 0 || k >= 1) return;
  c.save(); c.strokeStyle = color; c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = p.r[(seed + i) % 96] * TAU, v = (0.4 + p.r[(seed + i * 3 + 7) % 96] * 0.6) * len;
    const d0 = v * eOut(k) * 0.55, d1 = v * eOut(k);
    const ox = (dirX || 0) * d1 * 0.5, gy = 60 * k * k;
    c.globalAlpha = 1 - k; c.lineWidth = 3 * (1 - k) + 1;
    c.beginPath(); c.moveTo(x + Math.cos(a) * d0 + ox * 0.6, y + Math.sin(a) * d0 + gy * 0.6); c.lineTo(x + Math.cos(a) * d1 + ox, y + Math.sin(a) * d1 + gy); c.stroke();
  }
  c.restore();
}
function fxFireball(c, x, y, k, r) {
  if (k <= 0 || k >= 1) return;
  const rr = r * (0.25 + 0.75 * eOut(k));
  c.save();
  const g = c.createRadialGradient(x, y, 0, x, y, rr);
  g.addColorStop(0, 'rgba(255,255,255,' + (1 - k) + ')'); g.addColorStop(0.35, 'rgba(255,225,120,' + (1 - k) + ')');
  g.addColorStop(0.7, 'rgba(255,120,50,' + 0.85 * (1 - k) + ')'); g.addColorStop(1, 'rgba(120,40,20,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill();
  c.restore();
  fxRing(c, x, y, k, r * 1.35, '#ffd9a0', 5);
}
function fxBeamLine(c, x0, y0, x1, y1, w, glow, alpha) {
  if (alpha <= 0 || w <= 0) return;
  c.save(); c.lineCap = 'round';
  c.globalAlpha = alpha * 0.35; c.strokeStyle = glow; c.lineWidth = w * 2.6; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.globalAlpha = alpha * 0.8; c.lineWidth = w * 1.5; c.stroke();
  c.globalAlpha = alpha; c.strokeStyle = '#fff'; c.lineWidth = w * 0.62; c.stroke();
  c.restore();
}

/* ---------- カットイン ---------- */
function sceneArt(def) {
  if (!def || !def.id) return null;
  if (BS.art[def.id] === undefined) {
    const cv = document.createElement('canvas'); cv.width = 600; cv.height = 330;
    try { drawCardArt(cv, def); BS.art[def.id] = cv; } catch (e) { BS.art[def.id] = null; }   // 絵が描けない機体は、絵なしで進める
  }
  return BS.art[def.id];
}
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
  // 帯の中：カードの絵 → タイプの色 → 動きの線
  c.fillStyle = '#0a0e1c'; c.fillRect(0, 0, SCENE_W, SCENE_H);
  const art = sceneArt(def);
  if (art) { c.globalAlpha = 0.9; c.drawImage(art, p.attLeft ? -40 : SCENE_W - 560, yc - 165, 600, 330); c.globalAlpha = 1; }
  const g = c.createLinearGradient(p.attLeft ? 0 : SCENE_W, 0, p.attLeft ? SCENE_W : 0, 0);
  g.addColorStop(0, 'rgba(10,14,28,0)'); g.addColorStop(0.42, 'rgba(10,14,28,0.25)'); g.addColorStop(0.62, mixHex(acc, '#0a0e1c', 0.55)); g.addColorStop(1, mixHex(acc, '#0a0e1c', 0.3));
  c.fillStyle = g; c.fillRect(0, 0, SCENE_W, SCENE_H);
  if (!p.calm) {
    c.lineWidth = 3;
    for (let i = 0; i < 18; i++) {
      const y = yc - 110 + p.r[i + 20] * 220, len = 140 + p.r[i] * 260;
      const x = ((p.r[i + 40] * 1200 + t * (2.4 + p.r[i + 60] * 2.4) * dir) % 1200 + 1200) % 1200 - 200;
      c.strokeStyle = 'rgba(255,255,255,' + (0.10 + p.r[i] * 0.18) + ')';
      c.beginPath(); c.moveTo(x, y - (x - 400) * skew / SCENE_W); c.lineTo(x + len, y - (x + len - 400) * skew / SCENE_W); c.stroke();
    }
  }
  // 機体を大きく
  const mx = p.attLeft ? 170 + (1 - inK) * -60 : SCENE_W - 170 + (1 - inK) * 60;
  c.save();
  c.translate(mx, yc + 196); c.scale(2.5, 2.5);
  drawActor(c, att, { x: 0, y: 0, face: dir, lean: 0.06, arm: base ? -0.1 : -0.5 + 0.25 * Math.sin(t / 130) }, t, 0);
  c.restore();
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
    const who = (spec.isCounter ? '反撃　' : '') + (base ? att.name : att.name);
    sceneText(c, who, 0, -40, fpx(24, 13), '#fff', '#0a0e1c', al);
    if (!base && def.rarity) sceneText(c, def.rarity + '・' + (TYPE_NAME[def.type] || ''), 0, -40 - fpx(24, 13) * 0.95, fpx(13, 9.5), trim, '#0a0e1c', al, '700 ' + FONT_UI);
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
  // 時間：カットインのあと、動き。当たった瞬間は少し止める（hs）
  const ta = t - p.cut;                                            // 動きが始まってからの時間
  const tw = ta < p.ti ? ta : ta < p.ti + p.hs ? p.ti : ta - p.hs; // 止めをのぞいた時間
  const th = tw - p.ti;                                            // 当たってからの時間（負なら当たる前）
  const tEnd = p.cut + p.act + p.hold;
  const hit = p.hit, crit = !!res.crit, big = p.anim === 'cannon' || p.anim === 'missile' || p.anim === 'hammer';

  /* --- 攻撃側の姿勢 --- */
  const A = { x: ax0, y: SCENE_GROUND, face: af, lean: 0, arm: attBase ? -0.08 : 1.05, flash: 0 };
  const idleBob = Math.sin(now / 420) * 1.5;
  let drive = 0, dust = 0;
  if (ta >= 0 && !p.support) {
    if (p.melee) {
      const reach = tgtBase ? 150 : 118, cx = tx0 - af * reach;
      const wind = span(tw, 0, 200), dash = eIn(span(tw, 200, p.ti)), back = eIO(span(tw, p.ti + 170, p.ti + 470));
      A.x = ax0 - af * 16 * wind * (1 - dash) + (cx - ax0) * dash * (1 - back);
      A.y = SCENE_GROUND - Math.sin(back * Math.PI) * 34;
      A.lean = -0.14 * wind * (1 - dash) + 0.3 * dash * (1 - span(tw, p.ti, p.ti + 200));
      const sw = span(tw, p.ti - 90, p.ti + 20);
      const up = p.anim === 'lance' ? 0.15 : p.anim === 'punch' ? -0.9 : -2.1, dn = p.anim === 'lance' ? 0 : p.anim === 'punch' ? 0.05 : 0.75;
      A.arm = lerp(1.05, up, wind) * (1 - sw) + dn * sw;
      if (tw > p.ti + 260) A.arm = lerp(dn, 1.05, span(tw, p.ti + 260, p.ti + 480));
      drive = af * dash * (1 - back) * 1.4; dust = dash * (1 - span(tw, p.ti, p.ti + 60));
    } else {
      const aim = eOut(span(tw, 0, Math.max(120, p.tf - 60)));
      const up = p.anim === 'missile' ? -0.95 : p.anim === 'wave' ? -0.35 : 0;
      A.arm = attBase ? lerp(-0.08, up * 0.6, aim) : lerp(1.05, up, aim);
      const rc = tw >= p.tf ? 1 - eOut(span(tw, p.tf, p.tf + (big ? 420 : 260))) : 0;
      const kick = p.anim === 'bullets' ? 5 * Math.abs(Math.sin(tw / 27)) * (tw >= p.tf && tw < p.tf + 520 ? 1 : 0) : rc * (big ? 34 : p.anim === 'rail' ? 24 : 16);
      A.x = ax0 - af * kick;
      A.lean = -0.05 * aim - rc * (big ? 0.14 : 0.07);
      if (tw > p.act - 240) A.arm = lerp(A.arm, attBase ? -0.08 : 1.05, span(tw, p.act - 240, p.act));
      drive = tw >= p.tf && tw < p.ti + 200 ? af * 0.5 : 0;
    }
  } else if (ta >= 0) {   // 支援：手をかざす
    A.arm = lerp(1.05, -0.2, eOut(span(tw, 0, 220))) * (1 - span(tw, p.act - 220, p.act)) + 1.05 * span(tw, p.act - 220, p.act);
  }
  if (ta < 0 || tw > p.ti + 400) A.y += idleBob;

  /* --- 相手の姿勢 --- */
  const D = { x: tx0, y: SCENE_GROUND + idleBob * 0.8, face: -af, lean: 0, arm: tgtBase ? -0.08 : 1.05, flash: 0, alpha: 1 };
  const ghosts = [];
  if (p.support) {
    D.face = -af;
    if (th >= 0) { D.flash = 0.55 * (1 - span(th, 0, 520)); D.tint = spec.w.effect === 'supply' ? '#7fe6ff' : '#8dffb5'; }
  } else if (th >= -220 && !hit && !tgtBase) {         // よける：うしろへ飛びのき、残像を残す
    const j = span(th, -160, 140), b = eIO(span(th, 300, 620));
    const hop = eOut(j) * (1 - b);
    D.x = tx0 + af * 84 * hop; D.y -= Math.sin(clamp(j, 0, 1) * Math.PI) * 54 * (1 - b);
    D.lean = -0.2 * hop;
    for (let i = 1; i <= 3; i++) { const h2 = eOut(span(th - i * 46, -160, 140)) * (1 - b); if (h2 < hop - 0.02) ghosts.push({ x: tx0 + af * 84 * h2, a: 0.34 - i * 0.08 }); }
  } else if (hit && th >= 0) {
    const pushed = !!res.push && !p.ko;                              // ふっとばし：大きく下がって、もどらない
    const kb = (p.guard ? 12 : pushed ? 104 : crit ? 46 : 28) * (tgtBase ? 0.15 : 1) * (p.calm ? 0.3 : 1);
    const rec = pushed ? 1 - 0.25 * eOut(span(th, 200, 620)) : 1 - eOut(span(th, 0, 420));
    D.x = tx0 + af * kb * (th < p.hs ? 0.6 : rec + (1 - rec) * (p.ko ? 1.2 : 0));
    D.lean = -(p.guard ? 0.05 : 0.2) * (p.ko ? 1 + span(th, 200, 700) * 2.2 : rec);
    D.flash = Math.max(0, 1 - th / (crit ? 260 : 170));
    D.tint = crit ? '#ffe9a6' : '#fff';
    if (p.ko) {
      const fall = span(th, 260, 760);
      D.alpha = 1 - eIn(fall); D.y += fall * 18;
      D.flash = Math.max(D.flash, 0.5 + 0.5 * Math.sin(th / 28)) * (1 - fall);
      D.tint = fall > 0.1 ? '#ff7a3c' : D.tint;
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
  const core = actorCore(tgt, { x: tx0, y: SCENE_GROUND });
  c.save();
  if (hit && th >= 0 && !p.support && !p.calm) {
    const amp = (p.guard ? 4 : crit ? 15 : 8) + (big ? 6 : 0), u = span(th, 0, crit ? 420 : 300);
    c.translate(Math.sin(th / 13) * amp * (1 - u), Math.cos(th / 17) * amp * 0.7 * (1 - u));
    if (crit) { const z = 1 + 0.07 * (1 - eOut(span(th, 0, 380))); c.translate(core[0], core[1]); c.scale(z, z); c.translate(-core[0], -core[1]); }
  }
  sceneBackdrop(c, st, p, now, ta >= 0 && ta < p.act ? drive : 0);
  // 踏みこみの土けむり
  if (dust > 0.05 && !p.calm) {
    for (let i = 0; i < 6; i++) {
      c.fillStyle = 'rgba(220,210,190,' + 0.22 * dust * (1 - i / 6) + ')';
      c.beginPath(); c.arc(A.x - af * (26 + i * 22), SCENE_GROUND - 6 - p.r[i] * 10, 9 + i * 3, 0, TAU); c.fill();
    }
  }
  // 相手（残像 → 本体）
  for (const g of ghosts) drawActor(c, tgt, Object.assign({}, D, { x: g.x, alpha: g.a, flash: 0.6, tint: '#bfe6ff' }), now, 1);
  if (D.alpha > 0.01) drawActor(c, tgt, D, now, 1);
  // 防御の盾
  if (p.guard && th > -220 && th < 520) {
    const gk = eOut(span(th, -220, -40)) * (1 - span(th, 300, 520)), gx = D.x - af * 54, gy = core[1];
    c.save(); c.translate(gx, gy); c.scale(-af, 1);
    c.globalAlpha = 0.75 * gk; c.strokeStyle = '#bfe6ff'; c.lineWidth = 5; c.fillStyle = 'rgba(127,208,255,0.22)';
    c.beginPath();
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + TAU / 12; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 30, Math.sin(a) * 62); }
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  // 攻撃側
  drawActor(c, att, A, now, 0);
  const tip = actorTip(att, A, now);
  const hitX = hit ? core[0] - af * 18 : core[0], hitY = core[1];
  const glow = TEAM_COL[att.side].light, acc = attBase ? '#ffcf4a' : (TYPE_COLOR[att.def.type] || glow);

  /* --- 武器ごとの効果 --- */
  if (ta >= 0) {
    if (p.melee) {
      const sk = span(tw, p.ti - 70, p.ti + 240), sx = tx0 - af * 46, sy = core[1];
      if (p.anim === 'slash') fxSlashArc(c, sx, sy, sk, af, crit, '#fff');
      else if (p.anim === 'claw') { for (let i = 0; i < 3; i++) fxSlashArc(c, sx + af * (i - 1) * 16, sy + (i - 1) * 26, span(tw, p.ti - 70 + i * 55, p.ti + 200 + i * 55), af, false, i === 1 ? '#fff' : glow); }
      else if (p.anim === 'lance') {
        const lk = span(tw, p.ti - 60, p.ti + 220);
        if (lk > 0 && lk < 1) { c.save(); c.globalAlpha = 1 - lk; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(sx - af * 230, sy - 5); c.lineTo(sx + af * 70, sy); c.lineTo(sx - af * 230, sy + 5); c.closePath(); c.fill(); c.restore(); }
      }
      if (hit && th >= 0) {
        fxStar(c, hitX, hitY, span(th, 0, 300 + p.hs), (p.anim === 'hammer' ? 150 : crit ? 135 : 100), crit ? '#ffe27a' : '#fff', p.anim === 'punch' ? 6 : 8);
        if (p.anim === 'hammer') { fxRing(c, hitX, SCENE_GROUND, span(th, 0, 520), 190, '#ffd9a0', 9); }
        fxSparks(c, hitX, hitY, span(th, 0, 480), p, 3, crit ? 16 : 10, crit ? 170 : 120, p.guard ? '#bfe6ff' : '#ffe27a', af);
      }
    } else if (p.anim === 'beam') {
      const ch = span(tw, p.tf - 240, p.tf);
      if (ch > 0 && tw < p.tf) { c.save(); c.globalAlpha = 0.8 * ch; c.fillStyle = glow; c.beginPath(); c.arc(tip[0], tip[1], 6 + 14 * ch + Math.sin(now / 30) * 2, 0, TAU); c.fill(); c.restore(); }
      if (tw >= p.tf) {
        const grow = eOut(span(tw, p.tf, p.tf + 90)), fade = 1 - eIn(span(tw, p.tf + 160, p.tf + 420));
        const ex = hit ? hitX : tx0 + af * 420, ey = hit ? hitY : core[1] - 4;
        fxBeamLine(c, tip[0], tip[1], lerp(tip[0], ex, grow), lerp(tip[1], ey, grow), (crit ? 17 : 12) * fade, glow, fade);
        fxStar(c, tip[0], tip[1], span(tw, p.tf, p.tf + 180), 46, '#fff', 6);
      }
      if (hit && th >= 0) { fxStar(c, hitX, hitY, span(th, 0, 300), crit ? 130 : 96, crit ? '#ffe27a' : '#fff'); fxSparks(c, hitX, hitY, span(th, 0, 460), p, 9, 12, 130, p.guard ? '#bfe6ff' : glow, af); fxRing(c, hitX, hitY, span(th, 0, 380), 90, glow, 6); }
    } else if (p.anim === 'bullets') {
      for (let i = 0; i < 6; i++) {
        const t0 = p.tf + i * 85, bk = span(tw, t0, t0 + 110), jy = (p.r[i + 4] - 0.5) * 34;
        const ex = hit ? hitX : tx0 + af * 420, ey = hitY + jy;
        if (bk > 0 && bk < 1) { const x1 = lerp(tip[0], ex, bk), x0b = lerp(tip[0], ex, Math.max(0, bk - 0.22)); fxBeamLine(c, x0b, lerp(tip[1], ey, Math.max(0, bk - 0.22)), x1, lerp(tip[1], ey, bk), 5, '#ffe27a', 1); }
        fxStar(c, tip[0], tip[1], span(tw, t0, t0 + 70), 26, '#fff3c2', 5);
        if (hit) fxStar(c, hitX + (p.r[i + 10] - 0.5) * 30, ey, span(tw, t0 + 110, t0 + 260), 34, i === 5 && crit ? '#ffe27a' : '#fff', 5);
      }
      if (hit && th >= 0) fxSparks(c, hitX, hitY, span(th, 0, 460), p, 14, crit ? 16 : 10, 130, p.guard ? '#bfe6ff' : '#ffe27a', af);
    } else if (p.anim === 'cannon') {
      const ch = span(tw, 30, p.tf);
      if (ch > 0 && tw < p.tf) {
        c.save();
        for (let i = 0; i < 10; i++) { const a = p.r[i + 30] * TAU, d = (1 - ((ch * 2.2 + p.r[i + 50]) % 1)) * 70; c.globalAlpha = 0.7 * ch; c.fillStyle = acc; c.beginPath(); c.arc(tip[0] + Math.cos(a) * d, tip[1] + Math.sin(a) * d, 3, 0, TAU); c.fill(); }
        c.globalAlpha = 0.85 * ch; c.fillStyle = '#fff'; c.beginPath(); c.arc(tip[0], tip[1], 5 + 15 * ch, 0, TAU); c.fill();
        c.restore();
      }
      if (tw >= p.tf) {
        fxStar(c, tip[0], tip[1], span(tw, p.tf, p.tf + 260), 110, '#fff3c2', 7);
        fxRing(c, tip[0], tip[1], span(tw, p.tf, p.tf + 300), 80, '#ffd9a0', 7);
        const fk = span(tw, p.tf, p.ti), ex = hit ? hitX : tx0 + af * 420;
        if (fk < 1) { const x = lerp(tip[0], ex, fk), y = lerp(tip[1], hitY, fk); fxBeamLine(c, x - af * 46, y, x, y, 13, '#ffb23e', 1); }
      }
      if (th >= 0 && hit) { fxFireball(c, hitX, hitY, span(th, 0, 520 + p.hs), crit ? 170 : 135); fxSparks(c, hitX, hitY, span(th, 0, 560), p, 21, 16, 190, '#ffd27a', af * 0.6); }
    } else if (p.anim === 'rail') {
      const ch = span(tw, 40, p.tf);
      if (ch > 0 && tw < p.tf) { c.save(); c.globalAlpha = 0.5 * ch; c.strokeStyle = '#ff5d6c'; c.lineWidth = 1.5; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(tip[0] + af * 900, tip[1] + (hitY - tip[1]) * 1.2); c.stroke(); c.restore(); }
      if (tw >= p.tf) {
        const fade = 1 - eIn(span(tw, p.tf + 40, p.tf + 360));
        const ex = hit ? hitX : tip[0] + af * 900, ey = hit ? hitY : tip[1] + (hitY - tip[1]) * 1.2 - 16;
        fxBeamLine(c, tip[0], tip[1], hit ? ex + af * 0 : ex, ey, (crit ? 16 : 11) * fade, '#b6f1ff', fade);
        for (let i = 1; i <= 4; i++) fxRing(c, lerp(tip[0], ex, i / 5), lerp(tip[1], ey, i / 5), span(tw, p.tf + i * 12, p.tf + 300 + i * 12), 34, '#b6f1ff', 4);
        fxStar(c, tip[0], tip[1], span(tw, p.tf, p.tf + 200), 70, '#fff', 6);
      }
      if (hit && th >= 0) { fxStar(c, hitX, hitY, span(th, 0, 320), crit ? 150 : 112, crit ? '#ffe27a' : '#fff'); fxSparks(c, hitX, hitY, span(th, 0, 500), p, 5, 14, 170, '#b6f1ff', af); }
    } else if (p.anim === 'missile') {
      const fk = span(tw, p.tf, p.ti);
      const bx = (q) => { const u = 1 - q, mx2 = (tip[0] + hitX) / 2; return [u * u * tip[0] + 2 * u * q * mx2 + q * q * hitX, u * u * tip[1] + 2 * u * q * -190 + q * q * hitY]; };
      if (tw >= p.tf) {
        fxStar(c, tip[0], tip[1], span(tw, p.tf, p.tf + 200), 60, '#fff3c2', 6);
        for (let i = 0; i < 14; i++) {     // 煙の尾
          const q = fk - i * 0.035; if (q <= 0 || q >= 1) continue;
          const b = bx(q); c.fillStyle = 'rgba(230,225,215,' + 0.38 * (1 - i / 14) * (1 - span(tw, p.ti, p.ti + 300)) + ')';
          c.beginPath(); c.arc(b[0], b[1], 5 + i * 1.3, 0, TAU); c.fill();
        }
        if (fk < 1) { const b = bx(fk), b2 = bx(Math.max(0, fk - 0.03)); fxBeamLine(c, b2[0], b2[1], b[0], b[1], 9, '#ffb23e', 1); }
      }
      if (th >= 0) {
        const mx3 = hit ? hitX : hitX, my3 = hit ? hitY : SCENE_GROUND - 20;
        fxFireball(c, mx3, my3, span(th, 0, 560 + p.hs), hit ? (crit ? 185 : 150) : 110);
        fxSparks(c, mx3, my3, span(th, 0, 600), p, 27, 16, 200, '#ffd27a', 0);
      }
    } else if (p.anim === 'wave') {
      for (let i = 0; i < 5; i++) {
        const wk = span(tw, p.tf + i * 60, p.ti + i * 60 + 80);
        if (wk <= 0 || wk >= 1) continue;
        const x = lerp(tip[0], hit ? hitX : tx0 + af * 300, wk);
        c.save(); c.globalAlpha = 0.85 * (1 - wk * 0.6); c.strokeStyle = acc; c.lineWidth = 5;
        c.beginPath(); c.arc(x - af * 40, hitY, 26 + wk * 44, af > 0 ? -0.9 : Math.PI - 0.9, af > 0 ? 0.9 : Math.PI + 0.9); c.stroke(); c.restore();
      }
      if (hit && th >= 0) { fxRing(c, hitX, hitY, span(th, 0, 460), 110, acc, 8); fxSparks(c, hitX, hitY, span(th, 0, 460), p, 12, 12, 120, acc, 0); }
    } else if (p.support) {
      const colS = spec.w.effect === 'supply' || p.anim === 'supply' ? '#7fe6ff' : '#8dffb5';
      for (let i = 0; i < 14; i++) {
        const q = span(tw, p.tf + i * 34, p.tf + 300 + i * 34);
        if (q <= 0 || q >= 1) continue;
        const x = lerp(tip[0], core[0], q), y = lerp(tip[1], core[1], q) - Math.sin(q * Math.PI) * (30 + p.r[i] * 40);
        c.save(); c.globalAlpha = 0.9; c.fillStyle = colS; c.fillRect(x - 6, y - 2, 12, 4); c.fillRect(x - 2, y - 6, 4, 12); c.restore();
      }
      if (th >= 0) {
        fxRing(c, core[0], core[1], span(th, 0, 600), 110, colS, 8);
        for (let i = 0; i < 8; i++) { const q = span(th, i * 50, 520 + i * 50); if (q > 0 && q < 1) { const x = core[0] + (p.r[i + 8] - 0.5) * 110, y = core[1] + 50 - q * 120; c.save(); c.globalAlpha = 1 - q; c.fillStyle = colS; c.fillRect(x - 7, y - 2, 14, 4); c.fillRect(x - 2, y - 7, 4, 14); c.restore(); } }
      }
    }
    // 倒したときの爆発
    if (p.ko && th > 180) {
      for (let i = 0; i < 4; i++) fxFireball(c, D.x + (p.r[i + 70] - 0.5) * 110, core[1] + (p.r[i + 76] - 0.5) * 100, span(th, 200 + i * 110, 620 + i * 110), 80 + p.r[i + 80] * 50);
      fxFireball(c, D.x, core[1], span(th, 560, 1000), 210);
    }
  }
  c.restore();   // ゆれ・ズームはここまで

  /* --- 数字と文字 --- */
  if (ta >= 0 && th >= 0) {
    const pop = 1 + 0.9 * (1 - eOut(span(th, 0, 170))), rise = eOut(span(th, 0, 700)) * 34;
    const nx = clamp(core[0] + af * (hit ? 30 : -30), 110, SCENE_W - 110), ny = core[1] - 96 - rise;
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
  if (hit && th >= 0 && !p.support && !p.calm) {
    const fl = 1 - span(th, 0, crit ? 240 : 130);
    if (fl > 0) { c.fillStyle = (crit ? 'rgba(255,225,130,' : 'rgba(255,255,255,') + fl * (crit ? 0.6 : 0.4) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
  }
  if (!p.cont && t < 120) { c.fillStyle = 'rgba(6,8,18,' + (1 - t / 120) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
  if (p.out && t > tEnd) { c.fillStyle = 'rgba(6,8,18,' + span(t, tEnd, tEnd + p.out) + ')'; c.fillRect(0, 0, SCENE_W, SCENE_H); }
  if (BS.active && t < tEnd - 200) sceneText(c, 'タップでスキップ', SCENE_W - 14, SCENE_H - fpx(12, 9), fpx(12, 9), 'rgba(255,255,255,0.55)', null, 'right', FONT_UI);
  c.restore();
}
