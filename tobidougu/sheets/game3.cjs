/* 暗号 no.19：暗号解読ミッション（中1〜中2） */
const L = require('../lib.cjs');

/* ---------- 暗号の計算 ---------- */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const M = 26;
const mod = n => ((n % M) + M) % M;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const enc = (s, a, b) => s.replace(/[A-Z]/g, c => ABC[mod(a * ABC.indexOf(c) + b)]);
const dec = (s, a, b) => s.replace(/[A-Z]/g, c => ABC[[...Array(M).keys()].find(x => mod(a * x + b) === ABC.indexOf(c))]);
const freq = s => [...ABC].map(c => [c, s.split(c).length - 1]).sort((p, q) => q[1] - p[1]);
const KEYS_A = [...Array(M).keys()].filter(a => gcd(a, M) === 1);

/* ---------- ミッションのデータ（暗号文はここから計算して作る） ---------- */
const EX = { text: 'NEKO', k: 3 };                                   // ルールの例
const Q1 = { text: 'YOKU KITA NE', a: 1, b: 3, kana: 'よく来たね' };
const Q2 = { text: 'TAKARA WA KAIDAN NO SHITA NO AKAI KABAN NI ARU', a: 1, b: 9, kana: '宝は階段の下の赤いかばんにある' };
const Q3 = { text: 'SONO KABAN NI WA KAGI GA KAKATTE IMASU', a: 3, b: 5, kana: 'そのかばんにはかぎがかかっています' };
const Q4 = { text: 'HIMITSU NO KAGI WA HAKO NO NAKA NI ARIMASU', a: 7, b: 2, kana: 'ひみつのかぎは箱の中にあります' };
const BAD = { a: 2, b: 1, pair: ['A', 'N'] };                         // ⑤ 使えない鍵
const TEST_A = [2, 4, 5, 13, 15];                                    // ⑤(2)
for (const q of [Q1, Q2, Q3, Q4]) q.cipher = enc(q.text, q.a, q.b);
const EIGHT = KEYS_A.map(a => [a, mod(8 * a + Q4.b)]);               // ④ I（8番）の行き先

