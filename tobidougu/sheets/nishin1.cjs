/* 2進法の数当てカードと点字メッセージ。カード・点の図・暗号は，下の点字の表と式から作る。 */
const L = require('../lib.cjs');
const { svg, line, rect, circle, text } = L;

const W = [1, 2, 4, 8, 16]; /* カードの「おもり」 */
const bits = (n, len) => Array.from({ length: len }, (_, i) => (n >> i) & 1);
const cardNums = w => Array.from({ length: 31 }, (_, i) => i + 1).filter(n => n & w);

/* ───── 日本の点字：番号は 左の列が上から1,2,3，右の列が上から4,5,6 ───── */
const VOWEL = { あ: [1], い: [1, 2], う: [1, 4], え: [1, 2, 4], お: [2, 4] };
const CONS = [['', []], ['か', [6]], ['さ', [5, 6]], ['た', [3, 5]], ['な', [3]], ['は', [3, 6]], ['ま', [3, 5, 6]], ['ら', [5]]];
const ROWS = { あ: 'あいうえお', か: 'かきくけこ', さ: 'さしすせそ', た: 'たちつてと', な: 'なにぬねの', は: 'はひふへほ', ま: 'まみむめも', ら: 'らりるれろ' };
const BR = {};
CONS.forEach(([c, d]) => { const chars = ROWS[c || 'あ']; [...'あいうえお'].forEach((v, i) => BR[chars[i]] = [...VOWEL[v], ...d].sort()); });
Object.assign(BR, { や: [3, 4], ゆ: [3, 4, 6], よ: [3, 4, 5], わ: [3], を: [3, 5], ん: [3, 5, 6], 'っ': [2], 'ー': [2, 5], '゛': [5], '゜': [6] });
/* 点の番号 d のおもりは 2^(d-1) */
const num = ch => BR[ch].reduce((s, d) => s + 2 ** (d - 1), 0);
const unify = s => [...s.normalize('NFD')].map(c => c === '\u3099' ? '゛' : c === '\u309a' ? '゜' : c);
/* 点字は「゛」を前に打つ */
const cells = s => { const out = []; for (const c of unify(s)) { if (c === '゛' || c === '゜') out.splice(out.length - 1, 0, c); else out.push(c); } return out; };
const MSG = 'すうがくはたのしい';
const MSG2 = 'がんばれ';
const consNum = c => num(ROWS[c][0]) - num('あ');

/* ───── 図 ───── */
const cell = (n, x, y, sp = 3.6, r = 1.25) => { let s = rect(x, y, sp + r * 4, sp * 2 + r * 4, 'rx="1" stroke-width="0.25"'); for (let d = 1; d <= 6; d++) { const cx = x + r * 2 + (d > 3 ? sp : 0), cy = y + r * 2 + ((d - 1) % 3) * sp; s += circle(cx, cy, r, (n >> (d - 1)) & 1 ? 'fill="#000" stroke="none"' : 'stroke="#999" stroke-width="0.2"'); } return s; };
const cellSvg = (n, sp = 3.6, r = 1.25) => svg(sp + r * 4 + 0.4, sp * 2 + r * 4 + 0.4, cell(n, 0.2, 0.2, sp, r));
const blanks = w => `（<span style="display:inline-block;width:${w}mm"></span>）`;

/* 点の番号と重さ */
const keyFig = () => { let s = ''; const sp = 9, r = 3.4, x0 = 16, y0 = 5; s += rect(x0 - 5, y0 - 4.5, sp + 10, sp * 2 + 9, 'rx="2"'); for (let d = 1; d <= 6; d++) { const x = x0 + (d > 3 ? sp : 0), y = y0 + ((d - 1) % 3) * sp; s += circle(x, y, r, 'fill="#fff" stroke-width="0.4"') + text(x, y, 2 ** (d - 1), 3.6, 'font-weight="bold"') + text(d > 3 ? x0 + sp + 9 : x0 - 9, y, `点${d}`, 2.8); } return svg(2 * x0 + sp, 27, s); };

