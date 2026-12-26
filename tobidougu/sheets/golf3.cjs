const L = require('../lib.cjs');
const { svg, line, rect, circle, text, poly, arrow, R } = L;

/* ===== データ（本文・答え・verify はすべてここから作る）。単位は mm，原寸。原点はコースの左上 ===== */
const W = 180, H = 90, GREEN = 10, MAXCM = 12;
const COURSES = [
  { no: 1, name: '池の上を越えろ', tee: [18, 70], cup: [158, 22], walls: [[128, 0, 128, 26]], ponds: [[86, 46, 19]], ideal: 2, model: [[5, 11], [50, 5]] },
  { no: 2, name: '高いかべ', tee: [18, 74], cup: [160, 58], walls: [[84, 32, 84, 90]], ponds: [[128, 28, 15], [120, 79, 9]], ideal: 2, model: [[45, 9], [-30, 9]] },
  { no: 3, name: 'ジグザグ谷', tee: [18, 20], cup: [160, 68], walls: [[55, 0, 55, 58], [115, 32, 115, 90]], ponds: [[88, 18, 11], [148, 24, 12]], ideal: 3, model: [[-60, 7], [45, 10], [-60, 7]] },
];
/* model の角度：＋は「上」，−は「下」 */

/* ===== 幾何 ===== */
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; let t = L2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const crosses = (a, b, c, d) => { const d1 = cr(c, d, a), d2 = cr(c, d, b), d3 = cr(a, b, c), d4 = cr(a, b, d); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); };
const segSeg = (a, b, c, d) => crosses(a, b, c, d) ? 0 : Math.min(segDist(a, c, d), segDist(b, c, d), segDist(c, a, b), segDist(d, a, b));
const step = (p, deg, mm) => [p[0] + mm * Math.cos(deg * R), p[1] - mm * Math.sin(deg * R)];
/* 打てるなら，かべ・池・わくまでの余裕(mm)。打てないなら −1 */
function clearance(C, p, q) {
  let m = Math.min(q[0], W - q[0], q[1], H - q[1]);
  if (m <= 0) return -1;
  for (const w of C.walls) { const d = segSeg(p, q, [w[0], w[1]], [w[2], w[3]]); if (d < 1e-9) return -1; m = Math.min(m, d); }
  for (const [x, y, r] of C.ponds) { const d = Math.hypot(q[0] - x, q[1] - y) - r; if (d <= 0) return -1; m = Math.min(m, d); }
  return m;
}
const toCup = (C, q) => Math.hypot(q[0] - C.cup[0], q[1] - C.cup[1]);
/* さいころで打つとき（距離は a，b，a+b cm）の平均打数。2mm の格子と3°きざみの向きで価値反復 */
function diceAverage(C) {
  const G = 2, nx = W / G, ny = H / G, N = nx * ny, nA = 120;
  const pos = i => [(i % nx) * G + G / 2, Math.floor(i / nx) * G + G / 2];
  const idx = q => Math.min(ny - 1, Math.floor(q[1] / G)) * nx + Math.min(nx - 1, Math.floor(q[0] / G));
  const T = new Int32Array(N * MAXCM * nA).fill(-1);
  for (let s = 0; s < N; s++) {
    const p = pos(s);
    for (let d = 1; d <= MAXCM; d++) for (let a = 0; a < nA; a++) {
      const q = step(p, a * 3, d * 10);
      if (clearance(C, p, q) < 0) continue;
      T[(s * MAXCM + d - 1) * nA + a] = toCup(C, q) <= GREEN ? -2 : idx(q);
    }
  }
  const V = new Float64Array(N).fill(15), best = new Float64Array(MAXCM), tee = idx(C.tee);
  let prev = 0;
  for (let it = 0; it < 60; it++) {
    for (let s = 0; s < N; s++) {
      for (let d = 0; d < MAXCM; d++) {
        let m = Infinity; const base = (s * MAXCM + d) * nA;
        for (let a = 0; a < nA; a++) { const t = T[base + a]; if (t === -1) continue; const w = t === -2 ? 0 : V[t]; if (w < m) m = w; }
        best[d] = m;
      }
      let sum = 0;
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) sum += Math.min(V[s], best[a - 1], best[b - 1], best[a + b - 1]);
      V[s] = 1 + sum / 36;
    }
    if (it > 3 && Math.abs(V[tee] - prev) < 1e-3) break;
    prev = V[tee];
  }
  return V[tee];
}
for (const C of COURSES) { C.dice = diceAverage(C); C.par = Math.ceil(C.dice); }
const modelPath = C => C.model.reduce((a, [deg, cm]) => [...a, step(a[a.length - 1], deg, cm * 10)], [C.tee]);
const dirName = deg => deg === 0 ? '右(0°)' : deg > 0 ? `上${deg}°` : `下${-deg}°`;

