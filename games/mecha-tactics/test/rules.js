// ルールの単体テスト（Nodeだけで動く）:  node test/rules.js
const A = require('./load.js');
let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? '  → ' + JSON.stringify(extra) : '')); }
}
// ※ ここでは、コストの上限を気にせず機体を並べる（編成の決まりは teamProblem が見る。createBattle は調べない）
const mk = (mapId, t0, t1) => A.createBattle({ mapId, teams: [t0 || ['blazer', 'gunrock', 'sylph'], t1 || ['blazer', 'gunrock', 'sylph']], controls: ['cpu', 'cpu'] });
const unit = (st, side, id) => st.units.find((u) => u.side === side && u.def.id === id);
const park = (st, keep) => { let k = 0; for (const u of st.units) if (!keep.includes(u)) { u.x = u.side ? 1150 : 50; u.y = 60 + 60 * (k++); } };

console.log('● マップ：左右（または対角）が同じ形で、全機体が出撃位置に立てる');
for (const m of A.MAPS) {
  const ids = A.UNIT_DEFS.map((d) => d.id);
  let bad = [];
  for (let k = 0; k < ids.length; k += 4) {
    const st = mk(m.id, ids.slice(k, k + 4), ids.slice(k, k + 4));
    for (const u of st.units) if (!A.canStand(st, u, u.x, u.y)) bad.push(u.name + '@' + u.x + ',' + u.y);
    // どの出撃枠にどの機体が来ても立てる
    for (const d of A.UNIT_DEFS) for (let s = 0; s < 2; s++) for (const p of m.spawns[s]) {
      if (!A.maskAt(A.staticMask(m, d.r, !!d.fly), p.x, p.y)) bad.push(d.name + ' 枠' + p.x + ',' + p.y);
    }
  }
  ok(bad.length === 0, m.name + '：出撃位置に立てる', bad);
  ok(m.rocks.length % 1 === 0 && m.bases[0].x + m.bases[1].x === A.WORLD_W, m.name + '：基地が対称');
  // 両軍の基地どうしが地上でつながっている
  const st = mk(m.id, ['regulus', 'gunrock', 'sylph']);
  const g = st.units.slice().sort((a, b) => b.r - a.r)[0];      // いちばん大きい機体
  const f = A.distField(st, g, m.bases[1].x, m.bases[1].y, 120);
  ok(isFinite(f[A.cellOf(g.x, g.y)]), m.name + '：いちばん大きい機体でも敵基地まで歩いて行ける', f[A.cellOf(g.x, g.y)]);
}

console.log('● 機体：5タイプ × 4レアリティ。レアリティがコストの帯を決める');
{
  const band = { N: [2000, 2500], R: [3000, 3500], SR: [4000, 5000], UR: [6000, 7000] };
  const cell = (t, r) => A.UNIT_DEFS.filter((d) => d.type === t && d.rarity === r);
  ok(A.TYPE_ORDER.every((t) => A.RARITY_ORDER.every((r) => cell(t, r).length === 1)) && A.UNIT_DEFS.length === 20, 'どのタイプにも、N・R・SR・UR が1体ずつ（全20体）', A.UNIT_DEFS.length);
  ok(A.UNIT_DEFS.every((d) => band[d.rarity].includes(d.cost)), 'コストはレアリティの帯に入っている（N=2000台 … UR=6000〜7000）', A.UNIT_DEFS.filter((d) => !band[d.rarity].includes(d.cost)).map((d) => d.id));
  ok(A.RARITY_ORDER.every((r) => band[r].every((c) => A.UNIT_DEFS.some((d) => d.rarity === r && d.cost === c))), 'コスト 2000〜7000 の8段階それぞれに機体がいる');
  ok(new Set(A.UNIT_DEFS.map((d) => d.id)).size === 20 && new Set(A.UNIT_DEFS.map((d) => d.name)).size === 20, '機体のidと名前に重複がない');
  const best = (d, kind) => Math.max(0, ...d.weapons.filter((w) => w.kind === kind).map((w) => w.pow));
  ok(A.RARITY_ORDER.every((r) => { const m = cell('melee', r)[0], sh = cell('shoot', r)[0]; return best(m, 'melee') > best(sh, 'melee'); }), '格闘型は、同じレアリティの射撃型より格闘が強い');
  ok(A.UNIT_DEFS.filter((d) => d.type === 'mobile').every((d) => d.fly && d.move >= 320) && A.UNIT_DEFS.filter((d) => d.type !== 'mobile').every((d) => !d.fly), '機動型だけが飛べて、足も速い');
  ok(A.UNIT_DEFS.filter((d) => d.type === 'guard').every((d) => d.guardMul < 0.5 && d.armor >= 0.2), '防御型は、装甲が厚く、防御がふつうより固い');
  ok(A.UNIT_DEFS.filter((d) => d.type === 'arty').every((d) => d.weapons.some((w) => !w.afterMove && w.max >= 440)), '砲撃型は、動いたあとは撃てない長距離の武器を持つ');
  ok(A.TYPE_ORDER.every((t) => A.RARITY_ORDER.every((r, i) => i === 0 || cell(t, r)[0].hp > cell(t, A.RARITY_ORDER[i - 1])[0].hp)), '同じタイプなら、レアリティが上がるほどHPが高い');
}

