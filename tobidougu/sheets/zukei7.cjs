/* 学校の高さを測れ：影・鏡・45°の三角形。雨の日は縮図の机上ミッション */
const L = require('../lib.cjs');
const { svg, line, circle, rect, text, poly, f, R } = L;

/* ───── 机上ミッションの数値（単位 m）。図も答えもここから作る ───── */
const Q1 = { shadow: 13.0, stick: 1.3, scale: 200, pt: 2 };            // 影（上から見た地図）
const Q2 = { d: 2.0, D: 12.0, e: 1.5, scale: 100, pt: 2 };             // 鏡（横から見た図）
const Q3 = { D: 11.0, e: 1.4, scale: 200, pt: 2 };                     // 45°
const Q4 = { D: 20, e: 1.5, deg: 35, scale: 250, pt: 3 };              // 縮図を自分でかく
const Q5 = { ground: 6.0, wall: 1.2, stick: 0.8, pt: 4 };              // 影が壁にかかる
const Q6 = { e: 1.5, d1: 1.2, d2: 1.6, s: 4, pt: 4 };                  // 足もとに行けない
const ANS = {
  1: Q1.shadow / Q1.stick,
  2: Q2.e * Q2.D / Q2.d,
  3: Q3.D + Q3.e,
  4: Q4.e + Q4.D * Math.tan(Q4.deg * R),
  5: Q5.wall + Q5.ground / Q5.stick,
  6: Q6.e * Q6.s / (Q6.d2 - Q6.d1),
};
const mm = (m, scale) => m * 1000 / scale;
const d1 = v => v.toFixed(1);
const SCORE = [[3, 5], [6, 3], [10, 2], [20, 1]];   // 誤差の割合(%)以下 → 点
const blank = (w = 16) => `<span style="display:inline-block;width:${w}mm;border-bottom:0.3mm solid #000">&nbsp;</span>`;

/* ───── 図の部品（y は下向き。g は地面の高さ） ───── */
const ground = (x1, x2, g) => { let s = line(x1, g, x2, g, 'stroke-width="0.6"'); for (let x = x1; x < x2 - 1; x += 3) s += line(x + 2, g, x, g + 2, 'stroke="#666" stroke-width="0.2"'); return s; };
const ray = (x1, y1, x2, y2) => line(x1, y1, x2, y2, 'stroke-width="0.35" stroke-dasharray="1.8 1"');
/* 人：目の位置が (x, g−eh) */
const person = (x, g, eh, dir = 1) => { const r = Math.min(eh * 0.1, 2.2), hx = x - dir * r, hy = g - eh, neck = hy + r, hip = g - eh * 0.45; return circle(hx, hy, r, 'fill="#fff"') + circle(x - dir * r * 0.4, hy, 0.45, 'fill="#000"') + line(hx, neck, hx, hip) + line(hx, hip, hx - r, g) + line(hx, hip, hx + r, g) + line(hx, neck + eh * 0.08, hx + dir * r * 1.6, neck + eh * 0.2); };
const building = (x, g, w, h) => { let s = rect(x, g - h, w, h, 'fill="#eee"'); for (let j = 1; j * 6 + 4 < h; j++) for (let i = 0; (i + 1) * 5 < w; i++) s += rect(x + 1.5 + i * 5, g - j * 6 - 2, 3, 3.5, 'stroke-width="0.2"'); return s; };
const lab = (x, y, s, size = 3.4, o = 'font-weight="bold"') => text(x, y, s, size, o);
const span = (x1, y, x2, s) => line(x1, y, x2, y, 'stroke-width="0.2"') + line(x1, y - 1.2, x1, y + 1.2, 'stroke-width="0.2"') + line(x2, y - 1.2, x2, y + 1.2, 'stroke-width="0.2"') + lab((x1 + x2) / 2, y + 2.6, s, 3);
const vspan = (x, y1, y2, s, side = -1) => line(x, y1, x, y2, 'stroke-width="0.2"') + line(x - 1.2, y1, x + 1.2, y1, 'stroke-width="0.2"') + line(x - 1.2, y2, x + 1.2, y2, 'stroke-width="0.2"') + lab(x + side * 2.6, (y1 + y2) / 2, s, 3.4);

