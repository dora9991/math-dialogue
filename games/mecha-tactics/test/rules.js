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

console.log('● 機体：8タイプ・4レアリティの全50体。レアリティがコストの帯を決める');
{
  const band = { N: [2000, 2500], R: [3000, 3500], SR: [4000, 5000], UR: [6000, 7000] };
  const cell = (t, r) => A.UNIT_DEFS.filter((d) => d.type === t && d.rarity === r);
  ok(A.TYPE_ORDER.every((t) => A.RARITY_ORDER.every((r) => cell(t, r).length >= 1)) && A.UNIT_DEFS.length === 50, 'どのタイプにも、N・R・SR・UR が1体はいる（全50体）', A.UNIT_DEFS.length);
  ok(A.TYPE_ORDER.every((t) => A.UNIT_DEFS.filter((d) => d.type === t).length >= 6), 'どのタイプにも、6体以上いる');
  ok(A.UNIT_DEFS.map((d) => d.no).sort((a, b) => a - b).every((n, i) => n === i + 1), 'カードの番号（No.）は 1〜50 で、重複もぬけもない', A.UNIT_DEFS.filter((d) => !d.no).map((d) => d.id));
  ok(A.UNIT_DEFS.every((d) => band[d.rarity].includes(d.cost)), 'コストはレアリティの帯に入っている（N=2000台 … UR=6000〜7000）', A.UNIT_DEFS.filter((d) => !band[d.rarity].includes(d.cost)).map((d) => d.id));
  ok(A.RARITY_ORDER.every((r) => band[r].every((c) => A.UNIT_DEFS.some((d) => d.rarity === r && d.cost === c))), 'コスト 2000〜7000 の8段階それぞれに機体がいる');
  ok(new Set(A.UNIT_DEFS.map((d) => d.id)).size === 50 && new Set(A.UNIT_DEFS.map((d) => d.name)).size === 50, '機体のidと名前に重複がない');
  const best = (d, kind) => Math.max(0, ...d.weapons.filter((w) => w.kind === kind).map((w) => w.pow));
  ok(A.RARITY_ORDER.every((r) => Math.min(...cell('melee', r).map((d) => best(d, 'melee'))) > Math.max(...cell('shoot', r).map((d) => best(d, 'melee')))), '格闘型は、同じレアリティのどの射撃型より格闘が強い');
  ok(A.UNIT_DEFS.filter((d) => d.type === 'mobile').every((d) => d.fly && d.move >= 320) && A.UNIT_DEFS.filter((d) => d.type !== 'mobile').every((d) => !d.fly), '機動型だけが飛べて、足も速い');
  ok(A.UNIT_DEFS.filter((d) => d.type === 'guard').every((d) => d.guardMul < A.GUARD_DMG && d.armor >= 0.2), '防御型は、装甲が厚く、防御がふつうより固い');
  ok(A.UNIT_DEFS.filter((d) => d.type === 'arty').every((d) => d.weapons.some((w) => !w.afterMove && w.max >= 440)), '砲撃型は、動いたあとは撃てない長距離の武器を持つ');
  ok(A.TYPE_ORDER.every((t) => A.RARITY_ORDER.every((r, i) => i === 0 || Math.min(...cell(t, r).map((d) => d.hp)) > Math.max(...cell(t, A.RARITY_ORDER[i - 1]).map((d) => d.hp)))), '同じタイプなら、レアリティが上のどの機体も、下のどの機体よりHPが高い');
  const ANIMS = ['slash', 'punch', 'lance', 'hammer', 'claw', 'beam', 'bullets', 'cannon', 'rail', 'missile', 'wave', 'repair', 'supply'];
  const allW = A.UNIT_DEFS.flatMap((d) => d.weapons.map((w) => [d, w]));
  ok(allW.every(([, w]) => ANIMS.includes(w.anim)) && ANIMS.includes(A.BASE_GUN.anim), 'どの武器にも、戦闘シーンでの見せ方（anim）が決まっている', allW.filter(([, w]) => !ANIMS.includes(w.anim)).map(([d, w]) => d.id + ':' + w.name));
  ok(allW.every(([, w]) => (w.kind === 'support') === (w.anim === 'repair' || w.anim === 'supply') && (w.kind !== 'support' || ['repair', 'supply'].includes(w.effect))), '支援の武器は、修理か補給');
  const has = (t, f) => A.UNIT_DEFS.filter((d) => d.type === t).every((d) => d.weapons.some(f));
  ok(has('support', (w) => w.kind === 'support') && A.UNIT_DEFS.filter((d) => d.type !== 'support').every((d) => !d.weapons.some((w) => w.kind === 'support')), '支援型だけが、修理か補給の武器を持つ');
  ok(has('jammer', (w) => A.STATUS_ORDER.includes(w.status)) && has('assault', (w) => w.charge > 0), '妨害型は状態異常の武器を、突撃型は突進の武器を持つ');
  ok(allW.every(([d, w]) => !w.status || A.STATUS_ORDER.includes(w.status)) && A.UNIT_DEFS.every((d) => d.weapons.some((w) => w.kind !== 'support' && w.afterMove)), 'どの機体も、動いたあとに使える攻撃を1つは持つ');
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
  for (let i = 0; i < 600; i++) {
    const before = Object.assign({}, sd.owned), c0 = sd.coins;
    const r = A.gachaPull(sd, 1, drng).results[0];
    if (before[r.id]) { if (r.isNew || r.refund !== G.refund[r.rarity] || sd.coins !== c0 - G.price + r.refund) dupOk = false; }
    else if (!r.isNew || r.refund !== 0 || sd.coins !== c0 - G.price) newOk = false;
    if (sd.owned[r.id] !== (before[r.id] || 0) + 1) dupOk = false;
  }
  ok(newOk, 'はじめての機体は「NEW」で、コインはもどらない');
  ok(dupOk, 'もう持っている機体は、レアリティに応じたコインにかわる');
  ok(A.ownedCount(sd) === A.UNIT_DEFS.length, '600回引けば、全' + A.UNIT_DEFS.length + '体がそろう', A.ownedCount(sd));
  // まだ持っていない機体は出やすい
  const own = {}; for (const d of A.UNIT_DEFS) if (d.rarity === 'UR' && d.id !== 'phoenix') own[d.id] = 1;
  let hitNew = 0; const wr = A.makeRng(12);
  for (let i = 0; i < 4000; i++) { const s2 = { coins: 100, owned: Object.assign({}, own), pulls: 0, sinceUR: A.GACHA.pity - 1 }; if (A.gachaPull(s2, 1, wr).results[0].id === 'phoenix') hitNew++; }
  ok(hitNew / 4000 > 0.25 && hitNew / 4000 < 0.36, 'まだ持っていない機体は、同じレアリティの中で少し出やすい（8体中1体だけ未入手なら約30%。同じ重みなら12.5%）', (hitNew / 40).toFixed(1) + '%');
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
  a.en = shot.en[0] + Math.round((shot.en[1] - shot.en[0]) / 2);      // 最小と最大のまん中のEN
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

console.log('● 状態異常：足止め・照準妨害・装甲破り（相手の次のフェイズが終わるまで）');
{
  const none = { type: 'none' };
  const st = mk('wasteland', ['mirage', 'static', 'blazer'], ['blazer', 'gunrock', 'tangle']);
  const mi = unit(st, 0, 'mirage'), sta = unit(st, 0, 'static'), b = unit(st, 0, 'blazer'), t = unit(st, 1, 'gunrock'), e = unit(st, 1, 'blazer'); park(st, [mi, sta, b, t]);
  mi.x = 500; mi.y = 400; sta.x = 500; sta.y = 470; b.x = 500; b.y = 330; t.x = 720; t.y = 400;
  const [, brk, net] = mi.def.weapons, jamShot = sta.def.weapons[1], shot = b.def.weapons[1];
  const d0 = A.damageOf(st, b, shot, t, 1, 1, none), mv0 = t.move;
  const r1 = A.resolveAttack(st, mi, brk, t, 0.5, 60, none);
  ok(r1.status === 'expose' && A.hasStatus(t, 'expose') && r1.statusOn[0] === t, '装甲破りの武器を当てると、相手が「装甲破り」になる');
  const d1 = A.damageOf(st, b, shot, t, 1, 1, none);
  ok(Math.abs(d1 / d0 - A.EXPOSE_DMG) < 0.03, '装甲破りの相手には、ダメージが2割ふえる（先に当てておけば、味方の攻撃が通る）', [d0, d1]);
  A.resolveAttack(st, mi, net, t, 0.5, 60, none);
  ok(A.hasStatus(t, 'slow') && t.move === Math.round(mv0 * A.SLOW_MOVE), '足止めの相手は、移動距離が半分になる', [mv0, t.move]);
  const m0 = A.meterSpec(st, t, t.def.weapons[1], mi, none).missEnd;
  A.resolveAttack(st, sta, jamShot, t, 0.5, 60, none);
  const m1 = A.meterSpec(st, t, t.def.weapons[1], mi, none);
  ok(m1.missEnd === m0 + A.JAM_MISS && m1.jam, '照準妨害の相手は、攻撃のミスゾーンが広がる', [m0, m1.missEnd]);
  A.endPhase(st);                                  // 青のフェイズ終わり → まだ続く
  ok(A.hasStatus(t, 'slow') && A.hasStatus(t, 'expose') && A.hasStatus(t, 'jam'), '自分のフェイズが終わっても、相手のフェイズのあいだは続く');
  A.beginPhase(st); A.endPhase(st);                // 赤のフェイズ終わり → 消える
  ok(!A.hasStatus(t, 'slow') && !A.hasStatus(t, 'expose') && !A.hasStatus(t, 'jam') && t.move === mv0, '相手の次のフェイズが終わると消えて、移動距離ももどる');
  // 防御・ミス・基地
  A.beginPhase(st);
  const r2 = A.resolveAttack(st, mi, brk, t, 0.5, 60, { type: 'guard' });
  ok(r2.status === 'expose' && A.hasStatus(t, 'expose') && r2.dmg > 0, '防御されても、当たれば状態異常はかかる');
  A.clearStatus(t);
  const r3 = A.resolveAttack(st, mi, brk, t, 0.5, 0, none);
  ok(r3.miss && !A.hasStatus(t, 'expose'), 'ミスしたら、かからない');
  const base = st.bases[1]; mi.x = base.x - 250; mi.y = base.y;
  const r4 = A.resolveAttack(st, mi, brk, base, 0.5, 60, none);
  ok(!r4.status && !A.hasStatus(base, 'expose'), '基地にはかからない');
  // 反撃でかけた場合：相手のいまのフェイズ＋次のフェイズまで
  A.endPhase(st); A.beginPhase(st);                // 赤のフェイズ
  mi.x = 500; mi.y = 400; e.x = 720; e.y = 330;
  A.resolveAttack(st, mi, net, e, 0.5, 60, none);  // 青が反撃で足止め
  A.endPhase(st); A.beginPhase(st); A.endPhase(st); A.beginPhase(st);
  ok(A.hasStatus(e, 'slow'), '反撃でかけた足止めは、相手の次のフェイズにも効く');
  A.endPhase(st);
  ok(!A.hasStatus(e, 'slow'), 'そのフェイズが終わると消える');
}
{
  const none = { type: 'none' };
  const st = mk('wasteland', ['tangle', 'eclipse', 'blazer'], ['regulus', 'gunrock', 'sylph']);
  const tg = unit(st, 0, 'tangle'), ec = unit(st, 0, 'eclipse'), t = unit(st, 1, 'regulus'), g = unit(st, 1, 'gunrock'), far = unit(st, 1, 'sylph'); park(st, [tg, ec, t, g]);
  tg.x = 500; tg.y = 400; t.x = 500 + tg.r + t.r + 20; t.y = 400;
  const rod = tg.def.weapons[0], en0 = t.en;
  const r = A.resolveAttack(st, tg, rod, t, 0.5, 60, none);
  ok(r.drain === rod.drain && t.en === en0 - rod.drain, 'EN吸収の武器は、当てた相手のENをへらす', [en0, t.en]);
  t.en = 5;
  ok(A.resolveAttack(st, tg, rod, t, 0, 60, none).drain === 5 && t.en === 0, 'ENは0より下にはならない');
  t.en = 100;
  ok(A.resolveAttack(st, tg, rod, t, 0, 60, { type: 'guard' }).drain === rod.drain && t.en === 100 - rod.drain, '防御されても、当たればENは吸われる');
  // ダークパルス：爆風にまきこんだ機体も照準妨害
  ec.x = 300; ec.y = 200; t.x = 640; t.y = 200; g.x = 700; g.y = 240;
  const pulse = ec.def.weapons[2];
  const r5 = A.resolveAttack(st, ec, pulse, t, 0.5, 60, none);
  ok(A.hasStatus(t, 'jam') && A.hasStatus(g, 'jam') && !A.hasStatus(far, 'jam') && r5.statusOn.length === 2, '爆風つきの妨害は、まきこんだ機体にもかかる');
}

console.log('● 突撃型：突進（走った距離で威力アップ）・ふっとばし・貫通');
{
  const none = { type: 'none' };
  const st = mk('wasteland', ['buffalo', 'rhino', 'juggernaut'], ['gunrock', 'blazer', 'trooper']);
  const bu = unit(st, 0, 'buffalo'), t = unit(st, 1, 'gunrock'), e2 = unit(st, 1, 'blazer'); park(st, [bu, t]);
  const horn = bu.def.weapons[0];
  A.beginPhase(st);
  t.x = 800; t.y = 400; bu.x = 800 - bu.r - t.r - 20; bu.y = 400; bu.ox = bu.x; bu.oy = bu.y;
  const still = A.damageOf(st, bu, horn, t, 1, 1, none);
  bu.ox = bu.x - 200;                              // 200 走ってきたことにする
  const ran = A.damageOf(st, bu, horn, t, 1, 1, none);
  ok(Math.abs(ran / still - (1 + horn.charge * 2)) < 0.04, '突進：200走れば +30%（0.15 × 2）', [still, ran]);
  bu.ox = bu.x - 900;
  ok(Math.abs(A.chargeMult(st, bu, horn) - (1 + A.CHARGE_MAX)) < 1e-9, '突進の威力アップには上限がある');
  ok(A.forecast(st, bu, horn, t, none).hi > A.damageOf(st, { ...bu, ox: bu.x, oy: bu.y }, horn, t, 1, 1.1, none), '攻撃前の見こみにも、突進ぶんが入っている');
  st.side = 1;
  ok(A.chargeMult(st, bu, horn) === 1, '反撃には、突進はつかない');
  st.side = 0;
  // ふっとばし
  bu.ox = bu.x; const x0 = t.x, hp0 = t.hp;
  const r = A.resolveAttack(st, bu, horn, t, 0.5, 60, none);
  ok(r.push && Math.abs(t.x - (x0 + horn.push)) < 0.01 && t.y === 400 && !r.push.blocked && r.push.slam === 0 && t.hp === hp0 - r.dmg, 'ふっとばし：当てた相手は、まっすぐ向こうへ下がる', [x0, t.x]);
  ok(!A.canHit(st, t, t.def.weapons[0], bu) , 'ふっとばされた相手は、格闘が届かなくなる（反撃できない）');
  const x1 = t.x;
  const rg = A.resolveAttack(st, bu, horn, t, 0.5, 60, { type: 'guard' });
  ok(!rg.push && t.x === x1, '防御されると、ふっとばせない');
  // 壁にぶつける
  const rock = st.map.rocks.find((s) => s.cx > 600);   // 右の岩（円）
  t.x = rock.cx - rock.r - t.r - 12; t.y = rock.cy; bu.x = t.x - bu.r - t.r - 20; bu.y = rock.cy; bu.ox = bu.x; bu.oy = bu.y; t.hp = t.maxHp;
  const r2 = A.resolveAttack(st, bu, horn, t, 0.5, 60, none);
  ok(r2.push.blocked && r2.push.moved < horn.push && r2.push.slam === Math.max(1, Math.round(r2.dmg * A.SLAM_DMG)) && t.hp === t.maxHp - r2.dmg - r2.push.slam, '壁にぶつけると、追加ダメージ', r2.push);
  ok(A.canStand(st, t, t.x, t.y), 'ふっとばされた先は、立てる場所');
  // ほかの機体にぶつける
  t.x = 600; t.y = 700; e2.x = 600 + t.r + e2.r + 10; e2.y = 700; bu.x = 600 - bu.r - t.r - 20; bu.y = 700; bu.ox = bu.x; bu.oy = bu.y;
  const r3 = A.resolveAttack(st, bu, horn, t, 0.5, 60, none);
  ok(r3.push.blocked && A.dist(t.x, t.y, e2.x, e2.y) >= t.r + e2.r + A.STAND_GAP - 0.01, 'うしろに機体がいると、そこで止まる（重ならない）', r3.push);
  // 基地は動かない
  const base = st.bases[1]; bu.x = base.x - base.r - bu.r - 20; bu.y = base.y; bu.ox = bu.x; bu.oy = bu.y;
  ok(!A.resolveAttack(st, bu, horn, base, 0.5, 60, none).push, '基地はふっとばない');
}
{
  const none = { type: 'none' };
  const st = mk('river', ['buffalo', 'rhino', 'trooper'], ['shielder', 'blazer', 'trooper']);
  const bu = unit(st, 0, 'buffalo'), t = unit(st, 1, 'shielder'); park(st, [bu, t]);
  A.beginPhase(st);
  t.x = 600; t.y = 180; bu.x = 600 - bu.r - t.r - 20; bu.y = 180; bu.ox = bu.x; bu.oy = bu.y;   // 橋のまん中の盾役を、橋の向こうへ押し出す
  const r = A.resolveAttack(st, bu, bu.def.weapons[0], t, 0.5, 60, none);
  ok(r.push && t.x > 640 && !r.push.blocked, '橋をふさぐ敵を、ふっとばしてどかせる', t.x);
  t.x = 600; t.y = 135 + t.r; bu.x = 600; bu.y = t.y + bu.r + t.r + 20; bu.ox = bu.x; bu.oy = bu.y; t.hp = t.maxHp;   // 橋の上で、川のほうへ押す
  const r2 = A.resolveAttack(st, bu, bu.def.weapons[0], t, 0.5, 60, none);
  ok(r2.push.blocked && r2.push.slam > 0 && A.canStand(st, t, t.x, t.y), '歩く機体は水に落ちない（水ぎわで止まって、追加ダメージ）', r2.push);
}
{
  const none = { type: 'none' };
  const st = mk('wasteland', ['rhino', 'trooper', 'jab'], ['gunrock', 'blazer', 'trooper']);
  const rh = unit(st, 0, 'rhino'), ally = unit(st, 0, 'trooper'), t = unit(st, 1, 'gunrock'), b = unit(st, 1, 'blazer'), off = unit(st, 1, 'trooper'); park(st, [rh, ally, t, b, off]);
  const rail = rh.def.weapons[1];
  rh.x = 300; rh.y = 700; t.x = 520; t.y = 700; b.x = 620; b.y = 706; off.x = 560; off.y = 640; ally.x = 400; ally.y = 700;
  const got = A.pierceTargets(st, rh, rail, t);
  ok(got.includes(b) && got.includes(ally) && !got.includes(off) && !got.includes(t), '貫通：射線上の機体に当たる（手前の味方にも）。線からはずれた機体には当たらない');
  const hb = b.hp, ha = ally.hp, ho = off.hp;
  const r = A.resolveAttack(st, rh, rail, t, 0.5, 60, none);
  const hitB = r.splash.find((s) => s.unit === b);
  ok(hitB && hitB.pierce && b.hp === hb - hitB.dmg && ally.hp < ha && off.hp === ho, '貫通：うしろの敵にもダメージ');
  ok(Math.abs(hitB.dmg - A.damageTo(st, rh, rail, b, 0.5, A.hitResult(A.meterSpec(st, rh, rail, t, none), 60).mult, null, A.PIERCE_DMG)) <= 1, '2機目からは6割', hitB.dmg);
  b.x = 520 + 360 + 200; b.y = 700;
  ok(!A.pierceTargets(st, rh, rail, t).includes(b), '射程の先までは届かない');
  // 岩で止まる
  const st2 = mk('canyon', ['rhino', 'trooper', 'jab'], ['gunrock', 'blazer', 'trooper']);
  const r2 = unit(st2, 0, 'rhino'), t2 = unit(st2, 1, 'gunrock'), b2 = unit(st2, 1, 'blazer'); park(st2, [r2, t2, b2]);
  r2.x = 300; r2.y = 300; t2.x = 440; t2.y = 300; b2.x = 760; b2.y = 300;   // 大岩（x500〜700）の向こうに blazer
  ok(!A.pierceTargets(st2, r2, r2.def.weapons[1], t2).includes(b2), '貫通は、岩の向こうへは届かない');
}

console.log('● 支援型：修理と補給（味方にだけ。パワーゲージで量が決まる）');
{
  const st = mk('wasteland', ['medica', 'blazer', 'gunrock', 'seraph'], ['blazer', 'gunrock', 'tangle']);
  const me = unit(st, 0, 'medica'), b = unit(st, 0, 'blazer'), g = unit(st, 0, 'gunrock'), se = unit(st, 0, 'seraph'), e = unit(st, 1, 'blazer'); park(st, [me, b, g, se, e]);
  const [gun, rep, pack] = me.def.weapons;
  me.x = 400; me.y = 400; b.x = 520; b.y = 400; g.x = 400; g.y = 700; se.x = 100; se.y = 100; e.x = 520; e.y = 460;
  ok(A.isSupport(rep) && A.canHit(st, me, rep, b) && !A.canHit(st, me, rep, e) && !A.canHit(st, me, rep, me) && !A.canHit(st, me, rep, st.bases[0]), '修理は、味方の機体にだけ使える（敵・自分・基地には使えない）');
  ok(!A.canHit(st, me, rep, g), '射程の外の味方には届かない');
  ok(A.supportTargets(st, me, rep).length === 0, '減っていない味方は、対象にならない');
  b.hp = 60; b.en = 20;
  ok(A.supportTargets(st, me, rep)[0] === b && A.supportTargets(st, me, pack)[0] === b, 'HPやENが減っている味方が対象になる');
  ok(!A.counterChoices(st, me, e).includes(rep) && A.counterChoices(st, me, e).includes(gun), '修理の武器では反撃できない');
  const en0 = me.en;
  const lo = A.supportAmount(rep, 0), hi = A.supportAmount(rep, 1);
  ok(lo === Math.round(rep.pow * 0.6) && hi === Math.round(rep.pow * 1.4), 'パワーゲージで、なおす量が変わる（×0.6〜×1.4）', [lo, hi]);
  A.addStatus(st, b, 'slow'); A.addStatus(st, b, 'expose');
  const r = A.resolveSupport(st, me, rep, b, 1);
  ok(r.support && r.heal === hi && b.hp === 60 + hi && me.en === en0 - rep.en[1] && r.enCost === rep.en[1], '修理：味方のHPがふえ、自分のENが減る', r);
  ok(!A.hasStatus(b, 'slow') && !A.hasStatus(b, 'expose') && b.move === b.def.move && r.cleared.length === 2, '修理は、状態異常も消す');
  b.hp = b.maxHp - 5;
  ok(A.resolveSupport(st, me, rep, b, 1).heal === 5 && b.hp === b.maxHp, '最大HPをこえては、なおらない');
  const r2 = A.resolveSupport(st, me, pack, b, 0);
  ok(r2.supply === A.supportAmount(pack, 0) && b.en === 20 + r2.supply && r2.heal === 0, '補給：味方のENがふえる', r2);
  me.en = rep.en[0] + 3;
  ok(A.supportCap(me, rep) > 0.2 && A.supportCap(me, rep) < 0.3, 'ENが少ないと、パワーゲージの上限が下がる', A.supportCap(me, rep));
  me.en = rep.en[0] - 1;
  ok(A.weaponState(me, rep, false) === 'en', 'ENが足りないと使えない');
  // リペアフィールド：まわりの味方もまとめて
  const field = se.def.weapons[2];
  se.x = 300; se.y = 600; b.x = 440; b.y = 600; g.x = 500; g.y = 640; me.x = 900; me.y = 100;
  b.hp = 50; g.hp = 50; me.hp = 50; se.hp = 100;
  const r3 = A.resolveSupport(st, se, field, b, 0.5);
  ok(r3.heal > 0 && r3.others.length === 1 && r3.others[0].unit === g && g.hp === 50 + r3.others[0].heal && me.hp === 50 && se.hp === 100, 'リペアフィールドは、目標のまわりの味方もなおす（遠くの味方と、はなれた自分はなおらない）');
}

console.log('● 補給ポッド（相手の陣地の中にある、自軍専用のEN補給）');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), b = unit(st, 0, 'gunrock'), c = unit(st, 0, 'sylph');
  const mine = st.map.supplies.find((s) => s.side === 0), theirs = st.map.supplies.find((s) => s.side === 1);
  ok(st.map.supplies.every((s) => (s.side === 0) === (s.x > A.WORLD_W / 2)), '青軍のポッドは赤の陣地（右半分）に、赤軍のポッドは青の陣地（左半分）にある');
  ok(A.MAPS.every((m) => m.supplies.length >= 2 && m.supplies.filter((s) => s.side === 0).length === m.supplies.filter((s) => s.side === 1).length
    && m.supplies.every((s) => A.dist(s.x, s.y, m.bases[1 - s.side].x, m.bases[1 - s.side].y) < A.dist(s.x, s.y, m.bases[s.side].x, m.bases[s.side].y))),
    'どのマップでも、ポッドは両軍同じ数で、相手の基地に近い側にある');
  a.x = mine.x; a.y = mine.y; a.en = 10; b.x = theirs.x; b.y = theirs.y; b.en = 10; c.x = 400; c.y = 600; c.en = 10; c.hp = 50;
  A.beginPhase(st);
  ok(a.en === 10 + a.def.regen + Math.round(a.maxEn * A.SUPPLY_FRAC) && A.supplyGain(a) === Math.round(a.maxEn * A.SUPPLY_FRAC), '自軍のポッドの上で自分の番をむかえると、ENが多く回復する（最大ENの' + A.SUPPLY_FRAC * 100 + '%）', a.en);
  ok(b.en === 10 + b.def.regen, '相手のポッドの上では、回復しない', b.en);
  ok(c.en === 10 + c.def.regen && c.hp === 50, 'それ以外は、ENが少し回復するだけ（HPは回復しない）', [c.hp, c.en]);
  for (const m of A.MAPS) {
    const s2 = mk(m.id, ['regulus', 'gunrock', 'sylph']); const big = unit(s2, 0, 'regulus');
    park(s2, []);
    ok(m.supplies.concat(m.points).every((p) => A.maskAt(A.staticMask(m, big.r, false), p.x, p.y)), m.name + '：ポッドと制圧ポイントのまん中に、大きい機体も立てる',
      m.supplies.concat(m.points).filter((p) => !A.maskAt(A.staticMask(m, big.r, false), p.x, p.y)));
  }
}

