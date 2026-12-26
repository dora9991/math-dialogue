const L = require('../lib.cjs');

/* ───── 盤と光（番号は左上から時計回り：上→右→下→左） ───── */
function entry(N, n) { if (n <= N) return [n - 1, 0, 0, 1]; if (n <= 2 * N) return [N - 1, n - N - 1, -1, 0]; if (n <= 3 * N) return [3 * N - n, N - 1, 0, -1]; return [0, 4 * N - n, 1, 0]; }
function exitNo(N, c, r) { if (r < 0) return c + 1; if (c >= N) return N + r + 1; if (r >= N) return 3 * N - c; return 4 * N - r; }
function trace(g, n) { // g: 行の文字列の配列。'.' 空き '/' '\' 鏡 '#' ■
  const N = g.length; let [c, r, dc, dr] = entry(N, n), k = 0, guard = 0; const turns = [];
  while (c >= 0 && c < N && r >= 0 && r < N) {
    const v = g[r][c]; turns.push([c, r]);
    if (v === '#') return { exit: null, k, turns };
    if (v === '/') { [dc, dr] = [-dr, -dc]; k++; } else if (v === '\\') { [dc, dr] = [dr, dc]; k++; }
    c += dc; r += dr; if (++guard > 500) throw new Error('光が止まらない');
  }
  return { exit: exitNo(N, c, r), k, turns };
}
const reply = (g, n) => { const t = trace(g, n); return t.exit === null ? `消えた・${t.k}回` : `${t.exit}番・${t.k}回`; };
/* 禁止の形：同じ向きの鏡3枚が，たて・よこの線でつなぐと直角になる */
function illegal(g) {
  const m = []; g.forEach((row, r) => row.split('').forEach((v, c) => { if (v === '/' || v === '\\') m.push([r, c, v]); }));
  return m.some(a => m.some(b => b !== a && b[2] === a[2] && b[0] === a[0]) && m.some(c => c !== a && c[2] === a[2] && c[1] === a[1]));
}

/* ───── ラウンドと問題のデータ ───── */
const ROUNDS = [
  { name: 'ラウンド1', N: 4, mirrors: 2, blocks: 0, pt: 2 },
  { name: 'ラウンド2', N: 5, mirrors: 3, blocks: 0, pt: 3 },
  { name: 'ラウンド3（決勝）', N: 5, mirrors: 3, blocks: 1, pt: 4 },
];
const MAXT = 10; // 周の上限
const PR = [
  { name: '練習A', N: 4, mirrors: 2, ans: ['....', '.\\/.', '....', '....'], shots: [10, 2] },
  { name: '練習B', N: 5, mirrors: 3, ans: ['.....', '.....', './...', '.\\\\..', '.....'], shots: [1, 3, 8] },
  { name: '腕試しC', N: 5, mirrors: 3, ans: ['.....', '../..', '.....', '.....', './\\..'], shots: [9, 8, 3, 13] },
];
const EXG = ['....', '.\\..', '....', '.\\..'], EXIN = 15;
const NG = [['\\\\..', '\\...', '....', '....'], ['././', '....', '....', './..']], OK = ['\\/..', '\\...', '....', '....'];
const STATS = [4, 6, 8]; // 試し対戦で決着までの平均の周（verify が照合）

