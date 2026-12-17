/* ================================================================
   x_fuku_zukei.js — 小学校の復習：図形（面積・体積・角）（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   図はすべて実際の長さ・角度から座標をつくり，縮尺どおりにかく。
   1 ページに 2 ステップ入れるため，3 列（grid: 3）。上の段 ＝ 図つき 3 問，下の段 ＝ 図のない練習 3 問。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'fuku', SUB = 'zukei';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 小学校 復習 図形 ';
  const cm = (v) => `${v} cm`;
  const T1 = (o) => { const g = o.gen; return T(Object.assign({ unit: U, sub: SUB, level: 1, kind: 'block' }, o, { gen: (r) => Object.assign({ grid: 3 }, g(r)) })); };
  const PX = 100;
  const near = (x, y, m) => chkOk(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(y)), m);
  const ar = (p) => Math.abs(G2.area(p));
  const dec = (v) => { const k = Math.round(v * 100); chkOk(Math.abs(v * 100 - k) < 1e-6, '小数第2位まで'); return decStr(F(k, 100)); };
  const rad = (d) => (d * Math.PI) / 180;

  /* ---------- 図の道具 ---------- */
  /* 辺の長さの文字：辺の外側にそっと置く。u は座標 1 あたりの px（図のはばから決まる） */
  const tw = (s) => 9.5 * s.length;
  const TXT = (p, s) => DK.txt(p, s, { sz: 14 });
  const labB = (x, y, s, u) => TXT([x, y - 13 / u], s);
  const labT = (x, y, s, u) => TXT([x, y + 13 / u], s);
  const labR = (x, y, s, u) => TXT([x + (8 + tw(s) / 2) / u, y], s);
  const labL = (x, y, s, u) => TXT([x - (8 + tw(s) / 2) / u, y], s);
  const lblIn = (x, y, s, u) => TXT([x + (5 + tw(s) / 2) / u, y], s);   /* 線の右どなり */
  /* build(u)：1 目もりが u px のときの部品の配列。文字の置き場所を u で決めるため，3 回やり直して大きさを合わせる */
  const fitFn = (build, px) => {
    let u = 20, f = null;
    for (let i = 0; i < 3; i++) { f = exFit(build(u), [], 0.6, px || PX); u = f.p.u; }
    return f;
  };

  /* ---------- 面積の図（座標 ＝ 実際の長さ cm） ---------- */
  const figRect = (w, h) => fitFn((u) => [DK.poly([[0, 0], [w, 0], [w, h], [0, h]], [], 'soft'), labB(w / 2, 0, cm(w), u), labR(w, h / 2, cm(h), u)]);
  /* 平行四辺形：底辺 b，高さ h，上の辺は右へ s ずれる */
  const figPara = (b, h, s) => { const x = s;
    return fitFn((u) => [DK.poly([[0, 0], [b, 0], [b + s, h], [s, h]], [], 'soft'), DK.seg([x, h], [x, 0], { dash: true, w: 1.2 }), DK.ra([x, 0], [b, 0], [x, h]),
      labB(b / 2, 0, cm(b), u), lblIn(x, h * 0.5, cm(h), u)], 125); };
  /* 三角形：底辺 b，高さ h，頂点の位置 x（x = 0 なら直角三角形） */
  const figTri = (b, h, x) => fitFn((u) => {
    const o = [DK.poly([[0, 0], [b, 0], [x, h]], [], 'soft'), labB(b / 2, 0, cm(b), u)];
    if (x === 0) o.push(DK.ra([0, 0], [b, 0], [0, h]), labL(0, h / 2, cm(h), u));
    else o.push(DK.seg([x, h], [x, 0], { dash: true, w: 1.2 }), DK.ra([x, 0], [b, 0], [x, h]), lblIn(x, h * 0.36, cm(h), u));
    return o; }, 128);
  /* 台形：上底 a，下底 b，高さ h，上底の左はしは x0 */
  /* 高さの文字は点線の右どなり。ななめの辺（右）にぶつかるときは，辺までのはばが足りる高さの位置にずらす */
  const figTrap = (a, b, h, x0) => fitFn((u) => {
    const s = cm(h), wl = (9 + tw(s)) / u, side = (y) => b + (x0 + a - b) * (y / h);   /* 右のななめの辺の x */
    let best = h * 0.5, gap = -1e9;
    for (let f = 0.5; f >= 0.2; f -= 0.05) {
      const yy = f * h, g = Math.min(side(yy + 8 / u), side(yy - 8 / u)) - x0 - wl;
      if (yy - 8 / u >= 0 && g > gap + 1e-9) { gap = g; best = yy; if (g >= 0.3) break; }
    }
    return [DK.poly([[0, 0], [b, 0], [x0 + a, h], [x0, h]], [], 'soft'), DK.seg([x0, h], [x0, 0], { dash: true, w: 1.2 }), DK.ra([x0, 0], [b, 0], [x0, h]),
      labT(x0 + a / 2, h, cm(a), u), labB(b / 2, 0, cm(b), u), lblIn(x0, best, s, u)];
  }, 110);
  /* ひし形：対角線 d1（よこ），d2（たて）。点線を図の外へ少しのばし，その先に文字を置く（どの点線の長さかがわかる） */
  const figRh = (d1, d2) => fitFn((u) => {
    const c = [d1 / 2, d2 / 2], e = 9 / u, s1 = cm(d1), s2 = cm(d2);
    return [DK.poly([[0, d2 / 2], [d1 / 2, 0], [d1, d2 / 2], [d1 / 2, d2]], [], 'soft'),
      DK.seg([-e, d2 / 2], [d1 + e, d2 / 2], { dash: true, w: 1.2 }), DK.seg([d1 / 2, -e], [d1 / 2, d2 + e], { dash: true, w: 1.2 }), DK.ra([c[0], c[1]], [d1, d2 / 2], [d1 / 2, d2]),
      labR(d1 + e, d2 / 2, s1, u), labT(d1 / 2, d2 + e, s2, u)];
  }, 125);
  /* 円：半径 r の円。k = 'r' 半径の線，'d' 直径の線 */
  const figCirc = (r, k) => fitFn((u) => {
    const c = [r, r], o = [DK.circ(c, r, { fill: 'soft' }), DK.pt(c, '', 'auto', { dot: true })];
    if (k === 'd') o.push(DK.seg([0, r], [2 * r, r], { dash: true, w: 1.2 }), TXT([r, r + 13 / u], cm(2 * r)));
    else o.push(DK.seg(c, [2 * r, r], { dash: true, w: 1.2 }), labR(2 * r, r, cm(r), u));
    return o; }, 72);
  /* 直方体・立方体（見取図の部品 cuboid を使う）。a 横，b 奥行き（縦），c 高さ */
  /* 見取図（正面の長方形は実際の縦横の比。奥行きは半分の長さで右上にかく） */
  const figBox = (w, d, h) => fitFn((u) => {
    const ox = 0.35 * d, oy = 0.35 * d, hid = { dash: true, w: 1.1 };
    return [DK.poly([[0, 0], [w, 0], [w + ox, oy], [w + ox, h + oy], [ox, h + oy], [0, h]], [], 'soft'),
      DK.seg([0, h], [w, h]), DK.seg([w, 0], [w, h]), DK.seg([w, h], [w + ox, h + oy]),
      DK.seg([0, 0], [ox, oy], hid), DK.seg([ox, oy], [w + ox, oy], hid), DK.seg([ox, oy], [ox, h + oy], hid),
      labB(w / 2, 0, cm(w), u), labL(0, h / 2, cm(h), u), TXT([w + ox / 2 + (10 + tw(cm(d)) / 2) / u, oy / 2 - 4 / u], cm(d))];
  }, 125);

  /* ---------- 角の図 ---------- */
  const lab = (v) => (typeof v === 'number' ? v + '°' : v);
  /* 頂点 P の角（P→X と P→Y のあいだ）：小さい弧と，角の内側（二等分線の上）に置いた文字 */
  /* rpx：弧の半径（px）。文字は自分の角の内側で，弧のすぐ外に置く（せまい角ほど頂点から遠く） */
  const angMark = (P, X, Y, s, u, rpx) => {
    const rp = rpx || 14, th = G2.ang(P, X, Y), a = G2.deg(P, X);
    let d = G2.deg(P, Y) - a; if (d > 180) d -= 360; if (d < -180) d += 360;
    /* 文字をかこむ円（半径 rt）が角の 2 辺にふれない位置：頂点から rt / sin(角/2) */
    const m = rad(a + d / 2), rt = 0.5 * Math.sqrt(Math.pow(7.6 * s.length, 2) + 144) + 5, t = Math.max(rp + 8, rt / Math.sin(rad(th / 2))) / u;
    return [DK.ang(P, X, Y, '', { r: rp / u }), DK.txt([P[0] + t * Math.cos(m), P[1] + t * Math.sin(m)], s, { sz: 14 })];
  };
  /* 三角形：A（左下）・B（右下）・C の内角 a1 a2 a3（度）。labs はそれぞれの角の文字 */
  const figTriAng = (angs, labs) => {
    const [a1, a2, a3] = angs, L = (7 * Math.sin(rad(a2))) / Math.sin(rad(a3));
    const A = [0, 0], B = [7, 0], C = [L * Math.cos(rad(a1)), L * Math.sin(rad(a1))];
    const t = G2.ang(A, B, C), t2 = G2.ang(B, C, A), t3 = G2.ang(C, A, B);
    near(t, a1, '三角形の角A'); near(t2, a2, '三角形の角B'); near(t3, a3, '三角形の角C');
    return fitFn((u) => [DK.poly([A, B, C], [], 'soft')].concat(angMark(A, B, C, labs[0], u), angMark(B, C, A, labs[1], u), angMark(C, A, B, labs[2], u)), 140);
  };
  /* 四角形（凸）：内角 A B C D（和 360）。A = 原点，AB は右向き。labs は 4 つの文字 */
  const quadPts = (angs, p, q) => {
    const [A, B, C, D] = angs, P0 = [0, 0], P1 = [p, 0];
    const dBC = 180 - B, dCD = dBC + 180 - C;
    const P2 = [P1[0] + q * Math.cos(rad(dBC)), q * Math.sin(rad(dBC))];
    /* 直線 A + s(cos A, sin A) と P2 + t(cos dCD, sin dCD) の交点 */
    const ux = Math.cos(rad(A)), uy = Math.sin(rad(A)), vx = Math.cos(rad(dCD)), vy = Math.sin(rad(dCD));
    const den = ux * vy - uy * vx;
    if (Math.abs(den) < 1e-6) return null;
    const s = (P2[0] * vy - P2[1] * vx) / den, t = (P2[0] * uy - P2[1] * ux) / den;
    if (s < 1.5 || t < 1.5) return null;
    const P3 = [s * ux, s * uy];
    const pts = [P0, P1, P2, P3];
    const got = [G2.ang(P0, P1, P3), G2.ang(P1, P2, P0), G2.ang(P2, P3, P1), G2.ang(P3, P0, P2)];
    if (got.some((g, i) => Math.abs(g - angs[i]) > 1e-6)) return null;
    return pts;
  };
  const figQuadAng = (angs, labs, seed) => {
    const pts = tryUntil(() => { const p = 6 + seed(), q = 5 + seed() / 2; return quadPts(angs, p, q); }, (z) => z !== null && Math.max(...z.map((P) => P[1])) >= 4.2 && Math.max(...z.map((P) => P[1])) <= 6.5, 200);
    return fitFn((u) => [DK.poly(pts, [], 'soft')].concat(...pts.map((P, i) => angMark(P, pts[(i + 1) % 4], pts[(i + 3) % 4], labs[i], u))), 130);
  };

  /* ================= ステップ 1：長方形・平行四辺形の面積 ================= */
  T1({ id: 'fuku_zukei_menseki_heiko', name: '長方形・平行四辺形の面積', kw: KW + '面積 長方形 平行四辺形 底辺 高さ',
    gen(r) {
      const rect = () => tryUntil(() => ({ k: 'r', w: r.int(5, 9), h: r.int(3, 6) }), (z) => z.h / z.w >= 0.4 && z.h / z.w <= 0.8);
      const para = () => tryUntil(() => ({ k: 'p', b: r.int(5, 9), h: r.int(3, 6), s: r.int(1, 2) }), (z) => z.h / z.b >= 0.4 && z.h / z.b <= 0.8);
      const area = (z) => (z.k === 'r' ? z.w * z.h : z.b * z.h);
      const key = (z) => String(area(z));   /* 形にかかわらず，面積（積）が同じ問題は同じブロックに入れない */
      const fg = (z) => (z.k === 'r' ? figRect(z.w, z.h) : figPara(z.b, z.h, z.s));
      const line = (z) => (z.k === 'r' ? `$${z.h}\\times ${z.w}=${area(z)}$` : `$${z.b}\\times ${z.h}=${area(z)}$`);
      const how = (z, fig) => (z.k === 'r' ? `長方形の面積 ＝ 縦 × 横。${fig ? '図から縦と横の長さを読みとる。' : ''}` : '平行四辺形の面積 ＝ 底辺 × 高さ。高さは，底辺に垂直な（直角の）長さ。ななめの辺の長さではない。');
      const fill = (z) => ({ q: z.k === 'r' ? `縦 × 横（cm²）\n$\\ana\\times\\ana=\\ana$` : `底辺 × 高さ（cm²）\n$\\ana\\times\\ana=\\ana$`,
        a: z.k === 'r' ? seq(z.h, z.w, area(z)) : seq(z.b, z.h, area(z)), fig: fg(z),
        e: `【考え方】${how(z, 1)}\n${line(z)}　答えの単位は cm²`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '面積 $\\ana$ cm²', a: `$${area(z)}$ cm²`, fig: fg(z), e: `【考え方】${how(z, 1)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 1, pts: 2 });
      const txt = (z) => ({ q: z.k === 'r' ? `縦 ${z.h} cm，横 ${z.w} cm の長方形` : `底辺 ${z.b} cm，高さ ${z.h} cm\nの平行四辺形`, a: `$${area(z)}$ cm²`,
        e: `【考え方】${how(z, 0)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 1, pts: 2 });
      const all = tryUntil(() => [rect(), para(), para(), rect(), para(), rect()],
        (v) => new Set(v.map(key).concat(['24', '40'])).size === 8 && v[0].w !== v[3].w);
      all.forEach((z) => { const P = z.k === 'r' ? [[0, 0], [z.w, 0], [z.w, z.h], [0, z.h]] : [[0, 0], [z.b, 0], [z.b + z.s, z.h], [z.s, z.h]]; near(ar(P), area(z), '面積'); });
      return {
        instr: head('長方形と平行四辺形の面積を求めましょう。', '長方形 ＝ 縦 × 横。平行四辺形 ＝ 底辺 × 高さ（高さは底辺に垂直な長さ）。単位は cm²。',
          '縦 4 cm，横 6 cm の長方形：$4\\times 6=24$ cm²　底辺 8 cm，高さ 5 cm の平行四辺形：$8\\times 5=40$ cm²'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4], all[5]].map(txt)),
      };
    } });

  /* ================= ステップ 2：三角形の面積 ================= */
  T1({ id: 'fuku_zukei_menseki_sankaku', name: '三角形の面積', kw: KW + '面積 三角形 底辺 高さ 2 でわる',
    gen(r) {
      const mk = (right) => tryUntil(() => { const b = r.int(6, 10), h = r.int(3, 7); return { b, h, x: right ? 0 : Math.round(b * 18) / 100, right }; },
        (z) => (z.b * z.h) % 2 === 0 && z.h / z.b >= 0.55 && z.h / z.b <= 0.9);
      const area = (z) => (z.b * z.h) / 2;
      const key = (z) => z.b + 'x' + z.h;
      const line = (z) => `$${z.b}\\times ${z.h}\\div 2=${z.b * z.h}\\div 2=${area(z)}$`;
      const how = '三角形の面積 ＝ 底辺 × 高さ ÷ 2。高さは，底辺に垂直な長さ。';
      const fg = (z) => figTri(z.b, z.h, z.x);
      const fill = (z) => ({ q: `底辺 × 高さ ÷ 2（cm²）\n$\\ana\\times\\ana\\div 2=\\ana$`, a: seq(z.b, z.h, area(z)) + (z.right ? '（はじめの 2 つは順不同）' : ''), fig: fg(z),
        e: `【考え方】${how}${z.right ? '直角三角形は，直角をはさむ辺の 1 つが高さ。' : ''}\n${line(z)}　答えの単位は cm²`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '面積 $\\ana$ cm²', a: `$${area(z)}$ cm²`, fig: fg(z), e: `【考え方】${how}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 1, pts: 2 });
      const txt = (z) => ({ q: `底辺 ${z.b} cm，高さ ${z.h} cm`, a: `$${area(z)}$ cm²`, e: `【考え方】${how}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 1, pts: 2 });
      const all = tryUntil(() => [mk(false), mk(true), mk(false), mk(false), mk(true), mk(false)],
        (v) => new Set(v.map(key).concat(['8x5'])).size === 7);
      all.forEach((z) => near(ar([[0, 0], [z.b, 0], [z.x, z.h]]), area(z), '三角形の面積'));
      return {
        instr: head('三角形の面積を求めましょう。', '三角形の面積 ＝ 底辺 × 高さ ÷ 2。高さは底辺に垂直な長さ。「÷ 2」を わすれない。',
          '底辺 8 cm，高さ 5 cm の三角形：$8\\times 5\\div 2=40\\div 2=20$ cm²'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4], all[5]].map(txt)),
      };
    } });

  /* ================= ステップ 3：台形・ひし形の面積 ================= */
  T1({ id: 'fuku_zukei_menseki_daikei', name: '台形・ひし形の面積', kw: KW + '面積 台形 ひし形 上底 下底 対角線',
    gen(r) {
      const trap = () => tryUntil(() => { const b = r.int(6, 10), a = r.int(3, b - 2), h = r.int(3, 6), x0 = r.int(1, 2); return { k: 't', a, b, h, x0 }; },
        (z) => ((z.a + z.b) * z.h) % 2 === 0 && z.x0 + z.a <= z.b && z.h / z.b >= 0.35);
      const rh = () => tryUntil(() => { const d2 = r.int(4, 8), d1 = r.int(6, 12); return { k: 'h', d1, d2 }; }, (z) => (z.d1 * z.d2) % 2 === 0 && z.d1 / z.d2 >= 1.3 && z.d1 / z.d2 <= 2);
      const area = (z) => (z.k === 't' ? ((z.a + z.b) * z.h) / 2 : (z.d1 * z.d2) / 2);
      const key = (z) => (z.k === 't' ? `t${z.a}-${z.b}-${z.h}` : `h${z.d1}x${z.d2}`);
      /* 台形は 2 行に分ける（1 行だと解答がちぢんで読めない） */
      const line = (z) => (z.k === 't' ? `$(${z.a}+${z.b})\\times ${z.h}\\div 2$\n$=${z.a + z.b}\\times ${z.h}\\div 2$\n$=${(z.a + z.b) * z.h}\\div 2=${area(z)}$` : `$${z.d1}\\times ${z.d2}\\div 2$\n$=${z.d1 * z.d2}\\div 2=${area(z)}$`);
      const how = (z) => (z.k === 't' ? '台形の面積 ＝（上底 ＋ 下底）× 高さ ÷ 2。かっこの中を先に計算する。' : 'ひし形の面積 ＝ 対角線 × 対角線 ÷ 2。2 本の対角線は，たがいに垂直。');
      const fg = (z) => (z.k === 't' ? figTrap(z.a, z.b, z.h, z.x0) : figRh(z.d1, z.d2));
      const fill = (z) => ({ q: z.k === 't' ? `$(\\ana+\\ana)\\times\\ana\\div 2$\n$=\\ana$ cm²` : `対角線 × 対角線 ÷ 2\n$\\ana\\times\\ana\\div 2=\\ana$`,
        a: z.k === 't' ? seq(z.a, z.b, z.h, area(z)) + '（はじめの 2 つは順不同）' : seq(z.d1, z.d2, area(z)) + '（はじめの 2 つは順不同）', fig: fg(z),
        e: `【考え方】${how(z)}${z.k === 't' ? '上底と下底をたした数に，高さをかける。' : ''}\n${line(z)}\n答えの単位は cm²`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '面積 $\\ana$ cm²', a: `$${area(z)}$ cm²`, fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 1, pts: 2 });
      const txt = (z) => ({ q: z.k === 't' ? `上底 ${z.a} cm，下底 ${z.b} cm\n高さ ${z.h} cm の台形` : `対角線が ${z.d1} cm と ${z.d2} cm\nのひし形`, a: `$${area(z)}$ cm²`,
        e: `【考え方】${how(z)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 1, pts: 2 });
      const all = tryUntil(() => [trap(), rh(), trap(), rh(), trap(), rh()],
        (v) => new Set(v.map(key).concat(['t4-8-5', 'h8x6'])).size === 8);
      all.forEach((z) => { if (z.k === 't') near(ar([[0, 0], [z.b, 0], [z.x0 + z.a, z.h], [z.x0, z.h]]), area(z), '台形'); else near(ar([[0, z.d2 / 2], [z.d1 / 2, 0], [z.d1, z.d2 / 2], [z.d1 / 2, z.d2]]), area(z), 'ひし形'); });
      return {
        instr: head('台形とひし形の面積を求めましょう。', '台形 ＝（上底 ＋ 下底）× 高さ ÷ 2。ひし形 ＝ 対角線 × 対角線 ÷ 2。単位は cm²。',
          '台形（上底 4，下底 8，高さ 5）：$(4+8)\\times 5\\div 2=12\\times 5\\div 2=60\\div 2=30$ cm²　ひし形（8，6）：$8\\times 6\\div 2=24$ cm²'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4], all[5]].map(txt)),
      };
    } });

  /* ================= ステップ 4：円周 ================= */
  T1({ id: 'fuku_zukei_en_enshu', name: '円周（直径 × 3.14）', kw: KW + '円周 円周率 3.14 直径 半径',
    gen(r) {
      const mk = (k) => tryUntil(() => ({ k, rr: r.int(2, 9) }), (z) => true);
      const dia = (z) => z.rr * 2;
      const circ = (z) => dec(dia(z) * 3.14);
      const key = (z) => z.k + z.rr;
      const how = (z) => (z.k === 'd' ? '円周 ＝ 直径 × 3.14。直径がわかっているので，そのままかける。' : '円周 ＝ 直径 × 3.14。半径がわかっているときは，先に 2 倍して直径にする。');
      const line = (z) => (z.k === 'd' ? `$${dia(z)}\\times 3.14=${circ(z)}$` : `$${z.rr}\\times 2=${dia(z)}$，$${dia(z)}\\times 3.14=${circ(z)}$`);
      const fg = (z) => figCirc(z.rr, z.k);
      const fillD = (z) => ({ q: `直径 × 3.14（cm）\n$\\ana\\times 3.14=\\ana$`, a: seq(dia(z), circ(z)), fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}　答えの単位は cm`, sp: 0, pts: 3 });
      const fillR = (z) => ({ q: `半径 ${z.rr} → 直径 $\\ana$\n$\\ana\\times 3.14=\\ana$`, a: seq(dia(z), dia(z), circ(z)), fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}　答えの単位は cm`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '円周 $\\ana$ cm', a: `$${circ(z)}$ cm`, fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}\nよって $${circ(z)}$ cm`, sp: 6, pts: 2 });
      const txt = (z) => ({ q: z.k === 'd' ? `直径 ${dia(z)} cm の円` : `半径 ${z.rr} cm の円`, a: `$${circ(z)}$ cm`, e: `【考え方】${how(z)}\n${line(z)}\nよって $${circ(z)}$ cm`, sp: 8, pts: 2 });   /* 筆算の場所 */
      const all = tryUntil(() => [mk('d'), mk('r'), mk('r'), mk('d'), mk('r'), mk('d')],
        (v) => new Set(v.map((z) => dia(z)).concat([6, 10])).size === 8 && new Set(v.map(key)).size === 6);
      all.forEach((z) => chkEq(Math.round(Number(circ(z)) * 100), dia(z) * 314, '円周'));
      return {
        instr: head('円周を求めましょう。円周率は 3.14 とします。', '円周 ＝ 直径 × 3.14（円周率）。半径は 2 倍して直径にする。',
          '直径 10 cm：$10\\times 3.14=31.4$ cm　半径 3 cm：$3\\times 2=6$，$6\\times 3.14=18.84$ cm'),
        items: [fillD(all[0]), fillR(all[1]), prac(all[2])].concat([all[3], all[4]].map(txt)),   /* 筆算の場所をとるので練習は 5 問 */
      };
    } });

  /* ================= ステップ 5：円の面積 ================= */
  T1({ id: 'fuku_zukei_en_menseki', name: '円の面積（半径 × 半径 × 3.14）', kw: KW + '円 面積 円周率 3.14 半径',
    gen(r) {
      const mk = (k) => ({ k, rr: r.int(2, 9) });
      const area = (z) => dec(z.rr * z.rr * 3.14);
      const key = (z) => z.rr;
      const how = (z) => (z.k === 'r' ? '円の面積 ＝ 半径 × 半径 × 3.14。' : '円の面積 ＝ 半径 × 半径 × 3.14。直径がわかっているときは，2 でわって半径にする。');
      /* 半径の問題は 2 行に分ける（1 行だと解答がちぢんで読めない） */
      const line = (z) => (z.k === 'r' ? `$${z.rr}\\times ${z.rr}\\times 3.14$\n$=${z.rr * z.rr}\\times 3.14=${area(z)}$` : `$${z.rr * 2}\\div 2=${z.rr}$，$${z.rr}\\times ${z.rr}\\times 3.14=${area(z)}$`);
      const fg = (z) => figCirc(z.rr, z.k);
      const fill = (z) => ({ q: `半径 × 半径 × 3.14（cm²）\n$\\ana\\times\\ana\\times 3.14=\\ana$`, a: seq(z.rr, z.rr, area(z)), fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}\n答えの単位は cm²`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '面積 $\\ana$ cm²', a: `$${area(z)}$ cm²`, fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 6, pts: 2 });
      const txt = (z) => ({ q: z.k === 'r' ? `半径 ${z.rr} cm の円` : `直径 ${z.rr * 2} cm の円`, a: `$${area(z)}$ cm²`, e: `【考え方】${how(z)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 10, pts: 2 });   /* 筆算の場所 */
      const all = tryUntil(() => [mk('r'), mk('r'), mk('d'), mk('d'), mk('r'), mk('d')],
        (v) => new Set(v.map(key).concat([4, 5])).size === 8);
      all.forEach((z) => chkEq(Math.round(Number(area(z)) * 100), z.rr * z.rr * 314, '円の面積'));
      return {
        instr: head('円の面積を求めましょう。円周率は 3.14 とします。', '円の面積 ＝ 半径 × 半径 × 3.14。直径は 2 でわって半径にする。',
          '半径 5 cm の円：$5\\times 5\\times 3.14=25\\times 3.14=78.5$ cm²　直径 8 cm の円：半径は $8\\div 2=4$ cm，$4\\times 4\\times 3.14=50.24$ cm²'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4]].map(txt)),   /* 筆算の場所をとるので練習は 5 問 */
      };
    } });

  /* ================= ステップ 6：直方体・立方体の体積 ================= */
  T1({ id: 'fuku_zukei_taiseki', name: '直方体・立方体の体積', kw: KW + '体積 直方体 立方体 縦 横 高さ',
    gen(r) {
      const box = () => tryUntil(() => ({ k: 'b', d: r.int(2, 7), w: r.int(3, 9), h: r.int(2, 6) }), (z) => z.d !== z.w && z.w !== z.h && z.d !== z.h && z.d * z.w * z.h <= 280 && z.w >= z.d);
      const cube = () => ({ k: 'c', e: r.int(2, 7) });
      const vol = (z) => (z.k === 'b' ? z.d * z.w * z.h : z.e * z.e * z.e);
      const key = (z) => (z.k === 'b' ? 'b' + [z.d, z.w, z.h].sort((p, q) => p - q).join('-') : `c${z.e}`);   /* 順序をかえても同じ箱 */
      const how = (z) => (z.k === 'b' ? '直方体の体積 ＝ 縦 × 横 × 高さ。' : '立方体の体積 ＝ 1 辺 × 1 辺 × 1 辺。');
      const line = (z) => (z.k === 'b' ? `$${z.d}\\times ${z.w}\\times ${z.h}=${z.d * z.w}\\times ${z.h}=${vol(z)}$` : `$${z.e}\\times ${z.e}\\times ${z.e}=${z.e * z.e}\\times ${z.e}=${vol(z)}$`);
      const fg = (z) => (z.k === 'b' ? figBox(z.w, z.d, z.h) : figBox(z.e, z.e, z.e));
      const fill = (z) => ({ q: z.k === 'b' ? `縦 × 横 × 高さ（cm³）\n$\\ana\\times\\ana\\times\\ana=\\ana$` : `1 辺 × 1 辺 × 1 辺（cm³）\n$\\ana\\times\\ana\\times\\ana=\\ana$`,
        a: z.k === 'b' ? seq(z.d, z.w, z.h, vol(z)) + '（はじめの 3 つは順不同）' : seq(z.e, z.e, z.e, vol(z)), fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}　答えの単位は cm³`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '体積 $\\ana$ cm³', a: `$${vol(z)}$ cm³`, fig: fg(z), e: `【考え方】${how(z)}\n${line(z)}\nよって $${vol(z)}$ cm³`, sp: 1, pts: 2 });
      const txt = (z) => ({ q: z.k === 'b' ? `縦 ${z.d} cm，横 ${z.w} cm\n高さ ${z.h} cm` : `立方体：1 辺 ${z.e} cm`, a: `$${vol(z)}$ cm³`, e: `【考え方】${how(z)}\n${line(z)}\nよって $${vol(z)}$ cm³`, sp: 1, pts: 2 });
      const all = tryUntil(() => [box(), cube(), box(), box(), cube(), box()],
        (v) => new Set(v.map(key).concat(['b3-4-5', 'c4'])).size === 8);
      return {
        instr: head('直方体と立方体の体積を求めましょう。', '直方体 ＝ 縦 × 横 × 高さ。立方体 ＝ 1 辺 × 1 辺 × 1 辺。単位は cm³。',
          '縦 3 cm，横 5 cm，高さ 4 cm の直方体：$3\\times 5\\times 4=60$ cm³　1 辺 4 cm の立方体：$4\\times 4\\times 4=64$ cm³'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4], all[5]].map(txt)),
      };
    } });

  /* ================= ステップ 7：三角形・四角形の角 ================= */
  T1({ id: 'fuku_zukei_kaku_sankaku', name: '三角形・四角形の角（x を求める）', kw: KW + '角 三角形 四角形 内角の和 180 360 x',
    gen(r) {
      const tri = () => tryUntil(() => { const a = r.int(40, 85), b = r.int(40, 85), c = 180 - a - b; return { k: 't', v: [a, b, c], xi: r.int(0, 2) }; }, (z) => z.v[2] >= 40 && z.v[2] <= 85 && z.v[0] !== z.v[1]);
      const quad = () => tryUntil(() => { const a = r.int(60, 115), b = r.int(60, 115), c = r.int(60, 115), d = 360 - a - b - c; return { k: 'q', v: [a, b, c, d], xi: r.int(0, 3) }; }, (z) => z.v[3] >= 60 && z.v[3] <= 115 && new Set(z.v).size === 4);
      const known = (z) => z.v.filter((_, i) => i !== z.xi);
      const xv = (z) => z.v[z.xi];
      const tot = (z) => (z.k === 't' ? 180 : 360);
      const key = (z) => z.k + known(z).sort().join('-');
      const how = (z) => (z.k === 't' ? '三角形の 3 つの角の和は 180°。' : '四角形の 4 つの角の和は 360°。');
      const sum = (z) => known(z).reduce((p, q) => p + q, 0);
      const solve = (z) => `$${known(z).join('+')}=${sum(z)}$\n$x=${tot(z)}-${sum(z)}=${xv(z)}$`;
      const lbs = (z) => z.v.map((v, i) => (i === z.xi ? 'x' : lab(v)));
      const fg = (z) => (z.k === 't' ? figTriAng(z.v, lbs(z)) : figQuadAng(z.v, lbs(z), () => r.int(0, 8) / 4));
      const fill = (z) => ({ q: z.k === 't' ? `$\\ana+\\ana=\\ana$\n$x=180-\\ana=\\ana$` : `$\\ana+\\ana+\\ana=\\ana$\n$x=360-\\ana=\\ana$`,
        a: (z.k === 't' ? seq(known(z)[0], known(z)[1], sum(z), sum(z), xv(z)) : seq(known(z)[0], known(z)[1], known(z)[2], sum(z), sum(z), xv(z))) + '（はじめの角は順不同）', fig: fg(z),
        e: `【考え方】${how(z)}図からわかっている角を読みとって，たす。全部の和からひくと $x$ がわかる。\n${solve(z)}`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '$x=\\ana^\\circ$', a: `$${xv(z)}^\\circ$`, fig: fg(z), e: `【考え方】${how(z)}\n${solve(z)}\nよって $${xv(z)}^\\circ$`, sp: 1, pts: 2 });
      const txt = (z) => ({ q: z.k === 't' ? `三角形の 2 つの角\n$${known(z).join('^\\circ$，$')}^\\circ$` : `四角形の 3 つの角\n$${known(z).join('^\\circ$，$')}^\\circ$`, a: `$${xv(z)}^\\circ$`,
        e: `【考え方】${how(z)}\n${solve(z)}\nよって $${xv(z)}^\\circ$`, sp: 1, pts: 2 });
      const all = tryUntil(() => [tri(), quad(), tri(), quad(), tri(), quad()],
        (v) => new Set(v.map(key).concat(['t50-60'])).size === 7);
      all.forEach((z) => chkEq(known(z).reduce((p, q) => p + q, 0) + xv(z), tot(z), '角の和'));
      return {
        instr: head('角の大きさ $x$ を求めましょう。', '三角形の 3 つの角の和は 180°，四角形の 4 つの角の和は 360°。わからない角を $x$ とする。',
          '三角形で 2 つの角が 50° と 60°：$50+60=110$，$x=180-110=70$（$x=70^\\circ$）'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4], all[5]].map(txt)),
      };
    } });

  /* ================= ステップ 8：対頂角・一直線の角 ================= */
  T1({ id: 'fuku_zukei_kaku_taicho', name: '対頂角・一直線の角（x を求める）', kw: KW + '角 対頂角 一直線 180 補角 x',
    gen(r) {
      /* 一直線：直線 AB 上の点 O から出る半直線 OR。角 BOR = th，角 ROA = 180 - th */
      const figLine = (th, xIsLeft, other) => fitFn((u) => {
        const A = [-5, 0], B = [5, 0], O = [0, 0], R = [4.4 * Math.cos(rad(th)), 4.4 * Math.sin(rad(th))];
        near(G2.ang(O, B, R), th, '一直線の角');
        /* 与えられた角の弧は小さく，x の弧は大きく（となり合う弧が 1 つの半円に見えないように） */
        return [DK.seg(A, B, { w: 1.7 }), DK.seg(O, R, { w: 1.7 })].concat(angMark(O, B, R, xIsLeft ? other : 'x', u, xIsLeft ? 11 : 19), angMark(O, R, A, xIsLeft ? 'x' : other, u, xIsLeft ? 19 : 11));
      }, 125);
      /* 交わる 2 直線：角 R1 O R2 = phi。given の位置の角と x の位置の角（opp = 対頂角，adj = となり） */
      const figCross = (phi, t0, gi, xi) => fitFn((u) => {
        const O = [0, 0], d = [t0, t0 + phi, t0 + 180, t0 + phi + 180], R = d.map((t) => [4.6 * Math.cos(rad(t)), 4.6 * Math.sin(rad(t))]);
        const size = [phi, 180 - phi, phi, 180 - phi];   /* 角 i は R[i] と R[i+1] のあいだ */
        near(G2.ang(O, R[0], R[1]), phi, '交わる角');
        const ob = [DK.seg(R[0], R[2], { w: 1.7 }), DK.seg(R[1], R[3], { w: 1.7 })];
        for (let i = 0; i < 4; i++) { if (i === gi) ob.push(...angMark(O, R[i], R[(i + 1) % 4], size[i] + '°', u, 11)); else if (i === xi) ob.push(...angMark(O, R[i], R[(i + 1) % 4], 'x', u, 19)); }
        return ob;
      }, 116);
      /* 与えられる角：（70° と 90° はのぞく）から，一直線・となりの角の 4 問で重ならないようにとる */
      const POOL = [50, 60, 80, 100, 110, 120, 130];   /* 図の中に文字がおさまるよう 50°〜130° */
      const mk = (k, a) => ({ k, a, left: r.chance(0.5), gi: r.int(0, 3), t0: r.int(-15, 15) });
      const mkO = () => mk('o', tryUntil(() => r.int(5, 13) * 10, (a) => a !== 70 && a !== 90));
      /* 't'：一直線上の 3 つの角 x，a，b（a ＋ b ＋ x ＝ 180） */
      const mkT = () => tryUntil(() => ({ k: 't', a: r.int(3, 6) * 10, b: r.int(2, 6) * 10 }), (z) => z.a !== z.b && 180 - z.a - z.b !== 70 && 180 - z.a - z.b !== 110);
      /* k: 'l' 一直線，'o' 対頂角，'s' 交わる 2 直線のとなりの角，'t' 一直線上の 3 つの角 */
      const xval = (z) => (z.k === 'l' ? 180 - z.a : z.k === 'o' ? z.a : z.k === 't' ? 180 - z.a - z.b : 180 - z.a);
      const key = (z) => z.k + z.a + (z.k === 't' ? '-' + z.b : '');
      const crossFig = (z) => {
        /* given の角 gi の大きさ = z.a になるよう phi を決める（gi が奇数なら phi = 180 - a） */
        const ph = z.gi % 2 === 0 ? z.a : 180 - z.a;
        const xi = z.k === 'o' ? (z.gi + 2) % 4 : (z.gi + (z.left ? 1 : 3)) % 4;
        return figCross(ph, z.t0, z.gi, xi);
      };
      const fg = (z) => {
        if (z.k === 'l') { const th = z.left ? z.a : 180 - z.a; return figLine(th, z.left, z.a + '°'); }
        return crossFig(z);
      };
      const how = (z) => (z.k === 'l' ? '一直線の角は 180°。となり合う 2 つの角の和が 180° になる。' : z.k === 'o' ? '2 本の直線が交わってできる，向かい合った角（対頂角）は等しい。' : z.k === 't' ? '一直線の角は 180°。わかっている 2 つの角をたして，180° からひく。' : '2 本の直線が交わるとき，となり合う角の和は 180°（一直線の角）。');
      const sol = (z) => (z.k === 'o' ? `$x=${z.a}$` : z.k === 't' ? `$${z.a}+${z.b}=${z.a + z.b}$\n$x=180-${z.a + z.b}=${xval(z)}$` : `$x+${z.a}=180$\n$x=180-${z.a}=${xval(z)}$`);
      const fill = (z) => ({ q: z.k === 'o' ? `対頂角 $x=\\ana^\\circ$` : `$x=180-\\ana=\\ana$`,
        a: z.k === 'o' ? seq(z.a) : seq(z.a, xval(z)), fig: fg(z), e: `【考え方】${how(z)}\n${sol(z)}`, sp: 0, pts: 3 });
      const prac = (z) => ({ q: '$x=\\ana^\\circ$', a: `$${xval(z)}^\\circ$`, fig: fg(z), e: `【考え方】${how(z)}\n${sol(z)}\nよって $${xval(z)}^\\circ$`, sp: 1, pts: 2 });
      const txt = (z) => ({ q: z.k === 'l' ? `一直線上の 2 つの角\n$x$ と $${z.a}^\\circ$` : z.k === 't' ? `一直線上の 3 つの角\n$x$，$${z.a}^\\circ$，$${z.b}^\\circ$` : z.k === 'o' ? `交わる 2 直線\n$${z.a}^\\circ$ の対頂角 $x$` : `交わる 2 直線\n$${z.a}^\\circ$ のとなりの角 $x$`,
        a: `$${xval(z)}^\\circ$`, e: `【考え方】${how(z)}\n${sol(z)}\nよって $${xval(z)}^\\circ$`, sp: 1, pts: 2 });
      const pick = () => POOL[r.int(0, POOL.length - 1)];
      const all = tryUntil(() => [mk('l', pick()), mkO(), mk('s', pick()), mkT(), mk('l', pick()), mk('s', pick())],
        (v) => new Set([v[0].a, v[2].a, v[4].a, v[5].a, v[1].a]).size === 5 && new Set(v.map(key)).size === 6
          && ![v[3].a, v[3].b].some((n) => [v[0].a, v[1].a, v[2].a, v[4].a, v[5].a].includes(n)));
      return {
        instr: head('角の大きさ $x$ を求めましょう。', '一直線の角は 180°。交わる 2 直線の向かい合った角（対頂角）は等しい。',
          '一直線上の $x$ と 70°：$x=180-70=110$　70° の対頂角も 70°'),
        items: [fill(all[0]), fill(all[1]), prac(all[2])].concat([all[3], all[4], all[5]].map(txt)),
      };
    } });
})();
