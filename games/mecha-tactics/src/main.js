'use strict';
/* ============================================================
   main.js — 起動
   ============================================================ */
(function boot() {
  V.cv = document.getElementById('field');
  V.ctx = V.cv.getContext('2d');
  loadSettings();
  loadSave();
  bindCanvas();
  bindUI();
  const refit = () => { fitView(); if ($('#heroArt')) drawHero(); };
  if (window.ResizeObserver) new ResizeObserver(refit).observe($('#stage'));
  window.addEventListener('resize', refit);
  window.addEventListener('orientationchange', () => setTimeout(refit, 200));
  G.screen = 'title';
  showTitle();
  cloudInit();          // アカウント側のセーブがあれば、あとから読みこむ（なくても、そのまま遊べる）
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { terrainCache = null; if ($('#heroArt')) drawHero(); });
  (function loop(now) { now = now || performance.now(); drawFrame(now); cardTick(now); clockTick(now); musicTick(now); requestAnimationFrame(loop); })();
  window.MechaTactics = { G, V, w2s, s2w, Bgm };   // 動作確認（test/e2e.js）用の入口
})();