/* 方法の図（61×45 でかいて，57mm 幅にちぢめる） */
const small = inner => `<svg width="57mm" height="42mm" viewBox="0 0 61 45">${inner}</svg>`;
const arc = (cx, cy, r, a1, a2) => `<path d="M ${f(cx + r * Math.cos(a1))} ${f(cy + r * Math.sin(a1))} A ${r} ${r} 0 0 1 ${f(cx + r * Math.cos(a2))} ${f(cy + r * Math.sin(a2))}" fill="none" stroke="#000" stroke-width="0.4"/>`;
const figShadow = () => { const g = 38, H = 28, L1 = 24, h = 9, l = h * L1 / H; return small(ground(0, 61, g) + building(7, g, 13, H) + ray(20, g - H, 20 + L1, g) + line(20, g, 20 + L1, g, 'stroke-width="1.6" stroke="#555"') + line(47, g, 47, g - h, 'stroke-width="0.9"') + ray(47, g - h, 47 + l, g) + line(47, g, 47 + l, g, 'stroke-width="1.6" stroke="#555"') + vspan(4.5, g - H, g, 'H') + span(20, g + 3, 20 + L1, '影 L') + lab(44.5, g - h / 2, 'h') + span(47, g + 3, 47 + l, '影 l') + lab(46, 8, '太陽の光は平行', 3, '') + lab(46, 13, '↘　↘　↘', 3.4, '')); };
const figMirror = () => { const g = 38, e = 12, d = 11, D = 25, H = e * D / d, x0 = 9, m = x0 + d, a = Math.atan2(e, d); return small(ground(0, 61, g) + person(x0, g, e) + building(m + D, g, 9, H) + line(m - 3, g - 0.4, m + 3, g - 0.4, 'stroke-width="1.6"') + ray(x0, g - e, m, g) + ray(m, g, m + D, g - H) + arc(m, g, 5.5, Math.PI, Math.PI + a) + arc(m, g, 5.5, -a, 0) + vspan(4.5, g - e, g, 'e') + span(x0, g + 3, m, 'd') + span(m, g + 3, m + D, 'D') + vspan(56.5, g - H, g, 'H', 1) + lab(m, g - 8, '鏡', 3, '')); };
const figTri = () => { const g = 38, e = 9, D = 26, H = e + D, x0 = 12; return small(ground(0, 61, g) + person(x0, g, e) + building(x0 + D, g, 12, H) + poly([[x0, g - e], [x0 + 8, g - e], [x0 + 8, g - e - 8]], 'fill="#ddd" stroke-width="0.45"') + ray(x0, g - e, x0 + D, g - H) + line(x0, g - e, x0 + D, g - e, 'stroke-width="0.25" stroke-dasharray="0.8 0.8"') + lab(x0 + 13, g - e - 4, '45°', 3) + vspan(5, g - e, g, 'e') + span(x0, g + 3, x0 + D, 'D') + vspan(54, g - H, g, 'H', 1)); };
const figTool = () => svg(40, 30, poly([[6, 24], [28, 24], [28, 2]], 'fill="#ddd" stroke-width="0.5"') + line(28, 2, 6, 24, 'stroke-width="0.9"') + rect(25.5, 21.5, 2.5, 2.5, 'stroke-width="0.25"') + line(28, 2, 31, 2, 'stroke-width="0.25"') + line(31, 2, 31, 25, 'stroke-width="0.3"') + circle(31, 27, 2.2, 'stroke-width="0.6"') + lab(12, 27.5, '目はここ', 2.8, '') + lab(9, 9, '斜めの辺の', 2.8, '') + lab(9, 13, '先を見る', 2.8, '') + lab(36, 14, '糸', 2.8, '') + lab(36.5, 27, '5円', 2.8, ''));

