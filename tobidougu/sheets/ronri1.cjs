/* 論理 no.45：うそつき村の取り調べ（中1〜） */
const L = require('../lib.cjs');

/* ---------- データ（本文と verify で共通） ----------
   人は 0,1,2…＝A,B,C…。発言 ['種類', …]。null は「何も言わない」。 */
const NM = 'ABCDEF';
const [A, B, C, D, E] = [0, 1, 2, 3, 4];
const EX = { n: 2, say: [['L', B], ['bothH', A, B]], ans: '○×' };
const P = [
  { n: 2, star: 1, say: [['bothL', A, B], null], ans: '×○' },
  { n: 2, star: 1, say: [['H', B], ['diff', A, B]], ans: '××' },
  { n: 2, star: 1, say: [['nL', 1], ['L', A]], ans: '○×' },
  { n: 3, star: 2, say: [['L', B], ['L', C], ['bothL', A, B]], ans: '×○×' },
  { n: 3, star: 2, say: [['L', C], ['diff', A, C], ['nL', 2]], ans: '○○×' },
  { n: 3, star: 2, say: [['diff', B, C], ['L', A], ['L', A]], ans: '×○○' },
  { n: 4, star: 3, crime: true, honest: 1, say: [['cul', B], ['cul', D], ['nc', C], ['L', B]], ans: '×××○', who: C },
  { n: 4, star: 3, crime: true, honest: 2, say: [['diff', C, D], ['nc', C], ['L', B], ['cul', C]], ans: '××○○', who: C },
  { n: 5, star: 4, say: [['same', B, D], ['L', E], ['L', D], ['diff', B, E], ['geL', 2]], ans: '×××○○' },
  { n: 5, star: 5, crime: true, honest: 2, say: [['nc', C], ['L', C], ['cul', B], ['L', E], ['H', B]], ans: '×○××○', who: C },
];
const ROUND = [3, 4, 5, 6];                         // 丸テーブルの人数

/* ---------- 解く（全部の場合を調べる） ---------- */
function truth([t, a, b], h, c) {
  const liars = h.filter(x => !x).length;
  return { H: () => h[a], L: () => !h[a], same: () => h[a] === h[b], diff: () => h[a] !== h[b], nL: () => liars === a, geL: () => liars >= a,
    bothL: () => !h[a] && !h[b], bothH: () => h[a] && h[b], cul: () => c === a, nc: () => c !== a }[t]();
}
function solve({ n, say, crime, honest }) {
  const out = [];
  for (let m = 0; m < 1 << n; m++) {
    const h = [...Array(n).keys()].map(i => !!(m >> i & 1));
    if (honest !== undefined && h.filter(x => x).length !== honest) continue;
    for (let c = crime ? 0 : -1; c < (crime ? n : 0); c++)
      if (say.every((s, i) => !s || truth(s, h, c) === h[i])) out.push({ ans: h.map(x => (x ? '○' : '×')).join(''), who: c });
  }
  return out;
}

/* ---------- 文にする ---------- */
function words(s, me) {
  const N = i => (i === me ? 'わたし' : NM[i]);
  const [t, a, b] = s || [];
  const pair = (x, y) => (x === me ? ['わたし', NM[y]] : y === me ? ['わたし', NM[x]] : [NM[x], NM[y]]);
  if (!s) return null;
  if (t === 'H') return `${N(a)}は正直者だ`;
  if (t === 'L') return `${N(a)}はうそつきだ`;
  if (t === 'same') { const [x, y] = pair(a, b); return `${x}と${y}は同じ種類だ`; }
  if (t === 'diff') { const [x, y] = pair(a, b); return `${x}と${y}は種類がちがう`; }
  if (t === 'nL') return `この中のうそつきは，ちょうど${a}人だ`;
  if (t === 'geL') return `この中に，うそつきは${a}人以上いる`;
  if (t === 'bothL') { const [x, y] = pair(a, b); return `${x}も${y}も，うそつきだ`; }
  if (t === 'bothH') return `わたしたちは2人とも正直者だ`;
  if (t === 'cul') return `犯人は${N(a)}だ`;
  if (t === 'nc') return `${N(a)}は犯人ではない`;
}
const says = p => p.say.map((s, i) => `<div style="display:flex;gap:1mm;line-height:1.45"><b style="width:4.5mm">${NM[i]}</b><span style="flex:1">${s ? `「${words(s, i)}」` : '（だまっている）'}</span></div>`).join('');
const stars = n => '★'.repeat(n);
const ansRow = p => `<div style="display:flex;justify-content:space-between;margin-top:auto;font-size:11pt;line-height:2">${[...Array(p.n).keys()].map(i => `<span>${NM[i]}（<span style="display:inline-block;width:${p.n > 4 ? 6.5 : 8}mm"></span>）</span>`).join('')}</div>`;
const caseBox = (k, { memo = 10, extra = '' } = {}) => {
  const p = P[k];
  return `<div class="box" style="flex:1;display:flex;flex-direction:column;gap:0.6mm;padding:1.5mm 2.2mm"><b>事件${k + 1}　<span style="font-size:9pt">${stars(p.star)}</span></b>${extra}${says(p)}<div style="height:${memo}mm;border-bottom:0.2mm dashed #999"></div>${p.crime ? '<p style="line-height:2">犯人は（　　　）</p>' : ''}${ansRow(p)}</div>`;
};
const crimeNote = p => `<p class="small" style="background:#eee;padding:0 1mm">犯人は1人。正直者は<b>ちょうど${p.honest}人</b>。</p>`;

