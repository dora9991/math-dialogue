/* 反応時間グランプリ：定規落とし（データの活用） */
const L = require('../lib.cjs');
const { svg, rect, circle, text, line, poly, arrow } = L;

/* ───── 道具 ───── */
const sum = a => a.reduce((s, v) => s + v, 0);
const medianOf = s => s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
/* 四分位数は教科書の方法：小さい順に並べ，半分ずつに分けて（奇数個なら真ん中を除く），それぞれの中央値 */
function stats(arr) {
  const s = [...arr].sort((a, b) => a - b), n = s.length, h = Math.floor(n / 2);
  return { s, n, min: s[0], max: s[n - 1], range: s[n - 1] - s[0], med: medianOf(s), q1: medianOf(s.slice(0, h)), q3: medianOf(s.slice(n - h)), sum: sum(s), mean: sum(s) / n };
}
/* 落ちた長さ(cm) → 時間(秒)。自由落下 d＝(1/2)×9.8×t² を t について解く（空気の抵抗は無視した目安） */
const G = 9.8;
const seconds = cm => Math.sqrt(2 * (cm / 100) / G);
const sec = cm => seconds(cm).toFixed(2);
const d1 = v => v.toFixed(1);

/* 審判の問題の3チーム（見本のデータ。どの値を使うかで優勝が変わるように作ってある） */
const TEAMS = [
  ['A', [14, 12, 30, 11, 15, 13, 17, 14, 12, 16]],
  ['B', [19, 22, 10, 17, 6, 21, 15, 23, 17, 20]],
  ['C', [15, 16, 14, 15, 13, 16, 15, 17, 14, 15]],
];
/* 値の名前，計算，小さいほうが勝ち */
const RULES = [
  ['平均値', s => s.mean],
  ['中央値', s => s.med],
  ['いちばんよい記録（最小値）', s => s.min],
  ['範囲（ばらつきの小ささ）', s => s.range],
];
const winner = f => { const v = TEAMS.map(([n, d]) => [n, f(stats(d))]); const m = Math.min(...v.map(x => x[1])); return v.filter(x => x[1] === m).map(x => x[0]); };
const trimmed = d => { const s = stats(d).s.slice(1, -1); return sum(s) / s.length; };
/* 1人分の記入例 */
const EXAMPLE = [18, 15, 21, 12, 16, 14, 30, 17, 13, 16];
/* 階級（3cm きざみ） */
const CLASSES = Array.from({ length: 11 }, (_, i) => [i * 3, i * 3 + 3]);
const freq = data => CLASSES.map(([a, b]) => data.filter(v => v >= a && v < b).length);