/* ---------- 紙面の部品 ---------- */
const wr = h => `<div class="write" style="height:${h}mm"></div>`;
const page = body => `<div style="display:flex;flex-direction:column;gap:2.2mm">${body}</div>`;
const blank = w => `<span style="display:inline-block;border-bottom:0.3mm solid #000;width:${w}mm"></span>`;
/* 暗号文のマス：上に暗号の文字，下に答えを書く。単語の切れ目で折り返す */
function cells(text, { per = 22, cw = 8.2, h1 = 7, h2 = 8, ans = null } = {}) {
  const lines = [[]]; let n = 0;
  for (const [i, w] of text.split(' ').entries()) {
    if (n && n + 0.6 + w.length > per) { lines.push([]); n = 0; }
    lines[lines.length - 1].push([i, w]); n += (n ? 0.6 : 0) + w.length;
  }
  const words = ans ? ans.split(' ') : [];
  return lines.map(line => {
    let x = 0.3, g = '';
    for (const [i, w] of line) {
      [...w].forEach((c, k) => {
        g += L.rect(x, 0.3, cw, h1, 'fill="#eee"') + L.text(x + cw / 2, 0.3 + h1 / 2, c, Math.min(5, h1 * 0.72), 'font-weight="bold"') + L.rect(x, 0.3 + h1, cw, h2);
        if (ans) g += L.text(x + cw / 2, 0.3 + h1 + h2 / 2, words[i][k], Math.min(4.6, h2 * 0.72));
        x += cw;
      });
      x += cw * 0.6;
    }
    return L.svg(x - cw * 0.6 + 0.3, h1 + h2 + 0.6, g);
  }).join('<div style="height:1.2mm"></div>');
}
/* 番号表（13列×2段） */
const numTable = (rowH = 6) => `<table class="t" style="table-layout:fixed">${[0, 13].map(s => `<tr style="height:${rowH}mm"><th style="width:18mm;padding:0">文字</th>${[...ABC.slice(s, s + 13)].map(c => `<th style="padding:0;font-size:11pt;background:#fff">${c}</th>`).join('')}</tr><tr style="height:${rowH}mm"><th style="padding:0">番号</th>${[...Array(13).keys()].map(i => `<td style="padding:0">${s + i}</td>`).join('')}</tr>`).join('')}</table>`;
/* 数え表（正の字） */
const countTable = `<table class="t" style="table-layout:fixed">${[0, 13].map(s => `<tr><th style="width:18mm;padding:0">文字</th>${[...ABC.slice(s, s + 13)].map(c => `<th style="padding:0;background:#fff">${c}</th>`).join('')}</tr><tr style="height:9mm"><th style="padding:0">出た回数</th>${'<td></td>'.repeat(13)}</tr>`).join('')}</table>`;
/* 変換表（もとの番号 x → 暗号の番号 y） */
function mapTable(shown, rowH = 6.6, a = Q3.a, b = Q3.b) {
  const row = (label, f, h, o = '') => `<tr style="height:${h}mm"><th style="width:30mm;padding:0">${label}</th>${f.map(v => `<td style="padding:0;${o}">${v}</td>`).join('')}</tr>`;
  return `<table class="t" style="table-layout:fixed">${[0, 13].map(s => {
    const xs = [...Array(13).keys()].map(i => s + i), val = x => (shown === 'all' || shown.includes(x) ? mod(a * x + b) : null);
    return row('もと（番号 x）', xs.map(x => `<b>${ABC[x]}</b> <span style="font-size:8pt">(${x})</span>`), 5.8, 'background:#eee') + row('暗号の番号 y', xs.map(x => val(x) ?? ''), rowH) + row('暗号の文字', xs.map(x => (val(x) === null ? '' : ABC[val(x)])), rowH, 'font-weight:bold');
  }).join('')}</table>`;
}

/* ---------- 図 ---------- */
function exampleFig() {
  let g = '';
  [...EX.text].forEach((c, i) => {
    const x = 2 + i * 17, d = enc(c, 1, EX.k);
    g += L.rect(x, 0.5, 10, 9, 'rx="1.5" stroke-width="0.5"') + L.text(x + 5, 5, c, 5.4, 'font-weight="bold"');
    g += L.arrow(x + 5, 10.2, x + 5, 16) + L.text(x + 10, 13, `+${EX.k}`, 3.2);
    g += L.rect(x, 17, 10, 9, 'rx="1.5" fill="#ddd" stroke-width="0.5"') + L.text(x + 5, 21.5, d, 5.4, 'font-weight="bold"');
  });
  return L.svg(68, 27, g);
}
/* 暗号円盤（外：もとの文字，内：暗号の文字） */
function disk(R, inner) {
  const C = R + 1, seg = 360 / M;
  const P = (r, deg) => [C + r * Math.sin(deg * L.R), C - r * Math.cos(deg * L.R)];
  let g = L.circle(C, C, R, 'stroke-width="0.6"');
  const r0 = inner ? R - 8 : R - 11;   // 内側の円盤の半径は，外側の r0 と同じにする
  g += L.circle(C, C, r0);
  for (let i = 0; i < M; i++) {
    g += L.line(...P(r0, seg * (i + 0.5)), ...P(R, seg * (i + 0.5)), 'stroke-width="0.25"');
    const put = (r, s, size, o = '') => { const [x, y] = P(r, seg * i); g += `<g transform="rotate(${L.f(seg * i)} ${L.f(x)} ${L.f(y)})">${L.text(x, y, s, size, o)}</g>`; };
    if (inner) put(R - 4, ABC[i], 4, 'font-weight="bold"');
    else { put(R - 3.8, ABC[i], 4.6, 'font-weight="bold"'); put(R - 8.6, i, 2.7); }
  }
  g += L.line(C - 2.5, C, C + 2.5, C) + L.line(C, C - 2.5, C, C + 2.5);
  g += L.text(C, C - 9, inner ? '内側：暗号の文字' : '外側：もとの文字', 3.6);
  if (inner) g += L.text(C, C + 8, 'k番の文字（3ならD）を', 3) + L.text(C, C + 13, '外の A に合わせる', 3);
  return L.svg(2 * C, 2 * C, g);
}