/* ───── 図 ───── */
function board(g, { cell = 8, path = null, S = null, G = null, nums = true } = {}) {
  const N = g.length, pad = nums ? 7 : 1, w = N * cell + pad * 2, X = c => pad + c * cell, Y = r => pad + r * cell; let b = '';
  for (let i = 0; i <= N; i++) b += L.line(X(i), Y(0), X(i), Y(N), 'stroke="#888" stroke-width="0.25"') + L.line(X(0), Y(i), X(N), Y(i), 'stroke="#888" stroke-width="0.25"');
  b += L.rect(X(0), Y(0), N * cell, N * cell, 'stroke-width="0.6"');
  if (nums) for (let n = 1; n <= 4 * N; n++) {
    const [c, r, dc, dr] = entry(N, n), x = X(c) + cell / 2 - dc * (cell / 2 + 3.6), y = Y(r) + cell / 2 - dr * (cell / 2 + 3.6);
    if (n === S) b += L.circle(x, y, 2.6, 'fill="#000"') + L.text(x, y, n, 2.9, 'fill="#fff" font-weight="bold"');
    else if (n === G) b += L.circle(x, y, 2.8, 'stroke-width="0.45"') + L.circle(x, y, 2.15, 'stroke-width="0.3"') + L.text(x, y, n, 2.6, 'font-weight="bold"');
    else b += L.text(x, y, n, 2.7, 'fill="#333"');
  }
  g.forEach((row, r) => row.split('').forEach((v, c) => {
    const x = X(c), y = Y(r);
    if (v === '#') b += L.rect(x + 0.6, y + 0.6, cell - 1.2, cell - 1.2, 'fill="#555" stroke="none"');
    if (v === '/') b += L.line(x + cell * 0.13, y + cell * 0.87, x + cell * 0.87, y + cell * 0.13, 'stroke-width="1.2" stroke-linecap="round"');
    if (v === '\\') b += L.line(x + cell * 0.13, y + cell * 0.13, x + cell * 0.87, y + cell * 0.87, 'stroke-width="1.2" stroke-linecap="round"');
  }));
  if (path != null) {
    const t = trace(g, path), [c0, r0, a, d] = entry(N, path), p = [[X(c0) + cell / 2 - a * cell / 2, Y(r0) + cell / 2 - d * cell / 2], ...t.turns.map(([c, r]) => [X(c) + cell / 2, Y(r) + cell / 2])];
    if (t.exit !== null) { const [c1, r1, e, f] = entry(N, t.exit); p.push([X(c1) + cell / 2 - e * cell / 2, Y(r1) + cell / 2 - f * cell / 2]); }
    b += L.poly(p, 'stroke="#c00" stroke-width="0.8" stroke-dasharray="1.6 0.9"', false);
  }
  return L.svg(w, w, b);
}
const empty = N => Array(N).fill('.'.repeat(N));

/* ───── 生徒用 ───── */
const exT = trace(EXG, EXIN);
const small = (g, label) => `<div class="center">${board(g, { cell: 4.2, nums: false })}<p class="small" style="line-height:1.3">${label}</p></div>`;
const rule = `<div class="rule"><h3>ルール（対戦の前に全員で読む）　2チーム対戦・1チーム2〜3人</h3>
<div class="row" style="gap:3mm"><div class="col small" style="gap:0.8mm">
<p><b>① とりでを作る</b>：各チームは「とりで図」に，決まった数の鏡（／か＼）や■を<b>こっそり</b>かく。1マスに1つ。紙を折るか教科書で隠す。</p>
<p><b>② 光の進み方</b>：番号から入った光は，鏡で90°曲がり，外に出る。■に当たると消える。</p>
<p><b>③ 番は交互に1回ずつ</b>。自分の番では，次のどちらか1つをする。</p>
<p>　<b>撃つ</b>：番号を言う。守りは自分のとりで図で光をたどり，「<b>出口○番，○回</b>」（はね返った回数）と答える。■に当たれば「<b>消えた，○回</b>」。</p>
<p>　<b>見抜く</b>：攻め図に鏡と■を全部かいて見せる。守りは「<b>正解</b>」か「<b>ちがう</b>」だけ言う。ちがったら，次の自分の番は<b>1回休み</b>。</p>
<p><b>④ 終わり</b>：どちらかが正解したら，<b>その周</b>（両チーム1回ずつの番）の終わりで終了。片方だけ正解なら勝ち，両方なら引き分け。3ラウンドの合計点で勝負（同点なら撃った回数の合計が少ない方，それも同じなら引き分け）。</p>
<p><b>⑤ ${MAXT}周（か先生の合図の周）で決まらなければ</b>，同時に最後の答え（鏡・■は決まった数だけ）。場所と向きが合った鏡・■が多い方の勝ち（同数は引き分け）。</p>
<p><b>⑥</b> 最後にとりで図を見せ合う。返事ちがい・きまりやぶりは<b>そのラウンド負け</b>（両方なら引き分け）。</p></div>
<div class="center" style="width:47mm">${board(EXG, { cell: 7, path: EXIN, S: EXIN, G: exT.exit })}<p class="small">例：「<b>${EXIN}番！</b>」<br>守り「<b>出口${exT.exit}番，${exT.k}回</b>」<br>右へ進む光は，／で上へ，<br>＼で下へ曲がる。</p></div></div>
<div class="row" style="align-items:center;gap:3mm;border-top:0.3mm solid #999;padding-top:1.5mm;margin-top:1mm"><p class="small" style="width:66mm"><b>⑦ 禁止の形</b>：<b>同じ向き</b>の鏡3枚を，たて・よこの線でつなぐと<b>直角</b>ができる置き方は禁止（はなれていてもダメ）。これを守れば，答えは必ず1つに決まる。</p>
${small(NG[0], '× 禁止')}${small(NG[1], '× はなれても禁止')}${small(OK, '○ 向きがちがうのでよい')}</div></div>
<table class="t"><tr><th></th>${ROUNDS.map(r => `<th>${r.name}</th>`).join('')}</tr>
<tr><th>盤</th>${ROUNDS.map(r => `<td>${r.N}×${r.N}</td>`).join('')}</tr>
<tr><th>かくすもの</th>${ROUNDS.map(r => `<td>鏡${r.mirrors}枚${r.blocks ? `＋■${r.blocks}こ` : ''}</td>`).join('')}</tr>
<tr><th>勝ちの点（引き分けは両方1点）</th>${ROUNDS.map(r => `<td><b>${r.pt}点</b></td>`).join('')}</tr>
<tr><th>先攻</th><td>じゃんけんの勝ち</td><td>ラウンド1の後攻</td><td>合計点が少ない方（同点はじゃんけん）</td></tr></table>`;