/* ───── 図 ───── */
/* ルールの図：左＝落とす前，右＝つかんだ後（read cm の目盛りで止まる） */
function ruleFig(read = 17) {
  const k = 1.05, y0 = 41.5, W = 80;
  let s = '';
  const ruler = (x, zero) => {
    let r = rect(x, zero - 30 * k - 1.5, 9, 30 * k + 3, 'fill="#fff" stroke-width="0.4"');
    for (let c = 0; c <= 30; c++) { const y = zero - c * k; r += line(x, y, x + (c % 5 ? 1.8 : 3.2), y, 'stroke-width="0.18"'); if (c % 5 === 0) r += text(x + 6, y, c, 2.3); }
    return r;
  };
  const finger = (x, w) => rect(x, y0, w, 5.6, 'fill="#ccc" rx="2.8" stroke-width="0.4"');
  /* 落とす前 */
  const a = 14;
  s += ruler(a, y0) + finger(a - 12, 11.2) + finger(a + 9.8, 11.2);
  s += rect(a - 2, y0 - 30 * k - 4.5, 13, 3.6, 'fill="#999" rx="1.8"') + text(a + 4.5, y0 - 30 * k - 7.4, '落とす人がつまむ', 2.7);
  s += text(a - 6.5, y0 + 8.3, '親指', 2.7) + text(a + 15.5, y0 + 8.3, '人差し指', 2.7);
  s += text(a + 4.5, y0 + 22.5, '① 0を指の高さに', 3, 'font-weight="bold"');
  /* つかんだ後 */
  const b = 49;
  s += ruler(b, y0 + read * k) + finger(b - 10, 10) + finger(b + 9, 10);
  s += line(b - 11, y0, b + 24, y0, 'stroke-dasharray="1.4 1" stroke-width="0.4"');
  s += arrow(b + 24, y0 - 9, b + 10.2, y0 - 0.6, '', 2);
  s += text(b + 23, y0 - 16, 'ここを読む', 2.9) + text(b + 23, y0 - 11.8, `→ ${read}cm`, 3.6, 'font-weight="bold"');
  s += text(b + 4.5, y0 + 22.5, '② つかむ', 3, 'font-weight="bold"');
  return svg(W, 66, s);
}
/* 箱ひげ図をかく数直線。lanes：[ラベル, stats または null] */
const BX = v => 16 + v * 5.5;
function numberLine(lanes, laneH = 11) {
  const H = lanes.length * laneH + 8;
  let s = '';
  for (let v = 0; v <= 30; v++) s += line(BX(v), 1, BX(v), H - 8, `stroke="${v % 5 ? '#ccc' : '#888'}" stroke-width="0.2"`);
  lanes.forEach(([label, st], i) => {
    const y = i * laneH + 1, m = y + laneH / 2;
    s += text(1, m, label, 3, 'text-anchor="start"') + line(BX(0), y + laneH, BX(30), y + laneH, 'stroke="#888" stroke-width="0.2"');
    if (st) {
      const h = laneH * 0.3;
      s += line(BX(st.min), m, BX(st.q1), m, 'stroke-width="0.5"') + line(BX(st.q3), m, BX(st.max), m, 'stroke-width="0.5"');
      s += line(BX(st.min), m - h * 0.7, BX(st.min), m + h * 0.7, 'stroke-width="0.5"') + line(BX(st.max), m - h * 0.7, BX(st.max), m + h * 0.7, 'stroke-width="0.5"');
      s += rect(BX(st.q1), m - h, BX(st.q3) - BX(st.q1), h * 2, 'fill="#ddd" stroke-width="0.5"') + line(BX(st.med), m - h, BX(st.med), m + h, 'stroke-width="0.9"');
    }
  });
  s += line(BX(0), H - 7, BX(30), H - 7, 'stroke-width="0.4"');
  for (let v = 0; v <= 30; v += 5) s += line(BX(v), H - 7, BX(v), H - 5.8, 'stroke-width="0.4"') + text(BX(v), H - 3, v, 3);
  s += text(BX(30) + 5, H - 3, 'cm', 3);
  return svg(BX(30) + 9, H, s);
}
/* ヒストグラム。vals を渡すと棒もかく。1マス 7mm＝per 回 */
function histo(vals, { cw = 7, ch = 7, rows = 7, per = 4 } = {}) {
  const x0 = 9, y0 = rows * ch + 6;
  let s = '';
  if (vals) vals.forEach((v, i) => { if (v) s += rect(x0 + i * cw, y0 - v / per * ch, cw, v / per * ch, 'fill="#ccc" stroke-width="0.4"'); });
  for (let i = 0; i <= 11; i++) s += line(x0 + i * cw, y0, x0 + i * cw, y0 - rows * ch, 'stroke="#aaa" stroke-width="0.2"') + text(x0 + i * cw, y0 + 3, i * 3, 2.6);
  for (let j = 0; j <= rows; j++) s += line(x0, y0 - j * ch, x0 + 11 * cw, y0 - j * ch, 'stroke="#aaa" stroke-width="0.2"') + text(x0 - 3.5, y0 - j * ch, j * per, 2.6);
  s += line(x0, y0, x0 + 11 * cw, y0, 'stroke-width="0.5"') + line(x0, y0, x0, y0 - rows * ch, 'stroke-width="0.5"');
  s += text(x0 - 3.5, 2.2, '回', 2.8) + text(x0 + 11 * cw + 3.5, y0 + 3, 'cm', 2.6);
  return svg(x0 + 11 * cw + 7, y0 + 6, s);
}
const secTable = () => {
  const rows = [0, 1].map(r => Array.from({ length: 15 }, (_, i) => r * 15 + i + 1));
  return `<table class="t" style="font-size:8.8pt;line-height:1.35">${rows.map(r => `<tr><th style="width:11mm">cm</th>${r.map(c => `<th>${c}</th>`).join('')}</tr><tr><td>秒</td>${r.map(c => `<td>${sec(c)}</td>`).join('')}</tr>`).join('')}</table>`;
};
const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;