/* ---------- 生徒用 ---------- */
const s1 = `
<div class="rule"><h3>ルール　キミは暗号解読班。メッセージはローマ字。文字を<b>番号</b>にして，<b>鍵</b>（かぎ）で番号を変えると暗号になる。</h3>
<div class="row" style="align-items:center"><div class="col" style="gap:0.5mm"><p><b>ずらし暗号（鍵 k）</b>：番号に k をたす。<b>26 以上になったら 26 を引く</b>。</p><p>例：鍵 ${EX.k} なら ${EX.text} → <b>${enc(EX.text, 1, EX.k)}</b>。</p><p>もどすときは k を引く（0より小さくなったら 26 をたす）。</p></div>${exampleFig()}</div>
<div style="margin-top:1mm">${numTable(5.6)}</div></div>
<h2>ミッション①　秘密の合言葉（鍵は ${Q1.b}）</h2>
<p>灰色が暗号。下のマスに，もとの文字を書こう。</p>
${cells(Q1.cipher, { cw: 9.5 })}
<p>自分の名前（ローマ字）を鍵 ${Q1.b} で暗号に：${blank(45)} → ${blank(45)}</p>
<h2>ミッション②　鍵がなくても解ける！（敵の手紙を解読せよ）</h2>
<p><b>手がかり</b>：ローマ字の日本語で，いちばんよく出る文字は <b>A</b>。</p>
${cells(Q2.cipher, { cw: 7.4, per: 25 })}
<p>まず，暗号の文字ごとの回数を「正」の字で数えよう。</p>
${countTable}
<p>いちばん多い暗号の文字は（　　）。これが A だから，鍵は k＝（　　　）。</p>
<p>宝のありかは？（日本語で）${blank(120)}</p>`;

const s2 = `
<h2>ミッション③　かばんの鍵：1次関数の暗号　y＝（${Q3.a}x＋${Q3.b}）を26で割った余り</h2>
<p>例：x＝0（A）→ y＝${Q3.b}（${ABC[Q3.b]}）。x＝1（B）→ y＝${mod(Q3.a + Q3.b)}（${ABC[mod(Q3.a + Q3.b)]}）。表を完成させて暗号を解こう。（y は${Q3.a}ずつ増える。26以上は26を引く）</p>
${mapTable([0, 1], 7)}
${cells(Q3.cipher, { cw: 8, h1: 6.4, h2: 7.4 })}
<h2>ミッション④　本気：鍵を盗め！　y＝（ax＋b）を26で割った余り（a，b はひみつ）</h2>
<p><b>スパイからの情報</b>：この手紙で，いちばん多い文字は A（0番），2番目に多いのは I（8番）。</p>
${cells(Q4.cipher, { cw: 8, h1: 6.4, h2: 7.4 })}
<p><b>(1)</b> いちばん多い暗号の文字（　　）＝ A の行き先 → b＝（　　）。2番目（　　）＝（　　）番。</p>
<p><b>(2)</b> a は下の12個のどれか。(8a＋b) を26で割った余りが，(1) の2番目の番号になる a を探す。　答え a＝（　　）</p>
<table class="t" style="table-layout:fixed"><tr style="height:5.6mm"><th style="width:25mm;padding:0">a</th>${KEYS_A.map(a => `<th style="padding:0">${a}</th>`).join('')}</tr><tr style="height:6.6mm"><th style="padding:0">余り</th>${'<td></td>'.repeat(KEYS_A.length)}</tr></table>
<p><b>(3)</b> 暗号の文字の表を作る（A の下は b 番の文字。そのあと a 文字ずつ先へ）。</p>
<table class="t" style="table-layout:fixed"><tr style="height:5.4mm"><th style="width:14mm;padding:0">もと</th>${[...ABC].map(c => `<th style="padding:0;font-size:8.5pt">${c}</th>`).join('')}</tr><tr style="height:6.6mm"><th style="padding:0">暗号</th>${'<td style="padding:0"></td>'.repeat(M)}</tr></table>
<p>解読した内容（日本語で）：${blank(110)}</p>
<h2>ミッション⑤　使ってはいけない鍵がある</h2>
<p><b>(1)</b> y＝（${BAD.a}x＋${BAD.b}）の余りで暗号にすると，${BAD.pair.map(c => `${c}→（　　）`).join('，')}。こまるのはなぜ？${blank(34)}</p>
<p><b>(2)</b> a に使えるものに○：${TEST_A.join('　')}　　使える a のきまりを言葉で書こう。</p>${wr(12)}
<p>ふり返り（ひとこと）：${blank(92)}　<span class="small">⑥は3枚目へ</span></p>`;