const prBox = p => `<div class="col center" style="gap:0.8mm"><p><b>${p.name}</b>　${p.N}×${p.N}・鏡${p.mirrors}枚</p>${board(empty(p.N), { cell: 7.1 })}
<table class="t" style="width:44mm;margin:0 auto"><tr><th>入口</th><th>返事</th></tr>${p.shots.map(n => `<tr><td><b>${n}番</b></td><td>${reply(p.ans, n)}</td></tr>`).join('')}</table></div>`;
const p1 = `${rule}
<h2>練習：返事（出口・回数）から鏡を見抜け　<span style="font-weight:normal;font-size:9pt">答えはどれも1通り</span></h2>
<div class="row" style="align-items:flex-start">${PR.map(prBox).join('')}</div>`;

const logHalf = from => `<table class="t" style="width:36mm"><tr style="white-space:nowrap"><th style="width:7mm;padding:0">周</th><th style="width:11mm;padding:0">入口</th><th style="width:11mm;padding:0">出口</th><th style="width:8mm;padding:0">回</th></tr>${Array.from({ length: MAXT / 2 }, (_, i) => `<tr style="height:7.2mm"><td style="padding:0">${from + i}</td><td></td><td></td><td></td></tr>`).join('')}</table>`;
const roundBox = r => `<h2>${r.name}　鏡${r.mirrors}枚${r.blocks ? '＋■' : ''}　<span style="font-weight:normal;font-size:10pt">結果（勝・分・負）　点(　　)</span></h2>
<div class="row" style="gap:2.5mm"><div class="center" style="width:54mm"><p class="small"><b>とりで図</b>（ひみつ）</p>${board(empty(r.N), { cell: 7.3 })}</div>
<div class="center" style="width:54mm"><p class="small"><b>攻め図</b>（推理メモ）</p>${board(empty(r.N), { cell: 7.3 })}</div><div class="row" style="gap:2mm;margin-top:5mm">${logHalf(1)}${logHalf(MAXT / 2 + 1)}</div></div>`;
const p2 = `${ROUNDS.map(roundBox).join('')}
<div class="box"><h3>必勝法を見つけた（撃った返事から何が分かる？）</h3>
<p class="small">・「0回」で向かい側から出たら　→</p><div class="write" style="height:8.5mm"></div>
<p class="small">・「1回」で曲がって出たら　→</p><div class="write" style="height:8.5mm"></div>
<p class="small">・撃たなくても返事が分かる番号がある。それはどれ？　そのわけ　→</p><div class="write" style="height:8.5mm"></div></div>
<p class="small">3ラウンドの合計点（　　）点・撃った回数（　　）回　　ふり返り：推理の「決め手」は</p><div class="write" style="height:6.5mm"></div>`;

