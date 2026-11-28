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
- [x] 画面：「テンプレートから作る」（一覧から選んで編集）・「問題を差し替える」（X キー）・難しさの内訳（右パネル）

## これから（優先順）

1. 差し替え用の問題を増やす（応用・入試を多く）＋ 単元テストのテンプレート A・B・C … 単元ごと。中2 → 中3 → 中1
2. Word（.docx）出力（`src/js/export_docx.js`・ファイルメニュー）
3. 演習プリントのテンプレート（中2 → 中3 → 中1）

## 単元ごとの状態

`node tools/check.cjs` の「単元ごとの問題数」「テンプレート」を見れば、いまの数が分かる。

| 単元 | 追加の問題 | 単元テスト A・B・C | 解き直しの確認 | プリントのひな形 |
|---|---|---|---|---|
| 中2 shiki 式の計算 | | 見本の A だけ | | |
| 中2 renri 連立方程式 | | | | |
| 中2 ichiji 一次関数 | | | | |
| 中2 heikou 平行と合同 | | | | |
| 中2 shoumei 三角形と四角形 | | | | |
| 中2 kakuritsu 確率 | | | | |
| 中2 hakohige データの分布 | | | | |
| 中3 tenkai 展開と因数分解 | | | | |
| 中3 heihou 平方根 | | | | |
| 中3 niji 二次方程式 | | | | |
| 中3 kansu2 関数 y=ax² | | | | |
| 中3 soji 相似な図形 | | | | |
| 中3 enshu 円周角 | | | | |
| 中3 sanhei 三平方の定理 | | | | |
| 中3 hyohon 標本調査 | | | | |
| 中1 sei 正負の数 | | | | |
| 中1 moji 文字と式 | | | | |
| 中1 hou 方程式 | | | | |
| 中1 hirei 比例・反比例 | | | | |
| 中1 heimen 平面図形 | | | | |
| 中1 kukan 空間図形 | | | | |
| 中1 shiryo 資料の活用 | | | | |
