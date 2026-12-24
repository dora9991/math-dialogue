/* ================================================================
   数学オリンピック 予選の類題（年度別）— 補習プリント（得意な人向け）
   各回の本物の予選問題を参考に，同じ分野・同じ考え方の「自作」問題を 1 問ずつ作ったもの。本物の問題文は入れていない（著作権）。
   JJMO 第5〜25回（第19回はなし）・JMO 第18〜37回の 20 回ずつ。
   問題は src/tpl_x/x_omogi_jjr<回>.js・x_omogi_jr<回>.js（GK.reg。書き方は docs/RUIDAI_TASK.md）。ここでは 1 回 ＝ 1 枚に並べるだけ。
   ================================================================ */
(() => {
  'use strict';
  const U = 'omogi';
  const two = (n) => String(n).padStart(2, '0');
  const SETS = [
    { sub: 'jjrui', pre: 'jjr', label: 'JJMO', from: 5, to: 25, skip: [19], year: (n) => 2002 + n },
    { sub: 'jrui', pre: 'jr', label: 'JMO', from: 18, to: 37, skip: [], year: (n) => 1990 + n },
  ];
  SETS.forEach((s) => {
    for (let n = s.to; n >= s.from; n--) {
      if (s.skip.includes(n)) continue;
      const t = TPL.find((x) => x.id === `${U}_${s.pre}${two(n)}_1`);
      if (!t) continue;
      const name = `${s.label} 第${n}回（${s.year(n)}年大会）予選の類題`;
      PRESET({
        id: `hoshu_${U}_${s.pre}${two(n)}`, kind: 'hoshu', unit: U, sub: s.sub, pages: 2, numStyle: 'nested',
        subtitle: `数学オリンピック ${s.label} 予選の類題（自作）｜答えだけを書く`,
        name, title: name,
        memo: `${s.label} 第${n}回予選の問題を参考に，同じ分野・同じ考え方で作った自作問題。本物の問題文は写していない。`,
        blocks: [{ block: t.id }],
      });
    }
  });
})();
