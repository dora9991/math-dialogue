// ルールの単体テスト（Nodeだけで動く）:  node test/rules.js
const A = require('./load.js');
let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
const mk = (mapId, t0, t1) => A.createBattle({ mapId, teams: [t0 || ['blazer', 'gunrock', 'sylph'], t1 || ['blazer', 'gunrock', 'sylph']], controls: ['cpu', 'cpu'] });
const unit = (st, side, id) => st.units.find((u) => u.side === side && u.def.id === id);
const park = (st, keep) => { let k = 0; for (const u of st.units) if (!keep.includes(u)) { u.x = u.side ? 1150 : 50; u.y = 60 + 60 * (k++); } };

console.log('● マップ：左右（または対角）が同じ形で、全機体が出撃位置に立てる');
for (const m of A.MAPS) {
  const ids = A.UNIT_DEFS.map((d) => d.id);
  let bad = [];
  for (let k = 0; k < 6; k += 3) {
    const st = mk(m.id, ids.slice(k, k + 3), ids.slice(k, k + 3));
    for (const u of st.units) if (!A.canStand(st, u, u.x, u.y)) bad.push(u.name + '@' + u.x + ',' + u.y);
    // どの出撃枠にどの機体が来ても立てる
    for (const d of A.UNIT_DEFS) for (let s = 0; s < 2; s++) for (const p of m.spawns[s]) {
      if (!A.maskAt(A.staticMask(m, d.r, !!d.fly), p.x, p.y)) bad.push(d.name + ' 枠' + p.x + ',' + p.y);
    }
  }
  ok(bad.length === 0, m.name + '：出撃位置に立てる', bad);
  ok(m.rocks.length % 1 === 0 && m.bases[0].x + m.bases[1].x === A.WORLD_W, m.name + '：基地が対称');
  // 両軍の基地どうしが地上でつながっている
  const st = mk(m.id);
  const g = st.units.find((u) => u.def.id === 'gunrock' && u.side === 0);
  const f = A.distField(st, g, m.bases[1].x, m.bases[1].y, 120);
  ok(isFinite(f[A.cellOf(g.x, g.y)]), m.name + '：いちばん大きい機体でも敵基地まで歩いて行ける', f[A.cellOf(g.x, g.y)]);
}

console.log('● 移動範囲：ひらけた場所では円になる（マス目のクセが出ない）');
{
  const st = mk('wasteland'); const u = unit(st, 0, 'blazer'); park(st, [u]);
  u.x = 600; u.y = 400;
  const r = A.computeReach(st, u, 150);     // このマップで、岩にも森にもかからない広さで調べる
  let worst = 0, over = 0;
  for (let a = 0; a < 360; a += 7) {
    const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
    if (!r.costAt(600 + c * 146, 400 + s * 146)) worst++;
    if (r.costAt(600 + c * 155, 400 + s * 155)) over++;
  }
  ok(worst === 0, '移動150なら、どの向きにも146進める', worst);
  ok(over === 0, 'どの向きにも155は進めない', over);
  const c = r.costAt(600 + 100, 400);
  ok(c && Math.abs(c.cost - 100) < 1.5, '100はなれた点までの道のりは約100', c && c.cost);
}