console.log('● 基地での修理（HPだけ。かすり傷では使わない。一度使うと、しばらく使えない）');
{
  const st = mk('wasteland'); const b = unit(st, 0, 'gunrock'), c = unit(st, 0, 'sylph'), d = unit(st, 0, 'blazer');
  const base = st.bases[0];
  b.x = base.x + 100; b.y = base.y + 60; c.x = base.x + 100; c.y = base.y - 60; d.x = 500; d.y = 600;
  const need = Math.floor(b.maxHp * A.BASE_HEAL_NEED), gain = Math.round(b.maxHp * A.BASE_HEAL_FRAC);
  b.hp = need; b.en = 10; c.hp = Math.floor(c.maxHp * A.BASE_HEAL_NEED) + 2; d.hp = 10;
  const ev = A.beginPhase(st);
  ok(b.hp === need + gain && b.en === 10 + b.def.regen, '自軍基地のそばで自分の番をむかえると、HPが最大HPの3割ぶん回復する（ENは、ふだんの回復だけ）', [b.hp, b.en]);
  ok(ev.some((e) => e.unit === b && e.why.includes('修理')), '修理されたことが、できごとに入る');
  ok(c.hp === Math.floor(c.maxHp * A.BASE_HEAL_NEED) + 2, 'HPが7割より多く残っている機体は、修理されない（待ちも始まらない）', c.hp);
  ok(c.fixWait === 0, 'かすり傷では、待ち回数は減らない', c.fixWait);
  ok(d.hp === 10, '基地からはなれていると、修理されない', d.hp);
  // 一度修理したら、BASE_HEAL_WAIT 回は修理なし
  const got = [];
  for (let k = 0; k < A.BASE_HEAL_WAIT + 1; k++) { b.hp = 20; A.endPhase(st); A.beginPhase(st); A.endPhase(st); A.beginPhase(st); got.push(b.hp); }
  ok(got.slice(0, A.BASE_HEAL_WAIT).every((h) => h === 20) && got[A.BASE_HEAL_WAIT] === 20 + gain, `一度修理すると、そのあと${A.BASE_HEAL_WAIT}回の自分の番は修理されない。その次の番に、また修理できる`, got);
  const full = mk('wasteland'); const f = unit(full, 0, 'gunrock'); f.hp = f.maxHp - 5;
  A.beginPhase(full);
  ok(f.hp === f.maxHp - 5, '修理で最大HPをこえることはない（7割より多ければ、そもそも修理されない）', f.hp);
}