/* ───── 生徒用 ───── */
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）　落ちる定規を，指でつかめ！</h3><div class="row" style="align-items:center">
<div class="col" style="gap:0.8mm;font-size:10pt">
<p>● 2人組で<b>30cm定規</b>（役は交代）。<b>取る人</b>は手首を机のはしに乗せ，親指と人差し指を2cmほど開く。</p>
<p>● <b>落とす人</b>は定規の上をつまみ，<b>0の目盛り</b>を指の上のふちに合わせる。</p>
<p>● 落とす人は「よーい」と言い，<b>1〜5秒のどこか</b>で，だまって離す。</p>
<p>● つかんだら，<b>親指の上のふち</b>の目盛りを読む。小数は切り捨て。</p>
<p>● <b>小さいほど速い！</b>　つかめなかったら30cm。落ちる前に指が動いたらやり直し。</p>
<p class="small" style="border-top:0.3mm solid #000;padding-top:0.8mm"><b>安全と公平</b>：定規は顔より下で持つ。人に向けない。ふり回さない。同じ種類の定規，同じ指の開き，同じすわり方で。声や動きで相手をだまさない。</p></div>
<div style="flex:none">${ruleFig()}</div></div></div>
<h2>ミッション1　自分の記録を集めよう（練習3回 → 本番10回）</h2>
<p>予想：わたしの中央値は ${blanks(14)} cm くらい。　←　予想がいちばん近い人が「予想王」！</p>
<table class="t"><tr><th style="width:22mm">回</th>${Array.from({ length: 10 }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr>
<tr><th>記録(cm)</th>${'<td style="height:10mm"></td>'.repeat(10)}</tr>
<tr><th>小さい順</th>${'<td style="height:10mm"></td>'.repeat(10)}</tr></table>
<div class="box" style="line-height:2.3">
<p>最小値 ${blanks(12)}　最大値 ${blanks(12)}　範囲（最大値－最小値）${blanks(12)}</p>
<p>平均値：合計 ${blanks(14)} ÷ 10 ＝ ${blanks(14)}　　中央値（5番目と6番目の平均）${blanks(14)}</p>
<p>第1四分位数（小さい順の3番目）${blanks(14)}　　第3四分位数（8番目）${blanks(14)}</p></div>
<p><b>箱ひげ図</b>をかこう（下の段には，ペアの記録をかいて，くらべる）。</p>
${numberLine([['自分', null], ['ペア', null]], 11)}
<h2>記録を「秒」に直すと？（下の表は，目安の値）</h2>
${secTable()}
<p class="small">落ちる物の式（長さ＝4.9×時間²，単位は m と秒）から計算した目安。空気のていこうや，指の動きは考えていない。</p>
<p>わたしの中央値は約 ${blanks(10)} 秒。　<b>発見</b>：5cm と 20cm は，長さが ${blanks(8)} 倍，時間は約 ${blanks(8)} 倍。</p>`;

const freqTable = (vals) => `<table class="t freq" style="font-size:8.8pt;line-height:1.15"><tr><th style="width:27mm">階級(cm)</th><th>正の字で数える</th><th style="width:13mm">度数</th><th style="width:19mm">累積度数</th></tr>
${CLASSES.map(([a, b], i) => `<tr><td style="height:5mm;padding:0 1mm">${a}以上 ${b}未満</td><td></td><td>${vals ? vals[i] : ''}</td><td>${vals ? sum(vals.slice(0, i + 1)) : ''}</td></tr>`).join('')}
<tr><th>合計</th><th></th><td>${vals ? sum(vals) : ''}</td><th>－</th></tr></table>`;

const p2 = `
<h2>ミッション2　チーム全員の記録（4人なら40回）を，まとめて見よう</h2>
<div class="row" style="gap:3mm"><div style="width:93mm">${freqTable()}</div><div style="flex:1">${histo()}<div class="small center">ヒストグラムをかこう</div></div></div>
<p>度数がいちばん多い階級：${blanks(30)}　　15cm 未満の割合：${blanks(20)} ％</p>
<h2>ミッション3　審判はきみだ！　優勝はどのチーム？</h2>
<table class="t" style="font-size:9pt;line-height:1.35"><tr><th style="width:22mm">チーム</th><th colspan="10">10回の記録（cm）</th></tr>${TEAMS.map(([n, d]) => `<tr><th>${n}</th>${d.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table>
<table class="t" style="font-size:9pt"><tr><th style="width:62mm">使う値（小さいほうが勝ち）</th><th>A</th><th>B</th><th>C</th><th style="width:22mm">優勝</th></tr>
${RULES.map(([n]) => `<tr><td class="l">${n}</td>${'<td style="height:6.4mm"></td>'.repeat(4)}</tr>`).join('')}</table>
<div class="box" style="line-height:1.9">わたしが審判なら，優勝は ${blanks(10)} チーム。使う値は ${blanks(32)}。<br>その値が公平だと思う理由：<br><div style="height:11mm;border-bottom:0.2mm dashed #777"></div>
ほかのチームが言いそうな「ずるい！」は？　${blanks(88)}</div>
<h2>ミッション4　決勝戦！（どのチームも合計20回。落とすのは相手チームの人）</h2>
<p>クラスの公式ルール：勝敗に使う値は ${blanks(30)}。同じだったら ${blanks(30)}。</p>
<table class="t" style="font-size:9pt"><tr><th rowspan="2" style="width:26mm">20回の記録</th>${'<td style="height:6.5mm"></td>'.repeat(10)}</tr><tr>${'<td style="height:6.5mm"></td>'.repeat(10)}</tr></table>
<p>自分のチームの値 ${blanks(20)}　　順位 ${blanks(12)} 位</p>
<div class="box">ふり返り：「いちばん速いチーム」を決めるには，${blanks(78)}</div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜6分', '安全の約束と，ルール。教師と生徒1人で実演（読む場所＝親指の上のふち，を必ず見せる）。'],
  ['6〜9分', 'ペアをつくり，練習3回ずつ。中央値の予想を書いてから本番へ。'],
  ['9〜20分', 'ミッション1。本番10回ずつ（交代）→ 小さい順 → 代表値・箱ひげ図。早いペアは秒の表へ。'],
  ['20〜23分', '秒の表と「発見」。予想王を1回聞いて盛り上げる。'],
  ['23〜30分', 'ミッション2。2ペアで4人チーム。読み上げる係と正の字の係を分ける。'],
  ['30〜37分', 'ミッション3（審判会議）。先に1人で決め，班で話し，全体で挙手。クラスの公式ルールを決める。'],
  ['37〜46分', 'ミッション4（決勝）。1人5回（3人班は7・7・6回）。相手チームと組んで落とし合う。'],
  ['46〜50分', '値を黒板に書いて順位発表 → ふり返り。'],
];
const t1 = () => { const ex = stats(EXAMPLE); return `
<div class="box"><b>ねらい</b>：自分で集めたデータを，度数分布表・代表値・四分位数・箱ひげ図に整理する。「どの値で比べるか」で結論が変わることを知り，目的に合った値を理由をつけて選ぶ（批判的に考える）。<br>
<b>準備</b>：30cm定規（ペアに1本。クラスで同じ種類だと公平），このプリント（両面1枚），電卓（あればよい）。対象は，箱ひげ図を学んだ中2以上。</div>
<h2>安全と公平（はじめに必ず言う）</h2>
<ul class="small"><li>定規は顔より下で持つ。先や角を人に向けない。割れた定規・金属の定規は使わない。落ちた定規をひろうときは，机の角に頭をぶつけない。</li>
<li>落とす人は「よーい」から1〜5秒の間で離す（毎回かえる）。まばたきを待つ・フェイントをするのは禁止。</li>
<li>0の目盛りが定規のはしより内側にある場合も，<b>0の目盛り</b>を指に合わせる。読みまちがいを防ぐため，読むのは2人で確かめる。</li></ul>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>つまずきと声かけ</h2>
<ul class="small"><li>中央値を，並べる前の5番目・6番目で求める →「先に小さい順に書き直した？」</li>
<li>第1四分位数を「全体の4分の1番目」と考える →「小さいほうの5個だけ見て，その真ん中は？」</li>
<li>平均値が中央値より大きく出る →「30cm が入っていない？　1つの大きな値は，どの値を動かす？」</li>
<li>箱ひげ図の箱の長さを「人数が多い」と読む →「左のひげ・箱の左半分・箱の右半分・右のひげに，だいたい4分の1ずつ。長い所は，ちらばっている」</li>
<li>累積度数・割合があやしい →「15cm未満は何回？　上の階級からたしていくと？」</li></ul>
<h2>盛り上げ方</h2>
<ul class="small"><li>「予想王」「安定王（範囲がいちばん小さい）」「一発王（最小値がいちばん小さい）」の3つの賞を作ると，全員にチャンスがある。</li>
<li>時間があれば，利き手と反対の手，または「かけ声ありとなし」で箱ひげ図を2本かいて比べる。</li>
<li>冬は手が冷たいと記録が落ちることがある。「条件をそろえる」話のきっかけにできる。</li></ul>
<h2>ミッション1の記入例（値は生徒ごとにちがう）</h2>
<p class="small">記録：${EXAMPLE.join('，')}　→　小さい順：${ex.s.join('，')}<br>
最小値 ${ex.min}，最大値 ${ex.max}，範囲 ${ex.range}，平均値 ${ex.sum}÷10＝${d1(ex.mean)}，中央値 (${ex.s[4]}＋${ex.s[5]})÷2＝${ex.med}，第1四分位数 ${ex.q1}，第3四分位数 ${ex.q3}，中央値は約 ${sec(ex.med)} 秒</p>
${numberLine([['例', ex]], 12)}
<p class="small"><b>発見の答え</b>：5cm（${sec(5)}秒）と 20cm（${sec(20)}秒）は，長さが<b>4倍</b>で時間は<b>約2倍</b>。長さは時間の2乗に比例する（中3で学ぶ y＝ax²）。だから「cm が半分」でも「時間は半分」ではない。</p>`; };

const t2 = () => {
  const all = TEAMS.flatMap(t => t[1]);
  return `
<h2>ミッション2の記入例（見本の3チーム30回を入れた場合）</h2>
<div class="row" style="gap:3mm;align-items:center"><div style="width:93mm">${freqTable(freq(all))}</div><div style="flex:1">${histo(freq(all))}</div></div>
<h2>ミッション3の答え</h2>
<table class="t" style="font-size:9pt"><tr><th style="width:52mm">使う値</th><th>A</th><th>B</th><th>C</th><th style="width:22mm">優勝</th></tr>
${RULES.map(([n, f]) => `<tr><td class="l">${n}</td>${TEAMS.map(([, d]) => `<td>${n === '平均値' ? d1(f(stats(d))) : f(stats(d))}</td>`).join('')}<td><b>${winner(f).join()}</b></td></tr>`).join('')}
<tr><td class="l">（参考）最高と最低を1つずつ除いた平均</td>${TEAMS.map(([, d]) => `<td>${d1(trimmed(d))}</td>`).join('')}<td><b>A</b></td></tr></table>
${numberLine(TEAMS.map(([n, d]) => [n, stats(d)]), 10)}
<p class="small"><b>理由の例</b>：A「中央値が最小。失敗1回に左右されず，ふだんの速さがわかる」／B「人の限界の速さを比べるなら最小値」／C「全部の回を使う平均値が公平。ばらつきも小さい」。<br>
<b>「ずるい！」の例</b>：平均値だと A は30cm の1回だけで不利。最小値だと B はまぐれ1回で勝てる。中央値だと失敗を何回かしても気づかれにくい。<br>
正解は1つではない。<b>決勝の前にルールを決める</b>ことと，<b>理由が目的に合っている</b>ことを評価する。同じだったら「2番目に使う値」で決める。</p>`;
};

module.exports = {
  id: 'data1', no: 25,
  title: '反応時間グランプリ',
  kind: 'データ', grade: '中2〜', prep: '30cm定規（ペアに1本）・鉛筆',
  lead: '落ちる定規をつかめ！　記録を分析して，審判のルールを決めて決勝戦',
  student: [p1, p2],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('data1: ' + m); };
    const s9 = stats([1, 2, 3, 4, 5, 6, 7, 8, 9]), s10 = stats([10, 1, 9, 2, 8, 3, 7, 4, 6, 5]);
    need(s9.med === 5 && s9.q1 === 2.5 && s9.q3 === 7.5, '四分位（奇数個）');
    need(s10.med === 5.5 && s10.q1 === s10.s[2] && s10.q3 === s10.s[7], '四分位（10個は3番目と8番目）');
    TEAMS.forEach(([n, d]) => need(d.length === 10 && d.every(v => Number.isInteger(v) && v > 0 && v <= 30), 'チーム' + n));
    const w = RULES.map(([, f]) => winner(f));
    w.forEach(x => need(x.length === 1, '優勝が同点'));
    need(new Set([w[0][0], w[1][0], w[2][0]]).size === 3, '平均・中央値・最小値で優勝がちがわない ' + w.join('/'));
    need(w.map(x => x[0]).join('') === 'CABC', '優勝が説明文と合わない ' + w.join('/'));
    const tr = TEAMS.map(([, d]) => trimmed(d)); need(tr[0] < tr[1] && tr[0] < tr[2], '除いた平均');
    /* 秒の表：式に戻すと長さになる。発見（4倍の長さで2倍の時間） */
    for (let c = 1; c <= 30; c++) need(Math.abs(0.5 * G * seconds(c) ** 2 * 100 - c) < 1e-9, '秒の式');
    need(Math.abs(seconds(20) / seconds(5) - 2) < 1e-12, '2倍');
    need(sec(5) === '0.10' && sec(20) === '0.20', '表の丸め');
    need(sum(freq(TEAMS.flatMap(t => t[1]))) === 30, '度数の合計');
    need(Math.max(...freq(TEAMS.flatMap(t => t[1]))) <= 28, 'ヒストグラムの枠');
  },
};