/* ───── 机上ミッションの図（縮尺どおり） ───── */
const desk1 = () => { const len = mm(Q1.shadow, Q1.scale), a = 25 * R, px = 14, py = 8, ex = px + len * Math.cos(a), ey = py + len * Math.sin(a); return svg(92, 44, rect(0.5, 0.5, 91, 43, 'stroke-width="0.25"') + rect(3, 24, 26, 14, 'fill="#eee"') + lab(16, 31, '体育館', 3, '') + line(px, py, ex, ey, 'stroke-width="1.4" stroke="#777"') + circle(px, py, 1.3, 'fill="#000"') + circle(ex, ey, 0.6, 'fill="#000"') + lab(px, py - 4, 'ポール', 3) + lab(ex + 4, ey + 4, '影の先', 3) + lab(75, 6, `上から見た地図 1/${Q1.scale}`, 2.8, '')); };
const desk2 = () => { const k = v => mm(v, Q2.scale), g = 31, x0 = 8, m = x0 + k(Q2.d), w = m + k(Q2.D), e = k(Q2.e), top = 6, up = (w - m) * e / (m - x0), t = (g - top) / up; return svg(186, 38, ground(0, 186, g) + person(x0, g, e) + rect(w, top, 14, g - top, 'fill="#eee"') + poly([[w, top + 3], [w + 4, top - 2], [w + 9, top + 3], [w + 14, top - 2]], '', false) + lab(w + 7, 15, '？m', 3.6) + lab(w + 7, 2.5, 'まだ上がある', 2.8, '') + line(m - 3.5, g - 0.4, m + 3.5, g - 0.4, 'stroke-width="1.6"') + lab(m, g + 5, '鏡', 3, '') + ray(x0, g - e, m, g) + ray(m, g, m + (w - m) * t, top) + circle(x0, g, 0.6, 'fill="#000"') + circle(m, g, 0.6, 'fill="#000"') + circle(w, g, 0.6, 'fill="#000"') + lab(x0 - 2, g + 5, '人', 3, '') + lab(w, g + 5, '校舎のかべ', 3, '') + lab(100, 7, `横から見た図 1/${Q2.scale}`, 2.8, '')); };
const desk3 = () => { const k = v => mm(v, Q3.scale), g = 36, x0 = 14, w = x0 + k(Q3.D), e = k(Q3.e); return svg(92, 44, rect(0.5, 0.5, 91, 43, 'stroke-width="0.25"') + ground(4, 88, g) + person(x0, g, e) + rect(w, 10, 10, g - 10, 'fill="#eee"') + poly([[w, 12], [w + 3, 8], [w + 7, 12], [w + 10, 8]], '', false) + lab(w + 5, 18, '？', 4) + ray(x0, g - e, x0 + (g - e - 10), 10) + line(x0, g - e, w, g - e, 'stroke-width="0.25" stroke-dasharray="0.8 0.8"') + lab(x0 + 9, g - e - 3, '45°', 3) + circle(x0, g, 0.6, 'fill="#000"') + circle(w, g, 0.6, 'fill="#000"') + lab(72, 40.5, `横から見た図 1/${Q3.scale}`, 2.8, '')); };
const desk5 = () => { const g = 28, k = 2.6, x0 = 20, gl = Q5.ground * k, hw = Q5.wall * k, H = ANS[5] * k, w = x0 + gl; return svg(92, 36, ground(0, 92, g) + line(x0, g, x0, g - H + 3, 'stroke-width="0.9"') + circle(x0, g - H + 3, 3, 'fill="#eee"') + rect(w, g - 15, 5, 15, 'fill="#eee"') + ray(x0, g - H, w, g - hw) + line(x0, g, w, g, 'stroke-width="1.6" stroke="#777"') + line(w, g, w, g - hw, 'stroke-width="1.6" stroke="#777"') + span(x0, g + 2.5, w, `${d1(Q5.ground)}m`) + lab(w + 13, g - hw / 2 - 0.5, `影 ${d1(Q5.wall)}m`, 3) + lab(w + 2.5, g - 18, 'かべ', 3, '') + lab(x0 - 7, g - 14, '木', 3.4) + lab(70, 6, '1mの棒の影は', 3, '') + lab(70, 10.5, `${Q5.stick}m`, 3.2)); };
const desk6 = () => { const g = 27, H = 22, k = 2.3, e = Q6.e * k, m1 = 62, m2 = m1 - Q6.s * k * 1.6, tx = 78; const p1x = m1 - Q6.d1 * k * 2.2, p2x = m2 - Q6.d2 * k * 2.2; return svg(92, 36, ground(0, 92, g) + rect(tx, g - H, 8, H, 'fill="#eee"') + lab(tx + 4, g - H - 3, '塔', 3) + lab(72, g + 4.5, '～川～', 3, '') + line(m1 - 2.5, g - 0.4, m1 + 2.5, g - 0.4, 'stroke-width="1.6"') + line(m2 - 2.5, g - 0.4, m2 + 2.5, g - 0.4, 'stroke-width="1.6"') + lab(m1, g - 3, '鏡①', 2.8) + lab(m2, g - 3, '鏡②', 2.8) + person(p1x, g, e * 2) + person(p2x, g, e * 2) + span(m2, g + 4, m1, `${Q6.s}m`) + lab(30, 5, `目の高さ ${Q6.e}m。人と鏡の間は`, 3, '') + lab(30, 10, `①のとき ${Q6.d1}m，②のとき ${Q6.d2}m`, 3, '')); };

