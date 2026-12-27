/* ================================================================
   数学オリンピック 予選模試 — 補習プリント（得意な人向け）
   本物の予選と同じ形（1 回 12 問・答えだけを書く・3 時間）の自作問題。過去問は写していない（著作権）。
   JJMO（日本ジュニア数学オリンピック）予選の形 5 回・JMO（日本数学オリンピック）予選の形 5 回。
   問題は src/tpl_x/x_omogi_<jjmo1〜5・jmo1〜5>.js（GK.reg。書き方は docs/OMOGI_TASK.md）。ここでは 1 回 ＝ 1 枚に並べるだけ。
   ================================================================ */
(() => {
  'use strict';
  const U = 'omogi';
  const NAME = { jjmo: 'JJMO 予選の形', jmo: 'JMO 予選の形' };
  const MEMO = {
    jjmo: '日本ジュニア数学オリンピック（中学生）の予選と同じ形の自作問題 12 問。答えだけを書く（3 時間）。整数・場合の数・図形・規則性。',
    jmo: '日本数学オリンピックの予選と同じ形の自作問題 12 問。答えだけを書く（3 時間）。代数・整数・組合せ・幾何。',
  };
  ['jjmo', 'jmo'].forEach((sub) => {
    for (let k = 1; k <= 5; k++) {
      const t = TPL.find((x) => x.id === `${U}_${sub}${k}_1`);
      if (!t) continue;
      PRESET({
        id: `hoshu_${U}_${sub}${k}`, kind: 'hoshu', unit: U, sub, pages: 2, numStyle: 'nested',
        subtitle: `数学オリンピック 予選模試（自作）｜答えだけを書く・3 時間`,
        name: `${NAME[sub]}　第${k}回`, title: `${NAME[sub]}　第${k}回`,
        memo: MEMO[sub], blocks: [{ block: t.id }],
      });
    }
  });
})();