console.log('● 編成：コスト制（合計10000まで・4機まで・同じ機体は1機）');
{
  ok(A.TEAM_BUDGET === 10000 && A.teamProblem(['regulus', 'longbow']) === '' && A.teamCost(['regulus', 'longbow']) === 10000, '7000＋3000 の2機は、ちょうど10000で組める');
  ok(A.teamProblem(['gunrock', 'longbow', 'trooper']) === '' && A.teamProblem(['blazer', 'swallow', 'sylph']) === '', '5000＋3000＋2000、4000＋3500＋2500 の3機も組める');
  ok(A.teamProblem(['jab', 'trooper', 'sylph', 'shielder']) === '' && A.teamCost(['jab', 'trooper', 'sylph', 'shielder']) === 9000, 'ノーマル4機（2000＋2000＋2500＋2500）も組める');
  ok(A.teamProblem(['regulus', 'cutlass']) !== '' && A.teamProblem(['blazer', 'gunrock', 'sylph']) !== '', '合計が10000をこえる編成は組めない');
  ok(A.teamProblem(['jab', 'trooper', 'sylph', 'slinger', 'shielder']) !== '', '5機は組めない');
  ok(A.teamProblem(['sylph', 'sylph']) !== '' && A.teamProblem([]) !== '' && A.teamProblem(['trooper']) === '', '同じ機体2機・0機は組めない。1機だけはOK');
  ok(A.teamProblem(['regulus', 'longbow'], { longbow: 1 }) !== '' && A.teamProblem(['regulus', 'longbow'], { longbow: 1, regulus: 2 }) === '', '持っていない機体は編成に入れられない');
  const all = A.listTeams(0), full = A.listTeams(A.TEAM_BUDGET - 1000);
  ok(all.length > 100 && all.every((t) => A.teamProblem(t) === ''), '組める編成の一覧は、すべて決まりを守っている', all.length);
  ok([2, 3, 4].every((n) => full.some((t) => t.length === n)) && A.UNIT_DEFS.every((d) => full.some((t) => t.includes(d.id))), '予算を使い切る編成に、2機・3機・4機編成があり、どの機体にも出番がある', full.length);
  const mid = A.listTeams(5500, 6500);
  ok(mid.length > 0 && mid.every((t) => A.teamCost(t) >= 5500 && A.teamCost(t) <= 6500), 'コストの範囲を指定して編成を並べられる', mid.length);
  const st = A.createBattle({ mapId: 'wasteland', teams: [['regulus', 'longbow'], ['jab', 'trooper', 'sylph', 'shielder']], controls: ['cpu', 'cpu'] });
  const n = (s) => st.units.filter((u) => u.side === s).length;
  ok(n(0) === 2 && n(1) === 4 && st.units.every((u) => A.canStand(st, u, u.x, u.y)), '2機編成と4機編成で対戦を始められる');
  const a = st.units.find((u) => u.def.id === 'shielder');
  for (const e of st.units.filter((u) => u.side === 0)) { a.x = 600; a.y = 400; e.x = 670; e.y = 400; e.hp = 1; a.en = 60; A.resolveAttack(st, a, a.def.weapons[0], e, 1, 60, { type: 'none' }); }
  ok(st.winner === 1 && st.winReason === 'wipe', '2機編成は、その2機が倒れたら全滅', [st.winner, st.winReason]);
}