/* 五十音の点字の表（列＝行，行＝段） */
const chart = () => {
  const cols = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];
  const extra = { や: ['や', null, 'ゆ', null, 'よ'], わ: ['わ', null, null, null, 'を'] };
  const cw = 18.4, ch = 14.4; let s = '';
  cols.forEach((c, i) => {
    const list = extra[c] || [...ROWS[c]];
    list.forEach((k, j) => { if (!k) return; const x = i * cw, y = j * ch; s += text(x + 5, y + 7.2, k, 4.4, 'font-weight="bold"') + cell(num(k), x + 8.6, y + 0.8, 3.3, 1.15); });
    if (i) s += line(i * cw, 0, i * cw, 5 * ch, 'stroke="#bbb" stroke-width="0.2"');
  });
  const y = 5 * ch + 1.5;
  [['ん', 'ん'], ['っ', 'っ'], ['ー', 'のばす'], ['゛', '゛（前に打つ）'], ['゜', '゜（前に打つ）']].forEach(([k, label], i) => { const x = i * 37; s += text(x + 10, y + 6.4, label, 3.6, 'font-weight="bold"') + cell(num(k), x + 23, y, 3.3, 1.15); });
  return svg(cols.length * cw, y + 13, s);
};

/* ───── 生徒用 ───── */
const ruleFig = () => {
  const card = (x, first) => rect(x, 4, 17, 20, 'rx="1.5" fill="#fff" stroke-width="0.5"') + text(x + 4.5, 8.5, first, 4.6, 'font-weight="bold"') + cardNums(first).slice(1, 4).map((v, i) => text(x + [12, 4.5, 12][i], [8.5, 14.5, 14.5][i], v, 3.4)).join('') + text(x + 8.5, 20, '⋮', 3.4);
  return svg(58, 33, card(1, 1) + card(20, 4) + card(39, 8) + text(29, 28.8, '1＋4＋8＝13', 4.6, 'font-weight="bold"'));
};
const rowsM1 = [5, 13, 22, 31];
const binRows = [[0, 1, 0, 1, 1], [1, 1, 1, 0, 0]]; /* 16,8,4,2,1 の順 */
const fromBin = a => a.reduce((s, b, i) => s + b * W[4 - i], 0);
const m1Table = ans => `<table class="t" style="font-size:10pt;line-height:1.35"><tr><th style="width:18mm">数</th>${[...W].reverse().map(w => `<th style="width:17mm">${w}</th>`).join('')}<th>たし算の式</th><th style="width:34mm">2進法で書くと</th></tr>
<tr><td>13<span class="small">（例）</span></td>${bits(13, 5).reverse().map(b => `<td>${b ? '●' : '×'}</td>`).join('')}<td>8＋4＋1</td><td>1101</td></tr>
${rowsM1.filter(n => n !== 13).concat([17]).map(n => `<tr><td style="height:6.6mm">${n}</td>${bits(n, 5).reverse().map(b => `<td>${ans ? (b ? '●' : '×') : ''}</td>`).join('')}<td>${ans ? W.filter(w => n & w).reverse().join('＋') : ''}</td><td>${ans ? n.toString(2) : ''}</td></tr>`).join('')}
${binRows.map(a => { const n = fromBin(a); return `<tr><td style="height:6.6mm">${ans ? n : ''}</td>${a.map(b => `<td>${b ? '●' : '×'}</td>`).join('')}<td>${ans ? W.filter(w => n & w).reverse().join('＋') : ''}</td><td>${ans ? n.toString(2) : ''}</td></tr>`; }).join('')}</table>`;