console.log('● 移動範囲：岩・水・敵にさえぎられる');
{
  const st = mk('canyon'); const u = unit(st, 0, 'blazer'); park(st, [u]);
  u.x = 440; u.y = 200;           // 大岩（x500〜700, y84〜320）の左
  const r = A.computeReach(st, u, u.move);
  ok(!r.costAt(600, 200), '岩の中には入れない');
  ok(!r.costAt(740, 200), '岩のむこう（まっすぐなら300）へは、回り道が長すぎて届かない');
  u.x = 440; u.y = 350;
  const r2 = A.computeReach(st, u, u.move);
  const c2 = r2.costAt(560, 400);
  ok(c2 && c2.cost > A.dist(440, 350, 560, 400), '岩の角を回りこむと、まっすぐの距離より長くなる', c2 && c2.cost);
  const path = r2.pathTo(560, 400);
  ok(path && path.length >= 2 && path[0][0] === 440 && path[path.length - 1][0] === 560, '通り道が出発点から目的地までつながる', path && path.length);
}
{
  const st = mk('river'); const b = unit(st, 0, 'blazer'), s = unit(st, 0, 'sylph'); park(st, [b, s]);
  b.x = 480; b.y = 400; s.x = 480; s.y = 460;
  ok(!A.computeReach(st, b, b.move).costAt(700, 400), '歩く機体は川をわたれない');
  ok(!!A.computeReach(st, s, s.move).costAt(700, 460), '飛行機体は川をこえられる');
  ok(!A.canStand(st, b, 600, 400) && A.canStand(st, s, 600, 400), '水の上に止まれるのは飛行だけ');
  b.x = 480; b.y = 180;
  ok(!!A.computeReach(st, b, b.move).costAt(690, 180), '橋はわたれる');
  const e = unit(st, 1, 'gunrock'); e.x = 600; e.y = 180;   // 敵が橋のまん中に立つ
  ok(!A.computeReach(st, b, b.move).costAt(690, 180), '敵が橋に立つと、通せんぼされる');
  s.x = 480; s.y = 180;
  ok(!!A.computeReach(st, s, s.move).costAt(700, 180), '飛行機体は、通せんぼの頭上をこえる');
  ok(!A.canStand(st, b, 600 + 30, 180), '敵と重なる場所には止まれない');
}
{
  const st = mk('wasteland'); const u = unit(st, 0, 'blazer'); park(st, [u]);
  u.x = 600; u.y = 140;           // 森のまん中
  const r = A.computeReach(st, u, u.move);
  const c = r.costAt(600 + 60, 140);
  ok(c && c.cost > 60 * 1.5, '森の中は移動が重い', c && c.cost);
  const s = unit(st, 0, 'sylph'); s.x = 600; s.y = 140; u.x = 60; u.y = 700;
  const c3 = A.computeReach(st, s, s.move).costAt(660, 140);
  ok(c3 && Math.abs(c3.cost - 60) < 1.5, '飛行機体は森でも重くならない', c3 && c3.cost);
}

console.log('● 射程：リングに相手の体がかかれば届く。範囲外は攻撃できない');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), t = unit(st, 1, 'blazer'); park(st, [a, t]);
  const [blade, shot, nova] = a.def.weapons;
  a.x = 500; a.y = 400; t.y = 400;
  t.x = 500 + shot.max + t.r - 1; ok(A.canHit(st, a, shot, t), '射程ぎりぎり内は届く');
  t.x = 500 + shot.max + t.r + 2; ok(!A.canHit(st, a, shot, t) && A.hitCheck(st, a, shot, t, a.x, a.y) === 'far', '射程の外は届かない');
  t.x = 500 + shot.min + t.r - 3; ok(A.hitCheck(st, a, shot, t, a.x, a.y) === 'near', '近すぎると射撃できない');
  ok(A.canHit(st, a, blade, t), 'そのかわり格闘は届く');
  ok(A.weaponState(a, nova, true) === 'move' && A.weaponState(a, nova, false) === 'ok', '「移動後×」の武器は、動いたら撃てない');
  a.en = 5; ok(A.weaponState(a, shot, false) === 'en', 'ENが足りないと使えない');
}
{
  const st = mk('canyon', ['blazer', 'mortar', 'longbow']); const a = unit(st, 0, 'blazer'), m = unit(st, 0, 'mortar'), t = unit(st, 1, 'blazer'); park(st, [a, m, t]);
  a.x = 440; a.y = 200; m.x = 440; m.y = 250; t.x = 760; t.y = 200;   // 大岩をはさんで向かい合う
  ok(A.hitCheck(st, a, a.def.weapons[2], t, a.x, a.y) === 'wall', '岩ごしには撃てない');
  ok(A.canHit(st, m, m.def.weapons[2], t), '曲射ミサイルは岩ごしに届く');
}