/* ===== 図 ===== */
const halo = 'stroke="#fff" stroke-width="0.9" paint-order="stroke"';
function pond([cx, cy, r], k = 1) {
  let s = circle(cx, cy, r, 'fill="#fff" stroke="none"');
  for (let c = -r * 1.41; c <= r * 1.41; c += 2.2) {
    /* 45°の斜線：中心からの距離 |c|/√2 < r の弦 */
    const d = Math.abs(c) / Math.SQRT2; if (d >= r) continue;
    const h = Math.sqrt(r * r - d * d), mx = cx + c / 2, my = cy + c / 2, u = h / Math.SQRT2;
    s += line(mx - u, my + u, mx + u, my - u, `stroke="#777" stroke-width="${0.25 / k}"`);
  }
  return s + circle(cx, cy, r, `stroke-width="${0.6 / k}" stroke-dasharray="${1.6 / k} ${1 / k}"`) + text(cx, cy, '池', Math.max(4.2, 3 / k), `font-weight="bold" ${halo}`);
}
/* scale 1 が原寸（生徒用） */
function course(C, { scale = 1, route = false } = {}) {
  const k = scale, pad = 1;
  let b = '';
  for (let y = 10; y < H; y += 10) b += line(0, y, W, y, `stroke="#aaa" stroke-width="${0.18 / k}" stroke-dasharray="0.6 1.6"`);
  b += rect(0, 0, W, H, `stroke-width="${0.6 / k}"`);
  for (const p of C.ponds) b += pond(p, k);
  for (const w of C.walls) b += line(w[0], w[1], w[2], w[3], `stroke-width="${2}" stroke-linecap="butt"`);
  const [tx, ty] = C.tee, [cx, cy] = C.cup;
  b += circle(cx, cy, GREEN, `stroke-width="${0.5 / k}"`) + circle(cx, cy, 0.9, 'fill="#000" stroke="none"');
  b += line(cx, cy, cx, cy - 13, `stroke-width="${0.5 / k}"`) + poly([[cx, cy - 13], [cx + 6, cy - 11], [cx, cy - 9]], 'fill="#000"');
  b += circle(tx, ty, 1.4, 'fill="#000"') + text(tx - 4.5, ty, 'T', Math.max(5, 3.4 / k), `font-weight="bold" ${halo}`);
  if (route) {
    const P = modelPath(C);
    C.model.forEach(([deg], i) => {
      const a = P[i], c = P[i + 1];
      b += arrow(a[0], a[1], c[0], c[1], 'stroke-width="0.9"', 4.5);
      const mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2;
      b += circle(mx, my, 3.6, 'fill="#fff" stroke-width="0.4"') + text(mx, my, i + 1, 4.8, 'font-weight="bold"');
    });
  }
  return `<svg style="flex:none" width="${(W + 2 * pad) * k}mm" height="${(H + 2 * pad) * k}mm" viewBox="${-pad} ${-pad} ${W + 2 * pad} ${H + 2 * pad}">${b}</svg>`;
}
/* ルールの見本：原寸の「上40°，5cm」と分度器 */
function sampleFig() {
  const w = 56, h = 40, o = [8, 35], deg = 40, len = 50, end = step(o, deg, len);
  let b = line(o[0], o[1], w - 2, o[1], 'stroke-dasharray="1.6 1" stroke-width="0.35"') + text(w - 3, o[1] + 2.6, '0°（右向き）', 2.8, 'text-anchor="end"');
  const rr = 24;
  b += `<path d="M ${o[0] + rr} ${o[1]} A ${rr} ${rr} 0 0 0 ${o[0] - 6} ${o[1] - Math.sqrt(rr * rr - 36)}" fill="none" stroke="#888" stroke-width="0.25"/>`;
  for (let t = 0; t <= 100; t += 10) { const p = step(o, t, rr), q = step(o, t, rr - 1.8); b += line(p[0], p[1], q[0], q[1], 'stroke="#888" stroke-width="0.25"'); }
  const a1 = step(o, 0, 11), a2 = step(o, deg, 11);
  b += `<path d="M ${a1[0]} ${a1[1]} A 11 11 0 0 0 ${a2[0].toFixed(2)} ${a2[1].toFixed(2)}" fill="none" stroke="#000" stroke-width="0.4"/>`;
  b += text(o[0] + 16.5, o[1] - 5, '上40°', 3.4, `font-weight="bold" ${halo}`);
  b += arrow(o[0], o[1], end[0], end[1], 'stroke-width="0.7"', 3);
  b += circle(o[0], o[1], 1.3, 'fill="#000"') + text((o[0] + end[0]) / 2 - 4, (o[1] + end[1]) / 2 - 3, '5cm', 3.6, `font-weight="bold" ${halo}`);
  return svg(w, h, b);
}
const scaleBar = () => {
  let b = line(2, 4, 102, 4, 'stroke-width="0.4"');
  for (let i = 0; i <= 10; i++) b += line(2 + i * 10, i % 5 === 0 ? 1.4 : 2.6, 2 + i * 10, 4, 'stroke-width="0.35"');
  return `<div style="display:flex;align-items:center;justify-content:center;gap:3mm">${`<svg width="104mm" height="5.5mm" viewBox="0 0 104 5.5">${b}</svg>`}<span class="small">← ものさしで<b>10cm</b>なら，正しい大きさです</span></div>`;
};