/* ───── 生徒用 ───── */
const p1 = `
<div class="rule"><h3>ルール（30秒で読める）</h3>
<p>直接はとどかない高さを，<b>相似な三角形</b>ではかる。<b>班対抗</b>で，本当の高さにいちばん近い班が勝ち。道具は下の3つから選ぶ。</p></div>
<div class="box" style="border-width:0.8mm"><b>⚠ 安全のきまり（守れない班は0点）</b><br>
・<b>太陽は絶対に見ない</b>。影だけを見る。鏡で太陽の光を人に向けない。<br>
・<b>道路・駐車場・車の通る所に出ない</b>。先生が決めた場所の中だけではかる。高い所に登らない。<br>
・上を見ながら下がらない。下がるときは，班の人が後ろを見る。鏡は先生がわたした物を使う。</div>
<div class="row" style="gap:1.5mm">
<div class="col box" style="gap:0;padding:1mm"><div class="center"><b>方法1　影</b></div>${figShadow()}<p class="small">同じ時こくに，1mの棒の影もはかる。</p><p class="small">H : h ＝（　　）:（　　）</p></div>
<div class="col box" style="gap:0;padding:1mm"><div class="center"><b>方法2　鏡</b></div>${figMirror()}<p class="small">鏡のまん中にてっぺんが見えるまで動く。</p><p class="small">H : e ＝（　　）:（　　）</p></div>
<div class="col box" style="gap:0;padding:1mm"><div class="center"><b>方法3　45°の三角形</b></div>${figTri()}<p class="small">斜めの辺の先にてっぺんが見える所に立つ。</p><p class="small">H ＝（　　）＋（　　）</p></div></div>
<div class="row" style="align-items:center"><div class="col"><p><b>45°の道具の作り方</b>：正方形の紙を対角線で半分に折る。角に糸で5円玉をつける。</p><p>糸がたての辺と<b>平行</b>になるように持つと，下の辺が水平になる。</p><p><b>わけを書こう</b>：45°のとき D と（H−e）が同じ長さになるのは，</p><div class="write" style="height:11mm"></div></div><div style="flex:none">${figTool()}</div></div>
<h2>ミッション1　練習：答え合わせのできる高さで腕試し（全員）</h2>
<p>教室のドアや黒板の上のはしを，<b>2つの方法</b>ではかる。そのあと巻き尺で確かめる。</p>
<table class="t"><tr><th style="width:24mm">方法</th><th>はかった長さ（図の文字と数）</th><th style="width:40mm">式と答え</th><th style="width:20mm">巻き尺</th><th style="width:20mm">ちがい</th></tr>
<tr style="height:12mm"><td>鏡</td><td></td><td></td><td rowspan="2"></td><td></td></tr><tr style="height:12mm"><td>45°</td><td></td><td></td><td></td></tr></table>
<p>自分の目の高さ e ＝ ${blank(18)} m（床から目まで。班の人にはかってもらう）</p>`;

const scoreText = SCORE.map(([p, s]) => `${p}%以内 <b>${s}点</b>`).join('，');
const p2 = `
<div class="rule"><h3>ミッション2　班対抗 高さグランプリ（20分）</h3>
<p>● 先生が決めた3つのお題をはかる。方法はお題ごとに班で選んでよい。順番も自由。</p>
<p>● 1つのお題は，<b>人をかえて3回</b>はかり，<b>中央値</b>（まん中の値）を班の答えにする。</p>
<p>● 時間内に答えを先生に出す。出したあとは直せない。本当の高さは全部の班が出したあとに発表。</p>
<p>● <b>誤差の割合</b>＝（答えと本当の値の差）÷ 本当の値 × 100（%）。${scoreText}，それより大は0点。</p>
<p>● ほかの班に数を聞く，お題の高さを巻き尺で直接はかるのは反則。合計点が多い班の勝ち。同点は誤差の割合の合計が小さい班。</p></div>
<table class="t"><tr><th style="width:30mm"></th><th>お題①</th><th>お題②</th><th>お題③</th></tr>
${[['何の高さ', 9], ['方法', 8], ['はかった長さ（図の文字と数）', 22], ['1回目の答え（m）', 9], ['2回目（m）', 9], ['3回目（m）', 9], ['班の答え＝中央値', 10], ['本当の高さ（m）', 9], ['誤差の割合（%）', 10], ['点', 9]].map(([n, h]) => `<tr style="height:${h}mm"><td class="small">${n}</td><td></td><td></td><td></td></tr>`).join('')}</table>
<p class="big">班の合計（　　　）点</p>
<p><b>作戦を書こう</b>：誤差がいちばん大きかった原因は？ どうすれば小さくできる？（人と鏡の距離は長いほうがいい？ 短いほうがいい？）</p>
<div class="write" style="height:22mm"></div>
<div class="box"><b>自分で作る</b>：この3つ<b>以外</b>の「高さのはかり方」を1つ考え，図と式をかこう。<div style="height:24mm"></div></div>
<p>ふり返り：${blank(160)}</p>`;