/* ---------- 図 ---------- */
function face(x, y, liarMark) {
  let g = L.circle(x, y, 6, 'fill="#fff" stroke-width="0.5"') + L.circle(x - 2.2, y - 1.2, 0.7, 'fill="#000"') + L.circle(x + 2.2, y - 1.2, 0.7, 'fill="#000"');
  g += `<path d="M ${x - 2.5} ${y + 2} Q ${x} ${y + 3.8} ${x + 2.5} ${y + 2}" fill="none" stroke="#000" stroke-width="0.5"/>`;
  return g + (liarMark ? L.text(x + 7, y - 5, liarMark, 4.5, 'font-weight="bold"') : '');
}
const village = () => {
  let g = face(9, 9, '○') + L.text(9, 19, '正直者', 3.3, 'font-weight="bold"') + L.text(9, 23.5, 'いつも本当', 2.9);
  g += face(33, 9, '×') + L.text(33, 19, 'うそつき', 3.3, 'font-weight="bold"') + L.text(33, 23.5, 'いつもうそ', 2.9);
  return L.svg(44, 26, g);
};
/* 丸テーブル。n人がすわり，右どなりを指す */
function table(n, r = 11) {
  const W = 2 * r + 10, c = W / 2; let g = L.circle(c, c, r - 3, 'fill="#eee"');
  const at = (i, rr) => [c + rr * Math.sin(2 * Math.PI * i / n), c - rr * Math.cos(2 * Math.PI * i / n)];
  for (let i = 0; i < n; i++) { const [x, y] = at(i, r); g += L.circle(x, y, 3.1, 'fill="#fff" stroke-width="0.4"') + L.text(x, y, NM[i], 3.2, 'font-weight="bold"'); }
  return L.svg(W, W, g + L.text(c, c, n + '人', 3.6));
}

/* ---------- 生徒用 ---------- */
const exTable = `<table class="t" style="width:100%"><tr><th style="width:52mm">もしも…と仮定する</th><th>Aの「Bはうそつき」</th><th>Bの「2人とも正直者」</th><th style="width:16mm">結果</th></tr>
<tr><td class="l">① Bは正直者（○）と仮定</td><td colspan="2">Bの言う通りなら A も○。でも A は「Bはうそつき」と言う</td><td><b>おかしい</b></td></tr>
<tr><td class="l">② Bはうそつき（×）と仮定</td><td>本当 → Aは○</td><td>うそ → Bは×で合う</td><td><b>合う！</b></td></tr></table>`;
const s1 = `
<div class="rule"><h3>ルール　この村の人は，「正直者」か「うそつき」のどちらかです</h3>
<div class="row" style="align-items:center"><div>${village()}</div><div class="col" style="gap:0.5mm"><p><b>正直者</b>の言うことは，<b>全部本当</b>。<b>うそつき</b>の言うことは，<b>全部うそ</b>。</p><p>発言を手がかりに，一人一人の正体をつきとめよう。（　）に，正直者なら <b>○</b>，うそつきなら <b>×</b> を書く。</p><p class="small"><b>班で捜査</b>：★の数が点。答えは事件ごとに<b>1回だけ</b>先生に出す。全員正しく，理由も言えたら点，1つでもちがえば0点。</p></div></div>
<p style="margin-top:1mm"><b>例</b>　A「Bはうそつきだ」　B「わたしたちは2人とも正直者だ」 → 答えは <b>A ○，B ×</b></p>${exTable}</div>
<h2>ミッション①　まずは2人（見習い刑事）</h2>
<div class="row" style="align-items:stretch;gap:2.5mm">${caseBox(0, { memo: 17 })}${caseBox(1, { memo: 17 })}${caseBox(2, { memo: 17 })}</div>
<h2>ミッション②　3人になった（刑事）</h2>
<div class="row" style="align-items:stretch;gap:2.5mm">${caseBox(3, { memo: 24 })}${caseBox(4, { memo: 24 })}${caseBox(5, { memo: 24 })}</div>
<div class="box"><b>村のきまりを見つけた！</b>　事件を解いて気づいたことを書こう。
<p style="line-height:2.3">① Aが「Bは正直者だ」と言ったら，AとBは（　　　　　　　）種類。<br>② Aが「Bはうそつきだ」と言ったら，AとBは（　　　　　　　）種類。<br>③ この村のだれも，絶対に言えないセリフは「　　　　　　　　　　　　　　　」。</p></div>`;