console.log('● ガチャ：コインで引く・レアリティの割合・10連の確定・天井・かぶり');
{
  const G = A.GACHA;
  ok(A.RARITY_ORDER.reduce((s, r) => s + G.rates[r], 0) === 100, '出る割合の合計は100%', G.rates);
  const s0 = A.newSave();
  ok(A.ownedIds(s0).join() === A.UNIT_DEFS.filter((d) => A.STARTERS.includes(d.id)).map((d) => d.id).join() && s0.coins === A.START_COINS && A.teamProblem(A.STARTERS, s0.owned) === '', '最初は3機とコイン1000。その3機ですぐ編成できる', A.ownedIds(s0));
  ok(A.STARTERS.every((id) => A.UNIT_BY_ID[id].rarity === 'N'), '最初の3機はノーマル');
  // 1回
  const s1 = A.newSave(), r1 = A.gachaPull(s1, 1, A.makeRng(5));
  ok(r1 && r1.results.length === 1 && r1.cost === G.price && s1.coins === A.START_COINS - G.price + r1.results[0].refund && s1.pulls === 1, '1回引くと100コイン減って、1体出る', [s1.coins, r1 && r1.results]);
  const poor = A.newSave(); poor.coins = G.price - 1;
  ok(A.gachaPull(poor, 1, A.makeRng(1)) === null && poor.coins === G.price - 1 && poor.pulls === 0, 'コインが足りないと引けない（何も変わらない）');
  poor.coins = G.price10 - 1;
  ok(A.gachaPull(poor, 10, A.makeRng(1)) === null, '10連も、足りなければ引けない');
  // 割合
  const cnt = { N: 0, R: 0, SR: 0, UR: 0 }, rng = A.makeRng(77), N = 40000;
  for (let i = 0; i < N; i++) cnt[A.rollRarity(rng, 0, null)]++;
  ok(A.RARITY_ORDER.every((r) => Math.abs((100 * cnt[r]) / N - G.rates[r]) < 0.8), '4万回引くと、ほぼ表示どおりの割合で出る', A.RARITY_ORDER.map((r) => r + ' ' + ((100 * cnt[r]) / N).toFixed(1) + '%'));
  const hi = { SR: 0, UR: 0 };
  let other = 0;
  for (let i = 0; i < 4000; i++) { const r = A.rollRarity(rng, 0, 'SR'); if (hi[r] === undefined) other++; else hi[r]++; }
  ok(other === 0 && hi.UR > 600 && hi.UR < 1200, '確定枠は SR か UR だけ（割合は 14：4）', hi);
  // 10連の確定
  let bad = 0, urSeen = 0;
  for (let k = 0; k < 400; k++) {
    const s = A.newSave(); s.coins = G.price10;
    const r = A.gachaPull(s, 10, A.makeRng(1000 + k));
    if (r.results.length !== 10 || !r.results.some((x) => x.rarity === 'SR' || x.rarity === 'UR')) bad++;
    if (r.results.some((x) => x.rarity === 'UR')) urSeen++;
  }
  ok(bad === 0, '10連は、かならず SR以上が1体は出る（400回ためした）', bad);
  ok(urSeen > 60 && urSeen < 240, '10連でURが出るのは、ときどき', urSeen);
  // 天井
  const sp = A.newSave(); sp.coins = 1e6;
  let worst = 0, run = 0;
  const prng = A.makeRng(4242);
  for (let i = 0; i < 6000; i++) { const r = A.gachaPull(sp, 1, prng).results[0]; if (r.rarity === 'UR') { worst = Math.max(worst, run + 1); run = 0; } else run++; }
  ok(worst <= G.pity && worst >= G.pity - 2, 'URが出ないまま続いても、' + G.pity + '回目までには必ず出る（天井）', worst);
  sp.sinceUR = G.pity - 1;
  ok(A.gachaPull(sp, 1, A.makeRng(9)).results[0].rarity === 'UR' && sp.sinceUR === 0, '天井のひとつ手前まで来ていたら、次はUR。数えは0にもどる');
  // かぶり
  const sd = A.newSave(); sd.coins = 1e6;
  const drng = A.makeRng(31);
  let dupOk = true, newOk = true;
  for (let i = 0; i < 300; i++) {
    const before = Object.assign({}, sd.owned), c0 = sd.coins;
    const r = A.gachaPull(sd, 1, drng).results[0];
    if (before[r.id]) { if (r.isNew || r.refund !== G.refund[r.rarity] || sd.coins !== c0 - G.price + r.refund) dupOk = false; }
    else if (!r.isNew || r.refund !== 0 || sd.coins !== c0 - G.price) newOk = false;
    if (sd.owned[r.id] !== (before[r.id] || 0) + 1) dupOk = false;
  }
  ok(newOk, 'はじめての機体は「NEW」で、コインはもどらない');
  ok(dupOk, 'もう持っている機体は、レアリティに応じたコインにかわる');
  ok(A.ownedCount(sd) === 20, '300回引けば、全20体がそろう', A.ownedCount(sd));
  // まだ持っていない機体は出やすい
  const own = {}; for (const d of A.UNIT_DEFS) if (d.rarity === 'UR' && d.id !== 'phoenix') own[d.id] = 1;
  let hitNew = 0; const wr = A.makeRng(12);
  for (let i = 0; i < 4000; i++) { const s2 = { coins: 100, owned: Object.assign({}, own), pulls: 0, sinceUR: A.GACHA.pity - 1 }; if (A.gachaPull(s2, 1, wr).results[0].id === 'phoenix') hitNew++; }
  ok(hitNew / 4000 > 0.36 && hitNew / 4000 < 0.5, 'まだ持っていない機体は、同じレアリティの中で少し出やすい（5体中1体だけ未入手なら約43%）', (hitNew / 40).toFixed(1) + '%');
  ok(G.refund.UR < G.price10 && G.refund.N < G.price, 'かぶりのコインだけで引き続けることはできない（もとは取れない）');
}