/* 記録欄 */
const record = (rows, n = 7) => `<table class="t" style="table-layout:fixed;line-height:1.3;flex:none"><tr style="font-size:8pt;line-height:1.2"><th style="width:22mm;padding:0;font-size:8pt">打</th>${Array.from({ length: n }, (_, i) => `<th style="padding:0;font-size:8pt">${i + 1}</th>`).join('')}</tr>${rows.map(r => `<tr style="height:5.6mm"><td style="padding:0;font-size:9pt">${r}</td>${'<td></td>'.repeat(n)}</tr>`).join('')}</table>`;
const ROWS = ['上・下と角度', '距離 cm'];
const head = C => `<div style="display:flex;justify-content:space-between;border-bottom:0.5mm solid #000;font-weight:bold"><span>コース${C.no}　${C.name}</span><span>パー ${C.par}　　自分の打数（　　）</span></div>`;

const scoreTable = `<table class="t"><tr><th>コース</th>${COURSES.map(c => `<th>${c.no}</th>`).join('')}<th>合計</th></tr>
<tr><td>パー</td>${COURSES.map(c => `<td>${c.par}</td>`).join('')}<td>${COURSES.reduce((a, c) => a + c.par, 0)}</td></tr>
<tr style="height:6.5mm"><td>打数</td>${COURSES.map(() => '<td></td>').join('')}<td></td></tr>
<tr style="height:6.5mm"><td>打数−パー</td>${COURSES.map(() => '<td></td>').join('')}<td></td></tr></table>`;