const ansLine = (n, extra = '') => `<p>${extra}式（　　　　　　　　　）　答え（　　　　）m</p>`;
const head = (n, t, pt) => `<b>${n}　${t}</b>（${pt}点）`;
const div = s => `<div>${s}</div>`;
const p3 = `
<div class="rule" style="padding:1mm 3mm"><b>ミッション3　雨の日・机の上の測量</b>　定規と分度器でお題を解く。答えと正しい値の差が 0.3m以内（①と④は0.6m以内）なら，その問題の点。　<b>得点（　　　）／${[Q1, Q2, Q3, Q4, Q5, Q6].reduce((s, q) => s + q.pt, 0)}点</b></div>
<div>${head('①', `鏡：校舎の高さは？（目の高さ ${Q2.e}m）`, Q2.pt)}<span class="small">　人〜鏡，鏡〜かべの●の間を定規ではかる。</span>${desk2()}${ansLine(1)}</div>
<div class="row"><div class="col" style="gap:0.5mm">${div(head('②', `影：ポールの高さは？`, Q1.pt))}<div class="small">同じ時こく，1mの棒の影は ${Q1.stick}m。</div>${desk1()}${ansLine(2)}</div>
<div class="col" style="gap:0.5mm">${div(head('③', `45°：建物の高さは？`, Q3.pt))}<div class="small">目の高さ ${Q3.e}m。●と●の間をはかる。</div>${desk3()}${ansLine(3)}</div></div>
<div>${head('④', '縮図を自分でかけ', Q4.pt)}　校舎から <b>${Q4.D}m</b> はなれ，目の高さ <b>${Q4.e}m</b> から屋上を見上げると，水平から <b>${Q4.deg}°</b>。
<div class="row"><div style="flex:none">${svg(122, 61, rect(0.5, 0.5, 121, 60, 'stroke-width="0.25" stroke-dasharray="1.5 1"') + line(8, 57, 116, 57, 'stroke-width="0.25"') + circle(10, 57, 0.8, 'fill="#000"') + lab(24, 54, '目の位置（この線は水平）', 3, '') + lab(95, 6, `ここにかく 1/${Q4.scale}`, 2.8, ''))}</div>
<div class="col small" style="gap:3mm"><p>${Q4.D}m は図では（　　　）cm。</p><p>図の高さは（　　　）cm → 実際は（　　　）m。</p><p>目の高さをたして，屋上は<br>（　　　　）m。</p></div></div></div>
<div class="row"><div class="col" style="gap:0.5mm">${div(head('⑤', '本気：影が壁にかかった木', Q5.pt))}<div class="small">木の影が，地面からかべに上った。木の高さは？</div>${desk5()}<div style="height:6mm"></div>${ansLine(5)}</div>
<div class="col" style="gap:0.5mm">${div(head('⑥', '本気：川の向こうの塔', Q6.pt))}<div class="small">鏡①で見て，塔から${Q6.s}m遠い鏡②でも見た。塔の高さは？</div>${desk6()}<div style="height:6mm"></div>${ansLine(6)}</div></div>`;

