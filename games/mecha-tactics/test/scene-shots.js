// 戦闘シーンの見た目を確かめる（要Playwright）:  node build.js && node test/scene-shots.js [絞りこみ（名前の一部）] [画面: pc,phone,wide]
// 決まった時刻の1コマを sceneDebug で描いて、dist/scene-shots/ に保存する。
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const GAME = path.join(__dirname, '..'), OUT = path.join(GAME, 'dist', 'scene-shots'), ONLY = process.argv[2] || '', VPS = (process.argv[3] || 'pc').split(',');
const PAGE = 'file://' + path.join(GAME, '..', '..', 'public', 'mecha-tactics', 'index.html');
const VP = { pc: { width: 1280, height: 760 }, phone: { width: 390, height: 760 }, wide: { width: 760, height: 360 } };

// [名前, 攻撃側id, 武器番号, 相手id, 結果, 対応, 時刻, その他]
const HIT = (dmg, o) => Object.assign({ miss: false, crit: false, dmg, killed: [] }, o || {});
const S = [
  ['01-cutin-sr', 'halberd', 0, 'gunner', HIT(64), 'none', { at: 'cut', k: 0.5 }],
  ['02-cutin-ur', 'regulus', 2, 'bulwark', HIT(88), 'none', { at: 'cut', k: 0.55 }],
  ['03-cutin-red', 'falcon', 0, 'trooper', HIT(51), 'none', { at: 'cut', k: 0.5 }, { attSide: 1 }],
  ['04-melee-dash', 'cutlass', 0, 'gunner', HIT(58), 'none', { at: 'hit', d: -90 }],
  ['05-melee-hit', 'cutlass', 0, 'gunner', HIT(58), 'none', { at: 'hit', d: 70 }],
  ['06-melee-after', 'cutlass', 0, 'gunner', HIT(58), 'none', { at: 'hit', d: 330 }],
  ['07-beam-fire', 'gunner', 1, 'sylph', HIT(34), 'none', { at: 'fire', d: 110 }],
  ['08-beam-hit', 'gunner', 1, 'sylph', HIT(34), 'none', { at: 'hit', d: 90 }],
  ['09-missile-fly', 'mortar', 2, 'bulwark', HIT(47), 'none', { at: 'fire', d: 420 }],
  ['10-missile-hit', 'mortar', 2, 'bulwark', HIT(47), 'none', { at: 'hit', d: 150 }],
  ['11-crit', 'volt', 0, 'gunrock', HIT(121, { crit: true }), 'none', { at: 'hit', d: 150 }],
  ['12-crit-late', 'volt', 0, 'gunrock', HIT(121, { crit: true }), 'none', { at: 'hit', d: 420 }],
  ['13-miss', 'blazer', 1, 'swallow', { miss: true, crit: false, dmg: 0, killed: [] }, 'evade', { at: 'hit', d: 60 }],
  ['14-miss-melee', 'jab', 0, 'phoenix', { miss: true, crit: false, dmg: 0, killed: [] }, 'evade', { at: 'hit', d: 80 }],
  ['15-guard', 'regulus', 1, 'geofort', HIT(19), 'guard', { at: 'hit', d: 80 }],
  ['16-counter', 'bulwark', 0, 'halberd', HIT(41), 'none', { at: 'hit', d: 90 }, { attSide: 1, isCounter: true }],
  ['17-counter-cutin', 'bulwark', 0, 'halberd', HIT(41), 'none', { at: 'cut', k: 0.55 }, { attSide: 1, isCounter: true }],
  ['18-base-hit', 'halberd', 0, 'BASE', HIT(72), 'counter', { at: 'hit', d: 80 }],
  ['19-base-gun', 'BASE', 0, 'falcon', HIT(22), 'none', { at: 'fire', d: 90 }, { attSide: 1, isCounter: true }],
  ['20-cannon-charge', 'blazer', 2, 'shielder', HIT(66), 'none', { at: 'fire', d: -80 }],
  ['21-cannon-hit', 'blazer', 2, 'shielder', HIT(66), 'none', { at: 'hit', d: 160 }],
  ['22-rail', 'longbow', 2, 'trooper', HIT(70), 'none', { at: 'fire', d: 60 }],
  ['23-bullets', 'trooper', 1, 'jab', HIT(27), 'none', { at: 'fire', d: 330 }],
  ['24-hammer', 'geofort', 0, 'cutlass', HIT(83), 'none', { at: 'hit', d: 110 }],
  ['25-claw', 'falcon', 0, 'longbow', HIT(55), 'none', { at: 'hit', d: 80 }],
  ['26-punch', 'jab', 0, 'slinger', HIT(33), 'none', { at: 'hit', d: 70 }],
  ['27-ko', 'meteora', 2, 'sylph', HIT(140, { ko: true }), 'none', { at: 'hit', d: 520 }],
  ['28-ko-base', 'phoenix', 0, 'BASE', HIT(90, { ko: true }), 'none', { at: 'hit', d: 760 }],
  ['29-repair', 'medica', 1, 'cutlass', { miss: false, crit: false, dmg: 0, heal: 46, supply: 0, cleared: ['slow'], killed: [] }, 'none', { at: 'hit', d: 160 }, { ally: true }],
  ['30-supply', 'oasis', 2, 'regulus', { miss: false, crit: false, dmg: 0, heal: 0, supply: 38, cleared: [], killed: [] }, 'none', { at: 'hit', d: 160 }, { ally: true }],
  ['31-wave-jam', 'eclipse', 2, 'gunner', HIT(29, { status: 'jam', statusOn: 'TGT' }), 'none', { at: 'hit', d: 200 }],
  ['33-push', 'buffalo', 0, 'shielder', HIT(31, { push: { blocked: false, slam: 0 } }), 'none', { at: 'hit', d: 260 }],
  ['34-push-slam', 'juggernaut', 0, 'bulwark', HIT(63, { push: { blocked: true, slam: 19 } }), 'none', { at: 'hit', d: 260 }],
  ['35-expose', 'mirage', 1, 'geofort', HIT(27, { status: 'expose', statusOn: 'TGT' }), 'none', { at: 'hit', d: 200 }],
  ['36-drain', 'tangle', 0, 'volt', HIT(24, { drain: 14 }), 'none', { at: 'hit', d: 200 }],
  ['37-pierce', 'rhino', 1, 'trooper', HIT(30), 'none', { at: 'fire', d: 60 }],
  ['32-end', 'cutlass', 0, 'gunner', HIT(58), 'none', { at: 'hit', d: 700 }],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  let errors = 0;
  for (const name of VPS) {
    const page = await browser.newPage({ viewport: VP[name], deviceScaleFactor: name === 'pc' ? 1 : 2, hasTouch: name !== 'pc' });
    page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) { errors++; console.log('  console error [' + name + ']: ' + m.text()); } });
    page.on('pageerror', (e) => { errors++; console.log('  page error [' + name + ']: ' + e.message); });
    await page.goto(PAGE);
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      Snd.on = false;
      for (const d of UNIT_DEFS) G.save.owned[d.id] = 1;
      G.setup.teams = [['blazer', 'longbow', 'sylph'], ['halberd', 'gunner', 'bulwark']]; G.setup.mode = 'pvp'; G.setup.mapId = 'river'; G.setup.clock = 0;
      startBattle();
    });
    await page.waitForTimeout(1900);
    if (!ONLY || 'types'.includes(ONLY)) {
      // タイプごとのシルエットの一覧
      await page.evaluate(() => {
        const cv = document.createElement('canvas'); cv.id = 'typesheet'; cv.width = 1200; cv.height = 620;
        cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99;width:' + Math.min(1200, innerWidth) + 'px;background:#1a2238';
        document.body.appendChild(cv);
        const c = cv.getContext('2d');
        const types = ['melee', 'shoot', 'arty', 'mobile', 'guard', 'support', 'jammer', 'assault', 'zzz'];
        const rar = ['N', 'R', 'SR', 'UR'];
        types.forEach((ty, i) => {
          const def = { id: 'x' + i, type: ty, rarity: rar[i % 4], r: 26 };
          for (let s = 0; s < 2; s++) {
            c.save(); c.translate(70 + i * 130, 270 + s * 300); c.scale(s ? -1.4 : 1.4, 1.4);
            paintMech(c, def, s, s ? -0.2 : 1.05, 0);
            c.restore();
          }
          c.fillStyle = '#fff'; c.font = '14px sans-serif'; c.textAlign = 'center'; c.fillText(ty + ' ' + rar[i % 4], 70 + i * 130, 20);
        });
      });
      await page.locator('#typesheet').screenshot({ path: path.join(OUT, name + '-00-types.png') });
      await page.evaluate(() => document.getElementById('typesheet').remove());
    }
    for (const sc of S) {
      if (ONLY && !sc[0].includes(ONLY)) continue;
      const info = await page.evaluate(([nm, aid, wi, tid, res, react, when, opt]) => {
        opt = opt || {};
        const aSide = opt.attSide || 0, tSide = opt.ally ? aSide : 1 - aSide;
        const mk = (id, side) => {
          if (id === 'BASE') return Object.assign({}, G.st.bases[side]);
          const d = UNIT_BY_ID[id];
          return { uid: 90 + side, isBase: false, side, def: d, name: d.name, r: d.r, hp: d.hp, maxHp: d.hp, en: d.en, maxEn: d.en, alive: true };
        };
        const att = mk(aid, aSide), tgt = mk(tid, tSide), w = att.def.weapons[wi];
        const before = { attHp: att.hp, attEn: att.en, tgtHp: tgt.hp * (res.ko ? 0.4 : 0.85), tgtEn: tgt.en };
        if (opt.ally) before.tgtHp = Math.round(tgt.maxHp * 0.45);
        att.en = Math.max(0, att.en - 18);
        tgt.hp = res.ko ? 0 : opt.ally ? Math.min(tgt.maxHp, before.tgtHp + res.heal) : Math.max(1, Math.round(before.tgtHp - res.dmg));
        res.killed = res.ko ? [tgt] : [];
        if (res.statusOn === 'TGT') res.statusOn = [tgt];
        if (opt.ally && res.supply) { before.tgtEn = Math.round(tgt.maxEn * 0.3); tgt.en = before.tgtEn + res.supply; tgt.hp = before.tgtHp = tgt.maxHp; }
        const spec = { att, tgt, w, res, reaction: { type: react }, before, isCounter: !!opt.isCounter, hold: false };
        BS.count = 5;
        const p = sceneDebug(spec, 0);
        const t = when.at === 'cut' ? p.cut * when.k : when.at === 'fire' ? p.cut + p.tf + when.d : p.cut + p.ti + when.d;
        BS.count = 5;
        sceneDebug(spec, t);
        BS.active = true;                                  // 「タップでスキップ」の案内も出す
        sceneFrame(spec, BS.plan, t, 1000);
        BS.active = false;
        return { anim: p.anim, total: p.total };
      }, sc);
      if (name === 'pc' && !process.env.FULL) await page.locator('#sceneCv').screenshot({ path: path.join(OUT, name + '-' + sc[0] + '.png') });
      else await page.screenshot({ path: path.join(OUT, name + '-' + sc[0] + '.png') });
      console.log(name, sc[0], info.anim, Math.round(info.total) + 'ms');
    }
    await page.close();
  }
  await browser.close();
  console.log(errors ? errors + ' 件のエラー' : 'エラーなし → ' + OUT);
})();
