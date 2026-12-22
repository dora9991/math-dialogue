// 声で記録（voice/voice-core.js）の、画面を持たない部分：言葉 → 記録・押している間だけ聞き取る流れ
//   node tests/unit-voice.cjs
const path = require('path');
const T = require('./helpers.cjs');
require(path.join(T.ROOT, 'voice/voice-core.js'));
const V = globalThis.SCVoice;
require(path.join(T.ROOT, 'js/lib/core.js'));
const p = (s) => { const r = V.parse(s); return [r.team, r.no, r.type]; };

T.section('言葉 → 記録');
[['7番 2点', 0, '7', 'fg2'], ['相手 11番 3点', 1, '11', 'fg3'], ['4番リバウンド', 0, '4', 'reb'], ['10番 アシスト', 0, '10', 'ast'], ['5番 シュート失敗', 0, '5', 'fg2x'],
  ['相手 2点', 1, null, 'fg2'], ['23番 スティール', 0, '23', 'stl'], ['4番 フリースロー', 0, '4', 'ft'], ['8番 スリーポイント', 0, '8', 'fg3'], ['8番 3点 失敗', 0, '8', 'fg3x'],
  ['9番 フリースロー失敗', 0, '9', 'ftx'], ['6番 オフェンスリバウンド', 0, '6', 'oreb'], ['6番 ディフェンスリバウンド', 0, '6', 'dreb'], ['12番ブロック', 0, '12', 'blk'],
  ['12番 ターンオーバー', 0, '12', 'tov'], ['12番 パスミス', 0, '12', 'tov'], ['相手5番ファウル', 1, '5', 'foul'], ['相手の5番ファール', 1, '5', 'foul'], ['あとで見る', 0, null, 'mark'], ['00番 2点', 0, '00', 'fg2'], ['0番 2点', 0, '0', 'fg2']]
  .forEach(([s, team, no, type]) => T.eq(p(s), [team, no, type], `「${s}」`));
T.ok(Object.keys(V.LABEL).every((k) => globalThis.BT.TYPE[k]), 'どの種類も BT.TYPES にある（あとで ① 記録に そのまま入れられる）');

T.section('聞き取りの くせ');
[['７番２点', 0, '7', 'fg2'], ['七番二点', 0, '7', 'fg2'], ['7番に点', 0, '7', 'fg2'], ['なな番 ニ点', 0, '7', 'fg2'], ['しちばん さんてん', 0, '7', 'fg3'], ['7版2点', 0, '7', 'fg2'], ['72点', 0, '7', 'fg2'],
  ['7.2点', 0, '7', 'fg2'], ['113点', 0, '11', 'fg3'], ['相手113点', 1, '11', 'fg3'], ['十一番 三点', 0, '11', 'fg3'], ['二十三番スチール', 0, '23', 'stl'], ['じゅうななばん 2点', 0, '17', 'fg2'], ['10 7番 2点', 0, '17', 'fg2'],
  ['にじゅうさんばん アシスト', 0, '23', 'ast'], ['4 リバウンド', 0, '4', 'reb'], ['相手に点', 1, null, 'fg2'], ['7番、2点。', 0, '7', 'fg2'], ['7番 2ポイント', 0, '7', 'fg2'], ['7番 2P', 0, '7', 'fg2'], ['7番シュートを外した', 0, '7', 'fg2x']]
  .forEach(([s, team, no, type]) => T.eq(p(s), [team, no, type], `「${s}」`));
T.eq([V.parse('').ok, V.parse('こんにちは').ok, V.parse('7番').ok, V.parse('7番').no], [false, false, false, '7'], '記録にならない言葉は ok にしない（番号だけは 覚える）');

T.section('候補から選ぶ・呼び名');
T.eq(V.best(['何番 2点', '7番 2点']).no, '7', '番号もプレーもある候補を選ぶ');
T.eq(V.best(['相手 2点', 'あいて 天']).type, 'fg2', 'はじめの候補が使えれば それ');
T.eq(V.best([]).ok, false, '候補なし');
T.eq([V.label(V.parse('相手 11番 3点')), V.label(V.parse('相手 2点')), V.label(V.parse('7番 2点'))], ['相手 #11 3P成功', '相手 2P成功', '#7 2P成功'], '呼び名');
T.ok(V.same(V.parse('7番 2点'), V.parse('72点')) && !V.same(V.parse('7番 2点'), V.parse('相手7番 2点')), '同じ記録か');

