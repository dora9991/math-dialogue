# 学推対策（中1）— 本物の学力推移調査の形に そろえた類題

先生にもらった **本物の学力推移調査（中1の範囲・1月）4年分** の写真を見て、それぞれの **形・難しさ・聞き方に そろえた類題** を 1セットずつ作った（場面・数値は自作。本物の文・数値・写真は リポジトリに 入れていない）。
生徒は **紙に解いて**、答え合わせで **ホー先生の解説動画**（がんばりまっしょいプリントと同じ動画）を見る。

| 形 | もとにした本物 | セット | 問題の作り方 |
|---|---|---|---|
| A | 1年前の回 | `gaku/a2.js` | `gaku/AUTHOR.md` |
| B | 2年前の回 | `gaku/b1.js` | `gaku/AUTHOR_B.md` |
| C | 3年前の回 | `gaku/c1.js` | `gaku/AUTHOR_C.md` |
| D | 4年前の回 | `gaku/d1.js` | `gaku/AUTHOR_D.md` |

（`gaku/a1.js`・`gaku/a3.js` は、形A の ほかの類題。いまは ページに 出していない。）

**いまの状態（2026-11-30）**：4セット・解説動画 96本（各セット24本）が そろった。どのセットも、正解を伏せた別の人の解き直しで 全問一致（b1 ③問1・d1 ②問3 は、解き直しで 見つかった 読み方の あいまいさ・円周率が 効かない点を 直した）。2026-12-01 に 公開（gh-pages の `suii/`。公開するのは `mogi.html`・`gaku/` の core.js・sheet.css・preview.html・a2/b1/c1/d1.js・`video/` のエンジンと manifest.json・q/。作り方の .md・tools・play.html・a1/a3 は 出さない）。公開用の木での確認：`GAKU_ROOT=<gh-pages の木> node suii/tools/test_gaku.cjs`。
以前の「本物を見ずに推測で作った 中1〜中3 の類題」（`suii/*.html` 12ページ・`katsuyo/ruidai.html`）と、その模擬テストは 外した（git の 履歴に のこっている）。

## ページ：`mogi.html`
- **画面で 解く（2026-12-25・生徒の 声「入試の模試と 同じ ように 解けるように」）**：`#m/<セット>` はじめ（通し 45分・100点 か 大問ごと、時間を はかる）→ `#m/<セット>/run` 1問ずつ 答えを 入れる（数式の 読みとりを その場で 表示・選択肢は ボタン・まえ／とばす・番号の 一覧で とべる。①② の あと「③④⑤から 2題を 選ぶ」画面）→ `#m/<セット>/result` 自動で 採点（`core.js` の `G.judge`。らんが 複数の 問は らんごとの 部分点）・大問ごとの 点数・まちがえた問の 答えと解き方・解説動画（とじると 結果に もどる）。求める過程は 紙に（答えだけ 採点・答案の例を 見られる）。とちゅうは `gaku-mock-v1`（セットごと・読みこみ直しても つづきから）、記録は `gaku-v2` の `mock`（これまで）・`mbest`（通しの 最高点）。時間の 数えかた・学習時間（`tst`）は 紙の タイマーと 同じ。
  確かめ：`node suii/tools/test_gaku_mock.cjs [写真]`（33項目：全4セット96問の 表示も）。ホームの 帯の 説明は `docs/kotsu-fixes/patch_gaku_band.py.txt`。
- もくじ（形A〜D）→ **問題**（紙面。通しは 45分の タイマー、大問ごとも）→ **答え合わせ**（答え・解説の文・過程の答案例。自分で ○×、点数は ①②＋③④⑤の 2題）→ **▶ 解説動画**。
- 印刷用：`gaku/preview.html?set=<ID>&q=1`（答えつきは `&q` なし）。
- 学習時間：タイマーが 動いているあいだは `tst`（1日 60分）、動画は `vid`（1日 40分）。コツコツくんの `kotsu-time-credit-v1` の しくみ（全体 90分）。ログインしていないと 何も しない。
- 記録（○×・最高点・見た動画）は その端末の localStorage `gaku-v2`。

## 問題データ：`gaku/`
`core.js`（数式の表示・答えの形）、`<ID>.js`（`GAKU.add({...})`）、`preview.html`（確認・印刷）、`sheet.css`。
検査：`node suii/tools/check_gaku.cjs <ID…> [--shots 出力先] [--q]`。図：`python3` で `suii/tools/figs.py`。
解き直し：正解を伏せた写真（`--q`）から 別の人が解き、データと照らす（`gaku/SOLVER.md`）。

## 解説動画：`video/`
エンジン（`player.js` `dsl.js` `geo.js` `credit.js` `style.css`）は `kotsu-ganbari/` の写し。場面は `video/q/<ID>/<大問>-<何番め>.js`（書き方 `video/AUTHORING.md`）。
`node suii/video/tools/check.mjs <ID> [2-3 …]`・`node suii/video/tools/shots.mjs <ID> 2-3 --out 出力先`（1本の確認：`video/play.html?set=<ID>&k=2-3`）。
場面を足したら `node suii/video/tools/build.mjs`（`video/manifest.json` を作る。ページは これで 動画の有無を知る）。

## 通しの確認
`node suii/tools/test_gaku.cjs [写真の出力先]`（もくじ・全セットの紙面・タイマー・○×と点数・学習時間・manifest の 全動画が 開く・スマホ幅）。

## 週末課題プリント（紙）：`print/`
コツコツくんとは別の 紙の プリント。4年分 × 大問①〜⑤ の「問題」と「解答・解説」（A4）。
- `print/sheet.html?set=<ID>&sec=<大問>&mode=q|a`：紙面（問題データ `gaku/<ID>.js` と、解説動画の 場面 `video/q/<ID>/` から 組み立てる）。解説は「答え一覧 → 問ごとに 答え・考え方・式の流れ・図（動画の 最後の 図）・注意（ひっかけ）・答案の例」。
- `print/index.html`：一覧（ブラウザで 開いて 印刷）。
- PDF：`node suii/tools/make_prints.cjs [出力先] [ID…]`（既定 `suii/print/pdf/`。git には 入れない。40枚・約24MB）。