/* ───── 先生用 ───── */
const cellName = (r, c) => `上から${r + 1}行目・左から${c + 1}列目`;
const answer = p => { const list = []; p.ans.forEach((row, r) => row.split('').forEach((v, c) => { if (v !== '.') list.push(`${cellName(r, c)}に${v === '/' ? '／' : '＼'}`); })); return `<div class="center">${board(p.ans, { cell: 6.4 })}<p class="small"><b>${p.name}</b><br>${list.join('<br>')}</p></div>`; };
const t1 = `<div class="box small"><b>ねらい</b>：反射の法則にしたがう光の道を正確に追い，返事（出口と回数）から鏡の位置を<b>論理的に絞る</b>（中2の図形の推理・証明の準備運動）。出口から逆向きに撃つと同じ道を通る（可逆性），反射回数の偶数・奇数などが必勝法になる。<br><b>準備</b>：プリント（両面1枚）を全員に。チームで1枚を「とりで図」用にし，残りは攻め図と記録に。定規，鉛筆，教科書（目かくし）。</div>
<table class="t"><tr><th style="width:18mm">分</th><th>活動</th><th>先生の動き</th></tr>
<tr><td>0〜4</td><td class="l">ルールと例。チーム分け</td><td class="l">黒板の4×4で1回だけ実演（返事の言い方をそろえる）</td></tr>
<tr><td>4〜10</td><td class="l">練習A・B（早い人はC）</td><td class="l">Aの推理を1人に説明させる</td></tr>
<tr><td>10〜18</td><td class="l">ラウンド1（4×4）</td><td class="l">守りの返事を，となりの人も指でたどって確かめる</td></tr>
<tr><td>18〜21</td><td class="l">作戦会議・必勝法を書く</td><td class="l">「0回」の意味を全体で1つ共有</td></tr>
<tr><td>21〜33</td><td class="l">ラウンド2（5×5）</td><td class="l">目安12分。こえそうなら「次の周が最後」</td></tr>
<tr><td>33〜47</td><td class="l">ラウンド3（決勝）</td><td class="l">■で消えた返事の読み方を確認。45分で締め切る</td></tr>
<tr><td>47〜50</td><td class="l">得点集計・ふり返り</td><td class="l">優勝チームの推理を1つ紹介</td></tr></table>
<h3>練習の答え</h3><div class="row" style="justify-content:space-between;align-items:flex-start">${PR.map(answer).join('')}</div>
<div class="box small"><h3>推理の道すじ（番号は図で確認）</h3>
<p><b>練習A</b>：${PR[0].shots[0]}番は1回だけ曲がって出たので，曲がった場所（上から2行目・左から3列目）に鏡があり向きも決まる。${PR[0].shots[1]}番は2回はね返って上へもどる。左から3列目の鏡を使うので，2列目の同じ行にもう1枚。</p>
<p><b>練習B</b>：1番が0回で反対側へ → 左端の列は空。3番が1回 → 上から4行目・左から3列目に＼。8番は3行目を左へ進み，3回はね返って下の13番（左から3列目）へ出る。残り2枚で，3行目で下へ曲げ，4行目で右へ曲げ，さっきの＼で下へ出る。その2枚は同じ列で，左端は空だから2列目。3行目2列目が／，4行目2列目が＼。</p>
<p><b>腕試しC</b>：9番と8番が0回 → 上から4行目と3行目は空。3番が1回 → 2行目3列目に／。13番は2回で下の14番へもどる。2行目の／は右へ曲げてしまうので，曲がるのは5行目。3列目と2列目に1枚ずつ。</p></div>`;