const p1 = `
<div class="rule" style="padding:1.5mm 3mm"><div class="row" style="align-items:center">
<div class="col" style="gap:0.5mm;font-size:9.8pt">
<h3 style="margin:0">ルール（30秒）　心の中の数を当てる！</h3>
<p>● 客は 1〜31 の数を1つ思う（紙のすみに書いて，かくす）。</p>
<p>● マジシャンは5枚のカードを1枚ずつ見せて「ある？」</p>
<p>● 「ある」と言われたカードの<b>左上の数をたす</b>。それが客の数！</p>
<p class="small">（例）客が 13 →「ある」は左上が 1，4，8 のカード。</p></div>
<div style="flex:none">${ruleFig()}</div></div></div>
<h2>ミッション1　おもり 1，2，4，8，16 で数を作れ（各1個まで）</h2>
<p class="small">使うおもりに●，使わないおもりに×。使う＝1，使わない＝0 と大きい順にならべたのが<b>2進法</b>（左はしの0は書かない）。</p>
${m1Table(false)}
<p>1〜31 のどの数も作れる？（はい・いいえ）　同じ数を2通りで作れる？（はい・いいえ）</p>
<h2>ミッション2　マジックカードを作れ（→ 3ページ目。2人で確かめて切り取る）</h2>
<h2>ミッション3　マジックをやってみる → タネを説明せよ</h2>
<p>交代で2回ずつやろう。① 「8」のカードには，どんな数が書いてある？　${blanks(40)}</p>
<div class="box"><b>タネ</b>：左上の数をたすと客の数になるのはなぜ？（言葉と式で）<div class="write" style="height:17mm;margin-top:1mm"></div></div>
<p>② <b>本気</b>：6枚目（左上32）を作ると，1〜${blanks(12)} を当てられる。<i>n</i> 枚なら1〜${blanks(30)}。</p>
<h2>ミッション4　数当て対戦（はい・いいえの質問で当てる）</h2>
<p class="small">1人が1〜31の数を紙に書いて，かくす。もう1人は「はい・いいえ」で答えられる質問をして当てる。当てる側の<b>質問の回数</b>を数える（「答えは○！」の宣言は回数に入れない。はずれたら＋3回）。2回ずつやって，合計が少ないほうが勝ち（同じなら引き分け）。</p>
<table class="t" style="font-size:9pt;line-height:1.3"><tr><th style="width:26mm">回</th><th>自分の質問の回数①</th><th>②</th><th>合計</th><th>相手の合計</th></tr><tr><td>記録</td>${'<td style="height:7mm"></td>'.repeat(4)}</tr></table>
<div class="box"><b>必勝法</b>：どんな数でも，5回の質問でかならず当てる聞き方を書こう。<div class="write" style="height:14mm;margin-top:1mm"></div></div>`;

const msgCells = cells(MSG);
const p2 = `
<h2>ミッション5　点字メッセージを解読せよ</h2>
<div class="row" style="align-items:center;gap:3mm"><div style="flex:none">${keyFig()}</div>
<div class="col" style="font-size:9.6pt;gap:0.5mm"><p>点字は，6つの点の「打つ・打たない」で文字を表す。左の図の数をおもりにすると，<b>1文字＝1つの数</b>になる。</p>
<p class="small">（例）9＝1＋8 → 点1と点4 → 下の表で「う」。</p></div></div>
${chart()}
<p><b>暗号</b>：点を黒くぬって，文字になおそう（「゛」は前の1マスに打ってある）。</p>
<div style="display:flex;justify-content:space-between">${msgCells.map(c => `<div style="text-align:center;font-size:10pt">${svg(13, 17, cell(0, 0.3, 0.3, 4.4, 1.6))}<div style="font-weight:bold">${num(c)}</div><div style="border:0.3mm solid #000;width:12mm;height:10mm;margin:0 auto"></div></div>`).join('')}</div>
<p>メッセージ：${blanks(70)}</p>
<p>③ <b>きまりを見つけろ</b>：数は，同じ段の母音（あ行）より いくつ大きい？<br>　　か行 ${blanks(16)}　さ行 ${blanks(16)}　ま行 ${blanks(16)}</p>
<p>④ 自分の秘密の言葉（5文字まで）を数の暗号にして，となりの人に解かせよう。<br>　　暗号：${blanks(140)}</p>
<div class="box">ふり返り：2進法を使うと，${blanks(110)}</div>`;

