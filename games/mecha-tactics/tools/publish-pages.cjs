#!/usr/bin/env node
/* 公開：GitHub Pages（gh-pages ブランチ）の mecha-tactics/index.html だけを足す・差し替える。
   ほかの公開物（数学ラボ本体・きょうだいメカバトル・print-maker など）には触らない。
   使い方：  node tools/publish-pages.cjs          … 1枚HTMLを作り直して、gh-pages に足して push する
            node tools/publish-pages.cjs --dry    … gh-pages の作業用コピーにコミットするところまで（push しない）
   公開先：https://dora9991.github.io/math-dialogue/mecha-tactics/（反映まで1〜2分）
   ※ npm run deploy（vite build → gh-pages）は gh-pages を丸ごと入れかえるので、main にない公開物が消える。
     このゲームだけを更新するときは、こちらを使う。
   ※ 公開すると、URL を知っている人はだれでも遊べる。
     手持ちの機体とコインは、遊んだ人の端末（ブラウザ）の中だけに残る。どこにも送らない。 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.resolve(__dirname, '..');            // games/mecha-tactics
const repo = path.resolve(root, '..', '..');
const dry = process.argv.includes('--dry');
const git = (args, cwd = repo) => execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();

execFileSync(process.execPath, [path.join(root, 'build.js')], { stdio: 'inherit' });
const built = path.join(repo, 'public', 'mecha-tactics', 'index.html');
const src = git(['rev-parse', '--short', 'HEAD']);
const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const trailer = process.env.PAGES_COMMIT_TRAILER ? '\n\n' + process.env.PAGES_COMMIT_TRAILER : '';   // コミットの末尾に足す行（あれば）

git(['fetch', '-q', 'origin', 'gh-pages']);
const wt = fs.mkdtempSync(path.join(os.tmpdir(), 'mecha-tactics-pages-'));
git(['worktree', 'add', '-q', '--detach', wt, 'FETCH_HEAD']);
try {
  fs.mkdirSync(path.join(wt, 'mecha-tactics'), { recursive: true });
  fs.copyFileSync(built, path.join(wt, 'mecha-tactics', 'index.html'));
  git(['add', 'mecha-tactics/index.html'], wt);
  if (!git(['status', '--porcelain'], wt)) { console.log('公開中のものと同じなので、何もしませんでした'); process.exit(0); }
  git(['commit', '-q', '-m', `メカ・タクティクス（マス目のないロボット戦術ゲーム）を /mecha-tactics/ に公開（mecha-tactics/index.html だけを足す・差し替える。ほかの公開物は変えない）\n\n元のファイルは ${branch}（${src}）の public/mecha-tactics/index.html（node games/mecha-tactics/build.js で作った1枚HTML）。${trailer}`], wt);
  console.log('gh-pages にコミットしました：' + git(['log', '-1', '--format=%h %s'], wt));
  console.log(git(['show', '--stat', '--format=', 'HEAD'], wt));
  if (dry) console.log('--dry なので push はしていません');
  else { git(['push', 'origin', 'HEAD:gh-pages'], wt); console.log('公開しました：https://dora9991.github.io/math-dialogue/mecha-tactics/（反映まで1〜2分）'); }
} finally {
  git(['worktree', 'remove', '--force', wt]);
}