console.log('● ごほうび・CPUの編成・セーブデータ');
{
  const fake = (controls, winner, level) => ({ controls, winner, level });
  const s = A.newSave(), c0 = s.coins;
  ok(A.battleReward(s, fake(['human', 'cpu'], 0, 2)).coins === A.REWARD.win[2] && s.coins === c0 + A.REWARD.win[2] && s.wins === 1, 'CPUに勝つとコインがもらえる（つよい相手ほど多い）', A.REWARD.win);
  const c1 = s.coins;
  ok(A.battleReward(s, fake(['human', 'cpu'], 1, 1)).coins === A.REWARD.lose && s.coins === c1 + A.REWARD.lose && s.losses === 1, '負けても少しもらえる');
  ok(A.REWARD.win[0] < A.REWARD.win[1] && A.REWARD.win[1] < A.REWARD.win[2] && A.REWARD.lose < A.REWARD.win[0], 'ごほうびは 負け < やさしい < ふつう < つよい');
  const c2 = s.coins;
  ok(A.battleReward(s, fake(['human', 'human'], 1, 1)).coins === A.REWARD.pvp && s.coins === c2 + A.REWARD.pvp && s.wins === 1 && s.losses === 1, '2人対戦でも、遊んだぶんコインがもらえる（勝ち負けの数には入れない）');
  // CPUの編成は、人間の合計コストに合わせる
  const rng = A.makeRng(8);
  let ok1 = true, sizes = new Set();
  for (const pc of [6500, 7500, 9000, 10000]) for (let i = 0; i < 60; i++) {
    const t = A.cpuTeamFor(pc, rng), c = A.teamCost(t);
    if (A.teamProblem(t) || c > pc || c < pc - 1000) ok1 = false;
    if (pc === 10000) sizes.add(t.length);
  }
  ok(ok1, 'CPUの編成は、こちらの合計コスト以下・そこから1000以内', null);
  ok(sizes.has(2) && sizes.has(3) && sizes.has(4), 'CPUは 2機・3機・4機編成をまんべんなく使う', [...sizes]);
  ok(A.teamProblem(A.cpuTeamFor(2000, rng)) === '' && A.teamCost(A.cpuTeamFor(2000, rng)) === 2000, 'こちらが2000の1機だけなら、CPUも2000の1機');
  // セーブデータ
  ok(A.cleanSave(null) === null && A.cleanSave('x') === null && A.cleanSave({ coins: 5 }) === null, 'こわれたセーブデータは使わない');
  const c = A.cleanSave({ coins: -50, owned: { regulus: 2, nobody: 9, jab: 'x' }, pulls: 3.7, sinceUR: 999, wins: 'a', t: 123 });
  ok(c.coins === 0 && c.owned.regulus === 2 && c.owned.nobody === undefined && c.pulls === 3 && c.sinceUR === A.GACHA.pity - 1 && c.wins === 0 && c.t === 123, 'おかしな値は直して読みこむ（知らない機体は捨てる）', c);
  ok(A.STARTERS.every((id) => c.owned[id] >= 1), '最初の3機は、かならず持っている');
  const round = A.cleanSave(JSON.parse(JSON.stringify(s)));
  ok(JSON.stringify(round) === JSON.stringify(s), '保存して読みなおすと、同じ中身にもどる');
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