/* ───── 切り取りカード（空欄） ───── */
const cardBox = (w, filled) => { const nums = cardNums(w); return `<div style="border:0.5mm solid #000;border-radius:2mm;padding:2mm;height:80mm"><table class="t" style="table-layout:fixed">${[0, 1, 2, 3].map(r => `<tr>${[0, 1, 2, 3].map(c => { const k = r * 4 + c; return `<td style="height:17mm;font-size:17pt;padding:0;font-weight:${k ? 'normal' : 'bold'}">${filled || k === 0 ? nums[k] : ''}</td>`; }).join('')}</tr>`).join('')}</table></div>`; };
const p3 = `
<p style="font-size:10pt"><b>ミッション2</b>：左上の数のおもりを<b>使う</b>数（1〜31）を，小さい順に全部書こう。どのカードも16個。書けたら太いわくで切る。</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:3mm">${W.map(w => cardBox(w, false)).join('')}
<div class="box" style="height:80mm;font-size:10pt;line-height:1.8"><b>カードのチェック</b><br>・左上の数がちがう5枚になった？<br>・どのカードも16個？<br>・31は ${blanks(8)} 枚のカードにある。<br>　（ミッション1で考えよう）<br>・となりの人と1か所ずつ見せ合う。<br><br><b>マジシャンのコツ</b><br>カードを見せる順番は自由。<br>左上の数だけ暗算でたす。</div></div>`;

/* ───── 先生用 ───── */
const flow = [
  ['0〜4分', '先生がマジシャン。下の完成カードを大きく写すか切って見せ，3人の数を当てる。'],
  ['4〜10分', 'ミッション1。「2進法」という言葉はここで出す。'],
  ['10〜19分', 'ミッション2（3ページ目）。早い人は1枚ずつ順に，遅いペアは2人で分担。'],
  ['19〜26分', 'ミッション3。やってから，タネを言葉にする。'],
  ['26〜33分', 'ミッション4。数当て対戦。必勝法を言葉にする。'],
  ['33〜46分', 'ミッション5（裏面）。最初に9→「う」を全員で。③は表を見て母音との差を見つける。'],
  ['46〜50分', '暗号のこうかん（④）とふり返り。'],
];
const t1 = `
<div class="box"><b>ねらい</b>：数を 1，2，4，8，16 の和で表すと，表し方がただ1通りになることを使う（2進法の考え方，2の累乗）。「点を打つ・打たない」の2通りが6個で 2⁶＝64通りになること，和と差で母音と子音の関係をとらえる。<br>
<b>準備</b>：このプリント（両面1枚＋3ページ目のカード台紙），はさみ。2進法は中学の数学の必修ではないので，この回の中で説明する。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>${flow.map(([a, b]) => `<tr><td>${a}</td><td class="l">${b}</td></tr>`).join('')}</table>
<h2>完成した5枚のカード（切って演示用に）</h2>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:1.5mm">${W.map(w => `<table class="t" style="font-size:9pt;table-layout:fixed;border:0.6mm solid #000">${[0, 1, 2, 3].map(r => `<tr>${[0, 1, 2, 3].map(c => `<td style="padding:0;height:7mm;font-weight:${r || c ? 'normal' : 'bold'}">${cardNums(w)[r * 4 + c]}</td>`).join('')}</tr>`).join('')}</table>`).join('')}</div>
<h2>答え（ミッション1・3）</h2>
${m1Table(true)}
<p>1〜31 はどれも作れる（はい）。2通りでは作れない（いいえ）。</p>
<ul><li>① 8のカードは，おもり8を使う数（8〜15と24〜31）。</li>
<li>タネ：どの数もおもりの和として<b>ただ1通り</b>に表せる。「ある」カードは，使ったおもりのカードだから，左上の数（おもり）をたすと元の数になる。</li>
<li>② 6枚なら <b>63</b>。n枚なら <b>2ⁿ−1</b>。（1＋2＋4＋…＝2ⁿ−1）　31は ${W.length} 枚のカードにある。</li></ul>`;