/* にせものの聞き取り。plan（または 回ごとの並び）：{ text, startIn, replyIn, noStart, noReply, interimOnly, error（すぐ）, cut（話している途中で このエラーで切れる）, endEarly（話し終わると 先に終わる）, noEnd } */
function fake(plan) {
  const log = { made: 0, live: 0, maxLive: 0 };
  class R {
    constructor() { this.q = Array.isArray(plan) ? plan[Math.min(log.made, plan.length - 1)] : plan; log.made++; }
    start() {
      const q = this.q; log.live++; log.maxLive = Math.max(log.maxLive, log.live); this.on = true;
      if (q.error) { setTimeout(() => { this.onerror({ error: q.error }); this.end(); }, 5); return; }
      if (q.noStart) return;
      setTimeout(() => {
        if (!this.on) return;
        this.onstart(); this.onaudiostart();
        if (q.endEarly) setTimeout(() => { this.say(true); this.end(); }, 20);
        if (q.cut) setTimeout(() => { if (this.on) { this.onerror({ error: q.cut, message: 'No speech detected' }); this.end(); } }, 20);
      }, q.startIn || 10);
    }
    say(fin) { const t = [].concat(this.q.text || []); if (!t.length || !this.on) return; const r = t.map((x) => ({ transcript: x })); r.isFinal = fin; this.onresult({ results: [r] }); }
    stop() { const q = this.q; if (q.noReply) return; if (q.interimOnly) { this.say(false); this.end(); return; } setTimeout(() => { this.say(true); if (!q.noEnd) this.end(); }, q.replyIn || 20); }
    abort() { if (!this.q.noEnd) setTimeout(() => this.end(), 5); }
    end() { if (!this.on) return; this.on = false; log.live--; this.onend(); }
  }
  return { R, log };
}
const OPT = { tail: 10, startMax: 150, replyMax: 120, closeMax: 40, minHold: 30, gap: 15 };
const run = async (plan, hold, times, opt) => {
  const f = fake(plan), states = [], out = [];
  const k = V.talk(Object.assign({ Rec: f.R, onState: (s) => states.push(s), onDone: (r) => out.push(r) }, OPT, opt));
  for (let i = 0; i < (times || 1); i++) { k.down(); await T.sleep(hold); k.up(); await T.sleep(260); }
  return { out, states, log: f.log, k };
};
(async () => {
  T.section('押している間だけ聞き取る');
  let r = await run({ text: ['7番 2点', '7番 に'] }, 80);
  T.eq([r.out.length, r.out[0].texts, r.out[0].error, r.out[0].tries], [1, ['7番 2点', '7番 に'], null, 0], '離すと、文字が 1回だけ届く（候補つき）');
  T.eq(r.states, ['arming', 'listening', 'working', 'idle'], '準備中 → 話して → 文字にしている → おわり');
  T.ok(r.out[0].ms.start >= 5 && r.out[0].ms.start < 60 && r.out[0].ms.text >= 20 && r.out[0].ms.hold >= 70, 'かかった時間', r.out[0].ms);
  r = await run({ text: '7番 2点' }, 60, 5);
  T.eq([r.out.length, r.out.filter((x) => x.texts.length).length, r.log.made, r.log.maxLive, r.log.live], [5, 5, 5, 1, 0], '5回つづけて：毎回 新しく作り、同時に 2つは動かさない');
  r = await run({ text: '4番 リバウンド', interimOnly: true }, 60);
  T.eq([r.out.length, r.out[0].texts], [1, ['4番 リバウンド']], '「途中」の文字しか来なくても、それを使う（iPhone のくせ）');
  r = await run({ text: '7番 2点', noEnd: true }, 60, 2);
  T.eq([r.out.length, r.out[1].texts], [2, ['7番 2点']], '終わりの知らせが来なくても、次を押せる');
  r = await run({ noReply: true }, 60, 2);
  T.eq(r.out.map((x) => x.error), ['silent', 'silent'], '返事がない：待ちつづけず「返事なし」');
  r = await run({ noStart: true }, 200);
  T.eq(r.out.map((x) => x.error), ['nostart'], '始まらない');
  r = await run({ error: 'not-allowed' }, 60);
  T.eq([r.out.map((x) => x.error), r.log.made], [['not-allowed'], 1], 'マイクの許可がない：つなぎ直さない');
  r = await run({ text: '7番 2点' }, 5);
  T.eq(r.out.map((x) => x.error), ['short'], 'すぐ離した');

  T.section('押している間に切れたとき（iPhone の不具合）');
  r = await run([{ cut: 'aborted' }, { cut: 'aborted' }, { text: '7番 2点' }], 220);
  T.eq([r.out.length, r.out[0].texts, r.out[0].error, r.out[0].tries, r.log.maxLive], [1, ['7番 2点'], null, 2, 1], '2回切れても、つなぎ直して聞き取る（押している人には 1回）');
  T.eq(r.states, ['arming', 'listening', 'again', 'listening', 'again', 'listening', 'working', 'idle'], '「つなぎ直し中」→「話して」が分かる');
  T.ok(r.out[0].trace.some((x) => x.startsWith('error:aborted(No speech detected)')), 'エラーの文も 流れに残す');
  r = await run({ cut: 'aborted' }, 400);
  T.eq([r.out.length, r.out[0].error, r.out[0].tries, r.log.made, r.log.live], [1, 'aborted', 4, 5, 0], 'ずっと切れる：4回つなぎ直して あきらめる');
  r = await run({ cut: 'aborted' }, 42, 2, { gap: 80 });
  T.eq([r.out.map((x) => x.error), r.log.live], [['aborted', 'aborted'], 0], 'つなぎ直しの途中で離しても、1回ずつ終わる・次も押せる');
  { let n = 0; r = await run([{ cut: 'aborted' }, { cut: 'aborted' }, { cut: 'aborted' }, { text: '7番 2点' }], 320, 1, { prime: async () => { n++; } }); T.eq([n, r.out[0].texts], [2, ['7番 2点']], '2回目からの つなぎ直しの前に、マイクを開き直す'); }
  r = await run([{ cut: 'aborted' }, { cut: 'aborted' }, { text: '7番 2点' }], 200, 1, { prime: () => Promise.reject(new Error('x')) });
  T.eq(r.out[0].texts, ['7番 2点'], 'マイクの開き直しに失敗しても続ける');
  r = await run({ text: '7番 2点', endEarly: true }, 120, 2);
  T.eq([r.out.map((x) => x.texts[0]), r.log.made, r.log.live], [['7番 2点', '7番 2点'], 2, 0], '押している間に 記録になる言葉が聞こえて終わったら、つなぎ直さず 離したときに届く');
  r = await run([{ text: '7番', endEarly: true }, { text: '2点' }], 120);
  T.eq([r.out[0].texts[0], V.best(r.out[0].texts).no, V.best(r.out[0].texts).type], ['7番 2点', '7', 'fg2'], '「7番」で一度切れて「2点」：つないで 1つの記録に');

  T.section('続けて押す・画面を離れる');
  const quick = async (plan, wait2, opt) => {          // 1回目を離して wait2 ミリ秒後に、もう一度押す
    const f = fake(plan), out = [], states = [];
    const k = V.talk(Object.assign({ Rec: f.R, onState: (x) => states.push(x), onDone: (x) => out.push(x) }, OPT, { closeMax: 200, replyMax: 400 }, opt));
    k.down(); await T.sleep(80); k.up(); await T.sleep(wait2); k.down(); await T.sleep(260); k.up(); await T.sleep(260);
    return { out, states, log: f.log, k };
  };
  r = await quick([{ text: '7番 2点', replyIn: 120 }, { text: '4番 リバウンド' }], 40);
  T.eq([r.out.map((x) => x.texts[0]), r.log.maxLive], [['7番 2点', '4番 リバウンド'], 1], '文字を待っている間に次を押しても、両方とも記録になる（同時には動かさない）');
  { const slow = fake([{ text: '7番 2点' }, { text: '4番 リバウンド' }]), out = [], ab = slow.R.prototype.abort;          // 終わりきるのが おそいブラウザ
    slow.R.prototype.abort = function () { setTimeout(() => ab.call(this), 60); }; slow.R.prototype.stop = function () { this.say(true); };
    const k = V.talk(Object.assign({ Rec: slow.R, onDone: (x) => out.push(x) }, OPT, { closeMax: 300, replyMax: 300 }));
    k.down(); await T.sleep(80); k.up(); await T.sleep(40); k.down(); await T.sleep(260); k.up(); await T.sleep(300);
    T.eq([out.map((x) => x.texts[0]), slow.log.maxLive], [['7番 2点', '4番 リバウンド'], 1], '文字は来たが 終わりきっていない間に押しても、次が始まる'); }
  { const f = fake({ text: '7番 2点', replyIn: 150 }), out = [], k = V.talk(Object.assign({ Rec: f.R, onDone: (x) => out.push(x) }, OPT, { replyMax: 400 }));
    k.down(); await T.sleep(80); k.up(); await T.sleep(40); k.down(); await T.sleep(20); k.up(); await T.sleep(350);
    T.eq([out.length, out[0].texts[0], f.log.made, k.busy()], [1, '7番 2点', 1, false], '待っている間に ちょんと押しただけなら、前の回は そのまま'); }
  { const f = fake({ text: '7番 2点' }), out = [], k = V.talk(Object.assign({ Rec: f.R, onDone: (x) => out.push(x) }, OPT));
    k.down(); await T.sleep(60); k.cancel(); await T.sleep(80);
    T.eq([out.map((x) => x.error), f.log.live, k.busy()], [['cancel'], 0, false], '画面を離れたら やめる'); }
  T.done();
})();