const wheel = () => `<div style="display:flex;gap:4mm;justify-content:center">${disk(42, false)}${disk(42, false)}</div><div style="display:flex;gap:14mm;justify-content:center">${disk(31, true)}${disk(31, true)}</div>`;
const slip = ([title, field]) => `<div style="border:0.35mm dashed #000;padding:1mm 2mm"><p class="small"><b>✂ ${title}</b></p><div style="display:flex;justify-content:space-between;align-items:center">${L.svg(15 * 9.4 + 0.6, 10, Array.from({ length: 15 }, (_, i) => L.rect(0.3 + i * 9.4, 0.3, 9.4, 9.4)).join(''))}<p class="small" style="width:36mm">${field}：${blank(24)}</p></div></div>`;
const s3 = `
<h2>ミッション⑥　班対抗！暗号通信（切り取ってとなりの班へ。15文字まで。悪口はなし）</h2>
<p class="small"><b>1回戦</b>：鍵も書いてわたす（解く速さで勝負）。鍵は k でも y＝ax＋b（a は使える数）でもよい。<b>2回戦</b>：ずらし暗号で，鍵は書かない（解く側は数えて当てる）。</p>
<div style="display:flex;flex-direction:column;gap:1mm">${[['1回戦（鍵を書く）', '鍵'], ['1回戦（予備）', '鍵'], ['2回戦（鍵は書かない）', '班'], ['2回戦（予備）', '班']].map(slip).join('')}</div>
<h2>暗号円盤（2人分）。丸く切って，内側を外側の上に重ねる</h2>
<p class="small">中心の＋を指で押さえて内側だけ回す。鍵 k なら，<b>k番の文字</b>（3なら D）を内側で見つけ，外側の A に合わせる。<b>暗号にする</b>：外を見て内を読む。<b>もどす</b>：内を見て外を読む。</p>
${wheel()}`;