const t2 = `
<h2>ミッション5の答え</h2>
<p><b>${MSG}</b>（数学は楽しい）。「が」は，「゛」(${num('゛')})と「か」(${num('か')})の2マス。</p>
<div style="display:flex;justify-content:space-between">${msgCells.map(c => `<div style="text-align:center;font-size:10pt">${cellSvg(num(c), 4.4, 1.6)}<div><b>${num(c)}</b></div><div>${c}</div></div>`).join('')}</div>
<p>③ か行は <b>${consNum('か')}</b>（点6），さ行は <b>${consNum('さ')}</b>（点5・6），ま行は <b>${consNum('ま')}</b>（点3・5・6）大きい。ほかも，た行 ${consNum('た')}，な行 ${consNum('な')}，は行 ${consNum('は')}，ら行 ${consNum('ら')}。（子音が点を足す形。や行・わ行・ん はちがう形。）</p>
<p>④ 自由。解けないときは表で「文字→点→数」をもう一度。となりの人の暗号は，数→点→表の順で解く。予備の暗号例「${cells(MSG2).map(num).join('，')}」→ <b>${MSG2}</b>。</p>
<h2>ミッション4の必勝法</h2>
<p>「16より大きい？」のように，残りの候補が<b>半分</b>になる質問をする。候補は 31→16→8→4→2→1 で5回。または5枚のカードで「このカードにある？」を聞くのも同じ。どんな聞き方でも4回では足りない：答えの出方は 2⁴＝16通りで，31通りの数を区別できないから。</p>
<h2>つまずきと声かけ</h2>
<ul><li>おもりを同じものを2回使う →「1つのおもりは1個だけだよ」。</li>
<li>2進法の 1101 を「せんひゃくいち」と読む →「いちいちぜろいち」と読む。1＋4＋8＝13。</li>
<li>カードの数を飛ばす → 左上の数ごとに，続けて書く個数と飛ばす個数が同じ（8のカードなら，8個書いて8個飛ばす）。</li>
<li>点の番号を左右まちがえる → 左の列が上から1，2，3，右の列が上から4，5，6。</li></ul>
<h2>盛り上げ方</h2>
<ul><li>班で「31の数当て」の早当てリレー。教室の列を使って，5人が各おもり役になり，立つ・座るで数を表す。</li></ul>`;

module.exports = {
  id: 'nishin1', no: 43, title: '2進法の数当てと点字メッセージ', kind: '数と式', grade: '中1〜', prep: 'はさみ・鉛筆',
  lead: '5枚のカードで心を読む。点字も2進法の仲間',
  student: [p1, p2, p3],
  teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    /* 0〜31 はおもりの部分和でちょうど1通り */
    const sums = []; for (let m = 0; m < 32; m++) sums.push(W.filter((_, i) => m & (1 << i)).reduce((a, b) => a + b, 0));
    ok(sums.sort((a, b) => a - b).every((v, i) => v === i), '表し方');
    for (let n = 1; n <= 31; n++) ok(W.filter(w => cardNums(w).includes(n)).reduce((a, b) => a + b, 0) === n, 'マジック ' + n);
    ok(W.every(w => cardNums(w).length === 16 && cardNums(w)[0] === w), 'カード');
    ok(cardNums(8).join() === [...Array(8).keys()].map(i => i + 8).concat([...Array(8).keys()].map(i => i + 24)).join(), '8のカード');
    ok(W.length === 5 && 31 === 2 ** 5 - 1, '31');
    /* 点字は全部ちがう点の形 */
    const all = Object.keys(BR); ok(new Set(all.map(num)).size === all.length, '点字の重なり ' + all.length);
    for (const c of 'かさたなはまら') for (let i = 0; i < 5; i++) ok(num(ROWS[c][i]) - num('あいうえお'[i]) === consNum(c), 'きまり ' + c);
    ok(consNum('か') === 32 && consNum('さ') === 48 && consNum('ま') === 52, 'きまりの数');
    const back = n => all.find(k => num(k) === n);
    ok(cells(MSG).map(c => back(num(c))).join('') === cells(MSG).join(''), '復号');
    ok(cells(MSG).join('') === 'すう゛かくはたのしい' && cells(MSG2).join('') === '゛かん゛はれ', '濁点の位置');
    ok(num('う') === 9, '例の う');
    /* 4回のはい・いいえでは31個を区別できない */
    ok(2 ** 4 < 31 && 31 <= 2 ** 5, '質問の回数');
  },
};