const t2 = `<div class="box small"><h3>審判のきまり（もめたらここ）</h3>
<ul><li>「見抜く」も1回の番。休みになった番も周の数に入る。</li><li>先攻が正解しても，後攻はその周の自分の番を行える。後攻が正解したら，その場で周が終わる。</li>
<li>同じ番号を何回撃ってもよい（返事は同じなので得はない）。</li><li>禁止の形や枚数ちがいのとりでは「きまりやぶり」（⑥）。始める前に守りのチームで確かめさせる。</li>
<li>時間切れのときは，その周を終えてから⑤の「最後の答え」。鏡は「場所」と「向き」の両方が合って1こ。</li></ul></div>
<div class="box small"><h3>必勝法（生徒が見つけてほしいこと）</h3>
<ul><li><b>0回で向かい側に出た</b> → その行（列）には鏡も■もない。まっすぐ通った。</li>
<li><b>1回で曲がった</b> → 入った列（行）と出た行（列）が交わるマスに鏡がある。向きも1つに決まる。通ったほかのマスは空。</li>
<li><b>2回以上</b> → 続けてはね返る2枚の鏡は，同じ行か同じ列にある。偶数回なら同じ辺か向かいの辺へ，奇数回ならとなりの辺へ出る。</li>
<li><b>出口の番号は撃たなくてよい</b> → 逆向きにたどると同じ道なので，返事が分かっている。</li>
<li>禁止の形を使うと，「ここに3枚目は置けない」と分かる。</li></ul></div>
<h3>ゲームの長さ（コンピュータの試し対戦の平均）</h3>
<table class="t"><tr><th></th>${ROUNDS.map(r => `<th>${r.name}</th>`).join('')}</tr><tr><th>推理をまちがえない場合の決着</th>${STATS.map(s => `<td>約${s}周</td>`).join('')}</tr></table>
<p class="small">置き方は「禁止の形」を守ればすべて区別できる（全部の置き方を調べて確かめた）。生徒はこれより多くの周がかかることもある。1周2分ほどと見こみ，おそい班は${MAXT}周を待たず時間で区切って，⑤で決着する。</p>
<div class="box small"><h3>つまずきと声かけ</h3>
<ul><li>守りの返事まちがい → 守りは2人で指でたどり，声をそろえて答える。／に右向きで当たると上，＼に当たると下。</li>
<li>攻め方が分からない → 「まだ撃っていない行と列はどこ？」「その返事で，鏡が<b>ない</b>と分かるマスに×をつけよう」。</li>
<li>あてずっぽうで「見抜く」連発 → 休みが痛いことを思い出させる。根拠が言えたときだけ。</li></ul></div>
<div class="box small"><h3>盛り上げ方</h3><ul><li>正解した瞬間，そのとりでをホワイトボードに大きくかいて，決め手の1発を全員でたどる。</li>
<li>学級全体で「勝ち抜き」：勝ったチームどうしが黒板の盤でエキシビション。</li></ul></div>`;

/* ───── 試し対戦（ゲームの規則をそのまま実行） ───── */
function allLayouts(r) { // 禁止の形をのぞく全部の置き方
  const cells = r.N * r.N, out = [], pos = [], total = r.mirrors + r.blocks;
  (function rec(start, left) {
    if (!left) {
      const blockSets = []; (function pick(s, chosen) { if (chosen.length === r.blocks) { blockSets.push(chosen.slice()); return; } for (let i = s; i < total; i++) { chosen.push(i); pick(i + 1, chosen); chosen.pop(); } })(0, []);
      for (const bs of blockSets) for (let m = 0; m < (1 << r.mirrors); m++) {
        let j = 0; const pieces = pos.map((p, i) => [p, bs.includes(i) ? '#' : ((m >> j++) & 1) ? '\\' : '/']);
        const g = empty(r.N).map(s => s.split('')); for (const [p, v] of pieces) g[(p / r.N) | 0][p % r.N] = v;
        const rows = g.map(a => a.join('')); if (!illegal(rows)) out.push(rows);
      }
      return;
    }
    for (let p = start; p <= cells - left; p++) { pos.push(p); rec(p + 1, left - 1); pos.pop(); }
  })(0, total);
  return out;
}
function tableOf(r, ls) { // 返事の表。符号 = 出口×8＋回数（消えた＝回数だけ）
  const E = 4 * r.N, T = new Uint8Array(ls.length * E);
  ls.forEach((g, i) => { for (let n = 1; n <= E; n++) { const t = trace(g, n); T[i * E + n - 1] = (t.exit || 0) * 8 + t.k; } });
  return T;
}
function game(r, ls, T, style, rnd) {
  const E = 4 * r.N, truth = [rnd(ls.length), rnd(ls.length)], cand = [null, null], used = [new Set(), new Set()], skip = [false, false], solved = [false, false];
  const all = Array.from({ length: ls.length }, (_, i) => i); cand[0] = all; cand[1] = all;
  for (let turn = 1; turn <= MAXT; turn++) {
    for (const p of [0, 1]) {
      if (skip[p]) { skip[p] = false; continue; }
      const t = truth[1 - p];
      if (cand[p].length === 1 || (style[p] === 'hasty' && cand[p].length <= 3)) { // 見抜く
        const guess = cand[p][rnd(cand[p].length)];
        if (guess === t) solved[p] = true; else { if (style[p] !== 'hasty') throw new Error('慎重なのに外れた'); skip[p] = true; cand[p] = cand[p].filter(x => x !== guess); }
      } else { // 撃つ：まだ使っていない番号で，結果が分かれるもの
        const free = []; for (let i = 0; i < E; i++) if (!used[p].has(i) && cand[p].some(x => T[x * E + i] !== T[cand[p][0] * E + i])) free.push(i);
        if (!free.length) throw new Error('どう撃っても区別できない置き方がある');
        const n = free[rnd(free.length)], a = T[t * E + n]; used[p].add(n); if (a >> 3) used[p].add((a >> 3) - 1);
        cand[p] = cand[p].filter(x => T[x * E + n] === a);
        if (!cand[p].includes(t)) throw new Error('正しい置き方が消えた');
      }
    }
    if (solved[0] || solved[1]) return { turn, win: solved[0] && solved[1] ? 'draw' : solved[0] ? 0 : 1, timeup: false };
  }
  // 最後の答え：合っている鏡・■の数
  const hit = p => { const g = ls[cand[p][rnd(cand[p].length)]], a = ls[truth[1 - p]]; let n = 0; g.forEach((row, y) => row.split('').forEach((v, x) => { if (v !== '.' && a[y][x] === v) n++; })); return n; };
  const h0 = hit(0), h1 = hit(1); return { turn: MAXT, win: h0 === h1 ? 'draw' : h0 > h1 ? 0 : 1, timeup: true };
}