console.log('● メーター：パワーゲージ＝使うEN、クリティカルメーター＝当たり方');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), t = unit(st, 1, 'gunrock'); park(st, [a, t]);
  a.x = 500; a.y = 400; t.x = 700; t.y = 400;
  const shot = a.def.weapons[1], none = { type: 'none' };
  const spec = A.meterSpec(st, a, shot, t, none);
  ok(A.hitResult(spec, 0).miss && A.hitResult(spec, spec.missEnd - 0.1).miss, 'メーターが空（0付近）で止めるとミス');
  ok(!A.hitResult(spec, 50).miss && !A.hitResult(spec, 50).crit, 'まん中はふつうの命中');
  ok(A.hitResult(spec, 99).crit && A.hitResult(spec, 99).mult === A.CRIT_MULT, '100の手前はクリティカル');
  ok(A.hitResult(spec, 80).mult > A.hitResult(spec, 30).mult, 'メーターが高いほどダメージが上がる');
  const lowP = A.damageOf(st, a, shot, t, 0, 1, none), hiP = A.damageOf(st, a, shot, t, 1, 1, none);
  ok(hiP > lowP * 2 && A.enCost(shot, 1) === shot.en[1] && A.enCost(shot, 0) === shot.en[0], 'パワーを上げると威力もENも増える', [lowP, hiP]);
  a.en = shot.en[0] + 7;
  const cap = A.meterSpec(st, a, shot, t, none).cap;
  ok(cap > 0.45 && cap < 0.55, 'ENが少ないと、パワーゲージの上限が下がる', cap);
  const en0 = a.en, hp0 = t.hp;
  const r = A.resolveAttack(st, a, shot, t, 1, 60, none);
  ok(a.en === en0 - r.enCost && r.enCost <= en0 && t.hp === hp0 - r.dmg && r.dmg > 0, '攻撃するとENが減り、相手のHPが減る', r);
  a.en = 50;
  const en1 = a.en, hp1 = t.hp;
  const r2 = A.resolveAttack(st, a, a.def.weapons[0], unit(st, 1, 'gunrock'), 0, 0, none);
  ok(r2.miss && r2.dmg === 0 && t.hp === hp1 && a.en < en1, 'ミスでもENは使う。ダメージは0');
}

console.log('● 対応：防御・回避・反撃');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), t = unit(st, 1, 'sylph'), g = unit(st, 1, 'gunrock'); park(st, [a, t, g]);
  a.x = 500; a.y = 400; t.x = 700; t.y = 400; g.x = 700; g.y = 300;
  const shot = a.def.weapons[1];
  const n = A.forecast(st, a, shot, g, { type: 'none' }), gd = A.forecast(st, a, shot, g, { type: 'guard' });
  ok(gd.hi < n.hi * 0.5, '防御するとダメージが半分以下（ガンロックはさらに固い）', [n.hi, gd.hi]);
  const s0 = A.meterSpec(st, a, shot, t, { type: 'none' }), s1 = A.meterSpec(st, a, shot, t, { type: 'evade' }), s2 = A.meterSpec(st, a, shot, g, { type: 'evade' });
  ok(s1.missEnd > s0.missEnd + 40 && s1.period < s0.period, '回避されるとミスゾーンが広がり、メーターが速くなる', [s0.missEnd, s1.missEnd]);
  ok(s1.missEnd > s2.missEnd + 30, '身軽な機体ほど、よけやすい', [s1.missEnd, s2.missEnd]);
  const en0 = t.en; A.payReaction(t, { type: 'evade' });
  ok(t.en === en0 - A.EVADE_EN, '回避はENを使う');
  ok(A.counterChoices(st, t, a).length === 1 && A.counterChoices(st, t, a)[0].kind === 'ranged', '反撃は、届く武器だけ選べる', A.counterChoices(st, t, a).map((w) => w.name));
  t.x = 500 + 400; ok(A.counterChoices(st, t, a).length === 0, '射程外からの攻撃には反撃できない');
}
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), t = unit(st, 1, 'blazer'); park(st, [a, t]);
  a.x = 400; a.y = 140; t.x = 600; t.y = 140;      // t は森の中
  const shot = a.def.weapons[1];
  const inF = A.forecast(st, a, shot, t, null); t.y = 400; t.x = 600 + 0; a.y = 400;
  const out = A.forecast(st, a, shot, t, null);
  ok(inF.hi < out.hi && inF.spec.missEnd > out.spec.missEnd, '森の中の機体は、射撃に強い', [inF.hi, out.hi]);
}

