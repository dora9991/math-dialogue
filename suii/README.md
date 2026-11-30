# 学力推移調査型の類題（suii）

数学の黒板（電子黒板に映すページ）に、**学力推移調査でよく出る形の問題** を、学年・分野ごとに足した。
中1〜中3 × 数と式・関数・図形・データの活用 の 12ページ・60題（中1 データの活用は、`katsuyo/ruidai.html` の 5題とあわせて 65題）。場面も数値もすべて自作（学力推移調査・教科書・問題集の問題は写していない）。

- 目次：`index.html`（`python3 suii/tools/build_index.py` で各ページから作る）。総目次（`kokuban/index.html`）の右上から開ける。
- 1題＝問題のステップ（場面・図・小問の一覧）＋小問ごとの答えのステップ。どの題にも「説明する小問」があり、答えではお手本の文を出す。
- 操作は、ほかの黒板と同じ（→・Enter でつぎへ、← でもどる、F で全画面。URL の `#step-N` でそのステップから）。

## ページ

| 学年 | 数と式 | 関数 | 図形 | データの活用 |
|---|---|---|---|---|
| 中1 | `1-shiki.html` 正負の数・文字と式・方程式 | `1-kansu.html` 比例と反比例 | `1-zukei.html` 平面図形・空間図形 | `1-data.html`（2）＋`../katsuyo/ruidai.html`（1） |
| 中2 | `2-shiki.html` 式の計算・連立方程式 | `2-kansu.html` 一次関数 | `2-zukei.html` 図形と証明 | `2-data.html` 箱ひげ図と確率 |
| 中3 | `3-shiki.html` 式と平方根・二次方程式 | `3-kansu.html` 関数 y＝ax² | `3-zukei.html` 相似・円・三平方の定理 | `3-data.html` 標本調査とデータの活用 |

## 確かめ

- 作る：12人で分担（`AUTHOR.md`）。答えはページの中で計算し直して `CH.check` で照らす（ちがうとコンソールに「答えがちがう」）。
- 検査：`node suii/tools/check_board.cjs suii/*.html`（最後のステップまで進む・エラー 0）。12ページすべて OK。目次の 65本のリンクも、それぞれの題の最初のステップが開くことを確かめた。
- 解き直し：正解を伏せた別の人が、`text/<ID>.q.md`（文字だけの問題）から全小問を解き、`text/<ID>.a.md` とページの答えに照らした（`SOLVER.md`）。**12ページ・223小問すべて一致、問題あり 0**。

## 模擬テスト（`mogi.html`）

黒板の 12ページ（と `katsuyo/ruidai.html`）の 問題を、解く形に した もの。`mogi-data.js` は 黒板ページから `node suii/tools/build_mogi.cjs` で つくる（黒板ページを 直したら つくりなおす。`--check` で ずれの 確認）。確認は `node suii/tools/test_mogi.cjs <出力先>`。くわしくは `docs/kotsu-gakusui/README.md`。
