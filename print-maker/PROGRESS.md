# 進み具合（作業メモ）

作業のつづきをするときは、まずここを読む。区切りごとに書きかえる。

## いまの決まり

- ソースは `src/`。`node tools/build.cjs` で `print-maker-all-in-one.html` を作る。**GitHub のこのフォルダが正**（Mac に残っている古い `print-maker/` は使わない）。
- 公開：gh-pages ブランチの `print-maker/index.html`（＝1枚版）→ https://dora9991.github.io/math-dialogue/print-maker/
  Cloudflare（https://math-print-maker-2p3.pages.dev/）は Mac からしか出せない（wrangler のログインが Mac にある）。
- 作業ブランチ：`claude/nifty-gates-8k8z9q`。区切りごとに チェック → コミット → push → gh-pages に出す。
- 問題・テンプレートの足し方は `AUTHORING.md`、部品は `docs/API.md`。

## できたこと

- [x] GitHub に入れる（PR #116）・GitHub Pages に公開
- [x] 1枚版を `src/` に分ける。`tools/build.cjs`（まとめる）・`tools/check.cjs`（自動チェック）・`tools/show.cjs`（一覧・書き出し・画像）
- [x] テンプレート（ひな形）のしくみ：`src/js/preset_base.js`・`src/presets/`
- [x] 画面：「テンプレートから選ぶ」・選んだ問題の上の操作バー・「差し替え」のポップアップ（類似 → 同じ小単元 → ほかの小単元・単元、難しさ・キーワード）・難しさの内訳・左メニュー（① 作り方を選ぶ ② プリントの構成）（PR #117）
- [x] Word（.docx）出力：`src/js/export_docx.js`・`tools/check_docx.cjs`（本物の Word では未確認）
- [x] 公開用の1枚には、`src/release.json` にある単元の追加分だけを入れる

## これから（優先順）

1. 単元ごとに：差し替え用の問題（応用・入試を多く）＋ 単元テストのひな形 A・B・C → 自動チェック → 別の目（Sonnet）での解き直し → 直す → `src/release.json` に足す → まとめ直して公開。中2 → 中3 → 中1
2. 演習プリントのひな形（中2 → 中3 → 中1）

## 単元ごとの状態（2026-11-29 15:25）

「作問」は Opus、「解き直し」は Sonnet（答えを見ずに解き、数式処理・総当たりでも確かめる）。確認は 1 回（直しのあとの 2 回目の確認は、しない方針）。
○＝済み、△＝途中、空＝まだ。「公開」が ○ の単元だけが、公開用の1枚（`src/release.json`）に入っている。

| 単元 | 追加の問題 | 単元テスト A・B・C | 自動チェック | 解き直し → 直し | 公開 |
|---|---|---|---|---|---|
| 中2 shiki 式の計算 | ○ | ○ | ○ | ○ | ○ |
| 中2 renri 連立方程式 | ○ | ○ | ○ | ○ | ○ |
| 中2 ichiji 一次関数 | ○ | ○ | ○ | ○ | ○ |
| 中2 heikou 平行と合同 | ○ | ○ | ○ | ○ | ○ |
| 中2 shoumei 三角形と四角形 | ○ | ○ | ○ | ○ | ○ |
| 中2 kakuritsu 確率 | ○ | ○ | ○ | ○ | ○ |
| 中2 hakohige データの分布 | ○ | ○ | ○ | ○ | ○ |
| 中3 tenkai 展開と因数分解 | ○ | ○ | ○ | ○ | ○ |
| 中3 heihou 平方根 | ○ | ○ | ○ | ○ | ○ |
| 中3 niji 二次方程式 | ○ | ○ | ○ | ○ | ○ |
| 中3 kansu2 関数 y=ax² | ○ | ○ | ○ | ○ | ○ |
| 中3 soji 相似な図形 | △ 作成中 | | | | |
| 中3 enshu 円周角 | ○ | ○ | ○ | ○ | ○ |
| 中3 sanhei 三平方の定理 | ○ | ○ | ○ | △ 指摘を直している | |
| 中3 hyohon 標本調査 | ○ | △ 作成中 | △ | | |
| 中1 sei 正負の数 | ○ | △ 作成中 | △ | | |
| 中1 moji 文字と式 | △ 途中 | | | | |
| 中1 hou 方程式 | △ 途中 | | | | |
| 中1 hirei 比例・反比例 | △ 途中 | | | | |
| 中1 heimen 平面図形 | △ 途中 | | | | |
| 中1 kukan 空間図形 | △ 途中 | | | | |
| 中1 shiryo 資料の活用 | △ 途中 | | | | |

「△ 途中」の単元は、`src/tpl_x/x_<単元>.js` が途中まである（単元テスト・解き直しはまだ。公開用には入らない）。

エージェントに頼むときの注意：Bash の中にファイルの中身を書く形（`<<'EOF'`）は、許可の確認で止まる。ファイルは Edit / Write で書き、スクリプトはファイルにしてから `python3 ファイル` で動かす、と伝える。

中1 は、もとからある問題が多い（応用・入試が各 5〜12 個）。まず、いまある問題で単元テスト A・B・C を作り、足りない所だけ問題を足す。

## つづきをするときの手順

1. `git status`・`node tools/check.cjs --unit <単元>` で、単元ごとの今の状態を見る
2. 途中の単元は、「いまあるファイルの続きから」とエージェントに頼む（ファイルは `src/tpl_x/x_<単元>.js`・`src/presets/test_<単元>.js`）
3. 自動チェックが通ったら、別のモデルに、答えを見ずに解き直してもらう（`node tools/show.cjs dump <ID> --unit <単元> --noans`）
4. 指摘を直したら、`src/release.json` に単元を足し、`node tools/build.cjs` → `node tools/check.cjs --release` → コミット → push → gh-pages の `print-maker/index.html` を入れかえる