const makeRows = [...Array(8).keys()].map(m => { const h = [4, 2, 1].map(b => (m & b ? '×' : '○')); return `<tr style="height:5.8mm"><td>${h[0]}</td><td>${h[1]}</td><td>${h[2]}</td><td></td><td></td><td></td><td></td></tr>`; }).join('');
const s2 = `
<h2>ミッション③　犯人をさがせ（名刑事）</h2>
<div class="row" style="align-items:stretch">${caseBox(6, { memo: 42, extra: crimeNote(P[6]) })}${caseBox(7, { memo: 42, extra: crimeNote(P[7]) })}</div>
<h2>ミッション④　本気の事件（5人）</h2>
<div class="row" style="align-items:stretch">${caseBox(8, { memo: 58 })}${caseBox(9, { memo: 52, extra: crimeNote(P[9]) })}</div>
`;
const s3 = `
<h2>ミッション⑤　★★★★ 丸テーブルのなぞ</h2>
<p>丸テーブルの全員が「<b>右どなりはうそつきだ</b>」と言った。こんなことは，ある？ ない？ 人数ごとに調べて○をつけよう。</p>
<div class="row" style="justify-content:space-around">${ROUND.map(n => `<div class="center">${table(n, 10)}<p>ある・ない</p></div>`).join('')}</div>
<p>「ある」人数の<b>きまり</b>と，その理由：</p><div class="write" style="height:12mm"></div>
<h2>ミッション⑥　事件を作って，となりの班にちょうせん</h2>
<p>3人の事件を作ろう。発言は，下のカードの形から選ぶ（○，□には A・B・C を入れる）。</p>
<p class="box small">ア「○は正直者だ」　イ「○はうそつきだ」　ウ「○と□は同じ種類だ」　エ「○と□は種類がちがう」　オ「この中のうそつきは，ちょうど○人だ」</p>
<p style="line-height:2.2">A「　　　　　　　　　　　　　　　　　　」　　B「　　　　　　　　　　　　　　　　　　」<br>C「　　　　　　　　　　　　　　　　　　」</p>
<p><b>チェック表</b>　正直者の発言が本当，うそつきの発言がうそなら「合う」。全部合う行が<b>1行だけ</b>なら完成！　0行や2行以上なら，発言を直す。</p>
<table class="t"><tr><th style="width:14mm">A</th><th style="width:14mm">B</th><th style="width:14mm">C</th><th>Aは合う？</th><th>Bは合う？</th><th>Cは合う？</th><th>全部合う</th></tr>${makeRows}</table>
<div class="box"><p><b>ちょうせん！</b>　発言の3行だけを別の紙に写して，となりの班にわたす（チェック表は見せない）。</p><ul class="small"><li>答えが1通りの事件なら，作った班に2点。相手が正しく解けたら，相手の班に3点。</li><li>相手が「答えが0通りか2通り以上だ」と正しく見やぶっても，相手に3点。</li></ul><p style="line-height:2.3">わたしたちが解いた（　　）班の事件の答え　A（　　）　B（　　）　C（　　）</p></div>
<p>ふり返り（解くコツをひとことで）：</p><div class="write" style="height:8mm"></div>`;

