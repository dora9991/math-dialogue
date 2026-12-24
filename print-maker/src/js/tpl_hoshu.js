/* ================================================================
   tpl_hoshu.js — 補習プリント（苦手な人向け・得意な人向け）の共通の道具
   単元は tpl_base.js の UNITS（g: 0）。問題は src/tpl_x/x_fuku_*.js・x_kiso1_*.js … に書く。
   書き方は docs/HOSHU_TASK.md。
   ================================================================ */
const HS = (() => {
  'use strict';
  /* ステップ（大問）の指示文：題 ＋【ポイント】＋【例】。
     2 行目からは「ポイントの枠」（うすい黄色）になる（splitTip）。point・ex は \n で行を分けてよい。 */
  const head = (title, point, ex) => [title].concat(point ? ['【ポイント】' + point] : [], ex ? ['【例】' + ex] : []).join('\n');
  /* 穴うめの答え：seq('2', '-6') → 「順に $2$，$-6$」（1 つなら「$2$」だけ） */
  const seq = (...xs) => (xs.length > 1 ? '順に ' : '') + xs.map((x) => `$${x}$`).join('，');
  /* かっこつきの符号つきの数：(+3)，(-3) */
  const par = (v) => (v > 0 ? `(+${v})` : `(${v})`);
  /* 符号つきの数：+3，-3，0 */
  const sg = (v) => (v > 0 ? '+' + v : String(v));
  return { head, seq, par, sg };
})();

/* ---------- 中学入試の図形（nzukei）の道具 ----------
   ・円周率は 3.14（中学入試の形）。解説の最後に「円周率を π とすると…」を 1 行そえる（中学生が π で答えてもよいように）。
   ・解説は算数の書き方（方程式・文字式を使わない。□×□×3.14 のように式で書く）。 */
const NZ = (() => {
  'use strict';
  const PI = F(314, 100);
  /* 分数 → 小数の文字列（わり切れないときは分数の TeX） */
  const num = (f) => { f = F(f); const d = decStr(f); return d !== null ? d : tx(f); };
  /* a×3.14＋b の値（a，b は整数か分数）。Fr を返す */
  const pv = (a, b) => F(a).mul(PI).add(F(b || 0));
  /* aπ＋b の TeX */
  const piForm = (a, b) => {
    a = F(a); b = F(b || 0);
    const pa = a.eq(0) ? '' : a.eq(1) ? '\\pi' : a.eq(-1) ? '-\\pi' : tx(a) + '\\pi';
    if (b.eq(0)) return pa || '0';
    if (!pa) return tx(b);
    return pa + (b.n > 0 ? '+' : '') + tx(b);
  };
  /* 線を細めにひく（補助線・図の中の線） */
  const TH = (a, b, o) => DK.seg(a, b, Object.assign({ w: 1.2 }, o || {}));
  /* 弧をふくむ領域を塗る多角形（ふちの線はごく細く） */
  const region = (pts, fill, o) => DK.poly(pts, [], fill || 'gray', Object.assign({ w: 0.6 }, o || {}));
  return {
    I: '次の問いに答えなさい。',
    I_PI: '次の問いに答えなさい。円周率は 3.14 とします。',
    PI, num, pv, piForm, TH, region,
    /* 解説の最後にそえる 1 行：（円周率を π とすると 18π−36 cm²） */
    piNote: (a, b, unit) => `（円周率を $\\pi$ とすると $${piForm(a, b)}$ ${unit}）`,
  };
})();

/* ---------- 学推対策（中1・1月）：本物の学力推移調査の形にそろえた類題 ----------
   コツコツくんの「学推対策（中1）」（suii/gaku/<セット>.js）と同じ問題。数字は変わらない（いつも同じ問題）。
   問題は src/tpl_x/x_gakusui_<セット>.js。tools/gakusui_import.cjs が suii/gaku から作る（手で直さない）。
   1 つのまとまり（大問，または「問4 (1)(2)」のような小問のまとまり）＝ 1 つのテンプレート（kind: 'block'）。
   番号は，もとの問題と同じ（大問は ①〜⑤ の数字，小問は「問1」「(1)」）。 */
const GK = (() => {
  'use strict';
  const fig = (f) => (f ? (f.t ? f : { t: 'svg', p: { svg: f.svg }, sc: f.sc || 1, al: f.al || 'c' }) : null);
  const copy = (it) => ({ no: it.no, q: it.q, a: it.a, e: it.e, fig: fig(it.fig), sp: it.sp, pts: it.pts, lv: it.lv });
  /* set = { id, group, unit?, sub?, kw?, blocks: [{ key, sec, no, name, level, kw, instr, fig, grid, items: [{ no, q, a, e, fig, sp, pts, lv }] }] }
     unit を書かなければ学推対策（gakusui）。数学オリンピック 予選模試（omogi）も，この形で書く（docs/OMOGI_TASK.md）。
     テンプレートの ID は <unit>_<set.id>_<key>，小単元は set.sub（なければ set.id） */
  function reg(set) {
    const unit = set.unit || 'gakusui', sub = set.sub || set.id, kw0 = set.kw || '学推 学力推移調査 ';
    set.blocks.forEach((b) => {
      T({ id: `${unit}_${set.id}_${b.key}`, kind: 'block', unit, sub, level: b.level, name: b.name, kw: kw0 + (b.kw || ''), gkSec: b.sec, fixed: true, long: b.items.length > 8,
        grid: b.grid || 1,
        gen() { return { no: b.no, instr: b.instr, fig: fig(b.fig), grid: b.grid || 1, items: b.items.map(copy) }; } });
    });
  }
  return { reg };
})();