console.log('● 制圧ポイントと判定');
{
  ok(A.MAPS.every((m) => m.points.length >= 1 && m.points.every((p) => Math.abs(p.x - A.WORLD_W / 2) < 1)), 'どのマップにも、まん中の線の上に制圧ポイントがある', A.MAPS.map((m) => m.points.length));
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), e = unit(st, 1, 'blazer');
  const p = st.map.points[0];
  park(st, [a, e]);
  a.x = p.x - 30; a.y = p.y; e.x = 900; e.y = 400;
  ok(A.pointHolder(st, p) === 0, '青軍だけが中にいれば、青軍が押さえている', A.pointHolder(st, p));
  let ev = A.beginPhase(st);
  ok(st.score[0] === 1 && st.score[1] === 0 && ev.points.length === 1, '自分の番のはじめに、自軍だけが中にいれば 1点', st.score);
  A.endPhase(st); ev = A.beginPhase(st);
  ok(st.score[1] === 0 && ev.points.length === 0, '相手が押さえているポイントでは、点は入らない', st.score);
  e.x = p.x + 35; e.y = p.y;
  ok(A.pointHolder(st, p) === -1, '両軍が中にいると、どちらのものでもない', A.pointHolder(st, p));
  A.endPhase(st); A.beginPhase(st);
  ok(st.score[0] === 1, '両軍が中にいる間は、どちらにも点が入らない', st.score);
  a.x = 300; a.y = 400;
  A.endPhase(st); A.beginPhase(st);
  ok(st.score[1] === 1, '相手がいなくなれば、残ったほうに点が入る', st.score);
  // ターン上限 → 判定
  const j = mk('wasteland'); const ja = unit(j, 0, 'blazer'); park(j, [ja]);
  A.beginPhase(j); ja.x = p.x; ja.y = p.y; A.endPhase(j);      // 1ターン目に動いて、ポイントに入った
  let guard = 0;
  while (j.winner < 0 && guard++ < 100) { A.beginPhase(j); A.endPhase(j); }
  ok(j.winner === 0 && j.winReason === 'points' && j.turn === A.TURN_LIMIT, `${A.TURN_LIMIT}ターンが終わると判定。制圧の点が多いほうの勝ち`, [j.winner, j.winReason, j.turn, j.score]);
  ok(j.score[0] === A.TURN_LIMIT, '先攻も後攻も、点を数える機会は同じ回数（最後に先攻のぶんを数える）', j.score);
  const k = mk('wasteland'); unit(k, 1, 'gunrock').hp -= 30;
  guard = 0;
  while (k.winner < 0 && guard++ < 100) { A.beginPhase(k); A.endPhase(k); }
  ok(k.winner === 0 && k.winReason === 'strength', '点が同じなら、のこり戦力（機体と基地のHPの割合）が多いほうの勝ち', [k.winner, k.winReason, k.judge]);
  const k2 = mk('wasteland'); k2.bases[0].hp -= 30;
  guard = 0;
  while (k2.winner < 0 && guard++ < 100) { A.beginPhase(k2); A.endPhase(k2); }
  ok(k2.winner === 1 && k2.winReason === 'strength', '基地のHPも、のこり戦力に数える', [k2.winner, k2.winReason]);
}