/* ---------- 先生用 ---------- */
const nameAns = k => { const p = P[k]; return [...p.ans].map((c, i) => NM[i] + c).join(' ') + (p.crime ? `　<b>犯人 ${NM[p.who]}</b>` : ''); };
const WHY = [
  'Aが正直者なら「2人ともうそつき」が本当になり，おかしい。だからAは×。発言はうそなので，2人ともうそつきではない→Bは○。',
  'Aが○なら，Bも○。するとBの「種類がちがう」がうそになり，おかしい。Aは×。「Bは正直者」はうそだからBも×。Bの発言もうそで合う。',
  'Bが「Aはうそつき」と言うので，AとBは種類がちがう。だからうそつきはちょうど1人で，Aの発言は本当。A○，B×。',
  '①②のきまりから，AとB，BとCは種類がちがう。だからAとCは同じ。Cが○なら「AもBもうそつき」でAも×となり，おかしい。C×，A×，B○。',
  'AとCはちがう種類（Aの発言）。だからBの発言は本当でB○。Aが×だと，Cは○でうそつきは1人。Cの「2人」はうそになり，おかしい。A○，B○，C×。',
  'BとCは同じ発言なので同じ種類。だからAの「ちがう」はうそでA×。「Aはうそつき」は本当なのでB○，C○。',
  'Dは「Bはうそつき」と言うので，BとDは種類がちがう。どちらか1人が正直者で，正直者は1人だけだからAとCは×。Cの「わたしは犯人ではない」はうそ→犯人はC。すると「犯人はD」はうそでB×，D○。',
  'BとDは反対→種類がちがう。CはBを「うそつき」→BとCもちがう。CとDは同じなのでAはうそ（A×）。正直者2人は C と D。Dの発言から犯人はC。',
  'BがEを「うそつき」→B，Eはちがう。だからDは正直者。CはDを「うそつき」→C×。AとBは同じになる（Dが○だから）。B○だとE×，うそつきはCとEの2人でEの発言が本当になり，おかしい。よってB×，A×，E○。',
  'EとBは同じ種類，DはEと反対，CはBと反対。BとEが○なら，正直者はその2人でAは×。Aの発言がうそ→犯人はC。（Cの「犯人はB」はうそで合う。）BとEが×なら，C，Dが○でAは×，犯人はCのはずだが，Cの「犯人はB」が本当にならず，おかしい。',
];
const ansRows = (a, b) => P.slice(a, b).map((p, j) => `<tr><td>${a + j + 1}</td><td style="white-space:nowrap">${nameAns(a + j)}</td><td class="l">${WHY[a + j]}</td></tr>`).join('');
const ansTable = (a, b) => `<table class="t"><tr><th style="width:9mm">事件</th><th style="width:46mm">答え</th><th>考え方の例</th></tr>${ansRows(a, b)}</table>`;
const t1 = `
<div class="box"><b>ねらい</b>　「仮定して，つじつまが合うかを調べる」（背理法の芽）と，「全部の場合を表で調べて，1通りに決まることを確かめる」力。「同じ／ちがう」の関係は，正の数・負の数の符号のきまり（かけ算）と同じ形で，中2の証明の入り口にもなる。<br><b>準備</b>　生徒用（3ページ。3ページ目は⑤⑥），鉛筆，事件をわたすための小さい紙（班に1枚）。黒板に班の点数表。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:18mm">時間</th><th>すること</th><th style="width:66mm">先生の声</th></tr>
<tr><td>0〜5分</td><td class="l">ルールと例。②の仮定「Bが×」を全員で確かめる。</td><td class="l">「まず，だれかを正直者と仮定してみる」</td></tr>
<tr><td>5〜13分</td><td class="l">ミッション①（事件1〜3）。</td><td class="l">「仮定がこわれたら，逆が正解」</td></tr>
<tr><td>13〜23分</td><td class="l">ミッション②と「村のきまり」。1班に説明させる。</td><td class="l">「同じことを言う2人は，どんな関係？」</td></tr>
<tr><td>23〜33分</td><td class="l">ミッション③④。早い班は⑤へ。</td><td class="l">「反対のことを言う2人をさがそう」</td></tr>
<tr><td>33〜45分</td><td class="l">ミッション⑥。事件を作り，となりの班と交換。</td><td class="l">「8行のうち，○は何行？」</td></tr>
<tr><td>45〜50分</td><td class="l">点数発表・⑤の答え・ふり返り。</td><td class="l">「コツを1つ教えて」</td></tr></table>
<p class="small">時間が足りないときは，事件8・10か⑤をとばす。全部終わらなくてよい。</p>
<h2>答え（事件1〜6と村のきまり）</h2>
${ansTable(0, 6)}
<p><b>村のきまり</b>　①<b>同じ</b>種類　②<b>ちがう</b>種類　③「<b>わたしはうそつきです</b>」（正直者が言えばうそになり，うそつきが言えば本当になってしまう）。逆に「わたしは正直者です」はだれでも言えるので，手がかりにならない。</p>`;