/* ---------- 先生用 ---------- */
const ansLine = q => `<b>${q.cipher}</b><br>→ ${q.text}（${q.kana}）`;
const t1 = `
<div class="box"><b>ねらい</b>　整数の余り，文字を数で表すこと，y＝ax＋b の値を求めて表にすること，逆にたどって x を求めること。回数を数えて推理する（度数の活用）。<br><b>準備</b>　プリント，鉛筆，はさみ（⑥と円盤）。2〜4人の班。<b>3枚目は切るので片面で印刷する</b>（⑥の送信用紙と暗号円盤。円盤は時間の節約用で，なくてもできる）。</div>
<h2>50分の流れ</h2>
<table class="t"><tr><th style="width:22mm">時間</th><th>すること</th></tr>
<tr><td>0〜5分</td><td class="l">黒板に「${enc('KYOU', 1, 3)}」と書き「何て書いてある？」。番号表と鍵の話（例 ${EX.text}）。</td></tr>
<tr><td>5〜10分</td><td class="l">ミッション①。早い人は自分の名前を暗号に。</td></tr>
<tr><td>10〜20分</td><td class="l">ミッション②。文字数は班で手分けして数える。「A にいちばん多い文字を当てはめる」がポイント。</td></tr>
<tr><td>20〜28分</td><td class="l">ミッション③。表は1人13列ずつ分担してもよい。</td></tr>
<tr><td>28〜38分</td><td class="l">ミッション④（本気）。むずかしい班は⑤を先に。</td></tr>
<tr><td>38〜42分</td><td class="l">ミッション⑤。「A と N が同じ文字になる」を全体で共有。</td></tr>
<tr><td>42〜48分</td><td class="l">ミッション⑥。班で暗号を作って渡し合う。</td></tr>
<tr><td>48〜50分</td><td class="l">ふり返り。宝と鍵の場所をつないで「物語」を確認。</td></tr></table>
<h2>答え</h2>
<p><b>①</b>　${ansLine(Q1)}</p>
<p><b>②</b>　いちばん多い暗号の文字は <b>${freq(Q2.cipher)[0][0]}</b>（${freq(Q2.cipher)[0][1]}回。2番目は ${freq(Q2.cipher)[1][1]}回）→ k＝<b>${Q2.b}</b><br>${ansLine(Q2)}</p>
<p><b>③</b>　表</p>${mapTable('all', 5.4)}
<p>${ansLine(Q3)}</p>`;
const t2 = `
<h2>答え（つづき）</h2>
<p><b>④</b>　(1) いちばん多い <b>${freq(Q4.cipher)[0][0]}</b>（${freq(Q4.cipher)[0][1]}回）＝A の行き先 → b＝<b>${Q4.b}</b>。2番目 <b>${freq(Q4.cipher)[1][0]}</b>（${freq(Q4.cipher)[1][1]}回）＝<b>${ABC.indexOf(freq(Q4.cipher)[1][0])}番</b>。<br>(2) a＝<b>${Q4.a}</b>（8×${Q4.a}＋${Q4.b}＝${8 * Q4.a + Q4.b}，26で割った余り ${mod(8 * Q4.a + Q4.b)}）</p>
<table class="t" style="table-layout:fixed"><tr><th style="width:25mm">a</th>${EIGHT.map(([a]) => `<th style="padding:0">${a}</th>`).join('')}</tr><tr><th>余り</th>${EIGHT.map(([a, v]) => `<td style="padding:0;${a === Q4.a ? 'font-weight:bold;background:#ddd' : ''}">${v}</td>`).join('')}</tr></table>
<p>余りは12個とも別の数なので，a は1つに決まる。<br>(3) ${ansLine(Q4)}</p>
<p class="small">④の変換表：${[...ABC].map(c => `${c}→${enc(c, Q4.a, Q4.b)}`).join('，')}</p>
<p><b>⑤</b>　${BAD.pair.map(c => `${c}は ${enc(c, BAD.a, BAD.b)}`).join('，')}。<b>ちがう文字が同じ暗号になり，もとにもどせない</b>。<br>使える a：${TEST_A.filter(a => gcd(a, M) === 1).join('，')}。きまり：<b>a と26の両方を割り切る数が1だけ</b>（a は奇数で，13の倍数でない）。</p>
<p><b>⑥</b>　答えは班による。受け取った班は，番号表を使って鍵の分だけ引く。2回戦は，多い文字を A と仮定して k を決め，読める言葉にならなければ次に多い文字を A にする（それでもだめなら k を1から順にためす）。</p>
<h2>つまずきと声かけ</h2>
<ul>
<li>26以上の番号で止まる → 「アルファベットは Z の次は A にもどる。26を引いてごらん」。</li>
<li>解読なのに鍵をたしてしまう → 「暗号にするときはたした。もどすときは？」</li>
<li>③で y を逆に読む → 「表は，上が<b>もと</b>，下が<b>暗号</b>。下を見つけて上を読む」。</li>
<li>②で A が見つからない → 「正の字がいちばん長い文字は？ それを A にしたら番号は何ずれた？」</li>
<li>④でこんらんする → 「b は A の行き先。a は，残った12個を順に表に入れるだけ」。</li>
</ul>
<h2>盛り上げ方</h2>
<ul>
<li>②を解いた班の代表は「宝のありか」を耳打ちで報告。全部解いたら「解読成功」の拍手。</li>
<li>⑥は，解読できた時間を黒板に書いて順位にする。2回戦は鍵を当てた班にボーナス。</li>
<li>「こんな暗号は本当に安全？」→ 回数を数えると破れる。今の暗号は，鍵を知らないと解くのがとても大変になる計算を使っている，という話につなげる。</li>
</ul>`;