console.log('● 爆風');
{
  const st = mk('wasteland', ['mortar', 'blazer', 'gunrock']); const m = unit(st, 0, 'mortar'), ally = unit(st, 0, 'blazer');
  const t = unit(st, 1, 'blazer'), n = unit(st, 1, 'gunrock'), far = unit(st, 1, 'sylph'); park(st, [m, ally, t, n, far]);
  m.x = 300; m.y = 400; t.x = 650; t.y = 400; n.x = 650; n.y = 470; ally.x = 650; ally.y = 330; far.x = 900; far.y = 400;
  const r = A.resolveAttack(st, m, m.def.weapons[2], t, 1, 60, { type: 'none' });
  const hit = r.splash.map((s) => s.unit.name).sort().join();
  ok(r.splash.length === 2 && r.splash.every((s) => s.dmg > 0 && s.dmg < r.dmg), '爆風はまわりの機体（味方も）に半分のダメージ', hit);
  ok(far.hp === far.maxHp && m.hp === m.maxHp, '遠くの機体と自分には当たらない');
}

console.log('● 補給と回復');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), b = unit(st, 0, 'gunrock'), c = unit(st, 0, 'sylph');
  a.x = 600; a.y = 400; a.en = 10; b.en = 10; b.hp = 100; c.x = 400; c.y = 600; c.en = 10; c.hp = 50;
  A.beginPhase(st);
  ok(a.en === 10 + a.def.regen + A.SUPPLY_EN, '補給ポイントの上では、ENが多く回復する', a.en);
  ok(b.en > 10 + b.def.regen && b.hp === 120, '自軍基地のそばでは、HPとENが回復する', [b.hp, b.en]);
  ok(c.en === 10 + c.def.regen && c.hp === 50, 'それ以外は、ENが少し回復するだけ', [c.hp, c.en]);
}

console.log('● 勝ち負け：全滅 または 基地の破壊');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'gunrock'); park(st, [a]);
  for (const e of st.units.filter((u) => u.side === 1)) { e.x = a.x + 70; e.y = a.y; e.hp = 1; A.resolveAttack(st, a, a.def.weapons[0], e, 1, 60, { type: 'none' }); a.en = 80; }
  ok(st.winner === 0 && st.winReason === 'wipe', '敵を全滅させたら勝ち', [st.winner, st.winReason]);
}
{
  const st = mk('wasteland'); const a = unit(st, 1, 'gunrock'); const base = st.bases[0];
  a.x = base.x + 90; a.y = base.y + 60; base.hp = 5;
  ok(A.baseReaction(st, base, a).type === 'counter', '基地は、届く相手に迎撃砲で撃ち返す');
  A.resolveAttack(st, a, a.def.weapons[0], base, 1, 60, { type: 'none' });
  ok(st.winner === 1 && st.winReason === 'base', '基地をこわしたら勝ち', [st.winner, st.winReason]);
}

console.log(`\n${pass} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