const t2 = `
<h2>答え（事件7〜10）</h2>
${ansTable(6, 10)}
<h2>答え（⑤　丸テーブル）</h2>
<p>${ROUND.map(n => `${n}人：<b>${solve({ n, say: [...Array(n).keys()].map(i => ['L', (i + 1) % n]) }).length ? 'ある' : 'ない'}</b>`).join('　')}　→ <b>人数が偶数のときだけある</b>。</p>
<p>「右はうそつき」と言うと，となりどうしは必ず<b>ちがう種類</b>。○×○×…と交互にすわることになり，奇数人だと1周して同じ種類がとなり合う。「同じ」を＋1，「ちがう」を－1としてかけ合わせると，1周で＋1にならないといけない（－1が奇数こだと－1になる）。</p>
<p class="small">発展：「右は正直者」と言う人がまじっていても，「右はうそつき」と言う人が偶数人なら可能，奇数人なら不可能。</p>
<h2>⑥　事件づくりの確かめ方</h2>
<p>表の8行は（A，B，C）の全部の場合（2×2×2＝8）。各行で3人の発言の本当・うそを調べ，全部「合う」行が1行だけなら成立。例：事件4の発言は「×○×」の行だけが合う。うまくいかないときは，だれか1人の発言を変える。「同じ／ちがう」だけで作ると，全員の○と×を入れかえた行もつねに合ってしまい，答えが2つになる。「うそつきは○人だ」や「○は正直者だ」を1つ混ぜるとよい（ただし必ず1つに決まるわけではないので，表で確かめる）。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>うそつきの発言を「全部の反対」ではなく一部だけ反対にする → 「AもBもうそつき」のうそは「<b>少なくとも片方は正直者</b>」。表で4通りを確かめる。</li>
<li>仮定がこわれると「この事件はおかしい」と止まる → 「仮定がこわれたのは大発見。逆の仮定を調べよう」。</li>
<li>1通り見つけて満足する → 「ほかの場合は本当にダメ？」。反対の仮定も必ず調べる。</li>
<li>③の犯人で，発言の中身だけで決める → 「その人は正直者？ うそつき？ まず人の正体」。</li></ul>
<h2>盛り上げ方</h2>
<ul>
<li>事件が解けた班の代表が「取り調べ室」（黒板前）で理由を言う。反論できた班に1点。</li>
<li>仕上げに先生が1人2役で「わたしはうそつきです」と言い，なぜ村では言えないかを考えさせる。</li></ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  [EX, ...P].forEach((p, k) => {
    const s = solve(p);
    assert(s.length === 1, `事件${k}：解が${s.length}個`);
    assert(s[0].ans === p.ans && (!p.crime || s[0].who === p.who), `事件${k}：答え ${s[0].ans} ${s[0].who}`);
  });
  /* 村のきまり①②，言えないセリフ */
  for (const a of [true, false]) for (const b of [true, false]) {
    if (b === a) assert(a === b, '①');
    assert(truth(['H', 1], [a, b], -1) === a ? a === b : a !== b, '①');
    assert(truth(['L', 1], [a, b], -1) === a ? a !== b : a === b, '②');
  }
  for (const a of [true, false]) assert(truth(['L', 0], [a], -1) !== a, '③');
  /* 丸テーブル：右はうそつき／正直者のまじりは，うそつきと言う人が偶数のときだけ可能 */
  for (let n = 3; n <= 8; n++) for (let m = 0; m < 1 << n; m++) {
    const say = [...Array(n).keys()].map(i => [m >> i & 1 ? 'L' : 'H', (i + 1) % n]);
    const odd = say.filter(s => s[0] === 'L').length % 2;
    assert(solve({ n, say }).length === (odd ? 0 : 2), '丸テーブル ' + n);
  }
  assert(solve(P[3]).length === 1 && WHY.length === P.length, '説明の数');
}

module.exports = {
  id: 'ronri1', no: 45, title: 'うそつき村の取り調べ', kind: '論理', grade: '中1〜', prep: '鉛筆',
  lead: 'だれが正直者で，だれがうそつき？ 仮定して矛盾を見つけろ',
  student: [s1, s2, s3], teacher: [t1, t2], verify,
};