console.log('● 挟み撃ち（相手をはさんで反対がわに味方がいると、自分の番の攻撃が強くなる）');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), b = unit(st, 0, 'gunrock'), e = unit(st, 1, 'gunrock');
  park(st, [a, b, e]);
  e.x = 600; e.y = 200; a.x = 540; a.y = 200; b.x = 100; b.y = 700;
  const w = a.def.weapons[0];
  const base = A.damageOf(st, a, w, e, 1, 1, null);
  ok(!A.pincerAlly(st, a, e), '味方が遠くにいるだけでは、挟み撃ちにならない');
  b.x = 680; b.y = 200;
  ok(A.pincerAlly(st, a, e) === b, '相手のまうしろに味方がいれば、挟み撃ち');
  const d2 = A.damageOf(st, a, w, e, 1, 1, null);
  ok(Math.abs(d2 - base * A.PINCER_DMG) <= 1, `挟み撃ちの威力は ×${A.PINCER_DMG}`, [base, d2]);
  ok(A.forecast(st, a, w, e, null).pincer === true, '攻撃前の見こみにも、挟み撃ちが出る');
  b.x = 600; b.y = 280;
  ok(!A.pincerAlly(st, a, e), '横（90度）にいる味方では、挟み撃ちにならない');
  b.x = 600 + 80 * Math.cos(Math.PI / 3.2); b.y = 200 + 80 * Math.sin(Math.PI / 3.2);
  ok(!!A.pincerAlly(st, a, e), 'ななめ後ろ（120度以上）なら、挟み撃ち');
  b.x = 600 + (A.PINCER_R + e.r + 30); b.y = 200;
  ok(!A.pincerAlly(st, a, e), '反対がわでも、はなれすぎていると挟み撃ちにならない');
  b.x = 680; b.y = 200;
  ok(!A.pincerAlly(st, a, st.bases[1]), '基地をねらうときは、つかない');
  const r = A.resolveAttack(st, a, w, e, 1, 60, { type: 'none' });
  ok(r.pincer === true, '結果にも、挟み撃ちだったことが入る');
  // 反撃にはつかない（相手の番の攻撃）
  const st2 = mk('wasteland'); const a2 = unit(st2, 0, 'blazer'), b2 = unit(st2, 0, 'gunrock'), e2 = unit(st2, 1, 'gunrock');
  park(st2, [a2, b2, e2]);
  e2.x = 600; e2.y = 200; a2.x = 540; a2.y = 200; b2.x = 680; b2.y = 200;
  st2.side = 1;
  ok(!A.pincerAlly(st2, a2, e2), '反撃（相手の番に撃つ攻撃）には、つかない');
}