const page1 = `
<div class="rule" style="line-height:1.4;flex:none"><div class="row"><div class="col" style="gap:0"><h3>ルール（30秒で読めます）</h3><ol>
<li><b>向き</b>と<b>距離</b>を声に出して（例「上40°，5cm」），分度器と定規で線をかく。線の先がボールの新しい場所。</li>
<li>向きは<b>右向きを0°</b>として，上へ回すと「上○°」，下へ回すと「下○°」（0〜180°）。</li>
<li><b>OB</b>：線が<b>かべ</b>にふれる／線の先が<b>池</b>の中やふち，わくの外 → 打数に数えて，ボールは<b>元の場所</b>。池は飛びこせる。</li>
<li>線の先が<b>グリーン</b>（旗の円。円周の上もOK）に入れば上がり。</li>
<li>T からスタート。かいた線は消さない。</li></ol></div>
<div style="width:56mm">${sampleFig()}<div class="small center">分度器の中心をボールに，0°の線は<b>水平の点線</b>にそろえる</div></div></div></div>
<h2>ミッション1　練習（コース1・距離は1〜12cmの整数で自由）　めざせ2打！</h2>
<div class="small">練習の線は<b>点線</b>でかく。　①（上・下　　°，　　cm）②（上・下　　°，　　cm）③（上・下　　°，　　cm）</div>
${head(COURSES[0])}
${course(COURSES[0])}
${record(ROWS)}
<div class="box" style="line-height:1.55;flex:none"><b>ミッション2　さいころ勝負（2人・コース1→2→3）</b><br>
<span class="small">それぞれ<b>自分のプリント</b>に<b>実線</b>でかき，交代で1打ずつ。さいころを2個ふり，距離は<b>出た目 a cm，b cm，(a＋b) cm</b> のどれか（3と5なら 3・5・8cm）。向きは自由。各コースの下の表に記録し，角度と長さを確かめ合う。打数の少ない人の勝ち（同じなら引き分け）。7打で入らなければ8打とする。</span></div>
<div class="row" style="gap:3mm;flex:none">
<div class="col" style="flex:none;width:86mm;gap:1mm">${scoreTable}<div class="small" style="line-height:1.45">−1は<b>バーディー</b>，0はパー，＋1はボギー。</div></div>
<div class="col" style="gap:1mm"><div class="small" style="line-height:1.45"><b>勝つためのコツ</b>（まっすぐ届かないとき，どうやって向きと距離を決めた？）</div><div class="write" style="height:20mm"></div></div></div>
${scaleBar()}`;

const page2 = `
<div style="display:flex;flex-direction:column;gap:1.4mm">
${head(COURSES[1])}
${course(COURSES[1])}
${record(ROWS)}
${head(COURSES[2])}
${course(COURSES[2])}
${record(ROWS)}
<div class="small" style="line-height:1.55;flex:none"><b>ミッション3　キャディの作戦</b>　距離が1〜12cmの整数で自由なら，コース3は最少（　　）打。<br>
　①（上・下　　°，　　cm）②（上・下　　°，　　cm）③（上・下　　°，　　cm）<br>
<b>ミッション4　自分で作る</b>　ノート（罫線が0°の目印）に T・グリーン（半径1cm）・かべ・池をかいて，友だちと勝負！<br>
<b>考えよう</b>　1打目が「上45°」，2打目が「下30°」のとき，2本の線の間の角は（　　　）°。測る前に計算で予想しよう。<br>
<b>ふり返り</b>（ひとこと）：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿</div>
</div>`;

