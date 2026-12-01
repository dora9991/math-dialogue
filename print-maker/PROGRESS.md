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

## 単元ごとの状態（2026-11-30 13:30）

**中1〜中3 の全 22 単元がそろった。** どの単元にも、差し替え用の追加問題と、単元テスト A・B・C（基本 40・標準 30・応用 25・入試 5）が入り、公開用の1枚（`src/release.json`）に入っている。追加の問題は 412 個、テンプレートは 66 個。

「作問」は Opus、「解き直し」は Sonnet（答えを見ずに解き、数式処理・総当たり・座標計算でも確かめる）。確認は 1 回（直しのあとの 2 回目の確認は、しない方針）。
解き直しでは、22 単元とも最終的な答えのまちがいは 0。出た指摘（図・言い回し・範囲・難しさのつけ方）は直した。

| 学年 | 単元（すべて：追加の問題 ○・単元テスト ○・自動チェック ○・解き直し → 直し ○・公開 ○） |
|---|---|
| 中1 | sei 正負の数／moji 文字と式／hou 方程式／hirei 比例と反比例／heimen 平面図形／kukan 空間図形／shiryo データの活用 |
| 中2 | shiki 式の計算／renri 連立方程式／ichiji 一次関数／heikou 平行と合同／shoumei 三角形と四角形／kakuritsu 確率／hakohige データの分布 |
| 中3 | tenkai 展開と因数分解／heihou 平方根／niji 二次方程式／kansu2 関数 y=ax²／soji 相似な図形／enshu 円周角／sanhei 三平方の定理／hyohon 標本調査 |

## 演習プリント（小単元ごと）— 作業中（2026-12-01 から）

- 見た目：プリント上部を作り直した（学年タグ・タイトル・得点らん／日付・帯）。ユーザーの OK ずみ
- 作り方：`docs/PRINT_TASK.md`。見本は `src/presets/print_niji.js`。1 単元 = 1 ファイル `src/presets/print_<単元>.js`
- 小単元ごとに ①基本 ②標準 ③応用（材料があるぶんだけ）、入試レベルは ①②。A4 で 1〜2 ページ
- 手分け：単元ごとに Sonnet（むずかしければ Opus）。同時に 4 つまで。自動チェック（`check.cjs --unit`）＋ 画像を見て確かめる
- 1 時間ごとの自動再開の予約あり（「演習プリント作成の自動再開」）。全部終わったら消す

| 単元 | プリント | 状態 |
|---|---|---|
| 中1 sei 正負の数 | 19 枚 | ○（自動チェック通過・抜き出して目で確認） |
| 中1 moji 文字と式 | 15 枚 | ○（自動チェック通過・抜き出して目で確認） |
| 中1 hou 方程式 | 14 枚 | ○（自動チェック通過・抜き出して目で確認） |
| 中1 hirei 比例と反比例 | | まだ |
| 中1 heimen 平面図形 | | まだ |
| 中1 kukan 空間図形 | | まだ |
| 中1 shiryo データの活用 | | まだ |
| 中2 shiki 式の計算 | | まだ |
| 中2 renri 連立方程式 | | まだ |
| 中2 ichiji 一次関数 | | まだ |
| 中2 heikou 平行と合同 | | まだ |
| 中2 shoumei 三角形と四角形 | | まだ |
| 中2 kakuritsu 確率 | | まだ |
| 中2 hakohige データの分布 | | まだ |
| 中3 tenkai 展開と因数分解 | | まだ |
| 中3 heihou 平方根 | | まだ |
| 中3 niji 二次方程式 | 8 枚 | ○（見本。私が作成・確認） |
| 中3 kansu2 関数 y=ax² | | まだ |
| 中3 soji 相似な図形 | | まだ |
| 中3 enshu 円周角 | | まだ |
| 中3 sanhei 三平方の定理 | | まだ |
| 中3 hyohon 標本調査 | | まだ |

そのほか：Word 出力の上部を新しい見た目にそろえる（Opus に依頼）。

エージェントに頼むときの注意：Bash の中にファイルの中身を書く形（`<<'EOF'`）や `sed -i`、`$`・バックスラッシュ・バッククォートの入ったコマンドは、許可の確認で止まる。ファイルは Edit / Write で書き、スクリプトはファイルにしてから `python3 ファイル` で動かす。ダンプはファイルに出してから Grep / Read で見る、と伝える。

## 残っていること（気づいた点）

- 大問が、図とページをまたいで分かれることがある（アプリのページ割りのしくみ。直すと全部のテストのページ数が変わるので、手を入れていない）
- Word 出力は、LibreOffice で開けることまで確かめた。本物の Word では未確認
- Cloudflare の URL（math-print-maker-2p3.pages.dev）は古いまま。Mac から出し直す必要がある
- もとからある大問のいくつかは、小問を「(1) の…」と番号で指している（テストの番号の付け方では合うが、①②③ の付け方にすると合わない）。`grep -n "(1) の\|(2) の" src/js/tpl_*.js` で探せる
- もとからある「入試」の大問のうち、実際には応用どまりのものがある（`setLvs` で小問ごとの難しさは正直に付けてある）
- 小問の数が毎回ちがう大問が 3 つある（`heimen_ex_circle_sq`・`heimen_ex_string`・`kukan_ex_tilt`）。自動チェックで注意が出る。単元テストでは使っていない
- 4 ページに収めるため、単元テストによっては扱わない内容がある（例：平面図形に 30°・45° の作図が無い、比例と反比例のテスト C に反比例の表の問題が無い）。差し替えで足せる


## つづきをするときの手順

1. `git status`・`node tools/check.cjs --unit <単元>` で、単元ごとの今の状態を見る
2. 途中の単元は、「いまあるファイルの続きから」とエージェントに頼む（ファイルは `src/tpl_x/x_<単元>.js`・`src/presets/test_<単元>.js`）
3. 自動チェックが通ったら、別のモデルに、答えを見ずに解き直してもらう（`node tools/show.cjs dump <ID> --unit <単元> --noans`）
4. 指摘を直したら、`src/release.json` に単元を足し、`node tools/build.cjs` → `node tools/check.cjs --release` → コミット → push → gh-pages の `print-maker/index.html` を入れかえる
