/* ================================================================
   中2　式の計算 — 単元テスト（A・B・C）
   配点のめやす：基本 40・標準 30・応用 25・入試 5（100 点）
   ================================================================ */
(() => {
  'use strict';

  PRESET({
    id: 'test_shiki_A', kind: 'test', unit: 'shiki',
    name: '式の計算　単元テスト A', title: '式の計算　単元テスト',
    memo: '計算をしっかり。最後はカレンダーの数の説明。',
    blocks: [
      { items: [['shiki_terms', 2], ['shiki_terms', 2]] },
      { items: [['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_addsub', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3], ['shiki_mono_mul', 3]] },
      { items: [['shiki_num_mul', 3], ['shiki_num_mul', 3], ['shiki_frac', 3], ['shiki_frac', 3], ['shiki_mono_mix', 3], ['shiki_mono_mix', 3]] },
      { items: [['shiki_subst', 4]] },
      { items: [['shiki_transform', 2], ['shiki_transform', 2]] },
      { items: [['shiki_explain', 8], ['shiki_geom', 7]] },
      { block: 'shiki_ex_calendar', pts: [4, 6, 4, 5], lvs: [2, 3, 3, 4] },
    ],
  });
})();