/* ===== 先生用 ===== */
const routeText = C => C.model.map(([d, cm], i) => `${i + 1}打目 ${dirName(d)}・${cm}cm`).join('　');
const ans = C => `<div class="col" style="flex:none;width:92mm;gap:0.8mm"><div><b>コース${C.no} ${C.name}</b>　理想 <b>${C.ideal}打</b>／パー${C.par}</div>${course(C, { scale: 0.5, route: true })}<div class="small">${routeText(C)}</div></div>`;

const teacher1 = `
<div class="box" style="line-height:1.55"><b>ねらい</b>：分度器で角の大きさを測ってかく，定規で長さをはかる（中1の図形の基本操作）。目で予想した角度と測った角度を比べる。三角形の角の感覚を使う。<br>
<b>準備</b>：このプリント，分度器・定規（全員），さいころ2個（2人に1組），ノート。<b>印刷は「実際のサイズ（100%）」で</b>。各ページの図の大きさは，1ページ下の10cmの線で確かめる。</div>
<table class="t"><tr><th style="width:22mm">時間</th><th>流れ</th></tr>
<tr><td>0〜7分</td><td class="l">ルール説明。黒板用分度器で「上40°」「下30°」をかいて見せる。分度器は<b>中心と0°の線</b>を合わせる。</td></tr>
<tr><td>7〜15分</td><td class="l">ミッション1（練習）。2打で入った人の角度と距離を聞いてみる。</td></tr>
<tr><td>15〜37分</td><td class="l">ミッション2（さいころ勝負）。コース1〜3を順に。相手の測り方を必ず確かめ合う。</td></tr>
<tr><td>37〜45分</td><td class="l">ミッション3か4。早い班はノートに新コース。</td></tr>
<tr><td>45〜50分</td><td class="l">打数−パーの合計で表彰。「考えよう」の答え合わせ。ふり返り。</td></tr></table>
<h2>模範ルート（距離を自由に選べる場合。図は半分の大きさ）</h2>
<div class="row" style="justify-content:space-between">${ans(COURSES[0])}${ans(COURSES[1])}</div>
<div class="row" style="justify-content:space-between">${ans(COURSES[2])}
<div class="col"><div class="box small" style="line-height:1.5"><b>さいころ勝負の目安</b>（3°きざみのねらいで，いつも一番よい選び方をしたときの平均打数を計算した値）<br>${COURSES.map(c => `コース${c.no}：約${c.dice.toFixed(1)}打`).join('　')}<br>パーは，これを切り上げた数。</div>
<div class="box small" style="line-height:1.5"><b>考えよう</b>の答え：<b>105°</b>。折れる点で，1本目をもどる向きは左下（水平から45°），2本目は右下（水平から30°）。下側の水平な直線の角 180°−45°−30°＝105°。平行な水平線の錯角（中2で習う）で説明できる。</div></div></div>`;

const teacher2 = `
<h2>つまずきと声かけ</h2>
<table class="t"><tr><th style="width:62mm">つまずき</th><th>声かけ</th></tr>
<tr><td class="l">分度器の中心がボールからずれる</td><td class="l">「中心の穴の中に黒い点が見える？」と確かめる。</td></tr>
<tr><td class="l">内側と外側の目もりを読みまちがえる</td><td class="l">「90°より小さい角になるはず？大きいはず？」と先に見当をつけさせる。</td></tr>
<tr><td class="l">下向きの角がかけない</td><td class="l">分度器を上下ひっくり返して，0°の線を水平に合わせ直す。</td></tr>
<tr><td class="l">かべの手前ぎりぎりで判定がもめる</td><td class="l">線がかべの黒い部分にふれたらOB。2人で見て，わからなければOBにしない。</td></tr>
<tr><td class="l">距離が長い目ばかりで入らない</td><td class="l">「a，b，a＋b のどれでもいい。一度はなれて打ち直す道もあるよ」</td></tr></table>
<div class="box small" style="line-height:1.55"><b>盛り上げ方</b>：「OB！」は全員で楽しく。コース2の1打目を打つ前に，クラスで「何度にする？」と予想を出し合うと，角の見当が育つ。上級ルールとして，「分度器を当てる前に角度を言い当てる。差が5°以内なら，次の1打はOBをなしにできる」を足してもよい。<br>
<b>確かめたこと</b>：模範ルートは，角度が±1°，長さが±1mm ずれても，かべと池に当たらず，グリーンに入る（全部の組み合わせを計算で確かめた）。理想打数より少ない打数では入らないことも，1°きざみ・1cm きざみで全部調べて確かめた（実際の手では，ずれが出る）。</div>`;