console.log('● パワーを上げるほど、クリティカルメーターが速くなる');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), e = unit(st, 1, 'gunrock');
  e.x = a.x + 70; e.y = a.y;
  const spec = A.meterSpec(st, a, a.def.weapons[0], e, null);
  ok(Math.abs(A.critPeriod(spec, 0) - spec.period) < 1e-9, 'パワー0なら、もとの速さ');
  ok(Math.abs(A.critPeriod(spec, 1) - spec.period / (1 + A.POWER_SPEED)) < 1e-9 && A.critPeriod(spec, 0.5) < A.critPeriod(spec, 0) && A.critPeriod(spec, 1) < A.critPeriod(spec, 0.5),
    `パワー最大で ${(1 + A.POWER_SPEED).toFixed(1)}倍速`, [A.critPeriod(spec, 0), A.critPeriod(spec, 1)]);
}

console.log('● 回避ステップ（回避に成功したら、一歩動ける）');
{
  const st = mk('wasteland'); const a = unit(st, 0, 'blazer'), e = unit(st, 1, 'sylph');
  park(st, [a, e]);
  e.x = 700; e.y = 480; a.x = 640; a.y = 480;
  const ev = { type: 'evade' };
  const miss = A.resolveAttack(st, a, a.def.weapons[0], e, 0, 0, ev);
  ok(miss.miss && A.evadeStepOk(miss, ev, e), '回避をえらんで、相手がミスしたら、一歩動ける');
  const hit = A.resolveAttack(st, a, a.def.weapons[0], e, 0, 85, ev);
  ok(!hit.miss && !A.evadeStepOk(hit, ev, e), '当たったら、動けない');
  ok(!A.evadeStepOk(miss, { type: 'guard' }, e) && !A.evadeStepOk(miss, { type: 'none' }, e), '回避をえらんでいないミスでは、動けない');
  const reach = A.evadeReach(st, e);
  ok(!!reach.costAt(e.x + A.EVADE_STEP - 4, e.y) && !reach.costAt(e.x + A.EVADE_STEP + 12, e.y), `動けるのは ${A.EVADE_STEP} まで`);
  A.addStatus(st, e, 'slow');
  const r2 = A.evadeReach(st, e);
  ok(!!r2.costAt(e.x + A.EVADE_STEP * A.SLOW_MOVE - 4, e.y) && !r2.costAt(e.x + A.EVADE_STEP * A.SLOW_MOVE + 12, e.y), '足止め中は、半分');
  const rng = A.makeRng(5);
  const d = A.aiEvadeStep(st, e, a, A.evadeReach(st, e), rng);
  ok(d === null || A.canStand(st, e, d.x, d.y), 'CPUは、立てる場所へ動く（または動かない）', d);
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
