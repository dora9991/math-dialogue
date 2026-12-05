/* ================================================================
   x_fuku_zukei.js — 小学校の復習：図形（面積・体積・角）（補習・苦手な人向け）
   1 つの大問 ＝ 1 つのステップ（【ポイント】【例】→ 穴うめ → 練習）。書き方は docs/HOSHU_TASK.md。
   図はすべて実際の長さ（cm）を座標にして，縮尺どおりにかく。
   ================================================================ */
(() => {
  'use strict';
  const { head, seq } = HS;
  const U = 'fuku', SUB = 'zukei';
  const KW = '基礎 補習 苦手 ステップ 穴うめ 小学校 復習 図形 ';
  const cm = (v) => `${v} cm`;
  const T1 = (o) => T(Object.assign({ unit: U, sub: SUB, level: 1, kind: 'block' }, o));
  const PX = 105;
  /* 辺の長さの文字：辺の外側にそっと置く（4 方向）。u は 1 cm あたりの目もり */
  const tw = (s) => 11 * s.length;
  const labB = (x, y, s, u) => DK.txt([x, y - 13 / u], s, { sz: 14 });
  const labT = (x, y, s, u) => DK.txt([x, y + 13 / u], s, { sz: 14 });
  const labR = (x, y, s, u) => DK.txt([x + (8 + tw(s) / 2) / u, y], s, { sz: 14 });
  const labL = (x, y, s, u) => DK.txt([x - (8 + tw(s) / 2) / u, y], s, { sz: 14 });
  /* 図の大きさ：build(u) は 1 cm あたり u 目もりのとき（文字のずらしに使う）の部品の配列。px は図の最大の大きさ */
  const fitFn = (build, px) => {
    let u = 20, f = null;
    for (let i = 0; i < 3; i++) { f = exFit(build(u), [], 0.6, px || PX); u = f.p.u; }
    return f;
  };
  /* 高さのラベル：線のすぐ右に置く文字 */
  const lbl = (x, y, s, u) => DK.txt([x + (5 + tw(s) / 2) / u, y], s, { sz: 14 });

  /* ---------- 図の部品（座標 ＝ 実際の長さ cm） ---------- */
  /* 長方形 */
  const figRect = (w, h) => fitFn((u) => [DK.poly([[0, 0], [w, 0], [w, h], [0, h]], [], 'soft'), labB(w / 2, 0, cm(w), u), labR(w, h / 2, cm(h), u)]);
  /* 平行四辺形：底辺 b，高さ h，上の辺は右へ s ずれる（0 < s < b） */
  const figPara = (b, h, s) => { const x = s + b * 0.3;
    return fitFn((u) => [DK.poly([[0, 0], [b, 0], [b + s, h], [s, h]], [], 'soft'), DK.seg([x, h], [x, 0], { dash: true, w: 1.2 }), DK.ra([x, 0], [b, 0], [x, h]),
      labB(b / 2, 0, cm(b), u), lbl(x, h / 2, cm(h), u)]); };

  /* ---- ステップ 1：長方形・平行四辺形の面積 ---- */
  T1({ id: 'fuku_zukei_menseki_heiko', name: '長方形・平行四辺形の面積', kw: KW + '面積 長方形 平行四辺形 底辺 高さ',
    gen(r) {
      const rect = () => tryUntil(() => ({ k: 'r', w: r.int(5, 9), h: r.int(3, 6) }), (z) => z.h / z.w >= 0.4 && z.h / z.w <= 0.8);
      const para = () => tryUntil(() => ({ k: 'p', b: r.int(5, 9), h: r.int(3, 6), s: r.int(1, 3) }), (z) => z.h / z.b >= 0.4 && z.h / z.b <= 0.8);
      const area = (z) => (z.k === 'r' ? z.w * z.h : z.b * z.h);
      const key = (z) => (z.k === 'r' ? 'r' + [z.w, z.h].sort().join('x') : 'p' + z.b + 'x' + z.h);
      const fg = (z) => (z.k === 'r' ? figRect(z.w, z.h) : figPara(z.b, z.h, z.s));
      const line = (z) => (z.k === 'r' ? `$${z.h}\\times ${z.w}=${area(z)}$` : `$${z.b}\\times ${z.h}=${area(z)}$`);
      const how = (z) => (z.k === 'r' ? '長方形の面積 ＝ 縦 × 横。図から縦と横の長さを読みとる。' : '平行四辺形の面積 ＝ 底辺 × 高さ。高さは，底辺に垂直な（直角の）長さ。ななめの辺の長さではない。');
      const fill = (z) => ({ q: z.k === 'r' ? `縦 × 横（cm²）\n$\\ana\\times\\ana=\\ana$` : `底辺 × 高さ（cm²）\n$\\ana\\times\\ana=\\ana$`,
        a: z.k === 'r' ? seq(z.h, z.w, area(z)) : seq(z.b, z.h, area(z)), fig: fg(z),
        e: `【考え方】${how(z)}\n${line(z)}　答えの単位は cm²`, sp: 2, pts: 3 });
      const prac = (z) => ({ q: '面積は？', a: `$${area(z)}$ cm²`, fig: fg(z),
        e: `【考え方】${how(z)}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 4, pts: 2 });
      /* 図のない練習：言葉だけで長さが与えられる */
      const txt = (z) => ({ q: z.k === 'r' ? `縦 ${z.h} cm，横 ${z.w} cm の長方形の面積を求めなさい。` : `底辺 ${z.b} cm，高さ ${z.h} cm の平行四辺形の面積を求めなさい。`, a: `$${area(z)}$ cm²`,
        e: `【考え方】${how(z).replace('図から縦と横の長さを読みとる。', '')}\n${line(z)}\nよって $${area(z)}$ cm²`, sp: 4, pts: 2 });
      const all = tryUntil(() => [rect(), para(), para(), rect(), para(), rect()],
        (v) => new Set(v.map(key).concat(['r6x4', 'p8x5'])).size === 8 && v[0].w !== v[3].w);
      /* 穴うめは 長方形 → 平行四辺形 の順（図つき）。練習は 図つき 1 問 + 図なし 3 問 */
      const f = [all[0], all[1]];
      return {
        instr: head('長方形と平行四辺形の面積を求めましょう。', '長方形の面積 ＝ 縦 × 横。平行四辺形の面積 ＝ 底辺 × 高さ（高さは底辺に垂直な長さ。ななめの辺ではない）。単位は cm²。',
          '縦 4 cm，横 6 cm の長方形：$4\\times 6=24$ cm²　底辺 8 cm，高さ 5 cm の平行四辺形：$8\\times 5=40$ cm²'),
        grid: 3,
        items: f.map(fill).concat([prac(all[2])], [all[3], all[4], all[5]].map(txt)),
      };
    } });
})();