module.exports = {
  id: 'laser4', no: 4, title: '光のとりで', kind: 'レーザー', grade: '中1〜', prep: '鉛筆・定規・教科書（目かくし）',
  lead: '相手が隠した鏡を，光を撃って見抜く班対抗戦',
  student: [p1, p2], teacher: [t1, t2],
  verify() {
    const ok = (c, m) => { if (!c) throw new Error(m); };
    ok(exT.exit !== null && exT.k === 2 && !illegal(EXG), '例');
    ok(NG.every(illegal) && !illegal(OK), '禁止の形の図');
    ok([EXG, ...NG, OK, ...PR.map(p => p.ans)].every(g => g.every(row => row.length === g.length)), '正方形でない盤がある');
    let seed = 12345; const rnd = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
    const tables = ROUNDS.map(r => { const ls = allLayouts(r); return { r, ls, T: tableOf(r, ls) }; });
    tables.forEach(({ r, ls, T }, i) => {
      const E = 4 * r.N, seen = new Set();
      for (let j = 0; j < ls.length; j++) seen.add(String.fromCharCode(...T.subarray(j * E, (j + 1) * E)));
      ok(seen.size === ls.length, `${r.name}：区別できない置き方が ${ls.length - seen.size} 組`);
      // 試し対戦：慎重どうし・せっかちを混ぜて
      let turns = 0, win = [0, 0], draw = 0, up = 0; const G = 200;
      for (let g = 0; g < G; g++) { const x = game(r, ls, T, ['careful', 'careful'], rnd); turns += x.turn; if (x.win === 'draw') draw++; else win[x.win]++; if (x.timeup) up++; }
      ok(Math.round(turns / G) === STATS[i], `${r.name}：平均 ${(turns / G).toFixed(2)} 周（本文は ${STATS[i]}）`);
      ok(up <= G * 0.05, `${r.name}：時間切れが多い ${up}`);
      ok(Math.abs(win[0] - win[1]) <= G * 0.2, `${r.name}：先攻後攻の差が大きい ${win}`);
      for (let g = 0; g < 100; g++) { const x = game(r, ls, T, g % 2 ? ['hasty', 'careful'] : ['careful', 'hasty'], rnd); ok(x.turn <= MAXT, '終わらない'); }
    });
    // 練習問題：返事に合う置き方が1つだけ
    for (const p of PR) {
      const { ls } = tables.find(t => t.r.N === p.N && t.r.mirrors === p.mirrors && !t.r.blocks);
      const fit = ls.filter(g => p.shots.every(n => reply(g, n) === reply(p.ans, n)));
      ok(fit.length === 1 && fit[0].join() === p.ans.join(), `${p.name}：答えが${fit.length}通り`);
    }
    // 推理の道すじの事実
    ok(reply(PR[0].ans, 10) === '6番・1回' && reply(PR[0].ans, 2) === '3番・2回', '練習Aの説明');
    ok(reply(PR[1].ans, 1) === '15番・0回' && reply(PR[1].ans, 3) === '9番・1回' && reply(PR[1].ans, 8) === '13番・3回', '練習Bの説明');
    ok(reply(PR[2].ans, 9) === '17番・0回' && reply(PR[2].ans, 8) === '18番・0回' && reply(PR[2].ans, 3) === '19番・1回' && reply(PR[2].ans, 13) === '14番・2回', '腕試しCの説明');
  },
};