module.exports = {
  id: 'golf3', no: 7, title: '角度と距離のゴルフ', kind: 'ゴルフ', grade: '中1〜', prep: '分度器・定規・鉛筆・さいころ2個',
  lead: '分度器と定規でねらえ。原寸大のコースで，さいころ勝負',
  student: [page1, page2], teacher: [teacher1, teacher2],
  verify() {
    const bad = m => { throw new Error(m); };
    /* 上がれる最少打数（1°きざみ・1cmきざみの総当たり） */
    const within = (C, p, left) => {
      for (let a = 0; a < 360; a++) for (let d = 1; d <= MAXCM; d++) {
        const q = step(p, a, d * 10);
        if (left === 1) { if (toCup(C, q) <= GREEN && clearance(C, p, q) >= 0) return true; }
        else if (clearance(C, p, q) >= 0 && (toCup(C, q) <= GREEN || within(C, q, left - 1))) return true;
      }
      return false;
    };
    for (const C of COURSES) {
      if (C.model.length !== C.ideal) bad(`コース${C.no} 模範ルートの打数`);
      for (const [d, cm] of C.model) if (!(Number.isInteger(cm) && cm >= 1 && cm <= MAXCM && Math.abs(d) < 180)) bad(`コース${C.no} 角度か距離`);
      /* ±1°・±1mm のすべての組み合わせ */
      const n = C.model.length;
      for (let m = 0; m < 4 ** n; m++) {
        let p = C.tee;
        for (let i = 0; i < n; i++) {
          const q = step(p, C.model[i][0] + ((m >> (2 * i)) & 1 ? 1 : -1), C.model[i][1] * 10 + ((m >> (2 * i + 1)) & 1 ? 1 : -1));
          if (clearance(C, p, q) < 0) bad(`コース${C.no} 模範ルートが障害物に当たる`);
          if (i < n - 1 && toCup(C, q) <= GREEN) bad(`コース${C.no} 早く上がってしまう`);
          p = q;
        }
        if (toCup(C, p) > GREEN) bad(`コース${C.no} 模範ルートがグリーンに入らない ${toCup(C, p).toFixed(1)}`);
      }
      const P = modelPath(C);
      P.slice(1).forEach((q, i) => { if (clearance(C, P[i], q) < 5) bad(`コース${C.no} 模範ルートの余裕が小さい`); });
      /* 理想打数より少なくは上がれない（1打はすべての方向，2打まではコース3で確認） */
      if (within(C, C.tee, C.ideal - 1)) bad(`コース${C.no} もっと少ない打数で上がれる`);
      if (C.ponds.some(([x, y, r]) => Math.hypot(C.tee[0] - x, C.tee[1] - y) <= r || Math.hypot(C.cup[0] - x, C.cup[1] - y) <= r + GREEN)) bad(`コース${C.no} 池が T かグリーンに重なる`);
      if (!(C.dice >= C.ideal && C.dice < 8)) bad(`コース${C.no} さいころの平均打数 ${C.dice}`);
    }
    /* 「考えよう」の角 */
    const v1 = [-Math.cos(45 * R), -Math.sin(45 * R)], v2 = [Math.cos(-30 * R), Math.sin(-30 * R)];
    if (Math.abs(Math.acos(v1[0] * v2[0] + v1[1] * v2[1]) / R - 105) > 1e-6) bad('角の答え');
  },
};