/* ---------- 確かめ ---------- */
function verify() {
  const assert = (c, m) => { if (!c) throw new Error(m); };
  for (const q of [Q1, Q2, Q3, Q4]) {
    assert(gcd(q.a, M) === 1, '鍵 a がもどせない ' + q.a);
    assert(dec(q.cipher, q.a, q.b) === q.text, '解読すると元にもどる ' + q.text);
    assert(new Set([...ABC].map(c => enc(c, q.a, q.b))).size === M, '26文字が全部ちがう暗号');
  }
  assert(Q1.a === 1 && Q2.a === 1, '①②はずらし暗号');
  const f2 = freq(Q2.cipher); assert(f2[0][1] > f2[1][1] && f2[0][0] === enc('A', 1, Q2.b), '②は A がいちばん多い');
  // ②は「A が最多」で解くと1通りに決まる
  assert(dec(Q2.cipher, 1, ABC.indexOf(f2[0][0])) === Q2.text, '②の解き方');
  const p4 = freq(Q4.text), f4 = freq(Q4.cipher);
  assert(p4[0][0] === 'A' && p4[1][0] === 'I' && p4[0][1] > p4[1][1] && p4[1][1] > p4[2][1], '④は A が最多，I が2番目');
  assert(f4[0][0] === enc('A', Q4.a, Q4.b) && f4[1][0] === enc('I', Q4.a, Q4.b), '④の回数');
  // 2つの手がかりに合う鍵は1組だけ
  const cand = []; for (const a of KEYS_A) for (let b = 0; b < M; b++) if (enc('A', a, b) === f4[0][0] && enc('I', a, b) === f4[1][0]) cand.push([a, b]);
  assert(cand.length === 1 && cand[0][0] === Q4.a && cand[0][1] === Q4.b, '④の鍵は1通り');
  assert(new Set(EIGHT.map(e => e[1])).size === KEYS_A.length && KEYS_A.length === 12, '8a+b の余りは全部ちがう');
  assert(enc(BAD.pair[0], BAD.a, BAD.b) === enc(BAD.pair[1], BAD.a, BAD.b), '⑤の例は同じ文字になる');
  for (let a = 1; a < M; a++) assert((new Set([...ABC].map(c => enc(c, a, 0))).size === M) === (a % 2 === 1 && a % 13 !== 0), '使える a のきまり ' + a);
  assert(TEST_A.filter(a => gcd(a, M) === 1).join() === '5,15', '⑤の答え');
  assert(enc(EX.text, 1, EX.k) === 'QHNR' && enc('KYOU', 1, 3) === 'NBRX', '例');
  assert([...Array(25).keys()].every(x => mod(Q3.a * (x + 1) + Q3.b) === mod(mod(Q3.a * x + Q3.b) + Q3.a)), 'y は a ずつ増える');
}

module.exports = {
  id: 'game3', no: 19, title: '暗号解読ミッション', kind: '暗号', grade: '中1〜中2', prep: '鉛筆・はさみ',
  lead: '鍵を当てて宝を見つけろ。敵の手紙は数えれば解ける',
  student: [page(s1), page(s2), page(s3)], teacher: [page(t1), page(t2)], verify,
};
