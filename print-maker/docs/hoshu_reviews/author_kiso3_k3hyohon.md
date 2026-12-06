Part `k3hyohon` is written and `check.cjs --unit kiso3_k3hyohon --seeds 30` ends with ✓ まちがいなし. The sheets have no しあげ block, and sheet 2 fills 100% of its page.

**Generators** (`src/tpl_x/x_kiso3_k3hyohon.js`, all `unit: 'kiso3'`, `sub: 'hyohon'`, `kind: 'block'`, level 1, none `fixed`):

| id | description |
|---|---|
| `kiso3_hyohon_kind` | 全数調査か標本調査か。穴うめ 1 は全数調査、穴うめ 2 は標本調査（理由と種類を 2 つの箱に書く）、練習 2 問。 |
| `kiso3_hyohon_terms` | 母集団・標本・標本の大きさ。穴うめ 2 問（箱は 2 つと 3 つ）、練習は 3 つを答える問題と、無作為な選び方をア・イから選ぶ問題。 |
| `kiso3_hyohon_ratio` | 標本の割合から全体の数を推定する。比例式で、答えは「およそ □ 個（本）」の整数。穴うめ 2 問、練習 2 問。 |
| `kiso3_hyohon_fish` | 印をつけてもどす方法で池・沼・湖の魚の数を推定する。穴うめ 2 問、練習 2 問。 |

**Sheets** (`src/presets/hoshu_kiso3_k3hyohon.js`; each has 8 問, 1 page, answer view 2 pages):
- `hoshu_kiso3_hyohon_1`「標本調査 ステップ①　調査の種類と用語」(kind, terms) fills 92–94%.
- `hoshu_kiso3_hyohon_2`「標本調査 ステップ②　全体の数の推定」(ratio, fish) fills 100%.

Final check output:
```
hoshu_kiso3_hyohon_1  1p（解答つき 2p）  8問  最後のページ 92〜94%
hoshu_kiso3_hyohon_2  1p（解答つき 2p）  8問  最後のページ 100〜100%
結果：✓ まちがいなし
```

**Checking:**
- I re-solved about 16 printed instances by hand (kind and terms: 2 seeds each; fish: 2 seeds; ratio: only sheet-2 shot instances, no dump) and found no mismatches.
- `ratio` and `fish` throw if the proportion `n·x = m·N` (or `m·x = a·n`) fails, and in both x is always an integer.
- Inside each block, items are made distinct, and none equals the 【例】.
- Between blocks on one sheet, `check.cjs` raised no repeat warning in 30 seeds.
- I looked at both sheets as images in the question view. For sheet 1 I only ran the answer-view shot and did not open the image. I did not look at the answer view of sheet 2.

**Not sure / left out:**
- **No しあげ on either sheet.** Two steps plus しあげ ran about 1.5 pages. The normal `hyohon_ratio` and `hyohon_kind` generators draw forms the steps do not teach (subtracting the added balls, many-item sorting), so I did not borrow them. I wrote and then deleted my own しあげ generators for the same reason of space.
- **Sheet 2 is full.** Practice items there have only the 答 box and about 9 mm of working space, which is thin for a proportion. The page is at 100%, so any extra text will push it onto a second page.
- **Step ② has two skills.** It covers the terms and also picking a random sampling method, because 4 steps had to cover 5 contents. A reviewer may want that split.
- **Practice counts.** Each step has 2 fill-ins and 2 practice items (kind: one 全数 and one 標本); `terms` practice is 1 item on the terms plus 1 on 無作為. This is fewer than the 4 the brief asks for, again because of page space.
- **Example and fill-in answers.** In the `terms` 例, the line about 名簿の番号をくじびきで選ぶ gives away the idea of the selection item, though not any item's answer. In `kind` fill-in 2, the reason box takes free text, so the key lists one reason; students may word it differently.
- **Ratio wording.** The `ratio` sentences are shorter than the real unit's (「袋に白と黒の碁石が合わせて 600 個。…」), to fit the page.
- **Rare ratio draws.** Some `ratio` draws have the sample's share close to 40%, such as 8 of 20, which is a large sample share for a bag.
- **Possible ambiguity.** `kind` has entries such as 学校の体力テスト and the 例's 健康診断, which a student might see as similar.

Files are in `/home/user/math-dialogue/print-maker/src/tpl_x/x_kiso3_k3hyohon.js` and `/home/user/math-dialogue/print-maker/src/presets/hoshu_kiso3_k3hyohon.js`. Sheet images are in `/tmp/claude-0/-home-user-math-dialogue/89ded881-4e42-56c8-87c6-67ec16f80ba3/scratchpad/hw/kiso3_k3hyohon/`.