/* ───── 先生用 ───── */
const flowSun = [
  ['0〜6分', '安全のきまりを読み合わせる。相似の図を黒板にかき，3つの方法の式を確認。45°の道具を折る。'],
  ['6〜14分', 'ミッション1（教室内で練習）。2つの方法と巻き尺を比べる。大きくずれた班は図と対応する長さを確かめる。'],
  ['14〜18分', '外へ移動。測る範囲と立入禁止の場所を指さして確認する。'],
  ['18〜38分', 'ミッション2 高さグランプリ。先生は全体が見える位置に立つ。'],
  ['38〜45分', '教室へ。正しい高さを発表し，誤差の割合と点を計算。'],
  ['45〜50分', '勝った班の作戦を聞く。作戦とふり返りを書く。'],
];
const flowRain = [['0〜6分', '3つの方法の式を確認（1ページ目）。'], ['6〜14分', 'ミッション1を教室内で行う。'], ['14〜40分', 'ミッション3（3ページ目）。①〜④は全員，⑤⑥は班で相談。'], ['40〜50分', '答え合わせと得点。2ページ目の「自分で作る」を見せ合う。']];
const tb = a => `<table class="t">${a.map(([x, y]) => `<tr><td style="width:22mm">${x}</td><td class="l">${y}</td></tr>`).join('')}</table>`;
const t1 = () => `
<div class="box"><b>ねらい</b>：相似な三角形の対応する辺の比を使い，直接はかれない高さを求める。測定値には誤差があることを知り，中央値と誤差の割合で比べる。<br>
<b>準備</b>（班に）：割れにくい鏡（またはふちをテープでおおった鏡）1，巻き尺（10m以上）1，1mの棒1，正方形の紙（折り紙か大きめの厚紙）2，糸と5円玉，電卓。<br>
<b>前日まで</b>：お題を3つ決め（例：体育館のバスケットの板の下のはし，渡りろうかの屋根，校舎の屋上のふち），本当の高さを調べておく（図面，上から巻き尺を下ろす，レーザー距離計など。<b>生徒を高い所に登らせない</b>）。お題は「真下の点まで平らな地面で近づける所」にする。45°の方法では高さと同じくらい離れる場所が必要。</div>
<div class="box small"><b>安全</b>：太陽を見せない（影の方法は影だけを見る）。車の通る場所，窓の下で物が落ちうる場所，段差の多い場所を範囲から外す。暑さ指数が高い日は屋外をやめ，雨の日の流れにする。</div>
<h2>50分の流れ（晴れの日）</h2>${tb(flowSun)}
<h2>50分の流れ（雨の日・外に出られない日）</h2>${tb(flowRain)}
<h2>方法の式（1ページ目の答え）</h2>
<p>影：H : h ＝ <b>L : l</b>　→　H＝h×L÷l　　鏡：H : e ＝ <b>D : d</b>　→　H＝e×D÷d　　45°：H ＝ <b>D ＋ e</b></p>
<p>45°のわけ：目・てっぺん・かべの点でできる三角形は，角が 90°，45°，45° の<b>直角二等辺三角形</b>だから，D＝H−e。</p>`;

const t2 = () => `
<h2>ミッション3の答え</h2>
<table class="t"><tr><th></th><th>式</th><th>答え</th><th>点</th></tr>
<tr><td>① 鏡</td><td class="l">図で d＝${mm(Q2.d, Q2.scale) / 10}cm → ${Q2.d}m，D＝${mm(Q2.D, Q2.scale) / 10}cm → ${Q2.D}m。${Q2.e}×${Q2.D}÷${Q2.d}</td><td><b>${d1(ANS[2])}m</b></td><td>${Q2.pt}</td></tr>
<tr><td>② 影</td><td class="l">図で ${mm(Q1.shadow, Q1.scale) / 10}cm → ${Q1.shadow}m。${Q1.shadow}÷${Q1.stick}×1</td><td><b>${d1(ANS[1])}m</b></td><td>${Q1.pt}</td></tr>
<tr><td>③ 45°</td><td class="l">図で ${mm(Q3.D, Q3.scale) / 10}cm → ${Q3.D}m。${Q3.D}＋${Q3.e}</td><td><b>${d1(ANS[3])}m</b></td><td>${Q3.pt}</td></tr>
<tr><td>④ 縮図</td><td class="l">${Q4.D}m は ${mm(Q4.D, Q4.scale) / 10}cm。高さは約 ${d1(mm(Q4.D, Q4.scale) / 10 * Math.tan(Q4.deg * R))}cm → 約${d1(Q4.D * Math.tan(Q4.deg * R))}m。＋${Q4.e}m</td><td><b>約${d1(ANS[4])}m</b></td><td>${Q4.pt}</td></tr>
<tr><td>⑤ 壁の影</td><td class="l">壁の影の高さより上の部分 x は，x÷${d1(Q5.ground)}＝1÷${Q5.stick} → x＝${d1(Q5.ground / Q5.stick)}。これに壁の ${Q5.wall}m をたす</td><td><b>${d1(ANS[5])}m</b></td><td>${Q5.pt}</td></tr>
<tr><td>⑥ 川の塔</td><td class="l">鏡①から塔まで ${Q6.d1}H÷${Q6.e}，鏡②から ${Q6.d2}H÷${Q6.e}。その差が ${Q6.s}m → (${Q6.d2}−${Q6.d1})×H÷${Q6.e}＝${Q6.s}</td><td><b>${d1(ANS[6])}m</b></td><td>${Q6.pt}</td></tr></table>
<p class="small">3ページ目は<b>等倍（100%）</b>で印刷する。縮小すると図の長さがずれる（④の点線の枠の横はばが 12.1cm になるか確かめる）。</p>
<h2>誤差の話し合いのヒント</h2>
<ul><li>鏡：人と鏡の間 d が短いと，数cm のちがいが大きな誤差になる（d が 50cm で 5cm ずれると約10%）。<b>d を長くとる</b>とよい。鏡のまん中に印をつける。</li>
<li>45°：糸がゆれると角がずれる。目の高さ e をたし忘れやすい。地面が坂だとずれる。</li>
<li>影：影の先がぼやける。棒を地面に垂直に立てる。お題と<b>同じ時こく</b>にはかる（影の長さは変わる）。</li></ul>
<h2>つまずきと声かけ</h2>
<ul><li>どの辺とどの辺が対応するかで迷う →「まず2つの三角形だけを抜き出してかこう。直角はどこ？」。</li>
<li>D を「鏡から目まで」のような斜めの長さではかる →「地面にそった長さだね」。</li>
<li>⑤ができない →「壁がなかったら影はどこまで伸びる？」（あと ${(Q5.wall * Q5.stick).toFixed(2)}m）。別の解き方：(${d1(Q5.ground)}＋${(Q5.wall * Q5.stick).toFixed(2)})÷${Q5.stick}＝${d1(ANS[5])}。</li></ul>
<h2>盛り上げ方</h2>
<ul><li>本当の高さは，班の答えを黒板に全部並べてから発表する。発表は「十の位から1けたずつ」。</li>
<li>全班の答えの中央値が，本当の値にどれだけ近いかも比べると面白い（1班だけの答えより近くなるか？）。</li></ul>`;

module.exports = {
  id: 'zukei7', no: 31,
  title: '学校の高さを測れ',
  kind: '図形', grade: '中3', prep: '鏡・巻き尺・紙と糸',
  lead: '影，鏡，紙の三角形。校舎の高さにいちばん近い班はどこだ',
  student: [p1, p2, p3],
  get teacher() { return [t1(), t2()]; },
  verify() {
    const need = (c, m) => { if (!c) throw new Error('zukei7: ' + m); };
    const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
    need(near(ANS[1], 10) && near(ANS[2], 9) && near(ANS[3], 12.4) && near(ANS[4], 15.5, 0.05) && near(ANS[5], 8.7) && near(ANS[6], 15), '答え ' + Object.values(ANS));
    /* 鏡：入射角と反射角が等しい */
    need(near(Math.atan2(Q2.e, Q2.d), Math.atan2(ANS[2], Q2.D)), '鏡の角');
    /* 2か所の鏡：塔までの距離の差が s */
    need(near(ANS[6] * Q6.d2 / Q6.e - ANS[6] * Q6.d1 / Q6.e, Q6.s), '川の塔');
    /* 壁の影：太陽光の傾きが棒と同じ */
    need(near((ANS[5] - Q5.wall) / Q5.ground, 1 / Q5.stick), '壁の影');
    /* 縮図が紙に入る */
    need(mm(Q4.D, Q4.scale) <= 106 && mm(Q4.D, Q4.scale) * Math.tan(Q4.deg * R) <= 58, '④が枠に入らない');
    need(8 + mm(Q2.d + Q2.D, Q2.scale) + 20 <= 186 && 14 + mm(Q1.shadow, Q1.scale) <= 92, '図がはみ出す');
    need(SCORE.every((s, i) => !i || (s[0] > SCORE[i - 1][0] && s[1] < SCORE[i - 1][1])), '点の表');
  },
};
